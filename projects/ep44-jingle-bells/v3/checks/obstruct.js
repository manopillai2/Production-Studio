// same idea as tools/preview/check-camera-obstruction.js, for the one-stage film: lens-to-head rays against the set, sleigh, props and pony
(() => {
  const E = window.__sceneEngine; const st = E.glow; const T = window.__THREE; const names = ['santa', 'fanny', 'arlo', 'tilly'];
  const ray = new T.Raycaster(); const out = [];
  const people = names.map((n) => st.actors[n].holder);
  const solids = []; st.group.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.material?.transparent) return; for (let p = o; p; p = p.parent) if (people.includes(p)) return; solids.push(o); });
  E.times.forEach((s) => {
    const hid = {}; let near = 0; let n = 0;
    for (let t = s.start + 0.05; t < s.end; t += 0.3) {
      E.renderAt(t); n++; const cam = E.camera; st.group.updateMatrixWorld(true);
      const list = solids.filter((o) => o.visible);
      let close = 0;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const d = new T.Vector3(i / 2.5 - 0.8, j * 0.8 - 0.8, 0.5).unproject(cam).sub(cam.position).normalize(); ray.set(cam.position, d); ray.far = 0.9; ray.camera = cam; if (ray.intersectObjects(list, false).length) close++; }
      if (close >= 6) near++;
      for (const name of names) {
        const a = st.actors[name]; const head = a.headW; const p = head.clone().project(cam); if (Math.abs(p.x) > 0.95 || Math.abs(p.y) > 0.95 || p.z > 1) continue;
        let blocked = 0; let who = null;
        for (const off of [[0, 0], [0.5, -0.2], [-0.5, -0.2]]) {
          const aim = head.clone().addScaledVector(new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), off[0] * a.headRx).add(new T.Vector3(0, off[1] * a.headRx, 0));
          const d = aim.sub(cam.position); const dist = d.length(); ray.set(cam.position, d.normalize()); ray.far = dist - a.headRx * 1.25; ray.camera = cam;
          const h = ray.intersectObjects(list, false)[0]; if (h && !(h.object.geometry.type === 'CylinderGeometry' && h.object.geometry.parameters.radiusTop < 0.05)) { blocked++; who = `${h.object.geometry.type}@${h.point.x.toFixed(1)},${h.point.y.toFixed(1)},${h.point.z.toFixed(1)}`; }
        }
        if (blocked >= 2) (hid[name] ||= []).push([+t.toFixed(1), who]);
      }
    }
    const bad = Object.fromEntries(Object.entries(hid).filter(([, v]) => v.length >= 3).map(([k, v]) => [k, { frames: `${v.length}/${n}`, first: v[0] }]));
    if (Object.keys(bad).length || near > 1) out.push({ shot: s.shot.title, nearFrames: near, bad });
  });
  return { shots: E.times.length, problems: out };
})()
