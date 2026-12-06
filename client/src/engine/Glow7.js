// "Little by Little, Watch It Glow!": one continuous performance on one set. Characters are posed from scratch every
// frame (feet planted by a two-bone solver, hands solved onto what they hold), so contact is real and every ornament
// stays where it was hung. Opt-in: only shots with setting.glow use this. Everything is a pure function of song time.
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF, measureBox } from './three-common.js';
import { analyseRig } from './MoveMaker.js';
import { addFace, mouthShape, mouthShapeV7 } from './FaceRig.js';
import { livingRoom, treeLights, snowyOutside, starTopper, remoteControl, environmentFor, ORNAMENT, halo, shade, TREE, TABLE, treeR, CORD } from './Glow7Set.js';
import { story } from './Glow7Story.js';
import DATA from './glow5-data.json';
import { Kitten, petStory } from './Glow7Pet.js';

const { PI, sin, cos, min, max, abs, atan2, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const UP = V(0, 1, 0);
export const clamp01 = (x) => min(1, max(0, x));
export const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));

/** Keyed values that never jump: every cue blends from wherever the earlier cues had got to, even if one of them was
 *  still on its way. Keys {t, d, …}; value(key) → the thing to blend; mix(a, b, w). Returns [value, strongest key]. */
function chain(keys, t, value, mix) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  let j = i; while (j > 0 && t - keys[j].t < (keys[j].d ?? 0.6)) j--;
  let v = value(keys[j]); let top = keys[j];
  for (let m = j + 1; m <= i; m++) { const w = ease((t - keys[m].t) / max(1e-3, keys[m].d ?? 0.6)); v = mix(v, value(keys[m]), w); if (w > 0.5) top = keys[m]; }
  return [v, top];
}
/** The key in force at t and how far the change from the previous one has gone: [prev, next, w] (for on/off choices). */
function keyAt(keys, t) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const k = keys[i]; const prev = keys[i - 1] || k;
  return [prev, k, ease((t - k.t) / max(1e-3, k.d ?? 0.6))];
}
const mixN = (a, b, w) => a + (b - a) * w;
const mixV = (a, b, w) => (a && b ? a.lerp(b, w) : b || a);
const mixA = (a, b, w) => a + atan2(sin(b - a), cos(b - a)) * w;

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

// Where the face finder went wrong on these models (it took the nose side for an eye, and the red collar for lips)
// jaw / lip rounding / cheek strength per character (Version 5 plan)
const FACE_AMT = { girl: [1.1, 0.6, 0.6], boy: [0.8, 0.9, 0.35], mommy: [0.95, 0.7, 0.5], daddy: [0.8, 0.5, 0.45], baby: [1.0, 1.0, 0.7] };
const FACE_HINTS = {
  daddy: { eyes: [[0.044, 0.133, 0.021], [-0.049, 0.133, 0.021]], mouth: [-0.003, 0.043, 0.048] },
  baby: { mouth: [-0.003, 0.017, 0.034] },
};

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

/** Facing during a walk: on longer walks the body turns part of the way toward where it is going, never when that is behind. */
function shownRy(M) {
  const heading = atan2(M.to[0] - M.from[0], M.to[1] - M.from[1]); const turnW = clamp01(min(M.k / 0.22, (1 - M.k) / 0.25)); const turnBy = atan2(sin(heading - M.ry), cos(heading - M.ry));
  return M.ry + turnBy * 0.5 * ease(turnW) * clamp01((M.D - 0.45) / 0.5) * (1 - ease((abs(turnBy) - 1.3) / 0.8));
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
    this.face = this.b.head ? addFace(obj, this.b.head, `glow:${name}`, seed, { style: 'lips', hint: FACE_HINTS[name] }) : null;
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
    this.m.headR = height * ({ baby: 0.19, girl: 0.165, boy: 0.17 }[name] ?? 0.095);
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

// ---------- the stage ----------
export class GlowStage {
  static async create(assetsByName, { pet = false } = {}) {
    const s = new GlowStage();
    s.group = new THREE.Group();
    s.room = livingRoom(); s.group.add(s.room.group);
        s.out = snowyOutside(); s.group.add(s.out.group);
    s.story = story(DATA);
    s.lights = treeLights(s.story.ornaments.map((o) => s.story.slotOf(o))); s.group.add(s.lights.group);
    s.actors = {};
    let seed = 3;
    for (const [name, spec] of Object.entries(s.story.cast)) {
      const asset = assetsByName[spec.asset]; if (!asset) throw new Error(`Missing character ${spec.asset}`);
      const rig = asset.clips.find((x) => x.category === 'rig') || { url: asset.model_url };
      const g = await loadGLTF(rig.url);
      const p = new Performer(name, g, spec.height, (seed += 11)); s.actors[name] = p; s.group.add(p.holder);
      p.blob = shade(spec.height * 0.62, spec.height * 0.5, 0.4); s.group.add(p.blob);
    }
    s.ornaments = s.story.ornaments.map((o) => { const m = ORNAMENT[o.kind](); m.scale.setScalar((o.scale || 1.12) * 0.92); s.group.add(m); return { ...o, m }; });
    s.ornaments.forEach((o, i) => { // where it lies in the basket, flat, on its side
      o.m.position.set(0, 0, 0); o.m.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(o.m).getCenter(V());
      o.lie = new THREE.Euler(-PI / 2, 0, i * 2.4, 'YXZ');
      const p = s.story.pickOf(s.story.ornaments[i]); o.rest = V(p.x, p.y + (i % 3) * 0.008, p.z).sub(c.applyEuler(o.lie));
    });
    s.remote = remoteControl(); s.group.add(s.remote);
    s.star = starTopper(); s.star.scale.setScalar(0.9); s.group.add(s.star);
    s.env = { rate: 60, env: DATA.env };
    if (pet) { // Version 2: the family kitten (the approved Christmas Kitten, reused)
      const asset = assetsByName['Christmas Kitten']; if (!asset) throw new Error('Missing character Christmas Kitten');
      const rig = asset.clips.find((x) => x.category === 'rig') || { url: asset.model_url };
      s.pet = new Kitten(await loadGLTF(rig.url)); s.petStory = petStory(); s.group.add(s.pet.holder, s.pet.blob);
    }
    // a few musical notes for the bells, and warm sparkles for the star
    const note = (c, ch) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.font = '900 104px "Segoe UI Symbol", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#fff'; x.strokeText(ch, 64, 66); x.fillStyle = c; x.fillText(ch, 64, 66); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); sp.visible = false; s.group.add(sp); return sp; };
    s.notes = [0, 1, 2, 3, 4, 5].map((i) => note(['#E8A800', '#7C93AB'][i % 2], i % 3 ? '♪' : '♫'));
    s.sparks = Array.from({ length: 26 }, () => { const h = halo('#FFE9A8', 0.07, 0); s.group.add(h); return h; });
    s.report = [];
    return s;
  }

  environment(pmrem) { this.envMap = environmentFor(pmrem); }

  line(t) { return DATA.lines.find((l) => t >= l.start - 0.02 && t < l.end); }

  /** How far (and which way) a body must move so that no part of it is inside the tree. Volumes: hips, chest, head,
   *  knees and feet as balls; the tree as its branch cone. */
  treePush(P, t, extra = []) {
    const tr = this.story.tree(t); const H = P.H; const R = (y) => treeR(y - tr.y) + 0.045;
    const child = H < 1.3; const parts = [[P.b.hips, child ? 0.125 : 0.095], [P.b.spine1, child ? 0.13 : 0.1], [P.b.spine2 || P.b.spine1, child ? 0.12 : 0.1], [P.b.lShin, 0.04], [P.b.rShin, 0.04], [P.b.lFoot, 0.035], [P.b.rFoot, 0.035]].filter(([b]) => b).map(([b, r]) => [b.getWorldPosition(V()), r * H]);
    parts.push([P.headPoint(), P.m.headR * 0.92], ...extra);
    let push = 0; for (const [p, r] of parts) { if (p.y < tr.y + 0.02 || p.y > tr.y + TREE.H) continue; const d = hypot(p.x - tr.x, p.z - tr.z); push = max(push, R(p.y) + r - d); }
    const o = P.holder.position; const dx = o.x - tr.x, dz = o.z - tr.z; const len = hypot(dx, dz) || 1;
    return push > 0 ? V((dx / len) * push, 0, (dz / len) * push) : null;
  }

  // ----- actor placement: walking between marks with planted feet -----
  mark(spec, t) {
    const speed = spec.height > 1.3 ? 0.7 : 0.5; // calm walking: a move takes at least as long as this needs
    const evalPath = (path, x) => {
      let s = null; for (const q of path) { if (q.t0 > x) break; s = q; }
      if (!s) return { p: [...spec.at], ry: spec.ry || 0, walking: false };
      const k = clamp01((x - s.t0) / (s.t1 - s.t0)); const e = ease(k);
      const p = [s.from[0] + (s.to[0] - s.from[0]) * e, s.from[1] + (s.to[1] - s.from[1]) * e];
      if (k >= 1) return { p: s.to, ry: s.toRy, walking: false };
      return { from: s.from, to: s.to, k, D: s.D, fromRy: s.fromRy, toRy: s.toRy, p, ry: mixA(s.fromRy, s.toRy, e), walking: s.D > 0.04 };
    };
    if (!spec.path) {
      spec.path = [];
      for (const m of spec.moves) { // each walk starts exactly where the character is at that moment
        const here = evalPath(spec.path, m.t0); const from = [...here.p]; const D = hypot(m.to[0] - from[0], m.to[1] - from[1]); if (here.walking) here.ry = shownRy(here);
        const turn = abs(atan2(sin((m.ry ?? here.ry) - here.ry), cos((m.ry ?? here.ry) - here.ry)));
        spec.path.push({ t0: m.t0, t1: max(m.t1, m.t0 + max(D / speed, turn / 2.2, 0.5)), from, to: m.to, D, fromRy: here.ry, toRy: m.ry ?? here.ry });
      }
    }
    return evalPath(spec.path, t);
  }

  /** Root position, facing and foot targets for a standing or walking character. */
  gait(P, spec, t) {
    const M = this.mark(spec, t); const side = (s) => (s === 'l' ? 1 : -1);
    const stance = P.m.half * 0.55;
    const footAt = (x, z, ry, s, lift = 0, pitch = 0) => ({ p: V(x + cos(ry) * side(s) * stance + sin(ry) * P.m[s].foot.z, P.m[s].foot.y + lift, z - sin(ry) * side(s) * stance + cos(ry) * P.m[s].foot.z), pitch });
    if (!M.walking) {
      const ry = M.ry ?? M.toRy; const [x, z] = M.p;
      return { root: V(x, 0, z), ry, feet: { l: footAt(x, z, ry, 'l'), r: footAt(x, z, ry, 'r') }, bob: 0, walking: 0 };
    }
    const turnW = clamp01(min(M.k / 0.22, (1 - M.k) / 0.25));
    const ry = shownRy(M);
    // Planted steps: the body is exactly where the walk says (so one walk can hand over to the next without a jump);
    // one foot stays on its spot while the other swings past it. s = steps walked.
    const N = max(1, Math.round(M.D / (P.H * 0.2))); const e = ease(M.k); const steps = e * N;
    const at = (j) => { const w = clamp01(j / N); return [M.from[0] + (M.to[0] - M.from[0]) * w, M.from[1] + (M.to[1] - M.from[1]) * w]; };
    const n = Math.floor(steps + 0.5); const u = steps + 0.5 - n; const swing = n % 2 ? 'r' : 'l'; const other = swing === 'l' ? 'r' : 'l';
    const env = clamp01(min(steps, N - steps) * 2); const g = ease(u);
    const a = at(n - 1), b = at(n + 1), planted = at(n), here = at(steps);
    const mix2 = (x, w) => [here[0] + (x[0] - here[0]) * w, here[1] + (x[1] - here[1]) * w];
    const sw = mix2([a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g], env); const pl = mix2(planted, env);
    const lift = sin(PI * u) * P.H * 0.05 * env * min(1, M.D / (P.H * 0.3)); const feet = {};
    feet[swing] = footAt(sw[0], sw[1], ry, swing, lift, sin(PI * u) * 0.22 * env); feet[other] = footAt(pl[0], pl[1], ry, other);
    return { root: V(here[0], 0, here[1]), ry, feet, bob: -abs(sin(PI * u)) * P.H * 0.006 * env - P.H * 0.018 * turnW, walking: turnW };
  }

  /** Where the remote is at t (Version 5): in Daddy's palm, offered at the hand-over point, then in the girl's palm. */
  remotePos(t) {
    const r = this.story.remote, A = this.actors, D = A.daddy, G = A.girl; const hD = D.toWorld(V(-r.dl[0] * D.H, r.dl[1] * D.H, r.dl[2] * D.H)); const F = V(...r.HF); const hG = G.toWorld(V(-r.gl[0] * G.H, r.gl[1] * G.H, r.gl[2] * G.H));
    return hD.lerp(F, ramp(t, r.offerT, r.handT - 0.1)).lerp(hG, ramp(t, r.handT + 0.5, r.handT + 1.3)).add(V(0, 0.02, 0));
  }

  /** World point for a hand / look target description. */
  point(spec, P, s, t, done) {
    if (!spec) return null;
    if (Array.isArray(spec)) return V(...spec);
    const A = this.actors; const side = s === 'r' ? -1 : 1;
    if (spec.local) { const [x, y, z] = spec.local; return P.toWorld(V(side * x * P.H, y * P.H, z * P.H)); }
    if (spec.sh) { // relative to this shoulder, in arm lengths (x = outward)
      const sh = P.b[`${s}Arm`].getWorldPosition(V()); const [x, y, z] = spec.sh;
      return sh.add(V(side * x, y, z).multiplyScalar(P.m[s].arm).applyQuaternion(P.q));
    }
    if (spec.toward) { const sh = P.b[`${s}Arm`].getWorldPosition(V()); const to = this.point(spec.toward, P, s, t, done).sub(sh); return sh.add(to.setLength(min(P.m[s].arm * (spec.reach ?? 0.93), to.length() - (spec.toward.back || 0)))); }
    if (spec.head) return A[spec.head].headPoint().add(V(...(spec.off || [0, 0, 0])));
    if (spec.cam) return this.camPos.clone();
    if (spec.orn) { const o = this.ornaments.find((x) => x.id === spec.orn); return o.m.position.clone().add(V(...(spec.off || [0, 0, 0]))); }
    if (spec.star != null) { const q = this.star.position.clone().add(V(...(spec.off || [0, 0, 0]))); if (spec.star) { const right = V(1, 0, 0).applyQuaternion((A.baby).q); q.addScaledVector(right, spec.star * 0.092); q.y -= 0.028; } return q; }
    if (spec.baby) { const B = this.babySeat; const q = A.baby.q;
      const local = { under: V(0, -0.055, -0.015), left: V(0.105, 0.1, -0.035), right: V(-0.105, 0.1, -0.035), back: V(0, 0.13, -0.11), chest: V(0, 0.12, 0.09), toes: V(0, -0.15, 0.2), sideL: V(0.142, 0.05, -0.035), sideR: V(-0.142, 0.05, -0.035) }[spec.baby];
      return B.clone().add(local.multiplyScalar(A.baby.H / 0.7).applyQuaternion(q)).add(V(...(spec.off || [0, 0, 0]))); }
    if (spec.at) return V(...spec.at);
    if (spec.remote) return V(CORD.x, CORD.y, CORD.z);
    return V();
  }

  /** Where an ornament is at t: in the basket, in its owner's hand, or hanging on the tree. */
  ornament(o, t) {
    const slot = this.story.slotOf(o);
    if (t >= o.hang) return { p: slot, hung: true, since: t - o.hang };
    if (t < o.take) return { p: o.rest, rest: true };
    const P = this.actors[o.who]; const s = o.hand;
    const show = P.toWorld(V((s === 'r' ? -1 : 1) * P.H * 0.13, P.m.shoulderY + P.H * (P.H < 1.3 ? -0.075 : o.showY ?? 0.015), P.H * 0.23));
    if (t < o.show) { const q = this.story.pickOf(o); return { p: V(q.x, q.y, q.z).lerp(show, ramp(t, o.take, o.show)), held: true }; }
    const k = ramp(t, o.hang - (o.travel ?? 0.85), o.hang); const p = show.clone().lerp(slot, k); p.y += sin(PI * k) * 0.05;
    return { p, held: true };
  }

  pose(t, camera, solo = null) {
    const S = this.story; const A = this.actors; this.t = t;
    this.camPos = camera.position.clone();
    this.room.update(t); this.out.update(t);
    // tree: carried in, set down, branches opened
    const tr = S.tree(t); const tree = this.room.parts.tree; tree.position.set(tr.x, tr.y, tr.z); tree.rotation.set(0, 0, tr.lean);
    tree.userData.upper.scale.set(tr.spread, 1, tr.spread);
    this.room.parts.treeShade.position.set(tr.x, 0.016, tr.z); this.room.parts.treeShade.visible = tr.y < 0.2;
    const names = Object.keys(S.cast);
    // pass 1: bodies (the baby after the adults, so a carried baby follows Daddy; hands after every body)
    const states = {};
    for (const name of [...names.filter((n) => n !== 'baby'), 'baby']) {
      const P = A[name]; const spec = S.cast[name]; P.reset();
      const seed = spec.seed;
      const breathe = sin(t * 1.7 + seed);
      let st;
      if (name === 'baby') st = this.babyBody(P, spec, t);
      else {
        const g = this.gait(P, spec, t);
        const val = (k) => chain(spec.modes, t, (m) => spec.posture[m.mode]?.[k] ?? 0, mixN)[0];
        const inMode = (name) => chain(spec.modes, t, (m) => (m.mode === name ? 1 : 0), mixN)[0];
        const drop = val('drop') * P.H; const sit = inMode('sofa');
        const kneel = inMode('kneel');
        let root = g.root.clone(); let ry = g.ry; const feet = g.feet; let pole = null; let lean = val('lean'); let down = drop - g.bob;
        if (sit > 0) {
          const seat = S.seatOf(name); const sr = seat.ry; const hipY = seat.p.y + P.H * 0.065;
          root.lerp(V(seat.p.x, 0, seat.p.z), sit); ry = mixA(ry, sr, sit);
          down = down * (1 - sit) + (P.m.hipY - hipY) * sit;
          for (const s of ['l', 'r']) { const side = s === 'l' ? 1 : -1; const L = P.m[s]; const kneeF = L.thigh * 0.96; const fy = max(L.foot.y, hipY - L.shin * 0.97);
            const swing = fy > L.foot.y + 0.02 ? sin(t * 1.6 + seed + side) * 0.025 : 0; // little legs swing gently
            const f = V(seat.p.x + cos(sr) * side * P.m.half * 0.7 + sin(sr) * (kneeF + 0.03 + swing), fy, seat.p.z - sin(sr) * side * P.m.half * 0.7 + cos(sr) * (kneeF + 0.03 + swing));
            feet[s] = { p: feet[s].p.lerp(f, sit), pitch: (fy > L.foot.y + 0.02 ? 0.35 : 0) * sit }; }
          pole = { l: V(0.15, 1, 1), r: V(-0.15, 1, 1) };
        }
        if (kneel > 0) { // down on one knee: the right knee on the floor behind, the left foot flat in front
          const q = Q().setFromAxisAngle(UP, ry); const L = P.m.r, R = P.m.l;
          const back = root.clone().add(V(-P.m.half * 0.55, L.foot.y + P.H * 0.01, -L.shin * 0.93).applyQuaternion(q)); const front = root.clone().add(V(P.m.half * 0.75, R.foot.y, R.thigh * 0.72).applyQuaternion(q));
          feet.r = { p: feet.r.p.lerp(back, kneel), pitch: 1.1 * kneel }; feet.l = { p: feet.l.p.lerp(front, kneel) };
          pole = { l: V(0.1, 0.3, 1), r: V(-0.05, -1, 0.35) };
        }
        const tip = inMode('tiptoe'); if (tip > 0) { for (const s of ['l', 'r']) feet[s] = { ...feet[s], p: feet[s].p.clone().add(V(0, 0.038 * tip, 0)), pitch: (feet[s].pitch || 0) + 0.6 * tip }; down -= 0.038 * tip; } // heels lift
        // excitement: little bounces on the toes
        let hop = 0; for (const [a, b, h] of spec.bounce || []) if (t > a && t < b) hop = abs(sin((t - a) * PI / 0.627)) * (h ?? 0.03) * min(1, (t - a) / 0.3, (b - t) / 0.3);
        down += hop > 0 ? (0.025 - hop) * P.H * (hop / 0.03) : 0;
        const greet = this.petStory?.greet; // Version 2: a toddler turns to the kitten
        if (greet && greet.who === name) { const w = min(ramp(t, greet.t0, greet.t0 + 0.8), 1 - ramp(t, greet.t1, greet.t1 + 0.7)); if (w > 0) ry = mixA(ry, greet.ry, w); }
        P.place(root, ry);
        const hips = P.b.hips; const world = hips.getWorldPosition(V()); const moved = world.clone().add(V(0, -down, 0)); hips.position.copy(hips.parent.worldToLocal(moved)); hips.updateMatrixWorld(true);
        const sway = spec.swayAmp * sin(t * (PI / 1.254) + seed * 0.4) * (this.line(t) ? 1 : 0.4) * (1 - g.walking);
        lean += g.walking * 0.05;
        P.turn(P.b.spine, lean * 0.45 + 0.012 * breathe, sway * 0.3, sway * 0.5);
        P.turn(P.b.spine1, lean * 0.35, sway * 0.3, sway * 0.3); P.turn(P.b.spine2, lean * 0.2 - 0.014 * breathe, val('twist'), sway * 0.2);
        P.legs(feet, pole);
        if (!(name === 'daddy' && t < this.story.carryEnd)) { const push = this.treePush(P, t); if (push) { P.holder.position.add(push); P.holder.updateMatrixWorld(true); root.add(push); } }
        st = { walking: g.walking, sit };
        const gy = 0.017 + (sit > 0.5 ? 0 : 0); P.blob.position.set(root.x, gy, root.z); P.blob.visible = sit < 0.5;
      }
      states[name] = st;
    }
    this.out.group.visible = false; this.room.group.visible = true;
    // ornaments before hands (hands reach for where the object is), after bodies (the object follows its owner)
    for (const o of this.ornaments) {
      const s = this.ornament(o, t); o.state = s; o.m.visible = !s.hidden && !this.out.group.visible; o.m.position.copy(s.p);
      let swing = 0; if (s.hung) { swing = 0.28 * Math.exp(-s.since * 1.1) * sin(s.since * 7); for (const j of S.jingles) if (t > j && t < j + 2.4 && /Bell/.test(o.kind)) swing += 0.3 * Math.exp(-(t - j) * 1.2) * sin((t - j) * 9 + o.a * 3); }
      for (const j of o.rings || []) if (t > j && t < j + 1) swing += 0.45 * Math.exp(-(t - j) * 2.5) * sin((t - j) * 14);
      if (s.rest) o.m.rotation.copy(o.lie); else o.m.rotation.set(0, s.hung ? o.a : 0, swing);
    }
    this.babySeat ||= V();
    this.placeStar(t);
    // pass 2: hands, looks and faces (Daddy last, so Daddy's hands meet the baby's final pose)
    for (const name of ['baby', 'mommy', 'girl', 'boy', 'daddy']) {
      const P = A[name]; const spec = S.cast[name];
      for (const s of ['l', 'r']) this.hand(P, spec, s, t, states[name]);
    }
    this.placeStar(t);
    // a held ornament is IN the hand: it leaves the basket only when the hand has it, and leaves the hand at the branch
    for (const o of this.ornaments) {
      if (t < o.take || t >= o.hang) continue; const palm = A[o.who].palmOf(o.hand); const got = ramp(t, o.take, o.take + 0.16); const put = ramp(t, o.hang - 0.16, o.hang);
      o.m.position.copy(o.rest).lerp(palm, got).lerp(this.story.slotOf(o), put);
      o.m.quaternion.setFromEuler(o.lie).slerp(Q().setFromEuler(new THREE.Euler(0, o.a * put, 0)), ramp(t, o.take, o.take + 0.5));
    }
    // the remote rests in Daddy's right palm while he uses it
    { const c = S.cord, P = this.room.parts.cord; const pull = c.pulled(t); const y = CORD.y - 0.085 * pull; P.bead.position.set(CORD.x, y, CORD.z); P.cord.scale.y = CORD.top - y; P.cord.position.set(CORD.x, (CORD.top + y) / 2, CORD.z); }
    const line = this.line(t);
    for (const name of names) {
      const P = A[name]; const spec = S.cast[name];
      let [ang] = chain(spec.looks, t, (k) => P.angles(this.point(k.at, P, 'l', t)), (x, y, w) => [mixN(x[0], y[0], w), mixN(x[1], y[1], w)]);
      for (const o of this.ornaments) { if (o.who !== name || t < o.take - 0.5 || t > o.hang + 1.3) continue; const k = ramp(t, o.take - 0.5, o.take + 0.8) * (1 - ramp(t, o.hang, o.hang + 1.3)); const y = P.angles(o.m.position.clone().add(V(0, -0.1, 0))); ang = [mixN(ang[0], y[0], k), mixN(ang[1], y[1], k)]; }
      const singing = line && line.who.includes(name);
      const into = singing ? min(1, (t - line.start) / 0.3, (line.end - t) / 0.3) : 0;
      const k = Math.floor(t * 60); let loud = 0; for (let j = 0; j < 5; j++) loud += (DATA.env[k - j] || 0) / 5;
      const idle = sin(t * 0.5 + spec.seed) * 0.05;
      const g2 = this.petStory?.greet;
      if (g2 && g2.who === name) { const w = min(ramp(t, g2.t0 + 0.2, g2.t0 + 1.0), 1 - ramp(t, g2.t1, g2.t1 + 0.6)); if (w > 0) { const y = P.angles(this.pet.holder.position.clone().add(V(0, 0.28, 0))); ang = [mixN(ang[0], y[0], w), mixN(ang[1], y[1], w)]; } }
      P.look(ang[0] * 0.92, ang[1] * 0.92, sin(t * 0.43 + spec.seed * 2) * 0.045 + into * 0.08 * sin((line?.i ?? 0) * 2.3 + spec.seed), into * (loud - 0.4) * 0.12 + idle * 0.3);
      if (P.face) {
        const [m0, m1, mw] = keyAt(spec.moods, t); const mood = mw < 0.5 ? m0.m : m1.m; const age = t - (mw < 0.5 ? m0.t : m1.t);
        const shape = singing ? mouthShapeV7(this.env, t, { start: line.start, end: line.end, text: line.text }) : (S.babble(name, t) || 0);
        // joy: eyes squeeze into happy arches for a moment, then open bright again
        const M = (mood === 'joy' || mood === 'laugh') && age > 0.15 && age < 0.85 ? { lids: 0.92, happy: true, w: 1 } : mood === 'wonder' || mood === 'curious' ? { wide: true, w: 1 } : mood === 'smile' ? { lids: 0.12, w: 0.6 } : mood === 'proud' ? { lids: 0.26, w: 0.8 } : mood === 'focus' ? { lids: 0.18, w: 0.8 } : null;
        // not singing: surprise opens the mouth round for a moment; delight can laugh
        const quiet = !singing && !S.babble(name, t);
        const feel = quiet && mood === 'wonder' && age >= 0 && age < 1.3 ? { open: 0.34 * ease(min(age / 0.35, (1.3 - age) / 0.4)), wide: 0.82, round: 0.75, teeth: 0.1 } : quiet && mood === 'laugh' && age >= 0 && age < 1.5 ? { open: 0.25 + 0.35 * abs(sin(age * 9)) * ease((1.5 - age) / 0.4), wide: 1.15, round: 0, teeth: 0.9 } : null;
        P.face.pose(t, feel && feel.open > 0.12 ? feel : shape, null, this.renderer, M);
        const browOf = (m) => ({ wonder: 1, curious: 0.7, joy: 0.45, laugh: 0.4, proud: 0.3, smile: 0.12, calm: 0, focus: -0.35 }[m] ?? 0.1);
        const brow = browOf(m0.m) + (browOf(m1.m) - browOf(m0.m)) * mw + (singing ? 0.22 * (loud - 0.35) : 0);
        const FA = FACE_AMT[name] || [1, 0.6, 0.5]; const open = (feel && feel.open > 0.12 ? feel : shape)?.open || 0; const sh = feel && feel.open > 0.12 ? feel : shape; const crowd = singing && line.who.length > 2 && name === 'daddy' ? 0.6 : 1; const ck = (k) => (k.m === 'joy' || k.m === 'laugh' ? 0.85 : k.m === 'smile' ? 0.5 : k.m === 'proud' ? 0.45 : k.m === 'wonder' ? 0.15 : 0.2);
        for (const b of P.brows) { const I = b.morphTargetInfluences; I[0] = brow; I[1] = min(1, open * 1.1 * FA[0] * crowd); I[2] = min(1, (sh ? (sh.round ?? 0) * min(1, open * 2.5) : 0) * FA[1] * (name === 'baby' ? 1.4 : 1)); I[3] = min(1, (mixN(ck(m0), ck(m1), mw) + (sh ? 0.15 * (sh.wide ?? 0) : 0)) * FA[2] * 1.6); }
      }
    }
    for (const name of names) for (const s of ['l', 'r']) this.headGuard(A[name], s);
    this.light(t);
    this.effects(t);
    // a close-up may leave out whoever would stand in front of the lens (solo: the characters the shot is about)
    for (const name of names) { const seen = !solo || solo.includes(name); A[name].holder.visible = seen; if (!seen) A[name].blob.visible = false; }
    if (solo) for (const o of this.ornaments) if (t >= o.take && t < o.hang && !solo.includes(o.who)) o.m.visible = false;
    if (this.pet) { this.pet.pose(this.petStory, t, this); const seen = !this.out.group.visible && (!solo || solo.includes('kitten')) && !(t > 84 && t < 111.8); this.pet.holder.visible = this.pet.blob.visible = seen; }
  }

  hand(P, spec, s, t, st) {
    const side = s === 'l' ? 1 : -1;
    const keys = spec.hands[s];
    const sw = clamp01(st?.sit || 0); const rest = { sh: [mixN(0.24, 0.02, sw), mixN(-0.9, -0.75, sw), mixN(0.08, 0.5, sw)] };
    const val = (k) => {
      const g = k.g || rest; const gs = typeof g === 'function' ? g(t, side) : g; const use = gs.rest ? rest : gs;
      const p = this.point(use, P, s, t);
      // grown-ups keep free gestures close and in front: wide or high arms stretch their knitwear
      const free = !Array.isArray(use) && !use.baby && use.star == null && !use.at && !use.local && !(use.toward && (use.toward.baby || use.toward.star != null));
      const limits = { daddy: [0.2, 0.12], mommy: [0.28, 0.3], girl: [0.3, 0.22], boy: [0.28, 0.14] }[P.name];
      if (free && limits) {
        const lim = limits; const sh = P.b[`${s}Arm`].getWorldPosition(V()); const L = P.m[s].arm;
        const v = p.clone().sub(sh).applyQuaternion(P.q.clone().invert()).divideScalar(L);
        v.x = side * min(side * v.x, lim[0]); v.y = min(v.y, lim[1]); if (v.y > -0.55) v.z = max(v.z, 0.5);
        p.copy(sh).add(v.multiplyScalar(L).applyQuaternion(P.q));
      }
      const pn = use.palm || (use.baby === 'under' ? [0, 1, 0] : [-1, 0, 0.15]);
      let palm = V(side * pn[0], pn[1], pn[2]).applyQuaternion(P.q).normalize();
      if (!use.palm && use.baby && use.baby !== 'under') palm = this.babySeat.clone().add(V(0, 0.1 * this.actors.baby.H / 0.7, 0)).sub(p).normalize(); // against the baby's body
      if (!use.palm && use.star) palm = this.star.position.clone().sub(p).normalize(); // against the star's side
      return { p, curl: gs.curl ?? 0.12, palm, roll: use.clap ? 1.55 : use.palm || use.baby || use.star != null ? ROLL : 0.35, bend: use.clap ? 0.85 : WRIST, aim: gs.aim ? V(side * gs.aim[0], gs.aim[1], gs.aim[2]).applyQuaternion(P.q).normalize() : null, pole: gs.pole ? V(side * gs.pole[0], gs.pole[1], gs.pole[2]) : null };
    };
    const [H, top] = chain(keys, t, val, (x, y, w) => ({ p: x.p.lerp(y.p, w), curl: mixN(x.curl, y.curl, w), palm: x.palm.lerp(y.palm, w).normalize(), roll: mixN(x.roll, y.roll, w), bend: mixN(x.bend, y.bend, w), aim: x.aim && y.aim ? x.aim.lerp(y.aim, w).normalize() : w > 0.5 ? y.aim : x.aim, pole: w > 0.5 ? y.pole : x.pole }));
    const p = H.p; let curl = H.curl; let roll = H.roll; const palm = H.palm; const bend = H.bend; const pole = H.pole; const aim = H.aim;
    // walking arms swing
    if (st?.walking > 0 && !top.g) p.add(V(0, 0, side * -sin(t * 7) * 0.12 * st.walking * P.H).applyQuaternion(P.q));
    // holding an ornament overrides: the palm meets its loop
    for (const own of this.ornaments) {
      if (own.who !== P.name || own.hand !== s || t <= own.take - 0.7 || t >= own.hang + 0.85) continue;
      const k = ramp(t, own.take - 0.7, own.take) * (1 - ramp(t, own.hang + 0.1, own.hang + 0.85));
      const q0 = this.story.pickOf(own); const grip = t < own.take ? V(q0.x, q0.y, q0.z) : (t < own.hang ? own.state.p : this.story.slotOf(own)).clone();
      p.lerp(grip, k); curl = curl + (0.55 - curl) * k; roll = roll + (ROLL - roll) * k;
      if (k > 0.6) { const err = grip.distanceTo(P.b[`${s}Arm`].getWorldPosition(V())) - P.m[s].arm; if (err > 0.03 && abs(t - own.hang) < 0.1) this.report.push({ t: +t.toFixed(2), who: P.name, what: own.id, short: +err.toFixed(3) }); }
    }
    // a hand never goes into a face: keep the palm outside every head
    for (const other of Object.values(this.actors)) { const c = other.headPoint(); if (other === P && p.y < c.y - other.m.headR * 0.55) continue; /* own chest, below the chin */ const need = other.m.headR + P.m[s].palm * 0.55; const d = p.distanceTo(c); if (d < need) { const away = p.clone().sub(c); if (away.lengthSq() < 1e-6) away.set(0, 0, 1).applyQuaternion(P.q); away.setLength(need); p.copy(c).add(away); } }
    // a reach that is a little too far: the body leans into it (feet stay)
    if (this.ornaments.some((o) => o.who === P.name && o.hand === s && t > o.take - 0.75 && t < o.hang + 0.3)) { const sh = P.b[`${s}Arm`].getWorldPosition(V()); const over = sh.distanceTo(p) - P.m[s].arm * 0.96; if (over > 0) { const d = p.clone().sub(sh).setY(0).normalize(); const torso = max(0.1, P.m.shoulderY - P.m.hipY); const k = min(0.62, over / torso); const ax = V(0, 1, 0).cross(d).normalize(); P.worldTurn(P.b.spine, Q().setFromAxisAngle(ax, k * 0.6)); P.worldTurn(P.b.spine1, Q().setFromAxisAngle(ax, k * 0.4)); } }
    const opts = { aim, palm, curl, roll, bend, pole: pole || (P.name === 'daddy' ? V(side * 0.22, -0.96, -0.18) : null) }; // his elbows stay down, so the cardigan does not pull
    // G-HEAD (Version 7): no finger or palm ever inside a head. Solve, measure the deepest bone inside any head, move the target out by that much, solve again from the same start.
    const hb = P.b[`${s}Hand`]; const snap = []; for (const bn of [P.b[`${s}Shoulder`], P.b[`${s}Arm`], P.b[`${s}Fore`], hb]) if (bn) snap.push([bn, bn.quaternion.clone()]);
    hb.traverse((bn) => { if (bn !== hb) snap.push([bn, bn.quaternion.clone()]); });
    P.arm(s, p, opts);
    (P._hg ||= {})[s] = { p: p.clone(), opts, snap }; // kept for headGuard, which runs after the heads have turned
  }


  /** G-HEAD: after the heads have turned, move any hand that ended up inside a head (own or another's) out of it, re-solving the arm from its saved start. */
  headGuard(P, s) {
    const g = P._hg?.[s]; if (!g) return; const hb = P.b[`${s}Hand`]; const p = g.p;
    for (let it = 0; it < 10; it++) {
      let deep = 0; let away = null; const bones = []; hb.traverse((bn) => bones.push(bn));
      for (const other of Object.values(this.actors)) { if (!other.holder.visible) continue; const c = other.headPoint(); const r = other.m.headR * 0.97; for (const bn of bones) { const w = bn.getWorldPosition(V()); const d = r - w.distanceTo(c); if (d > deep) { deep = d; away = w.sub(c); } } }
      if (deep < 0.004 || !away) return;
      if (away.lengthSq() < 1e-8) away.set(0, 0, 1); p.addScaledVector(away.normalize(), deep * 1.4 + 0.015);
      for (const [bn, q] of g.snap) bn.quaternion.copy(q); P.b[`${s}Arm`].parent?.updateMatrixWorld(true); P.arm(s, p, g.opts);
    }
  }

  babyBody(P, spec, t) {
    const val = (k) => {
      const f = k.feet === 'dangle' ? 1 : 0; if (k.w) return { p: V(...k.w), ry: k.ry, f };
      const D = this.actors.daddy; return { p: D.toWorld(V(...k.rel)), ry: D.holder.rotation.y + (k.ry || 0), f };
    };
    const [now] = chain(spec.seat, t, val, (x, y, w) => ({ p: x.p.lerp(y.p, w), ry: mixA(x.ry, y.ry, w), f: mixN(x.f, y.f, w) }));
    const seat = now.p; const ry = now.ry;
    // happy wriggles
    let kick = 0; for (const [x, y] of spec.kicks || []) if (t > x && t < y) kick = min(1, (t - x) / 0.3, (y - t) / 0.3);
    seat.y += kick * abs(sin(t * 5.2)) * 0.012 + sin(t * 1.9) * 0.003;
    this.babySeat = seat.clone();
    const H = P.H; const hipY = P.m.hipY;
    const fa = now.f;
    const root = seat.clone(); root.y = seat.y + H * 0.055 - hipY;
    P.place(root, ry);
    const q = P.q; const feet = {};
    for (const s of ['l', 'r']) {
      const side = s === 'l' ? 1 : -1; const L = P.m[s]; const wig = kick * sin(t * 6 + (side > 0 ? 0 : PI)) * 0.04 + sin(t * 1.3 + side * 2) * 0.008;
      const sit = V(side * H * 0.13, H * 0.035, L.thigh + L.shin * 0.72 + wig); const dangle = V(side * H * 0.11, -L.shin * 0.8, L.thigh * 0.82 + wig * 0.6);
      const local = sit.lerp(dangle, fa); feet[s] = { p: seat.clone().add(local.applyQuaternion(q)).add(V(0, max(0, wig) * 0.8, 0)), pitch: -0.5 * (1 - fa) };
    }
    P.turn(P.b.spine, 0.04 + 0.015 * sin(t * 2.1), 0, sin(t * 0.8) * 0.025);
    let reach = 0; for (const [x, y] of spec.leans || []) if (t > x && t < y) reach = ease(min(1, (t - x) / 0.8, (y - t) / 0.8));
    P.turn(P.b.spine1, 0.2 * reach, 0, 0);
    P.legs(feet, { l: V(0.45, 1, 0.35), r: V(-0.45, 1, 0.35) });
    { const push = this.treePush(P, t); if (push) { P.holder.position.add(push); P.holder.updateMatrixWorld(true); this.babySeat.add(push); } }
    P.blob.visible = false;
    return { sit: 1, walking: 0 };
  }

  placeStar(t) {
    const keys = this.story.star; const [a, b, w] = keyAt(keys, t); const A = this.actors;
    const val = (k) => {
      if (k.hide) return null; if (k.w) return V(...k.w);
      if (k.palm) { const [n, s] = k.palm; return A[n].palmOf(s).add(V(0, 0.085, 0)); }
      if (k.baby) { return this.babySeat.clone().add(V(...k.baby).applyQuaternion(A.baby.q)); }
      return V();
    };
    const [p] = chain(keys, t, val, (x, y, k) => mixV(x, y, k)); const s = this.star;
    const vis = !(b.hide && w >= 0.5) && !(a.hide && b.hide) && !(a.hide && w < 0.02);
    s.visible = vis && !this.out.group.visible; if (!vis) return;
    if (!p) { s.visible = false; return; } if (b.arc && w < 1) p.y += sin(PI * w) * b.arc;
    s.position.copy(p);
    const ra = a.ry ?? 0, rb = b.ry ?? 0; s.rotation.set(0, ra + (rb - ra) * w, sin(t * 1.3) * 0.02 * (b.w ? 0 : 1));
  }

  light(t) {
    const S = this.story; const on = ramp(t, S.switchAt, S.switchAt + 1.8); const L = this.lights;
    const colourT = S.colourWords;
    L.all.forEach((x, i) => {
      const up = ramp(t, S.switchAt + (i / L.all.length) * 1.1, S.switchAt + 0.5 + (i / L.all.length) * 1.1);
      let boost = 0; for (const [k, c] of colourT.entries()) if (c != null && k === x.k && t > c) boost = max(boost, min(1, (t - c) / 0.25) * clamp01(1 - (t - c - 0.9) / 0.5));
      const twinkle = 0.88 + 0.12 * sin(t * 1.9 + i * 2.1);
      x.b.material.color.copy(x.c).multiplyScalar(0.25 + up * (0.85 * twinkle + boost * 0.5));
      x.h.material.opacity = up * (0.66 * twinkle + 0.34 * boost); x.h.scale.setScalar(0.135 + 0.1 * boost);
    });
    L.row.forEach((r, i) => {
      const word = S.countWords[i]; const pop = t > word ? ease((t - word) / 0.3) : 0; const settle = clamp01(1 - (t - S.countEnd) / 0.5);
      const lit = ramp(t, S.switchAt + 0.3 * i, S.switchAt + 0.6 + 0.3 * i); const rest = 1 - ramp(t, S.countEnd - 0.2, S.countEnd + 1.0); // they leave after the counting, so the tree stays calm
      r.b.visible = r.cap.visible = r.h.visible = t > S.switchAt + 0.3 * i && rest > 0.02;
      const c = ['#FF5A4A', '#FFD93A', '#35DC76'][i]; r.b.material.color.set('#59503A').lerp(new THREE.Color(c), max(lit * 0.55, pop));
      r.h.material.color.set(c); r.h.material.opacity = (lit * 0.35 + pop * 0.65) * rest; r.h.scale.setScalar((0.15 + 0.09 * pop) * rest); r.b.scale.setScalar((1 + 0.3 * pop * settle) * rest); r.b.scale.y *= 1.15; r.cap.scale.setScalar(rest); r.cap.position.y = r.b.position.y + 0.068 * rest;
      const n = pop * settle; r.n.visible = false; // no floating numbers r.n.scale.setScalar(0.2 * n * (1 + 0.25 * sin(PI * clamp01((t - word) / 0.5))));
    });
    L.light.intensity = on * (1.35 + 0.1 * sin(t * 2.3));
    L.fairy.forEach((f, i) => { const up = ramp(t, S.switchAt + f.k * 1.4, S.switchAt + 0.35 + f.k * 1.4); const tw = 0.82 + 0.18 * sin(t * 1.5 + i * 2.7); f.b.visible = f.h.visible = up > 0.01; f.h.material.opacity = up * 0.85 * tw; f.b.scale.setScalar(up); });
    for (const d of L.decor) { const k = ramp(t, S.switchAt + 0.2 + d.k * 2.0, S.switchAt + 0.75 + d.k * 2.0); d.m.visible = k > 0.01; d.m.scale.setScalar(k * (1 + 0.25 * sin(PI * k))); }
    L.beads.count = Math.floor(L.beads.userData.total * ramp(t, S.switchAt + 0.1, S.switchAt + 2.4));
    L.aura.material.opacity = on * 0.24; this.room.parts.tree.userData.glow?.(on);
    L.group.visible = !this.out.group.visible && t > S.switchAt - 0.02; // no lights on the tree before the story brings them
    const tr = S.tree(t); L.group.position.set(tr.x - TREE.x, tr.y, tr.z - TREE.z);
  }

  effects(t) {
    const S = this.story;
    this.notes.forEach((n, i) => {
      const hit = S.bellNotes.find((h) => h.i === i % 3 && t > h.t && t < h.t + 1.1) && S.bellNotes.filter((h) => t > h.t && t < h.t + 1.1)[i % 3];
      if (!hit || this.out.group.visible) { n.visible = false; return; }
      const k = (t - hit.t) / 1.1; const o = this.ornaments.find((x) => x.id === hit.orn); if (!o) { n.visible = false; return; }
      const side = i % 2 ? 1 : -1; n.visible = true; n.position.copy(o.m.position).add(V(side * (0.1 + 0.1 * k) + (i - 2) * 0.02, -0.02 + 0.28 * k, 0.12));
      n.material.map = this.notes[(hit.silver ? 1 : 0) + (i % 3 ? 0 : 0)].material.map; n.scale.setScalar(0.11 * min(1, k * 5)); n.material.opacity = clamp01((1 - k) * 2);
    });
    const since = t - S.placedAt;
    this.sparks.forEach((s, i) => {
      if (since < 0 || since > 14 || this.out.group.visible) { s.material.opacity = 0; return; }
      const a = i * 2.39996, k = (since * (0.22 + 0.1 * ((i * 7) % 5) / 5) + i / 26) % 1; const r = 0.1 + 0.42 * k;
      s.position.copy(this.star.position).add(V(cos(a) * r, sin(a) * r * 0.75 - 0.1 * k, 0.04 * sin(a * 3)));
      s.material.opacity = (1 - k) * 0.85 * clamp01(1 - (since - 10) / 4); s.scale.setScalar(0.035 + 0.035 * (1 - k));
    });
    if (this.star.userData.halo) { const glow = 0.3 + 0.55 * ramp(t, S.placedAt, S.placedAt + 1.2) + 0.12 * sin(t * 2) * (t > S.placedAt ? 1 : 0); this.star.userData.halo.material.opacity = glow * 0.75; this.star.userData.halo.scale.setScalar(0.42 + 0.3 * ramp(t, S.placedAt, S.placedAt + 1.5)); }
  }

  /** Shot camera: from → to (eye) while looking look → look2; a gentle ease, optional follow of a character. */
  camera(cam, shot, u, D) {
    const c = shot.camera?.glow || {}; const k = ease(u / max(0.1, D)); const mix = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const pos = mix(c.from || [0, 1.1, 3.6], c.to); const look = mix(c.look || [0, 0.8, -0.5], c.look2);
    cam.fov = (c.fov || 38) + ((c.fov2 || c.fov || 38) - (c.fov || 38)) * k; cam.near = 0.05; cam.updateProjectionMatrix();
    pos.x += sin(u * 0.55) * 0.006; pos.y += sin(u * 0.41) * 0.004;
    cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld(true);
    return { look, d: pos.distanceTo(look) };
  }
}
