// Ep 55 v3 "natural movement" (opt-in: setting.kings1Move = 'natural'; user feedback on preview v2: "Correct all the
// movements of characters.. walking, turning, dancing, every movements"). Same stage, timings, cameras and hand targets as
// Kings1.js; what changes is HOW a body gets there: real footsteps (Kings3Gait.js), hips that follow the legs, head and
// chest leading a turn, arms swinging against the legs, step-then-lower kneels, a step-touch dance, unsynchronised gestures.
import * as THREE from 'three';
import { Kings1Stage, SPECS, KNEEL, CROUCH, LEAN, SEAT, NODS, HOP, COUNT, KINGS, STARS, REAL_REACH, SINGERS, LOOK, REACT, LAG, E, Es, hit, hits } from './Kings1.js';
import { clamp, ramp, lerp } from './Hill45Rig.js';
import { palmLevel, armPole, armPush } from './Nick12Hands.js';
import { V, wrap, END } from './Kings1Moves.js';
import { bakeGait } from './Kings3Gait.js';

const { PI, sin, cos, min, max, abs, atan2, hypot, acos } = Math;
const soft = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
const kid = (n) => n === 'tobi' || n === 'lila';
/** transient gestures start a little before or after one another, so a group never moves as one */
const OFFSET = { melchior: 0.0, caspar: 0.09, balthazar: -0.07, tobi: 0.13, lila: -0.11, mary: 0.05, joseph: 0.11 };
/** step-touch on the beat (0.418 s) in the two Hallelujahs; Mary rocks the baby instead */
const BEAT = 0.418; const BEAT0 = 0.2682;
const DANCE = [[179.2, 187.0], [222.0, 236.6]];
const danceK = (t) => DANCE.reduce((s, [a, b]) => s + E(t, a, b, 1.0, 1.0), 0);
/** sideways place (0..1) of each foot through one four-beat step-touch */
function stepTouch(t) {
  const p = (((t - BEAT0) / (4 * BEAT)) % 1 + 1) % 1; const q = p * 4; const i = Math.floor(q); const u = soft((q - i) / 0.75);
  const L = [u, 1, 1, 1 - u][i]; const R = [0, u, 1 - u, 0][i];
  const lift = sin(PI * clamp((q - i) / 0.75));
  return { L, R, liftL: i === 0 || i === 3 ? lift : 0, liftR: i === 1 || i === 2 ? lift : 0, mid: 0.5 - 0.5 * cos(2 * PI * (p - 0.04)) };
}

export class NaturalStage extends Kings1Stage {
  static async create(opts) {
    const s = await super.create(opts);
    s.gaits = {};
    for (const [n, A] of Object.entries(s.actors)) {
      const child = kid(n); const elder = n === 'melchior' || n === 'mary';
      s.gaits[n] = bakeGait(s.routes[n], { end: END, lat: A.hipX + 0.015, toeOut: SPECS[n][3].toeOut, swing: child ? 0.33 : elder ? 0.5 : 0.46, gap: child ? 0.06 : 0.1 });
    }
    // camels walk like camels (both legs of one side nearly together) and not in step with one another
    let i = 0;
    for (const { beast, route } of Object.values(s.beasts)) {
      if (route.spec.kind !== 'camel') continue;
      beast.phases = { BL: 0, FL: 0.14, BR: 0.5, FR: 0.64 };
      const off = [0, 0.37, 0.71][i++] * beast.stride; const pose = beast.pose.bind(beast);
      beast.pose = (o) => {
        const bend = o.path && o.walkK > 0 ? wrap(o.path(o.walk + 1.2).heading - o.heading) : 0; // neck into the turn first
        pose({ ...o, walk: o.walk + off, path: o.path && ((d) => o.path(d - off)), headYaw: (o.headYaw || 0) + clamp(bend, -0.6, 0.6) * o.walkK });
      };
    }
    return s;
  }

  sway() { return 0; } // the old spine-only wobble; weight now shifts from the feet up (person)

  /** as Kings1: what each person looks at, but a big turn of the head takes longer and a target overhead never spins it */
  lookTarget(A, t, cam) {
    const keys = LOOK[A.name]; const from = A.headPoint(); const heading = A.holder.rotation.y;
    const dir = (v) => {
      const d = this.point(v, t, cam, A).clone().sub(from); const flat = hypot(d.x, d.z);
      const y = wrap(atan2(d.x, d.z) - heading);
      return [y * (1 - clamp((abs(y) - 1.8) / 1.0)) * soft(flat / (d.length() || 1) / 0.45), atan2(d.y, flat)]; // behind, or overhead: eyes ahead
    };
    const blend = (p, q, w) => [lerp(p[0], q[0], w), lerp(p[1], q[1], w)];
    let i = 0; while (i + 1 < keys.length && t > keys[i + 1][0]) i++;
    const j0 = max(0, i - 3); let a = dir(keys[j0][1]); let starry = keys[j0][1] === 'star' ? 1 : 0;
    for (let j = j0 + 1; j <= i; j++) {
      const b = dir(keys[j][1]); const dur = clamp(hypot(b[0] - a[0], b[1] - a[1]), 1.15, 1.5); // done before the star's own re-marks
      const w = ramp(t, keys[j][0], keys[j][0] + dur);
      a = blend(a, b, w); starry = lerp(starry, keys[j][1] === 'star' ? 1 : 0, w);
    }
    for (const [at, what, to] of REACT) { if (t < 62) break; const w = E(t, at + LAG[A.name], to + LAG[A.name], 1.1, 1.3); if (w > 0) a = blend(a, dir(what), w); }
    const sing = SINGERS.reduce((m, [p, q, who]) => (who.includes(A.name) ? max(m, E(t, p - 0.3, q - 0.6, 0.8, 0.8)) : m), 0);
    if (sing > 0) a = blend(a, dir('cam'), 0.3 * sing * (1 - starry));
    const yaw = heading + a[0];
    return from.add(V(sin(yaw) * cos(a[1]), sin(a[1]), cos(yaw) * cos(a[1])).multiplyScalar(3));
  }

  /** as Kings1, the laid-on gestures shifted per person, with a small overshoot and settle */
  hand(A, i, t, relaxed) {
    const m = i ? -1 : 1; const H = this.hands[A.name]; const c = { A, S: this, t, m };
    const rest = { p: relaxed, palm: null, grip: 0.28 };
    const at = (spec) => { if (!spec) return rest; const r = spec(c); return { p: r.p, palm: r.palm, grip: r.grip ?? 0.28 }; };
    const mixTo = (a, b, w, arc = true) => {
      if (w <= 0) return a;
      const p = a.p.clone().lerp(b.p, w); const k = clamp(w);
      if (arc) { const lift = sin(PI * k) * min(0.09, a.p.distanceTo(b.p) * 0.24); p.y += lift * 0.5; p.addScaledVector(A.dir(0, 0, 1), lift); p.addScaledVector(A.dir(m, 0, 0), lift * 0.35); }
      const palm = (x) => V(...(x.palm || [-m, -0.35, 0.3]));
      return { p, palm: palm(a).lerp(palm(b), k).toArray(), grip: lerp(a.grip, b.grip, k) };
    };
    const keys = H.base[i]; let k = -1; while (k + 1 < keys.length && t >= keys[k + 1][0]) k++;
    let cur = rest;
    if (k >= 0) { const [s, spec, dur = 0.6] = keys[k]; const w = ramp(t, s, s + dur); cur = w >= 1 ? at(spec) : mixTo(at(k > 0 ? keys[k - 1][1] : null), at(spec), w); }
    const tg = t - OFFSET[A.name];
    for (const [a, b, spec, din, dout] of H.over[i]) {
      const e = E(tg, a, b, din * 1.1, dout * 1.25);
      if (e > 0.001) cur = mixTo(cur, at(spec), e + 0.06 * hit(tg, a + din * 0.8, 0.55));
    }
    return cur;
  }

  person(A, t, cam) {
    const n = A.name; const route = this.routes[n]; const S = A.style; const G = this.ground;
    const h = A.height; const g = this.gaits[n].at(t);
    const heading = route.heading(t);
    const root = route.state(t).p;
    const hopT = HOP[n] || [];
    const hop = hopT.reduce((m, c) => max(m, hit(t, c, 0.45)), 0) * (kid(n) ? 0.055 : 0.03);
    const dip = hopT.reduce((m, c) => max(m, hit(t, c - 0.24, 0.3), 0.8 * hit(t, c + 0.4, 0.36)), 0); // gather, then land soft
    const kneel = min(1, Es(t, KNEEL[n] || [])); const seat = n === 'mary' ? SEAT(t) : 0;
    const still = max(0.6 * E(t, 146, 167, 2, 2), n === 'caspar' ? E(t, 108.6, 111.6, 0.4, 0.6) : 0);
    const move = clamp(g.speed / 0.45);
    const dance = n === 'mary' ? 0 : danceK(t) * (1 - kneel) * (1 - move);
    const st = stepTouch(t);
    const groove = dance * (kid(n) ? 0.16 : n === 'balthazar' ? 0.075 : 0.12) * h; // Balthazar stands at the edge of the wide shots
    // the chorus sway: hips travel on the slow pulse, adults half as fast as the children
    const chorus = (kid(n) ? 0 : E(t, 127.0, 140.0, 1, 1)) + E(t, 210.4, 221.6, 1, 1);
    const pulse = chorus * (1 - kneel) * (1 - move) * sin((t - BEAT0) * PI / (kid(n) ? 2 * BEAT : 4 * BEAT));
    // weight goes from one foot to the other: in steps, in the dance, and slowly while standing
    const shift = sin(t * 2 * PI / (6.5 + S.seed % 3) + S.seed) * sin(t * 0.83 + S.seed * 2) * 0.022 * (1 - still) * (1 - move) * (1 - dance);
    const sway = (g.side * S.sway * 0.8 + shift) * (1 - seat) * (1 - kneel) + (st.mid - 0.5) * groove * 0.5 + st.mid * groove * 0.5 + pulse * 0.03 * h;
    root.y = G(root.x, root.z) + hop;
    A.place(root, heading, 0, 1);
    A.holder.updateMatrixWorld(true);
    let crouch = Es(t, CROUCH[n] || []) * h; let lean = Es(t, LEAN[n] || []) + S.lean + clamp(g.speed * 0.07 + g.lean * 0.12, -0.04, 0.09);
    if (A.real) for (const [a, b, dc, dl, i, o] of REAL_REACH[n] || []) { const k = E(t, a, b, i, o); crouch += k * dc * h; lean += k * dl; }
    const breathe = sin(t * S.breath + S.seed) * (1 - 0.5 * still);
    const breath = sin(t * 0.9 + S.seed * 1.7);
    const bob = (g.rise - 0.75) * S.bob * 1.15 * move;
    const beat = 0.5 + 0.5 * cos((t - BEAT0) * 2 * PI / BEAT);
    const lower = soft((kneel - 0.18) / 0.82); // the foot goes back first, then the knee goes down
    let drop = crouch * (1 - 0.4 * kneel) + lower * max(0, A.hipY - A.thigh - (A.real ? (kid(n) ? 0.065 : 0.07) : 0.045) * h) + seat * max(0, A.hipY - 0.28)
      + dip * 0.05 * h + dance * beat * 0.026 * h + abs(shift) * 0.25 + abs(pulse) * 0.008 * h;
    const across = V(cos(heading), 0, -sin(heading)); // the body's left in the world
    const legs = [['Left', 1], ['Right', -1]].map(([sname, sgn]) => {
      const f = g.feet[sname]; const p = V(f.x, 0, f.z);
      const dl = sgn > 0 ? st.L : st.R; const dlift = (sgn > 0 ? st.liftL : st.liftR) * dance;
      p.addScaledVector(across, dl * groove);
      const up = max(0, f.pitch) * h * 0.055;
      p.y = G(p.x, p.z) + A.ankle + f.lift * S.clear + dlift * 0.03 * h + up + hop;
      return { sname, sgn, p, pitch: f.pitch + dlift * 0.18, yaw: wrap(f.yaw - heading) };
    });
    // the hips come down as far as both legs need
    for (const f of legs) {
      const hip = A.local(f.sgn * A.hipX + sway, A.hipY, 0); const d = hypot(f.p.x - hip.x, f.p.z - hip.z); const L = (A.hipY - A.ankle) * 0.998;
      const need = (hip.y - f.p.y) - Math.sqrt(max(0.01, L * L - d * d)) - bob;
      drop = max(drop, need * (1 - kneel) * (1 - seat));
    }
    const count = COUNT[n] ? E(t, COUNT[n] - 0.15, COUNT[n] + 0.7, 0.45, 0.5) : 0;
    const twist = (g.fwdR - g.fwdL) / max(0.2, A.hipY) * move; // the hip of the leading leg comes forward
    const bend = sin(PI * kneel);
    A.shift('Hips', sway, bob - drop - count * 0.012, -kneel * 0.04 - seat * 0.02 + count * 0.07 - max(0, lean - 0.1) * h * 0.05);
    A.turn('Hips', 0, twist * S.hipYaw * 2.2, -g.side * S.roll * 0.6 * move - shift * 1.4 + (st.mid - 0.5) * dance * 0.09 + pulse * 0.05);
    const lead = g.chest;
    A.turn('Spine', (lean + bend * 0.16) * 0.4, -twist * S.hipYaw * 1.6 + lead * 0.3, g.side * S.roll * 0.45 * move + shift * 0.9 - (st.mid - 0.5) * dance * 0.08 - pulse * 0.07);

    // where the hands want to be on an unbent chest: tells the chest and shoulders how much to join in
    const want = [['Left', 1], ['Right', -1]].map(([sname, sgn], i) => {
      const sh = A.pos(`${sname}Arm`); const hang = sh.clone().add(V(0, -A.arm * 0.93, 0));
      const s = this.hand(A, i, i ? t - 0.07 : t, hang);
      return { up: clamp((s.p.y - sh.y) / A.arm + 0.25), fwd: clamp(s.p.clone().sub(sh).dot(A.dir(0, 0, 1)) / A.arm) };
    });
    const raised = (want[0].up + want[1].up) / 2;
    A.turn('Spine1', (lean + bend * 0.16) * 0.35 + breathe * 0.006 - raised * 0.05, -twist * S.chest * 1.6 + lead * 0.35 + (want[1].fwd - want[0].fwd) * 0.07, (want[0].up - want[1].up) * -0.05);
    A.turn('Spine2', (lean + bend * 0.1) * 0.25 + breathe * 0.009 - raised * 0.04, lead * 0.2, 0);

    const leftStep = legs[0]; const rightStep = legs[1];
    for (const f of [leftStep, rightStep]) {
      const { sname, sgn } = f; const target = f.p; let pitch = f.pitch; let yaw = f.yaw;
      if (kneel > 0) { // right foot steps back, left foot forward, then the body goes down between them
        const u = sgn < 0 ? soft(kneel / 0.55) : soft((kneel - 0.12) / 0.55);
        const to = sgn > 0 ? A.local(A.hipX + 0.01, 0, A.thigh * 0.92) : A.local(-A.hipX - 0.01, 0, -A.shin * 0.92);
        to.y = G(to.x, to.z) + (sgn > 0 ? A.ankle : A.ankle + 0.035 * h);
        target.lerp(to, u); target.y += sin(PI * u) * 0.05 * h; yaw *= 1 - u;
      }
      if (seat > 0) { const to = A.local(sgn * (A.hipX + 0.02), 0, A.thigh * 0.92); to.y = G(to.x, to.z) + A.ankle; target.lerp(to, seat); yaw *= 1 - seat; }
      A.ik(`${sname}UpLeg`, `${sname}Leg`, `${sname}Foot`, target, A.dir(sgn * 0.1 + sin(yaw) * 0.5, seat * 0.6, 1));
      A.level(`${sname}Foot`, pitch + (sgn < 0 ? soft(kneel) * 1.05 : 0));
      A.turn(`${sname}Foot`, 0, clamp(yaw, -0.8, 0.8), 0);
    }

    A.gaze(this.lookTarget(A, t, cam), 0.9);
    const bowHead = 0.25 * E(t, 161.1, 167.6, 1.2, 1.2) + hits(t, NODS[n] || [], 0.9) * 0.17 - (KINGS.includes(n) ? 0.2 * hits(t, STARS.c1, 1.4) : 0);
    const yawBack = n === 'tobi' ? -1.9 * (E(t, 248.0, 249.8, 0.9, 0.9) + E(t, 256.0, 257.8, 0.9, 0.9)) : 0;
    const calmK = 1 - 0.7 * still;
    const slow = (a, s) => sin(t * a + s) * sin(t * a * 0.43 + s * 2.1);
    const headTurn = g.head - g.chest; // the head arrives first
    A.turn('Neck', 0, headTurn * 0.35, 0);
    A.turn('Head', slow(1.1, S.seed + 3) * 0.03 * calmK + bowHead + dance * beat * 0.04 - bob * 0.6, slow(0.9, S.seed + 7) * 0.05 * calmK + yawBack * 0.6 + headTurn * 0.55,
      slow(0.7, S.seed + 11) * 0.06 * calmK + (n === 'mary' ? 0.1 * E(t, 158.6, 186, 1.2, 1.2) : 0) - (st.mid - 0.5) * dance * 0.12);
    if (yawBack) { A.turn('Spine1', 0, yawBack * 0.2, 0); A.turn('Spine2', 0, yawBack * 0.2, 0); }

    for (const [i, sname, sgn] of [[0, 'Left', 1], [1, 'Right', -1]]) {
      // the arm swings with the opposite leg, a moment late
      const late = this.gaits[n].at(t - 0.08);
      const swing = clamp((sgn > 0 ? late.fwdR - late.fwdL : late.fwdL - late.fwdR) / max(0.2, A.hipY) * 1.7, -1, 1) * S.swing * clamp(late.speed / 0.45);
      A.turn(`${sname}Shoulder`, 0, -sgn * want[i].fwd * 0.08, sgn * (soft(want[i].up * 1.2 - 0.2) * 0.3 + breathe * 0.012 + breath * 0.006));
      const sh = A.pos(`${sname}Arm`);
      const relaxed = sh.clone().add(A.dir(sgn, 0, 0).multiplyScalar(h * S.out * (0.92 + 0.08 * breathe)))
        .add(V(0, -A.arm * (0.93 - max(0, swing) * 0.16 - abs(swing) * 0.04), 0))
        .add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.09 + swing * 1.15 + seat * 0.35 + kneel * 0.2 + dance * 0.12 * sin((t - BEAT0) * PI / (2 * BEAT)) * sgn)));
      const spec = this.hand(A, i, i ? t - 0.07 : t, relaxed);
      const target = spec.p.clone();
      const d = target.clone().sub(sh); if (d.length() > A.arm * 0.975) target.copy(sh).addScaledVector(d.normalize(), A.arm * 0.975);
      A.ik(`${sname}Arm`, `${sname}ForeArm`, `${sname}Hand`, target, armPole(A, sgn, sh, target));
      if (spec.p === relaxed) { const push = armPush(A, sname); if (push) { target.add(push); A.ik(`${sname}Arm`, `${sname}ForeArm`, `${sname}Hand`, target, armPole(A, sgn, sh, target)); } }
      palmLevel(A, sname, sgn, spec.palm ? V(...spec.palm) : null);
      A.grip(sname, spec.grip + 0.05 * slow(1.7, S.seed + i * 3));
    }
  }
}
