// Lip-sync gate: correlation (and best lag) between each sung line's mouth opening (morph 1 of the singer) and the vocal loudness envelope.
//   JS=tools/checks/check-lipsync.js node tools/preview/evalpreview.mjs <episodeId> <outDir> 0.1
// Gate: correlation >= 0.5 and |lag| <= 0.06 s per line; the mouth must be closed (< 0.08) 0.15 s before a line starts and after it ends.
(() => { try {
  const E = window.__sceneEngine, S = E.glow, A = S.actors; if (!S.line) { const LN = [{"i":0,"start":8.2,"end":10.66},{"i":1,"start":10.66,"end":12.84},{"i":2,"start":13.04,"end":14.76},{"i":3,"start":15,"end":17.7},{"i":4,"start":19.75,"end":22.8},{"i":5,"start":23.44,"end":26.9},{"i":6,"start":27.45,"end":29.85},{"i":7,"start":29.9,"end":31.9},{"i":8,"start":32.15,"end":33.82},{"i":9,"start":33.92,"end":36.75},{"i":10,"start":38,"end":41.75},{"i":11,"start":42.35,"end":45.9},{"i":12,"start":46.75,"end":48.95},{"i":13,"start":48.95,"end":50.86},{"i":14,"start":51.05,"end":52.8},{"i":15,"start":53.05,"end":55.7},{"i":16,"start":57.2,"end":60.96},{"i":17,"start":60.98,"end":65.15},{"i":18,"start":65.2,"end":67.62},{"i":19,"start":67.62,"end":69.82},{"i":20,"start":70.02,"end":71.74},{"i":21,"start":71.76,"end":74.68},{"i":22,"start":76,"end":79.54},{"i":23,"start":80.23,"end":83.9},{"i":24,"start":83.94,"end":86.5},{"i":25,"start":86.5,"end":88.84},{"i":26,"start":89.05,"end":90.84},{"i":27,"start":90.98,"end":93.96},{"i":28,"start":112.12,"end":114.2},{"i":29,"start":114.2,"end":116.26},{"i":30,"start":116.4,"end":118.24},{"i":31,"start":118.24,"end":124.2}]; const SG = { girl: [14, 18, 20, 24, 26, 28, 29, 30, 31], boy: [8, 14, 18, 20, 24, 26, 28, 29, 30, 31] }; const cache = LN.map((q) => ({ ...q, who: ["girl", "boy"].filter((n) => SG[n].includes(q.i)) })); S.line = (t) => cache.find((q) => q.who.length && t >= q.start - 0.02 && t < q.end + 0.05) || null; } const env = S.env.env, rate = S.env.rate; const lines = []; { let last = null; for (let t = 0; t < 147; t += 0.05) { const l = S.line(t); if (l && l !== last) { lines.push(l); } last = l; } }
  for (const n of ["girl","boy"]) { const P = A[n]; if (!P.__w) { const f = P.face.pose.bind(P.face); P.face.pose = (t, sh, ...r) => { P.__open = sh ? (sh.open ?? 0) : 0; return f(t, sh, ...r); }; P.__w = 1; } }
  const DT = 1 / 30; const out = [];
  for (const [li, line] of lines.entries()) {
    const who = (line.who || []).find((n) => A[n]); if (!who) continue; const P = A[who]; const m = [], v = [], ts = [];
    for (let t = line.start; t < line.end; t += DT) { E.renderAt(t); const o = (P.__open||0); m.push(o); v.push(env[Math.floor(t * rate)] || 0); ts.push(t); }
    const norm = (a) => { const mu = a.reduce((x, y) => x + y, 0) / a.length; const sd = Math.sqrt(a.reduce((x, y) => x + (y - mu) ** 2, 0) / a.length) || 1; return a.map((x) => (x - mu) / sd); };
    const mn = norm(m), vn = norm(v); let best = -9, bl = 0;
    for (let l = -6; l <= 6; l++) { let c = 0, n = 0; for (let i = 0; i < mn.length; i++) { const j = i + l; if (j < 0 || j >= vn.length) continue; c += mn[i] * vn[j]; n++; } c /= Math.max(1, n); if (c > best) { best = c; bl = l; } }
    let c0 = 0; for (let i = 0; i < mn.length; i++) c0 += mn[i] * vn[i]; c0 /= mn.length;
    E.renderAt(line.start - 0.15); const before = (P.__open||0); E.renderAt(line.end + 0.15); const after = (P.__open||0);
    out.push({ line: li + 1, who, t: +line.start.toFixed(1), corr0: +c0.toFixed(2), best: +best.toFixed(2), lagSec: +(bl * DT).toFixed(2), meanOpen: +(m.reduce((a, b) => a + b, 0) / m.length).toFixed(2), before: +before.toFixed(2), after: +after.toFixed(2) });
  }
  return out;
} catch (e) { return String(e.stack || e); } })()
