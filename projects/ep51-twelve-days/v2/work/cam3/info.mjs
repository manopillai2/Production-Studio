import * as X from '../../lib2.mjs';
X.loadCache(X.here('./work/cam3/cache.json')); X.setPlannedKids(false);
const [,, n, t0, t1, step] = process.argv; const r=(a)=>a.map(v=>+v.toFixed(2));
const st = X.D.STATION[n]; console.log('STATION', n, JSON.stringify({sign:r(st.sign),F:r(st.F),S:r(st.S),cam:st.cam&&r(st.cam)}));
for (let t=+t0; t<=+t1+1e-6; t+= +(step||1)) {
  const g = X.visibleGroup(n==='k'?'kids':+n, t); console.log('t',t,'vis',g.length);
  const c = g.length? X.centreOf(g):null; if(c) console.log(' centre',r(c),'fwd',r(X.meanFwd(g)));
  if (t===+t0) g.forEach(m=>console.log('  ',m.id,m.kind,r(m.p),'h',m.h.toFixed(2),'fwd',r(m.fwd)));
  const k=X.visibleGroup('kids',t); console.log(' kids',k.map(m=>m.id+r(m.p).join(',')).join(' | '));
}
