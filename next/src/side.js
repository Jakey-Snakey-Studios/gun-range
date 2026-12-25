// Side By Side (working name): two players on one range at the same time, each with a gun, a crosshair and a score. Player 1 is red, player 2 is blue.
// A round is shared: a target pays whoever put it down, a white plate or card costs whoever shot it, and the round goes to the higher score.
// This file keeps the scores and player 2's own copy of whatever the game has one of (aim, rounds in the gun, hands). main.js runs the rounds.
import { THREE, clamp } from './core.js';
import * as SK from 'three/addons/utils/SkeletonUtils.js';
import { bendArm, H, OFF } from './hold.js';
export const PAY = 100, FINE = 200, BONUS = 300;
export const SD = { on: false, up: 0, last: 0, pts: [0, 0], hf: 0, aim: { x: 0, y: 0, out: false, fresh: false, hold: false }, g: { mag: 0, rel: 0, cd: 0, q: 0, shots: 0, hits: 0, camKick: 0 }, vm: null };
/* player 2's turn at the controls: everything the game keeps one of is swapped for his, f runs as usual, and it is all swapped back */
const swap = (a, b, keys) => { for (const k of keys) { const v = a[k]; a[k] = b[k]; b[k] = v } }, HK = Object.keys(H), h2 = { ...H, gun: '' };
export function asTwo(G, AIM, VM, f) { const s = () => { swap(G, SD.g, Object.keys(SD.g)); swap(AIM, SD.aim, Object.keys(SD.aim)); swap(H, h2, HK); if (SD.vm) swap(VM, SD.vm, Object.keys(SD.vm)) }; s(); SD.up = 1; OFF.i = 1; try { return f() } finally { SD.up = 0; OFF.i = 0; s() } }
/* a second pair of hands with the same pistol: shared shapes and pictures, own bones, own arms (each pair bends behind its own wrist) */
export function secondHands(VM, isGun) { if (SD.vm || !VM.on) return; const hold = SK.clone(VM.hold), from = [], to = []; VM.hold.traverse(o => from.push(o)); hold.traverse(o => to.push(o)); const twin = o => to[from.indexOf(o)];
  hold.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; if (!isGun.test(o.material.name) && !(VM.neu || []).some(n => n === from[to.indexOf(o)] || n.getObjectById(from[to.indexOf(o)].id))) { const m = o.material.clone(); m.name = o.material.name; m.color.multiply(new THREE.Color(0xa9c4ea)); bendArm(m, 1); o.material = m } });
  const mx = new THREE.AnimationMixer(twin(VM.hands)), act = {}; for (const k in VM.act) { const a = act[k] = mx.clipAction(VM.act[k].getClip()); if (k !== 'idle') { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true } } if (act.idle) act.idle.play();
  mx.addEventListener('finished', e => { if (act.idle && e.action !== act.idle) { act.idle.reset().play(); act.idle.crossFadeFrom(e.action, 0.12, false) } }); mx.update(0);
  VM.S.add(hold); hold.visible = false; SD.vm = { hold, mx, act, kick: 0, heat: 0, old: VM.old && VM.old.map(twin), neu: VM.neu && VM.neu.map(twin), sp: { p: [0, 0], y: [0, 0], r: [0, 0], z: [0, 0] } } }
/* a fresh round */
export function sideRound(mag) { Object.assign(SD.g, { mag, rel: 0, cd: 0, q: 0, shots: 0, hits: 0, camKick: 0 }); SD.aim.fresh = SD.aim.hold = false; SD.pts = [0, 0]; SD.last = 0; SD.bad = 0; SD.hf = 0 }
/* targets that went down since the last frame. by is set by the shot that did it; anything knocked over by something else goes to the last man who hit */
export function tally(run) { for (const t of run.t) if (t.down && !t.sdPaid) { t.sdPaid = true; if (t.goal !== false) SD.pts[t.by ?? SD.last] += PAY } }
/* a white plate sets fail, a white card counts in bad. Neither ends the round here: it costs the man who shot it */
export function fines(run) { let n = 0; if (run.fail) { run.fail = null; n++ } if ((run.bad || 0) > SD.bad) { n += run.bad - SD.bad; SD.bad = run.bad } if (n) SD.pts[SD.last] = Math.max(0, SD.pts[SD.last] - FINE * n); return n }
/* what each player takes from a round, and who won it: 0, 1, or 2 for a tie */
export function settle(last) { const [a, b] = SD.pts, w = a === b ? 2 : a > b ? 0 : 1, k = last ? 2 : 1; return { w, got: SD.pts.map((p, i) => (p + (w === i ? BONUS : 0)) * k) } }
export const clampAim = (x, y) => [clamp(x, 0, innerWidth), clamp(y, 0, innerHeight)];
