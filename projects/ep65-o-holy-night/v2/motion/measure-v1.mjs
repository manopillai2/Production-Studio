// Ep 65 v1 root causes (read-only on the v1 stage): trunk lean, the wrist against the forearm, clearances at 211-215 s. Numbers only.
//   node measure-v1.mjs [--only lean,wrist,clip] [--from 0] [--to 310] [--fps 2]
import { load65, engine } from '../../check.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]; };
const only = opt('--only', 'lean,wrist,clip').split(','); const from = +opt('--from', 0), to = +opt('--to', 310), fps = +opt('--fps', 2);
const { S, THREE, M } = await load65();
const U = await import(engine('motion/v2/skills/holy65bposture.js'));
const P = await import(engine('motion/v2/skills/posture.js'));
const W = await import(engine('motion/v2/skills/holy65bwrist.js'));
const cam = { position: new THREE.Vector3(2.5, 0.9, 3) };
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) * p)] : 0; };
const f = (x) => x.toFixed(1);
if (only.includes('lean')) {
  const rest = {}; for (const n of M.NAMES) rest[n] = U.restLean(S.actors[n]);
  const stat = {};
  const add = (k, v, t) => (stat[k] ||= []).push([v, t]);
  const EX = M.BOWS;
  for (let t = from; t <= to; t += 1 / fps) {
    // the captured body alone (walk / idle), before the film's layers
    S.cast.pose(t);
    const base = {}; for (const n of M.NAMES) base[n] = U.trunkLean(S.actors[n], rest[n]);
    S.pose(t, cam);
    for (const n of M.NAMES) { const A = S.actors[n]; if (!A.holder.visible) continue;
      if ((EX[n] || []).some(([a, b]) => t > a - 1 && t < b + 1)) continue;
      const L = U.trunkLean(A, rest[n]); const post = (M.POSTURES[n] || []).find((q) => t > q.a && t < q.b + q.rise);
      const kind = !post ? 'stand' : post.kind === 'sit' ? 'sit' : post.kind === 'tiptoe' ? 'stand' : post.kind; 
      add(`${n}|${kind}|fwd`, L.fwd, t); add(`${n}|${kind}|side`, Math.abs(L.side), t); add(`${n}|${kind}|head`, L.head * 100, t);
      if (!post) add(`${n}|capture|fwd`, base[n].fwd, t);
      if (S.lean?.[n] > 1) add(`${n}|reachLean|deg`, S.lean[n], t);
    }
  }
  console.log('trunk lean (deg from the rest line, forward +), head forward of the neck (cm); median / p95 / max @t, samples');
  for (const [k, v] of Object.entries(stat).sort()) { const a = v.map((x) => x[0]); const mx = v.reduce((m, x) => (x[0] > m[0] ? x : m)); console.log(`  ${k.padEnd(30)} ${f(pct(a, 0.5)).padStart(6)} ${f(pct(a, 0.95)).padStart(6)} ${f(mx[0]).padStart(6)} @${mx[1].toFixed(1)}  n=${a.length}`); }
}
if (only.includes('wrist')) {
  const ref = {}; for (const n of M.NAMES) ref[n] = W.wristRef(S.actors[n]);
  console.log('wrists at the user time 83 s (v1): flex + = palm side, - = bent back; dev + = thumb side; twist about the fingers');
  for (const t of [80.5, 82, 83, 84, 85.5]) { S.pose(t, cam);
    for (const n of ['mama']) for (const side of ['Left', 'Right']) { const a = W.wristAngles(S.actors[n], side, ref[n]); console.log(`  t=${t} ${n} ${side.padEnd(5)} flex ${f(a.flex).padStart(6)} dev ${f(a.dev).padStart(6)} twist ${f(a.twist).padStart(6)}  jobs: ${(S.jobs?.[n] || []).filter((j) => j.side === side).map((j) => `${j.preset}${j.kind ? '/' + j.kind : ''} w${j.w.toFixed(2)}`).join(', ')}  reachLean ${S.lean?.[n]?.toFixed(1) ?? '-'}`); } }
  const bad = {}; let N = 0;
  for (let t = from; t <= to; t += 1 / fps) { S.pose(t, cam); for (const n of M.NAMES) { const A = S.actors[n]; if (!A.holder.visible) continue; for (const side of ['Left', 'Right']) {
    if (!(S.jobs?.[n] || []).some((j) => j.side === side && j.w > 0.5)) continue; const a = W.wristAngles(A, side, ref[n]); const o = (bad[n] ||= { n: 0, bad: 0, ext: 0, at: 0, tw: 0, twAt: 0 }); o.n++;
    if (!W.inLimits(a)) o.bad++; if (-a.flex > o.ext) { o.ext = -a.flex; o.at = t; } if (Math.abs(a.twist) > o.tw) { o.tw = Math.abs(a.twist); o.twAt = t; } } } }
  console.log('all hand-job frames: share outside the limits, worst bend back, worst twist');
  for (const [n, o] of Object.entries(bad)) console.log(`  ${n.padEnd(10)} ${o.bad}/${o.n} out  back ${f(o.ext)} @${o.at.toFixed(1)}  twist ${f(o.tw)} @${o.twAt.toFixed(1)}`);
}
if (only.includes('clip')) {
  const caps = {}; for (const n of ['mama', 'mira', 'kai']) caps[n] = P.capsules(S.actors[n]);
  console.log('v1 209.5-219 s: Mama against the children (body capsule overlap cm, root distance m, Mama hips height m)');
  const worst = { mira: { d: 0 }, kai: { d: 0 } };
  for (let t = 209.5; t <= 219.001; t += 1 / 12) { S.pose(t, cam); const R = caps.mama();
    const row = ['mira', 'kai'].map((n) => { const o = P.overlap(caps[n](), R); const a = S.actors[n].holder.position, b = S.actors.mama.holder.position; const d = Math.hypot(a.x - b.x, a.z - b.z); if (o.depth > worst[n].d) worst[n] = { d: o.depth, t, pair: o.pair, root: d }; return `${n} ${f(o.depth * 100)} (${o.pair || '-'}) ${d.toFixed(2)}`; });
    if (Math.abs(t * 2 - Math.round(t * 2)) < 1e-3) console.log(`  ${t.toFixed(1)}  ${row.join(' | ')}  hips ${S.actors.mama.pos('Hips').y.toFixed(2)}`); }
  for (const [n, w] of Object.entries(worst)) console.log(`  worst ${n}: ${f(w.d * 100)} cm @${w.t?.toFixed(2)} ${w.pair} root distance ${w.root?.toFixed(2)}`);
}
process.exit(0);
