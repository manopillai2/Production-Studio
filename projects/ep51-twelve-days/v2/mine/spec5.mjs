import fs from 'node:fs'; import { OUT } from './spec.mjs';
Object.assign(OUT, JSON.parse(fs.readFileSync('mine/spec.json', 'utf8')));
const keys = (a) => ({ keys: a.map(([t, f, l, v]) => ({ t, from: f, look: l, fov: v })) });
const C = [7.5, 1.6, 16.2]; OUT[47] = keys([[136.658, C, [-2.4, 1.9, 22.1], 17], [138.0, C, [-2.4, 1.9, 22.1], 17], [138.9, C, [5.4, 0.5, 11.8], 30], [141.22, C, [5.4, 0.5, 11.8], 30]]);
const P = [1.5, 0.9, 13.0]; OUT[15] = keys([[46.103, P, [5.3, 0.4, 11.4], 34], [48.2, P, [5.3, 0.4, 11.4], 34], [49.2, P, [0.2, 1.4, 8.4], 30], [50.5, P, [0.2, 1.4, 8.4], 30]]);
OUT[30] = { from: [1.0, 2.0, 11.2], look: [-0.4, 2.2, 8.9], fov: 36 };
delete OUT[4]; // keep the base camera for 4
fs.writeFileSync('mine/spec.json', JSON.stringify(OUT));
