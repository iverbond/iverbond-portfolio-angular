# Iverbond — Portfolio pro & perso

Portfolio Angular 22 (standalone, zoneless, signals) qui mêle vie professionnelle et vie personnelle.

## Le concept : « La lentille »
Un sélecteur **Tout / Pro / Perso** dans la barre de navigation agit comme un objectif photo :
il recolore tout le site (or pour le pro, corail pour le perso), filtre l'album Memories
et estompe les chapitres, projets et passions qui ne correspondent pas à la facette choisie.

## Sections
1. **Hero** : nom animé lettre par lettre, rôles qui défilent, portrait en arche.
2. **Pourquoi ce portfolio** : un court manifeste.
3. **Histoire** : frise chronologique qui mélange chapitres pro et perso.
4. **Projets** : Vendornix Events, OpenLens Media (halo qui suit le curseur).
5. **Memories** : album photo en mosaïque, filtres, visionneuse plein écran (flèches clavier, Échap).
6. **Hors écran** : passions, « En ce moment », valeurs.
7. **Contact**.

## Personnaliser
Tout le contenu est dans **`src/app/data/portfolio.data.ts`**. Les lignes marquées `✎` sont des exemples à remplacer.
Les photos vont dans `public/memories/` (jpg/webp, ~1600 px de large), puis on change le champ `src`.

## Lancer
```bash
npm install
npm start        # http://localhost:4200
npm run build    # sortie dans dist/iverbond-portfolio/browser
```
