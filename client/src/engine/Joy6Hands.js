// Episode 56 v6: hands never go into their owner's clothes. The body is measured once from the model at rest (width, front and back
// depth per height band, arms and head left out); a hand target inside that outline is moved out to it, and each hand keeps to its own
// side. Opt-in: used only by Joy6.js.
import * as THREE from 'three';

const { max, abs, hypot, floor, min } = Math;
const BANDS = 24;
const V = () => new THREE.Vector3();

export function measureBody(a) {
  a.holder.updateMatrixWorld(true);
  const top = a.height * 1.15; const band = Array.from({ length: BANDS }, () => ({ x: 0, f: 0, b: 0 })); const p = V();
  a.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
    for (let i = 0; i < o.geometry.attributes.position.count; i++) {
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
      if (/Arm|Hand|Shoulder|Head|Neck|Hair/.test(o.skeleton.bones[si.getComponent(i, k)].name)) continue;
      o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); a.holder.worldToLocal(p);
      const q = band[max(0, min(BANDS - 1, floor(p.y / top * BANDS)))];
      q.x = max(q.x, abs(p.x)); if (p.z > 0) q.f = max(q.f, p.z); else q.b = max(q.b, -p.z);
    }
  });
  a.body = { band, top, hipY: a.hipY };
}

/** how far (m) the world point p is inside the body outline; `out` receives the move that puts it on the outline */
export function inside(a, p, pad, out) {
  const hips = a.pos('Hips'); const d = p.clone().sub(hips); const X = a.dir(1, 0, 0), Z = a.dir(0, 0, 1);
  const lx = d.dot(X), lz = d.dot(Z), y = d.y + a.body.hipY;
  out?.set(0, 0, 0);
  if (y < 0 || y > a.body.top) return 0;
  const q = a.body.band[max(0, min(BANDS - 1, floor(y / a.body.top * BANDS)))];
  if (!q.x) return 0;
  const rx = q.x + pad, rz = (lz >= 0 ? q.f : q.b) + pad; const r = hypot(lx / rx, lz / rz);
  if (r >= 1) return 0;
  // a hand in front (or nearly) leaves forward, a hand behind the middle leaves sideways: nothing is ever pushed to the back
  const nz = lz > -0.25 * rz ? rz * Math.sqrt(max(0, 1 - (lx / rx) ** 2)) : lz;
  const nx = lz > -0.25 * rz ? lx : (lx >= 0 ? 1 : -1) * rx * Math.sqrt(max(0, 1 - (lz / rz) ** 2));
  const move = X.clone().multiplyScalar(nx - lx).addScaledVector(Z, nz - lz);
  out?.copy(move);
  return move.length();
}

/** a wrist target that keeps to its own side and keeps the whole hand (wrist to finger tips) outside the clothes */
export function clearTarget(a, side, m, target) {
  const pad = 0.024 * a.height; const X = a.dir(1, 0, 0); const hips = a.pos('Hips');
  const own = target.clone().sub(hips).dot(X) * m;
  if (own < pad) target.addScaledVector(X, m * (pad - own));
  const move = V();
  for (let n = 0; n < 3; n++) {
    const dir = target.clone().sub(a.pos(`${side}Arm`)).normalize(); const len = 0.075 * a.height;
    let worst = V();
    for (const f of [0, 0.5, 1]) if (inside(a, target.clone().addScaledVector(dir, len * f), pad, move) > worst.length()) worst.copy(move);
    if (worst.lengthSq() < 1e-6) break;
    target.add(worst);
  }
  return target;
}
