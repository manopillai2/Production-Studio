// V1 validation: small shared helpers (pure, no stage code). Times are song seconds; ranges are reported as m:ss.s.
export const D = 180 / Math.PI;
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const hdist = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
export const angDeg = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(nrm(a), nrm(b))))) * D;
export const wrapDeg = (x) => { let y = ((x + 180) % 360 + 360) % 360 - 180; if (y === -180) y = 180; return y; };
export const median = (xs) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : null; };
export const mean = (xs) => { const s = xs.filter(Number.isFinite); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : null; };
export const std = (xs) => { const m = mean(xs); if (m == null) return 0; const s = xs.filter(Number.isFinite); return Math.sqrt(s.reduce((a, b) => a + (b - m) ** 2, 0) / s.length); };
export const pp = (xs) => { const s = xs.filter(Number.isFinite); return s.length ? Math.max(...s) - Math.min(...s) : 0; };
export const pct = (xs, q) => { const s = xs.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))] : null; };
export const r1 = (x) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : null);
export const r2 = (x) => (Number.isFinite(x) ? Math.round(x * 100) / 100 : null);
export const r3 = (x) => (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : null);
export function corr(x, y) {
  const n = Math.min(x.length, y.length); if (n < 3) return 0; let mx = 0, my = 0; for (let i = 0; i < n; i++) { mx += x[i]; my += y[i]; } mx /= n; my /= n;
  let s = 0, a = 0, b = 0; for (let i = 0; i < n; i++) { s += (x[i] - mx) * (y[i] - my); a += (x[i] - mx) ** 2; b += (y[i] - my) ** 2; }
  return a > 1e-12 && b > 1e-12 ? s / Math.sqrt(a * b) : 0;
}
export function linSlope(x, y) { const n = x.length; if (n < 2) return 0; const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let s = 0, d = 0; for (let i = 0; i < n; i++) { s += (x[i] - mx) * (y[i] - my); d += (x[i] - mx) ** 2; } return d ? s / d : 0; }
export function detrend(x) { const n = x.length; if (n < 2) return x.slice(); const t = Array.from({ length: n }, (_, i) => i); const s = linSlope(t, x); const mx = x.reduce((a, b) => a + b, 0) / n, mt = (n - 1) / 2; return x.map((v, i) => v - (mx + s * (i - mt))); }
/** best lag (frames, -maxLag..maxLag) of y against x: y(t) ~ x(t - lag); returns { lag, c } */
export function bestLag(x, y, maxLag) {
  let best = { lag: 0, c: -2 };
  for (let L = -maxLag; L <= maxLag; L++) { const a = [], b = []; for (let i = 0; i < x.length; i++) { const j = i + L; if (j < 0 || j >= y.length) continue; a.push(x[i]); b.push(y[j]); } const c = corr(a, b); if (c > best.c + 1e-9) best = { lag: L, c }; }
  return best;
}
/** contiguous runs where pred(i) holds: [[a, b]] inclusive */
export function runs(n, pred, minLen = 1) { const out = []; let a = -1; for (let i = 0; i <= n; i++) { const on = i < n && pred(i); if (on && a < 0) a = i; if (!on && a >= 0) { if (i - a >= minLen) out.push([a, i - 1]); a = -1; } } return out; }
/** m:ss.s */
export const mmss = (t) => { const d = Math.round(Math.max(0, t) * 10); const m = Math.floor(d / 600); const r = (d - m * 600) / 10; return `${m}:${r < 10 ? '0' : ''}${r.toFixed(1)}`; }; // in tenths first: 119.98 s -> 2:00.0, never 1:60.0
export const span = (a, b) => `${mmss(a)}-${mmss(b)}`;
export const SEV = ['critical', 'high', 'medium', 'low'];
export const sevRank = (s) => { const i = SEV.indexOf(s); return i < 0 ? 9 : i; };
/** severity by thresholds (higher = worse): { medium, high, critical } */
export const sevOf = (v, T) => { const m = T.medium ?? T.med; return T.critical != null && v >= T.critical ? 'critical' : T.high != null && v >= T.high ? 'high' : m != null && v > m ? 'medium' : null; };

/** a finding: time range in song seconds; merged per (who, issue) when gaps are small */
export function finding({ t0, t1, who, issue, severity, value, measured, threshold, shot = null, extra = null }) {
  return { from: +t0.toFixed(2), to: +t1.toFixed(2), at: span(t0, t1), shot, who, issue, severity, value: Number.isFinite(value) ? +value.toFixed(4) : value, measured, threshold, ...(extra ? { extra } : {}) };
}
export function mergeFindings(list, gap = 0.5) {
  const key = (f) => `${f.who}|${f.issue}|${f.extra?.part ?? ""}`; const by = new Map(); // one limb / object never merges with another
  for (const f of [...list].sort((a, b) => a.from - b.from)) { const k = key(f); const arr = by.get(k) || []; const last = arr.at(-1);
    if (last && f.from - last.to <= gap) { last.to = Math.max(last.to, f.to); last.at = span(last.from, last.to); if (sevRank(f.severity) < sevRank(last.severity)) { last.severity = f.severity; last.measured = f.measured; last.value = f.value; } else if (f.severity === last.severity && Math.abs(f.value) > Math.abs(last.value)) { last.measured = f.measured; last.value = f.value; } last.count = (last.count || 1) + 1; }
    else arr.push({ ...f }); by.set(k, arr); }
  return [...by.values()].flat().sort((a, b) => a.from - b.from || sevRank(a.severity) - sevRank(b.severity));
}
/** the result of one area: status from the worst severity; numbers and a one-line machine-readable summary */
export function result(area, { findings = [], numbers = {}, notMeasured = [], measured = true, note = null }) {
  const counts = { critical: 0, high: 0, medium: 0, low: 0 }; for (const f of findings) counts[f.severity] = (counts[f.severity] || 0) + 1;
  const status = !measured ? 'NOT-MEASURED' : counts.critical || counts.high ? 'FAIL' : counts.medium || counts.low ? 'WARN' : 'PASS';
  const worst = findings.slice().sort((a, b) => sevRank(a.severity) - sevRank(b.severity))[0];
  const summary = `${area}: ${status} (${counts.critical} critical, ${counts.high} high, ${counts.medium} medium, ${counts.low} low)${worst ? `; worst ${worst.who} ${worst.issue} ${worst.at}: ${worst.measured}` : ''}${note ? `; ${note}` : ''}`;
  return { area, status, counts, numbers, findings, notMeasured, summary };
}
/** frame index helpers bound to a frame list */
export function timeline(frames, meta) {
  const fps = meta.fps; const n = frames.length; const tOf = (i) => frames[i].t;
  const cuts = meta.cuts || []; const cutPair = new Uint8Array(n);
  for (let i = 1; i < n; i++) if (cuts.some((c) => tOf(i - 1) < c - 1e-6 && tOf(i) >= c - 1e-6)) cutPair[i] = 1;
  return { fps, n, tOf, cutPair, shotOf: (i) => frames[i].shot ?? null };
}
