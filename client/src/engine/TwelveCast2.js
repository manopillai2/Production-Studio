// Episode 51 "The Twelve Days of Christmas": the CAST. Juno, Poppy, Bo, Nana, the eleven pipers, the twelve drummers, the toboggan, the hug, the ride.
// buildCast(ctx) -> { group, update(t, camera), probe(t) }; childPose(name, t) -> { pos, head, handL, handR } (head = the landing spot on the hat for Nana).
// Everything is a pure function of song time t (no state between frames); poses come from TwelveCastChoreo plans (tracks, exact footfalls) and the TwelveCastRig IK.
// PULL AND JOY PASS (ep 51 final, 10 Dec 2026; only stage twelve2 uses this file): while Juno pulls the toboggan (t < T_PARK0) everything is driven by ONE state,
// pullState(t): her walking weight sw (from her track speed) and her stride signal (foot separation along her heading, from the exact foot plan).
//  - rope: 24 candy red/cream segments, radius 0.022, from the sled tow ring (u 1.1, w 0.36) to the centre of Juno's right hand, small sag that tightens on every step, never under the snow;
//  - Juno: forward lean 0.085-0.115 rad, tug of the rope arm on each step, head up, bigger smile and laughs, glances at Bo / Poppy / lens, bounce on the beat, left hand waves on the beat;
//  - sled: centimetre bob / pitch / roll / sway in time with her stride (0.15 s rope delay), applied in sledFrame so riders and rope follow it;
//  - Bo: faces forward turned toward the lens side, cheers / waves in 8-beat bars, big smile, head turns to Juno, Poppy and the camera;
//  - Poppy: skip-hops on every fourth beat, waves to Bo, bigger arm swing, big smile, looks at Bo and Juno.
// Beat = D.PERIOD from TwelveData. Nothing here touches the planner, the paths, the cameras or the finale (rope drop at T_ROPE_DROP, the ride).
import * as THREE from 'three';
import * as D from './TwelveData2.js';
import { Figure2 as Figure, makePose, solveLimb } from './TwelveCast2Rig.js';
import { makeJuno, makePoppy, makeBo, makeNana, makePiper, makeDrummer, PIPER_SPEC, DRUMMER_SPEC, hash } from './TwelveCast2Figures.js';
import * as C from './TwelveCast2Choreo.js';
import { cowPose } from './TwelveAnimals.js';
import { footAt, env, angDiff, lerpAng, smooth, clamp, lerp, ramp, TAU } from './TwelveCastMotion.js';
const { PI, sin, cos, atan2, hypot, sqrt, min, max, abs, floor } = Math;
const gY = D.groundY;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V();
const lens = V(3, 1.6, 40);
const RED = '#e0353a';

// ================================================================================================ the toboggan and the rope
function sledMesh() {
  const g = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: '#d8303c', roughness: 0.55, metalness: 0 }), wood = new THREE.MeshStandardMaterial({ color: '#c78a4a', roughness: 0.7, metalness: 0 }), cream = new THREE.MeshStandardMaterial({ color: '#f3ead2', roughness: 0.7, metalness: 0 });
  const add = (geo, m, p, r = [0, 0, 0], s = [1, 1, 1]) => { const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(0.54, 0.05, 2.0), red, [0, 0.095, -0.05]); // deck
  add(new THREE.BoxGeometry(0.5, 0.012, 1.96), cream, [0, 0.123, -0.05]).scale.set(0.9, 1, 0.97);
  for (const s of [-1, 1]) { add(new THREE.CapsuleGeometry(0.028, 2.0, 6, 10), wood, [s * 0.2, 0.04, -0.05], [PI / 2, 0, 0]); add(new THREE.BoxGeometry(0.04, 0.07, 1.9), red, [s * 0.275, 0.14, -0.05]); } // runners and side rails
  for (const z of [-0.8, -0.2, 0.4, 0.9]) for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8), wood, [s * 0.2, 0.065, z]);
  const curl = new THREE.TorusGeometry(0.24, 0.032, 8, 18, PI * 0.9); add(curl, red, [0, 0.2, 1.0], [0, PI / 2, 0], [1, 1, 1]).rotation.set(0, PI / 2, 0);
  add(new THREE.TorusGeometry(0.03, 0.008, 6, 12), wood, [0, 0.16, 1.18], [0, PI / 2, 0]);
  return g;
}
const ropeMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7, metalness: 0 }); // instanceColor alternates candy red / cream
const ROPE_N = 24, ROPE_R = 0.022;

// ================================================================================================ small helpers shared by all people
const blinkOf = (t, a) => { const per = 3.1 + 2.2 * a.seed, ph = (t + a.seed * 9.7) % per; let b = 0; if (ph < 0.17) b = sin(PI * ph / 0.17); const ph2 = (t + a.seed * 4.1 + 1.3) % (per * 2.3); if (ph2 < 0.15 && a.seed > 0.4) b = max(b, sin(PI * ph2 / 0.15)); return b; };
const sledFr = { x: 0, y: 0, z: 0, psi: 0, pitch: 0, roll: 0 };
const _s = { x: 0, z: 0, psi: 0 };
/** Juno's pulling state at t (pure function of time): sw = walking weight 0..1, sig = foot separation along her heading (m), tug = 1 - (sig/0.24)^2 (1 when the feet pass, 0 at full stride), sp = speed */
const _pjA = { x: 0, z: 0, h: 0 }, _pjB = { x: 0, z: 0, h: 0 }, _pf1 = { x: 0, z: 0, yaw: 0, lift: 0 }, _pf2 = { x: 0, z: 0, yaw: 0, lift: 0 };
function pullState(t, o) {
  if (t >= C.T_PARK0 || t < 0) { o.sw = 0; o.sig = 0; o.tug = 0; o.sp = 0; return o; }
  C.junoRootFn(t + 0.06, _pjA); C.junoRootFn(t - 0.06, _pjB); const sp = hypot(_pjA.x - _pjB.x, _pjA.z - _pjB.z) / 0.12; o.sp = sp; o.sw = smooth((sp - 0.12) / 0.3);
  if (o.sw <= 0) { o.sig = 0; o.tug = 0; return o; }
  C.junoRootFn(t, _pjA); footAt(C.PLANS.Juno, 0, t, _pf1); footAt(C.PLANS.Juno, 1, t, _pf2); o.sig = (_pf1.x - _pf2.x) * sin(_pjA.h) + (_pf1.z - _pf2.z) * cos(_pjA.h);
  const q = clamp(o.sig / 0.24, -1, 1); o.tug = 1 - q * q; return o;
}
const _psS = { sw: 0, sig: 0, tug: 0, sp: 0 }, _psH = { sw: 0, sig: 0, tug: 0, sp: 0 };
/** the toboggan frame at time t: centre (x,y,z) of the deck, heading psi, pitch (nose up positive) */
export function sledFrame(t, out) {
  if (t >= D.RIDE_T0) rideSmooth(t, out); else { C.sledAt(t, _s); out.x = _s.x; out.z = _s.z; out.psi = _s.psi; }
  const yF = gY(out.x + sin(out.psi) * C.SLED.half, out.z + cos(out.psi) * C.SLED.half), yR = gY(out.x - sin(out.psi) * C.SLED.half, out.z - cos(out.psi) * C.SLED.half);
  out.y = (yF + yR) / 2 + (t >= D.RIDE_T0 ? 0.0 : 0.0); out.pitch = Math.atan2(yF - yR, 2 * C.SLED.half); out.roll = 0;
  if (t < C.T_PARK0) { // the pull: the sled bobs, pitches, rolls and sways a few centimetres in time with Juno's steps (the rope delays it by 0.15 s); the base lift keeps the runners above the snow
    pullState(t - 0.15, _psS); const k = _psS.sw;
    if (k > 0) { const w1 = clamp(_psS.sig / 0.24, -1, 1), lat = 0.012 * k * w1; out.y += k * (0.012 + 0.013 * _psS.tug); out.pitch += k * 0.009 * (2 * _psS.tug - 1); out.roll = k * 0.018 * w1; out.x += cos(out.psi) * lat; out.z -= sin(out.psi) * lat; }
  }
  return out;
}
/** rideAt(t) is a polyline with heading steps at its corners: the sled follows a lightly smoothed copy (+-0.35 s box) and heads along its own travel direction */
const _rs = [0, 0, 0, 0, 0];
function ridePos(t, o) { let x = 0, z = 0; const N = 7; for (let i = 0; i < N; i++) { const r = D.rideAt(t + (i / (N - 1) - 1) * 0.7); x += r.p[0]; z += r.p[2]; } o.x = x / N; o.z = z / N; return o; }
const _ra = { x: 0, z: 0 }, _rb = { x: 0, z: 0 };
const H_START = D.rideAt(D.RIDE_T0 + 0.01).h, H_END = D.rideAt(D.RIDE_T1 - 0.01).h;
function rideSmooth(t, out) {
  ridePos(t, _ra); out.x = _ra.x; out.z = _ra.z; ridePos(t - 0.4, _ra); ridePos(t + 0.1, _rb); const dx = _rb.x - _ra.x, dz = _rb.z - _ra.z; const sp = hypot(dx, dz) / 0.5;
  const ref = t < (D.RIDE_T0 + D.RIDE_T1) / 2 ? H_START : H_END; out.psi = lerpAng(ref, atan2(dx, dz), smooth(sp / 0.5));
}
/** a point of the sled frame (u forward along the sled, v to its left, w up) in the world */
export function sledPoint(fr, u, v, w, out) { const cp = cos(fr.pitch), sp = sin(fr.pitch); out.x = fr.x + sin(fr.psi) * u * cp + cos(fr.psi) * v; out.z = fr.z + cos(fr.psi) * u * cp - sin(fr.psi) * v; out.y = fr.y + u * sp + w * cp; return out; }
const sledUV = (fr, x, z, out) => { const dx = x - fr.x, dz = z - fr.z; out.u = dx * sin(fr.psi) + dz * cos(fr.psi); out.v = dx * cos(fr.psi) - dz * sin(fr.psi); return out; };
const _uv = { u: 0, v: 0 };
/** how much of the sled deck is under (x,z): 0 outside, 1 inside (feet step up onto the deck over the rail) */
const deckAt = (fr, x, z) => { sledUV(fr, x, z, _uv); const wv = smooth((0.34 - abs(_uv.v)) / 0.1), wu = smooth((1.22 - abs(_uv.u)) / 0.1); return C.SLED.deck * 0.9 * wv * wu; };

// ================================================================================================ the actor: a person with a track, a foot plan, arm clips and gaze
function makeActor(name, fig, o) {
  const a = { gaps: [0, 0], name, fig, P: fig.P, p: makePose(), clips: [[], []], looks: [], seed: hash(name.length, name.charCodeAt(0), name.charCodeAt(name.length - 1)), rootFn: o.rootFn, plan: o.plan, kind: o.kind, id: o.id, group: o.group, visibleFrom: o.visibleFrom ?? -1, hxFoot: o.hxFoot ?? fig.P.hx * 1.1, R: { x: 0, z: 0, h: 0 }, speed: 0, feetW: [V(), V()], handBase: [V(), V()], tmp: V(), mode: 'walk', smile0: o.smile0 ?? 0.62, dyn: {} };
  a.addClip = (side, t0, t1, fi, fo, fn) => { const c = { t0, t1, fi, fo, fn, palm: null }; a.lastClip = c; if (side === 2) { a.clips[0].push(c); a.clips[1].push(c); } else a.clips[side].push(c); return a; };
  a.look = (t0, t1, fn, fi = 0.7, fo = 0.7) => { a.looks.push({ t0, t1, fi, fo, fn }); return a; };
  return a;
}
const Lc = (a, s, ox, oy, oz, out) => out.set((s === 0 ? 1 : -1) * (a.P.sx + ox * a.P.AL), a.P.shY + oy * a.P.AL, oz * a.P.AL);
const w2t = (a, x, y, z, out) => { out.set(x, y, z); return a.fig.toTorso(out, out); };
/** the hanging resting hand, with the arm swing of the walk (opposite foot) */
function restHand(a, s, t, out) {
  const swing = clamp(-a.dyn.fwd[s] / a.P.AL * 0.55, -0.3, 0.3); const br = sin(TAU * t / 3.3 + s) * 0.012;
  Lc(a, s, 0.2 + br, -0.9, (swing > 0 ? swing * 0.9 : swing * 0.1) + 0.095, out); out.y += abs(swing) * 0.05 * a.P.AL; return out;
}
const tc = V(), tcd = V();
function fitHip(a, p) {
  const P = a.P, yaw = p.yaw + p.pYaw; let best = p.y + P.hipY; const Lm = 0.985 * (P.L1 + P.L2);
  for (let i = 0; i < 2; i++) { const f = p.foot[i], sg = i === 0 ? 1 : -1; const jx = p.x + sg * P.hx * cos(yaw), jz = p.z - sg * P.hx * sin(yaw); const d = hypot(f.x - jx, f.z - jz); const need = f.y + P.ankle + sqrt(max(0.0009, Lm * Lm - d * d)); if (need < best) best = need; }
  p.hipDy = best - (p.y + P.hipY);
}

// ================================================================================================ gaze: the head follows blended looks; the baseline is the lens
const gz = V(), gh = V();
const gAng = { rel: 0, pit: 0 };
function gazeAngles(p, hx, hy, hz, tx, ty, tz, out) { const dx = tx - hx, dz = tz - hz, dy = ty - hy; const dist = max(0.3, hypot(dx, dz)); let rel = angDiff(atan2(dx, dz), p.yaw + p.pYaw); const ar = abs(rel); rel *= smooth((2.6 - ar) / 1.6); out.rel = rel; out.pit = -atan2(dy, dist); return out; }
// Gaze window filter (stateless): the wanted head WORLD yaw / pitch is sampled over +-2 s, then passed through the average of the upper and lower Lipschitz envelopes
// (min_s g(s)+L|t-s| and max_s g(s)-L|t-s|), which is L-Lipschitz by construction and equals g where g is slower than L. Fades of every look are >= 1.5 s as well.
const GZ_L_YAW = 0.8, GZ_L_PIT = 0.75, GZ_W = 3.6, GZ_DT = 0.2; const gzs = { yaw: new Float64Array(45), pit: new Float64Array(45), k: new Float64Array(45) };
const _rs2 = { x: 0, z: 0, h: 0 };
function rawGaze(a, s, yawS, x, z, hy, out) {
  gAng.rel = 0; gAng.pit = 0; const P = a.P; const kidFace = a.name === 'Poppy' || a.name === 'Juno' || a.name === 'Bo'; const fake = { yaw: yawS, pYaw: 0 };
  gazeAngles(fake, x, hy, z, lens.x, lens.y, lens.z, gAng); let rel = gAng.rel, pit = gAng.pit;
  for (const L of a.looks) { const fi = max(L.fi, 1.5), fo = max(L.fo, 1.5); if (s < L.t0 - fi || s > L.t1 + fo) continue; let w = env(s, L.t0, L.t1, fi, fo); if (w <= 0) continue; if (kidFace) w *= 1 - 0.85 * C.faceW(s); L.fn(s, gh); gazeAngles(fake, x, hy, z, gh.x, gh.y, gh.z, gAng); rel += (gAng.rel - rel) * w; pit += (gAng.pit - pit) * w; }
  if (a.name === 'Poppy') { const tw = env(s, C.TWIRL[0], C.TWIRL[1], 1.6, 1.6); if (tw > 0) { rel *= 1 - tw; pit *= 1 - 0.7 * tw; } } // spinning: the head turns with the body instead of fighting the 2 pi of yaw
  out.rel = rel; out.pit = pit; return out;
}
const _rg = { rel: 0, pit: 0 };
function applyGaze(a, t, p, hip) {
  const P = a.P; const hy = hip + (P.headC - P.hipY) * 0.97; const bodyYaw = p.yaw + p.pYaw; const walkLike = !!(a.rootFn) && (a.mode === 'walk' || a.mode === 'cab' || a.kind === 'piper' || a.kind === 'drummer');
  // wanted world yaw/pitch at the sample times (body yaw and position from the track at that time for walking figures)
  const N = 45, c = 22; const k0 = Math.floor(t / GZ_DT) - c;
  const yS = gzs.ys || (gzs.ys = new Float64Array(N));
  for (let i = 0; i < N; i++) { const s = (k0 + i) * GZ_DT; let yawS = bodyYaw, x = p.x, z = p.z; const bw = a.rootFn && a.mode !== 'bo' && a.mode !== 'bostep' ? C.BOARDING[a.name] : null; if (bw && s >= bw.sit[0]) { const T0 = bw.sit[0]; if (a.boardY0 === undefined) { a.rootFn(T0 - 0.01, _rs2); a.boardY0 = _rs2.h; } sledFrame(s, _sf3); yawS = lerpAng(a.boardY0, _sf3.psi, smooth(clamp((s - T0 - 0.4) / BOARD_YAW_T))); } else if (walkLike || bw) { a.rootFn(s, _rs2); yawS = _rs2.h; x = _rs2.x; z = _rs2.z; }
    rawGaze(a, s, yawS, x, z, hy, _rg); yS[i] = yawS; gzs.yaw[i] = _rg.rel; gzs.pit[i] = clamp(_rg.pit, -0.9, 0.9); gzs.k[i] = s - t; }
  { let pv = bodyYaw + angDiff(yS[c], bodyYaw); const rc = gzs.yaw[c]; gzs.yaw[c] = pv + rc; for (let i = c + 1; i < N; i++) { pv += angDiff(yS[i], pv); gzs.yaw[i] += pv; } pv = bodyYaw + angDiff(yS[c], bodyYaw); for (let i = c - 1; i >= 0; i--) { pv += angDiff(yS[i], pv); gzs.yaw[i] += pv; } }
  rawGaze(a, t, bodyYaw, p.x, p.z, hy, _rg); const gcY = bodyYaw + _rg.rel, gcP = clamp(_rg.pit, -0.9, 0.9);
  const env2 = (arr, L, gc) => { let U = gc, Lo = gc; for (let i = 0; i < N; i++) { const ak = abs(gzs.k[i]), d = L * ak + 40 * smooth((ak - 3.7) / 0.6), v = arr[i]; U = Math.min(U, v + d); Lo = Math.max(Lo, v - d); } return 0.5 * (U + Lo); };
  const Wy = env2(gzs.yaw, GZ_L_YAW, gcY), Wp = env2(gzs.pit, GZ_L_PIT, gcP);
  const lim = a.kind === 'child' || a.kind === 'nana' ? 1.15 : 0.9; const lm = lim * 1.5;
  const relRaw = Wy - bodyYaw; const rel = lm * Math.tanh(relRaw / lm); const pit = Wp;
  const tw = clamp(rel * 0.3, -0.35, 0.35); p.tYaw += tw; const hv = clamp(rel - tw, -lim, lim); p.hYaw = hv; p.hPitch = clamp(pit * 0.8, -0.5, 0.5) + 0.04;
  const left = clamp(relRaw - (p.tYaw + hv), -0.6, 0.6); p.gx = clamp(left * 1.6, -1, 1); p.gy = clamp(-(pit - p.hPitch) * 1.5, -0.8, 0.8); p.hRoll = -hv * 0.08;
}

// ================================================================================================ the hero schedule helpers
const GCv = (k, out) => out.set(...C.GC[k]);
const signPos = (d) => D.SIGNS[d - 1].p;
const lookGC = (k) => (t, out) => out.set(C.GC[k][0], C.GC[k][1], C.GC[k][2]);
const lookSign = (d) => (t, out) => { const s = signPos(d); out.set(s[0], gY(s[0], s[2]) + 0.8, s[2]); };

/** pointing arm toward a world target (full reach) */
function pointFn(a, targetFn) {
  const sh = V(), tg = V(), dir = V();
  return (t, out, s) => { targetFn(t, tg); w2t(a, tg.x, tg.y, tg.z, dir); sh.set((s === 0 ? 1 : -1) * a.P.sx, a.P.shY, 0); dir.sub(sh).normalize(); out.copy(sh).addScaledVector(dir, a.P.AL * 0.96); };
}
const waveFn = (a, ph, sp = 1.7) => (t, out, s) => { const w = sin(TAU * sp * t + ph); Lc(a, s, 0.42 + 0.16 * w, 0.62, 0.22, out); };
const cheeksFn = (a, extra = 0) => (t, out, s) => { const sg = s === 0 ? 1 : -1; a.fig.headToWorld(sg * a.P.hr * 0.98, a.P.headC - 0.2 * a.P.hr, a.P.hr * 0.42, v5); a.fig.toTorso(v5, out); };
const cheerFn = (a, ph) => (t, out, s) => { const w = sin(TAU * 1.5 * t + ph + s); Lc(a, s, 0.5 + 0.06 * w, 0.88 + 0.06 * w, 0.2, out); };
function clapFn(a, times, period) { // hands meet at the chest on every click time (or every period)
  return (t, out, s) => {
    let d; if (times) { d = 9; for (const c of times) d = min(d, abs(t - c)); } else { const ph = ((t - D.PHASE) / period) % 1; d = min(ph, 1 - ph) * period; }
    const gap = a.P.handR * 0.98 + 0.5 * a.P.AL * smooth(min(1, d / 0.26)); const sg = s === 0 ? 1 : -1; out.set(sg * gap, a.P.shY - 0.52 * a.P.AL, 0.62 * a.P.AL);
  };
}
const handsHips = (a) => (t, out, s) => { const sg = s === 0 ? 1 : -1; out.set(sg * (a.P.torso.rx + a.P.handR * 0.9 + 0.01), a.P.hipY + 0.2 * a.P.H * 0.4 + 0.035 * a.P.H, a.P.torso.rz * 0.15 - 0.02); };
const chestFn = (a) => (t, out, s) => { const sg = s === 0 ? 1 : -1; const y = a.P.torso.cy + 0.15 * a.P.torso.ry; out.set(sg * 0.1 * a.P.H, y, torsoZ(a.P, sg * 0.1 * a.P.H, y) + a.P.handR * 0.85); };
const torsoZ = (P, x, y) => { const T = P.torso; const q = (x / T.rx) ** 2 + ((y - T.cy) / T.ry) ** 2; return q >= 1 ? 0 : T.rz * sqrt(1 - q); };

// ================================================================================================ build the children
function pressTarget(a, d, ordT) {
  const sign = signPos(d); const stay = C.STAYS[d - 1]; const tx = stay.P[0] - sign[0], tz = stay.P[1] - sign[1]; const l = hypot(tx, tz); const nx = tx / l, nz = tz / l;
  return (t, out, s) => { const depth = 0.035 * (1 - smooth((t - (ordT - 0.38)) / 0.38)) * (t < ordT ? 1 : 0); const back = smooth((t - (ordT + 0.1)) / 0.2) * 0.05; const r = a.P.handR * 0.8 + 0.03 + depth + back; w2t(a, sign[0] + nx * r, gY(sign[0], sign[2]) + 0.62, sign[2] + nz * r, out); };
}
function buildHeroes(isGhost) {
  const figs = { Juno: makeJuno(), Poppy: makePoppy(), Bo: makeBo(), Nana: makeNana() };
  const H = C.HEIGHT;
  const A = {};
  const jx = C.junoRootFn, px = C.poppyRoot, nx = C.nanaRoot;
  A.Poppy = makeActor('Poppy', figs.Poppy, { rootFn: px, plan: C.PLANS.Poppy, kind: 'child', id: 'poppy', group: 0, hxFoot: figs.Poppy.P.hx * 1.12 });
  A.Juno = makeActor('Juno', figs.Juno, { rootFn: jx, plan: C.PLANS.Juno, kind: 'child', id: 'juno', group: 0, hxFoot: figs.Juno.P.hx * 1.12 });
  A.Bo = makeActor('Bo', figs.Bo, { rootFn: C.boRoot, plan: C.PLANS.Bo, kind: 'child', id: 'bo', group: 0, smile0: 0.7, hxFoot: figs.Bo.P.hx * 1.12 });
  A.Nana = makeActor('Nana', figs.Nana, { rootFn: nx, plan: C.PLANS.Nana, kind: 'nana', id: 'nana', group: 12, visibleFrom: -1, hxFoot: figs.Nana.P.hx * 1.12 });
  const { Poppy, Juno, Bo, Nana } = A;
  // ---- delays (children react late, the littlest last)
  const dl = { Juno: 0.1, Poppy: 0.18, Bo: 0.32 };
  const both = (a, t0, t1, fn, fi = 0.3, fo = 0.3, d = dl[a.name] || 0) => a.addClip(2, t0 + d, t1 + d, fi, fo, fn);
  const one = (a, side, t0, t1, fn, fi = 0.3, fo = 0.3, d = dl[a.name] || 0) => a.addClip(side, t0 + d, t1 + d, fi, fo, fn);
  // ---- Poppy: counts every line (points, right hand), presses each sign on its ordinal word (right hand), first-line actions
  for (let v = 1; v <= 11; v++) for (let k = v; k >= 1; k--) { const ln = C.giftLine(v, k); one(Poppy, 1, ln[0] + 0.05, ln[1] - 0.25, pointFn(Poppy, (t, o) => GCv(k, o)), 0.3, 0.3); }
  for (let d = 1; d <= 11; d++) one(Poppy, 1, D.ORD[d - 1] - 0.55, D.ORD[d - 1] + 0.5, pressTarget2(Poppy, d, D.ORD[d - 1]), 0.3, 0.35, 0);
  // first gift line actions (PLAN)
  one(Juno, 0, 6.9, 9.6, pointFn(Juno, (t, o) => o.set(-2.4, 2.4, 10.4)), 0.4, 0.4); // 1 Juno points up at the partridge (the right hand holds the rope)
  both(Poppy, 16.4, 18.9, cheeksFn(Poppy), 0.35, 0.35); both(Juno, 16.5, 19.0, cheeksFn(Juno), 0.35, 0.35); both(Bo, 16.5, 19.0, cheeksFn(Bo), 0.35, 0.35); // 2 hands to cheeks
  both(Poppy, 28.5, 31.6, handsHips(Poppy), 0.35, 0.4); // 3 Poppy copies the can-can (hands on hips, wobble)
  one(Poppy, 1, 43.3, 46.1, (t, out, s) => { const sg = -1; const r = sin(TAU * 2.6 * t) * 0.03; w2t(Poppy, 5.3 + r, 0.95, 6.5, out); const sh = v2.set(-Poppy.P.sx, Poppy.P.shY, 0); out.sub(sh); const l = out.length(); out.multiplyScalar(min(1, (Poppy.P.AL * 0.85) / l)).add(sh); }, 0.4, 0.4); // 4 sprinkles crumbs on the table
  { const clicks = D.ENTER[5].click; for (const a of [Poppy, Juno, Bo]) both(a, clicks[0] - 0.4, clicks[4] + 0.5, clapFn(a, clicks), 0.3, 0.3, a.name === 'Bo' ? 0.1 : 0.0); } // 5 clap each ring click
  both(Bo, 79.0, 82.5, (t, out, s) => { const sg = s === 0 ? 1 : -1; Bo.fig.headToWorld(sg * Bo.P.hr * 0.5, Bo.P.headC + 0.1 * Bo.P.hr, Bo.P.hr * 0.9, v5); Bo.fig.toTorso(v5, out); }, 0.4, 0.4); // 6 Bo peeks (hands over the eyes)
  for (const a of [Poppy, Juno, Bo]) one(a, a === Juno ? 0 : 1, 101.9, 104.3, waveFn(a, a.seed * 6), 0.4, 0.4); // 7 wave to the swans
  one(Juno, 0, 127.2, 129.8, (t, out, s) => { { const n = cowPose(7, t).nose; w2t(Juno, n[0] + 0.05, n[1] - 0.03, n[2] + 0.03, out); } }, 0.5, 0.5, 0); // 8 Juno strokes the cow's nose (hand from the side)
  both(Poppy, C.TWIRL[0] + 0.3, C.TWIRL[1] - 0.2, (t, out, s) => { Lc(Poppy, s, 0.95, 0.3, 0.1, out); }, 0.4, 0.5); // 9 Poppy twirls, arms out
  for (const a of [Poppy, Juno]) both(a, 183.3, 185.0, (t, out, s) => { const u = max(0, sin(TAU * 0.9 * (t - 183.3))); Lc(a, s, 0.45, 0.2 + 0.7 * u, 0.2, out); }, 0.2, 0.3); // 10 jump with arms up
  for (const a of [Juno, Poppy]) one(a, 1, 217.2, 219.6, (t, out, s) => { Lc(a, s, 0.25 + 0.05 * sin(TAU * 0.83 * t), -0.5, 0.65, out); }, 0.5, 0.5); // 11 sway, hands at the middle
  // Bo: hands on the lap, waves at the true love lines, claps on the first gift line, cheers now and then
  for (let v = 1; v <= 12; v++) { const lv = C.loveLine(v); one(Bo, 1, lv[0] + 0.5, lv[1] - 0.2, waveFn(Bo, 1.1), 0.4, 0.4, 0); }
  for (let v = 1; v <= 11; v++) { const g = C.giftLine(v, v); if (v === 2 || v === 5 || v === 6 || v === 11) continue; both(Bo, g[0] + 0.3, g[1] - 0.2, clapFn(Bo, null, D.PERIOD), 0.3, 0.3, 0.1); }
  for (const v of [3, 7, 9]) for (let k = v - 1; k >= 1; k -= 2) { const g = C.giftLine(v, k); both(Bo, g[0] + 0.2, g[1], cheerFn(Bo, 0.4 * k), 0.3, 0.3, 0.1); }
  // Juno's rope hand (right): holds the rope near her hip until she hands the rope over to the sled at the end
  // pulling: the arm hangs lower and a little out, and draws back on every step (tug) and reaches forward in between
  const ropeRest = V(), ropePull = V();
  Juno.ropeHand = (t, out, s) => { Lc(Juno, 1, 0.2, -0.62, 0.42, ropeRest); const ps = pullState(t, _psH); if (ps.sw <= 0) { out.copy(ropeRest); return; } Lc(Juno, 1, 0.3, -0.8 - 0.04 * (1 - ps.tug), 0.03 * Juno.P.H / Juno.P.AL + 0.3 * (1 - ps.tug), ropePull); out.lerpVectors(ropeRest, ropePull, ps.sw); };
  Juno.addClip(1, 0, C.T_ROPE_DROP, 0.01, 0.7, Juno.ropeHand); Juno.ropeClip = Juno.lastClip;
  // Juno's rope hand puts the rope end on the sled front at the corner (park end), drops it at T_ROPE_DROP
  // ---- reveal, hug (day 12) and the ride: see the 'late' clips below
  addLate(A, both, one);
  addV2(A, both, one);
  // ---- gaze
  for (let d = 1; d <= 11; d++) {
    const ap = D.APPEAR[d]; const gift = D.GIFT[d - 1];
    Poppy.look(D.ORD[d - 1] - 1.6, D.ORD[d - 1] - 0.05, lookLantern(d), 0.5, 0.5);
    Poppy.look(max(ap, D.ORD[d - 1] + 0.8), gift[1] - 0.3, lookGC(d), 0.7, 0.7);
    Juno.look(D.ORD[d - 1] + 1.1, gift[1], lookGC(d), 0.8, 0.8); Bo.look(D.ORD[d - 1] + 1.3, gift[1] + 0.2, lookGC(d), 0.8, 0.9);
  }
  for (let v = 2; v <= 11; v++) for (let k = v - 1; k >= 1; k--) { const ln = C.giftLine(v, k); Poppy.look(ln[0] + 0.1, ln[1] - 0.2, lookGC(k), 0.5, 0.5); if (k % 2) Juno.look(ln[0] + 0.3, ln[1] - 0.3, lookGC(k), 0.6, 0.6); if (k % 3 === 0) Bo.look(ln[0] + 0.5, ln[1] - 0.2, lookGC(k), 0.7, 0.7); }
  Juno.look(122, 130.5, (t, o) => { const n = cowPose(7, t).nose; o.set(n[0], n[1], n[2]); }, 0.8, 0.8);
  // ---- the pull: glances on the beat (every 6 beats, a different target each time) while a kid walks; over the shoulder when the target is behind
  const rJ = { x: 0, z: 0, h: 0 }, rP = { x: 0, z: 0, h: 0 }, sfG = { x: 0, y: 0, z: 0, psi: 0, pitch: 0, roll: 0 };
  const headOf = (rootFn, a, k = 0.9) => (t, o) => { rootFn(t, rJ); o.set(rJ.x, gY(rJ.x, rJ.z) + a.P.H * k, rJ.z); };
  const boHead = (t, o) => { sledFrame(t, sfG); sledPoint(sfG, C.SEAT.Bo, 0, 0.12 + 0.56, o); };
  const lensT = (t, o) => o.set(lens.x, lens.y, lens.z);
  const over = (rootFn, tgt) => (t, o) => { tgt(t, o); rootFn(t, rP); const ang = atan2(o.x - rP.x, o.z - rP.z), rel = angDiff(ang, rP.h); if (abs(rel) > 1.9) { const d = hypot(o.x - rP.x, o.z - rP.z), a2 = rP.h + Math.sign(rel) * 1.9; o.x = rP.x + sin(a2) * d; o.z = rP.z + cos(a2) * d; } };
  const walkWin = (rootFn, minLen) => { const out = [], q1 = { x: 0, z: 0, h: 0 }, q2 = { x: 0, z: 0, h: 0 }; let st = null; for (let t = 0; t <= C.T_PARK0; t += 0.25) { rootFn(t + 0.06, q1); rootFn(t - 0.06, q2); const sp = hypot(q1.x - q2.x, q1.z - q2.z) / 0.12; if (sp > 0.3) { if (st === null) st = t; } else if (st !== null) { if (t - st >= minLen) out.push([st, t]); st = null; } } if (st !== null && C.T_PARK0 - st >= minLen) out.push([st, C.T_PARK0]); return out; };
  const glances = (a, rootFn, tg, ph) => { for (const [w0, w1] of walkWin(rootFn, 4.0)) { const n0 = Math.ceil((w0 + 0.6 - D.PHASE) / D.PERIOD); for (let k = 0, tS = D.PHASE + n0 * D.PERIOD; tS + 3.0 < w1 - 0.3; k++, tS += 6 * D.PERIOD) { if (tS > 148.5 && tS < 158.5) continue; /* none at the day-9 deck: the head turn twists the torso a few mm into the pole */ a.look(tS, tS + 3.0, tg[(k + ph) % tg.length], 1.5, 1.5); } } };
  glances(Juno, jx, [over(jx, boHead), over(jx, headOf(px, Poppy)), lensT], 0);
  glances(Poppy, px, [headOf(jx, Juno), over(px, boHead), lensT], 1);
  glances(Bo, jx, [headOf(jx, Juno), headOf(px, Poppy), lensT], 2);
  return A;
}
// ------------------------------------------------------------------------------------------------ late schedule: the reveal and hug (day 12), conducting, boarding, the ride, the stop
function addLate(A, both, one) {
  const { Poppy, Juno, Bo, Nana } = A; const P = (a) => a.P;
  const nanaMark = C.NANA_MARK;
  // the points along the day 12 lines (from the pipers line on) and the day 11 lines
  for (let k = 11; k >= 1; k--) { const ln = C.giftLine(12, k); one(Poppy, 1, ln[0] + 0.1, ln[1] - 0.2, pointFn(Poppy, (t, o) => GCv(k, o)), 0.3, 0.3); }
  // ---- Nana: marching baton (right), left swings; the cue; the hug; conducting; the push; the ride; the stop
  const arc = (tt, r) => sin(TAU * tt / D.PERIOD) * r;
  Nana.addClip(1, 243, 253.3, 0.5, 0.35, (t, out, s) => { const w = (t - D.PHASE) / D.PERIOD * TAU; Lc(Nana, 1, 0.12 + 0.07 * sin(w), -0.12 + 0.08 * cos(w), 0.62 + 0.06 * sin(w), out); }); // marching with the baton up
  const NH = (name) => name; // hug targets use analytic surfaces (see surfacePoint below)
  Nana.addClip(1, 253.3, 253.9, 0.2, 0.15, (t, out, s) => { const u = smooth((t - 253.3) / 0.45); const dn = smooth((t - 253.62) / 0.16); Lc(Nana, 1, 0.1, lerp(-0.2, 0.95, u) - dn * 1.0, 0.5 + 0.2 * dn, out); }); // the cue: baton up, then down on the drum hit at 253.78
  Nana.addClip(0, 253.0, 254.1, 0.4, 0.2, (t, out, s) => { Lc(Nana, 0, 0.7, 0.2, 0.5, out); }); // left arm opens for the children
  // hug: Nana's hands go around the two children's backs; the children's hands around her waist
  const hugT0 = C.T_HUG - 0.45, hugT1 = 257.4;
  const kidR = { x: 0, z: 0, h: 0 };
  for (const [kid, sgx, arm] of [[Poppy, -1, 1], [Juno, 1, 0]]) { // Nana's right arm (x-) holds Poppy's shoulder blade, her left holds Juno's
    Nana.addClip(arm, hugT0, hugT1, 0.45, 0.8, (t, out, s) => { surfaceOf(kid, t, -sgx * 2.35, 0.3, Nana.P.handR * 1.3, v5); Nana.fig.toTorso(v5, out); });
  }
  // kids hug Nana's waist
  for (const kid of [Poppy, Juno]) {
    const sg = kid === Poppy ? -1 : 1; // west child: sg -1
    kid.addClip(2, hugT0 + 0.1, hugT1, 0.5, 0.8, (t, out, s) => { const th = sg * (s === 0 ? 0.5 : 1.3) * (kid === Poppy ? 1 : 1); surfaceOf(Nana, t, th, -0.15 + 0.12 * s, kid.P.handR * (kid === Poppy ? [2.4, 1.8] : [2.1, 1.4])[s], v5); kid.fig.toTorso(v5, out); });
  }
  // after the hug: Nana conducts with the baton on the beat, waves; the left arm waves to the lens now and then
  Nana.addClip(1, 258.0, 284.5, 0.8, 0.6, (t, out, s) => { const w = (t - D.PHASE) / D.PERIOD * TAU; Lc(Nana, 1, 0.14 + 0.05 * sin(w / 2), -0.1 + 0.18 * max(0, cos(w)) - 0.1 * (1 - max(0, cos(w))), 0.6, out); });
  Nana.addClip(0, 262, 266, 0.5, 0.6, waveFn(Nana, 0.5, 1.5)); Nana.addClip(0, 274, 278, 0.5, 0.6, waveFn(Nana, 1.5, 1.5));
  // push-off with the baton planted at the sled's rear (right hand), then up
  Nana.addClip(1, 289.9, 291.35, 0.4, 0.3, (t, out, s) => { Lc(Nana, 1, 0.3, -0.65, 0.12, out); }); // push-off: the baton hand down at her right side, a little forward (forward at 0.5 put the forearm into Juno's head) (was planted behind the shoulder plane, -18% of height)
  // on the ride: baton waving up, left hand on the rail; the stop: everyone cheers
  Nana.addClip(1, 291.2, 400, 0.4, 0.3, (t, out, s) => { const w = sin(TAU * 1.1 * t); Lc(Nana, 1, 0.42 + 0.1 * w, 0.85 + 0.05 * w, 0.2, out); });
  riderRails(Nana, 0, C.SEAT.Nana, 'Nana'); riderRails(Poppy, 2, C.SEAT.Poppy, 'Poppy'); riderRails(Juno, 2, C.SEAT.Juno, 'Juno');
  // Bo: arms up on the ride
  both(Bo, 291.4, 299.5, cheerFn(Bo, 0.3), 0.4, 0.15, 0); both(Bo, 299.6, 305, cheerFn(Bo, 2.0), 0.15, 0.3, 0);
  for (const a of [Poppy, Juno]) one(a, 1, 299.65 + (a === Juno ? 0.1 : 0.18), 305, cheerFn(a, a.seed * 5), 0.25, 0.3, 0);
  one(Poppy, 0, 299.7, 305, (t, out, s) => { const w = sin(TAU * 1.5 * t + 1.0 + s); Lc(Poppy, s, 0.0 + 0.04 * w, 0.9 + 0.06 * w, 0.62, out); }, 0.25, 0.3, 0.1); // left hand up and straight forward: Biscuit stands at the sled's left rail (0.55 m out) at 300-305
  Nana.addClip(0, 299.65, 305, 0.2, 0.3, cheerFn(Nana, 1.4));
  // the boarding hands: hands on the rail as they climb in are not needed; the rope end
  // ---- gaze late: everyone looks at the hug, at the sled, then the lens
  Poppy.look(250.5, 254.4, (t, o) => o.set(nanaMark[0], 5.4 + 1.2, nanaMark[1]), 0.5, 0.4); Juno.look(250.5, 254.4, (t, o) => o.set(nanaMark[0], 5.4 + 1.2, nanaMark[1]), 0.5, 0.4);
  Bo.look(250.8, 256.5, (t, o) => o.set(nanaMark[0], 5.4 + 1.2, nanaMark[1]), 0.6, 0.6);
  Nana.look(253.0, 254.6, (t, o) => { poppyRootPos(t, o); o.y += 0.7; }, 0.4, 0.4); Nana.look(254.6, 256.8, (t, o) => { juno_root(t, o); o.y += 0.7; }, 0.5, 0.7);
}
const poppyRootPos = (t, o) => { C.poppyRoot(t, tmpR); o.set(tmpR.x, gY(tmpR.x, tmpR.z) + 0.55, tmpR.z); };
const juno_root = (t, o) => { C.junoRootFn(t, tmpR); o.set(tmpR.x, gY(tmpR.x, tmpR.z) + 0.6, tmpR.z); };
const tmpR = { x: 0, z: 0, h: 0 };
/** hands on the sled rails of a seated rider */
function riderRails(a, side, u, nm) {
  a.addClip(side, C.BOARDING[nm].sit[1] - 0.4, 299.55, 0.6, 0.1, (t, out, s) => { sledFrame(t, sledFr); sledPoint(sledFr, u + 0.2 * a.P.H, (s === 0 ? 1 : -1) * 0.268, 0.19 + 0.02, v5); w2t(a, v5.x, v5.y, v5.z, out); });
}
/** a point on the torso ellipsoid of actor B at time t (analytic: root + yaw), angle th around (0 = front), vertical fraction v (-1..1), pushed out by 'push' (m) */
const sfR = { x: 0, z: 0, h: 0 };
function surfaceOf(b, t, th, v, push, out) {
  const P = b.P, T = P.torso; b.rootFn(t, sfR); const s = sqrt(max(0.0001, 1 - v * v)); const lx = T.rx * s * sin(th) * (1 + push / T.rx), lz = T.rz * s * cos(th) * (1 + push / T.rz), ly = T.cy + T.ry * v;
  out.set(sfR.x + lx * cos(sfR.h) + lz * sin(sfR.h), gY(sfR.x, sfR.z) + ly, sfR.z - lx * sin(sfR.h) + lz * cos(sfR.h)); return out;
}

// ================================================================================================ v2 additions: map card, press on the side button, drum taps, Nana's story, truck, props
const lookLantern = (d) => (t, out) => { const l = D.signLantern(d); out.set(l[0], l[1], l[2]); };
const _dirW = V();
const dirW = (a, x, y, z, out) => out.set(x, y, z).transformDirection(a.fig.b.spine.matrixWorld);
const palmOf = (a, fn) => { if (a.lastClip) a.lastClip.palm = fn; return a; };
/** Poppy's hand on the side button: the button sits on the post side that faces her (D.STATION[d].S) */
function pressTarget2(a, d, ordT) {
  const st = D.STATION[d]; const b = [st.sign[0] + st.F[0] * 0.052, st.sign[1] + 0.62, st.sign[2] + st.F[1] * 0.052]; // button on the post face toward the lens (reachable from the head-clear press spot)
  return (t, out, s) => { const n = [st.poppy[0] - b[0], st.poppy[2] - b[2]]; const l = hypot(n[0], n[1]); n[0] /= l; n[1] /= l; const depth = 0.035 * (1 - smooth((t - (ordT - 0.38)) / 0.38)) * (t < ordT ? 1 : 0); const back = smooth((t - (ordT + 0.1)) / 0.2) * 0.05; const r = a.P.handR * 0.8 + 0.02 + depth + back; w2t(a, b[0] + n[0] * r, b[1], b[2] + n[1] * r, out); };
}
// ---- Juno's map card: out of the pocket on each header word, unfolds, heart n pops on the ordinal word, folds back
const mapSt = { e: 0, uu: 0, hand: [0, 0, 0], C: [0, 0, 0], sxs: 0.4, ms: 0 };
function mapState(J, t, o = mapSt) {
  const P = J.P; let e = 0, uu = 0; for (let d = 1; d <= 11; d++) { const O = D.ORD[d - 1]; e = max(e, env(t, O - 1.0, O + 3.0, 0.6, 0.7)); uu = max(uu, env(t, O - 0.35, O + 2.3, 0.5, 0.6)); }
  const pk = [P.torso.rx * 0.92, P.hipY + 0.04 * P.H, P.torso.rz * 0.7 + 0.02], ch = [P.sx + 0.10, P.shY - 0.5 * P.AL, 0.55 * P.AL];
  const k = smooth(e); o.e = e; o.uu = uu; for (let i = 0; i < 3; i++) o.hand[i] = lerp(pk[i], ch[i], k); o.sxs = lerp(0.42, 1, smooth(uu)); o.ms = smooth(e * 3);
  o.C[0] = o.hand[0] - (0.14 * o.sxs * o.ms + 0.012); o.C[1] = o.hand[1]; o.C[2] = o.hand[2] - 0.012; return o;
}
function addV2(A, both, one) {
  const { Poppy, Juno, Bo, Nana } = A;
  for (let d = 1; d <= 11; d++) { const O = D.ORD[d - 1]; Juno.addClip(0, O - 1.0, O + 3.0, 0.6, 0.7, (t, out) => { const m = mapState(Juno, t); out.set(m.hand[0], m.hand[1], m.hand[2]); }); palmOf(Juno, () => [-0.9, 0.1, -0.25]); }
  for (let d = 1; d <= 11; d++) { const O = D.ORD[d - 1]; Poppy.lastClip = null; }
  // palms for the press (palm to the post), points (down), waves (forward), cheeks / claps (inward)
  for (const c of Poppy.clips[1]) c.palm = c.palm || null;
  // Poppy sprinkles crumbs on the bird table (right hand): fingers rub
  // ---- Bo's drum: taps only on measured beats; the count-off tap at 287.58 starts the drummers' 12-beat count-off
  const PERIOD = D.PERIOD, PH = D.PHASE; const tapBeat = (t0) => D.beat(Math.round((t0 - PH) / PERIOD));
  const TAPS = []; for (const [m0] of C.ME) TAPS.push(tapBeat(m0)); // one tap on the beat of the word "me" of each true-love line
  for (let k = 0; k < 3; k++) TAPS.push(tapBeat(183.02) + k * PERIOD); // the lords' ripple: three taps in a row on three beats
  TAPS.push(C.DRUM_ACCENT, C.COUNT_OFF); TAPS.sort((x, y) => x - y);
  Bo.taps = TAPS; Bo.tapState = (t, s, o) => { // hand s (0 left, 1 right) tip target + stick dir (torso frame); taps alternate hands
    let best = null; for (let i = 0; i < TAPS.length; i++) { const tk = TAPS[i]; if (t < tk - 0.6 || t > tk + 0.65) continue; if ((i % 2) !== s) continue; best = { tk, i }; break; }
    if (!best) return false; const dI = Bo.fig.S.drumInfo, ax = [0, cos(dI.tilt), sin(dI.tilt)], hS = dI.h / 2 + 0.0035; const hc = [dI.c[0], dI.c[1] + ax[1] * hS, dI.c[2] + ax[2] * hS];
    const u = t - best.tk; const lift = u < 0 ? 0.11 * sin(PI / 2 * clamp(-u / 0.5)) : 0.05 * sin(PI * clamp(u / 0.4)); // up before the hit, tip on the head AT the hit, a small rebound
    const sg = s === 0 ? 1 : -1; const off = sg * 0.38 * dI.r; o.tip = [hc[0] + off, hc[1] + ax[1] * lift, hc[2] + ax[2] * lift]; o.dir = [-sg * 0.25, -0.5 + lift * 3, 0.83]; const l = hypot(...o.dir); o.dir = o.dir.map((q) => q / l); o.w = env(t, best.tk - 0.3, best.tk + 0.3, 0.3, 0.3); o.lift = lift; return true;
  };
  // the clip weight is 1 all the time; the fn returns the rest hand when not tapping, and blends with 'w' through the step above
  // ---- Nana: "shh" at the kitchen window, pins the hearts, wool ball, baton from the pot, carries the basket, drives, conducts, gives hearts
  Nana.addClip(1, C.NANA_EV.shh[0], C.NANA_EV.shh[1], 0.35, 0.4, (t, out) => { Nana.fig.headToWorld(0.0, Nana.P.headC - 0.8 * Nana.P.hr, Nana.P.hr * 0.98 + 0.09, v5); Nana.fig.toTorso(v5, out); }); palmOf(Nana, () => [-0.3, 0.1, 1]);
  const hk = (n) => D.hookPos(n);
  for (let n = 1; n <= 8; n++) { const tp = C.PIN_T[n]; Nana.addClip(1, tp - 0.9, tp + 0.5, 0.3, 0.4, (t, out) => { const bk = D.HEART_BASKET, h = hk(n); const u = smooth((t - (tp - 0.55)) / 0.5); const a0 = [bk[0], 0.62, bk[2]], a1 = [h[0] + 0.02, h[1], h[2]]; w2t(Nana, lerp(a0[0], a1[0], u), lerp(a0[1], a1[1], u), lerp(a0[2], a1[2], u), out); }); palmOf(Nana, () => [-0.2, -0.5, 0.8]); }
  Nana.addClip(1, 94.6, 95.9, 0.4, 0.4, (t, out) => { const g = D.WOOL_BALL.gives; w2t(Nana, g[0], 0.1, g[1], out); }); // takes the wool ball from the floor (crouch below)
  Nana.addClip(1, 100.3, 101.7, 0.4, 0.5, (t, out) => { const p = D.BATON_POT; w2t(Nana, p[0], 0.62, p[2], out); }); // takes the baton from the pot
  Nana.addClip(0, C.NANA_BASKET_TAKEN - 0.6, 288.9, 0.5, 0.6, (t, out) => { Lc(Nana, 0, 0.12, -0.78, 0.3, out); }); // carries the basket on the left fist
  Nana.riseAt = (t) => { let r = 0; for (let n = 1; n <= 4; n++) r = max(r, env(t, C.PIN_T[n] - 0.5, C.PIN_T[n] + 0.45, 0.3, 0.3)); return r; }; // up on the toes for the top row of hooks (y 1.18; her shoulder is at 0.78)
  Nana.crouchAt = (t) => max(env(t, 94.7, 95.8, 0.4, 0.45), env(t, 100.6, 101.3, 0.35, 0.4) * 0.35);
  // giving the hearts: Bo 285.0-285.8, Poppy 285.7-286.5, Juno 286.4-287.0 (right hand out to the child's hand, the heart in it)
  const kids = [[Bo, 285.0, 285.8], [Poppy, 285.7, 286.5], [Juno, 286.4, 287.0]]; Nana.gives = kids.map(([k, a0, a1]) => [a0 - 0.2, a1 + 0.1]);
  for (const [k, a0, a1] of kids) { Nana.addClip(1, a0, a1, 0.35, 0.4, (t, out) => { C.nanaRoot(t, tmpR); const kr = { x: 0, z: 0, h: 0 }; k.rootFn(t, kr); const fx = kr.x - tmpR.x, fz = kr.z - tmpR.z; const l = hypot(fx, fz) || 1; const m = 0.5 * (l - 0.0); const tx = tmpR.x + fx / l * (l - 0.36), tz = tmpR.z + fz / l * (l - 0.36); w2t(Nana, tx, gY(tx, tz) + k.P.H * 0.55, tz, out); }); palmOf(Nana, () => [0, 1, 0.2]);
    k.addClip(k === Bo ? 1 : 1, a0 + 0.1, a1, 0.35, 0.4, (t, out) => { C.nanaRoot(t, tmpR); const kr = { x: 0, z: 0, h: 0 }; k.rootFn(t, kr); const fx = tmpR.x - kr.x, fz = tmpR.z - kr.z; const l = hypot(fx, fz) || 1; const tx = kr.x + fx / l * (l - 0.4), tz = kr.z + fz / l * (l - 0.4); w2t(k, tx, gY(tx, tz) + k.P.H * 0.5, tz, out); }); palmOf(k, () => [0, 1, 0.3]); k.look(a0 - 0.2, a1 + 0.3, (t, o) => { C.nanaRoot(t, tmpR); o.set(tmpR.x, gY(tmpR.x, tmpR.z) + 0.9, tmpR.z); }, 0.5, 0.5); }
  Nana.heartVis = (t) => { for (const [a0, a1] of Nana.gives) if (t >= a0 + 0.15 && t <= a1 - 0.05) return 1; for (let n = 1; n <= 8; n++) { const tp = C.PIN_T[n]; if (t >= tp - 0.5 && t < tp + 0.05) return 1; } return 0; };
  // Nana's cab: both hands on the wheel
  Nana.addClip(2, C.NANA_EV.climb[1] - 0.3, C.NANA_EV.exit[0] + 0.4, 0.4, 0.4, (t, out, s) => { const sg = s === 0 ? 1 : -1; out.set(sg * 0.1 * Nana.P.H, Nana.P.hipY + 0.17 * Nana.P.H, Nana.P.torso.rz + 0.2 * Nana.P.H); });
  Nana.look(9.0, 9.9, (t, o) => o.set(lens.x, lens.y, lens.z), 0.4, 0.4);
  for (let n = 1; n <= 8; n++) { const tp = C.PIN_T[n]; Nana.look(tp - 2.4, tp + 0.9, (t, o) => { const h = D.hookPos(n); o.set(h[0], h[1], h[2]); }, 0.6, 0.6); }
  Nana.look(94.0, 96.2, (t, o) => { const g = D.WOOL_BALL.gives; o.set(g[0], 0.2, g[1]); }, 0.6, 0.6); Nana.look(100.0, 102.0, (t, o) => { const p = D.BATON_POT; o.set(p[0], 0.6, p[2]); }, 0.6, 0.6);
  Nana.look(143.4, 146.5, (t, o) => { const b = D.HEART_BASKET; o.set(b[0], 0.6, b[2]); }, 0.6, 0.6);
}
// props posing that needs the final bone matrices (map card, baton, heart, basket, needles)
function poseProps(a, t) {
  const b = a.fig.b, nm = a.name;
  if (nm === 'Juno' && b.map) {
    if (!a.mapRest) a.mapRest = b.map.position.clone(); const m = mapState(a, t); const P = a.P; const base = [0, P.hipY + 0.2, 0.5];
    b.map.position.set(a.mapRest.x + (m.C[0] - base[0]), a.mapRest.y + (m.C[1] - base[1]), a.mapRest.z + (m.C[2] - base[2])); b.map.scale.set(max(1e-3, m.sxs * m.ms), max(1e-3, m.ms), max(1e-3, m.ms));
    let dd = 0; for (let i = 0; i < 12; i++) if (D.ORD[i] <= t + 0.05) dd = i + 1;
    for (let k = 1; k <= 12; k++) { const hb = b['mh' + k]; if (!hb) continue; const O = D.ORD[k - 1]; const sc = k <= dd ? 1 + 0.7 * Math.exp(-max(0, t - O) / 0.28) * (t >= O ? 1 : 0) : 1e-3; hb.scale.setScalar(sc); }
    b.map.updateMatrixWorld(true); a.mapDay = dd;
  }
  if (nm === 'Bo') { a.tipGap = [null, null]; const dI = a.fig.S.drumInfo; if (dI) for (let s2 = 0; s2 < 2; s2++) { const sd = a.p.stick[s2]; if (!sd) continue; const ax = [0, cos(dI.tilt), sin(dI.tilt)], hS = dI.h / 2 + 0.0035; const hc = [dI.c[0], dI.c[1] + ax[1] * hS, dI.c[2] + ax[2] * hS]; _dirW.set(sd[0], sd[1], sd[2]); const tip = V().copy(a.fig.hand[s2]).addScaledVector(_dirW, a.fig.S.stickLen * 0.88); a.fig.toWorld(hc[0], hc[1], hc[2], v1); a.fig.toWorld(hc[0] + ax[0], hc[1] + ax[1], hc[2] + ax[2], v2); v2.sub(v1); tip.sub(v1); const nl = v2.length(); a.tipNormal = a.tipNormal || [V(), V()]; a.tipNormal[s2].copy(v2).multiplyScalar(1 / nl); a.tipGap[s2] = round(tip.dot(v2) / nl); } }
  if (nm === 'Nana') {
    if (b.stkR) { b.stkR.scale.setScalar(t >= 101.0 && t < 290.0 ? 1 : 1e-3); b.stkR.updateMatrixWorld(true); }
    if (b.hrt) { b.hrt.scale.setScalar(Nana_heart(a, t) ? 1 : 1e-3); b.hrt.updateMatrixWorld(true); }
    if (b.bsk) { const vis = t >= C.NANA_BASKET_TAKEN - 0.5 && t < 289.0; b.bsk.scale.setScalar(vis ? 1 : 1e-3); b.bsk.updateMatrixWorld(true); }
    for (const nn of ['ndlL', 'ndlR']) if (b[nn]) { b[nn].scale.setScalar(1e-3); b[nn].updateMatrixWorld(true); }
  }
}
const Nana_heart = (a, t) => (a.heartVis ? a.heartVis(t) : 0);

// ================================================================================================ per-frame pose of a hero
const jumpAt = (t, t0) => { const u = t - t0; if (u < 0 || u > 0.74) return 0; if (u < 0.14) return -smooth(u / 0.14) * 0.07; if (u > 0.6) return -(1 - smooth((u - 0.6) / 0.14)) * 0.07; const k = (u - 0.14) / 0.46; return 4 * 0.2 * k * (1 - k) * 1; };
const _fp = { x: 0, z: 0, yaw: 0, lift: 0 };
const _sf = { x: 0, y: 0, z: 0, psi: 0, pitch: 0 }, _sf2 = { x: 0, y: 0, z: 0, psi: 0, pitch: 0 }, _sf3 = { x: 0, y: 0, z: 0, psi: 0, pitch: 0 };
const _kdA = { x: 0, z: 0, h: 0 }, _kdB = { x: 0, z: 0, h: 0 };
/** distance between Juno and Poppy at t (m): waves are held back when the other kid is close */
const kidGap = (t) => { C.junoRootFn(t, _kdA); C.poppyRoot(t, _kdB); return hypot(_kdA.x - _kdB.x, _kdA.z - _kdB.z); };
/** 1 when no gesture clip (sign press, point, cheeks, clap, stroke, jump...) is active on this kid, falling to 0 while one is: joy motions of the body wait for them (reach targets are in the world) */
function calmOf(a, t) { let w = 0; for (let s = 0; s < 2; s++) for (const c of a.clips[s]) { if (c === a.ropeClip || t < c.t0 - c.fi || t > c.t1 + c.fo) continue; w = max(w, env(t, c.t0, c.t1, c.fi, c.fo)); } return 1 - w; }
/** joy weight while the kids pull the sled: Juno and Bo follow Juno's walk, Poppy her own */
const joyW = (a, t) => t >= C.T_PARK0 ? 0 : a.name === 'Poppy' ? smooth((a.speed - 0.12) / 0.3) : pullState(t, _psH).sw;
/** Bo's cheering hand (8-beat bars: both up, left, both, right; a wave on every second bar); out in torso coordinates, w = how much */
function boJoyHand(a, t, s, out) {
  const b = bi(t), bar = floor(b / 8), fr = (b / 8 - bar) * 8, UL = [1, 1, 1, 0], UR = [1, 0, 1, 1]; const U = s === 0 ? UL : UR, m = (k) => U[((k % 4) + 4) % 4];
  const up = lerp(m(bar - 1), m(bar), smooth(fr / 1.5)); const wave = (bar % 2) ? 1 : 0, ph = TAU * b + s * 1.3, pulse = abs(sin(PI * b + s * 0.4));
  Lc(a, s, 0.46 + (wave ? 0.14 * sin(ph) : 0.05 * sin(ph)), 0.06 + 0.3 * (wave ? 0.5 + 0.5 * sin(ph + 1) : pulse), 0.22, out); return up;
}
function updateHero(a, t, isGhost) {
  const p = a.p, P = a.P, fig = a.fig, nm = a.name;
  const vis = t >= a.visibleFrom; a.visible = vis; fig.group.visible = vis; if (!vis) { p.x = 0; p.z = 30; } if (!vis && !isGhost) { fig.group.position.set(0, -50, 40); return; }
  const H = P.H; let mode = 'walk';
  // ---------------- body
  p.hipDy = 0; p.lean = 0; p.roll = 0; p.pYaw = 0; p.tPitch = 0; p.tRoll = 0; p.tYaw = 0; p.hYaw = 0; p.hPitch = 0; p.hRoll = 0; p.legPole[0] = p.legPole[1] = null; p.armPole[0] = p.armPole[1] = null; p.smile = a.smile0; p.open = 0;
  const idle = sin(TAU * t / 3.3 + a.seed * 6) * 0.012, sway = sin(TAU * t / 6.1 + a.seed * 8);
  const boardW = C.BOARDING[nm]; let seated = false, sitK = 0;
  const nst = nm === 'Nana' ? C.nanaState(t, a.ns || (a.ns = {})) : null; a.nstMode = nst ? nst.mode : null;
  if (nm === 'Bo') mode = t < C.BO_STEP[0] ? 'bo' : t < C.BO_STEP[1] ? 'bostep' : t < boardW.sit[0] ? 'walk' : t < boardW.sit[1] ? 'board' : 'ride';
  else if (nst && nst.mode !== 'walk') mode = 'cab';
  else if (boardW && t >= boardW.sit[1]) mode = 'ride'; else if (boardW && t >= boardW.sit[0]) mode = 'board';
  a.mode = mode;
  sledFrame(t, _sf);
  if (mode === 'bo') {
    const yaw = t < C.T_PARK0 ? C.boYawAt(t, 0.1 * sin(TAU * t / 7 + 1) + 0.45 * Math.tanh(1.6 * sin(angDiff(atan2(lens.x - _sf.x, lens.z - _sf.z), _sf.psi)))) : t < C.T_PARK1 ? lerpAng(0.0, C.SLED_FINAL.psi, smooth(ramp(t, C.T_PARK0, C.T_PARK1))) : _sf.psi + (t >= D.RIDE_T0 ? 0 : 0.05 * sin(TAU * t / 7));
    sledPoint(_sf, C.SEAT.Bo, 0, C.SLED.deck, v1); p.x = v1.x; p.y = v1.y; p.z = v1.z; p.yaw = yaw; p.hipDy = 0.086 * H - P.hipY - 0.0;
    for (let i = 0; i < 2; i++) { const sg = i === 0 ? 1 : -1; const fx = p.x + sg * a.hxFoot * 1.05 * cos(yaw) + 0.2 * H * sin(yaw), fz = p.z - sg * a.hxFoot * 1.05 * sin(yaw) + 0.2 * H * cos(yaw); sledUV(_sf, fx, fz, _uv); sledPoint(_sf, _uv.u, _uv.v, C.SLED.deck + 0.012, v2); p.foot[i].x = fx; p.foot[i].z = fz; p.foot[i].y = v2.y + 0.0; p.foot[i].yaw = yaw + sg * 0.25; p.foot[i].pitch = 0; p.legPole[i] = [0, 1, 0.2]; }
    p.tPitch = 0.05 + idle; p.tRoll = 0.03 * sway; a.dyn.fwd = [0, 0]; rideDynamics(a, t, p);
  } else if (mode === 'bostep') { // Bo stands up on the deck, steps over the rail and onto the ground at the summit (the reverse of the boarding)
    const T0 = C.BO_STEP[0], T1 = C.BO_STEP[1], u = (t - T0) / (T1 - T0), k = (x) => smooth(clamp(x));
    sledPoint(_sf, C.SEAT.Bo, 0, 0, v1); a.rootFn(T1, a.R); const R1 = a.R; const kx = k((u - 0.2) / 0.7); p.x = lerp(v1.x, R1.x, kx); p.z = lerp(v1.z, R1.z, kx);
    sledPoint(_sf, C.SEAT.Bo, 0, C.SLED.deck, v4); const ins = clamp(deckAt(_sf, p.x, p.z) / (0.9 * C.SLED.deck)); p.y = lerp(gY(p.x, p.z), v4.y, ins); p.yaw = lerpAng(_sf.psi, R1.h, k((u - 0.3) / 0.6));
    for (let i = 0; i < 2; i++) { const sg = i === 0 ? 1 : -1; const f = p.foot[i]; sledPoint(_sf, C.SEAT.Bo + 0.2, sg * 0.13, C.SLED.deck + 0.012, v3); footAt(a.plan, i, T1, _fp); const ta = i === 0 ? 0.1 : 0.45, tb = i === 0 ? 0.62 : 0.97; const w = k((u - ta) / (tb - ta)); f.x = lerp(v3.x, _fp.x, w); f.z = lerp(v3.z, _fp.z, w); f.y = lerp(v3.y, gY(_fp.x, _fp.z), w) + (u > ta && u < tb ? 0.18 * sin(PI * clamp((u - ta) / (tb - ta))) : 0); f.yaw = lerpAng(_sf.psi, _fp.yaw, w); f.pitch = 0; p.legPole[i] = [0, 1, 0.15]; }
    a.dyn.fwd = [0, 0]; p.tPitch = 0.2 * sin(PI * clamp(u * 1.2)) + idle; fitHip(a, p); p.hipDy = min(p.hipDy, lerp(0.086 * H - P.hipY, 0, k((u - 0.05) / 0.4)) + 0.0 * 0) ; if (p.hipDy > 0.2) p.hipDy = 0.2;
  } else if (mode === 'cab') { // Nana in the truck: climbs on the side step, sits on the bench, drives, steps down on the far side
    a.rootFn(t, a.R); const R = a.R; p.x = R.x; p.z = R.z; p.yaw = R.h; const ry = C.nanaRootY(t); p.y = ry ?? gY(R.x, R.z); a.dyn.fwd = [0, 0]; const k = (x) => smooth(clamp(x)); const fwd = [sin(R.h), cos(R.h)], lft = [cos(R.h), -sin(R.h)];
    const floorFoot = (i, o) => { o.x = R.x + fwd[0] * 0.3 + lft[0] * (i === 0 ? 0.1 : -0.1); o.z = R.z + fwd[1] * 0.3 + lft[1] * (i === 0 ? 0.1 : -0.1); o.y = p.y; };
    if (nst.mode === 'seat') { for (let i = 0; i < 2; i++) { floorFoot(i, p.foot[i]); p.foot[i].yaw = R.h; p.foot[i].pitch = 0; p.legPole[i] = [0, 1, 0.15]; } p.hipDy = 0.086 * H + 0.03 - P.hipY + (P.hipY - 0.34 * 1.0 * 0) ; p.hipDy = (C.TRUCK_SEAT.y - 0.16) + 0.105 - P.hipY; p.tPitch = 0.04 + idle; }
    else { const climb = nst.mode === 'climb'; const u = nst.k; const step = climb ? C.TR_STEP_W : [C.NANA_EXIT[0], C.NANA_EXIT[1] + 0.4]; const gr = (x, z) => gY(x, z);
      const start = climb ? C.TR_DOOR_W : null; for (let i = 0; i < 2; i++) { const f = p.foot[i]; floorFoot(1 - i, v3); const ta = climb ? (i === 0 ? 0.05 : 0.4) : (i === 0 ? 0.35 : 0.0), tb = climb ? (i === 0 ? 0.4 : 0.85) : (i === 0 ? 0.8 : 0.45); const w = climb ? k((u - ta) / (tb - ta)) : 1 - k((u - ta) / (tb - ta));
        const g0 = climb ? C.TR_DOOR_W : C.NANA_EXIT; const gx = g0[0] + 0.0 * i, gz = g0[1] + (i === 0 ? 0.0 : 0.0); const onStep = i === 0 ? (climb ? k((u - 0.05) / 0.3) * (1 - k((u - 0.6) / 0.35)) : k((u - 0.35) / 0.3) * (1 - k((u - 0.8) / 0.2))) : 0;
        f.x = lerp(gx, v3.x, w); f.z = lerp(gz, v3.z, w); f.y = lerp(gr(gx, gz), v3.y, w); if (i === 0) { f.x = lerp(f.x, step[0], onStep); f.z = lerp(f.z, step[1], onStep); f.y = lerp(f.y, C.TRUCK_SEAT.stepH + gr(step[0], step[1]), onStep); } f.y += (w > 0.02 && w < 0.98 ? 0.1 * sin(PI * w) : 0); f.yaw = R.h; f.pitch = 0; p.legPole[i] = [0, 1, 0.15]; }
      p.tPitch = 0.12 * sin(PI * u) + idle; fitHip(a, p); p.hipDy = min(p.hipDy, 0.0); if (nst.mode === 'climb' && u > 0.65) p.hipDy = min(p.hipDy, lerp(0, (C.TRUCK_SEAT.y - 0.16) + 0.105 - P.hipY, k((u - 0.65) / 0.35))); }
  } else if (mode === 'ride' || mode === 'board') {
    const u = C.SEAT[nm]; const bw = boardW; const sdH = P.hipY;
    if (!a.seat) { // seated feet straddle the rider in front (sled frame)
      const fu = u + (nm === 'Nana' ? 0.3 : nm === 'Juno' ? 0.27 : nm === 'Bo' ? 0.2 : 0.24), fv = nm === 'Nana' ? 0.19 : nm === 'Juno' ? 0.17 : nm === 'Bo' ? 0.13 : 0.15;
      a.seat = { feet: [{ u: fu, v: -fv }, { u: fu, v: fv }], t0: bw.sit[0], t1: bw.sit[1], hip0: null };
    }
    const S = a.seat; const fy = C.SLED.deck + 0.012;
    if (mode === 'ride') {
      sledPoint(_sf, u, 0, C.SLED.deck, v2); p.x = v2.x; p.y = v2.y; p.z = v2.z; ensureStart(a, S); p.yaw = lerpAng(S.start.root.h, _sf.psi, smooth(clamp((t - S.t0 - 0.4) / BOARD_YAW_T))); p.hipDy = 0.086 * H - P.hipY;
      for (let i = 0; i < 2; i++) { const f = S.feet[i]; sledPoint(_sf, f.u, f.v, fy, v3); const q = p.foot[i]; q.x = v3.x; q.z = v3.z; q.y = v3.y; q.yaw = _sf.psi + (i === 0 ? 0.12 : -0.12); q.pitch = 0; p.legPole[i] = [0, 1, 0.15]; }
      a.dyn.fwd = [0, 0]; rideDynamics(a, t, p);
    } else { // step over the rail, turn and sit: explicit foot arcs onto the deck, the hip follows
      const T0 = S.t0, T1 = S.t1; const tt = t - T0;
      ensureStart(a, S);
      const k = (x) => smooth(clamp(x)); const hv = lerp(S.start.v, -0.34, k(tt / 0.6)); const v = tt < 0.6 ? hv : tt < 1.3 ? lerp(-0.34, -0.1, k((tt - 0.6) / 0.7)) : lerp(-0.1, 0, k((tt - 1.3) / 0.9));
      const hu = lerp(S.start.u, u, k((tt - 0.5) / 1.5));
      sledPoint(_sf, hu, v, 0, v2); p.x = v2.x; p.z = v2.z; { sledPoint(_sf, hu, v, C.SLED.deck, v4); const ins = clamp(deckAt(_sf, p.x, p.z) / (0.9 * C.SLED.deck)); p.y = lerp(gY(p.x, p.z), v4.y, ins); }
      const y0 = S.start.root.h; p.yaw = lerpAng(y0, _sf.psi, k((tt - 0.4) / BOARD_YAW_T));
      const arc = (i, ta, tb) => { const f = S.feet[i], st = S.start.feet[i]; const w = k((t - ta) / (tb - ta)); sledPoint(_sf, f.u, f.v, fy, v3); const q = p.foot[i]; q.x = lerp(st.x, v3.x, w); q.z = lerp(st.z, v3.z, w); q.y = lerp(st.y, v3.y, w) + (t > ta && t < tb ? 0.2 * sin(PI * clamp((t - ta) / (tb - ta))) : 0); q.yaw = lerpAng(st.yaw, _sf.psi + (i === 0 ? 0.12 : -0.12), w); q.pitch = 0; };
      arc(0, T0 + 0.05, T0 + 0.6); arc(1, T0 + 0.75, T0 + 1.3);
      const want = lerp(sdH * 0.99, 0.086 * H, k((tt - 1.15) / (T1 - T0 - 1.15))) - P.hipY; p.hipDy = 0; p.tPitch = 0;
      fitHip(a, p); p.hipDy = min(want, p.hipDy);
      { const tn = tt * 2.0 / max(0.5, T1 - T0); p.tPitch = 0.28 * sin(PI * clamp((tn - 0.1) / 1.6)) + 0.1 * k((tn - 1.2) / 0.8) * (1 - k((tn - 1.9) / 0.1)); } a.dyn.fwd = [0, 0];
    }
    p.tPitch += idle; p.tRoll += 0.02 * sway;
  } else { // walking / standing person: root track + exact footfalls
    a.rootFn(t, a.R); const R = a.R; p.x = R.x; p.z = R.z; p.yaw = R.h; p.y = gY(R.x, R.z);
    if (t > 284) { sledFrame(t, _sf); p.y += deckAt(_sf, R.x, R.z); }
    a.rootFn(t + 0.06, tmpR); const x1 = tmpR.x, z1 = tmpR.z, h1 = tmpR.h; a.rootFn(t - 0.06, tmpR); const sp = hypot(x1 - tmpR.x, z1 - tmpR.z) / 0.12; a.speed = sp; { let acc = 0, wsum = 0; for (let k = -8; k <= 8; k++) { const dd = k * 0.2, w = 9 - abs(k); a.rootFn(t + dd + 0.05, tmpR); const ha = tmpR.h; a.rootFn(t + dd - 0.05, tmpR); acc += w * abs(angDiff(ha, tmpR.h) / 0.1); wsum += w; } a.turn = 2.6 * acc / wsum; }
    const fwdx = sin(R.h), fwdz = cos(R.h);
    for (let i = 0; i < 2; i++) {
      footAt(a.plan, i, t, _fp); const f = p.foot[i]; f.x = _fp.x; f.z = _fp.z; f.yaw = _fp.yaw; f.pitch = 0; let y = gY(_fp.x, _fp.z); if (t > 284) y += deckAt(_sf, _fp.x, _fp.z); f.y = y + _fp.lift;
      a.dyn[i] = (f.x - R.x) * fwdx + (f.z - R.z) * fwdz;
    }
    a.dyn.fwd = [a.dyn[0], a.dyn[1]];
    p.lean = clamp(sp * 0.07, 0, 0.1); if (nm === 'Juno' && t < C.T_PARK0) { const ps = pullState(t, _psH); const cm = calmOf(a, t); p.lean = lerp(p.lean, 0.085 + 0.03 * ps.tug, ps.sw * (0.35 + 0.65 * cm) * (1 - env(t, 5.0, 6.2, 0.4, 0.5))); } // no extra lean past lane post 3 (5.0-6.2 s) p.tYaw = clamp((a.dyn[0] - a.dyn[1]) * 0.5, -0.04, 0.04) * (a.kind === 'nana' ? 0.25 : 1); p.pYaw = -p.tYaw * 0.5; p.tPitch = 0.02 + idle + sp * 0.03; p.roll = 0.018 * sway * (1 - min(1, sp)); p.tRoll = -p.roll * 0.6;
    if (a.name === 'Poppy' || a.name === 'Juno') { // jumps (day 10) and the twirl hop
      let J = jumpAt(t, 183.4) + jumpAt(t, 184.3);
      if (nm === 'Poppy' && t < C.T_PARK0) { const bb = bi(t), fr = bb - floor(bb); if (floor(bb) % 4 === 3 && fr < 0.7) J += 0.028 * smooth(a.speed / 0.4 - 0.3) * calmOf(a, t) * (1 - env(t, 152.6, 158.2, 0.4, 0.4)) * sin(PI * fr / 0.7); } // a skip-hop on every fourth beat while she walks
      a.hopY = J;
    }
    fitHip(a, p);
    if ((nm === 'Juno' || nm === 'Poppy') && t < C.T_PARK0) p.hipDy -= 0.014 * H * joyW(a, t) * calmOf(a, t) * (nm === 'Juno' ? 1 - env(t, 5.0, 6.2, 0.4, 0.5) : 1 - env(t, 152.6, 158.2, 0.4, 0.4)) * abs(sin(PI * bi(t))); // a bounce on every beat (knees bend; feet stay planted)
    if (a.riseAt) { const r = a.riseAt(t); if (r > 0) { p.hipDy += 0.05 * r; for (let i = 0; i < 2; i++) p.foot[i].y += 0.035 * r; } }
    if (a.crouchAt) { const cr = a.crouchAt(t); if (cr > 0) { p.hipDy -= 0.2 * H * cr; p.tPitch += 0.55 * cr; } }
    if (a.hopY) { const hop = max(0, a.hopY); p.hipDy += a.hopY; for (let i = 0; i < 2; i++) p.foot[i].y += hop * 0.85; }
    // Poppy's twirl: handled by the track's heading? (the yaw is added here as a pure function of time)
    if (a.name === 'Poppy') { const tw = smooth(ramp(t, 154.0, 155.4)); if (tw > 0 && tw < 1) p.yaw += 0; }
    // the sit phase before the ride is handled in the 'sit' mode
  }
  if (nm === 'Poppy' && mode === 'walk') { let w = 0; for (let d = 0; d < 11; d++) w = max(w, env(t, D.ORD[d] - 0.35, D.ORD[d] + 0.1, 0.3, 0.4)); p.tPitch += 0.16 * w; }
  // ---------------- face
  const blink = blinkOf(t, a); p.blink = blink; let open = 0;
  if (a.kind === 'child' || a.kind === 'nana') { open = max(env(t, 252.5, 254.7, 0.4, 0.5), env(t, 299.4, 301.4, 0.25, 0.8)) * 0.85; if (t > 301.4) open = 0.6 * smooth((304.4 - t) / 3); }
  p.open = open; p.smile = a.smile0 + 0.3 * open + 0.06 * sin(TAU * t / 5 + a.seed * 7);
  const jw = (nm === 'Juno' || nm === 'Poppy' || nm === 'Bo') && (mode === 'walk' || mode === 'bo') ? joyW(a, t) : 0;
  if (jw > 0) { const lg = Math.pow(max(0, sin(TAU * t / (4.1 + 1.7 * a.seed) + a.seed * 11)), 4); p.open = max(p.open, jw * 0.6 * lg); p.smile = min(1, p.smile + jw * (0.3 + 0.12 * lg)); }
  // ---------------- lurch at the stop: everyone reacts
  if (t >= D.RIDE_T1 - 0.2 && t < D.RIDE_T1 + 1.6 && (mode === 'ride' || mode === 'bo')) { const dly = { Bo: 0.0, Poppy: 0.07, Juno: 0.12, Nana: 0.0 }[nm]; const u = t - D.RIDE_T1 - dly; const l = nm === 'Nana' ? (u < 0 || u > 0.34 ? 0 : sin(PI * u / 0.34) * 0.07) : u < 0 ? 0 : sin(PI * min(1, u / 0.9)) * 0.14 * exp(-u * 0.7); p.tPitch += l + (u > 0.2 ? 0.05 * sin(TAU * 2.2 * u) * exp(-u * 1.5) : 0); p.hPitch += 0.0; }
  if (nm === 'Nana' && t > 299.6) { const w = env(t, 299.95, 301.1, 0.1, 0.25); p.tRoll *= 1 - w; p.roll *= 1 - w; p.tPitch = lerp(p.tPitch, 0.0, w); p.lean *= 1 - w; }
  // ---------------- gaze (sets the head and eyes)
  const hipW = p.y + P.hipY + p.hipDy; applyGaze(a, t, p, hipW);
  if (nm === 'Bo' && mode === 'bo' && t < C.T_PARK0) p.hYaw = clamp(p.hYaw, -0.95, 0.95); // turns to Juno, Poppy and the lens, but stays inside 90 deg of the chest
  if (jw > 0) { const hb = abs(sin(PI * bi(t))); p.hPitch -= (nm === 'Juno' ? 0.12 : 0.04) * jw; p.hPitch += 0.03 * jw * hb; p.hRoll += 0.05 * jw * sin(TAU * bi(t) / 2 + a.seed * 6); if (nm === 'Bo') p.tPitch += 0.03 * jw * hb; }
  if (a.kind === 'nana') { p.tPitch += 0.32 * env(t, 253.9, 257.0, 0.4, 0.6); }
  if (a.kind === 'nana') { p.hPitch = Math.min(p.hPitch, 0.1); if (t > 299.4 && t < 301.6) { p.hPitch = 0; p.hRoll = 0; p.hYaw = 0; } }
  if (boardW && t > boardW.sit[0] - 5.0 && mode !== 'bo' && mode !== 'bostep') { const lq = 0.5 + 1.5 * (1 - Math.tanh(2.2 * ramp(t, boardW.sit[0] - 5.0, boardW.sit[0])) / Math.tanh(2.2)); p.hYaw = clamp(p.hYaw, -lq, lq); } if ((mode === 'ride' || mode === 'bo' || mode === 'board') && !(mode === 'bo' && t < C.T_PARK0)) { p.hYaw = clamp(p.hYaw, -0.5, 0.5); { const f = 1 - 0.8 * env(t, D.RIDE_T0 - 0.5, D.RIDE_T1, 1.5, 1.5); p.hYaw *= f; p.tYaw *= f; } }
  if (fig.b.skirt) { const seatK = mode === 'ride' ? 1 : mode === 'bo' ? 1 : mode === 'board' ? smooth((t - boardW.sit[0] - 1.0) / 0.8) : mode === 'cab' ? (nst.mode === 'seat' ? 1 : nst.mode === 'climb' ? smooth((nst.k - 0.7) / 0.3) : smooth(1 - nst.k * 2)) : mode === 'bostep' ? 1 - smooth((t - C.BO_STEP[0] - 0.1) / 0.5) : 0; fig.b.skirt.scale.y = 1 - 0.78 * seatK; fig.b.skirt.updateMatrix(); a.seatK = seatK; }
  fig.body(p);
  // ---------------- arms: base (rest/swing) blended with clips, world targets
  for (let s = 0; s < 2; s++) {
    const tg = a.handBase[s];
    if (mode === 'cab') { const sg = s === 0 ? 1 : -1; tg.set(sg * 0.1 * H, P.hipY + 0.17 * H, P.torso.rz + 0.2 * H); }
    else if (mode === 'ride' || mode === 'bo' || mode === 'board' || mode === 'bostep') { const sg = s === 0 ? 1 : -1; if (nm === 'Bo') tg.set(sg * (P.torso.rx * 0.9), P.hipY + 0.05 * H, P.torso.rz * 1.15 + 0.07 * H); else tg.set(sg * (P.torso.rx + P.handR), P.hipY + 0.04 * H, P.torso.rz * 0.8 + 0.05 * H); }
    else restHand(a, s, t, tg);
    if (jw > 0 && nm === 'Bo') { const up = boJoyHand(a, t, s, v1); tg.lerp(v1, up * jw); }
    if (jw > 0 && mode === 'walk' && (nm === 'Poppy' || nm === 'Juno')) { // arms of joy: Poppy waves with her right hand to Bo (every other bar) and swings wide; Juno's free left hand waves on the beat
      const b = bi(t), bar = floor(b / 8), wv = nm === 'Poppy' ? (s === 1 ? ((bar % 2) ? smooth(((b / 8 - bar) * 8) / 1.2) * smooth((8 - (b / 8 - bar) * 8) / 1.2) : 0) : 0) : (s === 0 ? smooth(0.5 + 1.4 * sin(TAU * b / 16 + a.seed * 6)) : 0);
      const wv2 = wv * smooth((kidGap(t) - 0.9) / 0.4) * (nm === 'Juno' ? 1 - env(t, 123.6, 126.2, 0.4, 0.4) : 1 - env(t, 152.6, 158.2, 0.4, 0.4)); // (Poppy: none at the deck pole, 153-158 s) (Juno: no wave beside the hay bale at 124-126 s) // no waving into the other kid
      if (wv2 > 0.001) { const w = sin(TAU * b + a.seed * 4); Lc(a, s, 0.42 + 0.16 * w, 0.58 + 0.1 * abs(w), 0.22, v1); tg.lerp(v1, wv2 * jw); } else if (nm === 'Poppy') tg.z += clamp(-a.dyn.fwd[s] * 0.9, -0.005, 0.1) * jw * (1 - env(t, 152.6, 158.2, 0.4, 0.4));
    }
    let wsum = 0, pw = 0; p.palm[s] = null;
    for (const c of a.clips[s]) { if (t < c.t0 - c.fi || t > c.t1 + c.fo) continue; const w = env(t, c.t0, c.t1, c.fi, c.fo); if (w <= 0) continue; c.fn(t, v1, s); tg.lerp(v1, w); wsum = max(wsum, w); }
    { const sg = s === 0 ? 1 : -1; const up = clamp((tg.y - (P.shY - 0.25 * P.AL)) / (0.5 * P.AL), 0, 1); const pc = [-sg * 0.8, -0.35 - 0.1 * up, 0.35 + 0.2 * up]; // default: hanging hands face the thigh, raised hands show the palm forward
      for (const c of a.clips[s]) { if (!c.palm || t < c.t0 - c.fi || t > c.t1 + c.fo) continue; const w = env(t, c.t0, c.t1, c.fi, c.fo); if (w <= 0) continue; const q = c.palm(t, s); for (let i = 0; i < 3; i++) pc[i] += (q[i] - pc[i]) * w; } p.palm[s] = pc; }
    if (mode === 'walk' || mode === 'cab') { a.guardZ0 = tg.z; tg.z = max(tg.z, lerp(-0.012 * H, 0.03 * H, clamp(wsum))); }
    p.stick[s] = null;
    if (nm === 'Bo' && (mode === 'bo' || mode === 'ride' || mode === 'walk' || mode === 'board')) { const st = {}; if (a.tapState(t, s, st) && st.w > 0.02) { const g = P.H * 0 + a.fig.S.stickLen * 0.88; v3.set(st.tip[0] - st.dir[0] * g, st.tip[1] - st.dir[1] * g, st.tip[2] - st.dir[2] * g); tg.lerp(v3, st.w); dirW(a, st.dir[0], st.dir[1], st.dir[2], v2); p.stick[s] = [v2.x, v2.y, v2.z]; p.palm[s] = [-0.2, -0.3, 0.9]; a.tapW = st.w; a.lastTap = t; } }
    if (nm === 'Nana' && s === 1) { const up = smooth((t - 241.6) / 1.0) * (t < 290 ? 1 : 0); const cond = up > 0 ? 1 : 0; if (t >= 101.0 && t < 290.0) { dirW(a, 0.12 * up, lerp(-1, 0.85, up), lerp(0.35, 0.5, up), v2); p.stick[1] = [v2.x, v2.y, v2.z]; } }
    if (a.kind === 'child') tg.y = Math.min(tg.y, P.shY + 0.11); // the children's hands stay within shoulder + 0.15 m
    fig.toWorld(tg.x, tg.y, tg.z, v1); p.hand[s].x = v1.x; p.hand[s].y = v1.y; p.hand[s].z = v1.z;
  }
  fig.limbs(p); poseProps(a, t);
  if (nm === 'Bo') for (let pass = 0; pass < 2; pass++) { let any = false; for (let s2 = 0; s2 < 2; s2++) { const g = a.tipGap[s2]; if (g !== null && abs(g) > 0.002 && p.stick[s2]) { p.hand[s2].x -= a.tipNormal[s2].x * g; p.hand[s2].y -= a.tipNormal[s2].y * g; p.hand[s2].z -= a.tipNormal[s2].z * g; any = true; } } if (!any) break; fig.limbs(p); poseProps(a, t); }
}
const exp = Math.exp;
function rideDynamics(a, t, p) {
  sledFrame(t - 0.12, _sf2); sledFrame(t + 0.12, _sf3); sledFrame(t, _sf);
  const v0 = hypot(_sf.x - _sf2.x, _sf.z - _sf2.z) / 0.12, v1_ = hypot(_sf3.x - _sf.x, _sf3.z - _sf.z) / 0.12; const acc = (v1_ - v0) / 0.12; const r = angDiff(_sf3.psi, _sf2.psi) / 0.24; const sp = (v0 + v1_) / 2;
  if (t >= D.RIDE_T0 - 0.3) { const on = smooth(ramp(t, D.RIDE_T0 - 0.3, D.RIDE_T0 + 0.5)); p.tRoll += -clamp(r * sp * 0.03, -0.14, 0.14) * on; p.tPitch += -clamp(acc * 0.022, -0.2, 0.2) * on; p.y += 0.007 * sin(TAU * (1.4 + 0.4 * a.seed) * t + a.seed * 9) * clamp(sp / 3, 0, 1); }
}
function exposeHero(a, t) { updateHero(a, t, true); }

// ================================================================================================ pipers and drummers
const PIPE = { lowerEnd: 214.8, upEnd: 216.8 };
function makePipers() {
  const out = [];
  for (let i = 0; i < 11; i++) {
    const fig = makePiper(i); const trk = C.pipersT[i]; const a = makeActor('Piper' + (i + 1), fig, { rootFn: (t, o) => trk.at(t, o), plan: C.PLANS_P[i], kind: 'piper', id: 'piper' + (i + 1), group: 11, visibleFrom: 214.76, hxFoot: 0.085 * PIPER_SPEC(i).H * 1.1 });
    a.i = i; a.beatOff = (hash(11, i) - 0.5) * 0.08; a.energy = 0.86 + 0.28 * hash(11, i, 2); out.push(a);
  }
  return out;
}
function makeDrummers() {
  const out = [];
  for (let i = 0; i < 12; i++) {
    const fig = makeDrummer(i); const trk = C.drummersT[i]; const a = makeActor('Drummer' + (i + 1), fig, { rootFn: (t, o) => trk.at(t, o), plan: C.PLANS_D[i], kind: 'drummer', id: 'drummer' + (i + 1), group: 12, visibleFrom: 249.4, hxFoot: 0.085 * DRUMMER_SPEC(i).H * 1.1 });
    a.i = i; a.off = (hash(12, i) - 0.5) * 0.04; a.energy = 0.88 + 0.24 * hash(12, i, 3); a.drum = fig.S.drum; a.tipG = fig.S.stickTip; out.push(a);
  }
  return out;
}
const bi = (t) => (t - D.PHASE) / D.PERIOD;
function bodyMarch(a, t, p, march0, march1) {
  const P = a.P, H = P.H; a.rootFn(t, a.R); const R = a.R; p.x = R.x; p.z = R.z; p.yaw = R.h; p.y = gY(R.x, R.z);
  a.rootFn(t + 0.06, tmpR); const x1 = tmpR.x, z1 = tmpR.z; a.rootFn(t - 0.06, tmpR); const sp = hypot(x1 - tmpR.x, z1 - tmpR.z) / 0.12; a.speed = sp; a.turn = abs(angDiff(atan2(x1 - tmpR.x, z1 - tmpR.z), R.h)) * 0; const fwdx = sin(R.h), fwdz = cos(R.h);
  for (let i = 0; i < 2; i++) { footAt(a.plan, i, t, _fp); const f = p.foot[i]; f.x = _fp.x; f.z = _fp.z; f.yaw = _fp.yaw; f.pitch = 0; f.y = gY(_fp.x, _fp.z) + _fp.lift; a.dyn[i] = (f.x - R.x) * fwdx + (f.z - R.z) * fwdz; }
  a.dyn.fwd = [a.dyn[0], a.dyn[1]];
  p.lean = clamp(sp * 0.05, 0, 0.08); p.tYaw = clamp((a.dyn[0] - a.dyn[1]) * 0.6, -0.06, 0.06); p.pYaw = -p.tYaw * 0.5;
  fitHip(a, p); return sp;
}
const _lipW = V(), _fifeW = V(), _fd = V();
function updatePiper(a, t) {
  const p = a.p, P = a.P, fig = a.fig, H = P.H; const vis = t >= a.visibleFrom; a.visible = vis; fig.group.visible = vis; if (!vis) { fig.group.position.set(0, -50, 40); return; }
  p.hipDy = 0; p.lean = 0; p.roll = 0; p.pYaw = 0; p.tPitch = 0; p.tRoll = 0; p.tYaw = 0; p.hYaw = 0; p.hPitch = 0; p.hRoll = 0; p.legPole[0] = p.legPole[1] = null; p.smile = 0.66; p.open = 0;
  const sp = bodyMarch(a, t, p); const playing = t >= 216.4; const sway = sin(TAU * (bi(t) + a.beatOff * 3) / 2) * 0.05 * a.energy * (t > 249.4 && t < 287 ? 0.5 : 1);
  const bounce = abs(sin(PI * (bi(t) + a.beatOff * 2))); p.hipDy -= 0.012 * H * bounce * (sp > 0.1 ? 1 : 0.7); p.roll = sway * 0.6 * (sp > 0.2 ? 0.3 : 1); p.tRoll = -p.roll * 0.8; p.tPitch += 0.02 + 0.015 * sin(TAU * t / 3.3 + a.seed * 6);
  // the fife: raised to the lips, or carried low during the march in
  const lam = smooth(ramp(t, PIPE.lowerEnd, PIPE.upEnd)); const F = fig.b.fife; const lip = fig.S.lipPt; if (!F.userData.rest) F.userData.rest = F.position.clone();
  F.position.copy(F.userData.rest); F.position.z += 0.008 * lam; F.position.y += (1 - lam) * ((P.hipY + 0.2 * H) - lip[1]); F.position.z += (1 - lam) * (0.2 * H - lip[2]);
  p.blink = blinkOf(t, a); applyGaze(a, t, p, p.y + P.hipY + p.hipDy); p.hPitch += 0.06 * lam; p.hYaw *= 0.7;
  fig.body(p);
  // hands on the fife: left hand near the mouthpiece (slides a little), right farther along
  const dir = fig.S.fifeDir, sl = 0.012 * sin(TAU * t * 0.4 + a.seed * 5);
  for (let s = 0; s < 2; s++) { const dd = (s === 0 ? 0.085 * H + 0.03 : 0.125 * H + 0.03) + sl; v1.set(dir[0] * dd, dir[1] * dd, dir[2] * dd); F.localToWorld(v1); p.hand[s].x = v1.x; p.hand[s].y = v1.y - 0.012 * H; p.hand[s].z = v1.z; }
  p.armPole[0] = null; fig.limbs(p);
}
function drumTimes(a, t) { // lift heights (m) of the right and left stick above the drum head; zero exactly at the hit times
  const H = a.P.H, A = 0.13 * H * a.energy; const per = D.PERIOD;
  const f = (ph, pr, amp) => { const x = (t - D.PHASE - a.off - ph) / pr; const u = x - floor(x); return amp * 4 * u * (1 - u); };
  const gR = f(0, per, A), gL = f(per / 2, per, A);
  let r = gR, l = gL;
  const ACC = D.beat(420); // 253.775: the unison TWELVE accent
  if (t >= 253.17 && t < ACC) {
    if (t < 253.45) { r = f(0, per / 2, 0.045 * H); l = f(per / 4, per / 2, 0.045 * H); }
    else { const u = (t - 253.45) / (ACC - 253.45); r = l = 0.2 * H * sin(PI * u); }
  } else if (t >= ACC && t < ACC + 0.4) l = gL * smooth((t - ACC) / 0.35);
  if (t >= 286.5 && t < 293.5) {
    const th = 287.6 + a.i * per / 3, hold = 0.2 * H; const rest = 0.02 * H;
    const blend = smooth((t - 286.5) / 0.5); let rr, ll;
    if (t < th - 0.5) { rr = lerp(gR, rest, blend); } else if (t < th) { const u = (t - (th - 0.5)) / 0.5; rr = 0.16 * H * 4 * u * (1 - u) + rest * (1 - u) * 0; } else if (t < th + 0.3) rr = 0.05 * H * sin(PI * (t - th) / 0.3); else rr = 0;
    ll = lerp(gL, rest, blend);
    if (t >= 290.0) { const u = smooth((t - 290.0) / 0.6); rr = lerp(rr, hold, u); ll = lerp(ll, hold, u); }
    if (t >= 293.0) { const w = smooth((t - 293.0) / 0.5); rr = lerp(hold, gR, w); ll = lerp(hold, gL, w); }
    r = rr; l = ll;
  }
  return [r, l];
}
const sfD = V(), sfDir = V(), sfHead = V(), sfAx = V(), sfTip = V(), sfHand = V();
function updateDrummer(a, t) {
  const p = a.p, P = a.P, fig = a.fig, H = P.H; const vis = t >= a.visibleFrom; a.visible = vis; fig.group.visible = vis; if (!vis) { fig.group.position.set(0, -50, 40); return; }
  p.hipDy = 0; p.lean = 0; p.roll = 0; p.pYaw = 0; p.tPitch = 0; p.tRoll = 0; p.tYaw = 0; p.hYaw = 0; p.hPitch = 0; p.hRoll = 0; p.legPole[0] = p.legPole[1] = null; p.smile = 0.66; p.open = 0;
  const sp = bodyMarch(a, t, p); const bounce = abs(sin(PI * (bi(t) + a.off * 2)));
  p.hipDy -= 0.012 * H * bounce * (sp > 0.1 ? 1 : 0.6); p.roll = 0.02 * sin(TAU * bi(t) / 2 + a.seed * 4) * (sp > 0.2 ? 0.4 : 1); p.tRoll = -p.roll * 0.7; p.tPitch += 0.03 + 0.012 * sin(TAU * t / 3.3 + a.seed * 6);
  p.blink = blinkOf(t, a); applyGaze(a, t, p, p.y + P.hipY + p.hipDy); p.hYaw *= 0.7; fig.body(p);
  // sticks: V shaped, tips on the drum head at the hit times
  const [rl, ll] = drumTimes(a, t); const d = a.drum; const tilt = d.tilt, dh = d.h, dr = d.r; const ax = [0, cos(tilt), sin(tilt)]; const hS = dh / 2 + 0.012 * H; const hc = [0, d.c[1] + ax[1] * hS, d.c[2] + ax[2] * hS];
  for (let s = 0; s < 2; s++) {
    const sg = s === 0 ? 1 : -1, lift = s === 0 ? ll : rl;
    sfTip.set(sg * 0.42 * dr, hc[1] + ax[1] * lift, hc[2] + ax[2] * lift);
    sfDir.set(-sg * 0.28, -0.5 + lift / H * 2.6, 0.83).normalize(); sfHand.copy(sfTip).addScaledVector(sfDir, -a.tipG);
    fig.toWorld(sfHand.x, sfHand.y, sfHand.z, v1); p.hand[s].x = v1.x; p.hand[s].y = v1.y; p.hand[s].z = v1.z;
    fig.toWorld(sfTip.x, sfTip.y, sfTip.z, v2); v3.copy(v2).sub(v1).normalize(); p.stick[s] = [v3.x, v3.y, v3.z];
  }
  fig.limbs(p);
  for (let s = 0; s < 2; s++) { // the real tip (after IK) above the head surface along the head normal
    const sd = p.stick[s]; v1.copy(fig.hand[s]).add(v4.set(sd[0], sd[1], sd[2]).multiplyScalar(a.tipG)); fig.toWorld(hc[0], hc[1], hc[2], v2); fig.toWorld(hc[0] + ax[0], hc[1] + ax[1], hc[2] + ax[2], v3); v3.sub(v2); v1.sub(v2); a.gaps[s] = v1.dot(v3);
  }
}

// ================================================================================================ the builder
let _inst = null;
const BOARD_YAW_T = 3.4; // the turn to face the sled is spread over board + the start of the ride (peak rate 1.5*delta/T)
function ensureStart(a, S) { const T0 = S.t0; if (!S.start) { S.start = { feet: [0, 1].map((k) => { footAt(a.plan, k, T0 - 0.01, _fp); return { x: _fp.x, z: _fp.z, yaw: _fp.yaw, y: gY(_fp.x, _fp.z) }; }), root: (() => { a.rootFn(T0 - 0.01, a.R); return { x: a.R.x, z: a.R.z, h: a.R.h }; })() }; sledFrame(T0, _sf2); sledUV(_sf2, S.start.root.x, S.start.root.z, _uv); S.start.u = _uv.u; S.start.v = _uv.v; } }
export function buildCast(ctx = {}) {
  const group = new THREE.Group(); group.name = 'cast';
  const heroes = buildHeroes(false); const pipers = ctx.marchers ? makePipers() : [], drummers = ctx.marchers ? makeDrummers() : [];
  const all = [heroes.Juno, heroes.Poppy, heroes.Bo, heroes.Nana, ...pipers, ...drummers];
  for (const a of all) group.add(a.fig.group);
  let sled = sledMesh(); const sledG = new THREE.Group(); sledG.add(sled); group.add(sledG);
  // rope: instanced capsules along a sagging line from the hitch to the free end
  const ropeGeo = new THREE.CylinderGeometry(ROPE_R, ROPE_R, 1, 8); ropeGeo.translate(0, 0.5, 0); const rope = new THREE.InstancedMesh(ropeGeo, ropeMat, ROPE_N); rope.frustumCulled = false; rope.castShadow = true; group.add(rope);
  { const cr = new THREE.Color('#d8303c'), cc = new THREE.Color('#f6ecd2'); for (let i = 0; i < ROPE_N; i++) rope.setColorAt(i, i % 2 ? cc : cr); rope.instanceColor.needsUpdate = true; } // candy twist
  // the WORLD builder may provide a nicer toboggan: swap it in when it exists (guarded dynamic import)
  import('./TwelveWorld.js').then((m) => { if (typeof m.makeToboggan === 'function') { try { const r = m.makeToboggan(); const g = r?.group || r; if (g && g.isObject3D) { if (g.userData?.rope) g.userData.rope.visible = false; if (g.userData?.handle) g.userData.handle.visible = false; sledG.remove(sled); sled = g; sledG.add(g); } } catch (e) { /* keep our sled */ } } }).catch(() => {});
  const q = new THREE.Quaternion(), e = new THREE.Euler(), m4 = new THREE.Matrix4(), pa = V(), pb = V(), sc = V();
  const ropeEnd = V(), hitch = V();
  const rp = Array.from({ length: ROPE_N + 1 }, () => V());
  const placeRope = (t) => {
    sledFrame(t, sledFr); sledPoint(sledFr, 1.1, 0, 0.36, hitch); // the sled's tow ring (the tip of the front curl)
    const J = heroes.Juno; let onSled = false;
    if (t < C.T_ROPE_DROP) ropeEnd.copy(J.fig.hand[1]);
    else if (t < C.T_ROPE_DROP + 0.5) { const u = (t - C.T_ROPE_DROP) / 0.5; sledPoint(sledFr, C.E_DECK[0], C.E_DECK[2], C.E_DECK[1] + ROPE_R, pb); ropeEnd.x = lerp(J.fig.hand[1].x, pb.x, smooth(u)); ropeEnd.z = lerp(J.fig.hand[1].z, pb.z, smooth(u)); ropeEnd.y = lerp(J.fig.hand[1].y, pb.y, u * u); }
    else { sledPoint(sledFr, C.E_DECK[0], C.E_DECK[2], C.E_DECK[1] + ROPE_R, ropeEnd); onSled = true; }
    const d = hypot(ropeEnd.x - hitch.x, ropeEnd.y - hitch.y, ropeEnd.z - hitch.z); const slack = max(0, C.SLED.rope * 1.05 - d); let sag = onSled ? 0 : clamp(0.55 * sqrt(slack * C.SLED.rope), 0, 0.5);
    let lat = 0, nxl = 0, nzl = 0; // the rope keeps its length (1.5 m): shorter spans bow (down and sideways, never into the snow), longer spans (planner spacing) go straight
    if (t < C.T_PARK0) { const ps = pullState(t, _psH), L = 1.5; let st = d < L ? sqrt(3 * max(d, 0.3) * (L - d) / 8) : 0; st = min(st, 0.4) * (1 - 0.65 * ps.sw * ps.tug) + 0.015; sag = st * 0.87; lat = st * 0.5; const hd = hypot(ropeEnd.x - hitch.x, ropeEnd.z - hitch.z) || 1; nxl = -(ropeEnd.z - hitch.z) / hd; nzl = (ropeEnd.x - hitch.x) / hd; } // pulled: gently taut, tighter on every step
    for (let i = 0; i <= ROPE_N; i++) {
      const u = i / ROPE_N; const q3 = rp[i];
      if (onSled) sledPoint(sledFr, lerp(1.1, C.E_DECK[0], u), 0.2 * sin(PI * u) + C.E_DECK[2] * u, lerp(0.36, C.E_DECK[1] + ROPE_R, u) + 0.012 * sin(PI * u), q3);
      else { q3.lerpVectors(hitch, ropeEnd, u); q3.y -= sag * 4 * u * (1 - u); q3.x += nxl * lat * 4 * u * (1 - u); q3.z += nzl * lat * 4 * u * (1 - u); const gy = gY(q3.x, q3.z) + ROPE_R + 0.008; if (t < D.RIDE_T0 - 2 && q3.y < gy) q3.y = gy; }
    }
    for (let i = 1; i <= ROPE_N; i++) { v1.subVectors(rp[i], rp[i - 1]); const len = max(1e-4, v1.length()); v1.multiplyScalar(1 / len); q.setFromUnitVectors(UPV, v1); sc.set(1, len, 1); m4.compose(rp[i - 1], q, sc); rope.setMatrixAt(i - 1, m4); }
    rope.instanceMatrix.needsUpdate = true;
  };
  const update = (t, camera) => {
    if (camera?.position) lens.copy(camera.position);
    updateHero(heroes.Poppy, t); updateHero(heroes.Juno, t); updateHero(heroes.Bo, t); updateHero(heroes.Nana, t);
    for (const a of pipers) updatePiper(a, t); for (const a of drummers) updateDrummer(a, t);
    sledFrame(t, sledFr); sledG.position.set(sledFr.x, sledFr.y, sledFr.z); sledG.rotation.set(-sledFr.pitch, sledFr.psi, 0, 'YXZ');
    placeRope(t);
  };
  const probe = (t) => {
    update(t, null); const members = [];
    for (const a of all) { const p = a.p; const hd = a.fig.b.head.getWorldPosition(v1); const mem = { yaw: round(p.yaw), id: a.id, group: a.group, kind: a.kind === 'nana' ? 'nana' : a.kind, name: a.name, pos: [round(p.x), round(p.y), round(p.z)], head: [round(hd.x), round(hd.y), round(hd.z)], visible: a.visible !== false, feet: [[p.foot[0].x, p.foot[0].y, p.foot[0].z].map(round), [p.foot[1].x, p.foot[1].y, p.foot[1].z].map(round)], contacts: {} };
      if (a.kind === 'drummer') { mem.contacts.tipGap = a.gaps.map(round); mem.contacts.drumLift = a.gaps.map(round); }
      { const hq = a.fig.b.head.getWorldQuaternion(qq); v4.set(0, 0, 1).applyQuaternion(hq); mem.contacts.headYaw = round(atan2(v4.x, v4.z)); mem.contacts.shoulderY = [a.fig.b.shL.getWorldPosition(v5).y, a.fig.b.shR.getWorldPosition(v5).y].map(round); }
      mem.contacts.hands = [a.fig.hand[0], a.fig.hand[1]].map((h) => [round(h.x), round(h.y), round(h.z)]); mem.contacts.reachErr = a.fig.reach.map(round);
      if (a.kind === 'piper') { const F = a.fig.b.fife; const lip = a.fig.S.lipPt; v2.set(0, 0, 0); F.localToWorld(v2); const dd = a.fig.b.head.localToWorld(v3.set(0, a.P.headC - a.P.neckY - 0.37 * a.P.hr, a.P.hr * 0.98)); mem.contacts.mouthpieceGap = round(v2.distanceTo(dd)); const f0 = a.fig.hand[0], f1 = a.fig.hand[1]; a.fig.b.head.localToWorld(v4.set(0, a.P.headC - a.P.neckY, 0)); mem.contacts.handFace = [round(f0.distanceTo(v4) - a.P.hr), round(f1.distanceTo(v4) - a.P.hr)]; }
      if (t > 254.2 && t < 257.4 && (a.name === 'Nana' || a.name === 'Poppy' || a.name === 'Juno')) mem.contacts.hugGap = [0, 1].map((h) => { let best = 9; for (const o of [heroes.Nana, heroes.Poppy, heroes.Juno]) { if (o === a) continue; const T = o.P.torso; const wp = o.fig.hand ? a.fig.hand[h] : null; v4.copy(wp); o.fig.toTorso(v4, v4); const q = hypot(v4.x / T.rx, (v4.y - T.cy) / T.ry, v4.z / T.rz); const d = (q - 1) * hypot(v4.x, v4.y - T.cy, v4.z) / q - a.P.handR; best = min(best, d); } return round(best); });
      { // ---- v2 probe fields
        const F = a.fig, b = F.b, H = a.P.H; mem.headFwd = [F.headFwd.x, F.headFwd.y, F.headFwd.z].map(round);
        mem.palm = [0, 1].map((i) => ({ c: [F.palmC[i].x, F.palmC[i].y, F.palmC[i].z].map(round), n: [F.palmN[i].x, F.palmN[i].y, F.palmN[i].z].map(round), roll: round(F.rollApplied[i]) }));
        b.shL.getWorldPosition(v1); b.shR.getWorldPosition(v2); v3.addVectors(v1, v2).multiplyScalar(0.5); v4.subVectors(v1, v2); v5.set(0, 1, 0); const fw = v4.cross(v5).normalize(); // torso forward (left x up)
        mem.contacts.handFwd = [0, 1].map((i) => round(v1.subVectors(F.hand[i], v3).dot(fw) / H));
        const at = []; const holder = (n) => n; if (a.name === 'Juno' && b.map) { const m = mapSt; at.push({ id: 'map', holder: 'handL', visible: m.ms > 0.05, unfold: round(m.uu), day: a.mapDay ?? 0, pos: (b.map.getWorldPosition(v1), [v1.x, v1.y, v1.z].map(round)) }); }
        if (a.name === 'Bo') at.push({ id: 'drum', holder: 'strap', visible: true, strap: 'rightShoulder' }, { id: 'stickL', holder: 'handL', tipGap: a.tipGap?.[0] ?? null }, { id: 'stickR', holder: 'handR', tipGap: a.tipGap?.[1] ?? null }, { id: 'tap', w: round(a.tapW ?? 0), last: round(a.lastTap ?? -1) });
        if (a.name === 'Nana') at.push({ id: 'baton', holder: 'handR', visible: t >= 101 && t < 290 }, { id: 'basket', holder: 'handL', visible: t >= C.NANA_BASKET_TAKEN - 0.5 && t < 289 }, { id: 'heart', holder: 'handR', visible: !!a.heartVis(t) });
        mem.attach = at; mem.mode = a.mode; if (a.nstMode) mem.nanaMode = a.nstMode;
        if (a.mode === 'ride' || a.mode === 'bo' || a.mode === 'board') { sledFrame(t, sledFr); const sd = {}; const q = (o) => { sledUV(sledFr, o.x, o.z, _uv); return [round(_uv.u), round(_uv.v), round(o.y - sledFr.y)]; };
          b.hip.getWorldPosition(v1); const kn = [b.knL.getWorldPosition(new THREE.Vector3()), b.knR.getWorldPosition(new THREE.Vector3())]; mem.seat = { hip: q(v1), knees: kn.map(q), feet: [0, 1].map((i) => q(F.hand ? { x: p.foot[i].x, y: p.foot[i].y, z: p.foot[i].z } : v1)), thighLow: round(v1.y - sledFr.y - 0.12 - 1.1 * 0.047 * H), halfWidthLimit: 0.305 }; }
      }
            members.push(mem); }
    sledFrame(t, sledFr); members.push({ id: 'toboggan', group: 0, kind: 'sled', pos: [round(sledFr.x), round(sledFr.y), round(sledFr.z)], head: [round(sledFr.x), round(sledFr.y + 0.2), round(sledFr.z)], visible: true, psi: round(sledFr.psi) });
    return { members };
  };
  _inst = { heroes, update, probe };
  return { group, update, probe };
}
const qq = new THREE.Quaternion(); const UPV = V(0, 1, 0); const round = (x) => Math.round(x * 1000) / 1000;
// ---------------------------------------------------------------- childPose for the cameras and the bird module (uses ghost figures: no side effect on the rendered poses)
let _ghost = null; const _cp = { t: -1, name: '' };
export function childPose(name, t) {
  const key = name === 'Nana' ? 'Nana' : name; if (!_ghost) _ghost = buildHeroes(true);
  const a = _ghost[key]; if (!a) return null; updateHero(a, t, true); const P = a.P; const hd = a.fig.b.head.getWorldPosition(new THREE.Vector3());
  const top = key === 'Nana' ? a.fig.b.head.localToWorld(new THREE.Vector3(0, P.headC - P.neckY + 1.1 * P.hr, -0.45 * P.hr)) : hd.clone().add(new THREE.Vector3(0, P.hr, 0));
  return { pos: [a.p.x, a.p.y, a.p.z], head: key === 'Nana' ? top.toArray() : hd.toArray(), handL: a.fig.hand[0].toArray(), handR: a.fig.hand[1].toArray() };
}
export const _debugInst = () => _inst;
