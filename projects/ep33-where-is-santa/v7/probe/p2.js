(async()=>{
const e=window.__sceneEngine; e.setSize(1920,1080); const T=86;
const A=e.glow.actors.girl; const layers=[]; A.obj.traverse(o=>{ if(o.userData.mouthLayer) layers.push(o); });
const cvs=e.renderer.domElement;
const shot=(name)=>{ e.renderAt(T); const c=document.createElement('canvas'); c.width=cvs.width;c.height=cvs.height; c.getContext('2d').drawImage(cvs,0,0); return c; };
const base=shot();
// project eye layer 0 centre
const L0=layers[0]; const v=e.camera.position.clone(),c=e.camera.position.clone().multiplyScalar(0); const n=L0.geometry.attributes.position.count; let k=0; const seen=new Set(L0.geometry.index.array);
for(const i of seen){ L0.getVertexPosition(i,v); v.applyMatrix4(L0.matrixWorld); c.add(v); k++; } c.divideScalar(k); c.project(e.camera);
const cx=(c.x*0.5+0.5)*cvs.width, cy=(-c.y*0.5+0.5)*cvs.height;
const R=60; const stat=(cv)=>{ const d=cv.getContext('2d').getImageData(cx-R,cy-R,2*R,2*R).data; let s=0,dark=0,N=0; for(let i=0;i<d.length;i+=4){const l=(d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722); s+=l; N++; if(l<70)dark++;} return {mean:+(s/N).toFixed(1),dark:dark}; };
const out={cx,cy,base:stat(base)};
const vis=layers.map(l=>l.visible);
out.vis=vis;
for(const l of layers.slice(0,2)) l.visible=false; out.noLayers=stat(shot());
for(const l of layers.slice(0,2)) l.visible=true;
for(const l of layers.slice(0,2)) l.receiveShadow=false; out.noRecv=stat(shot());
for(const l of layers.slice(0,2)) l.receiveShadow=true;
// face meshes: does head mesh receive/cast?
const heads=[]; A.obj.traverse(o=>{ if(o.isSkinnedMesh&&!o.userData.mouthLayer) heads.push({n:o.name,cast:o.castShadow,recv:o.receiveShadow,mat:o.material.type}); }); out.heads=heads;
out.lm=layers.slice(0,2).map(l=>({type:l.material.type,tr:l.material.transparent,map:!!l.material.map,em:!!l.material.emissiveMap,sh:l.material.shadowSide,nm:!!l.material.normalMap, side:l.material.side}));
out.pictures={b:base.toDataURL('image/jpeg',0.9)};
return out;})()
