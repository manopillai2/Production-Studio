import { engine, loadRose60Lab } from './harness.mjs';
const { THREE, cam } = await loadRose60Lab();
const M = await import(engine('Rose60.js')); const S = await M.Rose60Stage.create({});
const A = S.pets.pup; const paws = ['FrontPawL','FrontPawR','RearPawL','RearPawR'];
const wl = (n) => { const v = new THREE.Vector3(); A.b[n].getWorldPosition(v); return v; };
const fps=60; let prev=null; const ev={};
for (let t=+process.argv[2];t<+process.argv[3];t+=1/fps){ S.pose(t,cam); const P=paws.map(wl);
 if(prev) for(let i=0;i<4;i++){ const d=P[i].clone().sub(prev[i]); const gy=S.ground(P[i].x,P[i].z)+A.restPos[paws[i]].y; if(P[i].y<gy+0.006&&prev[i].y<gy+0.006){const hv=Math.hypot(d.x,d.z)*fps; if(hv>0.02){ (ev[paws[i]] ||= []).push(t.toFixed(2)+':'+hv.toFixed(2)); }}}
 prev=P;}
for (const k in ev) console.log(k, ev[k].slice(0,40).join(' '));
