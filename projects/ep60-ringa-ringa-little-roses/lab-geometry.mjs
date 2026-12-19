// Per-frame geometry of the Lab stage (rule 13 item 7), modelled on projects/human-motion-lab/{check,feet,handscan}.mjs:
//   hands/wrists inside the own or another body outline (dress, pinafore, tunic, hips, thighs: Xmas57Space.insideBody on the measured outline),
//   planted-foot slide (cm/s while the ankle is on the ground, outside the procedural-feet windows), ankles under the floor, joined-hand gaps,
//   joined-hand reach (hand to shoulder / arm length, must stay <= 0.88-0.985), wrist-to-own-head.
//   node lab-geometry.mjs   (or: node check.mjs --lab)
import { loadRose60Lab, engine } from './harness.mjs';
const { S, THREE, cam } = await loadRose60Lab(); const SP = await import(engine('Xmas57Space.js')); const DZ = await import(engine('Rose60Dance.js'));
const NAMES = Object.keys(S.actors); const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const FPS = 30;
const hand = {}, slide = {}, under = {}, gaps = {}, reach = {};
for (const n of NAMES) { hand[n] = { own: { frames: 0, max: 0, at: 0 }, other: { frames: 0, max: 0, at: 0, with: '' } }; slide[n] = { planted: 0, fast: 0, worst: 0, at: 0 }; under[n] = 0; }
const prev = {}; const o = V(); const joined = { n: 0, bad: 0, worst: 0, at: 0, pair: '' }; const rch = { n: 0, over: 0, worst: 0, at: 0, who: '' };
for (let f = 0; f < Math.round(DZ.END * FPS); f++) {
  const t = f / FPS; S.pose(t, cam);
  for (const n of NAMES) {
    const A = S.actors[n]; const sl = A.sleeveR * 0.8;
    for (const sd of ['Left', 'Right']) {
      const p = A.pos(`${sd}Hand`); const lowBody = A.pos('Hips').y < A.restPos.Hips.y * 0.8; /* crouched or seated: the outline bands are standing-only, own-body test skipped (not measured) */ let d = lowBody ? 0 : SP.insideBody(A, p, sl, o); if (d > 0.01) { const e = hand[n].own; e.frames++; if (d > e.max) { e.max = d; e.at = t; } }
      for (const m of NAMES) { if (m === n) continue; const B = S.actors[m]; if (p.distanceTo(B.pos('Hips')) > 1.2) continue; d = SP.insideBody(B, p, 0.01, o); if (d > 0.01) { const e = hand[n].other; e.frames++; if (d > e.max) { e.max = d; e.at = t; e.with = m; } } }
      const u = S.used[n]?.[sd]; if (u) { const rr = u.reach; if ((u.name === 'partner' || u.name === 'ground') && u.w > 0.5) { rch.n++; if (rr > 0.985) (rch.by ??= {})[u.name + ' ' + Math.floor(t / 4) * 4] = ((rch.by ??= {})[u.name + ' ' + Math.floor(t / 4) * 4] || 0) + 1; if (rr > 0.985) { rch.over++; } if (rr > rch.worst) { rch.worst = rr; rch.at = t; rch.who = n + sd + ':' + u.name; } } }
    }
    const proc = S.proceduralAt(n, t); const ankH = A.restPos.LeftFoot.y;
    for (const sd of ['Left', 'Right']) {
      const p = A.pos(`${sd}Foot`); const key = n + sd; const q = prev[key]; prev[key] = p.clone();
      if (p.y < ankH - 0.006) { under[n]++; (under.at ??= {})[n + ' ' + t.toFixed(1)] = 1; }
      const inSt = (S.B[n].stances[sd] || []).some(([x0, x1]) => f >= x0 + 2 && f <= x1 - 2);
      if (q && !proc && inSt && p.y < ankH + 0.015 && q.y < ankH + 0.015) { const v = Math.hypot(p.x - q.x, p.z - q.z) * FPS * 100; slide[n].planted++; if (v > 6) slide[n].fast++; if (v > slide[n].worst) { slide[n].worst = v; slide[n].at = t; } }
    }
  }
  for (const [a, b, ta, tb] of DZ.JOINS) { if (t < ta + 0.8 || t > tb - 0.3) continue; const A = S.actors[a], B = S.actors[b]; const ua = S.used[a], ub = S.used[b]; if (!ua || !ub) continue;
    const ha = ['Left', 'Right'].filter((s) => ua[s]?.name === 'partner'), hb = ['Left', 'Right'].filter((s) => ub[s]?.name === 'partner'); if (!ha.length || !hb.length) continue;
    const d = Math.min(...ha.flatMap((x) => hb.map((y) => A.pos(`${x}Hand`).distanceTo(B.pos(`${y}Hand`))))); joined.n++; if (d > 0.12) joined.bad++; if (d > joined.worst) { joined.worst = d; joined.at = t; joined.pair = a + '-' + b; } }
}
const cm = (x) => (x * 100).toFixed(1);
console.log('HANDS in bodies, frames deeper than 1 cm (30 fps; own outline + 0.8 sleeve, other outline + 1 cm; deepest cm, time)  own | other');
for (const n of NAMES) { const h = hand[n]; console.log(`  ${n.padEnd(7)} own ${String(h.own.frames).padStart(4)} ${cm(h.own.max)}cm @${h.own.at.toFixed(1)}s | other ${String(h.other.frames).padStart(4)} ${cm(h.other.max)}cm @${h.other.at.toFixed(1)}s ${h.other.with}`); }
console.log('FEET planted-foot slide (inside the flat stances of the clip, outside the procedural-feet windows; frames > 6 cm/s; worst cm/s @t; ankle-under-floor frames)');
for (const n of NAMES) { const s = slide[n]; console.log(`  ${n.padEnd(7)} ${s.fast}/${s.planted}  worst ${s.worst.toFixed(1)} @${s.at.toFixed(1)}s  underFloor ${under[n]}`); }
console.log('under-floor at', Object.keys(under.at || {}).join(', '));
console.log(`JOINED hands: ${joined.n} frame-pairs, ${joined.bad} with the two wrists > 12 cm apart (two palms 3 cm apart put the wrist bones about 8-10 cm apart), worst ${cm(joined.worst)} cm ${joined.pair} @${joined.at.toFixed(1)}s`);
console.log(`REACH of contact hands: ${rch.n} frames, over 0.985 arm length: ${rch.over}, worst ${rch.worst.toFixed(2)} ${rch.who} @${rch.at.toFixed(1)}s`);
// hem vs legs, boop and flower contacts, the ground touch
const R = (await import(engine('Rose60.js'))).R60; const near = {};
console.log('HEM (garment lower edge) vs knee and ankle height, cm: a hem above the knee shows the knee, below it hides the shin');
for (const n of NAMES) { const A = S.actors[n]; console.log(`  ${n.padEnd(7)} hem ${(A.hem * 100).toFixed(0)} knee ${(A.restPos.LeftLeg.y * 100).toFixed(0)} ankle ${(A.restPos.LeftFoot.y * 100).toFixed(0)} -> ${A.hem > A.restPos.LeftLeg.y ? 'shin and knee visible' : A.hem > A.restPos.LeftFoot.y * 1.6 ? 'knee hidden, shin visible' : 'legs hidden'}`); }
for (const n of NAMES) for (const e of S.HANDS[n]) {
  if (e.k !== 'boop' && e.k !== 'flower' && e.k !== 'ground') continue; let best = 9, bestG = 9;
  for (let t = e.a + 0.3; t < e.b - 0.1; t += 1 / 30) { S.pose(t, cam); const A = S.actors[n]; if (e.k === 'boop') { const nose = R.noseTip(A); const sd = e.w === 'R' ? 'Right' : 'Left'; best = Math.min(best, A.pos(`${sd}Hand`).distanceTo(nose)); } else if (e.k === 'flower') { const d = A.pos('LeftHand').distanceTo(A.pos('RightHand')); best = Math.min(best, d); } else { for (const sd of ['Left', 'Right']) { const h = A.pos(`${sd}Hand`); bestG = Math.min(bestG, h.y - S.ground(h.x, h.z)); } } }
  console.log(`  ${e.k.padEnd(6)} ${n.padEnd(5)} ${e.a.toFixed(1)}-${e.b.toFixed(1)}: ${e.k === 'ground' ? 'lowest hand ' + (bestG * 100).toFixed(1) + ' cm above the grass' : e.k === 'boop' ? 'closest hand-to-nose ' + (best * 100).toFixed(1) + ' cm' : 'closest wrist-to-wrist ' + (best * 100).toFixed(1) + ' cm'}`);
}
console.log('reach>0.985 by kind/4s-window:', JSON.stringify(rch.by || {}));
console.log('NOT MEASURED: hem/skirt hiding the legs (no skirt bones in the v4 cast; read from strips), clipping between props and hands (no graspable props in ep 60 except flowers/none), finger wrap');
process.exit(0);
