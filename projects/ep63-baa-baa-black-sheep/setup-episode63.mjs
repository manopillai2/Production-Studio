// Creates episode 63 "Baa Baa Black Sheep" in the studio via the running API (no restart): title, theme, the user's song (untouched). Nothing is approved here.
import fs from 'node:fs';
const BASE = process.env.STUDIO_URL || 'http://localhost:5198';
const root = new URL('../../', import.meta.url);
const j = async (m, u, b) => { const r = await fetch(BASE + u, { method: m, headers: { 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const t = await r.text(); if (!r.ok) throw new Error(`${m} ${u} ${r.status} ${t}`); return JSON.parse(t); };
const list = await j('GET', '/api/episodes');
if (list.find((e) => e.id === 63)) { console.log('episode 63 already exists'); process.exit(0); }
if (Math.max(...list.map((e) => e.id)) !== 62) throw new Error('max id is not 62; stop and check');
const ep = await j('POST', '/api/episodes', { title: 'Baa Baa Black Sheep', language: 'en', theme: 'A shy toddler sings to his black sheep Berry; Granny knits wool into a blanket, hats and a mat; he counts red, blue and yellow hats, bravely gives blue ones to two friends, shares with the bunny and teddy, and falls asleep under the stars.', learning_goals: 'Counting 1-2-3, colours red/blue/yellow, where wool comes from, sharing, bedtime routine.', target_duration: 180, cast: [] });
console.log('episode', ep.id);
if (ep.id !== 63) throw new Error(`expected episode 63, got ${ep.id}`);
const fd = new FormData(); fd.append('category', 'song');
fd.append('files', new Blob([fs.readFileSync(new URL('storage/media/songs/Baa.mp3', root))], { type: 'audio/mpeg' }), 'Baa.mp3');
const up = await (await fetch(`${BASE}/api/episodes/63/audio`, { method: 'POST', body: fd })).json();
console.log('audio', up[0].id, up[0].duration, '(not approved, not master)');
