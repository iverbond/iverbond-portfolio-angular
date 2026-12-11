// Crée les tables, le compte admin et le contenu de départ.
// Usage : npm run db:setup   (sans risque : ne réécrit pas un contenu existant)
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { pool } from './pool.js';
import { config } from '../config.js';

const dir = path.join(config.root, 'server', 'db');
const schema = fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8');
const seed = JSON.parse(fs.readFileSync(path.join(dir, 'seed.json'), 'utf8'));

async function main() {
  for (const stmt of schema.split(';').map((s) => s.trim()).filter(Boolean)) {
    await pool.query(stmt);
  }
  console.log('✓ Tables prêtes');

  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    if (ADMIN_PASSWORD.length < 10) throw new Error('ADMIN_PASSWORD doit faire au moins 10 caractères');
    const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await pool.query(
      'INSERT INTO users (email, password_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)',
      [ADMIN_EMAIL.toLowerCase().trim(), hash],
    );
    console.log(`✓ Compte admin : ${ADMIN_EMAIL}`);
  } else {
    console.log('… ADMIN_EMAIL / ADMIN_PASSWORD absents : aucun compte admin créé');
  }

  const [[{ n }]] = await pool.query('SELECT COUNT(*) AS n FROM chapters');
  if (n > 0) {
    console.log('… Contenu déjà présent : données de départ ignorées');
  } else {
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
    console.log('✓ Contenu de départ inséré');
  }
  await pool.end();
}

main().catch(async (e) => {
  console.error('✗', e.message);
  await pool.end();
  process.exit(1);
});
