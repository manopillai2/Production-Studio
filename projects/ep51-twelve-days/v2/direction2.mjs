// Ep 51 v2 "The Twelve Days of Christmas": DIRECTION 2 (cameras, cuts, light). PLAN-V2-C (camera rules and templates are law), PLAN-V2-A section F (station staging), PLAN-V2-B beats.
// Every camera is SOLVED from the station frames (TwelveData2.STATION: sign, F, S, apron, cam), the real member positions/facing of the v2 modules (probe cache) and the shared gates (gates.mjs),
// then audited on live browser data by checks/run-all.mjs. Hand fixes live in shotfix2/*.json (replace camera.toy of one shot).
// usage: DRY=1 node projects/ep51-twelve-days/v2/direction2.mjs [--json out.json] [--mods stage2]     (solve + list; never touches the database)
//        STUDIO_URL=http://localhost:5175 node projects/ep51-twelve-days/v2/direction2.mjs                (build lead: deletes the old shots of episode 51 v2 and writes the new ones)
// Refresh the cache first when a module changed:  node projects/ep51-twelve-days/v2/checks/dump-probes.mjs
import fs from 'node:fs';
import * as X from './lib2.mjs';
import * as G from './gates.mjs';
const { L, D, add, sub, mul, dot, norm, dist, lerp, clamp, r2, wrapDeg, R2D, D2R, camAt } = X;
const { sin, cos, atan2, hypot, min, max, abs, sqrt } = Math;
const EP = Number(process.env.EP || 51); const B = process.env.STUDIO_URL || ''; // no default: writing needs STUDIO_URL explicitly (DRY=1 never touches the database)
const T = JSON.parse(fs.readFileSync(X.here('../music/timing.json'), 'utf8'));
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
if (!X.cacheLoaded()) X.loadCache(arg('cache') || X.CACHE_FILE);
X.setPlannedKids(arg('kids') !== 'cache'); // default: solve cameras for the planned station staging of the kids (cast facing is checked live by run-all)
const log = (...a) => { if (process.env.VERBOSE) console.error(...a); };
const { ORD, STATION, MARKS } = D;

// ================================================================ lines, roles, cuts, units (PLAN-C rule 12)
const lines = T.lines.map((l, i) => ({ i, v: +l.section.split(' ')[1], start: l.start, end: l.end, text: l.text, words: l.words }));
const byVerse = {}; for (const l of lines) (byVerse[l.v] ||= []).push(l);
for (const v of Object.keys(byVerse)) { const N = +v; const arr = byVerse[v]; const top = N === 12 ? 11 : N; arr.forEach((l, k) => { if (k === 0) l.role = 'H'; else if (k === 1) l.role = 'T'; else if (k === arr.length - 1) { l.role = 'P'; l.n = 1; } else { l.role = 'G'; l.n = top - (k - 2); } l.debut = (l.role === 'G' && l.n === N) || (N === 1 && l.role === 'P'); }); }
const OUTRO_AT = L.nearestBeat(L.OUTRO);
const cutFor = (s) => { const b = L.nearestBeat(s); return abs(b - s) <= 0.12 ? b : s - 0.06; }; // 1-3 frames before the first word unless a beat is within 0.12 s
const cut = lines.map((l, i) => (i === 0 ? 0 : cutFor(l.start))); cut[88] = 249.4;
const EXC_SHORT = new Set([86, 99]); // the two doves lines: "familiar statics" (PLAN-C), 1.7-1.8 s
let units = lines.map((l, i) => ({ lines: [i], v: l.v, role: l.role, parts: [{ role: l.role, n: l.n, line: l.i, debut: l.debut }], t0: cut[i], t1: i + 1 < lines.length ? cut[i + 1] : OUTRO_AT }));
const dur = (u) => u.t1 - u.t0;
const mergeU = (a, b) => ({ lines: [...a.lines, ...b.lines], v: a.v, role: a.role === 'T' ? 'TG' : 'G', parts: [...a.parts, ...b.parts], t0: a.t0, t1: b.t1, pair: true });
{ // V3: header + true-love are merged (T alone is 1.72 s): arc while the hens waddle in
  const k = units.findIndex((u) => u.lines[0] === 7); units.splice(k, 2, { ...mergeU(units[k], units[k + 1]), role: 'HT', pair: false });
  for (let guard = 0; guard < 60; guard++) {
    const k2 = units.findIndex((u) => dur(u) < 1.81 - 1e-6 && !u.lines.every((x) => EXC_SHORT.has(x))); if (k2 < 0) break; const u = units[k2]; const pv = units[k2 - 1], nx = units[k2 + 1];
    const okG = (x) => x && x.v === u.v && x.role === 'G' && x.pair !== true && !x.parts.some((p) => p.debut);
    let pick; if (u.role === 'T' && nx && nx.role === 'G') pick = 'next'; else if (okG(pv) && okG(nx)) pick = X.dist(D.MARKS[pv.parts.at(-1).n]?.[0]?.p ?? [0, 0, 0], D.MARKS[u.parts[0].n]?.[0]?.p ?? [0, 0, 0]) <= X.dist(D.MARKS[nx.parts[0].n]?.[0]?.p ?? [0, 0, 0], D.MARKS[u.parts[0].n]?.[0]?.p ?? [0, 0, 0]) ? 'prev' : 'next'; else if (okG(pv)) pick = 'prev'; else if (okG(nx)) pick = 'next'; else if (nx && nx.v === u.v && nx.role === 'G') pick = 'next'; else pick = 'prev';
    if (pick === 'prev') units.splice(k2 - 1, 2, mergeU(pv, u)); else units.splice(k2, 2, mergeU(u, nx));
  }
}
// closers of verses 10-12: partridge ~3.5 s, then the review wide (crane)
{ const out = []; for (const u of units) { if (u.role === 'P' && u.v >= 10) { const ts = L.nearestBeat(u.t0 + 3.5); out.push({ ...u, t1: ts }, { lines: u.lines, v: u.v, role: 'R', parts: [{ role: 'R' }], t0: ts, t1: u.t1 }); } else out.push(u); } units = out; }
const O = (a, b, role) => ({ lines: [100], v: 13, role, parts: [{ role }], t0: a, t1: b });
units.push(O(OUTRO_AT, 290.0, 'O1'), O(290.0, 292.6, 'O2'), O(292.6, 297.4, 'O3'), O(297.4, 300.2, 'O4a'), O(300.2, T.duration, 'O4b'));
export const UNITS = units;

// ================================================================ the data the cameras are made from
const word = (li, w) => lines[li].words.find((x) => x.w === w);
const GN = { 1: 'a partridge', 2: 'two turtle doves', 3: 'three French hens', 4: 'four colly birds', 5: 'five gold rings', 6: 'six geese', 7: 'seven swans', 8: 'eight maids', 9: 'nine ladies', 10: 'ten lords', 11: 'eleven pipers', 12: 'twelve drummers' };
const ORDW = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
// camera height above the group's base (PLAN-C countdown table) and distance/fov classes
const EYE_G = { 1: [0.15, 0.25, 0.1], 2: [0.15, 0.25, 0.1], 3: [0.4, 0.35, 0.5], 4: [0.22, 0.15, 0.3], 5: [0.35, 0.25, 0.45], 6: [0.6, 0.5, 0.7], 7: [0.55, 0.45, 0.7], 8: [1.0, 0.9, 1.1], 9: [1.1, 1.0, 1.2], 10: [1.0, 0.9, 1.1], 11: [1.1, 1.0, 1.2], 12: [1.0, 0.95, 1.1] };
const DMAX_G = { 1: 5.2, 2: 5, 3: 6, 4: 5, 5: 4.8, 6: 8, 7: 10, 8: 12, 9: 10, 10: 11, 11: 11, 12: 12 };
const BASEKIND = (n, t) => { const ms = X.visibleGroup(n, t); const g = ms.length ? ms : X.group(n, t); return g.length ? g.reduce((s, m) => s + m.p[1], 0) / g.length : MARKS[n]?.[0]?.p?.[1] ?? 0; };
const groupPts = (n, ts) => { const o = []; for (const t of ts) { let ms = X.visibleGroup(n, t); if (n === 8) ms = ms.filter((m) => m.kind === 'maid' || m.kind === 'cow'); for (const m of ms) o.push(m.p, [m.p[0], m.p[1] + m.h * 0.5, m.p[2]], [m.p[0], m.p[1] + m.h, m.p[2]]); } return o; };
const kidsPts = (ts) => { const o = []; for (const t of ts) for (const m of X.visibleGroup('kids', t)) o.push(m.p, [m.p[0], m.p[1] + m.h * 0.5, m.p[2]], [m.p[0], m.p[1] + m.h, m.p[2]]); return o; };
const signPts = (n) => { const s = STATION[n]; return [[s.sign[0], s.sign[1] + 0.2, s.sign[2]], [s.sign[0], s.sign[1] + 1.75, s.sign[2]], [s.sign[0] + 0.4, s.sign[1] + 1.1, s.sign[2]], [s.sign[0] - 0.4, s.sign[1] + 1.1, s.sign[2]]]; };
const times = (a, b, step = 0.5) => { const o = []; for (let t = a; t <= b + 1e-9; t += step) o.push(r2(t)); if (o.at(-1) < b - 0.1) o.push(r2(b)); return o; };
const azDir = (f, s, thDeg) => { const th = thDeg * D2R; const x = cos(th) * f[0] + sin(th) * s[0], z = cos(th) * f[1] + sin(th) * s[1]; return atan2(x, z) * R2D; };
/** circular mean facing (x,z) of the visible members of group n over [a,b] (falls back to `dflt`) */
const meanFwdWin = (n, a, b, dflt) => { let x = 0, z = 0; for (const t of times(a, b, 0.5)) for (const m of X.visibleGroup(n, t)) { x += m.fwd[0]; z += m.fwd[2]; } const l = hypot(x, z); return l > 0.05 ? [x / l, z / l] : dflt; };
const centre = (pts) => { const m = [0, 0, 0]; for (const p of pts) for (let k = 0; k < 3; k++) m[k] += p[k]; return mul(m, 1 / (pts.length || 1)); };

// ---- camera families (v1 famToy, with the PLAN-C move limits): K static, P push <= 14%, D dolly, O arc, C crane, Ti tilt
const ASP = L.ASP;
function famToy(fam, f, durS, fov, dir = 1) {
  const cam = L.mkCam(f.from, f.look, fov);
  switch (fam) {
    case 'K': return { from: f.from, look: f.look, fov };
    case 'P': { const dv = sub(f.from, f.look); return { from: add(f.look, mul(dv, 1.13)), look: f.look, fov, to: f.from }; } // push in
    case 'Pb': { const dv = sub(f.from, f.look); return { from: f.from, look: f.look, fov, to: add(f.look, mul(dv, 1.12)) }; } // slow pull-back
    case 'D': { const s = min(0.12 * f.dist * cam.ty * ASP, 0.3 * durS) / 2; const sh = mul(cam.r, s * dir); return { from: sub(f.from, sh), look: sub(f.look, sh), fov, to: add(f.from, sh), look2: add(f.look, sh) }; }
    case 'O': { const dl = min(20, 6 * durS) / 2; const a0 = atan2(f.from[0] - f.look[0], f.from[2] - f.look[2]); const rr = hypot(f.from[0] - f.look[0], f.from[2] - f.look[2]); const at = (a) => [f.look[0] + rr * sin(a), f.from[1], f.look[2] + rr * cos(a)]; return { from: at(a0 - dir * dl * D2R), look: f.look, fov, to: at(a0 + dir * dl * D2R) }; }
    case 'C': { const dy = min(0.16 * f.dist, 1.4); return { from: add(f.from, [0, -dy / 2 * dir, 0]), look: f.look, fov, to: add(f.from, [0, dy / 2 * dir, 0]) }; }
    case 'Ti': { const dl = 0.1 * f.dist * cam.ty; return { from: f.from, look: add(f.look, [0, -dl / 2 * dir, 0]), fov, look2: add(f.look, [0, dl / 2 * dir, 0]) }; }
    default: return null;
  }
}
let curT = 0; // mid time of the shot being solved
/** L.fit, then pushed back along the lens axis (eye height kept) until the lens is >= 1.6 m from every solid (PLAN-C rule 5) */
function fit(pts, o) {
  const f = L.fit(pts, o); if (o.noBack) return f; let k = 1; let from = f.from;
  for (let i = 0; i < 8; i++) { const cl = X.solidClearance(from, curT); if (cl.d >= 1.6) break; k += 0.18; from = [f.look[0] + (f.from[0] - f.look[0]) * k, o.eye != null ? X.surfY(f.look[0] + (f.from[0] - f.look[0]) * k, f.look[2] + (f.from[2] - f.look[2]) * k) + o.eye : f.from[1] + (f.from[1] - f.look[1]) * (k - 1), f.look[2] + (f.from[2] - f.look[2]) * k]; if (o.eye != null && o.baseY != null) from[1] = o.baseY + o.eye; }
  return { ...f, from, dist: dist(from, f.look) };
}

// ================================================================ need builders
const NEEDGAP = 0.12;
const lineOf = (u, p) => lines[p.line];
const partWindow = (u, p) => { const ln = lines[p.line]; const a = max(u.t0 + 0.15, ln.start); return [a, min(u.t1 - 0.03, ln.end)]; };
const groupNeeds = (u, p, extra = {}) => { const [a, b] = partWindow(u, p); const n = p.n; return [{ type: 'group', n, a, b, cone: 70, label: 'G' + n, fill: u.parts.length === 1 ? [0.5, 0.8] : null, ...extra }, { type: 'group', n, a, b: min(b, a + 0.9), cone: 45, faceOnly: true, label: 'G' + n + ' number word', soft: extra.soft }]; };
const kidsNeeds = (a, b, ord, me, extra = {}) => { const o = [{ type: 'kids', a, b, cone: 70, hdr: !!extra.hdr, pxFrom: ord != null ? ord - 0.4 : null, pxTo: ord != null ? ord + 1.4 : null, label: 'kids', soft: extra.soft, noOcc: extra.noOcc }]; if (ord != null) o.push({ type: 'kids', a: ord - 0.3, b: ord + 0.5, cone: 55, faceOnly: true, label: 'kids ordinal word', soft: extra.soft }); if (me != null) o.push({ type: 'kids', a: me - 0.2, b: me + 0.6, cone: 55, faceOnly: true, label: 'kids "me"', soft: extra.soft }); return o; };

// ================================================================ solving
let relax = false; const bad = (d, lo, hi) => !relax && (d > hi || d < lo);
function solve(spec, prev, dbg) {
  relax = false; let r = solve1(spec, prev, dbg); if (!r) { relax = true; r = solve1(spec, prev, dbg); relax = false; } return r;
}
function solve1(spec, prev, dbg) {
  const cands = []; let n = 0;
  for (const c of spec.gen()) { n++; const shot = { ...spec.shot, toy: c.toy, meta: { ...spec.shot.meta, family: c.fam, ...(c.meta || {}) } }; const ev = G.evaluate(shot, null, G.cacheProvider, { level: 0 }); const hard = ev.fails.filter((f) => !f.soft); const score = ev.fails.reduce((s, f) => s + f.w * (f.soft ? 0.2 : 1), 0) + c.pen; cands.push({ shot, hard: hard.length, score, ev }); if (n >= (spec.maxCands || 1600)) break; if (hard.length === 0 && score < 1.2 && !spec.exhaust) break; }
  if (!cands.length) return null; cands.sort((a, b) => a.score - b.score); let best = null; const top = cands.slice(0, 7);
  for (const c of top) { const ev = G.evaluate(c.shot, prev, G.cacheProvider, { level: 2 }); const sm = G.gSame(c.shot, prev); if (sm) ev.fails.push({ ...sm, soft: false }); const hard = ev.fails.filter((f) => !f.soft); const score = ev.fails.reduce((s, f) => s + f.w * (f.soft ? 0.2 : 1), 0) + (c.score - c.ev.fails.reduce((s, f) => s + f.w * (f.soft ? 0.2 : 1), 0)); if (!best || score < best.score) best = { shot: c.shot, ev, hard: hard.length, score }; if (hard.length === 0 && score < 1) break; }
  if (dbg) console.error('tried', n, 'best', best?.score, best?.ev.fails.map((f) => f.g + ': ' + f.msg).join('\n  '));
  return best;
}
const mkShot = (u, kind, title, needs, meta = {}) => ({ id: 0, title, t0: u.t0, t1: u.t1, need: needs, meta: { kind, v: u.v, role: u.role, ...meta }, u });
const stationAxis = (n) => ({ f: STATION[n].F, s: STATION[n].S });

// ---------------------------------------------------------------- H: the header ("The Nth day"): lens ahead of the kids on their path, sign beside the lens
function specH(u) {
  const N = u.v; const st = STATION[N]; const ln = lines[u.lines[0]]; const ordT = ORD[N - 1]; const needs = [...kidsNeeds(u.t0 + 0.12, u.t1 - 0.02, ordT, null, { hdr: true }), { type: 'sign', n: N, a: ordT - 0.1, b: u.t1 - 0.02, numeral: true, label: 'sign ' + N }];
  const shot = mkShot(u, 'H', `V${N} H the ${ORDW[N]} day: kids arrive at sign ${N}`, needs, { faceAz: azDir(st.F, st.S, 0), focus: st.sign });
  const ts = times(u.t0 + 0.1, u.t1 - 0.05, 0.5); const pts = [...kidsPts(ts), ...signPts(N).slice(0, 2)];
  const base = st.sign[1];
  return { shot, gen: function* () {
    let ci = 0; const sg0 = N % 2 ? 1 : -1;
    for (const ph of [0, 1]) for (const fam of (ph ? ['K', 'P'] : ['K', 'P', 'D'])) for (const th of (ph ? [45, -45, 55, -55, 70, -70, 85, -85, 100, -100] : [0, 14, -14, 26, -26, 36, -36]).map((x) => x * sg0)) for (const eye of [0.85, 0.78, 0.92]) for (const fov of (ph ? [35, 38] : [33, 31, 35])) for (const m of [0.88, 0.8]) {
      const az = azDir(st.F, st.S, th); const f = fit(pts, { az, eye, baseY: base, fov, m }); if (bad(f.dist, 1.8, 7.5)) continue; yield { toy: famToy(fam, f, dur(u), fov, sg0), fam, pen: ci++ * 0.002 + (fam === 'K' ? 0 : fam === 'P' ? 0.3 : 0.5) + (abs(th) > 30 ? 0.3 : 0) + ph * 1.5 };
    } } };
}
// ---------------------------------------------------------------- T: "my true love sent to me": the group enters from -s, lands, the kids watch and turn to the lens on "me"
function specT(u, merged = false) {
  const N = u.v; const st = STATION[N]; const ln = lines[u.lines[merged ? 1 : 0]]; const meT = word(ln.i, 'me')?.start ?? ln.end - 0.5; const ordT = ORD[N - 1];
  const hdr = merged ? kidsNeeds(u.t0 + 0.12, u.t0 + 2.6, ordT, null, { hdr: true }) : []; const needs = [...hdr, ...kidsNeeds(merged ? u.t0 + 2.6 : u.t0 + 0.15, u.t1 - 0.02, null, meT), { type: 'group', n: N, a: max(u.t0 + 1.0, meT - 0.9), b: u.t1 - 0.02, cone: 70, label: 'T group N lands', soft: [3, 5, 8, 9, 10].includes(N), counted: true }];
  if (merged) needs.push({ type: 'sign', n: N, a: ordT - 0.1, b: u.t0 + 2.8, numeral: true, label: 'sign ' + N });
  if (!merged && u.parts.length > 1) for (const p of u.parts.slice(1)) needs.push(...groupNeeds(u, p));
  const shot = mkShot(u, merged ? 'HT' : 'T', merged ? `V${N} H+T the ${ORDW[N]} day, my true love: ${GN[N]} arrive` : `V${N} T my true love: ${GN[N]} arrive`, needs, { v: N, faceAz: azDir(st.F, st.S, 0), focus: st.group ? [st.group[0], st.sign[1], st.group[1]] : st.sign, entry: N });
  const tL = u.t1 - 0.35; const tt = times(u.t0 + 0.1, u.t1 - 0.05, 0.6); const gp = groupPts(N, [u.t1 - 0.3, u.t1 - 0.05]); const kp = kidsPts([...tt]); const fs = meanFwdWin(N, max(u.t0, u.t1 - 1.2), u.t1, (() => { const m4 = X.group(N, 400); return m4.length ? X.meanFwd(m4) : st.F; })()); const s = st.S;
  const eyeG = EYE_G[N]; const ctr = centre([...gp, ...kp]); const base = BASEKIND(N, tL);
  const pts = N <= 12 && gp.length ? [...gp, ...kp] : [...kp, ...signPts(N)];
  return { shot, gen: function* () {
    let ci = 0; const sg0 = N % 2 ? 1 : -1; const fixedF = hypot(fs[0], fs[1]) > 0.1 ? fs : st.F;
    for (const ph of [0, 1]) for (const fam of (ph ? ['K', 'P'] : merged ? ['O', 'K', 'D'] : ['K', 'P', 'D'])) for (const th of (ph ? [-48, -56, -64, 40, 48, 56, 64, -75, 75, -90, 90] : [-26, -32, -20, -36, -14, -42, 26, 32, 0])) for (const eye of [eyeG[0] + 0.1, 0.8, 1.0, 0.65, 1.2]) for (const fov of [36, 34, 38, 40]) {
      const az = azDir(fixedF, s, th); const f = fit(pts, { az, eye, baseY: Math.max(base, X.surfY(ctr[0], ctr[2])) - (N <= 7 && N !== 5 ? 0 : 0), fov, m: 0.9 }); if (bad(f.dist, 2.2, 12)) continue;
      yield { toy: famToy(fam, f, dur(u), fov, sg0), fam, pen: ci++ * 0.003 + (th > 0 ? 0.5 : 0) + (fam === 'K' ? 0 : 0.2) + (abs(f.dist - 7) * 0.04) + ph * 1.5 };
    } } };
}
// ---------------------------------------------------------------- G: the countdown lines
const PORTRAIT = (a) => (a <= 0 ? { th: [-14, -10, -18, -6, 8, 20], dm: 0.72, fov: [34, 31, 36], fam: ['K', 'P'] } : a === 1 ? { th: [0, 6, -6, 10, -10, 14], dm: 0.7, fov: [30, 28, 31, 34], fam: ['P', 'K'] } : a === 2 ? { th: [24, -24, 30, -30, 20, -20], dm: 0.66, fov: [34, 36, 33], fam: ['K', 'D'] } : a <= 5 ? { th: [28, -28, 34, -34, 24, -24, 36, -36], dm: 0.5, fov: [38, 36, 40], fam: ['D', 'K', 'O'] } : { th: [6, 0, 12, 15, -6, -12], dm: 0.72, fov: [34, 31, 36], fam: ['P', 'K'] });
function specG(u) {
  const v = u.v; const parts = u.parts; if (parts.length > 1) return specPair(u); const p = parts[0]; const n = p.n; const st = STATION[n]; const a = v - n; const [wa, wb] = partWindow(u, p); const debut = p.debut;
  const needs = groupNeeds(u, p); const near = X.dist(st.sign, STATION[v].sign) < 18 && a === 0; if (a === 0) needs.push(...kidsNeeds(u.t0 + 0.3, u.t1 - 0.03, null, null, { soft: true, noOcc: true }));
  const shot = mkShot(u, 'G', `V${v} ${debut ? 'G' : 'g'}${n} ${GN[n]}`, needs, { v, faceAz: 0, focus: null, bird: n <= 7 && n !== 5 });
  const tm = (wa + wb) / 2; const ts = times(wa, wb, 0.5); const gp = groupPts(n, ts); const base = BASEKIND(n, tm); const fw = meanFwdWin(n, wa, wb, (() => { const m4 = X.group(n, 400); return m4.length ? X.meanFwd(m4) : st.F; })());
  const pr = PORTRAIT(a); const eyes = EYE_G[n]; const kp = a === 0 ? kidsPts(ts) : [];
  shot.meta.faceAz = atan2(fw[0], fw[1]) * R2D; shot.meta.focus = centre(gp.length ? gp : [st.sign]);
  return { shot, gen: function* () {
    let ci = 0; const parity = (v + n) % 2 ? 1 : -1; const thetas = pr.th.map((x) => x * (a >= 2 && a <= 5 ? parity : 1));
    const pts = gp.length ? gp : signPts(n); const ctx = a >= 3 && a <= 5 ? [...pts, ...signPts(n)] : pts;
    const wide = n >= 8; const mls = a >= 3 && a <= 5 ? [0.62, 0.52] : wide ? [0.9, 0.84, 0.76] : [pr.dm, pr.dm - 0.08, pr.dm + 0.1];
    for (const ph of [0, 1]) for (const fam of (ph ? ['K', 'P'] : pr.fam)) for (const th of (ph ? [-36, 36, -45, 45, -55, 55, -65, 65, -75, 75, 30, -30] : thetas)) for (const eye of eyes) for (const fov of (ph ? [36, 40, 33, 43] : pr.fov)) for (const m of (ph ? [0.9, 0.8] : mls)) {
      const az = azDir(fw, st.S, th); const f = fit(ctx, { az, eye, baseY: base, fov, m }); if (bad(f.dist, 1.0, DMAX_G[n] * (a >= 3 && a <= 5 ? 1.7 : 1.3) * (ph ? 1.3 : 1))) continue;
      yield { toy: famToy(fam, f, dur(u), fov, parity), fam, pen: ci++ * 0.002 + (fam === pr.fam[0] ? 0 : 0.25) + ph * 1.5 + (ph && abs(th) > 50 ? 0.4 : 0) };
    } } };
}
// pair: two short lines in neighbouring stations become one pan between them (PLAN-C: short lines)
function specPair(u) {
  const v = u.v; const [pa, pb] = u.parts; const na = pa.n, nb = pb.n; const sa = STATION[na], sb = STATION[nb]; const [wa0, wa1] = partWindow(u, pa), [wb0, wb1] = partWindow(u, pb);
  const needs = [...groupNeeds(u, pa), ...groupNeeds(u, pb)]; const shot = mkShot(u, 'GG', `V${v} g${na}+g${nb} ${GN[na]} + ${GN[nb]}`, needs, { v, faceAz: 0 });
  const A = groupPts(na, times(wa0, wa1, 0.5)), Bp = groupPts(nb, times(wb0, wb1, 0.5)); const fa = meanFwdWin(na, wa0, wa1, STATION[na].F), fb = meanFwdWin(nb, wb0, wb1, STATION[nb].F);
  const f = norm([fa[0] + fb[0], 0, fa[1] + fb[1]]); const fw = [f[0], f[2]]; const cA = centre(A.length ? A : signPts(na)), cB = centre(Bp.length ? Bp : signPts(nb)); shot.meta.focus = mul(add(cA, cB), 0.5);
  shot.meta.faceAz = atan2(fw[0], fw[1]) * R2D;
  return { shot, gen: function* () {
    let ci = 0; const baseA = BASEKIND(na, wa0 + 0.3), baseB = BASEKIND(nb, wb0 + 0.3); const eyeA = EYE_G[na], eyeB = EYE_G[nb];
    for (const fam of ['pan', 'dolly']) for (const th of [0, 12, -12, 22, -22, 32, -32, 42, -42]) for (const eyek of [0, 1, 2]) for (const fov of [38, 40, 36, 42, 44]) for (const m of [0.84, 0.9]) {
      const ea = (eyeA[eyek] + eyeB[eyek]) / 2; const az = azDir(fw, STATION[nb].S, th); const both = [...A, ...Bp]; const fU = fit(both, { az, eye: ea, baseY: (baseA + baseB) / 2, fov, m: 1.9 }); // distance to see both
      const fa2 = fit(A, { az, eye: ea, baseY: (baseA + baseB) / 2, fov, m, look: cA }); const fb2 = fit(Bp, { az, eye: ea, baseY: (baseA + baseB) / 2, fov, m, look: cB });
      const d0 = min(fa2.dist, fb2.dist, fU.dist * 0.98); void d0;
      const from0 = fU.from; const lookA = cA, lookB = cB; const tA = (wa1 + wb0) / 2 - 0.4, tB = (wa1 + wb0) / 2 + 0.4;
      // lens fixed (or a very small drift), the look moves from group A to group B between the two lines
      const mv = fam === 'pan' ? [0, 0, 0] : mul(norm(sub(add(cB, [0, 0, 0]), cA)), min(1.0, 0.18 * dur(u)));
      const track = { t0: u.t0, t1: u.t1, from: [[u.t0, ...from0], [u.t1, ...add(from0, mv)]], look: [[u.t0, ...lookA], [tA, ...lookA], [tB, ...lookB], [u.t1, ...lookB]], fov, step: 0.25 };
      yield { toy: { track }, fam: fam === 'pan' ? 'Pan' : 'Dly', pen: ci++ * 0.004 + (fam === 'pan' ? 0 : 0.2), meta: { moving: true } };
    } } };
}
// ---------------------------------------------------------------- P: "and a partridge in a pear tree" (pull-back from the bird, wider each verse; V10-12 end in the R review wide)
function specP(u) {
  const v = u.v; const p = u.parts[0]; const ln = lines[p.line]; const needs = [{ type: 'group', n: 1, a: u.t0 + 0.2, b: u.t1 - 0.03, cone: 70, label: 'partridge' }, { type: 'group', n: 1, a: u.t0 + 0.2, b: min(u.t1, u.t0 + 1.4), cone: 45, faceOnly: true, label: 'partridge face' }, { type: 'sign', n: 1, a: u.t0 + 0.75 * dur(u), b: u.t1 - 0.03, label: 'sign 1', soft: true }];
  const shot = mkShot(u, 'P', `V${v} P and a partridge in a pear tree${v === 1 ? ' (first gift)' : ''}`, needs, { v, pullback: true, faceAz: 45 });
  const ts = times(u.t0 + 0.2, u.t1 - 0.05, 0.5); const bird = X.visibleGroup(1, u.t0 + 0.5)[0] || X.group(1, 400)[0]; const gp = groupPts(1, ts); const fwB = bird ? [bird.fwd[0], bird.fwd[2]] : [0.95, 0.3]; const base = bird ? bird.p[1] : 1.65; const perch = bird ? bird.p : MARKS[1][0].p; shot.meta.faceAz = atan2(fwB[0], fwB[1]) * R2D; shot.meta.focus = centre(gp);
  const rad = 0.9 + 0.62 * (v - 1); const wide = [...gp, ...signPts(1), add(perch, [rad, 0, 0]), add(perch, [-rad, 0, 0]), add(perch, [0, 0.45 * rad, 0])]; const look0 = add(perch, [0, 0.12, 0]);
  return { shot, gen: function* () {
    let ci = 0; const sgs = (v % 2 ? 1 : -1);
    for (const ph of [0, 1]) for (const th of (ph ? [50, -50, 62, -62, 75, -75, 90, -90] : [0, 14, -14, 26, -26, 38, -38, 8, -8]).map((x) => x * sgs)) for (const [fovA, fovB] of [[30, 34], [28, 33], [31, 36]]) for (const sc of [0.9, 1.05, 0.78, 1.3]) for (const eye of [0.2, 0.12, 0.3, 0.5]) {
      const az = azDir(fwB, STATION[1].S, th); const f = fit(wide, { az, eye, baseY: base, fov: fovB, m: 0.93 * sc }); const start = add(look0, mul(sub(f.from, look0), 0.5)); const l1 = lerp(0, 1, 0.5);
      const t1 = { from: start, look: look0, fov: fovA, to: f.from, look2: add(look0, mul(sub(f.look, look0), 0.45)), fov2: fovB }; void l1;
      yield { toy: t1, fam: 'Pb', pen: ci++ * 0.004 + (abs(th) > 30 ? 0.2 : 0) + ph * 1.5, meta: { pullback: true } };
    } } };
}
// ---------------------------------------------------------------- R: the review wide (V10-V12): everything that has arrived and every lantern
function specR(u) {
  const v = u.v; const tEnd = u.t1 - 0.2; const pts = []; for (let n = 1; n <= (v === 12 ? 12 : v); n++) pts.push(...groupPts(n, [tEnd])); if (v === 12) pts.push(...groupPts(13, [tEnd])); pts.push(...kidsPts([tEnd])); for (let n = 1; n <= v; n++) pts.push([STATION[n].sign[0], STATION[n].sign[1] + 1.9, STATION[n].sign[2]]);
  const needs = [{ type: 'pts', pts: pts.filter((p, i) => i % 1 === 0), a: u.t0 + 0.6 * dur(u), b: u.t1 - 0.03, label: 'R all groups and lanterns', soft: false }];
  const shot = mkShot(u, 'R', `V${v} R review wide: ${v === 12 ? 'all 78 together' : 'everything so far'}`, needs, { v, faceAz: 0, noBackTest: true, focus: centre(pts), continues: true });
  return { shot, maxCands: 400, gen: function* () {
    let ci = 0; for (const az of [0, 14, -14, 28, -28, 42, -42, 56, -56, 70, -70, 80, -80]) for (const [e0, e1] of [[34, 40], [30, 38], [26, 36], [38, 40], [20, 32]]) { const fov = 45; const f0 = fit(pts, { az, el: e0, fov, m: 0.9 }); const f1 = fit(pts, { az, el: e1, fov, m: 0.9 }); yield { toy: { from: f0.from, look: f0.look, fov, to: f1.from, look2: f1.look, fov2: fov }, fam: 'C', pen: ci++ * 0.01 }; } } };
}
// ---------------------------------------------------------------- V12 and outro specials
function specH12(u) {
  const st = STATION[12]; const needs = [...kidsNeeds(u.t0 + 0.12, u.t1 - 0.02, ORD[11], null, { hdr: false }), { type: 'group', n: 12, a: u.t0 + 0.3, b: u.t1 - 0.03, cone: 70, label: 'drummers', soft: true, counted: false }, { type: 'nana', a: u.t0 + 1.2, b: u.t1 - 0.03, cone: 70, label: 'Nana', soft: true }];
  const shot = mkShot(u, 'H', 'V12 H the twelfth day: drummers and Nana come over the crest, kids watch', needs, { v: 12, faceAz: 180, lead: false, noBackTest: false, focus: [0, 5.6, -33], fgOk: [] });
  const ts = times(u.t0 + 0.1, u.t1 - 0.05, 0.6); const pts = [...kidsPts(ts), ...groupPts(12, [u.t1 - 0.1]), ...groupPts(13, [u.t1 - 0.1])];
  return { shot, gen: function* () {
    let ci = 0; for (const fam of ['K', 'P', 'D']) for (const az of [-35, -50, -20, -65, -80, 35, 50, 20, 0]) for (const eye of [0.5, 0.8, 1.1]) for (const fov of [40, 38, 36, 43]) { const f = fit(pts, { az: az + 180 + 0, eye, baseY: 5.4, fov, m: 0.9 }); if (bad(f.dist, 3, 40)) continue; const f2 = { ...f }; yield { toy: famToy(fam, f2, dur(u), fov, 1), fam, pen: ci++ * 0.002 }; }
    // from the south (the summit front): lens looks north toward the crest
    for (const az of [0, 14, -14, 28, -28, 40, -40]) for (const eye of [0.5, 0.8, 1.1]) for (const fov of [40, 38, 43]) { const f = fit(pts, { az, eye, baseY: 5.4, fov, m: 0.9 }); if (bad(f.dist, 3, 40)) continue; yield { toy: famToy('K', f, dur(u), fov, 1), fam: 'K', pen: 1 + ci++ * 0.002 }; } } };
}
function specT12(u) {
  const hugT = 254.3; const needs = [{ type: 'kids', a: u.t0 + 0.3, b: u.t1 - 0.03, cone: 70, label: 'kids run and hug' }, { type: 'nana', a: u.t0 + 0.3, b: u.t1 - 0.03, cone: 70, label: 'Nana', noOcc: false }, { type: 'kids', a: hugT, b: u.t1 - 0.03, cone: 55, faceOnly: true, label: 'kids in the hug' }];
  const shot = mkShot(u, 'T', 'V12 T my true love: the run and the hug (side two-shot)', needs, { v: 12, faceAz: 180, entry: 13, focus: [0.3, 6.1, -31.4] });
  const pts = [...kidsPts([252.5, 253.3, 254.0, 254.7]), ...groupPts(13, [253.0, 254.5])];
  return { shot, gen: function* () {
    let ci = 0; for (const fam of ['O', 'K', 'P']) for (const az of [80, -80, 70, -70, 90, -90, 60, -60]) for (const eye of [0.9, 1.1, 0.7]) for (const fov of [36, 34, 38]) { const f = fit(pts, { az, eye, baseY: 5.4, fov, m: 0.88 }); if (bad(f.dist, 2.5, 14)) continue; yield { toy: famToy(fam, f, dur(u), fov, 1), fam, pen: ci++ * 0.003 + (fam === 'O' ? 0 : 0.2) }; } } };
}
const tobAt = (t) => { const m = X.mstate('cast:toboggan', t); return m; };
function leadTrack(u, ahead, eye, fov, lat = 0) { // keys every 0.25 s from the sled path (ride), `ahead` metres in front of it, `eye` above ground, looking back at the riders
  const rows = []; for (let t = u.t0; t <= u.t1 + 1e-6; t += 0.25) { const tb = L.rideAt ? D.rideAt(min(max(t, D.RIDE_T0), D.RIDE_T1)) : null; const f = [sin(tb.h), 0, cos(tb.h)]; const r = [cos(tb.h), 0, -sin(tb.h)]; const p = add(add(tb.p, mul(f, ahead)), mul(r, lat)); rows.push([r2(t), p[0], X.surfY(p[0], p[2]) + eye, p[2]]); }
  const looks = rows.map(([t, x, y, z]) => { const tb = D.rideAt(min(max(t, D.RIDE_T0), D.RIDE_T1)); return [t, tb.p[0], tb.p[1] + 0.62, tb.p[2]]; });
  return { t0: u.t0, t1: u.t1, from: rows, look: looks, fov, step: 0.25 };
}
function specO(u) {
  const role = u.role; const kidsAll = [{ type: 'kids', a: u.t0 + 0.2, b: u.t1 - 0.03, cone: 70, label: 'kids', soft: role === 'O3' }];
  if (role === 'O1') { const pts = [...groupPts(12, [u.t0 + 1.0]), ...groupPts(13, [u.t0 + 1.0]), ...signPts(12)]; const needs = [{ type: 'group', n: 12, a: u.t0 + 0.3, b: u.t1 - 0.03, cone: 70, label: 'drummers' }, ...kidsAll.map((k) => ({ ...k, soft: true }))];
    const shot = mkShot(u, 'O', 'O1 drum count-off 1-12, every lantern pops', needs, { v: 13, faceAz: 0, focus: centre(pts) }); return { shot, gen: function* () { let ci = 0; for (const fam of ['K', 'P']) for (const az of [0, 10, -10, 22, -22, 34, -34]) for (const eye of [1.0, 0.9, 1.15]) for (const fov of [38, 36, 40]) { const f = fit([...groupPts(12, [u.t0 + 1.0]), ...kidsPts([u.t0 + 1.0])], { az, eye, baseY: 5.4, fov, m: 0.9 }); if (bad(f.dist, 3, 26)) continue; yield { toy: famToy(fam, f, dur(u), fov, 1), fam, pen: ci++ * 0.003 }; } } }; }
  if (role === 'O2') { const needs = [{ type: 'sled', a: u.t0 + 0.2, b: u.t1 - 0.03, label: 'sled', counted: false }, ...kidsAll]; const shot = mkShot(u, 'O', 'O2 side-on at the feet: everyone sits, Nana pushes off', needs, { v: 13, faceAz: 90, focus: [2.6, 5.5, -30.6] });
    return { shot, gen: function* () { let ci = 0; const tb = D.rideAt(D.RIDE_T0); const sled = tobAt(u.t0 + 1.0)?.p ?? tb.p; const h = tb.h; const r = [cos(h), 0, -sin(h)]; const f = [sin(h), 0, cos(h)];
      for (const fam of ['K', 'P', 'D']) for (const side of [1, -1]) for (const dd of [4.2, 5.0, 3.6]) for (const fwdOff of [0.8, 0, -0.8]) for (const fov of [36, 38, 34]) { const c = add(add(sled, mul(r, dd * side)), mul(f, fwdOff)); const from = [c[0], X.surfY(c[0], c[2]) + 0.55, c[2]]; const look = add(sled, [0, 0.45, 0]); yield { toy: famToy(fam, { from, look, dist: dd }, dur(u), fov, side), fam, pen: ci++ * 0.002 }; } } }; }
  if (role === 'O3') { const needs = [{ type: 'kids', a: u.t0 + 0.2, b: u.t1 - 0.03, cone: 70, label: 'riders faces' }, { type: 'sled', a: u.t0 + 0.2, b: u.t1 - 0.03, label: 'sled', counted: false }]; const shot = mkShot(u, 'O', 'O3 the ride down: lead track ahead of the sled, faces to the lens', needs, { v: 13, lead: true, leadMax: 1.6, faceAz: 0, noBackTest: false, focus: [1.5, 3, -18] });
    return { shot, gen: function* () { let ci = 0; for (const ahead of [4.2, 3.6, 4.8, 3.2]) for (const eye of [0.9, 1.1, 0.75]) for (const fov of [36, 34, 38]) for (const lat of [0, 0.5, -0.5]) yield { toy: { track: leadTrack(u, ahead, eye, fov, lat) }, fam: 'Lead', pen: ci++ * 0.003, meta: { lead: true } }; } }; }
  if (role === 'O4a') { const needs = [{ type: 'kids', a: 298.2, b: u.t1 - 0.03, cone: 70, label: 'kids react' }, { type: 'sled', a: 298.0, b: u.t1 - 0.03, label: 'sled', counted: false }]; const shot = mkShot(u, 'O', 'O4 the soft stop by the pear tree: everyone reacts', needs, { v: 13, faceAz: 0, focus: [3.0, 0.9, 11.8] });
    return { shot, gen: function* () { let ci = 0; for (const [from, look, fov] of [[[4.6, 0.8, 16.8], [3.0, 0.9, 11.6], 34], [[5.2, 0.85, 17.4], [3.0, 0.9, 11.4], 36], [[2.0, 0.9, 17.8], [3.0, 1.0, 11.2], 36], [[6.0, 1.0, 19.5], [3.0, 1.0, 10.8], 38], [[0.5, 0.9, 17.0], [3.0, 0.9, 11.6], 34]]) yield { toy: { from, look, fov }, fam: 'K', pen: ci++ * 0.1 }; } }; }
  // O4b crane to the night wide (continues from O4a's pose)
  const pts = []; for (let n = 1; n <= 12; n++) pts.push(...groupPts(n, [304])); pts.push(...groupPts(13, [304])); pts.push(...kidsPts([304]));
  const needs = [{ type: 'pts', pts, a: 303.0, b: u.t1 - 0.03, label: 'O4b all 78', soft: true }]; const shot = mkShot(u, 'O', 'O4 crane up to the lantern night: all 78 and the star', needs, { v: 13, continues: true, faceAz: 0, noBackTest: true, focus: centre(pts) });
  return { shot, maxCands: 100, gen: function* () { let ci = 0; for (const to of [[3, 7.4, 24], [3, 7, 22], [2, 6.5, 26]]) yield { toy: { from: [4.6, 0.85, 16.8], look: [3.0, 0.9, 11.6], fov: 34, to, look2: [1, 3, -14], fov2: 44 }, fam: 'C', pen: ci++ * 0.1 }; } };
}
const SPECS = { H: (u) => specH(u), T: (u) => specT(u), HT: (u) => specT(u, true), G: (u) => specG(u), P: (u) => specP(u), R: (u) => specR(u), O1: specO, O2: specO, O3: specO, O4a: specO, O4b: specO };
function specFor(u) { if (u.v === 12 && u.role === 'H') return specH12(u); if (u.v === 12 && u.role === 'T') return specT12(u); if (u.role === 'TG') return specT(u, false); return SPECS[u.role](u); }

// ================================================================ light (PLAN-C script via TwelveData2.skyAt2) and per-shot extras
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const rgbHex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mixHex = (a, b, k) => rgbHex(hexRGB(a).map((x, i) => lerp(x, hexRGB(b)[i], k)));
function cineAt(t) { const s = D.skyAt2(t); const el = s.elev * D2R; const night = s.stage >= 4; const dirv = night ? [-0.35, sin(el) * 1.2, 0.62] : [0.35, sin(el) * 1.1, 0.68];
  return { hemi: { sky: mixHex(s.hor, '#FFFFFF', 0.4), ground: '#EEF0F6', i: r2(s.hemi) }, sun: { color: s.sun, i: r2(s.sunI), pos: dirv.map(r2) }, rim: { color: '#F4F2FF', i: r2(0.45 + s.fill) }, env: 0.3, bg: s.top }; }
const GRADE = { exposure: 1.0, sat: 1.1, contrast: 1.04, temp: 0, shadows: '#1c2233', highlights: '#ffffff', vignette: 0.1, bloom: 0.25, threshold: 0.9 };
const SHAFT = new Set(['1H', '1G1', '5G5', '9G9', '12T', 'R12', 'O4b']);
function lightFor(s) {
  const u = s.u; const v = min(12, u.v === 13 ? 12 : u.v); const fov0 = s.toy.track ? [].concat(s.toy.track.fov)[0] : s.toy.keys ? s.toy.keys[0].fov : s.toy.fov; const close = fov0 <= 31.5, grp = fov0 <= 36;
  let ao = close ? 0.45 : grp ? 0.40 : 0.30, aoR = close ? 0.18 : grp ? 0.25 : 0.35; if (v >= 10) ao = r2(ao - 0.1);
  const key = u.role === 'H' && v === 1 ? '1H' : u.role === 'G' && u.parts[0].debut && v === u.parts[0].n && [1, 5, 9].includes(v) ? v + 'G' + v : u.role === 'P' && v === 1 ? '1G1' : u.role === 'T' && v === 12 ? '12T' : u.role === 'R' && v === 12 ? 'R12' : u.role === 'O4b' ? 'O4b' : '';
  const ringG = u.role === 'G' && u.parts.some((p) => p.n === 5); const live = ringG || (u.role === 'H' && v === 12) || u.role === 'O1';
  const c0 = camAt(s.toy, s.t0, s.t1, s.t0 + 0.01); const look = c0.look; const toward = norm(sub(look, c0.from)); const hq = { ao, aoR, env: !!live };
  if (SHAFT.has(key)) hq.shaft = { pos: add(add(look, mul(toward, 60)), [0, 30, 0]).map((x) => r2(x)), k: 0.3, color: '#F4F2FF' };
  const L0 = { preset: 'day', cine: cineAt(u.role === 'H' ? s.t0 : min(s.t1, max(s.t0, s.t0 + D.SKY2_FADE))), grade: { ...GRADE, bloom: r2(0.25 + D.skyAt2(s.t0).bloom * 0.6) }, hq, twelve: { v2: true } };
  if (u.role === 'H' && [4, 6, 8, 10, 12].includes(v)) { // the sky changes inside the header shot over its whole length (>= 3 s: the header is 2.6-3.6 s long; keys are relative to the shot start)
    const ks = []; const span = Math.max(s.t1 - s.t0, 0.01); for (let t = s.t0; t <= s.t1 + 1e-6; t += 0.5) ks.push({ t: r2(t - s.t0), cine: cineAt(t + (D.SKY2_FADE - Math.min(D.SKY2_FADE, span)) * (t - s.t0) / span), grade: { ...GRADE, bloom: r2(0.25 + D.skyAt2(t).bloom * 0.6) } }); L0.keys = ks; }
  return L0;
}
function poolFor(s) { // the lantern pool: auto = the 4 lit sign lanterns nearest the look point (stage); lords shots use their own lantern posts
  const u = s.u; if (u.role === 'G' && u.parts.some((p) => p.n === 10)) return [3, 4, 5, 6].map((i) => ({ lord: i, i: 0.8, dist: 4 })); return 'auto'; }

// ================================================================ planning all shots
export function buildShots() {
  const out = []; let prev = null; const sideLog = {};
  units.forEach((u, idx) => {
    curT = (u.t0 + u.t1) / 2; const spec = specFor(u); spec.shot.id = idx + 1; if (EXC_SHORT.has(u.lines[0]) && u.lines.length === 1) spec.shot.meta.exceptShort = true;
    if (u.role === 'O4b') { const a = out.at(-1); spec.gen = function* () { yield { toy: { from: a.toy.from ?? a.toy.to, look: a.toy.look, fov: a.toy.fov, to: [3, 7.4, 24], look2: [1, 3, -14], fov2: 44 }, fam: 'C', pen: 0 }; yield* [[3, 7, 22], [2, 6.5, 26]].map((to, i) => ({ toy: { from: a.toy.from, look: a.toy.look, fov: a.toy.fov, to, look2: [1, 3, -14], fov2: 44 }, fam: 'C', pen: 0.1 + i * 0.1 })); }; }
    const best = solve(spec, prev?.shot ?? null, String(idx + 1) === process.env.DEBUG_SHOT); const s = best.shot; s.u = u; s.title = spec.shot.title; s.ev = best.ev; s.score = best.score; s.hard = best.hard;
    prev = best; out.push(s); log(idx + 1, s.title, s.meta.family, best.hard, r2(best.score));
  });
  out.forEach((s) => { s.light = lightFor(s); s.set = { twelve2: { pool: poolFor(s), hq: undefined } }; });
  return out;
}
export function applyFixes(payloads) { // shotfix2/*.json = { "<shot no>": { toy, lighting?, note } }
  const dir = X.here('./shotfix2'); let n = 0; if (!fs.existsSync(dir)) return 0;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) { const F = JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8')); for (const [no, o] of Object.entries(F)) { const p = payloads[Number(no) - 1]; if (!p) continue; if (o.toy) p.camera.toy = o.toy; if (o.lighting) p.lighting = { ...p.lighting, ...o.lighting }; n++; } }
  return n;
}
const rv = (a) => a.map(r2);
function roundToy(t) {
  if (t.track) return { track: { ...t.track, from: t.track.from.map((r) => rv(r)), look: Array.isArray(t.track.look[0]) ? t.track.look.map((r) => rv(r)) : rv(t.track.look) } };
  if (t.keys) return { keys: t.keys.map((k) => ({ t: k.t, from: rv(k.from), look: rv(k.look), fov: r2(k.fov) })) };
  const o = { from: rv(t.from), look: rv(t.look), fov: r2(t.fov) }; if (t.to) o.to = rv(t.to); if (t.look2) o.look2 = rv(t.look2); if (t.fov2) o.fov2 = r2(t.fov2); if (t.linear) o.linear = true; return o;
}
export function toPayload(s, k) {
  const u = s.u; const lf = min(...u.lines); const lt = max(...u.lines);
  return { title: `${String(k + 1).padStart(2, '0')} ${s.title}`, line_from: lf, line_to: lt, start_override: r2(s.t0), end_override: r2(s.t1), setting: s.set, actors: [], camera: { toy: roundToy(s.toy), dof: 'off', transition: 'cut' }, lighting: s.light };
}
// ================================================================ main
const isMain = !!process.argv[1] && /direction2\.mjs$/.test(process.argv[1]);
if (isMain) {
  const shots = buildShots(); const payloads = shots.map((s, k) => toPayload(s, k)); const nFix = applyFixes(payloads); if (nFix) console.log('shotfix2 applied:', nFix);
  const gaps = shots.reduce((c, s, i) => c + (i && abs(s.t0 - shots[i - 1].t1) > 1e-6 ? 1 : 0), 0);
  const ji = process.argv.indexOf('--json');
  if (ji > 0) { fs.writeFileSync(process.argv[ji + 1], JSON.stringify(payloads.map((p, i) => ({ ...p, _meta: { id: shots[i].id, kind: shots[i].meta.kind, v: shots[i].meta.v, family: shots[i].meta.family, hard: shots[i].ev.fails.filter((f) => !f.soft).map((f) => f.g + ': ' + f.msg), soft: shots[i].ev.fails.filter((f) => f.soft).map((f) => f.g + ': ' + f.msg), need: shots[i].need, focus: shots[i].meta.focus, faceAz: shots[i].meta.faceAz, entry: shots[i].meta.entry ?? null, lead: !!shots[i].meta.lead, leadMax: shots[i].meta.leadMax ?? null, exceptShort: !!shots[i].meta.exceptShort, continues: !!shots[i].meta.continues, noBackTest: !!shots[i].meta.noBackTest, pullback: !!shots[i].meta.pullback } })), null, 1)); console.log('wrote', process.argv[ji + 1]); }
  const hardN = shots.reduce((s, x) => s + x.ev.fails.filter((f) => !f.soft).length, 0);
  console.log(shots.length, 'shots', `0 - ${shots.at(-1).t1}`, 'gaps', gaps, 'solver hard issues (node tier)', hardN);
  if (process.env.DRY) process.exit(0);
  if (!B) { console.log('no STUDIO_URL set: nothing written (use DRY=1 --json out.json to list)'); process.exit(0); }
  const call = async (m, u2, b) => { const r = await fetch(B + u2, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u2}: ${j.error}`); return j; };
  for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
  for (const p of payloads) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: p.title }); await call('PUT', `/api/scene-shots/${c.id}`, p); }
  console.log('shots', payloads.length, 'episode', EP);
}
