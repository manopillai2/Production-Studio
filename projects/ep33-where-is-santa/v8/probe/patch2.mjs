import fs from 'node:fs';
const edit = (p, pairs) => { let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(`${p}: ${a}`); s = s.replace(a, () => b); } fs.writeFileSync(p, s); };
edit('client/src/engine/Santa10.js', [
  ['SACK_HUG = V(10.45, 0, 0.0);', 'SACK_HUG = V(10.45, 0, 0.7);'],
  // presents ride in whichever place the sack stands now
  ['sackPoint(j) { return SACK_GIVE.clone()', 'sackPoint(j) { return SACK.clone()'],
  // the boy goes round BEHIND Santa to wait beside Mommy, so he never walks across the lens
  ["[125.95, 126.7, 9.65, 1.35, -1.6, { run: true }], [126.7, 127.7, 8.8, 1.4, -2.0, { run: true }], [127.7, 128.6, 8.25, 1.08, 2.3], [132.2, 133.1,", "[125.9, 126.6, 10.2, -0.1, -2.8, { run: true }], [126.6, 127.4, 9.45, -0.5, -1.57, { run: true }], [127.4, 128.3, 8.45, -0.5, 0.9, { run: true }], [132.2, 133.1,"],
  ['[131.45, 132.5, 8.35, 0.3, 1.2]', '[131.45, 132.5, 8.35, 0.85, 1.9]'],
  ["[114.22, 115.35, 12.2, -0.8, -1.73]", "[114.2, 115.15, 12.2, -0.8, -1.73]"],
  ['[114.18, 114.2, 12.95, -0.05, -2.3, { jump: true }]', '[114.17, 114.19, 12.78, -0.22, -2.3, { jump: true }]'],
  ['if (this.windowFlakes) this.windowFlakes.visible = t < 21.4 || t >= 27.0;', 'for (const o of this.windowDeco || []) o.visible = t < 21.4 || t >= 27.0; // shots 10-11: nothing on the glass in front of the faces'],
  ["s.windowFlakes = null; s.set.group.traverse((o) => { if (o.name === 'windowFlakes') s.windowFlakes = o; });", "s.windowDeco = []; s.set.group.traverse((o) => { if (o.name === 'windowFlakes' || o.name === 'frostGlass') s.windowDeco.push(o); });"],
]);
edit('projects/ep33-where-is-santa/v8/direction.mjs', [
  ['[-9.95, 1.15, 0.55], [-9.95, 1.0, -1.55], { fov: 40 }', '[-9.95, 1.42, 0.55], [-9.95, 0.9, -1.55], { fov: 40 }'],
  ['[-3.0, 1.2, 2.25], [-3.45, 0.7, -0.35], { fov: 36 }', '[-4.25, 1.2, 2.25], [-3.35, 0.7, -0.35], { fov: 36 }'],
  ["[0.9, 1.15, 2.5], [-0.05, 0.62, -0.05], { follow: 'boy', fov: 40 }", "[2.0, 1.75, 1.5], [-0.05, 0.6, -0.05], { follow: 'boy', fov: 40 }"],
]);
