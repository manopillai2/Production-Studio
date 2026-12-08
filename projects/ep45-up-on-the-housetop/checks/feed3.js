(() => {
  const E = window.__sceneEngine, S = E.glow; const V = S.actors.santa.holder.position.constructor;
  const out = [];
  for (const t of [86.4, 89, 90.8, 91.08, 91.2]) {
    E.renderAt(t);
    const A = S.actors.mia; const hand = A.pos('RightHand').lerp(A.pos('RightHandMiddle1'), 0.7);
    const tip = S.set.carrot.localToWorld(new V(0, 0, 0.19));
    const m = S.deer.lyng.mouthPoint();
    out.push({ t, hand: hand.toArray().map((x) => +x.toFixed(2)), tip: tip.toArray().map((x) => +x.toFixed(2)), mouth: m.toArray().map((x) => +x.toFixed(2)), gap: +m.distanceTo(tip).toFixed(2) });
  }
  return out;
})()
