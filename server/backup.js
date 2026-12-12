// Sauvegardes de la base : mysqldump compressé en .sql.gz, rotation automatique.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import cron from 'node-cron';
import { config } from './config.js';
import { log } from './log.js';
import { mailAlert } from './mail.js';

const { backup, db } = config;
const NAME_RE = /^portfolio-\d{8}-\d{6}\.sql\.gz$/;

export function listBackups() {
  if (!fs.existsSync(backup.dir)) return [];
  return fs
    .readdirSync(backup.dir)
    .filter((f) => NAME_RE.test(f))
    .map((f) => {
      const st = fs.statSync(path.join(backup.dir, f));
      return { name: f, size: st.size, createdAt: st.mtime.toISOString() };
    })
    .sort((a, b) => b.name.localeCompare(a.name));
}

/** Chemin d'une sauvegarde, ou null si le nom n'est pas valide (empêche de sortir du dossier). */
export function backupPath(name) {
  return NAME_RE.test(name) && fs.existsSync(path.join(backup.dir, name)) ? path.join(backup.dir, name) : null;
}

export async function runBackup() {
  fs.mkdirSync(backup.dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 15).replace(/^(\d{8})(\d{6}).*/, '$1-$2');
  const file = path.join(backup.dir, `portfolio-${stamp}.sql.gz`);
  const args = ['-h', db.host, '-P', String(db.port), '-u', db.user, '--single-transaction', '--routines', '--no-tablespaces', '--default-character-set=utf8mb4', db.database];
  // Mot de passe passé par variable d'environnement : il n'apparaît pas dans la liste des processus
  const dump = spawn(backup.mysqldump, args, { env: { ...process.env, MYSQL_PWD: db.password } });
  let stderr = '';
  dump.stderr.on('data', (d) => (stderr += d));
  const exit = new Promise((resolve, reject) => {
    dump.on('error', reject);
    dump.on('close', (code) => (code === 0 ? resolve() : reject(new Error(stderr.trim() || `mysqldump a échoué (code ${code})`))));
  });
  try {
    await Promise.all([pipeline(dump.stdout, createGzip(), fs.createWriteStream(file)), exit]);
  } catch (e) {
    fs.rmSync(file, { force: true });
    throw e;
  }
  prune();
  const size = fs.statSync(file).size;
  log.info(`✓ Sauvegarde créée : ${path.basename(file)} (${(size / 1024).toFixed(0)} Ko)`);
  return { name: path.basename(file), size, createdAt: new Date().toISOString() };
}

function prune() {
  for (const old of listBackups().slice(backup.retention)) {
    fs.rmSync(path.join(backup.dir, old.name), { force: true });
    log.info(`Ancienne sauvegarde supprimée : ${old.name}`);
  }
}

/** Planifie la sauvegarde automatique (BACKUP_CRON). */
export function scheduleBackups() {
  if (!backup.enabled) return;
  if (!cron.validate(backup.cron)) {
    log.warn(`BACKUP_CRON invalide (« ${backup.cron} ») : sauvegardes automatiques désactivées`);
    return;
  }
  cron.schedule(backup.cron, async () => {
    try {
      await runBackup();
    } catch (e) {
      log.error('Sauvegarde automatique échouée :', e.message);
      await mailAlert('Sauvegarde de la base échouée', `${new Date().toISOString()}\n\n${e.message}`);
    }
  });
  log.info(`Sauvegardes automatiques planifiées (${backup.cron}, ${backup.retention} conservées)`);
}
