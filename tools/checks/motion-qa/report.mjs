// Motion QA records and report: merge raw events into records, add the categories, root causes and corrections, write report.md/json.
import { T, FPS, rank, SEVERITIES } from './thresholds.mjs';

export const CATEGORY = {
  'foot-slide': 'Foot sliding', 'floating-feet': 'Floating feet', 'ground-penetration': 'Ground penetration', 'weight-distribution': 'Weight distribution',
  knee: 'Knee hyperextension / valgus', 'elbow-lock': 'Elbow lock', 'joint-limit': 'Joint-angle limits', 'rigid-shoulder': 'Rigid shoulders',
  'arm-swing': 'Unnatural arm swing', 'robotic-walk': 'Robotic walking', 'static-elbow': 'Static elbows', grip: 'Object grip failures',
  'floating-hand': 'Floating hands', 'pose-pop': 'Motion discontinuities', acceleration: 'Sudden acceleration / deceleration',
  'head-turn-rate': 'Head rotation rate', 'eye-lead': 'Eye-before-head lead', 'repetitive-idle': 'Repetitive / frozen idle', gesture: 'Unnecessary gestures',
  'gesture-sync': 'Unnecessary gestures', 'carry-position': 'Incorrect sitting / carrying', 'sit-position': 'Incorrect sitting / carrying',
  'eye-contact': 'Missing eye contact / lens looks', collision: 'Character collisions', balance: 'Balance / posture', 'legs-hidden': 'Legs hidden by garments',
};

const CAUSE = {
  'foot-slide': 'the planted foot is moved by a blend or the root while it is on the ground (no foot lock)',
  'floating-feet': 'leg IK target above the ground or a clamp that cannot reach it',
  'ground-penetration': 'foot target below the ground height (ground function vs set mesh, or a crouch that pushes the feet down)',
  'weight-distribution': 'pelvis/upper body placed without a centre-of-mass model',
  knee: 'leg IK pole vector or target puts the knee off its hinge',
  'elbow-lock': 'arm IK target at or beyond arm length: the solver clamps to a straight arm',
  'joint-limit': 'no joint-limit model on the solved or keyed rotation',
  'rigid-shoulder': 'the clavicle does not take a share of the arm raise',
  'arm-swing': 'arm swing not driven by the opposite leg phase',
  'robotic-walk': 'gait parameters fixed instead of derived from leg length and speed',
  'static-elbow': 'resting/walking arm target fixed: the elbow angle never changes',
  grip: 'hand IK cannot reach the contact point (reach clamp or wrong grip point)',
  'floating-hand': 'a hand stops next to an object without a declared contact',
  'pose-pop': 'a window edge, IK branch flip or a key that changes the pose between two frames',
  acceleration: 'root path eased too hard or a speed change without a transition step',
  'head-turn-rate': 'gaze target switch too fast for the head (no rate limit on the look)',
  'eye-lead': 'eyes and head driven by the same ramp: no saccade before the head turn',
  'repetitive-idle': 'idle driven by short periodic functions, or no idle layer at all',
  gesture: 'gesture table too dense for the shot',
  'gesture-sync': 'two people given the same gesture at the same time',
  'carry-position': 'object placed by a keyed path, hands solved to it one by one',
  'sit-position': 'pelvis height not taken from the seat',
  'eye-contact': 'gaze target not reached (limits, clamps) or a lens look nobody asked for',
  collision: 'see the clipping report',
  balance: 'the trunk bends without the hips moving back (no counterbalance)',
  'legs-hidden': 'garment hem below the knee: knees and shins are covered',
};
const FIX = {
  'foot-slide': 'lock planted feet (FootLock: world-pinned until lift-off); start and stop with real steps (planner), never a time-blend of planted feet',
  'floating-feet': 'snap the stance foot to the ground (foot IK with ground height), lower the pelvis instead of lifting the foot',
  'ground-penetration': 'clamp foot targets to the ground height + ankle; check the set ground function at that spot',
  'weight-distribution': 'place the pelvis from the support polygon (Balance.js): COM over the stance foot or between the feet',
  knee: 'pole vector forward and slightly outward of the hip-ankle line; limit-aware leg IK',
  'elbow-lock': 'keep arm targets within 0.9 of arm length (reach budget) and give relaxed arms 10-25 deg elbow flexion; clamp after every re-solve',
  'joint-limit': 'clamp to the joint range (Limits.js) after IK and keys',
  'rigid-shoulder': 'give the clavicle 1/3 of the arm elevation above 30 deg (shrug on lift, protraction on reach)',
  'arm-swing': 'drive arm swing from the opposite leg phase with amplitude from speed; none only while the hand holds something',
  'robotic-walk': 'derive cadence and step length from leg length and speed (Froude); pelvis rotation and lateral shift onto the stance foot',
  'static-elbow': 'let the elbow follow the swing and breathing (5-15 deg) and vary resting poses',
  grip: 'solve the hand to the grip point with a reach budget; move the body (step in, lean) when the arm cannot reach',
  'floating-hand': 'either touch (declare the contact) or move the hand away within 0.5 s',
  'pose-pop': 'blend the windows over >= 0.2 s with continuous velocity; keep the IK pole stable',
  acceleration: 'start and stop over >= 1 step with a speed profile (planner), no hard ease at the ends',
  'head-turn-rate': 'rate-limit the head (<= 300 deg/s) and let the eyes take the first part of the shift',
  'eye-lead': 'eyes first (saccade 30-60 ms), head 80-150 ms later, chest 200-300 ms (Gaze.js)',
  'repetitive-idle': 'idle from mocap idles and weight shifts with varied durations; no loop shorter than 8 s',
  gesture: 'fewer, purposeful gestures (on lyric beats that need them)',
  'gesture-sync': 'offset the second person by 0.3-0.8 s and give them a different gesture or none',
  'carry-position': 'carry with both hands under the baby, elbows bent 60-110 deg, baby against the chest; body leans back 3-5 deg',
  'sit-position': 'pelvis from the seat height (thigh on the seat)',
  'eye-contact': 'gaze at the partner\'s eyes within 15 deg (eyes, then head); avoid the lens unless the direction asks for it',
  collision: 'fix the poses named in the clipping report',
  balance: 'hips back when the chest goes forward (hip strategy); bend the knees for low reaches',
  'legs-hidden': 'raise the hem above the knee or split the robe (rig v3, OWNER C)',
};
const AUTO = {
  'foot-slide': 'possible: FootLock pins planted feet (natural stage)', 'elbow-lock': 'possible: reach budget + elbow limit in Limits.js', 'joint-limit': 'possible: Limits.js clamp',
  'head-turn-rate': 'possible: head rate limit in Gaze.js', 'eye-lead': 'possible: Gaze.js eye lead', 'ground-penetration': 'possible: clamp to ground', 'floating-feet': 'possible: foot IK to ground',
};

/** raw events -> merged records (one row per character, issue and shot; foot slides stay one row per stance) */
export function records({ events, t0, shotOf, adapterCause, extra = [] }) {
  const tOf = (f) => +(t0 + f / FPS).toFixed(2);
  const keyOf = (e) => [e.char, e.issue, shotOf(e.f0), e.side || '', e.issue === 'pose-pop' ? e.severity === 'medium' ? 'spike' : 'pop' : '', e.key || ''].join('|');
  const groups = new Map();
  for (const e of [...events].sort((a, b) => a.f0 - b.f0)) {
    const k = keyOf(e); const list = groups.get(k) || []; const last = list.at(-1);
    if (last && !e.stance && !e.whole && (e.f0 - last.f1) / FPS <= T.mergeGap) { last.f1 = Math.max(last.f1, e.f1); last.n++; last.frames += e.f1 - e.f0 + 1; if (e.bone) last.bones.add(e.bone); if (rank(e.severity) < rank(last.severity) || (e.severity === last.severity && Math.abs(e.value) > Math.abs(last.value) && e.issue !== 'arm-swing')) Object.assign(last, { severity: e.severity, value: e.value, measured: e.measured }); }
    else list.push({ ...e, n: 1, frames: e.f1 - e.f0 + 1, bones: new Set(e.bone ? [e.bone] : []) });
    groups.set(k, list);
  }
  const out = [];
  for (const list of groups.values()) for (const e of list) {
    out.push({
      shot: shotOf(e.f0) + 1, t_start: tOf(e.f0), t_end: tOf(e.f1), character: e.char, issue: e.issue, category: CATEGORY[e.issue] || e.issue, severity: e.severity,
      measured: e.measured + (e.n > 1 ? ` (worst of ${e.n}${e.bones.size > 1 ? `; bones: ${[...e.bones].join(', ')}` : ''})` : ''), threshold: e.threshold,
      root_cause: adapterCause(e.issue) || CAUSE[e.issue] || 'unknown', recommended_correction: FIX[e.issue] || 'see QA.md', auto_correction: AUTO[e.issue] || 'none',
      _frames: e.frames,
    });
  }
  for (const r of extra) out.push({ shot: r.shot ?? (shotOf(Math.max(0, Math.round((r.t_start - t0) * FPS))) + 1), category: CATEGORY[r.issue] || r.issue, root_cause: r.root_cause || adapterCause(r.issue) || CAUSE[r.issue], recommended_correction: r.recommended_correction || FIX[r.issue], auto_correction: r.auto_correction || AUTO[r.issue] || 'none', ...r });
  out.sort((a, b) => rank(a.severity) - rank(b.severity) || a.t_start - b.t_start || String(a.character).localeCompare(String(b.character)));
  return out;
}

export function summary(recs) {
  const counts = Object.fromEntries(SEVERITIES.map((s) => [s, 0])); const byCat = {}; const byChar = {};
  for (const r of recs) {
    counts[r.severity]++;
    (byCat[r.category] ||= Object.fromEntries(SEVERITIES.map((s) => [s, 0])))[r.severity]++;
    (byChar[r.character] ||= Object.fromEntries(SEVERITIES.map((s) => [s, 0])))[r.severity]++;
  }
  return { counts, byCat, byChar };
}

const mmss = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
const esc = (s) => String(s ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');

export const CHECKLIST = [
  'Walking, full body from the FRONT: do the feet plant and roll heel-to-toe, is the step length right for the legs, do the hips shift onto the stance foot, do the arms swing opposite to the legs?',
  'Walking, full body from the SIDE: knee bend in swing, heel strike, push-off, head steady (no bob or bounce), body leans into a start and settles after a stop?',
  'Starts, stops and turns: does a step begin the walk and end it (no gliding into or out of a walk, no spin on the spot)?',
  'Sitting down / standing up (or the stand-in the film uses): do the hips go back and down over the feet, hands to the seat or knees, thighs on the seat, weight forward to rise?',
  'Carrying the baby: both hands under him, elbows bent and close to the body, baby against the chest, body leaning back a little to balance the load?',
  'Laying down and lifting: knees bend and the hips go back (not a bow from the waist with straight arms), the baby is lowered by the body, the hands slide out without passing through him?',
  'Standing idle: weight shifts from one leg to the other, breathing, small hand and head changes, nothing that loops or freezes?',
  'Arms at rest: elbows a little bent, hands near the body, no straight splayed arms, no mirrored pose between two people?',
  'Gaze: eyes move first, the head follows, the chest last; people look at each other when they share a moment; nobody stares into the lens by accident?',
  'Contacts: hands touch what they hold (no gap, no passing through); nothing hovers beside an object?',
  'Clothes: are the knees and legs readable under robes in walks and bends?',
  'Overall: from a normal viewing distance, does each person read as a living person and not a puppet? (the lead names the 3 worst moments with timestamps)',
];

export function markdown(R) {
  const L = [];
  L.push(`# Motion QA: episode ${R.episode}: ${R.status}${R.partial ? ` (PARTIAL: ${R.partial})` : ''}`, '');
  L.push(`Stage ${R.stage} via adapter \`${R.adapter}\`; ${R.frames} frames at ${FPS} Hz (${R.range.map((x) => x.toFixed(2)).join('-')} s); made ${R.at} in ${R.runtimeS} s.`);
  L.push(`Fingerprint: direction ${R.fingerprint.direction || 'n/a (server not reachable)'}, build ${R.fingerprint.build || 'n/a'}, sources ${R.fingerprint.sources}, tool ${R.fingerprint.tool}, config ${R.fingerprint.config || 'none'}.`);
  L.push(`Gate: ${R.humanMotion ? 'this film declares humanMotion, so a delivered preview needs this report PASSING and up to date' : 'this film does not declare humanMotion: the report is advisory (not a preview gate)'}.`, '');
  L.push(`**${R.counts.critical} critical, ${R.counts.high} high, ${R.counts.medium} medium, ${R.counts.low} low.** Exit code is non-zero while any critical or high remains.`, '');
  L.push('## Summary per category', '', '| Category | critical | high | medium | low |', '|---|---|---|---|---|');
  for (const [c, v] of Object.entries(R.byCategory).sort((a, b) => b[1].critical - a[1].critical || b[1].high - a[1].high || a[0].localeCompare(b[0]))) L.push(`| ${c} | ${v.critical} | ${v.high} | ${v.medium} | ${v.low} |`);
  L.push('', '## Summary per character', '', '| Character | critical | high | medium | low |', '|---|---|---|---|---|');
  for (const [c, v] of Object.entries(R.byCharacter)) L.push(`| ${c} | ${v.critical} | ${v.high} | ${v.medium} | ${v.low} |`);
  L.push('', '## Key measures per character', '');
  for (const [c, s] of Object.entries(R.stats)) {
    L.push(`- **${c}** (leg ${(s.leg * 100).toFixed(1)} cm, arm ${(s.arm * 100).toFixed(1)} cm, height ${s.height} m): standing ${(s.standingShare * 100).toFixed(1)}% of frames; planted-foot slides (> 5 mm per stance) L ${s.slidesLeft} / R ${s.slidesRight} of ${s.stancesLeft} / ${s.stancesRight} stances (${s.slidesFastLeft + s.slidesFastRight} with a peak over 5 cm/s, the audit's measure); elbow at/under ${T.elbowLock} deg in ${(s.elbowLockStanding * 100).toFixed(0)}% of standing frames (both arms ${(s.elbowLockBothStanding * 100).toFixed(0)}%), elbow p50 L ${s.elbowP50.Left.toFixed(1)} / R ${s.elbowP50.Right.toFixed(1)} deg; head peak ${s.headPeak.toFixed(0)} deg/s (${s.headOver300} frames > ${T.head.high}); root accel peak ${s.peakAccel.toFixed(2)} m/s^2; gaze shifts with an eye lead ${s.eyeLed ?? 'n/a'} / ${s.gazeShifts ?? 'n/a'}; gestures ${s.gestures} (${s.gesturesPerMin.toFixed(1)}/min)${s.cadenceSlope != null ? `; cadence-speed slope ${s.cadenceSlope.toFixed(2)}` : ''}.`);
    if (s.romPeak) L.push(`  - joint range used (peak deg): ${Object.entries(s.romPeak).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    if (s.walks?.length) L.push(`  - walks (t, m/s, steps/s vs predicted, step cm, step/leg, Froude): ${s.walks.map((w) => `${w.t[0]}-${w.t[1]} s ${w.v} m/s ${w.cadence} vs ${w.pred}, ${w.stepCm} cm, ${w.stepLeg}, ${w.froude}`).join('; ')}`);
  }
  L.push('', '## Character collisions (from the clipping gate)', '', R.clipping, '');
  L.push(`## Findings (${R.records.length}), sorted by severity then time`, '', '| # | Sev | Shot | Time | Character | Category | Measured | Threshold | Root cause | Recommended correction | Auto-correction |', '|---|---|---|---|---|---|---|---|---|---|---|');
  R.records.forEach((r, i) => L.push(`| ${i + 1} | ${r.severity} | ${r.shot} | ${mmss(r.t_start)}-${mmss(r.t_end)} | ${esc(r.character)} | ${esc(r.category)} | ${esc(r.measured)} | ${esc(r.threshold)} | ${esc(r.root_cause)} | ${esc(r.recommended_correction)} | ${esc(r.auto_correction)} |`));
  L.push('', '## Not measured by numbers (visual review)', '', ...R.notMeasured.map((x) => `- ${x}`));
  L.push('', '---', '', '**This tool never approves animation quality.** A PASS means only that no measured value is over a critical or high threshold. A human visual review of the');
  L.push('full film is required before anyone may call the motion approved. The lead answers every question below in the review notes (yes/no + timestamp of the worst moment):', '');
  CHECKLIST.forEach((q, i) => L.push(`${i + 1}. ${q}`));
  L.push('');
  return L.join('\n');
}
