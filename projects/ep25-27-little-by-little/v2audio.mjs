// Put the Version 2 soundtrack (same timing, no quiet gaps) on the Version 2 project only. usage: node v2audio.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175';
const S = JSON.parse(fs.readFileSync(path.join(DIR, 'state.json'), 'utf8')); const EP = S.episode2;
const D = JSON.parse(fs.readFileSync(path.join(DIR, '../../client/src/engine/glow-data.json'), 'utf8'));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const fd = new FormData(); fd.append('category', 'song'); fd.append('label', 'Little by Little V2 (no quiet gaps)'); fd.append('source', 'import');
fd.append('files', new Blob([fs.readFileSync(path.join(DIR, 'music/song-extended-v2.mp3'))], { type: 'audio/mpeg' }), 'Little by Little (V2).mp3');
const res = await fetch(`${B}/api/episodes/${EP}/audio`, { method: 'POST', body: fd }); const up = await res.json(); if (!res.ok) throw new Error(up.error);
await call('POST', `/api/assets/${up[0].id}/approve`); await call('POST', `/api/episodes/${EP}/master`, { asset_id: up[0].id });
await call('PUT', `/api/episodes/${EP}/timing`, { lines: D.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
await call('POST', `/api/episodes/${EP}/timing/approve`);
console.log('Version 2 soundtrack asset', up[0].id);
