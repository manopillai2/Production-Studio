// Amplitude ratio (CLAUDE.md rule 13): the played pose of the Lab stage vs the RAW retargeted clip, per body group, per clip used.
// raw = the baked clip pose with no corrections (no armOut, no foot lock, no hand layer, no look/face); played = S.pose() (everything).
// ratio = played p2p / raw p2p over the windows where that clip plays; a ratio well under 1.0 is a defect unless justified.
//   node amplitude.mjs [--json out.json]
import fs from 'node:fs';
import { loadRose60Lab } from './harness.mjs';
const args = process.argv.slice(2); const opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const { S, THREE, cam } = await loadRose60Lab(); const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const D = 180 / Math.PI;
const NAMES = Object.keys(S.actors); const FPS = 30;
const yawOf = (A, n) => { const q = A.b[n].getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ[n].clone().invert()); const f = V(0, 0, 1).applyQuaternion(q).applyQuaternion(A.holder.getWorldQuaternion(new THREE.Quaternion()).invert()); return Math.atan2(f.x, f.z) * D; };
const local = (A, n) => A.pos(n).applyMatrix4(A.holder.matrixWorld.clone().invert());
const sag = (A, a, b) => { const d = local(A, b).sub(local(A, a)); return Math.atan2(d.z, -d.y) * D; };
const unwrap = (a) => { const o = [a[0]]; for (let i = 1; i < a.length; i++) { let d = a[i] - a[i - 1]; d -= 360 * Math.round(d / 360); o.push(o[i - 1] + d); } return o; };
const p2p = (a) => (a.length ? Math.max(...a) - Math.min(...a) : 0);
const measure = (A) => ({
  torso: yawOf(A, 'Spine2') - yawOf(A, 'Hips'), shoulders: yawOf(A, 'LeftShoulder') - yawOf(A, 'RightShoulder') + sag(A, 'LeftShoulder', 'LeftArm') * 0, arms: (sag(A, 'LeftArm', 'LeftForeArm') + sag(A, 'RightArm', 'RightForeArm')) / 2,
  head: A.pos('Head').y * 100, pelvis: yawOf(A, 'Hips'), pelvisY: A.pos('Hips').y * 100,
});
const GROUPS = ['torso', 'shoulders', 'arms', 'head', 'pelvis', 'pelvisY'];
const label = { torso: 'torso twist (deg)', shoulders: 'shoulders (deg)', arms: 'arm swing (deg)', head: 'head bob (cm)', pelvis: 'pelvis yaw (deg)', pelvisY: 'pelvis bounce (cm)' };
const acc = {}; // clip -> group -> { raw: [], played: [] } (p2p per window)
for (const n of NAMES) {
  const A = S.actors[n]; const T = S.B[n]; const segs = S.segsOf[n];
  const wins = []; segs.forEach((sg, i) => { const t0 = sg.start + 0.5, t1 = Math.min((segs[i + 1]?.start ?? 130) - 0.2, sg.start + 6); if (t1 - t0 > 0.8 && sg.kind !== 'ring' && sg.kind !== 'spin') wins.push({ sg, t0, t1 }); });
  for (const w of wins) {
    const fs_ = []; for (let t = w.t0; t < w.t1; t += 1 / FPS) fs_.push(t);
    const raw = fs_.map((t) => { const f = Math.floor(t * FPS); S.applyFrame(n, T, f, 0, 'raw'); return measure(A); });
    const pl = fs_.map((t) => { S.pose(t, cam); return measure(A); });
    const key = w.sg.clip + (w.sg.mirror ? ':m' : '');
    acc[key] ??= {}; for (const g of GROUPS) { const r = raw.map((m) => m[g]), p = pl.map((m) => m[g]); const u = (g === 'torso' || g === 'shoulders' || g === 'pelvis') ? [unwrap(r), unwrap(p)] : [r, p]; (acc[key][g] ??= []).push([p2p(u[0]), p2p(u[1]), n]); }
  }
}
const rows = []; const f1 = (x) => (x < 10 ? x.toFixed(1) : x.toFixed(0));
console.log('clip'.padEnd(24) + GROUPS.map((g) => label[g].padEnd(26)).join(''));
for (const [clip, gs] of Object.entries(acc)) {
  const row = { clip }; let line = clip.padEnd(24);
  for (const g of GROUPS) { const L = gs[g]; const raw = L.reduce((s, x) => s + x[0], 0) / L.length, pl = L.reduce((s, x) => s + x[1], 0) / L.length; const ratio = raw > (g === 'head' || g === 'pelvisY' ? 0.3 : 3) ? pl / raw : null; row[g] = { raw: +raw.toFixed(2), played: +pl.toFixed(2), ratio: ratio == null ? null : +ratio.toFixed(2) }; line += `${f1(raw)}->${f1(pl)} (${ratio == null ? 'n/a' : ratio.toFixed(2)})`.padEnd(26); }
  rows.push(row); console.log(line);
}
const low = []; for (const r of rows) for (const g of GROUPS) if (r[g].ratio != null && r[g].ratio < 0.85) low.push(`${r.clip}/${g} ${r[g].ratio}`);
console.log(low.length ? `RATIOS UNDER 0.85 (need a reason): ${low.join('; ')}` : 'no ratio under 0.85');
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(rows, null, 1));
process.exit(0);
