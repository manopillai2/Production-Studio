// Cameras and light for "Little by Little, Watch It Glow!" (the performance itself is client/src/engine/GlowStory.js).
// usage: node direction.mjs prepare   (song, lyrics, timing: once)  |  node direction.mjs   (write the shots)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175';
// VERSION=2 writes Version 2 (with the kitten) into its own project; Version 1 is never touched by it.
const V4 = process.env.VERSION === '4'; const V3 = process.env.VERSION === '3' || V4; const V2 = process.env.VERSION === '2' || V3; // Version 3 keeps Version 2's staging on the original song
const S = JSON.parse(fs.readFileSync(path.join(DIR, 'state.json'), 'utf8')); const EP = V4 ? S.episode4 : V3 ? S.episode3 : V2 ? S.episode2 : S.episode; if (!EP) throw new Error('no project for this version');
const D = JSON.parse(fs.readFileSync(path.join(DIR, V3 ? '../../client/src/engine/glow-data.json' : process.env.VERSION === '2' ? '../../client/src/engine/glow2/glow-data.json' : '../../client/src/engine/glow1/glow-data.json'), 'utf8'));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const r2 = (x) => Math.round(x * 1000) / 1000;

if (process.argv[2] === 'prepare') {
  const ep = await call('GET', `/api/episodes/${EP}`);
  if (!ep.master_audio_id) {
    await call('POST', `/api/lyrics/${S.lyrics}/approve`);
    const fd = new FormData(); fd.append('category', 'song'); fd.append('label', 'Little by Little (user song, music extended)'); fd.append('source', 'import');
    fd.append('files', new Blob([fs.readFileSync(path.join(DIR, 'music/song-extended.mp3'))], { type: 'audio/mpeg' }), 'Little by Little (extended).mp3');
    const res = await fetch(`${B}/api/episodes/${EP}/audio`, { method: 'POST', body: fd }); const up = await res.json(); if (!res.ok) throw new Error(up.error);
    await call('POST', `/api/assets/${up[0].id}/approve`); await call('POST', `/api/episodes/${EP}/master`, { asset_id: up[0].id });
    await call('PUT', `/api/episodes/${EP}/timing`, { lines: D.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
    await call('POST', `/api/episodes/${EP}/timing/approve`);
    console.log('song', up[0].id, 'and timing saved');
  }
  process.exit(0);
}

// ---------- light: the room's glow grows little by little ----------
const grade = (o) => ({ exposure: 1.06, sat: 1.08, contrast: 1.05, temp: 0.02, shadows: '#1c1438', highlights: '#fff1da', vignette: 0.2, bloom: 0.22, threshold: 0.9, ...o });
const light = (hemi, sun, rim, env, g) => ({ preset: 'day', cine: { hemi, sun, rim, env }, grade: grade(g) });
const DAY = light({ sky: '#f4f6ff', ground: '#c9987a', i: 1.15 }, { color: '#fff0da', i: 2.0, pos: [-1.6, 2.6, 3.6] }, { color: '#ffd0a0', i: 0.9 }, 0.34, {});
const GOLD = light({ sky: '#ffeeda', ground: '#b98068', i: 1.02 }, { color: '#ffdcae', i: 1.95, pos: [-2.0, 2.2, 3.4] }, { color: '#ffb06a', i: 1.25 }, 0.3, { temp: 0.04, bloom: 0.25 });
const DUSK = light({ sky: '#d9d6ff', ground: '#a8705e', i: 0.82 }, { color: '#ffd2a8', i: 1.55, pos: [-1.2, 2.2, 3.8] }, { color: '#8fa8ff', i: 1.2 }, 0.24, { exposure: 1.08, bloom: 0.34, vignette: 0.24 });
const WARM = light({ sky: '#f0e2ff', ground: '#b87a62', i: 0.9 }, { color: '#ffd9b0', i: 1.75, pos: [0.8, 2.3, 3.8] }, { color: '#ffb872', i: 1.4 }, 0.26, { exposure: 1.1, bloom: 0.32 });
const NIGHT = light({ sky: '#bcd0ff', ground: '#6d78a8', i: 1.0 }, { color: '#dfe6ff', i: 1.4, pos: [1.6, 3.0, 4.0] }, { color: '#8fb4ff', i: 1.2 }, 0.2, { bloom: 0.45, temp: -0.02, exposure: 1.05 });

// Version 3: calmer evening light once the tree is lit, so its own glow carries the picture
if (V3) { for (const [p, i, k, rim] of [[DUSK, 0.66, 1.2, 0.95], [WARM, 0.7, 1.35, 1.05]]) { p.cine.hemi.i = i; p.cine.sun.i = k; p.cine.rim.i = rim; Object.assign(p.grade, { exposure: 1.0, bloom: 0.44, vignette: 0.28 }); } }
// ---------- the shots: [start, title, eye, look, extra] ----------
const L = (n) => D.lines[n - 1].start;
const V = [];
const sh = (t, title, from, look, o = {}) => V.push({ t, title, glow: { from, look, fov: o.fov || 38, ...(o.to ? { to: o.to } : {}), ...(o.look2 ? { look2: o.look2 } : {}), ...(o.fov2 ? { fov2: o.fov2 } : {}), ...(o.solo ? { solo: o.solo } : {}) }, light: o.light });
// a close-up on a branch: from in front of it, a little to the side away from whoever is hanging
const treeR = (y) => 0.5 * (1 - Math.max(0, Math.min(1, (y - 0.2) / 1.52))) ** 0.92 + 0.035;
const branch = (t, title, a, y, who, o = {}) => { const left = who === 'girl' || who === 'mommy'; const r = treeR(y) + 0.045; const p = [1.15 + Math.sin(a) * r, y, -1.15 + Math.cos(a) * r];
  const c = a + (left ? 0.22 : who === 'boy' ? -0.62 : -0.25); const d = o.d || 1.5; const look = [p[0] + (left ? -0.12 : 0.12), p[1] - 0.02, p[2]];
  sh(t, title, [p[0] + Math.sin(c) * d, y + 0.22, p[2] + Math.cos(c) * d], look, { fov: o.fov || 36, solo: [who, ...(o.also || [])], light: o.light, to: [p[0] + Math.sin(c) * d * 0.9, y + 0.2, p[2] + Math.cos(c) * d * 0.9] }); };
sh(0, 'Baby watches from the cradle', [-0.78, 0.98, 1.5], [-1.7, 0.82, -0.05], { to: [-0.9, 0.92, 1.28], light: DAY });
sh(4.4, 'Daddy brings the tree', [0.0, 1.35, 4.2], [0.9, 0.85, -0.5], { to: [0.2, 1.25, 3.75], light: DAY });
sh(11.7, 'Standing it up', [0.55, 1.1, 2.35], [1.45, 0.85, -0.95], { light: DAY });
sh(15.0, 'The toddlers clap', [0.55, 0.9, 2.5], [-0.2, 0.62, 0.15], { to: [0.4, 0.86, 2.25], light: DAY });
sh(L(1) - 0.1, 'Daddy: tall and straight', [0.7, 1.2, 2.0], [1.7, 1.15, -0.9], { look2: [1.55, 1.3, -1.0], light: DAY });
sh(L(2) - 0.1, 'Mommy spreads the branches', [-0.75, 1.3, 1.45], [0.5, 0.95, -0.95], { to: [-0.55, 1.25, 1.3], solo: ['mommy', 'daddy'], light: DAY });
sh(L(3) - 0.1, 'Red bows', [0.35, 0.95, 2.15], [0.75, 0.62, -0.55], { to: [0.4, 0.9, 1.85], light: DAY });
sh(L(4) - 0.1, 'Baby peeks', [-0.55, 0.82, 1.25], [-1.68, 0.64, -0.05], { fov: 34, fov2: 30, light: DAY });
sh(L(5) - 0.15, 'Chorus: twinkle, glow', [0.15, 1.15, 4.1], [0.25, 0.75, -0.35], { to: [0.15, 1.08, 3.7], light: DAY });
sh(L(7) - 0.1, 'Chorus: clap', [0.55, 0.88, 2.55], [0.15, 0.66, 0.05], { light: DAY });
sh(L(8) - 0.2, 'Chorus: little tree', [-1.0, 0.7, 3.0], [0.6, 0.95, -0.8], { look2: [0.9, 1.1, -1.0], light: DAY });
branch(L(9) - 0.2, 'Golden bell', -0.55, 0.72, 'girl', { light: GOLD });
branch(L(10) - 0.15, 'Silver bell', 0.55, 0.63, 'boy', { light: GOLD });
sh(L(11) - 0.12, 'High and low', [-0.1, 1.15, 1.85], [0.45, 0.88, -0.75], { solo: ['mommy', 'girl'], light: GOLD });
sh(L(12) - 0.1, 'Hear them jingle', [0.55, 1.15, 3.3], [0.75, 0.82, -0.7], { to: [0.6, 1.1, 3.0], light: GOLD });
branch(L(13) - 0.1, 'Round red ball', -0.42, 0.74, 'girl', { light: GOLD });
branch(L(14) - 0.1, 'Little blue bow', 0.22, 0.52, 'boy', { light: GOLD });
branch(L(15) - 0.1, 'Candy cane', -0.82, 1.0, 'mommy', { d: 1.65, fov: 40, light: GOLD });
branch(L(16) - 0.1, 'Snowflake', 0.55, 1.12, 'daddy', { d: 1.65, fov: 40, light: GOLD });
sh(L(16) + 2.65, 'The tree grows prettier', [-0.6, 1.35, 3.1], [0.9, 0.9, -0.8], { to: [0.15, 1.2, 2.75], light: GOLD });
sh(L(17) - 0.15, 'Chorus two', [1.35, 1.2, 4.0], [0.2, 0.75, -0.35], { to: [1.0, 1.12, 3.65], light: GOLD });
sh(L(19) - 0.1, 'Clap with Mommy', [-1.15, 1.0, 2.15], [-0.35, 0.74, -0.2], { light: GOLD });
sh(L(20) - 0.15, 'Chorus two: the tree', [-1.45, 0.75, 2.7], [0.6, 0.98, -0.75], { light: GOLD });
sh(L(20) + 2.8, 'Daddy goes to the switch', [0.9, 1.25, 3.5], [1.3, 0.78, -0.5], { to: [1.2, 1.15, 3.0], light: DUSK });
sh(L(21) - 0.1, 'The switch', [2.75, 1.2, 0.95], [2.0, 0.78, -0.55], { fov: 38, solo: ['daddy'], light: DUSK });
sh(D.lines[20].words.find((w) => w.w === 'on').start - 0.1, 'The lights come on', [0.35, 1.1, 2.25], [1.15, 0.95, -1.1], { to: [0.45, 1.08, 2.0], light: DUSK });
sh(L(22) - 0.1, 'One, two, three', [0.65, 1.12, 1.4], [1.08, 0.88, -0.65], { fov: 40, light: DUSK });
sh(L(23) - 0.05, 'Red, yellow, green and blue', [0.55, 1.05, 2.15], [1.1, 0.85, -0.85], { light: DUSK });
sh(L(24) - 0.15, 'Ooh! Ahh!', [-0.6, 0.8, 1.15], [-1.66, 0.64, -0.05], { fov: 31, light: DUSK });
sh(L(25) - 0.1, 'Baby claps and giggles', [-0.55, 1.1, 2.35], [-1.25, 0.72, -0.3], { to: [-0.75, 1.0, 1.95], light: DUSK });
sh(L(26) - 0.1, 'Our tree looks lovely', [-0.35, 1.35, 3.2], [0.45, 0.98, -0.85], { light: DUSK });
sh(L(27) - 0.1, 'The top is empty', [0.25, 1.55, 1.15], [1.1, 1.42, -1.15], { look2: [1.15, 1.58, -1.15], fov: 34, solo: ['mommy'], light: DUSK });
sh(L(28) - 0.1, 'A golden star', [0.15, 1.05, 2.15], [0.3, 0.68, -0.3], { to: [0.15, 0.98, 1.85], light: WARM });
sh(L(29) - 0.1, 'Come, little baby', [-0.15, 1.35, 3.8], [-0.1, 0.8, -0.4], { to: [-0.4, 1.25, 3.4], light: WARM });
sh(L(29) + 3.2, 'Daddy kneels by the cradle', [-0.85, 1.0, 2.15], [-1.38, 0.66, -0.02], { light: WARM });
sh(L(29) + 5.9, 'Up and a hug', [-0.2, 1.15, 2.0], [-1.0, 0.92, 0.05], { to: [-0.35, 1.15, 1.75], solo: ['daddy', 'baby', 'mommy'], light: WARM });
sh(L(30) - 0.2, 'Here is your star', [0.35, 1.3, 1.55], [-0.66, 1.05, 0.2], { to: [0.2, 1.26, 1.35], fov: 36, solo: ['daddy', 'baby', 'mommy'], light: WARM });
sh(L(31) - 0.05, 'Up we go to the tree', [-0.35, 1.35, 3.0], [0.35, 1.05, -0.6], { to: [0.0, 1.4, 2.7], light: WARM });
sh(L(31) + 4.5, 'Higher and higher', [1.85, 1.5, 0.95], [0.82, 1.35, -1.08], { look2: [0.98, 1.6, -1.1], fov: 36, solo: ['daddy', 'baby'], light: WARM });
sh(L(32) - 0.1, 'Baby sets the star on top', [2.0, 1.86, 0.35], [0.98, 1.65, -1.1], { to: [1.82, 1.88, 0.12], look2: [1.03, 1.68, -1.12], fov: 33, solo: ['daddy', 'baby'], light: WARM });
sh(L(33) - 0.1, 'Yay!', [1.8, 1.76, 0.35], [0.98, 1.62, -1.1], { fov: 31, solo: ['daddy', 'baby'], light: WARM });
sh(L(34) - 0.1, 'It shines like stars', [0.25, 1.1, 3.55], [0.6, 1.12, -0.8], { to: [0.35, 1.15, 3.15], light: WARM });
sh(L(34) + 5.4, 'The toddlers cheer', [0.1, 1.1, 3.1], [0.2, 0.92, -0.5], { light: WARM });
sh(L(34) + 8.2, 'So proud', [0.55, 1.3, 1.55], [0.3, 1.18, -0.82], { fov: 36, solo: ['daddy', 'baby', 'mommy'], light: WARM });
sh(L(34) + 12.0, 'A family hug', [-0.35, 1.15, 2.2], [-0.1, 0.92, -0.45], { to: [-0.3, 1.1, 1.9], light: WARM });
sh(L(35) - 0.15, 'Come, sit down', [0.65, 1.25, 2.7], [-0.7, 0.75, -1.2], { to: [0.4, 1.2, 2.4], light: WARM });
sh(L(37) - 0.1, 'On Daddy’s knee', [-0.05, 0.98, 0.25], [-0.7, 0.72, -1.55], { fov: 32, light: WARM });
sh(L(38) - 0.1, 'All together', [0.1, 1.15, 1.95], [-0.85, 0.68, -1.6], { fov: 44, light: WARM });
sh(L(39) - 0.1, 'Final chorus', [0.35, 1.2, 2.35], [-0.85, 0.72, -1.55], { to: [0.2, 1.15, 2.05], fov: 42, light: WARM });
sh(L(41) - 0.1, 'Final chorus: clap', [-1.15, 0.92, 0.9], [-0.85, 0.72, -1.6], { fov: 46, light: WARM });
sh(L(42) - 0.15, 'Final chorus: the tree and us', [-2.35, 1.35, 1.75], [-0.05, 0.9, -1.45], { fov: 44, light: WARM });
sh(L(42) + 6.8, 'Quiet together', [-0.45, 1.0, 0.65], [-0.75, 0.74, -1.6], { to: [-0.5, 0.95, 0.45], fov: 50, light: WARM });
sh(L(43) - 0.1, 'Little by little', [0.95, 1.35, 3.0], [-0.1, 0.9, -1.35], { fov: 40, light: WARM });
sh(L(43) + 4.5, 'The glow', [0.95, 1.35, 3.0], [-0.1, 0.9, -1.35], { to: [0.6, 1.65, 4.6], look2: [0.1, 1.0, -1.2], fov: 40, light: WARM });
sh(192.2, 'Our house in the snow', [40.0, 1.55, 4.6], [40.0, 1.4, 0], { to: [40.0, 2.7, 10.2], look2: [40.0, 2.1, 0], fov: 42, light: NIGHT });

// Version 2: three short, quiet moments with the kitten (never during a learning object or the star)
if (V2) {
  sh(17.35, 'The kitten watches', [0.55, 0.78, 2.75], [-0.15, 0.55, 0.6], { to: [0.45, 0.75, 2.55], fov: 36, solo: ['kitten', 'girl', 'boy'], light: DAY });
  sh(L(25) + 2.5, 'The kitten sees the glow', [-0.05, 0.55, 1.95], [0.78, 0.32, 0.75], { fov: 34, solo: ['kitten'], light: DUSK });
  sh(D.lines[33].end + 8.1, 'The kitten rubs close', [-0.95, 0.72, 1.9], [-0.48, 0.42, 0.38], { to: [-0.9, 0.68, 1.72], fov: 36, solo: ['kitten', 'girl'], light: WARM });
  sh(L(42) + 9.2, 'The kitten curls up', [-0.55, 0.55, 0.75], [-1.32, 0.16, -0.55], { to: [-0.68, 0.5, 0.58], fov: 34, solo: ['kitten', 'mommy', 'girl'], light: WARM });
  // Version 2 camera work (the user's notes): each learning object and each step of the star moment reads clearly
  const set = (title, from, look, o = {}) => { const v = V.find((x) => x.title === title); if (!v) throw new Error('no shot ' + title); v.glow = { ...v.glow, from, look, to: undefined, look2: undefined, fov2: undefined, ...o }; };
  set('The switch', [0.75, 1.2, 1.15], [1.82, 0.98, -0.28], { fov: 36, solo: ['daddy'] });
  set('One, two, three', [0.7, 1.02, 0.95], [1.1, 0.9, -0.75], { fov: 36, to: [0.78, 1.0, 0.78], solo: [] });
  set('Here is your star', [-1.55, 1.42, 1.95], [-0.55, 1.05, 0.38], { fov: 34, to: [-1.45, 1.38, 1.75], solo: ['daddy', 'baby', 'mommy'] });
  // singer in the picture: whoever is heard is seen
  set('Daddy: tall and straight', [0.05, 1.12, 3.0], [0.55, 0.9, -0.55], { fov: 38, to: [0.12, 1.1, 2.75] });
  set('Snowflake', [0.35, 1.2, 2.25], [0.55, 0.92, -0.7], { fov: 38, solo: ['daddy', 'girl'] });
  set('The switch', [0.55, 1.15, 2.35], [0.95, 0.85, -0.4], { fov: 38, to: [0.7, 1.12, 2.0], solo: ['daddy', 'girl'] });
  sh(L(28) - 0.1, 'Mommy lifts the star', [1.15, 1.2, 1.45], [0.15, 0.8, -0.32], { fov: 36, solo: ['mommy'], light: WARM, to: [1.0, 1.18, 1.3] });
  V.find((x) => x.title === 'A golden star').t = L(28) + 1.18;
  sh(192.0, 'Warm goodnight', [0.1, 1.05, 1.55], [-0.72, 0.74, -1.55], { to: [0.0, 1.02, 1.3], fov: 36, light: WARM });
  V.find((x) => x.title === 'Our house in the snow').t = 195.4;
  V.sort((a, b) => a.t - b.t);
  // moments where the kitten matters: open the frame downward a little so it is whole
  const ROOM = ['Daddy brings the tree', 'The toddlers clap', 'Hear them jingle', 'The lights come on', 'A golden star', 'Up we go to the tree', 'It shines like stars', 'The toddlers cheer', 'A family hug', 'Come, sit down', 'Final chorus: the tree and us', 'Warm goodnight'];
  // elsewhere it would be cut by the frame edge, or compete with the lesson: leave it out of the picture
  const AWAY = ['Red bows', 'Chorus: clap', 'Chorus: little tree', 'The tree grows prettier', 'Clap with Mommy', 'Chorus two: the tree', 'Daddy goes to the switch', 'Red, yellow, green and blue', 'Our tree looks lovely', 'Final chorus: clap', 'Quiet together', 'The lights come on', 'A golden star', 'A family hug', 'Daddy: tall and straight'];
  const EVERY = ['daddy', 'mommy', 'girl', 'boy', 'baby'];
  for (const v of V) {
    if (ROOM.includes(v.title)) { const g = v.glow; g.look = [g.look[0], g.look[1] - 0.17, g.look[2]]; if (g.look2) g.look2 = [g.look2[0], g.look2[1] - 0.17, g.look2[2]]; g.fov = g.fov + 4; if (g.fov2) g.fov2 += 4; }
    if (AWAY.includes(v.title) && !v.glow.solo) v.glow.solo = EVERY;
    if (v.title === 'Up we go to the tree' || v.title === 'It shines like stars') { const g = v.glow; g.look = [g.look[0], g.look[1] - 0.08, g.look[2]]; g.fov += 2; }
  }
}
if (V3) { // the original song: shots move to its real timing; shots that only filled added music are gone
  const drop = ['The kitten watches', 'The tree grows prettier', 'The kitten sees the glow', 'Come, little baby', 'The toddlers cheer', 'Quiet together', 'The glow'];
  for (let i = V.length - 1; i >= 0; i--) if (drop.includes(V[i].title)) V.splice(i, 1);
  const when = { 'Baby watches from the cradle': 0, 'Daddy brings the tree': 2.4, 'Standing it up': 6.4, 'The toddlers clap': 8.4, 'The kitten watches': 10.2, 'Daddy goes to the switch': L(20) + 2.65, 'Daddy kneels by the cradle': L(29) - 0.1, 'Up and a hug': L(29) + 1.2, 'Higher and higher': L(31) + 3.2, 'So proud': L(34) + 1.9, 'A family hug': L(34) + 3.5, 'The kitten rubs close': L(34) + 5.5, 'The kitten curls up': L(42) + 4.2, 'Warm goodnight': 141.5, 'Our house in the snow': 143.7 };
  for (const v of V) if (v.title in when) v.t = when[v.title];
  const re = (title, from, look, o = {}) => { const v = V.find((x) => x.title === title); if (!v) throw new Error('no shot ' + title); v.glow = { ...v.glow, from, look, to: undefined, look2: undefined, fov2: undefined, ...o }; };
  V.find((x) => x.title === 'High and low').glow.solo = ['mommy', 'boy'];
  re('The toddlers clap', [0.02, 0.86, 2.3], [-0.27, 0.62, 0.35], { fov: 36, solo: ['girl', 'boy'] });
  re('Chorus: clap', [0.05, 0.98, 2.75], [0.0, 0.7, -0.05], { fov: 38 });
  re('Clap with Mommy', [-0.2, 1.05, 2.8], [-0.2, 0.76, -0.15], { fov: 38 });
  V.sort((a, b) => a.t - b.t);
}
const lineAt = (t) => { let i = 0; for (const l of D.lines) if (l.start <= t + 0.2) i = l.i; return i; };
const shots = V.map((v, k) => { const end = V[k + 1]?.t ?? D.duration; if (end - v.t < 1.2) throw new Error(`short shot "${v.title}" ${end - v.t}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { glow: true, ...(V2 ? { pet: true, version: V4 ? 4 : V3 ? 3 : 2 } : {}) }, actors: [], camera: { glow: v.glow, dof: 'off', transition: 'cut' }, lighting: v.light }; });
if (process.argv[2] === '--dry') { shots.forEach((s, i) => console.log(i, s.start_override, s.end_override, s.title)); process.exit(0); }
await call('PUT', `/api/episodes/${EP}/look`, { watermark: V4, ...(V4 ? { lettering: 'brand' } : {}), sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', transition: 'cut', title_text: 'Little by Little, Watch It Glow!', title_seconds: 4.2, end_text: 'Merry Christmas!', ...(V3 ? { end_seconds: 2.8 } : V2 ? { end_seconds: 4.5 } : {}) });
const scene = await call('GET', `/api/episodes/${EP}/scene`);
for (const old of scene.shots || []) await call('DELETE', `/api/scene-shots/${old.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log(shots.length, 'shots written');
