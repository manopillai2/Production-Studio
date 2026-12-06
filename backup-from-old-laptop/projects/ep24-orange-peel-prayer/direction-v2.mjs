// "Orange Peel Prayer": snowy garden outside, cosy living room inside. One action per shot, on the word; the chorus is
// acted the same way both times from new angles; clean cuts; faces lit from the front.
// usage: node direction.mjs [--dry]   (episode 24 only)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const SERVER = 'http://localhost:5175', EP = 29;
const call = async (m, u, b) => { const r = await fetch(SERVER + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const T = JSON.parse(fs.readFileSync(path.join(DIR, 'music/timing.json'), 'utf8'));
const BEAT = JSON.parse(fs.readFileSync(path.join(DIR, 'music/beats.json'), 'utf8')).period;
const L = T.lines, END = 119.18;
const st = (i) => L[i].start; const wt = (i, n) => L[i].words[n]?.start ?? st(i);
const r2 = (x) => +x.toFixed(2);

// ---------- cast ----------
const A = (move, at, extra = {}) => ({ move, at: r2(Math.max(0, at)), ...extra });
const look = (...k) => k.map(([to, t = 0]) => ({ t: r2(Math.max(0, t)), to, ease: 0.9 })).sort((p, q) => p.t - q.t);
const mood = (...k) => k.map(([m, t = 0, dur = 60]) => ({ m, t: r2(Math.max(0, t)), dur }));
const person = (card_id, scale, toon) => (pos, more = {}) => ({ card_id, pos, scale, toon, listen: r2(BEAT * 2), warm: true, ...more });
const HOLLY = 128, LEO = 129, BUN = 127;
const holly = person(HOLLY, 0.76, 'holly'), leo = person(LEO, 0.66, 'sunny');
const hollyOut = person(HOLLY, 0.76, 'holly_snow'), leoOut = person(LEO, 0.66, 'sunny_snow');
const bun = (pos, more = {}) => ({ card_id: BUN, pos, scale: 0.7, face: 'eyes', warm: true, ...more });

// ---------- places ----------
const TREE = [1.4, 0, -2.15]; const WIN = { x: -0.85, y: 0.4, w: 1.7, h: 1.65 }; const SILL = [-0.5, 0.385, -3.13];
const BOW = [1.2, 0.74, -1.56];
const HOUSE = [-1.75, 0, -2.9], DOOR = [-1.55, 0, -2.35], GATE = [1.55, 0, -1.0];
const room = (o = {}) => ({ type: 'wroom', window: WIN, frost: 0.22, flakes: 55, ...o });
const tree = (o = {}) => ({ type: 'wtree', pos: TREE, height: 1.9, radius: 0.68, bow_space: BOW[1], ...o });
const bowItem = (o = {}) => ({ type: 'wbow', pos: BOW, size: 0.95, rot_y: -0.2, ...o });
const garden = (o = {}) => ({ type: 'wgarden', cottage: { pos: HOUSE, rot_y: 0.3, ...o.cottage }, path_to: [1.2, 0, 0.2], clear: [[1.6, -1.6, 1.6]], ...o.extra });
const gateItem = (o = {}) => ({ type: 'gate', pos: GATE, rot_y: -0.5, width: 0.95, fence: 2.2, ...o });
const robin = (o = {}) => ({ type: 'robin', pos: SILL, size: 1.2, rot_y: 0.15, ...o });
const motes = { type: 'motes', at: [0, 1.4, -1.5], box: [4.2, 2, 2.2], n: 55, color: '#ffe0a0', opacity: 0.45, size: 0.018 };
const stars = (at, times, o = {}) => ({ type: 'sparkles', at, times: times.map(r2), radius: 0.4, size: 0.055, ...o });
/** Inside: room + tree (+ the bow once it is tied). Extra items start at index 2 (3 with the bow). */
const IN = (...more) => [room(), tree(), ...more, motes];
const OUT = (...more) => [garden(), gateItem(), ...more];

// ---------- framing ----------
const full = (a) => [{ a, h: 0 }, { a, h: 1.12 }, { a, h: 0.5, d: [-0.26, 0, 0] }, { a, h: 0.5, d: [0.26, 0, 0] }];
const waist = (a) => [{ a, h: 0.36 }, { a, h: 1.14 }, { a, h: 0.65, d: [-0.24, 0, 0] }, { a, h: 0.65, d: [0.24, 0, 0] }];
const face = (a) => [{ a, h: 0.52 }, { a, h: 1.14 }, { a, h: 0.78, d: [-0.22, 0, 0] }, { a, h: 0.78, d: [0.22, 0, 0] }];
const K = (t, fit, o = {}) => ({ t: r2(t), fit, top: 0.08, bottom: 0.27, side: 0.06, ...o });
const cam = (keys, o = {}) => ({ preset: 'group', keys, float: 0.4, dof: 0.8, transition: 'cut', ...o });
const WINBOX = [[WIN.x - 1.0, 0.35, -3], [WIN.x + 1.0, 0.35, -3], [WIN.x, 2.2, -3]];
const TREEBOX = [[0.75, 0.1, -2.0], [2.05, 0.1, -2.0], [1.4, 2.2, -2.15]];
const HOUSEBOX = [[-3.7, 0, -3.4], [0.2, 0, -2.2], [-1.75, 3.5, -2.9]];
const GATEBOX = [[0.85, 0, -0.75], [2.2, 0, -1.35], [1.55, 1.15, -1.0]];
const TREETOP = [[1.15, 0.6, -2.0], [1.7, 1.7, -2.1]];
const ROBINBOX = [[SILL[0] - 0.28, 0.36, -3.1], [SILL[0] + 0.28, 0.36, -3.1], [SILL[0], 0.84, -3.1]];

// ---------- light ----------
const grade = { exposure: 1.08, sat: 1.1, contrast: 1.06, temp: 0, shadows: '#141a48', highlights: '#fff0d8', vignette: 0.24, bloom: 0.3, threshold: 0.88 };
const light = (o = {}) => ({ preset: 'night', grade: { ...grade, ...o.grade }, cine: { hemi: { sky: '#dfe4ff', ground: '#c08a66', i: 1.15 }, sun: { color: '#ffdfbc', i: 2.5, pos: [1.2, 2.4, 4.6] }, rim: { color: '#ffab6a', i: 1.2 }, env: 0.34, ...o.cine } });
const WARM = light();
const MOON = light({ cine: { hemi: { sky: '#cfdcff', ground: '#9a7a78', i: 1.15 }, sun: { color: '#eee8ff', i: 2.3, pos: [-2.0, 2.6, 4.2] }, rim: { color: '#7fa6ff', i: 1.8 }, env: 0.34 }, grade: { temp: -0.05 } });
const SNOWY = light({ cine: { hemi: { sky: '#c8dcff', ground: '#8890c0', i: 1.2 }, sun: { color: '#ffe8d2', i: 2.2, pos: [1.6, 2.8, 4.4] }, rim: { color: '#8fb4ff', i: 1.8 }, env: 0.3 }, grade: { temp: -0.03, vignette: 0.22, bloom: 0.38 } });

const shots = [];
/** shot(title, line, t0, t1, equipment, cast {name: actor}, camera, lighting): names stand for actor numbers. */
const shot = (title, line, t0, t1, equipment, cast, camera, lighting = WARM) => {
  const names = Object.keys(cast); const idx = (v) => (typeof v === 'string' && names.includes(v) ? names.indexOf(v) : v);
  const walk = (o) => { if (Array.isArray(o)) return o.map(walk); if (!o || typeof o !== 'object') return o; return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, ['a', 'who', 'to'].includes(k) ? (Array.isArray(v) ? walk(v) : idx(v)) : walk(v)])); };
  shots.push({ title, line_from: line, line_to: line, start_override: r2(t0), end_override: r2(t1), setting: { scale: 1, equipment: walk(equipment) }, actors: walk(Object.values(cast)), camera: walk(camera), lighting });
};
/** Seconds (inside the shot that starts at s0) when word n of line i is sung. */
const w = (i, n, s0) => r2(wt(i, n) - s0);

// ===================== OPENING =====================
shot('A snowy Christmas night: the cottage', 0, 0, 4.8, OUT(), {
  holly: hollyOut([-0.55, 0, -1.5], { rot: [0, 0.25, 0], gaze: look(['front', 0], [[2, 3, -6], 2.4]), mood: mood(['wonder', 0, 2.4], ['happy', 2.4]), actions: [A('wave', 1.0, { hand: 'right', waves: 2, seconds: 2 })] }),
}, cam([K(0, [...HOUSEBOX, [1.8, 0, -1], [2.5, 4.4, -6]], { yaw: -0.14, elev: 0.14, top: 0.24 }), K(4.8, [...full('holly'), [-2.9, 0, -2.8], [-1.75, 2.9, -2.9]], { yaw: 0.04, elev: 0.08, top: 0.2 })], { dof: 0.5, float: 0.3 }), SNOWY);
shot('Two children by the frosty window', 0, 4.8, st(0), IN(), {
  holly: holly([0.15, 0, -2.05], { rot: [0, -0.55, 0], gaze: look(['leo', 0], [[-0.85, 1.3, -3.4], 2.2]), mood: mood(['happy', 0, 2.2], ['wonder', 2.2]) }),
  leo: leo([-1.55, 0, -2.0], { rot: [0, 0.6, 0], gaze: look([[-0.85, 1.2, -3.4], 0], ['holly', 1.8], [[-0.85, 1.2, -3.4], 3.4]), mood: mood(['curious', 0, 2], ['wonder', 2]) }),
}, cam([K(0, [...full('holly'), ...full('leo'), ...WINBOX, ...TREEBOX], { yaw: 0.22, elev: 0.1 }), K(st(0) - 4.8, [...full('holly'), ...full('leo'), ...WINBOX], { yaw: 0.06, elev: 0.07 })], { dof: 0.8 }), WARM);

// ===================== VERSE 1 =====================
{ const s0 = st(0), s1 = st(1);
  shot('Snow is on the window', 0, s0, s1, IN(), {
    leo: leo([-1.5, 0, -2.2], { rot: [0, 0.75, 0], gaze: look([[-0.85, 1.0, -3.2], 0], ['front', w(0, 4, s0) + 0.5]), mood: mood(['wonder', 0, 2.2], ['delight', 2.2]), actions: [A('point', w(0, 0, s0), { hand: 'left', points: 1, seconds: 2 })] }),
  }, cam([K(0, [...full('leo'), ...WINBOX], { yaw: 0.28, elev: 0.08 }), K(s1 - s0, [...waist('leo'), ...WINBOX], { yaw: 0.16, elev: 0.08 })], { dof: 0.7 }), MOON); }
{ const s0 = st(1), s1 = st(2);
  shot('Stars are in the sky', 1, s0, s1, IN(stars([-0.55, 1.75, -3.35], [w(1, 0, s0), w(1, 4, s0)], { radius: 0.5, size: 0.06 })), {
    holly: holly([0.35, 0, -2.2], { rot: [0, -0.8, 0], gaze: look([[-0.5, 1.75, -4], 0]), mood: mood(['wonder', 0]), actions: [A('lookUp', 0.1, { hand: 'right', seconds: 2.3 })] }),
  }, cam([K(0, [...waist('holly'), ...WINBOX], { yaw: -0.06, elev: 0.03 }), K(s1 - s0, [[-1.5, 0.7, -3], [-0.7, 2.15, -3], ...waist('holly')], { yaw: -0.02, elev: 0.02, bottom: 0.24 })], { dof: 0.6, float: 0.2 }), MOON); }
{ const s0 = st(2), s1 = st(3);
  shot('Someone’s at the garden gate', 2, s0, s1, OUT(stars([1.65, 0.75, -1.3], [w(2, 3, s0)], { radius: 0.35, size: 0.045 })), {
    bun: bun([1.62, 0, -1.22], { rot: [0, -0.5, 0], gaze: look(['front', 0]), actions: [A('wave', w(2, 1, s0), { hand: 'right', waves: 1, seconds: 1.1 }), A('nod', w(2, 4, s0), { nods: 1, seconds: 0.9 })] }),
  }, cam([K(0, [...GATEBOX, [0.2, 0, -1.5], [1.6, 1.9, -2.5]], { yaw: -0.52, elev: 0.16 }), K(s1 - s0, [...GATEBOX], { yaw: -0.5, elev: 0.16 })], { dof: 0.9 }), SNOWY); }
{ const s0 = st(3), s1 = st(4);
  shot('Let’s go and say hi!', 3, s0, s1, OUT(), {
    holly: hollyOut([-0.75, 0, -1.2], { motion: { type: 'path', to: [-0.05, 0, -0.65], start: 0, end: 1.9 }, rot: [0, 0.6, 0], gaze: look(['front', 0], ['bun', 2.2]), mood: mood(['excitement', 0]), actions: [A('wave', w(3, 4, s0), { hand: 'right', waves: 2, seconds: 1.4 })] }),
    leo: leoOut([-1.25, 0, -0.7], { motion: { type: 'path', to: [-0.7, 0, -0.35], start: 0, end: 1.5 }, rot: [0, 0.6, 0], gaze: look(['front', 0], ['bun', 2.4]), mood: mood(['delight', 0]), actions: [A('wave', w(3, 4, s0) + 0.15, { hand: 'left', waves: 2, seconds: 1.4 })] }),
    bun: bun([1.62, 0, -1.22], { rot: [0, -0.9, 0], gaze: look(['holly', 0]) }),
  }, cam([K(0, [...full('holly'), ...full('leo'), ...GATEBOX], { yaw: 0.06, elev: 0.1 }), K(s1 - s0, [...full('holly'), ...full('leo'), ...GATEBOX], { yaw: 0.0, elev: 0.1, zoom: 0.96 })]), SNOWY); }
{ const s0 = st(4), s1 = st(5);
  shot('It’s a little bunny', 4, s0, s1, [garden(), gateItem({ open: { at: 0.1, dur: 1.3 } }), stars([1.35, 0.55, -0.55], [w(4, 3, s0)], { radius: 0.36, size: 0.04 })], {
    bun: bun([1.62, 0, -1.22], { motion: { type: 'path', to: [1.2, 0, -0.45], start: 0.6, end: 2.1 }, rot: [0, -0.35, 0], gaze: look(['front', 0]), actions: [A('wave', w(4, 3, s0) + 0.45, { hand: 'right', waves: 1, seconds: 1.0 })] }),
  }, cam([K(0, [...full('bun'), ...GATEBOX], { yaw: -0.3, elev: 0.1 }), K(s1 - s0, [...full('bun')], { yaw: -0.18, elev: 0.07, top: 0.12, bottom: 0.26 })], { dof: 1.3 }), SNOWY); }
{ const s0 = st(5), s1 = st(6);
  shot('Cold from head to toe', 5, s0, s1, OUT(), {
    bun: bun([0.75, 0, -0.35], { rot: [0, 0.05, 0], gaze: look(['front', 0]), actions: [A('shiver', 0.05, { seconds: 2.2 })] }),
    holly: hollyOut([-0.1, 0, -0.65], { rot: [0, 0.65, 0], gaze: look(['bun', 0]), mood: mood(['curious', 0, 0.8], ['affection', 0.8]) }),
  }, cam([K(0, [...full('bun'), ...waist('holly')], { yaw: 0.04, elev: 0.08 }), K(s1 - s0, [...full('bun'), ...waist('holly')], { yaw: -0.08, elev: 0.07, zoom: 0.94 })], { dof: 1.2 }), SNOWY); }
{ const s0 = st(6), s1 = st(7);
  shot('Come inside our cosy house', 6, s0, s1, [garden({ cottage: { door: { at: w(6, 1, s0), dur: 1.4 } } }), gateItem()], {
    holly: hollyOut([-0.75, 0, -1.65], { rot: [0, 0.5, 0], gaze: look(['bun', 0], [[-1.75, 0.9, -2.9], w(6, 3, s0)], ['bun', 2.5]), mood: mood(['happy', 0]), actions: [A('present', w(6, 1, s0), { hand: 'left', seconds: 2.4 })] }),
    bun: bun([0.2, 0, -1.0], { rot: [0, -0.75, 0], gaze: look(['holly', 0], [[-1.75, 0.8, -2.9], w(6, 3, s0)]) }),
  }, cam([K(0, [...full('holly'), ...full('bun'), [-2.5, 0, -2.7], [-1.6, 1.8, -2.8]], { yaw: 0.14, elev: 0.1 }), K(s1 - s0, [...full('holly'), ...full('bun'), [-2.4, 0, -2.7], [-1.6, 1.75, -2.8]], { yaw: 0.26, elev: 0.09, zoom: 0.96 })], { dof: 0.7 }), SNOWY); }
{ const s0 = st(7), s1 = st(8);
  shot('Out of all that snow', 7, s0, s1, [garden({ cottage: { door: { at: -3, dur: 0.5 } } }), gateItem()], {
    bun: bun([-0.35, 0, -1.2], { motion: { type: 'path', to: [-1.15, 0, -1.95], start: 0, end: s1 - s0 }, rot: [0, -2.32, 0], face_travel: false }),
    leo: leoOut([0.35, 0, -0.9], { motion: { type: 'path', to: [-0.35, 0, -1.4], start: 0, end: s1 - s0 }, rot: [0, -2.19, 0], face_travel: false, mood: mood(['happy', 0]) }),
  }, cam([K(0, [...full('bun'), ...full('leo'), [-2.3, 0, -2.7], [-1.6, 1.8, -2.8]], { yaw: 0.48, elev: 0.12 }), K(s1 - s0, [...full('bun'), ...full('leo'), [-2.2, 0, -2.7], [-1.6, 1.8, -2.8]], { yaw: 0.52, elev: 0.12 })], { dof: 0.7 }), SNOWY); }

// ===================== CHORUS: the same actions every time, new angles =====================
const CH = { holly: [-0.3, 0, -1.35], leo: [-1.05, 0, -1.0], bun: [0.45, 0, -0.95] };
const chorus = (i, round) => {
  const side = round ? -1 : 1; const bird = round ? [robin({ tilt: [{ t: 0.4, a: 0.25 }, { t: 1.8, a: -0.2 }] })] : [];
  const cast = (k, s0, extra) => ({
    holly: holly(CH.holly, { rot: [0, 0.12, 0], ...extra.holly }),
    leo: leo(CH.leo, { rot: [0, 0.22, 0], ...extra.leo }),
    bun: bun(CH.bun, { rot: [0, -0.22, 0], ...extra.bun }),
  });
  { const n = i, s0 = st(n), s1 = st(n + 1);
    shot(`A place beside the tree${round ? ' (2)' : ''}`, n, s0, s1, [room(), tree(), bowItem(), ...bird, motes], cast(0, s0, {
      holly: { gaze: look(['bun', 0], ['front', w(n, 3, s0)]), mood: mood(['affection', 0]), actions: [A('present', w(n, 1, s0), { hand: 'left', seconds: 2.4 })] },
      leo: { gaze: look(['bun', 0], ['front', w(n, 3, s0) + 0.3]), mood: mood(['happy', 0]) },
      bun: { gaze: look(['holly', 0], ['front', w(n, 3, s0)]) },
    }), cam([K(0, [...waist('holly'), ...waist('leo'), ...full('bun'), ...TREETOP], { yaw: 0.2 * side, elev: 0.08 }), K(s1 - s0, [...waist('holly'), ...waist('leo'), ...full('bun')], { yaw: 0.06 * side, elev: 0.06, zoom: 0.93 })], { dof: 1.3 })); }
  { const n = i + 1, s0 = st(n), s1 = st(n + 1);
    shot(`Just for you and just for me${round ? ' (2)' : ''}`, n, s0, s1, [room(), tree(), bowItem(), ...bird, motes], {
      holly: holly(CH.holly, { rot: [0, 0.35, 0], gaze: look(['bun', 0], ['front', w(n, 5, s0)]), mood: mood(['affection', 0, 1.4], ['happy', 1.4]), actions: [A('greet', w(n, 2, s0) - 0.1, { seconds: 1.3 })], touch: [{ from: w(n, 5, s0), to: 60, hand: 'right', self: [0.03, 0.55, 0.14], short: 0.9 }] }),
      bun: bun(CH.bun, { rot: [0, -0.5, 0], gaze: look(['holly', 0]), actions: [A('hop', w(n, 6, s0) - 0.1, { seconds: 1.0 })] }),
    }, cam([K(0, [...waist('holly'), ...full('bun')], { yaw: 0.2 * side, elev: 0.07 }), K(s1 - s0, [...waist('holly'), ...full('bun')], { yaw: 0.1 * side, elev: 0.06, zoom: 0.94 })], { dof: 1.2 })); }
  { const n = i + 2, s0 = st(n), s1 = st(n + 1); const up = [1.4, 1.95, -2.1];
    shot(`Christmas lights are shining bright${round ? ' (2)' : ''}`, n, s0, s1, [room(), tree({ shine: [w(n, 1, s0), w(n, 4, s0)] }), bowItem(), ...bird, stars([1.4, 1.5, -1.5], [w(n, 3, s0), w(n, 4, s0)], { radius: 0.7, size: 0.05 }), motes], {
      leo: leo([-0.35, 0, -1.15], { rot: [0, 0.2, 0], gaze: look([up, 0], ['front', w(n, 4, s0)]), mood: mood(['wonder', 0, 1.8], ['delight', 1.8]), actions: [A('lookUp', w(n, 1, s0) - 0.2, { hand: 'right', seconds: 2.2 })] }),
      bun: bun([0.5, 0, -0.75], { rot: [0, 0.12, 0], gaze: look([up, 0], ['front', w(n, 4, s0) + 0.2]) }),
    }, cam([K(0, [...waist('leo'), ...full('bun'), ...TREETOP], { yaw: -0.2 * side, elev: 0.04 }), K(s1 - s0, [...waist('leo'), ...full('bun'), ...TREETOP], { yaw: -0.1 * side, elev: 0.04, zoom: 0.93 })], { dof: 1.2 })); }
  { const n = i + 3, s0 = st(n), s1 = round ? 82.5 : 45.2;
    shot(`Come and share our joy tonight${round ? ' (2)' : ''}`, n, s0, s1, [room(), tree({ shine: [w(n, 4, s0)] }), bowItem(), ...bird, motes], cast(3, s0, {
      holly: { gaze: look(['front', 0]), mood: mood(['joy', w(n, 4, s0), 2], ['happy', 0, w(n, 4, s0)]), actions: [A('clap', w(n, 2, s0), { claps: 3, seconds: 2.4 })] },
      leo: { gaze: look(['front', 0]), mood: mood(['delight', 0]), actions: [A('yay', w(n, 4, s0) - 0.2, { seconds: 1.5 })] },
      bun: { gaze: look(['front', 0]), actions: [A('hop', w(n, 3, s0), { seconds: 1.6 })] },
    }), cam([K(0, [...waist('holly'), ...waist('leo'), ...full('bun')], { yaw: -0.22 * side, elev: 0.06 }), K(s1 - s0, [...waist('holly'), ...waist('leo'), ...waist('bun')], { yaw: -0.04 * side, elev: 0.05, zoom: 0.95 })], { dof: 1.4 })); }
};
// The bow is only there after it has been tied, so the first chorus has none.
const before = shots.length; chorus(8, 0);
for (let k = before; k < shots.length; k++) shots[k].setting.equipment = shots[k].setting.equipment.filter((e) => e.type !== 'wbow');

// ===================== VERSE 2: the red ribbon =====================
const rib = (who, o = {}) => ({ type: 'wribbon', size: 1.0, pos: [0.65, 0.3, -1.45], carry: [{ who, from: -1, to: 60, y: 0.43, f: 0.23, blend: 0.5, ...o }] });
{ const s0 = 45.2, s1 = st(12);
  shot('A red ribbon by the presents', 12, s0, s1, IN({ type: 'wribbon', size: 1.0, pos: [0.55, 0.0, -1.3] }, stars([0.55, 0.15, -1.25], [0.7, 1.9], { radius: 0.3, size: 0.04 })), {
    bun: bun([-0.15, 0, -1.1], { motion: { type: 'path', to: [0.15, 0, -1.2], start: 0.3, end: 1.7 }, rot: [0, 0.3, 0], face_travel: false, gaze: look([[0.55, 0.1, -1.3], 0], ['front', 2.2]) }),
  }, cam([K(0, [...full('bun'), [0.85, 0, -1.2], [0.5, 0.8, -1.3]], { yaw: -0.2, elev: 0.2 }), K(s1 - s0, [...full('bun'), [0.85, 0, -1.2]], { yaw: -0.1, elev: 0.14, zoom: 0.95 })], { dof: 1.3 })); }
{ const s0 = st(12), s1 = st(13);
  shot('Bunny brings a ribbon', 12, s0, s1, IN(rib('bun')), {
    bun: bun([0.5, 0, -1.05], { motion: { type: 'path', to: [-0.05, 0, -0.9], start: 0.2, end: 2.3 }, rot: [0, -0.7, 0], face_travel: false, gaze: look(['holly', 0], ['front', 1.8]) }),
    holly: holly([-0.8, 0, -1.15], { rot: [0, 0.35, 0], gaze: look(['bun', 0]), mood: mood(['surprise', 0.2, 0.9], ['delight', 1.1]), actions: [A('clap', 1.5, { claps: 1, seconds: 1.0 })] }),
  }, cam([K(0, [...full('bun'), ...full('holly')], { yaw: 0.08, elev: 0.09 }), K(s1 - s0, [...full('bun'), ...full('holly')], { yaw: -0.04, elev: 0.08, zoom: 0.94 })], { dof: 1.1 })); }
{ const s0 = st(13), s1 = st(14);
  shot('Red as red can be', 13, s0, s1, IN(rib('bun', { y: 0.47, f: 0.25 }), stars([0.05, 0.3, -0.55], [w(13, 2, s0)], { radius: 0.24, size: 0.032 })), {
    bun: bun([0.0, 0, -0.85], { rot: [0, 0.0, 0], gaze: look(['front', 0]), actions: [A('nod', w(13, 2, s0), { nods: 1, seconds: 0.9 })] }),
  }, cam([K(0, [...full('bun')], { yaw: -0.14, elev: 0.08, top: 0.1, bottom: 0.26 }), K(s1 - s0, [...waist('bun'), { a: 'bun', h: 0.2 }], { yaw: -0.02, elev: 0.06, top: 0.1, bottom: 0.28 })], { dof: 1.5, float: 0.25 })); }
const TYING = (from) => [{ from, to: 60, hand: 'left', p: [BOW[0] - 0.14, BOW[1] - 0.02, BOW[2] + 0.08], short: 0.6 }, { from, to: 60, hand: 'right', p: [BOW[0] - 0.3, BOW[1] - 0.1, BOW[2] + 0.16], short: 0.6 }];
{ const s0 = st(14), s1 = st(15);
  shot('We can tie a lovely bow', 14, s0, s1, IN(bowItem({ tie: { at: w(14, 2, s0) - 0.1, dur: s1 - s0 - w(14, 2, s0) - 0.1 } })), {
    holly: holly([0.5, 0, -1.35], { rot: [0, 1.0, 0], gaze: look([BOW, 0]), mood: mood(['calm', 0, 1.8], ['happy', 1.8]), touch: TYING(0.05), listen: 0 }),
    bun: bun([-0.05, 0, -1.05], { rot: [0, 0.2, 0], gaze: look([BOW, 0]) }),
  }, cam([K(0, [...waist('holly'), ...full('bun'), [BOW[0] + 0.35, BOW[1] - 0.35, BOW[2]], [BOW[0] + 0.35, BOW[1] + 0.35, BOW[2]]], { yaw: -0.12, elev: 0.12 }), K(s1 - s0, [...waist('holly'), ...full('bun'), [BOW[0] + 0.32, BOW[1] - 0.34, BOW[2]], [BOW[0] + 0.32, BOW[1] + 0.32, BOW[2]]], { yaw: -0.02, elev: 0.1 })], { dof: 1.0, float: 0.2 })); }
{ const s0 = st(15), s1 = st(16);
  shot('On our Christmas tree', 15, s0, s1, IN(bowItem(), stars([BOW[0], BOW[1], BOW[2] + 0.1], [0.15, w(15, 2, s0)], { radius: 0.34, size: 0.045 })), {
    holly: holly([0.05, 0, -1.25], { rot: [0, 0.2, 0], gaze: look([BOW, 0], ['front', 1.0]), mood: mood(['joy', 0.8]), actions: [A('present', 0.2, { hand: 'left', seconds: 2.4 })] }),
    leo: leo([-0.75, 0, -1.1], { rot: [0, 0.45, 0], gaze: look([BOW, 0], ['front', 1.6]), mood: mood(['delight', 0]), actions: [A('yay', 1.0, { seconds: 1.5 })] }),
    bun: bun([0.45, 0, -0.65], { rot: [0, -0.1, 0], gaze: look([BOW, 0], ['front', 1.4]), actions: [A('hop', 1.5, { seconds: 1.2 })] }),
  }, cam([K(0, [...TREEBOX, ...full('holly'), ...full('bun'), ...full('leo')], { yaw: -0.14, elev: 0.1 }), K(s1 - s0, [...TREEBOX, ...full('holly'), ...full('bun'), ...full('leo')], { yaw: -0.02, elev: 0.08, zoom: 0.96 })])); }

// ===================== VERSE 3: the robin =====================
const HOP_IN = [{ t: 0, p: [-1.9, 0.5, -3.13] }, { t: 0.3, p: [-1.9, 0.5, -3.13] }, { t: 1.15, p: SILL, arc: 0.28 }];
{ const s0 = st(16), s1 = st(17);
  shot('Someone’s at the window', 16, s0, s1, IN(bowItem(), robin({ move: HOP_IN, flap: [[0.2, 1.3]], hop: [1.6] })), {
    leo: leo([-1.65, 0, -1.9], { rot: [0, 0.85, 0], gaze: look(['holly', 0], [SILL, 0.7]), mood: mood(['surprise', 0.6, 1.2], ['curious', 1.8]), actions: [A('point', w(16, 2, s0), { hand: 'left', points: 1, seconds: 1.7 })] }),
    holly: holly([0.35, 0, -1.85], { rot: [0, -0.65, 0], gaze: look([SILL, 0.5]), mood: mood(['curious', 0.5]) }),
  }, cam([K(0, [...full('leo'), ...full('holly'), ...WINBOX], { yaw: 0.1, elev: 0.09 }), K(s1 - s0, [...waist('leo'), ...waist('holly'), ...ROBINBOX], { yaw: 0.04, elev: 0.07 })], { dof: 0.8 }), MOON); }
{ const s0 = st(17), s1 = st(18);
  shot('Who could that one be?', 17, s0, s1, IN(bowItem(), robin()), {
    leo: leo([-1.35, 0, -2.15], { rot: [0, 0.4, 0], gaze: look(['front', 0], [SILL, 1.3]), mood: mood(['curious', 0, 1.3], ['wonder', 1.3]) }),
  }, cam([K(0, [...face('leo'), [SILL[0], 0.5, -3.1]], { yaw: 0.12, elev: 0.05, bottom: 0.28 }), K(s1 - s0, [...face('leo'), [SILL[0], 0.5, -3.1]], { yaw: 0.04, elev: 0.05, bottom: 0.28, zoom: 0.93 })], { dof: 1.2, float: 0.25 }), MOON); }
{ const s0 = st(18), s1 = st(19);
  shot('It’s a tiny robin bird', 18, s0, s1, IN(bowItem(), robin({ hop: [w(18, 2, s0)], flap: [[w(18, 3, s0), w(18, 3, s0) + 0.7]], tilt: [{ t: 1.6, a: 0.28 }] }), stars([SILL[0], 0.6, -3.0], [w(18, 3, s0)], { radius: 0.3, size: 0.03 })), {},
  cam([K(0, [[SILL[0] - 0.55, 0.3, -3.1], [SILL[0] + 0.55, 0.3, -3.1], [SILL[0], 1.15, -3.1]], { yaw: 0.0, elev: 0.04 }), K(s1 - s0, [...ROBINBOX], { yaw: 0.06, elev: 0.04, top: 0.16, bottom: 0.26 })], { dof: 1.2, float: 0.15 }), MOON); }
{ const s0 = st(19), s1 = st(20);
  shot('Peeking in at me!', 19, s0, s1, IN(bowItem(), robin({ rot_y: -0.45, tilt: [{ t: 0.2, a: -0.3 }, { t: 1.4, a: 0.25 }], hop: [w(19, 3, s0)] })), {
    leo: leo([-1.25, 0, -2.5], { rot: [0, 0.85, 0], gaze: look([SILL, 0], ['front', w(19, 3, s0)]), mood: mood(['delight', 0, 1.4], ['laugh', 1.4]), touch: [{ from: w(19, 3, s0) - 0.1, to: 60, hand: 'right', self: [0.02, 0.55, 0.14], short: 0.9 }] }),
  }, cam([K(0, [...waist('leo'), ...ROBINBOX], { yaw: 0.34, elev: 0.07 }), K(s1 - s0, [...waist('leo'), ...ROBINBOX], { yaw: 0.24, elev: 0.06, zoom: 0.95 })], { dof: 0.9, float: 0.2 }), MOON); }

chorus(20, 1);

// ===================== the song =====================
const SING = (s0, s1) => robin({ sing: [[0.1, s1 - s0]], tilt: [{ t: 0.3, a: 0.2 }, { t: 1.7, a: -0.2 }], hop: [r2((s1 - s0) * 0.7)] });
const NOTES = (from = 0.2) => ({ type: 'notes', pos: [SILL[0], 0.72, -2.9], from, spread: 0.3, size: 0.13 });
const swayAct = (D) => [A('sway', 0, { seconds: r2(Math.max(2, Math.round(D / (BEAT * 2)) * BEAT * 2)), beats: Math.max(2, Math.round(D / (BEAT * 2))), arms: 'low' })];
{ const s0 = 82.5, s1 = st(24);
  shot('The robin gets ready to sing', 24, s0, s1, IN(bowItem(), robin({ hop: [0.2], flap: [[0.3, 0.9]] })), {
    bun: bun([0.3, 0, -2.25], { rot: [0, 0.15, 0], gaze: look([SILL, 0], ['front', 0.8]) }),
  }, cam([K(0, [...full('bun'), ...ROBINBOX, ...WINBOX], { yaw: 0.36, elev: 0.12 }), K(s1 - s0, [...full('bun'), ...ROBINBOX], { yaw: 0.28, elev: 0.1 })], { dof: 0.8 }), MOON); }
{ const s0 = st(24), s1 = st(25);
  shot('Robin sings a little tune', 24, s0, s1, IN(bowItem(), SING(s0, s1), NOTES()), {},
    cam([K(0, [[SILL[0] - 0.42, 0.34, -3.1], [SILL[0] + 0.42, 0.34, -3.1], [SILL[0], 1.12, -3.1]], { yaw: -0.14, elev: 0.04, bottom: 0.26 }), K(s1 - s0, [[SILL[0] - 0.34, 0.34, -3.1], [SILL[0] + 0.34, 0.34, -3.1], [SILL[0], 1.05, -3.1]], { yaw: 0.0, elev: 0.04, bottom: 0.26 })], { dof: 1.2, float: 0.15 }), MOON); }
{ const s0 = st(25), s1 = st(26);
  shot('Bunny sways along', 25, s0, s1, IN(bowItem(), SING(s0, s1), NOTES(0)), {
    bun: bun([0.25, 0, -1.35], { rot: [0, -0.15, 0], gaze: look(['front', 0]), actions: swayAct(s1 - s0), lean: [{ t: 0.1, a: -0.9, ease: 0.65 }, { t: r2(BEAT * 2), a: 0.9, ease: 0.65 }] }),
  }, cam([K(0, [...full('bun'), ...ROBINBOX], { yaw: 0.12, elev: 0.09 }), K(s1 - s0, [...full('bun'), ...ROBINBOX], { yaw: 0.04, elev: 0.08, zoom: 0.95 })], { dof: 0.9 })); }
/** Sway on the beat; each character a little later and bigger or smaller, so nobody moves as a copy. */
const leanLR = (i, s0, late = 0, amp = 1) => [0, 1, 2, 3].map((k) => ({ t: r2(Math.max(0, wt(i, 0) - s0) + late + k * BEAT * 2), a: (k % 2 ? 1 : -1) * amp, ease: r2(1.0 + late) }));
{ const s0 = st(26), s1 = st(27);
  shot('I can hum and you can sway', 26, s0, s1, IN(bowItem(), NOTES(0)), {
    holly: holly([0.05, 0, -1.15], { gaze: look(['front', 0]), lean: leanLR(26, s0), mood: mood(['calm', 0, 1.4], ['happy', 1.4]) }),
    leo: leo([-0.7, 0, -0.95], { rot: [0, 0.08, 0], gaze: look(['front', 0]), lean: leanLR(26, s0, 0.17, 0.75), mood: mood(['happy', 0, 1.6], ['laugh', 1.6]) }),
  }, cam([K(0, [...full('holly'), ...full('leo')], { yaw: 0.0, elev: 0.06 }), K(s1 - s0, [...full('holly'), ...full('leo')], { yaw: 0.0, elev: 0.06, zoom: 0.94 })], { float: 0.2, dof: 1.2 })); }
{ const s0 = st(27), s1 = st(28);
  shot('Join our Christmas song', 27, s0, s1, IN(bowItem(), SING(s0, s1), NOTES(0)), {
    holly: holly([-0.2, 0, -1.25], { rot: [0, 0.1, 0], gaze: look(['front', 0]), lean: leanLR(27, s0), mood: mood(['joy', 0]) }),
    leo: leo([-0.95, 0, -0.95], { rot: [0, 0.25, 0], gaze: look(['holly', 0], ['front', 0.9]), lean: leanLR(27, s0, 0.16, 0.8), mood: mood(['delight', 0]) }),
    bun: bun([0.45, 0, -0.9], { rot: [0, -0.2, 0], gaze: look(['leo', 0], ['front', 1.3]), lean: leanLR(27, s0, 0.31, 1.2) }),
  }, cam([K(0, [...full('holly'), ...full('leo'), ...full('bun'), ...ROBINBOX], { yaw: 0.16, elev: 0.1 }), K(s1 - s0, [...full('holly'), ...full('leo'), ...full('bun'), ...ROBINBOX, ...TREEBOX], { yaw: -0.06, elev: 0.1 })])); }

// ===================== goodnight =====================
{ const s0 = st(28), s1 = st(29);
  shot('Snow is softly falling', 28, s0, s1, IN(bowItem(), robin()), {
    holly: holly([0.4, 0, -2.05], { rot: [0, -0.8, 0], gaze: look([[-0.9, 1.5, -3.5], 0]), mood: mood(['calm', 0]) }),
    leo: leo([-1.6, 0, -2.1], { rot: [0, 0.75, 0], gaze: look([[-0.9, 1.4, -3.5], 0]), mood: mood(['wonder', 0, 1.8], ['calm', 1.8]), actions: [A('point', 0.4, { hand: 'left', points: 1, seconds: 1.8 })] }),
  }, cam([K(0, [...full('holly'), ...full('leo'), ...WINBOX], { yaw: -0.08, elev: 0.08 }), K(s1 - s0, [...waist('holly'), ...waist('leo'), ...WINBOX], { yaw: 0.04, elev: 0.06 })], { dof: 0.7, float: 0.2 }), MOON); }
{ const s0 = st(29), s1 = st(30);
  shot('Moon is shining too', 29, s0, s1, IN(bowItem(), stars([-0.43, 1.65, -3.5], [w(29, 0, s0), w(29, 2, s0)], { radius: 0.32, size: 0.045 })), {},
    cam([K(0, [...WINBOX], { yaw: 0.0, elev: 0.0, top: 0.1, bottom: 0.22 }), K(s1 - s0, [[-1.15, 1.05, -3], [0.25, 1.05, -3], [-0.45, 2.05, -3]], { yaw: 0.0, elev: 0.0, top: 0.12, bottom: 0.24 })], { dof: 0.3, float: 0.15 }), MOON); }
{ const s0 = st(30), s1 = st(31);
  shot('Christmas feels so warm inside', 30, s0, s1, IN(bowItem()), {
    holly: holly([-0.35, 0, -1.15], { rot: [0, 0.35, 0], gaze: look(['leo', 0], ['front', 1.8]), mood: mood(['affection', 0]), touch: [{ from: 0.2, to: 60, hand: 'right', self: [0.04, 0.55, 0.15], short: 0.9 }, { from: 0.2, to: 60, hand: 'left', self: [0.04, 0.52, 0.15], short: 0.9 }] }),
    leo: leo([-1.0, 0, -0.95], { rot: [0, 0.5, 0], gaze: look(['holly', 0], ['front', 2.0]), mood: mood(['affection', 0]) }),
    bun: bun([0.3, 0, -0.9], { rot: [0, -0.3, 0], gaze: look(['holly', 0], ['front', 1.8]) }),
  }, cam([K(0, [...full('holly'), ...full('leo'), ...full('bun'), ...TREEBOX], { yaw: -0.2, elev: 0.08 }), K(s1 - s0, [...waist('holly'), ...waist('leo'), ...full('bun')], { yaw: -0.08, elev: 0.06 })], { dof: 1.0 }), light({ cine: { sun: { color: '#ffd2a0', i: 2.5, pos: [-1.6, 2.2, 4.2] }, rim: { color: '#ff9a50', i: 1.7 } }, grade: { temp: 0.02 } })); }
{ const s0 = st(31), s1 = 109.2;
  shot('When I’m here with you', 31, s0, s1, IN(bowItem()), {
    holly: holly([-0.15, 0, -1.0], { gaze: look(['front', 0]), mood: mood(['affection', 0, 1.6], ['joy', 1.6]), actions: [A('nod', w(31, 3, s0), { nods: 1, seconds: 0.9 })] }),
    leo: leo([-0.68, 0, -0.75], { rot: [0, 0.2, 0], gaze: look(['holly', 0], ['front', 1.0]), mood: mood(['joy', 0.8]) }),
    bun: bun([0.38, 0, -0.7], { rot: [0, -0.22, 0], gaze: look(['holly', 0], ['front', 1.2]) }),
  }, cam([K(0, [...waist('holly'), ...waist('leo'), ...full('bun')], { yaw: 0.04, elev: 0.06 }), K(s1 - s0, [...waist('holly'), ...waist('leo'), ...full('bun')], { yaw: -0.02, elev: 0.06, zoom: 0.92 })], { dof: 1.4, float: 0.25 })); }
{ const s0 = 109.2, s1 = 113.8;
  shot('Goodnight wave', 31, s0, s1, IN(bowItem(), robin({ flap: [[1.4, 2.4]] })), {
    holly: holly([-0.25, 0, -1.2], { rot: [0, 0.05, 0], gaze: look(['front', 0]), mood: mood(['happy', 0]), actions: [A('wave', 0.4, { hand: 'right', waves: 3, seconds: 3 })] }),
    leo: leo([-0.95, 0, -0.9], { rot: [0, 0.2, 0], gaze: look(['front', 0]), mood: mood(['joy', 0]), actions: [A('wave', 0.7, { hand: 'left', waves: 3, seconds: 3 })] }),
    bun: bun([0.45, 0, -0.9], { rot: [0, -0.2, 0], gaze: look(['front', 0]), actions: [A('wave', 0.55, { hand: 'right', waves: 3, seconds: 3 })] }),
  }, cam([K(0, [...waist('holly'), ...waist('leo'), ...full('bun'), ...TREETOP], { yaw: 0.06, elev: 0.06 }), K(s1 - s0, [...waist('holly'), ...waist('leo'), ...full('bun'), ...TREETOP], { yaw: 0.0, elev: 0.07 })], { float: 0.25 })); }
shot('The cottage under the moon', 31, 113.8, END, [garden({ cottage: { door: false } }), gateItem()], {},
  cam([K(0, [...HOUSEBOX], { yaw: 0.1, elev: 0.07, top: 0.2 }), K(END - 113.8, [...HOUSEBOX, [3.4, 0, -1], [3.0, 5.4, -8], [-5.5, 0, -2]], { yaw: -0.08, elev: 0.17, top: 0.26 })], { dof: 0.4, float: 0.25 }), SNOWY);

// ---------- checks, then write ----------
shots.forEach((s, i) => { const n = shots[i + 1]; if (n && Math.abs(n.start_override - s.end_override) > 0.011) throw new Error(`gap or overlap after "${s.title}": ${s.end_override} → ${n.start_override}`); });
for (const s of shots) for (const a of s.actors) for (const k of a.gaze || []) if (typeof k.to === 'string' && k.to !== 'front') throw new Error(`gaze target "${k.to}" in ${s.title}`);
if (process.argv[2] === '--dry') console.log(shots.map((s, i) => `${i} ${s.start_override}-${s.end_override} ${s.title}`).join('\n'));
else {
  // who sings (mouths): Holly sings the song; Leo joins in on the choruses and the ending. The bunny and robin do not.
  await call('PUT', `/api/cards/${HOLLY}`, { usages: L.map((l) => l.i) });
  await call('PUT', `/api/cards/${LEO}`, { usages: L.filter((l) => l.type === 'chorus' || l.i >= 26).map((l) => l.i) });
  await call('PUT', `/api/episodes/${EP}/look`, { sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Bunny and Robin’s Christmas', end_text: 'Merry Christmas!', title_card: true, end_card: true, title_seconds: 4.2, watermark: true, lettering: 'brand', karaoke: true, fade_in_out: true });
  const scene = await call('GET', `/api/episodes/${EP}/scene`);
  for (const s of scene.shots || []) await call('DELETE', `/api/scene-shots/${s.id}`);
  for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
  console.log(`${shots.length} shots written`);
}
