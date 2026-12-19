// Pre-lock FK ankle vs lock correction for one scene/person/side: node feet2.mjs <scene> <who> <Left|Right> <from> <to>
import { loadLab } from './harness.mjs';
const [id, who, s, a, b] = process.argv.slice(2); const { S } = await loadLab({}); const sc = S.scenes.find((x) => x.id === id);
const A = S.actors[who]; const T = S.B[sc.num][who]; const ankH = A.restPos.LeftFoot.y; const R = T.rec.ank[s], C = T.fix[s];
console.log('stances', JSON.stringify(T.stances[s].filter(([x]) => x / 30 > +a - 1 && x / 30 < +b + 1)));
for (let f = Math.round(a * 30); f <= Math.round(b * 30); f++) { const p = R[f], q = R[f - 1];
  console.log((f / 30).toFixed(2), 'fkH', ((p.y - ankH) * 1000).toFixed(1), 'fkV', (Math.hypot(p.x - q.x, p.z - q.z) * 30).toFixed(2), 'corr', [0, 1, 2].map((k) => (C[f * 3 + k] * 100).toFixed(1)).join(','), 'con', T.con[f * 2 + (s === 'Right' ? 1 : 0)]); }
