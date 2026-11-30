// Reuse the version 3 children (cards 97, 98) in episode 24, upload the song and save the measured timing. Run once.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175', EP = 24;
const { one, run, all } = await import('../../server/src/db.js');
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
for (const [src, name] of [[97, 'Holly'], [98, 'Little Leo']]) {
  if (one('SELECT id FROM asset_cards WHERE episode_id=? AND name=?', EP, name)) continue;
  const { id, ...c } = one('SELECT * FROM asset_cards WHERE id=?', src);
  const row = { ...c, episode_id: EP, name, job_id: null, usages: '[]' }; const k = Object.keys(row);
  const nid = Number(run(`INSERT INTO asset_cards (${k}) VALUES (${k.map(() => '?')})`, ...k.map((x) => row[x])).lastInsertRowid);
  for (const r of all('SELECT * FROM card_revisions WHERE card_id=? ORDER BY id', src)) { const { id: rid, ...q } = r; const kk = Object.keys(q); const x = { ...q, card_id: nid }; const n = Number(run(`INSERT INTO card_revisions (${kk}) VALUES (${kk.map(() => '?')})`, ...kk.map((y) => x[y])).lastInsertRowid); if (c.revision_id === rid) run('UPDATE asset_cards SET revision_id=? WHERE id=?', n, nid); }
  console.log(name, nid);
}
const t = JSON.parse(fs.readFileSync(path.join(DIR, 'music/timing.json'), 'utf8'));
const ep = await call('GET', `/api/episodes/${EP}`);
if (!ep.master_audio_id) {
  await call('POST', '/api/lyrics/37/approve');
  const fd = new FormData(); fd.append('category', 'song'); fd.append('label', 'Orange Peel Prayer (user-supplied)'); fd.append('source', 'import');
  fd.append('files', new Blob([fs.readFileSync(path.join(DIR, '../../assets/songs/Orange Peel Prayer.mp3'))], { type: 'audio/mpeg' }), 'Orange Peel Prayer.mp3');
  const up = await (await fetch(`${B}/api/episodes/${EP}/audio`, { method: 'POST', body: fd })).json(); const aid = up[0].id;
  await call('POST', `/api/assets/${aid}/approve`); await call('POST', `/api/episodes/${EP}/master`, { asset_id: aid });
  await call('PUT', `/api/episodes/${EP}/timing`, { lines: t.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
  await call('POST', `/api/episodes/${EP}/timing/approve`);
  console.log('audio', aid, 'timing saved');
}
