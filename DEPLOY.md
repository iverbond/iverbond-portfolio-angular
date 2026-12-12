# Mise en production — iverbond.vendornix.com (cPanel)

Ce zip contient déjà le site compilé (`dist/`) et le serveur (`server/`, `app.cjs`, et `main.js` qui le lance).
Son `package.json` ne liste que les dépendances du serveur : l'installation est légère.
Le projet se développe avec **pnpm** ; sur le serveur, le « Run NPM Install » de cPanel (npm) fonctionne tel quel avec ce `package.json` simplifié.

## 1. Sous-domaine + HTTPS
1. cPanel › **Domains** › *Create A New Domain* : `iverbond.vendornix.com`
   (décoche « Share document root » si proposé).
2. Si les DNS de vendornix.com sont ailleurs (Cloudflare…) : ajoute un enregistrement **A** `iverbond` → IP du serveur cPanel.
3. cPanel › **SSL/TLS Status** › coche le sous-domaine › **Run AutoSSL**.
   Le HTTPS est indispensable : sans lui, la connexion au back office est refusée.

## 2. Base de données
cPanel › **MySQL® Databases** :
1. Crée la base, par ex. `portfolio` (cPanel la nomme `<compte>_portfolio`).
2. Crée l'utilisateur, par ex. `portfolio`, avec un mot de passe fort.
3. *Add User To Database* → coche **ALL PRIVILEGES**.

## 3. Fichiers
cPanel › **File Manager** › dossier personnel (`/home/<compte>`, **pas** `public_html`) :
1. *Upload* `iverbond-portfolio.zip`.
2. Clic droit › *Extract* → un dossier `iverbond-portfolio/` apparaît.

## 4. Application Node.js
cPanel › **Setup Node.js App** › *Create Application* :

| Champ | Valeur |
|---|---|
| Node.js version | 20 ou plus (la plus récente proposée) |
| Application mode | Production |
| Application root | `iverbond-portfolio` |
| Application URL | `iverbond.vendornix.com` |
| Application startup file | `main.js` |

*Environment variables* (bouton **Add Variable**) — la liste complète et commentée est dans `.env.example` :

| Nom | Valeur |
|---|---|
| `NODE_ENV` | `production` |
| `TRUST_PROXY` | `true` |
| `FRONTEND_URL` | `https://iverbond.vendornix.com` |
| `DB_NAME` | `cp2393306p04_portfolio` |
| `DB_USER` | `cp2393306p04_portfolio` |
| `DB_PASSWORD` | le mot de passe de l'étape 2 |
| `JWT_SECRET` | 32 caractères minimum (voir ci-dessous) |
| `OWNER_EMAIL` | ton email de connexion au back office |
| `OWNER_PASSWORD` | ton mot de passe (10 caractères minimum) |
| `SMTP_HOST` | `mail.vendornix.com` |
| `SMTP_PORT` / `SMTP_SECURE` | `465` / `true` |
| `SMTP_USER` / `SMTP_PASSWORD` | un compte créé dans cPanel › **Email Accounts** (ex. `no-reply@vendornix.com`) |
| `EMAIL_FROM` | la même adresse que `SMTP_USER` |
| `ADMIN_NOTIFICATION_EMAIL` | l'adresse qui reçoit les messages du site (par défaut : `OWNER_EMAIL`) |
| `BACKUP_ENABLED` | `true` |
| `MYSQLDUMP_PATH` | résultat de `which mysqldump` dans le Terminal (souvent `/usr/bin/mysqldump`) |

Générer `JWT_SECRET` : `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Clique **Create**.

## 5. Installation
1. Sur la page de l'application : **Run NPM Install** (attends la fin).
2. **Restart**. C'est tout : au démarrage, le serveur applique les migrations de la base,
   crée ton compte admin (s'il n'existe encore aucun utilisateur) et le contenu de départ.
   Plus besoin du Terminal. (`npm run db:migrate` existe toujours si tu préfères le lancer à la main.)

## 6. Vérification
- `https://iverbond.vendornix.com` → le site s'affiche.
- `https://iverbond.vendornix.com/admin` → connexion avec OWNER_EMAIL / OWNER_PASSWORD.
- Back office › **Base & emails** : « Envoyer le test » doit t'envoyer un email, « Sauvegarder maintenant » doit créer une sauvegarde.
- Envoie-toi un message via la section Contact : il arrive dans **Messages** et par email.

## 7. Sécurité (après la première connexion)
1. Supprime la variable `OWNER_PASSWORD` dans Setup Node.js App, puis **Restart**.
2. Change ton mot de passe dans **Mon compte** (ou via « Mot de passe oublié ? » sur la page de connexion).
3. Inclus `iverbond/portfolio/uploads/` (photos) et `backups/` dans tes sauvegardes cPanel.

## Base de données : migrations et sauvegardes
- **Migrations** : chaque fichier `server/db/migrations/NNN_nom.sql` est appliqué une seule fois, dans l'ordre, au démarrage
  (suivi dans la table `schema_migrations`). Pour faire évoluer la base : ajoute `003_…sql`, ne modifie jamais un fichier déjà appliqué.
- **Sauvegardes** : `mysqldump` compressé dans `backups/database/`, chaque nuit (`BACKUP_CRON`), les `BACKUP_RETENTION_COUNT` dernières gardées.
  En cas d'échec, une alerte part par email. Téléchargement depuis le back office › **Base & emails**.
- cPanel peut mettre l'application en veille la nuit si personne ne visite le site. Pour une sauvegarde garantie,
  ajoute aussi une tâche dans cPanel › **Cron Jobs** :
  `cd ~/iverbond/portfolio && source ~/nodevenv/iverbond/portfolio/*/bin/activate && npm run db:backup`

## Déploiement automatique (GitHub Actions + FTP)
Une fois l'installation ci-dessus faite une première fois, chaque push sur la branche **`cpanel-deploy`** met le site à jour tout seul
(`master` reste la branche de travail : pour publier, fusionne `master` dans `cpanel-deploy`)
(compilation, envoi par FTP des seuls fichiers modifiés, redémarrage). Tes photos `uploads/` ne sont jamais touchées.

Sur GitHub › dépôt › **Settings › Secrets and variables › Actions › New repository secret** :

| Secret | Valeur |
|---|---|
| `FTP_SERVER` | l'hôte FTP (cPanel › FTP Accounts › *Configure FTP Client*, souvent `ftp.vendornix.com`) |
| `FTP_USERNAME` | ton utilisateur FTP (compte principal : `cp2393306p04`) |
| `FTP_PASSWORD` | son mot de passe |
| `FTP_SERVER_DIR` | *optionnel* — par défaut `iverbond/portfolio/` (chemin depuis la racine du compte FTP, avec `/` final) |
| `FTP_PROTOCOL` | *optionnel* — `ftps` par défaut ; mets `ftp` si ton hébergeur ne gère pas le FTP chiffré |

Lancer à la main : onglet **Actions › Déployer sur cPanel (FTP) › Run workflow**.
Le FTP ne peut pas lancer de commandes : si une **dépendance du serveur** change (rare), clique **Run NPM Install** dans Setup Node.js App.

## Mettre à jour plus tard
Sur ton ordinateur : `pnpm package`, envoie le nouveau zip, extrais-le **par-dessus** l'ancien dossier
(tes photos dans `uploads/` sont conservées), puis **Restart**. Si les dépendances ont changé : **Run NPM Install** avant.

## En cas de problème
- **Page « Site non compilé »** : le dossier `dist/` manque, réextrais le zip.
- **503 / l'app ne démarre pas** : regarde `stderr.log` dans `iverbond-portfolio/`, souvent une variable manquante
  (le message cite son nom) ou de mauvais identifiants MySQL.
- **Connexion admin impossible alors que le mot de passe est bon** : le site n'est pas en HTTPS (étape 1.3).
- **« Configuration invalide » dans stderr.log** : le message liste les variables à corriger (ex. JWT_SECRET trop court).
- **Erreur 500 sur le site** : la base est inaccessible, vérifie DB_NAME / DB_USER / DB_PASSWORD et les privilèges (étape 2).
