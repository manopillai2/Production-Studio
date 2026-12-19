// Episode 60 "Ringa Ringa Little Roses" on the Motion Lab baseline (CLAUDE.md rule 13, BUILD-CONTRACT AMENDMENT 1).
// Opt-in: shot setting { rose60: true, rose60Move: 'lab' } (SceneEngine.js). Rose60Stage (Rose60.js) stays the non-lab body.
//
// Generalised from HumanLab.js (2 actors -> nico, pip, teo, ama, granny, bea). The body is the retargeted library mocap played AS
// CAPTURED on all 26 core bones (pelvis twist, spine counter-rotation, clavicles, arm swing, elbow bend, head bob). Layered on top:
//   - root: the film's own path (Rose60Dance routes, ring rotation, spins, bench slide; the same pure functions as Rose60Stage). Walk
//     clips are driven by DISTANCE TRAVELLED (clip time = distance / clip stride, whole cycles per walk, so feet never skate and the
//     walk ends on a heel strike); the clip's own root motion is not used for travel (it is in leg units: stride scales with each
//     actor's pelvis height, the "height ratio" method: Pip's stride = clip stride x her pelvis height / the clip's unit leg)
//   - foot lock per stance (HumanLab method): ankle held at one world point per flat stance, blended between stances
//   - procedural feet ONLY where no clip exists: standing turns and spins (planted-foot pivots) and the ring side-step (tiptoe)
//   - armOut: a few degrees of upper-arm abduction so arms swing past the pinafore/dress instead of through it
//   - additive hand layer (opt-in, never damps the clip): where a gesture or a joined-hand contact is active the clip hand is moved
//     toward the gesture/contact target by its weight; with weight 0 the clip arm is untouched
//   - overlays (masked clip layers): wave, laugh, happy_bounce upper body
//   - look/face: Rose60Face (mouths only on heard words), the head follows the gaze table with weights (pure function of t)
// Everything with memory is baked at create(); pose(t, camera) reads tables and pure functions only.
import * as THREE from 'three';
import { Rose60Stage, R60 } from './Rose60.js';
import { MotionLib } from './human/MotionLib.js';
import { NB, BONES, newPose, blendPoses, applyPose } from './human/Clip.js';
import { gripAll, twistShare } from './human/HumanBody.js';
import { clamp, lerp, mj, gauss } from './human/util.js';
import { relaxPerson, RELAXED } from './human/MotionTuning.js';
import { softenDance, axesOf, DANCE_MECH } from './human/DanceMechanics.js';
import { clearTarget, grip as curl, reachPalm, palmAt } from './Rose60Hands.js';
import { palmLevel } from './Nick12Hands.js';
import { clearHand, roomForHeads, insideBody } from './Xmas57Space.js';
import * as DZ from './Rose60Dance.js';
import { pairContacts, shyContacts } from './Rose60Props.js';
import { slimThighs } from './human/LegSlim.js';
import { fitBody, shapeFrames, keepOut, swing, sphereIn, legNeed, legApply, headsApart } from './Rose60Body.js';

const { NAMES, KIDS, ADULTS, END, BEAT, BEAT0, BENCH } = DZ;
const { PI, sin, cos, min, max, abs, atan2, hypot, floor, ceil, sqrt, round } = Math;
const FPS = 30;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const FULL = Object.fromEntries(BONES.map((b) => [b, 1]));
const MASKS = {
  upper: { Spine: 0.6, Spine1: 1, Spine2: 1, Neck: 1, Head: 1, LeftShoulder: 1, RightShoulder: 1, LeftArm: 1, RightArm: 1, LeftForeArm: 1, RightForeArm: 1, LeftHand: 1, RightHand: 1 },
  arms: { LeftShoulder: 1, RightShoulder: 1, LeftArm: 1, RightArm: 1, LeftForeArm: 1, RightForeArm: 1, LeftHand: 1, RightHand: 1 },
  armR: { RightShoulder: 1, RightArm: 1, RightForeArm: 1, RightHand: 1 },
  armL: { LeftShoulder: 1, LeftArm: 1, LeftForeArm: 1, LeftHand: 1 },
};
function nl(out, o, a, ao, b, bo, k) {
  let d = a[ao] * b[bo] + a[ao + 1] * b[bo + 1] + a[ao + 2] * b[bo + 2] + a[ao + 3] * b[bo + 3]; const s = d < 0 ? -1 : 1;
  let x = a[ao] + (b[bo] * s - a[ao]) * k, y = a[ao + 1] + (b[bo + 1] * s - a[ao + 1]) * k, z = a[ao + 2] + (b[bo + 2] * s - a[ao + 2]) * k, w = a[ao + 3] + (b[bo + 3] * s - a[ao + 3]) * k;
  d = Math.hypot(x, y, z, w) || 1; out[o] = x / d; out[o + 1] = y / d; out[o + 2] = z / d; out[o + 3] = w / d;
}
const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
/** relaxed motion (human/MotionTuning.js, shared + opt-in). Per-class multipliers live there; this is the ep 60 override: per-child variation and clip-level rates. */
export const TUNE = { ...RELAXED, on: true, idleRate: 0.8, laughRate: 0.8, idleOff: { nico: 0.7, pip: 1.9, teo: 3.1, ama: 0.2, granny: 0.9, bea: 1.4 }, idleVar: { nico: 0.96, pip: 1.04, teo: 1.06, ama: 1.0, granny: 0.97, bea: 0.98 } };
TUNE.who = { nico: 0.95, pip: 1.04, teo: 1.06, ama: 1.0, granny: 0.97, bea: 0.98 }; TUNE.restEvery = { nico: 8.9, pip: 7.7, teo: 6.8, ama: 8.3, granny: 9.7, bea: 9.1 }; TUNE.phase = { nico: 1.6, pip: 4.4, teo: 7.1, ama: 0.5, granny: 2.1, bea: 3.2 };

// ------------------------------------------------------------------ the clip table: which library clip plays which action, and why
/** per person: the walk clip, the idle clip and why (rule 13: lively clips with real swing, no walk_slow) */
export const CLIPS = {
  nico: { walk: 'walk_shy', idle: 'idle_stand_a', why: 'Nico is the shy newcomer: walk_shy (1.76 legs / 2.7 s, bent head and held arms), then a quiet idle' },
  pip: { walk: 'walk_childish', idle: 'idle_hands_on_hips', why: 'Pip is the bold leader: walk_childish (bouncy, real arm swing), idle_hands_on_hips (her pinafore pocket habit)' },
  teo: { walk: 'walk_childish', idle: 'idle_stand_b', why: 'Teo the small bouncy one: walk_childish; idle_stand_b (7.4 s, the liveliest quiet idle)' },
  ama: { walk: 'walk_happy', idle: 'idle_stand_a', why: 'Ama the gentle dancer: walk_happy (light quick walk, 3.2 legs / 2.2 s)', mirrorIdle: true },
  granny: { walk: null, idle: 'sit_chair_idle_b', why: 'Granny sits the whole film: sit_chair_idle_b (2.2 s, ping-pong for texture)' },
  bea: { walk: 'walk_relaxed', idle: 'talk_listen_idle', why: 'Bea is the warm parent: walk_relaxed in, talk_listen_idle while she listens (hand and head motion), sit_chair_down / sit_chair_idle on the bench' },
};
/** every other action (clip, rate, why). `swap`: the clip the MOTION builder is adding; until then the nearest library clip */
export const ACTIONS = {
  crouchLook: { clip: 'r60_squat_rise', why: 'a real squat down and rise on the spot (kid sees Teo at 20.3-22; MOTION builder clip)' },
  groundTouch: { clip: 'kneel_inspect_ground', why: 'crouch and touch the ground with both hands, then rise (48.9-51.4): the clip as captured puts the hands on the grass (r60_squat_rise only squats)' },
  wiggle: { clip: 'r60_wiggle_bottom', why: 'giggle-wiggle (48.0-49.2): knees bent, hips shaking, played at 2x to fit the line' },
  groundSitDown: { clip: 'r60_sit_down_wide', why: 'the plop onto the grass (104.1), 1.4x' },
  groundSit: { clip: 'r60_sit_floor_wide', why: 'sitting on the grass (ping-pong texture)' },
  groundRise: { clip: 'r60_get_up_wide', why: 'full get-up from sitting on the floor through a deep squat (flagged by the builder: LeftFoot dorsiflexion 85.9 deg; foot lock holds the stance)' },
  chairDown: { clip: 'sit_chair_down', why: 'Bea sits on the bench (36)' },
  chairIdle: { clip: 'sit_chair_idle', why: 'seated on the bench' },
  jump: { clip: 'r60_jump_land', why: 'the "you!" jump (86.4): crouch, take-off, bent-knee landing; the take-off is timed 0.15 s before the word' },
  dance: { clip: 'happy_bounce', why: 'the joy bounce of the sung dance bars (55-57, 87-90)' },
  ringStep: { clip: 'happy_bounce', mask: 'upper', swap: 'tiptoe side-step (MOTION builder)', why: 'ring side-step: upper body from happy_bounce, legs are procedural planted-foot steps (no side-step clip yet)' },
  spin: { clip: 'r60_twirl_wide_R', why: 'a full twirl with stepped feet; the clip phase follows the film heading (progress of the spin), so the feet turn exactly with the body' },
  wave: { clip: 'wave_big', why: 'the finale wave (124.3-127.7), Teo 88.0-89.4: masked to the waving arm' },
  laugh: { clip: 'laugh', mask: 'upper', why: 'laughing spans' },
  clap: { clip: 'r60_clap_beat', why: 'small claps: the clip as an arm overlay (loop, 2.0 s at 123 bpm); the big "one"/"two" claps: additive hand IK on the beat words' },
};

export class Rose60Lab extends Rose60Stage {
  /** opts: { lib, libBase, readJSON, only } */
  static async create(opts = {}) {
    const s = await Rose60Stage.create();
    Object.setPrototypeOf(s, Rose60Lab.prototype);
    s.lab = true;
    s.lib = opts.lib || await MotionLib.load({ base: opts.libBase, readJSON: opts.readJSON }); s._mir = new Map();
    s.clapSpans = Object.fromEntries(NAMES.map((n) => [n, s.HANDS[n].filter((e) => e.k === 'clap' && e.b > e.a).map((e) => [e.a, e.b])]));
    for (const n of ['pip', 'ama', 'nico']) s.HANDS[n].push({ a: 20.45, b: 21.75, k: 'kneeHold', w: 'B', p: {} });
    // the wave is the clip's job here; every other gesture stays on the hand layer
    for (const n of NAMES) s.HANDS[n] = s.HANDS[n].filter((e) => e.k !== 'wave').flatMap((e) => (e.k === 'clap' && e.p?.times ? e.p.times.map((tt, i) => (e.p.big[i] ? { ...e, a: tt - 0.6, b: tt + 0.5, p: { times: [tt], big: [1] } } : null)).filter(Boolean) : [e]));
    if (THIGH_SLIM < 1) for (const n of NAMES) if (n !== 'granny') slimThighs(s.actors[n], THIGH_SLIM, 0.85, [SHIN_SLIM, 0.9, FOOT_SLIM]);
    for (const n of NAMES) s.actors[n].shapes = fitBody(s.actors[n]); // keep-out shapes from the real meshes (rest pose), before anything poses them
    const tb = Date.now(); s.bake(); s.bakeMs = Date.now() - tb;
    return s;
  }
  clip(id, mirror) {
    const c = this.lib.get(id); if (!c) throw new Error(`rose60 lab: clip ${id} is not in the library`);
    if (!mirror) return c; const k = `${id}:m`; if (!this._mir.has(k)) { const m = c.mirror(); m.mirrored = true; this._mir.set(k, m); } return this._mir.get(k);
  }

  // ---------------------------------------------------------------- the plan: per person a list of exclusive intervals -> clips
  /** [{t0, t1, kind, clip, mirror, rate, at, pp, rev, walk}] sorted; gaps are filled with the idle */
  plan(n) {
    const C = CLIPS[n]; const L = this.actors[n].restPos.Hips.y; const ev = [];
    const add = (e) => ev.push({ mirror: false, rate: 1, at: 0, ...e });
    const seatSpans = DZ.SEAT[n] || [];
    for (const [a, b, top, din, dout] of seatSpans) {
      if (top > 0) { // bench: Granny is seated from the start (idle), Bea sits at a (sit_chair_down) and stays
        if (n === 'granny') continue;
        const c = this.clip(ACTIONS.chairDown.clip); add({ t0: a, t1: a + din, kind: 'seat', clip: ACTIONS.chairDown.clip, rate: c.duration / din, prio: 6 });
        add({ t0: a + din, t1: min(b, END + 1), kind: 'seatidle', clip: ACTIONS.chairIdle.clip, pp: true, prio: 5 });
      } else { // grass
        const c = this.clip(ACTIONS.groundSitDown.clip); add({ t0: a - 0.6, t1: a + din, kind: 'seat', clip: ACTIONS.groundSitDown.clip, rate: c.duration / (din + 0.6), prio: 6 });
        add({ t0: a + din, t1: b - 1.0, kind: 'seatidle', clip: ACTIONS.groundSit.clip, pp: true, prio: 5 });
        const cr = this.clip(ACTIONS.groundRise.clip); add({ t0: b - 1.0, t1: b + dout, kind: 'rise', clip: ACTIONS.groundRise.clip, rate: cr.duration / (dout + 1.0), prio: 6 });
      }
    }
    for (const [a, b, , , ] of (DZ.CROUCH[n] || [])) {
      const id = b - a > 2.2 ? ACTIONS.groundTouch.clip : ACTIONS.crouchLook.clip; const c = this.clip(id);
      if (n === 'bea') continue; add({ t0: a, t1: b, kind: 'crouch', clip: id, rate: c.duration / (b - a), prio: 5 });
    }
    if (KIDS.includes(n)) {
      for (const [t0, hgt] of DZ.JUMPS[n] || []) { const c = this.clip(ACTIONS.jump.clip); const pk = this.airPeak(c); const peak = t0 + 0.1; add({ t0: peak - pk, t1: peak - pk + c.duration + 0.2, kind: 'jump', clip: ACTIONS.jump.clip, at: 0, rate: 1, prio: 6, jump: { peak, hgt } }); }
      for (const [a, b] of (this.HANDS[n] || []).filter((e) => e.k === 'wiggle').map((e) => [e.a, e.b])) add({ t0: a - 0.25, t1: a - 0.25 + 1.2, kind: 'wiggle', clip: ACTIONS.wiggle.clip, rate: 2.0, prio: 4 });
      for (const [a, b, k] of DZ.DANCE) if (k >= 0.25 && a > 54) add({ t0: a, t1: b, kind: 'dance', clip: ACTIONS.dance.clip, at: 1.0, rate: 1.1, prio: 3 });
      for (const [a, b] of DZ.RING_STEPS) add({ t0: a, t1: b, kind: 'ring', clip: ACTIONS.ringStep.clip, at: 1.5, rate: 1.0, prio: 5 });
      const sp = DZ.SPIN[n]; if (sp) add({ t0: sp - 0.3, t1: sp + DZ.SPIN_LEN + 0.6, kind: 'spin', clip: ACTIONS.spin.clip, spin: true, prio: 6 });
    }
    // walks: whole cycles per walk, clip time driven by distance (see class header)
    const R = DZ.routes()[n];
    if (C.walk) for (const [a, b] of R.walks) {
      const Jn = this.J[n]; const w = Jn.walks.find((x) => abs(x.a - a) < 1e-6); if (!w || w.len < 0.05) continue;
      const clip = this.clip(C.walk); const cyc = clip.loop ? clip.loopLen() / clip.fps : clip.duration; const stride = (clip.meta.rootDisplacement?.[1] || 1.5) * L; // metres per cycle
      const cycles = max(0.5, round(2 * w.len / stride) / 2);
      add({ t0: a - 0.15, t1: b + 0.15, kind: 'walk', clip: C.walk, walk: { w, cycles, cyc, a, b, len: w.len }, prio: 7 });
    }
    // Bea's lean toward Nico while he is shy (6.6-23.6): shelter_child as a ping-pong
    if (n === 'bea') add({ t0: 6.6, t1: 23.6, kind: 'shelter', clip: 'shelter_child', pp: true, prio: 2 });
    // standing: the idle (children alternate two idles on a long clock so a still child is never a statue)
    const idleId = C.idle; const mir = !!C.mirrorIdle;
    add({ t0: -1, t1: END + 2, kind: 'idle', clip: idleId, pp: true, mirror: mir, prio: 0, rate: TUNE.on ? TUNE.idleRate * (TUNE.idleVar[n] ?? 1) : 1, at: TUNE.on ? (TUNE.idleOff[n] ?? 0) : 0 });
    return ev;
  }
  /** which event owns time t: the highest priority interval (ties: the later start) */
  eventAt(ev, t) { let best = null; for (const e of ev) { if (t < e.t0 || t >= e.t1) continue; if (!best || e.prio > best.prio || (e.prio === best.prio && e.t0 > best.t0)) best = e; } return best; }
  /** masked overlays: [{t0, t1, clip, mask, mirror, w, ..}] */
  overlays(n) {
    const out = []; const W = this.HANDS; void W;
    for (const [a, b] of DZ.LAUGH_SPANS[n] || []) out.push({ t0: a, t1: b, clip: ACTIONS.laugh.clip, mask: 'upper', w: 0.8, ri: 0.4, ro: 0.5, at: 0.4, rate: TUNE.on ? TUNE.laughRate : 1 });
    for (const [a, b] of DZ.RING_STEPS) if (KIDS.includes(n)) out.push({ t0: a, t1: b, clip: ACTIONS.ringStep.clip, mask: 'upper', w: 0.9, ri: 0.5, ro: 0.5, at: 1.5, rate: 1 });
    for (const e of this.clapSpans?.[n] || []) out.push({ t0: e[0], t1: e[1], clip: ACTIONS.clap.clip, mask: 'arms', w: 0.9, ri: 0.3, ro: 0.3, at: 0, rate: 2.0 / (4 * BEAT) });
    const wv = (a, b, side, mir) => out.push({ t0: a, t1: b, clip: ACTIONS.wave.clip, mask: side, mirror: mir, w: 1, ri: 0.5, ro: 0.5, at: 0.3, rate: min(1.4, 5.1 / (b - a + 0.3)) });
    if (n === 'teo') wv(88.0, 89.4, 'armR', false);
    if (this.actors[n]) { wv(124.3, 127.7, 'armR', false); if (WAVE_BOTH) wv(124.3, 127.7, 'armL', true); } // one arm each: with both up, neighbours' raised arms met in the ring
    return out;
  }

  // ---------------------------------------------------------------- bake
  segU(sg, t) {
    if (sg.walk) { const { w, cycles, cyc, a, b } = sg.walk; const j = this.J[sg.n]; const s = clamp(t < a ? 0 : t > b ? w.len : (j.at(t).walk?.s ?? 0), 0, w.len); return (s / w.len) * cycles * cyc; }
    if (sg.spin) { const c = this.clip(sg.clip); const p = clamp(DZ.spinDeg(sg.n, t) / 360, 0, 1); return this.yawInv(c, p); }
    if (sg.rev) return sg.at - (t - sg.start) * sg.rate; return (sg.at || 0) + (t - sg.start) * (sg.rate || 1);
  }
  /** clip time at which the clip's own root yaw has covered the fraction p of its total (monotonic twirl) */
  yawInv(c, p) {
    const R = c.root; const tot = R[c.frames - 1][2] - R[0][2]; const want = R[0][2] + p * tot; let lo = 0, hi = c.frames - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if ((R[m][2] - want) * Math.sign(tot) < 0) lo = m; else hi = m; }
    const a = R[lo][2], b = R[hi][2]; const k = b === a ? 0 : (want - a) / (b - a); return (lo + clamp(k, 0, 1)) / c.fps;
  }
  /** time (s) of the highest pelvis in a one-shot clip (the airborne peak of a jump) */
  airPeak(c) { let best = 0, f0 = 0; for (let f = 0; f < c.frames; f++) if (c.hips[f][1] > best) { best = c.hips[f][1]; f0 = f; } return f0 / c.fps; }
  /** relaxed motion for one person (human/MotionTuning.js). Contact weight: hand-in-hand joins and contact gestures; gesture weight: other intentional hand acts. */
  tunePerson(n, T, ev) {
    if (!TUNE.on) return; const CONTACT_K = new Set(['clap', 'kneeHold', 'offer', 'wave']); const hs = this.HANDS[n] || [];
    const win = (list, pad0, pad1) => (t) => { let c = 0; for (const [a0, b0] of list) c = max(c, mj((t - (a0 - pad0)) / 0.3) * (1 - mj((t - (b0 + pad1)) / 0.3))); return c; };
    const conSpans = [...hs.filter((e) => CONTACT_K.has(e.k)).map((e) => [e.a, e.b]), ...DZ.JOINS.filter((j) => j[0] === n || j[1] === n).map((j) => [j[2] - 0.2, j[3] + 0.2])];
    const gesSpans = hs.filter((e) => !CONTACT_K.has(e.k)).map((e) => [e.a, e.b]);
    const con = win(conSpans, 0.3, 0.6), ges = win(gesSpans, 0.2, 0.4); const F = T.F; const kinds = new Array(F);
    for (let f = 0; f < F; f++) kinds[f] = this.eventAt(ev, f / FPS)?.kind ?? 'idle';
    const boneIndex = Object.fromEntries(BONES.map((b, i) => [b, i]));
    this.tuneInfo ??= {}; this.tuneInfo[n] = relaxPerson(T, { n, F, fps: FPS, NB, kindAt: (f) => kinds[f], contactAt: (f) => con(f / FPS), gestureAt: (f) => ges(f / FPS), boneIndex }, TUNE);
  }
  /** dance-only joint corrections (human/DanceMechanics.js): hip/torso twist and side bend halved, ankle and knee kept in anatomical limits, a small weight shift; other frames untouched */
  danceMechanics(n, T, ev) {
    if (!DANCE_MECH.on) return; const A = this.actors[n]; const axes = {};
    for (const name of Object.keys(DANCE_MECH.bones)) { const q = A.restQ?.[name]; if (q) axes[name] = axesOf([q.x, q.y, q.z, q.w]); }
    const kinds = []; for (let f = 0; f < T.F; f++) kinds.push(this.eventAt(ev, f / FPS)?.kind);
    const latSign = (A.restPos.LeftUpLeg.x - A.restPos.RightUpLeg.x) >= 0 ? 1 : -1;
    this.danceInfo ??= {}; this.danceInfo[n] = softenDance(T, { F: T.F, NB, BONES, fps: FPS, danceAt: (f) => kinds[f] === 'dance' || kinds[f] === 'ring', axes, latSign }, DANCE_MECH);
  }
  samplePose(sg, t, out) {
    const c = this.clip(sg.clip, sg.mirror); const u = this.segU(sg, t);
    if (sg.pp) c.samplePingPong(Math.max(0, u), out, 1); else c.sample(max(0, u), out, 1);
    return out;
  }
  bake() {
    this.B = {}; this.segsOf = {};
    for (const n of NAMES) this.B[n] = this.bakePerson(n);
  }
  bakePerson(n) {
    const A = this.actors[n]; const L = A.restPos.Hips.y; const F = ceil(END * FPS) + 3;
    const ev = this.plan(n); const ovl = this.overlays(n);
    // consecutive frames with the same event form a segment (blend on the boundary: 0.4 s, 0.25 s into/out of a walk)
    const segs = []; let cur = null;
    for (let f = 0; f < F; f++) { const t = f / FPS; const e = this.eventAt(ev, t); if (!cur || cur.e !== e) { cur = { e, start: t, n, clip: e.clip, mirror: e.mirror, pp: e.pp, rev: e.rev, rate: e.rate, at: e.at, walk: e.walk, kind: e.kind, spin: e.spin, jump: e.jump }; cur.e = e; segs.push(cur); } }
    segs.forEach((sg, i) => { sg.blend = i ? (sg.kind === 'walk' ? 0.3 : 0.45) : 0; if (sg.kind !== 'walk' && sg.kind !== 'idle' && !sg.pp) sg.start = max(sg.start, sg.e.t0); });
    this.segsOf[n] = segs;
    const T = { F, L, q: new Float32Array(F * NB * 4), hips: new Float32Array(F * 3), con: new Float32Array(F * 2), oy: new Float32Array(F), ox: new Float32Array(F), oz: new Float32Array(F) };
    const pa = newPose(), pb = newPose(), pc = newPose(), pu = newPose();
    const weights = (t) => { let i = 0; while (i + 1 < segs.length && segs[i + 1].start <= t) i++; if (i === 0) return [[segs[0], 1]]; const k = mj((t - segs[i].start) / max(1e-3, segs[i].blend)); return k >= 1 ? [[segs[i], 1]] : [[segs[i - 1], 1 - k], [segs[i], k]]; };
    for (let f = 0; f < F; f++) {
      const t = f / FPS; const W = weights(t);
      const parts = W.map(([sg, w], j) => ({ pose: this.samplePose(sg, t, j ? pb : pa), w }));
      const pose = parts.length === 1 ? parts[0].pose : blendPoses(parts, pc);
      for (const o of ovl) { // masked overlays: an envelope in/out, the clip as captured inside it
        const w = o.w * mj((t - o.t0) / o.ri) * (1 - mj((t - (o.t1 - o.ro)) / o.ro)); if (w < 1e-3) continue;
        const c = this.clip(o.clip, o.mirror); c.sample(max(0, (o.at || 0) + (t - o.t0) * (o.rate || 1)), pu, 1);
        for (const [name, mw] of Object.entries(MASKS[o.mask])) { const b = BONES.indexOf(name); nl(pose.q, b * 4, pose.q, b * 4, pu.q, b * 4, mw * w); } }
      T.q.set(pose.q, f * NB * 4); T.hips.set(pose.hips, f * 3); T.con[f * 2] = pose.contacts[0]; T.con[f * 2 + 1] = pose.contacts[1];
    }
    this.tunePerson(n, T, ev);
    this.danceMechanics(n, T, ev);
    // seat: bench sitters' pelvis goes to the bench (top + thigh radius); xz to the bench seat. weight = the film's own seat ramp
    const sitSpan = (DZ.SEAT[n] || []).find((s) => s[2] > 0);
    if (sitSpan) {
      const rec = []; for (let f = 0; f < F; f++) { this.applyFrame(n, T, f, 0, false); rec.push(A.pos('Hips')); }
      const fs = []; for (let f = 0; f < F; f++) if (DZ.seatAt(n, f / FPS).k > 0.98) fs.push(f);
      if (fs.length) { const m = V(); for (const f of fs) m.add(rec[f]); m.multiplyScalar(1 / fs.length);
        const seatXZ = n === 'granny' ? BENCH.granny : BENCH[n]; const dy = (sitSpan[2] + A.thighR * 0.9) - m.y; const dx = seatXZ[0] - m.x, dz = seatXZ[1] - m.z;
        T.seatOffset = { dy, dx, dz };
        for (let f = 0; f < F; f++) { const k = DZ.seatAt(n, f / FPS).k; T.oy[f] = dy * k; T.ox[f] = dx * k * (n === 'granny' ? 0 : 1); T.oz[f] = dz * k * (n === 'granny' ? 0 : 1); } }
    }
    // the shelter_child pelvis travels about +-0.25 m across the event (the clip's own root drift): the SLOW part (1.2 s gaussian) of that travel is cancelled so Bea stays on her mark;
    // the faster sway, lean and arm motion are untouched
    for (const sg of segs.filter((x) => x.kind === 'shelter')) {
      const f0 = Math.round(sg.e.t0 * FPS), f1 = Math.min(F - 1, Math.round(sg.e.t1 * FPS)); const N1 = f1 - f0 + 1; const hx = new Float32Array(N1), hz = new Float32Array(N1); for (let i = 0; i < N1; i++) { hx[i] = T.hips[(f0 + i) * 3] * L; hz[i] = T.hips[(f0 + i) * 3 + 2] * L; }
      const sx = gauss(hx, 0.6), sz = gauss(hz, 0.6);
      for (let i = 0; i < N1; i++) { const f = f0 + i, t = f / FPS; const w = mj((t - sg.e.t0) / 0.45) * (1 - mj((t - (sg.e.t1 - 0.45)) / 0.45)); const H = this.heading(n, t); T.oy[f] -= SHELTER_DROP * w; T.ox[f] += w * (-(sx[i] * Math.cos(H) + sz[i] * Math.sin(H))); T.oz[f] += w * (-(-sx[i] * Math.sin(H) + sz[i] * Math.cos(H))); }
    }
    // jumps: the clip's pelvis rise is scaled up (never down) so the lowest foot clears the grass by the film's height; weights by the clip's own rise
    for (const sg of segs.filter((x) => x.jump)) {
      const f0 = Math.round(sg.e.t0 * FPS), f1 = Math.min(F - 1, Math.round(sg.e.t1 * FPS)); const base = T.hips[f0 * 3 + 1]; let rise = 0; for (let f = f0; f <= f1; f++) rise = max(rise, (T.hips[f * 3 + 1] - base) * L);
      const g = clamp(sg.jump.hgt / max(0.02, rise), 1, 3.2); sg.gain = g; for (let f = f0; f <= f1; f++) T.oy[f] += max(0, (T.hips[f * 3 + 1] - base) * L) * (g - 1);
    }
    this.lockFeet(n, T);
    this.bakeLegs(n, T);
    return T;
  }
  /** the pose of baked frame f on the actor (no look/face/hands): root from the film's pure functions */
  applyFrame(n, T, f, k, full) {
    const A = this.actors[n]; const F = T.F; const i = clamp(f, 0, F - 1), j = Math.min(F - 1, i + 1); const t = (i + k) / FPS;
    const r = this.rootOf(n, t); const H = this.heading(n, t);
    const seatK = ADULTS.includes(n) ? 0 : 0; void seatK;
    A.place(V(r.x + lerp(T.ox[i], T.ox[j], k), r.y + lerp(T.oy[i], T.oy[j], k), r.z + lerp(T.oz[i], T.oz[j], k)), H, 0, 1);
    const pose = this._pose || (this._pose = newPose());
    for (let b = 0; b < NB; b++) nl(pose.q, b * 4, T.q, (i * NB + b) * 4, T.q, (j * NB + b) * 4, k);
    applyPose(A, pose, FULL);
    const L = T.L; const hx = lerp(T.hips[i * 3], T.hips[j * 3], k), hy = lerp(T.hips[i * 3 + 1], T.hips[j * 3 + 1], k), hz = lerp(T.hips[i * 3 + 2], T.hips[j * 3 + 2], k);
    A.shift('Hips', hx * L, hy * L, hz * L);
    const out = (ARM_OUT[n] || 0) * D2R; if (out && full !== 'raw') { A.turn('LeftArm', 0, 0, out); A.turn('RightArm', 0, 0, -out); }
    A.holder.updateMatrixWorld(true);
    if (!full || full === 'raw') return;
    this.armClear(A);
    for (const s of ['Left', 'Right']) {
      const c = T.fix?.[s]; if (!c) continue; const sk = ADULTS.includes(n) ? 1 - DZ.seatAt(n, t).k : 1; /* a bench sitter's feet hang (benchLegs), they are not locked to the grass */ const cx = lerp(c[i * 3], c[j * 3], k) * sk, cy = lerp(c[i * 3 + 1], c[j * 3 + 1], k) * sk, cz = lerp(c[i * 3 + 2], c[j * 3 + 2], k) * sk;
      if (abs(cx) + abs(cy) + abs(cz) < 2e-4) continue;
      const foot = A.b[`${s}Foot`]; const fq = foot.getWorldQuaternion(Q()); const toe = A.b[`${s}ToeBase`]; const tq = toe ? toe.getWorldQuaternion(Q()) : null;
      const hip = A.pos(`${s}UpLeg`), knee = A.pos(`${s}Leg`), ank = A.pos(`${s}Foot`); const target = ank.clone().add(V(cx, cy, cz));
      const n2 = ank.clone().sub(hip).normalize(); const pole = knee.clone().sub(hip); pole.addScaledVector(n2, -pole.dot(n2)); if (pole.lengthSq() < 1e-8) pole.copy(A.dir(0, 0, 1));
      A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, target, pole);
      foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(fq)); foot.updateMatrixWorld(true);
      if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(Q()).invert().multiply(tq)); toe.updateMatrixWorld(true); }
    }
    A.holder.updateMatrixWorld(true);
    this.floorFeet(A);
  }
  /** the spine tilts toward Nico (world axis, shared by Spine/Spine1/Spine2) while Bea shelters him */
  shelterLean(t) {
    const w = shelterW(t); if (w < 1e-3) return; const A = this.actors.bea, N = this.actors.nico;
    const d = N.pos('Hips').sub(A.pos('Hips')); d.y = 0; if (d.lengthSq() < 1e-6) return; d.normalize();
    const axis = new THREE.Vector3().crossVectors(V(0, 1, 0), d).normalize();
    for (const [b, k] of [['Spine', 0.3], ['Spine1', 0.35], ['Spine2', 0.35]]) swing(A.b[b], axis, SHELTER_LEAN * w * k);
    A.holder.updateMatrixWorld(true);
  }
  /** an ankle that ended below the grass (a get-up or sit lands the foot 1 cm low) is raised back onto it: IK with the foot rotation kept */
  floorFeet(A) {
    const ankH = A.restPos.LeftFoot.y;
    for (const s of ['Left', 'Right']) {
      const ank = A.pos(`${s}Foot`); const gy = this.ground(ank.x, ank.z) + ankH; if (ank.y >= gy - 0.002) continue;
      const foot = A.b[`${s}Foot`]; const fq = foot.getWorldQuaternion(Q()); const toe = A.b[`${s}ToeBase`]; const tq = toe ? toe.getWorldQuaternion(Q()) : null;
      const hip = A.pos(`${s}UpLeg`), knee = A.pos(`${s}Leg`); const n2 = ank.clone().sub(hip).normalize(); const pole = knee.clone().sub(hip); pole.addScaledVector(n2, -pole.dot(n2));
      A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, V(ank.x, gy, ank.z), pole);
      foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(fq)); foot.updateMatrixWorld(true);
      if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(Q()).invert().multiply(tq)); toe.updateMatrixWorld(true); }
    }
    A.holder.updateMatrixWorld(true);
  }
  /** a point on the outside of body X's outline: from `from` step along `dir` (unit, horizontal) until clear of the outline by `pad` */
  outsidePoint(X, from, dir, pad) {
    const o = V(); const q = from.clone(); for (let i = 0; i < 80; i++) { if (insideBody(X, q, pad, o) <= 0) return q; q.addScaledVector(dir, 0.01); } return q;
  }
  /** the shy arrival's contacts sit on the OUTSIDE of the jumpsuit leg (+1 cm) and of Nico's back (+2 cm), not inside the outline */
  surfaceShy(c) {
    const N = this.actors.nico, Bq = this.actors.bea; const fN = shapeFrames(N), fB = shapeFrames(Bq);
    const out = (frames, from, dir, r) => { const q = from.clone(); for (let i = 0; i < 60; i++) { if (!sphereIn(frames, q, r)) return q; q.addScaledVector(dir, 0.01); } return q; };
    const toB = Bq.pos('Hips').sub(N.pos('Hips')); toB.y = 0; toB.normalize();
    for (const x of c.nico || []) { const from = Bq.pos('Hips'); from.y = x.p.y; x.p = out(fB, from, toB.clone().negate(), N.handR + 0.012); x.n = toB.clone(); }
    for (const x of c.bea || []) { const from = N.pos('Spine2'); from.y = x.p.y; x.p = out(fN, from, toB.clone(), Bq.handR + 0.02); x.n = toB.clone(); }
    return c;
  }
  /** last pass: a hand that ended inside any body outline is moved OUT onto its surface (+1 cm), arm re-solved from the clip elbow; never touches the swing */
  labClear(n) {
    const A = this.actors[n]; const o = V();
    for (const [side] of [['Left', 1], ['Right', -1]]) {
      for (let it = 0; it < 3; it++) {
        const p = A.pos(`${side}Hand`); let best = null, bd = 0;
        for (const [k, X] of Object.entries(this.actors)) { if (k !== n && p.distanceTo(X.pos('Hips')) > 1.2) continue; if (k === n && A.pos('Hips').y < A.restPos.Hips.y * 0.8) continue; /* crouched or seated: the standing outline is not the body */ const pad = k === n ? A.sleeveR * 0.8 : 0.012; const d = insideBody(X, p, pad, o); if (d > bd) { bd = d; best = o.clone(); } }
        if (!best || bd < 0.004) break;
        const sh = A.pos(`${side}Arm`); const tgt = p.clone().add(best.multiplyScalar(1 + 0.012 / Math.max(bd, 1e-3))); const r = tgt.clone().sub(sh); if (r.length() > A.arm * 0.985) tgt.copy(sh).addScaledVector(r.normalize(), A.arm * 0.985);
        // never trade one clip for another: a push that lands the hand deeper in some other body is not taken
        let after = 0; for (const [k, X] of Object.entries(this.actors)) { if (k !== n && tgt.distanceTo(X.pos('Hips')) > 1.2) continue; after = Math.max(after, insideBody(X, tgt, k === n ? A.sleeveR * 0.8 : 0.012, V())); }
        if (after >= bd) break;
        const pole = A.pos(`${side}ForeArm`).sub(sh).add(V(0, -0.3, 0)); A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, tgt, pole); A.holder.updateMatrixWorld(true);
      }
    }
  }
  /** arms out of the fitted mesh shapes (own torso, head, legs; the others'): the smallest abduction about the shoulder (Rose60Body.js) */
  bodyClear(t) {
    const framesOf = NAMES.map((k) => [k, { list: shapeFrames(this.actors[k]), centre: this.actors[k].pos('Hips') }]);
    for (const n of NAMES) {
      const hs = this.HANDS[n] || []; const on = (k) => hs.some((e) => e.k === k && t > e.a - 0.3 && t < e.b + 0.6);
      const skipOwn = (sh) => (sh.group === 'leg' && on('kneeHold')) || (sh.group === 'head' && on('boop'));
      for (const side of ['Left', 'Right']) keepOut(this.actors[n], n, side, this.actors, framesOf, { skipOwn });
    }
  }
  /** the hands/forearms clear of the own body outline (pinafore, dress, tunic, hips): the upper arm is abducted just enough to put them on the
   *  outside (HumanLab armClear). The swing (forward/back) is untouched; the push is largest as the hand passes the hip and zero at the swing ends. */
  armClear(A) {
    const o = V(); const sl = A.sleeveR * 0.8 + 0.008;
    for (const [s, sg] of [['Left', 1], ['Right', -1]]) {
      for (let it = 0; it < 4; it++) {
        const sh = A.pos(`${s}Arm`), h = A.pos(`${s}Hand`), fo = A.pos(`${s}ForeArm`);
        let need = 0; for (const p of [h, fo.clone().lerp(h, 0.5), h.clone().lerp(fo, 0.25)]) { const d = insideBody(A, p, sl, o); if (d > need) need = d; }
        if (need <= 0.003) break; const r = max(0.12, sh.distanceTo(h)); const ang = min(40 * PI / 180, need / r + 0.01);
        A.turn(`${s}Arm`, 0, 0, sg * ang); A.holder.updateMatrixWorld(true);
      }
    }
  }
  /** ground contacts here follow the clip hand (dropped to the grass): the Rose60Stage target is a fixed point that a clip crouch does not reach */
  contacts(n, side, m, t, A) {
    const list = super.contacts(n, side, m, t, A); const h = A.pos(`${side}Hand`);
    for (const x of list) if (x.name === 'ground') { const gy = this.ground(h.x, h.z) + A.handR * 0.6 + 0.004; x.p.set(h.x, gy, h.z); x.w *= 1 - smooth((h.y - gy - 0.02) / 0.08); }
    return list;
  }
  /** foot lock (HumanLab method): one world point per flat stance, the correction blends between stances. Skipped where the feet are procedural. */
  lockFeet(n, T) {
    const A = this.actors[n]; const F = T.F; const rec = { ank: { Left: [], Right: [] } };
    for (let f = 0; f < F; f++) { this.applyFrame(n, T, f, 0, false); for (const s of ['Left', 'Right']) rec.ank[s].push(A.pos(`${s}Foot`)); }
    T.rec = rec; const ankH = A.restPos.LeftFoot.y; T.fix = {}; T.stances = {};
    const proc = (f) => this.proceduralAt(n, f / FPS); const pinKind = (f) => { const e = this.eventAt(evAt, f / FPS); return !!e && (e.kind === 'seat' || e.kind === 'rise'); };
    const PERM = new Set(['seat', 'seatidle', 'rise', 'spin', 'crouch', 'jump', 'wiggle']); const evAt = this.plan(n); const perm = (f) => { const e = this.eventAt(evAt, f / FPS); return !!e && PERM.has(e.kind); };
    for (const [s, ci] of [['Left', 0], ['Right', 1]]) {
      const c = Array.from({ length: F }, (_, f) => T.con[f * 2 + ci]); const st = []; let a = -1;
      for (let f = 0; f <= F; f++) { const on = f < F && !proc(f) && (c[f] >= 0.9 || (c[f] >= 0.5 && rec.ank[s][f].y < ankH + 0.008) || (perm(f) && rec.ank[s][f].y < ankH + (pinKind(f) ? 0.06 : 0.02))); if (on && a < 0) a = f; if (!on && a >= 0) { if (f - a >= 3) st.push([a, f - 1]); a = -1; } }
      const corr = new Float32Array(F * 3); const K = st.map(([a0, b0]) => { const m = V(); if (pinKind(a0) || pinKind(b0)) m.copy(rec.ank[s][a0]); else { for (let f = a0; f <= b0; f++) m.add(rec.ank[s][f]); m.multiplyScalar(1 / (b0 - a0 + 1)); } m.y = Math.max(ankH, Math.min(m.y, ankH + 0.004)); if (KIDS.includes(n) && !pinKind(a0) && !pinKind(b0)) { /* stance choice: the two planted feet stay a foot width + 3 cm apart (decided at the plant, so no slide) */ const o = V(); const os = s === 'Left' ? 'Right' : 'Left'; for (let f = a0; f <= b0; f++) o.add(rec.ank[os][f]); o.multiplyScalar(1 / (b0 - a0 + 1)); const dx = m.x - o.x, dz = m.z - o.z, dd = hypot(dx, dz); const ek = this.eventAt(evAt, (a0 + b0) / 2 / FPS).kind; const want = ek === 'seatidle' ? FOOT_APART_SIT : ek === 'spin' ? FOOT_APART_SPIN : (ek === 'idle' || ek === 'walk') && this.eventAt(evAt, a0 / FPS - 0.5).kind === ek && this.eventAt(evAt, b0 / FPS + 0.5).kind === ek ? (ek === 'walk' ? FOOT_APART_WALK : FOOT_APART) : 0; /* only standing idles: a push in a seat or rise stance slid the foot */ if (dd < want) { const push = (want - dd) * 0.5; if (dd > 0.01) { m.x += dx / dd * push; m.z += dz / dd * push; } } } return { a: a0, b: b0, T: m }; }); // sit-downs and get-ups pin the foot where it already is (no pop into a mean)
      const low = (f, h) => rec.ank[s][f].y < ankH + h;
      const spd = (f) => (f > 0 ? hypot(rec.ank[s][f].x - rec.ank[s][f - 1].x, rec.ank[s][f].z - rec.ank[s][f - 1].z) * FPS : 0);
      const inLock = (f) => K.some((x2) => f >= x2.a && f <= x2.b);
      for (let k = 0; k < K.length; k++) { const lo = k ? K[k - 1].b + 3 : 0, hi = k < K.length - 1 ? K[k + 1].a - 3 : F - 1;
        while (K[k].a - 1 >= lo && K[k].a > st[k][0] - 10 && low(K[k].a - 1, 0.012) && spd(K[k].a - 1) < 0.35) K[k].a--;
        while (K[k].b + 1 <= hi && K[k].b < st[k][1] + 6 && low(K[k].b + 1, 0.006)) K[k].b++; }
      const cAt = (k, f) => K[k].T.clone().sub(rec.ank[s][f]);
      for (let f = 0; f < F; f++) {
        let v;
        if (!K.length || proc(f)) v = V();
        else { let k = K.findIndex((x2) => f <= x2.b); if (k < 0) v = cAt(K.length - 1, K.at(-1).b); else if (f >= K[k].a) v = cAt(k, f); else if (k === 0) v = cAt(0, K[0].a); else { const u = smooth((f - K[k - 1].b) / (K[k].a - K[k - 1].b)); v = cAt(k - 1, K[k - 1].b).lerp(cAt(k, K[k].a), u); } }
        const yy = rec.ank[s][f].y + v.y; if (yy < ankH - 0.002) v.y += ankH - 0.002 - yy;
        if (!inLock(f)) { const k2 = clamp((spd(f) - 0.4) / 0.4, 0, 1); const y2 = rec.ank[s][f].y + v.y; if (k2 > 0 && y2 < ankH + 0.010) v.y += (ankH + 0.010 - y2) * k2; }
        corr.set([v.x, v.y, v.z], f * 3);
      }
      T.fix[s] = corr; T.stances[s] = st;
    }
  }
  /** leg-against-leg clearance (Rose60Body.legNeed) measured on every baked frame and smoothed in time (sigma 0.25 s): a planted foot drifts a few cm over a stance, never jumps */
  bakeLegs(n, T) {
    const A = this.actors[n]; const F = T.F; const raw = new Float32Array(F * 12); const ang = new Float32Array(F * 2); const ev = this.plan(n); const ROT = new Set(['seatidle']); // legs folded or spinning: the thigh turns about the hip (a leg IK flipped there)
    for (let f = 0; f < F; f++) {
      const kd = this.eventAt(ev, f / FPS).kind; if (KIDS.includes(n) && (kd === 'seat' || kd === 'rise')) continue;  // the sit-down and the get-up move the feet themselves: no clearance shift there (it would slide a planted foot)
      this.applyFrame(n, T, f, 0, true); const st = T.stances || {}; const inSt = (sd) => (st[sd] || []).some(([x0, x1]) => f >= x0 && f <= x1);
      const need = legNeed(A, { planted: { Left: inSt('Left'), Right: inSt('Right') } }); let o = f * 12;
      const sit = KIDS.includes(n) && ROT.has(kd); if (sit) { let q = 0; for (const sd of ['Left', 'Right']) { const hp = A.pos(`${sd}UpLeg`); let best = 0; for (const [bone, v] of [[`${sd}Foot`, need[sd].a], [`${sd}Leg`, need[sd].k]]) { const p0 = A.pos(bone).sub(hp); if (Math.hypot(p0.x, p0.z) < 0.05) continue; const p1 = p0.clone().add(v); const th = Math.atan2(p0.z * p1.x - p0.x * p1.z, p0.x * p1.x + p0.z * p1.z); if (Math.abs(th) > Math.abs(best)) best = th; } ang[f * 2 + q++] = clamp(best * 1.3, -0.5, 0.5); } } for (const sd of ['Left', 'Right']) for (const q of ['a', 'k']) { const z = sit ? 0 : 1; raw[o++] = need[sd][q].x * z; raw[o++] = need[sd][q].y * z; raw[o++] = need[sd][q].z * z; }
    }
    const sg = 0.5 * FPS, K = Math.ceil(sg * 3); const w = []; let ws = 0; for (let j = -K; j <= K; j++) { const x = Math.exp(-0.5 * (j / sg) ** 2); w.push(x); ws += x; }
    const sm = new Float32Array(F * 12); for (let f = 0; f < F; f++) for (let c = 0; c < 12; c++) { let a = 0; for (let j = -K; j <= K; j++) a += w[j + K] * raw[clamp(f + j, 0, F - 1) * 12 + c]; sm[f * 12 + c] = a / ws; }
    T.leg = sm; const sa = new Float32Array(F * 2); const s2 = 0.1 * FPS, K2 = Math.ceil(s2 * 3); const w2 = []; let ws2 = 0; for (let j = -K2; j <= K2; j++) { const x = Math.exp(-0.5 * (j / s2) ** 2); w2.push(x); ws2 += x; }
    for (let f = 0; f < F; f++) for (let c = 0; c < 2; c++) { let a = 0; for (let j = -K2; j <= K2; j++) a += w2[j + K2] * ang[clamp(f + j, 0, F - 1) * 2 + c]; sa[f * 2 + c] = a / ws2; } T.legAng = sa;
  }
  /** adults on the bench: thighs forward over the seat edge (8 deg down), shins hanging in front of it; blended in by the seat ramp. The clip's own sit legs are for a low chair: with the pelvis on the bench they reached the floor through the plank. */
  benchLegs(n, t) {
    const w = DZ.seatAt(n, t).k; if (w < 0.01) return; const A = this.actors[n]; const fw = A.dir(0, 0, 1); fw.y = 0; fw.normalize();
    for (const [s, m] of [['Left', 1], ['Right', -1]]) {
      const hip = A.pos(`${s}UpLeg`), kn = A.pos(`${s}Leg`), an = A.pos(`${s}Foot`); const thigh = A.restPos[`${s}UpLeg`].distanceTo(A.restPos[`${s}Leg`]), shin = A.restPos[`${s}Leg`].distanceTo(A.restPos[`${s}Foot`]);
      const lat = A.dir(1, 0, 0); lat.y = 0; lat.normalize();
      const kT = hip.clone().addScaledVector(fw, thigh * 0.99 * cos(0.14)).addScaledVector(lat, m * 0.015); kT.y -= thigh * sin(0.14);
      const aT = kT.clone().addScaledVector(fw, 0.02); aT.y -= shin * 0.985;
      const foot = A.b[`${s}Foot`]; const fq = foot.getWorldQuaternion(Q()); const toe = A.b[`${s}ToeBase`]; const tq = toe ? toe.getWorldQuaternion(Q()) : null;
      const tgt = an.clone().lerp(aT, w), kk = kn.clone().lerp(kT, w);
      A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, tgt, kk.sub(hip));
      foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(fq)); foot.updateMatrixWorld(true);
      if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(Q()).invert().multiply(tq)); toe.updateMatrixWorld(true); }
    }
    A.holder.updateMatrixWorld(true);
  }
  legShift(n, t) {
    const T = this.B[n]; if (!T.leg) return; const A = this.actors[n]; const f = clamp(floor(t * FPS), 0, T.F - 2), k = t * FPS - f; const g = (o) => lerp(T.leg[f * 12 + o], T.leg[(f + 1) * 12 + o], k);
    const need = { Left: { a: V(g(0), g(1), g(2)), k: V(g(3), g(4), g(5)) }, Right: { a: V(g(6), g(7), g(8)), k: V(g(9), g(10), g(11)) } }; legApply(A, need, 1);
    if (T.legAng && !globalThis.NO_YAW && YAW) for (const [q, s] of [[0, 'Left'], [1, 'Right']]) { const a = lerp(T.legAng[f * 2 + q], T.legAng[(f + 1) * 2 + q], k); if (Math.abs(a) > 1e-3) swing(A.b[`${s}UpLeg`], V(0, 1, 0), a); }
    A.holder.updateMatrixWorld(true);
  }
  /** is this person's footwork procedural at t (ring side-step, spins, standing turns)? Pure. */
  proceduralAt(n, t) {
    const kid = KIDS.includes(n); if (!kid && n !== 'bea') return false; // Bea pivots too (her standing turns at 6.2, 26-28, 36 crossed her legs with locked feet)
    if (kid && DZ.inRingMotion(t)) return true;
    if (kid && DZ.spinning(n, t)) return STEP_TWIRL && !!R60.turnFeet(this.pivots[n], t, DANCE_STEP.twirl); // the twirl is a step-turn (six plants per turn, feet a hip-width plus apart); the clip keeps the arms
    if (DZ.seatAt(n, t).k > 0.05) return false;
    const w = this.J[n].at(t); if (w.walk && w.walk.w.len > 0.05) return false;
    return !!R60.turnFeet(this.pivots[n], t);
  }
  /** planted-foot legs for ring steps and pivots (the Xmas57 planted-foot code on the Lab pelvis); returns true if it drove the legs */
  proceduralLegs(n, t) {
    if (!this.proceduralAt(n, t)) return false;
    const A = this.actors[n]; const root = this.rootOf(n, t); const heading = this.heading(n, t);
    const ring = KIDS.includes(n) && DZ.inRingMotion(t) ? this.ringFeet(n, t, A, root, heading) : null; const turning = ring ? null : R60.turnFeet(this.pivots[n], t, KIDS.includes(n) && DZ.spinning(n, t) ? DANCE_STEP.twirl : undefined);
    const planted = ring || turning; if (!planted) return false;
    // drop the pelvis just enough that both planted feet are reachable
    let drop = 0; const len = A.leg * 0.997;
    const tgt = {}; for (const [sd, m] of [['Left', 1], ['Right', -1]]) {
      const f = planted[sd]; const p = f.p ? f.p.clone() : V();
      if (turning) { const lat = m * (A.hipX + 0.012 * A.height + (KIDS.includes(n) && DZ.spinning(n, t) ? 0.045 : 0)); p.set(root.x + cos(f.h) * lat, 0, root.z - sin(f.h) * lat); }
      p.y = this.sole(A, p.x, p.z, f.h) + A.ankle + f.lift * A.leg * (ring ? 0.14 : 0.09) + (f.tip ? 0.03 : 0); tgt[sd] = { p, f };
      const hip = A.pos(`${sd}UpLeg`); const d = hypot(p.x - hip.x, p.z - hip.z); const have = hip.y - p.y; const need = have - sqrt(max(0.01, len * len - d * d)); drop = max(drop, need);
    }
    if (drop > 0.001) { A.shift('Hips', 0, -drop, 0); A.holder.updateMatrixWorld(true); }
    for (const [sd, m] of [['Left', 1], ['Right', -1]]) {
      const { p, f } = tgt[sd]; const d = f.h - heading; const dancing = !!ring || (KIDS.includes(n) && DZ.spinning(n, t)); const dd = atan2(sin(d), cos(d)); const yaw = m * (n === 'teo' ? 0.24 : 0.09) + (dancing ? clamp(dd, -DANCE_STEP.ankle, DANCE_STEP.ankle) : dd); // dance feet: the ankle never turns more than +-25 deg from the shin direction
      A.ik(`${sd}UpLeg`, `${sd}Leg`, `${sd}Foot`, p, A.dir(m * 0.1, 0, 1)); A.level(`${sd}Foot`, f.tip ? 0.5 : 0); A.turn(`${sd}Foot`, 0, yaw, 0);
    }
    A.holder.updateMatrixWorld(true); return true;
  }

  // ---------------------------------------------------------------- the additive hand layer (never damps the clip)
  labArms(n, t, cam, B) {
    const A = this.actors[n]; this.used[n] = {};
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      const clipHand = A.pos(`${side}Hand`); const sh = A.pos(`${side}Arm`); const near = this.near(n, 0);
      const target = this.gesture(A, n, side, m, t, clipHand.clone(), B.moving);
      let active = false;
      if (target.distanceTo(clipHand) > 0.004) {
        active = true; if (!(this.HANDS[n] || []).some((e) => e.k === 'kneeHold' && t > e.a - 0.5 && t < e.b + 1.4)) { clearTarget(A, side, m, target); clearHand(A, side, m, target, near.others, [], { halves: near.halves, props: [] }); } // a hand on the own knee is inside the standing outline: no push
        const r = target.clone().sub(sh); if (r.length() > A.arm * 0.985) target.copy(sh).addScaledVector(r.normalize(), A.arm * 0.985);
        const el = A.pos(`${side}ForeArm`).sub(sh); const pole = el.add(V(0, -0.3, 0));
        A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, pole); palmLevel(A, side, m, null);
      }
      const list = this.contacts(n, side, m, t, A);
      if (list.length) {
        active = true; const pole = A.pos(`${side}ForeArm`).sub(sh).add(V(0, -0.3, 0)); const pw = list.filter((x) => x.name === 'partner').reduce((a, x) => max(a, x.w), 0); if (pw > 0) pole.lerp(A.dir(m * 0.15, -1, -0.35).normalize(), pw).normalize();
        let sum = 0, top = 0, c = 0; const p = V(), nv = V(), f = V();
        for (const x of list) { const k = x.w * x.w; sum += k; top = max(top, x.w); p.addScaledVector(x.p, k); nv.addScaledVector(x.n, k); f.addScaledVector(x.f, k); c += x.curl * k; }
        p.multiplyScalar(1 / sum); nv.normalize(); f.normalize(); c /= sum;
        reachPalm(A, side, m, p, nv, f, top, pole); const main = list.reduce((a, b) => (b.w > a.w ? b : a));
        this.used[n][side] = { name: main.name, p, n: nv, w: top, reach: p.distanceTo(sh) / A.arm, curl: c };
      }
      if (active) { const g = this.handShape(n, side, t); const list2 = this.used[n][side]; curl(A, side, m, list2 ? lerp(g, list2.curl, list2.w) : g); }
    }
  }

  // ---------------------------------------------------------------- one frame
  labBody(n, t) {
    const A = this.actors[n]; const f = floor(t * FPS), k = t * FPS - f; const T = this.B[n];
    this.applyFrame(n, T, min(f, T.F - 2), k, true);
    const proc = this.proceduralLegs(n, t);
    if (!proc && !globalThis.NO_LEGCLEAR && !NO_LEGSHIFT) this.legShift(n, t);
    if (ADULTS.includes(n)) this.benchLegs(n, t);
    if (n === 'bea') this.shelterLean(t);
    const seat = DZ.seatAt(n, t).k; const wk = this.J[n].at(t); const moving = wk.walk && wk.walk.w.len > 0.05 ? 1 : 0;
    const seed = 3 + NAMES.indexOf(n) * 7; const lu = DZ.lookUp(n, t); const kid = KIDS.includes(n);
    const lq = (DZ.LAUGH_SPANS[n] || []).reduce((m, [a, b]) => max(m, R60.span(t - (DZ.DELAY[n](t) * 0.5), a, b, 0.4)), 0);
    const tum = (this.HANDS[n] || []).reduce((m, e) => (e.k === 'tummy' ? max(m, R60.span(t, e.a, e.b, 0.2)) : m), 0);
    const laugh = clamp(lq + tum * 0.9) * (0.75 + 0.25 * abs(sin(t * 17 + seed)));
    return { feet: null, moving, seat, free: 1, sings: R60.singing(n, t), D: 0, easy: 0, beatP: PI * (t - BEAT0) / BEAT, weight: 0, lead: 0, leadH: 0, seed, kid, laugh, bounce: 0, phase: 0, GB: { roll: 0, yaw: 0, dip: 0 }, lu, spinK: 0, wiggle: 0, proc };
  }
  pose(t, camera) {
    const cam = camera.position.clone(); this.cam = cam; this.t = t; this.used = {};
    this.set.update(t);
    const BF = this.set.butterflies; if (BF) { BF.update?.(t); BF.setView?.(cam, this.set.SUN); }
    this.posePet('pup', t, cam); this.posePet('kitten', t, cam);
    const B = {}; for (const n of NAMES) B[n] = this.labBody(n, t);
    this.group.updateMatrixWorld(true);
    roomForHeads(NAMES, this.actors, [], []); this.group.updateMatrixWorld(true);
    headsApart(NAMES, this.actors); this.group.updateMatrixWorld(true);
    for (const n of NAMES) this.headAndFace(n, t, cam, B[n]);
    this.group.updateMatrixWorld(true);
    const act = (n) => this.actors[n];
    this.pairC = pairContacts(act, t); this.shyC = (SHY_HANDS ? this.surfaceShy(shyContacts(act, t)) : {});
    for (const n of NAMES) this.labArms(n, t, cam, B[n]);
    this.group.updateMatrixWorld(true);
    for (const n of NAMES) this.labClear(n);
    this.group.updateMatrixWorld(true);
    this.bodyClear(t);
    this.group.updateMatrixWorld(true);
    if (BF && t > 97 && t < 102) BF.update?.(t);
  }
}
const D2R = PI / 180;
/** the shy pair's hand contacts (Nico on Bea's trouser leg, Bea on his back) are OFF in the Lab: with Nico 0.42 m behind her and both facing the ring, the back target was out of Bea's reach (1.22 x arm) and the hand wedged between her hip and his head (clipping gate: 7-12 cm); the clips' own arms play instead, kept off the bodies by keepOut */
const FOOT_APART = 0.16; // m between planted foot centres: foot width + 3 cm
const FOOT_APART_SIT = 0.0; // floor-sit: feet planted wide so the shins clear the other thigh
const THIGH_SLIM = 0.42; // sideways factor // thigh width factor (human/LegSlim.js)
const FOOT_APART_WALK = 0.11;
const FOOT_APART_SPIN = 0.30; // twirl: planted feet a stride-width apart so the thighs do not cross
const STEP_TWIRL = true; export const DANCE_STEP = { twirl: PI / 6, ankle: 25 * PI / 180 }; // dance twirl: a plant every 30 deg (12 per turn, was 6), so a planted foot never lags the pelvis by more than about 30 deg
const NO_LEGSHIFT = false;
const WAVE_BOTH = false;
const FOOT_SLIM = 0.62; // shoe width factor
const SHIN_SLIM = 0.75; // shin width factor
const YAW = false; // thigh yaw about the hip slid planted floor-sit feet (rule 13): off
const SHY_HANDS = false;
/** Bea's shelter (6.6-23.6): the pelvis sinks this far and the spine leans toward Nico so her hand reaches the shy boy's back (it was 22 cm short, so the clamped hand ended in his head) */
const SHELTER_DROP = 0.0, SHELTER_LEAN = 0.0;
const shelterW = (t) => mj((t - 6.8) / 0.9) * (1 - mj((t - 22.8) / 0.9));
/** a few degrees of upper-arm abduction so the swing passes the pinafore / dress / coat instead of through it (not a clamp of the swing) */
export const ARM_OUT = { nico: 4, pip: 4, teo: 3, ama: 5, granny: 6, bea: 5 };
