// Lip-sync gate: correlation (and best lag) between each sung line's mouth opening (morph 1 of the singer) and the vocal loudness envelope.
//   JS=tools/checks/check-lipsync.js node tools/preview/evalpreview.mjs <episodeId> <outDir> 0.1
// Gate: correlation >= 0.5 and |lag| <= 0.06 s per line; the mouth must be closed (< 0.08) 0.15 s before a line starts and after it ends.
(() => { try {
  const E = window.__sceneEngine, S = E.glow, A = S.actors; const env = S.env.env, rate = S.env.rate; const lines = []; { let last = null; for (let t = 0; t < 147; t += 0.05) { const l = S.line(t); if (l && l !== last) { lines.push(l); } last = l; } }
  const DT = 1 / 30; const out = [];
  for (const [li, line] of lines.entries()) {
    const who = (line.who || []).find((n) => A[n]); if (!who) continue; const P = A[who]; const m = [], v = [], ts = [];
    for (let t = line.start; t < line.end; t += DT) { E.renderAt(t); const o = P.brows[0].morphTargetInfluences[1]; m.push(o); v.push(env[Math.floor(t * rate)] || 0); ts.push(t); }
    const norm = (a) => { const mu = a.reduce((x, y) => x + y, 0) / a.length; const sd = Math.sqrt(a.reduce((x, y) => x + (y - mu) ** 2, 0) / a.length) || 1; return a.map((x) => (x - mu) / sd); };
    const mn = norm(m), vn = norm(v); let best = -9, bl = 0;
    for (let l = -6; l <= 6; l++) { let c = 0, n = 0; for (let i = 0; i < mn.length; i++) { const j = i + l; if (j < 0 || j >= vn.length) continue; c += mn[i] * vn[j]; n++; } c /= Math.max(1, n); if (c > best) { best = c; bl = l; } }
    let c0 = 0; for (let i = 0; i < mn.length; i++) c0 += mn[i] * vn[i]; c0 /= mn.length;
    E.renderAt(line.start - 0.15); const before = P.brows[0].morphTargetInfluences[1]; E.renderAt(line.end + 0.15); const after = P.brows[0].morphTargetInfluences[1];
    out.push({ line: li + 1, who, t: +line.start.toFixed(1), corr0: +c0.toFixed(2), best: +best.toFixed(2), lagSec: +(bl * DT).toFixed(2), meanOpen: +(m.reduce((a, b) => a + b, 0) / m.length).toFixed(2), before: +before.toFixed(2), after: +after.toFixed(2) });
  }
  return out;
} catch (e) { return String(e.stack || e); } })()
