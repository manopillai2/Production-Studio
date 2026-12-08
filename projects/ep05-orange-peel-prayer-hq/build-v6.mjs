// Ep 5: final fixes from the user's message of 7 Dec 2026 (face shadow band; the checks v5 had skipped). Applies on top of the
// v5 shots saved in shots-v5-backup.json (written on the first run), so it can be run again.
// usage (from the repo root): node projects/ep05-orange-peel-prayer-hq/build-v6.mjs
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const DIR = 'projects/ep05-orange-peel-prayer-hq'; const db = new DatabaseSync('storage/studio.sqlite'); const BACK = `${DIR}/shots-v5-backup.json`;
if (!fs.existsSync(BACK)) fs.writeFileSync(BACK, JSON.stringify(db.prepare('SELECT * FROM scene_shots WHERE episode_id=5 ORDER BY position').all()));
const shots = JSON.parse(fs.readFileSync(BACK, 'utf8')).map((r) => { const s = { ...r }; for (const k of ['setting', 'actors', 'camera', 'lighting']) s[k] = JSON.parse(s[k]); return s; });
const BUN = 204, HOL = 205, LEO = 206, MOM = 208, GIRL = 209, BOY = 210; const num = (x) => Math.round(x * 100) / 100;
const S = (n) => shots[n - 1]; const A = (n, id) => S(n).actors.find((a) => a.card_id === id); const D = (n) => S(n).end_override - S(n).start_override;
const gaze = (to, t) => [{ t, to, ease: 0.9 }];

// no room shadows across the children's faces; village walkers: stride fitted, mother and girl clear of the lane trees
for (const s of shots) for (const a of s.actors) {
  if (a.card_id === HOL || a.card_id === LEO) a.noShade9 = true;
  if (a.card_id === BOY) a.pace9 = 0.52; if (a.card_id === GIRL) a.pace9 = 0.75; if (a.card_id === MOM) a.pace9 = 0.85;
  if (a.card_id === MOM || a.card_id === GIRL) { const in9 = (p) => { const d = Math.hypot(p[0], p[2] + 1.2); const k = (d - 0.55) / d; return [num(p[0] * k), p[1], num((p[2] + 1.2) * k - 1.2)]; }; a.pos = in9(a.pos); if (a.motion?.to) a.motion.to = in9(a.motion.to); }
}
// 4: Leo was half hidden behind the window frame: lens nearer the window's axis
S(4).camera.path6 = [{ t: 0, eye: [-1.3, 3.65, 4.0], look: [-0.62, 3.3, 1.45], fov: 36 }, { t: num(D(4)), eye: [-1.1, 3.62, 3.65], look: [-0.62, 3.3, 1.45], fov: 34 }];
// 10-12: a hand's breadth back from the railing, so no arm goes into the rail
for (const n of [10, 11, 12]) { A(n, HOL).pos = [2.1, 0, 2.95]; A(n, LEO).pos = [2.46, 0, 2.3]; }
// 20-23: nobody walks inside the fir or the trunk. v5's short walks turned the children right round and back again (head snaps
// of 1200 deg/s), so they now stand on their marks across the cut; only the bunny walks (bringing the ribbon), turning slowly
const still = (n, id, pos, yaw) => { const x = A(n, id); x.pos = pos; x.rot = [0, yaw, 0]; delete x.motion; delete x.endYaw9; };
still(20, HOL, [-0.78, 0, -0.9], 0.8);
{ const x = A(20, BUN); x.rot = [0, -1.57, 0]; x.motion.to = [-0.22, 0, -0.74]; x.turn9 = 2; x.gaze = gaze('front', 1.4); }
still(21, HOL, [-0.78, 0, -0.9], A(21, HOL).rot[1]); A(21, BUN).pos = [-0.22, 0, -0.74];
still(22, HOL, [0.08, 0, -1.45], -1.4); still(22, BUN, [-0.18, 0, -0.55], -2.2);
{ const x = A(22, LEO); x.rot = [0, -1.75, 0]; x.turn9 = 1.8; }
still(23, HOL, [0.55, 0, -0.95], -1.15); still(23, LEO, [-0.45, 0, -0.9], -1.05); still(23, BUN, [0.08, 0, -0.55], -0.9);
for (const id of [HOL, LEO, BUN]) A(23, id).gaze = [{ t: 0, to: [-1.3, 3, -1.4], ease: 0.9 }, { t: 1.6, to: 'front', ease: 0.9 }];
// 28, 30: Leo had no room of his own (inside the bunny; against Holly)
A(28, LEO).pos = [0.16, 0, 0.9]; A(28, BUN).pos = [-0.28, 0, 0.86];
A(30, LEO).pos = [-0.8, 0, 1.06];

// last spacing from the clearance and hand checks
for (const s of shots) for (const a of s.actors) if (a.card_id === 212 && a.pos[0] === 5.9) a.pos = [6.6, 0, 7.5]; // the kitten sat on the villagers' lane
still(22, HOL, [0.56, 0, -1.55], -1.4); still(23, HOL, [0.58, 0, -0.95], -1.15);
A(28, HOL).pos = [-0.84, 0, 0.98]; A(28, LEO).pos = [0.1, 0, 0.9]; A(28, BUN).pos = [-0.38, 0, 0.86];
S(28).camera.path6 = [{ t: 0, eye: [-0.5, 3.55, 4.05], look: [-0.45, 3.18, 1.1], fov: 37 }, { t: num(D(28)), eye: [-0.52, 3.5, 3.65], look: [-0.45, 3.18, 1.1], fov: 36 }];
A(30, LEO).pos = [-0.88, 0, 1.06];
for (const n of [41, 42, 43]) { const b = A(n, BUN); b.pos = [b.pos[0], b.pos[1], 1.37]; }

for (const n of [25, 26, 27, 43]) S(n).actors = S(n).actors.filter((a) => a.card_id !== MOM && a.card_id !== GIRL); // far background: they walked into the lane trees
A(30, LEO).actions[0].hand = 'right';

for (const s of shots) for (const a of s.actors) if (a.card_id === HOL) a.fill9 = true; // mouth also moves on the two untimed words
delete A(29, HOL).sing5; // v5 added her to this shot with the 'does not sing' mark of another shot

const cols = ['episode_id', 'position', 'title', 'line_from', 'line_to', 'start_override', 'end_override', 'setting', 'actors', 'camera', 'lighting', 'notes', 'created_at'];
db.exec('BEGIN'); db.prepare('DELETE FROM scene_shots WHERE episode_id=5').run();
for (const r of shots) { const row = { ...r }; for (const k of ['setting', 'actors', 'camera', 'lighting']) row[k] = JSON.stringify(row[k]); db.prepare(`INSERT INTO scene_shots (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map((c) => row[c])); }
db.exec('COMMIT'); console.log('wrote', shots.length, 'shots');
