(() => { const E = window.__sceneEngine; const st = E.glow; const cam = E.camera.clone(); const out = [];
for (const t0 of [120.55, 120.9]) for (let k = 0; k < 6; k++) { const t = t0 + k / 30; st.pose(t, cam); const h = st.horse.headW, r = st.horse.holder.position, f = st.frame.pos; out.push([t.toFixed(2), +(r.x - f.x).toFixed(3), +(r.y - f.y).toFixed(3), +(r.z - f.z).toFixed(3), +(h.x - r.x).toFixed(3), +(h.y - r.y).toFixed(3), +f.x.toFixed(2)].join(' ')); }
return out; })()
