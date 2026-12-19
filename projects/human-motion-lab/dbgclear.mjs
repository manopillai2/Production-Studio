import { loadLab } from './harness.mjs';
const { S, THREE } = await loadLab({}); const sc = S.scenes.find((x) => x.id === 'walk-front'); const cam = { position: new THREE.Vector3(0, 2, 12) };
for (const [t, s] of [[0.17, 'Right'], [6.42, 'Left']]) { S.pose(sc.from + t, cam); const A = S.actors.joseph; const hq = A.b.Hips.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Hips.clone().invert()); const f = new THREE.Vector3(0, 0, 1).applyQuaternion(hq); const inv = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.atan2(f.x, f.z));
  const h = A.pos('Hips'); for (const b of [`${s}Hand`, `${s}HandMiddle1`, `${s}HandMiddle3`, `${s}ForeArm`]) { const p = A.pos(b).sub(h).applyQuaternion(inv); console.log(t, b, 'x', (p.x * 100).toFixed(1), 'y', (p.y * 100).toFixed(1), 'z', (p.z * 100).toFixed(1)); } }
process.exit(0);
