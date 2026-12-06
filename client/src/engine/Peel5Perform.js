// "Orange Peel Prayer" V3 (episode 5): held objects and perches, opt-in (equipment with a `hold` list or `perchOn`).
// hold: [{from, actor, bone:'rHand'|'lHand'|'head'|…, off:[x,y,z]} | {from, actor, mid:true, off} (midpoint of both hands) | {from, p:[x,y,z]}]
//   the last key with from <= u wins; a change of key blends over `blend` s (default 0.3) so a pick-up never pops.
// perchOn: [{from, to, equip: index in equipment, off:[x,y,z]}] places the robin on another item (the seed cup) for that time.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const boneOf = (a, key) => { const B = a?.body; return B?.rig.map[key] ? B.obj.getObjectByName(B.rig.map[key].name) : null; };
const at = (g, k, u) => {
  if (k.p) return V(...k.p);
  const a = g.actors[k.actor]; if (!a) return null;
  const off = V(...(k.off || [0, 0, 0]));
  if (k.mid) { const l = boneOf(a, 'lHand'), r = boneOf(a, 'rHand'); if (!l || !r) return null; return l.getWorldPosition(V()).add(r.getWorldPosition(V())).multiplyScalar(0.5).add(off); }
  const b = boneOf(a, k.bone || 'rHand'); if (!b) return null; return b.getWorldPosition(V()).add(off);
};
export function postPeel(g, u) {
  if (!g.shot.setting?.peel5) return;
  g.group.updateMatrixWorld(true);
  for (const eq of g.equip || []) {
    const sp = eq.spec; if (!sp) continue;
    if (sp.hold?.length) {
      const i = sp.hold.reduce((n, k, j) => (u >= k.from ? j : n), -1);
      if (i >= 0) { const k = sp.hold[i]; let p = at(g, k, u);
        if (p && i > 0) { const w = Math.min(1, (u - k.from) / (k.blend ?? 0.3)); if (w < 1) { const q = at(g, sp.hold[i - 1], u); if (q) p = q.lerp(p, w * w * (3 - 2 * w)); } }
        if (p) { eq.group.position.copy(p); if (k.ry != null) eq.group.rotation.y = k.ry; } }
    }
    if (sp.perchOn) { const q = sp.perchOn.find((w) => u >= w.from && u < w.to); if (q) { const t = g.equip[q.equip]; if (t) { eq.group.position.copy(t.group.position).add(V(...(q.off || [0, 0.08, 0]))); if (q.ry != null) eq.group.rotation.y = q.ry; } } }
  }
}
