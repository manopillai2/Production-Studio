import { loadRose60Lab, engine } from './harness.mjs';
const { S, cam, THREE } = await loadRose60Lab(); const DZ = await import(engine('Rose60Dance.js'));
const kids = ['nico','pip','teo','ama']; const D = 180/Math.PI;
// jump: ankle height peak 85.5-88, pelvis peak
for (const n of kids) { const A = S.actors[n]; const ankH = A.restPos.LeftFoot.y; let pk = 0, ph = 0, tk = 0, hp0 = A.restPos.Hips.y, hpk = 0; for (let t = 85.5; t < 88; t += 1/30) { S.pose(t, cam); const y = Math.min(A.pos('LeftFoot').y, A.pos('RightFoot').y) - ankH; if (y > pk) { pk = y; tk = t; } hpk = Math.max(hpk, A.pos('Hips').y); } console.log('JUMP', n, 'lowest-foot peak', (pk*100).toFixed(1), 'cm @', tk.toFixed(2), 'pelvis peak y', (hpk*100).toFixed(1), 'cm vs rest', (hp0*100).toFixed(0)); }
// spin: heading change
for (const n of ['ama','pip','teo','nico']) { const a = []; for (let t = 52; t <= 57.5; t += 0.25) a.push((S.heading(n, t) * D).toFixed(0)); console.log('HDG', n, a.join(' ')); }
// squat depth
for (const n of ['pip','ama','nico']) { const A = S.actors[n]; let lo = 9; let t0=0; for (let t = 20; t < 22.5; t += 1/30) { S.pose(t, cam); const y = A.pos('Hips').y; if (y < lo) { lo = y; t0 = t; } } console.log('SQUAT', n, 'pelvis min', (lo*100).toFixed(0), 'cm of', (A.restPos.Hips.y*100).toFixed(0), '@', t0.toFixed(2)); }
// 18.3 culprit
S.pose(18.3, cam); const N = S.actors.nico, B = S.actors.bea; console.log('18.3 nico hips', N.pos('Hips').toArray().map(v=>+v.toFixed(2)), 'bea hips', B.pos('Hips').toArray().map(v=>+v.toFixed(2)), 'LHand', N.pos('LeftHand').toArray().map(v=>+v.toFixed(2)), 'RHand', N.pos('RightHand').toArray().map(v=>+v.toFixed(2)), 'used', JSON.stringify(Object.fromEntries(Object.entries(S.used.nico).map(([s,x])=>[s,x.name+x.w.toFixed(2)]))));
process.exit(0);
