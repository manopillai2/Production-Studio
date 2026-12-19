import { engine, loadRose60Lab } from './harness.mjs';
const { THREE, cam } = await loadRose60Lab();
const file = process.argv[2] || 'Rose60.js';
const M = await import(engine(file)); const S = await M.Rose60Stage.create({});
const A = S.pets.pup; const paws = ['FrontPawL','FrontPawR','RearPawL','RearPawR'];
const bw = (n) => { const v = new THREE.Vector3(); A.b[n].getWorldPosition(v); return v; };
const fps = 60;
function run(label, a, b) {
  let planted=0, slide=0, sum=0, worst=0, air=0, frames=0, maxPaw=0, maxPawT=0, hipMax=0, headMax=0, tailMax=0, minY=9, stretch=0; let prev=null;
  for (let t=a;t<b;t+=1/fps){ S.pose(t,cam); const P=paws.map(bw); const bd=['Hips','Head','Tail2'].map(bw); frames++;
    if(prev) { for(let i=0;i<4;i++){ const d=P[i].clone().sub(prev.P[i]); const gy=S.ground(P[i].x,P[i].z)+A.restPos[paws[i]].y; const pl=P[i].y<gy+0.006&&prev.P[i].y<gy+0.006;
      if(pl){planted++; const hv=Math.hypot(d.x,d.z)*fps; if(hv>0.02){slide++;sum+=hv;worst=Math.max(worst,hv);}} else air++;
      const v=d.length()*fps; if(v>maxPaw){maxPaw=v;maxPawT=t;} minY=Math.min(minY,P[i].y-gy); }
      hipMax=Math.max(hipMax,bd[0].distanceTo(prev.bd[0])*fps); headMax=Math.max(headMax,bd[1].distanceTo(prev.bd[1])*fps); tailMax=Math.max(tailMax,bd[2].distanceTo(prev.bd[2])*fps);}
    prev={P,bd}; }
  console.log(label, 'planted', planted, 'slide>2cm/s', slide, `(${(100*slide/Math.max(1,planted)).toFixed(1)}%)`, 'worst', worst.toFixed(2), 'mean', (sum/Math.max(1,slide)).toFixed(3), '| max paw v', maxPaw.toFixed(2),'@',maxPawT.toFixed(2), 'hips v', hipMax.toFixed(2), 'head v', headMax.toFixed(2), 'tail v', tailMax.toFixed(2), 'minPawY', minY.toFixed(3));
}
console.log(file);
run('walk1 0.5-5.5', 0.5, 5.5); run('walk2 111-115', 111, 115); run('whole 0-125', 0, 125);
