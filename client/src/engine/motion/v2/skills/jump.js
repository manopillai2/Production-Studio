// Running and jumping: captured clips as full-body acts (their own root travel), the age rule for toddler hops, and the
// foot checks (floor contact, slide, flight, knees). Pure functions of t.
import * as THREE from 'three';
import { newPose, BONES } from '../../../human/Clip.js';

const Q = () => new THREE.Quaternion();
const LEG = ['Hips', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'];

/** the time in loop clip `to` whose legs look most like clip `from` at time u (so run_start -> jog -> run_stop do not swap legs) */
export function matchPhase(motion, lib, from, u, to) {
  const lab = new motion.LabCast(lib); const a = lab.clip(from), b = lab.clip(to); const P = newPose(), R = newPose(); a.sample(u, P, 1);
  let best = 0, bs = Infinity; const dur = b.loop ? b.loopLen() / b.fps : b.duration;
  for (let v = 0; v < dur; v += 1 / 60) { b.sample(v, R, 1); let s = 0; for (const n of LEG) { const o = BONES.indexOf(n) * 4; let d = 0; for (let k = 0; k < 4; k++) d += P.q[o + k] * R.q[o + k]; s += 1 - d * d; } if (s < bs) { bs = s; best = v; } }
  return best;
}

/** stand, start running, jog `cycles` strides, stop. rate: playback (children step faster than the adult capture) */
export function runEvents(motion, lib, { t = 0.8, cycles = 2, rate = 1 } = {}) {
  const lab = new motion.LabCast(lib); const start = lab.clip('run_start'), jog = lab.clip('run_jog'), stop = lab.clip('run_stop');
  const j0 = matchPhase(motion, lib, 'run_start', start.duration, 'run_jog'); const cyc = jog.loopLen() / jog.fps;
  // leave the jog at the phase that best matches the first frame of the stop
  const j1 = matchPhase(motion, lib, 'run_stop', 0, 'run_jog'); let len = cycles * cyc + (((j1 - j0) % cyc) + cyc) % cyc;
  const dS = start.duration / rate, dJ = len / rate, dP = stop.duration / rate;
  return { events: [{ act: t, clip: 'run_start', rate, dur: dS, blend: 0.35 }, { act: t + dS, clip: 'run_jog', at: j0, rate, dur: dJ, blend: 0.25 }, { act: t + dS + dJ, clip: 'run_stop', rate, dur: dP, blend: 0.25 }], from: t, to: t + dS + dJ + dP };
}

/** height (m) of one sole above the floor, against the rest pose (negative = through the floor) */
export const soleHeight = (A, s) => Math.min(A.pos(`${s}Foot`).y - A.restPos[`${s}Foot`].y, A.pos(`${s}ToeBase`).y - A.restPos[`${s}ToeBase`].y);
export const airHeight = (A) => Math.min(soleHeight(A, 'Left'), soleHeight(A, 'Right'));
export const kneeAngle = (A, s) => { const u = A.pos(`${s}Leg`).sub(A.pos(`${s}UpLeg`)).normalize(), v = A.pos(`${s}Foot`).sub(A.pos(`${s}Leg`)).normalize(); return Math.acos(Math.max(-1, Math.min(1, u.dot(v)))) * 180 / Math.PI; };

/** Full-body acts need their own foot lock (the core's is built for walks and idles: on run / jump / dance clips it slid feet and
 *  pushed soles through the floor). Call once after cast.bake(): it replaces that person's lock tables; everything else in the
 *  engine stays. A foot is planted while the clip says so and its sole is low; the BALL of the foot is pinned (rolls and pivots
 *  keep their contact), the sole sits on the floor; between contacts the correction eases across and the sole never dips. */
export function lockFeet(cast, name, A) {
  const T = cast.lab.B[name]; const F = T.F; const rec = T.rec;
  delete T.fyT; delete T.fyW; delete T.fflat; const want = {};
  const low = (s, f) => Math.min(rec.ank[s][f].y - A.restPos[`${s}Foot`].y, rec.toe[s][f].y - A.restPos[`${s}ToeBase`].y);
  const down = (s, ci, f) => { const c = T.con[f * 2 + ci], h = low(s, f); return (c >= 0.9 && h < 0.05) || (c >= 0.4 && h < 0.025); };
  for (const [s, ci] of [['Left', 0], ['Right', 1]]) {
    const rA = A.restPos[`${s}Foot`].y, rT = A.restPos[`${s}ToeBase`].y;
    const sole = Float32Array.from({ length: F }, (_, f) => Math.min(rec.ank[s][f].y - rA, rec.toe[s][f].y - rT));
    const on = Array.from({ length: F }, (_, f) => down(s, ci, f));
    const spans = []; for (let f = 0, a = -1; f <= F; f++) { if (f < F && on[f]) { if (a < 0) a = f; } else if (a >= 0) { if (f - a >= 2) spans.push([a, f - 1]); a = -1; } }
    const K = []; // split where the ball has really moved on (a re-step): 3 cm
    for (const [a, b] of spans) { let s0 = a; for (let f = a + 1; f <= b; f++) if (Math.hypot(rec.toe[s][f].x - rec.toe[s][s0].x, rec.toe[s][f].z - rec.toe[s][s0].z) > 0.03) { if (f - 1 - s0 >= 1) K.push([s0, f - 1]); s0 = f + 3; f = s0; } if (s0 <= b - 1) K.push([s0, b]); }
    const anchor = K.map(([a, b]) => { let x = 0, z = 0; for (let f = a; f <= b; f++) { x += rec.toe[s][f].x; z += rec.toe[s][f].z; } return [x / (b - a + 1), z / (b - a + 1)]; });
    const fix = new Float32Array(F * 3); const at = (k, f) => [anchor[k][0] - rec.toe[s][f].x, -sole[f], anchor[k][1] - rec.toe[s][f].z];
    for (let f = 0, k = 0; f < F; f++) {
      while (k < K.length && K[k][1] < f) k++;
      let v;
      if (k < K.length && f >= K[k][0]) v = at(k, f);
      else if (!K.length) v = [0, Math.max(0, -sole[f]), 0];
      else {
        const p = k > 0 ? at(k - 1, K[k - 1][1]) : at(0, K[0][0]), n = k < K.length ? at(k, K[k][0]) : p;
        const a = k > 0 ? K[k - 1][1] : 0, b = k < K.length ? K[k][0] : F - 1; const u = Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a))); const w = u * u * (3 - 2 * u);
        const d = Math.min(k > 0 ? f - a : 99, k < K.length ? b - f : 99); const o = s === 'Left' ? 'Right' : 'Left'; const speed = Math.hypot(rec.toe[s][f].x - rec.toe[s][Math.max(0, f - 1)].x, rec.toe[s][f].z - rec.toe[s][Math.max(0, f - 1)].z); const stepping = speed > 0.012 || down(o, 1 - ci, f) || low(o, f) - low(s, f) > 0.012; const clear = stepping ? 0.026 * Math.min(1, d) : 0; // a step or stride is lifted; a two-foot jump is not raised // a moving foot does not skim
        v = [p[0] + (n[0] - p[0]) * w, Math.max(0, clear - sole[f]), p[2] + (n[2] - p[2]) * w];
      }
      fix.set(v, f * 3);
    }
    T.fix[s] = fix; T.stances[s] = K;
    want[s] = Array.from({ length: F }, (_, f) => [rec.toe[s][f].x + fix[f * 3], sole[f] + fix[f * 3 + 1], rec.toe[s][f].z + fix[f * 3 + 2]]);
  }
  // the engine's later layers (ankle limits, sole floor, age posture) move the foot again: correct the tables from the posed result
  for (let it = 0; it < 3; it++) for (let f = 0; f < F; f++) {
    cast.lab.applyFrame(A, T, f, 0, cast.P[name], true);
    for (const s of ['Left', 'Right']) {
      const ball = A.pos(`${s}ToeBase`); const w = want[s][f]; const c = T.fix[s]; const lim = (v) => Math.max(-0.03, Math.min(0.03, v));
      c[f * 3] += lim(w[0] - ball.x); c[f * 3 + 1] += lim(w[1] - soleHeight(A, s)); c[f * 3 + 2] += lim(w[2] - ball.z);
    }
  }
}

/** after posing: a foot whose toe is under the floor is pitched level about its ankle (the ankle stays where it is) */
export function toesUp(A) {
  for (const s of ['Left', 'Right']) {
    const low = A.restPos[`${s}ToeBase`].y - A.pos(`${s}ToeBase`).y; if (low <= 0.002) continue;
    const ank = A.pos(`${s}Foot`); const v = A.pos(`${s}ToeBase`).sub(ank); const len = v.length(); const y = Math.min(0.95 * len, v.y + low);
    const h = Math.hypot(v.x, v.z); const k = h > 1e-5 ? Math.sqrt(len * len - y * y) / h : 0;
    A.worldTurn(A.b[`${s}Foot`], Q().setFromUnitVectors(v.clone().normalize(), v.clone().set(v.x * k, y, v.z * k).normalize())); A.holder.updateMatrixWorld(true);
  }
}

/** sample the scene at 30 fps and measure what the feet do:
 *  slideCm: the largest drift of a planted point (ball of the foot, else ankle) during one unbroken floor contact;
 *  sinkCm: deepest sole under the floor; airCm: highest both-feet clearance; contacts: number of floor contacts seen */
export function footReport(A, pose, duration, { touch = 0.012 } = {}) {
  const r = { slideCm: 0, sinkCm: 0, airCm: 0, contacts: 0, worstAt: 0 };
  const anchor = { Left: null, Right: null };
  for (let t = 0; t <= duration; t += 1 / 30) {
    pose(t); A.holder.updateMatrixWorld(true);
    r.airCm = Math.max(r.airCm, airHeight(A) * 100);
    for (const s of ['Left', 'Right']) {
      r.sinkCm = Math.max(r.sinkCm, -soleHeight(A, s) * 100);
      const ball = A.pos(`${s}ToeBase`), ank = A.pos(`${s}Foot`);
      const bOn = ball.y - A.restPos[`${s}ToeBase`].y < touch, aOn = ank.y - A.restPos[`${s}Foot`].y < touch;
      const a = anchor[s];
      if (!bOn && !aOn) { anchor[s] = null; continue; }
      const key = bOn ? 'ball' : 'ank'; const p = bOn ? ball : ank;
      if (!a || !a[key]) { if (!a) r.contacts++; anchor[s] = { ...(a || {}), [key]: p.clone() }; if (a) delete anchor[s][key === 'ball' ? 'ank' : 'ball']; continue; }
      const d = Math.hypot(p.x - a[key].x, p.z - a[key].z) * 100; if (d > r.slideCm) { r.slideCm = d; r.worstAt = t; }
    }
  }
  return r;
}
