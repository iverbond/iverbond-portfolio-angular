import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { pool } from '../db/pool.js';
import { pick, EMAIL_RE } from '../validate.js';
import { mailContactMessage } from '../mail.js';

export const publicRouter = Router();

/** Tout le contenu visible du site, en une seule requête. */
publicRouter.get('/portfolio', async (_req, res) => {
  const [settings] = await pool.query('SELECT k, v FROM settings');
  const [chapters] = await pool.query('SELECT year, title, text, facet FROM chapters ORDER BY position, id');
  const [projects] = await pool.query('SELECT name, kind, pitch, role, stack, url, accent FROM projects ORDER BY position, id');
  const [memories] = await pool.query(
    'SELECT src, title, caption, date, place, facet, shape FROM memories WHERE visible = 1 ORDER BY position, id',
  );
  const s = Object.fromEntries(settings.map((r) => [r.k, r.v]));
  res.set('Cache-Control', 'public, max-age=60');
  res.json({
    profile: s.profile,
    values: s.values ?? [],
    passions: s.passions ?? [],
    now: s.now ?? [],
    contact: s.contact,
    chapters,
    projects: projects.map((p) => ({ ...p, url: p.url ?? undefined })),
    memories,
  });
});

const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });

/** Formulaire de contact du site. */
publicRouter.post('/messages', contactLimiter, async (req, res) => {
  // Champ piège invisible : les robots le remplissent, les humains non.
  if (req.body?.website) return res.status(201).json({ ok: true });
  const m = pick(req.body, {
    name: { type: 'string', required: true, max: 120 },
    email: { type: 'string', required: true, max: 190, pattern: EMAIL_RE },
    body: { type: 'string', required: true, max: 5000 },
  });
  await pool.query('INSERT INTO messages (name, email, body) VALUES (?, ?, ?)', [m.name, m.email, m.body]);
  res.status(201).json({ ok: true });
  // Notification par email, après la réponse : le visiteur n'attend pas le serveur SMTP.
  mailContactMessage(m);
});
