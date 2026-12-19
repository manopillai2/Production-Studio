import { load61 } from '../../check.mjs';
const { S, THREE, M } = await load61({});
// per stance: travel of the locked ankle (cm) with all Lab layers; list the worst 6 per person, and which layer moves it
for (const n of M.NAMES){ const A=S.actors[n], T=S.lab.B[n]; const P={...S.P[n],armClear:null}; const out=[];
 for (const s of ['Left','Right']) for (const [si,[a,b]] of T.stances[s].entries()) { const piv=T.stancePiv?.[s]?.[si]; let p0=null, mx=0, mxNo=0; for(let f=a; f<=b; f++){ S.lab.applyFrame(A,T,f,0,P,true); const p=A.pos(s+(piv?'ToeBase':'Foot')); if(!p0) p0=p; mx=Math.max(mx,Math.hypot(p.x-p0.x,p.z-p0.z)*100); }
   // without feetApart: lock target only
   const tgt=(f)=>({x:T.rec.ank[s][f].x+T.fix[s][f*3], z:T.rec.ank[s][f].z+T.fix[s][f*3+2]}); let q0=tgt(a); for(let f=a; f<=b; f++){ const q=tgt(f); mxNo=Math.max(mxNo,Math.hypot(q.x-q0.x,q.z-q0.z)*100);} 
   out.push({s,t:(a/30).toFixed(2)+'-'+(b/30).toFixed(2),cm:+mx.toFixed(1),targetCm:+mxNo.toFixed(1),seg:S.lab.segAt(T,a/30).clip+(piv?' (pivot: ball)':'')}); }
 out.sort((x,y)=>y.cm-x.cm); console.log(n, out.length,'stances; worst:', out.slice(0,7).map(o=>`${o.t} ${o.s[0]} ${o.cm}cm (target ${o.targetCm}) ${o.seg}`).join(' | '));
 console.log('   stances > 1.5 cm:', out.filter(o=>o.cm>1.5).length);
}
process.exit(0);
