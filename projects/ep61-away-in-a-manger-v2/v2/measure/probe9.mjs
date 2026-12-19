import { load61 } from '../../check.mjs';
const { S } = await load61({});
const [n, s, a, b] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5]]; const T=S.lab.B[n];
console.log(T.stances[s].map((x,i)=>[x[0]/30,x[1]/30,T.stancePiv[s][i]]).filter(x=>x[1]>=a&&x[0]<=b).map(x=>x[0].toFixed(2)+'-'+x[1].toFixed(2)+(x[2]?'P':'')).join(' '));
const A=S.actors[n]; const P={soleFloor:true};
for (let f=Math.round(a*30); f<=Math.round(b*30); f+=2){ S.lab.applyFrame(A,T,f,0,T.spec,true); const p=A.pos(s+'Foot'), q=A.pos(s+'ToeBase'); console.log((f/30).toFixed(2),'ank',p.x.toFixed(3),p.y.toFixed(3),p.z.toFixed(3),'toe',q.x.toFixed(3),q.y.toFixed(3),q.z.toFixed(3),'recAnk',T.rec.ank[s][f].x.toFixed(3),T.rec.ank[s][f].z.toFixed(3),'recToe',T.rec.toe[s][f].x.toFixed(3),T.rec.toe[s][f].z.toFixed(3)); }
process.exit(0);
