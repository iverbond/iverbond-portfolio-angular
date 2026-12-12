import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = process.env;
const isProd = env.NODE_ENV === 'production';

const str = (name, fallback = '') => (env[name] ?? '').trim() || fallback;
const num = (name, fallback) => {
  const v = Number(env[name]);
  return Number.isFinite(v) && v > 0 ? v : fallback;
};
const bool = (name, fallback) => (env[name] === undefined || env[name] === '' ? fallback : /^(1|true|yes|oui)$/i.test(env[name]));
const dir = (name, fallback) => {
  const v = str(name, fallback);
  return path.isAbsolute(v) ? v : path.join(root, v);
};

// Valeurs de développement : utilisables telles quelles en local, refusées en production.
const DEV_JWT_SECRET = 'dev-only-secret-change-me-in-production-0000';

export const config = {
  root,
  isProd,
  appName: str('APP_NAME', 'Iverbond'),
  port: num('PORT', 3400),
  trustProxy: bool('TRUST_PROXY', isProd),
  frontendUrl: str('FRONTEND_URL', 'http://localhost:4400'),
  db: {
    host: str('DB_HOST', 'localhost'),
    port: num('DB_PORT', 3306),
    user: str('DB_USER', 'root'),
    password: env.DB_PASSWORD ?? '',
    database: str('DB_NAME', 'iverbond_portfolio'),
  },
  runMigrationsOnStart: bool('RUN_MIGRATIONS_ON_START', true),
  seedOnStart: bool('SEED_ON_START', true),
  owner: {
    // ADMIN_EMAIL / ADMIN_PASSWORD : anciens noms, toujours acceptés
    email: str('OWNER_EMAIL', str('ADMIN_EMAIL')).toLowerCase(),
    password: env.OWNER_PASSWORD || env.ADMIN_PASSWORD || '',
  },
  jwtSecret: str('JWT_SECRET', isProd ? '' : DEV_JWT_SECRET),
  sessionTtlDays: num('SESSION_TTL_DAYS', 7),
  distDir: dir('CLIENT_DIST_DIR', 'dist/iverbond-portfolio/browser'),
  uploadsDir: dir('UPLOADS_DIR', 'uploads'),
  maxUploadMb: num('UPLOAD_MAX_MB', num('MAX_UPLOAD_MB', 8)),
  logLevel: str('LOG_LEVEL', 'info'),
  passwordResetTtlMinutes: num('PASSWORD_RESET_TTL_MINUTES', 30),
  smtp: {
    host: str('SMTP_HOST'),
    port: num('SMTP_PORT', 465),
    secure: bool('SMTP_SECURE', true),
    user: str('SMTP_USER'),
    password: env.SMTP_PASSWORD ?? '',
    from: str('EMAIL_FROM', 'no-reply@exemple.com'),
    fromName: str('EMAIL_FROM_NAME', 'Iverbond'),
  },
  /** Reçoit les messages du formulaire de contact et les alertes techniques. Par défaut : le compte admin. */
  notifyEmail: str('ADMIN_NOTIFICATION_EMAIL', str('OWNER_EMAIL', str('ADMIN_EMAIL'))),
  backup: {
    enabled: bool('BACKUP_ENABLED', isProd),
    cron: str('BACKUP_CRON', '0 2 * * *'),
    retention: num('BACKUP_RETENTION_COUNT', 14),
    dir: dir('BACKUP_DIR', 'backups/database'),
    mysqldump: str('MYSQLDUMP_PATH', 'mysqldump'),
  },
};

/** En production, on refuse de démarrer avec une configuration dangereuse ou incomplète. */
export function assertConfig() {
  const problems = [];
  if (isProd) {
    if (config.jwtSecret.length < 32 || config.jwtSecret === DEV_JWT_SECRET) {
      problems.push('JWT_SECRET doit faire au moins 32 caractères (node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))")');
    }
    if (!env.DB_NAME) problems.push('DB_NAME manquant');
    if (!env.DB_USER) problems.push('DB_USER manquant');
    if (config.db.user === 'root') problems.push('DB_USER ne doit pas être root en production');
    if (config.smtp.host && (!config.smtp.user || !config.smtp.password)) problems.push('SMTP_HOST est défini mais SMTP_USER ou SMTP_PASSWORD manque');
  }
  if (problems.length) {
    throw new Error(`Configuration invalide (voir .env.example) :\n  - ${problems.join('\n  - ')}`);
  }
}
