import fs from 'node:fs';
const edit = (p, pairs, out = p) => { let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(`${p}: ${a}`); s = s.replace(a, () => b); } fs.writeFileSync(out, s); };
edit('client/src/engine/Santa9Set.js', [
  ['  { const sx = 5.6, sz = 2.4; B.sph(', '  if (OPT.snowman) { const sx = 5.6, sz = 2.4; B.sph('],
  ['/** Hide the old village objects', '/** opt-in switches for later versions (default = the V9 set unchanged) */\nexport const OPT = { snowman: true };\n\n/** Hide the old village objects'],
  ["id: 'plazaSnowman' }); }", "id: 'plazaSnowman' }); }\n  if (!OPT.snowman) out.colliders.push({ kind: 'circle', x: 5.6, z: 2.4, r: 0.45, id: 'plazaSnowman' });"]]);
edit('client/src/engine/Santa9Set-home.js', [['flakes.renderOrder = 5; add(flakes);', "flakes.renderOrder = 5; flakes.name = 'windowFlakes'; add(flakes);"]]);
edit('client/src/engine/SceneEngine.js', [
  ["import { Santa9Stage } from './Santa9.js';", "import { Santa10Stage } from './Santa10.js'; // ep 42 V8: the user's v2 feedback (opt-in: setting.santa10, extends Santa9)\nimport { Santa9Stage } from './Santa9.js';"],
  ['const glow = shots.some((s) => s.setting?.santa9) ?', 'const glow = shots.some((s) => s.setting?.santa10) ? await Santa10Stage.create(Object.fromEntries(assets.map((a) => [a.name, a]))) : shots.some((s) => s.setting?.santa9) ?']]);
fs.copyFileSync('projects/ep33-where-is-santa/v7/state.json', 'projects/ep33-where-is-santa/v8/state.json');
let L = fs.readFileSync('projects/ep33-where-is-santa/v7/direction.mjs', 'utf8').split('\n');
const line = (title, next) => { const i = L.findIndex((l) => l.startsWith('sh(') && l.includes(`'${title}'`)); if (i < 0) throw new Error(title); if (next) L[i] = next; else L.splice(i, 1); };
line('They see the footprints', "sh(21.4, 'They see the footprints', [-9.95, 1.15, 0.55], [-9.95, 1.0, -1.55], { fov: 40 });");
line('Which way do they go?', "sh(23.3, 'Which way do they go?', [-9.8, 1.35, 0.7], [-9.55, 0.85, -1.35], { fov: 44 });");
line('The toy shop window', "sh(36.75, 'The toy shop window', [-3.0, 1.2, 2.25], [-3.45, 0.7, -0.35], { fov: 36 });");
line('Counting the lights', "sh(99.5, 'Counting the lights', [0.9, 1.15, 2.5], [-0.05, 0.62, -0.05], { follow: 'boy', fov: 40 });");
line('Four lights', "sh(105.5, 'Four lights', [0.5, 1.15, 2.6], [-0.15, 0.7, -0.05], { follow: 'girl', fov: 40 });");
line('A big hello', "sh(124.2, 'A big hello', [9.46, 1.0, 2.75], [9.46, 0.72, 0.35], { to: [9.46, 0.98, 2.45], fov: 32, dof: 1.0 });");
line('Santa opens his sack', "sh(125.9, 'Santa opens his sack', [9.2, 1.15, 3.2], [9.15, 0.65, 0.4], { fov: 32 });");
line('A present for her', "sh(128.3, 'A present for her', [9.25, 1.05, 2.9], [9.15, 0.7, 0.35], { fov: 30 });");
line('She smiles', null);
line('A second present', "sh(131.4, 'A second present', [9.5, 1.15, 3.3], [9.1, 0.7, 0.45], { fov: 32 });");
line('A present for him', "sh(133.8, 'A present for him', [9.35, 1.05, 3.0], [9.15, 0.72, 0.4], { fov: 28 });");
let s = L.join('\n').replace('santa9: true }', 'santa9: true, santa10: true }').replace('// "Where Is Santa?" Version 7 (episode 42):', '// "Where Is Santa?" Version 8 (episode 42, the user\'s v2 feedback, see REGISTER.md); based on Version 7:');
if (!s.includes('santa10: true')) throw new Error('flag');
fs.writeFileSync('projects/ep33-where-is-santa/v8/direction.mjs', s);
