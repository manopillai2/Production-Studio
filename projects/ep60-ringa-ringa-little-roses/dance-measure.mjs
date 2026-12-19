// Dance body mechanics, measured on the FULL played pose (S.pose) inside the dance and ring-step spans: pelvis yaw, torso twist, sideways bend, pelvic roll,
// ankle twist (foot yaw vs shin yaw), foot yaw vs pelvis, and planted-foot slide / pivot rate. Corrections off vs on.   node dance-measure.mjs
import { loadRose60Lab } from './harness.mjs';
const { S, THREE, cam } = await loadRose60Lab(); const { DANCE_MECH } = await import('../../client/src/engine/human/DanceMechanics.js'); const { DANCE_STEP } = await import('../../client/src/engine/Rose60Lab.js');
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const D = 180 / Math.PI; const FPS = 30; const KIDS = ['nico', 'pip', 'teo', 'ama'];
const SPANS = { ring: [[40.6, 47.3], [120.2, 123.9]], clipdance: [[87.6, 90.1]], twirl: { ama: [[53.0, 55.5]], pip: [[53.7, 56.2]], teo: [[54.4, 56.9]], nico: [] } };
const yawOf = (A, n) => { const q = A.b[n].getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ[n].clone().invert()); const f = V(0, 0, 1).applyQuaternion(q).applyQuaternion(A.holder.getWorldQuaternion(new THREE.Quaternion()).invert()); return Math.atan2(f.x, f.z) * D; };
const local = (A, n) => A.pos(n).applyMatrix4(A.holder.matrixWorld.clone().invert());
const wrap = (a) => a - 360 * Math.round(a / 360);
const rms = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / Math.max(1, a.length)); const dev = (a) => { const m = a.reduce((s, x) => s + x, 0) / Math.max(1, a.length); return a.map((x) => x - m); };
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? 0; };
function run(span) {
  S.bake(); const R = {};
  for (const n of KIDS) { const A = S.actors[n]; const ankH = A.restPos.LeftFoot.y; const m = { hipYaw: [], twist: [], bend: [], roll: [], ankL: [], ankR: [], footHip: [], slide: [], pivot: [] }; let prev = null;
    for (const [a, b] of (Array.isArray(SPANS[span]) ? SPANS[span] : SPANS[span][n])) { prev = null; for (let t = a; t < b; t += 1 / FPS) { S.pose(t, cam);
      const hy = yawOf(A, 'Hips'), sy = yawOf(A, 'Spine2'); m.hipYaw.push(hy); m.twist.push(wrap(sy - hy));
      const h = local(A, 'Hips'), c = local(A, 'Spine2'); m.bend.push(Math.atan2(c.x - h.x, c.y - h.y) * D); const l = local(A, 'LeftUpLeg'), r = local(A, 'RightUpLeg'); m.roll.push(Math.atan2(l.y - r.y, Math.abs(l.x - r.x)) * D);
      m.ankL.push(wrap(yawOf(A, 'LeftFoot') - yawOf(A, 'LeftLeg'))); m.ankR.push(wrap(yawOf(A, 'RightFoot') - yawOf(A, 'RightLeg'))); m.footHip.push(wrap(yawOf(A, 'LeftFoot') - hy), wrap(yawOf(A, 'RightFoot') - hy));
      const cur = {}; for (const s of ['Left', 'Right']) { const p = A.pos(`${s}Foot`); cur[s] = { p, yaw: yawOf(A, `${s}Foot`), planted: p.y < ankH + 0.012 }; }
      if (prev) for (const s of ['Left', 'Right']) if (cur[s].planted && prev[s].planted) { m.slide.push(Math.hypot(cur[s].p.x - prev[s].p.x, cur[s].p.z - prev[s].p.z) * 100 * FPS); m.pivot.push(Math.abs(wrap(cur[s].yaw - prev[s].yaw)) * FPS); }
      prev = cur; } }
    R[n] = { 'hip yaw RMS': rms(dev(m.hipYaw)), 'torso twist RMS': rms(dev(m.twist)), 'side bend RMS': rms(dev(m.bend)), 'pelvic roll RMS': rms(dev(m.roll)), 'ankle twist max': Math.max(...m.ankL.map(Math.abs), ...m.ankR.map(Math.abs)), 'ankle twist RMS': rms([...m.ankL, ...m.ankR]), 'foot yaw vs pelvis max': Math.max(...m.footHip.map(Math.abs)), 'planted slide p95 cm/s': pct(m.slide, 0.95), 'planted pivot p95 deg/s': pct(m.pivot, 0.95), 'planted pivot max deg/s': Math.max(0, ...m.pivot) }; }
  return R;
}
const rows = [];
for (const span of ['ring', 'clipdance', 'twirl']) { DANCE_MECH.on = false; DANCE_STEP.twirl = Math.PI / 3; const before = run(span); DANCE_MECH.on = true; DANCE_STEP.twirl = Math.PI / 6; DANCE_STEP.ankle = 25 * Math.PI / 180; const after = run(span);
  for (const n of KIDS) { if (span === 'twirl' && n === 'nico') continue; for (const k of Object.keys(before[n])) rows.push({ span, child: n, metric: k, before: before[n][k].toFixed(1), after: after[n][k].toFixed(1), x: (after[n][k] / (before[n][k] || 1)).toFixed(2) }); } }
console.table(rows.filter((r) => /RMS|max|p95/.test(r.metric)));
