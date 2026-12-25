// The places: an outdoor steel bay, an indoor lane, a trap field.
import { THREE, Venue, pbr, blendMat, boxUV, img, hdr, glb, rnd, clamp, lerp, PHONE, HANDHELD, R, Q } from './core.js';
export const P = {};   /* loaded props by name */
const SUN = new THREE.Vector3(-0.879, 0.454, 0.145).normalize();
const n1 = (x, z) => Math.sin(x * 0.9 + z * 0.37) * 0.5 + Math.sin(x * 0.23 - z * 0.61 + 1.3) * 0.8 + Math.sin(x * 2.1 + z * 1.7) * 0.12;
const n2 = (x, z) => n1(x * 0.31 + 7, z * 0.27) * 0.6 + n1(x * 1.7, z * 1.3 + 3) * 0.3;
const _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler();
export async function loadProps() { const L = ['picnic:wooden_picnic_table', 'ammo:ammo_box', 'crate:wooden_crate_01', 'mil:old_military_crate', 'barrel:Barrel_01', 'pin:bowling_pin', 'rocks:rock_moss_set_01', 'grass:grass_clumps', 'oil:oil_tin', 'food:russian_food_cans_01', 'can:can_rusted', 'bottles:wine_bottles_01',
  'pines:pines', 'shrub:shrub_02', 'tyre:old_tyre', 'barrier:concrete_road_barrier', 'duct:modular_airduct_rectangular_01', 'ext:korean_fire_extinguisher_01', 'plastic:plastic_crate_01'];
  await Promise.all(L.map(async l => { const [k, f] = l.split(':'); P[k] = await glb('assets/props/' + f + '.glb') })) }
const ENVS = {}, SKYS = {};
export { land, shift, grass, ground, flag, pines };
export async function outdoors(V, exp = 1, o = {}) { V.earth = { col: 0xc0a886, dark: 0x5a452f }; V.soil = 0xb9a383;
  const S = V.S, fg = o.fog || [0xb9c7cf, 45, 300]; S.fog = new THREE.Fog(...fg); S.background = new THREE.Color(o.bg ?? 0x8fb3d6);
  const bn = o.band || 'meadow_band', SKYT = SKYS[bn] || (SKYS[bn] = img('assets/hdri/' + bn + '.webp')); const rad = THREE.MathUtils.degToRad, g = new THREE.SphereGeometry(420, 96, 48, rad(195), rad(150), rad(30), rad(66));
  const sky = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: SKYT, color: new THREE.Color(o.skyCol ?? 0xffffff).multiplyScalar(o.skyK ?? 1), side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })); sky.position.y = 1.6 + (o.skyY || 0); sky.renderOrder = -1; S.add(sky); V.sky = sky;
  const en = o.env || 'meadow_2_1k'; let ENV = ENVS[en]; if (!ENV) { const t = await hdr('assets/hdri/' + en + '.hdr'); t.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(R); ENV = ENVS[en] = pm.fromEquirectangular(t).texture; t.dispose(); pm.dispose() }
  S.environment = ENV; S.environmentIntensity = o.envI ?? 0.7;
  const sun = new THREE.DirectionalLight(o.sunCol ?? 0xffeccb, (o.sunI ?? 4.3) * exp); sun.position.copy(o.sun ? new THREE.Vector3(...o.sun).normalize() : SUN).multiplyScalar(60).add(new THREE.Vector3(0, 0, -14)); sun.target.position.set(0, 0, -14); S.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.setScalar(PHONE ? 1024 : HANDHELD ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 5, far: 140 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.025; V.sun = sun;
}
/* a ground sheet with a blend weight per vertex */
function land(w, d, sx, sz, cx, cz, hf, mf, uv = 2.2) { const g = new THREE.PlaneGeometry(w, d, sx, sz); g.rotateX(-Math.PI / 2); const p = g.attributes.position, u = g.attributes.uv, mx = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; p.setY(i, hf(x, z, p.getX(i), p.getZ(i))); u.setXY(i, x / uv, z / uv); mx[i] = mf(x, z, p.getX(i), p.getZ(i)) } g.setAttribute('mix2', new THREE.BufferAttribute(mx, 1)); g.computeVertexNormals(); g.userData.grid = { w, d, sx, sz, cx, cz }; return g }
/* ground height at a point, read straight off the ground sheets' own grids (ray casting every clump of grass took 15 s) */
function ground(V) { const L = V.solid.filter(o => o.userData.ground).map(o => ({ ...o.geometry.userData.grid, p: o.geometry.attributes.position })); return (x, z) => { let y = -99; for (const q of L) { const u = (x - q.cx + q.w / 2) / q.w * q.sx, v = (z - q.cz + q.d / 2) / q.d * q.sz; if (u < 0 || v < 0 || u >= q.sx || v >= q.sz) continue; const i = u | 0, k = v | 0, a = u - i, b = v - k, n = q.sx + 1, h = (r, c) => q.p.getY(r * n + c); y = Math.max(y, lerp(lerp(h(k, i), h(k, i + 1), a), lerp(h(k + 1, i), h(k + 1, i + 1), a), b)) } return y < -90 ? 0 : y } }
export function sign(txt, w, h, o = {}) { const c = document.createElement('canvas'), k = 256 / h; c.height = 256; c.width = Math.round(w * k); const g = c.getContext('2d'); g.fillStyle = o.bg || '#efe7d6'; g.fillRect(0, 0, c.width, 256); g.fillStyle = 'rgba(60,45,25,.13)'; for (let i = 0; i < 46; i++) g.fillRect(rnd(0, c.width), rnd(0, 256), rnd(20, 160), 2);
  if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = 16; g.strokeRect(14, 14, c.width - 28, 228) } g.fillStyle = o.fg || '#1b1a16'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = txt.split('|'), fs = o.fs || (L.length > 1 ? 92 : 160); L.forEach((s, i) => { g.font = fs + 'px "Saira Stencil"'; const mw = c.width - 60, tw = g.measureText(s).width; if (tw > mw) g.font = fs * mw / tw + 'px "Saira Stencil"'; g.fillText(s, c.width / 2, 134 + (i - (L.length - 1) / 2) * fs * 1.05) });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), e = pbr('Planks037A', [1, 1], { col: 0xd8cbb2 }); return new THREE.Mesh(boxUVf(w, h, 0.03), [e, e, e, e, face, e]) }
const boxUVf = (w, h, d) => new THREE.BoxGeometry(w, h, d);
function flag(V, x, y, z) { V.mesh(new THREE.CylinderGeometry(0.03, 0.035, 6.5, 10), pbr('Metal032', [1, 4], { metal: 0.8, col: 0xdddddd, rough: 0.6 }), x, y + 3.25, z); const g = new THREE.PlaneGeometry(1.5, 0.95, 24, 12); g.translate(0.75, 0, 0); const b = Float32Array.from(g.attributes.position.array);
  const f = V.mesh(g, new THREE.MeshStandardMaterial({ color: 0xd01f12, roughness: 0.92, side: THREE.DoubleSide }), x + 0.03, y + 5.9, z); f.rotation.y = -0.4;
  V.steps.push(t => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = b[i * 3], Y = b[i * 3 + 1], k = X / 1.5; p.setZ(i, Math.sin(X * 4.2 - t * 6.5 + Y * 1.3) * 0.11 * k + Math.sin(X * 9 - t * 11) * 0.025 * k); p.setY(i, Y - k * k * 0.06) } p.needsUpdate = true; g.computeVertexNormals() }) }
function pines(V, list, gy) { const A = [[], [], []]; for (const [x, z, s] of list) A[Math.random() * 3 | 0].push({ x, y: gy(x, z) - 0.1, z, ry: rnd(0, 6.28), s }); A.forEach((l, i) => l.length && V.inst(P.pines, l, null, { only: new RegExp('Pine_big_' + (i + 1)), y: 0, env: 0.8 })) }
function board(V, d, x, z, y = 0.55) { const s = sign(d + ' M', 0.6, 0.3); s.position.set(x, y, z); s.rotation.y = Math.atan2(-x, -z) * 0.6; s.castShadow = s.receiveShadow = true; V.add(s, 'wood'); if (y < 1) V.box(0.05, y, 0.05, pbr('dark_wooden_planks'), x, y / 2, z - 0.04, null) }

export async function buildBay(id = 'bay', sk) {
  const V = new Venue(id); await outdoors(V, 1, sk); const dirt = blendMat('forest_ground_04', 'forrest_ground_01', { col: 0xffeedd, colB: 0xd6e6b4 });
  const G = (geo, x = 0, z = 0) => { const m = V.mesh(geo, dirt, 0, 0, 0, 'dirt', true, true); m.userData.ground = true; return m };
  /* the floor of the bay: worn dirt down the middle, moss and grass creeping in at the edges, ruts from the target cart */
  G(shift(land(20, 40, 120, 200, 0, -18, (x, z) => 0.03 * n1(x * 1.3, z * 1.3) * clamp(Math.abs(x) / 4, 0.25, 1) - 0.028 * (Math.exp(-(((Math.abs(x) - 0.8) / 0.16) ** 2))) * (z < -2 ? 1 : 0), (x, z) => clamp((Math.abs(x) - 4.6) / 3 + n2(x, z) * 0.35, 0, 1)), 0, -18));
  G(shift(land(300, 300, 30, 30, 0, -60, () => -0.12, () => 0.9, 2.2), 0, -60));
  const berm = (cx, cz, len, wid, h, along) => { const w = along ? wid : len, d = along ? len : wid; G(shift(land(w, d, along ? 44 : 150, along ? 150 : 44, cx, cz, (x, z, lx, lz) => { const a = (along ? lx : lz) / (wid / 2), l = (along ? lz : lx) / (len / 2), pr = Math.max(0, Math.cos(clamp(a, -1, 1) * Math.PI / 2)) ** 0.9, en = clamp((1 - Math.abs(l)) * 6, 0, 1); return (h * (1 + 0.1 * Math.sin(l * 4.1 + cx) + 0.06 * Math.sin(l * 9.3 + cz)) * pr + (n1(x, z) * 0.22 + n1(x * 3.1, z * 2.7) * 0.07 + n1(x * 7.3, z * 6.9) * 0.025) * pr) * en - 0.1 },
    (x, z, lx, lz) => { const a = Math.abs((along ? lx : lz) / (wid / 2)), scar = along ? 0 : Math.exp(-((x / 6) ** 2)) * clamp((lz + 1.2) / 2, 0, 1); return clamp(1.05 - a * 0.55 + n2(x, z) * 0.55 - scar * 1.3, 0, 1) }), cx, cz)) };
  berm(0, -34.6, 40, 13, 4.7, false); berm(-11.2, -15, 40, 8, 3.1, true); berm(11.2, -15, 40, 8, 3.1, true);
  /* sleepers hold the berms back: stacked timbers between posts */
  const tm = pbr('dark_wooden_planks', [0.8, 0.8], { col: 0xe0cdb4, ns: 1.4 });
  const wall = (x0, z0, x1, z1, rows) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), n = Math.round(L / 2.4); for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, b = V.box(L / n - 0.015, 0.215, 0.17, tm, lerp(x0, x1, t), 0.11 + r * 0.222, lerp(z0, z1, t), 'wood'); b.rotation.y = a + rnd(-0.004, 0.004); b.position.x += rnd(-0.012, 0.012); }
    for (let i = 0; i <= n; i++) V.box(0.17, rows * 0.222 + 0.16, 0.17, tm, lerp(x0, x1, i / n) + (x0 === x1 ? -Math.sign(x0) * 0.16 : 0), (rows * 0.222 + 0.16) / 2, lerp(z0, z1, i / n) + (z0 === z1 ? 0.16 : 0), 'wood') };
  wall(-7.55, -1.5, -7.55, -29, 4); wall(7.55, -1.5, 7.55, -29, 4); wall(-7.55, -29, 7.55, -29, 5);
  /* firing point: slab, side partitions, header, tin roof, shelf */
  const wood = pbr('Planks037A', [1, 1], { col: 0xc7b49a });
  V.box(7, 0.12, 3.2, pbr('Concrete034', [0.4, 0.4], { col: 0xc9c3b8 }), 0, 0.06, 0.4, 'concrete');
  for (const s of [-1, 1]) { V.box(0.05, 2.15, 2.4, wood, s * 1.3, 1.2, -0.45, 'wood'); V.box(0.12, 2.5, 0.12, wood, s * 1.3, 1.37, -1.7, 'wood') }
  V.box(2.9, 0.26, 0.14, wood, 0, 2.42, -1.72, 'wood'); V.box(2.48, 0.045, 0.5, wood, 0, 1.1, -1.03, 'wood');
  brass(V, 0, 1.127, -1.04, 0.7, 0.18, 11);
  V.inst(P.ammo, [{ x: -0.78, y: 1.123, z: -1.05, ry: 0.25 }], 'wood');
  for (const [d, x, z] of [[10, -4.6, -9.7], [18, -6.3, -17.8]]) board(V, d, x, z);
  flag(V, -9.4, -2.3, -27);
  const gy = ground(V);
  V.inst(P.barrel, [{ x: 6.7, z: -6.2 }, { x: 6.1, z: -6.6, ry: 2 }, { x: -6.6, z: -22.5, ry: 1 }, { x: -6, z: -22.9, ry: 3 }], 'steel');
  V.inst(P.barrier, [{ x: -5.4, z: -25.6, ry: 0.12 }, { x: 5.6, z: -25.3, ry: -0.2 }], 'concrete');
  const ty = []; const stack = (x, z, n) => { for (let i = 0; i < n; i++) ty.push({ x: x + rnd(-0.03, 0.03), y: 0.085 + i * 0.165, z: z + rnd(-0.03, 0.03), rx: Math.PI / 2, rz: rnd(0, 6), s: 1.05 }) }; stack(6.5, -13.2, 4); stack(6.7, -13.95, 3); stack(-6.7, -14.6, 4); stack(-6.5, -15.4, 2); stack(6.3, -20.5, 3); ty.push({ x: -5.7, y: 0.3, z: -15.7, ry: 1.2, rz: 0.2, rx: 0.2 }); V.inst(P.tyre, ty, 'dirt');
  V.inst(P.crate, [{ x: -6.3, z: -11.4, ry: 1.1 }, { x: 5.9, z: -17.4, ry: 0.3 }], 'wood'); V.inst(P.mil, [{ x: 6.2, z: -9.3, ry: -0.5 }], 'wood');
    const gl = [], sh = [], N = HANDHELD ? 0.4 : 1;
  for (let i = 0; i < 900 * N; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(7.7, 11.5), z = rnd(-31, -1.5); gl.push({ x, y: gy(x, z) - 0.04, z, ry: rnd(0, 6.28), s: rnd(0.7, 1.5) }) }
  for (let i = 0; i < 620 * N; i++) { const x = rnd(-14, 14), z = rnd(-35, -29.4); if (Math.abs(x) < 5 && Math.random() < 0.8 * (z > -33)) continue; gl.push({ x, y: gy(x, z) - 0.04, z, ry: rnd(0, 6.28), s: rnd(0.7, 1.6) }) }
  for (let i = 0; i < 150 * N; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(5.9, 7.35), z = rnd(-28.5, -3); gl.push({ x, y: gy(x, z) - 0.03, z, ry: rnd(0, 6.28), s: rnd(0.5, 1) }) }
  grass(V, gl);
  for (let i = 0; i < 26 * N; i++) { const b = i % 3, x = b ? (b * 2 - 3) * rnd(9.8, 12.4) : rnd(-13, 13), z = b ? rnd(-30, -5) : rnd(-36.5, -33.8); sh.push({ x, y: gy(x, z) - 0.05, z, ry: rnd(0, 6.28), s: rnd(0.45, 0.85) }) }
  V.inst(P.shrub, sh, null, { only: /shrub_02_a/, y: 0 });
  const pl = []; for (let i = 0; i < 9; i++) pl.push([-19 + i * 4.8 + rnd(-1.2, 1.2), rnd(-50, -41), rnd(0.62, 0.95)]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) pl.push([s * rnd(15.5, 20), -14 - i * 7 + rnd(-2, 2), rnd(0.55, 0.85)]); pines(V, pl, (x, z) => 0);
  return V;
}
/* real grass clumps, a different one at each spot, sized so they read from the firing line */
function grass(V, list) { const K = ['tall_a', 'tall_b', 'tall_c', 'mid_b'], A = K.map(() => []); for (const t of list) { t.s *= rnd(1.5, 2.6); A[Math.random() < 0.12 ? 3 : Math.random() * 3 | 0].push(t) } A.forEach((l, i) => l.length && V.inst(P.grass, l, null, { only: new RegExp(K[i]), y: 0, cast: false })) }
function shift(g, x, z) { g.translate(x, 0, z); return g }
export function brass(V, x, y, z, wx, wz, n) { const g = new THREE.CylinderGeometry(0.0048, 0.0048, 0.019, 12), m = new THREE.MeshStandardMaterial({ color: 0xd2a04a, metalness: 1, roughness: 0.3 }), im = new THREE.InstancedMesh(g, m, n); for (let i = 0; i < n; i++) { _q.setFromEuler(_e.set(0, rnd(0, 6.28), Math.PI / 2, 'YXZ')); im.setMatrixAt(i, _m.compose(_v.set(x + rnd(-wx, wx), y, z + rnd(-wz, wz)), _q, _s)) } im.castShadow = true; im.computeBoundingSphere(); V.add(im) }

/* paper for the lanes either side and for the bullseye itself: printed on buff stock */
export function paperTex(kind, size = 1024) { const c = document.createElement('canvas'); c.width = size; c.height = kind === 'sil' ? size * 1.45 : size; const g = c.getContext('2d', { willReadFrequently: true /* kept in plain memory: every bullet hole sends it to the card again */ }), W = c.width, H = c.height, k = W / 1024; g.fillStyle = '#e9dfc4'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '120,95,55' : '255,250,235'},${rnd(0.02, 0.07)})`; g.fillRect(rnd(0, W), rnd(0, H), rnd(2, 14) * k, rnd(1, 2) * k) }
  if (kind === 'sil') { g.fillStyle = '#17171a'; const u = W / 100; g.beginPath(); g.ellipse(50 * u, 27 * u, 11 * u, 14 * u, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(42 * u, 38 * u); g.bezierCurveTo(34 * u, 46 * u, 16 * u, 46 * u, 14 * u, 62 * u); g.lineTo(12 * u, 138 * u); g.lineTo(88 * u, 138 * u); g.lineTo(86 * u, 62 * u); g.bezierCurveTo(84 * u, 46 * u, 66 * u, 46 * u, 58 * u, 38 * u); g.fill(); g.strokeStyle = '#e9dfc4'; g.lineWidth = 0.5 * u; for (const r of [6, 13, 21, 30]) { g.beginPath(); g.ellipse(50 * u, 82 * u, r * u, r * 1.25 * u, 0, 0, 7); g.stroke() } }
  else { const C = W / 2; g.fillStyle = '#141416'; g.beginPath(); g.arc(C, C, W * 0.28, 0, 7); g.fill(); g.lineWidth = 2.4 * k; g.font = `700 ${26 * k}px "Barlow SC"`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let r = 1; r <= 10; r++) { const q = W * 0.047 * (11 - r) - W * 0.0; const inn = q <= W * 0.281; g.strokeStyle = inn ? '#e9dfc4' : '#141416'; g.beginPath(); g.arc(C, C, q, 0, 7); g.stroke(); if (r < 10) { g.fillStyle = q - W * 0.0235 < W * 0.28 ? '#e9dfc4' : '#141416'; const d = q - W * 0.0235; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillText(r, C + a * d, C + b * d) } } g.fillStyle = '#e9dfc4'; g.beginPath(); g.arc(C, C, W * 0.018, 0, 7); g.lineWidth = 3 * k; g.strokeStyle = '#e9dfc4'; g.stroke(); g.fillStyle = '#141416'; g.font = `700 ${22 * k}px "Barlow SC"`; g.textAlign = 'left'; g.fillText('Gun Range  25 M Pistol Target', 34 * k, H - 32 * k) }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g }; return t }
export const RINGK = 0.047;   /* ring spacing as a share of the paper's width */

export async function buildLane() {
  const V = new Venue('lane'), S = V.S; S.background = new THREE.Color(0x0c0d0e); S.fog = new THREE.Fog(0x15171a, 18, 60); V.eye.set(0, 1.6, 0.1); V.look.set(0, 1.5, -10); V.fov = 21;
  const wallM = pbr('Concrete046', [0.4, 0.4], { col: 0xb9bcba }), floorM = pbr('Concrete036', [0.35, 0.35], { col: 0x9a9da0, rough: 0.75, ns: 0.6 }), pad = pbr('Fabric086', [1.2, 1.2], { col: 0x4b5058, ns: 1.6 }), steel = pbr('Metal032', [1, 1], { metal: 0.85, col: 0xb8bcc2, rough: 0.7 }), dark = pbr('Metal046B', [0.5, 0.5], { metal: 0.6, col: 0x9a9a9c });
  const W = 5.2, L = 26, H = 3.05, zc = -L / 2 + 2;
  V.box(W * 2, 0.1, L + 2, floorM, 0, -0.05, zc, 'concrete'); V.box(W * 2, 0.1, L + 2, pad, 0, H + 0.05, zc, 'wood');
  for (const s of [-1, 1]) { V.box(0.2, H, L + 2, wallM, s * (W + 0.1), H / 2, zc, 'concrete'); V.box(0.02, 0.24, L, new THREE.MeshStandardMaterial({ color: 0xc8420a, roughness: 0.6 }), s * (W - 0.005), 1.02, zc, null);
    for (let i = 0; i < 11; i++) for (let j = 0; j < 2; j++) { const b = V.box(0.07, 0.82, 2.02, pad, s * (W - 0.04), 1.62 + j * 0.88, -1.6 - i * 2.12, 'wood') } }
  /* ceiling baffles: slanted panels that stop a high round, with a light strip behind each */
  const strip = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), cage = dark;
  for (let i = 0; i < 6; i++) { const z = -3.2 - i * 3.7, b = V.box(W * 2, 0.62, 0.09, pad, 0, H - 0.26, z, 'wood'); b.rotation.x = 0.45; V.box(W * 2, 0.05, 0.12, dark, 0, H - 0.55, z + 0.13, 'steel').rotation.x = 0.45; for (const x of [-3.2, 0, 3.2]) { V.box(1.7, 0.05, 0.2, cage, x, H - 0.03, z + 1.1, null); V.mesh(new THREE.BoxGeometry(1.6, 0.03, 0.12), strip, x, H - 0.07, z + 1.1, null, false, false) } }
  /* bullet trap: slanted steel plates over a bank of rubber crumb */
  const tr = V.box(W * 2, 3.6, 0.1, dark, 0, 1.75, -23.3, 'steel'); tr.rotation.x = -0.35; for (let i = -4; i <= 4; i++) { const r = V.box(0.05, 3.5, 0.06, dark, i * 1.2, 1.78, -23.22, 'steel'); r.rotation.x = -0.35 }
  const rub = land(W * 2, 3.2, 90, 40, 0, 0, (x, z) => clamp((1.6 - z) / 3.2, 0, 1) ** 1.3 * 1.05 + 0.05 * n1(x * 2.3, z * 3) + 0.025 * n1(x * 9, z * 8), () => 0, 1.4); V.mesh(rub, pbr('forest_ground_04', [1, 1], { col: 0x34363a, ns: 1.6 }), 0, 0, -21.6, 'rubber');
  /* lanes: rails overhead, floor lines, neighbours' paper */
  const line = new THREE.MeshStandardMaterial({ color: 0xe6c21a, roughness: 0.7 }), lw = 1.5; V.papers = [];
  for (let i = -3; i <= 3; i++) { const x = i * lw; V.box(0.05, 0.05, 21, steel, x, H - 0.72, -9.6, 'steel'); for (let k = 0; k < 6; k++) V.box(0.02, 0.62, 0.02, steel, x, H - 0.38, -1.5 - k * 3.7, null); if (i < 3) V.mesh(new THREE.BoxGeometry(0.05, 0.004, 20), line, x + lw / 2, 0.003, -9.5, null, false, true) }
  for (const d of [5, 10, 15, 20]) { V.mesh(new THREE.BoxGeometry(W * 2, 0.004, 0.06), line, 0, 0.004, -d, null, false, true); for (const s of [-1, 1]) { const b = sign(d + ' M', 0.62, 0.31, { bg: '#1f2226', fg: '#f2efe6', edge: '#c8420a' }); b.position.set(s * (W - 0.25), 1.42, -d); b.rotation.y = -s * Math.PI / 2 + s * 0.5; V.add(b) } }
  const st = paperTex('sil', 512), bt = paperTex('bull', 512), pm = [new THREE.MeshStandardMaterial({ map: st, roughness: 0.95, side: 2 }), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.95, side: 2 })];
  [[-3, 9, 0], [-2, 15.5, 1], [-1, 12, 0], [1, 17, 0], [2, 8.5, 1], [3, 13, 0]].forEach(([i, d, k]) => { const g = new THREE.Group(), w = k ? 0.6 : 0.62, h = k ? 0.6 : 0.9; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), pm[k]); m.position.y = -h / 2 - 0.1; m.castShadow = m.receiveShadow = true; m.userData.kind = 'paper'; V.solid.push(m); g.add(m, clampBar(w, steel)); g.position.set(i * lw, H - 0.78, -d); V.S.add(g); V.papers.push({ g, a: 0, w: 0, x: i }) });
  V.steps.push((t, dt) => { for (const p of V.papers) { p.w += (-p.a * 40 - p.w * 2.2) * dt; p.a += p.w * dt; p.g.rotation.x = p.a + Math.sin(t * 0.8 + p.x) * 0.006 } });
  /* fittings */
  V.inst(P.duct, [0, 1, 2, 3, 4, 5].flatMap(i => [{ x: W - 0.42, y: H - 0.42, z: -3 - i * 1.8 * 1.6, s: 1.6, sx: 0.8, sy: 0.7 }]), null, { only: /tripple_01/, y: 0 });
  const xs = sign('Eyes And Ears|On At All Times', 1.5, 0.62, { bg: '#e9b21a', fg: '#17160f', edge: '#17160f' }); xs.position.set(-W + 0.46, 2.2, -4.3); xs.rotation.y = Math.PI / 2 - 0.5; V.add(xs);
  V.inst(P.ext, [{ x: W - 0.2, y: 0.55, z: -7.2, ry: -1.57 }], 'steel');
  V.box(1.2, 0.05, 0.45, dark, 0, 1.04, -0.75, 'steel'); for (const s of [-1, 1]) V.box(0.06, 2.1, 1.5, pad, s * 0.74, 1.05, -0.35, 'wood');
  brass(V, 0, 0.008, -1.9, 1.6, 0.8, 90); brass(V, 0, 1.075, -0.75, 0.5, 0.12, 9);
  /* light: a bright pool on the target line, a softer one downrange, fill from the strips */
  S.add(new THREE.HemisphereLight(0xe6edf7, 0x6a655e, 1.5)); const sp = (x, y, z, tz, I, ang, sh) => { const l = new THREE.SpotLight(0xf6f3ea, I, 0, ang, 0.6, 1.6); l.position.set(x, y, z); l.target.position.set(0, 0.7, tz); S.add(l, l.target); if (sh) { l.castShadow = true; l.shadow.mapSize.setScalar(HANDHELD ? 1024 : 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.camera.near = 0.3; l.shadow.camera.far = 24 } return l };
  sp(1.3, 2.1, -0.6, -12, 46, 0.62, true); sp(-0.8, 2.3, -8.6, -17, 95, 1.1, true); sp(0, 2.3, -16.6, -24, 120, 1.15, false);
  const pm2 = new THREE.PMREMGenerator(R); S.environment = pm2.fromScene(S, 0.03, 0.1, 40, { position: new THREE.Vector3(0, 1.4, -6) }).texture; S.environmentIntensity = 0.75; pm2.dispose();
  return V;
}
export function clampBar(w, m) { const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.05, 0.035), m); b.position.y = -0.1; b.castShadow = true; const c = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.14), m); c.position.y = 0; const s = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.02), m); s.position.y = -0.06; const g = new THREE.Group(); g.add(b, c, s); return g }

export async function buildField() {
  const V = new Venue('field'); await outdoors(V, 1); V.eye.set(0, 1.65, 0); V.look.set(0, 4.1, -16); V.fov = 38; Object.assign(V.sun.shadow.camera, { left: -30, right: 30 });
  const dirt = blendMat('forest_ground_04', 'forrest_ground_01', { col: 0xf3dfc4, colB: 0xd9eab8 });
  const g = V.mesh(shift(land(150, 110, 150, 110, 0, -48, (x, z) => 0.25 * n1(x * 0.16, z * 0.16) * clamp((-z - 15) / 20, 0, 1) + 0.03 * n1(x, z) * clamp(-z / 5, 0, 1), (x, z) => clamp(0.85 + n2(x * 0.5, z * 0.5) * 0.5 - Math.exp(-((x / 1.1) ** 2)) * (z > -13 ? 0.9 : 0), 0, 1), 2.4), 0, -48), dirt, 0, 0, 0, 'dirt', false, true); g.userData.ground = true; const gy = ground(V);
  /* trap house: a low concrete bunker with a slot, sleepers banked either side */
  const con = pbr('Concrete034', [0.45, 0.45], { col: 0xd6d0c4 }), tim = pbr('dark_wooden_planks', [0.8, 0.8], { col: 0xe0cdb4 }), tin = pbr('CorrugatedSteel005', [0.6, 0.6], { metal: 0.6, col: 0xb7b9b4 });
  V.box(3.4, 0.62, 0.22, con, 0, 0.31, -12.2, 'concrete'); for (const s of [-1, 1]) V.box(0.22, 1.02, 2.2, con, s * 1.6, 0.51, -13.2, 'concrete'); V.box(3.8, 0.13, 2.7, con, 0, 1.08, -13.2, 'concrete'); V.box(3.0, 0.5, 0.05, new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 1 }), 0, 0.8, -12.7, null);
  const no = sign('1', 0.5, 0.36, { bg: '#c8420a', fg: '#fff' }); no.position.set(0, 0.32, -12.07); V.add(no);
  /* high and low houses for crossing birds */
  for (const [x, h] of [[-9.4, 3.3], [9.4, 2.1]]) { const s = Math.sign(x); V.box(1.9, h, 1.9, pbr('Planks037A', [0.7, 0.7], { col: 0xb7a78e }), x, h / 2, -13.6, 'wood'); const rf = V.box(2.3, 0.07, 2.3, tin, x, h + 0.08, -13.6, 'steel'); rf.rotation.z = -s * 0.09; V.box(0.04, 0.5, 0.8, new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 1 }), x - s * 0.95, h - 0.55, -13.6, null); for (const q of [-0.92, 0.92]) V.box(0.1, h, 0.1, tim, x + q, h / 2, -12.62, null) }
  const FN = []; for (let i = -9; i <= 9; i++) FN.push(i); for (const i of FN) V.box(0.12, 1.15, 0.12, tim, i * 2.6, 0.55 + gy(i * 2.6, -25), -25, 'wood'); for (const y of [0.45, 0.9]) for (const i of FN) V.box(2.62, 0.11, 0.045, tim, i * 2.6 + 1.3, y + gy(i * 2.6 + 1.3, -25), -24.92, 'wood');
  V.inst(P.barrel, [{ x: 2.6, z: -13.4 }], 'steel'); V.inst(P.plastic, [{ x: -2.5, z: -12.8, ry: 0.4, s: 1.4 }, { x: -2.52, y: 0.36, z: -12.8, ry: 0.55, s: 1.4 }], 'wood'); V.inst(P.rocks, [{ x: -13, y: -0.1, z: -21, ry: 0.6, s: 0.7 }], 'dirt'); flag(V, 13.5, 0, -20);
  const gl = [], N = HANDHELD ? 0.4 : 1; for (let i = 0; i < 2000 * N; i++) { const z = -rnd(5, 40), x = rnd(-0.95, 0.95) * -z * 0.95; if (Math.abs(x) < 2.2 && z > -15) continue; gl.push({ x, y: gy(x, z) - 0.03, z, ry: rnd(0, 6.28), s: rnd(0.7, 1.7) }) } grass(V, gl);
  const sh = []; for (let i = 0; i < 34 * N; i++) { const x = rnd(-34, 34), z = -rnd(29, 42); sh.push({ x, y: gy(x, z) - 0.05, z, ry: rnd(0, 6.28), s: rnd(0.7, 1.5) }) } V.inst(P.shrub, sh, null, { only: /shrub_02_a/, y: 0 });
  /* bits of old clays in the grass */
  const cg = new THREE.TetrahedronGeometry(0.03), cm = new THREE.MeshStandardMaterial({ color: 0xe0560f, roughness: 0.8 }), im = new THREE.InstancedMesh(cg, cm, 160); for (let i = 0; i < 160; i++) { const x = rnd(-9, 9), z = -rnd(15, 27); _q.setFromEuler(_e.set(rnd(0, 6), rnd(0, 6), 0)); im.setMatrixAt(i, _m.compose(_v.set(x, gy(x, z) + 0.015, z), _q, _s.set(rnd(0.5, 1.4), 0.4, 1))) } _s.set(1, 1, 1); im.computeBoundingSphere(); V.add(im);
  const pl = []; for (let i = 0; i < 26; i++) pl.push([-46 + i * 3.7 + rnd(-1.4, 1.4), -rnd(46, 66), rnd(0.55, 1)]); pines(V, pl, () => 0);
  return V;
}
