// Ep 64 amplitude report (HUMAN-MOTION-RULES.md rule 2: never damp the capture; report played vs raw per body group).
// For every person and every clip segment of the baked timeline, the motion range of each body group is measured three ways:
//   clip   : the single library clip sampled alone at the same clip time (the capture itself)
//   baked  : the Lab bake (blends between neighbours + upper-body layers), before any layer of the stage
//   played : the posed frame the film shows (foot lock, armOut/armClear, look, hands on things, all layered)
// Range = the 95th-percentile angle of the bone's local rotation away from its segment mean (deg), summed over the group's bones;
// pelvis also counts the hips' translation (cm, reported apart). Ratios played/clip and played/baked; well under 1.0 is a defect
// to explain (a hand on a prop, a look that holds the head, a layer). Only the steady part of each segment counts (blend edges cut).
//   node amplitude.mjs [--who teo,granny] [--fps 15] [--min 1.0] [--json out.json] [--stubset]
import fs from 'node:fs';
import { load64 } from './check.mjs';
const args = process.argv.slice(2); const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const fps = +opt('--fps', 15); const minDur = +opt('--min', 1.0); const only = opt('--who') ? opt('--who').split(',') : null;
const { S, THREE, M } = await load64({ stubSet: args.includes('--stubset') });
const { newPose, applyPose, BONES } = await import(new URL('../../client/src/engine/human/Clip.js', import.meta.url).href);
const FULL = Object.fromEntries(BONES.map((b) => [b, 1]));
const GROUPS = { torsoTwist: ['Spine', 'Spine1', 'Spine2'], shoulders: ['LeftShoulder', 'RightShoulder'], arms: ['LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm'], head: ['Neck', 'Head'], pelvis: ['Hips'] };
const D = 180 / Math.PI; const cam = { position: new THREE.Vector3(0, 1.4, 2) };
const restLocal = (A) => { if (A._rl) return A._rl; A._rl = {}; for (const [o, q] of A.rest) A._rl[o.name] = q.clone(); return A._rl; };
const grab = (A) => { const R = restLocal(A); const out = {}; for (const g of Object.values(GROUPS)) for (const b of g) out[b] = R[b].clone().invert().multiply(A.b[b].quaternion); out._hips = A.b.Hips.position.clone(); return out; };
const twistY = (q) => { const t = new THREE.Quaternion(0, q.y, 0, q.w).normalize(); return 2 * Math.atan2(t.y, t.w); };
/** range of a series of local quaternions: p95 angle from the mean (torso twist: the twist about the bone's own y only) */
function range(qs, twist) {
  if (twist) { const a = qs.map(twistY); const m = a.reduce((s, x) => s + x, 0) / a.length; const d = a.map((x) => Math.abs(x - m)).sort((x, y) => x - y); return d[Math.floor(d.length * 0.95)] * D; }
  const m = new THREE.Quaternion(0, 0, 0, 0); for (const q of qs) { const s = m.x * q.x + m.y * q.y + m.z * q.z + m.w * q.w < 0 ? -1 : 1; m.x += q.x * s; m.y += q.y * s; m.z += q.z * s; m.w += q.w * s; } m.normalize();
  const d = qs.map((q) => 2 * Math.acos(Math.min(1, Math.abs(q.dot(m))))).sort((x, y) => x - y); return d[Math.floor(d.length * 0.95)] * D;
}
const rows = [];
for (const n of M.NAMES) {
  if (only && !only.includes(n)) continue; const A = S.actors[n]; const T = S.lab.B[n];
  for (const sg of T.segs) {
    const a = sg.start + (sg.blend || 0) + 0.05, b = sg.start + sg.dur - 0.05; if (b - a < minDur) continue; const pp = { played: [], baked: [], clip: [] }; const upperOn = []; let tt = a;
    for (; tt <= Math.min(b, 251.8); tt += 1 / fps) {
      S.pose(tt, cam); pp.played.push(grab(A));
      const [f, k] = S.lab.frameOf(tt); S.lab.applyFrame(A, T, f, k, { armOut: 0 }, false); pp.baked.push(grab(A));
      const raw = S.lab.samplePose(sg, tt, newPose()); A.place(A.holder.position.clone(), A.holder.rotation.y, 0, 1); applyPose(A, raw, FULL); A.shift('Hips', raw.hips[0] * T.L, raw.hips[1] * T.L, raw.hips[2] * T.L); pp.clip.push(grab(A));
      upperOn.push(T.plan.uppers.some((u) => tt > u.start && tt < u.start + u.dur));
    }
    if (pp.played.length < 6) continue;
    const r = { who: n, clip: sg.clip, kind: sg.kind, from: +sg.start.toFixed(2), dur: +sg.dur.toFixed(2), upperLayer: upperOn.filter(Boolean).length / upperOn.length > 0.5 };
    for (const [g, bones] of Object.entries(GROUPS)) {
      const amp = (key) => bones.reduce((s, bn) => s + range(pp[key].map((x) => x[bn]), g === 'torsoTwist'), 0);
      const c = amp('clip'), k = amp('baked'), p = amp('played'); r[g] = { clip: +c.toFixed(1), baked: +k.toFixed(1), played: +p.toFixed(1), ratio: c > 0.5 ? +(p / c).toFixed(2) : null, ratioBaked: k > 0.5 ? +(p / k).toFixed(2) : null };
    }
    const hy = (key) => { const ys = pp[key].map((x) => x._hips.y); return (Math.max(...ys) - Math.min(...ys)) * 100; }; r.pelvisBobCm = { clip: +hy('clip').toFixed(1), played: +hy('played').toFixed(1) };
    rows.push(r);
  }
}
const fmt = (x) => (x == null ? '  -  ' : x.toFixed(2).padStart(5));
console.log('who    clip                      kind  from     dur   torsoTwist   shoulders    arms         head         pelvis      (ratio played/clip | played/baked)  bob cm clip/played');
for (const r of rows) console.log(`${r.who.padEnd(6)} ${(r.clip + (r.upperLayer ? ' +upper' : '')).padEnd(25)} ${r.kind.padEnd(5)} ${String(r.from).padStart(7)} ${String(r.dur).padStart(6)}  ${['torsoTwist', 'shoulders', 'arms', 'head', 'pelvis'].map((g) => `${fmt(r[g].ratio)}|${fmt(r[g].ratioBaked)}`).join('  ')}   ${r.pelvisBobCm.clip}/${r.pelvisBobCm.played}`);
// summary per clip id
const by = {}; for (const r of rows) { const k = `${r.who}:${r.clip}`; (by[k] ||= []).push(r); }
console.log('\nper person and clip: mean ratio played/clip per group (segments)');
for (const [k, list] of Object.entries(by)) { const m = (g) => { const v = list.map((r) => r[g].ratio).filter((x) => x != null); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; }; console.log(`${k.padEnd(32)} ${['torsoTwist', 'shoulders', 'arms', 'head', 'pelvis'].map((g) => `${g} ${fmt(m(g))}`).join('  ')}  (${list.length})`); }
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(rows, null, 1));
process.exit(0);
