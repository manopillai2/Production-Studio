// Rework of "My Little Home – Starlight Show" (episode 20 stays as delivered): brighter faces, closer framing, no black
// iris frames, channel package. Duplicates once, writes starlight2.mjs from starlight.mjs and runs it.
// usage: node starlight2-make.mjs   (server on 5175)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175'; const EPS = path.join(DIR, 'episodes.json');
const { one, run } = await import('../../../server/src/db.js');
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const E = JSON.parse(fs.readFileSync(EPS, 'utf8'));
if (!E.starlight2) {
  const id = (await call('POST', '/api/episodes/20/duplicate')).id;
  const cards = Object.fromEntries(Object.entries(E.starlight.cards).map(([k, old]) => { const name = one('SELECT name FROM asset_cards WHERE id=?', old).name; return [k, one('SELECT id FROM asset_cards WHERE episode_id=? AND name=? ORDER BY id DESC', id, name).id]; }));
  E.starlight2 = { episode: id, cards }; fs.writeFileSync(EPS, JSON.stringify(E, null, 1));
  run('UPDATE episodes SET title=?, youtube_title=?, notes=? WHERE id=?', 'My Little Home – Starlight Show (version 2)', 'My Little Home | Bunny Meadow', 'Rework of episode 20: brighter, closer, no black iris frames, channel package. Notes: projects/ep18-20-my-little-home/.', id);
}
let s = fs.readFileSync(path.join(DIR, 'starlight.mjs'), 'utf8').split(String.fromCharCode(13)).join('');
const ed = (a, b) => { if (!s.includes(a)) throw new Error('missing: ' + a.slice(0, 90)); s = s.replace(a, () => b); };
ed("const { shot: baseShot, write, mom, leo, prop } = project('starlight');", "const { shot: baseShot, shots, write, mom, leo, prop } = project('starlight2');");
// brighter faces: more exposure and fill light, softer edges (the story light stays moonlit)
ed('exposure: 1.06', 'exposure: 1.2'); ed('vignette: 0.36, bloom: 0.6', 'vignette: 0.24, bloom: 0.5');
ed("ground: '#6a4a68', i: 0.74", "ground: '#8a6a80', i: 1.0"); ed("sun: { color: '#c4d0ff', i: 1.15", "sun: { color: '#e0e4ff', i: 1.55");
ed("ground: '#6a4048', i: 0.66", "ground: '#8a6058', i: 0.9"); ed("sun: { color: '#ffc890', i: 1.1", "sun: { color: '#ffd2a8', i: 1.45");
ed('await write({', `// closer framing, and plain cuts instead of the iris that held black frames
for (const s of shots) { s.camera.transition = 'cut'; for (const k of s.camera.keys || []) k.zoom = Math.round((k.zoom ?? 1) * (/sofa, soft and wide|Recap/.test(s.title) ? 1.02 : 0.9) * 100) / 100; }
await write({ watermark: true, lettering: 'brand', title_seconds: 4,`);
fs.writeFileSync(path.join(DIR, 'starlight2.mjs'), s);
execFileSync(process.execPath, [path.join(DIR, 'starlight2.mjs')], { stdio: 'inherit' });
console.log('episode', E.starlight2.episode);
