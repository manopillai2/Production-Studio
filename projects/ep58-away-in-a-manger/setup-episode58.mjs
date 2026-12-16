// Creates episode 58 "Away in a Manger": the user's song (untouched), lyrics and line timing, look settings. Safe to run once.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = process.env.STUDIO_URL || 'http://localhost:5198';
const root = new URL('../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root));
db.exec('PRAGMA busy_timeout=8000');
if (db.prepare('select id from episodes where id=58').get()) { console.log('episode 58 already exists'); process.exit(0); }
db.prepare("update sqlite_sequence set seq=57 where name='episodes' and seq<57").run();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('POST', '/api/episodes', { title: 'Away in a Manger', language: 'en', theme: "A peaceful Bethlehem night: baby Jesus asleep in the manger with Mary, Joseph, a lamb and a cow, under the Star of Bethlehem.", learning_goals: 'Calm, kindness, caring for a baby, bedtime lullaby.', target_duration: 289, cast: [] });
console.log('episode', ep.id);
if (ep.id !== 58) throw new Error(`expected episode 58, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('storage/media/songs/Away in a Manger.mp3', root))], { type: 'audio/mpeg' }), 'Away_in_a_Manger.mp3');
const up = await (await fetch(`${BASE}/api/episodes/58/audio`, { method: 'POST', body: fd })).json();
console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/58/master', { asset_id: up[0].id });
const T = JSON.parse(fs.readFileSync(new URL('music/timing.json', import.meta.url)));
const sections = []; for (const l of T.lines) { if (sections.at(-1)?.label !== l.section) sections.push({ label: l.section, type: 'verse', lines: [] }); sections.at(-1).lines.push({ ta: '', en: l.text, cue: '' }); }
const ly = await j('POST', '/api/episodes/58/lyrics', { title: 'Away in a Manger', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/58/timing', { lines: T.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
await j('POST', '/api/episodes/58/timing/approve', {});
await j('PUT', '/api/episodes/58/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Away in a Manger', end_text: 'Merry Christmas!', hq: true, end_seconds: 3.4, title_seconds: 4 });
console.log(JSON.stringify(db.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=58').get()));
