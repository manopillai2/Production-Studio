import fs from 'node:fs';
const B = 'http://localhost:5203'; const EP = 64;
const shots = JSON.parse(fs.readFileSync('C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow/projects/ep64-twinkle-twinkle/shots.json', 'utf8'));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== 64) throw new Error('wrong episode');
const cur = ep.scene_shots; if (cur.length !== shots.length) throw new Error(`count ${cur.length} vs ${shots.length}`);
for (let i = 0; i < cur.length; i++) { if (cur[i].episode_id !== 64) throw new Error('foreign shot'); await call('PUT', `/api/scene-shots/${cur[i].id}`, shots[i]); }
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots; console.log('stored', got.length, got[9].camera.toy.linear, got[40].title, got[0].camera.toy.from);
