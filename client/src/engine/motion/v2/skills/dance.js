// Beat-locked dancing. Input: song BPM + downbeat time; output: cast events (captured clips, time-warped within +-15 % so their
// own accents land on beats) plus a hand-built layer (bounce, sway, stomp, step-touch: no capture covers them). Everything is a
// pure function of t. Captured accents are MEASURED from each clip posed on the actor; nothing in a capture is damped.
import * as THREE from 'three';
import { applyPose, newPose, BONES } from '../../../human/Clip.js';
import { palmAt, reachPalm } from '../../../Manger58Hands.js';
import { fixLeg } from '../Legs.js';
import { lockFeet, toesUp } from './jump.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
const FULL = Object.fromEntries(BONES.map((b) => [b, 1]));
export const RATE = [0.85, 1.15];
/** under the hand-built moves and before the first beat: a standing capture held almost still (the idle fill may take a step) */
const STILL = 'idle_stand_a';

/** what each age dances */
export const AGE_SETS = {
  toddler: ['bounce', 'sway', 'clap', 'stomp'],
  child: ['bounce', 'sway', 'clap', 'stomp', 'twirlL', 'twirlR', 'hop', 'stepTouch', 'sidestepL', 'sidestepR', 'wiggle'],
  adult: ['sway', 'clap', 'stepTouch'],
  elderly: ['sway', 'clap', 'stepTouch'],
};
const AMP = { toddler: 1, child: 1, adult: 0.8, elderly: 0.55 }; // size of the hand-built layer
/** captured moves: clip + which measured quantity marks the accent */
export const CAPTURED = {
  clap: { clip: 'r60_clap_beat', metric: 'gap', kind: 'min' },
  hop: { clip: 'r60_hop_happy', metric: 'hipY', kind: 'min' },
  wiggle: { clip: 'r60_wiggle_bottom', metric: 'sway', kind: 'both' },
  sidestepL: { clip: 'r60_sidestep_L', metric: 'feet', kind: 'min' },
  sidestepR: { clip: 'r60_sidestep_R', metric: 'feet', kind: 'min' },
  twirlL: { clip: 'r60_twirl_L', metric: 'heading', kind: 'half' },
  twirlR: { clip: 'r60_twirl_R', metric: 'heading', kind: 'half' },
};

/** the quantities an accent is read from, on a posed actor */
export function measure(A) {
  const hand = (s) => { const m = A.b[`${s}HandMiddle1`] ? `${s}HandMiddle1` : A.b[`${s}HandIndex1`] ? `${s}HandIndex1` : `${s}Hand`; return A.pos(`${s}Hand`).add(A.pos(m)).multiplyScalar(0.5); };
  const hips = A.pos('Hips'), l = A.pos('LeftFoot'), r = A.pos('RightFoot');
  const fw = V(0, 0, 1).applyQuaternion(A.b.Hips.getWorldQuaternion(Q()).multiply(A.restQ.Hips.clone().invert()));
  const lat = l.clone().sub(r); lat.y = 0; lat.normalize(); const mid = l.clone().add(r).multiplyScalar(0.5);
  return { gap: hand('Left').distanceTo(hand('Right')), hipY: hips.y, sway: hips.clone().sub(mid).dot(lat), feet: Math.hypot(l.x - r.x, l.z - r.z), heading: Math.atan2(fw.x, fw.z) };
}

/** local extrema of a sampled signal (t ascending, dt constant), parabola-refined; only those in the outer 35 % of the range */
function extrema(vals, dt, kind, loop) {
  const n = vals.length; const lo = Math.min(...vals), hi = Math.max(...vals); const out = [];
  const at = (i) => vals[loop ? ((i % n) + n) % n : clamp(i, 0, n - 1)];
  const W = Math.round(0.12 / dt);
  for (const sg of kind === 'both' ? [1, -1] : [1]) {
    for (let i = 0; i < n; i++) {
      const v = at(i) * sg; if (sg > 0 ? at(i) > lo + 0.45 * (hi - lo) : at(i) < hi - 0.45 * (hi - lo)) continue;
      let ok = true; for (let k = 1; k <= W && ok; k++) ok = at(i - k) * sg > v && at(i + k) * sg >= v; if (!ok) continue;
      if (!loop && (i < 2 || i > n - 3)) continue;
      const a = at(i - 1), b = at(i), c = at(i + 1); const d = a - 2 * b + c; out.push((i + (Math.abs(d) > 1e-12 ? clamp(0.5 * (a - c) / d, -0.5, 0.5) : 0)) * dt);
    }
  }
  return out.sort((a, b) => a - b);
}

/** pose the clip alone on the actor and find its accents: { dur, loop, accents: [clip seconds], period } */
export function measureClip(motion, lib, A, move) {
  const def = CAPTURED[move]; const c = new motion.LabCast(lib).clip(def.clip); const L = A.restPos.Hips.y; const dt = 1 / 120;
  const dur = c.loop ? c.loopLen() / c.fps : c.duration; const P = newPose(); const vals = []; const n = Math.round(dur / dt);
  let h0 = 0, prev = 0, unwrap = 0;
  for (let i = 0; i < n; i++) {
    c.sample(i * dt, P, 1); A.place(V(0, 0, 0), (P.root[2] || 0) * Math.PI / 180, 0, 1); applyPose(A, P, FULL); A.shift('Hips', P.hips[0] * L, P.hips[1] * L, P.hips[2] * L); A.holder.updateMatrixWorld(true);
    let v = measure(A)[def.metric];
    if (def.metric === 'heading') { if (i === 0) { h0 = v; prev = v; } unwrap += Math.atan2(Math.sin(v - prev), Math.cos(v - prev)); prev = v; v = Math.abs(unwrap); void h0; }
    vals.push(v);
  }
  let accents;
  if (def.kind === 'half') { const i = vals.findIndex((v) => v >= Math.PI); accents = i > 0 ? [(i - 1 + (Math.PI - vals[i - 1]) / (vals[i] - vals[i - 1])) * dt] : [dur / 2]; } else accents = extrema(vals, dt, def.kind, c.loop);
  const gaps = accents.slice(1).map((a, i) => a - accents[i]); if (c.loop && accents.length) gaps.push(accents[0] + dur - accents.at(-1));
  gaps.sort((a, b) => a - b);
  return { dur, loop: c.loop, accents, period: gaps.length ? gaps[gaps.length >> 1] : dur };
}

/** choose (every j-th accent -> k beats) and a first accent so that every interval's playback rate is as near 1 as possible */
function fit(M, T, room) {
  const N = M.accents.length; const acc = (i) => M.accents[((i % N) + N) % N] + Math.floor(i / N) * M.dur;
  let best = null;
  for (let j = 1; j <= 4; j++) for (let k = 1; k <= 6; k++) {
    const count = Math.floor((room - 1) / k) + 1; if (count < 1) continue;
    for (let i0 = 0; i0 < (M.loop ? N : N); i0++) {
      const idx = Array.from({ length: count }, (_, m) => i0 + m * j);
      if (!M.loop && idx.at(-1) >= N) continue;
      const rates = idx.slice(1).map((i) => (acc(i) - acc(i - j)) / (k * T));
      if (!rates.length) { if (!M.loop && i0 + j >= N && N > 1) continue; const next = M.loop || i0 + j < N ? (acc(i0 + j) - acc(i0)) / (k * T) : 1; rates.push(next); }
      const off = Math.max(...rates.map((r) => Math.abs(r - 1)));
      const score = off > 0.15 ? 10 + off : off - 0.02 * count; // inside +-15 %: prefer more accents
      if (!best || score < best.score) best = { score, j, k, i0, idx, rates, acc };
    }
  }
  return best;
}

/** blocks: [{ move, from, beats }] in beats from the downbeat.
 *  Returns { events (for MotionCast), layer(A, t), accents: [{ t, move, metric, kind, foot }], rates: [], log: [] } */
export function scheduleDance({ motion, lib, A, profile, bpm, downbeat = 0, blocks }) {
  const T = 60 / bpm; const beat = (n) => downbeat + n * T; const events = []; const accents = []; const rates = []; const layers = []; const log = [];
  for (const b of blocks) {
    if (!AGE_SETS[profile].includes(b.move)) throw new Error(`dance: '${b.move}' is not in the ${profile} set (${AGE_SETS[profile].join(', ')})`);
    const s = beat(b.from), e = beat(b.from + b.beats); const def = CAPTURED[b.move];
    if (!def) { events.push({ act: s, clip: STILL, at: 0.2, rate: 0.12, dur: e - s, blend: 0.3 }); layers.push(handBuilt(b, { s, e, T, beat, AMPk: AMP[profile], accents })); continue; }
    const M = measureClip(motion, lib, A, b.move); b.measured = M;
    if (def.kind === 'half') { // twirl: whole clip in a whole number of beats, its half-turn on a beat
      const n = [Math.floor(M.dur / T), Math.ceil(M.dur / T)].sort((p, q) => Math.abs(M.dur / (p * T) - 1) - Math.abs(M.dur / (q * T) - 1))[0];
      const rate = M.dur / (n * T); const a = M.accents[0]; const bt = downbeat + Math.round((s + a / rate - downbeat) / T) * T; const start = bt - a / rate - (b.trim || 0);
      rates.push(rate); events.push({ act: start, clip: def.clip, at: 0, rate, dur: M.dur / rate, blend: 0.12 });
      accents.push({ t: bt, move: b.move, metric: def.metric, kind: def.kind, from: start, block: b.from }); continue;
    }
    const first = b.from + Math.max(1, Math.ceil(0.45 / T)); const room = b.from + b.beats - first; // accents after the blend in, before the block ends
    const F = fit(M, T, room); if (!F) { log.push(`${b.move}: no accent fits`); continue; }
    if (F.rates.some((r) => r < RATE[0] || r > RATE[1])) log.push(`${b.move}: no playback rate within 15% at ${bpm} BPM (needs ${F.rates.map((r) => r.toFixed(2)).join(', ')})`);
    const times = F.idx.map((_, m) => beat(first + m * F.k) - (b.trim || 0));
    let at = F.acc(F.i0) - F.rates[0] * (times[0] - s);
    if (M.loop) at = ((at % M.dur) + M.dur) % M.dur; else if (at < 0) { log.push(`${b.move}: clip starts ${(-at).toFixed(2)} s late`); }
    const pieceRate = (m) => F.rates[clamp(m, 0, F.rates.length - 1)];
    let u = at;
    for (let m = 0; m < times.length; m++) {
      const t0 = m === 0 ? s : times[m - 1], t1 = times[m]; // up to accent m
      const rate = m === 0 ? pieceRate(0) : pieceRate(m - 1);
      events.push({ act: t0, clip: def.clip, at: Math.max(0, u), rate, dur: t1 - t0, blend: m === 0 ? 0.35 : 0.001 }); rates.push(rate); u += rate * (t1 - t0);
      accents.push({ t: t1 + (b.trim || 0), move: b.move, metric: def.metric, kind: def.kind, block: b.from });
    }
    const t0 = times.at(-1); const rate = pieceRate(times.length - 1); if (e - t0 > 0.02) events.push({ act: t0, clip: def.clip, at: u, rate, dur: e - t0, blend: 0.001 });
    if (b.move === 'clap') layers.push(clapClose(times.map((x) => x + (b.trim || 0)), 0.45 * F.k * T));
  }
  if (events[0].act > 0.05) events.unshift({ act: 0, clip: STILL, at: 0.2, rate: 0.12, dur: events[0].act, blend: 0 });
  return { events, accents, rates, log, layer: (act, t) => { for (const f of layers) f(act, t); } };
}

/** the captured claps do not meet on these bodies (the arm clearance keeps the forearms off the big head and belly): the palms are
 *  closed by hand IK, most on the beat */
function clapClose(times, half) {
  return (A, t) => {
    if (!A.arm) A.arm = A.restPos.LeftArm.distanceTo(A.restPos.LeftForeArm) + A.restPos.LeftForeArm.distanceTo(A.restPos.LeftHand);
    let w = 0; for (const b of times) w = Math.max(w, smooth(1 - Math.abs(t - b) / half)); if (w <= 0.001) return;
    const X = A.dir(1, 0, 0), Z = A.dir(0, 0, 1); const mid = palmAt(A, 'Left').add(palmAt(A, 'Right')).multiplyScalar(0.5).addScaledVector(Z, 0.02);
    const f = Z.clone().add(V(0, 0.9, 0)).normalize();
    for (const [side, m] of [['Left', 1], ['Right', -1]]) { const pole = A.pos(`${side}ForeArm`).sub(A.pos(`${side}Arm`)).normalize().add(A.dir(m * 0.35, -0.25, -0.1)); reachPalm(A, side, m, mid.clone().addScaledVector(X, m * 0.002), X.clone().multiplyScalar(-m), f, w, pole); }
    A.holder.updateMatrixWorld(true);
  };
}

/** move the pelvis / trunk with fn(), then put the ankles where they were (+ off[side]), feet keeping their orientation */
export function plantFeet(A, fn, off = {}, fix = false) {
  const feet = ['Left', 'Right'].map((s) => ({ s, p: A.pos(`${s}Foot`), knee: A.pos(`${s}Leg`).sub(A.pos(`${s}UpLeg`)), fq: A.b[`${s}Foot`].getWorldQuaternion(Q()), tq: A.b[`${s}ToeBase`].getWorldQuaternion(Q()) }));
  fn(); A.holder.updateMatrixWorld(true);
  for (const f of feet) {
    const { s } = f; const hip = A.pos(`${s}UpLeg`); const tgt = off[s] ? f.p.clone().add(off[s]) : f.p;
    const n = tgt.clone().sub(hip).normalize(); const pole = f.knee.clone(); pole.addScaledVector(n, -pole.dot(n)); if (pole.lengthSq() < 1e-6) pole.copy(A.dir(0, 0, 1));
    A.ik(`${s}UpLeg`, `${s}Leg`, `${s}Foot`, tgt, pole);
    for (const [name, q] of [[`${s}Foot`, f.fq], [`${s}ToeBase`, f.tq]]) { const bone = A.b[name]; bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(q)); bone.updateMatrixWorld(true); }
    if (fix) fixLeg(A, s);
  }
  A.holder.updateMatrixWorld(true);
}

function handBuilt(b, { s, e, T, beat, AMPk, accents }) {
  const env = (t) => smooth((t - s) / 0.4) * smooth((e - t) / 0.4);
  const first = b.from + Math.max(1, Math.ceil(0.45 / T)); const inside = []; for (let n = first; beat(n) <= e - 0.4; n++) inside.push(n);
  if (b.move === 'bounce') {
    for (const n of inside) accents.push({ t: beat(n), move: b.move, metric: 'hipY', kind: 'min' });
    return (A, t) => { const w = env(t); if (w <= 0) return; const L = A.restPos.Hips.y; const c = 0.5 + 0.5 * Math.cos(2 * Math.PI * (t - beat(0)) / T);
      plantFeet(A, () => { A.shift('Hips', 0, -L * AMPk * w * (0.02 + 0.07 * c), 0); A.turn('Spine1', 4 * c * w * Math.PI / 180, 0, 0); A.turn('Neck', -3 * c * w * Math.PI / 180, 0, 0); A.turn('LeftArm', 0, 0, w * (0.14 + 0.1 * (1 - c))); A.turn('RightArm', 0, 0, -w * (0.14 + 0.1 * (1 - c))); }, {}, true); };
  }
  if (b.move === 'sway') {
    for (const n of inside) accents.push({ t: beat(n), move: b.move, metric: 'sway', kind: n % 2 === 0 ? 'max' : 'min' });
    return (A, t) => { const w = env(t); if (w <= 0) return; const L = A.restPos.Hips.y; const c = Math.cos(Math.PI * (t - beat(0)) / T); const x = L * 0.11 * AMPk * w * c - w * measure(A).sway; /* the sway replaces the idle's own weight shift */ const roll = 5 * AMPk * w * c * Math.PI / 180;
      plantFeet(A, () => { A.shift('Hips', x, -L * 0.012 * w, 0); A.turn('Spine', 0, 0, roll); A.turn('Spine2', 0, 0, roll * 0.6); A.turn('Neck', 0, 0, -roll * 0.8); A.turn('LeftArm', 0, 0, w * (0.1 + 0.06 * c)); A.turn('RightArm', 0, 0, -w * (0.1 - 0.06 * c)); }, {}, true); };
  }
  // stepping moves: each foot travels only while it is in the air and lands on its beat; a full cycle returns to the start
  const steps = []; // { n (beat of the touchdown), s, from, to } lateral offsets in leg lengths
  if (b.move === 'stomp') inside.forEach((n, i) => steps.push({ n, s: i % 2 ? 'Right' : 'Left', from: 0, to: 0 }));
  else for (let i = 0; i + 4 <= inside.length; i += 4) { const n = inside[i]; const d = 0.24 * (0.5 + 0.5 * AMPk); steps.push({ n, s: 'Left', from: 0, to: d }, { n: n + 1, s: 'Right', from: 0, to: d }, { n: n + 2, s: 'Right', from: d, to: 0 }, { n: n + 3, s: 'Left', from: d, to: 0 }); }
  for (const st of steps) accents.push({ t: beat(st.n), move: b.move, metric: 'touch', kind: 'touch', foot: st.s });
  const dur = 0.75 * T; const lift = 0.2 * Math.max(0.75, AMPk);
  const state = (side, t) => { let x = 0, y = 0; for (const st of steps) { if (st.s !== side) continue; const u = (t - (beat(st.n) - dur)) / dur; if (u >= 1) { x = st.to; continue; } if (u > 0) { x = st.from + (st.to - st.from) * smooth((u - 0.2) / 0.6); /* sideways only while clear of the floor */ y = lift * Math.sin(Math.PI * u ** 1.4); } } return { x, y }; };
  return (A, t) => {
    const w = env(t); const L = A.restPos.Hips.y; const l = state('Left', t), r = state('Right', t); if (w <= 0 && !l.x && !r.x && !l.y && !r.y) return;
    const lat = A.dir(1, 0, 0); const off = { Left: lat.clone().multiplyScalar(l.x * L).add(V(0, l.y * L, 0)), Right: lat.clone().multiplyScalar(r.x * L).add(V(0, r.y * L, 0)) };
    const shift = b.move === 'stomp' ? (r.y - l.y) * 0.45 : 0; const wide = Math.abs(l.x - r.x);
    plantFeet(A, () => { A.shift('Hips', L * ((l.x + r.x) / 2 + shift), -L * (0.012 * w + 0.12 * wide * wide + 0.1 * (l.y + r.y)), 0); A.turn('LeftArm', 0, 0, 0.16 * w); A.turn('RightArm', 0, 0, -0.16 * w); A.turn('Spine1', 0, 0, (l.y - r.y) * 0.5); }, off, true);
  };
}

/** worst distance (frames at 30 fps) between each planned beat accent and the accent measured on the posed actor */
export function accentError(A, pose, accents) {
  const out = []; const dt = 1 / 120;
  for (const a of accents) {
    const t0 = a.t - 0.22, t1 = a.t + 0.22; const vals = []; let prev = null, unwrap = 0;
    if (a.kind === 'half') { // the half turn: heading swept since the clip began
      for (let t = a.from; t <= a.t + 0.6; t += dt) { pose(t); const h = measure(A).heading; if (prev != null) unwrap += Math.atan2(Math.sin(h - prev), Math.cos(h - prev)); prev = h; if (Math.abs(unwrap) >= Math.PI) { out.push({ ...a, frames: Math.abs(t - a.t) * 30, off: t - a.t }); break; } if (t + dt > a.t + 0.6) out.push({ ...a, frames: 99 }); }
      continue;
    }
    for (let t = t0; t <= t1 + 1e-9; t += dt) { pose(t); if (a.kind === 'touch') vals.push(A.pos(`${a.foot}Foot`).y - A.restPos[`${a.foot}Foot`].y); else vals.push(measure(A)[a.metric]); }
    let best = 99, off = 0;
    if (a.kind === 'touch') { let up = false; const base = Math.min(...vals); for (let i = 0; i < vals.length; i++) { if (vals[i] > base + 0.008) up = true; else if (up && vals[i] <= base + 0.004) { best = Math.abs(t0 + i * dt - a.t) * 30; off = t0 + i * dt - a.t; up = false; } } }
    else { const sg = a.kind === 'max' ? -1 : 1; const list = a.kind === 'both' ? [1, -1] : [sg];
      for (const g of list) for (let i = 2; i < vals.length - 2; i++) if (vals[i] * g <= vals[i - 1] * g && vals[i] * g < vals[i + 1] * g && vals[i] * g <= vals[i - 2] * g && vals[i] * g <= vals[i + 2] * g) { const p = vals[i - 1], q = vals[i], r = vals[i + 1], d = p - 2 * q + r; const x = i + (Math.abs(d) > 1e-12 ? clamp(0.5 * (p - r) / d, -0.5, 0.5) : 0); const e = t0 + x * dt - a.t; if (Math.abs(e) * 30 < best) { best = Math.abs(e) * 30; off = e; } } }
    out.push({ ...a, frames: best, off });
  }
  return out;
}

/** schedule, bake and calibrate one dancer: the foot lock and the blends move a captured accent by a few frames, so the measured
 *  offset of each captured block is fed back into its timing (up to 3 passes). Returns { plan, cast, pose(t), acc } */
export function bakeDance({ motion, lib, A, profile, bpm, downbeat = 0, blocks, end }) {
  const list = blocks.map((b) => ({ ...b, trim: 0 })); let best = null;
  for (let pass = 0; pass < 4; pass++) {
    const plan = scheduleDance({ motion, lib, A, profile, bpm, downbeat, blocks: list });
    const cast = new motion.MotionCast({ lib, end: end + 1, people: [{ name: profile, profile, actor: A, start: [0, 0, 0], events: plan.events }] }).bake();
    lockFeet(cast, profile, A);
    const pose = (t) => { cast.pose(t); plan.layer(A, t); toesUp(A); A.holder.updateMatrixWorld(true); };
    const acc = accentError(A, pose, plan.accents.filter((a) => a.t <= end)); const worst = Math.max(0, ...acc.map((a) => a.frames));
    if (!best || worst < best.worst) best = { plan, cast, pose, acc, worst, trim: list.map((b) => b.trim) };
    if (worst <= 0.9) break;
    for (const b of list) { if (!CAPTURED[b.move]) continue; const e = acc.filter((a) => a.block === b.from && a.frames < (a.kind === 'half' ? 30 : 7)).map((a) => a.off).sort((p, q) => p - q); if (e.length) b.trim += (e[0] + e.at(-1)) / 2; }
  }
  return best;
}
