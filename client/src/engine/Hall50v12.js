// Episode 50 "Deck the Halls" VERSION 4, stage `setting.hall = 4` (opt-in). Version 1 is Hall50.js (untouched).
// (v1 header follows) stage `setting.hall`. One continuous performance as a function of song time on one set
// (Hall50Set.js); shots only choose cameras and light. Pattern of Toy5.js (ep 45 v5): the people, hands, gaze and pets use its
// generic methods; this file owns the cast, the journeys, the hand keys, the props and the camera. Plan: projects/ep50-deck-the-halls/PLAN.md.
import * as THREE from 'three';
import { Journey, Person, V, clamp, ease, ramp, pulse, lerp, track, D2R } from './Hill45Rig.js';
import { Actor, mouthTrack } from './Roof45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Toy5Stage } from './Toy5.js';
import { environmentWhite } from './Bells6White.js';
import { buildHall } from './Hall50Set.js';
import DATA from './hall50-data.json';
import { AUNTIE, TEDDY, PIA, BO, NOOR, BISCUIT, MITTEN, RIB_C, RIB_R, RIB_W, ribBearing, LOG_POS, logS, LOG_DIR as LOGDIR2, LOG_AX as LOGAX2, placed, HIDDEN } from './Hall50Routes12.js';
import { buildVillage } from './Hall50Village.js';

const { PI, sin, cos, min, max, abs, atan2, hypot, floor } = Math;
const PERIOD = 0.5573; const PHASE = 0.3855; // beat grid of the song (beats.json)
const beat = (t) => (t - PHASE) / PERIOD;
const bump = (t, times, before = 0.14, after = 0.22) => times.reduce((m, c) => max(m, t < c ? ease(1 - (c - t) / before) : ease(1 - (t - c) / after)), 0);
const hit = (t, at, len = 0.3) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
const noise = (i, seed) => { const v = sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - floor(v); };
const held = (t, seed, period) => { const x = (t + seed * 1.37) / period; const i = floor(x); return lerp(noise(i - 1, seed), noise(i, seed), ease(clamp((x - i) * period / 0.7))) * 2 - 1; };
const blinks = (t, seed) => { const i = floor(t / 4.1); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.1 + noise(k, seed) * 2.6; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };
function calm(t, seed, { smile = 0.6, joy = 0, surprise = 0, closed = 0, mouth = null } = {}) {
  const shut = max(closed, blinks(t, seed));
  // v9: every face keeps moving: slow brow lifts, a look of wonder, asymmetric grins, dimples and a beat bounce on the cheeks (v8 faces were a fixed smile)
  const slow = 0.5 + 0.5 * sin(t * 0.7 + seed * 2.3); const mid = 0.5 + 0.5 * sin(t * 1.9 + seed * 1.1); const fast = 0.5 + 0.5 * sin(t * 3.3 + seed * 0.7); const wonder = max(0, sin(t * 0.45 + seed * 1.9)) ** 3; const bb = max(0, sin((t * 107.67 / 60) * PI * 2 + seed)) * (0.35 + joy * 0.5);
  const asym = 0.12 * sin(seed * 1.3);
  const w = { eyeBlinkLeft: shut, eyeBlinkRight: shut, eyeSquintLeft: 0.08 + joy * 0.28 + 0.1 * mid * joy, eyeSquintRight: 0.08 + joy * 0.28 + 0.1 * fast * joy, cheekSquintLeft: 0.22 + joy * 0.25 + 0.15 * bb, cheekSquintRight: 0.22 + joy * 0.25 + 0.15 * bb,
    eyeWideLeft: surprise * 0.22 + 0.2 * wonder, eyeWideRight: surprise * 0.22 + 0.2 * wonder, browOuterUpLeft: 0.12 + surprise * 0.3 + 0.2 * slow + 0.25 * wonder, browOuterUpRight: 0.12 + surprise * 0.3 + 0.12 * mid + 0.25 * wonder, browInnerUp: 0.03 + surprise * 0.22 + 0.16 * slow + 0.2 * wonder, mouthDimpleLeft: 0.25 * smile, mouthDimpleRight: 0.25 * smile };
  const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
  const sm = min(1, smile + joy * 0.2 + 0.1 * (slow - 0.5) + 0.12 * bb) * (1 - talk * 0.55);
  w.mouthSmileLeft = min(1, sm * (1 + asym)); w.mouthSmileRight = min(1, sm * (1 - asym));
  if (mouth) Object.assign(w, mouth);
  return w;
}

// ------------------------------------------------------------------ places and marks (PLAN.md; the chest and the hooks are on the west side)
export const M = {
  door: V(0, 0, -5.0), handle: (k) => V(-1.85 + 4.05 * k, 1.0, -4.85),
  garland: V(0, 1.6, -5.92), hookTeddy: V(-2.52, 0.95, -5.78), hookPia: V(-2.28, 0.8, -5.78), bale: V(0, 0.45, -6.12),
  chest: V(-1.6, 0, -7.4), hearth: V(0, 0, 0), kindling: V(0.22, 0.12, 0.18), bench: V(-2.4, 0, -1.5), pole: V(3.4, 0, -1.4), gate: V(6.8, 0, 0.4),
  box: V(-2.0, 0.34, -1.8), windowRoom: V(9.85, 0, -1.55), cottageDoor: V(9.4, 0, 0.6),
};
const DOOR_OPEN = (t) => {
  if (t < 14.4) return 0; if (t < 15.9) return 0.22 * (t - 14.4) / 1.5;
  if (t < 17.3) { const u = (t - 15.9) / 1.4; return 0.22 + 0.78 * u * (2 - u); }
  return 1 - 0.012 * max(0, sin(PI * (t - 17.3) / 0.35)) * (t < 17.65 ? 1 : 0);
};
const CHEST_K = (t) => ease((t - 36.5) / 1.0) * (1 - ease((t - 45.5) / 0.6));
const BOX_K = (t) => ease((t - 83.9) / 0.7);
const COTTAGE_DOOR_K = (t) => ease((t - 95.6) / 0.9);
// the chest lid, hinged on the NW long edge: the front (south-east) corner of the north-east end
const LID_H0 = V(-1.81, 0.55, -7.61); const LID_U = V(0.707, 0, -0.707);
const lidCorner = (k) => { const a = k * 100 * D2R; return LID_H0.clone().addScaledVector(LID_U, 0.5).add(V(0.42 * cos(a), 0.6 * sin(a), 0.42 * cos(a))); };
// the log rolls from the yard gap in the kerb into the hearth
const LOG_DIR = V(LOGDIR2[0], 0, LOGDIR2[1]); const LOG_AX = V(LOGAX2[0], 0, LOGAX2[1]); const LOG_S = (t) => logS(t);
const logPos = (t) => { const q = LOG_POS(t); return V(q[0], 0.22 + 0.08 * ramp(t, 54.6, 55.3), q[1]); };
// the star: in the box, shown, carried to the pole, hung at child height, raised in the hush
const STAR_X = 3.4; const STAR_Z = -1.29; // v9: the star rides on the SOUTH face of the pole (in front of it for the south cameras), a gold collar clips it on
const starRise = (t) => ease(clamp((t - 154.4) / 7.7));
const off = (a, x, y, z) => a.dir(x, y, z).multiplyScalar(Math.hypot(x, y, z)); // Actor.dir() is a UNIT vector: v1-v10 used it as a metre offset, so every 'a.dir(0.2, ..)' was 1 m (hands thrown 1 m sideways = missing hands, a star beside her instead of in her hands)
const carryPos = (a) => a.pos('Hips').add(off(a, 0, 0.2, 0.3)); /* v11: in metres from her hips (v10 used holder-local units that are scaled up by her size: the star floated 0.5 m in front of her face, out of reach of the hands) */ // held in both hands in front of the chest (v3: the star is gripped, never floating)
const starPos = (t, A) => {
  if (t < 85.2) return M.box.clone().add(V(0, 0.06, 0));
  if (t < 86.7) return M.box.clone().add(V(0, 0.06, 0)).lerp(carryPos(A.auntie), ramp(t, 85.2, 86.7));
  if (t < 98.0) return carryPos(A.auntie);
  if (t < 99.9) return carryPos(A.auntie).lerp(V(STAR_X, 1.05, STAR_Z), ramp(t, 97.6, 99.2));
  return V(STAR_X, 1.05 + 2.5 * starRise(t) + 0.02 * sin(t * 5.6) * pulse(t, 154.6, 161.8, 0.5), STAR_Z);
};
const starHand = (side) => (A, tt) => starPos(tt, { auntie: A }).clone().add(off(A, side * 0.2, -0.1, -0.02));

// ------------------------------------------------------------------ journeys built from stations
// station = { t: arrive, p: [x, z], h: heading deg (0 south, 90 east, 180 north, -90 west), go: leave time (default arrive), via: [[x, z]], turn: [[t, deg, dur]] }
function route(start, h0, stations, extraFaces = []) {
  const walks = []; const faces = [[0, h0]];
  let prev = { p: start, go: 0 };
  for (const s of stations) {
    const pts = [...(s.via || []), s.p].map(([x, z]) => [x, 0, z]);
    walks.push({ a: prev.go, b: s.t, pts });
    faces.push([s.t - 0.01, s.h, 0.9]); for (const f of s.turn || []) faces.push(f);
    prev = { p: s.p, go: s.go ?? s.t };
  }
  for (const f of extraFaces) faces.push(f);
  faces.sort((a, b) => a[0] - b[0]);
  return new Journey([start[0], 0, start[1]], walks, faces);
}
// v2: every walk comes from Hall50Routes2 (planned around the solids and each other; checked by tools/checks/hall50-nav.mjs)
const ribPos = (t, a0) => { const a = ribBearing(t, a0) * D2R; return V(RIB_C[0] + RIB_R * sin(a), 0, RIB_C[1] + RIB_R * cos(a)); };

// ------------------------------------------------------------------ hand keys (as Toy5): [t, spec, dur]; spec null = relaxed, fn(actor,t) world, or fractions of height in the actor frame
const hands = (keys0) => { const keys = [...keys0].sort((a, b) => a[0] - b[0]); /* v4: keys in time order (an out-of-order key left a hand stuck on an old target) */ return (A, t, relaxed) => {
  const at = (spec) => (spec == null ? relaxed : typeof spec === 'function' ? spec(A, t) : A.local(spec[0] * A.height / A.holder.scale.x * A.k, spec[1] * A.height / A.holder.scale.x * A.k, spec[2] * A.height / A.holder.scale.x * A.k));
  let cur = null; let prev = null;
  for (const [k, spec, dur = 0.6] of keys) { if (t < k) break; prev = cur; cur = [spec, k, dur]; }
  if (!cur) return relaxed.clone();
  const to = at(cur[0]).clone(); const w = ramp(t, cur[1], cur[1] + cur[2]);
  if (w >= 1) return to;
  const a0 = at(prev ? prev[0] : null).clone(); const lift = sin(PI * w) * min(0.07, a0.distanceTo(to) * 0.22);
  const out = a0.lerp(to, w); out.y += lift; return out.addScaledVector(A.dir(0, 0, 1), lift * 0.5);
}; };
const world = (x, y, z) => () => V(x, y, z);
const wf = (fn) => (A, t) => fn(t, A);
// v9: two neighbours in the row hold the SAME point between them, at hand height (v8 chained each hand to the other's moving hand, one of them to itself, so Bo's and Noor's hands went missing)
let ACX = null; const RIBL = (n) => (_x, tt) => ACX[n].pos('RightHand').add(V(0, -0.12, 0.03)); // v9: the other hand grips the same ribbon strand a hand-width below
const MIDH = (a, b) => (_x, tt) => ACX[a].pos('Hips').add(ACX[b].pos('Hips')).multiplyScalar(0.5).add(V(0, 0.14, 0.08));
const LOGB = (lat) => (A, tt) => logPos(tt).clone().add(LOG_DIR.clone().multiplyScalar(-0.74)).add(V(0, 0.14, 0)).addScaledVector(LOG_AX, lat); // v9: hands on the BACK END of the log, level with the pusher (v8: at the log's centre line, out of reach)
const frac = (x, y, z) => (A) => {
  const h = A.height; const hipF = A.hipY / h; const shF = A.shoulderY / h; const armK = A.arm / h / 0.33;
  const yy = hipF + (y - 0.52) * (shF - hipF) / 0.29 - (A.seatDrop || 0) / h; // seated: the hips are lower, the hands follow
  let xx = x * max(armK, A.shoulderX / h / 0.11); let zz = z * max(0.8, armK);
  if (yy > shF + 0.03 && abs(xx) < A.headHalf / h + 0.04) { const s = x >= 0 ? 1 : -1; if (abs(x) > 0.15) xx = s * (A.headHalf / h + 0.05); else zz = max(zz, A.headHalf / h + 0.03); }
  else if (abs(xx) < A.belly / h) zz = max(zz, A.belly / h + 0.015);
  return A.local(xx * h, yy * h, zz * h);
};
const CLAP = (s, times, y = 0.82) => (A, t) => frac(s * (0.03 + 0.06 * (1 - bump(t, times, 0.12, 0.14))), y, 0.26)(A); // v9: claps at the chest, in front of the body (v8: at the belly, hands sank into it)
const WAVE = (s, y, rate = 9) => (A, t) => frac(s * (0.26 + 0.085 * sin(t * rate)), y + 0.02 * sin(t * rate * 0.5), 0.1)(A);
const TUM = (s) => frac(s * 0.075, 0.5, 0.14);
const CHEER = (s) => frac(s * 0.15, 0.97, 0.1);
const wordTimes = (i) => DATA.lines[i].words.map((w) => w.start);
const REF = { 1: 1, 2: 3, 3: 6, 4: 8, 5: 10, 6: 13, 7: 15, 8: 17, 9: 20 }; // refrain n -> timing line
const refrain = (n) => DATA.lines[REF[n]];
const inRef = (t, n) => { const l = refrain(n); return t >= l.start && t < l.end + 0.1; };
const inAnyRef = (t) => Object.keys(REF).some((n) => inRef(t, +n));
const FACE_CAM = (t) => max(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => pulse(t, refrain(n).start - 0.4, refrain(n).end + 0.4, 0.4)));

// who sings which line (A's singer map; assumption: the lead voice is Auntie Lu, the user confirms by ear)
const SINGERS = (i) => {
  const ALL = ['auntie', 'teddy', 'pia', 'bo', 'noor'];
  if (i === 18 || i === 19 || i === 20) return ALL; // 127-140: the lyric invites everyone (A: Noor sings first here)
  if ([1, 3, 6, 8, 10, 13, 15, 17].includes(i)) return ['auntie', 'teddy', 'pia', 'bo']; // refrains; Noor silent (R7, R8) and absent before
  return ['auntie']; // verse lines: the lead voice alone
};

export class Hall50V12Stage extends Toy5Stage {
  static async create() {
    const have = {}; await Promise.all(['auntie', 'teddy', 'pia', 'bo', 'noor', 'biscuit', 'mitten'].map(async (n) => { try { have[n] = (await fetch(`/media/episode-50-cast-v3/${n}.glb`, { method: 'HEAD' })).ok; } catch { have[n] = false; } }));
    const url = (n) => (n === 'biscuit' || n === 'mitten' ? `/media/episode-50-cast-v4/${n}.glb` : `/media/episode-50-cast-${have[n] ? 'v3' : 'v2'}/${n}.glb`); // v5: v3 people (the cartoon cast the user knows), v4 realistic pets // v3 file when it exists, else the v2 one
    // name, height, head ratio, body build
    const specs = [['auntie', 1.5, 0.32, 1.3], ['teddy', 1.24, 0.36, 0.9], ['pia', 1.05, 0.4, 0.95], ['bo', 0.84, 0.46, 1.15], ['noor', 0.95, 0.42, 1.0]];
    const people = await Promise.all(specs.map(async ([n, h, hr, build]) => {
      const g = await loadGLTF(url(n));
      const a = new Person(clone(g.scene), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82;
      const R = a.restPos;
      a.ankle = R.LeftFoot.y; a.hipY = R.Hips.y; a.hipX = abs(R.LeftUpLeg.x); a.shoulderY = R.LeftArm.y; a.shoulderX = abs(R.LeftArm.x);
      a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand);
      const up = h * hr * 0.46;
      a.headPoint = function head() { const p = this.pos('Head'); p.y += up; return p; };
      try { const hj = await (await fetch(`/media/episode-50-cast-${have[n] ? 'v3' : 'v2'}/${n}.head.json`)).json(); if (hj.headTopY) { a.topOff = hj.headTopY - hj.headCentreY; a.headW = hj.halfWidthAtHeadband || hj.headHalfWidth; } } catch { /* v2 model: no measurement */ }
      a.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { m.metalness = /brass|iron|gold|buckle/i.test(m.name) ? 0.8 : 0; } });
      return a;
    }));
    const s = new Hall50V12Stage();
    s.set = buildHall({ gateDeg: 75, detail: 3, doorSill: false, benchProps: true, barnDecor: true }); s.group = s.set.group; s.version = 12;
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    people.forEach((a, i) => { a.waveRate = [8.4, 11.5, 12.8, 14.5, 13.2][i]; s.group.add(a.holder); });
    s.pets = { biscuit: await Actor.load(url('biscuit'), 'biscuit'), mitten: await Actor.load(url('mitten'), 'mitten') };
    for (const a of Object.values(s.pets)) s.group.add(a.holder);
    // fur clumps must not receive or cast shadow (their own shadow made the coat look speckled)
    for (const a of Object.values(s.pets)) a.holder.traverse((o) => { if (o.isMesh && /fur/i.test(o.name)) { o.receiveShadow = false; o.castShadow = false; } });
    s.village = buildVillage({ detail: 3, cleanSigns: true, palette2: true, fullSnowman: true, richTrees: true }); s.group.add(s.village.group);
    s.mouth = mouthTrack(DATA.lines);
    s.paths = { auntie: AUNTIE, teddy: TEDDY, pia: PIA, bo: BO, noor: NOOR, biscuit: BISCUIT, mitten: MITTEN };
    return s;
  }

  /** v2: hands stay in front of the shoulder line, and nobody overlaps a solid or another body (the planner's small corrections are applied to the whole body) */
  /** v4: turning on the spot is done by STEPPING (user: turns looked robotic): a foot stays planted until the body has moved or turned away from it, then it steps (0.36 s, lifted) to its new place; the other foot follows 0.13 s later. Deterministic: simulated from the end of the last walk. */
  standFeet(A, J, t) {
    const c = (this._feet ??= {}); const key = A.name; if (c[key]?.t === t) return c[key].r;
    const lat = A.hipX + 0.02; const spot = (st, side) => V(st.p.x + side * lat * cos(st.heading), 0, st.p.z - side * lat * sin(st.heading));
    let t0 = t; for (let k = 0; k < 120; k++) { if (J.at(t0).walk) break; t0 -= 0.1; if (t0 <= 0) { t0 = 0; break; } }
    const s0 = J.at(t0); const P = { L: spot(s0, 1), R: spot(s0, -1) }; const S = { L: null, R: null }; const STEP = 0.36;
    for (let ti = t0; ; ti = Math.min(t, ti + 0.05)) {
      const st = J.at(ti);
      for (const [k, side] of [['L', 1], ['R', -1]]) {
        if (S[k] && ti >= S[k].t0 + STEP) { P[k] = S[k].to; S[k] = null; }
        if (!S[k]) {
          const d = spot(st, side);
          if (st.walk) P[k] = d;
          else if (P[k].distanceTo(d) > 0.15) { const other = S[k === 'L' ? 'R' : 'L']; if (!other || (k === 'R' && ti >= other.t0 + 0.13)) S[k] = { t0: ti, from: P[k].clone(), to: d }; }
        }
      }
      if (ti >= t) break;
    }
    const r = {};
    for (const k of ['L', 'R']) { const q = S[k]; if (q) { const u = clamp((t - q.t0) / STEP); r[k] = { p: q.from.clone().lerp(q.to, ease(u)), lift: sin(PI * u) }; } else r[k] = { p: P[k].clone(), lift: 0 }; }
    c[key] = { t, r }; return r;
  }

  person(A, J, t, cam, o) {
    const guard = (tr, side) => (AA, tt, relaxed) => {
      const v = tr(AA, tt, relaxed).clone(); const sh = AA.pos(`${side}Arm`); const f = AA.dir(0, 0, 1);
      const d = v.clone().sub(sh).dot(f); const m = 0.03 * AA.height;
      if (d < m) v.addScaledVector(f, m - d);
      // v4: a hand never ends inside its own body (torso ellipse, head sphere) and never beyond what the arm can reach
      const L = AA.holder.worldToLocal(v.clone());
      const hw = AA.shoulderX * 0.95 + 0.02; const hd = AA.belly + 0.03; const y0 = AA.hipY - (AA.seatDrop || 0) - (AA.kneelDrop || 0) - 0.04; const y1 = AA.shoulderY - (AA.seatDrop || 0) - (AA.kneelDrop || 0) + 0.02;
      if (L.y > y0 && L.y < y1 && Math.abs(L.x) < hw + 0.04) { const r = Math.hypot(L.x / hw, L.z / hd); if (r < 1) { const k = r < 1e-3 ? 0 : 1.04 / r; if (k) { L.x *= k; L.z *= k; } else L.z = hd * 1.04; } }
      const w = AA.holder.localToWorld(L.clone());
      const hp = AA.headPoint(); const hr = (AA.headW || AA.headHalf) + 0.03; const dh = w.clone().sub(hp); const dl = dh.length();
      if (dl < hr && dl > 1e-4) w.copy(hp).addScaledVector(dh, hr / dl); // (hands may touch the head when dressing a friend: those windows are left alone)
      const rd = w.clone().sub(sh); const rl = rd.length(); const reach = AA.arm * 0.97; if (rl > reach) w.copy(sh).addScaledVector(rd, reach / rl);
      return w;
    };
    // v3: seated on the low bench (seat top 0.22 m) the hip joint sits at 0.27 m for everyone, feet on the ground; hand keys follow the lowered hips
    const sk = o.seat?.(t) || 0; const base = o.crouch; A.seatDrop = sk * max(0, A.hipY - (A.hipY > 0.5 ? 0.335 : 0.285)); A.kneelDrop = (o.kneel?.(t) || 0) * A.hipY * 0.42;
    if (o.seat) o = { ...o, crouch: (tt) => (base?.(tt) || 0) * (1 - (o.seat(tt) || 0)) + (o.seat(tt) || 0) * 0.2 / A.height };
    const r = super.person(A, J, t, cam, { ...o, left: guard(o.left, 'Left'), right: guard(o.right, 'Right') });
    const pl = (this._placed ??= {}).t === t ? this._placed.m : (this._placed = { t, m: placed(t) }).m;
    const m = pl[A.name];
    if (m) { const dx = m.q[0] - m.p[0]; const dz = m.q[1] - m.p[1]; if (dx * dx + dz * dz > 1e-8) { A.holder.position.x += dx; A.holder.position.z += dz; A.holder.updateMatrixWorld(true); } }
    return r;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  point(v, t, cam) {
    if (v === 'cam') return cam;
    if (Array.isArray(v)) return V(...v);
    if (v === 'star') return starPos(t, this.actors);
    if (v === 'fire') return V(0, 0.6, 0);
    if (v === 'box') return V(-2.0, 0.4, -1.8);
    if (this.pets[v]) return this.pets[v].headPoint();
    return this.actors[v].headPoint();
  }

  camera(cam, shot, u, D) {
    const c = shot.camera?.hall || {}; const t = (shot.start_override || 0) + u;
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.7 + clamp(u / D) * 0.3;
    const at = (a, b) => V(...a).lerp(V(...(b || a)), c.crane ? ease(clamp((u - c.crane) / (D - c.crane))) : k);
    let from = c.from ? at(c.from, c.to) : V(0, 1, 0); let look = at(c.look, c.look2);
    if (c.arc) { const a = lerp(c.arc.a0, c.arc.a1, k) * D2R; from = V(c.arc.c[0] + c.arc.r * cos(a), c.arc.h, c.arc.c[1] + c.arc.r * sin(a)); }
    if (c.follow) { const p = (this.paths[c.follow.id] || AUNTIE).at(t).p; look.add(V(p.x, 0, p.z)); from.add(V(p.x * 0.5, 0, p.z * 0.5)); if (c.follow.off) from.add(V(...c.follow.off)); }
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    const fk = c.crane ? ease(clamp((u - c.crane) / (D - c.crane))) : k;
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, fk); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  /** the lens, a person, a point: windows of [from, to, target] */
  gazeOf(A, t, cam, windows, dflt) {
    const w = windows.find(([a, b]) => t >= a && t < b);
    const tgt = w ? w[2] : dflt;
    return tgt == null ? null : this.point(typeof tgt === 'function' ? tgt(t) : tgt, t, cam);
  }

  pose(t, camera) {
    const A = this.actors; const AC = A; ACX = A; const set = this.set; const gk = 1 - 0.6 * pulse(t, 141.0, 153.6, 0.5); /* v9: a narrower stance while they walk the ribbon circle (v8 lunged, knees bent) */ const cam = camera.position.clone();
    const J = this.paths;
    const line = DATA.lines.find((l) => t >= l.start - 0.05 && t < l.end + 0.15);
    const singers = line ? SINGERS(line.i) : [];
    const shape = line ? this.mouth(t) : null;
    const sings = (n) => (shape && singers.includes(n) ? shape : null);
    const toCam = (n) => (line && singers.includes(n) ? 0.55 * pulse(t, line.start - 1.1, line.end + 0.4, 0.5) : 0);
    const dBeat = (x) => abs(sin(beat(x) * PI));

    // ---------------- set effects that follow the song time
    set.setDoor?.(DOOR_OPEN(t)); set.setChest?.(CHEST_K(t)); set.setBox?.(BOX_K(t));
    set.setCottageDoor?.(COTTAGE_DOOR_K(t));
    const fireLevel = t < 58.4 ? 0 : t < 62.9 ? ramp(t, 58.4, 62.9) : 1;
    set.fire?.update(t, fireLevel); this.village?.update(t, camera);
    set.lanterns?.set(t < 109.8 ? 0.8 : 1);
    const bulbOn = ramp(t, 109.8, 112.5); const bulbHush = t > 154 && t < 162.1 ? 0.65 + 0.35 * (1 - ramp(t, 154, 155.5)) * 0 : 1;
    set.bulbs?.garland.set(bulbOn * (t > 154 && t < 162.1 ? 0.6 : 1), ramp(t, 109.8, 112.2));
    set.bulbs?.eave.set(bulbOn * (t > 154 && t < 162.1 ? 0.6 : 1), ramp(t, 110.4, 113.4));
    const poleLit = ramp(t, 162.1, 164.4); set.bulbs?.pole.set(poleLit, poleLit);
    set.bulbs?.cottage.set(ramp(t, 109.8, 112.5) * 0.7 + 0.3 * ramp(t, 163.3, 165.5), ramp(t, 163.3, 166));
    set.sky?.update(t, camera); set.snow?.update(t, camera); set.smoke?.update(t); set.burst?.update(t); set.notes?.update(t);

    // ---------------- Auntie Lu (the lead singer)
    const hearthR = (p) => hypot(p.x, p.z);
    this.person(A.auntie, AUNTIE, t, cam, {
      style: { reach: 0.8, width: 0.1, bob: 0.02, sway: 0.035, hipYaw: 0.06, roll: 0.05, chest: 0.05, swing: 0.17, out: 0.11, lean: 0.03, clear: 0.045, toeOut: 0.16, breath: 1.7, seed: 1.2 },
      kneel: track([[56.7, 0], [57.6, 1], [60.4, 1], [61.4, 0], [119.4, 0], [120.0, 1], [126.0, 1], [126.8, 0], [154.4, 0], [155.0, 1], [162.0, 1], [162.8, 0]]),
      seat: track([[68.6, 0], [69.8, 1], [78.9, 1], [79.6, 0]]),
      crouch: () => (t > 68.6 && t < 92.2 ? 0.1 * pulse(t, 69.2, 79.0, 0.6) + 0.1 * pulse(t, 83.2, 91.6, 0.6) : 0),
      lean: track([[20.3, 0], [21.0, 0.12], [21.6, 0], [36.4, 0], [36.9, 0.22], [37.6, 0], [56.8, 0], [57.8, 0.3], [58.8, 0.34], [60.2, 0.1], [60.6, 0], [83.9, 0], [84.4, 0.26], [86.5, 0.1], [86.9, 0]]),
      left: hands([
        [0, null, 0.1],
        [22.1, CLAP(1, wordTimes(1)), 0.4], [25.8, null, 0.5], [26.8, CLAP(1, [26.9, 28.6, 30.2]), 0.4], [30.4, null, 0.5],
        [30.9, TUM(1), 0.4], [34.7, null, 0.5],
        [36.1, (A, tt) => lidCorner(CHEST_K(tt)), 0.4], [37.6, null, 0.6], [38.0, world(-1.45, 0.6, -7.4), 0.4], [38.4, frac(0.12, 0.92, 0.22), 0.3], [39.6, null, 0.5],
        [40.8, frac(0.2, 0.86, 0.14), 0.5], [43.6, null, 0.6], [44.2, CLAP(1, wordTimes(6)), 0.4], [48.0, null, 0.5],
        [49.2, world(-2.12, 1.3, -4.95), 0.5], [50.1, frac(0.1, 0.5, 0.2), 0.5],
        [56.7, world(0.38, 0.28, 0.4), 0.8], [60.8, null, 0.6],
        [62.4, frac(0.2, 0.62, 0.14), 0.5], [65.4, null, 0.8],
        [68.5, frac(0.15, 0.4, 0.24), 0.6], [70.0, frac(0.1, 0.58, 0.26), 0.3], [79.0, frac(0.22, 0.66, 0.14), 0.4], [80.0, null, 0.6],
        [82.8, frac(0.12, 0.35, 0.2), 0.6], [83.8, world(-1.7, 0.42, -1.84), 0.4], [85.0, starHand(1), 0.35],
        [100.0, null, 0.7],
        [118.5, frac(0.3, 0.55, 0.2), 0.5], [119.5, frac(0.32, 0.5, 0.24), 0.5], [121.6, wf((tt) => V(A.bo.pos('Spine1').x, 0.5, A.bo.pos('Spine1').z)), 0.5], [123.3, null, 0.5],
        [127.0, null, 0.5], [136.0, null, 0.5], [140.0, CHEER(1), 0.4], [143.0, CLAP(1, Array.from({ length: 12 }, (_, i) => 143.2 + i * 1.115)), 0.5], [150.6, null, 0.8],
        [154.4, wf((tt) => V(4.3, 0.4, -1.05 + 0.05 * sin(tt * 5.6))), 0.8], [162.0, CHEER(1), 0.3], [163.5, (_a, tt) => ACX.bo.pos('LeftArm').add(V(0.04, 0.0, 0.05)), 0.7], [165.8, WAVE(1, 0.78, 8), 0.6], [171.5, null, 0.8],
      ]),
      right: hands([
        [0, null, 0.1], [8.0, world(-3.25, 1.0, -3.05), 0.7], [9.5, frac(-0.12, 0.5, 0.17), 0.6],
        [20.3, world(0.0, 1.58, -5.92), 0.9], [21.4, frac(-0.1, 0.55, 0.17), 0.5],
        [22.1, CLAP(-1, wordTimes(1)), 0.4], [25.8, null, 0.5], [26.8, CLAP(-1, [26.9, 28.6, 30.2]), 0.4], [30.4, null, 0.5],
        [30.9, TUM(-1), 0.4], [34.7, null, 0.5],
        [36.1, (A, tt) => lidCorner(CHEST_K(tt)), 0.4], [37.6, null, 0.6], [38.0, world(-1.35, 0.6, -7.5), 0.4], [38.4, (_a, tt) => AC.bo.headPoint().add(V(0, 0.1, 0.12)), 0.3], [39.0, null, 0.5],
        [40.8, frac(-0.12, 0.7, 0.2), 0.4], [43.6, null, 0.6], [44.2, CLAP(-1, wordTimes(6)), 0.4], [48.0, null, 0.5],
        [50.1, frac(-0.12, 0.52, 0.2), 0.5], [51.2, world(-1.3, 0.45, -2.1), 0.6], [52.0, null, 0.6],
        [56.7, (_a, tt) => AC.auntie.pos('LeftHand').add(V(0.0, 0.0, 0.0)), 0.7], [60.8, null, 0.6],
        [64.4, null, 0.4], [65.2, frac(-0.2, 0.62, 0.15), 0.5], [67.0, null, 0.8],
        [68.5, frac(-0.12, 0.4, 0.2), 0.6], [70.55, frac(-0.07, 0.56, 0.28), 0.18], [70.9, frac(-0.12, 0.5, 0.26), 0.3], [71.7, frac(-0.07, 0.56, 0.28), 0.15], [72.2, frac(-0.14, 0.5, 0.26), 0.3], [72.6, frac(-0.34, 0.66, 0.12), 0.4], [74.0, frac(-0.1, 0.5, 0.26), 0.5],
        [83.3, frac(-0.12, 0.35, 0.2), 0.6], [83.8, world(-2.06, 0.42, -1.92), 0.4], [85.0, starHand(-1), 0.35],
        [100.0, null, 0.7],
        [104.0, frac(-0.22, 0.4, 0.2), 0.5], [106.0, null, 0.8],
        [118.5, frac(-0.3, 0.55, 0.2), 0.5], [119.5, frac(-0.32, 0.5, 0.24), 0.5], [121.6, wf((tt) => V(A.noor.pos('Spine1').x, 0.5, A.noor.pos('Spine1').z)), 0.5], [123.3, null, 0.5],
        [127.0, MIDH('auntie', 'bo'), 0.5], [136.0, null, 0.5], [140.0, CHEER(-1), 0.4], [143.0, CLAP(-1, Array.from({ length: 12 }, (_, i) => 143.2 + i * 1.115)), 0.5], [150.6, null, 0.8],
        [154.4, wf((tt) => V(4.3, 0.4, -0.85 + 0.05 * cos(tt * 5.6))), 0.8], [162.0, CHEER(-1), 0.3], [163.5, (_a, tt) => ACX.noor.pos('RightArm').add(V(-0.04, 0.0, 0.05)), 0.7], [165.8, null, 0.5], [171.5, null, 0.8],
      ]),
      grip: (tt, side) => ((side === 'Right' && tt > 8 && tt < 21.5) || (side === 'Left' && tt > 49.4 && tt < 61) || (side === 'Right' && tt > 85 && tt < 100) ? 0.65 : 0.3),
      laugh: (tt) => pulse(tt, 86.9, 88.4) * abs(sin(tt * 9)) * 0.5 + pulse(tt, 131.6, 135.8, 0.5) * abs(sin(tt * 9)) * 0.4,
      nod: (tt) => hit(tt, 21.3, 0.5) * 0.05,
      gaze: (P, tt) => {
        const wins = [[0, 2, [-5, 1.4, -2]], [8, 9.8, [-3.3, 1.0, -3.5]], [13, 15.9, [-1.85, 1.0, -4.85]], [20.2, 21.8, [0, 1.6, -5.9]], [36.2, 37.8, 'bo'], [38.0, 39.3, 'bo'], [39.6, 43.9, [0.6, 1.6, -5.0]], [56.5, 60.8, [0.2, 0.3, 0.2]], [61.2, 63.0, [0, 0.8, 0]], [70.0, 72.6, 'bo'], [83.4, 87.5, 'box'], [87.5, 92, 'star'], [97.5, 100, 'star'], [104.5, 109, 'noor'], [109.9, 112, [3, 6, -8]], [119, 123, 'bo'], [141, 154, 'bo'], [154.4, 162.0, 'star'], [162.0, 165.5, 'noor']];
        const g = this.gazeOf(P, tt, cam, wins, 'cam') || cam;
        return g.clone().lerp(cam, max(toCam('auntie'), FACE_CAM(tt) * 0.5));
      },
      tilt: (tt) => pulse(tt, 46, 60, 1) * 0.06,
    });
    const hitA = bump(t, [14.2], 0.1, 0.5);
    A.auntie.face(calm(t, 1, { smile: 0.75, mouth: sings('auntie'), joy: max(pulse(t, 48.6, 56.4, 0.4) * 1.0, pulse(t, 21.2, 22.6), pulse(t, 86.7, 89), pulse(t, 121.7, 124), pulse(t, 162.1, 170)), surprise: max(hitA, pulse(t, 86.6, 87.6)) }));

    // ---------------- Teddy (7, the strong helper)
    this.person(A.teddy, TEDDY, t, cam, {
      style: { reach: 0.86, width: 0.07 * gk, bob: 0.03, sway: 0.02, hipYaw: 0.1, roll: 0.06, chest: 0.08, swing: 0.3, out: 0.08 * gk, lean: 0.03, clear: 0.055, toeOut: 0.1, breath: 2.15, seed: 4.1 },
      lean: track([[10.0, 0], [10.6, 0.3], [11.2, 0], [13.4, 0], [14.5, 0.3], [15.9, 0.32], [16.6, 0], [51.4, 0.3], [55.2, 0.3], [55.8, 0], [95, 0]]),
      crouch: (tt) => (inRef(tt, 2) ? 0.025 * abs(sin(beat(tt) * PI * 0.5 + 0.6)) : 0) + 0.035 * pulse(tt, 49.0, 55.8, 0.3) * abs(sin(beat(tt) * PI)) + (inRef(tt, 3) ? 0.02 * abs(sin(beat(tt) * PI)) : 0) + (inRef(tt, 7) ? 0.012 * abs(sin(beat(tt) * PI * 0.5)) : 0) + (inRef(tt, 8) ? 0.04 * pulse(tt, 123.8, 124.6, 0.2) : 0),
      left: hands([[0, null, 0.1], [10.3, world(-3.5, 0.8, -3.4), 0.5], [11.6, frac(0.07, 0.5, 0.18), 0.5], [13.0, (A, tt) => M.handle(DOOR_OPEN(tt)).clone().add(V(0, 0.0, 0.0)), 0.5], [16.0, null, 0.6],
        [22.1, CLAP(1, wordTimes(1)), 0.4], [25.8, null, 0.6], [26.4, world(-2.52, 0.96, -5.7), 0.5], [27.2, null, 0.6],
        [30.9, TUM(1), 0.4], [34.7, null, 0.5], [37.4, world(-1.4, 0.55, -7.2), 0.5], [38.0, frac(0.1, 0.92, 0.14), 0.4], [39.0, null, 0.5],
        [44.2, frac(0.04, 0.88, 0.12), 0.3], [44.9, null, 0.3], [48.5, null, 0.5],
        [51.0, LOGB(0.5), 0.5], [55.0, null, 0.5],
        [58.4, frac(0.15, 0.5, 0.2), 0.7], [62.4, frac(0.2, 0.62, 0.14), 0.5], [65.8, null, 0.6],
        [66.4, frac(0.2, 0.5, 0.18), 0.5], [70, null, 0.5], [72.5, frac(0.02, 0.56, 0.2), 0.3], [74.7, (A, tt) => frac(0.09 + 0.05 * sin(beat(tt) * PI), 0.76 + 0.1 * bump(tt, wordTimes(10), 0.1, 0.2), 0.3)(A), 0.4], [78.6, null, 0.5],
        [80, null, 0.4], [87.8, frac(0.2, 0.7, 0.2), 0.6], [91.5, null, 0.6],
        [99.0, frac(0.12, 0.4, 0.2), 0.5], [103.2, CLAP(1, [103.4, 103.9]), 0.4], [105.0, null, 0.6],
        [114.2, frac(0.04, 0.55, 0.14), 0.5], [118.2, null, 0.5], [120.7, CLAP(1, [120.74, 121.3]), 0.4], [122.0, null, 0.5],
        [124.8, (_a, tt) => AC.pia.pos('RightHand'), 0.1], [127.0, MIDH('teddy', 'pia'), 0.5], [136.0, frac(0.15, 0.97, 0.1), 0.4], [140.0, CHEER(1), 0.4],
        [143.0, RIBL('teddy'), 0.4], [150.6, null, 0.8], [154.4, frac(0.05, 0.6, 0.25), 0.8], [162.0, CHEER(1), 0.3], [166.5, WAVE(1, 0.8, 11), 0.6], [171.5, null, 0.8]]),
      right: hands([[0, null, 0.1], [10.3, world(-3.5, 0.8, -3.3), 0.5], [11.6, frac(-0.07, 0.5, 0.18), 0.5], [13.0, (A, tt) => M.handle(DOOR_OPEN(tt)).clone().add(V(0.0, 0.13, 0.0)), 0.5], [16.0, null, 0.6],
        [22.1, CLAP(-1, wordTimes(1)), 0.4], [25.8, null, 0.6], [26.3, world(-2.52, 0.96, -5.72), 0.5], [27.2, null, 0.6],
        [30.9, TUM(-1), 0.4], [34.7, null, 0.5], [37.4, world(-1.2, 0.55, -7.3), 0.5], [38.0, (_a, tt) => AC.teddy.headPoint().add(V(0.0, 0.14, 0.04)), 0.4], [38.9, null, 0.5],
        [44.2, null, 0.4], [51.0, LOGB(0.3), 0.5], [55.0, null, 0.5],
        [58.4, frac(-0.15, 0.5, 0.2), 0.7], [62.4, frac(-0.2, 0.62, 0.14), 0.5], [65.8, null, 0.6],
        [66.4, frac(-0.2, 0.5, 0.18), 0.5], [70, null, 0.5], [72.5, frac(-0.02, 0.56, 0.2), 0.3], [74.7, (A, tt) => frac(-0.09 - 0.05 * sin(beat(tt) * PI), 0.76 + 0.1 * bump(tt, wordTimes(10), 0.1, 0.2), 0.3)(A), 0.4], [78.6, null, 0.5],
        [87.8, frac(-0.2, 0.7, 0.2), 0.6], [91.5, null, 0.6],
        [99.0, frac(-0.12, 0.4, 0.2), 0.5], [103.2, CLAP(-1, [103.4, 103.9]), 0.4], [105.0, null, 0.6],
        [114.2, frac(-0.04, 0.55, 0.14), 0.5], [118.2, null, 0.5], [120.7, CLAP(-1, [120.74, 121.3]), 0.4], [122.0, null, 0.5],
        [127.0, null, 0.5], [136.0, frac(-0.15, 0.97, 0.1), 0.4], [140.0, CHEER(-1), 0.4], [143.0, frac(-0.22, 0.98, 0.12), 0.5], [150.4, null, 0.8], [154.4, frac(-0.05, 0.6, 0.25), 0.8], [162.0, CHEER(-1), 0.3], [171.5, null, 0.8]]),
      grip: (tt, side) => (tt > 51 && tt < 55.2 ? 0.45 : 0.3),
      gaze: (P, tt) => {
        const wins = [[10, 12, [-3.3, 0.9, -3.4]], [13.5, 16.5, 'bo'], [16.5, 21, [0, 1, -5.5]], [26.2, 27.0, [-2.52, 0.95, -5.78]], [36.3, 38.5, [-1.4, 0.5, -7.3]], [44, 50, 'auntie'], [51, 55.4, [0, 0.2, -0.5]], [62, 65, [0, 0.4, 0]], [70.5, 73, 'auntie'], [83.4, 87, 'box'], [87, 92, 'star'], [98, 101, 'star'], [104.5, 109, 'noor'], [112, 114, [3, 5, -8]], [119, 123, 'pia'], [141, 154, 'star'], [154.4, 162, 'star']];
        const g = this.gazeOf(P, tt, cam, wins, 'cam') || cam;
        return g.clone().lerp(cam, max(toCam('teddy'), FACE_CAM(tt) * 0.45));
      },
    });
    A.teddy.face(calm(t, 4, { smile: 0.7, mouth: sings('teddy'), joy: max(pulse(t, 48.6, 56.4, 0.4) * 1.0, pulse(t, 36.9, 38.6), pulse(t, 102.4, 104), pulse(t, 121, 124), pulse(t, 162.1, 170), inRef(t, 2) ? 0.7 : 0), surprise: max(bump(t, [14.2], 0.1, 0.4), pulse(t, 36.6, 37.6), pulse(t, 86.6, 87.6)) }));

    // ---------------- Pia (5, makes things pretty, shares her crown)
    this.person(A.pia, PIA, t, cam, {
      style: { reach: 0.85, width: 0.06 * gk, bob: 0.028, sway: 0.024, hipYaw: 0.09, roll: 0.05, chest: 0.06, swing: 0.24, out: 0.1 * gk, lean: 0.015, clear: 0.045, toeOut: 0.14, breath: 2.5, seed: 6.3 },
      lean: track([[10.0, 0], [10.8, 0.25], [11.4, 0], [51.4, 0.3], [55.2, 0.3], [55.8, 0]]),
      seat: track([[68.6, 0], [69.8, 1], [77.4, 1], [78.2, 0]]), // v9: Pia really sits on the bench (v8: she stood at its west end, legs inside the seat)
      crouch: (tt) => (inRef(tt, 2) ? 0.02 * abs(sin(beat(tt) * PI * 0.5)) : 0) + 0.035 * pulse(tt, 49.0, 55.8, 0.3) * abs(sin(beat(tt) * PI)) + (inRef(tt, 8) ? 0.05 * pulse(tt, 124.4, 125.4, 0.2) : 0),
      left: hands([[0, null, 0.1], [10.5, world(-2.45, 0.7, -3.35), 0.5], [11.8, frac(0.07, 0.5, 0.18), 0.5],
        [22.1, CLAP(1, wordTimes(1)), 0.4], [25.8, null, 0.6], [27.9, world(-2.28, 0.82, -5.7), 0.5], [28.9, null, 0.6],
        [30.9, TUM(1), 0.4], [34.7, null, 0.5], [37.4, world(-1.5, 0.52, -7.15), 0.5], [38.0, (_a, tt) => AC.pia.headPoint().add(V(0.1, (AC.pia.topOff ?? 0.1) * 0.9, 0.0)), 0.4], [38.9, null, 0.5],
        [44.2, frac(0.06, 0.88, 0.12), 0.3], [44.9, null, 0.3],
        [51.0, LOGB(0.05), 0.5], [55.0, null, 0.5],
        [58.4, frac(0.16, 0.5, 0.2), 0.7], [62.4, frac(0.2, 0.62, 0.14), 0.5], [65.8, null, 0.6],
        [66.4, frac(0.2, 0.5, 0.18), 0.5], [70, null, 0.5], [74.7, (A, tt) => frac(0.05, 0.54 + 0.1 * bump(tt, wordTimes(10), 0.1, 0.2), 0.24)(A), 0.4], [78.6, null, 0.5],
        [87.8, frac(0.22, 0.72, 0.2), 0.6], [91.5, null, 0.6],
        [114.2, frac(0.04, 0.55, 0.14), 0.5], [118.2, null, 0.5], [120.7, CLAP(1, [120.74, 121.3]), 0.4], [121.45, null, 0.3], [121.9, (a, tt) => this.crownTarget(tt).add(off(a, 0.1, 0, 0)), 0.45], [123.9, (a, tt) => this.crownTarget(tt).add(off(a, 0.1, 0, 0)), 0.1], [124.5, null, 0.5], [125.0, CHEER(1), 0.4], [126.2, null, 0.4],
        [127.0, MIDH('pia', 'noor'), 0.5], [136.0, frac(0.15, 0.97, 0.1), 0.4], [140.0, CHEER(1), 0.4],
        [143.0, RIBL('pia'), 0.4], [150.6, null, 0.8], [154.4, frac(0.04, 0.82, 0.14), 0.7], [162.0, CHEER(1), 0.3], [166.5, WAVE(1, 0.8, 12), 0.6], [171.5, null, 0.8]]),
      right: hands([[0, null, 0.1], [10.5, world(-2.45, 0.7, -3.4), 0.5], [11.8, frac(-0.07, 0.5, 0.18), 0.5],
        [22.1, CLAP(-1, wordTimes(1)), 0.4], [25.8, null, 0.6], [27.9, world(-2.28, 0.82, -5.7), 0.5], [28.9, null, 0.6],
        [30.9, TUM(-1), 0.4], [34.7, null, 0.5], [37.4, world(-1.4, 0.52, -7.2), 0.5], [38.0, (_a, tt) => AC.pia.headPoint().add(V(-0.1, (AC.pia.topOff ?? 0.1) * 0.9, 0.0)), 0.4], [38.9, null, 0.5],
        [51.0, LOGB(-0.15), 0.5], [55.0, null, 0.5],
        [58.4, frac(-0.16, 0.5, 0.2), 0.7], [62.4, frac(-0.2, 0.62, 0.14), 0.5], [65.8, null, 0.6],
        [66.4, frac(-0.2, 0.5, 0.18), 0.5], [70, null, 0.5], [74.7, (A, tt) => frac(-0.05, 0.54 + 0.1 * bump(tt, wordTimes(10), 0.1, 0.2), 0.24)(A), 0.4], [78.6, null, 0.5],
        [87.8, frac(-0.22, 0.72, 0.2), 0.6], [91.5, null, 0.6],
        [114.2, frac(-0.04, 0.55, 0.14), 0.5], [118.2, null, 0.5], [120.7, CLAP(-1, [120.74, 121.3]), 0.4], [121.45, null, 0.3], [121.9, (a, tt) => this.crownTarget(tt).add(off(a, -0.1, 0, 0)), 0.45], [123.9, (a, tt) => this.crownTarget(tt).add(off(a, -0.1, 0, 0)), 0.1], [124.5, null, 0.5], [125.0, CHEER(-1), 0.4], [126.2, null, 0.4],
        [127.0, MIDH('teddy', 'pia'), 0.5], [136.0, frac(-0.15, 0.97, 0.1), 0.4], [140.0, CHEER(-1), 0.4], [143.0, frac(-0.22, 0.98, 0.12), 0.5], [150.4, null, 0.8], [154.4, frac(-0.04, 0.82, 0.14), 0.7], [162.0, CHEER(-1), 0.3], [171.5, null, 0.8]]),
      gaze: (P, tt) => {
        const wins = [[10, 12, [-2.6, 0.8, -3.5]], [13.5, 16.5, 'bo'], [27.8, 28.8, [-2.28, 0.8, -5.78]], [36.3, 38.5, [-1.4, 0.5, -7.3]], [44, 50, 'auntie'], [51, 55.4, [0, 0.2, -0.5]], [62, 65, [0, 0.4, 0]], [70.5, 73, 'auntie'], [83.4, 87, 'box'], [87, 92, 'star'], [98, 101, 'star'], [104.5, 109, 'noor'], [118, 125, 'noor'], [141, 154, 'star'], [154.4, 162, 'star']];
        const g = this.gazeOf(P, tt, cam, wins, 'cam') || cam;
        return g.clone().lerp(cam, max(toCam('pia'), FACE_CAM(tt) * 0.45));
      },
    });
    A.pia.face(calm(t, 6, { smile: 0.72, mouth: sings('pia'), joy: max(pulse(t, 48.6, 56.4, 0.4) * 1.0, pulse(t, 37, 38.8), pulse(t, 122.8, 126.5), pulse(t, 162.1, 170), inRef(t, 2) ? 0.5 : 0), surprise: max(bump(t, [14.2], 0.1, 0.4), pulse(t, 36.6, 37.6), pulse(t, 86.6, 87.6)) }));

    // ---------------- Bo (2, the toddler: first to see Noor)
    this.person(A.bo, BO, t, cam, {
      style: { reach: 0.9, width: 0.06 * gk, bob: 0.035, sway: 0.03, hipYaw: 0.12, roll: 0.08, chest: 0.09, swing: 0.34, out: 0.1 * gk, lean: 0.015, clear: 0.05, toeOut: 0.22, breath: 2.9, seed: 8.7 },
      lean: track([[10.0, 0], [10.8, 0.25], [11.4, 0], [29.4, 0], [29.9, 0.3], [30.5, 0]]),
      crouch: (tt) => (inRef(tt, 2) ? 0.03 * abs(sin(beat(tt) * PI * 0.5 + 0.3)) : 0) + 0.035 * pulse(tt, 49.0, 55.8, 0.3) * abs(sin(beat(tt) * PI)) + (inRef(tt, 5) ? 0.012 * abs(sin(beat(tt) * PI)) : 0) + (inRef(tt, 8) ? 0.02 * pulse(tt, 124.4, 125.4, 0.2) : 0),
      left: hands([[0, null, 0.1], [51.0, LOGB(-0.4), 0.5], [55.0, null, 0.5], [10.8, world(-2.9, 0.62, -3.3), 0.5], [12.0, frac(0.06, 0.45, 0.16), 0.5],
        [14.0, null, 0.3], [14.3, WAVE(1, 0.9, 7), 0.4], [15.6, null, 0.5],
        [22.1, CLAP(1, wordTimes(1), 0.55), 0.4], [25.8, null, 0.6], [29.6, world(0.05, 0.5, -6.08), 0.4], [30.4, null, 0.6],
        [30.9, TUM(1), 0.4], [34.7, null, 0.5], [36.4, frac(0.1, 0.6, 0.15), 0.6], [37.6, null, 0.6], [38.0, (_a, tt) => AC.bo.headPoint().add(V(0.08, (AC.bo.topOff ?? 0.1) * 0.9, 0.02)), 0.4], [39.0, null, 0.5],
        [44.2, frac(0.06, 0.8, 0.12), 0.3], [44.9, null, 0.3], [51.0, frac(0.13, 0.9, 0.12), 0.5], [53.0, wf((tt) => V(0, 0, 0).addScaledVector(V(0.13 + 0.05 * sin(tt * 6), 0.92, 0.12), 1)), 0.1], [53.1, frac(0.13, 0.9, 0.12), 0.1], [55.0, null, 0.5],
        [58.4, frac(0.14, 0.5, 0.2), 0.7], [62.4, frac(0.2, 0.62, 0.14), 0.5], [65.8, null, 0.6],
        [66.4, frac(0.2, 0.5, 0.18), 0.5], [70, null, 0.5], [74.7, (A, tt) => frac(0.05, 0.52 + 0.1 * bump(tt, wordTimes(10).map((x) => x + 0.14), 0.1, 0.2), 0.24)(A), 0.4], [78.6, null, 0.5],
        [85.6, frac(0.1, 0.8, 0.14), 0.4], [87.0, null, 0.5], [87.8, frac(0.2, 0.72, 0.2), 0.6], [91.5, null, 0.6],
        [106.4, world(6.5, 0.4, 0.3), 0.5], [108.4, null, 0.5],
        [112.0, wf(() => V(6.72, 0.5, 0.42)), 0.6], [118.2, wf(() => V(6.72, 0.5, 0.42)), 0.2], [120.0, null, 0.5],
        [114.2, (A, tt) => frac(0.04 + 0.05 * sin(beat(tt) * PI * 2), 0.5, 0.2)(A), 0.4], [118.0, null, 0.5],
        [121.6, wf(() => A.auntie.pos('Spine1').add(V(0.1, 0.0, 0.0))), 0.4], [123.0, null, 0.5],
        [124.6, CHEER(1), 0.3], [126.2, null, 0.4], [127.0, MIDH('bo', 'auntie'), 0.5], [136.0, frac(0.12, 0.9, 0.1), 0.4], [140.0, CHEER(1), 0.4],
        [143.0, RIBL('bo'), 0.4], [150.6, null, 0.8], [154.4, wf((tt) => V(4.0, 1.0 + 0.22 * sin((tt - 154.4) * 5.7), -0.95)), 0.8], [162.0, CHEER(1), 0.3], [163.6, wf(() => V(A.auntie.pos('Spine2').x - 0.2, 0.7, A.auntie.pos('Spine2').z + 0.05)), 0.6], [166.2, WAVE(1, 0.8, 13), 0.6], [171.5, null, 0.8]]),
      right: hands([[0, null, 0.1], [51.0, LOGB(-0.6), 0.5], [55.0, null, 0.5], [10.8, world(-2.9, 0.66, -3.3), 0.5], [12.0, frac(-0.06, 0.45, 0.16), 0.5],
        [22.1, CLAP(-1, wordTimes(1), 0.55), 0.4], [25.8, null, 0.6], [29.6, world(-0.05, 0.5, -6.08), 0.4], [30.4, null, 0.6],
        [30.9, TUM(-1), 0.4], [34.7, null, 0.5], [37.6, null, 0.6], [44.2, null, 0.3], [51.0, frac(-0.13, 0.9, 0.12), 0.5], [55.0, null, 0.5],
        [58.4, frac(-0.14, 0.5, 0.2), 0.7], [62.4, frac(-0.2, 0.62, 0.14), 0.5], [65.8, null, 0.6],
        [66.4, frac(-0.2, 0.5, 0.18), 0.5], [70, null, 0.5], [74.7, (A, tt) => frac(-0.05, 0.52 + 0.1 * bump(tt, wordTimes(10).map((x) => x + 0.14), 0.1, 0.2), 0.24)(A), 0.4], [78.6, null, 0.5],
        [85.6, frac(-0.1, 0.8, 0.14), 0.4], [87.0, null, 0.5], [87.8, frac(-0.2, 0.72, 0.2), 0.6], [91.5, null, 0.6],
        [114.2, (A, tt) => frac(-0.04 - 0.05 * sin(beat(tt) * PI * 2), 0.5, 0.2)(A), 0.4], [118.0, null, 0.5],
        [121.6, wf(() => A.auntie.pos('Spine1').add(V(-0.1, 0.0, 0.0))), 0.4], [123.0, null, 0.5],
        [124.6, CHEER(-1), 0.3], [126.2, null, 0.4], [127.0, MIDH('noor', 'bo'), 0.5], [136.0, frac(-0.12, 0.9, 0.1), 0.4], [140.0, CHEER(-1), 0.4], [143.0, frac(-0.22, 0.98, 0.12), 0.5], [150.4, null, 0.8],
        [154.4, wf((tt) => V(4.0, 1.0 - 0.22 * sin((tt - 154.4) * 5.7), -1.05)), 0.8], [162.0, CHEER(-1), 0.3], [163.6, wf(() => V(A.auntie.pos('Spine2').x - 0.22, 0.6, A.auntie.pos('Spine2').z + 0.07)), 0.6], [166.2, WAVE(-1, 0.8, 12), 0.6], [171.5, null, 0.8]]),
      gaze: (P, tt) => {
        const wins = [[10, 12, [-3.0, 0.7, -3.5]], [12.3, 14.2, [9.4, 1.0, -1.55]], [14.2, 16, 'noor'], [29.5, 30.4, [0, 0.45, -6.1]], [36.3, 38.5, [-1.4, 0.5, -7.3]], [38.5, 40, 'auntie'], [44, 50, 'auntie'], [51, 55.4, [0, 0.2, -0.5]], [62, 65, [0, 0.4, 0]], [70.5, 73, 'auntie'], [83.4, 86.6, 'box'], [86.7, 92, 'star'], [98, 101, 'star'], [101, 108.4, 'noor'], [112, 119, 'noor'], [121, 124, 'auntie'], [141, 154, 'star'], [154.4, 162, 'star'], [162, 166, 'noor']];
        const g = this.gazeOf(P, tt, cam, wins, 'cam') || cam;
        return g.clone().lerp(cam, max(toCam('bo'), FACE_CAM(tt) * 0.5));
      },
    });
    A.bo.face(calm(t, 9, { smile: 0.75, mouth: sings('bo'), joy: max(pulse(t, 48.6, 56.4, 0.4) * 1.0, pulse(t, 14.2, 16.4), pulse(t, 37, 39.6), pulse(t, 112, 114), pulse(t, 121.8, 126), pulse(t, 162.1, 170), inRef(t, 2) ? 0.8 : 0), surprise: max(bump(t, [14.2], 0.1, 0.4), pulse(t, 36.6, 37.6), pulse(t, 86.6, 88.2)) }));
    if (t > 86.6 && t < 88) this.openMouth(A.bo, pulse(t, 86.6, 88, 0.3) * 0.2);

    // ---------------- Noor (4, the newcomer)
    A.noor.holder.visible = t < 47.0 || t >= 102.3;
    this.person(A.noor, NOOR, t, cam, {
      style: { reach: 0.85, width: 0.055 * gk, bob: 0.028, sway: 0.022, hipYaw: 0.085, roll: 0.05, chest: 0.05, swing: 0.2, out: 0.1 * gk, lean: 0.01, clear: 0.045, toeOut: 0.13, breath: 2.6, seed: 11.4 },
      crouch: (tt) => (inRef(tt, 8) ? 0.05 * pulse(tt, 124.4, 125.4, 0.2) : 0) + (tt > 126.5 ? 0.0 : 0),
      lean: (tt) => pulse(tt, 154, 162, 0.5) * -0.04,
      left: hands([[0, world(9.62, 0.58, -1.35), 0.1], [14.2, wf(() => V(9.58, 0.9 + 0.05 * sin(t * 9), -1.62)), 0.35], [15.6, world(9.62, 0.58, -1.35), 0.6], [42.4, wf(() => V(9.55, 0.86, -1.62)), 0.5], [46.5, null, 0.4],
        [102.4, frac(0.07, 0.5, 0.15), 0.5], [112.8, wf(() => V(7.0, 0.52, 0.42)), 0.6], [118.2, wf(() => V(7.0, 0.52, 0.42)), 0.2], [120.2, null, 0.5],
        [114.2, (A, tt) => frac(0.05 + 0.05 * sin(beat(tt) * PI * 2), 0.5, 0.2)(A), 0.4], [118.0, null, 0.5],
        [121.6, wf(() => A.auntie.pos('Spine1').add(V(0.1, 0, 0))), 0.4], [123.0, null, 0.5],
        [124.6, CHEER(1), 0.3], [126.2, null, 0.4], [127.0, MIDH('noor', 'bo'), 0.5], [136.0, frac(0.12, 0.92, 0.1), 0.4], [140.0, CHEER(1), 0.4],
        [143.0, RIBL('noor'), 0.4], [150.6, null, 0.8], [154.4, wf((tt) => V(3.85, 1.0 + 0.22 * sin((tt - 154.4) * 5.7 + 3.1), -1.15)), 0.8], [162.0, CHEER(1), 0.3], [163.6, wf(() => V(A.auntie.pos('Spine2').x + 0.2, 0.72, A.auntie.pos('Spine2').z + 0.05)), 0.6], [166.2, WAVE(1, 0.8, 12), 0.6], [171.5, null, 0.8]]),
      right: hands([[0, world(9.55, 0.58, -1.75), 0.1], [14.2, null, 0.4], [15.6, world(9.55, 0.58, -1.75), 0.6], [42.4, wf(() => V(9.55, 0.7, -1.7)), 0.5], [46.5, null, 0.4],
        [102.4, frac(-0.07, 0.5, 0.15), 0.5], [106.0, frac(-0.15, 0.35, 0.2), 0.6], [108.0, null, 0.6],
        [114.2, (A, tt) => frac(-0.05 - 0.05 * sin(beat(tt) * PI * 2), 0.5, 0.2)(A), 0.4], [118.0, null, 0.5],
        [121.6, wf(() => A.auntie.pos('Spine1').add(V(-0.1, 0, 0))), 0.4], [123.0, null, 0.5],
        [124.6, CHEER(-1), 0.3], [126.2, null, 0.4], [127.0, MIDH('pia', 'noor'), 0.5], [136.0, frac(-0.12, 0.92, 0.1), 0.4], [140.0, CHEER(-1), 0.4], [143.0, frac(-0.22, 0.98, 0.12), 0.5], [150.4, null, 0.8],
        [154.4, wf((tt) => V(3.85, 1.0 - 0.22 * sin((tt - 154.4) * 5.7 + 3.1), -1.25)), 0.8], [162.0, CHEER(-1), 0.3], [163.6, wf(() => V(A.auntie.pos('Spine2').x + 0.22, 0.62, A.auntie.pos('Spine2').z + 0.07)), 0.6], [166.2, WAVE(-1, 0.8, 11), 0.6], [171.5, null, 0.8]]),
      gaze: (P, tt) => {
        const wins = [[0, 5, [6, 1, -1]], [5, 12, 'cam'], [12.3, 16, 'bo'], [39.6, 47, [1, 1.4, -4.5]], [102.4, 108, 'bo'], [108, 109.9, [6.3, 0.7, 0.45]], [112, 120, 'bo'], [120, 126, 'auntie'], [141, 154, 'star'], [154.4, 162, 'star']];
        const g = this.gazeOf(P, tt, cam, wins, 'cam') || cam;
        return g.clone().lerp(cam, max(toCam('noor'), FACE_CAM(tt) * 0.3));
      },
    });
    A.noor.face(calm(t, 12, { smile: 0.62 + 0.25 * ramp(t, 14.2, 15) + 0.1 * ramp(t, 109.8, 114), mouth: sings('noor'), joy: max(pulse(t, 14.2, 16), pulse(t, 42.4, 46.5), pulse(t, 112.6, 120), pulse(t, 122.8, 127), pulse(t, 162.1, 170), t > 127 && t < 140.5 ? 0.7 : 0), surprise: max(bump(t, [14.2], 0.1, 0.3), pulse(t, 118.5, 120, 0.3) * 0.5) }));

    // ---------------- the pets
    const bisSit = max(pulse(t, 56.5, 72, 0.7), pulse(t, 77, 91, 0.8), pulse(t, 106, 120, 0.8), pulse(t, 126.4, 140.5, 0.8));
    this.pet(this.pets.biscuit, BISCUIT, t, {
      lie: t < 3.0 ? 1 : t < 3.8 ? 1 - ramp(t, 3.0, 3.8) : max(pulse(t, 150.3, 162.5, 0.8) * 1, pulse(t, 56.6, 62, 0.6) * 0.0),
      sit: max(bisSit * (1 - pulse(t, 150.3, 162.5, 0.8)), ramp(t, 162.5, 163.2)),
      look: t < 3 ? null : t < 100.6 ? A.bo.headPoint() : t < 124 ? this.pets.mitten.headPoint() : A.bo.headPoint(), // v4: the two pets really meet (nose to nose 101.6-124)
      wag: max(pulse(t, 3.4, 8, 0.4), pulse(t, 44, 50, 0.4), pulse(t, 101, 108, 0.4), pulse(t, 162.1, 172, 0.4)) * 0.9 + 0.25,
      sleep: t < 2.2 ? 1 : 0,
    });
    this.pets.mitten.holder.visible = t < 47.0 || t >= 96.3;
    this.pet(this.pets.mitten, MITTEN, t, {
      perch: t < 96.3 ? [9.58, 0.56, -1.3] : null,
      sit: t < 14 ? 1 : max(pulse(t, 104.5, 150, 0.8), pulse(t, 120, 128, 0.6)),
      lie: pulse(t, 150.3, 174, 0.8) * 0.0,
      look: t < 14.2 ? V(-1, 0.4, -4.5) : t < 47 ? A.noor.headPoint() : t < 99.5 ? A.noor.headPoint() : t < 124 ? this.pets.biscuit.headPoint() : A.noor.headPoint(),
      wag: 0.35,
    });

    this.group.updateMatrixWorld(true);
    this.props(t, cam);
  }

  /** v4: where the crown is while Pia takes it off her head, carries it and sets it on Noor (121.9-123.9); both of Pia's hands grip it at its rim */
  crownTarget(tt) {
    const A = this.actors; const hd = (a) => a.headPoint().add(V(0, a.topOff != null ? a.topOff * 0.9 + 0.0125 : 0.05, 0));
    const own = hd(A.pia); const nh = hd(A.noor); const lift = V(0, 0.16, 0);
    const up = own.clone().add(lift).lerp(nh.clone().add(lift), ease(ramp(tt, 122.35, 123.15)));
    const a0 = own.clone().lerp(own.clone().add(lift), ease(ramp(tt, 121.9, 122.35)));
    const p = tt < 122.35 ? a0 : up;
    return p.lerp(nh, ease(ramp(tt, 123.3, 123.85)));
  }

  props(t, cam) {
    const A = this.actors; const set = this.set; const P = set.props || {};
    const palm = (a, side) => a.pos(`${side}Hand`).lerp(a.pos(`${side}HandIndex1`), 0.9);
    const show = (o, v) => { if (o) o.visible = v; };
    const put = (o, p, ry = 0) => { if (!o) return; o.visible = true; o.position.copy(p); o.rotation.y = ry; };
    // holly: the big bough in Auntie's hand, then on the garland; sprigs in the children's hands, then on their hooks / the bale
    if (P.bough) { if (t < 8.0) show(P.bough, false); else if (t < 21.2) put(P.bough, palm(A.auntie, 'Right').add(V(0, 0.05, 0)), A.auntie.holder.rotation.y); else put(P.bough, M.garland.clone().add(V(0, -0.02, 0.05))); }
    const sprig = (i, a, side, tPick, tHang, hang) => { const o = P.sprig?.[i]; if (!o) return; if (t < tPick) show(o, false); else if (t < tHang) put(o, palm(a, side), a.holder.rotation.y); else put(o, hang); };
    sprig(0, A.teddy, 'Right', 11.0, 26.8, M.hookTeddy.clone().add(V(0, -0.06, 0.04)));
    sprig(1, A.pia, 'Right', 11.2, 28.5, M.hookPia.clone().add(V(0, -0.06, 0.04)));
    sprig(2, A.bo, 'Left', 11.6, 30.1, M.bale.clone());
    show(P.sprig?.[3], false);
    // dress-up: hat on Teddy, crown on Pia, antlers on Bo (from the chest), the holly band on Auntie from the start; Pia gives her crown to Noor at 122.9
    const onHead = (o, a, up, fwd = 0) => { if (!o) return; o.visible = true; const hp = a.headPoint(); o.position.copy(hp).add(V(0, a.topOff != null ? a.topOff * 0.9 + up * 0.25 : up, 0)).addScaledVector(V(0, 0, 1).applyEuler(new THREE.Euler(0, a.holder.rotation.y, 0)), fwd); o.rotation.set(0, a.holder.rotation.y, 0); };
    // v4: an item taken from the chest is CARRIED by the wearer's hands (no flying), then settles on the head
    const fromHands = (o, a, sides, t0, t1, up) => {
      const ps = sides.map((sd) => palm(a, sd)); const mid = ps.reduce((m, q) => m.add(q), V(0, 0, 0)).multiplyScalar(1 / ps.length);
      const hp = a.headPoint().add(V(0, a.topOff != null ? a.topOff * 0.9 + up * 0.25 : up, 0));
      o.visible = true; o.position.copy(mid.lerp(hp, ramp(t, t1 - 0.2, t1))); o.rotation.set(0, a.holder.rotation.y, 0);
    };
    const fromChest = (o, a, t0, t1, up) => { const hp = a.headPoint().add(V(0, up, 0)); const c = V(-1.35, 0.5, -7.3); o.visible = true; o.position.copy(c.lerp(hp, ramp(t, t0, t1))); o.rotation.set(0, a.holder.rotation.y, 0); };
    if (P.hat) { show(P.hat, false); } if (false) { if (t < 37.4) show(P.hat, false); else if (t < 38.46) fromChest(P.hat, A.teddy, 37.6, 38.46, 0.04); else onHead(P.hat, A.teddy, 0.03); }
    if (P.crown) {
      P.crown.scale.setScalar(1); // v4: the realistic heads are smaller than the cartoon ones
      if (t < 37.5) show(P.crown, false); else if (t < 38.46) fromHands(P.crown, A.pia, ['Left', 'Right'], 37.5, 38.46, 0.05);
      else if (t < 121.9) onHead(P.crown, A.pia, 0.05);
      else if (t < 123.85) { // in her hands: the crown rides the midpoint of her two palms (never beyond them), and settles on Noor's head at the end
        const mid = palm(A.pia, 'Left').lerp(palm(A.pia, 'Right'), 0.5); const tg = this.crownTarget(t);
        P.crown.visible = true; P.crown.position.copy(mid.lerp(tg, ramp(t, 123.3, 123.85))); P.crown.rotation.set(0, A.pia.holder.rotation.y, 0);
      } else onHead(P.crown, A.noor, 0.05);
    }
    if (P.antlers) { if (t < 37.5) show(P.antlers, false); else if (t < 38.46) fromHands(P.antlers, A.bo, ['Left'], 37.5, 38.46, 0.02); else onHead(P.antlers, A.bo, 0.02); }
    if (P.hairband) onHead(P.hairband, A.auntie, -0.34); // v5: the holly band sits IN her hair (it hovered above the afro)
    // the lantern: from its hook (49.5), to the kindling (58.4), back on the hook (63)
    if (P.lantern) {
      if (t < 49.4) put(P.lantern, V(-2.12, 1.2, -4.95)); else if (t < 61.0) put(P.lantern, palm(A.auntie, 'Left').add(V(0, -0.1, 0))); else put(P.lantern, palm(A.auntie, 'Left').add(V(0, -0.1, 0)).lerp(V(1.95, 0.3, 1.75), ramp(t, 61.0, 61.8))); /* v11: she sets the lantern down by the fire (v10 flew it 8 m to the barn hook while she walked away = 'light flying from her hand') */
      P.lantern.light?.(t >= 49.4 && t < 61.4 ? 0.8 : 0.45);
    }
    // the lap harp: from the bench end into her lap (68.6-70), back at 92
    if (P.harp) { if (t < 68.4) put(P.harp, V(-2.50, 0.22, -1.43), 0.6); else if (t < 79.6) { const lap = A.auntie.pos('Hips').add(V(0.0, 0.1, 0)).addScaledVector(V(0, 0, 1).applyEuler(new THREE.Euler(0, A.auntie.holder.rotation.y, 0)), 0.22); put(P.harp, V(-2.50, 0.22, -1.43).lerp(lap, ramp(t, 68.4, 69.8)), A.auntie.holder.rotation.y); P.harp.rotation.x = 0; } /* v10: she stands at 79.6 and leaves the harp on the bench (v9 kept it in her lap, i.e. inside her body, until 92.5) */ else put(P.harp, V(-2.50, 0.22, -1.43), 0.6); }
    // the log, rolling
    if (set.log) { const lg = set.log; lg.group.position.copy(logPos(t)); lg.group.rotation.y = atan2(-LOG_AX.z, LOG_AX.x) * 1; lg.roll?.(LOG_S(t) / 0.22); }
    // the star, its rope and the pull rope; ribbons
    if (set.star) {
      const sp = starPos(t, A); set.star.group.position.copy(sp); set.star.group.scale.setScalar(1.7); /* v9: one fixed, bigger size (v7/v8 grew it while it rose) */ if (t > 85.2 && t < 99.8) set.star.group.rotation.y = A.auntie.holder.rotation.y; else set.star.group.rotation.y = 0; set.star.group.visible = t > 85.1;
      if (!this._clip) { this._clip = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.024, 8, 20), new THREE.MeshStandardMaterial({ color: '#e8b93c', metalness: 0.4, roughness: 0.4 })); this._clip.rotation.x = Math.PI / 2; this.group.add(this._clip); }
      this._clip.position.set(3.4, sp.y, -1.4); this._clip.visible = t >= 99.2;
      set.star.glow?.(max(pulse(t, 86.6, 89, 0.3) * 0.7, pulse(t, 98, 100, 0.4) * 0.3, 0.35 * ramp(t, 100, 120) * (t < 154 ? 1 : 0), 0.5 * pulse(t, 154.4, 162.1, 0.8), hit(t, 162.1, 1.2) + 0.8 * ramp(t, 162.1, 164) * (1 - ramp(t, 172, 174))));
      if (t >= 99.6) set.starRope?.update(sp); else set.starRope?.update(sp.clone().add(V(0, 5, 0)));
    }
    if (set.pullRope) {
      const hands = [A.noor.pos('RightHand'), A.bo.pos('RightHand'), A.noor.pos('LeftHand'), A.bo.pos('LeftHand')];
      const mid = hands.reduce((a, b) => a.add(b), V()).multiplyScalar(0.25);
      const tail = A.auntie.pos('RightHand');
      set.pullRope.update(t > 153.5 && t < 164.8 ? [V(3.45, 3.98, -1.4), V(3.45, 3.98, -1.4).lerp(mid, 0.5).add(V(0.04, -0.05, 0)), mid, tail, tail.clone().add(V(0.5, -0.25, 0.1))] : [V(3.45, 3.98, -1.4), V(3.48, 0.95, -1.4), V(3.5, 0.5, -1.4)]);
    }
    if (set.ribbons) this.ribbons(t);
    this.group.updateMatrixWorld(true);
  }

  ribbons(t) {
    const set = this.set; const A = this.actors;
    const names = ['teddy', 'pia', 'bo', 'noor']; const anchors = [45, 135, 225, 315].map((a) => V(RIB_C[0] + 0.12 * sin(a * D2R), 3.85, RIB_C[1] + 0.12 * cos(a * D2R)));
    names.forEach((n, i) => {
      const a = anchors[i]; const rim = a.clone().sub(V(RIB_C[0], 0, RIB_C[1])).setY(0).normalize();
      const rest = Array.from({ length: 10 }, (_, k) => { const s = k / 9; return V(a.x + rim.x * (0.05 + 0.3 * s), lerp(3.85, 0.9, s), a.z + rim.z * (0.05 + 0.3 * s)); });
      let pts = rest;
      const dancing = t >= 141.2 && t < 154.4;
      if (dancing) {
        const hand = A[n].pos('RightHand'); const k = ramp(t, 141.2, 143.4) * (1 - ramp(t, 152.0, 153.6));
        const fan = Array.from({ length: 10 }, (_, j) => { const s = j / 9; const p = a.clone().lerp(hand, s); p.y -= 0.4 * sin(PI * s) * (1 - 0.4 * s); p.addScaledVector(V(-sin(ribBearing(t, 45 + 90 * i) * D2R + 1.57), 0, -cos(ribBearing(t, 45 + 90 * i) * D2R + 1.57)), 0.05 * s * sin(t * 5 - s * 6)); return p; });
        pts = rest.map((r, j) => r.clone().lerp(fan[j], k));
      }
      set.ribbons[i].update(pts);
    });
  }
}

