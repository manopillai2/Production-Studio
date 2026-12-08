// v2 gates (run inside the loaded preview): children hidden / out of frame / too close, pram or Mommy near or in front of a child,
// the Toymaker's palms on the sliding boxes.  STUDIO_URL=http://localhost:5176 JS=<this> node tools/preview/evalpreview.mjs 43 <outDir>
(() => {
  const E = window.__sceneEngine, T = window.__THREE; const ray = new T.Raycaster(); const NAMES = ['leo', 'girl', 'boy'];
  const out = { hidden: {}, outFrame: {}, closeUp: {}, momNear: [], momBlocks: [], palm: [] }; const add = (o, k, t) => (o[k] ||= []).push(+t.toFixed(2));
  let solids = null;
  for (let k = 0; k < E.times.length; k++) {
    const { start, end } = E.times[k];
    for (let t = start + 0.1; t < end - 0.05; t += 0.3) {
      E.renderAt(t); const g = E.groups[k]; const S = g.glow; S.group.updateMatrixWorld(true); const cam = E.camera; cam.updateMatrixWorld(true);
      if (!solids) { solids = []; S.set.group.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && o.material && !o.material.transparent && !o.material.side === false) solids.push(o); else if (o.isMesh && !o.isSkinnedMesh && o.material && !o.material.transparent) solids.push(o); }); }
      const vis = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
      const objs = solids.filter(vis); if (S.pram.group.visible) S.pram.group.traverse((o) => { if (o.isMesh) objs.push(o); });
      const momOn = S.mom.holder.visible;
      for (const n of NAMES) {
        const P = S.actors[n]; if (!P.holder.visible) continue;
        const head = P.headPoint(); const base = P.holder.position.clone(); const right = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
        const pts = []; for (const [h, s] of [[0, 0], [0, 1], [0, -1], [0.55, 0], [0.55, 1], [0.55, -1], [0.3, 0]]) { const p = h ? base.clone().add(new T.Vector3(0, P.H * h, 0)) : head.clone(); pts.push(p.addScaledVector(right, s * 0.09)); }
        let blocked = 0, momHit = 0;
        for (const p of pts) { const d = p.clone().sub(cam.position); const L = d.length(); ray.set(cam.position, d.normalize()); ray.far = L - 0.22; ray.camera = cam; if (ray.intersectObjects(objs, false).length) blocked++;
          if (momOn) { const m = S.mom.holder.position; for (let u = 0.05; u < 0.95; u += 0.01) { const q = cam.position.clone().lerp(p, u); if (q.y < 1.5 && Math.hypot(q.x - m.x, q.z - m.z) < 0.22) { momHit++; break; } } } }
        const hn = head.clone().project(cam), fn = base.clone().add(new T.Vector3(0, P.H * 0.3, 0)).project(cam);
        const inF = (v) => v.z < 1 && Math.abs(v.x) < 0.96 && Math.abs(v.y) < 0.97;
        if (!inF(hn) || !inF(fn)) add(out.outFrame, `${k + 1}:${n}`, t);
        else if (blocked >= 3) add(out.hidden, `${k + 1}:${n}:${blocked}/7`, t);
        const hh = head.distanceTo(cam.position); const frac = (P.H * 0.34) / (2 * hh * Math.tan((cam.fov * Math.PI) / 360)); if (frac > 0.27) add(out.closeUp, `${k + 1}:${n}:${frac.toFixed(2)}`, t);
        if (momHit >= 2) out.momBlocks.push(`${k + 1}:${n}@${t.toFixed(1)}`);
        if (momOn) { const dm = Math.hypot(base.x - S.mom.holder.position.x, base.z - S.mom.holder.position.z), dp = Math.hypot(base.x - S.pram.group.position.x, base.z - S.pram.group.position.z); if (Math.min(dm, dp) < 0.9) out.momNear.push(`${n}@${t.toFixed(1)}=${Math.min(dm, dp).toFixed(2)}`); }
      }
    }
  }
  const SL = { leo: [8.75, 9.65], girl: [10.55, 11.4], boy: [12.55, 13.45] };
  for (const [n, [a, c]] of Object.entries(SL)) for (const t of [a, (a + c) / 2, c]) {
    E.renderAt(t); const k = E.times.findIndex((s) => t >= s.start && t < s.end); const S = E.groups[k].glow; const P = S.toy; P.holder.updateMatrixWorld(true);
    const b = S.set.shop.boxes[n]; const c0 = b.grp.position; const half = b.w / 2;
    const sh = P.b.rArm.getWorldPosition(new T.Vector3()); const want = new T.Vector3(c0.x - 0.01, c0.y + b.h * 0.45, c0.z + half + 0.012);
    out.palm.push(`${n}@${t.toFixed(2)} reach=${sh.distanceTo(want).toFixed(2)}/${P.m.r.arm.toFixed(2)} sh=${sh.toArray().map((v) => v.toFixed(2))} r=${(P.palmOf('r').distanceTo(new T.Vector3(c0.x - 0.01, c0.y + b.h * 0.45, c0.z + half + 0.012)) * 100).toFixed(1)}cm l=${(P.palmOf('l').distanceTo(new T.Vector3(c0.x - 0.01, c0.y + b.h * 0.45, c0.z - half - 0.012)) * 100).toFixed(1)}cm`);
  }
  const brief = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.length > 1 ? `${v.length}x ${v[0]}-${v.at(-1)}` : v[0]]));
  const S = E.groups[0].glow;
  return { hidden: brief(out.hidden), outFrame: brief(out.outFrame), closeUp: brief(out.closeUp), momNear: out.momNear.slice(0, 20), momBlocks: out.momBlocks.slice(0, 30), palm: out.palm, knit: [S.mom.knit, S.baby.knit], hatFit: S.toy.hatFit };
})()
