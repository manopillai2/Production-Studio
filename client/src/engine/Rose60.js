// Episode 60 "Ringa Ringa Little Roses": the performance, a pure function of song time on one set (Rose60Set.js).
// Copy and rework of Xmas57.js (same child rigs, planted-foot walkers, IK hands, gaze, mouths); the ep 57 props, Santa, Mr Ono, the deer and the
// dance bars are gone. New opt-in actions: the ring hold chain (shared joined-hand points, Rose60Props.js), side-step ring rotation on tiptoe,
// beat-locked small and big claps, flower hands, nose boop, tummy giggle, wiggle, staged squat / palms on the ground / ground sit / rise / plop,
// stepped spins, jump, point (open-palm fallback: one finger bone per hand), wave, pull-ups, hand offer, seated adults (Granny, Bea), Pepper and Biscuit,
// the butterfly nose landing. The tables (marks, routes, hand tracks, gaze, joins) live in Rose60Dance.js and are read by check.mjs.
// Opt-in: shots with setting.rose60. Coordinates: y up, +x east, +z south (camera side); heading degrees 0 = faces +z, 90 = +x.
import * as THREE from 'three';
import { Person, Journey, V, clamp, ease, ramp, pulse, lerp, D2R } from './Hill45Rig.js';
import { Actor } from './Roof45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { mouthTrackVoice } from './Nick12Mouth.js';
import { buildRose60 } from './Rose60Set.js';
import { measureBody } from './Joy6Hands.js';
import { clearTarget, rigHands, grip as curl, reachPalm, palmAt } from './Rose60Hands.js';
import { environmentWhite } from './Bells6White.js';
import { palmLevel } from './Nick12Hands.js';
import { faceAt, NEW_KEYS } from './Rose60Face.js';
import { floorRadius, roomForHeads, clearHand, elbowOut, rigTorso, insideBody, handOutOfHeads, handOnTop, headR } from './Xmas57Space.js';
import * as DZ from './Rose60Dance.js';
import { pairContacts, shyContacts, pepperAwake, PEPPER, BISCUIT, noseLocal } from './Rose60Props.js';
import DATA from './rose60-data.json';

const { NAMES, KIDS, ADULTS, END, BEAT, BEAT0, C, BENCH, MARKS, GAZE, STYLE, CROUCH, BOW, HABITS } = DZ;
const { PI, sin, cos, min, max, abs, atan2, hypot, floor, exp, sqrt } = Math;
const snapped = () => false;
const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const bumps = (t, times, len = 0.4) => times.reduce((m, c) => max(m, hit(t, c, len)), 0);
const span = (t, a, b, edge = 0.4) => pulse(t, a, b, edge);
const lerpAngle = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;

// ------------------------------------------------------------------ the cast: id, height, head ratio (chars/CAST.md)
const SPECS = [['nico', 1.08, 0.36], ['pip', 1.0, 0.375], ['teo', 0.9, 0.40], ['ama', 1.15, 0.35], ['granny', 1.45, 0.27], ['bea', 1.6, 0.25]];

// ------------------------------------------------------------------ journeys (the tables are Rose60Dance.routes(); the ground comes from the set)
// ------------------------------------------------------------------ journeys
/** start [x,z], walks [a, b, [x,z]..., opts?] or ['cut', a, b, [x,z] from, [x,z]..., opts?], faces [[t, deg, dur]]
 *  v5: opts {own: true} = no automatic pre-turn: the face keys given turn the walker (a walk after a hand task, learnings) */
function journey(ground, start, walks, faces) {
  const pt = (x, z) => [x, ground(x, z), z];
  const dense = (from, pts) => { const out = []; let p = from; for (const q of pts) { const n = max(1, Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 0.25)); for (let i = 1; i <= n; i++) out.push(pt(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)); p = q; } return out; };
  let at = start; const list = [];
  for (const w0 of walks) {
    const opts = !Array.isArray(w0.at(-1)) && typeof w0.at(-1) === 'object' ? w0.at(-1) : null; const w = opts ? w0.slice(0, -1) : w0;
    if (w[0] === 'cut') { const [, a, b, from, ...pts] = w; list.push({ a, b, jump: pt(...from), pts: dense(from, pts), own: !!opts?.own }); at = pts.at(-1); }
    else { const [a, b, ...pts] = w; list.push({ a, b, pts: dense(at, pts), own: !!opts?.own }); at = pts.at(-1); }
  }
  // v5 (register 13): a face key never turns faster than 90 deg/s (Teo's 161.3 key of 0.45 s for 80 deg became 0.9 s)
  const fixed = faces.map((k) => [...k]); for (let i = 1; i < fixed.length; i++) { const d = abs(((fixed[i][1] - fixed[i - 1][1] + 540) % 360) - 180); const dur = fixed[i][2] ?? 1.0; if (dur >= 0.05) fixed[i][2] = max(dur, d / 90); }
  return { start: pt(...start), list, faces: fixed };
}
const buildJourney = (P) => new Journey(P.start, P.list, preTurn(P.list, P.start, P.faces));
/** people turn to face their route before they set off (never walk backwards), then turn back unless a face key says otherwise */
function preTurn(list, start, faces) {
  let keys = faces.map((k) => [...k]); let from = start; let lastEnd = -9;
  for (const w of list) {
    if (w.jump) from = w.jump;
    const pts = [from, ...w.pts]; from = pts.at(-1);
    let len = 0, ahead = null;
    for (let i = 1; i < pts.length; i++) { len += hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); if (!ahead && len > 0.45) ahead = pts[i]; }
    ahead ||= pts.at(-1);
    const joined = w.a - lastEnd < 0.25; lastEnd = w.b;
    if (len < 0.45 || (joined && !w.jump) || (w.own && !w.jump)) continue;
    const deg = atan2(ahead[0] - pts[0][0], ahead[2] - pts[0][2]) / D2R;
    if (w.jump) { keys = keys.filter((k) => abs(k[0] - w.a) > 0.05); keys.push([w.a - 0.01, deg, 0.01]); keys.sort((a, b) => a[0] - b[0]); continue; }
    const before = keys.filter((k) => k[0] < w.a).at(-1)?.[1] ?? deg;
    const turn = abs(((deg - before + 540) % 360) - 180); const dur = max(0.3, turn / 85); const at = w.a - dur - 0.05;
    const own = keys.some((k) => k[0] >= w.a && k[0] <= w.b + 0.6);
    keys = keys.filter((k) => k[0] < at || k[0] > w.a);
    keys.push([at, deg, dur]); if (!own) keys.push([w.b + 0.05, before, 1.0]);
    keys.sort((a, b) => a[0] - b[0]);
  }
  return keys;
}
// ------------------------------------------------------------------ heading (never faster than 92 deg/s) and footfalls
const HZ = 30;
function turnTable(Jn) {
  const a = new Float32Array(Math.ceil((END + 1) * HZ) + 1); let h = Jn.at(0).heading; const most = 92 * D2R / HZ;
  for (let i = 0; i < a.length; i++) { const at = i / HZ; const want = Jn.at(at).heading; const d = atan2(sin(want - h), cos(want - h)); h += snapped(at) ? d : max(-most, min(most, d)); a[i] = h; }
  return a;
}
const sample = (a, t) => { const x = clamp(t * HZ, 0, a.length - 1); const i = floor(x); return lerpAngle(a[i], a[min(a.length - 1, i + 1)], x - i); };
/** each foot plants for `duty` of its two-step cycle and swings the rest */
// v4e: a side step (a walk under 0.45 m keeps the body's heading) sets the feet apart across the BODY, not across the path: across the
// path put one foot in front of the other and the legs through each other (Granny 43-45 s, Teo 125-128 s)
function stepFeet(walk, step, lateral, duty, hd = null) {
  const { w, s } = walk; const n = max(1, Math.round(w.len / step)); const Ls = w.len / n; const x = s / Ls; const out = {}; let u = 0;
  for (const [name, side, par] of [['Left', 1, 0], ['Right', -1, 1]]) {
    const q = (x - par) / 2; const m = floor(q); const ph = q - m;
    const at = (k) => { const d = clamp((2 * k + par + duty) * Ls, 0, w.len); const th = hd ?? Journey.tangent(w, d); return Journey.along(w, d).add(V(cos(th) * side * lateral, 0, -sin(th) * side * lateral)); };
    if (ph < duty) out[name] = { p: at(m), lift: 0 };
    else { const k = (ph - duty) / (1 - duty); const a = at(m), b = at(m + 1); out[name] = { p: a.clone().lerp(b, ease(k)), lift: sin(PI * k), dy: abs(a.y - b.y) }; u = max(u, k); }
  }
  out.phase = x * PI; out.u = u; return out;
}
/** turning on the spot is done in steps: each foot lifts and lands, the other stays put */
function pivotSegments(a) {
  const segs = []; let cur = null;
  const close = () => { if (cur && cur.sum[cur.sum.length - 1] > 0.3) segs.push(cur); cur = null; };
  for (let i = 1; i < a.length; i++) {
    const d = atan2(sin(a[i] - a[i - 1]), cos(a[i] - a[i - 1])); const cut = snapped(i / HZ, -0.1, 0.5);
    if (abs(d) > 0.0025 && !cut) { if (!cur) cur = { i0: i - 1, sum: [0], h: [a[i - 1]] }; cur.sum.push(cur.sum[cur.sum.length - 1] + abs(d)); cur.h.push(a[i]); } else close();
  }
  close(); return segs;
}
function turnFeet(segs, t, stepAng = PI / 3) {
  const x = t * HZ; const g = segs.find((s) => x >= s.i0 && x <= s.i0 + s.sum.length - 1);
  if (!g) return null;
  const total = g.sum[g.sum.length - 1]; const steps = max(2, Math.ceil(total / stepAng)); // v5 item 13: six plants per full turn
  const k0 = floor(x - g.i0); const at = lerp(g.sum[k0], g.sum[min(g.sum.length - 1, k0 + 1)], x - g.i0 - k0) / total * steps;
  const print = (k) => { const want = clamp(k / steps) * total; let i = 0; while (i < g.sum.length - 1 && g.sum[i] < want) i++; return g.h[i]; };
  const i = min(steps, floor(at)); const u = clamp(at - i); const out = {};
  for (const [name, parity] of [['Left', 0], ['Right', 1]]) {
    if (i < steps && (i + 1) % 2 === parity) out[name] = { h: lerpAngle(print(max(0, i - 1)), print(i + 1), ease(u)), lift: sin(PI * u) };
    else out[name] = { h: print(i >= steps ? steps : i % 2 === parity ? i : min(steps, i + 1)), lift: 0 };
  }
  return out;
}
const down = (t, list) => list.reduce((m, [a, b, d = 1, i = 0.8]) => max(m, d * ramp(t, a, a + i) * (1 - ramp(t, b, b + i))), 0);
function measureMore(a, n) {
  a.holder.updateMatrixWorld(true); const p = V(); const P = a.restPos; let thighR = 0, hem = 9, beard = 0;
  const A0 = P.LeftUpLeg, A1 = P.LeftLeg; const ax = A1.clone().sub(A0); const L2 = ax.lengthSq(); let lapR = 0;
  const F0 = P.LeftForeArm, F1 = P.LeftHand; const fx = F1.clone().sub(F0); const F2 = fx.lengthSq(); let sleeveR = 0;
  const H0 = P.LeftHand, hx = P.LeftHandIndex1.clone().sub(H0); const H2 = hx.lengthSq(); let handR = 0, handT = 0; const foot = { x0: 0, x1: 0, z0: 0, z1: 0 };
  a.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name);
    const garment = /coat|skirt|dress|cardigan|jumper|blouse|apron|seat|bib/i.test(o.name); const isBeard = /beard|moust/i.test(o.name);
    for (let i = 0; i < g.attributes.position.count; i++) {
      o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); a.holder.worldToLocal(p);
      if (garment) hem = min(hem, p.y);
      if (isBeard) beard = max(beard, p.z);
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
      const bn = names[si.getComponent(i, k)];
      if (/^LeftHand/.test(bn)) { const u = p.clone().sub(H0).dot(hx) / H2; const off = p.clone().sub(H0.clone().addScaledVector(hx, u)); handR = max(handR, off.length()); handT = max(handT, abs(off.x)); } // v4e: thickness across the palm (the palm faces x at rest)
      if (/^Left(Foot|ToeBase)$/.test(bn) && p.y < P.LeftFoot.y) { const dx = p.x - P.LeftFoot.x, dz = p.z - P.LeftFoot.z; foot.x0 = min(foot.x0, dx); foot.x1 = max(foot.x1, dx); foot.z0 = min(foot.z0, dz); foot.z1 = max(foot.z1, dz); }
      if (names[si.getComponent(i, k)] === 'LeftForeArm') { const u = clamp(p.clone().sub(F0).dot(fx) / F2); sleeveR = max(sleeveR, p.clone().sub(F0.clone().addScaledVector(fx, u)).length()); }
      if (names[si.getComponent(i, k)] !== 'LeftUpLeg' || p.x < 0) continue;
      const u = p.clone().sub(A0).dot(ax) / L2; if (u < 0.3 || u > 0.7) continue;
      thighR = max(thighR, A0.z + ax.z * u - p.z); // behind the bone: what a seat carries once the thigh lies forward
      lapR = max(lapR, p.clone().sub(A0.clone().addScaledVector(ax, u)).length()); // all round, coat included: the lap
    }
  });
  a.thighR = clamp(thighR, a.hipX, a.hipX * 2.2); a.lapR = lapR; a.sleeveR = clamp(sleeveR, 0.02, 0.09); // v4b: the forearm's real thickness (sleeve, cuff)
  a.handR = clamp(handR, 0.015, 0.05); a.handT = clamp(handT, 0.012, 0.035); a.foot = foot; // v4c: the hand's half width; the sole's outline round the ankle (rest frame)
  // v4: the real head (hair, buns, hat, glasses) as a box in the Head bone's frame round the head point: the v3 sphere of headHalf
  // was 0.19-0.21 m, the meshes reach 0.25-0.32 m toward a raised hand (measured), so hands sank into heads
  const H = a.b.Head; H.updateMatrixWorld(true); const c = H.worldToLocal(a.headPoint()); const lo = V(9, 9, 9), hi = V(-9, -9, -9); const q = V();
  a.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name);
    for (let i = 0; i < g.attributes.position.count; i++) {
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
      if (!/Head|Hat|Hair|Bun|Glass/i.test(names[si.getComponent(i, k)])) continue;
      o.getVertexPosition(i, q).applyMatrix4(o.matrixWorld); H.worldToLocal(q).sub(c); lo.min(q); hi.max(q);
    }
  });
  a.headLo = lo; a.headHi = hi; a.headC = c; a.hem = hem < 9 ? hem : 0; a.beardFront = beard; a.headZ = P.Head.z;
  a.santaSide = max(...a.body.band.map((b) => b.x)) + 0.1;
}
const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = floor(t / 3.7); let v = 0; for (const k of [i - 1, i]) { const c = k * 3.7 + noise(k, seed) * 2.4; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
const spring = (x) => (x <= 0 ? 0 : x >= 2 ? 1 : 1 - exp(-5 * x) * (cos(4.6 * x) + 1.087 * sin(4.6 * x)));
/** hands held near the middle point forward and a little up, side by side, so the fingers never cross */
function sideBySide(A, side, m) {
  const wrist = A.pos(`${side}Hand`); const own = wrist.clone().sub(A.pos('Hips')).dot(A.dir(1, 0, 0)) * m;
  const up = wrist.y - A.pos('Spine2').y;
  const front = wrist.clone().sub(A.pos('Spine2')).dot(A.dir(0, 0, 1));
  let k = clamp((0.11 - own) / 0.05) * clamp((front - A.belly * 0.6) / 0.05) * clamp((0.16 - up) / 0.08); k = k * k * (3 - 2 * k);
  if (k < 1e-3) return;
  const now = A.pos(`${side}HandIndex1`).sub(wrist).normalize(); const want = A.dir(-m * 0.06, 0.6, 0.8).normalize();
  const turn = new THREE.Quaternion().setFromUnitVectors(now, want);
  turn.slerp(new THREE.Quaternion(), 1 - k);
  A.worldTurn(A.b[`${side}Hand`], turn);
}
const REACH = 0.88;
const inReach = (A, sh, p) => { const d = p.clone().sub(sh); if (d.length() > A.arm * REACH) p.copy(sh).addScaledVector(d.normalize(), A.arm * REACH); return p; };
const rel = (x, y, z) => (A, side, m) => { // in arm lengths from the shoulder
  const sh = A.pos(`${side}Arm`); const p = inReach(A, sh, sh.clone().add(A.dir(m, 0, 0).multiplyScalar(x * A.arm)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.arm)));
  const head = A.headPoint(); // never through the big head
  if (p.y > head.y - A.headHalf) { const lat = A.dir(m, 0, 0); const c = p.clone().sub(head).dot(lat); if (c < A.headHalf * 1.18) p.addScaledVector(lat, A.headHalf * 1.18 - c); }
  return p;
};
const fromHead = (x, y, z) => (A, side, m) => A.headPoint().add(A.dir(m, 0, 0).multiplyScalar(x * A.headHalf)).add(V(0, y * A.headHalf, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.headHalf));
const chest = (x, dy, z) => (A, side, m) => A.pos('Spine2').add(A.dir(m, 0, 0).multiplyScalar(x)).add(V(0, dy, 0)).add(A.dir(0, 0, 1).multiplyScalar(z + A.belly));
const toward = (p, k = 0.86) => (A, side) => { const sh = A.pos(`${side}Arm`); return sh.clone().add((typeof p === 'function' ? p(A) : V(...p)).sub(sh).normalize().multiplyScalar(A.arm * k)); };
const spot = (p) => () => V(...p);

// ------------------------------------------------------------------ who sings: PLAN-B 2.3 (heard words only; adults and pets never mouth)
const SINGS = DZ.singWindows(DATA.lines);
const singing = (n, t) => !!SINGS[n]?.some(([a, b]) => t >= a && t < b) && !DZ.mouthShut(t);
export const ROSE60_SINGERS = (t) => NAMES.filter((n) => singing(n, t));

// ------------------------------------------------------------------ light presets of PLAN-C (the direction picks one per shot; the lead merges them: Rose60Stage.light(name, t))
export const LIGHT = {
  D1: { sun: { color: '#FFFAF5', intensity: 2.1, position: [0.5, 0.8, 0.5] }, hemi: { sky: '#EEF3FF', ground: '#E2E4DC', intensity: 0.9 }, rim: { color: '#EEF2FF', intensity: 0.8, from: 'NW' }, env: 0.5, exposure: 1.0, contrast: 1.04, vignette: 0.14, bloom: { strength: 0.2, threshold: 0.9 } },
  D1b: { sun: { color: '#FFFAF5', intensity: 2.1, position: [0.5, 0.8, 0.5] }, hemi: { sky: '#EEF3FF', ground: '#E2E4DC', intensity: 0.95 }, fill: { color: '#F4F7FF', intensity: 0.85, from: 'camera' }, rim: { color: '#F6F8FF', intensity: 1.2, from: 'sun' }, env: 0.5, exposure: 1.0, contrast: 1.04, vignette: 0.14, bloom: { strength: 0.26, threshold: 0.86 } },
  D1h: { sun: { color: '#FFFAF5', intensity: 2.1, position: [0.5, 0.8, 0.5] }, hemi: { sky: '#EEF3FF', ground: '#E2E4DC', intensity: 0.9 }, rim: { color: '#EEF2FF', intensity: 0.8, from: 'NW' }, env: 0.5, exposure: 1.0, contrast: 1.04, vignette: 0.14, bloom: { strength: 0.2, threshold: 0.9 } },
};
/** the keys that change inside the instrumentals only: saturation by act, the "you" exposure peak (PLAN-C) */
export function lightKeys(t) {
  const sat = 1.08 + 0.02 * ramp(t, 24, 26) + 0.02 * ramp(t, 55.5, 58);
  const peak = ramp(t, 108.5, 109.46) * (1 - ramp(t, 109.46, 110.5));
  return { saturation: sat, exposure: 1.0 + 0.03 * peak, bloom: 0.22 + 0.06 * peak, fade: ramp(t, 128.0, 129.96) };
}

// ------------------------------------------------------------------ hand targets (x out to that side, y up, z forward): the gesture library
const noseTip = (A) => A.headPoint().add(A.dir(0, 0, 1).multiplyScalar(1.04 * A.headHalf)).add(V(0, -0.12 * A.headHalf, 0));
const G = {
  kneeHold: (A, side) => A.pos(`${side}Leg`).add(V(0, A.thighR + A.handR + 0.012, 0)), // hands on the knees (the squat of 'Down we go')
  down: rel(0.45, -0.72, 0.18), side: rel(0.45, -0.72, 0.18),
  joyUp: rel(0.55, 0.62, 0.25), skies: rel(0.5, 0.6, 0.12), wow: rel(0.35, -0.05, 0.5),
  heart: chest(0.025, -0.01, 0.03),
  cup: rel(0.1, -0.5, 0.52),
  roses: (A, side, m, t, u) => rel(lerp(0.2, 0.8, ease(u * 1.6)), lerp(-0.15, 0.25, ease(u * 1.6)), lerp(0.5, 0.3, u))(A, side, m),
  // flower hands: both wrists together 0.05-0.08 m below the chin, a hand's width apart (the mouth stays visible)
  flower: (A, side, m) => A.headPoint().add(A.dir(0, 0, 1).multiplyScalar(0.95 * A.headHalf)).add(V(0, -A.headHalf * 1.0 - 0.07 - A.handR, 0)).add(A.dir(m, 0, 0).multiplyScalar(0.032)),
  // nose boop: the fingertip on the nose tip from the side, the palm held off the cheek
  boop: (A, side, m) => noseTip(A).add(A.dir(m, 0, 0).multiplyScalar(0.075 * A.height * 0.92 + 0.004)).add(A.dir(0, 0, 1).multiplyScalar(-0.012)).add(V(0, -0.012, 0)),
  clap: (A, side, m, t, u, p) => { // beat-locked: contact on each word time (small on "clap"/"hands", big 0.30 m apart held 0.25 s on "one"/"two")
    let near = 9, big = 0; for (let i = 0; i < p.times.length; i++) { const d = t - p.times[i]; const dd = d < 0 ? -d : d; if (dd < near) { near = dd; big = p.big[i]; } }
    const open = near > 0.4 ? 0.6 : ease(near / (big ? 0.2 : 0.17)); const x = 0.02 + (big ? 0.15 : 0.085) * open;
    return chest(x, big ? 0.04 * open : 0, big ? 0.1 + 0.05 * open : 0.1)(A, side, m);
  },
  tummy: (A, side, m, t) => A.pos('Spine').add(A.dir(m, 0, 0).multiplyScalar(0.64 * (A.belly + 0.03) + A.sleeveR * 0.5)).add(A.dir(0, 0, 1).multiplyScalar(0.77 * (A.belly + 0.03) + A.sleeveR * 0.5)).add(V(0, -0.03 + 0.012 * sin(t * 24), 0)),
  wiggle: (A, side, m, t) => rel(0.58 + 0.12 * sin(2 * PI * 3 * t + (m > 0 ? 0 : PI)), -0.5 + 0.1 * sin(2 * PI * 3 * t), 0.15)(A, side, m),
  spinArms: rel(0.78, -0.35, 0.25),
  ground: (A, side, m) => { const p = A.pos('Hips').add(A.dir(m, 0, 0).multiplyScalar(A.shoulderX * 0.95)).add(A.dir(0, 0, 1).multiplyScalar(A.belly + 0.28 * A.arm)); p.y = A.holder.position.y + A.handR + 0.01; return p; },
  rainbow: (A, side, m, t, u) => { const k = ease(u); return rel(lerp(0.85, 0.12, k), lerp(-0.25, 0.3, k) + 0.38 * sin(PI * k), 0.3)(A, side, m); }, // a 120 deg arc over the head, <= 0.88 AL
  wave: (A, side, m, t, u, p) => rel(0.62 + (p.small ? 0.12 : 0.2) * sin(2 * PI * (t - BEAT0) / BEAT * 0.5), p.small ? 0.28 : 0.5, 0.2)(A, side, m),
  kneeTap: (A, side, m, t, u, p) => { let near = 9; for (const c of p.times) near = min(near, abs(t - c)); const k = ease(clamp(near / 0.18)); return A.pos('Hips').add(A.dir(m, 0, 0).multiplyScalar(A.hipX + 0.05)).add(A.dir(0, 0, 1).multiplyScalar(A.thigh * 0.85)).add(V(0, A.thighR + A.handR + 0.02 + 0.09 * k, 0)); },
  clapSeat: (A, side, m, t, u, p) => { let near = 9; for (const c of p.times) near = min(near, abs(t - c)); const open = ease(clamp(near / 0.2)); return chest(0.02 + 0.09 * open * p.size, -0.12, 0.12)(A, side, m); },
  benchPat: (A, side, m, t, u, p) => { let near = 9; for (const c of p.times) near = min(near, abs(t - c)); const k = ease(clamp(near / 0.15)); return A.pos('Hips').add(A.dir(m, 0, 0).multiplyScalar(A.hipX + 0.16)).add(A.dir(0, 0, 1).multiplyScalar(0.02)).add(V(0, A.thighR + A.handR + 0.012 + 0.08 * k, 0)); },
};
G.me = G.heart;

// ------------------------------------------------------------------ the stage
export class Rose60Stage {
  static async create() {
    const url = (n) => `/media/episode-60-cast/${n}.glb`;
    const people = await Promise.all(SPECS.map(async ([n, h, hr]) => {
      const g = await loadGLTF(url(n));
      const a = new Person(clone(g.scene), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53;
      const P = a.restPos;
      a.thigh = P.LeftUpLeg.distanceTo(P.LeftLeg); a.shin = P.LeftLeg.distanceTo(P.LeftFoot); a.leg = a.thigh + a.shin; a.jointY = P.LeftUpLeg.y;
      a.ankle = P.LeftFoot.y; a.hipY = P.Hips.y; a.hipX = abs(P.LeftUpLeg.x); a.shoulderX = abs(P.LeftArm.x); a.shoulderY = P.LeftArm.y; a.arm = P.LeftArm.distanceTo(P.LeftForeArm) + P.LeftForeArm.distanceTo(P.LeftHand);
      const top = h * hr * 0.46;
      a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
      a.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) m.metalness = 0; });
      measureBody(a);
      a.spine2Y = P.Spine2.y;
      measureMore(a, n);
      rigTorso(a); rigHands(a);
      a.morphKeys = new Set(); a.obj.traverse((o) => { for (const k in o.morphTargetDictionary || {}) a.morphKeys.add(k); });
      a.missingKeys = NEW_KEYS.filter((k) => !a.morphKeys.has(k));
      const bands = a.body.band.filter((_, i) => { const y = (i + 0.5) / a.body.band.length * a.body.top; return y > a.hipY && y < a.shoulderY - 0.05; });
      a.belly = max(0.05, ...bands.map((q) => q.f));
      return a;
    }));
    const s = new Rose60Stage();
    s.roses = {}; { const stem = new THREE.MeshStandardMaterial({ color: 0x3f9a4a, roughness: 0.8 }), bloom = new THREE.MeshStandardMaterial({ color: 0xf0709a, roughness: 0.6 }), inner = new THREE.MeshStandardMaterial({ color: 0xd94a7c, roughness: 0.6 }); for (const n of ['teo', 'pip', 'ama', 'nico']) { const g = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.007, 0.26, 8), stem); st.position.y = 0.08; g.add(st); const b = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), bloom); b.position.y = 0.22; b.scale.y = 0.85; g.add(b); const c = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 8), inner); c.position.set(0, 0.235, 0); g.add(c); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), stem); lf.scale.set(1.6, 0.35, 0.8); lf.position.set(0.02, 0.1, 0); g.add(lf); g.visible = false; s.roses[n] = g; } }
    s.set = buildRose60(); s.group = s.set.group; for (const g of Object.values(s.roses)) s.group.add(g);
    s.ground = (x, z) => (s.set.ground ? s.set.ground(x, z) || 0 : 0);
    const plans = Object.fromEntries(Object.entries(DZ.routes()).map(([n, R]) => [n, journey(s.ground, R.start, R.walks, R.faces)]));
    s.J = Object.fromEntries(Object.entries(plans).map(([n, P]) => [n, buildJourney(P)]));
    s.turns = Object.fromEntries(Object.entries(s.J).map(([n, j]) => [n, turnTable(j)]));
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    // stepped spins (and the people who turn on the spot) plant their feet: the spin is added to the table before the pivots are cut
    s.pivots = Object.fromEntries(Object.entries(s.turns).map(([n, a]) => { const b = new Float32Array(a.length); for (let i = 0; i < a.length; i++) b[i] = a[i] + DZ.spinDeg(n, i / HZ) * D2R; return [n, pivotSegments(b)]; }));
    s.HANDS = DZ.buildHands(DATA.lines);
    for (const a of people) s.group.add(a.holder);
    s.pets = { pup: await Actor.load(url('pup'), 'pup'), kitten: await Actor.load(url('kitten'), 'kitten') };
    for (const p of Object.values(s.pets)) s.group.add(p.holder);
    firmBelly(s.pets.pup);
    s.mouth = mouthTrackVoice(DATA.lines, DATA.env60, { gain: 1 });
    // the butterfly lands on Nico's nose (98.18-101.22), bound to his Head bone (the set's butterfly system, PLAN-B T18)
    const nico = s.actors.nico; const fwd = V(0, 0, 1).applyQuaternion(nico.restQ.Head.clone().invert());
    s.set.butterflies?.boundTo?.('BF1', nico.b.Head, noseLocal(nico), 97.9, 101.5, { forward: fwd, approach: 1.1, depart: 0.9, clear: 0.18 });
    return s;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  /** the light of a shot: a preset name (D1, D1b, D1h) with the act's keys at time t (the direction merges it into shot.lighting) */
  light(name = 'D1', t = 0) { return { ...(LIGHT[name] || LIGHT.D1), keys: lightKeys(t) }; }

  camera(cam, shot, u, D) {
    const c = shot.camera?.toy || {};
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.6 + clamp(u / D) * 0.4;
    const to = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const from = to(c.from, c.to); const look = to(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  /** this person's turns as [[start time, degrees]] for the blink that starts a turn over 45 deg */
  turnList(n) {
    this._turnList ||= {}; if (this._turnList[n]) return this._turnList[n];
    const out = []; let start = null, from = 0, prev = this.heading(n, 0);
    for (let i = 1; i <= 1300; i++) {
      const t = i / 10; const h = this.heading(n, t); const d = atan2(sin(h - prev), cos(h - prev)); prev = h;
      if (abs(d) > 0.02) { if (start === null) { start = t - 0.1; from = this.heading(n, start); } }
      else if (start !== null) { const tot = atan2(sin(h - from), cos(h - from)) / D2R; out.push([+start.toFixed(2), +tot.toFixed(1)]); start = null; }
    }
    return (this._turnList[n] = out);
  }

  /** the journey position before the ring: Bea slides back onto the bench as she sits (the seat code of ep 57 Santa) */
  base(n, t) {
    const p = this.J[n].at(t).p.clone();
    let h = sample(this.turns[n], t) / D2R;
    if (ADULTS.includes(n)) { const k = DZ.seatAt(n, t).k; if (k > 0) { const s = BENCH[n]; p.x = lerp(p.x, s[0], k); p.z = lerp(p.z, s[1], k); } }
    return { x: p.x, y: p.y, z: p.z, h };
  }

  /** the person's heading (rad): the table, the ring's rotation, a stepped spin, a seated adult squares to the bench */
  heading(n, t) {
    let h = sample(this.turns[n], t);
    if (KIDS.includes(n)) { const b = this.base(n, t); h += DZ.ringShift(n, t, b).dh * D2R + DZ.spinDeg(n, t) * D2R; }
    if (ADULTS.includes(n)) { const k = DZ.seatAt(n, t).k; if (k > 0) h = lerpAngle(h, BENCH.h * D2R, k); }
    return h;
  }

  /** the ground under a whole sole */
  sole(A, x, z, h) {
    let g = this.ground(x, z); const f = A.foot; if (!f) return g; const c = cos(h), s = sin(h);
    for (const [lx, lz] of [[f.x0, f.z0], [f.x1, f.z0], [f.x0, f.z1], [f.x1, f.z1], [0, f.z1], [0, f.z0], [f.x0, 0], [f.x1, 0]]) g = max(g, this.ground(x + c * lx + s * lz, z - s * lx + c * lz));
    return g;
  }

  rootOf(n, t) {
    const b = this.base(n, t); const p = V(b.x, b.y, b.z);
    if (KIDS.includes(n)) { const o = DZ.ringShift(n, t, b); p.x += o.dx; p.z += o.dz; }
    return p;
  }

  /** a butterfly's world position (the set's own path wins; the table approximation is the fallback) */
  bf(id, t) {
    const B = this.set.butterflies; const up = id.toUpperCase();
    if (B?.positionAt) { const p = B.positionAt(up, t, V()); if (p) return p.clone ? p.clone() : V(p.x, p.y, p.z); }
    return V(...DZ.butterflyApprox(id.toLowerCase(), t, this.actors.nico.headPoint().toArray()));
  }

  point(v, t, cam) {
    if (v === 'cam') return cam;
    if (Array.isArray(v)) return V(...v);
    if (v === 'pup' || v === 'kitten') return this.pets[v].holder.position.clone().add(V(0, 0.3, 0));
    if (v === 'above') return V(C[0], t >= 119.5 ? 2.5 : 1.95, C[1]);
    if (v === 'sky') return V(...DZ.GAZE_POINTS.sky);
    if (v === 'nose') return noseTip(this.actors.nico).add(this.actors.nico.dir(0, 0, 1).multiplyScalar(0.03));
    if (v === '@b3') return V(...DZ.GAZE_POINTS['@b3']);
    if (v === '@bf') return this.bf('bf7', t);
    if (v === '@bfNico') return this.bf('bf1', t);
    if (/^bf\d$/.test(v)) return this.bf(v, t);
    return this.actors[v].headPoint();
  }

  lookTarget(A, t, keys, cam) {
    const from = A.headPoint();
    let cur = this.point(keys[0][1], t, cam).clone().sub(from);
    for (let i = 1; i < keys.length; i++) {
      const [when, v] = keys[i]; if (t <= when) break;
      const w = ramp(t, when, when + 0.7); const b = this.point(v, t, cam).clone().sub(from);
      if (w >= 1) { cur = b; continue; }
      const q = new THREE.Quaternion().setFromUnitVectors(cur.clone().normalize(), b.clone().normalize()).slerp(new THREE.Quaternion(), 1 - w);
      const len = lerp(cur.length(), b.length(), w); cur.normalize().applyQuaternion(q).multiplyScalar(len);
    }
    return cur.add(from);
  }

  /** the feet of a ring step: one foot lifts and lands while the other stays put (tiptoe on V2); null outside the ring's windows */
  ringFeet(n, t, A, root, heading) {
    const seg = DZ.ringSeg(t, n); if (!seg || !KIDS.includes(n)) return null;
    const [a0, , STEP] = seg; const h = A.height; const tip = seg[0] < 100;
    const raw = (side, phase, k) => { const at = a0 + (k + phase + 0.75) * STEP; const r = this.rootOf(n, at); const ang = this.heading(n, at); const lat = side * (A.hipX + 0.012 * h); return { p: V(r.x + cos(ang) * lat, r.y, r.z - sin(ang) * lat), h: ang }; };
    const sideNeed = 2 * max(-A.foot.x0, A.foot.x1) + 0.02; const out = {};
    for (const [name, side, phase] of [['Left', 1, 0], ['Right', -1, 0.5]]) {
      const x = (t - a0) / STEP - phase; const c = floor(x); const f = x - c;
      const plant = (k) => { const p = raw(side, phase, k); const o = raw(-side, phase ? 0 : 0.5, phase ? k : k - 1); const left = V(cos(p.h), 0, -sin(p.h)); const s0 = p.p.clone().sub(o.p).dot(left) * side; if (s0 < sideNeed) p.p.addScaledVector(left, side * (sideNeed - s0)); return p; };
      const to = plant(c);
      if (f >= 0.5) out[name] = { p: to.p, h: to.h, lift: 0, tip };
      else { const from = plant(c - 1); const u = f / 0.5; const moved = from.p.distanceTo(to.p) + abs(atan2(sin(to.h - from.h), cos(to.h - from.h))) * 0.08; out[name] = { p: from.p.lerp(to.p, ease(u)), h: lerpAngle(from.h, to.h, ease(u)), lift: sin(PI * u) * clamp(moved / 0.015), u, tip }; }
    }
    const need = 2 * max(-A.foot.x0, A.foot.x1) + 0.035;
    for (const [sw, st] of [['Left', 'Right'], ['Right', 'Left']]) {
      const a = out[sw], b = out[st]; if (a.u === undefined) continue;
      const d = V(a.p.x - b.p.x, 0, a.p.z - b.p.z); const L0 = d.length(); if (L0 >= need) continue;
      if (L0 < 1e-3) d.copy(A.dir(sw === 'Left' ? 1 : -1, 0, 0)).setY(0); d.normalize();
      a.p.addScaledVector(d, (need - L0) * min(1, sin(PI * a.u) * 3));
    }
    return out;
  }

  // ---------------------------------------------------------------- one person at time t: the body first
  body(n, t, cam) {
    const A = this.actors[n]; const Jn = this.J[n];
    const state = Jn.at(t); const root = this.rootOf(n, t); const heading = this.heading(n, t);
    const kid = KIDS.includes(n); const ringMode = kid && DZ.inRingMotion(t, n);
    const walk = !ringMode && state.walk && state.walk.w.len > 0.05 ? state.walk : null;
    const h = A.height; const seed = 3 + NAMES.indexOf(n) * 7;
    A.place(root, heading, 0, 1);
    const S = DZ.seatAt(n, t); const seat = S.k; const hipSeat = S.top + (S.top >= 0.1 ? Math.min(A.thighR, n === 'granny' ? 0.17 : 0.13) : Math.min(A.thighR, 0.09)) + 0.005; // a seated pelvis rests on the seat (bench 0.45, grass 0)
    A.seatK = seat;
    const crouch = min(down(t, CROUCH[n] || []), max(0.02, A.hem - 0.02));
    const gaitOf = (w) => { const sp = w.len / max(0.4, w.b - w.a); return { step: clamp(sp / 2.3, 0.07, 0.6 * A.leg), duty: 0.6 }; };
    const gait = walk ? gaitOf(walk.w) : null;
    const side = (w) => (w.len < 0.45 ? heading : null);
    const feet = walk ? stepFeet({ w: walk.w, s: min(walk.s, walk.w.len - 1e-3) }, gait.step, A.hipX + 0.012, gait.duty, side(walk.w)) : null;
    let blend = null;
    if (!walk && !ringMode) for (const w of Jn.walks) { if (w.len < 0.05) continue; const g = gaitOf(w); if (t >= w.b && t < w.b + 0.45) blend = { f: stepFeet({ w, s: w.len - 1e-3 }, g.step, A.hipX + 0.012, g.duty, side(w)), k: 1 - ease((t - w.b) / 0.45) }; else if (!w.jump && t < w.a && t >= w.a - 0.4) blend = { f: stepFeet({ w, s: 0 }, g.step, A.hipX + 0.012, g.duty, side(w)), k: ease((t - (w.a - 0.4)) / 0.4) }; }
    const dfeet = ringMode ? this.ringFeet(n, t, A, root, heading) : null;
    let speed = 0;
    if (dfeet) { const a = this.rootOf(n, t - 0.1), c = this.rootOf(n, t + 0.1); speed = hypot(c.x - a.x, c.z - a.z) / 0.2; }
    const moving = walk ? clamp(min(walk.s, walk.w.len - walk.s) / max(0.12, gait.step)) : dfeet ? clamp((speed - 0.12) / 0.12) : 0;
    const phase = feet ? feet.phase : 0;
    const still = 1 - clamp(moving);
    const free = still * (1 - seat);
    const sings = singing(n, t);
    const style = STYLE[n];
    const beatP = PI * (t - BEAT0 - style.late) / BEAT;
    const spinK = DZ.spinning(n, t) ? 1 : 0;
    const Dn = DZ.DANCE.reduce((m, [a, b, k]) => max(m, k * span(t, a, b, 0.7)), 0) * (kid ? 1 : 0.4);
    const D = Dn * free * (1 - clamp(crouch * 5)) * (kid ? 1 : 0.5);
    const easy = (sings ? 1 : 0.35) * free * (1 - D);
    const turning = !walk && !ringMode && still > 0.95 && seat < 0.5 && !(blend && blend.k > 0.001) ? turnFeet(this.pivots[n], t) : null;
    const ringSway = kid ? DZ.RING_SWAY.reduce((m, [a, b]) => max(m, span(t, a, b, 0.6)), 0) : 0; // joined sway: one per 0.976 s, 8% of height, the whole chain in phase
    const bounce = D * (0.5 + 0.5 * cos(2 * beatP)) ** 1.7 * 0.14 * style.bounce * A.leg;
    const lq = (DZ.LAUGH_SPANS[n] || []).reduce((m, [a, b]) => max(m, span(t - (DZ.DELAY[n](t) * 0.5), a, b, 0.4)), 0);
    const tum = (this.HANDS[n] || []).reduce((m, e) => (e.k === 'tummy' ? max(m, span(t, e.a, e.b, 0.2)) : m), 0); // the tummy giggle shakes the shoulders
    const laugh = clamp(lq + tum * 0.9) * (0.75 + 0.25 * abs(sin(t * 17 + seed)));
    const wiggle = (this.HANDS[n] || []).reduce((m, e) => (e.k === 'wiggle' ? max(m, span(t, e.a, e.b, 0.15)) : m), 0);
    const weight = held(t, seed, 3.4) * free * (1 - D);
    const swayX = D * sin(beatP) * h * 0.075 * style.sway + easy * sin(beatP / 2) * 0.014 + ringSway * sin(2 * PI * (t - BEAT0) / (2 * BEAT)) * h * 0.04;
    const sway = feet ? sin(phase) * 0.018 * moving : weight * 0.022 * h;
    const strike = feet ? (() => { const d = (((phase / PI - 0.2) % 1) + 1) % 1; return d < 0.25 ? sin(PI * d / 0.25) : 0; })() : 0;
    const bob = feet ? (sin(phase) ** 2 - 0.5) * (kid ? 0.028 : 0.018) * ease(moving) - 0.004 - 0.015 * strike * moving : 0;
    const eye = this.lookTarget(A, t - 0.2, GAZE[n], cam).sub(A.holder.position); const off = atan2(sin(atan2(eye.x, eye.z) - heading), cos(atan2(eye.x, eye.z) - heading));
    const lu = DZ.lookUp(n, t);
    let chestYaw = abs(off) < 2.3 ? clamp(off * 0.45, -0.5, 0.5) * (1 - moving * 0.8) * (1 - spinK) : 0;
    if (seat > 0) chestYaw = clamp(chestYaw, -0.426 * seat - 0.5 * (1 - seat), 0.426 * seat + 0.5 * (1 - seat));
    const GB = gestureBody(this, n, t, moving);
    // jumps (feet 0.06-0.10 m off the ground, take-off 0.15 s before the word, landing with a knee dip) and joy hops
    const jumpAt = (DZ.JUMPS[n] || []).reduce((m, [t0, hh]) => { const u = (t - t0) / 0.42; const air = u > 0 && u < 1 ? sin(PI * u) * hh : 0; const dipK = hit(t, t0 - 0.2, 0.2) * 0.02 + hit(t, t0 + 0.42, 0.22) * 0.025; return { up: max(m.up || 0, air), dip: max(m.dip || 0, dipK) }; }, { up: 0, dip: 0 });
    const jump = jumpAt.up * free0(seat); const dip = jumpAt.dip + GB.dip * free;
    const tall = max(0, A.leg * 0.997 - (A.jointY - A.ankle)) * (1 - seat);
    let drop = -tall + crouch + seat * (A.jointY - hipSeat) + bounce + dip + wiggle * 0.012 * abs(sin(2 * PI * 3 * t));
    const planted = feet || dfeet;
    if (planted && seat < 0.5) for (const sd of ['Left', 'Right']) { const f = planted[sd]; const hp = A.local((sd === 'Left' ? 1 : -1) * A.hipX, A.jointY, 0); const d = hypot(f.p.x - hp.x, f.p.z - hp.z); const len = A.leg * 0.997; const need = (A.jointY - A.ankle) - sqrt(max(0.01, len * len - d * d)); drop = max(drop, need + bob); }
    const ahead = (dt) => { const d = this.heading(n, t + dt) - heading; return clamp(atan2(sin(d), cos(d)), -0.6, 0.6) * (1 - seat) * (1 - spinK); };
    const lead = ahead(0.06), leadH = ahead(0.12);
    const bow = down(t, BOW[n] || []);
    const nod = sin(beatP);
    A.shift('Hips', sway + swayX, bob - drop + jump + max(0, sin(t * 2.1 + seed)) * 0.0015 + laugh * 0.008, -crouch * 0.18);
    A.turn('Hips', 0, feet ? -cos(phase) * 0.087 * moving : D * sin(beatP) * 0.08 + chestYaw * 0.18 * (1 - seat) + wiggle * 0.22 * sin(2 * PI * 3 * t), feet ? sin(phase) * 0.045 * moving : -weight * 0.055 - D * nod * 0.1 + (n === 'bea' && !seat ? 0.05 * free : 0) + wiggle * 0.1 * sin(2 * PI * 3 * t + 1));
    const lean = (walk ? 0.045 : 0.01) + crouch * 0.6 + bow - laugh * 0.05 - lu * 0.32;
    A.turn('Spine', lean * 0.4, chestYaw * 0.29 + GB.yaw * 0.5 + (feet ? cos(phase) * 0.087 * moving : 0), held(t, seed + 2, 3.9) * 0.015 + weight * 0.035 - D * nod * 0.07 - easy * sin(beatP / 2) * 0.02);
    A.turn('Spine1', lean * 0.35 + sin(t * 2.2 + seed) * 0.006, chestYaw * 0.29 + GB.yaw * 0.3 + (feet ? cos(phase) * 0.07 * moving : 0), -D * nod * 0.04 + weight * 0.018);
    A.turn('Spine2', lean * 0.25 + sin(t * 2.2 + seed) * 0.008 + laugh * 0.03, chestYaw * 0.24 + GB.yaw * 0.2 + lead, 0);
    for (const [sd, m] of [['Left', 1], ['Right', -1]]) {
      let target; let pitch = 0; let yaw = m * (n === 'teo' ? 0.24 : 0.09);
      if (feet) {
        const f = feet[sd]; target = f.p.clone(); target.y += A.ankle + f.lift * (max(0.028, A.leg * 0.085) + (f.dy || 0) * 1.25);
        target.y = max(target.y, this.sole(A, target.x, target.z, heading) + A.ankle);
        pitch = f.lift > 0 ? lerp(0.35, -0.22, feet.u) * moving : 0;
      } else if (dfeet) {
        const f = dfeet[sd]; target = f.p.clone(); target.y = this.sole(A, target.x, target.z, f.h) + A.ankle + f.lift * A.leg * 0.14 + jump + (f.tip ? 0.03 : 0);
        const d = f.h - heading; yaw += atan2(sin(d), cos(d)); if (f.tip) pitch = 0.5; // tiptoe: heel up
      } else {
        const out = D * max(0, -m * sin(beatP));
        target = A.local(m * (A.hipX + 0.012 * h + out * 0.045), A.ankle, 0);
        if (turning) { const f = turning[sd]; const lat = m * (A.hipX + 0.012 * h + out * 0.045); target.set(root.x + cos(f.h) * lat, 0, root.z - sin(f.h) * lat); const d = f.h - heading; yaw += atan2(sin(d), cos(d)); }
        target.y = this.sole(A, target.x, target.z, heading) + A.ankle + out * 0.04 + min(1, out * 8) * 0.008 + jump + (turning ? turning[sd].lift * A.leg * 0.09 : 0);
        pitch = out * 0.35;
        if (blend && blend.k > 0.001) { const f = blend.f[sd]; const tp = f.p.clone(); tp.y += A.ankle + f.lift * 0.03; target.lerp(tp, blend.k); }
      }
      if (seat > 0.001) { // seated (bench 0.45 or the grass): the shins reach forward, the feet rest flat on the ground; rising, they stay planted
        const kick = Math.acos(clamp((hipSeat - A.ankle) / A.shin, 0, 1)) * seat; const hh = heading; const lat = m * (A.hipX + 0.02 + (S.top < 0.1 ? 0.11 : 0)); const fwd = lerp(0, A.thigh * 0.95 + 0.03 + A.shin * sin(kick), seat);
        const bench = S.top >= 0.1; const fwd2 = bench ? lerp(0, A.thigh * 0.97 + 0.09, seat) : fwd;
        const fx = root.x + cos(hh) * lat + sin(hh) * fwd2, fz = root.z - sin(hh) * lat + cos(hh) * fwd2;
        const y = this.ground(fx, fz) + A.ankle; // seated on the low bench the soles rest on the grass
        pitch *= 1 - seat;
        target.lerp(V(fx, y, fz), ramp(seat, 0, 0.3));
      }
      A.ik(`${sd}UpLeg`, `${sd}Leg`, `${sd}Foot`, target, A.dir(m * (0.1 + seat * 0.15), seat * 0.6, 1));
      A.level(`${sd}Foot`, pitch);
      A.turn(`${sd}Foot`, 0, yaw, 0);
    }
    return { feet, moving, seat, free, sings, D, easy, beatP, weight, lead, leadH, seed, kid, laugh, bounce, phase, GB, lu, spinK, wiggle };
  }

  /** the people near n (for hand room) and, where hands are held, the neighbours whose side a hand must not cross */
  near(n, F) {
    const me = this.actors[n].holder.position; const others = []; const halves = [];
    for (const o of NAMES) {
      if (o === n) continue; const A = this.actors[o]; const d = me.distanceTo(A.holder.position);
      if (d < 1.6) others.push({ n: o, A });
      if (d < 0.8) halves.push({ n: o, A });
    }
    return { others, halves: halves.length ? halves : null };
  }

  // ---------------------------------------------------------------- resting hand habits (they change every ~7-10 s)
  habitPoint(A, n, name, side, m) {
    const hips = A.pos('Hips'); const q = (x, y, z) => hips.clone().add(A.dir(m, 0, 0).multiplyScalar(x)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z));
    const sh = A.pos(`${side}Arm`); const loose = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(A.belly * 0.34 + 0.032 * A.height)).add(V(0, -A.arm * 0.85, 0)).add(A.dir(0, 0, 1).multiplyScalar(A.arm * 0.2));
    switch (name) {
      case 'clasp': { const p = q(0.042, 0.1, A.belly + 0.08); for (let i = 0; i < 8 && p.distanceTo(sh) > A.arm * 0.85; i++) p.y += 0.015; return p; }
      case 'hips': return q(A.belly + 0.1, 0.14, 0.02);
      case 'pocket': return q(A.belly * 0.9, 0.0, A.belly * 0.9 + 0.0); // Pip's star pocket on the pinafore front (<= 0.02 m in)
      case 'strap': return chest(0.075, 0.07, 0.045)(A, side, m); // Teo's dungaree strap
      case 'tummy': return m > 0 ? q(0.05, 0.25, A.belly + 0.03) : loose;
      case 'glasses': return m < 0 ? A.headPoint().add(A.dir(m, 0, 0).multiplyScalar(A.headHalf * 1.42)).add(V(0, -A.headHalf * 0.15, 0)).add(A.dir(0, 0, 1).multiplyScalar(A.headHalf * 0.55)) : loose; // Nico: beside the glasses, >= 0.05 m off the face
      case 'ribbon': return q(A.belly + 0.05, -0.06, A.belly * 0.65); // Ama smooths her tunic
      case 'knee': return A.pos('Hips').add(A.dir(m, 0, 0).multiplyScalar(A.hipX + 0.05)).add(A.dir(0, 0, 1).multiplyScalar(A.thigh * 0.7)).add(V(0, A.thighR + A.handR + 0.02, 0));
      case 'lapHigh': return A.pos('Hips').add(A.dir(m, 0, 0).multiplyScalar(A.hipX + 0.1)).add(A.dir(0, 0, 1).multiplyScalar(A.thigh * 0.55)).add(V(0, 0.2, 0)); // seated adults: hands resting loosely on the thighs, elbows bent
      case 'lap': return A.pos('Hips').add(A.dir(m, 0, 0).multiplyScalar(0.05)).add(A.dir(0, 0, 1).multiplyScalar(A.thigh * 0.5)).add(V(0, A.thighR + A.handR + 0.03, 0));
      case 'heartlap': return m > 0 ? loose : A.pos('Hips').add(A.dir(0, 0, 1).multiplyScalar(A.thigh * 0.5)).add(V(0, A.thighR + A.handR + 0.03, 0));
      case 'stroke': { // Granny's right hand strokes Pepper (0.01-0.03 m above the fur)
        const k = this.pets.kitten.holder.position; return m < 0 ? V(k.x - 0.04 + 0.05 * sin(this.t * 1.7), k.y + 0.2 + 0.07, k.z + 0.05 * cos(this.t * 1.7)) : A.pos('Hips').add(A.dir(m, 0, 0).multiplyScalar(A.hipX + 0.05)).add(A.dir(0, 0, 1).multiplyScalar(A.thigh * 0.7)).add(V(0, A.thighR + A.handR + 0.02, 0));
      }
      default: return loose;
    }
  }

  idlePose(A, n, side, m, t, seed) {
    const list = HABITS[n]; const every = 6.8 + (seed % 5) * 0.7; const x = (t + seed * 1.9) / every; const i = floor(x);
    const pick = (k) => list[(((k + seed) % list.length) + list.length) % list.length];
    const a = this.habitPoint(A, n, pick(i - 1), side, m), b = this.habitPoint(A, n, pick(i), side, m); const w = ease(clamp((x - i) * every / 1.0 - (m < 0 ? 0.12 : 0)));
    const out = a.distanceTo(b) * sin(PI * w) * 0.9 + 0.04 * sin(PI * w);
    return a.lerp(b, w).addScaledVector(A.dir(m, 0, 0), out);
  }

  swayArm(A, kind, side, m, t, p) {
    const sh = A.pos(`${side}Arm`); const q = (x, y, z) => sh.clone().add(A.dir(m, 0, 0).multiplyScalar(x * A.arm)).add(V(0, y * A.arm, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * A.arm));
    if (kind === 'clap') return A.pos('Spine2').add(A.dir(m, 0, 0).multiplyScalar(0.018 + 0.1 * abs(sin(p)))).add(V(0, -0.02, 0)).add(A.dir(0, 0, 1).multiplyScalar(A.belly + 0.11));
    if (kind === 'flap') return q(0.66, -0.34 + 0.22 * sin(2 * p), 0.2);
    if (kind === 'skirt') return q(0.45 + 0.08 * sin(p) * m, -0.72, 0.16);
    return q(0.3 + 0.32 * sin(p) * m, -0.55 + 0.1 * cos(2 * p), 0.45);
  }

  armContext(n, side, m, t) { return { A: this.actors[n], t, m, side }; }

  /** everything one palm has to touch at time t, with how strongly: joined hands, the shy arrival, the ground */
  contacts(n, side, m, t, A) {
    const out = [];
    for (const c of this.pairC[n] || []) if (c.side === side) out.push(c);
    for (const c of this.shyC[n] || []) if (c.side === side) out.push(c);
    for (const e of this.HANDS[n] || []) {
      if (e.k !== 'ground' || t < e.a - 0.4 || t > e.b + 0.8) continue;
      const w = ramp(t, e.a + 0.35, e.a + 0.75) * (1 - ramp(t, e.b - 0.45, e.b)); if (w < 0.002) continue;
      const p = G.ground(A, side, m); p.y = A.holder.position.y + 0.004 + A.handR * 0.6;
      out.push({ p, n: V(0, -1, 0), f: A.dir(0, 0, 1).clone().setY(0).normalize(), curl: 0.05, w, name: 'ground' });
    }
    return out;
  }

  // ---------------------------------------------------------------- then the arms, the head and the face
  arms(n, t, cam, B) {
    const A = this.actors[n]; const h = A.height; const style = STYLE[n];
    const { feet, moving, seat, free, D, beatP, seed, laugh, bounce, phase } = B;
    this.used[n] = {};
    for (const [side, m] of [['Left', 1], ['Right', -1]]) {
      const swing = feet ? -cos(phase + (m > 0 ? 0 : PI) - 0.3) * 0.31 * moving : 0;
      const sh = A.pos(`${side}Arm`);
      const relaxed = sh.clone().add(A.dir(m, 0, 0).multiplyScalar(A.belly * 0.3 + 0.03 * h + D * 0.035)).add(V(0, -A.arm * (0.86 - abs(swing) * 0.1 - max(0, swing) * 0.2), 0))
        .add(A.dir(0, 0, 1).multiplyScalar(A.arm * (0.13 + swing + D * sin(beatP + (m > 0 ? 0 : PI)) * 0.14) + sin(t * 2 * PI / (BEAT * 4) + seed + m) * 0.008));
      const still2 = free * (1 - D); if (still2 > 0.01) relaxed.lerp(this.idlePose(A, n, side, m, t, seed), still2);
      if (seat > 0.01) relaxed.lerp(this.habitPoint(A, n, ADULTS.includes(n) ? 'lapHigh' : 'lap', side, m), seat);
      if (D > 0.01) relaxed.lerp(this.swayArm(A, style.arms, side, m, t, beatP), clamp(D * 1.25));
      const target = V(); const near = this.near(n, 0);
      for (const [d, k] of [[-0.1, 1], [-0.05, 2], [0, 3], [0.05, 2], [0.1, 1]]) {
        const h1 = this.gesture(A, n, side, m, t + d, relaxed, moving);
        clearTarget(A, side, m, h1);
        { const hp = A.pos('Hips'); const rel = h1.clone().sub(hp); const lat = rel.dot(A.dir(m, 0, 0)), fw = rel.dot(A.dir(0, 0, 1)); // a hand never passes through its own torso on the way between poses
          if (h1.y > hp.y - 0.05 && h1.y < sh.y && fw < A.belly * 0.8 && lat < A.belly * 0.9 + 0.06) h1.addScaledVector(A.dir(m, 0, 0), A.belly * 0.9 + 0.06 - lat); }
        if (![h1.x, h1.y, h1.z].every(Number.isFinite)) throw new Error("NaN hand " + n + " " + side + " t" + t + " " + [relaxed.x, relaxed.y, relaxed.z]);
        clearHand(A, side, m, h1, near.others, [], { halves: near.halves, props: [] });
        target.addScaledVector(h1, k / 9);
      }
      const reachTo = target.clone().sub(sh); if (reachTo.length() > A.arm * 0.985) target.copy(sh).addScaledVector(reachTo.normalize(), A.arm * 0.985);
      if (!near.others.some((q) => q.A.headPoint().distanceTo(target) < 0.6)) { const o = V(); for (let i = 0; i < 3; i++) { const d = insideBody(A, target, (A.sleeveR ?? 0.03) + 0.012, o); if (d <= 0) break; target.add(o); const r2 = target.clone().sub(sh); if (r2.length() > A.arm * 0.985) target.copy(sh).addScaledVector(r2.normalize(), A.arm * 0.985); } }
      const rest = target.clone().sub(sh); const ky = rest.y / A.arm, kz = rest.dot(A.dir(0, 0, 1)) / A.arm;
      const high = ease(clamp((ky + 0.35) / 0.85)); const front = clamp((kz - 0.2) * 1.8) * (1 - high * 0.6);
      const pole = A.dir(m * 0.2, -0.15, -1).lerp(A.dir(m, -0.55, -0.25), high).lerp(A.dir(m * 0.75, -0.85, -0.3), front);
      A.turn(`${side}Shoulder`, 0, 0, m * (high * 0.16 + sin(t * 2.2 + seed) * 0.014 + bounce * 0.35 + laugh * 0.06));
      A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, target, pole);
      elbowOut(A, side, m, target, pole, [], near.others);
      sideBySide(A, side, m); palmLevel(A, side, m, high > 0.6 ? V(-m * 0.15, 0, 1) : null);
      let grip = this.handShape(n, side, t);
      const list = this.contacts(n, side, m, t, A);
      if (list.length) {
        const pw = list.filter((x) => x.name === 'partner').reduce((a, x) => max(a, x.w), 0); if (pw > 0) pole.lerp(A.dir(m * 0.15, -1, -0.35).normalize(), pw).normalize();
        let sum = 0; let top = 0; const p = V(), nv = V(), f = V(); let c = 0;
        for (const x of list) { const k = x.w * x.w; sum += k; top = max(top, x.w); p.addScaledVector(x.p, k); nv.addScaledVector(x.n, k); f.addScaledVector(x.f, k); c += x.curl * k; }
        p.multiplyScalar(1 / sum); nv.normalize(); f.normalize(); c /= sum;
        reachPalm(A, side, m, p, nv, f, top, pole);
        elbowOut(A, side, m, A.pos(`${side}Hand`), pole, [], near.others, []);
        handOutOfHeads(A, side, near.others, palmAt, pole);
        grip = lerp(grip, c, top);
        const main = list.reduce((a, b) => (b.w > a.w ? b : a));
        this.used[n][side] = { name: main.name, p, n: nv, w: top, reach: p.distanceTo(A.pos(`${side}Arm`)) / A.arm };
      }
      curl(A, side, m, grip);
    }
  }

  /** an open hand while pointing, offering and waving (the cast has one finger bone: "index extended" falls back to a flat palm); a soft hand otherwise */
  handShape(n, side, t) {
    const s = side[0]; let g = 0.22;
    for (const e of this.HANDS[n]) { if (t < e.a - 0.2 || t > e.b + 0.6) continue; if (e.w !== 'B' && e.w !== s) continue; if (['point', 'offer', 'wave', 'skies', 'roses', 'rainbow'].includes(e.k)) g = 0.05; else if (e.k === 'flower' || e.k === 'wow') g = 0.3; else if (e.k === 'boop') g = 0.12; }
    return g;
  }

  gesture(A, n, side, m, t, relaxed, moving) {
    const target = relaxed.clone();
    for (const e of this.HANDS[n]) {
      const { a, b, k, w: which, p } = e;
      if (which !== 'B' && which !== side[0]) continue;
      const slow = ADULTS.includes(n) ? 0.5 : 0; if (t < a - 0.45 || t > b + 1.4 + slow) continue;
      const delay = DZ.DELAY[n](t) - (n === 'teo' && DZ.TEO_EARLY.some(([x, y]) => t > x - 0.6 && t < y + 0.6) ? 0.25 : 0);
      const tg = t - delay * 0.55 - (which === 'B' && m < 0 ? 0.09 : 0); const w = spring((tg - (a - 0.45)) / (1.4 + slow)) * (1 - ramp(tg, b, b + 1.2 + slow)) * (1 - moving * 0.85) * (k === 'kneeHold' ? 1 : DZ.AMP[n](t));
      if (w <= 0.001) continue;
      const own = seedOf(n, a, m);
      const vary = V((noise(own, 1) - 0.5) * 0.09 + held(t, own, 1.9) * 0.022, (noise(own, 2) - 0.5) * 0.11 + held(t, own + 3, 2.3) * 0.024, (noise(own, 3) - 0.5) * 0.07).multiplyScalar(A.arm);
      const pos = this.gestureTarget(A, n, side, m, tg, clamp((tg - a) / max(0.2, b - a)), e); if (!pos) continue;
      if (!['flower', 'boop', 'point', 'ground', 'tummy', 'heart', 'clap', 'clapSeat', 'kneeTap', 'benchPat'].includes(k)) pos.add(vary); else pos.add(vary.multiplyScalar(0.25));
      const sh = A.pos(`${side}Arm`); const x = target.clone().sub(sh), y = pos.sub(sh); const lx = x.length(), ly = y.length(); x.normalize(); y.normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(x, y).slerp(new THREE.Quaternion(), 1 - w);
      x.applyQuaternion(q).multiplyScalar(lerp(lx, ly, w) * (1 - 0.17 * sin(PI * clamp(w)))); target.copy(sh).add(x).addScaledVector(A.dir(0, 0, 1), sin(PI * clamp(w)) * A.arm * 0.14 * (k === 'ground' || k === 'boop' ? 0.3 : 1));
    }
    return target;
  }

  gestureTarget(A, n, side, m, t, u, e) {
    const p = e.p || {};
    switch (e.k) {
      case 'point': { const sh = A.pos(`${side}Arm`); const to = p.at === 'cam' ? this.cam : this.point(p.at, t, this.cam); return sh.clone().add(to.clone().sub(sh).normalize().multiplyScalar(A.arm * 0.86)); }
      case 'offer': { const sh = A.pos(`${side}Arm`); const O = this.actors[p.to]; const to = O.pos('Spine2'); return sh.clone().add(to.clone().sub(sh).normalize().multiplyScalar(A.arm * 0.8)).add(V(0, -A.arm * 0.12, 0)); }
      case 'crouchShow': { const sh = A.pos(`${side}Arm`); const O = this.actors[p.at]; return sh.clone().add(O.pos('Spine2').sub(sh).normalize().multiplyScalar(A.arm * 0.8)); }
      case 'kneeTap': case 'clapSeat': case 'benchPat': case 'clap': case 'wave': case 'rainbow': return G[e.k](A, side, m, t, u, p);
      default: return (G[e.k] || G.down)(A, side, m, t, u, p);
    }
  }

  headAndFace(n, t, cam, B) {
    const A = this.actors[n]; const { seed, sings, D, easy, beatP, weight, lead, leadH, kid, laugh, feet, moving, phase, GB, lu } = B;
    const look = this.lookTarget(A, t, GAZE[n], cam);
    { const hp = A.headPoint(); const d = look.clone().sub(hp); const hz = hypot(d.x, d.z); const most = Math.tan(20 * D2R) * hz;
      A.gaze(-d.y > most && hz > 0.05 ? hp.clone().add(V(d.x, -most, d.z)) : look, 0.75); }
    const nod = sin(beatP);
    const bea = n === 'bea' ? hit(t, 32.1, 0.3) * 0.16 + hit(t, 32.4, 0.3) * 0.16 : 0; // Bea nods twice by 32.6 (T8)
    const hq = A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert());
    const d = look.clone().sub(A.headPoint()).applyQuaternion(hq.invert());
    const front = clamp(d.z / max(0.01, d.length()) * 2);
    const eyeYaw = clamp(atan2(d.x, max(0.05, d.z)), -0.5, 0.5) * front, eyePitch = clamp(-atan2(d.y, hypot(d.x, d.z)), -0.45, 0.45) * front;
    const x = t * 60, k = floor(x); const env = k >= 0 && k < DATA.env60.length - 1 ? lerp(DATA.env60[k], DATA.env60[k + 1], x - k) : 0;
    const face = faceAt(n, t, { turns: this.turnList(n), seed, has: A.morphKeys, sings, voice: sings ? clamp(env) : 0, mouth: sings ? this.mouth(t) : null, eyeYaw, eyePitch, gape: 0, laugh: clamp(laugh) });
    A.face(face.w);
    A.turn('Head', D * cos(2 * beatP) * 0.04 + held(t, seed + 3, 2.9) * 0.025 + face.headPitch - lu * 0.25 + bea, held(t, seed + 7, 2.3) * 0.04,
      held(t, seed + 11, 3.1) * (kid ? 0.09 : 0.05) - weight * 0.05 + D * nod * 0.18 + easy * sin(beatP / 2) * 0.05 + face.headRoll);
    A.turn('Neck', 0, (leadH - lead) * 0.5 - (feet ? cos(phase) * 0.07 * moving : 0), 0); A.turn('Head', 0, (leadH - lead) * 0.5, GB.roll);
  }

  // ---------------------------------------------------------------- pets
  /** the children carry one rose each in the moments of the flower lines (a stem in the right hand, bloom up) */
  holdRoses(t) {
    const E = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
    const TAKE = { pip: [20.6, 21.4], ama: [20.8, 21.6], teo: [21.0, 21.8] }; const TOSS = { pip: [39.0, 39.9], ama: [39.2, 40.1], teo: [39.4, 40.3] };
    const SLOT = { pip: [0.07, 0], ama: [-0.035, 0.06], teo: [-0.035, -0.06], nico: [0.0, 0.0] };
    for (const [n, g] of Object.entries(this.roses || {})) {
      const slot = V(-0.60 + SLOT[n][0], 0.17, -0.70 + SLOT[n][1]); // the bloom sits above the basket rim, the stem inside
      let hand = null; const A = this.actors[n]; const side = n === 'nico' ? 'Left' : 'Right';
      const handPos = () => { const w = new THREE.Vector3(), e = new THREE.Vector3(); A.b[side + 'Hand'].getWorldPosition(w); A.b[side + 'ForeArm'].getWorldPosition(e); const f = w.clone().sub(e); f.y = 0; if (f.lengthSq() < 1e-6) f.set(0, 0, 1); f.normalize(); const d = V(0, 1, 0).addScaledVector(f, 0.45).normalize(); return { p: w.clone().addScaledVector(d, 0.05).add(V(0, 0.015, 0)), d }; };
      let k = 0; const up = V(0, 1, 0);
      if (n === 'nico') { g.visible = true; g.position.set(slot.x, 0.04, slot.z); g.quaternion.identity(); g.scale.setScalar(1); continue; }
      const [t0, t1] = TAKE[n], [r0, r1] = TOSS[n];
      const inBasket = t < t0 || t > r1;
      if (inBasket) { g.visible = true; g.position.set(slot.x, 0.04, slot.z); g.quaternion.identity(); g.scale.setScalar(1); continue; }
      const h = handPos(); g.visible = true; g.scale.setScalar(1);
      const basketP = V(slot.x, 0.04, slot.z);
      if (t < t1) { const u = E((t - t0) / (t1 - t0)); g.position.copy(basketP).lerp(h.p, u); g.position.y += Math.sin(Math.PI * u) * 0.18; g.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(up, V(0, 1, 0).lerp(h.d, u).normalize())); }
      else if (t < r0) { g.position.copy(h.p); g.quaternion.setFromUnitVectors(up, h.d); }
      else { const u = E((t - r0) / (r1 - r0)); g.position.copy(h.p).lerp(basketP, u); g.position.y += Math.sin(Math.PI * u) * 0.45; g.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(up, V(0, 1, 0).lerp(h.d, 1 - u).normalize())); }
    }
  }

  /** Biscuit's path frame at distance s along walk w: the root, found by inverting the (eased) journey, and its heading */
  pupFrame(w, s) {
    const c = (this._pupFr ||= new Map()); const key = `${w.a}|${Math.round(s * 4000)}`; const hit0 = c.get(key); if (hit0) return hit0;
    let tt;
    if (s <= 0) tt = w.a; else if (s >= w.len) tt = w.b;
    else { let lo = w.a, hi = w.b; for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; const ws = this.J.pup.at(m).walk; if ((ws ? ws.s : w.len) < s) lo = m; else hi = m; } tt = hi; }
    const p = this.J.pup.at(tt).p; const f = { x: p.x, z: p.z, h: sample(this.turns.pup, tt) }; c.set(key, f); return f;
  }

  /** the footfall plan of one walk: a diagonal trot (FrontL+RearR, then FrontR+RearL), every foot plants once and stays put in the world
   *  until the body has passed over it; the first and last steps are short so the dog starts and stops standing square */
  pupPlan(w) {
    const m = (this._pupPlan ||= new Map()); const old = m.get(w.a); if (old) return old;
    const len = w.len, n = max(2, Math.round(len / 0.24 + 0.25)), Ce = len / (n - 0.25), h = 0.29 * Ce;
    const mk = (P, lifts0) => { const st = P.map((p, i) => ({ P: p, end: i === 0 ? (lifts0 ? 0 : h) : p + h, land: i === 0 ? -1 : p - h })); const L = st.at(-1); L.end = 1e9; L.land = max(min(len - 0.05, L.P - h), st.at(-2).end + 0.04); return st; };
    const Aa = [0], Bb = [0]; for (let j = 0; j <= n - 2; j++) Aa.push((j + 0.5) * Ce); for (let j = 1; j <= n - 1; j++) Bb.push(j * Ce);
    Aa.push(len); Bb.push(len);
    const plan = { Ce, h, legs: { FrontL: mk(Aa, true), RearR: mk(Aa, true), FrontR: mk(Bb, false), RearL: mk(Bb, false) } };
    m.set(w.a, plan); return plan;
  }

  /** Biscuit the puppy: diagonal trot with planted paws, body wave, head low and sniffing, up-carried lagging tail, bouncing ears, a real sit */
  posePup(t, cam) {
    const A = this.pets.pup; const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
    const state = this.J.pup.at(t); let wk = state.walk && state.walk.w.len > 0.1 ? state.walk : null;
    if (!wk) { const lw = this.J.pup.walks.find((x) => x.len > 0.1 && t >= x.b && t < x.b + 0.5); if (lw) wk = { w: lw, s: lw.len }; }
    const root = state.p.clone(); const heading = sample(this.turns.pup, t); const g0 = root.y;
    // the sit windows end early enough to stand up fully before a walk (smooth, no pop)
    const sit = down(t, BISCUIT.sit.map(([a, b]) => { const nw = this.J.pup.walks.find((x) => x.a > a); return [a, nw ? min(b, nw.a - 0.55) : b, 1, 0.5]; }));
    const hop = BISCUIT.hops.reduce((m, c) => max(m, hit(t, c, 0.3)), 0);
    let plan = null, phi = 0, kb = 0;
    if (wk) { plan = this.pupPlan(wk.w); phi = wk.s / plan.Ce; kb = sm(min(wk.s, wk.w.len - wk.s) / 0.2); }
    const c2 = 2 * PI * phi, c4 = 4 * PI * phi;
    root.y += hop * 0.04 - 0.03 * kb + cos(c4) * 0.005 * kb;
    A.reset(); A.holder.position.copy(root);
    A.holder.rotation.set(-sit * 0.46 + sin(c4 + 0.7) * 0.014 * kb + 0.015 * kb, heading, sin(c2) * 0.03 * kb, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    // sitting: the shoulders stay at standing-leg height while the pitch drops the haunches onto the ground
    if (sit > 0.001) { const want = g0 + 0.154 + (0.152 - 0.154) * sit; A.holder.position.y += want - A.pos('FrontLegL').y; A.holder.updateMatrixWorld(true); }
    // spine: pelvis and shoulders counter-rotate, a gentle wave runs along the back, breathing at rest
    A.turn('Hips', sin(c4 + 1.4) * 0.025 * kb, sin(c2) * 0.055 * kb, 0);
    A.turn('Spine', sin(c4) * 0.02 * kb + sin(t * 2.6) * 0.008, -sin(c2) * 0.05 * kb, 0);
    A.turn('Chest', sin(c4 - 0.5) * 0.015 * kb, -sin(c2) * 0.05 * kb, -sin(c2 + 1.0) * 0.03 * kb);
    // neck and head: carried low, slow look-around, sniffing in short bursts, a small bob with each step pair
    const sniff = max(0, held(t, 7, 2.2) - 0.1) * 1.3;
    A.turn('Neck', sit * 0.3 + sin(t * 2.2) * 0.02 + 0.13 * kb + sin(c4 - 0.4) * 0.03 * kb + sin(t * 11) * 0.03 * sniff * kb, held(t, 5, 1.7) * 0.3 * kb, 0);
    const pt = (n) => this.actors[n].headPoint(); const prim = t < 40 ? 'pip' : t < 110 ? 'nico' : 'granny'; const sec = prim === 'nico' ? 'pip' : 'nico';
    const tgt = pt(prim).lerp(pt(sec), 0.9 * sm((held(t, 6, 4.5) - 0.15) * 3));
    A.look(tgt, 0.8 * (1 - kb));
    A.turn('Head', 0.05 * kb + sin(t * 11 + 1) * 0.05 * sniff * kb + sin(c4 - 0.9) * 0.02 * kb, held(t, 4, 2.6) * 0.12 + held(t, 5, 1.7) * 0.15 * kb, held(t, 9, 3.4) * 0.14);
    // ears bounce a little behind the step, the flicks stay
    const flick = bumps(t, [7.3, 19.6, 48.2, 66.4, 92.5, 99.3, 122.8], 0.25); const eb = sin(c4 - 1.3) * 0.16 * kb + hop * 0.2;
    A.turn('EarL', eb, 0, flick * 0.35 + sin(c2 + 0.5) * 0.06 * kb); A.turn('EarR', eb * 0.9, 0, -flick * 0.2 - sin(c2 + 0.5) * 0.06 * kb);
    // tail: carried up when walking, the wag runs down it with a lag (fixed beat, the strength changes)
    const wag = 0.35 + 0.6 * BISCUIT.wag.reduce((m, [a, b]) => max(m, span(t, a, b, 0.6)), 0); const wg = min(1.1, wag + 0.25 * kb);
    A.turn('Tail1', 0.55 * kb + 0.05 * hop, sin(t * 9) * 0.26 * wg, 0); A.turn('Tail2', 0.3 * kb, sin(t * 9 - 0.9) * 0.34 * wg, 0);
    // legs
    const g = (x, z) => this.ground(x, z); const hc = cos(heading), hs = sin(heading);
    const fwd = V(hs, 0, hc);
    if (plan) {
      const w = wk.w, s = wk.s; const cs = cos, sn = sin;
      const world = (paw, P) => { const f = this.pupFrame(w, P); const r = A.restPos[paw]; const x = f.x + r.x * cs(f.h) + r.z * sn(f.h), z = f.z - r.x * sn(f.h) + r.z * cs(f.h); return V(x, g(x, z) + r.y, z); };
      for (const leg of ['FrontL', 'RearR', 'FrontR', 'RearL']) {
        const sd = leg.slice(-1), front = leg.startsWith('Front'); const st = plan.legs[leg];
        const [up, lwr, paw] = front ? [`FrontLeg${sd}`, `FrontLwr${sd}`, `FrontPaw${sd}`] : [`RearUpr${sd}`, `RearLwr${sd}`, `RearPaw${sd}`];
        let tp, lift = 0, q = 0, swing = false;
        for (let i = 0; i < st.length; i++) {
          const c = st[i];
          if (s < c.land) { const a = st[i - 1]; q = clamp((s - a.end) / (c.land - a.end)); const p0 = world(paw, a.P), p1 = world(paw, c.P); const e = q * q * (3 - 2 * q); tp = p0.lerp(p1, e); lift = sin(PI * Math.pow(q, 0.85)) * 0.05; swing = true; break; }
          if (s < c.end) { tp = world(paw, c.P); break; }
        }
        tp.y += lift;
        A.ik(up, lwr, paw, tp, front ? A.dir(0, 0.25, 1) : A.dir(0, 0.25, -1));
        A.level(paw, swing ? 0.45 * sin(PI * q) : 0);
      }
    } else {
      // standing or sitting: all four paws stay planted in the world; when the body turns they shuffle in short quick steps (on a 0.2 s grid that ends exactly where the next walk starts)
      const WK = this.J.pup.walks.filter((x) => x.len > 0.1); const prevW = [...WK].reverse().find((x) => x.b + 0.5 <= t); const nextW = WK.find((x) => x.a > t);
      const t0a = prevW ? prevW.b + 0.5 : 0; const dq = nextW ? (nextW.a - t0a) / max(1, Math.round((nextW.a - t0a) / 0.2)) : 0.2;
      const tq = t0a + max(0, floor((t - t0a) / dq)) * dq;
      const edge = (x) => sample(this.turns.pup, x <= t0a + 1e-6 && prevW ? prevW.b : x);
      const H0 = edge(tq), H1 = edge(tq + dq); const e = sm(((t - tq) / dq - 0.5) / 0.5);
      const shuf = (T, Hp) => { const dx = T.x - root.x, dz = T.z - root.z; const lx = dx * hc - dz * hs, lz = dx * hs + dz * hc; return [root.x + lx * cos(Hp) + lz * sin(Hp), root.z - lx * sin(Hp) + lz * cos(Hp)]; };
      const place = (up, lwr, paw, T, pole) => { const [x0, z0] = shuf(T, H0), [x1, z1] = shuf(T, H1); const lift = sin(PI * e) * min(0.03, hypot(x1 - x0, z1 - z0) * 0.8); A.ik(up, lwr, paw, V(lerp(x0, x1, e), T.y + lift, lerp(z0, z1, e)), pole); };
      for (const sd of ['L', 'R']) {
        const sx = sd === 'L' ? 1 : -1;
        const sh = A.pos(`FrontLeg${sd}`); const fp = V(sh.x, g(sh.x, sh.z) + A.restPos[`FrontPaw${sd}`].y + hop * 0.07, sh.z).addScaledVector(fwd, hop * 0.04);
        const hp = A.pos(`RearUpr${sd}`); const rp = V(hp.x, g(hp.x, hp.z) + A.restPos[`RearPaw${sd}`].y, hp.z).addScaledVector(fwd, 0.07).addScaledVector(V(hc, 0, -hs), sx * 0.012);
        place(`FrontLeg${sd}`, `FrontLwr${sd}`, `FrontPaw${sd}`, A.pos(`FrontPaw${sd}`).lerp(fp, max(sit, hop)), A.dir(0, 0.25, 1));
        place(`RearUpr${sd}`, `RearLwr${sd}`, `RearPaw${sd}`, A.pos(`RearPaw${sd}`).lerp(rp, sit), A.dir(sx * 0.4, 1, 0.3));
      }
    }
    const shut = blinks(t, 17);
    A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, mouthSmileLeft: 0.6, mouthSmileRight: 0.6, cheekSquintLeft: 0.2, cheekSquintRight: 0.2, jawOpen: wag > 0.7 ? 0.2 : 0 });
  }

  posePet(name, t, cam) {
    if (name === 'pup') return this.posePup(t, cam);
    const A = this.pets[name]; const H = name === 'pup' ? 0.46 : 0.34;
    let root, heading, walk = null;
    if (name === 'pup') { const state = this.J.pup.at(t); walk = state.walk && state.walk.w.len > 0.1 ? state.walk : null; root = state.p.clone(); heading = sample(this.turns.pup, t); }
    else { root = V(BENCH.pepper[0], BENCH.top - 0.06, BENCH.pepper[1]); heading = BENCH.h * D2R; }
    const k = walk ? clamp(min(walk.s, walk.w.len - walk.s) / 0.12) : 0;
    const awake = name === 'kitten' ? pepperAwake(t) : 1;
    const settled = name === 'pup' ? !walk && !this.J.pup.walks.some((w) => t > w.a - 0.6 && t < w.b + 0.3) : true;
    const sit = name === 'kitten' ? 1 : settled ? down(t, BISCUIT.sit.map(([a, b]) => [a, b, 1, 0.5])) : 0;
    const hop = name === 'pup' ? BISCUIT.hops.reduce((m, c) => max(m, hit(t, c, 0.3)), 0) : 0;
    const u = walk ? walk.s / (H * 0.8) : 0;
    root.y += sit * H * 0.03 + (walk ? sin(PI * u * 2) ** 2 * H * 0.012 * k : 0) + hop * 0.04;
    A.reset(); A.holder.position.copy(root); A.holder.rotation.set(-sit * 0.42 + (walk ? sin(2 * PI * u) * 0.035 * k : 0), heading, walk ? sin(PI * u) * 0.06 * k : 0, 'YXZ'); A.holder.updateMatrixWorld(true); A.hq = A.holder.getWorldQuaternion(new THREE.Quaternion());
    for (const s of ['L', 'R']) { A.turn(`FrontLeg${s}`, sit * 0.42 - hop * 0.5); A.turn(`RearUpr${s}`, -sit * 0.85); A.turn(`RearLwr${s}`, sit * 1.35); A.turn(`RearPaw${s}`, -sit * 0.1); }
    const curled = name === 'kitten' ? 1 - awake : 0;
    A.turn('Neck', sit * 0.3 + sin(t * 2.2) * 0.02 + curled * 0.85 + (walk ? sin(2 * PI * u) * 0.09 * k + 0.1 * k : 0));
    if (name === 'kitten') { if (awake > 0.05) { const lk = PEPPER.look.filter(([a]) => t >= a).at(-1)?.[1]; const tgt = lk ? (/^BF/.test(lk) ? this.bf(lk, t) : this.actors[lk].headPoint()) : null; A.look(tgt, 0.8 * awake); } else A.look(null, 0.8); }
    else A.look(walk ? null : this.actors[t < 40 ? 'pip' : t < 110 ? 'nico' : 'granny'].headPoint(), 0.8);
    A.turn('Head', 0, held(t, name === 'pup' ? 4 : 11, 2.6) * 0.12, held(t, name === 'pup' ? 9 : 13, 3.4) * 0.14);
    const flick = bumps(t + (name === 'pup' ? 0 : 1.3), [7.3, 19.6, 48.2, 66.4, 92.5, 99.3, 122.8], 0.25); A.turn('EarL', 0, 0, flick * 0.35); A.turn('EarR', 0, 0, -flick * 0.2);
    const wag = name === 'kitten' ? 0.15 + 0.4 * awake : 0.35 + 0.6 * BISCUIT.wag.reduce((m, [a, b]) => max(m, span(t, a, b, 0.6)), 0);
    for (let i = 1; i <= 3; i++) A.turn(`Tail${i}`, 0, sin(t * (name === 'kitten' ? 1.7 : 4 + wag * 6) - i * 0.7) * 0.3 * (name === 'kitten' ? 0.7 : wag));
    if (walk) {
      A.holder.updateMatrixWorld(true); const Cc = H * 0.8;
      for (const [leg, ph] of [['FrontL', 0], ['RearR', 0], ['FrontR', 0.5], ['RearL', 0.5]]) {
        const s = leg.slice(-1); const front = leg.startsWith('Front');
        const [up, lwr, paw] = front ? [`FrontLeg${s}`, `FrontLwr${s}`, `FrontPaw${s}`] : [`RearUpr${s}`, `RearLwr${s}`, `RearPaw${s}`];
        const rest = A.restPos[paw].clone(); const x = (((walk.s / Cc + ph) % 1) + 1) % 1; const beta = 0.58; let z; let lift = 0;
        if (x < beta) z = Cc * beta * 0.5 * (1 - 2 * x / beta); else { const q = (x - beta) / (1 - beta); z = -Cc * beta * 0.5 + Cc * beta * ease(q); lift = sin(PI * q) * H * 0.09; }
        rest.z += z * k; const w = A.holder.localToWorld(rest); w.y = this.ground(w.x, w.z) + A.restPos[paw].y + lift * k;
        A.ik(up, lwr, paw, A.pos(paw).lerp(w, k), A.dir(0, 0, 1));
      }
    }
    const shut = max(blinks(t, name === 'pup' ? 17 : 23), curled * 0.95);
    A.face({ eyeBlinkLeft: shut, eyeBlinkRight: shut, mouthSmileLeft: 0.6, mouthSmileRight: 0.6, cheekSquintLeft: 0.2, cheekSquintRight: 0.2, jawOpen: wag > 0.7 && name === 'pup' ? 0.2 : 0 });
  }

  pose(t, camera) {
    const cam = camera.position.clone(); this.cam = cam;
    this.set.update(t);
    const BF = this.set.butterflies; if (BF) { BF.update?.(t); BF.setView?.(cam, this.set.SUN); }
    this.posePet('pup', t, cam); this.posePet('kitten', t, cam);
    for (const n of NAMES) { const A = this.actors[n]; A.holder.position.copy(this.rootOf(n, t)); A.holder.rotation.set(0, this.heading(n, t), 0); }
    this.group.updateMatrixWorld(true);
    this.used = {}; this.t = t;
    const B = {};
    for (const n of NAMES) B[n] = this.body(n, t, cam);
    this.group.updateMatrixWorld(true);
    roomForHeads(NAMES, this.actors, [], []);
    this.group.updateMatrixWorld(true);
    for (const n of NAMES) this.headAndFace(n, t, cam, B[n]);
    this.group.updateMatrixWorld(true);
    // the shared hold points are solved from the posed bodies and heads (both palms go to one point per joined pair)
    const act = (n) => this.actors[n];
    this.pairC = pairContacts(act, t); this.shyC = shyContacts(act, t);
    for (const n of NAMES) this.arms(n, t, cam, B[n]);
    this.group.updateMatrixWorld(true);
    this.holdRoses(t);
    // the butterfly nose landing follows the head bone: the set pose is refreshed once the head is final
    if (BF && t > 97 && t < 102) BF.update?.(t);
  }
}
const free0 = (seat) => 1 - clamp(seat * 4);
const ROSE_WINDOWS = [[7.2, 12.6], [25.0, 31.5], [62.5, 69.5]]; // the flower-line moments: the roses in the children's hands
/** an arm gesture moves the whole body: the chest follows the hand 30 %, a knee dip of 2.5 cm as it starts */
function gestureBody(stage, n, t, moving) {
  let yaw = 0, roll = 0, dip = 0;
  for (const { a, b, w: which } of stage.HANDS[n] || []) {
    if (t < a - 0.45 || t > b + 1.4) continue;
    const w = spring((t - (a - 0.45)) / 1.4) * (1 - ramp(t, b, b + 1.2)) * (1 - moving * 0.85); if (w <= 0.001) continue;
    const m = which === 'L' ? 1 : which === 'R' ? -1 : 0;
    yaw += m * 0.3 * 0.6 * w; roll += (m || 0.5) * 0.087 * w; dip = max(dip, 0.025 * hit(t, a - 0.2, 0.5));
  }
  return { yaw: clamp(yaw, -0.25, 0.25), roll: clamp(roll, -0.1, 0.1), dip };
}
const seedOf = (n, a, m) => (n.charCodeAt(0) * 7 + n.length * 13 + floor(a * 10) + (m > 0 ? 0 : 41)) % 997;
/** the pup's tummy was partly bound to its legs: keep leg weights on the legs only */
function firmBelly(A) {
  A.holder.updateMatrixWorld(true);
  const v = V();
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    o.geometry = o.geometry.clone();
    const g = o.geometry, pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const names = o.skeleton.bones.map((b) => b.name); const torso = { front: names.indexOf('Chest'), rear: names.indexOf('Hips') };
    const out = new Float32Array(sw.count * 4);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); o.localToWorld(v);
      for (let k = 0; k < 4; k++) out[i * 4 + k] = sw.getComponent(i, k);
      let moved = 0;
      for (let k = 0; k < 4; k++) {
        const bone = names[si.getComponent(i, k)] || ''; const w = out[i * 4 + k];
        if (!w || !/^(Front|Rear)/.test(bone) || v.y < 0.05) continue;
        const paw = A.restPos[`${bone.startsWith('Front') ? 'FrontPaw' : 'RearPaw'}${bone.slice(-1)}`];
        if (!paw) continue;
        const d = hypot(v.x - paw.x, v.z - max(paw.z, min(paw.z + 0.04, v.z)));
        const keep = clamp(1 - (d - 0.04) / 0.025);
        out[i * 4 + k] = w * keep; moved += w * (1 - keep);
      }
      if (moved <= 0.001) continue;
      const to = v.z > 0 ? torso.front : torso.rear;
      let slot = -1; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === to) slot = k;
      if (slot < 0) for (let k = 0; k < 4; k++) if (out[i * 4 + k] < 0.001) { slot = k; si.setComponent(i, k, to); break; }
      if (slot < 0) { slot = 0; for (let k = 1; k < 4; k++) if (out[i * 4 + k] < out[i * 4 + slot]) slot = k; moved += out[i * 4 + slot]; out[i * 4 + slot] = 0; si.setComponent(i, slot, to); }
      out[i * 4 + slot] += moved;
    }
    g.setAttribute('skinWeight', new THREE.BufferAttribute(out, 4)); si.needsUpdate = true;
  });
}
// the helpers the Lab body (Rose60Lab.js) shares with this stage
export const R60 = { singing, turnFeet, sample, down, span, held, hit, lerpAngle, noise, spring, blinks, bumps, noseTip };
