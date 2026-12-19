// Ep 61 v2 (workstream BABY, 17 Dec 2026): physical-contact measurements of the baby, node only (the same stage as check.mjs:
// real rigs, real set, the Lab bake). No browser, no server, no render.
//   hands  : Mary's skinned HAND vertices (dominant bone LeftHand* / RightHand*) against the baby's surface (signed distance, cm;
//            < 0 = inside), and the palm-centre gap (palmAt, the palm skin) per side, per frame. "support" = her hand job on the
//            baby has weight >= 0.95: then the palm must lie 0-1.5 cm under / against him, never hover more than 2 cm
//   pose   : the baby's head height over his hips (cm), his long-axis pitch (deg, + = head up)
//   knees  : Mary's knee flexion (deg, 0 = straight) and her pelvis drop below her standing hip height (cm)
//   hay    : the manger hay (lump + strands) vertices / edge samples against the laid baby: deepest point inside him (cm), and
//            how many points poke through his UPPER half (visible straw through the blanket)
//   breath : the chest-top surface over 60 s (amplitude mm, breaths / min), eyelid openness timeline (blinks), twitches
//   node baby-measure.mjs [--from 20] [--to 33] [--fps 24] [--json out.json] [--late]   (--late adds 33-289 s samples)
import fs from 'node:fs';
import { load61 } from '../check.mjs';

const args = process.argv.slice(2); const opt = (k, d = null) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const from = +opt('--from', 20), to = +opt('--to', 33), fps = +opt('--fps', 24);
const { S, THREE, M } = await load61({});
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { palmAt } = await import(new URL('../../../client/src/engine/Manger58Hands.js', import.meta.url).href);
const { clothOut } = await import(new URL('../../../client/src/engine/Manger61Baby.js', import.meta.url).href); // v2b-baby
const { touchW } = await import(new URL('../../../client/src/engine/Manger61Hands.js', import.meta.url).href);
const B = S.baby; const A = S.actors.mary;
const SW_HALF = 0.19, SW_R = 0.088, HEAD_R = 0.066;
const smooth = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const prof = (u) => { const base = SW_R * (0.74 + 0.26 * smooth(u / 0.22)) * (1 - 0.4 * smooth((u - 0.45) / 0.55)); const cap = u > 0.9 ? Math.sqrt(Math.max(0.0025, 1 - ((u - 0.9) / 0.1) ** 2)) : 1; return base * cap; };
const inv = new THREE.Matrix4();
/** signed distance (m) of a world point to the baby (swaddle lathe + head sphere); also { upper } = above the swaddle's axis */
function babySDF(p) {
  // the swaddle: its own group's frame (position.y and the breathing scale live there), the body mesh scaled y 0.93
  const SWg = B.swaddle; inv.copy(SWg.matrixWorld).invert(); const l = p.clone().applyMatrix4(inv); // in SW local (scale undone)
  const yy = l.y / 0.93, zz = l.z; const r = Math.hypot(yy, zz); const u = (l.x + SW_HALF) / (2 * SW_HALF);
  const extra = (B.breathAt ? B.breathAt(u, Math.atan2(zz, yy)) : 0) + clothOut(Math.max(0, Math.min(1, u)), Math.atan2(zz, yy)); /* v2b-baby: + the detailed cloth's reach (0 for the old baby) */ const sc = SWg.matrixWorld.getMaxScaleOnAxis();
  let dSw; if (u >= 0 && u <= 1) dSw = (r - prof(u) - extra) * 0.95 * sc; else { const uc = Math.max(0, Math.min(1, u)); const dx = (u < 0 ? -u : u - 1) * 2 * SW_HALF; dSw = Math.hypot(dx, Math.max(0, r - prof(uc))) * sc; }
  const K = B.k || 1; void K; // v2b-baby: the group's scale (the detailed baby61 is 17 % bigger)
  const hc = B.head.getWorldPosition(V()); const dH = p.distanceTo(hc) - (B.headR ? B.headR(p) / 1.04 : HEAD_R) * K; // v2b-baby: the detailed face's reach
  const dC = (Math.hypot(Math.hypot(l.y, l.z) - 0.067, l.x + SW_HALF - 0.012) - 0.011) * K; // the collar (torus round the neck end)
  const dK = B.hand?.visible ? p.distanceTo(B.hand.getWorldPosition(V())) - 0.022 * B.hand.scale.x * K : 9; // the little hand, when out
  const d = Math.min(dSw, dH, dC, dK); return { d, upper: l.y > 0.005, part: d === dSw ? 'swaddle' : d === dH ? 'head' : d === dC ? 'collar' : 'hand', u };
}
// Mary's hand vertices (per side)
const handVerts = { Left: [], Right: [] }, foreVerts = { Left: [], Right: [] };
A.obj.traverse((o) => { if (!o.isSkinnedMesh) return; const g = o.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name);
  for (let v = 0; v < g.attributes.position.count; v++) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(v, j) > sw.getComponent(v, k)) k = j; const bn = names[si.getComponent(v, k)] || ''; const m = /^(Left|Right)Hand/.exec(bn); if (m && v % 2 === 0) handVerts[m[1]].push([o, v, bn]); const f = /^(Left|Right)ForeArm$/.exec(bn); if (f && v % 2 === 0) foreVerts[f[1]].push([o, v, bn]); } });
const tmp = V();
const ptsOf = (list) => { const out = []; const seen = new Set(); for (const [o, v, bn] of list) { if (!seen.has(o)) { o.skeleton.update(); seen.add(o); } tmp.fromBufferAttribute(o.geometry.attributes.position, v); o.applyBoneTransform(v, tmp); const p = tmp.clone().applyMatrix4(o.matrixWorld); p.bn = bn; out.push(p); } return out; };
const handPts = (side) => ptsOf(handVerts[side]);
const kneeFlex = (s) => { const h = A.pos(`${s}UpLeg`), k = A.pos(`${s}Leg`), a = A.pos(`${s}Foot`); const t1 = k.clone().sub(h).normalize(), t2 = a.clone().sub(k).normalize(); return Math.acos(Math.max(-1, Math.min(1, t1.dot(t2)))) * 180 / Math.PI; };
const standHip = A.restPos.Hips.y;
const cam = { position: V(0, 1.4, 2) };
const rows = [];
for (let i = 0; ; i++) { const t = from + i / fps; if (t > to + 1e-6) break; S.pose(t, cam);
  const jobs = S.layJobs ? S.layJobs(t) : []; const wOf = (s) => (jobs.find((j) => j.side === s)?.w ?? 0);
  const r = { t: +t.toFixed(3) };
  for (const s of ['Left', 'Right']) { const pc = babySDF(palmAt(A, s)); let mn = 9, part = '', bone = ''; for (const p of handPts(s)) { const q = babySDF(p); if (q.d < mn) { mn = q.d; part = q.part; bone = p.bn; } }
    let fh = 9; const hc = B.head.getWorldPosition(V()); for (const p of ptsOf(foreVerts[s])) fh = Math.min(fh, p.distanceTo(hc) - HEAD_R * (B.k || 1)); let fb = 9; for (const p of ptsOf(foreVerts[s])) fb = Math.min(fb, babySDF(p).d);
    r[s] = { w: +wOf(s).toFixed(2), palm: +(pc.d * 100).toFixed(2), palmPart: pc.part, minHand: +(mn * 100).toFixed(2), minPart: part, minBone: bone, missCm: +((S.used?.mary?.[s]?.miss ?? 0) * 100).toFixed(1), reach: +(S.used?.mary?.[s]?.reach ?? 0).toFixed(2), job: S.used?.mary?.[s]?.name || '', foreHeadCm: +(fh * 100).toFixed(2), foreBabyCm: +(fb * 100).toFixed(2) }; }
  const head = B.head.getWorldPosition(V()); const hip = B.gripBottom.getWorldPosition(V()); const ax = B.gripBack.getWorldPosition(V()).sub(hip);
  r.headOverHipCm = +((head.y - hip.y) * 100).toFixed(1); r.pitchDeg = +(Math.atan2(ax.y, Math.hypot(ax.x, ax.z)) * 180 / Math.PI).toFixed(1);
  r.knee = [+kneeFlex('Left').toFixed(1), +kneeFlex('Right').toFixed(1)]; r.pelvisDropCm = +((standHip - (A.pos('Hips').y - S.ground(A.pos('Hips').x, A.pos('Hips').z))) * 100).toFixed(1);
  const sp = A.pos('Neck').sub(A.pos('Hips')); r.trunkDeg = +(Math.atan2(Math.hypot(sp.x, sp.z), sp.y) * 180 / Math.PI).toFixed(1);
  const f0 = A.pos('LeftFoot').add(A.pos('RightFoot')).multiplyScalar(0.5); const hp = A.pos('Hips'); r.hipOverFeetCm = +(Math.hypot(hp.x - f0.x, hp.z - f0.z) * 100).toFixed(1);
  r.babyY = +B.group.position.y.toFixed(3);
  rows.push(r); }
// summary over the frames
const sum = { frames: rows.length, from, to, fps };
const REL = S.LAY?.release ?? 30.9;
for (const s of ['Left', 'Right']) { const sup = rows.filter((r) => r[s].w >= 0.95 && r.t <= REL + 0.05); const all = rows; // support = carry + lay up to the release; after it the palms slide out (withdraw)
  const wd = rows.filter((r) => r.t > REL + 0.05 && r[s].w > 0.01);
  sum[s] = { supportFrames: sup.length, palmGapCm: sup.length ? { min: Math.min(...sup.map((r) => r[s].palm)), max: Math.max(...sup.map((r) => r[s].palm)), mean: +(sup.reduce((a, r) => a + r[s].palm, 0) / sup.length).toFixed(2) } : null,
    hoverOver2cm: sup.filter((r) => r[s].palm > 2).map((r) => r.t), deepestHandCm: Math.min(...all.map((r) => r[s].minHand)), deepestAt: all.reduce((a, r) => (r[s].minHand < a[s].minHand ? r : a), all[0]).t,
    penOver1_5: all.filter((r) => r[s].minHand < -1.5).map((r) => r.t), withdraw: wd.length ? { from: wd[0].t, to: wd.at(-1).t, deepestHandCm: Math.min(...wd.map((r) => r[s].minHand)) } : null }; }
const carry = rows.filter((r) => r.t < (S.LAY?.from ?? 29));
sum.headOverHipCm = { min: Math.min(...rows.map((r) => r.headOverHipCm)), minAt: rows.reduce((a, r) => (r.headOverHipCm < a.headOverHipCm ? r : a)).t, carryMin: carry.length ? Math.min(...carry.map((r) => r.headOverHipCm)) : null, max: Math.max(...rows.map((r) => r.headOverHipCm)) };
sum.kneeFlexMax = Math.max(...rows.map((r) => Math.max(...r.knee))); sum.pelvisDropMaxCm = Math.max(...rows.map((r) => r.pelvisDropCm)); sum.trunkMaxDeg = Math.max(...rows.map((r) => r.trunkDeg));
const atPlace = rows.reduce((a, r) => (Math.abs(r.t - (S.LAY?.to ?? 30.6)) < Math.abs(a.t - (S.LAY?.to ?? 30.6)) ? r : a)); sum.atPlacement = { t: atPlace.t, knee: atPlace.knee, pelvisDropCm: atPlace.pelvisDropCm, trunkDeg: atPlace.trunkDeg, hipOverFeetCm: atPlace.hipOverFeetCm };
// hay vs the laid baby (pose a laid time)
const hay = S.set.props?.hayManger?.group; const hayRes = [];
const hayTimes = args.includes('--late') ? Array.from({ length: 64 }, (_, i) => 33 + i * 4) : [33, 60, 120, 200, 280];
for (const tt of hayTimes) { S.pose(tt, cam); S.group.updateMatrixWorld(true); let deep = 0, upper = 0, n = 0, inside = 0, where = null; const w = V();
  hay?.traverse((o) => { if (!o.isMesh) return; const P = o.geometry.attributes.position; const I = o.geometry.index; const test = (x, y, z) => { w.set(x, y, z).applyMatrix4(o.matrixWorld); const q = babySDF(w); n++; if (q.d < 0) { inside++; if (-q.d > deep) { deep = -q.d; const l = B.group.worldToLocal(w.clone()); where = `${q.part} ${o.geometry.index ? 'lump' : 'strand'} local(${l.x.toFixed(3)},${l.y.toFixed(3)},${l.z.toFixed(3)})`; } if (q.upper && -q.d > 0.002) upper++; } };
    for (let v = 0; v < P.count; v++) test(P.getX(v), P.getY(v), P.getZ(v));
    if (I) for (let k = 0; k < I.count; k += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const ia = I.getX(k + a), ib = I.getX(k + b); for (const f of [0.25, 0.5, 0.75]) test(P.getX(ia) + (P.getX(ib) - P.getX(ia)) * f, P.getY(ia) + (P.getY(ib) - P.getY(ia)) * f, P.getZ(ia) + (P.getZ(ib) - P.getZ(ia)) * f); } });
  hay?.traverse((o) => { if (!o.isMesh || !o.geometry.index) return; const P = o.geometry.attributes.position, I = o.geometry.index; // face interiors of the lump (its triangles are ~6 cm)
    for (let k = 0; k < I.count; k += 3) { const a = I.getX(k), b = I.getX(k + 1), c = I.getX(k + 2); for (const [wa, wb] of [[1 / 3, 1 / 3], [0.6, 0.2], [0.2, 0.6], [0.2, 0.2]]) { const wc = 1 - wa - wb; w.set(P.getX(a) * wa + P.getX(b) * wb + P.getX(c) * wc, P.getY(a) * wa + P.getY(b) * wb + P.getY(c) * wc, P.getZ(a) * wa + P.getZ(b) * wb + P.getZ(c) * wc).applyMatrix4(o.matrixWorld); const q = babySDF(w); n++; if (q.d < 0) { inside++; if (-q.d > deep) { deep = -q.d; const l = B.group.worldToLocal(w.clone()); where = `${q.part} lump-face local(${l.x.toFixed(3)},${l.y.toFixed(3)},${l.z.toFixed(3)})`; } if (q.upper && -q.d > 0.002) upper++; } } } });
  hayRes.push({ t: tt, points: n, inside, deepestCm: +(deep * 100).toFixed(2), upperPoke: upper, where }); }
sum.hay = hayRes; sum.hayWorst = hayRes.reduce((a, r) => (r.deepestCm > a.deepestCm ? r : a), hayRes[0]); sum.hayUpperPokeMax = Math.max(...hayRes.map((r) => r.upperPoke)); sum.hayNest = S.hayNest || null;
// breathing, eyes, twitches over 60 s at 24 fps (the baby's own state, posed by the stage)
const br = []; const top = () => B.swaddle.localToWorld(V(-0.19 + 0.38 * 0.3, (prof(0.3) + (B.breathAt ? B.breathAt(0.3, 0) : 0)) * 0.93, 0)).y; // the chest top, world y
for (let t = 60; t < 120; t += 1 / 24) { S.pose(t, cam); br.push({ t, h: top(), eyes: B.state?.eyes ?? 0, eyeVis: B.eyeOpen?.[0]?.visible ? B.eyeOpen[0].scale.y : 0 }); }
const hs = br.map((x) => x.h); const mean = hs.reduce((a, b) => a + b, 0) / hs.length; let cross = 0; for (let i = 1; i < hs.length; i++) if (hs[i - 1] < mean && hs[i] >= mean) cross++;
sum.breath = { ampMm: +((Math.max(...hs) - Math.min(...hs)) * 1000 / 2).toFixed(2), perMin: cross, window: '60-120 s' };
let opens = 0; for (let i = 1; i < br.length; i++) if (br[i - 1].eyeVis <= 0.05 && br[i].eyeVis > 0.05) opens++; sum.eyes = { openings60s: opens };
// --late: the laid baby through the rest of the film (33-289 s at 4 fps, the touch windows at 24 fps): his pose drift from the laid
// pose (floating / moving), everyone's hand vertices against him (Mary's stroke / tuck: palm gap at full touch weight), the hay
if (args.includes('--late')) {
  const L = []; const p0 = V(), q0 = new THREE.Quaternion(); let first = true; let drift = 0, driftAt = null; const touch = { min: 9, at: null, gaps: [] }; const near = {};
  const times = []; for (let t = 33; t < 289; t += 0.25) times.push(t); for (const [a, b] of [[44.6, 47.0], [65.2, 69.1], [142.6, 147.6], [162.5, 166.3], [228.2, 230.9]]) for (let t = a; t < b; t += 1 / 24) times.push(t);
  times.sort((a, b) => a - b);
  for (const t of times) { S.pose(t, cam); const bp = B.group.position, bq = B.group.quaternion; if (first) { p0.copy(bp); q0.copy(bq); first = false; } const d = bp.distanceTo(p0) + bq.angleTo(q0) * 0.25; if (d > drift) { drift = d; driftAt = +t.toFixed(2); }
    for (const n of Object.keys(S.actors)) { const Ac = S.actors[n]; const list = { Left: [], Right: [] }; if (!Ac._hv) { Ac._hv = { Left: [], Right: [] }; Ac.obj.traverse((o) => { if (!o.isSkinnedMesh) return; const g = o.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name); for (let v = 0; v < g.attributes.position.count; v += 2) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(v, j) > sw.getComponent(v, k)) k = j; const m = /^(Left|Right)(Hand|ForeArm)/.exec(names[si.getComponent(v, k)] || ''); if (m) Ac._hv[m[1]].push([o, v, m[2]]); } }); } void list;
      for (const s of ['Left', 'Right']) { if (Ac.pos(`${s}Hand`).distanceTo(B.group.getWorldPosition(V())) > 0.5) continue; let mn = 9; for (const p of ptsOf(Ac._hv[s])) mn = Math.min(mn, babySDF(p).d); const key = `${n} ${s}`; if (!near[key] || mn < near[key].min) near[key] = { min: +(mn * 100).toFixed(2), at: +t.toFixed(2) }; } }
    const tj = (M.TOUCH || []).filter(([w, , a, b, kind]) => w === 'mary' && (kind === 'stroke' || kind === 'tuck') && touchW(t, a, b) >= 0.97).map(([, side, , , kind]) => ({ side, kind })); /* the palm is on him (the envelope's path done) */ for (const j of tj) { const g = babySDF(palmAt(A, j.side)).d * 100; touch.gaps.push(g); if (g < touch.min) { touch.min = g; touch.at = `${t.toFixed(2)} ${j.side} ${j.kind}`; } } }
  sum.late = { samples: times.length, babyDriftCmPlusRad: +(drift * 100).toFixed(2), driftAt, handsNearBabyMinCm: near, strokeTuckPalmGapCm: touch.gaps.length ? { min: +Math.min(...touch.gaps).toFixed(2), max: +Math.max(...touch.gaps).toFixed(2), n: touch.gaps.length, minAt: touch.at } : null };
}
console.log(JSON.stringify(sum, null, 1));
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify({ sum, rows }, null, 1));
process.exit(0);
