// ANIMAL BEHAVIOUR (and the baby as a living figure): ground contact per paw / hoof (standing: every foot down; sitting: the front
// feet; walking: >= 2 feet down), breathing present at a species-plausible rate, idle variety (no static pose while awake; the
// sleeping baby still makes small movements), head turn limits and speed, and occasional reactions. Output: result() of util.mjs.
import { ANIMALS } from './thresholds.mjs';
import { hdist, runs, finding, mergeFindings, result, timeline, r1, r2, std, pp, detrend, corr } from './util.mjs';

export function check(frames, meta) {
  const { fps, n, tOf } = timeline(frames, meta); const out = []; const numbers = {};
  if (n < 2) return result('animals', { measured: false, notMeasured: ['no frames'] });
  const ids = Object.keys(meta.animals || {}).filter((id) => frames[0].animals?.[id]);
  for (const id of ids) {
    const A = (i) => frames[i].animals[id]; const sp = A(0).species; const num = (numbers[id] = { species: sp });
    const speed = new Float32Array(n); const w = Math.max(1, Math.round(0.15 * fps)); for (let i = 0; i < n; i++) { const a = Math.max(0, i - w), b = Math.min(n - 1, i + w); speed[i] = hdist(A(a).root, A(b).root) / ((b - a) / fps || 1); }
    const still = (i) => speed[i] < 0.05; const awake = (i) => !A(i).asleep;
    const feet = Object.keys(A(0).feet || {});
    // ---- ground contact
    if (feet.length) {
      const need = (i) => { const p = A(i).posture; if (p === 'lie' || p === 'curl' || p === 'rest' && sp !== 'sheep') return []; if (p === 'sit') return feet.filter((k) => k[0] === 'F'); return still(i) ? feet : null; };
      for (const k of feet) for (const [a, b] of runs(n, (i) => { const nd = need(i); return nd && nd.includes(k) && A(i).footH[k] > ANIMALS.contact; }, Math.round(ANIMALS.floatDur * fps))) { let wv = 0; for (let i = a; i <= b; i++) wv = Math.max(wv, A(i).footH[k]); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'paw-floating', severity: wv > 0.04 ? 'high' : 'medium', value: wv, measured: `${k} ${sp === 'cow' || sp === 'sheep' ? 'hoof' : 'paw'} ${r1(wv * 100)} cm above the floor while ${A(a).posture === 'sit' ? 'sitting' : 'standing'}`, threshold: `planted feet within ${ANIMALS.contact * 100} cm of the floor` })); }
      for (const [a, b] of runs(n, (i) => !still(i) && A(i).posture !== 'lie' && feet.filter((k) => A(i).footH[k] < ANIMALS.contact).length < ANIMALS.minPlanted, Math.round(0.2 * fps))) out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'walk-support', severity: 'medium', value: feet.filter((k) => A(a).footH[k] < ANIMALS.contact).length, measured: `fewer than ${ANIMALS.minPlanted} feet on the floor while walking`, threshold: `>= ${ANIMALS.minPlanted} feet down in a walk (duty factor > 0.5, Hildebrand 1965)` }));
      num.footHeightCm = Object.fromEntries(feet.map((k) => { const xs = []; for (let i = 0; i < n; i++) if (still(i) && A(i).posture === 'stand') xs.push(A(i).footH[k]); return [k, xs.length ? { min: r1(Math.min(...xs) * 100), max: r1(Math.max(...xs) * 100) } : null]; }));
    }
    // ---- breathing (stationary stretches >= 6 s, up to 20 s chunks)
    const band = ANIMALS.breath[sp]; const rates = []; let silent = 0;
    if (band && A(0).breath != null) {
      for (const [a0, b0] of runs(n, (i) => still(i) && A(i).breath != null, 6 * fps)) for (let a = a0; a + 6 * fps <= b0; a += 20 * fps) {
        const b = Math.min(b0, a + 20 * fps); const x = detrend(Array.from({ length: b - a + 1 }, (_, k) => A(a + k).breath)); const amp = pp(x);
        if (amp < ANIMALS.breath.minAmp) { silent++; out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'no-breathing', severity: 'medium', value: amp, measured: `no breathing motion (chest/body signal p-p ${amp.toExponential(1)})`, threshold: `visible breathing at ${band[0]}-${band[1]} breaths/min (${sp})` })); continue; }
        const [lo, hi] = [band[0] * ANIMALS.breath.tol[0], band[1] * ANIMALS.breath.tol[1]];
        // the FIRST autocorrelation peak within 90% of the best (a multiple of the period correlates as well)
        const cs = []; for (let L = Math.max(2, Math.floor(60 / hi * fps)); L <= Math.min(x.length / 2, Math.ceil(60 / lo * fps * 1.5)); L++) cs.push([L, corr(x.slice(0, x.length - L), x.slice(L))]);
        const top = Math.max(0, ...cs.map((c) => c[1])); let best = 0, lag = 0;
        for (let k = 0; k < cs.length; k++) { const [L, c] = cs[k]; const peak = (k === 0 || c >= cs[k - 1][1]) && (k === cs.length - 1 || c >= cs[k + 1][1]); if (peak && c >= 0.9 * top) { best = c; lag = L; break; } }
        const bpm = lag ? 60 / (lag / fps) : 0; rates.push(r1(bpm));
        if (best < 0.5) out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'breath-irregular', severity: 'low', value: best, measured: `no steady breathing rhythm (autocorrelation ${r2(best)})`, threshold: 'a regular rhythm (autocorrelation >= 0.5)' }));
        else if (bpm < lo || bpm > hi) out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'breath-rate', severity: 'medium', value: bpm, measured: `breathes ${r1(bpm)} /min`, threshold: `${band[0]}-${band[1]} /min for a ${sp} (x${ANIMALS.breath.tol.join('-x')} cartoon tolerance)` }));
        else if (bpm < band[0] || bpm > band[1]) out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'breath-rate', severity: 'low', value: bpm, measured: `breathes ${r1(bpm)} /min`, threshold: `${band[0]}-${band[1]} /min for a ${sp} (reference range)` }));
      }
    } else if (band) out.push(finding({ t0: tOf(0), t1: tOf(n - 1), who: id, issue: 'no-breathing', severity: 'medium', value: 0, measured: 'the stage exposes no breathing signal for this figure', threshold: `visible breathing (${band[0]}-${band[1]} /min)` }));
    num.breathsPerMin = rates; num.silentWindows = silent;
    // ---- idle variety: head (and ears / tail) never frozen while awake and still; the baby: small moves even asleep
    const W = ANIMALS.staticWin * fps; const stat = new Uint8Array(n);
    for (let a = 0; a + W <= n; a += Math.round(fps)) {
      const idx = Array.from({ length: W }, (_, k) => a + k); if (!idx.every(still)) continue; const isBaby = sp === 'baby'; if (!isBaby && !idx.every(awake)) continue;
      const hy = idx.map((i) => A(i).headYaw ?? 0), hpp = idx.map((i) => A(i).headPitch ?? 0), ex = idx.map((i) => A(i).ears ?? 0), tl = idx.map((i) => A(i).tail ?? 0), hr = idx.map((i) => A(i).headRoll ?? 0);
      const lim = isBaby ? 0.5 : ANIMALS.staticStd; const fx = isBaby ? ['headTurn', 'smile', 'yawn', 'eyes'].some((k) => pp(idx.map((i) => A(i)[k] ?? 0)) > 0.02) : false; // baby face / head-turn channels
      const live = fx || std(hy) > lim || std(hpp) > lim || std(hr) > lim || pp(ex) > (isBaby ? 0.02 : 2) || pp(tl) > 2;
      if (!live) for (const i of idx) stat[i] = 1;
    }
    for (const [a, b] of runs(n, (i) => stat[i] === 1, W)) { const d = (b - a + 1) / fps; out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: sp === 'baby' ? 'doll-still' : 'static-pose', severity: d >= ANIMALS.staticHigh ? 'high' : 'medium', value: d, measured: sp === 'baby' ? `no head, face or hand movement for ${r1(d)} s (breathing only)` : `head, ears and tail still for ${r1(d)} s while awake`, threshold: sp === 'baby' ? `small sleeping movements at least every ${ANIMALS.staticWin} s` : `some head / ear / tail life within ${ANIMALS.staticWin} s (static >= ${ANIMALS.staticHigh} s = high)` })); }
    // ---- head limits and speed
    const lim = ANIMALS.headYaw[sp]; if (lim != null) for (const [a, b] of runs(n, (i) => Math.abs(A(i).headYaw ?? 0) > lim, Math.round(0.2 * fps))) { let wv = 0; for (let i = a; i <= b; i++) wv = Math.max(wv, Math.abs(A(i).headYaw)); out.push(finding({ t0: tOf(a), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'head-rotation', severity: wv > lim + 30 ? 'high' : 'medium', value: wv, measured: `head turned ${r1(wv)} deg from the body`, threshold: `<= ${lim} deg for a ${sp} (no exaggerated head rotation)` })); }
    const hsLim = ANIMALS.headSpeed[sp]; const hs = new Float32Array(n); for (let i = 1; i < n; i++) hs[i] = Math.hypot((A(i).headYaw ?? 0) - (A(i - 1).headYaw ?? 0), (A(i).headPitch ?? 0) - (A(i - 1).headPitch ?? 0)) * fps; num.headSpeedMax = r1(Math.max(...hs));
    if (hsLim != null) for (const [a, b] of runs(n, (i) => hs[i] > hsLim, 2)) { let wv = 0; for (let i = a; i <= b; i++) wv = Math.max(wv, hs[i]); out.push(finding({ t0: tOf(a - 1), t1: tOf(b), shot: frames[a].shot, who: id, issue: 'head-speed', severity: 'medium', value: wv, measured: `head turns at ${Math.round(wv)} deg/s`, threshold: `<= ${hsLim} deg/s for a ${sp}` })); }
    // ---- reactions per awake minute (head shifts >= 15 deg within 1 s, or an ear flick)
    if (sp !== 'baby') { let ev = 0, awakeF = 0; let lastEv = -1e9; for (let i = 0; i < n; i++) { if (!awake(i)) continue; awakeF++; const j = Math.max(0, i - fps); const shift = Math.hypot((A(i).headYaw ?? 0) - (A(j).headYaw ?? 0), (A(i).headPitch ?? 0) - (A(j).headPitch ?? 0)); const k = Math.max(0, i - Math.round(fps / 2)); const flick = Math.abs((A(i).ears ?? 0) - (A(k).ears ?? 0)) > 10; if ((shift >= ANIMALS.reactAmp || flick) && i - lastEv > 2 * fps) { ev++; lastEv = i; } }
      const mins = awakeF / fps / 60; num.reactionsPerMin = mins > 0 ? r2(ev / mins) : null;
      if (mins >= 1 && ev / mins < ANIMALS.reactPerMin) out.push(finding({ t0: tOf(0), t1: tOf(n - 1), who: id, issue: 'no-reactions', severity: 'low', value: ev / mins, measured: `${ev} reactions (head shift or ear flick) in ${r1(mins)} awake minutes`, threshold: `>= ${ANIMALS.reactPerMin} per awake minute (occasional subtle reactions)` })); }
  }
  return result('animals', { findings: mergeFindings(out), numbers, measured: ids.length > 0, notMeasured: ['Species-typical gait (diagonal-pair walk, hoof placement order) beyond foot support; ear and tail expressiveness quality: strips.', 'Birds (doves) are not measured.'] });
}
