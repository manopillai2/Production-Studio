// Survey: peak-to-peak joint amplitudes of every looping gait clip played as plain FK on Mary (which walk reads most alive).
import { loadLab } from './harness.mjs';
const { S, THREE } = await loadLab({ only: [] }); const A = S.actors.mary; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const D = 180 / Math.PI;
const { applyPose, BONES, newPose } = await import('file:///' + (process.cwd().replace(/\\/g, '/') + '/../../client/src/engine/human/Clip.js'));
const FULL = Object.fromEntries(BONES.map((b) => [b, 1]));
const m = () => { const inv = A.holder.matrixWorld.clone().invert(); const P = (n) => A.pos(n).applyMatrix4(inv); const yawOf = (n) => { const q = A.b[n].getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ[n].clone().invert()); const f = V(0, 0, 1).applyQuaternion(q); return Math.atan2(f.x, f.z) * D; };
  const sag = (a, b) => { const d = P(b).sub(P(a)); return Math.atan2(d.z, -d.y) * D; }; const u = P('LeftArm').sub(P('LeftForeArm')), v = P('LeftHand').sub(P('LeftForeArm'));
  return { twist: yawOf('Spine2') - yawOf('Hips'), swing: sag('LeftArm', 'LeftForeArm'), elbow: 180 - u.angleTo(v) * D, head: P('Head').y * 100, hips: P('Hips').y * 100 }; };
for (const c of S.lib.all().filter((c) => c.loop && c.meta.category !== 'idle')) {
  const L = []; const pose = newPose(); for (let f = 0; f < c.loopLen(); f++) { c.sampleFrame(f, pose); A.place(V(), 0); applyPose(A, pose, FULL); A.shift('Hips', ...pose.hips.map((x) => x * A.restPos.Hips.y)); L.push(m()); }
  const p = (k) => (Math.max(...L.map((x) => x[k])) - Math.min(...L.map((x) => x[k]))).toFixed(1); const mean = (k) => (L.reduce((a, x) => a + x[k], 0) / L.length).toFixed(0);
  console.log(c.id.padEnd(22), 'speed', String(c.meta.speed?.toFixed(2)).padStart(5), 'twist', p('twist').padStart(5), 'armSwing', p('swing').padStart(5), 'elbow', p('elbow').padStart(5), 'meanElbow', mean('elbow').padStart(4), 'headBob', p('head').padStart(4), 'hipsBob', p('hips').padStart(4));
}
process.exit(0);
