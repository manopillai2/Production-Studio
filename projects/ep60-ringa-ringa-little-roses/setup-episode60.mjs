// Creates episode 60 "Ringa Ringa Little Roses": the user's song (untouched), lyrics and line timing, look settings. Safe to run once.
// Lyrics and the song are the user's own; the line timing is NOT approved here because verse 2 lines 3-4 are estimated.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = process.env.STUDIO_URL || 'http://localhost:5198';
const root = new URL('../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root));
db.exec('PRAGMA busy_timeout=8000');
if (db.prepare('select id from episodes where id=60').get()) { console.log('episode 60 already exists'); process.exit(0); }
db.prepare("update sqlite_sequence set seq=59 where name='episodes' and seq<59").run();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('POST', '/api/episodes', { title: 'Ringa Ringa Little Roses', language: 'en', theme: 'A shy new friend joins the ring game in Granny Rose\'s rose garden; hidden butterflies; friends invite each other in.', learning_goals: 'Copy-along actions (clap, down, giggle, wiggle, turn), welcoming a new friend, holding hands, counting 1-2.', target_duration: 130, cast: [] });
console.log('episode', ep.id);
if (ep.id !== 60) throw new Error(`expected episode 60, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('storage/media/songs/Ringa Ringa Little Roses.mp3', root))], { type: 'audio/mpeg' }), 'Ringa_Ringa_Little_Roses.mp3');
const up = await (await fetch(`${BASE}/api/episodes/60/audio`, { method: 'POST', body: fd })).json();
console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/60/master', { asset_id: up[0].id });
const T = JSON.parse(fs.readFileSync(new URL('music/timing.json', import.meta.url)));
const lines = []; const sections = [];
for (const s of T.sections) if (s.lines) { const sec = { label: s.label, type: 'verse', lines: [] }; for (const l of s.lines) { sec.lines.push({ ta: '', en: l.text, cue: '' }); lines.push({ i: lines.length, start: l.start, end: l.end }); } sections.push(sec); }
const ly = await j('POST', '/api/episodes/60/lyrics', { title: 'Ringa Ringa Little Roses', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/60/timing', { lines });
// timing approval left for the main session after verse 2 lines 3-4 are measured
await j('PUT', '/api/episodes/60/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Ringa Ringa Little Roses', end_text: 'Thank you for playing!', hq: true, end_seconds: 3.4, title_seconds: 4 });
console.log(JSON.stringify(db.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=60').get()));
