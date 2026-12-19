// Shared, opt-in relaxed-motion tuning for baked human quaternion tracks (extracted from Rose60Lab.js, 17 Dec 2026, after the ep 60 draft-8 review).
// Nothing imports this by default: a Lab opts in with relaxPerson(T, ctx, cfg). Each motion CLASS has its own multiplier and none is applied twice:
//   idle (idle, seatidle) | walk | dance (dance, ring, wiggle) | gesture (intentional hand/arm acts and every other action clip) | choreo (spin, jump, crouch, sit, rise: untouched)
//   contact (hand-in-hand, clap, kneel-hold, offer, shelter hold: untouched, weight 1)
// Amplitude = distance from the clip's own local mean pose (a 0.5 s gaussian), pulled toward that mean by the class multiplier. No global smoothing: `jitter` is a 1-frame
// anti-pop filter only. Rests are shallow (the pose relaxes toward the mean, never frozen); breathing and a slow weight shift keep running through them.
// The effective multiplier (played / raw, per class) is MEASURED by projects/*/tune-measure.mjs, not read off this config.
import { mj } from './util.js';
const { sin, cos, abs, min, max, hypot, PI } = Math;

export const RELAXED = {
  on: true,
  amp: { idle: 0.6, walk: 0.9, dance: 0.8, gesture: 0.8, choreo: 1, contact: 1 }, // arms, shoulders, hands
  torso: { idle: 0.6, walk: 1, dance: 0.85, gesture: 0.85, choreo: 1, contact: 1 }, // spine, neck, head
  hips: { idle: 0.8, walk: 1, dance: 0.85, gesture: 1, choreo: 1, contact: 1 }, // pelvis travel inside the clip (bounce and sway)
  meanSigma: 15, jitter: 1.0,
  rest: { depth: 0.3, len: 1.2, ramp: 0.4 }, // brief shallow relaxations on idle frames only
  breath: { deg: 0.9, hz: 0.27 }, weightShift: { amp: 0.010, period: 5.5 }, // continue through rests (chest pitch in degrees; pelvis side shift in leg units)
  who: {}, restEvery: {}, phase: {}, // per-child variation: amplitude gain, rest period (s), start phase (s)
};

/** gaussian along time (sigma in frames) */
export function g1(src, sig) {
  const n = src.length, r = Math.ceil(sig * 2.5), g = []; for (let i = -r; i <= r; i++) g.push(Math.exp(-0.5 * (i / sig) ** 2));
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0, m = 0; for (let j = -r; j <= r; j++) { const k = min(n - 1, max(0, i + j)); s += src[k] * g[j + r]; m += g[j + r]; } o[i] = s / m; }
  return o;
}
function nl(out, a, b, k) { // normalised lerp of quaternions a -> b (4-arrays)
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  const x = a[0] + (b[0] * s - a[0]) * k, y = a[1] + (b[1] * s - a[1]) * k, z = a[2] + (b[2] * s - a[2]) * k, w = a[3] + (b[3] * s - a[3]) * k; const d = hypot(x, y, z, w) || 1;
  out[0] = x / d; out[1] = y / d; out[2] = z / d; out[3] = w / d;
}

/**
 * ctx = { n, F, fps, NB, kindAt(f) -> clip kind, contactAt(f) -> 0..1 (hand-contact weight), gestureAt(f) -> 0..1 (an intentional hand act is on), boneIndex: {Spine1, Spine2, ...} }
 * T = { q: Float32Array(F*NB*4), hips: Float32Array(F*3) } is edited in place. Returns { classOf: Uint8Array, mult: per-class mean configured arm multiplier }.
 */
export function relaxPerson(T, ctx, cfg = RELAXED) {
  if (!cfg.on) return null; const { F, fps, NB, n } = ctx; const who = cfg.who[n] ?? 1; const P = cfg.restEvery[n] ?? 7; const ph = cfg.phase[n] ?? 0;
  const CL = ['idle', 'walk', 'dance', 'gesture', 'choreo', 'contact']; const classOf = new Uint8Array(F);
  const kindClass = (k) => (k === 'idle' || k === 'seatidle' ? 'idle' : k === 'walk' ? 'walk' : k === 'dance' || k === 'ring' || k === 'wiggle' ? 'dance' : ['spin', 'jump', 'crouch', 'seat', 'rise'].includes(k) ? 'choreo' : k === 'shelter' ? 'contact' : 'gesture');
  const fa = new Float32Array(F), ft = new Float32Array(F), fh = new Float32Array(F), rest = new Float32Array(F);
  for (let f = 0; f < F; f++) {
    const t = f / fps; let c = kindClass(ctx.kindAt(f)); const con = ctx.contactAt(f), ges = ctx.gestureAt(f);
    if ((c === 'idle' || c === 'walk') && ges > 0.5) c = 'gesture';
    classOf[f] = CL.indexOf(c);
    let rw = 0; if (c === 'idle') { const x = (t + ph) % P; if (x < cfg.rest.len) rw = mj(x / cfg.rest.ramp) * (1 - mj((x - (cfg.rest.len - cfg.rest.ramp)) / cfg.rest.ramp)); } rest[f] = rw;
    const blend = (v) => v + (1 - v) * con; // contact frames keep the clip as captured
    fa[f] = blend(min(1, cfg.amp[c] * (c === 'choreo' ? 1 : who) * (1 - cfg.rest.depth * rw)));
    ft[f] = min(1, cfg.torso[c] * (c === 'choreo' ? 1 : who) * (1 - cfg.rest.depth * rw)); // torso/head are not held by hand contacts
    fh[f] = cfg.hips[c] === 1 ? 1 : min(1, cfg.hips[c] * who);
  }
  const comp = [0, 1, 2, 3].map(() => new Float32Array(F)); const a = [0, 0, 0, 0], b = [0, 0, 0, 0], o = [0, 0, 0, 0];
  for (let bn = 1; bn <= 17; bn++) { // Spine..hand/finger bones (BONES order); legs and hips rotation untouched
    const torso = bn <= 5; let p = [0, 0, 0, 1];
    for (let f = 0; f < F; f++) { const i = (f * NB + bn) * 4; let q = [T.q[i], T.q[i + 1], T.q[i + 2], T.q[i + 3]]; if (q[0] * p[0] + q[1] * p[1] + q[2] * p[2] + q[3] * p[3] < 0) q = q.map((x) => -x); for (let c = 0; c < 4; c++) comp[c][f] = q[c]; p = q; }
    const mean = comp.map((c) => g1(c, cfg.meanSigma));
    for (let f = 0; f < F; f++) { for (let c = 0; c < 4; c++) { a[c] = mean[c][f]; b[c] = comp[c][f]; } nl(o, a, b, torso ? ft[f] : fa[f]); for (let c = 0; c < 4; c++) comp[c][f] = o[c]; }
    const sm = bn <= 13 && cfg.jitter > 0 ? comp.map((c) => g1(c, cfg.jitter)) : comp;
    for (let f = 0; f < F; f++) { const i = (f * NB + bn) * 4; const h = hypot(sm[0][f], sm[1][f], sm[2][f], sm[3][f]) || 1; for (let c = 0; c < 4; c++) T.q[i + c] = sm[c][f] / h; }
  }
  // breathing: chest pitch added after the amplitude pass (so it survives every class and every rest)
  const ib = ctx.boneIndex; const th = (cfg.breath.deg * PI / 180) / 2;
  for (let f = 0; f < F; f++) {
    const t = f / fps; if (classOf[f] === 4) continue; const ph2 = (who * 1.7 + ph) * 2.1; const s = sin(2 * PI * cfg.breath.hz * (t + ph) + ph2) * th * (1 - 0.5 * rest[f] * 0);
    for (const [name, k] of [['Spine1', 0.5], ['Spine2', 1]]) { const bi = ib[name]; if (bi == null) continue; const i = (f * NB + bi) * 4; const x = T.q[i], y = T.q[i + 1], z = T.q[i + 2], w = T.q[i + 3]; const sx = sin(s * k), cw = cos(s * k);
      T.q[i] = w * sx + x * cw; T.q[i + 1] = y * cw + z * sx; T.q[i + 2] = z * cw - y * sx; T.q[i + 3] = w * cw - x * sx; }
  }
  // pelvis travel inside the clip: bounce/sway pulled to the mean by the class hip multiplier; plus a slow weight shift on idle frames (feet stay planted by the foot lock)
  for (let c = 0; c < 3; c++) { const s = new Float32Array(F); for (let f = 0; f < F; f++) s[f] = T.hips[f * 3 + c]; const m = g1(s, cfg.meanSigma); for (let f = 0; f < F; f++) T.hips[f * 3 + c] = m[f] + (s[f] - m[f]) * fh[f]; }
  for (let f = 0; f < F; f++) if (classOf[f] === 0) T.hips[f * 3] += cfg.weightShift.amp * who * sin(2 * PI * (f / fps + ph) / cfg.weightShift.period + ph);
  return { classOf, classes: CL };
}
