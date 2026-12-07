// Thumbnail frame straight from the engine (no caption, no watermark, no painting over): renders the shot at scene time t at 4K with the tree scaled fuller and the view shifted down so the star clears the title.
// usage: cd tools/preview && GPU=1 JS=thumbnail-engine-frame.js node evalpreview.mjs <ep> <outDir>   (episode 1: tree = scene.children[5].children[0].children[64], t 120.6 = 'All together'; find the tree by bounding box for other episodes)
(async()=>{const E=window.__sceneEngine; const tree=E.scene.children[5].children[0].children[64];
 const W=3840,Hh=2160; const pics={};
 const grab=(t,name,z,D)=>{ E.setSize(W,Hh); const fw=W*z, fh=Hh*z; E.camera.setViewOffset(fw,fh,(fw-W)/2,(fh-Hh)/2-D*2,W,Hh); E.camera.updateProjectionMatrix(); E.renderAt(t);
   const c=document.createElement('canvas'); c.width=1920; c.height=1080; const x=c.getContext('2d'); x.drawImage(E.renderer.domElement,0,0,1920,1080); pics[name]=c.toDataURL('image/jpeg',0.93); E.camera.clearViewOffset(); E.camera.updateProjectionMatrix(); };
 tree.scale.set(1.25,1.0,1.25);
 grab(120.6,'g-120.6',1.0,105);
 return {pictures:pics}})()
