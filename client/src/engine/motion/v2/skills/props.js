// Motion v2 skill: simple light-coloured props with grip anchors (format: see contact.js). Sizes are given by the caller from the
// actor's own measures. Every prop's origin is the middle of its base, so `position.y` = the surface it stands on.
// userData.anchors: grip anchors. userData.samples: a few points on its surface, used by the clearance checks.
import * as THREE from 'three';

const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0 });
const add = (g, geo, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat(color)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
const boxSamples = (w, h, d) => { const out = []; for (const x of [-0.5, 0, 0.5]) for (const y of [0, 0.5, 1]) for (const z of [-0.5, 0, 0.5]) out.push([x * w, y * h, z * d]); return out; };
/** one anchor per side of a symmetric grip; fingers forward, palms facing each other */
const pair = (half, y, z, width, type = 'twoHand', normalY = 0) => ['Left', 'Right'].map((side) => { const m = side === 'Left' ? 1 : -1; return { id: side.toLowerCase(), type, side, position: [m * half, y, z], normal: [-m, normalY, 0], fingers: [0, 0, 1], width }; });

export function cup({ r = 0.038, h = 0.09 } = {}) {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(r, r * 0.86, h, 16, 1, true), '#f4b8c8', 0, h / 2, 0).material.side = THREE.DoubleSide;
  add(g, new THREE.CircleGeometry(r * 0.86, 16).rotateX(-Math.PI / 2), '#f4b8c8', 0, 0.002, 0);
  add(g, new THREE.CircleGeometry(r * 0.94, 16).rotateX(-Math.PI / 2), '#fff6e8', 0, h * 0.82, 0);
  g.userData = { r, h, anchors: [{ id: 'side', type: 'power', side: 'Right', position: [-r, h * 0.5, 0], normal: [1, 0, 0], fingers: [0, 0, 1], width: 2 * r }], samples: boxSamples(2 * r, h, 2 * r) };
  return g;
}
export function biscuit({ r = 0.035 } = {}) {
  const g = new THREE.Group(); const t = r * 0.35;
  add(g, new THREE.CylinderGeometry(r, r, t, 16), '#eec98a', 0, t / 2, 0);
  g.userData = { r, h: t, anchors: [{ id: 'edge', type: 'pinch', side: 'Right', position: [-r, t / 2, 0], normal: [1, 0, 0], fingers: [0, 0, 1], width: t }], samples: boxSamples(2 * r, t, 2 * r) };
  return g;
}
export function ball({ r = 0.08 } = {}) {
  const g = new THREE.Group();
  add(g, new THREE.SphereGeometry(r, 20, 14), '#ff9d8a', 0, r, 0);
  add(g, new THREE.TorusGeometry(r, r * 0.09, 6, 24), '#fff4d6', 0, r, 0);
  g.userData = { r, h: 2 * r, anchors: pair(r, r, 0, 2 * r), samples: [[0, 0, 0], [0, 2 * r, 0], [r, r, 0], [-r, r, 0], [0, r, r], [0, r, -r]] };
  return g;
}
export function teddy({ w = 0.16 } = {}) {
  const g = new THREE.Group(); const h = w * 1.45; const c = '#d9a97a';
  add(g, new THREE.SphereGeometry(w * 0.4, 14, 10), c, 0, w * 0.45, 0).scale.set(1.25, 1.15, 1);
  add(g, new THREE.SphereGeometry(w * 0.34, 14, 10), c, 0, w * 1.08, 0);
  for (const m of [-1, 1]) { add(g, new THREE.SphereGeometry(w * 0.13, 8, 6), c, m * w * 0.26, w * 1.36, 0); add(g, new THREE.SphereGeometry(w * 0.16, 8, 6), c, m * w * 0.34, w * 0.14, w * 0.16); add(g, new THREE.SphereGeometry(w * 0.035, 6, 4), '#4a3428', m * w * 0.12, w * 1.14, w * 0.31); }
  add(g, new THREE.SphereGeometry(w * 0.12, 8, 6), '#f3ddc2', 0, w * 1.0, w * 0.3);
  g.userData = { w, h, anchors: pair(w / 2, w * 0.55, 0, w), samples: boxSamples(w, h, w * 0.7) };
  return g;
}
export function box({ w = 0.3, h = 0.2, d = 0.22 } = {}) {
  const g = new THREE.Group();
  add(g, new THREE.BoxGeometry(w, h, d), '#f2d49b', 0, h / 2, 0);
  add(g, new THREE.BoxGeometry(w * 1.004, h * 0.14, d * 1.004), '#8ecae6', 0, h * 0.6, 0);
  g.userData = { w, h, d, anchors: pair(w / 2, h * 0.45, 0, w), samples: boxSamples(w, h, d) };
  return g;
}
export function basket({ r = 0.09, h = 0.09, handle = 0.1 } = {}) {
  const g = new THREE.Group(); const top = h + handle;
  add(g, new THREE.CylinderGeometry(r, r * 0.8, h, 16, 1, true), '#e8c07d', 0, h / 2, 0).material.side = THREE.DoubleSide;
  add(g, new THREE.CircleGeometry(r * 0.8, 16).rotateX(-Math.PI / 2), '#e8c07d', 0, 0.002, 0);
  add(g, new THREE.TorusGeometry(r, r * 0.07, 6, 24, Math.PI).rotateY(Math.PI / 2), '#c99a58', 0, h, 0).scale.y = handle / r;
  for (const [x, z] of [[-0.3, 0.2], [0.35, -0.1], [0, -0.4]]) add(g, new THREE.SphereGeometry(r * 0.3, 10, 8), '#ff8f7a', x * r, h * 0.85, z * r);
  // hook grip on the top of the handle: the fingers hang over it, the palm facing the body side
  g.userData = { r, h: top, anchors: [{ id: 'handle', type: 'hook', side: 'Right', position: [0, top, 0], normal: [1, 0, 0], fingers: [0, -1, 0.15], width: r * 0.14 }], samples: [...boxSamples(2 * r, h, 2 * r), [0, top, 0]] };
  return g;
}
export function table({ w = 0.5, d = 0.3, top = 0.6 } = {}) {
  const g = new THREE.Group(); const th = 0.025;
  add(g, new THREE.BoxGeometry(w, th, d), '#d9b98c', 0, top - th / 2, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, new THREE.BoxGeometry(0.035, top - th, 0.035), '#c9a472', x * (w / 2 - 0.035), (top - th) / 2, z * (d / 2 - 0.035));
  return g;
}
/** origin on the ground under the handle; the body and wheels lie ahead (+z). Wheels turn with userData.roll(distance). */
export function pram({ handleY = 0.7, half = 0.12, reach = 0.5 } = {}) {
  const g = new THREE.Group(); const wr = handleY * 0.13; const wheels = [];
  const bar = add(g, new THREE.CylinderGeometry(0.014, 0.014, half * 2 + 0.08, 10).rotateZ(Math.PI / 2), '#8ecae6', 0, handleY, 0);
  const bedY = handleY * 0.68; const z = reach * 0.62;
  add(g, new THREE.BoxGeometry(half * 2.1, handleY * 0.24, reach * 0.66), '#cdeac0', 0, bedY, z);
  add(g, new THREE.SphereGeometry(half * 1.05, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#ffc8dd', 0, bedY + handleY * 0.1, z + reach * 0.16);
  for (const m of [-1, 1]) {
    const from = new THREE.Vector3(m * half, handleY, 0), to = new THREE.Vector3(m * half, bedY + handleY * 0.08, z - reach * 0.33); const len = from.distanceTo(to);
    add(g, new THREE.CylinderGeometry(0.01, 0.01, len, 8), '#8ecae6').position.copy(from).lerp(to, 0.5); g.children.at(-1).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    for (const wz of [reach * 0.38, reach * 0.92]) { const w = new THREE.Group(); w.position.set(m * half * 1.1, wr, wz); add(w, new THREE.TorusGeometry(wr * 0.82, wr * 0.18, 8, 20).rotateY(Math.PI / 2), '#8a8f99'); add(w, new THREE.BoxGeometry(0.01, wr * 1.6, 0.012), '#f6f2ea'); g.add(w); wheels.push(w); }
  }
  // an axle under each pair of wheels and a strut from it up into the bed
  const low = bedY - handleY * 0.12;
  for (const wz of [reach * 0.38, reach * 0.92]) {
    add(g, new THREE.CylinderGeometry(0.008, 0.008, half * 2.2, 8).rotateZ(Math.PI / 2), '#8a8f99', 0, wr, wz);
    for (const m of [-1, 1]) add(g, new THREE.CylinderGeometry(0.009, 0.009, low - wr + 0.02, 8), '#8ecae6', m * half * 0.9, (low + wr) / 2, wz);
  }
  g.userData = { bar, wr, rearZ: reach * 0.38 - wr, roll(dist) { for (const w of wheels) w.rotation.x = dist / wr; }, anchors: ['Left', 'Right'].map((side) => ({ id: side.toLowerCase(), type: 'power', side, position: [(side === 'Left' ? 1 : -1) * half, handleY + 0.014, 0], normal: [0, -1, 0], fingers: [0, 0, 1], width: 0.028 })) };
  return g;
}
/** origin on the ground under the pulling grip; the wagon trails behind (-z) */
export function wagon({ gripY = 0.36, back = 0.42, w = 0.22 } = {}) {
  const g = new THREE.Group(); const wr = gripY * 0.16; const wheels = [];
  add(g, new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8).rotateX(Math.PI / 2), '#ff9d8a', 0, gripY, 0);
  const to = new THREE.Vector3(0, wr * 2.2, -back + w * 0.55), from = new THREE.Vector3(0, gripY, 0);
  const bar = add(g, new THREE.CylinderGeometry(0.008, 0.008, from.distanceTo(to), 8), '#8a8f99'); bar.position.copy(from).lerp(to, 0.5); bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  add(g, new THREE.BoxGeometry(w, w * 0.4, w * 1.2), '#9ad1d4', 0, wr * 2 + w * 0.2, -back - w * 0.05);
  for (const m of [-1, 1]) for (const wz of [-back + w * 0.35, -back - w * 0.45]) { const wh = new THREE.Group(); wh.position.set(m * w * 0.58, wr, wz); add(wh, new THREE.CylinderGeometry(wr, wr, 0.025, 14).rotateZ(Math.PI / 2), '#8a8f99'); add(wh, new THREE.BoxGeometry(0.028, wr * 1.6, 0.01), '#f6f2ea'); g.add(wh); wheels.push(wh); }
  for (const wz of [-back + w * 0.35, -back - w * 0.45]) add(g, new THREE.CylinderGeometry(0.007, 0.007, w * 1.16, 8).rotateZ(Math.PI / 2), '#8a8f99', 0, wr, wz);
  for (const wz of [-back + w * 0.35, -back - w * 0.45]) add(g, new THREE.BoxGeometry(w * 0.3, wr, 0.02), '#8a8f99', 0, wr * 1.5, wz);
  g.userData = { wr, frontZ: -back + w * 0.55, roll(dist) { for (const x of wheels) x.rotation.x = dist / wr; }, anchors: [{ id: 'grip', type: 'power', side: 'Right', position: [0, gripY + 0.012, 0], normal: [0, -1, 0], fingers: [-0.0, -0.45, -0.9], width: 0.024 }] };
  return g;
}
