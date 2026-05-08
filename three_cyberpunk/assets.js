// assets.js — 14 modèles GLB (14 interactifs + décor non-interactif)
// Les 4 objets géométriques supplémentaires sont créés dans main.js.
export const sceneConfig = {
    models: [
        {
            name: 'decor',
            path: 'objets/decor/decor.glb',
            pos: [0, -2, 5.2],
            scale: [2.3, 2, 2],
            rotY: 0,
            interact: false,
            hasSpecialLight: true
        },
        {
            name: 'arcade',
            path: 'objets/decor/rusty_japanese_arcade.glb',
            pos: [5.2, -2, 3.5],
            scale: [0.65, 0.7, 0.8],
            rotY: -1.55,
            interact: false,
        },
        {
            name: 'errata',
            path: 'objets/errata.glb',
            pos: [-9.5, 2.3, -1.8],
            scale: [0.3, 0.3, 0.3],
            rotY: 0,
            interact: true
        },
        {
            name: 'b12_robot',
            path: 'objets/b12_robot_from_stray.glb',
            pos: [3.28, -0.25, -1.2],
            scale: [-0.1, -0.1, -0.1],
            rotY: 2.2,
            interact: true
        },
        {
            name: 'deckard_gun',
            path: 'objets/deckards_sidearm_from_blade_runner.glb',
            pos: [-6.25, 1, 5.5],
            scale: [0.12, 0.12, 0.12],
            rotX: -10,
            interact: true
        },
        {
            name: 'deus_ex',
            path: 'objets/deus_ex.glb',
            pos: [-11.40, -0.1, 3.8],
            scale: [1, 1, 1],
            rotY: 2,
            rotX: 2,
            interact: true,
            intensity: 0.5,
            ignoreEmbeddedLights: true
        },
        {
            name: 'spear_longinus',
            path: 'objets/evangelion_the_spear_of_longinus.glb',
            pos: [-5.56, -2, -1.24],
            scale: [0.7, 0.7, 0.7],
            rotY: 0.2,
            interact: true,
            zoomDistance: 7.5  // objet long — on le garde à distance
        },
        {
            name: 'buster_sword',
            path: 'objets/final_fantasy_7_remake_buster_sword.glb',
            pos: [-12.8, -2, -1.8],
            scale: [0.02, 0.02, 0.02],
            rotY: 0,
            rotX: 0,
            interact: true,
            zoomDistance: 7.5  // grande épée — on augmente la distance
        },
        {
            name: 'dominator',
            path: 'objets/low-poly_cerevo_dominator_paralyzer.glb',
            pos: [-6.25, 0.25, 5.7],
            scale: [0.25, 0.25, 0.25],
            rotY: 0,
            rotX: 0.75,
            rotZ: 1,
            interact: true,
            intensity: 0.5,
            ignoreEmbeddedLights: true
        },
        {
            name: 'nier_robot',
            path: 'objets/nier_automata__small_robot.glb',
            pos: [-3.98, -0.93, -0.9],
            scale: [0.3, 0.3, 0.3],
            rotY: 0.5,
            interact: true
        },
        {
            name: 'robocop',
            path: 'objets/robocop.glb',
            pos: [-1.98, -0.55, -0.9],
            scale: [0.9, 0.9, 0.9],
            rotY: Math.PI / 6,
            rotX: -Math.PI / 2,
            interact: true,
            intensity: 0.4,
            ignoreEmbeddedLights: true
        },
        {
            name: 'sentinel_matrix',
            path: 'objets/sentinelle_-_matrix.glb',
            pos: [-13.70, 0.01, 0.8],
            scale: [0.05, 0.05, 0.05],
            rotY: 0.55,
            interact: true
        },
        {
            name: 'tron_disk',
            path: 'objets/tron_disk.glb',
            pos: [5.5, -1.1, 5.4],
            scale: [0.003, 0.003, 0.003],
            rotY: 5,
            interact: true,
            intensity: 0.5,
            ignoreEmbeddedLights: true
        },
        {
            name: 'zerocasco',
            path: 'objets/zerocasco_code_geass.glb',
            pos: [-11.40, -0.5, 2.54],
            scale: [0.05, 0.05, 0.05],
            rotY: -0.2,
            interact: true
        },
        {
            name: 'generic_obj',
            path: 'objets/obj.glb',
            pos: [5, -0.8, 6],
            scale: [1, 1, 1],
            rotY: 0,
            interact: true,
            intensity: 0.5,
            ignoreEmbeddedLights: true
        },

    ]
};