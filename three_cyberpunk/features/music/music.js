// =============================================================================
// music.js — Gestion de la musique d'ambiance
// =============================================================================
//
// RÔLE
//   Joue une playlist de musiques en boucle pendant le jeu.
//   Enchaîne automatiquement les pistes. Gère le volume et le mute.
//
// UTILISATION
//   1. Déposez vos fichiers audio dans public/audio/
//   2. Ajoutez leurs noms dans PLAYLIST ci-dessous
//   3. Appelez initMusic() depuis main.js après gameStart
//
// EXPORTS
//   initMusic()     → démarre la musique
//   setVolume(0..1) → ajuste le volume
//   toggleMute()    → coupe / remet le son
//
// =============================================================================


// =============================================================================
// PLAYLIST
// =============================================================================
// Ajoutez ou retirez des fichiers ici.
// Les pistes jouent dans l'ordre, puis recommencent depuis le début.

const PLAYLIST = [
  'audio/Cyberpunk (3).mp3'
];

const VOLUME_DEPART = 0.4;


// =============================================================================
// ÉTAT
// =============================================================================

let audio = null;
let indexCourant = 0;
let mute = false;
let btnMute = null;


// =============================================================================
// INITIALISATION
// =============================================================================

export function initMusic() {
  btnMute = document.createElement('button');
  btnMute.id = 'music-mute-btn';
  btnMute.textContent = '🔊';
  btnMute.title = 'Couper la musique';
  document.body.appendChild(btnMute);
  btnMute.addEventListener('click', toggleMute);

  jouerPiste(0);
}


// =============================================================================
// LECTURE
// =============================================================================

function jouerPiste(index) {
  if (audio) {
    audio.pause();
    audio.src = '';
  }

  indexCourant = index % PLAYLIST.length;
  audio = new Audio(PLAYLIST[indexCourant]);
  audio.volume = VOLUME_DEPART;
  audio.muted = mute;

  // Quand la piste se termine, on passe à la suivante
  audio.addEventListener('ended', () => jouerPiste(indexCourant + 1));

  audio.play().catch(() => {
    document.addEventListener('click', () => audio.play(), { once: true });
  });
}


// =============================================================================
// CONTRÔLES
// =============================================================================

export function setVolume(valeur) {
  if (!audio) return;
  audio.volume = Math.max(0, Math.min(1, valeur));
}

export function toggleMute() {
  if (!audio) return;
  mute = !mute;
  audio.muted = mute;
  if (btnMute) {
    btnMute.textContent = mute ? '🔇' : '🔊';
    btnMute.title = mute ? 'Remettre le son' : 'Couper la musique';
  }
}
