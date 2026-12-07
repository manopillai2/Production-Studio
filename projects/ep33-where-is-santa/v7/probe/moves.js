(async()=>{const e=window.__sceneEngine;const g=e.glow;const S=g.story.cast.santa;const o={};
o.at=S.at;o.ry=S.ry;
o.moves=S.moves.filter(m=>m.t1>84&&m.t0<126).map(m=>({t0:m.t0,t1:m.t1,from:m.from,to:m.to,ry:m.ry,jump:m.jump}));
o.shots=e.times.map((x,i)=>[i+1,x.start,x.end]).filter(r=>r[2]>108&&r[1]<122);
const pos=[];for(let t=84;t<=124;t+=1){e.renderAt(t);const r=g.actors.santa.obj.position;pos.push([t,+r.x.toFixed(2),+r.z.toFixed(2)]);}o.pos=pos;
o.sceneCam=null;return o;})()
