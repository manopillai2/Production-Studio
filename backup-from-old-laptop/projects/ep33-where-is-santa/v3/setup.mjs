// Where Is Santa? Version 3 (episode 37): the premium Meshy reindeer. Budget approved by the user: 150 credits for this
// rework (the studio server enforces it). Plan: preview 3, image-to-3D 30, quadruped rig about 5 (one generation = 2 calls).
// Steps: node setup.mjs card | plan | preview | status | generate | calls
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), STATE = path.join(DIR, 'state.json'), B = 'http://localhost:5175';
const call = async (m, u, b, h = {}) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json', ...h }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${m} ${u}: ${j.error}`); return j; };
const state = JSON.parse(fs.readFileSync(STATE, 'utf8')); const step = process.argv[2];
export const DEER = {
  name: 'Meadow Reindeer', height: 1.15,
  prompt: 'A gentle young reindeer for a toddler cartoon, premium 3D animated film character, standing square, side-on, neutral pose, head straight, mouth closed, all four legs straight and slightly apart. Warm caramel coat with cream belly, chest, muzzle and rump; short upturned white tail; large dark friendly eyes; dark brown nose; leaf-shaped ears set sideways; short thick soft velvet antlers with three rounded tines; slender legs with clear knees and hocks; dark split hooves. Smooth stylised 3D.',
  texture: 'Soft warm caramel velvet coat, cream belly, chest, muzzle and rump, dark brown nose, glossy dark eyes with highlights, pale velvet antlers, dark hooves. No harness, collar, bells, saddle, red nose, rider or text.',
};
if (step === 'card' && !state.deerCard) {
  const c = await call('POST', `/api/episodes/${state.episode}/cards`, { kind: 'character', name: DEER.name, description: DEER.prompt });
  if (c.status === 'match') await call('POST', `/api/cards/${c.id}/new-design`);
  await call('PUT', `/api/cards/${c.id}`, { prompt: DEER.prompt, texture_prompt: DEER.texture, rig_type: 'quadruped' });
  state.deerCard = c.id; console.log('card', c.id);
}
if (step === 'plan') { const p = await call('POST', `/api/cards/${state.deerCard}/meshy-plan`, { rig: true, rig_type: 'quadruped' }); console.log(p.prompt.length, p.pose, '\n' + p.prompt); }
if (step === 'preview') console.log((await call('POST', `/api/cards/${state.deerCard}/meshy-preview`, { confirm: true, rig: true, rig_type: 'quadruped' }, { 'X-User-Action': 'preview-in-meshy' })).status || 'started');
if (step === 'generate') console.log((await call('POST', `/api/cards/${state.deerCard}/generate`, { confirm: true, from_preview: true, rig: true, rig_type: 'quadruped', height_meters: DEER.height }, { 'X-User-Action': 'generate-in-meshy' })).status || 'started');
if (step === 'status') { for (const c of await call('GET', `/api/episodes/${state.episode}/cards`)) if (c.id === state.deerCard) console.log(c.id, c.name, c.status, c.preview?.image_path || '', c.model_path || '', c.error || ''); const j = await call('GET', `/api/episodes/${state.episode}/gen-jobs`); for (const x of j.slice(0, 3)) console.log(x.id, x.type, x.status, Math.round((x.progress || 0) * 100) + '%', (x.message || '').slice(0, 140)); }
if (step === 'calls') console.log(JSON.stringify((await call('GET', '/api/meshy/approvals'))[String(state.episode)]));
fs.writeFileSync(STATE, JSON.stringify(state, null, 1));
