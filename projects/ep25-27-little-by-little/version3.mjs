// Version 3: a copy of Version 2 that plays the user's ORIGINAL song file, unchanged (no added music, no mixing).
// Versions 1 and 2 are not changed. No paid calls. Run once: node version3.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175'; const STATE = path.join(DIR, 'state.json');
const { one, run, all } = await import('../../server/src/db.js');
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const S = JSON.parse(fs.readFileSync(STATE, 'utf8'));
if (!S.episode3) {
  const ep = await call('POST', `/api/episodes/${S.episode2}/duplicate`); S.episode3 = ep.id; fs.writeFileSync(STATE, JSON.stringify(S, null, 1));
  run('UPDATE episodes SET title=?, notes=? WHERE id=?', 'Little by Little, Watch It Glow! (Version 3)', 'Version 3: the original song file, unchanged. No Meshy calls. Plan and log: projects/ep25-27-little-by-little/.', ep.id);
}
const EP = S.episode3;
if (!one('SELECT id FROM asset_cards WHERE episode_id=? AND name=?', EP, 'Christmas Kitten')) {
  const src = one(`SELECT * FROM asset_cards WHERE name='Christmas Kitten' AND status='approved' ORDER BY id LIMIT 1`); const { id, ...c } = src;
  const row = { ...c, episode_id: EP, job_id: null, usages: '[]' }; const k = Object.keys(row);
  const nid = Number(run(`INSERT INTO asset_cards (${k}) VALUES (${k.map(() => '?')})`, ...k.map((x) => row[x])).lastInsertRowid);
  for (const r of all('SELECT * FROM card_revisions WHERE card_id=? ORDER BY id', id)) { const { id: rid, ...q } = r; const x = { ...q, card_id: nid }; const kk = Object.keys(x); const n = Number(run(`INSERT INTO card_revisions (${kk}) VALUES (${kk.map(() => '?')})`, ...kk.map((y) => x[y])).lastInsertRowid); if (c.revision_id === rid) run('UPDATE asset_cards SET revision_id=? WHERE id=?', n, nid); }
  console.log('kitten card', nid, 'copied from', id);
}
console.log('Version 3 project (episode id)', EP);

// the original song, byte for byte
const D = JSON.parse(fs.readFileSync(path.join(DIR, '../../client/src/engine/glow-data.json'), 'utf8'));
if (!S.song3) {
  const fd = new FormData(); fd.append('category', 'song'); fd.append('label', 'Original song (unchanged)'); fd.append('source', 'import');
  fd.append('files', new Blob([fs.readFileSync(path.join(DIR, '../../assets/songs/Twinkle (1).mp3'))], { type: 'audio/mpeg' }), 'Twinkle (1).mp3');
  const res = await fetch(`${B}/api/episodes/${EP}/audio`, { method: 'POST', body: fd }); const up = await res.json(); if (!res.ok) throw new Error(up.error);
  await call('POST', `/api/assets/${up[0].id}/approve`); S.song3 = up[0].id; fs.writeFileSync(STATE, JSON.stringify(S, null, 1));
}
await call('POST', `/api/episodes/${EP}/master`, { asset_id: S.song3 });
await call('PUT', `/api/episodes/${EP}/timing`, { lines: D.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
await call('POST', `/api/episodes/${EP}/timing/approve`);
console.log('original song asset', S.song3);
