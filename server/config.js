import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function required(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Variable d'environnement manquante : ${name} (voir .env.example)`);
  return v;
}

export const config = {
  root,
  port: Number(process.env.PORT || 3000),
  isProd: process.env.NODE_ENV === 'production',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: required('DB_USER'),
    password: process.env.DB_PASSWORD || '',
    database: required('DB_NAME'),
  },
  jwtSecret: required('JWT_SECRET'),
  uploadsDir: path.join(root, 'uploads'),
  distDir: path.join(root, 'dist', 'iverbond-portfolio', 'browser'),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 8),
};
