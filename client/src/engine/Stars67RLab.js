// Episode 67 "Five Little Stars" v2: how the three children's bodies are posed (opt-in, setting.stars67r). Shared motion package v2: the posture skill (feet planted by IK) for standing and
// kneeling (halfKneel), plus a WALK built on it: the feet are laid on a lattice along the route (stance feet stay fixed in the world, the swing foot lifts), the arms and chest come
// from the walk_happy capture at the matching phase (aligned to the left heel strike by measurement), the pelvis stays level. Pure functions of song time (the Script supplies positions).
import * as THREE from 'three';
import { posture } from './motion/v2/index.js';
import { stand2 } from './Stars67Lab.js';
import { KIDS, posAt, moveAt, headingAt, walkedAt, kneelAt, ground, mj, sm } from './Stars67RScript.js';

const { PI, sin, cos, abs, max, min, floor } = Math; const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const breathe = (t) => 0.4 + 2.4 - abs(((t || 0) * 0.35) % 4.8 - 2.4);
export { KIDS };

// ------------------------------------------------------------------ beats (bounce, hops, bows, ducks, sways) as stand2 options, pure in t
const CHORUS = [[11.5, 23.9], [26.4, 38.5], [77.0, 88.5], [171.3, 183.0], [182.9, 197.0]];
const inW = (t, L, e = 0.5) => L.reduce((m, [a, b]) => max(m, mj((t - a) / e) * (1 - mj((t - b) / e))), 0);
const hop = (t, c, h = 0.06) => { const u = (t - c) / 0.5; return u > 0 && u < 1 ? h * sin(PI * u) : 0; };
const bump = (t, a, b) => { const u = (t - a) / (b - a); return u > 0 && u < 1 ? sin(PI * u) : 0; };
export function beatsOf(n, t) {
  const k = { t }; const lag = n === 'teo' ? 0 : n === 'ama' ? 0.06 : 0.12;
  const on = inW(t, CHORUS);
  k.lift = on * max(0, 0.03 * sin(2 * PI * (t + lag) / 1.3)) * (n === 'teo' ? 1.4 : 1);
  // the first "Happy New Year" and the last: a hop; the duck in shot 4 when Red dips (7.6-8.4); the cheer in shot 8
  k.lift += hop(t, 11.6 + lag, 0.06) + hop(t, 182.95 + lag, 0.06) + hop(t, 20.75 + lag, 0.05) + hop(t, 172.5 + lag, 0.05);
  k.dipF = 0.12 * bump(t, 7.55 + lag, 8.45 + lag); k.lean = 10 * bump(t, 7.55 + lag, 8.45 + lag);
  // "thank you, thank you" (shot 43): a small bow on each
  for (const b of [121.0, 122.3, 123.6]) { const u = bump(t, b + lag - 0.05, b + lag + 0.9); k.dipF = max(k.dipF, 0.1 * u); k.lean = max(k.lean, 12 * u); }
  // a happy sway in the smile verse and the choruses
  k.sway = (2.5 * on + 3 * inW(t, [[96, 106]])) * sin(2 * PI * t / 2.6 + lag * 5);
  // Ama pretends to sleep (18.0-19.3): her head and chest drop a little, then stretch (19.4-20.7)
  if (n === 'ama') { k.lean += 6 * bump(t, 18.0, 19.4) - 4 * bump(t, 19.5, 20.7); }
  // Teo leans round the hero sunflower (80.5-83.2); Ama leans round it from the other side
  if (n === 'teo') k.sway += -7 * bump(t, 80.6, 83.0); if (n === 'ama') k.sway += 7 * bump(t, 80.9, 83.0);
  // sharing: a lean toward each other
  if (n === 'teo') k.lean += 6 * bump(t, 144.3, 147.0); if (n === 'ama') k.lean += 6 * bump(t, 145.0, 147.4);
  return k;
}

// ------------------------------------------------------------------ the walk
const GAIT = {}; // per actor: clip, step, tauL, period, dur
function measureGait(A, lib) {
  const id = 'walk_happy'; const c = lib.get(id); if (!c) return null;
  const cad = c.meta?.cadence || 1.6; const period = 2 / cad; const dur = c.duration || period * 2; const N = 24; let best = -1e9, tau = 0;
  for (let i = 0; i < N; i++) { const u = (i / N) * period; A.place(V(), 0); posture.capture(A, lib, [[id, u, 1]]); A.holder.updateMatrixWorld(true); const z = A.pos('LeftFoot').z - A.pos('Hips').z; if (z > best) { best = z; tau = u; } }
  return { id, tauL: tau, period, dur, cad };
}
function walk2(A, C, o) {
  const { S, lib, G } = C; const h = o.h * D; const [x, z] = o.at; A.place(V(x, ground(x, z), z), h);
  const wk = o.wk; const step = G.step; const L = o.s; const cyc = (L + step / 2) / (2 * step); const fr = cyc - floor(cyc);
  const tau = (G.clip.tauL + fr * G.clip.period) % G.clip.dur;
  posture.capture(A, lib, [['idle_stand_a', breathe(o.t), 1 - wk], [G.clip.id, tau, wk]]);
  posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  const dir = V(sin(o.dir), 0, cos(o.dir)); const sideV = V(cos(o.dir), 0, -sin(o.dir)); // sideV = to the left of the travel direction
  const bob = -0.012 * S.hipY * (0.5 - 0.5 * cos(4 * PI * fr)); const sw = 0.012 * sin(2 * PI * fr + 0.6) * wk;
  posture.setBone(A, 'Hips', A.local(sw, posture.standHips(S) + bob * wk, 0));
  for (const [sd, m] of [['Left', 1], ['Right', -1]]) {
    const ph = m > 0 ? 0 : step; const k = floor((L - ph + step / 2) / (2 * step)); const p = 2 * k * step + ph; const w = L - p; let rel, lift = 0;
    if (w <= step / 2) rel = p - L; else { const u = clamp((w - step / 2) / step); const e = mj(u); rel = p + 2 * step * e - L; lift = 0.4 * step * sin(PI * u); }
    const standF = A.local(m * S.footX, S.ankleY, 0); const walkF = V(x, ground(x, z) + S.ankleY + lift, z).addScaledVector(dir, rel).addScaledVector(sideV, m * S.footX * 1.05);
    posture.leg(A, sd, standF.lerp(walkF, wk), h, 0, 0.12, 0, 0.05);
  }
  A.holder.updateMatrixWorld(true);
}
function kneel2(A, C, o) {
  const { S, lib } = C; A.place(V(), 0); posture.capture(A, lib, [['idle_stand_a', breathe(o.t), 1]]);
  posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  posture.halfKneel(A, S, o.k, { hipsZ: 0 });
  A.turn('Spine', 8 * D * o.k, 0, 0); A.turn('Spine1', 6 * D * o.k, 0, 0); A.holder.updateMatrixWorld(true);
  const [x, z] = o.at; A.holder.position.set(x, ground(x, z), z); A.holder.rotation.set(0, o.h * D, 0, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
}

/** build and bake. actors: name -> Person */
export function buildBodyR({ actors, lib }) {
  const S = {}; for (const [n, A] of Object.entries(actors)) S[n] = posture.sizes(A);
  const C = {}; for (const n of Object.keys(S)) { const A = actors[n]; const clip = measureGait(A, lib); C[n] = { S: S[n], lib, ground, G: { clip, step: 0.5 * S[n].hipY } }; A.reset(); }
  function toesUp(A) {
    for (const side of ['Left', 'Right']) { const toe = A.pos(`${side}ToeBase`); const low = ground(toe.x, toe.z) + A.restPos[`${side}ToeBase`].y - 0.004; if (toe.y >= low) continue;
      const ank = A.pos(`${side}Foot`); const len = toe.distanceTo(ank); const dy = clamp(low - ank.y, -len * 0.99, len * 0.99); const flat = toe.clone().sub(ank).setY(0).normalize().multiplyScalar(Math.sqrt(len * len - dy * dy));
      A.aim(A.b[`${side}Foot`], A.b[`${side}ToeBase`], ank.add(flat).add(V(0, dy, 0))); A.holder.updateMatrixWorld(true); }
  }
  function pose(n, t) {
    const A = actors[n]; A.reset(); const p = posAt(n, t), mv = moveAt(n, t), h = headingAt(n, t), kn = kneelAt(n, t); const wk = sm(mv.v / 0.14);
    const b = beatsOf(n, t); let kind = 'stand';
    if (kn > 0.01) { kneel2(A, C[n], { at: [p.x, p.z], h, k: kn, t }); kind = 'kneel'; }
    else if (wk > 0.02 && C[n].G.clip) { walk2(A, C[n], { at: [p.x, p.z], h, wk, s: walkedAt(n, t), dir: mv.dir, t }); kind = 'walk'; }
    else stand2(A, C[n], { kind: 'stand', at: [p.x, p.z], h, ...b });
    toesUp(A); return { kind, wk, kneel: kn, speed: mv.v, h };
  }
  return { pose, S, C };
}
