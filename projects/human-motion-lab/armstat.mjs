// Per arm, as played (full pose): upper-arm sagittal swing (deg, + forward, body frame from the pelvis yaw) min/max/p2p and elbow
// flexion (deg between upper arm and forearm, 0 = straight) min/max, and the elbow flexion at the forward/back swing peaks.
//   node armstat.mjs <scene-id[:from:to]>,...
import { loadLab } from './harness.mjs';
const { S, THREE } = await loadLab({}); const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const D = 180 / Math.PI; const cam = { position: V(0, 2, 12) };
for (const spec of process.argv[2].split(',')) { const [id, a, b] = spec.split(':'); const sc = S.scenes.find((x) => x.id === id); const t0 = a ? +a : 0, t1 = b ? +b : sc.dur;
  const R = {}; for (let t = t0; t < t1; t += 1 / 30) { S.pose(sc.from + t, cam);
    for (const n of ['mary', 'joseph']) { const A = S.actors[n]; const hq = A.b.Hips.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Hips.clone().invert()); const f = V(0, 0, 1).applyQuaternion(hq); const inv = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -Math.atan2(f.x, f.z));
      for (const s of ['Left', 'Right']) { const sh = A.pos(`${s}Arm`), el = A.pos(`${s}ForeArm`), wr = A.pos(`${s}Hand`); const u = el.clone().sub(sh).applyQuaternion(inv).normalize(), v = wr.clone().sub(el).normalize();
        const sw = Math.atan2(u.z, -u.y) * D, fl = el.clone().sub(sh).normalize().angleTo(v) * D; const k = `${n} ${s}`; (R[k] ||= []).push([sw, fl]); } } }
  for (const [k, L] of Object.entries(R)) { const sw = L.map((x) => x[0]), fl = L.map((x) => x[1]); const mx = Math.max(...sw), mn = Math.min(...sw);
    const atF = L.filter((x) => x[0] > mx - (mx - mn) * 0.15).map((x) => x[1]), atB = L.filter((x) => x[0] < mn + (mx - mn) * 0.15).map((x) => x[1]); const avg = (q) => (q.reduce((s2, x) => s2 + x, 0) / q.length).toFixed(0);
    console.log(`${id.padEnd(15)} ${k.padEnd(13)} swing ${mn.toFixed(0)}..${mx.toFixed(0)} (p2p ${(mx - mn).toFixed(0)})  elbow ${Math.min(...fl).toFixed(0)}..${Math.max(...fl).toFixed(0)}  at fwd peak ${avg(atF)} at back peak ${avg(atB)}`); } }
process.exit(0);
