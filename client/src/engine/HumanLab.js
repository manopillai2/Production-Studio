// Human Motion Lab (projects/human-motion-lab/): short standalone movement tests of Mary and Joseph (cast v3) on the ep 59 neutral set.
// Opt-in: shot setting { humanLab: true } (SceneEngine.js). Delivered films never take this path.
//
// The lab plays the retargeted mocap AS CAPTURED on all 26 core bones (pelvis twist, spine counter-rotation, clavicles, arm swing,
// elbow bend, head bob), with root motion from the clip, instead of the natural stage's rebuilt body (planner legs + procedural
// pelvis + IK arms re-solved from the clip's hands). Only small corrections are layered on top:
//   - foot lock: per stance (clip contacts) the ankle is held at one world point, the correction blends between stances (no slide)
//   - armOut: a few degrees of upper-arm abduction so the cartoon arms swing past the wide robe instead of through it
//   - look: optional head/neck turn toward the partner, the camera, a prop (weights baked, never a snap)
//   - face: blinks, eye saccades, smile/brow mood, a talking mouth (morph targets of the v3 glb)
//   - secondary: robe panels, veil and hair on damped springs driven by the baked pelvis/head accelerations (larger gains than ep 58)
//   - props: seats placed under the baked pelvis, carried objects between the baked hands, the baby in the cradling arms
// Everything with memory is baked at create(); pose(t, camera) reads tables only (pure in t).
import * as THREE from 'three';
import { loadGLTF } from './three-common.js';
import { Manger58Stage } from './Manger58.js';
import { HumanTest59 } from './HumanTest59.js';
import { buildHumanTest59 } from './HumanTest59Set.js';
import { MotionLib } from './human/MotionLib.js';
import { NB, BONES, newPose, blendPoses, applyPose } from './human/Clip.js';
import { applySecondary } from './human/Secondary.js';
import { robeFollowsThighs, twistShare, gripAll } from './human/HumanBody.js';
import { reachPalm, palmAt } from './Manger58Hands.js'; // read-only use: palm anchors and the palm reach of the ep 58 cast
import { springBake, gauss, clamp, lerp, mj, hash, rng, seedOf } from './human/util.js';
import PERF from '../../../projects/human-motion-lab/performance-lab.json';

const NAMES = ['mary', 'joseph'];
const FPS = 30; const HZ2 = 60; const G = 9.81;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const stub = () => ({ group: new THREE.Group(), headPoint: V(0, 0.4, 0) });
const FULL = Object.fromEntries(BONES.map((b) => [b, 1]));
const MASKS = {
  upper: { Spine: 0.6, Spine1: 1, Spine2: 1, Neck: 1, Head: 1, LeftShoulder: 1, RightShoulder: 1, LeftArm: 1, RightArm: 1, LeftForeArm: 1, RightForeArm: 1, LeftHand: 1, RightHand: 1 },
  arms: { LeftShoulder: 1, RightShoulder: 1, LeftArm: 1, RightArm: 1, LeftForeArm: 1, RightForeArm: 1, LeftHand: 1, RightHand: 1 },
};
const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };

/** nlerp of quaternion arrays a[ao..] -> b[bo..] into out[o..] (hemisphere fixed) */
function nl(out, o, a, ao, b, bo, k) {
  let d = a[ao] * b[bo] + a[ao + 1] * b[bo + 1] + a[ao + 2] * b[bo + 2] + a[ao + 3] * b[bo + 3]; const s = d < 0 ? -1 : 1;
  let x = a[ao] + (b[bo] * s - a[ao]) * k, y = a[ao + 1] + (b[bo + 1] * s - a[ao + 1]) * k, z = a[ao + 2] + (b[bo + 2] * s - a[ao + 2]) * k, w = a[ao + 3] + (b[bo + 3] * s - a[ao + 3]) * k;
  d = Math.hypot(x, y, z, w) || 1; out[o] = x / d; out[o + 1] = y / d; out[o + 2] = z / d; out[o + 3] = w / d;
}

export class HumanLab extends HumanTest59 {
  /** opts: { load (cast-relative name -> scene), data (performance), lib, readJSON, libBase, only (scene ids to bake; others get a standing pose) } */
  static async create(opts = {}) {
    const perf = opts.data || PERF; const dir = 'v3/';
    const load = opts.load ? (n) => opts.load(`${dir}${n}`) : async (n) => (await loadGLTF(`/media/episode-58-cast/${dir}${n}.glb`)).scene;
    const set = buildHumanTest59({ props: [], paths: [] });
    const s = await Manger58Stage.create({ load, set, lamb: stub(), cow: stub() });
    Object.setPrototypeOf(s, HumanLab.prototype);
    s.lab = true; s.perf = perf; s.ground = () => 0; s.feetGround = s.ground; s.cast = 'v3';
    if (s.lantern) s.lantern.visible = false;
    let lib = opts.lib || null;
    if (!lib) lib = await MotionLib.load({ base: opts.libBase, readJSON: opts.readJSON });
    s.lib = lib; s._mir = new Map();
    let from = 0; s.scenes = perf.scenes.map((sc, i) => { const x = { ...sc, num: i + 1, from: sc.from ?? from }; from = x.from + sc.dur; return x; });
    s.total = from;
    const tb = Date.now(); s.buildProps(); s.bake(opts.only); s.bakeMs = Date.now() - tb;
    return s;
  }

  clip(id, mirror) {
    const c = this.lib.get(id); if (!c) throw new Error(`motion lab: clip ${id} is not in the library`);
    if (!mirror) return c; const k = `${id}:m`; if (!this._mir.has(k)) { const m = c.mirror(); m.mirrored = true; this._mir.set(k, m); } return this._mir.get(k);
  }

  // ------------------------------------------------------------------------------------------------ props
  buildProps() {
    const wood = new THREE.MeshStandardMaterial({ color: '#a8784a', roughness: 0.85 }); const dark = new THREE.MeshStandardMaterial({ color: '#7a5434', roughness: 0.9 });
    const box = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    this.props = {};
    for (const sc of this.scenes) for (const p of sc.props || []) {
      const g = new THREE.Group(); g.name = `lab_${sc.num}_${p.id}`; g.visible = false; this.group.add(g); const P = { def: p, group: g, scene: sc.num };
      const k = p.kind;
      if (k === 'chair' || k === 'bench') { // built at unit seat height 1 m; scaled at bake (seat top = the baked pelvis - sitH)
        const w = k === 'bench' ? 1.2 : 0.42, d = 0.36;
        P.inner = new THREE.Group(); g.add(P.inner); box(P.inner, w, 0.04, d, wood, 0, -0.02, 0);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(P.inner, 0.04, 1, 0.04, dark, sx * (w / 2 - 0.03), -0.5, sz * (d / 2 - 0.03));
        P.w = w; P.d = d; P.chairBack = k === 'chair';
        if (P.chairBack) { P.back = new THREE.Group(); g.add(P.back); box(P.back, w, 0.36, 0.03, wood, 0, 0.2, 0); for (const sx of [-1, 1]) box(P.back, 0.04, 0.4, 0.04, dark, sx * (w / 2 - 0.03), 0.18, 0); }
      }
      if (k === 'box') { const w = p.w ?? 0.3, h = p.h ?? 0.18, d = p.d ?? 0.22; box(g, w, h, d, new THREE.MeshStandardMaterial({ color: '#b07a44', roughness: 0.8 }), 0, h / 2, 0); box(g, w + 0.01, 0.02, d + 0.01, dark, 0, h, 0); P.h = h; P.w = w; P.d = d; P.grip = h * 0.55; }
      if (k === 'basket') { const r = p.r ?? 0.14, h = p.h ?? 0.14; const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.85, h, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#d8b878', roughness: 0.95, side: THREE.DoubleSide })); c.position.y = h / 2; c.castShadow = true; g.add(c);
        const bot = new THREE.Mesh(new THREE.CircleGeometry(r * 0.85, 20), c.material); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.005; g.add(bot);
        for (const [ax, az] of [[-0.04, 0.02], [0.045, -0.02], [0, 0.06]]) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshStandardMaterial({ color: '#c8503a', roughness: 0.6 })); a.position.set(ax, h - 0.03, az); g.add(a); }
        P.h = h; P.w = r * 2; P.d = r * 2; P.grip = h * 0.7; }
      if (k === 'step') { const w = p.w ?? 0.8, h = p.h ?? 0.12, d = p.d ?? 0.5; box(g, w, h, d, wood, 0, h / 2, 0); P.h = h; }
      if (k === 'pedestal') { P.h = 0; }
      if (k !== 'baby') { const ped = new THREE.Group(); this.group.add(ped); ped.visible = false; P.ped = ped; box(ped, 1, 1, 1, dark, 0, 0.5, 0); }
      this.props[`${sc.num}:${p.id}`] = P;
    }
  }

  // ------------------------------------------------------------------------------------------------ bake
  bake(only) {
    this.B = {};
    for (const sc of this.scenes) {
      this.B[sc.num] = {};
      for (const n of NAMES) this.B[sc.num][n] = this.bakePerson(sc, n, only && !only.includes(sc.id));
      this.bakeProps(sc);
    }
  }

  /** unwrapped root [x, z, yawDeg] of a clip at clip time u (leg units) */
  rootAt(c, u) {
    const R = c.root; if (!R.length) return [0, 0, 0];
    const at = (k) => {
      if (c.loop) { const N = c.loopLen(); const cy = Math.floor(k / N); const m = k - cy * N; const d = c.meta.rootDisplacement || [0, 0, 0]; const D = c.mirrored ? [-d[0], d[1], -d[2]] : d; const r = R[m]; return [r[0] + cy * D[0], r[1] + cy * D[1], r[2] + cy * D[2]]; }
      const r = R[clamp(k, 0, c.frames - 1)]; return [r[0], r[1], r[2]];
    };
    const fx = c.loop ? u * c.fps : clamp(u * c.fps, 0, c.frames - 1); const i = Math.floor(fx), kk = fx - i; const a = at(i), b = at(i + 1);
    return [lerp(a[0], b[0], kk), lerp(a[1], b[1], kk), lerp(a[2], b[2], kk)];
  }
  /** loop-seam drift fix (lab only): a looped capture whose last frame does not lead smoothly into the first makes a pelvis
   *  hitch once per cycle (walk_brisk: 1.4 cm). The excess jump e = (h0 - hLast) - (hLast - hPrev) is spread linearly over the
   *  cycle, so every step is normal size and the value at the wrap is unchanged. */
  seamFix(c, u, out) {
    if (!c.loop || !c.hips.length) return; const L = c.loopLen(); if (L < 4) return;
    let e = c._seam; if (!e) { const h = c.hips; e = c._seam = [0, 1, 2].map((k) => (h[0][k] - h[L - 1][k]) - (h[L - 1][k] - h[L - 2][k])); }
    const fx = ((c.frameAt(u) % L) + L) % L; const w = fx <= L - 1 ? fx / (L - 1) : L - fx;
    out.hips[1] += e[1] * (w - 0.5); // centred (half the shift either way); height only: x/z seams belong to the travel bookkeeping, and moving them makes planted feet creep
  }
  /** clip-local time of a track segment at scene time t */
  segU(sg, t) { return (sg.at || 0) + (t - sg.start) * (sg.rate || 1); }
  samplePose(sg, t, out) {
    const c = this.clip(sg.clip, sg.mirror); const u = this.segU(sg, t);
    if (sg.pingpong) c.samplePingPong(u, out, sg.amp ?? 1); else { c.sample(u, out, sg.amp ?? 1); this.seamFix(c, u, out); }
    if (sg.balance && !sg.pingpong) { // opt-in: the weak arm takes the strong arm's swing, mirrored and half a gait cycle later
      const strong = sg.balance.from || 'Left', weak = strong === 'Left' ? 'Right' : 'Left'; const mc = this.clip(sg.clip, !sg.mirror);
      const cyc = c.cycle && c.cycle.b > c.cycle.a ? (c.cycle.b - c.cycle.a) / c.fps : c.loopLen() / c.fps; const tmp = this._tmpB || (this._tmpB = newPose());
      mc.sample(u + cyc / 2, tmp, sg.amp ?? 1); const w = sg.balance.w ?? 1;
      for (const b0 of ['Shoulder', 'Arm', 'ForeArm', 'Hand']) { const b = BONES.indexOf(weak + b0); if (b >= 0) nl(out.q, b * 4, out.q, b * 4, tmp.q, b * 4, w); } }
    if (sg.upper) { const uc = this.clip(sg.upper.clip, sg.upper.mirror); const tmp = this._tmpU || (this._tmpU = newPose()); const uu = (sg.upper.at || 0) + (t - sg.start) * (sg.upper.rate || 1);
      if (sg.upper.pingpong) uc.samplePingPong(uu, tmp, 1); else uc.sample(uu, tmp, 1);
      const M = MASKS[sg.upper.mask || 'upper']; const w = sg.upper.w ?? 1;
      for (const [name, mw] of Object.entries(M)) { const b = BONES.indexOf(name); nl(out.q, b * 4, out.q, b * 4, tmp.q, b * 4, mw * w); } }
    return out;
  }

  bakePerson(sc, n, still) {
    const P = sc.people[n]; const A = this.actors[n]; const L = A.restPos.Hips.y; const F = Math.ceil(sc.dur * FPS) + 2;
    const track = still ? [{ clip: 'idle_stand_a', dur: sc.dur + 1, pingpong: true }] : P.track; let st = 0;
    // segments start where the previous one ends; the blend overlaps the previous one's tail. rateK (per person) slows a taller
    // person's travelling clips so two people of different leg length keep pace (cadence lower, same stride in leg lengths)
    const segs = track.map((x, i) => { const sg = { ...x, start: st, blend: i ? (x.blend ?? 0.4) : 0, rate: (x.rate ?? 1) * (x.noRateK ? 1 : (P.rateK ?? 1)) }; st += x.dur; return sg; });
    const T = { F, L, px: new Float32Array(F), pz: new Float32Array(F), H: new Float32Array(F), hips: new Float32Array(F * 3), q: new Float32Array(F * NB * 4), con: new Float32Array(F * 2), segs };
    let x = P.start[0], z = P.start[1], H = (P.heading || 0) * Math.PI / 180; const pa = newPose(), pb = newPose(), pc = newPose();
    const weights = (t) => { let i = 0; while (i + 1 < segs.length && segs[i + 1].start <= t) i++; if (i === 0) return [[segs[0], 1]]; const k = mj((t - segs[i].start) / Math.max(1e-3, segs[i].blend)); return k >= 1 ? [[segs[i], 1]] : [[segs[i - 1], 1 - k], [segs[i], k]]; };
    for (let f = 0; f < F; f++) {
      const t = f / FPS; const W = weights(t);
      if (f > 0) { // root motion: blended body-frame step of each active clip between t - dt and t
        let dx = 0, dz = 0, dy = 0; const t0 = t - 1 / FPS;
        for (const [sg, w] of W) { const c = this.clip(sg.clip, sg.mirror); const u1 = this.segU(sg, t), u0 = this.segU(sg, t0); if (sg.pingpong || (!c.loop && u0 >= c.duration)) continue; const r0 = this.rootAt(c, u0), r1 = this.rootAt(c, u1);
          const yy = -r0[2] * Math.PI / 180; const ex = r1[0] - r0[0], ez = r1[1] - r0[1]; dx += w * (ex * Math.cos(yy) + ez * Math.sin(yy)); dz += w * (-ex * Math.sin(yy) + ez * Math.cos(yy)); dy += w * (r1[2] - r0[2]) * Math.PI / 180; }
        const k = P.travelK ?? 1; dx *= L * k; dz *= L * k;
        x += dx * Math.cos(H) + dz * Math.sin(H); z += -dx * Math.sin(H) + dz * Math.cos(H); H += dy + (P.steer ? P.steer * Math.PI / 180 / FPS : 0);
      }
      T.px[f] = x; T.pz[f] = z; T.H[f] = H;
      const parts = W.map(([sg, w], j) => ({ pose: this.samplePose(sg, t, j ? pb : pa), w }));
      const pose = parts.length === 1 ? parts[0].pose : blendPoses(parts, pc);
      T.q.set(pose.q, f * NB * 4); T.hips.set(pose.hips, f * 3); T.con[f * 2] = pose.contacts[0]; T.con[f * 2 + 1] = pose.contacts[1];
    }
    // FK pass: ankles, pelvis, head, hands (world) per frame
    const rec = { ank: { Left: [], Right: [] }, hips: [], head: [], hands: [], thigh: { Left: [], Right: [] }, headQ: [] };
    for (let f = 0; f < F; f++) { this.applyFrame(A, T, f, 0, P, false); for (const s of ['Left', 'Right']) rec.ank[s].push(A.pos(`${s}Foot`)); rec.hips.push(A.pos('Hips')); rec.head.push(A.headPoint()); rec.hands.push(A.pos('LeftHand').add(A.pos('RightHand')).multiplyScalar(0.5)); }
    T.rec = rec;
    // foot lock: one world point per flat stance; the correction blends between stances (continuous)
    const ankH = A.restPos.LeftFoot.y; T.fix = {};
    for (const [s, ci] of [['Left', 0], ['Right', 1]]) {
      const c = Array.from({ length: F }, (_, f) => T.con[f * 2 + ci]); const st = []; let a = -1;
      // planted = flagged flat, or flagged rolling (0.5) while the heel is actually down (walk_brisk flags one foot only 0.5)
      for (let f = 0; f <= F; f++) { const on = f < F && (c[f] >= 0.9 || (c[f] >= 0.5 && rec.ank[s][f].y < ankH + 0.008)); if (on && a < 0) a = f; if (!on && a >= 0) { if (f - a >= 3) st.push([a, f - 1]); a = -1; } }
      const corr = new Float32Array(F * 3); const K = st.map(([a0, b0]) => { const m = V(); for (let f = a0; f <= b0; f++) m.add(rec.ank[s][f]); m.multiplyScalar(1 / (b0 - a0 + 1)); m.y = Math.max(ankH, Math.min(m.y, ankH + 0.004)); return { a: a0, b: b0, T: m }; });
      // the captures flag a foot flat a few frames after the heel is already down: grow each lock back to the frame the heel
      // reaches the floor (and on past the flag while the heel stays down), else the landing foot skates in at full swing speed
      const low = (f, h) => rec.ank[s][f].y < ankH + h;
      const spd = (f) => (f > 0 ? Math.hypot(rec.ank[s][f].x - rec.ank[s][f - 1].x, rec.ank[s][f].z - rec.ank[s][f - 1].z) * FPS : 0);
      const inLock = (f) => K.some((x2) => f >= x2.a && f <= x2.b);
      for (let k = 0; k < K.length; k++) { const lo = k ? K[k - 1].b + 3 : 0, hi = k < K.length - 1 ? K[k + 1].a - 3 : F - 1;
        while (K[k].a - 1 >= lo && K[k].a > st[k][0] - 10 && low(K[k].a - 1, 0.012) && spd(K[k].a - 1) < 0.35) K[k].a--;
        while (K[k].b + 1 <= hi && K[k].b < st[k][1] + 6 && low(K[k].b + 1, 0.006)) K[k].b++; }
      const cAt = (k, f) => K[k].T.clone().sub(rec.ank[s][f]);
      for (let f = 0; f < F; f++) {
        let v;
        if (!K.length) v = V();
        else { let k = K.findIndex((x2) => f <= x2.b); if (k < 0) v = cAt(K.length - 1, K.at(-1).b); else if (f >= K[k].a) v = cAt(k, f); else if (k === 0) v = cAt(0, K[0].a); else { const u = smooth((f - K[k - 1].b) / (K[k].a - K[k - 1].b)); v = cAt(k - 1, K[k - 1].b).lerp(cAt(k, K[k].a), u); } }
        if (P.lockY === false) v.y = 0;
        const yy = rec.ank[s][f].y + v.y; if (yy < ankH - 0.002) v.y += ankH - 0.002 - yy; // never under the floor
        // a free foot skimming the floor fast (the capture's late, flat landing) is lifted to a 1 cm swing: no skating on the ground
        if (!inLock(f)) { const k2 = clamp((spd(f) - 0.4) / 0.4, 0, 1); const y2 = rec.ank[s][f].y + v.y; if (k2 > 0 && y2 < ankH + 0.010) v.y += (ankH + 0.010 - y2) * k2; }
        corr.set([v.x, v.y, v.z], f * 3);
      }
      T.fix[s] = corr; T.stances = T.stances || {}; T.stances[s] = st;
    }
    // secondary: pelvis and head accelerations in the body frame -> damped springs at 60 Hz
    const n2 = (F - 1) * 2 + 1; const up = (arr) => Float32Array.from({ length: n2 }, (_, i) => { const a2 = arr[Math.floor(i / 2)], b2 = arr[Math.min(F - 1, Math.ceil(i / 2))]; return (a2 + b2) / 2; });
    const comp = (list, fn) => list.map(fn);
    const hx = up(comp(rec.hips, (p) => p.x)), hz = up(comp(rec.hips, (p) => p.z)), hy = up(comp(rec.hips, (p) => p.y)), Hh = up(Array.from(T.H));
    const ex = up(comp(rec.head, (p) => p.x)), ez = up(comp(rec.head, (p) => p.z));
    const acc = (s2) => { const v = new Float32Array(n2), a2 = new Float32Array(n2); for (let i = 1; i < n2; i++) v[i] = (s2[i] - s2[i - 1]) * HZ2; const vs = gauss(v, 0.03); for (let i = 1; i < n2; i++) a2[i] = (vs[i] - vs[i - 1]) * HZ2; return gauss(a2, 0.03); };
    const ax = acc(hx), az = acc(hz), ay = acc(hy), bx = acc(ex), bz = acc(ez);
    const aF = new Float32Array(n2), aL = new Float32Array(n2), hF = new Float32Array(n2), yawR = new Float32Array(n2);
    for (let i = 0; i < n2; i++) { const h = Hh[i]; aF[i] = ax[i] * Math.sin(h) + az[i] * Math.cos(h); aL[i] = ax[i] * Math.cos(h) - az[i] * Math.sin(h); hF[i] = bx[i] * Math.sin(h) + bz[i] * Math.cos(h); if (i) yawR[i] = (Hh[i] - Hh[i - 1]) * HZ2; }
    const S = { ...(this.perf.secondary || {}), ...(P.secondary || {}) }; const gain = S.gain ?? 2.2, fq = S.freq ?? 1.35, ze = S.zeta ?? 0.24;
    const drive = (a2, g) => Float32Array.from(a2, (v) => clamp(-v / G * g, -0.5, 0.5));
    T.sec = { hemFwd: springBake(drive(aF, gain), fq, ze), hemSide: springBake(drive(aL, gain), fq, ze), bounce: springBake(drive(ay, gain * 0.6), fq * 1.4, ze),
      veilFwd: springBake(drive(hF, gain * 0.9), fq * 0.85, ze), veilYaw: springBake(Float32Array.from(gauss(yawR, 0.06), (v) => clamp(-v * 0.16, -0.35, 0.35)), fq * 0.85, ze) };
    // face: blinks (every 2.2-5.5 s, some doubles) and eye saccades (a new small fixation every 0.4-2 s)
    const R = rng(seedOf(`${n}:${sc.id}:face`)); T.blinks = []; for (let t = 0.6 + R() * 1.5; t < sc.dur + 1; t += 2.2 + R() * 3.3) { T.blinks.push(t); if (R() < 0.15) T.blinks.push(t + 0.3); }
    T.sacc = []; for (let t = 0; t < sc.dur + 1; t += 0.4 + R() * 1.6) T.sacc.push([t, (R() - 0.5) * 0.5, (R() - 0.5) * 0.22]);
    // look weights (baked key track, min-jerk transitions)
    T.look = (P.look || []).map(([t, target, w = 1, d = 0.5]) => ({ t, target, w, d }));
    return T;
  }

  /** hands clear of the robe/cloak (opt-in perf `armClear`): the body around the hips is an elliptic cross-section per 5 cm band
   *  (half-width x, front z, back z in cm, measured from the skinned v3 meshes by projects/human-motion-lab/bodyw.mjs). When the
   *  hand point (wrist to middle knuckle) is inside it, the upper arm is abducted just enough to put it on the outside: the swing
   *  (forward/back) is untouched, the push is largest as the hand passes the hip and zero at the ends of the swing. */
  armClear(A, C) {
    const hipsQ = A.b.Hips.getWorldQuaternion(Q()).multiply(A.restQ.Hips.clone().invert()); const f = V(0, 0, 1).applyQuaternion(hipsQ);
    const inv = Q().setFromAxisAngle(V(0, 1, 0), -Math.atan2(f.x, f.z)); const m = C.margin ?? 0.03; const rows = C.rows;
    const at = (y) => { const b = clamp((y * 100 - rows[0][0]) / 5, 0, rows.length - 1); const i = Math.floor(b), j = Math.min(rows.length - 1, i + 1), u = b - i; return [1, 2, 3].map((c) => lerp(rows[i][c], rows[j][c], u) / 100); };
    for (const [s, sg] of [['Left', 1], ['Right', -1]]) {
      for (let it = 0; it < 2; it++) {
        const h = A.pos('Hips'); const loc = (n) => A.pos(n).sub(h).applyQuaternion(inv);
        // the wrist and the middle of the hand are both tested (a bent elbow brings the wrist in while the fingers are out front)
        const pts = [loc(`${s}Hand`)]; if (A.b[`${s}HandMiddle1`]) pts.push(loc(`${s}Hand`).add(loc(`${s}HandMiddle1`)).multiplyScalar(0.5));
        const side = Math.sign(loc(`${s}Arm`).x) || sg; let need = 0;
        for (const pt of pts) { if (pt.y * 100 < rows[0][0] - 5 || pt.y * 100 > rows.at(-1)[0] + 5) continue; const [wx, wf, wb] = at(pt.y); const ax = wx + m, az = (pt.z > 0 ? wf : wb) + m;
          const zz = pt.z / az; if (zz * zz >= 1) continue; need = Math.max(need, ax * Math.sqrt(1 - zz * zz) - pt.x * side); }
        if (need <= 0.002) break;
        const r = A.pos(`${s}Arm`).distanceTo(A.pos(`${s}Hand`)) + 0.04; const ang = Math.min((C.maxDeg ?? 25) * Math.PI / 180, need / r);
        A.turn(`${s}Arm`, 0, 0, sg * ang); A.holder.updateMatrixWorld(true);
      }
    }
  }
  /** phase-coupled elbow (opt-in perf `elbow: { base, k, min, max, w }`, degrees): the elbow bends with the same arm's forward
   *  swing, read from the played upper arm (sagittal angle in the pelvis-yaw frame, + forward), so it stays in sync with the clip:
   *  flexion = base + k * swing, clamped to [min, max], blended over the clip's own elbow by w. The forearm turns in the plane of
   *  the upper arm and the body's forward (the hand comes forward and up, the way a walking elbow bends). */
  elbowLayer(A, E, gate = 1) {
    const hq = A.b.Hips.getWorldQuaternion(Q()).multiply(A.restQ.Hips.clone().invert()); const f0 = V(0, 0, 1).applyQuaternion(hq); f0.y = 0; f0.normalize();
    const inv = Q().setFromAxisAngle(V(0, 1, 0), -Math.atan2(f0.x, f0.z)); const R = Math.PI / 180; const w = (E.w ?? 1) * gate;
    for (const s of ['Left', 'Right']) {
      const sh = A.pos(`${s}Arm`), el = A.pos(`${s}ForeArm`), wr = A.pos(`${s}Hand`); const u = el.clone().sub(sh).normalize(); const v = wr.clone().sub(el).normalize();
      const ul = u.clone().applyQuaternion(inv); const swing = Math.atan2(ul.z, -ul.y) / R;
      const want = clamp((E.base ?? 38) + (E.k ?? 0.9) * swing, E.min ?? 15, E.max ?? 65) * R;
      const n = u.clone().cross(f0); if (n.lengthSq() < 1e-6) continue; n.normalize();
      const target = u.clone().applyAxisAngle(n, want); const q = Q().setFromUnitVectors(v, target); const qi = Q().slerp(q, w);
      A.worldTurn(A.b[`${s}ForeArm`], qi); A.holder.updateMatrixWorld(true);
    }
  }
  /** pose an actor from baked frame f (+ fraction k toward f+1); full = with the corrections (foot lock, look, face, secondary) */
  applyFrame(A, T, f, k, P, full, t = 0, cam = null, n = null, sc = null) {
    const F = T.F; const i = clamp(f, 0, F - 1), j = Math.min(F - 1, i + 1);
    const x = lerp(T.px[i], T.px[j], k), z = lerp(T.pz[i], T.pz[j], k), H = lerp(T.H[i], T.H[j], k);
    A.place(V(x, 0, z), H, 0, 1);
    const pose = this._pose || (this._pose = newPose());
    for (let b = 0; b < NB; b++) nl(pose.q, b * 4, T.q, (i * NB + b) * 4, T.q, (j * NB + b) * 4, k);
    applyPose(A, pose, FULL);
    const L = T.L; const hx = lerp(T.hips[i * 3], T.hips[j * 3], k), hy = lerp(T.hips[i * 3 + 1], T.hips[j * 3 + 1], k), hz = lerp(T.hips[i * 3 + 2], T.hips[j * 3 + 2], k);
    A.shift('Hips', hx * L, hy * L, hz * L);
    const out = (P.armOut ?? 0) * Math.PI / 180; if (out) { A.turn('LeftArm', 0, 0, out); A.turn('RightArm', 0, 0, -out); }
    A.holder.updateMatrixWorld(true);
    if (P.elbow) { const a0 = Math.max(0, i - 3), b0 = Math.min(F - 1, i + 3); const sp = b0 > a0 ? Math.hypot(T.px[b0] - T.px[a0], T.pz[b0] - T.pz[a0]) * FPS / (b0 - a0) : 0; const g = clamp((sp - 0.15) / 0.3, 0, 1); if (g > 0) this.elbowLayer(A, P.elbow, g); } // only while travelling
    if (P.armClear) this.armClear(A, P.armClear);
    if (!full) return;
    // foot lock
    for (const s of ['Left', 'Right']) {
      const c = T.fix[s]; const cx = lerp(c[i * 3], c[j * 3], k), cy = lerp(c[i * 3 + 1], c[j * 3 + 1], k), cz = lerp(c[i * 3 + 2], c[j * 3 + 2], k);
      if (Math.abs(cx) + Math.abs(cy) + Math.abs(cz) < 2e-4) continue;
      const foot = A.b[`${s}Foot`]; const fq = foot.getWorldQuaternion(Q()); const toe = A.b[`${s}ToeBase`]; const tq = toe ? toe.getWorldQuaternion(Q()) : null;
      const hip = A.pos(`${s}UpLeg`), knee = A.pos(`${s}Leg`), ank = A.pos(`${s}Foot`); const target = ank.clone().add(V(cx, cy, cz));
      const n2 = ank.clone().sub(hip).normalize(); const pole = knee.clone().sub(hip); pole.addScaledVector(n2, -pole.dot(n2)); if (pole.lengthSq() < 1e-8) pole.copy(A.dir(0, 0, 1));
      A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, target, pole);
      foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(fq)); foot.updateMatrixWorld(true);
      if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(Q()).invert().multiply(tq)); toe.updateMatrixWorld(true); }
    }
    A.holder.updateMatrixWorld(true);
  }
  /** the look layer's target point and weight at t (read after BOTH bodies and the props are posed: pure, no order between people) */
  lookOf(T, n, t, cam) {
    if (!T.look.length) return null;
    // a new target is eased in from the previous look point over the key's duration (no snap of the head between targets)
    let w = 0, p = null; for (const L2 of T.look) { if (t < L2.t) break; const kk = mj((t - L2.t) / L2.d);
      if (L2.target) { const q = this.lookPoint(L2.target, n, cam); if (!q) continue; p = p && w > 1e-3 ? p.lerp(q, kk) : q; w = lerp(w, L2.w, kk); } else w = lerp(w, 0, kk); }
    return w > 1e-3 && p ? { p, w } : null;
  }
  lookPoint(target, n, cam) {
    if (Array.isArray(target)) return V(...target);
    if (target === 'camera') return cam ? cam.clone() : null;
    if (target === 'partner') return this.actors[n === 'mary' ? 'joseph' : 'mary'].headPoint().add(V(0, -0.08, 0));
    if (target === 'hands') return this.actors[n].pos('LeftHand').add(this.actors[n].pos('RightHand')).multiplyScalar(0.5);
    if (target === 'baby') return this.baby.group.getWorldPosition(V()).add(V(0, 0.1, 0));
    const P = this.props[`${this.cur?.num}:${target}`]; if (P) return P.group.getWorldPosition(V()).add(V(0, (P.h || 0.2) * 0.6, 0));
    return null;
  }

  /** seats, objects and their pedestals: positions from the baked bodies (pure tables) */
  bakeProps(sc) {
    for (const p of sc.props || []) {
      const P = this.props[`${sc.num}:${p.id}`]; const T = this.B[sc.num][p.who || 'mary']; const A = this.actors[p.who || 'mary'];
      if (p.kind === 'chair' || p.kind === 'bench') {
        // the lowest pelvis inside the seated window
        const [a, b] = (p.window || [0, sc.dur]).map((s) => Math.round(s * FPS)); let fb = a; for (let f = a; f <= Math.min(b, T.F - 1); f++) if (T.rec.hips[f].y < T.rec.hips[fb].y) fb = f;
        const hp = T.rec.hips[fb]; const H = T.H[fb]; const sitH = p.sitH ?? 0.075; const top = Math.max(0.12, hp.y - sitH);
        const back = p.back ?? 0.05; const off = p.offset || [0, 0];
        P.group.position.set(hp.x - Math.sin(H) * back + Math.cos(H) * off[0], 0, hp.z - Math.cos(H) * back - Math.sin(H) * off[0]); P.group.rotation.set(0, H, 0);
        P.inner.position.y = top; for (const c of P.inner.children) if (c.geometry?.parameters?.height === 1) { c.scale.y = top; c.position.y = -top / 2; }
        if (P.back) P.back.position.set(0, top, -P.d / 2 + 0.015);
        P.seat = { top, at: P.group.position.clone(), H }; continue;
      }
      if (p.kind === 'box' || p.kind === 'basket') {
        // carried between the hands in [from, to]; before: resting where the hands meet it at `from`; after: where they leave it at `to`
        // from/to: scene seconds, or { low: [a, b] } = the frame where the hands are lowest inside [a, b] (the grip / the release)
        const low = (w) => { const [a, b] = w.map((x2) => Math.round(x2 * FPS)); let fb = a; for (let f = a; f <= Math.min(b, T.F - 1); f++) if (T.rec.hands[f].y < T.rec.hands[fb].y) fb = f; return fb / FPS; };
        P.from = p.from?.low ? low(p.from.low) : (p.from ?? 0); P.to = p.to?.low ? low(p.to.low) : (p.to ?? sc.dur);
        const fA = Math.round(P.from * FPS), fB = Math.round(P.to * FPS);
        const rest = (f) => { const h = T.rec.hands[clamp(f, 0, T.F - 1)]; const y = Math.max(0, h.y - P.grip - (p.dy ?? 0)); return { x: h.x, y, z: h.z, H: T.H[clamp(f, 0, T.F - 1)] }; };
        P.restA = p.restA ? { x: p.restA[0], y: 0, z: p.restA[1], H: 0 } : rest(fA); P.restB = p.restB === 'carry' ? null : rest(fB);
        P.pedA = P.restA.y > 0.02 ? P.restA : null; P.pedB = P.restB && P.restB.y > 0.02 ? P.restB : null;
        if (p.hold === 'sides') { // the object frame the clip's hands define at the grip and at the release (see holdFrame)
          const who = p.who || 'mary'; const at = (f) => { this.applyFrame(A, T, f, 0, sc.people[who], false); return this.holdFrame(A, P); };
          P.restA = at(fA); P.restB = at(fB); for (const r of [P.restA, P.restB]) { r.y = Math.max(0, r.y); } }
      }
      if (p.kind === 'step') { const T0 = this.B[sc.num][p.who || 'mary']; P.group.position.set(p.at[0], 0, p.at[1]); P.group.rotation.set(0, (p.ry || 0) * Math.PI / 180, 0); void T0; }
    }
  }

  // ------------------------------------------------------------------------------------------------ one frame
  sceneAt(t) { let s = this.scenes[0]; for (const x of this.scenes) if (t >= x.from - 1e-6) s = x; return s; }
  pose(t, camera) {
    const sc = this.sceneAt(t); this.cur = sc; const u = clamp(t - sc.from, 0, sc.dur + 0.99); const fx = u * FPS; const f = Math.floor(fx), k = fx - f;
    const cam = camera?.position ? camera.position.clone() : null; this.t = u; this.filmT = t;
    for (const P of Object.values(this.props)) { P.group.visible = P.scene === sc.num; if (P.ped) P.ped.visible = false; }
    this.baby.group.visible = false;
    for (const n of NAMES) this.applyFrame(this.actors[n], this.B[sc.num][n], f, k, sc.people[n], true, u, cam, n, sc);
    if (sc.holdHands) { this.holdHands(sc, u); if (this.holdW(sc, u) < 0.999) for (const n of NAMES) if (sc.people[n].armClear) this.armClear(this.actors[n], sc.people[n].armClear); } // hands that are letting go keep clear of the robe
    this.group.updateMatrixWorld(true);
    this.placeProps(sc, u); this.holdObjects(sc, u); this.group.updateMatrixWorld(true);
    const looks = {}; for (const n of NAMES) looks[n] = this.lookOf(this.B[sc.num][n], n, u, cam);
    for (const n of NAMES) if (looks[n]) { this.actors[n].look(looks[n].p, looks[n].w); this.actors[n].holder.updateMatrixWorld(true); }
    for (const n of NAMES) { const A = this.actors[n]; for (const [s, m] of [['Left', 1], ['Right', -1]]) { twistShare(A, s); gripAll(A, s, m, this.gripOf(sc, n, s, u)); } }
    for (const n of NAMES) this.faceLab(n, sc, u, f, k);
    this.sec = {}; for (const n of NAMES) this.sec[n] = this.secondaryLab(n, sc, u);
    this.group.updateMatrixWorld(true);
  }
  gripOf(sc, n, side, u) { let g = 0.18; for (const p of sc.props || []) if ((p.who || 'mary') === n && (p.kind === 'box' || p.kind === 'basket')) { const P = this.props[`${sc.num}:${p.id}`]; g = Math.max(g, (p.hold === 'sides' ? 0.3 : 0.5) * mj((u - P.from + 0.3) / 0.3) * (1 - mj((u - P.to) / 0.3))); } if (sc.holdHands?.[n] === side) g = Math.max(g, 0.45 * this.holdW(sc, u)); return g; }
  holdW(sc, u) { const h = sc.holdHands; return mj((u - h.from) / 0.5) * (1 - mj((u - h.to) / 0.5)); }
  /** both inner hands meet half way (two-bone IK, elbow kept on its side) */
  holdHands(sc, u) {
    const w = this.holdW(sc, u); if (w < 1e-3) return; const a = this.actors.mary, b = this.actors.joseph; const sa = sc.holdHands.mary, sb = sc.holdHands.joseph;
    a.holder.updateMatrixWorld(true); b.holder.updateMatrixWorld(true);
    const pa = a.pos(`${sa}Hand`), pb = b.pos(`${sb}Hand`); const M = pa.clone().lerp(pb, sc.holdHands.at ?? 0.5); // at: where the hands meet, 0 = at Mary, 1 = at Joseph M.y = Math.min(M.y, (a.pos(`${sa}Arm`).y + b.pos(`${sb}Arm`).y) / 2 - 0.25);
    for (const [A, s, p] of [[a, sa, pa], [b, sb, pb]]) { const tgt = p.clone().lerp(M, w); const el = A.pos(`${s}ForeArm`).sub(A.pos(`${s}Arm`)); A.ik(`${s}Arm`, `${s}ForeArm`, `${s}Hand`, tgt, el.add(V(0, -0.3, 0))); }
  }
  /** held object frame from the two palms (opt-in prop `hold: 'sides'`): centred between the palms, its width axis along the
   *  palm-to-palm line (palms on opposite sides), facing the body's forward, the sides gripped at 55% of its height */
  holdFrame(A, P) {
    const L = palmAt(A, 'Left'), R = palmAt(A, 'Right'); const C = L.clone().add(R).multiplyScalar(0.5); const a = R.clone().sub(L); a.y = 0;
    if (a.lengthSq() < 1e-6) a.copy(A.dir(-1, 0, 0)); a.normalize(); let fwd = a.clone().cross(V(0, 1, 0)); if (fwd.dot(A.dir(0, 0, 1)) < 0) fwd.negate();
    const gy = P.grip; return { x: C.x, y: C.y - gy, z: C.z, H: Math.atan2(fwd.x, fwd.z), gy };
  }
  /** both palms on the object's opposite sides, palms facing in, fingers down the side; weight in before the lift, out after the
   *  release (the hands meet the resting object, carry it, and leave it where it was put down) */
  holdObjects(sc, u) {
    for (const p of sc.props || []) {
      if (p.hold !== 'sides') continue; const P = this.props[`${sc.num}:${p.id}`]; const A = this.actors[p.who || 'mary'];
      const w = mj((u - P.from + 0.4) / 0.4) * (1 - mj((u - P.to) / 0.4)); if (w < 1e-3) continue;
      const fr = u < P.from ? P.restA : u > P.to ? P.restB : this.holdFrame(A, P);
      if (u >= P.from && u <= P.to) { P.group.position.set(fr.x, fr.y, fr.z); P.group.rotation.set(0, fr.H, 0); }
      const fwd = V(Math.sin(fr.H), 0, Math.cos(fr.H)); const ax = V(0, 1, 0).cross(fwd).normalize(); const C = V(fr.x, fr.y + fr.gy, fr.z);
      const half = P.w / 2 + 0.004; // the palm anchor is on the palm skin: 4 mm off the side
      for (const [s, m] of [['Left', 1], ['Right', -1]]) {
        const sideSign = Math.sign(palmAt(A, s).sub(C).dot(ax)) || (s === 'Left' ? -1 : 1); const out = ax.clone().multiplyScalar(sideSign);
        const tgt = C.clone().addScaledVector(out, half); const n = out.clone().negate(); const f = fwd.clone().multiplyScalar(0.55).add(V(0, -0.85, 0)).normalize();
        const pole = A.pos(`${s}ForeArm`).sub(A.pos(`${s}Arm`)).add(out.clone().multiplyScalar(0.3)).add(V(0, -0.2, 0));
        reachPalm(A, s, m, tgt, n, f, w, pole);
      }
      A.holder.updateMatrixWorld(true);
    }
  }
  placeProps(sc, u) {
    for (const p of sc.props || []) {
      const P = this.props[`${sc.num}:${p.id}`]; if (!P) continue;
      if (p.kind === 'baby') { const A = this.actors[p.who || 'mary']; const hm = A.pos('LeftHand').add(A.pos('RightHand')).multiplyScalar(0.5); const ch = A.pos('Spine2'); const g = this.baby.group;
        const pos = hm.lerp(ch, p.toChest ?? 0.35).add(V(0, p.dy ?? 0.02, 0)); const hq = A.b.Spine2.getWorldQuaternion(Q()).multiply(A.restQ.Spine2.clone().invert()); const fw = V(0, 0, 1).applyQuaternion(hq); const yaw = Math.atan2(fw.x, fw.z);
        g.position.copy(pos); g.quaternion.setFromEuler(new THREE.Euler(0, yaw + Math.PI * (p.headLeft === false ? 0 : 1), p.tilt ?? 0.25, 'YXZ')); g.visible = true; g.updateMatrixWorld(true); this.baby.set?.({ eyes: 0, smile: 0.3, breathe: u }); continue; }
      if (p.kind !== 'box' && p.kind !== 'basket') continue;
      const A = this.actors[p.who || 'mary']; const from = P.from, to = P.to;
      if (u >= from && u <= to) { const hm = A.pos('LeftHand').add(A.pos('RightHand')).multiplyScalar(0.5); const H = Math.atan2(A.dir(0, 0, 1).x, A.dir(0, 0, 1).z); P.group.position.set(hm.x, hm.y - P.grip - (p.dy ?? 0), hm.z); P.group.rotation.set(0, H, 0); }
      else { const r = u < from ? P.restA : P.restB || P.restA; P.group.position.set(r.x, r.y, r.z); P.group.rotation.set(0, r.H, 0); if (r.y > 0.02 && P.ped) { P.ped.visible = true; P.ped.position.set(r.x, 0, r.z); P.ped.rotation.set(0, r.H, 0); P.ped.scale.set((P.w || 0.3) + 0.08, r.y, (P.d || 0.25) + 0.08); } }
    }
  }
  /** drawn face: blinks, saccades, mood, talking mouth (v3 morph targets) */
  faceLab(n, sc, u, f, k) {
    const A = this.actors[n]; const T = this.B[sc.num][n]; const P = sc.people[n]; const F = P.face || {}; const mood = (key, d = 0) => { const v = F[key]; if (Array.isArray(v)) { let x = d; for (const [t, val, dd = 0.6] of v) { if (u < t) break; x = lerp(x, val, mj((u - t) / dd)); } return x; } return v ?? d; };
    let blink = 0; for (const b of T.blinks) { const d = u - b; if (d < -0.06 || d > 0.2) continue; blink = Math.max(blink, d < 0 ? 1 + d / 0.06 : d < 0.05 ? 1 : 1 - (d - 0.05) / 0.15); }
    let ey = 0, ep = 0; for (let i = 0; i < T.sacc.length; i++) { const [t0, y, p] = T.sacc[i]; if (u < t0) break; const pr = i ? T.sacc[i - 1] : T.sacc[0]; const kk = smooth((u - t0) / 0.05); ey = lerp(pr[1], y, kk); ep = lerp(pr[2], p, kk); }
    const eyeK = mood('eyes', 1); ey *= eyeK; ep *= eyeK; ey += mood('eyeYaw', 0); ep += mood('eyePitch', 0);
    const talk = (P.talk || []).reduce((a, [x, y]) => Math.max(a, mj((u - x) / 0.15) * (1 - mj((u - y) / 0.15))), 0);
    const sm = clamp(mood('smile', n === 'mary' ? 0.4 : 0.3) * (1 - talk * 0.3)); const sad = mood('sad', 0), fear = mood('fear', 0);
    const w = { eyeBlinkLeft: blink, eyeBlinkRight: blink, cheekSquintLeft: 0.1 + sm * 0.35, cheekSquintRight: 0.1 + sm * 0.35, browInnerUp: clamp(0.06 + sad * 0.7 + fear * 0.6 + mood('brow', 0)), browOuterUpLeft: clamp(0.08 + fear * 0.6 + mood('brow', 0)), browOuterUpRight: clamp(0.08 + fear * 0.6 + mood('brow', 0)),
      mouthSmileLeft: sm, mouthSmileRight: sm * 0.97, mouthFrownLeft: sad * 0.7, mouthFrownRight: sad * 0.7, eyeWideLeft: fear * (1 - blink), eyeWideRight: fear * (1 - blink), jawOpen: fear * 0.25 + mood('jaw', 0), eyeSquintLeft: 0.05 * (1 - blink), eyeSquintRight: 0.05 * (1 - blink) };
    if (talk > 0.01) { const rate = 4.1; const kk = Math.floor(u * rate); const ph = u * rate - kk; const gap = hash(Math.floor(u * 1.3), 61) < 0.22 ? 0.15 : 1; const open = talk * gap * (0.18 + 0.32 * hash(kk, 7)) * Math.sin(Math.PI * ph); const vis = ['viseme_aa', 'viseme_O', 'viseme_E', 'viseme_I', 'viseme_U'][Math.floor(hash(kk, 11) * 5)]; w.jawOpen = Math.max(w.jawOpen, open); w[vis] = open * 1.6; }
    // eye look: the v3 morphs move the iris/pupil only ~3.5 mm at weight 1, so the lab lets them go to 1.6 (set after A.face, which caps at 1)
    const gain = mood('eyeGain', 3.0); const look = {}; if (ey > 0) look.eyeLookLeft = gain * ey; else look.eyeLookRight = -gain * ey; if (ep > 0) look.eyeLookDown = gain * ep; else look.eyeLookUp = -gain * ep;
    for (const kk of Object.keys(w)) w[kk] = clamp(w[kk] || 0); void f; void k; A.face(w);
    for (const m of A.morphs) { const D2 = m.morphTargetDictionary, I = m.morphTargetInfluences; for (const [kk, v] of Object.entries(look)) if (kk in D2) I[D2[kk]] = clamp(v, 0, 1.6) * (1 - blink); }
  }
  secondaryLab(n, sc, u) {
    const A = this.actors[n]; const T = this.B[sc.num][n]; const x = clamp(u * HZ2, 0, T.sec.hemFwd.length - 1); const i = Math.floor(x), j = Math.min(T.sec.hemFwd.length - 1, i + 1), k = x - i;
    const s = {}; for (const [key, a] of Object.entries(T.sec)) s[key] = a[i] + (a[j] - a[i]) * k;
    // the knees push the front panels (thigh forward of the pelvis, rad), the bounce lifts the hem
    const kn = {}; const Z = A.dir(0, 0, 1); for (const side of ['Left', 'Right']) { const d = A.pos(`${side}Leg`).sub(A.pos(`${side}UpLeg`)).normalize(); kn[side] = Math.max(0, Math.atan2(d.dot(Z), -d.y)) * 0.9; }
    robeFollowsThighs(A); s.hemFwd += s.bounce * 0.3; s.hasBones = applySecondary(A, s, kn); return s;
  }

  // ------------------------------------------------------------------------------------------------ checks
  collision() {
    const contacts = []; const add = (a, aPart, from, to, b, reason, depth = 4) => contacts.push({ a, aPart, b, from, to, maxDepthCm: depth, reason });
    for (const sc of this.scenes) for (const p of sc.props || []) {
      const who = p.who || 'mary'; const f = sc.from;
      if (p.kind === 'chair' || p.kind === 'bench') add(who, 'body', f + (p.window?.[0] ?? 0), f + (p.window?.[1] ?? sc.dur), `set:lab_${sc.num}_${p.id}`, `lab ${sc.num}: ${who} sits on the ${p.kind}`, 2);
      if (p.kind === 'box' || p.kind === 'basket') add(who, 'hand|forearm', f + this.props[`${sc.num}:${p.id}`].from - 0.3, f + this.props[`${sc.num}:${p.id}`].to + 0.3, `set:lab_${sc.num}_${p.id}`, `lab ${sc.num}: ${who} holds the ${p.kind}`, 2);
      if (p.kind === 'baby') add(who, 'hand|forearm', f, f + sc.dur, 'set:manger58Baby', `lab ${sc.num}: ${who} carries the baby`);
    }
    for (const sc of this.scenes) if (sc.holdHands) add('mary', 'hand', sc.from + sc.holdHands.from, sc.from + sc.holdHands.to, 'joseph', `lab ${sc.num}: Mary and Joseph hold hands`, 2);
    return { contacts };
  }
}
