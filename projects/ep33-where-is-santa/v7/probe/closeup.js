(async()=>{
const e=window.__sceneEngine; const W=640,H=640; e.setSize(W,H);
const TS=(window.__TS||[10,30,60,86,100,125,140]); const NAMES=['girl','boy','mommy','santa'];
const cvs=e.renderer.domElement; const out={rows:[],pictures:{}};
const grab=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(cvs,0,0);return c;};
const lum=(d,i)=>d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722;
const aspect0=e.camera.aspect; e.camera.aspect=1; 
for(const t of TS) for(const n of NAMES){
  const P=e.glow.actors[n]; e.renderAt(t);
  const layers=[]; P.obj.traverse(o=>{ if(o.userData.mouthLayer) layers.push(o); });
  const hp=P.headPoint().clone(); const sc=e.camera.position.clone(); const dir=sc.clone().sub(hp); dir.y*=0.3; dir.normalize();
  const cp=hp.clone().add(dir.multiplyScalar(n==='santa'?1.0:0.8));
  e.camera.position.copy(cp); e.camera.lookAt(hp); e.camera.fov=26; e.camera.aspect=1; e.camera.updateProjectionMatrix(); e.camera.updateMatrixWorld(true);
  const prev=layers.map(l=>l.receiveShadow);
  const rend=()=>{ e.renderer.render(e.scene,e.camera); return grab(); };
  const A=rend(); const eyeLayers=layers.filter(l=>l.visible);
  for(const l of layers) l.receiveShadow=false; const B=rend(); layers.forEach((l,i)=>l.receiveShadow=prev[i]);
  const a=A.getContext('2d').getImageData(0,0,W,H).data, b=B.getContext('2d').getImageData(0,0,W,H).data;
  let diff=0, dark=0; for(let i=0;i<a.length;i+=4){ if(Math.abs(lum(a,i)-lum(b,i))>10) diff++; }
  out.rows.push({t,n,recv:prev.join(','),visLayers:eyeLayers.length,diffPx:diff});
  out.pictures[`${n}-${t}`]=A.toDataURL('image/jpeg',0.85);
}
return out;})()
