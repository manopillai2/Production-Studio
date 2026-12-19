// Pose pops: any core bone turning more than a limit in one 30 Hz frame, in the character's own frame (as motion-qa measures).
//   node projects/ep58-away-in-a-manger/natural/pops.mjs [--from a] [--to b] [--limit 20] [--who mary] [--why]
// --why prints the arm state on both frames (habit, gesture, contacts, elbow) so the cause can be read.
import { loadStage } from './harness.mjs';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const from = +arg('--from', 0), to = +arg('--to', 288.9), lim = +arg('--limit', 20), only = arg('--who', null), why = process.argv.includes('--why');
const { S, THREE } = await loadStage({ natural: true }); const cam = { position: new THREE.Vector3(0, 2, 12) };
const BONES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot'];
const names = only ? [only] : ['mary', 'joseph']; let prev = null, prevInfo = null; const out = []; const q = new THREE.Quaternion();
const info = (n, t) => { const H = S.H[n]; const d = H.dir.at(t); const u = H.used || {}; return `hab ${H._habit ?? d.habit ?? '-'} carry ${d.carry.toFixed(2)} lay ${d.lay ? d.lay.k.toFixed(2) + '/' + d.lay.release.toFixed(2) : '-'} touch ${d.touches.map((x) => x.kind + x.side[0] + x.w.toFixed(2)).join(',')} gest ${d.gestures.map((x) => x.kind + x.side[0] + x.w.toFixed(2)).join(',')} used ${['Left', 'Right'].map((s) => (u[s] ? s[0] + (u[s].w ?? 0).toFixed(2) : '')).join(' ')}`; };
for (let f = Math.round(from * 30); f <= Math.round(to * 30); f++) {
  const t = f / 30; S.pose(t, cam); const cur = {}; const inf = {};
  for (const n of names) { const A = S.actors[n]; const hi = A.holder.getWorldQuaternion(new THREE.Quaternion()).invert(); cur[n] = {}; for (const b of BONES) cur[n][b] = hi.clone().multiply(A.b[b].getWorldQuaternion(q)); if (why) inf[n] = info(n, t); }
  if (prev) for (const n of names) for (const b of BONES) { const a = 2 * Math.acos(Math.min(1, Math.abs(cur[n][b].dot(prev[n][b])))) * 57.2958; if (a > lim) out.push({ t, n, b, a, why: why ? `\n     before: ${prevInfo[n]}\n     after:  ${inf[n]}` : '' }); }
  prev = cur; prevInfo = inf;
}
// group: same person within 0.1 s
let last = null; for (const e of out) { if (last && last.n === e.n && e.t - last.t < 0.1 && !why) { last.list.push(`${e.b} ${e.a.toFixed(0)}`); last.t = e.t; continue; } last = { ...e, list: [`${e.b} ${e.a.toFixed(0)}`] }; e.g = last; }
const groups = [...new Set(out.map((e) => e.g).filter(Boolean))];
for (const g of groups) console.log(`${g.n} ${g.t.toFixed(2)}: ${g.list.join(', ')}${g.why}`);
console.log(`${groups.length} pop groups over ${lim} deg/frame (${out.filter((e) => e.a >= 45).length} bone-frames >= 45, ${out.filter((e) => e.a > 25).length} > 25)`);
process.exit(0);
