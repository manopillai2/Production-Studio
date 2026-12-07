(()=>{const G=window.__sceneEngine.glow,s=G.set9;const o={keys:Object.keys(s),ring:s.colliders.filter(c=>c.kind==='ring'||c.kind==='box'&&c.id&&/door/i.test(c.id)).map(c=>JSON.stringify(c)),n:s.colliders.length,kinds:[...new Set(s.colliders.map(c=>c.kind))]};
for(const k of ['people','pets','villagers']){const a=s[k];if(a)o[k]=(Array.isArray(a)?a:Object.values(a)).slice(0,30).map(x=>Object.keys(x).join(',')).slice(0,3)}
o.leaf=typeof s.doorLeafSegment==='function'?JSON.stringify(s.doorLeafSegment(26.5)):null;o.spots=Object.keys(s.spots);return o})()
