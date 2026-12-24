// Gun Range sound: recorded sounds only (built by tools/audio/build_sfx.py). Every shot is a close take plus a separate far take of the same kind of gun,
// hits arrive after the bullet's flight and the sound's trip back, and everything is placed in a space made from a real recorded gunshot decay.
import { R3 } from './sfx-list.js';
const OLD = ['rack', 'click', 'beep', 'rico1', 'rico2', 'rico3'];
export const AU = { ctx: null, buf: {}, vol: 1, venue: 'bay', on: 0, need: OLD.length + R3.length };
const FAM = {}; for (const n of [...OLD, ...R3]) { const f = n.replace(/\d+$/, ''); (FAM[f] = FAM[f] || []).push(n) }
const lastOf = {};
/* round robin without repeats: the same take never plays twice in a row */
function take(f) { const l = FAM[f]; if (!l) return f; if (l.length === 1) return l[0]; let n; do n = l[Math.random() * l.length | 0]; while (n === lastOf[f]); lastOf[f] = n; return n }
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const IRS = { lane: 'ir_in' }, IR = () => IRS[AU.venue] || 'ir_out', AMB = { bay: ['amb_field', 0.2], field: ['amb_field', 0.24], lane: ['amb_hall', 0.17], yard: ['amb_toy', 0.3], hangar: ['amb_toy', 0.36], lagoon: ['amb_toy', 0.36], desert: ['amb_desert', 0.3], hills: ['amb_desert', 0.34], quarry: ['amb_quarry', 0.24], snow: ['amb_snow', 0.4], town: ['amb_quarry', 0.2], house: ['amb_quarry', 0.2], night: ['amb_night', 0.45] };
/* what comes back off the land after a shot: seconds, loudness, dullness. Rock walls answer twice, a street slaps, snow swallows it */
const ECHO = { quarry: [[0.34, 0.36, 2600], [0.82, 0.22, 1500], [1.5, 0.12, 900]], desert: [[0.72, 0.17, 1200]], hills: [[0.62, 0.2, 1300], [1.15, 0.1, 900]], town: [[0.13, 0.26, 3400], [0.27, 0.13, 2200]], night: [[0.5, 0.15, 1200]] }, DRY = { snow: 0.42 };
function node(gain, to) { const g = AU.ctx.createGain(); g.gain.value = gain; g.connect(to); return g }
export function audioInit(vol) {
  const C = window.AudioContext || window.webkitAudioContext; if (!C || AU.ctx) return; const c = AU.ctx = new C(); AU.vol = vol;
  AU.master = node(vol, c.destination);
  /* a fast limiter keeps a shot, its tail and a gong from clipping when they stack */
  const lim = c.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 4; lim.ratio.value = 16; lim.attack.value = 0.001; lim.release.value = 0.07; lim.connect(AU.master); AU.lim = lim;
  AU.shots = node(0.95, lim); AU.hits = node(1, lim); AU.ui = node(1, lim); AU.amb = node(1, lim); AU.rev = {};
  const load = (n, u) => fetch(u).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(d => { AU.buf[n] = d; AU.on++; if (n.startsWith('ir_')) { const v = c.createConvolver(); v.buffer = d; const g = node(1, lim); v.connect(g); AU.rev[n] = v } if (n.startsWith('amb')) ambience() }).catch(e => { AU.bad = (AU.bad || []).concat(n); console.warn('sound', n, e) });
  AU.ready = Promise.all([...OLD.map(n => load(n, 'sfx/' + n + '.mp3')), ...R3.map(n => load(n, 'sfx/r3/' + n + '.mp3'))]);
}
export function unlock() { if (AU.ctx && AU.ctx.state !== 'running' && !document.hidden) AU.ctx.resume().catch(() => {}) }
for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'keydown', 'touchend']) addEventListener(ev, unlock, true);
document.addEventListener('visibilitychange', () => { if (!AU.ctx) return; document.hidden ? AU.ctx.suspend() : AU.ctx.resume().catch(() => {}) });
export function setVol(v) { AU.vol = v; if (AU.master) AU.master.gain.value = v }
export function play(f, o = {}) {
  const c = AU.ctx, n = take(f), b = AU.buf[n]; if (!c || !b || c.state !== 'running') return null;
  const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = (o.rate || 1) * (o.vary === 0 ? 1 : rnd(0.975, 1.025)); let e = s;
  if (o.lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.lp; q.Q.value = 0.3; e.connect(q); e = q }
  const g = c.createGain(); g.gain.value = o.vol ?? 1; e.connect(g); e = g;
  if (o.pan) { const p = c.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); e.connect(p); e = p }
  e.connect(o.bus || AU.hits); const rv = AU.rev[IR()]; if (o.send && rv) { const x = c.createGain(); x.gain.value = o.send; e.connect(x); x.connect(rv) }
  if (o.loop) s.loop = true; s.start(c.currentTime + (o.delay || 0)); if (o.stop) s.stop(c.currentTime + (o.delay || 0) + o.stop); s.g = g; return s;
}
/* the ears: after a shot the birds and the air drop away and come back over about a second, which is what makes the shot feel loud */
function duck(d, t) { const c = AU.ctx; if (!c) return; const g = AU.amb.gain, n = c.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(Math.min(g.value, d), n); g.setTargetAtTime(1, n + 0.15, t) }
export function gunshot(gun) {
  if (gun === 'foam') { play('foam', { bus: AU.shots, vol: 0.42, pan: 0.1, send: 0.05 }); return }
  const inside = AU.venue === 'lane'; duck(0.12, inside ? 0.5 : 0.7);
  if (gun === 'shotgun') { play('sg', { bus: AU.shots, vol: 1, vary: 1 }); play('sgfar', { bus: AU.shots, vol: 0.7, delay: 0.03 }) }
  else if (gun === 'rifle') { play('rifle', { bus: AU.shots, vol: 1 }); play('riflefar', { bus: AU.shots, vol: 0.75, delay: 0.035 }) }
  else if (inside) { play('indoor', { bus: AU.shots, vol: 0.9 }) }
  else { play('shot', { bus: AU.shots, vol: 0.9 }); play('shotfar', { bus: AU.shots, vol: 0.6 * (DRY[AU.venue] ?? 1), delay: 0.028 }) }
  for (const [d, v, lp] of ECHO[AU.venue] || []) play(gun === 'shotgun' ? 'sgfar' : gun === 'rifle' ? 'riflefar' : 'shotfar', { bus: AU.shots, vol: v * (gun === 'rifle' ? 1.35 : 1), delay: d, lp, pan: rnd(-0.6, 0.6) });
  /* the push in the chest under the crack, and the slide slamming back and shut */
  play('thump', { bus: AU.shots, vol: gun === 'pistol' ? 0.42 : 0.6 }); if (gun === 'rifle') { play('boltup', { vol: 0.5, delay: 0.27, pan: 0.12, send: 0.05 }); play('boltdn', { vol: 0.55, delay: 0.55, pan: 0.1, send: 0.05 }) } else if (gun !== 'shotgun') play('slide', { vol: 0.26, delay: 0.034, pan: 0.08 });
  /* the empty case lands on the slab: one knock, then a smaller bounce */
  const d = rnd(0.42, 0.58) + (gun === 'rifle' ? 0.4 : 0), r = gun === 'shotgun' ? 0.62 : gun === 'rifle' ? 0.8 : 1; play('brass', { vol: 0.2, delay: d, pan: 0.45, rate: r, send: 0.1 }); if (Math.random() < 0.7) play('brass', { vol: 0.09, delay: d + rnd(0.11, 0.17), pan: 0.55, rate: r * 1.12 });
}
/* a sound out on the range: distance sets when it arrives, how dull it is and how much of the place comes back with it */
export function at(f, p, cam, o = {}) {
  const d = p.distanceTo(cam.position), v = p.clone().project(cam); const flight = o.shot === false ? 0 : d / 360;
  return play(f, { ...o, delay: d / 343 + flight + (o.delay || 0), pan: clamp(v.x * 0.75, -0.9, 0.9), lp: clamp(21000 - d * 420, 5000, 20000), vol: (o.vol ?? 1) * clamp(1.12 - d * 0.012, 0.55, 1.1), send: (o.send ?? 0.25) * 0.45 + d * 0.003 });
}
export function reloadSound(gun, T) {
  if (gun === 'shotgun') { for (let i = 0; i < 4; i++) play('shellin', { vol: 0.42, delay: 0.12 + i * (T - 0.45) / 4, pan: 0.15, send: 0.05 }); play('pump', { vol: 0.6, delay: T - 0.42, pan: 0.1, send: 0.08 }); return }
  if (gun === 'rifle') { play('boltup', { vol: 0.5, delay: 0.1, pan: 0.12, send: 0.05 }); for (let i = 0; i < 5; i++) play('shellin', { vol: 0.4, delay: 0.42 + i * 0.32, pan: 0.12, rate: 1.12, send: 0.05 }); play('boltdn', { vol: 0.55, delay: 2.12, pan: 0.1, send: 0.05 }); return }
  play('magout', { vol: 0.5, delay: 0.1, pan: 0.15, send: 0.05 }); play('magin', { vol: 0.75, delay: T * 0.56, pan: 0.1, send: 0.06 }); play('rack', { vol: 0.62, delay: T * 0.8, pan: 0.12, send: 0.06 });
}
/* the place itself: birds and wind outside, air handling inside, and other shooters on the far lanes */
let ambSrc = null, ambName = '';
export function ambience() { const [n, v] = AMB[AU.venue]; if (!AU.ctx || !AU.buf[n] || ambName === n) return; if (ambSrc) { const o = ambSrc, t = AU.ctx.currentTime; o.g.gain.setTargetAtTime(0, t, 0.4); o.stop(t + 2) }
  const c = AU.ctx, s = c.createBufferSource(); s.buffer = AU.buf[n]; s.loop = true; s.g = node(0, AU.amb); s.connect(s.g); s.g.gain.setTargetAtTime(v, c.currentTime, 0.5); s.start(0, Math.random() * s.buffer.duration * 0.8); ambSrc = s; ambName = n }
let hum = null; export function setVenue(v) { AU.venue = v; ambience(); if (hum) { hum.stop(); hum = null } }
/* the generator and the lamps at the night range */
export function humOn(on) { if (on && !hum) hum = play('amb_hum', { bus: AU.amb, vol: 0.12, loop: true, vary: 0 }); if (!on && hum) { hum.stop(); hum = null } }
let far = 4, burst = 0; AU.onFar = null;
export function stepFar(dt, quiet) {
  if (quiet || 'yard hangar lagoon'.includes(AU.venue) || !AU.ctx || AU.ctx.state !== 'running') return; if ((far -= dt) > 0) return;
  const inside = AU.venue === 'lane', pan = rnd(-0.8, 0.8); if (burst <= 0) burst = 1 + (Math.random() * 4 | 0); burst--;
  play(inside ? 'booth' : 'lane', { bus: AU.amb, vol: inside ? rnd(0.16, 0.26) : rnd(0.1, 0.2), pan, rate: rnd(0.94, 1.06) }); if (AU.onFar) AU.onFar(pan);
  far = burst > 0 ? rnd(0.5, 1.6) : rnd(5, 13);
}
