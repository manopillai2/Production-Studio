// babycheck.mjs: names, sizes, eye-look range and brow/hood clearance of baby.glb (node chars/babycheck.mjs)
import fs from 'node:fs';
import { load } from './measure66.mjs';
const G = load(new URL('../../../storage/media/episode-66-cast/j/baby.glb', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1').replace(/%20/g, ' '));
const J = G.J;
const q = (r = [0, 0, 0, 1], v) => { const [x, y, z, w] = r; const t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]]; };
const parent = {}; J.nodes.forEach((n, i) => (n.children || []).forEach((c) => (parent[c] = i)));
const world = (i, p) => { for (; i !== undefined; i = parent[i]) { const n = J.nodes[i]; const s = n.scale || [1, 1, 1]; const t = n.translation || [0, 0, 0]; p = q(n.rotation, p.map((v, c) => v * s[c])).map((v, c) => v + t[c]); } return p; };
const meshes = G.meshes.map((m) => ({ name: m.name, morph: Object.keys(m.morph), pos: m.pos.map((p) => world(J.nodes.indexOf(m.node), p)) }));
const bb = (ms) => { const P = ms.flatMap((m) => m.pos); return [0, 1, 2].map((c) => [Math.min(...P.map((p) => p[c])), Math.max(...P.map((p) => p[c]))].map((v) => +v.toFixed(4))); };
const names = J.nodes.map((n) => n.name);
const need = ['Head', 'Face', 'HandPeek', 'Thumb', 'Finger0', 'Finger3', 'EyelidL', 'EyelidR', 'EyeBallL', 'EyeBallR', 'BrowL', 'BrowR', 'Mouth', 'MouthPivot', 'Swaddle'];
console.log('missing nodes:', need.filter((n) => !names.includes(n)).join(',') || 'none', '| long lashes:', names.filter((n) => /^LashHair/.test(n)).length);
console.log('morphs:', [...new Set(meshes.flatMap((m) => m.morph))].join(','));
const all = bb(meshes.filter((m) => !/^(Palm|Cuff|Wrist|Phal|TipS|Nail|ThumbS)/.test(m.name)));
console.log('bounds x,y,z (hand aside):', JSON.stringify(all), 'length', (all[0][1] - all[0][0]).toFixed(3));
const hs = bb(meshes.filter((m) => m.name === 'HeadSkin')); console.log('head skin size', hs.map((a) => (a[1] - a[0]).toFixed(4)).join(' x '), 'centre', hs.map((a) => ((a[0] + a[1]) / 2).toFixed(4)).join(','));
const hood = meshes.filter((m) => /^Hood_/.test(m.name)).flatMap((m) => m.pos);
let gap = 9; for (const m of meshes.filter((m) => /^BrowLine/.test(m.name))) for (const p of m.pos) for (const h of hood) gap = Math.min(gap, Math.hypot(p[0] - h[0], p[1] - h[1] , p[2] - h[2]));
console.log('brow to hood min gap (mm)', (gap * 1000).toFixed(1));
for (const n of ['L', 'R']) { const i = names.indexOf('Iris' + n), w = names.indexOf('EyeWhite' + n);
  const P = (k) => meshes.find((m) => m.name === names[k]).pos; const sz = (k) => { const a = P(k); let d = 0; for (const p of a) for (let j = 0; j < a.length; j += 7) d = Math.max(d, Math.hypot(p[0] - a[j][0], p[1] - a[j][1], p[2] - a[j][2])); return d; };
  console.log('eye', n, 'white dia mm', (sz(w) * 1000).toFixed(1), 'iris dia mm', (sz(i) * 1000).toFixed(1), 'ratio', (sz(i) / sz(w)).toFixed(2)); }
