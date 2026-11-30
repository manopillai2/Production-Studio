// "Little by Little, Watch It Glow!": one continuous performance on one set. Characters are posed from scratch every
// frame (feet planted by a two-bone solver, hands solved onto what they hold), so contact is real and every ornament
// stays where it was hung. Opt-in: only shots with setting.glow use this. Everything is a pure function of song time.
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF, measureBox } from '../three-common.js';
import { analyseRig } from '../MoveMaker.js';
import { addFace, mouthShape } from '../FaceRig.js';
import { livingRoom, treeLights, snowyOutside, starTopper, ORNAMENT, halo, shade, TREE, SWITCH, TABLE } from './GlowSet.js';
import { story } from './GlowStory.js';
import DATA from './glow-data.json';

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

// Where the face finder went wrong on these models (it took the nose side for an eye, and the red collar for lips)
const FACE_HINTS = {
  daddy: { eyes: [[0.044, 0.133, 0.021], [-0.049, 0.133, 0.021]], mouth: [-0.003, 0.043, 0.048] },
  baby: { mouth: [-0.003, 0.017, 0.034] },
};

class Performer {
  constructor(name, gltf, height, seed) {
    this.name = name; this.H = height; this.holder = new THREE.Group();
    const obj = skeletonClone(gltf.scene); this.obj = obj;
    obj.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; } }); // self-shadows left blocky patches on soft faces
    const rig = analyseRig(skeletonClone(gltf.scene));
    const fit = new THREE.Group(); const box = measureBox(obj); const size = box.getSize(V()), c = box.getCenter(V());
    obj.position.set(obj.position.x - c.x, obj.position.y - box.min.y, obj.position.z - c.z); fit.add(obj); fit.scale.setScalar(height / size.y); this.holder.add(fit);
    this.b = Object.fromEntries(Object.entries(rig.map).map(([k, b]) => [k, obj.getObjectByName(b.name)]).filter(([, b]) => b));
    this.rest = []; obj.traverse((o) => { if (o.isBone) this.rest.push([o, o.quaternion.clone(), o.position.clone()]); });
    this.holder.updateMatrixWorld(true);
    this.face = this.b.head ? addFace(obj, this.b.head, `glow:${name}`, seed, { style: 'lips', hint: FACE_HINTS[name] }) : null;
    // rest measurements, in the character's own frame (feet at the origin, facing +z, left = +x)
    const wp = (b) => b.getWorldPosition(V());
    this.m = {};
    for (const s of ['l', 'r']) {
      const B = this.b; const sh = wp(B[`${s}Arm`]), el = wp(B[`${s}Fore`]), wr = wp(B[`${s}Hand`]);
      const fingers = []; B[`${s}Hand`].traverse((o) => { if (o.isBone && o !== B[`${s}Hand`]) fingers.push(o); });
      const roots = B[`${s}Hand`].children.filter((o) => o.isBone);
      const dir = roots.length ? roots.reduce((t, o) => t.add(wp(o)), V()).multiplyScalar(1 / roots.length).sub(wr) : wr.clone().sub(el).setLength(height * 0.055);
      const palm = roots.length ? dir.clone().multiplyScalar(0.8) : dir.clone();
      // the hand's own frame at rest: where the fingers point and which way the palm faces
      const idx = roots.find((o) => /index/i.test(o.name)), pky = roots.find((o) => /pinky|little/i.test(o.name));
      let nrm = idx && pky ? wp(idx).sub(wr).cross(wp(pky).sub(wr)).normalize() : V(0, 0, 1); if (nrm.z < 0) nrm.negate();
      const inv = B[`${s}Hand`].getWorldQuaternion(Q()).invert();
      const frame = { f: dir.clone().normalize().applyQuaternion(inv), n: nrm.clone().applyQuaternion(inv) };
      this.m[s] = { shoulder: sh, frame, upper: sh.distanceTo(el), lower: el.distanceTo(wr), palm: palm.length(), fingers: fingers.map((f) => {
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
  /** Turn the hand so the fingers carry on from the forearm and the palm faces `palm` (world); the forearm takes half
   *  of the twist, so wrists don't wring. */
  orient(s, palm) {
    const hand = this.b[`${s}Hand`], fore = this.b[`${s}Fore`]; const F = this.m[s].frame;
    const f = hand.getWorldPosition(V()).sub(fore.getWorldPosition(V())).normalize();
    let n = palm.clone().addScaledVector(f, -palm.dot(f)); if (n.lengthSq() < 0.04) { n = V(0, 0, 1).applyQuaternion(this.q); n.addScaledVector(f, -n.dot(f)); } n.normalize();
    const basis = (a, b) => new THREE.Matrix4().makeBasis(a, b, a.clone().cross(b));
    const from = basis(F.f, F.n.clone().addScaledVector(F.f, -F.n.dot(F.f)).normalize()); const want = Q().setFromRotationMatrix(basis(f, n).multiply(from.transpose()));
    const delta = want.clone().multiply(hand.getWorldQuaternion(Q()).invert());
    const p = f.dot(V(delta.x, delta.y, delta.z)); let twist = 2 * atan2(p, delta.w); twist = atan2(sin(twist), cos(twist));
    this.worldTurn(fore, Q().setFromAxisAngle(f, twist * 0.5));
    hand.quaternion.copy(hand.parent.getWorldQuaternion(Q()).invert().multiply(want)); hand.updateMatrixWorld(true);
  }
  /** Hand: the palm goes to `target`, facing `palm`; curl 0..1 closes the fingers. */
  arm(s, target, { palm = null, curl = 0.12, pole = null } = {}) {
    const B = this.b; const side = s === 'l' ? 1 : -1;
    const p = (pole || V(side * 0.55, -0.75, -0.4)).clone().applyQuaternion(this.q);
    const face = palm || V(-side, 0, 0.15).applyQuaternion(this.q);
    const start = [B[`${s}Arm`], B[`${s}Fore`], B[`${s}Hand`]].map((b) => b.quaternion.clone());
    let wrist = target.clone();
    for (let i = 0; i < 4; i++) {
      [B[`${s}Arm`], B[`${s}Fore`], B[`${s}Hand`]].forEach((b, k) => b.quaternion.copy(start[k])); B[`${s}Arm`].updateMatrixWorld(true);
      this.solve(B[`${s}Arm`], B[`${s}Fore`], B[`${s}Hand`], wrist, p); this.orient(s, face);
      wrist = target.clone().sub(this.palmOf(s).sub(B[`${s}Hand`].getWorldPosition(V())));
    }
    for (const [f, axis, k] of this.m[s].fingers) f.quaternion.multiply(Q().setFromAxisAngle(axis, curl * k * 0.8));
    B[`${s}Hand`].updateMatrixWorld(true);
  }
  headPoint() { return this.b.head.getWorldPosition(V()).add(V(0, this.H * 0.07, 0)); }
  /** The head angles that would face a world point; things behind are not chased (no snapping round). */
  angles(target) {
    if (!target) return [0, 0];
    const h = this.headPoint(); const d = target.clone().sub(h).applyQuaternion(this.q.clone().invert());
    const raw = atan2(d.x, d.z); const keep = 1 - ease((abs(raw) - 1.7) / 1.0);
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
  static async create(assetsByName) {
    const s = new GlowStage();
    s.group = new THREE.Group();
    s.room = livingRoom(); s.group.add(s.room.group);
    s.lights = treeLights(); s.group.add(s.lights.group);
    s.out = snowyOutside(); s.group.add(s.out.group);
    s.story = story(DATA);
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
    s.star = starTopper(); s.star.scale.setScalar(0.9); s.group.add(s.star);
    s.env = { rate: 60, env: DATA.env };
    // a few musical notes for the bells, and warm sparkles for the star
    const note = (c, ch) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.font = '900 104px "Segoe UI Symbol", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#fff'; x.strokeText(ch, 64, 66); x.fillStyle = c; x.fillText(ch, 64, 66); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); sp.visible = false; s.group.add(sp); return sp; };
    s.notes = [0, 1, 2, 3, 4, 5].map((i) => note(['#E8A800', '#7C93AB'][i % 2], i % 3 ? '♪' : '♫'));
    s.sparks = Array.from({ length: 26 }, () => { const h = halo('#FFE9A8', 0.07, 0); s.group.add(h); return h; });
    s.report = [];
    return s;
  }

  line(t) { return DATA.lines.find((l) => t >= l.start - 0.02 && t < l.end); }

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
        const here = evalPath(spec.path, m.t0); const from = [...here.p]; const D = hypot(m.to[0] - from[0], m.to[1] - from[1]);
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
    const heading = atan2(M.to[0] - M.from[0], M.to[1] - M.from[1]);
    const turnW = clamp01(min(M.k / 0.22, (1 - M.k) / 0.25));
    // on longer walks the body turns part of the way toward where it is going; never when that is behind (no flipping)
    const base = M.ry; const turnBy = atan2(sin(heading - base), cos(heading - base));
    const ry = base + turnBy * 0.5 * ease(turnW) * clamp01((M.D - 0.45) / 0.5) * (1 - ease((abs(turnBy) - 1.3) / 0.8));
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
    if (spec.toward) { const sh = P.b[`${s}Arm`].getWorldPosition(V()); const to = this.point(spec.toward, P, s, t, done).sub(sh); return sh.add(to.setLength(min(P.m[s].arm * (spec.reach ?? 0.93), to.length()))); }
    if (spec.head) return A[spec.head].headPoint().add(V(...(spec.off || [0, 0, 0])));
    if (spec.cam) return this.camPos.clone();
    if (spec.orn) { const o = this.ornaments.find((x) => x.id === spec.orn); return o.m.position.clone().add(V(...(spec.off || [0, 0, 0]))); }
    if (spec.star != null) { const q = this.star.position.clone(); if (spec.star) { const right = V(1, 0, 0).applyQuaternion((A.baby).q); q.addScaledVector(right, spec.star * 0.092); q.y -= 0.028; } return q; }
    if (spec.baby) { const B = this.babySeat; const q = A.baby.q;
      const local = { under: V(0, -0.055, -0.015), left: V(0.105, 0.1, -0.035), right: V(-0.105, 0.1, -0.035), back: V(0, 0.13, -0.11), chest: V(0, 0.12, 0.09), toes: V(0, -0.15, 0.2) }[spec.baby];
      return B.clone().add(local.multiplyScalar(A.baby.H / 0.7).applyQuaternion(q)).add(V(...(spec.off || [0, 0, 0]))); }
    if (spec.knob) return SWITCH.clone().add(V(0, 0.035 - 0.02 * this.knobDown, 0));
    return V();
  }

  /** Where an ornament is at t: in the basket, in its owner's hand, or hanging on the tree. */
  ornament(o, t) {
    const slot = this.story.slotOf(o);
    if (t >= o.hang) return { p: slot, hung: true, since: t - o.hang };
    if (t < o.take) { const i = this.ornaments.indexOf(o); return { p: V(TABLE.x + ((i % 5) - 2) * 0.055, TABLE.top + 0.1, TABLE.z + ((i % 3) - 1) * 0.06), hidden: true }; }
    const P = this.actors[o.who]; const s = o.hand;
    const show = P.toWorld(V((s === 'r' ? -1 : 1) * P.H * 0.13, P.m.shoulderY + P.H * (o.showY ?? 0.015), P.H * 0.23));
    const basket = V(TABLE.x + (o.who === 'girl' || o.who === 'mommy' ? -0.11 : 0.11), TABLE.top + 0.2, TABLE.z + 0.03);
    if (t < o.show) return { p: basket.lerp(show, ramp(t, o.take, o.show)), held: true };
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
    this.knobDown = ramp(t, S.switchAt - 0.12, S.switchAt); this.room.parts.knob.position.y = 0.6 - 0.02 * this.knobDown;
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
        // excitement: little bounces on the toes
        let hop = 0; for (const [a, b, h] of spec.bounce || []) if (t > a && t < b) hop = abs(sin((t - a) * PI / 0.627)) * (h ?? 0.03) * min(1, (t - a) / 0.3, (b - t) / 0.3);
        down += hop > 0 ? (0.025 - hop) * P.H * (hop / 0.03) : 0;
        P.place(root, ry);
        const hips = P.b.hips; const world = hips.getWorldPosition(V()); const moved = world.clone().add(V(0, -down, 0)); hips.position.copy(hips.parent.worldToLocal(moved)); hips.updateMatrixWorld(true);
        const sway = spec.swayAmp * sin(t * (PI / 1.254) + seed * 0.4) * (this.line(t) ? 1 : 0.4) * (1 - g.walking);
        lean += g.walking * 0.05;
        P.turn(P.b.spine, lean * 0.45 + 0.012 * breathe, sway * 0.3, sway * 0.5);
        P.turn(P.b.spine1, lean * 0.35, sway * 0.3, sway * 0.3); P.turn(P.b.spine2, lean * 0.2 - 0.014 * breathe, val('twist'), sway * 0.2);
        P.legs(feet, pole);
        st = { walking: g.walking, sit };
        const gy = 0.017 + (sit > 0.5 ? 0 : 0); P.blob.position.set(root.x, gy, root.z); P.blob.visible = sit < 0.5;
      }
      states[name] = st;
    }
    this.out.group.visible = camera.position.x > 20; this.room.group.visible = !this.out.group.visible;
    // ornaments before hands (hands reach for where the object is), after bodies (the object follows its owner)
    for (const o of this.ornaments) {
      const s = this.ornament(o, t); o.state = s; o.m.visible = !s.hidden && !this.out.group.visible; o.m.position.copy(s.p);
      let swing = 0; if (s.hung) { swing = 0.28 * Math.exp(-s.since * 1.1) * sin(s.since * 7); for (const j of S.jingles) if (t > j && t < j + 2.4 && /Bell/.test(o.kind)) swing += 0.3 * Math.exp(-(t - j) * 1.2) * sin((t - j) * 9 + o.a * 3); }
      for (const j of o.rings || []) if (t > j && t < j + 1) swing += 0.45 * Math.exp(-(t - j) * 2.5) * sin((t - j) * 14);
      const face = s.hung ? o.a : 0; o.m.rotation.set(0, face, swing);
    }
    this.babySeat ||= V();
    this.placeStar(t);
    // pass 2: hands, looks and faces (Daddy last, so Daddy's hands meet the baby's final pose)
    for (const name of ['baby', 'mommy', 'girl', 'boy', 'daddy']) {
      const P = A[name]; const spec = S.cast[name];
      for (const s of ['l', 'r']) this.hand(P, spec, s, t, states[name]);
    }
    this.placeStar(t);
    const line = this.line(t);
    for (const name of names) {
      const P = A[name]; const spec = S.cast[name];
      let [ang] = chain(spec.looks, t, (k) => P.angles(this.point(k.at, P, 'l', t)), (x, y, w) => [mixN(x[0], y[0], w), mixN(x[1], y[1], w)]);
      for (const o of this.ornaments) { if (o.who !== name || t < o.take - 0.2 || t > o.hang + 0.9) continue; const k = ramp(t, o.take - 0.2, o.take + 0.6) * (1 - ramp(t, o.hang, o.hang + 0.9)); const y = P.angles(o.m.position.clone().add(V(0, -0.1, 0))); ang = [mixN(ang[0], y[0], k), mixN(ang[1], y[1], k)]; }
      const singing = line && line.who.includes(name);
      const into = singing ? min(1, (t - line.start) / 0.3, (line.end - t) / 0.3) : 0;
      const k = Math.floor(t * 60); let loud = 0; for (let j = 0; j < 5; j++) loud += (DATA.env[k - j] || 0) / 5;
      const idle = sin(t * 0.5 + spec.seed) * 0.05;
      P.look(ang[0] * 0.92, ang[1] * 0.92, sin(t * 0.43 + spec.seed * 2) * 0.045 + into * 0.08 * sin((line?.i ?? 0) * 2.3 + spec.seed), into * (loud - 0.4) * 0.12 + idle * 0.3);
      if (P.face) {
        const [m0, m1, mw] = keyAt(spec.moods, t); const mood = mw < 0.5 ? m0.m : m1.m; const age = t - (mw < 0.5 ? m0.t : m1.t);
        const shape = singing ? mouthShape(this.env, t, { start: line.start, end: line.end, text: line.text }) : (S.babble(name, t) || 0);
        // joy: eyes squeeze into happy arches for a moment, then open bright again
        const M = mood === 'joy' && age > 0.15 && age < 0.85 ? { lids: 0.92, happy: true, w: 1 } : mood === 'wonder' ? { wide: true, w: 1 } : mood === 'smile' ? { lids: 0.12, w: 0.6 } : null;
        P.face.pose(t, shape, null, this.renderer, M);
      }
    }
    this.light(t);
    this.effects(t);
    // a close-up may leave out whoever would stand in front of the lens (solo: the characters the shot is about)
    for (const name of names) { const seen = !solo || solo.includes(name); A[name].holder.visible = seen; if (!seen) A[name].blob.visible = false; }
    if (solo) for (const o of this.ornaments) if (t >= o.take && t < o.hang && !solo.includes(o.who)) o.m.visible = false;
  }

  hand(P, spec, s, t, st) {
    const side = s === 'l' ? 1 : -1;
    const keys = spec.hands[s];
    const rest = st?.sit > 0.5 ? { sh: [0.02, -0.75, 0.5] } : { sh: [0.24, -0.9, 0.08] };
    const val = (k) => {
      const g = k.g || rest; const gs = typeof g === 'function' ? g(t, side) : g; const use = gs.rest ? rest : gs;
      const p = this.point(use, P, s, t);
      // grown-ups keep free gestures close and in front: wide or high arms stretch their knitwear
      const free = !Array.isArray(use) && !use.baby && use.star == null && !use.knob && !(use.toward && use.toward.baby);
      if (free && (P.name === 'daddy' || P.name === 'mommy')) {
        const lim = P.name === 'daddy' ? [0.2, 0.12] : [0.28, 0.3]; const sh = P.b[`${s}Arm`].getWorldPosition(V()); const L = P.m[s].arm;
        const v = p.clone().sub(sh).applyQuaternion(P.q.clone().invert()).divideScalar(L);
        v.x = side * min(side * v.x, lim[0]); v.y = min(v.y, lim[1]); if (v.y > -0.55) v.z = max(v.z, 0.5);
        p.copy(sh).add(v.multiplyScalar(L).applyQuaternion(P.q));
      }
      const pn = use.palm || (use.baby === 'under' ? [0, 1, 0] : [-1, 0, 0.15]);
      return { p, curl: gs.curl ?? 0.12, palm: V(side * pn[0], pn[1], pn[2]).applyQuaternion(P.q).normalize(), pole: gs.pole ? V(side * gs.pole[0], gs.pole[1], gs.pole[2]) : null };
    };
    const [H, top] = chain(keys, t, val, (x, y, w) => ({ p: x.p.lerp(y.p, w), curl: mixN(x.curl, y.curl, w), palm: x.palm.lerp(y.palm, w).normalize(), pole: w > 0.5 ? y.pole : x.pole }));
    const p = H.p; let curl = H.curl; const palm = H.palm; const pole = H.pole;
    // walking arms swing
    if (st?.walking > 0 && !top.g) p.add(V(0, 0, side * -sin(t * 7) * 0.09 * st.walking * P.H).applyQuaternion(P.q));
    // holding an ornament overrides: the palm meets its loop
    for (const own of this.ornaments) {
      if (own.who !== P.name || own.hand !== s || t <= own.take - 0.7 || t >= own.hang + 0.85) continue;
      const k = ramp(t, own.take - 0.7, own.take) * (1 - ramp(t, own.hang + 0.1, own.hang + 0.85));
      const grip = (t < own.hang ? own.m.position : this.story.slotOf(own)).clone().add(V(0, 0.008, 0));
      p.lerp(grip, k); curl = curl + (0.55 - curl) * k;
      if (k > 0.6) { const err = grip.distanceTo(P.b[`${s}Arm`].getWorldPosition(V())) - P.m[s].arm; if (err > 0.03 && abs(t - own.hang) < 0.1) this.report.push({ t: +t.toFixed(2), who: P.name, what: own.id, short: +err.toFixed(3) }); }
    }
    P.arm(s, p, { palm, curl, pole: pole || (P.name === 'daddy' ? V(side * 0.22, -0.96, -0.18) : null) }); // his elbows stay down, so the cardigan does not pull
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
      x.h.material.opacity = up * (0.34 * twinkle + 0.4 * boost); x.h.scale.setScalar(0.12 + 0.12 * boost);
    });
    L.row.forEach((r, i) => {
      const word = S.countWords[i]; const pop = t > word ? ease((t - word) / 0.3) : 0; const settle = clamp01(1 - (t - S.countEnd) / 0.5);
      const lit = ramp(t, S.switchAt + 0.3 * i, S.switchAt + 0.6 + 0.3 * i); const rest = 1 - ramp(t, S.countEnd - 0.2, S.countEnd + 1.0); // they leave after the counting, so the tree stays calm
      r.b.visible = r.cap.visible = r.h.visible = t > S.switchAt + 0.3 * i && rest > 0.02;
      const c = ['#FF5A4A', '#FFD93A', '#35DC76'][i]; r.b.material.color.set('#59503A').lerp(new THREE.Color(c), max(lit * 0.55, pop));
      r.h.material.color.set(c); r.h.material.opacity = (lit * 0.2 + pop * 0.45) * rest; r.h.scale.setScalar(0.34 * rest); r.b.scale.setScalar((1 + 0.3 * pop * settle) * rest); r.b.scale.y *= 1.15; r.cap.scale.setScalar(rest); r.cap.position.y = r.b.position.y + 0.068 * rest;
      const n = pop * settle; r.n.visible = n > 0.01; r.n.scale.setScalar(0.2 * n * (1 + 0.25 * sin(PI * clamp01((t - word) / 0.5))));
    });
    L.light.intensity = on * (1.5 + 0.1 * sin(t * 2.3));
    L.group.visible = !this.out.group.visible;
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
