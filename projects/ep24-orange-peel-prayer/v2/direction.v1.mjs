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
const leo = (pos, o = {}) => ({ card_id: LEO, pos, scale: 0.66, toon: 'sunny6', listen: 0.15, warm: true, sing5: false, ...o }); // Leo listens (voice measurement: one voice)
const bun = (pos, o = {}) => ({ card_id: BUN, pos, scale: 0.7, face: 'eyes', warm: true, bunny6: true, ...o });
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
const ROBIN_SIT = [-1.5, 3.05 + 0.1, 0.45];
const BUNX = [0.55, 0, 0.45]; // where the bunny stands in the closing circle (head top = BUNX + 0.8 m)
const robinKeys = [
  { t: -10, p: [-0.5, 5.4, -2.2], ry: 0 }, { t: 59.5, p: [-0.5, FL + 0.62, 1.45], ry: Math.PI, fly: true, dur: 1.4 },
  { t: 72.8, p: [-0.45, FL + 0.62, 0.95], ry: 0.15, fly: true, dur: 0.55 }, { t: 81.6, p: ROBIN_SIT, ry: 0.5, fly: true, dur: 1.5 },
  { t: 107.64, p: [BUNX[0], FL + 0.82, BUNX[2]], ry: 0.2, fly: true, dur: 1.5 },
];
const shots = [];
/** shot(title, t0, t1, o): o = {house, gate, lift, ribbon, bow, robin, cast, cam, light, flakes, notes, wood} */
const shot = (title, t0, t1, o) => {
  const rel = (t) => r2(t - t0); const names = Object.keys(o.cast || {});
  const walk = (x) => { if (Array.isArray(x)) return x.map(walk); if (!x || typeof x !== 'object') return x; return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ['a', 'who', 'to'].includes(k) && typeof v === 'string' && names.includes(v) ? names.indexOf(v) : walk(v)])); };
  const castList = Object.values(o.cast || {});
  const items = [
    { type: 'oak6sky', move: true, t0, aurora: AUR, moon: MOONK }, ...(o.wood === false ? [] : [{ type: 'oak6wood', move: true }]),
    { type: 'oak6oak', move: true, glow: [[rel(45.03 - 1), 0.0], [rel(46.0), 1.0], [rel(60), 1.0]] },
    { type: 'oak6house', move: true, win: { open: { at: rel(71.58), dur: 1.2, deg: 78 } }, door: { open: { at: rel(19.3), dur: 1.2, deg: 100 } }, cord: { at: rel(38.68) }, glow: [[rel(0), 0.7], [rel(40.62), 1.0]], spill: o.spill ?? 0.35, inGlow: o.inGlow ?? 0, ...o.house },
    { type: 'oak6gate', move: true, swing: { at: rel(18.26), deg: 38, dur: 1.2 }, bell: [rel(18.4)], lamp: [[rel(0), 0.5], [rel(18.3), 0.5], [rel(19.2), 1.0]], ...o.gate },
    { type: 'oak6lift', move: true, show: rel(24.2), rise: [[rel(24.22), 1.4], [rel(25.88), 0], [rel(27.9), 0], [rel(31.8), 2.42]], ...o.lift },
    { type: 'oak6fir', move: true, wake: { at: rel(38.68), dur: 1.9 } },
  ];
  if (o.ribbon !== false) items.push({ type: 'oak6ribbon', move: true, len: [[rel(0), 0.01], [rel(49.5), 0.01], [rel(52.44), 0.9], [rel(56.38), 0.9], [rel(56.9), 0.01]], wrap: [[rel(54.2), 0], [rel(56.38), 1]], ...o.ribbon });
  items.push({ type: 'oak6bow', move: true, at: rel(56.38), dur: 1.26 }, { type: 'oak6robin', move: true, size: 1.3, keys: robinKeys.map((k) => ({ ...k, t: rel(k.t) })), sleep: [rel(-10), rel(45.03)], taps: [61.38, 62.06].map(rel), chirp: [82.93, 83.61, 86.28, 82.6, 82.9].map(rel), sing: [[rel(83.9), rel(87.2)]], tilt: [{ t: rel(6.17), a: 0.3 }, { t: rel(8.0), a: 0 }], perch: [{ actor: names.indexOf('bun'), from: rel(107.64 + 0.2), to: rel(119.5), bone: 'head', off: [0, 0.22, 0] }].filter((q) => q.actor >= 0), ...o.robin });
  if (o.notes) items.push({ type: 'oak6notes', move: true, at: o.notes.at, from: rel(o.notes.from), to: rel(o.notes.to) });
  if (o.flakes) items.push({ type: 'oak6flakes', move: true, at: o.flakes.at, box: o.flakes.box || [6, 5, 6], n: o.flakes.n || 45, speed: [[0, 0.35], [rel(96.5), 0.35], [rel(97.5), 0.15]] });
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
const rising = (t0) => ({ equip: 5, seat: 'a', yaw: 0.6, lift: 0.04 });
const SIT = { move: 'sitRelax', at: 0, seconds: 90, hold: true };
const DOWN = 3.0; // outside camera distances come from the fit

// ===================== 1 Opening 0-10.26 =====================
shot('1 Bunny walks toward the glow', 0, 3.47, { cast: { bun: bun([4.0, 0, 4.85], { motion: { type: 'path', to: GATEF, start: 0.2, end: 3.47 }, rot: [0, -2.5, 0], face_travel: true, shiver6: [0, 31.3], gaze: look([[0, 3.6, -1], 0]), mood: mood(['sad', 0]) }) },
  house: { cut: [], inGlow: 0 }, cam: cam([K(0, [...full('bun'), [2.6, 0, 3.6], [-1, 3.5, 1]], { yaw: 0.65, elev: 0.04, fov: 36 }), K(3.47, [...full('bun'), [2.4, 0, 3.6], [-0.5, 3.4, 1.2]], { yaw: 0.5, elev: 0.05 })]), light: MOON });
shot('2 Crane up the old oak', 3.47, 6.84, { cast: { bun: bun(GATEF, { rot: [0, -2.5, 0], shiver6: [0, 31.3], gaze: look([[0, 4.5, -3], 0.7]), actions: [A('lookUp', 0.7, { seconds: 2.4 })] }) },
  cam: PATH([{ t: 0, eye: [3.7, 0.5, 5.2], look: [3.0, 0.55, 3.8], fov: 40 }, { t: 3.37, eye: [2.3, 5.8, 7.6], look: [-0.2, 4.5, -1.2], fov: 46 }]), light: MOON, robin: {} });
shot('3 Two faces in the round window', 6.84, 10.26, { cast: { holly: holly(HOLLY_W, { rot: [0, 0, 0], gaze: look(['front', 0]), mood: mood(['wonder', 0, 1.6], ['happy', 1.6]), sing5: false }), leo: leo(LEO_W, { rot: [0, 0, 0], gaze: look(['front', 0.4]), mood: mood(['wonder', 0]) }) },
  house: { cut: [] }, inGlow: 0.5, cam: cam([K(0, [[-1.1, FL + 0.6, 1.3], [0.15, FL + 1.75, 1.3], ...face('holly'), ...face('leo')], { yaw: 0.08, elev: 0.03, fov: 34, side: 0.1 }), K(3.4, [[-1.05, FL + 0.65, 1.3], [0.1, FL + 1.7, 1.3], ...face('holly'), ...face('leo')], { yaw: 0.04, elev: 0.03, fov: 34, zoom: 0.93 })]), light: MOON });
// ===================== 2 Gate 10.26-21.7 (verse 1) =====================
shot('4 Snow on the glass, a palm on the window', 10.26, 13.55, { wood: false, cast: { holly: holly([0.0, 0, 0.55], { rot: [0, 2.7, 0], gaze: look([[WIN[0], WIN[1], 1.2], 0], ['leo', 2.4]), mood: mood(['wonder', 0, 1.8], ['happy', 1.8]) }),
    leo: leo(LEO_W, { rot: [0, 0, 0], gaze: look([[WIN[0], WIN[1], 1.2], 0], ['front', 3]), mood: mood(['wonder', 0, 1.6], ['delight', 1.6]), touch: [{ from: r2(W(0, 3) - 10.26), to: r2(W(0, 4) - 10.26 + 1.1), hand: 'left', p: [-0.66, FL + 0.82, 1.18], short: 0.95 }] }) },
  flakes: { at: [-0.5, FL + 1.2, 1.7], box: [1.4, 1.4, 0.4], n: 30 }, house: { cutaway: true }, cam: cam([K(0, [...mid('holly'), ...mid('leo'), [-0.5, FL + 1.8, 1.25]], { yaw: 3.14 + 0.55, elev: 0.04, fov: 34 }), K(3.29, [...mid('holly'), ...mid('leo')], { yaw: 3.14 + 0.4, elev: 0.04, zoom: 0.95 })]), light: HONEY });
shot('5 Stars through the window, Holly points', 13.55, 16.36, { cast: { holly: holly([0.1, 0, 0.45], { rot: [0, -0.3, 0], gaze: look([[-0.3, FL + 3.0, 3.5], 0]), mood: mood(['wonder', 0]), actions: [A('point', W(1, 3) - 13.55 - 0.1, { hand: 'right', points: 1, seconds: 1.6 })] }) },
  house: { cut: [] }, cam: cam([K(0, [[-1.1, FL + 0.6, 1.3], [0.15, FL + 1.75, 1.3], [-0.5, FL + 3.0, 2.0], ...face('holly')], { yaw: 0.2, elev: -0.1, fov: 40, side: 0.1 }), K(2.8, [[-1.1, FL + 0.6, 1.3], [0.15, FL + 1.75, 1.3], [-0.5, FL + 3.0, 2.0]], { yaw: 0.1, elev: -0.05, fov: 40, zoom: 0.97 })]), light: MOON });
shot('6 Bunny nudges the gate', 16.36, 18.84, { cast: { bun: bun(GATEF, { rot: [0, -2.6, 0], shiver6: [0, 31.3], gaze: look([[2.9, 0.3, 3.5], 0]), touch: [{ from: r2(17.9 - 16.36), to: r2(18.9 - 16.36), hand: 'right', p: [3.0, 0.22, 3.75], short: 0.9 }], mood: mood(['sad', 0]) }) },
  cam: PATH([{ t: 0, eye: [4.7, 3.3, 4.9], look: [3.2, 0.45, 4.0], fov: 36 }, { t: 2.48, eye: [4.6, 3.2, 4.8], look: [3.2, 0.4, 4.0], fov: 32 }]), light: MOON });
shot('7 The children step out and wave', 18.84, 21.7, { cast: { holly: holly([0.9, 0, 0.9], { motion: { type: 'path', to: [1.85, 0, 1.9], start: 0.2, end: 2.7 }, rot: [0, 0.8, 0], face_travel: false, gaze: look(['front', 0]), actions: [A('wave', W(3, 4) - 18.84 - 0.3, { hand: 'right', waves: 2, seconds: 1.4 })], mood: mood(['excitement', 0]) }),
    leo: leo([0.6, 0, 0.6], { motion: { type: 'path', to: [1.6, 0, 1.6], start: 0.2, end: 2.7 }, rot: [0, 0.8, 0], face_travel: false, gaze: look(['front', 0]), actions: [A('wave', W(3, 4) - 18.84 - 0.15, { hand: 'left', waves: 2, seconds: 1.4 })], mood: mood(['delight', 0]) }),
    bun: bun([3.1, 0, 3.55], { motion: { type: 'path', to: BASK, start: 0.3, end: 2.3 }, rot: [0, 2.9, 0], shiver6: [0, 31.3], face_travel: false }) },
  house: { cutaway: false }, cam: PATH([{ t: 0, eye: [5.6, 1.3, 6.6], look: [1.7, FL + 0.6, 1.7], fov: 42 }, { t: 2.86, eye: [5.4, 1.4, 6.8], look: [1.9, FL + 0.6, 1.9], fov: 42 }]), light: MOON });
// ===================== 3 Bunny 21.7-31.8 =====================
shot('8 The little bunny, close', 21.7, 24.22, { cast: { bun: bun(BASK, { rot: [0, 0.3, 0], shiver6: [0, 31.3], gaze: look([[2.3, FL + 0.9, 2.4], 0], ['front', W(4, 2) - 21.7 + 0.2]), mood: mood(['shy', 0, 2], ['happy', 2]) }) },
  cam: cam([K(0, face('bun'), { yaw: 0.35, elev: 0.15, fov: 28, min: 0.6, bottom: 0.3 }), K(2.5, face('bun'), { yaw: 0.25, elev: 0.15, fov: 28, zoom: 0.95 })], { dof: 1.4 }), light: MOON });
shot('9 Head, toe, the basket lands', 24.22, 26.56, { cast: { bun: bun(BASK, { rot: [0, 0.2, 0], shiver6: [0, 31.3], gaze: look(['front', 0], [[3.1, 0.05, 3.7], W(5, 5) - 24.22 - 0.1]), actions: [A('pawRaise', W(5, 2) - 24.22 - 0.2, { hand: 'right', seconds: 1.0 })] }) },
  lift: { rise: [[0, 1.5], [1.66, 0]] }, cam: cam([K(0, [...full('bun'), [3.15, 0, 3.0], [3.15, 1.6, 3.0]], { yaw: 0.45, elev: 0.06, fov: 36 }), K(2.3, [...full('bun'), [3.15, 0, 3.0], [3.15, 1.0, 3.0]], { yaw: 0.4, elev: 0.06 })]), light: MOON });
shot('10 Come, Leo takes the rope', 26.56, 28.26, { cast: { holly: holly(RAILP.holly, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), actions: [A('present', W(6, 0) - 26.56, { hand: 'left', seconds: 1.4 })], mood: mood(['excitement', 0]) }),
    leo: leo(RAILP.leo, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), touch: pull(27.3, 80, 0).slice(0, 1).map((t) => ({ ...t, from: 0.7 })) }),
    bun: bun([3.15, 0, 3.0], { rot: [0, 2.6, 0], ride: rising(), actions: [SIT], shiver6: [0, 31.3] }) }, lift: { rise: [[0, 0], [1.7, 0]] },
  cam: cam([K(0, [...full('holly'), ...full('leo'), [3.15, 2.4, 3.0], [3.15, FL + 0.8, 3.0]], { yaw: 0.9, elev: 0.1, fov: 38 }), K(1.7, [...full('holly'), ...full('leo'), [3.15, FL, 3.0]], { yaw: 0.85, elev: 0.1 })]), light: MOON });
shot('11 Hand over hand, up it goes', 28.26, 29.9, { cast: { holly: holly(RAILP.holly, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), touch: pull(28.26, 31.8).map((t) => ({ ...t, from: 0, to: 60 })).slice(0, 1) }),
    leo: leo(RAILP.leo, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), touch: pull(28.26, 31.8, -1).map((t) => ({ ...t, from: 0, to: 60 })) }),
    bun: bun([3.15, 0, 3.0], { rot: [0, 2.6, 0], ride: rising(), actions: [SIT], shiver6: [0, 31.3] }) }, lift: { rise: [[0, 0.3], [1.6, 0.95]] },
  cam: cam([K(0, [[3.15, 0.0, 3.0], [3.15, 1.9, 3.0], ...full('leo')], { yaw: 0.3, elev: -0.02, fov: 42 }), K(1.64, [[3.15, 0.5, 3.0], [3.15, 2.2, 3.0]], { yaw: 0.3, elev: 0.0, fov: 42 })]), light: MOON });
shot('12 Bunny rises, snow shaken off', 29.9, 31.8, { cast: { holly: holly(RAILP.holly, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), mood: mood(['joy', 0]), touch: [{ from: 0, to: 60, hand: 'left', p: [2.6, FL + 0.5, 2.55], short: 0.9 }] }),
    leo: leo(RAILP.leo, { rot: [0, 1.0, 0], gaze: look(['bun', 0]), touch: pull(29.9, 31.8, 1).map((t) => ({ ...t, from: 0, to: 60 })) }),
    bun: bun([3.15, 0, 3.0], { rot: [0, 2.6, 0], ride: rising(), actions: [SIT, A('shake', W(7, 4) - 29.9 - 0.1, { shakes: 1, seconds: 0.9 })], shiver6: [0, 31.3] }) }, lift: { rise: [[0, 1.0], [1.9, 2.42]] },
  cam: cam([K(0, [[3.15, FL, 3.0], [3.15, FL + 1.0, 3.0], ...face('holly')], { yaw: 0.9, elev: 0.08, fov: 36 }), K(1.9, [[3.15, FL, 3.0], [3.15, FL + 1.0, 3.0], ...face('holly')], { yaw: 0.85, elev: 0.1 })]), light: MOON });
// ===================== 4 Chorus 1 "Welcome" 31.8-48.56 =====================
const IN1 = { holly: [-0.8, 0, 0.1], bun: [-0.1, 0, 0.35], leo: [-1.05, 0, 0.9] };
const cabin = { cutaway: true, keep: [] };
shot('13 Welcome: the round room', 31.8, 35.14, { cast: { holly: holly([0.1, 0, 0.55], { motion: { type: 'path', to: IN1.holly, start: 0.2, end: 2.6 }, rot: [0, 0.7, 0], face_travel: false, gaze: look(['bun', 0], [[-1.6, FL + 0.7, 0.4], W(9, 1) - 31.8]), mood: mood(['happy', 0]), touch: [{ from: r2(W(8, 3) - 31.8 - 0.2), to: r2(W(8, 4) - 31.8 + 0.6), hand: 'left', p: [-0.9, FL + 0.12, -0.1], short: 0.95 }] }),
    bun: bun([0.7, 0, 0.9], { motion: { type: 'path', to: IN1.bun, start: 0.4, end: 3.0 }, rot: [0, -2.2, 0], face_travel: true, gaze: look([[IN1.holly[0], 0.8, 0.1], 0]) }),
    leo: leo(IN1.leo, { rot: [0, 0.4, 0], gaze: look(['holly', 0]) }) }, house: cabin,
  cam: cam([K(0, [...full('holly'), ...full('bun'), [-1.6, FL, 0.4], [-1.6, FL + 1.0, 0.4]], { yaw: 0.7, elev: 0.1, fov: 46 }), K(3.34, [...full('holly'), ...full('bun'), [-1.6, FL, 0.4], [-1.6, FL + 1.0, 0.4]], { yaw: 0.95, elev: 0.1, fov: 46 })], { dof: 0.5 }), light: HONEY });
shot('14 You and me, ears lift a little', 35.14, 37.84, { cast: { holly: holly(IN1.holly, { rot: [0, 0.5, 0], gaze: look(['bun', 0]), mood: mood(['affection', 0]), touch: [{ from: r2(W(9, 3) - 35.14 - 0.25), to: r2(W(9, 3) - 35.14 + 0.8), hand: 'left', a: 'bun', bone: 'lShoulder', d: [0, 0.1, 0.1], short: 0.9 }, { from: r2(W(9, 5) - 35.14 - 0.3), to: 60, hand: 'right', self: [0.03, 0.57, 0.12], short: 0.9 }] }),
    bun: bun(IN1.bun, { rot: [0, -0.4, 0], gaze: look(['holly', 0]) }) }, house: cabin, cam: cam([K(0, [...mid('holly'), ...mid('bun')], { yaw: 0.55, elev: 0.06, fov: 34 }), K(2.7, [...mid('holly'), ...mid('bun')], { yaw: 0.45, elev: 0.06, fov: 34 })]), light: HONEY });
shot('15 Leo pulls the cord, the lights wake', 37.84, 40.54, { cast: { leo: leo([-0.35, 0, 0.8], { rot: [0, -0.2, 0], gaze: look([[-0.55, FL + 0.6, 0.75], 0], [[-1.6, FL + 0.7, 0.4], 1.4]), touch: [{ from: 0.2, to: r2(W(10, 2) - 37.84 + 0.4), hand: 'right', p: [-0.55, FL + 0.55, 0.75], short: 0.95 }], mood: mood(['excitement', 0]) }),
    bun: bun([-0.9, 0, 0.9], { rot: [0, 0.3, 0], gaze: look([[-1.6, FL + 0.7, 0.4], 0.5]) }) }, house: cabin, cam: cam([K(0, [[-1.6, FL, 0.4], [-1.6, FL + 0.9, 0.4], ...full('leo'), ...full('bun')], { yaw: 0.5, elev: 0.05, fov: 40 }), K(2.7, [[-1.6, FL, 0.4], [-1.6, FL + 0.9, 0.4], ...full('leo'), ...full('bun')], { yaw: 0.4, elev: 0.05, fov: 40, zoom: 0.96 })]), light: HONEY });
const three = (hp, bp, lp, yaw, c = {}) => ({ cast: { holly: holly(hp, { rot: [0, 0.2, 0], gaze: look(['front', 0]), mood: mood(['joy', 0]), ...c.h }), leo: leo(lp, { rot: [0, 0.35, 0], gaze: look(['front', 0]), ...c.l }), bun: bun(bp, { rot: [0, 0, 0], gaze: look(['front', 0]), ...c.b }) } });
shot('16 Come and see: arms open', 40.54, 42.2, { ...three([-0.75, 0, 0.3], [0.0, 0, 0.5], [-1.2, 0, 0.7], 0, { h: { actions: [A('present', 0.1, { hand: 'right', seconds: 1.4 })] }, l: { actions: [A('present', 0.2, { hand: 'left', seconds: 1.4 })] } }), house: cabin, cam: cam([K(0, [...full('holly'), ...full('leo'), ...full('bun')], { yaw: 0.0 - 0.3, elev: -0.05, fov: 40 }), K(1.66, [...full('holly'), ...full('leo'), ...full('bun')], { yaw: -0.25, elev: -0.05, fov: 40 })]), light: GLOW });
shot('17 Joy: the ears spring up', 42.2, 45.03, { cast: { holly: holly([-0.45, 0, 0.35], { rot: [0, 0.3, 0], gaze: look(['front', 0]), mood: mood(['joy', 0]), touch: [{ from: 0.8, to: 60, hand: 'right', a: 'bun', bone: 'rShoulder', d: [0, 0.05, 0.1], short: 0.9 }] }), bun: bun([0.0, 0, 0.45], { rot: [0, 0.1, 0], gaze: look(['front', 0]), mood: mood(['joy', 0.1]) }) }, house: cabin,
  cam: cam([K(0, [...face('holly'), ...face('bun')], { yaw: 0.15, elev: 0.02, fov: 30 }), K(2.8, [...face('holly'), ...face('bun')], { yaw: 0.05, elev: 0.02, fov: 30, zoom: 0.96 })], { dof: 1.5 }), light: GLOW });
shot('18 The glow reaches the knothole', 45.03, 46.8, { cast: {}, cam: PATH([{ t: 0, eye: [-1.0, 7.7, 1.3], look: [-0.5, 5.4, -2.25], fov: 24 }, { t: 1.77, eye: [-0.8, 7.5, 0.6], look: [-0.5, 5.4, -2.25], fov: 20 }], { dof: 1.2 }), light: AURORA, inGlow: 0 });
shot('19 The bunny decides', 46.8, 48.56, { cast: { bun: bun([-0.1, 0, 0.45], { rot: [0, 0.2, 0], gaze: look([[0, 0.55, 0.45], 0], [[-0.6, 0.9, 0.3], 0.7], ['front', 1.3]), mood: mood(['curious', 0]) }), holly: holly([-0.8, 0, 0.2], { rot: [0, 0.6, 0], gaze: look(['bun', 0]) }) }, house: cabin, cam: cam([K(0, [...mid('bun'), ...face('holly')], { yaw: 0.35, elev: 0.04, fov: 32 }), K(1.76, [...mid('bun'), ...face('holly')], { yaw: 0.3, elev: 0.04, fov: 32 })]), light: AURORA });
// ===================== 5 Ribbon 48.56-59.82 =====================
const BHAND = [{ from: -10, actor: 'bun', hand: 'r', off: [0.0, 0.0, 0.0] }];
const ribbonSpec = (aEnd, bEnd) => ({ A: aEnd, B: bEnd });
const R_BUN = [{ from: -999, actor: 'bun', hand: 'r', off: [0, 0.02, 0.04] }];
shot('20 The ribbon is held out', 48.56, 51.42, { cast: { bun: bun([-0.2, 0, 0.5], { rot: [0, 0.15, 0], gaze: look(['front', 0]), touch: [{ from: 0, to: 60, hand: 'right', self: [0.1, 0.42, 0.34], short: 0.9 }, { from: 0, to: 60, hand: 'left', self: [0.1, 0.42, 0.34], short: 0.9 }] }), holly: holly([-0.8, 0, 0.3], { rot: [0, 0.4, 0], gaze: look(['bun', 0]) }) }, house: cabin,
  ribbon: { A: R_BUN, B: R_BUN, len: [[0, 0.01]] }, cam: cam([K(0, [...mid('bun'), [-0.2, FL + 0.5, 1.0]], { yaw: 0.3, elev: -0.05, fov: 32 }), K(2.86, [...mid('bun')], { yaw: 0.2, elev: -0.05, fov: 32, zoom: 0.95 })]), light: AURORA });
shot('21 Red ribbon, long and soft', 51.42, 53.74, { cast: { bun: bun([-0.2, 0, 0.5], { rot: [0, 0.35, 0], gaze: look(['holly', 0]), touch: [{ from: 0, to: 60, hand: 'right', self: [0.1, 0.42, 0.34], short: 0.9 }] }),
    holly: holly([-0.8, 0, 0.35], { motion: { type: 'path', to: [-1.4, 0, 0.35], start: 0.3, end: 2.0 }, rot: [0, 0.6, 0], face_travel: false, gaze: look(['bun', 0]), touch: [{ from: 0.1, to: 60, hand: 'left', p: [-0.95, FL + 0.55, 0.35], short: 0.9 }] }), leo: leo([-0.9, 0, 1.0], { rot: [0, 0.3, 0], gaze: look(['holly', 0]), mood: mood(['wonder', 0]) }) }, house: cabin,
  ribbon: { A: R_BUN, B: [{ from: -999, actor: 'holly', hand: 'l', off: [0, 0, 0.02] }] }, cam: cam([K(0, [...full('bun'), ...full('holly'), ...full('leo')], { yaw: 0.9, elev: 0.03, fov: 40 }), K(2.3, [...full('bun'), ...full('holly'), ...full('leo')], { yaw: 0.8, elev: 0.03, fov: 40 })]), light: AURORA });
shot('22 Tie it round the top: a bow', 53.74, 56.92, { cast: { holly: holly([-1.35, 0, 0.9], { rot: [0, -0.4, 0], gaze: look([[-1.6, FL + 0.85, 0.4], 0]), touch: [{ from: 0.2, to: 60, hand: 'left', p: [-1.55, FL + 0.8, 0.45], short: 0.9 }] }),
    bun: bun([-1.0, 0, 0.0], { rot: [0, -1.1, 0], gaze: look([[-1.6, FL + 0.85, 0.4], 0]), touch: [{ from: 0.2, to: 60, hand: 'right', p: [-1.62, FL + 0.82, 0.38], short: 0.9 }] }) }, house: cabin,
  ribbon: { A: [{ from: -999, actor: 'bun', hand: 'r', off: [0, 0, 0] }], B: [{ from: -999, actor: 'holly', hand: 'l', off: [0, 0, 0] }] }, cam: cam([K(0, [[-1.6, FL + 0.7, 0.4], ...face('holly'), ...face('bun')], { yaw: 0.2, elev: 0.28, fov: 32 }), K(3.18, [[-1.6, FL + 0.9, 0.4], ...face('holly'), ...face('bun')], { yaw: 0.1, elev: 0.28, fov: 32 })]), light: AURORA });
shot('23 Step back and see the bow', 56.92, 59.82, { cast: { holly: holly([-1.0, 0, 0.9], { rot: [0, 0.7, 0], gaze: look([[-1.6, FL + 0.84, 0.4], 0], ['front', 1.4]), mood: mood(['joy', 0]) }), leo: leo([-0.4, 0, 0.95], { rot: [0, 0.1, 0], gaze: look([[-1.6, FL + 0.84, 0.4], 0]), actions: [A('point', W(15, 4) - 56.92 - 0.1, { hand: 'left', points: 1, seconds: 1.4 })] }), bun: bun([-0.7, 0, 0.1], { rot: [0, -0.3, 0], gaze: look([[-1.6, FL + 0.84, 0.4], 0]) }) }, house: cabin,
  ribbon: { len: [[0, 0.01]] }, cam: cam([K(0, [...full('holly'), ...full('leo'), ...full('bun'), [-1.6, FL + 0.9, 0.4]], { yaw: 0.8, elev: 0.04, fov: 44 }), K(2.9, [...full('holly'), ...full('leo'), [-1.6, FL + 1.1, 0.4], [-1.0, FL + 1.1, 0.0], [WIN[0], WIN[1] + 0.6, 1.25]], { yaw: 0.6, elev: 0.18, fov: 46 })], { dof: 0.5 }), light: AURORA });
// ===================== 6 Robin 59.82-70.52 =====================
const AT_WIN = { holly: [-0.1, 0, 0.55], leo: [-0.85, 0, 0.55], bun: [0.45, 0, 0.6] };
shot('24 The robin taps the glass', 59.82, 62.6, { wood: false, cast: { holly: holly(AT_WIN.holly, { rot: [0, 2.8, 0], gaze: look([[-0.48, FL + 0.78, 1.5], 0]), mood: mood(['wonder', 0]) }), leo: leo(AT_WIN.leo, { rot: [0, -0.1, 0], gaze: look([[-0.48, FL + 0.78, 1.5], 0]) }) }, house: { cutaway: true }, spill: 0,
  cam: cam([K(0, [...face('holly'), ...face('leo'), [-0.48, FL + 0.62, 1.45]], { yaw: 3.14 + 0.7, elev: 0.05, fov: 32 }), K(2.78, [...face('holly'), ...face('leo'), [-0.48, FL + 0.62, 1.45]], { yaw: 3.14 + 0.6, elev: 0.05, fov: 32 })]), light: AURORA });
shot('25 Who is it? Leo shrugs', 62.6, 65.1, { wood: false, cast: { holly: holly(AT_WIN.holly, { rot: [0, 2.9, 0], gaze: look(['leo', 0], ['bun', 1.4]), mood: mood(['curious', 0]) }), leo: leo(AT_WIN.leo, { rot: [0, 0.3, 0], gaze: look([[-0.48, FL + 0.78, 1.4], 0], ['holly', 1.0]), actions: [A('shrug', W(17, 0) - 62.6 - 0.1, { seconds: 1.2 })].filter(() => false), mood: mood(['curious', 0]) }), bun: bun(AT_WIN.bun, { rot: [0, -0.5, 0], gaze: look([[-0.48, FL + 0.78, 1.4], 0]) }) }, house: { cutaway: true, keep: [] }, spill: 0,
  cam: cam([K(0, [...mid('holly'), ...mid('leo'), ...mid('bun')], { yaw: 3.14 - 0.2, elev: 0.04, fov: 38 }), K(2.5, [...mid('holly'), ...mid('leo'), ...mid('bun')], { yaw: 3.14 - 0.3, elev: 0.04, fov: 38 })]), light: AURORA });
shot('26 Tiny wings: Holly shows how small', 65.1, 67.88, { wood: false, cast: { holly: holly([-0.3, 0, 0.5], { rot: [0, 2.5, 0], gaze: look([[-0.48, FL + 0.78, 1.4], 0], ['front', 1.6]), mood: mood(['wonder', 0]), actions: [A('present', W(18, 2) - 65.1 - 0.1, { hand: 'right', seconds: 1.4 })] }) }, house: { cutaway: true }, spill: 0,
  cam: cam([K(0, [...face('holly'), [-0.48, FL + 0.62, 1.45]], { yaw: 3.14 + 1.0, elev: 0.04, fov: 32 }), K(2.78, [...face('holly'), [-0.48, FL + 0.62, 1.45]], { yaw: 3.14 + 0.9, elev: 0.04, fov: 32 })]), light: AURORA });
shot('27 Peeking in, me too', 67.88, 70.52, { cast: { holly: holly([-0.35, 0, 0.7], { rot: [0, 0.3, 0], gaze: look([[-0.48, FL + 0.7, 1.45], 0]), mood: mood(['affection', 0]), touch: [{ from: r2(W(19, 3) - 67.88 - 0.3), to: 60, hand: 'right', self: [0.03, 0.57, 0.12], short: 0.9 }] }) }, house: { cut: [] }, inGlow: 0.3,
  cam: cam([K(0, [...face('holly'), [-0.48, FL + 0.62, 1.55]], { yaw: -0.6, elev: 0.04, fov: 30 }), K(2.64, [...face('holly'), [-0.48, FL + 0.62, 1.55]], { yaw: -0.55, elev: 0.04, fov: 30 })], { dof: 1.4 }), light: AURORA });
// ===================== 7 Chorus 2 "Open the window" 70.52-83.82 =====================
shot('28 The latch, the window opens', 70.52, 73.64, { wood: false, cast: { holly: holly([-0.15, 0, 0.55], { rot: [0, 2.8, 0], gaze: look([[-0.48, FL + 0.9, 1.25], 0], ['front', 2.2]), touch: [{ from: r2(W(20, 2) - 70.52 - 0.5), to: r2(W(20, 2) - 70.52 + 0.9), hand: 'left', p: [0.0 - 0.38, FL + 1.1, 1.15], short: 0.95 }], mood: mood(['joy', 0]) }) }, house: { cutaway: true }, spill: 0, flakes: { at: [-0.48, FL + 1.2, 1.0], box: [1.2, 1.4, 1.0], n: 14 },
  cam: cam([K(0, [...mid('holly'), [-0.48, FL + 0.62, 1.1], [-0.48, FL + 1.7, 1.1]], { yaw: 3.14 - 0.5, elev: 0.04, fov: 36 }), K(3.1, [...mid('holly'), [-0.48, FL + 0.62, 1.1], [-0.48, FL + 1.7, 1.1]], { yaw: 3.14 - 0.4, elev: 0.04, fov: 36 })]), light: AURORA });
shot('29 You and me, together', 73.64, 76.28, { wood: false, cast: { leo: leo([-0.85, 0, 0.55], { rot: [0, -0.2, 0], gaze: look([[-0.4, FL + 0.75, 1.0], 0]), touch: [{ from: r2(W(21, 1) - 73.64 - 0.2), to: r2(W(21, 1) - 73.64 + 0.8), hand: 'left', p: [-0.45, FL + 0.7, 0.95], short: 0.95 }, { from: r2(W(21, 4) - 73.64 - 0.3), to: 60, hand: 'right', self: [0.03, 0.55, 0.12], short: 0.9 }], mood: mood(['delight', 0]) }), bun: bun([-0.1, 0, 0.5], { rot: [0, 0.3, 0], gaze: look([[-0.4, FL + 0.75, 1.0], 0]), touch: [{ from: r2(W(21, 4) - 73.64), to: 60, hand: 'right', self: [0.05, 0.4, 0.2], short: 0.9 }] }) }, house: { cutaway: true }, spill: 0,
  cam: cam([K(0, [...mid('leo'), ...mid('bun'), [-0.45, FL + 0.7, 1.0]], { yaw: 3.14 + 0.5, elev: 0.0, fov: 38 }), K(2.64, [...mid('leo'), ...mid('bun'), [-0.45, FL + 0.7, 1.0]], { yaw: 3.14 + 0.4, elev: 0.0, fov: 38 })]), light: AURORA });
shot('30 Lights in the circle', 76.28, 77.4, { cast: { holly: holly([-0.15, 0, 0.5], { rot: [0, 0, 0], gaze: look(['front', 0]), mood: mood(['joy', 0]) }), leo: leo([-0.8, 0, 0.5], { rot: [0, 0, 0], gaze: look([[-0.5, FL + 3.0, 3.0], 0]), actions: [A('point', W(22, 1) - 76.28 - 0.1, { hand: 'left', points: 1, seconds: 1.0 })] }) }, house: { cut: [] }, inGlow: 0.35,
  cam: cam([K(0, [[-1.1, FL + 0.6, 1.3], [0.15, FL + 1.75, 1.3], ...face('holly'), ...face('leo')], { yaw: -0.15, elev: 0.04, fov: 34, side: 0.1 }), K(1.1, [[-1.1, FL + 0.6, 1.3], [0.15, FL + 1.75, 1.3]], { yaw: -0.1, elev: 0.04, fov: 34 })]), light: AURORA });
shot('31 The aurora answers the lights', 77.4, 78.92, { cast: {}, cam: PATH([{ t: 0, eye: [-0.5, 3.4, 6.0], look: [-0.3, 9, -8], fov: 52 }, { t: 1.52, eye: [-0.5, 3.4, 6.0], look: [-0.2, 12, -10], fov: 52 }]), light: AURORA, wood: true });
shot('32 Through the window into the room', 78.92, 82.31, { cast: { holly: holly([-0.8, 0, 0.0], { rot: [0, 0.3, 0], gaze: look(['front', 1.0]), mood: mood(['joy', 0]) }), leo: leo([-1.2, 0, 0.7], { rot: [0, 0.4, 0], gaze: look(['front', 1.2]), actions: [A('hop', W(23, 3) - 78.92 - 0.1, { hops: 1, seconds: 0.8 })].filter(() => true), mood: mood(['delight', 0]) }), bun: bun([-0.2, 0, 0.35], { rot: [0, 0, 0], gaze: look(['front', 1.0]), mood: mood(['joy', 0]) }) }, house: { cut: [] },
  cam: PATH([{ t: 0, eye: [-0.5, FL + 1.1, 4.0], look: [-0.5, FL + 1.0, 0.8], fov: 44 }, { t: 1.4, eye: [-0.5, FL + 1.05, 2.3], look: [-0.7, FL + 0.9, 0.3], fov: 42 }, { t: 3.39, eye: [0.6, FL + 0.95, 1.2], look: [-0.9, FL + 0.9, 0.2], fov: 40 }]), light: AURORA });
shot('33 The robin settles beside the bow', 82.31, 83.82, { cast: {}, house: { cutaway: true }, cam: cam([K(0, [[-1.9, FL + 0.7, 0.1], [-1.3, FL + 1.1, 0.7], [-1.6, FL + 0.85, 0.4]], { yaw: 0.5, elev: 0.0, fov: 24, min: 0.4 }), K(1.5, [[-1.9, FL + 0.7, 0.1], [-1.3, FL + 1.1, 0.7]], { yaw: 0.45, elev: 0.0, fov: 24, min: 0.4 })], { dof: 1.6 }), light: AURORA });
// ===================== 8 Our song 83.82-95.74, Goodnight to 119.18 =====================
shot('34 The robin sings its tune', 83.82, 87.2, { cast: { holly: holly([-0.9, 0, 0.0], { rot: [0, 0.4, 0], gaze: look([[-1.5, FL + 0.9, 0.45], 0.2], ['front', 2.0]), mood: mood(['calm', 0, 1.5], ['happy', 1.5]) }) }, house: cabin, notes: { at: [-1.45, FL + 1.1, 0.5], from: 83.9, to: 87.2 },
  cam: cam([K(0, [[-1.9, FL + 0.7, 0.0], [-1.1, FL + 1.3, 0.7], ...face('holly')], { yaw: 0.6, elev: 0.05, fov: 38 }), K(3.38, [[-1.9, FL + 0.7, 0.0], [-1.1, FL + 1.3, 0.7], ...face('holly')], { yaw: 0.5, elev: 0.05, fov: 38 })]), light: GLOW });
shot('35 The bunny sways', 87.2, 89.46, { cast: { bun: bun([-0.1, 0, 0.4], { rot: [0, 0.1, 0], gaze: look(['front', 0]), actions: [{ move: 'sway', at: 0.2, seconds: 2.1, repeats: 2 }].filter(() => true), lean: [0, 1, 2, 3].map((k) => ({ t: r2(0.3 + k * BEAT), a: k % 2 ? 0.9 : -0.9, ease: 0.65 })) }) }, house: cabin, cam: cam([K(0, full('bun'), { yaw: 0.1, elev: 0.04, fov: 34 }), K(2.26, full('bun'), { yaw: 0.0, elev: 0.04, fov: 34, zoom: 0.95 })]), light: GLOW });
shot('36 Holly hums, eyes closed', 89.46, 91.1, { cast: { holly: holly([-0.5, 0, 0.4], { rot: [0, 0.1, 0], gaze: look(['front', 0]), sleep_from: undefined, hum6: [[r2(90.36 - 89.46 - 0.3), 1.64]], touch: [{ from: 0.1, to: 60, hand: 'right', self: [0.03, 0.57, 0.12], short: 0.9 }], mood: mood(['calm', 0]) }) }, house: cabin, cam: cam([K(0, face('holly'), { yaw: 0.2, elev: 0.02, fov: 28 }), K(1.64, face('holly'), { yaw: 0.15, elev: 0.02, fov: 28, zoom: 0.96 })], { dof: 1.6 }), light: GLOW });
shot('37 You sway, Leo sways big', 91.1, 92.3, { cast: { holly: holly([-0.6, 0, 0.35], { rot: [0, -0.3, 0], gaze: look(['leo', 0]), actions: [A('present', 0, { hand: 'left', seconds: 1.0 })] }), leo: leo([-1.15, 0, 0.5], { rot: [0, 0.2, 0], gaze: look(['front', 0]), lean: [{ t: 0.55, a: 1.0, ease: 0.6 }, { t: 1.2, a: -1.0, ease: 0.6 }] }) }, house: cabin, cam: cam([K(0, [...mid('holly'), ...mid('leo')], { yaw: -0.4, elev: 0.04, fov: 36 }), K(1.2, [...mid('holly'), ...mid('leo')], { yaw: -0.35, elev: 0.04, fov: 36 })]), light: GLOW });
const SWAY = (late, amp = 1) => [0, 1, 2, 3, 4].map((k) => ({ t: r2(0.3 + late + k * BEAT * 2), a: (k % 2 ? 1 : -1) * amp, ease: r2(1.0 + late) }));
shot('38 All four sway together', 92.3, 95.74, { cast: { holly: holly([-0.35, 0, 0.35], { rot: [0, 0.15, 0], gaze: look(['front', 0]), lean: SWAY(0), mood: mood(['joy', 0]), actions: [A('present', 0.0, { hand: 'right', seconds: 1.3 })] }), leo: leo([-1.0, 0, 0.55], { rot: [0, 0.3, 0], gaze: look(['front', 0]), lean: SWAY(0.17, 0.8) }), bun: bun([0.25, 0, 0.45], { rot: [0, -0.1, 0], gaze: look(['front', 0]), lean: SWAY(0.3, 1.1) }) }, house: cabin,
  cam: cam([K(0, [...full('holly'), ...full('leo'), ...full('bun')], { yaw: 0.35, elev: 0.04, fov: 46, zoom: 1.05 }), K(3.44, [...full('holly'), ...full('leo'), ...full('bun')], { yaw: 0.1, elev: 0.04, fov: 46, zoom: 0.9 })]), light: GLOW });
shot('39 Snow slows, the whole house', 95.74, 98.92, { cast: {}, house: { cut: [] }, flakes: { at: [0.5, 3.5, 4.5], box: [9, 7, 6], n: 60 }, cam: PATH([{ t: 0, eye: [2.0, 3.4, 6.8], look: [0.5, 3.6, -0.9], fov: 44 }, { t: 3.18, eye: [2.6, 3.8, 9.6], look: [0, 3.9, -0.9], fov: 44 }]), light: NIGHT, spill: 0.6 });
shot('40 Up to the moon, the knothole empty', 98.92, 101.74, { cast: {}, cam: PATH([{ t: 0, eye: [1.5, 4.5, 9.0], look: [-0.5, 4.5, -2.5], fov: 44 }, { t: 2.82, eye: [1.5, 4.8, 9.0], look: [-8, 18, -30], fov: 50 }]), light: NIGHT });
shot('41 The friends look up at the moon', 101.74, 105.46, { cast: { holly: holly([-0.35, 0, 0.35], { rot: [0, 0, 0], gaze: look([[-8, FL + 6, -8], 0.2]), touch: [{ from: r2(103.26 - 101.74 - 0.2), to: 60, hand: 'right', a: 'bun', bone: 'rShoulder', d: [0, -0.08, -0.12], short: 0.9 }], mood: mood(['calm', 0]) }), leo: leo([-1.0, 0, 0.5], { rot: [0, 0.1, 0], gaze: look([[-8, FL + 6, -8], 0.2]), actions: [A('stretch', 1.9, { seconds: 1.4 })].filter(() => false) }), bun: bun([0.2, 0, 0.35], { rot: [0, 0.0, 0], gaze: look([[-8, FL + 6, -8], 0.2]), lean: [{ t: r2(103.26 - 101.74), a: -0.7, ease: 1.0 }] }) }, house: { cut: [] },
  cam: cam([K(0, [...full('holly'), ...full('leo'), ...full('bun'), [-0.5, FL + 0.6, 1.3], [-0.5, FL + 1.7, 1.3]], { yaw: -0.15, elev: 0.0, fov: 42 }), K(3.7, [...full('holly'), ...full('leo'), ...full('bun')], { yaw: -0.1, elev: 0.0, fov: 40, zoom: 0.94 })]), light: NIGHT });
const CIRC = { holly: [-0.2, 0, 0.55], leo: [-0.9, 0, 0.6], bun: BUNX.slice() };
shot('42 Four in the circle, robin on the bunny', 105.46, 108.8, { cast: { holly: holly(CIRC.holly, { rot: [0, 0.1, 0], gaze: look([[-8, FL + 6, -8], 0], ['front', W(31, 3) - 105.46]), mood: mood(['calm', 0, 2], ['joy', 2]) }), leo: leo(CIRC.leo, { rot: [0, 0.2, 0], gaze: look([[-8, FL + 6, -8], 0], ['front', W(31, 3) - 105.46]) }), bun: bun(CIRC.bun, { rot: [0, -0.1, 0], gaze: look([[-8, FL + 6, -8], 0], ['front', W(31, 3) - 105.46]) }) }, house: { cut: [] }, inGlow: 0.5,
  cam: cam([K(0, [[-1.2, FL + 0.6, 1.3], [0.3, FL + 1.75, 1.3], ...face('holly'), ...face('leo')], { yaw: 0.1, elev: 0.04, fov: 36, side: 0.1 }), K(3.34, [[-1.2, FL + 0.6, 1.3], [0.85, FL + 1.75, 1.3], ...face('holly'), ...face('leo'), ...face('bun'), [BUNX[0], FL + 1.15, BUNX[2]]], { yaw: 0.05, elev: 0.04, fov: 36, side: 0.08 })], { dof: 1.0 }), light: NIGHT });
shot('43 Crane back and up to the moon', 108.8, END, { cast: { holly: holly(CIRC.holly, { rot: [0, 0.1, 0], gaze: look(['front', 0]) }), leo: leo(CIRC.leo, { rot: [0, 0.2, 0], gaze: look(['front', 0]) }), bun: bun(CIRC.bun, { rot: [0, -0.1, 0], gaze: look(['front', 0]) }) }, house: { cut: [] }, inGlow: 0.5, flakes: { at: [0.5, 3.5, 4.5], box: [9, 7, 6], n: 50 }, spill: 0.6,
  cam: PATH([{ t: 0, eye: [-0.5, FL + 1.0, 3.6], look: [-0.4, FL + 0.9, 0.4], fov: 40 }, { t: 3.0, eye: [1.0, 3.6, 9.5], look: [-0.3, 3.8, -0.9], fov: 44 }, { t: 10.38, eye: [4.0, 8.5, 18.0], look: [-4, 14, -20], fov: 52 }]), light: NIGHT });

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
