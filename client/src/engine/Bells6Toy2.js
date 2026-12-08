// Episode 43 final v2 (7 Dec 2026): a new performance for the Toymaker only (opt-in: camera.bells6.toy2; v1 renders unchanged).
// The user: "very robotic and artificial". What changed: he bows from the hips instead of squatting, lifts each gift box across in
// an arc, offers it with an open palm and a nod; hands move on curved eased paths with one leading the other; his gaze turns from
// child to child instead of jumping; weight shifts and breathing never stop; the goodbye wave swings from the elbow.
import * as THREE from 'three';

const { PI, sin, cos, abs, max, min } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const c01 = (k) => max(0, min(1, k));
const mj = (k) => { const x = c01(k); return x * x * x * (10 - 15 * x + 6 * x * x); }; // minimum-jerk: how a real limb starts and stops
const win = (t, a, b, up = 0.35, down = 0.45) => mj((t - a) / up) * (1 - mj((t - b + down) / down));
const bump = (t, a, d) => (t > a && t < a + d ? sin(PI * (t - a) / d) ** 2 : 0);
const NAMES = ['leo', 'girl', 'boy'];

export const SLIDE2 = { leo: [8.75, 9.65], girl: [10.55, 11.4], boy: [12.55, 13.45] };
const E_ = PI / 2;
export const TOY_MOVES2 = { at: [-8.78, -7.55], ry: E_ - 0.15, speed: 0.75, moves: [
  { t0: 7.65, t1: 8.55, to: [-8.68, -7.05], ry: E_ }, { t0: 9.9, t1: 10.55, to: [-8.68, -7.68], ry: E_ }, { t0: 11.65, t1: 12.4, to: [-8.68, -8.3], ry: E_ }, { t0: 13.9, t1: 14.8, to: [-8.8, -7.75], ry: E_ },
  { t0: 32.4, t1: 35.2, to: [-9.3, -7.15], ry: 0 },
  { t0: 44.2, t1: 46.9, to: [-7.5, -6.5], ry: 0 }, { t0: 76.5, t1: 100, to: [-0.9, -2.5], ry: 1.3 }, { t0: 100.2, t1: 100.8, to: [-0.9, -2.5], ry: 0.9 } ] };
// the last shot: he stands inside the picture to wave goodbye (placed on the cut at 134.28)
export const TOY_END2 = { at: [-0.02, -3.25], ry: 0.4, moves: [] };

/** The box is lifted off the bench, carried across and set down. */
export function box2(n, t, x0, x1) { const [a, c] = SLIDE2[n]; const k = mj((t - a) / (c - a)); return { x: x0 + (x1 - x0) * k, dy: 0.11 * sin(PI * k) ** 2 }; }

// ---------- hands ----------
// positions are [out from the body, up, forward] in arm lengths from the shoulder
const POSE = {
  rest: { p: [0.13, -0.9, 0.14], palm: [-1, 0, 0.15], curl: 0.28 },
  clasp: { p: [-0.27, -0.6, 0.5], palm: [-1, 0.25, -0.1], curl: 0.38 },
  welcome: { p: [0.42, -0.48, 0.6], palm: [-0.25, 0.85, 0.45], curl: 0.1 },
  offer: { p: [0.08, -0.5, 0.78], palm: [-0.15, 0.95, 0.25], curl: 0.1 },
  heart: { p: [-0.42, -0.36, 0.36], palm: [0, 0.1, -1], curl: 0.14 },
  clap: { p: [-0.25, -0.3, 0.54], palm: [-1, 0.1, 0], curl: 0.12 },
  wave: { p: [0.6, 0.52, 0.32], palm: [0, 0.1, 1], curl: 0.06 },
};
const R = [], L = [];
const key = (list, t, pose, d = 0.55, n = null) => list.push({ t, pose, d, n });
const both = (t, pose, d, n) => { key(R, t, pose, d, n); key(L, t + 0.07, pose, d, n); };
key(R, 0, 'clasp', 0.01); key(L, 0, 'clasp', 0.01);
key(R, 6.6, 'wave', 0.55); key(L, 6.75, 'rest', 0.6); key(R, 7.55, 'welcome', 0.55);
both(8.0, 'rest', 0.45);
both(SLIDE2.leo[0] - 0.6, 'box', 0.5, 'leo'); key(R, 9.75, 'offer', 0.45); key(L, 9.8, 'rest', 0.3);
both(SLIDE2.girl[0] - 0.5, 'box', 0.42, 'girl'); key(L, 11.5, 'offer', 0.45); key(R, 11.55, 'rest', 0.55); key(L, 12.0, 'rest', 0.35);
both(SLIDE2.boy[0] - 0.5, 'box', 0.42, 'boy'); key(R, 13.55, 'offer', 0.5); key(L, 13.62, 'heart', 0.55);
both(14.25, 'clasp', 0.7);
both(15.65, 'clap', 0.45); both(17.2, 'clasp', 0.7);
key(R, 19.6, 'rest', 0.9); key(L, 22.0, 'rest', 0.9); both(24.8, 'clasp', 0.9);
both(29.4, 'clap', 0.45); both(32.0, 'clasp', 0.6); both(32.6, 'rest', 0.6);
key(R, 47.2, 'wave', 0.6); key(L, 47.5, 'heart', 0.7); key(R, 51.6, 'rest', 0.9); key(L, 51.7, 'rest', 0.9);
key(R, 134.28, 'wave', 0.01); key(L, 134.29, 'heart', 0.01); key(R, 139.2, 'welcome', 0.6);
R.sort((a, b) => a.t - b.t); L.sort((a, b) => a.t - b.t);
const WAVE = [[6.9, 7.65], [47.6, 49.35], [49.75, 51.5], [134.5, 136.5], [137.0, 139.0]];

// ---------- eyes: who he is looking at, blended ----------
const LOOK = [[0, 'door'], [7.5, 'leo'], [9.95, 'girl'], [11.8, 'boy'], [13.85, 'girl'], [14.7, 'boy'], [15.9, 'leo'], [17.0, 'girl'], [22, 'leo'], [25.5, 'boy'], [29.3, 'girl'], [33.0, 'leo'], [40, 'girl'], [47.0, 'girl'], [49.4, 'leo'], [134.28, 'cam']];
const NODS = [9.8, 11.5, 13.65, 7.3, 48.4, 135.9];
// how far the box has travelled while he leans after it, 0..1
const follow = (t) => max(...NAMES.map((n) => { const [a, c] = SLIDE2[n]; return mj((t - a) / (c - a)) * (1 - mj((t - c - 0.12) / 0.62)); }));
// the bow over the bench, 0..1
const bow = (t) => max(...NAMES.map((n) => { const [a, c] = SLIDE2[n]; return mj((t - (a - 0.65)) / 0.6) * (1 - mj((t - c - 0.12) / 0.62)); }));

export function toyman2(stage, t, boxAt, sizes) {
  const P = stage.toy; const spec = t >= 134.28 ? TOY_END2 : TOY_MOVES2;
  P.reset(); const G = stage.gait(P, spec, t); P.place(G.root, G.ry); P.walking = G.walking;
  const still = 1 - G.walking; const h = bow(t); const go = follow(t);
  const clapW = max(win(t, 15.65, 17.35), win(t, 29.4, 32.15));
  const waveW = max(...WAVE.map(([a, b]) => win(t, a, b, 0.25, 0.3)));
  const joy = max(win(t, 6.6, 8.2), win(t, 9.6, 10.3), win(t, 11.35, 12.0), win(t, 13.45, 17.4), win(t, 29.4, 32.3), win(t, 47.2, 51.8), win(t, 134.28, 139.9, 0.01));
  // weight moves from foot to foot, he breathes, and laughs softly while clapping
  const shift = (0.7 * sin(t * 1.15 + 0.4) + 0.3 * sin(t * 0.53)) * still * (1 - h);
  const chuckle = (clapW + 0.5 * win(t, 13.5, 14.4)) * abs(sin(t * 6.2)) * 0.007;
  const hips = P.b.hips; const wp = hips.getWorldPosition(V()).add(V(shift * 0.022, G.bob - h * (0.19 + 0.035 * abs(1 - 2 * go)) + chuckle - abs(shift) * 0.004, -h * 0.045 + go * 0.17 + 0.025 * waveW).applyQuaternion(P.q));
  hips.position.copy(hips.parent.worldToLocal(wp)); hips.updateMatrixWorld(true);
  const breathe = sin(t * 1.7 + 3);
  const welcome = bump(t, 6.7, 1.4) * 0.16; const nod = NODS.reduce((s, a) => s + bump(t, a, 0.55), 0);
  P.turn(P.b.spine, h * 0.76 + go * 0.12 + welcome + 0.02 * waveW + 0.012 * breathe, shift * 0.025 + 0.04 * waveW * sin(t * 4.4 - 0.5), -shift * 0.035);
  P.turn(P.b.spine1, h * 0.4 + welcome * 0.5 + nod * 0.035, shift * 0.02, -shift * 0.022 + 0.035 * waveW);
  P.turn(P.b.spine2 || P.b.spine1, h * 0.16 - 0.014 * breathe, 0, 0.018 * waveW);
  const feet = { l: { p: G.feet.l.p.clone().add(V(0, 0, 0.05 * h).applyQuaternion(P.q)), pitch: G.feet.l.pitch }, r: { p: G.feet.r.p.clone().add(V(0, 0, -0.17 * h).applyQuaternion(P.q)), pitch: G.feet.r.pitch } };
  P.legs(feet, V(0, 0.2, 1).applyQuaternion(P.q)); P.blob.position.set(G.root.x, 0.016, G.root.z);

  const aim = {}; // for the arms
  for (const [s, side, list] of [['r', -1, R], ['l', 1, L]]) {
    const sh = P.b[s + 'Arm'].getWorldPosition(V()); const len = P.m[s].arm;
    const local = (a) => V(side * a[0], a[1], a[2]).applyQuaternion(P.q);
    const spot = (k) => {
      if (k.pose === 'box') { const b = boxAt(k.n, t); const S = sizes[k.n]; return { p: V(b.x - 0.012, b.y + S.h * 0.42, b.z - side * (S.w / 2 + 0.014)), palm: V(0, 0.15, side), curl: 0.16, aim: V(1, -0.2, 0) }; }
      const q = POSE[k.pose]; const rel = [...q.p];
      if (k.pose === 'wave') { const w = max(...WAVE.map(([a, b]) => win(t, a, b, 0.25, 0.3))); const ph = sin((t - 6.9) * 8.4); rel[0] += 0.2 * ph * w; rel[1] -= 0.07 * ph * ph * w; }
      if (k.pose === 'clap') { const c = 0.5 - 0.5 * cos(t * 11.4); rel[0] += 0.13 * (1 - c); rel[1] += side * 0.025; }
      if (k.pose === 'rest' || k.pose === 'clasp') { rel[1] += 0.018 * sin(t * 1.4 + side); rel[2] += 0.025 * sin(t * 0.9 + side * 2); if (P.walking) rel[2] += -side * sin(t * 6.4) * 0.16 * P.walking; }
      return { p: sh.clone().add(local(rel).multiplyScalar(len)), palm: local(q.palm), curl: q.curl, aim: null };
    };
    let i = 0; while (i + 1 < list.length && list[i + 1].t <= t) i++;
    // blend from wherever the hand was heading, so a key that interrupts a move never jumps
    const at = (j, when) => { const k = list[j]; const w = mj((when - k.t) / k.d); const B = spot(k); if (w >= 1 || j === 0) return B; const A = at(j - 1, k.t); const arc = sin(PI * w) * (k.pose === 'box' || list[j - 1].pose === 'box' ? 0.07 : 0.11);
      return { p: A.p.clone().lerp(B.p, w).add(local([arc * 0.5, arc * (k.pose === 'box' ? 0.9 : 0.2), arc * 0.7]).multiplyScalar(len)), palm: A.palm.clone().lerp(B.palm, w), curl: A.curl + (B.curl - A.curl) * w, aim: w > 0.5 ? B.aim : A.aim, pose: k.pose }; };
    const H = at(i, t); H.pose = list[i].pose;
    // never through his own head or body
    const head = P.headPoint(); const need = P.m.headR + P.m[s].palm * 0.9; if (H.p.distanceTo(head) < need) { const out = H.p.clone().sub(head); if (out.lengthSq() < 1e-8) out.set(0, -1, 0); H.p.copy(head).add(out.setLength(need)); }
    const wide = H.pose === 'wave' ? V(side * 0.95, -0.55, -0.05) : H.pose === 'box' ? V(side * 0.75, -0.45, -0.45) : V(side * 0.5, -0.8, -0.35);
    aim[s] = H;
    P.arm(s, H.p, { palm: H.palm.clone().normalize(), curl: H.curl, roll: H.pose === 'box' ? 1.3 : 0.9, aim: H.aim, pole: wide });
  }

  // gaze: turns over half a second, a touch ahead of the hands
  const point = (n) => (n === 'door' ? V(-7.5, 0.8, -6.3) : n === 'cam' ? stage.camPos : stage.actors[n].headPoint());
  let i = 0; while (i + 1 < LOOK.length && LOOK[i + 1][0] <= t) i++;
  const eye = point(LOOK[i][1]).clone(); if (i && LOOK[i][0] < 134) eye.lerp(point(LOOK[i - 1][1]), 1 - mj((t - LOOK[i][0]) / 0.55));
  for (const n of NAMES) { const [a, c] = SLIDE2[n]; const onBox = mj((t - a + 0.65) / 0.55) * (1 - mj((t - c + 0.2) / 0.55)) * 0.55; if (onBox > 0) { const b = boxAt(n, t); eye.lerp(V(b.x, b.y + 0.2, b.z), onBox); } } // each box has its own smooth weight
  const [yaw, pitch] = P.angles(eye);
  P.look(yaw * 0.9, pitch * 0.75 - h * 0.8, 0.09 * sin(t * 0.8 + 1) * still + 0.08 * waveW + 0.05 * joy * sin(t * 2.3), nod * 0.2 + clapW * 0.03 * sin(t * 6.2));
  P.holder.updateMatrixWorld(true); P.motion = { flap: G.walking * 0.4 + chuckle * 20, swing: 0.1 * sin(t * 1.7) + 0.12 * shift }; if (P.scarf || P.hat) stage.dress(P);
  if (P.face) {
    P.face.pose(t, { open: 0.13 * joy, wide: 1.0 + 0.1 * joy, round: 0, teeth: 0.5 * joy }, null, stage.renderer, joy > 0.5 ? { lids: 0.28, happy: true, w: joy } : { lids: 0.1, w: 0.7 });
    for (const b of P.brows || []) { const I = b.morphTargetInfluences; I[0] = 0.15 + 0.4 * joy + 0.2 * nod; I[1] = 0.12 * joy; I[2] = 0; I[3] = 0.55 + 0.4 * joy; }
  }
}
