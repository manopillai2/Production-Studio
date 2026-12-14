// Creates episode 56 "Joy to the World": the user's song (untouched), lyrics and line timing, look settings. Safe to run once.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = 'http://localhost:5175';
const root = new URL('../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root));
db.exec('PRAGMA busy_timeout=8000');
if (db.prepare('select id from episodes where id=56').get()) { console.log('episode 56 already exists'); process.exit(0); }
db.prepare("update sqlite_sequence set seq=55 where name='episodes' and seq<55").run();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('POST', '/api/episodes', { title: 'Joy to the World', language: 'en', theme: "The public-domain carol Joy to the World: children, pets and all of nature welcome the newborn King, and the fields, hills and rivers echo the joy.", learning_goals: 'Singing together, echoes, fields hills and rivers, flowers growing, kindness.', target_duration: 290, cast: [] });
console.log('episode', ep.id);
if (ep.id !== 56) throw new Error(`expected episode 56, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('storage/media/songs/Joy to the World.mp3', root))], { type: 'audio/mpeg' }), 'Joy_to_the_World.mp3');
const up = await (await fetch(`${BASE}/api/episodes/56/audio`, { method: 'POST', body: fd })).json();
console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/56/master', { asset_id: up[0].id });
const T = JSON.parse(fs.readFileSync(new URL('music/timing.json', import.meta.url)));
const sections = []; for (const l of T.lines) { if (sections.at(-1)?.label !== l.section) sections.push({ label: l.section, type: 'verse', lines: [] }); sections.at(-1).lines.push({ ta: '', en: l.text, cue: '' }); }
const ly = await j('POST', '/api/episodes/56/lyrics', { title: 'Joy to the World (Isaac Watts, 1719, public domain)', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/56/timing', { lines: T.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
await j('POST', '/api/episodes/56/timing/approve', {});
await j('PUT', '/api/episodes/56/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Joy to the World', end_text: 'Joy to the World!', hq: true, end_seconds: 3.4, title_seconds: 4 });
console.log(JSON.stringify(db.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=56').get()));
