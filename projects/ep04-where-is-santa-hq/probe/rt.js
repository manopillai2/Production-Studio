(() => { const E = window.__sceneEngine; const G = E.groups.find((x) => x.glow).glow; E.renderAt(12); const occ = G.set.occluders; const R = G.Raycaster;
 const V = (x,y,z)=>E.camera.position.clone().set(x,y,z); const o=V(6,0.7,1.6); const t=V(8,0.6,-21); const d=t.clone().sub(o); const L=d.length();
 const rc=new R(o,d.normalize(),0.05,L-0.3); rc.camera=E.camera; const h=rc.intersectObjects([...occ,G.sleigh],true);
 const rc2=new R(V(6,1,1.6),V(8,1,-18).sub(o).normalize(),0.05,30); rc2.camera=E.camera; return { hits: h.map(x=>x.object.name||x.object.parent?.name), L, h2: rc2.intersectObjects(occ,true).length, sides: occ.map(m=>{let s=[];m.traverse(c=>{if(c.material)s.push([].concat(c.material)[0].side)});return s.slice(0,2)}) }; })()
