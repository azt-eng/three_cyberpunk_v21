// =============================================================================
// victoryScreen.js — Écran de victoire final
// =============================================================================
//
// RÔLE
//   Affiche une page plein écran quand les 13 objets sont tous validés.
//   Présente le titre "Légende du Cyberpunk" avec effets glitch,
//   le score final, et un bouton "↺ Rejouer" qui recharge la page.
//
// ÉVÉNEMENTS
//   Écoute → 'gameComplete'  → affiche l'écran de victoire
//
// =============================================================================

import './victoryScreen.css';
import { gameObjects } from '../cardGame/gameData.js';


// =============================================================================
// CONSTANTES
// =============================================================================

const TOTAL_OBJETS  = gameObjects.length; // 13
const NB_GLITCHS      = 5;   // nombre d'effets glitch sur le titre
const INTERVALLE_MS   = 400; // millisecondes entre chaque glitch


// =============================================================================
// CRÉATION DU HTML
// =============================================================================

const ecranVictoire = document.createElement('div');
ecranVictoire.id    = 'victory-screen';
ecranVictoire.innerHTML = `
  <span class="victory-tag">// session terminée</span>

  <span class="victory-merci">Merci d'avoir joué</span>

  <div class="victory-title-block">
    <span class="victory-sub">Vous avez obtenu le titre de</span>
    <span class="victory-main-title" id="victory-main-title">Légende du Cyberpunk</span>
  </div>

  <span class="victory-subtitle">[ Rang S — Décrypté ]</span>

  <div class="victory-separator"></div>

  <span class="victory-score" id="victory-score"></span>

  <button id="btn-rejouer">↺ &nbsp; Rejouer</button>
`;
document.body.appendChild(ecranVictoire);


// =============================================================================
// INITIALISATION (appelée depuis main.js après le clic "Jouer")
// =============================================================================

export function initVictoryScreen() {
  window.addEventListener('gameComplete', afficherEcranVictoire);

  document.getElementById('btn-rejouer').addEventListener('click', () => {
    window.location.reload();
  });
}


// =============================================================================
// AFFICHAGE DE L'ÉCRAN
// =============================================================================

function afficherEcranVictoire() {
  // Libérer le pointer lock pour que le curseur soit libre
  if (document.pointerLockElement) document.exitPointerLock();

  // Bloquer toute tentative de recapturer le pointer lock (marche.js)
  window._inspectionMode = true;

  document.getElementById('victory-score').textContent =
    `${TOTAL_OBJETS} / ${TOTAL_OBJETS} objets identifiés`;

  ecranVictoire.classList.add('visible');
  lancerEffetsGlitch();
}


// =============================================================================
// EFFETS GLITCH SUR LE TITRE
// =============================================================================

function lancerEffetsGlitch() {
  const titre       = document.getElementById('victory-main-title');
  let   nbGlitchs   = 0;

  const intervalle = setInterval(() => {
    // On ajoute la classe 'glitch' qui déclenche l'animation CSS
    titre.classList.add('glitch');

    // On retire la classe quand l'animation est terminée
    titre.addEventListener('animationend', () => {
      titre.classList.remove('glitch');
    }, { once: true });

    // Après NB_GLITCHS répétitions, on arrête
    nbGlitchs++;
    if (nbGlitchs >= NB_GLITCHS) clearInterval(intervalle);

  }, INTERVALLE_MS);
}
