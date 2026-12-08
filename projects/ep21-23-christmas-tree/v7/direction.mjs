// "What's Beneath the Christmas Tree?" Version 5 (episode 39): "The Guessing Game Under the Boughs" (plan: v5/DIRECTION-PLAN.md).
// 37 shots to the song's measured line and word times. Opt-in engine pieces: Xmas5.js (xroom5, fir5, treelights5, gift5, bell5,
// train5, basket5), toons mira5 / leo5 (jaw, wider child mouth, word-timed singing), Tree5Pet.js (actor.kitten5).
// usage: node direction.mjs [--dry]   (writes the shots of episode 39 through the studio server and the singer map on its cards)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.join(DIR, '..'); const SERVER = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 39;
const call = async (m, u, b) => { const r = await fetch(SERVER + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'music/timing.json'), 'utf8'));
const L = T.lines, END = 117.56;
const st = (i) => L[i].start; const wt = (i, n) => L[i].words[n]?.start ?? st(i);
const r2 = (x) => +x.toFixed(2);
const ID = { mira: 175, leo: 176, kit: 177 }; // the episode 39 cards
const LEO_SINGS = [4, 5, 6, 7, 12, 13, 14, 15, 20, 21, 22]; // the singer map (plan): Mira sings all 24 lines, Leo joins on the chorus hooks

// ---------- cast and helpers ----------
// v1 fix: the hand on the SIDE the target is on (a hand never reaches across the body). p = the actor's position, ry = its yaw (0 faces the viewer, left = the viewer's right)
const HF = (p, ry, tgt) => ((tgt[0] - p[0]) * Math.cos(ry) - (tgt[2] - p[2]) * Math.sin(ry)) > 0 ? 'left' : 'right';
const A = (move, at, extra = {}) => ({ move, at: r2(Math.max(0, at)), ...extra });
const hold = (move, extra = {}) => ({ move, at: 0, seconds: 30, hold: true, ...extra });
const look = (...k) => k.map(([to, t = 0, ease]) => ({ t: r2(Math.max(0, t)), to, ease: ease ?? 0.75 })).sort((p, q) => p.t - q.t);
const person = (card_id, scale, extra) => (pos, more = {}) => ({ ...extra, card_id, pos, scale, mouth_style: 'lips', listen: 0, warm: true, ...more });
const mira = person(ID.mira, 1.035, { toon: 'mira9', eyes9: true }), leo = person(ID.leo, 0.653, { toon: 'leo9', eyes9: true });
const kit = (pos, more = {}) => ({ card_id: ID.kit, pos, scale: 0.34, alive: true, ...more, ...(more.kitten5 ? { kitten5: { alive9: true, ...more.kitten5 } } : {}), rot: [0, 0.2, 0] });
const TREE = [0.1, 0, -2.8];
const ROOM = { type: 'xroom5', pos: [0, 0, 0], fire: 1.4, hideDado: true, white: true };
const motes = { type: 'motes', at: [0, 1.5, -1.6], box: [4.5, 2.2, 2.4], n: 60, color: '#fff4e2', opacity: 0.4, size: 0.02 };
const spot = (to, on, o = {}) => ({ type: 'spotlight', from: [to[0] * 0.4, 3.0, to[2] + 1.6], to, radius: 0.5, color: '#fff6ea', intensity: 6, cone: 0.08, on, ...o });
const stars = (at, times, o = {}) => ({ type: 'sparkles', at, times: times.map(r2), radius: 0.4, size: 0.06, ...o });
const RED = [0.78, 0.03, -2.3], BLUE = [-0.66, 0.03, -2.3]; // on the skirt at the drip lines; box tops 3+ cm under the bough tips
const BOXR = (more) => ({ type: 'gift5', size: [0.23, 0.18, 0.2], color: '#B3202E', ribbon: '#E8B23A', ...more });
const BOXB = (more) => ({ type: 'gift5', size: [0.27, 0.2, 0.21], color: '#2E5FA8', ribbon: '#F3E6CC', ...more });
const redRest = () => BOXR({ pos: RED, rot_y: 0.3 }); const blueRest = () => BOXB({ pos: BLUE, rot_y: -0.3 });
const openBox = (B, pos, rot_y = 0) => B({ pos, rot_y, open: { at: -3, dur: 0.5 } });
const BASK = [-0.82, 0, -2.3]; // 3 Dec: the kitten's basket stands beside the tree on the left, clear of the boughs (drip line 0.9 m), from the first clue on; it was inside the foliage
const basket = (p = BASK) => ({ type: 'basket5', pos: p, rx: 0.27, rz: 0.22, h: 0.15, cushion: 0.07 });
const BASK2 = BASK; // the basket out beside the tree on the left, for the discovery
const BK = BASK; // the lullaby stays beside the tree, where the kitten was found (v1 fix: no unexplained jump to the rug)

// framing (heights are shares of the character's height)
// (heights are in the DSL's nominal share; shot() maps them to each character's real head height, standing or kneeling)
const full = (a) => [{ a, h: 0 }, { a, h: 1.26 }, { a, h: 0.5, d: [-0.4, 0, 0] }, { a, h: 0.5, d: [0.4, 0, 0] }];
const waist = (a) => [{ a, h: 0.15 }, { a, h: 1.25 }, { a, h: 0.6, d: [-0.35, 0, 0] }, { a, h: 0.6, d: [0.35, 0, 0] }];
const bust = (a, h = 0.3) => [{ a, h }, { a, h: 1.25 }, { a, h: 0.8, d: [-0.35, 0, 0] }, { a, h: 0.8, d: [0.35, 0, 0] }];
const face = (a) => [{ a, h: 0.45 }, { a, h: 1.2 }, { a, h: 0.8, d: [-0.3, 0, 0] }, { a, h: 0.8, d: [0.3, 0, 0] }];
const pts = (p, h = 0.35) => [[p[0] - 0.24, 0, p[2] + 0.1], [p[0] + 0.24, 0, p[2] + 0.1], [p[0], h, p[2]]];
const K = (t, fit, o = {}) => ({ t: r2(t), fit, top: 0.07, bottom: 0.2, side: 0.05, fov: 38, ...o });
const cam = (keys, o = {}) => ({ preset: 'group', keys, float: 0.5, dof: 0.8, transition: 'cut', ...o });

// ---------- light acts: WARM 0-37, MOON 37-70, FIRE 70-88, NIGHT 88-117.6 (palette: midnight blue, forest green, cranberry, candle gold) ----------
const grade = { exposure: 1.06, sat: 1.08, contrast: 1.05, temp: -0.02, shadows: '#1B2038', highlights: '#ffffff', vignette: 0.2, bloom: 0.32, threshold: 0.88 };
const WARM = {};
const MOON = { cine: { rim: { color: '#cfdcff', i: 1.5 } }, grade: { temp: -0.04 } };
const FIRE = { cine: { sun: { color: '#fff4e8', i: 2.4, pos: [2.6, 2.0, 3.6] } } };
const NIGHT = { cine: { hemi: { sky: '#e6ecff', ground: '#b8b0b4', i: 1.1 }, sun: { color: '#fff8f2', i: 2.2, pos: [1.2, 2.4, 4.6] } }, grade: { exposure: 1.04, vignette: 0.24 } };
const act = (t) => (t < 37.04 ? WARM : t < 70.1 ? MOON : t < 88.2 ? FIRE : NIGHT);
const lit = (a, g = {}) => ({ preset: 'night', grade: { ...grade, ...a.grade, ...g }, cine: { hemi: { sky: '#f2f5ff', ground: '#c4bab6', i: 1.2 }, sun: { color: '#fff6ec', i: 2.5, pos: [1.2, 2.4, 4.6] }, rim: { color: '#eef2ff', i: 1.2 }, env: 0.34, ...a.cine } });

const shots = [];
/** shot(title, t0, t1, equipment, cast, camera, o): the room, tree and lights are added; names in the cast stand for actor numbers. */
const shot = (title, t0, t1, equipment, cast, camera, o = {}) => {
  const names = Object.keys(cast); const idx = (v) => (typeof v === 'string' && names.includes(v) ? names.indexOf(v) : v);
  const walk = (x) => { if (Array.isArray(x)) return x.map(walk); if (!x || typeof x !== 'object') return x; return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ['a', 'who', 'to'].includes(k) ? (Array.isArray(v) ? walk(v) : idx(v)) : walk(v)])); };
  // the characters' real sizes (measured): head centre as a share of the model height, standing or kneeling, head radius, body scale
  const SZ = { leo9: { r: 0.14, sz: 0.62, H: 0.98, cs: 0.48, ck: 0.41 }, mira9: { r: 0.095, sz: 1.0, H: 1.55, cs: 0.84, ck: 0.44 } };
  const cast_ = Object.values(cast); const cOf = (a) => { const z = SZ[a.toon]; if (!z) return null; return (a.actions || []).some((q) => q.move === 'kneel' || q.move === 'sitRelax') || a.ride ? z.ck : z.cs; };
  for (const a of cast_) { const z = SZ[a.toon]; if (!z) continue; if ((a.actions || []).some((q) => q.move === 'kneel')) a.actions = a.actions.map((q) => (q.move === 'kneel' || q.hold ? q : { base: 'kneel', ...q })); /* gestures are done kneeling */ const c = cOf(a); for (const t of a.touch || []) if (t.pz) { const [u, o, dy, f] = t.pz; const k = u === 'r' ? z.r : z.sz; t.self = [r2(o * k / z.H), r2(c + dy * k / z.H), r2(f * k / z.H)]; delete t.pz; } }
  const fitK = (ref) => { if (ref && typeof ref === 'object' && !Array.isArray(ref) && 'a' in ref) { const a = cast_[names.indexOf(ref.a)] ?? cast_[ref.a]; const c = a && cOf(a); if (c) ref.h = r2(ref.h * c / 0.82); } return ref; };
  for (const k of camera.keys) k.fit = k.fit.map((r) => (Array.isArray(r) ? r : fitK({ ...r, ...(r.d ? { d: [...r.d] } : {}) })));
  const fir = { type: 'treelights', pos: TREE, r: 0.7, from: 0.5, to: 1.68, star: 1.9, baubles: 22, white: true };
  const lights = stars([TREE[0], 2.05, TREE[2] + 0.15], [35.74 - t0], { radius: 0.35, size: 0.05 });
  const line = Math.max(0, L.findLastIndex((l) => l.start <= t0 + 0.05));
  shots.push({ title, line_from: line, line_to: line, start_override: r2(t0), end_override: r2(t1), setting: { scale: 1, equipment: walk([ROOM, fir, lights, ...equipment, motes]) }, actors: [...walk(Object.values(cast)), { card_id: 178, pos: TREE, scale: 2.18 }], camera: walk(camera), lighting: lit(act(t0), o.grade) });
};
const rel = (t, s0) => r2(t - s0);
const mood = (...k) => k.map(([m, t = 0, dur = 60]) => ({ m, t: r2(Math.max(0, t)), dur }));
const kneel = (offset = 1.2) => [A('kneel', 0, { down: 0.6, seconds: 60, hold: true, offset })];
const LEAN = (i, s0, amp = 1) => [{ t: rel(wt(i, 0), s0), a: -amp, ease: 1.1 }, { t: rel(wt(i, 4), s0), a: amp, ease: 1.2 }]; // left = the picture's left
const EQ0 = 3; // index of the first extra item (room 0, tree 1, lights 2)
const carried = (who, o = {}) => [{ who, from: -1, to: 60, y: 0.3, f: 0.28, blend: 0.5, ...o }];
const bellIn = (who, o = {}) => [{ who, from: -1, to: 60, hands: 'right', x: -0.36, y: 0.64, f: 0.2, blend: 0.4, ...o }];
const BELL = (more) => ({ type: 'bell5', size: 1.25, pos: [0, 0.4, 0], ...more });
// poses: a hand brought to a place on the body (self = [out to the hand's side, height share, forward], all shares of the character's height)
const T_ = (hand, from, to, pz, o = {}) => ({ from: r2(from), to: r2(to), hand, pz, ...o }); // pz = [unit ('r' head radii | 'm' metres at adult size), out to the hand's side, up from the head centre, forward]
const shh = (from, to) => T_('right', from, to, ['r', 0.2, -0.45, 1.15], { short: 0.15 }); // a whole hand about 3 cm from the lips
const cupEar = (hand, from, to) => T_(hand, from, to, ['r', 1.25, 0, 0], { short: 0.45 });
const heart = (hand, from, to) => T_(hand, from, to, ['m', 0.05, -0.3, 0.12], { short: 0.2 });
const shrug = (from, to) => [T_('left', from, to, ['m', 0.38, -0.35, 0.1], { short: 0.1 }), T_('right', from, to, ['m', 0.38, -0.35, 0.1], { short: 0.1 })];
const chug = (from, to) => [T_('left', from, to, ['m', 0.16, -0.34, 0.17], { short: 0.1, wob: { axis: [0, 0.06, 0.05], hz: 2 } }), T_('right', from, to, ['m', 0.16, -0.34, 0.17], { short: 0.1, wob: { axis: [0, -0.06, -0.05], hz: 2 } })];
const oneFinger = (hand, from, to) => T_(hand, from, to, ['m', 0.2, 0.0, 0.17], { short: 0.25 });
const whiskers = (from, to) => [T_('left', from, to, ['r', 1.0, -0.2, 0.7], { short: 0.2, wob: { axis: [0.02, 0.006, 0], hz: 1.2 } }), T_('right', from, to, ['r', 1.0, -0.2, 0.7], { short: 0.2, wob: { axis: [-0.02, 0.006, 0], hz: 1.2 } })];

// ======================= ACT 1 · THE BELL (warm) =======================
const AL = [-0.5, 0, -1.3], AM = [0.55, 0, -1.3], BL = [-0.6, 0, -1.7], BM = [0.45, 0, -1.7], RIDE = [1.2, 0, -1.55];
{ const s0 = 0, s1 = 3.4;
  shot('Leo peers under the boughs', s0, s1, [redRest(), blueRest()], {
    leo: leo(AL, { rot: [0, 0.4, 0], actions: kneel(0.9), gaze: look([[BLUE[0], 0.28, BLUE[2]], 0], [[0.1, 0.6, -2.6], 0.9], [[0.3, 0.3, -2.4], 1.7], [[BLUE[0], 0.28, BLUE[2]], 2.3]), mood: mood(['wonder', 0, 2.0], ['curious', 1.0, 1.4], ['delight', 2.4, 1.2]), sing5: false }),
  }, cam([K(0, [...face('leo'), [0.0, 0.3, -2.4]], { yaw: -0.15, elev: 0.0, fov: 40 }), K(s1 - s0, [...face('leo'), [0.0, 0.3, -2.4]], { yaw: -0.05, elev: 0.0, fov: 40, zoom: 0.9 })], { float: 0.25, dof: 1.2 })); }
{ const s0 = 3.4, s1 = 6.9;
  shot('Mira says shh', s0, s1, [redRest(), blueRest()], {
    leo: leo(AL, { rot: [0, 0.5, 0], actions: kneel(0.9), gaze: look(['mira', 0], [[0.1, 0.4, -2.5], 1.8]), mood: mood(['wonder', 0, 6]), sing5: false }),
    mira: mira(AM, { rot: [0, -0.5, 0], actions: kneel(), gaze: look(['leo', 0], ['front', 1.0]), mood: mood(['calm', 0, 6]), touch: [shh(0.7, 2.6)] }),
  }, cam([K(0, [...face('mira'), ...face('leo')], { yaw: 0.05, elev: 0.04, fov: 32 }), K(s1 - s0, [...face('mira'), ...face('leo')], { yaw: 0.0, elev: 0.04, fov: 32, zoom: 0.95 })], { dof: 1.0 })); }
{ const s0 = st(0), s1 = st(1) - 0.0; const sw = rel(wt(0, 1), s0), pt = rel(wt(0, 4), s0);
  shot('What’s beneath the Christmas tree?', s0, s1, [redRest(), blueRest()], {
    leo: leo(AL, { rot: [0, 0.3, 0], actions: [...kneel(0.9), A('point', pt - 0.2, { hand: HF(AL, 0.3, RED), points: 1, seconds: 1.8 })], gaze: look(['mira', 0], [[0.8, 0.2, -2.3], pt - 0.4]), mood: mood(['curious', 0.2, 4]), sing5: false }),
    mira: mira(AM, { rot: [0, -0.45, 0], actions: [...kneel(), A('present', sw, { hand: HF(AM, -0.45, TREE), seconds: 2.2 })], gaze: look(['leo', 0], ['front', rel(wt(0, 2), s0)]), mood: mood(['joy', 0.4, 5]) }),
  }, cam([K(0, [...waist('mira'), ...waist('leo'), [0.4, 0.1, -2.3]], { yaw: 0.05, elev: 0.1, fov: 36 }), K(s1 - s0, [...waist('mira'), ...waist('leo'), [0.5, 0.1, -2.3]], { yaw: 0.0, elev: 0.1, fov: 36, zoom: 0.96 })])); }
{ const s0 = st(1), s1 = st(2) - 0.0; const sh = rel(wt(1, 0), s0), me = rel(wt(1, 6), s0);
  shot('Shake the box and guess with me', s0, s1, [redRest().type ? BOXR({ pos: [-0.3, 0.3, -0.7], shake: [[sh - 0.12, sh + 0.9], [rel(wt(1, 4), s0) - 0.12, rel(wt(1, 4), s0) + 1.0]], carry: carried('leo', { y: 0.3, f: 0.28 }) }) : null, blueRest()], {
    leo: leo(AL, { rot: [0, 0.12, 0], gaze: look([[-0.3, 0.4, -0.6], 0], ['front', rel(wt(1, 4), s0)], ['mira', me]), mood: mood(['curious', 0.1, 1.6], ['delight', rel(wt(1, 4), s0), 1.4]), sing5: false }),
    mira: mira(AM, { rot: [0, -0.55, 0], actions: kneel(), gaze: look(['leo', 0], ['front', me]), mood: mood(['delight', rel(wt(1, 4), s0), 1.4]), touch: [heart('right', me - 0.2, me + 1.0)] }),
  }, cam([K(0, [...full('leo'), ...bust('mira', 0.4)], { yaw: -0.15, elev: 0.08, fov: 38 }), K(s1 - s0, [...full('leo'), ...bust('mira', 0.4)], { yaw: 0.0, elev: 0.08, fov: 38, zoom: 0.95 })])); }
{ const s0 = st(2), s1 = 16.55; const hr = rel(wt(2, 0), s0), jg = rel(wt(2, 2), s0);
  shot('Hear that jingle? (Mira listens)', s0, s1, [BOXR({ pos: [-0.2, 0.3, -0.7], shake: [[jg - 0.1, jg + 0.7]], carry: carried('leo', { y: 0.31, x: 0.17 }) }), blueRest()], {
    leo: leo(AL, { rot: [0, 0.3, 0], lean: [{ t: 0.1, a: 0.5, ease: 0.7 }], gaze: look([[-0.1, 0.45, -0.6], 0]), mood: mood(['wonder', jg, 2]), sing5: false }),
    mira: mira(AM, { rot: [0, -0.3, 0], actions: kneel(), gaze: look(['front', 0], ['leo', 1.0]), mood: mood(['curious', 0, 3]), touch: [cupEar('right', hr - 0.05, hr + 1.4)] }),
  }, cam([K(0, [...bust('mira', 0.3), ...bust('leo', 0.25)], { yaw: 0.1, elev: 0.06, fov: 34 }), K(s1 - s0, [...bust('mira', 0.3), ...bust('leo', 0.25)], { yaw: 0.0, elev: 0.05, fov: 34, zoom: 0.95 })], { dof: 1.2 })); }
{ const s0 = 16.55, s1 = st(3) + 0.0; const sg = rel(wt(2, 5), s0);
  shot('Can you tell? (Leo shrugs)', s0, s1 - 0.0, [BOXR({ pos: [-0.35, 0, -0.98], carry: carried('leo', { y: 0.31, x: 0.17, to: sg - 0.4 }) }), blueRest()], {
    leo: leo(AL, { rot: [0, 0.15, 0], gaze: look([[-0.2, 0.4, -0.6], 0], ['front', sg - 0.5]), mood: mood(['curious', 0, 1.2], ['wonder', sg - 0.5, 2]), touch: shrug(sg - 0.3, sg + 1.4), sing5: false }),
    mira: mira(AM, { rot: [0, -0.4, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['curious', 0, 3]) }),
  }, cam([K(0, [...bust('leo', 0.2), ...bust('mira', 0.4)], { yaw: -0.05, elev: 0.04, fov: 30 }), K(s1 - s0, [...bust('leo', 0.2), ...bust('mira', 0.4)], { yaw: 0.0, elev: 0.04, fov: 30, zoom: 0.95 })], { dof: 1.4, float: 0.25 })); }
{ const s0 = st(3), s1 = 20.0; const lid = rel(wt(3, 2), s0); const B = [-0.05, 0, -1.05];
  shot('Lift the lid', s0, s1, [BOXR({ pos: B, rot_y: 0.1, shake: [[0.05, 0.5]], open: { at: lid, dur: 0.6 } }), spot([B[0], 0.3, B[2]], [[lid - 0.2, 99]], { intensity: 6 }), blueRest()], {
    leo: leo(AL, { rot: [0, 0.55, 0], actions: kneel(0.9), gaze: look([[B[0], 0.22, B[2]], 0]), mood: mood(['wonder', 0.4, 3]), touch: [{ from: lid - 0.6, to: lid + 0.7, hand: 'left', p: [B[0] - 0.14, 0.2, B[2] + 0.02], short: 0.4 }, { from: lid - 0.6, to: lid + 0.7, hand: 'right', p: [B[0] + 0.14, 0.2, B[2] + 0.02], short: 0.4 }], sing5: false }),
    mira: mira(AM, { rot: [0, -0.6, 0], actions: kneel(), gaze: look(['leo', 0], [[B[0], 0.25, B[2]], lid - 0.3]), mood: mood(['wonder', 0.5, 3]) }),
  }, cam([K(0, [...face('leo'), ...face('mira'), ...pts(B, 0.3)], { yaw: 0.1, elev: 0.14, fov: 32, bottom: 0.26 }), K(s1 - s0, [...face('leo'), ...face('mira'), ...pts(B, 0.4)], { yaw: 0.05, elev: 0.12, fov: 32, bottom: 0.26, zoom: 0.96 })], { dof: 1.3, float: 0.2 })); }
{ const s0 = 20.0, s1 = 21.76; const B = [-0.05, 0, -1.05]; const sl = rel(wt(3, 4), s0), bl = rel(wt(3, 5), s0);
  shot('A silver bell! (Mira claps)', s0, s1, [openBox(BOXR, B, 0.1), BELL({ size: 1.55, ring: [[bl, bl + 0.9]], glint: [bl], move: [{ t: 0, p: [B[0], 0.08, B[2]], s: 0.7 }, { t: sl + 0.2, p: [B[0], 0.44, B[2] + 0.03] }], carry: bellIn('leo', { from: Math.min(sl + 0.3, s1 - s0 - 1.0), blend: 0.8 }) }), spot([B[0], 0.45, B[2]], [[-1, 99]]), stars([B[0], 0.56, B[2] + 0.05], [sl, bl]), blueRest()], {
    leo: leo(AL, { rot: [0, 0.45, 0], actions: [...kneel(0.9)], gaze: look([[B[0], 0.45, B[2]], 0], ['front', bl]), mood: mood(['delight', 0, 3]), sing5: false }),
    mira: mira(AM, { rot: [0, -0.5, 0], actions: [...kneel(), A('clap', sl + 0.1, { claps: 2, seconds: 1.4 })], gaze: look([[B[0], 0.45, B[2]], 0], ['leo', bl + 0.1]), mood: mood(['delight', 0.1, 3]) }),
  }, cam([K(0, [...face('leo'), ...face('mira'), ...pts(B, 0.55)], { yaw: 0.32, elev: 0.1, fov: 34, bottom: 0.26 }), K(s1 - s0, [...face('leo'), ...face('mira'), ...pts(B, 0.55)], { yaw: 0.27, elev: 0.1, fov: 34, bottom: 0.26, zoom: 0.96 })], { dof: 1.0 })); }

// ======================= REFRAIN 1 · SWAY AND RING (teach: mirrored, still camera) =======================
const swayCast = (i, s0, o = {}) => ({
  leo: leo(AL, { rot: [0, 0.1, 0], lean: LEAN(i, s0, 0.7), gaze: look(['front', 0]), mood: mood([o.m || 'delight', rel(wt(i, 3), s0), 2.2]), ...o.leo }),
  mira: mira(AM, { rot: [0, -0.1, 0], lean: LEAN(i, s0, 0.7), gaze: look(['front', 0], ['leo', rel(wt(i, 3), s0) + 0.4], ['front', rel(wt(i, 4), s0) + 0.2]), mood: mood(['joy', rel(wt(i, 3), s0), 2]), ...o.mira }),
});
{ const s0 = 21.76, s1 = 25.56;
  shot('Sway to the left, sway to the right (to copy)', s0, s1, [BELL({ carry: bellIn('leo'), ring: [[0.1, s1 - s0]] }), openBox(BOXR, [-1.1, 0.03, -2.2], 0.3), blueRest()], swayCast(4, s0),
    cam([K(0, [...full('leo'), ...full('mira')], { yaw: 0.0, elev: 0.05, fov: 40 }), K(s1 - s0, [...full('leo'), ...full('mira')], { yaw: 0.0, elev: 0.05, fov: 40 })], { float: 0, dof: 0.7 })); }
{ const s0 = 25.56, s1 = 29.12; const rg = (n) => rel(wt(5, n), s0);
  shot('Ring your bell on Christmas night (Leo rings)', s0, s1, [BELL({ carry: bellIn('leo'), ring: [[rg(0) - 0.05, rg(0) + 0.4], [rg(2) - 0.05, rg(2) + 0.4], [rg(5) - 0.05, rg(5) + 0.8]], glint: [rg(2), rg(5)] }), openBox(BOXR, [-1.1, 0.03, -2.2], 0.3), blueRest()], {
    leo: leo(AL, { rot: [0, 0.15, 0], gaze: look(['front', 0], ['mira', rg(5) + 0.2]), mood: mood(['joy', rg(2), 2]) }),
    mira: mira(AM, { rot: [0, -0.35, 0], gaze: look(['leo', 0]), mood: mood(['joy', 0.2, 3]), touch: [cupEar('right', rg(1), rg(1) + 1.6)] }),
  }, cam([K(0, [...bust('leo', 0.3), ...bust('mira', 0.3)], { yaw: -0.15, elev: 0.06, fov: 34 }), K(s1 - s0, [...bust('leo', 0.3), ...bust('mira', 0.3)], { yaw: -0.05, elev: 0.06, fov: 34, zoom: 0.96 })], { dof: 1.1 })); }
{ const s0 = 29.12, s1 = 33.0; const echo = (a) => a.map((q) => ({ ...q, t: r2(q.t + 0.25) }));
  shot('Sway again (Leo leads, Mira echoes)', s0, s1, [BELL({ carry: bellIn('leo'), ring: [[0.1, s1 - s0]] }), openBox(BOXR, [-1.1, 0.03, -2.2], 0.3), blueRest()], {
    leo: leo(AL, { rot: [0, 0.2, 0], lean: LEAN(6, s0, 0.7), gaze: look(['front', 0], ['mira', rel(wt(6, 3), s0)]), mood: mood(['joy', 0.3, 3.4]) }),
    mira: mira(AM, { rot: [0, -0.2, 0], lean: echo(LEAN(6, s0, 0.7)), gaze: look(['leo', 0], ['front', rel(wt(6, 4), s0)]), mood: mood(['joy', 0.3, 3.4]) }),
  }, cam([K(0, [...waist('leo'), ...waist('mira')], { yaw: 0.35, elev: 0.0, fov: 38, bottom: 0.18 }), K(s1 - s0, [...waist('leo'), ...waist('mira')], { yaw: 0.3, elev: 0.0, fov: 38, bottom: 0.18 })], { float: 0.1, dof: 0.8 })); }
{ const s0 = 33.0, s1 = 37.05; const n = rel(wt(7, 5), s0), ring = rel(wt(7, 0), s0);
  shot('Bell high on Christmas night (the star brightens)', s0, s1, [BELL({ carry: [{ ...bellIn('leo')[0] }, { ...bellIn('leo')[0], from: n - 0.6, to: n + 1.2, y: 1.28, x: -0.28, f: 0.05, blend: 0.45 }], ring: [[ring, ring + 3.4]], glint: [n] }), openBox(BOXR, [-1.1, 0.03, -2.2], 0.3), blueRest(), stars([0.1, 2.0, -2.4], [n + 0.1, n + 0.7], { radius: 0.5 })], {
    leo: leo(AL, { rot: [0, 0.25, 0], gaze: look(['front', 0], [[0.1, 2.0, -2.7], n - 0.3], ['front', n + 1.6]), mood: mood(['joy', rel(wt(7, 3), s0), 2]) }),
    mira: mira(AM, { rot: [0, -0.3, 0], gaze: look(['leo', 0], [[0.1, 2.0, -2.7], n]), mood: mood(['joy', 0, 3]), touch: [heart('right', n, n + 2.2)] }),
  }, cam([K(0, [...full('leo'), ...full('mira')], { yaw: -0.2, elev: 0.02, fov: 42 }), K(n - 0.2, [...full('leo'), ...full('mira')], { yaw: -0.2, elev: 0.02, fov: 42 }), K(s1 - s0, [...full('leo'), ...full('mira'), [0.1, 2.2, -2.7]], { yaw: -0.1, elev: 0.05, fov: 46, top: 0.1 })], { float: 0.15, dof: 0.7 }), { }); }

// ======================= ACT 2 · THE TRAIN (moonlight) =======================
{ const s0 = 37.05, s1 = 38.6;
  shot('A clue: the kitten’s tail tip', s0, s1, [basket()], {
    kit: kit([BASK[0] + 0.02, BASK[1], BASK[2] - 0.02], { rot: [0, 0.2, 0], kitten5: { modes: [{ t: 0, d: 0, m: 'sit' }], looks: [{ t: 0, d: 0, to: [0.1, 0.3, 0] }], events: [{ t: 0.3, ev: 'tail', d: 1.0 }], idleEar: false } }),
  }, cam([K(0, [[BASK[0] - 0.05, 0.08, BASK[2]], [BASK[0] + 0.25, 0.32, BASK[2]]], { yaw: -0.5, elev: 0.14, fov: 30, min: 1.0 }), K(s1 - s0, [[BASK[0] - 0.05, 0.08, BASK[2]], [BASK[0] + 0.25, 0.32, BASK[2]]], { yaw: -0.42, elev: 0.14, fov: 30, min: 1.0 })], { dof: 1.6, float: 0.2 })); }
{ const s0 = 38.6, s1 = 40.32;
  shot('Leo hurries to the blue box', s0, s1, [openBox(BOXR, [-1.1, 0.03, -2.2], 0.3), blueRest()], {
    leo: leo([AL[0], 0.025, AL[2]], { rot: [0, -2.9, 0], motion: { type: 'path', to: [BL[0], 0.025, BL[2]], start: 0.1, end: s1 - s0 - 0.3 }, gaze: look([[BLUE[0], 0.2, BLUE[2]], 0]), mood: mood(['wonder', 0.1, 3]), sing5: false }),
    mira: mira([AM[0], 0.025, AM[2]], { rot: [0, -2.9, 0], motion: { type: 'path', to: [BM[0], 0.025, BM[2]], start: 0.5, end: s1 - s0 - 0.1 }, gaze: look(['leo', 0]), mood: mood(['joy', 0, 3]), sing5: false }),
  }, cam([K(0, [...full('leo'), ...full('mira'), BLUE], { yaw: 0.4, elev: 0.12, fov: 42 }), K(s1 - s0, [...full('leo'), ...full('mira'), BLUE], { yaw: 0.36, elev: 0.14, fov: 42 })], { dof: 0.9, float: 0.2 })); }
{ const s0 = 40.32, s1 = 43.92; const be = rel(wt(8, 1), s0), tr = rel(wt(8, 4), s0);
  shot('What’s beneath the tree? (the blue box)', s0, s1, [openBox(BOXR, [-1.1, 0.03, -2.2], 0.3), blueRest()], {
    leo: leo(BL, { rot: [0, 0.35, 0], actions: [...kneel(0.9), A('point', tr - 0.25, { hand: HF(BL, 0.35, [0.1, 0.4, -2.6]), points: 1, seconds: 1.8 })], gaze: look(['mira', 0], [BLUE, be], [[0.1, 0.4, -2.6], tr - 0.4]), mood: mood(['curious', 0.2, 3.4]), sing5: false }),
    mira: mira(BM, { rot: [0, -0.5, 0], actions: [...kneel(), A('present', be, { hand: HF(BM, -0.5, BLUE), seconds: 2.2 })], gaze: look(['leo', 0], [BLUE, be - 0.1], ['front', tr + 0.3]), mood: mood(['joy', 0.4, 4]) }),
  }, cam([K(0, [...full('mira'), ...full('leo'), [BLUE[0], 0.2, BLUE[2]]], { yaw: 0.1, elev: 0.08, fov: 40 }), K(s1 - s0, [...full('mira'), ...full('leo'), [BLUE[0], 0.2, BLUE[2]]], { yaw: 0.05, elev: 0.08, fov: 40, zoom: 0.97 })])); }
{ const s0 = 43.92, s1 = 47.68; const sh = rel(wt(9, 0), s0), g = rel(wt(9, 4), s0);
  shot('Shake the box harder (Mira copies)', s0, s1, [BOXB({ pos: [-0.5, 0.3, -1.35], shake: [[sh - 0.12, sh + 1.2, 1.4], [g - 0.12, g + 1.2, 1.4]], carry: carried('leo', { y: 0.23, f: 0.3 }) }), openBox(BOXR, [-1.1, 0.03, -2.2], 0.3)], {
    leo: leo(BL, { rot: [0, -0.1, 0], gaze: look([[-0.5, 0.4, -1.3], 0], ['front', g], ['mira', rel(wt(9, 6), s0)]), mood: mood(['joy', g, 1.4]), sing5: false }),
    mira: mira(BM, { rot: [0, -0.6, 0], actions: kneel(), gaze: look(['leo', 0], ['front', rel(wt(9, 5), s0)]), mood: mood(['delight', g, 1.4]), touch: [T_('left', sh - 0.1, sh + 1.2, ['m', 0.18, -0.35, 0.28], { short: 0.2, wob: { axis: [0, 0.05, 0.04], hz: 3 } }), T_('right', sh - 0.1, sh + 1.2, ['m', 0.18, -0.35, 0.28], { short: 0.2, wob: { axis: [0, 0.05, 0.04], hz: 3 } }), T_('left', g - 0.1, g + 1.2, ['m', 0.18, -0.35, 0.28], { short: 0.2, wob: { axis: [0, 0.05, 0.04], hz: 3 } }), T_('right', g - 0.1, g + 1.2, ['m', 0.18, -0.35, 0.28], { short: 0.2, wob: { axis: [0, 0.05, 0.04], hz: 3 } })] }),
  }, cam([K(0, [...full('leo'), ...bust('mira', 0.4)], { yaw: 0.2, elev: 0.1, fov: 38 }), K(s1 - s0, [...full('leo'), ...bust('mira', 0.4)], { yaw: 0.1, elev: 0.1, fov: 38, zoom: 0.95 })])); }
{ const s0 = 47.68, s1 = 49.96; const hr = rel(wt(10, 0), s0);
  shot('Hear that rattle? (ear to the box)', s0, s1, [BOXB({ pos: [-0.5, 0.4, -1.4], shake: [[0.2, 1.4]], carry: carried('leo', { y: 0.31, x: -0.17, f: 0.3 }) })], {
    leo: leo(BL, { rot: [0, -0.25, 0], lean: [{ t: 0.1, a: -0.55, ease: 0.7 }], gaze: look([[-0.5, 0.4, -1.3], 0]), mood: mood(['wonder', 0.3, 3]), sing5: false }),
    mira: mira(BM, { rot: [0, -0.4, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['curious', 0, 3]), touch: [cupEar('right', hr - 0.05, hr + 1.8)] }),
  }, cam([K(0, [...face('leo'), ...face('mira'), [-0.5, 0.3, -1.35]], { yaw: -0.05, elev: 0.06, fov: 30 }), K(s1 - s0, [...face('leo'), ...face('mira'), [-0.5, 0.3, -1.35]], { yaw: 0.0, elev: 0.06, fov: 30, zoom: 0.96 })], { dof: 1.4, float: 0.25 })); }
{ const s0 = 49.96, s1 = 51.92; const wi = rel(wt(10, 3), s0);
  shot('What’s inside? (Leo’s confident guess)', s0, s1, [BOXB({ pos: [-0.8, 0, -1.45], rot_y: 0.3, carry: carried('leo', { y: 0.31, x: -0.17, f: 0.3, to: 0.5, blend: 0.6 }) })], {
    leo: leo(BL, { rot: [0, 0.0, 0], gaze: look(['front', 0], ['mira', 1.2]), mood: mood(['joy', 0.1, 3]), touch: chug(0.3, 1.9), sing5: false, open5: [[0, 99, 0]] }),
    mira: mira(BM, { rot: [0, -0.4, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['wonder', 0.3, 3]) }),
  }, cam([K(0, [...face('leo'), ...waist('mira')], { yaw: -0.28, elev: 0.04, fov: 32 }), K(s1 - s0, [...face('leo'), ...waist('mira')], { yaw: -0.22, elev: 0.04, fov: 32, zoom: 0.96 })], { dof: 1.2 })); }
{ const s0 = 51.92, s1 = 53.5; const B = [-0.05, 0, -1.4]; const on = rel(wt(11, 0), s0);
  shot('One toy train!', s0, s1, [BOXB({ pos: B, open: { at: 0.03, dur: 0.5 } }), { type: 'train5', pos: [0, 0, 0], move: [{ t: 0, p: [B[0], 0.14, B[2]], s: 0.3, ry: 1.2 }, { t: 0.5, p: [B[0] + 0.05, 0.2, B[2] + 0.45], s: 0.55, ry: 1.2 }, { t: s1 - s0 - 0.1, p: [B[0], 0.0, B[2] + 0.65], s: 0.85, ry: 1.4 }] }, spot([B[0], 0.5, B[2] + 0.2], [[-1, 99]]), stars([B[0], 0.7, B[2] + 0.25], [0.5])], {
    leo: leo(BL, { rot: [0, 0.45, 0], actions: [...kneel(0.9), A('yay', 0.35, { seconds: 1.3 })], gaze: look([[B[0], 0.6, B[2]], 0], ['front', 1.2]), mood: mood(['delight', 0.1, 3]), touch: [oneFinger('right', on - 0.1, on + 1.2)], sing5: false }),
    mira: mira(BM, { rot: [0, -0.55, 0], actions: [...kneel(), A('present', 0.6, { hand: HF(BM, -0.55, [0, 0.3, -0.5]), seconds: 1.0 })], gaze: look([[B[0], 0.6, B[2]], 0], ['leo', 0.8]), mood: mood(['delight', 0.2, 3]) }),
  }, cam([K(0, [...face('leo'), ...face('mira'), [B[0], 0.9, B[2]]], { yaw: 0.0, elev: 0.12, fov: 36, min: 2.1 }), K(s1 - s0, [...face('leo'), ...face('mira'), [B[0], 0.95, B[2]]], { yaw: 0.0, elev: 0.12, fov: 36, min: 2.1, zoom: 0.98 })], { dof: 1.0 })); }
const rider = (more) => leo([0, 0, -0.8], { ride: { equip: EQ0, seat: 'a' }, actions: [hold('sitRelax')], ...more });
{ const s0 = 53.5, s1 = 55.12; const ride = rel(wt(11, 6), s0);
  shot('The train rolls onto the rug', s0, s1, [{ type: 'train5', pos: [0, 0, -0.7], skirt: true, puffs: false, path: [{ t: 0, p: [-0.05, -0.75], ry: -1.4 }, { t: s1 - s0, p: [-0.4, -0.75], ry: -1.4 }] }], {
    leo: rider({ gaze: look(['front', 0]), mood: mood(['delight', 0, 3]), actions: [hold('sitRelax'), A('hop', ride - 0.1, { height: 0.03, seconds: 0.6 })], sing5: false }),
    mira: mira(RIDE, { rot: [0, -0.5, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['delight', 0, 3]), sing5: true }),
  }, cam([K(0, [...full('mira'), { a: 'leo', h: 1.1 }, [-0.6, 0, -0.5], [0.7, 0, -0.5]], { yaw: 0.0, elev: 0.1, fov: 44 }), K(s1 - s0, [...full('mira'), { a: 'leo', h: 1.1 }, [-0.6, 0, -0.5], [0.7, 0, -0.5]], { yaw: 0.0, elev: 0.1, fov: 44 })], { float: 0, dof: 0.7 })); }

// ======================= REFRAIN 2 · LEAN AND RIDE (the camera is still while the train moves) =======================
const trainAt = (p0, p1, ry, D, extra = {}) => ({ type: 'train5', pos: [0, 0, -0.7], skirt: true, puffs: false, path: [{ t: 0, p: p0, ry }, { t: D, p: p1, ry }], ...extra });
{ const s0 = 55.12, s1 = 58.88; const i = 12;
  shot('Lean to the left, lean to the right (the train comes head-on)', s0, s1, [trainAt([-0.4, -0.95], [-0.25, -0.45], 0.2, s1 - s0)], {
    leo: rider({ lean: LEAN(i, s0, 1.15), gaze: look(['front', 0]), mood: mood(['delight', rel(wt(i, 3), s0), 2.4]) }),
    mira: mira(RIDE, { rot: [0, -0.25, 0], lean: LEAN(i, s0, 0.6), gaze: look(['front', 0], ['leo', rel(wt(i, 3), s0) + 0.4], ['front', rel(wt(i, 4), s0) + 0.3]), mood: mood(['delight', rel(wt(i, 4), s0), 2]), actions: [A('wave', rel(wt(i, 5), s0), { hand: 'left', seconds: 1.4 })] }),
  }, cam([K(0, [...full('mira'), { a: 'leo', h: 1.1 }, [-0.55, 0, -0.5], [0.55, 0, -0.5]], { yaw: 0.14, elev: 0.1, fov: 42 }), K(s1 - s0, [...full('mira'), { a: 'leo', h: 1.1 }, [-0.55, 0, -0.1], [0.55, 0, -0.1]], { yaw: 0.14, elev: 0.1, fov: 42 })], { float: 0, dof: 0.6 })); }
{ const s0 = 58.88, s1 = 62.42; const w1 = rel(wt(13, 0), s0), w5 = rel(wt(13, 5), s0);
  shot('Ride the train on Christmas night (the side pass)', s0, s1, [trainAt([-0.6, -0.65], [0.55, -0.75], 1.5708, s1 - s0)], {
    leo: rider({ gaze: look(['front', 0], ['mira', 1.0], ['front', w5 - 0.3]), mood: mood(['joy', 0.3, 3]), actions: [hold('sitRelax'), A('wave', w5, { hand: 'right', seconds: 1.6 })] }),
    mira: mira(RIDE, { rot: [0, -0.5, 0], gaze: look(['leo', 0]), mood: mood(['delight', 0, 3]), actions: [A('wave', w1, { hand: 'left', seconds: 1.8 })] }),
  }, cam([K(0, [[-1.85, 0, -0.75], [1.85, 0, -0.75], [0, 1.7, -1.75]], { yaw: 0.0, elev: 0.18, fov: 44 }), K(s1 - s0, [[-1.85, 0, -0.75], [1.85, 0, -0.75], [0, 1.7, -1.75]], { yaw: 0.0, elev: 0.18, fov: 44 })], { float: 0, dof: 0.6 })); }
{ const s0 = 62.42, s1 = 66.62; const i = 14;
  shot('Lean round the bend (past the tree skirt)', s0, s1, [trainAt([0.5, -0.8], [0.15, -0.55], -0.5, s1 - s0)], {
    leo: rider({ lean: LEAN(i, s0, 1.15), gaze: look(['front', 0]), mood: mood(['joy', rel(wt(i, 3), s0), 2.4]) }),
    mira: mira(RIDE, { rot: [0, -0.3, 0], actions: [A('clap', rel(wt(i, 5), s0), { claps: 2, seconds: 1.4 })], lean: LEAN(i, s0, 0.6), gaze: look(['front', 0], ['leo', rel(wt(i, 3), s0) + 0.4], ['front', rel(wt(i, 4), s0) + 0.3]), mood: mood(['joy', rel(wt(i, 4), s0), 2]) }),
  }, cam([K(0, [{ a: 'leo', h: 0.2 }, { a: 'leo', h: 1.14 }, { a: 'mira', h: 1.0 }, { a: 'mira', h: 0.2 }, [-0.5, 0.2, -0.55], [0.5, 0.2, -0.55]], { yaw: -0.35, elev: 0.04, fov: 38 }), K(s1 - s0, [{ a: 'leo', h: 0.2 }, { a: 'leo', h: 1.14 }, { a: 'mira', h: 1.0 }, { a: 'mira', h: 0.2 }, [-0.45, 0.2, -0.3], [0.5, 0.2, -0.3]], { yaw: -0.35, elev: 0.04, fov: 38 })], { float: 0, dof: 0.8 })); }
{ const s0 = 66.62, s1 = 70.11; const l = rel(wt(15, 5), s0);
  shot('Ride the train: the brakes (Leo laughs)', s0, s1, [trainAt([0.45, -0.75], [-0.75, -0.75], -1.5708, s1 - s0 - 0.8)], {
    leo: rider({ gaze: look(['front', 0]), mood: mood(['joy', 0.3, 3]), actions: [hold('sitRelax'), A('wave', l, { hand: 'left', seconds: 1.6 })] }),
    mira: mira(RIDE, { rot: [0, -0.5, 0], gaze: look(['leo', 0]), mood: mood(['delight', 0, 3]), actions: [A('clap', rel(wt(15, 4), s0), { claps: 2, seconds: 1.4 })] }),
  }, cam([K(0, [[-1.85, 0, -0.75], [1.85, 0, -0.75], [0, 1.7, -1.75]], { yaw: -0.2, elev: 0.04, fov: 44 }), K(s1 - s0, [[-1.85, 0, -0.75], [1.85, 0, -0.75], [0, 1.7, -1.75]], { yaw: -0.2, elev: 0.04, fov: 44 })], { float: 0, dof: 0.6 })); }

// ======================= ACT 3 · THE KITTEN (firelight) =======================
const S_KIT = (events, extra = {}) => ({ modes: [{ t: 0, d: 0, m: 'sit' }], looks: [{ t: 0, d: 0, to: [0.1, 0.4, 0.5] }], events, ...extra });
{ const s0 = 70.11, s1 = 71.9;
  shot('Leo is the host: shh', s0, s1, [redRest(), blueRest()], {
    leo: leo(BL, { rot: [0, 0.4, 0], actions: kneel(0.9), gaze: look(['mira', 0], [[0.1, 0.4, -2.6], 0.9]), mood: mood(['curious', 0.2, 3]), touch: [T_('right', 0.2, 1.4, ['r', 0.2, -0.45, 1.15], { short: 0.15 })], sing5: false }),
    mira: mira(BM, { rot: [0, -0.55, 0], actions: kneel(), gaze: look(['leo', 0], [[0.1, 0.4, -2.6], 1.0]), mood: mood(['wonder', 0.3, 3]), sing5: false }),
  }, cam([K(0, [...face('leo'), ...face('mira')], { yaw: 0.0, elev: 0.04, fov: 32 }), K(s1 - s0, [...face('leo'), ...face('mira')], { yaw: 0.0, elev: 0.04, fov: 32, zoom: 0.96 })], { dof: 1.2 })); }
{ const s0 = 71.9, s1 = 73.92;
  shot('A clue: an ear above the basket rim', s0, s1, [basket()], {
    kit: kit([BASK[0], BASK[1], BASK[2]], { rot: [0, 0.2, 0], kitten5: S_KIT([{ t: 0.5, ev: 'ear', d: 0.9 }], { idleEar: false }) }),
  }, cam([K(0, [[BASK[0] - 0.05, 0.1, BASK[2]], [BASK[0] + 0.25, 0.4, BASK[2]]], { yaw: 0.45, elev: 0.18, fov: 34, min: 1.35 }), K(s1 - s0, [[BASK[0] - 0.05, 0.1, BASK[2]], [BASK[0] + 0.25, 0.4, BASK[2]]], { yaw: 0.38, elev: 0.18, fov: 34, min: 1.35 })], { dof: 1.6, float: 0.2 })); }
{ const s0 = 73.92, s1 = 77.94; const tr = rel(wt(16, 4), s0), be = rel(wt(16, 1), s0);
  shot('What’s beneath the tree? (it is gone from the skirt)', s0, s1, [redRest(), blueRest()], {
    leo: leo(BL, { rot: [0, 0.25, 0], actions: kneel(0.9), gaze: look([[0.1, 0.4, -2.6], 0], ['mira', be], [[0.1, 0.5, -3.0], tr]), mood: mood(['curious', 0.2, 2.5], ['wonder', be + 0.8, 3]), touch: shrug(be - 0.2, be + 1.2), sing5: false }),
    mira: mira(BM, { rot: [0, -0.4, 0], actions: [...kneel(), A('point', tr - 0.3, { hand: HF(BM, -0.4, [0.1, 0.5, -3.0]), points: 1, seconds: 1.8 })], gaze: look(['leo', 0], [[0.1, 0.5, -3.0], tr - 0.6], ['front', tr + 0.5]), mood: mood(['joy', 0.4, 4]) }),
  }, cam([K(0, [...waist('mira'), ...waist('leo'), [0.1, 0.2, -2.4]], { yaw: 0.05, elev: 0.1, fov: 38 }), K(s1 - s0, [...waist('mira'), ...waist('leo'), [0.1, 0.2, -2.4]], { yaw: 0.0, elev: 0.1, fov: 38, zoom: 0.96 })])); }
{ const s0 = 77.94, s1 = 79.9;
  shot('Peek around the back (tiptoe)', s0, s1, [redRest(), blueRest(), basket()], {
    kit: kit([BASK[0], BASK[1], BASK[2]], { rot: [0, 0.2, 0], kitten5: S_KIT([], { idleEar: false }) }),
    leo: leo([BL[0], 0.025, BL[2]], { rot: [0, -2.3, 0], motion: { type: 'path', to: [-1.18, 0.025, -1.98], start: 0.0, end: s1 - s0 - 0.6 }, gaze: look([[BASK[0], 0.3, BASK[2]], 0]), mood: mood(['curious', 0, 3]), sing5: false }),
    mira: mira([BM[0], 0.025, BM[2]], { rot: [0, -1.85, 0], motion: { type: 'path', to: [-1.95, 0.025, -1.55], start: 0.15, end: s1 - s0 }, gaze: look(['front', 0]), mood: mood(['curious', 0, 3]) }),
  }, cam([K(0, [...full('leo'), ...full('mira')], { yaw: 0.35, elev: 0.1, fov: 44 }), K(s1 - s0, [...full('leo'), ...full('mira')], { yaw: 0.3, elev: 0.1, fov: 44, zoom: 0.97 })], { float: 0.25, dof: 0.9 })); }
{ const s0 = 79.9, s1 = 80.96; // the basket is now out beside the tree on the left (it moved across the cut)
  shot('The kitten lifts its head (from the basket)', s0, s1, [basket(BASK2)], {
    kit: kit([BASK2[0], BASK2[1], BASK2[2]], { rot: [0, 0.2, 0], kitten5: S_KIT([{ t: 0.1, ev: 'lift', d: 0.9 }], { looks: [{ t: 0, d: 0, to: 'leo' }] }) }),
    leo: leo([-1.18, 0, -1.98], { rot: [0, 0.35, 0], actions: kneel(0.9), gaze: look([[BASK2[0], 0.25, BASK2[2]], 0]), mood: mood(['wonder', 0, 3]), sing5: false }),
    mira: mira([-1.95, 0, -1.55], { rot: [0, 0.65, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['wonder', 0.3, 3]) }),
  }, cam([K(0, [{ a: 'leo', h: 0.5 }, { a: 'leo', h: 1.1 }, { a: 'kit', h: 0.3 }, ...face('mira')], { yaw: 0.0, elev: 0.05, fov: 34, min: 1.1 }), K(s1 - s0, [{ a: 'leo', h: 0.5 }, { a: 'leo', h: 1.1 }, { a: 'kit', h: 0.3 }, ...face('mira')], { yaw: 0.0, elev: 0.05, fov: 34, min: 1.1 })], { dof: 1.4, float: 0.2 })); }
const LEO3 = [-1.18, 0, -1.98], MIRA3 = [-1.95, 0, -1.55]; const kit3 = (events, extra = {}) => kit([BASK2[0], BASK2[1], BASK2[2]], { rot: [0, 0.2, 0], kitten5: S_KIT(events, { looks: [{ t: 0, d: 0, to: 'leo' }], ...extra }) });
{ const s0 = 80.96, s1 = 83.0; const wh = rel(wt(18, 2), s0);
  shot('See those whiskers?', s0, s1, [basket(BASK2)], {
    kit: kit3([{ t: wh - 0.1, ev: 'ear', d: 1.0 }, { t: 0, ev: 'lift', d: 2.0 }]),
    leo: leo(LEO3, { rot: [0, 0.35, 0], actions: kneel(0.9), gaze: look(['kit', 0]), mood: mood(['joy', 0.3, 3]), touch: whiskers(wh - 0.2, wh + 1.5), sing5: false }),
    mira: mira(MIRA3, { rot: [0, 0.65, 0], actions: kneel(), gaze: look(['leo', 0], ['front', 0.5]), mood: mood(['joy', 0.3, 3]) }),
  }, cam([K(0, [...face('leo'), ...face('mira'), { a: 'kit', h: 0.4 }], { yaw: 0.0, elev: 0.04, fov: 30 }), K(s1 - s0, [...face('leo'), ...face('mira'), { a: 'kit', h: 0.4 }], { yaw: 0.05, elev: 0.04, fov: 30, zoom: 0.97 })], { dof: 1.5, float: 0.25 })); }
{ const s0 = 83.0, s1 = 85.08; const pr = rel(wt(18, 5), s0);
  shot('Hear that purr?', s0, s1, [basket(BASK2), stars([BASK2[0], 0.5, BASK2[2] + 0.05], [pr, pr + 0.6], { radius: 0.3, size: 0.04, color: '#ffc0d0' })], {
    kit: kit3([{ t: 0, ev: 'purr', d: 2.0 }]),
    leo: leo(LEO3, { rot: [0, 0.35, 0], actions: kneel(0.9), gaze: look(['kit', 0]), mood: mood(['joy', 0, 3]), touch: [cupEar('left', 0.3, 1.9)], sing5: false }),
    mira: mira(MIRA3, { rot: [0, 0.65, 0], actions: kneel(), gaze: look(['leo', 0], ['front', 1.0]), mood: mood(['joy', 0, 3]), touch: [heart('right', 0.4, 1.9)] }),
  }, cam([K(0, [...face('leo'), ...face('mira'), { a: 'kit', h: 0.4 }], { yaw: -0.25, elev: 0.05, fov: 30 }), K(s1 - s0, [...face('leo'), ...face('mira'), { a: 'kit', h: 0.4 }], { yaw: -0.2, elev: 0.05, fov: 30, zoom: 0.97 })], { dof: 1.5, float: 0.25 })); }
{ const s0 = 85.08, s1 = 88.26; const sk = rel(wt(19, 0), s0);
  shot('Stroke the kitten’s silky fur', s0, s1, [basket(BASK2)], {
    kit: kit3([{ t: 0, ev: 'purr', d: 3.2 }], { contact: [{ from: sk, to: s1 - s0 - 0.1, who: 'leo', hand: 'left' }] }),
    leo: leo(LEO3, { rot: [0, 0.4, 0], actions: kneel(0.9), gaze: look(['kit', 0], ['front', rel(wt(19, 3), s0) + 0.3]), mood: mood(['calm', 0.3, 1.2], ['joy', rel(wt(19, 3), s0), 1.6]), touch: [{ from: sk - 0.1, hand: 'left', p: [BASK2[0] - 0.06, 0.28, BASK2[2] + 0.02], wob: { axis: [0.0, 0.0, 0.05], hz: 0.6 }, short: 0.05 }], sing5: false }),
    mira: mira(MIRA3, { rot: [0, 0.65, 0], actions: kneel(), gaze: look(['kit', 0], ['leo', sk + 1]), mood: mood(['joy', 0, 3]) }),
  }, cam([K(0, [{ a: 'kit', h: 0.2 }, ...face('leo'), ...face('mira')], { yaw: 0.34, elev: 0.1, fov: 30 }), K(s1 - s0, [{ a: 'kit', h: 0.2 }, ...face('leo'), ...face('mira')], { yaw: 0.38, elev: 0.1, fov: 30, zoom: 0.97 })], { dof: 1.4, float: 0.3 })); }

// ======================= LAST REFRAIN · ROCK AND SLEEP (night) =======================
const LL = [-1.18, 0, -1.98], ML = [-1.95, 0, -1.55]; // the lullaby stays where the kitten was found (same spots as the stroking shot)
const kitSleep = (sleepAt, curl = true) => S_KIT([{ t: 0, ev: 'purr', d: 60 }], { modes: [{ t: 0, d: 0, m: curl ? 'curl' : 'sit' }], looks: [{ t: 0, d: 0, to: 'leo' }], ...(sleepAt != null ? { sleep: sleepAt } : {}) });
{ const s0 = 88.26, s1 = 92.14; const i = 20;
  shot('Rock to the left, rock to the right (to copy)', s0, s1, [basket(BK)], {
    kit: kit([BK[0], BK[1], BK[2]], { rot: [0, 0.05, 0], kitten5: S_KIT([{ t: 0, ev: 'purr', d: 6 }], { modes: [{ t: 0, d: 0, m: 'sit' }], looks: [{ t: 0, d: 0, to: [0.1, 0.4, 5] }] }) }),
    leo: leo(LL, { rot: [0, 0.4, 0], actions: kneel(0.9), lean: LEAN(i, s0, 0.85), gaze: look(['front', 0], ['kit', rel(wt(i, 4), s0) + 0.6]), mood: mood(['delight', rel(wt(i, 3), s0), 2.5]) }),
    mira: mira(ML, { rot: [0, 0.45, 0], actions: kneel(), lean: LEAN(i, s0, 0.85), gaze: look(['kit', 0], ['front', rel(wt(i, 3), s0)], ['leo', rel(wt(i, 4), s0) + 0.6]), mood: mood(['calm', rel(wt(i, 4), s0), 2]) }),
  }, cam([K(0, [...full('leo'), ...full('mira'), [BK[0], 0, BK[2] + 0.3]], { yaw: 0.0, elev: 0.1, fov: 40 }), K(s1 - s0, [...full('leo'), ...full('mira'), [BK[0], 0, BK[2] + 0.3]], { yaw: 0.0, elev: 0.1, fov: 40 })], { float: 0.15, dof: 0.8 })); }
{ const s0 = 92.14, s1 = 95.62; const sl = rel(wt(21, 0), s0), nt = rel(wt(21, 3), s0);
  shot('Sleepy kitten (the kitten curls up)', s0, s1, [basket(BK), stars([BK[0], 0.7, BK[2]], [nt], { radius: 0.4, size: 0.035 })], {
    kit: kit([BK[0], BK[1], BK[2]], { rot: [0, 0.05, 0], eyes_closed: { from: nt }, kitten5: S_KIT([{ t: 0.3, ev: 'yawn', d: 1.3 }, { t: 1.2, ev: 'purr', d: 6 }], { modes: [{ t: 0, d: 0, m: 'sit' }, { t: sl + 0.2, d: 1.4, m: 'curl' }], looks: [{ t: 0, d: 0, to: 'leo' }] }) }),
    leo: leo(LL, { rot: [0, 0.5, 0], actions: kneel(0.9), gaze: look(['kit', 0]), mood: mood(['calm', 0.2, 6]), open5: [[0, 99, 1]], sing5: false, touch: [{ from: 0.7, hand: 'left', p: [BK[0] - 0.06, 0.28, BK[2] + 0.02], wob: { axis: [0, 0.01, 0.05], hz: 0.4 }, short: 0.05 }] }),
    mira: mira(ML, { rot: [0, 0.5, 0], actions: kneel(), gaze: look(['kit', 0], ['front', rel(wt(21, 2), s0)]), mood: mood(['calm', 0.2, 6]) }),
  }, cam([K(0, [{ a: 'kit', h: 0 }, ...face('leo'), ...face('mira')], { yaw: 0.05, elev: 0.1, fov: 32 }), K(s1 - s0, [{ a: 'kit', h: 0 }, ...face('leo'), ...face('mira')], { yaw: 0.05, elev: 0.08, fov: 32, zoom: 0.96 })], { dof: 1.3, float: 0.3 })); }
{ const s0 = 95.62, s1 = 101.9; const i = 22; const rt = rel(wt(i, 7), s0);
  shot('Rock again (Leo’s head on her shoulder)', s0, s1, [basket(BK)], {
    kit: kit([BK[0], BK[1], BK[2]], { rot: [0, 0.05, 0], eyes_closed: { from: 0 }, kitten5: kitSleep(0.1) }),
    leo: leo(LL, { rot: [0, 0.5, 0], actions: kneel(0.9), lean: [...LEAN(i, s0, 0.7), { t: rt + 0.2, a: -1.0, ease: 1.4 }], gaze: look(['front', 0], ['kit', 1.0], ['mira', rt - 0.5, 1.5]), mood: mood(['calm', 0.2, 8]), open5: [[0, 99, 0.6]] }),
    mira: mira(ML, { rot: [0, 0.75, 0], actions: kneel(), lean: LEAN(i, s0, 0.7), gaze: look(['kit', 0], ['front', rel(wt(i, 3), s0)], ['leo', rt - 0.4]), mood: mood(['calm', 0.2, 8]) }),
  }, cam([K(0, [...waist('leo'), ...waist('mira'), { a: 'kit', h: 0 }], { yaw: 0.5, elev: 0.1, fov: 34 }), K(s1 - s0, [...waist('leo'), ...waist('mira'), { a: 'kit', h: 0 }], { yaw: 0.4, elev: 0.1, fov: 34, zoom: 0.97 })], { float: 0.2, dof: 1.0 })); }
{ const s0 = 101.9, s1 = 106.87; const gn = rel(wt(23, 2), s0);
  shot('Sweet goodnight (Mira sings to the camera)', s0, s1, [basket(BK)], {
    kit: kit([BK[0], BK[1], BK[2]], { rot: [0, 0.05, 0], eyes_closed: { from: 0 }, kitten5: kitSleep(0) }),
    leo: leo(LL, { rot: [0, 0.5, 0], actions: kneel(0.9), lean: [{ t: 0, a: -1.0 }], gaze: look(['mira', 0]), mood: mood(['calm', 0, 20]), sing5: false }),
    mira: mira(ML, { rot: [0, 0.4, 0], actions: kneel(), gaze: look(['leo', 0], ['front', 0.8]), mood: mood(['calm', 0, gn], ['joy', gn + 2.2, 2]) }), // 3 Dec: the right-hand touch on Leo made the arm float/wave; arms rest
  }, cam([K(0, [...face('mira'), ...face('leo'), { a: 'kit', h: 0 }], { yaw: 0.15, elev: 0.06, fov: 32 }), K(s1 - s0, [...face('mira'), ...face('leo'), { a: 'kit', h: 0 }], { yaw: 0.1, elev: 0.06, fov: 32, zoom: 0.96 })], { float: 0.2, dof: 1.3 })); }
{ const s0 = 106.87, s1 = END;
  shot('Goodnight, Christmas (rise past the lights to the star)', s0, s1, [basket(BK), openBox(BOXR, RED, 0.3), openBox(BOXB, BLUE, -0.3)], {
    kit: kit([BK[0], BK[1], BK[2]], { rot: [0, 0.05, 0], eyes_closed: { from: 0 }, kitten5: kitSleep(0) }),
    leo: leo(LL, { rot: [0, 0.5, 0], actions: kneel(0.9), lean: [{ t: 0, a: -1.0 }], gaze: look([[0.1, 1.5, -2.8], 0]) /* 3 Dec: Leo looks at the tree */, sing5: false }),
    mira: mira(ML, { rot: [0, 0.4, 0], actions: kneel(), gaze: look(['leo', 0], [[0.1, 1.9, -2.7], 3.0]), mood: mood(['calm', 0, 30]), sing5: false }),
  }, cam([K(0, [...full('leo'), ...full('mira'), [BK[0], 0, BK[2]]], { yaw: 0.0, elev: 0.1, fov: 40 }), K(5, [...full('leo'), ...full('mira'), [-0.3, 1.2, -2.9]], { yaw: 0.0, elev: 0.12, fov: 44, top: 0.12 }), K(s1 - s0, [[0.1, 2.35, -2.7], [-2.15, 1.2, -3.7], [2.0, 0.4, -2.0], [0.0, 0.2, -1.0]], { yaw: 0.1, elev: 0.18, fov: 46, top: 0.2, bottom: 0.12 })], { float: 0.25, dof: 0.6 }), { dim: [1.2, 3.0] }); }

// the singer map: Leo is a listener (mouth closed) on every verse line unless Mira is also in the picture
for (const s of shots) {
  const leoA = s.actors.find((a) => a.toon === 'leo9'); const hasMira = s.actors.some((a) => a.toon === 'mira9'); if (!leoA) continue;
  const lines = L.filter((l) => l.end > s.start_override && l.start < s.end_override).map((l) => l.i);
  if (!hasMira && lines.some((i) => !LEO_SINGS.includes(i))) leoA.sing5 = false;
  if (lines.length && lines.every((i) => !LEO_SINGS.includes(i)) && leoA.sing5 == null) leoA.sing5 = false; // listens on verse lines
}
// 3 Dec 2026 (user feedback): a little more air around the people in the close-up shots (more top/bottom/side margin = the camera stands further back)
const LOOSEN = { 1: 0.2, 2: 0.2, 3: 0.17, 4: 0.17, 5: 0.17, 6: 0.17, 7: 0.17, 8: 0.17, 9: 0.08, 14: 0.08, 15: 0.08, 25: 0.15, 26: 0.08, 28: 0.04, 30: 0.14, 31: 0.14, 32: 0.14, 33: 0.14 };
const ZOOM = { 1: 1.3, 2: 1.3 }; shots.forEach((s, i) => { const z = ZOOM[i + 1]; if (z) for (const k of s.camera.keys) k.zoom = r2((k.zoom ?? 1) * z); });
shots.forEach((s, i) => { const d = LOOSEN[i + 1]; if (!d) return; for (const k of s.camera.keys) { k.top = r2((k.top ?? 0.07) + d); k.bottom = r2((k.bottom ?? 0.2) + d * 1.3); k.side = r2((k.side ?? 0.05) + d * 1.2); } });
for (const s of shots) for (const a of s.actors) if (a.kitten5) a.kitten5.t0 = s.start_override;
shots.forEach((s, i) => { if (i >= 24) for (const e of s.setting.equipment) if (e.type === 'gift5' && e.color === '#2E5FA8') e.pos = [0.45, 0.03, -2.0]; });
for (const s of shots) {
  const D = s.end_override - s.start_override; const sung = L.reduce((n, l) => n + Math.max(0, Math.min(l.end, s.end_override) - Math.max(l.start, s.start_override)), 0);
  const m = s.actors.find((a) => a.toon === 'mira9'); if (!m || m.sing5 === false || m.motion || sung < D * 0.4) continue;
  m.rot = [0, r2((m.rot?.[1] ?? 0) * 0.45), 0];
  const first = m.gaze?.[0]?.to ?? 'front'; const first_t = Math.max(0, L.find((l) => l.end > s.start_override + 0.2).start - s.start_override);
  m.gaze = first === 'front' ? [{ t: 0, to: 'front', ease: 0.75 }] : [{ t: 0, to: first, ease: 0.75 }, { t: r2(first_t + 0.35), to: 'front', ease: 1.15 }];
}
shots.forEach((s, i) => { const n = shots[i + 1]; if (n && Math.abs(n.start_override - s.end_override) > 0.011) throw new Error(`gap or overlap after "${s.title}": ${s.end_override} -> ${n.start_override}`); });
for (const s of shots) for (const a of s.actors) for (const k of a.gaze || []) if (typeof k.to === 'string' && k.to !== 'front') throw new Error(`gaze target "${k.to}" in ${s.title}`);
{ const m = shots[18].actors.find((a) => a.toon === 'mira9'); m.gaze = [{ t: 0, to: 'front', ease: 0.75 }]; }
for (const k of shots[0].camera.keys) { k.top = 0.1; k.bottom = 0.1; k.zoom = 1; k.look = { a: 0, h: 0.68 }; k.zoom = 1.12; }
if (shots.length !== 37) throw new Error(`expected 37 shots, got ${shots.length}`);
if (process.argv[2] === '--dry') console.log(shots.map((s, i) => `${i + 1} ${s.start_override}-${s.end_override} ${s.title}`).join('\n'));
else {
  const { run } = await import('../../../server/src/db.js');
  run('UPDATE asset_cards SET usages=? WHERE id=?', JSON.stringify(L.map((l) => l.i)), ID.mira);
  run('UPDATE asset_cards SET usages=? WHERE id=?', JSON.stringify(LEO_SINGS), ID.leo);
  await call('PUT', `/api/episodes/${EP}/look`, { sky: 'storybook', clouds: 'few', hills: 'rolling', trees: 'few', dressing: 'none', river: 'none', houses: 'few', wind: 'calm', birds: 'none', detail: 'focus', title_text: '', end_text: '', title_card: false, end_card: false, watermark: false, karaoke: true, fade_in_out: false });
  const scene = await call('GET', `/api/episodes/${EP}/scene`);
  for (const s of scene.shots || []) await call('DELETE', `/api/scene-shots/${s.id}`);
  for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
  console.log(`${shots.length} shots written; singer map set on cards ${ID.mira} and ${ID.leo}`);
}
