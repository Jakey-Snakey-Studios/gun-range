// The scoped rifle for the Long Range: "Winchester Model 70" by martlab (CC BY 4.0). Five rounds, a bolt that is worked by itself after every shot,
// and a scope that is always up: a round picture, three times closer, that follows the aim. One trigger, nothing to switch.
import { THREE, R, clamp, lerp } from './core.js';
export const RF = { MAG: 5, RT: 2.5, CYCLE: 0.86, ZOOM: 3, RAD: 0.165 };
const ease = (t, a, b) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };
const AX = 0.063;   /* height of the bolt's own axis in the model */
export function buildRifle(V, g, clean, envGun) {
  const m = g.scene, h = V.rfHold = new THREE.Group(); m.traverse(o => { clean(o); envGun(o); if (o.isMesh) o.frustumCulled = false });
  const bolt = m.getObjectByName('bolt'), sleeve = m.getObjectByName('sleeve'), slide = V.rfSlide = new THREE.Group(), turn = V.rfTurn = new THREE.Group();
  slide.position.y = AX; m.add(slide); slide.add(turn); turn.add(bolt); bolt.position.y -= AX; slide.add(sleeve); sleeve.position.y -= AX;
  m.position.set(0, -0.075, -0.36); h.add(m); V.rfMz = new THREE.Vector3(0, AX - 0.075, -0.9); V.rfEj = new THREE.Vector3(0.02, AX - 0.06, -0.2); h.visible = false; V.S.add(h); V.rfT = 9;
  const v = (x, y) => new THREE.Vector2(x, y); V.rfCase = new THREE.LatheGeometry([v(0.0036, 0.0255), v(0.0043, 0.0255), v(0.0043, 0.0178), v(0.0058, 0.0138), v(0.006, -0.0222), v(0.0051, -0.0228), v(0.0051, -0.0238), v(0.006, -0.0243), v(0.006, -0.0255), v(0, -0.0255)], 18);
}
/* how far the handle is up and the bolt is back: after a shot, and held open while rounds go in */
function boltAt(V, rel) {
  const t = V.rfT; let up = ease(t, 0.2, 0.31) - ease(t, 0.62, 0.72), back = ease(t, 0.3, 0.42) - ease(t, 0.5, 0.62);
  if (rel > 0) { const r = RF.RT - rel; up = Math.max(up, ease(r, 0.05, 0.18) - ease(r, 2.24, 2.36)); back = Math.max(back, ease(r, 0.17, 0.32) - ease(r, 2.08, 2.24)) }
  return [up, back];
}
export function stepRifle(V, dt, rel, nx, ny) {
  if (!V.rfHold) return; const t0 = V.rfT; V.rfT += dt; const [up, back] = boltAt(V, rel); V.rfTurn.rotation.z = up * 1.12; V.rfSlide.position.z = back * 0.094;
  const w = rel > 0 ? ease(RF.RT - rel, 0, 0.3) - ease(RF.RT - rel, 2.2, 2.5) : 0, j = up * 0.012;
  V.rfHold.rotation.set(V.pit * 1.2 + V.sp.p[0] * 0.4 + w * 0.16, 0.07 + V.yaw * 1.4 + V.sp.y[0], -0.03 + V.sp.r[0] + w * 0.4 + j * 3, 'YXZ');
  V.rfHold.position.set(0.24 + nx * 0.018, -0.17 + ny * 0.012 - w * 0.02 - j * 0.4, -0.34 + V.sp.z[0] + back * 0.006);
  if (t0 < 0.4 && V.rfT >= 0.4) { const s = new THREE.Mesh(V.rfCase, V.shellM); s.position.copy(V.rfEj); s.rotation.x = Math.PI / 2; V.rfHold.localToWorld(s.position); V.S.add(s); V.shells.push({ o: s, v: new THREE.Vector3(0.55 + Math.random() * 0.25, 0.75 + Math.random() * 0.2, 0.12), t: 0 }) }
}

/* ---------- the scope ---------- */
const VERT = 'uniform vec2 uC, uS; varying vec2 vP; void main(){ vP = position.xy * 1.12; gl_Position = vec4(uC + position.xy * uS * 1.12, 0., 1.); }';
const FRAG = `uniform sampler2D tV; uniform float uPx, uA; uniform vec2 uK; varying vec2 vP;
float bar(float d, float w){ return 1. - smoothstep(w, w + uPx * 1.3, abs(d)); }
void main(){
  vec2 p = vP; float d = length(p); if (d > 1.1) discard;
  vec2 q = p * (1. - .045 * dot(p, p)) / .955; vec3 c = texture2D(tV, .5 + .5 * q).rgb;
  /* duplex lines: hair fine in the middle, heavy posts outside, small marks for holding over */
  float a = max(bar(p.x, uPx * .55), bar(p.y, uPx * .55)), o = max(bar(p.x, .011) * step(.5, abs(p.y)), bar(p.y, .011) * step(.5, abs(p.x)));
  float k = abs(p.x) > abs(p.y) ? p.x : p.y, s = abs(p.x) > abs(p.y) ? p.y : p.x, n = abs(k) / .1, f = abs(n - floor(n + .5)) * .1, t = (1. - smoothstep(uPx * .5, uPx * 1.7, f)) * step(abs(s), .022) * step(.5, n) * step(abs(k), .47);
  c = mix(c, vec3(.015), clamp(max(max(a, o), t), 0., 1.) * .94);
  /* the dark edge of the eyepiece, which slides across the picture when the rifle kicks */
  c *= 1. - smoothstep(.8, 1., length(p - uK)); c *= 1. - .3 * smoothstep(.35, .95, d);
  /* the tube around it */
  float r = clamp((d - .985) / .1, 0., 1.), hl = pow(max(0., dot(p / max(d, .001), normalize(vec2(-.5, .85)))), 5.);
  vec3 tube = vec3(.02) + vec3(.13, .135, .14) * hl * smoothstep(.15, .4, r) * (1. - smoothstep(.5, .85, r)) + .035 * smoothstep(.7, .95, r);
  c = mix(c, tube, smoothstep(.985 - uPx, .985 + uPx, d));
  gl_FragColor = vec4(c, uA * (1. - smoothstep(1.085 - uPx * 1.5, 1.085, d)));
}`;
export const SCOPE = { on: 0, rt: null, cam: new THREE.PerspectiveCamera(5, 1, 0.1, 900), S: null, U: null };
const D = new THREE.Vector3(), O = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), QT = new THREE.Quaternion(), OC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
function make() {
  const s = SCOPE; s.rt = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, samples: 4 }); s.rt.texture.colorSpace = THREE.SRGBColorSpace; s.rt.isXRRenderTarget = true;   /* the same tone curve and colours as the main picture */
  s.U = { tV: { value: s.rt.texture }, uC: { value: new THREE.Vector2() }, uS: { value: new THREE.Vector2() }, uK: { value: new THREE.Vector2() }, uPx: { value: 0.005 }, uA: { value: 0 } };
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: s.U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); q.frustumCulled = false; s.S = new THREE.Scene(); s.S.add(q);
}
/* draws what the scope sees. Call it before the main picture; show it with drawScope on top */
export function scopeView(scene, cam, V, aim, up, dt) {
  const s = SCOPE; s.on = lerp(s.on, up ? 1 : 0, 1 - Math.exp(-dt * (up ? 11 : 20))); if (!up && s.on < 0.02) { s.on = 0; return } if (!s.rt) make();
  const T = Math.tan(cam.fov * Math.PI / 360), r = RF.RAD * (0.86 + 0.14 * s.on), c = s.cam, x = aim.x / innerWidth * 2 - 1, y = 1 - aim.y / innerHeight * 2;
  c.fov = 2 * Math.atan(T * 2 * RF.RAD / RF.ZOOM) * 180 / Math.PI; c.near = cam.near; c.far = cam.far; c.updateProjectionMatrix();
  D.set(x * T * cam.aspect, y * T, -1); M.lookAt(O, D, UP); QT.setFromRotationMatrix(M); cam.updateMatrixWorld(); c.position.copy(cam.position); c.quaternion.copy(cam.quaternion).multiply(QT); c.rotateX(V.sp.p[0] * 0.085); c.rotateY(V.sp.y[0] * 0.06); c.rotateZ(V.sp.r[0] * 0.25);
  s.U.uC.value.set(x, y); s.U.uS.value.set(r * 2 / cam.aspect, r * 2); s.U.uPx.value = 1 / (r * R.domElement.height); s.U.uA.value = s.on; s.U.uK.value.set(V.sp.y[0] * 2.2, V.sp.p[0] * 3.4 - (1 - s.on) * 0.7);
  const sh = R.shadowMap.autoUpdate, was = R.getRenderTarget(); R.shadowMap.autoUpdate = false; R.setRenderTarget(s.rt); R.clear(); R.render(scene, c); R.setRenderTarget(was); R.shadowMap.autoUpdate = sh;
}
export function drawScope() { if (SCOPE.on > 0) R.render(SCOPE.S, OC) }
