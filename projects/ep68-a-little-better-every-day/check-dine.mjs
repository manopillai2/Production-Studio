// Ep 68 v4 numeric check: sitting kids at the family table: hips over the seat, knees under the table, feet to the floor, belly clear of the edge, hand to apple / cup / mouth distances.
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const { Better67Stage } = await import(engine('Better67.js')); const { DINE } = await import(engine('Better67Layout.js'));
const s = await Better67Stage.create({ load, lib }); const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(-4.8, 1, 3); cam.updateMatrixWorld(true);
const f = (v) => v.toFixed(3); const K = ['teo', 'ama', 'nico'];
for (const t of [90.0, 91.4, 92.4, 94.5, 95.2, 97.0, 98.0]) { s.pose(t, cam); s.group.updateMatrixWorld(true); const row = [];
  for (const [i, n] of K.entries()) { const A = s.actors[n]; const hips = A.pos('Hips'), lk = A.pos('LeftLeg'), rk = A.pos('RightLeg'), lf = A.pos('LeftFoot'), hand = A.pos('RightHand'), mouth = A.pos('Head'); mouth.y -= A.height * 0.04;
    const apple = s.P.apples[i].position, cup = s.P.cups[i].position; const kneeTop = Math.max(lk.y, rk.y) + 0.05; const under = DINE.top - 0.05;
    row.push(`${n}: hipsY ${f(hips.y)} kneeTop ${f(kneeTop)} (<${f(under)} ${kneeTop < under ? 'ok' : 'CLASH'}) footY ${f(Math.min(lf.y, A.pos('RightFoot').y))} bellyZ ${f(hips.z + 0.1)} (edge ${DINE.z0}) hand-apple ${f(hand.distanceTo(apple))} hand-cup ${f(hand.distanceTo(cup))} hand-mouth ${f(hand.distanceTo(mouth))}`); }
  console.log(t, '\n  ' + row.join('\n  ')); }
process.exit(0);
