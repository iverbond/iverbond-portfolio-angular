// Usage : npm run db:backup   (pratique dans une tâche Cron de cPanel)
import { runBackup } from '../backup.js';
import { mailAlert } from '../mail.js';

try {
  await runBackup();
} catch (e) {
  console.error('✗ Sauvegarde échouée :', e.message);
  await mailAlert('Sauvegarde de la base échouée', e.message);
  process.exitCode = 1;
}
