// Creates episode 71 "Deck the Halls (New Year Edition)": the user's song (untouched), lyrics, line timing, look settings. Safe to run once.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 71; const root = new URL('../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root), { readOnly: true });
if (db.prepare('select id from episodes where id=71').get()) { console.log('episode 71 already exists'); process.exit(0); }
const mx = db.prepare("select seq m from sqlite_sequence where name='episodes'").get()?.m ?? db.prepare('select max(id) m from episodes').get().m; if (mx !== 70) throw new Error(`expected last episode id 70, got ${mx}`); db.close();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('POST', '/api/episodes', { title: 'Deck the Halls (New Year Edition)', language: 'en', theme: "New Year's Eve edition of Deck the Halls for toddlers; story and world by the creative director.", learning_goals: 'Decorating words, singing the fa-la-la refrain, countdown, old year and new year.', target_duration: 141, cast: [] });
if (ep.id !== EP) throw new Error(`expected episode 71, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song'); fd.append('files', new Blob([fs.readFileSync(new URL('music/song-original.mp3', import.meta.url))], { type: 'audio/mpeg' }), 'Deck_the_Halls_New_Year.mp3');
const up = await (await fetch(`${BASE}/api/episodes/71/audio`, { method: 'POST', body: fd })).json(); console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/71/master', { asset_id: up[0].id });
const D = JSON.parse(fs.readFileSync(new URL('music/words.json', import.meta.url))); const lines = [], sections = []; let cur = null;
D.lines.forEach((l, i) => { if (!cur || cur.label !== l.section) { cur = { label: l.section, type: 'verse', lines: [] }; sections.push(cur); } cur.lines.push({ ta: '', en: l.text, cue: '' }); lines.push({ i, start: l.start, end: l.end }); });
const ly = await j('POST', '/api/episodes/71/lyrics', { title: 'Deck the Halls (New Year Edition)', sections, source: 'import' }); await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/71/timing', { lines });
await j('PUT', '/api/episodes/71/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Deck the Halls', end_text: 'Happy New Year!', hq: true, end_seconds: 4.6, title_seconds: 3.4 });
console.log('episode 71 ready, lines', lines.length);
