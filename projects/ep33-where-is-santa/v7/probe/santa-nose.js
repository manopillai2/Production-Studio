(async()=>{
const e=window.__sceneEngine; const W=700,H=700; e.setSize(W,H); const cvs=e.renderer.domElement; const out={pictures:{}};
const P=e.glow.actors.santa; const t=75; e.renderAt(t);
const layers=[]; P.obj.traverse(o=>{ if(o.userData.mouthLayer) layers.push(o); });
const hp=P.headPoint().clone(); const dir=e.camera.position.clone().sub(hp); dir.y*=0.3; dir.normalize();
e.camera.position.copy(hp.clone().add(dir.multiplyScalar(0.6))); e.camera.lookAt(hp.clone().add(e.camera.up.clone().multiplyScalar(-0.03))); e.camera.fov=26; e.camera.aspect=1; e.camera.updateProjectionMatrix(); e.camera.updateMatrixWorld(true);
const shot=(n)=>{ e.renderer.render(e.scene,e.camera); const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(cvs,0,0); out.pictures[n]=c.toDataURL('image/jpeg',0.9); };
shot('a-all');
const vis=layers.map(l=>l.visible);
for(const l of layers) l.visible=false; shot('b-nolayers'); layers.forEach((l,i)=>l.visible=vis[i]);
out.meshes=[]; P.obj.traverse(o=>{ if(o.isMesh) out.meshes.push([o.name,o.userData.mouthLayer?'L':'',o.visible,o.material.name||o.material.type, o.material.side]); });
// layers: depth push removed
return out;})()
