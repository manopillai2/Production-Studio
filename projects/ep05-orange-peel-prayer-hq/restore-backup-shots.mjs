// User order 6 Dec 2026 ("build the preview from previous backup itself"): replace episode 5's new-design shots with the
// delivered ep 40 V7 shots from the old-laptop snapshot (Oak6 house), card ids 179/180/181 -> 204/205/206. Old shots saved first.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const db = new DatabaseSync('storage/studio.sqlite'); db.exec(`ATTACH DATABASE 'backup-from-old-laptop/database/studio-snapshot.sqlite' AS snap`);
const cur = db.prepare('SELECT * FROM main.scene_shots WHERE episode_id=5 ORDER BY position').all();
fs.writeFileSync('projects/ep05-orange-peel-prayer-hq/shots-peel5-design-backup.json', JSON.stringify(cur));
const old = db.prepare('SELECT * FROM snap.scene_shots WHERE episode_id=40 ORDER BY position').all();
const map = { 179: 204, 180: 205, 181: 206 };
db.exec('BEGIN'); db.prepare('DELETE FROM main.scene_shots WHERE episode_id=5').run();
const cols = ['episode_id', 'position', 'title', 'line_from', 'line_to', 'start_override', 'end_override', 'setting', 'actors', 'camera', 'lighting', 'notes', 'created_at'];
for (const r of old) { const row = { ...r, episode_id: 5 }; for (const k of ['setting', 'actors', 'camera', 'lighting', 'notes']) if (typeof row[k] === 'string') row[k] = row[k].replace(/"card_id":(179|180|181)\b/g, (_, n) => `"card_id":${map[n]}`);
  db.prepare(`INSERT INTO main.scene_shots (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map((c) => row[c])); }
db.exec('COMMIT'); console.log('replaced', cur.length, 'with', old.length);
