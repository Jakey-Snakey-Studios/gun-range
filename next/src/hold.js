// How every gun moves in the hand: the grip slides with the cursor, the barrel always points at it, and a fast swing leans the gun over.
// One set of rules for all of them; only the size, the grip and the weight differ.
import { THREE, clamp } from './core.js';
/* rest: where the grip sits with the aim in the middle. grip: the same point inside the gun's own group. bore: how far the barrel is above it.
   sx, sy: how far the grip slides, as a share of half the screen at its depth. over, lift: a long gun crosses toward the middle for aims far right and comes up for low ones, or it would leave the screen. D: how far out the barrel's line meets the cursor's. fast, slow: how quickly it turns and slides */
export const HOLDS = {
  foam: { rest: [0.04, -0.235, -0.62], grip: [0, 0, 0], bore: 0.03, sx: 0.58, sy: 0.26, D: 1.5, fast: 24, slow: 13 },
  pistol: { rest: [0.03, -0.1, -0.4], grip: [0, 0, 0], bore: 0.03, sx: 0.5, sy: 0.26, D: 2.2, fast: 24, slow: 13 },
  shotgun: { rest: [0.17, -0.158, -0.22], grip: [0, -0.018, -0.1], bore: 0, sx: 0.4, sy: 0.16, over: 0.27, lift: 0.19, D: 3, fast: 20, slow: 11 },
  rifle: { rest: [0.24, -0.182, -0.44], grip: [0, -0.012, -0.1], bore: 0, sx: 0.4, sy: 0.16, over: 0.31, lift: 0.08, D: 4, fast: 18, slow: 10 } };
/* forearms: whatever lies behind the wrist, measured back along the barrel, bends down and out of the picture, so turning the gun can never swing an elbow or an empty sleeve into view */
const bend = () => ({ k: { value: 3 }, p: { value: new THREE.Vector3() }, f: { value: new THREE.Vector3(0, 0, -1) } }), BENDS = [bend(), bend()];
/* i: whose hands are being moved. x: how far each pair stands to the side when two players share the screen */
export const OFF = { i: 0, x: [0, 0] };
export function bendArm(m, who = 0) { const BEND = BENDS[who === 1 ? 1 : 0]; m.onBeforeCompile = s => { s.uniforms.uBk = BEND.k; s.uniforms.uBp = BEND.p; s.uniforms.uBf = BEND.f; s.vertexShader = 'uniform float uBk; uniform vec3 uBp, uBf;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n float bq = max(0., dot(uBp - mvPosition.xyz, uBf) - .09); mvPosition.y -= uBk * bq * bq; mvPosition.y = mix(mvPosition.y, min(mvPosition.y, mvPosition.z * .56 - .015), smoothstep(.03, .13, bq)); gl_Position = projectionMatrix * mvPosition;') }; m.customProgramCacheKey = () => 'bend' }
export const H = { gun: '', x: 0, y: 0, yaw: 0, pit: 0, roll: 0, vx: 0 }, O = new THREE.Vector3();
export function stepHold(V, gun, dt, nx, ny, t) {
  const c = HOLDS[gun], h = H, BEND = BENDS[OFF.i], T = Math.tan(V.cam.fov * Math.PI / 360), A = V.cam.aspect, z = c.rest[2], R = Math.max(0, nx), B = Math.max(0, -ny), tx = c.rest[0] + OFF.x[OFF.i] + nx * c.sx * (OFF.x[1] ? 0.62 : 1) * T * A * -z - (c.over || 0) * R * R, ty = c.rest[1] + ny * c.sy * T * -z + (c.lift || 0) * B * B * (1 - 0.75 * R);
  /* the point on the cursor's line, a little way out: aiming the barrel there makes it point at the cursor on screen, wherever the hand is */
  const aim = () => { const dx = nx * T * A * c.D - h.x, dy = ny * T * c.D - h.y - c.bore, dz = c.D + z; return [-Math.atan2(dx, dz), Math.atan2(dy, Math.hypot(dx, dz))] };
  if (h.gun !== gun) { h.gun = gun; h.x = tx; h.y = ty; [h.yaw, h.pit] = aim(); h.roll = h.vx = 0 }
  const slow = 1 - Math.exp(-dt * c.slow), fast = 1 - Math.exp(-dt * c.fast), x0 = h.x; h.x += (tx - h.x) * slow; h.y += (ty - h.y) * slow; if (dt > 0) h.vx += ((h.x - x0) / dt - h.vx) * slow;
  const [yaw, pit] = aim(); h.yaw += (yaw - h.yaw) * fast; h.pit += (pit - h.pit) * fast; h.roll += (clamp(-h.vx * 0.16, -0.3, 0.3) - nx * 0.05 - h.roll) * slow;
  BEND.k.value = 3 + 9 * Math.max(0, -h.pit); BEND.p.value.set(h.x, h.y, z); BEND.f.value.set(-Math.sin(h.yaw) * Math.cos(h.pit), Math.sin(h.pit), -Math.cos(h.yaw) * Math.cos(h.pit));
  h.sway = [Math.sin(t * 1.6) * 0.004, Math.sin(t * 1.1) * 0.004]; return h }
/* put a gun's group where the hold says, turning about the grip. The extras are recoil and reload moves */
export function pose(o, gun, x = 0, y = 0, r = 0, dy = 0, dz = 0) {
  const c = HOLDS[gun], h = H; o.rotation.set(h.pit + h.sway[0] + x, h.yaw + h.sway[1] + y, h.roll + r, 'YXZ'); O.set(...c.grip).applyEuler(o.rotation); o.position.set(h.x, h.y + dy, c.rest[2] + dz).sub(O) }
