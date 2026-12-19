// Human Motion System, layer L1: route -> root motion -> real footsteps (docs/animation/ARCHITECTURE.md, ROOT-CAUSES.md 3.1/3.2/3.7).
// - NaturalRoute: the root follows a rounded polyline with a human velocity profile (accelerates over the first step, decelerates over
//   the last), turns before it walks (never walks backwards) and turns at <= turnRate. Heading and position are 60 Hz tables.
// - bakeSteps: footsteps simulated once from the root: stride from leg length and speed (Froude scaling), swing 80% / double support
//   20% of a step, starts/stops/pivots as real steps, idle re-plants, heel-off (toe pivot) and heel-strike (heel pivot) roll.
//   A planted contact point (toe ball, heel or sole) never moves: 0 m/s by construction.
import { HZ, D2R, clamp, lerp, wrap, mj, gauss, sin, cos, min, max, abs, floor, atan2, PI, ceil, round } from './util.js';
function hypot(...a) { return Math.hypot(...a); }

const G = 9.81;
/** stride rules from leg length L (m) and speed v (m/s): Froude-scaled step length, step period, swing and double support */
export function gaitFor(v, L, o = {}) {
  const vh = max(0, v) / Math.sqrt(G * L); // Froude speed
  const k = o.strideK ?? 1;
  const s = clamp(1.18 * Math.sqrt(vh), 0.42, 0.85) * L * k; // step length (one foot to the other)
  const Ts = clamp(s / max(v, 0.06), 0.36, 0.85) * (o.cadenceK ?? 1); // one step
  return { s, Ts, swing: 0.8 * Ts, gap: 0.2 * Ts, cadence: 1 / Ts, vh };
}

// ------------------------------------------------------------------ the route
/** rounded polyline: dense points every `step` m, two Chaikin passes keep the ends and round the corners (no side-slip at a corner) */
function polyline(from, pts, step = 0.2) {
  let P = [from, ...pts].map((p) => [p[0], p[1]]);
  for (let pass = 0; pass < 2 && P.length > 2; pass++) { const Q = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1]; if (i > 0) Q.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]); if (i + 2 < P.length) Q.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); } Q.push(P.at(-1)); P = Q; }
  const out = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; const n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  const cum = [0]; for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return { pts: out, cum, len: cum.at(-1) };
}
function along(w, s) { const c = clamp(s, 0, w.len); let i = 1; while (i < w.cum.length - 1 && w.cum[i] < c) i++; const k = (c - w.cum[i - 1]) / max(1e-6, w.cum[i] - w.cum[i - 1]); const a = w.pts[i - 1], b = w.pts[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
function tangent(w, s, r = 0.3) { const a = along(w, s - r), b = along(w, s + r); return atan2(b[0] - a[0], b[1] - a[1]); }
/** distance along a walk of duration T at time u (0..T): raised-cosine acceleration over ta, cruise, deceleration over td */
function profile(T, L, ta, td) {
  const vmax = L / max(1e-3, T - ta / 2 - td / 2);
  const d = (u) => { if (u <= 0) return 0; if (u >= T) return L; if (u < ta) return vmax * (u / 2 - ta / (2 * PI) * sin(PI * u / ta)); const a = vmax * ta / 2; if (u <= T - td) return a + vmax * (u - ta); const r = T - u; return L - vmax * (r / 2 - td / (2 * PI) * sin(PI * r / td)); };
  return { d, vmax };
}

export class NaturalRoute {
  /** spec: { start:[x,z], walks:[[a, b, [x,z], ...]], faces:[[t, deg, dur?]] }; ground(x,z) -> y; o: { end, turnRate (deg/s), preTurnRate } */
  constructor(spec, ground, o = {}) {
    this.end = o.end ?? 300; this.ground = ground; const turnRate = (o.turnRate ?? 90) * D2R; const pre = (o.preTurnRate ?? 75) * D2R;
    let at = spec.start; this.walks = [];
    for (const [a, b, ...pts] of spec.walks) { const w = polyline(at, pts); const T = b - a; const ta = min(0.95, T * 0.32), td = min(1.05, T * 0.34); Object.assign(w, { a, b, ...profile(T, w.len, ta, td) }); this.walks.push(w); at = pts.at(-1); }
    // face keys: the authored ones plus a turn toward the path before each walk and the arrival heading kept after it
    const keys = (spec.faces || []).map(([t, deg, dur = 1]) => [t, deg * D2R, dur]);
    let prevEnd = -9;
    for (const w of this.walks) {
      const joined = w.a - prevEnd < 0.25; prevEnd = w.b; if (w.len < 0.45) continue;
      const th = tangent(w, min(0.35, w.len / 2), 0.3);
      if (!joined) { const before = this.keyHeading(keys, w.a - 0.01, spec.start); const dur = max(0.6, abs(wrap(th - before)) / pre); keys.push([w.a - dur - 0.1, th, dur]); }
      keys.push([w.a, th, 0.05]); keys.push([w.b, tangent(w, w.len - min(0.35, w.len / 2), 0.3), 0.05]);
    }
    keys.sort((p, q) => p[0] - q[0]); this.keys = keys;
    this.t0 = Math.floor(min(0, ...this.walks.map((w) => w.a)) - 1); const n = ceil((this.end - this.t0) * HZ) + 2; this.n = n;
    this.X = new Float32Array(n); this.Z = new Float32Array(n); this.Y = new Float32Array(n); this.H = new Float32Array(n); this.S = new Float32Array(n); this.Wk = new Float32Array(n);
    const raw = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = this.t0 + i / HZ; const { p, w, s } = this.rawAt(t); this.X[i] = p[0]; this.Z[i] = p[1]; this.Y[i] = ground(p[0], p[1]);
      raw[i] = w && w.len >= 0.45 ? tangent(w, s, 0.3) : this.keyHeading(keys, t, spec.start); this.Wk[i] = w ? this.walks.indexOf(w) + 1 : 0;
    }
    // rate limit, then a light smoothing of the heading (unwrapped)
    let h = raw[0]; const most = turnRate / HZ; for (let i = 0; i < n; i++) { const d = wrap(raw[i] - h); h += max(-most, min(most, d)); this.H[i] = h; }
    this.H = gauss(this.H, 0.05);
    for (let i = 0; i < n; i++) { const a = max(0, i - 3), b = min(n - 1, i + 3); this.S[i] = hypot(this.X[b] - this.X[a], this.Z[b] - this.Z[a]) / ((b - a) / HZ); }
  }
  keyHeading(keys, t, start) {
    let h = keys.length ? keys[0][1] : 0; void start;
    for (const [at, target, dur] of keys) { if (t < at) break; h += wrap(target - h) * mj((t - at) / max(0.04, dur)); }
    return h;
  }
  rawAt(t) {
    let p = null; let cur = null; let s = 0;
    for (const w of this.walks) { if (t < w.a) break; if (t >= w.b) { p = w.pts.at(-1); continue; } cur = w; s = w.d(t - w.a); p = along(w, s); break; }
    if (!p) p = this.walks.length && t < this.walks[0].a ? this.walks[0].pts[0] : p || [0, 0];
    return { p, w: cur, s };
  }
  idx(t) { const x = clamp((t - this.t0) * HZ, 0, this.n - 1); const i = floor(x); return { i, j: min(this.n - 1, i + 1), k: x - i }; }
  /** { p:{x,y,z}, heading, speed, walking } */
  at(t) { const { i, j, k } = this.idx(t); const L = (a) => a[i] + (a[j] - a[i]) * k; return { p: { x: L(this.X), y: L(this.Y), z: L(this.Z) }, heading: this.H[i] + wrap(this.H[j] - this.H[i]) * k, speed: L(this.S), walking: this.Wk[k < 0.5 ? i : j] > 0 }; }
  headingAt(t) { return this.at(t).heading; }
}

// ------------------------------------------------------------------ footsteps
const FIELDS = ['x', 'z', 'yaw', 'lift', 'roll', 'planted'];
/**
 * route: NaturalRoute. o: { leg, lat (foot half spacing m), toeOut (rad), clearance (m), strideK, cadenceK, standStep (s),
 *   replant(t) -> {Left:[fwd,out], Right:[fwd,out]} idle foot offsets, end }
 * returns Steps: at(t) -> { Left:{x,z,yaw,lift,roll,planted}, Right, phase, support (0 right .. 1 left), speed }, events[]
 */
/** closest distance (m, ground plane) between two feet given as {x, z, yaw}: each foot a segment from the heel to past the toe */
function footDist(a, b, fg) {
  const seg = (f) => { const fx = sin(f.yaw), fz = cos(f.yaw); return [f.x + fx * fg.heel, f.z + fz * fg.heel, f.x + fx * fg.toe, f.z + fz * fg.toe]; };
  const [ax, az, bx, bz] = seg(a), [cx, cz, dx, dz] = seg(b);
  const pd = (px, pz, x0, z0, x1, z1) => { const vx = x1 - x0, vz = z1 - z0; const u = clamp(((px - x0) * vx + (pz - z0) * vz) / (vx * vx + vz * vz || 1)); return hypot(px - x0 - vx * u, pz - z0 - vz * u); };
  const cross = (x0, z0, x1, z1, x2, z2, x3, z3) => { const d = (x1 - x0) * (z3 - z2) - (z1 - z0) * (x3 - x2); if (abs(d) < 1e-12) return false; const u = ((x2 - x0) * (z3 - z2) - (z2 - z0) * (x3 - x2)) / d, v = ((x2 - x0) * (z1 - z0) - (z2 - z0) * (x1 - x0)) / d; return u >= 0 && u <= 1 && v >= 0 && v <= 1; };
  if (cross(ax, az, bx, bz, cx, cz, dx, dz)) return 0;
  return min(pd(ax, az, cx, cz, dx, dz), pd(bx, bz, cx, cz, dx, dz), pd(cx, cz, ax, az, bx, bz), pd(dx, dz, ax, az, bx, bz));
}

export function bakeSteps(route, o) {
  // heel-strike toe-up angle (rad): about 5 deg at these slow walks (0.3-0.6 m/s); the flattening rolls the ankle forward by
  // ankle height x angle (3.7 mm at 0.05), inside the 5 mm planted band motion-qa measures on the ankle joint
  const HS = o.heelStrike ?? 0.05;
  const T0 = route.t0; const n = route.n; const dt = 1 / HZ; const L = o.leg;
  const lat = o.lat; const toe = o.toeOut ?? 0.1; const clr = o.clearance ?? 0.1 * L;
  // foot outline for the clearance rule: heel to toe tip, width; two feet keep `need` between their centre lines (width + 1.5 cm gap)
  const fg = o.foot || { heel: -0.05 * L / 0.44, toe: 0.17 * L / 0.44, w: 0.09 * L / 0.44 }; const need = fg.w + 0.015;
  const R = (i) => { const c = clamp(i, 0, route.n - 1); return { x: route.X[c], z: route.Z[c], h: route.H[c], v: route.S[c] }; };
  const home = (i, sgn, side) => {
    const r = R(i); const off = o.replant ? o.replant(T0 + i / HZ, side) : null; const fw = off ? off[0] : 0, out = off ? off[1] : 0;
    const l = lat + out; return { x: r.x + cos(r.h) * sgn * l + sin(r.h) * fw, z: r.z - sin(r.h) * sgn * l + cos(r.h) * fw, yaw: r.h + sgn * (toe + (off ? off[2] || 0 : 0)) };
  };
  const F = {}; for (const s of ['Left', 'Right']) F[s] = Object.fromEntries(FIELDS.map((k) => [k, new Float32Array(n)]));
  const feet = { Left: { sgn: 1, ...home(0, 1, 'Left') }, Right: { sgn: -1, ...home(0, -1, 'Right') } };
  const events = []; let landed = -9; let last = 'Right'; let lastWasWalk = false;
  const speedAhead = (i, s) => R(i + round(s * HZ)).v;
  for (let i = 0; i < n; i++) {
    const t = T0 + i * dt;
    let busy = false;
    for (const [name, f] of Object.entries(feet)) { if (!f.sw) continue; if (t >= f.sw.t1) { f.x = f.sw.to.x; f.z = f.sw.to.z; f.yaw = f.sw.to.yaw; f.sw = null; landed = t; } else busy = true; }
    const vNow = R(i).v, vAhead = max(speedAhead(i, 0.25), speedAhead(i, 0.5));
    const moving = vAhead > 0.04 || vNow > 0.04;
    const gp = gaitFor(max(vNow, vAhead, 0.12), L, o);
    const walkGap = gp.gap; const standGap = 0.12;
    if (!busy && t - landed >= (moving ? walkGap : standGap)) {
      const sw = moving ? gp.swing : (o.standStep ?? 0.46);
      const ahead = moving ? sw + walkGap + sw / 2 : sw + 0.05; const ia = i + round(ahead * HZ);
      const err = {}; for (const [name, f] of Object.entries(feet)) { const h = home(ia, f.sgn, name); err[name] = { d: hypot(h.x - f.x, h.z - f.z), y: abs(wrap(h.yaw - f.yaw)) }; }
      const worst = err.Left.d + 0.15 * err.Left.y > err.Right.d + 0.15 * err.Right.y ? 'Left' : 'Right';
      let name = null;
      if (moving) { const other = last === 'Left' ? 'Right' : 'Left'; name = err[other].d > lat * 0.45 || err[other].y > 0.3 ? other : err[worst].d > lat * 0.9 ? worst : null; }
      else if (err[worst].d > (o.standTol ?? 0.04) || err[worst].y > 0.3) name = worst;
      if (name) {
        const f = feet[name]; const to = home(ia, f.sgn, name); to.yaw = f.yaw + wrap(to.yaw - f.yaw);
        // clearance: the landing keeps the other foot's outline clear (moved outward along the body's side), and the swing bows around it
        const other = feet[name === 'Left' ? 'Right' : 'Left']; const op = other.sw ? other.sw.to : other; const rh = R(ia).h;
        const ox = cos(rh) * f.sgn, oz = -sin(rh) * f.sgn;
        for (let it = 0; it < 12; it++) { const d = footDist(to, op, fg); if (d >= need) break; const mv = need - d + 0.004; to.x += ox * mv; to.z += oz * mv; }
        const from = { x: f.x, z: f.z, yaw: f.yaw }; let bow = 0; const sx = to.x - from.x, sz = to.z - from.z; const sl = hypot(sx, sz);
        let bx = sl > 1e-4 ? -sz / sl : ox, bz = sl > 1e-4 ? sx / sl : oz; if (bx * ox + bz * oz < 0) { bx = -bx; bz = -bz; }
        for (let u = 0.1; u < 0.95; u += 0.1) { const e = mj(u); const d = footDist({ x: lerp(from.x, to.x, e), z: lerp(from.z, to.z, e), yaw: lerp(from.yaw, to.yaw, e) }, op, fg); if (d < need) bow = max(bow, (need - d) / sin(PI * u)); }
        bow = min(bow * 1.15, 0.1);
        const len = hypot(to.x - f.x, to.z - f.z); const k = clamp(len / (0.5 * L), 0.25, 1);
        f.sw = { t0: t, t1: t + sw, from, to, len, k, walk: moving, bow, bx, bz };
        events.push({ side: name, t0: t, t1: t + sw, len, walk: moving, v: vAhead }); last = name; lastWasWalk = moving;
      }
    }
    for (const [name, f] of Object.entries(feet)) {
      const Rr = F[name]; let { x, z, yaw } = f; let lift = 0, roll = 0, planted = 1;
      if (f.sw) {
        const u = clamp((t - f.sw.t0) / (f.sw.t1 - f.sw.t0)); const e = mj(u);
        x = lerp(f.sw.from.x, f.sw.to.x, e); z = lerp(f.sw.from.z, f.sw.to.z, e); yaw = lerp(f.sw.from.yaw, f.sw.to.yaw, e);
        if (f.sw.bow) { const b = f.sw.bow * sin(PI * e); x += f.sw.bx * b; z += f.sw.bz * b; } // around the standing foot
        lift = clr * f.sw.k * sin(PI * u ** 0.8); planted = 0;
        const a = 0.42 * f.sw.k; roll = u < 0.45 ? a * (1 - mj(u / 0.45)) : -HS * f.sw.k * mj((u - 0.45) / 0.45); // toe-off pitch, then toe up for the heel strike
      }
      Rr.x[i] = x; Rr.z[i] = z; Rr.yaw[i] = yaw; Rr.lift[i] = lift; Rr.roll[i] = roll; Rr.planted[i] = planted;
    }
  }
  void lastWasWalk;
  // heel-off before each lift (toe pivot) and heel-strike roll to flat after each landing (heel pivot)
  for (const e of events) {
    const Rr = F[e.side]; const k = clamp(e.len / (0.5 * L), 0.25, 1); const i0 = round((e.t0 - T0) * HZ), i1 = round((e.t1 - T0) * HZ);
    const pre = round(0.16 * HZ); for (let j = 1; j <= pre && i0 - j >= 0; j++) { if (!Rr.planted[i0 - j]) break; Rr.roll[i0 - j] = max(Rr.roll[i0 - j], 0.42 * k * mj(1 - j / pre)); }
    const post = round(0.12 * HZ); for (let j = 0; j <= post && i1 + j < n; j++) { if (!Rr.planted[i1 + j]) break; Rr.roll[i1 + j] = min(Rr.roll[i1 + j], -HS * k * (1 - mj(j / post))); }
  }
  // gait phase: 0 at a left landing, 0.5 at a right landing, linear between landings; held while standing
  const phase = new Float32Array(n); const lands = events.filter((e) => e.walk).map((e) => ({ t: e.t1, p: e.side === 'Left' ? 0 : 0.5 })).sort((a, b) => a.t - b.t);
  { let k = 0; let base = 0; for (let i = 0; i < n; i++) { const t = T0 + i * dt; while (k < lands.length && lands[k].t <= t) k++; const a = lands[k - 1], b = lands[k];
    if (a && b && b.t - a.t < 1.6) { let pb = b.p; if (pb <= a.p) pb += 1; base = a.p + (pb - a.p) * (t - a.t) / (b.t - a.t); } else if (a) base = a.p; phase[i] = base % 1; } }
  // support: 1 = all weight on the left foot, 0 = on the right; during double support it moves to the foot that landed last
  const sup = new Float32Array(n); { let s = 0.5; let lastLand = null; let walkUntil = -9;
    for (const e of events) if (e.walk) walkUntil = max(walkUntil, e.t1 + 0.3);
    const walkAt = new Uint8Array(n); for (const e of events) if (e.walk) for (let i = max(0, round((e.t0 - T0) * HZ) - 6); i <= min(n - 1, round((e.t1 - T0) * HZ) + 0.35 * HZ); i++) walkAt[i] = 1;
    for (let i = 0; i < n; i++) { const l = F.Left.planted[i], r = F.Right.planted[i];
      if (i > 0 && l && !F.Left.planted[i - 1]) lastLand = 'Left'; if (i > 0 && r && !F.Right.planted[i - 1]) lastLand = 'Right';
      if (l && !r) s = 1; else if (r && !l) s = 0; else if (walkAt[i] && lastLand) s = lerp(s, lastLand === 'Left' ? 1 : 0, 0.18); else s = o.weight ? lerp(s, o.weight(T0 + i / HZ), 0.06) : lerp(s, 0.5, 0.06); sup[i] = s; } void walkUntil; }
  const support = gauss(sup, 0.09);
  const S = {
    feet: F, events, phase, support, n, t0: T0,
    at(t) {
      const x = clamp((t - T0) * HZ, 0, n - 1); const i = floor(x); const j = min(n - 1, i + 1); const k = x - i;
      const foot = (Rr) => ({ x: Rr.x[i] + (Rr.x[j] - Rr.x[i]) * k, z: Rr.z[i] + (Rr.z[j] - Rr.z[i]) * k, yaw: Rr.yaw[i] + wrap(Rr.yaw[j] - Rr.yaw[i]) * k, lift: Rr.lift[i] + (Rr.lift[j] - Rr.lift[i]) * k, roll: Rr.roll[i] + (Rr.roll[j] - Rr.roll[i]) * k, planted: min(Rr.planted[i], Rr.planted[j]) });
      let ph = phase[i] + (((phase[j] - phase[i]) % 1 + 1.5) % 1 - 0.5) * k; ph = ((ph % 1) + 1) % 1;
      return { Left: foot(F.Left), Right: foot(F.Right), phase: ph, support: support[i] + (support[j] - support[i]) * k };
    },
  };
  return S;
}
export { tangent, along };
