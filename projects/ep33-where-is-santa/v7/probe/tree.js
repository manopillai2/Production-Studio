(async()=>{const e=window.__sceneEngine;const g=e.glow;const o={};o.keys=Object.keys(g).slice(0,40);
const set=g.set; o.setKeys=set?Object.keys(set):null;
const tr=set?.tree; if(tr){ tr.updateMatrixWorld(true); o.tree={pos:tr.getWorldPosition(tr.position.clone()).toArray(),scale:tr.scale.toArray(),rotY:tr.rotation.y, kids:tr.children.length}; const b=new tr.position.constructor(); }
const rows=[]; (set?.group||g.group).children.forEach((c)=>{c.updateMatrixWorld(true);rows.push([c.name||c.type,c.children.length,c.position.toArray().map(x=>+x.toFixed(2))]);}); o.top=rows.slice(0,80);o.n=rows.length;
return o;})()
