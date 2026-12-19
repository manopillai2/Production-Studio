import { load61 } from '../../check.mjs';
const { S, THREE, M } = await load61({});
const D=180/Math.PI;
const knee=(A,s)=>{const a=A.pos(s+'Leg').sub(A.pos(s+'UpLeg')).normalize(), b=A.pos(s+'Foot').sub(A.pos(s+'Leg')).normalize(); return Math.acos(Math.min(1,a.dot(b)))*D;};
for (const n of M.NAMES) console.log(n, JSON.stringify(S.lab.report[n].gaitLayers), 'feetApartMax', S.lab.report[n].feetApartMaxCm);
for (const [n,a,b] of [['joseph',76,80],['ama',58,62],['pip',58,62],['teo',58,62]]){ const A=S.actors[n], T=S.lab.B[n]; const warp={S:T.warpS,W:T.warpW};
 const res={}; for (const [k,mode] of Object.entries({noWarp:0, warp:1, full:2, fullNoSole:3})) { let mx=0; const P={...S.P[n],armClear:null}; if(mode===3) P.soleFloor=false; if(mode===0){T.warpS=null;} for(let f=a*30; f<b*30; f++){ S.lab.applyFrame(A,T,f,0,P,mode>=2); mx=Math.max(mx,knee(A,'Left'),knee(A,'Right')); } T.warpS=warp.S; res[k]=mx.toFixed(0);} console.log(n,JSON.stringify(res)); }
process.exit(0);
