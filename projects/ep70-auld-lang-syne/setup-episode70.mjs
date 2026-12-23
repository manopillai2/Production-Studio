// Ep 70 Auld Lang Syne: the user's song (untouched), approved lyrics, line timing and look. The episode row already exists (create-episode70.mjs). Runs once.
import fs from 'node:fs';
const BASE = process.env.STUDIO_URL || 'http://localhost:5173', root = new URL('../../', import.meta.url), here = new URL('./', import.meta.url);
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('GET', '/api/episodes/70'); if (!/auld lang syne/i.test(ep.title)) throw new Error('episode 70 is ' + ep.title);
if (ep.master_audio_id) { console.log('already set up, audio', ep.master_audio_id); process.exit(0); }
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('music/song-original.mp3', here))], { type: 'audio/mpeg' }), 'Auld_Lang_Syne.mp3');
const up = await (await fetch(`${BASE}/api/episodes/70/audio`, { method: 'POST', body: fd })).json(); console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/70/master', { asset_id: up[0].id });
const D = JSON.parse(fs.readFileSync(new URL('client/src/engine/auld70-data.json', root))); const lines = [], sections = []; let cur = null;
D.lines.forEach((l, i) => { if (!cur || cur.label !== l.section) { cur = { label: l.section, type: l.section.startsWith('C') ? 'chorus' : 'verse', lines: [] }; sections.push(cur); } cur.lines.push({ ta: '', en: l.text, cue: '' }); lines.push({ i, start: l.start, end: l.end }); });
const ly = await j('POST', '/api/episodes/70/lyrics', { title: 'Auld Lang Syne', sections, source: 'import' }); await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', '/api/episodes/70/timing', { lines });
await j('PUT', '/api/episodes/70/look', { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Auld Lang Syne', end_text: 'Happy New Year!', hq: true, end_seconds: 5.6, title_seconds: 3.4, fade_in_out: false });
const e2 = await j('GET', '/api/episodes/70'); console.log('master', e2.master_audio_id, 'lyrics', e2.approved_lyrics_id, 'lines', lines.length);
