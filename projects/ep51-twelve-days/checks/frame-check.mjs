// Ep 51 frame check: audits the shot list of direction.mjs at 0.25 s steps with an INDEPENDENT projector (view x projection matrices like three.js), then reports
// - members of the counted group outside the 4% margin, sign k not in frame, camera below ground + 0.25 m / inside a station footprint / inside a character, sightlines blocked by hills, barn, band shell
// - camera-to-subject distance extremes, neighbouring-shot similarity (family/size/side), shot length rules, fov, lateral dolly speed, orbit rate, push ratio
// - arriving groups: the first frame of the entrance shot has the group outside the frustum; no earlier shot shows it
// - beat snapping of cuts, children coverage, sky share of night wides, the per-verse family table
// usage: node projects/ep51-twelve-days/checks/frame-check.mjs [--json shots.json] [--table] [--verbose]
import fs from 'node:fs';
import * as L from './lib.mjs';
import { buildShots, toPayload } from '../direction.mjs';

const { abs, min, max, tan, hypot, atan2 } = Math;
const argv = process.argv.slice(2); const flag = (f) => argv.includes(f);
const shots = buildShots(); const N = shots.length;
const T = JSON.parse(fs.readFileSync(new URL('../music/timing.json', import.meta.url)));

// ---- independent projector: world -> view -> clip -> ndc (column-vector matrices, camera looks down -z, as three.js)
const m4mul = (a, b) => { const o = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += a[i * 4 + k] * b[k * 4 + j]; return o; };
function viewProj(from, look, fovDeg, aspect = 16 / 9, near = 0.06, far = 1500) {
  let z = [from[0] - look[0], from[1] - look[1], from[2] - look[2]]; const zl = hypot(...z); z = z.map((x) => x / zl);
  let x;
  x = [z[2], 0, -z[0]]; const xl = hypot(...x); x = x.map((v) => v / xl); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const V = [x[0], x[1], x[2], -(x[0] * from[0] + x[1] * from[1] + x[2] * from[2]), y[0], y[1], y[2], -(y[0] * from[0] + y[1] * from[1] + y[2] * from[2]), z[0], z[1], z[2], -(z[0] * from[0] + z[1] * from[1] + z[2] * from[2]), 0, 0, 0, 1];
  const f = 1 / tan(fovDeg * Math.PI / 360); const P = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), (2 * far * near) / (near - far), 0, 0, -1, 0];
  return m4mul(P, V);
}
const ndc = (M, p) => { const c = [0, 1, 2, 3].map((r) => M[r * 4] * p[0] + M[r * 4 + 1] * p[1] + M[r * 4 + 2] * p[2] + M[r * 4 + 3]); if (c[3] <= 0.06) return null; return [c[0] / c[3], c[1] / c[3]]; };
const camAt = (s, t) => L.camAt(s.toy, s.t0, s.t1, min(t, s.t1 - 1e-4));
const MV = (s, t) => { const c = camAt(s, t); return { c, M: viewProj(c.from, c.look, c.fov) }; };
const inM = (M, p, m = 0.96) => { const q = ndc(M, p); return !!q && abs(q[0]) <= m && abs(q[1]) <= m; };
const bodyIn = (M, m, mg = 0.96) => [m.base, m.mid, m.top].every((p) => inM(M, p, mg));
const anyIn = (M, m) => [m.base, m.mid, m.top].some((p) => inM(M, p, 1.0));

const issues = []; const warns = []; const info = [];
const R = (arr, i, msg) => arr.push(`#${String(i + 1).padStart(3, '0')} ${shots[i].t0.toFixed(2)}-${shots[i].t1.toFixed(2)} ${shots[i].title}: ${msg}`);

// ---- 0. coverage
if (abs(shots[0].t0) > 1e-6) issues.push(`first shot starts at ${shots[0].t0}`);
if (abs(shots.at(-1).t1 - 304.8) > 1e-6) issues.push(`last shot ends at ${shots.at(-1).t1}`);
for (let i = 1; i < N; i++) if (abs(shots[i].t0 - shots[i - 1].t1) > 1e-6) issues.push(`gap/overlap between shot ${i} and ${i + 1}: ${shots[i - 1].t1} -> ${shots[i].t0}`);
// every sung line is covered by a shot containing its start (+0.12 s tolerance for beat snapping)
T.lines.forEach((l, i) => { const k = shots.findIndex((s) => s.t0 <= l.start + 0.13 && s.t1 > l.start + 0.13); if (k < 0) issues.push(`line ${i} (${l.text}) not covered`); });

for (let i = 0; i < N; i++) {
  const s = shots[i]; const M0 = s.meta; const d = s.t1 - s.t0; const toy = s.toy;
  // ---- 1. length / lens / motion
  const pairLen = s.u.pair || s.u.parts.length > 1;
  if (d < 1.8 - 1e-6 && !pairLen) R(issues, i, `shot ${d.toFixed(2)} s < 1.8 s and not a pair`);
  const stat = L.toyIsStatic(toy);
  if (stat && d > 4.8 + 1e-6) R(issues, i, `static shot ${d.toFixed(2)} s > 4.8 s`);
  if (!stat && d > 7.2 + 1e-6) R(issues, i, `moving shot ${d.toFixed(2)} s > 7.2 s`);
  const fovs = toy.keys ? toy.keys.map((k) => k.fov) : [toy.fov, toy.fov2 ?? toy.fov]; if (fovs.some((f) => f < 28 || f > 45)) R(issues, i, `fov ${fovs} outside 28-45`);
  // ---- 2. per-sample camera / ground / solids / characters
  const times = []; for (let t = s.t0; t < s.t1 - 1e-6; t += 0.25) times.push(t); times.push(s.t1 - 0.02);
  let prevC = null; let vmax = 0; let wmax = 0; let dmin = 1e9; let dmax = 0;
  for (const t of times) {
    const { c } = MV(s, t); const gy = L.surfY(c.from[0], c.from[2]);
    if (c.from[1] < gy + 0.25 - 1e-6) R(issues, i, `camera ${(c.from[1] - gy).toFixed(2)} m above ground at t=${t.toFixed(2)} (min 0.25)`);
    const ins = L.inSolid(c.from, 0.28); if (ins) R(issues, i, `camera inside station footprint '${ins}' at t=${t.toFixed(2)}`);
    for (let n = 1; n <= 13; n++) for (const m of L.members(n, t)) if (L.dist(c.from, m.mid) < 0.65) R(issues, i, `camera ${L.dist(c.from, m.mid).toFixed(2)} m from ${L.GROUP_NAME[n]} ${m.id} at t=${t.toFixed(2)}`);
    if (prevC) { vmax = max(vmax, L.dist(c.from, prevC.from) / 0.25); const a1 = atan2(prevC.from[0] - prevC.look[0], prevC.from[2] - prevC.look[2]); const a2 = atan2(c.from[0] - c.look[0], c.from[2] - c.look[2]); wmax = max(wmax, abs(L.wrapDeg((a2 - a1) * 180 / Math.PI)) / 0.25); }
    prevC = c;
  }
  if (M0.family === 'D' && !toy.keys && vmax > 0.62) R(issues, i, `lateral dolly ${vmax.toFixed(2)} m/s > 0.6`);
  if (M0.family === 'O' && wmax > 10.2) R(issues, i, `orbit ${wmax.toFixed(1)} deg/s > 10`);
  if (M0.family === 'P' && !M0.pullback && !toy.keys) { const c0 = camAt(s, s.t0); const c1 = camAt(s, s.t1); const a = L.dist(c0.from, c0.look); const b = L.dist(c1.from, c1.look); if (abs(a - b) / max(a, b) > 0.26) R(issues, i, `push-in ${(abs(a - b) / max(a, b) * 100).toFixed(0)}% > 25%`); }
  if (!stat && !toy.keys) { const c0 = camAt(s, s.t0); const c1 = camAt(s, s.t1); info.push(`#${i + 1} motion ${M0.family}: cam travel ${L.dist(c0.from, c1.from).toFixed(2)} m, peak ${vmax.toFixed(2)} m/s`); }
  // ---- 3. counted members / signs / kids inside the 4% margin, sightlines
  for (const nd of M0.need || []) {
    const a = max(nd.a, s.t0); const b = min(nd.b, s.t1); if (b < a - 1e-6) continue; const bag = nd.soft ? warns : issues; const bad = new Map(); let cnt = 0;
    for (let t = a; t <= b + 1e-6; t += 0.25) {
      cnt++; const { c, M } = MV(s, t); const list = [];
      for (const n of nd.groups || []) { const fin = nd.landedOnly ? L.members(n, 400) : null; for (const m of L.members(n, t)) { if (fin) { const f = fin.find((x) => x.id === m.id); if (f && L.dist(f.base, m.base) > 0.45) continue; } list.push([`${L.GROUP_NAME[n]} ${m.id}`, m]); } }
      for (const n of nd.signs || []) list.push([`sign ${n}`, L.signMembers(n)]);
      if (nd.kids) for (const m of L.kidsMembers(t)) list.push([`kid ${m.id}`, m]);
      if (nd.toboggan) { const tb = L.tobogganAt(t); const f = [Math.sin(tb.h), 0, Math.cos(tb.h)]; for (const o of [-1.2, 0, 1.0]) { const p = L.add(tb.p, L.mul(f, o)); list.push([`toboggan ${o}`, { base: p, mid: L.add(p, [0, 0.35, 0]), top: L.add(p, [0, 0.7, 0]) }]); } }
      for (const [name, m] of list) if (!bodyIn(M, m)) bad.set(name, (bad.get(name) || 0) + 1);
      void c;
    }
    for (const [name, k] of bad) R(bag, i, `${nd.label}: ${name} outside the 4% margin at ${k}/${cnt} samples`);
    if (!nd.soft && nd.groups?.length) {
      const tm = (a + b) / 2; const { c } = MV(s, tm);
      for (const n of nd.groups) for (const m of L.members(n, tm)) { const bl = L.blocked(c.from, m.top); if (bl) { R(issues, i, `${L.GROUP_NAME[n]} ${m.id} hidden behind ${bl} at t=${tm.toFixed(2)}`); break; } }
      for (const n of nd.signs || []) { const bl = L.blocked(c.from, L.signMembers(n).top); if (bl) R(issues, i, `sign ${n} hidden behind ${bl}`); }
    }
  }
  // ---- 4. distance to the subject
  if (M0.distRef) { const tm = (s.t0 + s.t1) / 2; const { c } = MV(s, tm); const dd = L.dist(c.from, M0.distRef(tm)); dmin = dd; dmax = dd; if (dd < (M0.minDist ?? 1.0)) R(issues, i, `camera only ${dd.toFixed(2)} m from the subject`); if (dd > (M0.maxDist ?? 48)) R(issues, i, `camera ${dd.toFixed(1)} m from the subject`); M0._dist = dd; }
  // ---- 5. faces toward the lens at the key beat
  if (M0.face) { const { n, t } = M0.face; const c = camAt(s, min(max(t, s.t0), s.t1 - 0.01)); const ms = L.members(n, t); if (ms.length) { const ctr = ms.reduce((q, m) => L.add(q, m.mid), [0, 0, 0]).map((x) => x / ms.length); const az = atan2(c.from[0] - ctr[0], c.from[2] - ctr[2]) * 180 / Math.PI; const dev = abs(L.wrapDeg(az - (L.FACE_AZ[n] ?? 0))); M0._face = dev; if (dev > 75) R(issues, i, `${L.GROUP_NAME[n]} faces ${dev.toFixed(0)} deg off the lens at the key beat`); } }
  // ---- 6. other bird groups in a bird shot (plan: none)
  if (M0.birds) { const tm = (s.t0 + s.t1) / 2; const { M } = MV(s, tm); for (const n of L.BIRD_GROUPS) { if (M0.birds.includes(n)) continue; for (const m of L.members(n, tm)) if (anyIn(M, m)) { R(warns, i, `${L.GROUP_NAME[n]} in frame of a ${M0.birds.map((q) => L.GROUP_NAME[q]).join('/')} shot`); break; } } }
  // ---- 7. children in frame (goal: most shots)
  { const tm = (s.t0 + s.t1) / 2; const { M } = MV(s, tm); const ks = L.kidsMembers(tm); M0._kids = ks.filter((m) => bodyIn(M, m, 1.0)).length; M0._kidsAny = ks.filter((m) => anyIn(M, m)).length; }
  // ---- 8. night wides: sky share
  if (s.u.v >= 8 && s.u.v <= 12 && fovs[0] >= 38) { const { c } = MV(s, (s.t0 + s.t1) / 2); let hz = -90; for (let r = 1; r < 140; r += 1.5) { const dir = [c.f[0], 0, c.f[2]]; const l = hypot(dir[0], dir[2]) || 1; const x = c.from[0] + dir[0] / l * r; const z = c.from[2] + dir[2] / l * r; hz = max(hz, atan2(L.surfY(x, z) - c.from[1], r) * 180 / Math.PI); } const M = viewProj(c.from, c.look, c.fov); const hp = [c.from[0] + c.f[0] * 0, 0, 0]; void hp; const dirh = [c.f[0], 0, c.f[2]]; const lh = hypot(dirh[0], dirh[2]) || 1; const far = [c.from[0] + dirh[0] / lh * 100, c.from[1] + tan(hz * Math.PI / 180) * 100, c.from[2] + dirh[2] / lh * 100]; const q = ndc(M, far); const sky = q ? min(1, max(0, (1 - q[1]) / 2)) : 0; M0._sky = sky; if (sky > 0.25) R(warns, i, `night wide shows ${(sky * 100).toFixed(0)}% sky (goal <= 25%)`); }
}
// ---- 9. neighbouring-shot similarity
for (let i = 1; i < N; i++) { const a = shots[i - 1].meta; const b = shots[i].meta; if (b.continues) continue; const same = [a.family === b.family, a.size === b.size, a.side === b.side].filter(Boolean).length; if (same >= 2) R(issues, i, `like the previous shot in ${same} of family/size/side (${a.family}/${a.size}/${a.side} vs ${b.family}/${b.size}/${b.side})`); }
// ---- 10. arrivals: entrance shot first frame outside the frustum; nobody shown before
{
  const seen = new Set();
  shots.forEach((s, i) => {
    for (let n = 1; n <= 13; n++) {
      const [w0, w1] = L.arrivalWindow(n); if (!(w0 < s.t1 && w1 > s.t0)) continue;
      const t0m = max(s.t0, w0); let firstVisible = null;
      for (let t = s.t0; t < s.t1 && firstVisible == null; t += 0.25) { const { c, M } = MV(s, t); for (const m of L.members(n, t)) if (anyIn(M, m) && !L.blocked(c.from, m.top)) { firstVisible = t; break; } }
      if (firstVisible == null) continue;
      if (seen.has(n)) continue; seen.add(n);
      if (s.t0 >= w0) { const { c, M } = MV(s, s.t0); const shown = L.members(n, s.t0).filter((m) => anyIn(M, m) && !L.blocked(c.from, m.top)); if (shown.length) R(issues, i, `entrance shot of ${L.GROUP_NAME[n]}: first frame already shows ${shown.length} member(s) of the not-yet-arrived group`); }
      const des = (n === 12 || n === 13) ? (s.u.role === 'H' && s.u.v === 12) : ((s.u.role === 'T' || s.u.role === 'TG') && s.u.v === n);
      if (!des) R(warns, i, `${L.GROUP_NAME[n]} first seen in this shot (not the designated arrival shot) at t=${firstVisible.toFixed(2)}`);
      void t0m;
    }
  });
  for (let n = 1; n <= 13; n++) if (!seen.has(n)) warns.push(`group ${L.GROUP_NAME[n]} never seen arriving`);
}
// ---- 11. cuts on the beat grid: within 0.12 s of a beat they must sit on it; otherwise 1-3 frames (0.04-0.125 s) before the first word
{ let on = 0; let pre = 0; let other = 0; const lstarts = T.lines.map((l) => l.start); shots.forEach((s, i) => { if (i === 0) return; const b = L.nearestBeat(s.t0); if (abs(b - s.t0) < 0.005) { on++; return; } const ls = lstarts.map((x) => x - s.t0).filter((x) => x > 0 && x <= 0.13); if (ls.length) { pre++; return; } other++; if (!s.u.role.startsWith('O') && s.u.role !== 'R') R(warns, i, `cut at ${s.t0.toFixed(3)} is neither on a beat nor 1-3 frames before a line (${(s.t0 - b).toFixed(2)} s from beat)`); }); info.push(`cuts: ${on} on the beat grid, ${pre} just before a line start, ${other} other (extended arrival shots, splits, outro)`); }

// ---- report
const hardN = issues.length;
const kidsShots = shots.filter((s) => (s.meta._kidsAny ?? 0) > 0).length; const kidsAll = shots.filter((s) => s.meta._kids === 3).length;
console.log(`SHOTS ${N}  span 0-${shots.at(-1).t1}  hard issues ${hardN}  warnings ${warns.length}`);
console.log(`children: some child in frame in ${kidsShots}/${N} shots, all three fully in frame in ${kidsAll}/${N}`);
const lens = shots.map((s) => s.t1 - s.t0); console.log(`shot length: min ${min(...lens).toFixed(2)} max ${max(...lens).toFixed(2)} mean ${(lens.reduce((a, b) => a + b, 0) / N).toFixed(2)}; shorter than 1.8 s: ${lens.filter((x) => x < 1.8 - 1e-6).length}`);
for (const l of info.filter((x) => !x.includes('motion'))) console.log(l);
if (flag('--table') || flag('--verbose')) {
  console.log('\nVERSE TABLE (shot: family/size/side, fov, camera-to-subject m)');
  const vs = {}; shots.forEach((s, i) => { const v = s.u.v; (vs[v] ||= []).push(`${s.u.role}${s.u.parts[0].n && (s.u.role === 'G' || s.u.role === 'P') ? s.u.parts.map((p) => p.n).join('+') : ''}:${s.meta.family}/${s.meta.size[0]}/${s.meta.side}`); });
  for (const v of Object.keys(vs)) console.log(`V${v === '13' ? 'O' : v}: ${vs[v].join('  ')}`);
}
if (flag('--verbose')) { shots.forEach((s, i) => console.log(`#${i + 1} ${s.t0.toFixed(2)}-${s.t1.toFixed(2)} ${s.title} | ${s.meta.family}/${s.meta.size}/${s.meta.side} fov ${(s.toy.fov ?? s.toy.keys?.[0].fov)} dist ${s.meta._dist?.toFixed(1) ?? '-'} face ${s.meta._face?.toFixed(0) ?? '-'} kids ${s.meta._kidsAny}/${s.meta._kids} sky ${s.meta._sky?.toFixed(2) ?? '-'}`)); for (const l of info.filter((x) => x.includes('motion'))) console.log(l); }
if (warns.length) { console.log('\nWARNINGS'); warns.forEach((w) => console.log(' - ' + w)); }
if (issues.length) { console.log('\nISSUES'); issues.forEach((w) => console.log(' x ' + w)); } else console.log('\nNO HARD ISSUES');
const ji = argv.indexOf('--json'); if (ji >= 0) fs.writeFileSync(argv[ji + 1], JSON.stringify(shots.map((s, k) => toPayload(s, k)), null, 1));
process.exit(hardN ? 1 : 0);
