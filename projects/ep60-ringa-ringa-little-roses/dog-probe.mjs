import { engine, loadRose60Lab } from './harness.mjs';
const { THREE, cam } = await loadRose60Lab();
const file = process.argv[2] || 'Rose60.js';
const M = await import(engine(file)); const S = await M.Rose60Stage.create({});
const A = S.pets.pup;
const paws = ['FrontPawL','FrontPawR','RearPawL','RearPawR'];
const wl = (n) => { const v = new THREE.Vector3(); A.b[n].getWorldPosition(v); return v; };
const fps = 60; const wins = [[0.3,6],[110,116]];
let plantedF = 0, slideF = 0, worst = 0, sumSlide = 0, feetFrames=0, floatF = 0;
for (const [a,b] of wins) { let prev = null;
  for (let t = a; t < b; t += 1/fps) { S.pose(t, cam); const P = paws.map(wl);
    if (prev) for (let i=0;i<4;i++) { const d = P[i].clone().sub(prev[i]); const gy = S.ground(P[i].x,P[i].z)+A.restPos[paws[i]].y;
      const planted = P[i].y < gy + 0.006 && prev[i].y < gy + 0.006;
      if (planted) { plantedF++; const hv = Math.hypot(d.x,d.z)*fps; if (hv>0.02) { slideF++; sumSlide += hv; worst=Math.max(worst,hv);} } }
    prev = P; } }
console.log(file, 'planted paw-frames', plantedF, 'sliding>2cm/s', slideF, 'worst m/s', worst.toFixed(3), 'mean slide m/s', (sumSlide/Math.max(1,slideF)).toFixed(3));
