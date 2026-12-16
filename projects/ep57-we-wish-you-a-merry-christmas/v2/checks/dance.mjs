// PLAN-B F7 gates read from the move table: distinct moves, longest run of one move per dancer, distinct moves per bar.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../../../../client/src/engine/Xmas57Dance.js', import.meta.url), 'utf8');
const rows = [...src.matchAll(/^ {2}(\w+): '([A-Z ]+)',$/gm)].map((m) => [m[1], m[2].split(' ')]);
console.log('distinct moves', new Set(rows.flatMap((r) => r[1])).size);
for (const [n, r] of rows) { let best = 1, run = 1, code = r[0]; for (let i = 1; i < r.length; i++) { run = r[i] === r[i - 1] ? run + 1 : 1; if (run > best) { best = run; code = r[i]; } } console.log(n, 'bars', r.length, 'distinct', new Set(r).size, 'longest run', best, code); }
const per = rows[0][1].map((_, i) => new Set(rows.map((r) => r[1][i])).size);
console.log('distinct moves per bar', per.join(' '), 'min', Math.min(...per));
