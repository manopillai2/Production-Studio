import { engine, loadRose60Lab } from './harness.mjs';
const { THREE, cam } = await loadRose60Lab();
const M = await import(engine('Rose60.js')); const S = await M.Rose60Stage.create({});
const A = S.pets.pup; const f=(v)=>v.toArray().map(x=>+x.toFixed(3)).join(',');
const L=(a,b)=>A.restPos[a].distanceTo(A.restPos[b]).toFixed(3);
console.log('rest', ['Hips','Spine','Chest','Neck','Head','FrontLegL','FrontLwrL','FrontPawL','RearUprL','RearLwrL','RearPawL','EarL','Tail1','Tail2'].map(n=>n+':'+f(A.restPos[n])).join('\n'));
console.log('front lens', L('FrontLegL','FrontLwrL'), L('FrontLwrL','FrontPawL'), 'rear', L('RearUprL','RearLwrL'), L('RearLwrL','RearPawL'));
for (const t of [0.2, 3, 20, 112, 114.9, 115.2, 116, 5.5, 5.8, 6]) { S.pose(t, cam); const g=S.ground; const p=(n)=>{const v=new THREE.Vector3(); A.b[n].getWorldPosition(v); return v;};
 console.log(t, 'holder', f(A.holder.position), 'rotY', A.holder.rotation.y.toFixed(3), 'pawsY', ['FrontPawL','FrontPawR','RearPawL','RearPawR'].map(n=>(p(n).y-g(p(n).x,p(n).z)).toFixed(3)).join(' '), 'hipsY', (p('Hips').y-g(p('Hips').x,p('Hips').z)).toFixed(3), 'headY', p('Head').y.toFixed(3)); }
