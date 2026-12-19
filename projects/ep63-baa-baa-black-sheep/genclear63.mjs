import fs from 'fs';
const root = 'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow/';
const j = JSON.parse(fs.readFileSync(root + 'projects/ep63-baa-baa-black-sheep/shots/positions63.json', 'utf8'));
const seen = new Set(); const pts = []; const add = (x, z) => { const k = Math.round(x / 0.15) + ',' + Math.round(z / 0.15); if (seen.has(k)) return; seen.add(k); pts.push([+(Math.round(x / 0.15) * 0.15).toFixed(2), +(Math.round(z / 0.15) * 0.15).toFixed(2)]); };
for (const [, o] of j.frames) for (const n of ['teo', 'ama', 'nico', 'berry', 'clover']) if (o[n]) add(o[n][0], o[n][1]);
for (const m of Object.values(j.marks)) if (m && m.x != null) add(m.x, m.z);
const src = `// Episode 63: ground-cover keep-out points (generated from shots/positions63.json: the 4 fps xz tracks of Teo, Ama, Nico, Berry and Clover, deduplicated at 0.15 m, plus every set mark).
// Sheep63Set.js clears flowers, stems and grass within CLEAR_R of each point (CLIP round 2). Regenerate with the same recipe after the tracks change.
export const CLEAR_R = 0.45;
export const CLEAR_PTS = ${JSON.stringify(pts.flat())}; // flat [x0, z0, x1, z1, ...]
`;
fs.writeFileSync(root + 'client/src/engine/Sheep63Clear.js', src); console.log(pts.length, 'points');
