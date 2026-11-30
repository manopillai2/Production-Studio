// Make the two cinematic copies of "My Little Home" (episode 18): same lyrics, song, timing and character/prop cards
// (their rigs and clips come along through the My World items). Episode 18 itself is only read. Safe to re-run.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '..', '..', '..');
const db = new DatabaseSync(path.join(ROOT, 'storage', 'studio.sqlite'));
const one = (s, ...p) => db.prepare(s).get(...p);
const all = (s, ...p) => db.prepare(s).all(...p);
const run = (s, ...p) => db.prepare(s).run(...p);
const SRC = 18;
const insert = (table, row) => { const cols = Object.keys(row).filter((k) => !['id', 'created_at', 'updated_at'].includes(k)); return Number(run(`INSERT INTO ${table}(${cols.join(',')}) VALUES(${cols.map(() => '?').join(',')})`, ...cols.map((k) => row[k])).lastInsertRowid); };
const out = {};
for (const [key, number, title] of [['golden', 8, 'My Little Home – Golden Day'], ['starlight', 9, 'My Little Home – Starlight Show']]) {
  let ep = one('SELECT * FROM episodes WHERE title=?', title);
  if (!ep) {
    const src = one('SELECT * FROM episodes WHERE id=?', SRC);
    db.exec('BEGIN');
    try {
      const id = insert('episodes', { ...src, number, title, notes: `Cinematic version of project 7 (episode ${SRC}). No new generations.`, review_flags: '{}', director: '{}' });
      const lyId = insert('lyrics', { ...one('SELECT * FROM lyrics WHERE id=?', src.approved_lyrics_id), episode_id: id });
      const au = one('SELECT * FROM assets WHERE id=?', src.master_audio_id);
      const rel = `episode/${id}/${path.basename(au.file_path)}`;
      fs.mkdirSync(path.join(ROOT, 'storage', 'media', 'episode', String(id)), { recursive: true });
      fs.copyFileSync(path.join(ROOT, 'storage', 'media', au.file_path), path.join(ROOT, 'storage', 'media', rel));
      const auId = insert('assets', { ...au, owner_id: id, file_path: rel });
      const timing = JSON.parse(src.timing || '{}'); timing.lyrics_id = lyId; timing.audio_id = auId;
      run('UPDATE episodes SET approved_lyrics_id=?, master_audio_id=?, timing=? WHERE id=?', lyId, auId, JSON.stringify(timing), id);
      for (const c of all('SELECT * FROM asset_cards WHERE episode_id=? ORDER BY id', SRC)) insert('asset_cards', { ...c, episode_id: id, job_id: null });
      for (const c of all('SELECT * FROM episode_cast WHERE episode_id=?', SRC)) run('INSERT OR IGNORE INTO episode_cast(episode_id,item_id,version_id) VALUES(?,?,?)', id, c.item_id, c.version_id);
      db.exec('COMMIT'); ep = one('SELECT * FROM episodes WHERE id=?', id);
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  }
  const cards = Object.fromEntries(all('SELECT id,name FROM asset_cards WHERE episode_id=?', ep.id).map((c) => [c.name, c.id]));
  out[key] = { episode: ep.id, cards: { mommy: cards.Mommy, leo: cards['Little Leo'], sofa: cards.Sofa, bed: cards.Bed, teddy: cards['Teddy Bear'], plant: cards['Potted Plant'], fruit: cards['Fruit Bowl'] } };
}
fs.writeFileSync(path.join(DIR, 'episodes.json'), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
