// Rework of "Mira and Mango: Playground Party!" (episode 17 stays as delivered): closer on the characters, brighter
// sunset, channel package. Duplicates once, writes shotlib-v2.mjs + direction-v7.mjs and runs it.
// usage: node version2.mjs   (server on 5175)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175'; const STATE = path.join(DIR, 'state-v2.json');
const { one, run } = await import('../../server/src/db.js');
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const S = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const TITLE = 'Mira and Mango: Playground Party!';
if (!S.episode) { S.episode = (await call('POST', '/api/episodes/17/duplicate')).id; fs.writeFileSync(STATE, JSON.stringify(S, null, 1)); }
run('UPDATE episodes SET title=?, notes=? WHERE id=?', `${TITLE} (version 2)`, 'Rework of episode 17: closer, brighter, channel package. Notes: projects/ep17-playground-party/.', S.episode);
const card = (old) => { const name = one('SELECT name FROM asset_cards WHERE id=?', old).name; return one('SELECT id FROM asset_cards WHERE episode_id=? AND name=? ORDER BY id DESC', S.episode, name).id; };
const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8').split(String.fromCharCode(13)).join('');
const edit = (s, a, b) => { if (!s.includes(a)) throw new Error('missing: ' + a.slice(0, 90)); return s.replace(a, () => b); };
let lib = read('shotlib.mjs');
lib = edit(lib, 'EP = 17;', `EP = ${S.episode};`);
lib = edit(lib, 'playground: 61, candy: 62, glade: 63, ball: 64, balloon: 65, cart: 66, pinwheel: 67', ['playground:61', 'candy:62', 'glade:63', 'ball:64', 'balloon:65', 'cart:66', 'pinwheel:67'].map((p) => { const [k, v] = p.split(':'); return `${k}: ${card(Number(v))}`; }).join(', '));
fs.writeFileSync(path.join(DIR, 'shotlib-v2.mjs'), lib);
let s = read('direction.mjs');
s = edit(s, "from './shotlib.mjs';", "from './shotlib-v2.mjs';");
s = edit(s, 'const res = await replaceShots(shots);', `// closer on the characters: wide shots become full (not the opening or the end card); talking two-shots become medium
for (const [i, sh] of shots.entries()) {
  if (i < 2 || /End card/i.test(sh.title)) continue;
  if (sh.camera?.transition === 'iris') sh.camera.transition = 'cut'; // the iris holds black frames
  const c = sh.camera; if (!c) continue; const ride = sh.actors.some((a) => a.ride); const big = JSON.stringify(sh.actors).match(/jump|rollOver|twirl|skip|run|kick|slide|Balloon|kite/i);
  if (c.size === 'wide' && !/kite|balloon|slide|ladder|skipping|running/i.test(sh.title)) c.size = 'full';
  else if (c.size === 'full' && !ride && !big && !/Mango|pup|wag|jump/i.test(sh.title) && /yes|hello|close-up|nod|shake|wave/i.test(sh.title)) c.size = 'medium';
}
await call('PUT', \`/api/episodes/\${EP}/look\`, { watermark: true, lettering: 'brand', title_text: '${TITLE}', end_text: 'Bye-bye! Sing again soon!', title_seconds: 4 });
const res = await replaceShots(shots);`);
fs.writeFileSync(path.join(DIR, 'direction-v7.mjs'), s);
execFileSync(process.execPath, [path.join(DIR, 'direction-v7.mjs')], { stdio: 'inherit' });
console.log('episode', S.episode);
