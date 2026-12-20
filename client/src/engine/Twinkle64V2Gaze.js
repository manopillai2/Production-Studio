// Episode 64 (copy of Manger61Gaze.js, never edited; tables rewritten for Teo and Granny; the bunny, the moon and the lights are targets).
// Episode 61 v2 (v2-face-gaze, 17 Dec 2026): target-based eye and head tracking for the five people.
// User feedback 17 Dec, item 4: "Implement target-based eye and head tracking. Characters must look naturally at the baby, other
// characters and objects they interact with ... Avoid ... unnecessary head shaking."
// What v1 did (measured, v2/face-gaze/out/before.json): the eyes were RANDOM (baked saccades +-10 deg, not toward anything: 2-57 %
// of targeted frames within 10 deg); the head was aimed from a point 0.27 m above the Head bone (Actor.look's 0.18 * H) and the
// look was weakened for any target nearer than 0.52 m, so Mary looking at the baby in her arms kept only ~44 % of the look and her
// captured idle's head toss (pitch +30 -> -47 deg in 0.7 s, 20-22 s) showed through: up to 696 deg/s head turns, 10-48 velocity
// reversals per minute; the head followed every target instantly (no lag), the chest took 40 % of the instantaneous target yaw.
// This module (pure in song time; nothing with memory):
//   - a per-person gaze SCHEDULE: the LOOK table (Twinkle64.js, the story beats, kept as the primary list with its clipping-tuned head
//     weights) + GAZE_EXTRA (PLAN-B beats the film stages but LOOK lacked) + generated look-away GLANCES (seeded, every 4-7 s inside
//     long fixations, 0.7-1.4 s, mostly eyes, never in hand/gift/act/walk/nod windows);
//   - EYES LEAD: on every target change the eyes saccade first (main sequence: 35 ms + 2.2 ms/deg), the head follows 70 ms later with
//     a minimum-jerk turn of 0.35-1.2 s (0.32 s + 11 ms/deg); small shifts (< 5-20 deg) are taken mostly by the eyes (head economy);
//   - the head is aimed from the EYES (measured eye centres in the Head bone's frame), no near-target weakening; bounded neck turn
//     (yaw +-1.0 rad, pitch -0.5 up / +0.45 down rad, as v1's limits), the chest takes 40 % of the SMOOTHED yaw (MOVE-12);
//   - eye-in-head = the exact target in the posed head's frame (so the eyes stay on target while the captured body moves: VOR),
//     limited to the drawn eye's range (+-21.6 deg yaw, +-16 deg pitch = eyeLook weight 1.6), with fixational micro-saccades;
//   - blinks: random 2-6 s intervals (children 2.8-6 s), 150-220 ms, 25 % longer when looking down, plus gaze-evoked blinks on some
//     large shifts; the upper lids follow the eyes down (eyeDroop);
//   - a brief eyebrow flash when the gaze arrives at another person's face (greeting), at most once per 3 s.
// The camera is never a target (no sung line asks for it). Children keep their eyes open (lids <= 0.3 + droop <= 0.3).
import * as THREE from 'three';
import { rng, seedOf } from './human/util.js';

const { PI, sin, min, max, atan2, hypot, abs } = Math; const D2R = PI / 180; const R2D = 180 / PI;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const sstep = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** the drawn eye: eyeLook weight -> equivalent eye-in-head angle (iris 3.05 mm per weight in a 6.75 mm free travel; read as below) */
export const EYE = { yawPerW: 13.5, pitchPerW: 10, wMax: 1.3 }; // limits 17.6 deg yaw, 13 deg pitch (1.6: the iris crossed the drawn white by 3 mm, headclip.mjs; the head takes the rest past 15 / 10 deg)
export const HEAD = { yawMax: 1.2, yawMaxOf: { granny: 1.2, grandpa: 1.2, teo: 1.55 }, /* r7: seated Granny: head up to 100 deg from her hips when her torso has turned 20-25 deg toward him */ chestShareOf: { granny: 0.1, grandpa: 0.1 }, smooth: 0.8, /* V1 validation: the aim is smoothed over 0.8 s (head <= 300 deg/s) */ pitchUp: -0.5, pitchDown: 0.45, pitchDownOf: { mary: 0.62, teo: 1.0, granny: 0.44, grandpa: 0.44 }, pitchUpOf: { mary: -0.35, granny: -0.44, grandpa: -0.44 }, /* Mary up 20 deg: tipped further back her hair came 7 mm out through the back of her veil (headclip, 237.3) */ /* v1: yaw 1.0 (the children stand 80-95 deg from the baby at their marks); Mary 0.5 down: the manger is 43-46 deg below her eyes */ shareY: 0.85, shareP: 0.8, glanceShare: 0.3, latency: 0.07 };
const KIDS = ['teo'];
/** reaction delays (PLAN-B 2.2) for the copyable group looks below */
const DELAY = { granny: 0.25, grandpa: 0.3, teo: 0.35 };
const STAR = 'star';
/** looking up at the star from INSIDE the stable: the star stands right above the roof (83-86 deg up from the manger); the look goes up
 *  and out through the open front instead (about 40 deg up), where the light comes in (PLAN-B: "look up through the opening") */
export const STAR_VIEW = [0, 5.2, -1.5];
const grp = (at, target, back, backAt, who, w = 0.9, kind = 'look') => Object.fromEntries(who.map((n) => [n, [[at + DELAY[n], target, w, 0.5, kind], [backAt + DELAY[n], back, 0.85, 0.6, kind]]]));
// PLAN-B beats the film stages but the LOOK table lacked [t, target, headW, ease, kind]
export const GAZE_EXTRA = (() => {
  const E = { teo: [], granny: [] }; const add = (o) => { for (const [n, l] of Object.entries(o)) E[n].push(...l); };
  // Granny follows Teo's look at the star and the moon a beat later (the same copyable group look as ep 61): only where she is not busy with her hands
  // r8: the group looks at the star (205.3) and the moon (65.0) are gone: Granny sits facing east and cannot see either; she keeps looking at Teo
  void add; void grp;
  return E;
})();
// where no glance may be generated (besides walks, acts, touches, gifts, nods: computed): windows the clipping passes tuned by hand
const NO_GLANCE = { teo: [[0, 3.0], [11.0, 17.0], [58.0, 63.0], [81.0, 87.0], [138.0, 145.0], [162.0, 168.0], [198.0, 201.5], [212.0, 215.0], [225.0, 238.0]], granny: [[43.0, 46.0], [198.5, 202.0], [238.5, 248.0]], grandpa: [[43.0, 46.0], [198.5, 202.0], [238.5, 248.0]] };
/** who a person may glance at, by time (people present near them) */
const POOL = {
  teo: (t) => (t < 47 ? ['granny'] : t < 150 ? ['bunny', 'granny'] : ['bunny', 'granny']),
  granny: (t) => (t < 150 ? ['teo'] : ['teo', 'grandpa', 'bunny']), // v6: on the walk the elders only glance at Teo (never behind)
  grandpa: (t) => (t < 150 ? ['teo'] : ['teo', 'granny', 'bunny']),
};

export class Gaze64 {
  /** stage: the Twinkle64Stage (actors, lookPoint, specs, lab, giftT); tables: { LOOK, NODS, LOOK_FADE, TOUCH } */
  constructor(stage, { LOOK, NODS = {}, LOOK_FADE = {}, TOUCH = [] }) {
    this.S = stage; this.LOOK_FADE = LOOK_FADE; this.eye = {}; this.seg = {}; this.blinks = {}; this.micro = {}; this.eyeLocal = {};
    const gifts = stage.giftT?.windows ? stage.giftT.windows() : [];
    this.touchW = {}; for (const [who, , a, b, kind] of TOUCH) if (kind !== 'point') (this.touchW[who] ||= []).push([a, b]); // v2: no chest share under a hand-placing touch
    this.rigidHair = rigidUnderCover(stage.actors.ama, 'm_hair', ['m_scarf']); // v2-face-gaze: Ama's hair under her scarf follows the head only
    for (const n of Object.keys(stage.actors)) {
      const A = stage.actors[n];
      // eye centre in the Head bone's frame, from the bind pose of the eye-white meshes (skinned 100 % to Head)
      { const c = V(); let k = 0, y = 0; A.obj.traverse((o) => { if (!o.isSkinnedMesh || !/Eye_white/.test(o.name)) return; const g = o.geometry; g.computeBoundingBox(); const bc = g.boundingBox.getCenter(V()).applyMatrix4(o.bindMatrix);
          const hi = o.skeleton.bones.indexOf(A.b.Head); if (hi < 0) return; y += bc.y; c.add(bc.applyMatrix4(o.skeleton.boneInverses[hi])); k++; });
        this.eyeLocal[n] = k ? c.multiplyScalar(1 / k) : V(0, 0.08, 0.1);
        // the aiming origin of the HEAD: above the neck joint at eye height (stable: it does not move when the head turns; aimed from the
        // eyes themselves, a target 15 cm under the chin swung by +-60 deg yaw as the captured head tossed)
        this.eyeH = this.eyeH || {}; this.eyeH[n] = k ? max(0.05, y / k - A.restPos.Neck.y) : 0.15; }
      // the schedule: LOOK (primary) + GAZE_EXTRA, sorted
      const base = [...(LOOK[n] || []).map(([t, target, w = 0.8, ease = 0.6]) => ({ t, target, w: target == null ? 0 : w, ease, kind: target == null ? 'free' : 'look' })),
        ...(GAZE_EXTRA[n] || []).map(([t, target, w, ease, kind]) => ({ t, target, w, ease, kind, extra: true }))].sort((a, b) => a.t - b.t);
      // busy windows (no generated glance): walks, acts / upper layers (first 2.5 s), touches, gifts held / placed, nods, NO_GLANCE
      const busy = [...(NO_GLANCE[n] || [])];
      for (const w of stage.lab?.report?.[n]?.walks || []) busy.push([w.from - 0.8, w.to + 0.8]);
      for (const e of stage.specs?.[n]?.events || []) { const at = e.act ?? e.upper ?? e.turn ?? e.walk; if (at != null) busy.push([at - 0.8, at + (e.act != null ? 3.5 : 2.0)]); }
      for (const [who, , a, b] of TOUCH) if (who === n) busy.push([a - 0.8, b + 0.8]);
      for (const g of gifts) if (g.who === n) { busy.push([g.pickAt - 1.5, g.pickAt + 1.5]); if (g.placeAt != null) busy.push([g.placeAt - 2.0, g.placeAt + 1.5]); }
      for (const [at] of NODS[n] || []) busy.push([at - 0.8, at + 1.5]);
      const isBusy = (a, b) => busy.some(([x, y]) => a < y && b > x);
      // glances inside long fixations (>= 5 s of one look target): every 4-7 s, 0.7-1.4 s long, at a pool target != the main one
      const R = rng(seedOf(`${n}:gaze61`)); const out = [];
      for (let i = 0; i < base.length; i++) {
        const s = base[i]; out.push(s); const end = base[i + 1]?.t ?? 289; if (s.kind !== 'look' || end - s.t < 5) continue;
        for (let tg = s.t + 3.0 + R() * 2.5; tg < end - 2.2; tg += 4.0 + R() * 3.0) {
          const dur = 0.7 + R() * 0.7; const pool = POOL[n](tg).filter((p) => p !== s.target && p !== n); const pick = pool.length ? pool[Math.floor(R() * pool.length)] : null;
          if (!pick || isBusy(tg - 0.3, tg + dur + 0.6)) continue;
          out.push({ t: tg, target: pick, w: s.w, ease: 0.4, kind: 'glance', main: s.target }, { t: tg + dur, target: s.target, w: s.w, ease: 0.5, kind: 'look', back: true });
        }
      }
      out.sort((a, b) => a.t - b.t); this.seg[n] = out;
      // blinks [t, dur]: random intervals (adults 2-6 s, children 2.8-6 s: children blink less), 150-220 ms; gaze-evoked on some shifts
      const RB = rng(seedOf(`${n}:blink61`)); const lo = KIDS.includes(n) ? 2.8 : 2.0; const evoked = [];
      for (let i = 1; i < out.length; i++) { const s = out[i], p = out[i - 1]; if (s.kind === 'glance' || s.back || s.target === p.target || s.target == null) continue; const up = (x) => x === STAR || x === STAR_VIEW; if (up(s.target) || up(p.target) || RB() < 0.45) evoked.push(s.t + 0.01); }
      const B = []; for (let t = 0.4 + RB() * 2.0; t < 290; t += lo + RB() * (6 - lo)) { if (!evoked.some((e) => t > e - 0.9 && t < e + 1.4)) B.push([t, 0.16 + RB() * 0.08]); } // 160-240 ms (v1-validation blink-pop: 150 ms read as one closed frame at 24 fps)
      for (const e of evoked) B.push([e, 0.17 + RB() * 0.05, 1]);
      B.sort((a, b) => a[0] - b[0]);
      // never two blinks within 2 s (an evoked blink replaces a regular one just before it)
      const K = []; for (const x of B) { const l = K[K.length - 1]; if (!l || x[0] - l[0] >= 2.0) K.push(x); else if (x[2] && !l[2]) K[K.length - 1] = x; }
      this.blinks[n] = K;
      // fixational micro-saccades [t, dyaw deg, dpitch deg]
      const RM = rng(seedOf(`${n}:micro61`)); const M = []; for (let t = 0; t < 290; t += 0.6 + RM() * 1.2) M.push([t, (RM() - 0.5) * 2.4, (RM() - 0.5) * 1.4]); this.micro[n] = M;
    }
  }

  /** index of the segment active at t */
  at(n, t) { const S = this.seg[n]; let lo = 0, hi = S.length - 1; if (!S.length || t < S[0].t) return -1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (S[m].t <= t) lo = m; else hi = m - 1; } return lo; }
  eyeOrigin(n) { const A = this.S.actors[n]; return this.eyeLocal[n].clone().applyMatrix4(A.b.Head.matrixWorld); }
  point(n, s, cam) { if (!s || s.target == null || s.target === 'camera') return null; return this.S.lookPoint(s.target, n, cam); }
  /** the free look: ahead along the body, 8 deg down, 3 m */
  freePoint(n, e) { return e.clone().add(V(0, -0.14, 1).normalize().applyQuaternion(this.bodyQ(n)).multiplyScalar(3)); }
  /** the body frame: the yaw of the posed hips (the captured clips turn the hips away from the route heading: Mary's carry idle faces
   *  130-160 deg off her holder, so v1's look, measured against the holder, faded out and pitched about the wrong axis) */
  // averaged over +-0.6 s from the baked Lab table (pure in t): the captured idles swing the hips +-20-40 deg every few seconds; aimed
  // from the instantaneous hips, a target near the edge of the turn range faded in and out with every sway (Teo 199-287 s: the head
  // swung 200+ deg/s every 2-6 s) and every hip sway was copied into the head. The head now holds its target while the hips sway.
  bodyQ(n, span = 6) {
    const T = this.S.lab?.B?.[n]; const A = this.S.actors[n]; const R = A.restQ.Hips, Ri = R.clone().invert(); const q = new THREE.Quaternion(), hq = new THREE.Quaternion(), Y = V(0, 1, 0);
    let fx = 0, fz = 0;
    if (T && T.q && T.H) { const fps = this.S.lab.constructor.FPS || 30; const f0 = this.t * fps; const K = span * 3; for (let k = -K; k <= K; k++) { const f = clamp(Math.round(f0) + k, 0, T.F - 1); const w = K + 1 - abs(k); /* every frame, triangular: sparse samples stepped the frame by up to 8 deg when one crossed a body snap */ q.set(T.q[f * 26 * 4], T.q[f * 26 * 4 + 1], T.q[f * 26 * 4 + 2], T.q[f * 26 * 4 + 3]);
        hq.setFromAxisAngle(Y, T.H[f]).multiply(R).multiply(q).multiply(Ri); const d = V(0, 0, 1).applyQuaternion(hq); fx += d.x * w; fz += d.z * w; } }
    else { const d = V(0, 0, 1).applyQuaternion(A.b.Hips.getWorldQuaternion(q).multiply(Ri)); fx = d.x; fz = d.z; }
    return new THREE.Quaternion().setFromAxisAngle(Y, atan2(fx, fz));
  }
  /** yaw (left +) / pitch (down +) of a world point from the eyes, in the body frame */
  dirOf(n, P, e) { const d = P.clone().sub(e).applyQuaternion(this._qbi || this.bodyQ(n).invert()); const h = hypot(d.x, d.z); const conf = clamp((h / max(1e-3, abs(d.y)) - 0.3) / 0.6); /* v2: 0.15/0.5 let Ama's posy in her hands (65 deg below) swing the head 300-600 deg/s at 2:40.7 */ return { y: atan2(d.x, d.z) * conf, p: atan2(-d.y, h) }; } // a target nearly straight below / above (the baby under her chin) has no steady yaw: it fades to the body's forward
  /** turn a bone by [pitch (down +), yaw (left +)] in the body frame */
  turnB(A, name, Qb, x, y) { const bone = A.b[name]; if (!bone || (!x && !y)) return; const d = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, 0, 'YXZ')); A.worldTurn(bone, Qb.clone().multiply(d).multiply(Qb.clone().invert())); }

  /** the intended target now (for the checks): the main target, or the glance target with kind 'glance'; null when free */
  intent(n, t, cam) { const i = this.at(n, t); if (i < 0) return null; const s = this.seg[n][i]; const P = this.point(n, s, cam); return P ? { p: P, label: Array.isArray(s.target) ? 'point' : s.target, kind: s.kind } : null; }
  /** r8: head world-yaw rate limit (264 deg/s) on sequential frames; key 'a' after the look, 'b' after the late head layers */
  limitHead(n, t, key) { const A = this.S.actors[n]; const Qb = this.bodyQ(n); const dirNow = () => { const q = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert()); return V(0, 0, 1).applyQuaternion(q); };
    const f3 = dirNow(); const LM = (this._hl ||= {}); const k = n + key; const P3 = LM[k]; let fyaw = 0, fpitch = 0; const yw = atan2(f3.x, f3.z), pw = -atan2(f3.y, hypot(f3.x, f3.z));
    if (P3 && t === P3.t) { fyaw = P3.fyaw; fpitch = P3.fpitch; } else if (P3 && t > P3.t && t - P3.t < 0.1) { const ang = Math.acos(Math.max(-1, Math.min(1, f3.dot(P3.f)))); const lim = 4.6 * (t - P3.t); if (ang > lim) { const sc = 1 - lim / ang; fyaw = -atan2(Math.sin(yw - P3.yw), Math.cos(yw - P3.yw)) * sc; fpitch = -(pw - P3.pw) * sc; } }
    if (fyaw || fpitch) { this.turnB(A, 'Head', Qb, fpitch, fyaw); A.holder.updateMatrixWorld(true); }
    if (!(P3 && t === P3.t)) { const f4 = dirNow(); LM[k] = { t, f: f4, yw: atan2(f4.x, f4.z), pw: -atan2(f4.y, hypot(f4.x, f4.z)), fyaw, fpitch }; } }

  /** the look layer as Twinkle64Stage.lookOf reports it (checks): the target being aimed at and its weight after the last apply() */
  lookOf(n, t, cam) { const I = this.intent(n, t, cam); const w = this.eye[n]?.w ?? 0; return I && w > 1e-3 ? { p: I.p, w, label: I.label, kind: I.kind } : null; }

  /** head (and chest share) toward the scheduled target with eye-led lag; then the eyes on the exact target. Call after the Lab frame. */
  apply(n, t, cam) {
    this.t = t; const A = this.S.actors[n]; const S = this.seg[n]; const i = this.at(n, t); const e = A.pos('Neck').add(V(0, this.eyeH[n], 0)); const Qb = this.bodyQ(n); const Qbi = Qb.clone().invert(); this._qbi = Qbi;
    if (i < 0) { this._qbi = null; this.eye[n] = { yaw: 0, pitch: 0, droop: 0, flash: 0 }; return; }
    const cur = S[i], prv = S[i - 1] || cur;
    // target points (live) and their directions; a free segment looks ahead
    const pts = (s) => this.point(n, s, cam);
    // a glance is only taken toward a target near the main one (<= 45-65 deg apart) and in front (<= 60-85 deg off the body);
    // otherwise it fades back into the main target (no big head swing for a short look: the 17 Dec "head shaking")
    const effP = (s) => { const P = pts(s); if (!P || s.kind !== 'glance') return P; const Pm = pts({ target: s.main }); if (!Pm) return P;
      const a = P.clone().sub(e).normalize(), b = Pm.clone().sub(e).normalize(); const sep = Math.acos(clamp(a.dot(b), -1, 1)) * R2D; const dy = abs(this.dirOf(n, P, e).y) * R2D;
      const v = (1 - sstep((dy - 60) / 25)) * (1 - sstep((sep - 45) / 20)); return Pm.lerp(P, v); };
    const Pc = effP(cur) || this.freePoint(n, e), Pp = effP(prv) || this.freePoint(n, e);
    const dc = this.dirOf(n, Pc, e), dp = this.dirOf(n, Pp, e);
    const amp = hypot(dc.y - dp.y, dc.p - dp.p) * R2D;
    // behind the person: the head lets go smoothly (as Actor.look: full to 97 deg, none past 160); LOOK_FADE windows: 92-138 deg
    const fadeWin = (this.LOOK_FADE[n] || []).reduce((m, [a, b]) => max(m, mj((t - a) / 0.25) * (1 - mj((t - b) / 0.25))), 0);
    // judged from the body's heading averaged over +-2.4 s: a target near the fade range otherwise faded in and out with every hip sway of
    // the captured idle (Teo 3:19-4:47: head 340-390 deg/s every 2-6 s, v1-validation head-snap; the weight swung 0.4-0.6 each sway)
    const slowY = (P) => { const q = this._qbi; this._qbi = this.bodyQ(n, 24).invert(); const d = this.dirOf(n, P, e); this._qbi = q; return d; };
    const valid = (d, P) => { if (P) d = slowY(P); return (1 - clamp((abs(d.y) - ((n === 'granny' || n === 'grandpa') ? 2.2 : n === 'teo' && t > 150 ? 2.45 : 1.7)) / 1.1)) * (1 - fadeWin * mj((abs(d.y) - 1.6) / 0.8)); };
    // head targets: share of the direction (glance: small share); recursive head economy for small shifts (depth <= 6)
    // the eyes take at most 15 deg of yaw / 10 deg of pitch comfortably: the head takes its share, or more when that would leave the eyes at their edge
    const part = (x, sh, comfort) => Math.sign(x) * max(abs(x) * sh, abs(x) - comfort);
    const full = (s, d) => { const g = s.kind === 'glance'; const full1 = n === 'teo' && t > 150 && !g; /* v4fix: at the nest the bunny is 0.2-0.5 m away, below and beside him: the head takes the whole direction (eyes only fine-tune) so he visibly looks AT it */ return { y: part(d.y, g ? HEAD.glanceShare : full1 ? 1 : HEAD.shareY, 15 * D2R), p: part(d.p, g ? HEAD.glanceShare : full1 ? 1 : HEAD.shareP, 10 * D2R) }; };
    const headOf = (j, d, depth = 0) => {
      const s = S[j]; const f = full(s, d); if (j <= 0 || depth > 5 || s.kind === 'glance' || s.target == null) return f;
      const sp = S[j - 1]; if (sp.target == null || sp.kind === 'glance') return f; const Pq = pts(sp); if (!Pq) return f; const dq = this.dirOf(n, Pq, e);
      const g = sstep((hypot(d.y - dq.y, d.p - dq.p) * R2D - 5) / 15); if (g >= 0.999) return f;
      const h = headOf(j - 1, dq, depth + 1); return { y: lerp(h.y, f.y, g), p: lerp(h.p, f.p, g) };
    };
    // the head's aim at time tt (pure in tt): the schedule's blend between the previous and the current segment
    const aimAt = (tt, i, cur, prv, Pc, Pp, dc, dp, amp, Hc, Hp) => {
      if (cur.target == null) Hc = Hp; if (prv.target == null) Hp = Hc; // into / out of a free look: only the weight moves
      const wc = (cur.target == null ? 0 : cur.w) * valid(dc, Pc), wp = (prv.target == null ? 0 : prv.w) * valid(dp, Pp);
      const Dh = clamp(0.32 + 0.011 * amp, 0.35, 1.2); const kh = i > 0 ? mj((tt - cur.t - HEAD.latency) / Dh) : 1;
      return { H: { y: clamp(lerp(Hp.y, Hc.y, kh), -(HEAD.yawMaxOf[n] ?? HEAD.yawMax), (HEAD.yawMaxOf[n] ?? HEAD.yawMax)), p: clamp(lerp(Hp.p, Hc.p, kh), HEAD.pitchUpOf[n] ?? HEAD.pitchUp, HEAD.pitchDownOf[n] ?? HEAD.pitchDown) }, w: lerp(wp, wc, kh), fullY: lerp(prv.target == null ? dc.y : dp.y, cur.target == null ? dp.y : dc.y, kh), kh };
    };
    const Hc0 = headOf(i, dc), Hp0 = i > 0 ? headOf(i - 1, dp) : Hc0;
    let { H, w, fullY } = aimAt(t, i, cur, prv, Pc, Pp, dc, dp, amp, Hc0, Hp0); // the full (unshared) direction, for the chest
    // V1 validation (MOVE-01, gaze: head <= 400 deg/s): two look keys closer together than the blend (0.7 s keys, 1.2 s blends) left the
    // first blend unfinished and the next one started from the finished state: the head jumped 60-100 deg in one frame (1550 deg/s at 1.9 s).
    // The aim is a causal box average of itself over the last 0.45 s (pure in t), so every switch spreads over >= 0.45 s
    { const W = HEAD.smoothOf?.[n] ?? HEAD.smooth ?? 0.45, M = 12; const H0f = fullY; let sy = H.y, sp = H.p, sw = w, sf = fullY, nn = 1; const keepT = this.t, keepQ = this._qbi;
      for (let k = 1; k <= M; k++) { const tt = t - W * k / M; const j = this.at(n, tt); if (j < 0) continue; this.t = tt; this._qbi = null;
        const cj = S[j], pj = S[j - 1] || cj; const Pcj = effP(cj) || this.freePoint(n, e), Ppj = effP(pj) || this.freePoint(n, e); const dcj = this.dirOf(n, Pcj, e), dpj = this.dirOf(n, Ppj, e); const ampj = hypot(dcj.y - dpj.y, dcj.p - dpj.p) * R2D;
        const fadeJ = 0; void fadeJ; const r = aimAt(tt, j, cj, pj, Pcj, Ppj, dcj, dpj, ampj, headOf(j, dcj), j > 0 ? headOf(j - 1, dpj) : headOf(j, dcj));
        const wr = (x) => Math.atan2(Math.sin(x), Math.cos(x)); sy += H.y + wr(r.H.y - H.y); sp += r.H.p; sw += r.w; sf += H0f + wr(r.fullY - H0f); nn++; }
      this.t = keepT; this._qbi = keepQ; H = { y: sy / nn, p: sp / nn }; w = sw / nn; fullY = sf / nn; }
    if (n === 'granny' || n === 'grandpa') { const wk = (this.S.lab?.report?.[n]?.walks || []).reduce((m, q) => max(m, mj((t - q.from + 0.3) / 0.5) * (1 - mj((t - q.to - 0.3) / 0.5))), 0); w *= 1 - 0.0 * wk; } // perf4 (user 18 Dec items 3, 4): Granny walks SIMPLY: eyes ahead, no chest / head turn toward Teo
    if (w > 1e-3) {
      // the chest takes 40 % of the smoothed yaw (MOVE-12; v1's formula, on the smoothed direction instead of the instantaneous one)
      const cq = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert()); const cf = V(0, 0, 1).applyQuaternion(cq).applyQuaternion(Qbi);
      const have = atan2(cf.x, cf.z);
      // the chest turn stays out when another body is within reach or a hand is being placed on a target (gate replica: the chest share
      // swung Joseph's returning hand 7 cm into Mary at 3:26.75 and Mary's forearm into his hand at 3:55-3:57; Teo's heart hand at 3:22.5)
      let near = 9; const c0 = A.pos('Spine2'); for (const [m, B] of Object.entries(this.S.actors)) if (m !== n && B.b?.Spine2) { const c1 = B.pos('Spine2'); near = min(near, hypot(c1.x - c0.x, c1.z - c0.z)); }
      const tw = (this.touchW[n] || []).reduce((m, [a, b]) => max(m, mj((t - a + 0.6) / 0.4) * (1 - mj((t - b) / 0.5))), 0);
      const chestK = (n === 'granny' || n === 'grandpa') ? sstep((near - 0.75) / 0.4) : 1 - tw; /* r8: Granny's lap-rest hands are always 'placed': her torso still turns toward Teo */ void near; /* tried: no chest share within an arm's reach of another body. Worse: Joseph's captured chest sway then put his right hand into Mary's forearm 43 times (gate replica); the chest share toward his target keeps him clear */
      const yawC = clamp(fullY, -1.2, 1.2) * w * chestK + have * (1 - chestK); const csh = HEAD.chestShareOf?.[n] ?? 0.2; this.turnB(A, 'Spine1', Qb, 0, (yawC - have) * csh); this.turnB(A, 'Spine2', Qb, 0, (yawC - have) * csh);
      // neck 40 % / head 60 % of what is left, toward the head target (from the head's current, captured + chest, direction)
      const hq = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert()); const hf = V(0, 0, 1).applyQuaternion(hq).applyQuaternion(Qbi);
      const cy = atan2(hf.x, hf.z), cp = -atan2(hf.y, hypot(hf.x, hf.z)); const wH = clamp(w * 1.3); /* r8: the head takes the full turn once the look is mostly on (w >= 0.77), so the eyes only fine-tune */ const dy = (H.y - cy) * wH, dpp = (H.p - cp) * w;
      this.turnB(A, 'Neck', Qb, dpp * 0.4, dy * 0.4); this.turnB(A, 'Head', Qb, dpp * 0.6, dy * 0.6);
    }
    A.holder.updateMatrixWorld(true);
    // r8 (V1 validation, head <= 300 deg/s): one-frame head spikes at clip switches (the captured turn / rise blends: 330-390 deg/s) are rate-limited to 264 deg/s
    // on sequential frames (dt < 0.1 s, forward); a jump in time (scrub, segment start) is not limited
    this.limitHead(n, t, 'a');
    // eyes: saccade toward the target (eyes lead), from the posed head; glance targets behind fall back to the main target
    const e2 = this.eyeOrigin(n); const ke = i > 0 ? mj((t - cur.t) / (0.035 + 0.0022 * amp)) : 1;
    const EP = Pp.clone().lerp(Pc, ke);
    const hq2 = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert());
    const d = EP.sub(e2).applyQuaternion(hq2.invert()); let ey = atan2(d.x, d.z) * R2D, ep = atan2(-d.y, hypot(d.x, d.z)) * R2D;
    // fixational micro-saccades (held between jumps; 40 ms moves)
    { const M = this.micro[n]; let lo = 0, hi = M.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (M[m][0] <= t) lo = m; else hi = m - 1; } const a = M[max(0, lo - 1)], b = M[lo]; const k = mj((t - b[0]) / 0.04); ey += lerp(a[1], b[1], k); ep += lerp(a[2], b[2], k); }
    const yMax = EYE.yawPerW * EYE.wMax, pMax = EYE.pitchPerW * EYE.wMax;
    // the iris must stay inside the drawn white: an elliptical range (headclip.mjs: with a square +-1.6 / +-1.6 range the iris crossed the
    // white's outline by 3-4.5 mm looking down-left / down-right)
    { const r = Math.hypot(ey / yMax, ep / pMax); if (r > 1) { ey /= r; ep /= r; } }
    // eyebrow flash on arriving at a person's face (look, not a glance), at most once per 3 s
    let flash = 0; for (let j = i; j >= max(1, i - 3); j--) { const s = S[j]; if (t - s.t > 0.9) break; if (s.kind === 'look' && !s.back && this.S.actors[s.target] && S[j - 1].target !== s.target && (j < 2 || s.t - S[j - 1].t > 1.0)) { flash = max(flash, sin(PI * clamp((t - s.t - 0.05) / 0.7))); } }
    this._qbi = null; this.eye[n] = { yaw: ey, pitch: ep, droop: 0.3 * clamp(ep / pMax) * (ep > 0 ? 1 : 0), flash: 0.12 * flash, head: H, w };
  }

  /** blink 0..1 at t (fast close 30 %, hold 10 %, slower open 60 %); 25 % longer when looking down */
  blink(n, t) {
    const down = clamp((this.eye[n]?.pitch || 0) / 16); const B = this.blinks[n]; let b = 0;
    let lo = 0, hi = B.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (B[m][0] <= t) lo = m; else hi = m - 1; }
    for (let j = max(0, lo - 1); j <= min(B.length - 1, lo + 1); j++) { const [tb, d0] = B[j]; const d = d0 * (1 + 0.25 * down); const u = (t - tb) / d; if (u < 0 || u > 1) continue; b = max(b, u < 0.28 ? mj(u / 0.28) : u < 0.45 ? 1 : 1 - mj((u - 0.45) / 0.55)); } // close 28 %, closed 17 %, open 55 %: >= 85 ms shut
    return b;
  }

  /** the eye morph weights from the eye-in-head angles (yaw left +, pitch down +) */
  lookWeights(n) { const E = this.eye[n] || { yaw: 0, pitch: 0 }; const o = {}; const wy = E.yaw / EYE.yawPerW, wp = E.pitch / EYE.pitchPerW; if (wy > 0) o.eyeLookLeft = wy; else o.eyeLookRight = -wy; if (wp > 0) o.eyeLookDown = wp; else o.eyeLookUp = -wp; return o; }
}

/** hair vertices that lie under a head covering (within 3 cm of it at bind) are skinned to the Head bone only. Ama's hair carries a
 *  small spring chain (Hair1-3, up to 50 % on 154 vertices at the back of the head); under her scarf (Head 100 %) the chain swung the
 *  covered hair out through the scarf by up to 18-20 mm while she walked (headclip.mjs, 72-88 s). Hidden hair needs no swing. */
export function rigidUnderCover(A, hairName, coverNames) {
  if (!A) return 0; const M = {}; A.obj.traverse((o) => { if (o.isSkinnedMesh) M[o.name] = o; }); const h = M[hairName]; if (!h) return 0;
  const head = h.skeleton.bones.indexOf(A.b.Head); if (head < 0) return 0;
  const bind = (m) => { const p = m.geometry.attributes.position; const v = new THREE.Vector3(); return Array.from({ length: p.count }, (_, i) => v.fromBufferAttribute(p, i).applyMatrix4(m.bindMatrix).clone()); };
  const C = coverNames.filter((c) => M[c]).flatMap((c) => bind(M[c])); if (!C.length) return 0; const H = bind(h);
  const si = h.geometry.attributes.skinIndex, sw = h.geometry.attributes.skinWeight; let n = 0;
  for (let i = 0; i < si.count; i++) {
    let other = 0; for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > 0 && si.getComponent(i, k) !== head) other += sw.getComponent(i, k); if (other <= 0) continue;
    let near = false; for (const c of C) if (c.distanceToSquared(H[i]) < 0.0009) { near = true; break; } if (!near) continue;
    si.setXYZW(i, head, 0, 0, 0); sw.setXYZW(i, 1, 0, 0, 0); n++;
  }
  si.needsUpdate = true; sw.needsUpdate = true; return n;
}
