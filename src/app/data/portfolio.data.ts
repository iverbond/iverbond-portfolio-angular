import { Portfolio } from './portfolio.model';

/**
 * ─────────────────────────────────────────────────────────────
 *  TOUT LE CONTENU DU PORTFOLIO EST ICI.
 *  Les lignes marquées ✎ sont des exemples à remplacer par
 *  ta vraie histoire. Aucun autre fichier n'est à toucher pour
 *  mettre à jour textes, chapitres, projets ou photos.
 *
 *  Photos : dépose-les dans /public/memories/ (jpg/webp, ~1600px
 *  de large max) puis change le champ `src` correspondant.
 * ─────────────────────────────────────────────────────────────
 */
export const PORTFOLIO: Portfolio = {
  profile: {
    name: 'Iverbond',
    firstName: 'Iverbond',
    roles: ['Développeur', 'Entrepreneur', 'Bâtisseur de produits', 'Curieux de tout'],
    tagline: 'Je construis des produits qui rassemblent les gens, et je garde les yeux ouverts sur ce qui se passe entre deux lignes de code.',
    location: 'Ville, Pays', // ✎
    portrait: 'memories/portrait.svg', // ✎ remplace par ta photo (format portrait 4:5)
    manifesto: [
      'Un CV dit ce que j’ai fait. Ce portfolio raconte qui je suis.',
      'Ici, le développeur et l’entrepreneur croisent l’ami, le voyageur, le fils, le rêveur. Parce qu’on ne construit rien de grand en séparant ce qu’on fait de ce qu’on est.',
      'Prends le temps. Bascule entre les deux facettes avec la lentille en haut de page, feuillette l’album, et si quelque chose résonne, écris-moi.',
    ],
    signature: 'Iverbond',
  },

  chapters: [
    { year: '20XX', facet: 'perso', title: 'Les racines', text: 'D’où je viens, ce qui m’a construit, la première étincelle. ✎' }, // ✎
    { year: '20XX', facet: 'pro', title: 'Première ligne de code', text: 'Le moment où j’ai compris qu’un écran pouvait devenir un outil pour changer les choses. ✎' },
    { year: '20XX', facet: 'perso', title: 'Le voyage qui a tout changé', text: 'Une rencontre, un lieu, une leçon que je porte encore. ✎' },
    { year: '20XX', facet: 'pro', title: 'Naissance de Vendornix Events', text: 'Simplifier l’organisation d’événements et la relation avec les prestataires. Premier vrai produit, premiers vrais utilisateurs. ✎' },
    { year: '20XX', facet: 'pro', title: 'OpenLens Media', text: 'Donner un regard ouvert et indépendant sur l’actualité et la culture. ✎' },
    { year: 'Aujourd’hui', facet: 'perso', title: 'Ce qui compte maintenant', text: 'Ce que je cherche, ce que j’apprends, les gens avec qui j’ai envie de construire la suite. ✎' },
  ],

  projects: [
    {
      name: 'Vendornix Events',
      kind: 'Plateforme événementielle',
      pitch: 'Organiser, vendre et piloter des événements de bout en bout : billetterie, prestataires et logistique au même endroit.', // ✎
      role: 'Fondateur · Développeur principal',
      stack: ['Angular', 'Node.js', 'API REST', 'Paiements'], // ✎
      url: 'https://vendornix.com', // ✎
      accent: '#1e7fcb',
    },
    {
      name: 'OpenLens Media',
      kind: 'Média indépendant',
      pitch: 'Un média qui ouvre l’objectif : histoires, reportages et regards qu’on ne voit pas ailleurs.', // ✎
      role: 'Fondateur · Direction produit',
      stack: ['Web', 'Contenu', 'Vidéo', 'Communauté'], // ✎
      accent: '#14a89b',
    },
  ],

  // ✎ Remplace chaque `src` par une vraie photo et ajuste textes, dates, lieux.
  memories: [
    { src: 'memories/m01.svg', facet: 'pro', shape: 'wide', title: 'Lancement de Vendornix', caption: 'La salle était pleine, le Wi-Fi beaucoup moins.', date: '20XX', place: 'Ville' },
    { src: 'memories/m02.svg', facet: 'perso', shape: 'tall', title: 'Coucher de soleil', caption: 'Le genre de soirée où on refait le monde.', date: '20XX', place: 'Quelque part' },
    { src: 'memories/m03.svg', facet: 'pro', shape: 'square', title: 'Nuit de debug', caption: '3h du matin, café froid, bug résolu.', date: '20XX', place: 'Le bureau' },
    { src: 'memories/m04.svg', facet: 'perso', shape: 'square', title: 'En famille', caption: 'Ceux qui étaient là avant tout le reste.', date: '20XX', place: 'À la maison' },
    { src: 'memories/m05.svg', facet: 'pro', shape: 'tall', title: 'Sur scène', caption: 'Première prise de parole devant un vrai public.', date: '20XX', place: 'Conférence' },
    { src: 'memories/m06.svg', facet: 'perso', shape: 'wide', title: 'La route', caption: 'Partir sans tout planifier, revenir changé.', date: '20XX', place: 'En chemin' },
    { src: 'memories/m07.svg', facet: 'pro', shape: 'square', title: 'L’équipe', caption: 'Rien ne se construit seul.', date: '20XX', place: 'Ville' },
    { src: 'memories/m08.svg', facet: 'perso', shape: 'tall', title: 'Les amis', caption: 'Les fous rires qui valent toutes les réussites.', date: '20XX', place: 'Ville' },
    { src: 'memories/m09.svg', facet: 'perso', shape: 'square', title: 'Passion', caption: 'Le hobby qui me vide la tête.', date: '20XX', place: 'Dehors' },
  ],

  values: ['Exigence', 'Transparence', 'Impact local', 'Curiosité', 'Loyauté'], // ✎

  passions: [
    { icon: '◐', title: 'Photographie', text: 'Capturer la lumière et les gens tels qu’ils sont. ✎' },
    { icon: '♫', title: 'Musique', text: 'Ce qui tourne en boucle pendant que je code. ✎' },
    { icon: '⌁', title: 'Voyages', text: 'Chaque ville m’apprend une nouvelle façon de voir. ✎' },
    { icon: '✦', title: 'Transmettre', text: 'Partager ce que j’apprends avec ceux qui commencent. ✎' },
  ],

  now: [
    { label: 'Je construis', value: 'La prochaine version de Vendornix Events' }, // ✎
    { label: 'J’apprends', value: 'Quelque chose de nouveau ✎' },
    { label: 'Je lis', value: 'Titre du livre ✎' },
    { label: 'J’écoute', value: 'Artiste / album ✎' },
  ],

  contact: {
    email: 'contact@exemple.com', // ✎
    links: [
      { label: 'GitHub', url: 'https://github.com/iverbond' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/' }, // ✎
      { label: 'Instagram', url: 'https://www.instagram.com/' }, // ✎
    ],
  },
};
