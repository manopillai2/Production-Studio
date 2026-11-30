// "Bunny and Robin's Christmas": the rework of "Orange Peel Prayer" (episode 24 stays as delivered).
// Makes a duplicate project once, then writes direction-v2.mjs from direction.mjs with the review fixes and runs it.
// usage: node version2.mjs   (server on 5175)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175'; const STATE = path.join(DIR, 'state-v2.json');
const { one, run } = await import('../../server/src/db.js');
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const S = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const TITLE = 'Bunny and Robin’s Christmas';
if (!S.episode) { S.episode = (await call('POST', '/api/episodes/24/duplicate')).id; fs.writeFileSync(STATE, JSON.stringify(S, null, 1)); }
run('UPDATE episodes SET title=?, youtube_title=?, notes=? WHERE id=?', TITLE, `${TITLE} | Bunny Meadow`, 'Rework of Orange Peel Prayer (episode 24): closer framing, faces to the viewer, clearer robin, channel package. Notes: projects/ep24-orange-peel-prayer/.', S.episode);
const ids = Object.fromEntries([101, 102, 103].map((old) => { const name = one('SELECT name FROM asset_cards WHERE id=?', old).name; return [old, one('SELECT id FROM asset_cards WHERE episode_id=? AND name=? ORDER BY id DESC', S.episode, name).id]; }));

let s = fs.readFileSync(path.join(DIR, 'direction.mjs'), 'utf8').replace(/\r\n/g, '\n');
const ed = (a, b, all = false) => { if (!s.includes(a)) throw new Error('missing: ' + a.slice(0, 90)); s = all ? s.split(a).join(b) : s.replace(a, () => b); };
ed('EP = 24;', `EP = ${S.episode};`);
ed('const HOLLY = 102, LEO = 103, BUN = 101;', `const HOLLY = ${ids[102]}, LEO = ${ids[103]}, BUN = ${ids[101]};`);
// 1. a clear robin: lighter frost and fewer flakes behind the glass
ed("const room = (o = {}) => ({ type: 'wroom', window: WIN, ...o });", "const room = (o = {}) => ({ type: 'wroom', window: WIN, frost: 0.22, flakes: 55, ...o });");
ed('const ROBINBOX =', 'const TREETOP = [[1.15, 0.6, -2.0], [1.7, 1.7, -2.1]];\nconst ROBINBOX =');
// 2. closer chorus framing (bigger faces), still with the tree beside them
ed("cam([K(0, [...full('holly'), ...full('leo'), ...full('bun'), ...TREEBOX], { yaw: 0.12 * side, elev: 0.09 }), K(s1 - s0, [...full('holly'), ...full('leo'), ...full('bun'), ...TREEBOX], { yaw: 0.02 * side, elev: 0.08, zoom: 0.96 })])",
   "cam([K(0, [...waist('holly'), ...waist('leo'), ...full('bun'), ...TREETOP], { yaw: 0.2 * side, elev: 0.08 }), K(s1 - s0, [...waist('holly'), ...waist('leo'), ...full('bun')], { yaw: 0.06 * side, elev: 0.06, zoom: 0.93 })], { dof: 1.3 })");
ed("cam([K(0, [...full('holly'), ...full('leo'), ...full('bun'), ...TREEBOX], { yaw: -0.1 * side, elev: 0.07 }), K(s1 - s0, [...full('holly'), ...full('leo'), ...full('bun')], { yaw: 0.0, elev: 0.07 })])",
   "cam([K(0, [...waist('holly'), ...waist('leo'), ...full('bun')], { yaw: -0.22 * side, elev: 0.06 }), K(s1 - s0, [...waist('holly'), ...waist('leo'), ...waist('bun')], { yaw: -0.04 * side, elev: 0.05, zoom: 0.95 })], { dof: 1.4 })");
// 3. faces toward the viewer instead of backs and flat profiles
ed("leo([-0.35, 0, -1.15], { rot: [0, 0.6, 0]", "leo([-0.35, 0, -1.15], { rot: [0, 0.2, 0]");
ed("bun([0.5, 0, -0.75], { rot: [0, 0.55, 0]", "bun([0.5, 0, -0.75], { rot: [0, 0.12, 0]");
ed("holly: holly([0.5, 0, -1.35], { rot: [0, 1.5, 0]", "holly: holly([0.5, 0, -1.35], { rot: [0, 1.0, 0]");
ed("bun: bun([-0.05, 0, -1.05], { rot: [0, 1.5, 0]", "bun: bun([-0.05, 0, -1.05], { rot: [0, 0.75, 0]");
ed("holly: holly([-0.8, 0, -1.15], { rot: [0, 0.65, 0]", "holly: holly([-0.8, 0, -1.15], { rot: [0, 0.35, 0]");
ed("bun: bun([0.3, 0, -2.25], { rot: [0, -1.3, 0]", "bun: bun([0.3, 0, -2.25], { rot: [0, -0.7, 0]");
// 4. the new name
ed("title_text: 'Orange Peel Prayer'", `title_text: '${TITLE}'`);
ed('title_seconds: 2.6,', "title_seconds: 4.2, watermark: true, lettering: 'brand',");
// 5. second review: the last back views and wide shots
ed("bun: bun([-0.15, 0, -1.1], { motion: { type: 'path', to: [0.15, 0, -1.2], start: 0.3, end: 1.7 }, rot: [0, 0.9, 0]", "bun: bun([-0.15, 0, -1.1], { motion: { type: 'path', to: [0.15, 0, -1.2], start: 0.3, end: 1.7 }, rot: [0, 0.3, 0], face_travel: false");
ed("bun: bun([-0.05, 0, -1.05], { rot: [0, 0.75, 0]", "bun: bun([-0.05, 0, -1.05], { rot: [0, 0.2, 0]");
ed("bun: bun([0.3, 0, -2.25], { rot: [0, -0.7, 0]", "bun: bun([0.3, 0, -2.25], { rot: [0, 0.15, 0]");
ed("cam([K(0, [...full('leo'), ...full('bun'), ...TREEBOX], { yaw: -0.2 * side, elev: 0.04 }), K(s1 - s0, [...full('leo'), ...full('bun'), ...TREEBOX], { yaw: -0.1 * side, elev: 0.05, zoom: 0.95 })], { dof: 0.8 })",
   "cam([K(0, [...waist('leo'), ...full('bun'), ...TREETOP], { yaw: -0.2 * side, elev: 0.04 }), K(s1 - s0, [...waist('leo'), ...full('bun'), ...TREETOP], { yaw: -0.1 * side, elev: 0.04, zoom: 0.93 })], { dof: 1.2 })");
ed("K(s1 - s0, [...full('holly'), ...full('leo'), ...full('bun'), ...TREEBOX, ...WINBOX], { yaw: 0.02, elev: 0.1 })", "K(s1 - s0, [...waist('holly'), ...waist('leo'), ...full('bun'), ...TREETOP], { yaw: 0.0, elev: 0.07 })");
ed("cam([K(0, [...full('holly'), ...full('leo'), ...full('bun'), ...TREEBOX], { yaw: 0.06, elev: 0.07 }),", "cam([K(0, [...waist('holly'), ...waist('leo'), ...full('bun'), ...TREETOP], { yaw: 0.06, elev: 0.06 }),");
ed("motion: { type: 'path', to: [-0.05, 0, -0.65], start: 0, end: 1.5 }", "motion: { type: 'path', to: [-0.05, 0, -0.65], start: 0, end: 1.9 }");
fs.writeFileSync(path.join(DIR, 'direction-v2.mjs'), s);
execFileSync(process.execPath, [path.join(DIR, 'direction-v2.mjs')], { stdio: 'inherit' });
console.log('episode', S.episode);
