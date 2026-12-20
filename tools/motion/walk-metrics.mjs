// Walking numbers for v1 and v2 on the Lab walk scene (one short table; no rendering).
//   node tools/motion/walk-metrics.mjs [profile ...]
import { kit, engine } from './node-stage.mjs';
const { load, lib } = await kit();
const { loadMotion } = await import(engine('motion/index.js')); const { walkScene } = await import(engine('motion/lab/walk.js'));
const Legs = await import(engine('motion/v2/Legs.js'));
const profiles = process.argv.slice(2).length ? process.argv.slice(2) : ['toddler', 'child', 'adult', 'elderly'];
const FPS = 30; const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const out = {};
for (const profile of profiles) for (const v of ['v1', 'v2']) {
  const motion = await loadMotion('lab', { version: v }); const S = walkScene(profile); const sc = await S.build({ motion, load, lib }); const A = sc.actors[0];
  const R = A.restPos; const leg = R.LeftUpLeg.distanceTo(R.LeftLeg) + R.LeftLeg.distanceTo(R.LeftFoot);
  const T = sc.cast.lab.B[profile]; const rows = [];
  for (let f = 0; f <= S.duration * FPS; f++) {
    sc.pose(f / FPS); A.holder.updateMatrixWorld(true);
    const r = { f, hips: A.pos('Hips'), walking: (T.wW?.[f] || 0) > 0.9 };
    for (const s of ['Left', 'Right']) { r[s] = { ank: A.pos(`${s}Foot`), toe: A.pos(`${s}ToeBase`), an: Legs.ankleAngles(A, s), el: Legs.elbowBend(A, s), knee: 180 - A.pos(`${s}UpLeg`).sub(A.pos(`${s}Leg`)).angleTo(A.pos(`${s}Foot`).sub(A.pos(`${s}Leg`))) * 180 / Math.PI, stance: (T.stances[s] || []).some(([a, b]) => f >= a && f <= b) }; }
    rows.push(r);
  }
  const both = rows.flatMap((r) => [r.Left, r.Right]); const walk = rows.filter((r) => r.walking);
  // slide: how far a planted foot travels inside one stance (the smaller of ankle and toe, so a heel or toe roll is not a slide)
  let slide = 0; const rise = []; let lifts = [];
  for (const s of ['Left', 'Right']) {
    for (const [a, b] of T.stances[s]) { const P = rows.slice(a, Math.min(b + 1, rows.length)); if (P.length < 3) continue; const d = (k) => Math.max(...P.map((r) => Math.hypot(r[s][k].x - P[0][s][k].x, r[s][k].z - P[0][s][k].z))); slide = Math.max(slide, Math.min(d('ank'), d('toe'))); }
    for (let k = 1; k < T.stances[s].length; k++) { const a = T.stances[s][k - 1][1], b = Math.min(T.stances[s][k][0], rows.length - 1); if (b - a < 6) continue; const y = (f) => rows[f][s].ank.y - (rows[a][s].ank.y + (rows[b][s].ank.y - rows[a][s].ank.y) * (f - a) / (b - a)); const ys = []; for (let f = a; f <= b; f++) ys.push(y(f)); const peak = Math.max(...ys); if (peak < 0.008) continue; lifts.push(peak); rise.push(ys.findIndex((v2) => v2 >= 0.8 * peak) / (b - a)); }
  }
  const range = (s, k) => { const a = walk.map((r) => r[s][k]); return a.length ? pct(a, 0.98) - pct(a, 0.02) : NaN; };
  const stepsL = T.stances.Left.length + T.stances.Right.length;
  out[`${profile} ${v}`] = {
    'rise80%': +pct(rise, 0.5).toFixed(2), 'lift cm': +(pct(lifts, 0.5) * 100).toFixed(1), 'slide cm': +(slide * 100).toFixed(1),
    'ankle twist': +pct(both.map((x) => Math.abs(x.an.axial)), 0.98).toFixed(0), 'ankle tilt': +pct(both.map((x) => Math.abs(x.an.inversion)), 0.98).toFixed(0),
    'elbow range': +((range('Left', 'el') + range('Right', 'el')) / 2).toFixed(0), 'knee range': +((range('Left', 'knee') + range('Right', 'knee')) / 2).toFixed(0),
    'hip side cm': +((pct(walk.map((r) => r.hips.x), 0.98) - pct(walk.map((r) => r.hips.x), 0.02)) * 100).toFixed(1),
    'stance n': stepsL, 'speed': sc.cast.lab.report[profile].walks[0]?.mps, 'leg m': +leg.toFixed(2),
  };
}
console.table(out);
