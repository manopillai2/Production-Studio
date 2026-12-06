// T11 height probe: top of head, mouth, eyes, shoulders, highest wrist over the shot, per character (run in the preview).
(() => { const E = window.__sceneEngine; const out = {}; const V = E.camera.position.constructor;
  for (let k = 0; k < E.groups.length; k++) { const g = E.groups[k]; if (!g.actors) continue;
    g.actors.forEach((a, ai) => { const id = a.actor.card_id; if (!a.body) return; const o = (out[id] ||= { name: a.name, scale: a.actor.scale, toon: a.actor.toon || null, wristMax: 0, shots: 0 });
      if (o.shots >= 3) return; o.shots++;
      const B = a.body; const bn = (key) => B.rig.map[key] && B.obj.getObjectByName(B.rig.map[key].name);
      for (const f of [0.5, 1.5, 2.5]) { const t = E.times[k].start + Math.min(f, E.times[k].length - 0.1); E.renderAt(t);
        const y0 = a.holder.getWorldPosition(new V()).y; const pts = E._skinPts(B); const v = new V(); let top = -9, low = 9;
        for (const [m, i] of pts) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); top = Math.max(top, v.y - y0); low = Math.min(low, v.y - y0); }
        const mouth = a.face?.mouth?.(); const P = (b) => b ? b.getWorldPosition(new V()).y - y0 : null;
        const wr = Math.max(P(bn('lHand')) ?? 0, P(bn('rHand')) ?? 0); o.wristMax = Math.max(o.wristMax, wr);
        if (f === 0.5 && o.shots === 1) Object.assign(o, { top: +top.toFixed(3), low: +low.toFixed(3), mouthY: mouth ? +(mouth.y - y0).toFixed(3) : null, headBoneY: +P(bn('head')).toFixed(3), shoulderY: +P(bn('lArm')).toFixed(3), hipsY: +P(bn('hips')).toFixed(3), upper: +bn('lArm').getWorldPosition(new V()).distanceTo(bn('lFore').getWorldPosition(new V())).toFixed(3), fore: +bn('lFore').getWorldPosition(new V()).distanceTo(bn('lHand').getWorldPosition(new V())).toFixed(3) }); } }); }
  for (const o of Object.values(out)) o.wristMax = +o.wristMax.toFixed(3);
  return { json: out }; })()
