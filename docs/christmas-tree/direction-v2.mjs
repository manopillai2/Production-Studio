// "What's Beneath the Christmas Tree?" — a Christmas Eve storybook in needle felt. One action per shot, on the word;
// exactly one bell, one train, one kitten; left/right mirrored for the viewer; the camera is still while the train moves.
// VERSION 2 (user review, 28 Nov): story shots, reveals, expressions, clean cuts. usage: node direction-v2.mjs [--dry]  (episode 22 only)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const SERVER = 'http://localhost:5175', EP = 22;
const call = async (m, u, b) => { const r = await fetch(SERVER + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const T = JSON.parse(fs.readFileSync(path.join(DIR, 'music/timing.json'), 'utf8'));
const BEAT = JSON.parse(fs.readFileSync(path.join(DIR, 'music/beats.json'), 'utf8')).period * 2; // the song's felt pulse (~65)
const L = T.lines, END = 117.56;
const st = (i) => L[i].start; const wt = (i, n) => L[i].words[n]?.start ?? st(i);
const r2 = (x) => +x.toFixed(2);

// ---------- cast and helpers ----------
const A = (move, at, extra = {}) => ({ move, at: r2(Math.max(0, at)), ...extra });
const hold = (move, extra = {}) => ({ move, at: 0, seconds: 30, hold: true, ...extra });
const look = (...k) => k.map(([to, t = 0]) => ({ t: r2(Math.max(0, t)), to })).sort((p, q) => p.t - q.t);
const person = (card_id, scale) => (pos, more = {}) => ({ card_id, pos, scale, mouth_style: 'lips', listen: BEAT, warm: true, ...more });
const mom = person(93, 1.035), leo = person(94, 0.653);
const kit = (pos, more = {}) => ({ card_id: 95, pos, scale: 0.34, ...more });
const TREE = [0.1, 0, -2.8];
const tree = () => ({ card_id: 96, pos: TREE, scale: 2.18 });
const ROOM = { type: 'xroom', pos: [0, 0, 0], deep: true };
const LIGHTS = { type: 'treelights', pos: TREE, r: 0.7, from: 0.5, to: 1.68, star: 1.9 };
const motes = { type: 'motes', at: [0, 1.5, -1.6], box: [4.5, 2.2, 2.4], n: 70, color: '#ffe0a0', opacity: 0.5, size: 0.02 };
const BASE = (...more) => [ROOM, LIGHTS, ...more, motes]; // extra items start at index 2
const spot = (to, on, o = {}) => ({ type: 'spotlight', from: [to[0] * 0.4, 3.4, to[2] + 1.6], to, radius: 0.55, color: '#ffe2a8', intensity: 9, cone: 0.08, on, ...o });
const stars = (at, times, o = {}) => ({ type: 'sparkles', at, times: times.map(r2), radius: 0.5, size: 0.07, ...o });
const BOX1 = (more) => ({ type: 'gift', size: [0.3, 0.23, 0.25], color: '#B3202E', ribbon: '#E8B23A', ...more });
const BOX2 = (more) => ({ type: 'gift', size: [0.36, 0.25, 0.27], color: '#2E6FA8', ribbon: '#FFF1DC', ...more });
const REST1 = [-1.05, 0, -1.75], REST2 = [1.15, 0, -1.75];
const box1Rest = () => BOX1({ pos: REST1, rot_y: 0.35 }); const box2Rest = () => BOX2({ pos: REST2, rot_y: -0.3 });
const openBox = (B, pos, rot_y = 0) => B({ pos, rot_y, open: { at: -3, dur: 0.5 } });

// framing
const full = (a) => [{ a, h: 0 }, { a, h: 1.06 }, { a, h: 0.5, d: [-0.3, 0, 0] }, { a, h: 0.5, d: [0.3, 0, 0] }];
const waist = (a) => [{ a, h: 0.4 }, { a, h: 1.08 }, { a, h: 0.62, d: [-0.26, 0, 0] }, { a, h: 0.62, d: [0.26, 0, 0] }];
const bust = (a, h = 0.55) => [{ a, h }, { a, h: 1.08 }, { a, h: 0.78, d: [-0.24, 0, 0] }, { a, h: 0.78, d: [0.24, 0, 0] }];
const K = (t, fit, o = {}) => ({ t: r2(t), fit, top: 0.07, bottom: 0.21, side: 0.05, ...o });
const cam = (keys, o = {}) => ({ preset: 'group', keys, float: 0.7, dof: 0.8, transition: 'cut', ...o });
const TREE_BOX = [[-0.4, 0.5, -2.6], [0.6, 0.5, -2.6], [0.1, 1.55, -2.7]];
const TREE_ALL = [[-0.65, 0.1, -2.6], [0.85, 0.1, -2.6], [0.1, 2.15, -2.7]];

const grade = { exposure: 1.12, sat: 1.08, contrast: 1.07, temp: 0.0, shadows: '#141a48', highlights: '#fff0d8', vignette: 0.26, bloom: 0.45, threshold: 0.84 };
const light = (o = {}) => ({ preset: 'night', grade: { ...grade, ...o.grade }, cine: { hemi: { sky: '#dfe4ff', ground: '#c08a66', i: 1.15 }, sun: { color: '#ffdcb4', i: 2.7, pos: [1.2, 2.4, 4.6] }, rim: { color: '#ffab6a', i: 1.25 }, env: 0.34, ...o.cine } });

const shots = [];
/** shot(title, line, t0, t1, equipment, cast {name: actor}, camera, lighting): names stand for actor numbers. */
const shot = (title, line, t0, t1, equipment, cast, camera, lighting = light()) => {
  const names = Object.keys(cast); const idx = (v) => (typeof v === 'string' && names.includes(v) ? names.indexOf(v) : v);
  const walk = (o) => { if (Array.isArray(o)) return o.map(walk); if (!o || typeof o !== 'object') return o; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ['a', 'who', 'to'].includes(k) ? (Array.isArray(v) ? walk(v) : idx(v)) : walk(v)])); };
  shots.push({ title, line_from: line, line_to: line, start_override: r2(t0), end_override: r2(t1), setting: { scale: 1, equipment: walk(equipment) }, actors: walk(Object.values(cast)), camera: walk(camera), lighting });
};
const rel = (t, s0) => r2(t - s0);
/** Lean left on the word "left" and right on "right" (mirrored: toward the viewer's side that is named). */
const leanLR = (i, s0, amp = 1) => [{ t: rel(wt(i, 0), s0), a: -amp, ease: 1.1 }, { t: rel(wt(i, 4), s0), a: amp, ease: 1.2 }];
/** Hands holding box n (equipment index) in front of the chest. */
const carried = (who, from = -1, to = 60, o = {}) => [{ who, from, to, y: 0.36, f: 0.31, blend: 0.5, ...o }];
const bellIn = (who, from = -1, to = 60) => [{ who, from, to, hands: 'right', x: -0.36, y: 0.64, f: 0.2, blend: 0.4 }];
const BELL = (more) => ({ type: 'bell', size: 1.25, pos: [0, 0.4, 0], ...more });

// ---------- moods, tilts and the light of each act ----------
const mood = (...k) => k.map(([m, t = 0, dur = 60]) => ({ m, t: r2(Math.max(0, t)), dur }));
const WARM = {}; // act 1: lamp and candle warmth
const MOON = { cine: { hemi: { sky: '#cfdcff', ground: '#9a7a78', i: 1.15 }, sun: { color: '#e8e8ff', i: 2.4, pos: [-2.2, 2.6, 4.2] }, rim: { color: '#7fa6ff', i: 1.9 } }, grade: { temp: -0.07, exposure: 1.1 } };
const FIRE = { cine: { hemi: { sky: '#e6dcff', ground: '#c07a52', i: 1.05 }, sun: { color: '#ffd6a6', i: 2.5, pos: [2.6, 2.0, 3.6] }, rim: { color: '#ff9a50', i: 1.8 } }, grade: { temp: 0.07 } };
const NIGHT = { cine: { hemi: { sky: '#c4d0ff', ground: '#9a705c', i: 0.95 }, sun: { color: '#ffd9b8', i: 2.0, pos: [1.2, 2.4, 4.6] }, rim: { color: '#86a4ff', i: 1.7 } }, grade: { temp: -0.03, exposure: 1.06, vignette: 0.34 } };
const lit = (act, g = {}) => light({ ...act, grade: { ...act.grade, ...g } });
const face = (a) => [{ a, h: 0.5 }, { a, h: 1.1 }, { a, h: 0.78, d: [-0.22, 0, 0] }, { a, h: 0.78, d: [0.22, 0, 0] }];
const boxPts = (p, h = 0.35) => [[p[0] - 0.24, 0, p[2] + 0.1], [p[0] + 0.24, 0, p[2] + 0.1], [p[0], h, p[2]]];
const kneelAt = () => [A('kneel', 0, { down: 0.6, seconds: 40, hold: true, offset: 1.2 })];
const LIFT = 0.025; // walking feet stay on top of the rug

// ======================= OPENING · the mystery in the first three seconds =======================
shot('Leo gazes up at the glowing tree', 0, 0, 3.3, BASE(box1Rest(), box2Rest(), stars([0.1, 2.05, -2.5], [1.0, 2.2], { radius: 0.45, size: 0.05 })), {
  leo: leo([-0.7, 0, -1.0], { rot: [0, 0.75, 0], gaze: look([[0.1, 1.6, -2.7], 0], ['front', 1.7], [REST1, 2.7]), mood: mood(['wonder', 0, 1.6], ['delight', 1.7, 1.2]), listen: 0 }),
  tree: tree(),
}, cam([K(0, [...face('leo'), [-0.2, 1.35, -2.0]], { yaw: -0.32, elev: 0.04, top: 0.3 }), K(3.3, [...full('leo'), ...TREE_BOX, [-1.05, 0, -1.75]], { yaw: -0.08, elev: 0.09, top: 0.3 })], { dof: 1.3, float: 0.4 }), lit(WARM));
shot('His point of view: presents under the tree', 0, 3.3, st(0), BASE(box1Rest(), box2Rest(), stars([REST1[0], 0.42, REST1[2]], [0.5, 1.9], { radius: 0.32, size: 0.045 })), { tree: tree() },
  cam([K(0, [...TREE_BOX, [-1.4, 0, -1.7], [1.5, 0, -1.7]], { yaw: -0.1, elev: 0.16 }), K(st(0) - 3.3, [...boxPts(REST1, 0.5), [0.0, 0.9, -2.6]], { yaw: -0.3, elev: 0.2 })], { dof: 1.5, float: 0.3 }), lit(WARM));

// ======================= VERSE 1 · THE BELL =======================
{ const s0 = st(0), s1 = st(1);
  shot('What’s beneath the Christmas tree?', 0, s0, s1, BASE(box1Rest(), box2Rest()), {
    leo: leo([-0.35, 0, -0.85], { rot: [0, -0.25, 0], gaze: look(['front', 0], [[0.1, 1.3, -2.7], rel(wt(0, 3), s0) - 0.2], [REST1, rel(wt(0, 4), s0) + 0.3]), mood: mood(['curious', 0.2, 3.6]), actions: [A('point', rel(wt(0, 3), s0) - 0.2, { hand: 'right', points: 1, seconds: 1.8 })] }),
    mom: mom([1.35, 0, -1.2], { motion: { type: 'path', to: [0.65, LIFT, -1.05], start: 0, end: 1.8 }, gaze: look(['leo', 0], [[0.1, 1.2, -2.7], rel(wt(0, 2), s0)], ['leo', rel(wt(0, 4), s0) + 0.4]) }),
    tree: tree(),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...TREE_BOX], { yaw: 0.34, elev: 0.08 }), K(s1 - s0, [...full('mom'), ...full('leo'), [...REST1], ...TREE_BOX], { yaw: 0.18, elev: 0.1 })]), lit(WARM)); }
{ const s0 = st(1), s1 = st(2); const sh = rel(wt(1, 0), s0);
  shot('Shake the box', 1, s0, s1, BASE(BOX1({ pos: [-0.3, 0.3, -0.55], shake: [[sh + 0.1, sh + 1.5], [rel(wt(1, 4), s0), rel(wt(1, 4), s0) + 1.1]], carry: carried('leo') }), box2Rest()), {
    leo: leo([-0.3, 0, -0.85], { rot: [0, 0.12, 0], gaze: look([[-0.3, 0.4, -0.4], 0], ['front', rel(wt(1, 4), s0)], ['mom', rel(wt(1, 6), s0)]), mood: mood(['curious', 0.2, 1.6], ['delight', rel(wt(1, 4), s0), 1.4]) }),
    mom: mom([0.5, 0, -0.95], { rot: [0, -0.6, 0], actions: kneelAt(), gaze: look(['leo', 0], ['front', rel(wt(1, 5), s0)]), mood: mood(['delight', rel(wt(1, 4), s0), 1.3]) }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 0.9 }, { a: 'mom', h: 0.2 }], { yaw: -0.2, elev: 0.1 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 0.9 }, { a: 'mom', h: 0.25 }], { yaw: -0.02, elev: 0.09, zoom: 0.95 })], { dof: 1.0 }), lit(WARM)); }
{ const s0 = st(2), mid = r2(wt(2, 3) - 0.35), s1 = st(3); const j = rel(wt(2, 2), s0);
  const box = (t0) => BOX1({ pos: [-0.3, 0.4, -0.55], shake: [[j - 0.35 - t0, j + 0.9 - t0]], carry: carried('leo', -1, 60, { y: 0.4, x: 0.17 }) });
  shot('Hear that jingle?', 2, s0, mid, BASE(box(0), stars([-0.12, 0.7, -0.5], [j, j + 0.45], { radius: 0.34, size: 0.045 })), {
    leo: leo([-0.3, 0, -0.85], { rot: [0, 0.25, 0], lean: [{ t: 0.1, a: 0.6, ease: 0.7 }], gaze: look([[-0.1, 0.45, -0.4], 0]), mood: mood(['wonder', j, 2]) }),
    mom: mom([0.45, 0, -0.95], { rot: [0, -0.5, 0], actions: kneelAt(), gaze: look(['leo', 0]), touch: [{ from: 0.05, hand: 'left', self: [0.15, 0.63, 0.08], short: 0.6 }], mood: mood(['curious', j, 2]) }),
    tree: tree(),
  }, cam([K(0, [...bust('leo', 0.25), { a: 'mom', h: 0.35 }, { a: 'mom', h: 0.88 }], { yaw: 0.2, elev: 0.07 }), K(mid - s0, [...bust('leo', 0.25), { a: 'mom', h: 0.35 }, { a: 'mom', h: 0.88 }], { yaw: 0.08, elev: 0.06, zoom: 0.94 })], { dof: 1.2 }), lit(WARM));
  shot('Can you tell? (his wondering face)', 2, mid, s1, BASE(box(mid - s0)), {
    leo: leo([-0.3, 0, -0.85], { rot: [0, 0.2, 0], gaze: look(['front', 0]), mood: mood(['wonder', 0, 3]), actions: [A('nod', 0.5, { nods: 1, amount: 8, seconds: 0.8 })] }),
    tree: tree(),
  }, cam([K(0, [...face('leo')], { yaw: -0.12, elev: 0.03, top: 0.12, bottom: 0.3 }), K(s1 - mid, [...face('leo')], { yaw: 0.0, elev: 0.03, top: 0.12, bottom: 0.3, zoom: 0.93 })], { dof: 1.5, float: 0.3 }), lit(WARM)); }
{ const s0 = st(3), mid = r2(wt(3, 3) - 0.45), s1 = st(4); const name = rel(wt(3, 3), mid); const B = [0.05, 0, -0.55];
  shot('Lift the lid… (anticipation)', 3, s0, mid, BASE(BOX1({ pos: B, shake: [[0.05, 0.65]], open: { at: rel(wt(3, 1), s0), dur: 1.3 } }), spot([B[0], 0.3, B[2]], [[0.2, 99]], { intensity: 6 }), stars([B[0], 0.35, B[2] + 0.05], [rel(wt(3, 1), s0) + 0.5], { radius: 0.28, size: 0.035 })), {
    leo: leo([-0.55, 0, -0.85], { rot: [0, 0.55, 0], gaze: look([[B[0], 0.22, B[2]], 0]), lean: [{ t: 0.2, a: 0.55, ease: 1.2 }], mood: mood(['wonder', 0.5, 3]), touch: [{ from: 0.1, hand: 'left', self: [0.06, 0.47, 0.2] }, { from: 0.1, hand: 'right', self: [0.06, 0.47, 0.2] }], listen: 0 }),
    tree: tree(),
  }, cam([K(0, [...face('leo'), ...boxPts(B, 0.3)], { yaw: 0.2, elev: 0.2, bottom: 0.26 }), K(mid - s0, [...face('leo'), ...boxPts(B, 0.42)], { yaw: 0.08, elev: 0.14, bottom: 0.26, zoom: 0.93 })], { dof: 1.4, float: 0.2 }), lit(WARM));
  shot('A silver bell!', 3, mid, s1, BASE(openBox(BOX1, B), BELL({ size: 1.55, ring: [[name + 0.6, 9]], glint: [name, name + 0.9], move: [{ t: 0, p: [B[0], 0.1, B[2]], s: 0.7 }, { t: name + 0.25, p: [B[0], 0.44, B[2] + 0.03] }] }), spot([B[0], 0.45, B[2]], [[-1, 99]]), stars([B[0], 0.56, B[2] + 0.05], [name, name + 0.7])), {
    leo: leo([-0.55, 0, -0.85], { rot: [0, 0.5, 0], gaze: look([[B[0], 0.45, B[2]], 0], ['front', name + 0.9]), mood: mood(['delight', 0, 3]), actions: [A('yay', name + 0.1, { seconds: 1.4 })] }),
    mom: mom([0.85, 0, -1.0], { rot: [0, -0.65, 0], gaze: look([[B[0], 0.45, B[2]], 0], ['leo', name + 0.8]), mood: mood(['delight', name, 3]), actions: [A('clap', name + 0.5, { claps: 2, seconds: 1.4 })] }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), [B[0] + 0.3, 0.05, B[2]], [B[0], 0.8, B[2]]], { yaw: -0.05, elev: 0.1, bottom: 0.28 }), K(s1 - mid, [...full('leo'), ...full('mom'), [B[0], 0.05, B[2] + 0.2], [B[0], 0.8, B[2]]], { yaw: 0.04, elev: 0.11, bottom: 0.26 })], { dof: 1.0 }), lit(WARM)); }

// ======================= REFRAIN 1 · SWAY AND RING (same actions, new angle each time) =======================
const M2 = [0.55, 0, -0.9], L2 = [-0.4, 0, -0.75];
const swayShot = (i, o) => { const s0 = st(i), s1 = st(i + 1);
  shot(o.title, i, s0, s1, BASE(BELL({ carry: bellIn('leo'), ring: [[0.1, s1 - s0]] }), openBox(BOX1, REST1, 0.35), box2Rest(), ...(o.sparks ? [stars([0, 1.4, -1.0], [rel(wt(i, 4), s0)], { radius: 0.9, size: 0.05 })] : [])), {
    leo: leo(L2, { rot: [0, 0.06, 0], lean: leanLR(i, s0), gaze: look(['front', 0]), mood: mood([o.m, rel(wt(i, 3), s0), 2.2]) }),
    mom: mom(M2, { rot: [0, -0.08, 0], lean: leanLR(i, s0), gaze: look(['front', 0], ['leo', rel(wt(i, 3), s0) + 0.5], ['front', rel(wt(i, 4), s0) + 0.3]), mood: mood([o.m, rel(wt(i, 4), s0), 2]) }),
    tree: tree(),
  }, cam(o.cam(s1 - s0), { float: 0.25 }), lit(WARM)); };
swayShot(4, { title: 'Sway left, sway right (front, to copy)', m: 'delight', cam: (D) => [K(0, [...full('leo'), ...full('mom'), ...TREE_BOX], { yaw: 0.0, elev: 0.06 }), K(D, [...full('leo'), ...full('mom'), ...TREE_BOX], { yaw: 0.0, elev: 0.07, zoom: 0.95 })] });
{ const s0 = st(5), s1 = st(6); const ring = rel(wt(5, 0), s0);
  shot('Ring your bell (Leo and the bell)', 5, s0, s1, BASE(BELL({ carry: bellIn('leo'), ring: [[ring, ring + 3.3]], glint: [rel(wt(5, 2), s0), rel(wt(5, 4), s0)] }), openBox(BOX1, REST1, 0.35), stars([-0.75, 0.62, -0.5], [rel(wt(5, 2), s0)], { radius: 0.32, size: 0.045 })), {
    leo: leo(L2, { rot: [0, 0.1, 0], gaze: look([[-0.75, 0.55, -0.5], 0], ['front', rel(wt(5, 2), s0)]), mood: mood(['joy', rel(wt(5, 4), s0), 1.4]) }),
    tree: tree(),
  }, cam([K(0, [...face('leo'), [-0.95, 0.3, -0.55]], { yaw: -0.34, elev: 0.05, side: 0.12 }), K(s1 - s0, [...face('leo'), [-0.95, 0.3, -0.55]], { yaw: -0.14, elev: 0.06, side: 0.12, zoom: 0.94 })], { dof: 1.4 }), lit(WARM)); }
swayShot(6, { title: 'Sway again (from the side of the tree)', m: 'joy', sparks: true, cam: (D) => [K(0, [...waist('leo'), ...waist('mom')], { yaw: 0.38, elev: 0.1 }), K(D, [...full('leo'), ...full('mom')], { yaw: 0.3, elev: 0.14 })] });
{ const s0 = st(7), s1 = 37.0; const ring = rel(wt(7, 0), s0);
  shot('Ring your bell on Christmas night (low, up to the star)', 7, s0, s1, BASE(BELL({ carry: bellIn('leo'), ring: [[ring, ring + 3.2]], glint: [rel(wt(7, 2), s0)] }), openBox(BOX1, REST1, 0.35), stars([0.1, 2.1, -2.5], [rel(wt(7, 4), s0)], { radius: 0.5, size: 0.06 })), {
    leo: leo(L2, { rot: [0, 0.2, 0], gaze: look(['mom', 0], ['front', rel(wt(7, 2), s0)]), mood: mood(['joy', rel(wt(7, 4), s0), 1.8]), actions: [A('hop', rel(wt(7, 4), s0), { height: 0.035, seconds: 0.6 })] }),
    mom: mom(M2, { rot: [0, -0.4, 0], gaze: look(['leo', 0], [[0.1, 1.9, -2.7], rel(wt(7, 4), s0)]), mood: mood(['joy', rel(wt(7, 3), s0), 2]), actions: [A('clap', rel(wt(7, 1), s0), { claps: 3, seconds: 2.4 })] }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), ...full('mom')], { yaw: -0.22, elev: 0.02 }), K(s1 - s0, [...full('leo'), ...full('mom'), [0.1, 2.15, -2.7]], { yaw: -0.14, elev: 0.0 })], { dof: 0.8 }), lit(WARM)); }
{ const s0 = 37.0, s1 = st(8);
  shot('Look, another present! (the camera follows him)', 7, s0, s1, BASE(openBox(BOX1, REST1, 0.35), box2Rest(), spot([REST2[0], 0.25, REST2[2]], [[1.0, 99]]), stars([REST2[0], 0.45, REST2[2]], [1.3], { radius: 0.35, size: 0.05 })), {
    leo: leo([-0.55, LIFT, -0.9], { motion: { type: 'path', to: [0.45, LIFT, -1.15], start: 0.3, end: s1 - s0 - 0.5 }, gaze: look([[REST2[0], 0.2, REST2[2]], 0]), mood: mood(['wonder', 1.2, 3]) }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), [0.4, 0.2, -1.1]], { yaw: 0.42, elev: 0.1 }), K(s1 - s0, [...full('leo'), ...boxPts(REST2, 0.45)], { yaw: 0.22, elev: 0.13 })], { float: 0.2, dof: 1.1 }), lit(MOON)); }

// ======================= VERSE 2 · THE TRAIN (moonlight) =======================
{ const s0 = st(8), s1 = st(9);
  shot('What’s beneath the tree? (over the blue box)', 8, s0, s1, BASE(openBox(BOX1, REST1, 0.35), BOX2({ pos: [1.0, 0, -0.55], rot_y: -0.4 })), {
    leo: leo([0.3, 0, -1.2], { rot: [0, 0.65, 0], gaze: look(['front', 0], [[0.1, 1.4, -2.7], rel(wt(8, 3), s0) - 0.2], [[1.0, 0.2, -0.55], rel(wt(8, 4), s0) + 0.2]), mood: mood(['curious', 0.3, 3.4]) }),
    mom: mom([-0.65, 0, -1.2], { rot: [0, 0.6, 0], gaze: look(['leo', 0], [[1.0, 0.2, -0.55], rel(wt(8, 4), s0)]), actions: [A('present', rel(wt(8, 1), s0), { hand: 'left', seconds: 2.2 })] }),
    tree: tree(),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...boxPts([1.0, 0, -0.55], 0.35)], { yaw: 0.36, elev: 0.14 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 0.9 }, ...boxPts([1.0, 0, -0.55], 0.35)], { yaw: 0.22, elev: 0.12 })], { dof: 1.2 }), lit(MOON)); }
{ const s0 = st(9), s1 = st(10); const sh = rel(wt(9, 0), s0);
  shot('Shake the blue box', 9, s0, s1, BASE(openBox(BOX1, REST1, 0.35), BOX2({ pos: [0.45, 0.3, -0.55], shake: [[sh + 0.1, sh + 1.6], [rel(wt(9, 4), s0), rel(wt(9, 4), s0) + 1.2]], carry: carried('leo', -1, 60, { f: 0.33 }) })), {
    leo: leo([0.45, 0, -0.85], { rot: [0, -0.12, 0], gaze: look([[0.45, 0.4, -0.4], 0], ['front', rel(wt(9, 4), s0)], ['mom', rel(wt(9, 6), s0)]), mood: mood(['joy', rel(wt(9, 4), s0), 1.3]) }),
    mom: mom([-0.4, 0, -0.95], { rot: [0, 0.6, 0], actions: kneelAt(), gaze: look(['leo', 0], ['front', rel(wt(9, 5), s0)]), mood: mood(['delight', rel(wt(9, 4), s0), 1.4]) }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 0.9 }, { a: 'mom', h: 0.2 }], { yaw: 0.28, elev: 0.14 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 0.9 }, { a: 'mom', h: 0.25 }], { yaw: 0.12, elev: 0.1, zoom: 0.94 })], { dof: 1.0 }), lit(MOON)); }
{ const s0 = st(10), mid = r2(wt(10, 3) - 0.15), s1 = r2(st(11) - 0.65); const j = rel(wt(10, 2), s0);
  const box = (t0) => BOX2({ pos: [0.45, 0.4, -0.55], shake: [[j - 0.3 - t0, j + 1.1 - t0]], carry: carried('leo', -1, 60, { y: 0.4, x: -0.17, f: 0.3 }) });
  shot('Hear that rattle? (ear to the box)', 10, s0, mid, BASE(box(0)), {
    leo: leo([0.45, 0, -0.85], { rot: [0, -0.25, 0], lean: [{ t: 0.1, a: -0.65, ease: 0.7 }], gaze: look([[0.2, 0.4, -0.4], 0]), mood: mood(['wonder', j, 3]) }),
    tree: tree(),
  }, cam([K(0, [...face('leo'), [0.15, 0.3, -0.55]], { yaw: -0.2, elev: 0.06, side: 0.1 }), K(mid - s0, [...face('leo'), [0.15, 0.3, -0.55]], { yaw: -0.08, elev: 0.05, side: 0.1, zoom: 0.93 })], { dof: 1.5, float: 0.3 }), lit(MOON));
  shot('What’s inside? (Mommy wonders too)', 10, mid, s1, BASE(box(mid - s0)), {
    leo: leo([0.45, 0, -0.85], { rot: [0, -0.3, 0], gaze: look(['mom', 0]), mood: mood(['curious', 0, 3]) }),
    mom: mom([-0.35, 0, -0.95], { rot: [0, 0.4, 0], actions: kneelAt(), gaze: look(['leo', 0], ['front', 0.7]), mood: mood(['wonder', 0.3, 3]), touch: [{ from: 0.05, hand: 'right', self: [0.15, 0.63, 0.08], short: 0.6 }] }),
    tree: tree(),
  }, cam([K(0, [{ a: 'mom', h: 0.5 }, { a: 'mom', h: 0.95 }, ...face('leo')], { yaw: 0.12, elev: 0.06 }), K(s1 - mid, [{ a: 'mom', h: 0.5 }, { a: 'mom', h: 0.95 }, ...face('leo')], { yaw: 0.04, elev: 0.06, zoom: 0.94 })], { dof: 1.3 }), lit(MOON)); }
{ const s0 = r2(st(11) - 0.65), mid = r2(wt(11, 2) - 0.1), s1 = st(12); const B = [0.0, 0, -1.15]; const ride = rel(wt(11, 4), mid);
  shot('One toy… (the lid opens)', 11, s0, mid, BASE(BOX2({ pos: B, shake: [[0.0, 0.3]], open: { at: 0.15, dur: 0.7 } }), spot([B[0], 0.35, B[2]], [[-1, 99]], { intensity: 6 }), stars([B[0], 0.4, B[2]], [0.4], { radius: 0.3, size: 0.035 })), {
    leo: leo([0.65, 0, -0.95], { rot: [0, -0.8, 0], gaze: look([[B[0], 0.3, B[2]], 0]), lean: [{ t: 0.05, a: -0.5, ease: 0.6 }], mood: mood(['wonder', 0, 2]), listen: 0 }),
    tree: tree(),
  }, cam([K(0, [...face('leo'), ...boxPts(B, 0.45)], { yaw: -0.16, elev: 0.16, bottom: 0.26 }), K(mid - s0, [...face('leo'), ...boxPts(B, 0.5)], { yaw: -0.06, elev: 0.13, bottom: 0.26, zoom: 0.93 })], { dof: 1.4, float: 0.2 }), lit(MOON));
  shot('…train! Let’s take a ride', 11, mid, s1, BASE(openBox(BOX2, B),
    { type: 'train', pos: [0, 0, 0], move: [{ t: 0, p: [B[0], 0.14, B[2]], s: 0.3, ry: 1.2 }, { t: 0.55, p: [B[0], 0.62, B[2] + 0.2], s: 0.8, ry: 1.2 }, { t: ride - 0.1, p: [B[0], 0.62, B[2] + 0.2], s: 0.8, ry: 1.4 }, { t: s1 - mid - 0.1, p: [0.05, 0, -0.5], s: 1, ry: 1.5708 }] },
    spot([B[0], 0.6, B[2] + 0.2], [[-1, 99]]), stars([B[0], 0.75, B[2] + 0.25], [0.5])), {
    leo: leo([0.9, 0, -0.95], { rot: [0, -0.7, 0], gaze: look([[B[0], 0.7, B[2] + 0.2], 0], [[0.05, 0.3, -0.5], ride]), mood: mood(['delight', 0.2, 1.3], ['joy', 1.5, 1.4]), actions: [A('yay', 0.35, { seconds: 1.3 })] }),
    mom: mom([-0.95, 0, -1.2], { rot: [0, 0.7, 0], gaze: look([[B[0], 0.6, B[2]], 0], ['leo', ride]), mood: mood(['delight', 0.3, 3]), actions: [A('present', 0.2, { hand: 'left', seconds: 2.0 })] }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 1.12 }, { a: 'mom', h: 0.35 }, [B[0], 1.05, B[2]]], { yaw: 0.1, elev: 0.08 }), K(s1 - mid, [...full('leo'), ...full('mom'), [-0.5, 0, -0.2], [0.65, 0, -0.2]], { yaw: 0.03, elev: 0.14 })], { dof: 0.9 }), lit(MOON)); }

// ======================= REFRAIN 2 · LEAN AND RIDE (camera still while the train moves) =======================
const rider = (more) => leo([0, 0, -0.8], { ride: { equip: 2, seat: 'a' }, actions: [hold('sitRelax')], ...more });
const leanShot = (i, close) => { const s0 = st(i), s1 = st(i + 1);
  shot(close ? 'Lean again (Leo, close)' : 'Lean to the left, lean to the right', i, s0, s1, BASE({ type: 'train', pos: [0, 0, -1.2], path: [{ t: 0, p: [0, -1.3], ry: 0 }, { t: s1 - s0, p: [0, close ? -0.8 : -0.65], ry: 0 }] }, openBox(BOX2, [1.45, 0, -1.9], -0.3)), {
    leo: rider({ lean: leanLR(i, s0, 1.15), gaze: look(['front', 0]), mood: mood([close ? 'joy' : 'delight', rel(wt(i, 3), s0), 2.4]) }),
    ...(close ? {} : { mom: mom([1.15, 0, -1.2], { rot: [0, -0.2, 0], lean: leanLR(i, s0), gaze: look(['front', 0], ['leo', rel(wt(i, 3), s0) + 0.6], ['front', rel(wt(i, 4), s0) + 0.4]), mood: mood(['delight', rel(wt(i, 4), s0), 2]) }) }),
    tree: tree(),
  }, cam(close ? [K(0, [{ a: 'leo', h: 0.2 }, { a: 'leo', h: 1.14 }, [-0.5, 0.15, -0.55], [0.5, 0.15, -0.55]], { yaw: -0.2, elev: 0.07 }), K(s1 - s0, [{ a: 'leo', h: 0.2 }, { a: 'leo', h: 1.14 }, [-0.45, 0.15, -0.3], [0.45, 0.15, -0.3]], { yaw: -0.2, elev: 0.07 })]
    : [K(0, [...full('mom'), { a: 'leo', h: 1.12 }, [-0.55, 0, -0.55], [0.55, 0, -0.55]], { yaw: 0.14, elev: 0.1, zoom: 0.94 }), K(s1 - s0, [...full('mom'), { a: 'leo', h: 1.12 }, [-0.55, 0, -0.1], [0.55, 0, -0.1]], { yaw: 0.14, elev: 0.1, zoom: 0.94 })], { float: 0, dof: close ? 1.2 : 0.6 }), lit(MOON)); };
const rideShot = (i, s1, dir, v) => { const s0 = st(i);
  shot(`Ride the train on Christmas night${v.low ? ' (low, passing)' : ''}`, i, s0, s1, BASE({ type: 'train', pos: [0, 0, -0.7], path: [{ t: 0, p: [-1.25 * dir, -0.75], ry: 1.5708 * dir }, { t: s1 - s0, p: [0.85 * dir, -0.75], ry: 1.5708 * dir }] }, stars([0, 1.25, -1.0], [rel(wt(i, 4), s0)], { radius: 0.8, size: 0.05 })), {
    leo: rider({ gaze: look(['front', 0], ['mom', rel(wt(i, 2), s0) + 0.3], ['front', rel(wt(i, 4), s0)]), mood: mood(['joy', rel(wt(i, 4), s0), 1.8]), actions: [hold('sitRelax'), A('wave', rel(wt(i, 4), s0), { hand: dir > 0 ? 'right' : 'left', seconds: 1.6 })] }),
    mom: mom([1.25 * dir, 0, -1.75], { rot: [0, -0.5 * dir, 0], gaze: look(['leo', 0]), mood: mood(['delight', rel(wt(i, 1), s0), 3]), actions: [A('wave', rel(wt(i, 1), s0), { hand: 'left', seconds: 1.8 }), A('clap', rel(wt(i, 4), s0), { claps: 2, seconds: 1.4 })] }),
    tree: tree(),
  }, cam([K(0, [[-1.85, 0, -0.75], [1.85, 0, -0.75], [0, 1.7, -1.75]], { yaw: v.yaw, elev: v.low ? 0.03 : 0.2, side: 0.04 }), K(s1 - s0, [[-1.85, 0, -0.75], [1.85, 0, -0.75], [0, 1.7, -1.75]], { yaw: v.yaw, elev: v.low ? 0.03 : 0.2, side: 0.04 })], { float: 0, dof: 0.6 }), lit(MOON)); };
leanShot(12, false); rideShot(13, st(14), 1, { yaw: 0.0 }); leanShot(14, true); rideShot(15, 70.4, -1, { yaw: -0.2, low: true });

// ======================= VERSE 3 · THE KITTEN (firelight) =======================
const BASKET = [1.2, 0, -2.45]; const basket = (p = BASKET) => ({ type: 'basket', pos: p, h: 0.19, cushion: 0.085 });
const inBasket = (p, more = {}) => kit([p[0], 0.0, p[2] - 0.02], more);
const KS = { type: 'sway', amount: 0.03, speed: 0.55 };
shot('Shh… what is that sound?', 15, 70.4, st(16), BASE(basket()), {
  leo: leo([-0.55, 0, -0.85], { rot: [0, 0.35, 0], gaze: look(['front', 0], [[1.2, 0.35, -2.45], 1.1]), mood: mood(['curious', 0.4, 1.0], ['wonder', 1.4, 3]), touch: [{ from: 1.2, hand: 'left', self: [0.18, 0.7, 0.07], short: 0.6 }], listen: 0 }),
  tree: tree(),
}, cam([K(0, [...face('leo')], { yaw: -0.22, elev: 0.05, bottom: 0.22 }), K(st(16) - 70.4, [...bust('leo', 0.35)], { yaw: -0.05, elev: 0.06, bottom: 0.22 })], { dof: 1.4, float: 0.3 }), lit(FIRE));
{ const s0 = st(16), s1 = st(17);
  shot('What’s beneath the tree? (3)', 16, s0, s1, BASE(basket()), {
    leo: leo([-0.55, 0, -0.85], { rot: [0, 0.35, 0], gaze: look(['front', 0], [[0.1, 1.2, -2.7], rel(wt(16, 3), s0)], [[1.2, 0.35, -2.45], rel(wt(16, 4), s0) + 0.6]), mood: mood(['curious', 0.3, 4]) }),
    mom: mom([-1.3, 0, -1.2], { rot: [0, 0.7, 0], gaze: look(['leo', 0], [[0.1, 1.2, -2.7], rel(wt(16, 2), s0)]), actions: [A('present', rel(wt(16, 1), s0), { hand: 'left', seconds: 2.2 })] }),
    tree: tree(),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...TREE_BOX], { yaw: -0.3, elev: 0.04 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...TREE_BOX, [1.6, 0, -2.4]], { yaw: -0.2, elev: 0.1 })]), lit(FIRE)); }
{ const s0 = st(17), mid = r2(wt(17, 3) - 0.1), s1 = st(18);
  shot('Peek around… (tip-toe with him)', 17, s0, mid, BASE(basket()), {
    leo: leo([-0.35, LIFT, -1.65], { motion: { type: 'path', to: [0.9, LIFT, -1.75], start: 0, end: mid - s0 }, gaze: look([[1.2, 0.35, -2.45], 0]), mood: mood(['curious', 0, 3]) }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), [0.4, 0.4, -2.3]], { yaw: 0.34, elev: 0.1 }), K(mid - s0, [...full('leo'), [1.3, 0.4, -2.45]], { yaw: 0.34, elev: 0.1 })], { dof: 1.2, float: 0.2 }), lit(FIRE));
  shot('…the back (what he sees)', 17, mid, s1, BASE(basket(), spot([BASKET[0], 0.25, BASKET[2]], [[0.2, 99]], { intensity: 5, cone: 0.05 })), {
    kit: inBasket(BASKET, { rot: [0, 0.1, 0], motion: KS, tilt: [{ t: 0.5, pitch: -0.22 }] }),
    tree: tree(),
  }, cam([K(0, [{ a: 'kit', h: 0.7 }, { a: 'kit', h: 1.2 }, [0.55, 0.05, -2.3], [1.65, 0.05, -2.3]], { yaw: -0.5, elev: 0.5 }), K(s1 - mid, [{ a: 'kit', h: 0.1 }, { a: 'kit', h: 1.1 }, [0.8, 0.05, -2.3], [1.6, 0.05, -2.3]], { yaw: -0.18, elev: 0.3 })], { dof: 1.6, float: 0.3 }), lit(FIRE)); }
{ const s0 = st(18), s1 = st(19); const wh = rel(wt(18, 2), s0), purr = rel(wt(18, 5), s0);
  shot('See those whiskers? Hear that purr?', 18, s0, s1, BASE(basket(), spot([BASKET[0], 0.25, BASKET[2]], [[0, 99]], { intensity: 5, cone: 0.05 }), stars([1.2, 0.55, -2.35], [purr, purr + 0.5], { radius: 0.38, size: 0.035, color: '#ffc0d0' })), {
    kit: inBasket(BASKET, { rot: [0, 0.2, 0], pop: [r2(purr)], motion: KS, tilt: [{ t: wh - 0.1, roll: 0.24 }, { t: wh + 0.9, roll: -0.18 }, { t: purr, roll: 0, pitch: 0.16 }, { t: purr + 0.7, pitch: -0.05 }] }),
    tree: tree(),
  }, cam([K(0, [{ a: 'kit', h: 0.1 }, { a: 'kit', h: 1.14 }, [0.82, 0.1, -2.35], [1.58, 0.1, -2.35]], { yaw: 0.18, elev: 0.12, top: 0.16, bottom: 0.28 }), K(s1 - s0, [{ a: 'kit', h: 0.45 }, { a: 'kit', h: 1.1 }, [0.95, 0.25, -2.35], [1.45, 0.25, -2.35]], { yaw: 0.0, elev: 0.06, top: 0.16, bottom: 0.28 })], { dof: 1.6, float: 0.4 }), lit(FIRE)); }
const LK = [1.72, 0, -2.27];
{ const s0 = st(19), s1 = st(20); const s = rel(wt(19, 0), s0);
  shot('Stroke the kitten’s silky fur', 19, s0, s1, BASE(basket()), {
    kit: inBasket([BASKET[0] + 0.17, 0, BASKET[2]], { rot: [0, 0.15, 0], motion: KS, tilt: [{ t: s + 0.5, roll: -0.2, pitch: 0.12 }, { t: s + 1.7, roll: -0.1 }] }),
    leo: leo(LK, { rot: [0, -0.65, 0], lean: [{ t: 0.1, a: -0.55 }], actions: kneelAt(), gaze: look(['kit', 0], ['front', rel(wt(19, 3), s0) + 0.3]), mood: mood(['calm', 0.4, 1.2], ['joy', rel(wt(19, 3), s0), 1.6]), touch: [{ from: s - 0.1, hand: 'right', p: [1.47, 0.41, -2.37], wob: { axis: [0.025, 0.025, 0.07], hz: 0.65 }, short: 0.75 }] }),
    tree: tree(),
  }, cam([K(0, [{ a: 'kit', h: 0.15 }, ...bust('leo', 0.3), [1.0, 0.15, -2.4]], { yaw: -0.1, elev: 0.15 }), K(s1 - s0, [{ a: 'kit', h: 0.25 }, ...face('leo'), [1.1, 0.2, -2.4]], { yaw: 0.04, elev: 0.1 })], { dof: 1.4, float: 0.4 }), lit(FIRE)); }

// ======================= LAST REFRAIN · ROCK AND SLEEP (night) =======================
const BK = [0.1, 0, -0.65], ML = [0.92, 0, -1.1], LL = [-0.6, 0, -0.95];
const rockShot = (i, s1, o) => { const s0 = st(i);
  shot(o.title, i, s0, s1, BASE(basket(BK)), {
    kit: inBasket(BK, { rot: [0, 0.05, 0], motion: { type: 'sway', amount: 0.05, speed: 0.55 }, tilt: o.tilt, ...(o.asleep ? { eyes_closed: { from: 0 } } : {}) }),
    leo: leo(LL, { rot: [0, 0.4, 0], actions: kneelAt(), lean: leanLR(i, s0, 0.85), gaze: look(['front', 0], ['kit', rel(wt(i, 4), s0) + 0.6]), mood: mood([o.m, rel(wt(i, 3), s0), 2.5]) }),
    mom: mom(ML, { rot: [0, -0.45, 0], actions: kneelAt(), lean: leanLR(i, s0, 0.85), gaze: look(['kit', 0], ['front', rel(wt(i, 3), s0)], ['leo', rel(wt(i, 4), s0) + 0.6]), mood: mood(['calm', rel(wt(i, 4), s0), 2]) }),
    tree: tree(),
  }, cam(o.cam(s1 - s0), { float: 0.2, dof: o.dof }), lit(NIGHT)); };
rockShot(20, st(21), { title: 'Rock to the left, rock to the right', m: 'delight', dof: 0.8, tilt: [{ t: 0.3, roll: -0.14 }, { t: 2.2, roll: 0.14 }], cam: (D) => [K(0, [...full('leo'), ...full('mom'), [BK[0], 0, BK[2] + 0.3]], { yaw: 0.0, elev: 0.12 }), K(D, [...full('leo'), ...full('mom'), [BK[0], 0, BK[2] + 0.3]], { yaw: 0.0, elev: 0.12, zoom: 0.96 })] });
{ const s0 = st(21), s1 = st(22); const nt = rel(wt(21, 3), s0);
  shot('Sleepy kitten, sweet goodnight (nodding off)', 21, s0, s1, BASE(basket(BK), stars([BK[0], 0.7, BK[2]], [nt], { radius: 0.5, size: 0.035 })), {
    kit: inBasket([BK[0] - 0.19, 0, BK[2]], { rot: [0, 0.05, 0], eyes_closed: { from: rel(wt(21, 2), s0) }, motion: KS, tilt: [{ t: rel(wt(21, 1), s0), pitch: 0.12 }, { t: rel(wt(21, 2), s0), roll: 0.16, pitch: 0.26, ease: 1.2 }] }),
    leo: leo([-0.48, 0, -0.82], { rot: [0, 0.6, 0], actions: kneelAt(), gaze: look(['kit', 0]), mood: mood(['calm', 0.2, 6]), touch: [{ from: 0.7, hand: 'left', p: [-0.2, 0.4, -0.64], wob: { axis: [0, 0.015, 0.05], hz: 0.4 }, short: 0.75 }] }),
    tree: tree(),
  }, cam([K(0, [{ a: 'kit', h: 0 }, { a: 'kit', h: 1.1 }, ...waist('leo'), [0.4, 0.1, -0.5]], { yaw: -0.05, elev: 0.12 }), K(s1 - s0, [{ a: 'kit', h: 0.1 }, { a: 'kit', h: 1.1 }, ...face('leo'), [0.2, 0.2, -0.5]], { yaw: 0.1, elev: 0.08, zoom: 0.95 })], { dof: 1.5, float: 0.4 }), lit(NIGHT)); }
rockShot(22, st(23), { title: 'Rock gently (closer, from the side)', m: 'calm', asleep: true, dof: 1.2, tilt: [{ t: 0, roll: 0.16, pitch: 0.24, ease: 0.01 }], cam: (D) => [K(0, [...waist('leo'), ...waist('mom'), [BK[0], 0.05, BK[2] + 0.3]], { yaw: -0.3, elev: 0.16 }), K(D, [...waist('leo'), ...waist('mom'), [BK[0], 0.05, BK[2] + 0.3]], { yaw: -0.24, elev: 0.14, zoom: 0.95 })] });
{ const s0 = st(23), s1 = 108.2; const gn = rel(wt(23, 2), s0);
  shot('Sweet goodnight', 23, s0, s1, BASE(basket(BK)), {
    kit: inBasket(BK, { rot: [0, 0.05, 0], eyes_closed: { from: 0 }, motion: KS, tilt: [{ t: 0, roll: 0.16, pitch: 0.24, ease: 0.01 }] }),
    leo: leo(LL, { rot: [0, 0.5, 0], actions: kneelAt(), sleep_from: r2(wt(23, 3) + 1.0), lean: [{ t: 0.2, a: 0.25, ease: 2.0 }], gaze: look(['kit', 0]), mood: mood(['calm', 0, 20]) }),
    mom: mom(ML, { rot: [0, -0.55, 0], actions: kneelAt(), gaze: look(['kit', 0], ['leo', gn], ['front', gn + 1.8]), listen: 0, mood: mood(['calm', 0, gn], ['joy', gn + 2.2, 2]) }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), ...full('mom'), [BK[0], 0, BK[2] + 0.3]], { yaw: 0.2, elev: 0.1 }), K(s1 - s0, [...waist('leo'), ...waist('mom'), { a: 'kit', h: 0 }], { yaw: 0.04, elev: 0.08 })], { dof: 1.2, float: 0.3 }), lit(NIGHT)); }
shot('Goodnight, Christmas', 23, 108.2, END, BASE(basket(BK), openBox(BOX1, REST1, 0.35), openBox(BOX2, REST2, -0.3), stars([0.1, 2.15, -2.5], [2.5, 5.5], { radius: 0.5, size: 0.06 })), {
  kit: inBasket(BK, { rot: [0, 0.05, 0], eyes_closed: { from: 0 }, motion: KS, tilt: [{ t: 0, roll: 0.16, pitch: 0.24, ease: 0.01 }] }),
  leo: leo(LL, { rot: [0, 0.5, 0], actions: kneelAt(), sleep_from: 0, lean: [{ t: 0, a: 0.25 }], gaze: look(['kit', 0]) }),
  mom: mom(ML, { rot: [0, -0.55, 0], actions: kneelAt(), listen: 0, gaze: look(['leo', 0], [[0.1, 1.6, -2.7], 3.0]), mood: mood(['calm', 0, 20]) }),
  tree: tree(),
}, cam([K(0, [...full('leo'), ...full('mom'), ...TREE_BOX], { yaw: 0.0, elev: 0.12 }), K(END - 108.2, [...full('leo'), ...full('mom'), [-2.9, 0.4, -3.5], [2.6, 0.4, -3.0], [0, 2.2, -3.4]], { yaw: -0.12, elev: 0.14, top: 0.34, bottom: 0.13 })], { float: 0.3 }), lit(NIGHT, { exposure: 1.02 }));

shots.forEach((s, i) => { const n = shots[i + 1]; if (n && Math.abs(n.start_override - s.end_override) > 0.011) throw new Error(`gap or overlap after "${s.title}": ${s.end_override} → ${n.start_override}`); });
if (process.argv[2] === '--dry') console.log(shots.map((s, i) => `${i} ${s.start_override}-${s.end_override} ${s.title}`).join('\n'));
else {
  await call('PUT', `/api/episodes/${EP}/look`, { sky: 'storybook', clouds: 'few', hills: 'rolling', trees: 'few', dressing: 'none', river: 'none', houses: 'few', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'What’s Beneath the Christmas Tree?', end_text: 'Sweet goodnight!', title_card: true, end_card: true, title_seconds: 2.4, karaoke: true, fade_in_out: true });
  const scene = await call('GET', `/api/episodes/${EP}/scene`);
  for (const s of scene.shots || []) await call('DELETE', `/api/scene-shots/${s.id}`);
  for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
  console.log(`${shots.length} shots written`);
}
