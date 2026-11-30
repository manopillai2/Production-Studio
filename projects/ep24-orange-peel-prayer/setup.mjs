// Orange Peel Prayer: project, lyrics and the one Meshy card (the bunny).
// Steps: node setup.mjs episode | card <ep> | plan <id> | preview <id> | status <ep>
// Meshy budget approved by the user (29 Nov 2026): up to 7 calls / 79 credits.
const B = 'http://localhost:5175';
const call = async (m, u, b, h = {}) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json', ...h }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const [step, arg] = process.argv.slice(2);
const S = (type, label, lines) => ({ type, label, lines: lines.map((en) => ({ ta: '', en, cue: '' })) });
const CHORUS = ['There’s a place beside the tree,', 'Just for you and just for me.', 'Christmas lights are shining bright,', 'Come and share our joy tonight.'];
const SECTIONS = [
  S('verse', 'Someone at the gate', ['Snow is on the window,', 'Stars are in the sky.', 'Someone’s at the garden gate—', 'Let’s go and say hi!']),
  S('verse', 'The bunny', ['It’s a little bunny,', 'Cold from head to toe.', 'Come inside our cosy house,', 'Out of all that snow.']),
  S('chorus', 'Beside the tree', CHORUS),
  S('verse', 'Red ribbon', ['Bunny brings a ribbon,', 'Red as red can be.', 'We can tie a lovely bow', 'On our Christmas tree.']),
  S('verse', 'The robin', ['Someone’s at the window,', 'Who could that one be?', 'It’s a tiny robin bird,', 'Peeking in at me!']),
  S('chorus', 'Beside the tree', CHORUS),
  S('verse', 'Our song', ['Robin sings a little tune,', 'Bunny sways along.', 'I can hum and you can sway—', 'Join our Christmas song.']),
  S('outro', 'Goodnight', ['Snow is softly falling,', 'Moon is shining too.', 'Christmas feels so warm inside', 'When I’m here with you.']),
];
const NAME = 'Snowy Bunny';
// About 450 characters so the stance and background sentences fit (LEARNINGS, Project 07). Smooth materials: no grain on faces.
const PROMPT = 'Cute little baby bunny standing upright on two legs, premium 3D animated film character. Big round head, large glossy dark eyes, tiny pink nose, small closed smile, long upright ears with pink insides. Smooth soft cream-white fur, no loose fibres. Short arms held clear of the body, big round feet, small pom-pom tail. Cosy sky-blue knitted scarf. Warm bright colours, sweet and gentle.';
if (step === 'episode') {
  const ep = await call('POST', '/api/episodes', {
    title: 'Orange Peel Prayer', language: 'en', target_duration: 119,
    theme: 'On a snowy Christmas night two children welcome a little bunny from the garden gate into their cosy house, tie a red bow on the tree and hear a robin sing at the window.',
    learning_goals: 'Welcome and share with others; copy gentle sway and hum actions.',
    notes: 'Age 2–5. Cinematic, outdoor and indoor Christmas. Meshy: up to 7 calls / 79 credits (approved 29 Nov 2026). Plan: projects/ep24-orange-peel-prayer/PLAN.md.',
  });
  const ly = await call('POST', `/api/episodes/${ep.id}/lyrics`, { title: 'Orange Peel Prayer', sections: SECTIONS, source: 'manual' });
  console.log(JSON.stringify({ episode: ep.id, number: ep.number, lyrics: ly.id }));
}
if (step === 'card') {
  const c = await call('POST', `/api/episodes/${+arg}/cards`, { kind: 'character', name: NAME, description: PROMPT });
  if (c.status === 'match') await call('POST', `/api/cards/${c.id}/new-design`);
  await call('PUT', `/api/cards/${c.id}`, { prompt: PROMPT, rig_type: 'biped' });
  console.log(c.id);
}
if (step === 'plan') { const p = await call('POST', `/api/cards/${+arg}/meshy-plan`, { rig: true, rig_type: 'biped' }); console.log(p.prompt.length, p.pose, '\n' + p.prompt); }
if (step === 'preview') console.log((await call('POST', `/api/cards/${+arg}/meshy-preview`, { confirm: true, rig: true, rig_type: 'biped' }, { 'X-User-Action': 'preview-in-meshy' })).status);
if (step === 'status') for (const c of await call('GET', `/api/episodes/${+arg}/cards`)) console.log(c.id, c.name, c.status, JSON.stringify(c.preview)?.slice(0, 300), c.error || '');
if (step === 'generate') console.log((await call('POST', `/api/cards/${+arg}/generate`, { confirm: true, from_preview: true, rig: true, rig_type: 'biped', height_meters: 0.75, texture_prompt: 'Smooth soft cream-white fur, no grain. Pink inner ears and nose, large glossy dark brown eyes, rosy cheeks, small closed mouth. Sky-blue knitted scarf. Warm bright clean colours.' }, { 'X-User-Action': 'generate-in-meshy' })).status);
