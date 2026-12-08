import fs from 'node:fs';
const edit = (p, pairs) => { let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(`${p}: ${a}`); s = s.replace(a, () => b); } fs.writeFileSync(p, s); };
edit('client/src/engine/Santa10.js', [
  ["  for (const n of ['girl', 'boy', 'mommy', 'santa']) { delete c[n].path; delete c[n].lookSlow; }", `  // joyful: the boy and Mommy smile instead of the blank "wonder / curious" faces (the surprise at 119.5-121 stays)
  for (const n of ['boy', 'mommy']) for (const k of c[n].mood) if ((k.m === 'wonder' || k.m === 'curious') && !(k.t >= 119 && k.t < 121)) k.m = 'joy';
  look('boy', [[21.0, 'camera', 0.5], [23.3, 'prints2', 0.8]], 20.9, 23.4);
  for (const n of ['girl', 'boy', 'mommy', 'santa']) { delete c[n].path; delete c[n].lookSlow; }`]]);
