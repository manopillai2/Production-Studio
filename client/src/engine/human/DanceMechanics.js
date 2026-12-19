// Shared, opt-in dance-mechanics correction for baked human quaternion tracks (ep 60 draft-9 review, 17 Dec 2026).
// Nothing imports this by default. A Lab calls softenDance(T, ctx, cfg) on the frames where a dance or ring-step event plays; every other frame is untouched.
// The deltas in T.q are rotations in each bone's own rest frame. For a bone the three WORLD rest axes (up, forward, lateral) are expressed in that frame (`axes`), so:
//   twist      = rotation about world-up at rest   (hips/spine: body twist; thigh: hip rotation; foot: toe-in/out "ankle twisting")
//   side bend  = rotation about world-forward      (spine: sideways bend; hips: pelvic roll; foot: inversion/eversion)
//   flexion    = rotation about world-lateral      (forward/back bend, plantar/dorsiflexion)
// A component is either scaled (k) or clamped to anatomical limits (deg), then the bone is rebuilt. The dancing leg then goes through the Lab's normal foot lock / IK.
import { mj } from './util.js';
const { sin, cos, acos, atan2, hypot, abs, min, max, PI, sign } = Math; const D = PI / 180;

export const DANCE_MECH = {
  on: true,
  // per bone: tw = twist, sb = side bend (about forward), fx = flexion (about lateral). A number scales (0.5 = half); { max: deg } clamps the magnitude; { min, max } clamps signed.
  bones: {
    Hips: { tw: 0.5, sb: 0.5 }, Spine: { tw: 0.5, sb: 0.5 }, Spine1: { tw: 0.5, sb: 0.5 }, Spine2: { tw: 0.5, sb: 0.5 },
    LeftUpLeg: { tw: 0.5 }, RightUpLeg: { tw: 0.5 },
    LeftLeg: { tw: { max: 4 }, sb: { max: 4 } }, RightLeg: { tw: { max: 4 }, sb: { max: 4 } }, // the knee is a hinge
    LeftFoot: { tw: { max: 8 }, sb: { max: 8 }, fx: { max: 35 } }, RightFoot: { tw: { max: 8 }, sb: { max: 8 }, fx: { max: 35 } }, // ankle: toe in/out, inversion, plantar/dorsiflexion
    LeftToeBase: { tw: { max: 5 }, sb: { max: 5 } }, RightToeBase: { tw: { max: 5 }, sb: { max: 5 } },
  },
  ramp: 4, // frames of gaussian blend in/out of a dance span
  weightShift: 0.018, // pelvis side shift toward the loaded foot (leg units), 0 = off
};

const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qinv = (a) => [-a[0], -a[1], -a[2], a[3]];
const qnorm = (a) => { const h = hypot(a[0], a[1], a[2], a[3]) || 1; return [a[0] / h, a[1] / h, a[2] / h, a[3] / h]; };
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function toRv(q) { q = q[3] < 0 ? q.map((x) => -x) : q; const s = hypot(q[0], q[1], q[2]); if (s < 1e-9) return [0, 0, 0]; const a = 2 * Math.atan2(s, q[3]); return [q[0] / s * a, q[1] / s * a, q[2] / s * a]; }
function fromRv(r) { const a = hypot(r[0], r[1], r[2]); if (a < 1e-9) return [0, 0, 0, 1]; const s = sin(a / 2) / a; return [r[0] * s, r[1] * s, r[2] * s, cos(a / 2)]; }
const lim = (v, c) => (typeof c === 'number' ? v * c : c.min != null ? Math.min(c.max, Math.max(c.min, v / D)) * D : Math.min(c.max * D, Math.max(-c.max * D, v)));

/** the world rest axes of a bone in the bone's own frame: axes = { U, F, L } (3-arrays); restQ is the bone's world rest quaternion [x,y,z,w] */
export function axesOf(restQ) { const inv = qinv(restQ); const rot = (v) => { const p = qmul(qmul(inv, [v[0], v[1], v[2], 0]), restQ); return [p[0], p[1], p[2]]; }; return { U: rot([0, 1, 0]), F: rot([0, 0, 1]), L: rot([1, 0, 0]) }; }

/** one delta quaternion q (bone frame) -> corrected q by the per-component rules */
export function fixQuat(q, ax, rule) {
  const u = ax.U; const p = dot3(q, u); let tw = qnorm([u[0] * p, u[1] * p, u[2] * p, q[3]]); // twist about U
  const sw = qmul(q, qinv(tw)); // q = sw * tw
  let ang = 2 * Math.atan2(p, q[3]); if (ang > PI) ang -= 2 * PI; if (ang < -PI) ang += 2 * PI; // signed twist angle about U
  const ang2 = rule.tw == null ? ang : lim(ang, rule.tw); tw = [u[0] * sin(ang2 / 2), u[1] * sin(ang2 / 2), u[2] * sin(ang2 / 2), cos(ang2 / 2)];
  const r = toRv(sw); const rf = dot3(r, ax.F), rl = dot3(r, ax.L); const rf2 = rule.sb == null ? rf : lim(rf, rule.sb), rl2 = rule.fx == null ? rl : lim(rl, rule.fx);
  const r2 = [r[0] + (rf2 - rf) * ax.F[0] + (rl2 - rl) * ax.L[0], r[1] + (rf2 - rf) * ax.F[1] + (rl2 - rl) * ax.L[1], r[2] + (rf2 - rf) * ax.F[2] + (rl2 - rl) * ax.L[2]];
  return qnorm(qmul(fromRv(r2), tw));
}

/**
 * T = { q, hips, con, F } baked track (edited in place). ctx = { F, NB, BONES, fps, danceAt(f) -> bool, axes: { boneName: {U,F,L} }, latSign: +1 if the character's left side is +x }
 * Returns the per-frame blend weight (0..1).
 */
export function softenDance(T, ctx, cfg = DANCE_MECH) {
  if (!cfg.on) return null; const { F, NB, BONES, fps } = ctx;
  let w = new Float32Array(F); for (let f = 0; f < F; f++) w[f] = ctx.danceAt(f) ? 1 : 0;
  { const r = Math.ceil(cfg.ramp * 2.5), g = []; for (let i = -r; i <= r; i++) g.push(Math.exp(-0.5 * (i / cfg.ramp) ** 2)); const o = new Float32Array(F); for (let f = 0; f < F; f++) { let s = 0, m = 0; for (let j = -r; j <= r; j++) { const k = min(F - 1, max(0, f + j)); s += w[k] * g[j + r]; m += g[j + r]; } o[f] = s / m; } w = o.map((x) => (x > 0.98 ? 1 : x)); }
  for (const [name, rule] of Object.entries(cfg.bones)) { const b = BONES.indexOf(name); const ax = ctx.axes[name]; if (b < 0 || !ax) continue;
    for (let f = 0; f < F; f++) { if (w[f] < 1e-3) continue; const o = (f * NB + b) * 4; const q = [T.q[o], T.q[o + 1], T.q[o + 2], T.q[o + 3]]; const qf = fixQuat(qnorm(q), ax, rule);
      const s = (q[0] * qf[0] + q[1] * qf[1] + q[2] * qf[2] + q[3] * qf[3]) < 0 ? -1 : 1; const x = [0, 1, 2, 3].map((c) => q[c] + (qf[c] * s - q[c]) * w[f]); const h = hypot(...x) || 1; for (let c = 0; c < 4; c++) T.q[o + c] = x[c] / h; } }
  if (cfg.weightShift) { // weight transfer: the pelvis moves a little toward the loaded foot (contact weights from the clip), smoothed
    const raw = new Float32Array(F); for (let f = 0; f < F; f++) raw[f] = (T.con[f * 2] - T.con[f * 2 + 1]) * 0.5; // + = left foot loaded
    const r = 6, g = []; for (let i = -r; i <= r; i++) g.push(Math.exp(-0.5 * (i / 3) ** 2));
    for (let f = 0; f < F; f++) { if (w[f] < 1e-3) continue; let s = 0, m = 0; for (let j = -r; j <= r; j++) { const k = min(F - 1, max(0, f + j)); s += raw[k] * g[j + r]; m += g[j + r]; } T.hips[f * 3] += cfg.weightShift * ctx.latSign * (s / m) * w[f]; }
  }
  return w;
}
