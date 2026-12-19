import { engine, loadRose60Lab } from './harness.mjs';
const { cam } = await loadRose60Lab();
const M = await import(engine('Rose60.js')); const S = await M.Rose60Stage.create({});
const H=S.turns.pup; let out=[]; let prev=H[0]; let segStart=null;
const HZ=60;
for (let i=1;i<H.length;i++){ const d=Math.atan2(Math.sin(H[i]-H[i-1]),Math.cos(H[i]-H[i-1])); const moving=Math.abs(d)*HZ>0.05; if(moving&&segStart===null) segStart=i; if(!moving&&segStart!==null){ const t0=segStart/HZ,t1=i/HZ; out.push(`${t0.toFixed(1)}-${t1.toFixed(1)} ${(H[segStart]).toFixed(2)}->${H[i].toFixed(2)}`); segStart=null; } }
console.log(out.join('\n'));
