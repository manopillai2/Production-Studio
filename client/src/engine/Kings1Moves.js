// Episode 55 "We Three Kings": every change of place as data (PLAN.md marks, PLAN-B X1-X7). Pure module (three only) so the
// route self-test (projects/ep55-we-three-kings/check-routes.mjs) measures exactly what the stage plays.
// Plan headings: 0 north (-z), 90 east, 180 south, 270 west. Model rotation.y 0 faces +z, so rot = 180 - heading.
import * as THREE from 'three';

const { PI, sin, cos, min, max, atan2 } = Math;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export const wrap = (a) => atan2(sin(a), cos(a));
export const rot = (deg) => wrap((180 - deg) * PI / 180);
export const END = 270;

/** walk: a..b seconds along pts (world xz). `jump` = [x, z] a hidden re-mark at a zone cut, taking effect at `at`. */
const W = (a, b, pts, o = {}) => ({ a, b, pts, ...o });

/** circle arc as points, angle in degrees measured from +x toward +z (south) */
const arc = (cx, cz, r, a0, a1, n = 10) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * (i + 1) / n) * PI / 180; return [cx + r * cos(a), cz + r * sin(a)]; });

/** faces: [t, plan heading] or [t, [x, z] point to face] */
export const PEOPLE = {
  melchior: {
    start: [35.1, -4.9],
    walks: [
      W(14.2, 16.0, [[35.3, -4.35]]),
      W(16.0, 21.6, [[35.6, -3.0], [36.8, -1.95]]),
      W(34.4, 41.4, [[35.8, -1.75], [35.2, -0.5], [34.5, 0.3]]),
      W(40.8, 52.4, [[5.1, 2.4]], { jump: [11.0, 2.85], at: 41.4 }),
      W(51.4, 61.8, [[-35.6, 0.2]], { jump: [-30.8, 1.5], at: 51.8 }),
      W(62.4, 67.6, [[-37.7, -1.6]]),
      W(71.2, 74.6, [[-38.62, -2.78]]),
      W(81.6, 86.6, [[-37.0, -4.6]]),
      W(196.0, 206.6, [[-37.0, -2.7], [-37.9, -1.3], [-38.7, -0.1]]),
      W(240.2, 257.6, [[-36.0, 0.9], [-31.5, 0.6], [-30.0, -0.5]]),
      W(266.0, 274.0, [[-26.0, -0.5]]),
    ],
    faces: [[0, 160], [21.4, 180], [34.2, 270], [61.8, 300], [67.6, 230], [74.6, 235], [75.4, 275], [77.0, 235], [86.6, 240], [206.0, 180], [237.0, [-40.0, -0.6]], [239.9, 90], [257.6, [-30.0, -2.0]], [265.4, 90]],
  },
  caspar: {
    start: [40.0, -7.0],
    walks: [
      W(10.6, 21.4, [[40.0, -6.5], [39.5, -4.2], [37.6, -1.95]]),
      W(34.0, 41.4, [[36.5, -2.05], [35.8, -1.6], [35.35, -0.55]]),
      W(40.8, 52.4, [[6.8, 2.4]], { jump: [12.7, 2.9], at: 41.4 }),
      W(51.2, 61.8, [[-31.8, 2.0], [-34.3, 1.2]], { jump: [-29.0, 2.0], at: 51.8 }),
      W(94.6, 105.4, [[-35.25, 0.2], [-36.6, -0.3], [-38.27, -2.78]]),
      W(122.6, 127.0, [[-36.4, -3.3]]),
      W(196.0, 205.0, [[-37.6, 0.5]]),
      W(240.6, 259.4, [[-33.0, 1.15], [-29.0, 0.7], [-27.4, -0.5]]),
      W(266.2, 274.0, [[-23.6, -0.5]]),
    ],
    faces: [[0, 180], [21.4, 180], [34.0, 270], [61.8, 300], [105.4, 235], [112.0, 270], [114.2, 235], [127.0, 240], [205.0, 180], [237.0, [-40.0, -0.6]], [240.4, 90], [259.4, [-27.4, -2.0]], [265.6, 90]],
  },
  balthazar: {
    start: [45.35, -6.75],
    walks: [
      W(5.2, 21.4, [[45.1, -6.2], [42.0, -4.6], [39.4, -3.0], [38.4, -1.95]]),
      W(34.6, 41.4, [[37.3, -2.05], [36.3, -2.1], [35.9, -1.6]]),
      W(40.8, 52.4, [[8.5, 2.45]], { jump: [14.4, 2.95], at: 41.4 }),
      W(51.2, 61.9, [[-34.4, 2.2], [-35.4, 0.9]], { jump: [-30.2, 2.9], at: 51.8 }),
      W(135.4, 146.4, [[-36.9, -0.4], [-37.92, -2.78]]),
      W(201.2, 209.2, [[-36.6, -0.3]]),
      W(239.8, 261.4, [[-33.5, 0.2], [-26.0, 0.2], [-24.8, -0.5]]),
      W(266.4, 274.0, [[-21.0, -0.5]]),
    ],
    faces: [[0, 200], [21.4, 180], [34.4, 270], [61.9, 300], [146.4, 235], [152.3, 270], [154.4, 235], [207.4, 180], [237.0, [-40.0, -0.6]], [239.6, 90], [261.4, [-24.8, -2.0]], [266.0, 90]],
  },
  tobi: {
    start: [40.6, -0.9],
    walks: [
      W(16.8, 28.4, [[39.2, -0.2], [37.6, 0.3], [36.4, 0.35], [35.3, -0.6]]),
      W(33.6, 41.4, [[34.3, 0.9], [32.4, 1.9]]),
      W(40.8, 52.4, [[3.4, 2.3]], { jump: [9.3, 2.6], at: 41.4 }),
      W(51.2, 61.8, [[-35.0, 1.0], [-37.2, 1.0]], { jump: [-32.0, 1.9], at: 51.8 }),
      W(88.0, 95.6, [[-40.6, -0.6]]),
      W(120.4, 123.4, [[-40.9, -1.9]]),
      W(189.8, 196.4, [[-41.5, 1.2]]),
      W(196.6, 204.0, arc(-41.5, 2.0, 0.8, -90, 90)),
      W(204.2, 209.0, [[-41.5, 0.9]]),
      W(242.5, 270.0, [[-39.0, 1.8], [-31.8, 1.9], [-28.6, 1.9]]),
    ],
    faces: [[0, 215], [9.0, 260], [10.4, [40.0, -6.5]], [12.3, 215], [14.3, [35.3, -4.35]], [16.6, 250], [28.4, 180], [33.4, 270], [61.8, 300], [95.6, 230], [98.0, [-41.6, -1.2]], [104.0, 40], [123.4, 120], [186.0, 170], [209.0, 180], [242.3, 90]],
  },
  lila: {
    start: [-49.0, 2.5],
    walks: [
      W(78.0, 96.0, [[-47.5, 0.6], [-45.0, 0.2], [-43.0, -0.4], [-41.6, -1.2]]),
      W(121.6, 124.6, [[-41.4, -2.4]]),
      W(187.6, 196.4, [[-40.7, 2.0]]),
      W(196.6, 204.0, arc(-41.5, 2.0, 0.8, 0, 180)),
      W(204.2, 209.0, [[-42.4, 0.4]]),
    ],
    faces: [[0, 90], [96.0, 120], [101.8, 60], [124.6, 100], [186.0, 150], [209.0, 180], [247.0, 100]],
  },
  mary: {
    start: [-40.9, -3.3],
    walks: [
      W(156.4, 157.6, [[-40.62, -3.34]]),
      W(159.4, 160.4, [[-40.9, -3.3]]),
      W(193.0, 200.0, [[-40.75, -2.3], [-40.0, -0.6]]),
    ],
    faces: [[0, 125], [156.2, 72], [159.4, 125], [170.6, 150], [186.0, 170], [200.0, 180], [237.4, 150], [247.0, 100]],
  },
  joseph: {
    start: [-41.3, -4.5],
    walks: [
      W(155.0, 157.4, [[-41.3, -3.68]]),
      W(200.5, 207.0, [[-40.9, -1.0]]),
    ],
    faces: [[0, 150], [157.4, 130], [168.4, 150], [207.0, 180], [237.4, 150], [247.0, 100]],
  },
};

/** trapezoid speed profile: 0.6 s ramps, even pace between (MOVE-02) */
export function travelled(t, a, b, len) {
  const T = b - a; const u = clamp(t - a, 0, T); const r = min(0.6, T / 2.5); const v = len / (T - r);
  if (u < r) return v * u * u / (2 * r);
  if (u > T - r) return len - v * (T - u) ** 2 / (2 * r);
  return v * (u - r / 2);
}

export function along(w, s) {
  const c = clamp(s, 0, w.len); let i = 1; while (i < w.cum.length - 1 && w.cum[i] < c) i++;
  const k = (c - w.cum[i - 1]) / max(1e-5, w.cum[i] - w.cum[i - 1]);
  return w.pts[i - 1].clone().lerp(w.pts[i], k);
}
export function tangent(w, s, half = 0.45) {
  const d = along(w, min(w.len, s + half)).sub(along(w, max(0, s - half)));
  return atan2(d.x, d.z);
}

function build(start, walks, smooth = false) {
  let from = V(start[0], 0, start[1]); let base = 0;
  return walks.map((w) => {
    if (w.jump) from = V(w.jump[0], 0, w.jump[1]);
    let pts = [from, ...w.pts.map((p) => V(p[0], 0, p[1]))];
    if (smooth && pts.length > 2) pts = new THREE.CatmullRomCurve3(pts, false, 'centripetal').getSpacedPoints(48);
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
    from = pts[pts.length - 1].clone();
    const out = { a: w.a, b: w.b, at: w.at ?? w.a, jump: !!w.jump, pts, cum, len: cum[cum.length - 1], base };
    base += out.len; return out;
  });
}

const faceHeading = (keys, t, p) => {
  let v = keys[0][1];
  for (const [at, x] of keys) { if (t < at) break; v = x; }
  return Array.isArray(v) ? atan2(v[0] - p.x, v[1] - p.z) : rot(v);
};

const FPS = 30;
/** a journey with its heading baked: turning starts a little early, ends a little late, never over ~95 deg/s */
export class Route {
  constructor(spec) {
    this.start = V(spec.start[0], 0, spec.start[1]); this.walks = build(spec.start, spec.walks); this.faces = spec.faces;
    const n = Math.ceil(END * FPS) + 1; const raw = new Float32Array(n); const cuts = [0];
    for (const w of this.walks) if (w.jump) cuts.push(Math.round(w.at * FPS));
    cuts.push(n);
    let prev = null;
    for (let i = 0; i < n; i++) {
      const s = this.state(i / FPS);
      let h = s.walk && s.walk.w.len >= 0.45 && i / FPS > s.walk.w.a && i / FPS < s.walk.w.b - 0.15 ? tangent(s.walk.w, s.walk.s) : faceHeading(this.faces, i / FPS, s.p);
      if (prev != null) h = prev + wrap(h - prev); raw[i] = h; prev = h;
    }
    const step = (88 * PI / 180) / FPS; const out = new Float32Array(n);
    for (let c = 0; c + 1 < cuts.length; c++) {
      const i0 = cuts[c]; const i1 = cuts[c + 1]; if (i1 <= i0) continue;
      // unwrap afresh after a cut: the hidden re-mark never turns
      for (let i = i0 + 1; i < i1; i++) raw[i] = raw[i - 1] + wrap(raw[i] - raw[i - 1]);
      const f = new Float32Array(i1 - i0); const b = new Float32Array(i1 - i0);
      f[0] = raw[i0]; for (let i = 1; i < f.length; i++) f[i] = f[i - 1] + clamp(raw[i0 + i] - f[i - 1], -step, step);
      b[f.length - 1] = raw[i1 - 1]; for (let i = f.length - 2; i >= 0; i--) b[i] = b[i + 1] + clamp(raw[i0 + i] - b[i + 1], -step, step);
      for (let i = 0; i < f.length; i++) f[i] = (f[i] + b[i]) / 2;
      for (let i = 0; i < f.length; i++) { let s = 0; let m = 0; for (let j = max(0, i - 6); j <= min(f.length - 1, i + 6); j++) { s += f[j]; m++; } out[i0 + i] = s / m; }
    }
    this.head = out;
  }

  /** position (y 0), and while walking the segment and distance along it */
  state(t) {
    let p = this.start; let walk = null; let last = null;
    for (const w of this.walks) {
      if (t < w.at) break;
      last = w;
      if (t >= w.b) { p = w.pts[w.pts.length - 1]; continue; }
      const s = t <= w.a ? 0 : travelled(t, w.a, w.b, w.len);
      p = along(w, s); if (t > w.a) walk = { w, s };
    }
    return { p: p.clone(), walk, last };
  }

  heading(t) {
    const x = clamp(t, 0, END) * FPS; const i = Math.floor(x); const j = min(this.head.length - 1, i + 1);
    return this.head[i] + wrap(this.head[j] - this.head[i]) * (x - i);
  }
}

// ------------------------------------------------------------------ animals: smooth paths, the hoof plant follows path(d)
const uturn = (x) => [[x - 0.8, -1.8], [x - 1.3, -1.25], [x - 1.5, -0.5], [x - 1.3, 0.25], [x - 0.8, 0.8], [x, 1.0], [x + 2.5, 1.0], [x + 6.0, 1.1]];
export const ANIMALS = {
  camelG: {
    kind: 'camel', variant: 0, start: [41.0, 1.6], face: 270,
    walks: [W(34.0, 41.4, [[37.2, 1.6]]), W(40.8, 52.4, [[11.1, 2.6]], { jump: [17.0, 3.0], at: 41.4 }),
      W(51.0, 64.6, [[-26.5, 0.4], [-28.3, -1.6], [-30.0, -2.0]], { jump: [-24.6, 2.6], at: 51.8 }), W(259.4, 280.0, uturn(-30.0))],
  },
  camelT: {
    kind: 'camel', variant: 1, start: [43.4, 1.8], face: 270,
    walks: [W(34.6, 41.4, [[40.0, 1.8]]), W(40.8, 52.4, [[13.5, 2.6]], { jump: [19.4, 3.0], at: 41.4 }),
      W(51.0, 64.8, [[-24.3, 0.4], [-25.8, -1.5], [-27.4, -2.0]], { jump: [-22.2, 2.6], at: 51.8 }), W(259.8, 280.0, uturn(-27.4))],
  },
  camelP: {
    kind: 'camel', variant: 2, start: [45.8, 1.6], face: 270,
    walks: [W(35.2, 41.4, [[42.7, 1.6]]), W(40.8, 52.4, [[15.9, 2.7]], { jump: [21.8, 3.05], at: 41.4 }),
      W(51.0, 65.0, [[-21.9, 0.5], [-23.4, -1.5], [-24.8, -2.0]], { jump: [-19.8, 2.6], at: 51.8 }), W(260.2, 280.0, uturn(-24.8))],
  },
  lamb: {
    kind: 'lamb', variant: 0, start: [-49.6, 3.1], face: 90,
    walks: [W(78.0, 96.4, [[-48.0, 1.1], [-45.5, 0.75], [-43.3, 0.0], [-42.2, -0.75]]), W(139.6, 146.6, [[-43.8, 0.0], [-44.4, 0.65]]),
      W(190.0, 198.0, [[-43.2, 1.3], [-42.7, 1.75]]), W(207.0, 209.6, [[-43.0, 1.2]])],
  },
  donkey: { kind: 'donkey', variant: 0, start: [-43.2, -5.4], face: 120, walks: [] },
};

export class AnimalRoute {
  constructor(spec) { this.spec = spec; this.start = V(spec.start[0], 0, spec.start[1]); this.walks = build(spec.start, spec.walks, true); }

  /** pos, heading (rotation.y), walk (total metres), walkK, path(d) */
  at(t) {
    let cur = null; let s = 0; let k = 0;
    for (const w of this.walks) {
      if (t < w.at) break;
      cur = w; s = t <= w.a ? 0 : travelled(t, w.a, w.b, w.len);
      k = t > w.a && t < w.b ? min(clamp((t - w.a) / 0.6), clamp((w.b - t) / 0.6)) : 0;
    }
    if (!cur) return { pos: this.start.clone(), heading: rot(this.spec.face), walk: 0, walkK: 0, path: null };
    const half = this.spec.kind === 'camel' ? 0.8 : 0.3;
    const path = (d) => {
      const x = d - cur.base; const c = clamp(x, 0, cur.len); const h = tangent(cur, clamp(c, 0.05, cur.len - 0.05), half);
      const pos = along(cur, c); if (x !== c) pos.add(V(sin(h), 0, cos(h)).multiplyScalar(x - c));
      return { pos, heading: h };
    };
    const P = path(cur.base + s);
    return { pos: P.pos, heading: P.heading, walk: cur.base + s, walkK: k, path };
  }
}
