import { Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { pool } from '../db/pool.js';
import { config } from '../config.js';
import { requireAuth } from '../auth.js';
import { HttpError, pick, COLOR_RE, URL_RE, EMAIL_RE } from '../validate.js';
import { listBackups, runBackup, backupPath } from '../backup.js';
import { mailEnabled, mailTest, verifySmtp } from '../mail.js';

export const adminRouter = Router();
adminRouter.use(requireAuth);

const FACET = { type: 'string', enum: ['pro', 'perso'] };

/** Champs autorisés pour chaque collection ordonnable. */
const COLLECTIONS = {
  chapters: {
    year: { type: 'string', required: true, max: 40 },
    title: { type: 'string', required: true, max: 190 },
    text: { type: 'string', required: true, max: 3000 },
    facet: { ...FACET, required: true },
  },
  projects: {
    name: { type: 'string', required: true, max: 190 },
    kind: { type: 'string', max: 190 },
    pitch: { type: 'string', required: true, max: 3000 },
    role: { type: 'string', max: 190 },
    stack: { type: 'strings', required: true },
    url: { type: 'string', max: 500, pattern: URL_RE, nullable: true },
    accent: { type: 'string', pattern: COLOR_RE },
  },
  memories: {
    title: { type: 'string', required: true, max: 190 },
    caption: { type: 'string', max: 2000 },
    date: { type: 'string', max: 40 },
    place: { type: 'string', max: 190 },
    facet: { ...FACET, required: true },
    shape: { type: 'string', enum: ['square', 'tall', 'wide'] },
    visible: { type: 'bool' },
  },
};

const SETTINGS_KEYS = ['profile', 'values', 'passions', 'now', 'contact'];

// ───────── Tableau de bord ─────────
adminRouter.get('/stats', async (_req, res) => {
  const [[m]] = await pool.query(
    "SELECT COUNT(*) AS total, SUM(facet='pro') AS pro, SUM(facet='perso') AS perso FROM memories",
  );
  const [[c]] = await pool.query(
    "SELECT COUNT(*) AS total, SUM(facet='pro') AS pro, SUM(facet='perso') AS perso FROM chapters",
  );
  const [[p]] = await pool.query('SELECT COUNT(*) AS total FROM projects');
  const [[msg]] = await pool.query('SELECT COUNT(*) AS total, SUM(read_at IS NULL) AS unread FROM messages');
  const n = (x) => Number(x ?? 0);
  res.json({
    memories: { total: n(m.total), pro: n(m.pro), perso: n(m.perso) },
    chapters: { total: n(c.total), pro: n(c.pro), perso: n(c.perso) },
    projects: { total: n(p.total) },
    messages: { total: n(msg.total), unread: n(msg.unread) },
  });
});

// ───────── Blocs de contenu (profil, passions…) ─────────
adminRouter.get('/settings', async (_req, res) => {
  const [rows] = await pool.query('SELECT k, v FROM settings');
  res.json(Object.fromEntries(rows.map((r) => [r.k, r.v])));
});

adminRouter.put('/settings/:key', async (req, res) => {
  const { key } = req.params;
  if (!SETTINGS_KEYS.includes(key)) throw new HttpError(404, 'Bloc inconnu');
  const value = req.body?.value;
  if (value === undefined) throw new HttpError(400, 'value manquant');
  const json = JSON.stringify(value);
  if (json.length > 50_000) throw new HttpError(400, 'Contenu trop long');
  await pool.query('INSERT INTO settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [key, json]);
  res.json({ ok: true });
});

// ───────── Upload de photos ─────────
const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, config.uploadsDir),
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ALLOWED[file.mimetype]}`),
  }),
  limits: { fileSize: config.maxUploadMb * 1024 * 1024, files: 20 },
  fileFilter: (_req, file, cb) =>
    ALLOWED[file.mimetype] ? cb(null, true) : cb(new HttpError(400, 'Formats acceptés : JPG, PNG, WebP, GIF')),
});

/** Vérifie la signature binaire : un .jpg doit vraiment être une image. */
async function isRealImage(file) {
  const fh = await fs.open(file.path, 'r');
  const { buffer } = await fh.read(Buffer.alloc(12), 0, 12, 0);
  await fh.close();
  const hex = buffer.toString('hex');
  return (
    hex.startsWith('ffd8ff') || // jpeg
    hex.startsWith('89504e47') || // png
    hex.startsWith('47494638') || // gif
    (hex.startsWith('52494646') && buffer.subarray(8, 12).toString() === 'WEBP')
  );
}

adminRouter.post('/memories/upload', upload.array('photos', 20), async (req, res) => {
  const files = req.files ?? [];
  if (!files.length) throw new HttpError(400, 'Aucune photo reçue');
  const facet = req.body?.facet === 'pro' ? 'pro' : 'perso';
  const [[{ maxPos }]] = await pool.query('SELECT COALESCE(MAX(position), -1) AS maxPos FROM memories');
  const created = [];
  let pos = maxPos + 1;
  for (const f of files) {
    if (!(await isRealImage(f))) {
      await fs.unlink(f.path).catch(() => {});
      continue;
    }
    const title = path.parse(f.originalname).name.replace(/[-_]+/g, ' ').slice(0, 190) || 'Nouvelle photo';
    const src = `uploads/${f.filename}`;
    const [r] = await pool.query('INSERT INTO memories (src, title, caption, facet, position) VALUES (?, ?, ?, ?, ?)', [
      src, title, '', facet, pos++,
    ]);
    created.push(r.insertId);
  }
  if (!created.length) throw new HttpError(400, 'Aucun fichier valide');
  const [rows] = await pool.query('SELECT * FROM memories WHERE id IN (?) ORDER BY position', [created]);
  res.status(201).json(rows);
});

// ───────── CRUD générique : chapitres, projets, photos ─────────
for (const [table, spec] of Object.entries(COLLECTIONS)) {
  adminRouter.get(`/${table}`, async (_req, res) => {
    const [rows] = await pool.query(`SELECT * FROM ${table} ORDER BY position, id`);
    res.json(rows);
  });

  // Les photos se créent par upload ; chapitres et projets par formulaire.
  if (table !== 'memories') {
    adminRouter.post(`/${table}`, async (req, res) => {
      const data = pick(req.body, spec);
      const [[{ maxPos }]] = await pool.query(`SELECT COALESCE(MAX(position), -1) AS maxPos FROM ${table}`);
      const [r] = await pool.query(`INSERT INTO ${table} SET ?`, [{ ...data, position: maxPos + 1 }]);
      const [[row]] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [r.insertId]);
      res.status(201).json(row);
    });
  }

  // Nouvel ordre : { ids: [3, 1, 2] }
  adminRouter.put(`/${table}/order`, async (req, res) => {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || ids.some((x) => !Number.isInteger(x))) throw new HttpError(400, 'ids invalide');
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const [i, id] of ids.entries()) await conn.query(`UPDATE ${table} SET position = ? WHERE id = ?`, [i, id]);
      await conn.commit();
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
    res.json({ ok: true });
  });

  adminRouter.patch(`/${table}/:id`, async (req, res) => {
    const data = pick(req.body, spec, { partial: true });
    const [r] = await pool.query(`UPDATE ${table} SET ? WHERE id = ?`, [data, Number(req.params.id)]);
    if (!r.affectedRows) throw new HttpError(404, 'Introuvable');
    const [[row]] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [Number(req.params.id)]);
    res.json(row);
  });

  adminRouter.delete(`/${table}/:id`, async (req, res) => {
    const id = Number(req.params.id);
    let src;
    if (table === 'memories') [[{ src } = {}]] = await pool.query('SELECT src FROM memories WHERE id = ?', [id]);
    const [r] = await pool.query(`DELETE FROM ${table} WHERE id = ?`, [id]);
    if (!r.affectedRows) throw new HttpError(404, 'Introuvable');
    // On ne supprime que les fichiers envoyés via le back office
    if (src?.startsWith('uploads/')) await fs.unlink(path.join(config.uploadsDir, path.basename(src))).catch(() => {});
    res.json({ ok: true });
  });
}

// ───────── Messages du formulaire de contact ─────────
adminRouter.get('/messages', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM messages ORDER BY created_at DESC, id DESC LIMIT 500');
  res.json(rows);
});

adminRouter.patch('/messages/:id', async (req, res) => {
  const read = !!req.body?.read;
  await pool.query('UPDATE messages SET read_at = ? WHERE id = ?', [read ? new Date() : null, Number(req.params.id)]);
  res.json({ ok: true });
});

adminRouter.delete('/messages/:id', async (req, res) => {
  await pool.query('DELETE FROM messages WHERE id = ?', [Number(req.params.id)]);
  res.json({ ok: true });
});

// ───────── Sauvegardes de la base ─────────
adminRouter.get('/backups', (_req, res) => {
  res.json({ enabled: config.backup.enabled, cron: config.backup.cron, retention: config.backup.retention, items: listBackups() });
});

adminRouter.post('/backups', async (_req, res) => {
  try {
    res.status(201).json(await runBackup());
  } catch (e) {
    throw new HttpError(500, `Sauvegarde impossible : ${e.message}`);
  }
});

adminRouter.get('/backups/:name', (req, res) => {
  const file = backupPath(req.params.name);
  if (!file) throw new HttpError(404, 'Sauvegarde introuvable');
  res.download(file);
});

// ───────── Emails (SMTP) ─────────
adminRouter.get('/mail', (_req, res) => {
  res.json({
    enabled: mailEnabled,
    host: config.smtp.host || null,
    from: config.smtp.from,
    notifyEmail: config.notifyEmail || null,
  });
});

adminRouter.post('/mail/test', async (req, res) => {
  const { to } = pick(req.body, { to: { type: 'string', required: true, max: 190, pattern: EMAIL_RE } });
  try {
    await verifySmtp();
  } catch (e) {
    throw new HttpError(400, `Connexion SMTP impossible : ${e.message}`);
  }
  if (!(await mailTest(to))) throw new HttpError(502, 'Le serveur SMTP a refusé l’email (voir stderr.log)');
  res.json({ ok: true });
});
