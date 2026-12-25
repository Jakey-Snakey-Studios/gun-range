// What came home: every range sends one real thing back once you have a medal there (or finish the season day it hosts). They stand on a table in the home bay, behind the title.
// Only what has been earned is loaded. Everything here is a prop or a target the game already has.
import { THREE, glb } from './core.js';
import { P, paperTex } from './venues.js';
import { put } from './places.js';
import { toy } from './arcade.js';
const Z = -5.2, X = 1.6, S = 0.75, TOP = 0.704 * S, BACK = TOP + 0.17;
/* where each one stands: [x along the table, 0 front row or 1 the step behind, turn]. ground: beside the table */
const SPOT = { plates: [-0.98, 1], bull: [-0.68, 1], desert: [-0.36, 1], town: [-0.06, 1], popups: [0.2, 1], night: [0.48, 1], lagoon: [0.72, 1], hangar: [1.03, 1], clays: [-1, 0], plink: [-0.8, 0], pins: [-0.62, 0], runner: [-0.34, 0], snow: [-0.04, 0], draw: [0.14, 0], 'sb-long': [0.34, 0], yard: [0.58, 0], house: [0.86, 0], quarry: [-1.42, 'ground'] };
/* the range behind each season host */
export const RANGE = { bull: 'bull', clays: 'clays', long: 'sb-long', chain: 'quarry', herd: 'desert', bank: 'snow', gang: 'town', house: 'house', dark: 'night', yard: 'yard', hangar: 'hangar', lagoon: 'lagoon' };
export function TROPHIES(K) {
  const { once, disc, can, bottle, pin, white, orange, tan, clayG, clayM, wood, kit: T } = K;
  const solidM = (geo, mat, s = 1) => { const m = new THREE.Mesh(geo, mat); m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; return m };
  /* flat things lean back a little so they stand */
  const lean = (o, r = 0) => { const g = new THREE.Group(); o.position.y += r; g.add(o); g.rotation.x = -0.16; return g };
  const sheet = (kind, w, h, hits) => () => { const tex = paperTex(kind, 512), g = tex.userData.g; if (hits && g) { for (const [u, v] of hits) { const x = u * 512, y = (1 - v) * 512; g.fillStyle = 'rgba(70,64,56,.6)'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = '#14110d'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill() } tex.needsUpdate = true } const mt = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: 2 }); mt.userData.own = true; return lean(solidM(once('tro' + w + 'x' + h, () => new THREE.PlaneGeometry(w, h)), mt), h / 2) };
  const MAKE = {
    plates: () => lean(solidM(disc(0.13), T.red()), 0.13), snow: () => { const g = new THREE.Group(), a = solidM(disc(0.1), T.black()), b = solidM(disc(0.075), white()); b.position.z = 0.012; g.add(a, b); return lean(g, 0.1) },
    clays: () => { const m = solidM(clayG(), clayM(), 1.9); m.rotation.x = 0.55; /* dome up, tipped toward you */ return lean(m, 0.05) }, popups: sheet('sil', 0.2, 0.29), house: () => { const m = solidM(K.card(), tan(), 0.35); return lean(m) },
    desert: () => lean(solidM(T.cut('ram'), T.yellow(), 0.36)), 'sb-long': () => lean(solidM(T.cut('turkey'), white(), 0.34)), town: () => lean(solidM(T.cut('cowboy'), T.red(), 0.24)), runner: () => { const g = new THREE.Group(), a = solidM(T.cut('pig'), T.black(), 0.52), b = solidM(disc(0.115), orange(), 0.4); b.position.set(-0.062, 0.13, 0.012); g.add(a, b); return lean(g) },
    /* these are made by the ranges themselves: a stand-in for a round catches the object */
    plink: r => { bottle(r, 0, 0, 0, 0, 1) }, draw: r => { can(r, 0, 0, 0, 1, 1) }, pins: r => { pin(r, { x: 0, z: 0, y: 0, w: 1, d: 1 }, 0, 0) }, quarry: r => { T.jerry(r, 0, 0, 0, 0.5, true) } };
  /* the ones that need a file first */
  const FILE = { quarry: async () => { if (!P.jerry) P.jerry = await glb('assets/props/metal_jerrycan.glb') }, night: async () => { if (!P.lantern) P.lantern = await glb('assets/props/ow_lantern.glb'); const g = new THREE.Group(); put({ S: g, solid: [] }, P.lantern, { x: 0, z: 0, h: 0.34 }); return g }, yard: () => toy('yard'), hangar: () => toy('hangar'), lagoon: () => toy('lagoon') };
  /* run: the title's own set, so everything goes when it goes. got: the ranges that sent something home. hits: the holes in your best bullseye card */
  return function hang(run, got, hits) {
    got = got.filter(k => SPOT[k]); if (!got.length || !P.picnic) return 0; const G = new THREE.Group(); run.add(G); put({ S: G, solid: [] }, P.picnic, { x: X, z: Z, s: S, ry: Math.PI / 2 });
    const wd = wood(); if (got.some(k => SPOT[k][1] === 1)) run.box(2.2, 0.17, 0.2, wd, X, TOP + 0.085, Z - 0.13, null);
    const stand = (k, o) => { const [x, row] = SPOT[k], g = new THREE.Group(); if (row === 'ground') g.position.set(X + x, 0, Z - 0.1); else g.position.set(X + x, row ? BACK : TOP, Z + (row ? -0.13 : 0.13)); g.name = 'home:' + k; g.add(o); G.add(g) };
    const catchIt = f => { const g = new THREE.Group(); f({ add: o => (g.add(o), o), box() {}, tgt: (t, m) => { m.castShadow = m.receiveShadow = true; return t }, body: b => b, shake() {}, say() {}, t: [], hit: [], solid: [], g }); return g };
    const make = k => { if (k === 'bull') return sheet('bull', 0.27, 0.27, hits)(); const f = MAKE[k]; return f.length ? catchIt(f) : f() };
    for (const k of got) { if (!FILE[k]) { stand(k, make(k)); continue } FILE[k]().then(o => { /* the player may have walked off while it loaded */ if (run.dead) return; if (!o && k === 'quarry' && !P.jerry) return; if (o || MAKE[k]) stand(k, o || make(k)) }).catch(e => console.warn('trophy', k, e)) }
    return got.length };
}
