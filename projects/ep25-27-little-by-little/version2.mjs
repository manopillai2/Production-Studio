// Version 2 of "Little by Little" in its own project: a copy of Version 1 plus the approved Christmas Kitten (reused,
// no paid calls). Version 1's project and video are not changed. Run once: node version2.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175'; const STATE = path.join(DIR, 'state.json');
const { one, run, all } = await import('../../server/src/db.js');
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const S = JSON.parse(fs.readFileSync(STATE, 'utf8'));
if (!S.episode2) {
  const ep = await call('POST', `/api/episodes/${S.episode}/duplicate`); S.episode2 = ep.id; fs.writeFileSync(STATE, JSON.stringify(S, null, 1));
  run('UPDATE episodes SET title=?, notes=? WHERE id=?', 'Little by Little, Watch It Glow! (Version 2)', 'Version 2: adds the family kitten (approved Christmas Kitten, reused; no Meshy calls). Plan and log: projects/ep25-27-little-by-little/.', ep.id);
}
const EP = S.episode2;
if (!one('SELECT id FROM asset_cards WHERE episode_id=? AND name=?', EP, 'Christmas Kitten')) {
  const src = one(`SELECT * FROM asset_cards WHERE name='Christmas Kitten' AND status='approved' ORDER BY id LIMIT 1`); const { id, ...c } = src;
  const row = { ...c, episode_id: EP, job_id: null, usages: '[]' }; const k = Object.keys(row);
  const nid = Number(run(`INSERT INTO asset_cards (${k}) VALUES (${k.map(() => '?')})`, ...k.map((x) => row[x])).lastInsertRowid);
  for (const r of all('SELECT * FROM card_revisions WHERE card_id=? ORDER BY id', id)) { const { id: rid, ...q } = r; const x = { ...q, card_id: nid }; const kk = Object.keys(x); const n = Number(run(`INSERT INTO card_revisions (${kk}) VALUES (${kk.map(() => '?')})`, ...kk.map((y) => x[y])).lastInsertRowid); if (c.revision_id === rid) run('UPDATE asset_cards SET revision_id=? WHERE id=?', n, nid); }
  console.log('kitten card', nid, 'copied from', id);
}
console.log('Version 2 project (episode id)', EP);
