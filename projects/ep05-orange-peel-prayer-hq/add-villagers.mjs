// v4 (6 Dec 2026): copies existing approved, rigged studio characters (Glow Daddy/Mommy/Boy/Girl, Meadow Santa, Christmas Kitten) into episode 5 as extra cards,
// so the village can have real walking people instead of procedural figures. No generation, no paid call; the models, rigs and walking clips already exist.
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync('storage/studio.sqlite');
const src = { daddy: 169, mommy: 171, girl: 172, boy: 173, santa: 185, kitten: 174 };
const have = db.prepare("SELECT id,name FROM asset_cards WHERE episode_id=5").all(); console.log('existing ep5 cards', have.map((c) => c.id + ':' + c.name).join(', '));
const out = {};
for (const [k, id] of Object.entries(src)) {
  const r = db.prepare('SELECT * FROM asset_cards WHERE id=?').get(id); const ex = have.find((c) => c.name === r.name && c.id > 206); if (ex) { out[k] = ex.id; continue; }
  const { id: _i, ...row } = r; row.episode_id = 5; const cols = Object.keys(row);
  const info = db.prepare(`INSERT INTO asset_cards (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map((c) => row[c])); out[k] = Number(info.lastInsertRowid);
}
console.log(JSON.stringify(out));
