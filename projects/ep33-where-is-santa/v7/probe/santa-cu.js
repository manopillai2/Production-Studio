(async()=>{
const e=window.__sceneEngine; const W=900,H=900; e.setSize(W,H); const cvs=e.renderer.domElement; const out={pictures:{}};
if(window.__HQ){ e.look={...(e.look||{}),hq:true}; e._applyHq(); }
const TS=window.__TS||[17,71,75]; const P=e.glow.actors[window.__N||'santa'];
for(const t of TS){ e.renderAt(t);
  const hp=P.headPoint().clone(); const dir=e.camera.position.clone().sub(hp); dir.y*=0.3; dir.normalize();
  e.camera.position.copy(hp.clone().add(dir.multiplyScalar(window.__D||0.45))); e.camera.lookAt(hp); e.camera.fov=26; e.camera.aspect=1; e.camera.updateProjectionMatrix(); e.camera.updateMatrixWorld(true);
  e.renderer.render(e.scene,e.camera);
  const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(cvs,0,0); out.pictures['c'+t]=c.toDataURL('image/jpeg',0.9);
  const layers=[]; P.obj.traverse(o=>{ if(o.userData.mouthLayer) layers.push(o.visible); }); (out.vis=out.vis||{})[t]=layers;
}
return out;})()
