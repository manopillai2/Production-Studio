// FOOT SLIDING: a planted foot (the heel or toe point within 2 cm of the floor, not swinging) must not travel. Per frame the slide is the SMALLER
// horizontal move of the heel and toe points that are down in both frames (a foot rolling over its toe is not a slide); per stance
// the stance's slide is the largest drift from the plant position. Also: a flat planted foot that spins (yaw) and animal paws / hooves that slide. Output: result() of util.mjs.
import { FEET } from './thresholds.mjs';
import { D, hdist, runs, finding, mergeFindings, result, timeline, r1, r2, sevOf } from './util.mjs';

export function check(frames, meta) {
  const { fps, n, tOf } = timeline(frames, meta); const out = []; const numbers = {};
  if (n < 2) return result('foot-sliding', { measured: false, notMeasured: ['no frames'] });
  const per24 = fps / 24; // metres per frame at fps -> per 24-fps frame
  const track = (who, key, pts, contactH, label, rootAt) => { // rootAt(i) -> body position (hips / root): a swing outruns the body // pts(i) -> [{ p:[x,y,z], h }] (heel, toe) or one point
    let planted = 0, skating = 0, worstFrame = 0, worstFrameAt = 0, stances = 0, slid = 0, worstStep = 0;
    const low = (i) => pts(i).some((q) => q && q.h < contactH);
    // horizontal speed of the lowest point: a low foot that travels faster than FEET.swingSpeed is a swing that skims the floor
    // (it ends the stance; reported as 'skims-floor'), not a planted foot. Slower travel while low is the slide this check measures.
    const spd = (i) => { if (i < 1) return 0; const P = pts(i), Q = pts(i - 1); let d = Infinity; for (let k = 0; k < P.length; k++) if (P[k] && Q[k]) d = Math.min(d, hdist(P[k].p, Q[k].p)); return Number.isFinite(d) && d < 0.3 ? d * fps : 0; };
    const body = (i) => { if (i < 1 || !rootAt) return 0; const a = rootAt(i), b = rootAt(i - 1); if (!a || !b) return 0; const d = hdist(a, b); return d < 0.3 ? d * fps : 0; };
    const swingAt = (i) => spd(i) > FEET.swingSpeed && spd(i) > 1.3 * body(i);
    const fast = (i) => swingAt(i) && (i + 1 >= n || swingAt(i + 1) || swingAt(i - 1));
    const down = (i) => low(i) && !fast(i);
    for (const [a, b] of runs(n, (i) => low(i) && fast(i), Math.round(0.25 * fps))) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, spd(i)); out.push(finding({ extra: { part: key }, t0: tOf(a), t1: tOf(b), who, issue: 'skims-floor', severity: 'low', value: w, measured: `${label} travels at ${r2(w)} m/s within ${contactH * 100} cm of the floor (no lift)`, threshold: `a stepping foot clears the floor (toe clearance ~1-2 cm adults, Winter 1992)` })); }
    for (const [a, b] of runs(n, down, FEET.minStance)) {
      // travel = the largest horizontal drift of the planted point from where it was planted (robust to sub-mm jitter over long stances)
      stances++; let travel = 0, peak = 0, peakAt = a, yaw0 = null, spin = 0; const anchor = pts(a).map((q) => (q && q.h < contactH ? q.p : null));
      for (let i = a + 1; i <= b; i++) {
        const P = pts(i), Q = pts(i - 1); let d = Infinity;
        for (let k = 0; k < P.length; k++) if (P[k] && Q[k] && P[k].h < contactH && Q[k].h < contactH) d = Math.min(d, hdist(P[k].p, Q[k].p));
        if (!Number.isFinite(d)) continue; if (d > 0.3) continue; // a cut or a teleport, not a slide (the clipping gate and continuity checks own those)
        planted++; const dn = d * per24; if (dn > FEET.perFrame.med) skating++; if (dn > peak) { peak = dn; peakAt = i; }
        let ex = Infinity; for (let k = 0; k < P.length; k++) { if (P[k] && P[k].h < contactH && !anchor[k]) anchor[k] = P[k].p; if (P[k] && anchor[k] && P[k].h < contactH) ex = Math.min(ex, hdist(P[k].p, anchor[k])); } if (Number.isFinite(ex) && ex > travel) travel = ex;
        if (P.length === 2 && P[0] && P[1] && P[0].h < contactH && P[1].h < contactH) { const y = Math.atan2(P[1].p[0] - P[0].p[0], P[1].p[2] - P[0].p[2]) * D; if (yaw0 == null) yaw0 = y; else spin = Math.max(spin, Math.abs(((y - yaw0 + 540) % 360) - 180)); }
      }
      if (peak > worstFrame) { worstFrame = peak; worstFrameAt = tOf(peakAt); } if (travel > worstStep) worstStep = travel;
      const sev = sevOf(travel, FEET.perStep); if (sev) { slid++; out.push(finding({ extra: { part: key }, t0: tOf(a), t1: tOf(b), who, issue: 'foot-slide', severity: sev, value: travel, measured: `${label} drifts ${r1(travel * 100)} cm from where it planted, in one stance of ${r2((b - a + 1) / fps)} s (peak ${r1(peak * 100)} cm/frame)`, threshold: `<= ${FEET.perStep.med * 100} cm per stance (high >= ${FEET.perStep.high * 100}, critical >= ${FEET.perStep.critical * 100}); <= ${FEET.perFrame.med * 100} cm per 24-fps frame` })); }
      else if (peak > FEET.perFrame.high) out.push(finding({ extra: { part: key }, t0: tOf(peakAt - 1), t1: tOf(peakAt), who, issue: 'foot-slip', severity: 'medium', value: peak, measured: `${label} jumps ${r1(peak * 100)} cm in one frame while planted`, threshold: `<= ${FEET.perFrame.high * 100} cm per 24-fps frame` }));
      if (spin > FEET.spin.med) out.push(finding({ extra: { part: key }, t0: tOf(a), t1: tOf(b), who, issue: 'foot-spin', severity: spin > FEET.spin.high ? 'high' : 'medium', value: spin, measured: `${label} turns ${r1(spin)} deg flat on the floor`, threshold: `a flat planted foot turns <= ${FEET.spin.med} deg (pivots happen on the ball, heel up)` }));
    }
    const ratio = planted ? skating / planted : 0;
    if (planted > fps && ratio > FEET.skateRatio) out.push(finding({ extra: { part: key }, t0: tOf(0), t1: tOf(n - 1), who, issue: 'skating-ratio', severity: 'medium', value: ratio, measured: `${label}: ${r1(ratio * 100)}% of planted frames slide > ${FEET.perFrame.med * 100} cm/frame`, threshold: `<= ${FEET.skateRatio * 100}% of planted frames` }));
    (numbers[who] ||= {})[key] = { stances, slidingStances: slid, worstStepCm: r1(worstStep * 100), worstFrameCm: r1(worstFrame * 100), worstFrameAt: r2(worstFrameAt), skatingPct: r1(ratio * 100) };
  };
  for (const id of Object.keys(meta.people || {})) {
    if (!frames[0].people?.[id]) continue; const P = meta.people[id];
    for (const s of ['Left', 'Right']) track(id, s, (i) => { const f = frames[i].people[id]; if (!f?.j?.[`${s}Foot`]) return [null, null]; const g = f.g?.[s] || [0, 0]; const a = f.j[`${s}Foot`], t = f.j[`${s}ToeBase`]; return [{ p: a, h: a[1] - g[0] - (P.ankleY ?? 0.08) }, t ? { p: t, h: t[1] - g[1] - (P.toeY ?? 0.03) } : null]; }, FEET.contact, `${s.toLowerCase()} foot`, (i) => frames[i].people[id]?.j?.Hips);
  }
  for (const id of Object.keys(meta.animals || {})) {
    const a0 = frames[0].animals?.[id]; if (!a0 || !Object.keys(a0.feet || {}).length) continue;
    for (const k of Object.keys(a0.feet)) track(id, k, (i) => { const a = frames[i].animals?.[id]; if (!a || a.posture === 'lie' || a.posture === 'curl') return [null]; return [{ p: a.feet[k], h: a.footH[k] }]; }, FEET.contact, `${k} ${a0.species === 'cow' || a0.species === 'sheep' ? 'hoof' : 'paw'}`, (i) => frames[i].animals?.[id]?.root);
  }
  return result('foot-sliding', { findings: mergeFindings(out, 0.1), numbers, notMeasured: ['Feet hidden under a robe still count (the slide is in the skeleton); whether it is visible is the strip review.'] });
}
