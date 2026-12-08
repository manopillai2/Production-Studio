import fs from 'node:fs';
const edit = (p, pairs) => { let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(`${p}: ${a}`); s = s.replace(a, () => b); } fs.writeFileSync(p, s); };
edit('client/src/engine/Santa10.js', [['const F = s.actors.santa.face; if (F) { const orig = F.pose.bind(F); F.pose =', 'const F = s.actors.santa.face; if (F) { s.santaPose = F.pose; const orig = F.pose.bind(F); F.pose =']]);
edit('client/src/engine/Santa9Set-home.js', [
  ["I.cyl('matte', '#F6EBD8', 0.025, 0.025, 0.12, -9.6, 0.66, iz1 - 0.06, 10); I.sph('lit', '#FFC060', 0.025, -9.6, 0.74,", "I.cyl('matte', '#F6EBD8', 0.025, 0.025, 0.12, HOME_OPT.candleX, 0.66, iz1 - 0.06, 10); I.sph('lit', '#FFC060', 0.025, HOME_OPT.candleX, 0.74,"],
  ['function snowflakeTexture() {', 'function snowflakeTexture() {'],
]);
let h = fs.readFileSync('client/src/engine/Santa9Set-home.js', 'utf8'); h = h.replace('function snowflakeTexture() {', "/** opt-in switch for later versions (default = the V9 home unchanged) */\nexport const HOME_OPT = { candleX: -9.6 };\n\nfunction snowflakeTexture() {"); fs.writeFileSync('client/src/engine/Santa9Set-home.js', h);
edit('client/src/engine/SceneEngine.js', [
  ["import { Santa10Stage } from './Santa10.js';", "import { Santa11Stage } from './Santa11.js'; // ep 42 V9: last corrections before 4K (opt-in: setting.santa11)\nimport { Santa10Stage } from './Santa10.js';"],
  ['const glow = shots.some((s) => s.setting?.santa10) ?', 'const glow = shots.some((s) => s.setting?.santa11) ? await Santa11Stage.create(Object.fromEntries(assets.map((a) => [a.name, a]))) : shots.some((s) => s.setting?.santa10) ?']]);
edit('projects/ep33-where-is-santa/v8/direction.mjs', [['santa10: true }', 'santa10: true, santa11: true }'],
  ['{ to: [9.4, 3.8, 8.55], look2: [9.6, 2.7, -1.65], move: 4.4, fov: 44,', '{ to: [9.4, 3.6, 9.6], look2: [9.65, 4.1, -1.65], move: 3.4, fov: 48,']]);
