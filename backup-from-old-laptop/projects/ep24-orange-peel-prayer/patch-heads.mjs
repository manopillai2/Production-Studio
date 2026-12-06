// Calmer head movement in three shots (found by motion.mjs). Applied once, from the repo root.
import fs from 'node:fs';
const F = 'projects/ep24-orange-peel-prayer/direction.mjs'; let s = fs.readFileSync(F, 'utf8');
if (process.argv[2] === 'tree') { // the tree is almost behind the bunny, so looking at it snapped the head
  const a = "bun: { gaze: look(['holly', 0], [[1.4, 1.2, -2.1], w(n, 3, s0)], ['front', 2.5]) },"; if (s.split(a).length !== 2) throw new Error('not unique');
  fs.writeFileSync(F, s.replace(a, "bun: { gaze: look(['holly', 0], ['front', w(n, 3, s0)]) },")); console.log('ok'); process.exit(0);
}
if (process.argv[2] === 'faces') { // glancing at the tree turned the children's faces away from the viewer
  for (const [a, b] of [
    ["holly: { gaze: look(['bun', 0], [[1.4, 1.0, -2.1], w(n, 3, s0)], ['front', 2.7]),", "holly: { gaze: look(['bun', 0], ['front', w(n, 3, s0)]),"],
    ["leo: { gaze: look(['bun', 0], [[1.4, 1.0, -2.1], w(n, 3, s0)]),", "leo: { gaze: look(['bun', 0], ['front', w(n, 3, s0) + 0.3]),"],
  ]) { if (s.split(a).length !== 2) throw new Error('not unique: ' + a); s = s.replace(a, () => b); }
  fs.writeFileSync(F, s); console.log('ok'); process.exit(0);
}
for (const [a, b] of [
  ["['front', 2.5]), actions: [A('nod', 2.2, { nods: 1, seconds: 0.9 })] },", "['front', 2.5]) },"],
  ["gaze: look(['holly', 0], ['front', w(n, 5, s0) + 0.2]), actions", "gaze: look(['holly', 0]), actions"],
  ["gaze: look(['front', 0], ['leo', w(26, 4, s0)], ['front', 2.2]), lean", "gaze: look(['front', 0]), lean"],
]) { if (s.split(a).length !== 2) throw new Error('not unique: ' + a); s = s.replace(a, () => b); }
fs.writeFileSync(F, s); console.log('ok');
