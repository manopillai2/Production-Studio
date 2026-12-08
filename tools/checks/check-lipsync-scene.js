// Lip-sync gate for scene-engine films (check-lipsync.js is for glow stages only).
//   JS=tools/checks/check-lipsync-scene.js node tools/preview/evalpreview.mjs <episodeId> <outDir> 0.1
// Per sung line and singing face: correlation and best lag between the mouth opening actually posed and the vocal
// loudness; and whether any mouth that should rest is open between lines. Gate: correlation >= 0.5, |lag| <= 0.1 s.
(() => {
  const E = window.__sceneEngine; const env = E.env; if (!env) return { error: 'no vocal envelope' };
  const seen = new Map(); E.groups.forEach((g) => g.actors.forEach((a) => { if (!a.face || a.face.__lip) return; const pose = a.face.pose.bind(a.face); a.face.__lip = true; a.face.pose = (t, shape, ...r) => { seen.set(a, typeof shape === 'number' ? shape : shape?.open || 0); return pose(t, shape, ...r); }; }));
  const loud = (t) => env.env[Math.floor(t * env.rate)] || 0; const DT = 1 / 30; const rows = {}; const rest = {};
  const D = E.times.at(-1).end;
  for (let t = 0.02; t < D; t += DT) {
    seen.clear(); E.renderAt(t); const line = E.lines.find((l) => t >= l.start && t < l.end); const k = E.times.findIndex((s) => t >= s.start && t < s.end);
    for (const [a, open] of seen) {
      if (!a.holder.visible) continue;
      if (line) { const r = rows[`${line.i}|${a.actor.card_id}`] ||= { m: [], v: [] }; r.m.push(open); r.v.push(loud(t)); }
      else if (open > 0.2) { const o = rest[`shot ${k + 1} card ${a.actor.card_id}`] ||= { from: +t.toFixed(1), n: 0, max: 0 }; o.n++; o.max = Math.max(o.max, +open.toFixed(2)); }
    }
  }
  const norm = (x) => { const mu = x.reduce((p, q) => p + q, 0) / x.length; const sd = Math.sqrt(x.reduce((p, q) => p + (q - mu) ** 2, 0) / x.length); return x.map((y) => (sd ? (y - mu) / sd : 0)); };
  const lines = Object.entries(rows).map(([key, r]) => { const [i, card] = key.split('|'); const m = norm(r.m), v = norm(r.v); let best = -9, lag = 0; for (let l = -6; l <= 6; l++) { let c = 0, n = 0; for (let j = 0; j < m.length; j++) { if (j + l < 0 || j + l >= v.length) continue; c += m[j] * v[j + l]; n++; } c /= n || 1; if (c > best) { best = c; lag = l; } } return { line: +i, card: +card, frames: m.length, open: +(r.m.reduce((p, q) => p + q, 0) / m.length).toFixed(2), corr: +best.toFixed(2), lag: +(lag * DT).toFixed(2) }; });
  const sung = lines.filter((x) => x.open > 0.05 && x.frames > 15);
  return { checked: sung.length, median: sung.map((x) => x.corr).sort((a, b) => a - b)[Math.floor(sung.length / 2)], failed: sung.filter((x) => x.corr < 0.5 || Math.abs(x.lag) > 0.1), openBetweenLines: rest };
})()
