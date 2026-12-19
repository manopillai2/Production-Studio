// Creates episode 64 "Twinkle Twinkle": the user's song (untouched), lyrics and line timing, look settings. Safe to run once.
// Uses the already-running studio server (no restart: PROC-12). Waits (throws) until max episode id is 63, so ids stay in step with the folders.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = process.env.STUDIO_URL || 'http://localhost:5198';
const root = new URL('../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root), { readOnly: true });
if (db.prepare('select id from episodes where id=64').get()) { console.log('episode 64 already exists'); process.exit(0); }
const mx = db.prepare('select max(id) m from episodes').get().m; if (mx !== 63) throw new Error(`expected max episode id 63, got ${mx}`);
db.close();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('POST', '/api/episodes', { title: 'Twinkle Twinkle', language: 'en', theme: 'A toddler makes a goodnight round of the garden with Granny watching from a moon nest: the first star, tucking in Baby Bunny, counting three fireflies, singing the bunny to sleep, a wish on the star, and falling asleep.', learning_goals: 'Counting 1-2-3, star, moon, clouds, flowers closing, bedtime routine, caring for someone smaller, near and far, saying goodnight.', target_duration: 252, cast: [] });
console.log('episode', ep.id);
if (ep.id !== 64) throw new Error(`expected episode 64, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('storage/media/songs/Twinkle Twinkle.mp3', root))], { type: 'audio/mpeg' }), 'Twinkle_Twinkle.mp3');
const up = await (await fetch(`${BASE}/api/episodes/64/audio`, { method: 'POST', body: fd })).json();
console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/64/master', { asset_id: up[0].id });
const T = JSON.parse(fs.readFileSync(new URL('music/timing-lines.json', import.meta.url)));
const lines = []; const sections = []; let cur = null;
for (const l of T.lines) { if (!cur || cur.label !== l.section) { cur = { label: l.section, type: 'verse', lines: [] }; sections.push(cur); } cur.lines.push({ ta: '', en: l.text, cue: '' }); lines.push({ i: l.i, start: l.start, end: l.end }); }
const ly = await j('POST', '/api/episodes/64/lyrics', { title: 'Twinkle Twinkle', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/64/timing', { lines });
await j('PUT', '/api/episodes/64/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Twinkle Twinkle', end_text: 'Goodnight!', hq: true, end_seconds: 3.4, title_seconds: 4 });
const d2 = new DatabaseSync(new URL('storage/studio.sqlite', root), { readOnly: true });
console.log(JSON.stringify(d2.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=64').get()), 'lines', lines.length);
