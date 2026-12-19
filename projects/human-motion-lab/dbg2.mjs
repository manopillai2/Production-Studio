import { loadLab } from './harness.mjs';
const { S, THREE } = await loadLab({}); const sc = S.scenes.find((x) => x.id === 'hold-hands'); const cam = { position: new THREE.Vector3(0, 2, 12) };
let mx = 0; for (let t = 0.9; t < 7.0; t += 1 / 30) { S.pose(sc.from + t, cam); mx = Math.max(mx, S.actors.mary.pos('LeftHand').distanceTo(S.actors.joseph.pos('RightHand'))); }
console.log('hold-hands inner wrists max distance while fully held (cm)', (mx * 100).toFixed(1));
process.exit(0);
