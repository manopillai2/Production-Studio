(async()=>{
const e=window.__sceneEngine; e.setSize(1920,1080); const T=86;
const A=e.glow.actors.girl; const layers=[]; A.obj.traverse(o=>{ if(o.userData.mouthLayer) layers.push(o); });
const cvs=e.renderer.domElement;
const shot=()=>{ e.renderAt(T); const c=document.createElement('canvas'); c.width=cvs.width;c.height=cvs.height; c.getContext('2d').drawImage(cvs,0,0); return c; };
const cen=(L0)=>{const v=e.camera.position.clone(),c=v.clone().multiplyScalar(0);let k=0;for(const i of new Set(L0.geometry.index.array)){L0.getVertexPosition(i,v);v.applyMatrix4(L0.matrixWorld);c.add(v);k++;}c.divideScalar(k);c.project(e.camera);return [(c.x*0.5+0.5)*cvs.width,(-c.y*0.5+0.5)*cvs.height];};
const out={}; const R=45;
const stat=(cv,[cx,cy])=>{ const d=cv.getContext('2d').getImageData(cx-R,cy-R,2*R,2*R).data; let s=0,dark=0,N=0; for(let i=0;i<d.length;i+=4){const l=(d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722); s+=l; N++; if(l<60)dark++;} return {mean:+(s/N).toFixed(1),dark}; };
shot(); const C=[cen(layers[0]),cen(layers[1])]; out.C=C;
const run=(name)=>{ const s=shot(); out[name]=[stat(s,C[0]),stat(s,C[1])]; return s;};
const b=run('base');
for(const l of layers.slice(0,2)) l.visible=false; run('noLayers'); for(const l of layers.slice(0,2)) l.visible=true;
for(const l of layers.slice(0,2)) l.receiveShadow=false; const nr=run('noRecv'); for(const l of layers.slice(0,2)) l.receiveShadow=true;
out.pictures={b:b.toDataURL('image/jpeg',0.9),nr:nr.toDataURL('image/jpeg',0.9)};
return out;})()
