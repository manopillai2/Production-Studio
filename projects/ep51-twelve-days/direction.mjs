// Ep 51 "The Twelve Days of Christmas": DIRECTION (cameras, cuts, light). Generates the whole shot list from the verse recipe (PLAN.md), the camera/light plan (PLAN-C) and the song timing.
// Cameras are SOLVED: for every shot a list of candidate cameras (family, azimuth, height, lens) is tried in preference order and scored by the same evaluator the frame check uses (checks/lib.mjs).
// usage:  DRY=1 node projects/ep51-twelve-days/direction.mjs [--json out.json]        (lists/solves only; never touches the database)
//         STUDIO_URL=http://localhost:5175 node projects/ep51-twelve-days/direction.mjs   (build lead: deletes the old shots of episode 51 and writes the new ones)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as L from './checks/lib.mjs';

const EP = 51; const B = process.env.STUDIO_URL || 'http://localhost:5175';
const T = JSON.parse(fs.readFileSync(new URL('./music/timing.json', import.meta.url)));
const { sin, cos, atan2, hypot, min, max, abs } = Math;
const { D2R, R2D, add, sub, mul, dist, vlerp, lerp, clamp, r2, ORD, SIGNS, MARKS, ENTER } = L;
const log = (...a) => { if (process.env.VERBOSE) console.error(...a); };

// ================================================================ tables (PLAN-C)
const FAM_T = { 1: 'C', 2: 'P', 3: 'L', 4: 'Ti', 5: 'C', 6: 'D', 7: 'O', 8: 'L', 9: 'S', 10: 'L', 11: 'Ld', 12: 'C' }; // header+"my true love" arrival shot family per verse
const FAM_G = { 2: ['P', 'O'], 3: ['L', 'D'], 4: ['Ti', 'P'], 5: ['T', 'C'], 6: ['L', 'D'], 7: ['T', 'O'], 8: ['D', 'P'], 9: ['S', 'T'], 10: ['L', 'D'], 11: ['Ld', 'S'] };
const EYE = { 1: 0.4, 2: 0.4, 3: 0.4, 4: 0.4, 5: 0.45, 6: 0.5, 7: 0.5, 8: 0.8, 9: 0.85, 10: 0.85, 11: 0.85, 12: 0.8 }; // L low hero: camera above the subject base (birds .3-.5, people at chest/child eye)
const P_BASES = [[-1.4, 1.2, 12.2], [0.5, 1.0, 14.0], [0.6, 2.6, 11.0]]; // PLAN-A partridge-line cameras
const PERCH = MARKS[1][0].p;
const bb = (ms) => ms.flatMap((m) => [m.base, m.top]);
const kidsP = (t) => bb(L.kidsMembers(t));
const signP = (n) => { const s = L.signMembers(n); return [s.base, s.top]; };
const grpP = (n, t = 400) => bb(L.members(n, t));
const meanBaseY = (n) => { const ms = L.members(n, 400); return ms.reduce((s, m) => s + m.base[1], 0) / ms.length; };
const azOf = (E) => atan2(E[0], E[2]) * R2D;

// ================================================================ light (PLAN-C: sky is the clock; near-white key; changes only in header shots)
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a, b, k) => '#' + hex(a).map((x, i) => Math.round(lerp(x, hex(b)[i], k)).toString(16).padStart(2, '0')).join('');
const SKY = { // verse 1..12: [bg sky, hemi sky, hemi i, key i, snow, stars, moon]
  1: ['#8FB4E8', '#F3E6F0', 1.0, 2.4, 0], 2: ['#8FB4E8', '#F3E6F0', 1.0, 2.4, 0], 3: ['#8FB4E8', '#F3E6F0', 1.0, 2.4, 0],
  4: ['#6F8FD6', '#E6D8F2', 0.9, 2.2, 0.3], 5: ['#6F8FD6', '#E6D8F2', 0.9, 2.2, 0.3], 6: ['#4F6CC0', '#C9C3EA', 0.8, 2.0, 0.3], 7: ['#4F6CC0', '#C9C3EA', 0.8, 2.0, 0.3], 8: ['#34479A', '#9FA6DA', 0.7, 1.9, 0.3],
  9: ['#34479A', '#9FA6DA', 0.7, 1.9, 0.5], 10: ['#24306E', '#6E77B8', 0.62, 1.8, 0.5], 11: ['#24306E', '#6E77B8', 0.62, 1.8, 0.5], 12: ['#3A4D9E', '#8F98D6', 0.65, 1.9, 0.9],
};
const grade = (o = {}) => ({ exposure: 1.0, sat: 1.1, contrast: 1.0, temp: 0, shadows: '#1c2233', highlights: '#ffffff', vignette: 0.1, bloom: 0.25, threshold: 0.9, ...o });
function lightFor(v, { blend = 0, counted = false, env = false, fov = 34, shaft = 0, lanterns = false } = {}) {
  let [bg, hs, hi, key, snow] = SKY[v]; const prevS = SKY[max(1, v - 1)];
  if (blend > 0 && prevS) { bg = mixHex(prevS[0], bg, blend); hs = mixHex(prevS[1], hs, blend); hi = lerp(prevS[2], hi, blend); key = lerp(prevS[3], key, blend); snow = lerp(prevS[4], snow, blend); }
  const close = fov <= 31.5; const sunCol = v >= 10 ? '#F4F6FF' : '#FFFAF5';
  return {
    preset: 'day',
    cine: { hemi: { sky: hs, ground: '#EEF0F6', i: r2(hi) }, sun: { color: sunCol, i: r2(key), pos: v >= 10 ? [-0.35, 0.7, 0.62] : [0.35, 0.65, 0.68] }, rim: { color: '#EAF0FF', i: 0.45 }, env: 0.3, bg },
    grade: grade(),
    hq: { ss: 2, samples: 8, shadow: 4096, ao: close ? 0.45 : fov <= 36 ? 0.42 : 0.38, aoR: close ? 0.18 : fov <= 36 ? 0.22 : 0.3, env, aniso: 16 },
    twelve: { snow: r2(snow * (counted ? 0.5 : 1)), stars: v >= 8, moon: v >= 10, lanterns: lanterns || v === 12, shaft: shaft ? { color: '#F4F2FF', k: shaft } : null },
  };
}

// ================================================================ lines, roles, cuts, units
const lines = T.lines.map((l, i) => ({ i, v: +l.section.split(' ')[1], start: l.start, end: l.end, text: l.text }));
const byVerse = {}; for (const l of lines) (byVerse[l.v] ||= []).push(l);
for (const v of Object.keys(byVerse)) {
  const N = +v; const arr = byVerse[v]; const top = N === 12 ? 11 : N;
  arr.forEach((l, k) => {
    if (k === 0) l.role = 'H'; else if (k === 1) l.role = 'T'; else if (k === arr.length - 1) { l.role = 'P'; l.n = 1; } else { l.role = 'G'; l.n = top - (k - 2); }
    l.debut = (l.role === 'G' && l.n === N) || (N === 1 && l.role === 'P'); l.first = N === 12 && k === 2;
  });
}
const OUTRO_AT = L.nearestBeat(L.OUTRO);
const cutFor = (s) => { const b = L.nearestBeat(s); return abs(b - s) <= 0.12 ? b : s - 0.06; };
const cut = lines.map((l, i) => (i === 0 ? 0 : cutFor(l.start)));
const EXTEND_ARRIVAL = false;
cut[88] = 249.4; // the drummers crest the hill exactly at 249.4: the header shot starts on it (entrance shot)
// groups whose arrival (landing / clicking in) runs into their gift line: the arrival shot (T) is extended to the first beat after it, so the gift shot starts on a settled group
for (const l of lines) if (l.role === 'G' || (l.role === 'P' && l.v === 1)) {
  const n = l.v === 1 ? 1 : l.n; if (l.v !== n) continue; const end = L.arrivalWindow(n)[1] + 0.02;
  if (EXTEND_ARRIVAL && end > cut[l.i] && end < cut[l.i] + 2.8) cut[l.i] = L.beat(Math.ceil((end - L.PHASE) / L.PERIOD));
}
let units = lines.map((l, i) => ({ lines: [i], v: l.v, role: l.role, parts: [{ role: l.role, n: l.n, line: l.i, debut: l.debut, first: l.first }], t0: cut[i], t1: i + 1 < lines.length ? cut[i + 1] : OUTRO_AT }));
const dur = (u) => u.t1 - u.t0;
const gcDist = (a, b) => dist(L.groupCentre(a), L.groupCentre(b));
const tiny = (u) => u.t1 - u.t0 < 0.5;
const mergeU = (a, b) => ({ lines: [...a.lines, ...b.lines], v: a.v, role: a.role === 'T' ? 'TG' : 'G', parts: [...a.parts, ...b.parts], t0: a.t0, t1: b.t1, pair: true });
for (let guard = 0; guard < 60; guard++) {
  const kt = units.findIndex(tiny); if (kt > 0) { units.splice(kt - 1, 2, mergeU(units[kt - 1], units[kt])); continue; }
  const k = units.findIndex((u) => dur(u) < 1.8 - 1e-6); if (k < 0) break; const u = units[k]; const pv = units[k - 1]; const nx = units[k + 1];
  const okG = (x) => x && x.v === u.v && (x.role === 'G') && !x.parts.some((p) => p.debut);
  let pick = null;
  if (u.role === 'T' && nx && nx.role === 'G') pick = 'next';
  else if (okG(pv) && okG(nx)) pick = gcDist(pv.parts.at(-1).n, u.parts[0].n) <= gcDist(nx.parts[0].n, u.parts[0].n) ? 'prev' : 'next';
  else if (okG(pv)) pick = 'prev'; else if (okG(nx)) pick = 'next';
  else if (nx && nx.v === u.v && nx.role === 'G') pick = 'next'; else if (pv && pv.v === u.v && pv.role === 'G') pick = 'prev'; else pick = 'next';
  if (pick === 'prev') units.splice(k - 1, 2, mergeU(pv, u)); else units.splice(k, 2, mergeU(u, nx));
}
// partridge closers of verses 10-12 end with a review wide (P ~3.5 s, then the crane)
{ const out = []; for (const u of units) { if (u.role === 'P' && u.v >= 10) { const ts = L.nearestBeat(u.t0 + 3.5); out.push({ ...u, t1: ts }, { lines: u.lines, v: u.v, role: 'R', parts: [{ role: 'R' }], t0: ts, t1: u.t1 }); } else out.push(u); } units = out; }
const O = (a, b, role) => ({ lines: [100], v: 13, role, parts: [{ role }], t0: a, t1: b });
units.push(O(OUTRO_AT, 290.0, 'O1'), O(290.0, 292.6, 'O2'), O(292.6, 297.4, 'O3'), O(297.4, 300.2, 'O4a'), O(300.2, T.duration, 'O4b'));

// ================================================================ camera construction
function famToy(fam, pts, c, d) {
  const mk = (m) => L.fit(pts, { az: c.az, el: c.el ?? 15, eye: c.eye ?? null, baseY: c.baseY ?? null, fov: c.fov, m, look: c.look ?? null });
  const dir = c.dir ?? 1; const fov = c.fov;
  switch (fam) {
    case 'K': case 'L': case 'S': case 'T': { const f = mk(0.93); return { from: f.from, look: f.look, fov }; }
    case 'P': { const f = mk(0.93); const dv = sub(f.from, f.look); return { from: add(f.look, mul(dv, 1.12)), look: f.look, fov, to: f.from }; }
    case 'D': case 'Ld': { const f = mk(0.8); const cam = L.mkCam(f.from, f.look, fov); const s = min(0.14 * f.dist * cam.ty * L.ASP, 0.55 * d / 2); const sh = mul(cam.r, s * dir); return { from: sub(f.from, sh), look: sub(f.look, sh), fov, to: add(f.from, sh), look2: add(f.look, sh) }; }
    case 'O': { const f = mk(0.82); const dl = min(10, 6.2 * d / 2); const a0 = atan2(f.from[0] - f.look[0], f.from[2] - f.look[2]); const rr = hypot(f.from[0] - f.look[0], f.from[2] - f.look[2]); const at = (a) => [f.look[0] + rr * sin(a), f.from[1], f.look[2] + rr * cos(a)]; return { from: at(a0 - dir * dl * D2R), look: f.look, fov, to: at(a0 + dir * dl * D2R) }; }
    case 'C': { const f = mk(0.82); const dy = 0.14 * f.dist; return { from: add(f.from, [0, -dy / 2 * dir, 0]), look: f.look, fov, to: add(f.from, [0, dy / 2 * dir, 0]) }; }
    case 'Ti': { const f = mk(0.84); const cam = L.mkCam(f.from, f.look, fov); const dl = 0.13 * f.dist * cam.ty; return { from: f.from, look: add(f.look, [0, -dl / 2 * dir, 0]), fov, look2: add(f.look, [0, dl / 2 * dir, 0]) }; }
    default: return null;
  }
}
const STATIC_FAMS = new Set(['K', 'L', 'S', 'T']);
function* stdGen(spec) {
  const d = spec.t1 - spec.t0; let ci = 0;
  for (const { fam, pen } of spec.fams) {
    if (STATIC_FAMS.has(fam) && d > 4.8) continue;
    for (let pi = 0; pi < spec.ptsets.length; pi++) for (const az of spec.azs) for (const e of spec.els(fam)) for (const fov of spec.fovs) for (const dir of (['D', 'Ld', 'O', 'C', 'Ti'].includes(fam) ? [spec.dir ?? 1, -(spec.dir ?? 1)] : [1])) {
      const c = { az, fov, dir, ...e }; const toy = famToy(fam, spec.ptsets[pi].pts, c, d); if (!toy) continue;
      yield { toy, fam, pen: pen + spec.ptsets[pi].pen + ci++ * 0.0015 };
    }
  }
}
const startFov = (toy) => (toy.keys ? toy.keys[0].fov : toy.fov);
const seenIn = (shot, n) => { for (let t = shot.t0; t < shot.t1; t += 0.25) { const c = L.camAt(shot.toy, shot.t0, shot.t1, t); for (const m of L.members(n, t)) if (L.inFrame(c, m.mid, 1.0) && !L.blocked(c.from, m.top)) return true; } return false; };
function extraPenalty(shot, spec) {
  let p = 0;
  for (const nd of shot.meta.need || []) if (!nd.soft && nd.groups?.length) { const a = max(nd.a, shot.t0); const b = min(nd.b, shot.t1); if (b < a) continue; const tm = (a + b) / 2; const c = L.camAt(shot.toy, shot.t0, shot.t1, tm); for (const n of nd.groups) for (const m of L.members(n, tm)) if (L.blocked(c.from, m.top)) p += 6; }
  for (const n of spec.mustSee || []) if (!seenIn(shot, n)) p += 45;
  return p;
}
function solve(spec, prev, dbg = false) {
  let best = null; let n = 0; const top = [];
  for (const cand of (spec.gen ? spec.gen() : stdGen(spec))) {
    n++; const toy = cand.toy; const meta = { ...spec.meta, family: cand.fam, size: L.sizeOf(startFov(toy)), side: L.sideOf(toy, spec.t0, spec.t1) };
    const shot = { t0: spec.t0, t1: spec.t1, toy, meta }; const ev = L.evalShot(shot, prev);
    const ex = extraPenalty(shot, spec); const sc = ev.score + cand.pen + ex; if (!best || sc < best.sc) best = { sc, shot, ev, fam: cand.fam };
    if (dbg) { top.push({ sc, fam: cand.fam, toy: JSON.stringify(toy).slice(0, 220), hard: ev.hard.map((h) => h.msg) }); top.sort((a, b) => a.sc - b.sc); top.length = min(top.length, 5); }
    if (ev.hard.length === 0 && ev.score + ex < 0.9) break; if (n > 9000) break;
  }
  if (dbg) console.error('candidates tried', n, JSON.stringify(top, null, 1));
  return best;
}

// ================================================================ spec builders per shot kind
const nearKids = (n, t) => { const k = L.kidsMembers(t)[0]; return dist(L.groupCentre(n), k.base) <= 18; };
const FACE_OFF = (v, n) => { const rot = (v + n) % 3; const off = [0, 32, 20][rot]; const sg = ((v + n) % 4 < 2) ? -1 : 1; return { rot, off, sg }; };
const ladder = (base, offs) => offs.flatMap((o) => (o === 0 ? [base] : [base + o, base - o]));
const eyes = (...v) => v.map((x) => ({ eye: x }));
const els = (...v) => v.map((x) => ({ el: x }));
const dirOf = (u) => (((u.t0 | 0) % 2) ? 1 : -1);
const needPart = (u, p, extra = {}) => { const ln = lines[p.line]; const a = max(u.t0, ln.start) + 0.1; const b = min(u.t1, ln.end); return { a, b, groups: [p.n], signs: [p.n], label: 'G' + p.n, ...extra }; };

function specH(u, ctx) {
  const N = u.v; const E = L.ENTRANCE_DIR(N); const azE = azOf(E); const tk = ORD[N - 1] + 0.3;
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: 'H', verse: N, need: [], distRef: () => L.kidsMembers(tk)[0].base, minDist: 1.5 }, dir: dirOf(u) };
  spec.meta.need.push({ a: max(u.t0, ORD[N - 1] - 0.2), b: u.t1, kids: true, signs: [N], label: 'H kids+sign' });
  if (N === 1) { // opening wide under the title: kids, sign 1, pear tree, dovecote, room above for the title (upper third)
    const pts = [...kidsP(3), ...signP(1), [-3.2, 0.2, 9.6], [-3.2, 3.6, 9.6], [0.4, 2.1, 8.2], [-1.0, 6.4, 10.5]];
    Object.assign(spec, { fams: [{ fam: 'S', pen: 0 }, { fam: 'P', pen: 3 }], ptsets: [{ pts, pen: 0 }], azs: [0, 14, -14, 26, -26, 40, -40], els: () => els(14, 20, 9), fovs: [42, 40, 44], });
    spec.meta.need.push({ a: u.t0 + 0.2, b: u.t1, pts: [[-3.2, 3.6, 9.6], [0.4, 2.1, 8.2]], label: 'tree+dovecote', soft: true });
  } else {
    const pts = [...kidsP(tk), ...signP(N)];
    Object.assign(spec, { fams: (N % 2 ? [{ fam: 'P', pen: 0 }, { fam: 'K', pen: 1 }] : [{ fam: 'K', pen: 0 }, { fam: 'P', pen: 1 }]), ptsets: [{ pts, pen: 0 }], azs: ladder(azE, [0, 22, 45, 70, 95, 125]), els: () => eyes(1.1, 1.4, 0.85, 1.8), fovs: [31, 33, 35] });
  }
  return spec;
}
const WIDE_WALKERS = new Set([8, 10]); // an 11 m wide formation shifted 5 m cannot be framed on its marks while it is still off-frame: the recipients are framed, the group walks in at the edge
function specT(u, ctx) {
  const N = u.v; const E = L.ENTRANCE_DIR(N); const azE = azOf(E); const t1 = u.t1; const merged = u.role === 'TG';
  const spec = { t0: u.t0, t1, meta: { kind: 'T', verse: N, need: [], distRef: () => L.kidsMembers(t1 - 0.2)[0].base, minDist: 1.2 }, dir: dirOf(u) };
  const kidsT = max(u.t0 + 0.2, ORD[N - 1] + 0.4);
  spec.meta.need.push({ a: kidsT, b: min(t1, u.t0 + (merged ? 1.3 : 99)), kids: true, label: 'T kids' });
  const marks = grpP(N, 400);
  spec.meta.need.push({ a: max(u.t0, t1 - 0.4), b: t1, groups: [N], landedOnly: true, soft: WIDE_WALKERS.has(N), label: 'T group on marks' });
  const g = WIDE_WALKERS.has(N) ? [{ pts: [...kidsP(t1 - 0.2), ...signP(N)], pen: 0 }, { pts: [...kidsP(t1 - 0.2)], pen: 0.4 }] : [{ pts: [...kidsP(t1 - 0.2), ...marks], pen: 0 }, { pts: [...kidsP(t1 - 0.2), ...signP(N)], pen: 0.5 }, { pts: [...marks, ...signP(N)], pen: 1 }];
  if (merged) { const p = u.parts[1]; spec.meta.need.push(needPart(u, p, { landedOnly: true })); spec.meta.face = { n: p.n, t: lines[p.line].start + 0.5 }; spec.meta.birds = L.BIRD_GROUPS.includes(p.n) ? [p.n] : null; g.forEach((x) => x.pts.push(...signP(p.n))); }
  const fam = FAM_T[N];
  Object.assign(spec, { fams: [{ fam, pen: 0 }, { fam: 'K', pen: 4 }, { fam: 'P', pen: 5 }, { fam: 'D', pen: 6 }], ptsets: g, azs: ladder(azE, [90, 65, 120, 40, 150, 15, 180]).flatMap((a) => [a]), els: (f) => (f === 'L' ? eyes(0.9, 1.2, 0.7, 1.6) : [...eyes(1.0, 1.4, 2.0), ...els(10, 20, 32, 45)]), fovs: WIDE_WALKERS.has(N) ? [36, 33, 31.5] : [36, 33, 38, 40] });
  { const pref = [90, 65, 120, 40, 150, 15, 180, 105, 80, 135, 55, 25, 165, 5, 45, 75, 100, 130, 160]; spec.azs = pref.flatMap((o) => (o === 180 ? [azE + 180] : [azE + o, azE - o])); }
  return spec;
}
function groupFam(v, n, debut) { const a = FAM_G[n]; if (!a) return 'K'; return debut ? a[0] : ((v + n) % 2 === 0 ? a[0] : a[1]); }
function specG(u, ctx) {
  const v = u.v; const parts = u.parts.filter((p) => p.role === 'G' || p.role === 'P'); const tt = (p) => lines[p.line].start;
  const mid = (u.t0 + u.t1) / 2;
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: u.pair ? 'GG' : 'G', verse: v, need: [], distRef: () => L.groupCentre(parts[0].n), minDist: 1.1 }, dir: dirOf(u) };
  const n0 = parts[0].n; const debut = parts[0].debut || parts[0].first; const birds = parts.every((p) => L.BIRD_GROUPS.includes(p.n)) ? [...new Set(parts.map((p) => p.n))] : null; spec.meta.birds = birds;
  for (const p of parts) { const w = L.arrivalWindow(p.n); const landed = lines[p.line].start < w[1] + 0.1; spec.meta.need.push(needPart(u, p, { landedOnly: landed })); }
  spec.meta.face = { n: n0, t: max(u.t0, tt(parts[0])) + 0.5 };
  const allPts = []; for (const p of parts) allPts.push(...grpP(p.n, 400), ...signP(p.n));
  const near = parts.every((p) => nearKids(p.n, u.t0 + 0.5)); if (near) spec.meta.need.push({ a: u.t0 + 0.3, b: u.t1, kids: true, soft: true, label: 'kids' });
  const kp = kidsP(mid);
  const fa = L.FACE_AZ[n0]; const { rot, off, sg } = FACE_OFF(v, n0);
  if (parts.length === 1) {
    const fam = groupFam(v, n0, debut); const alt = fam === 'L' ? 'D' : 'K';
    const offs = rot === 0 ? [0, 12, 26, 40, 56, 72] : rot === 1 ? [off, off + 14, off - 14, 8, 54, 68] : [off, off + 12, off - 12, 6, 48, 62];
    const azs = []; for (const o of offs) { azs.push(fa + o * sg, fa - o * sg); }
    const elsFor = (f) => (f === 'L' ? eyes(EYE[n0], EYE[n0] + 0.35, EYE[n0] + 0.8, EYE[n0] + 1.4).map((e) => ({ ...e, baseY: meanBaseY(n0) })) : f === 'T' ? els(58, 50, 66) : rot === 1 ? els(34, 26, 18, 10) : els(14, 22, 8, 30));
    const ptsets = near ? [{ pts: [...allPts, ...kp], pen: 0 }, { pts: allPts, pen: 0.6 }] : [{ pts: allPts, pen: 0 }];
    Object.assign(spec, { fams: [{ fam, pen: 0 }, { fam: alt, pen: 5 }, { fam: 'P', pen: 5.5 }, { fam: 'K', pen: 6 }], ptsets, azs, els: elsFor, fovs: [33.5, 36, 31.5, 40, 43] });
  } else {
    const azs = ladder(fa, [0, 14, 28, 42, 58]); const elsFor = () => els(14, 22, 30, 8);
    Object.assign(spec, { fams: [{ fam: 'P', pen: 0 }, { fam: 'S', pen: 0.5 }, { fam: 'C', pen: 1.5 }, { fam: 'O', pen: 2 }], ptsets: near ? [{ pts: [...allPts, ...kp], pen: 0 }, { pts: allPts, pen: 0.7 }] : [{ pts: allPts, pen: 0 }], azs, els: elsFor, fovs: [40, 38, 43, 45, 36] });
    spec.meta.distRef = () => L.groupCentre(parts[0].n);
  }
  spec.meta.minDist = 1.1; return spec;
}
function specP(u, ctx) {
  const v = u.v; const d = u.t1 - u.t0;
  const need = [{ a: u.t0 + 0.2, b: u.t1, groups: [1], label: 'P partridge' }, { a: u.t0 + 0.75 * d, b: u.t1, signs: [1], label: 'P sign 1' }];
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: 'P', verse: v, family: 'C', need, face: { n: 1, t: u.t0 + 0.5 }, birds: [1], pullback: true, distRef: () => PERCH, minDist: 1.0 }, dir: 1 };
  const look0 = add(PERCH, [0, 0.12, 0]); const w = (v - 1) / 11; const rad = 0.9 + 0.62 * (v - 1);
  const wide = [...grpP(1), ...signP(1), add(PERCH, [rad, 0, 0]), add(PERCH, [-rad, 0, 0]), [PERCH[0], PERCH[1] + 0.5 * rad * 0.55, PERCH[2]]];
  if (v >= 3) wide.push([-3.2, 3.5, 9.6]);
  const P_AZ = [29, 39, 79]; const P_EYE = [-0.45, -0.65, 0.95]; // plan cameras seen from the perch: below-left close, medium low, high from the dovecote side
  spec.gen = function* () {
    const rot = (v - 1) % 3; let ci = 0;
    for (let q = 0; q < 3; q++) for (const dAz of [0, 14, -14, 28, -28, 45]) for (const sc of [0.95, 1.12, 0.8, 0.68]) {
      const qi = (rot + q) % 3; const az = P_AZ[qi] + dAz; const eye = P_EYE[qi] + 0.12 * (v - 1);
      const f = L.fit(wide, { az, eye, baseY: PERCH[1], fov: 31, m: 0.93 * sc });
      const start = add(look0, mul(sub(f.from, look0), 0.58)); const look1 = vlerp(look0, f.look, 0.5 + 0.3 * w);
      const pn = ci++ * 0.01 + q * 0.3 + (dAz ? 0.4 : 0) + (sc !== 0.95 ? 0.4 : 0);
      for (const [fam, fp, fv] of [['C', 0, 31], ['P', 0.15, 31], ['C', 0.3, 35], ['P', 0.45, 35]]) yield { toy: { from: start, look: look0, fov: fv, to: f.from, look2: look1, fov2: fv }, fam, pen: pn + fp };
    }
  };
  return spec;
}
function specR(u, ctx) {
  const v = u.v; const groups = []; for (let n = 1; n <= v; n++) groups.push(n); const tEnd = u.t1 - 0.2;
  const pts = []; for (const n of groups) pts.push(...bb(L.members(n, tEnd)));
  if (v === 12) pts.push(...bb(L.members(13, tEnd)));
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: 'R', verse: v, need: [{ a: u.t0 + 0.5 * (u.t1 - u.t0), b: u.t1, groups: v === 12 ? [...groups] : groups, label: 'R all groups (end of the crane)' }], distRef: () => [0, 2, -10], maxDist: 140, minDist: 3 }, dir: 1 };
  if (v === 12) spec.meta.need[0].groups = [...groups, 13];
  spec.gen = function* () {
    let ci = 0;
    for (const az of [0, 14, -14, 28, -28, 42, -42, 56, 70, -56, -70, 80, -80, 75, -75]) for (const [e0, e1] of [[40, 54], [46, 58], [50, 62], [34, 52], [56, 66], [30, 50], [24, 48]]) {
      const fov = 45; const f0 = L.fit(pts, { az, el: e0, fov, m: 0.9 }); const f1 = L.fit(pts, { az, el: e1, fov, m: 0.9 });
      yield { toy: { from: f0.from, look: f0.look, fov, to: f1.from, look2: f1.look }, fam: 'C', pen: ci++ * 0.02 };
    }
  };
  return spec;
}

// ---- V12 and outro specials
function specH12(u) {
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: 'H', verse: 12, need: [{ a: u.t1 - 1.2, b: u.t1, groups: [12, 13], soft: true, label: 'H12 drummers+Nana' }], distRef: () => [0, 6, -36], maxDist: 80, minDist: 3, special: 'H12' }, dir: 1 };
  const pts = [...bb(L.members(12, u.t1 - 0.05)), ...bb(L.members(13, u.t1 - 0.05))];
  Object.assign(spec, { fams: [{ fam: 'L', pen: 0 }, { fam: 'K', pen: 3 }], ptsets: [{ pts, pen: 0 }], azs: [35, 50, 20, 65, -35, -50, 0, 80], els: (f) => (f === 'L' ? eyes(0.5, 0.9, 1.4, 2.2, 3.5, 5).map((e) => ({ ...e, baseY: 5.4 })) : els(12, 20, 30, 40)), fovs: [38, 40, 36, 43] });
  return spec;
}
function specT12(u) {
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: 'T', verse: 12, need: [{ a: u.t0 + 0.3, b: u.t1, groups: [13], kids: true, label: 'T12 Nana+kids run+hug' }], face: { n: 13, t: 254.3 }, distRef: () => [0.3, 6.2, -31.2], minDist: 1.5, special: 'T12' }, dir: 1 };
  const pts = []; for (const t of [252.3, 253.0, 253.7, 254.3, 254.7]) pts.push(...kidsP(t)); pts.push(...bb(L.members(13, 254.5)));
  Object.assign(spec, { fams: [{ fam: 'C', pen: 0 }, { fam: 'K', pen: 3 }, { fam: 'P', pen: 4 }], ptsets: [{ pts, pen: 0 }], azs: [-40, -60, -25, -80, 25, 45, -100, 0], els: (f) => [...els(8, 14, 20), ...eyes(0.9, 1.3).map((e) => ({ ...e, baseY: 5.4 }))], fovs: [36, 33, 38, 40] });
  return spec;
}
function specO1(u) {
  const pts = [...grpP(12), ...signP(12), ...bb(L.members(13, 300))];
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: 'O1', verse: 13, need: [{ a: u.t0, b: u.t1, groups: [12, 13], signs: [12], label: 'O1 drum count-off' }], face: { n: 12, t: u.t0 + 0.5 }, distRef: () => [0, 6, -34], minDist: 2, special: 'O1' }, dir: 1 };
  Object.assign(spec, { fams: [{ fam: 'K', pen: 0 }, { fam: 'P', pen: 2 }], ptsets: [{ pts, pen: 0 }], azs: [0, 10, -10, 22, -22, 36, -36], els: () => els(8, 14, 4, 20), fovs: [36, 34, 38, 33] });
  return spec;
}
const tobPts = (t) => { const tb = L.tobogganAt(t); const f = [sin(tb.h), 0, cos(tb.h)]; return { tb, f }; };
function trackKeys(t0, t1, offFn, lookFn, fov, step = 0.5) {
  const keys = []; for (let t = t0; t < t1 - 1e-6; t += step) keys.push({ t: r2(t), ...offFn(t), look: lookFn(t), fov }); keys.push({ t: r2(t1), ...offFn(t1), look: lookFn(t1), fov }); return keys;
}
function specO2(u) {
  // side-on, feet in frame: the camera rides alongside the toboggan (its own heading), eye 0.55 m above ground
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: 'O2', verse: 13, family: 'Ld', need: [{ a: u.t0, b: u.t1, toboggan: true, kids: true, label: 'O2 sit and push-off' }], distRef: null, special: 'O2' } };
  spec.gen = function* () {
    let ci = 0;
    for (const fov of [38, 40, 36, 34]) for (const side of [1, -1]) for (const dd of [6.2, 5.4, 7.0, 4.6]) {
      const keys = trackKeys(u.t0, u.t1, (t) => { const { tb } = tobPts(t); const r = [cos(tb.h) * side, 0, -sin(tb.h) * side]; const p = add(tb.p, mul(r, dd)); return { from: [p[0], L.surfY(p[0], p[2]) + 0.7, p[2]] }; }, (t) => { const { tb } = tobPts(t); return add(tb.p, [0, 0.55, 0]); }, fov);
      yield { toy: { keys }, fam: 'Ld', pen: ci++ * 0.01 };
    }
  };
  return spec;
}
function specO3(u) {
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: 'O3', verse: 13, family: 'Ld', need: [{ a: u.t0, b: u.t1, toboggan: true, kids: true, label: 'O3 ride faces' }], special: 'O3' } };
  spec.gen = function* () {
    let ci = 0;
    for (const fov of [36, 34, 38, 40, 32]) for (const ahead of [3.2, 3.8, 4.4, 2.8]) for (const eye of [1.0, 1.3, 0.8]) for (const lat of [0, 0.6, -0.6]) {
      const keys = trackKeys(u.t0, u.t1, (t) => { const { tb, f } = tobPts(t); const r = [cos(tb.h), 0, -sin(tb.h)]; const p = add(add(tb.p, mul(f, ahead)), mul(r, lat)); return { from: [p[0], L.surfY(p[0], p[2]) + eye, p[2]] }; }, (t) => { const { tb } = tobPts(t); return add(tb.p, [0, 0.6, 0]); }, fov);
      yield { toy: { keys }, fam: 'Ld', pen: ci++ * 0.01 };
    }
  };
  return spec;
}
function specO4a(u) {
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: 'O4', verse: 13, need: [{ a: 298.2, b: u.t1, toboggan: true, kids: true, label: 'O4a stop and laugh' }], distRef: () => [3.0, 0.6, 12.0], minDist: 1.5, special: 'O4a' } };
  spec.gen = function* () { let ci = 0; for (const [from, look, fov] of [[[4.4, 0.8, 16.4], [3.0, 0.9, 11.6], 34], [[4.8, 0.8, 17.0], [3.0, 0.9, 11.4], 36], [[5.4, 0.9, 18.0], [3.0, 1.0, 11.0], 38], [[2.0, 0.9, 18.0], [3.0, 1.0, 11.0], 38], [[6.0, 1.0, 20.0], [3.0, 1.0, 10.5], 40]]) yield { toy: { from, look, fov }, fam: 'K', pen: ci++ * 0.1 }; };
  return spec;
}
function specO4b(u, ctx) {
  const a = ctx.O4a; const pts = []; for (let n = 1; n <= 12; n++) pts.push(...bb(L.members(n, 304))); pts.push(...bb(L.members(13, 304)));
  const spec = { t0: u.t0, t1: u.t1, meta: { kind: 'O4', verse: 13, continues: true, need: [{ a: 304.2, b: u.t1, groups: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], label: 'O4b all 78' }], distRef: () => [1, 3, -14], maxDist: 140, special: 'O4b' } };
  spec.gen = function* () {
    let ci = 0; const s = a.toy; const from0 = s.from; const look0 = s.look; const fov0 = s.fov;
    yield { toy: { from: from0, look: look0, fov: fov0, to: [3, 7.5, 24], look2: [1, 3, -14], fov2: 44 }, fam: 'C', pen: 0 };
    for (const az of [0, 10, -10, 20, -20, 35, -35]) for (const el of [54, 58, 62, 50, 46]) { const f = L.fit(pts, { az, el, fov: 44, m: 0.85 }); yield { toy: { from: from0, look: look0, fov: fov0, to: f.from, look2: f.look, fov2: 44 }, fam: 'C', pen: 1 + ci++ * 0.01 }; }
  };
  return spec;
}

// ================================================================ plan all shots
const ORDW = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const GN = { 1: 'a partridge', 2: 'two turtle doves', 3: 'three French hens', 4: 'four colly birds', 5: 'five gold rings', 6: 'six geese', 7: 'seven swans', 8: 'eight maids', 9: 'nine ladies', 10: 'ten lords', 11: 'eleven pipers', 12: 'twelve drummers' };
const SHAFT = new Set(['1H', '5T', '8D', '10R', '11D', '12T', '12R', 'O4b']);
export function buildShots(opts = {}) {
  const out = []; let prev = null; const seen = new Set(); const ctx = {}; const issues = [];
  units.forEach((u, idx) => {
    let spec; let title; const v = u.v; const role = u.role;
    if (role === 'H') { spec = v === 12 ? specH12(u) : specH(u, ctx); title = `V${v} H the ${ORDW[v]} day: sign ${v}${v === 1 ? ' (opening wide under the title)' : ''}`; }
    else if (role === 'T' || role === 'TG') { spec = v === 12 ? specT12(u) : specT(u, ctx); title = `V${v} T my true love${role === 'TG' ? ' + ' + GN[u.parts[1].n] : ''}: ${v === 12 ? 'reverse from beside Nana, run and hug' : GN[v] + ' arrive'}`; }
    else if (role === 'G') { spec = specG(u, ctx); title = `V${v} ${u.parts.map((p) => (p.debut || p.first ? 'G' : 'g') + p.n).join('+')} ${u.parts.map((p) => GN[p.n]).join(' + ')}`; }
    else if (role === 'P') { spec = specP(u, ctx); title = `V${v} P and a partridge in a pear tree${v === 1 ? ' (first gift)' : ''}`; }
    else if (role === 'R') { spec = specR(u, ctx); title = `V${v} R review wide: ${v === 12 ? 'all 78 together' : 'everything so far'}`; }
    else { spec = { O1: specO1, O2: specO2, O3: specO3, O4a: specO4a, O4b: specO4b }[role](u, ctx); title = { O1: 'O1 drum count-off 1-12', O2: 'O2 side-on: everyone sits, Nana pushes off', O3: 'O3 the ride down, faces to the lens', O4a: 'O4 the soft stop by the pear tree', O4b: 'O4 crane back: all 78 and the lanterns' }[role]; }
    // arrival bookkeeping: designated entrance shot = T (H for verse 12); every other shot must keep an arriving group out of frame until it has been seen
    spec.meta.firstOut = []; spec.meta.hiddenAll = [];
    for (let n = 1; n <= 13; n++) {
      const [w0, w1] = L.arrivalWindow(n); if (!(w0 < u.t1 && w1 > u.t0)) continue; if (seen.has(n)) continue;
      const desig = n === 12 || n === 13 ? (role === 'H' && v === 12) : ((role === 'T' || role === 'TG') && v === n);
      if (desig) { if (u.t0 >= w0) spec.meta.firstOut.push(n); } else spec.meta.hiddenAll.push(n);
    }
    spec.mustSee = spec.meta.firstOut.filter((n) => true); spec.meta.title = title; spec.meta.unit = role; spec.meta.parts = u.parts;
    const best = solve(spec, prev, String(idx) === process.env.DEBUG_SHOT);
    const shot = best.shot; shot.title = title; shot.u = u; shot.light = null; shot.ev = best.ev;
    // which arriving groups were seen in this shot
    for (let n = 1; n <= 13; n++) { if (seen.has(n)) continue; const [w0, w1] = L.arrivalWindow(n); if (!(w0 < u.t1 && w1 > u.t0)) continue; let vis = false; for (let t = u.t0; t < u.t1 && !vis; t += 0.25) { const c = L.camAt(shot.toy, shot.t0, shot.t1, t); for (const m of L.members(n, t)) if (L.inFrame(c, m.mid, 1.0) && !L.blocked(c.from, m.top)) { vis = true; break; } } if (vis) seen.add(n); }
    if (role === 'O4a') ctx.O4a = shot;
    prev = shot.meta; out.push(shot);
    log(idx, title, best.fam, best.ev.hard.length, r2(best.ev.score));
  });
  // light
  const shaftKey = (s) => { const u = s.u; return `${u.v}${u.role === 'O4b' ? '' : u.parts[0].debut ? 'D' : u.role === 'TG' ? 'T' : u.role[0]}`; };
  out.forEach((s) => {
    const u = s.u; let v = u.v; const L12 = v >= 12; const hdr = u.role === 'H'; const counted = u.role === 'G' || u.role === 'P' || u.role === 'R';
    const key = u.role === 'O4b' ? 'O4b' : shaftKey(s); const shaft = SHAFT.has(key) ? 0.3 : 0;
    const env = s.meta.need.some((n) => (n.groups || []).some((g) => g === 5 || g === 12)) && (u.parts[0]?.n === 5 || u.parts[0]?.n === 12 || u.role === 'O1');
    s.light = lightFor(Math.min(v, 12), { blend: hdr && [4, 6, 8, 10, 12].includes(v) ? 0.5 : 0, counted, env: !!env, fov: startFov(s.toy), shaft: u.role === 'O4b' ? 0.35 : shaft, lanterns: L12 });
  });
  return out;
}

export function toPayload(s, k) {
  const u = s.u; const lf = min(...u.lines); const lt = max(...u.lines);
  return { title: `${String(k + 1).padStart(2, '0')} ${s.title}`, line_from: lf, line_to: lt, start_override: r2(s.t0), end_override: r2(s.t1), setting: { twelve: true }, actors: [], camera: { toy: roundToy(s.toy), dof: 'off', transition: 'cut' }, lighting: s.light };
}
const rv = (a) => a.map(r2);
function roundToy(t) { if (t.keys) return { keys: t.keys.map((k) => ({ t: k.t, from: rv(k.from), look: rv(k.look), fov: r2(k.fov) })) }; const o = { from: rv(t.from), look: rv(t.look), fov: r2(t.fov) }; if (t.to) o.to = rv(t.to); if (t.look2) o.look2 = rv(t.look2); if (t.fov2) o.fov2 = r2(t.fov2); if (t.linear) o.linear = true; return o; }

// ================================================================ main
const isMain = !!process.argv[1] && /direction\.mjs$/.test(process.argv[1]);
if (isMain) {
  const shots = buildShots(); const payloads = shots.map((s, k) => toPayload(s, k));
  // SHOT FIXES (visual doctor, 9 Dec 2026): shotfix/*.json = { "<shot number>": { toy: <camera.toy>, note } } replaces the solver's camera for that shot (the solver was blind to the real set)
  const fixDir = new URL('./shotfix/', import.meta.url); let nFix = 0;
  if (fs.existsSync(fixDir)) for (const f of fs.readdirSync(fixDir).filter((x) => x.endsWith('.json')).sort()) {
    const F = JSON.parse(fs.readFileSync(new URL(f, fixDir), 'utf8'));
    for (const [no, o] of Object.entries(F)) { const p = payloads[Number(no) - 1]; if (!p) { console.log('shotfix: no shot', no, 'in', f); continue; } if (o.toy) p.camera.toy = o.toy; if (o.lighting) p.lighting = { ...p.lighting, ...o.lighting }; nFix++; }
  }
  if (nFix) console.log('shotfix applied:', nFix);
  // contiguity
  let gaps = 0; for (let i = 1; i < shots.length; i++) if (abs(shots[i].t0 - shots[i - 1].t1) > 1e-6) gaps++;
  const ji = process.argv.indexOf('--json'); if (ji > 0) { fs.writeFileSync(process.argv[ji + 1], JSON.stringify(payloads.map((p, i) => ({ ...p, _meta: { family: shots[i].meta.family, size: shots[i].meta.size, side: shots[i].meta.side, kind: shots[i].meta.kind, hard: shots[i].ev.hard.map((h) => h.msg), soft: shots[i].ev.soft.map((h) => h.msg) } })), null, 1)); console.log('wrote', process.argv[ji + 1]); }
  const hardN = shots.reduce((s, x) => s + x.ev.hard.length, 0);
  console.log(shots.length, 'shots', `0 - ${shots.at(-1).t1}`, 'gaps', gaps, 'unresolved hard issues in the solver', hardN);
  if (process.env.DRY) process.exit(0);
  const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
  for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
  for (const p of payloads) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: p.title }); await call('PUT', `/api/scene-shots/${c.id}`, p); }
  console.log('shots', payloads.length, 'episode', EP);
}
