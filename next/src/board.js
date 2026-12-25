// The ten best matches on this machine, with three initials. Same way of working as Steel Badge: letters go in by shooting or clicking them, with a controller, or by typing.
// The score is saved at once under the last initials used, so closing the sheet never loses it; Done only changes the name on it.
import { $, store } from './core.js';
const KEY = 'match.top'; let cur = 0, name = '', fresh = true, give = null;
const clean = l => (Array.isArray(l) ? l : []).filter(o => o && o.s > 0 && isFinite(o.s)).map(o => ({ n: String(o.n || '').replace(/[^A-Z]/g, '').slice(0, 3) || 'AAA', s: Math.floor(o.s), r: Math.max(0, Math.min(10, o.r | 0)), id: +o.id || 0 })).sort((a, b) => b.s - a.s).slice(0, 10);
const read = () => clean(store.get(KEY, [])), write = l => store.set(KEY, l), num = v => v.toLocaleString('en-CA'), ini = () => clean([{ n: store.get('ini', 'AAA'), s: 1 }])[0].n;
/* L: one entry a player, { s score, r rounds cleared, who }. Every score that makes the board is saved at once, then each player gets the initials sheet in turn. True when at least one did */
let line = [];
export function enterRuns(L) { let l = read(); const t = Date.now(), q = L.filter(o => o.s > 0).map((o, i) => ({ n: ini(), s: o.s, r: o.r, id: t + i, who: o.who || '' })); l = clean([...l, ...q]); line = q.filter(o => l.some(x => x.id === o.id)); if (!line.length) return false; write(l); return ask() }
/* the same sheet for something else that wants a name on it: f gets the initials */
export function askName(txt, f) { give = f; name = ini(); fresh = true; cur = 0; $('iniH').textContent = 'Sign Your Card'; $('iniP').textContent = txt; show(); $('ini').classList.add('on'); $('iniOk').focus({ preventScroll: true }) }
function ask() { const o = line.shift(); if (!o) return false; $('iniH').textContent = 'Top 10 Score'; name = ini(); fresh = true; cur = o.id; $('iniP').textContent = `${o.who ? o.who + ': ' : ''}Place ${read().findIndex(x => x.id === cur) + 1}, ${num(o.s)} Points`; show(); $('ini').classList.add('on'); $('iniOk').focus({ preventScroll: true }); return true }
function show() { for (let i = 0; i < 3; i++) $('iniL').children[i].textContent = name[i] || '\u2013' }
/* the first letter replaces the name that was there */
function letter(c) { if (fresh) name = ''; fresh = false; if (name.length < 3) name += c; show() }
function del() { fresh = false; name = name.slice(0, -1); show() }
/* Esc or Back on somebody else's sheet signs nothing. False when it was a Top 10 score, which done() keeps */
export function leave() { if (!give) return false; give = null; $('ini').classList.remove('on'); return true }
export function done() { if (give) { const f = give; give = null; if (name) store.set('ini', name); $('ini').classList.remove('on'); f(name || ini()); return } if (name) { const l = read(), o = l.find(o => o.id === cur); if (o) { o.n = name; write(l) } store.set('ini', name) } $('ini').classList.remove('on'); if (ask()) return; drawTop(cur); $('top').classList.add('on') }
export function drawTop(hl = 0) { const l = read(); $('topB').innerHTML = l.length ? l.map((o, i) => `<div class="hs${o.id && o.id === hl ? ' me' : ''}"><i>${i + 1}</i><b>${o.n}</b><span>${o.r} Of 10 Rounds</span><em>${num(o.s)}</em></div>`).join('') : '<p>No Matches Yet. Finish One To Set The First Score.</p>' }
$('iniG').innerHTML = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c => `<button class="btn" data-l="${c}">${c}</button>`).join('') + '<button class="btn w" data-l="del">Delete</button><button class="btn w go" id="iniOk" data-l="ok" data-first>Done</button>';
$('iniG').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; const c = b.dataset.l; c === 'del' ? del() : c === 'ok' ? done() : letter(c) });
addEventListener('keydown', e => { if (!$('ini').classList.contains('on') || e.ctrlKey || e.metaKey || e.altKey) return; if (/^[a-z]$/i.test(e.key)) letter(e.key.toUpperCase()); else if (e.key === 'Backspace') del(); else if (e.key === 'Enter' && e.isTrusted && !(document.activeElement && document.activeElement.dataset.l)) done(); else return; e.preventDefault(); e.stopPropagation() }, true);
