// Hands against OTHER characters and against solid things (scene-engine shots).
//   JS=tools/checks/check-hand-world.js node tools/preview/evalpreview.mjs <episodeId> <outDir> 0.1
// actor: a hand point inside another character's trunk or head. solid: the forearm line (elbow to finger tip) crosses an
// opaque non-skinned mesh. Both are REVIEW CANDIDATES (a wanted touch or a held thing also shows): look at the frame.
(() => {
  const E = window.__sceneEngine, T = window.__THREE; const V = () => new T.Vector3(); const wp = (b) => b.getWorldPosition(V());
  const bone = (a, k) => a.body?.rig.map[k] && a.body.obj.getObjectByName(a.body.rig.map[k].name);
  const ray = new T.Raycaster(); const actor = {}, solid = {}; let samples = 0;
  const add = (map, key, u, cm) => { const o = map[key] ||= { from: u, to: u, n: 0, cm: 0 }; o.to = u; o.n++; o.cm = Math.max(o.cm, cm); };
  E.times.forEach((q, k) => {
    let solids = null;
    for (let t = q.start + 0.02; t < q.end; t += 0.1) {
      E.renderAt(t); const g = E.groups[k]; g.group.updateMatrixWorld(true); const u = +(t - q.start).toFixed(1);
      solids ||= (() => { const l = []; const mine = (o) => { for (let p = o; p; p = p.parent) if (g.actors.some((a) => a.holder === p)) return true; return false; }; g.group.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && o.geometry && !o.material?.transparent && !mine(o)) l.push(o); }); return l; })();
      const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
      g.actors.forEach((a, i) => {
        if (!a.holder.visible || !bone(a, 'lHand')) return;
        for (const s of ['l', 'r']) {
          const hand = bone(a, `${s}Hand`), fore = bone(a, `${s}Fore`); if (!hand || !fore) continue;
          const pts = [wp(hand)]; hand.traverse((b) => { if (b !== hand && b.isBone) pts.push(wp(b)); }); samples++;
          g.actors.forEach((o, j) => {
            if (i === j || !o.holder.visible) return; const hips = bone(o, 'hips'), neck = bone(o, 'neck'), head = bone(o, 'head'); if (!hips || !neck || !head) return;
            const H = o.h0 * o.holder.scale.y; const A = wp(hips), axis = wp(neck).sub(A); const r = o.body.trunk9 ? o.body.trunk9 * o.holder.scale.x : 0.1 * H; const hc = wp(head); hc.y += 0.13 * H; let d = 0;
            for (const p of pts) { const v = p.clone().sub(A); const f = Math.max(0, Math.min(1, v.dot(axis) / axis.lengthSq())); d = Math.max(d, r - v.addScaledVector(axis, -f).length(), 0.17 * H - p.distanceTo(hc)); }
            if (d > 0.025) add(actor, `shot ${k + 1}: actor ${a.actor.card_id} ${s} hand in actor ${o.actor.card_id}`, u, Math.round(d * 100));
          });
          const from = wp(fore), tip = pts.at(-1).clone(); const dir = tip.sub(from); const len = dir.length(); if (len < 0.02) continue;
          ray.set(from, dir.normalize()); ray.far = len; const hit = ray.intersectObjects(solids, false).find((h) => shown(h.object));
          if (hit) { const geo = hit.object.geometry.type.replace('Geometry', ''); const c = hit.object.material?.color?.getHexString?.() || ''; add(solid, `shot ${k + 1}: actor ${a.actor.card_id} ${s} arm through ${geo} #${c}`, u, Math.round((len - hit.distance) * 100)); }
        }
      });
    }
  });
  return { samples, actor, solid };
})()
