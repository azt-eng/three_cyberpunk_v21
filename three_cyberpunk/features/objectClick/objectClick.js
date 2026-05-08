// =============================================================================
// objectClick.js — Interaction avec les objets 3D
// =============================================================================
//
// RÔLE
//   Gère tout le cycle d'interaction d'un objet : détection (raycasting),
//   animation d'approche, mode inspection, puis retour à sa position d'origine.
//
// COMPORTEMENT (cycle complet)
//   1. IDLE        → surbrillance pulsante sur tous les objets interactifs
//   2. Clic objet  → exitPointerLock · objet avance vers la caméra (ZOOMING_IN)
//   3. FOCUSED     → curseur libre · objet tourne · cartes disponibles
//                    ✕ permet de quitter sans trouver la carte
//                    une fois la bonne carte trouvée, seul "Continuer" quitte
//   4. ZOOMING_OUT → objet retourne à sa position + rotation d'origine
//   5. Fin retour  → bouton "▶ Reprendre" affiché pour recapturer le pointer lock
//
// ÉTATS INTERNES
//   IDLE        → mode FPS actif, raycasting en continu
//   ZOOMING_IN  → objet se déplace vers la caméra (DUREE_FRAMES frames)
//   FOCUSED     → inspection, pointer lock libéré
//   ZOOMING_OUT → objet retourne à sa position d'origine
//
// EXPORTS
//   initObjectClick(camera, renderer, objets)
//   updateObjectClick()   — appelée chaque frame depuis main.js
//   setFPSMode(bool)      — synchronisé depuis marche.js via window._setFPSMode
//
// ÉVÉNEMENTS
//   Émet   → 'objectSelected'  { objectId }  quand le zoom démarre
//   Écoute → 'objectCompleted'              déclenche le retour de l'objet
//   Écoute → 'objectAborted'               déclenche le retour (bouton ✕)
//   Écoute → 'cardCorrect'                 masque le bouton ✕
//
// FLAG GLOBAL
//   window._inspectionMode (bool) — bloque marche.js pendant l'inspection
//
// =============================================================================

import './objectClick.css';
import * as THREE from 'three';


// =============================================================================
// CONSTANTES
// =============================================================================

const ETATS = { IDLE: 0, ZOOMING_IN: 1, FOCUSED: 2, ZOOMING_OUT: 3 };

const DUREE_FRAMES     = 55;    // durée animation en frames (~55/60s)
const DISTANCE_OBJET   = 1.6;   // distance caméra→objet en mode FOCUSED
const VITESSE_ROTATION = 0.012; // rad/frame de rotation en FOCUSED


// =============================================================================
// ÉTAT
// =============================================================================

let camera, renderer;
let objetsInteractifs = [];

let etatActuel        = ETATS.IDLE;
let objetSelectionne  = null;
let frameAnim         = 0;
let frameSurbrillance = 0;
let objetSurvole      = null;
let modeFPS           = false;

const objetPosOrigine = new THREE.Vector3(); // position d'origine avant approche
const objetPosCible   = new THREE.Vector3(); // position cible devant la caméra
const objetPosDepart  = new THREE.Vector3(); // départ du tween courant
const rotationOrigine = new THREE.Euler();   // rotation d'origine de l'objet

const raycaster = new THREE.Raycaster();
const souris    = new THREE.Vector2();


// =============================================================================
// ÉLÉMENTS D'INTERFACE
// =============================================================================

const badge = document.createElement('div');
badge.id          = 'interaction-badge';
badge.textContent = '[ cliquez ]';
document.body.appendChild(badge);

const boutonFermer = document.createElement('button');
boutonFermer.id          = 'close-focus-btn';
boutonFermer.textContent = '✕';
document.body.appendChild(boutonFermer);

const promptFPS = document.createElement('button');
promptFPS.id          = 'fps-resume-prompt';
promptFPS.textContent = '▶ Reprendre';
document.body.appendChild(promptFPS);


// =============================================================================
// INITIALISATION
// =============================================================================

export function initObjectClick(cam, rend, objets) {
  camera            = cam;
  renderer          = rend;
  objetsInteractifs = objets;

  renderer.domElement.addEventListener('click',     onClicCanvas);
  renderer.domElement.addEventListener('mousemove', onSurvolCanvas);
  boutonFermer.addEventListener('click', onClicFermer);
  document.addEventListener('click', onClicFPS);
  window.addEventListener('objectCompleted', onObjetTermine);
  window.addEventListener('cardCorrect', () => boutonFermer.classList.remove('visible'));

  promptFPS.addEventListener('click', () => {
    promptFPS.classList.remove('visible');
    promptFPS.textContent      = '▶ Reprendre';
    window._inspectionMode     = false;
    renderer.domElement.requestPointerLock();
  });

  // Quand le pointer lock est perdu via Échap (hors inspection),
  // on réaffiche le prompt pour que le joueur puisse reprendre le FPS
  document.addEventListener('pointerlockchange', () => {
    const lockPerdu   = !document.pointerLockElement;
    const sortieEchap = lockPerdu && !window._inspectionMode && etatActuel === ETATS.IDLE;
    if (sortieEchap) {
      promptFPS.textContent = '▶ Reprendre';
      promptFPS.classList.add('visible');
    }
  });
}

export function setFPSMode(fps) {
  modeFPS = fps;
}


// =============================================================================
// RAYCASTING — clic souris libre (hors FPS)
// =============================================================================

function onClicCanvas(evenement) {
  if (modeFPS || etatActuel !== ETATS.IDLE) return;

  mettreAJourPositionSouris(evenement);
  raycaster.setFromCamera(souris, camera);

  const hits  = raycaster.intersectObjects(objetsInteractifs, true);
  const cible = hits.length ? trouverParentInteractif(hits[0].object) : null;

  if (cible) {
    demarrerApproche(cible);
    afficherRipple(evenement.clientX, evenement.clientY);
  }
}

// Raycasting depuis le centre de l'écran en mode FPS
function onClicFPS() {
  if (!modeFPS || etatActuel !== ETATS.IDLE) return;

  souris.set(0, 0);
  raycaster.setFromCamera(souris, camera);

  const hits  = raycaster.intersectObjects(objetsInteractifs, true);
  const cible = hits.length ? trouverParentInteractif(hits[0].object) : null;

  if (cible) {
    demarrerApproche(cible);
    afficherRipple(window.innerWidth / 2, window.innerHeight / 2);
  }
}


// =============================================================================
// BADGE DE SURVOL (uniquement hors FPS — pointer lock bloque mousemove)
// =============================================================================

function onSurvolCanvas(evenement) {
  if (modeFPS || etatActuel !== ETATS.IDLE) return;

  mettreAJourPositionSouris(evenement);
  raycaster.setFromCamera(souris, camera);

  const hits  = raycaster.intersectObjects(objetsInteractifs, true);
  const cible = hits.length ? trouverParentInteractif(hits[0].object) : null;

  if (cible) {
    renderer.domElement.classList.add('hovering-object');
    badge.style.left = (evenement.clientX + 14) + 'px';
    badge.style.top  = (evenement.clientY - 10) + 'px';
    badge.classList.add('visible');
    objetSurvole = cible;
  } else {
    renderer.domElement.classList.remove('hovering-object');
    badge.classList.remove('visible');
    objetSurvole = null;
  }
}


// =============================================================================
// APPROCHE — l'objet avance vers la caméra
// =============================================================================

function demarrerApproche(objet) {
  objetSelectionne       = objet;
  etatActuel             = ETATS.ZOOMING_IN;
  frameAnim              = 0;
  window._inspectionMode = true;

  // Réinitialise la surbrillance sur tous les objets
  objetsInteractifs.forEach(o => {
    o.traverse(p => {
      if (p.isMesh && p.material && (p.material.emissiveIntensity ?? 0) < 3) {
        p.material.emissiveIntensity = 0;
      }
    });
  });

  // Mémorise position + rotation d'origine
  objet.getWorldPosition(objetPosOrigine);
  rotationOrigine.copy(objet.rotation);
  objetPosDepart.copy(objetPosOrigine);

  // Calcule la position cible devant la caméra
  // Utilise zoomDistance défini dans assets.js si disponible, sinon la valeur par défaut
  const distanceCible = objet.userData.zoomDistance ?? DISTANCE_OBJET;
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  objetPosCible.copy(camera.position).addScaledVector(dir, distanceCible);

  if (document.pointerLockElement) document.exitPointerLock();
  renderer.domElement.classList.add('zooming');

  window.dispatchEvent(new CustomEvent('objectSelected', {
    detail: { objectId: objet.userData.name }
  }));
}


// =============================================================================
// RETOUR — l'objet regagne sa position d'origine
// =============================================================================

function demarrerRetour() {
  if (!objetSelectionne) return;

  etatActuel = ETATS.ZOOMING_OUT;
  frameAnim  = 0;

  objetSelectionne.getWorldPosition(objetPosDepart);
  renderer.domElement.classList.add('zooming');
  boutonFermer.classList.remove('visible');
}

function onClicFermer() {
  if (etatActuel !== ETATS.FOCUSED) return;
  window.dispatchEvent(new CustomEvent('objectAborted'));
  demarrerRetour();
}

function onObjetTermine() {
  if (etatActuel === ETATS.FOCUSED || etatActuel === ETATS.ZOOMING_IN) {
    demarrerRetour();
  }
}


// =============================================================================
// BOUCLE — appelée chaque frame depuis main.js
// =============================================================================

export function updateObjectClick() {
  frameSurbrillance++;

  // En FPS : raycasting continu depuis le centre de l'écran pour le badge
  if (modeFPS && etatActuel === ETATS.IDLE) {
    souris.set(0, 0);
    raycaster.setFromCamera(souris, camera);
    const hits  = raycaster.intersectObjects(objetsInteractifs, true);
    const cible = hits.length ? trouverParentInteractif(hits[0].object) : null;

    if (cible) {
      renderer.domElement.classList.add('hovering-object');
      badge.style.left = (window.innerWidth  / 2 + 14) + 'px';
      badge.style.top  = (window.innerHeight / 2 - 10) + 'px';
      badge.classList.add('visible');
      objetSurvole = cible;
    } else {
      renderer.domElement.classList.remove('hovering-object');
      badge.classList.remove('visible');
      objetSurvole = null;
    }
  }

  if (etatActuel === ETATS.IDLE) {
    appliquerSurbrillance();
    return;
  }

  // Animation de déplacement de l'objet (approche ou retour)
  if (etatActuel === ETATS.ZOOMING_IN || etatActuel === ETATS.ZOOMING_OUT) {
    frameAnim++;
    const t    = Math.min(frameAnim / DUREE_FRAMES, 1);
    const ease = easeOutCubic(t);

    objetSelectionne.position.lerpVectors(objetPosDepart, objetPosCible, ease);

    if (t >= 1) {
      if (etatActuel === ETATS.ZOOMING_IN) {
        etatActuel = ETATS.FOCUSED;
        renderer.domElement.classList.remove('zooming');
        boutonFermer.classList.add('visible');

      } else {
        // Retour terminé : restaure position et rotation exactes
        objetSelectionne.position.copy(objetPosOrigine);
        objetSelectionne.rotation.copy(rotationOrigine);
        objetSelectionne = null;
        etatActuel       = ETATS.IDLE;
        renderer.domElement.classList.remove('zooming');
        promptFPS.classList.add('visible');
      }
    }
  }

  // Rotation de l'objet inspecté
  if (etatActuel === ETATS.FOCUSED && objetSelectionne) {
    objetSelectionne.rotation.y += VITESSE_ROTATION;
  }
}


// =============================================================================
// SURBRILLANCE PULSANTE
// =============================================================================

function appliquerSurbrillance() {
  const pulse = (Math.sin(frameSurbrillance * 0.035) + 1) / 2;

  objetsInteractifs.forEach(objet => {
    const estSurvole   = objet === objetSurvole;
    const intensiteMin = estSurvole ? 0.4 : 0.05;
    const intensiteMax = estSurvole ? 0.8 : 0.25;
    const intensite    = intensiteMin + pulse * (intensiteMax - intensiteMin);

    objet.traverse(p => {
      if (p.isMesh && p.material && (p.material.emissiveIntensity ?? 0) < 3) {
        p.material.emissiveIntensity = intensite;
      }
    });
  });
}


// =============================================================================
// UTILITAIRES
// =============================================================================

function mettreAJourPositionSouris(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  souris.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
  souris.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
}

function trouverParentInteractif(obj) {
  let cur = obj;
  while (cur) {
    if (cur.userData?.isInteractable) return cur;
    cur = cur.parent;
  }
  return null;
}

function afficherRipple(x, y) {
  const r      = document.createElement('div');
  r.className  = 'click-ripple';
  r.style.left = x + 'px';
  r.style.top  = y + 'px';
  document.body.appendChild(r);
  r.addEventListener('animationend', () => r.remove());
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}
