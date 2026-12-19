// Ep 63: approve the user's own song as master audio, store the user's lyrics (33 sung lines incl. the toddler's final "Baa baa baa") and the measured line timing, through the running API (no restart).
// Done under the "complete to v1" instruction (user, 17 Dec 2026). Timing is the measured whisper timing (music/words.json); the user's ear questions are logged in BRIEF.md.
import fs from 'node:fs';
const BASE = process.env.STUDIO_URL || 'http://localhost:5198';
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 300)}`); return t ? JSON.parse(t) : {}; };
const D = JSON.parse(fs.readFileSync(new URL('../../client/src/engine/sheep63-data.json', import.meta.url)));
const ep = (await j('GET', '/api/episodes')).find((e) => e.id === 63); if (!ep) throw new Error('no episode 63');
await j('POST', '/api/assets/421/approve', {}); await j('POST', '/api/episodes/63/master', { asset_id: 421 });
const sections = []; for (const l of D.lines) { let s = sections.at(-1); if (!s || s.label !== l.section) { s = { label: l.section, type: l.section === 'outro' ? 'outro' : 'verse', lines: [] }; sections.push(s); } s.lines.push({ ta: '', en: l.text, cue: '' }); }
const ly = await j('POST', '/api/episodes/63/lyrics', { title: 'Baa Baa Black Sheep', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/63/timing', { lines: D.lines.map((l, i) => ({ i, start: l.start, end: l.end })) });
console.log('approved: audio 421 master, lyrics', ly.id, D.lines.length, 'lines');
