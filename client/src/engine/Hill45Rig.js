// Episode 45 v2 "The House in the Hill": natural people (our MPFB builder) posed as a pure function of song time.
// Walking plants each foot on the ground (no sliding, no hops); every frame starts from the bind pose.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Actor, V } from './Roof45Rig.js';

const { PI, sin, min, max, abs, floor, atan2, hypot, sqrt } = Math;
export const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export const ease = (x) => { const c = clamp(x); return c * c * c * (c * (c * 6 - 15) + 10); };
export const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
export const pulse = (t, a, b, edge = 0.4) => ramp(t, a, a + edge) * (1 - ramp(t, b - edge, b));
export const lerp = (a, b, k) => a + (b - a) * k;
export const D2R = PI / 180;
export const track = (keys) => (t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ramp(t, keys[i - 1][0], keys[i][0]));
  return keys[keys.length - 1][1];
};
const wrap = (a) => atan2(sin(a), Math.cos(a));
const Q = () => new THREE.Quaternion();

// ------------------------------------------------------------------ a character's journey
/** walks: [{a, b, pts:[[x,y,z],...]}] (a to b seconds along the polyline). faces: [[t, degrees, dur?]] heading while standing. */
export class Journey {
  constructor(start, walks, faces) {
    this.start = V(...start); this.faces = faces;
    let from = this.start.clone();
    this.walks = walks.map((w) => {
      if (w.jump) from = V(...w.jump); // a re-mark hidden by a cut or a wall
      const pts = [from, ...w.pts.map((p) => V(...p))];
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
      from = pts[pts.length - 1].clone();
      return { a: w.a, b: w.b, pts, cum, len: cum[cum.length - 1], jump: w.jump };
    });
  }

  static along(w, s) {
    const c = clamp(s, 0, w.len);
    let i = 1; while (i < w.cum.length - 1 && w.cum[i] < c) i++;
    const k = (c - w.cum[i - 1]) / max(1e-5, w.cum[i] - w.cum[i - 1]);
    return w.pts[i - 1].clone().lerp(w.pts[i], k);
  }

  static tangent(w, s) {
    const d = Journey.along(w, min(w.len, s + 0.45)).sub(Journey.along(w, max(0, s - 0.45)));
    return atan2(d.x, d.z);
  }

  faceAt(t) {
    let h = this.faces[0][1] * D2R;
    for (let i = 1; i < this.faces.length; i++) {
      let [at, deg, dur = 1.0] = this.faces[i];
      if (t <= at) break;
      const d = wrap(deg * D2R - h);
      if (dur >= 0.05) dur = max(dur, abs(d) / (95 * D2R)); // under 0.05: a re-mark hidden by a cut
      h += d * ramp(t, at, at + dur);
    }
    return h;
  }

  /** position, heading and, while walking, the distance travelled */
  at(t) {
    let p = this.start.clone(); let walk = null; let w = null; let last = null;
    for (const x of this.walks) {
      if (t < x.a) { if (x.jump && t >= x.a - 0.01) p = V(...x.jump); break; }
      last = x;
      if (t >= x.b) { p = x.pts[x.pts.length - 1].clone(); continue; }
      w = x; break;
    }
    let heading = this.faceAt(t);
    if (w) {
      const u = (t - w.a) / (w.b - w.a);
      // ease in and out over a third of a second each, even pace between
      const e = min(0.45, 0.45 / (w.b - w.a));
      const k = u < e ? u * u / (2 * e * (1 - e)) : u > 1 - e ? 1 - (1 - u) ** 2 / (2 * e * (1 - e)) : (u - e / 2) / (1 - e);
      const s = w.len * k;
      p = Journey.along(w, s);
      const th = Journey.tangent(w, s);
      // walks that run on from one another keep one heading across the join; a hidden re-mark never turns
      const i = this.walks.indexOf(w); const prv = this.walks[i - 1]; const nxt = this.walks[i + 1];
      const before = prv && !w.jump && w.a - prv.b < 0.25 ? Journey.tangent(w, 0) : this.faceAt(w.a);
      const after = nxt && nxt.a - w.b < 0.25 ? (nxt.jump ? Journey.tangent(w, w.len) : Journey.tangent(nxt, 0)) : this.faceAt(w.b + 0.3);
      const dIn = clamp(abs(wrap(Journey.tangent(w, 0) - before)) / (110 * D2R), 0.5, 1.3); const dOut = clamp(abs(wrap(after - Journey.tangent(w, w.len))) / (110 * D2R), 0.7, 1.3);
      const turnIn = ramp(t, w.a - 0.05, w.a + dIn); const turnOut = ramp(t, w.b - dOut * 0.65, w.b + dOut * 0.35);
      heading = before + wrap(th - before) * turnIn;
      heading += wrap(after - heading) * turnOut;
      if (w.len < 0.45) heading = this.faceAt(t); // a side step keeps the body where it faces
      walk = { w, s };
    } else if (last && t < last.b + 0.46 && last.len >= 0.45 && !this.walks[this.walks.indexOf(last) + 1]?.jump) {
      const th = Journey.tangent(last, last.len);
      const after = this.faceAt(last.b + 0.3);
      const dOut = clamp(abs(wrap(after - th)) / (110 * D2R), 0.7, 1.3);
      const k = ramp(t, last.b - dOut * 0.65, last.b + dOut * 0.35);
      heading = th + wrap(after - th) * k;
    }
    return { p, heading, walk };
  }

  /** footfalls: the stance foot stays where it was planted, the other swings to the next print */
  static feet(walk, step, lateral) {
    const { w, s } = walk;
    const n = max(1, Math.round(w.len / step)); const L = w.len / n;
    const print = (k, side) => {
      const d = k <= 0 ? 0 : clamp((k + 0.4) * L, 0, w.len); // the standing foot stays near under the hips
      const th = Journey.tangent(w, d);
      return Journey.along(w, d).add(V(Math.cos(th) * side * lateral, 0, -sin(th) * side * lateral));
    };
    const x = s / L; const i = min(n, floor(x)); const u = clamp(x - i);
    // step i -> i+1: the foot with parity (i+1) swings from print i-1 to i+1, the other stands on print i
    const res = {};
    for (const [name, side, parity] of [['Left', 1, 0], ['Right', -1, 1]]) {
      const swinging = (i + 1) % 2 === parity && i < n;
      if (swinging) {
        const p = print(max(0, i - 1), side).lerp(print(i + 1, side), ease(u));
        res[name] = { p, lift: sin(PI * u) };
      } else {
        const k = i % 2 === parity ? i : min(n, i + 1);
        res[name] = { p: print(i >= n ? n : k, side), lift: 0 };
      }
    }
    res.phase = x * PI; res.swing = sin(x * PI); res.u = u;
    return res;
  }
}

// ------------------------------------------------------------------ the people
export class Person extends Actor {
  static async make(url, name, height, style) {
    const g = await loadGLTF(url);
    const a = new Person(clone(g.scene), name);
    a.k = height / a.H; a.height = height; a.style = style;
    const R = a.restPos;
    a.ankle = R.LeftFoot.y * a.k; a.hipY = R.Hips.y * a.k; a.hipX = abs(R.LeftUpLeg.x) * a.k;
    a.shoulderY = R.LeftArm.y * a.k; a.shoulderX = abs(R.LeftArm.x) * a.k;
    a.arm = (R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand)) * a.k;
    a.obj.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) { if (/tongue/i.test(m.name)) m.color.setScalar(0.45); if (/[.]body$/.test(m.name) && name === 'santa') m.color.setRGB(0.93, 0.97, 1.06); m.metalness = /brass|iron|gold|buckle/i.test(m.name) ? 0.85 : 0; if (/skin|young_|old_|middle/i.test(m.name)) m.roughness = max(m.roughness, 0.58); }
    });
    return a;
  }

  headPoint() { const p = this.pos('Head'); p.y += 0.062 * this.H * this.k; return p; }

  /** head and neck toward a world point */
  gaze(target, k = 1) {
    if (!target || k <= 0) return;
    const head = this.b.Head; const p = this.headPoint();
    const d = target.clone().sub(p).applyQuaternion(this.hq.clone().invert());
    const raw = atan2(d.x, d.z);
    k *= 1 - clamp((abs(raw) - 1.8) / 1.0);
    k *= clamp((hypot(d.x, d.z) - 0.1) / 0.35);
    if (k <= 0) return;
    const yaw = clamp(raw, -1.05, 1.05) * k; const pitch = clamp(-atan2(d.y, sqrt(d.x * d.x + d.z * d.z)), -0.42, 0.45) * k;
    const cur = V(0, 0, 1).applyQuaternion(head.getWorldQuaternion(Q()).multiply(this.restQ.Head.clone().invert())).applyQuaternion(this.hq.clone().invert());
    const cy = atan2(cur.x, cur.z); const cp = -atan2(cur.y, hypot(cur.x, cur.z));
    this.turn('Neck', (pitch - cp * k) * 0.4, (yaw - cy * k) * 0.42, 0);
    this.turn('Head', (pitch - cp * k) * 0.6, (yaw - cy * k) * 0.58, 0);
  }

  /** curl the fingers: 0 open, 1 fist */
  grip(side, amount) {
    const s = side === 'Left' ? 1 : -1;
    for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (let j = 1; j <= 3; j++) {
      const bone = this.b[`${side}Hand${f}${j}`]; const next = this.b[`${side}Hand${f}${j + 1}`];
      if (!bone || !next) continue;
      const dir = next.getWorldPosition(V()).sub(bone.getWorldPosition(V())).normalize();
      // curl toward the palm: the axis is across the hand
      const palmDown = this.dir(0, -1, 0).multiplyScalar(0.4).add(this.dir(-s, 0, 0)).normalize();
      const axis = dir.clone().cross(palmDown).normalize();
      this.worldTurn(bone, Q().setFromAxisAngle(axis, amount * (j === 1 ? 0.75 : 0.9)));
    }
  }
}

export { V, Actor };
