// =============================================================================
// cardGame.js — Interface des cartes (glisser-déposer)
// =============================================================================
//
// RÔLE
//   Affiche les 13 cartes en bas de l'écran quand un objet est sélectionné.
//   Le joueur doit glisser la bonne carte vers la zone de dépôt centrale.
//   Les cartes déjà validées disparaissent du plateau au fil du jeu.
//
// RÈGLES
//   - Les cartes disponibles (non encore trouvées) sont mélangées aléatoirement
//   - La zone de dépôt n'apparaît que quand le joueur commence à glisser
//   - 3 erreurs maximum → un indice de catégorie s'affiche
//   - Re-clic sur un objet déjà trouvé → carte d'info directement sans rejouer
//
// API TMDB
//   Chaque objet peut avoir un `apiEndpoint` défini dans gameData.js.
//   Si configuré, les infos (titre, description, année) sont récupérées depuis TMDB
//   en français (language=fr-FR). En cas d'échec, fallback sur données statiques.
//   Token lu depuis import.meta.env.VITE_TMDB_TOKEN (.env local / Vercel env var).
//
// ÉVÉNEMENTS
//   Écoute → 'objectSelected'   { objectId }              affiche les cartes
//   Écoute → 'objectAborted'                              masque les cartes
//   Émet   → 'cardCorrect'      { objectId, objectData, dejaValide? }
//
// =============================================================================

import './cardGame.css';
import { gameObjects } from './gameData.js';


// =============================================================================
// ICÔNES PAR CATÉGORIE
// =============================================================================
// Pour changer une icône, modifiez simplement l'emoji ici

const ICONES_CATEGORIES = {
  videogame: '🎮',
  film:      '🎬',
  manga:     '📖'
};


// =============================================================================
// CONSTANTES
// =============================================================================

const MAX_ERREURS = 3; // nombre d'erreurs avant d'afficher l'indice


// =============================================================================
// ÉTAT DU JEU
// =============================================================================

let idObjetCourant = null; // id de l'objet 3D actuellement sélectionné
let nombreErreurs  = 0;    // compteur d'erreurs pour l'objet courant
let idCarteSaisie  = null; // id de la carte en cours de glissement

// Objets déjà validés : id → données (pour affichage direct au re-clic)
const objetsCompletes = new Map();


// =============================================================================
// CRÉATION DU HTML
// =============================================================================

// Panneau du bas contenant les cartes
const panneau = document.createElement('div');
panneau.id    = 'card-game-panel';
panneau.innerHTML = `
  <div id="card-game-header">
    <span id="card-game-instruction">Glissez la bonne carte vers l'objet</span>
    <span id="card-game-attempts"></span>
  </div>

  <!-- Barre d'indice (visible après 3 erreurs) -->
  <div id="card-hint-bar">
    <span id="hint-icon">💡</span>
    <span id="hint-text"></span>
  </div>

  <!-- Les cartes s'affichent ici, avec défilement horizontal -->
  <div id="card-scroll-track"></div>
`;
document.body.appendChild(panneau);

// Zone de dépôt (le cercle central)
const zoneDepot = document.createElement('div');
zoneDepot.id    = 'drop-zone';
zoneDepot.innerHTML = `<span id="drop-zone-label">Déposez<br>ici</span>`;
document.body.appendChild(zoneDepot);


// =============================================================================
// RÉFÉRENCES AUX ÉLÉMENTS DU DOM
// =============================================================================

const affichageErreurs = panneau.querySelector('#card-game-attempts');
const barreIndice      = panneau.querySelector('#card-hint-bar');
const texteIndice      = panneau.querySelector('#hint-text');
const pisteCartes      = panneau.querySelector('#card-scroll-track');


// =============================================================================
// INITIALISATION (appelée depuis main.js après le clic "Jouer")
// =============================================================================

export function initCardGame() {
  // On écoute les événements du jeu
  window.addEventListener('objectSelected', onObjetSelectionne);
  window.addEventListener('objectAborted',  masquerCartes);

  // Gestion du glisser-déposer sur la zone centrale
  zoneDepot.addEventListener('dragover',  onDragOver);
  zoneDepot.addEventListener('dragleave', onDragLeave);
  zoneDepot.addEventListener('drop',      onDrop);
}


// =============================================================================
// AFFICHAGE DES CARTES
// =============================================================================

// Appelé quand l'utilisateur clique sur un objet 3D
function onObjetSelectionne(evenement) {
  const id = evenement.detail.objectId;

  // Si l'objet a déjà été validé → on affiche directement la carte d'info
  if (objetsCompletes.has(id)) {
    window.dispatchEvent(new CustomEvent('cardCorrect', {
      detail: { objectId: id, objectData: objetsCompletes.get(id), dejaValide: true }
    }));
    return;
  }

  // Sinon → jeu normal
  idObjetCourant = id;
  nombreErreurs  = 0;

  reinitialiserIndice();
  afficherCartes();
  afficherPanneau();
}

function afficherPanneau() {
  panneau.classList.add('visible');
  // La zone de dépôt n'apparaît que quand l'utilisateur commence à glisser
  mettreAJourAffichageErreurs();
}

function masquerCartes() {
  panneau.classList.remove('visible');
  zoneDepot.classList.remove('visible');
  zoneDepot.classList.remove('drag-over');
  idObjetCourant = null;
}

// Génère le HTML des cartes dans un ordre aléatoire,
// en excluant les objets déjà validés
function afficherCartes() {
  pisteCartes.innerHTML = '';

  const cartesMelangees = gameObjects
    .filter(objet => !objetsCompletes.has(objet.id))
    .sort(() => Math.random() - 0.5);

  cartesMelangees.forEach(objet => {
    const carte = document.createElement('div');
    carte.className       = `game-card cat-${objet.category}`;
    carte.draggable       = true;
    carte.dataset.cardId  = objet.id; // on stocke l'id pour la vérification

    carte.innerHTML = `
      <div class="card-window-bar">
        <span class="card-dot"></span>
        <span class="card-dot"></span>
        <span class="card-dot"></span>
      </div>
      <div class="card-body">
        <span class="card-icon">${ICONES_CATEGORIES[objet.category]}</span>
        <span class="card-label">${objet.cardLabel}</span>
      </div>
    `;

    carte.addEventListener('dragstart', onDragStart);
    carte.addEventListener('dragend',   onDragEnd);
    pisteCartes.appendChild(carte);
  });
}


// =============================================================================
// GLISSER-DÉPOSER
// =============================================================================

// L'utilisateur commence à glisser une carte → la zone de dépôt apparaît
function onDragStart(evenement) {
  idCarteSaisie = evenement.currentTarget.dataset.cardId;
  evenement.currentTarget.classList.add('dragging');
  evenement.dataTransfer.effectAllowed = 'move';
  zoneDepot.classList.add('visible');
}

// L'utilisateur relâche la carte → la zone de dépôt disparaît
function onDragEnd(evenement) {
  evenement.currentTarget.classList.remove('dragging');
  zoneDepot.classList.remove('visible');
  zoneDepot.classList.remove('drag-over');
}

// La carte entre dans la zone de dépôt
function onDragOver(evenement) {
  evenement.preventDefault(); // nécessaire pour autoriser le drop
  evenement.dataTransfer.dropEffect = 'move';
  zoneDepot.classList.add('drag-over');
}

// La carte sort de la zone de dépôt sans être relâchée
function onDragLeave() {
  zoneDepot.classList.remove('drag-over');
}

// La carte est relâchée dans la zone de dépôt
function onDrop(evenement) {
  evenement.preventDefault();
  zoneDepot.classList.remove('drag-over');

  if (!idCarteSaisie || !idObjetCourant) return;

  if (idCarteSaisie === idObjetCourant) {
    onBonneCarte();
  } else {
    onMauvaiseCarte();
  }
}


// =============================================================================
// RÉSULTATS DU GLISSEMENT
// =============================================================================

// L'utilisateur a glissé la bonne carte
async function onBonneCarte() {
  const donnees = await chargerDonneesObjet(idObjetCourant);

  // On mémorise cet objet comme validé pour les re-clics futurs
  objetsCompletes.set(idObjetCourant, donnees);

  masquerCartes();

  window.dispatchEvent(new CustomEvent('cardCorrect', {
    detail: { objectId: idObjetCourant, objectData: donnees }
  }));
}

// L'utilisateur a glissé la mauvaise carte
function onMauvaiseCarte() {
  nombreErreurs++;
  mettreAJourAffichageErreurs();

  // Effet de secousse sur la carte incorrecte
  const carteIncorrecte = pisteCartes.querySelector(`[data-card-id="${idCarteSaisie}"]`);
  if (carteIncorrecte) {
    carteIncorrecte.classList.add('wrong-shake');
    carteIncorrecte.addEventListener('animationend', () => {
      carteIncorrecte.classList.remove('wrong-shake');
    }, { once: true });
  }

  // Après MAX_ERREURS erreurs, on affiche un indice
  if (nombreErreurs >= MAX_ERREURS) afficherIndice();
}


// =============================================================================
// INDICE (après trop d'erreurs)
// =============================================================================

function afficherIndice() {
  const objet = gameObjects.find(o => o.id === idObjetCourant);
  if (!objet) return;

  texteIndice.textContent = `Indice : c'est un(e) ${objet.hint}`;
  barreIndice.classList.add('visible');
}

function reinitialiserIndice() {
  barreIndice.classList.remove('visible');
  texteIndice.textContent = '';
}


// =============================================================================
// AFFICHAGE DU COMPTEUR D'ERREURS
// =============================================================================

function mettreAJourAffichageErreurs() {
  if (nombreErreurs === 0) {
    affichageErreurs.textContent = '';
    return;
  }

  const restantes = MAX_ERREURS - nombreErreurs;
  affichageErreurs.textContent = restantes > 0
    ? `[ ${nombreErreurs}/${MAX_ERREURS} tentatives ]`
    : `[ indice activé ]`;
}


// =============================================================================
// CHARGEMENT DES DONNÉES D'UN OBJET (TMDB ou statique)
// =============================================================================
//
// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  CONNEXION TMDB (The Movie Database)                                    ║
// ╠══════════════════════════════════════════════════════════════════════════╣
// ║  Les endpoints TMDB sont définis dans gameData.js (apiEndpoint).        ║
// ║  Format des URLs :                                                      ║
// ║    Film  : https://api.themoviedb.org/3/movie/{id}                      ║
// ║    Série : https://api.themoviedb.org/3/tv/{id}                         ║
// ║                                                                         ║
// ║  La fonction normalise automatiquement la réponse TMDB vers             ║
// ║  { title, description, year, imageUrl }.                                ║
// ║                                                                         ║
// ║  Si l'API est indisponible → fallback sur les données statiques.        ║
// ╚══════════════════════════════════════════════════════════════════════════╝

// ─── Configuration TMDB ────────────────────────────────────────────────────
// Le token est lu depuis la variable d'environnement Vite.
// Sur Vercel : ajoutez VITE_TMDB_TOKEN dans Settings → Environment Variables
// En local   : créez un fichier .env à la racine avec VITE_TMDB_TOKEN=votre_token
const TMDB_TOKEN   = import.meta.env.VITE_TMDB_TOKEN;
const TMDB_IMG_URL = 'https://image.tmdb.org/t/p/w500';

async function chargerDonneesObjet(objectId) {
  const objet = gameObjects.find(o => o.id === objectId);
  if (!objet) return null;

  // Pas d'endpoint configuré → données statiques
  if (!objet.apiEndpoint) return objet.info;

  try {
    const reponse = await fetch(objet.apiEndpoint + '?language=fr-FR', {
      headers: {
        'Authorization': `Bearer ${TMDB_TOKEN}`,
        'Content-Type':  'application/json'
      }
    });

    if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);

    const data = await reponse.json();

    // Normalisation du format TMDB → format attendu par la carte
    // TMDB utilise `title` pour les films et `name` pour les séries/animés
    const titre  = data.title ?? data.name ?? objet.info.title;
    const annee  = (data.release_date ?? data.first_air_date ?? '').slice(0, 4) || objet.info.year;
    const desc   = data.overview || objet.info.description;
    const image  = data.poster_path ? `${TMDB_IMG_URL}${data.poster_path}` : null;

    return { title: titre, description: desc, year: annee, imageUrl: image };

  } catch (erreur) {
    console.warn(`[TMDB] Indisponible pour "${objectId}", données statiques utilisées.`, erreur);
    return objet.info;
  }
}
