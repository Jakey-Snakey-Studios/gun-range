// The sandbox ranges: no clock, no medals. Pick 6, 10 or 20 targets, stand them all up again, or have the whole range laid out afresh.
import { THREE, rnd, pbr, chips, puff, cam } from './core.js';
import { P, paperTex, RINGK } from './venues.js';
import { at } from './audio.js';
import { plan, rng, VIEW, SIZES } from './plan.js';
import { chance } from './season.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* the layout on show. main.js changes the seed for Randomize and leaves it alone for Reset */
export const SB = { seed: 1, fresh() { SB.seed = 1 + Math.floor(chance() * 1e6) } };
export function SANDBOX(K) {
  const { Run, once, rack, gong, popper, tree, star, can, bottle, wood, pine, orange, white, holeMat, mark, clays, arcade, pin, pinTable } = K, T = K.kit;
  /* everything built inside f stands on ground at height y */
  const on = (r, y, f) => { if (!y) return f(); const g = r.g, s = new THREE.Group(); s.position.y = y; g.add(s); r.g = s; f(); r.g = g };
  const shelf = (r, p) => { const wd = wood(), w = p.w + 0.14; r.box(w, 0.05, 0.26, wd, p.x, p.y - 0.025, p.z, 'wood'); r.box(w - 0.12, 0.14, 0.045, wd, p.x, p.y - 0.3, p.z + 0.05, 'wood'); for (const s of [-1, 1]) { const X = p.x + s * (w / 2 - 0.1); r.box(0.11, p.y - 0.05, 0.11, wd, X, (p.y - 0.05) / 2, p.z - 0.02, 'wood'); r.box(0.09, 0.07, 0.62, wd, X, 0.035, p.z - 0.02, 'wood') } };
  const sheetM = sil => once(sil ? 'sbSil' : 'sbBull', () => new THREE.MeshStandardMaterial({ map: paperTex(sil ? 'sil' : 'bull', 1024), roughness: 0.95 }));
  const paper = (r, p) => { const pn = pine(), top = p.y + p.h / 2, m = new THREE.Mesh(once("sheet" + p.w + p.sil, () => new THREE.PlaneGeometry(p.w, p.h)), sheetM(p.sil));
    for (const s of [-1, 1]) { r.box(0.045, top + 0.05, 0.022, pn, p.x + s * (p.w / 2 - 0.05), (top + 0.05) / 2, p.z - 0.03, 'wood'); r.box(0.07, 0.05, 0.6, wood(), p.x + s * (p.w / 2 - 0.05), 0.025, p.z - 0.03, 'wood') }
    r.box(p.w + 0.04, p.h + 0.04, 0.012, pn, p.x, p.y, p.z - 0.012, 'wood'); r.box(p.w + 0.1, 0.05, 0.05, wood(), p.x, 0.1, p.z - 0.03, 'wood'); m.position.set(p.x, p.y, p.z); r.add(m); const t = { down: false };
    t.hit = h => { if (!h.uv) return; const u = h.uv.x, v = h.uv.y; let s; if (p.sil) { const X = u * 100, Y = (1 - v) * 145, e = Math.hypot(X - 50, (Y - 82) / 1.25), hd = Math.hypot((X - 50) / 11, (Y - 27) / 14); s = e < 6 ? 10 : e < 13 ? 9 : hd < 1 ? 9 : e < 21 ? 8 : e < 30 ? 7 : 5 } else s = Math.max(0, Math.min(10, 11 - Math.ceil((Math.hypot(u - 0.5, v - 0.5) - 0.0098) / RINGK)));
      r.score += s; t.down = true; mark(m, h.point, holeMat(), 0.045, 0.003); puff(h.point, 0xd8ccb0, 0.22, 1, 0.3); chips(h.point, 0xe9dfc4, 5, 0.5, 0.006); at('paper', h.point, cam, { vol: 0.95, send: 0.12 }); at('wood', h.point, cam, { vol: 0.25, delay: 0.01 }); r.say(String(s)) }; r.tgt(t, m) };
  const PUT = {
    shelf(r, p, R) { shelf(r, p); const B = R() < 0.35, C = R() < 0.35; for (let i = 0; i < p.c; i++) { const x = p.x + (i - (p.c - 1) / 2) * 0.44, k = R() * 12 | 0; B || (!C && R() < 0.4) ? bottle(r, x, p.y, p.z, k, p.s - 0.05) : can(r, x, p.y, p.z, k, p.s) } },
    drum(r, p, R) { T.drum(r, [[p.x, p.z]]); for (let i = 0; i < p.c; i++) { const x = p.x + (p.c > 1 ? (i ? 0.15 : -0.15) : 0), k = R() * 12 | 0; R() < 0.5 ? bottle(r, x, T.DH, p.z, k, 1.45) : can(r, x, T.DH, p.z, k, 1.5) } },
    hang(r, p, R) { const wd = wood(); for (const s of [-1, 1]) { r.box(0.1, 2.58, 0.1, wd, p.x + s * p.w / 2, 1.29, p.z, 'wood'); r.box(0.09, 0.07, 0.7, wd, p.x + s * p.w / 2, 0.035, p.z, 'wood') } r.box(p.w + 0.24, 0.1, 0.12, wd, p.x, 2.6, p.z, 'wood'); p.L.forEach((l, i) => bottle(r, p.x + (i - (p.c - 1) / 2) * 0.62, 2.55, p.z, R() * 12 | 0, 1.5, l)) },
    rack: (r, p) => rack(r, p.c, p.z, p.y, 0.2, 0.52, p.x), popper: (r, p) => popper(r, p.x, p.z), tree: (r, p) => tree(r, p.x, p.z), star: (r, p) => star(r, p.x, p.y, p.z),
    post: (r, p, R) => T.post(r, p.x, p.y, p.z, Math.round(p.r * 50) / 50, R() < 0.5 ? T.red() : white(), { pitch: 0.95 + R() * 0.2 }),
    gong: (r, p) => gong(r, p.x - p.w / 2, p.x + p.w / 2, p.z, p.x, Math.round(p.r * 50) / 50, p.H, p.sq), paper,
    sil: (r, p, R) => { T.beam(r, p.w + 0.1, p.y, p.z, p.x); T.sil(r, p.k, p.x, p.y, p.z, p.s, [T.black, T.red, T.yellow][R() * 3 | 0](), { flip: p.flip, big: p.s > 1.7, pitch: 1.35 - p.s * 0.2 }) },
    can: (r, p) => { T.drum(r, [[p.x - (p.two ? 0.31 : 0), p.z]]); T.jerry(r, p.x - (p.two ? 0.31 : 0), T.DH, p.z, p.ry, p.red[0]); if (p.two) { T.drum(r, [[p.x + 0.31, p.z]]); T.jerry(r, p.x + 0.31, T.DH, p.z, -p.ry, p.red[1]) } }, low: (r, p) => T.jerry(r, p.x, 0, p.z, p.ry, p.red[0]) };
  const lay = (V, type, n) => { const r = new Run(V); r.reuse = true; const L = plan(type, n, SB.seed), R = rng(SB.seed + 77); r.say = () => {}; for (const p of L) { p.ry = (R() - 0.5) * 0.9; on(r, type === 'long' ? V.gy(p.x, p.z) - 0.02 : 0, () => PUT[p.t](r, p, R)) }
    r.count = () => { const l = r.need(); return [l.reduce((a, t) => a + (t.down ? 1 : 0), 0), l.length] }; r.isDone = () => false; if (type === 'paper') r.info = () => 'Score ' + r.score;
    /* every layout makes its own timbers and sheets: hand them back when it goes */
    const e = r.end.bind(r); r.end = () => { e(); r.g.traverse(o => { if (o.geometry && o.geometry.type === "BoxGeometry" && !o.geometry.userData.keep) o.geometry.dispose() }) }; return r };
  SANDBOX.lay = lay;
  /* tables and drums in rows, far ones between the near ones. Every pin counts once it is off its table */
  const pinLay = (V, n) => { const r = new Run(V); r.reuse = true; r.say = () => {}; const R = rng(SB.seed), j = a => (R() - 0.5) * a, side = R() < 0.5 ? 1 : -1;
    const drum = (x, z) => { T.drum(r, [[x, z]]); pin(r, { x, z, y: T.DH, w: 0.56, d: 0.56 }, x, z) }, row = (x, z, c) => pinTable(r, x, z, c, { back: R() < 0.5 });
    if (n < 10) { row(side * 0.6 + j(0.4), -7.6 + j(0.8), 4); for (const s of [-1, 1]) drum(side * 0.6 + s * 2.6 + j(0.3), -8.4 + j(1)) } else if (n < 20) { row(-2 + j(0.3), -7.8 + j(0.8), 4); row(2 + j(0.3), -8.6 + j(0.8), 4); drum(j(0.3), -9.4 + j(0.6)); drum(side * 4.3 + j(0.2), -10.6 + j(0.6)) } else { row(-1.95 + j(0.2), -7.9, 5); row(1.95 + j(0.2), -7.9, 5); row(side * 2.9 + j(0.3), -12.4 + j(0.4), 5); drum(j(0.3), -9.4); drum(-side * 1.2, -12.3 + j(0.5)); drum(-side * 2.3, -11.4 + j(0.4)); drum(-side * 3.4, -12.3 + j(0.5)); drum(-side * 4.4, -11.2 + j(0.4)) }
    r.count = () => { const l = r.need(); return [l.reduce((a, t) => a + (t.down ? 1 : 0), 0), l.length] }; r.isDone = () => false; return r };
  const open = (id, name, venue, gun, how, tip, o, build) => ({ id, name, set: o.set || 'real', free: true, venue, gun, match: o.match, how, tip, levels: SIZES.map(n => ({ n, sub: `${n} Targets`, goals: [], fov: o.fov, look: o.look, build: V => build(V, n) })) });
  const flat = (type, id, name, venue, how, tip, o = {}) => open(id, name, venue, o.gun || 'pistol', how, tip, { ...VIEW[type], ...o }, (V, n) => lay(V, type, n));
  const foam = (id, name, shows, how) => open('sb-' + id, name, id, 'foam', how, how, { set: 'theme', fov: 46, look: [0, 2.35, -10] }, (V, n) => { const r = arcade(new Run(V), { free: n, seed: SB.seed, time: Infinity, max: 40, show: [9, 9], gap: [0, 0.4], shows, every: 9, pow: 16, goals: [1] }); return r });
  /* names are working titles: Jacob picks */
  return [
    flat('plink', 'sb-plink', 'Plinking Range', 'bay', 'Cans And Bottles', 'Cans And Bottles On Shelves, Drums And Ropes'),
    flat('steel', 'sb-steel', 'Steel Range', 'bay', 'Plates, Gongs And Poppers', 'Plates, Poppers And Gongs, Sometimes A Dueling Tree Or A Texas Star'),
    open('sb-pins', 'Pin Tables', 'bay', 'pistol', 'Bowling Pins On Tables And Drums', 'Bowling Pins On Tables And Drums. Hit The Middle To Drive Them Off', { fov: 29, look: [0, 1.05, -8.5] }, pinLay),
    flat('paper', 'sb-paper', 'Paper Boards', 'bay', 'Fresh Paper, 5 To 21 Metres', 'Bullseyes And Silhouettes At 5 To 21 Metres. Reset For Fresh Paper', { match: true }),
    flat('long', 'sb-long', 'Long Range', 'hills', 'Steel Out To 94 Metres', 'Scoped Rifle. Steel Animals And Gongs Up A Hillside, 34 To 94 Metres Out', { gun: 'rifle' }),
    flat('quarry', 'sb-quarry', 'Quarry Range', 'quarry', 'Water Cans And Gongs', 'Water Cans Burst. Red Cans Set Off Everything Near Them'),
    open('sb-clays', 'Clay Field', 'field', 'shotgun', 'Clays, Round After Round', 'Round After Round. More Targets, More In The Air At Once', { fov: 38, look: [0, 4.3, -16] }, (V, n) => clays(new Run(V), { free: n, seed: SB.seed, seq: [], sp: 1 })),
    foam('yard', 'Pumpkin Hill', ['bats', 'ghosts', 'arc', 'pumps'], 'Discs Among The Graves, With Bats, Ghosts And Pumpkins'),
    foam('hangar', 'Launch Bay', ['bats', 'walkers', 'arc'], 'Discs On The Cargo And Walls, With Drones And Walkers'),
    foam('lagoon', 'Crab Cove', ['crabs', 'jump', 'bats', 'arc'], 'Discs On Docks, Boats And Houses, With Crabs And Bees')];
}
