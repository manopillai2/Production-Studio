// Lyrics in the song's order (couplets twice), the user's song as master, measured line timing, who sings (mouths).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175', EP = 21, MOM = 89, LEO = 90;
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const t = JSON.parse(fs.readFileSync(path.join(DIR, 'timing.json'), 'utf8'));
let k = 0; const sections = t.sections.map((s) => ({ type: s.type, label: s.label, lines: t.lines.slice(k, (k += s.n)).map((l) => ({ ta: '', en: l.text, cue: '' })) }));
const ly = await call('POST', `/api/episodes/${EP}/lyrics`, { title: 'What’s Beneath the Christmas Tree? (as sung)', sections, source: 'manual' });
await call('POST', `/api/lyrics/${ly.id}/approve`);
const fd = new FormData(); fd.append('category', 'song'); fd.append('label', 'Sway to the Left (user-supplied, Suno)'); fd.append('source', 'import');
fd.append('files', new Blob([fs.readFileSync(path.join(DIR, 'song.mp3'))], { type: 'audio/mpeg' }), 'Sway to the Left.mp3');
const up = await (await fetch(`${B}/api/episodes/${EP}/audio`, { method: 'POST', body: fd })).json(); const aid = up[0].id;
await call('POST', `/api/assets/${aid}/approve`); await call('POST', `/api/episodes/${EP}/master`, { asset_id: aid });
await call('PUT', `/api/episodes/${EP}/timing`, { lines: t.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
await call('POST', `/api/episodes/${EP}/timing/approve`);
const who = (w) => t.lines.filter((l) => l.who === w || l.who === 'together').map((l) => l.i);
await call('PUT', `/api/cards/${MOM}`, { usages: who('mommy') }); await call('PUT', `/api/cards/${LEO}`, { usages: who('baby') });
console.log('lyrics', ly.id, 'audio', aid);
