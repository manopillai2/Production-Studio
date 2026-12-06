// One-off: bring Orange Peel Prayer (old ep 40 = Bunny and Robin V2) from the old-laptop snapshot into the live DB as a NEW episode.
import { DatabaseSync } from 'node:sqlite';
const live = new DatabaseSync('storage/studio.sqlite');
live.exec(`ATTACH DATABASE 'backup-from-old-laptop/database/studio-snapshot.sqlite' AS snap`);
const q = (s, ...a) => live.prepare(s).all(...a);
const ins = (t, row) => { const { id, ...r } = row; const c = Object.keys(r); return Number(live.prepare(`INSERT INTO ${t} (${c.join(',')}) VALUES (${c.map(() => '?').join(',')})`).run(...c.map((k) => r[k])).lastInsertRowid); };
live.exec('BEGIN');
const ep = q('SELECT * FROM snap.episodes WHERE id=40')[0];
let itemId = q('SELECT id FROM main.items WHERE id=118')[0]?.id;
let verId;
if (!itemId) {
  const it = q('SELECT * FROM snap.items WHERE id=118')[0];
  live.prepare('INSERT INTO items (id,kind,name,description,notes,blender_link,created_at) VALUES (?,?,?,?,?,?,?)').run(it.id, it.kind, it.name, it.description, it.notes, it.blender_link, it.created_at);
  itemId = 118;
  const v = q('SELECT * FROM snap.item_versions WHERE id=125')[0];
  live.prepare('INSERT INTO item_versions (id,item_id,label,notes,status,created_at,approved_at,spec) VALUES (?,?,?,?,?,?,?,?)').run(v.id, v.item_id, v.label, v.notes, v.status, v.created_at, v.approved_at, v.spec);
  for (const a of q(`SELECT * FROM snap.assets WHERE owner_type='version' AND owner_id=125`)) ins('assets', a);
}
verId = 125;
const number = q('SELECT COALESCE(MAX(number),0)+1 n FROM main.episodes')[0].n;
const look = { ...JSON.parse(q('SELECT look FROM main.episodes WHERE id=3')[0].look), title_text: 'Orange Peel Prayer', end_text: 'Merry Christmas!', hq: true };
const copy = ins('episodes', { ...ep, number, title: 'Orange Peel Prayer (Version 3 - Studio Quality)', master_audio_id: null, approved_lyrics_id: null, review_flags: '{}', look: JSON.stringify(look) });
const lyr = q('SELECT * FROM snap.lyrics WHERE id=55')[0];
const lyrId = ins('lyrics', { ...lyr, episode_id: copy });
const au = q('SELECT * FROM snap.assets WHERE id=312')[0];
const auId = ins('assets', { ...au, owner_id: copy });
live.prepare('UPDATE episodes SET master_audio_id=?, approved_lyrics_id=? WHERE id=?').run(auId, lyrId, copy);
live.prepare('INSERT INTO episode_cast (episode_id,item_id,version_id) VALUES (?,?,?)').run(copy, itemId, verId);
const cards = {};
for (const cid of [179, 180, 181]) {
  const c = q('SELECT * FROM snap.asset_cards WHERE id=?', cid)[0];
  const nid = ins('asset_cards', { ...c, episode_id: copy, job_id: null });
  cards[cid] = nid;
  for (const r of q('SELECT * FROM snap.card_revisions WHERE card_id=? ORDER BY id', cid)) {
    const rid = ins('card_revisions', { ...r, card_id: nid });
    if (c.revision_id === r.id) live.prepare('UPDATE asset_cards SET revision_id=? WHERE id=?').run(rid, nid);
  }
}
live.exec('COMMIT');
console.log(JSON.stringify({ episode: copy, number, lyrics: lyrId, audio: auId, cards }));
