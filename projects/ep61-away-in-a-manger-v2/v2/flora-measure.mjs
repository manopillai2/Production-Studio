// v2b-flora: node measurement of the trees (draft-10 V1 builder vs draft-11 builder) and of the whole set build. No render.
// node projects/ep61-away-in-a-manger-v2/v2/flora-measure.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { nodeStage } from '../../../tools/checks/motion-qa/shim.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const { THREE, engine } = await nodeStage(ROOT);
const F = await import(engine('Manger61Flora.js'));
const { ground61 } = await import(engine('Manger61Set.js'));
const rnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
function tris(o) { let t = 0, calls = 0, nan = 0; o.traverse((m) => { if (!m.isMesh) return; const g = m.geometry; const n = (g.index ? g.index.count : g.attributes.position.count) / 3; const inst = m.isInstancedMesh ? m.count : 1; t += n * inst; calls++;
  const p = g.attributes.position.array; for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) nan++; if (m.isInstancedMesh) { const a = m.instanceMatrix.array; for (let i = 0; i < m.count * 16; i++) if (!Number.isFinite(a[i])) nan++; } }); return { tris: Math.round(t), calls, nan }; }
function run(fn, label) {
  const G = new THREE.Group(); const OB = []; const ctx = { ground: ground61, ob: (name, x, z, r, h) => OB.push({ name, x, z, r, h }), free: () => true, laneDist: () => 9, pathDist: () => 9, R: rnd(5) };
  const out = fn(G, ctx); G.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(G);
  // per-tree extent: canopy reach from each trunk (horizontal) and top height, from all vertices/instances within 4 m of the trunk
  const per = {}; const v = new THREE.Vector3(); const M = new THREE.Matrix4();
  for (const o of OB) per[o.name] = { reach: 0, top: -1e9, low: 1e9 };
  G.traverse((m) => { if (!m.isMesh) return; const P = m.geometry.attributes.position; const n = m.isInstancedMesh ? m.count : 1;
    for (let k = 0; k < n; k++) { if (m.isInstancedMesh) { m.getMatrixAt(k, M); M.premultiply(m.matrixWorld); } else M.copy(m.matrixWorld);
      const step = m.isInstancedMesh ? Math.max(1, Math.floor(P.count / 4)) : 7; for (let i = 0; i < P.count; i += step) { v.fromBufferAttribute(P, i).applyMatrix4(M);
        let best = null, bd = 1e9; for (const o of OB) { const d = Math.hypot(v.x - o.x, v.z - o.z); if (d < bd) { bd = d; best = o; } } if (!best || bd > 4.5) continue; const gy = ground61(best.x, best.z); const r = per[best.name];
        if (v.y - gy > 1.2) r.reach = Math.max(r.reach, bd); if (m.isInstancedMesh || (bd > 0.6 && v.y - gy > 0.3)) r.canopyLow = Math.min(r.canopyLow ?? 1e9, v.y - gy); r.top = Math.max(r.top, v.y - gy); if (v.y - gy > 0.3 && v.y - gy < 1.6 && bd > best.r + 0.05) r.low = Math.min(r.low, bd); } } });
  const inst = {}; G.traverse((m) => { if (m.isInstancedMesh) inst[m.name] = m.count; });
  return { label, ...tris(G), obstacles: OB.map((o) => `${o.name}@${o.x},${o.z} r${o.r.toFixed(2)} h${o.h}`).join(' | '), box: [box.min.toArray().map((x) => +x.toFixed(2)), box.max.toArray().map((x) => +x.toFixed(2))], inst, per, out };
}
const A = run(F.buildTreesV1, 'draft-10 trees'), B = run(F.buildTrees, 'draft-11 trees');
for (const r of [A, B]) { console.log(`\n== ${r.label}: ${r.tris} triangles, ${r.calls} meshes (draw calls before shadows), NaN ${r.nan}\nbox ${JSON.stringify(r.box)}\ninstanced ${JSON.stringify(r.inst)}`); }
console.log('\nobstacles identical:', A.obstacles === B.obstacles); console.log(B.obstacles);
console.log('\ntree      reach10 reach11   top10  top11   trunkside-clearance(0.3-1.6m above ground) 10 / 11');
for (const k of Object.keys(A.per)) { const a = A.per[k], b = B.per[k]; console.log(k.padEnd(6), a.reach.toFixed(2).padStart(8), b.reach.toFixed(2).padStart(7), a.top.toFixed(2).padStart(7), b.top.toFixed(2).padStart(6), '   ', (a.low > 100 ? '-' : a.low.toFixed(2)), '/', (b.low > 100 ? '-' : b.low.toFixed(2))); }
for (const k of Object.keys(A.per)) console.log('lowest canopy (non-trunk) point above ground', k, A.per[k].canopyLow?.toFixed(2), '->', B.per[k].canopyLow?.toFixed(2));
console.log('wind update fn:', typeof B.out.update, 'clumps', B.out.clumps, 'fruit', B.out.fruitCount);
// whole set build (real ctx: lanes, paths, obstacles, shrubs)
const t0 = Date.now(); const S = (await import(engine('Manger61Set.js'))).buildManger61(); const SS = await S; const set = SS.group || SS.S?.group || SS;
set.updateMatrixWorld?.(true); const T = tris(set); console.log(`\n== full set: ${T.tris} triangles, ${T.calls} meshes, NaN ${T.nan}, built in ${Date.now() - t0} ms; shrubs ${JSON.stringify(SS.shrubs?.counts)}`);
SS.update?.(12.5); console.log('S.update(12.5) ok');
