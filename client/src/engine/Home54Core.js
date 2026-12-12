// Episode 54 "My Little Home": posing core copied from Nick12.js (ep 52 v8, validated): footfalls, one person at time t, calm faces.
// Copied on purpose so Nick12 and every delivered film stay untouched (PROC-04).
import { Journey, V, clamp, ease, ramp, pulse, lerp } from './Hill45Rig.js';
import { palmLevel } from './Nick12Hands.js';
const { PI, sin, cos, min, max, abs, hypot } = Math;
export { clamp, ease, ramp, pulse, lerp };

export const noise = (i, seed) => { const v = sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
export const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = Math.floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = Math.floor(t / 4.1); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.1 + noise(k, seed) * 2.6; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
/** calm, young faces: soft smile and cheeks, brows barely lifted, never stretched eyes */
export function calm(t, seed, { smile = 0.6, joy = 0, surprise = 0, closed = 0, squint = 0, mouth = null } = {}) {
  const shut = max(closed, blinks(t, seed) * (closed > 0.5 ? 0 : 1));
  const w = {
    eyeBlinkLeft: shut, eyeBlinkRight: shut, eyeSquintLeft: 0.08 + joy * 0.28 + squint, eyeSquintRight: 0.08 + joy * 0.28 + squint, cheekSquintLeft: 0.22 + joy * 0.25 + squint * 0.5, cheekSquintRight: 0.22 + joy * 0.25 + squint * 0.5,
    eyeWideLeft: surprise * 0.22, eyeWideRight: surprise * 0.22, browOuterUpLeft: 0.12 + surprise * 0.3, browOuterUpRight: 0.12 + surprise * 0.3, browInnerUp: 0.03 + surprise * 0.22,
  };
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = min(1, smile + joy * 0.2) * (1 - talk * 0.55);
  w.mouthSmileLeft = sm; w.mouthSmileRight = sm;
  if (mouth) Object.assign(w, mouth);
  return w;
}

/** footfalls (copy of Nick12Kids stepFeet): each foot plants for `duty` of its two-step cycle and swings the rest; the stance foot stays where it landed */
export function stepFeetS(walk, step, lateral, duty = 0.62) {
  const { w, s } = walk; const n = max(1, Math.round(w.len / step)); const Ls = w.len / n; const x = s / Ls; const out = {}; let u = 0;
  for (const [name, side, par] of [['Left', 1, 0], ['Right', -1, 1]]) {
    const q = (x - par) / 2; const m = Math.floor(q); const ph = q - m;
    const at = (k) => { const d = clamp((2 * k + par + duty) * Ls, 0, w.len); const th = Journey.tangent(w, d); return Journey.along(w, d).add(V(cos(th) * side * lateral, 0, -sin(th) * side * lateral)); };
    if (ph < duty) out[name] = { p: at(m), lift: 0 };
    else { const k = (ph - duty) / (1 - duty); out[name] = { p: at(m).lerp(at(m + 1), ease(k)), lift: sin(PI * k) }; u = max(u, k); }
  }
  out.phase = x * PI; out.swing = sin(x * PI); out.u = u; return out;
}

/** one person at time t (copied from Nick12.person; o.seatH sets the hip height when seated) */
export function person(A, J, t, cam, o) {
    const state = J.at(t);
    let root = state.p.clone(); let heading = state.heading; let pitch = 0; let walk = state.walk;
    const k = A.k; const h = A.height;
    if (o.root) { const r = o.root(t, root, heading); if (r) { root = r.p; heading = r.heading ?? heading; pitch = r.pitch || 0; walk = r.walk === undefined ? null : r.walk; } }
    A.place(root, heading, pitch, k);
    A.holder.updateMatrixWorld(true);
    const S = A.style = o.style;
    S.step = A.hipY * (S.reach || 0.82);
    /* v5: a normal walker. Step length follows the speed (about 1.75 steps/s), each foot is planted for 62% of its cycle (heel-toe, no slide), arms swing opposite to the legs (a quarter cycle was wrong in v4), pelvis and chest counter-rotate */
    const gaitS = (w) => { const sp = w.len / max(0.4, w.b - w.a); return { step: clamp(sp / 1.3, 0.2, Math.min(0.5, 0.8 * (A.hipY - A.ankle) / A.k)), duty: 0.62 }; }; /* v7: about 1.3 steps/s (v6 1.75), a step never longer than 0.8 leg lengths (no deep bobbing) */
    const gait = walk ? gaitS(walk.w) : null;
    const feet = walk ? stepFeetS({ w: walk.w, s: min(walk.s, walk.w.len - 1e-3) }, gait.step, S.width, gait.duty) : null;
    let blend = null; /* the last / first footfall fades to or from the standing pose over 0.45 s */
    if (!walk) for (const w of J.walks) { if (w.len < 0.2) continue; const g = gaitS(w); if (t >= w.b && t < w.b + 0.45) blend = { f: stepFeetS({ w, s: w.len - 1e-3 }, g.step, S.width, g.duty), k: 1 - ease((t - w.b) / 0.45) }; else if (t < w.a && t >= w.a - 0.4) blend = { f: stepFeetS({ w, s: 0 }, g.step, S.width, g.duty), k: ease((t - (w.a - 0.4)) / 0.4) }; }
    const moving = walk ? clamp(min(walk.s, walk.w.len - walk.s) / (gait.step * 0.8)) : 0;
    const phase = feet ? feet.phase : 0;
    const crouch = (o.crouch?.(t) || 0) * h; const kneel = o.kneel?.(t) || 0; const seat = o.seat?.(t) || 0;
    const lean = (o.lean?.(t) || 0) + S.lean + (walk ? 0.02 : 0);
    const shift = held(t, S.seed, 4.6) * 0.016 * (1 - (o.still?.(t) || 0));
    const bob = feet ? (sin(phase) ** 2 - 0.5) * S.bob * ease(moving) - S.bob * 0.4 : 0; /* v8: sin^2 (abs(sin) has a cusp at every foot change) */
    const sway = feet ? sin(phase) * S.sway * moving : shift * (1 - seat) * (1 - kneel);
    const breathe = sin(t * S.breath + S.seed) * (1 - (o.stillK ?? 0.6) * (o.still?.(t) || 0));
    let drop = crouch + kneel * A.hipY * 0.42 + seat * (A.hipY - (o.seatH ?? 0.47));
    if (feet) for (const side of ['Left', 'Right']) { const f = feet[side]; const hip = A.local((side === 'Left' ? 1 : -1) * A.hipX / k, A.hipY / k, 0); const d = hypot(f.p.x - hip.x, f.p.z - hip.z); const L = (A.hipY - A.ankle) * 0.995; const need = (A.hipY - A.ankle) - Math.sqrt(max(0.01, L * L - d * d)); drop = max(drop, need - bob); }
    A.shift('Hips', (sway) / k, (bob - drop) / k, (-kneel * 0.06) / k);
    A.turn('Hips', 0, feet ? -cos(phase) * S.hipYaw * moving : 0, feet ? sin(phase) * S.roll * moving : -shift * 1.2);
    A.turn('Spine', lean * 0.4, feet ? cos(phase) * S.hipYaw * 0.8 * moving : (o.twist?.(t) || 0) * 0.35, feet ? -sin(phase) * S.roll * 0.7 * moving : shift * 0.8);
    A.turn('Spine1', lean * 0.35 + breathe * 0.006, feet ? cos(phase) * S.chest * moving : (o.twist?.(t) || 0) * 0.35, 0);
    A.turn('Spine2', lean * 0.25 + breathe * 0.008 - (o.laugh?.(t) || 0) * 0.07, (o.twist?.(t) || 0) * 0.3, 0);
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      let target; let footPitch = 0; let toeOut = m * S.toeOut;
      if (feet) {
        const f = feet[side]; target = f.p.clone(); target.y += A.ankle + f.lift * S.clear;
        const rel = target.clone().sub(root); const ahead = rel.x * sin(heading) + rel.z * cos(heading);
        footPitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : ahead < -S.step * 0.2 ? 0.25 * moving : 0;
        if (o.footLift) target.y += max(0, footPitch) * 0.18 + max(0, -footPitch) * 0.1; // v3: toe-off / heel strike lift the ankle so the sole does not sink into the floor
      } else {
        target = A.local(m * (A.hipX + 0.015 * (h / 1.6)) / k, A.ankle / k, 0);
        if (kneel > 0) target.lerp(m > 0 ? A.local(A.hipX, A.ankle, A.hipY * 0.42) : A.local(-A.hipX, A.ankle * 1.2 + (o.footLift ? 0.16 : 0), -A.hipY * 0.55), kneel);
        if (seat > 0) target.lerp(A.local(m * (A.hipX + 0.02), A.ankle, A.hipY * (typeof o.seatReach === 'function' ? o.seatReach(t) : (o.seatReach ?? 0.7))), seat);
        if (blend && blend.k > 0.001) { const f = blend.f[side]; const tp = f.p.clone(); tp.y += A.ankle + f.lift * S.clear; target.lerp(tp, blend.k); }
      }
      const x = o.foot?.(t, side, target); if (x) target = x;
      A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, A.dir(m * 0.1, seat * 0.6, 1));
      A.level(`${side}Foot`, footPitch + (m < 0 ? kneel * 1.1 : 0));
      A.turn(`${side}Foot`, 0, toeOut, 0);
    }
    for (const [side, m, tr] of [['Left', 1, o.left], ['Right', -1, o.right]]) {
      const swing = feet ? -cos(phase + (m > 0 ? 0 : PI)) * S.swing * moving : 0;
      const sh = A.pos(`${side}Arm`);
      const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(h * S.out)).add(V(0, -A.arm * (0.95 - abs(swing) * 0.08), 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.06 + swing + seat * 0.35)));
      const target = tr(A, m < 0 ? t - 0.07 : t, relaxed);
      const d = target.clone().sub(sh); if (d.length() > A.arm * 0.985) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.985);
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, o.pole?.(t, m, A) ?? A.dir(m * 0.8, -0.45, -0.6)); /* v6: o.pole lifts the elbow when the hand reaches down into the sack from above */
      palmLevel(A, side, m, o.palm?.(t, side, m));
      A.grip(side, o.grip?.(t, side) ?? 0.28);
    }
    A.gaze(o.gaze(A, t, cam), 0.9 * (o.gazeK?.(t) ?? 1));
    A.turn('Head', held(t, S.seed + 3, 2.9) * 0.03 * (1 - (o.still?.(t) || 0)) + (o.nod?.(t) || 0), held(t, S.seed + 7, 2.3) * 0.05 * (1 - (o.still?.(t) || 0)) + (o.yaw?.(t) || 0), (o.tilt?.(t) ?? held(t, S.seed + 11, 3.7) * 0.07) * (1 - 0.7 * (o.still?.(t) || 0)));
    return state;
}
