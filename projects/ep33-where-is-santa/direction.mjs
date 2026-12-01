// "Where Is Santa?" cameras and light (the performance itself is client/src/engine/Santa.js).
// usage: node direction.mjs prepare   (song, lyrics, timing: once)  |  node direction.mjs   (write the shots)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175';
const S = JSON.parse(fs.readFileSync(path.join(DIR, 'state.json'), 'utf8')); const EP = S.episode;
const D = JSON.parse(fs.readFileSync(path.join(DIR, '../../client/src/engine/santa-data.json'), 'utf8'));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const r2 = (x) => Math.round(x * 1000) / 1000;

if (process.argv[2] === 'prepare') {
  const ep = await call('GET', `/api/episodes/${EP}`);
  if (!ep.master_audio_id) {
    await call('POST', `/api/lyrics/${S.lyrics}/approve`);
    const fd = new FormData(); fd.append('category', 'song'); fd.append('label', 'Where Is Santa? (user song, untouched)'); fd.append('source', 'import');
    fd.append('files', new Blob([fs.readFileSync(path.join(DIR, '../../assets/songs/Where Is Santa_.mp3'))], { type: 'audio/mpeg' }), 'Where Is Santa.mp3');
    const res = await fetch(`${B}/api/episodes/${EP}/audio`, { method: 'POST', body: fd }); const up = await res.json(); if (!res.ok) throw new Error(up.error);
    await call('POST', `/api/assets/${up[0].id}/approve`); await call('POST', `/api/episodes/${EP}/master`, { asset_id: up[0].id });
    await call('PUT', `/api/episodes/${EP}/timing`, { lines: D.lines.map((l) => ({ i: l.i, start: l.start, end: l.end })) });
    await call('POST', `/api/episodes/${EP}/timing/approve`);
    console.log('song', up[0].id, 'and timing saved');
  }
  process.exit(0);
}

// soft winter daylight with a warm sun from the front-left
const light = (o = {}) => ({ preset: 'day', cine: { hemi: { sky: '#dcebff', ground: '#c7b6c9', i: 0.95 }, sun: { color: '#fff0d8', i: 1.75, pos: [-2.2, 3.2, 3.4] }, rim: { color: '#ffd2a0', i: 0.8 }, env: 0.26 },
  grade: { exposure: 0.98, sat: 1.1, contrast: 1.06, temp: 0.01, shadows: '#22305c', highlights: '#fff3e0', vignette: 0.18, bloom: 0.2, threshold: 0.93, ...o } });
const DAY = light();

const L = (n) => D.lines[n - 1].start;
// the same sleigh frame as SantaSet.js
const SP = (x, y, z) => [r2(1.12 + Math.cos(-0.36) * x + Math.sin(-0.36) * z), y, r2(-0.62 - Math.sin(-0.36) * x + Math.cos(-0.36) * z)];
const V = [];
/** a shot: start time, title, eye, look, options (to / look2 = where the move ends; delay / move = seconds within the shot) */
const sh = (t, title, from, look, o = {}) => V.push({ t, title, glow: { from, look, fov: o.fov || 36, ...o }, light: o.light || DAY });
// intro and first chorus
sh(0, 'The snowy plaza', [-0.15, 1.3, 5.0], [-0.1, 0.85, -0.5], { to: [-0.2, 1.2, 4.4], fov: 38 });
sh(L(1) - 0.15, 'Where is Santa?', [-0.35, 1.0, 3.0], [-1.25, 0.82, 0.05], { to: [-0.4, 0.98, 2.8], fov: 36 });
sh(L(2) - 0.1, 'Can you spot him over there?', [-1.95, 1.28, 2.35], [0.55, 1.05, -0.65], { to: [-1.65, 1.28, 2.15], fov: 34 });
sh(L(3) - 0.1, 'Ho, ho, ho', [-0.3, 0.98, 2.85], [-1.2, 0.76, 0.18], { fov: 34 });
sh(L(4) - 0.1, 'Santa is near: the red hat moves', [0.2, 1.35, 2.35], [0.82, 1.06, -0.65], { to: [0.3, 1.35, 2.1], fov: 28 });
// verse 1: the footprints
sh(L(5) - 1.7, 'Footprints in the snow', [-1.05, 1.35, 3.35], [0.0, 0.2, 0.75], { to: [-0.85, 1.25, 3.1], fov: 36 });
sh(L(6) - 0.15, 'Which way do they go?', [-0.75, 1.95, 4.0], [-0.12, 0.38, 0.2], { to: [-0.65, 1.85, 3.8], fov: 38 });
// chorus 2
sh(L(7) - 0.12, 'Chorus 2: searching', [-0.1, 1.05, 3.1], [-1.15, 0.78, 0.15], { fov: 34 });
sh(L(8) - 0.08, 'Chorus 2: over there', [-2.75, 1.3, 2.2], [0.35, 0.8, -0.35], { fov: 36 });
sh(L(9) - 0.1, 'Chorus 2: bells', [-0.45, 0.86, 2.85], [-1.25, 0.75, 0.18], { fov: 34 });
sh(L(10) - 0.07, 'Chorus 2: coming', [-0.15, 1.25, 4.5], [0.0, 0.85, -0.45], { to: [-0.15, 1.22, 4.2], fov: 36 });
// verse 2: red hat, then black boots, then the wave
sh(L(11) - 0.15, 'Red hat, black boots', [0.55, 1.1, 2.65], [0.85, 1.1, -0.7], { look2: [1.22, 0.48, -0.3], delay: 0.85, move: 2.1, fov: 27, fov2: 31 });
sh(L(12) - 0.1, 'Santa waves hello', [0.4, 1.4, 2.5], [1.0, 1.07, -0.6], { to: [0.5, 1.4, 2.3], fov: 27 });
sh(L(12) + 2.35, 'Waving back', [-0.35, 0.95, 2.55], [-1.3, 0.76, 0.15], { fov: 34 });
// chorus 3
sh(L(13) - 0.1, 'Chorus 3: searching', [-2.95, 1.35, 1.65], [0.1, 0.82, -0.35], { fov: 38 });
sh(L(14) - 0.07, 'Chorus 3: over there', [-0.25, 0.92, 2.7], [-1.05, 0.76, 0.3], { fov: 32 });
sh(L(15) - 0.07, 'Chorus 3: the plaza', [0.9, 1.3, 4.2], [0.35, 0.85, -0.45], { to: [0.95, 1.28, 3.9], fov: 36 });
// verse 3: two ears, then the reindeer
sh(L(17) - 1.35, 'Two long ears', [1.35, 1.35, 2.7], [1.72, 1.02, -0.9], { to: [1.45, 1.35, 2.35], fov: 30 });
sh(L(18) - 0.08, 'The reindeer munches hay', [2.65, 1.25, 2.2], [2.25, 1.0, -0.42], { to: [2.6, 1.23, 1.95], fov: 30 });
// chorus 4
sh(L(19) - 0.07, 'Chorus 4: the reindeer looks', [1.25, 1.32, 3.5], [1.35, 1.05, -0.4], { fov: 36 });
sh(L(20) - 0.07, 'Chorus 4: pointing', [-0.3, 0.95, 2.85], [-1.05, 0.76, 0.28], { fov: 33 });
sh(L(21) - 0.07, 'Chorus 4: the plaza', [-0.1, 1.45, 4.7], [0.15, 0.82, -0.4], { fov: 36 });
// verse 4: the mitten and the pat
sh(L(23) - 1.5, 'The red mitten', SP(0.8, 1.38, 3.2), SP(0.66, 1.12, 0.6), { to: SP(0.8, 1.38, 3.0), fov: 18 });
sh(L(24) - 0.15, 'A gentle pat', SP(0.95, 1.55, 2.9), SP(0.65, 1.17, 0.62), { to: SP(0.93, 1.53, 2.75), fov: 16 });
// chorus 5
sh(L(25) - 0.07, 'Chorus 5: searching', [-0.55, 0.98, 2.8], [-1.15, 0.78, 0.22], { fov: 34 });
sh(L(26) - 0.07, 'Chorus 5: over there', [-1.75, 1.3, 3.0], [0.6, 0.95, -0.4], { fov: 36 });
sh(L(27) - 0.07, 'Chorus 5: bells', [1.95, 1.3, 2.35], [2.0, 1.05, -0.45], { fov: 32 });
sh(L(28) - 0.07, 'Chorus 5: the plaza', [-0.15, 1.3, 4.6], [0.1, 0.85, -0.4], { to: [-0.15, 1.26, 4.3], fov: 36 });
// gentle instrumental: the children put the clues together
sh(L(28) + 3.15, 'All the clues', [-2.25, 1.5, 3.05], [0.42, 0.7, -0.15], { to: [-2.1, 1.46, 2.85], fov: 36 });
sh(101.6, 'A look of recognition', [-0.25, 0.9, 2.75], [-1.15, 0.76, 0.2], { to: [-0.35, 0.9, 2.5], fov: 32 });
sh(106.1, 'Can you find him?', [-1.9, 1.45, 2.6], [0.5, 0.92, -0.45], { to: [-1.65, 1.42, 2.35], move: 12, fov: 33 });
// final chorus: hold the children's view, then the reveal
sh(L(31) + 1.85, 'Look who is coming', [-0.85, 1.38, 2.75], [0.8, 1.08, -0.65], { to: [-0.65, 1.4, 2.25], move: 4.4, fov: 31 });
sh(124.45, 'We found him', [-0.3, 0.98, 2.85], [-1.4, 0.82, 0.05], { fov: 34 });
sh(127.0, 'Santa waves', [-0.55, 1.38, 2.55], [0.78, 1.1, -0.65], { to: [-0.45, 1.38, 2.3], fov: 31 });
sh(131.4, 'Everybody waves', [-0.35, 1.35, 4.5], [-0.15, 0.92, -0.45], { to: [-0.35, 1.3, 4.2], fov: 36 });
sh(137.4, 'Goodbye from the plaza', [-0.2, 1.4, 4.35], [-0.1, 0.95, -0.45], { to: [-0.2, 1.65, 5.3], fov: 37 });

V.sort((a, b) => a.t - b.t);
const lineAt = (t) => { let i = 0; for (const l of D.lines) if (l.start <= t + 0.2) i = l.i; return i; };
const shots = V.map((v, k) => { const end = V[k + 1]?.t ?? D.duration; if (end - v.t < 1.4) throw new Error(`short shot "${v.title}" ${end - v.t}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { glow: true, santa: true }, actors: [], camera: { glow: v.glow, dof: 'off', transition: 'cut' }, lighting: v.light }; });
if (process.argv[2] === '--dry') { shots.forEach((s, i) => console.log(i, s.start_override, s.end_override, s.title)); process.exit(0); }
await call('PUT', `/api/episodes/${EP}/look`, { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', transition: 'cut', title_text: 'Where Is Santa?', title_seconds: 4.2, end_card: false });
const scene = await call('GET', `/api/episodes/${EP}/scene`);
for (const old of scene.shots || []) await call('DELETE', `/api/scene-shots/${old.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log(shots.length, 'shots written');
