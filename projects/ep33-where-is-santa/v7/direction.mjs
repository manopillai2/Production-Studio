// "Where Is Santa?" Version 7 (episode 42): the V6 shots with the V7 corrections (PLAN-V7.md): cameras, transitions, dream frame, santa9 flag. Performance: client/src/engine/Santa9.js.
// usage: node direction.mjs [--dry]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175';
const EP = JSON.parse(fs.readFileSync(path.join(DIR, 'state.json'), 'utf8')).episode;
const D = JSON.parse(fs.readFileSync(path.join(DIR, '../../../client/src/engine/santa-data.json'), 'utf8'));
const DREAM = { in: [10.2, 11.0], out: [14.5, 15.3] }; // the Frost-Frame Dream: shots 4-6 (Santa9Fx.js)
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${m} ${u}: ${j.error}`); return j; };
const r2 = (x) => Math.round(x * 1000) / 1000;

// Blue hour → starry evening. A warm key always comes from the camera side so faces stay bright; the moon is the cool rim.
const light = (t, o = {}) => {
  const k = Math.min(1, Math.max(0, (t - 20) / 90));
  return { preset: 'night', cine: { hemi: { sky: k < 0.5 ? '#9AAAE8' : '#8494DA', ground: '#5A4C7A', i: 0.95 - 0.15 * k }, sun: { color: '#FFDDB0', i: 1.9, pos: o.key || [-1.2, 1.6, 2.6] }, rim: { color: '#AFC0FF', i: 1.1 }, env: 0.32, ...(o.cine || {}) },
    grade: { exposure: 1.16 - 0.04 * k, sat: 1.12, contrast: 1.07, temp: 0.0, shadows: '#1C2860', highlights: '#FFF1DC', vignette: 0.2, bloom: 0.32, threshold: 0.88, ...(o.grade || {}) } };
};
const V = [];
/** a shot: start, title, eye, look, options (to / look2 = where the move ends; follow = keep a moving subject framed) */
const sh = (t, title, from, look, o = {}) => V.push({ t, title, glow: { from, look, fov: o.fov || 36, ...o }, light: light(t, o.light) });

// Act 1: Christmas Eve, the flight, the window
sh(0, 'Christmas Eve over the village', [4.2, 1.0, 8.5], [-1.2, 0.2, 0], { follow: 'sleigh', to: [3.4, 0.7, 7.2], look2: [-0.6, 0.1, 0], fov: 40 });
sh(3.4, 'Santa flies in', [0.7, 0.55, 4.4], [0.9, 0.45, 0], { follow: 'sleigh', fov: 40 });
sh(5.6, 'A glow at the window', [-10.15, 1.05, 0.3], [-10.25, 1.0, -1.4], { to: [-10.15, 1.03, 0.05], fov: 34 });
sh(8.2, 'Where is Santa?', [-9.95, 1.05, 0.85], [-9.95, 0.95, -1.5], { fov: 36, dream: true });
// DREAM (row 3): a fixed eye outside the house looks up at the sleigh coming down over the meadow (no window, no house)
sh(10.66, 'Over there! (the dream)', [-9.6, 1.2, 1.0], [0, 0, 0], { lookFollow: 'sleigh', fov: 50, dream: true, transition: 'dissolve' });
sh(12.84, 'The sleigh lands', [-8.2, 1.0, 7.9], [-10.3, 0.8, 4.2], { to: [-8.5, 1.0, 7.5], fov: 40, dream: true });
sh(14.9, 'Santa is here', [-9.0, 0.95, -0.2], [-10.3, 1.0, 3.6], { fov: 40, transition: 'dissolve' });
sh(17.7, 'Up, not down', [-8.9, 0.75, 2.5], [-9.1, 1.1, -0.8], { fov: 42 });
sh(19.75, 'Footprints in the snow', [-8.6, 0.36, 1.3], [-8.3, 0.0, 0.42], { to: [-6.7, 0.36, 1.3], look2: [-6.4, 0.0, 0.42], fov: 38 });
sh(21.4, 'They see the footprints', [-10.0, 1.05, -0.4], [-10.0, 0.92, -1.45], { fov: 42 });
// shot 11: frame-in-frame through the window, fixed eye 1.6 m from the glass (plan eye raised to y 1.3 and the look lowered to y 0.75: the sill is 0.56 m and the girl 1.02 m, so a level camera hides her arm behind the sill), gentle pan to the right after 25.4
sh(23.3, 'Which way do they go?', [-9.95, 1.3, 0.35], [-9.97, 0.75, -1.25], { look2: [-9.72, 0.75, -1.25], delay: 2.1, move: 1.6, fov: 34 });
// Act 2: the lane and the toy shop
sh(27.0, 'Out of the door', [-7.3, 0.95, 1.9], [-8.55, 0.85, -1.0], { fov: 42 });
sh(29.85, 'Can you spot him?', [-8.6, 3.0, 6.6], [-5.0, 0.4, -0.6], { fov: 44 });
sh(32.15, 'Ho, ho, ho', [-6.4, 0.95, 2.4], [-6.5, 0.7, 0.1], { fov: 38 });
sh(33.92, 'Santa peeks', [-1.95, 1.35, -2.3], [-1.95, 1.0, -0.4], { fov: 42 });
sh(36.75, 'The toy shop window', [-1.95, 1.05, -0.55], [-3.7, 0.72, -0.35], { fov: 40 });
sh(38.0, 'Red hat, black boots', [-3.35, 1.4, 2.0], [-2.0, 1.15, -0.5], { look2: [-2.0, 0.65, -0.5], delay: 0.9, move: 1.7, fov: 34 });
sh(41.75, 'Mommy sees him', [-3.4, 1.35, 1.3], [-4.45, 1.3, 0.3], { fov: 32 });
sh(42.6, 'Santa waves hello', [-3.3, 1.2, 0.95], [-1.98, 1.0, -0.5], { fov: 32 });
sh(44.4, 'Just missed him', [-3.0, 1.05, 3.0], [-3.0, 0.8, -0.5], { fov: 42 });
// Act 3: the yard, the reindeer, the mitten. Discoveries are shot from the clue's side, looking back at the faces.
sh(46.75, 'Follow the lane', [1.7, 0.85, 1.7], [-0.25, 0.65, -0.05], { follow: 'girl', fov: 40 });
sh(48.95, 'The sleigh!', [0.2, 2.4, 5.8], [1.6, 0.5, -1.6], { fov: 46 });
sh(51.05, 'Ho, ho, ho (together)', [-1.5, 0.95, 2.6], [-1.6, 0.7, -0.1], { fov: 38 });
sh(53.05, 'Santa hides', [6.15, 1.35, -1.75], [4.45, 1.1, -3.2], { fov: 36 });
sh(55.7, 'Two long ears', [2.0, 0.85, 0.7], [-0.4, 0.75, -0.25], { fov: 36 });
sh(59.3, 'A reindeer!', [-1.0, 1.15, 0.9], [2.4, 0.95, -1.4], { fov: 40 });
sh(61.0, 'Munching hay', [2.3, 1.1, 0.35], [3.3, 0.98, -1.45], { fov: 30 });
sh(63.0, 'Along the sleigh', [1.8, 0.85, 1.5], [-0.2, 0.65, -0.1], { follow: 'girl', fov: 42 });
sh(65.2, 'Gentle hands', [3.95, 0.95, 0.15], [2.3, 0.72, -0.6], { fov: 46 });
sh(67.62, 'What does it see?', [3.45, 0.85, -0.65], [2.0, 0.8, -0.2], { fov: 44 });
sh(68.7, 'Over there', [2.2, 1.75, -0.35], [3.85, 0.75, -2.3], { fov: 42 });
sh(70.02, 'The bells are near', [3.85, 0.9, 0.45], [2.2, 0.75, -0.5], { fov: 42 });
sh(71.76, 'Santa listens', [6.2, 1.4, -2.05], [4.45, 1.15, -3.2], { fov: 32 });
sh(74.68, 'See that mitten', [3.95, 0.9, -0.7], [1.85, 0.8, -0.05], { fov: 44 });
sh(77.4, 'Soft and red', [2.55, 1.4, -0.55], [3.65, 1.05, -1.7], { fov: 28 });
sh(79.54, 'Santa pats', [3.9, 0.95, -0.45], [2.0, 0.8, -0.1], { fov: 44 });
sh(81.0, "A reindeer's head", [5.5, 1.3, -0.55], [3.65, 1.0, -1.6], { to: [5.3, 1.28, -0.65], fov: 32 });
// Act 4: the tree
sh(83.94, "It's him!", [1.8, 0.85, 1.6], [-0.2, 0.65, -0.05], { follow: 'girl', fov: 42 });
sh(86.5, 'A glimpse of red', [4.0, 1.1, 1.6], [7.6, 0.9, -5.2], { fov: 34 });
sh(89.05, 'Ho, ho, ho (the tree)', [6.6, 1.0, 0.95], [4.6, 0.75, -1.2], { fov: 40 });
sh(90.98, 'Santa lights the tree', [9.9, 1.4, -7.9], [8.45, 1.2, -6.6], { fov: 40 });
sh(92.2, 'The first light', [3.4, 1.6, 3.7], [8.0, 1.6, -2.2], { fov: 46 });
sh(93.96, 'Off to the tree', [6.0, 1.5, 4.6], [7.0, 0.8, 0.3], { to: [6.4, 2.9, 6.8], look2: [8.5, 2.2, -1.5], fov: 46 });
sh(99.5, 'Counting the lights', [2.4, 1.0, -0.5], [-0.1, 0.65, -0.05], { follow: 'boy', fov: 38 });
sh(105.5, 'Four lights', [1.8, 0.9, 1.4], [-0.1, 0.8, -0.05], { follow: 'girl', fov: 38 });
sh(109.0, 'The star is dark', [9.4, 0.5, 4.3], [9.7, 2.5, -2.9], { look2: [9.7, 6.6, -2.9], fov: 54 });
sh(112.12, 'Where is Santa? (behind you!)', [8.1, 1.0, 3.3], [8.05, 1.05, -1.0], { fov: 40 });
// shot 48 (Santa mark moved to (12.2,-0.8) to clear the cocoa shop collider; eye moved back with it): boots and coat hem fill the frame, the tree is 63 degrees off-axis (out of frame), warm lantern bokeh
sh(114.2, 'Black boots!', [11.5, 0.28, 0.2], [12.2, 0.28, -0.8], { fov: 34, dof: 1.35 });
sh(116.4, 'Ho, ho, ho (all three)', [9.95, 0.9, 2.15], [8.6, 0.8, -0.35], { fov: 38 });
sh(118.24, "Look who's coming", [8.9, 1.05, 3.1], [9.5, 0.85, -0.8], { fov: 44 });
sh(119.56, 'Oh!', [9.95, 0.9, 1.05], [9.1, 0.83, -0.2], { fov: 24 });
sh(120.8, 'Oh, it is him!', [9.0, 0.95, 2.6], [8.8, 0.9, -0.2], { fov: 34 });
sh(121.96, "Santa's here!", [9.4, 0.75, 4.4], [9.6, 1.75, -1.4], { to: [9.45, 0.75, 4.0], fov: 52 });
sh(124.2, 'A big hello', [8.04, 0.85, 2.55], [9.5, 0.7, 0.2], { fov: 34, dof: 1.0 });
sh(125.9, 'Santa opens his sack', [9.2, 1.0, 2.8], [9.4, 0.65, 0.3], { fov: 34 });
sh(128.3, 'A present for her', [9.1, 0.9, 2.2], [9.2, 0.7, 0.1], { fov: 30 });
sh(129.9, 'She smiles', [8.5, 0.85, 1.6], [8.95, 0.78, -0.05], { fov: 26 });
sh(131.4, 'A second present', [11.0, 1.05, 1.7], [9.3, 0.7, 0.5], { fov: 32 });
sh(133.8, 'A present for him', [9.9, 0.95, 2.3], [9.2, 0.75, 0.3], { fov: 28 });
sh(135.7, 'Both presents', [10.3, 1.1, 3.7], [8.9, 0.8, 0.1], { fov: 36 });
sh(138.0, 'Thank you, Santa', [9.3, 0.95, 3.4], [9.1, 0.85, 0.2], { fov: 40 });
sh(139.5, 'Goodnight, village', [9.35, 0.95, 3.4], [9.4, 0.85, -0.35], { to: [9.4, 3.8, 8.2], look2: [9.6, 2.7, -2.0], move: 4.4, fov: 44, light: { grade: { exposure: 1.2 } } });

V.sort((a, b) => a.t - b.t);
const lineAt = (t) => { let i = 0; for (const l of D.lines) if (l.start <= t + 0.2) i = l.i; return i; };
const shots = V.map((v, k) => { const end = V[k + 1]?.t ?? D.duration; if (end - v.t < 0.8) throw new Error(`short shot "${v.title}" ${end - v.t}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { glow: true, santa2: false, santa3: true, santa4: true, santa5: true, santa6: true, santa8: true, santa9: true }, actors: [], camera: { glow: v.glow, dof: v.glow.dof ?? 'off', transition: v.glow.transition || 'cut', ...(v.glow.dream ? { dream: DREAM } : {}) }, lighting: v.light }; });
if (process.argv[2] === '--dry') { shots.forEach((s, i) => console.log(i + 1, s.start_override, s.end_override, s.title)); process.exit(0); }
await call('PUT', `/api/episodes/${EP}/look`, { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', transition: 'cut', title_text: 'Where Is Santa?', title_seconds: 3.0, end_card: false });
const scene = await call('GET', `/api/episodes/${EP}/scene`);
for (const old of scene.shots || []) await call('DELETE', `/api/scene-shots/${old.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log(shots.length, 'shots written to episode', EP);
