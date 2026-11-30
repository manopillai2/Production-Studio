// Rework of "What's Beneath the Christmas Tree?" version 3 (episode 23 stays as delivered): closer framing, faces to the
// viewer, channel package. Makes a duplicate once, writes direction-v4.mjs from direction-v3.mjs and runs it. usage: node version4.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175'; const STATE = path.join(DIR, 'state-v4.json');
const { one, run } = await import('../../server/src/db.js');
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const S = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const TITLE = 'What’s Beneath the Christmas Tree?';
if (!S.episode) { S.episode = (await call('POST', '/api/episodes/23/duplicate')).id; fs.writeFileSync(STATE, JSON.stringify(S, null, 1)); }
run('UPDATE episodes SET title=?, notes=? WHERE id=?', `${TITLE} (version 4)`, 'Rework of version 3 (episode 23): closer framing, faces to the viewer, channel package. Notes: projects/ep21-23-christmas-tree/.', S.episode);
const ids = Object.fromEntries([97, 98, 99, 100].map((old) => { const name = one('SELECT name FROM asset_cards WHERE id=?', old).name; return [old, one('SELECT id FROM asset_cards WHERE episode_id=? AND name=? ORDER BY id DESC', S.episode, name).id]; }));

let s = fs.readFileSync(path.join(DIR, 'direction-v3.mjs'), 'utf8').split(String.fromCharCode(13)).join('');
const ed = (a, b, all = false) => { if (!s.includes(a)) throw new Error('missing: ' + a.slice(0, 90)); s = all ? s.split(a).join(b) : s.replace(a, () => b); };
ed('EP = 23;', `EP = ${S.episode};`);
// the new project has its own cards
ed('person(97,', `person(${ids[97]},`); ed('person(98,', `person(${ids[98]},`); ed('card_id: 99, pos', `card_id: ${ids[99]}, pos`); ed('card_id: 100, pos', `card_id: ${ids[100]}, pos`); ed('a.card_id === 99) a.alive', `a.card_id === ${ids[99]}) a.alive`); ed('a.card_id === 99); // gaze', `a.card_id === ${ids[99]}); // gaze`);
// closer framing: faces are what a small child looks at (only shots with people; the train ride keeps its room)
ed('// guard: a name left in a gaze list', `for (const s of shots) if (s !== shots.at(-1) && s.actors.some((a) => a.toon) && !/train|goodnight/i.test(s.title)) for (const k of s.camera.keys) { k.zoom = r2((k.zoom ?? 1) * (/gazes up|Can you tell|inside\?|what is that sound/i.test(s.title) ? 1.0 : 0.88)); }
for (const s of shots) if (/Stroke the kitten|Sleepy kitten, sweet goodnight/.test(s.title)) { const boy = s.actors.find((a) => a.toon === 'leo'); const cat = s.actors.find((a) => a.card_id !== undefined && !a.toon && a.scale === 0.34); if (boy && cat) { const dx = boy.pos[0] - cat.pos[0], dz = boy.pos[2] - cat.pos[2], d = Math.hypot(dx, dz) || 1; boy.pos = [r2(boy.pos[0] + dx / d * 0.07), boy.pos[1], r2(boy.pos[2] + dz / d * 0.07)]; } }
// guard: a name left in a gaze list`);
ed('// guard: a name left in a gaze list', `// slower head turns where the check measured about 300 degrees a second
for (const s of shots) if (/Look, another present|Peek around/.test(s.title)) for (const a of s.actors) for (const k of a.gaze || []) k.ease = 1.4;
// guard: a name left in a gaze list`);
ed('title_seconds: 1.8,', "title_seconds: 4, watermark: true, lettering: 'brand',");
fs.writeFileSync(path.join(DIR, 'direction-v4.mjs'), s);
execFileSync(process.execPath, [path.join(DIR, 'direction-v4.mjs')], { stdio: 'inherit' });
console.log('episode', S.episode);
