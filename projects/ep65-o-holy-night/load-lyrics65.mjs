// Lyrics and line timing for episode 65 (from music/timing-lines.json). Uses the running studio server.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = process.env.STUDIO_URL || 'http://localhost:5200';
const db = new DatabaseSync(new URL('../../storage/studio.sqlite', import.meta.url), { readOnly: true });
if (db.prepare('select approved_lyrics_id a from episodes where id=65').get().a) { console.log('lyrics already loaded'); process.exit(0); }
db.close();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const T = JSON.parse(fs.readFileSync(new URL('music/timing-lines.json', import.meta.url)));
const lines = [], sections = []; let cur = null;
for (const l of T.lines) { if (!cur || cur.label !== l.section) { cur = { label: l.section, type: l.section.startsWith('Chorus') ? 'chorus' : 'verse', lines: [] }; sections.push(cur); } cur.lines.push({ ta: '', en: l.text, cue: '' }); lines.push({ i: l.i, start: l.start, end: l.end }); }
const ly = await j('POST', '/api/episodes/65/lyrics', { title: 'O Holy Night', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/65/timing', { lines });
console.log('lyrics', ly.id, 'lines', lines.length);
