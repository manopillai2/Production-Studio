// One-off: Holly (item 114 "Christmas Mommy" costume body) and Leo (item 115) with their rigs and clips, from the old-laptop snapshot into the live DB.
import { DatabaseSync } from 'node:sqlite';
const live = new DatabaseSync('storage/studio.sqlite'); live.exec(`ATTACH DATABASE 'backup-from-old-laptop/database/studio-snapshot.sqlite' AS snap`);
const q = (s, ...a) => live.prepare(s).all(...a);
live.exec('BEGIN');
for (const [item, ver] of [[114, 121], [115, 122]]) {
  if (q('SELECT id FROM main.items WHERE id=?', item).length) { console.log('item exists', item); continue; }
  const it = q('SELECT * FROM snap.items WHERE id=?', item)[0];
  live.prepare('INSERT INTO items (id,kind,name,description,notes,blender_link,created_at) VALUES (?,?,?,?,?,?,?)').run(it.id, it.kind, it.name, it.description, it.notes, it.blender_link, it.created_at);
  const v = q('SELECT * FROM snap.item_versions WHERE id=?', ver)[0];
  live.prepare('INSERT INTO item_versions (id,item_id,label,notes,status,created_at,approved_at,spec) VALUES (?,?,?,?,?,?,?,?)').run(v.id, v.item_id, v.label, v.notes, v.status, v.created_at, v.approved_at, v.spec);
  for (const a of q(`SELECT * FROM snap.assets WHERE owner_type='version' AND owner_id=?`, ver)) { const { id, ...r } = a; const c = Object.keys(r); live.prepare(`INSERT INTO assets (${c.join(',')}) VALUES (${c.map(() => '?').join(',')})`).run(...c.map((k) => r[k])); }
  console.log('imported', item, ver);
}
live.exec('COMMIT');
