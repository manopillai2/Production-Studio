// Ep 67 "Five Little Stars": the song (asset 425, untouched) approved as master, lyrics and line timing, look settings. Uses the running studio server (no restart).
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5175';
const j = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${u}: ${t}`); return t ? JSON.parse(t) : {}; };
const ep = await j('GET', '/api/episodes/67'); if (ep.title !== 'Five Little Stars') throw new Error(`episode 67 is "${ep.title}"`);
const audio = (ep.audio || []).find((a) => /Five_Little_Stars/.test(a.filename || a.original_name || a.name || '')) || ep.audio?.[0]; if (!audio) throw new Error('no audio asset');
await j('POST', `/api/assets/${audio.id}/approve`, {}); await j('POST', '/api/episodes/67/master', { asset_id: audio.id });
const T = JSON.parse(fs.readFileSync(new URL('music/timing-lines.json', import.meta.url)));
const sections = []; let cur = null;
for (const l of T.lines) { if (!cur || cur.label !== l.section) { cur = { label: l.section, type: /chorus/i.test(l.section) ? 'chorus' : 'verse', lines: [] }; sections.push(cur); } cur.lines.push({ ta: '', en: l.text, cue: '' }); }
const ly = await j('POST', '/api/episodes/67/lyrics', { title: 'Five Little Stars', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/67/timing', { lines: T.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
await j('PUT', '/api/episodes/67/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Five Little Stars', end_text: 'Happy New Year!', hq: true, end_seconds: 3.4, title_seconds: 4 });
const d = await j('GET', '/api/episodes/67'); console.log(JSON.stringify({ id: d.id, number: d.number, master: d.master_audio_id, lyrics: d.approved_lyrics_id, lines: T.lines.length }));
