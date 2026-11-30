import { BRAND_LOOK } from './brand.js';
// Copy a project: song, lyrics, timing, asset cards (with their revisions) and shots. Media files are shared, never
// changed. Renders, approvals, evidence records and the creative direction belong to the original and are not copied.
import { one, all, run, tx } from './db.js';

const parse = (s, d) => { try { return JSON.parse(s); } catch { return d; } };
function insert(table, row) {
  const { id, ...rest } = row;
  const cols = Object.keys(rest);
  return Number(run(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, ...cols.map((c) => rest[c])).lastInsertRowid);
}
/** Replace every card_id (at any depth) with the copy's id. */
function remap(value, cards) {
  if (Array.isArray(value)) return value.map((v) => remap(v, cards));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, /card_id$/.test(k) && cards.has(v) ? cards.get(v) : remap(v, cards)]));
}

export function duplicateEpisode(id) {
  const ep = one('SELECT * FROM episodes WHERE id=?', id);
  if (!ep) return null;
  return tx(() => {
    const number = one('SELECT COALESCE(MAX(number),0)+1 n FROM episodes').n;
    let title = `${ep.title} (copy)`;
    for (let k = 2; one('SELECT id FROM episodes WHERE title=?', title); k++) title = `${ep.title} (copy ${k})`;
    const now = one(`SELECT datetime('now') t`).t;
    const copy = insert('episodes', { ...ep, number, title, master_audio_id: null, approved_lyrics_id: null, review_flags: '{}', created_at: now, updated_at: now });
    const ids = (table, where) => new Map(all(`SELECT * FROM ${table} WHERE ${where}`, id).map((r) => [r.id, insert(table, { ...r, ...(table === 'assets' ? { owner_id: copy } : { episode_id: copy }) })]));
    const lyrics = ids('lyrics', 'episode_id=?');
    const audio = ids('assets', `owner_type='episode' AND owner_id=?`);
    const cards = new Map();
    for (const c of all('SELECT * FROM asset_cards WHERE episode_id=?', id)) {
      const cardId = insert('asset_cards', { ...c, episode_id: copy, job_id: null, status: c.status === 'generating' ? 'draft' : c.status });
      cards.set(c.id, cardId);
      for (const r of all('SELECT * FROM card_revisions WHERE card_id=? ORDER BY id', c.id)) {
        const rev = insert('card_revisions', { ...r, card_id: cardId });
        if (c.revision_id === r.id) run('UPDATE asset_cards SET revision_id=? WHERE id=?', rev, cardId);
      }
    }
    for (const s of all('SELECT * FROM scene_shots WHERE episode_id=?', id)) {
      insert('scene_shots', { ...s, episode_id: copy, setting: JSON.stringify(remap(parse(s.setting, {}), cards)), actors: JSON.stringify(remap(parse(s.actors, []), cards)) });
    }
    for (const c of all('SELECT * FROM captions WHERE episode_id=?', id)) insert('captions', { ...c, episode_id: copy });
    for (const c of all('SELECT * FROM episode_cast WHERE episode_id=?', id)) run('INSERT INTO episode_cast(episode_id,item_id,version_id) VALUES(?,?,?)', copy, c.item_id, c.version_id);
    const timing = parse(ep.timing, {});
    if (timing.lyrics_id) timing.lyrics_id = lyrics.get(timing.lyrics_id) || timing.lyrics_id;
    if (timing.audio_id) timing.audio_id = audio.get(timing.audio_id) || timing.audio_id;
    const director = parse(ep.director, {});
    run('UPDATE episodes SET master_audio_id=?, approved_lyrics_id=?, timing=?, director=? WHERE id=?',
      audio.get(ep.master_audio_id) || null, lyrics.get(ep.approved_lyrics_id) || null, JSON.stringify(timing), JSON.stringify(director.message ? { message: director.message } : {}), copy);
    // a rework is a new video: it gets the channel's current look (the delivered original is untouched)
    run('UPDATE episodes SET look=? WHERE id=?', JSON.stringify({ ...parse(ep.look, {}), ...BRAND_LOOK }), copy);
    return copy;
  });
}
