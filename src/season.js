// The Daily Match and The Season (working names): matches dealt from a number, so the same number always gives the same ten rounds, and the saved cards that go with them.
// No drawing and no page in here: tools/qa/season.mjs checks it on its own.
import { rng } from './plan.js';
export const DAYS = 6, COUNT = 4;
/* the game's own dice. three.js rolls Math.random for its hidden names, so a dealt match uses this one instead and is not thrown off by what was built before.
   Everything the dice decide inside f comes from the number; f must run straight through, with no waiting in it. outside() is for things made once and kept */
let dice = Math.random; export const chance = () => dice();
export function seeded(n, f) { const was = dice; dice = rng(n); try { return f() } finally { dice = was } }
export function outside(f) { const was = dice; dice = Math.random; try { return f() } finally { dice = was } }
/* choices made while a round is played. Each kind of choice (k) has its own row of dice, so how fast you shoot cannot change what the others roll. No number: plain chance */
export function rolls(n) { const R = {}; return (k, f) => { if (!n) return f(); const was = dice; dice = R[k] || (R[k] = rng([...k].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1000003, n % 1000003))); try { return f() } finally { dice = was } } }
const two = v => String(v).padStart(2, '0'), MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const dayKey = (d = new Date()) => +`${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`;
export const dayName = k => `${MON[(k / 100 | 0) % 100 - 1]} ${k % 100}`;
export const dailySeed = k => k, seasonSeed = (n, day) => 500000 + n * 10 + day;
/* who hosts each day: the challenge, the range as a player knows it, and what comes home from it. Two seasons in a row visit all twelve */
export const HOSTS = [['bull', 'Bullseye'], ['clays', 'Clay Pigeons'], ['long', 'Long Range'], ['chain', 'The Quarry'], ['herd', 'Desert Silhouettes'], ['bank', 'Snow Biathlon'], ['gang', 'Cowboy Town'], ['house', 'Shoot House'], ['dark', 'Night Range'], ['yard', 'Pumpkin Hill'], ['hangar', 'Launch Bay'], ['lagoon', 'Crab Cove']];
export function hostsOf(n) { const R = rng(9000 + Math.ceil(n / 2)), a = HOSTS.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return n % 2 ? a.slice(0, DAYS) : a.slice(DAYS) }
/* ---------- saved cards. Anything odd in the save is dropped, never trusted ---------- */
const int = (v, hi = 1e7) => Number.isFinite(v) ? Math.max(0, Math.min(hi, Math.floor(v))) : 0, runOf = r => Array.isArray(r) ? r.slice(0, 10).map(v => int(v)) : [];
const cardOf = o => o && typeof o === 'object' && Number.isFinite(o.s) ? { s: int(o.s), r: int(o.r, 10), full: !!o.full, run: runOf(o.run) } : null;
export function readSeason(o) { o = o && typeof o === 'object' ? o : {}; const D = Array.isArray(o.days) ? o.days : []; return { n: Math.max(1, int(o.n, 9999)), days: Array.from({ length: DAYS }, (_, i) => cardOf(D[i])), home: (Array.isArray(o.home) ? o.home : []).filter(k => HOSTS.some(h => h[0] === k)), past: (Array.isArray(o.past) ? o.past : []).filter(p => p && Number.isFinite(p.s)).map(p => ({ n: int(p.n, 9999), i: String(p.i || '').replace(/[^A-Z]/g, '').slice(0, 3) || 'AAA', s: int(p.s) })).slice(-20) } }
export const totalOf = S => S.days.map(d => d ? d.s : 0).sort((a, b) => b - a).slice(0, COUNT).reduce((a, b) => a + b, 0);
/* a day is shot once all ten rounds were played; a match lost early keeps its score but leaves the day open */
export const shotDays = S => S.days.filter(d => d && d.full).length, seasonDone = S => shotDays(S) === DAYS;
/* m: { s score, r rounds cleared, full all ten played, run the score after each round }. The best score stays, and the last card is what you race next time */
export function addDay(S, day, m) { const o = S.days[day], had = !!(o && o.full), was = seasonDone(S); S.days[day] = { s: Math.max(m.s, o ? o.s : 0), r: !o || m.s > o.s ? m.r : o.r, full: had || m.full, run: runOf(m.run) }; const k = hostsOf(S.n)[day][0], prize = m.full && !S.home.includes(k); if (prize) S.home.push(k); return { better: !o || m.s > o.s, prize: prize ? k : '', done: !was && seasonDone(S) } }
export function nextSeason(S, ini) { S.past.push({ n: S.n, i: ini, s: totalOf(S) }); S.past = S.past.slice(-20); S.n++; S.days = Array(DAYS).fill(null); return S }
/* the daily: the first try is the one that counts, and it is written down round by round, so walking out keeps what was scored so far. log: the last week, newest first */
export function readDaily(o) { return (Array.isArray(o) ? o : []).filter(c => c && c.d > 20000000 && c.d < 99999999 && cardOf(c)).map(c => ({ d: c.d, ...cardOf(c) })).sort((a, b) => b.d - a.d).slice(0, 7) }
export function putDaily(L, d, m) { const c = { d, s: int(m.s), r: int(m.r, 10), full: !!m.full, run: runOf(m.run) }; /* the card being shot always stays, even when the clock was set back behind the others */ return [c, ...readDaily(L.filter(x => x.d !== d)).slice(0, 6)].sort((a, b) => b.d - a.d) }
