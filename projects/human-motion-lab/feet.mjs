// Foot trace for one scene/person: heel height above rest ankle height (mm), horizontal speed (m/s), clip contact flag.
//   node feet.mjs <scene-id> <mary|joseph> [from s] [to s]
import { loadLab } from './harness.mjs';
const [id, who = 'mary', a = '4', b = '6'] = process.argv.slice(2);
const { S, THREE } = await loadLab({}); const sc = S.scenes.find((x) => x.id === id); const A = S.actors[who]; const ankY = A.restPos.LeftFoot.y;
const cam = { position: new THREE.Vector3(0, 1, 8) }; let prev = null;
for (let t = +a; t <= +b; t += 1 / 30) { S.pose(sc.from + t, cam); const p = A.pos((process.env.SIDE||'Left')+'Foot'); const T = S.B[sc.num][who]; const f = Math.round(t * 30);
  const v = prev ? Math.hypot(p.x - prev.x, p.z - prev.z) * 30 : 0; prev = p.clone();
  console.log(t.toFixed(2), 'h', ((p.y - ankY) * 1000).toFixed(1), 'v', v.toFixed(2), 'con', T.con[f * 2 + (process.env.SIDE==='Right'?1:0)].toFixed(2)); }
