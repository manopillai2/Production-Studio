// "Orange Peel Prayer" Version 3, Studio Quality (episode 5): "The Orange Lantern Cottage". 40 shots (plan: DIRECTION-PLAN.md, PLAN-B-PERFORMANCE.md, PLAN-C-CAMERA-LIGHT.md).
// usage: node direction.mjs [--dry | --json file]   (writes the shots of episode 5 through the studio server, plus the singer map on its cards)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const SERVER = 'http://localhost:5175', EP = 5;
const call = async (m, u, b) => { const r = await fetch(SERVER + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const T = JSON.parse(fs.readFileSync(path.join(DIR, 'music/timing.json'), 'utf8')); const L = T.lines; const END = 119.18;
const BEAT = 0.6734; const r2 = (x) => +x.toFixed(2);
const BUN = 204, HOLLY = 205, LEO = 206; // episode 5 cards
// ---------- cast ----------
const A = (move, at, extra = {}) => ({ move, at: r2(Math.max(0, at)), ...extra });
const look = (...k) => k.map(([to, t = 0]) => ({ t: r2(Math.max(0, t)), to, ease: 0.9 })).sort((p, q) => p.t - q.t);
const mood = (...k) => k.map(([m, t = 0, dur = 60]) => ({ m, t: r2(Math.max(0, t)), dur }));
const holly = (pos, o = {}) => ({ card_id: HOLLY, pos, scale: 0.76, toon: 'holly6', listen: 0.25, warm: true, ...o });
const leo = (pos, o = {}) => ({ card_id: LEO, pos, scale: 0.66, toon: 'sunny6', listen: 0, warm: true, sing5: false, ...o });
const bun = (pos, o = {}) => ({ card_id: BUN, pos, scale: 0.54, face: 'eyes', warm: true, bunny6: true, sing5: false, earTwitch6: false, ...o });
const PATH = (keys, o = {}) => ({ preset: 'group', path6: keys, dof: 0.6, transition: 'cut', free: true, float: 0, ...o });
const P = (t, eye, lk, fov = 36) => ({ t, eye, look: lk, fov });
const walk = (to, start, end, o = {}) => ({ type: 'path', to, start, end, ...o });
const SWAY = (late, amp = 1, n = 5) => Array.from({ length: n }, (_, k) => ({ t: r2(0.3 + late + k * BEAT * 2), a: (k % 2 ? 1 : -1) * amp, ease: r2(1.0 + late) }));
// ---------- light ----------
const grade = { exposure: 1.13, sat: 1.07, contrast: 1.04, temp: 0, shadows: '#1A2450', highlights: '#FFF0DC', vignette: 0.2, bloom: 0.32, threshold: 0.86 };
const lit = (cine, g = {}, hq) => ({ preset: 'night', grade: { ...grade, ...g }, cine: { env: 0.3, bg: '#12224F', ...cine }, ...(hq ? { hq } : {}) });
const EXT = (z = 1, g = {}, hq) => lit({ hemi: { sky: '#9DB8F0', ground: '#3C4E7A', i: 1.0 }, sun: { color: '#CFE0FF', i: 1.9, pos: [-3.2, 3.2, 3.4 * z] }, rim: { color: '#8FB8FF', i: 1.2 } }, { shadows: '#14214A', ...g }, hq);
const INT = (z = -1, g = {}, hq) => lit({ hemi: { sky: '#FFE9C9', ground: '#9A6A44', i: 1.15 }, sun: { color: '#FFD9A8', i: 2.4, pos: [0.5, 2.3, 3.6 * z] }, rim: { color: '#9EB8F0', i: 0.9 } }, { shadows: '#2A1F3D', temp: 0.03, ...g }, hq);
// ---------- global timelines (song seconds) ----------
const DOOR = [[0, 0], [21.1, 0], [22.0, 100], [31.2, 100], [31.8, 0], [71.0, 0], [71.8, 95], [82.8, 95], [83.6, 0], [200, 0]];
const LAMPS = [[0, 0.35], [76.76, 0.35], [77.1, 1], [200, 1]];
const TREE_ON = 40.62;
// ---------- marks ----------
const WH = [-0.70, 0, 2.14], WL = [-1.40, 0, 2.14]; // children at the window
const SILL = [-0.88, 0.34, 2.34], CUPSILL = [-1.16, 0.34, 2.34];
const TREE = [1.75, 0.16, 2.0], BAUBLE = [1.56, 0.30, 1.79], POUF = [1.40, 0, 1.62], TOP = [1.75, 0.80, 2.0];
const KNOB = [0.30, 0.62, 2.38];
const shots = [];
// ---------- v1 corrections after the first contact sheet (6 Dec): cameras and staging that hid faces or crowded the frame ----------
const CAM = {
  10: PATH([P(0, [2.6, 0.8, 4.7], [0.7, 0.7, 3.4], 44), P(2.7, [2.2, 0.8, 4.0], [0.7, 0.7, 3.2], 44)], { dof: 0.5 }),
  11: PATH([P(0, [1.3, 0.6, 0.2], [0.35, 0.6, 2.0], 52), P(2.6, [1.2, 0.6, 0.3], [0.35, 0.6, 2.0], 50)], { dof: 0.4 }),
  14.1: PATH([P(0, [1.35, 0.42, 0.6], [1.5, 0.4, 1.9], 46), P(2.7, [1.3, 0.42, 0.65], [1.5, 0.42, 1.9], 44)], { dof: 0.6 }),
  20: PATH([P(0, [2.55, 0.75, 0.8], [1.0, 0.65, 1.55], 44), P(2.3, [2.5, 0.75, 0.9], [1.0, 0.65, 1.55], 42)], { dof: 0.6 }),
  21: PATH([P(0, [1.75, 1.05, 0.5], [1.75, 0.7, 2.0], 42), P(3.1, [1.75, 1.0, 0.7], [1.75, 0.72, 2.0], 40)], { dof: 0.6 }),
  22: PATH([P(0, [1.3, 0.9, -0.9], [1.4, 0.65, 1.7], 46), P(2.9, [1.3, 0.9, -0.7], [1.4, 0.65, 1.7], 46)], { dof: 0.4 }),
  24: PATH([P(0, [-0.9, 0.85, 3.6], [-0.9, 0.75, 2.0], 42), P(2.5, [-0.9, 0.85, 3.4], [-0.9, 0.75, 2.0], 40)], { dof: 0.8 }),
  28.1: PATH([P(0, [0.1, 0.55, -0.3], [0.45, 0.5, 2.0], 42), P(2.6, [0.15, 0.55, -0.2], [0.45, 0.5, 2.0], 40)], { dof: 0.8 }),
  32.1: PATH([P(0, [-0.3, 0.5, 0.3], [-0.62, 0.5, 1.9], 38), P(3.3, [-0.35, 0.5, 0.4], [-0.62, 0.5, 1.9], 36)], { dof: 0.9 }),
  1: PATH([P(0, [-1.7, 0.72, 1.5], [-0.7, 0.5, 2.3], 40), P(3.4, [-1.6, 0.68, 1.55], [-0.7, 0.5, 2.3], 38)], { dof: 1.0 }),
  13: PATH([P(0, [0.3, 0.7, -0.7], [1.05, 0.5, 1.4], 44), P(2.7, [0.4, 0.7, -0.6], [1.05, 0.5, 1.4], 42)], { dof: 0.5 }),
  14: PATH([P(0, [1.7, 0.45, 0.1], [1.1, 0.5, 1.6], 54), P(2.7, [1.65, 0.45, 0.15], [1.1, 0.5, 1.6], 52)], { dof: 0.5 }),
  16: PATH([P(0, [1.1, 0.72, 0.2], [1.15, 0.6, 1.5], 38), P(2.8, [1.1, 0.72, 0.3], [1.15, 0.6, 1.5], 36)], { dof: 0.8 }),
  25: PATH([P(0, [-0.35, 0.82, 3.4], [-0.75, 0.7, 2.0], 38), P(2.6, [-0.4, 0.82, 3.2], [-0.75, 0.7, 2.0], 36)], { dof: 0.8 }),
  26: PATH([P(0, [-0.1, 0.7, 3.7], [-0.9, 0.6, 2.2], 42), P(2.7, [-0.15, 0.7, 3.5], [-0.9, 0.6, 2.2], 40)], { dof: 0.8 }),
  33: PATH([P(0, [-0.25, 0.78, -0.3], [-0.25, 0.55, 1.9], 44), P(2.2, [-0.25, 0.78, -0.2], [-0.25, 0.55, 1.9], 42)], { dof: 0.5 }),
  34: PATH([P(0, [-0.3, 0.78, -0.4], [-0.25, 0.6, 1.9], 46), P(2.9, [-0.3, 0.78, -0.3], [-0.25, 0.6, 1.9], 44)], { dof: 0.5 }),
  38: PATH([P(0, [-0.5, 0.8, -0.1], [-0.45, 0.6, 1.5], 38), P(3.7, [-0.5, 0.8, 0.0], [-0.45, 0.6, 1.5], 36)], { dof: 0.7 }),
  39: PATH([P(0, [-0.78, 0.62, 0.3], [-0.78, 0.5, 2.0], 46), P(3.3, [-0.78, 0.62, 0.45], [-0.78, 0.5, 2.0], 44)], { dof: 0.6 }),
  32: PATH([P(0, [-0.25, 0.55, 0.0], [-0.25, 0.55, 1.9], 46), P(3.3, [-0.25, 0.55, 0.1], [-0.25, 0.55, 1.9], 44)], { dof: 0.8 }),
  28: PATH([P(0, [0.1, 0.6, -0.4], [0.1, 0.55, 1.7], 46), P(2.6, [0.15, 0.6, -0.3], [0.1, 0.55, 1.7], 44)], { dof: 0.8 }),
  37: PATH([P(0, [-0.2, 0.9, 4.6], [-10, 3.4, 8], 52), P(2.82, [-0.3, 1.2, 4.8], [-10, 4.8, 8], 52)], { dof: 0.3 }),
};
const PATCH = {
  14: (o) => { o.cast.holly.pos = [0.9, 0, 1.0]; o.cast.leo.pos = [0.45, 0, 1.05]; },
  19: (o) => { o.cast.holly.rot = [0, -2.8, 0]; o.cast.holly.pos = [1.0, 0, 1.8]; },
  25: (o) => { o.cast.holly.rot = [0, 0, 0]; o.cast.holly.pos = [-0.7, 0, 1.95]; },
  28: (o) => { o.cast.holly.pos = [-0.25, 0, 1.6]; o.cast.holly.rot = [0, 3.14, 0]; o.cast.bun.pos = [-0.7, 0, 1.3]; o.cast.bun.rot = [0, 3.14, 0]; },
  39: (o) => { for (const k of ['holly', 'leo']) o.cast[k].actions = [A('pat', 1.2, { seconds: 1.4 })]; o.cast.holly.gaze = look(['front', 0]); o.cast.leo.gaze = look(['front', 0]); },
  40: (o) => { o.cast = { holly: holly(FIN.holly, { base: 'kneel', rot: [0, 0, 0], gaze: look(['front', 0]), mood: mood(['joy', 0]) }), leo: leo(FIN.leo, { base: 'kneel', rot: [0, 0, 0], gaze: look(['front', 0]), mood: mood(['joy', 0]) }), bun: bun(FIN.bun, { rot: [0, 0, 0], gaze: look(['front', 0]) }) }; },
  11: (o) => { o.cast.holly.pos = [-0.35, 0, 1.6]; o.cast.leo.pos = [-0.8, 0, 1.85]; },
  14: (o) => { o.cast.holly.pos = [0.35, 0, 1.0]; o.cast.leo.pos = [-0.1, 0, 1.1]; },
  21: (o) => { o.cast.holly.pos = [1.15, 0, 1.85]; o.cast.holly.rot = [0, 1.2, 0]; o.cast.leo.pos = [2.35, 0, 1.85]; o.cast.leo.rot = [0, -1.2, 0]; },
  29: (o) => { o.cast.holly.rot = [0, 0, 0]; o.cast.leo.rot = [0, 0, 0]; },
  30: (o) => { for (const k of ['holly', 'leo', 'bun']) o.cast[k].rot = [0, 0, 0]; },
};
/** shot(title, t0, t1, o): o = {cast, cam, light, rob:{keys,sleep,taps,chirp,sing,perchOn}, snow, lantern:{hold,on,show}, cup:{hold,show}, stars, ribbon, bow, neck, puff, stringAt, swing, bell} */
const shot = (title, t0, t1, o) => {
  const nn = +title.split(' ')[0]; if (CAM[nn]) o.cam = CAM[nn]; if (PATCH[nn]) PATCH[nn](o);
  const rel = (t) => r2(t - t0); const names = Object.keys(o.cast || {});
  const wk = (x) => { if (Array.isArray(x)) return x.map(wk); if (!x || typeof x !== 'object') return x; return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ['a', 'who', 'to', 'actor', 'target'].includes(k) && typeof v === 'string' && names.includes(v) ? names.indexOf(v) : wk(v)])); };
  const shift = (list) => list.map(([t, v]) => [rel(t), v]);
  const castList = Object.values(o.cast || {}); const aidx = (n) => names.indexOf(n);
  const heldKeys = (hs) => (hs || []).map((k) => ({ ...k, from: rel(k.from), actor: typeof k.actor === 'string' ? aidx(k.actor) : k.actor })).filter((k) => k.actor == null || k.actor >= 0);
  const items = [
    { type: 'peel5sky', t0 }, { type: 'peel5world' },
    { type: 'peel5cottage', door: shift(DOOR), doorLight: shift(DOOR.map(([t, v]) => [t, v / 100])), warm: shift(o.warm || [[0, 0.7], [200, 0.7]]), inside: o.inside ?? 1, porch: shift([[0, 1], [200, 1]]) },
    { type: 'peel5garden', swing: o.swing ? { at: rel(o.swing.at), deg: o.swing.deg, dur: 1.2 } : null, bell: (o.bell || []).map(rel), lamps: shift(LAMPS), lampWake: t1 > 76.9 && t0 < 80 ? rel(76.9) : null, gateLamp: shift([[0, 0.6], [78.06, 0.6], [78.4, 1], [200, 1]]), string: shift([[0, 0], [77.5, 0], [77.8, 1], [200, 1]]) },
    { type: 'peel5stars', at: (o.stars || [null, null, null, null, null]).map((t) => (t == null ? null : rel(t))) },
    { type: 'peel5lantern', on: shift(o.lanternOn || [[0, 1], [200, 1]]), hold: heldKeys(o.lantern?.hold || [{ from: -999, p: SILL }]), show: o.lantern?.show ? o.lantern.show.map(([a, b]) => [rel(a), rel(b)]) : undefined },
    { type: 'peel5cup', hold: heldKeys(o.cup?.hold || [{ from: -999, p: CUPSILL }]), show: o.cup?.show ? o.cup.show.map(([a, b]) => [rel(a), rel(b)]) : undefined },
    { type: 'oak6fir', pos: TREE, H: 0.68, R: 0.34, orn: true, ...(t0 >= TREE_ON ? { lit: 1 } : t1 > 38.5 && t0 < TREE_ON ? { wake: { at: rel(38.7), dur: 1.9 } } : { lit: 0 }) },
    { type: 'oak6ribbon', lit: true, top: TOP, A: (o.ribbon?.A || []).map((k) => ({ ...k, from: rel(k.from), actor: typeof k.actor === 'string' ? aidx(k.actor) : k.actor })), B: (o.ribbon?.B || []).map((k) => ({ ...k, from: rel(k.from), actor: typeof k.actor === 'string' ? aidx(k.actor) : k.actor })), len: (o.ribbon?.len || [[0, 0.01], [200, 0.01]]).map(([t, v]) => [rel(t), v]), wrap: (o.ribbon?.wrap || [[0, 0], [200, 0]]).map(([t, v]) => [rel(t), v]), roll: true },
    { type: 'oak6bow', at: rel(56.38), dur: 1.26, size: 1.3, bowAt: [1.75, 0.82, 1.93], pos: TREE, H: 0.68 },
    { type: 'peel5neckbow', hold: heldKeys(o.neck?.hold), show: (o.neck?.show || []).map(([a, b]) => [rel(a), rel(b)]) },
    { type: 'oak6robin', size: 1.1, cheeks: true, keys: (o.rob?.keys || ROB_BRANCH).map((k) => ({ ...k, t: rel(k.t) })), sleep: [rel(-10), rel(45.6)], taps: [61.38, 62.06].map(rel), chirp: [83.0, 83.61, 82.9, 83.5, 95.3, 108.95].map(rel), sing: [[rel(84.9), rel(87.2)]], tilt: [{ t: rel(66.0), a: 0.3 }, { t: rel(68.5), a: 0 }],
      perchOn: o.rob?.perchOn ? o.rob.perchOn.map((q) => ({ ...q, from: rel(q.from), to: rel(q.to) })) : undefined, hide: o.rob?.hide },
  ];
  if (o.snow) items.push({ type: 'peel5snow', at: o.snow.at, box: o.snow.box || [7, 4.5, 7], n: o.snow.n || 2500, speed: [[0, 0.35], [rel(97.08), 0.35], [rel(98.5), 0.15], [rel(108.8), 0.15], [rel(112), 0.08], [999, 0.08]] });
  if (o.notes) items.push({ type: 'oak6notes', at: o.notes.at, from: rel(o.notes.from), to: rel(o.notes.to) });
  if (o.puff) items.push({ type: 'peel5puff', at: o.puff.map(rel), hold: heldKeys([{ from: t0 - 5, actor: 'bun', bone: 'head', off: [0, 0.0, 0.1] }]) });
  items.forEach((q) => { q.move = true; q.peel5 = true; });
  const li = Math.max(0, L.findLastIndex((l) => l.start <= t0 + 0.05));
  shots.push({ title, line_from: li, line_to: li, start_override: r2(t0), end_override: r2(t1), setting: { scale: 1, peel5: true, equipment: wk(items) }, actors: wk(castList), camera: wk(o.cam), lighting: o.light || EXT() });
};
// robin key sets (absolute song seconds): asleep on the apple limb, to the ledge, to the door, to the cup
const BR = [-2.0, 1.30, 3.30], LEDGE = [-0.95, 0.36, 2.56];
const ROB_BRANCH = [{ t: -20, p: BR, ry: 1.2 }, { t: 61.0, p: LEDGE, ry: 1.9, fly: true, dur: 1.1 }, { t: 72.2, p: [-0.95, 0.62, 2.95], ry: 1.2, fly: true, dur: 0.7 }, { t: 73.0, p: [0.55, 0.92, 2.95], ry: 3.0, fly: true, dur: 0.8 }, { t: 74.15, p: [0.45, 0.62, 2.25], ry: 3.0, fly: true, dur: 1.0 }];
const robPerch = (from = 74.18, to = 108.8) => [{ from, to, equip: 6, off: [0, 0.075, 0] }]; // equip index of peel5cup in the items list

// ===================== Act 1: the beacon 0-21.82 =====================
shot('1 The lantern is set on the sill', 0, 3.40, { cast: { holly: holly([-0.5, 0, 2.05], { rot: [0, -0.9, 0], gaze: look([SILL, 0]), mood: mood(['happy', 0]), actions: [A('present', 0.2, { hand: 'right', seconds: 1.6 })] }) },
  lantern: { hold: [{ from: 0, actor: 'holly', bone: 'rHand', off: [0.0, -0.1, 0.0] }, { from: 1.7, p: SILL, blend: 0.4 }] }, lanternOn: [[0, 0.1], [0.4, 0.1], [1.7, 1], [200, 1]], stars: [3.0, 3.1, 3.2, null, null],
  cam: PATH([P(0, [-1.45, 0.56, 1.75], [-0.88, 0.46, 2.34], 30), P(3.4, [-1.35, 0.52, 1.7], [-0.88, 0.44, 2.34], 28)], { dof: 1.2 }), light: INT(-1, { exposure: 1.1 }, { ao: 0.4, aoR: 0.2, env: true, envAt: [-0.88, 0.5, 2.0], envRate: 2 }) });
shot('2 Low along the garden, the robin sleeps', 3.40, 6.84, { cast: { holly: holly([-0.35, 0, 1.4], { motion: walk(WH, 1.8, 3.3), rot: [0, 0.2, 0], gaze: look([SILL, 0]), face_travel: true }), leo: leo([-1.0, 0, 1.3], { motion: walk(WL, 2.0, 3.3), rot: [0, 0, 0], face_travel: true, gaze: look(['front', 0]) }) },
  lantern: { show: [[0, 200]], hold: [{ from: 0, p: SILL }] },
  cam: PATH([P(0, [3.0, 0.55, 4.8], [0.4, 0.8, 2.6], 40), P(3.4, [-1.4, 0.6, 4.4], [-1.0, 0.85, 2.5], 38)], { dof: 0.5 }), light: EXT(1, {}, { ao: 0.45, aoR: 0.5 }), snow: { at: [-0.5, 2.5, 4], box: [8, 4, 6], n: 2500 } });
shot('3 Leo presses the peel stars on the glass', 6.84, 10.26, { cast: { holly: holly(WH, { rot: [0, 0, 0], gaze: look(['leo', 0.2], ['front', 2.6]), mood: mood(['happy', 0]) }), leo: leo(WL, { rot: [0, 0, 0], gaze: look([[-1.2, 0.9, 2.4], 0], ['front', 2.8]), mood: mood(['wonder', 0], ['delight', 1.8]), actions: [A('point', 0.7, { hand: 'right', seconds: 2.4 })] }) }, stars: [7.6, 8.5, 9.4, 9.7, 10.0],
  cam: PATH([P(0, [-0.95, 0.78, 3.7], [-1.0, 0.72, 2.1], 36), P(3.4, [-0.95, 0.8, 3.2], [-1.0, 0.72, 2.1], 34)], { dof: 0.8 }), light: EXT(1, { exposure: 1.16 }, { ao: 0.4, aoR: 0.3, env: true, envAt: [-0.95, 0.9, 2.9], envRate: 2 }), snow: { at: [-0.9, 2.2, 3.6], box: [4, 3, 3], n: 1200 } });
shot('4 Snow on the frosty rim, a palm on the glass', 10.26, 13.55, { cast: { holly: holly(WH, { rot: [0, 0, 0], gaze: look([[-0.6, 0.9, 2.5], 0]), mood: mood(['wonder', 0, 1.8], ['happy', 1.8]), actions: [A('greet', 12.3 - 10.26 - 0.3, { seconds: 1.4 })] }), leo: leo(WL, { rot: [0, 0, 0], gaze: look(['holly', 0]) }) }, stars: [-5, -5, -5, -5, -5],
  cam: PATH([P(0, [-0.35, 0.86, 3.15], [-0.75, 0.8, 2.3], 30), P(3.29, [-0.45, 0.86, 3.05], [-0.75, 0.8, 2.3], 28)], { dof: 1.0 }), light: EXT(1, { exposure: 1.16 }, { ao: 0.35, aoR: 0.3 }), snow: { at: [-0.6, 2.2, 3.4], box: [3, 2.5, 2.2], n: 900 } });
shot('5 Holly points up at the sky', 13.55, 16.36, { cast: { holly: holly([-0.7, 0, 1.75], { rot: [0, 3.14, 0], gaze: look([[-0.4, 2.6, 1.0], 0.2], ['front', 2.2]), actions: [A('lookUp', 1.0, { hand: 'left', seconds: 1.7 })], mood: mood(['wonder', 0]) }), leo: leo([-1.3, 0, 1.8], { rot: [0, 3.14, 0], gaze: look([[-0.4, 2.6, 1.0], 0.4], ['holly', 2.2]), mood: mood(['wonder', 0]) }) }, stars: [-5, -5, -5, -5, -5],
  cam: PATH([P(0, [-0.95, 0.72, 0.55], [-0.95, 0.85, 2.3], 40), P(2.8, [-0.95, 0.72, 0.8], [-0.95, 0.85, 2.3], 38)]), light: INT(-1, {}, { ao: 0.4, aoR: 0.3 }) });
shot('6 The gate opens, the bell rings', 16.36, 18.90, { cast: { bun: bun([0.65, 0, 6.35], { rot: [0, 3.14, 0], gaze: look([[0.65, 0.7, 3], 0]), shiver7: [[16.6, 18.0]], actions: [A('greet', 1.6, { seconds: 1.0 })], mood: mood(['sad', 0]), motion: walk([0.65, 0, 5.95], 0.3, 1.5) }) }, swing: { at: 18.26, deg: 60 }, bell: [18.4],
  cam: PATH([P(0, [0.85, 0.5, 7.6], [0.65, 0.55, 5.4], 36), P(2.5, [0.85, 0.5, 7.2], [0.65, 0.55, 5.4], 34)], { dof: 0.9 }), light: EXT(1, {}, { ao: 0.45, aoR: 0.4 }), snow: { at: [0.65, 2, 6], box: [6, 4, 5], n: 1800 } });
shot('7 Holly walks to the door and opens it', 18.90, 21.82, { cast: { holly: holly([-0.45, 0, 1.4], { motion: walk([0.05, 0, 1.95], 0.6, 2.1), face_travel: true, rot: [0, 0.8, 0], gaze: look([KNOB, 1.9]), actions: [A('wave', 20.46 - 18.9 - 0.3, { hand: 'right', waves: 2, seconds: 1.4 })], mood: mood(['excitement', 0]) }), leo: leo([-1.2, 0, 2.0], { rot: [0, 0, 0], gaze: look(['front', 0]), actions: [A('wave', 20.46 - 18.9 - 0.2, { hand: 'left', waves: 2, seconds: 1.4 })], mood: mood(['delight', 0]) }) },
  cam: PATH([P(0, [-1.9, 0.8, -0.3], [0.1, 0.65, 2.0], 46), P(2.9, [-1.5, 0.8, 0.2], [0.2, 0.65, 2.1], 44)]), light: INT(-1, {}, { ao: 0.4, aoR: 0.3 }) });
// ===================== Act 2: welcome 21.82-45.03 =====================
shot('8 The door spill lights the bunny', 21.82, 24.22, { cast: { bun: bun([0.65, 0, 4.35], { rot: [0, 3.14, 0], gaze: look([[0.65, 0.7, 2.6], 0], ['holly', 1.3]), shiver7: [[22.1, 23.0]], mood: mood(['sad', 0], ['hope', 1.4]) }), holly: holly([0.35, 0, 2.55], { rot: [0, 0.3, 0], gaze: look(['bun', 0]), mood: mood(['wonder', 0]) }) }, neck: { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] }, puff: [23.4],
  cam: PATH([P(0, [0.45, 0.5, 3.55], [0.65, 0.55, 4.35], 32), P(2.4, [0.5, 0.52, 3.7], [0.65, 0.58, 4.35], 28)], { dof: 1.0 }), light: EXT(1, { exposure: 1.16 }, { ao: 0.35, aoR: 0.3 }), snow: { at: [0.65, 2, 4], box: [5, 3.5, 4], n: 1500 } });
shot('9 Head and toe', 24.22, 26.56, { cast: { bun: bun([0.65, 0, 4.35], { rot: [0, 3.0, 0], shiver7: [[24.3, 26.0]], gaze: look(['holly', 0]), actions: [A('headTilt', 0.8, { seconds: 1.2 })], mood: mood(['sad', 0]) }), holly: holly([0.8, 0, 3.15], { rot: [0, 0.3, 0], gaze: look(['bun', 0]), actions: [A('present', 0.2, { hand: 'right', seconds: 1.5 })], mood: mood(['concern', 0]) }) }, neck: { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] }, puff: [24.4, 25.9],
  cam: PATH([P(0, [2.4, 0.55, 5.3], [0.65, 0.5, 4.2], 38), P(2.3, [2.2, 0.55, 5.1], [0.65, 0.5, 4.2], 36)]), light: EXT(1, {}, { ao: 0.4, aoR: 0.4 }), snow: { at: [0.9, 2, 4.2], box: [6, 3.5, 4], n: 1500 } });
shot('10 Come inside', 26.56, 29.24, { cast: { bun: bun([0.65, 0, 4.35], { motion: walk([0.65, 0, 3.15], 0.4, 2.4), rot: [0, 3.14, 0], face_travel: true, gaze: look(['holly', 0]), mood: mood(['hope', 0]) }), holly: holly([0.95, 0, 3.0], { rot: [0, 0.4, 0], gaze: look(['bun', 0]), actions: [A('present', 0.0, { hand: 'left', seconds: 1.4 }), A('present', 1.4, { hand: 'left', seconds: 1.2 })], mood: mood(['joy', 0]) }), leo: leo([0.3, 0, 2.9], { rot: [0, 0.3, 0], gaze: look(['bun', 0]), mood: mood(['delight', 0]) }) }, neck: { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] },
  cam: PATH([P(0, [1.4, 0.65, 5.6], [0.65, 0.8, 3.0], 42), P(2.7, [1.2, 0.7, 4.8], [0.65, 0.8, 2.8], 42)], { dof: 0.6 }), light: EXT(1, {}, { ao: 0.4, aoR: 0.4 }), snow: { at: [0.7, 2, 4], box: [6, 3.5, 4], n: 1500 } });
shot('11 The bunny shakes off the snow', 29.24, 31.84, { cast: { bun: bun([0.65, 0, 3.1], { motion: walk([0.65, 0, 2.0], 0.2, 1.5), rot: [0, 3.14, 0], face_travel: true, actions: [A('shake', 2.0, { seconds: 0.9 })], gaze: look(['holly', 0]), mood: mood(['hope', 0], ['happy', 1.6]) }), holly: holly([0.0, 0, 1.55], { rot: [0, 0.9, 0], gaze: look(['bun', 0]), mood: mood(['joy', 0]) }), leo: leo([-0.55, 0, 1.8], { rot: [0, 0.6, 0], gaze: look(['bun', 0]), mood: mood(['delight', 0]) }) }, neck: { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] },
  cam: PATH([P(0, [0.2, 0.42, 0.9], [0.65, 0.5, 2.3], 46), P(2.6, [0.3, 0.42, 0.8], [0.65, 0.5, 2.1], 44)]), light: INT(-1, {}, { ao: 0.45, aoR: 0.3 }) });
// ----- chorus 1 inside 31.84-45.03 -----
shot('12 The place by the tree', 31.84, 35.14, { cast: { holly: holly([0.95, 0, 1.45], { base: 'kneel', rot: [0, 0.3, 0], gaze: look(['bun', 0.2], [POUF, 1.4]), actions: [A('pat', 33.56 - 31.84 - 0.4, { seconds: 1.0 }), A('present', 34.78 - 31.84 - 0.3, { hand: 'right', seconds: 1.4 })], mood: mood(['joy', 0]) }), leo: leo([0.3, 0, 2.0], { rot: [0, -0.8, 0], gaze: look(['bun', 0]), mood: mood(['delight', 0]) }), bun: bun([0.55, 0, 1.75], { motion: walk([1.2, 0, 1.55], 0.5, 3.0), rot: [0, 1.2, 0], face_travel: true, gaze: look([POUF, 0]), mood: mood(['hope', 0]) }) },
  neck: { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] },
  cam: PATH([P(0, [-1.9, 1.05, -0.3], [0.9, 0.45, 1.7], 48), P(3.3, [-1.5, 1.0, -0.5], [1.0, 0.45, 1.7], 46)], { dof: 0.4 }), light: INT(-1, {}, { ao: 0.45, aoR: 0.3, env: true, envAt: [1.6, 0.5, 1.8], envRate: 2 }) });
shot('13 You and me', 35.14, 37.84, { cast: { holly: holly([0.9, 0, 1.15], { rot: [0, 3.14, 0], gaze: look(['bun', 0], ['front', 2.2]), actions: [A('present', 36.16 - 35.14 - 0.3, { hand: 'right', seconds: 1.0 }), A('pat', 37.52 - 35.14 - 0.3, { seconds: 0.9 })], mood: mood(['joy', 0]) }), leo: leo([0.3, 0, 1.2], { rot: [0, 3.14, 0], gaze: look(['holly', 0]), mood: mood(['delight', 0]) }), bun: bun(POUF, { rot: [0, 3.14, 0], gaze: look(['holly', 0]), actions: [{ move: 'sitRelax', at: 0.8, seconds: 6, hold: true, short: true }], mood: mood(['happy', 0]) }) },
  neck: { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] },
  cam: PATH([P(0, [0.2, 0.62, -0.1], [1.05, 0.5, 1.4], 40), P(2.7, [0.3, 0.62, 0.0], [1.05, 0.5, 1.4], 38)]), light: INT(-1, {}, { ao: 0.45, aoR: 0.3 }) });
shot('14 The bunny touches the bauble, the lights wake', 37.84, 40.54, { cast: { holly: holly([0.9, 0, 1.25], { rot: [0, 3.0, 0], gaze: look([TREE, 0.2]), actions: [A('cheer', 40.62 - 37.84 - 0.2, { seconds: 1.0 })], mood: mood(['wonder', 0]) }), leo: leo([0.3, 0, 1.3], { rot: [0, 3.0, 0], gaze: look([TREE, 0.3]), mood: mood(['wonder', 0]) }), bun: bun(POUF, { rot: [0, 1.6, 0], gaze: look([BAUBLE, 0]), touch: [{ from: 0.2, to: 1.6, hand: 'right', p: BAUBLE, short: 0.9 }], actions: [{ move: 'sitRelax', at: 0, seconds: 6, hold: true, short: true }], mood: mood(['wonder', 0]) }) },
  neck: { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] },
  cam: PATH([P(0, [0.75, 0.38, 1.0], [1.6, 0.4, 1.95], 42), P(2.7, [0.8, 0.4, 1.05], [1.6, 0.42, 1.95], 40)], { dof: 0.8 }), light: INT(-1, {}, { ao: 0.45, aoR: 0.3, env: true, envAt: [1.6, 0.5, 1.7], envRate: 6 }) });
shot('15 Arms open to the viewer', 40.54, 42.20, { cast: { holly: holly([0.85, 0, 1.2], { rot: [0, 3.14, 0], gaze: look(['front', 0]), actions: [A('present', 0.1, { hand: 'right', seconds: 1.4 }), A('present', 0.1, { hand: 'left', seconds: 1.4 })], mood: mood(['joy', 0]) }), leo: leo([0.35, 0, 1.25], { rot: [0, 3.14, 0], gaze: look(['front', 0]), mood: mood(['delight', 0]) }), bun: bun(POUF, { rot: [0, 3.14, 0], gaze: look(['front', 0]), actions: [{ move: 'sitRelax', at: 0, seconds: 6, hold: true, short: true }] }) },
  neck: { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] },
  cam: PATH([P(0, [1.0, 0.7, -0.4], [0.95, 0.55, 1.5], 44), P(1.6, [1.0, 0.7, -0.3], [0.95, 0.55, 1.5], 42)]), light: INT(-1, { bloom: 0.36 }, { ao: 0.4, aoR: 0.3 }) });
shot('16 Ears spring up: joy', 42.20, 45.03, { cast: { holly: holly([0.9, 0, 1.3], { rot: [0, 3.0, 0], gaze: look(['front', 0], ['bun', 1.2]), mood: mood(['joy', 0]), touch: [{ from: 0.8, to: 2.8, hand: 'right', p: [1.28, 0.42, 1.55], short: 0.9 }] }), bun: bun(POUF, { rot: [0, 3.14, 0], gaze: look(['holly', 0]), actions: [{ move: 'sitRelax', at: 0, seconds: 6, hold: true, short: true }, A('hop', 0.0, { seconds: 0.8 })], mood: mood(['joy', 0]) }) },
  neck: { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] },
  cam: PATH([P(0, [1.15, 0.7, 0.55], [1.15, 0.62, 1.5], 30), P(2.8, [1.15, 0.7, 0.62], [1.15, 0.62, 1.5], 28)], { dof: 1.0 }), light: INT(-1, { bloom: 0.34 }, { ao: 0.3, aoR: 0.15 }) });
// ----- break 45.03-48.56 -----
shot('17 The robin wakes in the apple tree', 45.03, 46.80, { cast: {}, cam: PATH([P(0, [-1.3, 1.4, 4.4], [-2.0, 1.3, 3.3], 30), P(1.7, [-1.4, 1.4, 4.2], [-2.0, 1.3, 3.3], 28)], { dof: 1.2 }), light: EXT(1, { exposure: 1.16 }, { ao: 0.35, aoR: 0.3 }), snow: { at: [-1.5, 2, 4], box: [5, 3, 4], n: 1500 } });
shot('18 The bunny touches its bow', 46.80, 48.56, { cast: { bun: bun(POUF, { rot: [0, 3.14, 0], gaze: look([TOP, 0.4], ['holly', 1.2]), touch: [{ from: 0.6, to: 1.6, hand: 'right', p: [1.4, 0.42, 1.68], short: 0.9 }], actions: [{ move: 'sitRelax', at: 0, seconds: 6, hold: true, short: true }], mood: mood(['wonder', 0]) }) }, neck: { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] },
  cam: PATH([P(0, [0.7, 0.55, 0.7], [1.4, 0.45, 1.65], 30), P(1.7, [0.75, 0.55, 0.8], [1.4, 0.45, 1.65], 28)], { dof: 1.0 }), light: INT(-1, {}, { ao: 0.35, aoR: 0.2 }) });
// ===================== Act 3: the gift 48.56-59.82 =====================
const BOW_ON = { hold: [{ from: 0, actor: 'bun', bone: 'head', off: [0, -0.1, 0.07] }], show: [[0, 49.5]] };
const RIB_A = [{ from: 0, actor: 'bun', hand: 'r', off: [0, 0, 0.03] }];
shot('19 The bunny unties its bow: the ribbon', 48.56, 51.42, { cast: { holly: holly([1.0, 0, 1.75], { base: 'kneel', rot: [0, 1.0, 0], gaze: look(['bun', 0]), mood: mood(['wonder', 0]) }), bun: bun([1.45, 0, 1.55], { rot: [0, 3.14, 0], gaze: look(['holly', 0.5]), touch: [{ from: 0.2, to: 1.0, hand: 'right', p: [1.45, 0.42, 1.6], short: 0.9 }], actions: [A('present', 1.6, { hand: 'right', seconds: 1.2 })], mood: mood(['hope', 0], ['joy', 1.6]) }) }, neck: BOW_ON,
  ribbon: { A: [{ from: 0, actor: 'bun', hand: 'r' }], B: [{ from: 0, actor: 'bun', hand: 'l' }], len: [[48.56, 0.01], [49.5, 0.01], [50.0, 0.28], [200, 0.28]] },
  cam: PATH([P(0, [0.6, 0.42, 0.6], [1.25, 0.45, 1.65], 38), P(2.85, [0.7, 0.42, 0.7], [1.25, 0.45, 1.65], 36)], { dof: 0.8 }), light: INT(-1, {}, { ao: 0.4, aoR: 0.25 }) });
shot('20 Red as red', 51.42, 53.74, { cast: { holly: holly([1.0, 0, 1.55], { rot: [0, 1.0, 0], gaze: look(['bun', 0], [[0.9, 0.55, 1.5], 0.9]), actions: [A('present', 0.1, { hand: 'right', seconds: 1.6 })], mood: mood(['wonder', 0], ['joy', 1.2]) }), leo: leo([0.45, 0, 1.45], { rot: [0, 0.9, 0], gaze: look([[0.9, 0.55, 1.5], 0.3]), actions: [A('point', 0.9, { hand: 'right', seconds: 1.4 })], mood: mood(['wonder', 0]) }), bun: bun([1.55, 0, 1.55], { rot: [0, 3.14, 0], gaze: look(['holly', 0]), mood: mood(['joy', 0]) }) },
  ribbon: { A: [{ from: 0, actor: 'bun', hand: 'r' }, { from: 51.5, actor: 'holly', hand: 'r' }], B: [{ from: 0, actor: 'bun', hand: 'r' }], len: [[48.56, 0.01], [50.0, 0.28], [51.5, 0.28], [52.44, 0.9], [200, 0.9]] },
  cam: PATH([P(0, [0.3, 0.7, 0.2], [1.0, 0.65, 1.6], 42), P(2.3, [0.35, 0.7, 0.3], [1.0, 0.65, 1.6], 40)]), light: INT(-1, {}, { ao: 0.4, aoR: 0.25, env: true, envAt: [1.0, 0.7, 1.4], envRate: 2 }) });
shot('21 The bow is tied', 53.74, 56.92, { cast: { holly: holly([1.35, 0, 1.45], { rot: [0, 0.55, 0], gaze: look([TOP, 0], ['front', 2.6]), mood: mood(['joy', 0]), actions: [A('present', 55.12 - 53.74 - 0.5, { hand: 'right', seconds: 1.6 })] }), leo: leo([2.1, 0, 1.45], { rot: [0, -0.55, 0], gaze: look([TOP, 0.2]), mood: mood(['delight', 0]) }) },
  ribbon: { A: [{ from: 0, actor: 'holly', hand: 'r' }], B: [{ from: 0, actor: 'leo', hand: 'l' }, { from: 57.2, p: [1.82, 0.62, 1.95] }], len: [[48.56, 0.01], [52.44, 0.9], [200, 0.9]], wrap: [[54.2, 0], [56.38, 1], [200, 1]] },
  cam: PATH([P(0, [1.2, 1.15, 0.6], [1.75, 0.7, 2.0], 36), P(3.1, [1.25, 1.1, 0.7], [1.75, 0.72, 2.0], 34)], { dof: 0.6 }), light: INT(-1, {}, { ao: 0.4, aoR: 0.2, env: true, envAt: [1.75, 0.8, 1.7], envRate: 2 }) });
shot('22 Step back and admire the tree', 56.92, 59.82, { cast: { holly: holly([1.3, 0, 1.2], { rot: [0, 3.14, 0], gaze: look([TOP, 0], ['front', 1.8]), mood: mood(['joy', 0]) }), leo: leo([0.7, 0, 1.2], { rot: [0, 3.14, 0], gaze: look([TOP, 0], ['holly', 1.5]), actions: [A('point', 58.4 - 56.92 - 0.4, { hand: 'right', seconds: 1.4 })], mood: mood(['delight', 0]) }), bun: bun([2.0, 0, 1.1], { rot: [0, 3.14, 0], gaze: look([TOP, 0]), actions: [A('hop', 58.4 - 56.92 - 0.2, { seconds: 0.8 })], mood: mood(['joy', 0]) }) },
  ribbon: { A: [{ from: 0, p: [1.68, 0.75, 1.93] }], B: [{ from: 0, p: [1.82, 0.62, 1.95] }], len: [[48.56, 0.01], [52.44, 0.9], [200, 0.9]], wrap: [[54.2, 0], [56.38, 1], [200, 1]] },
  cam: PATH([P(0, [2.6, 0.9, 1.9], [1.5, 0.5, 2.0], 52), P(2.9, [2.55, 0.9, 1.4], [1.5, 0.5, 1.6], 52)], { dof: 0.4 }), light: INT(1, {}, { ao: 0.45, aoR: 0.3 }) });
// ===================== Act 4: the visitor 59.82-70.52 =====================
shot('23 The robin flies to the window and taps', 59.82, 62.66, { cast: {}, lantern: { hold: [{ from: 0, p: SILL }] },
  cam: PATH([P(0, [-1.7, 1.2, 3.9], [-1.1, 0.9, 2.8], 40), P(2.8, [-1.3, 0.62, 3.6], [-0.95, 0.5, 2.5], 34)], { dof: 0.9 }), light: EXT(1, { exposure: 1.16 }, { ao: 0.4, aoR: 0.3, env: true, envAt: [-0.95, 0.7, 3.0], envRate: 2 }), snow: { at: [-1, 2, 3.6], box: [6, 3.5, 4], n: 1500 } });
shot('24 Who could that be?', 62.66, 65.18, { cast: { holly: holly([-0.7, 0, 1.55], { motion: walk([-0.7, 0, 1.95], 0, 1.8), rot: [0, 0, 0], face_travel: false, gaze: look([[-0.95, 0.5, 2.6], 0.2]), actions: [A('headTilt', 0.2, { seconds: 1.6 })], mood: mood(['wonder', 0]) }), leo: leo([-1.2, 0, 1.45], { motion: walk([-1.3, 0, 1.9], 0.2, 2.0), rot: [0, 0, 0], gaze: look([[-0.95, 0.5, 2.6], 0.2]), mood: mood(['wonder', 0]) }), bun: bun([-0.1, 0, 1.2], { rot: [0, 0.4, 0], gaze: look([[-0.95, 0.5, 2.6], 0.3]), mood: mood(['wonder', 0]) }) },
  cam: PATH([P(0, [-0.3, 0.75, -0.2], [-0.9, 0.55, 2.0], 44), P(2.5, [-0.35, 0.75, 0.1], [-0.9, 0.55, 2.1], 42)]), light: INT(1, {}, { ao: 0.4, aoR: 0.3 }) });
shot('25 Tiny', 65.18, 67.84, { cast: { holly: holly([-0.7, 0, 1.95], { rot: [0, 0.5, 0], gaze: look([[-0.95, 0.5, 2.6], 0], ['front', 1.6]), actions: [A('present', 66.16 - 65.18 - 0.5, { hand: 'right', seconds: 1.4 }), A('present', 66.16 - 65.18 - 0.5, { hand: 'left', seconds: 1.4 })], mood: mood(['joy', 0]) }) },
  cam: PATH([P(0, [-0.05, 0.75, 1.0], [-0.8, 0.55, 2.3], 38), P(2.6, [-0.1, 0.75, 1.2], [-0.8, 0.55, 2.3], 36)], { dof: 0.8 }), light: INT(-1, {}, { ao: 0.4, aoR: 0.3, env: true, envAt: [-0.9, 0.7, 2.1], envRate: 2 }) });
shot('26 Peeking in at me', 67.84, 70.52, { cast: { holly: holly([-0.7, 0, 2.0], { rot: [0, 0.2, 0], gaze: look([[-0.95, 0.5, 2.6], 0], ['front', 1.5]), actions: [A('present', 69.38 - 67.84 - 0.4, { hand: 'right', seconds: 1.0 })], mood: mood(['joy', 0]) }), leo: leo(WL, { rot: [0, 0, 0], gaze: look([[-0.95, 0.5, 2.6], 0]), mood: mood(['delight', 0]) }) },
  lantern: { hold: [{ from: 0, p: SILL }, { from: 69.9, actor: 'holly', bone: 'rHand', off: [0, -0.08, 0.02] }] }, cup: { hold: [{ from: 0, p: CUPSILL }, { from: 69.9, actor: 'leo', mid: true, off: [0, 0.0, 0.04] }] },
  cam: PATH([P(0, [-0.35, 0.62, 3.2], [-0.95, 0.5, 2.5], 32), P(2.7, [-0.45, 0.62, 3.1], [-0.95, 0.5, 2.5], 30)], { dof: 1.0 }), light: EXT(1, { exposure: 1.16 }, { ao: 0.35, aoR: 0.2, env: true, envAt: [-0.9, 0.6, 2.9], envRate: 2 }), snow: { at: [-0.8, 2, 3.5], box: [4, 3, 3], n: 900 } });
// ===================== Act 5: the open door, chorus 2 70.52-83.82 =====================
const LAN = { hold: [{ from: 0, actor: 'holly', bone: 'rHand', off: [0, -0.08, 0.02] }] };
const CUP = { hold: [{ from: 0, actor: 'leo', mid: true, off: [0, 0.0, 0.04] }] };
shot('27 Holly opens the door', 70.52, 73.64, { cast: { holly: holly([-0.4, 0, 1.7], { motion: walk([0.05, 0, 2.0], 0.3, 1.6), rot: [0, 0.8, 0], face_travel: true, gaze: look([KNOB, 0.3]), mood: mood(['joy', 0]) }), leo: leo([-0.9, 0, 1.8], { motion: walk([0.4, 0, 1.75], 1.2, 2.9), rot: [0, 0.8, 0], face_travel: true, gaze: look(['holly', 0]), mood: mood(['delight', 0]) }) },
  lantern: LAN, cup: CUP, cam: PATH([P(0, [0.2, 0.75, -0.6], [0.2, 0.7, 2.2], 44), P(3.0, [0.2, 0.75, -0.3], [0.3, 0.7, 2.2], 42)]), light: INT(-1, {}, { ao: 0.4, aoR: 0.3 }), rob: { keys: ROB_BRANCH } });
shot('28 The robin lands in Leo\'s cup', 73.64, 76.28, { cast: { holly: holly([0.0, 0, 1.95], { rot: [0, 0.6, 0], gaze: look([[0.45, 0.6, 2.25], 0], ['front', 1.8]), actions: [A('present', 74.18 - 73.64 - 0.3, { hand: 'left', seconds: 1.0 }), A('present', 75.54 - 73.64 - 0.3, { hand: 'right', seconds: 0.9 })], mood: mood(['joy', 0]) }), leo: leo([0.45, 0, 1.75], { rot: [0, 3.14, 0], gaze: look([[0.45, 0.6, 2.25], 0]), mood: mood(['delight', 0]) }), bun: bun([-0.45, 0, 1.4], { rot: [0, 0.6, 0], gaze: look(['holly', 0]), actions: [A('present', 75.85 - 73.64, { hand: 'right', seconds: 0.9 })], mood: mood(['joy', 0]) }) },
  lantern: LAN, cup: CUP, rob: { keys: ROB_BRANCH, perchOn: robPerch() }, cam: PATH([P(0, [0.2, 0.55, 0.7], [0.45, 0.6, 2.1], 38), P(2.6, [0.25, 0.55, 0.8], [0.45, 0.6, 2.1], 36)], { dof: 0.8 }), light: INT(-1, {}, { ao: 0.4, aoR: 0.25, env: true, envAt: [0.45, 0.7, 1.9], envRate: 2 }) });
shot('29 The lantern wakes the garden', 76.28, 78.92, { cast: { holly: holly([0.95, 0, 3.0], { rot: [0, 3.14, 0], gaze: look(['front', 0]), mood: mood(['joy', 0]), actions: [A('present', 0.2, { hand: 'right', seconds: 1.4 })] }), leo: leo([0.30, 0, 3.0], { rot: [0, 3.14, 0], gaze: look(['holly', 0]), mood: mood(['delight', 0]) }) },
  lantern: { hold: [{ from: 0, actor: 'holly', bone: 'rHand', off: [0, -0.08, 0.02] }] }, cup: CUP, rob: { keys: ROB_BRANCH, perchOn: robPerch() },
  cam: PATH([P(0, [0.9, 0.45, 5.0], [0.65, 0.9, 3.0], 46), P(2.6, [0.9, 0.45, 4.7], [0.65, 0.9, 3.0], 44)], { dof: 0.5 }), light: EXT(1, { exposure: 1.15, bloom: 0.38 }, { ao: 0.4, aoR: 0.4 }), snow: { at: [0.65, 2.5, 4.5], box: [8, 4.5, 6], n: 2500 } });
shot('30 Everyone on the porch: come and share', 78.92, 82.31, { cast: { holly: holly([0.95, 0, 3.0], { rot: [0, 3.14, 0], gaze: look(['front', 0], ['bun', 2.1]), actions: [A('wave', 79.0 - 78.92, { hand: 'right', waves: 2, seconds: 1.4 })], mood: mood(['joy', 0]) }), leo: leo([0.30, 0, 3.0], { rot: [0, 3.14, 0], gaze: look(['front', 0], ['bun', 2.1]), actions: [A('wave', 79.2 - 78.92, { hand: 'left', waves: 2, seconds: 1.4 })], mood: mood(['delight', 0]) }), bun: bun([0.62, 0, 3.15], { rot: [0, 3.14, 0], gaze: look(['front', 0]), actions: [A('hop', 80.34 - 78.92 - 0.2, { seconds: 0.8 })], mood: mood(['joy', 0]) }) },
  lantern: { hold: [{ from: 0, actor: 'holly', bone: 'rHand', off: [0, -0.08, 0.02] }] }, cup: CUP, rob: { keys: ROB_BRANCH, perchOn: robPerch() }, neck: { show: [] },
  cam: PATH([P(0, [0.6, 0.85, 4.4], [0.65, 0.75, 3.0], 42), P(3.4, [0.6, 1.3, 6.0], [0.65, 0.8, 3.0], 46)], { dof: 0.5 }), light: EXT(1, { exposure: 1.15, bloom: 0.4 }, { ao: 0.4, aoR: 0.4 }), snow: { at: [0.65, 2.5, 4.8], box: [8, 4.5, 6], n: 2500 } });
shot('31 The door closes', 82.31, 83.82, { cast: { holly: holly([0.05, 0, 1.95], { rot: [0, 0.8, 0], gaze: look([KNOB, 0], ['front', 1.2]), mood: mood(['joy', 0]) }), leo: leo([0.3, 0, 1.4], { rot: [0, 3.14, 0], gaze: look(['holly', 0]), mood: mood(['happy', 0]) }) },
  lantern: { hold: [{ from: 0, actor: 'holly', bone: 'rHand', off: [0, -0.08, 0.02] }] }, cup: CUP, rob: { keys: ROB_BRANCH, perchOn: robPerch() },
  cam: PATH([P(0, [0.2, 0.75, -0.3], [0.3, 0.8, 2.2], 42), P(1.5, [0.2, 0.75, -0.2], [0.3, 0.8, 2.2], 40)]), light: INT(-1, {}, { ao: 0.4, aoR: 0.3 }) });
// ===================== Act 6: our song 83.82-95.74 =====================
const SONGPOS = { holly: [0.1, 0, 1.85], leo: [-0.62, 0, 1.85], bun: [-0.25, 0, 2.05] }; // robin rides the cup in Leo's hands
const SONGCUP = { hold: [{ from: 0, actor: 'leo', mid: true, off: [0, 0.0, 0.04] }] };
shot('32 The robin sings on the cup', 83.82, 87.20, { cast: { holly: holly(SONGPOS.holly, { rot: [0, 3.14, 0], gaze: look(['leo', 0], ['front', 2.2]), actions: [A('headTilt', 1.5, { seconds: 1.4 })], mood: mood(['calm', 0, 1.5], ['happy', 1.5]) }), leo: leo(SONGPOS.leo, { rot: [0, 3.14, 0], gaze: look([[-0.62, 0.6, 1.7], 0]), mood: mood(['delight', 0]) }) },
  lantern: { hold: [{ from: 0, p: SILL }] }, cup: SONGCUP, rob: { keys: ROB_BRANCH, perchOn: robPerch() }, notes: { at: [-0.62, 0.7, 1.7], from: 83.9, to: 87.2 },
  cam: PATH([P(0, [-0.3, 0.55, 0.6], [-0.62, 0.62, 1.8], 32), P(3.3, [-0.35, 0.55, 0.7], [-0.62, 0.62, 1.8], 30)], { dof: 1.0 }), light: INT(-1, {}, { ao: 0.4, aoR: 0.25, env: true, envAt: [-0.62, 0.7, 1.5], envRate: 2 }) });
shot('33 The bunny sways', 87.20, 89.46, { cast: { holly: holly(SONGPOS.holly, { rot: [0, 3.3, 0], gaze: look(['bun', 0]), mood: mood(['affection', 0]) }), leo: leo(SONGPOS.leo, { rot: [0, 3.0, 0], gaze: look(['bun', 0]), mood: mood(['delight', 0]) }), bun: bun(SONGPOS.bun, { rot: [0, 3.14, 0], gaze: look(['front', 0]), actions: [{ move: 'sway', at: 0.2, seconds: 2.1, repeats: 2 }], lean: SWAY(0, 0.9, 2), mood: mood(['joy', 0]) }) },
  lantern: { hold: [{ from: 0, p: SILL }] }, cup: SONGCUP, rob: { keys: ROB_BRANCH, perchOn: robPerch() },
  cam: PATH([P(0, [-0.25, 0.7, 0.55], [-0.25, 0.5, 1.9], 36), P(2.2, [-0.25, 0.7, 0.65], [-0.25, 0.5, 1.9], 34)], { dof: 0.9 }), light: INT(-1, {}, { ao: 0.4, aoR: 0.3 }) });
shot('34 Hand on heart, you sway', 89.46, 92.32, { cast: { holly: holly(SONGPOS.holly, { rot: [0, 3.3, 0], gaze: look(['front', 0], ['leo', 1.5]), actions: [A('pat', 90.36 - 89.46 - 0.3, { seconds: 0.9 }), A('present', 91.1 - 89.46 - 0.2, { hand: 'left', seconds: 1.0 })], lean: SWAY(1.5, 0.7, 2), mood: mood(['calm', 0], ['joy', 1.4]) }), leo: leo(SONGPOS.leo, { rot: [0, 3.0, 0], gaze: look(['holly', 0]), lean: SWAY(2.2, 1.0, 2), mood: mood(['delight', 0]) }), bun: bun(SONGPOS.bun, { rot: [0, 3.14, 0], gaze: look(['holly', 0]), lean: SWAY(0, 0.9, 3) }) },
  lantern: { hold: [{ from: 0, p: SILL }] }, cup: SONGCUP, rob: { keys: ROB_BRANCH, perchOn: robPerch() },
  cam: PATH([P(0, [-0.3, 0.7, 0.4], [-0.25, 0.65, 1.9], 40), P(2.9, [-0.3, 0.7, 0.5], [-0.25, 0.65, 1.9], 38)]), light: INT(-1, {}, { ao: 0.4, aoR: 0.3 }) });
shot('35 Join our Christmas song', 92.32, 95.74, { cast: { holly: holly(SONGPOS.holly, { rot: [0, 3.14, 0], gaze: look(['front', 0]), actions: [A('present', 0.0, { hand: 'right', seconds: 1.3 })], lean: SWAY(0.2, 0.7), mood: mood(['joy', 0]) }), leo: leo(SONGPOS.leo, { rot: [0, 3.14, 0], gaze: look(['front', 0]), lean: SWAY(0.35, 0.8), mood: mood(['joy', 0]) }), bun: bun(SONGPOS.bun, { rot: [0, 3.14, 0], gaze: look(['front', 0]), lean: SWAY(0.5, 1.0), mood: mood(['joy', 0]) }) },
  lantern: { hold: [{ from: 0, p: SILL }] }, cup: SONGCUP, rob: { keys: ROB_BRANCH, perchOn: robPerch() },
  cam: PATH([P(0, [-0.3, 0.85, -0.4], [-0.25, 0.6, 1.9], 46), P(3.4, [-0.3, 0.85, 0.1], [-0.25, 0.6, 1.9], 44)], { dof: 0.5 }), light: INT(-1, { bloom: 0.36 }, { ao: 0.4, aoR: 0.3, env: true, envAt: [-0.88, 0.5, 2.0], envRate: 2 }) });
// ===================== Act 7: thank you 95.74-119.2 =====================
const FIN = { holly: [-0.62, 0, 1.95], leo: [-1.42, 0, 1.95], bun: [-0.15, 0, 1.85] };
shot('36 Lantern and cup on the sill, snow slows', 95.74, 98.92, { cast: { holly: holly([-0.45, 0, 1.6], { motion: walk(FIN.holly, 0.5, 2.6), rot: [0, 0, 0], face_travel: false, gaze: look([SILL, 0.3]), mood: mood(['calm', 0]) }), leo: leo([-1.0, 0, 1.6], { motion: walk(FIN.leo, 0.4, 2.7), rot: [0, 0, 0], face_travel: false, gaze: look([CUPSILL, 0.3]), mood: mood(['calm', 0]) }) },
  lantern: { hold: [{ from: 0, actor: 'holly', bone: 'rHand', off: [0, -0.08, 0.02] }, { from: 97.1, p: SILL, blend: 0.5 }] }, cup: { hold: [{ from: 0, actor: 'leo', mid: true, off: [0, 0, 0.04] }, { from: 97.0, p: CUPSILL, blend: 0.5 }] }, rob: { keys: ROB_BRANCH, perchOn: robPerch(74.18, 108.8) },
  cam: PATH([P(0, [-0.95, 0.85, 3.6], [-0.95, 0.75, 2.2], 38), P(3.18, [-0.95, 0.85, 3.3], [-0.95, 0.75, 2.2], 36)], { dof: 0.7 }), light: EXT(1, { exposure: 1.16 }, { ao: 0.4, aoR: 0.3, env: true, envAt: [-0.95, 0.9, 2.9], envRate: 2 }), snow: { at: [-0.9, 2.5, 3.8], box: [6, 4, 4], n: 1800 } });
shot('37 The moon above the apple tree', 98.92, 101.74, { cast: {}, lantern: { hold: [{ from: 0, p: SILL }] }, cup: { hold: [{ from: 0, p: CUPSILL }] }, rob: { keys: ROB_BRANCH, perchOn: robPerch(74.18, 108.8) },
  cam: PATH([P(0, [-0.2, 0.9, 4.6], [-2.5, 2.4, 1.0], 48), P(2.82, [-0.3, 1.5, 4.8], [-4.5, 3.4, 1.8], 50)], { dof: 0.3 }), light: EXT(1, { exposure: 1.18, bloom: 0.4 }, { ao: 0.4, aoR: 0.4 }), snow: { at: [-1, 2.5, 4.5], box: [8, 5, 6], n: 2500 } });
shot('38 Hand on the bunny, it is warm inside', 101.74, 105.46, { cast: { holly: holly([-0.6, 0, 1.4], { rot: [0, 3.14, 0], gaze: look(['bun', 0.2], ['front', 2.6]), touch: [{ from: 1.2, to: 3.6, hand: 'right', p: [-0.38, 0.42, 1.45], short: 0.9 }], lean: [{ t: 1.5, a: 0.5, ease: 0.8 }], mood: mood(['calm', 0], ['joy', 2.0]) }), bun: bun([-0.3, 0, 1.4], { rot: [0, 3.14, 0], gaze: look(['holly', 0]), mood: mood(['happy', 0]) }) },
  lantern: { hold: [{ from: 0, p: SILL }] }, cup: { hold: [{ from: 0, p: CUPSILL }] }, rob: { keys: ROB_BRANCH, perchOn: robPerch(74.18, 108.8) },
  cam: PATH([P(0, [-0.5, 0.75, 0.35], [-0.45, 0.62, 1.5], 32), P(3.7, [-0.5, 0.75, 0.45], [-0.45, 0.62, 1.5], 30)], { dof: 0.9 }), light: INT(-1, {}, { ao: 0.35, aoR: 0.2 }) });
shot('39 The thank-you', 105.46, 108.80, { cast: { holly: holly(FIN.holly, { base: 'kneel', rot: [0, 3.14, 0], gaze: look([[-0.88, 0.45, 2.3], 0.1], ['front', 2.0]), actions: [A('bow', 106.5 - 105.46 - 0.3, { seconds: 1.4 })], mood: mood(['calm', 0, 2.0], ['joy', 2.0]) }), leo: leo(FIN.leo, { base: 'kneel', rot: [0, 3.14, 0], gaze: look([[-1.0, 0.45, 2.3], 0.1], ['front', 2.0]), actions: [A('bow', 106.5 - 105.46 - 0.2, { seconds: 1.4 })], mood: mood(['calm', 0, 2.0], ['joy', 2.0]) }), bun: bun(FIN.bun, { rot: [0, 3.14, 0], gaze: look([[-0.88, 0.45, 2.3], 0.1], ['front', 2.0]), mood: mood(['happy', 0]) }) },
  lantern: { hold: [{ from: 0, p: SILL }] }, cup: { hold: [{ from: 0, p: CUPSILL }] }, rob: { keys: ROB_BRANCH, perchOn: robPerch(74.18, 108.8) },
  cam: PATH([P(0, [-0.78, 0.6, 0.55], [-0.78, 0.5, 2.0], 42), P(3.3, [-0.78, 0.6, 0.7], [-0.78, 0.5, 2.0], 40)], { dof: 0.8 }), light: INT(-1, { bloom: 0.34 }, { ao: 0.4, aoR: 0.25, env: true, envAt: [-0.88, 0.6, 1.8], envRate: 2 }) });
shot('40 Crane out to the glowing cottage', 108.80, END, { cast: {}, lantern: { hold: [{ from: 0, p: SILL }] }, cup: { hold: [{ from: 0, p: CUPSILL }] }, rob: { keys: ROB_BRANCH, perchOn: robPerch(74.18, 119) },
  cam: PATH([P(0, [-0.9, 0.8, 3.2], [-0.9, 0.75, 2.2], 36), P(3.0, [-0.2, 1.4, 5.0], [-0.3, 1.0, 2.2], 42), P(7.0, [1.0, 3.0, 9.0], [0, 1.8, 2.5], 44), P(10.38, [1.0, 6.0, 12.0], [0, 2.2, 2.5], 46)], { dof: 0.3 }), light: EXT(1, { exposure: 1.18, bloom: 0.38 }, { ao: 0.4, aoR: 0.5 }), snow: { at: [0.5, 3, 4.5], box: [14, 8, 10], n: 4000 } });

// ---------- checks, then write ----------
shots.forEach((s, i) => { const n = shots[i + 1]; if (n && Math.abs(n.start_override - s.end_override) > 0.011) throw new Error(`gap after "${s.title}": ${s.end_override} -> ${n.start_override}`); });
if (shots.length !== 40) throw new Error('shots: ' + shots.length);
if (process.argv[2] === '--json') fs.writeFileSync(process.argv[3], JSON.stringify(shots));
else if (process.argv[2] === '--dry') console.log(shots.map((s, i) => `${i + 1} ${s.start_override}-${s.end_override} ${s.title}`).join('\n'));
else {
  await call('PUT', `/api/episodes/${EP}/look`, { sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_card: false, end_card: false, karaoke: true, fade_in_out: true, watermark: false, lettering: 'none', hq: { ss: 2, samples: 8, shadow: 4096, ao: 0.5, aoR: 0.3, env: false, envSize: 256, aniso: 16, maxPx: 16e6 } }); // preview only: no intro, end card, lettering or watermark
  await call('PUT', `/api/cards/${HOLLY}`, { usages: L.map((l) => l.i) }); // Holly sings every line
  await call('PUT', `/api/cards/${LEO}`, { usages: [] }); await call('PUT', `/api/cards/${BUN}`, { usages: [] });
  const scene = await call('GET', `/api/episodes/${EP}/scene`);
  for (const s of scene.shots || []) await call('DELETE', `/api/scene-shots/${s.id}`);
  for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
  console.log(`${shots.length} shots written`);
}
