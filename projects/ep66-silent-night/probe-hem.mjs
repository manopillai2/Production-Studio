// share of the mother's leg-skin and sleeve-free lower body outside the dress when seated: counts leg/foot-cover vertices in front of the dress hull
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const { Silent66Stage } = await import(engine('Silent66.js'));
const s = await Silent66Stage.create({ load, lib }); const cam = new THREE.PerspectiveCamera(); const v = new THREE.Vector3();
for (const t of [20, 117, 144]) { s.pose(t, cam); s.group.updateMatrixWorld(true); const M = s.actors.mary; const f = M.dir(0, 0, 1), o = M.pos('Hips'); const max = {};
  M.obj.traverse((m) => { if (!m.isSkinnedMesh) return; const key = /g_dress/.test(m.name) ? 'dress' : /leg57/.test(m.name) ? 'leg' : null; if (!key) return; const P = m.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); const y = v.y; if (y > o.y - 0.05 || y < 0.1) continue; const b = Math.round(y / 0.05); const d = v.clone().sub(o).dot(f); (max[b] ||= {})[key] = Math.max(max[b]?.[key] ?? -9, d); } });
  console.log(t, Object.entries(max).filter(([, x]) => x.leg !== undefined).map(([b, x]) => `${(b * 0.05).toFixed(2)}:${x.dress === undefined ? 'nodress' : ((x.leg - x.dress) * 100).toFixed(0)}`).join(' '), '(cm the leg is in front of the dress)'); }
process.exit(0);
