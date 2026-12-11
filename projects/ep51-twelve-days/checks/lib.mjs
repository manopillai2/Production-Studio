// Ep 51 direction/check library: camera maths, world solids, group models (positions of every member at song time t), shot evaluation.
// Pure functions, no I/O. Used by direction.mjs (to solve cameras) and checks/frame-check.mjs (to audit them): one definition of "in frame".
import * as TD from '../../../client/src/engine/TwelveData.js';
export { TD };
export const { MARKS, SIGNS, K, ENTER, GIFT, ORD, APPEAR, groundY, PLACES, kidsAt, rideAt, POND, NANA_MARK, PERIOD, PHASE, beat, nearestBeat, RIDE_T0, RIDE_T1, VERSE_START, PARTRIDGE_LINE, DURATION, OUTRO, END_CARD, LANE } = TD;
const { PI, sin, cos, atan2, hypot, min, max, abs, sqrt, tan } = Math;
export const D2R = PI / 180; export const R2D = 180 / PI; export const ASP = 16 / 9;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const vlerp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const dist = (a, b) => len(sub(a, b));
export const dist2 = (a, b) => hypot(a[0] - b[0], a[2] - b[2]);
export const r2 = (x) => Math.round(x * 1000) / 1000;
export const wrapDeg = (a) => { a %= 360; if (a > 180) a -= 360; if (a < -180) a += 360; return a; };

// ---------------------------------------------------------------- camera
export function mkCam(from, look, fov) {
  const f = norm(sub(look, from)); let r = cross(f, [0, 1, 0]); if (len(r) < 1e-6) r = [1, 0, 0]; r = norm(r); const u = cross(r, f);
  return { from, look, fov, f, r, u, ty: tan(fov * D2R / 2) };
}
export function proj(c, p) {
  const v = sub(p, c.from); const d = dot(v, c.f); if (d < 0.06) return { x: 9, y: 9, d, ok: false };
  return { x: dot(v, c.r) / (d * c.ty * ASP), y: dot(v, c.u) / (d * c.ty), d, ok: true };
}
export const inFrame = (c, p, m = 0.96) => { const q = proj(c, p); return q.ok && abs(q.x) <= m && abs(q.y) <= m; };
/** a body (list of points) is entirely outside the frustum when every point is on the same outer side (or behind the lens) */
export function bodyOutside(c, pts, m = 1.0) {
  const q = pts.map((p) => proj(c, p)); if (q.every((a) => !a.ok)) return true;
  const ok = q.filter((a) => a.ok); if (q.some((a) => !a.ok) && ok.length) return false; // straddles the lens plane: treat as inside
  return ok.every((a) => a.x < -m) || ok.every((a) => a.x > m) || ok.every((a) => a.y < -m) || ok.every((a) => a.y > m);
}
/** the engine's camera at song time t for shot { t0, t1, camera.toy } (client/src/engine/TwelveStage.js camera()) */
export function camAt(toy, s0, s1, t) {
  const D = s1 - s0; const u = t - s0; let from; let look; let fov;
  if (toy.keys?.length) {
    const Kk = toy.keys; let i = 0; while (i < Kk.length - 1 && Kk[i + 1].t <= t) i++;
    const a = Kk[i]; const b = Kk[min(i + 1, Kk.length - 1)]; const k = b.t > a.t ? clamp((t - a.t) / (b.t - a.t)) : 0;
    from = vlerp(a.from, b.from, k); look = vlerp(a.look, b.look, k); fov = lerp(a.fov || 36, b.fov || a.fov || 36, k);
  } else {
    const x = clamp(u / D); const k = toy.linear ? x : smooth(x) * 0.7 + x * 0.3;
    from = vlerp(toy.from, toy.to || toy.from, k); look = vlerp(toy.look, toy.look2 || toy.look, k); fov = lerp(toy.fov || 36, toy.fov2 || toy.fov || 36, k);
  }
  return mkCam(from, look, fov);
}
export const toyIsStatic = (toy) => { if (toy.keys) return false; const a = toy.to ? dist(toy.from, toy.to) : 0; const b = toy.look2 ? dist(toy.look, toy.look2) : 0; return a < 0.05 && b < 0.05 && !(toy.fov2 && abs(toy.fov2 - toy.fov) > 0.3); };
export const surfY = (x, z) => { let y = groundY(x, z); const q = hypot((x - POND.cx) / POND.rx, (z - POND.cz) / POND.rz); if (q < 1) y = max(y, POND.water); return y; };

/** fit a camera at azimuth az (deg; camera offset direction (sin az, cos az), 0 = south of the subject) and elevation el (deg) or eye height above ground, so every point is inside |ndc| <= m. */
export function fit(pts, o) {
  const { az = 0, el = 15, eye = null, fov = 34, m = 0.9, look: lookFix = null, baseY = null } = o;
  let mn = [1e9, 1e9, 1e9]; let mx = [-1e9, -1e9, -1e9]; for (const p of pts) for (let k = 0; k < 3; k++) { mn[k] = min(mn[k], p[k]); mx[k] = max(mx[k], p[k]); }
  let C = lookFix || [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
  const s = sin(az * D2R); const c = cos(az * D2R); const ce = cos(el * D2R); const se = sin(el * D2R);
  const place = (C0, d) => { if (eye == null) return [C0[0] + d * s * ce, C0[1] + d * se, C0[2] + d * c * ce]; const x = C0[0] + d * s; const z = C0[2] + d * c; return [x, (baseY ?? surfY(x, z)) + eye, z]; };
  let d = 5;
  for (let it = 0; it < 4; it++) {
    let lo = 0.5; let hi = 220;
    for (let k = 0; k < 38; k++) { const mid = (lo + hi) / 2; const cam = mkCam(place(C, mid), C, fov); if (pts.every((p) => inFrame(cam, p, m))) hi = mid; else lo = mid; }
    d = hi; const cam = mkCam(place(C, d), C, fov);
    if (lookFix) break;
    let x0 = 9; let x1 = -9; let y0 = 9; let y1 = -9;
    for (const p of pts) { const q = proj(cam, p); x0 = min(x0, q.x); x1 = max(x1, q.x); y0 = min(y0, q.y); y1 = max(y1, q.y); }
    const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2; const dd = dist(cam.from, C);
    C = add(C, add(mul(cam.r, cx * dd * cam.ty * ASP), mul(cam.u, cy * dd * cam.ty)));
  }
  const from = place(C, d); return { from, look: C, fov, dist: d };
}

// ---------------------------------------------------------------- world solids (camera must not be inside; sightlines must not cross)
const bx = (name, cx, cz, hx, hz, y0, y1, block = true) => ({ name, kind: 'box', x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, y0, y1, block });
const sp = (name, c, r, block = true, northHalf = false) => ({ name, kind: 'sphere', c, r, block, northHalf });
export const SOLIDS = [
  bx('cottage', -10.5, 11, 2.75, 3.0, 0, 4.6), bx('barn', -9.5, -20, 4.5, 2.25, 4.3, 9.2), bx('henCoop', 7.0, 11.4, 0.75, 0.9, 0, 1.5), bx('dovecote-house', 0.4, 8.2, 0.4, 0.32, 1.3, 2.0, false),
  bx('birdTable', 5.6, 6.6, 0.6, 0.35, 0.6, 1.4, false), bx('ringStand', 1.0, 1.6, 1.4, 0.3, 0.22, 0.6, false), bx('gate-postW', 2.9, 4.0, 0.12, 0.12, 0, 2.4, false), bx('gate-postE', 4.7, 4.0, 0.12, 0.12, 0, 2.4, false),
  bx('arch-postW', -2.0, -38, 0.2, 0.2, 5.4, 10.4, false), bx('arch-postE', 2.0, -38, 0.2, 0.2, 5.4, 10.4, false), bx('pear-trunk', -3.2, 9.6, 0.25, 0.25, 0, 2.4, false),
  sp('pear-canopy', [-3.2, 2.6, 9.6], 1.45, true), sp('snowman', [-4.5, 0.8, 15.5], 0.7, false), sp('bandShell', [9.5, 5.4, -35.5], 4.8, true, true),
  ...SIGNS.map((s) => bx('sign' + s.n, s.p[0], s.p[2], 0.14, 0.14, s.p[1], s.p[1] + 1.75, false)),
];
export function inSolid(p, pad = 0) {
  for (const s of SOLIDS) {
    if (s.kind === 'box') { if (p[0] > s.x0 - pad && p[0] < s.x1 + pad && p[2] > s.z0 - pad && p[2] < s.z1 + pad && p[1] > s.y0 - pad && p[1] < s.y1 + pad) return s.name; }
    else if (dist(p, s.c) < s.r + pad && (!s.northHalf || p[2] <= s.c[2] + pad) && (!s.northHalf || p[1] >= s.c[1] - pad)) return s.name;
  }
  return null;
}
/** is the straight sightline from camera position to a point blocked? returns the blocker name or null (the last 0.35 m near the subject and the first 0.2 m are ignored) */
export function blocked(from, to) {
  const L = dist(from, to); const n = max(4, Math.ceil(L / 0.4));
  for (let i = 1; i < n; i++) {
    const u = i / n; const d = u * L; if (d < 0.2 || L - d < 0.35) continue; const p = vlerp(from, to, u);
    if (p[1] < surfY(p[0], p[2]) - 0.02) return 'ground';
    for (const s of SOLIDS) {
      if (!s.block) continue;
      if (s.kind === 'box') { if (p[0] > s.x0 && p[0] < s.x1 && p[2] > s.z0 && p[2] < s.z1 && p[1] > s.y0 && p[1] < s.y1) return s.name; }
      else if (dist(p, s.c) < s.r && (!s.northHalf || p[2] <= s.c[2])) return s.name;
    }
  }
  return null;
}

// ---------------------------------------------------------------- group members (positions in song time)
export const GROUP_NAME = { 1: 'partridge', 2: 'doves', 3: 'hens', 4: 'colly birds', 5: 'rings', 6: 'geese', 7: 'swans', 8: 'maids and cows', 9: 'ladies', 10: 'lords', 11: 'pipers', 12: 'drummers', 13: 'Nana' };
const HG = { 1: 0.24, 2: 0.2, 3: 0.42, 4: 0.22, 6: 0.6, 7: 0.75, 9: 1.42, 10: 1.55, 11: 1.45, 12: 1.4, 13: 1.55 };
export const BIRD_GROUPS = [1, 2, 3, 4, 6, 7];
/** facing azimuth (deg) of group n: the camera azimuth that sees faces */
export const FACE_AZ = { 1: 45, 2: 0, 3: -90, 4: -45, 5: 0, 6: 20, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0, 13: 0 };
const mem = (id, base, hgt, kind, extra = {}) => ({ id, kind, base, top: [base[0], base[1] + hgt, base[2]], mid: [base[0], base[1] + hgt * 0.5, base[2]], ...extra });
const unitE = (E) => { const l = hypot(E[0], E[2]); return [E[0] / l, 0, E[2] / l]; };
export const ENTRANCE_DIR = (n) => { // horizontal unit vector from the marks toward where the group comes from
  const e = ENTER[n] || {};
  if (e.E) return unitE(e.E);
  if (n === 12 || n === 13) return [0, 0, -1];
  const m = MARKS[n][0].p; const f = e.from[0].length ? e.from[0] : e.from; return unitE([f[0] - m[0], 0, f[2] - m[2]]);
};
/** members of group n (1..12, 13 = Nana) at song time t; [] while the group does not exist yet (created hidden, off-frame); each: { id, kind, base, top, mid, hidden? } */
export function members(n, t) {
  const out = []; const e = ENTER[n];
  if (n === 13) { if (t < 249.4) return out; const z = lerp(-38, NANA_MARK.p[2], ramp(t, 249.4, 254.4)); return [mem('nana', [0, groundY(0, z), z], HG[13], 'nana')]; }
  if (n === 1) { const m = MARKS[1][0].p; const q = ramp(t, e.t0, e.land); if (t < e.t0) return out; const p = vlerp(e.from, m, q); return [mem('p0', p, HG[1], 'bird')]; }
  if (n === 2) { for (let i = 0; i < 2; i++) { const m = MARKS[2][i].p; if (t < e.t0) continue; const q = ramp(t, e.t0, e.land[i]); const f = add(e.from, [i * 0.3, 0, 0]); out.push(mem('p' + i, vlerp(f, m, q), HG[2] * (i ? 1.15 : 1), 'bird')); } return out; }
  if (n === 4) { for (let i = 0; i < 4; i++) { const m = MARKS[4][i].p; if (t < e.t0) continue; const q = ramp(t, e.t0, e.land[i]); const f = add(e.from, [i * 0.4, 0, 0]); out.push(mem('p' + i, vlerp(f, m, q), HG[4], 'bird')); } return out; }
  if (n === 6) { for (let i = 0; i < 6; i++) { const m = MARKS[6][i].p; if (t < e.t0) continue; const landT = lerp(e.land[0], e.land[1], i / 5); const lp = [m[0] - 1.2, m[1], m[2]]; const f = add(e.from, [-i * 0.7, 0.3 * (i % 2), i * 0.5]); let p; if (t < landT) p = vlerp(f, lp, ramp(t, e.t0, landT)); else p = vlerp(lp, m, ramp(t, landT, e.settle)); out.push(mem('p' + i, p, HG[6], 'bird')); } return out; }
  if (n === 5) { for (let i = 0; i < 5; i++) { const m = MARKS[5][i].p; if (t < e.t0) continue; const q = ramp(t, e.t0, e.click[i]); const x = lerp(e.from[0], m[0], q); const p = [x, m[1], m[2]]; out.push({ id: 'p' + i, kind: 'ring', base: [p[0], p[1] - 0.23, p[2]], top: [p[0], p[1] + 0.23, p[2]], mid: p }); } return out; }
  if (n === 7) { for (let i = 0; i < 7; i++) { const m = MARKS[7][i].p; if (t < e.t0) continue; const f = [lerp(e.from[0][0], e.from[1][0], i / 6), POND.water, lerp(e.from[0][2], e.from[1][2], i / 6)]; out.push(mem('p' + i, vlerp(f, m, ramp(t, e.t0, e.settle)), HG[7], 'bird')); } return out; }
  if (n === 8) {
    if (t < e.t0) return out; const u = 1 - ramp(t, e.t0, e.settle);
    for (let i = 0; i < 8; i++) { const M = MARKS[8][i]; const sz = M.stool[2] + e.dist * u; const cz = M.cow[2] + e.dist * u; out.push(mem('cow' + i, [M.cow[0], u > 0 ? groundY(M.cow[0], cz) : M.cow[1], cz], 0.95, 'cow')); out.push(mem('maid' + i, [M.stool[0], (u > 0 ? groundY(M.stool[0], sz) : M.stool[1]) + 0.18, sz], 0.85, 'maid')); }
    return out;
  }
  if (n === 12) {
    if (t < 249.4) return out; // created hidden behind the crest; visible from the crest (249.4) on
    for (let i = 0; i < 12; i++) { const m = MARKS[12][i].p; const z = lerp(-40, m[2], ramp(t, 249.4, e.settle)); out.push(mem('p' + i, [m[0], groundY(m[0], z), z], HG[12], 'drummer')); }
    return out;
  }

  // walkers: 3, 9, 10, 11 start at mark + E*dist and walk in linearly to settle
  if (t < e.t0) return out; const E = unitE(e.E); const u = 1 - ramp(t, e.t0, e.settle);
  MARKS[n].forEach((M, i) => { const m = M.p; const x = m[0] + E[0] * e.dist * u; const z = m[2] + E[2] * e.dist * u; out.push(mem('p' + i, [x, u > 0 ? groundY(x, z) : m[1], z], HG[n], 'walker')); });
  return out;
}
export const groupCentre = (n, t = 400) => { const ms = members(n, t); const c = [0, 0, 0]; for (const m of ms) { c[0] += m.mid[0]; c[1] += m.mid[1]; c[2] += m.mid[2]; } return mul(c, 1 / (ms.length || 1)); };
/** the arrival window [t0, settle] of group n (when it is visibly moving to its marks) */
export const arrivalWindow = (n) => { if (n === 13 || n === 12) return [249.4, 254.4]; const e = ENTER[n]; return [e.t0, n === 5 ? e.click.at(-1) : n === 2 || n === 4 ? e.land.at(-1) : n === 1 ? e.land : e.settle]; };

// ---------------------------------------------------------------- children, toboggan, Nana
const TOB_REST = () => { const r = rideAt(0); return { p: [2.6, 5.4, -30.6], h: r.h }; };
export const tobogganAt = (t) => (t < RIDE_T0 ? TOB_REST() : rideAt(t));
const HUG = [0.25, 5.4, -31.15];
/** the three children as list of members at song time t: [{id, base, top}] (formation extents; the V12 run to Nana and the outro seat on the toboggan are modelled) */
export function kidsMembers(t) {
  const tob = tobogganAt(t);
  if (t >= 287.6) { const f = [sin(tob.h), 0, cos(tob.h)]; const p = tob.p; const mk = (id, off, hg) => mem(id, add(p, mul(f, off)), hg, 'kid'); return [mk('juno', 0.1, 1.15), mk('poppy', -0.15, 1.0), mk('bo', -0.5, 0.95)]; }
  if (t >= 252.3) {
    const u = ramp(t, 252.3, 254.3); const w = ramp(t, 285, 287.6); let c = vlerp(K[11], HUG, u); c = vlerp(c, [2.6, 5.4, -30.6], w); c[1] = 5.4;
    const bo = mem('bo', [2.6, 5.4, -30.9], 0.95, 'kid');
    return [mem('juno', add(c, [-0.35, 0, 0]), 1.15, 'kid'), mem('poppy', add(c, [0.35, 0, 0.1]), 1.0, 'kid'), bo];
  }
  const kd = kidsAt(t); const h = kd.h; const f = [sin(h), 0, cos(h)]; const r = [cos(h), 0, -sin(h)]; const p = kd.p;
  return [mem('juno', add(p, mul(r, 0.5)), 1.15, 'kid'), mem('poppy', add(p, mul(r, -0.5)), 1.0, 'kid'), mem('bo', add(p, mul(f, -1.3)), 0.95, 'kid')];
}
export const signMembers = (n) => { const p = SIGNS[n - 1].p; return { id: 'sign' + n, kind: 'sign', base: [p[0], p[1] + 0.9, p[2]], top: [p[0], p[1] + 1.65, p[2]], mid: [p[0], p[1] + 1.1, p[2]] }; };

// ---------------------------------------------------------------- shot evaluation
/** pts of a member for in-frame tests */
const bodyPts = (m) => [m.base, m.mid, m.top];
/** shot: { t0, t1, toy, meta: { kind, need:[{a,b,groups,signs,kids,nana,toboggan,label,soft,pts}], firstOut:[n], hiddenAll:[n], face:{n,t}, family, birds } } */
export function evalShot(shot, prev = null, opt = {}) {
  const M = shot.meta; const hard = []; const soft = []; let score = 0; const info = { kidsIn: 0, kidsN: 0 };
  const push = (arr, kind, msg, w) => { arr.push({ kind, msg }); score += w; };
  const dur = shot.t1 - shot.t0; const toy = shot.toy;
  // basic rules
  const fovs = toy.keys ? toy.keys.map((k) => k.fov) : [toy.fov, toy.fov2 ?? toy.fov];
  if (fovs.some((f) => f < 28 - 1e-6 || f > 45 + 1e-6)) push(hard, 'fov', `fov ${fovs.join('/')} outside 28-45`, 30);
  if (dur < 1.8 - 1e-6) push(hard, 'length', `shot ${dur.toFixed(2)} s < 1.8 s`, 30);
  const isStatic = toyIsStatic(toy);
  if (isStatic && dur > 4.8 + 1e-6) push(hard, 'length', `static shot ${dur.toFixed(2)} s > 4.8 s`, 30);
  if (!isStatic && dur > 7.2 + 1e-6) push(hard, 'length', `moving shot ${dur.toFixed(2)} s > 7.2 s`, 30);
  const times = []; for (let t = shot.t0; t < shot.t1 - 1e-6; t += 0.25) times.push(t); times.push(shot.t1 - 0.02);
  const camPos = []; let prevCam = null; let maxSpeed = 0; let maxDeg = 0; let minDist = 1e9; let maxDist = 0;
  const first = camAt(toy, shot.t0, shot.t1, times[0]);
  for (const t of times) {
    const c = camAt(toy, shot.t0, shot.t1, t); camPos.push(c);
    if (prevCam) { const sp0 = dist(c.from, prevCam.from) / 0.25; maxSpeed = max(maxSpeed, sp0); const a1 = atan2(prevCam.from[0] - prevCam.look[0], prevCam.from[2] - prevCam.look[2]); const a2 = atan2(c.from[0] - c.look[0], c.from[2] - c.look[2]); maxDeg = max(maxDeg, abs(wrapDeg((a2 - a1) * R2D)) / 0.25); }
    prevCam = c;
    const gy = surfY(c.from[0], c.from[2]); if (c.from[1] < gy + 0.25) push(hard, 'ground', `camera ${r2(c.from[1] - gy)} m above ground at t=${r2(t)} (min 0.25)`, 60);
    const ins = inSolid(c.from, 0.28); if (ins) push(hard, 'inside', `camera inside/at ${ins} at t=${r2(t)}`, 80);
  }
  info.maxSpeed = maxSpeed; info.maxDeg = maxDeg;
  if ((M.family === 'D' || M.family === 'Ld') && !toy.keys) { if (maxSpeed > 0.62) push(hard, 'speed', `lateral dolly ${maxSpeed.toFixed(2)} m/s > 0.6`, 20); }
  if (M.family === 'O' && maxDeg > 10.2) push(hard, 'speed', `orbit ${maxDeg.toFixed(1)} deg/s > 10`, 20);
  if (M.family === 'P' && !M.pullback) { const d0 = dist(camPos[0].from, camPos[0].look); const d1 = dist(camPos.at(-1).from, camPos.at(-1).look); if (abs(d1 - d0) / max(d0, d1) > 0.26) push(hard, 'speed', `push ${(abs(d1 - d0) / max(d0, d1) * 100).toFixed(0)}% > 25%`, 15); }
  // members near the lens (camera inside a character): every existing member of every group at sampled times
  for (let k = 0; k < times.length; k += 2) {
    const t = times[k]; const c = camPos[k];
    for (let n = 1; n <= 13; n++) for (const m of members(n, t)) { if (m.hidden) continue; if (dist(c.from, m.mid) < 0.65) push(hard, 'inchar', `camera ${r2(dist(c.from, m.mid))} m from ${GROUP_NAME[n]} ${m.id} at t=${r2(t)}`, 50); }
  }
  // need windows: counted members, signs, kids inside the 4% margin
  for (const nd of M.need || []) {
    const a = max(nd.a, shot.t0); const b = min(nd.b, shot.t1); if (b < a - 1e-6) continue; const tgt = nd.soft ? soft : hard; const w = nd.soft ? 0.4 : 12; const fails = new Map(); const sample = [];
    for (let t = a; t <= b + 1e-6; t += 0.25) sample.push(t); if (sample.at(-1) < b - 0.05) sample.push(b);
    for (const t of sample) {
      const c = camAt(toy, shot.t0, shot.t1, min(t, shot.t1 - 0.001)); const list = [];
      for (const n of nd.groups || []) {
        const fin = nd.landedOnly ? members(n, 400) : null;
        for (const m of members(n, t)) { if (m.hidden) continue; if (fin) { const f = fin.find((x) => x.id === m.id); if (f && dist(f.base, m.base) > 0.45) continue; } list.push([GROUP_NAME[n] + ' ' + m.id, m]); }
      }
      for (const n of nd.signs || []) list.push(['sign ' + n, signMembers(n)]);
      if (nd.kids) for (const m of kidsMembers(t)) list.push(['kid ' + m.id, m]);
      if (nd.toboggan) { const tb = tobogganAt(t); const f = [sin(tb.h), 0, cos(tb.h)]; for (const o of [-1.2, 0, 1.0]) list.push(['toboggan' + o, mem('tob', add(tb.p, mul(f, o)), 0.7, 'tob')]); }
      for (const q of nd.pts || []) list.push(['pt', mem('pt', q, 0.01, 'pt')]);
      for (const [name, m] of list) { const bad = bodyPts(m).some((p) => !inFrame(c, p, 0.96)); if (bad) { const f = fails.get(name) || { n: 0, t: t }; f.n++; fails.set(name, f); } }
      const sub0 = nd.kids ? 0 : 0; void sub0;
    }
    if (nd.kidsInfo) { /* stats only */ }
    for (const [name, f] of fails) push(tgt, nd.soft ? 'soft-frame' : 'frame', `${nd.label || 'need'}: ${name} outside 4% margin at ${f.n}/${sample.length} samples (first t=${r2(f.t)})`, w * f.n / sample.length * 3 + (nd.soft ? 0 : 10));
    // sightlines to the heads of the counted groups at the middle of the window
    if (!nd.soft && nd.groups?.length) {
      const tm = (a + b) / 2; const c = camAt(toy, shot.t0, shot.t1, tm);
      for (const n of nd.groups) for (const m of members(n, tm)) { const bl = blocked(c.from, m.top) || blocked(c.from, m.mid); if (bl) { push(hard, 'blocked', `${GROUP_NAME[n]} ${m.id} hidden behind ${bl} at t=${r2(tm)}`, 25); break; } }
      for (const n of nd.signs || []) { const sm = signMembers(n); const bl = blocked(c.from, sm.top); if (bl) push(hard, 'blocked', `sign ${n} hidden behind ${bl}`, 20); }
    }
  }
  // kids visibility stats (soft goal: children in most shots)
  { const tm = (shot.t0 + shot.t1) / 2; const c = camAt(toy, shot.t0, shot.t1, tm); const ks = kidsMembers(tm); info.kidsN = ks.length; info.kidsIn = ks.filter((m) => bodyPts(m).every((p) => inFrame(c, p, 0.96))).length; info.kidsAny = ks.filter((m) => bodyPts(m).some((p) => inFrame(c, p, 1.0))).length; }
  // arrival: the group's first frame is off-frame (outside the frustum), or hidden behind terrain
  for (const n of M.firstOut || []) {
    const ms = members(n, shot.t0).filter((m) => !m.hidden); const c = first;
    const [w0, w1] = arrivalWindow(n); if (shot.t0 < w0 || shot.t0 >= w1) continue;
    for (const m of ms) { if (!bodyOutside(c, bodyPts(m), 1.0) && !blocked(c.from, m.top)) { push(hard, 'arrival', `first frame shows ${GROUP_NAME[n]} ${m.id} inside the frustum (arriving group must enter from off-frame)`, 40); break; } }
  }
  for (const n of M.hiddenAll || []) { // header shots: the arriving group is behind the lens all along
    let shown = 0; let ex = '';
    for (let k = 0; k < times.length; k++) { const t = times[k]; for (const m of members(n, t)) { if (m.hidden) continue; const c = camPos[k]; if (!bodyOutside(c, bodyPts(m), 1.0) && !blocked(c.from, m.top)) { shown++; ex = ex || `t=${r2(t)} ${m.id}`; break; } } }
    if (shown) push(hard, 'arrival', `${GROUP_NAME[n]} visible in ${shown} of ${times.length} header samples (${ex}); the arriving group must stay behind the lens`, 30 + shown * 2);
  }
  // faces toward the lens at the key beat
  if (M.face) {
    const { n, t } = M.face; const c = camAt(toy, shot.t0, shot.t1, clamp(t, shot.t0, shot.t1 - 0.01)); const ms = members(n, t); if (ms.length) {
      const ctr = ms.reduce((s, m) => add(s, m.mid), [0, 0, 0]).map((x) => x / ms.length); const az = atan2(c.from[0] - ctr[0], c.from[2] - ctr[2]) * R2D; const fa = FACE_AZ[n] ?? 0; const dev = abs(wrapDeg(az - fa));
      info.faceDev = dev; if (dev > 75) push(hard, 'face', `${GROUP_NAME[n]} faces ${dev.toFixed(0)} deg away from the lens at the key beat (max 75)`, 18); else if (dev > 62) push(soft, 'face', `${GROUP_NAME[n]} faces ${dev.toFixed(0)} deg off the lens`, 1);
    }
  }
  // other bird groups in a bird shot (soft)
  if (M.birds) {
    const tm = (shot.t0 + shot.t1) / 2; const c = camAt(toy, shot.t0, shot.t1, tm); const keep = new Set(M.birds);
    for (const n of BIRD_GROUPS) { if (keep.has(n)) continue; const hit = members(n, tm).find((m) => inFrame(c, m.mid, 1.0)); if (hit) push(soft, 'otherbirds', `${GROUP_NAME[n]} in frame of a ${[...keep].map((k) => GROUP_NAME[k]).join('/')} shot`, 2); }
  }
  // distances
  { const tm = (shot.t0 + shot.t1) / 2; const c = camAt(toy, shot.t0, shot.t1, tm); const ref = M.distRef ? M.distRef(tm) : null; if (ref) { const d = dist(c.from, ref); info.dist = d; minDist = d; maxDist = d; const lo = M.minDist ?? 1.0; if (d < lo) push(hard, 'distance', `camera ${d.toFixed(2)} m from subject (< ${lo})`, 15); if (d > (M.maxDist ?? 48)) push(hard, 'distance', `camera ${d.toFixed(1)} m from subject (> ${M.maxDist ?? 48})`, 15); } }
  // neighbour similarity: >= 2 of {family,size,side} equal
  if (prev && M.family && prev.family && !M.continues) {
    const same = (prev.family === M.family) + (prev.size === M.size) + (prev.side === M.side);
    if (same >= 2) push(hard, 'similar', `like the previous shot in ${same} of family/size/side (${prev.family}/${prev.size}/${prev.side} vs ${M.family}/${M.size}/${M.side})`, 8);
  }
  info.hard = hard.length; return { hard, soft, score, info };
}
export const sizeOf = (fov) => (fov <= 31.5 ? 'close' : fov <= 36 ? 'group' : 'wide');
export const sideOf = (toy, s0, s1) => { const c = camAt(toy, s0, s1, s0 + 0.01); const a = wrapDeg(atan2(c.from[0] - c.look[0], c.from[2] - c.look[2]) * R2D); return a < -12 ? 'L' : a > 12 ? 'R' : 'C'; };
