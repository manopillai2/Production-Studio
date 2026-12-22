// Ep 66 local technical check (no renderer, no picture review): poses the stage over the whole song and measures the body contract.
//   node projects/ep66-silent-night/check.mjs [--step 0.1] [--from 0 --to 149.9]
import path from 'node:path';
import { kit, engine, ROOT, url } from '../../tools/motion/node-stage.mjs';

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? Number(process.argv[i + 1]) : d; };
const { THREE, load, lib } = await kit();
const { Silent66Stage } = await import(engine('Silent66.js'));
const { CAP, PROFILE } = await import(engine('Silent66Lab.js'));
const { palmAt } = await import(engine('Manger58Hands.js'));
const { onSungLine } = await import(engine('Silent66Face.js'));
const { holdArm } = await import(engine('motion/v2/skills/peek66.js'));
const DIRECTION = url('projects/ep66-silent-night/direction.mjs'); void DIRECTION; void path; void ROOT;

const s = await Silent66Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(); cam.position.set(3, 1.6, 2.5); cam.updateMatrixWorld(true);
const step = arg('step', 0.1), from = arg('from', 0), to = arg('to', 149.9);
const V = () => new THREE.Vector3();
const slides = {}; const worst = {}; const note = (k, v, t, who, limit, unit) => { const w = worst[k]; if (!w || v > w.v) worst[k] = { v, t, who, limit, unit, n: (w?.n || 0) + (v > limit ? 1 : 0) }; else if (v > limit) w.n++; };
const CUTS = [2.8, 49.9, 51.45, 51.6, 86.04, 89.0, 94.1, 99.0, 102.0, 106.74, 135.44]; // picture cuts and track jumps (v3: 2.8 Cloud Garden -> meadow)
const prev = {}; const speeds = {};
const groundUnder = (p) => s.ground(p.x, p.z);
// sole height at rest (ankle above the lowest point of the foot)
const ankle = {}; for (const [n, A] of Object.entries(s.actors)) ankle[n] = A.restPos.LeftFoot.y;

for (let t = from; t <= to + 1e-9; t += step) {
  s.pose(t, cam); s.group.updateMatrixWorld(true);
  const cut = CUTS.some((c) => t >= c - step * 0.5 && t <= c + step * 1.5);
  for (const [n, A] of Object.entries(s.actors)) {
    if (!A.holder.visible) { delete prev[n]; continue; }
    const hips = A.pos('Hips'); const head = A.pos('Head');
    const kd = s.state.kind[n]; const seatedNow = kd === 'sit' || kd === 'kneel'; const flying = kd === 'fly'; const home = t < 2.8 && (n === 'glory' || n.startsWith('host')); // the Cloud Garden floor is y 300
    const feet = ['Left', 'Right'].map((side) => A.pos(`${side}Foot`));
    if (s.state.kind[n] === 'walk') for (const side of ['Left', 'Right']) { const q = A.pos(`${side}ToeBase`); note('walking toe under floor', A.restPos[`${side}ToeBase`].y - (q.y - groundUnder(q)), t, n, 0.015, 'm'); }
    feet.forEach((p, i) => {
      const h = p.y - (home ? 300 : groundUnder(p)) - ankle[n]; // + = the ankle above its standing height
      note('foot under floor', -h, t, n, 0.015, 'm');
      const q = prev[n]?.feet[i];
      if (q && !cut) { const hq = q.y - (home ? 300 : s.ground(q.x, q.z)) - ankle[n]; if (h < 0.006 && hq < 0.006) { const v = Math.hypot(p.x - q.x, p.z - q.z) / step; note('planted foot slide', v, t, n, 0.12, 'm/s'); if (v > 0.25) (slides[n] ||= []).push(t.toFixed(1)); } }
    });
    if (seatedNow && n !== 'grandpa') note('seated feet off floor', Math.min(...feet.map((p) => Math.abs(p.y - groundUnder(p) - ankle[n]))), t, n, 0.03, 'm');
    if (prev[n] && !cut) {
      const H = (prev[n].trail ||= []); if (kd === 'walk' && H.length >= 5) { const [t0, x, z] = H[H.length - 5]; if (!CUTS.some((c) => c >= t0 - step && c <= t + step)) (speeds[n] ||= []).push([t, Math.hypot(hips.x - x, hips.z - z) / (t - t0)]); }
      if (!flying && !prev[n].flying) note('head jump', head.distanceTo(prev[n].head) / step, t, n, 1.6, 'm/s');
    }
    const trail = cut ? [] : (prev[n]?.trail || []); trail.push([t, hips.x, hips.z]); prev[n] = { feet, hips, head, trail, flying };
  }
  const A = s.actors;
  // hands
  const pair = (a, sa, b, sb) => palmAt(A[a], sa).distanceTo(palmAt(A[b], sb));
  if ((t > 98.2 && t < 98.9) || (t > 104 && t < 105.9)) note('hand in hand gap', pair('teo', 'Right', 'grandpa', 'Left'), t, 'teo/grandpa', 0.015, 'm');
  if (t < 49.9) {
    for (const [side, x] of [['Right', -0.2], ['Left', 0.12]]) note('cradle palm gap', palmAt(A.mary, side).distanceTo(s.baby.group.localToWorld(new THREE.Vector3(x, -0.008, -0.01))), t, 'mary ' + side, 0.015, 'm');
    note('baby head support', palmAt(A.mary, 'Right').distanceTo(s.baby.headPoint()), t, 'mary', 0.08 + 0.073, 'm (palm to head centre; radius 0.073)');
    if (A.mary.holder.visible) note('baby inside Mary chest', Math.max(0, 0.13 - Math.hypot(s.baby.group.position.x - A.mary.pos('Spine2').x, s.baby.group.position.z - A.mary.pos('Spine2').z)), t, 'mary', 0.02, 'm');
  }
  const w = s.state.work;
  if (w?.fleece && t > 131.8 && t < 132.5) for (const side of ['Left', 'Right']) note('fleece palm gap', palmAt(A.ama, side).distanceTo(w.fleece.hands[side].p), t, 'ama ' + side, 0.015, 'm');
  if (w?.smooth && t > 133.25 && t < 133.95) note('smoothing palm gap', palmAt(A.mary, 'Right').distanceTo(w.smooth.goal.p), t, 'mary', 0.015, 'm');
  if (w?.lantern && t > 4.5 && t < 10.3) for (const side of ['Left', 'Right']) note('lantern palm to centre', palmAt(A.joseph, side).distanceTo(w.lantern.clone().add(new THREE.Vector3(0, 0.11, 0))), t, 'joseph ' + side, 0.115, 'm (lantern half width 0.08)');
  if (w?.stroke && t > 31 && t < 34.5) note('donkey stroke gap', palmAt(A.joseph, 'Right').distanceTo(w.stroke), t, 'joseph', 0.09, 'm (stroke travel 0.07)');
  // tie-loop: no longer part of the re-staged action (Joseph beckons instead)
  if (t > 60.6 && t < 62.2) note('peek hand to Grandpa arm', palmAt(A.teo, 'Left').distanceTo(holdArm(A.teo, A.grandpa, 'Right').p), t, 'teo', 0.03, 'm');
  // faces
  for (const [n, F] of Object.entries(s.state.faces)) {
    const W = F.w;
    note('smile cap', W.mouthSmileLeft || 0, t, n, 0.88, ''); note('eyeWide cap', W.eyeWideLeft || 0, t, n, 0.3, ''); note('eyeDroop cap', W.eyeDroopLeft || 0, t, n, 0.4, '');
    note('frown/laugh/tongue', Math.max(W.mouthFrownLeft || 0, W.mouthLaugh || 0, W.tongueOut || 0, W.browDownLeft || 0), t, n, 0, '');
    const vis = Math.max(0, ...Object.entries(W).filter(([k]) => k.startsWith('viseme')).map(([, v]) => v));
    const yawning = (n === 'teo' && ((t > 95 && t < 97) || (t > 143.3 && t < 146)));
    if (n !== 'glory') note('mouth on a non-singer', yawning ? vis : Math.max(vis, W.jawOpen || 0), t, n, 0.05, '');
    else if (!onSungLine(t)) note('singer mouth outside sung lines', Math.max(vis, W.jawOpen || 0), t, n, 0.05, '');
  }
  if (onSungLine(t)) (speeds.__m ||= []).push(Math.max(s.state.faces.glory?.w.jawOpen || 0, s.state.faces.glory?.w.viseme_aa || 0));
}
// v3 flights (fly-glide-child): speed cap 3.5 m/s, touchdown <= 0.4 m/s, never under the terrain (hips over the ground)
for (const [n, L] of Object.entries(s.body.flights)) for (const f of L) {
  for (let t = f.t0; t <= f.t1 + 1e-9; t += 0.02) { const { p, v } = f.g.at(t); note('flight speed', v.length(), t, n, 3.5, 'm/s'); if (p.y < 250 && t < f.t1 - 0.4 && t > f.t0 + 0.4) note('flight feet under terrain', s.ground(p.x, p.z) - p.y + 0.0, t, n, 0, 'm'); }
  if (f.land != null) note('touchdown speed', f.g.at(f.t1 - 0.02).v.length(), f.t1, n, 0.4, 'm/s');
}
// the pose is a pure function of song time: the same instant after a jump elsewhere
const snap = () => { s.group.updateMatrixWorld(true); return Object.values(s.actors).flatMap((A) => Object.values(A.b).flatMap((b) => [...b.matrixWorld.elements])); };
for (const t of [1.2, 4.1, 21, 33.3, 62, 69.4, 86.5, 93, 133.5]) { s.pose(t, cam); const a = snap(); s.pose(140 - t / 2, cam); s.pose(t, cam); const b = snap(); note('not repeatable', a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0), t, 'all', 0.001, 'm'); }
console.log(`check ${from}-${to} s, step ${step} s`);
for (const [k, w] of Object.entries(worst)) console.log(`${w.v > w.limit + 1e-9 ? 'OVER' : 'ok  '} ${k}: worst ${w.v.toFixed(3)} ${w.unit} (limit ${w.limit}) at ${w.t.toFixed(1)} s ${w.who}${w.n ? `, ${w.n} samples over` : ''}`);
console.log('feet moving while on the floor (> 0.25 m/s), seconds:', Object.entries(slides).map(([n, l]) => `${n} ${[...new Set(l.map((x) => Math.floor(Number(x))))].join(',')}`).join(' | ') || 'none');
console.log('walking speed (hips, 95th percentile while moving) m/s:');
for (const [n, list] of Object.entries(speeds)) { if (n === '__m') continue; const m = list.map((x) => x[1]).filter((v) => v > 0.08).sort((a, b) => a - b); if (!m.length) continue; const p = m[Math.floor(m.length * 0.95)]; const over = list.filter((x) => x[1] > CAP[PROFILE[n]] * 1.25); console.log(`  ${n}: ${p.toFixed(2)} (cap ${CAP[PROFILE[n]]})${over.length ? ` over at ${[...new Set(over.map((x) => Math.floor(x[0])))].slice(0, 14).join(' ')}` : ''}`); }
const m = speeds.__m || []; console.log(`singer mouth: max jaw/aa on sung lines ${Math.max(0, ...m).toFixed(2)}, open (>0.08) in ${(100 * m.filter((v) => v > 0.08).length / Math.max(1, m.length)).toFixed(0)} % of sung samples`);
for (const p of s.body.cast.people) { const T = s.body.cast.lab.B[p.name]; if (T.plan.log.length) console.log('timing:', T.plan.log.join('; ')); }
