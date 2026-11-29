// "What's Beneath the Christmas Tree?" — a Christmas Eve storybook in needle felt. One action per shot, on the word;
// exactly one bell, one train, one kitten; left/right mirrored for the viewer; the camera is still while the train moves.
// usage: node direction.mjs [--dry]     (episode 21; re-writes all its shots)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const SERVER = 'http://localhost:5175', EP = 21;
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
const mom = person(89, 1.035), leo = person(90, 0.653);
const kit = (pos, more = {}) => ({ card_id: 91, pos, scale: 0.34, ...more });
const TREE = [0.1, 0, -2.8];
const tree = () => ({ card_id: 92, pos: TREE, scale: 2.18 });
const ROOM = { type: 'xroom', pos: [0, 0, 0] };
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

const kneelAt = (more = []) => [A('kneel', 0, { down: 0.6, seconds: 40, hold: true, offset: 1.2 }), ...more];
// framing
const full = (a) => [{ a, h: 0 }, { a, h: 1.06 }, { a, h: 0.5, d: [-0.3, 0, 0] }, { a, h: 0.5, d: [0.3, 0, 0] }];
const waist = (a) => [{ a, h: 0.4 }, { a, h: 1.08 }, { a, h: 0.62, d: [-0.26, 0, 0] }, { a, h: 0.62, d: [0.26, 0, 0] }];
const bust = (a, h = 0.55) => [{ a, h }, { a, h: 1.08 }, { a, h: 0.78, d: [-0.24, 0, 0] }, { a, h: 0.78, d: [0.24, 0, 0] }];
const K = (t, fit, o = {}) => ({ t: r2(t), fit, top: 0.07, bottom: 0.21, side: 0.05, ...o });
const cam = (keys, o = {}) => ({ preset: 'group', keys, float: 0.7, dof: 0.8, transition: 'cut', ...o });
const TREE_BOX = [[-0.4, 0.5, -2.6], [0.6, 0.5, -2.6], [0.1, 1.55, -2.7]];
const TREE_ALL = [[-0.65, 0.1, -2.6], [0.85, 0.1, -2.6], [0.1, 2.15, -2.7]];

const grade = { exposure: 1.14, sat: 1.08, contrast: 1.05, temp: 0.1, shadows: '#141a48', highlights: '#fff0d8', vignette: 0.26, bloom: 0.45, threshold: 0.84 };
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

// ======================= INTRO =======================
{ const s0 = 0, s1 = 3.4;
  shot('Christmas Eve: the tree glows', 0, s0, s1, BASE(box1Rest(), box2Rest()), { tree: tree() },
    cam([K(0, [[-3.1, 0.5, -3.7], [3.1, 0.2, -3.4], [0, 3.0, -3.7]], { yaw: -0.16, elev: 0.2, top: 0.1, bottom: 0.12 }), K(s1 - s0, [[-1.5, 0.05, -2.2], [1.6, 0.05, -2.2], ...TREE_ALL], { yaw: 0.03, elev: 0.1, top: 0.1, bottom: 0.14 })], { float: 0.4 })); }
{ const s0 = 3.4, s1 = st(0);
  shot('Leo tiptoes to Mommy', 0, s0, s1, BASE(box1Rest(), box2Rest()), {
    leo: leo([-2.3, 0, -0.7], { motion: { type: 'path', to: [-0.35, 0, -0.9], start: 0, end: s1 - s0 }, gaze: look(['mom', 0], [[0.1, 1.5, -2.7], 2.1]) }),
    mom: mom([0.75, 0, -1.05], { rot: [0, -0.7, 0], gaze: look(['leo', 0]), actions: [A('wave', 0.4, { hand: 'left', seconds: 1.8 })] }),
    tree: tree(),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...TREE_BOX], { yaw: -0.06, elev: 0.1 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...TREE_BOX], { yaw: 0.06, elev: 0.09, zoom: 0.95 })])); }

// ======================= VERSE 1 · THE BELL =======================
const M1 = [0.78, 0, -1.05], L1 = [-0.3, 0, -0.85];
{ const s0 = st(0), s1 = st(1); // "What's beneath the Christmas tree?"
  shot('What’s beneath the Christmas tree?', 0, s0, s1, BASE(box1Rest(), box2Rest()), {
    leo: leo(L1, { rot: [0, 0.2, 0], gaze: look(['front', 0], [[0.1, 1.3, -2.7], rel(wt(0, 3), s0) - 0.2], [REST1, rel(wt(0, 4), s0) + 0.5]), actions: [A('hop', rel(wt(0, 3), s0), { height: 0.04, seconds: 0.6 })] }),
    mom: mom(M1, { rot: [0, -0.35, 0], gaze: look(['leo', 0], [[0.1, 1.2, -2.7], rel(wt(0, 2), s0)], ['leo', rel(wt(0, 4), s0) + 0.4]), actions: [A('present', rel(wt(0, 1), s0), { hand: 'right', seconds: 2.4 })] }),
    tree: tree(),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...TREE_BOX], { yaw: 0.12, elev: 0.1 }), K(s1 - s0, [...full('mom'), ...full('leo'), [...REST1], ...TREE_BOX], { yaw: -0.05, elev: 0.12 })])); }
{ const s0 = st(1), s1 = st(2); const sh = rel(wt(1, 0), s0); // "Shake the box and guess with me."
  shot('Shake the box', 1, s0, s1, BASE(BOX1({ pos: [-0.3, 0.3, -0.55], shake: [[sh + 0.1, sh + 1.5], [rel(wt(1, 4), s0), rel(wt(1, 4), s0) + 1.1]], carry: carried('leo') }), box2Rest()), {
    leo: leo(L1, { rot: [0, 0.12, 0], gaze: look([[-0.3, 0.4, -0.4], 0], ['front', rel(wt(1, 4), s0)], ['mom', rel(wt(1, 6), s0)]) }),
    mom: mom([0.5, 0, -0.95], { rot: [0, -0.6, 0], actions: kneelAt(), gaze: look(['leo', 0], ['front', rel(wt(1, 5), s0)]) }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 0.9 }, { a: 'mom', h: 0.2 }], { yaw: -0.12, elev: 0.1 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 0.9 }, { a: 'mom', h: 0.25 }], { yaw: 0.04, elev: 0.09, zoom: 0.94 })], { dof: 1.0 })); }
{ const s0 = st(2), s1 = st(3); const j = rel(wt(2, 2), s0); // "Hear that jingle? Can you tell?"
  shot('Hear that jingle?', 2, s0, s1, BASE(BOX1({ pos: [-0.3, 0.4, -0.55], shake: [[j - 0.35, j + 0.9]], carry: carried('leo', -1, 60, { y: 0.42, x: 0.16 }) }), stars([-0.15, 0.78, -0.5], [j, j + 0.45], { radius: 0.34, size: 0.045 })), {
    leo: leo(L1, { rot: [0, 0.25, 0], lean: [{ t: rel(wt(2, 0), s0), a: 0.6, ease: 0.7 }, { t: rel(wt(2, 3), s0), a: 0, ease: 0.8 }], gaze: look([[-0.25, 0.45, -0.4], 0], ['front', rel(wt(2, 3), s0)]) }),
    mom: mom([0.45, 0, -0.95], { rot: [0, -0.5, 0], actions: kneelAt(), gaze: look(['leo', 0], ['front', rel(wt(2, 3), s0)]), touch: [{ from: rel(wt(2, 0), s0) - 0.2, to: rel(wt(2, 3), s0) - 0.1, hand: 'left', self: [0.15, 0.63, 0.08], short: 0.6 }] }),
    tree: tree(),
  }, cam([K(0, [...bust('leo', 0.25), { a: 'mom', h: 0.35 }, { a: 'mom', h: 0.88 }], { yaw: 0.1, elev: 0.07, bottom: 0.2 }), K(s1 - s0, [...bust('leo', 0.25), { a: 'mom', h: 0.35 }, { a: 'mom', h: 0.88 }], { yaw: -0.08, elev: 0.06, bottom: 0.2, zoom: 0.93 })], { dof: 1.2 })); }
{ const s0 = st(3), s1 = st(4); const lift = rel(wt(3, 0), s0), name = rel(wt(3, 3), s0); // "Lift the lid. A silver bell!"
  const B = [0.05, 0, -0.55];
  shot('Lift the lid: a silver bell!', 3, s0, s1, BASE(BOX1({ pos: B, open: { at: lift + 0.15, dur: 1.1 } }),
    BELL({ size: 1.55, ring: [[name + 0.7, s1 - s0]], glint: [name + 0.2, name + 1.2], show: [lift + 0.9, 99], move: [{ t: lift + 0.9, p: [B[0], 0.02, B[2]], s: 0.5 }, { t: name + 0.35, p: [B[0], 0.42, B[2] + 0.03] }] }),
    spot([B[0], 0.4, B[2]], [[name - 0.2, 99]]), stars([B[0], 0.55, B[2] + 0.05], [name + 0.15, name + 1.0])), {
    leo: leo([-0.55, 0, -0.85], { rot: [0, 0.55, 0], gaze: look([[B[0], 0.25, B[2]], 0], [[B[0], 0.55, B[2]], name], ['front', name + 1.1]), actions: [A('yay', name + 0.35, { seconds: 1.4 })] }),
    mom: mom([0.85, 0, -1.0], { rot: [0, -0.65, 0], gaze: look([[B[0], 0.3, B[2]], 0], [[B[0], 0.55, B[2]], name]), actions: [A('clap', name + 0.7, { claps: 2, seconds: 1.4 })] }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), ...waist('mom'), [B[0], 0, B[2] + 0.2]], { yaw: 0.1, elev: 0.18, bottom: 0.3 }), K(name, [...full('leo'), ...waist('mom'), [B[0], 0.1, B[2] + 0.2], [B[0], 0.8, B[2]]], { yaw: 0.0, elev: 0.12, bottom: 0.3, zoom: 0.94 }), K(s1 - s0, [...full('leo'), [B[0] + 0.25, 0.1, B[2]], [B[0], 0.8, B[2]]], { yaw: -0.06, elev: 0.1, bottom: 0.3 })], { dof: 1.0 })); }

// ======================= REFRAIN · SWAY AND RING =======================
const M2 = [0.55, 0, -0.9], L2 = [-0.4, 0, -0.75];
const swayShot = (i, yaw, close) => { const s0 = st(i), s1 = st(i + 1);
  shot(`Sway left, sway right${close ? ' (close)' : ''}`, i, s0, s1, BASE(BELL({ carry: bellIn('leo'), ring: [[0.1, s1 - s0]] }), openBox(BOX1, REST1, 0.35), box2Rest()), {
    leo: leo(L2, { rot: [0, 0.06, 0], lean: leanLR(i, s0), gaze: look(['front', 0]) }),
    mom: mom(M2, { rot: [0, -0.08, 0], lean: leanLR(i, s0), gaze: look(['front', 0], ['leo', rel(wt(i, 3), s0) + 0.5], ['front', rel(wt(i, 4), s0) + 0.3]) }),
    tree: tree(),
  }, cam([K(0, close ? [...waist('leo'), ...waist('mom')] : [...full('leo'), ...full('mom'), ...TREE_BOX], { yaw, elev: 0.07 }), K(s1 - s0, close ? [...waist('leo'), ...waist('mom')] : [...full('leo'), ...full('mom'), ...TREE_BOX], { yaw: yaw * 0.7, elev: 0.08, zoom: 0.96 })], { float: 0.3 })); };
const ringShot = (i, s1, yaw, closeLeo) => { const s0 = st(i); const ring = rel(wt(i, 0), s0);
  shot(`Ring your bell${closeLeo ? ' (close)' : ' on Christmas night'}`, i, s0, s1, BASE(BELL({ carry: bellIn('leo'), ring: [[ring, ring + 3.3]], glint: [rel(wt(i, 2), s0), rel(wt(i, 4), s0)] }), openBox(BOX1, REST1, 0.35), box2Rest(), stars([-0.75, 0.62, -0.5], [rel(wt(i, 2), s0)], { radius: 0.32, size: 0.045 })), {
    leo: leo(L2, { rot: [0, 0.1, 0], gaze: look(['front', 0], [[-0.75, 0.55, -0.5], rel(wt(i, 2), s0) - 0.15], ['front', rel(wt(i, 4), s0)]), actions: [A('hop', rel(wt(i, 4), s0), { height: 0.035, seconds: 0.6 })] }),
    mom: mom(M2, { rot: [0, -0.35, 0], gaze: look(['leo', 0], ['front', rel(wt(i, 4), s0)]), actions: [A('clap', rel(wt(i, 1), s0), { claps: 3, seconds: 2.4 })] }),
    tree: tree(),
  }, cam(closeLeo ? [K(0, [...waist('leo'), [-0.95, 0.4, -0.55]], { yaw: -0.2, elev: 0.05 }), K(s1 - s0, [...waist('leo'), [-0.95, 0.4, -0.55]], { yaw: 0.0, elev: 0.07, zoom: 0.93 })]
    : [K(0, [...full('leo'), ...full('mom'), ...TREE_BOX], { yaw, elev: 0.1 }), K(s1 - s0, [...full('leo'), ...full('mom'), [-0.95, 0.4, -0.55]], { yaw: -yaw * 0.4, elev: 0.08 })], { dof: closeLeo ? 1.2 : 0.7 })); };
swayShot(4, 0.0, false); ringShot(5, st(6), 0.16, true); swayShot(6, 0.1, true); ringShot(7, 37.0, -0.18, false);
// interlude: on to the next present
{ const s0 = 37.0, s1 = st(8);
  shot('Look, another present!', 7, s0, s1, BASE(openBox(BOX1, REST1, 0.35), box2Rest(), spot([REST2[0], 0.25, REST2[2]], [[1.0, 99]]), stars([REST2[0], 0.45, REST2[2]], [1.3], { radius: 0.35, size: 0.05 })), {
    leo: leo([-0.45, 0, -0.9], { motion: { type: 'path', to: [0.35, 0, -1.1], start: 0.5, end: s1 - s0 }, gaze: look(['mom', 0], [[REST2[0], 0.2, REST2[2]], 0.8]) }),
    mom: mom([-1.1, 0, -0.95], { rot: [0, 0.8, 0], gaze: look(['leo', 0], [[REST2[0], 0.2, REST2[2]], 0.9]), actions: [A('point', 0.7, { hand: 'left', points: 1, seconds: 2.0 })] }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), ...full('mom'), [1.35, 0, -1.7]], { yaw: -0.05, elev: 0.12 }), K(s1 - s0, [...full('leo'), ...full('mom'), [1.35, 0, -1.7]], { yaw: 0.08, elev: 0.12 })], { transition: 'dissolve' })); }

// ======================= VERSE 2 · THE TRAIN =======================
const M3 = [-0.55, 0, -1.05], L3 = [0.45, 0, -0.85];
{ const s0 = st(8), s1 = st(9);
  shot('What’s beneath the tree? (2)', 8, s0, s1, BASE(openBox(BOX1, REST1, 0.35), box2Rest()), {
    leo: leo(L3, { rot: [0, -0.15, 0], gaze: look(['front', 0], [[0.1, 1.4, -2.7], rel(wt(8, 3), s0) - 0.2], [[REST2[0], 0.2, REST2[2]], rel(wt(8, 4), s0) + 0.4]), actions: [A('point', rel(wt(8, 3), s0) - 0.2, { hand: 'left', points: 1, seconds: 1.8 })] }),
    mom: mom(M3, { rot: [0, 0.4, 0], gaze: look(['leo', 0], [[0.1, 1.2, -2.7], rel(wt(8, 3), s0)]), actions: [A('nod', rel(wt(8, 4), s0), { nods: 1, amount: 10, seconds: 1.0 })] }),
    tree: tree(),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...TREE_BOX], { yaw: -0.14, elev: 0.1 }), K(s1 - s0, [...full('mom'), ...full('leo'), [1.35, 0, -1.7], ...TREE_BOX], { yaw: 0.04, elev: 0.12 })])); }
{ const s0 = st(9), s1 = st(10); const sh = rel(wt(9, 0), s0);
  shot('Shake the blue box', 9, s0, s1, BASE(openBox(BOX1, REST1, 0.35), BOX2({ pos: [0.45, 0.3, -0.55], shake: [[sh + 0.1, sh + 1.6], [rel(wt(9, 4), s0), rel(wt(9, 4), s0) + 1.2]], carry: carried('leo', -1, 60, { f: 0.33 }) })), {
    leo: leo(L3, { rot: [0, -0.12, 0], gaze: look([[0.45, 0.4, -0.4], 0], ['front', rel(wt(9, 4), s0)], ['mom', rel(wt(9, 6), s0)]) }),
    mom: mom([-0.4, 0, -0.95], { rot: [0, 0.6, 0], actions: kneelAt(), gaze: look(['leo', 0], ['front', rel(wt(9, 5), s0)]) }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 0.9 }, { a: 'mom', h: 0.2 }], { yaw: 0.14, elev: 0.1 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 0.9 }, { a: 'mom', h: 0.25 }], { yaw: -0.03, elev: 0.09, zoom: 0.94 })], { dof: 1.0 })); }
{ const s0 = st(10), s1 = st(11); const j = rel(wt(10, 2), s0);
  shot('Hear that rattle?', 10, s0, s1, BASE(BOX2({ pos: [0.45, 0.4, -0.55], shake: [[j - 0.3, j + 1.1]], carry: carried('leo', -1, 60, { y: 0.42, x: -0.16, f: 0.3 }) })), {
    leo: leo(L3, { rot: [0, -0.25, 0], lean: [{ t: rel(wt(10, 0), s0), a: -0.6, ease: 0.7 }, { t: rel(wt(10, 3), s0), a: 0, ease: 0.8 }], gaze: look([[0.4, 0.45, -0.4], 0], ['front', rel(wt(10, 3), s0)]) }),
    mom: mom([-0.35, 0, -0.95], { rot: [0, 0.5, 0], actions: kneelAt(), gaze: look(['leo', 0], ['front', rel(wt(10, 3), s0)]), touch: [{ from: rel(wt(10, 0), s0) - 0.2, to: rel(wt(10, 3), s0) - 0.1, hand: 'right', self: [0.15, 0.63, 0.08], short: 0.6 }] }),
    tree: tree(),
  }, cam([K(0, [...bust('leo', 0.25), { a: 'mom', h: 0.35 }, { a: 'mom', h: 0.88 }], { yaw: -0.1, elev: 0.07, bottom: 0.2 }), K(s1 - s0, [...bust('leo', 0.25), { a: 'mom', h: 0.35 }, { a: 'mom', h: 0.88 }], { yaw: 0.08, elev: 0.06, bottom: 0.2, zoom: 0.93 })], { dof: 1.2 })); }
{ const s0 = st(11), s1 = st(12); const one = rel(wt(11, 0), s0), ride = rel(wt(11, 4), s0); const B = [0.0, 0, -1.15];
  shot('One toy train!', 11, s0, s1, BASE(BOX2({ pos: B, open: { at: 0.05, dur: 0.7 } }),
    { type: 'train', pos: [0, 0, 0], show: [one + 0.15, 99], move: [{ t: one + 0.15, p: [B[0], 0.08, B[2]], s: 0.25, ry: 1.2 }, { t: one + 0.9, p: [B[0], 0.62, B[2] + 0.2], s: 0.8, ry: 1.2 }, { t: ride - 0.4, p: [B[0], 0.62, B[2] + 0.2], s: 0.8, ry: 1.4 }, { t: s1 - s0 - 0.1, p: [0.05, 0, -0.5], s: 1, ry: 1.5708 }] },
    spot([B[0], 0.6, B[2] + 0.2], [[one + 0.2, 99]]), stars([B[0], 0.75, B[2] + 0.25], [one + 0.7])), {
    leo: leo([0.9, 0, -0.95], { rot: [0, -0.7, 0], gaze: look([[B[0], 0.3, B[2]], 0], [[B[0], 0.7, B[2] + 0.2], one + 0.4], [[0.05, 0.3, -0.5], ride]), actions: [A('yay', one + 0.5, { seconds: 1.3 })] }),
    mom: mom([-0.95, 0, -1.2], { rot: [0, 0.7, 0], gaze: look([[B[0], 0.4, B[2]], 0], ['leo', ride]), actions: [A('present', one + 0.3, { hand: 'left', seconds: 2.0 })] }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), ...waist('mom'), [B[0], 0, B[2] + 0.4], [B[0], 1.05, B[2]]], { yaw: 0.0, elev: 0.13 }), K(s1 - s0, [...full('leo'), ...full('mom'), [-0.5, 0, -0.2], [0.65, 0, -0.2]], { yaw: 0.05, elev: 0.14 })], { dof: 0.9 })); }

// ======================= REFRAIN · LEAN AND RIDE =======================
const rider = (more) => leo([0, 0, -0.8], { ride: { equip: 2, seat: 'a' }, actions: [hold('sitRelax')], ...more });
const leanShot = (i, yaw, sx) => { const s0 = st(i), s1 = st(i + 1);
  shot('Lean to the left, lean to the right', i, s0, s1, BASE({ type: 'train', pos: [0, 0, -1.2], path: [{ t: 0, p: [0, -1.3], ry: 0 }, { t: s1 - s0, p: [0, -0.65], ry: 0 }] }, openBox(BOX2, [1.45, 0, -1.9], -0.3)), {
    leo: rider({ lean: leanLR(i, s0, 1.15), gaze: look(['front', 0]) }),
    mom: mom([sx, 0, -1.2], { rot: [0, sx > 0 ? -0.2 : 0.2, 0], lean: leanLR(i, s0), gaze: look(['front', 0], ['leo', rel(wt(i, 3), s0) + 0.6], ['front', rel(wt(i, 4), s0) + 0.4]) }),
    tree: tree(),
  }, cam([K(0, [...full('mom'), { a: 'leo', h: 1.12 }, [-0.55, 0, -0.55], [0.55, 0, -0.55]], { yaw, elev: 0.1, zoom: 0.94 }), K(s1 - s0, [...full('mom'), { a: 'leo', h: 1.12 }, [-0.55, 0, -0.1], [0.55, 0, -0.1]], { yaw, elev: 0.1, zoom: 0.94 })], { float: 0 })); };
const rideShot = (i, s1, dir) => { const s0 = st(i);
  shot('Ride the train on Christmas night', i, s0, s1, BASE({ type: 'train', pos: [0, 0, -0.7], path: [{ t: 0, p: [-1.25 * dir, -0.75], ry: 1.5708 * dir }, { t: s1 - s0, p: [0.85 * dir, -0.75], ry: 1.5708 * dir }] }, stars([0, 1.25, -1.0], [rel(wt(i, 4), s0)], { radius: 0.8, size: 0.05 })), {
    leo: rider({ gaze: look(['front', 0], ['mom', rel(wt(i, 2), s0) + 0.3], ['front', rel(wt(i, 4), s0)]), actions: [hold('sitRelax'), A('wave', rel(wt(i, 4), s0), { hand: dir > 0 ? 'right' : 'left', seconds: 1.6 })] }),
    mom: mom([1.25 * dir, 0, -1.75], { rot: [0, -0.5 * dir, 0], gaze: look(['leo', 0]), actions: [A('wave', rel(wt(i, 1), s0), { hand: 'left', seconds: 1.8 }), A('clap', rel(wt(i, 4), s0), { claps: 2, seconds: 1.4 })] }),
    tree: tree(),
  }, cam([K(0, [[-1.85, 0, -0.75], [1.85, 0, -0.75], [0, 1.75, -1.75]], { yaw: 0.0, elev: 0.12, side: 0.04 }), K(s1 - s0, [[-1.85, 0, -0.75], [1.85, 0, -0.75], [0, 1.75, -1.75]], { yaw: 0.0, elev: 0.12, side: 0.04 })], { float: 0, dof: 0.5 })); };
leanShot(12, 0.0, 1.15); rideShot(13, st(14), 1); leanShot(14, 0.06, -1.15); rideShot(15, 70.4, -1);

// ======================= VERSE 3 · THE KITTEN =======================
const BASKET = [1.2, 0, -2.45]; const basket = (p = BASKET) => ({ type: 'basket', pos: p, h: 0.19, cushion: 0.085 });
const inBasket = (p, more = {}) => kit([p[0], 0.0, p[2] - 0.02], more);
{ const s0 = 70.4, s1 = st(16);
  shot('Something is purring…', 15, s0, s1, BASE(basket()), {
    leo: leo([-0.55, 0, -0.85], { rot: [0, 0.5, 0], gaze: look(['mom', 0], [[1.2, 0.35, -2.45], 1.4]), actions: [A('hop', 1.6, { height: 0.04, seconds: 0.6 })] }),
    mom: mom([-1.3, 0, -1.2], { rot: [0, 0.8, 0], gaze: look(['leo', 0], [[1.2, 0.35, -2.45], 1.8]), touch: [{ from: 1.5, hand: 'right', self: [0.15, 0.63, 0.08], short: 0.6 }] }),
    tree: tree(),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...TREE_BOX], { yaw: 0.12, elev: 0.1 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...TREE_BOX], { yaw: -0.06, elev: 0.1, zoom: 0.96 })], { transition: 'dissolve' })); }
{ const s0 = st(16), s1 = st(17);
  shot('What’s beneath the tree? (3)', 16, s0, s1, BASE(basket()), {
    leo: leo([-0.55, 0, -0.85], { rot: [0, 0.35, 0], gaze: look(['front', 0], [[0.1, 1.2, -2.7], rel(wt(16, 3), s0)], [[1.2, 0.35, -2.45], rel(wt(16, 4), s0) + 0.6]) }),
    mom: mom([-1.3, 0, -1.2], { rot: [0, 0.7, 0], gaze: look(['leo', 0], [[0.1, 1.2, -2.7], rel(wt(16, 2), s0)]), actions: [A('present', rel(wt(16, 1), s0), { hand: 'left', seconds: 2.2 })] }),
    tree: tree(),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...TREE_BOX], { yaw: -0.06, elev: 0.1 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...TREE_BOX, [1.6, 0, -2.4]], { yaw: -0.14, elev: 0.14 })])); }
{ const s0 = st(17), s1 = st(18);
  shot('Peek around the back', 17, s0, s1, BASE(basket()), {
    leo: leo([-0.35, 0, -1.7], { motion: { type: 'path', to: [1.95, 0, -2.05], start: 0.1, end: s1 - s0 - 0.5 }, gaze: look([[1.2, 0.35, -2.45], 0]) }),
    kit: inBasket(BASKET, { rot: [0, 0.35, 0], motion: { type: 'sway', amount: 0.03, speed: 0.55 } }),
    mom: mom([-1.25, 0, -1.2], { rot: [0, 0.9, 0], gaze: look(['leo', 0], ['front', rel(wt(17, 4), s0)], ['leo', rel(wt(17, 4), s0) + 0.9]), actions: [A('nod', rel(wt(17, 4), s0), { nods: 2, amount: 10, seconds: 1.3 })] }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), ...full('mom'), ...TREE_BOX], { yaw: -0.1, elev: 0.12 }), K(s1 - s0, [...full('leo'), [0.85, 0, -2.45], [1.55, 0.6, -2.45]], { yaw: 0.28, elev: 0.14 })], { dof: 0.9 })); }
{ const s0 = st(18), s1 = st(19); const wh = rel(wt(18, 2), s0), purr = rel(wt(18, 5), s0);
  shot('See those whiskers? Hear that purr?', 18, s0, s1, BASE(basket(), spot([BASKET[0], 0.25, BASKET[2]], [[0, 99]], { intensity: 5, cone: 0.05 }), stars([1.2, 0.55, -2.35], [purr, purr + 0.5], { radius: 0.38, size: 0.035, color: '#ffc0d0' })), {
    kit: inBasket(BASKET, { rot: [0, 0.2, 0], pop: [r2(wh), r2(purr)], motion: { type: 'sway', amount: 0.07, speed: 0.7 } }),
    tree: tree(),
  }, cam([K(0, [{ a: 'kit', h: 0.05 }, { a: 'kit', h: 1.1 }, [0.78, 0.1, -2.35], [1.62, 0.1, -2.35]], { yaw: 0.22, elev: 0.14, top: 0.16, bottom: 0.28 }), K(s1 - s0, [{ a: 'kit', h: 0.35 }, { a: 'kit', h: 1.08 }, [0.9, 0.2, -2.35], [1.5, 0.2, -2.35]], { yaw: 0.02, elev: 0.08, top: 0.16, bottom: 0.28 })], { dof: 1.4, float: 0.5 })); }
const LK = [1.72, 0, -2.27];
{ const s0 = st(19), s1 = st(20); const s = rel(wt(19, 0), s0);
  shot('Stroke the kitten’s silky fur', 19, s0, s1, BASE(basket()), {
    kit: inBasket([BASKET[0] + 0.17, 0, BASKET[2]], { rot: [0, 0.15, 0], motion: { type: 'sway', amount: 0.03, speed: 0.55 } }),
    leo: leo(LK, { rot: [0, -0.65, 0], lean: [{ t: 0.1, a: -0.55 }], actions: [A('kneel', 0, { down: 0.6, seconds: 30, hold: true, offset: 1.2 })], gaze: look(['kit', 0], ['front', rel(wt(19, 3), s0) + 0.3]), touch: [{ from: s - 0.1, hand: 'right', p: [1.49, 0.43, -2.36], wob: { axis: [0.02, 0.025, 0.09], hz: 0.65 }, short: 0.75 }] }),
    tree: tree(),
  }, cam([K(0, [{ a: 'kit', h: 0.1 }, ...waist('leo'), [0.85, 0.1, -2.4]], { yaw: -0.2, elev: 0.18 }), K(s1 - s0, [{ a: 'kit', h: 0.2 }, ...bust('leo', 0.35), [0.95, 0.15, -2.4]], { yaw: -0.02, elev: 0.13 })], { dof: 1.1, float: 0.5 })); }

// ======================= LAST REFRAIN · ROCK AND SLEEP =======================
const BK = [0.1, 0, -0.65], ML = [0.92, 0, -1.1], LL = [-0.6, 0, -0.95];
const rockShot = (i, s1, yaw, asleep) => { const s0 = st(i);
  shot(asleep ? 'Rock gently (sleepy)' : 'Rock to the left, rock to the right', i, s0, s1, BASE(basket(BK)), {
    kit: inBasket(BK, { rot: [0, 0.05, 0], motion: { type: 'sway', amount: 0.05, speed: 0.55 }, ...(asleep ? { eyes_closed: { from: 0 } } : {}) }),
    leo: leo(LL, { rot: [0, 0.4, 0], actions: kneelAt(), lean: leanLR(i, s0, 0.85), gaze: look(['front', 0], ['kit', rel(wt(i, 4), s0) + 0.6]) }),
    mom: mom(ML, { rot: [0, -0.45, 0], actions: kneelAt(), lean: leanLR(i, s0, 0.85), gaze: look(['kit', 0], ['front', rel(wt(i, 3), s0)], ['leo', rel(wt(i, 4), s0) + 0.6]) }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), ...full('mom'), [BK[0], 0, BK[2] + 0.3], ...(asleep ? TREE_BOX : [])], { yaw, elev: 0.14 }), K(s1 - s0, [...full('leo'), ...full('mom'), [BK[0], 0, BK[2] + 0.3], ...(asleep ? TREE_BOX : [])], { yaw: yaw * 0.5, elev: 0.13, zoom: 0.96 })], { float: 0.25, transition: asleep ? 'dissolve' : 'cut' }), light({ grade: { exposure: asleep ? 1.06 : 1.12 } })); };
rockShot(20, st(21), 0.06, false);
{ const s0 = st(21), s1 = st(22); const nt = rel(wt(21, 3), s0);
  shot('Sleepy kitten, sweet goodnight', 21, s0, s1, BASE(basket(BK), stars([BK[0], 0.7, BK[2]], [nt], { radius: 0.5, size: 0.035 })), {
    kit: inBasket([BK[0] - 0.19, 0, BK[2]], { rot: [0, 0.05, 0], eyes_closed: { from: rel(wt(21, 2), s0) }, motion: { type: 'sway', amount: 0.03, speed: 0.55 } }),
    leo: leo([-0.48, 0, -0.82], { rot: [0, 0.6, 0], actions: kneelAt(), gaze: look(['kit', 0]), touch: [{ from: 0.7, hand: 'left', p: [-0.21, 0.42, -0.65], wob: { axis: [0, 0.015, 0.05], hz: 0.4 }, short: 0.75 }] }),
    tree: tree(),
  }, cam([K(0, [{ a: 'kit', h: 0 }, { a: 'kit', h: 1.1 }, ...waist('leo'), [0.55, 0.1, -0.5]], { yaw: -0.05, elev: 0.12 }), K(s1 - s0, [{ a: 'kit', h: 0 }, { a: 'kit', h: 1.08 }, ...bust('leo', 0.4), [0.45, 0.1, -0.5]], { yaw: 0.08, elev: 0.1, zoom: 0.95 })], { dof: 1.3, float: 0.4, transition: 'dissolve' }), light({ grade: { exposure: 1.09 } })); }
rockShot(22, st(23), -0.14, true);
{ const s0 = st(23), s1 = 108.2; const gn = rel(wt(23, 2), s0);
  shot('Sweet goodnight', 23, s0, s1, BASE(basket(BK)), {
    kit: inBasket(BK, { rot: [0, 0.05, 0], eyes_closed: { from: 0 }, motion: { type: 'sway', amount: 0.03, speed: 0.55 } }),
    leo: leo(LL, { rot: [0, 0.5, 0], actions: kneelAt(), sleep_from: r2(wt(23, 3) + 1.0), lean: [{ t: 0.2, a: 0.25, ease: 2.0 }], gaze: look(['kit', 0]) }),
    mom: mom(ML, { rot: [0, -0.55, 0], actions: kneelAt(), gaze: look(['kit', 0], ['leo', gn], ['front', gn + 1.8]), listen: 0 }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), ...full('mom'), [BK[0], 0, BK[2] + 0.3]], { yaw: 0.16, elev: 0.1 }), K(s1 - s0, [...waist('leo'), ...waist('mom'), { a: 'kit', h: 0 }], { yaw: 0.0, elev: 0.1 })], { dof: 1.1, float: 0.4, transition: 'dissolve' }), light({ grade: { exposure: 1.06 } })); }
{ const s0 = 108.2, s1 = END; // music box: everyone settles, the camera drifts back to the tree and the snowy window
  shot('Goodnight, Christmas', 23, s0, s1, BASE(basket(BK), openBox(BOX1, REST1, 0.35), openBox(BOX2, REST2, -0.3), stars([0.1, 2.15, -2.5], [2.5, 5.5], { radius: 0.5, size: 0.06 })), {
    kit: inBasket(BK, { rot: [0, 0.05, 0], eyes_closed: { from: 0 }, motion: { type: 'sway', amount: 0.03, speed: 0.55 } }),
    leo: leo(LL, { rot: [0, 0.5, 0], actions: kneelAt(), sleep_from: 0, lean: [{ t: 0, a: 0.25 }], gaze: look(['kit', 0]) }),
    mom: mom(ML, { rot: [0, -0.55, 0], actions: kneelAt(), listen: 0, gaze: look(['leo', 0], [[0.1, 1.6, -2.7], 3.0]) }),
    tree: tree(),
  }, cam([K(0, [...full('leo'), ...full('mom'), ...TREE_BOX], { yaw: 0.0, elev: 0.12 }), K(s1 - s0, [...full('leo'), ...full('mom'), [-2.9, 0.4, -3.5], [2.6, 0.4, -3.0], [0, 2.2, -3.4]], { yaw: -0.12, elev: 0.14, top: 0.34, bottom: 0.13 })], { float: 0.3, transition: 'dissolve' }), light({ grade: { exposure: 1.02, vignette: 0.36 } })); }

shots.forEach((s, i) => { const n = shots[i + 1]; if (n && Math.abs(n.start_override - s.end_override) > 0.011) throw new Error(`gap or overlap after "${s.title}": ${s.end_override} → ${n.start_override}`); });
if (process.argv[2] === '--dry') console.log(shots.map((s, i) => `${i} ${s.start_override}-${s.end_override} ${s.title}`).join('\n'));
else {
  await call('PUT', `/api/episodes/${EP}/look`, { sky: 'storybook', clouds: 'few', hills: 'rolling', trees: 'few', dressing: 'none', river: 'none', houses: 'few', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'What’s Beneath the Christmas Tree?', end_text: 'Sweet goodnight!', title_card: true, end_card: true, karaoke: true, fade_in_out: true });
  const scene = await call('GET', `/api/episodes/${EP}/scene`);
  for (const s of scene.shots || []) await call('DELETE', `/api/scene-shots/${s.id}`);
  for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
  console.log(`${shots.length} shots written`);
}
