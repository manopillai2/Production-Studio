import { load61 } from '../../check.mjs';
const { S, THREE, M } = await load61({});
const D=180/Math.PI;
const knee=(A,s)=>{const a=A.pos(s+'Leg').sub(A.pos(s+'UpLeg')).normalize(), b=A.pos(s+'Foot').sub(A.pos(s+'Leg')).normalize(); return Math.acos(Math.min(1,a.dot(b)))*D;};
for (const [n,a,b] of [['joseph',76,80],['ama',58,62],['pip',58,62],['teo',58,62],['mary',40,44]]){ const A=S.actors[n], T=S.lab.B[n]; let worst={d:0}; const raw=[],lock=[]; const P={...S.P[n],armClear:null};
 for(let f=a*30; f<b*30; f++){ S.lab.applyFrame(A,T,f,0,P,false); const r=[knee(A,'Left'),knee(A,'Right')]; const ra=A.pos('LeftFoot'); S.lab.applyFrame(A,T,f,0,P,true); const l=[knee(A,'Left'),knee(A,'Right')]; raw.push(...r); lock.push(...l);
  const c=T.fix.Left; const cm=Math.hypot(c[f*3],c[f*3+1],c[f*3+2])*100; if(l[0]-r[0]>worst.d) worst={d:l[0]-r[0],f,t:(f/30).toFixed(2),cm:cm.toFixed(1),cy:(c[f*3+1]*100).toFixed(1),con:T.con[f*2].toFixed(2)}; }
 console.log(n,'raw knee max',Math.max(...raw).toFixed(0),'locked max',Math.max(...lock).toFixed(0),'worst extra',JSON.stringify(worst)); }
process.exit(0);
