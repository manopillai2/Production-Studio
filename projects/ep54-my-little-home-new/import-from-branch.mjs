// Copy the My Little Home cast, props, lyrics and song (episode 31 of studio.branch-full.sqlite) into the live DB
// as a NEW episode. Only adds rows and files; nothing existing is changed. Safe to re-run (stops if the title exists).
// usage: node import-from-branch.mjs [--dry]   (STORAGE_DIR env = another storage root for tests)
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ST = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : path.join(ROOT, 'storage');
const DRY = process.argv.includes('--dry');
const SRC_EP = 31, TITLE = 'My Little Home (new direction)';
const src = new DatabaseSync(path.join(ROOT, 'storage', 'studio.branch-full.sqlite'), { readOnly: true });
const db = new DatabaseSync(path.join(ST, 'studio.sqlite'));
const one = (d, s, ...p) => d.prepare(s).get(...p), all = (d, s, ...p) => d.prepare(s).all(...p);
const ins = (table, row) => { const cols = Object.keys(row).filter((k) => !['id', 'created_at', 'updated_at'].includes(k)); return Number(db.prepare(`INSERT INTO ${table}(${cols.join(',')}) VALUES(${cols.map(() => '?').join(',')})`).run(...cols.map((k) => row[k])).lastInsertRowid); };
const media = (rel) => [path.join(ST, 'media', rel), path.join(ROOT, 'storage', 'media-full-original', rel), path.join(ROOT, 'storage', 'media', rel)];
const find = (rel) => media(rel).find((p) => fs.existsSync(p));
const copy = (fromRel, toRel) => { const f = find(fromRel); if (!f) throw new Error('missing media: ' + fromRel); const t = path.join(ST, 'media', toRel); if (!DRY) { fs.mkdirSync(path.dirname(t), { recursive: true }); if (!fs.existsSync(t)) fs.copyFileSync(f, t); } };
if (one(db, 'SELECT id FROM episodes WHERE title=?', TITLE)) { console.log('already imported:', one(db, 'SELECT id FROM episodes WHERE title=?', TITLE).id); process.exit(0); }
const e = one(src, 'SELECT * FROM episodes WHERE id=?', SRC_EP);
const cards = all(src, 'SELECT * FROM asset_cards WHERE episode_id=? ORDER BY id', SRC_EP);
const cast = all(src, 'SELECT * FROM episode_cast WHERE episode_id=?', SRC_EP);
const nextNumber = one(db, 'SELECT max(number)+1 n FROM episodes').n;
db.exec('BEGIN');
try {
  const epId = ins('episodes', { ...e, number: nextNumber, title: TITLE, notes: `New direction of My Little Home (song "What Is This?"). Source: episode ${SRC_EP} (Starlight Show v2) of studio.branch-full.sqlite; the old episodes are untouched.`, review_flags: '{}', director: '{}', youtube_title: '', youtube_description: '', thumbnail_path: null, master_audio_id: null, approved_lyrics_id: null });
  const lyId = ins('lyrics', { ...one(src, 'SELECT * FROM lyrics WHERE id=?', e.approved_lyrics_id), episode_id: epId });
  const au = one(src, 'SELECT * FROM assets WHERE id=?', e.master_audio_id);
  const auRel = `episode/${epId}/${path.basename(au.file_path)}`; copy(au.file_path, auRel);
  const auId = ins('assets', { ...au, owner_id: epId, file_path: auRel });
  const timing = JSON.parse(e.timing || '{}'); timing.lyrics_id = lyId; timing.audio_id = auId;
  db.prepare('UPDATE episodes SET approved_lyrics_id=?, master_audio_id=?, timing=? WHERE id=?').run(lyId, auId, JSON.stringify(timing), epId);
  const map = {};
  for (const c of cards) {
    const it = one(src, 'SELECT * FROM items WHERE id=?', c.item_id);
    const newItem = ins('items', it);
    const v = one(src, 'SELECT * FROM item_versions WHERE id=?', c.saved_version_id);
    const newVer = ins('item_versions', { ...v, item_id: newItem });
    const remap = (p) => p && p.replace(`world/${c.item_id}/`, `world/${newItem}/`);
    for (const a of all(src, "SELECT * FROM assets WHERE owner_type='version' AND owner_id=?", v.id)) { const rel = remap(a.file_path); copy(a.file_path, rel); ins('assets', { ...a, owner_id: newVer, file_path: rel }); }
    for (const p of [c.thumb_path, c.ref_image_path].filter(Boolean)) { try { copy(p, p); } catch { /* card picture is optional */ } }
    map[c.item_id] = { item: newItem, version: newVer, name: c.name };
    ins('asset_cards', { ...c, episode_id: epId, job_id: null, item_id: newItem, saved_version_id: newVer, model_path: remap(c.model_path) });
  }
  for (const k of cast) db.prepare('INSERT OR IGNORE INTO episode_cast(episode_id,item_id,version_id) VALUES(?,?,?)').run(epId, map[k.item_id].item, map[k.item_id].version);
  if (DRY) { db.exec('ROLLBACK'); console.log('DRY OK (rolled back), would create episode', nextNumber, 'with', cards.length, 'cards'); } else { db.exec('COMMIT'); console.log(JSON.stringify({ episode: epId, number: nextNumber, lyrics: lyId, audio: auId, items: map })); }
} catch (err) { try { db.exec('ROLLBACK'); } catch {} throw err; }
