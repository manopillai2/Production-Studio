// Motion Lab numbers per test and person (node, the same stage as the browser):
//   planted-foot speed (cm/s, frames where the clip marks the foot flat), slides (stances whose ankle travels > 1.5 cm),
//   lowest ankle vs its rest height (cm, < 0 = in the floor), arm swing p2p (deg) played vs raw clip, torso twist p2p played vs
//   raw, head bob p2p (cm), robe hem swing p2p (deg, the RobeFront1 bone), veil swing p2p (deg).
//   node check.mjs [--scene id] [--json out.json]
import fs from 'node:fs';
import { loadLab } from './harness.mjs';
const args = process.argv.slice(2); const opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const { S, THREE } = await loadLab({}); const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const D = 180 / Math.PI; const cam = { position: V(0, 1, 8) };
const yawOf = (A, n) => { const q = A.b[n].getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ[n].clone().invert()); const f = V(0, 0, 1).applyQuaternion(q).applyQuaternion(A.hq.clone().invert()); return Math.atan2(f.x, f.z) * D; };
const local = (A, n) => A.pos(n).applyMatrix4(A.holder.matrixWorld.clone().invert());
const sag = (A, a, b) => { const d = local(A, b).sub(local(A, a)); return Math.atan2(d.z, -d.y) * D; };
const boneAng = (A, n) => { const b = A.b[n]; if (!b) return 0; const p = A.pos(n), c = b.children[0] ? b.children[0].getWorldPosition(V()) : p; const d = c.sub(p).applyQuaternion(A.hq.clone().invert()); return Math.atan2(d.z, -d.y) * D; };
const p2p = (a) => (a.length ? Math.max(...a) - Math.min(...a) : 0);
const rows = [];
for (const sc of S.scenes) {
  if (opt('--scene') && sc.id !== opt('--scene')) continue;
  const R = {}; for (const n of ['mary', 'joseph']) R[n] = { ank: { Left: [], Right: [] }, low: 9, swing: [], swing0: [], twist: [], twist0: [], head: [], hem: [], veil: [] };
  for (let f = 0; f < Math.round(sc.dur * 30); f++) {
    const t = f / 30; S.pose(sc.from + t, cam);
    for (const n of ['mary', 'joseph']) { const A = S.actors[n]; const r = R[n]; const T = S.B[sc.num][n];
      for (const [s, ci] of [['Left', 0], ['Right', 1]]) { const p = A.pos(`${s}Foot`); r.ank[s].push({ p, on: T.con[f * 2 + ci] >= 0.9 }); r.low = Math.min(r.low, (p.y - A.restPos.LeftFoot.y) * 100); }
      r.swing.push(sag(A, 'LeftArm', 'LeftForeArm')); r.twist.push(yawOf(A, 'Spine2') - yawOf(A, 'Hips')); r.head.push(A.pos('Head').y * 100); r.hem.push(boneAng(A, 'RobeFront1')); r.veil.push(boneAng(A, 'VeilL1') || boneAng(A, 'Hair1')); }
  }
  // raw clip FK (no corrections) for the same frames
  for (const n of ['mary', 'joseph']) { const A = S.actors[n]; const T = S.B[sc.num][n]; for (let f = 0; f < Math.round(sc.dur * 30); f++) { S.applyFrame(A, T, f, 0, { armOut: 0 }, false); R[n].swing0.push(sag(A, 'LeftArm', 'LeftForeArm')); R[n].twist0.push(yawOf(A, 'Spine2') - yawOf(A, 'Hips')); } }
  for (const n of ['mary', 'joseph']) {
    const r = R[n]; let speedSum = 0, cnt = 0, slides = 0, stances = 0, worst = 0;
    for (const s of ['Left', 'Right']) { const a = r.ank[s]; let st = null;
      for (let f = 1; f < a.length; f++) { if (a[f].on && a[f - 1].on) { const v = Math.hypot(a[f].p.x - a[f - 1].p.x, a[f].p.z - a[f - 1].p.z) * 30 * 100; speedSum += v; cnt++; worst = Math.max(worst, v); if (!st) st = a[f - 1].p; else { const d = Math.hypot(a[f].p.x - st.x, a[f].p.z - st.z) * 100; if (d > 1.5 && !st.flag) { slides++; st.flag = true; } } } else if (st) { stances++; st = null; } } if (st) stances++; }
    rows.push({ scene: sc.num, id: sc.id, who: n, footSpeed: +(speedSum / Math.max(1, cnt)).toFixed(2), footSpeedMax: +worst.toFixed(1), stances, slides, lowestAnkleCm: +r.low.toFixed(1), armSwing: +p2p(r.swing).toFixed(1), armSwingRaw: +p2p(r.swing0).toFixed(1), twist: +p2p(r.twist).toFixed(1), twistRaw: +p2p(r.twist0).toFixed(1), headBobCm: +p2p(r.head).toFixed(1), hemSwing: +p2p(r.hem).toFixed(1), veilSwing: +p2p(r.veil).toFixed(1) });
  }
}
console.log('scene id               who     footV(cm/s) max  stances slides lowAnk  arm/raw     twist/raw   headBob hem  veil');
for (const r of rows) console.log(`${String(r.scene).padStart(2)} ${r.id.padEnd(18)} ${r.who.padEnd(7)} ${String(r.footSpeed).padStart(6)} ${String(r.footSpeedMax).padStart(6)} ${String(r.stances).padStart(5)} ${String(r.slides).padStart(5)} ${String(r.lowestAnkleCm).padStart(7)}  ${r.armSwing}/${r.armSwingRaw}`.padEnd(88) + `${r.twist}/${r.twistRaw}`.padEnd(12) + `${r.headBobCm}`.padStart(6) + `${r.hemSwing}`.padStart(6) + `${r.veilSwing}`.padStart(6));
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(rows, null, 1));
process.exit(0);
