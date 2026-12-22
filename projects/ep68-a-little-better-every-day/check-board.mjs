// Numeric: star-chart scenes: min head-to-head and body-to-body spacing, presser palm-to-square gap at the press, facing of each head toward the lens (cos, 1 = facing it).
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const { Better67Stage } = await import(engine('Better67.js')); const { SQ, STARS } = await import(engine('Better67Props.js'));
const s = await Better67Stage.create({ load, lib }); const shots = (await import('node:fs')).default; const J = JSON.parse(shots.readFileSync(new URL('shots.json', import.meta.url)));
const cam = new THREE.PerspectiveCamera(40, 16 / 9); const K = ['teo', 'ama', 'nico'];
for (const [i, [t0, tp, kid, sq]] of STARS.entries()) { const sh = J.find((x) => x.start_override <= tp && x.end_override > tp); const T = sh.camera.toy; const u = (tp - sh.start_override) / (sh.end_override - sh.start_override);
  const L = (a, b) => a.map((v, j) => v + (b[j] - v) * u); cam.position.set(...L(T.from, T.to)); cam.lookAt(...L(T.look, T.look2)); cam.updateMatrixWorld(true);
  s.pose(tp - 0.02, cam); s.group.updateMatrixWorld(true);
  const H = K.map((n) => s.actors[n].headPoint()); const d = [H[0].distanceTo(H[1]), H[1].distanceTo(H[2]), H[0].distanceTo(H[2])]; const hand = s.actors[kid].pos('LeftHand'); const gap = hand.distanceTo(SQ(sq));
  const face = K.map((n) => { const A = s.actors[n]; const f = A.dir(0, 0, 1); const toCam = cam.position.clone().sub(A.pos('Head')).setY(0).normalize(); return +(f.setY(0).normalize().dot(toCam)).toFixed(2); });
  console.log(`star ${i} (${kid}, sq ${sq}) shot ${sh.title.split(' ')[0]}: min head dist ${Math.min(...d).toFixed(2)} | palm-to-square ${gap.toFixed(3)} | body faces lens (cos) ${K.map((n, j) => n + ' ' + face[j]).join(', ')}`); }
process.exit(0);
