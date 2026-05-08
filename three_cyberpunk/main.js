// =============================================================================
// main.js — Point d'entrée de l'application
// =============================================================================
//
// RÔLE
//   Initialise la scène Three.js, charge les modèles 3D, démarre les features
//   après que l'utilisateur a cliqué "Jouer" sur la landing page.
//
// ARCHITECTURE
//   La scène utilise un mode FPS (marche.js + pointer lock) après le gameStart.
//   La caméra est entièrement pilotée par marche.js — aucun OrbitControls.
//   Les collisions avec les murs de la scène sont gérées par mur.js.
//
// FLUX D'ÉVÉNEMENTS (ordre chronologique)
//   ┌─ main.js         émet  'sceneReady'      → tous les .glb sont chargés
//   ├─ landingPage.js  émet  'gameStart'       → joueur clique "Jouer"
//   ├─ objectClick.js  émet  'objectSelected'  → joueur clique un objet 3D
//   ├─ cardGame.js     émet  'cardCorrect'     → bonne carte glissée
//   ├─ successAnim.js  émet  'objectCompleted' → joueur clique "Continuer"
//   └─ successAnim.js  émet  'gameComplete'    → 13 objets validés
//
// STRUCTURE DES SECTIONS
//   1. Création de la scène 3D (renderer, caméra)
//   2. Lumières
//   3. Chargement des modèles GLB (LoadingManager + GLTFLoader + DRACO)
//   4. Initialisation des features après gameStart
//   5. Redimensionnement de la fenêtre
//   6. Boucle d'animation
//
// =============================================================================

import * as THREE from 'three';
import { GLTFLoader }    from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader }   from 'three/addons/loaders/DRACOLoader.js';

import { sceneConfig }                        from './assets.js';
import { setupLumieres, setupLumieresArcade } from './lumiere.js';
import { setupMurs }                          from './mur.js';
import { setupMarche }                        from './marche.js';

import { initLandingPage }                              from './features/landingPage/landingPage.js';
import { initObjectClick, updateObjectClick, setFPSMode } from './features/objectClick/objectClick.js';
import { initCardGame }                                 from './features/cardGame/cardGame.js';
import { initSuccessAnimation }                         from './features/successAnimation/successAnimation.js';
import { initVictoryScreen }                            from './features/victoryScreen/victoryScreen.js';
import { initMusic }                                    from './features/music/music.js';
import './features/music/music.css';
import './features/responsive/responsive.css';


// =============================================================================
// 1. CRÉATION DE LA SCÈNE 3D
// =============================================================================

const canvas = document.querySelector('#canvas');
const scene  = new THREE.Scene();
const interactableObjects = [];

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping         = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.85;
renderer.outputColorSpace    = THREE.SRGBColorSpace;

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 3;


// =============================================================================
// 2. LUMIÈRES
// =============================================================================

setupLumieres(scene);
setupLumieresArcade(scene);


// =============================================================================
// 3. CHARGEMENT DES MODÈLES 3D
// =============================================================================

const loadingManager = new THREE.LoadingManager(
  () => {
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('sceneReady'));
    }, 500);
  },
  (url, loaded, total) => {
    const pourcentage = Math.round((loaded / total) * 100);
    const barEl       = document.getElementById('loader-bar');
    const percentEl   = document.getElementById('loader-percent');
    const statusEl    = document.getElementById('loader-status');

    if (barEl)     barEl.style.width     = pourcentage + '%';
    if (percentEl) percentEl.textContent = pourcentage + '%';
    if (statusEl)  statusEl.textContent  = `Chargement : ${url.split('/').pop()}`;
  },
  (url) => console.error(`Erreur de chargement : ${url}`)
);

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/v1/decoders/');

const gltfLoader = new GLTFLoader(loadingManager);
gltfLoader.setDRACOLoader(dracoLoader);

sceneConfig.models.forEach(modelConfig => {
  gltfLoader.load(
    modelConfig.path,
    (gltf) => {
      const model = gltf.scene;

      model.traverse((partie) => {
        if (modelConfig.ignoreEmbeddedLights && partie.isLight) {
          partie.visible = false;
        }
        if (partie.isMesh && modelConfig.intensity !== undefined) {
          if (partie.material) {
            partie.material.emissiveIntensity = modelConfig.intensity;
          }
        }
      });

      model.position.set(...modelConfig.pos);
      model.scale.set(...modelConfig.scale);
      model.rotation.y = modelConfig.rotY || 0;

      if (modelConfig.interact) {
        model.userData.isInteractable = true;
        model.userData.name           = modelConfig.name;
        if (modelConfig.zoomDistance !== undefined) {
          model.userData.zoomDistance = modelConfig.zoomDistance;
        }
        interactableObjects.push(model);
      }

      scene.add(model);
    },
    undefined,
    (err) => console.error(`Erreur sur le modèle "${modelConfig.name}" :`, err)
  );
});


// =============================================================================
// 4. INITIALISATION DES FEATURES + MARCHE & MURS
// =============================================================================

// Références aux modules actifs après gameStart (null avant)
let marcheRef = null;
let mursRef   = null;

// Pont entre marche.js et objectClick.js pour la synchronisation du mode FPS
window._setFPSMode = (isFPS) => setFPSMode(isFPS);

initLandingPage();

window.addEventListener('gameStart', () => {
  // Position initiale du joueur dans la scène
  camera.position.set(0, 1.3, 3);

  const murs   = setupMurs({ xMin: -14, xMax: 6, zMin: -2, zMax: 7 });
  const marche = setupMarche(camera, canvas);

  initObjectClick(camera, renderer, interactableObjects);
  initCardGame();
  initSuccessAnimation();
  initVictoryScreen();
  initMusic();

  marcheRef = marche;
  mursRef   = murs;

  // Affiche le bouton FPS pour que le joueur puisse lancer la vue
  const promptFPS = document.getElementById('fps-resume-prompt');
  if (promptFPS) {
    promptFPS.textContent = '▶ Lancer le jeu';
    promptFPS.classList.add('visible');
  }

}, { once: true });


// =============================================================================
// 5. REDIMENSIONNEMENT DE LA FENÊTRE
// =============================================================================

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});


// =============================================================================
// 6. BOUCLE D'ANIMATION
// =============================================================================

function animate() {
  requestAnimationFrame(animate);

  if (marcheRef) {
    marcheRef.update();
    mursRef.checkCollision(camera);
  }

  updateObjectClick();
  renderer.render(scene, camera);
}

animate();
