// Usage : npm run db:migrate   (facultatif : le serveur fait la même chose à chaque démarrage)
import { pool } from './pool.js';
import { migrate } from './migrate.js';
import { assertConfig } from '../config.js';

try {
  assertConfig();
  await migrate({ seed: true });
} catch (e) {
  console.error('✗', e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
