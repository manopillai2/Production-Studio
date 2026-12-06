// Working approval of the Santa model for animation (not a delivery approval) and reuse of the approved family members.
const B = 'http://localhost:5175';
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
await call('POST', '/api/cards/150/approve'); await call('POST', '/api/cards/150/save-to-world');
for (const name of ['Glow Mommy', 'Glow Girl', 'Glow Boy']) {
  const c = await call('POST', '/api/episodes/33/cards', { kind: 'character', name, description: 'Approved Bunny Meadow character (reused).' });
  await call('POST', `/api/cards/${c.id}/reuse`);
}
const s = await call('GET', '/api/episodes/33/scene'); for (const a of s.assets) console.log(a.name, a.model_url, a.clips.map((c) => c.category + ':' + c.url.split('/').pop()).join(' '));
