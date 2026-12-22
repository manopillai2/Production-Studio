// Episode 67 "Five Little Stars": where the three children stand and how their bodies are posed. They never change place (SCENE-01): they stand on the hilltop left of the star arch for the whole film
// and only TURN in place (a shown turn, <= 85 deg/s, feet planted by the shared posture skill) between "facing the stars" (3/4 to the lens, head carries the rest) and "facing the lens".
// Standing, dipping (bows), hopping and leaning are `stand2` (shared motion package v2 posture skill: feet planted by IK, hips lowered, optional lift). No walking is used (fallback: none needed).
// Pure functions of song time.
import * as THREE from 'three';
import { posture } from './motion/v2/index.js';

const { PI, sin, abs, max, min } = Math; const D = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
export const span = (t, a, b) => mj((t - a) / (b - a));
const pulse = (t, a, b) => span(t, a, a + 0.25) * (1 - span(t, b - 0.25, b)); // 0 -> 1 -> 0
const breathe = (t) => 0.4 + 2.4 - abs(((t || 0) * 0.35) % 4.8 - 2.4);
export const KIDS = ['teo', 'ama', 'nico'];
export const PROFILE = { teo: 'toddler', ama: 'child', nico: 'child' };
export const SPOT = { ama: [-0.95, 0.0], teo: [-0.4, 0.05], nico: [0.3, 0.0] };

/** standing family: o { at [x, z], h deg, dipF (0 stand .. 0.5 deep squat), lean deg (forward), lift m (hop), sway deg, t } */
export function stand2(A, C, o) {
  const { S, lib, ground } = C; const h = o.h * D; const [x, z] = o.at; const dipF = clamp(o.dipF || 0, 0, 0.55), lift = o.lift || 0;
  A.place(V(x, ground(x, z), z), h);
  posture.capture(A, lib, [['idle_stand_a', breathe(o.t), 1 - clamp(dipF * 2)]]);
  posture.setWorldQ(A.b.Hips, A.hq.clone().multiply(A.restQ.Hips)); A.holder.updateMatrixWorld(true);
  const back = dipF * S.thighLen * 0.55, sw = (o.sway || 0) * D;
  posture.setBone(A, 'Hips', A.local(Math.tan(sw) * S.hipY * 0.3, posture.standHips(S) - dipF * S.hipY + lift, -back));
  const lean = ((o.lean || 0) + dipF * 40) * D; A.turn('Spine', lean * 0.4, 0, sw * 0.45); A.turn('Spine1', lean * 0.35, 0, sw * 0.35); A.turn('Spine2', lean * 0.25, 0, sw * 0.2);
  const wide = 1 + dipF * 1.4;
  for (const [side, m] of [['Left', 1], ['Right', -1]]) posture.leg(A, side, A.local(m * S.footX * wide, S.ankleY + lift * 0.9, 0), h, 0, 0.12 + dipF * 0.6, 0, 0.05);
  A.holder.updateMatrixWorld(true);
}

// ------------------------------------------------------------------ headings (turns in place)
const STAR_H = { ama: 42, teo: 36, nico: 30 }; const CAM_H = { ama: 8, teo: 0, nico: -8 }; const SHARE_H = { teo: -48, ama: 50, nico: 0 };
// spans in which the children face the arch / the sky (3/4 view); the turn takes 0.9 s on each side
export const STAR_SPANS = [[0, 6.4], [37.9, 44.4], [52.8, 62.0], [71.4, 77.0], [87.9, 94.4], [104.4, 114.8], [125.4, 138.2], [148.0, 156.5], [163.6, 171.4]];
export const SHARE_SPAN = [140.6, 149.2];
const inSpans = (t, L, e = 0.9) => L.reduce((m, [a, b]) => max(m, mj((t - a) / e) * (1 - mj((t - b) / e))), 0);
export const headingAt = (n, t) => {
  const w = inSpans(t, STAR_SPANS); const ws = inSpans(t, [SHARE_SPAN], 1.8);
  const base = CAM_H[n] + (STAR_H[n] - CAM_H[n]) * w; return base + (SHARE_H[n] - base) * ws;
};

// ------------------------------------------------------------------ per-child beats (lift, dip, lean): all pure in t
const bob = (t, f, a, on) => (on ? max(0, a * 0.03 * sin(t * f * 2 * PI)) : 0);
const CHORUS = [[11.5, 23.9], [26.4, 38.5], [77.0, 88.5], [171.3, 183.0], [182.9, 197.0]];
const inC = (t) => CHORUS.reduce((m, [a, b]) => max(m, mj((t - a) / 0.5) * (1 - mj((t - b) / 0.5))), 0);
const hop = (t, c, h = 0.06) => { const u = (t - c) / 0.5; return u > 0 && u < 1 ? h * sin(PI * u) : 0; };
export function beatsOf(n, t) {
  const k = { t };
  // the beat of the song: a gentle bounce on the chorus and the bridge (1.3 s per beat group)
  const on = inC(t) + 0.8 * inSpans(t, [[150, 168]], 0.4);
  k.lift = bob(t + (n === 'teo' ? 0 : n === 'ama' ? 0.06 : 0.12), 1 / 1.3, 1 + 0.5 * (n === 'teo'), on > 0.2) * on;
  // hellos: a hop on "Happy New Year" and at the dawn
  k.lift += hop(t, 11.6 + (n === 'ama' ? 0.04 : 0.09 * (n === 'nico')), 0.07) + hop(t, 183.0, 0.06) + hop(t, 171.5, 0.05);
  // "thank you, thank you": a small bow on each (word times of lines 34-35)
  const bows = [120.6, 121.9, 123.2]; let bow = 0; for (const b of bows) { const u = (t - b - (n === 'teo' ? 0 : n === 'ama' ? 0.05 : 0.1)) / 0.9; if (u > 0 && u < 1) bow = max(bow, sin(PI * u)); }
  k.dipF = 0.12 * bow; k.lean = 12 * bow;
  // sharing: Teo leans to Ama on "one for you", Ama leans to take it
  if (n === 'teo') k.lean += 8 * pulse(t, 144.8, 147.2); if (n === 'ama') k.lean += 8 * pulse(t, 145.0, 147.4);
  // clap beats: knees soften and a hop on each clap of verse 1 (the clap times come from the hands job)
  if (t > 50.2 && t < 54.6) k.lift += 0.025 * abs(sin(PI * (t - 50.3) / 1.0));
  // smile verse: a happy sway
  k.sway = 3 * sin(2 * PI * t / 2.6) * (inSpans(t, [[97.2, 107.2]], 0.5) + inSpans(t, [[65.0, 74.0]], 0.5)) + 2 * sin(2 * PI * t / 2.6) * inC(t);
  return k;
}

const st = (n, t, o = {}) => ({ kind: 'stand', at: SPOT[n], h: headingAt(n, t), ...beatsOf(n, t), ...o });
/** every child's spec at t */
export const sceneAt = (t) => ({ teo: st('teo', t), ama: st('ama', t), nico: st('nico', t) });

/** build and bake. actors: name -> Person */
export function buildBody({ actors, lib, ground }) {
  const S = {}; for (const [n, A] of Object.entries(actors)) S[n] = posture.sizes(A);
  const C = {}; for (const n of Object.keys(S)) C[n] = { S: S[n], lib, ground };
  function toesUp(A) {
    for (const side of ['Left', 'Right']) { const toe = A.pos(`${side}ToeBase`); const low = ground(toe.x, toe.z) + A.restPos[`${side}ToeBase`].y - 0.004; if (toe.y >= low) continue;
      const ank = A.pos(`${side}Foot`); const len = toe.distanceTo(ank); const dy = clamp(low - ank.y, -len * 0.99, len * 0.99); const flat = toe.clone().sub(ank).setY(0).normalize().multiplyScalar(Math.sqrt(len * len - dy * dy));
      A.aim(A.b[`${side}Foot`], A.b[`${side}ToeBase`], ank.add(flat).add(V(0, dy, 0))); A.holder.updateMatrixWorld(true); }
  }
  function pose(n, t) { const A = actors[n]; A.reset(); const a = sceneAt(t)[n]; stand2(A, C[n], a); toesUp(A); return a; }
  return { pose, S, C };
}
