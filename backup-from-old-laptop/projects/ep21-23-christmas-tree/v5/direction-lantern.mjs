// "The Lantern Tree" (episode 39, V5 as a new work): 43 shots in a moonlit glasshouse with one giant fir whose lowest boughs make a den.
// Plan: v5/DIRECTION-PLAN.md. Engine: Den.js (denhouse, denfir, denquilt, denlights, dennest, dengift, denbell, dentrain), toons mira_den / leo_den,
// Tree5Pet.js (kitten5), word-timed mouths. usage: node direction-lantern.mjs [--dry]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.join(DIR, '..'); const SERVER = 'http://localhost:5175'; const EP = 39;
const call = async (m, u, b) => { const r = await fetch(SERVER + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const T = JSON.parse(fs.readFileSync(path.join(ROOT, 'music/timing.json'), 'utf8'));
const L = T.lines, END = 117.56; const wt = (i, n) => L[i].words[n]?.start ?? L[i].start; const r2 = (x) => +x.toFixed(2);
const ID = { mira: 175, leo: 176, kit: 177 }; const LEO_SINGS = [4, 5, 6, 7, 12, 13, 14, 15, 20, 21, 22];
const A = (move, at, extra = {}) => ({ move, at: r2(Math.max(0, at)), ...extra });
const hold = (move, extra = {}) => ({ move, at: 0, seconds: 30, hold: true, ...extra });
const look = (...k) => k.map(([to, t = 0, ease]) => ({ t: r2(Math.max(0, t)), to, ease: ease ?? 1.0 })).sort((p, q) => p.t - q.t);
const person = (card_id, scale, extra) => (pos, more = {}) => ({ ...extra, card_id, pos, scale, mouth_style: 'lips', listen: 0, warm: true, ...more });
const mira = person(ID.mira, 1.035, { toon: 'mira_den' }), leo = person(ID.leo, 0.653, { toon: 'leo_den' });
const kit = (pos, more = {}) => ({ card_id: ID.kit, pos, scale: 0.34, ...more });
const rel = (t, s0) => r2(t - s0); const mood = (...k) => k.map(([m, t = 0, dur = 60]) => ({ m, t: r2(Math.max(0, t)), dur }));
const kneel = (offset = 1.2) => [A('kneel', 0, { down: 0.6, seconds: 60, hold: true, offset })];
const LEAN = (i, s0, amp = 1) => [{ t: rel(wt(i, 0), s0), a: -amp, ease: 1.1 }, { t: rel(wt(i, 4), s0), a: amp, ease: 1.2 }];
const stars = (at, times, o = {}) => ({ type: 'sparkles', at, times: times.map(r2), radius: 0.4, size: 0.06, ...o });
const NEST = [0, 0, -0.5]; const BOXC = [-0.8, 0, 0.75], BOXL = [0.85, 0, 0.7];
const cobalt = (m) => ({ type: 'dengift', size: [0.3, 0.23, 0.25], color: '#2C3F8F', ribbon: '#E2B04A', ...m });
const longbox = (m) => ({ type: 'dengift', size: [0.62, 0.3, 0.3], color: '#E0642E', ribbon: '#F6EBD8', ...m });
const BELL = (m) => ({ type: 'denbell', size: 1.25, pos: [0, 0.4, 0], ...m });
const carried = (who, o = {}) => [{ who, from: -1, to: 60, y: 0.36, f: 0.31, blend: 0.5, ...o }];
const bellIn = (who, o = {}) => [{ who, from: -1, to: 60, hands: 'right', x: -0.36, y: 0.64, f: 0.2, blend: 0.4, ...o }];
const T_ = (hand, from, to, pz, o = {}) => ({ from: r2(from), to: r2(to), hand, pz, ...o });
const shh = (from, to, hand = 'right') => T_(hand, from, to, ['r', 0.2, -0.45, 1.15], { short: 0.15 });
const cupEar = (hand, from, to) => T_(hand, from, to, ['r', 1.25, 0, 0], { short: 0.45 });
const heart = (hand, from, to) => T_(hand, from, to, ['m', 0.05, -0.3, 0.12], { short: 0.2 });
const shrug = (from, to) => [T_('left', from, to, ['m', 0.38, -0.35, 0.1], { short: 0.1 }), T_('right', from, to, ['m', 0.38, -0.35, 0.1], { short: 0.1 })];
const chug = (from, to) => [T_('left', from, to, ['m', 0.16, -0.34, 0.17], { short: 0.1, wob: { axis: [0, 0.06, 0.05], hz: 2 } }), T_('right', from, to, ['m', 0.16, -0.34, 0.17], { short: 0.1, wob: { axis: [0, -0.06, -0.05], hz: 2 } })];
const whiskers = (from, to) => [T_('left', from, to, ['r', 1.0, -0.2, 0.7], { short: 0.2, wob: { axis: [0.02, 0.006, 0], hz: 1.2 } }), T_('right', from, to, ['r', 1.0, -0.2, 0.7], { short: 0.2, wob: { axis: [-0.02, 0.006, 0], hz: 1.2 } })];
const sleepSign = (from, to) => [T_('right', from, to, ['r', 0.9, -0.5, 0.5], { short: 0.2 })];
const upPoint = (hand, from, to) => T_(hand, from, to, ['m', 0.12, 0.35, 0.2], { short: 0.2 });
// cameras by position: from, to, fov (yaw, elevation and distance are derived)
const CAM = (from, to, fov = 38, o = {}) => { if (!o.keep && to[2] > 0.3 && Math.hypot(from[0], from[2]) < 4.5) { from = [from[0] + 0.5, from[1], from[2]]; to = [to[0] + 0.5, to[1], to[2]]; } const r0 = Math.hypot(from[0], from[2]); if (!o.keep && from[1] < 1.2 && r0 > 3.3 && r0 < 4.5) { const k = 3.3 / r0; const dOld = Math.hypot(from[0] - to[0], from[2] - to[2]); from = [from[0] * k, from[1], from[2] * k]; const dNew = Math.hypot(from[0] - to[0], from[2] - to[2]); fov = Math.min(58, fov * Math.max(1, dOld / Math.max(0.6, dNew)) ** 0.9); } const d = Math.hypot(from[0] - to[0], from[1] - to[1], from[2] - to[2]); const h = Math.hypot(from[0] - to[0], from[2] - to[2]); return { fit: [to], look: to, yaw: Math.atan2(from[0] - to[0], from[2] - to[2]), elev: Math.atan2(from[1] - to[1], h), min: d, zoom: 1, fov, top: 0.1, bottom: 0.1, side: 0.05, ...o }; };
const K = (t, c) => ({ t: r2(t), ...c });
const cam = (keys, o = {}) => ({ preset: 'group', keys, float: 0.25, dof: 1.0, transition: 'cut', ...o });
const still = (c, o) => cam([K(0, c), K(5, c)], o);

const grade = { exposure: 1.1, sat: 1.06, contrast: 1.07, temp: -0.04, shadows: '#10173F', highlights: '#fff0d8', vignette: 0.28, bloom: 0.45, threshold: 0.84 };
const ACTS = {
  BLUE: { cine: { hemi: { sky: '#9DB4F0', ground: '#6B4A3A', i: 1.15 }, sun: { color: '#CFDDFF', i: 2.2, pos: [4, 8, -6] }, rim: { color: '#7FA6FF', i: 1.9 } }, grade: { temp: -0.1, exposure: 1.1 } },
  HONEY: { cine: { hemi: { sky: '#fff0d8', ground: '#d09a66', i: 1.25 }, sun: { color: '#FFD9A0', i: 2.8, pos: [-3, 3, 5] }, rim: { color: '#FFAB6A', i: 1.5 } }, grade: { exposure: 1.14, temp: 0.06, sat: 1.12 } },
  AMBER: { cine: { hemi: { sky: '#e6dcff', ground: '#c07a52', i: 1.15 }, sun: { color: '#FFC98E', i: 2.6, pos: [3, 3, 5] }, rim: { color: '#ff9a50', i: 1.7 } }, grade: { temp: 0.03 } },
  ROSE: { cine: { hemi: { sky: '#f0dcff', ground: '#c08070', i: 1.1 }, sun: { color: '#FFD2C0', i: 2.5, pos: [-2, 3, 5] }, rim: { color: '#FF9E7A', i: 1.8 } }, grade: { temp: 0.0 } },
  STAR: { cine: { hemi: { sky: '#a9b8ff', ground: '#5a4a6a', i: 0.7 }, sun: { color: '#c8c0e8', i: 1.3, pos: [1, 3, 5] }, rim: { color: '#86a4ff', i: 1.9 } }, grade: { temp: -0.16, exposure: 0.95, sat: 0.92, vignette: 0.42 } },
};
const actOf = (t) => (t < 6.9 ? 'BLUE' : t < 37.05 ? 'HONEY' : t < 40.32 ? 'BLUE' : t < 70.11 ? 'AMBER' : t < 73.92 ? 'BLUE' : t < 88.26 ? 'ROSE' : t < 106.87 ? 'STAR' : 'BLUE');
const lit = (name, exterior, g = {}) => { const a = ACTS[name]; return { preset: 'night', grade: { ...grade, ...a.grade, ...g }, cine: { hemi: { sky: '#dfe4ff', ground: '#c08a66', i: 1.2 }, sun: { color: '#ffdcb4', i: 2.7, pos: [1.2, 2.4, 4.6] }, rim: { color: '#ffab6a', i: 1.25 }, env: 0.34, ...a.cine } }; };

const FRAME = fs.existsSync(path.join(DIR, 'frame-factors.json')) ? JSON.parse(fs.readFileSync(path.join(DIR, 'frame-factors.json'), 'utf8')) : {};
const shots = [];
const SZ = { leo_den: { r: 0.14, sz: 0.62, H: 0.98, cs: 0.48, ck: 0.41 }, mira_den: { r: 0.095, sz: 1.0, H: 1.55, cs: 0.84, ck: 0.44 } };
/** shot(title, t0, t1, equipment, cast, camera, o): house, tree, quilt, lights and nest are added. o: exterior, moon, fir (denfir params), glow, key, nooks. */
const shot = (title, t0, t1, equipment, cast, camera, o = {}) => {
  const names = Object.keys(cast); const idx = (v) => (typeof v === 'string' && names.includes(v) ? names.indexOf(v) : v);
  const walk = (x) => { if (Array.isArray(x)) return x.map(walk); if (!x || typeof x !== 'object') return x; return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ['a', 'who', 'to'].includes(k) ? (Array.isArray(v) ? walk(v) : idx(v)) : walk(v)])); };
  const cast_ = Object.values(cast); const cOf = (a) => { const z = SZ[a.toon]; if (!z) return null; return (a.actions || []).some((q) => q.move === 'kneel' || q.move === 'sitRelax') || a.ride ? z.ck : z.cs; };
  for (const a of cast_) { const z = SZ[a.toon]; if (!z) continue; if ((a.actions || []).some((q) => q.move === 'kneel')) a.actions = a.actions.map((q) => (q.move === 'kneel' || q.hold ? q : { base: 'kneel', ...q })); const c = cOf(a); for (const t of a.touch || []) if (t.pz) { const [u, o2, dy, f] = t.pz; const k = u === 'r' ? z.r : z.sz; t.self = [r2(o2 * k / z.H), r2(c + dy * k / z.H), r2(f * k / z.H)]; delete t.pz; } }
  const fitK = (ref) => { if (ref && typeof ref === 'object' && !Array.isArray(ref) && 'a' in ref) { const a = cast_[names.indexOf(ref.a)] ?? cast_[ref.a]; const c = a && cOf(a); if (c) ref.h = r2(ref.h * c / 0.82); } return ref; };
  for (const k of camera.keys) k.fit = k.fit.map((r) => (Array.isArray(r) ? r : fitK({ ...r, ...(r.d ? { d: [...r.d] } : {}) })));
  const lv = t0 < 25.6 ? [0.22, 0.22, 0.22, 0.22] : t0 < 35.5 ? [1, 1, 1, 0.3] : t0 < 88.2 ? [0.9, 0.9, 0.9, 0.9] : [0.25, 0.25, 0.25, 0.25];
  const glowAt = t0 < 6.9 ? 0.6 : t0 < 37 ? 1.0 : t0 < 40.3 ? 1.2 : t0 < 70.1 ? 1.2 : t0 < 73.9 ? 1.6 : t0 < 88.2 ? 1.0 : 0.5;
  const act4 = t0 >= 88.2 && t0 < 106.9; const fir = { type: 'denfir', pos: [0, 0, 0], lv, starAt: r2(35.74 - t0), lantern: o.exterior ? 1 : 0, ...(o.exterior ? { lv: [1, 1, 1, 1] } : {}), ...(o.fir || {}) };
  const base = [{ type: 'denhouse', moon: o.moon || [8, 9, -18] }, fir, { type: 'denquilt' }, { type: 'denlights', glow: o.glow ?? glowAt, nooks: o.nooks ?? (act4 ? 0.45 : 1), key: o.key ?? (o.exterior ? 0 : act4 ? 0.5 : 1), ...(o.lights || {}) }, { type: 'dennest', pos: NEST }];
  { const f = FRAME[String(shots.length + 1)]; if (f && f > 1.0) for (const k of camera.keys) { const back = Math.min(f, 1.3); k.min = r2((k.min || 1.2) * back); const rest = f / back; if (rest > 1.001) k.fov = Math.min(56, r2(2 * Math.atan(Math.tan(((k.fov || 38) * Math.PI) / 360) * rest) * 180 / Math.PI)); } }
  const line = Math.max(0, L.findLastIndex((l) => l.start <= t0 + 0.05));
  shots.push({ title, line_from: line, line_to: line, start_override: r2(t0), end_override: r2(t1), setting: { scale: 1, equipment: walk([...base, ...equipment]) }, actors: walk(cast_), camera: walk(camera), lighting: lit(o.act || actOf(t0), o.exterior, o.grade) });
};
const EQ0 = 5; // index of the first extra item
const L0 = [-0.55, 0, 1.0], M0 = [0.55, 0, 1.0]; const FRONT = (to = [0, 0.55, 0.95], from = [-0.9, 0.55, 2.4]) => CAM(from, to, 38);
const S_KIT = (events, extra = {}) => ({ modes: [{ t: 0, d: 0, m: 'sit' }], looks: [{ t: 0, d: 0, to: [0, 0.4, 2] }], events, ...extra });
const nestKit = (k5, more = {}) => kit([NEST[0], 0.04, NEST[2]], { rot: [0, Math.PI, 0], kitten5: k5, ...more });
const twoFace = (s0) => ({ mira: null });

// ---------------- PROLOGUE (blue) ----------------
shot('Leo at the skirt edge (lantern tree, outside)', 0, 3.1, [], {
  leo: leo([0.0, 0, 3.2], { rot: [0, 0.0, 0], gaze: look([[0, 0.6, 2.4], 0]), mood: mood(['wonder', 0, 6]), sing5: false }),
}, cam([K(0, CAM([-0.6, 0.4, 5.6], [0, 0.8, 2.6], 40)), K(3.1, CAM([-0.45, 0.4, 5.35], [0, 0.8, 2.6], 40))], { float: 0.1, dof: 0.8 }), { exterior: true, glow: 0.6 });
{ const s0 = 3.1, s1 = 6.9;
  shot('Mira lifts the curtain bough', s0, s1, [], {
    leo: leo([0.3, 0, 3.5], { rot: [0, 3.14, 0], gaze: look(['front', 0], [[0, 0.5, 1.0], 1.6]), mood: mood(['wonder', 1.8, 5]), sing5: false }),
    mira: mira([-0.3, 0, 3.1], { rot: [0, 3.14, 0], actions: kneel(), gaze: look([[0, 0.7, 2.6], 0], ['leo', 1.8]), mood: mood(['joy', 1.0, 5]), touch: [{ from: 0.5, to: 2.0, hand: 'right', p: [0.0, 0.8, 2.75], short: 0.3 }], sing5: false }),
  }, cam([K(0, CAM([0, 0.55, 1.5], [0, 0.75, 3.0], 42, { keep: true })), K(s1 - s0, CAM([0, 0.55, 1.5], [0, 0.75, 3.0], 42, { keep: true }))], { dof: 1.0 }), { fir: { curtain: { from: 0.9, to: 1.7, deg: 28 } }, glow: 1.0, key: 1, exterior: false, act: 'HONEY', grade: { temp: -0.02, sat: 0.95 } }); }

// ---------------- ACT 1 (honey) ----------------
const wsum = (i, n) => wt(i, n);
{ const s0 = 6.9, s1 = 9.34; const be = rel(wt(0, 1), s0);
  shot('What’s beneath the Christmas tree?', s0, s1, [cobalt({ pos: BOXC, rot_y: 0.4 })], {
    leo: leo(L0, { rot: [0, 0.3, 0], gaze: look(['mira', 0], [[0, 0.6, 0], be]), mood: mood(['wonder', 0.2, 4]), sing5: false }),
    mira: mira(M0, { rot: [0, -0.3, 0], actions: [...kneel(), A('present', be, { hand: 'left', seconds: 2.0 })], gaze: look(['leo', 0], ['front', 1.2]), mood: mood(['joy', 0.3, 4]) }),
  }, still(CAM([-1.9, 0.55, 1.6], [0, 0.55, 1.0], 38))); }
{ const s0 = 9.34, s1 = 11.38; const tr = rel(wt(0, 4), s0);
  shot('Both point up (the ceiling of lights)', s0, s1, [cobalt({ pos: BOXC, rot_y: 0.4 })], {
    leo: leo(L0, { rot: [0, 0.2, 0], actions: [A('lookUp', tr - 0.1, { hand: 'right', seconds: 1.8 })], gaze: look([[0, 1.9, 0.6], tr - 0.4]), mood: mood(['wonder', 0, 3]), sing5: false }),
    mira: mira(M0, { rot: [0, -0.2, 0], actions: [...kneel(), A('lookUp', tr + 0.15, { hand: 'left', seconds: 1.8 })], gaze: look([[0, 1.9, 0.6], tr - 0.2]), mood: mood(['joy', 0, 3]) }),
  }, cam([K(0, CAM([0, 0.6, 3.0], [0, 1.0, 0.8], 46)), K(2.04, CAM([0, 0.6, 3.0], [0, 1.1, 0.8], 46))], { float: 0.1, dof: 0.8 })); }
{ const s0 = 11.38, s1 = 14.9; const sh = rel(wt(1, 0), s0), g = rel(wt(1, 4), s0), me = rel(wt(1, 6), s0);
  shot('Shake the box and guess with me', s0, s1, [cobalt({ pos: [-0.3, 0.3, 0.8], shake: [[sh - 0.12, sh + 0.9], [g - 0.12, g + 1.0]], carry: carried('leo') })], {
    leo: leo([-0.3, 0, 1.2], { rot: [0, 0.12, 0], gaze: look([[-0.3, 0.4, 0.8], 0], ['front', g], ['mira', me]), mood: mood(['curious', 0.1, 1.6], ['delight', g, 1.4]), sing5: false }),
    mira: mira([0.55, 0, 1.2], { rot: [0, -0.4, 0], actions: kneel(), gaze: look(['leo', 0], ['front', me]), mood: mood(['delight', g, 1.4]), touch: [heart('right', me - 0.2, me + 1.0)] }),
  }, still(CAM([-0.5, 0.5, 2.9], [0.1, 0.5, 1.1], 38))); }
{ const s0 = 14.9, s1 = 16.55; const hr = rel(wt(2, 0), s0), jg = rel(wt(2, 2), s0);
  shot('Hear that jingle? (Mira listens)', s0, s1, [cobalt({ pos: [-0.2, 0.3, 0.8], shake: [[jg - 0.12, jg + 0.7]], carry: carried('leo', { y: 0.4, x: 0.17 }) })], {
    leo: leo([-0.3, 0, 1.2], { rot: [0, 0.3, 0], gaze: look([[-0.1, 0.45, 0.8], 0]), mood: mood(['wonder', jg, 2]), sing5: false }),
    mira: mira([0.5, 0, 1.2], { rot: [0, -0.3, 0], actions: kneel(), gaze: look(['front', 0], ['leo', 0.9]), mood: mood(['curious', 0, 3]), touch: [cupEar('right', hr - 0.05, hr + 1.4)] }),
  }, still(CAM([0.2, 0.55, 2.7], [0.1, 0.5, 1.1], 34))); }
{ const s0 = 16.55, s1 = 17.94; const sg = rel(wt(2, 5), s0);
  shot('Can you tell? (Leo shrugs)', s0, s1, [cobalt({ pos: [-0.2, 0, 0.8] })], {
    leo: leo([-0.3, 0, 1.2], { rot: [0, 0.15, 0], gaze: look(['front', 0]), mood: mood(['curious', 0, 1.0], ['wonder', sg - 0.4, 2]), touch: shrug(sg - 0.3, sg + 1.0), sing5: false }),
    mira: mira([0.6, 0, 1.4], { rot: [0, -0.4, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['curious', 0, 3]) }),
  }, still(CAM([-0.2, 0.5, 2.7], [0.1, 0.5, 1.2], 32), { dof: 1.4 })); }
{ const s0 = 17.94, s1 = 20.2; const lid = rel(wt(3, 2), s0); const B = [-0.2, 0, 0.9];
  shot('Lift the lid', s0, s1, [cobalt({ pos: B, rot_y: 0.1, open: { at: lid, dur: 0.6 } }), { type: 'spotlight', from: [B[0] * 0.4, 3.0, B[2] + 1.6], to: [B[0], 0.3, B[2]], radius: 0.5, color: '#ffe2a8', intensity: 6, cone: 0.08, on: [[lid - 0.2, 99]] }], {
    leo: leo([-0.6, 0, 1.25], { rot: [0, 0.55, 0], actions: kneel(0.9), gaze: look([[B[0], 0.22, B[2]], 0]), mood: mood(['wonder', 0.4, 3]), touch: [{ from: lid - 0.6, to: lid + 0.7, hand: 'left', p: [B[0] - 0.19, 0.2, B[2] + 0.02], short: 0.4 }, { from: lid - 0.6, to: lid + 0.7, hand: 'right', p: [B[0] + 0.19, 0.2, B[2] + 0.02], short: 0.4 }], sing5: false }),
    mira: mira([0.5, 0, 1.25], { rot: [0, -0.5, 0], actions: kneel(), gaze: look(['leo', 0], [[B[0], 0.25, B[2]], lid - 0.3]), mood: mood(['wonder', 0.5, 3]) }),
  }, still(CAM([-0.3, 0.3, 2.7], [-0.1, 0.45, 1.0], 32))); }
{ const s0 = 20.2, s1 = 21.76; const B = [-0.2, 0, 0.9]; const sl = rel(wt(3, 4), s0), bl = rel(wt(3, 5), s0);
  shot('A silver bell! (Mira claps) [peak 1]', s0, s1, [{ ...cobalt({ pos: B, rot_y: 0.1, open: { at: -3, dur: 0.5 } }) }, BELL({ size: 1.55, ring: [[bl, bl + 0.9]], glint: [bl], move: [{ t: 0, p: [B[0], 0.08, B[2]], s: 0.7 }, { t: sl + 0.2, p: [B[0], 0.44, B[2] + 0.03] }] }), stars([B[0], 0.56, B[2] + 0.05], [sl, bl])], {
    leo: leo([-0.6, 0, 1.25], { rot: [0, 0.45, 0], actions: [...kneel(0.9), A('yay', bl, { seconds: 1.3 })], gaze: look([[B[0], 0.45, B[2]], 0], ['front', bl]), mood: mood(['delight', 0, 3]), sing5: false }),
    mira: mira([0.5, 0, 1.25], { rot: [0, -0.5, 0], actions: [...kneel(), A('clap', sl + 0.1, { claps: 2, seconds: 1.4 })], gaze: look([[B[0], 0.45, B[2]], 0], ['leo', bl + 0.1]), mood: mood(['delight', 0.1, 3]) }),
  }, still(CAM([0, 0.5, 3.0], [-0.05, 0.55, 1.1], 36))); }
const swayCast = (i, s0, o = {}) => ({
  leo: leo(L0, { rot: [0, 0.1, 0], lean: LEAN(i, s0), gaze: look(['front', 0]), mood: mood(['delight', rel(wt(i, 3), s0), 2.2]), ...o.leo }),
  mira: mira(M0, { rot: [0, -0.1, 0], lean: LEAN(i, s0), gaze: look(['front', 0], ['leo', rel(wt(i, 3), s0) + 0.4], ['front', rel(wt(i, 4), s0) + 0.2]), mood: mood(['joy', rel(wt(i, 3), s0), 2]), ...o.mira }),
});
{ const s0 = 21.76, s1 = 25.56;
  shot('Sway to the left, sway to the right (Mira teaches)', s0, s1, [BELL({ carry: bellIn('leo'), ring: [[0.1, s1 - s0]] })], swayCast(4, s0, { leo: { actions: [] } }), still(CAM([-0.9, 0.55, 2.95], [0, 0.6, 0.95], 40), { float: 0, dof: 0.7 }), { fir: { wake: [] } }); }
{ const s0 = 25.56, s1 = 29.12; const rg = (n) => rel(wt(5, n), s0);
  shot('Ring your bell on Christmas night (Leo rings)', s0, s1, [BELL({ carry: bellIn('leo'), ring: [[rg(0) - 0.05, rg(0) + 0.4], [rg(2) - 0.05, rg(2) + 0.4], [rg(5) - 0.05, rg(5) + 0.8]], glint: [rg(2), rg(5)] })], {
    leo: leo([-0.4, 0, 1.15], { rot: [0, 0.15, 0], gaze: look(['front', 0], ['mira', rg(5) + 0.2]), mood: mood(['joy', rg(2), 2]) }),
    mira: mira([0.55, 0, 1.25], { rot: [0, -0.35, 0], gaze: look(['leo', 0]), mood: mood(['joy', 0.2, 3]), touch: [cupEar('right', rg(1), rg(1) + 1.6)] }),
  }, still(CAM([-0.1, 0.55, 2.7], [0.05, 0.65, 1.0], 34)), { fir: { wake: [[0, rg(0)], [1, rg(2)], [2, rg(5)]] } }); }
{ const s0 = 29.12, s1 = 33.0; const echo = (a) => a.map((q) => ({ ...q, t: r2(q.t + 0.25) }));
  shot('Sway again (Leo leads, Mira echoes)', s0, s1, [BELL({ carry: bellIn('leo'), ring: [[0.1, s1 - s0]] })], {
    leo: leo([-0.55, 0, 1.0], { rot: [0, 0.2, 0], lean: LEAN(6, s0), gaze: look(['front', 0], ['mira', rel(wt(6, 3), s0)]), mood: mood(['joy', 0.3, 3.4]) }),
    mira: mira([0.6, 0, 1.0], { rot: [0, -0.2, 0], lean: echo(LEAN(6, s0)), gaze: look(['leo', 0], ['front', rel(wt(6, 4), s0)]), mood: mood(['joy', 0.3, 3.4]) }),
  }, still(CAM([-2.0, 0.4, 0.2], [0, 0.6, 1.0], 44), { float: 0.1, dof: 0.8 })); }
{ const s0 = 33.0, s1 = 37.05; const n = rel(wt(7, 5), s0), ring = rel(wt(7, 0), s0);
  shot('Bell high on Christmas night (the den blooms) [peak 1b]', s0, s1, [BELL({ carry: [{ ...bellIn('leo')[0] }, { ...bellIn('leo')[0], from: n - 0.6, to: n + 1.2, y: 1.28, x: -0.28, f: 0.05, blend: 0.45 }], ring: [[ring, ring + 3.4]], glint: [n] }), stars([0, 2.4, 0.4], [n + 0.1, n + 0.7], { radius: 0.8 })], {
    leo: leo([-0.55, 0, 1.15], { rot: [0, 0.25, 0], gaze: look(['front', 0], [[0, 1.9, 0.6], n - 0.3], ['front', n + 1.6]), mood: mood(['joy', rel(wt(7, 3), s0), 2]) }),
    mira: mira([0.55, 0, 1.15], { rot: [0, -0.3, 0], gaze: look(['leo', 0], [[0, 1.9, 0.6], n]), mood: mood(['joy', 0, 3]), touch: [heart('right', n, n + 2.2)] }),
  }, cam([K(0, CAM([0, 0.4, 3.0], [0, 0.65, 1.0], 42)), K(2.0, CAM([0, 0.4, 3.0], [0, 0.65, 1.0], 42)), K(s1 - s0, CAM([0, 0.35, 2.6], [0, 1.6, 0.8], 44))], { float: 0.1, dof: 0.8 }), { fir: { wake: [], bloom: n } }); }

// ---------------- INTERLUDE 1 (blue, outside) ----------------
shot('The lantern tree glows (outside, from back-left)', 37.05, 38.7, [], {}, still(CAM([-6.5, 1.2, -4.5], [0, 1.6, 0], 44), { float: 0, dof: 0.6 }), { exterior: true, glow: 1.2, moon: [10, 10, -16] });
shot('A clue: the striped tail tip (through the back gap)', 38.7, 40.32, [], {
  kit: nestKit(S_KIT([{ t: 0.2, ev: 'tail', d: 1.2 }], { idleEar: false })),
}, still(CAM([0, 0.25, -3.4], [0, 0.18, -0.5], 24, { keep: true }), { dof: 1.4 }), { exterior: true, glow: 1.2, key: 0 });

// ---------------- ACT 2 (amber): the train ----------------
{ const s0 = 40.32, s1 = 42.5; const sw = rel(wt(8, 1), s0);
  shot('What’s beneath the tree? (Leo leads the sweep)', s0, s1, [longbox({ pos: BOXL, rot_y: -0.3 })], {
    leo: leo([0.5, 0, 1.25], { rot: [0, -0.4, 0], actions: [A('present', sw, { hand: 'right', seconds: 1.8 })], gaze: look([BOXL, sw], ['mira', sw + 0.8]), mood: mood(['joy', 0.2, 3]), sing5: false }),
    mira: mira([1.2, 0, 1.4], { rot: [0, -0.6, 0], actions: [...kneel(), A('present', sw + 0.25, { hand: 'left', seconds: 1.8, })], gaze: look(['leo', 0]), mood: mood(['joy', 0.4, 3]) }),
  }, still(CAM([1.9, 0.55, 1.4], [0.8, 0.55, 1.0], 36))); }
{ const s0 = 42.5, s1 = 43.92; const tr = rel(wt(8, 4), s0);
  shot('Both point up (Leo close, 3/4)', s0, s1, [longbox({ pos: BOXL, rot_y: -0.3 })], {
    leo: leo([0.4, 0, 1.25], { rot: [0, -0.35, 0], actions: [A('lookUp', tr - 0.1, { hand: 'right', seconds: 1.5 })], gaze: look([[0, 1.9, 0.6], tr - 0.4]), mood: mood(['wonder', 0, 3]), sing5: false }),
    mira: mira([1.1, 0, 1.4], { rot: [0, -0.5, 0], actions: [...kneel(), A('lookUp', tr + 0.15, { hand: 'left', seconds: 1.5 })], gaze: look([[0, 1.9, 0.6], tr]), mood: mood(['joy', 0, 3]) }),
  }, still(CAM([1.1, 0.5, 2.6], [0.55, 0.6, 1.2], 30))); }
{ const s0 = 43.92, s1 = 47.68; const sh = rel(wt(9, 0), s0), g = rel(wt(9, 4), s0);
  shot('Shake the long box (harder)', s0, s1, [longbox({ pos: [0.5, 0.35, 0.9], shake: [[sh - 0.12, sh + 1.2, 1.4], [g - 0.12, g + 1.2, 1.4]], carry: carried('leo', { y: 0.2, f: 0.33 }) })], {
    leo: leo([0.5, 0, 1.25], { rot: [0, -0.1, 0], gaze: look([[0.5, 0.4, 0.9], 0], ['front', g], ['mira', rel(wt(9, 6), s0)]), mood: mood(['joy', g, 1.4]), sing5: false }),
    mira: mira([-0.3, 0, 1.3], { rot: [0, 0.5, 0], actions: kneel(), gaze: look(['leo', 0], ['front', rel(wt(9, 5), s0)]), mood: mood(['delight', g, 1.4]), touch: [T_('left', sh - 0.1, sh + 1.2, ['m', 0.18, -0.35, 0.28], { short: 0.2, wob: { axis: [0, 0.05, 0.04], hz: 3 } }), T_('right', sh - 0.1, sh + 1.2, ['m', 0.18, -0.35, 0.28], { short: 0.2, wob: { axis: [0, 0.05, 0.04], hz: 3 } }), T_('left', g - 0.1, g + 1.2, ['m', 0.18, -0.35, 0.28], { short: 0.2, wob: { axis: [0, 0.05, 0.04], hz: 3 } }), T_('right', g - 0.1, g + 1.2, ['m', 0.18, -0.35, 0.28], { short: 0.2, wob: { axis: [0, 0.05, 0.04], hz: 3 } })] }),
  }, still(CAM([0.8, 0.55, 3.0], [0.1, 0.5, 1.1], 38))); }
{ const s0 = 47.68, s1 = 49.96; const hr = rel(wt(10, 0), s0);
  shot('Hear that rattle? (ear to the box)', s0, s1, [longbox({ pos: [0.3, 0.4, 0.95], shake: [[0.2, 1.4]], carry: carried('leo', { y: 0.22, x: -0.17, f: 0.3 }) })], {
    leo: leo([0.4, 0, 1.25], { rot: [0, -0.25, 0], lean: [{ t: 0.1, a: -0.55, ease: 0.7 }], gaze: look([[0.3, 0.4, 0.9], 0]), mood: mood(['wonder', 0.3, 3]), sing5: false }),
    mira: mira([-0.4, 0, 1.3], { rot: [0, 0.4, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['curious', 0, 3]), touch: [cupEar('left', hr - 0.05, hr + 1.8)] }),
  }, still(CAM([0.1, 0.5, 2.6], [0.05, 0.5, 1.15], 30))); }
{ const s0 = 49.96, s1 = 51.92;
  shot('What’s inside? (Leo’s confident guess)', s0, s1, [longbox({ pos: [0.3, 0.4, 0.95], carry: carried('leo', { y: 0.22, f: 0.3, to: 0.2 }) })], {
    leo: leo([0.4, 0, 1.25], { rot: [0, 0.0, 0], gaze: look(['front', 0], ['mira', 1.2]), mood: mood(['joy', 0.1, 3]), touch: chug(0.3, 1.9), sing5: false, open5: [[0, 99, 0]] }),
    mira: mira([-0.4, 0, 1.3], { rot: [0, 0.4, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['wonder', 0.3, 3]) }),
  }, still(CAM([0.1, 0.5, 2.6], [0.05, 0.5, 1.15], 32))); }
const trainAt = (keys, extra = {}) => ({ type: 'dentrain', pos: [0, 0, 0], skirt: true, puffs: false, path: keys, ...extra });
const rider = (more) => leo([0, 0, 1.0], { ride: { equip: EQ0, seat: 'a' }, actions: [hold('sitRelax')], ...more });
{ const s0 = 51.92, s1 = 53.5; const on = rel(wt(11, 0), s0);
  shot('One toy train! (the front drops, the train rolls out) [peak 2]', s0, s1, [longbox({ pos: [0.85, 0, 0.7], open: { at: 0.03, dur: 0.5 } }), trainAt([{ t: 0, p: [0.85, 0.7], ry: 0.0 }, { t: 0.6, p: [0.85, 0.75], ry: 0.2 }, { t: s1 - s0 - 0.2, p: [0.3, 1.5], ry: 0.6 }, { t: s1 - s0, p: [0.3, 1.5], ry: 0.6 }], { puffs: false })], {
    leo: leo([-0.6, 0, 1.4], { rot: [0, 0.45, 0], actions: [...kneel(0.9), A('yay', 0.35, { seconds: 1.3 })], gaze: look([[0.85, 0.4, 0.7], 0], ['front', 1.2]), mood: mood(['delight', 0.1, 3]), touch: [{ from: on - 0.1, to: on + 1.2, hand: 'right', self: [0.2, 0.7, 0.15], short: 0.25 }], sing5: false }),
    mira: mira([1.4, 0, 1.6], { rot: [0, -0.55, 0], actions: kneel(), gaze: look(['leo', 0.3]), mood: mood(['delight', 0.2, 3]) }),
  }, still(CAM([0.3, 0.6, 3.6], [0.4, 0.5, 1.2], 38))); }
{ const s0 = 53.5, s1 = 55.12; const ride = rel(wt(11, 6), s0);
  shot('Leo hops, Mira opens a hand to the seat', s0, s1, [trainAt([{ t: 0, p: [0.3, 1.5], ry: 0.6 }, { t: s1 - s0, p: [0.3, 1.5], ry: 0.6 }])], {
    leo: leo([-0.4, 0, 1.5], { rot: [0, 0.4, 0], actions: [A('hop', ride - 0.1, { height: 0.03, seconds: 0.6 })], gaze: look([[0.3, 0.4, 1.5], 0]), mood: mood(['delight', 0, 3]), sing5: false }),
    mira: mira([1.1, 0, 1.4], { rot: [0, -0.6, 0], actions: [...kneel(), A('present', ride - 0.4, { hand: 'left', seconds: 1.6 })], gaze: look(['leo', 0]), mood: mood(['delight', 0, 3]) }),
  }, still(CAM([0.4, 0.6, 3.5], [0.4, 0.5, 1.4], 38))); }
const leanTrain = (i, s0, dur, keys) => [trainAt(keys.map(([t, x, z, ry]) => ({ t, p: [x, z], ry })))];
{ const s0 = 55.12, s1 = 58.88; const i = 12;
  shot('Lean to the left, lean to the right (slalom 1)', s0, s1, leanTrain(i, s0, s1 - s0, [[0, -0.1, 0.75, 0], [1.5, -0.45, 1.15, 0.3], [3.4, 0.2, 1.55, 0], [s1 - s0, 0.2, 1.6, 0]]), {
    leo: rider({ lean: LEAN(i, s0, 1.15), gaze: look(['front', 0]), mood: mood(['delight', rel(wt(i, 3), s0), 2.4]) }),
    mira: mira([1.35, 0, 1.2], { rot: [0, -0.3, 0], actions: kneel(), lean: LEAN(i, s0, 0.9), gaze: look(['front', 0], ['leo', rel(wt(i, 3), s0) + 0.4]), mood: mood(['delight', rel(wt(i, 4), s0), 2]) }),
  }, still(CAM([-0.2, 0.6, 3.6], [0.2, 0.6, 1.2], 42), { float: 0, dof: 0.6 })); }
{ const s0 = 58.88, s1 = 62.42; const w1 = rel(wt(13, 0), s0), w5 = rel(wt(13, 5), s0);
  shot('Ride the train on Christmas night (side pass)', s0, s1, leanTrain(13, s0, s1 - s0, [[0, -1.0, 1.3, 1.57], [s1 - s0, 1.0, 1.3, 1.57]]), {
    leo: rider({ gaze: look(['front', 0], ['mira', 1.0], ['front', w5 - 0.3]), mood: mood(['joy', 0.3, 3]), actions: [hold('sitRelax'), A('wave', w5, { hand: 'right', seconds: 1.6 })] }),
    mira: mira([1.4, 0, 0.5], { rot: [0, -0.7, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['delight', 0, 3]), touch: [] }),
  }, still(CAM([-2.1, 0.6, 2.6], [0.2, 0.6, 1.0], 44), { float: 0, dof: 0.6 })); }
{ const s0 = 62.42, s1 = 66.62; const i = 14;
  shot('Lean round the bend (slalom 2, toward the front-right)', s0, s1, leanTrain(i, s0, s1 - s0, [[0, 0.9, 0.95, 3.0], [1.7, 0.6, 1.4, 3.6], [3.3, -0.1, 1.55, 4.2], [s1 - s0, -0.2, 1.6, 4.4]]), {
    leo: rider({ lean: LEAN(i, s0, 1.0), gaze: look(['front', 0]), mood: mood(['joy', rel(wt(i, 3), s0), 2.4]) }),
    mira: mira([-1.3, 0, 1.0], { rot: [0, 0.4, 0], actions: kneel(), lean: LEAN(i, s0, 0.9).map((q) => ({ ...q, t: r2(q.t + 0.25) })), gaze: look(['front', 0], ['leo', rel(wt(i, 3), s0) + 0.4]), mood: mood(['joy', rel(wt(i, 4), s0), 2]) }),
  }, still(CAM([1.8, 0.6, 3.6], [0.1, 0.6, 1.3], 42), { float: 0, dof: 0.6 })); }
{ const s0 = 66.62, s1 = 70.11; const l = rel(wt(15, 5), s0);
  shot('The train brakes (Leo laughs, looks at Mira)', s0, s1, leanTrain(15, s0, s1 - s0, [[0, -0.2, 1.6, 4.4], [1.8, 0.7, 1.05, 5.4], [s1 - s0 - 0.8, 0.9, 0.95, 5.8], [s1 - s0, 0.9, 0.95, 5.8]]), {
    leo: rider({ gaze: look(['front', 0], ['mira', l - 0.4, 1.0]), mood: mood(['joy', 0.3, 3]) }),
    mira: mira([-1.2, 0, 1.3], { rot: [0, 0.5, 0], actions: [...kneel(), A('clap', rel(wt(15, 4), s0), { claps: 2, seconds: 1.4 })], gaze: look(['leo', 0]), mood: mood(['delight', 0, 3]) }),
  }, still(CAM([0.2, 0.55, 3.4], [0.2, 0.6, 1.2], 38))); }

// ---------------- INTERLUDE 2 (blue, outside) ----------------
shot('The lantern tree again (outside, from the front-right)', 70.11, 72.0, [], {}, still(CAM([6.0, 1.4, 4.5], [0, 1.7, 0], 44), { float: 0, dof: 0.6 }), { exterior: true, glow: 1.6, moon: [8, 11, -14] });
shot('A clue: ear tips and whiskers over the nest rim', 72.0, 73.92, [], {
  kit: nestKit(S_KIT([{ t: 0.4, ev: 'lift', d: 1.0 }, { t: 0.6, ev: 'ear', d: 0.8 }], { idleEar: false })),
}, still(CAM([-0.2, 0.3, -3.2], [0, 0.22, -0.5], 24, { keep: true }), { dof: 1.4 }), { exterior: true, glow: 1.6, key: 0 });

// ---------------- ACT 3 (rose-gold): round the trunk ----------------
{ const s0 = 73.92, s1 = 75.88; const be = rel(wt(16, 1), s0);
  shot('Leo leads the sweep (box open, train parked behind)', s0, s1, [longbox({ pos: [0.85, 0, 0.7], open: { at: -3, dur: 0.5 } }), trainAt([{ t: 0, p: [1.1, 1.2], ry: 4.0 }, { t: 5, p: [1.1, 1.2], ry: 4.0 }])], {
    leo: leo([-0.2, 0, 1.25], { rot: [0, 0.2, 0], actions: [A('present', be, { hand: 'left', seconds: 1.8 })], gaze: look([[0, 0.5, 0], be], ['mira', be + 0.9]), mood: mood(['curious', 0.2, 3]), sing5: false }),
    mira: mira([0.7, 0, 1.4], { rot: [0, -0.4, 0], actions: kneel(), gaze: look(['leo', 0.2]), mood: mood(['joy', 0.4, 3]), touch: [shh(be + 0.6, be + 1.7)] }),
  }, still(CAM([-0.9, 0.55, 3.0], [0.2, 0.55, 1.2], 38))); }
{ const s0 = 75.88, s1 = 77.94; const tr = rel(wt(16, 4), s0);
  shot('Both point up; Leo turns toward the trunk', s0, s1, [longbox({ pos: [0.85, 0, 0.7], open: { at: -3, dur: 0.5 } }), trainAt([{ t: 0, p: [1.1, 1.2], ry: 4.0 }, { t: 5, p: [1.1, 1.2], ry: 4.0 }])], {
    leo: leo([-0.2, 0, 1.25], { rot: [0, 0.2, 0], actions: [A('lookUp', tr - 0.1, { hand: 'right', seconds: 1.5 })], gaze: look([[0, 1.9, 0.6], tr - 0.4], [[0, 0.4, 0], 1.45, 1.0]), mood: mood(['curious', 0, 3]), sing5: false }),
    mira: mira([0.7, 0, 1.4], { rot: [0, -0.4, 0], actions: [...kneel(), A('lookUp', tr + 0.15, { hand: 'left', seconds: 1.5 })], gaze: look([[0, 1.9, 0.6], tr]), mood: mood(['joy', 0, 3]) }),
  }, still(CAM([-0.5, 0.5, 3.0], [0.2, 0.6, 1.25], 36))); }
{ const s0 = 77.94, s1 = 79.4;
  shot('Leo tiptoes round the trunk (Mira follows)', s0, s1, [], {
    leo: leo([-0.9, 0.04, 1.0], { rot: [0, 2.6, 0], motion: { type: 'path', to: [-1.2, 0.04, -0.7], start: 0, end: s1 - s0 }, gaze: look([[0, 0.4, -0.3], 0]), mood: mood(['curious', 0, 3]), sing5: false }),
    mira: mira([-0.2, 0.04, 1.3], { rot: [0, 2.6, 0], motion: { type: 'path', to: [-1.4, 0.04, 0.2], start: 0.6, end: s1 - s0 }, gaze: look(['front', 0]), mood: mood(['curious', 0, 3]), actions: [] }),
  }, still(CAM([-3.0, 0.7, 1.2], [-1.0, 0.5, 0.2], 44, { keep: true }), { float: 0, dof: 0.9 })); }
{ const s0 = 79.4, s1 = 80.96;
  shot('Reverse from the hollow: Leo peeks round the root [peak 3a]', s0, s1, [], {
    kit: nestKit(S_KIT([{ t: 0.6, ev: 'lift', d: 0.9 }], { looks: [{ t: 0, d: 0, to: 'leo' }] })),
    leo: leo([-0.95, 0, -0.15], { rot: [0, -1.1, 0], actions: kneel(0.9), gaze: look([[NEST[0], 0.25, NEST[2]], 0]), mood: mood(['wonder', 0.1, 3]), sing5: false, touch: [{ from: 0.1, hand: 'right', p: [-0.55, 0.3, -0.3], short: 0.4 }] }),
    mira: mira([-1.4, 0, 0.5], { rot: [0, -0.9, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['wonder', 0.3, 3]) }),
  }, still(CAM([0.15, 0.3, -1.1], [-0.95, 0.5, 0.0], 32)), { glow: 1.0 }); }
const BACKCAM = (fov = 32, to = [-0.6, 0.5, -0.9]) => CAM([0.6, 0.5, -3.0], to, fov, { keep: true });
const LEO3 = [-0.55, 0, -1.05], MIRA3 = [-1.3, 0, -1.1];
{ const s0 = 80.96, s1 = 83.0; const wh = rel(wt(18, 2), s0);
  shot('See those whiskers? (kitten in front, faces behind)', s0, s1, [], {
    kit: nestKit(S_KIT([{ t: wh - 0.1, ev: 'ear', d: 1.0 }, { t: 0, ev: 'lift', d: 2.0 }], { looks: [{ t: 0, d: 0, to: 'leo' }] })),
    leo: leo(LEO3, { rot: [0, Math.PI, 0], actions: kneel(0.9), gaze: look(['kit', 0]), mood: mood(['joy', 0.3, 3]), touch: whiskers(wh - 0.2, wh + 1.5), sing5: false }),
    mira: mira(MIRA3, { rot: [0, Math.PI, 0], actions: kneel(), gaze: look(['leo', 0], ['front', 0.5]), mood: mood(['joy', 0.3, 3]) }),
  }, still(BACKCAM(34), { dof: 1.2 })); }
{ const s0 = 83.0, s1 = 85.08;
  shot('Hear that purr? (Leo cups his ear)', s0, s1, [stars([NEST[0], 0.4, NEST[2]], [0.6, 1.2], { radius: 0.3, size: 0.04, color: '#ffc0d0' })], {
    kit: nestKit(S_KIT([{ t: 0, ev: 'purr', d: 2.0 }], { looks: [{ t: 0, d: 0, to: 'leo' }] })),
    leo: leo(LEO3, { rot: [0, Math.PI, 0], actions: kneel(0.9), gaze: look(['kit', 0]), mood: mood(['joy', 0, 3]), touch: [cupEar('right', 0.1, 1.9)], sing5: false }),
    mira: mira(MIRA3, { rot: [0, Math.PI, 0], actions: kneel(), gaze: look(['leo', 0], ['front', 1.0]), mood: mood(['joy', 0, 3]), touch: [heart('right', 0.4, 1.9)] }),
  }, still(BACKCAM(34), { dof: 1.2 })); }
{ const s0 = 85.08, s1 = 88.26; const sk = rel(wt(19, 0), s0);
  shot('Stroke the kitten’s silky fur [peak 3b]', s0, s1, [], {
    kit: nestKit(S_KIT([{ t: 0, ev: 'purr', d: 3.2 }], { looks: [{ t: 0, d: 0, to: 'leo' }], contact: [{ from: sk, to: s1 - s0 - 0.1, who: 'leo', hand: 'right' }] })),
    leo: leo(LEO3, { rot: [0, Math.PI, 0], actions: kneel(0.9), gaze: look(['kit', 0], ['front', rel(wt(19, 3), s0) + 0.3]), mood: mood(['calm', 0.3, 1.2], ['joy', rel(wt(19, 3), s0), 1.6]), touch: [{ from: sk - 0.1, hand: 'right', p: [NEST[0] - 0.12, 0.3, NEST[2] - 0.05], wob: { axis: [0.0, 0.0, 0.05], hz: 0.6 }, short: 0.7 }], sing5: false }),
    mira: mira(MIRA3, { rot: [0, Math.PI, 0], actions: kneel(), gaze: look(['kit', 0], ['leo', sk + 1]), mood: mood(['joy', 0, 3]), touch: [{ from: 0.6, hand: 'right', a: 'leo', bone: 'spine2', d: [0, 0, -0.07], short: 0.2 }] }),
  }, still(BACKCAM(32, [-0.55, 0.45, -0.85]), { dof: 1.2 })); }

// ---------------- ACT 4 (starry): the lullaby ----------------
const BKC = [0.0, 0, -0.5]; const LULL = [-0.45, 0, -1.0], LEOL = [0.35, 0, -1.0];
const LCAM = (zs = -2.0, fov = 38, from) => CAM(from || [0, 0.45, zs], [0, 0.55, -0.9], fov);
const kitSleep = (sleepAt) => S_KIT([{ t: 0, ev: 'purr', d: 60 }], { modes: [{ t: 0, d: 0, m: 'curl' }], looks: [{ t: 0, d: 0, to: 'leo' }], ...(sleepAt != null ? { sleep: sleepAt } : {}) });
{ const s0 = 88.26, s1 = 92.14; const i = 20;
  shot('Rock to the left, rock to the right (Mira teaches)', s0, s1, [], {
    kit: nestKit(S_KIT([{ t: 0, ev: 'purr', d: 6 }])),
    leo: leo(LEOL, { rot: [0, Math.PI, 0], actions: kneel(0.9), lean: LEAN(i, s0, 0.85), gaze: look(['front', 0]), mood: mood(['delight', rel(wt(i, 3), s0), 2.5]) }),
    mira: mira(LULL, { rot: [0, Math.PI, 0], actions: kneel(), lean: LEAN(i, s0, 0.85), gaze: look(['front', 0]), mood: mood(['calm', rel(wt(i, 4), s0), 2]) }),
  }, still(LCAM(-2.1), { float: 0.1, dof: 0.9 }), { fir: { dim: [0.14, 3, 0.25] }, lights: { dim: [0.14, 3] } }); }
{ const s0 = 92.14, s1 = 94.48; const nt = rel(wt(21, 3), s0);
  shot('Sleepy kitten curls up; Leo yawns', s0, s1, [], {
    kit: nestKit(S_KIT([{ t: 0.1, ev: 'yawn', d: 1.3 }, { t: 1.3, ev: 'purr', d: 6 }], { modes: [{ t: 0, d: 0, m: 'sit' }, { t: 1.4, d: 1.0, m: 'curl' }], looks: [{ t: 0, d: 0, to: 'leo' }] })),
    leo: leo(LEOL, { rot: [0, Math.PI, 0], actions: kneel(0.9), gaze: look(['kit', 0]), mood: mood(['calm', 0.2, 6]), sing5: false, touch: [T_('right', 0.6, 1.6, ['r', 0.6, -0.5, 0.9], { short: 0.2 })], open5: [[0, 99, 0.6]] }),
    mira: mira(LULL, { rot: [0, Math.PI, 0], actions: kneel(), gaze: look(['kit', 0], ['front', 1.2]), mood: mood(['calm', 0.2, 6]) }),
  }, still(CAM([0.2, 0.35, -1.9], [-0.05, 0.4, -0.7], 32), { dof: 1.2 }), { fir: { dim: [-10, 1, 0.25] }, lights: { dim: [-10, 1] } }); }
{ const s0 = 94.48, s1 = 95.62;
  shot('Leo’s sleepy sign (hands under a tilted cheek)', s0, s1, [], {
    kit: nestKit(kitSleep(0)),
    leo: leo(LEOL, { rot: [0, Math.PI, 0], actions: kneel(0.9), lean: [{ t: 0, a: 0.4, ease: 0.8 }], gaze: look(['mira', 0.3]), mood: mood(['calm', 0, 6]), touch: sleepSign(0.2, 1.0), sing5: false, open5: [[0, 99, 0.6]] }),
    mira: mira(LULL, { rot: [0, Math.PI, 0], actions: kneel(), gaze: look(['leo', 0]), mood: mood(['calm', 0, 6]) }),
  }, still(LCAM(-1.8, 30, [0.1, 0.45, -1.85])), { fir: { dim: [-10, 1, 0.25] }, lights: { dim: [-10, 1] } }); }
{ const s0 = 95.62, s1 = 99.9; const i = 22; const rt = rel(wt(i, 7), s0);
  shot('Rock again, slower (Leo’s head on her shoulder) [peak 4]', s0, s1, [], {
    kit: nestKit(kitSleep(0.1)),
    leo: leo([0.0, 0, -1.0], { rot: [0, Math.PI, 0], actions: kneel(0.9), lean: [...LEAN(i, s0, 0.6), { t: rt + 0.2, a: -0.3, ease: 1.4 }], gaze: look(['front', 0], ['kit', 1.0], ['mira', rt - 0.5, 1.5]), mood: mood(['calm', 0.2, 8]), open5: [[0, 99, 0.6]] }),
    mira: mira(LULL, { rot: [0, Math.PI, 0], actions: kneel(), lean: LEAN(i, s0, 0.7), gaze: look(['kit', 0], ['front', rel(wt(i, 3), s0)], ['leo', rt - 0.4]), mood: mood(['calm', 0.2, 8]) }),
  }, still(CAM([1.5, 0.55, -2.9], [-0.05, 0.5, -0.95], 34, { keep: true }), { dof: 1.0 }), { fir: { dim: [-10, 1, 0.25] }, lights: { dim: [-10, 1] } }); }
{ const s0 = 99.9, s1 = 101.9;
  shot('Bulbs fade to star points; Mira looks up', s0, s1, [], {
    kit: nestKit(kitSleep(0)),
    leo: leo(LEOL, { rot: [0, Math.PI, 0], actions: kneel(0.9), lean: [{ t: 0, a: -0.35 }], gaze: look(['mira', 0]), mood: mood(['calm', 0, 6]), sing5: false, sleep_from: 1.5 }),
    mira: mira(LULL, { rot: [0, Math.PI, 0], actions: kneel(), gaze: look(['leo', 0], [[0, 2.2, -0.2], 0.9, 1.0]), mood: mood(['calm', 0, 6]) }),
  }, cam([K(0, CAM([0.1, 0.3, -1.9], [-0.05, 0.8, -0.9], 36)), K(s1 - s0, CAM([0.1, 0.3, -1.9], [-0.05, 1.2, -0.9], 36))], { float: 0.1 }), { fir: { dim: [-10, 1, 0.25], starsOnly: [0, 2] }, lights: { dim: [-10, 1] } }); }
{ const s0 = 101.9, s1 = 103.7;
  shot('Wide of the back nook: the kitten sleeps', s0, s1, [], {
    kit: nestKit(kitSleep(0), { eyes_closed: { from: 0 } }),
    leo: leo(LEOL, { rot: [0, Math.PI, 0], actions: kneel(0.9), lean: [{ t: 0, a: -0.35 }], gaze: look(['mira', 0]), sing5: false, sleep_from: 0 }),
    mira: mira(LULL, { rot: [0, Math.PI, 0], actions: kneel(), gaze: look(['kit', 0]), mood: mood(['calm', 0, 6]) }),
  }, still(CAM([1.2, 0.4, -2.5], [-0.05, 0.4, -0.8], 40), { dof: 1.0 }), { fir: { dim: [-10, 1, 0.25], starsOnly: [-5, 1] }, lights: { dim: [-10, 1] } }); }
{ const s0 = 103.7, s1 = 106.87; const gn = rel(wt(23, 2), s0);
  shot('Goodnight (Mira sings softly to the camera) [climax]', s0, s1, [], {
    leo: leo(LEOL, { rot: [0, Math.PI, 0], actions: kneel(0.9), lean: [{ t: 0, a: -0.35 }], gaze: look(['mira', 0]), sing5: false, sleep_from: 1.4 }),
    mira: mira(LULL, { rot: [0, Math.PI, 0], actions: [...kneel(), A('wave', gn, { hand: 'left', seconds: 1.2 })], gaze: look(['leo', 0], ['front', 0.6]), mood: mood(['calm', 0, gn], ['joy', gn + 1.0, 2]), touch: [{ from: 0.2, hand: 'right', a: 'leo', bone: 'spine2', d: [0, 0, -0.07], short: 0.2 }] }),
  }, still(CAM([-0.55, 0.68, -2.7], [-0.45, 0.66, -1.0], 28, { keep: true }), { dof: 1.3 }), { fir: { dim: [-10, 1, 0.25], starsOnly: [-5, 1] }, lights: { dim: [-10, 1] } }); }

// ---------------- CODA (outside) ----------------
shot('Goodnight, Christmas (the glow fades to an ember; pull back and rise)', 106.87, END, [], {},
  cam([K(0, CAM([-3.0, 1.2, 6.8], [0, 1.8, 0], 44)), K(END - 106.87, CAM([-3.8, 3.6, 8.6], [0, 2.6, 0], 46))], { float: 0.1, dof: 0.7 }), { exterior: true, glow: 1.4, lights: { glowTo: 0.25, glowAt: 0.6, glowDur: 4.0 }, fir: { dim: [0.5, 4.0, 0.3], starAt: -10 }, moon: [4, 12, -10] });

shots.forEach((s, i) => { const n = shots[i + 1]; if (n && Math.abs(n.start_override - s.end_override) > 0.011) throw new Error(`gap or overlap after "${s.title}": ${s.end_override} -> ${n.start_override}`); });
for (const s of shots) for (const a of s.actors) for (const k of a.gaze || []) if (typeof k.to === 'string' && k.to !== 'front') throw new Error(`gaze target "${k.to}" in ${s.title}`);
for (const s of shots) { const leoA = s.actors.find((a) => a.toon === 'leo_den'); if (!leoA) continue; const hasMira = s.actors.some((a) => a.toon === 'mira_den'); const lines = L.filter((l) => l.end > s.start_override && l.start < s.end_override).map((l) => l.i); if ((!hasMira && lines.some((i) => !LEO_SINGS.includes(i))) || (lines.length && lines.every((i) => !LEO_SINGS.includes(i)))) leoA.sing5 = false; }
if (shots.length !== 43) throw new Error(`expected 43 shots, got ${shots.length}`);
if (process.argv[2] === '--dry') console.log(shots.map((s, i) => `${i + 1} ${s.start_override}-${s.end_override} ${s.title}`).join('\n'));
else {
  const { run } = await import('../../../server/src/db.js');
  run('UPDATE asset_cards SET usages=? WHERE id=?', JSON.stringify(L.map((l) => l.i)), ID.mira); run('UPDATE asset_cards SET usages=? WHERE id=?', JSON.stringify(LEO_SINGS), ID.leo);
  await call('PUT', `/api/episodes/${EP}/look`, { sky: 'storybook', clouds: 'few', hills: 'rolling', trees: 'few', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: '', end_text: '', title_card: false, end_card: false, watermark: false, karaoke: true, fade_in_out: false });
  const scene = await call('GET', `/api/episodes/${EP}/scene`); for (const s of scene.shots || []) await call('DELETE', `/api/scene-shots/${s.id}`);
  for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
  console.log(`${shots.length} shots written`);
}
