// Sandbox layouts. A plan is worked out from a number (the seed), so the same seed always gives the same range: Reset uses it again, Randomize picks a new one.
// No drawing in here: tools/qa/plan.mjs checks thousands of these on their own.
export const SIZES = [6, 10, 20];
export const rng = s => { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } };
/* the long range climbs a hillside, so targets far away stand above the near ones */
export const rise = z => 13 * Math.pow(Math.max(0, (-z - 26) / 70), 1.25);
const EYE = [0, 1.6, 0.15], AS = 16 / 9;
export const VIEW = {
  plink: { fov: 30, look: [0, 1.2, -8], z: [-5.8, -11] }, steel: { fov: 31, look: [0, 1.35, -10], z: [-7.6, -23] }, paper: { fov: 28, look: [0, 1.35, -10], z: [-5.6, -21] },
  long: { fov: 15, look: [0, 5.1, -60], z: [-34, -94] }, quarry: { fov: 29, look: [0, 1.35, -11], z: [-7.8, -23], x: 5.2 } };
/* face: the part you shoot. block: the part that hides what stands behind it. hw: half the width of the whole stand. Heights are from the ground */
const KINDS = {
  plink: (r, R, left, z) => { const q = R(), k = -z / 7;
    if (q < 0.2 && left >= 1) { const c = Math.min(left, 1 + (R() * 2 | 0)), w = c * 0.62 + 0.5, L = Array.from({ length: c }, () => 0.35 + R() * 0.6); return { t: 'hang', c, w, hw: w / 2 + 0.06, f: [w / 2, 2.62 - Math.max(...L) - 0.62, 2.66], L } }
    if (q < 0.36) return { t: 'drum', c: Math.min(left, 1 + (R() * 2 | 0)), hw: 0.34, f: [0.32, 0, 1.36] };
    const c = Math.min(left, 2 + (R() * 4 | 0)), y = 0.55 + R() * (0.5 + k * 0.75), s = 1.38 + k * 0.1, w = c * 0.44 + 0.12; return { t: 'shelf', c, y, s, w, hw: w / 2 + 0.16, f: [w / 2 + 0.12, y - 0.52, y + 0.46] } },
  steel: (r, R, left, z, has) => { const q = R(), far = -z > 14;
    if (!far && q < 0.12 && left >= 5 && !has('star')) return { t: 'star', c: 5, hw: 1, f: [0.98, 0.72, 2.72], y: 1.72 }; if (!far && q < 0.24 && left >= 6 && !has('tree')) return { t: 'tree', c: 6, hw: 0.58, f: [0.5, 0.4, 2.4] };
    if (!far && q < 0.5 && left >= 3) { const c = Math.min(left, 3 + (R() * 4 | 0)), y = 0.8 + R() * 0.75; return { t: 'rack', c, y, hw: (c * 0.52 + 0.4) / 2, f: [(c * 0.52 + 0.3) / 2, y - 0.66, y + 0.52] } }
    if (!far && q < 0.72) return { t: 'popper', c: 1, hw: 0.24, f: [0.22, 0.05, 1.22] };
    if (!far && q < 0.86) { const rad = 0.15 + R() * 0.08, y = 0.9 + R() * 1.1; return { t: 'post', c: 1, y, r: rad, hw: 0.27, f: [rad, y, y + rad * 2 + 0.04] } }
    const rad = 0.24 + (-z / 23) * 0.2, H = 1.7 + rad + R() * 1.1, w = rad * 2 + 1; return { t: 'gong', c: 1, r: rad, H, w, sq: R() < 0.4, hw: w / 2 + 0.06, f: [w / 2, H - 0.5 - rad * 2, H + 0.08] } },
  paper: (r, R, left, z) => { const sil = R() < 0.4, w = Math.round(((sil ? 0.48 : 0.6) * r + R() * 0.12) * 50) / 50, h = sil ? w * 1.45 : w, y = 0.85 + R() * (0.45 + -z * 0.09); return { t: 'paper', c: 1, sil, w, h, y, hw: w / 2 + 0.07, f: [w / 2 + 0.05, y - h / 2 - 0.05, y + h / 2 + 0.07] } },
  long: (r, R, left, z) => { const d = -z, a = (0.0155 + R() * 0.006) * d, q = R();
    if (q < 0.26) { const rad = Math.min(0.78, a * 0.5), H = rad * 2 + 0.36 + 0.55, w = rad * 2 + 0.9; return { t: 'gong', c: 1, r: rad, H, w, sq: R() < 0.4, hw: w / 2 + 0.06, f: [w / 2, H - 0.5 - rad * 2, H + 0.08] } }
    if (q < 0.42) { const rad = Math.min(0.6, a * 0.42), y = 0.7; return { t: 'post', c: 1, r: rad, y, hw: rad + 0.06, f: [rad, y, y + rad * 2] } }
    const k = d < 50 ? (R() < 0.5 ? 'chicken' : 'pig') : d < 70 ? (R() < 0.5 ? 'turkey' : 'pig') : (R() < 0.5 ? 'ram' : 'turkey'), [hh, ww] = { chicken: [0.415, 0.46], pig: [0.425, 0.78], turkey: [0.72, 0.64], ram: [0.9, 0.8] }[k], s = Math.min(2.6, a / hh * (hh < 0.5 ? 0.8 : 1)), w = ww * s; return { t: 'sil', c: 1, k, s, flip: R() < 0.5 ? -1 : 1, y: 0.55, w, hw: w / 2 + 0.12, f: [w / 2, 0.5, 0.55 + hh * s] } },
  quarry: (r, R, left, z, has) => { const q = R(), far = -z > 14, red = () => R() < 0.3;
    if (!far && q < 0.5) { const two = left > 1 && R() < 0.3; return { t: 'can', c: two ? 2 : 1, red: [red(), red()], two, hw: two ? 0.62 : 0.33, f: [two ? 0.6 : 0.32, 0, 1.42] } } if (!far && q < 0.68) return { t: 'low', c: 1, red: [red()], hw: 0.22, f: [0.2, 0, 0.5] };
    if (!far && q < 0.84) { const rad = 0.15 + R() * 0.07, y = 1 + R() * 0.9; return { t: 'post', c: 1, y, r: rad, hw: 0.27, f: [rad, y, y + rad * 2 + 0.04] } }
    const rad = 0.24 + (-z / 23) * 0.2, H = 1.8 + rad + R() * 1.1, w = rad * 2 + 1; return { t: 'gong', c: 1, r: rad, H, w, sq: R() < 0.4, hw: w / 2 + 0.06, f: [w / 2, H - 0.5 - rad * 2, H + 0.08] } } };
/* what holds a target up: thin, but it must not cross a target further back */
const LEGS = p => p.t === 'post' ? [0] : p.t === 'sil' ? [-0.3, 0.3].map(k => k * p.w) : p.t === 'gong' || p.t === 'hang' ? [-p.w / 2, p.w / 2] : p.t === 'shelf' ? [-p.w / 2, p.w / 2] : p.t === 'paper' ? [0.05 - p.w / 2, p.w / 2 - 0.05] : [];
const crosses = (a, b) => { /* a is the nearer one */ const y = a.g - EYE[1], d = a.b.d, top = (y + (a.t === 'gong' || a.t === 'hang' ? a.f[2] : a.f[1])) / d; return LEGS(a).some(o => { const u0 = (a.x + o - 0.05) / d, u1 = (a.x + o + 0.05) / d; return u1 > b.b.u0 && u0 < b.b.u1 && top > b.b.v0 && y / d < b.b.v1 }) };
export const legsOver = L => { let n = 0; for (const a of L) for (const b of L) if (a !== b && a.b.d < b.b.d && crosses(a, b)) n++; return n };
const box = p => { const d = EYE[2] - p.z, y = p.g - EYE[1]; return { d, u0: (p.x - p.f[0]) / d, u1: (p.x + p.f[0]) / d, v0: (y + p.f[1]) / d, v1: (y + p.f[2]) / d } };
export function plan(type, n, seed) {
  const V = VIEW[type], T = Math.tan(V.fov * Math.PI / 360), vc = (V.look[1] - EYE[1]) / (EYE[2] - V.look[2]), um = T * AS * 0.9;
  for (let go = 0; go < 200; go++) { const R = rng(seed + go * 7919), L = []; let left = n, fails = 0, gap = T * 0.045;
    while (left > 0 && fails < 900) { const far = Math.pow(R(), type === 'long' || type === 'plink' ? 0.8 : 1.15), z = V.z[0] + (V.z[1] - V.z[0]) * far, p = KINDS[type](n > 12 ? 0.84 : 1, R, left, z, t => L.some(q => q.t === t)); if (fails > 500 && p.c > 1 && R() < 0.8) { fails++; continue }
      p.z = z; p.g = type === 'long' ? rise(z) : 0; const d = EYE[2] - z, lim = Math.min(V.x ? V.x * (1 + d / 40) : 99, type === 'long' ? 99 : 6.3) - p.hw; p.x = (R() * 2 - 1) * Math.min(um * d - p.f[0], lim); const b = p.b = box(p);
      if (lim < 0 || b.v0 < vc - T * 0.72 || b.v1 > vc + T * (Math.min(Math.abs(b.u0), Math.abs(b.u1)) < T * 0.36 || b.u0 * b.u1 < 0 ? 0.62 : 0.8)) { fails++; continue }
      /* the gun in your hand covers this corner; the rifle's barrel and scope reach further across */ if (type === 'long') { const U = T * AS, u = Math.max(b.u0 / U, 0.12); if (b.u1 > U * 0.12 && b.u0 < U * 0.74 && b.v0 < vc - T * (0.21 + (u - 0.12) * 0.36)) { fails++; continue } } else if (b.u1 > T * AS * 0.05 && b.u0 < T * AS * 0.24 && b.v0 < vc - T * 0.3) { fails++; continue }
      if (fails < 650 && L.some(q => q.b.d < b.d ? crosses(q, p) : crosses(p, q))) { fails++; continue }
      if (L.some(q => { const c = q.b; return (b.u0 < c.u1 + gap && b.u1 > c.u0 - gap && b.v0 < c.v1 + gap && b.v1 > c.v0 - gap) || (Math.abs(p.z - q.z) < 0.7 && Math.abs(p.x - q.x) < p.hw + q.hw + 0.08) })) { fails++; if (fails % 200 === 0) gap *= 0.6; continue }
      L.push(p); left -= p.c }
    if (!left) return L.sort((a, b) => a.z - b.z) }
  return plan(type, n, seed + 1) }
