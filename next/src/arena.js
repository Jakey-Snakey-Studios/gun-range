// The foam blaster's toys: the blaster and its colours, darts, bats and bees that melt, and the labels. The places they are used in are in arcade.js.
import * as SK from 'three/addons/utils/SkeletonUtils.js';
import { THREE, glb, img } from './core.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), COL = { pur: 0x5a24e0, pink: 0xff2d86, cyan: 0x12b9ff, yel: 0xffc414, lime: 0x8fe01c, or: 0xff6410, ink: 0x1a0f3d };
const T = {};   /* loaded toys */
const plastic = (c, o = {}) => new THREE.MeshStandardMaterial({ defines: { STANDARD: '', JSS_RAW: '' }, color: c, roughness: 0.32, metalness: 0, envMapIntensity: 1, ...o });

export async function loadToys() { T.sk = Object.fromEntries(['rapid', 'spread'].map(k => { const t = img('assets/toys/blaster_' + k + '.webp'); t.flipY = false; return [k, t] })); await Promise.all([['m_Bat', 'Bat'], ['m_Bee', 'Bee'], ['blaster', 'blaster']].map(async ([f, k]) => { T[k] = await glb('assets/toys/' + f + '.glb') })) }

// ---------- monsters ----------
/* melting: noise eats the body away with a bright edge while it sinks */
function meltMat(src) { const m = plastic(0xffffff, { map: src.map, roughness: 0.5, emissive: 0x000000 }); m.userData.u = { uD: { value: 0 } }; m.onBeforeCompile = s => { s.uniforms.uD = m.userData.u.uD; s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vO = position;');
  s.fragmentShader = 'uniform float uD; varying vec3 vO; float hq(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); } float nq(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hq(i), hq(i + vec3(1,0,0)), f.x), mix(hq(i + vec3(0,1,0)), hq(i + vec3(1,1,0)), f.x), f.y), mix(mix(hq(i + vec3(0,0,1)), hq(i + vec3(1,0,1)), f.x), mix(hq(i + vec3(0,1,1)), hq(i + vec3(1,1,1)), f.x), f.y), f.z); }\n' + s.fragmentShader
    .replace('#include <map_fragment>', '#include <map_fragment>\n float dn = nq(vO * MELTK) * 0.7 + nq(vO * MELTK * 2.7) * 0.3; if (uD > 0.0 && dn < uD) discard; { float l0 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = clamp(mix(vec3(l0), diffuseColor.rgb, 1.5), 0.0, 1.0); diffuseColor.rgb = pow(diffuseColor.rgb, vec3(0.72)) * 1.12; }'.replaceAll('MELTK', '4.5'))
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.55, 0.5, 0.75) * pow(1.0 - max(0.0, dot(normal, normalize(vViewPosition))), 3.0) * 0.6;\n if (uD > 0.0) totalEmissiveRadiance += vec3(0.75, 1.0, 0.2) * smoothstep(0.07, 0.0, dn - uD) * 1.3;') }; m.customProgramCacheKey = () => 'melt'; return m }
function monster(kind, h = 1.12) {
  const g = T[kind]; if (!g) return null; const o = SK.clone(g.scene), grp = new THREE.Group(), body = new THREE.Group(); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), s = b.getSize(V3()), c = b.getCenter(V3()), k = h / s.y; o.position.set(o.position.x - c.x, o.position.y - b.min.y, o.position.z - c.z); body.scale.setScalar(k); body.add(o); grp.add(body); let mt = null;
  o.traverse(m => { if (m.isMesh) { mt = mt || meltMat(m.material); m.material = mt; m.castShadow = m.receiveShadow = true; m.frustumCulled = false } });
  const mx = new THREE.AnimationMixer(o), act = {}; for (const a of g.animations) { const n = a.name.replace(/\W?\d+$/, ''); if (!act[n]) act[n] = mx.clipAction(a) } for (const n of ['Death', 'HitRecieve']) if (act[n]) { act[n].setLoop(THREE.LoopOnce); act[n].clampWhenFinished = true }
  const M = { grp, body, mx, act, k, h, mt, kind, cast(v) { if (this.cv !== v) { this.cv = v; o.traverse(m => { if (m.isMesh) m.castShadow = v }) } }, cur: null, free: true, play(n, f = 0.1, sp = 1) { const a = act[n] || act.Dance || act.Flying || act.Idle; if (!a) return; if (this.cur === a && n !== 'HitRecieve') return; a.reset().setEffectiveTimeScale(sp).play(); if (this.cur && this.cur !== a) a.crossFadeFrom(this.cur, f, false); this.cur = a } }; grp.visible = false; return M;
}

// ---------- foam darts: one draw call, real flight, then they bounce and lie where they fall ----------
let dartG = null, dartM = null;
function dartGeo() { if (dartG) return dartG; const parts = [[new THREE.CylinderGeometry(0.021, 0.021, 0.105, 12), COL.lime, 0], [new THREE.SphereGeometry(0.0245, 12, 8), COL.pink, 0.056]], P = [], N = [], C = [], c = new THREE.Color(); for (const [g0, col, y] of parts) { const g = g0.toNonIndexed(); g.translate(0, y, 0); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); c.set(col); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b) } dartG = new THREE.BufferGeometry(); dartG.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); dartG.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); dartG.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); dartM = plastic(0xffffff, { vertexColors: true, roughness: 0.75 }); return dartG }
const bubM = () => T.bubM || (T.bubM = new THREE.MeshStandardMaterial({ color: 0xbfeaff, roughness: 0.05, transparent: true, opacity: 0.16, envMapIntensity: 2.4, depthWrite: false }));
function label(txt, col) { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.font = '92px "Saira Stencil"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#1a0f3d'; g.lineWidth = 26; g.strokeText(txt, 256, 68); g.fillStyle = col; g.fillText(txt, 256, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false })); s.scale.set(1.5, 0.375, 1); s.renderOrder = 5; return s }

/* the floating blaster wears the colour it gives you */
function powGun(k) { const o = T.blaster.scene.clone(); o.traverse(m => { if (m.isMesh) { m.material = T['pg' + k] || (T['pg' + k] = Object.assign(m.material.clone(), { map: T.sk[k] })) } }); return o }
export { T, monster, dartGeo, plastic, label, bubM, powGun }; export const dartMat = () => { dartGeo(); return dartM };
export function toyGuns() { return T.blaster && { scene: T.blaster.scene.clone(), rapid: T.sk.rapid, spread: T.sk.spread } }
