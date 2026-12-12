// Episode 54 "My Little Home" (new direction): Mommy and Little Leo move into their cottage. Opt-in: shots with setting.home54
// (camera.home54 = the shot's camera spec). Every pose is a pure function of song time (preview = export).
// The plan is projects/ep54-my-little-home-new/PLAN*.md; the posing core is copied from Nick12 (ep 52 v8) in Home54Core.js.
import * as THREE from 'three';
import { Person, Journey, V, track } from './Hill45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { environmentWhite } from './Bells6White.js';
import { mouthTrackVoice } from './Nick12Mouth.js';
import { person, calm, clamp, ease, ramp, pulse, lerp } from './Home54Core.js';
import { buildHome54, poseHome54, CUE, FRIDGE_P, CHART_P, TV_P, SOFA_P, BED_P, FAN_P, KIDTABLE_P, CUP_REST, STOOL_P } from './Home54Set.js';
import DATA from './home54-data.json';

const { PI, sin, cos, min, max, abs, hypot, atan2 } = Math;
const D2R = PI / 180;
const W = (x, y, z) => V(x, y, z);

// ------------------------------------------------------------------ styles (gait and posture knobs of Home54Core.person)
const STYLE = {
  mommy: { reach: 0.86, width: 0.055, bob: 0.011, sway: 0.008, hipYaw: 0.05, roll: 0.022, chest: 0.04, swing: 0.12, out: 0.08, lean: -0.004, clear: 0.04, toeOut: 0.05, breath: 2.3, seed: 3.3 },
  leo: { reach: 0.66, width: 0.05, bob: 0.013, sway: 0.011, hipYaw: 0.07, roll: 0.035, chest: 0.05, swing: 0.15, out: 0.11, lean: 0.02, clear: 0.05, toeOut: 0.1, breath: 2.9, seed: 7.1 },
};

// ------------------------------------------------------------------ places (see PLAN.md marks)
const SEAT_M = [-0.4, -1.86], SEAT_L = [0.45, -1.86];          // sofa seats (x, z)
const CUSHION = 0.37;                                            // sofa cushion top (m)
const STOOL = STOOL_P;                                           // Leo's step stool in front of the sofa
const TVM = [1.45, -0.85], TVL = [0.95, -0.45];
const BED_L = [3.15, -0.55], BED_M = [2.5, -1.1], PILLOW = 4.1;  // kneel mark, Mommy behind the bed, pillow x
const FRM = [-3.5, -1.25], FRL = [-3.4, -0.95], FRL2 = [-4.2, -0.95];
const END_M = [-2.5, -0.35], END_L = [-3.0, -0.35];
const CHART_W = [-4.575, 1.0, -1.0];                             // picture chart on the west wall (world)
const hdg = (from, to) => atan2(to[0] - from[0], to[1] - from[1]) / D2R;       // heading (deg) from a 2D point toward another
const HAND = (A, side) => A.pos(`${side}Hand`);

// ------------------------------------------------------------------ gesture helper: relaxed arm, blended toward targets
/** segs: [a, b, (A, t) => Vector3 target, edge?]; the hand eases to the target and back (max weight wins on overlap) */
const gest = (segs) => (A, t, relaxed) => {
  let best = null, bw = 0;
  for (const [a, b, fn, edge = 0.38] of segs) { const w = pulse(t, a, b, edge); if (w > bw) { bw = w; best = fn; } }
  return best ? relaxed.clone().lerp(best(A, t), bw) : relaxed;
};
const at = (x, y, z) => () => W(x, y, z);                       // a world point
const loc = (x, y, z) => (A) => A.local(x, y, z);                // a point in the person's own frame (x = left, z = front)
const hip = (A, side, k = 1) => A.local((side === 'Left' ? 1 : -1) * 0.12, A.hipY * 1.3, 0.05);

// ------------------------------------------------------------------ the song and the mouths
const LINES = DATA.lines;
const SING = {
  mommy: [2, 5, 8, 11, 14, 17, 4, 7, 10, 13, 16, 19, 23, 24],
  leo: [0, 1, 3, 6, 9, 12, 15, 18, 20, 21, 22, 4, 7, 10, 13, 16, 19, 23, 24],
};
// ------------------------------------------------------------------ rhythm and expression (every line gets hands, nods and a bounce on the words and the beat)
const BEAT = (t) => 0.5 - 0.5 * Math.cos(2 * Math.PI * (t - 0.4545) / 0.6734);               // 89.1 bpm, 1 on every beat
const WORDS = Object.fromEntries(Object.entries(SING).map(([who, ids]) => [who, ids.flatMap((i) => LINES[i].words.map((w) => w.start)).sort((a, b) => a - b)]));
const wordK = (who, t) => { let k = 0; for (const s0 of WORDS[who]) { if (s0 > t + 0.1) break; if (t - s0 < 0.5) k = Math.max(k, ramp(t, s0 - 0.05, s0 + 0.12) * (1 - ramp(t, s0 + 0.12, s0 + 0.5))); } return k; };
const wordIdx = (who, t) => { let n = 0; for (const s0 of WORDS[who]) { if (s0 <= t + 0.05) n++; else break; } return n; };
const singW = (who, t) => { let w = 0; for (const i of SING[who]) { const L0 = LINES[i]; w = Math.max(w, ramp(t, L0.start - 0.4, L0.start + 0.1) * (1 - ramp(t, L0.end - 0.1, L0.end + 0.5))); } return w; };
/** talking hands: while the singer sings and no real gesture is running, the hands lift and open on every word (alternating hands) */
const withTalk = (who, base, m, amp = 1) => (A, t, relaxed) => {
  const b = base(A, t, relaxed); if (b !== relaxed) return b;
  const w = singW(who, t);
  if (w < 0.01) {                                                   // listening: hands lift and meet in front of the chest on the other one's words
    const other = who === 'mommy' ? 'leo' : 'mommy'; const ow = singW(other, t); if (ow < 0.05) return relaxed;
    const k = wordK(other, t); return relaxed.clone().add(A.dir(-m * (0.18 - 0.14 * k), 0.55 + 0.7 * k, 0.5 + 0.5 * k).multiplyScalar(A.arm * 0.30 * ow * (who === 'mommy' ? 1.0 : 0.6)));
  }
  const mine = (wordIdx(who, t) % 2 === 0) === (m > 0);
  const k = wordK(who, t) * (mine ? 1 : 0.35);
  return relaxed.clone().add(A.dir(m * 0.45 * k, 0.5 + 1.0 * k, 0.55 + 1.0 * k).multiplyScalar(A.arm * 0.46 * w * amp));
};
const MOUTH = (A) => A.local(0, A.headPoint().y - A.holder.position.y - 0.07, 0.15);
const SIPS = [113.5, 114.45, 115.4, 116.3, 117.1];
const sipK = (t) => Math.max(...SIPS.map((s0) => pulse(t, s0 - 0.5, s0 + 0.5, 0.3)));
const mouthOf = (who, gain) => mouthTrackVoice(SING[who].map((i) => LINES[i]), DATA.env60, { gain });

// ------------------------------------------------------------------ journeys
function slow(start, walks, faces) {
  // v5 (Opus director): peak speed <= 0.58 m/s INCLUDING the ease in/out of Journey.at (peak = average / (1 - e)); every turn happens STANDING (<= 60 deg/s)
  // before a walk starts and after it ends, so Journey's own walk turns (110 deg/s, capped 1.3 s = 145 deg/s) never fire.
  let from = start.slice(); let prevB = 0;
  const needFor = (len) => { let need = len / 0.58; for (let i = 0; i < 30; i++) { const e = Math.min(0.45, 0.45 / need); need = Math.max(need, len * (1 / (1 - e)) / 0.56); } return need; };
  const W = walks.map((w) => { const pts = [from, ...w.pts]; let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); from = w.pts[w.pts.length - 1]; const need = needFor(len); const a = Math.max(prevB + 0.1, Math.min(w.a, w.b - need)); const b = Math.max(w.b, a + need); prevB = b; return { ...w, a, b }; });
  const j0 = new Journey(start, W, [[0, faces[0][1]]]);
  let list = faces.map((f) => f.slice());
  const dedupe = (L) => L.sort((p, q) => p[0] - q[0]);
  j0.walks.forEach((w, i) => {
    if (w.len < 0.45) return;
    const th0 = Journey.tangent(w, 0) / D2R, th1 = Journey.tangent(w, w.len) / D2R;
    list = dedupe(list.filter((f) => !(f[0] > w.a - 0.02 && f[0] < w.b - 0.3)));          // keys inside a walk are replaced
    const tmp = new Journey(start, [], list.map((f) => f.slice()).map((f, k, A) => k === 0 ? f : [f[0], f[1], Math.max(f[2] ?? 1, 0)]));
    const hPrev = tmp.faceAt(w.a - 0.01) / D2R; const d = Math.abs(((th0 - hPrev + 540) % 360) - 180);
    const T = Math.max(0.2, d / 60); const prevEnd = i > 0 ? W[i - 1].b + 0.05 : 0.05;
    list.push([Math.max(prevEnd, w.a - T - 0.05), th0, T]);
    list.push([w.b - 0.25, th1, 0.5]);
    dedupe(list);
  });
  let h = list[0][1]; let endPrev = 0; const F = list.map((f, i) => { if (i === 0) return f; let d = ((f[1] - h + 540) % 360) - 180; h += d; const dur = Math.max(f[2] ?? 1, Math.abs(d) / 55); const t0 = Math.max(f[0], endPrev); endPrev = t0 + dur; return [t0, f[1], dur]; });   // a turn never starts before the last one ended: no stacked turns
  return new Journey(start, W, F);
}

function journeys() {
  const m = slow([0, 0, 3.7],
    [
      { a: 0.2, b: 5.6, pts: [[0, 0, 2.6], [-1.65, 0, 1.2]] },
      { a: 10.8, b: 16.4, pts: [[-1.0, 0, 0.2], [SEAT_M[0], 0, -1.15]] },
      { a: 28.8, b: 32.2, pts: [[TVM[0], 0, TVM[1]]] },
      { a: 40.0, b: 44.5, pts: [[1.95, 0, -0.95], [BED_M[0], 0, BED_M[1]]] },
      { a: 75.4, b: 87.8, pts: [[1.1, 0, -0.85], [-0.5, 0, -0.75], [-1.6, 0, -0.6], [-2.4, 0, -0.4], [-3.2, 0, -0.6], [FRM[0], 0, FRM[1]]] },
      { a: 103.9, b: 106.9, pts: [[-3.2, 0, -0.55], [-2.8, 0, -0.62], [-2.5, 0, -0.85], [-2.3, 0, -1.2], [-2.2, 0, -1.5]] },
      { a: 117.9, b: 120.6, pts: [[END_M[0], 0, END_M[1]]] },
      { a: 150.8, b: 153.4, pts: [[-3.45, 0, -1.2]] },
    ],
    [[0, 180], [5.7, 15, 1.2], [16.5, 25, 1.4], [28.4, 0, 0.8], [32.2, 25, 1.4], [44.6, 60, 1.2], [87.9, -100, 1.6], [99.0, 25, 2.5], [106.7, 0, 1.0], [121.0, 15, 1.0], [123.0, 40, 1.0], [140.5, 0, 1.2], [153.5, 10, 1.2]]);
  const l = slow([0.4, 0, 3.7],
    [
      { a: 0.2, b: 5.6, pts: [[0.4, 0, 2.6], [-1.15, 0, 1.25]] },
      { a: 11.0, b: 16.4, pts: [[-0.4, 0, 0.3], [0.55, 0, -1.02]] },
      { a: 30.2, b: 31.7, pts: [[TVL[0], 0, TVL[1]]] },
      { a: 40.0, b: 44.4, pts: [[2.2, 0, -0.5], [BED_L[0], 0, BED_L[1]]] },
      { a: 75.4, b: 87.8, pts: [[2.3, 0, -0.45], [0.65, 0, -0.25], [-1.0, 0, -0.35], [FRL[0], 0, FRL[1]]] },
      { a: 100.0, b: 102.3, pts: [[FRL2[0], 0, FRL2[1]]] },
      { a: 104.6, b: 108.2, pts: [[-3.4, 0, -0.6], [-3.0, 0, -0.62], [-2.7, 0, -0.7], [-2.5, 0, -0.9], [-2.45, 0, -1.0]] },
      { a: 118.1, b: 120.8, pts: [[END_L[0], 0, END_L[1]]] },
      { a: 148.8, b: 150.2, pts: [[-3.6, 0, -0.3]] },
      { a: 150.6, b: 153.0, pts: [[-4.0, 0, -1.4]] },
    ],
    [[0, 180], [5.7, 0, 1.2], [20.0, 180, 3.0], [24.0, 0, 3.0], [44.6, 0, 1.0], [51.0, 90, 2.0], [55.6, 0, 2.0], [66.8, 90, 2.0], [69.0, 0, 2.0], [75.2, 0, 1.0], [87.9, -100, 1.4], [100.0, -60, 1.0], [102.4, -45, 1.0], [102.6, 90, 1.0], [108.3, 0, 1.0], [118.0, 20, 1.0], [121.0, 10, 1.0], [123.0, 30, 1.0], [140.5, 0, 1.0], [150.3, -60, 1.0], [153.3, 20, 1.0], [154.6, 10, 2.0]]);
  return { mommy: m, leo: l };
}

// ------------------------------------------------------------------ the stage
export class Home54Stage {
  static async create() {
    const url = (n) => `/media/episode-54-cast/${n}.glb`;
    const specs = [['mommy', 1.58, 0.28, 0.95], ['leo', 0.92, 0.46, 1.1]];
    const people = await Promise.all(specs.map(async ([n, h, hr, build]) => {
      const g = await loadGLTF(url(n));
      const a = new Person(clone(g.scene), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82;
      const R = a.restPos;
      a.ankle = R.LeftFoot.y; a.hipY = R.Hips.y; a.hipX = abs(R.LeftUpLeg.x); a.shoulderY = R.LeftArm.y; a.shoulderX = abs(R.LeftArm.x);
      a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand);
      const up = h * hr * 0.46;
      a.headPoint = function head() { const p = this.pos('Head'); p.y += up; return p; };
      a.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) m.metalness = 0; });
      return a;
    }));
    const s = new Home54Stage();
    s.set = buildHome54(); s.group = s.set.group;
    s.actors = Object.fromEntries(people.map((p) => [p.name, p]));
    for (const p of people) s.group.add(p.holder);
    s.J = journeys();
    s.mouth = { mommy: mouthOf('mommy', 1), leo: mouthOf('leo', 1) };
    s.cfg = buildCfg(s);
    return s;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  camera(cam, shot, u, D) {
    const c = shot.camera?.home54 || {};
    const k0 = clamp(u / D); const k = c.linear ? k0 : k0 * k0 * (3 - 2 * k0) * 0.7 + k0 * 0.3;
    const p = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const from = p(c.from, c.to); const look = p(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.05; cam.far = 600; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  point(v, t, cam) {
    if (v === 'cam') return cam;
    if (Array.isArray(v)) return V(...v);
    if (v === 'mommy' || v === 'leo') return this.actors[v].headPoint();
    return V(0, 1, 0);
  }

  lookTarget(A, t, keys, cam) {
    const from = A.headPoint();
    const fallback = A.local(0, from.y - A.holder.position.y, 3);
    const point = (v) => (v == null ? fallback : this.point(v, t, cam));
    const a = point(keys[0][1]).clone().sub(from);
    for (let i = 1; i < keys.length; i++) {
      const [tt, v] = keys[i]; if (t <= tt) break;
      const w = ramp(t, tt, tt + 1.0); const b = point(v).clone().sub(from);
      if (w >= 1) { a.copy(b); continue; }
      const q = new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize()).slerp(new THREE.Quaternion(), 1 - w);
      const len = lerp(a.length(), b.length(), w); a.normalize().applyQuaternion(q).multiplyScalar(len);
    }
    return a.add(from);
  }

  pose(t, camera) {
    const cam = camera.position.clone();
    const out = {};
    for (const n of ['mommy', 'leo']) {
      const A = this.actors[n]; const c = this.cfg[n];
      const o = { ...c.o, gaze: (AA, tt, cc) => this.lookTarget(AA, tt, c.look, cc) };
      A.style = c.style;
      person(A, this.J[n], t, cam, o);
      this._face(n, A, t);
    }
    this.group.updateMatrixWorld(true);
    const ex = this._props(t);
    poseHome54(this.set, t, ex);
  }

  _face(n, A, t) {
    const c = this.cfg[n]; const mouth = this.mouth[n](t);
    const joy = c.joy(t); const closed = c.closed(t); const surprise = c.surprise ? c.surprise(t) : 0;
    // v5 (Opus director): a brighter resting smile, brows that lift on every stressed word, and a listener who reacts to the other one's words
    const other = n === 'mommy' ? 'leo' : 'mommy'; const emph = wordK(n, t) * singW(n, t); const react = n === 'mommy' ? wordK(other, t) * singW(other, t) : wordK(other, t) * singW(other, t) * 0.5;
    const f = calm(t, STYLE[n].seed, { smile: 0.68 + 0.15 * joy + 0.1 * react, joy: Math.min(1, joy + 0.35 * react), surprise: Math.min(1, surprise + 0.5 * react), closed, mouth });
    f.browInnerUp = (f.browInnerUp || 0) + 0.32 * emph + 0.2 * react; f.browOuterUpLeft = (f.browOuterUpLeft || 0) + 0.25 * emph + 0.2 * react; f.browOuterUpRight = (f.browOuterUpRight || 0) + 0.25 * emph + 0.2 * react;
    f.eyeWideLeft = (f.eyeWideLeft || 0) + 0.10 * emph + 0.12 * react; f.eyeWideRight = (f.eyeWideRight || 0) + 0.10 * emph + 0.12 * react;
    A.face(f);
  }

  /** things the hands carry: the remote, the cup(s), the drawing */
  _props(t) {
    const L = this.actors.leo, M = this.actors.mommy; const set = this.set; const ex = {};
    const mid = (A) => HAND(A, 'Right').add(HAND(A, 'Left')).multiplyScalar(0.5);
    // Leo's star cup: counter -> Mommy's hand 106.6..108.4 -> Leo's hands (sips) -> back on the little table 117.6..118.9
    const rest = W(CUP_REST[0], CUP_REST[1] - 0.0, CUP_REST[2]); const table = W(KIDTABLE_P[0], 0.52, KIDTABLE_P[2]);
    let cp = rest.clone(); let up = 0;
    if (t >= 106.8 && t < 108.5) { cp = HAND(M, 'Right').add(W(0, 0.03, 0)); }
    else if (t >= 108.5 && t < 117.6) { cp = mid(L).add(W(0, 0.02, 0.0)); }
    else if (t >= 117.6) { cp = mid(L).lerp(table, ease((t - 117.6) / 1.3)); }
    if (t >= 106.8 && t < 117.6) { const k = ramp(t, 106.8, 107.3); cp = rest.clone().lerp(cp, k); }
    set.cup.position.copy(cp); set.cup.rotation.set(-0.7 * (t >= 108.5 && t < 117.6 ? sipK(t) : 0), 0, 0);
    // Mommy's white cup: she sips with Leo (0.12 s behind) from 113.4
    const mc = W(-1.62, 0.9, -2.15); let mp = mc.clone();
    if (t >= 112.9 && t < 117.4) mp = mc.clone().lerp(HAND(M, 'Left').add(W(0, 0.03, 0)), ramp(t, 112.9, 113.5) * (1 - ramp(t, 116.9, 117.4)));
    set.cupM.position.copy(mp); set.cupM.rotation.set(-0.7 * (t >= 112.9 && t < 117.4 ? sipK(t - 0.12) : 0), 0, 0);
    // remote: on the sofa arm until Mommy takes it 30.6..31.4, held to 33.2, back on the arm 34.0
    const arm = W(SOFA_P[0] - 0.8, 0.5, SOFA_P[2] + 0.1);
    ex.remote = arm.clone();
    if (t > 30.4 && t < 33.6) ex.remote = arm.clone().lerp(HAND(M, 'Right'), ramp(t, 30.4, 31.2) * (1 - ramp(t, 33.0, 33.6)));
    // the drawing: lies on the little table (0.52) until Leo lifts it (149.9), then goes onto the fridge door 153.5..
    const dTable = W(KIDTABLE_P[0] - 0.05, 0.535, KIDTABLE_P[2] + 0.1);
    const dFridge = W(-3.9, 0.9, -1.795);
    let dp = dTable.clone(); let dy = 0; let dz = 0; let rotX = 0;
    if (t >= 149.9 && t < 153.2) dp = HAND(L, 'Right').lerp(HAND(L, 'Left'), 0.5).add(W(0, 0.04, 0.02));
    if (t >= 153.2) dp = dFridge.clone();
    ex.drawing = { p: dp, ry: 0, rz: 0, visible: true, flat: t < 149.9 };
    if (ex.drawing.flat) ex.drawingFlat = true;
    // sofa cushion squash
    ex.sofaSit = [ramp(t, 20.6, 21.4) * (1 - ramp(t, 27.4, 28.6)), ramp(t, 26.8, 27.4) * (1 - ramp(t, 28.0, 29.6))];
    return ex;
  }
}

// ================================================================== choreography
function buildCfg(stage) {
  const J = stage.J;
  const out = {};
  // -------- Mommy
  const mSeat = (t) => ramp(t, 19.9, 21.9) * (1 - ramp(t, 27.0, 29.0));       // sofa
  const mKneel = (t) => max(pulse(t, 107.2, 118.2, 0.7), pulse(t, 124.0, 130.4, 0.8) * 0.9, pulse(t, 144.4, 148.8, 0.8) * 0.6);
  const mRoot = (t, p, h) => {
    const s = mSeat(t); if (s > 0.001) { const q = W(SEAT_M[0], 0, SEAT_M[1]); return { p: p.clone().lerp(q, s) }; }
    return null;
  };
  out.mommy = {
    style: STYLE.mommy,
    look: [[0, 'leo'], [5.9, 'leo'], [16.0, 'cam'], [18.2, [SOFA_P[0], 0.6, SOFA_P[2]]], [19.4, 'leo'], [24.0, 'leo'], [29.0, [TV_P[0], 0.9, TV_P[2]]], [31.2, 'leo'], [36.0, [TV_P[0], 0.9, TV_P[2]]], [42.0, 'leo'], [46.0, [BED_P[0], 0.25, BED_P[2] + 0.4]], [48.5, 'leo'], [58.3, [FAN_P[0], 2.2, FAN_P[2]]], [61.0, 'leo'], [75.6, 'leo'], [91.0, [FRIDGE_P[0] + 0.3, 1.0, FRIDGE_P[2] + 0.5]], [96.5, 'leo'], [107.0, [CUP_REST[0], CUP_REST[1], CUP_REST[2]]], [108.2, 'leo'], [119.4, 'leo'], [124.0, [CHART_W[0], 1.0, CHART_W[2]]], [126.0, 'leo'], [140.0, 'cam'], [144.6, 'leo'], [150.4, 'leo'], [156.0, 'cam']],
    joy: (t) => max(pulse(t, 22.4, 24.0, 0.4) * 0.5, pulse(t, 52.5, 54.0, 0.4) * 0.5, pulse(t, 110.0, 117.6, 0.8) * 0.5, pulse(t, 123.0, 144.0, 1.0) * 0.8, pulse(t, 144.4, 164.0, 1.0) * 0.7),
    closed: (t) => 0,
    o: {
      style: STYLE.mommy, seatH: 0.5, seatReach: 1.45, footLift: true,
      root: mRoot,
      seat: mSeat, kneel: mKneel,
      left: gest([
        [43.0, 44.4, loc(-0.15, 1.0, 0.3)],
        [96.0, 97.2, (A) => A.local(0.1, 1.0, 0.35)],                                   // the fridge's cold air: hand back
        [107.4, 109.0, (A) => A.local(0.25, 0.55, 0.35)],
        [112.8, 117.4, (A, t) => A.local(0.12, A.hipY * 1.2, 0.34).lerp(MOUTH(A), sipK(t - 0.12) * 0.9)],                       // her own cup, to her mouth on each sip
        [120.8, 122.6, (A) => stage.actors.leo.local(0.12, 0.5, 0.1)],                  // takes his hand
        [124.2, 128.8, (A) => A.local(0.3, 0.55, 0.4), 0.3],
        [137.7, 138.1, (A) => A.local(0.2, 1.0, 0.45)], [138.8, 139.2, (A) => A.local(0.2, 1.0, 0.45)], [139.4, 139.8, (A) => A.local(0.2, 1.0, 0.45)],
        [140.4, 142.2, (A) => A.local(0.55, 1.5, 0.2)],
        [144.4, 148.6, () => stage.actors.leo.local(-0.14, 0.52, -0.1), 0.5],
        [153.0, 158.6, (A) => A.local(0.5, 1.3, 0.2)],
      ]),
      right: gest([
        [18.5, 20.4, (A) => A.local(-0.45, 1.05, 0.15), 0.45],                         // open-hand present: "this is a sofa"
        [21.7, 23.6, (A) => W(SEAT_L[0] - 0.12, CUSHION + 0.04, SEAT_L[1] + 0.12), 0.25],  // pats the cushion beside her
        [29.4, 30.5, (A) => A.local(-0.2, 1.1, 0.45)],
        [30.8, 33.4, (A) => A.local(-0.18, 1.15, 0.5), 0.35],                          // holds the remote toward the TV
        [44.4, 45.6, (A) => W(BED_P[0] - 0.1, 0.34, BED_P[2] - 0.4)],
        [46.4, 47.2, (A) => W(BED_P[0] - 0.2, 0.3, BED_P[2] - 0.35)],                  // presses the mattress: "soft"
        [52.3, 53.8, (A) => W(BED_P[0] - 0.4, 0.4, BED_P[2] + 0.2)],                  // tucks the quilt
        [58.4, 59.4, (A) => W(4.3, 1.2, -0.9), 0.3],                                    // the wall switch
        [60.8, 64.0, (A) => A.local(-0.3, 1.2, 0.4), 0.4],
        [93.2, 94.6, (A) => W(-3.78, 1.06, -1.80), 0.3],                               // the fridge handle
        [95.2, 97.2, (A) => A.local(-0.3, 1.2, 0.2), 0.3],
        [106.6, 108.4, (A) => W(CUP_REST[0], CUP_REST[1] + 0.05, CUP_REST[2]), 0.3],
        [120.8, 122.6, (A) => stage.actors.leo.local(-0.12, 0.5, 0.1)],
        [124.2, 128.8, (A) => A.local(-0.3, 0.5, 0.4), 0.3],
        [137.7, 138.1, (A) => A.local(-0.2, 1.0, 0.45)], [138.8, 139.2, (A) => A.local(-0.2, 1.0, 0.45)], [139.4, 139.8, (A) => A.local(-0.2, 1.0, 0.45)],
        [140.4, 142.2, (A) => A.local(-0.55, 1.5, 0.2)],
        [144.4, 148.6, () => stage.actors.leo.local(0.14, 0.52, -0.1), 0.5],
        [153.0, 158.6, (A) => A.local(-0.5, 1.3, 0.2)],
      ]),
      grip: () => 0.22,
      gazeK: () => 1,
      still: (t) => 0,
    },
  };
  // -------- Leo
  const lSeat = (t) => ramp(t, 26.3, 27.6) * (1 - ramp(t, 28.0, 29.6));
  const lBedSit = (t) => ramp(t, 45.0, 46.6) * (1 - ramp(t, 74.0, 75.4));
  const lLie = (t) => max(ramp(t, 51.0, 53.0) * (1 - ramp(t, 55.6, 57.6)), ramp(t, 66.8, 68.8) * (1 - ramp(t, 69.0, 71.0)));
  // staged sofa climb (MOVE-03): face the sofa, hands on the cushion, right foot on the stool, left foot up, hips onto the cushion, turn round and sit, slide down
  const aw = (t) => ease((t - 23.8) / 0.9), bw = (t) => ease((t - 24.8) / 0.9), cw = (t) => ease((t - 26.1) / 1.4), dw = (t) => ease((t - 27.9) / 2.7), hw = (t) => ease((t - 24.0) / 3.6);
  const STOOL_TOP = 0.14, SEAT_Y = 0.30;
  const lRoot = (t, p, h) => {
    if (t >= 23.6 && t < 30.2) {
      const a = aw(t), b = bw(t), c = cw(t), d = dw(t);
      const y = (0.5 * STOOL_TOP * a + 0.5 * STOOL_TOP * b + (SEAT_Y - STOOL_TOP) * c) * (1 - d);
      const x = lerp(lerp(p.x, STOOL[0], a), SEAT_L[0], c) * (1 - d) + p.x * d;
      const z = lerp(lerp(p.z, STOOL[1], a), SEAT_L[1], c) * (1 - d) + p.z * d;
      return { p: V(x, y, z), heading: lerp(PI, 0, hw(t)) };
    }
    // bed: sit on the south edge facing south (feet dangle), lie back with the head on the pillow (east), sit up
    const sit = lBedSit(t), lie = lLie(t);
    if (sit > 0.001) {
      const q = V(BED_P[0] - 0.05, 0.19, BED_P[2] + 0.30);
      const lieP = V(PILLOW - 0.45, 0.40, BED_P[2]);
      const pos = p.clone().lerp(q, sit).lerp(lieP, lie);
      return { p: pos, pitch: -lie * (PI / 2 - 0.12) };
    }
    return null;
  };
  // feet: on the stool while climbing
  const lFoot = (t, side, target) => {
    if (t < 23.7 || t > 27.4) return null;
    const w = (side === 'Right' ? aw(t) : bw(t)) * (1 - cw(t));
    if (w < 0.001) return null;
    const st = V(STOOL[0] + (side === 'Left' ? 0.07 : -0.07), STOOL_TOP + stage.actors.leo.ankle + 0.035, STOOL[1] + 0.02);
    return target.clone().lerp(st, w);
  };
  const toesFor = (t) => 0;
  out.leo = {
    style: STYLE.leo,
    look: [[0, 'mommy'], [3.0, [0, 1.0, 1.4]], [5.0, 'mommy'], [10.8, 'cam'], [16.3, [SOFA_P[0], 0.5, SOFA_P[2]]], [19.0, 'mommy'], [21.8, [SOFA_P[0], 0.5, SOFA_P[2]]], [24.0, [SEAT_L[0], 0.4, SEAT_L[1]]], [27.0, 'mommy'], [29.0, [TV_P[0], 0.85, TV_P[2]]], [37.0, 'mommy'], [38.0, [TV_P[0], 0.85, TV_P[2]]], [41.0, 'mommy'], [44.5, [BED_P[0], 0.3, BED_P[2]]], [48.0, 'cam'], [51.0, 'mommy'], [57.0, [FAN_P[0], 2.2, FAN_P[2]]], [62.0, 'mommy'], [64.6, [FAN_P[0], 2.2, FAN_P[2]]], [68.0, 'mommy'], [76.0, 'cam'], [87.5, [FRIDGE_P[0] + 0.2, 1.1, FRIDGE_P[2] + 0.6]], [92.0, [FRIDGE_P[0] + 0.5, 1.05, FRIDGE_P[2] + 0.6]], [95.0, 'mommy'], [97.0, 'cam'], [100.4, [FRIDGE_P[0] - 0.1, 1.0, FRIDGE_P[2] + 0.8]], [103.0, 'mommy'], [108.0, [CUP_REST[0] + 0.3, 0.8, CUP_REST[2] + 0.5]], [109.0, 'cam'], [112.0, 'mommy'], [117.0, 'cam'], [119.4, 'mommy'], [124.0, [CHART_W[0], 0.95, CHART_W[2]]], [126.0, 'mommy'], [131.0, 'cam'], [140.0, 'mommy'], [144.6, 'mommy'], [149.0, [KIDTABLE_P[0], 0.5, KIDTABLE_P[2]]], [151.5, [-3.9, 0.9, -1.7]], [154.0, 'mommy'], [157.0, 'cam']],
    joy: (t) => max(pulse(t, 21.8, 23.9, 0.3) * 0.7, pulse(t, 34.8, 37.5, 0.3) * 0.7, pulse(t, 48.1, 50.9, 0.3) * 0.7, pulse(t, 61.8, 64.4, 0.3) * 0.7, pulse(t, 67.4, 68.9, 0.3), pulse(t, 96.9, 99.9, 0.3) * 0.7, pulse(t, 110.2, 113.2, 0.3) * 0.7, pulse(t, 113.4, 117.6, 0.5) * 0.6, pulse(t, 122.0, 144.0, 1.0) * 0.9, pulse(t, 144.4, 164.0, 1.0) * 0.8),
    closed: (t) => max(pulse(t, 54.18, 55.6, 0.2), pulse(t, 160.5, 161.0, 0.15)),
    surprise: (t) => max(pulse(t, 21.4, 22.0, 0.2), pulse(t, 34.4, 35.0, 0.2), pulse(t, 47.8, 48.4, 0.2), pulse(t, 61.4, 62.0, 0.2), pulse(t, 96.5, 97.0, 0.2), pulse(t, 109.8, 110.4, 0.2)) * 0.8,
    o: {
      style: STYLE.leo, seatH: 0.16, seatReach: 0.9, footLift: true,
      root: lRoot, foot: lFoot,
      seat: (t) => max(lSeat(t), lBedSit(t) * (1 - lLie(t))), kneel: (t) => 0,
      seatReach: (t) => (t < 30 ? 1.75 : 0.95),
      crouch: (t) => 0,
      left: gest([
        [5.9, 8.4, loc(0.2, 0.62, 0.35)], [11.4, 14.0, loc(0.22, 0.6, 0.3)],           // questions: palms up
        [16.6, 18.3, loc(0.15, 0.4, 0.2)],
        [21.8, 22.2, loc(0.2, 0.62, 0.3)], [22.7, 23.1, loc(0.2, 0.62, 0.3)], [23.2, 23.6, loc(0.2, 0.62, 0.3)],   // "oh, a sofa": hands spring open
        [34.9, 36.8, loc(0.2, 0.6, 0.3)], [48.3, 50.6, loc(0.2, 0.55, 0.3)], [61.9, 64.2, loc(0.2, 0.6, 0.3)],
        [75.2, 87.6, (A) => stage.actors.mommy.local(-0.18, 0.7, 0.0), 0.5],             // leads Mommy by the hand
        [89.0, 93.0, (A) => W(-4.1, 1.0, -1.85), 0.5],                                  // tiptoe reach toward the handle
        [96.6, 97.6, loc(0.2, 0.6, 0.3)], [99.8, 101.0, loc(0.2, 0.5, 0.3)],
        [24.0, 26.9, () => W(STOOL[0] + 0.12, CUSHION + 0.03, -1.62), 0.3],               // left hand flat on the cushion
        [44.6, 46.5, () => W(BED_P[0] - 0.2, 0.28, BED_P[2] + 0.5), 0.3],
        [108.4, 117.6, (A) => W(0, 0, 0), 0.01],
        [119.4, 123.0, (A) => stage.actors.mommy.local(0.12, 0.6, 0.1), 0.4],
        [124.2, 128.8, loc(0.28, 0.55, 0.3), 0.3],
        [137.7, 140.0, loc(0.3, 0.7, 0.2)], [140.4, 142.2, loc(0.55, 1.1, 0.1)],
        [144.4, 148.6, () => stage.actors.mommy.local(0.15, 0.92, -0.04), 0.5],
        [149.8, 153.6, (A) => W(KIDTABLE_P[0], 0.54, KIDTABLE_P[2]), 0.4],
        [153.8, 158.6, loc(0.3, 0.8, 0.2)],
      ]),
      right: gest([
        [5.9, 8.4, loc(-0.2, 0.62, 0.35)], [11.4, 14.0, loc(-0.22, 0.6, 0.3)],
        [21.8, 22.2, loc(-0.2, 0.62, 0.3)], [22.7, 23.1, loc(-0.2, 0.62, 0.3)], [23.2, 23.6, loc(-0.2, 0.62, 0.3)],
        [34.9, 36.8, loc(-0.2, 0.6, 0.3)], [38.0, 41.0, loc(-0.05, 0.45, 0.2)], [48.3, 50.6, loc(-0.2, 0.55, 0.3)], [61.9, 64.2, loc(-0.2, 0.6, 0.3)],
        [24.0, 26.9, () => W(STOOL[0] - 0.12, CUSHION + 0.03, -1.62), 0.3],               // right hand flat on the cushion
        [44.6, 46.5, () => W(BED_P[0] - 0.4, 0.28, BED_P[2] + 0.5), 0.3],
        [89.0, 93.0, (A) => W(-4.0, 1.0, -1.85), 0.5],
        [96.6, 97.6, loc(-0.2, 0.6, 0.3)], [99.8, 101.0, loc(-0.15, 0.5, 0.3)],
        [101.6, 102.5, (A) => W(-4.45, 0.78, -1.3), 0.2],                                 // pushes the door shut
        [108.2, 117.8, (A, t) => stage.actors.leo.local(-0.1, 0.42, 0.32).lerp(MOUTH(A).add(A.dir(-0.0, 0, 0)), sipK(t) * 0.9), 0.3],            // the cup, both hands, lifted on each sip
        [119.4, 123.0, (A) => stage.actors.mommy.local(-0.12, 0.6, 0.1), 0.4],
        [124.2, 128.8, loc(-0.28, 0.55, 0.3), 0.3],
        [137.7, 140.0, loc(-0.3, 0.7, 0.2)], [140.4, 142.2, loc(-0.55, 1.1, 0.1)],
        [144.4, 148.6, () => stage.actors.mommy.local(-0.15, 0.92, -0.04), 0.5],
        [149.8, 153.6, (A) => W(KIDTABLE_P[0], 0.54, KIDTABLE_P[2]), 0.4],
        [153.8, 158.6, loc(-0.3, 0.8, 0.2)],
      ]),
      grip: () => 0.25,
      still: () => 0,
    },
  };
  // Leo's left hand also holds the cup (both handles): make it follow the same window
  const lLeft = out.leo.o.left; out.leo.o.left = (A, t, relaxed) => (t >= 108.2 && t < 117.8 ? relaxed.clone().lerp(stage.actors.leo.local(0.1, 0.42, 0.32).lerp(MOUTH(A), sipK(t) * 0.9), pulse(t, 108.2, 117.8, 0.3)) : lLeft(A, t, relaxed));
  // rhythm and emotion: talking hands, a bounce on the beat, nods on the words, head tilt and look-around that grow with the joy
  const still = (n, t) => { const j = stage.J[n].at(t); return j.walk ? 0 : 1; };
  for (const [n, amp, bounce] of [['mommy', 1.0, 0.013], ['leo', 1.1, 0.02]]) {
    const o = out[n].o; const seedN = n === 'mommy' ? 1.3 : 4.1; const seat = o.seat, kneel = o.kneel;
    o.left = withTalk(n, o.left, 1, amp); o.right = withTalk(n, o.right, -1, amp);
    o.crouch = (tt) => bounce * singW(n, tt) * still(n, tt) * (1 - (seat?.(tt) || 0)) * (1 - (kneel?.(tt) || 0)) * (1 - (tt > 50.5 && tt < 71 && n === 'leo' ? 1 : 0)) * BEAT(tt);
    o.nod = (tt) => singW(n, tt) * (0.05 * (BEAT(tt) - 0.5) + 0.07 * wordK(n, tt)) * (1 - (tt > 50.5 && tt < 71 && n === 'leo' ? 1 : 0));
    o.yaw = (tt) => 0.1 * Math.sin(tt * 0.55 + seedN) * singW(n, tt) + 0.08 * Math.sin(tt * 0.23 + seedN * 2) * (1 - singW(n, tt));
    o.tilt = (tt) => (0.07 * Math.sin(tt * 0.8 + seedN) + 0.1 * out[n].joy(tt)) * (n === 'leo' ? 1.2 : 1) * (1 - 0.7 * ((tt > 50.5 && tt < 71 && n === 'leo') ? 1 : 0));
  }
  return out;
}
