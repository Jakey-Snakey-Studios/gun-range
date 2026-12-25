// Faster hit tests. three.js checks every triangle of a mesh; a bank of earth has tens of thousands. Each big still shape gets a tree of boxes while its place loads,
// and a shot then looks only at the triangles near its line. Same triangle test as three.js, so the shot lands in the same spot. Used only by a raycaster with nearest = true, which wants one hit per mesh.
import * as THREE from 'three';
const TREE = new WeakMap(), LEAF = 8, MIN = 300, orig = THREE.Mesh.prototype.raycast;
const _i = new THREE.Matrix4(), _r = new THREE.Ray(), _sp = new THREE.Sphere(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _p = new THREE.Vector3(), _near = new THREE.Vector3(), stack = new Int32Array(128);
/* packed models keep all their numbers in one shared list, which has the version */
const ver = P => P.isInterleavedBufferAttribute ? P.data.version : P.version;
/* box: six numbers a node. kid: a branch keeps the number of its second child (the first comes right after it); a leaf keeps -1 - its first triangle, and len how many */
export function treeOf(g) {
  const P = g.attributes.position, I = g.index; if (!P || g.morphAttributes.position || g.drawRange.start || g.drawRange.count !== Infinity) return null; const n = (I ? I.count : P.count) / 3 | 0; if (n < MIN) return null;
  const old = TREE.get(g); if (old && old.v === ver(P) && old.n === n) return old;
  const tb = new Float32Array(n * 6), ids = new Uint32Array(n), v = [0, 0, 0]; for (let t = 0; t < n; t++) { ids[t] = t; for (let k = 0; k < 3; k++) v[k] = I ? I.getX(t * 3 + k) : t * 3 + k; for (let x = 0; x < 3; x++) { const A = P.getComponent(v[0], x), B = P.getComponent(v[1], x), C = P.getComponent(v[2], x); tb[t * 6 + x] = Math.min(A, B, C); tb[t * 6 + 3 + x] = Math.max(A, B, C) } }
  const box = [], kid = [], len = [];
  (function split(s, e) { const me = kid.length; let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity; for (let i = s; i < e; i++) { const o = ids[i] * 6; x0 = Math.min(x0, tb[o]); y0 = Math.min(y0, tb[o + 1]); z0 = Math.min(z0, tb[o + 2]); x1 = Math.max(x1, tb[o + 3]); y1 = Math.max(y1, tb[o + 4]); z1 = Math.max(z1, tb[o + 5]) }
    box.push(x0, y0, z0, x1, y1, z1); kid.push(-1 - s); len.push(e - s); if (e - s <= LEAF) return; const w = [x1 - x0, y1 - y0, z1 - z0], x = w[0] >= w[1] && w[0] >= w[2] ? 0 : w[1] >= w[2] ? 1 : 2;
    ids.subarray(s, e).sort((p, q) => tb[p * 6 + x] + tb[p * 6 + 3 + x] - tb[q * 6 + x] - tb[q * 6 + 3 + x]); const m = (s + e) >> 1; split(s, m); kid[me] = kid.length; len[me] = 0; split(m, e) })(0, n);
  /* a hair of room, so rounding never drops a triangle that lies flat along a box */
  const B = new Float32Array(box); for (let i = 0; i < B.length; i += 6) for (let x = 0; x < 3; x++) { B[i + x] -= 1e-4 + Math.abs(B[i + x]) * 1e-6; B[i + 3 + x] += 1e-4 + Math.abs(B[i + 3 + x]) * 1e-6 }
  const T = { v: ver(P), n, ids, box: B, kid: Int32Array.from(kid), len: Int32Array.from(len) }; TREE.set(g, T); return T }
THREE.Mesh.prototype.raycast = function (rc, out) {
  const g = this.geometry, m = this.material, T = rc.nearest && !this.isSkinnedMesh && m && !Array.isArray(m) && TREE.get(g); if (!T || T.v !== ver(g.attributes.position)) return orig.call(this, rc, out);
  if (!g.boundingSphere) g.computeBoundingSphere(); _sp.copy(g.boundingSphere).applyMatrix4(this.matrixWorld); if (!rc.ray.intersectsSphere(_sp)) return;
  _r.copy(rc.ray).applyMatrix4(_i.copy(this.matrixWorld).invert()); const P = g.attributes.position, I = g.index, { box, kid, len, ids } = T, o = _r.origin, d = _r.direction, inv = x => 1 / (Math.abs(x) < 1e-12 ? 1e-12 : x), ix = inv(d.x), iy = inv(d.y), iz = inv(d.z);
  let best = Infinity, bi = -1, top = 1; stack[0] = 0;
  while (top) { const k = stack[--top], b = k * 6, ax = (box[b] - o.x) * ix, bx = (box[b + 3] - o.x) * ix, ay = (box[b + 1] - o.y) * iy, by = (box[b + 4] - o.y) * iy, az = (box[b + 2] - o.z) * iz, bz = (box[b + 5] - o.z) * iz, t0 = Math.max(Math.min(ax, bx), Math.min(ay, by), Math.min(az, bz), 0), t1 = Math.min(Math.max(ax, bx), Math.max(ay, by), Math.max(az, bz)); if (t0 > t1 || t0 > best) continue;
    if (!len[k]) { stack[top++] = kid[k]; stack[top++] = k + 1; continue }
    for (let i = -1 - kid[k], e = i + len[k]; i < e; i++) { const t = ids[i] * 3; _a.fromBufferAttribute(P, I ? I.getX(t) : t); _b.fromBufferAttribute(P, I ? I.getX(t + 1) : t + 1); _c.fromBufferAttribute(P, I ? I.getX(t + 2) : t + 2);
      const h = m.side === THREE.BackSide ? _r.intersectTriangle(_c, _b, _a, true, _p) : _r.intersectTriangle(_a, _b, _c, m.side === THREE.FrontSide, _p); if (!h) continue; const s = _p.distanceTo(o); if (s < best) { best = s; bi = ids[i]; _near.copy(_p) } } }
  if (bi < 0) return; const point = _near.clone().applyMatrix4(this.matrixWorld), distance = rc.ray.origin.distanceTo(point); if (distance < rc.near || distance > rc.far) return;
  const t = bi * 3, a = I ? I.getX(t) : t, b = I ? I.getX(t + 1) : t + 1, c = I ? I.getX(t + 2) : t + 2; out.push({ distance, point, object: this, faceIndex: bi, face: { a, b, c, normal: THREE.Triangle.getNormal(_a.fromBufferAttribute(P, a), _b.fromBufferAttribute(P, b), _c.fromBufferAttribute(P, c), new THREE.Vector3()), materialIndex: 0 } }) };
/* called behind the loading screen, once a place is built */
export function quicken(list) { let n = 0; for (const o of list) if (o.geometry && !o.isSkinnedMesh && treeOf(o.geometry)) n++; return n }
