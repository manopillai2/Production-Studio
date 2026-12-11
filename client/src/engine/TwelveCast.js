// Episode 51 "The Twelve Days of Christmas": the CAST. Juno, Poppy, Bo, Nana, the eleven pipers, the twelve drummers, the toboggan, the hug, the ride.
// buildCast(ctx) -> { group, update(t, camera), probe(t) }; childPose(name, t) -> { pos, head, handL, handR } (head = the landing spot on the hat for Nana).
// Everything is a pure function of song time t (no state between frames); poses come from TwelveCastChoreo plans (tracks, exact footfalls) and the TwelveCastRig IK.
import * as THREE from 'three';
import * as D from './TwelveData.js';
import { Figure, makePose, solveLimb } from './TwelveCastRig.js';
import { makeJuno, makePoppy, makeBo, makeNana, makePiper, makeDrummer, PIPER_SPEC, DRUMMER_SPEC, hash } from './TwelveCastFigures.js';
import * as C from './TwelveCastChoreo.js';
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
const ropeMat = new THREE.MeshStandardMaterial({ color: '#f1e3c0', roughness: 0.8, metalness: 0 });
const ROPE_N = 12;

// ================================================================================================ small helpers shared by all people
const blinkOf = (t, a) => { const per = 3.1 + 2.2 * a.seed, ph = (t + a.seed * 9.7) % per; let b = 0; if (ph < 0.17) b = sin(PI * ph / 0.17); const ph2 = (t + a.seed * 4.1 + 1.3) % (per * 2.3); if (ph2 < 0.15 && a.seed > 0.4) b = max(b, sin(PI * ph2 / 0.15)); return b; };
const sledFr = { x: 0, y: 0, z: 0, psi: 0, pitch: 0 };
const _s = { x: 0, z: 0, psi: 0 };
/** the toboggan frame at time t: centre (x,y,z) of the deck, heading psi, pitch (nose up positive) */
export function sledFrame(t, out) {
  if (t >= D.RIDE_T0) rideSmooth(t, out); else { C.sledAt(t, _s); out.x = _s.x; out.z = _s.z; out.psi = _s.psi; }
  const yF = gY(out.x + sin(out.psi) * C.SLED.half, out.z + cos(out.psi) * C.SLED.half), yR = gY(out.x - sin(out.psi) * C.SLED.half, out.z - cos(out.psi) * C.SLED.half);
  out.y = (yF + yR) / 2 + (t >= D.RIDE_T0 ? 0.0 : 0.0); out.pitch = Math.atan2(yF - yR, 2 * C.SLED.half); return out;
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
  a.addClip = (side, t0, t1, fi, fo, fn) => { const c = { t0, t1, fi, fo, fn }; if (side === 2) { a.clips[0].push(c); a.clips[1].push(c); } else a.clips[side].push(c); return a; };
  a.look = (t0, t1, fn, fi = 0.7, fo = 0.7) => { a.looks.push({ t0, t1, fi, fo, fn }); return a; };
  return a;
}
const Lc = (a, s, ox, oy, oz, out) => out.set((s === 0 ? 1 : -1) * (a.P.sx + ox * a.P.AL), a.P.shY + oy * a.P.AL, oz * a.P.AL);
const w2t = (a, x, y, z, out) => { out.set(x, y, z); return a.fig.toTorso(out, out); };
/** the hanging resting hand, with the arm swing of the walk (opposite foot) */
function restHand(a, s, t, out) {
  const swing = clamp(-a.dyn.fwd[s] / a.P.AL * 0.9, -0.5, 0.5); const br = sin(TAU * t / 3.3 + s) * 0.012;
  Lc(a, s, 0.2 + br, -0.9, swing * 0.9 + 0.02, out); out.y += abs(swing) * 0.05 * a.P.AL; return out;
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
function gazeAngles(p, hx, hy, hz, tx, ty, tz, out) { const dx = tx - hx, dz = tz - hz, dy = ty - hy; const dist = max(0.3, hypot(dx, dz)); let rel = angDiff(atan2(dx, dz), p.yaw + p.pYaw); const ar = abs(rel); rel *= smooth((2.5 - ar) / 0.6); out.rel = rel; out.pit = -atan2(dy, dist); return out; }
function applyGaze(a, t, p, hip) {
  const P = a.P; const hx = p.x, hz = p.z, hy = hip + (P.headC - P.hipY) * 0.97;
  gazeAngles(p, hx, hy, hz, lens.x, lens.y, lens.z, gAng); let rel = gAng.rel, pit = gAng.pit;
  for (const L of a.looks) { const fi = max(L.fi, 1.5), fo = max(L.fo, 1.5); if (t < L.t0 - fi || t > L.t1 + fo) continue; const w = env(t, L.t0, L.t1, fi, fo); if (w <= 0) continue; L.fn(t, gh); gazeAngles(p, hx, hy, hz, gh.x, gh.y, gh.z, gAng); rel += (gAng.rel - rel) * w; pit += (gAng.pit - pit) * w; }
  { const calm = smooth(1 - (a.turn || 0) / 1.1); rel = 0.9 * Math.tanh(rel / 0.9) * calm; pit *= calm; }
  const lim = a.kind === 'child' || a.kind === 'nana' ? 1.15 : 0.9;
  const full = clamp(rel, -lim * 1.5, lim * 1.5); const tw = clamp(full * 0.3, -0.35, 0.35); p.tYaw += tw; const hv = clamp(full - tw, -lim, lim); p.hYaw = hv; p.hPitch = clamp(pit * 0.8, -0.5, 0.5) + 0.04;
  const left = clamp(rel - (p.tYaw + hv), -0.6, 0.6); p.gx = clamp(left * 1.6, -1, 1); p.gy = clamp(-(pit - p.hPitch) * 1.5, -0.8, 0.8); p.hRoll = -hv * 0.08;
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
  A.Bo = makeActor('Bo', figs.Bo, { rootFn: null, plan: null, kind: 'child', id: 'bo', group: 0, smile0: 0.7 });
  A.Nana = makeActor('Nana', figs.Nana, { rootFn: nx, plan: C.PLANS.Nana, kind: 'nana', id: 'nana', group: 12, visibleFrom: 249.4, hxFoot: figs.Nana.P.hx * 1.12 });
  const { Poppy, Juno, Bo, Nana } = A;
  // ---- delays (children react late, the littlest last)
  const dl = { Juno: 0.1, Poppy: 0.18, Bo: 0.32 };
  const both = (a, t0, t1, fn, fi = 0.3, fo = 0.3, d = dl[a.name] || 0) => a.addClip(2, t0 + d, t1 + d, fi, fo, fn);
  const one = (a, side, t0, t1, fn, fi = 0.3, fo = 0.3, d = dl[a.name] || 0) => a.addClip(side, t0 + d, t1 + d, fi, fo, fn);
  // ---- Poppy: counts every line (points, right hand), presses each sign on its ordinal word (right hand), first-line actions
  for (let v = 1; v <= 11; v++) for (let k = v; k >= 1; k--) { const ln = C.giftLine(v, k); one(Poppy, 1, ln[0] + 0.05, ln[1] - 0.25, pointFn(Poppy, (t, o) => GCv(k, o)), 0.3, 0.3); }
  for (let d = 1; d <= 11; d++) one(Poppy, 1, D.ORD[d - 1] - 0.55, D.ORD[d - 1] + 0.5, pressTarget(Poppy, d, D.ORD[d - 1]), 0.3, 0.35, 0);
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
  Juno.ropeHand = (t, out, s) => { Lc(Juno, 1, 0.2, -0.62, 0.42, out); };
  Juno.addClip(1, 0, C.T_ROPE_DROP, 0.01, 0.7, Juno.ropeHand);
  // Juno's rope hand puts the rope end on the sled front at the corner (park end), drops it at T_ROPE_DROP
  // ---- reveal, hug (day 12) and the ride: see the 'late' clips below
  addLate(A, both, one);
  // ---- gaze
  for (let d = 1; d <= 11; d++) {
    const ap = D.APPEAR[d]; const gift = D.GIFT[d - 1];
    Poppy.look(D.ORD[d - 1] - 1.0, D.ORD[d - 1] + 0.6, lookSign(d), 0.5, 0.4);
    Poppy.look(max(ap, D.ORD[d - 1] + 0.8), gift[1] - 0.3, lookGC(d), 0.7, 0.7);
    Juno.look(max(ap - 0.5, D.ORD[d - 1] - 0.3), gift[1], lookGC(d), 0.8, 0.8); Bo.look(max(ap, D.ORD[d - 1]) + 0.2, gift[1] + 0.2, lookGC(d), 0.8, 0.9);
  }
  for (let v = 2; v <= 11; v++) for (let k = v - 1; k >= 1; k--) { const ln = C.giftLine(v, k); Poppy.look(ln[0] + 0.1, ln[1] - 0.2, lookGC(k), 0.5, 0.5); if (k % 2) Juno.look(ln[0] + 0.3, ln[1] - 0.3, lookGC(k), 0.6, 0.6); if (k % 3 === 0) Bo.look(ln[0] + 0.5, ln[1] - 0.2, lookGC(k), 0.7, 0.7); }
  Juno.look(122, 130.5, (t, o) => { const n = cowPose(7, t).nose; o.set(n[0], n[1], n[2]); }, 0.8, 0.8);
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
  Nana.addClip(1, 289.9, 291.35, 0.4, 0.3, (t, out, s) => { sledFrame(291.0, sledFr); sledPoint(sledFr, C.SEAT.Nana - 0.1, -0.52, 0.12 + 0.05, v5); const u = smooth((t - 289.9) / 0.5); w2t(Nana, v5.x, v5.y + 0.08, v5.z, out); });
  // on the ride: baton waving up, left hand on the rail; the stop: everyone cheers
  Nana.addClip(1, 291.2, 400, 0.4, 0.3, (t, out, s) => { const w = sin(TAU * 1.1 * t); Lc(Nana, 1, 0.42 + 0.1 * w, 0.85 + 0.05 * w, 0.2, out); });
  riderRails(Nana, 0, C.SEAT.Nana, 'Nana'); riderRails(Poppy, 2, C.SEAT.Poppy, 'Poppy'); riderRails(Juno, 2, C.SEAT.Juno, 'Juno');
  // Bo: arms up on the ride
  both(Bo, 291.4, 299.5, cheerFn(Bo, 0.3), 0.4, 0.15, 0); both(Bo, 299.6, 305, cheerFn(Bo, 2.0), 0.15, 0.3, 0);
  for (const a of [Poppy, Juno]) one(a, 1, 299.65 + (a === Juno ? 0.1 : 0.18), 305, cheerFn(a, a.seed * 5), 0.25, 0.3, 0);
  one(Poppy, 0, 299.7, 305, cheerFn(Poppy, 1.0), 0.25, 0.3, 0.1);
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
  a.addClip(side, C.BOARDING[nm].sit[1] - 0.4, 299.55, 0.6, 0.1, (t, out, s) => { sledFrame(t, sledFr); sledPoint(sledFr, u + 0.05 * a.P.H, (s === 0 ? 1 : -1) * 0.268, 0.19 + 0.02, v5); w2t(a, v5.x, v5.y, v5.z, out); });
}
/** a point on the torso ellipsoid of actor B at time t (analytic: root + yaw), angle th around (0 = front), vertical fraction v (-1..1), pushed out by 'push' (m) */
const sfR = { x: 0, z: 0, h: 0 };
function surfaceOf(b, t, th, v, push, out) {
  const P = b.P, T = P.torso; b.rootFn(t, sfR); const s = sqrt(max(0.0001, 1 - v * v)); const lx = T.rx * s * sin(th) * (1 + push / T.rx), lz = T.rz * s * cos(th) * (1 + push / T.rz), ly = T.cy + T.ry * v;
  out.set(sfR.x + lx * cos(sfR.h) + lz * sin(sfR.h), gY(sfR.x, sfR.z) + ly, sfR.z - lx * sin(sfR.h) + lz * cos(sfR.h)); return out;
}

// ================================================================================================ per-frame pose of a hero
const jumpAt = (t, t0) => { const u = t - t0; if (u < 0 || u > 0.74) return 0; if (u < 0.14) return -smooth(u / 0.14) * 0.07; if (u > 0.6) return -(1 - smooth((u - 0.6) / 0.14)) * 0.07; const k = (u - 0.14) / 0.46; return 4 * 0.2 * k * (1 - k) * 1; };
const _fp = { x: 0, z: 0, yaw: 0, lift: 0 };
const _sf = { x: 0, y: 0, z: 0, psi: 0, pitch: 0 }, _sf2 = { x: 0, y: 0, z: 0, psi: 0, pitch: 0 }, _sf3 = { x: 0, y: 0, z: 0, psi: 0, pitch: 0 };
function updateHero(a, t, isGhost) {
  const p = a.p, P = a.P, fig = a.fig, nm = a.name;
  const vis = t >= a.visibleFrom; a.visible = vis; fig.group.visible = vis; if (!vis) { p.x = 0; p.z = 30; } if (!vis && !isGhost) { fig.group.position.set(0, -50, 40); return; }
  const H = P.H; let mode = 'walk';
  // ---------------- body
  p.hipDy = 0; p.lean = 0; p.roll = 0; p.pYaw = 0; p.tPitch = 0; p.tRoll = 0; p.tYaw = 0; p.hYaw = 0; p.hPitch = 0; p.hRoll = 0; p.legPole[0] = p.legPole[1] = null; p.armPole[0] = p.armPole[1] = null; p.smile = a.smile0; p.open = 0;
  const idle = sin(TAU * t / 3.3 + a.seed * 6) * 0.012, sway = sin(TAU * t / 6.1 + a.seed * 8);
  const boardW = C.BOARDING[nm]; let seated = false, sitK = 0;
  if (nm === 'Bo') mode = 'bo'; else if (boardW && t >= boardW.sit[1]) mode = 'ride'; else if (boardW && t >= boardW.sit[0]) mode = 'board';
  a.mode = mode;
  sledFrame(t, _sf);
  if (mode === 'bo') {
    const yaw = t < C.T_PARK0 ? 0.0 + 0.1 * sin(TAU * t / 7 + 1) : t < C.T_PARK1 ? lerpAng(0.0, C.SLED_FINAL.psi, smooth(ramp(t, C.T_PARK0, C.T_PARK1))) : _sf.psi + (t >= D.RIDE_T0 ? 0 : 0.05 * sin(TAU * t / 7));
    sledPoint(_sf, C.SEAT.Bo, 0, C.SLED.deck, v1); p.x = v1.x; p.y = v1.y; p.z = v1.z; p.yaw = yaw; p.hipDy = 0.086 * H - P.hipY - 0.0;
    for (let i = 0; i < 2; i++) { const sg = i === 0 ? 1 : -1; const fx = p.x + sg * a.hxFoot * 1.05 * cos(yaw) + 0.2 * H * sin(yaw), fz = p.z - sg * a.hxFoot * 1.05 * sin(yaw) + 0.2 * H * cos(yaw); sledUV(_sf, fx, fz, _uv); sledPoint(_sf, _uv.u, _uv.v, C.SLED.deck + 0.012, v2); p.foot[i].x = fx; p.foot[i].z = fz; p.foot[i].y = v2.y + 0.0; p.foot[i].yaw = yaw + sg * 0.25; p.foot[i].pitch = 0; p.legPole[i] = [0, 1, 0.2]; }
    p.tPitch = 0.05 + idle; p.tRoll = 0.03 * sway; a.dyn.fwd = [0, 0]; rideDynamics(a, t, p);
  } else if (mode === 'ride' || mode === 'board') {
    const u = C.SEAT[nm]; const bw = boardW; const sdH = P.hipY;
    if (!a.seat) { // seated feet straddle the rider in front (sled frame)
      const fu = u + (nm === 'Nana' ? 0.3 : nm === 'Juno' ? 0.27 : 0.24), fv = nm === 'Nana' ? 0.22 : 0.2;
      a.seat = { feet: [{ u: fu, v: -fv }, { u: fu, v: fv }], t0: bw.sit[0], t1: bw.sit[1], hip0: null };
    }
    const S = a.seat; const fy = C.SLED.deck + 0.012;
    if (mode === 'ride') {
      sledPoint(_sf, u, 0, C.SLED.deck, v2); p.x = v2.x; p.y = v2.y; p.z = v2.z; p.yaw = _sf.psi; p.hipDy = 0.086 * H - P.hipY;
      for (let i = 0; i < 2; i++) { const f = S.feet[i]; sledPoint(_sf, f.u, f.v, fy, v3); const q = p.foot[i]; q.x = v3.x; q.z = v3.z; q.y = v3.y; q.yaw = _sf.psi + (i === 0 ? 0.12 : -0.12); q.pitch = 0; p.legPole[i] = [0, 1, 0.15]; }
      a.dyn.fwd = [0, 0]; rideDynamics(a, t, p);
    } else { // step over the rail, turn and sit: explicit foot arcs onto the deck, the hip follows
      const T0 = S.t0, T1 = S.t1; const tt = t - T0;
      if (!S.start) { S.start = { feet: [0, 1].map((k) => { footAt(a.plan, k, T0 - 0.01, _fp); return { x: _fp.x, z: _fp.z, yaw: _fp.yaw, y: gY(_fp.x, _fp.z) }; }), root: (() => { a.rootFn(T0 - 0.01, a.R); return { x: a.R.x, z: a.R.z, h: a.R.h }; })() }; sledFrame(T0, _sf2); sledUV(_sf2, S.start.root.x, S.start.root.z, _uv); S.start.u = _uv.u; S.start.v = _uv.v; }
      const k = (x) => smooth(clamp(x)); const hv = lerp(S.start.v, -0.34, k(tt / 0.6)); const v = tt < 0.6 ? hv : tt < 1.3 ? lerp(-0.34, -0.1, k((tt - 0.6) / 0.7)) : lerp(-0.1, 0, k((tt - 1.3) / 0.9));
      const hu = lerp(S.start.u, u, k((tt - 0.5) / 1.5));
      sledPoint(_sf, hu, v, 0, v2); p.x = v2.x; p.z = v2.z; { sledPoint(_sf, hu, v, C.SLED.deck, v4); const ins = clamp(deckAt(_sf, p.x, p.z) / (0.9 * C.SLED.deck)); p.y = lerp(gY(p.x, p.z), v4.y, ins); }
      const y0 = S.start.root.h; p.yaw = lerpAng(y0, _sf.psi, k((tt - 0.4) / 1.6));
      const arc = (i, ta, tb) => { const f = S.feet[i], st = S.start.feet[i]; const w = k((t - ta) / (tb - ta)); sledPoint(_sf, f.u, f.v, fy, v3); const q = p.foot[i]; q.x = lerp(st.x, v3.x, w); q.z = lerp(st.z, v3.z, w); q.y = lerp(st.y, v3.y, w) + (t > ta && t < tb ? 0.2 * sin(PI * clamp((t - ta) / (tb - ta))) : 0); q.yaw = lerpAng(st.yaw, _sf.psi + (i === 0 ? 0.12 : -0.12), w); q.pitch = 0; };
      arc(0, T0 + 0.05, T0 + 0.6); arc(1, T0 + 0.75, T0 + 1.3);
      const want = lerp(sdH * 0.99, 0.086 * H, k((tt - 1.15) / (T1 - T0 - 1.15))) - P.hipY; p.hipDy = 0; p.tPitch = 0;
      fitHip(a, p); p.hipDy = min(want, p.hipDy);
      p.tPitch = 0.28 * sin(PI * clamp((tt - 0.1) / 1.6)) + 0.1 * k((tt - 1.2) / 0.8) * (1 - k((tt - 1.9) / 0.3)); a.dyn.fwd = [0, 0];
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
    p.lean = clamp(sp * 0.07, 0, 0.1); p.tYaw = clamp((a.dyn[0] - a.dyn[1]) * 0.5, -0.04, 0.04) * (a.kind === 'nana' ? 0.25 : 1); p.pYaw = -p.tYaw * 0.5; p.tPitch = 0.02 + idle + sp * 0.03; p.roll = 0.018 * sway * (1 - min(1, sp)); p.tRoll = -p.roll * 0.6;
    if (a.name === 'Poppy' || a.name === 'Juno') { // jumps (day 10) and the twirl hop
      const J = jumpAt(t, 183.4) + jumpAt(t, 184.3); a.hopY = J;
    }
    fitHip(a, p);
    if (a.hopY) { const hop = max(0, a.hopY); p.hipDy += a.hopY; for (let i = 0; i < 2; i++) p.foot[i].y += hop * 0.85; }
    // Poppy's twirl: handled by the track's heading? (the yaw is added here as a pure function of time)
    if (a.name === 'Poppy') { const tw = smooth(ramp(t, 154.0, 155.4)); if (tw > 0 && tw < 1) p.yaw += 0; }
    // the sit phase before the ride is handled in the 'sit' mode
  }
  if (nm === 'Poppy' && mode === 'walk') { let w = 0; for (let d = 0; d < 11; d++) w = max(w, env(t, D.ORD[d] - 0.35, D.ORD[d] + 0.1, 0.3, 0.4)); p.tPitch += 1.25 * w; }
  // ---------------- face
  const blink = blinkOf(t, a); p.blink = blink; let open = 0;
  if (a.kind === 'child' || a.kind === 'nana') { open = max(env(t, 252.5, 254.7, 0.4, 0.5), env(t, 299.4, 301.4, 0.25, 0.8)) * 0.85; if (t > 301.4) open = 0.6 * smooth((304.4 - t) / 3); }
  p.open = open; p.smile = a.smile0 + 0.3 * open + 0.06 * sin(TAU * t / 5 + a.seed * 7);
  // ---------------- lurch at the stop: everyone reacts
  if (t >= D.RIDE_T1 - 0.2 && t < D.RIDE_T1 + 1.6 && (mode === 'ride' || mode === 'bo')) { const dly = { Bo: 0.0, Poppy: 0.07, Juno: 0.12, Nana: 0.0 }[nm]; const u = t - D.RIDE_T1 - dly; const l = nm === 'Nana' ? (u < 0 || u > 0.34 ? 0 : sin(PI * u / 0.34) * 0.07) : u < 0 ? 0 : sin(PI * min(1, u / 0.9)) * 0.14 * exp(-u * 0.7); p.tPitch += l + (u > 0.2 ? 0.05 * sin(TAU * 2.2 * u) * exp(-u * 1.5) : 0); p.hPitch += 0.0; }
  if (nm === 'Nana' && t > 299.6) { const w = env(t, 299.95, 301.1, 0.1, 0.25); p.tRoll *= 1 - w; p.roll *= 1 - w; p.tPitch = lerp(p.tPitch, 0.0, w); p.lean *= 1 - w; }
  // ---------------- gaze (sets the head and eyes)
  const hipW = p.y + P.hipY + p.hipDy; applyGaze(a, t, p, hipW);
  if (a.kind === 'nana') { p.tPitch += 0.32 * env(t, 253.9, 257.0, 0.4, 0.6); }
  if (a.kind === 'nana') { p.hPitch = Math.min(p.hPitch, 0.1); if (t > 299.4 && t < 301.6) { p.hPitch = 0; p.hRoll = 0; p.hYaw = 0; } }
  if (mode === 'ride' || mode === 'bo' || mode === 'board') { p.hYaw = clamp(p.hYaw, -0.5, 0.5); { const f = 1 - 0.8 * env(t, D.RIDE_T0 - 0.5, D.RIDE_T1, 1.5, 1.5); p.hYaw *= f; p.tYaw *= f; } }
  fig.body(p);
  // ---------------- arms: base (rest/swing) blended with clips, world targets
  for (let s = 0; s < 2; s++) {
    const tg = a.handBase[s];
    if (mode === 'ride' || mode === 'bo' || mode === 'board') { const sg = s === 0 ? 1 : -1; if (nm === 'Bo') tg.set(sg * (P.torso.rx * 0.9), P.hipY + 0.05 * H, P.torso.rz * 1.15 + 0.07 * H); else tg.set(sg * (P.torso.rx + P.handR), P.hipY + 0.04 * H, P.torso.rz * 0.8 + 0.05 * H); }
    else restHand(a, s, t, tg);
    for (const c of a.clips[s]) { if (t < c.t0 - c.fi || t > c.t1 + c.fo) continue; const w = env(t, c.t0, c.t1, c.fi, c.fo); if (w <= 0) continue; c.fn(t, v1, s); tg.lerp(v1, w); }
    if (a.kind === 'child') tg.y = Math.min(tg.y, P.shY + 0.11); // the children's hands stay within shoulder + 0.15 m
    fig.toWorld(tg.x, tg.y, tg.z, v1); p.hand[s].x = v1.x; p.hand[s].y = v1.y; p.hand[s].z = v1.z;
  }
  fig.limbs(p);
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
export function buildCast(ctx = {}) {
  const group = new THREE.Group(); group.name = 'cast';
  const heroes = buildHeroes(false); const pipers = makePipers(), drummers = makeDrummers();
  const all = [heroes.Juno, heroes.Poppy, heroes.Bo, heroes.Nana, ...pipers, ...drummers];
  for (const a of all) group.add(a.fig.group);
  let sled = sledMesh(); const sledG = new THREE.Group(); sledG.add(sled); group.add(sledG);
  // rope: instanced capsules along a sagging line from the hitch to the free end
  const ropeGeo = new THREE.CylinderGeometry(0.013, 0.013, 1, 6); ropeGeo.translate(0, 0.5, 0); const rope = new THREE.InstancedMesh(ropeGeo, ropeMat, ROPE_N); rope.frustumCulled = false; rope.castShadow = true; group.add(rope);
  // the WORLD builder may provide a nicer toboggan: swap it in when it exists (guarded dynamic import)
  import('./TwelveWorld.js').then((m) => { if (typeof m.makeToboggan === 'function') { try { const r = m.makeToboggan(); const g = r?.group || r; if (g && g.isObject3D) { if (g.userData?.rope) g.userData.rope.visible = false; if (g.userData?.handle) g.userData.handle.visible = false; sledG.remove(sled); sled = g; sledG.add(g); } } catch (e) { /* keep our sled */ } } }).catch(() => {});
  const q = new THREE.Quaternion(), e = new THREE.Euler(), m4 = new THREE.Matrix4(), pa = V(), pb = V(), sc = V();
  const ropeEnd = V(), hitch = V();
  const rp = Array.from({ length: ROPE_N + 1 }, () => V());
  const placeRope = (t) => {
    sledFrame(t, sledFr); sledPoint(sledFr, 1.1, 0, 0.4, hitch);
    const J = heroes.Juno; let onSled = false;
    if (t < C.T_ROPE_DROP) ropeEnd.copy(J.fig.hand[1]);
    else if (t < C.T_ROPE_DROP + 0.5) { const u = (t - C.T_ROPE_DROP) / 0.5; sledPoint(sledFr, C.E_DECK[0], C.E_DECK[2], C.E_DECK[1], pb); ropeEnd.x = lerp(J.fig.hand[1].x, pb.x, smooth(u)); ropeEnd.z = lerp(J.fig.hand[1].z, pb.z, smooth(u)); ropeEnd.y = lerp(J.fig.hand[1].y, pb.y, u * u); }
    else { sledPoint(sledFr, C.E_DECK[0], C.E_DECK[2], C.E_DECK[1], ropeEnd); onSled = true; }
    const d = hypot(ropeEnd.x - hitch.x, ropeEnd.y - hitch.y, ropeEnd.z - hitch.z); const slack = max(0, C.SLED.rope * 1.05 - d); const sag = onSled ? 0 : clamp(0.55 * sqrt(slack * C.SLED.rope), 0, 0.5);
    for (let i = 0; i <= ROPE_N; i++) {
      const u = i / ROPE_N; const q3 = rp[i];
      if (onSled) sledPoint(sledFr, lerp(1.1, C.E_DECK[0], u), 0.2 * sin(PI * u) + C.E_DECK[2] * u, lerp(0.4, C.E_DECK[1], u) + 0.012 * sin(PI * u), q3);
      else { q3.lerpVectors(hitch, ropeEnd, u); q3.y -= sag * 4 * u * (1 - u); const gy = gY(q3.x, q3.z) + 0.013; if (t < D.RIDE_T0 - 2 && q3.y < gy) q3.y = gy; }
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
