// Construit un zip prêt à envoyer sur cPanel : site compilé + serveur,
// avec un package.json qui ne contient QUE les dépendances du serveur
// (l'installation sur l'hébergement est ainsi rapide et légère).
// Usage : npm run package   →   deploy/iverbond-portfolio.zip
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'deploy');
const stage = path.join(out, 'iverbond-portfolio');
const run = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: 'inherit' });

const SERVER_DEPS = ['express', 'mysql2', 'bcryptjs', 'jsonwebtoken', 'cookie-parser', 'multer', 'helmet', 'express-rate-limit', 'dotenv', 'nodemailer', 'node-cron'];

console.log('› Compilation du site…');
run('node node_modules/@angular/cli/bin/ng.js build --configuration production');

console.log('› Préparation du dossier…');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(stage, { recursive: true });
for (const item of ['app.cjs', 'main.js', 'server', 'dist', '.env.example', 'DEPLOY.md']) {
  fs.cpSync(path.join(root, item), path.join(stage, item), { recursive: true });
}
fs.mkdirSync(path.join(stage, 'uploads'), { recursive: true });
fs.writeFileSync(path.join(stage, 'uploads', '.gitkeep'), '');

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const deps = Object.fromEntries(SERVER_DEPS.map((d) => [d, pkg.dependencies[d]]));
for (const [d, v] of Object.entries(deps)) if (!v) throw new Error(`Dépendance serveur introuvable : ${d}`);
fs.writeFileSync(
  path.join(stage, 'package.json'),
  JSON.stringify(
    {
      name: 'iverbond-portfolio',
      private: true,
      engines: { node: '>=20' },
      scripts: { start: 'node app.cjs', 'db:migrate': 'node server/db/setup.js', 'db:setup': 'node server/db/setup.js', 'db:backup': 'node server/db/backup-cli.js' },
      dependencies: deps,
    },
    null,
    2,
  ) + '\n',
);

console.log('› Création du zip…');
run(`zip -qr ../iverbond-portfolio.zip .`, stage);
const size = (fs.statSync(path.join(out, 'iverbond-portfolio.zip')).size / 1024 / 1024).toFixed(1);
console.log(`✓ deploy/iverbond-portfolio.zip (${size} Mo) — à extraire dans ~/iverbond-portfolio sur cPanel`);
