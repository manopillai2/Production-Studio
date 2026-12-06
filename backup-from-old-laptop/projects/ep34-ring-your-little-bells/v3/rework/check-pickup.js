// Pickup contact: palm-to-bell distance around each child's pick time. usage: GPU=1 JS=<this> node tools/preview/evalpreview.mjs 41 <out>
(() => {
  const E = window.__sceneEngine, S = E.glow; const out = {};
  const PICK = { leo: 9.25, girl: 10.55, boy: 14.7 };
  for (const n of Object.keys(PICK)) {
    const rows = []; const p = PICK[n];
    for (let t = p - 1.0; t <= p + 1.0; t += 0.1) { E.renderAt(t); const P = S.actors[n]; const pal = P.palmOf('r'); const b = P.bell.position; rows.push(`${t.toFixed(2)}:${pal.distanceTo(b).toFixed(3)}`); }
    out[n] = rows.join(' ');
  }
  return { json: out };
})()
