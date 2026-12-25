// Bowling pins, shot off a table. A pin only counts once it has left the table: a hit in the middle drives it straight off the back,
// a hit near the edge just spins it over, and then it has to be shot again. A pin that is knocked into its neighbours takes them along.
import { THREE, rnd, clamp, chips, puff, Body, cam, FX } from './core.js';
import { P } from './venues.js';
import { put } from './places.js';
import { at } from './audio.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _q = new THREE.Quaternion(), _a = V3();
export const PIN = { h: 0.44, r: 0.075 };
let geo = null; const parts = () => geo || (geo = (() => { const L = []; if (!P.pin) return L; const s = P.pin.scene; s.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(s), k = PIN.h / (b.max.y - b.min.y), m = new THREE.Matrix4().makeScale(k, k, k).multiply(new THREE.Matrix4().makeTranslation(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2)); s.traverse(o => { if (o.isMesh) L.push([o.geometry.clone().applyMatrix4(o.matrixWorld).applyMatrix4(m), o.material]) }); return L })());
/* top: { x, z, y, w, d } the board the pins stand on */
export function pin(run, top, x, z) {
  const o = new THREE.Group(); for (const [g, m] of parts()) { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; o.add(q) } o.position.set(x, top.y, z); o.rotation.y = rnd(0, 6); run.add(o);
  const mid = new THREE.Object3D(); mid.position.y = PIN.h * 0.42; o.add(mid); const t = { r: PIN.r, down: false, o, mesh: mid, v: V3(), tilt: 0, tw: 0, ax: V3(1, 0, 0), q0: o.quaternion.clone(), pin: true };
  /* push it: v along the table. The first push tips it over in the direction it is going */
  t.push = (vx, vz, loud) => { t.v.x += vx; t.v.z += vz; if (!t.tilt) { t.tw = 5.5; t.tilt = 0.01; t.ax.set(t.v.z, 0, -t.v.x).normalize() } if (loud) at('pin', o.position, cam, { shot: false, vol: loud, rate: rnd(0.94, 1.08) }) };
  t.hit = h => { if (t.down) return; const c = mid.getWorldPosition(V3()), off = clamp((h.point.x - c.x) / PIN.r, -1, 1), flat = t.tilt > 1; at('pin', h.point, cam, { vol: 1, rate: rnd(0.92, 1.05) }); at('wood', h.point, cam, { vol: 0.4, delay: 0.01 }); chips(h.point, 0xf1ece0, 9, 1.1, 0.012); puff(h.point, 0xe8e2d4, 0.3, 2, 0.3);
    t.push(-off * (flat ? 0.7 : 1.2), -(flat ? 2.2 : 3.1) * (1 - 0.62 * Math.abs(off))) };
  t.step = dt => { if (t.down) return; if (!t.tilt) return;
    if (t.tilt < Math.PI / 2) { t.tw += 14 * Math.sin(t.tilt) * dt; t.tilt = Math.min(Math.PI / 2, t.tilt + t.tw * dt); if (t.tilt >= Math.PI / 2) at('pin', o.position, cam, { shot: false, vol: 0.45, rate: 0.85 }) }
    const s = Math.hypot(t.v.x, t.v.z); if (s > 0) { const n = Math.max(0, s - 3.4 * dt) / s; t.v.x *= n; t.v.z *= n; o.position.x += t.v.x * dt; o.position.z += t.v.z * dt }
    o.quaternion.copy(_q.setFromAxisAngle(t.ax, t.tilt)).multiply(t.q0); o.position.y = top.y + PIN.r * 0.8 * Math.sin(t.tilt);
    if (s > 0.5) for (const n of run.t) if (n.pin && n !== t && !n.down && n.top === top) { const dx = n.o.position.x - o.position.x, dz = n.o.position.z - o.position.z, d = Math.hypot(dx, dz); if (d < PIN.r * 2.3 && dx * t.v.x + dz * t.v.z > 0) { const k = s * 0.75 / Math.max(d, 0.01); n.push(dx * k, dz * k, 0.6); t.v.multiplyScalar(0.55) } }
    /* past the edge by its own middle: over it goes */
    const c = mid.getWorldPosition(_a); if (c.z < top.z - top.d / 2 || c.z > top.z + top.d / 2 || Math.abs(c.x - top.x) > top.w / 2) { t.down = true; t.on = false; const v = t.v.clone(); v.z -= 0.25; run.body(new Body(o, v, V3(t.ax.x * 5, rnd(-2, 2), t.ax.z * 5), PIN.r * 0.8, { lay: true, rest: 0.3, onHit: q => { at('pin', o.position, cam, { shot: false, vol: clamp(q / 8, 0.12, 0.6), rate: rnd(0.8, 0.95) }); if (FX.ground) puff(o.position.clone(), FX.ground, 0.7, 3, 0.4) } })) } };
  t.top = top; o.traverse(m => { if (m.isMesh) run.tgt(t, m) }); t.mesh = mid; return t }
/* the range's own picnic table, side on, with a row of pins along the near half */
export function pinTable(run, x, z, n, o = {}) {
  const s = o.s || 0.95, g = { S: run.g, solid: run.solid }; put(g, P.picnic, { x, z, s, kind: 'wood', ry: Math.PI / 2 }); const top = { x, z, y: PINTOP.y * s, w: PINTOP.w * s, d: PINTOP.d * s }, L = [];
  for (let i = 0; i < n; i++) L.push(pin(run, top, x + (i - (n - 1) / 2) * (o.gap || top.w * 0.86 / Math.max(1, n - 1) * (s < 0.8 ? 1 : 0.9)), z + top.d * (o.back ? (i % 2 ? -0.1 : 0.28) : 0.24))); return L }
export const PINTOP = { y: 0.704, w: 3, d: 0.74 };
