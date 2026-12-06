(async()=>{
const e=window.__sceneEngine; const S=256; e.setSize(S,S); const cvs=e.renderer.domElement;
const HQ=window.__HQ; if(HQ){ e.look={...(e.look||{}),hq:true}; e._applyHq(); }
const NAME='santa'; const T0=0,T1=144,DT=1; const cols=8; const n=Math.ceil((T1-T0)/DT)+1; const rows=Math.ceil(n/cols);
const sheet=document.createElement('canvas'); sheet.width=cols*S; sheet.height=rows*S; const sc=sheet.getContext('2d');
const out={rows:[]}; const tmp=document.createElement('canvas'); tmp.width=tmp.height=S; const tc=tmp.getContext('2d',{willReadFrequently:true});
e.camera.aspect=1;
for(let k=0;k<n;k++){ const t=T0+k*DT; const P=e.glow.actors[NAME]; e.renderAt(t);
  const hp=P.headPoint().clone(); const dir=e.camera.position.clone().sub(hp); const dist=dir.length(); dir.y*=0.3; dir.normalize();
  e.camera.position.copy(hp.clone().add(dir.multiplyScalar(0.7))); e.camera.lookAt(hp); e.camera.fov=26; e.camera.aspect=1; e.camera.updateProjectionMatrix(); e.camera.updateMatrixWorld(true);
  e.renderer.render(e.scene,e.camera); tc.drawImage(cvs,0,0);
  const d=tc.getImageData(0,0,S,S).data; let dark=0; for(let y=60;y<200;y++)for(let x=60;x<200;x++){const i=(y*S+x)*4; if(d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722<28)dark++;}
  out.rows.push([t,Math.round(dist*10)/10,dark]);
  sc.drawImage(tmp,(k%cols)*S,Math.floor(k/cols)*S); sc.fillStyle='#fff'; sc.fillRect((k%cols)*S,Math.floor(k/cols)*S,50,16); sc.fillStyle='#000'; sc.font='13px sans-serif'; sc.fillText('t'+t,(k%cols)*S+3,Math.floor(k/cols)*S+13);
}
out.pictures={sheet:sheet.toDataURL('image/jpeg',0.8)};
return out;})()
