import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { config, assertConfig } from './config.js';
import { log } from './log.js';
import { migrate } from './db/migrate.js';
import { scheduleBackups } from './backup.js';
import { HttpError } from './validate.js';
import { publicRouter } from './routes/public.js';
import { authRouter } from './routes/auth.js';
import { adminRouter } from './routes/admin.js';

assertConfig();

const app = express();
// Derrière le proxy Apache/Passenger de cPanel : nécessaire pour l'IP réelle (limites de requêtes)
if (config.trustProxy) app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'default-src': ["'self'"],
        'img-src': ["'self'", 'data:', 'blob:'],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'script-src': ["'self'"],
        'connect-src': ["'self'"],
      },
    },
  }),
);
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());

// ───── API ─────
app.use('/api', publicRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Route inconnue' }));

// ───── Fichiers ─────
fs.mkdirSync(config.uploadsDir, { recursive: true });
app.use('/uploads', express.static(config.uploadsDir, { maxAge: '30d', immutable: true }));
app.use(express.static(config.distDir, { index: false, maxAge: '1h' }));

// Angular gère ses propres routes (/admin, etc.) : on renvoie index.html
app.get('/{*path}', (_req, res) => {
  res.sendFile(path.join(config.distDir, 'index.html'), (err) => {
    if (err) res.status(500).send('Site non compilé : lance « npm run build » avant de démarrer le serveur.');
  });
});

// ───── Erreurs ─────
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? `Photo trop lourde (max ${config.maxUploadMb} Mo)` : err.message;
    return res.status(400).json({ error: msg });
  }
  const status = err.status ?? 500;
  if (status >= 500) log.error(err);
  // Les erreurs prévues (HttpError) gardent leur message ; les autres restent génériques.
  res.status(status).json({ error: err instanceof HttpError || status < 500 ? err.message : 'Erreur serveur' });
});

async function start() {
  if (config.runMigrationsOnStart) {
    try {
      await migrate();
    } catch (e) {
      // On démarre quand même : le site affiche son contenu de secours et l'erreur reste visible dans stderr.log
      log.error('Base de données inaccessible ou non initialisée :', e.message);
    }
  }
  scheduleBackups();
  app.listen(config.port, () => log.info(`${config.appName} en ligne sur le port ${config.port} (${config.isProd ? 'production' : 'développement'})`));
}

start();
