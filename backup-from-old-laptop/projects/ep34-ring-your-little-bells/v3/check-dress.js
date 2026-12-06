// Hat / scarf sync check (user feedback 2 Dec 2026): after the frame is fully posed, the beanie must sit on the head bone and the scarf on the chest.
// Reports the largest error in head radii over the whole film (every 0.1 s) per character, for the hat position, hat angle (deg) and scarf position/angle.
(() => { const E = window.__sceneEngine, S = E.glow; const A = S.actors; const V = A.boy.holder.position.constructor; const Q = A.boy.holder.quaternion.constructor; const out = {};
  const dur = E.times.at(-1).end; const HAT = { dy: 1.47, dz: -0.12 }, SC = { k: 0.1, dy: -0.15, dz: 0.02 };
  for (let t = 0.5; t < dur; t += 0.1) { E.renderAt(t);
    for (const [n, P] of Object.entries(A)) { if (!P.scarf || !P.holder.visible) continue; const R = P.m.headR; const hb = P.b.head, neck = P.b.neck || P.b.spine2; const hp = hb.getWorldPosition(new V()), np = neck.getWorldPosition(new V());
      const hq = hb.getWorldQuaternion(new Q()).multiply(P.m.headRestInv); const cq = (P.b.spine2 || neck).getWorldQuaternion(new Q()).multiply(P.m.chestRest);
      const o = out[n] = out[n] || { hatPos: 0, hatAng: 0, scPos: 0, scAng: 0 };
      if (P.hat) { const want = hp.clone().add(new V(0, HAT.dy * R, HAT.dz * R).applyQuaternion(hq)); o.hatPos = Math.max(o.hatPos, P.hat.position.distanceTo(want) / R); o.hatAng = Math.max(o.hatAng, P.hat.quaternion.angleTo(hq) * 57.3); }
      const wantS = np.clone().lerp(hp, SC.k).add(new V(0, SC.dy * R, SC.dz * R).applyQuaternion(cq)); o.scPos = Math.max(o.scPos, P.scarf.position.distanceTo(wantS) / R); o.scAng = Math.max(o.scAng, P.scarf.quaternion.angleTo(cq) * 57.3); } }
  return JSON.stringify(out, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)); })()
