// =============================================================================
// gameData.js — Catalogue des 13 objets du jeu
// =============================================================================
//
// RÔLE
//   Source de vérité unique pour toutes les données du jeu :
//   définitions des catégories et liste complète des 13 objets cyberpunk.
//
// STRUCTURE D'UN OBJET
//   id          → identifiant unique, doit correspondre au `name` dans assets.js
//   category    → 'videogame' | 'film' | 'manga'
//   cardLabel   → texte affiché sur la carte (face recto)
//   hint        → indice affiché après 3 erreurs (ex: "Jeu Vidéo")
//   info        → données statiques { title, description, year }
//                 utilisées si l'API est absente ou indisponible
//   apiEndpoint → URL TMDB (null = données statiques uniquement)
//
// CONNEXION TMDB
//   Format film   : https://api.themoviedb.org/3/movie/{id}
//   Format série  : https://api.themoviedb.org/3/tv/{id}
//   Le token Bearer est lu depuis import.meta.env.VITE_TMDB_TOKEN (cardGame.js).
//   La réponse est automatiquement traduite en français (language=fr-FR).
//
// RÉPARTITION DES 13 OBJETS
//   Jeux vidéo (violet)  : 5 objets — apiEndpoint: null (TMDB ne couvre pas les jeux)
//   Films · Séries (rouge) : 5 objets — connectés TMDB
//   Manga · Animé (vert) : 3 objets — connectés TMDB
//
// AJOUTER UN OBJET
//   1. Déposez son .glb dans public/objets/
//   2. Ajoutez-le dans assets.js avec interact: true et le même name
//   3. Ajoutez une entrée dans gameObjects ci-dessous
//
// =============================================================================


// =============================================================================
// CATÉGORIES
// =============================================================================

export const CATEGORIES = {
  VIDEOGAME: 'videogame',
  FILM:      'film',
  MANGA:     'manga'
};


// =============================================================================
// LES 13 OBJETS DU JEU (7 jeux vidéo · 6 films · 3 mangas)
// =============================================================================
//
// Chaque objet contient :
//   id          → identifiant unique (doit correspondre au `name` dans assets.js)
//   category    → 'videogame', 'film', ou 'manga'
//   cardLabel   → texte affiché sur la carte
//   hint        → indice affiché après 3 erreurs
//   info        → données statiques affichées sur la face arrière de la carte
//   apiEndpoint → URL de votre API (null = données statiques)

export const gameObjects = [


  // ─────────────────────────────────────────────────────────────────────────
  // JEUX VIDÉO  —  cartes violettes
  // ─────────────────────────────────────────────────────────────────────────

  {
    id:          'b12_robot',
    category:    CATEGORIES.VIDEOGAME,
    cardLabel:   'STRAY',
    hint:        'Jeu Vidéo',
    info: {
      title:       'B-12 · Stray',
      description: 'Drone compagnon d\'un chat errant dans une cité dystopique abandonnée par les humains, gérée par des robots.',
      year:        '2022'
    },
    apiEndpoint: null  // → remplacez par votre URL
  },

  {
    id:          'deus_ex',
    category:    CATEGORIES.VIDEOGAME,
    cardLabel:   'DEUS EX',
    hint:        'Jeu Vidéo',
    info: {
      title:       'Deus Ex',
      description: 'Emblème du jeu transhumaniste. Adam Jensen, agent augmenté de Sarif Industries, navigue entre conspirations mondiales.',
      year:        '2000'
    },
    apiEndpoint: null
  },

  {
    id:          'buster_sword',
    category:    CATEGORIES.VIDEOGAME,
    cardLabel:   'FINAL FANTASY VII',
    hint:        'Jeu Vidéo',
    info: {
      title:       'Épée Buster · Final Fantasy VII Remake',
      description: 'Arme iconique de Cloud Strife, ex-SOLDAT combattant la corporation Shinra dans les bas-fonds de Midgar.',
      year:        '2020'
    },
    apiEndpoint: null
  },

  {
    id:          'nier_robot',
    category:    CATEGORIES.VIDEOGAME,
    cardLabel:   'NIER:AUTOMATA',
    hint:        'Jeu Vidéo',
    info: {
      title:       'Unité Robot · NieR:Automata',
      description: 'Automate de la Légion Machine. Dans un monde post-apocalyptique, machines et androïdes YoRHa s\'affrontent pour une humanité disparue.',
      year:        '2017'
    },
    apiEndpoint: null
  },

  {
    id:          'errata',
    category:    CATEGORIES.VIDEOGAME,
    cardLabel:   'CYBERPUNK 2077',
    hint:        'Jeu Vidéo',
    info: {
      title:       'Cyberpunk 2077',
      description: 'Dans Night City, V s\'allie à la conscience numérique de Johnny Silverhand pour survivre avec un chip neural volé.',
      year:        '2020'
    },
    apiEndpoint: null
  },



  // ─────────────────────────────────────────────────────────────────────────
  // FILMS & SÉRIES  —  cartes orange-rouge
  // ─────────────────────────────────────────────────────────────────────────

  {
    id:          'deckard_gun',
    category:    CATEGORIES.FILM,
    cardLabel:   'BLADE RUNNER',
    hint:        'Film · Série',
    info: {
      title:       'Sidearm de Deckard · Blade Runner',
      description: 'L\'arme de service du blade runner Rick Deckard, conçue pour retirer les réplicants Nexus-6 rebelles dans Los Angeles 2019.',
      year:        '1982'
    },
    apiEndpoint: 'https://api.themoviedb.org/3/movie/78'  // Blade Runner (1982) — TMDB
  },

  {
    id:          'robocop',
    category:    CATEGORIES.FILM,
    cardLabel:   'ROBOCOP',
    hint:        'Film · Série',
    info: {
      title:       'RoboCop',
      description: 'Cyborg policier d\'OCP dans un Detroit dystopique. Alex Murphy, tué en service, ressuscité en machine de justice.',
      year:        '1987'
    },
    apiEndpoint: 'https://api.themoviedb.org/3/movie/5548'  // RoboCop (1987) — TMDB
  },

  {
    id:          'sentinel_matrix',
    category:    CATEGORIES.FILM,
    cardLabel:   'THE MATRIX',
    hint:        'Film · Série',
    info: {
      title:       'Sentinelle · The Matrix',
      description: 'Machine de surveillance de Zion. Ces créatures tentaculaires patrouillent les tunnels, dernier bastion de l\'humanité libre.',
      year:        '1999'
    },
    apiEndpoint: 'https://api.themoviedb.org/3/movie/603'  // The Matrix (1999) — TMDB
  },

  {
    id:          'tron_disk',
    category:    CATEGORIES.FILM,
    cardLabel:   'TRON',
    hint:        'Film · Série',
    info: {
      title:       'Disque Identité · Tron',
      description: 'Arme et mémoire d\'un programme dans la Grille. Le disque contient l\'identité complète de son porteur.',
      year:        '1982'
    },
    apiEndpoint: 'https://api.themoviedb.org/3/movie/97'  // Tron (1982) — TMDB
  },

  {
    id:          'generic_obj',
    category:    CATEGORIES.FILM,
    cardLabel:   'READY PLAYER ONE',
    hint:        'Film · Série',
    info: {
      title:       'Ready Player One',
      description: 'Dans l\'OASIS, univers virtuel créé par James Halliday, Wade Watts part à la chasse aux œufs de Pâques pour hériter du contrôle du métavers.',
      year:        '2018'
    },
    apiEndpoint: 'https://api.themoviedb.org/3/movie/333339'  // Ready Player One (2018) — TMDB
  },


  // ─────────────────────────────────────────────────────────────────────────
  // MANGA & ANIMÉ  —  cartes citron vert
  // ─────────────────────────────────────────────────────────────────────────

  {
    id:          'dominator',
    category:    CATEGORIES.MANGA,
    cardLabel:   'PSYCHO-PASS',
    hint:        'Manga · Animé',
    info: {
      title:       'Dominator · Psycho-Pass',
      description: 'Arme de l\'Inspectorat qui adapte sa létalité selon le Crime Coefficient de la cible. Impossible à utiliser contre un innocent.',
      year:        '2012'
    },
    apiEndpoint: 'https://api.themoviedb.org/3/tv/42869'  // Psycho-Pass — TMDB
  },

  {
    id:          'spear_longinus',
    category:    CATEGORIES.MANGA,
    cardLabel:   'EVANGELION',
    hint:        'Manga · Animé',
    info: {
      title:       'Lance de Longin · Neon Genesis Evangelion',
      description: 'Arme divine capable de percer l\'A.T. Field absolu de l\'Adam. Utilisée lors du Second Impact.',
      year:        '1995'
    },
    apiEndpoint: 'https://api.themoviedb.org/3/tv/890'  // Neon Genesis Evangelion — TMDB
  },

  {
    id:          'zerocasco',
    category:    CATEGORIES.MANGA,
    cardLabel:   'CODE GEASS',
    hint:        'Manga · Animé',
    info: {
      title:       'Casque de Zéro · Code Geass',
      description: 'Masque emblématique de Lelouch vi Britannia, leader masqué de l\'Ordre des Chevaliers Noirs.',
      year:        '2006'
    },
    apiEndpoint: 'https://api.themoviedb.org/3/tv/1972'  // Code Geass — TMDB
  },



];
