// Creates episode 68 "A Little Better Every Day": the user's song (untouched), approved lyrics and line timing, look settings. Safe to run once.
// STUDIO_URL: my own server (default http://localhost:5219).
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = process.env.STUDIO_URL || 'http://localhost:5219';
const root = new URL('../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root), { readOnly: true });
if (db.prepare('select id from episodes where id=68').get()) { console.log('episode 68 already exists'); process.exit(0); }
const mx = db.prepare('select max(id) m from episodes').get().m; if (mx !== 67) throw new Error(`expected max episode id 67, got ${mx}`);
db.close();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('POST', '/api/episodes', { title: 'A Little Better Every Day', language: 'en', theme: 'Three children and Baby Bunny fill a rainbow star board with one small good habit a day, Monday to Sunday: brush teeth, wash hands, stretch, eat well, play with balls, tidy toys, and a sleepy Sunday night, then celebrate the New Year morning in the garden.', learning_goals: 'Days of the week in order, daily habits (teeth, hands, movement, healthy food, water, tidying, sleep), counting 1-7, colours of the rainbow, small steps every day.', target_duration: 185, cast: [] });
console.log('episode', ep.id); if (ep.id !== 68) throw new Error(`expected episode 68, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('projects/ep68-a-little-better-every-day/music/song-original.mp3', root))], { type: 'audio/mpeg' }), 'A_Little_Better_Every_Day.mp3');
const up = await (await fetch(`${BASE}/api/episodes/68/audio`, { method: 'POST', body: fd })).json(); console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/68/master', { asset_id: up[0].id });
const D = JSON.parse(fs.readFileSync(new URL('client/src/engine/better67-data.json', root)));
const lines = []; const sections = []; let cur = null;
D.lines.forEach((l, i) => { if (!cur || cur.label !== l.section) { cur = { label: l.section, type: 'verse', lines: [] }; sections.push(cur); } cur.lines.push({ ta: '', en: l.text, cue: '' }); lines.push({ i, start: l.start, end: l.end }); });
const ly = await j('POST', '/api/episodes/68/lyrics', { title: 'A Little Better Every Day', sections, source: 'import' }); await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/68/timing', { lines });
const cues = [[36.22, 39.0, 1], [49.32, 52.0, 2], [62.24, 64.9, 3], [88.16, 90.8, 4], [101.06, 103.7, 5], [113.44, 115.9, 6], [123.86, 126.5, 7], [144.98, 147.4, 7]];
await j('PUT', '/api/episodes/68/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'A Little Better Every Day', end_text: 'Happy New Year!', hq: true, end_seconds: 5.6, title_seconds: 3.4, number_cues: cues });
const d2 = new DatabaseSync(new URL('storage/studio.sqlite', root), { readOnly: true });
console.log(JSON.stringify(d2.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=68').get()), 'lines', lines.length);
const look = await j('GET', '/api/episodes/68'); console.log('number_cues stored:', JSON.stringify(look.look?.number_cues || look.settings?.number_cues || 'see api'));
