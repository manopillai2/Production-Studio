// Asset gate helper: texture sizes, skeleton (bind positions, what each joint carries) and connected mesh pieces.
// usage: node tools/assets/glb-inspect.mjs <rigged.glb>
import fs from 'node:fs';
const b = fs.readFileSync(process.argv[2]); const jl = b.readUInt32LE(12); const J = JSON.parse(b.subarray(20, 20 + jl)); const bin = b.subarray(28 + jl);
const dv = new DataView(bin.buffer, bin.byteOffset);
const acc = (i) => {
  const a = J.accessors[i], v = J.bufferViews[a.bufferView]; const n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[a.type];
  const size = { 5126: 4, 5123: 2, 5125: 4, 5121: 1 }[a.componentType]; const stride = v.byteStride || n * size; const off = (v.byteOffset || 0) + (a.byteOffset || 0);
  const get = { 5126: (o) => dv.getFloat32(o, true), 5123: (o) => dv.getUint16(o, true), 5125: (o) => dv.getUint32(o, true), 5121: (o) => dv.getUint8(o) }[a.componentType];
  const out = []; for (let k = 0; k < a.count; k++) { const r = []; for (let c = 0; c < n; c++) r.push(get(off + k * stride + c * size)); out.push(r); } return out;
};
const parent = {}; J.nodes.forEach((n, i) => (n.children || []).forEach((c) => (parent[c] = i)));
console.log('images', (J.images || []).length, 'meshes', J.meshes.length, 'animations', (J.animations || []).map((a) => a.name).join(','));
for (const im of J.images || []) {
  const v = J.bufferViews[im.bufferView]; const d = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
  if (d[0] === 0x89) console.log('png', d.readUInt32BE(16), d.readUInt32BE(20));
  else for (let i = 2; i < d.length - 9;) { const m = d[i + 1]; if (m >= 0xc0 && m <= 0xc2) { console.log('jpg', d.readUInt16BE(i + 7), d.readUInt16BE(i + 5)); break; } i += 2 + d.readUInt16BE(i + 2); }
}
const p = J.meshes[0].primitives[0]; const P = acc(p.attributes.POSITION);
const box = [0, 1, 2].map((c) => P.reduce(([lo, hi], v) => [Math.min(lo, v[c]), Math.max(hi, v[c])], [1e9, -1e9]).map((x) => +x.toFixed(3)));
console.log('verts', P.length, 'mesh box', JSON.stringify(box));
const sk = J.skins?.[0];
if (sk) {
  const ibm = acc(sk.inverseBindMatrices); const Jn = acc(p.attributes.JOINTS_0), W = acc(p.attributes.WEIGHTS_0);
  const pos = ibm.map((m) => { const s2 = m[0] ** 2 + m[1] ** 2 + m[2] ** 2; return [0, 1, 2].map((r) => -(m[r * 4] * m[12] + m[r * 4 + 1] * m[13] + m[r * 4 + 2] * m[14]) / s2); });
  const stat = sk.joints.map(() => ({ n: 0, s: [0, 0, 0] }));
  P.forEach((v, i) => { let k = 0; for (let c = 1; c < 4; c++) if (W[i][c] > W[i][k]) k = c; const s = stat[Jn[i][k]]; s.n++; v.forEach((x, c) => (s.s[c] += x)); });
  sk.joints.forEach((n, i) => console.log(J.nodes[n].name, '<' + (J.nodes[parent[n]]?.name || '-'), 'joint', pos[i].map((x) => x.toFixed(2)).join(' '), '| carries', stat[i].n, stat[i].n ? stat[i].s.map((x) => (x / stat[i].n).toFixed(2)).join(' ') : ''));
}
const idx = acc(p.indices).map((a) => a[0]); const key = new Map(); const id = P.map((v) => { const k = v.map((x) => x.toFixed(4)).join(); if (!key.has(k)) key.set(k, key.size); return key.get(k); });
const par = [...Array(key.size).keys()]; const f = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
for (let t = 0; t < idx.length; t += 3) { const [a, c, d] = [id[idx[t]], id[idx[t + 1]], id[idx[t + 2]]]; par[f(a)] = f(c); par[f(c)] = f(d); }
const sizes = {}; for (let i = 0; i < key.size; i++) sizes[f(i)] = (sizes[f(i)] || 0) + 1;
console.log('pieces', Object.values(sizes).sort((a, b) => b - a).slice(0, 8).join(' '), 'triangles', idx.length / 3);
