// EYE TRACKING: every declared look target (the stage's look layer: baby, a person, an animal, a gift, the star) is checked frame by
// frame: hit rate of the gaze (eyes when the eye direction is measured, else the head) after it had time to settle, the time it takes
// to reach a new target, whether the eyes follow the target at all (or wander on their own), eye-in-head range, neck rotation, head
// speed and head shaking. Output: result() of util.mjs.
import { GAZE } from './thresholds.mjs';
import { D, sub, angDeg, wrapDeg, dist, runs, finding, mergeFindings, result, timeline, r1, r2, corr, std, median } from './util.mjs';

const yaw = (v) => Math.atan2(v[0], v[2]) * D;
export function check(frames, meta) {
  const { fps, n, tOf, cutPair } = timeline(frames, meta); const out = []; const numbers = {};
  if (n < 2) return result('gaze', { measured: false, notMeasured: ['no frames'] });
  let any = false;
  for (const id of Object.keys(meta.people || {})) {
    const F = (i) => frames[i].people?.[id]; if (!F(0)) continue; const num = (numbers[id] = {});
    // switches: the target name changes, or its point jumps
    const has = (i) => { const g = F(i)?.gaze; return g && g.w >= 0.5 && g.p; };
    let since = new Float32Array(n).fill(-1); let lastName = null, lastP = null, t0 = 0;
    const switches = [];
    for (let i = 0; i < n; i++) { const g = has(i) ? F(i).gaze : null; const name = g ? g.name ?? 'target' : null;
      if (name !== lastName || (g && lastP && dist(g.p, lastP) > 0.35)) { t0 = tOf(i); if (g) switches.push(i); lastName = name; }
      lastP = g ? g.p : null; since[i] = g ? tOf(i) - t0 : -1; }
    const useEye = F(0).eye != null; const tol = useEye ? GAZE.hitEye : GAZE.hitHead;
    const err = new Float32Array(n).fill(NaN), herr = new Float32Array(n).fill(NaN);
    for (let i = 0; i < n; i++) { if (!has(i)) continue; const f = F(i); const d = sub(f.gaze.p, f.head.p); herr[i] = angDeg(f.head.fwd, d); err[i] = useEye && f.eye ? angDeg(f.eye, d) : herr[i]; }
    const settled = (i) => since[i] >= GAZE.settle && Number.isFinite(err[i]);
    let s = 0, hit = 0, hHit = 0; for (let i = 0; i < n; i++) if (settled(i)) { s++; if (err[i] <= tol) hit++; if (herr[i] <= GAZE.hitHead) hHit++; }
    if (s) { any = true; const rate = hit / s; Object.assign(num, { targetFrames: s, hitRate: r2(rate), headHitRate: r2(hHit / s), gazeFrom: useEye ? 'eyes' : 'head', tolDeg: tol, medianErrDeg: r1(median(Array.from(err).filter(Number.isFinite))) });
      if (rate < GAZE.hitRate.med) out.push(finding({ t0: tOf(0), t1: tOf(n - 1), who: id, issue: 'gaze-hit-rate', severity: rate < GAZE.hitRate.high && !(meta.eyeEstimated && hHit / s >= GAZE.hitRate.med) ? 'high' : 'medium', value: rate, measured: `${useEye ? (meta.eyeEstimated ? 'eyes (estimated from shape keys)' : 'eyes') : 'head'} on the declared target in ${Math.round(rate * 100)}% of settled frames (head within ${GAZE.hitHead} deg: ${Math.round(hHit / s * 100)}%)`, threshold: `>= ${GAZE.hitRate.med * 100}% within ${tol} deg (${useEye ? 'eyes' : 'head'})` }));
      for (const [a, b] of runs(n, (i) => settled(i) && err[i] > tol * 1.5, Math.round(1.0 * fps))) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, err[i]); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'gaze-off-target', severity: w > 45 && !(meta.eyeEstimated && herr[a] <= GAZE.hitHead) ? 'high' : 'medium', value: w, measured: `looks ${r1(w)} deg away from ${F(a).gaze.name || 'the target'} (${useEye ? 'eyes' : 'head'})`, threshold: `<= ${tol} deg once settled (${GAZE.settle} s)` })); }
    }
    // latency per switch
    const lat = [];
    for (const i0 of switches) { let k = i0; const lim = Math.min(n - 1, i0 + Math.round(3 * fps)); while (k <= lim && has(k) && !(err[k] <= tol)) k++; const L = k > lim || !has(k) ? Infinity : (k - i0) / fps; lat.push(L);
      if (L > GAZE.latency.med) out.push(finding({ t0: tOf(i0), t1: tOf(Math.min(k, lim)), shot: frames[i0].shot, who: id, issue: 'gaze-latency', severity: L > GAZE.latency.high ? 'high' : 'medium', value: Number.isFinite(L) ? L : 9, measured: Number.isFinite(L) ? `takes ${r2(L)} s to look at ${F(i0).gaze.name || 'the new target'}` : `never reaches ${F(i0).gaze.name || 'the new target'} within 3 s`, threshold: `<= ${GAZE.latency.med} s (eye-head gaze shifts 0.2-0.8 s, Freedman 2008)` })); }
    num.switches = switches.length; num.latencyMedianS = lat.length ? r2(median(lat.map((x) => (Number.isFinite(x) ? x : 9)))) : null;
    // do the eyes follow the target? (corr of eye yaw with the target's yaw in the head frame)
    if (useEye) { const ex = [], ty = []; for (let i = 0; i < n; i++) if (settled(i) && F(i).eyeYaw != null) { ex.push(F(i).eyeYaw); ty.push(wrapDeg(yaw(sub(F(i).gaze.p, F(i).head.p)) - yaw(F(i).head.fwd))); }
      if (ex.length > fps * 5 && std(ty) > 3) { const c = corr(ex, ty); num.eyeTargetCorr = r2(c); if (c < 0.3) out.push(finding({ t0: tOf(0), t1: tOf(n - 1), who: id, issue: 'eyes-not-tracking', severity: 'medium', value: c, measured: `eye yaw follows the target's direction at corr ${r2(c)}: the eyes wander on their own`, threshold: 'corr >= 0.3 (target-based eyes: the eyes lead and hold the target)' })); } }
    // eye range, neck, head speed, shaking
    if (useEye) for (const [a, b] of runs(n, (i) => Math.abs(F(i).eyeYaw ?? 0) > GAZE.eyeRange.med, Math.round(0.2 * fps))) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, Math.abs(F(i).eyeYaw)); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'eye-range', severity: w > GAZE.eyeRange.high ? 'high' : 'medium', value: w, measured: `eyes turned ${r1(w)} deg in the head`, threshold: `<= ${GAZE.eyeRange.med} deg (the head takes the rest; Guitton & Volle 1987)` })); }
    const neck = (i) => { const f = F(i); return f.chestYaw == null ? 0 : Math.abs(wrapDeg(yaw(f.head.fwd) - f.chestYaw)); };
    for (const [a, b] of runs(n, (i) => neck(i) > GAZE.neckYaw, Math.round(0.2 * fps))) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, neck(i)); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'neck-rotation', severity: 'high', value: w, measured: `head turned ${r1(w)} deg from the chest`, threshold: `<= ${GAZE.neckYaw} deg (cervical rotation)` })); }
    const hs = new Float32Array(n); for (let i = 1; i < n; i++) hs[i] = cutPair[i] && dist(F(i).head.p, F(i - 1).head.p) > 0.3 ? 0 : angDeg(F(i).head.fwd, F(i - 1).head.fwd) * fps;
    num.headSpeedMax = r1(Math.max(...hs));
    for (const [a, b] of runs(n, (i) => hs[i] > GAZE.headSpeed.high)) { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, hs[i]); out.push(finding({ t0: tOf(Math.max(0, a - 1)), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'head-snap', severity: w >= GAZE.headSpeed.critical ? 'critical' : 'high', value: w, measured: `head turns at ${Math.round(w)} deg/s`, threshold: `<= ${GAZE.headSpeed.high} deg/s` })); }
    { const hy = []; for (let i = 0; i < n; i++) { const f = F(i); hy.push(wrapDeg(yaw(f.head.fwd) - (f.chestYaw ?? yaw(f.head.fwd)))); } const ext = []; let dir = 0, last = hy[0], lastI = 0;
      for (let i = 1; i < n; i++) { const d = hy[i] - last; if (dir >= 0 && d < -GAZE.shake.amp) { ext.push(lastI); dir = -1; last = hy[i]; lastI = i; } else if (dir <= 0 && d > GAZE.shake.amp) { ext.push(lastI); dir = 1; last = hy[i]; lastI = i; } else if ((dir >= 0 && hy[i] > last) || (dir <= 0 && hy[i] < last)) { last = hy[i]; lastI = i; } }
      const W = Math.round(GAZE.shake.dur * fps); const rev = new Uint8Array(n); for (const e of ext) rev[e] = 1; const cnt = (i) => { let c = 0; for (let k = i; k < Math.min(n, i + W); k++) c += rev[k]; return c; };
      for (const [a, b] of runs(n, (i) => cnt(i) / GAZE.shake.dur > GAZE.shake.rate)) out.push(finding({ t0: tOf(a), t1: tOf(Math.min(n - 1, b + W)), shot: frames[a].shot, who: id, issue: 'head-shake', severity: 'medium', value: cnt(a) / GAZE.shake.dur, measured: `head yaw reverses ${cnt(a)} times in ${GAZE.shake.dur} s (>= ${GAZE.shake.amp} deg each)`, threshold: `<= ${GAZE.shake.rate} reversals per s (no unnecessary head shaking)` })); }
  }
  return result('gaze', { findings: mergeFindings(out), numbers, measured: any || Object.keys(numbers).length > 0, notMeasured: ['Gaze needs declared intent: frames without a look target are only checked for range, speed and shaking.', 'Eye direction from the eye-look shape keys uses an estimated degrees-per-weight (README); confirm with close stills.'] });
}
