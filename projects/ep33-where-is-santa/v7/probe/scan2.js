(async()=>{
const e=window.__sceneEngine; e.setSize(160,90); const g=e.glow; const set=g.set; const out={};
const V=e.camera.position.constructor; const v=new V();
// obstacle point clouds: tree + every top-level group in set.group
const obs=[]; const grp=set.group; grp.updateMatrixWorld(true);
const cloud=(root)=>{ const pts=[]; root.traverse(o=>{ if(o.isMesh&&o.geometry&&o.geometry.attributes.position){ const p=o.geometry.attributes.position; const st=Math.max(1,Math.floor(p.count/600)); for(let i=0;i<p.count;i+=st){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); pts.push(v.x,v.y,v.z);} } }); return pts; };
const tree=set.tree; tree.updateMatrixWorld(true); const tp=cloud(tree);
// radial profile of the tree: per 0.25 m height bin, max horizontal radius
const T0=tree.getWorldPosition(new V()); const prof=[]; for(let i=0;i<tp.length;i+=3){ const r=Math.hypot(tp[i]-T0.x,tp[i+2]-T0.z); const b=Math.floor(tp[i+1]/0.25); prof[b]=Math.max(prof[b]||0,r); }
out.treeProfile=prof.map((x,i)=>[i*0.25,+(x||0).toFixed(2)]).filter((_,i)=>i%2==0); out.treeAt=T0.toArray();
const firs=[]; grp.children.forEach(c=>{ if(c===tree||!c.isGroup||c.children.length<4) return; const b=new (e.camera.position.constructor)(); const pts=cloud(c); if(pts.length<30) return; const w=c.getWorldPosition(new V()); const pr=[]; let hmax=0; for(let i=0;i<pts.length;i+=3){ const r=Math.hypot(pts[i]-w.x,pts[i+2]-w.z); const bi=Math.floor(pts[i+1]/0.25); pr[bi]=Math.max(pr[bi]||0,r); hmax=Math.max(hmax,pts[i+1]);} const rmax=Math.max(...pr.filter(x=>x)); const rtop=pr[Math.floor(hmax/0.25)-1]||0; if(hmax>1.5&&rtop<0.5*rmax) firs.push({at:[w.x,w.z],pr}); });
out.nFirs=firs.length;
const names=['girl','boy','mommy','santa']; const pts={};
const bonePts=(P)=>{ const a=[]; P.obj.traverse(o=>{ if(o.isBone){ o.getWorldPosition(v); a.push([v.x,v.y,v.z]); } }); return a; };
const skinPts=(P)=>{ const a=[]; P.obj.traverse(o=>{ if(o.isSkinnedMesh&&!o.userData.mouthLayer){ const n=o.geometry.attributes.position.count; const st=Math.max(1,Math.floor(n/500)); for(let i=0;i<n;i+=st){ o.getVertexPosition(i,v); v.applyMatrix4(o.matrixWorld); a.push([v.x,v.y,v.z]); } } }); return a; };
const rad=(p,c,pr)=>{ const r=Math.hypot(p[0]-c[0],p[2]-c[1]); const b=Math.floor(Math.max(0,p[1])/0.25); const R=pr[b]; return R===undefined?9:r-R; };
const res={}; for(const n of names) res[n]={min:9,at:null,hits:[]}; res.firs={}; const firHits=[];
const minGap={}; const rows=[];
for(let t=0;t<=144.001;t+=0.25){ e.renderAt(t); const row={t};
  for(const n of names){ const P=g.actors[n]; const a=skinPts(P); let m=9,mp=null; for(const p of a){ const d=rad(p,[T0.x,T0.z],prof); if(d<m){m=d;mp=p;} } row[n]=+m.toFixed(2); if(m<res[n].min){res[n].min=m;res[n].at=[t,mp.map(x=>+x.toFixed(2))];}
    if(m<0.35) res[n].hits.push(t);
    for(const f of firs){ for(const p of a){ const d=rad(p,f.at,f.pr); if(d<0.0){ firHits.push([t,n,f.at.map(x=>+x.toFixed(1)),+d.toFixed(2)]); break; } } }
  }
  rows.push(row); }
out.res=res; for(const n of names){ res[n].min=+res[n].min.toFixed(2); const h=res[n].hits; res[n].hitRanges=[]; let s=null,p=null; for(const t of h){ if(s===null){s=t;} else if(t-p>0.3){res[n].hitRanges.push([s,p]); s=t;} p=t;} if(s!==null)res[n].hitRanges.push([s,p]); delete res[n].hits; }
// compress fir hits
const fh={}; for(const [t,n,at,d] of firHits){ const k=n+'@'+at.join(','); (fh[k]=fh[k]||[]).push([t,d]); } out.firHits=Object.fromEntries(Object.entries(fh).map(([k,v])=>[k,[v[0][0],v[v.length-1][0],v.length,Math.min(...v.map(x=>x[1]))]]));
out.santaRows=rows.filter(r=>r.t>=110&&r.t<=120).map(r=>[r.t,r.santa,r.girl,r.boy,r.mommy]);
return out;})()
