// Creates episode 65 "O Holy Night" with the user's song (untouched). Safe to run once. Uses the running studio server (no restart).
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const BASE = process.env.STUDIO_URL || 'http://localhost:5200';
const root = new URL('../../', import.meta.url);
const db = new DatabaseSync(new URL('storage/studio.sqlite', root), { readOnly: true });
if (db.prepare('select id from episodes where id=65').get()) { console.log('episode 65 already exists'); process.exit(0); }
const mx = db.prepare('select max(id) m from episodes').get().m; if (mx !== 64) throw new Error(`expected max episode id 64, got ${mx}`);
db.close();
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u}: ${t.slice(0, 400)}`); return JSON.parse(t || 'null'); };
const ep = await j('POST', '/api/episodes', { title: 'O Holy Night', language: 'en', theme: 'The holy night: stars, the newborn in the manger, the angel voices, the wise men led by a star, love and peace.', learning_goals: 'Star, night, manger, angels, wise men, kneeling, love one another, kindness, peace.', target_duration: 310, cast: [] });
console.log('episode', ep.id);
if (ep.id !== 65) throw new Error(`expected episode 65, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('storage/media/songs/O Holy Night.mp3', root))], { type: 'audio/mpeg' }), 'O_Holy_Night.mp3');
const up = await (await fetch(`${BASE}/api/episodes/65/audio`, { method: 'POST', body: fd })).json();
console.log('audio', up[0].id, up[0].duration);
await j('POST', `/api/assets/${up[0].id}/approve`, {}); await j('POST', '/api/episodes/65/master', { asset_id: up[0].id });
