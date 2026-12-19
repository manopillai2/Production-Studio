// FACIAL EXPRESSIONS: blink rate, blink length and the longest gap without a blink (per age class), blinks shared in unison by two
// people, frozen faces (no expression change over 8 s), expression variety, exaggerated expressions, non-singers mouthing, and
// LIP-SYNC of each singer against the vocal envelope (best lag by cross-correlation, correlation, coverage of the voiced frames).
// The baby: occasional blinks while the eyes are open. Output: result() of util.mjs.
import { FACE, ageOf } from './thresholds.mjs';
import { runs, finding, mergeFindings, result, timeline, r1, r2, r3, corr } from './util.mjs';

export function check(frames, meta) {
  const { fps, n, tOf } = timeline(frames, meta); const out = []; const numbers = {}; const notMeasured = [];
  if (n < 2) return result('faces', { measured: false, notMeasured: ['no frames'] });
  const dur = (n - 1) / fps; const blinkTimes = {}; let any = false;
  for (const id of Object.keys(meta.people || {})) {
    const F = (i) => frames[i].people?.[id]?.face; if (!F(0)) continue; any = true; const P = meta.people[id]; const age = ageOf(P.height || 1.6, P.kind); const num = (numbers[id] = { age });
    // blinks
    const bl = []; let closures = 0;
    for (const [a, b] of runs(n, (i) => (F(i)?.blink ?? 0) >= FACE.blinkClosed)) { const d = (b - a + 1) / fps; if (d <= FACE.blinkMax) { bl.push(tOf(a)); if (d < FACE.blinkMin) out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'blink-pop', severity: 'low', value: d, measured: `blink closed for ${r2(d)} s`, threshold: `${FACE.blinkMin}-${FACE.blinkMax} s (0.1-0.4 s, Caffier 2003)` })); } else closures++; }
    blinkTimes[id] = bl; const rate = bl.length / (dur / 60); const [lo, hi] = FACE.rate[age] || FACE.rate.adult;
    Object.assign(num, { blinks: bl.length, perMin: r1(rate), closures });
    if (rate < lo || rate > hi) out.push(finding({ t0: tOf(0), t1: tOf(n - 1), who: id, issue: 'blink-rate', severity: 'medium', value: rate, measured: `${r1(rate)} blinks/min over ${r1(dur)} s`, threshold: `${lo}-${hi} /min for a ${age} (Bentivoglio 1997: ~17/min at rest)` }));
    const pts = [tOf(0), ...bl, tOf(n - 1)]; let gapMax = 0; for (let k = 1; k < pts.length; k++) { const g = pts[k] - pts[k - 1]; gapMax = Math.max(gapMax, g); if (g > (FACE.maxGap[age] || 15)) out.push(finding({ t0: pts[k - 1], t1: pts[k], who: id, issue: 'stare', severity: 'medium', value: g, measured: `no blink for ${r1(g)} s`, threshold: `a blink at least every ${FACE.maxGap[age] || 15} s` })); } num.longestGapS = r1(gapMax);
    // frozen face and variety (expression keys; blinks and eye saccades excluded)
    const keys = ['smile', 'brow', 'wide', 'squint', 'mouth']; const act = new Float32Array(n);
    for (let i = 1; i < n; i++) { const a = F(i), b = F(i - 1); if (!a || !b) continue; let s = 0; for (const k of keys) s += Math.abs((a[k] || 0) - (b[k] || 0)); act[i] = s; }
    const W = FACE.frozen.win * fps; const frozen = new Uint8Array(n); let acc = 0; for (let i = 0; i < n; i++) { acc += act[i]; if (i >= W) acc -= act[i - W]; if (i >= W - 1 && acc / FACE.frozen.win < FACE.frozen.eps) for (let k = i - W + 1; k <= i; k++) frozen[k] = 1; }
    for (const [a, b] of runs(n, (i) => frozen[i] === 1, W)) { const d = (b - a + 1) / fps; out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'frozen-face', severity: d >= FACE.frozen.high ? 'high' : 'medium', value: d, measured: `no expression change for ${r1(d)} s (smile, brows, eyes, mouth)`, threshold: `the face changes within ${FACE.frozen.win} s (>= ${FACE.frozen.eps}/s summed weight; ${FACE.frozen.high} s = high)` })); }
    const states = new Set(); for (let i = 0; i < n; i += Math.max(1, Math.round(fps / 4))) { const f = F(i); if (f) states.add(['smile', 'brow', 'wide'].map((k) => Math.round((f[k] || 0) / 0.15)).join(',')); } num.expressionStates = states.size; num.statesPerMin = r1(states.size / (dur / 60));
    for (const k of ['smile', 'brow', 'wide', 'squint']) for (const [a, b] of runs(n, (i) => (F(i)?.[k] || 0) > FACE.exaggerated, Math.round(0.2 * fps))) out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'exaggerated', severity: 'medium', value: F(a)[k], measured: `${k} at ${r2(Math.max(...Array.from({ length: b - a + 1 }, (_, x) => F(a + x)[k] || 0)))}`, threshold: `expression weights <= ${FACE.exaggerated} (gentle, not exaggerated)` }));
    // non-singers keep their mouths closed (declared yawns apart)
    if (!(meta.singers || []).includes(id)) { const yawn = (t) => (meta.yawns?.[id] || []).some(([a, b]) => t > a && t < b);
      for (const [a, b] of runs(n, (i) => (F(i)?.mouth || 0) > FACE.closedMouth && !yawn(tOf(i)), 2)) out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'mouthing', severity: 'high', value: F(a).mouth, measured: `mouth open ${r2(F(a).mouth)} without a sung line`, threshold: `non-singers' mouths <= ${FACE.closedMouth} (STORY-03)` })); }
  }
  // blinks in unison
  const ids = Object.keys(blinkTimes);
  for (let x = 0; x < ids.length; x++) for (let y = x + 1; y < ids.length; y++) { const A = blinkTimes[ids[x]], B = blinkTimes[ids[y]]; if (A.length < 5 || B.length < 5) continue; const m = A.filter((t) => B.some((u) => Math.abs(u - t) <= FACE.syncDt)).length; const share = m / Math.min(A.length, B.length); (numbers.blinkSync ||= {})[`${ids[x]}+${ids[y]}`] = r2(share); if (share > FACE.syncShare) out.push(finding({ t0: tOf(0), t1: tOf(n - 1), who: `${ids[x]}+${ids[y]}`, issue: 'blink-unison', severity: 'medium', value: share, measured: `${Math.round(share * 100)}% of blinks within ${FACE.syncDt * 1000} ms of each other`, threshold: `<= ${FACE.syncShare * 100}% (independent blinks)` })); }
  // lip-sync of the singers against the vocal envelope
  const V = meta.vocal;
  if (V?.env?.length && (meta.singers || []).length) {
    const envAt = (t) => { const x = t * V.rate, i = Math.floor(x); if (i < 0 || i >= V.env.length - 1) return 0; return V.env[i] + (V.env[i + 1] - V.env[i]) * (x - i); };
    const sung = (t) => (V.lines || []).some(([a, b]) => t >= a && t <= b);
    for (const id of meta.singers) {
      if (!frames[0].people?.[id]?.face) continue; const num = (numbers[id] ||= {}); const idx = []; for (let i = 0; i < n; i++) if (sung(tOf(i))) idx.push(i);
      if (idx.length < fps * 2) { notMeasured.push(`${id}: no sung lines inside the checked range`); continue; }
      const m = idx.map((i) => frames[i].people[id].face.mouth || 0);
      const lagOf = (ix, mm) => { let best = { L: 0, c: -2 }; for (let k = -Math.round(FACE.lip.maxLag * 120); k <= Math.round(FACE.lip.maxLag * 120); k++) { const L = k / 120; const e = ix.map((i) => envAt(tOf(i) - L)); const c = corr(mm, e); if (c > best.c + 1e-9) best = { L, c }; } return best; };
      const best = lagOf(idx, m); const c0 = corr(m, idx.map((i) => envAt(tOf(i))));
      Object.assign(num, { lipLagMs: Math.round(best.L * 1000), lipCorr: r3(best.c), lipCorrAt0: r3(c0) });
      const lagBad = best.L > FACE.lip.lag || best.L < -FACE.lip.lead; const cSev = best.c < FACE.lip.corr.high ? 'high' : best.c < FACE.lip.corr.med ? 'medium' : null;
      if (lagBad) out.push(finding({ t0: tOf(idx[0]), t1: tOf(idx.at(-1)), who: id, issue: 'lip-sync-lag', severity: Math.abs(best.L) > 0.2 ? 'high' : 'medium', value: best.L, measured: `mouth ${best.L > 0 ? 'late' : 'early'} by ${Math.abs(Math.round(best.L * 1000))} ms against the vocal (corr ${r2(best.c)})`, threshold: `mouth between ${FACE.lip.lead * 1000} ms early and ${FACE.lip.lag * 1000} ms late (ITU-R BT.1359 detectability)` }));
      if (cSev) out.push(finding({ t0: tOf(idx[0]), t1: tOf(idx.at(-1)), who: id, issue: 'lip-sync-corr', severity: cSev, value: best.c, measured: `mouth opening follows the vocal loudness at corr ${r2(best.c)}`, threshold: `corr >= ${FACE.lip.corr.med}` }));
      // per line: lag and coverage
      const lines = []; for (const [a, b] of V.lines || []) { const ix = idx.filter((i) => tOf(i) >= a && tOf(i) <= b); if (ix.length < fps * 1.5) continue; const mm = ix.map((i) => frames[i].people[id].face.mouth || 0); const L = lagOf(ix, mm); const e = ix.map((i) => envAt(tOf(i))); const emax = Math.max(...e) || 1; const voiced = ix.filter((_, k) => e[k] > FACE.lip.voiced * emax); const open = voiced.filter((i) => (frames[i].people[id].face.mouth || 0) >= FACE.lip.openMin).length; const cov = voiced.length ? open / voiced.length : 1;
        lines.push({ t: [r2(a), r2(b)], lagMs: Math.round(L.L * 1000), corr: r2(L.c), coverage: r2(cov) });
        if (cov < FACE.lip.coverage) out.push(finding({ t0: a, t1: b, who: id, issue: 'lip-coverage', severity: cov < FACE.lip.coverage / 2 ? 'high' : 'medium', value: cov, measured: `mouth open on ${Math.round(cov * 100)}% of the voiced frames of this line`, threshold: `>= ${FACE.lip.coverage * 100}% (FACE-02)` }));
        if (L.c >= FACE.lip.corr.med && (L.L > FACE.lip.lag || L.L < -FACE.lip.lead)) out.push(finding({ t0: a, t1: b, who: id, issue: 'lip-sync-lag', severity: 'medium', value: L.L, measured: `line: mouth ${L.L > 0 ? 'late' : 'early'} by ${Math.abs(Math.round(L.L * 1000))} ms (corr ${r2(L.c)})`, threshold: `-${FACE.lip.lead * 1000}..+${FACE.lip.lag * 1000} ms` })); }
      num.lines = lines;
      for (const [a, b] of runs(n, (i) => !sung(tOf(i)) && (frames[i].people[id].face.mouth || 0) > 0.1, Math.round(0.3 * fps))) out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'mouthing', severity: 'medium', value: frames[a].people[id].face.mouth, measured: 'mouth open outside the sung lines', threshold: 'the singer\'s mouth moves on the sung lines only' }));
    }
    notMeasured.push(`Lip-sync is measured against ${V.source || 'the vocal envelope'}; viseme SHAPES (which vowel) are judged in close stills.`);
  } else notMeasured.push('Lip-sync: no vocal envelope or no singer declared for this film.');
  // the baby: occasional blinks while the eyes are open
  for (const [id, a0] of Object.entries(frames[0].animals || {})) { if (a0.species !== 'baby' || a0.eyes == null) continue; const E = (i) => frames[i].animals[id].eyes ?? 0;
    const openF = Array.from({ length: n }, (_, i) => E(i) > 0.5).filter(Boolean).length; const openS = openF / fps; let blinks = 0;
    for (const [a, b] of runs(n, (i) => E(i) < 0.4)) { const d = (b - a + 1) / fps; if (d <= FACE.blinkMax && a > 0 && E(a - 1) > 0.5 && b + 1 < n && E(b + 1) > 0.5) blinks++; }
    numbers[id] = { eyesOpenS: r1(openS), blinks, perOpenMin: openS ? r2(blinks / (openS / 60)) : null };
    if (openS >= 30 && blinks / (openS / 60) < FACE.rate.infant[0]) out.push(finding({ t0: tOf(0), t1: tOf(n - 1), who: id, issue: 'baby-no-blink', severity: 'medium', value: blinks, measured: `${blinks} blinks in ${r1(openS)} s of open eyes`, threshold: `>= ${FACE.rate.infant[0]} per open-eye minute (infants blink rarely, but not never: Bacher & Smotherman 2004)` })); }
  return result('faces', { findings: mergeFindings(out), numbers, notMeasured, measured: any });
}
