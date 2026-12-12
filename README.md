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
cp .env.example .env          # valeurs de dev prêtes : ajuste DB_USER / DB_PASSWORD
pnpm server:dev               # API sur http://localhost:3400 (migrations + compte admin au démarrage)
pnpm start                    # site sur http://localhost:4400 (les appels /api sont redirigés vers l'API)
```

## Base de données, emails, sauvegardes
- Migrations versionnées dans `server/db/migrations/`, appliquées au démarrage.
- SMTP (nodemailer) : notification des messages de contact, « mot de passe oublié », alertes. Sans `SMTP_HOST`, les emails s'affichent dans la console.
- Sauvegardes `mysqldump` planifiées (`BACKUP_CRON`) + `pnpm db:backup`, téléchargeables depuis le back office.

## Déploiement sur cPanel
Voir **DEPLOY.md** (pas-à-pas complet). En bref : sous-domaine + AutoSSL, base MySQL, *Setup Node.js App*
(startup file `main.js`, variables de `.env.example`), **Run NPM Install**, **Restart**. Ensuite, chaque push sur
la branche `cpanel-deploy` déploie automatiquement par FTP (GitHub Actions).

## Modifier le contenu
Tout se fait depuis `/admin`. Le fichier `src/app/data/portfolio.data.ts` ne sert que de contenu de secours
(affiché si l'API est injoignable) et de base pour `server/db/seed.json`.
