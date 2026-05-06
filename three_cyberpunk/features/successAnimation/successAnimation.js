// =============================================================================
// successAnimation.js — Animations de succès + carte d'information
// =============================================================================
//
// RÔLE
//   Réagit à l'événement 'cardCorrect' et orchestre la séquence de validation :
//     Première validation  → particules + flash écran + retournement de carte
//     Re-clic (déjà trouvé) → carte verso affichée directement (sans animations)
//   Suit la progression du joueur et déclenche la fin de partie.
//
// SÉQUENCE (première validation)
//   1. Explosion de particules colorées selon la catégorie de l'objet
//   2. Flash d'écran bref
//   3. Carte se retourne : face "✓ Correct !" → face verso avec infos TMDB
//   4. Bouton "▶ Continuer" apparaît — il est le seul moyen de quitter
//
// SÉQUENCE (re-clic objet déjà trouvé)
//   1. Délai de 920ms (attend la fin du zoom-in)
//   2. Carte verso affichée directement sans animation de retournement
//   3. Bouton "▶ Continuer" apparaît
//
// COMPTEUR
//   Affiché en haut à droite [ X / 13 ]. Incrémenté uniquement
//   lors des premières validations, pas des re-clics.
//
// ÉVÉNEMENTS
//   Écoute → 'cardCorrect'      { objectId, objectData, dejaValide? }
//   Émet   → 'objectCompleted'  { objectId }  au clic "Continuer"
//   Émet   → 'gameComplete'                   quand 13/13 objets validés
//
// =============================================================================

import './successAnimation.css';
import { gameObjects } from '../cardGame/gameData.js';

// =============================================================================
// CONSTANTES
// =============================================================================

const TOTAL_OBJETS   = gameObjects.length; // 13
const NB_PARTICULES  = 40;

// Couleurs des particules selon la catégorie de l'objet validé
const COULEURS_PARTICULES = {
  videogame: ['#00ffff', '#00aaff', '#ffffff'],
  film:      ['#ff0077', '#ff66aa', '#ffffff'],
  manga:     ['#ffd700', '#ffaa00', '#ffffff']
};

// =============================================================================
// ÉTAT
// =============================================================================

let nbObjetsValides  = 0;    // progression du joueur
let idObjetCourant   = null; // objet en cours de validation

// =============================================================================
// CRÉATION DU HTML
// =============================================================================

// Conteneur invisible pour les particules (elles s'y ajoutent dynamiquement)
const conteneurParticules = document.createElement('div');
conteneurParticules.id    = 'particle-container';
document.body.appendChild(conteneurParticules);

// Carte qui se retourne pour révéler les informations
const carteRetournement = document.createElement('div');
carteRetournement.id    = 'flip-card-wrapper';
carteRetournement.innerHTML = `
  <div class="flip-card-inner">

    <!-- Face avant : message de succès -->
    <div class="flip-card-front">
      <span class="flip-front-icon">✓</span>
      <span class="flip-front-label">Correct !</span>
    </div>

    <!-- Face arrière : header fixe + description scrollable + bouton -->
    <div class="flip-card-back">
      <div class="flip-back-header">
        <span class="flip-back-title" id="info-title"></span>
        <span class="flip-back-year"  id="info-year"></span>
        <div  class="flip-back-sep"></div>
      </div>
      <div class="flip-back-body">
        <span class="flip-back-desc" id="info-desc"></span>
      </div>
      <div class="flip-back-footer">
        <button id="continue-btn">▶ Continuer</button>
      </div>
    </div>

  </div>
`;
document.body.appendChild(carteRetournement);

// Compteur de progression [ X / 13 ] affiché en haut
const compteur = document.createElement('div');
compteur.id    = 'progress-counter';
document.body.appendChild(compteur);

// Référence au bouton Continuer (maintenant à l'intérieur de la carte)
let boutonContinuer = null;

// =============================================================================
// INITIALISATION (appelée depuis main.js après le clic "Jouer")
// =============================================================================

export function initSuccessAnimation() {
  window.addEventListener('cardCorrect', onBonneCarte);
  // Le bouton est dans le DOM après appendChild, on le récupère ici
  boutonContinuer = document.getElementById('continue-btn');
  boutonContinuer.addEventListener('click', onClicContinuer);
  mettreAJourCompteur();
}

// =============================================================================
// DÉCLENCHEMENT DE L'ANIMATION
// =============================================================================

// Appelé quand cardGame.js émet 'cardCorrect'
function onBonneCarte(evenement) {
  const { objectId, objectData, dejaValide } = evenement.detail;
  idObjetCourant = objectId;

  if (dejaValide) {
    // Re-clic : on attend la fin du zoom (55 frames à 60fps ≈ 920ms)
    // avant d'afficher la carte pour ne pas couvrir l'animation de zoom
    setTimeout(() => afficherCarteVerso(objectData), 920);
    return;
  }

  // Première validation → on incrémente le compteur
  nbObjetsValides++;
  mettreAJourCompteur();

  const objet    = gameObjects.find(o => o.id === objectId);
  const categorie = objet?.category ?? 'videogame';

  lancerParticules(categorie);
  lancerFlash();
  afficherCarteRetournement(objectData);
}

// =============================================================================
// EXPLOSION DE PARTICULES
// =============================================================================

function lancerParticules(categorie) {
  const couleurs  = COULEURS_PARTICULES[categorie] ?? COULEURS_PARTICULES.videogame;
  const centreX   = window.innerWidth  / 2;
  const centreY   = window.innerHeight / 2;

  for (let i = 0; i < NB_PARTICULES; i++) {
    const particule = document.createElement('div');
    particule.className = 'particle';

    // Chaque particule part dans une direction aléatoire autour du centre
    const angle    = (i / NB_PARTICULES) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    const distance = 80 + Math.random() * 140;
    const deplX    = Math.cos(angle) * distance;
    const deplY    = Math.sin(angle) * distance;
    const duree    = 0.55 + Math.random() * 0.45;
    const couleur  = couleurs[Math.floor(Math.random() * couleurs.length)];

    // Les variables CSS --tx, --ty, --dur sont utilisées par l'animation CSS
    particule.style.cssText = `
      left: ${centreX}px;
      top: ${centreY}px;
      background: ${couleur};
      box-shadow: 0 0 4px ${couleur};
      --tx: ${deplX}px;
      --ty: ${deplY}px;
      --dur: ${duree}s;
    `;

    conteneurParticules.appendChild(particule);

    // On supprime la particule du DOM quand son animation est terminée
    particule.addEventListener('animationend', () => particule.remove());
  }
}

// =============================================================================
// FLASH D'ÉCRAN
// =============================================================================

function lancerFlash() {
  const flash = document.createElement('div');
  flash.id    = 'success-flash';
  document.body.appendChild(flash);
  flash.addEventListener('animationend', () => flash.remove());
}

// =============================================================================
// CARTE QUI SE RETOURNE
// =============================================================================

// Remplit les champs de la face verso avec les données de l'objet
function remplirCarte(donnees) {
  document.getElementById('info-title').textContent = donnees?.title ?? '';
  document.getElementById('info-year').textContent  = donnees?.year  ? `— ${donnees.year} —` : '';
  document.getElementById('info-desc').textContent  = donnees?.description ?? '';
}

// Première validation : animation de retournement complète (recto → verso)
function afficherCarteRetournement(donnees) {
  remplirCarte(donnees);

  const inner = carteRetournement.querySelector('.flip-card-inner');
  inner.style.animation = 'none';
  inner.style.transform = '';
  void inner.offsetWidth;
  inner.querySelector('.flip-card-front').style.display = 'flex'; // s'assure que le recto est visible
  inner.style.animation = '';

  carteRetournement.classList.add('visible');

}

function afficherCarteVerso(donnees) {
  remplirCarte(donnees);

  const inner = carteRetournement.querySelector('.flip-card-inner');
  inner.style.animation = 'none';
  inner.style.transform = 'rotateY(180deg)';
  inner.querySelector('.flip-card-front').style.display = 'none';

  carteRetournement.classList.add('visible');

}

// =============================================================================
// BOUTON "CONTINUER"
// =============================================================================

function onClicContinuer() {
  carteRetournement.classList.remove('visible');

  // Réinitialise pour le prochain objet
  const inner = carteRetournement.querySelector('.flip-card-inner');
  inner.style.transform = '';
  inner.querySelector('.flip-card-front').style.display = 'flex';

  const idObjet  = idObjetCourant;
  idObjetCourant = null;

  // On prévient objectClick.js de faire le zoom arrière
  window.dispatchEvent(new CustomEvent('objectCompleted', {
    detail: { objectId: idObjet }
  }));

  // gameComplete est émis uniquement quand tous les objets sont validés pour la 1ère fois
  if (nbObjetsValides >= TOTAL_OBJETS) {
    window.dispatchEvent(new CustomEvent('gameComplete'));
  }
}

// =============================================================================
// COMPTEUR DE PROGRESSION
// =============================================================================

function mettreAJourCompteur() {
  compteur.textContent = `[ ${nbObjetsValides} / ${TOTAL_OBJETS} ]`;
}
