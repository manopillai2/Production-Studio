// Christmas rhyme: project, lyrics and Meshy cards in a needle-felt style (the global World Style is not changed).
// Steps: node setup.mjs episode | cards <ep> | plan <ids…> | previews <ids…> | status <ep>
// Meshy budget approved by the user (28 Nov 2026): up to 200 credits.
const B = 'http://localhost:5175';
const call = async (m, u, b, h = {}) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json', ...h }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const [step, ...rest] = process.argv.slice(2);
const L = (en) => ({ ta: '', en, cue: '' });
const S = (type, label, lines) => ({ type, label, lines: lines.map(L) });
const SECTIONS = [
  S('verse', 'Gift 1 – Bell', ['What’s beneath the Christmas tree?', 'Shake the box and guess with me.', 'Hear that jingle? Can you tell?', 'Lift the lid. A silver bell!']),
  S('chorus', 'Sway', ['Sway to the left, sway to the right.', 'Ring your bell on Christmas night.']),
  S('verse', 'Gift 2 – Train', ['What’s beneath the Christmas tree?', 'Shake the box and guess with me.', 'Hear that rattle? What’s inside?', 'One toy train! Let’s take a ride.']),
  S('chorus', 'Lean', ['Lean to the left, lean to the right.', 'Ride the train on Christmas night.']),
  S('verse', 'Gift 3 – Kitten', ['What’s beneath the Christmas tree?', 'Peek around the back with me.', 'See those whiskers? Hear that purr?', 'Stroke the kitten’s silky fur.']),
  S('outro', 'Rock', ['Rock to the left, rock to the right.', 'Sleepy kitten, sweet goodnight.']),
];
// [kind, name, rig type, prompt]. Prompts stay near 450 characters so the stance sentence fits (LEARNINGS, Project 07).
const CARDS = [
  ['character', 'Christmas Mommy', 'biped', 'Handmade needle-felted wool doll of a kind young mother, stop-motion look, fuzzy fibres, visible stitches. Smooth felt face, warm brown skin, big glossy dark eyes, rosy felt cheeks, tiny closed stitched pink smile. Brown yarn hair in a low bun, red felt Santa hat. Cranberry-red knit sweater with white snowflakes, forest-green trousers, brown felt boots. Warm Christmas colours, soft studio light, tactile handcrafted miniature quality.'],
  ['character', 'Christmas Leo', 'biped', 'Handmade needle-felted wool doll of a three-year-old boy, stop-motion look, fuzzy fibres, visible stitches. Big round head, smooth felt face, warm brown skin, big glossy dark eyes, rosy felt cheeks, tiny closed stitched pink smile. Curly brown yarn hair, green felt elf hat with a gold bell. Red-and-cream striped knit pyjamas, fitted, soft red felt slippers. Warm Christmas colours, soft studio light.'],
  ['character', 'Christmas Kitten', 'quadruped', 'Handmade needle-felted wool kitten, stop-motion look, fluffy soft fibres. Cream-white fur with ginger patches, big round head, large glossy blue eyes, pink felt nose, long white thread whiskers, tiny closed stitched mouth, upright ears with pink insides, thick tail held up clear of the legs, small red knitted collar with a gold bell. Warm cosy colours, soft studio light, tactile handcrafted miniature quality, sweet and gentle.'],
  ['prop', 'Felt Christmas Tree', 'none', 'Handmade felt Christmas tree, stop-motion craft look: layered scalloped tiers of deep green wool felt with cream blanket stitching, a few large ornaments of red and gold felt and knitted yarn balls, a garland of cream pom-poms, one padded golden felt star on top, a short brown felt trunk in a red knitted tree skirt. Plump, rounded, symmetrical, with clearly visible wool fibres and hand-sewn seams. Deep rich greens, cranberry red, warm gold and cream only. Soft warm studio light, tactile miniature set quality, cosy festive storybook charm, every part soft, thick and handmade, seen from the front at eye level. No presents.'],
];
if (step === 'episode') {
  const ep = await call('POST', '/api/episodes', {
    title: 'What’s Beneath the Christmas Tree?', language: 'en', target_duration: 160,
    theme: 'On Christmas Eve a toddler and Mommy guess three gifts under the tree by their sounds: a silver bell, a toy train and a kitten.',
    learning_goals: 'Listen and guess from a sound; copy left and right movements; be gentle with a kitten.',
    notes: 'Age 2–5. Cinematic, needle-felt Christmas style. Meshy budget: up to 200 credits (approved 28 Nov 2026). Plan: projects/ep21-23-christmas-tree/PLAN.md.',
  });
  const ly = await call('POST', `/api/episodes/${ep.id}/lyrics`, { title: 'What’s Beneath the Christmas Tree?', sections: SECTIONS, source: 'manual' });
  console.log(JSON.stringify({ episode: ep.id, number: ep.number, lyrics: ly.id }));
}
if (step === 'cards') {
  const out = [];
  for (const [kind, name, rig, prompt] of CARDS) {
    const c = await call('POST', `/api/episodes/${+rest[0]}/cards`, { kind, name, description: prompt });
    if (c.status === 'match') await call('POST', `/api/cards/${c.id}/new-design`);
    await call('PUT', `/api/cards/${c.id}`, rig === 'none' ? { prompt } : { prompt, rig_type: rig });
    out.push(c.id);
  }
  console.log(out.join(' '));
}
if (step === 'update') { const cs = await call('GET', `/api/episodes/${+rest[0]}/cards`); for (const c of cs) { const x = CARDS.find((y) => y[1] === c.name); await call('PUT', `/api/cards/${c.id}`, { prompt: x[3] }); } }
const each = async (fn) => { for (const id of rest.map(Number)) { const c = await call('GET', `/api/cards/${id}`); const rig = CARDS.find((x) => x[1] === c.name)[2]; await fn(id, c, rig); } };
if (step === 'plan') await each(async (id, c, rig) => { const p = await call('POST', `/api/cards/${id}/meshy-plan`, { rig: rig !== 'none', rig_type: rig }); console.log(`\n== ${id} ${c.name} (${p.prompt.length}, ${p.pose})\n${p.prompt}`); });
if (step === 'previews') await each(async (id, c, rig) => { const r = await call('POST', `/api/cards/${id}/meshy-preview`, { confirm: true, rig: rig !== 'none', rig_type: rig }, { 'X-User-Action': 'preview-in-meshy' }); console.log(id, c.name, r.status); });
if (step === 'status') for (const c of await call('GET', `/api/episodes/${rest[0]}/cards`)) console.log(c.id, c.name, c.status, JSON.stringify(c.preview)?.slice(0, 260), c.error || '');
if (step === 'generate') await each(async (id, c, rig) => {
  const H = { 'Christmas Mommy': 1.58, 'Christmas Leo': 0.98, 'Christmas Kitten': 0.45, 'Felt Christmas Tree': 1.9 };
  const r = await call('POST', `/api/cards/${id}/generate`, { confirm: true, from_preview: true, rig: rig !== 'none', rig_type: rig, height_meters: H[c.name] }, { 'X-User-Action': 'generate-in-meshy' });
  console.log(id, r.name, r.status);
});
