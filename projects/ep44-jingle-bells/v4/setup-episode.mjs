// Creates the separate episode for version 4 (versions 1 = episode 44 and 2 = episode 46 stay untouched). Safe to run once.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = 'http://localhost:5175';
const root = new URL('../../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root));
db.exec('PRAGMA busy_timeout=8000');
const STATE = new URL('state.json', import.meta.url);
if (fs.existsSync(STATE)) { console.log('exists', fs.readFileSync(STATE, 'utf8')); process.exit(0); }
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('POST', '/api/episodes', { title: 'Jingle Bells (version 4, Moonrise Hill)', language: 'en', theme: 'The traditional public-domain song Jingle Bells: a joyful winter ride, a male singer and a children\'s chorus.', learning_goals: 'Feel the beat, ring bells together, fast and slow, up and down.', target_duration: 148, cast: [] });
console.log('episode', ep.id);
const EP = ep.id; fs.writeFileSync(STATE, JSON.stringify({ episode: EP }) + String.fromCharCode(10));
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('storage/media/songs/Jingle Bells.mp3', root))], { type: 'audio/mpeg' }), 'Jingle_Bells.mp3');
const up = await (await fetch(`${BASE}/api/episodes/${EP}/audio`, { method: 'POST', body: fd })).json();
console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', `/api/episodes/${EP}/master`, { asset_id: up[0].id });
const T = JSON.parse(fs.readFileSync(new URL('../music/timing.json', import.meta.url)));
const sections = []; for (const l of T.lines) { if (sections.at(-1)?.label !== l.section) sections.push({ label: l.section, type: /chorus/i.test(l.section) ? 'chorus' : 'verse', lines: [] }); sections.at(-1).lines.push({ ta: '', en: l.text, cue: '' }); }
const ly = await j('POST', `/api/episodes/${EP}/lyrics`, { title: 'Jingle Bells (traditional, public domain)', sections, source: 'import' });
await j('POST', `/api/lyrics/${ly.id}/approve`, {});
await j('PUT', `/api/episodes/${EP}/timing`, { lines: T.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
await j('POST', `/api/episodes/${EP}/timing/approve`, {});
await j('PUT', `/api/episodes/${EP}/look`, { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', transition: 'cut', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'Jingle Bells', end_text: 'Merry Christmas!', hq: true, end_seconds: 3.4, title_seconds: 4 });
console.log(JSON.stringify(db.prepare('select id,number,title,master_audio_id,approved_lyrics_id from episodes where id=?').get(EP)));
