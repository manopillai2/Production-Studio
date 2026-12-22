import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js')); const { BED } = await import(engine('Fable69Layout.js'));
const s = await Fable69Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(-14, 1.2, 0.5); cam.lookAt(-14.2, 0.5, -2.4); cam.updateMatrixWorld(true);
for (const t of [125, 128, 131, 133, 135.5]) { s.pose(t, cam); s.group.updateMatrixWorld(true); const q = s.P.quilt.mesh.geometry.attributes.position; let my = -9, zTop = 9, slope = 0; for (let i = 0; i < q.count; i++) { my = Math.max(my, q.getY(i)); zTop = Math.min(zTop, q.getZ(i)); }
  // steepest slope between neighbours along x (tent peaks)
  const NX = s.P.quilt.NX; for (let i = 0; i < q.count - 1; i++) { if ((i + 1) % (NX + 1) === 0) continue; const dx = Math.hypot(q.getX(i + 1) - q.getX(i), q.getZ(i + 1) - q.getZ(i)); const dy = Math.abs(q.getY(i + 1) - q.getY(i)); if (q.getX(i) > BED.x0 + 0.08 && q.getX(i + 1) < BED.x1 - 0.08) slope = Math.max(slope, dy / dx); }
  const A = s.actors.teo; console.log(t, 'quilt max over mattress', (my - BED.top).toFixed(3), 'top edge z', zTop.toFixed(2), 'shoulder z', A.pos('LeftArm').z.toFixed(2), 'neck y', A.pos('Neck').y.toFixed(2), 'head y', A.pos('Head').y.toFixed(2), 'max slope', slope.toFixed(2), 'teddy y', s.P.teddy.getWorldPosition(new THREE.Vector3()).y.toFixed(2)); }
process.exit(0);
