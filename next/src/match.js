// Match Mode: ten short rounds dealt from every range, three misses and you are out. This file holds the challenges, the deal and the scoring; main.js runs the rounds.
import { rnd, lerp, pick } from './core.js';
import { VIEW } from './plan.js';
import { SB } from './sandbox.js';
import { seeded, chance } from './season.js';
export const ROUNDS = 10, LIVES = 3, GOALS = [14000, 9500, 5500];
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(chance() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const step = (d, a, b) => Math.round(lerp(a, b, d)), sec = (d, a, b) => Math.round(lerp(a, b, d) * 2) / 2;
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
/*
 A challenge: { k, venue, gun, name, make(d) }. d runs from 0 (round one) to 1 (round ten).
 make returns { goal, build(V), time, mag, noRel, pass(run), extra(run), left(run) }:
   time   seconds on the clock. Leave it out when the range sets its own pace (clays, cards, quick draw)
   pass   is it a cleared round once the run says it is done? Left out: done is cleared
   extra  0 to 1, stands in for time left when there is no clock
   left   the big number on screen when there is no clock
 A run can set run.fail = 'why' to lose the round at once.
*/
export function CHALLENGES(K) {
  const { Run, rack, gong, popper, tree, star, can, bottle, rail, popups, draw, bullseye, clays, pinTable, runs, white, kit: T, lay, course } = K;
  const R = f => V => { const r = new Run(V); r.say = () => {}; f(r); return r }, hitsOf = r => r.pips().reduce((a, b) => a + b, 0);
  const BAY = { venue: 'bay', gun: 'pistol' };
  const cards = (d, at, n, bad, show) => ({ goal: `Hit ${n - 1} Of ${n} Tan Cards. A White Card Loses The Round`, fov: 29, look: [0, 1.15, -9], pass: r => hitsOf(r) >= n - 1, extra: r => r.score / (n * 10), left: r => `${hitsOf(r)} / ${n - 1}`, build: V => popups(new Run(V), { at, n, bad, show, dbl: d > 0.5 ? 0.4 : 0 }) });
  const foam = (id, name) => ({ k: id, venue: id, gun: 'foam', name, make: d => { const L = course(id).levels[d > 0.5 ? 1 : 0], need = Math.round(lerp(16000, 26000, d) / 1000) * 1000, time = 16; return { goal: `Score ${need.toLocaleString('en-CA')} With The Dart Blaster`, fov: L.fov, look: L.look, time, build: V => { const r = K.arcade(new Run(V), { ...L, boss: 0, time: time + 4, max: 26, show: [2.4, 4], gap: [0.1, 0.8], goals: [need], every: 5, pow: 5 }); r.isDone = () => r.score >= need; r.clockTxt = null; r.goalTxt = () => `${Math.round(r.score).toLocaleString('en-CA')} Of ${need.toLocaleString('en-CA')}`; return r } } } });
  return [
    { ...BAY, k: 'rush', name: 'Steel Rush', make: d => { const n = step(d, 4, 6), p = step(d, 2, 4); return { goal: `Drop All ${n + p} Plates And Poppers`, time: sec(d, 9, 9.5), fov: 30, look: [0, 1.15, -10], build: R(r => { rack(r, n, -10.6); [[-2.3, -9.4], [2.3, -9.4], [-3.4, -11], [3.4, -11]].slice(0, p).forEach(q => popper(r, ...q)) }) } } },
    { ...BAY, k: 'cans', name: 'Clear The Rail', make: d => { const n = step(d, 6, 9), g = chance() < 0.5; return { goal: `${NUM[n]} ${g ? 'Bottles' : 'Cans'}, One Rail`, time: sec(d, 8, 9), fov: 26, look: [0, 1.05, -7], build: R(r => { rail(r, 4, 1, -7); for (let i = 0; i < n; i++) (g ? bottle : can)(r, (i - (n - 1) / 2) * 3.6 / (n - 1), 1, -7, i, 1.42) }) } } },
    { ...BAY, k: 'six', name: 'Six For Six', make: d => ({ goal: 'Six Targets, Six Shots, No Reload', time: sec(d, 12, 9), mag: 6, noRel: true, fov: 29, look: [0, 1.25, -10], build: R(r => { const s = lerp(0.23, 0.18, d); [[-3.4, 1, -10.6], [-2, 1.6, -9.4], [-0.75, 1.05, -8.6], [0.75, 1.75, -10], [2.1, 1.1, -9], [3.4, 1.7, -10.6]].forEach(([x, y, z], i) => T.post(r, x, y + rnd(-0.15, 0.15), z, Math.round(s * 50) / 50, i % 2 ? T.red() : white())) }) }) },
    { ...BAY, k: 'one', name: 'One Bullet', make: d => ({ goal: 'One Shot In The Gun. Make It Count', time: sec(d, 6, 4), mag: 1, noRel: true, fov: 22, look: [0, 1.9, -20], build: R(r => { const x = rnd(-2.6, 2.6), q = Math.round(lerp(0.3, 0.2, d) * 50) / 50; gong(r, x - 0.9, x + 0.9, -20, x, q, 2.6) }) }) },
    { ...BAY, k: 'red', name: 'Only The Red', make: d => { const n = step(d, 4, 6), w = step(d, 3, 5); return { goal: `Shoot ${NUM[n]} Red Plates. A White One Loses The Round`, time: sec(d, 8, 7), fov: 29, look: [0, 1.3, -10], build: R(r => { const C = shuf([...Array(n).fill(1), ...Array(w).fill(0)]), m = n + w; C.forEach((red, i) => { const t = T.post(r, (i - (m - 1) / 2) * 7.4 / (m - 1), [1, 1.65, 1.25][i % 3], [-9, -10.4, -9.8][i % 3], 0.2, red ? T.red() : white()); if (!red) { t.goal = false; const h = t.hit; t.hit = q => { h(q); r.fail = 'White Plate' } } }) }) } } },
    { ...BAY, k: 'tree', name: 'Dueling Tree', make: d => ({ goal: 'Send All Six Paddles To The Right', time: sec(d, 9, 6.5), fov: 27, look: [0, 1.35, -8.2], build: R(r => tree(r, 0, -8.2)) }) },
    { ...BAY, k: 'star', name: 'Texas Star', make: d => ({ goal: 'Five Plates On A Spinning Star', time: sec(d, 13, 9.5), fov: 27, look: [0, 1.6, -9], build: R(r => star(r, 0, 1.72, -9)) }) },
    { ...BAY, k: 'cards', name: 'Hold Your Fire', make: d => cards(d, [[-3, -8.6], [-1.6, -10], [-0.3, -7.9], [1.1, -9.6], [2.7, -8.4]], step(d, 5, 7), step(d, 2, 3), lerp(1.8, 1.25, d)) },
    { ...BAY, k: 'draw', name: 'Quick Draw', make: d => { const lim = Math.round(lerp(0.95, 0.7, d) * 20) / 20; return { goal: `Three Turns, ${lim.toFixed(2)} Seconds Or Better On Average`, fov: 28, look: [0, 1.15, -8], pass: r => r.value() <= lim, extra: r => (lim - r.value()) / lim * 2, left: r => r.clock().toFixed(2), build: V => draw(new Run(V), { turns: 3, at: d < 0.4 ? [[0, -7]] : [[-1.9, -7.6], [0, -7.6], [1.9, -7.6]] }) } } },
    { ...BAY, k: 'pins', name: 'Bowling Pins', make: d => { const n = step(d, 4, 6); return { goal: `Shoot All ${NUM[n]} Pins Off The Table`, time: sec(d, 9, 8.5), fov: 25, look: [0, 0.95, -7.5], build: R(r => { pinTable(r, 0, -7.5, n) }) } } },
    { ...BAY, k: 'boar', name: 'On The Run', make: d => { const n = 5, need = step(d, 25, 35); return { goal: `Five Runners. Score ${need}, The Heart Pays 10`, fov: 30, look: [0, 1.05, -10], pass: r => r.score >= need, extra: r => (r.score - need) / (50 - need), left: r => `${r.score} / ${need}`, build: V => K.runner(V, { rails: [-10], runs: runs(n, lerp(2, 3, d), lerp(2.4, 3.6, d), ['pig', 'ram']) }) } } },
    { venue: 'lane', gun: 'pistol', match: true, k: 'bull', name: 'Bullseye', make: d => { const m = step(d, 7, 11), need = step(d, 38, 41); return { goal: `Five Shots At ${m} Metres, Score ${need} Or More`, fov: 21, look: [0, 1.75, -10], pass: r => r.score >= need, extra: r => (r.score - need) / (50 - need), left: r => `${r.score} / ${need}`, build: V => { const r = bullseye(new Run(V), { n: 5, d: m, time: 14 }); r.goalTxt = r.clockTxt; return r } } } },
    { venue: 'field', gun: 'shotgun', k: 'clays', name: 'Clay Birds', make: d => { const two = d > 0.45, seq = two ? shuf([['T-1', 'T1'], ['H', 'L'], ['T0', 'H'], ['L', 'T0']]).slice(0, 3) : shuf(['T0', 'T-1', 'T1', 'H', 'L']).slice(0, 4).map(x => [x]), n = seq.flat().length, need = two ? 4 : 3; return { goal: two ? 'Three Doubles. Break Four Of Six' : 'Break Three Of Four', fov: 38, look: [0, 4.3, -16], pass: r => r.score >= need, extra: r => (r.score - need) / (n - need), left: r => `${r.score} / ${need}`, build: V => clays(new Run(V), { seq, sp: 1 }) } } },
    { venue: 'hills', gun: 'rifle', k: 'long', name: 'Long Shot', make: d => { const n = step(d, 3, 5); return { goal: `${NUM[n]} Steels Up The Hillside, One Magazine`, time: sec(d, 15, 17), mag: 5, noRel: true, fov: VIEW.long.fov, look: VIEW.long.look, build: V => { SB.fresh(); const r = lay(V, 'long', n); r.isDone = null; return r } } } },
    { venue: 'quarry', gun: 'pistol', k: 'chain', name: 'Chain Reaction', make: d => ({ goal: 'Nine Cans, Five Shots. The Red Ones Go Bang', time: sec(d, 10, 7), mag: 5, noRel: true, fov: 28, look: [0, 1.25, -12], build: R(r => { const G = shuf([[-3.4, -10.4], [0, -11.6], [3.3, -10.2]]), L = []; for (const [x, z] of G) L.push([x, z, true], [x - 1, z - 0.7, false], [x + 1, z - 0.7, false]); T.drum(r, L); for (const [x, z, red] of L) T.jerry(r, x, T.DH, z, rnd(-0.4, 0.4), red) }) }) },
    { venue: 'desert', gun: 'pistol', k: 'herd', name: 'Steel Herd', make: d => { const a = step(d, 4, 5), b = step(d, 3, 5); return { goal: `Knock All ${a + b} Animals Off Their Rails`, time: sec(d, 9.5, 9), fov: 27, look: [0, 1.15, -12], build: R(r => { T.row(r, 'chicken', a, 0.76, 0.95, -9.2, 1.15, T.black(), { pitch: 1.3 }); T.row(r, 'pig', b, 1.15, 1.75, -14.4, 1.3, T.red(), { pitch: 1.1 }) }) } } },
    { venue: 'snow', gun: 'pistol', match: true, k: 'bank', name: 'Biathlon Bank', make: d => { const two = d > 0.45; return { goal: `Turn ${two ? 'Ten' : 'Five'} Black Discs White`, time: two ? 9.5 : 6, fov: 26, look: [0, 1.25, -11], build: R(r => { if (two) for (const s of [-1.45, 1.45]) T.bank5(r, s, 1.2, -10.5, 0.14); else T.bank5(r, 0, 1.2, -10.5, 0.14) }) } } },
    { venue: 'town', gun: 'pistol', k: 'gang', name: 'The Outlaw Gang', make: d => ({ ...course('town').levels[1], goal: 'Seven Outlaws And Two Gongs', time: sec(d, 11, 9) }) },
    { venue: 'house', gun: 'pistol', k: 'house', name: 'Clear The House', make: d => cards(d, [[-3.95, -10.2], [-1.1, -10.4], [0.95, -10.2], [4.4, -10.4], [-2.5, -14.2], [2.4, -14.2]], step(d, 5, 7), step(d, 2, 3), lerp(1.8, 1.3, d)) },
    { venue: 'night', gun: 'pistol', k: 'dark', name: 'Lights Out', make: d => ({ ...course('night').levels[2], goal: 'Ten Targets In The Dark. Your Shots Light The Way', time: sec(d, 14, 12) }) },
    foam('yard', 'Pumpkin Rush'), foam('hangar', 'Drone Rush'), foam('lagoon', 'Crab Rush')];
}
/* the deal: home range and away ranges take turns, so the only wait is on the way to a new place, and no challenge comes up twice.
   Four away places a match keep the graphics memory down; one is always a foam stage and one always a long gun */
export function deal(POOL, avoid = [], host = '') {
  const fresh = l => { const f = l.filter(c => !avoid.includes(c.k)); return f.length ? f : l }, home = shuf(POOL.filter(c => c.venue === 'bay')), away = POOL.filter(c => c.venue !== 'bay');
  if (!away.length) return shuf(home).slice(0, ROUNDS).map((c, i) => ({ ...c.make(i / ROUNDS), k: c.k, name: c.name, venue: c.venue, gun: c.gun, match: c.match, d: i / ROUNDS, last: i === ROUNDS - 1 }));
  /* host: a range that is always in the deal and also stages the last round */ const hc = away.find(c => c.k === host), one = f => hc && f(hc) ? hc : pick(fresh(away.filter(f))), A = [one(c => c.gun === 'foam'), one(c => c.gun === 'shotgun' || c.gun === 'rifle')], pi = shuf(fresh(away.filter(c => c.gun === 'pistol'))); if (hc && hc.gun === 'pistol') pi.unshift(...pi.splice(pi.indexOf(hc), 1)); A.push(...pi.slice(0, 2)); shuf(A);
  const H = home.sort((a, b) => avoid.includes(a.k) - avoid.includes(b.k)).slice(0, 6), out = []; shuf(H);
  /* round one is always an easy read */ const e = H.findIndex(c => ['rush', 'cans', 'tree'].includes(c.k)); if (e > 0) [H[0], H[e]] = [H[e], H[0]];
  for (let i = 0; i < ROUNDS; i++) { const ch = hc && i === ROUNDS - 1 ? hc : [2, 4, 6, 8].includes(i + 1) ? A.shift() : H.shift(), d = i / (ROUNDS - 1), q = ch.make(d); out.push({ ...q, k: ch.k, name: ch.name, venue: ch.venue, gun: ch.gun, match: ch.match, d, last: i === ROUNDS - 1 }) }
  return out }
/* the same number, the same ten rounds: the mix, how each one is laid out, and (through q.seed, used by main.js when it builds the round) where every target stands */
export function dealFrom(POOL, seed, host = '') { return seeded(seed, () => deal(POOL, [], host)).map((q, i) => ({ ...q, seed: seed * 16 + i + 1 })) }
/* a cleared round: 500, up to 500 for time left, 200 for not wasting a shot; times the streak; the last round counts double. A lost one still pays a little for what you hit */
export const multOf = streak => 1 + Math.min(4, streak) * 0.25;
export function scoreOf(q, run, ok, left, shots, hits, streak) {
  if (!ok) { const p = run.goalTxt || q.pass ? 0 : run.pips(); return p && p.length ? Math.round(150 * p.reduce((a, b) => a + b, 0) / p.length / 10) * 10 : 0 }
  const ex = Math.max(0, Math.min(1, q.pass ? q.extra(run) : left / q.time)), clean = q.gun !== 'foam' && shots <= hits; return Math.round((500 + 500 * ex + (clean ? 200 : 0)) * multOf(streak) * (q.last ? 2 : 1) / 10) * 10 }
