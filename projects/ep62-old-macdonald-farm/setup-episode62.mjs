// Creates episode 62 "Old MacDonald Had a Farm": the user's song (untouched), lyrics and line timing, look settings. Safe to run once.
// Uses the already-running studio server (no restart: PROC-12). Line timing is NOT approved here.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = process.env.STUDIO_URL || 'http://localhost:5198';
const root = new URL('../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root), { readOnly: true });
if (db.prepare('select id from episodes where id=62').get()) { console.log('episode 62 already exists'); process.exit(0); }
const mx = db.prepare('select max(id) m from episodes').get().m; if (mx !== 61) throw new Error(`expected max episode id 61, got ${mx}`);
db.close();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('POST', '/api/episodes', { title: 'Old MacDonald Had a Farm', language: 'en', theme: 'A day round MacDonald\'s farm: three children meet cow, duck, pig, sheep, horse and dog, learn the gentle thank-you touch, and wave goodbye with a promise to come back.', learning_goals: 'Animal names and sounds, copy-along actions, gentle touch, sharing and friendship, waving goodbye.', target_duration: 208, cast: [] });
console.log('episode', ep.id);
if (ep.id !== 62) throw new Error(`expected episode 62, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('storage/media/songs/Old McDonald had a farm.mp3', root))], { type: 'audio/mpeg' }), 'Old_McDonald_had_a_farm.mp3');
const up = await (await fetch(`${BASE}/api/episodes/62/audio`, { method: 'POST', body: fd })).json();
console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/62/master', { asset_id: up[0].id });
const T = JSON.parse(fs.readFileSync(new URL('music/timing.json', import.meta.url)));
const lines = []; const sections = [];
for (const s of T.sections) if (s.lines.length) { const sec = { label: s.label, type: 'verse', lines: [] }; for (const l of s.lines) { sec.lines.push({ ta: '', en: l.text, cue: '' }); lines.push({ i: lines.length, start: l.start, end: l.end }); } sections.push(sec); }
const ly = await j('POST', '/api/episodes/62/lyrics', { title: 'Old MacDonald Had a Farm', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/62/timing', { lines });
await j('PUT', '/api/episodes/62/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Old MacDonald Had a Farm', end_text: 'See you again!', hq: true, end_seconds: 3.4, title_seconds: 4 });
const d2 = new DatabaseSync(new URL('storage/studio.sqlite', root), { readOnly: true });
console.log(JSON.stringify(d2.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=62').get()), 'lines', lines.length);
