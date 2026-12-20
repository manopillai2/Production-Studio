// Bake and pose ep 64 v2 in node and write every animation number. ref = the delivered files; pkg = the package in their place.
//   node parity-dump.mjs ref|pkg <out.json> [step_s]
import fs from 'node:fs';
import { setup, kit, engine } from './node-stage.mjs';
const [mode, out, step = '0.5'] = process.argv.slice(2);
setup(mode === 'pkg' ? Object.fromEntries(['Lab', 'Gait', 'Hands', 'Face', 'Gaze'].map((n) => [`Twinkle64V2${n}.js`, `tools/motion/parity-shim/${n}.mjs`])) : {});
const { THREE, load, lib } = await kit();
const M = await import(engine('Twinkle64V2.js'));
const S = await M.Twinkle64V2Stage.create({ load, lib });
const G = {}; const put = (k, a) => { const g = (G[k] ||= []); for (const v of a) g.push(v); };
for (const n of Object.keys(S.lab.B).sort()) {
  const T = S.lab.B[n];
  for (const k of ['px', 'pz', 'H', 'hips', 'q', 'con', 'sway', 'counter', 'pelvisTurn', 'warpS', 'warpW', 'breathPh', 'leadH', 'leadC']) if (T[k]) put(`table.${k}`, T[k]);
  for (const k of ['fix', 'fyT', 'fyW', 'fflat']) if (T[k]) for (const s of ['Left', 'Right']) put(`table.${k}`, T[k][s]);
}
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200); cam.position.set(0, 1.2, 4);
const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
for (let t = 0; t <= M.END; t += +step) {
  S.pose(t, cam); S.group.updateMatrixWorld(true);
  for (const n of Object.keys(S.actors).sort()) {
    const A = S.actors[n];
    for (const b of Object.keys(A.b).sort()) { A.b[b].matrixWorld.decompose(p, q, sc); put('pose.position', [p.x, p.y, p.z]); put('pose.rotation', [q.x, q.y, q.z, q.w]); }
    for (const m of A.morphs || []) put('pose.face', m.morphTargetInfluences);
  }
}
fs.writeFileSync(out, JSON.stringify(G));
process.exit(0);
