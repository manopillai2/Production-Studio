import fs from 'node:fs'; import * as X from '../../lib2.mjs';
X.loadCache(X.here('./work/cam3/cache.json'));
X.setPlannedKids(false);
const S = JSON.parse(fs.readFileSync(X.here('./work/cam3/shots1.json')));
const r=(a)=>a.map(v=>+v.toFixed(1)).join(',');
const [from,to]=[+process.argv[2],+process.argv[3]];
for (let no=from; no<=to; no++){ const s=S[no-1]; const t0=s.start_override,t1=s.end_override;
  console.log(`#${no} ${s.title} ${t0}-${t1} kind ${s._meta.kind} fam ${s._meta.family}`);
  const seen=new Set(); for(const nd of s._meta.need){ const key=nd.type+nd.n; if(seen.has(key))continue; seen.add(key); if(nd.type!=='group'&&nd.type!=='kids')continue;
    const kk = nd.type==='kids'?'kids':nd.n; const out=[];
    for(const t of [t0+0.2,(t0+t1)/2,t1-0.2]){ const g=X.visibleGroup(kk,t); const c=g.length?X.centreOf(g):null; out.push(c?`n${g.length} c(${r(c)}) f(${r(X.meanFwd(g))})`:'none'); }
    console.log('  ',kk,out.join(' | ')); }
}
