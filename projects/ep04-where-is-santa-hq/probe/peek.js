(() => { const E = window.__sceneEngine; const G = E.groups.find((x) => x.glow).glow; const A = G.actors; const s = G.set; const o = {};
 o.firs = JSON.stringify(s.firs, (k, v) => (v && v.isObject3D ? "O3D:" + v.name + v.type : v)).slice(0, 400);
 o.little = s.little && (s.little.group ? [s.little.group.name, s.little.group.position.toArray()] : Object.keys(s.little));
 o.groupKids = s.group.children.map((c) => c.name + ':' + c.type);
 o.mit = [75, 76.5, 77.2, 78.0, 78.6, 79.3, 80].map((t) => { E.renderAt(t); const m = G.mittens.l; return [t, m.visible, m.getWorldPosition(A.girl.headPoint().clone()).toArray().map((x) => +x.toFixed(2)), G.mittens.r.getWorldPosition(A.girl.headPoint().clone()).toArray().map((x) => +x.toFixed(2)), A.santa.holder.visible]; });
 return o; })()
