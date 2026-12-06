// Replaces single shot lines in direction.mjs by shot number. usage: node fix-shots.mjs  (edit the SWAPS list)
import fs from 'node:fs';
let s = fs.readFileSync(new URL('./direction.mjs', import.meta.url), 'utf8');
const SWAPS = {
  11: `sh(t(11), 'Silver bell', [0.35, 0.88, 0.55], [1.55, 0.62, -0.62], { fov: 36, solo: ['boy'], light: AMBER });`,
  19: `sh(t(19), 'The stove glows, the family gathers', [0.3, 1.1, 1.1], [-2.0, 0.95, -1.0], { to: [0.1, 1.1, 1.0], fov: 46, light: AMBER });`,
  27: `sh(t(27), 'The top is empty', [-0.9, 1.1, 1.4], [1.0, 1.3, -1.1], { fov: 36, solo: ['mommy'], light: TREEL });`,
  34: `sh(t(34), 'It shines like stars in the sky', [1.55, 0.95, 1.1], [0.7, 1.2, -1.9], { look2: [0.6, 1.55, -2.1], fov: 46, light: STARL });`,
};
for (const [n, line] of Object.entries(SWAPS)) {
  const lines = s.split('\n'); const i = lines.findIndex((l) => l.startsWith(`sh(t(${n}),`) || l.startsWith(`branch(t(${n}),`));
  if (i < 0) throw new Error('no shot ' + n); lines[i] = line; s = lines.join('\n');
}
fs.writeFileSync(new URL('./direction.mjs', import.meta.url), s);
console.log('swapped', Object.keys(SWAPS).join(','));
