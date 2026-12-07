(()=>{const E=window.__sceneEngine,G=E.glow,A=G.actors,S=G.set9;const o={coll:{},ring:{},leaf:{},frame:[],santaTrunk:[9,0,''],santaKid:[9,0,''],hedgeMin:{}};
const R={girl:0.2,boy:0.2,mommy:0.25,santa:0.35};
const dBox=(c,x,z)=>{const dx=x-c.x,dz=z-c.z,cs=Math.cos(c.ry||0),sn=Math.sin(c.ry||0);const lx=dx*cs+dz*sn,lz=-dx*sn+dz*cs;const ox=Math.max(0,Math.abs(lx)-c.hw),oz=Math.max(0,Math.abs(lz)-c.hd);return Math.hypot(ox,oz)||-0.01};
const dSeg=(a,b,x,z)=>{const vx=b[0]-a[0],vz=b[1]-a[1];const u=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz||1)));return Math.hypot(a[0]+vx*u-x,a[1]+vz*u-z)};
const V=A.girl.holder.position.constructor;const cam=E.camera;
for(let t=0;t<=146.9;t+=0.1){E.renderAt(t);
 for(const n of ['girl','boy','mommy','santa']){const P=A[n];if(!P.holder.visible)continue;const x=P.rootNow.x,z=P.rootNow.z,r=R[n];
  for(const c of S.colliders){let d,lim;if(c.kind==='circle'){d=Math.hypot(x-c.x,z-c.z)-c.r;}else if(c.kind==='box'){d=dBox(c,x,z);}else{const dd=Math.hypot(x-c.x,z-c.z);d=dd<c.r?(c.r-dd):Math.abs(dd-c.r)-c.w/2;if(dd<c.r){const key=n;const q=o.ring[key]||(o.ring[key]=[9,0]);if(c.r-dd<q[0]||q[1]==0)q[0]=+(dd).toFixed(2),q[1]=+t.toFixed(1);continue}}
   if(d-r<0.0){const k=n+'@'+(c.id||c.kind);const q=o.coll[k]||(o.coll[k]={deep:0,t0:t,t1:t});q.deep=Math.max(q.deep,+(r-d).toFixed(2));q.t1=t}}
  if(S.doorLeafSegment&&t>=23&&t<=34){const sg=S.doorLeafSegment(t);const d=dSeg(sg[0],sg[1],x,z);if(d<r){const q=o.leaf[n]||(o.leaf[n]={min:9,t:0});if(d<q.min){q.min=+d.toFixed(2);q.t=+t.toFixed(2)}}}
  }
 if(t>=83&&t<=125){const s=A.santa.rootNow;const d=Math.hypot(s.x-9.7,s.z+3.6);if(d<o.santaTrunk[0])o.santaTrunk=[+d.toFixed(2),+t.toFixed(1),'santa'];}
 if(t>=119&&t<=138.5){cam.updateMatrixWorld(true);const items=[...(S.people.villagers||[]),...(S.people.cats||[])];for(const it of items){const h=it.holder;if(!h||!h.visible)continue;const p=h.getWorldPosition(new V()).clone().project(cam);if(p.z<1&&Math.abs(p.x)<1.05&&Math.abs(p.y)<1.05)o.frame.push(+t.toFixed(1))}}
}
o.frame=[...new Set(o.frame)];
return o})()
