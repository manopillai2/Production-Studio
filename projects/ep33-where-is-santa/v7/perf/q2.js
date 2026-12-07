(()=>{const E=window.__sceneEngine,G=E.glow,P=G.actors.santa;const o={post:G.set9?.spots?.switchPost,look:G.set9?.spots?.switchLook,rows:[]};
for(const t of [90.7,91.2,91.6,92.0,92.4]){E.renderAt(t);const sh=['l','r'].map(s=>P.b[s+'Arm'].getWorldPosition(P.holder.position.clone()).toArray().map(x=>+x.toFixed(2)));o.rows.push([t,P.rootNow.toArray().map(x=>+x.toFixed(2)),P.ryNow.toFixed(2),sh,P.palmOf('r').toArray().map(x=>+x.toFixed(2)),P.palmOf('l').toArray().map(x=>+x.toFixed(2))]);}
return o;})()
