import { load61 } from '../../check.mjs';
const { S, THREE, M } = await load61({});
const [n, s, a, b] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5]]; const T=S.lab.B[n]; const D=180/Math.PI;
for (let f=Math.round(a*30); f<=Math.round(b*30); f+=3){ const an=T.rec.ank[s][f], to=T.rec.toe[s][f]; console.log((f/30).toFixed(2),'ank',an.x.toFixed(3),an.y.toFixed(3),an.z.toFixed(3),'toe',to.x.toFixed(3),to.y.toFixed(3),to.z.toFixed(3),'yaw',(Math.atan2(to.x-an.x,to.z-an.z)*D).toFixed(0),'con',T.con[f*2+(s==='Left'?0:1)].toFixed(2),'fix',[0,1,2].map(k=>(T.fix[s][f*3+k]*100).toFixed(1)).join(','), 'H', (T.H[f]*D).toFixed(0)); }
process.exit(0);
