import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(-8.45, 1, -0.8); cam.lookAt(-8.45, 0.9, -2.55); cam.updateMatrixWorld(true);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
s.pose(41, cam); s.group.updateMatrixWorld(true);
for (const n of ['teo', 'ama', 'nico']) { const A = s.actors[n]; const f = A.dir(0, 0, 1); const H = A.pos('Head'), N = A.pos('Neck');
  // skinned vertices: the forward-most head-region points by height band
  let top = -9; const band = {}; const v = V(); A.holder.traverse((o) => { if (!o.isSkinnedMesh || !o.visible) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += 3) { o.getVertexPosition(i, v); o.localToWorld(v); if (v.y > top) top = v.y; if (v.y < N.y - 0.02) continue; const k = Math.round((v.y - N.y) / 0.02); const fw = v.clone().sub(H).dot(f); if (!(k in band) || fw > band[k]) band[k] = fw; } });
  console.log(n, 'neck', N.y.toFixed(3), 'head', H.y.toFixed(3), 'top', top.toFixed(3), 'mouthOf y', (H.y - A.height * 0.07).toFixed(3), 'fwd', (A.height * 0.095).toFixed(3));
  console.log('  front profile (y: forward of head bone):', Object.keys(band).map(Number).sort((a, b) => a - b).map((k) => `${(N.y + k * 0.02).toFixed(2)}:${band[k].toFixed(3)}`).join(' ')); }
process.exit(0);
