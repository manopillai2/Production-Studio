// Creates episode 66 "Silent Night": the user's song (untouched), lyrics and line timing, look settings. Safe to run once.
// Uses the already-running studio server (no restart, PROC-05). Refuses unless the max episode id is 65.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = process.env.STUDIO_URL || 'http://localhost:5200';
const root = new URL('../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root), { readOnly: true });
if (db.prepare('select id from episodes where id=66').get()) { console.log('episode 66 already exists'); process.exit(0); }
const mx = db.prepare('select max(id) m from episodes').get().m; if (mx !== 65) throw new Error(`expected max episode id 65, got ${mx}`);
db.close();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const TEXT = fs.readFileSync(new URL('LYRICS.txt', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('['));
// line onsets from music/words.json (faster-whisper); verse 2 line 6 is placed on the 6 s line grid (the two "born" lines are merged by the recogniser)
const T = [12.32, 18.02, 24.02, 29.94, 36.08, 42.2, 51.54, 57.58, 63.3, 69.18, 75.18, 81.2, 106.74, 112.42, 118.28, 124.18, 131.14, 135.44];
const END = [18.02, 24.02, 29.94, 36.08, 42.2, 48.44, 57.58, 63.3, 69.18, 75.18, 81.2, 86.04, 112.42, 118.28, 124.18, 129.98, 135.44, 142.5];
if (TEXT.length !== 18) throw new Error(`expected 18 lines, got ${TEXT.length}`);
const ep = await j('POST', '/api/episodes', { title: 'Silent Night', language: 'en', theme: 'The first Christmas night: a calm mother and child, shepherds who see the angels, and everyone coming quietly to look at the sleeping baby.', learning_goals: 'Calm and quiet, gentleness with a baby, night and stars, wonder, kindness.', target_duration: 150, cast: [] });
console.log('episode', ep.id);
if (ep.id !== 66) throw new Error(`expected episode 66, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('storage/media/songs/Silent Night.mp3', root))], { type: 'audio/mpeg' }), 'Silent_Night.mp3');
const up = await (await fetch(`${BASE}/api/episodes/66/audio`, { method: 'POST', body: fd })).json();
console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/66/master', { asset_id: up[0].id });
const sections = [0, 1, 2].map((v) => ({ label: `Verse ${v + 1}`, type: 'verse', lines: TEXT.slice(v * 6, v * 6 + 6).map((en) => ({ ta: '', en, cue: '' })) }));
const ly = await j('POST', '/api/episodes/66/lyrics', { title: 'Silent Night', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/66/timing', { lines: T.map((start, i) => ({ i, start, end: END[i] })) });
await j('PUT', '/api/episodes/66/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Silent Night', end_text: 'Goodnight!', hq: true, end_seconds: 3.4, title_seconds: 4 });
const d2 = new DatabaseSync(new URL('storage/studio.sqlite', root), { readOnly: true });
console.log(JSON.stringify(d2.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=66').get()));
