// Human Motion System: one baked mocap clip (format: docs/animation/ARCHITECTURE.md "Clip format", tools/motion/FORMAT.md).
// q = per frame, per bone, the DELTA from the bind pose in the bone's own local frame: bone.quaternion = bind * delta.
// Sampling is a pure function of (clip time | gait phase); blending is quaternion nlerp/slerp with hemisphere fixing.
import { Quaternion } from 'three';
import { clamp, floor, min, max } from './util.js';

export const BONES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand',
  'RightHand', 'LeftHandIndex1', 'RightHandIndex1', 'LeftHandThumb1', 'RightHandThumb1', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'];
export const NB = BONES.length;
const MIRROR = BONES.map((b) => BONES.indexOf(b.startsWith('Left') ? 'Right' + b.slice(4) : b.startsWith('Right') ? 'Left' + b.slice(5) : b));

/** a sampled pose: q (NB*4), hips [dx,dy,dz] (leg units), root [x,z,yawDeg] (leg units), contacts [lf, rf] */
export const newPose = () => ({ q: new Float32Array(NB * 4), hips: [0, 0, 0], root: [0, 0, 0], contacts: [1, 1] });
export function identityPose(p = newPose()) { p.q.fill(0); for (let b = 0; b < NB; b++) p.q[b * 4 + 3] = 1; p.hips.fill(0); p.root.fill(0); p.contacts[0] = p.contacts[1] = 1; return p; }

function nlerp4(out, o, a, ao, b, bo, k) {
  let d = a[ao] * b[bo] + a[ao + 1] * b[bo + 1] + a[ao + 2] * b[bo + 2] + a[ao + 3] * b[bo + 3]; const s = d < 0 ? -1 : 1;
  let x = a[ao] + (b[bo] * s - a[ao]) * k, y = a[ao + 1] + (b[bo + 1] * s - a[ao + 1]) * k, z = a[ao + 2] + (b[bo + 2] * s - a[ao + 2]) * k, w = a[ao + 3] + (b[bo + 3] * s - a[ao + 3]) * k;
  d = Math.hypot(x, y, z, w) || 1; out[o] = x / d; out[o + 1] = y / d; out[o + 2] = z / d; out[o + 3] = w / d;
}

export class Clip {
  constructor(json) {
    this.id = json.id; this.fps = json.fps || 30; this.frames = json.frames; this.duration = json.duration ?? (json.frames - 1) / this.fps;
    this.meta = json.meta || {}; this.loop = !!this.meta.loop; this.dup = !!this.meta.loopDuplicate; // loop clips: the last frame repeats the first only when meta.loopDuplicate
    const order = (json.bones || BONES).map((b) => BONES.indexOf(b)); // remap to the fixed order if a file lists bones differently
    this.q = new Float32Array(this.frames * NB * 4);
    for (let f = 0; f < this.frames; f++) for (let b = 0; b < NB; b++) { const o = (f * NB + b) * 4; this.q[o + 3] = 1; }
    for (let f = 0; f < this.frames; f++) order.forEach((B, b) => { if (B < 0) return; const s = (f * order.length + b) * 4, o = (f * NB + B) * 4; for (let k = 0; k < 4; k++) this.q[o + k] = json.q[s + k]; });
    this.hips = (json.hips || []).map((h) => Float32Array.from(h)); this.root = (json.root || []).map((r) => Float32Array.from(r));
    this.contacts = json.contacts || Array.from({ length: this.frames }, () => [1, 1]);
    this.cycle = this.findCycle();
    this.mean = this.meanPose();
  }

  /** a gait cycle = left heel strike to the next left heel strike (contacts lf rising through 0.5); else the whole clip */
  findCycle() {
    const c = this.contacts; const s = [];
    for (let f = 0; f < this.frames; f++) { const prev = f > 0 ? c[f - 1][0] : this.loop ? c[(this.dup ? this.frames - 2 : this.frames - 1)][0] : 1; if (prev < 0.5 && c[f][0] >= 0.5) s.push(f); }
    if (this.loop && s.length) { const L = this.loopLen(); return s.length >= 2 ? { a: s[0], b: s[1] } : { a: s[0] % L, b: s[0] % L + L }; }
    if (s.length >= 2) return { a: s[0], b: s[1] };
    return { a: 0, b: this.frames - 1 };
  }
  meanPose() {
    const m = new Float32Array(NB * 4); const { a, b } = this.cycle; const n = max(1, b - a);
    for (let b0 = 0; b0 < NB; b0++) { let x = 0, y = 0, z = 0, w = 0; const L = this.loop ? this.loopLen() : this.frames; const r = this.q.subarray(((a % L) * NB + b0) * 4); for (let f = a; f < b; f++) { const o = ((f % L) * NB + b0) * 4; const d = this.q[o] * r[0] + this.q[o + 1] * r[1] + this.q[o + 2] * r[2] + this.q[o + 3] * r[3] < 0 ? -1 : 1; x += this.q[o] * d; y += this.q[o + 1] * d; z += this.q[o + 2] * d; w += this.q[o + 3] * d; } const l = Math.hypot(x, y, z, w) || 1; m.set([x / l, y / l, z / l, w / l], b0 * 4); void n; }
    return m;
  }

  /** frame position (float) for clip time t */
  frameAt(t) {
    const x = t * this.fps; const last = this.frames - 1;
    if (this.loop) { const L = this.loopLen(); return ((x % L) + L) % L; }
    return clamp(x, 0, last);
  }
  loopLen() { return max(1, this.dup ? this.frames - 1 : this.frames); }
  /** frame position for a gait phase 0..1 (0 = left heel strike) */
  frameAtPhase(ph) { const { a, b } = this.cycle; const u = ((ph % 1) + 1) % 1; return a + (b - a) * u; }

  /** sample at a float frame into `out` (a pose); amp scales the oscillation about the cycle mean (0 = mean pose, 1 = as captured) */
  sampleFrame(fx, out = newPose(), amp = 1) {
    const L = this.loop ? this.loopLen() : this.frames - 1; let f0 = floor(fx); const k = fx - f0;
    const idx = (f) => (this.loop ? ((f % L) + L) % L : clamp(f, 0, this.frames - 1));
    const i = idx(f0), j = idx(f0 + 1);
    for (let b = 0; b < NB; b++) nlerp4(out.q, b * 4, this.q, (i * NB + b) * 4, this.q, (j * NB + b) * 4, k);
    if (amp !== 1) for (let b = 0; b < NB; b++) nlerp4(out.q, b * 4, this.mean, b * 4, out.q, b * 4, amp);
    const H = (a, r) => { for (let c = 0; c < r.length; c++) r[c] = a[i] && a[j] ? a[i][c] + (a[j][c] - a[i][c]) * k : 0; };
    H(this.hips, out.hips); H(this.root, out.root);
    for (let c = 0; c < 2; c++) out.contacts[c] = this.contacts[i][c] + (this.contacts[j][c] - this.contacts[i][c]) * k;
    return out;
  }
  sample(t, out, amp) { return this.sampleFrame(this.frameAt(t), out, amp); }
  /** a one-shot clip played forth and back (idle texture from a non-looping capture: no seam) */
  samplePingPong(t, out, amp) { if (this.loop) return this.sample(t, out, amp); const L = max(1, this.frames - 1); let x = ((t * this.fps) % (2 * L) + 2 * L) % (2 * L); if (x > L) x = 2 * L - x; return this.sampleFrame(x, out, amp); }
  samplePhase(ph, out, amp) { return this.sampleFrame(this.frameAtPhase(ph), out, amp); }

  /** a left/right mirrored copy (bones swapped, local deltas reflected about the sagittal plane: x,-y,-z,w for this rig's symmetric bind frames) */
  mirror() {
    const c = Object.create(Clip.prototype); Object.assign(c, this); c.id = this.id + ':mirror'; c.q = new Float32Array(this.q.length);
    for (let f = 0; f < this.frames; f++) for (let b = 0; b < NB; b++) { const s = (f * NB + b) * 4, o = (f * NB + MIRROR[b]) * 4; c.q[o] = this.q[s]; c.q[o + 1] = -this.q[s + 1]; c.q[o + 2] = -this.q[s + 2]; c.q[o + 3] = this.q[s + 3]; }
    c.hips = this.hips.map((h) => Float32Array.from([-h[0], h[1], h[2]])); c.root = this.root.map((r) => Float32Array.from([-r[0], r[1], -r[2]]));
    c.contacts = this.contacts.map(([l, r]) => [r, l]); c.dup = this.dup; c.cycle = c.findCycle(); c.mean = c.meanPose();
    return c;
  }
}

/** blend poses: out = normalised weighted sum (hemisphere-fixed against the first); weights need not sum to 1 */
export function blendPoses(list, out = newPose()) {
  const tot = list.reduce((s, x) => s + max(0, x.w), 0); if (tot <= 1e-6) return identityPose(out);
  out.q.fill(0); out.hips.fill(0); out.root.fill(0); out.contacts[0] = out.contacts[1] = 0;
  const ref = list.find((x) => x.w > 0).pose.q;
  for (const { pose, w } of list) {
    if (w <= 0) continue; const k = w / tot;
    for (let b = 0; b < NB; b++) { const o = b * 4; const d = pose.q[o] * ref[o] + pose.q[o + 1] * ref[o + 1] + pose.q[o + 2] * ref[o + 2] + pose.q[o + 3] * ref[o + 3] < 0 ? -k : k; for (let c = 0; c < 4; c++) out.q[o + c] += pose.q[o + c] * d; }
    for (let c = 0; c < 3; c++) { out.hips[c] += pose.hips[c] * k; out.root[c] += pose.root[c] * k; }
    out.contacts[0] += pose.contacts[0] * k; out.contacts[1] += pose.contacts[1] * k;
  }
  for (let b = 0; b < NB; b++) { const o = b * 4; const l = Math.hypot(out.q[o], out.q[o + 1], out.q[o + 2], out.q[o + 3]) || 1; for (let c = 0; c < 4; c++) out.q[o + c] /= l; }
  return out;
}

const _q = new Quaternion(); const _id = new Quaternion();
/** apply a pose to an Actor that was just reset to its bind pose: bone.quaternion = bind * slerp(1, delta, mask[bone]) */
export function applyPose(A, pose, mask) {
  for (const [name, w] of Object.entries(mask)) {
    const b = BONES.indexOf(name); const bone = A.b[name]; if (b < 0 || !bone || w <= 0) continue;
    const o = b * 4; _q.set(pose.q[o], pose.q[o + 1], pose.q[o + 2], pose.q[o + 3]); if (w < 1) _q.slerp(_id.identity(), 1 - min(1, w));
    bone.quaternion.multiply(_q);
  }
  A.holder.updateMatrixWorld(true);
}
/** the masks the natural stage uses: the upper body takes texture from the clip; feet, legs and pelvis come from the planner and balance */
export const MASK = {
  upper: { Spine: 1, Spine1: 1, Spine2: 1, Neck: 0.6, Head: 0.35, LeftShoulder: 1, RightShoulder: 1 },
  arms: { LeftArm: 1, RightArm: 1, LeftForeArm: 1, RightForeArm: 1, LeftHand: 0.6, RightHand: 0.6 },
};
