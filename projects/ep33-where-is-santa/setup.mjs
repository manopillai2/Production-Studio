// BM-H04 "Where Is Santa?": project, lyrics, the Santa card and the paid steps.
// User approval 30 Nov 2026: up to 150 Meshy credits in total; ask before going beyond.
// Steps: node setup.mjs episode | card | plan | preview | generate | status | calls
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), STATE = path.join(DIR, 'state.json'), B = 'http://localhost:5175';
const call = async (m, u, b, h = {}) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json', ...h }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const step = process.argv[2];

export const SANTA = {
  name: 'Meadow Santa', height: 1.66,
  prompt: 'Kind jolly Santa Claus, premium 3D animated film character. Round rosy face, warm brown twinkling eyes, big rosy nose, short fluffy white beard below a clearly visible smiling mouth, small white moustache. Red hat with white fluffy band and pompom. Red coat with white fluffy trim, black belt with gold buckle, red trousers, tall black boots, red mittens. Plump friendly body, arms away from body. Smooth skin, bright clean colours, toy-soft charm.',
  texture: 'Smooth warm rosy skin, no grain. Snow-white beard, moustache and fluffy trim, pink smiling lips clearly visible, brown eyes. Bright cherry-red hat, coat, trousers and mittens, black belt, gold buckle, glossy black boots.',
};

export const LYRICS = (() => {
  const L = (en) => ({ ta: '', en, cue: '' }); const S = (type, label, lines) => ({ type, label, lines: lines.map(L) });
  const CH = ['Where is Santa? Where, oh where?', 'Can you spot him over there?', 'Ho, ho, ho! The bells are near,', 'Look who’s coming! Santa’s here!'];
  return [
    S('chorus', 'Chorus 1', CH),
    S('verse', 'Verse 1', ['Footprints in the fluffy snow,', 'Which way do those footsteps go?']), S('chorus', 'Chorus 2', CH),
    S('verse', 'Verse 2', ['Red hat, black boots, what a show,', 'Santa waves a big hello!']), S('chorus', 'Chorus 3', CH),
    S('verse', 'Verse 3', ['Two long ears peek round the sleigh,', 'Santa’s reindeer munching hay!']), S('chorus', 'Chorus 4', CH),
    S('verse', 'Verse 4', ['See that mitten, soft and red?', 'Santa pats a reindeer’s head.']), S('chorus', 'Chorus 5', CH),
    S('chorus', 'Final chorus', CH),
  ];
})();

if (step === 'episode' && !state.episode) {
  const ep = await call('POST', '/api/episodes', {
    title: 'Where Is Santa?', language: 'en', target_duration: 144,
    theme: 'Two child friends and their caregiver solve a gentle snowy mystery in a village plaza and find Santa in his sleigh.',
    learning_goals: 'Look for clues, guess, and discover: footprints, hat, boots, ears, mitten.',
    notes: 'BM-H04, Bunny Meadow, ages 1-5. Meshy approved up to 150 credits (30 Nov 2026). Project: projects/ep33-where-is-santa/.',
  });
  const ly = await call('POST', `/api/episodes/${ep.id}/lyrics`, { title: ep.title, sections: LYRICS, source: 'manual' });
  Object.assign(state, { episode: ep.id, lyrics: ly.id }); console.log(state);
}
if (step === 'card' && !state.card) {
  const c = await call('POST', `/api/episodes/${state.episode}/cards`, { kind: 'character', name: SANTA.name, description: SANTA.prompt });
  if (c.status === 'match') await call('POST', `/api/cards/${c.id}/new-design`);
  await call('PUT', `/api/cards/${c.id}`, { prompt: SANTA.prompt, texture_prompt: SANTA.texture, rig_type: 'biped' });
  state.card = c.id; console.log('card', c.id);
}
if (step === 'update') await call('PUT', `/api/cards/${state.card}`, { prompt: SANTA.prompt, texture_prompt: SANTA.texture, rig_type: 'biped' });
if (step === 'plan') { const p = await call('POST', `/api/cards/${state.card}/meshy-plan`, { rig: true, rig_type: 'biped' }); console.log(p.prompt.length, p.pose, '\n' + p.prompt); }
if (step === 'preview') console.log((await call('POST', `/api/cards/${state.card}/meshy-preview`, { confirm: true, rig: true, rig_type: 'biped' }, { 'X-User-Action': 'preview-in-meshy' })).status);
if (step === 'generate') console.log((await call('POST', `/api/cards/${state.card}/generate`, { confirm: true, from_preview: true, rig: true, rig_type: 'biped', height_meters: SANTA.height }, { 'X-User-Action': 'generate-in-meshy' })).status);
if (step === 'status') { for (const c of await call('GET', `/api/episodes/${state.episode}/cards`)) console.log(c.id, c.name, c.status, c.preview?.image_path || '', c.model_path || '', c.error || ''); for (const j of (await call('GET', `/api/episodes/${state.episode}/gen-jobs`)).slice(0, 4)) console.log(j.id, j.type, j.status, j.progress, j.message, j.output?.credits ?? ''); }
if (step === 'calls') { const r = await call('GET', '/api/meshy/calls'); for (const x of r.recent) if (x.method === 'POST' && x.episode_id === state.episode) console.log(x.ts, x.method, x.path, x.purpose, x.ref); }
fs.writeFileSync(STATE, JSON.stringify(state, null, 1));
