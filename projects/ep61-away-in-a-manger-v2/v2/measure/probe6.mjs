import { load61 } from '../../check.mjs';
const { S, THREE, M } = await load61({});
const [n, s, a, b] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5]];
const A=S.actors[n], T=S.lab.B[n]; const P={...S.P[n],armClear:null}; let p0=null;
for (let f=Math.round(a*30); f<=Math.round(b*30); f+=15){ for (const [k,PP] of [['full',P],['noSole',{...P,soleFloor:false}],['noKnee',{...P,kneeGap:null}]]) { S.lab.applyFrame(A,T,f,0,PP,true); const p=A.pos(s+'Foot'); if(!p0) p0=p.clone();
 const tg=T.rec.ank[s][f].clone().add(new THREE.Vector3(T.fix[s][f*3],T.fix[s][f*3+1],T.fix[s][f*3+2])); const hip=A.pos(s+'UpLeg');
 if(k==='full') process.stdout.write(`${(f/30).toFixed(2)} tgt-act ${(tgt=tg.distanceTo(p)*100).toFixed(1)}cm hip-tgt ${(hip.distanceTo(tg)).toFixed(3)} leg ${(A.restPos[s+'UpLeg'].distanceTo(A.restPos[s+'Leg'])+A.restPos[s+'Leg'].distanceTo(A.restPos[s+'Foot'])).toFixed(3)} travel ${(Math.hypot(p.x-p0.x,p.z-p0.z)*100).toFixed(1)} seg ${S.lab.segAt(T,f/30).clip}`); else process.stdout.write(` ${k} ${(tg.distanceTo(A.pos(s+'Foot'))*100).toFixed(1)}`); }
 console.log(); }
var tgt; process.exit(0);
