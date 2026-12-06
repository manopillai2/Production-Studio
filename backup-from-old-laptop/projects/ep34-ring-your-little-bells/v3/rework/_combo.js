(() => { const a =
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
;
const b =
// Tiled stills from free cameras in the running preview.
// usage: PRE="window.__views=[[t,[eye],[look],fov],...]" GPU=1 JS=projects/ep34-ring-your-little-bells/v3/views.js node tools/preview/evalpreview.mjs 41 <out>
// A view [t] alone keeps the shot camera; ['face:girl', t] and ['hand:girl', t] frame that character's face or bell hand.
(() => {
  const E = window.__sceneEngine, S = E.glow; const T = E.times; const W = window.__tile || 480, H = Math.round(W * 9 / 16); const cols = window.__cols || 3; const views = window.__views;
  const c = document.createElement('canvas'); c.width = W * cols; c.height = H * Math.ceil(views.length / cols); const x = c.getContext('2d');
  views.forEach((view, i) => {
    let [t, from, look, fov] = view; let who = null, kind = null; if (typeof t === 'string') { [kind, who] = t.split(':'); t = view[1]; from = null; }
    const k = T.findIndex((s) => t >= s.start && t < s.end); const shot = E.groups[k].shot; const keep = shot.camera.bells3;
    if (who) { E.renderAt(t); const P = S.actors[who]; const V = P.holder.position.constructor; const at = kind === 'face' ? P.headPoint().add(new V(0, -0.02, 0)) : P.palmOf('r');
      const d = kind === 'face' ? 0.85 : 0.5; const yaw = (view[2] || 0) * Math.PI / 180; const dir = new V(Math.sin(yaw), 0.08, Math.cos(yaw)).applyQuaternion(P.holder.quaternion); const eye = at.clone().add(dir.multiplyScalar(d));
      shot.camera.bells3 = { from: eye.toArray(), look: at.toArray(), fov: view[3] || 30, solo: [who] }; }
    else if (from) shot.camera.bells3 = { from, look, fov: fov || 36 };
    E.renderAt(t); const X = (i % cols) * W, Y = Math.floor(i / cols) * H; x.drawImage(E.renderer.domElement, X, Y, W, H); x.fillStyle = '#000'; x.fillRect(X, Y, 90, 18); x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText((who ? who + ' ' : '') + (+t).toFixed(2), X + 4, Y + 13);
    shot.camera.bells3 = keep;
  });
  return { pictures: { views: c.toDataURL('image/jpeg', 0.9) } };
})()
;
b.json = a.json; return b; })()
