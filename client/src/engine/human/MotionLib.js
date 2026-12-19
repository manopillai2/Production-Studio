// Human Motion System: the clip library (tools/motion/library/, owner A) and a synthetic stand-in in the same format.
// Browser: clips are fetched from `base` (default /media/motion-library/: a mirror of tools/motion/library, see docs/animation/USAGE.md).
// Node checks pass `readJSON(relPath)`. If the library is missing or incomplete, `synthetic(restQ)` fills the gaps so a stage always poses.
import { Quaternion, Euler } from 'three';
import { Clip, BONES, NB } from './Clip.js';
import { PI, sin, cos, max, min, clamp } from './util.js';

export class MotionLib {
  constructor(clips = [], info = {}) { this.clips = new Map(clips.map((c) => [c.id, c])); this.info = info; this.source = info.source || 'library'; }

  /** load library.json and its clips. opts: { readJSON(rel) -> Promise<object> } or { base: url }; only: optional list of ids or a filter(meta) */
  static async load(opts = {}) {
    const base = opts.base ?? '/media/motion-library/';
    const read = opts.readJSON || (async (rel) => { const r = await fetch(base + rel); if (!r.ok) throw new Error(`${rel}: ${r.status}`); return r.json(); });
    const index = await read('library.json');
    const want = index.clips.filter((c) => (Array.isArray(opts.only) ? opts.only.includes(c.id) : typeof opts.only === 'function' ? opts.only(c.meta || c) : true));
    const clips = []; for (const c of want) { try { clips.push(new Clip(await read(c.file || `clips/${c.id}.json`))); } catch (e) { /* a missing clip is skipped; the synthetic fills in */ } }
    return new MotionLib(clips, { source: 'library', version: index.version, credit: index.credit || index.license || null });
  }

  get(id) { return this.clips.get(id) || null; }
  all() { return [...this.clips.values()]; }
  /** best clip for a query: category, tags (all must match), speed band, loop, age; ties broken by the closest speed */
  find({ category, tags = [], band, loop, age, speed } = {}) {
    let best = null, score = -1;
    for (const c of this.clips.values()) {
      const m = c.meta || {};
      if (category && m.category !== category) continue;
      if (loop !== undefined && !!m.loop !== loop) continue;
      if (tags.some((t) => !(m.tags || []).includes(t))) continue;
      let s = 1; if (band && m.intendedSpeedBand === band) s += 2; if (age && (m.age === age || m.age === 'any')) s += 1;
      if (speed && m.speed) s += 1 / (1 + Math.abs(m.speed - speed));
      if (s > score) { score = s; best = c; }
    }
    return best;
  }
  /** merge: clips of `other` fill ids/categories this library lacks */
  fill(other) { for (const c of other.all()) if (!this.clips.has(c.id)) this.clips.set(c.id, c); return this; }

  /** synthetic clips in the exact library format, generated for a rig (restQ = world bind quaternions in the holder frame) */
  static synthetic(restQ) { return new MotionLib(SYNTH.map((f) => new Clip(f(restQ))), { source: 'synthetic' }); }
  static syntheticJSON(restQ) { return SYNTH.map((f) => f(restQ)); }
}

// ------------------------------------------------------------------ synthetic clips (test fixtures and the fallback)
const FPS = 30;
/** delta (bone-local) for a rotation given in the character frame [pitch down+, yaw left+, roll] with the parent at bind */
function deltaFor(restQ, name, x, y, z) {
  const B = restQ[name]; if (!B) return [0, 0, 0, 1];
  const R = new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'));
  const d = B.clone().invert().multiply(R).multiply(B); return [d.x, d.y, d.z, d.w];
}
function build(id, frames, meta, frameFn, restQ) {
  const q = new Array(frames * NB * 4).fill(0); const hips = [], root = [], contacts = [];
  for (let f = 0; f < frames; f++) {
    const r = frameFn(f, frames); // { rot: {bone: [x,y,z]}, hips, root, contacts }
    for (let b = 0; b < NB; b++) { const e = r.rot[BONES[b]]; const d = e ? deltaFor(restQ, BONES[b], ...e) : [0, 0, 0, 1]; q.splice((f * NB + b) * 4, 4, ...d); }
    hips.push(r.hips); root.push(r.root); contacts.push(r.contacts);
  }
  const duration = (frames - 1) / FPS; const disp = root[frames - 1];
  const fcf = (k) => { const out = []; let a = -1; contacts.forEach((c, f) => { if (c[k] >= 0.5 && a < 0) a = f; if (c[k] < 0.5 && a >= 0) { out.push([a, f - 1]); a = -1; } }); if (a >= 0) out.push([a, frames - 1]); return out; };
  return { id, fps: FPS, frames, duration, bones: BONES, q, hips, root, contacts,
    meta: { source: 'synthetic (Human Motion System fixture)', license: 'own', category: 'locomotion', tags: [], loop: false, age: 'any', rootDisplacement: disp, footContactFrames: { lf: fcf(0), rf: fcf(1) }, handContactFrames: null, entryPose: 'stand', exitPose: 'stand', emotion: 'neutral', targets: [], loopDuplicate: true, ...meta, speed: duration > 0 ? Math.hypot(disp[0], disp[1]) / duration : 0 } };
}
const walkFrame = (stride, amp) => (f, n) => {
  const ph = f / (n - 1); const c = cos(2 * PI * ph), s = sin(2 * PI * ph);
  const swing = 0.32 * amp; const armL = -swing * c, armR = swing * c; // left arm back at left heel strike (phase 0)
  const tw = 0.07 * amp * c; // thorax counter-twist (relative to the pelvis)
  const con = (p0) => { const u = ((ph - p0) % 1 + 1) % 1; return u < 0.06 ? 0.5 : u < 0.54 ? 1 : u < 0.6 ? 0.5 : 0; };
  return {
    rot: {
      Hips: [0, -tw * 1.2, 0.04 * amp * s], Spine: [0.02, tw * 0.35, -0.01 * s], Spine1: [0.01, tw * 0.35, 0], Spine2: [0.01, tw * 0.4, 0], Neck: [0, -tw * 0.6, 0], Head: [0.01 * sin(4 * PI * ph), -tw * 0.3, 0],
      LeftArm: [-armL, 0, 0.12], RightArm: [-armR, 0, -0.12], LeftForeArm: [-(0.3 + 0.25 * max(0, armL / 0.32)), 0, 0], RightForeArm: [-(0.3 + 0.25 * max(0, armR / 0.32)), 0, 0],
      LeftShoulder: [0, 0.03 * armL, 0], RightShoulder: [0, -0.03 * armR, 0],
      LeftUpLeg: [-0.35 * amp * c, 0, 0], RightUpLeg: [0.35 * amp * c, 0, 0], LeftLeg: [0.5 * max(0, s) * amp, 0, 0], RightLeg: [0.5 * max(0, -s) * amp, 0, 0],
    },
    hips: [0.03 * s * amp, -0.012 * cos(4 * PI * ph) * amp, 0], root: [0, stride * 2 * ph, 0], contacts: [con(0), con(0.5)],
  };
};
const SYNTH = [
  (R) => build('synth_walk_normal', 34, { category: 'locomotion', tags: ['walk', 'cycle'], loop: true, intendedSpeedBand: 'normal', strideLen: 0.6, cadence: 1.8 }, walkFrame(0.6, 1), R),
  (R) => build('synth_walk_slow', 40, { category: 'locomotion', tags: ['walk', 'cycle'], loop: true, intendedSpeedBand: 'slow', strideLen: 0.48, cadence: 1.5 }, walkFrame(0.48, 0.7), R),
  (R) => build('synth_idle', 121, { category: 'idle', tags: ['idle', 'stand'], loop: true, intendedSpeedBand: 'slow' }, (f, n) => { const ph = f / (n - 1); const a = sin(2 * PI * ph), b = sin(4 * PI * ph + 1); return { rot: { Spine: [0.004 * b, 0.01 * a, 0.006 * a], Spine2: [0.004 * a, 0.006 * b, 0], Neck: [0.006 * b, -0.008 * a, 0], LeftShoulder: [0, 0, 0.01 * b], RightShoulder: [0, 0, -0.01 * b] }, hips: [0.004 * a, 0, 0], root: [0, 0, 0], contacts: [1, 1] }; }, R),
  (R) => build('synth_start', 31, { category: 'locomotion', tags: ['start'], intendedSpeedBand: 'normal' }, (f, n) => { const u = f / (n - 1); return { rot: { Spine: [0.05 * sin(PI * u), 0, 0] }, hips: [0.02 * sin(PI * u), 0, 0], root: [0, 0.5 * u * u, 0], contacts: [u < 0.3 ? 1 : u < 0.7 ? 0 : 1, 1] }; }, R),
  (R) => build('synth_stop', 31, { category: 'locomotion', tags: ['stop'], intendedSpeedBand: 'normal' }, (f, n) => { const u = f / (n - 1); return { rot: { Spine: [-0.03 * sin(PI * u), 0, 0] }, hips: [0, -0.01 * sin(PI * u), 0], root: [0, 0.5 * (1 - (1 - u) ** 2), 0], contacts: [1, u < 0.4 ? 1 : u < 0.8 ? 0 : 1] }; }, R),
  (R) => build('synth_turn90_left', 37, { category: 'locomotion', tags: ['turn', 'pivot', 'left'], intendedSpeedBand: 'slow' }, (f, n) => { const u = f / (n - 1); const e = u * u * (3 - 2 * u); return { rot: { Spine2: [0, 0.15 * sin(PI * u), 0], Neck: [0, 0.2 * sin(PI * clamp(u * 1.4)), 0] }, hips: [0, 0, 0], root: [0, 0, 90 * e], contacts: [u > 0.15 && u < 0.45 ? 0 : 1, u > 0.5 && u < 0.8 ? 0 : 1] }; }, R),
];
export { min };
