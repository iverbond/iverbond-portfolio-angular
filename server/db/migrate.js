// Migrations versionnées + compte administrateur + contenu de départ.
// Appelé automatiquement au démarrage (RUN_MIGRATIONS_ON_START) et par « npm run db:migrate ».
//
// Chaque fichier server/db/migrations/NNN_nom.sql est appliqué UNE seule fois, dans l'ordre,
// et noté dans la table schema_migrations. Pour faire évoluer la base : ajoute un nouveau
// fichier (ex. 003_ajout_colonne.sql), ne modifie jamais un fichier déjà appliqué.
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { pool } from './pool.js';
import { config } from '../config.js';
import { log } from '../log.js';

const dir = path.join(config.root, 'server', 'db');

export async function migrate({ seed = config.seedOnStart } = {}) {
  await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name VARCHAR(190) PRIMARY KEY,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  const [rows] = await pool.query('SELECT name FROM schema_migrations');
  const done = new Set(rows.map((r) => r.name));
  const files = fs.readdirSync(path.join(dir, 'migrations')).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();
  const pending = files.filter((f) => !done.has(f));

  for (const file of pending) {
    const sql = fs.readFileSync(path.join(dir, 'migrations', file), 'utf8');
    const statements = sql
      .split(/;\s*(?:\r?\n|$)/)
      .map((s) => s.replace(/^\s*--.*$/gm, '').trim())
      .filter(Boolean);
    for (const stmt of statements) await pool.query(stmt);
    await pool.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
    log.info(`✓ Migration appliquée : ${file}`);
  }
  if (!pending.length) log.info(`✓ Base à jour (${files.length} migration(s))`);

  await ensureOwner();
  if (seed) await seedContent();
}

/** Crée le premier compte administrateur s'il n'existe encore aucun utilisateur. */
async function ensureOwner() {
  const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM users');
  if (n > 0) return;
  const { email, password } = config.owner;
  if (!email || !password) {
    log.warn('Aucun compte admin : renseigne OWNER_EMAIL et OWNER_PASSWORD puis redémarre.');
    return;
  }
  if (password.length < 10) {
    log.warn('OWNER_PASSWORD doit faire au moins 10 caractères : compte admin non créé.');
    return;
  }
  await pool.query('INSERT INTO users (email, password_hash) VALUES (?, ?)', [email, await bcrypt.hash(password, 12)]);
  log.info(`✓ Compte admin créé : ${email} (change le mot de passe dans « Mon compte », puis retire OWNER_PASSWORD)`);
}

async function seedContent() {
  const [[{ n }]] = await pool.query('SELECT (SELECT COUNT(*) FROM settings) + (SELECT COUNT(*) FROM chapters) AS n');
  if (n > 0) return;
  const seed = JSON.parse(fs.readFileSync(path.join(dir, 'seed.json'), 'utf8'));
  for (const k of ['profile', 'values', 'passions', 'now', 'contact']) {
    await pool.query('INSERT IGNORE INTO settings (k, v) VALUES (?, ?)', [k, JSON.stringify(seed[k])]);
  }
  for (const [i, c] of seed.chapters.entries()) {
    await pool.query('INSERT INTO chapters (year, title, text, facet, position) VALUES (?,?,?,?,?)', [c.year, c.title, c.text, c.facet, i]);
  }
  for (const [i, p] of seed.projects.entries()) {
    await pool.query(
      'INSERT INTO projects (name, kind, pitch, role, stack, url, accent, position) VALUES (?,?,?,?,?,?,?,?)',
      [p.name, p.kind, p.pitch, p.role, JSON.stringify(p.stack), p.url ?? null, p.accent, i],
    );
  }
  for (const [i, m] of seed.memories.entries()) {
    await pool.query(
      'INSERT INTO memories (src, title, caption, date, place, facet, shape, position) VALUES (?,?,?,?,?,?,?,?)',
      [m.src, m.title, m.caption, m.date, m.place, m.facet, m.shape ?? 'square', i],
    );
  }
  log.info('✓ Contenu de départ inséré');
}
