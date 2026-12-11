import fs from 'node:fs'; import { OUT, kidsCam, polar, r3 } from './spec.mjs';
Object.assign(OUT, JSON.parse(fs.readFileSync('mine/spec.json', 'utf8')));
const keys = (a) => ({ keys: a.map(([t, f, l, v]) => ({ t, from: f, look: l, fov: v })) });
const C = [7.5, 1.6, 16.2]; OUT[47] = keys([[136.658, C, [-2.4, 1.8, 22.1], 26], [138.0, C, [-2.4, 1.8, 22.1], 26], [138.9, C, [5.4, 0.5, 11.8], 32], [141.22, C, [5.4, 0.5, 11.8], 32]]);
const E = [8.5, 1.2, 9.5]; OUT[15] = keys([[46.103, E, [5.3, 0.4, 11.4], 32], [48.2, E, [5.3, 0.4, 11.4], 32], [49.2, E, [0.2, 1.5, 8.4], 34], [50.5, E, [0.2, 1.5, 8.4], 34]]);
OUT[30] = { from: [3.0, 2.2, 12.5], look: [0.0, 2.0, 8.6], fov: 34 };
OUT[4] = kidsCam(4, 3.3, 32, 0.9, 10);
fs.writeFileSync('mine/spec.json', JSON.stringify(OUT));
