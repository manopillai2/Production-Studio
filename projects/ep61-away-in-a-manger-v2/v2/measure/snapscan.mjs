import { load61 } from '../../check.mjs';
const { S, THREE } = await load61({});
const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const D = 180 / Math.PI; const NAMES = ['mary', 'joseph', 'ama', 'pip', 'teo'];
const yawOf = (A, bone) => { const q = A.b[bone].getWorldQuaternion(new THREE.Quaternion()); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(q); return Math.atan2(f.x, f.z) * D; };
const leanOf = (A) => { const h = A.pos('Head'), p = A.pos('Hips'); return Math.atan2(Math.hypot(h.x - p.x, h.z - p.z), h.y - p.y) * D; };
const prev = {}; const hits = []; const F = Math.round(289 * 30);
for (let f = 0; f < F; f++) { S.pose(f / 30, cam); for (const n of NAMES) { const A = S.actors[n]; const r = { hips: yawOf(A, 'Hips'), chest: yawOf(A, 'Spine2'), lean: leanOf(A) };
  if (prev[n]) for (const k of Object.keys(r)) { const lim = k === 'lean' ? 250 : 300; const v = (((r[k] - prev[n][k] + 540) % 360) - 180) * 30; if (Math.abs(v) > lim) hits.push([n, k, (f / 30).toFixed(2), v.toFixed(0)]); }
  prev[n] = r; } }
const g = {}; for (const [n, k, t, v] of hits) { const key = n + ' ' + k; (g[key] ||= []).push(t + '(' + v + ')'); }
for (const [k, v] of Object.entries(g)) console.log(k, v.length, v.slice(0, 12).join(' '));
console.log('total', hits.length); process.exit(0);
