// 3 Dec 2026 (v6, user feedback on preview v5, docs/feedback/2026-12-03-ep40-v5.txt): shots 24-29 get six different views, interior close-ups widened, a decorated fir, Christmas inside the cabin, a smaller bunny.
// 3 Dec 2026 (v5, Creative Director plan v5/DIRECTION-PLAN.md): a bigger cabin with a ceiling and lenses inside the room (no wall is ever hidden), one leafy crown, a natural outside, shiver in short bursts only.
// 3 Dec 2026 (v4, user feedback on preview v3): richer world (village, forest, stars, props, treehouse trim and leafy crown), calmer shiver, action in the middle of the room, ribbon in the bunny's hands, robin choreography, one singer (Holly), hands fixed.
// 3 Dec 2026: interior shots use the smart cutaway (oak6house smartCut): only walls between the lens and the people are hidden.
// "Bunny and Robin's Christmas" Version 2 (episode 40), "The House in the Old Oak": 43 shots (plan: v2/DIRECTION-PLAN.md).
// usage: node direction.mjs [--dry]   (writes the shots of episode 40 through the studio server, plus the singer map on its cards)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.join(DIR, '..'); const SERVER = 'http://localhost:5175', EP = 40;
const call = async (m, u, b) => { const r = await fetch(SERVER + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'music/timing.json'), 'utf8')); const L = T.lines; const END = 119.18;
const BEAT = 0.6734; const r2 = (x) => +x.toFixed(2);
const W = (i, n) => L[i].words[n]?.start ?? L[i].start;
const BUN = 179, HOLLY = 180, LEO = 181; // episode 40 cards
const FL = 2.4;
// ---------- cast ----------
const A = (move, at, extra = {}) => ({ move, at: r2(Math.max(0, at)), ...extra });
const look = (...k) => k.map(([to, t = 0]) => ({ t: r2(Math.max(0, t)), to, ease: 0.9 })).sort((p, q) => p.t - q.t);
const mood = (...k) => k.map(([m, t = 0, dur = 60]) => ({ m, t: r2(Math.max(0, t)), dur }));
const holly = (pos, o = {}) => ({ card_id: HOLLY, pos, scale: 0.76, toon: 'holly6', listen: 0.25, warm: true, ...o });
const leo = (pos, o = {}) => ({ card_id: LEO, pos, scale: 0.66, toon: 'sunny6', listen: 0, warm: true, sing5: false, ...o }); // Leo listens (voice measurement: one voice)
const bun = (pos, o = {}) => ({ card_id: BUN, pos, scale: 0.54, face: 'eyes', warm: true, bunny6: true, sing5: false, earTwitch6: false, ...o }); // the bunny never lip-syncs; shiver only in the planned bursts (shiver7)
const TOP = { holly: 0.8, leo: 0.9, bun: 1.0 }; const MOUTH = { holly: 0.64, leo: 0.68, bun: 0.55 };
const full = (a) => [{ a, h: 0 }, { a, h: TOP[a] }, { a, h: 0.5, d: [-0.28, 0, 0] }, { a, h: 0.5, d: [0.28, 0, 0] }];
const face = (a) => [{ a, h: MOUTH[a] - 0.22 }, { a, h: TOP[a] + 0.08 }, { a, h: MOUTH[a], d: [-0.2, 0, 0] }, { a, h: MOUTH[a], d: [0.2, 0, 0] }];
const mid = (a) => [{ a, h: 0.3 }, { a, h: TOP[a] + 0.06 }, { a, h: 0.6, d: [-0.28, 0, 0] }, { a, h: 0.6, d: [0.28, 0, 0] }];
const K = (t, fit, o = {}) => ({ t: r2(t), fit, top: 0.08, bottom: 0.3, side: 0.06, fov: 36, min: 0.6, ...o });
const cam = (keys, o = {}) => ({ preset: 'group', keys, float: 0.3, dof: 0.9, transition: 'cut', free: true, ...o });
const PATH = (keys, o = {}) => ({ preset: 'group', path6: keys, dof: 0.6, transition: 'cut', free: true, ...o });
// ---------- light ----------
const grade = { exposure: 1.12, sat: 1.08, contrast: 1.06, temp: 0, shadows: '#1A1842', highlights: '#FFF0DA', vignette: 0.22, bloom: 0.32, threshold: 0.86 };
const lit = (cine, g = {}) => ({ preset: 'night', grade: { ...grade, ...g }, cine: { env: 0.3, bg: '#2A2260', ...cine } });
const MOON = lit({ hemi: { sky: '#CFC8FF', ground: '#6A5C8E', i: 1.1 }, sun: { color: '#FFE2C4', i: 2.4, pos: [0.4, 2.4, 4.4] }, rim: { color: '#8FD8FF', i: 1.6 } });
const HONEY = lit({ hemi: { sky: '#FFE6C8', ground: '#8A5A3A', i: 1.2 }, sun: { color: '#FFD2A0', i: 2.6, pos: [0.3, 1.8, 4.6] }, rim: { color: '#FFB070', i: 1.0 } });
const GLOW = lit({ hemi: { sky: '#FFE6C8', ground: '#8A5A3A', i: 1.25 }, sun: { color: '#FFD2A0', i: 2.5, pos: [0.3, 1.8, 4.6] }, rim: { color: '#FFC27A', i: 1.3 } });
const AURORA = lit({ hemi: { sky: '#FFE6C8', ground: '#8A5A3A', i: 1.25 }, sun: { color: '#FFD2A0', i: 2.5, pos: [0.3, 1.8, 4.6] }, rim: { color: '#7FE6D0', i: 1.4 } }, { temp: -0.02 });
const NIGHT = lit({ hemi: { sky: '#CFC8FF', ground: '#6A5C8E', i: 1.1 }, sun: { color: '#FFD9B0', i: 2.3, pos: [0.4, 2.2, 4.4] }, rim: { color: '#A8B8FF', i: 1.6 } });
// ---------- the world, with every state a pure function of song time ----------
const AUR = [[0, 0.3], [46, 0.45], [70, 0.45], [78.06, 1.0], [84, 0.8], [96, 0.6], [200, 0.6]];
const MOONK = [[0, 0.7], [98.5, 0.7], [99.6, 1.0], [200, 1.0]];
const ROBIN_SIT = [-1.30, 2.4 + 1.17, -1.70];
const BUNX = [-0.5, 0, 1.18]; // where the bunny stands in the closing circle (head top = BUNX + 0.8 m)
const robinKeys = [
  { t: -10, p: [-0.5, 5.36, -3.98], ry: Math.PI + 0.35 }, { t: 59.5, p: [-0.84, FL + 0.6, 1.98], ry: Math.PI - 0.7, fly: true, dur: 1.4 },
  { t: 71.6, p: [0.25, FL + 0.62, 2.12], ry: Math.PI - 0.7, fly: true, dur: 0.8 }, { t: 74.6, p: [-0.82, FL + 0.6, 1.61], ry: Math.PI - 0.7, fly: true, dur: 1.4 },
  { t: 81.6, p: ROBIN_SIT, ry: 0.5, fly: true, dur: 1.5 }, { t: 107.64, p: [BUNX[0], FL + 0.82, BUNX[2]], ry: 0.2, fly: true, dur: 1.5 },
];
const shots = [];
/** shot(title, t0, t1, o): o = {house, gate, lift, ribbon, bow, robin, cast, cam, light, flakes, notes, wood} */
const shot = (title, t0, t1, o) => {
  const rel = (t) => r2(t - t0); const names = Object.keys(o.cast || {});
  const walk = (x) => { if (Array.isArray(x)) return x.map(walk); if (!x || typeof x !== 'object') return x; return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ['a', 'who', 'to', 'actor'].includes(k) && typeof v === 'string' && names.includes(v) ? names.indexOf(v) : walk(v)])); };
  const castList = Object.values(o.cast || {});
  const items = [
    { type: 'oak6sky', move: true, t0, aurora: AUR, moon: MOONK, rich: true, moonDir: [-0.30, 0.31, 0.90], stars: 1600 }, { type: 'oak6rich', move: true, decor: o.house !== cabin, village: false, forest: false, crown: false, keepOnly: true }, { type: 'oak6world7', move: true }, { type: 'oak6crown', move: true }, ...(o.wood === false ? [] : [{ type: 'oak6wood', move: true }]),
    { type: 'oak6oak', move: true, hole: [-0.5, 5.7, -0.89], holeRy: Math.PI, glow: [[rel(45.03 - 1), 0.0], [rel(46.0), 1.0], [rel(60), 1.0]] },
    { type: 'oak6house', move: true, cordAt: CORD7, railGap: 2.1, win: { open: { at: rel(71.58), dur: 1.2, deg: 78 } }, door: { open: { at: rel(18.5), dur: 1.0, deg: 100, shut: rel(31.8) } }, cord: { at: rel(38.68) }, glow: [[rel(0), 0.7], [rel(40.62), 1.0]], spill: o.spill ?? 0.35, inGlow: o.inGlow ?? 0, ...o.house },
    { type: 'oak6gate', move: true, swing: { at: rel(18.26), deg: 38, dur: 1.2 }, bell: [rel(18.4)], lamp: [[rel(0), 0.5], [rel(18.3), 0.5], [rel(19.2), 1.0]], ...o.gate },
    { type: 'oak6lift', move: true, show: rel(24.2), rise: [[rel(24.22), 1.4], [rel(25.88), 0], [rel(27.9), 0], [rel(31.8), 2.42]], ...o.lift },
    { type: 'oak6fir', move: true, wake: { at: rel(38.68), dur: 1.9 }, pos: FIRP, H: FH, R: 0.5, orn: true },
  ];
  if (o.ribbon !== false) items.push({ type: 'oak6ribbon', move: true, lit: true, top: BOW7, len: [[rel(0), 0.01], [rel(49.5), 0.01], [rel(52.44), 0.9], [rel(56.38), 0.9], [rel(56.9), 0.01]], wrap: [[rel(54.2), 0], [rel(56.38), 1]], ...o.ribbon });
  items.push({ type: 'oak6bow', move: true, at: rel(56.38), dur: 1.26, pos: FIRP, H: FH, size: 1.6, bowAt: BOW7 }, { type: 'oak6robin', move: true, size: 1.3, cheeks: true, keys: robinKeys.map((k) => ({ ...k, t: rel(k.t) })), sleep: [rel(-10), rel(45.03)], taps: [61.38, 62.06].map(rel), chirp: [82.93, 83.61, 86.28, 82.6, 82.9].map(rel), sing: [[rel(83.9), rel(87.2)]], tilt: [{ t: rel(6.17), a: 0.3 }, { t: rel(8.0), a: 0 }], perch: [{ actor: names.indexOf('bun'), from: rel(107.64 + 0.2), to: rel(119.5), bone: 'head', off: [0, 0.22, 0] }].filter((q) => q.actor >= 0), ...o.robin });
  if (o.notes) items.push({ type: 'oak6notes', move: true, at: o.notes.at, from: rel(o.notes.from), to: rel(o.notes.to) });
  if (o.flakes) items.push({ type: 'oak6flakes', move: true, at: o.flakes.at, box: o.flakes.box || [6, 5, 6], n: o.flakes.n || 45, speed: [[0, 0.35], [rel(96.5), 0.35], [rel(97.5), 0.15]] });
  items.push({ type: 'oak6xmas', move: true }); // v6: Christmas inside the cabin (appended last so no equipment index shifts)
  items.forEach((q) => { q.v7 = true; }); for (const a of castList) if (a.ride) { const q = items[a.ride.equip]; if (!q || q.type !== 'oak6lift') throw new Error(`ride.equip ${a.ride.equip} is ${q?.type}, not the lift (${title})`); }
  const li = Math.max(0, L.findLastIndex((l) => l.start <= t0 + 0.05));
  shots.push({ title, line_from: li, line_to: li, start_override: r2(t0), end_override: r2(t1), setting: { scale: 1, oak6: true, equipment: walk(items) }, actors: walk(castList), camera: walk(o.cam), lighting: o.light || MOON });
};
// ---------- recurring places ----------
const WIN = [-0.48, FL + 1.15, 1.25]; // window centre
const HOLLY_W = [-0.12, 0, 0.62], LEO_W = [-0.86, 0, 0.62]; // the two at the window, inside
const BEHIND = (s) => s; // placeholder for readability
const GATEF = [3.2, 0, 4.0]; // the bunny waits in front of the gate
const BASK = [3.15, 0, 3.5];
const RAILP = { holly: [2.3, 0, 2.35], leo: [2.5, 0, 2.62] };
const HANDS = [[2.77, FL + 0.57, 2.76], [2.73, FL + 0.4, 2.74]];
const pull = (from, to, ph = 1) => HANDS.map((p, i) => ({ from: r2(from), to: r2(to), hand: i ? 'left' : 'right', p, wob: { axis: [0, 0.1 * (i ? -ph : ph), 0], hz: 0.74 }, short: 0.9 }));
const rising = (t0) => ({ equip: 8, seat: 'a', yaw: -2.16, lift: 0.04 }); // v4: faces the children on the deck (was turned away)
const SIT = { move: 'sitRelax', at: 0, seconds: 90, hold: true };
const FIRP = [-1.30, FL, -1.70], FH = 1.15, BOW7 = [-1.30, FL + 0.82, -1.50], CORD7 = [0.95, FL + 1.55, -0.95]; // v5 tree, bow and light cord inside the bigger room
const cabin = { v7: true }; // interior shots: no wall is hidden, ever (no cutaway, smartCut or inLens)
const DOWN = 3.0; // outside camera distances come from the fit

// ===================== 1 Opening 0-10.26 =====================
shot('1 Bunny walks toward the glow', 0, 3.47, { cast: { bun: bun([4.0, 0, 4.85], { motion: { type: 'path', to: GATEF, start: 0.2, end: 3.47 }, rot: [0, -2.5, 0], face_travel: true, shiver7: [[0.6, 1.5], [2.4, 3.3]], gaze: look([[0, 3.6, -1], 0]), mood: mood(['sad', 0]) }) },
  house: { cut: [], inGlow: 0 }, cam: PATH([{ t: 0, eye: [3.5, 0.5, 2.5], look: [3.9, 0.5, 4.5], fov: 38 }, { t: 3.47, eye: [3.0, 0.5, 2.2], look: [3.3, 0.5, 3.9], fov: 34 }], { dof: 0.8 }), light: MOON });
shot('2 Crane up the old oak', 3.47, 6.84, { cast: { bun: bun(GATEF, { rot: [0, -2.5, 0], shiver7: [[3.6, 4.1]], gaze: look([[0, 4.5, -3], 0.7]), actions: [A('lookUp', 0.7, { seconds: 2.4 })] }) },
  cam: PATH([{ t: 0, eye: [4.6, 0.55, 5.4], look: [3.2, 0.45, 4.0], fov: 40 }, { t: 1.3, eye: [4.4, 1.8, 6.6], look: [3.0, 0.9, 3.4], fov: 44 }, { t: 3.37, eye: [2.3, 5.8, 7.6], look: [-0.2, 4.5, -1.2], fov: 46 }]), light: MOON, robin: {} });
shot('3 Two faces in the round window', 6.84, 10.26, { cast: { holly: holly(HOLLY_W, { rot: [0, 0, 0], gaze: look(['front', 0]), mood: mood(['wonder', 0, 1.6], ['happy', 1.6]), sing5: false }), leo: leo(LEO_W, { rot: [0, 0, 0], gaze: look(['front', 0.4]), mood: mood(['wonder', 0]) }) },
  house: { cut: [] }, inGlow: 0.5, cam: cam([K(0, [[-1.1, FL + 0.6, 1.3], [0.15, FL + 1.75, 1.3], ...face('holly'), ...face('leo')], { yaw: 0.08, elev: 0.03, fov: 34, side: 0.1 }), K(3.4, [[-1.05, FL + 0.65, 1.3], [0.1, FL + 1.7, 1.3], ...face('holly'), ...face('leo')], { yaw: 0.04, elev: 0.03, fov: 34, zoom: 0.93 })]), light: MOON });
// ===================== 2 Gate 10.26-21.7 (verse 1) =====================
shot('4 Snow on the glass, a palm on the window', 10.26, 13.55, { cast: { holly: holly([-0.2, 0, 0.55], { rot: [0, 0.2, 0], gaze: look(['leo', 0], [[WIN[0], WIN[1], 1.2], 2.0]), mood: mood(['wonder', 0, 1.8], ['happy', 1.8]) }),
    leo: leo(LEO_W, { rot: [0, 0, 0], gaze: look([[WIN[0], WIN[1], 1.2], 0], ['front', 3]), mood: mood(['wonder', 0, 1.6], ['delight', 1.6]), touch: [{ from: r2(W(0, 3) - 10.26), to: r2(W(0, 4) - 10.26 + 1.1), hand: 'left', p: [-0.66, FL + 0.82, 1.18], short: 0.95 }] }) },
  flakes: { at: [-0.5, FL + 1.2, 1.7], box: [1.4, 1.4, 0.4], n: 30 }, house: { cut: [] }, cam: PATH([{ t: 0, eye: [-2.3, FL + 1.25, 3.2], look: [-0.45, FL + 0.95, 1.0], fov: 36 }, { t: 3.29, eye: [-1.9, FL + 1.25, 2.9], look: [-0.45, FL + 0.95, 1.0], fov: 34 }], { dof: 0.6 }), light: HONEY });
shot('5 Stars through the window, Holly points', 13.55, 16.36, { cast: { holly: holly([-0.12, 0, 1.33], { rot: [0, 0, 0], gaze: look([[-0.3, FL + 3.0, 3.5], 0]), mood: mood(['wonder', 0]), actions: [A('point', W(1, 3) - 13.55 - 0.1, { hand: 'left', points: 1, seconds: 1.6 })] }) },
  house: { cut: [] }, cam: PATH([{ t: 0, eye: [1.3, FL + 0.2, 4.7], look: [-0.4, FL + 2.0, 1.3], fov: 48 }, { t: 2.8, eye: [1.2, FL + 0.25, 4.6], look: [-0.4, FL + 2.0, 1.3], fov: 46 }], { dof: 0.8 }), light: MOON });
shot('6 Bunny nudges the gate', 16.36, 18.84, { cast: { bun: bun(GATEF, { rot: [0, -2.6, 0], shiver7: [[16.6, 17.3]], gaze: look([[2.9, 0.3, 3.5], 0]), touch: [{ from: r2(17.9 - 16.36), to: r2(18.9 - 16.36), hand: 'right', p: [3.0, 0.22, 3.75], short: 0.9 }], mood: mood(['sad', 0]) }) },
  cam: PATH([{ t: 0, eye: [4.9, 0.8, 5.3], look: [3.2, 0.4, 4.0], fov: 36 }, { t: 2.48, eye: [4.6, 0.7, 5.0], look: [3.2, 0.4, 4.0], fov: 32 }]), light: MOON });
shot('7 The children step out and wave', 18.84, 21.7, { cast: { holly: holly([0.7, 0, 0.72], { motion: { type: 'path', to: [1.46, 0, 2.47], start: 0.9, end: 2.7 }, rot: [0, 0.8, 0], face_travel: true, gaze: look(['front', 0]), actions: [A('wave', W(3, 4) - 18.84 - 0.3, { hand: 'right', waves: 2, seconds: 1.4 })], mood: mood(['excitement', 0]) }),
    leo: leo([0.5, 0, 0.26], { motion: { type: 'path', to: [1.54, 0, 1.8], start: 1.2, end: 2.7 }, rot: [0, 0.8, 0], face_travel: true, gaze: look(['front', 0]), actions: [A('wave', W(3, 4) - 18.84 - 0.15, { hand: 'right', waves: 2, seconds: 1.4 })], mood: mood(['delight', 0]) }),
    bun: bun([3.1, 0, 3.55], { motion: { type: 'path', to: BASK, start: 0.3, end: 2.3 }, rot: [0, 2.9, 0], face_travel: false, gaze: look([[2.2, FL + 0.9, 2.2], 0.6]), mood: mood(['wonder', 0.6, 1.5], ['happy', 2.1]), actions: [A('lookUp', 0.7, { seconds: 2.0 })] }) },
  house: { cutaway: false }, cam: PATH([{ t: 0, eye: [4.9, 5.8, 5.6], look: [1.5, 3.4, 2.0], fov: 52 }, { t: 2.86, eye: [4.7, 5.7, 5.4], look: [1.6, 3.2, 2.2], fov: 52 }]), light: MOON });
// ===================== 3 Bunny 21.7-31.8 =====================
shot('8 The little bunny, close', 21.7, 24.22, { cast: { bun: bun(BASK, { rot: [0, 0.3, 0], gaze: look([[2.3, FL + 0.9, 2.4], 0], ['front', W(4, 2) - 21.7 + 0.2]), mood: mood(['shy', 0, 2], ['happy', 2]) }) },
  cam: cam([K(0, face('bun'), { yaw: 0.35, elev: 0.15, fov: 28, min: 0.6, bottom: 0.3 }), K(2.5, face('bun'), { yaw: 0.25, elev: 0.15, fov: 28, zoom: 0.95 })], { dof: 1.4 }), light: MOON });
shot('9 Head, toe, the basket lands', 24.22, 26.56, { cast: { bun: bun(BASK, { motion: { type: 'path', to: [3.15, 0, 3.05], start: 1.75, end: 2.3 }, rot: [0, 0.2, 0], shiver7: [[24.3, 25.0]], gaze: look(['front', 0], [[3.1, 0.05, 3.7], W(5, 5) - 24.22 - 0.1]), actions: [A('pawRaise', W(5, 2) - 24.22 - 0.2, { hand: 'right', seconds: 1.0 })] }) },
  lift: { rise: [[0, 1.5], [1.66, 0]] }, cam: cam([K(0, [...full('bun'), [3.15, 0, 3.0], [3.15, 1.6, 3.0]], { yaw: 0.45, elev: 0.06, fov: 36 }), K(2.3, [...full('bun'), [3.15, 0, 3.0], [3.15, 1.0, 3.0]], { yaw: 0.4, elev: 0.06 })]), light: MOON });
shot('10 Come, Leo takes the rope', 26.56, 28.26, { cast: { holly: holly(RAILP.holly, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), actions: [A('present', W(6, 0) - 26.56, { hand: 'left', seconds: 1.4 })], mood: mood(['excitement', 0]) }),
    leo: leo(RAILP.leo, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), touch: pull(27.3, 80, 0).slice(0, 1).map((t) => ({ ...t, from: 0.7 })) }),
    bun: bun([3.15, 0, 3.0], { rot: [0, 2.6, 0], ride: rising(), actions: [SIT], gaze: look(['holly', 0]), mood: mood(['joy', 0.2]) }) },
  cam: PATH([{ t: 0, eye: [1.2, 4.9, 4.9], look: [3.0, 2.0, 3.0], fov: 50 }, { t: 1.7, eye: [1.3, 4.8, 4.8], look: [3.0, 2.3, 3.0], fov: 46 }]), light: MOON });
shot('11 Hand over hand, up it goes', 28.26, 29.9, { cast: { holly: holly(RAILP.holly, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), touch: pull(28.26, 31.8).map((t) => ({ ...t, from: 0, to: 60 })).slice(0, 1) }),
    leo: leo(RAILP.leo, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), touch: pull(28.26, 31.8, -1).map((t) => ({ ...t, from: 0, to: 60 })) }),
    bun: bun([3.15, 0, 3.0], { rot: [0, 2.6, 0], ride: rising(), actions: [SIT], gaze: look(['holly', 0]), mood: mood(['joy', 0.2]) }) },
  cam: PATH([{ t: 0, eye: [2.85, FL + 0.9, 1.75], look: [3.15, 1.4, 3.0], fov: 42 }, { t: 1.64, eye: [2.85, FL + 0.95, 1.8], look: [3.15, 2.0, 3.0], fov: 42 }]), light: MOON });
shot('12 Bunny rises, snow shaken off', 29.9, 31.8, { cast: { holly: holly(RAILP.holly, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), mood: mood(['joy', 0]), touch: [{ from: 0, to: 60, hand: 'left', p: [2.6, FL + 0.5, 2.55], short: 0.9 }] }),
    leo: leo(RAILP.leo, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), touch: pull(29.9, 31.8, 1).map((t) => ({ ...t, from: 0, to: 60 })) }),
    bun: bun([3.15, 0, 3.0], { rot: [0, 2.6, 0], ride: rising(), actions: [SIT], gaze: look(['holly', 0]), mood: mood(['joy', 0.1]) }) },
  cam: PATH([{ t: 0, eye: [1.3, 4.3, 4.2], look: [3.0, 3.1, 2.9], fov: 46 }, { t: 1.9, eye: [1.4, 4.4, 4.1], look: [3.0, 3.6, 2.9], fov: 42 }]), light: MOON });
// ===================== 4 Chorus 1 "Welcome" 31.8-48.56 =====================
// ===== v5 interior: a bigger round room (R 2.9), the action in the middle, explicit lenses INSIDE the room (no wall is ever hidden) =====
const FIR7 = FIRP, NEST = [-0.62, 0, -1.55];
const H0 = [-0.45, 0, -0.95], B0 = [0.15, 0, -0.80], L0 = [0.70, 0, -1.05];
const P7 = (t, e, l, fov) => ({ t: r2(t), eye: [e[0], r2(FL + e[1]), e[2]], look: [l[0], r2(FL + l[1]), l[2]], fov });
const LSE = [[1.45, 1.0, 0.80], [-0.35, 0.45, -1.15], 46], LS = [[0.05, 0.95, 1.20], [-0.1, 0.5, -1.0], 44], LSW = [[-1.45, 1.0, 0.75], [0.1, 0.45, -1.1], 44];
const ROOM = (k, t, drift = [0, 0, 0], dfov = 0) => P7(t, [k[0][0] + drift[0], k[0][1] + drift[1], k[0][2] + drift[2]], k[1], k[2] + dfov);
const SPOT = [FIR7[0], FL + 0.6, FIR7[2]];
shot('13 Welcome: the round room', 31.8, 35.14, { cast: { holly: holly([0.0, 0, 0.2], { motion: { type: 'path', to: H0, start: 0.2, end: 2.6 }, rot: [0, 0.7, 0], face_travel: false, gaze: look(['bun', 0], [SPOT, W(9, 1) - 31.8]), mood: mood(['happy', 0]), touch: [{ from: r2(W(8, 3) - 31.8 - 0.2), to: r2(W(8, 4) - 31.8 + 0.6), hand: 'left', p: [NEST[0], FL + 0.28, NEST[2]], short: 0.95 }] }),
    bun: bun([0.6, 0, 0.35], { motion: { type: 'path', to: B0, start: 0.4, end: 3.0 }, rot: [0, -2.2, 0], face_travel: true, gaze: look([[H0[0], FL + 0.8, H0[2]], 0]) }),
    leo: leo(L0, { rot: [0, -0.6, 0], gaze: look(['holly', 0], ['bun', 1.3], ['holly', 2.4]), mood: mood(['delight', 0]) }) }, house: cabin,
  cam: PATH([ROOM(LSE, 0), P7(3.34, [1.2, 1.0, 0.98], LSE[1], 46)], { dof: 0.5 }), light: HONEY });
shot('14 You and me, ears lift a little', 35.14, 37.84, { cast: { leo: leo(L0, { rot: [0, -0.3, 0], gaze: look(['holly', 0]), mood: mood(['delight', 0]) }), holly: holly(H0, { rot: [0, 0.8, 0], gaze: look(['bun', 0]), mood: mood(['affection', 0]), touch: [{ from: r2(W(9, 3) - 35.14 - 0.25), to: r2(W(9, 3) - 35.14 + 0.8), hand: 'left', a: 'bun', bone: 'lShoulder', d: [0, 0.1, 0.1], short: 0.9 }, { from: r2(W(9, 5) - 35.14 - 0.3), to: 60, hand: 'right', self: [0.03, 0.57, 0.12], short: 0.9 }] }),
    bun: bun(B0, { rot: [0, -0.9, 0], gaze: look(['holly', 0]) }) }, house: cabin, cam: PATH([P7(0, [0.0, 0.9, 0.9], [-0.12, 0.55, -0.95], 32), P7(2.7, [0.0, 0.9, 0.8], [-0.12, 0.55, -0.95], 32)], { dof: 0.9 }), light: HONEY });
shot('15 Leo pulls the cord, the lights wake', 37.84, 40.54, { cast: { holly: holly(H0, { rot: [0, 0.5, 0], gaze: look([[CORD7[0], CORD7[1] - 0.9, CORD7[2]], 0], [SPOT, 1.4]), mood: mood(['affection', 0]) }), leo: leo([0.55, 0, -1.0], { rot: [0, 1.57, 0], gaze: look([[CORD7[0], CORD7[1] - 0.9, CORD7[2]], 0], [SPOT, 1.4]), touch: [{ from: 0.2, to: r2(W(10, 2) - 37.84 + 0.4), hand: 'right', p: [CORD7[0], FL + 0.55, CORD7[2]], short: 0.95 }], mood: mood(['excitement', 0]) }),
    bun: bun(B0, { rot: [0, 0.3, 0], gaze: look([SPOT, 0.5]) }) }, house: cabin, cam: PATH([ROOM(LS, 0, [0, 0, 0], 2), ROOM(LS, 2.7, [0.1, 0, -0.1], 2)], { dof: 0.5 }), light: HONEY });
const three = (hp, bp, lp, c = {}) => ({ cast: { holly: holly(hp, { rot: [0, 0.2, 0], gaze: look(['front', 0]), mood: mood(['joy', 0]), ...c.h }), leo: leo(lp, { rot: [0, 0.35, 0], gaze: look(['front', 0]), ...c.l }), bun: bun(bp, { rot: [0, 0, 0], gaze: look(['front', 0]), ...c.b }) } });
shot('16 Come and see: arms open', 40.54, 42.2, { ...three(H0, B0, L0, { h: { actions: [A('present', 0.1, { hand: 'left', seconds: 1.4 })] }, l: { actions: [A('present', 0.2, { hand: 'left', seconds: 1.4 })] } }), house: cabin, cam: PATH([P7(0, [0.05, 0.7, 1.2], LS[1], 44), P7(1.66, [0.05, 0.7, 1.1], LS[1], 44)], { dof: 0.5 }), light: GLOW });
shot('17 Joy: the ears spring up', 42.2, 45.03, { cast: { leo: leo(L0, { rot: [0, -0.3, 0], gaze: look(['holly', 0]), mood: mood(['delight', 0]) }), holly: holly([-0.2, 0, -0.95], { rot: [0, 0.3, 0], gaze: look(['front', 0]), mood: mood(['joy', 0]), touch: [{ from: 0.8, to: 60, hand: 'right', a: 'bun', bone: 'rShoulder', d: [0, 0.05, 0.1], short: 0.9 }] }), bun: bun([0.25, 0, -0.85], { rot: [0, 0.1, 0], gaze: look(['front', 0]), mood: mood(['joy', 0.1]) }) }, house: cabin,
  cam: PATH([P7(0, [0.85, 0.75, 0.25], [0.02, 0.7, -0.9], 28), P7(2.8, [0.8, 0.75, 0.3], [0.02, 0.7, -0.9], 28)], { dof: 1.4 }), light: GLOW });
shot('18 The glow reaches the knothole', 45.03, 46.8, { cast: {}, cam: PATH([{ t: 0, eye: [-1.6, 4.9, -7.0], look: [-0.5, 5.65, -3.95], fov: 26 }, { t: 1.77, eye: [-1.2, 5.0, -6.3], look: [-0.5, 5.65, -3.95], fov: 21 }], { dof: 1.2 }), light: AURORA, inGlow: 0 });
shot('19 The bunny decides', 46.8, 48.56, { cast: { leo: leo(L0, { rot: [0, -0.3, 0], gaze: look(['bun', 0]), mood: mood(['delight', 0]) }), bun: bun(B0, { rot: [0, 0.2, 0], gaze: look([[B0[0], FL + 0.55, B0[2] + 0.3], 0], [[H0[0], FL + 0.9, H0[2]], 0.7], ['front', 1.3]), mood: mood(['curious', 0]) }), holly: holly([-0.45, 0, -1.0], { rot: [0, 0.6, 0], gaze: look(['bun', 0]) }) }, house: cabin, cam: PATH([P7(0, [-1.2, 0.9, 0.55], [0.1, 0.5, -0.9], 32), P7(1.76, [-1.15, 0.9, 0.5], [0.1, 0.5, -0.9], 32)], { dof: 0.9 }), light: AURORA });
// ===================== 5 Ribbon 48.56-59.82 =====================
const R_BUN = [{ from: -999, actor: 'bun', hand: 'r', off: [0, 0.02, 0.04] }];
const R_BUNL = [{ from: -999, actor: 'bun', hand: 'l', off: [0, 0.02, 0.04] }];
shot('20 The ribbon is held out', 48.56, 51.42, { cast: { leo: leo(L0, { rot: [0, -0.3, 0], gaze: look(['bun', 0]), mood: mood(['delight', 0]) }), bun: bun([0.0, 0, -0.75], { rot: [0, 0.15, 0], gaze: look(['front', 0]), touch: [{ from: 0, to: 60, hand: 'right', self: [0.17, 0.42, 0.3], short: 0.9 }, { from: 0, to: 60, hand: 'left', self: [-0.17, 0.42, 0.3], short: 0.9 }] }), holly: holly([-0.55, 0, -0.95], { rot: [0, 0.5, 0], gaze: look(['bun', 0]) }) }, house: cabin,
  ribbon: { A: R_BUN, B: R_BUNL, len: [[0, 0.5]], rollScale: 1.7 }, cam: PATH([P7(0, [0.15, 0.95, 1.1], [0.1, 0.6, -0.9], 38), P7(2.86, [0.15, 0.95, 1.0], [0.1, 0.6, -0.9], 38)], { dof: 0.9 }), light: AURORA });
shot('21 Red ribbon, long and soft', 51.42, 53.74, { cast: { bun: bun([0.0, 0, -0.75], { rot: [0, 0.35, 0], gaze: look(['holly', 0]), touch: [{ from: 0, to: 60, hand: 'right', self: [0.1, 0.42, 0.34], short: 0.9 }] }),
    holly: holly([-0.55, 0, -0.95], { motion: { type: 'path', to: [-0.85, 0, -1.2], start: 0.3, end: 2.0 }, rot: [0, 0.6, 0], face_travel: false, gaze: look(['bun', 0]), touch: [{ from: 0.1, to: 60, hand: 'right', p: [-1.0, FL + 0.55, -1.05], short: 0.9 }] }), leo: leo([0.65, 0, -1.05], { rot: [0, 0.3, 0], gaze: look(['holly', 0]), mood: mood(['wonder', 0]) }) }, house: cabin,
  ribbon: { A: R_BUN, B: [{ from: -999, actor: 'holly', hand: 'r', off: [0, 0, 0.02] }] }, cam: PATH([ROOM(LSE, 0, [0, 0, 0], -4), ROOM(LSE, 2.3, [-0.05, 0, 0.05], -4)], { dof: 0.5 }), light: AURORA });
shot('22 Tie it round the top: a bow', 53.74, 56.92, { cast: { leo: leo([-0.1, 0, -1.2], { rot: [0, -0.6, 0], gaze: look([BOW7, 0]), mood: mood(['delight', 0]) }), holly: holly([-0.65, 0, -1.15], { rot: [0, -2.0, 0], gaze: look([BOW7, 0]), touch: [{ from: 0.2, to: 2.55, hand: 'right', p: [BOW7[0] + 0.08, BOW7[1], BOW7[2] + 0.02], short: 0.9 }] }),
    bun: bun([-1.35, 0, -1.05], { rot: [0, 3.03, 0], gaze: look([BOW7, 0]), touch: [{ from: 0.2, to: 2.55, hand: 'right', p: [BOW7[0] - 0.06, BOW7[1] + 0.02, BOW7[2] + 0.02], short: 0.9 }] }) }, house: cabin,
  ribbon: { A: [{ from: -999, actor: 'bun', hand: 'r', off: [0, 0, 0] }], B: [{ from: -999, actor: 'holly', hand: 'r', off: [0, 0, 0] }] }, cam: PATH([P7(0, [-0.6, 1.45, 0.35], [-1.1, 0.75, -1.35], 34), P7(3.18, [-0.7, 1.4, 0.3], [-1.1, 0.75, -1.35], 34)], { dof: 0.9 }), light: AURORA });
shot('23 Step back and see the bow', 56.92, 59.82, { cast: { holly: holly([-0.3, 0, -0.8], { rot: [0, 0.7, 0], gaze: look([BOW7, 0], ['front', 1.4]), mood: mood(['joy', 0]) }), leo: leo([0.55, 0, -0.95], { rot: [0, 0.1, 0], gaze: look([BOW7, 0]), actions: [A('point', W(15, 4) - 56.92 - 0.1, { hand: 'right', points: 1, seconds: 1.4 })] }), bun: bun([0.15, 0, -0.65], { rot: [0, -0.3, 0], gaze: look([BOW7, 0]) }) }, house: cabin,
  ribbon: { len: [[0, 0.01]] }, cam: PATH([ROOM(LSE, 0), P7(2.9, [1.45, 1.3, 0.8], [-0.5, 0.7, -1.3], 46)], { dof: 0.5 }), light: AURORA });
// ===================== 6 Robin 59.82-70.52 =====================
const AT_WIN = { holly: [0.4, 0, 0.5], leo: [-1.4, 0, 0.5], bun: [0.95, 0, 0.4] }; // v4: the children stand at the SIDES of the window so the robin is never hidden
shot('24 The robin taps the glass', 59.82, 62.6, { wood: false, cast: { holly: holly(AT_WIN.holly, { rot: [0, -0.86, 0], gaze: look([[-0.48, FL + 0.78, 1.5], 0]), mood: mood(['wonder', 0]) }), leo: leo(AT_WIN.leo, { rot: [0, 0.89, 0], gaze: look([[-0.48, FL + 0.78, 1.5], 0]) }) }, house: { cut: [] }, spill: 0,
  cam: PATH([{ t: 0, eye: [1.82, FL + 1.25, 3.14], look: [-0.43, FL + 1.15, 1.74], fov: 36 }, { t: 2.5, eye: [1.57, FL + 1.25, 2.84], look: [-0.43, FL + 1.15, 1.74], fov: 34 }], { dof: 0.8 }), light: AURORA });
shot('25 Who is it? Leo shrugs', 62.6, 65.1, { wood: false, cast: { holly: holly(AT_WIN.holly, { rot: [0, -0.86, 0], gaze: look(['leo', 0], ['bun', 1.4]), mood: mood(['curious', 0]) }), leo: leo(AT_WIN.leo, { rot: [0, 0.89, 0], gaze: look([[-0.48, FL + 0.78, 1.4], 0], ['holly', 1.0]), actions: [A('shrug', W(17, 0) - 62.6 - 0.1, { seconds: 1.2 })].filter(() => false), mood: mood(['curious', 0]) }), bun: bun(AT_WIN.bun, { rot: [0, -1.04, 0], gaze: look([[-0.48, FL + 0.78, 1.4], 0]) }) }, house: { cut: [] }, spill: 0,
  cam: PATH([{ t: 0, eye: [-0.18, FL + 1.1, -2.36], look: [-0.28, FL + 1.0, 1.44], fov: 46 }, { t: 2.5, eye: [-0.23, FL + 1.1, -2.16], look: [-0.28, FL + 1.0, 1.44], fov: 44 }], { dof: 0.6 }), light: AURORA });
shot('26 Tiny wings: Holly shows how small', 65.1, 67.88, { wood: false, cast: { holly: holly([0.35, 0, 0.55], { rot: [0, -0.8, 0], gaze: look([[-0.48, FL + 0.78, 1.4], 0], ['front', 1.6]), mood: mood(['wonder', 0]), actions: [A('present', W(18, 2) - 65.1 - 0.1, { hand: 'right', seconds: 1.4 })] }) }, house: { cut: [] }, spill: 0,
  cam: PATH([{ t: 0, eye: [-1.58, FL + 1.0, -0.06], look: [-0.08, FL + 1.0, 0.99], fov: 44 }, { t: 2.5, eye: [-1.48, FL + 1.0, -0.01], look: [-0.08, FL + 1.0, 0.99], fov: 43 }], { dof: 0.6 }), light: AURORA });
shot('27 Peeking in, me too', 67.88, 70.52, { wood: false, cast: { holly: holly([-0.4, 0, 0.7], { rot: [0, 0.2, 0], gaze: look([[-0.7, FL + 0.75, 1.4], 0], ['front', 1.6]), mood: mood(['affection', 0]), touch: [{ from: r2(W(19, 3) - 67.88 - 0.3), to: 60, hand: 'right', self: [0.03, 0.57, 0.12], short: 0.9 }] }) }, house: { cut: [] }, spill: 0,
  cam: PATH([{ t: 0, eye: [1.62, FL + 1.0, -0.06], look: [-0.18, FL + 1.0, 0.94], fov: 42 }, { t: 2.64, eye: [1.52, FL + 1.0, -0.01], look: [-0.18, FL + 1.0, 0.94], fov: 40 }], { dof: 0.6 }), light: AURORA });
// ===================== 7 Chorus 2 "Open the window" 70.52-83.82 =====================
shot('28 The latch, the window opens', 70.52, 73.64, { wood: false, cast: { holly: holly([-0.1, 0, 0.55], { rot: [0, 0.15, 0], gaze: look([[0.0, FL + 1.15, 1.2], 0], ['front', 2.2]), touch: [{ from: r2(W(20, 2) - 70.52 - 0.5), to: r2(W(20, 2) - 70.52 + 0.9), hand: 'left', p: [0.0, FL + 1.12, 1.2], short: 0.95 }], mood: mood(['joy', 0]) }) }, house: { cut: [] }, spill: 0, flakes: { at: [-0.48, FL + 1.2, 1.9], box: [1.2, 1.4, 1.0], n: 14 },
  cam: PATH([{ t: 0, eye: [-0.88, FL + 0.9, -0.96], look: [-0.18, FL + 1.2, 0.94], fov: 38 }, { t: 3.1, eye: [-0.88, FL + 0.9, -0.86], look: [-0.18, FL + 1.2, 0.94], fov: 36 }], { dof: 0.6 }), light: AURORA });
shot('29 You and me, together', 73.64, 76.28, { wood: false, cast: { leo: leo([-0.5, 0, 0.5], { rot: [0, 0, 0], gaze: look([[-0.75, FL + 0.85, 1.05], 0], ['front', 1.3]), touch: [{ from: r2(W(21, 4) - 73.64 - 0.3), to: 60, hand: 'right', self: [0.03, 0.55, 0.12], short: 0.9 }], mood: mood(['delight', 0]) }), bun: bun([0.0, 0, 0.5], { rot: [0, 0.2, 0], gaze: look([[-0.75, FL + 0.85, 1.05], 0], ['front', 1.3]), touch: [{ from: r2(W(21, 4) - 73.64), to: 60, hand: 'right', self: [0.05, 0.4, 0.2], short: 0.9 }] }) }, house: { cut: [] }, spill: 0,
  cam: PATH([{ t: 0, eye: [0.62, FL + 1.05, -1.26], look: [-0.28, FL + 0.9, 0.94], fov: 44 }, { t: 2.64, eye: [0.52, FL + 1.05, -1.16], look: [-0.28, FL + 0.9, 0.94], fov: 42 }], { dof: 0.6 }), light: AURORA });
shot('30 Lights in the circle', 76.28, 77.4, { cast: { holly: holly([-0.15, 0, 0.5], { rot: [0, 0, 0], gaze: look(['front', 0]), mood: mood(['joy', 0]) }), leo: leo([-0.8, 0, 0.5], { rot: [0, 0, 0], gaze: look([[-0.5, FL + 3.0, 3.0], 0]), actions: [A('point', W(22, 1) - 76.28 - 0.1, { hand: 'left', points: 1, seconds: 1.0 })] }) }, house: { cut: [] }, inGlow: 0.35,
  cam: cam([K(0, [[-1.1, FL + 0.6, 1.3], [0.15, FL + 1.75, 1.3], ...face('holly'), ...face('leo')], { yaw: -0.15, elev: 0.04, fov: 34, side: 0.1 }), K(1.1, [[-1.1, FL + 0.6, 1.3], [0.15, FL + 1.75, 1.3]], { yaw: -0.1, elev: 0.04, fov: 34 })]), light: AURORA });
shot('31 The aurora answers the lights', 77.4, 78.92, { cast: {}, cam: PATH([{ t: 0, eye: [-0.5, 3.4, 6.0], look: [-0.3, 9, -8], fov: 52 }, { t: 1.52, eye: [-0.5, 3.4, 6.0], look: [-0.2, 12, -10], fov: 52 }]), light: AURORA, wood: true });
shot('32 Through the window into the room', 78.92, 82.31, { cast: { holly: holly(H0, { rot: [0, 0.2, 0], gaze: look(['front', 1.0]), mood: mood(['joy', 0]) }), leo: leo(L0, { rot: [0, 0.35, 0], gaze: look(['front', 1.2]), actions: [A('hop', W(23, 3) - 78.92 - 0.1, { hops: 1, seconds: 0.8 })], mood: mood(['delight', 0]) }), bun: bun(B0, { rot: [0, 0, 0], gaze: look(['front', 1.0]), mood: mood(['joy', 0]) }) }, house: { cut: [] },
  cam: PATH([{ t: 0, eye: [-0.62, FL + 1.15, 4.4], look: [0, FL + 0.7, -1.0], fov: 44 }, { t: 1.5, eye: [-0.62, FL + 1.12, 2.6], look: [0, FL + 0.7, -1.0], fov: 44 }, { t: 2.3, eye: [-0.6, FL + 1.1, 1.6], look: [0, FL + 0.7, -1.0], fov: 42 }, { t: 3.39, eye: [-0.3, FL + 1.0, 0.9], look: [0, FL + 0.7, -1.0], fov: 44 }]), light: AURORA });
shot('33 The robin settles beside the bow', 82.31, 83.82, { cast: {}, house: cabin, cam: PATH([P7(0, [-0.6, 1.25, -0.75], [-1.3, 1.15, -1.65], 28), P7(1.5, [-0.6, 1.2, -0.8], [-1.3, 1.15, -1.65], 28)], { dof: 1.4 }), light: AURORA });
shot('34 The robin sings its tune', 83.82, 87.2, { cast: { leo: leo(L0, { rot: [0, -0.3, 0], gaze: look(['holly', 0]), mood: mood(['delight', 0]) }), bun: bun(B0, { rot: [0, 0.1, 0], gaze: look(['holly', 0]) }), holly: holly([-0.6, 0, -1.05], { rot: [0, 0.4, 0], gaze: look([[FIR7[0], FL + 1.2, FIR7[2]], 0.2], ['front', 2.0]), mood: mood(['calm', 0, 1.5], ['happy', 1.5]) }) }, house: cabin, notes: { at: [-1.3, FL + 1.3, -1.55], from: 83.9, to: 87.2 },
  cam: PATH([P7(0, [1.2, 0.8, 0.6], [-0.9, 0.9, -1.4], 38), P7(3.38, [1.15, 0.8, 0.55], [-0.9, 0.9, -1.4], 38)], { dof: 0.9 }), light: GLOW });
shot('35 The bunny sways', 87.2, 89.46, { cast: { holly: holly(H0, { rot: [0, 0.35, 0], gaze: look(['bun', 0]), mood: mood(['affection', 0]) }), leo: leo(L0, { rot: [0, -0.3, 0], gaze: look(['bun', 0]), mood: mood(['delight', 0]) }), bun: bun(B0, { rot: [0, 0.1, 0], gaze: look(['front', 0]), actions: [{ move: 'sway', at: 0.2, seconds: 2.1, repeats: 2 }], lean: [0, 1, 2, 3].map((k) => ({ t: r2(0.3 + k * BEAT), a: k % 2 ? 0.9 : -0.9, ease: 0.65 })) }) }, house: cabin, cam: PATH([P7(0, [0.15, 0.75, 0.85], [0.15, 0.5, -0.8], 34), P7(2.26, [0.15, 0.75, 0.75], [0.15, 0.5, -0.8], 34)], { dof: 0.9 }), light: GLOW });
shot('36 Holly hums, eyes open', 89.46, 91.1, { cast: { leo: leo(L0, { rot: [0, -0.3, 0], gaze: look(['holly', 0]), mood: mood(['delight', 0]) }), bun: bun(B0, { rot: [0, 0.1, 0], gaze: look(['holly', 0]) }), holly: holly(H0, { rot: [0, 0.15, 0], gaze: look(['front', 0]), mood: mood(['calm', 0]) }) }, house: cabin, cam: PATH([P7(0, [-0.95, 0.75, 0.2], [-0.45, 0.7, -0.95], 28), P7(1.64, [-0.9, 0.75, 0.2], [-0.45, 0.7, -0.95], 28)], { dof: 1.4 }), light: GLOW });
shot('37 You sway, Leo sways big', 91.1, 92.3, { cast: { bun: bun(B0, { rot: [0, 0.1, 0], gaze: look(['holly', 0]) }), holly: holly([-0.45, 0, -0.95], { rot: [0, -0.3, 0], gaze: look(['leo', 0]), actions: [A('present', 0, { hand: 'right', seconds: 1.0 })] }), leo: leo([0.3, 0, -1.0], { rot: [0, 0.2, 0], gaze: look(['holly', 0]), lean: [{ t: 0.55, a: 1.0, ease: 0.6 }, { t: 1.2, a: -1.0, ease: 0.6 }] }) }, house: cabin, cam: PATH([P7(0, [-1.45, 1.0, 0.75], LSW[1], 34), P7(1.2, [-1.4, 1.0, 0.7], LSW[1], 34)], { dof: 0.9 }), light: GLOW });
const SWAY = (late, amp = 1) => [0, 1, 2, 3, 4].map((k) => ({ t: r2(0.3 + late + k * BEAT * 2), a: (k % 2 ? 1 : -1) * amp, ease: r2(1.0 + late) }));
shot('38 All four sway together', 92.3, 95.74, { cast: { holly: holly(H0, { rot: [0, 0.15, 0], gaze: look(['front', 0]), lean: SWAY(0), mood: mood(['joy', 0]), actions: [A('present', 0.0, { hand: 'right', seconds: 1.3 })] }), leo: leo(L0, { rot: [0, 0.3, 0], gaze: look(['front', 0]), lean: SWAY(0.17, 0.8) }), bun: bun(B0, { rot: [0, -0.1, 0], gaze: look(['front', 0]), lean: SWAY(0.3, 1.1) }) }, house: cabin,
  cam: PATH([P7(0, [0.05, 0.95, 1.25], LS[1], 46), P7(3.44, [0.05, 0.95, 0.75], LS[1], 46)], { dof: 0.5 }), light: GLOW });
shot('39 Snow slows, the whole house', 95.74, 98.92, { cast: {}, house: { cut: [] }, flakes: { at: [0.5, 3.5, 4.5], box: [9, 7, 6], n: 60 }, cam: PATH([{ t: 0, eye: [2.0, 3.4, 6.8], look: [0.5, 3.6, -0.9], fov: 44 }, { t: 3.18, eye: [2.6, 3.8, 9.6], look: [0, 3.9, -0.9], fov: 44 }]), light: NIGHT, spill: 0.6 });
const MOON7 = [-26.5, 27.4, 79.6]; // the moon stands low in the south-south-west (oak6sky moonDir), seen from the south window
shot('40 Up to the moon, the knothole empty', 98.92, 101.74, { cast: {}, cam: PATH([{ t: 0, eye: [9, 4, -8], look: [-0.5, 5.65, -3.95], fov: 44 }, { t: 2.82, eye: [9, 4.4, -8], look: MOON7, fov: 50 }]), light: NIGHT });
const WIN7 = [[-0.26, 0, 1.40], [-0.74, 0, 1.30], [-0.5, 0, 1.18]]; // Holly, Leo, the bunny behind the round window
shot('41 The friends look up at the moon', 101.74, 105.46, { cast: { holly: holly(WIN7[0], { rot: [0, 0, 0], gaze: look([MOON7, 0.2]), mood: mood(['calm', 0]) }), leo: leo(WIN7[1], { rot: [0, 0, 0], gaze: look([MOON7, 0.2]) }), bun: bun(WIN7[2], { rot: [0, 0, 0], gaze: look([MOON7, 0.2]) }) }, house: { cut: [] },
  cam: PATH([{ t: 0, eye: [-0.55, FL + 1.2, 4.0], look: [-0.5, FL + 1.05, 1.7], fov: 34 }, { t: 3.7, eye: [-0.55, FL + 1.2, 3.8], look: [-0.5, FL + 1.05, 1.7], fov: 34 }], { dof: 0.9 }), light: NIGHT });
shot('42 Four in the circle, robin on the bunny', 105.46, 108.8, { cast: { holly: holly(WIN7[0], { rot: [0, 0, 0], gaze: look([MOON7, 0], ['front', W(31, 3) - 105.46]), mood: mood(['calm', 0, 2], ['joy', 2]) }), leo: leo(WIN7[1], { rot: [0, 0, 0], gaze: look([MOON7, 0], ['front', W(31, 3) - 105.46]) }), bun: bun(WIN7[2], { rot: [0, 0, 0], gaze: look([MOON7, 0], ['front', W(31, 3) - 105.46]) }) }, house: { cut: [] },
  cam: PATH([{ t: 0, eye: [-0.55, FL + 1.2, 4.0], look: [-0.5, FL + 1.05, 1.7], fov: 34 }, { t: 3.34, eye: [-0.55, FL + 1.2, 3.0], look: [-0.5, FL + 1.05, 1.7], fov: 32 }], { dof: 0.9 }), light: NIGHT });
shot('43 Crane back and up to the moon', 108.8, END, { cast: { holly: holly(WIN7[0], { rot: [0, 0, 0], gaze: look(['front', 0]) }), leo: leo(WIN7[1], { rot: [0, 0, 0], gaze: look(['front', 0]) }), bun: bun(WIN7[2], { rot: [0, 0, 0], gaze: look(['front', 0]) }) }, house: { cut: [] }, inGlow: 0.5, flakes: { at: [0.5, 3.5, 4.5], box: [9, 7, 6], n: 50 }, spill: 0.6,
  cam: PATH([{ t: 0, eye: [-0.55, FL + 1.2, 3.0], look: [-0.4, FL + 0.95, 1.6], fov: 40 }, { t: 3.0, eye: [5.5, 4.5, 6.5], look: [0, 3.8, 0], fov: 44 }, { t: 6.5, eye: [10.5, 7.5, -3], look: [0, 6, -1], fov: 48 }, { t: 10.38, eye: [4, 9, -13.5], look: [-2, 8.5, 6], fov: 50 }]), light: NIGHT });

// v5: the cabin is bigger, so the window moved by Dw = (-0.12, 0, +0.56): everything near the window shifts with it
const DW = [-0.12, 0.56]; const dw3 = (a) => (Array.isArray(a) && a.length === 3 && a.every((v) => typeof v === 'number') ? [r2(a[0] + DW[0]), a[1], r2(a[2] + DW[1])] : a);
for (const n of [3, 4, 24, 25, 26, 27, 28, 29, 30]) { const s = shots[n - 1];
  for (const a of s.actors) { a.pos = dw3(a.pos); if (a.motion?.to) a.motion.to = dw3(a.motion.to); for (const t of a.touch || []) if (t.p) t.p = dw3(t.p); for (const g of a.gaze || []) g.to = dw3(g.to); }
  for (const k of s.camera.keys || []) k.fit = k.fit.map(dw3); for (const k of s.camera.path6 || []) { k.eye = dw3(k.eye); k.look = dw3(k.look); }
  for (const q of s.setting.equipment) if (q.type === 'oak6flakes' || q.type === 'oak6notes') q.at = dw3(q.at); }

// v6 (user feedback on preview v5): interior close-ups are pulled back 0.4 m and widened +9 deg (fov <= 50), kept inside the room (<= 2.25 m from the centre)
const WIDEN = new Set([14, 17, 19, 20, 22, 33, 34, 35, 36, 37]);
shots.forEach((s) => { const n = +s.title.split(' ')[0]; if (!WIDEN.has(n)) return; const keys = s.camera?.path6; if (!keys) throw new Error('no path6 in shot ' + n);
  keys.forEach((k) => { const d = k.eye.map((v, i) => v - k.look[i]); const m = Math.hypot(...d); k.eye = k.eye.map((v, i) => r2(v + (d[i] / m) * 0.4)); const dx = k.eye[0], dz = k.eye[2] + 0.9, r = Math.hypot(dx, dz); if (r > 2.25) { k.eye[0] = r2(dx * 2.25 / r); k.eye[2] = r2(dz * 2.25 / r - 0.9); } k.fov = Math.min(50, k.fov + 9); }); });
// ---------- checks, then write ----------
shots.forEach((s, i) => { const n = shots[i + 1]; if (n && Math.abs(n.start_override - s.end_override) > 0.011) throw new Error(`gap after "${s.title}": ${s.end_override} -> ${n.start_override}`); });
if (shots.length !== 43) throw new Error('shots: ' + shots.length);
if (process.argv[2] === '--json') fs.writeFileSync(process.argv[3], JSON.stringify(shots));
else if (process.argv[2] === '--dry') console.log(shots.map((s, i) => `${i + 1} ${s.start_override}-${s.end_override} ${s.title}`).join('\n'));
else {
  await call('PUT', `/api/episodes/${EP}/look`, { sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_card: false, end_card: false, karaoke: true, fade_in_out: true, watermark: false, lettering: 'none' }); // preview only: no intro, end card, lettering or watermark
  await call('PUT', `/api/cards/${HOLLY}`, { usages: L.map((l) => l.i) }); // Holly sings every line
  await call('PUT', `/api/cards/${LEO}`, { usages: [] }); // Leo listens: the voice measurement found a single voice on every line
  await call('PUT', `/api/cards/${BUN}`, { usages: [] });
  const scene = await call('GET', `/api/episodes/${EP}/scene`);
  for (const s of scene.shots || []) await call('DELETE', `/api/scene-shots/${s.id}`);
  for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
  console.log(`${shots.length} shots written`);
}
