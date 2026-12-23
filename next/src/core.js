// Shared by every range: renderer, loading, materials, instancing, particles, loose bodies.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { HANDHELD, PHONE, fitModels } from './lowmem.js';
export { THREE, HANDHELD, PHONE };
export const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
export const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, pick = a => a[Math.random() * a.length | 0];
export const store = { get: (k, d) => { try { const v = localStorage.getItem('gr.' + k); return v == null ? d : JSON.parse(v) } catch (e) { return d } }, set: (k, v) => { try { localStorage.setItem('gr.' + k, JSON.stringify(v)) } catch (e) {} } };

export const R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.setSize(innerWidth, innerHeight);
R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = 1.15; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.localClippingEnabled = true;
export const cam = new THREE.PerspectiveCamera(33, innerWidth / innerHeight, 0.05, 900);

const MAN = new THREE.LoadingManager(); let busy = false;
MAN.onProgress = (u, a, b) => { $('lbar').firstChild.style.width = (100 * a / b).toFixed(0) + '%' }; MAN.onStart = () => { busy = true }; MAN.onLoad = () => { busy = false };
export const loaded = () => new Promise(r => { const f = () => busy ? setTimeout(f, 60) : r(); setTimeout(f, 60) });
const GL = fitModels(new GLTFLoader(MAN)), TL = new THREE.TextureLoader(MAN); GL.setMeshoptDecoder(MeshoptDecoder);
export const glb = p => GL.loadAsync(p).catch(e => { console.warn('skip', p, e); return null });
export const hdr = p => new RGBELoader(MAN).loadAsync(p);
const TEX = {};
export function tx(n, rep = [1, 1], srgb) { const k = n + rep; let t = TEX[k]; if (!t) { const base = TEX['@' + n]; t = TEX[k] = TL.load('assets/tex/' + n + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace } return t }
const MATS = {};
export function pbr(n, rep = [1, 1], o = {}) { const k = n + rep + JSON.stringify(o); if (MATS[k]) return MATS[k]; const m = MATS[k] = new THREE.MeshStandardMaterial({ map: tx(n + '_c', rep, true), normalMap: tx(n + '_n', rep), roughnessMap: tx(n + '_r', rep), roughness: o.rough ?? 1, metalness: o.metal ?? 0, color: o.col ?? 0xffffff, normalScale: new THREE.Vector2(o.ns ?? 1, o.ns ?? 1), envMapIntensity: o.env ?? 1, side: o.two ? THREE.DoubleSide : THREE.FrontSide }); m.userData = { tex: n, rep }; return m }
export const img = p => { const t = TL.load(p); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t };
/* two ground surfaces blended by a "mix" attribute (0 = dirt, 1 = grass), sampled at two sizes so the tiling doesn't show */
export function blendMat(a, b, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tx(a + '_c', [1, 1], true), normalMap: tx(a + '_n'), roughness: 1, color: o.col ?? 0xffffff, normalScale: new THREE.Vector2(o.ns ?? 1.1, o.ns ?? 1.1), envMapIntensity: o.env ?? 0.9 });
  const mb = tx(b + '_c', [1, 1], true), nb = tx(b + '_n');
  m.onBeforeCompile = s => { s.uniforms.mapB = { value: mb }; s.uniforms.nrmB = { value: nb }; s.uniforms.tintB = { value: new THREE.Color(o.colB ?? 0xffffff) };
    s.vertexShader = 'attribute float mix2; varying float vMix;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMix = mix2;');
    s.fragmentShader = 'uniform sampler2D mapB, nrmB; uniform vec3 tintB; varying float vMix; float gK;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `vec4 a1 = texture2D(map, vMapUv), a2 = texture2D(map, vMapUv * 0.23 + 0.37), b1 = texture2D(mapB, vMapUv * 1.1), b2 = texture2D(mapB, vMapUv * 0.19 + 0.11);
        vec3 ca = a1.rgb * mix(vec3(1.0), a2.rgb / max(vec3(0.05), vec3(dot(a2.rgb, vec3(0.33)))) * (0.45 + dot(a2.rgb, vec3(0.33)) * 3.2), 0.55), cb = b1.rgb * tintB * (0.55 + dot(b2.rgb, vec3(0.33)) * 1.35);
        float h = dot(a1.rgb, vec3(0.6)) + dot(b2.rgb, vec3(0.5)) - 0.35; gK = smoothstep(0.32, 0.68, vMix + (h - 0.2) * 0.55); diffuseColor.rgb *= mix(ca, cb, gK);`)
      .replace('#include <normal_fragment_maps>', `vec3 mapN = mix(texture2D(normalMap, vNormalMapUv).xyz, texture2D(nrmB, vNormalMapUv * 1.1).xyz, gK) * 2.0 - 1.0; mapN.xy *= normalScale; normal = normalize(tbn * mapN);`) };
  return m;
}

/* one place: a scene, what a stray round can hit, and where the shooter stands */
export class Venue {
  constructor(id) { this.id = id; this.S = new THREE.Scene(); this.solid = []; this.eye = new THREE.Vector3(0, 1.6, 0.15); this.look = new THREE.Vector3(0, 1.02, -14); this.fov = 33; this.steps = [] }
  add(o, kind) { this.S.add(o); if (kind) { o.userData.kind = kind; this.solid.push(o) } return o }
  mesh(g, m, x = 0, y = 0, z = 0, kind = null, cast = true, recv = true) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = recv; return this.add(o, kind) }
  box(w, h, d, m, x, y, z, kind) { return this.mesh(boxUV(w, h, d, m), m, x, y, z, kind) }
  /* every mesh of a model becomes one InstancedMesh; opt.only picks parts by name, opt.at recentres a part that sits off to the side in its file */
  inst(g, list, kind, opt = {}) {
    if (!g) return; g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => { if (!o.isMesh) return; let nm = o.name, p = o.parent; if (p && p !== g.scene) nm += ' ' + p.name; if (opt.only && !opt.only.test(nm)) return;
      const base = o.matrixWorld.clone(); if (opt.only) { const top = p && p !== g.scene && p.parent ? p : o; base.setPosition(0, opt.y ?? top.getWorldPosition(new THREE.Vector3()).y, 0) }
      const im = new THREE.InstancedMesh(o.geometry, o.material, list.length);
      list.forEach((t, i) => { _q.setFromEuler(_e.set(t.rx || 0, t.ry || 0, t.rz || 0)); const s = t.s || 1; _m.compose(_v.set(t.x, t.y || 0, t.z), _q, _s.set(s * (t.sx || 1), s * (t.sy || 1), s * (t.sz || 1))).multiply(base); im.setMatrixAt(i, _m); if (t.tint) im.setColorAt(i, new THREE.Color(t.tint)) });
      im.castShadow = opt.cast ?? true; im.receiveShadow = true; im.computeBoundingSphere();
      const M = o.material; if (M.alphaTest || M.transparent) { M.alphaTest = Math.max(0.4, M.alphaTest || 0); M.transparent = false; M.side = THREE.DoubleSide; leafy(M) } if (opt.env != null) M.envMapIntensity = opt.env;
      this.add(im, kind) });
  }
}
/* thin leaves and blades fade out in the smaller texture sizes; lift their alpha to match, so foliage keeps its body at a distance */
function leafy(M) { if (M.userData.leafy) return; M.userData.leafy = true; M.alphaToCoverage = true; M.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { vec2 tq = vMapUv * vec2(textureSize(map, 0)); vec2 ta = dFdx(tq), tb = dFdy(tq); float ml = max(0.0, 0.5 * log2(max(dot(ta, ta), dot(tb, tb)))); diffuseColor.a *= 1.0 + ml * 0.45; }`) }; M.needsUpdate = true }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
/* a box whose texture runs at real size: 1 UV unit = 1 metre on every face */
/* a timber: grain along its length, each face cut from inside a single board of the texture, so no seams run across it */
const BOARDS = { dark_wooden_planks: [[0.065, 0.15], [0.17, 0.26], [0.28, 0.37], [0.39, 0.49], [0.51, 0.6], [0.62, 0.715], [0.735, 0.825]], Planks037A: Array.from({ length: 16 }, (_, i) => [i / 16 + 0.006, (i + 1) / 16 - 0.006]) };
function timberUV(w, h, d, bd, rep) { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, n = g.attributes.normal, p = g.attributes.position, S = [w, h, d], len = S.indexOf(Math.max(w, h, d)), off = Math.random(); for (let f = 0; f < 6; f++) { const [a, b] = bd[Math.random() * bd.length | 0], i0 = f * 4, na = [n.getX(i0), n.getY(i0), n.getZ(i0)].map(Math.abs), ax = na.indexOf(Math.max(...na)), rest = [0, 1, 2].filter(k => k !== ax), L = rest.includes(len) ? len : rest[0], X = rest.find(k => k !== L); for (let i = i0; i < i0 + 4; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)]; u.setXY(i, q[L] * 0.7 / rep[0] + off, (1 - (a + (b - a) * (q[X] / S[X] + 0.5))) / rep[1]) } } return g }
export function boxUV(w, h, d, m) { const bd = m && BOARDS[m.userData.tex]; if (bd) { const s = [w, h, d].sort((a, b) => a - b); if (s[1] < 0.55) return timberUV(w, h, d, bd, m.userData.rep) } const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < p.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)); u.setXY(i, nx > 0.5 ? p.getZ(i) : p.getX(i), ny > 0.5 ? p.getZ(i) : p.getY(i)) } return g }

// ---------- particles ----------
export const FX = { S: null, list: [], light: {}, smoke: null, glow: null };
export function fxInit() { FX.smoke = img('assets/fx/smoke.png'); FX.glow = img('assets/fx/flash.png'); FX.spark = new THREE.SpriteMaterial({ map: FX.glow, color: 0xffd9a0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }); FX.chunk = {} }
function push(o, v, g, life, kind, x = {}) { FX.S.add(o); FX.list.push({ o, v, g, life, age: 0, kind, S: FX.S, ...x }) }
export function spark(p, n, dir) {
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(FX.spark); s.position.copy(p); s.scale.set(0.02, 0.02, 1); push(s, new THREE.Vector3(rnd(-3.4, 3.4), rnd(-0.5, 4.5), rnd(-1, 1)).addScaledVector(dir, rnd(1, 4)), 9.8, rnd(0.1, 0.34), 'spark') }
  const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX.glow, color: 0xffe2b0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); f.position.copy(p); f.scale.setScalar(0.42); push(f, new THREE.Vector3(), 0, 0.07, 'flash');
}
export function puff(p, col, size = 1, n = 3, op = 0.6) { for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: FX.smoke, color: col, depthWrite: false, transparent: true, opacity: op })); s.position.copy(p); s.material.rotation = rnd(0, 6.28); s.scale.setScalar(0.16 * size); push(s, new THREE.Vector3(rnd(-0.5, 0.5), rnd(0.3, 1.5), rnd(-0.2, 0.4)).multiplyScalar(Math.sqrt(size)), 1.1, rnd(0.6, 1.3), 'dust', { grow: 0.95 * size, op }) } }
const TET = [0.009, 0.014, 0.02].map(r => new THREE.TetrahedronGeometry(r));
export function chips(p, col, n, sp = 1) { const m = FX.chunk[col] || (FX.chunk[col] = new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })); for (let i = 0; i < n; i++) { const c = new THREE.Mesh(pick(TET), m); c.position.copy(p); push(c, new THREE.Vector3(rnd(-1.4, 1.4), rnd(0.8, 3.5), rnd(-0.6, 1)).multiplyScalar(sp), 9.8, rnd(0.4, 0.8), 'chunk') } }
export function stepFX(dt) {
  for (let i = FX.list.length - 1; i >= 0; i--) { const q = FX.list[i]; q.age += dt; const k = q.age / q.life;
    if (k >= 1) { q.S.remove(q.o); if (q.kind === 'dust' || q.kind === 'flash') q.o.material.dispose(); FX.list.splice(i, 1); continue }
    q.v.y -= q.g * dt; q.o.position.addScaledVector(q.v, dt);
    if (q.kind === 'spark') { const sp = q.v.length(); q.o.scale.set(0.012 + sp * 0.007, 0.012, 1); q.o.material.rotation = Math.atan2(q.v.y, q.v.x) }
    else if (q.kind === 'dust') { q.v.multiplyScalar(1 - dt * 2.2); q.o.scale.setScalar(q.o.scale.x + q.grow * dt); q.o.material.opacity = q.op * (1 - k) ** 1.5 }
    else if (q.kind === 'flash') q.o.material.opacity = 1 - k; else q.o.rotation.x += dt * 14 }
}
export function clearFX() { for (const q of FX.list) q.S.remove(q.o); FX.list.length = 0 }

// ---------- loose bodies: cans, bottle pieces, clay shards, plates off the star ----------
export class Body {
  constructor(o, v, w, r, o2 = {}) { this.o = o; this.v = v; this.w = w; this.r = r; this.rest = o2.rest ?? 0.35; this.floor = o2.floor ?? 0; this.lay = !!o2.lay; this.life = o2.life ?? 1e9; this.onHit = o2.onHit; this.asleep = false; this.age = 0 }
  step(dt) { this.age += dt; if (this.asleep) return; const v = this.v, p = this.o.position; v.y -= 9.8 * dt; p.addScaledVector(v, dt); const a = this.w.length(); if (a > 0.01) { _q.setFromAxisAngle(_v.copy(this.w).divideScalar(a), a * dt); this.o.quaternion.premultiply(_q) }
    if (p.y < this.floor + this.r && v.y < 0) { const hit = -v.y; p.y = this.floor + this.r; v.y = hit > 0.9 ? hit * this.rest : 0; v.x *= 0.72; v.z *= 0.72; this.w.multiplyScalar(0.6); if (hit > 0.8 && this.onHit) this.onHit(hit);
      if (hit < 0.9) { if (this.lay) { /* lie down on its side and roll to a stop */ _v.set(0, 1, 0).applyQuaternion(this.o.quaternion); const ax = new THREE.Vector3(_v.x, 0, _v.z); if (ax.lengthSq() < 1e-3) ax.set(1, 0, 0); ax.normalize(); _q.setFromUnitVectors(_v.normalize(), ax); const t = new THREE.Quaternion().slerp(_q, Math.min(1, dt * 14)); this.o.quaternion.premultiply(t) }
        v.x *= 1 - Math.min(1, dt * 3); v.z *= 1 - Math.min(1, dt * 3); this.w.multiplyScalar(1 - Math.min(1, dt * 6)); if (v.lengthSq() < 0.002 && this.age > 1.2) this.asleep = true } } }
}
/* cut a model's surface into real pieces (each triangle goes to its nearest seed), cached per model */
export function shatter(geo, n) { const g = geo.index ? geo.toNonIndexed() : geo; g.computeBoundingBox(); const b = g.boundingBox, P = g.attributes.position, U = g.attributes.uv, N = g.attributes.normal, seeds = Array.from({ length: n }, () => [rnd(b.min.x, b.max.x), rnd(b.min.y, b.max.y), rnd(b.min.z, b.max.z)]), bins = seeds.map(() => []);
  for (let i = 0; i < P.count; i += 3) { const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3; let k = 0, bd = 1e9; seeds.forEach((s, j) => { const d = (s[0] - x) ** 2 + (s[1] - y) ** 2 + (s[2] - z) ** 2; if (d < bd) { bd = d; k = j } }); bins[k].push(i, i + 1, i + 2) }
  return bins.filter(q => q.length).map(q => { const p = new Float32Array(q.length * 3), nn = new Float32Array(q.length * 3), uu = new Float32Array(q.length * 2), c = [0, 0, 0]; q.forEach(i => { c[0] += P.getX(i) / q.length; c[1] += P.getY(i) / q.length; c[2] += P.getZ(i) / q.length });
    q.forEach((i, j) => { p.set([P.getX(i) - c[0], P.getY(i) - c[1], P.getZ(i) - c[2]], j * 3); if (N) nn.set([N.getX(i), N.getY(i), N.getZ(i)], j * 3); if (U) uu.set([U.getX(i), U.getY(i)], j * 2) });
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); o.setAttribute('uv', new THREE.BufferAttribute(uu, 2)); return { g: o, c: new THREE.Vector3(...c) } }) }
