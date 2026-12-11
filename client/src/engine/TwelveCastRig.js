// Episode 51 CAST rig: one SkinnedMesh per person (rigid skinning, vertex colours), analytic two-bone IK for arms and legs, face parts that blink, look and smile.
// Everything is posed by a plain pose object (see makePose) so a person is a pure function of song time. No per-frame allocation.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, sqrt, acos, min, max, abs, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ geometry pieces merged into one skinned mesh
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);
let _heart = null;
export function heartGeometry() { // unit-width heart facing +z, indexed
  if (_heart) return _heart;
  const s = new THREE.Shape(); s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.15, -0.32, -0.5, -0.1, -0.5, 0.14); s.bezierCurveTo(-0.5, 0.38, -0.2, 0.46, 0, 0.26);
  s.bezierCurveTo(0.2, 0.46, 0.5, 0.38, 0.5, 0.14); s.bezierCurveTo(0.5, -0.1, 0.15, -0.32, 0, -0.5);
  let g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -0.08); g.deleteAttribute('uv'); g.computeVertexNormals(); g = mergeVertices(g, 1e-3); g.scale(1 / 1.12, 1 / 1.12, 1 / 1.12);
  _heart = g; return g;
}

export class Skin {
  constructor() { this.pieces = []; this.bones = []; this.by = {}; }
  bone(name, parent, abs) {
    const b = new THREE.Bone(); b.name = name; b.userData.abs = V(...abs); b.userData.idx = this.bones.length;
    if (parent) { this.by[parent].add(b); b.position.copy(b.userData.abs).sub(this.by[parent].userData.abs); }
    this.by[name] = b; this.bones.push(b); return b;
  }
  put(geo, bone, color, pos, scl, rot) {
    _e.set(rot?.[0] || 0, rot?.[1] || 0, rot?.[2] || 0); _q.setFromEuler(_e); _p.set(...(pos || [0, 0, 0])); _s.set(...(scl || [1, 1, 1]));
    _m.compose(_p, _q, _s); geo.applyMatrix4(_m); if (geo.attributes.uv) geo.deleteAttribute('uv');
    const n = geo.attributes.position.count; const col = new Float32Array(n * 3); _c.set(color); for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); const bi = this.by[bone].userData.idx; for (let i = 0; i < n; i++) { si[i * 4] = bi; sw[i * 4] = 1; }
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    if (!geo.index) { /* non indexed pieces are not used */ }
    this.pieces.push(geo); return this;
  }
  sph(bone, color, r, pos, scl, rot) { const d = r > 0.14 ? [30, 20] : r > 0.07 ? [20, 14] : r > 0.025 ? [14, 10] : [9, 7]; return this.put(new THREE.SphereGeometry(r, d[0], d[1]), bone, color, pos, scl, rot); }
  cyl(bone, color, rt, rb, h, pos, rot, seg = 18, scl) { return this.put(new THREE.CylinderGeometry(rt, rb, h, seg, 1), bone, color, pos, scl, rot); }
  cylArc(bone, color, rt, rb, h, pos, th0, thLen, rot, seg = 10) { return this.put(new THREE.CylinderGeometry(rt, rb, h, seg, 1, true, th0, thLen), bone, color, pos, null, rot); }
  cone(bone, color, r, h, pos, rot, seg = 18, scl) { return this.put(new THREE.ConeGeometry(r, h, seg, 1), bone, color, pos, scl, rot); }
  tor(bone, color, R, tube, pos, rot, arc = PI * 2, scl) { return this.put(new THREE.TorusGeometry(R, tube, 8, arc < 6 ? 18 : 28, arc), bone, color, pos, scl, rot); }
  box(bone, color, size, pos, rot) { return this.put(new THREE.BoxGeometry(...size), bone, color, pos, null, rot); }
  heart(bone, color, size, pos, rot) { return this.put(heartGeometry().clone(), bone, color, pos, [size, size, size], rot); }
  /** capsule or tapered tube between two points (model space) */
  link(bone, color, r, a, b, r2 = null) {
    const A = V(...a), B = V(...b); const d = B.clone().sub(A); const len = d.length(); const q2 = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()); const mid = A.clone().add(B).multiplyScalar(0.5);
    const g = r2 == null ? new THREE.CapsuleGeometry(r, max(1e-3, len), 5, 10) : new THREE.CylinderGeometry(r2, r, len, 12, 1);
    g.applyQuaternion(q2); return this.put(g, bone, color, [mid.x, mid.y, mid.z]);
  }
  build(material, root) {
    const geo = mergeGeometries(this.pieces, false); this.pieces.length = 0;
    const mesh = new THREE.SkinnedMesh(geo, material); mesh.add(root); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true; mesh.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(this.bones)); return mesh;
  }
}
export const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0 });
const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.28, metalness: 0 });
const eyePupilMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0 });
const mouthMats = {}; const mouthMatOf = (c) => (mouthMats[c] ||= new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0 }));
const mouthOpenMat = new THREE.MeshStandardMaterial({ color: '#6b1f26', roughness: 0.55, metalness: 0 });
const tongueMat = new THREE.MeshStandardMaterial({ color: '#e5707a', roughness: 0.6, metalness: 0 });

// ------------------------------------------------------------------ the figure
/** P: proportions { H, hr, hipY, ankle, neckY, shY, sx, hx, U, W, L1, L2, headC, torso:{cy,rx,ry,rz} } */
export function proportions(H, o) {
  const hr = o.headR * H, hipY = o.hipY * H, ankle = 0.036 * H, headC = H - hr, neckY = headC - hr * 0.84, shY = neckY - (o.shDrop ?? 0.035) * H;
  const tcy = (hipY + neckY) / 2 + 0.005 * H, try_ = (neckY - hipY) / 2 * 1.04;
  const torso = { cy: tcy, rx: (o.torsoW ?? 0.15) * H, ry: try_, rz: (o.torsoD ?? 0.125) * H };
  const U = (o.U ?? 0.165) * H, W = (o.W ?? 0.15) * H; const L1 = (hipY - ankle) / 2, L2 = (hipY - ankle) / 2;
  return { H, hr, hipY, ankle, neckY, shY, headC, sx: torso.rx * 0.95 + 0.012 * H, hx: (o.hx ?? 0.085) * H, U, W, L1, L2, AL: U + W, torso, handR: (o.handR ?? 0.052) * H };
}
/** z of the torso ellipsoid surface at height y and lateral x (0 if outside) */
export const torsoZ = (P, x, y) => { const T = P.torso; const a = (x / T.rx) ** 2 + ((y - T.cy) / T.ry) ** 2; return a >= 1 ? 0 : T.rz * sqrt(1 - a); };

export function makePose() {
  return {
    x: 0, y: 0, z: 0, yaw: 0, hipDy: 0, lean: 0, roll: 0, pYaw: 0, tPitch: 0, tRoll: 0, tYaw: 0, hYaw: 0, hPitch: 0, hRoll: 0,
    foot: [{ x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }],
    legPole: [null, null], // optional world pole vectors [x,y,z]
    hand: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], armPole: [null, null],
    smile: 0.6, open: 0, blink: 0, gx: 0, gy: 0,
    stick: [null, null], // world unit directions of the drumsticks (tip direction), when the figure has sticks
  };
}

const _pq = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _bm = new THREE.Matrix4();
const j0 = new THREE.Vector3(), u = new THREE.Vector3(), pp = new THREE.Vector3(), sd = new THREE.Vector3(), uU = new THREE.Vector3(), uL = new THREE.Vector3(), tt = new THREE.Vector3(), xx = new THREE.Vector3(), yy = new THREE.Vector3(), zz = new THREE.Vector3(), kn = new THREE.Vector3();
/** two-bone IK. Upper bone at its parent's rest position, lower bone child at (0,-L1,0). Bones hang along -y at rest. target and pole in world space. Returns the reach error (m). */
export function solveLimb(up, lo, L1, L2, tx, ty, tz, px, py, pz) {
  _bm.multiplyMatrices(up.parent.matrixWorld, up.matrix); j0.setFromMatrixPosition(_bm); _pq.setFromRotationMatrix(up.parent.matrixWorld);
  u.set(tx - j0.x, ty - j0.y, tz - j0.z); let d = u.length(); const want = d; const dmax = L1 + L2 - 1e-4, dmin = abs(L1 - L2) + 1e-3; d = d < dmin ? dmin : d > dmax ? dmax : d;
  if (want > 1e-6) u.multiplyScalar(1 / want); else u.set(0, -1, 0);
  pp.set(px, py, pz); pp.addScaledVector(u, -pp.dot(u)); if (pp.lengthSq() < 1e-6) { pp.set(0, 0, 1); pp.addScaledVector(u, -pp.dot(u)); } pp.normalize();
  const ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d); const A = acos(ca < -1 ? -1 : ca > 1 ? 1 : ca); const sa = sin(A);
  uU.copy(u).multiplyScalar(ca).addScaledVector(pp, sa); // upper direction (bends toward the pole)
  kn.copy(j0).addScaledVector(uU, L1); tt.copy(u).multiplyScalar(d).add(j0); uL.copy(tt).sub(kn).normalize();
  sd.crossVectors(u, pp).normalize(); // bend axis (same for both bones)
  yy.copy(uU).negate(); xx.copy(sd); zz.crossVectors(xx, yy); _bm.makeBasis(xx, yy, zz); _qa.setFromRotationMatrix(_bm); // upper world quaternion
  up.quaternion.copy(_pq).invert().multiply(_qa);
  yy.copy(uL).negate(); zz.crossVectors(xx, yy); _bm.makeBasis(xx, yy, zz); _qb.setFromRotationMatrix(_bm);
  lo.quaternion.copy(_qa).invert().multiply(_qb);
  up.updateMatrix(); up.matrixWorld.multiplyMatrices(up.parent.matrixWorld, up.matrix); lo.updateMatrix(); lo.matrixWorld.multiplyMatrices(up.matrixWorld, lo.matrix);
  for (const c of lo.children) { c.updateMatrix(); c.matrixWorld.multiplyMatrices(lo.matrixWorld, c.matrix); }
  return want - d;
}
const _wq = new THREE.Quaternion(), _pwq = new THREE.Quaternion();
/** make a bone's local -y axis point along the world direction (x y z); up hint fixes twist */
export function aimBone(bone, dx, dy, dz, hx = 0, hy = 1, hz = 0) {
  yy.set(-dx, -dy, -dz).normalize(); xx.set(hx, hy, hz); xx.addScaledVector(yy, -xx.dot(yy)); if (xx.lengthSq() < 1e-6) xx.set(1, 0, 0); xx.normalize(); zz.crossVectors(xx, yy);
  _bm.makeBasis(xx, yy, zz); _wq.setFromRotationMatrix(_bm); _pwq.setFromRotationMatrix(bone.parent.matrixWorld);
  bone.quaternion.copy(_pwq).invert().multiply(_wq); bone.updateMatrix(); bone.matrixWorld.multiplyMatrices(bone.parent.matrixWorld, bone.matrix);
}

export class Figure {
  /** build: (S: Skin, P: proportions) => adds pieces; opts { sticks, heads... } */
  constructor(spec, build) {
    this.spec = spec; const P = this.P = proportions(spec.H, spec.prop); const S = new Skin(); this.S = S;
    const root = S.bone('root', null, [0, 0, 0]); S.bone('hip', 'root', [0, P.hipY, 0]); S.bone('spine', 'hip', [0, P.hipY, 0]); S.bone('head', 'spine', [0, P.neckY, 0]);
    for (const [n, s] of [['L', 1], ['R', -1]]) {
      S.bone('sh' + n, 'spine', [s * P.sx, P.shY, 0]); S.bone('el' + n, 'sh' + n, [s * P.sx, P.shY - P.U, 0]);
      S.bone('th' + n, 'hip', [s * P.hx, P.hipY, 0]); S.bone('kn' + n, 'th' + n, [s * P.hx, P.hipY - P.L1, 0]); S.bone('ft' + n, 'kn' + n, [s * P.hx, P.ankle, 0]);
      if (spec.sticks) S.bone('stk' + n, 'el' + n, [s * P.sx, P.shY - P.U - P.W, 0]);
    }
    build(S, P); const mesh = S.build(bodyMat, root); this.mesh = mesh; this.group = new THREE.Group(); this.group.add(mesh); this.root = root; this.b = S.by;
    this.face = this._face(spec.face || {}); this.hand = [V(), V()]; this.reach = [0, 0];
    this.group.userData.fig = this;
  }
  _face(f) {
    const P = this.P, hr = P.hr, head = this.b.head; const es = (f.es ?? 0.37) * hr, ey = (f.ey ?? 0.03) * hr, er = (f.er ?? 0.215) * hr; const sk = f.skull || [1.03, 0.99, 1.0];
    const surf = (x, y) => hr * sqrt(max(0.05, 1 - (x / (hr * sk[0])) ** 2 - (y / (hr * sk[1])) ** 2)) * sk[2];
    const ez = surf(es, ey) - er * 0.38; const hc = P.headC - P.neckY;
    const eyeG = new THREE.Group(); eyeG.position.set(0, hc + ey, 0); head.add(eyeG);
    const wS = new Skin(); // whites (one mesh) and pupils (one mesh, vertex colours)
    const wb = new THREE.Group();
    const wgeo = []; const pgeo = [];
    for (const s of [-1, 1]) {
      const w = new THREE.SphereGeometry(er, 18, 12); w.scale(1, 1.14, 0.55); w.translate(s * es, 0, ez); w.deleteAttribute('uv'); wgeo.push(w);
      const mk = (r, sc, dz, col, dx = 0, dy = 0) => { const g = new THREE.SphereGeometry(r, 14, 10); g.scale(sc[0], sc[1], sc[2]); g.translate(s * es + dx, dy, ez + dz); g.deleteAttribute('uv'); const n = g.attributes.position.count; const c = new Float32Array(n * 3); _c.set(col); for (let i = 0; i < n; i++) { c[i * 3] = _c.r; c[i * 3 + 1] = _c.g; c[i * 3 + 2] = _c.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); pgeo.push(g); };
      mk(er * 0.74, [1, 1.12, 0.35], er * 0.42, f.iris || '#3a2414'); mk(er * 0.42, [1, 1.12, 0.35], er * 0.5, '#08080c');
      mk(er * 0.2, [1, 1, 0.35], er * 0.62, '#ffffff', er * 0.2, er * 0.24); mk(er * 0.09, [1, 1, 0.35], er * 0.64, '#ffffff', -er * 0.2, -er * 0.22);
    }
    const whites = new THREE.Mesh(mergeGeometries(wgeo), eyeWhiteMat); const pupG = new THREE.Group(); const pupils = new THREE.Mesh(mergeGeometries(pgeo), eyePupilMat);
    whites.castShadow = false; pupils.castShadow = false; whites.receiveShadow = false; pupils.receiveShadow = false; // face layers must not receive shadow (learning)
    eyeG.add(whites, pupG); pupG.add(pupils);
    const mY = hc + (f.my ?? -0.4) * hr, mw = (f.mw ?? 0.2) * hr; const mz = surf(0, mY - hc) - 0.01 * hr;
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(mw, 0.034 * hr, 8, 18, PI * 0.8), mouthMatOf(f.mouthCol || '#7a2a2c')); mouth.rotation.z = PI * 1.1; mouth.position.set(0, mY + mw * 0.55, mz); mouth.castShadow = false; mouth.receiveShadow = false; head.add(mouth);
    const og = new THREE.SphereGeometry(mw * 0.98, 16, 10, 0, PI * 2, PI / 2, PI / 2); og.deleteAttribute('uv'); const mouthOpen = new THREE.Mesh(og, mouthOpenMat); mouthOpen.position.set(0, mY + mw * 0.52, mz - 0.02 * hr); mouthOpen.scale.set(1, 0.01, 0.55); mouthOpen.visible = false; mouthOpen.castShadow = false; mouthOpen.receiveShadow = false; head.add(mouthOpen);
    const tg = new THREE.SphereGeometry(mw * 0.5, 10, 8); tg.deleteAttribute('uv'); const tongue = new THREE.Mesh(tg, tongueMat); tongue.scale.set(1, 0.5, 0.5); tongue.position.set(0, -mw * 0.35, mw * 0.12); mouthOpen.add(tongue); tongue.castShadow = false; tongue.receiveShadow = false;
    return { eyeG, pupG, mouth, mouthOpen, es, er, mw, mBase: mY + mw * 0.55 };
  }
  /** apply a pose object. Pure function of the pose: nothing is remembered between frames (except cached bone objects). */
  pose(p) { this.body(p); this.limbs(p); }
  toWorld(x, ym, z, out) { return out.set(x, ym - this.P.hipY, z).applyMatrix4(this.b.spine.matrixWorld); }
  toTorso(w, out) { out.copy(w); this.b.spine.worldToLocal(out); out.y += this.P.hipY; return out; }
  headToWorld(x, ym, z, out) { return out.set(x, ym - this.P.neckY, z).applyMatrix4(this.b.head.matrixWorld); }
  body(p) {
    const P = this.P, b = this.b;
    this.group.position.set(p.x, p.y, p.z); this.group.rotation.y = p.yaw; b.hip.position.y = P.hipY + p.hipDy; b.hip.rotation.set(p.lean, p.pYaw, p.roll);
    b.spine.rotation.set(p.tPitch, p.tYaw, p.tRoll); b.head.rotation.set(p.hPitch, p.hYaw, p.hRoll);
    this.group.updateMatrixWorld(true);
    // legs: world sole targets, ankle at +ankle
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? 'L' : 'R', f = p.foot[i], pole = p.legPole[i];
      const hipYaw = p.yaw + p.pYaw; const fx = sin(hipYaw), fz = cos(hipYaw); const out = i === 0 ? 1 : -1;
      solveLimb(b['th' + s], b['kn' + s], P.L1, P.L2, f.x, f.y + P.ankle, f.z, pole ? pole[0] : fx + cos(hipYaw) * out * 0.18, pole ? pole[1] : 0.1, pole ? pole[2] : fz - sin(hipYaw) * out * 0.18);
      // foot orientation: world yaw (+pitch) around the ankle
      _e.set(f.pitch || 0, f.yaw, 0, 'YXZ'); _qa.setFromEuler(_e); _pq.setFromRotationMatrix(b['kn' + s].matrixWorld); b['ft' + s].quaternion.copy(_pq).invert().multiply(_qa); b['ft' + s].updateMatrix(); b['ft' + s].matrixWorld.multiplyMatrices(b['kn' + s].matrixWorld, b['ft' + s].matrix);
    }
  }
  limbs(p) {
    const P = this.P, b = this.b;
    // arms: world hand targets
    const sp = b.spine.matrixWorld; xx.setFromMatrixColumn(sp, 0).normalize(); zz.setFromMatrixColumn(sp, 2).normalize(); yy.setFromMatrixColumn(sp, 1).normalize();
    const ox = xx.x, oy = xx.y, oz = xx.z, bx = zz.x, by = zz.y, bz = zz.z, dx = yy.x, dy = yy.y, dz = yy.z;
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? 'L' : 'R', sgn = i === 0 ? 1 : -1, h = p.hand[i], pole = p.armPole[i];
      this.reach[i] = solveLimb(b['sh' + s], b['el' + s], P.U, P.W, h.x, h.y, h.z, pole ? pole[0] : sgn * ox * 0.75 - bx * 0.55 - dx * 0.3, pole ? pole[1] : sgn * oy * 0.75 - by * 0.55 - dy * 0.3, pole ? pole[2] : sgn * oz * 0.75 - bz * 0.55 - dz * 0.3);
      _p.set(0, -P.W, 0).applyMatrix4(b['el' + s].matrixWorld); this.hand[i].copy(_p);
      if (this.spec.sticks) { const sd2 = p.stick[i]; if (sd2) aimBone(b['stk' + s], sd2[0], sd2[1], sd2[2], 0, 1, 0); else { b['stk' + s].quaternion.identity(); b['stk' + s].updateMatrix(); b['stk' + s].matrixWorld.multiplyMatrices(b['el' + s].matrixWorld, b['stk' + s].matrix); } }
    }
    // face
    const F = this.face; F.eyeG.scale.y = 1 - 0.93 * p.blink; const gr = F.er * 0.34; F.pupG.position.set(p.gx * gr, p.gy * gr * 0.8, 0);
    const o = p.open; F.mouthOpen.visible = o > 0.04; F.mouthOpen.scale.y = max(0.01, o * 0.95); F.mouth.visible = o < 0.6; const sm = max(0.25, p.smile + o * 0.3); F.mouth.scale.set(0.9 + 0.22 * sm, 0.45 + 0.7 * sm, 1);
    F.mouthOpen.scale.x = 0.8 + 0.35 * sm;
  }
}
