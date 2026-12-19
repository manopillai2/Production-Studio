// Episode 60 "Ringa Ringa Little Roses": the choreography as plain data and pure functions of song time (no rig, no THREE needed, so
// projects/ep60-.../check.mjs can read the same tables the stage plays). Opt-in: shots with setting.rose60. Coordinates: metres, y up,
// +x east, +z south (camera side); heading degrees 0 = faces +z, 90 = +x. Ring centre C = (-0.60, -0.70).
// Source: PLAN.md (marks, wins), PLAN-B-performance.md (T1-T22, singer map), PLAN-C-camera-light.md (R1-R9). Marks that were moved by
// the performance pass (<= 0.3 m, measured on the path solver in check.mjs) are marked "perf".
const { PI, sin, cos, atan2, hypot, max, min, abs, floor } = Math;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
export const D2R = PI / 180;

export const NAMES = ['nico', 'pip', 'teo', 'ama', 'granny', 'bea'];
export const KIDS = ['nico', 'pip', 'teo', 'ama'];
export const ADULTS = ['granny', 'bea'];
export const END = 129.96;
export const BEAT = 0.4876; export const BEAT0 = 0.266; // timing.json beat_phase_s (measured on 7-24 s onsets)
export const C = [-0.6, -0.7];
export const hdg = (a, b) => atan2(b[0] - a[0], b[1] - a[1]) / D2R; // heading (deg) from floor point a to b
export const wrapD = (d) => ((((d + 180) % 360) + 360) % 360) - 180;

// ------------------------------------------------------------------ places
export const GATE = [-5.42, 0.95];
export const BENCH = { top: 0.18, h: 75, granny: [-3.216, -1.329], bea: [-3.474, -0.368], pepper: [-3.38, -0.91], front: 0.45 }; // seat points (hips), PLAN.md; front = how far in front of the seat the sitter stands before sliding back
export const P2 = [-2.45, 0.55]; // Pip's handover mark (PLAN.md; Nico waits 0.52 m from it)
export const MARKS = {
  // V1 open arc, radius 0.85 about C
  arc1: { teo: [-1.20, -1.30, 25], pip: [-0.60, -1.55, 0], ama: [0.0, -1.30, -25] },
  // V2-V4 arc of four (0.65 m spacing; perf: Teo-Nico 0.58 m so Teo's 0.245 m arm reaches within 0.88 of itself)
  arc4: { teo: [-1.33, -1.07, 35], nico: [-0.93, -1.49, 12], pip: [-0.27, -1.49, -12], ama: [0.19, -1.03, -35] },
  teoGap: [-1.80, -1.35], // Teo steps west while the two walk in (33.0-35.2), steps back to reach in (38.6-40.2)
  vee: { teo: [-0.85, -2.30], nico: [-0.25, -2.60], pip: [0.30, -2.55], ama: [0.85, -2.25] }, // break-2 V at B3 (0, -3.70)
  b3: [0.0, -3.70],
  ringClosed: (() => { const r = 0.42 * Math.SQRT1_2; return { teo: [C[0] - r, C[1] + r], nico: [C[0] - r, C[1] - r], pip: [C[0] + r, C[1] - r], ama: [C[0] + r, C[1] + r] }; })(), // perf: r 0.42 (PLAN.md 0.46)
  biscuit: [-1.85, 1.30], biscuit2: [-2.45, -1.75], bea0: [-2.55, -0.02], nico0: [-2.95, 0.32], nico1: [-2.84, 0.89], bea1: [-3.20, 0.40], amaPull: [-0.88, -0.95], // SET marks: D1 (Biscuit after the 3.6 m trot), D2 (Granny's feet), N1 Nico, B1 Bea
};
for (const n of Object.keys(MARKS.ringClosed)) MARKS.ringClosed[n].push(Math.round(hdg(MARKS.ringClosed[n], C)));
// the opening ring of three (the first 18 s): Pip on the far side facing the lens, Teo and Ama on the near side, r 0.40 about C
MARKS.ring3 = (() => { const r = 0.40; const at = (deg) => [C[0] + r * Math.sin(deg * D2R), C[1] + r * Math.cos(deg * D2R)]; const o = { pip: at(180), teo: at(-60), ama: at(60) }; for (const n of Object.keys(o)) o[n].push(Math.round(hdg(o[n], C))); return o; })();
export const ring3Heading = (n) => MARKS.ring3[n][2];
export const ringHeading = (n) => MARKS.ringClosed[n][2];
const mk = (m, n) => [m[n][0], m[n][1]];
export const BUTTERFLY_HOME = { bf1: [-0.15, 0.74, -3.12], bf7: [0.25, 0.73, -3.15], bf3: [-1.85, 1.06, -2.60], bf4: [1.75, 1.01, -2.65], bf5: [2.95, 0.91, -1.15], bf6: [3.05, 1.11, 1.05], bf2: [-2.70, 0.96, 1.75] };

// ------------------------------------------------------------------ routes (walks [from, to, ...points]; faces [time, degrees, seconds])
const toward = (from, to) => Math.round(hdg(from, to));
export function routes() {
  const M = MARKS; const stand = (n, d) => { const s = BENCH[n]; const a = BENCH.h * D2R; return [s[0] + sin(a) * d, s[1] + cos(a) * d]; };
  const beaStand = stand('bea', BENCH.front);
  const vee = (n) => M.vee[n]; const a4 = (n) => mk(M.arc4, n); const cl = (n) => mk(M.ringClosed, n);
  const R = {};
  R.bea = { start: [-4.95, 0.60], walks: [[0.2, 6.2, [-4.15, 0.72], M.bea0], [26.4, 28.2, M.bea1], [34.2, 36.0, beaStand]], faces: [[0, 105], [6.2, 115, 0.6], [36.1, BENCH.h, 0.7]] };
  R.nico = { start: [-5.30, 0.95], walks: [[0.2, 6.2, [-4.1, 0.85], M.nico0], [24.0, 25.6, M.nico1], [33.5, 39.0, a4('nico')], [39.05, 40.25, cl('nico')], [47.5, 48.4, a4('nico')], [57.0, 62.4, vee('nico')], [67.0, 69.8, a4('nico')], [118.0, 120.0, cl('nico')]],
    faces: [[0, 100], [6.4, 115, 0.8], [25.7, toward(M.nico1, P2), 0.6], [39.1, 12, 0.8], [40.4, ringHeading('nico'), 0.5], [47.6, 12, 0.8], [53.0, 180, 1.9], [62.5, toward(vee('nico'), M.b3), 0.7], [69.9, 12, 0.8], [120.1, ringHeading('nico'), 0.6]] };
  R.pip = { start: mk(M.ring3, 'pip'), walks: [[25.0, 31.8, [-0.05, -0.8], [-0.6, -0.05], [-1.4, -0.05], P2], [33.5, 39.0, a4('pip')], [39.05, 40.25, cl('pip')], [47.5, 48.4, a4('pip')], [57.5, 62.9, vee('pip')], [67.0, 69.8, a4('pip')], [115.0, 115.6, [-0.45, -1.49]], [117.0, 117.6, a4('pip')], [118.0, 120.0, cl('pip')]],
    faces: [[0, ring3Heading('pip')], [23.9, toward(mk(M.ring3, 'pip'), M.nico1), 0.9], [31.9, toward(P2, M.nico1), 0.6], [39.1, -12, 0.8], [40.4, ringHeading('pip'), 0.5], [47.6, -12, 0.8], [63.0, toward(vee('pip'), M.b3), 0.7], [69.9, -12, 0.8], [120.1, ringHeading('pip'), 0.6]] };
  R.teo = { start: mk(M.ring3, 'teo'), walks: [[33.0, 35.2, M.teoGap], [38.6, 40.2, cl('teo')], [47.5, 48.4, a4('teo')], [58.5, 63.2, vee('teo')], [66.4, 69.8, a4('teo')], [118.0, 120.0, cl('teo')]],
    faces: [[0, ring3Heading('teo')], [26.0, -90, 0.9], [35.3, 60, 0.8], [40.4, ringHeading('teo'), 0.5], [47.6, 35, 0.8], [63.3, toward(vee('teo'), M.b3), 0.8], [69.9, 35, 0.8], [120.1, ringHeading('teo'), 0.6]] };
  R.ama = { start: mk(M.ring3, 'ama'), walks: [[23.4, 25.6, M.amaPull], [35.6, 38.4, a4('ama')], [38.45, 40.25, cl('ama')], [47.5, 48.4, a4('ama')], [58.0, 63.2, vee('ama')], [67.0, 69.8, a4('ama')], [118.0, 120.0, cl('ama')]],
    faces: [[0, ring3Heading('ama')], [25.7, -90, 0.8], [40.4, ringHeading('ama'), 0.5], [47.6, -35, 0.8], [63.3, toward(vee('ama'), M.b3), 0.8], [69.9, -35, 0.8], [120.1, ringHeading('ama'), 0.6]] };
  R.granny = { start: BENCH.granny, walks: [], faces: [[0, BENCH.h]] };
  R.pup = { start: [-5.6, 1.5], walks: [[0.5, 5.5, [-3.6, 1.2], M.biscuit], [111.0, 115.0, M.biscuit2]], faces: [[0, 80], [111.0, -20, 0.6], [115.1, 90, 0.6]] };
  R.kitten = { start: BENCH.pepper, walks: [], faces: [[0, BENCH.h]] };
  return R;
}
// faces of people on a mark that look at something are keyed here; Bea and Granny sit facing the ring

// ------------------------------------------------------------------ ring motion (ring of four turns about C, hands joined)
const sm = (x) => ease(x);
/** degrees clockwise seen from above: V2 turn 0 -> 60 (40.44-43.52, 20.3 deg/s = 0.30 m/s), back on tiptoe (43.52-47.4, rate halves at 45.56); outro quarter turn 120-124 */
/** the opening ring of three: two full turns clockwise between 0.3 and 18.3 s, 1.5 s ease in and out (43.6 deg/s cruise) */
const OPEN = [0.3, 18.3]; const OPEN_EASE = 1.5; const OPEN_V = 720 / (OPEN[1] - OPEN[0] - OPEN_EASE);
function openTheta(t) { const u = t - OPEN[0]; if (u <= 0) return 0; const L = OPEN[1] - OPEN[0]; if (u >= L) return 720; const e = OPEN_EASE; if (u < e) return OPEN_V * u * u / (2 * e); if (u > L - e) { const w = L - u; return 720 - OPEN_V * w * w / (2 * e); } return OPEN_V * (e / 2 + (u - e)); }
export function ringTheta(t, n) {
  if (n === 'teo' || n === 'pip' || n === 'ama') { const o = openTheta(t); if (t < 40) return o; }
  const raw = (u) => {
    if (u < 40.44) return 0;
    if (u < 46.9) return 360 * (u - 40.44) / 6.46; // one full turn of the closed ring ("Ringa ringa round we go")
    if (u < 120) return 360; // 360 = the same places
    if (u < 124) return 360 + 90 * (u - 120) / 4;
    return 450;
  };
  let s = 0; for (let i = -2; i <= 2; i++) s += raw(t + i * 0.12); return s / 5; // a 0.5 s smoothing, no corners
}
/** the cadence of the side steps (seconds per full left-right cycle): tiptoe one step per beat, half time after "nice" */
export const RING_STEPS = [[0.3, 18.3, 0.6 * BEAT, ['teo', 'pip', 'ama']], [40.44, 47.0, 0.6 * BEAT], [47.0, 47.4, 4 * BEAT], [120.0, 124.0, 4 * BEAT]];
export const ringSeg = (t, n) => RING_STEPS.find(([a, b, , who]) => t > a - 0.05 && t < b + 0.35 && (!who || !n || who.includes(n)));
export const inRingMotion = (t, n) => !!ringSeg(t, n);
/** a base mark moved round C by the ring angle: {dx, dz, dh} to add to the base point and heading (deg) */
export function ringShift(n, t, base) {
  if (!KIDS.includes(n)) return { dx: 0, dz: 0, dh: 0 };
  const th = ringTheta(t, n); if (abs(th) < 1e-4) return { dx: 0, dz: 0, dh: 0 };
  const a = th * D2R; const x = base.x - C[0], z = base.z - C[1];
  return { dx: x * cos(a) - z * sin(a) - x, dz: x * sin(a) + z * cos(a) - z, dh: -th };
}
/** 360 deg stepped spin: <= 150 deg/s (declared dance exception); Ama 52.9, Pip 53.6, Teo 54.3 (staggered so at most two children face away at once, PLAN-B gate) */
export const SPIN = { ama: 52.9, pip: 53.6, teo: 54.3 }; export const SPIN_LEN = 2.7;
export const spinDeg = (n, t) => { const a = SPIN[n]; if (a === undefined || t < a) return 0; const k = clamp((t - a) / SPIN_LEN); return 360 * (0.75 * k + 0.25 * ease(k)) * -1; }; // clockwise from above: heading falls
export const spinning = (n, t) => SPIN[n] !== undefined && t > SPIN[n] - 0.1 && t < SPIN[n] + SPIN_LEN + 0.3;

// ------------------------------------------------------------------ seats (bench for the adults, grass for the children)
// [from, to, seat top (m), seconds down, seconds up]: seatK = ramp(t, from, from + down) * (1 - ramp(t, to, to + up))
export const SEAT = {
  granny: [[-1, 999, 0.125, 0.01, 1]],
  bea: [[36.0, 999, 0.125, 1.3, 1]],
  teo: [[21.10, 25.8, 0, 0.55, 1.3], [104.12, 116.8, 0, 1.18, 1.3]],
  pip: [[104.12, 113.9, 0, 1.18, 1.3]],
  ama: [[104.12, 114.2, 0, 1.18, 1.3]],
  nico: [[104.12, 115.4, 0, 1.18, 1.4]],
};
export const seatAt = (n, t) => { let k = 0, top = 0; for (const [a, b, h, d, u] of SEAT[n] || []) { const w = ramp(t, a, a + d) * (1 - ramp(t, b, b + u)); if (w > k) { k = w; top = h; } } return { k, top }; };
export const seated = (n, t) => seatAt(n, t).k > 0.02;
/** the fixed hip point of a bench sitter and where Bea stands before she slides back (3 cm / 1.3 s staged sit, Santa's seat code of ep 57) */
export const benchStand = (n) => { const s = BENCH[n]; const a = BENCH.h * D2R; return [s[0] + sin(a) * BENCH.front, s[1] + cos(a) * BENCH.front]; };

// ------------------------------------------------------------------ crouches (hips down, metres) and bows/lean (radians): [from, hold until, amount, ease]
export const CROUCH = {
  pip: [[20.32, 22.0, 0.22, 0.7], [48.9, 51.4, 0.25, 0.7]],
  ama: [[20.32, 22.0, 0.26, 0.7], [48.9, 51.4, 0.29, 0.7]],
  teo: [[48.9, 51.4, 0.2, 0.7]], // his 21.10 plop is a seat (SEAT)
  nico: [[20.32, 22.0, 0.15, 0.8], [48.9, 51.4, 0.25, 0.7]],
  bea: [[6.6, 23.6, 0.08, 0.8], [31.2, 33.6, 0.12, 0.7]], // bends toward the shy boy (hand on his back) and at the invitation
};
// Nico squats on V1 "down" too (small, shy); granny/bea seated never crouch
export const BOW = {
  pip: [[48.9, 51.4, 0.55, 0.7]], ama: [[48.9, 51.4, 0.55, 0.7]], teo: [[48.9, 51.4, 0.5, 0.7]], nico: [[48.9, 51.4, 0.55, 0.7]],
  granny: [[35.2, 36.4, 0.1, 0.4]], bea: [[6.6, 23.6, 0.12, 0.8], [31.2, 33.6, 0.1, 0.7]],
};
/** looking up (rad of total head+chest pitch): children under the butterfly ring, the sky, the crane (R4: 55-60 deg 120-127.5) */
export const LOOKUP = {
  all: [[70.68, 74.8, 0.25, 0.6], [73.5, 79.0, 0.35, 0.6], [86.4, 87.4, 0.1, 0.3], [88.0, 89.5, 0.3, 0.6], [120.0, 127.6, 1.0, 1.2], [128.0, 129.96, 0.4, 0.8]],
  nico: [[62.0, 65.0, 0.1, 0.5], [65.4, 69.6, 0.15, 0.5]],
};
export const lookUp = (n, t) => [...LOOKUP.all, ...(LOOKUP[n] || [])].reduce((m, [a, b, k, e]) => max(m, k * ramp(t, a, a + e) * (1 - ramp(t, b, b + e))), 0);
/** jumps (hip rise in metres, feet follow) and hops */
export const JUMPS = (() => { const J = { nico: [], pip: [], teo: [], ama: [] }; for (const n of Object.keys(J)) J[n].push([11.12, 0.06], [18.3, 0.04], [19.1, 0.04], [86.54, 0.12], [99.9, 0.04], [100.7, 0.04], [124.3, 0.09]); return J; })(); // joyful hops: "roses", the end of the ring, "we", the finale (all four together) // [the word 'we', peak height m of the lowest foot: all four together]
export const JOY = [[11.12, 0.015], [20.0, 0.0], [105.6, 0.0]];
/** laughs (seconds, per person delay is added by the stage) */
export const LAUGH = [[21.3, 'teo'], [22.6, 'nico'], [22.9, 'pip'], [23.1, 'ama'], [47.9, 'pip'], [48.2, 'ama'], [98.5, 'nico'], [100.3, 'nico'], [110.6, 'pip'], [110.9, 'teo'], [111.4, 'nico'], [111.7, 'ama'], [112.4, 'teo'], [113.3, 'pip'], [110.9, 'granny'], [111.5, 'bea']];
export const LAUGH_SPANS = { nico: [[22.6, 23.8], [98.3, 100.6], [110.8, 114.0]], teo: [[21.1, 22.6], [110.6, 114.0]], pip: [[110.4, 113.4]], ama: [[110.8, 113.8]], granny: [[110.6, 113.0]], bea: [[110.9, 113.4]] }; // [from, to]: 1 s eased

// ------------------------------------------------------------------ joins: pairs of hands, from the ring chain and the walks
// [from, to, a, b, kind, rise]: kind 'one' (one hand each, the side facing the partner), 'two' (both hands); rise = metres the shared point is raised at the end
export const JOINS = [
  ['teo', 'pip', 0.3, 16.3, 'one', 0.08], ['pip', 'ama', 0.3, 16.3, 'one', 0.08], ['ama', 'teo', 0.3, 16.3, 'one', 0.08], // the opening ring of three
  // (Bea and Nico no longer hold hands through the gate: the release put her hand through her own torso)
  ['pip', 'nico', 33.4, 39.0, 'one', 0], // 33.3-33.5 the hands meet: the walk back
  ['teo', 'nico', 40.3, 47.5, 'one', 0.12], ['pip', 'nico', 40.3, 47.5, 'one', 0.12], ['ama', 'pip', 40.3, 47.5, 'one', 0.12], ['ama', 'teo', 40.3, 47.5, 'one', 0.12], // closed ring // V2 arc: Teo-Nico, Nico-Pip, Pip-Ama (hands join on "-a" 40.44)
  ['teo', 'nico', 70.2, 74.8, 'one', 0], ['nico', 'pip', 70.2, 74.8, 'one', 0], ['pip', 'ama', 70.2, 74.8, 'one', 0],
  ['nico', 'teo', 80.46, 82.9, 'one', 0], ['pip', 'ama', 80.46, 82.9, 'one', 0], // side-by-side kids face the lens: only the inner hands can meet (two hands would cross a body)
  ['teo', 'nico', 83.0, 86.0, 'one', 0.2], ['nico', 'pip', 83.0, 86.0, 'one', 0.2], ['pip', 'ama', 83.0, 86.0, 'one', 0.2],
  ['teo', 'nico', 90.0, 94.2, 'one', 0], ['nico', 'pip', 90.0, 94.2, 'one', 0], ['pip', 'ama', 90.0, 94.2, 'one', 0],
  ['ama', 'teo', 115.0, 118.0, 'none', 0], // (placeholders: pulls below)
  ['pip', 'nico', 115.3, 117.0, 'one', 0], ['nico', 'teo', 116.6, 118.2, 'one', 0],
  ['teo', 'nico', 120.5, 124.0, 'one', 0], ['nico', 'pip', 120.5, 124.0, 'one', 0], ['pip', 'ama', 120.5, 124.0, 'one', 0], ['ama', 'teo', 120.5, 124.0, 'one', 0], // closed ring
].filter((j) => j[4] !== 'none');
/** weight of a join at t: 0.5 s ramp in and out (the break-3 rejoin is a 0.5 s ramp, B 2) */
export const joinWeight = (j, t) => ramp(t, j[2], j[2] + 0.5) * (1 - ramp(t, j[3] - 0.45, j[3]));

// ------------------------------------------------------------------ singers (PLAN-B 2.3) and the listed closed windows
export const CLOSED = [[12.14, 12.76], [13.98, 14.56], [16.02, 16.32], [17.94, 18.32], [19.76, 20.32], [21.76, 22.24], [41.02, 41.30], [97.28, 97.74], [103.28, 104.12]];
/** [from, to] windows in which this person's mouth may move (heard words only); verse lines come from the data */
export function singWindows(lines) {
  const out = Object.fromEntries(NAMES.map((n) => [n, []]));
  lines.forEach((l, i) => {
    const a = l.start - 0.05, b = l.end + 0.1;
    for (const n of KIDS) {
      if (i < 4 && n === 'nico') continue; // V1: Nico listens, mouth closed (his laugh is a held smile)
      if (i === 4 && n === 'nico') { out[n].push([40.44 - 0.05, b]); continue; } // V2 line 1: silent until "-a" 40.44
      if (i === 7 && n === 'nico') { out[n].push([a, 54.3]); continue; } // his mouth closes ~54.3 as he sees the petal
      out[n].push([a, b]);
    }
  });
  return out;
}
export const mouthShut = (t) => CLOSED.some(([a, b]) => t > a && t < b);

// ------------------------------------------------------------------ reaction delay and gesture size per person (PLAN-B bible)
export const DELAY = {
  nico: (t) => (t < 24 ? 0.6 : t < 55.5 ? 0.6 - 0.2 * ramp(t, 24, 40) : t < 90 ? 0.4 - 0.2 * ramp(t, 55.5, 70) : 0.2 - 0.05 * ramp(t, 87, 91)), // 0.60 -> 0.40 -> 0.20 -> 0.15
  pip: () => 0.2, teo: (t) => (t < 24 ? 0.15 : 0.15 - 0.05 * ((floor(t) % 3) === 0 ? 1 : 0)), ama: (t) => (t < 55 ? 0.3 : 0.25), granny: () => 0.25, bea: () => 0.35,
};
/** Teo is sometimes 0.1 EARLY (comedy): on V1 "go" 21.10 and V4 "go" 105.30 his hands/knees are 0.1 ahead */
export const TEO_EARLY = [[21.0, 21.5], [105.2, 105.7], [86.4, 86.7]];
export const AMP = { nico: (t) => (t < 24 ? 0.5 : t < 55.5 ? 0.7 : 1), pip: () => 1, teo: () => 1, ama: () => 1, granny: () => 1, bea: () => 1 };
export const STYLE = {
  pip: { bounce: 1, sway: 1, late: 0, swing: 0.34, lag: 0, arms: 'swing' }, teo: { bounce: 1.35, sway: 0.7, late: 0.04, swing: 0.4, lag: 0.16, arms: 'flap' },
  ama: { bounce: 0.8, sway: 1.2, late: 0.05, swing: 0.3, lag: 0.07, arms: 'skirt' }, nico: { bounce: 0.75, sway: 0.7, late: 0.08, swing: 0.26, lag: 0.2, arms: 'clap' },
  granny: { bounce: 0.6, sway: 1.1, late: 0.05, swing: 0.22, lag: 0.09, arms: 'clap' }, bea: { bounce: 0.65, sway: 0.9, late: 0.06, swing: 0.26, lag: 0.12, arms: 'swing' },
};
/** dance windows [from, to, strength]: the trio's sway on V1, sways in the intro; ring sway is the joined-hand chain (RING_SWAY) */
export const DANCE = [[0.5, 7.0, 0.25], [7.66, 10.3, 0.5], [24.0, 25.0, 0.2], [55.0, 57.0, 0.25], [71.0, 78.5, 0.25], [87.4, 90.2, 0.3]];
/** the joined sway: one per 0.976 s (2 beats), 8% of height, whole ring in phase */
export const RING_SWAY = [[7.3, 10.3], [40.44, 47.4], [70.2, 74.8], [83.0, 87.4], [90.0, 94.2], [120.0, 124.0]];
// resting hand habits per person; they change every ~7-10 s (PLAN-B gate)
export const HABITS = { pip: ['hips', 'pocket', 'loose', 'clasp'], teo: ['strap', 'loose', 'hips', 'tummy'], ama: ['loose', 'ribbon', 'clasp', 'loose'], nico: ['bea', 'glasses', 'loose', 'clasp'], granny: ['knee', 'stroke', 'knee', 'lap'], bea: ['knee', 'hips', 'knee', 'clasp'] };

// ------------------------------------------------------------------ hand tracks, built from the word times
/** word start times by line index i and word index k, from the data lines */
export function wordTimes(lines) { const w = (i, k) => lines[i].words[k].start; const e = (i, k) => lines[i].words[k].end; return { w, e }; }
const who = (list, ...f) => list; // readability
/** one entry: {a, b, k: kind, w: 'L' | 'R' | 'B', p: params}. a = start of the window (peak ~0.25 s after it), b = end */
export function buildHands(lines) {
  const { w, e } = wordTimes(lines);
  const H = Object.fromEntries(NAMES.map((n) => [n, []]));
  const add = (n, a, b, k, hand = 'B', p = {}) => H[n].push({ a, b, k, w: hand, p });
  const adds = (list, a, b, k, hand, p) => list.forEach((n) => add(n, a, b, k, hand, p));
  const trio = ['pip', 'teo', 'ama'];
  // ---------------------------------------------------------------- V1 and V4: the same rhyme
  for (const v of [0, 12]) {
    const second = v === 12;
    const kids = second ? KIDS : trio; // V1 Nico copies shyly (half size, 0.6 s late: AMP and DELAY), V4 everyone
    const roses = w(v, 5), little = w(v, 4), flowers = w(v + 1, 1), noses = w(v + 1, 3);
    const claps = [w(v + 2, 0), w(v + 2, 2), w(v + 2, 3), w(v + 2, 5)]; const down = w(v + 3, 0), go = w(v + 3, 2), me = w(v + 3, 3), you = w(v + 3, 5);
    const free = second ? 94.2 : 10.3; // the hands let go of the ring before "roses"
    adds(KIDS.filter((n) => second || n !== 'nico' || true), free, little + 0.2, 'cup', 'B');
    adds(kids, roses - 0.25, roses + 0.95, 'roses', 'B');
    adds(kids, flowers - 0.25, flowers + 0.85, 'flower', 'B');
    for (const n of kids) if (!(second && n === 'nico')) add(n, noses - 0.3, noses + 0.9, 'boop', 'R'); else add(n, noses - 0.3, noses + 0.9, 'down', 'B'); // Nico's hands stay down for the butterfly (V4 98.18)
    if (!second) add('nico', noses - 0.3, noses + 0.9, 'boop', 'R');
    adds(kids, claps[0] - 0.55, claps[3] + 0.5, 'clap', 'B', { times: claps, big: [0, 0, 1, 1] });
    if (!second) {
      adds(['pip', 'ama'], me - 0.3, me + 0.6, 'me', 'R'); add('teo', me - 0.3, me + 0.6, 'me', 'R');
      add('pip', you - 0.25, you + 1.3, 'point', 'R', { at: 'nico' }); add('ama', you - 0.25, you + 1.3, 'point', 'R', { at: 'teo' }); add('teo', you - 0.25, you + 1.3, 'point', 'R', { at: 'pip' });
      add('nico', you - 0.1, you + 1.2, 'down', 'B');
      add('teo', 21.1 + 0.2, 21.5 + 0.9, 'joyUp', 'B'); // arms up ("whee") on the plop
    } else {
      add('teo', go + 0.3, go + 1.4, 'joyUp', 'B'); // "I did it" arms up, 105.6
      adds(KIDS, me - 0.3, me + 2.4, 'me', 'R');
      adds(KIDS, you - 0.3, you + 0.7, 'point', 'R', { at: 'cam' });
    }
  }
  // ---------------------------------------------------------------- V2 (hands joined; free hands do the actions)
  add('nico', 53.0, 55.0, 'down', 'B');
  for (const n of ['pip', 'teo', 'ama']) {
    add(n, 47.53 - 0.2, 48.4 + 0.2, 'tummy', 'B'); // giggle: tummy giggle (mouth stays visible)
    add(n, 48.27 - 0.1, 49.0 + 0.1, 'wiggle', 'B'); // wiggle: arms out low, swinging
    add(n, 49.0 - 0.2, 51.4, 'ground', 'B'); // touch the ground: palms flat
    add(n, (SPIN[n] ?? 52.9) - 0.2, (SPIN[n] ?? 52.9) + SPIN_LEN, 'spinArms', 'B');
  }
  add('nico', 47.53 - 0.2, 48.4 + 0.2, 'tummy', 'B'); add('nico', 48.27 - 0.1, 49.0 + 0.1, 'wiggle', 'B'); add('nico', 49.0 - 0.2, 51.4, 'ground', 'B');
  add('nico', 53.0, 55.2, 'down', 'B');
  // break 2: Nico points at 55.5 (reacts first), the discovery, wonder, return
  add('nico', 55.3, 58.0, 'point', 'R', { at: '@b3' }); add('nico', 62.0, 64.6, 'wow', 'B');
  adds(['pip', 'teo', 'ama'], 62.2, 65.0, 'wow', 'B');
  add('ama', 64.9, 66.5, 'crouchShow', 'R', { at: 'teo' }); // Ama crouches to show Teo (PLAN-B break 2)
  for (const [n, t] of [['pip', 65.0], ['teo', 66.0], ['ama', 66.6]]) add(n, t, t + 1.2, 'point', 'R', { at: '@bf' });
  // ---------------------------------------------------------------- V3
  const rain = w(9, 1); // "colours" 76.14
  KIDS.forEach((n, i) => { add(n, 75.0, 75.5, 'down', 'B'); add(n, rain - 0.25 + i * 0.1, rain + 1.1, 'rainbow', 'B', { side: i % 2 ? 1 : -1 }); });
  const skies = w(9, 4); adds(KIDS, skies - 0.25, skies + 0.9, 'skies', 'B');
  add('nico', 79.12 - 0.25, 80.46 + 0.1, 'offer', 'L', { to: 'teo' }); // "Hold": his open hand to Teo, eyes locked to 80.6
  add('teo', 79.6, 80.46 + 0.1, 'offer', 'R', { to: 'nico' });
  add('pip', 79.4, 80.5, 'offer', 'L', { to: 'ama' }); add('ama', 79.4, 80.5, 'offer', 'R', { to: 'pip' });
  // break 3: Teo's small wave at 88.3
  add('teo', 88.0, 89.4, 'wave', 'R', { small: 1 });
  // ---------------------------------------------------------------- the outro
  adds(KIDS, 124.3, 127.7, 'wave', 'R', { big: 1 });
  adds(KIDS, 124.3, 127.7, 'wave', 'L', { big: 0.6 });
  // ---------------------------------------------------------------- seated adults (Granny delay 0.25, Bea 0.35)
  const verse = (a, b) => { const out = []; for (let t = Math.ceil((a - BEAT0) / (2 * BEAT)) * 2 * BEAT + BEAT0; t < b; t += 2 * BEAT) out.push(t); return out; };
  for (const [a, b] of [[7.66, 23.8], [39.32, 55.4], [70.68, 87.2]]) add('granny', a - 0.4, b, 'kneeTap', 'R', { times: verse(a, b), by: 2 });
  for (const [a, b] of [[90.66, 110.2]]) { add('granny', a - 0.4, b, 'clapSeat', 'B', { times: verse(a, b).filter((_, i) => i % 2 === 1), size: 0.8 }); add('bea', a - 0.4, b, 'clapSeat', 'B', { times: verse(a, b).filter((_, i) => i % 2 === 0), size: 0.8 }); }
  add('granny', 35.2, 36.6, 'benchPat', 'L', { times: [35.5, 36.0] }); // pats the bench twice for Bea
  add('granny', 65.4, 67.2, 'point', 'R', { at: '@bf' }); // Granny points at the butterflies
  add('bea', 80.4, 82.2, 'heart', 'R'); // hand to heart at 80.81
  add('granny', 124.3, 127.7, 'wave', 'R', { big: 0.8 }); add('bea', 124.3, 127.7, 'wave', 'R', { big: 1 });
  // Bea's hand on Nico's back (6.2-23.8), Nico's hand on Bea's leg (6.2-23.8) are contacts (Rose60.contacts)
  return H;
}

// ------------------------------------------------------------------ gaze: [from t, target]. name = that head, 'cam', [x,y,z] = point, '@b3' bush, '@bf' butterfly cloud, 'bf1'..'bf7', 'pup', 'kitten', 'above' (the ring centre above), 'sky'
const BUSH = [0.0, 0.55, -3.7]; const SKYP = [-0.6, 3.4, -2.5];
export const GAZE = {
  nico: [[0, 'kitten'], [0.2, 'bea'], [6.4, 'pip'], [8, 'pip'], [10.4, 'teo'], [12.8, 'pip'], [16.3, 'ama'], [20.4, 'teo'], [22.5, 'pip'], [23.1, 'cam'], [24.8, 'pip'], [30.0, 'bea'], [32.0, 'bea'], [32.6, 'pip'], [33.8, 'pip'], [36, 'teo'], [39.3, 'teo'], [41.0, 'pip'], [43.0, 'teo'], [46, 'cam'], [47.5, 'pip'], [50.9, 'cam'], [52.9, 'pip'], [53.8, '@b3'], [54.4, '@b3'], [57.0, '@bfNico'], [62.5, 'bf1'], [65.0, 'bf5'], [66.5, 'bf2'], [70.5, 'above'], [73.62, 'above'], [75.4, 'sky'], [78.6, 'teo'], [80.6, 'teo'], [82.9, 'pip'], [86.0, 'pip'], [88.0, 'bf1'], [90.5, 'bf1'], [94.5, 'teo'], [97.8, 'bf1'], [98.18, 'nose'], [101.3, 'bf1'], [103.0, 'pip'], [106.4, 'cam'], [109.2, 'cam'], [110.4, 'pip'], [112.0, 'teo'], [114.0, 'pip'], [117.0, 'teo'], [119.5, 'above'], [124.0, 'above'], [127.6, 'cam'], [129.0, 'cam']],
  pip: [[0, 'cam'], [1.0, 'teo'], [6.2, 'nico'], [7.0, 'ama'], [10.4, 'teo'], [12.8, 'ama'], [16.3, 'cam'], [20.4, 'teo'], [22.2, 'cam'], [23.14, 'nico'], [24.4, 'nico'], [31.8, 'nico'], [33.0, 'bea'], [33.8, 'nico'], [36, 'nico'], [39.3, 'teo'], [41.5, 'cam'], [44.5, 'ama'], [48.0, 'ama'], [51.0, 'teo'], [53.0, 'cam'], [54.4, 'nico'], [57.0, 'nico'], [60, '@b3'], [62.5, 'bf1'], [65.0, 'granny'], [66.0, 'bf7'], [67.5, 'bf2'], [70.5, 'above'], [75.4, 'sky'], [78.6, 'ama'], [82.9, 'cam'], [86.0, 'cam'], [88.0, 'bf1'], [91.0, 'nico'], [94.5, 'ama'], [98.0, 'nico'], [101.3, 'bf1'], [103.0, 'ama'], [106.4, 'cam'], [109.2, 'cam'], [110.4, 'nico'], [113.0, 'ama'], [115.0, 'nico'], [118.0, 'ama'], [119.5, 'above'], [124.0, 'above'], [127.6, 'cam']],
  teo: [[0, 'cam'], [2.0, 'pip'], [7.0, 'ama'], [10.4, 'pip'], [16.3, 'cam'], [20.4, 'ama'], [21.6, 'cam'], [23.1, 'pip'], [24.4, 'cam'], [25.8, 'ama'], [27.5, 'pip'], [31.0, 'nico'], [34.0, 'nico'], [39.3, 'nico'], [41.5, 'pip'], [44.5, 'cam'], [48.0, 'cam'], [51.0, 'pip'], [53.4, 'cam'], [54.4, 'nico'], [57.0, 'nico'], [60, '@b3'], [62.5, 'bf1'], [64.9, 'ama'], [66.5, 'bf3'], [70.5, 'above'], [75.4, 'sky'], [78.6, 'nico'], [82.9, 'cam'], [86.0, 'pip'], [88.0, 'bf1'], [91.0, 'pip'], [94.5, 'cam'], [98.0, 'nico'], [101.3, 'bf1'], [103.0, 'cam'], [106.4, 'cam'], [109.2, 'cam'], [110.4, 'pip'], [113.0, 'ama'], [116.0, 'nico'], [118.5, 'ama'], [119.5, 'above'], [124.0, 'above'], [127.6, 'cam']],
  ama: [[0, 'teo'], [3.0, 'pip'], [7.0, 'teo'], [12.8, 'teo'], [16.3, 'teo'], [20.4, 'teo'], [21.6, 'teo'], [23.1, 'teo'], [25.6, 'teo'], [28.0, 'pip'], [30.0, 'teo'], [33.8, 'nico'], [36, 'teo'], [39.3, 'nico'], [41.5, 'cam'], [44.5, 'teo'], [48.0, 'pip'], [51.0, 'cam'], [53.0, 'teo'], [54.4, 'nico'], [57.0, 'nico'], [60, '@b3'], [62.5, 'bf1'], [64.9, 'teo'], [66.5, 'bf4'], [70.5, 'above'], [75.4, 'sky'], [78.6, 'pip'], [82.9, 'cam'], [86.0, 'pip'], [88.0, 'bf1'], [91.0, 'pip'], [94.5, 'cam'], [98.0, 'nico'], [101.3, 'bf1'], [103.0, 'cam'], [106.4, 'cam'], [109.2, 'cam'], [110.4, 'teo'], [113.0, 'pip'], [116.0, 'teo'], [118.5, 'pip'], [119.5, 'above'], [124.0, 'above'], [127.6, 'cam']],
  granny: [[0, 'pip'], [2.0, 'kitten'], [4.0, 'nico'], [7.0, 'pip'], [12.0, 'teo'], [16.3, 'cam'], [21.0, 'teo'], [24.4, 'teo'], [28.0, 'pip'], [31.8, 'nico'], [34.6, 'bea'], [36.4, 'bea'], [39.3, 'nico'], [44.5, 'pip'], [50.0, 'teo'], [54.0, '@b3'], [56.0, 'nico'], [62.5, 'bf1'], [65.0, 'kitten'], [65.7, 'bf7'], [68.0, 'nico'], [71.0, 'above'], [75.4, 'sky'], [79.5, 'nico'], [83.0, 'pip'], [88.0, 'bf1'], [91.0, 'nico'], [97.8, 'bf1'], [98.18, 'nico'], [102.0, 'teo'], [106.0, 'pip'], [109.5, 'cam'], [111.0, 'pup'], [113.0, 'pip'], [115.0, 'nico'], [118.0, 'pip'], [120.0, 'above'], [124.0, 'above'], [127.6, 'cam']],
  bea: [[0, 'nico'], [6.4, 'pip'], [8, 'nico'], [16, 'pip'], [22.5, 'nico'], [24.4, 'nico'], [31.4, 'nico'], [32.0, 'pip'], [33.4, 'nico'], [35.0, 'nico'], [38.0, 'granny'], [39.3, 'nico'], [46.0, 'pip'], [53.0, 'nico'], [56.0, 'nico'], [62.5, 'bf1'], [66.0, 'nico'], [71.0, 'above'], [75.4, 'sky'], [79.0, 'nico'], [80.6, 'nico'], [83.0, 'teo'], [88.0, 'bf1'], [91.0, 'nico'], [97.8, 'bf1'], [98.18, 'nico'], [102.0, 'nico'], [106.0, 'pip'], [109.5, 'cam'], [111.0, 'nico'], [115.0, 'nico'], [118.0, 'pip'], [120.0, 'above'], [124.0, 'above'], [127.6, 'cam']],
};
for (const k of Object.keys(GAZE)) GAZE[k].sort((a, b) => a[0] - b[0]);
export const GAZE_POINTS = { '@b3': BUSH, sky: SKYP };

// ------------------------------------------------------------------ butterfly path used for gaze and pointing when the set has no position to give (PLAN.md Act 3/4, BUILD-CONTRACT)
/** approximate world position of a hero butterfly at t (the Set's own path wins when its API gives one) */
export function butterflyApprox(id, t, nicoEye = [-0.93, 0.95, -1.49]) {
  const home = BUTTERFLY_HOME[id] || BUTTERFLY_HOME.bf1; const N = nicoEye;
  const ring = (k) => { const a = 2 * PI * (k / 7) + t * 0.5; return [C[0] + 0.9 * cos(a), 1.75, C[1] + 0.9 * sin(a)]; };
  const idx = { bf1: 0, bf2: 1, bf3: 2, bf4: 3, bf5: 4, bf6: 5, bf7: 6 }[id] ?? 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  if (id === 'bf1') {
    const eye = [N[0] + 0.12, N[1] + 0.02, N[2] + 0.30];
    const up = [-0.6, 2.4, -0.7];
    if (t < 62.0) return home; if (t < 64.5) return mix(home, eye, ease((t - 62.0) / 2.5)); if (t < 67.0) return eye; if (t < 70.0) return mix(eye, ring(0), ease((t - 67) / 3));
    if (t < 73.62) return ring(0); if (t < 78.4) return ring(0); if (t < 80.5) return mix(ring(0), [-0.6, 2.8, -0.7], ease((t - 78.4) / 2));
    if (t < 87.2) return [-0.6, 2.8, -0.7]; if (t < 90.0) return mix([-0.6, 2.8, -0.7], [N[0], 1.2, N[2] + 0.4], ease((t - 87.2) / 2.8));
    if (t < 98.18) return [N[0], 1.2 + 0.1 * sin(t * 3), N[2] + 0.4]; if (t < 101.22) return [N[0], N[1] - 0.05, N[2] + 0.12]; if (t < 103) return mix([N[0], 1.2, N[2] + 0.2], home, ease((t - 101.22) / 1.8));
    if (t < 119.5) return home; return mix(home, up, ease((t - 119.5) / 3));
  }
  if (t < 62.0) return home;
  const open = { bf7: 65.0, bf5: 65.7, bf6: 66.4, bf2: 67.1, bf3: 67.8, bf4: 68.5 }[id] || 65.0;
  if (t < open + 0.5) return home; if (t < 70.68) return mix(home, ring(idx), ease((t - open) / 4));
  if (t < 78.4) return ring(idx); if (t < 80.5) return mix(ring(idx), [ring(idx)[0], 2.8, ring(idx)[2]], ease((t - 78.4) / 2));
  if (t < 87.2) return [ring(idx)[0], 2.8, ring(idx)[2]]; return mix([ring(idx)[0], 2.8, ring(idx)[2]], home, ease((t - 87.2) / 2.5));
}

// ------------------------------------------------------------------ small helpers shared with check.mjs
export function ringBase(n, t) { // the base mark of n in the ring windows (for checks): marks only
  return null;
}
export const sectionOf = (t) => (t < 7.66 ? 'intro' : t < 24 ? 'v1' : t < 39.3 ? 'break1' : t < 55.5 ? 'v2' : t < 70.6 ? 'break2' : t < 87.2 ? 'v3' : t < 90.6 ? 'break3' : t < 110.2 ? 'v4' : 'outro');
