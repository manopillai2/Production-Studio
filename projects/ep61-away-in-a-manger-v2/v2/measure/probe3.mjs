import { load61 } from '../../check.mjs';
const { S, THREE, M } = await load61({});
const D=180/Math.PI;
const knee=(A,s)=>{const a=A.pos(s+'Leg').sub(A.pos(s+'UpLeg')).normalize(), b=A.pos(s+'Foot').sub(A.pos(s+'Leg')).normalize(); return Math.acos(Math.min(1,a.dot(b)))*D;};
for (const [n,a,b] of [['joseph',76,80],['ama',56,62],['pip',56,62],['teo',56,62]]){ const A=S.actors[n], T=S.lab.B[n];
 const variants={raw:[{},false],lockOnly:[{},true],sole:[{soleFloor:true},true],knee:[{kneeGap:0.02},true],all:[{...S.P[n],armClear:null},true]};
 const res={}; for(const [k,[P,full]] of Object.entries(variants)){ let mx=0; for(let f=a*30; f<b*30; f++){ S.lab.applyFrame(A,T,f,0,P,full); mx=Math.max(mx,knee(A,'Left'),knee(A,'Right')); } res[k]=mx.toFixed(0);} console.log(n,JSON.stringify(res)); }
process.exit(0);
