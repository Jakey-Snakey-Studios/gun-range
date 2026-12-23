// Gun Range: a light-gun range game. 0.1.0 Steel Plates style frame.
// One module: renderer and range, targets, input (cursor is the aim: mouse or light gun as an absolute mouse), round flow, HUD.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { HANDHELD, PHONE, fitModels } from './lowmem.js';

export const VERSION = '0.2.0';
const CHANGES = [
  ['0.2.0 New Menus And HUD', ['Every menu is now a painted range sign, with the real range in view beside it.', 'The medal times and your best time are on the title screen.', 'How To Play and Credits have their own screens, and Settings opens from the pause screen too.', 'A clear Reload sign when the gun is empty.', 'The dots under the clock are the targets: white while they stand, dark when they are down.', 'The HUD grows with your screen. Arrow keys, Enter and a controller work in every menu.']],
  ['0.1.4 Phone And iPad', ['Phones and iPads load smaller pictures and shadows, so the game should no longer run out of memory and close.', 'PC graphics are unchanged, and a touchscreen PC now counts as a PC.']],
  ['0.1.3', ['The pointer stays visible on menus; it hides only in play once a controller or light gun is used.']],
  ['0.1.2 Reload Button', ['A big Reload button bottom right and a Pause button top left on phones and tablets.', 'Reloading a full magazine now says Already Full instead of doing nothing.', 'The game checks for a newer version when it opens and updates itself.']],
  ['0.1.1 Reload And Sound', ['Reload without a light gun: pull the trigger on an empty gun, right click, R or Space, or tap the rounds (top right) on a phone.', 'Sound starts on the first tap or click on every device (it could stay silent before).', 'Bigger steel: 40 cm plates, bigger gongs and a closer view. Shots that just miss an edge still count.']],
  ['0.1.0 Steel Plates', ['First look at Gun Range: the Steel Plates range on a sunny outdoor range.', 'Falling-plate rack at 10 m and three swinging steel gongs at 18 and 24 m.', 'Shot timer, medals, best times, accuracy.', 'Light gun ready: shoot off screen or right click to reload, optional Sinden border (B).']]
];
const $ = id => document.getElementById(id);
const Q = new URLSearchParams(location.search), SHOWCASE = /showcase/.test(location.hash), BOT = SHOWCASE || Q.has('bot');
if (SHOWCASE) document.documentElement.classList.add('sc-wait');
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const post = cap => { if (SHOWCASE) try { parent.postMessage({ jssCap: cap }, '*') } catch (e) {} };
const store = { get: (k, d) => { try { const v = localStorage.getItem('gr.' + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } }, set: (k, v) => { try { localStorage.setItem('gr.' + k, JSON.stringify(v)) } catch (e) {} } };

// ---------- renderer ----------
const R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.setSize(innerWidth, innerHeight);
R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene();
S.fog = new THREE.Fog(0xb9c7cf, 45, 260);
const cam = new THREE.PerspectiveCamera(33, innerWidth / innerHeight, 0.05, 800);
const EYE = new THREE.Vector3(0, 1.6, 0.15), LOOK = new THREE.Vector3(0, 1.02, -14);
if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); EYE.set(c[0], c[1], c[2]); LOOK.set(c[3], c[4], c[5]) }   /* QA close-ups */
function fit() { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); if (VM.cam) { VM.cam.aspect = cam.aspect; VM.cam.updateProjectionMatrix() } }
addEventListener('resize', fit);

// ---------- loading ----------
const MAN = new THREE.LoadingManager();
MAN.onProgress = (u, a, b) => { $('lbar').firstChild.style.width = (100 * a / b).toFixed(0) + '%' };
const GL = fitModels(new GLTFLoader(MAN)), TL = new THREE.TextureLoader(MAN);
const glb = p => GL.loadAsync(p).catch(e => { console.warn('skip', p, e); return null });
const TEX = {};
function tx(n, rep, srgb) { const k = n + rep; let t = TEX[k]; if (!t) { t = TEX[k] = TL.load('assets/tex/' + n + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace } return t }
function pbr(n, rep = [1, 1], o = {}) { return new THREE.MeshStandardMaterial({ map: tx(n + '_c', rep, true), normalMap: tx(n + '_n', rep), roughnessMap: tx(n + '_r', rep), roughness: o.rough ?? 1, metalness: o.metal ?? 0, color: o.col ?? 0xffffff, normalScale: new THREE.Vector2(o.ns ?? 1, o.ns ?? 1), envMapIntensity: o.env ?? 1 }) }
const fxT = p => { const t = TL.load(p); t.colorSpace = THREE.SRGBColorSpace; return t };

// ---------- sky and sun (Poly Haven meadow_2, turned so the tree line is downrange and the sun is behind the left shoulder) ----------
const SUN_DIR = new THREE.Vector3(-0.879, 0.454, 0.145).normalize();
/* the backdrop: a sharp band cut from Poly Haven's 8K tonemapped meadow_2 (150 degrees wide, -6 to +60 degrees), on a sphere segment */
S.background = new THREE.Color(0x8fb3d6);
{ const t = TL.load('assets/hdri/meadow_band.webp'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const g = new THREE.SphereGeometry(380, 96, 48, THREE.MathUtils.degToRad(195), THREE.MathUtils.degToRad(150), THREE.MathUtils.degToRad(30), THREE.MathUtils.degToRad(66));
  const sky = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })); sky.position.y = 1.6; sky.renderOrder = -1; S.add(sky); }
const pm = new THREE.PMREMGenerator(R);
new RGBELoader(MAN).load('assets/hdri/meadow_2_1k.hdr', t => { t.mapping = THREE.EquirectangularReflectionMapping; S.environment = pm.fromEquirectangular(t).texture; S.environmentIntensity = 0.85; t.dispose() });
const sun = new THREE.DirectionalLight(0xfff0d8, 3.4);
sun.position.copy(SUN_DIR).multiplyScalar(60).add(new THREE.Vector3(0, 0, -14)); sun.target.position.set(0, 0, -14); S.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.setScalar(PHONE ? 1024 : HANDHELD ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 5, far: 140 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.025;

// ---------- range ----------
const SOLID = [];   // everything a miss can hit (dirt puffs, sparks)
const addSolid = (m, kind) => { m.userData.kind = kind; SOLID.push(m); return m };
function mesh(g, m, x = 0, y = 0, z = 0, cast = true, recv = true) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = recv; S.add(o); return o }
const n1 = (x, z) => Math.sin(x * 0.9 + z * 0.37) * 0.5 + Math.sin(x * 0.23 - z * 0.61 + 1.3) * 0.8 + Math.sin(x * 2.1 + z * 1.7) * 0.12;

function buildRange() {
  // ground: meadow dirt and grass, a gravel lane, the concrete firing slab
  const gnd = new THREE.PlaneGeometry(400, 400, 1, 1); gnd.rotateX(-Math.PI / 2);
  addSolid(mesh(gnd, pbr('Ground037', [90, 90], { ns: 0.8 }), 0, 0, 0, false, true), 'dirt');
  const lane = new THREE.PlaneGeometry(16, 34, 1, 1); lane.rotateX(-Math.PI / 2);
  addSolid(mesh(lane, pbr('Gravel043', [7, 15], { col: 0xcdb999 }), 0, 0.01, -16.5, false, true), 'dirt');
  const slab = new THREE.BoxGeometry(7, 0.12, 3.2);
  addSolid(mesh(slab, pbr('Concrete034', [2.4, 1.1], { col: 0xc9c3b8 }), 0, 0.06, 0.4), 'concrete');
  // berms: earth mounds down both sides and across the back (catch every round)
  const bermMat = pbr('Ground037', [1, 1], { col: 0xa39276, ns: 1.6 });
  const berm = (cx, cz, len, wid, h, alongZ) => {
    const g = new THREE.PlaneGeometry(alongZ ? wid : len, alongZ ? len : wid, alongZ ? 28 : 120, alongZ ? 120 : 28); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i), lz = p.getZ(i), wx = lx + cx, wz = lz + cz, across = (alongZ ? lx : lz) / (wid / 2), along = (alongZ ? lz : lx) / (len / 2);
      const prof = Math.max(0, Math.cos(clamp(across, -1, 1) * Math.PI / 2)) ** 1.25, ends = clamp((1 - Math.abs(along)) * 6, 0, 1);
      const hh = h * (1 + 0.12 * Math.sin(along * 4.1 + cx) + 0.07 * Math.sin(along * 9.3 + cz));
      p.setY(i, (hh * prof + (n1(wx, wz) * 0.3 + n1(wx * 3.1, wz * 2.7) * 0.06) * prof) * ends - 0.05); uv.setXY(i, wx / 1.8, wz / 1.8);
    }
    g.computeVertexNormals(); const m = mesh(g, bermMat, cx, 0, cz, true, true); return addSolid(m, 'dirt');
  };
  berm(0, -33.5, 34, 11, 4.2, false);
  berm(-10.2, -15, 38, 7, 2.6, true); berm(10.2, -15, 38, 7, 2.6, true);
  // the firing point: a covered booth (wood partitions, header beam, corrugated roof, shelf)
  const wood = pbr('Planks037A', [1, 1], { col: 0xc7b49a }), woodV = pbr('Planks037A', [1, 2], { col: 0xb9a68b });
  woodV.map.rotation = woodV.normalMap.rotation = woodV.roughnessMap.rotation = Math.PI / 2;
  for (const sx of [-1, 1]) {
    addSolid(mesh(new THREE.BoxGeometry(0.05, 2.15, 2.4), woodV, sx * 1.3, 1.08 + 0.12, -0.45), 'wood');
    addSolid(mesh(new THREE.BoxGeometry(0.12, 2.5, 0.12), wood, sx * 1.3, 1.25 + 0.12, -1.7), 'wood');
    addSolid(mesh(new THREE.BoxGeometry(0.12, 2.5, 0.12), wood, sx * 1.3, 1.25 + 0.12, 0.8), 'wood');
  }
  addSolid(mesh(new THREE.BoxGeometry(2.9, 0.26, 0.14), wood, 0, 2.42, -1.72), 'wood');
  // corrugated roof sheet (real corrugation in the mesh)
  const rg = new THREE.PlaneGeometry(3.2, 3.0, 96, 1); const rp = rg.attributes.position;
  for (let i = 0; i < rp.count; i++) rp.setZ(i, Math.sin(rp.getX(i) * 2 * Math.PI / 0.076) * 0.012);
  rg.computeVertexNormals(); rg.rotateX(-Math.PI / 2 + 0.06);
  const roofM = pbr('CorrugatedSteel005', [3, 3], { metal: 0.65, col: 0xb7b9b4 }); roofM.side = THREE.DoubleSide;
  mesh(rg, roofM, 0, 2.62, -0.35);
  // shelf at the firing line, on two brackets
  addSolid(mesh(new THREE.BoxGeometry(2.48, 0.045, 0.5), wood, 0, 1.1, -1.03), 'wood');
  for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.05, 0.3, 0.05), wood, sx * 1.0, 0.94, -1.2);
  { /* spent 9 mm brass on the shelf */ const bg = new THREE.CylinderGeometry(0.0048, 0.0048, 0.019, 12), bm = new THREE.MeshStandardMaterial({ color: 0xd2a04a, metalness: 1, roughness: 0.3 }), n = 11, im = new THREE.InstancedMesh(bg, bm, n);
    for (let i = 0; i < n; i++) { _q.setFromEuler(new THREE.Euler(0, rnd(0, 6.28), Math.PI / 2, 'YXZ')); _m4.compose(_v.set(rnd(-0.3, 1.1), 1.127, rnd(-1.22, -0.86)), _q, _s.setScalar(1)); im.setMatrixAt(i, _m4) } im.castShadow = true; S.add(im) }
  // the shooter's mat (rubber) on the slab
  // distance boards: stencilled on painted wood
  /* distance boards stand at the foot of each target stand */
  for (const [d, x, z, y] of [[10, -2.25, -9.7, 0.42], [18, -5.45, -17.8, 0.42], [24, -1.2, -23.93, 1.62]]) distBoard(d, x, z, y);
  rangeFlag(-12.5, -30.5);
}
function distBoard(d, x, z, y) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#efe7d6'; g.fillRect(0, 0, 256, 128); g.fillStyle = 'rgba(80,60,30,.18)'; for (let i = 0; i < 40; i++) g.fillRect(rnd(0, 256), rnd(0, 128), rnd(10, 80), 1.5);
  g.fillStyle = '#1b1a16'; g.font = '84px "Saira Stencil"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d + ' M', 128, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), edge = pbr('Planks037A', [0.3, 0.3], { col: 0xd8cbb2 });
  const b = mesh(new THREE.BoxGeometry(0.56, 0.28, 0.03), [edge, edge, edge, edge, face, edge], x, y, z); b.rotation.y = y > 1 ? 0 : Math.atan2(-x, -z) * 0.6;
  if (y < 1) mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), edge, x, 0.25, z - 0.03); 
}
const FLAG = { g: null, base: null };
function rangeFlag(x, z) {
  const pole = mesh(new THREE.CylinderGeometry(0.03, 0.035, 6.5, 10), pbr('Metal032', [1, 4], { metal: 0.8, col: 0xdddddd, rough: 0.6 }), x, 3.25 + 2.6, z);
  const g = new THREE.PlaneGeometry(1.5, 0.95, 24, 12); g.translate(0.75, 0, 0); FLAG.g = g; FLAG.base = Float32Array.from(g.attributes.position.array);
  const f = mesh(g, new THREE.MeshStandardMaterial({ color: 0xc81d12, roughness: 0.92, side: THREE.DoubleSide }), x + 0.03, 8.4, z); f.rotation.y = -0.4;
}
function stepFlag(t) {
  if (!FLAG.g) return; const p = FLAG.g.attributes.position, b = FLAG.base;
  for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], k = x / 1.5; p.setZ(i, Math.sin(x * 4.2 - t * 6.5 + y * 1.3) * 0.11 * k + Math.sin(x * 9 - t * 11) * 0.025 * k); p.setY(i, y - k * k * 0.06) }
  p.needsUpdate = true; FLAG.g.computeVertexNormals();
}

// instanced props from a GLB (every mesh of the model becomes one InstancedMesh)
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function instances(g, list, kind, opt = {}) {
  if (!g) return; g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => {
    if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, o.material, list.length);
    list.forEach((t, i) => { _q.setFromEuler(new THREE.Euler(t.rx || 0, t.ry || 0, t.rz || 0)); _m4.compose(_v.set(t.x, t.y || 0, t.z), _q, _s.setScalar(t.s || 1)).multiply(o.matrixWorld); im.setMatrixAt(i, _m4) });
    im.castShadow = opt.cast ?? true; im.receiveShadow = true; im.computeBoundingSphere();
    if (o.material.alphaTest || o.material.transparent) { o.material.alphaTest = Math.max(0.4, o.material.alphaTest || 0); o.material.transparent = false; o.material.side = THREE.DoubleSide }
    S.add(im); if (kind) addSolid(im, kind);
  });
}

// ---------- targets ----------
const TARGETS = [];   // { kind:'plate'|'gong', mesh, pivot, a, w, down, hits, r, ping }
const steelMat = (col) => { const m = pbr('SteelWhite', [1, 1], { metal: 0.2, col, env: 1.0 }); return m };
const SPLAT = { tex: null, mat: null, geo: new THREE.PlaneGeometry(1, 1) };
function plateGeo(r, t) {   // a steel disc with a small chamfer, face toward +Z, UVs across the face
  const pts = [new THREE.Vector2(0, -t / 2), new THREE.Vector2(r - 0.004, -t / 2), new THREE.Vector2(r, -t / 2 + 0.003), new THREE.Vector2(r, t / 2 - 0.003), new THREE.Vector2(r - 0.004, t / 2), new THREE.Vector2(0, t / 2)];
  const g = new THREE.LatheGeometry(pts, 48); g.rotateX(Math.PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * r) * 0.9, 0.5 + p.getY(i) / (2 * r) * 0.9);
  g.computeVertexNormals(); return g;
}
function buildTargets() {
  const rust = pbr('Rust009', [2, 0.4], { metal: 0.45, col: 0x9a8a7a }), plateM = steelMat(0xffffff), gongM = steelMat(0xf4eee4), wood = pbr('Planks037A', [0.3, 1.2], { col: 0xa8957b });
  // falling-plate rack at 10 m: square-tube frame on splayed feet, six 30 cm plates on hinged paddles
  const Z = -10, BEAM_Y = 0.92;
  addSolid(mesh(new THREE.BoxGeometry(3.5, 0.06, 0.06), rust, 0, BEAM_Y, Z), 'steel');
  addSolid(mesh(new THREE.BoxGeometry(3.5, 0.05, 0.05), rust, 0, BEAM_Y - 0.62, Z + 0.02), 'steel');
  for (const sx of [-1.72, 1.72]) {
    addSolid(mesh(new THREE.BoxGeometry(0.06, BEAM_Y, 0.06), rust, sx, BEAM_Y / 2, Z), 'steel');
    const foot = mesh(new THREE.BoxGeometry(0.06, 0.05, 0.9), rust, sx, 0.03, Z); addSolid(foot, 'steel');
  }
  addSolid(mesh(new THREE.BoxGeometry(3.4, 0.04, 0.04), rust, 0, BEAM_Y - 0.09, Z - 0.27), 'steel');
  for (const sx of [-1.6, 1.6]) mesh(new THREE.BoxGeometry(0.04, 0.04, 0.3), rust, sx, BEAM_Y - 0.09, Z - 0.13);
  const pg = plateGeo(0.2, 0.012);   /* 0.1.1: 40 cm plates (were 30) */
  for (let i = 0; i < 6; i++) {
    const x = -1.3 + i * 0.52, pivot = new THREE.Group(); pivot.position.set(x, BEAM_Y + 0.03, Z + 0.035); S.add(pivot);
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 0.012), rust); stem.position.set(0, 0.05, 0); stem.castShadow = true; pivot.add(stem);
    const m = new THREE.Mesh(pg, plateM); m.position.set(0, 0.29, 0); m.castShadow = m.receiveShadow = true; pivot.add(m);
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 8), rust); hinge.rotation.z = Math.PI / 2; pivot.add(hinge);
    TARGETS.push({ kind: 'plate', mesh: m, pivot, a: 0, w: 0, down: false, r: 0.2, ping: 1.32 + i * 0.025 }); m.userData.tgt = TARGETS[TARGETS.length - 1];
  }
  // gong stands: two timber posts, a steel pipe, gongs hung on chain
  const chainG = new THREE.TorusGeometry(0.012, 0.0035, 6, 10), chainM = new THREE.MeshStandardMaterial({ color: 0x8d8a84, metalness: 0.9, roughness: 0.45 });
  const stand = (x0, x1, z, gongs, H = 1.94) => {
    for (const x of [x0, x1]) { addSolid(mesh(new THREE.BoxGeometry(0.1, H + 0.06, 0.1), wood, x, (H + 0.06) / 2, z), 'wood') }
    addSolid(mesh(new THREE.CylinderGeometry(0.03, 0.03, x1 - x0 + 0.2, 12).rotateZ(Math.PI / 2), rust, (x0 + x1) / 2, H, z), 'steel');
    for (const [gx, r, shape] of gongs) {
      const pivot = new THREE.Group(); pivot.position.set(gx, H, z); S.add(pivot);
      const L = 0.36, geo = shape === 'sq' ? new THREE.BoxGeometry(r * 2, r * 2, 0.012) : plateGeo(r, 0.012);
      const m = new THREE.Mesh(geo, gongM); m.position.set(0, -L - r, 0); m.castShadow = m.receiveShadow = true; pivot.add(m);
      const links = Math.round(L / 0.02); const ch = new THREE.InstancedMesh(chainG, chainM, links * 2); let k = 0;
      for (const cx of [-r * 0.55, r * 0.55]) for (let j = 0; j < links; j++) { _q.setFromEuler(new THREE.Euler(0, j % 2 ? Math.PI / 2 : 0, Math.PI / 2)); _m4.compose(_v.set(cx * (j / links), -0.01 - j * 0.02, 0), _q, _s.setScalar(1)); ch.setMatrixAt(k++, _m4) }
      ch.castShadow = true; pivot.add(ch);
      TARGETS.push({ kind: 'gong', mesh: m, pivot, a: 0, w: 0, yaw: 0, yw: 0, down: false, r, L: L + r, ping: 1.05 - r * 0.9 }); m.userData.tgt = TARGETS[TARGETS.length - 1];
    }
  };
  /* laid out so nothing hides behind the rack: a gong either side at 18 m, the big one hung high behind the centre at 24 m */
  stand(-4.6, -2.8, -18, [[-3.7, 0.3, 'disc']]);
  stand(2.8, 4.6, -18, [[3.7, 0.3, 'sq']]);
  stand(-1.2, 1.2, -24, [[0, 0.42, 'disc']], 2.95);
  SPLAT.tex = fxT('assets/fx/scorch_01.webp');
  SPLAT.mat = new THREE.MeshStandardMaterial({ map: SPLAT.tex, color: 0x6f6c68, metalness: 0.7, roughness: 0.38, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, alphaTest: 0.05 });
}
const _p = new THREE.Vector3(), _n = new THREE.Vector3();
function splat(t, worldPoint) {
  const m = t.mesh, loc = m.worldToLocal(_p.copy(worldPoint)); if (m.children.length > 40) m.remove(m.children[0]);
  const d = new THREE.Mesh(SPLAT.geo, SPLAT.mat); d.position.set(loc.x, loc.y, 0.0075); d.rotation.z = rnd(0, 6.28); d.scale.setScalar(rnd(0.05, 0.075)); m.add(d);
}

// ---------- particles (sparks, dirt, chips) ----------
const PART = [];
const sparkMat = new THREE.SpriteMaterial({ map: null, color: 0xffd9a0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
const dustMat = () => new THREE.SpriteMaterial({ map: DUSTT, color: 0xd9c6a4, depthWrite: false, transparent: true, opacity: 0.6 });
let DUSTT = null, FLASHT = null;
function spark(p, n, dir) {
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(sparkMat); s.position.copy(p); s.scale.set(0.02, 0.02, 1); S.add(s);
    PART.push({ o: s, v: new THREE.Vector3(rnd(-3, 3), rnd(0.5, 4.5), rnd(-1, 1)).addScaledVector(dir, rnd(1, 4)), g: 9.8, life: rnd(0.12, 0.32), age: 0, kind: 'spark' }) }
  const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: FLASHT, color: 0xffe2b0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); f.position.copy(p); f.scale.setScalar(0.35); S.add(f); PART.push({ o: f, v: new THREE.Vector3(), g: 0, life: 0.06, age: 0, kind: 'flash' });
}
function dirt(p, big = 1) {
  for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(dustMat()); s.position.copy(p); s.material.rotation = rnd(0, 6.28); s.scale.setScalar(0.15 * big); S.add(s);
    PART.push({ o: s, v: new THREE.Vector3(rnd(-0.4, 0.4), rnd(0.6, 1.6), rnd(-0.2, 0.4)), g: 1.2, life: rnd(0.7, 1.3), age: 0, kind: 'dust', grow: 0.9 * big }) }
  const chunkM = new THREE.MeshStandardMaterial({ color: 0x5b4a36, roughness: 1 });
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.TetrahedronGeometry(rnd(0.008, 0.018)), chunkM); c.position.copy(p); S.add(c); PART.push({ o: c, v: new THREE.Vector3(rnd(-1, 1), rnd(1.5, 3.5), rnd(-0.6, 0.8)), g: 9.8, life: rnd(0.4, 0.7), age: 0, kind: 'chunk' }) }
}
function stepParts(dt) {
  for (let i = PART.length - 1; i >= 0; i--) { const q = PART[i]; q.age += dt; const k = q.age / q.life;
    if (k >= 1) { S.remove(q.o); if (q.kind === 'dust' || q.kind === 'flash') q.o.material.dispose(); if (q.kind === 'chunk') q.o.geometry.dispose(); PART.splice(i, 1); continue }
    q.v.y -= q.g * dt; q.o.position.addScaledVector(q.v, dt);
    if (q.kind === 'spark') { const sp = q.v.length(); q.o.scale.set(0.012 + sp * 0.006, 0.012, 1); q.o.material.rotation = Math.atan2(q.v.y, q.v.x); q.o.material.opacity = 1 - k }
    else if (q.kind === 'dust') { q.v.multiplyScalar(1 - dt * 2.2); q.o.scale.setScalar(q.o.scale.x + q.grow * dt); q.o.material.opacity = 0.6 * (1 - k) ** 1.5 }
    else if (q.kind === 'flash') q.o.material.opacity = 1 - k;
    else if (q.kind === 'chunk') q.o.rotation.x += dt * 12;
  }
}

// ---------- audio (recorded sounds only) ----------
const AU = { ctx: null, buf: {}, vol: store.get('vol', 1), master: null, amb: null };
const SFX = ['pistol', 'tail1', 'tail2', 'tail3', 'tail4', 'ping', 'rico1', 'rico2', 'rico3', 'hitmetal1', 'hitmetal2', 'hitmetal3', 'hitstone1', 'hitstone2', 'hitstone3', 'shell1', 'shell2', 'shell3', 'shell4', 'reload', 'rack', 'click', 'beep', 'amb_meadow', 'swish'];
/* 0.1.1: the context is made at load and every sound decoded straight away; any click, key, tap or trigger pull resumes it
   (0.1.0 made it on the first pointerdown, which some setups don't count as a gesture, and left the game silent) */
function audioInit() {
  const C = window.AudioContext || window.webkitAudioContext; if (!C || AU.ctx) return; AU.ctx = new C(); AU.master = AU.ctx.createGain(); AU.master.gain.value = AU.vol; AU.master.connect(AU.ctx.destination);
  for (const n of SFX) fetch('sfx/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => AU.ctx.decodeAudioData(b)).then(d => { AU.buf[n] = d; if (n === 'amb_meadow') startAmb() }).catch(e => console.warn('sound', n, e));
}
function unlock() { if (!AU.ctx) audioInit(); if (AU.ctx && AU.ctx.state !== 'running') AU.ctx.resume().catch(() => {}) }
audioInit();
for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'keydown', 'touchend']) addEventListener(ev, unlock, true);
function play(n, o = {}) {
  const c = AU.ctx, b = AU.buf[n]; if (!c || !b) return; if (c.state !== 'running') c.resume().catch(() => {}); const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = o.rate || 1;
  const g = c.createGain(); g.gain.value = o.vol ?? 1; let out = g;
  if (o.pan) { const p = c.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); out = p }
  s.connect(g); out.connect(AU.master); s.start(c.currentTime + (o.delay || 0));
}
function startAmb() { const c = AU.ctx; if (!c || AU.amb || !AU.buf.amb_meadow) return; const s = c.createBufferSource(); s.buffer = AU.buf.amb_meadow; s.loop = true; const g = c.createGain(); g.gain.value = 0.55; s.connect(g); g.connect(AU.master); s.start(); AU.amb = s }
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- viewmodel: "FPS pistol animations" by Cransh (CC BY 4.0), drawn in its own pass ----------
const VM = { on: false, S: null, cam: null, hold: null, mx: null, act: {}, flash: null, ft: 0, yaw: 0, pit: 0, kick: 0, shells: [] };
function buildVM(g) {
  const V = VM; V.S = new THREE.Scene(); V.cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.01, 10);
  V.S.add(new THREE.HemisphereLight(0xe4ecff, 0x6b5a45, 1.35)); const k = new THREE.DirectionalLight(0xfff0d8, 2.6); k.position.set(-1.4, 1.4, 1.2); V.S.add(k);
  V.hold = new THREE.Group(); V.S.add(V.hold); const m = g.scene; m.rotation.y = Math.PI; m.position.set(0, -0.13, -0.1); V.hold.add(m);
  R.localClippingEnabled = true; const near = [new THREE.Plane(new THREE.Vector3(0, 0, -1), -0.16)];
  m.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = o.receiveShadow = false; if (o.material.name === 'arms') { o.material.clippingPlanes = near; o.material.needsUpdate = true } } });
  V.mx = new THREE.AnimationMixer(m); const clip = n => g.animations.find(a => a.name.endsWith(n));
  for (const [k2, n] of [['idle', 'Idle'], ['fire', 'Fire'], ['reload', 'Reload_easy']]) { const c = clip(n); if (!c) continue; const a = V.mx.clipAction(c); if (k2 !== 'idle') { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true } V.act[k2] = a }
  if (V.act.idle) V.act.idle.play(); V.mx.addEventListener('finished', e => { if (e.action !== V.act.idle && V.act.idle) { V.act.idle.reset().play(); V.act.idle.crossFadeFrom(e.action, 0.12, false) } });
  V.mx.update(0); m.updateMatrixWorld(true);
  const b = new THREE.Box3(); m.traverse(o => { if (o.isMesh && o.material && o.material.name !== 'arms') b.expandByObject(o, true) });
  const mz = new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y - (b.max.y - b.min.y) * 0.18, b.min.z - 0.01); V.hold.worldToLocal(mz); V.muzzle = mz.clone();
  V.eject = new THREE.Vector3((b.min.x + b.max.x) / 2 + 0.01, b.max.y - 0.01, (b.min.z + b.max.z) / 2); V.hold.worldToLocal(V.eject);
  V.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: fxT('assets/fx/muzzle_star.webp'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  V.flash.position.copy(mz); V.flash.scale.setScalar(0.09); V.flash.visible = false; V.hold.add(V.flash);
  V.shellG = new THREE.CylinderGeometry(0.0045, 0.0045, 0.019, 10); V.shellM = new THREE.MeshStandardMaterial({ color: 0xd9a54a, metalness: 1, roughness: 0.28 });
  V.on = true;
}
function drawVM() { if (!VM.on || G.state === 'title' && !BOT) return; const ac = R.autoClear; R.autoClear = false; R.clearDepth(); R.render(VM.S, VM.cam); R.autoClear = ac }
function stepVM(dt) { const V = VM; if (!V.on) return; V.mx.update(dt);
  const nx = clamp(AIM.x / innerWidth * 2 - 1, -1, 1), ny = clamp(1 - AIM.y / innerHeight * 2, -1, 1), k = 1 - Math.exp(-dt * 10);
  V.kick *= Math.exp(-dt * 14);
  V.yaw += (0.02 - nx * 0.06 - V.yaw) * k; V.pit += (ny * 0.05 - V.pit) * k;
  V.hold.rotation.set(V.pit + V.kick * 0.22, V.yaw, -0.04, 'YXZ'); V.hold.position.set(0.028 + nx * 0.01, -0.062 + ny * 0.008 - V.kick * 0.01, V.kick * 0.03);
  if (V.flash.visible && (V.ft -= dt) <= 0) V.flash.visible = false;
  for (let i = V.shells.length - 1; i >= 0; i--) { const s = V.shells[i]; s.t += dt; s.v.y -= 6 * dt; s.o.position.addScaledVector(s.v, dt); s.o.rotation.x += dt * 22; s.o.rotation.z += dt * 9; if (s.t > 0.7) { V.S.remove(s.o); V.shells.splice(i, 1) } }
}
function vmFire() { const V = VM; V.kick = 1; if (!V.on) return; if (V.act.fire) { V.act.fire.reset().setEffectiveTimeScale(1.4).play(); if (V.act.idle) V.act.fire.crossFadeFrom(V.act.idle, 0.03, false) }
  V.flash.visible = true; V.ft = 0.045; V.flash.material.rotation = rnd(0, 6.28);
  const s = new THREE.Mesh(V.shellG, V.shellM); s.position.copy(V.eject); V.hold.localToWorld(s.position); V.S.add(s); V.shells.push({ o: s, v: new THREE.Vector3(rnd(0.5, 0.8), rnd(0.7, 1.0), rnd(-0.05, 0.1)), t: 0 }) }
function vmReload(t) { const V = VM; if (!V.on || !V.act.reload) return; const a = V.act.reload; a.reset().setEffectiveTimeScale(a.getClip().duration / t).play(); a.crossFadeFrom(V.act.fire && V.act.fire.isRunning() ? V.act.fire : V.act.idle, 0.08, false) }

// ---------- input: the cursor is the aim (mouse or light gun). Off screen or right click reloads ----------
const AIM = { x: innerWidth / 2, y: innerHeight * 0.5, out: false, fresh: false };
const XH = $('xh'), EDGE = 6, edge = (x, y) => x <= EDGE || y <= EDGE || x >= innerWidth - 1 - EDGE || y >= innerHeight - 1 - EDGE;
const inMenu = () => G.state !== 'play' && G.state !== 'stand' || G.paused;
addEventListener('pointermove', e => { if (G.bot && e.isTrusted) return; AIM.x = e.clientX; AIM.y = e.clientY; AIM.out = edge(e.clientX, e.clientY) });
const TOUCHY = HANDHELD; document.documentElement.classList.toggle('touch', TOUCHY);
addEventListener('pointerdown', e => {
  /* 0.1.2: big on-screen Reload and Pause buttons (phones and tablets; they also work with a mouse) */
  if (e.target.closest && e.target.closest('#tReload')) { unlock(); startReload(true); return }
  if (e.target.closest && e.target.closest('#tPause')) { if (G.state === 'play' || G.state === 'stand') pause(); return }
  unlock(); if (G.bot && e.isTrusted && !SHOWCASE) stopBot();
  AIM.x = e.clientX; AIM.y = e.clientY; AIM.out = edge(e.clientX, e.clientY);
  if (G.state === 'done' && G.shootReset && e.button === 0 && !e.target.closest('.btn')) { if (!document.querySelector('.sheet.on') && G.t - G.doneAt > 1.8) again(); return }
  if (inMenu()) return;
  const ar = $('ammo').getBoundingClientRect();   /* 0.1.1: tapping the rounds (top right) reloads, for phones and tablets */
  if (e.button === 2 || AIM.out || (e.clientX >= ar.left - 30 && e.clientY <= ar.bottom + 30)) { startReload(); return }
  if (e.button === 0) AIM.fresh = true;
});
document.addEventListener('mouseleave', () => { AIM.out = true });
addEventListener('contextmenu', e => e.preventDefault()); addEventListener('auxclick', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.repeat) return; const k = e.key.toLowerCase(); unlock(); if ((k === 'escape' || k === 'p') && sheet()) return;
  if (k === 'b') { setBorder(!OPT.border); return }
  if (k === 'escape' || k === 'p') { if (G.state === 'play' || G.state === 'stand') G.paused ? resume() : pause(); return }
  if ((k === 'r' || k === ' ') && !inMenu()) { e.preventDefault(); startReload() }
});
addEventListener('blur', () => { if ((G.state === 'play' || G.state === 'stand') && !G.paused && !G.bot) pause() });

// ---------- options ----------
const OPT = { border: store.get('border', false), bw: store.get('bw', 3), xh: store.get('xh', true) };
function setBorder(on) { OPT.border = on; store.set('border', on); document.documentElement.classList.toggle('border', on); $('oBorder').textContent = on ? 'On' : 'Off' }
function setBw(v) { OPT.bw = v; store.set('bw', v); document.documentElement.style.setProperty('--bw', v + 'vmin'); $('oBw').textContent = v }
setBorder(OPT.border); setBw(OPT.bw); $('oXh').textContent = OPT.xh ? 'On' : 'Off'; $('oVol').textContent = Math.round(AU.vol * 100) + '%';

// ---------- the game ----------
const MAG = 8, RELOAD_T = 1.05;
const G = { state: 'title', paused: false, t: 0, t0: 0, time: 0, shots: 0, hits: 0, mag: MAG, rel: 0, cd: 0, beepAt: 0, doneAt: 0, shootReset: false, bot: false, camKick: 0, hitFlash: 0 };
const ZONES = [
  { id: 'plates', name: 'Steel Plates', sub: 'Plate Rack 10 M · Gongs 18 And 24 M', ready: true, goals: [7, 10, 15] },
  { id: 'plink', name: 'Plinking', sub: 'Cans And Bottles On The Rail' },
  { id: 'popups', name: 'Pop-Ups', sub: 'Shoot The Threats, Spare The Rest' },
  { id: 'bull', name: 'Bullseye', sub: 'Indoor Lane, Paper On A Carrier' },
  { id: 'clays', name: 'Clay Pigeons', sub: 'Clays Thrown Across The Sky' },
  { id: 'draw', name: 'Quick Draw', sub: 'Fire The Instant It Turns' }
];
const Z = ZONES[0];
const fmt = t => t.toFixed(2);
const medalOf = (t, goals) => t <= goals[0] ? 'gold' : t <= goals[1] ? 'silver' : t <= goals[2] ? 'bronze' : 'none';
const MEDAL_NAME = { gold: 'Gold', silver: 'Silver', bronze: 'Bronze', none: 'No Medal' };
function buildMenus() {
  const best = store.get('best.plates', null);
  $('medals').innerHTML = ['gold', 'silver', 'bronze'].map((m, i) => `<div class="pl p-${m}"><b>${fmt(Z.goals[i])}</b>${MEDAL_NAME[m]}</div>`).join('') + (best ? `<div class="yb">Your Best<b>${fmt(best)}</b></div>` : '');
  $('zones').innerHTML = '<b>Coming Soon:</b> ' + ZONES.filter(z => !z.ready).map(z => z.name).join(', ');
  $('ver').textContent = 'Version ' + VERSION; $('chgList').innerHTML = CHANGES.map(([h, l]) => `<h4>${h}</h4>` + l.map(x => `<div>${x}</div>`).join('')).join('');
  if (!$('pips').children.length) $('pips').innerHTML = TARGETS.map(() => '<i></i>').join('');
  $('rounds').innerHTML = Array.from({ length: MAG }, () => '<i></i>').join('');
  $('tBest').textContent = best ? 'Best ' + fmt(best) : '';
}
const screen = id => { window.jssCursor && jssCursor.play(id == null); for (const s of ['title', 'res', 'pause', 'settings', 'changes']) $(s).classList.toggle('on', s === id) };
const hud = on => $('hud').classList.toggle('on', on);
function prompt(txt, ms, or) { const p = $('prompt'); p.textContent = txt; p.classList.toggle('or', !!or); p.classList.add('on'); clearTimeout(prompt.h); if (ms) prompt.h = setTimeout(() => p.classList.remove('on'), ms) }
function hudAmmo() { const r = $('rounds').children; for (let i = 0; i < r.length; i++) r[i].classList.toggle('spent', i >= G.mag); $('reloadTip').classList.toggle('on', G.mag === 0 && G.rel <= 0 && G.state === 'play') }
function hudPips() { const p = $('pips').children; TARGETS.forEach((t, i) => p[i] && p[i].classList.toggle('on', t.down)) }

function resetTargets(anim) { for (const t of TARGETS) { t.down = false; if (t.kind === 'plate') { t.w = anim ? -4.2 : 0; if (!anim) t.a = 0; t.raising = anim } else { t.a = 0; t.w = 0 } } hudPips() }
function start() { screen(null); hud(true); G.state = 'stand'; resetTargets(G.everPlayed); G.everPlayed = true; G.mag = MAG; G.rel = 0; G.shots = 0; G.hits = 0; G.time = 0; hudAmmo(); $('tVal').textContent = '0.00';
  G.beepAt = G.t + rnd(1.4, 2.4); prompt('Standby', 0); post('Steel Plates: Standby For The Beep') }
function again() { G.shootReset = false; start() }
function finish() { G.state = 'done'; G.doneAt = G.t; prompt('Clear', 900, true);
  setTimeout(() => { if (G.state !== 'done') return; showResults() }, 900) }
function showResults() {
  const t = G.time, med = medalOf(t, Z.goals), best = store.get('best.plates', null), nb = best == null || t < best; if (nb && !G.bot) store.set('best.plates', t);
  $('rTime').textContent = fmt(t); const mb = $('rMedal'); mb.textContent = MEDAL_NAME[med]; mb.className = 'medalBadge m-' + med;
  $('rShots').textContent = G.shots; $('rHits').textContent = G.hits; $('rAcc').textContent = Math.round(100 * G.hits / Math.max(1, G.shots)) + '%';
  $('rBest').textContent = fmt(nb && !G.bot ? t : best ?? t); $('rNew').classList.toggle('hide', !(nb && !G.bot && best != null));
  const up = { none: [2, 'Bronze'], bronze: [1, 'Silver'], silver: [0, 'Gold'] }[med]; $('rGoals').textContent = (up ? `${fmt(t - Z.goals[up[0]])} seconds off ${up[1]}. ` : '') + 'Shoot anywhere to go again.';
  screen('res'); G.shootReset = true; buildMenus(); post(`Cleared In ${fmt(t)} Seconds · ${MEDAL_NAME[med]}`);
  if (G.bot) setTimeout(() => { if (G.bot && G.state === 'done') again() }, 3200);
}
function toTitle() { G.state = 'title'; G.paused = false; hud(false); screen('title'); prompt('', 1); buildMenus() }
function pause() { G.paused = true; screen('pause') }
function resume() { G.paused = false; screen(null) }

function startReload(loud) { if (G.state !== 'play' && G.state !== 'stand') return; if (G.rel > 0) return; if (G.mag === MAG) { if (loud) prompt('Already Full', 700); return }   /* 0.1.2: say so when the magazine is already full */ G.rel = RELOAD_T; vmReload(RELOAD_T); play('reload', { vol: 0.9 }); setTimeout(() => play('rack', { vol: 0.7 }), RELOAD_T * 800); $('reloadTip').classList.remove('on') }
const RC = new THREE.Raycaster(), NDC = new THREE.Vector2();
function fire() {
  if (G.rel > 0 || G.cd > 0) return;
  if (G.mag <= 0) { play('click', { vol: 0.8 }); G.cd = 0.18; startReload(); return }   /* 0.1.1: a pull on an empty gun reloads (mouse players can't shoot off screen) */
  if (G.state === 'stand') { prompt('Wait For The Beep', 900, true); return }
  G.mag--; G.cd = 0.11; G.shots++; hudAmmo(); vmFire(); G.camKick = 1;
  play('pistol', { vol: 0.85, rate: rnd(0.97, 1.03) }); play(pick(['tail1', 'tail2', 'tail3', 'tail4']), { vol: 0.5, delay: 0.02 }); play(pick(['shell1', 'shell2', 'shell3', 'shell4']), { vol: 0.35, delay: rnd(0.45, 0.6), pan: 0.4 });
  NDC.set(AIM.x / innerWidth * 2 - 1, -(AIM.y / innerHeight) * 2 + 1); RC.setFromCamera(NDC, cam);
  const hits = RC.intersectObjects([...TARGETS.map(t => t.mesh), ...SOLID], false);
  let h = hits[0];
  /* 0.1.1 forgiveness: a shot that misses a target's edge by up to 14 screen pixels still counts (light guns and mice both wobble) */
  if (!h || !h.object.userData.tgt) { let best = null, bd = 1e9;
    for (const t of TARGETS) { const c = t.mesh.getWorldPosition(new THREE.Vector3()), sc = c.clone().project(cam), ed = c.clone().add(_n.set(0, 1, 0).multiplyScalar(t.r)).project(cam);
      const sx = (sc.x + 1) / 2 * innerWidth, sy = (1 - sc.y) / 2 * innerHeight, rad = Math.abs((ed.y - sc.y) / 2 * innerHeight), d = Math.hypot(AIM.x - sx, AIM.y - sy);
      if (d < rad + 14 && d < bd && (!h || c.distanceTo(cam.position) < h.distance + 0.5)) { bd = d; best = { object: t.mesh, point: c.clone().lerp(RC.ray.at(c.distanceTo(cam.position), new THREE.Vector3()), 0.5), distance: c.distanceTo(cam.position) } } }
    if (best) h = best }
  if (!h) return;
  const t = h.object.userData.tgt;
  const dist = h.distance, delay = dist / 343, pan = clamp(h.point.x / 8, -0.8, 0.8);
  if (t) {
    G.hits++; spark(h.point, 14, RC.ray.direction.clone().negate()); splat(t, h.point);
    play('ping', { vol: 0.95, rate: t.ping * rnd(0.97, 1.03), delay, pan }); if (Math.random() < 0.35) play(pick(['rico1', 'rico2', 'rico3']), { vol: 0.35, delay: delay + 0.02, pan });
    XH.classList.add('hit'); G.hitFlash = 0.12;
    if (t.kind === 'plate') { if (!t.down) { t.w = Math.max(t.w, 7.5); t.down = true; t.raising = false } else t.w += 2 }
    else { const local = t.mesh.worldToLocal(h.point.clone()); t.w += 0.95 + (t.r < 0.25 ? 0.25 : 0); t.yw += local.x / t.r * 1.6;   /* a solid swing of about 20 degrees, plus a twist from off-centre hits */ t.down = true }
    hudPips(); if (TARGETS.every(q => q.down) && G.state === 'play') finish();
  } else {
    const k = h.object.userData.kind;
    if (k === 'dirt') { dirt(h.point.clone().add(new THREE.Vector3(0, 0.02, 0)), dist > 20 ? 1.6 : 1); play(pick(['hitstone1', 'hitstone2', 'hitstone3']), { vol: 0.25, rate: 0.8, delay, pan }) }
    else if (k === 'steel') { spark(h.point, 8, RC.ray.direction.clone().negate()); play(pick(['hitmetal1', 'hitmetal2', 'hitmetal3']), { vol: 0.5, delay, pan }); play(pick(['rico1', 'rico2', 'rico3']), { vol: 0.4, delay: delay + 0.03, pan }) }
    else if (k === 'wood' || k === 'concrete') { dirt(h.point, 0.4); play(pick(['hitstone1', 'hitstone2']), { vol: 0.4, delay, pan }) }
  }
}
function stepTargets(dt) {
  for (const t of TARGETS) {
    if (t.kind === 'plate') {
      if (t.raising) { t.a += t.w * dt; if (t.a <= 0) { t.a = 0; t.w = 0; t.raising = false } }
      else if (t.down || t.a > 0) {
        t.w += (9.8 / 0.24) * Math.sin(Math.max(t.a, 0.02)) * dt; t.a += t.w * dt;
        if (t.a >= 1.95) { t.a = 1.95; if (Math.abs(t.w) > 1.2) play(pick(['hitmetal1', 'hitmetal2', 'hitmetal3']), { vol: clamp(Math.abs(t.w) / 14, 0.15, 0.5), rate: 1.15, delay: 0.03 }); t.w = -t.w * 0.22; if (Math.abs(t.w) < 0.4) t.w = 0 }
      }
      t.pivot.rotation.x = -t.a;
    } else {
      t.w += (-(9.8 / t.L) * Math.sin(t.a) - t.w * 0.55) * dt; t.a += t.w * dt;
      t.yw += (-t.yaw * 14 - t.yw * 0.9) * dt; t.yaw += t.yw * dt;
      t.pivot.rotation.set(t.a, t.yaw, 0, 'XYZ');
    }
  }
}

// ---------- bot (showcase attract and ?bot) ----------
const BOTS = { target: null, wait: 0 };
function stopBot() { G.bot = false }
function stepBot(dt) {
  if (!G.bot) return;
  if (G.state === 'title') { if ((BOTS.wait -= dt) <= 0) start(); return }
  if (G.state !== 'play') return;
  if (G.mag === 0 && G.rel <= 0) { AIM.x = innerWidth - 1; AIM.y = innerHeight * 0.5; AIM.out = true; startReload(); return }
  if (!BOTS.target || BOTS.target.down) BOTS.target = TARGETS.find(t => !t.down);
  const t = BOTS.target; if (!t) return;
  const p = t.mesh.getWorldPosition(_p).project(cam), tx = (p.x + 1) / 2 * innerWidth, ty = (1 - p.y) / 2 * innerHeight;
  const k = 1 - Math.exp(-dt * 9); AIM.x += (tx - AIM.x) * k; AIM.y += (ty - AIM.y) * k; AIM.out = false;
  if (Math.hypot(tx - AIM.x, ty - AIM.y) < 6 && (BOTS.wait -= dt) <= 0) { AIM.fresh = true; BOTS.wait = rnd(0.12, 0.3) }
}

// ---------- the camera: fixed at the firing line, a small lean toward the aim, recoil ----------
function stepCam(dt) {
  const nx = clamp(AIM.x / innerWidth * 2 - 1, -1, 1), ny = clamp(1 - AIM.y / innerHeight * 2, -1, 1);
  G.camKick *= Math.exp(-dt * 16);
  const breathe = Math.sin(G.t * 1.1) * 0.0025;
  cam.position.copy(EYE); cam.lookAt(LOOK); cam.rotateY(-nx * 0.012); cam.rotateX(ny * 0.008 + breathe + G.camKick * 0.012);
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!G.paused) {
    G.t += dt; G.cd -= dt;
    if (G.rel > 0 && (G.rel -= dt) <= 0) { G.mag = MAG; G.rel = 0; hudAmmo() }
    if (G.state === 'stand' && G.t >= G.beepAt) { G.state = 'play'; G.t0 = G.t; play('beep', { vol: 0.9 }); prompt('Go', 450, true); post('Beep: Knock Down The Plates, Ring The Gongs') }
    if (G.state === 'play') { G.time = G.t - G.t0; $('tVal').textContent = fmt(G.time) }
    stepBot(dt);
    if (AIM.fresh) { AIM.fresh = false; if (AIM.out) startReload(); else if (G.state === 'play' || G.state === 'stand') fire() }
    stepTargets(dt); stepParts(dt); stepFlag(G.t);
  }
  if (G.hitFlash > 0 && (G.hitFlash -= dt) <= 0) XH.classList.remove('hit');
  stepVM(dt); stepCam(dt);
  XH.style.transform = `translate(${AIM.x}px,${AIM.y}px)`; XH.classList.toggle('out', AIM.out); XH.style.display = OPT.xh || inMenu() ? '' : 'none';
  R.render(S, cam); drawVM();
}

// ---------- menus wiring ----------
$('bPlay').onclick = () => { unlock(); start() };
$('bAgain').onclick = () => again();
$('bZones').onclick = () => toTitle();
$('bResume').onclick = () => resume();
$('bRestart').onclick = () => { G.paused = false; start() };
$('bQuit').onclick = () => toTitle();
/* sheets open over the title or the pause screen; Back or Esc closes the one on top */
function sheet() { const s = document.querySelector('.sheet.on'); if (!s) return false; s.classList.remove('on'); return true }
window.__sheet = sheet; const openS = id => () => { sheet(); $(id).classList.add('on'); const c = $(id).querySelector('.chg'); if (c) c.scrollTop = 0 };
$('bSet').onclick = $('bPSet').onclick = openS('settings'); $('bHow').onclick = $('bPHow').onclick = openS('how'); $('bChg').onclick = openS('changes'); $('bCred').onclick = openS('cred');
document.querySelectorAll('[data-back]').forEach(b => b.onclick = sheet);
if (TOUCHY) { $('hPau').textContent = 'Tap Pause at the top left.'; $('rtH').textContent = 'Tap The Reload Button'; $('hAim').textContent = 'Tap to shoot.'; $('hRel').textContent = 'Tap the Reload button or the rounds at the top right.' }
$('oBorder').onclick = () => setBorder(!OPT.border);
$('oBw').onclick = () => setBw(OPT.bw >= 5 ? 2 : OPT.bw + 1);
$('oXh').onclick = () => { OPT.xh = !OPT.xh; store.set('xh', OPT.xh); $('oXh').textContent = OPT.xh ? 'On' : 'Off' };
$('oVol').onclick = () => { AU.vol = AU.vol >= 1 ? 0 : Math.round((AU.vol + 0.25) * 100) / 100; store.set('vol', AU.vol); if (AU.master) AU.master.gain.value = AU.vol; $('oVol').textContent = Math.round(AU.vol * 100) + '%' };
window.closeGame = () => { location.href = /github\.io$/.test(location.hostname) ? '../showcase/#gun-range' : './' };

// ---------- boot ----------
async function boot() {
  await document.fonts.load('84px "Saira Stencil"').catch(() => {});
  DUSTT = fxT('assets/fx/smoke.png'); FLASHT = fxT('assets/fx/flash.png'); sparkMat.map = FLASHT;
  buildRange(); buildTargets();
  const [hands, picnic, ammo, crate, mil, barrel, rocks, stump, trunk, grass, oil] = await Promise.all(['assets/fp/fp_hands.glb', 'assets/props/wooden_picnic_table.glb', 'assets/props/ammo_box.glb', 'assets/props/wooden_crate_01.glb', 'assets/props/old_military_crate.glb', 'assets/props/Barrel_01.glb', 'assets/props/rock_moss_set_01.glb', 'assets/props/tree_stump_01.glb', 'assets/props/dead_tree_trunk.glb', 'assets/props/grass_medium_01.glb', 'assets/props/oil_tin.glb'].map(glb));
  if (hands) buildVM(hands);
  instances(ammo, [{ x: -0.78, y: 1.123, z: -1.05, ry: 0.25 }], 'wood');
  instances(oil, [{ x: 0.95, y: 1.123, z: -0.98, ry: 2.2, s: 0.9 }], 'steel');
  instances(picnic, [{ x: -3.4, y: 0.12, z: 0.6, ry: 1.57 }], 'wood');
  instances(crate, [{ x: 3.2, y: 0.12, z: -0.4, ry: 0.4 }, { x: -6.2, y: 0, z: -13.2, ry: 1.1 }], 'wood');
  instances(mil, [{ x: 3.0, y: 0.12, z: 1.2, ry: -0.2 }], 'wood');
  instances(barrel, [{ x: 6.9, y: 0, z: -6.2 }, { x: 7.5, y: 0, z: -6.9, ry: 2 }, { x: -6.8, y: 0, z: -21.5, ry: 1 }], 'steel');
  instances(rocks, [{ x: -7.9, y: 0, z: -9, ry: 0.6, s: 0.55 }, { x: 7.6, y: 0, z: -15.5, ry: 2.4, s: 0.9 }, { x: -4.5, y: 0.4, z: -28.8, ry: 1.2, s: 0.9 }], 'dirt');
  instances(stump, [{ x: 6.4, y: 0, z: -26, ry: 1, s: 1.1 }], 'wood');
  instances(trunk, [{ x: 4.8, y: 1.4, z: -31, ry: 1.45, rz: 0.08, s: 1.2 }], 'wood');
  /* grass tufts along the berm toes and up the berm faces, sat on the ground by a ray straight down */
  const down = new THREE.Raycaster(); down.ray.direction.set(0, -1, 0); const dirtM = SOLID.filter(m => m.userData.kind === 'dirt' && !m.isInstancedMesh);
  const gy = (x, z) => { down.ray.origin.set(x, 30, z); const h = down.intersectObjects(dirtM, false)[0]; return h ? h.point.y : 0 };
  const gl = [];
  for (let i = 0; i < 44; i++) { const side = i % 2 ? 1 : -1, x = side * rnd(6.9, 9.5), z = rnd(-31, 0.5); gl.push({ x, y: gy(x, z) - 0.03, z, ry: rnd(0, 6.28), s: rnd(0.7, 1.3) }) }
  for (let i = 0; i < 26; i++) { const x = rnd(-12, 12), z = rnd(-31, -28.6); gl.push({ x, y: gy(x, z) - 0.03, z, ry: rnd(0, 6.28), s: rnd(0.8, 1.4) }) }
  instances(grass, gl, null, { cast: false });
  buildMenus();
  await new Promise(r => { const chk = () => MAN.busy ? setTimeout(chk, 100) : r(); chk() });
  // compile everything before the first frame (no first-shot hitches)
  R.compile(S, cam); if (VM.on) R.compile(VM.S, VM.cam);
  requestAnimationFrame(frame);
  setTimeout(() => { $('load').classList.add('gone'); document.documentElement.classList.remove('sc-wait'); if (BOT) { G.bot = true; BOTS.wait = 0.8; } else toTitle(); if (BOT) { screen(null); hud(true) } window.__ready = true }, 250);
}
/* 0.1.2: self-update. Phones keep the old page cached for a while; if the live page names a newer version, load it */
function checkUpdate() { if (BOT) return; fetch(location.pathname + '?u=' + Date.now(), { cache: 'no-store' }).then(r => r.text()).then(t => { const m = t.match(/main\.js\?v=([0-9.]+)/);
  if (m && m[1] !== VERSION && G.state !== 'play' && G.state !== 'stand' && !sessionStorage.getItem('gr.up' + m[1])) { sessionStorage.setItem('gr.up' + m[1], 1); location.replace(location.pathname + '?v=' + m[1] + location.hash) } }).catch(() => {}) }
checkUpdate(); document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate() });
MAN.onStart = () => { MAN.busy = true }; MAN.onLoad = () => { MAN.busy = false };
boot();
window.__AU = AU; window.__G = G; window.__T = TARGETS; window.__AIM = AIM; window.__cam = cam; window.__THREE = THREE;
