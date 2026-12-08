// Ep 5: 4K v2, from the user's feedback on the first 4K (7 Dec 2026): eyes open; clean singing mouth (no jaw drop); the ribbon scene
// redone as a ready-tied bow that is carried and placed by hand; robin on top of the side table, not inside it; no doorway floor
// flicker; whiter light. Applies on top of shots-v6-backup.json (the delivered first 4K), written on the first run.
// usage (from the repo root): node projects/ep05-orange-peel-prayer-hq/build-v7.mjs
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const DIR = 'projects/ep05-orange-peel-prayer-hq'; const db = new DatabaseSync('storage/studio.sqlite'); const BACK = `${DIR}/shots-v6-backup.json`;
if (!fs.existsSync(BACK)) fs.writeFileSync(BACK, JSON.stringify(db.prepare('SELECT * FROM scene_shots WHERE episode_id=5 ORDER BY position').all()));
const shots = JSON.parse(fs.readFileSync(BACK, 'utf8')).map((r) => { const s = { ...r }; for (const k of ['setting', 'actors', 'camera', 'lighting']) s[k] = JSON.parse(s[k]); return s; });
const BUN = 204, HOL = 205, LEO = 206;
const S = (n) => shots[n - 1]; const A = (n, id) => S(n).actors.find((a) => a.card_id === id); const I = (n, id) => S(n).actors.findIndex((a) => a.card_id === id);

// 1, 2: eyes open; mouths without the jaw drop
for (const s of shots) for (const a of s.actors) if (a.card_id === HOL || a.card_id === LEO) { a.eyes9 = true; if (a.toon === 'holly7') a.toon = 'holly9'; if (a.toon === 'sunny7') a.toon = 'sunny9'; }
// one closed-eye moment is kept, on "warm inside"
{ const h = A(41, HOL); h.close9 = [[2.0, 3.0]]; h.mood = [...(h.mood || []), { m: 'joy', t: 2.0, dur: 1.0 }]; }

// 6: whiter light (the dusk sky stays; lamps and sun are near white, no warm grade on top)
for (const s of shots) {
  const L = s.lighting; Object.assign(L.grade, { temp: 0.0, exposure: 1.12, sat: 1.12, shadows: '#2A2844', highlights: '#FFFFFF' });
  L.cine.hemi.sky = '#F0F4FF'; L.cine.hemi.ground = '#B4ACAC'; L.cine.sun.color = '#FFF7F0'; L.cine.rim.color = '#EAF0FF';
}

const BOW = [-1.19, 3.08, -1.34];
shots.forEach((s, k) => {
  const n = k + 1;
  for (const e of s.setting.equipment) {
    if (e.type === 'oak6house') { e.floor9 = true; e.pale9 = true; } // 5: doorway floor flicker
    if (e.type === 'oak6robin') for (const q of e.keys) if (q.p[0] === 0.25 && q.p[2] === 2.12) q.p[1] = 3.02; // 4: on the table top
  }
  // 3: no stretched ribbon strip anywhere; the bow exists only from the moment the bunny brings it
  s.setting.equipment = s.setting.equipment.filter((e) => e.type !== 'oak6ribbon' && !(e.type === 'oak6bow' && n < 20));
  for (const e of s.setting.equipment) if (e.type === 'oak6bow') { Object.assign(e, { v9: true, size: 1.05, bowAt: BOW, at: -999, dur: 0.1, yaw9: 0.2 }); delete e.ball; if (n >= 23) e.place9 = { at: -999, dur: 0.1 }; }
});
const bow = (n) => S(n).setting.equipment.find((e) => e.type === 'oak6bow');
const hold = (x, z, y, from = 0, to = 60) => [{ from, to, hand: 'right', self: [x, y, z], short: 0.9 }, { from, to, hand: 'left', self: [-x, y, z], short: 0.9 }];

// 20: the bunny walks in holding the bow in both paws
bow(20).carry9 = [{ from: 0, actor: I(20, BUN) }];
// 21: Leo steps up to the bunny and takes it
{ const L = A(21, LEO); L.pos = [0.2, 0, -0.82]; L.rot = [0, -1.4, 0];
  L.touch = hold(0.1, 0.4, 0.5, 0.45); L.gaze = [{ t: 0, to: I(21, BUN), ease: 0.9 }];
  A(21, BUN).touch = hold(0.17, 0.3, 0.42, 0, 1.5);
  bow(21).carry9 = [{ from: 0, actor: I(21, BUN) }, { from: 1.15, actor: I(21, LEO), blend: 0.4, off: [-0.06, 0.03, 0.21] }]; }
// 22: Leo holds it, reaches to the tree, places it and lets go
{ const L = A(22, LEO); L.pos = [-0.73, 0, -1.42]; L.rot = [0, -1.33, 0]; delete L.motion; delete L.endYaw9; delete L.turn9;
  L.touch = [...hold(0.1, 0.34, 0.52, 0, 0.7),
    { from: 0.7, to: 2.35, hand: 'right', p: [-0.98, 3.05, -1.5], short: 0.95 }, { from: 0.7, to: 2.35, hand: 'left', p: [-0.95, 3.04, -1.41], short: 0.95 }];
  bow(22).carry9 = [{ from: 0, actor: I(22, LEO), off: [-0.13, 0.03, 0.2] }]; bow(22).place9 = { at: 1.4, dur: 0.4 }; }

// 22: lens nearer the front of the bow, so the placed bow does not cover Leo's face
S(22).camera.path6 = [{ t: 0, eye: [-1.06, 3.5, 0.42], look: [-0.66, 2.97, -1.38], fov: 50 }, { t: 3.18, eye: [-1.04, 3.46, 0.26], look: [-0.68, 2.98, -1.4], fov: 49 }];

A(22, HOL).pos = [0.34, 0, -1.34]; A(22, BUN).pos = [-0.14, 0, -0.55];

const cols = ['episode_id', 'position', 'title', 'line_from', 'line_to', 'start_override', 'end_override', 'setting', 'actors', 'camera', 'lighting', 'notes', 'created_at'];
db.exec('BEGIN'); db.prepare('DELETE FROM scene_shots WHERE episode_id=5').run();
for (const r of shots) { const row = { ...r }; for (const k of ['setting', 'actors', 'camera', 'lighting']) row[k] = JSON.stringify(row[k]); db.prepare(`INSERT INTO scene_shots (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map((c) => row[c])); }
db.exec('COMMIT'); console.log('wrote', shots.length, 'shots');
