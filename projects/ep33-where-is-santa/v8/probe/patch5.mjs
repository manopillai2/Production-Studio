import fs from 'node:fs';
const edit = (p, pairs) => { let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(`${p}: ${a}`); s = s.replace(a, () => b); } fs.writeFileSync(p, s); };
// the whole hug / gift group stands 0.35 m further from the hedge ring, so the boy can pass behind Santa
edit('client/src/engine/Santa10.js', [
  ['const SANTA_AT = [9.45, 0.25];', 'const SANTA_AT = [9.45, 0.6];'],
  ['const GIVE = [8.884, 0.503];', 'const GIVE = [8.884, 0.853];'],
  ['const SACK_GIVE = V(9.72, 0, 0.75), SACK_HUG = V(10.45, 0, 0.7);', 'const SACK_GIVE = V(9.72, 0, 1.1), SACK_HUG = V(10.45, 0, 1.05);'],
  ['const HUG_AT = { girl: [9.11, 0.5], boy: [9.81, 0.52] };', 'const HUG_AT = { girl: [9.11, 0.85], boy: [9.81, 0.87] };'],
  ['[121.3, 123.2, 8.95, 1.15, 2.7,', '[121.3, 123.2, 8.95, 1.5, 2.7,'],
  ['[131.45, 132.5, 8.35, 0.85, 1.9], [137.3, 138.1, 8.35, 0.35, 0.25]', '[131.45, 132.5, 8.35, 1.2, 1.9], [137.3, 138.1, 8.35, 0.7, 0.25]'],
  ['[121.0, 122.1, 9.35, 1.2, 0.8, { run: true }], [122.15, 123.0, 9.98, 1.1, -2.8,', '[121.0, 122.1, 9.35, 1.55, 0.8, { run: true }], [122.15, 123.0, 9.98, 1.45, -2.8,'],
  ['[125.9, 126.6, 10.2, -0.1, -2.8, { run: true }], [126.6, 127.4, 9.45, -0.5, -1.57, { run: true }], [127.4, 128.3, 8.45, -0.5, 0.9,', '[125.9, 126.6, 10.15, 0.25, -2.8, { run: true }], [126.6, 127.4, 9.45, -0.1, -1.57, { run: true }], [127.4, 128.3, 8.5, -0.05, 0.9,'],
  ['[137.3, 138.1, 9.0, 0.88, 0.05]', '[137.3, 138.1, 9.0, 1.23, 0.05]'],
  ["moves('mommy', 121.5, 137.5, [[121.7, 122.7, 7.8, -0.35, 0.9], [126.0, 127.5, 7.7, 0.0, 1.3], [136.1, 137.0, 7.75, 0.05, 0.45]]);", "moves('mommy', 121.5, 137.5, [[121.7, 122.7, 7.8, 0.0, 0.9], [126.0, 127.5, 7.7, 0.35, 1.3], [136.1, 137.0, 7.75, 0.4, 0.45]]);"],
  ['[96.6, 109.8, 7.65, -0.7, 0.2]', '[96.6, 99.0, 5.4, -1.3, 1.4], [99.0, 109.8, 7.65, -0.7, 0.2]'],
  ['[94.6, 96.6, 4.75, -0.85, 1.3]', '[94.6, 96.6, 4.5, -1.35, 1.4]'],
]);
let s = fs.readFileSync('projects/ep33-where-is-santa/v8/direction.mjs', 'utf8');
s = s.split('\n').map((l) => { const m = l.match(/^sh\(([\d.]+),/); if (!m || +m[1] < 124.2) return l;
  const bump = (a) => a.replace(/\[([\d.-]+), ([\d.-]+), ([\d.-]+)\]/g, (_, x, y, z) => `[${x}, ${y}, ${Math.round((+z + 0.35) * 100) / 100}]`); return bump(l); }).join('\n');
fs.writeFileSync('projects/ep33-where-is-santa/v8/direction.mjs', s);
