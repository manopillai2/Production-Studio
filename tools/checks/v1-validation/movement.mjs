// NATURAL MOVEMENT: gait against leg length (Froude), cadence by age class, speed-scaled capture (time-warped or stretched mocap),
// pelvis rotation / obliquity / bob, weight transfer, swing-knee flexion, turn rate, crouches (knees carry the descent), people moving
// in unison or lockstep, and repetitive idles. Input: the frame format of README.md. Output: result() of util.mjs.
import { MOVE, ageOf } from './thresholds.mjs';
import { D, sub, dot, hdist, angDeg, wrapDeg, median, mean, std, pp, corr, detrend, runs, finding, mergeFindings, result, timeline, r2, r1 } from './util.mjs';

const G = 9.81;
export const predictStep = (leg, v) => 1.15 * leg * Math.pow(Math.max(1e-4, (v * v) / (G * leg)), 0.3); // Alexander 1984: stride/leg = 2.3 Fr^0.3

export function check(frames, meta) {
  const { fps, n, tOf } = timeline(frames, meta); const out = []; const numbers = {}; const notMeasured = [];
  if (n < 2) return result('movement', { measured: false, notMeasured: ['no frames'] });
  const ids = Object.keys(meta.people || {}).filter((id) => frames[0].people?.[id]);
  const sig = {}; const strikesOf = {};
  for (const id of ids) {
    const P = meta.people[id]; const age = ageOf(P.height || 1.6, P.kind); const leg = P.leg || 0.85 * (P.height || 1.6) * 0.53;
    const F = (i) => frames[i].people[id]; const J = (i, b) => F(i)?.j?.[b];
    const ok = (i) => !!F(i)?.j?.Hips; const num = (numbers[id] = { age, leg: r2(leg) });
    // root speed from the hips (0.25 s window)
    const w = Math.max(1, Math.round(MOVE.smoothS * fps / 2)); const speed = new Float32Array(n);
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - w), b = Math.min(n - 1, i + w); if (!ok(a) || !ok(b)) continue; const d = hdist(J(a, 'Hips'), J(b, 'Hips')); const jump = d / ((b - a) / fps || 1) > 6; speed[i] = jump ? 0 : d / ((b - a) / fps || 1); }
    const walking = (i) => speed[i] > MOVE.walkSpeed; const standing = (i) => speed[i] < 0.04;
    // contact per side: the engine's stance when it has one, else the sole height
    const soleH = (i, s) => { const f = F(i); if (!f?.j?.[`${s}Foot`]) return 9; const g = f.g?.[s] || [0, 0]; return Math.min(f.j[`${s}Foot`][1] - g[0] - (P.ankleY ?? 0.08), (f.j[`${s}ToeBase`]?.[1] ?? 9) - g[1] - (P.toeY ?? 0.03)); };
    const heelH = (i, s) => { const f = F(i); const g = f?.g?.[s] || [0, 0]; return f?.j?.[`${s}Foot`] ? f.j[`${s}Foot`][1] - g[0] - (P.ankleY ?? 0.08) : 9; };
    const onG = (i, s) => (F(i)?.stance ? !!F(i).stance[s] : soleH(i, s) < 0.02);
    const strikes = { Left: [], Right: [] }; for (const s of ['Left', 'Right']) for (let i = 1; i < n; i++) if (onG(i, s) && !onG(i - 1, s)) strikes[s].push(i);
    strikesOf[id] = [...strikes.Left, ...strikes.Right].sort((a, b) => a - b);
    const kneeFlex = (i, s) => { const h = J(i, `${s}UpLeg`), k = J(i, `${s}Leg`), a = J(i, `${s}Foot`); return h && k && a ? 180 - angDeg(sub(h, k), sub(a, k)) : null; };
    const left = (i) => { const h = F(i).heading; return [Math.cos(h), 0, -Math.sin(h)]; };
    // ---------------------------------------------- walks
    const walks = runs(n, walking, Math.round(MOVE.walkMinDur * fps)); const rows = [];
    for (const [a, b] of walks) {
      const t0 = tOf(a), t1 = tOf(b); const v = mean(Array.from(speed.slice(a, b + 1))); const all = strikesOf[id].filter((i) => i >= a && i <= b);
      const row = { t: [r2(t0), r2(t1)], v: r2(v) }; rows.push(row);
      if (all.length >= 3) {
        const cad = (all.length - 1) / ((all.at(-1) - all[0]) / fps); const step = v / cad; const pred = predictStep(leg, v); const ratio = step / pred;
        Object.assign(row, { cadence: r2(cad), stepCm: r1(step * 100), predStepCm: r1(pred * 100), stepRatio: r2(ratio), froude: r2((v * v) / (G * leg)) });
        const S = MOVE.stepRatio; const sev = ratio < S.lowHigh || ratio > S.highHigh ? 'high' : ratio < S.lowMed || ratio > S.highMed ? 'medium' : null;
        if (sev) out.push(finding({ t0, t1, who: id, issue: 'stride-vs-leg', severity: sev, value: ratio, measured: `${r1(step * 100)} cm steps at ${r2(v)} m/s, leg ${r1(leg * 100)} cm: ${r2(ratio)}x the Froude prediction (${r1(pred * 100)} cm, ${r2(v / pred)} steps/s)`, threshold: `step ${S.lowMed}-${S.highMed}x the leg-length prediction (Alexander 1984); high outside ${S.lowHigh}-${S.highHigh}` }));
        const [lo, hi] = MOVE.cadence[age] || MOVE.cadence.adult; const sl = MOVE.cadence.slack;
        if (cad < lo || cad > hi) out.push(finding({ t0, t1, who: id, issue: 'cadence-for-age', severity: cad < lo * (1 - sl) || cad > hi * (1 + sl) ? 'high' : 'medium', value: cad, measured: `${r2(cad)} steps/s (${Math.round(cad * 60)}/min) for a ${age}`, threshold: `${lo}-${hi} steps/s for a ${age} (Perry & Burnfield 2010; Sutherland 1980)` }));
      } else row.steps = all.length;
      // pelvis rotation, obliquity, bob, sway and weight transfer
      const yaw = [], list = [], hy = [], lat = [], side = [];
      for (let i = a; i <= b; i++) { const f = F(i); yaw.push(wrapDeg(f.pelvisYaw - f.heading * D)); if (f.pelvisList != null) list.push(f.pelvisList); hy.push(f.j.Hips[1]); const L = onG(i, 'Left'), R = onG(i, 'Right'); const mid = [(f.j.LeftFoot[0] + f.j.RightFoot[0]) / 2, 0, (f.j.LeftFoot[2] + f.j.RightFoot[2]) / 2]; lat.push(dot(sub([f.j.Hips[0], 0, f.j.Hips[2]], mid), left(i))); side.push(L && !R ? 1 : R && !L ? -1 : 0); }
      if (b - a + 1 >= 2 * fps) {
        row.pelvisYaw = r1(pp(detrend(unwrap(yaw)))); row.pelvisList = list.length ? r1(pp(detrend(list))) : null; row.bobLeg = r2(pp(detrend(hy)) / leg); row.sway = r1(pp(detrend(lat)) * 100); row.transfer = r2(corr(detrend(lat), side));
        if (row.pelvisYaw < MOVE.pelvisYaw.med) out.push(finding({ t0, t1, who: id, issue: 'pelvis-rotation', severity: 'medium', value: row.pelvisYaw, measured: `pelvis turns ${row.pelvisYaw} deg p-p while walking`, threshold: `>= ${MOVE.pelvisYaw.med} deg p-p (normal ~8-10 deg, Perry)` }));
        if (row.pelvisList != null && row.pelvisList < MOVE.pelvisList.med) out.push(finding({ t0, t1, who: id, issue: 'pelvis-obliquity', severity: 'medium', value: row.pelvisList, measured: `pelvis tilts ${row.pelvisList} deg p-p side to side`, threshold: `>= ${MOVE.pelvisList.med} deg p-p (normal ~8 deg, Perry)` }));
        if (row.bobLeg < MOVE.bob.med) out.push(finding({ t0, t1, who: id, issue: 'no-vertical-bob', severity: 'medium', value: row.bobLeg, measured: `hips rise and fall ${r1(pp(detrend(hy)) * 100)} cm p-p (${row.bobLeg} of the leg): a gliding walk`, threshold: `>= ${MOVE.bob.med} of the leg (~5%, Gard & Childress 1997)` }));
        const sw = 2 * (P.hipX || leg * 0.12); if (pp(detrend(lat)) / sw < MOVE.sway.med) out.push(finding({ t0, t1, who: id, issue: 'weight-transfer', severity: 'low', value: pp(detrend(lat)) / sw, measured: `pelvis sways ${row.sway} cm p-p (${r2(pp(detrend(lat)) / sw)} of the step width)`, threshold: `>= ${MOVE.sway.med} of the step width` }));
        if (side.some((x) => x) && row.transfer < MOVE.transferCorr) out.push(finding({ t0, t1, who: id, issue: 'weight-transfer', severity: 'medium', value: row.transfer, measured: `pelvis does not shift over the stance foot (corr ${row.transfer})`, threshold: `corr(lateral pelvis, stance side) >= ${MOVE.transferCorr}` }));
      }
      // swing knee flexion (per side, frames where that foot is off the ground)
      // swing = the foot travels (> 0.25 m/s horizontally): a stiff, scuffing leg that never leaves the 2 cm band is still measured
      const fsp = (i, s) => (i > 0 && J(i, `${s}Foot`) && J(i - 1, `${s}Foot`) ? hdist(J(i, `${s}Foot`), J(i - 1, `${s}Foot`)) * fps : 0);
      for (const s of ['Left', 'Right']) { let peak = 0; let swings = 0; for (let i = a; i <= b; i++) if (fsp(i, s) > 0.25 || (!onG(i, s) && heelH(i, s) > 0.01)) { swings++; const k = kneeFlex(i, s); if (k != null) peak = Math.max(peak, k); }
        if (swings >= fps * 0.3) { row[`swingKnee${s[0]}`] = r1(peak); const sev = peak < MOVE.swingKnee.high ? 'high' : peak < MOVE.swingKnee.med ? 'medium' : null; if (sev) out.push(finding({ t0, t1, who: id, issue: 'stiff-knee', severity: sev, value: peak, measured: `${s.toLowerCase()} knee bends at most ${r1(peak)} deg in swing`, threshold: `>= ${MOVE.swingKnee.med} deg peak swing flexion (~60 deg, Kadaba 1990)` })); } }
    }
    num.walks = rows;
    // speed-scaled capture: playback time scale and route stretch from the engine; constant step across speeds from the frames
    const rate = P.playRate; const kind = age;
    for (const wk of P.walks || []) {
      const dr = Math.abs((rate ?? 1) - 1); const adultOnKid = wk.clipAge === 'adult' && kind !== 'adult';
      if (dr > MOVE.playRate.med) out.push(finding({ t0: wk.from, t1: wk.to, who: id, issue: 'speed-scaled-capture', severity: dr > MOVE.playRate.high || adultOnKid ? 'high' : 'medium', value: rate, measured: `walk clip ${wk.clip} (${wk.clipAge || 'age ?'} capture) played x${r2(rate)} in time${adultOnKid ? ': an adult capture time-scaled for a ' + kind : ''}`, threshold: `capture played at x1 +-${MOVE.playRate.med} (time-warped gait reads as fast-forward); a ${kind} uses a ${kind} capture` }));
      else if (adultOnKid) out.push(finding({ t0: wk.from, t1: wk.to, who: id, issue: 'age-of-capture', severity: 'medium', value: 1, measured: `walk clip ${wk.clip} is an adult capture on a ${kind}`, threshold: `a ${kind} walks with an age-appropriate capture` }));
      const dk = Math.abs((wk.k ?? 1) - 1); if (dk > MOVE.routeK.med) out.push(finding({ t0: wk.from, t1: wk.to, who: id, issue: 'stretched-stride', severity: dk > MOVE.routeK.high ? 'high' : 'medium', value: wk.k, measured: `route / captured distance k = ${wk.k}: every stride ${(wk.k > 1 ? 'stretched' : 'squeezed')} ${Math.round(dk * 100)}%`, threshold: `k 1 +-${MOVE.routeK.med}` }));
    }
    num.playRate = rate ?? null;
    { const ok2 = rows.filter((r) => r.stepCm); if (ok2.length >= 3) { const vs = ok2.map((r) => r.v); const st = ok2.map((r) => r.stepCm); const cv = std(st) / (mean(st) || 1);
      num.stepCv = r2(cv); if (Math.max(...vs) / Math.min(...vs) >= MOVE.scaledSpeedRange && cv < MOVE.scaledCv) out.push(finding({ t0: tOf(walks[0][0]), t1: tOf(walks.at(-1)[1]), who: id, issue: 'speed-scaled-capture', severity: 'medium', value: cv, measured: `the same ${r1(mean(st))} cm step (CV ${r2(cv)}) at ${r2(Math.min(...vs))}-${r2(Math.max(...vs))} m/s: only the cadence changes`, threshold: `step length grows with speed (CV >= ${MOVE.scaledCv} over a ${MOVE.scaledSpeedRange}x speed range; step ~ v^0.5, Grieve & Gear 1966)` })); } }
    // turn rate (root heading)
    { const h = unwrap(frames.map((f) => (f.people[id]?.heading ?? 0) * D)); const rate2 = new Float32Array(n); const k = Math.max(1, Math.round(0.1 * fps));
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - k), b = Math.min(n - 1, i + k); rate2[i] = Math.abs(h[b] - h[a]) / ((b - a) / fps || 1); }
      num.turnRateP99 = r1(pctl(rate2, 0.99));
      for (const [a, b] of runs(n, (i) => rate2[i] > MOVE.turnRate.med, Math.round(MOVE.turnRate.dur * fps))) { let wv = 0; for (let i = a; i <= b; i++) wv = Math.max(wv, rate2[i]); out.push(finding({ t0: tOf(a), t1: tOf(b), who: id, issue: 'turn-rate', severity: wv >= MOVE.turnRate.high ? 'high' : 'medium', value: wv, measured: `body turns at ${Math.round(wv)} deg/s${walking(a) ? ' while walking' : ''}`, threshold: `<= ${MOVE.turnRate.med} deg/s (high >= ${MOVE.turnRate.high}; a 90 deg step turn takes ~1-1.5 s)` })); } }
    // crouches: the hips go down by the knees, not by the root; not a drop
    { const hh = frames.map((f, i) => { const p = f.people[id]; if (!p?.j?.Hips) return null; const g = Math.min(p.g?.Left?.[0] ?? 0, p.g?.Right?.[0] ?? 0); return p.j.Hips[1] - g; });
      const base = median(hh.filter((x, i) => x != null && standing(i))) ?? median(hh); const drop = Math.max(MOVE.crouch.drop * leg, 0.05); const crouches = [];
      if (base != null) for (const [a, b] of runs(n, (i) => hh[i] != null && hh[i] < base - drop && !walking(i), Math.round(0.3 * fps))) {
        let bot = a; for (let i = a; i <= b; i++) if (hh[i] < hh[bot]) bot = i; let s0 = a; while (s0 > 0 && hh[s0 - 1] != null && hh[s0 - 1] < base - drop * 0.25) s0--; const desc = (bot - s0) / fps;
        const kf = Math.max(kneeFlex(bot, 'Left') ?? 0, kneeFlex(bot, 'Right') ?? 0); const xs = [], ys = []; for (let i = s0; i <= b; i++) { xs.push(hh[i]); ys.push(-Math.max(kneeFlex(i, 'Left') ?? 0, kneeFlex(i, 'Right') ?? 0)); } const c = corr(xs, ys);
        crouches.push({ t: [r2(tOf(s0)), r2(tOf(b))], dropCm: r1((base - hh[bot]) * 100), knee: r1(kf), descentS: r2(desc), corr: r2(c) });
        if (kf < MOVE.crouch.knee) out.push(finding({ t0: tOf(s0), t1: tOf(b), who: id, issue: 'crouch-knees', severity: 'high', value: kf, measured: `hips ${r1((base - hh[bot]) * 100)} cm down with the knees bent only ${r1(kf)} deg`, threshold: `a crouch bends the knees >= ${MOVE.crouch.knee} deg` }));
        if (desc < MOVE.crouch.minDur) out.push(finding({ t0: tOf(s0), t1: tOf(bot), who: id, issue: 'crouch-drop', severity: 'medium', value: desc, measured: `goes down ${r1((base - hh[bot]) * 100)} cm in ${r2(desc)} s`, threshold: `>= ${MOVE.crouch.minDur} s descent (no drop; anticipation and control)` }));
        if (c < MOVE.crouch.corr) out.push(finding({ t0: tOf(s0), t1: tOf(b), who: id, issue: 'crouch-coordination', severity: 'medium', value: c, measured: `hip height and knee bend move together only at corr ${r2(c)}`, threshold: `corr(hip height, -knee flexion) >= ${MOVE.crouch.corr} (the legs carry the descent)` }));
      }
      num.crouches = crouches; }
    // repetitive idle (standing)
    for (const [a, b] of runs(n, standing, MOVE.idle.minWin * fps)) {
      const ch = [[], [], [], [], [], [], [], []];
      for (let i = a; i <= b; i++) { const f = F(i); const l = left(i); const h = f.heading; const fw = [Math.sin(h), 0, Math.cos(h)]; const p = f.j.Hips; const hl = sub(f.j.LeftHand, p), hr = sub(f.j.RightHand, p), hd = sub(f.j.Head, p); ch[0].push(dot(hl, fw)); ch[1].push(dot(hl, l)); ch[2].push(hl[1]); ch[3].push(dot(hr, fw)); ch[4].push(dot(hr, l)); ch[5].push(hr[1]); ch[6].push(dot(hd, l)); ch[7].push(dot(hd, fw)); }
      const live = ch.map(detrend).filter((x) => std(x) > 0.004); if (!live.length) continue;
      let best = 0, lag = 0; for (let L = MOVE.idle.lagMin * fps; L <= Math.min(MOVE.idle.lagMax * fps, Math.floor((b - a + 1) / 2)); L += 2) { let s = 0; for (const x of live) s += corr(x.slice(0, x.length - L), x.slice(L)); s /= live.length; if (s > best) { best = s; lag = L; } }
      if (best > MOVE.idle.corr) out.push(finding({ t0: tOf(a), t1: tOf(b), who: id, issue: 'repetitive-idle', severity: 'medium', value: best, measured: `standing motion repeats every ${r1(lag / fps)} s (autocorrelation ${r2(best)})`, threshold: `no loop shorter than ${MOVE.idle.lagMax} s (autocorrelation <= ${MOVE.idle.corr})` }));
    }
    // limb-speed signal for the unison test (hands and feet relative to the hips)
    const s = new Float32Array(n); for (let i = 1; i < n; i++) { if (!ok(i) || !ok(i - 1)) continue; let v = 0; for (const b of ['LeftHand', 'RightHand', 'LeftFoot', 'RightFoot', 'Head']) { const p = sub(J(i, b), J(i, 'Hips')), q = sub(J(i - 1, b), J(i - 1, 'Hips')); v += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); } s[i] = v * fps; }
    sig[id] = s;
  }
  // pairs: unison (limb-speed correlation) and lockstep (foot strikes together)
  const W = MOVE.unison.win * fps, step = MOVE.unison.step * fps; const pairs = [];
  for (let x = 0; x < ids.length; x++) for (let y = x + 1; y < ids.length; y++) {
    const A = ids[x], B = ids[y]; let worst = 0;
    for (let a = 0; a + W <= n; a += step) { const u = Array.from(sig[A].slice(a, a + W)), v = Array.from(sig[B].slice(a, a + W)); if (std(u) < 0.05 || std(v) < 0.05) continue; const c = corr(u, v); worst = Math.max(worst, c); if (c > MOVE.unison.corr) out.push(finding({ t0: tOf(a), t1: tOf(a + W - 1), who: `${A}+${B}`, issue: 'unison', severity: 'medium', value: c, measured: `${A} and ${B} move limbs in unison (corr ${r2(c)} over ${MOVE.unison.win} s)`, threshold: `corr <= ${MOVE.unison.corr} (people never move as copies)` })); }
    const sa = strikesOf[A] || [], sb = strikesOf[B] || []; let run = 0, from = null;
    for (const i of sa) { const m = sb.some((j) => Math.abs(j - i) <= MOVE.lockstep.dt); if (m) { run++; if (from == null) from = i; } else { if (run >= MOVE.lockstep.steps) out.push(finding({ t0: tOf(from), t1: tOf(i), who: `${A}+${B}`, issue: 'lockstep', severity: 'medium', value: run, measured: `${run} consecutive foot strikes of ${A} and ${B} within ${MOVE.lockstep.dt} frames`, threshold: `< ${MOVE.lockstep.steps} strikes in lockstep` })); run = 0; from = null; } }
    pairs.push({ pair: `${A}+${B}`, maxLimbCorr: r2(worst) });
  }
  numbers.pairs = pairs;
  if (!ids.length) notMeasured.push('no people in the frames');
  notMeasured.push('Anticipation and follow-through quality are judged in 12 fps strips (only their symptoms are measured: crouch timing, turn rate, pops in motion-qa).');
  return result('movement', { findings: mergeFindings(out), numbers, notMeasured, measured: ids.length > 0 });
}
function unwrap(xs) { const o = []; let off = 0; for (let i = 0; i < xs.length; i++) { if (i) { const d = xs[i] + off - o[i - 1]; if (d > 180) off -= 360; else if (d < -180) off += 360; } o.push(xs[i] + off); } return o; }
function pctl(arr, q) { const s = Array.from(arr).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.round(q * (s.length - 1)))] : 0; }
