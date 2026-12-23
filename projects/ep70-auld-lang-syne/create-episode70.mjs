// Creates episode 70 "Auld Lang Syne" (row only; song, lyrics, timing and look follow in setup-episode70.mjs). Safe to run once.
import { DatabaseSync } from 'node:sqlite';
const BASE = process.env.STUDIO_URL || 'http://localhost:5175';
const db = new DatabaseSync(new URL('../../storage/studio.sqlite', import.meta.url), { readOnly: true });
const has = db.prepare('select id,title from episodes where id=70').get(); const mx = db.prepare('select max(id) m from episodes').get().m; db.close();
if (has) { console.log('exists', JSON.stringify(has)); process.exit(0); }
if (mx !== 69) throw new Error(`expected max episode id 69, got ${mx}`);
const r = await fetch(BASE + '/api/episodes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: 'Auld Lang Syne', language: 'en', theme: 'New Year friendship song for young children; the story and world are decided by the creative director.', learning_goals: 'Friendship, kindness, remembering good times together.', target_duration: 188, cast: [] }) });
console.log(r.status, (await r.text()).slice(0, 200));
