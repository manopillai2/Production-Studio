// Opt-in (episode 60 Lab wires it, nothing imports it by default). Child cartoon bodies have thighs wider than the hip spacing, so crossed or
// tucked legs (twirl, floor sit) penetrated their own thighs. This narrows the THIGH SKINNING in the rest pose: every vertex weighted to
// an UpLeg bone is pulled toward that bone's axis (sideways by kx, front-back by kz), in proportion to its UpLeg weight, so hip and knee
// blends stay smooth. Garments are skinned the same way and narrow with the leg. Geometry is cloned first (it may be shared between actors).
import * as THREE from 'three';
export function slimThighs(actor, kx = 0.6, kz = 0.85, shin = null) {
  actor.holder.updateMatrixWorld(true);
  const PAIRS = [['UpLeg', 'Leg', kx, kz], ...(shin ? [['Leg', 'Foot', shin[0], shin[1]]] : []), ...(shin && shin[2] ? [['Foot', 'ToeBase', shin[2], 1]] : [])];
  const BONES = {};
  for (const [b0, b1, ax_, az_] of PAIRS) for (const s of ['Left', 'Right']) {
    const O = actor.pos(`${s}${b0}`), K = actor.pos(`${s}${b1}`); const a = K.clone().sub(O).normalize();
    const lat = new THREE.Vector3(1, 0, 0); lat.addScaledVector(a, -lat.dot(a)).normalize(); const fwd = new THREE.Vector3().crossVectors(lat, a).normalize();
    BONES[`${s}${b0}`] = { O, a, lat, fwd, kx: ax_, kz: az_ };
  }
  const p = new THREE.Vector3(), d = new THREE.Vector3(), inv = new THREE.Matrix4(); let moved = 0; const keys = Object.keys(BONES);
  actor.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const names = o.skeleton.bones.map((b) => b.name); const idx = keys.map((k) => names.indexOf(k)); if (idx.every((x) => x < 0)) return;
    o.updateWorldMatrix(true, false); o.skeleton.update(); o.geometry = o.geometry.clone(); const g = o.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pos = g.attributes.position; inv.copy(o.matrixWorld).invert();
    for (let i = 0; i < pos.count; i++) {
      const w4 = []; for (let j = 0; j < 4; j++) { const k = idx.indexOf(si.getComponent(i, j)); if (k >= 0 && sw.getComponent(i, j) > 0.02) w4.push([keys[k], sw.getComponent(i, j)]); }
      if (!w4.length) continue; o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); const p0 = p.clone(); let moveL = new THREE.Vector3();
      for (const [k, w] of w4) { const f = BONES[k]; d.copy(p0).sub(f.O); moveL.addScaledVector(f.lat, -d.dot(f.lat) * (1 - f.kx) * w).addScaledVector(f.fwd, -d.dot(f.fwd) * (1 - f.kz) * w); }
      p.copy(p0).add(moveL).applyMatrix4(inv); pos.setXYZ(i, p.x, p.y, p.z); moved++;
    }
    pos.needsUpdate = true; g.computeBoundingSphere(); g.computeBoundingBox();
  });
  return moved;
}
