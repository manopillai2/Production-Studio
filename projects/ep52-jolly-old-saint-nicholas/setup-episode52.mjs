// Creates episode 52 "Jolly Old Saint Nicholas": the user's song (untouched), lyrics and line timing, look settings. Safe to run once.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = 'http://localhost:5175';
const root = new URL('../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root));
db.exec('PRAGMA busy_timeout=8000');
if (db.prepare('select id from episodes where id=52').get()) { console.log('episode 52 already exists'); process.exit(0); }
db.prepare("update sqlite_sequence set seq=51 where name='episodes' and seq<51").run();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('POST', '/api/episodes', { title: 'Jolly Old Saint Nicholas', language: 'en', theme: 'The traditional public-domain song Jolly Old Saint Nicholas: a child whispers her Christmas secret up the chimney, Santa leans in to listen, and Christmas morning answers.', learning_goals: 'Whisper and listen, the clock striking twelve, big and small, giving and sharing at Christmas.', target_duration: 180, cast: [] });
console.log('episode', ep.id);
if (ep.id !== 52) throw new Error(`expected episode 52, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('storage/media/songs/Jolly Old Saint Nicholas.mp3', root))], { type: 'audio/mpeg' }), 'Jolly_Old_Saint_Nicholas.mp3');
const up = await (await fetch(`${BASE}/api/episodes/52/audio`, { method: 'POST', body: fd })).json();
console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/52/master', { asset_id: up[0].id });
const T = JSON.parse(fs.readFileSync(new URL('music/timing.json', import.meta.url)));
const sections = []; for (const l of T.lines) { if (sections.at(-1)?.label !== l.section) sections.push({ label: l.section, type: /chorus/i.test(l.section) ? 'chorus' : 'verse', lines: [] }); sections.at(-1).lines.push({ ta: '', en: l.text, cue: '' }); }
const ly = await j('POST', '/api/episodes/52/lyrics', { title: 'Jolly Old Saint Nicholas (traditional, public domain)', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/52/timing', { lines: T.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
await j('POST', '/api/episodes/52/timing/approve', {});
await j('PUT', '/api/episodes/52/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Jolly Old Saint Nicholas', end_text: 'Merry Christmas!', hq: true, end_seconds: 3.4, title_seconds: 4 });
console.log(JSON.stringify(db.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=52').get()));
