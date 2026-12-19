import { load61 } from '../../check.mjs';
const { S, THREE, M } = await load61({});
const D=180/Math.PI;
for (const n of M.NAMES){ const A=S.actors[n]; const R=A.restPos; const k=(s)=>{const a=R[s+'Leg'].clone().sub(R[s+'UpLeg']).normalize(), b=R[s+'Foot'].clone().sub(R[s+'Leg']).normalize(); return Math.acos(a.dot(b))*D;};
 console.log(n,'L',S.lab.B[n].L.toFixed(3),'restKnee',k('Left').toFixed(1),'thigh',R.LeftLeg.distanceTo(R.LeftUpLeg).toFixed(3),'shin',R.LeftFoot.distanceTo(R.LeftLeg).toFixed(3),'hipSep',(R.LeftUpLeg.x-R.RightUpLeg.x).toFixed(3),'ankleSep',(R.LeftFoot.x-R.RightFoot.x).toFixed(3),'ankY',R.LeftFoot.y.toFixed(3), 'hipsY', R.Hips.y.toFixed(3), 'upLegY', R.LeftUpLeg.y.toFixed(3));}
// walk_brisk raw on joseph: knee range per frame through the bake (no lock)
const A=S.actors.joseph, T=S.lab.B.joseph; const ks=[]; for(let f=Math.round(76*30); f<Math.round(80*30); f++){ S.lab.applyFrame(A,T,f,0,{},false); const a=A.pos('LeftLeg').sub(A.pos('LeftUpLeg')).normalize(), b=A.pos('LeftFoot').sub(A.pos('LeftLeg')).normalize(); ks.push(Math.acos(Math.min(1,a.dot(b)))*D);} console.log('joseph walk_brisk raw knee min/max', Math.min(...ks).toFixed(0), Math.max(...ks).toFixed(0));
process.exit(0);
