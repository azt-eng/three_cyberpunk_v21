import * as THREE from 'three';

/**
 * setupMarche — Déplacement FPS + mode interaction souris libre
 *
 * Deux modes cohabitent sans conflit :
 *
 * MODE FPS (pointer lock actif)
 *   - Clic gauche sur le canvas  → active le pointer lock
 *   - Mouvement souris           → tourne la caméra (yaw / pitch)
 *   - Escape                     → quitte le pointer lock → mode interaction
 *
 * MODE INTERACTION (curseur libre)
 *   - Clic droit maintenu + drag → tourne la caméra
 *   - Clic gauche                → clics normaux sur les objets 3D
 *   - ZQSD                       → déplacement (sans rotation souris)
 *
 * Dans les deux modes ZQSD déplace toujours le joueur.
 */
export function setupMarche(camera, canvas, options = {}) {
    const vitesse     = options.vitesse     ?? 0.1;
    const hauteur     = options.hauteur     ?? 1.3;
    const sensibilite = options.sensibilite ?? 0.002;

    const keys = { z: false, q: false, s: false, d: false };
    let yaw   = camera.rotation.y;   // conserve l'orientation initiale
    let pitch = 0;

    // État interne
    let isFPS         = false;   // pointer lock actif ?
    let rightDragging = false;   // clic droit maintenu ?
    let lastX = 0, lastY = 0;    // position souris précédente (mode interaction)

    const dir   = new THREE.Vector3();
    const front = new THREE.Vector3();
    const right = new THREE.Vector3();
    const up    = new THREE.Vector3(0, 1, 0);

    // ── Curseur réticule ──────────────────────────────────────────────────────
    const curseurEl = document.getElementById('curseur');
    function showReticule(show) {
        if (curseurEl) curseurEl.style.display = show ? 'block' : 'none';
    }

    // ── Pointer Lock ──────────────────────────────────────────────────────────
    function enterFPS() {
        canvas.requestPointerLock();
    }

    document.addEventListener('pointerlockchange', () => {
        isFPS = document.pointerLockElement === canvas;
        showReticule(isFPS);

        // Notifie objectClick du mode en cours (si la fonction existe)
        if (typeof window._setFPSMode === 'function') window._setFPSMode(isFPS);
    });

    // ── Clavier ───────────────────────────────────────────────────────────────
    const onKeyDown = e => {
        const k = e.key.toLowerCase();
        if (k in keys) keys[k] = true;
    };
    const onKeyUp = e => {
        const k = e.key.toLowerCase();
        if (k in keys) keys[k] = false;
    };

    // ── Souris ────────────────────────────────────────────────────────────────
    const onMouseMove = e => {
        if (isFPS) {
            // Mode FPS : delta fourni directement par le pointer lock
            yaw  -= e.movementX * sensibilite;
            pitch = Math.max(-Math.PI / 2.5,
                    Math.min( Math.PI / 2.5, pitch - e.movementY * sensibilite));
        } else if (rightDragging) {
            // Mode interaction : on calcule le delta à la main
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            lastX = e.clientX;
            lastY = e.clientY;
            yaw  -= dx * sensibilite;
            pitch = Math.max(-Math.PI / 2.5,
                    Math.min( Math.PI / 2.5, pitch - dy * sensibilite));
        }
    };

    // Le pointer lock n'est déclenché QUE par le bouton "▶ Reprendre"
    // (géré dans objectClick.js via promptFPS.addEventListener('click', ...))
    // On écoute uniquement pointerlockchange pour mettre à jour isFPS

    const onMouseUp = e => {
        if (e.button === 2) rightDragging = false;
    };

    // Empêche le menu contextuel sur clic droit sur le canvas
    const onContextMenu = e => e.preventDefault();

    // ── Listeners ─────────────────────────────────────────────────────────────
    window.addEventListener('keydown',   onKeyDown);
    window.addEventListener('keyup',     onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup',   onMouseUp);
    canvas.addEventListener('contextmenu', onContextMenu);

    // ── Update (appelé chaque frame) ──────────────────────────────────────────
    function update() {
        camera.rotation.order = 'YXZ';
        camera.rotation.y = yaw;
        camera.rotation.x = pitch;

        camera.getWorldDirection(front);
        front.y = 0;
        front.normalize();
        right.crossVectors(front, up).normalize();

        dir.set(0, 0, 0);
        if (keys.z) dir.add(front);
        if (keys.s) dir.sub(front);
        if (keys.d) dir.add(right);
        if (keys.q) dir.sub(right);

        if (dir.lengthSq() > 0) {
            camera.position.addScaledVector(dir.normalize(), vitesse);
        }
        camera.position.y = hauteur;
    }

    // ── Destroy ───────────────────────────────────────────────────────────────
    function destroy() {
        window.removeEventListener('keydown',   onKeyDown);
        window.removeEventListener('keyup',     onKeyUp);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup',   onMouseUp);
        canvas.removeEventListener('contextmenu', onContextMenu);
    }

    return { update, destroy };
}