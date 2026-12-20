// Motion Lab, area "objects": grips, drinking and eating, carry, hand-over, throw and catch, push and pull.
// Body: captured (idle, walk, lift and put-down clips). Hands and props: hand-built layers on top (skills/contact.js).
import * as THREE from 'three';
import { labActor } from '../cast.js';
import { depthIn } from '../../../Manger58Hands.js';
import * as C from '../../v2/skills/contact.js';
import * as P from '../../v2/skills/props.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const UP = V(0, 1, 0); const DT = 1 / 120; const { ease, clamp } = C;
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const bez = (a, c, b, u) => lerpV(lerpV(a, c, u), lerpV(c, b, u), u);
const hermite = (p0, m0, p1, m1, u) => { const u2 = u * u, u3 = u2 * u; return p0.clone().multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(m0, u3 - 2 * u2 + u).addScaledVector(p1, -2 * u3 + 3 * u2).addScaledVector(m1, u3 - u2); };
const yawOf = (A) => { const d = A.dir(0, 0, 1); return Q().setFromAxisAngle(UP, Math.atan2(d.x, d.z)); };

async function stage({ motion, load, lib }, duration, people) {
  const list = [];
  for (const p of people) { const A = C.prepare(await labActor(load, p.profile, p.name)); A.shape = C.headShape(A); list.push({ name: p.name, profile: p.profile, actor: A, start: p.start || [0, 0, 0], events: p.events || [] }); }
  const cast = new motion.MotionCast({ lib, end: duration + 1, people: list }).bake();
  // reference ankle place of every planted stretch of every foot, from the body alone
  const stances = [];
  for (const p of list) {
    const T = cast.lab.B[p.name];
    for (const s of ['Left', 'Right']) for (const [a, b] of T.stances?.[s] || []) { const t0 = (a + 3) / motion.FPS, t1 = (b - 3) / motion.FPS; if (t1 <= t0) continue; cast.pose((t0 + t1) / 2); stances.push({ A: p.actor, s, t0, t1, at: p.actor.pos(`${s}Foot`) }); }
  }
  return { cast, actors: list.map((p) => p.actor), stances };
}

/** the checks every object scene shares. state(t) = what pose(t) left behind: { holds: [{A, side, prop, anchor}], hands: [[A, side]], props: [prop], short } */
function standardChecks(S, pose, extra) {
  const sample = (st) => ({ props: st.props.map((p) => p.position.clone()), hands: st.hands.map(([A, s]) => C.palmAt(A, s)) });
  return (t) => {
    const before = sample(pose(Math.max(0, t - DT))); const st = pose(t); const now = sample(st); const out = [];
    const worst = (name, value, limit, unit = 'cm') => { const o = out.find((x) => x.name === name); if (!o) out.push({ name, value, limit, unit }); else o.value = Math.max(o.value, value); };
    worst('palm to anchor gap', 0, 1.5); worst('hand short of target', st.short * 100, 1.5);
    for (const h of st.holds) worst('palm to anchor gap', C.gapOf(h.A, h.side, h.prop, h.anchor) * 100, 1.5);
    now.props.forEach((p, i) => worst('prop jump in 1/120 s', p.distanceTo(before.props[i]) * 100, 3.5));
    now.hands.forEach((p, i) => worst('hand jump in 1/120 s', p.distanceTo(before.hands[i]) * 100, 3.5));
    for (const A of S.actors) {
      for (const prop of st.props) for (const q of prop.userData.samples) { const p = prop.localToWorld(V(...q)); worst('prop in torso', depthIn(A, p) * 100, 2); worst('prop in head', C.headDepth(A, A.shape, p) * 100, 1); }
      for (const side of ['Left', 'Right']) { const p = C.palmAt(A, side), w = A.pos(`${side}Hand`); worst('hand in torso', depthIn(A, p) * 100, 1.5); worst('hand in head', Math.max(C.headDepth(A, A.shape, p), C.headDepth(A, A.shape, w)) * 100, 1); }
    }
    for (const f of S.stances) if (t >= f.t0 && t <= f.t1) { const p = f.A.pos(`${f.s}Foot`); worst('planted foot drift', Math.hypot(p.x - f.at.x, p.z - f.at.z) * 100, 1.5); }
    extra?.(t, st, worst);
    return out;
  };
}

// ------------------------------------------------------------------ drinking and eating
function mouthScene({ id, title, profile, duration, make, rimOf, tilt, bites, reach = [0.64, 0.66] }) {
  return {
    id, title, group: 'Objects', duration, source: 'mixed',
    async build(k) {
      const S = await stage(k, duration, [{ name: id, profile, }]); const [A] = S.actors;
      S.cast.pose(1.9); C.steady(A, 1); const sh = A.pos('RightArm'); const prop = make(A); const u = prop.userData; const anchor = u.anchors[0];
      const rest = V(sh.x - 0.01, sh.y - reach[0] * A.arm - u.h * 0.5, sh.z + reach[1] * A.arm);
      const tb = P.table({ w: A.arm * 0.9, d: 0.22, top: rest.y }); tb.position.set(rest.x + 0.06, 0, rest.z + 0.07);
      const props = new THREE.Group(); props.add(prop, tb);
      const rim = rimOf(u);
      const pose = (t) => {
        S.cast.pose(t);
        const up = ease(t, 2.1, 3.3) * (1 - ease(t, duration - 3.3, duration - 2.1)); // at the mouth
        const busy = ease(t, 0.2, 1.3) * (1 - ease(t, duration - 1.2, duration - 0.2));
        C.steady(A, busy, 0.1 + 0.08 * up);
        const tip = tilt * ease(t, 3.0, 3.8) * (1 - ease(t, duration - 3.7, duration - 3.1));
        const q = Q().setFromAxisAngle(V(1, 0, 0), -tip);
        const away = bites ? 0.03 * (ease(t, 3.5, 3.8) - ease(t, 3.9, 4.2)) : 0;
        const atMouth = C.mouthWorld(A, A.shape).add(V(0, 0, 0.004 + away)).sub(rim.clone().applyQuaternion(q));
        const c1 = V(rest.x, rest.y + 0.35 * (atMouth.y - rest.y), rest.z + 0.03);
        const at = bez(rest, c1, atMouth, up);
        const taking = ease(t, 0.5, 1.6), leaving = ease(t, duration - 1.5, duration - 0.5);
        const kk = taking * (1 - leaving);
        const goal = C.anchorWorld(prop, anchor, at, q);
        const curl = 0.08 + (C.curlFor(A, anchor) - 0.08) * ease(t, 1.6, 1.95) * (1 - ease(t, duration - 1.85, duration - 1.5));
        const arc = C.approachArc(goal, kk < 1 ? kk : 0, 0.05 * A.height).addScaledVector(A.dir(-1, 0, 0.3), 0.08 * A.height * Math.sin(Math.PI * kk));
        const short = C.placeHand(A, anchor.side, goal, kk, { arc, curl, elbowOut: 0.25 });
        const held = t > 2.0 && t < duration - 1.9;
        if (held) C.follow(A, prop, [{ side: anchor.side, anchor }], q); else { prop.position.copy(rest); prop.quaternion.identity(); }
        prop.updateMatrixWorld(true);
        return { holds: held ? [{ A, side: anchor.side, prop, anchor }] : [], hands: [[A, anchor.side]], props: [prop], short: kk > 0.99 ? short : 0, at, up, tip };
      };
      return {
        actors: [A], props, pose, focus: () => ({ x: 0, z: 0.15, height: A.height }),
        checks: standardChecks(S, pose, (t, st, worst) => {
          const mouth = C.mouthWorld(A, A.shape); const touching = t > 3.35 && t < duration - 3.35 && !(bites && t > 3.45 && t < 4.25);
          worst('rim to mouth', touching ? prop.localToWorld(rim.clone()).distanceTo(mouth) * 100 : 0, 1.5);
          worst('face in the object', C.faceInCylinder(A, A.shape, prop.position, UP.clone().applyQuaternion(prop.quaternion), u.h, u.r) * 100, 0.6);
          worst('object off the table at rest', st.holds.length ? 0 : prop.position.distanceTo(rest) * 100, 0.1);
        }),
      };
    },
  };
}

// ------------------------------------------------------------------ lift from the floor, hold or carry, put down (captured lift clips)
function floorScene({ id, title, profile, duration, make, hands, events, front, drop, side = 0.3, rise = 1.1, lean = 0, stool = 0 }) {
  return {
    id, title, group: 'Objects', duration, source: 'mixed',
    async build(k) {
      const S = await stage(k, duration, [{ name: id, profile, events }]); const [A] = S.actors;
      const prop = make(A); const anchors = prop.userData.anchors.filter((a) => hands.includes(a.side));
      const lowest = (e) => { let best = null; for (let t = e.act + 0.2; t <= Math.min(duration - 1, e.act + (e.dur || 2.4)); t += 1 / 30) { S.cast.pose(t); const y = hands.reduce((s, h) => s + C.palmAt(A, h).y, 0); if (!best || y < best.y) best = { t, y }; } return best.t; };
      const acts = events.filter((e) => e.act != null); const tG = lowest(acts[0]); const tP = lowest(acts.at(-1));
      // the captured hands at a lowest point: where the thing stands and how it is turned
      const bow = (t) => { const k = lean * Math.max(ease(t, tG - 0.6, tG) * (1 - ease(t, tG, tG + 0.6)), ease(t, tP - 0.6, tP) * (1 - ease(t, tP + 0.1, tP + 0.7))); if (k > 0) { A.turn('Spine', k * 0.6, 0, 0); A.turn('Spine1', k * 0.4, 0, 0); A.turn('Neck', -k * 0.6, 0, 0); A.holder.updateMatrixWorld(true); } };
      const restAt = (t) => {
        S.cast.pose(t); bow(t); let turn = yawOf(A);
        if (hands.length === 2) { const d = C.palmAt(A, 'Left').sub(C.palmAt(A, 'Right')); turn = Q().setFromAxisAngle(UP, Math.atan2(-d.z, d.x)); }
        const c = V(); for (const a of anchors) c.add(C.palmAt(A, a.side).sub(V(...a.position).applyQuaternion(turn))); c.multiplyScalar(1 / anchors.length); c.y = stool * A.arm;
        return { c, turn, hips: A.pos('Hips').y };
      };
      const r0 = restAt(tG); const r1 = restAt(tP); const rest0 = r0.c, rest1 = r1.c;
      const captured = () => { const c = V(); for (const a of anchors) c.add(C.palmAt(A, a.side).sub(V(...a.position).applyQuaternion(r0.turn))); return c.multiplyScalar(1 / anchors.length); };
      S.cast.pose(tG); bow(tG); const off = rest0.clone().sub(captured());
      S.cast.pose(tP - 1.4); const standing = A.pos('Hips').y;
      // where it is carried: relative to the chest (two hands) or hanging beside the leg (one hand)
      const carry = () => {
        const fwd = A.dir(0, 0, 1), left = A.dir(1, 0, 0);
        if (hands.length === 1) { const s = A.pos('RightArm'); return V(s.x, s.y - 0.93 * A.arm - prop.userData.h, s.z).addScaledVector(left, -side * A.arm).addScaledVector(fwd, front); }
        const c = A.pos('Spine2'); return c.addScaledVector(fwd, front).add(V(0, -drop, 0));
      };
      const tL = tG; const tEnd = Math.min(duration - 0.95, tP + 0.1);
      const pose = (t) => {
        S.cast.pose(t); bow(t);
        const cap = t > tL ? captured().add(off.clone().multiplyScalar(1 - ease(t, tL, tL + 0.5))) : rest0;
        const busy = ease(t, 0, 0.8) * (1 - ease(t, duration - 0.8, duration));
        C.steady(A, 0.5 * busy);
        const lift = ease(t, tL, tL + rise), down = clamp((standing - A.pos('Hips').y) / Math.max(0.02, standing - r1.hips)), set = ease(t, tP - 1.4, tP) * (down + (1 - down) * ease(t, tP - 0.4, tP));
        const at = t > tL ? lerpV(cap, carry(), lift) : rest0.clone();
        at.lerp(rest1, set); at.y = Math.max(stool * A.arm, at.y);
        const q = r0.turn.clone().slerp(yawOf(A), lift).slerp(r1.turn, set);
        const kk = ease(t, tG - 0.8, tG) * (1 - ease(t, tEnd + 0.05, tEnd + 0.9));
        const curl = ease(t, tG - 0.15, tG + 0.1) * (1 - ease(t, tEnd, tEnd + 0.2)); let short = 0;
        for (const a of anchors) { const goal = C.anchorWorld(prop, a, at, q); short = Math.max(short, C.placeHand(A, a.side, goal, kk, { arc: C.approachArc(goal, kk < 1 ? kk : 0, 0.05 * A.height), curl: 0.06 + (C.curlFor(A, a) - 0.06) * curl })); }
        const held = t > tL && t < tEnd; const holds = held ? anchors.map((a) => ({ A, side: a.side, prop, anchor: a })) : [];
        if (held) C.follow(A, prop, holds, q); else { prop.position.copy(t <= tL ? rest0 : rest1); prop.quaternion.copy(t <= tL ? r0.turn : r1.turn); }
        prop.updateMatrixWorld(true);
        return { holds, hands: anchors.map((a) => [A, a.side]), props: [prop], short: kk > 0.99 && t < tEnd ? short : 0, held, at };
      };
      const props = new THREE.Group(); props.add(prop);
      if (stool) for (const c of [rest0, rest1]) { const seat = P.table({ w: A.arm * 0.7, d: A.arm * 0.6, top: c.y }); seat.position.set(c.x, 0, c.z); props.add(seat); }
      return {
        actors: [A], props, pose, timing: { tG, tP }, focus: (t) => { pose(t); const h = A.pos('Hips'); return { x: h.x, z: h.z, height: A.height }; },
        checks: standardChecks(S, pose, (t, st, worst) => { worst('object below its surface', Math.max(0, stool * A.arm - prop.position.y) * 100, 0.1); }),
      };
    },
  };
}

// ------------------------------------------------------------------ hand-over: an adult gives a teddy to a child
const handOver = {
  id: 'give-teddy', title: 'Hand-over: adult to child', group: 'Objects', duration: 7, source: 'mixed',
  async build(k) {
    const D = 0.69; const S = await stage(k, this.duration, [{ name: 'adult', profile: 'adult' }, { name: 'child', profile: 'child', start: [0, D, 180] }]); const [G, R] = S.actors;
    const prop = P.teddy({ w: 0.13 }); const w = prop.userData.w, q = Q();
    const half = w / 2, ay = w * 0.55;
    const gr = { type: 'power', side: 'Right', position: [-half, ay, 0], normal: [1, 0, 0], fingers: [0, 0, 1], width: w }; // the giver's right hand
    const rr = { type: 'power', side: 'Right', position: [half, ay, 0], normal: [-1, 0, 0], fingers: [0, 0, -1], width: w }; // the receiver's right hand
    const rl = { type: 'power', side: 'Left', position: [-half, ay, 0], normal: [1, 0, 0], fingers: [0, 0, -1], width: w };
    const start = V(-0.2, 0.66, 0.35), meet = V(0, 0.555, 0.39), chest = V(0, 0.475, D - 0.23);
    const pose = (t) => {
      S.cast.pose(t);
      const lean = ease(t, 0.7, 2.1) * (1 - ease(t, 3.2, 4.6));
      G.turn('Spine', 0.14 * lean, 0, 0); G.turn('Spine1', 0.12 * lean, 0, 0); G.turn('Neck', -0.08 * lean, 0, 0); G.holder.updateMatrixWorld(true);
      const offer = ease(t, 0.8, 2.2), take = ease(t, 3.05, 4.5);
      const at = lerpV(bez(start, V(-0.08, 0.6, 0.39), meet, offer), chest, take);
      // giver
      const gk = 1 - ease(t, 3.1, 4.4); const gg = C.anchorWorld(prop, gr, at, q);
      let short = C.placeHand(G, 'Right', gg, gk, { arc: C.approachArc(gg, gk < 1 ? gk : 0, 0.06), curl: 0.08 + (C.curlFor(G, gr) - 0.08) * (1 - ease(t, 2.9, 3.1)) });
      short = gk > 0.99 ? short : 0;
      // receiver: right hand first, the left joins when the giver has let go
      for (const [a, k1, c1] of [[rr, ease(t, 1.3, 2.5), ease(t, 2.5, 2.8)], [rl, ease(t, 3.8, 4.8), ease(t, 4.7, 5.0)]]) {
        const goal = C.anchorWorld(prop, a, at, q); const sh = C.placeHand(R, a.side, goal, k1, { arc: C.approachArc(goal, k1 < 1 ? k1 : 0, 0.07), curl: 0.06 + (C.curlFor(R, a) - 0.06) * c1, elbowOut: 0.3 }); if (k1 > 0.99) short = Math.max(short, sh);
      }
      const holds = [];
      if (t <= 3.0) holds.push({ A: G, side: 'Right', prop, anchor: gr });
      if (t >= 2.8) holds.push({ A: R, side: 'Right', prop, anchor: rr });
      if (t >= 4.85) holds.push({ A: R, side: 'Left', prop, anchor: rl });
      const carriers = t <= 3.0 ? [holds[0]] : holds; C.follow(carriers[0].A, prop, carriers, q);
      return { holds, hands: [[G, 'Right'], [R, 'Right'], [R, 'Left']], props: [prop], short };
    };
    const props = new THREE.Group(); props.add(prop);
    return { actors: [G, R], props, pose, focus: () => ({ x: 0, z: D / 2, height: 1.5 }), checks: standardChecks(S, pose) };
  },
};

// ------------------------------------------------------------------ throw and catch
const throwCatch = {
  id: 'throw-catch', title: 'Throw and catch: child and adult', group: 'Objects', duration: 8, source: 'mixed',
  async build(k) {
    const D = 1.35; const S = await stage(k, this.duration, [{ name: 'child', profile: 'child' }, { name: 'adult', profile: 'adult', start: [0, D, 180] }]); const [K, G] = S.actors;
    const prop = P.ball({ r: 0.07 }); const r = prop.userData.r, q = Q();
    // per person: the ball's base position when held close, wound up, released and caught (z along the line between them)
    S.cast.pose(0);
    const place = (A, dir, z0) => { const chest = A.pos('Spine2'); const y = chest.y - r, a = A.arm; const zz = (d) => z0 + dir * d;
      return { hold: V(0, y - 0.1 * a, zz(0.84 * a)), wind: V(0, y - 0.25 * a, zz(0.76 * a)), rel: V(0, y + 0.18 * a, zz(0.96 * a)), got: V(0, y, zz(0.9 * a)) }; };
    const k0 = place(K, 1, 0), g0 = place(G, -1, D);
    const T = 0.6, g = V(0, -9.81, 0);
    const v0 = (a, b) => b.clone().sub(a).addScaledVector(g, -0.5 * T * T).multiplyScalar(1 / T);
    const out = { t0: 1.85, a: k0.rel, b: g0.got }, back = { t0: 5.2, a: g0.rel, b: k0.got };
    for (const f of [out, back]) f.v = v0(f.a, f.b);
    const flight = (f, t) => { const s = t - f.t0; return f.a.clone().addScaledVector(f.v, s).addScaledVector(g, 0.5 * s * s); };
    const vEnd = (f) => f.v.clone().addScaledVector(g, T);
    /** windup then throw: leaves the hands at flight speed */
    const swing = (p, f, t) => (t < f.t0 - 0.3 ? lerpV(p.hold, p.wind, ease(t, f.t0 - 0.95, f.t0 - 0.3)) : hermite(p.wind, V(), f.a, f.v.clone().multiplyScalar(0.3), clamp((t - (f.t0 - 0.3)) / 0.3)));
    /** after the catch the hands give with the ball, then bring it close */
    const give = (p, f, t) => hermite(f.b, vEnd(f).multiplyScalar(0.12), p.hold, V(), clamp((t - f.t0 - T) / 0.5));
    const outEnd = out.t0 + T, backEnd = back.t0 + T;
    const kid = (t) => (t <= out.t0 ? { at: swing(k0, out, t), w: 1, held: true }
      : t < back.t0 - 0.2 ? { at: flight(out, out.t0 + 0.04 * ease(t, out.t0, out.t0 + 0.3)), w: 1 - ease(t, out.t0 + 0.1, out.t0 + 0.8), held: false }
      : t < backEnd ? { at: k0.got.clone(), w: ease(t, back.t0 - 0.2, backEnd - 0.1), held: false } : { at: give(k0, back, t), w: 1, held: true });
    const grown = (t) => (t < outEnd ? { at: g0.got.clone(), w: ease(t, 1.0, outEnd - 0.1), held: false }
      : t < back.t0 - 0.95 ? { at: give(g0, out, t), w: 1, held: true } : t <= back.t0 ? { at: swing(g0, back, t), w: 1, held: true }
      : { at: flight(back, back.t0 + 0.04 * ease(t, back.t0, back.t0 + 0.3)), w: 1 - ease(t, back.t0 + 0.1, back.t0 + 0.9), held: false });
    const hands = [[K, 'Left'], [K, 'Right'], [G, 'Left'], [G, 'Right']];
    const pose = (t) => {
      S.cast.pose(t); let short = 0; const holds = []; let free = null;
      for (const [A, s] of [[K, kid(t)], [G, grown(t)]]) {
        const yq = yawOf(A); // the grip turns with its holder
        for (const a of prop.userData.anchors) {
          const goal = C.anchorWorld(prop, a, s.at, yq); const open = A.dir(C.sideSign(a.side), 0, 0.5).multiplyScalar(0.1 * A.height * Math.sin(Math.PI * s.w)); const sh = C.placeHand(A, a.side, goal, s.w, { arc: open, curl: 0.06 + (C.curlFor(A, a) - 0.06) * (s.held ? 1 : 0.3 * s.w), elbowOut: 0.4 });
          if (s.w > 0.99 && s.held) { short = Math.max(short, sh); holds.push({ A, side: a.side, prop, anchor: a, yq }); }
        }
      }
      if (t > out.t0 && t < outEnd) free = flight(out, t); else if (t > back.t0 && t < backEnd) free = flight(back, t);
      if (free) { prop.position.copy(free); prop.quaternion.identity(); prop.updateMatrixWorld(true); return { holds: [], hands, props: [prop], short }; }
      const A = holds[0].A; const pos = V(); for (const h of holds) pos.add(C.palmAt(A, h.side).sub(V(...h.anchor.position).applyQuaternion(h.yq)));
      prop.position.copy(pos.multiplyScalar(1 / holds.length)); prop.quaternion.identity(); prop.updateMatrixWorld(true);
      // the ball is round: its anchors turn with whoever holds it
      return { holds: holds.map((h) => ({ A: h.A, side: h.side, prop, anchor: A === K ? h.anchor : { ...h.anchor, position: [-h.anchor.position[0], h.anchor.position[1], h.anchor.position[2]] } })), hands, props: [prop], short };
    };
    const props = new THREE.Group(); props.add(prop);
    return { actors: [K, G], props, pose, focus: () => ({ x: 0, z: D / 2, height: 1.5 }), checks: standardChecks(S, pose) };
  },
};

// ------------------------------------------------------------------ push and pull
function vehicleScene({ id, title, profile, distance, make, origin }) {
  return {
    id, title, group: 'Objects', duration: 8, source: 'mixed',
    async build(k) {
      const S = await stage(k, this.duration, [{ name: id, profile, events: [{ walk: 1.3, to: [[0, distance]] }] }]); const [A] = S.actors;
      S.cast.pose(0); const hips0 = A.pos('Hips'); const prop = make(A); const at0 = origin(A, hips0);
      prop.userData.samples = [];
      const pose = (t) => {
        S.cast.pose(t); const gone = A.pos('Hips').z - hips0.z;
        prop.position.set(at0.x, 0, at0.z + gone); prop.userData.roll(gone); prop.updateMatrixWorld(true);
        const kk = ease(t, 0.15, 1.1); let short = 0; const holds = [], hands = [];
        for (const a of prop.userData.anchors) {
          const goal = C.anchorWorld(prop, a); const sh = C.placeHand(A, a.side, goal, kk, { arc: C.approachArc(goal, kk < 1 ? kk : 0, 0.05), curl: 0.06 + (C.curlFor(A, a) - 0.06) * ease(t, 0.9, 1.2) });
          hands.push([A, a.side]); if (kk > 0.99) { short = Math.max(short, sh); holds.push({ A, side: a.side, prop, anchor: a }); }
        }
        return { holds, hands, props: [prop], short, gone };
      };
      const props = new THREE.Group(); props.add(prop);
      return {
        actors: [A], props, pose, focus: (t) => { pose(t); const h = A.pos('Hips'); return { x: h.x, z: h.z, height: A.height }; },
        checks: standardChecks(S, pose, (t, st, worst) => {
          for (const s of ['Left', 'Right']) {
            for (const n of [`${s}Foot`, `${s}ToeBase`]) {
              const p = A.pos(n);
              if (prop.userData.rearZ != null) worst('feet into the pram wheels', Math.max(0, p.z + 0.03 - prop.position.z - prop.userData.rearZ) * 100, 0);
              else worst('feet into the wagon', p.z - 0.04 < prop.position.z + prop.userData.frontZ ? Math.max(0, 0.03 - (Math.abs(p.x - prop.position.x) - 0.11)) * 100 : 0, 0);
            }
          }
        }),
      };
    },
  };
}

export default [
  mouthScene({ id: 'drink-elderly', title: 'Drinking from a cup: elderly', profile: 'elderly', duration: 8, make: () => P.cup({ r: 0.036, h: 0.085 }), rimOf: (u) => V(0, u.h, -u.r), tilt: 0.6, reach: [0.57, 0.8] }),
  mouthScene({ id: 'eat-child', title: 'Eating a biscuit: child', profile: 'child', duration: 8, make: () => P.biscuit({ r: 0.035 }), rimOf: (u) => V(0, u.h / 2, -u.r), tilt: 0.25, bites: true }),
  floorScene({ id: 'box-adult', title: 'Lift a box, carry it, put it down: adult', profile: 'adult', duration: 8, hands: ['Left', 'Right'], front: 0.27, drop: 0.24, lean: 0.24,
    make: () => P.box({ w: 0.3, h: 0.24, d: 0.2 }), events: [{ act: 0.1, clip: 'lift_from_ground', rate: 1.2, dur: 3 }, { walk: 3.1, to: [[0, 0.9]] }, { act: 5.0, clip: 'lift_from_ground', rate: 1.2, dur: 2.9 }] }),
  floorScene({ id: 'teddy-toddler', title: 'Lift a teddy off a low stool, hold it, put it back: toddler', profile: 'toddler', duration: 8, hands: ['Left', 'Right'], front: 0.162, drop: 0.12, lean: 0.1, stool: 0.45,
    make: () => P.teddy({ w: 0.11 }), events: [{ act: 0.2, clip: 'lift_box_knees', rate: 0.75, dur: 3.4 }, { act: 4.3, clip: 'lift_box_knees', rate: 0.8, dur: 3.3 }] }),
  floorScene({ id: 'basket-child', title: 'Basket by the handle: pick up, walk, put down: child', profile: 'child', duration: 8, hands: ['Right'], front: 0.04, drop: 0, side: 0.45,
    make: () => P.basket({ r: 0.075, h: 0.075, handle: 0.085 }), events: [{ act: 0.2, clip: 'bend_pick_up', dur: 2.8 }, { walk: 3.1, to: [[0, 0.75]] }, { act: 5.2, clip: 'bend_pick_up', dur: 2.7 }] }),
  handOver,
  throwCatch,
  vehicleScene({ id: 'pram-adult', title: 'Pushing a pram: adult', profile: 'adult', distance: 2.2, make: (A) => P.pram({ handleY: A.restPos.Hips.y * 1.55, half: 0.12, reach: 0.5 }), origin: (A, h) => V(h.x, 0, h.z + 0.62 * A.arm) }),
  vehicleScene({ id: 'wagon-child', title: 'Pulling a wagon: child', profile: 'child', distance: 1.7, make: (A) => P.wagon({ gripY: A.restPos.Hips.y * 1.35, back: 0.5, w: 0.2 }), origin: (A, h) => V(A.restPos.RightArm.x - 0.1, 0, h.z - 0.1) }),
];
