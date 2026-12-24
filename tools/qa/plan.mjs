// Sandbox layouts on their own, no drawing: every range type at 6, 10 and 20 targets, many seeds. node tools/qa/plan.mjs [seeds]
import { plan, legsOver, VIEW, SIZES } from '../../next/src/plan.js';
const N = +process.argv[2] || 400; let bad = 0;
for (const t of Object.keys(VIEW)) for (const n of SIZES) { const t0 = performance.now(); let miss = 0, worst = 0, cover = 0, legs = 0; const kinds = {}; const sides = [];
  for (let s = 1; s <= N; s++) { const a = performance.now(), L = plan(t, n, s * 131); worst = Math.max(worst, performance.now() - a); if (!L || L.reduce((q, p) => q + p.c, 0) !== n) { miss++; continue } if (JSON.stringify(plan(t, n, s * 131)) !== JSON.stringify(L)) miss++;
    legs += legsOver(L); for (const p of L) kinds[p.t] = (kinds[p.t] || 0) + p.c; const u = L.map(p => p.b.u0); sides.push(Math.max(...u) - Math.min(...u)); for (const p of L) for (const q of L) if (p !== q && p.b.u0 < q.b.u1 && p.b.u1 > q.b.u0 && p.b.v0 < q.b.v1 && p.b.v1 > q.b.v0) cover++ }
  if (miss || cover) bad++; console.log(miss || cover ? 'FAIL' : 'ok  ', t, n, 'targets, missed', miss, 'covered', cover, 'legs across', legs, 'worst', worst.toFixed(1) + ' ms', 'spread', (sides.reduce((a, b) => a + b, 0) / sides.length / (Math.tan(VIEW[t].fov * Math.PI / 360) * 32 / 9)).toFixed(2), JSON.stringify(kinds)) }
console.log(bad ? bad + ' failed' : 'all ok');
