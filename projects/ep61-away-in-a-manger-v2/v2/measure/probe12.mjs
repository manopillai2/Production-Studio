import { load61 } from '../../check.mjs';
const { S, THREE } = await load61({});
const cam = { position: new THREE.Vector3(0, 1.4, 2) }; const A = S.actors.mary; const T = S.lab.B.mary; const D = 180 / Math.PI;
const ang = (a, b, c) => { const u = A.pos(a).sub(A.pos(b)), v = A.pos(c).sub(A.pos(b)); return 180 - u.angleTo(v) * D; };
for (const t of [20.5, 20.9, 21.0, 21.2, 21.4, 21.6, 21.75, 22.0, 27.8, 28.0, 28.3, 28.6, 28.75, 29.0]) { S.pose(t, cam); const out = [t.toFixed(2)];
  for (const s of ['Left', 'Right']) { const p = A.pos(s + 'Foot'), q = A.pos(s + 'ToeBase'); out.push(`${s[0]} knee ${ang(s + 'UpLeg', s + 'Leg', s + 'Foot').toFixed(0)} ankH ${((p.y - S.ground(p.x, p.z) - A.restPos[s + 'Foot'].y) * 100).toFixed(1)} toeH ${((q.y - S.ground(q.x, q.z) - A.restPos[s + 'ToeBase'].y) * 100).toFixed(1)}`); }
  const st = (T.stances.Left || []).findIndex(([a, b]) => t * 30 >= a && t * 30 <= b); out.push('Lstance ' + st + (st >= 0 ? (T.stancePiv?.Left?.[st] ? 'P ' : ' ') + T.stances.Left[st].map(x => (x / 30).toFixed(2)).join('-') : ''), 'hipsY ' + A.pos('Hips').y.toFixed(3), 'seg ' + S.lab.segAt(T, t).clip);
  console.log(out.join(' | ')); }
process.exit(0);
