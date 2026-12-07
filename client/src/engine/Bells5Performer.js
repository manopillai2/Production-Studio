// Version 3 copy (face shapes, grip). Generated once from Glow.js (Little by Little V4, delivered): the same character posing and hand rules, kept as its
// own copy so work on "Ring Your Little Bells" can never change a delivered video.
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { measureBox } from './three-common.js';
import { analyseRig } from './MoveMaker.js';
import { addFace } from './FaceRig.js';

const { PI, sin, cos, min, max, abs, atan2, hypot } = Math;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const Q = () => new THREE.Quaternion();
const UP = V(0, 1, 0);
export const clamp01 = (x) => min(1, max(0, x));
export const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));

/** Keyed values that never jump: every cue blends from wherever the earlier cues had got to, even if one of them was
 *  still on its way. Keys {t, d, …}; value(key) → the thing to blend; mix(a, b, w). Returns [value, strongest key]. */
export function chain(keys, t, value, mix) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  let j = i; while (j > 0 && t - keys[j].t < (keys[j].d ?? 0.6)) j--;
  let v = value(keys[j]); let top = keys[j];
  for (let m = j + 1; m <= i; m++) { const w = ease((t - keys[m].t) / max(1e-3, keys[m].d ?? 0.6)); v = mix(v, value(keys[m]), w); if (w > 0.5) top = keys[m]; }
  return [v, top];
}
/** The key in force at t and how far the change from the previous one has gone: [prev, next, w] (for on/off choices). */
export function keyAt(keys, t) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const k = keys[i]; const prev = keys[i - 1] || k;
  return [prev, k, ease((t - k.t) / max(1e-3, k.d ?? 0.6))];
}
export const mixN = (a, b, w) => a + (b - a) * w;
export const mixV = (a, b, w) => (a && b ? a.lerp(b, w) : b || a);
export const mixA = (a, b, w) => a + atan2(sin(b - a), cos(b - a)) * w;
/** Generated meshes keep separate surface directions for each patch of their texture map, so soft faces light as hard
 *  triangles. Average the direction of every vertex sharing a position (unless the surfaces really meet at an edge). */
const smoothed = new WeakMap();
function smoothNormals(geo, crease = 80) {
  if (smoothed.has(geo)) return smoothed.get(geo);
  const g = geo.clone(); const p = g.attributes.position; const idx = g.index; const n = idx ? idx.count : p.count; const at = (k) => (idx ? idx.getX(k) : k);
  g.computeBoundingBox(); const cell = g.boundingBox.getSize(new THREE.Vector3()).length() * 2e-5;
  const key = (i) => `${Math.round(p.getX(i) / cell)},${Math.round(p.getY(i) / cell)},${Math.round(p.getZ(i) / cell)}`;
  const faces = new Map(); const A = V(), B = V(), C = V(), e = V(), f = V();
  for (let k = 0; k < n; k += 3) { const t = [at(k), at(k + 1), at(k + 2)]; A.fromBufferAttribute(p, t[0]); B.fromBufferAttribute(p, t[1]); C.fromBufferAttribute(p, t[2]);
    const fn = e.subVectors(C, B).cross(f.subVectors(A, B)).clone(); const pts = [A, B, C];
    t.forEach((i, c) => { const u = pts[(c + 1) % 3].clone().sub(pts[c]), w = pts[(c + 2) % 3].clone().sub(pts[c]); const angle = u.angleTo(w) || 0; const kk = key(i); if (!faces.has(kk)) faces.set(kk, []); faces.get(kk).push([fn.clone().normalize(), angle]); }); }
  const old = g.attributes.normal; const out = new Float32Array(p.count * 3); const limit = Math.cos(crease * PI / 180); const own = V(), sum = V();
  for (let i = 0; i < p.count; i++) { own.fromBufferAttribute(old, i).normalize(); sum.set(0, 0, 0); for (const [fn, w] of faces.get(key(i)) || []) if (fn.dot(own) > limit) sum.addScaledVector(fn, w); if (sum.lengthSq() < 1e-12) sum.copy(own); sum.normalize(); out.set([sum.x, sum.y, sum.z], i * 3); }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3)); smoothed.set(geo, g); return g;
}

/** Generated rigs let the upper-arm bones pull on the chest and side of a jumper, so raising an arm stretched it like
 *  rubber. In the rest pose, take that influence away from vertices inward of the shoulder joint (and from the side of
 *  the body under the armpit) and give it to the chest and collar bone. */
export function relaxClothing(mesh, bones) {
  const g = mesh.geometry; if (!g.attributes.skinIndex || globalThis.__noRelax) return 0;
  g.setAttribute('skinIndex', g.attributes.skinIndex.clone()); g.setAttribute('skinWeight', g.attributes.skinWeight.clone());
  const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const sk = mesh.skeleton.bones; const idx = (b) => sk.indexOf(b);
  const chest = idx(bones.spine2 || bones.spine1 || bones.spine); if (chest < 0) return 0;
  const W = Array.from({ length: sw.count }, (_, i) => { const m = new Map(); for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > 0) { const b = si.getComponent(i, k); m.set(b, (m.get(b) || 0) + w); } } return m; });
  // positions in the rest pose, once
  const pos = Array.from({ length: sw.count }, (_, i) => mesh.getVertexPosition(i, V()).applyMatrix4(mesh.matrixWorld));
  const changed = new Set();
  for (const side of ['l', 'r']) {
    const arm = bones[`${side}Arm`], fore = bones[`${side}Fore`], clav = bones[`${side}Shoulder`]; if (!arm || !fore) continue;
    const a = idx(arm); const S = arm.getWorldPosition(V()), E = fore.getWorldPosition(V()); const axis = E.clone().sub(S); const len = axis.length(); axis.normalize(); const out = side === 'l' ? 1 : -1;
    const radial = (p) => { const t = max(0, min(len, p.clone().sub(S).dot(axis))); return p.distanceTo(S.clone().addScaledVector(axis, t)); };
    const radii = []; for (let i = 0; i < sw.count; i += 5) if ((W[i].get(a) || 0) > 0.8) { const t = pos[i].clone().sub(S).dot(axis); if (t > len * 0.4 && t < len * 0.9) radii.push(radial(pos[i])); }
    radii.sort((x, y) => x - y); const R = radii[Math.floor(radii.length * 0.8)] || len * 0.35;
    for (let i = 0; i < sw.count; i++) {
      const w = W[i].get(a); if (!w) continue; const p = pos[i];
      const inward = (p.x - S.x) * out / len; const along = p.clone().sub(S).dot(axis) / len;
      if (along > 0.55 && radial(p) < R * 1.35) continue; // the sleeve itself stays with the arm
      const kInward = ease((inward + 0.18) / 0.62); // fades across the shoulder
      const kFlank = along < 0.6 ? 1 - ease((radial(p) - R * 1.05) / (R * 0.85)) : 1; // the side of the body under the armpit
      const keep = min(kInward, kFlank); if (keep >= 0.999) continue;
      const take = w * (1 - keep); W[i].set(a, w - take); W[i].set(chest, (W[i].get(chest) || 0) + take * 0.7); const c = clav ? idx(clav) : chest; W[i].set(c, (W[i].get(c) || 0) + take * 0.3); changed.add(i);
    }
  }
  for (const i of changed) { const top = [...W[i]].sort((x, y) => y[1] - x[1]).slice(0, 4); const sum = top.reduce((t, x) => t + x[1], 0) || 1; for (let k = 0; k < 4; k++) { si.setComponent(i, k, top[k]?.[0] ?? 0); sw.setComponent(i, k, top[k] ? top[k][1] / sum : 0); } }
  si.needsUpdate = sw.needsUpdate = true; return changed.size;
}
const FACE_HINTS = {};
/** Face shapes built from the character's own mesh (no new model): 0 brow lift, 1 jaw drop, 2 lip rounding, 3 cheek lift.
 *  They move the real skin (and the lip layers that share it), measured from the eyes and the lips found by FaceRig. */
function addFaceShapes(obj, head, eyes, lips) {
  const H = head.getWorldPosition(V()); const meshes = []; const v = V();
  const M = head.localToWorld(lips.pos.clone()); const hs = head.getWorldScale(V()); const w = lips.scale.x * hs.x; // lip centre and width (world)
  obj.traverse((m) => {
    if (!m.isSkinnedMesh || m.material.transparent) return; const g = m.geometry; const p = g.attributes.position; if (p.count < 2000) return;
    const D = [0, 1, 2, 3].map(() => new Float32Array(p.count * 3)); const lin = new THREE.Matrix3().setFromMatrix4(m.matrixWorld).invert(); let hit = 0;
    const put = (k, i, x, y, z) => { const d = V(x, y, z).applyMatrix3(lin); D[k].set([d.x, d.y, d.z], i * 3); hit++; };
    for (let i = 0; i < p.count; i++) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); if (v.z < H.z + 0.01) continue;
      let b = 0, r0 = 0; for (const [ex, ey, r] of eyes) { const dx = (v.x - H.x - ex) / (r * 1.7), dy = (v.y - H.y - ey - r * 1.85) / (r * 0.95); const q = max(0, 1 - dx * dx - dy * dy); if (q > b) { b = q; r0 = r; } }
      if (b > 0) put(0, i, 0, r0 * 0.42 * ease(b), 0);
      const x = (v.x - M.x) / w, y = (v.y - M.y) / w, z = (v.z - M.z) / w; if (z < -1.2) continue;
      // jaw: nothing above the lip line, full just under the lower lip, fading out past the chin and toward the jaw sides
      const jaw = ease((0.04 - y) / 0.3) * (1 - ease((-y - 0.75) / 0.9)) * (1 - ease((abs(x) - 0.35) / 0.85));
      if (jaw > 0) put(1, i, 0, -0.2 * w * jaw, -0.05 * w * jaw);
      // rounding: the corners come in and the lips come a little forward
      const q = max(0, 1 - (x / 0.95) ** 2 - (y / 0.5) ** 2);
      if (q > 0) put(2, i, -0.2 * w * x * ease(q), 0, 0.09 * w * ease(q));
      // cheeks: lift and fill beside and above the corners
      const side = Math.sign(x); const c = max(0, 1 - ((abs(x) - 0.95) / 0.75) ** 2 - ((y - 0.45) / 0.6) ** 2);
      if (c > 0) put(3, i, side * 0.035 * w * ease(c), 0.11 * w * ease(c), 0.04 * w * ease(c));
    }
    if (!hit) return; g.morphTargetsRelative = true; g.morphAttributes.position = D.map((d) => new THREE.BufferAttribute(d, 3)); m.updateMorphTargets(); meshes.push(m);
  });
  return meshes;
}
const WRIST = 0.6; // 34 degrees of wrist bend
const ROLL = 1.3; // the most a forearm turns from the model's own pose: 75 degrees

export class Performer {
  constructor(name, gltf, height, seed) {
    this.name = name; this.H = height; this.holder = new THREE.Group();
    const obj = skeletonClone(gltf.scene); this.obj = obj;
    obj.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; if (m.geometry.attributes.normal) m.geometry = smoothNormals(m.geometry); } }); // self-shadows left blocky patches on soft faces
    const rig = analyseRig(skeletonClone(gltf.scene));
    const fit = new THREE.Group(); const box = measureBox(obj); const size = box.getSize(V()), c = box.getCenter(V());
    obj.position.set(obj.position.x - c.x, obj.position.y - box.min.y, obj.position.z - c.z); fit.add(obj); fit.scale.setScalar(height / size.y); this.holder.add(fit);
    this.b = Object.fromEntries(Object.entries(rig.map).map(([k, b]) => [k, obj.getObjectByName(b.name)]).filter(([, b]) => b));
    this.rest = []; obj.traverse((o) => { if (o.isBone) this.rest.push([o, o.quaternion.clone(), o.position.clone()]); });
    this.holder.updateMatrixWorld(true);
    this.relaxed = 0; obj.traverse((m) => { if (m.isSkinnedMesh) { m.geometry = m.geometry.clone(); this.relaxed += relaxClothing(m, this.b); } });
    this.holder.updateMatrixWorld(true);
    this.face = this.b.head ? addFace(obj, this.b.head, `bells:${name}`, seed, { style: 'lips', hint: FACE_HINTS[name] }) : null;
    this.brows = this.face?.debug?.eyes ? addFaceShapes(obj, this.b.head, this.face.debug.eyes, this.face.lipsPlane) : [];
    // rest measurements, in the character's own frame (feet at the origin, facing +z, left = +x)
    const wp = (b) => b.getWorldPosition(V());
    this.m = {};
    for (const s of ['l', 'r']) {
      const side = s === 'l' ? 1 : -1; const B = this.b; const sh = wp(B[`${s}Arm`]), el = wp(B[`${s}Fore`]), wr = wp(B[`${s}Hand`]);
      const fingers = []; B[`${s}Hand`].traverse((o) => { if (o.isBone && o !== B[`${s}Hand`]) fingers.push(o); });
      const roots = B[`${s}Hand`].children.filter((o) => o.isBone);
      const dir = roots.length ? roots.reduce((t, o) => t.add(wp(o)), V()).multiplyScalar(1 / roots.length).sub(wr) : wr.clone().sub(el).setLength(height * 0.055);
      const palm = roots.length ? dir.clone().multiplyScalar(0.8) : dir.clone();
      // The hand's own frame at rest. Which way a palm faces is fixed by anatomy: with the fingers along f and the thumb
      // toward t, a LEFT palm faces f × t and a RIGHT palm t × f. (Assuming "palms face forward" turned three of the
      // four characters' hands over and curled their fingers backwards.) Fingerless rigs: palms down and back.
      const idx = roots.find((o) => /index/i.test(o.name)), pky = roots.find((o) => /pinky|little/i.test(o.name)), thb = roots.find((o) => /thumb/i.test(o.name));
      let nrm = V(-side * 0.35, -0.85, -0.4).normalize();
      if (idx && pky && thb) { const tip = thb.children.find((o) => o.isBone) || thb; const t = wp(tip).sub(wp(idx).add(wp(pky)).multiplyScalar(0.5)); const f = dir.clone().normalize(); nrm = side > 0 ? f.cross(t) : t.cross(f); nrm.normalize(); }
      const inv = B[`${s}Hand`].getWorldQuaternion(Q()).invert();
      const frame = { f: dir.clone().normalize().applyQuaternion(inv), n: nrm.clone().applyQuaternion(inv) };
      this.m[s] = { shoulder: sh, frame, handRest: B[`${s}Hand`].quaternion.clone(), upper: sh.distanceTo(el), lower: el.distanceTo(wr), palm: palm.length(), fingers: fingers.map((f) => {
        // a finger joint bends toward the front of the body (the palms face forward in the A-pose)
        const d = (f.children.find((x) => x.isBone) ? wp(f.children.find((x) => x.isBone)).sub(wp(f)) : wp(f).sub(wp(f.parent))).normalize();
        const axis = d.clone().cross(nrm).normalize(); const local = axis.applyQuaternion(f.getWorldQuaternion(Q()).invert());
        return [f, local, /thumb/i.test(f.name) ? 0.45 : 1];
      }) };
      this.m[s].arm = this.m[s].upper + this.m[s].lower + this.m[s].palm;
      const hip = wp(B[`${s}Thigh`]), knee = wp(B[`${s}Shin`]), foot = wp(B[`${s}Foot`]);
      Object.assign(this.m[s], { hip, foot, thigh: hip.distanceTo(knee), shin: knee.distanceTo(foot), footQ: B[`${s}Foot`].getWorldQuaternion(Q()) });
    }
    this.m.hipY = (this.m.l.hip.y + this.m.r.hip.y) / 2; this.m.shoulderY = (this.m.l.shoulder.y + this.m.r.shoulder.y) / 2; this.m.half = abs(this.m.l.shoulder.x - this.m.r.shoulder.x) / 2;
    this.m.head = this.b.head ? wp(this.b.head) : V(0, height * 0.75, 0);
    // how big the head really is (for keeping hands out of faces and heads out of branches)
    this.m.headR = height * ({ girl: 0.165, leo: 0.17, boy: 0.17 }[name] ?? 0.095);
    this.reachError = 0;
  }
  reset() { for (const [b, q, p] of this.rest) { b.quaternion.copy(q); b.position.copy(p); } }
  place(p, ry) { this.holder.position.copy(p); this.holder.rotation.set(0, ry, 0); this.holder.updateMatrixWorld(true); this.q = this.holder.quaternion.clone(); }
  /** A point given in the character's own frame → world. */
  toWorld(v) { return v.clone().applyMatrix4(this.holder.matrixWorld); }
  /** Rotate a bone by a rotation expressed in the character's frame (x pitch forward, y turn left, z tilt). */
  turn(bone, x, y, z) {
    if (!bone || (!x && !y && !z)) return;
    const d = Q().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')); const wd = this.q.clone().multiply(d).multiply(this.q.clone().invert());
    this.worldTurn(bone, wd);
  }
  worldTurn(bone, wd) { const pq = bone.parent.getWorldQuaternion(Q()); bone.quaternion.premultiply(pq.clone().invert().multiply(wd).multiply(pq)); bone.updateMatrixWorld(true); }
  aim(bone, child, target) {
    const p = bone.getWorldPosition(V()); const from = child.getWorldPosition(V()).sub(p).normalize(); const to = target.clone().sub(p).normalize();
    this.worldTurn(bone, Q().setFromUnitVectors(from, to));
  }
  /** Two-bone solve: put the end bone on `target`, the middle joint bending toward `pole` (a world direction). */
  solve(a, b, c, target, pole) {
    const A = a.getWorldPosition(V()); const la = A.distanceTo(b.getWorldPosition(V())); const lb = b.getWorldPosition(V()).distanceTo(c.getWorldPosition(V()));
    const to = target.clone().sub(A); const d = min((la + lb) * 0.9985, max(abs(la - lb) + 1e-3, to.length())); to.normalize();
    const cosA = max(-1, min(1, (la * la + d * d - lb * lb) / (2 * la * d)));
    const bend = pole.clone().addScaledVector(to, -pole.dot(to)); if (bend.lengthSq() < 1e-6) bend.set(0, 0, 1); bend.normalize();
    const K = A.clone().addScaledVector(to, la * cosA).addScaledVector(bend, la * Math.sqrt(1 - cosA * cosA));
    this.aim(a, b, K); this.aim(b, c, A.clone().addScaledVector(to, d));
  }
  legs(feet, kneePole) {
    for (const s of ['l', 'r']) {
      const B = this.b; const f = feet[s]; const side = s === 'l' ? 1 : -1;
      const pole = (kneePole?.[s] || V(side * 0.12, 0, 1)).clone().applyQuaternion(this.q);
      this.solve(B[`${s}Thigh`], B[`${s}Shin`], B[`${s}Foot`], f.p, pole);
      // the foot keeps its resting angle (flat on the floor), pitched when asked
      const want = this.q.clone().multiply(Q().setFromEuler(new THREE.Euler(f.pitch || 0, 0, 0))).multiply(this.m[s].footQ);
      const foot = B[`${s}Foot`]; foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(want)); foot.updateMatrixWorld(true);
    }
  }
  palmOf(s) {
    const hand = this.b[`${s}Hand`]; const w = hand.getWorldPosition(V()); const roots = hand.children.filter((o) => o.isBone);
    if (roots.length) { const k = roots.reduce((t, o) => t.add(o.getWorldPosition(V())), V()).multiplyScalar(1 / roots.length); return w.lerp(k, 0.8); }
    return w.add(w.clone().sub(this.b[`${s}Fore`].getWorldPosition(V())).setLength(this.m[s].palm));
  }
  /** The hand keeps the model's own relaxed pose, carried along by the arm (what Projects 6-24 did). A gesture that needs
   *  a palm to face `palm` may turn the forearm from there, never more than `roll`; a wish that is nearly the opposite way
   *  fades to no turn. `aim` bends the wrist a little toward a direction. */
  orient(s, palm, aim = null, roll = 0.35, bend = WRIST) {
    const hand = this.b[`${s}Hand`], fore = this.b[`${s}Fore`]; const F = this.m[s].frame;
    const f = hand.getWorldPosition(V()).sub(fore.getWorldPosition(V())).normalize();
    const flat = (v) => v.addScaledVector(f, -v.dot(f));
    const now = flat(F.n.clone().applyQuaternion(hand.getWorldQuaternion(Q()))).normalize(); const want = flat(palm.clone()); const len = want.length(); let a = 0;
    if (len > 1e-4) a = atan2(now.clone().cross(want.divideScalar(len)).dot(f), now.dot(want));
    a = max(-roll, min(roll, a)) * ease((len - 0.2) / 0.45) * (1 - ease((abs(a) - 2.5) / 0.55));
    this.worldTurn(fore, Q().setFromAxisAngle(f, a));
    if (aim) { const from = F.f.clone().applyQuaternion(hand.getWorldQuaternion(Q())); const to = aim.clone().normalize(); const w = from.angleTo(to); if (w > 1e-3) this.worldTurn(hand, Q().slerp(Q().setFromUnitVectors(from, to), min(1, bend / w))); }
  }
  /** A real wrist bends but cannot roll: any roll left between hand and forearm (against the model's own bind pose, which
   *  every earlier production kept) goes to the forearm, and the bend stays within WRIST. */
  wrist(s, bend = WRIST) {
    const hand = this.b[`${s}Hand`], fore = this.b[`${s}Fore`]; const bind = this.m[s].handRest; const along = hand.position.clone().normalize();
    const axis = along.clone().applyQuaternion(bind.clone().invert()); // the forearm's line, seen from the hand
    const rel = bind.clone().invert().multiply(hand.quaternion); const d = axis.dot(V(rel.x, rel.y, rel.z)); const twist = Q().set(axis.x * d, axis.y * d, axis.z * d, rel.w).normalize(); if (twist.w < 0) twist.set(-twist.x, -twist.y, -twist.z, -twist.w);
    const swing = rel.multiply(twist.clone().invert()); const angle = 2 * Math.acos(min(1, abs(swing.w))); if (angle > bend) swing.slerp(Q(), 1 - bend / angle);
    fore.quaternion.multiply(Q().setFromAxisAngle(along, 2 * atan2(d, rel.w))); fore.updateMatrixWorld(true);
    hand.quaternion.copy(bind).multiply(swing); hand.updateMatrixWorld(true);
  }
  /** Hand: the palm goes to `target`, facing `palm`; curl 0..1 closes the fingers. */
  arm(s, target, { palm = null, curl = 0.12, pole = null, aim = null, roll = 0.35, bend = WRIST } = {}) {
    // the collar bone lifts with a raised arm, so the armpit folds instead of stretching
    const clav = this.b[`${s}Shoulder`]; if (clav) { const sh = this.b[`${s}Arm`].getWorldPosition(V()); const lift = ease((target.y - sh.y) / this.m[s].arm * 0.9 + 0.45); if (lift > 0) this.turn(clav, 0, 0, (s === 'l' ? 1 : -1) * 0.46 * lift); }
    const B = this.b; const side = s === 'l' ? 1 : -1;
    const p = (pole || V(side * 0.55, -0.75, -0.4)).clone().applyQuaternion(this.q);
    const face = palm || V(-side, 0, 0.15).applyQuaternion(this.q);
    const start = [B[`${s}Arm`], B[`${s}Fore`], B[`${s}Hand`]].map((b) => b.quaternion.clone());
    let wrist = target.clone();
    for (let i = 0; i < 9; i++) {
      [B[`${s}Arm`], B[`${s}Fore`], B[`${s}Hand`]].forEach((b, k) => b.quaternion.copy(start[k])); B[`${s}Arm`].updateMatrixWorld(true);
      this.solve(B[`${s}Arm`], B[`${s}Fore`], B[`${s}Hand`], wrist, p); this.orient(s, face, aim, roll, bend); this.wrist(s, bend);
      wrist.lerp(target.clone().sub(this.palmOf(s).sub(B[`${s}Hand`].getWorldPosition(V()))), i < 3 ? 1 : 0.55);
    }
    // settle the palm exactly on its target: small turns of the forearm, then the upper arm (the hand keeps its angle)
    for (let i = 0; i < 12; i++) for (const bone of [B[`${s}Fore`], B[`${s}Arm`]]) {
      const at = bone.getWorldPosition(V()); const from = this.palmOf(s).sub(at).normalize(); const to = target.clone().sub(at).normalize();
      if (from.angleTo(to) > 1e-4) this.worldTurn(bone, Q().setFromUnitVectors(from, to));
    }
    for (const [f, axis, k] of this.m[s].fingers) f.quaternion.multiply(Q().setFromAxisAngle(axis, curl * k * 0.8));
    B[`${s}Hand`].updateMatrixWorld(true);
  }
  headPoint() { return this.b.head.getWorldPosition(V()).add(V(0, this.H * 0.07, 0)); }
  /** The head angles that would face a world point; things behind are not chased (no snapping round). */
  angles(target) {
    if (!target) return [0, 0];
    const h = this.headPoint(); const d = target.clone().sub(h).applyQuaternion(this.q.clone().invert());
    const raw = atan2(d.x, d.z); const keep = (1 - ease((abs(raw) - 1.4) / 1.5)) * ease((hypot(d.x, d.z) - 0.1) / 0.45); // a thing held close or behind does not whip the head round
    return [max(-1.0, min(1.0, raw)) * keep, max(-0.5, min(0.55, -atan2(d.y, max(0.35, hypot(d.x, d.z))))) * keep];
  }
  look(yaw, pitch, tilt = 0, nod = 0) {
    const head = this.b.head; if (!head) return;
    this.turn(this.b.neck, (pitch + nod) * 0.35, yaw * 0.35, tilt * 0.35);
    this.turn(head, (pitch + nod) * 0.65, yaw * 0.65, tilt * 0.65);
  }
}
