// Ep 55 v3 (opt-in: setting.kings1Move = 'natural'): footsteps baked once from the same route the stage already walks.
// A foot is either planted (fixed in the world) or swinging to a landing spot, one foot at a time: walking, starting,
// stopping and turning on the spot are all real steps, so nothing slides. Pure data: the same time gives the same pose.
const { PI, sin, min, max, abs, hypot, atan2, exp, round, ceil, floor } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const wrap = (a) => atan2(sin(a), Math.cos(a));
const soft = (u) => u * u * (3 - 2 * u);
export const HZ = 60;

/** gaussian smoothing that never mixes the two sides of a hidden re-mark (cuts = frame numbers) */
function smooth(src, sigma, cuts) {
  const r = ceil(sigma * HZ * 2.5); const out = new Float32Array(src.length);
  const g = Array.from({ length: 2 * r + 1 }, (_, i) => exp(-(((i - r) / (sigma * HZ)) ** 2) / 2));
  for (let c = 0; c + 1 < cuts.length; c++) for (let i = cuts[c]; i < cuts[c + 1]; i++) {
    let s = 0; let m = 0;
    for (let j = -r; j <= r; j++) { const k = clamp(i + j, cuts[c], cuts[c + 1] - 1); s += src[k] * g[j + r]; m += g[j + r]; }
    out[i] = s / m;
  }
  return out;
}

const FIELDS = ['x', 'z', 'yaw', 'lift', 'pitch', 'fwd'];
/**
 * route: the stage's Route (state(t), heading(t), walks). o: { end, lat (foot half spacing, m), toeOut, swing (s), gap (s) }
 * returns { at(t) -> { feet: {Left, Right}, side, rise, speed, lean, head, chest, fwdL, fwdR } }
 */
export function bakeGait(route, o) {
  const n = ceil(o.end * HZ) + 1; const dt = 1 / HZ;
  const jumps = route.walks.filter((w) => w.jump).map((w) => round(w.at * HZ));
  const cuts = [0, ...jumps, n];
  const rootX = new Float32Array(n); const rootZ = new Float32Array(n); const head = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = route.state(i * dt).p; rootX[i] = p.x; rootZ[i] = p.z; head[i] = route.heading(i * dt); }
  /** index clamped to the stretch of film that holds i (a look ahead never crosses a re-mark) */
  const seg = (i) => { let c = 0; while (c + 2 < cuts.length && i >= cuts[c + 1]) c++; return [cuts[c], cuts[c + 1] - 1]; };
  const at = (i, ahead) => { const [a, b] = seg(i); return clamp(i + round(ahead * HZ), a, b); };
  const speed = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = at(i, -0.05); const b = at(i, 0.05); speed[i] = b > a ? hypot(rootX[b] - rootX[a], rootZ[b] - rootZ[a]) / ((b - a) * dt) : 0; }
  const home = (j, sgn) => ({ x: rootX[j] + Math.cos(head[j]) * sgn * o.lat, z: rootZ[j] - sin(head[j]) * sgn * o.lat, yaw: head[j] + sgn * o.toeOut });

  const F = {};
  for (const s of ['Left', 'Right']) F[s] = Object.fromEntries(FIELDS.map((k) => [k, new Float32Array(n)]));
  const side = new Float32Array(n); const rise = new Float32Array(n);
  const feet = { Left: { sgn: 1 }, Right: { sgn: -1 } };
  const plant = (i) => { for (const f of Object.values(feet)) Object.assign(f, home(i, f.sgn), { sw: null }); };
  plant(0);
  let landed = -9; let last = 'Right';
  const starts = [];
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    if (jumps.includes(i)) { plant(i); landed = -9; }
    const moving = speed[at(i, 0.12)] > 0.07;
    let busy = false;
    for (const f of Object.values(feet)) {
      if (!f.sw) continue;
      const u = (t - f.sw.t0) / f.sw.d;
      if (u >= 1) { Object.assign(f, f.sw.to, { sw: null }); landed = t; } else busy = true;
    }
    if (!busy && t - landed >= (moving ? o.gap : 0.08)) {
      const err = {};
      for (const [name, f] of Object.entries(feet)) { const h = home(at(i, moving ? 0.4 : 0.3), f.sgn); err[name] = { d: hypot(h.x - f.x, h.z - f.z), y: abs(wrap(h.yaw - f.yaw)) }; }
      const worst = err.Left.d + 0.25 * err.Left.y > err.Right.d + 0.25 * err.Right.y ? 'Left' : 'Right';
      let name = null;
      if (moving) { const other = last === 'Left' ? 'Right' : 'Left'; name = err[other].d > o.lat * 0.7 ? other : err[worst].d > o.lat * 1.6 ? worst : null; }
      else if (err[worst].d > o.lat * 0.75 || err[worst].y > 0.38) name = worst;
      if (name) {
        const f = feet[name]; const d = moving ? o.swing : o.swing * 0.95;
        // land where the body will be in the middle of this foot's next stance
        const to = home(at(i, d + (moving ? (d + 2 * o.gap) * 0.55 : 0.1)), f.sgn);
        to.yaw = f.yaw + wrap(to.yaw - f.yaw);
        const len = hypot(to.x - f.x, to.z - f.z);
        f.sw = { t0: t, d, from: { x: f.x, z: f.z, yaw: f.yaw }, to, len, k: clamp(len / (o.lat * 4), 0.25, 1) };
        starts.push([name, i, f.sw.k]); last = name;
      }
    }
    for (const [name, f] of Object.entries(feet)) {
      const R = F[name]; let { x, z, yaw } = f; let lift = 0; let pitch = 0;
      if (f.sw) {
        const u = clamp((t - f.sw.t0) / f.sw.d); const e = soft(u);
        x = f.sw.from.x + (f.sw.to.x - f.sw.from.x) * e; z = f.sw.from.z + (f.sw.to.z - f.sw.from.z) * e;
        yaw = f.sw.from.yaw + (f.sw.to.yaw - f.sw.from.yaw) * e;
        lift = sin(PI * u ** 0.85) * f.sw.k;
        // toe down as it leaves, toe up to land on the heel
        pitch = f.sw.k * (u < 0.45 ? 0.5 * (1 - soft(u / 0.45)) : -0.3 * sin(PI * clamp((u - 0.45) / 0.55)));
        side[i] = -f.sgn * f.sw.k; rise[i] = sin(PI * u) * f.sw.k;
      }
      R.x[i] = x; R.z[i] = z; R.yaw[i] = yaw; R.lift[i] = lift; R.pitch[i] = pitch;
      R.fwd[i] = (x - rootX[i]) * sin(head[i]) + (z - rootZ[i]) * Math.cos(head[i]);
    }
  }
  // heel rises just before the foot leaves the ground
  for (const [name, i0, k] of starts) { const m = round(0.16 * HZ); for (let j = 1; j <= m && i0 - j >= 0; j++) { const v = 0.5 * k * soft(1 - j / m); if (F[name].lift[i0 - j] > 0) break; F[name].pitch[i0 - j] = max(F[name].pitch[i0 - j], v); } }

  const accel = new Float32Array(n);
  for (let i = 0; i < n; i++) accel[i] = (speed[at(i, 0.15)] - speed[at(i, -0.15)]) / 0.3;
  const S = {
    side: smooth(side, 0.13, cuts), rise: smooth(rise, 0.07, cuts), speed: smooth(speed, 0.12, cuts), lean: smooth(accel, 0.2, cuts),
    fwdL: smooth(F.Left.fwd, 0.07, cuts), fwdR: smooth(F.Right.fwd, 0.07, cuts),
  };
  const headLead = new Float32Array(n); const chestLead = new Float32Array(n);
  for (let i = 0; i < n; i++) { headLead[i] = clamp(wrap(head[at(i, 0.4)] - head[i]), -0.7, 0.7); chestLead[i] = clamp(wrap(head[at(i, 0.2)] - head[i]), -0.4, 0.4); }
  S.head = smooth(headLead, 0.1, cuts); S.chest = smooth(chestLead, 0.1, cuts);

  return {
    at(t) {
      const x = clamp(t, 0, o.end) * HZ; const i = floor(x); const j = min(n - 1, i + 1); const k = jumps.includes(j) ? 0 : x - i;
      const L = (a) => a[i] + (a[j] - a[i]) * k;
      const foot = (R) => ({ x: L(R.x), z: L(R.z), yaw: R.yaw[i] + wrap(R.yaw[j] - R.yaw[i]) * k, lift: L(R.lift), pitch: L(R.pitch) });
      return { feet: { Left: foot(F.Left), Right: foot(F.Right) }, ...Object.fromEntries(Object.entries(S).map(([key, a]) => [key, L(a)])) };
    },
  };
}
