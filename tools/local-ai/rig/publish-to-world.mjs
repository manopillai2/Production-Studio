// Adds a locally rigged character to My World (item + model + rig + walk/run clips) through the studio's own API. Idempotent by name.
// usage: node publish-to-world.mjs <apiBase> <name> <boy|dog> <description> <biped|quadruped>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const [api, name, which, description, animationType] = process.argv.slice(2);
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'out');
const j = async (r) => { const t = await r.text(); if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300)}`); return t ? JSON.parse(t) : null; };
const file = (f) => new Blob([fs.readFileSync(path.join(out, f))], { type: 'model/gltf-binary' });
const existing = (await j(await fetch(`${api}/api/items?kind=character`))).find((i) => i.name === name);
if (existing) { console.log('already in My World:', existing.id, existing.name); process.exit(0); }
let item = await j(await fetch(`${api}/api/items`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'character', name, description, notes: 'Built locally: photo reference -> Hunyuan3D-2 shape + texture (GPU), rigged and animated in Blender. No paid service used. Stock-photo reference: test use only.' }) }));
const vid = item.versions[0].id;
const up = async (url, f, fields) => { const fd = new FormData(); fd.append('files', file(f), f); for (const [k, v] of Object.entries(fields)) fd.append(k, v); return j(await fetch(`${api}${url}`, { method: 'POST', body: fd })); };
await up(`/api/versions/${vid}/assets`, `${which}-rig.glb`, { category: 'model3d', label: `${name} (3D model)` });
await up(`/api/items/${item.id}/motion`, `${which}-rig.glb`, { category: 'rig', label: `Rigged model (local, ${animationType === 'quadruped' ? 'four-legged' : 'two-legged'})` });
await up(`/api/items/${item.id}/motion`, `${which}-walk.glb`, { category: 'clip', label: 'Walk (local)' });
await up(`/api/items/${item.id}/motion`, `${which}-run.glb`, { category: 'clip', label: 'Run (local)' });
item = await j(await fetch(`${api}/api/items/${item.id}`));
const rigAsset = (item.versions.flatMap((v) => v.assets || [])).find((a) => a.category === 'rig');
if (rigAsset) await j(await fetch(`${api}/api/assets/${rigAsset.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notes: JSON.stringify({ animations: [], self_contained: true, animation_type: animationType, source: 'local-blender' }) }) }));
await j(await fetch(`${api}/api/versions/${vid}/approve`, { method: 'POST' }));
const done = await j(await fetch(`${api}/api/items/${item.id}`));
console.log('created item', done.id, done.name, 'version', done.versions[0].label, done.versions[0].status, 'assets:', (done.versions[0].assets || []).map((a) => `${a.category}:${a.label}:${a.status}`).join(' | '));
