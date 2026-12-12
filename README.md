# Iverbond — Portfolio pro & perso (tout-en-un)

Site public + back office d'administration dans **un seul dossier** :

| Partie | Techno | Dossier |
|---|---|---|
| Site public + back office | Angular 22 (standalone, signals, zoneless) | `src/` |
| API | Node.js + Express 5 | `server/` |
| Base de données | MySQL / MariaDB | `server/db/schema.sql` |
| Animations | GSAP + ScrollTrigger (scrub), Lenis (défilement fluide) | `src/app/shared/scroll-fx.ts` |

## Identité visuelle
- Trio de bleus défini en haut de `src/styles.scss` : marine `#203A5F`, azur `#1E7FCB`, bleu-vert `#14A89B`.
- **Mode clair / sombre** : suit l'appareil, bouton dans la barre du haut, choix mémorisé.
- **« La lentille »** Tout / Pro / Perso : filtre l'album, estompe ce qui ne correspond pas, change l'accent (azur = pro, bleu-vert = perso).
- Animations « scrub » (elles suivent la molette) : nom qui se disperse, manifeste qui s'allume mot à mot, frise qui se dessine, projets épinglés en défilement horizontal, profondeur sur l'album. Coupées automatiquement si le visiteur a activé « réduire les animations ».

## Back office (`/admin`)
Connexion sécurisée (cookie httpOnly, 5 essais puis blocage 15 min), puis :
tableau de bord, **Memories** (upload par glisser-déposer, facette, légende, ordre par glisser-déposer, masquer),
**Histoire** (chapitres), **Projets**, **Profil & passions** (accroche, manifeste, valeurs, « en ce moment », réseaux),
**Messages** du formulaire de contact, **Mon compte** (mot de passe).

---

## Développement local
Prérequis : Node 20+, pnpm (`corepack enable`), MySQL ou MariaDB.

```bash
pnpm install
cp .env.example .env          # puis remplis DB_*, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
pnpm db:setup                 # crée les tables, ton compte admin et le contenu de départ
pnpm server:dev               # API sur http://localhost:3000
pnpm start                    # site sur http://localhost:4200 (les appels /api sont redirigés vers le serveur)
```

## Déploiement sur cPanel

1. **Base de données** — cPanel › *MySQL Databases* : crée une base, un utilisateur, et donne-lui *ALL PRIVILEGES* sur la base.
2. **Préparer le zip sur ton ordinateur** : `pnpm install && pnpm package` (crée `deploy/iverbond-portfolio.zip`, à extraire sur le serveur).
3. **Envoyer les fichiers** dans un dossier hors de `public_html`, par ex. `~/portfolio` (Gestionnaire de fichiers ou Git) :
   tout le projet **sauf** `node_modules/`, `.env` et `.angular/`. N'oublie pas `dist/`.
4. **Setup Node.js App** › *Create Application* :
   - Node.js version : 20 ou plus
   - Application mode : Production
   - Application root : `portfolio`
   - Application URL : ton domaine
   - Application startup file : **`app.cjs`**
   - *Environment variables* : celles de `.env.example` (avec tes vraies valeurs).
5. Clique **Run NPM Install**, puis ouvre le terminal cPanel (commande affichée en haut de la page de l'app pour entrer dans l'environnement) et lance :
   `npm run db:setup`
6. **Restart**. Le site est en ligne, le back office sur `https://ton-domaine/admin`.
7. Sécurité : après le premier `db:setup`, retire `ADMIN_PASSWORD` des variables d'environnement, et change ton mot de passe dans *Mon compte*.

Mise à jour du site : automatique via GitHub Actions (push sur `cpanel-deploy`), voir DEPLOY.md.
Les photos envoyées depuis le back office sont dans `uploads/` : pense à l'inclure dans tes sauvegardes cPanel.

## Modifier le contenu
Tout se fait depuis `/admin`. Le fichier `src/app/data/portfolio.data.ts` ne sert que de contenu de secours
(affiché si l'API est injoignable) et de base pour `server/db/seed.json`.
