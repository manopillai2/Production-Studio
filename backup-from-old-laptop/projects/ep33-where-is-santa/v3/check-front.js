// Foreground obstruction: 4 samples a second, a 7x5 grid of rays; flags moments where much of the picture is something
// closer than 1.4 m to the lens. usage: GPU=1 JS=projects/ep33-where-is-santa/v3/check-front.js node tools/preview/evalpreview.mjs 37 <out>
(() => {
  const E = window.__sceneEngine; const G = E.glow; const T = E.times; const R = new G.Raycaster(); const bad = [];
  for (let k = 0; k < T.length; k++) for (let t = T[k].start + 0.02; t < T[k].end; t += 0.25) {
    E.renderAt(t); const cam = E.camera; const list = [];
    G.group.traverse((o) => { if (!o.isMesh || o.isPoints || o.material?.transparent) return; let p = o, v = true; while (p) { if (!p.visible) v = false; p = p.parent; } if (!v) return; if (o.isSkinnedMesh) return; list.push(o); });
    let near = 0, n = 0; const who = {};
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { R.setFromCamera({ x: -0.9 + 0.3 * i, y: -0.8 + 0.4 * j }, cam); R.far = 1.4; n++; const h = R.intersectObjects(list, false)[0]; if (h) { near++; let o = h.object; while (o.parent && o.parent !== G.group) o = o.parent; const name = o === G.sleigh ? 'sleigh' : o === G.set.group ? 'set' : o === G.deer ? 'deer' : 'other'; who[name] = (who[name] || 0) + 1; } }
    if (near / n > 0.2) bad.push([+t.toFixed(2), +(near / n).toFixed(2), T[k].shot.title, Object.keys(who).join('+')]);
  }
  return { flagged: bad.length, bad: bad.filter((x, i) => i === 0 || x[2] !== bad[i - 1][2] || x[1] > 0.5) };
})()
