// Episode 51 v2 CAST choreography: where Poppy, Juno, Bo, Nana, the sled, the pipers and the drummers are at every song time. Pure functions of song time, no three.js here.
// v2 changes against TwelveCastChoreo.js (v1 untouched): stations beside the signs (PLAN-V2-A F2) solved against the sign board/post footprints; Juno's path is Poppy's path plus a
// constant 0.8 m rotating offset (no head-on-head); a runtime sign push-out so no body passes through a board or post; Bo steps off the sled at the summit and re-boards; Nana has her own
// storyline (nook, door, Day Board, truck, hidden walk, hug from her front, hearts); pipers leave the bus on steps; drummers march at <= 0.7 m/s.
// COORDINATES: PLAN-V2-A (TwelveData2.js has not landed yet: when it does, conform the NANA_* / truck / bus constants below to it).
import * as D from './TwelveData2.js';
import { resolve as navResolve, plan as navPlan, hit as navHit } from './TwelveNav2.js';
import { footAt, trap, polyline, angDiff, lerpAng, smooth, clamp, lerp, ramp, hash, env } from './TwelveCastMotion.js';
import { proportions } from './TwelveCast2Rig.js';
import { cowPose } from './TwelveAnimals.js';
import { PIPER_SPEC, DRUMMER_SPEC, BODY } from './TwelveCast2Figures.js';
import { buildCastPlan, routeSolo as planRouteSolo } from './TwelveCast2Plan.js';
/** 'plan5' = the planned path system (TwelveCast2Plan.js: kids, sled, Bo, Nana from planned paths, no output-side push-outs); any other value = the old layered code (kept) */
export const CAST_PLANNER = "plan5"; const plan5 = CAST_PLANNER === "plan5";
const { PI, sin, cos, atan2, hypot, sqrt, min, max, abs } = Math;
const gY = D.groundY;

export const SLED = { half: 1.15, deck: 0.12, rope: 1.1, hitch: 1.2, rail: 0.2675 };
export const SEAT = { Bo: 0.66, Poppy: 0.20, Juno: -0.38, Nana: -0.97 };
export const HEIGHT = { Juno: 1.08, Poppy: 0.96, Bo: 0.78, Nana: 1.22 };
export const T_PARK0 = 226, T_PARK1 = 238, T_RUN0 = 252.3, T_RUN_P = 249.55, T_RUN_J = 250.05, T_HUG = 254.3, T_ROPE_DROP = 252.55, T_BOARD0 = 285.0, T_SIT = 291.0;
export const NANA_ARRIVE = 253.4;
const yawTo = (x, z, tx, tz) => atan2(tx - x, tz - z);
export const hx = (n) => BODY[n].prop.hx * BODY[n].H; // hip half width of each hero (new body table)

// ------------------------------------------------------------------------------------------------ tracks (as v1)
const YAW_L = 0.55, YAW_DT = 0.2, YAW_N = 45; // a track heading is a Lipschitz-regularised function of time (57 deg/s cap, sampled on an absolute grid, stateless)
export class Track {
  constructor(x, z, yaw) { this.segs = []; this.x = x; this.z = z; this.yaw = yaw; this.t = 0; }
  _yawKeys(keys, t) { let y = keys[0].yaw; for (let i = 1; i < keys.length; i++) { const dur = max(0.8, abs(angDiff(keys[i].yaw, y)) / 0.45); y = lerpAng(y, keys[i].yaw, smooth((t - keys[i].t) / dur)); } return y; }
  stay(t1, keys) { const k = keys && keys.length ? keys.map((q, i) => (i === 0 ? { ...q, yaw: this.yaw } : q)) : [{ t: this.t, yaw: this.yaw }]; this.segs.push({ t0: this.t, t1, kind: 'stay', x: this.x, z: this.z, keys: k }); this.t = t1; this.yaw = this._yawKeys(k, t1); return this; }
  walk(t0, t1, pts, yawB, ea = 0.5, tail = 0.8) {
    if (t0 > this.t + 1e-9) this.stay(t0);
    const pl = polyline([[this.x, this.z], ...pts]); const o0 = { x: 0, z: 0, h: 0 }; pl.at(0.02, o0); const o1 = { x: 0, z: 0, h: 0 }; pl.at(1, o1);
    let tailA = max(tail, 1.5 * abs(angDiff(o0.h, this.yaw)) / 0.6), tailB = yawB == null ? tail : max(tail, 1.5 * abs(angDiff(yawB, o1.h)) / 0.6); { const sum = tailA + tailB, Dd = t1 - t0; if (sum > Dd) { tailA *= Dd / sum; tailB *= Dd / sum; } }
    const strafe = pl.total < 1.6; // a short reposition keeps the facing (no pivot to the path tangent and back)
    const yTs = strafe ? this.yaw : this.yaw + angDiff(o0.h, this.yaw), yTe = strafe ? this.yaw : yTs + angDiff(o1.h, yTs), yBu = yawB == null ? yTe : yTe + angDiff(yawB, yTe);
    this.segs.push({ t0, t1, kind: 'walk', src: [[this.x, this.z], ...pts], pl, ea, yawA: this.yaw, yawB: yawB ?? null, tail: tailA, tailB, len: pl.total, yTs, yBu, strafe });
    const end = pts[pts.length - 1]; this.x = end[0]; this.z = end[1]; pl.at(1, o1); this.yaw = yawB ?? o1.h; this.t = t1; return this;
  }
  finish(tEnd = 400) { if (this.t < tEnd) this.stay(tEnd); return this; }
  at(t, out) {
    this._at(t, out); const hr = out.h, x0 = out.x, z0 = out.z; const sc = this._sc || (this._sc = { x: 0, z: 0, h: 0 }); const kc = Math.floor(t / YAW_DT), fr = t / YAW_DT - kc;
    if (!this._hs) this._hs = new Float64Array(2 * YAW_N + 3); const hs = this._hs, off = YAW_N + 1; // hs[i + off] = unwrapped heading at grid k = kc + i
    this._at(kc * YAW_DT, sc); hs[off] = sc.h; let pv = sc.h; for (let i = 1; i <= YAW_N + 1; i++) { this._at((kc + i) * YAW_DT, sc); pv += angDiff(sc.h, pv); hs[off + i] = pv; } pv = hs[off]; for (let i = -1; i >= -YAW_N - 1 + 0; i--) { this._at((kc + i) * YAW_DT, sc); pv += angDiff(sc.h, pv); hs[off + i] = pv; }
    const hc = hs[off] * (1 - fr) + hs[off + 1] * fr; let U = hc, Lo = hc;
    for (let i = -YAW_N; i <= YAW_N + 1; i++) { const ad0 = abs((kc + i) * YAW_DT - t), d = YAW_L * ad0 + 40 * smooth((ad0 - 8.0) / 0.8), hk = hs[off + i]; U = min(U, hk + d); Lo = max(Lo, hk - d); }
    out.x = x0; out.z = z0; out.h = angDiff(0.5 * (U + Lo), 0); return out;
  }
  _at(t, out) {
    const S = this.segs; let lo = 0, hi = S.length - 1, i = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (S[m].t0 <= t) { i = m; lo = m + 1; } else hi = m - 1; }
    const s = S[i];
    if (t < S[0].t0) { out.x = S[0].x ?? this.x; out.z = S[0].z ?? this.z; out.h = S[0].keys?.[0].yaw ?? 0; return out; }
    if (s.kind === 'stay') { out.x = s.x; out.z = s.z; out.h = this._yawKeys(s.keys, t); return out; }
    if (t >= s.t1) { s.pl.at(1, out); out.h = s.yawB ?? out.h; return out; }
    const f = trap(t, s.t0, s.t1, s.ea); s.pl.at(f, out); const tu = s.strafe ? s.yTs : s.yTs + angDiff(out.h, s.yTs); let y = lerp(s.yawA, tu, smooth((t - s.t0) / s.tail)); if (s.yawB != null) y = lerp(y, s.yBu, smooth((t - (s.t1 - s.tailB)) / s.tailB)); out.h = y; return out;
  }
  /** max speed (m/s) over the walks (finite difference) */
  maxSpeed() { let m = 0; const a = { x: 0, z: 0, h: 0 }, b = { x: 0, z: 0, h: 0 }; for (const s of this.segs) if (s.kind === 'walk') for (let t = s.t0; t < s.t1; t += 0.05) { this.at(t, a); this.at(t + 0.05, b); m = max(m, hypot(b.x - a.x, b.z - a.z) / 0.05); } return m; }
}

// ------------------------------------------------------------------------------------------------ the song timing (v1 table, unchanged)
const meanPts = (k, dy) => { const m = D.MARKS[k]; let x = 0, y = 0, z = 0; for (const e of m) { const p = e.p || e.cow; x += p[0]; y += p[1]; z += p[2]; } return [x / m.length, y / m.length + dy, z / m.length]; };
export const GC = { 1: meanPts(1, 0.1), 2: meanPts(2, 0.1), 3: meanPts(3, 0.35), 4: meanPts(4, 0.1), 5: meanPts(5, 0.0), 6: meanPts(6, 0.25), 7: meanPts(7, 0.3), 8: meanPts(8, 0.5), 9: meanPts(9, 0.75), 10: meanPts(10, 0.7), 11: meanPts(11, 0.7), 12: [0, 5.4 + 0.7, -33.8] };
export const COW_NOSE = cowPose(7, 120).nose;
export const VERSE_LINE0 = [0, 3, 7, 12, 18, 25, 33, 42, 52, 63, 75, 88];
const LT = [[1.4, 4.38], [4.46, 6.72], [6.8, 10.7], [11.2, 14.16], [14.24, 16.28], [16.36, 18.94], [19.02, 22.1], [22.6, 26.7], [26.78, 28.42], [28.5, 31.62], [31.7, 33.54], [33.62, 37.1], [37.6, 41.2], [41.28, 43.24], [43.32, 46.1], [46.18, 48.76], [48.84, 50.48], [50.56, 54.4], [54.9, 57.84], [57.92, 60.6], [60.68, 63.28], [63.36, 65.46], [65.54, 67.96], [68.04, 69.9], [69.98, 73], [73.5, 76.62], [76.7, 78.92], [79, 82.52], [82.6, 85.1], [85.18, 87.1], [87.18, 89.68], [89.76, 91.64], [91.72, 95.8], [96.3, 99.34], [99.42, 101.86], [101.94, 104.24], [104.32, 106.62], [106.7, 109.4], [109.48, 111.46], [111.54, 113.98], [114.06, 116], [116.08, 120.3], [120.8, 123.8], [123.88, 126.44], [126.52, 128.86], [128.94, 131.24], [131.32, 133.02], [133.1, 136.48], [136.56, 138], [138.08, 141.2], [141.28, 143.2], [143.28, 147.5], [148, 150.62], [150.7, 153], [153.08, 156.02], [156.1, 157.88], [157.96, 160.94], [161.02, 162.58], [162.66, 165.98], [166.06, 168.08], [168.16, 170.66], [170.74, 172.64], [172.72, 176.9], [177.4, 180], [180.08, 182.94], [183.02, 185.34], [185.42, 187.74], [187.82, 190.2], [190.28, 191.94], [192.02, 195.4], [195.48, 197.66], [197.74, 200], [200.08, 202.56], [202.64, 204.52], [204.6, 211.1], [211.6, 214.74], [214.82, 216.76], [216.84, 219.96], [220.04, 221.5], [221.58, 224.76], [224.84, 226.52], [226.6, 229.54], [229.62, 231.34], [231.42, 234.7], [234.78, 236.26], [236.34, 239.66], [239.74, 241.44], [241.52, 248.9], [249.4, 251.96], [252.04, 254.68], [254.76, 257.14], [257.22, 260.22], [260.3, 262.36], [262.44, 265.18], [265.26, 267.32], [267.4, 269.82], [269.9, 273.38], [273.46, 275.68], [275.76, 278.64], [278.72, 280.46], [280.54, 287.6]];
export const giftLine = (v, k) => LT[VERSE_LINE0[v - 1] + (v === 12 ? 1 : 2) + (v - k)];
export const headerLine = (v) => LT[VERSE_LINE0[v - 1]];
export const loveLine = (v) => LT[VERSE_LINE0[v - 1] + 1];
/** the word "me" of each true-love line (timing.json words; verse 6 estimated from its line end) */
export const ME = [[6.1, 6.66], [15.86, 16.36], [28.08, 28.5], [42.62, 43.32], [59.6, 60.2], [78.3, 78.92], [100.74, 101.34], [125.18, 126.06], [152.4, 153.08], [181.8, 182.48], [216.18, 216.84], [253.86, 254.76]];
export const DRUM_ACCENT = 253.775, COUNT_OFF = 287.58; // the unison TWELVE accent; Bo's single tap (beat 476) that starts the drummers' count-off

// ------------------------------------------------------------------------------------------------ sign footprints (board 0.8 x 0.08 at yaw = faceDir, post r 0.05): runtime push-out and the station solver
const faceDirOf = (n) => { const sg = D.SIGNS[n - 1]; const k = D.K[n <= 2 ? 0 : min(n, 11)]; let dx = k[0] - sg.p[0], dz = k[2] - sg.p[2]; const l = hypot(dx, dz) || 1; dx /= l; dz /= l; dz += 0.75; const l2 = hypot(dx, dz) || 1; return atan2(dx / l2, dz / l2); };
export const SIGNFP = D.SIGNS.map((s) => ({ n: s.n, x: s.p[0], z: s.p[2], yaw: faceDirOf(s.n) }));
/** signed 2D distance from (px,pz) to the sign board rectangle (negative inside) */
export function boardDist(f, px, pz) { const dx = px - f.x, dz = pz - f.z; const c = cos(f.yaw), s = sin(f.yaw); const lx = dx * c - dz * s, lz = dx * s + dz * c; const qx = abs(lx) - 0.4, qz = abs(lz) - 0.045; return hypot(max(qx, 0), max(qz, 0)) + min(max(qx, qz), 0); }
/** push a body of head radius rh (and torso radius rt for the post) out of every sign footprint (2D, deterministic) */
export function pushOutSigns(o, rh, rt) {
  for (const f of SIGNFP) {
    if (abs(o.x - f.x) > 1.2 || abs(o.z - f.z) > 1.2) continue;
    const bd = boardDist(f, o.x, o.z); if (bd < rh) { const e = 0.04; const gx = (boardDist(f, o.x + e, o.z) - boardDist(f, o.x - e, o.z)) / (2 * e), gz = (boardDist(f, o.x, o.z + e) - boardDist(f, o.x, o.z - e)) / (2 * e); const gl = hypot(gx, gz) || 1; o.x += gx / gl * (rh - bd); o.z += gz / gl * (rh - bd); }
    const dp = hypot(o.x - f.x, o.z - f.z); if (dp < rt + 0.05 && dp > 1e-4) { const k = (rt + 0.05) / dp; o.x = f.x + (o.x - f.x) * k; o.z = f.z + (o.z - f.z) * k; }
  }
  return o;
}

/** last-resort solid push-out (TwelveNav2.resolve over TwelveData2.SOLIDS): a body of torso radius r never ends inside any solid; deliberate touches are in ign */
const IGN_NANA = ["door-leaf", "day-board", "heart-basket", "baton-pot", "biscuit-bed", "wheelbarrow"];
const _sp = { x: 0, z: 0, h: 0 };
/** solid push-out with the displacement averaged over +-0.3 s (flip-consistent), so a body that grazes a corner is eased round it instead of popping */
export function smoothPush(raw, o, r, t, ign = []) {
  if (!navHit(o.x, o.z, r + 0.9, t, { ignore: ign })) return o; const ox = o.x, oz = o.z, oh = o.h;
  const c = navResolve(ox, oz, r, t, { ignore: ign }); const cx = c[0] - ox, cz = c[1] - oz, cl = hypot(cx, cz); let dx = 0, dz = 0, ws = 0;
  for (let k = -3; k <= 3; k++) { const tt = t + k * 0.3; if (k === 0) { dx += cx * 4; dz += cz * 4; ws += 4; continue; } raw(tt, _sp); const p = navResolve(_sp.x, _sp.z, r, tt, { ignore: ign }); let x = p[0] - _sp.x, z = p[1] - _sp.z; const l = hypot(x, z); if (l > 0 && cl > 0 && x * cx + z * cz < 0) { x = cx / cl * l; z = cz / cl * l; } const w = 4 - abs(k); dx += x * w; dz += z * w; ws += w; }
  o.x = ox + dx / ws; o.z = oz + dz / ws; o.h = oh; return o;
}
export function solidPush(o, r, t, ign = []) { const p = navResolve(o.x, o.z, r, t, { ignore: ign }); o.x = p[0]; o.z = p[1]; return o; }

// ------------------------------------------------------------------------------------------------ stations: beside the sign, open to the lens (PLAN-V2-A F2)
export const STAYS = [];
const kidsMark = (d) => (d <= 2 ? D.K[0] : D.K[d]);
(() => {
  const laneOfMark = { 0: 0, 3: 1, 4: 2, 5: 4, 6: 5, 7: 6, 8: 7, 9: 8, 10: 9, 11: 10 };
  for (let d = 1; d <= 11; d++) {
    const st = D.STATION[d]; const s = st.sign; const P = [st.poppy[0], st.poppy[2]], J = [st.juno[0], st.juno[2]];
    const yawStand = st.hBody, yawPost = yawTo(P[0], P[1], s[0], s[2]);
    const arrive = d === 1 ? 0 : D.ORD[d - 1] - 0.4; const depart = d === 1 ? 7.2 : d === 11 ? 222 : D.KSTAY[d - 2].depart;
    STAYS.push({ d, mark: d <= 2 ? 0 : d, P, PR: [s[0] + 0.35 * st.F[0] + 0.08 * st.S[0], s[2] + 0.35 * st.F[1] + 0.08 * st.S[1]], J, sign: [s[0], s[2]], F: st.F, S: st.S, a: 0.35, b: 0.25, arrive, depart, lane: laneOfMark[d <= 2 ? 0 : d], yawStand, yawPost, yawJuno: yawStand, tob: [st.toboggan[0], st.toboggan[2]], tobH: st.tobH });
  }
  // station 1: the parked toboggan stands ON path-lantern-3 (its axis passes through the lantern post): slide it 0.43 m into the gap between lanterns 2 and 3 (Choreo-side only; TwelveData2 is untouched)
  { const S = STAYS[0]; S.tob = [-2.5, 13.17]; } // midway between path-lantern-2 (-3.3,13.1) and -3 (-1.7,13.25): the axis circles clear both by 4.4 cm less than the 0.45 m gate radius
})();
export const pressPoint = (d) => { const S = STAYS[d - 1]; return [S.sign[0] + S.F[0] * 0.052, gY(S.sign[0], S.sign[1]) + 0.62, S.sign[1] + S.F[1] * 0.052]; }; // the button on the post face toward the lens (world agent: put it here, y 0.62)

// ------------------------------------------------------------------------------------------------ the sled (v1 trailer physics, retained) and its final park
const R0 = D.rideAt(D.RIDE_T0);
export const SLED_FINAL = { x: R0.p[0], z: R0.p[2], psi: R0.h };
const FDIR = [sin(SLED_FINAL.psi), cos(SLED_FINAL.psi)];
const frontOf = (x, z, psi) => [x + sin(psi) * SLED.half, z + cos(psi) * SLED.half];
const F1 = frontOf(SLED_FINAL.x, SLED_FINAL.z, SLED_FINAL.psi);
export const JUNO_PARK = [F1[0] + FDIR[0] * 1.05 + 0.5, F1[1] + FDIR[1] * 1.05];
export const POPPY_PARK = [JUNO_PARK[0] - 1.15, JUNO_PARK[1] - 0.2];
export const NANA_MARK = [0, -32.0];
export const HUG = { Poppy: [NANA_MARK[0] - 0.42, NANA_MARK[1] + 0.30], Juno: [NANA_MARK[0] + 0.42, NANA_MARK[1] + 0.30] }; // kid spots beside Nana's front (she faces south, bends toward them)
const sledToWorld = (x, z, psi, u, v, out) => { out[0] = x + sin(psi) * u + cos(psi) * v; out[1] = z + cos(psi) * u - sin(psi) * v; return out; };
export const SIDE_V = -0.62;
export const JUNO_CORNER = sledToWorld(SLED_FINAL.x, SLED_FINAL.z, SLED_FINAL.psi, SLED.half + 0.5, -0.5, [0, 0]);
export const E_DECK = [0.98, 0.12, 0.13];
export const NH = [0.8, -31.7]; // Nana's heart-giving spot (285-287); the three kids stand on a 0.72 m arc around it, nearest to their toboggan seats
const arcAt = (deg) => [NH[0] + 0.72 * sin(deg * PI / 180), NH[1] + 0.72 * cos(deg * PI / 180)];
export const AFTER = { Bo: arcAt(22), Poppy: arcAt(72), Juno: arcAt(122) };
export const BOARD = {};
for (const n of ['Bo', 'Poppy', 'Juno', 'Nana']) { const u = SEAT[n] + 0.22 * HEIGHT[n]; BOARD[n] = { spot: sledToWorld(SLED_FINAL.x, SLED_FINAL.z, SLED_FINAL.psi, u, SIDE_V, [0, 0]), seatU: SEAT[n] }; }
export const BOARDING = { Bo: { walk: [285.8, 288.0], sit: [288.0, 289.8] }, Poppy: { walk: [286.4, 288.6], sit: [288.6, 290.2] }, Juno: { walk: [287.1, 289.2], sit: [289.2, 290.6] }, Nana: { walk: [286.2, 289.5], sit: [289.5, 290.95] } };
export const BO_STEP = [255.0, 256.6]; // staged step-off at the summit (reverse of the boarding)

// ------------------------------------------------------------------------------------------------ Poppy and Juno
const _o = { x: 0, z: 0, h: 0 };
function offsetPts(ptsP, from, O0, O1) { // Poppy's points from 'from' -> Juno's = + rotating 0.8 m offset (angle interpolated, constant magnitude)
  const pl = [from, ...ptsP]; const len = [0]; for (let i = 1; i < pl.length; i++) len.push(len[i - 1] + hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1])); const tot = max(1e-6, len.at(-1));
  const a0 = atan2(O0[0], O0[1]), a1 = a0 + angDiff(atan2(O1[0], O1[1]), a0); const m = hypot(...O0);
  const out = []; for (let i = 1; i < pl.length; i++) { const u = len[i] / tot; const a = lerp(a0, a1, smooth(u)); const mm = m * (1 - 0.3 * sin(PI * clamp(u, 0, 1)) * min(1, abs(angDiff(a1, a0)) / 1.2)); out.push([pl[i][0] + sin(a) * mm, pl[i][1] + cos(a) * mm]); }
  out[out.length - 1] = [pl.at(-1)[0] + O1[0], pl.at(-1)[1] + O1[1]]; return out;
}
const plen = (a, pts) => { let l = 0, p = a; for (const q of pts) { l += hypot(q[0] - p[0], q[1] - p[1]); p = q; } return l; };
/** departure: as late as the song allows (after the gift line), early enough that the longer of the two kids (Juno's offset path) stays at about 0.6 m/s peak (cap 0.85) */
function departFor(S, nx, pts) {
  const L = max(plen(S.P, [...pts, nx.P]), plen(S.J, [...pts.map((q) => [q[0] + (nx.J[0] - nx.P[0]), q[1] + (nx.J[1] - nx.P[1])]), nx.J])) + 0.5; const T = L / 0.58 + 0.9;
  const giftEnd = D.GIFT[S.d - 1][1] - 2.0; return S.d === 1 ? 6.9 : max(giftEnd, min(S.depart - 1.0, nx.arrive - T));
}
const LEGS = []; // [t0, t1, i]: the walk from station i to i+1 (Poppy's timing; Juno follows with a rotating 0.78 m offset)
function buildKids() {
  const tp = new Track(STAYS[0].PR[0], STAYS[0].PR[1], STAYS[0].yawPost), tj = new Track(STAYS[0].J[0], STAYS[0].J[1], PI);
  for (let i = 0; i < STAYS.length; i++) {
    const S = STAYS[i]; const g = GC[S.d]; const ord = D.ORD[S.d - 1]; const gift = D.GIFT[S.d - 1];
    const toGp = yawTo(S.P[0], S.P[1], g[0], g[2]), toGj = yawTo(S.J[0], S.J[1], g[0], g[2]);
    // Poppy: arrives open to the lens (25 deg toward the group), turns to the post for the button on the ordinal word, back to the lens and the group on the gift line
    const kp = [{ t: S.arrive, yaw: S.yawPost }, { t: ord + 0.55, yaw: S.yawStand }, { t: gift[1] + 0.3, yaw: lerpAng(S.yawStand, toGp, 0.6) }];
    const kj = [{ t: S.arrive, yaw: S.yawStand }, { t: ord + 1.1, yaw: lerpAng(S.yawStand, toGj, 0.55) }, { t: gift[1] + 0.5, yaw: S.yawStand }];
    if (S.d === 1) { kp[0].t = -1; kj[0].t = -1; }
    if (S.d === 8) { // Juno's detour to cow 7's nose
      const nose = COW_NOSE; const stand = [nose[0] + 0.3, nose[2] + 0.1]; tj.stay(120.9, kj); tj.walk(120.95, 125.6, avoidBoards(S.J, [stand], 0.65), yawTo(stand[0], stand[1], nose[0], nose[2]), 0.6); tj.stay(130.0, [{ t: 125.6, yaw: yawTo(stand[0], stand[1], nose[0], nose[2]) }]); tj.walk(130.05, 135.9, avoidBoards(stand, [S.J], 0.65), S.yawStand, 0.6); tj.stay(136.1, [{ t: 135.9, yaw: S.yawStand }, { t: 160, yaw: lerpAng(S.yawStand, toGj, 0.5) }]);
      if (i < STAYS.length - 1) { const nx = STAYS[i + 1]; const pts = lanePts(S, nx); const dp = max(departFor(S, nx, pts), tp.t + 0.4, tj.t + 0.4); tp.stay(dp - 0.01, kp); tp.walk(dp, nx.arrive, [...pts, nx.PR], nx.yawPost, 0.6); LEGS.push([dp, nx.arrive, i]); const jp = offsetPts([...pts, nx.P], S.J.map((v, k) => v), [nx.J[0] - nx.P[0], nx.J[1] - nx.P[1]], [nx.J[0] - nx.P[0], nx.J[1] - nx.P[1]]); tj.walk(dp + 0.0, nx.arrive, jp, nx.yawStand, 0.6); }
      continue;
    }
    if (S.d === 11) { tp.stay(222, kp); tj.stay(T_PARK0, kj); break; }
    const nx = STAYS[i + 1]; _SLED_EX = sledCircles(S); const pts = lanePts(S, nx); const O0 = [S.J[0] - S.PR[0], S.J[1] - S.PR[1]], O1 = [nx.J[0] - nx.PR[0], nx.J[1] - nx.PR[1]]; const jpAll = avoidBoards(S.J, offsetPts([...pts, nx.PR], S.PR, O0, O1).map((q, qi, qa) => (qi === qa.length - 1 ? q : navResolve(q[0], q[1], 0.72, 99, { ignore: AV_IGN })))); const dp = max(min(departFor(S, nx, pts), nx.arrive - (plen(S.J, jpAll) + 0.3) / 0.62), tp.t + 0.4, tj.t + 0.4);
    tp.stay(dp - 0.01, kp); tp.walk(dp, nx.arrive, [...pts, nx.PR], nx.yawPost, 0.6); LEGS.push([dp, nx.arrive, i]);
    tj.stay(dp - 0.01, kj); tj.walk(dp, nx.arrive, jpAll, nx.yawStand, 0.6); _SLED_EX = null;
  }
  return { tp, tj };
}
const hitsBoard = (a, b, m) => { const n = max(8, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.1)); for (const f of SIGNFP) { const lim = min(m, boardDist(f, a[0], a[1])) - 0.03; for (let k = 1; k <= n; k++) { const u = k / n; if (boardDist(f, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u) < lim) return f; } } return null; };
/** a walk from a to b through pts that never goes within 0.3 m of a sign board: corner waypoints of the expanded board rectangle are inserted (no teleporting push-out) */
const AV_IGN = ["sign-*", "cow-*", "deck-pole-*", "candy-cane-*", "path-lantern-*"];
/** every solid of TwelveData2 (fence, ring stand, gate post, coop, ...) on top of the sign boards: A* round the solids with a generous 0.5 m radius (the sled follows the kids) */
let _SLED_EX = null; const sledCircles = (S) => [-1.1, -0.55, 0, 0.55, 1.1].map((o) => ({ x: S.tob[0] + sin(S.tobH) * o, z: S.tob[1] + cos(S.tobH) * o, r: 0.12, name: "parked-sled" }));
function avoidSolids(a, pts, r = 0.68) { const out = []; let p = a; for (const q of pts) { const wp = navPlan(p, q, r, 99, { ignore: AV_IGN, extra: _SLED_EX || undefined }, 0.7); for (const w of wp) out.push(w); p = q; } return out; }
function avoidBoards(a, pts, kc = 1) { return avoidSolids(a, avoidBoards0(a, pts, kc)); }
function avoidBoards0(a, pts, kc = 1) {
  const out = []; let p = a; for (const q of pts) {
    let guard = 0, seg = [p, q]; const chain = [p];
    while (guard++ < 4) { const f = hitsBoard(chain[chain.length - 1], q, 0.26); if (!f) break; const c = cos(f.yaw), s = sin(f.yaw); let best = null, bl = 1e9;
      for (const [lx, lz] of [[1.5 * kc, 1.15 * kc], [-1.5 * kc, 1.15 * kc], [1.5 * kc, -1.15 * kc], [-1.5 * kc, -1.15 * kc]]) { const w = [f.x + lx * c + lz * s, f.z - lx * s + lz * c]; const aa = chain[chain.length - 1]; if (hitsBoard(aa, w, 0.24) || hitsBoard(w, q, 0.24)) continue; const l = hypot(w[0] - aa[0], w[1] - aa[1]) + hypot(q[0] - w[0], q[1] - w[1]); if (l < bl) { bl = l; best = w; } }
      if (!best) break; chain.push(best); }
    for (let i = 1; i < chain.length; i++) out.push(chain[i]); out.push(q); p = q; }
  return out;
}
function lanePts(S, nx) { const pts = []; if (nx.lane > S.lane + 1) for (let l = S.lane + 1; l < nx.lane; l++) pts.push([D.LANE[l][0], D.LANE[l][2]]); return avoidBoards(S.PR, [...pts, nx.PR]).slice(0, -1); }
const kids = buildKids(); const poppy0 = kids.tp, juno0 = kids.tj;
export const kidsMaxSpeed = () => ({ Poppy: poppy0.maxSpeed(), Juno: juno0.maxSpeed() });
const poppyJunoSep = () => 0;

const TRAIL_X = 1.6; const DT = 1 / 30; const NSIM = Math.ceil(T_PARK0 / DT) + 2;
const sledC = new Float64Array(NSIM * 3);
const tmpJ = { x: 0, z: 0, h: 0 };
export const handHitch = (t, out) => { junoRaw(t, tmpJ); const th = tmpJ.h; out[0] = tmpJ.x + (-0.18) * cos(th) + 0.12 * sin(th); out[1] = tmpJ.z - (-0.18) * sin(th) + 0.12 * cos(th); return out; };
const _pj = { x: 0, z: 0, h: 0 };
const DETOUR = [120.9, 136.0];
function junoFollow(t, out) {
  poppy0.at(t, _pj); let i = 0, u = 0; for (const [a, b, k] of LEGS) { if (t >= a) { i = k; u = t >= b ? 1 : smooth(ramp(t, a, b)); if (t < b) break; } else break; }
  const A = STAYS[i], B = STAYS[Math.min(i + 1, STAYS.length - 1)]; const oa = atan2(A.J[0] - A.PR[0], A.J[1] - A.PR[1]), ob = atan2(B.J[0] - B.PR[0], B.J[1] - B.PR[1]); const m = hypot(A.J[0] - A.PR[0], A.J[1] - A.PR[1]);
  const inLeg = LEGS.some(([a, b, k]) => k === i && t >= a && t < b); const aa = inLeg ? oa + angDiff(ob, oa) * u : (t >= LEGS.find((l) => l[2] === i)?.[1] ? ob : oa); const mm = inLeg ? lerp(m, hypot(B.J[0] - B.PR[0], B.J[1] - B.PR[1]), u) : (aa === ob ? hypot(B.J[0] - B.PR[0], B.J[1] - B.PR[1]) : m);
  out.x = _pj.x + sin(aa) * mm; out.z = _pj.z + cos(aa) * mm; return out;
}
const _jt = { x: 0, z: 0, h: 0 };
const junoRaw = (t, out) => {
  juno0.at(t, _jt); const hd = _jt.h; junoFollow(t, out); if (t >= DETOUR[0] && t <= DETOUR[1]) { const J8 = STAYS[7].J; out.x += _jt.x - J8[0]; out.z += _jt.z - J8[1]; } // displacement of her own detour walk on top of the follow (no blending catch-up)
   out.h = hd; return pushOutSigns(out, 0.24, 0.19);
};
(() => {
  // the sled FOLLOWS THE KIDS' OWN TRAIL (which is routed round every solid): its front end is the point 1.045 m of path behind the hitch (Juno's hand), its rear end 2.3 m further back; before the start the trail runs straight back along +z. Walking the trail rather than simulating a rope removes the corner cutting that put the sled through posts and the ring stand.
  const H = [0, 0]; const hx = new Float64Array(NSIM), hz = new Float64Array(NSIM), cl = new Float64Array(NSIM); for (let k = 0; k < NSIM; k++) { handHitch(k * DT, H); hx[k] = H[0]; hz[k] = H[1]; cl[k] = k ? cl[k - 1] + hypot(hx[k] - hx[k - 1], hz[k] - hz[k - 1]) : 0; }
  const legIdx = LEGS.map((l) => Math.round(l[0] / DT)).sort((p, q) => p - q);
  const s0Of = (k) => { let r = 0; for (const i of legIdx) if (i <= k) r = i; return r; };
  // history of the CURRENT leg only (it restarts at every departure); before its start the trail runs straight back opposite to the first 1 s of the walk, so the sled never swings round to the arrival side
  const back = (k, d, o) => { const s0 = s0Of(k); const target = cl[k] - d; if (target < cl[s0]) { const e = Math.min(NSIM - 1, s0 + 30); let ux = hx[e] - hx[s0], uz = hz[e] - hz[s0]; const ul = hypot(ux, uz) || 1; ux /= ul; uz /= ul; if (s0 === 0) { ux = 0; uz = -1; } const m = cl[s0] - target; o[0] = hx[s0] - ux * m; o[1] = hz[s0] - uz * m; return; } let lo = s0, hi = k; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cl[m] <= target) lo = m; else hi = m; } const u = cl[hi] > cl[lo] ? (target - cl[lo]) / (cl[hi] - cl[lo]) : 0; o[0] = lerp(hx[lo], hx[hi], u); o[1] = lerp(hz[lo], hz[hi], u); };
  const F = [0, 0], R = [0, 0]; for (let k = 0; k < NSIM; k++) { back(k, SLED.rope * 0.95 + TRAIL_X, F); back(k, SLED.rope * 0.95 + TRAIL_X + 2 * SLED.half, R); let ex = F[0] - R[0], ez = F[1] - R[1]; const el = hypot(ex, ez) || 1; ex /= el; ez /= el; sledC[k * 3] = (F[0] + R[0]) / 2; sledC[k * 3 + 1] = (F[1] + R[1]) / 2; sledC[k * 3 + 2] = atan2(ex, ez); }
  for (let k = 1; k < NSIM; k++) { let d = sledC[k * 3 + 2] - sledC[(k - 1) * 3 + 2]; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; sledC[k * 3 + 2] = sledC[(k - 1) * 3 + 2] + d; }
})();
/** the sled swings AROUND Juno (polar blend about her, radius >= 0.8) when it goes from the rope position to the parked spot or back, never through her */
const _jw = { x: 0, z: 0, h: 0 }, _pw = { x: 0, z: 0, h: 0 };
const _swDir = {}; const _tmpS = { x: 0, z: 0, psi: 0 }, _tj = { x: 0, z: 0, h: 0 }, _tp2 = { x: 0, z: 0, h: 0 };
/** the blend between the rope position and the parked spot is done RELATIVE to the kids (midpoint of Poppy and Juno): the sled moves with them and swings round the group on a fixed side, never through them */
function swingDir(pw, ph, tob) { const key = pw.d + ph; if (_swDir[key] === undefined) { const tr = ph === "i" ? pw.a + (pw.b - pw.a) * 0.5 : pw.c + (pw.e - pw.c) * 0.5; simAt(tr, _tmpS); junoRaw(tr, _tj); poppyRoot(tr, _tp2); const mx = 0.5 * (_tj.x + _tp2.x), mz = 0.5 * (_tj.z + _tp2.z); const a1 = atan2(_tmpS.x - mx, _tmpS.z - mz), a2 = atan2(tob[0] - mx, tob[1] - mz); _swDir[key] = angDiff(a2, a1) >= 0 ? 1 : -1; } return _swDir[key]; }
function swingAround(out, tob, w, pw, t, S) { if (w <= 0) return; if (w >= 1) { out.x = tob[0]; out.z = tob[1]; return; } const M = _jw; const mS = [0.5 * (S.J[0] + S.PR[0]), 0.5 * (S.J[1] + S.PR[1])]; const dx1 = out.x - M.x, dz1 = out.z - M.z, dx2 = tob[0] - mS[0], dz2 = tob[1] - mS[1]; const r1 = hypot(dx1, dz1), r2 = hypot(dx2, dz2); const a1 = atan2(dx1, dz1); let df = angDiff(atan2(dx2, dz2), a1); const dir = swingDir(pw, t < 0.5 * (pw.b + pw.c) ? "i" : "o", tob); if (dir > 0 && df < 0) df += 2 * PI; if (dir < 0 && df > 0) df -= 2 * PI; if (abs(df) > 2.6) df = df - Math.sign(df) * 2 * PI * 0; const r = max(lerp(r1, r2, w), 0.9), an = a1 + df * w; const cx = lerp(M.x, mS[0], w), cz = lerp(M.z, mS[1], w); out.x = cx + sin(an) * r; out.z = cz + cos(an) * r; }
const simAt = (t, out) => { const f = clamp(t / DT, 0, NSIM - 2); const i = Math.floor(f), k = f - i; out.x = lerp(sledC[i * 3], sledC[i * 3 + 3], k); out.z = lerp(sledC[i * 3 + 1], sledC[i * 3 + 4], k); out.psi = lerp(sledC[i * 3 + 2], sledC[i * 3 + 5], k); return out; };
let _pa = null; const PA = () => _pa || (_pa = simAt(T_PARK0, { x: 0, z: 0, psi: 0 }));
let _pe = null; const PSIE = () => _pe !== null ? _pe : (_pe = (() => { let a = PA().psi, b = SLED_FINAL.psi; while (b - a > PI) b -= 2 * PI; while (b - a < -PI) b += 2 * PI; return b; })());
/** the toboggan is parked beside Juno at each station (PLAN-V2-A F2: Juno + 0.7 S, heading F): blend weight 0..1 (ramps in before the arrival, out after the departure) */
const departOf = (S) => { const l = LEGS.find((q) => q[2] === S.d - 1); return l ? l[0] : S.depart; };
const parkWin = () => { let pe = -1e9; return STAYS.map((S) => { const w = { d: S.d, a: Math.max(S.arrive - (S.d === 5 ? 4.2 : 5.2), pe + 0.1), b: S.arrive - 0.6, c: departOf(S) + 2.0, e: departOf(S) + 6.5 }; pe = w.e; return w; }); };
const PW = parkWin();
const PWY = STAYS.map((S) => ({ d: S.d, a: S.arrive - 6.0, b: S.arrive - 0.8, c: departOf(S) - 0.8, e: departOf(S) + 5.5 })); // Bo's facing turns over a longer window than the sled moves (head rate cap)
const parkW1 = (w, t) => (t > w.a && t < w.e ? smooth(ramp(t, w.a, w.b)) * (1 - smooth(ramp(t, w.c, w.e))) : 0);
export function sledParkW(t) { let k = 1; for (const w of PW) k *= 1 - parkW1(w, t); return 1 - k; }
const simB = { x: 0, z: 0, psi: 0 };
function boYawAtOld(t, base) { for (const pw of PWY) { const w = parkW1(pw, t); if (w > 0) { const S = STAYS[pw.d - 1]; base = lerp(base, atan2(sin(S.tobH), cos(S.tobH)), w); } } return base; }
const _pp = {}; /** the fixed absolute target heading of the parked toboggan at station d (unwrapped near the sim heading at its arrival, so the blend never flips direction) */
const parkPsi = (d) => { if (_pp[d] === undefined) { const S = STAYS[d - 1]; const r = simAt(S.arrive, { x: 0, z: 0, psi: 0 }); _pp[d] = r.psi + angDiff(S.tobH, r.psi); } return _pp[d]; };
/** the sled as a collision-resolved, speed-limited follower of its raw (rope + park blend) path: built once at 0.02 s. It moves toward the raw spot at <= 0.85 m/s (and turns at <= 1 rad/s) and its real outline (5 circles of 0.32 m along the 2.3 m axis) is pushed out of every SOLID (cows excepted) each step, so it never overlaps a post, board, stand or gate and never jumps. */
const ST_DT = 0.02, ST_N = Math.ceil(T_PARK0 / ST_DT) + 2; let _sT = null; const _sg = { x: 0, z: 0, psi: 0 };
function buildSledTable() {
  const T = new Float64Array(ST_N * 3); sledAtRaw(0, _sg); const st = { x: _sg.x, z: _sg.z, psi: _sg.psi };
  for (let k = 0; k < ST_N; k++) {
    const t = k * ST_DT; sledAtRaw(Math.min(t, T_PARK0 - 1e-6), _sg);
    const px0 = st.x, pz0 = st.z;
    if (k > 0) { const dx = _sg.x - st.x, dz = _sg.z - st.z, l = hypot(dx, dz), m = 0.85 * ST_DT; const f = l > m ? m / l : 1; st.x += dx * f; st.z += dz * f; const dp = angDiff(_sg.psi, st.psi), mp = 1.0 * ST_DT; st.psi += clamp(dp, -mp, mp); } else { st.x = _sg.x; st.z = _sg.z; st.psi = _sg.psi; }
    for (let it = 0; it < (k === 0 ? 12 : 1); it++) { let bx = 0, bz = 0, bm = 0; for (const a of [-1.1, -0.55, 0, 0.55, 1.1]) { const px = st.x + sin(st.psi) * a, pz = st.z + cos(st.psi) * a; const r = navResolve(px, pz, 0.42, t, { ignore: ["cow-*"] }); const ddx = r[0] - px, ddz = r[1] - pz, m = hypot(ddx, ddz); if (m > bm) { bm = m; bx = ddx; bz = ddz; } } if (bm < 1e-4) break; st.x += bx; st.z += bz; }
    if (k > 0) { const sx = st.x - px0, sz = st.z - pz0, sl = hypot(sx, sz), cap = 1.0 * ST_DT; if (sl > cap) { st.x = px0 + sx * cap / sl; st.z = pz0 + sz * cap / sl; } }
    T[k * 3] = st.x; T[k * 3 + 1] = st.z; T[k * 3 + 2] = st.psi;
  }
  return T;
}
function sledTableAt(t, out) { if (!_sT) _sT = buildSledTable(); const f = clamp(t / ST_DT, 0, ST_N - 2), i = Math.floor(f), k = f - i; out.x = lerp(_sT[i * 3], _sT[i * 3 + 3], k); out.z = lerp(_sT[i * 3 + 1], _sT[i * 3 + 4], k); out.psi = lerp(_sT[i * 3 + 2], _sT[i * 3 + 5], k); return out; }
function sledAtOld(t, out) { if (t < T_PARK0) return sledTableAt(t, out); return sledAtRaw(t, out); }

function sledAtRaw(t, out) {
  if (t < T_PARK0) { simAt(t, out); junoRaw(t, _jw); poppyRoot(t, _pw); _jw.x = 0.5 * (_jw.x + _pw.x); _jw.z = 0.5 * (_jw.z + _pw.z); const w = sledParkW(t); for (const pw of PW) { const w = parkW1(pw, t); if (w > 0) { const S = STAYS[pw.d - 1]; swingAround(out, S.tob, w, pw, t, S); out.psi = lerp(out.psi, parkPsi(pw.d), w); } } return out; }
  if (t < T_PARK1) { const s = smooth(ramp(t, T_PARK0, T_PARK1)); const pa = PA(); out.x = lerp(pa.x, SLED_FINAL.x, s); out.z = lerp(pa.z, SLED_FINAL.z, s); out.psi = lerp(pa.psi, PSIE(), s); return out; }
  out.x = SLED_FINAL.x; out.z = SLED_FINAL.z; out.psi = PSIE(); return out;
}
const jTmp = { x: 0, z: 0, h: 0 }, sTmp = { x: 0, z: 0, psi: 0 };
function junoRoot(t, out) {
  if (t < T_PARK0) return junoRaw(t, out);
  if (t < T_PARK1) {
    junoRaw(T_PARK0, jTmp); const jx0 = jTmp.x, jz0 = jTmp.z; sledAtOld(min(t, T_PARK1), sTmp); const fx = sTmp.x + sin(sTmp.psi) * SLED.half, fz = sTmp.z + cos(sTmp.psi) * SLED.half;
    const px = fx + sin(sTmp.psi) * 1.05 + 0.5, pz = fz + cos(sTmp.psi) * 1.05; const w = smooth(ramp(t, T_PARK0, T_PARK0 + 2.5)); out.x = lerp(jx0, px, w); out.z = lerp(jz0, pz, w);
    const base = atan2(fx - out.x, fz - out.z); out.h = lerpAng(jTmp.h, lerpAng(base, 0.1, 0.0), w); return out;
  }
  return junoLate.at(t, out);
}
const junoLate = (() => {
  const hEnd = (() => { const o = { x: 0, z: 0, h: 0 }; junoRoot(T_PARK1 - 1e-6, o); return o.h; })(); const tr = new Track(JUNO_PARK[0], JUNO_PARK[1], hEnd); const C = JUNO_CORNER; const faceSled = yawTo(C[0], C[1], SLED_FINAL.x + sin(SLED_FINAL.psi) * 1.0, SLED_FINAL.z + cos(SLED_FINAL.psi) * 1.0);
  tr.stay(238.5, [{ t: T_PARK1, yaw: hEnd }]); tr.walk(238.5, 245.5, [C], faceSled, 0.8, 1.0);
  tr.stay(T_RUN_J - 0.01, [{ t: 245.5, yaw: faceSled }, { t: 249.0, yaw: yawTo(C[0], C[1], NANA_MARK[0], NANA_MARK[1]) }]);
  const hu = yawTo(HUG.Juno[0], HUG.Juno[1], NANA_MARK[0], NANA_MARK[1]);
  tr.walk(T_RUN_J, T_HUG - 0.05, [HUG.Juno], hu, 0.3, 0.8); tr.stay(257.4, [{ t: T_HUG - 0.05, yaw: hu }]);
  tr.walk(257.6, 262.0, [AFTER.Juno], 0.05, 0.8); tr.stay(283.4, [{ t: 262.0, yaw: 0.05 }, { t: 276, yaw: -0.3 }]); tr.walk(283.5, 285.0, [AFTER.Juno], yawTo(AFTER.Juno[0], AFTER.Juno[1], NH[0], NH[1]), 0.5, 0.5); tr.stay(BOARDING.Juno.walk[0] - 0.01, [{ t: 285.0, yaw: yawTo(AFTER.Juno[0], AFTER.Juno[1], NH[0], NH[1]) }]);
  const B = BOARD.Juno.spot; tr.walk(BOARDING.Juno.walk[0], BOARDING.Juno.walk[1], [[B[0] - 0.05, B[1]]], PI / 2 + SLED_FINAL.psi, 0.5, 0.9);
  tr.stay(400, [{ t: BOARDING.Juno.sit[0], yaw: tr.yaw }]); return tr;
})();
const junoPre = (t, out) => pushOutSigns(junoRoot(t, out), 0.24, 0.19);
/** the parked sled is a solid for Juno (she follows Poppy + an offset that can fall on the sled side): outline circles (r 0.3 + her 0.27) while it stays parked, i.e. from the arrival to 2 s after the departure */
const _sCirc = []; const _jq = { x: 0, z: 0, h: 0 };
const sledDispJ = (x, z, t) => { if (!_sCirc.length) STAYS.forEach((S) => _sCirc.push(sledCircles(S))); let ox = 0, oz = 0; for (let i = 0; i < STAYS.length; i++) { const S = STAYS[i]; if (t < S.arrive - 0.5 || t > departOf(S) + 3.0) continue; const k = smooth(ramp(t, S.arrive - 0.5, S.arrive + 0.5)) * (1 - smooth(ramp(t, departOf(S) + 2.0, departOf(S) + 3.0))); if (k <= 0) continue; for (const c of _sCirc[i]) { const dx = x + ox - c.x, dz = z + oz - c.z, d = hypot(dx, dz), R = 0.64; if (d < R && d > 1e-4) { const m = (R - d) * k; ox += dx / d * m; oz += dz / d * m; } } } return [ox, oz]; };
const sledPushJ = (o, t) => { let dx = 0, dz = 0, ws = 0; for (let k = -2; k <= 2; k++) { const tt = t + k * 0.3; let x = o.x, z = o.z; if (k !== 0) { smoothPush(junoPre, junoPre(tt, _jq), 0.26, tt); x = _jq.x; z = _jq.z; } const d = sledDispJ(x, z, tt); const w = 3 - abs(k); dx += d[0] * w; dz += d[1] * w; ws += w; } o.x += dx / ws; o.z += dz / ws; return o; };
const junoRootOld = (t, out) => sledPushJ(smoothPush(junoPre, junoPre(t, out), 0.26, t), t);
const twirlF = (t) => { const a = TWIRL[0], b = TWIRL[1], e = CAST_PLANNER === 'plan5' ? 1.6 : 0.6, v = 1 / (b - a - e); const u = t - a; if (u <= 0) return 0; if (u >= b - a) return 1; if (u < e) return v * u * u / (2 * e); if (u > b - a - e) { const w = b - a - u; return 1 - v * w * w / (2 * e); } return v * (e / 2 + (u - e)); };
export const TWIRL = [152.4, 158.4];
const poppyLate = (() => {
  const tr = new Track(0, 0, 0); tr.segs.length = 0; // placeholder replaced below
  const t2 = new Track(POPPY_PARK[0], POPPY_PARK[1], 0.2);
  t2.stay(T_RUN_P - 0.01, [{ t: 230, yaw: 0.2 }, { t: 249.0, yaw: yawTo(POPPY_PARK[0], POPPY_PARK[1], NANA_MARK[0], NANA_MARK[1]) }]);
  const hs = HUG.Poppy; const hp = yawTo(hs[0], hs[1], NANA_MARK[0], NANA_MARK[1]);
  t2.walk(T_RUN_P, T_HUG - 0.05, [hs], hp, 0.3, 0.8); t2.stay(257.4, [{ t: T_HUG - 0.05, yaw: hp }]);
  t2.walk(257.6, 261.2, [AFTER.Poppy], 0.1, 0.8); t2.stay(283.4, [{ t: 261.2, yaw: 0.1 }, { t: 276, yaw: 0.35 }]); t2.walk(283.5, 285.0, [AFTER.Poppy], yawTo(AFTER.Poppy[0], AFTER.Poppy[1], NH[0], NH[1]), 0.5, 0.5); t2.stay(BOARDING.Poppy.walk[0] - 0.01, [{ t: 285.0, yaw: yawTo(AFTER.Poppy[0], AFTER.Poppy[1], NH[0], NH[1]) }]);
  const B = BOARD.Poppy.spot; t2.walk(BOARDING.Poppy.walk[0], BOARDING.Poppy.walk[1], [[B[0] - 0.05, B[1]]], PI / 2 + SLED_FINAL.psi, 0.5, 0.9); t2.stay(400, [{ t: BOARDING.Poppy.sit[0], yaw: t2.yaw }]);
  return t2;
})();
const pTmp = { x: 0, z: 0, h: 0 };
const poppyRaw = (t, out) => { if (t < 222) return poppy0.at(t, out); if (t < 230) { poppy0.at(221.99, pTmp); const w = smooth(ramp(t, 222, 230)); const a = pTmp; out.x = lerp(a.x, POPPY_PARK[0], w); out.z = lerp(a.z, POPPY_PARK[1], w); out.h = lerpAng(a.h, 0.2, smooth(ramp(t, 222, 226))); return out; } return poppyLate.at(t, out); };
const PRESS = STAYS.map((S) => { const st = D.STATION[S.d]; return [st.sign[0] + 0.35 * st.F[0] + 0.08 * st.S[0], st.sign[2] + 0.35 * st.F[1] + 0.08 * st.S[1]]; }); // where she stands to reach the post button (head 3 cm clear of the board)
const poppyPre = (t, o) => { poppyRaw(t, o); return pushOutSigns(o, 0.25, 0.19); };
const poppyRootOld = (t, o) => { poppyPre(t, o); smoothPush(poppyPre, o, 0.26, t); o.h += 2 * PI * twirlF(t); return o; };

// ------------------------------------------------------------------------------------------------ Bo: seated on the sled (facing the lens), steps off at the summit, holds Nana's hand, re-boards
const BO_SPOT_OFF = BOARD.Bo.spot; // west side of the sled, next to his seat
export const BO_HAND = [NANA_MARK[0] + 0.66, NANA_MARK[1] + 0.12]; // beside Nana's left (east) hand while she faces south
const boTrack = (() => {
  const tr = new Track(BO_SPOT_OFF[0], BO_SPOT_OFF[1], PI / 2 + SLED_FINAL.psi); tr.stay(BO_STEP[1], [{ t: 0, yaw: PI / 2 + SLED_FINAL.psi }]);
  const toN = yawTo(BO_HAND[0], BO_HAND[1], NANA_MARK[0], NANA_MARK[1]);
  tr.walk(BO_STEP[1] + 0.2, 262.0, [[BO_SPOT_OFF[0] - 0.4, BO_SPOT_OFF[1] - 0.7], BO_HAND], toN, 0.8, 1.0);
  tr.stay(283.09, [{ t: 262, yaw: toN }, { t: 270, yaw: toN + 0.35 }, { t: 280, yaw: toN - 0.1 }]); tr.walk(283.1, 285.0, [AFTER.Bo], yawTo(AFTER.Bo[0], AFTER.Bo[1], NH[0], NH[1]), 0.5, 0.5); tr.stay(BOARDING.Bo.walk[0] - 0.01, [{ t: 285.0, yaw: yawTo(AFTER.Bo[0], AFTER.Bo[1], NH[0], NH[1]) }]);
  const B = BOARD.Bo.spot; tr.walk(BOARDING.Bo.walk[0], BOARDING.Bo.walk[1], [[B[0] - 0.05, B[1]]], PI / 2 + SLED_FINAL.psi, 0.5, 0.9); tr.stay(400, [{ t: BOARDING.Bo.sit[0], yaw: tr.yaw }]); return tr;
})();
const boRootOld = (t, o) => { boTrack.at(t, o); return boSeated(t) ? o : solidPush(o, 0.24, t); };
export const boSeated = (t) => t < BO_STEP[0] || t >= BOARDING.Bo.sit[0];

// ------------------------------------------------------------------------------------------------ Nana: nook, door, Day Board, truck, hidden walk, hug from her front, hearts, ride
export const BOARD_SPOT = [-7.45, D.NANA_BOARD_SPOT.p[2]]; // east of the board, face west. D.NANA_BOARD_SPOT is x -7.15: 0.53 m from the hooks, her arm (shoulder to fist) is 0.36 m: she needs x -7.45 (CONFLICT, reported)
export const BSK_SPOT = [-7.33, 10.62]; // one step south: the heart basket (D.HEART_BASKET) is within her reach from here
export const POT_SPOT = [-7.2, 9.65]; // east of the baton pot (D.BATON_POT)
export const BALL_SPOT = [-6.7, 11.2]; // where Biscuit gives the wool ball (D.WOOL_BALL.gives)
export const PIN_T = { 1: 19.2 }; for (let n = 2; n <= 8; n++) PIN_T[n] = D.PARTRIDGE_LINE[n - 1][0] + 1.3; // the instant heart n is pinned (hand on hook n)
export const NANA_EV = { shh: [9.0, 9.8], leaveNook: 11.4, atBoard: 18.2, ballTake: 95.0, batonTake: 101.0, basketTake: 146.2, leaveBoard: 147.0, atTruck: 172.0, climb: [172.0, 174.3], drive: [174.5, 207.0], exit: [207.0, 209.0], crest: 239.6, hugBend: [253.4, 257.4], giveHearts: [285.0, 287.0], batonFrom: 242.0 };
export const NANA_BASKET_TAKEN = 146.2; // the basket leaves the world at this time (the world agent hides it; Nana carries it to the truck)
export const TR_DOOR_W = [D.NANA_TRUCK.stand[0], D.NANA_TRUCK.stand[2]]; // the village agent's values (TwelveData2.NANA_TRUCK): she stands here, side-on, then steps up
const TR_DOOR = TR_DOOR_W; // beside the truck's south (left) side step; D.NANA_TRUCK.doorSpot (-10.6,14.55) is the NORTH side, inside the woodpile (CONFLICT, reported)
export const TR_STEP_W = [D.NANA_TRUCK.step[0], D.NANA_TRUCK.step[2]];
const TR_STEP = TR_STEP_W;
export const TRUCK_SEAT = { u: -0.15, v: 0.1, y: 0.5, stepH: 0.18 };
const trkR = (fr, u, v, out) => { out.x = fr.p[0] + sin(fr.h) * u + cos(fr.h) * v; out.z = fr.p[2] + cos(fr.h) * u - sin(fr.h) * v; return out; };
const _tf = { x: 0, z: 0 };
function nanaTrackA() {
  const tr = new Track(-8.45, 13.0, PI / 2);
  tr.stay(NANA_EV.leaveNook - 0.01, [{ t: 0, yaw: PI / 2 }, { t: NANA_EV.shh[0] - 1.6, yaw: PI / 2 }, { t: NANA_EV.shh[1] + 0.2, yaw: PI / 2 }]);
  tr.walk(NANA_EV.leaveNook, NANA_EV.atBoard, [[-8.15, 11.8], [-7.75, 11.6], [-7.2, 11.6], BOARD_SPOT], -PI / 2, 0.5, 0.9);
  const cycle = (n, hold) => { // step south for a heart, back to the board, pin on PIN_T[n]
    const tp = PIN_T[n]; if (tp - 3.2 < tr.t + 0.05) { tr.stay(tp, [{ t: tr.t, yaw: -PI / 2 }]); return; } tr.stay(tp - 3.2, [{ t: tr.t, yaw: -PI / 2 }]); tr.walk(tp - 3.2 + 0.01, tp - 1.5, [BSK_SPOT], -PI / 2 + 0.55, 0.2, 0.4); tr.stay(tp - 1.0, [{ t: tp - 1.5, yaw: -PI / 2 + 0.55 }]); tr.walk(tp - 0.95, tp + 0.15, [BOARD_SPOT], -PI / 2, 0.2, 0.3);
  };
  for (let n = 1; n <= 6; n++) { cycle(n); tr.stay(PIN_T[n] + 0.6, [{ t: tr.t, yaw: -PI / 2 }, { t: PIN_T[n] + 0.4, yaw: -PI / 2 + 0.2 }]); }
  tr.stay(93.65, [{ t: tr.t, yaw: -PI / 2 + 0.2 }, { t: 90, yaw: -PI / 2 + 0.7 }]); // watches the ball roll, then the pup
  tr.walk(93.7, 96.4, [BALL_SPOT], -PI / 2 + 0.25, 0.4, 0.5); tr.stay(97.1, [{ t: 96.4, yaw: -PI / 2 + 0.25 }]);
  tr.walk(97.2, 100.8, [[-6.8, 10.5], POT_SPOT], -PI / 2, 0.5, 0.6); tr.stay(102.8, [{ t: 100.8, yaw: -PI / 2 }]);
  tr.walk(102.9, 105.0, [BOARD_SPOT], -PI / 2, 0.5, 0.6);
  for (let n = 7; n <= 8; n++) { cycle(n); tr.stay(PIN_T[n] + 0.6, [{ t: tr.t, yaw: -PI / 2 }]); } tr.stay(144.7, [{ t: tr.t, yaw: -PI / 2 }]);
  tr.walk(144.71, NANA_EV.basketTake, [BSK_SPOT], -PI / 2 + 0.55, 0.3, 0.4); tr.stay(NANA_EV.leaveBoard, [{ t: NANA_EV.basketTake, yaw: -PI / 2 + 0.55 }]);
  tr.walk(NANA_EV.leaveBoard, NANA_EV.atTruck, [[-6.4, 11.9], [-6.4, 13.2], [-6.7, 15.2], [-8.6, 17.2], TR_DOOR], PI, 0.8, 1.0);
  return tr;
}
const nanaA = nanaTrackA();
// Day-board / basket geometry the world agent needs: hookPos(n) comes from TwelveData2 (D.hookPos)
export const hookPos = D.hookPos;
// the truck climb (staged: step on the side step, then up to the seat), the ride, the stepping out on the north (left) side at the far end
const climbPos = (u01, a, b) => [lerp(a[0], b[0], u01), lerp(a[1], b[1], u01)];
function exitSpot() { const fr = D.truckAt(D.TRUCK_RUN.t1 + 0.5); trkR(fr, TRUCK_SEAT.u, 1.65, _tf); return [_tf.x, _tf.z]; } // left of the cab, 0.9 m outside the door
export const NANA_EXIT = [D.NANA_TRUCK.exit[0], D.NANA_TRUCK.exit[2]];
const nanaC = (() => { const tr = new Track(NANA_EXIT[0], NANA_EXIT[1], PI); tr.stay(210.0, [{ t: 0, yaw: PI }, { t: 209.5, yaw: PI / 2 + 0.3 }]);
  const sx = NANA_EXIT[0] + 1.9; tr.walk(210.0, 222.0, [[sx, NANA_EXIT[1]], [-2.0, -43.8], [0, -43.0]], 0.0, 0.5, 1.0); // around the front of the truck
  tr.stay(234.9, [{ t: 222, yaw: 0 }, { t: 232, yaw: 0.1 }]);
  tr.walk(234.9, NANA_ARRIVE, [[0, -40.0], NANA_MARK], 0.0, 0.2, 0.6); // 11 m in 18.5 s = 0.6 m/s: hidden behind the ridge until the crest at ~239.6
  tr.stay(282.4, [{ t: NANA_ARRIVE, yaw: 0 }, { t: 262, yaw: 0.25 }, { t: 272, yaw: -0.25 }, { t: 281, yaw: 0.1 }]); tr.walk(282.5, 285.0, [NH], yawTo(NH[0], NH[1], AFTER.Poppy[0], AFTER.Poppy[1]), 0.5, 0.6); tr.stay(BOARDING.Nana.walk[0] - 0.01, [{ t: 285.0, yaw: yawTo(NH[0], NH[1], AFTER.Poppy[0], AFTER.Poppy[1]) }, { t: 286.2, yaw: yawTo(NH[0], NH[1], AFTER.Juno[0], AFTER.Juno[1]) }]);
  const B = BOARD.Nana.spot; tr.walk(BOARDING.Nana.walk[0], BOARDING.Nana.walk[1], [[B[0] - 0.05, B[1]]], PI / 2 + SLED_FINAL.psi, 0.5, 0.9); tr.stay(400, [{ t: BOARDING.Nana.sit[0], yaw: tr.yaw }]); return tr; })();
/** Nana's mode at t: 'walk' | 'climb' | 'seat' (in the truck, cab pose) | 'exit'. y: absolute y of the root for climb/seat/exit, else null */
export function nanaState(t, o = {}) {
  o.mode = 'walk'; o.y = null; o.k = 0;
  if (t < NANA_EV.climb[0]) return o;
  if (t < NANA_EV.climb[1]) { // 0-0.4 step up (foot on the step), 0.4-1 sit
    const T = NANA_EV.climb[1] - NANA_EV.climb[0]; const u = (t - NANA_EV.climb[0]) / T; o.mode = 'climb'; o.k = u; return o;
  }
  if (t < D.TRUCK_RUN.t1) { o.mode = 'seat'; return o; }
  if (t < NANA_EV.exit[1]) { o.mode = 'exit'; o.k = (t - NANA_EV.exit[0]) / (NANA_EV.exit[1] - NANA_EV.exit[0]); return o; }
  return o;
}
const _ns = {};
function nanaRootOld(t, out) {
  if (t < NANA_EV.climb[0]) return solidPush(nanaA.at(t, out), 0.4, t, IGN_NANA);
  const fr = D.truckAt(t);
  if (t < NANA_EV.climb[1]) { const T = NANA_EV.climb[1] - NANA_EV.climb[0]; const u = (t - NANA_EV.climb[0]) / T; const seat = (trkR(D.truckAt(NANA_EV.climb[1]), TRUCK_SEAT.u, TRUCK_SEAT.v, _tf), [_tf.x, _tf.z]);
    const [x, z] = u < 0.4 ? climbPos(smooth(u / 0.4), TR_DOOR, TR_STEP) : climbPos(smooth((u - 0.4) / 0.6), TR_STEP, seat); out.x = x; out.z = z; out.h = lerpAng(PI, D.TRUCK_PARK.h, smooth((u - 0.1) / 0.9)); return out; }
  if (t < NANA_EV.exit[0]) { trkR(fr, TRUCK_SEAT.u, TRUCK_SEAT.v, _tf); out.x = _tf.x; out.z = _tf.z; out.h = fr.h; return out; }
  if (t < NANA_EV.exit[1]) { const u = (t - NANA_EV.exit[0]) / (NANA_EV.exit[1] - NANA_EV.exit[0]); const fr2 = D.truckAt(D.TRUCK_RUN.t1 + 0.5); trkR(fr2, TRUCK_SEAT.u, TRUCK_SEAT.v, _tf); const a = [_tf.x, _tf.z]; trkR(fr2, TRUCK_SEAT.u, 0.75 + 0.35, _tf); const m = [_tf.x, _tf.z]; const [x, z] = u < 0.5 ? climbPos(smooth(u / 0.5), a, m) : climbPos(smooth((u - 0.5) / 0.5), m, NANA_EXIT); out.x = x; out.z = z; out.h = lerpAng(fr2.h, PI, smooth(u)); return out; }
  return solidPush(nanaC.at(t, out), 0.4, t, IGN_NANA);
}
/** y of the root above the ground while climbing, sitting or exiting (null = on the ground) */
const _nry = { x: 0, z: 0, h: 0 };
export function nanaRootY(t) {
  if (t < NANA_EV.climb[0] || t >= NANA_EV.exit[1]) return null;
  const fr = D.truckAt(t); const g = (x, z) => gY(x, z);
  if (t < NANA_EV.climb[1]) { const u = (t - NANA_EV.climb[0]) / (NANA_EV.climb[1] - NANA_EV.climb[0]); return u < 0.4 ? lerp(g(TR_DOOR[0], TR_DOOR[1]), TRUCK_SEAT.stepH, smooth(u / 0.4)) : lerp(TRUCK_SEAT.stepH, TRUCK_SEAT.y - 0.34, smooth((u - 0.4) / 0.6)); }
  if (t < NANA_EV.exit[0]) return fr.p[1] + TRUCK_SEAT.y - 0.34;
  const u = (t - NANA_EV.exit[0]) / (NANA_EV.exit[1] - NANA_EV.exit[0]); nanaRoot(t, _nry); const gx = g(_nry.x, _nry.z); return u < 0.5 ? lerp(fr.p[1] + TRUCK_SEAT.y - 0.34, gx + TRUCK_SEAT.stepH, smooth(u / 0.5)) : lerp(gx + TRUCK_SEAT.stepH, gx, smooth((u - 0.5) / 0.5));
}
export const nanaTrkA = nanaA, nanaTrkB = nanaC;


// ------------------------------------------------------------------------------------------------ PLANNER DISPATCH ('plan5'): kids, sled, Bo and Nana from TwelveCast2Plan.js (built once, lazily, from the constants above)
const BO_WAIT = sledToWorld(SLED_FINAL.x, SLED_FINAL.z, SLED_FINAL.psi, SEAT.Bo + 0.22 * HEIGHT.Bo, SIDE_V - 0.12, [0, 0]); // a hand's breadth further out than his boarding spot (sled outline >= 0.35 m while he waits)
// ------------------------------------------------------------------------------------------------ FACE-LENS windows (cameras see faces, 10 Dec 2026): the kids face the lens of every H / T / P shot in which they stand
// FACELENS rows = [shot no, kind, verse, t0, t1, lens x at t0, lens z at t0, lens x at t1, lens z at t1] (generated: node tools/twelve/cast2-facelens-gen.mjs; regenerate when the cameras change).
// Body: Poppy presses the post with the body at most ~86 deg off the lens (side press, head to the lens); every kid is half way through its turn to the next lens AT the cut (turn rate <= 0.36 rad/s).
// Head: the lens is the gaze baseline; group / lantern / sign looks are cut to 15% inside a window (a glance).
export const FACELENS = [[1,"H",1,0,4.45,2.2,14.2,2.2,14.2],[2,"T",1,4.45,6.86,0.93,13.6,0.93,13.6],[4,"H",2,11.09,14.18,-2.28,14.73,-2.28,14.73],[5,"T",2,14.18,16.3,-1.7,14.9,-1.7,14.9],[12,"H",4,37.65,41.27,4.3,10.88,4.3,10.88],[13,"T",4,41.27,43.26,1.89,13.12,1.89,13.12],[17,"H",5,54.84,57.86,-0.66,6.77,-0.66,6.77],[18,"T",5,57.86,60.59,0.09,5.87,0.09,5.87],[23,"P",5,69.92,73.44,-3.25,12.11,-3.25,12.11],[24,"H",6,73.44,76.64,-6.85,0.66,-6.85,0.66],[25,"T",6,76.64,78.94,-6.2,2,-6.2,2],[31,"P",6,91.66,96.21,-3.25,12.11,-3.25,12.11],[32,"H",7,96.21,99.36,2.86,-3.37,2.86,-3.37],[33,"T",7,99.36,101.88,1.05,-2.95,1.05,-2.95],[40,"P",7,116.13,120.74,-3.25,12.11,-3.25,12.11],[41,"H",8,120.74,123.98,-3.68,-10.32,-3.68,-10.32],[42,"T",8,123.98,126.46,-9.5,-5.5,-9.5,-5.5],[49,"P",8,143.3,147.94,-3.25,12.11,-3.25,12.11],[50,"H",9,147.94,150.64,4.72,-15.22,4.72,-15.22],[51,"T",9,150.64,153.02,0.67,-15.21,0.67,-15.21],[60,"H",10,177.34,180.12,-2.8,-20.6,-2.8,-20.6],[61,"T",10,180.12,182.96,-1.5,-22,-1.5,-22],[72,"H",11,211.52,214.76,4.1,-26.1,4.1,-26.1],[73,"T",11,214.76,216.95,9.4,-26.2,9.4,-26.2],[84,"H",12,249.4,251.96,0.5,-24.5,0.5,-24.5],[85,"T",12,251.96,254.7,-2.5,-26.5,-2.5,-26.5]];
const FL = (globalThis.__NOFL ? [] : FACELENS).map((r) => ({ no: r[0], kind: r[1], v: r[2], t0: r[3], t1: r[4], lx: (r[5] + r[7]) / 2, lz: (r[6] + r[8]) / 2 }));
const wrapA = (a) => atan2(sin(a), cos(a));
export const faceW = (s) => { let w = 0; for (const r of FL) { if (s < r.t0 - 0.8 || s > r.t1 + 0.8) continue; w = max(w, env(s, r.t0, r.t1, 0.6, 0.6)); } return w; };
const flRows = (d) => FL.filter((r) => r.v === d && (r.kind === 'H' || r.kind === 'T' || r.kind === 'HT' || r.kind === 'P')).sort((a, b) => a.t0 - b.t0);
const flPos = (S, who) => (who === 'Poppy' ? S.PR : S.J);
const flYaw = (S, who, r) => { const p = flPos(S, who); return yawTo(p[0], p[1], r.lx, r.lz); };
/** heading to arrive with: toward the first lens (Poppy: the press heading, the post at her side, at most 1.5 rad off the lens) */
/** end of the last H/T window of verse d (the departure turn must not start before it); P windows are not waited for */
export const faceEnd = (d) => { let e = -1; for (const r of flRows(d)) if (r.kind !== 'P') e = max(e, r.t1); return e; };
export function faceArr(S, who) { const rs = flRows(S.d); if (!rs.length) return who === 'Poppy' ? S.yawPost : S.yawStand; const y = flYaw(S, who, rs[0]); if (who !== 'Poppy') return y; const dd = wrapA(S.yawPost - y); return y + Math.max(-1.5, Math.min(1.5, dd)); }
/** the yaw keys of a stay: arrival heading, then a turn to every later lens (half way at the cut), then the base keys that start after the last window */
export function faceKeys(S, who, base) {
  const rs = flRows(S.d); if (!rs.length) return base; const keys = [{ t: base[0].t, yaw: faceArr(S, who) }]; let cur = keys[0].yaw; const spans = [];
  for (let k = 1; k < rs.length; k++) { const y = flYaw(S, who, rs[k]); const dy = abs(wrapA(y - cur)); const dur = max(1.4, dy / 0.34); const t = max(keys.at(-1).t + 0.05, rs[k].t0 - dur / 2); keys.push({ t, yaw: y }); cur = y; spans.push([t, rs[k].t1]); }
  const tEnd = rs.at(-1).t1; for (const b of base.slice(1)) { if (b.t < tEnd + 0.05) continue; if (keys.at(-1).t >= b.t) continue; keys.push(b); }
  return keys;
}
const ctxK = () => ({ faceArr, faceKeys, faceEnd, STAYS, yawTo, lerpAng, GC, COW_NOSE, sledCircles, POPPY_PARK, JUNO_PARK, SLED_FINAL, T_PARK1, T_RUN_P, T_RUN_J, T_HUG, HUG, NANA_MARK, AFTER, BOARDING, NH, BOARD, BO_SPOT_OFF, BO_WAIT, BO_HAND, nanaA, nanaC, LEGS, JUNO_CORNER, EARLY: 1.5, PARK_ARR: 232.0, resolveNana: (x, z, t) => navResolve(x, z, 0.4, t, { ignore: IGN_NANA }),
  routeP: (S, nx) => { _SLED_EX = sledCircles(S); const w = lanePts(S, nx); _SLED_EX = null; return w; }, avoidPts: (a, b) => avoidBoards(a, [b]).slice(0, -1),
  stepBackWay: [[-0.25, -31.1], [0.8, -31.0]], boardVia: { Poppy: [], Juno: [], Bo: [] }, boVia1: [[BO_SPOT_OFF[0] - 0.4, BO_SPOT_OFF[1] - 0.7]], boWalk1: [261.5, 266.5], boWalk2: [282.3, 284.2],
  nanaOverA: () => undefined, nanaOverC: (s) => (Math.abs(s.t0 - 282.5) < 0.01 ? { t0: 283.2 } : undefined) });
let _PLAN = null; export const PLAN = () => _PLAN || (_PLAN = buildCastPlan(ctxK()));
export const poppyRoot = plan5 ? (t, o) => { PLAN().Poppy.at(t, o); o.h += 2 * PI * twirlF(t); return o; } : poppyRootOld;
export const junoRootFn = plan5 ? (t, o) => PLAN().Juno.at(t, o) : junoRootOld;
export const boRoot = plan5 ? (t, o) => PLAN().Bo.at(t, o) : boRootOld;
export function sledAt(t, out) { return plan5 ? PLAN().sled.at(t, out) : sledAtOld(t, out); }
const _byS = { x: 0, z: 0, psi: 0 };
export function boYawAt(t, base) { if (!plan5) return boYawAtOld(t, base); PLAN().sled.at(t, _byS); return _byS.psi + base; }
export function nanaRoot(t, out) { if (plan5) { if (t < NANA_EV.climb[0]) return PLAN().NanaA.at(t, out); if (t >= NANA_EV.exit[1]) return PLAN().NanaC.at(t, out); } return nanaRootOld(t, out); }
// ------------------------------------------------------------------------------------------------ marchers: pipers step off the bus; drummers march at 0.7 m/s from the ridge
export const PIPE_T0 = 206.0, PIPE_T1 = 216.5; export const BUS_DOOR = [14.75, -33.0]; // PLAN-V2-A: bus at E6, door (14.75,-33.0)
export function pipersTracks() {
  const out = [];
  for (let i = 0; i < 11; i++) {
    const m = D.MARKS[11][i]; const t0 = PIPE_T0 + i * 0.5; // staged: one piper per 0.5 s down the steps, then the march
    const tr = new Track(BUS_DOOR[0] - 0.3, BUS_DOOR[1] + 0.2, -PI / 2); tr.stay(t0, [{ t: 0, yaw: -PI / 2 }]); tr.walk(t0, max(t0 + 3.5, PIPE_T1 - (10 - i) * 0.12), [[m.p[0], m.p[2]]], m.h, 0.4, 1.0); tr.stay(400, [{ t: PIPE_T1, yaw: m.h }]);
    out.push(tr);
  }
  return out;
}
export const DRUM_T0 = 237.4;
export function drummersTracks() {
  const out = [];
  for (let i = 0; i < 12; i++) {
    const m = D.MARKS[12][i]; const dz = 0.68 * (254.4 - DRUM_T0); const tr = new Track(m.p[0], m.p[2] - dz, 0); tr.stay(DRUM_T0, [{ t: 0, yaw: 0 }]); tr.walk(DRUM_T0, 254.4, [[m.p[0], m.p[2]]], 0, 0.5, 0.5); tr.stay(400, [{ t: 254.4, yaw: 0 }]);
    out.push(tr);
  }
  return out;
}

// ------------------------------------------------------------------------------------------------ foot plans (v1 planFeet with a chainable start state)
const { ceil } = Math;
export function planFeet2(rootFn, o) {
  const { t0 = 0, t1 = 305, hx, lift, march = false, minStep = 0.03, leadK = 1, yawTol = 0.35, runs = [], P: P0, Ds: Ds0 } = o; let P = P0, Ds = Ds0; const runP = o.runP ?? 0.22, runDs = o.runDs ?? 0.28; let leadT = (2 * P - Ds) / 2 * leadK;
  const setGait = (t) => { const r = runs.some((w) => t >= w[0] && t <= w[1]); P = r ? runP : P0; Ds = r ? runDs : Ds0; leadT = (2 * P - Ds) / 2 * leadK; };
  const r0 = { x: 0, z: 0, h: 0 }, r1 = { x: 0, z: 0, h: 0 }, r2 = { x: 0, z: 0, h: 0 };
  const home = (f, r, out) => { const lx = (f === 0 ? 1 : -1) * hx; out.x = r.x + lx * cos(r.h); out.z = r.z - lx * sin(r.h); return out; };
  rootFn(t0, r0); const foot = [{ x: 0, z: 0, yaw: r0.h }, { x: 0, z: 0, yaw: r0.h }]; const h0 = { x: 0, z: 0 };
  for (const f of [0, 1]) { if (o.init) { foot[f].x = o.init[f].x; foot[f].z = o.init[f].z; foot[f].yaw = o.init[f].yaw; } else { home(f, r0, h0); foot[f].x = h0.x; foot[f].z = h0.z; } }
  const init = [{ ...foot[0] }, { ...foot[1] }]; const steps = [[], []]; const tgt = { x: 0, z: 0 }; let cur = o.firstFoot ?? 0;
  const plan = (f, L) => { rootFn(L, r1); rootFn(L - 0.05, r0); rootFn(L + 0.05, r2); const vx = (r2.x - r0.x) / 0.1, vz = (r2.z - r0.z) / 0.1; home(f, r1, tgt); return { x: tgt.x + vx * leadT, z: tgt.z + vz * leadT, yaw: foot[f].yaw + angDiff(r1.h, foot[f].yaw) }; };
  const need = (f, tg) => max(hypot(tg.x - foot[f].x, tg.z - foot[f].z), abs(angDiff(tg.yaw, foot[f].yaw)) > yawTol ? minStep * 2 : 0);
  const doStep = (f, L, tg) => { steps[f].push(L - Ds, L, foot[f].x, foot[f].z, foot[f].yaw, tg.x, tg.z, tg.yaw); foot[f].x = tg.x; foot[f].z = tg.z; foot[f].yaw = tg.yaw; cur = 1 - f; };
  const tryStep = (L) => { const a = plan(cur, L); if (need(cur, a) > minStep) { doStep(cur, L, a); return true; } const b = plan(1 - cur, L); if (need(1 - cur, b) > minStep) { doStep(1 - cur, L, b); return true; } return false; };
  if (march) { const hb = D.PERIOD / 2; const k0 = ceil((t0 + Ds - D.PHASE) / hb); setGait(t0); for (let L = D.PHASE + k0 * hb; L - Ds <= t1; L += hb) tryStep(L); }
  else { let tGrid = t0; const DT2 = 1 / 60; for (let t = t0; t <= t1; t += DT2) { if (t < tGrid) continue; setGait(t); if (tryStep(t + Ds)) tGrid = t + P; } }
  return { steps: steps.map((s) => Float64Array.from(s)), init, lift, end: [{ ...foot[0] }, { ...foot[1] }] };
}
export const concatPlans = (a, b) => ({ steps: [0, 1].map((f) => Float64Array.from([...a.steps[f], ...b.steps[f]])), init: a.init, lift: a.lift, end: b.end });
export { footAt };
const kidGait = (hxv, H, extra = []) => ({ hx: hxv, P: 0.3, Ds: 0.22, lift: 0.05 * H, runs: [...extra], runP: 0.22, runDs: 0.28 });
export const PLANS = {};
PLANS.Poppy = planFeet2(poppyRoot, { ...kidGait(hx('Poppy') * 1.12, 0.96, [TWIRL]), t0: 0, t1: BOARDING.Poppy.walk[1] + 0.1 });
PLANS.Juno = planFeet2(junoRootFn, { ...kidGait(hx('Juno') * 1.12, 1.08), t0: 0, t1: BOARDING.Juno.walk[1] + 0.1 });
PLANS.Bo = planFeet2(boRoot, { hx: hx('Bo') * 1.12, P: 0.26, Ds: 0.2, lift: 0.04 * 0.78, t0: BO_STEP[1], t1: BOARDING.Bo.walk[1] + 0.1 });
{ const Hn = 1.22, hxN = hx('Nana') * 1.12; const base = { hx: hxN, P: 0.4, Ds: 0.3, lift: 0.045 * Hn };
  const p1 = planFeet2(nanaRoot, { ...base, t0: 0, t1: NANA_EV.climb[0] - 0.05 });
  const hr0 = { x: 0, z: 0, h: 0 }; nanaRoot(209.0, hr0); const hm = (f) => ({ x: hr0.x + (f === 0 ? 1 : -1) * hxN * cos(hr0.h), z: hr0.z - (f === 0 ? 1 : -1) * hxN * sin(hr0.h), yaw: hr0.h });
  const p2 = planFeet2(nanaRoot, { ...base, t0: 209.0, t1: 241.9, init: [hm(0), hm(1)] });
  const p3 = planFeet2(nanaRoot, { ...base, P: D.PERIOD / 2, Ds: 0.25, march: true, t0: 242, t1: 255.5, init: p2.end, firstFoot: 0 });
  const p4 = planFeet2(nanaRoot, { ...base, P: 0.34, Ds: 0.24, t0: 283.1, t1: BOARDING.Nana.walk[1] + 0.1, init: p3.end });
  PLANS.Nana = concatPlans(concatPlans(concatPlans(p1, p2), p3), p4); PLANS.NanaA = p1; PLANS.NanaExit = hm; }
export const pipersT = pipersTracks(), drummersT = drummersTracks();
export const PLANS_P = pipersT.map((tr, i) => planFeet2((t, o) => tr.at(t, o), { hx: 0.085 * PIPER_SPEC(i).H * 1.1, P: D.PERIOD / 2, Ds: 0.25, lift: 0.04 * PIPER_SPEC(i).H, march: true, t0: 205.0, t1: 222 }));
export const PLANS_D = drummersT.map((tr, i) => planFeet2((t, o) => tr.at(t, o), { hx: 0.085 * DRUMMER_SPEC(i).H * 1.1, P: D.PERIOD / 2, Ds: 0.25, lift: 0.04 * DRUMMER_SPEC(i).H, march: true, t0: 237, t1: 257 }));
export const maxSpeeds = () => ({ ...kidsMaxSpeed(), Bo: boTrack.maxSpeed(), NanaA: nanaA.maxSpeed(), NanaC: nanaC.maxSpeed(), drummer0: drummersT[0].maxSpeed(), piper0: pipersT[0].maxSpeed() });
export const TRACKS = { Poppy: poppy0, Juno: juno0, Bo: boTrack, NanaA: nanaA, NanaC: nanaC };
export const _junoFollow = (t, o) => junoFollow(t, o);
