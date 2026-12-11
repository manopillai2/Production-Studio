// Episode 51 CAST choreography data: where Poppy, Juno, the sled with Bo, Nana, the pipers and the drummers are at every song time.
// Pure functions of song time built once from TwelveData (plans, tracks, foot plans). No three.js here.
import * as D from './TwelveData.js';
import { planFeet, footAt, trap, polyline, angDiff, lerpAng, smooth, clamp, lerp, ramp, hash } from './TwelveCastMotion.js';
import { proportions } from './TwelveCastRig.js';
import { cowPose } from './TwelveAnimals.js';
import { PIPER_SPEC, DRUMMER_SPEC } from './TwelveCastFigures.js';
const { PI, sin, cos, atan2, hypot, sqrt, min, max, abs } = Math;

export const SLED = { half: 1.15, deck: 0.12, rope: 1.1, hitch: 1.2 };
export const SEAT = { Bo: 0.62, Poppy: 0.14, Juno: -0.38, Nana: -0.86 };
export const HEIGHT = { Juno: 1.08, Poppy: 0.96, Bo: 0.78, Nana: 1.22 };
export const T_PARK0 = 226, T_PARK1 = 238, T_RUN0 = 252.3, T_HUG = 254.3, T_ROPE_DROP = 252.55, T_BOARD0 = 285.0, T_SIT = 291.0;
export const NANA_ARRIVE = 253.4;
const H12 = (...a) => a;
const gY = D.groundY;
const sgnX = (v) => (v < 0 ? -1 : 1);

// ------------------------------------------------------------------------------------------------ tracks
/** a body track: stays (with yaw keys) and walks along polylines */
export class Track {
  constructor(x, z, yaw) { this.segs = []; this.x = x; this.z = z; this.yaw = yaw; this.t = 0; }
  _yawKeys(keys, t) { let y = keys[0].yaw; for (let i = 1; i < keys.length; i++) { const dur = max(0.8, abs(angDiff(keys[i].yaw, y)) / 1.1); y = lerpAng(y, keys[i].yaw, smooth((t - keys[i].t) / dur)); } return y; }
  /** stay until t1 at the current spot; keys [{t,yaw}] (first key is the yaw on arrival) */
  stay(t1, keys) { const k = keys && keys.length ? keys.map((q, i) => (i === 0 ? { ...q, yaw: this.yaw } : q)) : [{ t: this.t, yaw: this.yaw }]; this.segs.push({ t0: this.t, t1, kind: 'stay', x: this.x, z: this.z, keys: k }); this.t = t1; this.yaw = this._yawKeys(k, t1); return this; }
  /** walk from the current spot through pts (array of [x,z], ending at the destination) during [t0,t1]; arrive with yawB */
  walk(t0, t1, pts, yawB, ea = 0.5, tail = 0.8) {
    if (t0 > this.t + 1e-9) this.stay(t0);
    const pl = polyline([[this.x, this.z], ...pts]); const o0 = { x: 0, z: 0, h: 0 }; pl.at(0.02, o0); const o1 = { x: 0, z: 0, h: 0 }; pl.at(1, o1);
    const tailA = max(tail, 1.5 * abs(angDiff(o0.h, this.yaw)) / 1.7), tailB = yawB == null ? tail : max(tail, 1.5 * abs(angDiff(yawB, o1.h)) / 1.7);
    this.segs.push({ t0, t1, kind: 'walk', pl, ea, yawA: this.yaw, yawB: yawB ?? null, tail: tailA, tailB, kinds: 0 });
    const end = pts[pts.length - 1]; this.x = end[0]; this.z = end[1]; const o = { x: 0, z: 0, h: 0 }; pl.at(1, o); this.yaw = yawB ?? o.h; this.t = t1; return this;
  }
  finish(tEnd = 400) { if (this.t < tEnd) this.stay(tEnd); return this; }
  at(t, out) {
    const S = this.segs; let lo = 0, hi = S.length - 1, i = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (S[m].t0 <= t) { i = m; lo = m + 1; } else hi = m - 1; }
    const s = S[i];
    if (t < S[0].t0) { out.x = S[0].x ?? this.x; out.z = S[0].z ?? this.z; out.h = S[0].keys?.[0].yaw ?? 0; return out; }
    if (s.kind === 'stay') { out.x = s.x; out.z = s.z; out.h = this._yawKeys(s.keys, t); return out; }
    if (t >= s.t1) { s.pl.at(1, out); out.h = s.yawB ?? out.h; return out; }
    const f = trap(t, s.t0, s.t1, s.ea); s.pl.at(f, out); let y = lerpAng(s.yawA, out.h, smooth((t - s.t0) / s.tail)); if (s.yawB != null) y = lerpAng(y, s.yawB, smooth((t - (s.t1 - s.tailB)) / s.tailB)); out.h = y; return out;
  }
}
const yawTo = (x, z, tx, tz) => atan2(tx - x, tz - z);

// ------------------------------------------------------------------------------------------------ group centres
const meanPts = (k, dy) => { const m = D.MARKS[k]; let x = 0, y = 0, z = 0; for (const e of m) { const p = e.p || e.cow; x += p[0]; y += p[1]; z += p[2]; } return [x / m.length, y / m.length + dy, z / m.length]; };
export const GC = { 1: meanPts(1, 0.1), 2: meanPts(2, 0.1), 3: meanPts(3, 0.35), 4: meanPts(4, 0.1), 5: meanPts(5, 0.0), 6: meanPts(6, 0.25), 7: meanPts(7, 0.3), 8: meanPts(8, 0.5), 9: meanPts(9, 0.75), 10: meanPts(10, 0.7), 11: meanPts(11, 0.7), 12: [0, 5.4 + 0.7, -33.8] };
export const COW_NOSE = cowPose(7, 120).nose; // the east-end cow's resting nose (ANIMALS cowPose)
export const VERSE_LINE0 = [0, 3, 7, 12, 18, 25, 33, 42, 52, 63, 75, 88];
export const LINES = null; // filled by direction timing at build time (see lineTimes)
// timing of the gift lines (verse v, group k): start/end seconds, from the song timing
const LT = [[1.4, 4.38], [4.46, 6.72], [6.8, 10.7], [11.2, 14.16], [14.24, 16.28], [16.36, 18.94], [19.02, 22.1], [22.6, 26.7], [26.78, 28.42], [28.5, 31.62], [31.7, 33.54], [33.62, 37.1], [37.6, 41.2], [41.28, 43.24], [43.32, 46.1], [46.18, 48.76], [48.84, 50.48], [50.56, 54.4], [54.9, 57.84], [57.92, 60.6], [60.68, 63.28], [63.36, 65.46], [65.54, 67.96], [68.04, 69.9], [69.98, 73], [73.5, 76.62], [76.7, 78.92], [79, 82.52], [82.6, 85.1], [85.18, 87.1], [87.18, 89.68], [89.76, 91.64], [91.72, 95.8], [96.3, 99.34], [99.42, 101.86], [101.94, 104.24], [104.32, 106.62], [106.7, 109.4], [109.48, 111.46], [111.54, 113.98], [114.06, 116], [116.08, 120.3], [120.8, 123.8], [123.88, 126.44], [126.52, 128.86], [128.94, 131.24], [131.32, 133.02], [133.1, 136.48], [136.56, 138], [138.08, 141.2], [141.28, 143.2], [143.28, 147.5], [148, 150.62], [150.7, 153], [153.08, 156.02], [156.1, 157.88], [157.96, 160.94], [161.02, 162.58], [162.66, 165.98], [166.06, 168.08], [168.16, 170.66], [170.74, 172.64], [172.72, 176.9], [177.4, 180], [180.08, 182.94], [183.02, 185.34], [185.42, 187.74], [187.82, 190.2], [190.28, 191.94], [192.02, 195.4], [195.48, 197.66], [197.74, 200], [200.08, 202.56], [202.64, 204.52], [204.6, 211.1], [211.6, 214.74], [214.82, 216.76], [216.84, 219.96], [220.04, 221.5], [221.58, 224.76], [224.84, 226.52], [226.6, 229.54], [229.62, 231.34], [231.42, 234.7], [234.78, 236.26], [236.34, 239.66], [239.74, 241.44], [241.52, 248.9], [249.4, 251.96], [252.04, 254.68], [254.76, 257.14], [257.22, 260.22], [260.3, 262.36], [262.44, 265.18], [265.26, 267.32], [267.4, 269.82], [269.9, 273.38], [273.46, 275.68], [275.76, 278.64], [278.72, 280.46], [280.54, 287.6]];
/** the sung line of group k in verse v (verse 1-12, group 1..v): [start,end] */
export const giftLine = (v, k) => LT[VERSE_LINE0[v - 1] + (v === 12 ? 1 : 2) + (v - k)]; // verse 12 has no drummers line in the recording: k=12 returns the 'true love' line
export const headerLine = (v) => LT[VERSE_LINE0[v - 1]];
export const loveLine = (v) => LT[VERSE_LINE0[v - 1] + 1];

// ------------------------------------------------------------------------------------------------ the children's stays (Poppy the counter at each sign, Juno beside her, the sled behind)
const markOfDay = (d) => (d <= 2 ? D.K[0] : D.K[d]);
export const STAYS = [];
(() => {
  const LANE = D.LANE; const laneOfMark = { 0: 0, 3: 1, 4: 2, 5: 4, 6: 5, 7: 6, 8: 7, 9: 8, 10: 9, 11: 10 };
  for (let d = 1; d <= 11; d++) {
    const s = D.SIGNS[d - 1].p; const c = markOfDay(d); let ux = c[0] - s[0], uz = c[2] - s[2]; const ul = hypot(ux, uz); ux /= ul; uz /= ul;
    const P = [s[0] + ux * 0.26, s[2] + uz * 0.26]; let lx = -uz, lz = ux; if (lx < 0) { lx = -lx; lz = -lz; } 
    const arrive = d === 1 ? 0 : D.ORD[d - 1] - 0.4; const depart = d === 1 ? 7.2 : d === 11 ? 222 : D.KSTAY[d - 2].depart;
    STAYS.push({ d, mark: d <= 2 ? 0 : d, P, J: [P[0] + lx * 0.9, P[1] + lz * 0.9], sign: [s[0], s[2]], arrive, depart, lane: laneOfMark[d <= 2 ? 0 : d] });
  }
})();
// final spots (the sled is parked facing south at the top of the ride: RIDE[0], rideAt(RIDE_T0).h)
const R0 = D.rideAt(D.RIDE_T0);
export const SLED_FINAL = { x: R0.p[0], z: R0.p[2], psi: R0.h };
const FDIR = [sin(SLED_FINAL.psi), cos(SLED_FINAL.psi)];
const frontOf = (x, z, psi) => [x + sin(psi) * SLED.half, z + cos(psi) * SLED.half];
const F1 = frontOf(SLED_FINAL.x, SLED_FINAL.z, SLED_FINAL.psi);
export const JUNO_PARK = [F1[0] + FDIR[0] * 0.95, F1[1] + FDIR[1] * 0.95]; // Juno stands south of the sled holding the rope
export const POPPY_PARK = [JUNO_PARK[0] - 0.95, JUNO_PARK[1] - 0.1];
export const NANA_MARK = [0, -32.0];
export const HUG = { Poppy: [NANA_MARK[0] - 0.26, NANA_MARK[1] + 0.3], Juno: [NANA_MARK[0] + 0.26, NANA_MARK[1] + 0.3] }; // kid root spots at the hug (Nana faces south)
export const SIDE_V = -0.62; // the boarding side of the sled (west) in the sled frame
const sledToWorld = (x, z, psi, u, v, out) => { out[0] = x + sin(psi) * u + cos(psi) * v; out[1] = z + cos(psi) * u - sin(psi) * v; return out; };
export const JUNO_CORNER = sledToWorld(SLED_FINAL.x, SLED_FINAL.z, SLED_FINAL.psi, SLED.half + 0.5, -0.5, [0, 0]); // Juno hands the rope end onto the sled from here
export const E_DECK = [0.98, 0.12, 0.13]; // where the rope end rests on the sled (sled frame u, w, v)
export const AFTER = { Poppy: [NANA_MARK[0] + 0.85, NANA_MARK[1] + 0.9], Juno: sledToWorld(SLED_FINAL.x, SLED_FINAL.z, SLED_FINAL.psi, 1.7, -1.35, [0, 0]) };
export const BOARD = {};
for (const n of ['Poppy', 'Juno', 'Nana']) { const u = SEAT[n] + 0.22 * HEIGHT[n]; BOARD[n] = { spot: sledToWorld(SLED_FINAL.x, SLED_FINAL.z, SLED_FINAL.psi, u, SIDE_V, [0, 0]), seatU: SEAT[n] }; }

// ------------------------------------------------------------------------------------------------ Poppy
function buildPoppy() {
  const tr = new Track(STAYS[0].P[0], STAYS[0].P[1], yawTo(STAYS[0].P[0], STAYS[0].P[1], ...STAYS[0].sign));
  const lens = (x, z) => 0.2; // roughly south
  for (let i = 0; i < STAYS.length; i++) {
    const S = STAYS[i]; const fs = yawTo(S.P[0], S.P[1], S.sign[0], S.sign[1]); const gx = GC[S.d]; const toG = yawTo(S.P[0], S.P[1], gx[0], gx[2]); const gift = D.GIFT[S.d - 1];
    const keys = [{ t: S.arrive, yaw: fs }, { t: D.ORD[S.d - 1] + 0.9, yaw: toG }, { t: gift[1] + 0.3, yaw: lens(S.P[0], S.P[1]) }];
    if (S.d === 11) { tr.stay(S.depart, keys); break; }
    const nx = STAYS[i + 1]; const pts = []; if (nx.lane > S.lane + 1) for (let l = S.lane + 1; l < nx.lane; l++) pts.push([D.LANE[l][0], D.LANE[l][2]]); pts.push(nx.P);
    const dp = S.d === 1 ? S.depart : S.depart - 1.3; tr.stay(dp - 0.01, keys); tr.walk(dp, nx.arrive, pts, yawTo(nx.P[0], nx.P[1], nx.sign[0], nx.sign[1]), 0.6);
  }
  // after the park: walk beside Juno, wait, run to Nana, hug, stand by Nana, return to the sled
  tr.walk(222, 230, [POPPY_PARK], 0.2, 0.8);
  tr.stay(T_RUN0 - 0.01, [{ t: 230, yaw: 0.2 }, { t: 250, yaw: yawTo(POPPY_PARK[0], POPPY_PARK[1], NANA_MARK[0], NANA_MARK[1]) }]);
  const hugSpot = HUG.Poppy; tr.walk(T_RUN0, T_HUG - 0.05, [hugSpot], yawTo(hugSpot[0], hugSpot[1], NANA_MARK[0], NANA_MARK[1]), 0.2, 0.3);
  tr.stay(257.6, [{ t: T_HUG - 0.05, yaw: yawTo(hugSpot[0], hugSpot[1], NANA_MARK[0], NANA_MARK[1]) }]);
  tr.walk(257.8, 260.2, [AFTER.Poppy], 0.1, 0.8); tr.stay(T_BOARD0 - 0.01, [{ t: 260.2, yaw: 0.1 }, { t: 276, yaw: 0.35 }]);
  const B = BOARD.Poppy.spot; tr.walk(T_BOARD0, 287.7, [[B[0] - 0.05, B[1]]], PI / 2 + SLED_FINAL.psi + 0.0, 0.5, 0.9);
  return tr;
}
// ------------------------------------------------------------------------------------------------ Juno (follows the formation, with the day 8 detour to the cow, the park maneuver is applied by the sled model)
function junoFormationTrack() {
  const tr = new Track(STAYS[0].J[0], STAYS[0].J[1], PI);
  for (let i = 0; i < STAYS.length; i++) {
    const S = STAYS[i]; const gx = GC[S.d]; const toG = yawTo(S.J[0], S.J[1], gx[0], gx[2]); const gift = D.GIFT[S.d - 1];
    const keys = [{ t: S.arrive, yaw: i === 0 ? PI : yawTo(...[STAYS[i - 1].J[0], STAYS[i - 1].J[1]], S.J[0], S.J[1]) }, { t: D.ORD[S.d - 1] + 1.1, yaw: toG }, { t: gift[1] + 0.5, yaw: -0.15 }];
    if (S.d === 8) { // day 8: walk to the east-end cow, stroke its nose, come back
      const nose = COW_NOSE; const stand = [nose[0] + 0.28, nose[2] + 0.08]; tr.stay(121.5, keys);
      tr.walk(121.6, 125.6, [stand], yawTo(stand[0], stand[1], nose[0], nose[2]), 0.6); tr.stay(130.0, [{ t: 125.6, yaw: yawTo(stand[0], stand[1], nose[0], nose[2]) }]);
      tr.walk(130.2, 135.5, [S.J], -0.1, 0.6); tr.stay(S.depart - 0.91, [{ t: 135.5, yaw: -0.1 }, { t: 160, yaw: toG }]);
    } else if (S.d === 11) { tr.stay(T_PARK0, keys); break; } else tr.stay(S.depart - 0.91, keys);
    const nx = STAYS[i + 1]; const pts = []; if (nx.lane > S.lane + 1) for (let l = S.lane + 1; l < nx.lane; l++) pts.push([D.LANE[l][0] + 0.0, D.LANE[l][2] + 0.5]); pts.push(nx.J);
    // walk time like Poppy's
    tr.walk(S.depart - 0.9, nx.arrive, pts, null, 0.6);
  }
  return tr;
}
const juno0 = junoFormationTrack();
// the travelling heading of Juno's hand (for the rope hitch): her track heading
// ------------------------------------------------------------------------------------------------ the sled: pulled by Juno's hand (trailer physics, sampled), parked at T_PARK, final pose, then the ride
const DT = 1 / 30; const NSIM = Math.ceil(T_PARK0 / DT) + 2;
const sledC = new Float64Array(NSIM * 3); // cx, cz, psi
const tmpJ = { x: 0, z: 0, h: 0 };
export const handHitch = (t, out) => { juno0.at(t, tmpJ); const th = tmpJ.h; out[0] = tmpJ.x + (-0.18) * cos(th) + 0.12 * sin(th); out[1] = tmpJ.z - (-0.18) * sin(th) + 0.12 * cos(th); return out; };
(() => {
  const H = [0, 0]; handHitch(0, H); const th0 = PI; // facing north: the sled lies behind (south) with its front toward Juno
  let Fx = H[0], Fz = H[1] + SLED.rope * 0.95, Rx = Fx, Rz = Fz + 2 * SLED.half; // front point and rear point (front toward Juno = north)
  for (let k = 0; k < NSIM; k++) {
    const t = k * DT; handHitch(t, H); let dx = H[0] - Fx, dz = H[1] - Fz; const d = hypot(dx, dz);
    if (d > SLED.rope) { const s = (d - SLED.rope) / d; Fx += dx * s; Fz += dz * s; }
    let ex = Fx - Rx, ez = Fz - Rz; const el = hypot(ex, ez); Rx = Fx - ex / el * 2 * SLED.half; Rz = Fz - ez / el * 2 * SLED.half; ex = Fx - Rx; ez = Fz - Rz;
    sledC[k * 3] = (Fx + Rx) / 2; sledC[k * 3 + 1] = (Fz + Rz) / 2; sledC[k * 3 + 2] = atan2(ex, ez);
  }
  // unwrap the psi series
  for (let k = 1; k < NSIM; k++) { let d = sledC[k * 3 + 2] - sledC[(k - 1) * 3 + 2]; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; sledC[k * 3 + 2] = sledC[(k - 1) * 3 + 2] + d; }
})();
const simAt = (t, out) => { const f = clamp(t / DT, 0, NSIM - 2); const i = Math.floor(f), k = f - i; out.x = lerp(sledC[i * 3], sledC[i * 3 + 3], k); out.z = lerp(sledC[i * 3 + 1], sledC[i * 3 + 4], k); out.psi = lerp(sledC[i * 3 + 2], sledC[i * 3 + 5], k); return out; };
const parkA = simAt(T_PARK0, { x: 0, z: 0, psi: 0 });
const psiEnd = (() => { let a = parkA.psi, b = SLED_FINAL.psi; while (b - a > PI) b -= 2 * PI; while (b - a < -PI) b += 2 * PI; return b; })(); // the shortest turn
/** sled centre pose (x, z, psi) on the ground plane at time t (before the ride) */
export function sledAt(t, out) {
  if (t < T_PARK0) return simAt(t, out);
  if (t < T_PARK1) { const s = smooth(ramp(t, T_PARK0, T_PARK1)); out.x = lerp(parkA.x, SLED_FINAL.x, s); out.z = lerp(parkA.z, SLED_FINAL.z, s); out.psi = lerp(parkA.psi, psiEnd, s); return out; }
  out.x = SLED_FINAL.x; out.z = SLED_FINAL.z; out.psi = psiEnd; return out;
}
// ------------------------------------------------------------------------------------------------ Juno's full track: the formation track, then the park (derived from the sled), the run to Nana, the pick up of the rope and the boarding
const jTmp = { x: 0, z: 0, h: 0 }, sTmp = { x: 0, z: 0, psi: 0 };
function junoRoot(t, out) {
  if (t < T_PARK0) return juno0.at(t, out);
  if (t < T_PARK1) { // Juno stands in front of the (turning) sled holding the rope
    juno0.at(T_PARK0, jTmp); const jx0 = jTmp.x, jz0 = jTmp.z; sledAt(min(t, T_PARK1), sTmp); const fx = sTmp.x + sin(sTmp.psi) * SLED.half, fz = sTmp.z + cos(sTmp.psi) * SLED.half;
    const px = fx + sin(sTmp.psi) * 0.95, pz = fz + cos(sTmp.psi) * 0.95; const w = smooth(ramp(t, T_PARK0, T_PARK0 + 2.5)); out.x = lerp(jx0, px, w); out.z = lerp(jz0, pz, w);
    const toSled = atan2(-sin(sTmp.psi), -cos(sTmp.psi)); const base = atan2(fx - out.x, fz - out.z); out.h = lerpAng(jTmp.h, lerpAng(base, 0.1, 0.0), w); return out;
  }
  return junoLate.at(t, out);
}
const junoLate = (() => {
  const hEnd = (() => { const o = { x: 0, z: 0, h: 0 }; junoRoot(T_PARK1 - 1e-6, o); return o.h; })(); const tr = new Track(JUNO_PARK[0], JUNO_PARK[1], hEnd); const C = JUNO_CORNER; const faceSled = yawTo(C[0], C[1], SLED_FINAL.x + sin(SLED_FINAL.psi) * 1.0, SLED_FINAL.z + cos(SLED_FINAL.psi) * 1.0);
  tr.stay(238.5, [{ t: T_PARK1, yaw: hEnd }]); tr.walk(238.5, 245.5, [C], faceSled, 0.8, 1.0);
  tr.stay(T_RUN0 - 0.01, [{ t: 245.5, yaw: faceSled }, { t: 250, yaw: yawTo(C[0], C[1], NANA_MARK[0], NANA_MARK[1]) }]);
  tr.walk(T_RUN0, T_HUG - 0.05, [HUG.Juno], yawTo(HUG.Juno[0], HUG.Juno[1], NANA_MARK[0], NANA_MARK[1]), 0.2, 0.3);
  tr.stay(257.6, [{ t: T_HUG - 0.05, yaw: yawTo(HUG.Juno[0], HUG.Juno[1], NANA_MARK[0], NANA_MARK[1]) }]);
  tr.walk(257.8, 261.8, [AFTER.Juno], 0.05, 0.8); tr.stay(T_BOARD0 - 0.01, [{ t: 261.8, yaw: 0.05 }, { t: 276, yaw: -0.3 }]);
  const B = BOARD.Juno.spot; tr.walk(T_BOARD0, 288.4, [[B[0] - 0.05, B[1]]], PI / 2 + SLED_FINAL.psi, 0.5, 0.9);
  return tr;
})();
export const junoRootFn = junoRoot;
// ------------------------------------------------------------------------------------------------ Nana and the marchers
export const NANA_T0 = 249.4; const NANA_EA = 0.8; const NANA_START = [NANA_MARK[0], NANA_MARK[1] - 2.2]; // visible march path 2.2 m (<= 0.7 m/s)
function nanaTrack() {
  const tr = new Track(NANA_START[0], NANA_START[1], 0); tr.stay(243, [{ t: 0, yaw: 0 }]);
  tr.walk(NANA_T0, NANA_ARRIVE, [NANA_MARK], 0, NANA_EA, 0.5);
  tr.stay(284.9, [{ t: NANA_ARRIVE, yaw: 0 }, { t: 262, yaw: 0.25 }, { t: 272, yaw: -0.25 }, { t: 281, yaw: 0.1 }]);
  const B = BOARD.Nana.spot; tr.walk(285.0, 288.8, [[B[0] - 0.05, B[1]]], PI / 2 + SLED_FINAL.psi, 0.5, 0.9);
  return tr;
}
export const nanaTrk = nanaTrack(); export const poppyTrk = buildPoppy();
// boarding timeline per rider: stand at the side, step over the rail (walk), then sit by planting the feet and lowering the hips
export const BOARDING = { Poppy: { walk: [287.7, 288.0], sit: [288.0, 290.2] }, Juno: { walk: [288.4, 288.4], sit: [288.4, 290.6] }, Nana: { walk: [288.8, 288.8], sit: [288.8, 291.0] } };
for (const [n, trk] of [['Poppy', poppyTrk], ['Juno', junoLate], ['Nana', nanaTrk]]) {
  trk.stay(400, [{ t: BOARDING[n].sit[0], yaw: trk.yaw }]); // the sit itself is animated at runtime (TwelveCast 'board' mode)
}
export const poppyRoot = (t, o) => { poppyTrk.at(t, o); o.h += 2 * PI * twirlF(t); return o; }, nanaRoot = (t, o) => nanaTrk.at(t, o);

// marchers
export const PIPE_T0 = 214.76, PIPE_T1 = 217.4;
export function pipersTracks() {
  const out = [];
  for (let i = 0; i < 11; i++) {
    const m = D.MARKS[11][i]; const E = D.ENTER[11].E; const sx = m.p[0] + E[0] * 1.5, sz = m.p[2] + E[2] * 1.5; const dir = atan2(-E[0], -E[2]);
    const tr = new Track(sx, sz, dir); tr.stay(PIPE_T0, [{ t: 0, yaw: dir }]); tr.walk(PIPE_T0, PIPE_T1, [[m.p[0], m.p[2]]], m.h, 0.4, 1.0); tr.stay(400, [{ t: PIPE_T1, yaw: m.h }]);
    out.push(tr);
  }
  return out;
}
export const DRUM_T0 = 249.4;
export function drummersTracks() {
  const out = [];
  for (let i = 0; i < 12; i++) {
    const m = D.MARKS[12][i]; const z0 = m.p[2] - 3.0; const tr = new Track(m.p[0], z0, 0); tr.stay(DRUM_T0, [{ t: 0, yaw: 0 }]); tr.walk(DRUM_T0, 254.4, [[m.p[0], m.p[2]]], 0, 0.5, 0.5); tr.stay(400, [{ t: 254.4, yaw: 0 }]);
    out.push(tr);
  }
  return out;
}

// ------------------------------------------------------------------------------------------------ foot plans
const hxOf = (name, H, k = 1.12) => proportions(H, name === 'Bo' ? { headR: 0.225, hipY: 0.27, hx: 0.08 } : { headR: 0.19, hipY: 0.31 }).hx * k;
/** the twirl of day 9: one full turn at <= 100 deg/s with eased ends (quadratic ramps of 0.35 s) */
export const TWIRL = [153.3, 157.3];
const twirlF = (t) => { const a = TWIRL[0], b = TWIRL[1], e = 0.35, v = 1 / (b - a - e); const u = t - a; if (u <= 0) return 0; if (u >= b - a) return 1; if (u < e) return v * u * u / (2 * e); if (u > b - a - e) { const w = b - a - u; return 1 - v * w * w / (2 * e); } return v * (e / 2 + (u - e)); };
const kidGait = (hx, H, extra = []) => ({ hx, P: 0.3, Ds: 0.22, lift: 0.05 * H, runs: [[T_RUN0 - 0.2, T_HUG], ...extra], runP: 0.22, runDs: 0.28 });
export const PLANS = {};
const rootOf = { Poppy: poppyRoot, Juno: junoRoot, Nana: nanaRoot };
PLANS.Poppy = planFeet(poppyRoot, { ...kidGait(hxOf('Poppy', 0.96), 0.96, [TWIRL]), t0: 0, t1: BOARDING.Poppy.walk[1] + 0.1 });
PLANS.Juno = planFeet(junoRoot, { ...kidGait(hxOf('Juno', 1.08), 1.08), t0: 0, t1: BOARDING.Juno.walk[1] + 0.1 });
{ const H = 1.22; const hx = 0.08 * H * 1.12; const a = planFeet(nanaRoot, { hx, P: D.PERIOD / 2, Ds: 0.25, lift: 0.045 * H, march: true, t0: 243, t1: 255.5 }); const b = planFeet(nanaRoot, { hx, P: 0.34, Ds: 0.24, lift: 0.045 * H, t0: 284.4, t1: BOARDING.Nana.walk[1] + 0.1 });
  PLANS.Nana = { steps: [0, 1].map((f) => Float64Array.from([...a.steps[f], ...b.steps[f]])), init: a.init, lift: 0.045 * H }; }
export const pipersT = pipersTracks(), drummersT = drummersTracks();
export const PLANS_P = pipersT.map((tr, i) => planFeet((t, o) => tr.at(t, o), { hx: 0.085 * PIPER_SPEC(i).H * 1.1, P: D.PERIOD / 2, Ds: 0.25, lift: 0.04 * PIPER_SPEC(i).H, march: true, t0: 211.0, t1: 222 }));
export const PLANS_D = drummersT.map((tr, i) => planFeet((t, o) => tr.at(t, o), { hx: 0.085 * DRUMMER_SPEC(i).H * 1.1, P: D.PERIOD / 2, Ds: 0.25, lift: 0.04 * DRUMMER_SPEC(i).H, march: true, t0: 243, t1: 257 }));
export { footAt };
