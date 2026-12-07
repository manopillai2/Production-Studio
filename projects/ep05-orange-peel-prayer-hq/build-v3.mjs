// Ep 5 Orange Peel Prayer: preview v3 build from the user's feedback (6 Dec 2026). Starts from the delivered old-laptop film
// (snapshot episode 40 = Bunny and Robin V2, v7 shots; card ids 179/180/181 -> 204/205/206) and writes the new shots into episode 5.
// Equipment time keys in the stored shots are SHOT-RELATIVE (song time minus the shot's start); every edit below converts from song seconds.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const db = new DatabaseSync('storage/studio.sqlite'); db.exec(`ATTACH DATABASE 'backup-from-old-laptop/database/studio-snapshot.sqlite' AS snap`);
const old = db.prepare('SELECT * FROM snap.scene_shots WHERE episode_id=40 ORDER BY position').all();
const map = { 179: 204, 180: 205, 181: 206 }; const BUN = 204, HOL = 205, LEO = 206; const DAD = 207, MOM = 208, GIRL = 209, BOY = 210, KIT = 212; // villagers: add-villagers.mjs
const num = (x) => Math.round(x * 100) / 100;
const shots = old.map((r) => { const row = { ...r, episode_id: 5 }; for (const k of ['setting', 'actors', 'camera', 'lighting']) { const t = String(row[k]).replace(/"card_id":(179|180|181)\b/g, (_, n) => `"card_id":${map[n]}`); row[k] = JSON.parse(t); } return row; });
const P = (t, eye, look, fov) => ({ t, eye, look, fov });
const path = (keys, extra = {}) => ({ preset: 'group', path6: keys, dof: 0.6, transition: 'cut', free: true, ...extra });
const actor = (s, card) => s.actors.find((a) => a.card_id === card);
const eq = (s, type) => s.setting.equipment.filter((e) => e.type === type);

// ---------- 0. the world: warm dusk, natural crown, bigger low window, big bell, Christmas life ----------
const LIFE = {
  trees: [{ p: [6.8, 6.4], H: 2.9 }, { p: [-3.6, 7.6], H: 3.3 }, { p: [11.6, 10.4], H: 4.6 }, { p: [-6.4, -1.5], H: 3.6 }],
  lamps: [[4.9, 5.0], [1.4, 6.8]],
  people: [], _old: [
    { path: [[3.9, 5.2], [5.6, 10.4], [8.6, 15.6], [12.8, 19.2]], speed: 0.5, coat: '#C8323E', hat: '#2E6B45', scarf: '#F2E6C8', lantern: true, dog: '#C9955A' },
    { path: [[3.4, 5.0], [5.0, 9.6], [8.0, 14.8], [12.4, 18.6]], speed: 0.42, off: 14, coat: '#2E7DBA', hat: '#F2B22E', scarf: '#C8323E', cat: '#6A6A72' },
    { path: [[9.5, 13.8], [13.2, 15.2], [16.2, 18.4]], speed: 0.45, off: 3, coat: '#E8B84A', hat: '#C8323E', scarf: '#2E6B45', lantern: true },
    { path: [[-4.8, 5.4], [-1.6, 9.0], [2.4, 11.6]], speed: 0.4, off: 5, coat: '#4B8B4B', hat: '#C8323E', scarf: '#FFF6EA', dog: '#8A8A92' },
    { path: [[2.2, 14.6], [6.0, 18.4], [10.0, 22.4]], speed: 0.38, off: 9, coat: '#8A4FB4', hat: '#F2B22E', scarf: '#FFF6EA', cat: '#C98A5E' },
  ],
};
const WARM = { exposure: 1.18, sat: 1.12, contrast: 1.05, temp: 0.28, shadows: '#3E2036', highlights: '#FFE8C8', vignette: 0.2, bloom: 0.4, threshold: 0.84 };
const bellTimes = [16.95, 17.5, 18.05, 18.45];
for (const s of shots) {
  const S = s.start_override, E = s.end_override;
  for (const e of s.setting.equipment) {
    if (e.type === 'oak6sky') e.warm8 = true;
    if (e.type === 'oak6wood') { e.clear8 = [[2.4, 3.3], [5.7, 4.0]]; e.fence8 = true; }
    if (e.type === 'oak6ribbon') e.top = [-1.3, 3.0, -1.4];
    if (e.type === 'oak6bow') { e.bowAt = [-1.3, 3.0, -1.4]; e.size = 0.55; e.ball = 0.07; }
    if (e.type === 'oak6crown') e.type = 'oak6crown8';
    if (e.type === 'oak6house') { e.winD = 1.5; e.winSill = 0.26; }
    if (e.type === 'oak6gate') { e.bell8 = true; e.bell = bellTimes.map((t) => num(t - S)); }
  }
  s.setting.equipment.push({ type: 'oak6life8', move: true, t0: S, v7: true, ...LIFE });
  for (const a of s.actors) { if (a.toon === 'holly6') a.toon = 'holly7'; if (a.toon === 'sunny6') a.toon = 'sunny7'; if (a.card_id === BUN) a.dress8 = true; }
  const L = s.lighting, c = L.cine || (L.cine = {});
  L.grade = { ...L.grade, ...WARM };
  c.bg = '#4A2A5A'; c.env = 0.34;
  const h = c.hemi || (c.hemi = {}); const inside = h.sky === '#FFE6C8';
  if (!inside) { h.sky = '#FFE0C8'; h.ground = '#B88A68'; h.i = 1.3; } else { h.ground = '#A06A44'; h.i = 1.3; }
  if (c.sun) { c.sun.color = '#FFC890'; c.sun.i = (c.sun.i || 2.4) * 1.08; }
  if (c.rim) { c.rim.color = '#FFB878'; c.rim.i = Math.min(1.4, c.rim.i || 1.2); }
}
const S = (n) => shots[n - 1];

// ---------- 1. shot 6 / 7: the bunny rings the bell at the gate so the children know someone is there ----------
S(1).camera = path([P(0, [5.0, 0.55, 2.6], [3.9, 0.5, 4.6], 40), P(3.47, [4.6, 0.55, 2.6], [3.5, 0.5, 4.2], 36)], { dof: 0.6 });
{ const b = actor(S(6), BUN); b.pos = [2.5, 0, 4.2]; b.rot = [0, -2.55, 0]; b.motion = undefined; delete b.motion;
  S(6).camera = path([P(0, [3.9, 0.75, 5.7], [2.35, 0.55, 3.8], 38), P(2.48, [3.6, 0.7, 5.3], [2.3, 0.55, 3.75], 34)], { dof: 0.5 });
  b.actions = [{ move: 'wave', at: 0.4, hand: 'right', seconds: 1.4 }]; }

{ const b7 = actor(S(7), BUN); b7.pos = [3.3, 0, 4.3]; b7.rot = [0, -2.6, 0]; b7.motion = undefined; delete b7.motion; }
{ const b9 = actor(S(9), BUN); b9.pos = [3.3, 0, 4.3]; b9.rot = [0, -2.9, 0]; b9.motion = { type: 'path', to: [3.15, 0, 3.05], start: 0.3, end: 2.0 }; }
// ---------- 2. shot 8: no snow heaped on the bunny (it has just arrived): camera on a clear patch of path, bunny shaken clean ----------
{ const s = S(8); const b = actor(s, BUN); b.pos = [3.3, 0, 4.3]; b.rot = [0, -2.7, 0]; delete b.motion; s.camera = path([P(0, [4.6, 0.62, 6.1], [3.3, 0.5, 4.3], 30), P(2.5, [4.4, 0.6, 5.9], [3.3, 0.5, 4.3], 28)], { dof: 1.2, float: 0.3 }); }
{ const s = S(9); s.camera = path([P(0, [2.0, 0.7, 5.2], [3.1, 0.55, 3.3], 36), P(2.3, [2.2, 0.8, 4.8], [3.1, 0.7, 3.2], 34)], { dof: 0.9 }); }

// ---------- 3. shots 10-12: the children wait a little way back, the whole picture is wider so we see them ----------
for (const n of [10, 11, 12]) { const s = S(n); const h = actor(s, HOL), l = actor(s, LEO); h.pos = [1.85, 0, 1.75]; l.pos = [2.3, 0, 2.05]; h.rot = [0, 0.9, 0]; l.rot = [0, 0.9, 0]; }
S(10).camera = path([P(0, [0.6, 3.4, 5.6], [2.4, 2.2, 2.6], 46), P(2.7, [0.9, 3.4, 5.3], [2.5, 2.2, 2.6], 44)], { dof: 0.5 });
S(11).camera = path([P(0, [4.8, 3.2, 4.6], [2.7, 2.2, 2.6], 44), P(1.6, [4.5, 3.2, 4.4], [2.7, 2.2, 2.6], 42)], { dof: 0.5 });
S(12).camera = path([P(0, [0.4, 3.2, 5.2], [2.7, 2.6, 3.0], 46), P(1.9, [0.7, 3.2, 5.0], [2.7, 2.6, 3.0], 44)], { dof: 0.5 });

// ---------- 4. shot 13: nobody walks backwards: Holly waits at her place and greets, the bunny walks in facing its way ----------
{ const h = actor(S(13), HOL); delete h.motion; h.pos = [-0.45, 0, -0.95]; h.rot = [0, 0.7, 0]; }
S(13).camera = path([P(0, [1.9, 3.45, 1.3], [-0.35, 2.85, -1.15], 42), P(3.34, [1.7, 3.45, 1.1], [-0.35, 2.85, -1.15], 42)], { dof: 0.5 });
// shot 15: Leo turns to the group (he faced away) while he sings along, he still pulls the cord with a hand
{ const l = actor(S(15), LEO); delete l.motion; l.rot = [0, 0.1, 0]; l.pos = [0.7, 0, -1.05]; if (l.touch) l.touch.forEach((t) => { t.hand = 'left'; }); }
{ const l = actor(S(16), LEO); delete l.motion; l.pos = [0.7, 0, -1.05]; }
// shot 21: Holly stays where she is
{ const h = actor(S(21), HOL); delete h.motion; h.pos = [-0.55, 0, -0.95]; }

// ---------- 5. ribbon: a short red thread passed from the bunny to Leo, tied over a gold bauble by Leo and the bunny ----------
const BAUBLE = [-1.3, 3.0, -1.4];
for (const n of [19, 20, 21, 22, 23]) { const s = S(n); const S0 = s.start_override;
  for (const e of eq(s, 'oak6ribbon')) { e.top = BAUBLE; e.len = e.len.map(([t, v]) => [t, v > 0.4 ? 0.34 : v]); if (e.rollScale) e.rollScale = 0.9; if (n === 20) e.len = [[0, 0.22]]; }
  for (const e of eq(s, 'oak6bow')) { e.bowAt = BAUBLE; e.size = 0.55; e.ball = 0.07; } }
{ // 20: the bunny folds the thread in both paws
  const s = S(20); const l = actor(s, LEO), b = actor(s, BUN), h = actor(s, HOL); l.pos = [0.12, 0, -0.9]; l.rot = [0, -1.57, 0]; b.pos = [-0.45, 0, -0.9]; b.rot = [0, 1.57, 0]; h.pos = [-1.0, 0, -1.25]; h.rot = [0, 0.3, 0]; }
{ // 21: the bunny hands the thread to Leo (right hand to right hand), Holly smiles
  const s = S(21); const l = actor(s, LEO), b = actor(s, BUN), h = actor(s, HOL);
  l.pos = [0.12, 0, -0.9]; l.rot = [0, -1.57, 0]; b.pos = [-0.45, 0, -0.9]; b.rot = [0, 1.57, 0]; h.pos = [-1.0, 0, -1.25]; h.rot = [0, 0.3, 0];
  const r = eq(s, 'oak6ribbon')[0]; const ia = s.actors.indexOf(b), il = s.actors.indexOf(l); r.A = [{ from: -999, actor: ia, hand: 'r', off: [0, 0.02, 0.03] }]; r.B = [{ from: -999, actor: il, hand: 'r', off: [0, 0, 0.02] }];
  delete b.touch; delete h.touch; l.gaze = [{ t: 0, to: 0, ease: 0.9 }]; }
{ // 22: Leo and the bunny tie it over the bauble, Holly watches
  const s = S(22); const l = actor(s, LEO), b = actor(s, BUN), h = actor(s, HOL);
  l.pos = [-0.82, 0, -1.3]; l.rot = [0, -1.57, 0]; b.pos = [-0.88, 0, -0.78]; b.rot = [0, -1.57, 0]; h.pos = [-0.2, 0, -1.55]; h.rot = [0, -0.9, 0]; delete h.touch; l.gaze = [{ t: 0, to: BAUBLE, ease: 0.9 }];
  l.touch = [{ from: 0.2, to: 2.55, hand: 'right', p: BAUBLE.map((v, i) => (i === 0 ? v + 0.06 : v)), short: 0.9 }]; b.touch = [{ from: 0.2, to: 2.55, hand: 'right', p: BAUBLE, short: 0.9 }];
  const r = eq(s, 'oak6ribbon')[0]; const il = s.actors.indexOf(l), ib = s.actors.indexOf(b); r.A = [{ from: -999, actor: il, hand: 'r', off: [0, 0, 0] }]; r.B = [{ from: -999, actor: ib, hand: 'r', off: [0, 0, 0] }];
  h.gaze = [{ t: 0, to: BAUBLE, ease: 0.9 }];
  s.camera = path([P(0, [0.55, 3.1, 0.7], [-1.0, 2.95, -1.15], 42), P(3.1, [0.45, 3.1, 0.6], [-1.0, 2.95, -1.15], 40)], { dof: 0.5 }); }
for (const n of [20, 21, 23]) { const s = S(n); s.camera = n === 23 ? S(23).camera : s.camera; }
S(20).camera = path([P(0, [-0.15, 3.05, 1.2], [-0.15, 2.9, -0.9], 38), P(2.8, [-0.15, 3.05, 1.1], [-0.15, 2.9, -0.9], 36)], { dof: 0.5 });
S(21).camera = path([P(0, [-0.15, 3.05, 1.2], [-0.15, 2.9, -0.9], 38), P(2.3, [-0.15, 3.05, 1.1], [-0.15, 2.9, -0.9], 36)], { dof: 0.5 });

// ---------- 6. shots 41-43: the bunny and the robin on its head are in the picture, through the bigger, lower window ----------
for (const n of [41, 42, 43]) { const s = S(n); for (const a of s.actors) { if (a.card_id === BUN) a.pos = [-0.5, 0, 1.55]; if (a.card_id === HOL) a.pos = [0.05, 0, 1.25]; if (a.card_id === LEO) a.pos = [-1.1, 0, 1.25]; } }
S(41).camera = path([P(0, [-0.55, 3.25, 3.9], [-0.5, 3.05, 1.4], 38), P(3.7, [-0.55, 3.25, 3.6], [-0.5, 3.05, 1.4], 36)], { dof: 0.8 });
S(42).camera = path([P(0, [-0.5, 3.2, 3.7], [-0.5, 3.1, 1.4], 36), P(3.34, [-0.5, 3.2, 3.1], [-0.5, 3.1, 1.4], 32)], { dof: 0.8 });
{ const k = S(43).camera.path6; k[0] = P(0, [-0.55, 3.25, 3.0], [-0.45, 3.05, 1.4], 40); }

for (const s of shots) for (const e of eq(s, 'oak6robin')) for (const k of e.keys || []) if (Math.abs(k.p[1] - 3.0) < 0.06) k.p[1] = num(k.p[1] - 0.34);
for (const n of [41, 42, 43]) { const s = S(n); const ib = s.actors.findIndex((a) => a.card_id === BUN); for (const e of eq(s, 'oak6robin')) { e.size = 1.15; if (e.perch) e.perch = e.perch.map((q) => ({ ...q, actor: ib })); } }
// ---------- 6b. the children walk back in through the door during shot 12 (door at about 1.08, 1.64) and on into the room in shot 13 ----------
{ const dur12 = S(12).end_override - S(12).start_override; for (const [id, end] of [[HOL, [0.75, 0, 0.85]], [LEO, [1.0, 0, 1.0]]]) { const a = actor(S(12), id); a.motion = { type: 'path', to: end, start: 0.15, end: dur12 }; a.rot = [0, -2.3, 0]; }
  for (const [id, start, end] of [[HOL, [0.75, 0, 0.85], [-0.45, 0, -0.95]], [LEO, [1.0, 0, 1.0], [0.7, 0, -1.05]]]) { const a = actor(S(13), id); a.pos = start; a.motion = { type: 'path', to: end, start: 0.1, end: 2.7 }; a.rot = [0, 0.7, 0]; } }
// ---------- 7. continuity: a shot starts where the previous one ended; short differences are snapped at the cut, longer ones are walked ----------
const last = {}; const log = []; const VILL = new Set([DAD, MOM, GIRL, BOY, KIT]);
const endOf = (a) => (a.motion?.to ? [...a.motion.to] : [...a.pos]);
shots.forEach((s, i) => { const n = i + 1; const dur = s.end_override - s.start_override; const prev = i ? shots[i - 1] : null;
  if (prev && n !== 13) for (const a of s.actors) { if (VILL.has(a.card_id)) continue; const pa = prev.actors.find((x) => x.card_id === a.card_id); if (!pa) continue; const was = endOf(pa); const d = Math.hypot(a.pos[0] - was[0], a.pos[2] - was[2]);
    if (d > 0.02 && d <= 0.6) { a.pos = [...was]; log.push(n + ': ' + a.card_id + ' snapped ' + d.toFixed(2)); }
    else if (d > 0.6 && d < 3.2 && !a.motion) { a.motion = { type: 'path', to: [...a.pos], start: 0.05, end: Math.round(Math.min(dur - 0.3, Math.max(1.0, d / 0.9)) * 100) / 100 }; a.pos = [...was]; log.push(n + ': ' + a.card_id + ' walks ' + d.toFixed(2) + ' m in'); } } });
console.log(log.join('; '));
// ---------- 8. the village: a real family (Glow Daddy, Mommy, Girl, Boy) walks the lane, a kitten sits by the lamp ----------
// the lane itself runs under the village houses, so the family strolls on an open snow track round the compound (radius 9) in front of the gate
const LANE = [-0.5, -0.32, -0.14, 0.04, 0.22, 0.4, 0.58, 0.76, 0.94, 1.12, 1.3].map((a) => [num(0 + 9 * Math.sin(a)), num(-1.2 + 9 * Math.cos(a))]); const SEG = LANE.slice(1).map((b, k) => { const a = LANE[k]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, l, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; }); const TOT = SEG.reduce((t, q) => t + q.l, 0);
const lanePos = (s, lat) => { let r = s; for (const q of SEG) { if (r <= q.l) { const f = r / q.l; return [q.a[0] + (q.b[0] - q.a[0]) * f - q.d[1] * lat, q.a[1] + (q.b[1] - q.a[1]) * f + q.d[0] * lat]; } r -= q.l; } return [...LANE.at(-1)]; };
const ping = (u) => { const m = ((u % (2 * TOT)) + 2 * TOT) % (2 * TOT); return m <= TOT ? m : 2 * TOT - m; }; // distance along the lane; turns at the ends
const WALK = [{ c: DAD, sc: 0.82, lead: 1.6, lat: -0.42 }, { c: MOM, sc: 0.76, lead: 1.6, lat: 0.42 }, { c: GIRL, sc: 0.56, lead: 0.5, lat: -0.35 }, { c: BOY, sc: 0.52, lead: 0.0, lat: 0.35 }];
const SPEED = 0.8, PH = 3.0; const SHOW = new Set([1, 2, 6, 7, 8, 9, 10, 11, 12, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 39, 40, 41, 42, 43]);
shots.forEach((s, i) => { const n = i + 1; if (!SHOW.has(n)) return; const S0 = s.start_override, E0 = s.end_override;
  for (const w of WALK) { const dist = (T) => ping(PH + w.lead + SPEED * T); let a0 = dist(S0), a1 = dist(E0);
    // the lane turns at its ends: if the walk turns inside this shot, stop at the turning point for the rest of it
    const dirAt = (T) => (((PH + w.lead + SPEED * T) % (2 * TOT) + 2 * TOT) % (2 * TOT) <= TOT ? 1 : -1); const d0 = dirAt(S0);
    if (dirAt(E0) !== d0 || Math.abs(a1 - a0) < SPEED * (E0 - S0) - 0.05) a1 = d0 > 0 ? TOT : 0;
    const p0 = lanePos(a0, w.lat), p1 = lanePos(a1, w.lat); const moving = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 0.3; const ry = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
    s.actors.push({ card_id: w.c, pos: [num(p0[0]), 0, num(p0[1])], scale: w.sc, rot: [0, num(moving ? ry : (d0 > 0 ? 0.9 : -2.2)), 0], sing5: false, warm: true, ...(moving ? { motion: { type: 'path', to: [num(p1[0]), 0, num(p1[1])], start: 0, end: num(E0 - S0) } } : {}) }); }
  s.actors.push({ card_id: KIT, pos: [5.9, 0, 6.6], scale: 0.5, rot: [0, -2.3, 0], sing5: false }); });

// ---------- write ----------
fs.writeFileSync('projects/ep05-orange-peel-prayer-hq/shots-v3-built.json', JSON.stringify(shots.map((s) => ({ n: s.position, t: s.title })), null, 0));
const cols = ['episode_id', 'position', 'title', 'line_from', 'line_to', 'start_override', 'end_override', 'setting', 'actors', 'camera', 'lighting', 'notes', 'created_at'];
db.exec('BEGIN'); db.prepare('DELETE FROM main.scene_shots WHERE episode_id=5').run();
for (const r of shots) { const row = { ...r }; for (const k of ['setting', 'actors', 'camera', 'lighting']) row[k] = JSON.stringify(row[k]); db.prepare(`INSERT INTO main.scene_shots (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map((c) => row[c])); }
db.exec('COMMIT'); console.log('wrote', shots.length, 'shots');
