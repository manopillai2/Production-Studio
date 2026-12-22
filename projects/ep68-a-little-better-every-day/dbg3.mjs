import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit(); const { Better67Stage } = await import(engine('Better67.js')); const { SQ } = await import(engine('Better67Props.js'));
const s = await Better67Stage.create({ load, lib }); const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(0, 0.7, 2); cam.lookAt(-2, 0.6, 0); cam.updateMatrixWorld(true);
for (const [t, n, q] of [[47.5, 'teo', 0], [47.58, 'teo', 0], [99.3, 'teo', 3], [73.7, 'nico', 2], [112.7, 'ama', 4]]) { s.pose(t, cam); s.group.updateMatrixWorld(true); const A = s.actors[n]; const f = (v) => v.toArray().map((x) => x.toFixed(2)).join(','); console.log(t, n, 'hips', f(A.pos('Hips')), 'shoulder', f(A.pos('RightArm')), 'hand', f(A.pos('RightHand')), 'SQ', f(SQ(q)), 'arm', A.arm?.toFixed(3), 'dist shoulder-SQ', A.pos('RightArm').distanceTo(SQ(q)).toFixed(3)); }
process.exit(0);
