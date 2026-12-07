// Attach a preview image to a My World item (un-approve the version, add the render, approve again).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const [api, itemId, png] = process.argv.slice(2);
const j = async (r) => { const t = await r.text(); if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300)}`); return t ? JSON.parse(t) : null; };
const item = await j(await fetch(`${api}/api/items/${itemId}`)); const v = item.versions[0];
if ((v.assets || []).some((a) => a.category === 'render')) { console.log('item', itemId, 'already has a preview'); process.exit(0); }
await j(await fetch(`${api}/api/versions/${v.id}/unapprove`, { method: 'POST' }));
const fd = new FormData(); fd.append('files', new Blob([fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), png))], { type: 'image/png' }), 'preview.png'); fd.append('category', 'render'); fd.append('label', 'Preview');
await j(await fetch(`${api}/api/versions/${v.id}/assets`, { method: 'POST', body: fd }));
const a = await j(await fetch(`${api}/api/versions/${v.id}/approve`, { method: 'POST' }));
console.log('item', itemId, 'assets:', (a.versions[0].assets || []).map((x) => `${x.category}:${x.status}`).join(' '), '| version', a.versions[0].status);
