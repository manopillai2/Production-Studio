// Episode 57 finale, bar by bar from 142.518 to the end. Pure function of song time.
// v5 (v5/PLAN.md section 3, WP-C): gentle toddler moves that differ between people and over time (march, step-touch, clap, rock,
// twist, wiggle, look up, wave, bunny hops), adults never hop or spin (Bea's one gentle spin aside), spins staggered and stepped
// (6 plants per 360 deg), no side slide or overhead sway. Every hand target stays within 0.88 arm length of its shoulder, so the
// elbow always bends. The stage adds danceOffset() to each journey and asks danceArm() where each hand goes; danceFeet() gives the
// footfalls each move makes (a foot only moves while it is lifted).
import * as THREE from 'three';

const { max, min, abs, sin, cos, PI, floor, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const hit = (t, at, len = 0.35) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const D2R = PI / 180;
export const BAR1 = 142.518, BARLEN = 2.0898, BEATLEN = 0.6966;
export const barStart = (b) => BAR1 + (b - 1) * BARLEN;
/** v5: no longer a hidden re-mark (everyone walks into the lines on screen, 140.2-142.5); kept for the stage's call sites */
export const DANCE_CUT = 142.575;
const END = 184.8;
const KIDS = ['pip', 'teo', 'ama', 'nico'];

// front row (children) and back row (grown-ups in the gaps), x and z in metres
// v5: Mr Ono out from behind Nico (4 deg apart on the lens in v4)
export const HOME57 = { nico: [-3.3, 5.8], ama: [-2.1, 6.05], pip: [-0.9, 6.05], teo: [0.3, 5.8], ono: [-4.45, 4.75], granny: [-2.72, 4.4], bea: [-1.5, 4.35], santa: [0.02, 4.6] };
const FRONT = (n) => (KIDS.includes(n) ? 1 : -1);
// where Teo and Santa meet for their high five, and where Ono and Granny join hands (bars 9-10)
const MEET = { santa: [-0.44, 5.22, 14], teo: [0.42, 5.4, -10], ono: [-3.72, 4.57, 45], granny: [-2.9, 4.43, -45] }; // v4e: Ono and Granny 0.84 m apart for the joined-hands swing (0.7 put both elbows under the hands 8 cm apart: cuff through sleeve, 161-163.6 s)
// v5: 0-0.35 s, so no two people hit an accent on the same frame
const LAG = { nico: 0, ama: 0.05, pip: 0.12, teo: 0.2, ono: 0.03, granny: 0.1, bea: 0.17, santa: 0.25 };

// bars 1..20 (v5/PLAN.md section 3):
//  SH bell shake · MA march · ST step-touch · CL clap · RK rock · TW low twist · BB belly bounce · LU look up · WG wiggle · WV wave
//  BY farewell · JV cheer jumps · HO bunny hops · SP stepping spin · HF high five · HG hug · HH hands joined · WL walk away · FP final pose
const ROWS = {
  pip: 'SH MA ST JV LU SP SH HO CL MA SH LU WV BY BY HO WG ST CL FP',
  teo: 'SH HO WG JV LU WG SH ST HF HG SH LU WV BY BY JV HO MA WG FP',
  ama: 'SH ST TW ST SP LU SH TW ST CL SH LU WV BY BY TW ST SP CL FP',
  nico: 'CL SH MA ST LU CL SP SH MA ST SH LU WV BY BY ST MA CL SH FP',
  granny: 'CL RK CL RK LU RK CL ST HH HH CL LU WV BY RK CL RK CL RK FP',
  ono: 'RK ST RK CL LU ST RK ST HH HH RK LU WV BY ST CL RK ST RK FP',
  bea: 'CL ST TW JV SP ST CL TW ST CL TW LU WV BY TW ST CL TW ST FP',
  santa: 'BB ST BB JV LU BB ST ST HF HG BB LU WV WL WL WL WL WL WL WL',
};
const MOVES = Object.fromEntries(Object.entries(ROWS).map(([n, s]) => [n, s.split(' ')]));

export const barAt = (n, t, back = 0) => { const x = (t - BAR1 - LAG[n]) / BARLEN; const b = clamp(floor(x) + 1, 0, 20) - back; return { b, u: x - floor(x) + back, code: b >= 1 ? MOVES[n][b - 1] : null, tb: barStart(b) + LAG[n] }; };
/** 0 before the dance, 1 inside it */
export const danceK = (t) => ramp(t, BAR1 - 0.3, BAR1 + 0.2);
/** how far the current bar's move has taken over from the last one's */
const fade = (u) => ease((u * BARLEN) / 0.45);
const shortest = (d) => ((((d + 540) % 360) + 360) % 360) - 180;
/** the run of bars with the same move around bar b: first, last, start and end times */
const runOf = (n, b) => { const c = MOVES[n][b - 1]; let a = b, e = b; while (a > 1 && MOVES[n][a - 2] === c) a--; while (e < 20 && MOVES[n][e] === c) e++; return { a, e, ts: barStart(a) + LAG[n], te: barStart(e + 1) + LAG[n] }; };
/** step-touch direction in world x: the rows alternate, front and back row opposite (spacing kept) */
const stDir = (n, b) => (b % 2 ? 1 : -1) * FRONT(n);
const spinDir = (n, b) => FRONT(n) * (b % 2 ? 1 : -1);
/** the part of the bar a spin takes (Bea's gentle one starts half a second later) */
const spinWin = (n) => (n === 'bea' ? [0.24, 0.97] : [0.06, 0.86]);
const spinAngle = (x) => 360 * (0.45 * clamp(x) + 0.55 * ease(x));
const meetsIn = (n, b) => !!MEET[n] && b === 8; // bar 8: the step-together walk replaces the step-touch

/** a move's place on the floor: metres from home and degrees of turn, u = bars into the move. Every move ends where it started */
function floorOf(n, code, b, u, base) {
  const o = { dx: 0, dz: 0, dh: 0 }; const v = clamp(u, 0, 1); const B = v * 3;
  const t = barStart(b) + LAG[n] + u * BARLEN;
  if (code === 'ST' && !meetsIn(n, b)) o.dx = 0.22 * stDir(n, b) * (B < 2 ? ease(B / 1.5) : 1 - ease(B - 2)); // out on beat 1, close on 2, back on 3
  if (code === 'HO') { const k = min(2, floor(B)); const air = ease((B - k - 0.18) / 0.72); o.dz = 0.08 * (k === 0 ? air : k === 1 ? 1 - air : 0); } // moves only in the air
  if (code === 'JV' && KIDS.includes(n)) o.dz = 0.1 * (ease((v - 0.21) / 0.24) - ease((v - 0.65) / 0.24));
  if (code === 'SP') { const [a, e] = spinWin(n); o.dh = spinAngle((v - a) / (e - a)) * spinDir(n, b); }
  if (code === 'BY') { // turn toward Santa as he walks east; the children take two steps after him, then turn back and side-step home
    const { ts, te } = runOf(n, b); const kid = KIDS.includes(n); const T = shortest((kid ? 75 : 45) - (base?.h ?? 0));
    if (kid) { o.dh = T * ramp(t, ts, ts + 0.85) * (1 - ramp(t, te - 1.35, te - 0.6)); const go = ramp(t, ts + 0.7, ts + 1.55) * (1 - ramp(t, te - 0.62, te - 0.04)); o.dx = 0.4 * go; o.dz = 0.06 * go; }
    else o.dh = T * ramp(t, ts, ts + 0.6) * (1 - ramp(t, te - 0.62, te - 0.02));
  }
  return o;
}

/** metres from the journey position, and degrees added to the journey heading */
export function danceOffset(n, t, base) {
  const { code, u, b } = barAt(n, t); if (!code) return { dx: 0, dz: 0, dh: 0 };
  if (code === 'WL') { // ease off the last step before walking away
    const k = fade(u); const old = MOVES[n][b - 2]; if (k >= 1 || old === 'WL') return { dx: 0, dz: 0, dh: 0 };
    const o = floorOf(n, old, b - 1, u + 1, base); return { dx: o.dx * (1 - k), dz: o.dz * (1 - k), dh: o.dh * (1 - k) };
  }
  const cur = floorOf(n, code, b, u, base); const w = fade(u);
  if (w < 1 && b > 1) { const old = floorOf(n, MOVES[n][b - 2], b - 1, u + 1, base); cur.dx = lerp(old.dx, cur.dx, w); cur.dz = lerp(old.dz, cur.dz, w); cur.dh = old.dh + shortest(cur.dh - old.dh) * w; }
  const m = MEET[n];
  if (m && base) { // step together on bar 8, apart again on bar 11 (real steps: danceFeet)
    const k = ramp(t, barStart(8) + 0.3, barStart(9) - 0.05) * (1 - ramp(t, barStart(11) - 0.1, barStart(11) + 1.6));
    const near = n === 'santa' ? 0.34 * ramp(t, barStart(10) - 0.35, barStart(10) + 0.35) : 0;
    if (k > 0) { cur.dx = lerp(cur.dx, m[0] + near - base.x, k); cur.dz = lerp(cur.dz, m[1] - base.z, k); cur.dh = lerp(cur.dh, shortest(m[2] - base.h), k); }
  }
  return cur;
}

// ---------------------------------------------------------------- footfalls
const EXPLICIT = new Set(['ST', 'MA', 'HO', 'JV', 'SP']);
const explicitIn = (n, b) => { const c = MOVES[n][b - 1]; return EXPLICIT.has(c) && !(c === 'ST' && meetsIn(n, b)) && !(c === 'JV' && !KIDS.includes(n)); };
const other = (f) => (f === 'Left' ? 'Right' : 'Left');
const EVENTS = {};

/** every footfall of one person: {foot, a, b (swing), aim (the time whose body place the foot lands under), lift (m)} */
function eventsOf(n) {
  const ev = []; const B = BEATLEN;
  for (let b = 1; b <= 20; b++) {
    if (!explicitIn(n, b)) continue;
    const c = MOVES[n][b - 1]; const tb = barStart(b) + LAG[n]; const at = (beats) => tb + beats * B; const push = (foot, a, e, aim, lift) => ev.push({ foot, a, b: e, aim, lift, bar: b });
    if (c === 'ST') { const lead = stDir(n, b) > 0 ? 'Left' : 'Right'; const trail = other(lead); push(lead, at(0), at(0.5), at(1.5), 0.035); push(trail, at(1.0), at(1.5), at(1.5), 0.03); push(trail, at(2.0), at(2.5), at(2.97), 0.035); push(lead, at(2.5), at(2.95), at(2.97), 0.03); }
    if (c === 'MA') for (let k = 0; k < 3; k++) { const f = (b + k) % 2 ? 'Left' : 'Right'; push(f, at(k), at(k + 0.5), at(k + 0.5), 0.07); }
    if (c === 'HO') for (let k = 0; k < 3; k++) for (const f of ['Left', 'Right']) push(f, at(k + 0.18), at(k + 0.9), at(k + 0.9), 0);
    if (c === 'JV') for (const [a, e] of [[0.21, 0.45], [0.65, 0.89]]) for (const f of ['Left', 'Right']) push(f, tb + a * BARLEN, tb + e * BARLEN, tb + e * BARLEN, 0);
    if (c === 'SP') { // stepping pivots: 6 plants per 360 deg, the foot on the turning side first
      const [ws, we] = spinWin(n).map((x) => tb + x * BARLEN); const d = (we - ws) / 6; let f = spinDir(n, b) > 0 ? 'Left' : 'Right';
      for (let i = 0; i < 6; i++, f = other(f)) push(f, ws + i * d, ws + (i + 0.9) * d, min(we, ws + (i + 1.5) * d), 0.03);
    }
  }
  // everything else (turns, the farewell steps, the step-together walk, fades): a step whenever the body has moved 1.5 cm off a foot
  const base0 = { x: HOME57[n][0], z: HOME57[n][1], h: 0 }; const off = (t) => danceOffset(n, t, base0);
  const plant = { Left: off(BAR1), Right: off(BAR1) }; let swingEnd = -1, last = 'Right';
  const errOf = (p, c) => hypot(c.dx - p.dx, c.dz - p.dz) + 0.09 * abs(shortest(c.dh - p.dh)) * D2R;
  for (let t = BAR1; t < END; t += 1 / 60) {
    const { b, code } = barAt(n, t); if (b < 1) continue; if (code === 'WL') break;
    if (explicitIn(n, b)) { for (const e of ev) if (e.bar === b && e.a <= t) { plant[e.foot] = off(e.aim); swingEnd = max(swingEnd, e.b); } continue; }
    if (t < swingEnd) continue;
    const cur = off(t); const eL = errOf(plant.Left, cur), eR = errOf(plant.Right, cur);
    if (max(eL, eR) < 0.015) continue;
    let foot = eL > eR + 0.005 ? 'Left' : eR > eL + 0.005 ? 'Right' : null;
    if (!foot) { // both off by as much: the foot on the side the body goes, or turns, leads
      const ahead = off(t + 0.2); const h = (base0.h + cur.dh) * D2R; const side = (ahead.dx - cur.dx) * cos(h) - (ahead.dz - cur.dz) * sin(h); const turn = shortest(ahead.dh - cur.dh);
      foot = abs(side) > 0.004 ? (side > 0 ? 'Left' : 'Right') : abs(turn) > 0.5 ? (turn > 0 ? 'Left' : 'Right') : other(last);
    }
    // going sideways, the trailing foot closes up to the leading one and never past it (legs crossed: a step-together, not a walk)
    const h = (base0.h + cur.dh) * D2R; const latOf = (p) => p.dx * cos(h) - p.dz * sin(h);
    const crosses = (f, aim) => (latOf(off(aim)) - latOf(plant[other(f)])) * (f === 'Left' ? -1 : 1) > 0.002;
    let aim = min(t + 0.43, END);
    if (crosses(foot, aim)) { let lo = t, hi = aim; for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (crosses(foot, mid)) hi = mid; else lo = mid; } aim = lo; if (crosses(foot, aim) || aim - t < 0.05) { foot = other(foot); aim = min(t + 0.43, END); } }
    const e = { foot, a: t, b: t + 0.28, aim, lift: 0.04, bar: 0 }; ev.push(e);
    plant[foot] = off(e.aim); swingEnd = e.b; last = foot;
  }
  ev.sort((p, q) => p.a - q.a);
  return { Left: ev.filter((e) => e.foot === 'Left'), Right: ev.filter((e) => e.foot === 'Right') };
}

/**
 * v5: the footfalls of the move, or null where the dance supplies none (before bar 1, walking away). base as for danceOffset
 * (default: the dance home, heading 0). For each foot: {dx, dz} metres in world x and z from the base position to the point the
 * foot stands beside (the stage adds the hip's half width along the foot's own left at heading base.h + h), h degrees added to
 * the base heading, lift metres off the ground. A foot's place changes only while it is lifted, or in a hop's air time.
 */
export function danceFeet(n, t, base) {
  if (!MOVES[n]) return null;
  const { code } = barAt(n, t); if (!code || code === 'WL') return null;
  base ||= { x: HOME57[n][0], z: HOME57[n][1], h: 0 };
  const ev = (EVENTS[n] ||= eventsOf(n)); const out = {};
  const land = (e) => (e ? danceOffset(n, e.aim, base) : danceOffset(n, BAR1, base));
  for (const foot of ['Left', 'Right']) {
    let prev = null, cur = null;
    for (const e of ev[foot]) { if (e.a > t) break; prev = cur; cur = e; }
    const to = land(cur);
    if (!cur || t >= cur.b) { out[foot] = { dx: to.dx, dz: to.dz, h: to.dh, lift: 0 }; continue; }
    const from = land(prev); const p = (t - cur.a) / (cur.b - cur.a); const k = ease(p);
    out[foot] = { dx: lerp(from.dx, to.dx, k), dz: lerp(from.dz, to.dz, k), h: from.dh + shortest(to.dh - from.dh) * k, lift: cur.lift * sin(PI * p) };
  }
  return out;
}

// ---------------------------------------------------------------- the body
const HOPS = { pip: 0.19, teo: 0.18, ama: 0.2, nico: 0.19, granny: 0, ono: 0, bea: 0, santa: 0 }; // v5: grown-ups never leave the floor
const SQUAT = { granny: 0.7, teo: 0.7 }; // v5: 30 % shallower (thigh into skirt, shin into thigh)
const still = () => ({ drop: 0, hop: 0, sway: 0, twist: 0, pitch: 0, roll: 0 });
/** body accents of one move */
function bodyOf(n, code, b, u, t, A) {
  const o = still(); const H = HOPS[n]; const kid = KIDS.includes(n); const B = u * 3; const s = sin(2 * PI * u); const pb = sin(PI * B);
  const jump = (at, h, len = 0.24) => { const p = (u - at + len / 2) / len; if (p > 0 && p < 1) o.hop += h * 4 * p * (1 - p); o.drop += 0.17 * A.leg * (hit(u, at - len / 2 - 0.13, 0.17) + 0.7 * hit(u, at + len / 2 - 0.02, 0.17)); };
  switch (code) {
    case 'SH': o.drop = 0.1 * A.leg * abs(pb); o.sway = 0.03 * A.height * pb; o.roll = 0.08 * pb; o.pitch = -0.06; break;
    case 'MA': o.drop = 0.05 * A.leg * abs(pb); o.roll = 0.05 * pb; o.sway = 0.012 * A.height * pb; break;
    case 'ST': { const d = meetsIn(n, b) ? 0 : stDir(n, b); o.drop = 0.07 * A.leg * (hit(B, 0.3, 0.45) + hit(B, 1.3, 0.45) + hit(B, 2.3, 0.45) + hit(B, 2.7, 0.3)); o.roll = 0.06 * d * s; o.pitch = -0.03; break; }
    case 'CL': o.drop = 0.1 * A.leg * (hit(B, -0.15, 0.35) + hit(B, 0.85, 0.35) + hit(B, 1.85, 0.35)); o.roll = 0.04 * s; o.pitch = -0.04; break; // a knee dip on each clap
    case 'RK': o.sway = 0.05 * A.height * s; o.roll = 0.1 * s; o.drop = 0.04 * A.leg * abs(s); o.pitch = -0.03; break; // weight from foot to foot, head tilted
    case 'TW': o.twist = 0.44 * pb; o.drop = 0.08 * A.leg * abs(pb); o.roll = 0.05 * pb; break; // +-25 deg
    case 'BB': o.drop = 0.1 * A.leg * abs(pb); o.roll = 0.06 * pb; o.sway = 0.015 * A.height * pb; break;
    case 'LU': o.pitch = -0.24; o.sway = 0.02 * A.height * s; o.drop = 0.03 * A.leg * abs(pb); break;
    case 'WG': o.sway = 0.035 * A.height * pb; o.roll = -0.1 * pb; o.drop = 0.04 * A.leg * abs(pb); break;
    case 'WV': o.drop = 0.06 * A.leg * abs(pb); o.sway = 0.03 * A.height * sin(2 * PI * u * 1.5); o.roll = 0.08 * sin(2 * PI * u * 1.5); o.pitch = -0.06; break;
    case 'BY': o.drop = 0.05 * A.leg * abs(pb); o.pitch = kid ? -0.05 : n === 'ono' ? 0.12 * hit(u, 0.3, 0.5) : -0.03; break; // Mr Ono bows a little
    case 'JV': if (kid) { jump(0.33, H); jump(0.77, H); o.pitch = -0.12 * (hit(u, 0.2, 0.28) + hit(u, 0.64, 0.28)); } else { o.drop = 0.12 * A.leg * (hit(u, 0.2, 0.28) + hit(u, 0.64, 0.28)); o.pitch = -0.08; } break;
    case 'HO': { const p = B % 1; o.hop = H * 0.62 * sin(PI * clamp((p - 0.18) / 0.72)); o.drop = 0.14 * A.leg * hit(p, 0, 0.22); o.roll = 0.1 * s; break; }
    case 'SP': { const [a, e] = spinWin(n); o.drop = 0.04 * A.leg * abs(sin(3 * PI * clamp((u - a) / (e - a)))); break; }
    case 'HG': o.sway = 0.015 * s; break;
    case 'HH': o.sway = 0.03 * A.height * s; o.roll = 0.07 * s; o.drop = 0.07 * A.leg * abs(sin(PI * u * 3)); break;
    case 'FP': o.sway = 0.015 * sin(t * 3); o.pitch = -0.14; break;
    default: break;
  }
  return o;
}

export function danceBody(n, t, A) {
  const { code, u, b, tb } = barAt(n, t); if (!code || code === 'WL') return still();
  const cur = bodyOf(n, code, b, u, t, A); const w = fade(u);
  if (w < 1 && b > 1) { const old = bodyOf(n, MOVES[n][b - 2], b - 1, u + 1, t, A); for (const k in cur) cur[k] = lerp(old[k], cur[k], w); }
  if (code === 'FP') { const p = (t - (tb + 0.25)) / 0.55; if (p > 0 && p < 1) cur.hop += HOPS[n] * 4 * p * (1 - p); cur.drop += 0.18 * A.leg * (hit(t, tb, 0.32) + hit(t, tb + 0.78, 0.35)); }
  if (SQUAT[n]) cur.drop *= SQUAT[n];
  return cur;
}

// ---------------------------------------------------------------- the arms
/**
 * one hand's wish. ctx: {A, t, m, side, back, shoulder(n) world, actor(n)}. Returns null (rest), {wrist} (a gesture) or
 * {palm, n, f, curl} (a palm on a point). The children's right hands hold their bells: those always get a wrist.
 */
export function danceArm(n, side, ctx) {
  const { A, t, m } = ctx; const { code, u, tb, b } = barAt(n, t, ctx.back || 0); if (!code) return null;
  const AL = A.arm; const sh = A.pos(`${side}Arm`); const kid = KIDS.includes(n); const right = m < 0; const B = u * 3;
  const L = A.dir(m, 0, 0), F = A.dir(0, 0, 1);
  // v5: no target farther than 0.88 arm length from the shoulder, so the elbow always bends (v4 reached 1.0: straight, stiff arms)
  const reach = (p) => { const d = p.clone().sub(sh); if (d.length() > 0.88 * AL) d.setLength(0.88 * AL); return sh.clone().add(d); };
  // in arm lengths from the shoulder: x out to the hand's own side, y up, z forward
  const at = (x, y, z) => reach(sh.clone().addScaledVector(L, x * AL).add(V(0, y * AL, 0)).addScaledVector(F, z * AL));
  const q = (x, y, z) => ({ wrist: at(x, y, z) });
  const mix = (a, c, k) => ({ wrist: a.lerp(c, clamp(k)) });
  const s = sin(2 * PI * u); const alt = m > 0 ? 0 : PI;
  switch (code) {
    case 'SH': { // the bell at shoulder height, shaking; the other hand low
      const ring = sin(2 * PI * u * 6);
      if (right) return q(0.55 + 0.05 * ring, 0.35 + 0.04 * abs(ring), 0.35);
      return q(0.5, -0.6 + 0.1 * sin(2 * PI * u * 1.5), 0.25);
    }
    case 'MA': { const p = 0.5 + 0.5 * sin(PI * B + alt); return q(0.3, -0.55 + 0.1 * p, 0.28 + 0.14 * p); } // bent arms pumping low
    case 'ST': return q(0.45, -0.62, 0.26 + 0.07 * sin(2 * PI * u + alt));
    case 'CL': { // claps at the chest on each beat, a hand's room in front of the coat
      const c = sh.clone().addScaledVector(L, -A.shoulderX).addScaledVector(F, A.belly + 0.13).add(V(0, -0.22 * AL, 0));
      const open = sin(PI * (((B % 1) + 1) % 1)) ** 0.8;
      return { wrist: reach(c.addScaledVector(L, (kid && right ? 0.06 : 0.04) + 0.1 * open)) };
    }
    case 'RK': return q(0.3, -0.75, 0.22 + 0.05 * sin(2 * PI * u + alt)); // low and loose
    case 'TW': return q(0.35, -0.35, 0.45 + 0.12 * sin(PI * B) * m); // elbows bent, swinging with the twist
    case 'BB': { // Santa's hands on his sides (hands on hips), bouncing with the belly
      // v5 gate: G.belly's 40 deg round from the front still laid the short forearm across the coat (11.7 cm, 163.5-164.5 s);
      // the wrist goes to the side of the coat's widest band, a quarter of the belly forward, so the forearm hangs along the flank
      const sl = A.sleeveR ?? 0.03; const side = (A.santaSide ?? A.belly + 0.1) - 0.1;
      return { wrist: A.pos('Spine').addScaledVector(L, side + sl + 0.025).addScaledVector(F, 0.25 * A.belly).add(V(0, -0.04 + 0.015 * abs(sin(PI * B)), 0)) };
    }
    case 'LU': { // look up at the snow: palms up, forward at waist height (a child's bell hand rings gently)
      if (kid && right) return q(0.4, -0.35, 0.5 + 0.03 * sin(2 * PI * u * 3));
      if (n === 'santa') return q(0.72, -0.3, 0.35); // his round coat: out to the sides
      const P = at(kid ? 0.32 : 0.38, -0.5, kid ? 0.55 : 0.62);
      return { palm: P, n: V(0, 1, 0), f: F.clone().addScaledVector(L, 0.3).normalize(), curl: 0.1, wrist: P.clone().add(V(0, -0.03, 0)) };
    }
    case 'WG': return q(0.22 + 0.05 * sin(PI * B) * m, -0.6, 0.42);
    case 'WV': { // one hand waves at shoulder height (a child's free left hand, a grown-up's right)
      const waver = kid ? !right : right;
      if (!waver) return q(0.45, -0.65, 0.22);
      const w = sin(2 * PI * u * 3); return q(0.55 + 0.12 * w, 0.4, 0.3);
    }
    case 'BY': { // farewell toward Santa
      const { ts } = runOf(n, b); const w = sin(2 * PI * (t - ts) / BEATLEN * 1.5); const k = ramp(t, ts + 0.15, ts + 0.6);
      if (n === 'granny') { // blows a kiss: right hand to her lips, then out toward him
        if (!right) return q(0.4, -0.65, 0.25);
        const lips = at(-0.12, 0.28, 0.6), out = at(0.45, 0.38, 0.62); const p = clamp((t - ts) / 0.9);
        return mix(at(0.4, -0.65, 0.25).lerp(lips, ease(p / 0.45)), out, ease((p - 0.5) / 0.4));
      }
      if (n === 'bea') return mix(at(0.45, -0.65, 0.22), at(0.55 + 0.1 * w * m, 0.4, 0.3), k); // both hands at shoulder height
      const waver = right; // children: the bell hand, nearest the lens; Mr Ono: his right
      if (!waver) return q(0.4, -0.65, 0.25);
      return mix(at(0.45, -0.6, 0.25), at(0.5 + 0.12 * w, 0.4, 0.35), k);
    }
    case 'JV': { // cheer: arms up, no higher than 0.55
      const up = max(hit(u, 0.1, 0.46), hit(u, 0.54, 0.46)); const UP = n === 'santa' ? at(0.65, 0.25, 0.3) : at(0.55, 0.55, 0.25);
      return mix(at(0.45, -0.6, 0.25), UP, ease(up * 1.3));
    }
    case 'HO': { const p = abs(sin(PI * B)); return q(0.15, -0.1 + 0.06 * p, 0.3); } // paws at the chest
    case 'SP': return q(0.75, -0.35, 0.25 + 0.05 * sin(4 * PI * u)); // arms out low
    case 'HF': case 'HG': { // Teo and Santa side by side, facing the lens: a high five, then Santa's arm round him
      const teo = ctx.actor('teo');
      // Teo's right hand and Santa's left are the ones between them
      if ((n === 'teo' ? -1 : 1) !== m) return q(0.62, 0.4 + 0.12 * sin(2 * PI * u * 1.5), 0.25); // the free hand cheers
      const out = teo.dir(-1, 0, 0);
      if (code === 'HF') { // out beside Teo's head, where both faces and both palms are clear
        const P = teo.pos('RightArm').addScaledVector(out, teo.arm * 0.8).addScaledVector(teo.dir(0, 0, 1), 0.06); P.y += teo.arm * 0.2; // v5 gate: out at shoulder height, past his wide head (beside it, his 0.25 m arm put the hand in his cheek, 159.8-160.2 s) and with the bell hanging clear of his chest
        const apart = 0.14 * (1 - ease(hit(u, 0.28, 0.72) * 1.6)); // the palms meet in the middle of the bar
        const face = out.clone().multiplyScalar(n === 'teo' ? 1 : -1);
        const palm = P.addScaledVector(face, -0.004 - apart);
        // v5 gate: a palm move also gives the wrist a gesture target beside it, so the hand rises to it on the gesture path and
        // leaves it the same way (with only a palm, the wrist fell back to the rest pose: Teo's hand through his head and his
        // bell through his chest, 159.8-160.2 s)
        return { palm, n: face, f: V(0, 1, 0), curl: 0.0, wrist: reach(palm.clone().addScaledVector(face, -0.05).add(V(0, -0.04, 0))) };
      }
      if (n === 'teo') return q(0.6, 0.25 + 0.2 * s, 0.35);
      const fwd = teo.dir(0, 0, 1);
      // v5 gate: letting go of the hug, Santa's hand goes straight to his side (BB comes next); falling back to the rest pose in
      // front of the coat put his forearm through it (10.4 cm, 163.5-164.1 s)
      const sl = A.sleeveR ?? 0.03; const hip = A.pos('Spine').addScaledVector(L, (A.santaSide ?? A.belly + 0.1) - 0.1 + sl + 0.025).addScaledVector(F, 0.25 * A.belly).add(V(0, -0.04, 0));
      return { palm: teo.pos('Spine2').addScaledVector(out, -teo.belly * 0.9).addScaledVector(fwd, -teo.belly * 0.55), n: fwd, f: out.clone().negate(), curl: 0.25, wrist: hip };
    }
    case 'HH': { // Ono and Granny: inner hands joined, swinging; outer hands out
      const other = n === 'ono' ? 'granny' : 'ono'; const inner = n === 'ono' ? m > 0 : m < 0;
      if (!inner) return q(0.75, 0.15 + 0.3 * s, 0.25);
      const P = ctx.shoulder(n).lerp(ctx.shoulder(other), 0.5); P.y = 1.14 + 0.08 * s;
      const along = ctx.shoulder(other).sub(ctx.shoulder(n)).setY(0).normalize();
      // v4e: the joined hands a little in front of the pair, so the arms reach instead of folding
      const fw = ctx.actor(n).dir(0, 0, 1).add(ctx.actor(other).dir(0, 0, 1)).setY(0); if (fw.lengthSq() > 1e-6) P.addScaledVector(fw.normalize(), 0.16);
      // v5: palm to palm, 0.03 m apart (each palm 0.015 short of the middle)
      return { palm: P.addScaledVector(along, -0.015), n: along, f: V(0, 1, 0), curl: 0.25 };
    }
    case 'FP': { const w = sin(2 * PI * (t - tb) / BEATLEN) * m; return mix(at(0.5, -0.5, 0.3), at(0.6 + 0.12 * w, 0.55, 0.22), ramp(t, tb, tb + 0.45)); }
    default: return null;
  }
}
