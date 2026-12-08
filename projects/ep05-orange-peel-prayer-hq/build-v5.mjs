// Ep 5 Orange Peel Prayer: preview v5 from the user's feedback on v4 (7 Dec 2026). Reads the v4 shots from shots-v4-backup.json
// (written on the first run, so this script can be run again) and writes episode 5. Times are shot-relative seconds.
// usage (from the repo root): node projects/ep05-orange-peel-prayer-hq/build-v5.mjs
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const DIR = 'projects/ep05-orange-peel-prayer-hq'; const db = new DatabaseSync('storage/studio.sqlite');
const BACK = `${DIR}/shots-v4-backup.json`;
if (!fs.existsSync(BACK)) fs.writeFileSync(BACK, JSON.stringify(db.prepare('SELECT * FROM scene_shots WHERE episode_id=5 ORDER BY position').all()));
const shots = JSON.parse(fs.readFileSync(BACK, 'utf8')).map((r) => { const s = { ...r }; for (const k of ['setting', 'actors', 'camera', 'lighting']) s[k] = JSON.parse(s[k]); return s; });
const BUN = 204, HOL = 205, LEO = 206; const DAD = 207, MOM = 208, GIRL = 209, BOY = 210, KIT = 212; const CAST = [BUN, HOL, LEO];
const num = (x) => Math.round(x * 100) / 100;
const S = (n) => shots[n - 1]; const A = (n, id) => S(n).actors.find((a) => a.card_id === id); const D = (n) => S(n).end_override - S(n).start_override;
const P = (t, eye, look, fov) => ({ t, eye, look, fov });
const cam = (n, e0, l0, f0, e1 = e0, l1 = l0, f1 = f0, dof = 0.5) => { S(n).camera = { preset: 'group', path6: [P(0, e0, l0, f0), P(num(D(n)), e1, l1, f1)], dof, transition: 'cut', free: true }; };
const set = (n, id, o) => { const a = A(n, id); if (!a) throw new Error(`shot ${n}: card ${id} missing`); for (const [k, v] of Object.entries(o)) { if (v === undefined) delete a[k]; else a[k] = v; } return a; };
const add = (n, id, o) => { const had = A(n, id); if (had) return set(n, id, o); const base = shots.flatMap((s) => s.actors).find((a) => a.card_id === id);
  const keep = Object.fromEntries(Object.entries(base).filter(([k]) => ['card_id', 'scale', 'toon', 'face', 'warm', 'listen', 'sing5', 'bunny6', 'earTwitch6', 'dress8'].includes(k))); S(n).actors.push({ ...keep, ...o }); }; // appended: robin / ribbon actor indexes keep pointing at the same people
const act = (move, at, seconds, more = {}) => ({ move, at, seconds, ...more });
const self = (hand, from, to, p, more = {}) => ({ from, to, hand, self: p, short: 0.9, ...more });
const gaze = (...k) => k.map(([to, t = 0]) => ({ t, to, ease: 0.6 }));

// ---------- sets: snowman, deck gifts away from the door, shaped stockings ----------
for (const s of shots) for (const e of s.setting.equipment) { if (e.type === 'oak6rich') e.snowman9 = true; if (e.type === 'oak6world7') e.gifts9 = true; if (e.type === 'oak6xmas') e.stock9 = true; }

// ---------- 7: out through the round door, one behind the other, walking; they wave only once they stand ----------
set(7, HOL, { pos: [0.55, 0, 0.35], motion: { type: 'path', via: [[0.87, 0, 1.11], [1.02, 0, 1.6]], to: [1.3, 0, 2.7], start: 0 }, rot: [0, 0.4, 0], endYaw9: 0.8, actions: [], gaze: gaze([2, 1.6]),
  touch: [self('right', 2.1, 9, [0.27, 0.72, 0.12], { wob: { axis: [0.05, 0, 0], hz: 1.6 } })] });
set(7, LEO, { pos: [0.2, 0, -0.2], motion: { type: 'path', via: [[0.87, 0, 1.11], [1.04, 0, 1.58]], to: [1.8, 0, 2.15], start: 0.55 }, rot: [0, 0.6, 0], endYaw9: 0.7, actions: [], gaze: gaze([2, 1.8]),
  touch: [self('right', 2.2, 9, [0.27, 0.72, 0.12], { wob: { axis: [0.05, 0, 0], hz: 1.9 } })] });
cam(7, [3.3, 4.45, 5.7], [0.95, 2.9, 1.5], 38, [3.2, 4.3, 5.5], [1.1, 2.9, 1.8], 36, 0.4);

// ---------- 9: the bunny walks up, gathers and JUMPS into the basket ----------
set(9, BUN, { pos: [3.3, 0, 4.45], rot: [0, -2.9, 0], motion: { type: 'path', to: [3.22, 0, 3.8], start: 0.1 }, hop9: { at: 1.55, dur: 0.62, to: [3.15, 0.1, 3.02], h: 0.8, yaw: -2.16 }, actions: [act('sitRelax', 2.12, 30, { hold: true })], gaze: gaze([[3.15, 0.5, 3.0], 0]) });
cam(9, [5.7, 1.7, 3.15], [3.15, 0.6, 3.5], 36, [5.5, 1.65, 3.12], [3.15, 0.6, 3.42], 34, 0.4);

// ---------- 10-12: at the side railing, bending over to watch the bunny while they pull; they stay till it is up ----------
const ROPE = [2.77, 2.97, 2.76];
for (const n of [10, 11, 12]) {
  set(n, HOL, { pos: [2.2, 0, 3.05], rot: [0, 1.55, 0], motion: undefined, peek9: 8, gaze: gaze([2]), actions: [], touch: [] });
  set(n, LEO, { pos: [2.58, 0, 2.3], rot: [0, 0.6, 0], motion: undefined, peek9: 7, gaze: gaze([2]), actions: [], touch: [
    { from: 0, to: 60, hand: 'right', p: ROPE, wob: { axis: [0, 0.14, 0], hz: 0.9 }, short: 0.9 }, { from: 0, to: 60, hand: 'left', p: [2.73, 2.78, 2.74], wob: { axis: [0, -0.14, 0], hz: 0.9 }, short: 0.9 }] });
}
set(10, HOL, { touch: [self('right', 0.1, 60, [0.14, 0.56, 0.28], { wob: { axis: [0, 0.07, 0], hz: 1.4 } })] });
set(11, HOL, { touch: [{ from: 0, to: 60, hand: 'left', p: ROPE, wob: { axis: [0, 0.1, 0], hz: 0.9 }, short: 0.9 }] });
for (const t of A(12, LEO).touch) t.to = 0.8;
set(12, LEO, { actions: [act('yay', 0.95, 1.0)] }); set(12, HOL, { actions: [act('clap', 0.7, 1.2, { claps: 2 })], peek9: 8 });
cam(10, [5.7, 3.95, 4.1], [2.7, 2.35, 2.75], 42, [5.5, 3.9, 4.0], [2.7, 2.35, 2.75], 41);
cam(11, [5.1, 3.9, 3.85], [2.45, 2.9, 2.68], 32, [4.9, 3.85, 3.75], [2.45, 2.9, 2.68], 31);
cam(12, [5.5, 4.15, 4.0], [2.65, 2.7, 2.75], 38, [5.2, 4.05, 3.9], [2.65, 2.8, 2.75], 36);

// they look gently down toward the basket (a point out and below), so their faces stay visible over the rail
for (const n of [10, 11]) for (const id of [HOL, LEO]) set(n, id, { gaze: gaze([[3.7, 2.75, 3.35]]) });

// ---------- 13: the welcome is seen from inside the room (v4 began on the back of a wall) ----------
// (the children are already indoors and welcome the bunny, who walks in to them and turns to us)
set(13, HOL, { pos: [-0.45, 0, -0.95], rot: [0, 0.55, 0], motion: undefined, gaze: gaze([1], ['front', 2.4]), touch: [], actions: [act('present', 0.4, 1.9, { hand: 'left' })] });
set(13, LEO, { pos: [0.7, 0, -1.05], rot: [0, -0.45, 0], motion: undefined, gaze: gaze([1], ['front', 2.2]), touch: [], actions: [act('present', 0.7, 1.7, { hand: 'right' })] });
set(13, BUN, { pos: [0.7, 0, 0.05], rot: [0, -2.6, 0], motion: { type: 'path', to: [0.15, 0, -0.8], start: 0.2 }, endYaw9: 0.2, gaze: gaze([0], ['front', 2.3]) });
cam(13, [0.05, 3.55, 1.05], [0.1, 2.85, -0.95], 52, [0.05, 3.45, 0.85], [0.1, 2.88, -0.95], 48);

// ---------- Leo joins in (14-17) ----------
set(14, LEO, { actions: [act('present', 0.2, 1.1, { hand: 'right' })], touch: [self('left', 1.4, 9, [0.05, 0.42, 0.2])] });
set(15, LEO, { actions: [act('hop', 1.85, 0.8, { hops: 2 })] });
set(16, LEO, { actions: [act('yay', 0.15, 1.4)] });
set(17, LEO, { actions: [act('clap', 0.3, 2.3, { claps: 4 })] });

// ---------- 20-23: the ribbon and the bow: everyone faces the work ----------
set(20, HOL, { endYaw9: 0.8 }); set(20, BUN, { endYaw9: 1.15 }); set(20, LEO, { actions: [act('nod', 1.4, 1.2)] });
set(21, LEO, { touch: [{ from: 0.1, to: 60, hand: 'right', p: [0.28, 2.9, -1.1], short: 0.9 }] });
const BAUBLE = [-1.3, 3.0, -1.4];
set(22, HOL, { pos: [-1.0, 0, -1.25], motion: { type: 'path', to: [-0.02, 0, -1.72], start: 0 }, endYaw9: -1.4, gaze: gaze([BAUBLE]), touch: [], actions: [] });
set(22, LEO, { motion: { type: 'path', to: [-0.72, 0, -1.28], start: 0 }, endYaw9: -1.75, gaze: gaze([BAUBLE]), touch: [{ from: 1.7, to: 60, hand: 'right', p: [-1.22, 3.0, -1.4], wob: { axis: [0, 0.035, 0], hz: 1.5 }, short: 0.8 }] });
set(22, BUN, { motion: { type: 'path', to: [-0.45, 0, -0.82], start: 0 }, endYaw9: -2.2, gaze: gaze([BAUBLE]), touch: [] });
cam(22, [-1.72, 3.45, 0.28], [-0.7, 2.95, -1.35], 48, [-1.66, 3.42, 0.18], [-0.75, 2.95, -1.4], 45);
set(23, HOL, { pos: [-0.02, 0, -1.72], motion: { type: 'path', to: [-0.3, 0, -0.85], start: 0 }, rot: [0, -1.4, 0], endYaw9: -1.15, gaze: gaze([BAUBLE], ['front', 2.1]), actions: [act('clap', 1.8, 1.0, { claps: 2 })] });
set(23, LEO, { pos: [-0.72, 0, -1.28], motion: { type: 'path', to: [0.55, 0, -0.95], start: 0 }, rot: [0, -1.75, 0], endYaw9: -1.05, gaze: gaze([BAUBLE]), actions: [act('yay', 1.9, 0.95)] });
set(23, BUN, { endYaw9: -0.9, gaze: gaze([BAUBLE]) });
cam(23, [-1.62, 3.55, 0.42], [-0.2, 2.95, -1.2], 52, [-1.62, 3.7, 0.42], [-0.4, 3.0, -1.3], 52);

// ---------- 24-29: the robin at the window: we look in from outside, so we see the children's FACES ----------
const H_W = [-0.95, 0, 0.7], L_W = [0.1, 0, 0.9], B_W = [-0.4, 0, 0.95]; const ROB = [-0.75, 3.0, 1.9];
set(24, HOL, { motion: { type: 'path', to: H_W, start: 0.05 }, endYaw9: 0.15, gaze: gaze([ROB]) });
set(24, LEO, { motion: { type: 'path', to: L_W, start: 0.05 }, endYaw9: -0.3, gaze: gaze([ROB]) });
cam(24, [-0.55, 3.6, 4.5], [-0.5, 3.15, 1.2], 37, [-0.55, 3.55, 4.1], [-0.55, 3.1, 1.2], 35, 0.6);
add(25, HOL, { pos: H_W, rot: [0, 0.25, 0], gaze: gaze([1], [2, 1.3]), touch: [], actions: [] });
add(25, LEO, { pos: L_W, rot: [0, -0.35, 0], gaze: gaze([ROB], [0, 1.3]), actions: [], touch: [self('left', 0.7, 9, [0.27, 0.5, 0.16]), self('right', 0.7, 9, [0.27, 0.5, 0.16])] }); // a shrug: who is it?
add(25, BUN, { pos: B_W, rot: [0, -0.15, 0], gaze: gaze([ROB]) });
cam(25, [-0.45, 3.65, 4.2], [-0.45, 3.1, 1.1], 37, [-0.5, 3.6, 3.85], [-0.45, 3.1, 1.1], 36, 0.6);
set(26, HOL, { pos: H_W, rot: [0, 0.2, 0], actions: [], gaze: gaze([ROB], ['front', 1.5]), touch: [self('left', 0.8, 9, [0.05, 0.52, 0.27]), self('right', 0.8, 9, [0.05, 0.52, 0.27])] }); // "tiny": two hands close together
add(26, LEO, { pos: L_W, rot: [0, -0.35, 0], gaze: gaze([ROB]), actions: [act('point', 0.9, 1.5, { hand: 'left', points: 2, height: 'low' })] });
cam(26, [-0.15, 3.45, 3.55], [-0.55, 3.15, 1.0], 34, [-0.3, 3.4, 3.25], [-0.6, 3.15, 1.0], 33, 0.6);
set(27, HOL, { pos: H_W, rot: [0, 0.2, 0], motion: { type: 'path', to: [-0.62, 0, 0.95], start: 0.05 }, endYaw9: 0.1, gaze: gaze([ROB], ['front', 1.6]) });
add(27, LEO, { pos: L_W, rot: [0, -0.35, 0], gaze: gaze([ROB], ['front', 1.4]), actions: [act('wave', 1.2, 1.4, { hand: 'left', waves: 2 })] });
cam(27, [-1.45, 3.3, 3.45], [-0.45, 3.15, 1.0], 35, [-1.3, 3.3, 3.15], [-0.45, 3.15, 1.0], 33, 0.7);
set(28, HOL, { pos: [-0.62, 0, 0.98], rot: [0, 0.2, 0], gaze: gaze([[-0.12, 3.5, 1.76]], ['front', 2.2]) });
add(28, LEO, { pos: [-0.08, 0, 0.9], rot: [0, -0.2, 0], gaze: gaze([ROB], ['front', 1.8]), actions: [act('yay', 1.7, 1.3)] });
add(28, BUN, { pos: [-0.2, 0, 0.8], rot: [0, 0.1, 0], gaze: gaze([ROB]) });
cam(28, [-0.1, 3.55, 3.95], [-0.45, 3.2, 1.1], 37, [-0.25, 3.5, 3.55], [-0.45, 3.2, 1.1], 36, 0.6);
set(29, LEO, { pos: L_W, rot: [0, -0.3, 0] }); set(29, BUN, { pos: B_W, rot: [0, -0.1, 0] });
add(29, HOL, { pos: H_W, rot: [0, 0.25, 0], gaze: gaze([1], ['front', 1.3]) });
cam(29, [-0.75, 3.55, 4.35], [-0.45, 3.1, 1.1], 36, [-0.65, 3.5, 3.85], [-0.45, 3.1, 1.1], 35, 0.6);

// the robin sits at the left of the sill, turned to us, so it never covers a face
for (let n = 24; n <= 29; n++) for (const e of S(n).setting.equipment) if (e.type === 'oak6robin') for (const k of e.keys) { if (k.p[2] > 1.5 && k.p[1] < 2.8) { k.ry = 0.75; if (k.p[0] < -0.5) k.p[0] = num(k.p[0] - 0.28); } }

// ---------- Leo to the end ----------
cam(34, [0.15, 3.35, 1.2], [-0.4, 3.15, -1.2], 50, [0.1, 3.35, 1.1], [-0.45, 3.2, -1.25], 48, 0.7); // from the front: v4 looked past the back of Leo's head
set(34, LEO, { rot: [0, -0.45, 0], actions: [act('point', 0.7, 2.2, { hand: 'right', points: 2, height: 'high' })] });
set(35, LEO, { actions: [act('sway', 0.1, 2.1)], lean: [{ t: 0.3, a: -0.7, ease: 0.65 }, { t: 0.97, a: 0.7, ease: 0.65 }, { t: 1.65, a: -0.7, ease: 0.65 }] });
set(36, LEO, { lean: [{ t: 0.1, a: -0.8, ease: 0.7 }, { t: 0.85, a: 0.8, ease: 0.7 }] });
set(37, LEO, { actions: [act('sway', 0, 1.2)] });
set(38, LEO, { actions: [act('clap', 0.2, 3.1, { claps: 5 })] });
set(41, LEO, { actions: [act('point', 0.8, 2.4, { hand: 'right', points: 1, height: 'high' })] });
set(42, LEO, { actions: [act('wave', 0.5, 2.4, { hand: 'right', waves: 3 })] });
set(43, LEO, { actions: [act('wave', 5.5, 3.5, { hand: 'right', waves: 4 })] });

// ---------- body rules for the whole film ----------
const log = [];
shots.forEach((s, i) => { const n = i + 1;
  for (const a of s.actors) {
    if (!CAST.includes(a.card_id)) continue;
    if (a.card_id !== BUN) a.guard9 = true;
    // 1. a hand never reaches across the body: use the hand on the side the target is on
    const yaw = Number(a.rot?.[1] || 0); const left = [Math.cos(yaw), -Math.sin(yaw)];
    const hands = new Set((a.touch || []).map((t) => t.hand));
    if (!a.motion && hands.size === 1) for (const t of a.touch) {
      const tgt = t.p || (t.a != null && !t.self ? s.actors[t.a]?.pos : null); if (!tgt) continue;
      const side = (tgt[0] - a.pos[0]) * left[0] + (tgt[2] - a.pos[2]) * left[1];
      if ((t.hand === 'right' && side > 0.1) || (t.hand === 'left' && side < -0.1)) { log.push(`${n}: ${a.card_id} ${t.hand} hand swapped`); t.hand = t.hand === 'right' ? 'left' : 'right'; }
    }
    // 2. nobody glides: a full-body action starts only after the walk has ended
    if (a.motion?.type === 'path' && a.actions?.length) {
      const pts = [a.pos, ...(a.motion.via || []), a.motion.to]; const dist = pts.slice(1).reduce((t, p, j) => t + Math.hypot(p[0] - pts[j][0], p[2] - pts[j][2]), 0);
      if (dist <= 0.3) continue;
      const st = a.motion.start || 0; const arrive = st + Math.min(D(n) - st, dist / (1.1 * a.scale * 0.94)) + 0.1;
      a.actions = a.actions.filter((q) => { if (q.at >= arrive) return true; if (D(n) - arrive >= 0.7) { q.at = num(arrive); q.seconds = num(Math.min(q.seconds || 1.4, D(n) - arrive)); log.push(`${n}: ${a.card_id} ${q.move} waits for the walk (${q.at})`); return true; } log.push(`${n}: ${a.card_id} ${q.move} dropped (walking)`); return false; });
    }
  }
});

// ---------- the village family: two and two, walking in opposite directions ----------
const LANE = [-0.5, -0.32, -0.14, 0.04, 0.22, 0.4, 0.58, 0.76, 0.94, 1.12, 1.3].map((a) => [9 * Math.sin(a), -1.2 + 9 * Math.cos(a)]);
const SEG = LANE.slice(1).map((b, k) => { const a = LANE[k]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, l, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; }); const TOT = SEG.reduce((t, q) => t + q.l, 0);
const lanePos = (x, lat) => { let r = x; for (const q of SEG) { if (r <= q.l) { const f = r / q.l; return [q.a[0] + (q.b[0] - q.a[0]) * f - q.d[1] * lat, q.a[1] + (q.b[1] - q.a[1]) * f + q.d[0] * lat]; } r -= q.l; } return [...LANE.at(-1)]; };
const WALK = [{ c: DAD, sc: 0.82, ph: 5.2, v: 0.78, lat: -0.5 }, { c: BOY, sc: 0.52, ph: 4.3, v: 0.78, lat: -0.1 }, { c: MOM, sc: 0.76, ph: 2 * TOT - 7.4, v: 0.6, lat: 1.0 }, { c: GIRL, sc: 0.56, ph: 2 * TOT - 8.2, v: 0.6, lat: 1.45 }];
const wrap = (m) => ((m % (2 * TOT)) + 2 * TOT) % (2 * TOT); // 0..TOT going, TOT..2TOT coming back
shots.forEach((s, i) => { const n = i + 1; if (!s.actors.some((a) => [DAD, MOM, GIRL, BOY].includes(a.card_id))) return;
  const S0 = s.start_override, E0 = s.end_override; const eyes = (s.camera.path6 || []).map((k) => k.eye);
  s.actors = s.actors.filter((a) => ![DAD, MOM, GIRL, BOY].includes(a.card_id) || (a._drop = true, false));
  for (const w of WALK) {
    const m0 = wrap(w.ph + w.v * S0), going = m0 <= TOT; const x0 = going ? m0 : 2 * TOT - m0; const x1 = Math.min(TOT, Math.max(0, x0 + (going ? 1 : -1) * w.v * (E0 - S0)));
    const p0 = lanePos(x0, w.lat), p1 = lanePos(x1, w.lat);
    const near = eyes.some((e) => [0, 0.25, 0.5, 0.75, 1].some((f) => Math.hypot(p0[0] + (p1[0] - p0[0]) * f - e[0], p0[1] + (p1[1] - p0[1]) * f - e[2]) < 2.6));
    if (near) { log.push(`${n}: villager ${w.c} left out (too near the lens)`); continue; }
    const moving = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 0.3; const d = lanePos(Math.min(TOT, Math.max(0.01, x0 + (going ? 0.2 : -0.2))), w.lat);
    s.actors.push({ card_id: w.c, pos: [num(p0[0]), 0, num(p0[1])], scale: w.sc, rot: [0, num(Math.atan2(d[0] - p0[0], d[1] - p0[1])), 0], sing5: false, warm: true, ...(moving ? { motion: { type: 'path', to: [num(p1[0]), 0, num(p1[1])], start: 0, end: num(E0 - S0) } } : {}) });
  } });
// villagers were appended after the kitten before; keep references by index valid (they only ever point at the cast, listed first)
console.log(log.join('\n'));

const cols = ['episode_id', 'position', 'title', 'line_from', 'line_to', 'start_override', 'end_override', 'setting', 'actors', 'camera', 'lighting', 'notes', 'created_at'];
db.exec('BEGIN'); db.prepare('DELETE FROM scene_shots WHERE episode_id=5').run();
for (const r of shots) { const row = { ...r }; for (const k of ['setting', 'actors', 'camera', 'lighting']) row[k] = JSON.stringify(row[k]); db.prepare(`INSERT INTO scene_shots (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map((c) => row[c])); }
db.exec('COMMIT'); console.log('wrote', shots.length, 'shots');
