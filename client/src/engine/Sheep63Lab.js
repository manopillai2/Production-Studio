// Episode 63 "Baa Baa Black Sheep": the Motion Lab baseline for a whole film (MOVE-15, HUMAN-MOTION-RULES.md rule 1).
// A COPY of Manger61Lab.js (never edited) with ONE addition: a SEATED person (spec.seat; Granny on her bench). The seated idle / acts are
// played as captured; the root never travels (act root travel is dropped), the pelvis is carried to the seat (seat.pelvisY, seat.xz) by a
// constant offset measured at the first frame, and the legs are placed by IK (thighs forward over the seat edge, feet on the support at
// seat.feet) instead of the foot lock (the capture's chair-sit legs are for a low chair: with the pelvis on the bench they would reach
// through the plank; Rose60Lab.benchLegs does the same for ep 60). Everything else is the ep 61 Lab: nothing damped (rule 2).
// A generalisation of HumanLab.js (copied, never edited): the retargeted mocap is played AS CAPTURED on all 26 core bones, with
// the clip's own root motion, for any number of people over the whole song (one baked timeline per person instead of short lab
// scenes). What is new against the Lab:
//   - a person's timeline is compiled from events (walk along a route, turn, full-body act, upper-body layer, idle change), not a
//     hand-written track; idles fill every gap (pingpong, per-person offsets, so nobody is frozen);
//   - walks FOLLOW A ROUTE: the clip's forward root distance (its own speed profile: start, cruise, stop) is laid along the route's
//     polyline. The total is rescaled once per walk so the walker arrives exactly at the mark (k = route / captured distance; the
//     checks report k, ~1 = the capture's own stride). Heading = the route's tangent with the walk's turn-rate cap (MOVE-02);
//   - turns on the spot are the Lab turn clips (90 / 180, mirrored by side) with their root yaw scaled to the angle asked for: the
//     steps stay as captured, only the total angle changes;
//   - cadence per person: rateK = sqrt(L_ref / L) (Froude similarity) on locomotion clips, so a 0.21 m-leg toddler steps at the
//     cadence his legs give and reaches the story speeds with his own short stride; gestures play at gestureK (default 1);
//   - the floor is the set's ground(x, z) (bridge deck, ramps), not 0.
// Layered on top, exactly as the Lab: per-stance foot lock (no slide), armOut / armClear (a few degrees of abduction past the
// clothes; swing untouched), look, face, cloth springs from the baked pelvis/head accelerations. NO limits, padding, smoothing or
// clamps on the capture (rule 2). Everything with memory is baked at create(); applyFrame() reads tables (pure in t).
import * as THREE from 'three';
import { NB, BONES, newPose, blendPoses, applyPose } from './human/Clip.js';
import { springBake, gauss, clamp, lerp, mj, rng, seedOf } from './human/util.js';
import { warpLegs, warpTables, feetApartPlanted, bakeLayers, applyLayers } from './Sheep63Gait.js'; // v2-locomotion

export const FPS = 30; const HZ2 = 60; const G = 9.81; const D2R = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const FULL = Object.fromEntries(BONES.map((b) => [b, 1]));
export const MASKS = {
  upper: { Spine: 0.6, Spine1: 1, Spine2: 1, Neck: 1, Head: 1, LeftShoulder: 1, RightShoulder: 1, LeftArm: 1, RightArm: 1, LeftForeArm: 1, RightForeArm: 1, LeftHand: 1, RightHand: 1 },
  arms: { LeftShoulder: 1, RightShoulder: 1, LeftArm: 1, RightArm: 1, LeftForeArm: 1, RightForeArm: 1, LeftHand: 1, RightHand: 1 },
  right: { RightShoulder: 1, RightArm: 1, RightForeArm: 1, RightHand: 1 },
  left: { LeftShoulder: 1, LeftArm: 1, LeftForeArm: 1, LeftHand: 1 },
  spine: { Spine: 1, Spine1: 1, Spine2: 1 },
  head: { Neck: 1, Head: 1 },
};
const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** nlerp of quaternion arrays a[ao..] -> b[bo..] into out[o..] (hemisphere fixed) (as HumanLab) */
export function nl(out, o, a, ao, b, bo, k) {
  let d = a[ao] * b[bo] + a[ao + 1] * b[bo + 1] + a[ao + 2] * b[bo + 2] + a[ao + 3] * b[bo + 3]; const s = d < 0 ? -1 : 1;
  const x = a[ao] + (b[bo] * s - a[ao]) * k, y = a[ao + 1] + (b[bo + 1] * s - a[ao + 1]) * k, z = a[ao + 2] + (b[bo + 2] * s - a[ao + 2]) * k, w = a[ao + 3] + (b[bo + 3] * s - a[ao + 3]) * k;
  d = Math.hypot(x, y, z, w) || 1; out[o] = x / d; out[o + 1] = y / d; out[o + 2] = z / d; out[o + 3] = w / d;
}

/** the first clip id of a list the library has ('id:m' = mirrored); null if none */
export function pickClip(lib, ids) { for (const id of [].concat(ids)) if (id && lib.get(String(id).replace(/:m$/, ''))) return id; return null; }

/** a polyline route [[x, z], ...] with arc-length lookup */
export class Route {
  constructor(pts) {
    this.p = pts.filter((q, i) => i === 0 || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > 1e-4); this.s = [0];
    for (let i = 1; i < this.p.length; i++) this.s.push(this.s[i - 1] + Math.hypot(this.p[i][0] - this.p[i - 1][0], this.p[i][1] - this.p[i - 1][1]));
    this.len = this.s.at(-1);
  }
  at(s) {
    const P = this.p; if (P.length < 2) return [P[0][0], P[0][1]]; const x = clamp(s, 0, this.len); let i = 1; while (i < P.length - 1 && this.s[i] < x) i++;
    const k = (x - this.s[i - 1]) / Math.max(1e-6, this.s[i] - this.s[i - 1]); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)];
  }
  /** heading (rad, 0 = +z) of travel around s, looking `ahead` m forward (corners are rounded, not snapped) */
  heading(s, ahead = 0.35) {
    if (this.len < 1e-4) return null; const a = this.at(Math.max(0, Math.min(s, this.len - 0.05) - 0.05)), b = this.at(Math.min(this.len, s + ahead));
    const dx = b[0] - a[0], dz = b[1] - a[1]; if (Math.hypot(dx, dz) < 1e-4) return null; return Math.atan2(dx, dz);
  }
}

/** the body cross-section around the hips (half-width x, front z, back z per 5 cm band, cm), measured on the skinned meshes at rest
 *  (as projects/human-motion-lab/bodyw.mjs): the hands' clearance ellipse for armClear. Arms, hands, head, hair and veil excluded. */
export function measureRows(A, from = -25, to = 20, bones = null) {
  A.holder.updateMatrixWorld(true); const h = A.pos('Hips'); const rows = {}; const p = V();
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh || !o.visible) return; const P = o.geometry.attributes.position; const sw = o.geometry.attributes.skinWeight, si = o.geometry.attributes.skinIndex; const names = o.skeleton.bones.map((b) => b.name);
    if (/sleeve|veil|hair|beard|curl|ear|brow|eye|lash|mouth|nose|head|neck|hat|pompom|hand|braid|bow|knot|loop|tuft|bun|lock/i.test(o.name)) return;
    for (let i = 0; i < P.count; i++) {
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; const bn = names[si.getComponent(i, k)];
      if (bones ? !bones.test(bn) : /(Arm|Hand|Shoulder|Neck|Head|Veil|Hair)/.test(bn)) continue;
      o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld); A.holder.worldToLocal(p); p.y -= h.y - A.holder.position.y;
      const band = Math.round(p.y / 0.05) * 5; if (band < from || band > to) continue; const r = rows[band] || (rows[band] = [band, 0, 0, 0]);
      r[1] = Math.max(r[1], Math.abs(p.x) * 100); r[2] = Math.max(r[2], p.z * 100); r[3] = Math.max(r[3], -p.z * 100);
    }
  });
  return Object.values(rows).sort((a, b) => a[0] - b[0]).map((r) => r.map((v) => +v.toFixed(1)));
}

export class LabCast {
  /** lib: MotionLib; ground(x, z) -> y */
  constructor(lib, ground = () => 0) { this.lib = lib; this.ground = ground; this._mir = new Map(); this.B = {}; this.report = {}; }

  clip(id) {
    const m = /:m$/.test(id); const base = id.replace(/:m$/, ''); const c = this.lib.get(base); if (!c) throw new Error(`sheep63 lab: clip ${base} is not in the library`);
    if (!m) return c; if (!this._mir.has(base)) { const x = c.mirror(); x.mirrored = true; this._mir.set(base, x); } return this._mir.get(base);
  }
  /** total root forward distance (legs) and yaw (deg) of a clip between clip times u0 and u1 */
  rootSpan(id, u0, u1) { const c = this.clip(id); const a = this.rootAt(c, u0), b = this.rootAt(c, u1); return { d: Math.hypot(b[0] - a[0], b[1] - a[1]), yaw: b[2] - a[2] }; }
  /** unwrapped root [x, z, yawDeg] of a clip at clip time u (leg units) (as HumanLab.rootAt) */
  rootAt(c, u) {
    const R = c.root; if (!R.length) return [0, 0, 0];
    const at = (k) => {
      if (c.loop) { const N = c.loopLen(); const cy = Math.floor(k / N); const m = k - cy * N; const d = c.meta.rootDisplacement || [0, 0, 0]; const D = c.mirrored ? [-d[0], d[1], -d[2]] : d; const r = R[m]; return [r[0] + cy * D[0], r[1] + cy * D[1], r[2] + cy * D[2]]; }
      const r = R[clamp(k, 0, c.frames - 1)]; return [r[0], r[1], r[2]];
    };
    const fx = c.loop ? u * c.fps : clamp(u * c.fps, 0, c.frames - 1); const i = Math.floor(fx), kk = fx - i; const a = at(i), b = at(i + 1);
    return [lerp(a[0], b[0], kk), lerp(a[1], b[1], kk), lerp(a[2], b[2], kk)];
  }
  /** loop-seam height fix (as HumanLab.seamFix) */
  seamFix(c, u, out) {
    if (!c.loop || !c.hips.length) return; const L = c.loopLen(); if (L < 4) return;
    let e = c._seam; if (!e) { const h = c.hips; e = c._seam = [0, 1, 2].map((k) => (h[0][k] - h[L - 1][k]) - (h[L - 1][k] - h[L - 2][k])); }
    const fx = ((c.frameAt(u) % L) + L) % L; const w = fx <= L - 1 ? fx / (L - 1) : L - fx; out.hips[1] += e[1] * (w - 0.5);
  }
  segU(sg, t) { return (sg.at || 0) + (t - sg.start) * (sg.rate || 1); }
  samplePose(sg, t, out) {
    const c = this.clip(sg.clip); const u = this.segU(sg, t);
    if (sg.pingpong) c.samplePingPong(u, out, 1); else { c.sample(u, out, 1); this.seamFix(c, u, out); }
    return out;
  }

  // ------------------------------------------------------------------------------------------------ compile
  /** events -> contiguous segments. spec: { start: [x, z, headingDeg], L (leg = hips height), rateK, gestureK, walkClip, stopClip,
   *  startClip, idle: [ids], events: [...], end }.  Event kinds (t in song seconds):
   *    { walk: t, to: [[x, z]...], clip?, face?: deg }  turn to the route first (a turn clip), walk, stop at the last point
   *    { turn: t, to: deg }                               a turn on the spot (clip), skipped under 25 deg (weight shift only)
   *    { act: t, clip, dur, at?, rate?, blend? }          a full-body one-shot (gesture, crouch, bow, pick, place)
   *    { idle: t, clip }                                  change the idle (pingpong) from t on
   *    { upper: t, clip, dur, at?, rate?, mask?, w?, edge? }  an upper-body layer over whatever the body does (carry, hold the baby)
   *  Returns { segs, walks, turns, uppers, log } with planned times; a walk that cannot arrive before `by` is logged. */
  compile(name, spec) {
    const lib = this.lib; const L = spec.L; const rk = spec.rateK ?? 1; const gk = spec.gestureK ?? 1; const end = spec.end;
    const walkClip = pickClip(lib, spec.walkClip || ['walk_brisk']); const startClip = pickClip(lib, spec.startClip || ['start_walk_b', 'start_walk']); const stopClip = pickClip(lib, spec.stopClip || ['stop_walk']);
    const idles = (spec.idle || ['idle_stand_a']).map((x) => pickClip(lib, x)).filter(Boolean); const R = rng(seedOf(`${name}:idle`));
    const ev = [...(spec.events || [])].map((e, i) => ({ ...e, i, t: e.walk ?? e.turn ?? e.act ?? e.idle ?? e.upper })).sort((a, b) => a.t - b.t || a.i - b.i);
    const segs = []; const walks = []; const turns = []; const uppers = []; const log = [];
    let t = 0; let pos = [spec.start[0], spec.start[1]]; let H = spec.start[2] * D2R; let idle = idles[0]; const idle0 = idle;
    // v2-locomotion: turns step at the person's own rate (turnK), the walk's stride is retargeted (strideK: the route is laid at strideK x
    // the captured distance, Sheep63Gait.warpLegs scales the steps to match); idles play at a per-person rate from a per-person offset over
    // the whole clip, and long gaps alternate with a second idle clip (idleAlt): no two people sway in phase, no 4.6 s loop seen over and over
    const rT = spec.turnK ?? rk; const sK = spec.strideK ?? 1; const iR = spec.idleRate ?? 1; const alt = spec.idleAlt ? pickClip(lib, spec.idleAlt) : null; let nFill = 0;
    // v2-locomotion (FACE stream: Teo's hips 57 deg in 2 frames at 3:13.5, Ama upright from a 66 deg bow in 2 frames at 1:49.8): an idle fill
    // shorter than its own blend (0.13 s, 0.07 s) cut the blend chain (act -> idle -> turn: the turn blends only from the idle): the act
    // now holds its last pose to the next event instead (a held clip; a pingpong act still gets the idle)
    const fillIdle = (to) => { if (to - t < 0.05) return; const lastS = segs.at(-1); if (spec.gait && to - t < 0.6 && lastS && lastS.kind !== 'idle' && !lastS.pingpong) { lastS.dur += to - t; t = to; return; } const id = alt && to - t > 4 && idle === idle0 && (nFill++ % 2 === 1) ? alt : idle; /* V1 validation: the alternate stand idle only replaces the default idle, never a seated one */ segs.push({ clip: id, dur: to - t, pingpong: true, at: spec.gait ? this.calmAt(id, R) : R() * 3, rate: iR, blend: 0.5, kind: 'idle' }); t = to; };
    const turnSegs = (to, fromWalk = false) => { // a turn on the spot to heading `to` (rad); returns its duration
      const need = wrap(to - H); if (Math.abs(need) < (spec.softTurn ? (fromWalk ? 75 : 45) : 25) * D2R) { H = to; return 0; } /* v3 (user item 5): a relaxed child does not pivot for a small change: the walk's own capped turn (turnRate) or the head and eyes take it */
      const big = Math.abs(need) > 130 * D2R; const ids = need > 0 ? (big ? ['turn_180_L', 'turn_180_R:m'] : ['turn_in_place_90_L', 'turn_in_place_90_R:m']) : (big ? ['turn_180_R', 'turn_180_L:m'] : ['turn_in_place_90_R', 'turn_in_place_90_L:m']);
      const id = pickClip(lib, ids); if (!id) { H = to; return 0; }
      const c = this.clip(id); const rate = rT; const dur = c.duration / rate; const tw = { id: turns.length, to, from: H, seg: segs.length };
      segs.push({ clip: id, dur, rate, blend: 0.35, kind: 'turn', turn: tw.id }); turns.push(tw); t += dur; H = to; return dur;
    };
    for (const e of ev) {
      if (e.t > t + 0.05) fillIdle(e.t); else if (e.t < t - 0.05) log.push(`${name}: event at ${e.t.toFixed(2)} starts late at ${t.toFixed(2)} (previous action still running)`);
      if (e.idle != null) { idle = pickClip(lib, e.clip) || idle; continue; }
      if (e.upper != null) { const id = pickClip(lib, e.clip); if (id) uppers.push({ clip: id, start: e.t, dur: e.dur, at: e.at || 0, rate: (e.rate ?? 1) * gk, mask: e.mask || 'upper', w: e.w ?? 1, edge: e.edge ?? 0.5, pingpong: e.pingpong ?? !this.clip(id).loop }); else log.push(`${name}: upper clip ${e.clip} missing`); continue; }
      if (e.turn != null) { turnSegs(e.to * D2R); continue; }
      if (e.act != null) {
        const id = pickClip(lib, e.clip); if (!id) { log.push(`${name}: act clip ${[].concat(e.clip).join('|')} missing at ${e.t}`); continue; }
        if (e.face != null) turnSegs(e.face * D2R);
        const c = this.clip(id); const rate = (e.rate ?? 1) * gk; const dur = e.dur ?? (c.duration - (e.at || 0)) / Math.abs(rate);
        segs.push({ clip: id, dur, at: e.at || 0, rate, blend: e.blend ?? 0.45, kind: 'act', pingpong: !!e.pingpong }); t += dur; continue;
      }
      if (e.walk != null) {
        const pts = [pos, ...e.to]; const route = new Route(pts); if (route.len < 0.03) { pos = e.to.at(-1); continue; }
        const h0 = route.heading(0.05, 0.5); if (h0 != null && !e.side && !e.noTurn) turnSegs(h0, true); /* ep 63: side: a shuffle along a rail, the body keeps its heading (no turn, a few steps) */
        const rkW = e.rate ?? rk, sKW = e.strideK ?? sK; /* RUN 18 Dec: a run event sets its own playback rate / stride (the route speed = the run clip's own pace x the child's leg) */ const wc = pickClip(lib, e.clip) || walkClip; const c = this.clip(wc); const v = this.rootSpan(wc, 0, c.duration).d / c.duration * rkW * sKW; // legs per scene second (v2-locomotion: x the stride retarget)
        const lenL = route.len / L; const w = { id: walks.length, pts, len: route.len, from: t, segs: [], side: !!e.side };
        const sc = this.clip(startClip), pc = this.clip(stopClip);
        const dS = this.rootSpan(startClip, 0.5, sc.duration).d * sK, dP = this.rootSpan(stopClip, 0.4, pc.duration).d * sK;
        if (lenL > dS + dP + v * 0.6 && !e.short && !e.side && (spec.startStop !== false || e.ss)) { // MOTION 19 Dec: e.ss = a run that takes off with the start clip and stops with the stop clip (feet stayed planted)
          const tS = (sc.duration - 0.5) / rk, tP = (pc.duration - 0.4) / rk; const tL = Math.max(0.6, (lenL - dS - dP) / v);
          w.segs.push(segs.length); segs.push({ clip: startClip, dur: tS, at: 0.5, rate: rk, blend: 0.4, kind: 'walk', walk: w.id });
          w.segs.push(segs.length); segs.push({ clip: wc, dur: tL, at: 0, rate: e.ss ? rkW : rk, blend: e.ss ? 0.5 : 0.4, kind: 'walk', walk: w.id });
          w.segs.push(segs.length); segs.push({ clip: stopClip, dur: tP, at: 0.4, rate: rk, blend: 0.4, kind: 'walk', walk: w.id }); t += tS + tL + tP;
        } else { // a few steps: the cruise clip alone, blended in and out of the idle
          const tL = Math.max(0.7, lenL / v + 0.35); w.segs.push(segs.length); segs.push({ clip: wc, dur: tL, at: e.at ?? 0.15, rate: rkW, blend: e.blend ?? 0.35, kind: 'walk', walk: w.id, short: true }); t += tL;
        }
        w.to = t; w.clip = wc; walks.push(w); pos = e.to.at(-1);
        if (e.by != null && t > e.by + 0.05) log.push(`${name}: walk ${w.id} (${route.len.toFixed(2)} m from ${e.t}) arrives ${t.toFixed(2)}, after ${e.by}`);
        const last = route.heading(route.len, 0.2); if (last != null && !e.side) H = Math.atan2(Math.sin(last), Math.cos(last));
        if (e.face != null) turnSegs(e.face * D2R);
      }
    }
    fillIdle(end + 1);
    return { segs, walks, turns, uppers, log, end };
  }

  // ------------------------------------------------------------------------------------------------ bake
  /** bake one person over [0, end]: pose tables, root (route-following walks, scaled turn clips), FK record, foot lock, springs, face */
  bake(name, A, spec, opts = {}) {
    const plan = this.compile(name, spec); const L = spec.L; const F = Math.ceil(plan.end * FPS) + 2; let st = 0;
    const bk = spec.blendK ?? 1; /* V1 validation: Teo's walk / turn / idle blends are longer (the captured clips differ in chest and head yaw by 60 deg: a 0.4 s blend whipped the head 450 deg/s) */
    const segs = plan.segs.map((x, i) => { const sg = { ...x, start: st, blend: i ? (x.blend ?? 0.4) * (x.kind === 'act' ? 1 : bk) : 0 }; st += x.dur; return sg; });
    const T = { F, L, name, px: new Float32Array(F), pz: new Float32Array(F), H: new Float32Array(F), hips: new Float32Array(F * 3), q: new Float32Array(F * NB * 4), con: new Float32Array(F * 2), segs, plan, spec };
    const pa = newPose(), pb = newPose(), pc = newPose(), pu = newPose();
    let si = 0; const weights = (t) => { while (si + 1 < segs.length && segs[si + 1].start <= t) si++; const i = si; if (i === 0) return [[segs[0], 1]]; const k = mj((t - segs[i].start) / Math.max(1e-3, segs[i].blend)); return k >= 1 ? [[segs[i], 1]] : [[segs[i - 1], 1 - k], [segs[i], k]]; };
    // pass 1: blended pose per frame (+ upper layers), and the root motion of each frame split by owner (walk distance, turn yaw)
    const fwd = new Float32Array(F), wOf = new Int16Array(F).fill(-1), yaw = new Float32Array(F), tOf = new Int16Array(F).fill(-1); const aF = new Float32Array(F), aS = new Float32Array(F), aY = new Float32Array(F); // acts keep their own captured root travel (a step in a crouch, a turn in a gesture)
    const wW = new Float32Array(F); // v2-locomotion: the walk's blend weight per frame (stride retarget and gait layers fade with it)
    for (let f = 0; f < F; f++) {
      const t = f / FPS; const W = weights(t); for (const [sg, w] of W) if (sg.walk != null) wW[f] += w;
      if (f > 0) { const t0 = t - 1 / FPS;
        for (const [sg, w] of W) { const c = this.clip(sg.clip); const u1 = this.segU(sg, t), u0 = this.segU(sg, t0); if (sg.pingpong || (!c.loop && u0 >= c.duration)) continue; const r0 = this.rootAt(c, u0), r1 = this.rootAt(c, u1);
          if (sg.walk != null) { const yy = -r0[2] * D2R; const ex = r1[0] - r0[0], ez = r1[1] - r0[1]; fwd[f] += w * Math.max(0, -ex * Math.sin(yy) + ez * Math.cos(yy)); wOf[f] = sg.walk; }
          if (sg.turn != null) { yaw[f] += w * (r1[2] - r0[2]) * D2R; tOf[f] = sg.turn; }
          if (sg.kind === 'act') { const yy = r0[2] * D2R; const ex = r1[0] - r0[0], ez = r1[1] - r0[1]; aF[f] += w * (ex * Math.sin(yy) + ez * Math.cos(yy)); aS[f] += w * (ex * Math.cos(yy) - ez * Math.sin(yy)); aY[f] += w * (r1[2] - r0[2]) * D2R; } } }
      const parts = W.map(([sg, w], j) => ({ pose: this.samplePose(sg, t, j ? pb : pa), w })); const pose = parts.length === 1 ? parts[0].pose : blendPoses(parts, pc);
      for (const up of plan.uppers) { // upper-body layers (carry, hold the baby): faded in/out over `edge` s, masked bones only
        const w = up.w * mj((t - up.start) / up.edge) * (1 - mj((t - (up.start + up.dur - up.edge)) / up.edge)); if (w <= 1e-3) continue;
        const uc = this.clip(up.clip); const uu = up.at + (t - up.start) * up.rate; if (up.pingpong) uc.samplePingPong(uu, pu, 1); else uc.sample(uu, pu, 1);
        for (const [bn, mw] of Object.entries(MASKS[up.mask] || MASKS.upper)) { const b = BONES.indexOf(bn); nl(pose.q, b * 4, pose.q, b * 4, pu.q, b * 4, mw * w); }
      }
      T.q.set(pose.q, f * NB * 4); T.hips.set(pose.hips, f * 3); T.con[f * 2] = pose.contacts[0]; T.con[f * 2 + 1] = pose.contacts[1];
    }
    // pass 2: root. Walks: the captured distance laid along the route, rescaled so the walk ends on its mark; turns: yaw scaled to the angle asked
    const capD = plan.walks.map((w) => { let s = 0; for (let f = 0; f < F; f++) if (wOf[f] === w.id) s += fwd[f]; return s * L; }); // captured distance (m)
    const kW = plan.walks.map(() => 1); // set when the walk starts: the route is laid from where the body really is then (an act may have stepped)
    const sumYaw = plan.turns.map((tw) => { let s = 0; for (let f = 0; f < F; f++) if (tOf[f] === tw.id) s += yaw[f]; return s; });
    let x = spec.start[0], z = spec.start[1], H = spec.start[2] * D2R; const most = (spec.turnRate ?? 90) * D2R / FPS; let cur = -1, route = null, s = 0; let tScale = null, tCur = -1;
    this.report[name] = { walks: [], turns: [], log: plan.log };
    for (let f = 0; f < F; f++) {
      if (wOf[f] >= 0) {
        if (wOf[f] !== cur) { cur = wOf[f]; const w = plan.walks[cur]; route = new Route([[x, z], ...w.pts.slice(1)]); s = 0; w.restarts = (w.restarts || 0) + 1; kW[cur] = capD[cur] > 1e-6 ? route.len / capD[cur] : 1; w.len = route.len; }
        s += fwd[f] * L * kW[cur]; const p = route.at(s); x = p[0]; z = p[1];
        const want = route.heading(s); if (want != null && s < route.len - 0.02 && !plan.walks[cur].side) H += Math.max(-most, Math.min(most, wrap(want - H)));
      } else if (tOf[f] >= 0) {
        if (tOf[f] !== tCur) { tCur = tOf[f]; const tw = plan.turns[tCur]; tScale = Math.abs(sumYaw[tCur]) > 1e-4 ? wrap(tw.to - H) / sumYaw[tCur] : 0; this.report[name].turns.push({ at: +(f / FPS).toFixed(2), deg: +(wrap(tw.to - H) / D2R).toFixed(0), scale: +tScale.toFixed(2) }); }
        H += yaw[f] * tScale;
      } else { cur = -1; tCur = -1; if (!spec.seat && (aF[f] || aS[f] || aY[f])) { const fw = aF[f] * L, sd = aS[f] * L; x += fw * Math.sin(H) + sd * Math.cos(H); z += fw * Math.cos(H) - sd * Math.sin(H); H += aY[f]; } }
      T.px[f] = x; T.pz[f] = z; T.H[f] = H;
    }
    this.report[name].walks = plan.walks.map((w, i) => ({ id: w.id, clip: w.clip, from: +w.from.toFixed(2), to: +w.to.toFixed(2), len: +w.len.toFixed(2), k: +kW[i].toFixed(3), mps: +(w.len / Math.max(0.1, w.to - w.from)).toFixed(2) }));
    if (spec.seat) this.seatFit(A, T, spec); // ep 63: the pelvis to the bench (constant offset), the legs by IK
    warpTables(T, wW, wOf, kW, spec.gait); // v2-locomotion: the stride retarget (and the toddler's wide base) per frame, used by the FK pass
    T.wW = wW;
    // FK pass: ankles, pelvis, head, hands (world) per frame, raw (no corrections); v2-locomotion: the legs with the stride retarget, the pelvis yaw
    const rec = { ank: { Left: [], Right: [] }, toe: { Left: [], Right: [] }, hips: [], head: [], hands: [], hipYaw: new Float32Array(F) }; const qh = Q(), fv = V();
    for (let f = 0; f < F; f++) { this.applyFrame(A, T, f, 0, spec, false); for (const sd of ['Left', 'Right']) { rec.ank[sd].push(A.pos(`${sd}Foot`)); rec.toe[sd].push(A.b[`${sd}ToeBase`] ? A.pos(`${sd}ToeBase`) : A.pos(`${sd}Foot`)); } rec.hips.push(A.pos('Hips')); rec.head.push(A.pos('Head')); rec.hands.push(A.pos('LeftHand').add(A.pos('RightHand')).multiplyScalar(0.5));
      A.b.Hips.getWorldQuaternion(qh).multiply(A.restQ.Hips.clone().invert()); fv.set(0, 0, 1).applyQuaternion(qh); rec.hipYaw[f] = Math.atan2(fv.x, fv.z); }
    T.rec = rec;
    T.wOf = wOf; T.tOf = tOf;
    if (spec.seat) this.seatLock(T); else this.footLock(A, T, spec);
    if (spec.feetGap && !spec.seat) { if (spec.gait) feetApartPlanted(this, A, T, spec.feetGap); else this.feetApart(A, T, spec.feetGap); } // v2-locomotion: held per stance (no slide)
    if (spec.gait) bakeLayers(this, A, T, wW); // v2-locomotion: weight over the stance foot, counter-rotation, breathing, turn anticipation
    this.springs(A, T, spec, opts.secondary || {});
    const R = rng(seedOf(`${name}:face`)); T.blinks = []; for (let t = 0.6 + R() * 1.5; t < plan.end + 1; t += 2.2 + R() * 3.3) { T.blinks.push(t); if (R() < 0.15) T.blinks.push(t + 0.3); }
    T.sacc = []; for (let t = 0; t < plan.end + 1; t += 0.4 + R() * 1.6) T.sacc.push([t, (R() - 0.5) * 0.5, (R() - 0.5) * 0.22]);
    this.B[name] = T; return T;
  }

  /** per-stance world lock of the ankles (as HumanLab.bakePerson), on the set's floor */
  footLock(A, T, spec) {
    const F = T.F; const rec = T.rec; const ankH = A.restPos.LeftFoot.y; T.fix = {}; T.stances = {}; const gr = (p) => this.ground(p.x, p.z);
    for (const [s, ci] of [['Left', 0], ['Right', 1]]) {
      const c = Array.from({ length: F }, (_, f) => T.con[f * 2 + ci]); const st = []; let a = -1;
      // V1 validation (MOVE-01): while a person stands / sits still (an idle, a held crouch) both feet are one planted stance for the whole of it:
      // the captured idle's weight shifts lift and re-plant the feet (10 cm drift over 37 s, 35-110 deg of flat-foot yaw), a still person's feet do not travel
      const sitF = new Uint8Array(F); for (const sg of T.segs) if (/sit/.test(String(sg.clip || ''))) { const f0 = Math.max(0, Math.round(sg.start * FPS)), f1 = Math.min(F - 1, Math.round((sg.start + sg.dur) * FPS)); for (let f = f0; f <= f1; f++) sitF[f] = 1; } // seated: the foot is not flattened
      T.sitF = sitF; /* r8: feetApart leaves the seated frames alone (the seated feet are pinned) */
      const hold = new Uint8Array(F); if (spec.holdIdle) for (const sg of T.segs) if ((sg.kind === 'idle' && !/sit/.test(String(sg.clip || ''))) || (sg.kind === 'act' && (Math.abs(sg.rate ?? 1) < 0.1))) { const f0 = Math.max(0, Math.round((sg.start + 0.15 * (sg.blend || 0)) * FPS)), f1 = Math.min(F - 1, Math.round((sg.start + sg.dur + (sg.kind === 'act' ? 2.0 : 0)) * FPS)); /* r7: a held act's stand-up (toe lifting, the heel turning) keeps the planted foot flat and still for 0.9 s more */ for (let f = f0; f <= f1; f++) hold[f] = 1; }
      // V1 validation (MOVE-01 / MOVE-16): a turn on the spot is STEPPED: the feet take turns (one lifts and re-plants, the other holds its place)
      // instead of both pivoting flat for the whole clip (the captured turn clips flag both feet down throughout); ~50 deg a step
      const off = new Uint8Array(F);
      if (spec.holdIdle) for (const sg of T.segs) if (sg.kind === 'turn') { const tw = T.plan.turns[sg.turn]; const ang = Math.abs(Math.atan2(Math.sin(tw.to - tw.from), Math.cos(tw.to - tw.from))) / D2R; const N = Math.max(2, Math.ceil(ang / 50));
        const f0 = Math.max(0, Math.round((sg.start + 0.35 * (sg.blend || 0)) * FPS)), f1 = Math.min(F - 1, Math.round((sg.start + sg.dur) * FPS)); const Pn = (f1 - f0) / N; const first = Math.sin(tw.to - tw.from) > 0 ? 0 : 1;
        for (let f = f0; f <= f1; f++) hold[f] = 1;
        for (let i = 0; i < N; i++) if (((i + first) % 2) === ci) for (let f = Math.round(f0 + (i + 0.12) * Pn); f <= Math.round(f0 + (i + 0.88) * Pn) && f <= f1; f++) { off[f] = 1; hold[f] = 0; c[f] = 0; } }
      for (let f = 0; f <= F; f++) { const on = f < F && !off[f] && (hold[f] || c[f] >= 0.9 || (c[f] >= 0.5 && rec.ank[s][f].y < gr(rec.ank[s][f]) + ankH + 0.008)); if (on && a < 0) a = f; if (!on && a >= 0) { if (f - a >= 3) st.push([a, f - 1]); a = -1; } }
      const corr = new Float32Array(F * 3);
      // v2-locomotion (gait report 17 Dec: planted feet slid 3-9 cm through long stances that span a stop, a scaled turn and the idle,
      // e.g. Ama 100-160 s, Joseph 0-72 s; the target was the MEAN ankle of the whole stance, out of the leg's reach at its ends):
      // a stance in which the foot turns (> 12 deg, a pivot) is locked at the BALL of the foot (the toe joint stays, the ankle swings round
      // it as captured: how people pivot); and a stance is split where its lock point has drifted 3 cm, with a small re-plant (5 frames,
      // the foot lifted 6 mm) in between, so every lock is within reach and no planted foot slides
      const pivots = [];
      if (spec.gait && rec.toe && !globalThis.S63_NO_PIVOT) { const yawAt = (f) => Math.atan2(rec.toe[s][f].x - rec.ank[s][f].x, rec.toe[s][f].z - rec.ank[s][f].z); const out = [];
        for (const [a0, b0] of st) { let turn = 0; const y0 = yawAt(a0); for (let f = a0; f <= b0; f++) turn = Math.max(turn, Math.abs(Math.atan2(Math.sin(yawAt(f) - y0), Math.cos(yawAt(f) - y0)))); const piv = turn > 12 * D2R && !spec.holdIdle;
          const P = (f) => (piv ? rec.toe[s][f] : rec.ank[s][f]); let a1 = a0, ref = P(a0);
          let nh = 0; for (let f = a0; f <= b0; f++) nh += hold[f]; const thr = nh > 0.7 * (b0 - a0 + 1) ? 0.30 : 0.03; for (let f = a0; f <= b0 && b0 - a0 > 30; f++) { /* only long stances (standing, turning): a walking step is never split */ if (Math.hypot(P(f).x - ref.x, P(f).z - ref.z) > thr) { if (f - 1 - a1 >= 2) { out.push([a1, f - 1]); pivots.push(piv); } a1 = f + 5; if (a1 > b0) break; ref = P(a1); f = a1; } }
          if (a1 <= b0 - 2) { out.push([a1, b0]); pivots.push(piv); } }
        st.length = 0; st.push(...out); }
      const K = st.map(([a0, b0], i) => { const piv = !!pivots[i]; const m = V(); for (let f = a0; f <= b0; f++) m.add(piv ? rec.toe[s][f] : rec.ank[s][f]); m.multiplyScalar(1 / (b0 - a0 + 1)); const g = gr(m); if (!piv && !sitF[a0]) m.y = Math.max(g + ankH, Math.min(m.y, g + ankH + 0.004)); return { a: a0, b: b0, T: m, piv }; });
      const low = (f, h) => rec.ank[s][f].y < gr(rec.ank[s][f]) + ankH + h;
      const spd = (f) => (f > 0 ? Math.hypot(rec.ank[s][f].x - rec.ank[s][f - 1].x, rec.ank[s][f].z - rec.ank[s][f - 1].z) * FPS : 0);
      for (let k = 0; k < K.length; k++) { const lo = k ? K[k - 1].b + 3 : 0, hi = k < K.length - 1 ? K[k + 1].a - 3 : F - 1;
        while (K[k].a - 1 >= lo && K[k].a > st[k][0] - 10 && !off[K[k].a - 1] && low(K[k].a - 1, 0.012) && spd(K[k].a - 1) < 0.35) K[k].a--;
        while (K[k].b + 1 <= hi && K[k].b < st[k][1] + 6 && !off[K[k].b + 1] && low(K[k].b + 1, 0.006)) K[k].b++; }
      if (spec.holdIdle) for (let k = 1; k < K.length; k++) { const A0 = K[k - 1], B0 = K[k]; if (B0.a - A0.b <= 10 && !!A0.piv === !!B0.piv && ((hold[A0.b] && hold[B0.a]) || (!globalThis.S63_NOMERGE && Math.hypot(B0.T.x - A0.T.x, B0.T.z - A0.T.z) < 0.04 && B0.a - A0.b <= 5)) && Math.hypot(B0.T.x - A0.T.x, B0.T.z - A0.T.z) < 0.045) { B0.T = A0.T.clone(); B0.merged = true; } } // r8: the planted foot of a held pose keeps ONE place through the clip changes (1.4 cm shift at the stand-up)
      /* fixer D: a re-plant that moves the lock point more than 4 cm gets a real swing (>= 9 frames, 0.3 s): a 0.1 s hop of 8-9 cm kept the foot 'planted' to the validator (Nico 136.3 s, turn -> crouch) */
      if (spec.holdIdle && !globalThis.S63_NOREPLANT) for (let k = 1; k < K.length; k++) { const A0 = K[k - 1], B0 = K[k]; if (sitF[A0.a] || sitF[B0.a]) continue; const D = Math.hypot(B0.T.x - A0.T.x, B0.T.z - A0.T.z); const gap = B0.a - A0.b; if (D > 0.04 && gap < 9 && A0.b - A0.a > 14) A0.b = Math.max(A0.a + 8, B0.a - 9); }
      const inLock = new Uint8Array(F); for (const x of K) for (let f = x.a; f <= x.b; f++) inLock[f] = 1;
      const cAt = (k, f) => { if (!K[k].piv) return K[k].T.clone().sub(rec.ank[s][f]); const a = rec.ank[s][f], o = rec.toe[s][f]; const g = gr(a); return V(K[k].T.x - (o.x - a.x) - a.x, Math.max(g + ankH, a.y) - a.y, K[k].T.z - (o.z - a.z) - a.z); }; let kk = 0;
      const split = new Uint8Array(K.length); for (let k = 1; k < K.length; k++) split[k] = K[k].a - K[k - 1].b <= 6 ? 1 : 0; // re-plants made by the split
      for (let f = 0; f < F; f++) {
        let v; while (kk < K.length && K[kk].b < f) kk++;
        if (!K.length) v = V(); else if (kk >= K.length) v = cAt(K.length - 1, K.at(-1).b); else if (f >= K[kk].a) v = cAt(kk, f); else if (kk === 0) v = cAt(0, K[0].a); else { const u = smooth((f - K[kk - 1].b) / (K[kk].a - K[kk - 1].b)); v = cAt(kk - 1, K[kk - 1].b).lerp(cAt(kk, K[kk].a), u); if (split[kk]) v.y += 0.006 * Math.sin(Math.PI * u)
          // V1 validation: a swinging toddler foot clears the floor by only ~1.5 cm (the adult capture x 0.3) = "planted" to the check: lift the swing 3 cm in walks and steps
          if (spec.holdIdle && !sitF[f] && K[kk].a - K[kk - 1].b >= 2 && (Math.hypot(K[kk].T.x - K[kk - 1].T.x, K[kk].T.z - K[kk - 1].T.z) > 0.008 || hold[K[kk - 1].b] || hold[K[kk].a])) v.y += (spec.swingLift ?? 0.055) * ((hold[K[kk - 1].b] || hold[K[kk].a]) && K[kk].a - K[kk - 1].b <= 20 ? 1.7 : 1) * Math.pow(Math.sin(Math.PI * u), 0.12); }
        if (spec.lockY === false) v.y = 0;
        const g = gr(rec.ank[s][f]); const yy = rec.ank[s][f].y + v.y; if (yy < g + ankH - 0.002) v.y += g + ankH - 0.002 - yy;
        if (!inLock[f]) { const k2 = clamp((spd(f) - 0.4) / 0.4, 0, 1); const y2 = rec.ank[s][f].y + v.y; if (k2 > 0 && y2 < g + ankH + 0.010) v.y += (g + ankH + 0.010 - y2) * k2; }
        corr.set([v.x, v.y, v.z], f * 3);
      }
      /* fixer D: toe-off: for up to 8 frames after a stance the ball of the foot stays planted while the heel rises (a swing that drags the toe 2-3 cm over the floor read as a slide); crossfaded into the swing over 3 frames */
      if (globalThis.S63_TOEPIN && spec.holdIdle && rec.toe) for (let k = 0; k < K.length; k++) { const b = K[k].b; if (sitF[b] || K[k].piv) continue; const nx = k + 1 < K.length ? K[k + 1].a : F; if (nx - b < 4) continue; { let hm = 0; for (let f = b + 1; f < Math.min(nx, b + 9); f++) { const o = rec.toe[s][f]; if (o.y > gr(o) + 0.022 + 0.014) break; hm = Math.max(hm, rec.ank[s][f].y - gr(rec.ank[s][f]) - ankH); } if (hm < 0.025) continue; } const Tt = { x: rec.toe[s][b].x + corr[b * 3], z: rec.toe[s][b].z + corr[b * 3 + 2] }; let last = -1;
        for (let f = b + 1; f < Math.min(nx, b + 9); f++) { const o = rec.toe[s][f], a = rec.ank[s][f]; if (o.y > gr(o) + 0.022 + 0.014) break; corr[f * 3] = Tt.x - (o.x - a.x) - a.x; corr[f * 3 + 2] = Tt.z - (o.z - a.z) - a.z; last = f; }
        if (last > 0) for (let d = 1; d <= 3; d++) { const f = last + d; if (f >= nx) break; const w = d / 4; const sw = [corr[f * 3], corr[f * 3 + 2]]; const pin = [Tt.x - (rec.toe[s][f].x - rec.ank[s][f].x) - rec.ank[s][f].x, Tt.z - (rec.toe[s][f].z - rec.ank[s][f].z) - rec.ank[s][f].z]; corr[f * 3] = pin[0] * (1 - w) + sw[0] * w; corr[f * 3 + 2] = pin[1] * (1 - w) + sw[1] * w; } }
      // V1 validation: a planted foot keeps its yaw (no flat spin); in the swing it turns to the captured yaw. fyaw = the world yaw correction per frame
      if (spec.holdIdle) { const yT = new Float32Array(F), yW = new Float32Array(F); const yawAt = (f) => Math.atan2(rec.toe[s][f].x - rec.ank[s][f].x, rec.toe[s][f].z - rec.ank[s][f].z); let lastB = -1, lastY = 0;
        for (let k = 0; k < K.length; k++) { const y0 = K[k].merged && lastB >= 0 ? lastY /* fixer D: a re-plant of the same held foot keeps its yaw (a 23 deg flat snap at the re-plant read as a flat spin) */ : yawAt(K[k].a); for (let f = lastB + 1; f < K[k].a; f++) { if (lastB < 0) continue; yT[f] = lastY; yW[f] = 1 - smooth((f - lastB) / Math.max(1, K[k].a - lastB)); } for (let f = K[k].a; f <= K[k].b; f++) { yT[f] = y0; yW[f] = 1; } lastB = K[k].b; lastY = y0; }
        for (let f = lastB + 1; f < F && lastB >= 0; f++) { yT[f] = lastY; yW[f] = 1; } (T.fyT ||= {})[s] = yT; (T.fyW ||= {})[s] = yW; }
      if (spec.holdIdle) { // seated idle (no position lock: the lock pulled the foot 2-3 cm into the thigh): one yaw (the circular mean) for the whole sit, so the captured sway of the foot does not read as a flat spin
        const yT = T.fyT[s], yW = T.fyW[s]; const yawAt2 = (f) => Math.atan2(rec.toe[s][f].x - rec.ank[s][f].x, rec.toe[s][f].z - rec.ank[s][f].z); let f = 0;
        while (f < F) { if (!sitF[f]) { f++; continue; } let g = f; while (g < F && sitF[g]) g++; let sx = 0, sz = 0; for (let h = f; h < g; h++) { const y = yawAt2(h); sx += Math.sin(y); sz += Math.cos(y); } const ym = Math.atan2(sx, sz); for (let h = f; h < g; h++) { yT[h] = ym; yW[h] = Math.min(1, (h - f + 1) / 12); } /* r7: the seated feet keep one place: the median of the idle (a fixed position, the captured fidget of 3-9 cm read as a slide); blended in over 0.8 s, so the thigh clearance stays that of the captured median */
          const idl = T.segs.find((sg) => sg.kind === 'idle' && /sit/.test(String(sg.clip || '')) && Math.round(sg.start * FPS) >= f - 2 && Math.round(sg.start * FPS) <= g); if (idl) { const xs0 = Math.round((idl.start + 0.3) * FPS); const h0 = f, h1 = Math.min(g - 1, Math.round((idl.start + idl.dur) * FPS)); const xs = [], zs = []; for (let h = xs0; h <= h1; h++) { xs.push(rec.ank[s][h].x); zs.push(rec.ank[s][h].z); } if (xs.length > 12) { xs.sort((p1, p2) => p1 - p2); zs.sort((p1, p2) => p1 - p2); const mx = xs[xs.length >> 1], mz = zs[zs.length >> 1];
            for (let h = h0; h <= h1; h++) { const k = smooth(Math.min(1, (h - h0) / 12)); corr[h * 3] = corr[h * 3] * (1 - k) + (mx - rec.ank[s][h].x) * k; corr[h * 3 + 2] = corr[h * 3 + 2] * (1 - k) + (mz - rec.ank[s][h].z) * k; corr[h * 3 + 1] += 0.03 * (1 - smooth((h - (f + 96)) / 30)); /* the feet stay 3 cm up while he settles into the seat (no 'planted' slide), then drop onto the rug */ if (s === 'Left') corr[h * 3 + 2] += 0.06; }
            { const pa = Math.max(0, h0 - 60); for (let h = pa; h < h0; h++) { const u = smooth((h - pa) / 60); const mxx = xs[xs.length >> 1], mzz = zs[zs.length >> 1]; corr[h * 3] = corr[h * 3] * (1 - u) + (mxx - rec.ank[s][h].x) * u; corr[h * 3 + 2] = corr[h * 3 + 2] * (1 - u) + (mzz - rec.ank[s][h].z) * u + (s === 'Left' ? 0.06 * u : 0); corr[h * 3 + 1] += 0.03 * smooth((h - pa) / 6); } } /* the step into the seat is a lifted swing, not a slide */ } } f = g; }
      }
      /* fixer D: the seated foot is pinned in the world from its first CONTINUOUS contact (the validator counts one stance from there to the end of the sit): through the sit-down the foot stays where it first met the floor while the hips lower (the leg IK follows) and through the idle after it */
      if (spec.holdIdle) { let f = 0; while (f < F) { if (!sitF[f]) { f++; continue; } let g2 = f; while (g2 < F && sitF[g2]) g2++;
          const low = (h) => rec.ank[s][h].y + corr[h * 3 + 1] < gr(rec.ank[s][h]) + ankH + 0.019 || (rec.toe && rec.toe[s][h].y + corr[h * 3 + 1] < gr(rec.toe[s][h]) + 0.022 + 0.019); let fa = g2; while (fa - 1 >= f && low(fa - 1)) fa--;
          if (g2 - fa > 15 && fa < g2) { const ax = rec.ank[s][fa].x + corr[fa * 3], az = rec.ank[s][fa].z + corr[fa * 3 + 2]; for (let h = fa; h < g2; h++) { corr[h * 3] = ax - rec.ank[s][h].x; corr[h * 3 + 2] = az - rec.ank[s][h].z; }
            if (T.fyT && T.fyT[s] && rec.toe) { const y0 = Math.atan2(rec.toe[s][fa].x - rec.ank[s][fa].x, rec.toe[s][fa].z - rec.ank[s][fa].z); for (let h = fa; h < g2; h++) { T.fyT[s][h] = y0; T.fyW[s][h] = 1; } } }
          f = g2; } }
      // V1 validation: in a held idle the captured weight shifts roll the foot (heel up 4 cm on the ball): the planted heel / toe point then moves 4-6 cm: keep the foot flat while held
      if (spec.holdIdle) { const actF = new Uint8Array(F); for (const sg of T.segs) if (sg.kind === 'act') { const f0 = Math.max(0, Math.round((sg.start + 0.3 * (sg.blend || 0)) * FPS)), f1 = Math.min(F - 1, Math.round((sg.start + sg.dur) * FPS)); for (let f = f0; f <= f1; f++) actF[f] = 1; }
        const fl = new Float32Array(F); for (let f = 0; f < F; f++) fl[f] = hold[f] && inLock[f] && !sitF[f] ? 1 : 0; /* fixer D: and through every act (squat pick-up: the heel rose, the toe rolled back 2.3 cm) */ /* r8: the short re-plant swings of a held idle / stepped turn keep the foot flat too (the toe pitching down while the heel lifted dragged the toe 3-4 cm) */ for (let k = 0; k + 1 < K.length; k++) { const b0 = K[k].b, a1 = K[k + 1].a; if (a1 - b0 > 1 && a1 - b0 < 26 && !sitF[b0] && hold[Math.max(0, b0 - 3)] && hold[Math.min(F - 1, a1 + 3)]) for (let f = b0; f <= a1; f++) fl[f] = 1; } for (let k = 0; k < K.length; k++) { const b0 = K[k].b; let hh = false; for (let d = 0; d <= 16; d++) hh = hh || !!hold[Math.max(0, b0 - d)]; if (!sitF[b0] && hh && !hold[Math.min(F - 1, b0 + 8)]) for (let f = Math.max(0, b0 - 16); f <= Math.min(F - 1, b0 + 26); f++) if (inLock[f] || f > b0) fl[f] = 1; } /* r9: the first swing out of a hold keeps the foot flat for 0.5 s (no toe-off drag at a walk start) */ /* fixer D: outside walks the foot lands and leaves FLAT (hops, bounces, turns, crouches): a toe-first landing / toe-off scrubbed the toe 2-3 cm over the floor after it had touched */ { const nonWalk = new Uint8Array(F).fill(1); for (const sg of T.segs) if (sg.kind === 'walk') { const f0 = Math.max(0, Math.round((sg.start - 0.2) * FPS)), f1 = Math.min(F - 1, Math.round((sg.start + sg.dur + 0.2) * FPS)); for (let f = f0; f <= f1; f++) nonWalk[f] = 0; }
        for (const x of K) { if (sitF[x.a] || !nonWalk[x.a]) continue; for (let f = Math.max(0, x.a - 9); f <= Math.min(F - 1, x.a + 8); f++) fl[f] = 1; for (let f = Math.max(0, x.b - 8); f <= Math.min(F - 1, x.b + 9); f++) fl[f] = 1; } }
      const fs = new Float32Array(F); for (let f = 0; f < F; f++) { let m = 1; for (let d = -5; d <= 5; d++) m = Math.min(m, fl[Math.min(F - 1, Math.max(0, f + d))]); fs[f] = m; } (T.fflat ||= {})[s] = fs; }
      T.fix[s] = corr; T.stances[s] = K.map((x) => [x.a, x.b]); (T.stancePiv ||= {})[s] = K.map((x) => !!x.piv); // v2-locomotion: which stances pivot on the ball
    }
  }

  /** ep 61 fix 2 (gate report 17 Dec: soles and shins of the two feet 2.5-5 cm into each other in the standing idles and in narrow
   *  steps, every person): the cast's sandals already touch at the rest stance (inner edges at x 0), so the captured idles, which
   *  bring the ankles a little closer than the rig's rest, put one sandal in the other. Where the two ankles (after the foot lock)
   *  are side by side (fore-aft < footLen) and closer sideways than G.d, both lock targets move apart by half the shortfall, along
   *  the body's side axis. The shortfall is spread over +-0.2 s (no pop). Only the feet's world targets move (the legs follow by the
   *  same leg IK as the lock); pelvis, swing, step length and timing stay as captured (rule 2). G: { d (m), len (m) } */
  feetApart(A, T, G) {
    const F = T.F; const rec = T.rec; const need = new Float32Array(F); const len = G.len ?? 0.2;
    for (let f = 0; f < F; f++) { const H = T.H[f]; const lx = Math.cos(H), lz = -Math.sin(H), fx = Math.sin(H), fz = Math.cos(H);
      const L = rec.ank.Left[f], R = rec.ank.Right[f]; const cL = T.fix.Left, cR = T.fix.Right;
      const dx = (L.x + cL[f * 3]) - (R.x + cR[f * 3]), dz = (L.z + cL[f * 3 + 2]) - (R.z + cR[f * 3 + 2]);
      const lat = dx * lx + dz * lz, lon = dx * fx + dz * fz; const t = f / FPS; let d = G.d; for (const [a, b, dw] of G.wide || []) if (t >= a && t <= b) d = Math.max(d, dw); // final pass: a slightly wider stance in the windows where a captured reach brings the knees together (thighs' clothes 2-2.5 cm in each other)
      if (!T.sitF?.[f] && Math.abs(lon) < len && lat > (G.cross ?? -0.04)) need[f] = Math.min(G.max ?? 0.07, Math.max(0, d - lat)); } // a deep crossing step (turn clips) is left as captured; at most 7 cm (G.cross / G.max per person: 17 Dec)
    const W = 6; const mx = new Float32Array(F); for (let f = 0; f < F; f++) { let m = 0; for (let k = Math.max(0, f - W); k <= Math.min(F - 1, f + W); k++) m = Math.max(m, need[k]); mx[f] = m; }
    let worst = 0;
    for (let f = 0; f < F; f++) { let s = 0, w = 0; for (let k = -W; k <= W; k++) { const j = clamp(f + k, 0, F - 1); const ww = W + 1 - Math.abs(k); s += mx[j] * ww; w += ww; } const h = s / w / 2; worst = Math.max(worst, h * 2);
      const H = T.H[f]; const lx = Math.cos(H), lz = -Math.sin(H);
      T.fix.Left[f * 3] += lx * h; T.fix.Left[f * 3 + 2] += lz * h; T.fix.Right[f * 3] -= lx * h; T.fix.Right[f * 3 + 2] -= lz * h; }
    (this.report[T.name] ||= {}).feetApartMaxCm = +(worst * 100).toFixed(1);
  }

  /** cloth/hair springs from the baked pelvis and head accelerations (as HumanLab) */
  springs(A, T, spec, perfSec) {
    const F = T.F; const rec = T.rec; const n2 = (F - 1) * 2 + 1; const up = (arr) => Float32Array.from({ length: n2 }, (_, i) => { const a2 = arr[Math.floor(i / 2)], b2 = arr[Math.min(F - 1, Math.ceil(i / 2))]; return (a2 + b2) / 2; });
    const hx = up(rec.hips.map((p) => p.x)), hz = up(rec.hips.map((p) => p.z)), hy = up(rec.hips.map((p) => p.y)), Hh = up(Array.from(T.H)); const ex = up(rec.head.map((p) => p.x)), ez = up(rec.head.map((p) => p.z));
    const acc = (s2) => { const v = new Float32Array(n2), a2 = new Float32Array(n2); for (let i = 1; i < n2; i++) v[i] = (s2[i] - s2[i - 1]) * HZ2; const vs = gauss(v, 0.03); for (let i = 1; i < n2; i++) a2[i] = (vs[i] - vs[i - 1]) * HZ2; return gauss(a2, 0.03); };
    const ax = acc(hx), az = acc(hz), ay = acc(hy), bx = acc(ex), bz = acc(ez);
    const aF = new Float32Array(n2), aL = new Float32Array(n2), hF = new Float32Array(n2), yawR = new Float32Array(n2);
    for (let i = 0; i < n2; i++) { const h = Hh[i]; aF[i] = ax[i] * Math.sin(h) + az[i] * Math.cos(h); aL[i] = ax[i] * Math.cos(h) - az[i] * Math.sin(h); hF[i] = bx[i] * Math.sin(h) + bz[i] * Math.cos(h); if (i) yawR[i] = (Hh[i] - Hh[i - 1]) * HZ2; }
    const S = { ...perfSec, ...(spec.secondary || {}) }; const gain = S.gain ?? 2.2, fq = S.freq ?? 1.35, ze = S.zeta ?? 0.24;
    const drive = (a2, g) => Float32Array.from(a2, (v) => clamp(-v / G * g, -0.5, 0.5));
    T.sec = { hemFwd: springBake(drive(aF, gain), fq, ze), hemSide: springBake(drive(aL, gain), fq, ze), bounce: springBake(drive(ay, gain * 0.6), fq * 1.4, ze),
      veilFwd: springBake(drive(hF, gain * 0.9), fq * 0.85, ze), veilYaw: springBake(Float32Array.from(gauss(yawR, 0.06), (v) => clamp(-v * 0.16, -0.35, 0.35)), fq * 0.85, ze) };
  }

  /** pose an actor from its baked frame f (+ fraction k); full = with the foot lock (as HumanLab.applyFrame, on the set's floor) */
  applyFrame(A, T, f, k, P, full) {
    const F = T.F; const i = clamp(f, 0, F - 1), j = Math.min(F - 1, i + 1);
    const x = lerp(T.px[i], T.px[j], k), z = lerp(T.pz[i], T.pz[j], k), H = lerp(T.H[i], T.H[j], k);
    A.place(V(x, this.ground(x, z), z), H, 0, 1);
    const pose = this._pose || (this._pose = newPose());
    for (let b = 0; b < NB; b++) nl(pose.q, b * 4, T.q, (i * NB + b) * 4, T.q, (j * NB + b) * 4, k);
    applyPose(A, pose, FULL);
    const L = T.L; A.shift('Hips', lerp(T.hips[i * 3], T.hips[j * 3], k) * L, lerp(T.hips[i * 3 + 1], T.hips[j * 3 + 1], k) * L + (T.seatDy || 0), lerp(T.hips[i * 3 + 2], T.hips[j * 3 + 2], k) * L);
    const out = (P.armOut ?? 0) * D2R; const oL = out + (P.armOutL ?? 0) * D2R, oR = out + (P.armOutR ?? 0) * D2R; if (oL || oR) { A.turn('LeftArm', 0, 0, oL); A.turn('RightArm', 0, 0, -oR); } // 17 Dec (last 14): armOutL / armOutR, a little more abduction of one arm in a short window (Sheep63 ARM_ADJ)
    A.holder.updateMatrixWorld(true);
    if (!full) { if (T.warpS) warpLegs(A, T, i, j, k); return; } // v2-locomotion: the stride retarget is part of the recorded (locked) steps
    if (T.spec?.seat) { this.seatLegs(A, T.spec.seat); if (P.armClear) this.armClear(A, P.armClear); return; } // ep 63: seated: legs by IK on the support, no foot lock, no knee / sole layers
    if (T.sway) applyLayers(A, T, i, j, k); // v2-locomotion: weight transfer, counter-rotation, turn anticipation, breathing (added to the capture)
    if (P.armClear) this.armClear(A, P.armClear);
    for (const s of ['Left', 'Right']) {
      const c = T.fix[s]; const cx = lerp(c[i * 3], c[j * 3], k), cy = lerp(c[i * 3 + 1], c[j * 3 + 1], k), cz = lerp(c[i * 3 + 2], c[j * 3 + 2], k);
      const absT = !!(T.rec && T.sway); // v2-locomotion: the lock target is absolute (recorded ankle + correction), so a pelvis moved by the layers does not carry the planted foot
      if (!absT && Math.abs(cx) + Math.abs(cy) + Math.abs(cz) < 2e-4) continue;
      const foot = A.b[`${s}Foot`]; const fq = foot.getWorldQuaternion(Q()); const toe = A.b[`${s}ToeBase`]; const tq = toe ? toe.getWorldQuaternion(Q()) : null;
      const hip = A.pos(`${s}UpLeg`), knee = A.pos(`${s}Leg`), ank = A.pos(`${s}Foot`); const target = absT ? T.rec.ank[s][i].clone().lerp(T.rec.ank[s][j], k).add(V(cx, cy, cz)) : ank.clone().add(V(cx, cy, cz));
      const n2 = ank.clone().sub(hip).normalize(); const pole = knee.clone().sub(hip); pole.addScaledVector(n2, -pole.dot(n2)); if (pole.lengthSq() < 1e-8) pole.copy(A.dir(0, 0, 1));
      A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, target, pole);
      if (T.fflat && toe) { const wf = lerp(T.fflat[s][i], T.fflat[s][j], k); if (wf > 1e-3) { const w3 = toe.position.clone().applyQuaternion(fq).normalize(); const h3 = V(w3.x, 0, w3.z); if (h3.lengthSq() > 1e-6) { h3.normalize(); const qf = Q().setFromUnitVectors(w3, h3); Q().identity().slerp(qf, wf); const qq = Q().identity().slerp(qf, wf); fq.premultiply(qq); if (tq) tq.premultiply(qq); } } }
      if (T.fyT) { const wt = lerp(T.fyW[s][i], T.fyW[s][j], k); if (wt > 1e-3 && toe) { const w4 = toe.position.clone().applyQuaternion(fq); const now = Math.atan2(w4.x, w4.z); const tgt = T.fyT[s][i]; const dy = wt * Math.atan2(Math.sin(tgt - now), Math.cos(tgt - now)); if (Math.abs(dy) > 1e-4) { const qy = Q().setFromAxisAngle(V(0, 1, 0), dy); fq.premultiply(qy); if (tq) tq.premultiply(qy); } } } // V1 validation: a planted foot keeps its yaw (no flat spin) whatever the layers do to the pelvis
      foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(fq)); foot.updateMatrixWorld(true);
      if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(Q()).invert().multiply(tq)); toe.updateMatrixWorld(true); }
    }
    A.holder.updateMatrixWorld(true);
    if (P.soleFloor) this.soleFloor(A, !T.spec?.gait); // v2-locomotion: v1's version only without the gait layers (A/B measurements)
    if (P.kneeGap != null) this.kneesApart(A, P.kneeGap);
  }

  /** 17 Dec (final pass, gate: Ama's and Pip's toes 1.8-2.6 cm into the bridge deck as they step up onto it, 59.7-61.0 and 73.0 s):
   *  the floor layer kept the ANKLE above the floor, but a pitched foot's toe went under the raised deck. Where the toe joint or the
   *  toe tip is below the floor under it (the measured rest heights of the sole), the foot is raised by that much (leg IK, the foot
   *  keeps its captured orientation). Flat floors under a flat foot are unchanged */
  // v2-locomotion (gait report 17 Dec: the swing knee folded 25-35 deg past the capture at every step of every walk, Joseph 68 -> 94 deg,
  // Pip 70 -> 113: a heel-kick "scuttle"): the toe tip was extrapolated along the FOOT (ankle -> toe joint), so a foot pitched down at
  // toe-off had its "tip" well under the floor and the whole foot was lifted, folding the knee. The tip now follows the TOE bone's own
  // direction (the toes bend at the ball as captured); only a toe JOINT under the floor lifts the foot (the bridge ramps); a tip still
  // under it bends the toes up at the ball (as real toes do at toe-off), never the knee
  soleFloor(A, legacy = false) {
    for (const s of ['Left', 'Right']) {
      const tb = A.b[`${s}ToeBase`]; if (!tb) continue; const ank = A.pos(`${s}Foot`), tp = A.pos(`${s}ToeBase`);
      const rv = A.restPos[`${s}ToeBase`].clone().sub(A.restPos[`${s}Foot`]); rv.y = 0; const tdq = tb.getWorldQuaternion(Q()).multiply(A.restQ[`${s}ToeBase`].clone().invert());
      const tLen = rv.length() * 0.6; const tip = legacy ? tp.clone().add(tp.clone().sub(ank).multiplyScalar(0.6)) : tp.clone().add(rv.normalize().applyQuaternion(tdq).multiplyScalar(tLen)); // the toes point level forward at rest (legacy: v1, along the foot)
      const hT = Math.max(0.004, A.restPos[`${s}ToeBase`].y); // the toe joint's rest height above the floor
      const needTip = this.ground(tip.x, tip.z) + hT * 0.5 - 0.004 - tip.y; const need = legacy ? Math.max(0, this.ground(tp.x, tp.z) + hT - 0.004 - tp.y, needTip) : this.ground(tp.x, tp.z) + hT - 0.004 - tp.y;
      if (need <= 0.002) { if (legacy) continue; if (needTip > 0.002 && tLen > 0.01) { const ax = A.dir(1, 0, 0); const qa = Q().setFromAxisAngle(ax, -Math.asin(Math.min(0.9, needTip / tLen))); const w = tb.getWorldQuaternion(Q()).premultiply(qa); tb.quaternion.copy(tb.parent.getWorldQuaternion(Q()).invert().multiply(w)); tb.updateMatrixWorld(true); } continue; }
      const foot = A.b[`${s}Foot`]; const fq = foot.getWorldQuaternion(Q()); const tq = tb.getWorldQuaternion(Q());
      const hip = A.pos(`${s}UpLeg`), knee = A.pos(`${s}Leg`); const n2 = ank.clone().sub(hip).normalize(); const pole = knee.clone().sub(hip); pole.addScaledVector(n2, -pole.dot(n2)); if (pole.lengthSq() < 1e-8) pole.copy(A.dir(0, 0, 1));
      A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, ank.clone().add(V(0, need, 0)), pole);
      foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(fq)); foot.updateMatrixWorld(true); tb.quaternion.copy(tb.parent.getWorldQuaternion(Q()).invert().multiply(tq)); tb.updateMatrixWorld(true);
    }
    A.holder.updateMatrixWorld(true);
  }

  /** 17 Dec (final pass, gate: the two thighs' robe / tunic 1.6-2.8 cm into each other while standing in a captured reach or bow:
   *  Mary 28.5-31.9 and 66-68, Joseph 66-68.5, Ama 98.5-99.4 / 164-165, Pip 155.4): those clips bring the knees 1.5-2 cm closer
   *  together than the hips (knock-kneed), and the clothes of the inner thighs meet. Where the knees are side by side (fore-aft
   *  < 10 cm) and closer sideways than the hip joints + G, each knee's bend plane is turned outward about its own hip-to-ankle axis,
   *  just enough: the ankles stay exactly where the foot lock put them, pelvis, step and swing stay as captured (rule 2) */
  kneesApart(A, G) {
    const lat = A.pos('LeftUpLeg').sub(A.pos('RightUpLeg')); lat.y = 0; const hl = lat.length(); if (hl < 1e-4) return; lat.normalize();
    const fw = V(0, 1, 0).cross(lat); const kd = A.pos('LeftLeg').sub(A.pos('RightLeg'));
    if (Math.abs(kd.dot(fw)) > 0.10) return; const need = hl + G - kd.dot(lat); if (need <= 0.002) return;
    for (const [s, sg] of [['Left', 1], ['Right', -1]]) {
      const hip = A.pos(`${s}UpLeg`), knee = A.pos(`${s}Leg`), ank = A.pos(`${s}Foot`); const ax = ank.clone().sub(hip).normalize();
      const u = lat.clone().multiplyScalar(sg); u.addScaledVector(ax, -u.dot(ax)).normalize(); const v = ax.clone().cross(u).normalize();
      const off = knee.clone().sub(hip); off.addScaledVector(ax, -off.dot(ax)); const r = off.length(); if (r < 0.005) continue;
      const ou = off.dot(u), ov = off.dot(v); const L = Math.min(r * 0.97, ou + need / 2); if (L <= ou + 1e-4) continue;
      const pole = u.clone().multiplyScalar(L).addScaledVector(v, (Math.sign(ov) || 1) * Math.sqrt(Math.max(0, r * r - L * L)));
      const foot = A.b[`${s}Foot`]; const fq = foot.getWorldQuaternion(Q()); const toe = A.b[`${s}ToeBase`]; const tq = toe ? toe.getWorldQuaternion(Q()) : null;
      A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, ank, pole);
      foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(fq)); foot.updateMatrixWorld(true);
      if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(Q()).invert().multiply(tq)); toe.updateMatrixWorld(true); }
    }
    A.holder.updateMatrixWorld(true);
  }

  /** 17 Dec (last 3, gate: Mary's robe (left-thigh part, front centre) 2.1 cm in her tunic's right thigh, 30.83-31.88, laying the
   *  baby in the captured reach m61_place_on_shelf: pelvis tilted 17 deg forward, left knee 1.3 cm INSIDE the hip-ankle line, both
   *  knees shifted 2.4 cm to her right; kneesApart (symmetric, hip width + G) found no shortfall there). One knee's bend plane turned
   *  outward about its own hip-to-ankle axis by d (m at the knee), as kneesApart does: the ankle stays where the foot lock put it,
   *  the foot keeps its orientation, pelvis / step / swing stay as captured (rule 2). Bounded by the leg's own bend (r * 0.97) */
  kneeOut(A, s, d) {
    if (!(d > 1e-4)) return; const sg = s === 'Left' ? 1 : -1;
    const lat = A.pos('LeftUpLeg').sub(A.pos('RightUpLeg')); lat.y = 0; if (lat.lengthSq() < 1e-8) return; lat.normalize();
    const hip = A.pos(`${s}UpLeg`), knee = A.pos(`${s}Leg`), ank = A.pos(`${s}Foot`); const ax = ank.clone().sub(hip).normalize();
    const u = lat.clone().multiplyScalar(sg); u.addScaledVector(ax, -u.dot(ax)).normalize(); const v = ax.clone().cross(u).normalize();
    const off = knee.clone().sub(hip); off.addScaledVector(ax, -off.dot(ax)); const r = off.length(); if (r < 0.005) return;
    const ou = off.dot(u), ov = off.dot(v); const L = Math.min(r * 0.97, ou + d); if (L <= ou + 1e-4) return;
    const pole = u.clone().multiplyScalar(L).addScaledVector(v, (Math.sign(ov) || 1) * Math.sqrt(Math.max(0, r * r - L * L)));
    const foot = A.b[`${s}Foot`]; const fq = foot.getWorldQuaternion(Q()); const toe = A.b[`${s}ToeBase`]; const tq = toe ? toe.getWorldQuaternion(Q()) : null;
    A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, ank, pole);
    foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(fq)); foot.updateMatrixWorld(true);
    if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(Q()).invert().multiply(tq)); toe.updateMatrixWorld(true); }
    A.holder.updateMatrixWorld(true);
  }

  /** hands clear of the clothes (as HumanLab.armClear): abduct the upper arm just enough to put the hand outside the body ellipse
   *  of its height band; the forward/back swing is untouched */
  /** v2-locomotion: a start offset for an idle fill, drawn at random per person (no two in phase) but among the clip's calm moments: the
   *  hips' yaw within 8 deg of the clip's mean. A random start in a swing (Teo 3:18.3: hips 55 deg off) blended in as a 250 deg/s sweep. */
  calmAt(id, R) {
    const c = this.clip(id); const P = newPose(); const hi = BONES.indexOf('Hips') * 4;
    const yawAt = (u) => { c.sample(u, P, 1); const [x, y, z, w] = [P.q[hi], P.q[hi + 1], P.q[hi + 2], P.q[hi + 3]]; return Math.atan2(2 * (w * y + x * z), 1 - 2 * (y * y + x * x)); };
    const mean = (() => { let sx = 0, sz = 0; for (let k = 0; k < 24; k++) { const a = yawAt((k + 0.5) / 24 * c.duration); sx += Math.sin(a); sz += Math.cos(a); } return Math.atan2(sx, sz); })();
    let best = 0, bd = 9; for (let k = 0; k < 8; k++) { const u = R() * c.duration; const d = Math.abs(Math.atan2(Math.sin(yawAt(u) - mean), Math.cos(yawAt(u) - mean))); if (d < bd) { bd = d; best = u; } if (d < 8 * D2R) break; }
    return best;
  }

  armClear(A, C) {
    const hipsQ = A.b.Hips.getWorldQuaternion(Q()).multiply(A.restQ.Hips.clone().invert()); const f = V(0, 0, 1).applyQuaternion(hipsQ);
    const inv = Q().setFromAxisAngle(V(0, 1, 0), -Math.atan2(f.x, f.z)); const m = C.margin ?? 0.03; const rows = C.rows; if (!rows?.length) return;
    const at = (y) => { const b = clamp((y * 100 - rows[0][0]) / 5, 0, rows.length - 1); const i = Math.floor(b), j = Math.min(rows.length - 1, i + 1), u = b - i; return [1, 2, 3].map((c) => lerp(rows[i][c], rows[j][c], u) / 100); };
    if (C.sleeve) return this.armClearSleeve(A, C, f, inv, at);
    for (const [s, sg] of [['Left', 1], ['Right', -1]]) {
      for (let it = 0; it < 2; it++) {
        const h = A.pos('Hips'); const loc = (n) => A.pos(n).sub(h).applyQuaternion(inv);
        const hp = A.b[`${s}HandMiddle1`] ? loc(`${s}Hand`).add(loc(`${s}HandMiddle1`)).multiplyScalar(0.5) : A.b[`${s}HandIndex1`] ? loc(`${s}Hand`).add(loc(`${s}HandIndex1`)).multiplyScalar(0.5) : loc(`${s}Hand`);
        const fm = loc(`${s}ForeArm`).lerp(loc(`${s}Hand`), 0.5); // the forearm too (a sleeve beside the hips), not only the hand
        const needOf = (q) => { if (q.y * 100 < rows[0][0] - 5 || q.y * 100 > rows.at(-1)[0] + 5) return 0; const side = Math.sign(loc(`${s}Arm`).x) || sg; const [wx, wf, wb] = at(q.y); const ax = wx + m, az = (q.z > 0 ? wf : wb) + m; const zz = q.z / az; if (zz * zz >= 1) return 0; return ax * Math.sqrt(1 - zz * zz) - q.x * side; };
        const pt = needOf(fm) > needOf(hp) ? fm : hp;
        if (pt.y * 100 < rows[0][0] - 5 || pt.y * 100 > rows.at(-1)[0] + 5) break;
        const side = Math.sign(loc(`${s}Arm`).x) || sg; const [wx, wf, wb] = at(pt.y); const ax = wx + m, az = (pt.z > 0 ? wf : wb) + m;
        const xx = pt.x * side; const zz = pt.z / az; if (zz * zz >= 1) break; const need = ax * Math.sqrt(1 - zz * zz) - xx; if (need <= 0.002) break;
        const r = A.pos(`${s}Arm`).distanceTo(A.pos(`${s}Hand`)) + 0.04; const ang = Math.min((C.maxDeg ?? 25) * D2R, need / r);
        A.turn(`${s}Arm`, 0, 0, sg * ang); A.holder.updateMatrixWorld(true);
      }
    }
  }

  /** ep 61 fix (clipping gate draft 1: forearm / sleeve inside the robe, cloak and tunic at elbow height): the SURFACE of the sleeve
   *  (the forearm axis + the measured sleeve radius) and of the hand, from the elbow down, kept outside the clothes' cross-section
   *  (rows measured up to the chest, not only round the hips) by rotating the upper arm OUT about the body's forward axis, just
   *  enough, every frame. The captured forward/back swing, twist and bend are untouched (rule 2: move the arm out, never flatten it).
   *  C: { rows, sleeve (m), hand (m), margin (m, beyond the surface), maxDeg } */
  armClearSleeve(A, C, f, inv, at) {
    const rows = C.rows; const pad = C.margin ?? 0.02; const fw = V(f.x, 0, f.z).normalize(); const qa = Q();
    // ep 61 fix 2 (gate report 17 Dec: forearms 4-12 cm in the torso while bowing, leaning in, crouching): the rows are measured
    // standing, so a point is taken back to the REST pose through the torso bone that carries that height (Hips, Spine, Spine1,
    // Spine2: p_rest = restPos + (cur rot * rest rot^-1)^-1 (p - curPos)) and tested there; the push is about THAT bone's forward
    // axis, so a hand hanging in front of a bent chest moves out to the side of the chest, not of the upright hips. The section is a
    // super-ellipse (exponent C.shape, 2 = the old ellipse): the clothes are boxier than an ellipse at the front corners.
    const TB = ['Spine2', 'Spine1', 'Spine', 'Hips'].filter((n) => A.b[n] && A.restQ[n]).map((n) => { const d = A.b[n].getWorldQuaternion(Q()).multiply(A.restQ[n].clone().invert()); return { n, P: A.pos(n), R: A.restPos[n], d, di: d.clone().invert(), fw: V(0, 0, 1).applyQuaternion(d) }; });
    const hR = A.restPos.Hips; const ex = C.shape ?? 2;
    const toRest = C.legacy ? ((p) => ({ q: p.clone().sub(A.pos('Hips')).applyQuaternion(inv), b: { fw } })) : (p) => { for (const b of TB) { const q = p.clone().sub(b.P).applyQuaternion(b.di).add(b.R); if (b.n === 'Hips' || q.y >= b.R.y) return { q: V(q.x - hR.x, q.y - hR.y, q.z - hR.z), b }; } return null; };
    const needAt = (q, r, side) => { if (q.y * 100 < rows[0][0] - 5 || q.y * 100 > rows.at(-1)[0] + 5) return 0; const [wx, wf, wb] = at(q.y); const ax = wx + r + pad, az = (q.z > 0 ? wf : wb) + r + pad; const zz = Math.abs(q.z / az); if (zz >= 1) return 0; return ax * (1 - zz ** ex) ** (1 / ex) - q.x * side; };
    for (const [s, sg] of [['Left', 1], ['Right', -1]]) {
      let total = 0;
      const measure = () => {
        const sh = A.pos(`${s}Arm`), el = A.pos(`${s}ForeArm`), wr = A.pos(`${s}Hand`); const tip = A.b[`${s}HandMiddle1`] ? A.pos(`${s}HandMiddle1`) : wr;
        let best = 0, lever = 0.2, axis = fw, back = false, latAx = null, latLever = 0.2;
        const pts = [[el, C.sleeve], [el.clone().lerp(wr, 0.33), C.sleeve], [el.clone().lerp(wr, 0.66), C.sleeve * 0.9], [wr, C.sleeve * 0.8], [wr.clone().lerp(tip, 0.5), C.hand], [tip, C.hand * 0.8]];
        for (const [p, r] of pts) { const R = toRest(p); if (!R) continue; const need = needAt(R.q, r, sg);
          if (need > best) { best = need; const ax2 = R.b.fw.clone(); const v = p.clone().sub(sh); const lv = v.clone().cross(ax2).length(); lever = Math.max(0.08, lv); axis = ax2;
            back = R.q.z < -0.5 * at(R.q.y)[2] && wr.y > el.y - 0.05 * (A.height || 1); /* well behind: past half the back's depth; 17 Dec (last 14, gate: Pip's left forearm 2.8 cm in her back, 159.23): only a RAISED forearm (wrist not below the elbow: the yawn's stretch) - a hand swinging behind the hips in a walk flipped frame to frame between this and the sideways turn below (her wrist jumped 14-20 cm), so it is cleared sideways only */ latAx = V(1, 0, 0).applyQuaternion(R.b.d || Q()); latLever = Math.max(0.08, v.clone().cross(latAx).length()); } }
        return { best, lever, axis, back, latAx, latLever }; };
      let fwdTotal = 0; const torsoPass = () => { let M0 = measure();
      for (let it = 0; it < 5; it++) {
        const { best, lever, axis } = M0; const side = sg;
        if (best <= 0.002) break;
        const b = A.b[`${s}Arm`]; const q0 = b.quaternion.clone();
        // final pass (gate: Teo's left forearm 3 cm in his back in the captured stretch of his yawn, 231.25): a sleeve BEHIND the body
        // cannot go out sideways past a round back; it is first brought forward (about the chest's side axis, whichever way clears)
        if (M0.back && M0.latAx && fwdTotal < 50 * D2R) { let ok = false; const a2 = Math.min(50 * D2R - fwdTotal, best / M0.latLever * 1.05);
          for (const sgn of [1, -1]) { const wq2 = b.getWorldQuaternion(Q()); qa.setFromAxisAngle(M0.latAx, sgn * a2); wq2.premultiply(qa); b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(wq2)); A.holder.updateMatrixWorld(true);
            const M2 = measure(); if (M2.best < best - 0.0005) { M0 = M2; ok = true; fwdTotal += a2; break; } b.quaternion.copy(q0); A.holder.updateMatrixWorld(true); }
          if (ok) continue; }
        const ang = Math.min((C.maxDeg ?? 40) * D2R - total, best / lever * 1.05); if (ang <= 1e-4) break; total += ang;
        // rotate the upper arm in world space about the carrying bone's forward axis: the hand travels sideways, away from the body
        const wq = b.getWorldQuaternion(Q()); qa.setFromAxisAngle(axis, side * ang); wq.premultiply(qa);
        b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(wq)); A.holder.updateMatrixWorld(true);
        // final pass (gate: Teo's right hand 2.1-2.3 cm into his tunic, 38.08: a hand far in front of a round tummy has no lever about
        // the forward axis, the turn hit its 30 deg limit and swung the hand down INTO the tummy): a turn that does not clear is undone
        const M1 = measure(); if (M1.best > best - 0.0005) { b.quaternion.copy(q0); A.holder.updateMatrixWorld(true); total -= ang; break; } M0 = M1;
      } };
      torsoPass();
      // and clear of the (big, drawn) head: a hand or sleeve that would pass through it swings out round it, the same way
      if (A.headPoint && A.headHalf) for (let it = 0; it < 3; it++) {
        // fix 2: headPoint() is the MIDDLE of the drawn head (measured: Teo's head mesh box centre within 1 cm of it); draft 1 used headPoint - headHalf, the chin, so a hand in front of the face was never seen
        const c = A.headPoint(); const R = A.headHalf * (C.headK ?? 1.08);  const sh = A.pos(`${s}Arm`), el = A.pos(`${s}ForeArm`), wr = A.pos(`${s}Hand`);
        let best = 0, bp = null; for (const [p, r] of [[el.clone().lerp(wr, 0.5), C.sleeve * 0.9], [wr, C.sleeve * 0.8], [A.b[`${s}HandMiddle1`] ? A.pos(`${s}HandMiddle1`) : wr, C.hand]]) { const need = R + r - p.distanceTo(c); if (need > best) { best = need; bp = p; } }
        if (best <= 0.003 || !bp) break;
        // fix 2 (gate 17 Dec: Teo's hand 9 cm in his face as the point came down, 38.2): a hand straight in front of the shoulder cannot
        // swing out about the forward axis (no lever), so the axis that moves it most (forward or vertical) is used, away from the head
        let ax = fw, v = fw.clone().cross(bp.clone().sub(sh)); { const up = V(0, 1, 0); const v2 = up.clone().cross(bp.clone().sub(sh)); if (v2.length() > v.length() * 1.3) { ax = up; v = v2; } }
        const vl = v.length(); if (vl < 0.03) break;
        const sgn = v.dot(bp.clone().sub(c)) >= 0 ? 1 : -1; const ang = Math.min(best / vl * 1.05, 20 * D2R);
        const b = A.b[`${s}Arm`]; const wq = b.getWorldQuaternion(Q()); qa.setFromAxisAngle(ax, sgn * ang); wq.premultiply(qa); b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(wq)); A.holder.updateMatrixWorld(true);
      }
      (A._armOutDeg ||= {})[s] = total / D2R;
    }
  }

  /** 17 Dec (last clipping pass): how deep (m) one arm's sleeve and hand are in the clothes' section (the same test as armClearSleeve)
   *  or in the drawn head, for the hand layer: after an IK has put the palm on something, the elbow is swung out until this is ~0
   *  (Sheep63Hands.solveHands). Pure measurement, moves nothing. */
  sleevePen(A, C, s) {
    const rows = C.rows; if (!rows?.length) return 0; const pad = C.margin ?? 0.02; const ex = C.shape ?? 2; const sg = s === 'Left' ? 1 : -1;
    const at = (y) => { const b = clamp((y * 100 - rows[0][0]) / 5, 0, rows.length - 1); const i = Math.floor(b), j = Math.min(rows.length - 1, i + 1), u = b - i; return [1, 2, 3].map((c) => lerp(rows[i][c], rows[j][c], u) / 100); };
    const TB = ['Spine2', 'Spine1', 'Spine', 'Hips'].filter((n) => A.b[n] && A.restQ[n]).map((n) => { const d = A.b[n].getWorldQuaternion(Q()).multiply(A.restQ[n].clone().invert()); return { n, P: A.pos(n), R: A.restPos[n], di: d.clone().invert() }; });
    const hR = A.restPos.Hips; const toRest = (p) => { for (const b of TB) { const q = p.clone().sub(b.P).applyQuaternion(b.di).add(b.R); if (b.n === 'Hips' || q.y >= b.R.y) return V(q.x - hR.x, q.y - hR.y, q.z - hR.z); } return null; };
    const needAt = (q, r) => { if (q.y * 100 < rows[0][0] - 5 || q.y * 100 > rows.at(-1)[0] + 5) return 0; const [wx, wf, wb] = at(q.y); const ax = wx + r + pad, az = (q.z > 0 ? wf : wb) + r + pad; const zz = Math.abs(q.z / az); if (zz >= 1) return 0; return Math.min(az * (1 - zz), ax * (1 - zz ** ex) ** (1 / ex) - q.x * sg); };
    const el = A.pos(`${s}ForeArm`), wr = A.pos(`${s}Hand`); let best = 0;
    for (const [p, r] of [[el, C.sleeve], [el.clone().lerp(wr, 0.33), C.sleeve], [el.clone().lerp(wr, 0.66), C.sleeve * 0.9], [wr, C.sleeve * 0.8]]) { const q = toRest(p); if (q) best = Math.max(best, needAt(q, r)); }
    if (A.headPoint && A.headHalf) { const c = A.headPoint(); const R = A.headHalf * (C.headK ?? 1.08); for (const [p, r] of [[el, C.sleeve], [el.clone().lerp(wr, 0.5), C.sleeve * 0.9], [wr, C.sleeve * 0.8]]) best = Math.max(best, R + r - p.distanceTo(c)); }
    return Math.max(0, best);
  }


  // ------------------------------------------------------------------------------------------------ ep 63: the seated person
  /** seat: { xz: [x, z] pelvis, heading (deg, from spec.start), pelvisY (m above the floor under the pelvis), feet: { Left: [x, z], Right: [x, z] } | null,
   *  floor(x, z) -> support height (the mattress), reach (m, foot distance fore of the hips; default solved from the leg) }.
   *  Measures the first frame's pelvis (the capture's own seated height and set-back) and stores the constant offsets: T.px / T.pz are
   *  moved so the pelvis stands over seat.xz, T.seatDy lifts / lowers it to seat.pelvisY (the sit clip's own hip height is for another chair) */
  seatFit(A, T, spec) {
    const S = spec.seat; const F = T.F; const saveDy = T.seatDy; T.seatDy = 0;
    const x0 = T.px[0], z0 = T.pz[0]; this.applyFrame(A, T, 0, 0, spec, false);
    const h = A.pos('Hips'); const floor0 = this.ground(h.x, h.z);
    const dx = S.xz[0] - h.x, dz = S.xz[1] - h.z; for (let f = 0; f < F; f++) { T.px[f] = x0 + dx; T.pz[f] = z0 + dz; }
    T.seatDy = (S.pelvisY + this.ground(S.xz[0], S.xz[1])) - h.y; void floor0; void saveDy; // the pelvis joint's height above the ground under the seat
    T.seat = { dx, dz, dy: T.seatDy };
  }
  /** a seated person has two long "stances": the feet are fixed by IK in the world (the checks read no slide) */
  seatLock(T) {
    const F = T.F; T.fix = { Left: new Float32Array(F * 3), Right: new Float32Array(F * 3) }; T.stances = { Left: [[0, F - 1]], Right: [[0, F - 1]] }; T.stancePiv = { Left: [false], Right: [false] };
  }
  /** thighs forward over the seat edge, shins down to the support: both ankles to seat.feet (or reachable points ahead of the hips) by two-bone IK
   *  with the knee forward and a little out; the feet flat on the support (the foot keeps the captured orientation, then is levelled) */
  seatLegs(A, S) {
    const fw = A.dir(0, 0, 1); fw.y = 0; fw.normalize(); const lat = A.dir(1, 0, 0); lat.y = 0; lat.normalize(); const ankH = A.restPos.LeftFoot.y;
    for (const [s, m] of [['Left', 1], ['Right', -1]]) {
      const hip = A.pos(`${s}UpLeg`); const thigh = A.restPos[`${s}UpLeg`].distanceTo(A.restPos[`${s}Leg`]), shin = A.restPos[`${s}Leg`].distanceTo(A.restPos[`${s}Foot`]); const leg = thigh + shin;
      let tx, tz; const fm = S.feet?.[s];
      const floorAt = (x, z) => Math.max(this.ground(x, z), S.floor ? S.floor(x, z) : 0);
      if (fm) { tx = fm[0]; tz = fm[1]; } else { const side = m * (S.footGap ?? 0.09); const fa = S.legFwd ?? 0.3; tx = hip.x + fw.x * fa + lat.x * side; tz = hip.z + fw.z * fa + lat.z * side; }
      // reachable: the ankle within 0.97 of the leg from the hip (the foot is brought back under the knee if the mark is too far)
      for (let it = 0; it < 6; it++) { const y = floorAt(tx, tz) + ankH; const dy = hip.y - y; const dh = Math.hypot(tx - hip.x, tz - hip.z); const reach = Math.sqrt(Math.max(0.0004, (0.97 * leg) ** 2 - dy * dy)); if (dh <= reach) break; const k = reach / dh; tx = hip.x + (tx - hip.x) * k; tz = hip.z + (tz - hip.z) * k; }
      const target = V(tx, floorAt(tx, tz) + ankH, tz); const foot = A.b[`${s}Foot`]; const fq = foot.getWorldQuaternion(Q()); const toe = A.b[`${s}ToeBase`]; const tq = toe ? toe.getWorldQuaternion(Q()) : null;
      const pole = fw.clone().addScaledVector(lat, m * 0.12); pole.y += 0.25;
      A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, target, pole);
      foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(fq)); foot.updateMatrixWorld(true);
      if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(Q()).invert().multiply(tq)); toe.updateMatrixWorld(true); }
    }
    A.holder.updateMatrixWorld(true);
  }

  /** the baked frame index pair for film time t */
  frameOf(t) { const fx = Math.max(0, t) * FPS; const f = Math.floor(fx); return [f, fx - f]; }
  /** springs at t */
  secAt(T, t) { const a0 = T.sec.hemFwd; const x = clamp(t * HZ2, 0, a0.length - 1); const i = Math.floor(x), j = Math.min(a0.length - 1, i + 1), k = x - i; const s = {}; for (const [key, a] of Object.entries(T.sec)) s[key] = a[i] + (a[j] - a[i]) * k; return s; }
  /** which segment kind is active at t (checks and amplitude report) */
  segAt(T, t) { let s = T.segs[0]; for (const x of T.segs) if (x.start <= t) s = x; else break; return s; }
}
