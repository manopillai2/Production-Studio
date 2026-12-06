(async()=>{
const e=window.__sceneEngine; e.setSize(1920,1080);
const g=e.glow; const out={};
out.actors=Object.keys(g.actors);
const A=g.actors.girl; out.faceKeys=Object.keys(A.face||{});
out.hq=!!e.look?.hq;
const layers=[]; A.obj.traverse(o=>{ if(o.userData.mouthLayer) layers.push({name:o.name,vis:o.visible,tris:o.geometry.index.count/3,recv:o.receiveShadow}); });
out.layers=layers;
out.dbg=A.face?.debug;
return out;})()
