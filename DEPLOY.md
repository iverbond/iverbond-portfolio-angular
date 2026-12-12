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
| Application startup file | `main.js` (ou `app.cjs`, les deux marchent) |

*Environment variables* (bouton **Add Variable**) :

| Nom | Valeur |
|---|---|
| `NODE_ENV` | `production` |
| `DB_HOST` | `localhost` |
| `DB_NAME` | `<compte>_portfolio` |
| `DB_USER` | `<compte>_portfolio` |
| `DB_PASSWORD` | le mot de passe de l'étape 2 |
| `JWT_SECRET` | une longue chaîne aléatoire (voir ci-dessous) |
| `ADMIN_EMAIL` | ton email de connexion au back office |
| `ADMIN_PASSWORD` | ton mot de passe (10 caractères minimum) |

Générer `JWT_SECRET` (sur ton ordinateur ou dans le Terminal cPanel) :
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Clique **Create**.

## 5. Installation
1. Sur la page de l'application : **Run NPM Install** (attends la fin).
2. En haut de la page, copie la commande *« Enter to the virtual environment »*.
3. cPanel › **Terminal** : colle-la, Entrée, puis :
   ```bash
   npm run db:setup
   ```
   Tu dois voir : ✓ Tables prêtes · ✓ Compte admin · ✓ Contenu de départ inséré
4. Retour sur Setup Node.js App › **Restart**.

## 6. Vérification
- `https://iverbond.vendornix.com` → le site s'affiche.
- `https://iverbond.vendornix.com/admin` → connexion avec ADMIN_EMAIL / ADMIN_PASSWORD.
- Envoie-toi un message via la section Contact : il doit apparaître dans **Messages**.

## 7. Sécurité (après la première connexion)
1. Supprime la variable `ADMIN_PASSWORD` dans Setup Node.js App, puis **Restart**.
2. Change ton mot de passe dans **Mon compte**.
3. Inclus `iverbond-portfolio/uploads/` (tes photos) dans tes sauvegardes cPanel.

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
