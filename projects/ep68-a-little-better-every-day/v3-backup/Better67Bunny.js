// Episode 67 "A Little Better Every Day" (fork of Twinkle64V2Bunny.js, never edited): the timeline below is ep 67's. Original header: Episode 64 "Twinkle Twinkle": Baby Bunny (babybunny64.glb, code-built in Blender on the quadruped rig family:
// Hips, Spine, Chest, Neck, Head, EarL/EarR + EarL2/EarR2 (the two-segment ear), Tail, Front/Rear legs, toon eyelids as shape keys).
// A pure function of song time. The bunny never sings and has no mouth shapes: ONLY the nose moves (PLAN.md 7, STORY-03), a yawn (jaw
// + head + eyes squeezed) happens only in the gaps of the music (47.2, 52.0, 150.6, 154.8; the user's rule: FACE-02 / PLAN-B 3).
// Built on Manger61Pets.posePet (imported read-only, never edited): paws planted on a support by two-bone IK, breathing on the ribcage
// at 50 / min awake and 30-36 asleep (MOVE-06, PLAN-B 3), irregular ear flicks, tail. Added here:
//   - hop-and-pause locomotion on a precomputed 60 Hz table (HOPS: 0.28 m hops, 0.38 s in the air, real pauses; the whole body is
//     lifted by the hop's height and the paws travel with it, they plant again on landing),
//   - the nose twitch in bursts (6-8 Hz, 3-5 twitches every 2.5-7 s awake, one slow twitch per 8-15 s asleep) and the ear pair's own
//     states (alert / relaxed / flat) with the second segment following,
//   - the ECHO (PLAN-B 2): the bunny copies 60-70 % of Teo's gestures a beat later (lag per verse); the stage hands it the lagged cues,
//   - a placeholder rabbit (named bones, no skin) when the GLB is not there yet, so the stage never dies on a missing file.
// EVERY movement here is untested in the Lab; v1 is its first review (rule 6).
import * as THREE from 'three';
import { Actor } from './Roof45Rig.js';
import { posePet, breathCycles, breathWave } from './Manger61Pets.js';
import { Route } from './Twinkle64V2Lab.js';

const { PI, sin, cos, atan2, hypot, abs, min, max, floor } = Math; const TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const wins = (t, list, ei = 0.5, eo = 0.5) => list.reduce((m, [a, b]) => max(m, win(t, a, b, ei, eo)), 0);
const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const wrapA = (a) => atan2(sin(a), cos(a));
const D2R = PI / 180;

export const GLB = 'episode-64-cast/babybunny64';
export const SIT_H = 0.24; // PLAN.md 4 (CAST.md: measured)

// ------------------------------------------------------------------ marks and the timeline (PLAN.md 5 / 3; song seconds)
// V2 (PLAN-V2 section 3): the bunny sleeps in the Moon Pond cot BC (-2.4, 0, -3.42) in the V2 frame, hops out at 105.5 after Teo along the lane, follows him to the count and on to the nest. The stage works in KIT
// coordinates (the nest kit at the origin, the V2 world rotated around it), so every V2 point below goes through K() (V2 frame -> kit frame: translate by -NC, rotate +30 deg; headings + 30).
export const BMARK = { BB: [1.6, -0.9, -90] }; // the basket in the kids' room
/** legs: [from, to, [[x, z], ...], { warp: [x, z, headingDeg] }?]: hops along the points; a warp is a cut-hidden move to the next scene's place at (from - 0.05) */
export const LEGS = [
  [0.9, 3.1, [[0.7, -1.2], [0.1, -1.35]]],
  [3.7, 5.7, [[-0.2, -1.45], [-0.45, -1.45]]],
  [7.2, 9.6, [[-0.3, -1.3], [-0.8, -1.1]]],
  [18.5, 20.6, [[3.7, 0.95], [4.5, 0.9]], { warp: [2.95, 0.8, 90] }],
  [24.0, 27.4, [[7.6, 2.0], [8.5, 1.7], [7.9, 1.5]], { warp: [6.7, 1.4, 0] }],
  [34.3, 35.8, [[-9.9, -1.9]], { warp: [-10.2, -1.4, 180] }],
  [47.0, 47.1, [[-1.0, -2.2]], { warp: [-1.0, -2.25, -150] }],
  [50.0, 53.0, [[4.2, 0.15], [4.9, 0.15]], { warp: [3.5, 0.2, 0] }],
  [59.9, 60.0, [[-0.9, -2.3]], { warp: [-0.9, -2.3, -150] }],
  [62.3, 62.4, [[7.0, 1.55]], { warp: [7.0, 1.5, 0] }],
  [72.75, 72.85, [[-0.5, -2.3]], { warp: [-0.5, -2.25, -150] }],
  [85.5, 85.6, [[-4.6, 0.75]], { warp: [-4.6, 0.7, 0] }],
  [98.8, 98.9, [[-0.8, -2.3]], { warp: [-0.8, -2.3, -150] }],
  [101.1, 101.2, [[8.9, 0.45]], { warp: [8.9, 0.4, 0] }],
  [108.6, 110.8, [[8.4, 1.0], [8.0, 1.4]]],
  [111.45, 111.55, [[-0.8, -2.3]], { warp: [-0.8, -2.3, -150] }],
  [113.5, 113.6, [[0.0, 0.55]], { warp: [0.0, 0.55, -60] }],
  [119.6, 120.8, [[-0.7, 0.6], [-1.4, -0.3]]],
  [123.0, 123.1, [[-14.0, -1.6]], { warp: [-14.0, -1.6, 180] }],
  [137.2, 137.3, [[-0.3, -0.9]], { warp: [-0.3, -0.9, 0] }],
  [152.95, 153.05, [[3.0, 0.95]], { warp: [3.0, 0.9, 90] }],
  [153.6, 156.4, [[4.2, 1.1], [5.1, 1.3]]],
  [157.35, 157.45, [[8.2, 0.0]], { warp: [8.2, -0.1, 0] }],
  [159.85, 159.95, [[7.0, 1.7]], { warp: [7.0, 1.6, 0] }],
  [165.3, 165.4, [[10.2, -1.0]], { warp: [10.2, -1.1, 0] }],
  [170.9, 171.0, [[7.6, 1.0]], { warp: [7.6, 0.95, 0] }],
  [179.4, 183.2, [[6.4, 1.6], [5.6, 1.2], [5.9, 0.7]], { warp: [6.2, 1.9, 0] }],
];
export const FACES = [[2.0, -90], [124.0, 180]];
/** posture: sit (upright), lie (loaf, head on paws), eyes (1 open), curl (asleep, head tucked) */
const LIE = [[123.8, 137.0], [67.6, 70.2]];
const SLEEP = [[130.4, 136.2]];
const EYES_SHUT = [[132.0, 136.4]];
const YAWNS = [[129.0, 130.6]];
const PHASE = { circle: [999, 1000] };
const BPM = [[0, 50]];
// look keys [t, target, weight, ease]: 'teo' | 'star' | 'moon' | 'hand' | 'light' | 'ball' | null
export const LOOK = [[0, 'teo', 0.75, 0.8], [3.0, 'star', 0.5, 1.0], [8.0, 'teo', 0.75, 0.8], [58.8, 'teo', 0.8, 0.5], [66.0, null, 0, 0.8], [106.0, 'ball', 0.8, 0.5], [110.8, 'teo', 0.8, 0.5], [127.0, 'teo', 0.7, 0.6], [128.8, 'teo', 0.8, 0.5], [137.0, null, 0, 0.6], [144.0, 'teo', 0.7, 0.8], [150.0, null, 0, 0.6], [165.0, 'teo', 0.7, 0.8], [172.0, null, 0, 0.6], [178.0, 'teo', 0.7, 0.6]];
const NOSE_BUSY = [];
const CUE_NOSE = [36.8, 46.4, 59.0, 83.14, 144.98];
const FLICK = [5.0, 28.0, 47.0, 59.0, 84.6, 126.0, 145.0, 169.4, 183.0];
const TWITCH = [[131.5, 132.0]];

// ------------------------------------------------------------------ the hop-and-pause table
export const HOP = { len: 0.28, air: 0.38, pause: [0.22, 0.6], height: 0.055 };
/** per-bunny table at 60 Hz: x, z, heading, hop height, air phase, moving weight (pure in t) */
function buildTable(end = 190) {
  const dt = 1 / 60; const n = Math.ceil(end / dt) + 2; const T = { dt, x: new Float32Array(n), z: new Float32Array(n), h: new Float32Array(n), hy: new Float32Array(n), air: new Float32Array(n), mv: new Float32Array(n) };
  let at = [BMARK.BB[0], BMARK.BB[1]]; const hops = []; const warps = [];
  for (const [a, b, pts, opt] of LEGS) {
    if (opt?.warp) { warps.push({ t: a - 0.05, x: opt.warp[0], z: opt.warp[1], h: opt.warp[2] * D2R }); at = [opt.warp[0], opt.warp[1]]; }
    const route = new Route([at, ...pts]); const nh = Math.max(1, Math.round(route.len / HOP.len)); const dl = route.len / nh;
    const pause = nh > 1 ? clamp(((b - a) - nh * HOP.air) / (nh - 1), HOP.pause[0], 1.6) : 0; let t = a;
    for (let i = 0; i < nh; i++) { const p = i === 0 ? 0 : pause * (0.8 + 0.4 * noise(i, a)); t += p; hops.push({ t0: t, t1: t + HOP.air, s0: i * dl, s1: (i + 1) * dl, route }); t += HOP.air; }
    at = pts.at(-1);
  }
  let x = BMARK.BB[0], z = BMARK.BB[1]; let h = BMARK.BB[2] * D2R; let hi = 0; let wi = 0; let lastW = -1; let want = h; let sNow = 0, route = null, hopOf = -1;
  for (let i = 0; i < n; i++) {
    const t = i * dt; let hy = 0, air = 0, mv = 0;
    while (wi < warps.length && warps[wi].t <= t) { x = warps[wi].x; z = warps[wi].z; h = warps[wi].h; want = h; lastW = warps[wi].t; wi++; }
    while (hi < hops.length && hops[hi].t1 < t) hi++;
    const H = hops[hi]; let moving = false;
    if (H && t >= H.t0 && t <= H.t1) { const u = (t - H.t0) / (H.t1 - H.t0); const s = lerp(H.s0, H.s1, u); const p = H.route.at(s); x = p[0]; z = p[1]; hy = HOP.height * 4 * u * (1 - u); air = u; mv = 1; moving = true; const w = H.route.heading(s, 0.25); if (w != null) want = w; hopOf = hi; route = H.route; sNow = s; }
    else if (H && hopOf === hi - 1 && hi > 0 && t < H.t0) { const prev = hops[hi - 1]; if (t - prev.t1 < 0.25) mv = 0.4 * (1 - (t - prev.t1) / 0.25); }
    if (!moving) for (const [ft, deg] of FACES) if (t >= ft && ft > lastW) want = deg * D2R;
    const dh = wrapA(want - h); h += clamp(dh * dt / 0.18, -2.4 * dt, 2.4 * dt);
    T.x[i] = x; T.z[i] = z; T.h[i] = h; T.hy[i] = hy; T.air[i] = air; T.mv[i] = mv;
  }
  void route; void sNow; return T;
}

// ------------------------------------------------------------------ a placeholder rabbit (named bones, plain solids) for a missing GLB
function placeholder() {
  const root = new THREE.Group(); root.name = 'babybunny64-placeholder';
  const W = {}; const mk = (name, parent, x, y, z) => { const b = new THREE.Bone(); b.name = name; W[name] = V(x, y, z); const pw = parent ? W[parent] : V(0, 0, 0); b.position.set(x - pw.x, y - pw.y, z - pw.z); (parent ? root.getObjectByName(parent) : root).add(b); return b; };
  const std = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
  const ell = (bone, c, r, p, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), std(col)); m.scale.set(...r); const w = V(...p).sub(W[bone]); m.position.copy(w); bone_add(bone, m); return m; };
  const bone_add = (n, m) => root.getObjectByName(n).add(m);
  mk('Hips', null, 0, 0.09, -0.03); mk('Spine', 'Hips', 0, 0.11, 0.0); mk('Chest', 'Spine', 0, 0.12, 0.05); mk('Neck', 'Chest', 0, 0.16, 0.09); mk('Head', 'Neck', 0, 0.19, 0.115);
  for (const [s, sg] of [['L', 1], ['R', -1]]) {
    mk(`Ear${s}`, 'Head', sg * 0.022, 0.235, 0.105); mk(`Ear${s}2`, `Ear${s}`, sg * 0.024, 0.285, 0.1);
    mk(`FrontLeg${s}`, 'Chest', sg * 0.04, 0.085, 0.07); mk(`FrontLwr${s}`, `FrontLeg${s}`, sg * 0.04, 0.05, 0.08); mk(`FrontPaw${s}`, `FrontLwr${s}`, sg * 0.04, 0.02, 0.095);
    mk(`RearUpr${s}`, 'Hips', sg * 0.06, 0.085, -0.04); mk(`RearLwr${s}`, `RearUpr${s}`, sg * 0.06, 0.045, -0.05); mk(`RearPaw${s}`, `RearLwr${s}`, sg * 0.06, 0.02, -0.01);
  }
  mk('Tail', 'Hips', 0, 0.1, -0.1);
  ell('Hips', 0, [0.07, 0.075, 0.1], [0, 0.1, -0.02], '#f6efe2'); ell('Hips', 0, [0.071, 0.03, 0.09], [0, 0.155, -0.02], '#c58a4a'); ell('Head', 0, [0.055, 0.055, 0.06], [0, 0.2, 0.125], '#f6efe2'); ell('Tail', 0, [0.03, 0.03, 0.03], [0, 0.1, -0.12], '#ffffff');
  for (const s of ['L', 'R']) { ell(`Ear${s}`, 0, [0.015, 0.06, 0.008], [(s === 'L' ? 1 : -1) * 0.023, 0.26, 0.103], '#c58a4a'); for (const sg of [s === 'L' ? 1 : -1]) { ell(`FrontPaw${s}`, 0, [0.014, 0.012, 0.025], [sg * 0.04, 0.012, 0.1], '#f6efe2'); ell(`RearPaw${s}`, 0, [0.02, 0.012, 0.04], [sg * 0.06, 0.012, 0.0], '#f6efe2'); } }
  for (const s of [-1, 1]) ell('Head', 0, [0.009, 0.011, 0.005], [s * 0.025, 0.21, 0.178], '#1a1420');
  ell('Head', 0, [0.007, 0.006, 0.006], [0, 0.195, 0.186], '#e88aa0');
  return root;
}

export class Better67Bunny {
  /** load(rel) -> Promise<scene>; the GLB under storage/media/<GLB>.glb, else the placeholder (the stage reports it: .placeholder) */
  static async create(load) {
    let scene = null, ph = false; try { scene = await load(GLB); } catch (e) { scene = null; }
    if (!scene) { scene = placeholder(); ph = true; }
    const A = new Actor(scene, 'bunny'); const b = new Better67Bunny(A); b.placeholder = ph; return b;
  }
  constructor(A) {
    this.A = A; this.group = A.holder; this.table = buildTable(); this.T = this.table; this.t = 0; this.placeholder = false; this.state = {};
    this.size = SIT_H; this._head = V(); this._nose = V(); this._back = V(); this.sole = 0.021; this.hasNose = !!A.b.Nose;
  }
  /** index into the 60 Hz table */
  _at(t) { const T = this.table; const f = clamp(t / T.dt, 0, T.x.length - 1.001); const i = floor(f); return [i, f - i]; }
  where(t) { const [i, k] = this._at(t); const T = this.table; return { x: lerp(T.x[i], T.x[i + 1], k), z: lerp(T.z[i], T.z[i + 1], k), heading: T.h[i] + wrapA(T.h[i + 1] - T.h[i]) * k, hop: lerp(T.hy[i], T.hy[i + 1], k), air: lerp(T.air[i], T.air[i + 1], k), mv: lerp(T.mv[i], T.mv[i + 1], k) }; }
  /** the state flags at t (also for the checks): sleeping, lying, eyes, yawn */
  stateAt(t) {
    const lie = wins(t, LIE, 1.0, 0.8); const sleep = wins(t, SLEEP, 2.5, 1.0); const eyes = 1 - wins(t, EYES_SHUT, 1.0, 0.8); const yawn = wins(t, YAWNS, 0.35, 0.4);
    return { lie, sleep, eyes: clamp(eyes * (1 - 0.0 * sleep)), yawn };
  }
  /** nose burst 0..1 at t: bursts of 3-5 twitches (7 Hz) every 2.5-7 s awake (8-15 s asleep: one slow twitch), plus the cued ones */
  noseAt(t, asleep) {
    let v = 0; const [lo, hi] = asleep ? [8, 15] : [2.5, 7]; let c = noise(0.5, 91) * hi; let k = 0; while (c <= t) { const f = t - c; const dur = asleep ? 0.9 : 0.5; if (f >= 0 && f < dur) v = max(v, sin(PI * f / dur) * (asleep ? 0.5 : 1) * (0.5 + 0.5 * sin(TAU * (asleep ? 2 : 7) * f))); k++; c += lo + (hi - lo) * noise(k, 91); }
    for (const q of CUE_NOSE) { const f = t - q; if (f >= 0 && f < 0.55) v = max(v, sin(PI * f / 0.55) * (0.5 + 0.5 * sin(TAU * 7 * f))); }
    return clamp(v);
  }
  /** pose at t. ctx: { ground(x, z), support(x, z) (the bed's cushion / the mattress), look: { p, w } | null, echo: [{ kind, a, b, k }] (already lagged), hand: Vector3 | null (Teo's offered hand: it sniffs it, nose >= 1.5 cm off) } */
  pose(t, ctx) {
    const A = this.A; const w = this.where(t); const st = this.stateAt(t); const sleep = st.sleep; const asleep = st.lie > 0.5 && st.eyes < 0.2;
    const hopY = w.hop; const support0 = ctx.support || ctx.ground;
    const support = (x, z) => support0(x, z) + hopY; // the hop lifts the body and the paws it carries; paws plant again on landing (hop = 0)
    const circle = win(t, PHASE.circle[0], PHASE.circle[1], 0.5, 0.5);
    // circling in the bed (PLAN-B 4): a slow turn about its own centre, 180 deg, then lies; the table's heading carries the face keys (56.0 -> 316, 60.0 -> 136)
    const lie = clamp(st.lie); const sit = (1 - lie) * (1 - 0.35 * w.mv) * (1 - 0.15 * circle);
    // look: the stage's target; sniffing Teo's hand (112-115): the head goes to the hand, the nose stops 2 cm short
    const sniff = ctx.hand ? win(t, 113.2, 115.0, 0.5, 0.6) : 0; const look = ctx.look && ctx.look.p ? ctx.look : null;
    const S = { kind: 'cat', x: w.x, z: w.z, heading: w.heading, sit, lie: lie * (1 - 0.0), curl: 0, look: sniff > 0.05 && ctx.hand ? ctx.hand : look ? look.p : null, lookW: sniff > 0.05 ? 0.9 : look ? look.w * (1 - lie * 0.7) : 0, sniff: max(sniff, 0), wag: 0, flick: FLICK.reduce((a, c) => (t >= c ? c : a), -99), eyes: st.eyes, bpm: BPM, yawn: st.yawn, support, headDown: lie * (1 - 0.25 * (1 - st.eyes)), walk: null, y: undefined };
    posePet(A, S, t, ctx.ground, 0.3, 11);
    this.state = { ...st, ...w, sit, sleep };
    // hop attitude: nose up on take-off, down on landing (about the shoulders); the legs stretch a little in the air
    if (w.air > 0 && w.air < 1) { A.turn('Spine', (0.5 - w.air) * 0.28 * w.mv, 0, 0); A.turn('Hips', (w.air - 0.5) * 0.12, 0, 0); }
    // ears: alert (up, a little out) when awake and interested, relaxed (back) when it settles, flat when it sleeps; the second segment trails
    const alert = clamp((look ? look.w : 0.4) * (1 - lie) + 0.3 * w.mv + 0.35 * st.eyes * (1 - lie)); const flat = clamp(lie * 1.0 + sleep * 0.7);
    const sway = sin(TAU * 0.23 * t + 1.3) * 0.04 * (1 - flat);
    for (const [s, sg] of [['L', 1], ['R', -1]]) { A.turn(`Ear${s}`, 0.05 - alert * 0.12 + flat * 1.35, 0, sg * (0.05 + 0.1 * (1 - alert) + 0.3 * flat) + sway * sg); A.turn(`Ear${s}2`, 0.5 * flat + sin(TAU * 0.9 * t + (sg > 0 ? 0 : 2)) * 0.03, 0, sg * 0.05 * flat); }
    // nose: bursts of twitches (the ONLY facial motion): the nose bone (or a small muzzle pitch when the rig has none); asleep: one slow twitch
    const nb = this.noseAt(t, asleep); if (nb > 0.01) { if (A.b.Nose) { A.turn('Nose', -0.18 * nb, 0, 0); A.b.Nose.scale.setScalar(1 + 0.12 * nb); } else A.turn('Head', -0.03 * nb, 0, 0); }
    // yawn: head back and up, ears back, a squeeze of the eyes (face shape: jawOpen from posePet), shoulders (chest) lifted a little
    if (st.yawn > 0.01) { A.turn('Neck', -0.35 * st.yawn, 0, 0); A.turn('Head', -0.25 * st.yawn, 0, 0); A.turn('Chest', -0.08 * st.yawn, 0, 0); for (const s of ['L', 'R']) A.turn(`Ear${s}`, 0.2 * st.yawn, 0, 0); }
    // face rub after the first yawn (47.8-49.0): the near front paw to the cheek
    const rub = win(t, 47.9, 49.0, 0.3, 0.4); if (rub > 0.01 && A.b.FrontLwrL) { A.turn('FrontLegL', -0.9 * rub, 0, -0.15 * rub); A.turn('FrontLwrL', 1.4 * rub + sin(TAU * 4 * t) * 0.12 * rub, 0, 0); A.turn('Head', 0.1 * rub, 0, 0); }
    // dream twitches: front paws and a hind foot (192-198; the foot kick 228.0), only asleep / lying
    const tw = wins(t, TWITCH, 0.08, 0.12) * lie; if (tw > 0.01) { A.turn('FrontLwrL', 0.25 * tw * sin(TAU * 6 * t), 0, 0); A.turn('FrontLwrR', 0.2 * tw * sin(TAU * 6 * t + 1), 0, 0); A.turn('RearLwrL', 0.3 * tw * sin(TAU * 5 * t), 0, 0); }
    // the echo: gestures copied from Teo, already lagged (PLAN-B 2): ears wiggle in turn (twinkle), head tilt (book), nose lifts (moon), head follows the point
    for (const e of ctx.echo || []) { const k = win(t, e.a, e.b, 0.25, 0.3) * (e.k ?? 1); if (k < 0.01) continue;
      if (e.kind === 'ears') { A.turn('EarL', 0, 0, sin(TAU * t / 1.48) * 0.35 * k); A.turn('EarR', 0, 0, -sin(TAU * t / 1.48 + PI) * 0.35 * k); A.turn('EarL2', 0.1 * k * sin(TAU * t / 1.48 - 0.5), 0, 0); }
      else if (e.kind === 'tilt') A.turn('Head', 0, 0, 0.26 * k); // 15 deg
      else if (e.kind === 'noseUp') { A.turn('Neck', -0.28 * k, 0, 0); A.turn('Head', -0.2 * k, 0, 0); }
      else if (e.kind === 'headDown') { A.turn('Neck', 0.3 * k, 0, 0); A.turn('Head', 0.25 * k, 0, 0); }
      else if (e.kind === 'follow') A.turn('Head', 0, 0.2 * sin(TAU * 0.5 * t) * k, 0); }
    A.holder.updateMatrixWorld(true);
    // measured points for the hands and the gaze (world)
    this._head = A.b.Head.getWorldPosition(V()); this._nose = A.b.Nose ? A.b.Nose.getWorldPosition(V()) : this._head.clone().add(V(0, -0.01, 0.06).applyQuaternion(A.b.Head.getWorldQuaternion(new THREE.Quaternion())));
    this._back = A.b.Spine.getWorldPosition(V()).add(V(0, 0.045, 0));
    return this.state;
  }
  headPoint() { return this._head.clone().add(V(0, 0.03, 0)); }
  nosePoint() { return this._nose.clone(); }
  backPoint() { return this._back.clone(); }
  rumpPoint() { return this.A.b.Hips.getWorldPosition(V()).add(V(0, 0.05, 0)); }
  /** the paws that bear weight and their heights (the checks: paws on supports, MOVE-16) */
  pawPoints() { const o = {}; for (const n of ['FrontPawL', 'FrontPawR', 'RearPawL', 'RearPawR']) if (this.A.b[n]) o[n] = this.A.pos(n); return o; }
}
void hypot; void abs; void breathCycles; void breathWave; void lerp;
