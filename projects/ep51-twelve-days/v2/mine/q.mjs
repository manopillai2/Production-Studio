// usage: node mine/q.mjs <shot> -> subject positions at start/mid/end for kids and each group in the shot's need list
import fs from 'node:fs'; import * as X from '../lib2.mjs'; X.loadCache('work/probe-cache2.json'); X.setPlannedKids(false);
const S = JSON.parse(fs.readFileSync('work/shots-int1.json', 'utf8')); const n = +process.argv[2]; const s = S[n-1]; const t0 = s.start_override, t1 = s.end_override;
console.log(n, s.title, t0, t1, JSON.stringify(s.camera.toy));
const gs = new Set(); for (const x of s._meta.need) { if (x.type==='group') gs.add(x.n); if (x.type==='kids') gs.add('kids'); if (x.type==='sign') gs.add('sign'+x.n);}
for (const t of [t0+0.15,(t0+t1)/2,t1-0.15]) { console.log(' t',t.toFixed(2)); for (const g of gs) { if (String(g).startsWith('sign')) continue; let ms=[]; try{ms=X.visibleGroup(g,t);}catch(e){} console.log('  ',g,ms.map(m=>m.id+'('+m.p.map(v=>v.toFixed(1)).join(',')+')').join(' ')); } }
