// Running target: steel animals on a trolley cross the gap between two timber screens. The orange disc over the heart pays 10, the rest of the animal 5.
import { THREE, rnd, cam } from './core.js';
import { at } from './audio.js';
import { chance } from './season.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* where the heart sits on each animal, and how big it runs */
const HEART = { pig: [-0.12, 0.25, 0.85], ram: [-0.14, 0.44, 0.62], turkey: [0.12, 0.42, 0.7], chicken: [0.02, 0.2, 1.1] };
export function runner(run, L, K) {
  const { wood, rust, orange, disc, steelHit, kit: T } = K, X = 4.6, ru = rust(), wd = wood(), N = L.runs.length, res = Array(N).fill(0); let i = 0, wait = 0.8; const live = [];
  for (const z of L.rails) { run.box(X * 2 + 1.6, 0.07, 0.07, ru, 0, 0.32, z, 'steel'); for (let k = -4; k <= 4; k++) run.box(0.07, 0.32, 0.5, ru, k * 1.2, 0.16, z, 'steel') }
  /* the screens it comes out of: upright planks on a frame */
  const far = Math.min(...L.rails), near = Math.max(...L.rails), D = near - far + 0.5, ZF = near + 0.3; for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) run.box(0.215, 1.72 + (k % 3) * 0.03, 0.03, wd, s * (X - 0.62 + k * 0.225), 0.9, ZF, 'wood'); for (const y of [0.4, 1.4]) run.box(1.6, 0.09, 0.05, wd, s * (X + 0.05), y, ZF - 0.04, 'wood'); for (const x of [-0.6, 0.7]) run.box(0.09, 1.7, 0.09, wd, s * (X + x), 0.85, ZF - 0.09, 'wood') }
  const send = r => { const [kind, dir, speed, rail = 0, scale = 1] = r, id = i++, z = L.rails[rail], [hx, hy, hs] = HEART[kind], s = 1.55 * scale * (kind === 'ram' ? 0.95 : 1.05), tr = new THREE.Group(), pv = new THREE.Group(); run.add(tr); tr.position.set(-dir * (X + 0.75), 0.36, z); tr.add(pv); pv.position.y = 0.05;
    const base = new THREE.Mesh(K.once('trolley', () => { const g = new THREE.BoxGeometry(0.62, 0.05, 0.16); g.userData.keep = true; return g }), ru); base.castShadow = true; tr.add(base);
    const m = new THREE.Mesh(T.cut(kind), T.black()); m.castShadow = m.receiveShadow = true; m.scale.setScalar(s); /* the animals are cut facing left */ const g = new THREE.Group(); g.add(m); if (dir > 0) g.rotation.y = Math.PI; pv.add(g);
    const face = dir > 0 ? -1 : 1, hd = new THREE.Mesh(disc(0.115), orange()); hd.position.set(hx * s * face, hy * s, 0.022 + 0.006); pv.add(hd); const c = new THREE.Object3D(); c.position.copy(hd.position); pv.add(c);
    const o = { tr, v: dir * speed, a: 0, w: 0, hit: false, gone: false, snd: at('carrier', tr.position, cam, { shot: false, vol: 0.5, loop: true, stop: (X * 2 + 1.5) / speed, rate: 0.9 + speed * 0.12 }) };
    const t = { r: 0.1, down: false, goal: false, mesh: c, live: o }; t.hit = h => { steelHit(t, h, true); if (o.hit) return; const p = pv.worldToLocal(h.point.clone()), heart = Math.hypot(p.x - hd.position.x, p.y - hd.position.y) < 0.135; o.hit = true; t.on = false; o.w = 4; const v = heart ? 10 : 5; run.score += v; res[id] = heart ? 1 : 2; run.say(heart ? '10  Heart' : '5') };
    o.step = dt => { tr.position.x += dir * speed * dt; if (o.hit) { o.w += 9 * Math.sin(Math.min(1.5, o.a + 0.1)) * dt; o.a = Math.min(1.5, o.a + o.w * dt); pv.rotation.x = -o.a } /* nothing can be hit while it is behind a screen */ t.on = !o.hit && Math.abs(tr.position.x) < X - 0.6; if (tr.position.x * dir > X + 0.75) { o.gone = true; t.on = false; tr.visible = false } };
    o.t = t; run.tgt(t, m); hd.userData.tgt = t; run.hit.push(hd); t.mesh = c; live.push(o) };
  run.max = N * 10; run.unit = 'pts';
  run.tick = dt => { for (const o of [...live]) { o.step(dt); if (o.gone) live.splice(live.indexOf(o), 1) } if (!run.live) return; if (i < N && (wait -= dt) <= 0 && live.length < (L.pair ? 2 : 1)) { const r = L.runs[i]; send(r); wait = L.pair && i % 2 ? rnd(0.25, 0.7) : rnd(0.5, 1.2) } };
  run.pipList = () => res.map(r => r ? 1 : 0); run.isDone = () => i >= N && !live.length; run.val = () => run.score; run.bot = () => { const o = live.find(o => !o.hit && Math.abs(o.tr.position.x) < X - 0.9); /* the perfect test player trails a moving target by a tenth of a second, so it gets the lead it needs */ const p = o && o.t.mesh.getWorldPosition(V3()); if (p && !window.__steady) p.x += o.v * 0.091; return p || null }; const e0 = run.end.bind(run); run.end = () => { for (const o of live) if (o.snd) o.snd.stop(); e0() }; return run }
/* a fair mix: n runs, speeds from a to b, taking turns from each side */
export function runs(n, a, b, kinds, rails = 1) { let d = chance() < 0.5 ? 1 : -1; return Array.from({ length: n }, (_, i) => { d = chance() < 0.3 ? d : -d; return [kinds[i % kinds.length], d, a + (b - a) * (i / Math.max(1, n - 1)) + rnd(-0.15, 0.15), i % rails] }) }
