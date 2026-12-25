// Gun Test: five marks to shoot (middle, then the corners), then a shot off the screen. Shows where the gun really lands and which buttons the game hears.
import { $ } from './core.js';
const AT = [[50, 50], [9, 14], [91, 14], [91, 86], [9, 86]], NAME = ['Middle', 'Top Left', 'Top Right', 'Bottom Right', 'Bottom Left']; let n = 0, got = [], off = '';
const EDGE = 6, out = e => e.clientX <= EDGE || e.clientY <= EDGE || e.clientX >= innerWidth - 1 - EDGE || e.clientY >= innerHeight - 1 - EDGE;
const dir = (v, a, b) => Math.abs(v) < 0.5 ? '' : `${Math.abs(v).toFixed(0)} px ${v > 0 ? a : b}`, both = (x, y) => [dir(x, 'Right', 'Left'), dir(y, 'Low', 'High')].filter(Boolean).join(', ') || 'Dead On';
const heard = t => { $('calHear').textContent = 'Last Input: ' + t };
function draw() {
  $('calT').querySelectorAll('.ct').forEach((e, i) => { e.classList.toggle('now', i === n); e.classList.toggle('done', i < n) });
  if (n < 5) { $('calH').textContent = `Shoot The ${NAME[n]} Mark`; $('calP').textContent = 'Aim With The Gun\u2019s Own Sights, One Shot Each'; return }
  if (n === 5) { $('calH').textContent = 'Now Shoot Off The Screen'; $('calP').textContent = 'Or Pull The Reload Button. This Is How You Reload'; return }
  const m = got.reduce((a, g) => [a[0] + g[0] / 5, a[1] + g[1] / 5], [0, 0]), far = Math.max(...got.map(g => Math.hypot(...g))), spread = Math.max(...got.map(g => Math.hypot(g[0] - m[0], g[1] - m[1]))), u = innerHeight / 1080;
  $('calH').textContent = far < 25 * u ? 'The Gun Is Lined Up' : spread < 25 * u ? 'The Gun Is Off By The Same Amount Everywhere' : 'The Gun Is Off, And Not Evenly';
  $('calP').textContent = `On Average ${both(...m)}. ` + (far < 25 * u ? '' : 'Run The Calibration In The Gun\u2019s Own Software. ') + off }
export function openCal() { n = 0; got = []; off = ''; $('calT').querySelectorAll('.cm').forEach(e => e.remove()); $('calT').querySelectorAll('.ct small').forEach(e => { e.textContent = '' }); $('calHear').textContent = 'Last Input: None Yet'; $('cal').classList.add('on'); draw() }
$('calT').innerHTML = AT.map(([x, y]) => `<div class="ct" style="left:${x}%;top:${y}%"><svg viewBox="-50 -50 100 100"><circle r="46"/><circle r="30"/><circle r="14" class="b"/><path d="M-50 0h100M0-50v100"/></svg><small></small></div>`).join('');
const live = () => $('cal').classList.contains('on');
addEventListener('pointerdown', e => { if (!live() || (e.target.closest && e.target.closest('button'))) return; const edge = out(e); heard(edge ? 'Shot Off The Screen' : ['Trigger', 'Middle Button', 'Reload Button (Right Click)'][e.button] || 'Button ' + (e.button + 1));
  if (n < 5 && e.button === 0 && !edge) { const el = $('calT').children[n], r = el.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; got.push([dx, dy]); el.querySelector('small').textContent = both(dx, dy); const m = document.createElement('i'); m.className = 'cm'; m.style.left = e.clientX + 'px'; m.style.top = e.clientY + 'px'; $('calT').appendChild(m); n++; draw() }
  else if (n === 5 && (edge || e.button === 2)) { off = edge ? 'Off-Screen Reload Works.' : 'The Reload Button Works.'; n = 6; draw() } }, true);
addEventListener('keydown', e => { if (live() && !e.repeat && e.key !== 'Escape') heard('Key ' + (e.key === ' ' ? 'Space' : e.key.length === 1 ? e.key.toUpperCase() : e.key)) }, true);
let was = []; setInterval(() => { if (!live()) return; const p = window.JSSPAD && JSSPAD.pad(); if (!p) return; const b = p.buttons.map(q => q.pressed); b.forEach((v, i) => { if (v && !was[i]) heard('Controller Button ' + (i + 1)) }); was = b }, 40);
$('calAgain').onclick = openCal;
