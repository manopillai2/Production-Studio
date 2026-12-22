import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
for (const f of ['episode-67-cast/j/teo63', 'episode-67-cast/j/ama63', 'episode-67-cast/j/nico63', 'episode-65-cast/mama65']) {
  const sc = await load(f); const seen = new Map();
  sc.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { const k = o.name + '|' + (m.name || '?') + '|' + (m.color ? '#' + m.color.getHexString() : '') + (m.map ? ' map' : ''); seen.set(k, 1); } });
  console.log(f, [...seen.keys()].join('\n   '));
}
process.exit(0);
