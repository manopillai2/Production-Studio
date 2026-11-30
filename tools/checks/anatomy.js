// Wrist and forearm anatomy over a whole film, measured against each model's bind pose. Works in any engine.
// Run: GPU=1 JS=../checks/anatomy.js node evalpreview.mjs <episode> <out>   (from the preview tools folder)
(() => {
  const E = window.__sceneEngine; const D = E.times.at(-1).end; const R = 180 / Math.PI;
  const found = () => { const m = new Map(); E.scene.traverse((o) => { if (!o.isSkinnedMesh) return; let v = true; for (let p = o; p; p = p.parent) if (!p.visible) v = false; if (!v) return;
    const sk = o.skeleton; sk.bones.forEach((b, i) => { if (/(left|right)hand$/i.test(b.name) && b.parent?.isBone && !m.has(b)) { const j = sk.bones.indexOf(b.parent), k = sk.bones.indexOf(b.parent.parent); if (j >= 0 && k >= 0) m.set(b, [o, sk, i, j, k]); } }); }); return m; };
  const stat = {}; const names = new Map();
  const bindLocal = (sk, c, p) => sk.boneInverses[p].clone().multiply(sk.boneInverses[c].clone().invert());
  for (let t = 0.1; t < D - 0.1; t += 0.2) { E.renderAt(t);
    for (const [hand, [mesh, sk, h, f, u]] of found()) {
      let n = names.get(mesh); if (!n) { let p = mesh; while (p.parent && p.parent !== E.scene && !p.userData.actor) p = p.parent; n = E.glow ? Object.entries(E.glow.actors).find(([, a]) => { let in_ = false; a.obj.traverse((o) => { if (o === mesh) in_ = true; }); return in_; })?.[0] : null; n ||= 'actor' + names.size; names.set(mesh, n); }
      for (const [part, bone, i, pi, next] of [['wrist', hand, h, f, null], ['elbowRoll', hand.parent, f, u, hand]]) {
        const q = hand.quaternion.clone(), pos = hand.position.clone(), sc = hand.scale.clone(); bindLocal(sk, i, pi).decompose(pos, q, sc);
        const rel = q.clone().invert().multiply(bone.quaternion);
        const along = part === 'wrist' ? pos.clone().normalize().applyQuaternion(q.clone().invert()) : next.position.clone().normalize();
        const d = along.x * rel.x + along.y * rel.y + along.z * rel.z; const tw = rel.clone().set(along.x * d, along.y * d, along.z * d, rel.w).normalize();
        let twist = 2 * Math.atan2(d, rel.w) * R; twist = Math.abs(((twist + 540) % 360) - 180);
        const swing = 2 * Math.acos(Math.min(1, Math.abs(rel.clone().multiply(tw.invert()).w))) * R;
        const k = `${names.get(mesh)} ${/left/i.test(hand.name) ? 'L' : 'R'} ${part}`; (stat[k] ||= []).push([twist, swing, t]);
      } } }
  const out = {}; for (const [k, v] of Object.entries(stat)) { const q = (i, p) => { const s = v.map((x) => x[i]).sort((a, b) => a - b); return Math.round(s[Math.floor((s.length - 1) * p)]); };
    const wrist = k.endsWith('wrist'); const bad = v.filter((x) => wrist ? x[0] > 30 || x[1] > 60 : x[0] > 100); const worst = bad.sort((a, b) => b[0] + b[1] - a[0] - a[1])[0];
    out[k] = `twist p95 ${q(0, 0.95)} max ${q(0, 1)} | bend p95 ${q(1, 0.95)} max ${q(1, 1)} | over limit ${Math.round(100 * bad.length / v.length)}%${worst ? ' worst@' + worst[2].toFixed(1) : ''}`; }
  return { out };
})()
