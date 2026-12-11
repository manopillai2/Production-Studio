// Episode 51 "The Twelve Days of Christmas": THE SHARED CONTRACT of the Twelve stage. Pure data and pure functions (no three.js import),
// so the engine modules AND the Node direction/check scripts read the same marks, times and paths.
// Axes: x east, y up, z south (toward the default camera). Heading angle h: facing direction = (sin h, 0, cos h); h = 0 faces south (+z).
// Plan: projects/ep51-twelve-days/PLAN.md (pass A wins), PLAN-B-PERFORMANCE.md, PLAN-C-CAMERA-LIGHT.md. Every animation is a pure function of song time t.
const { PI, sin, cos, atan2, hypot, min, max, abs } = Math;
export const D2R = PI / 180;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const smooth = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));

// ---------------------------------------------------------------- beat grid (beats.json: period 0.6037, phase 0.2214, ~99.4 bpm)
export const PERIOD = 0.6037; export const PHASE = 0.2214;
export const beat = (k) => PHASE + PERIOD * k;
export const beatIndex = (t) => (t - PHASE) / PERIOD;
export const nearestBeat = (t) => beat(Math.round(beatIndex(t)));
export const DURATION = 304.8;

// ---------------------------------------------------------------- ground
/** pads: flat areas blended into the slope over 1.5 m. rect centre (cx,cz), half sizes (hx,hz), height y */
export const PADS = [
  { name: 'ringstand', cx: 0.4, cz: 1.6, hx: 2.6, hz: 1.4, y: 0.22 },
  { name: 'cows', cx: -9.5, cz: -15.8, hx: 7.0, hz: 1.4, y: 3.55 },
  { name: 'barn', cx: -9.5, cz: -20.0, hx: 5.2, hz: 3.0, y: 4.3 },
  { name: 'pond', cx: 7.0, cz: -8.8, hx: 3.8, hz: 2.6, y: 1.95 },
];
export const POND = { cx: 7.0, cz: -8.8, rx: 3.8, rz: 2.4, water: 1.93, floor: 1.55, rimY: 1.95 };
export function baseY(x, z) {
  const t = clamp((6 - z) / 36); let y = 5.4 * smooth(t);
  if (z < -40) y = 5.4 - 0.3 * (-40 - z);
  const ax = abs(x); if (ax > 18) y += 0.02 * (ax - 18) * (ax - 18);
  return y;
}
export function groundY(x, z) {
  let y = baseY(x, z);
  for (const p of PADS) {
    const dx = max(0, abs(x - p.cx) - p.hx); const dz = max(0, abs(z - p.cz) - p.hz); const d = hypot(dx, dz);
    const w = 1 - smooth(d / 1.5); if (w > 0) y = lerp(y, p.y, w);
  }
  // the pond basin: a smooth dip under the water plane
  const q = hypot((x - POND.cx) / POND.rx, (z - POND.cz) / POND.rz); if (q < 1.15) y = lerp(y, POND.floor, 1 - smooth((q - 0.8) / 0.35));
  return y;
}
export const G3 = (x, z, up = 0) => [x, groundY(x, z) + up, z];

// ---------------------------------------------------------------- the song (times in song seconds)
export const ORD = [2.24, 12.0, 24.2, 38.8, 55.8, 74.3, 96.9, 121.4, 148.6, 178.0, 212.1, 254.4]; // the sung ordinal word (day n = ORD[n-1]); sign n lights here; day 6 assumed, day 12 = the first drum hit
/** first gift line of each day: where the new gift is sung [start, end] (day 1 = the partridge line, day 12 = the drummers' header 249.4-254.76) */
export const GIFT = [[6.8, 10.7], [16.36, 18.94], [28.5, 31.62], [43.32, 46.1], [60.68, 63.28], [79.0, 82.52], [101.94, 104.24], [126.52, 128.86], [153.08, 156.02], [183.02, 185.34], [216.84, 219.96], [249.4, 254.76]];
/** the partridge line of verse v (index v-1): "and a partridge in a pear tree" */
export const PARTRIDGE_LINE = [[6.8, 10.7], [19.02, 22.1], [33.62, 37.1], [50.56, 54.4], [69.98, 73.0], [91.72, 95.8], [116.08, 120.3], [143.28, 147.5], [172.72, 176.9], [204.6, 211.1], [241.52, 248.9], [280.54, 287.6]];
export const VERSE_START = [1.4, 11.2, 22.6, 37.6, 54.9, 73.5, 96.3, 120.8, 148.0, 177.4, 211.6, 249.4];
export const OUTRO = 287.6; export const END_CARD = 301.4;
/** count in frame of group n = n (day). The group has appeared from this time on (and stays): first time it may be visible on screen */
export const APPEAR = { 1: 4.4, 2: 13.4, 3: 23.2, 4: 40.5, 5: 52.0, 6: 74.6, 7: 96.3, 8: 119.5, 9: 148.0, 10: 177.4, 11: 211.6, 12: 243.0 };

// ---------------------------------------------------------------- places
export const PLACES = {
  cottage: [-10.5, 0, 11.0], door: [-7.75, 0, 11.6], pearTree: [-3.2, 0, 9.6], dovecote: [0.4, 0, 8.2], henCoop: [7.0, 0, 11.4], birdTable: [5.6, 0, 6.6],
  ringStand: [0.4, 0.22, 1.6], nests: [-7.0, 0.95, -3.6], pond: [7.0, 1.95, -8.8], barn: [-9.5, 4.3, -20.0], deck: [7.5, 4.56, -21.0], field: [-8.5, 5.3, -27.8],
  bandShell: [9.5, 5.4, -35.5], starArch: [0, 5.4, -38.0], gate: [3.8, 0, 4.0], snowman: [-4.5, 0, 15.5], fence: { cx: 0.5, cz: 10, rx: 8.5, rz: 6.5 },
  toboggan11: [2.6, 5.4, -30.6], stop: [3.0, 0, 12.0], snowPile: [3.0, 0, 13.2], biscuitHome: [-7.0, 0, 13.0],
};
export const SIGNS = [ // n, icon, colour, position (the sign board faces the lane; the button is 0.62 m up the post)
  { n: 1, icon: 'pear', color: '#9bd13c', p: [-1.6, 0, 11.2] }, { n: 2, icon: 'heart', color: '#ff7fa8', p: [1.4, 0, 10.6] }, { n: 3, icon: 'coop', color: '#e0353a', p: [4.0, 0, 13.2] },
  { n: 4, icon: 'cloud', color: '#5aa7e8', p: [4.4, 0, 7.0] }, { n: 5, icon: 'ring', color: '#e8b923', p: [2.0, 0.15, 2.5] }, { n: 6, icon: 'egg', color: '#f5e6c0', p: [-4.4, 0.8, -2.6] },
  { n: 7, icon: 'drop', color: '#3cc3dc', p: [3.3, 1.6, -6.8] }, { n: 8, icon: 'churn', color: '#8fb4ee', p: [-2.6, 3.2, -14.6] }, { n: 9, icon: 'bell', color: '#b48ae6', p: [3.9, 4.3, -19.6] },
  { n: 10, icon: 'crown', color: '#f0cf6a', p: [-3.0, 5.1, -25.6] }, { n: 11, icon: 'note', color: '#2fb5a6', p: [5.6, 5.4, -31.0] }, { n: 12, icon: 'drum', color: '#e0353a', p: [-5.6, 5.4, -32.8] },
];
/** children's marks (formation centre) */
export const K = { 0: [0, 0, 12.4], 3: [3.0, 0, 12.0], 4: [3.8, 0, 7.6], 5: [2.4, 0.11, 2.9], 6: [-3.6, 0.62, -1.4], 7: [2.4, 1.48, -6.2], 8: [-1.8, 2.88, -13.2], 9: [3.4, 4.0, -18.4], 10: [-2.6, 5.06, -24.6], 11: [3.6, 5.4, -30.0] };
export const LANE = [K[0], K[3], K[4], PLACES.gate, K[5], K[6], K[7], K[8], K[9], K[10], K[11]]; // polyline of the lane (y from groundY)
export const kidsMark = (day) => K[day <= 2 ? 0 : min(day, 11)];

// ---------------------------------------------------------------- gift group marks (x, y, z, heading)
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const yawToward = (x, z, tx, tz) => atan2(tx - x, tz - z);
export const MARKS = {
  1: [{ p: [-2.4, 1.65, 10.4], h: 45 * D2R }],
  2: [{ p: [-0.05, 1.47, 8.45], h: 0 }, { p: [0.45, 1.47, 8.45], h: 0 }],
  3: [{ p: [5.0, 0, 10.6], h: -90 * D2R }, { p: [5.3, 0, 11.4], h: -90 * D2R }, { p: [5.6, 0, 12.2], h: -90 * D2R }],
  4: [[5.11, 0.80, 6.46], [5.37, 0.80, 6.66], [5.62, 0.80, 6.85], [5.88, 0.80, 7.04]].map((p) => ({ p, h: -45 * D2R })),
  5: row(5, (i) => ({ p: [0.4 + (i - 2) * 0.48, 0.22 + 0.35 + 0.19, 1.6], h: 0 })), // ring centres in the stand's slots (x west to east)
  6: row(6, (i) => ({ p: [-8.9 + i * 0.75, 0.95 + 0.06, -3.6], h: 20 * D2R })), // goose standing on its nest ring; geese waddle in from 1.2 m west
  7: row(7, (i) => ({ p: [4.4 + i * 0.85, POND.water, -8.0 - 0.3 * (1 - abs(i - 3) / 3)], h: 0 })),
  8: row(8, (i) => ({ cow: [-15.1 + i * 1.6, 3.55, -15.8], stool: [-15.1 + i * 1.6 + 0.66, 3.55, -15.7], pail: [-15.1 + i * 1.6 + 0.5, 3.55, -15.5], h: 0, maidH: 160 * D2R })),
  9: row(9, (i) => ({ p: G3(4.3 + 0.8 * i, -21.0 - 0.7 * (1 - abs(i - 4) / 4)), h: 0 })),
  10: [...row(5, (i) => ({ p: G3(-13 + 2 * i, -26.6), h: 0 })), ...row(5, (i) => ({ p: G3(-12 + 2 * i, -28.6), h: 0 }))],
  11: [[6.40, -34.37], [6.76, -33.65], [7.29, -33.05], [7.95, -32.59], [8.70, -32.30], [9.50, -32.20], [10.30, -32.30], [11.05, -32.59], [11.71, -33.05], [12.24, -33.65], [12.60, -34.37]].map(([x, z]) => ({ p: G3(x, z), h: yawToward(x, z, 9.5, -26) })),
  12: row(12, (i) => ({ p: G3(-4.4 + 0.8 * i, -34.0 + 0.5 * abs(i - 5.5) / 5.5), h: 0 })),
};
export const NANA_MARK = { p: [0, 5.4, -32.0], h: 180 * D2R }; // she waits facing the drummers' side then turns; agents decide the exact pose
/** entrances: from where, when they start, when they are settled. E = unit entrance vector (the group is shifted +5 m along E at the start and walks toward its marks). */
export const ENTER = {
  1: { kind: 'fly', from: [-22, 9, 6], t0: 4.4, land: 7.5 },
  2: { kind: 'fly', from: [14, 9, -4], t0: 13.4, land: [16.4, 17.0] },
  3: { kind: 'run', E: [0.2, 0, 1], dist: 5, t0: 23.2, settle: 28.2 },
  4: { kind: 'fly', from: [16, 9, -2], t0: 40.5, land: [43.4, 44.0, 44.6, 45.2] },
  5: { kind: 'roll', from: [8.5, 0, 1.6], t0: 52.0, click: [60.7, 61.3, 61.9, 62.5, 63.1] }, // rolls along z 1.6 from the east, hidden beyond the frame until the true-love shot
  6: { kind: 'fly+waddle', from: [-28, 11, -10], t0: 74.6, land: [77.4, 78.0], settle: 78.6 },
  7: { kind: 'swim', from: [[12, POND.water, -9.4], [18, POND.water, -9.6]], t0: 96.3, settle: 101.7 },
  8: { kind: 'walk', E: [0, 0, 1], dist: 5, t0: 119.5, settle: 126.1 },
  9: { kind: 'skip', E: [0, 0, -1], dist: 5, t0: 148.0, settle: 153.0 },
  10: { kind: 'leap', E: [-0.6, 0, -0.8], dist: 5, t0: 177.4, settle: 182.4 },
  11: { kind: 'march', E: [0.98, 0, 0.2], dist: 5, t0: 211.6, settle: 216.6 },
  12: { kind: 'march', from: [0, 3.4, -45], t0: 243.0, crest: 249.4, settle: 254.4 }, // behind the crest (z -40 and north falls away): invisible until it crests
};

// ---------------------------------------------------------------- the children's journey (formation centre)
const seg = (a, b) => hypot(b[0] - a[0], b[2] - a[2]);
export const LANE_LEN = [0]; for (let i = 1; i < LANE.length; i++) LANE_LEN.push(LANE_LEN[i - 1] + seg(LANE[i - 1], LANE[i]));
const laneIdx = { 0: 0, 3: 1, 4: 2, 5: 4, 6: 5, 7: 6, 8: 7, 9: 8, 10: 9, 11: 10 };
export const KIDS_SPEED = 0.7;
/** timeline of stays: {k mark day, arrive, depart}; arrive 0.4 s before the next ordinal word; depart = arrive - distance/0.7 (but not before the gift line ends) */
export const KSTAY = (() => {
  const marks = [0, 3, 4, 5, 6, 7, 8, 9, 10, 11]; const out = [];
  for (let i = 0; i < marks.length; i++) {
    const k = marks[i]; const arrive = i === 0 ? 0 : out[i - 1].nextArrive;
    let nextArrive = null; let depart = 1e9;
    if (i < marks.length - 1) {
      const nk = marks[i + 1]; nextArrive = ORD[nk - 1] - 0.4; const dist = LANE_LEN[laneIdx[nk]] - LANE_LEN[laneIdx[k]];
      const lineEnd = GIFT[(k === 0 ? 2 : k) - 1][1]; depart = max(lineEnd + 0.1, nextArrive - dist / KIDS_SPEED);
    }
    out.push({ k, arrive, depart, nextArrive });
  }
  return out;
})();
const at3 = (s) => { // point on the lane polyline at arc length s
  let i = 1; while (i < LANE.length - 1 && LANE_LEN[i] < s) i++; const u = clamp((s - LANE_LEN[i - 1]) / (LANE_LEN[i] - LANE_LEN[i - 1]));
  const a = LANE[i - 1]; const b = LANE[i]; const x = lerp(a[0], b[0], u); const z = lerp(a[2], b[2], u);
  return { p: [x, groundY(x, z), z], h: atan2(b[0] - a[0], b[2] - a[2]) };
};
/** the formation centre of the three children on the lane: { p, h (travelling heading, up the hill is toward -z), walking (0..1), stay (index) } */
export function kidsAt(t) {
  for (let i = 0; i < KSTAY.length; i++) {
    const S = KSTAY[i];
    if (t < S.depart || i === KSTAY.length - 1) { const m = at3(LANE_LEN[laneIdx[S.k]]); return { p: [...K[S.k].slice(0, 1), groundY(K[S.k][0], K[S.k][2]), K[S.k][2]], h: i === 0 ? 180 * D2R : m.h, walking: 0, stay: i, k: S.k }; }
    if (t < S.nextArrive) {
      const nk = KSTAY[i + 1].k; const u = smooth(ramp(t, S.depart, S.nextArrive)); // eased start and stop (toboggan pulled up a slope)
      const s = lerp(LANE_LEN[laneIdx[S.k]], LANE_LEN[laneIdx[nk]], u); const m = at3(max(0.001, s));
      return { p: m.p, h: m.h, walking: 1, stay: i, k: S.k, to: nk };
    }
  }
}
// ---------------------------------------------------------------- the ride down (outro): the toboggan with all four aboard
export const RIDE_T0 = 291.0; export const RIDE_T1 = 299.6; // push-off to the soft stop (everyone present reacts at the stop)
export const RIDE = [[2.6, -30.6], [1.5, -24], [0.5, -16], [0.0, -8.5], [0.5, -2.0], [3.4, 0.5], [3.8, 4.0], [2.8, 8.0], [3.0, 12.0]].map(([x, z]) => [x, groundY(x, z), z]);
const RIDE_LEN = [0]; for (let i = 1; i < RIDE.length; i++) RIDE_LEN.push(RIDE_LEN[i - 1] + seg(RIDE[i - 1], RIDE[i]));
export const RIDE_TOTAL = RIDE_LEN.at(-1);
export function rideAt(t) {
  const u = clamp((t - RIDE_T0) / (RIDE_T1 - RIDE_T0));
  // trapezoid speed: gentle push-off (18%), glide, soft stop (22%) so the peak stays low for toddlers
  const A = 0.18, Dd = 0.22, V = 1 / (1 - (A + Dd) / 2);
  const f = u < A ? V * u * u / (2 * A) : u < 1 - Dd ? V * (A / 2 + (u - A)) : 1 - V * (1 - u) * (1 - u) / (2 * Dd);
  const s = f * RIDE_TOTAL; let i = 1; while (i < RIDE.length - 1 && RIDE_LEN[i] < s) i++;
  const k = clamp((s - RIDE_LEN[i - 1]) / (RIDE_LEN[i] - RIDE_LEN[i - 1])); const a = RIDE[i - 1]; const b = RIDE[i];
  const x = lerp(a[0], b[0], k); const z = lerp(a[2], b[2], k);
  return { p: [x, groundY(x, z), z], h: atan2(b[0] - a[0], b[2] - a[2]), speed: 0, u };
}
export const SIGN_LIT = (n, t) => t >= ORD[n - 1]; // sign n is lit from its ordinal word on

/** screen-left to right order of a group seen from the south (default): by x */
export const byX = (arr) => [...arr.keys()].sort((a, b) => (arr[a].p?.[0] ?? arr[a].cow[0]) - (arr[b].p?.[0] ?? arr[b].cow[0]));
