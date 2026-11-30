// The family kitten for "Little by Little" Version 2 (opt-in: setting.pet). The approved Christmas Kitten is reused: its
// 46 unnamed joints are mapped here by what they move, so it can walk with planted paws, sit, curl up, look, blink,
// sleep, flick an ear and sway its tail. No sound is added: the soundtrack stays as it is.
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { measureBox } from '../three-common.js';
import { shade, TREE } from './GlowSet.js';
import DATA from './glow-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot, asin } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const clamp01 = (x) => min(1, max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const mixA = (a, b, w) => a + atan2(sin(b - a), cos(b - a)) * w;
const RAD = PI / 180;

// the joints, by what they carry (measured from the skin weights)
const BONE = { body: 'joint_09', hips: 'joint_12', torso: 'joint_14', chest: 'joint_13', neck: 'joint_34', head: 'joint_33', ear: 'joint_38', tail: ['joint_25', 'joint_24', 'joint_23', 'joint_22'] };
// leg bone → the paw bones that have to follow it (the paws hang from a separate ground joint in this rig)
const LEGS = { bl: ['joint_20', ['joint_03', 'joint_04', 'joint_18']], br: ['joint_17', ['joint_08', 'joint_15']], fr: ['joint_28', ['joint_06', 'joint_05', 'joint_26']], fl: ['joint_31', ['joint_11', 'joint_10', 'joint_29']] };

/** Where the kitten is and what it is doing, in song seconds. It stays on the front of the carpet, clear of every path. */
export function petStory() {
  const L = (n) => DATA.lines[n - 1]; const W = (n, w) => L(n).words.find((x) => x.w === w)?.start ?? L(n).start;
  const moves = [], modes = [{ t: 0, d: 0, m: 'sit' }], looks = [], hops = [];
  const go = (t0, t1, to, ry) => { moves.push({ t0, t1, to, ry }); modes.push({ t: t0 - 0.5, d: 0.5, m: 'stand' }); };
  const mode = (t, m, d = 0.8) => modes.push({ t, m, d });
  const look = (t, at, d = 0.7) => looks.push({ t, at, d });
  const toward = (from, to) => atan2(to[0] - from[0], to[1] - from[1]);
  const tree = [TREE.x, 0.7, TREE.z], top = [TREE.x, 1.8, TREE.z], cradle = [-1.75, 0.55, -0.05];
  const A = [-0.9, 0.82], B = [-1.05, 0.95], C = [0.7, 0.66], D = [1.18, 0.55], E = [-0.6, 0.5], F = [-1.34, -0.55];
  look(0, cradle, 0); look(2.0, tree); look(5.0, { head: 'daddy' }); look(7.0, cradle);
  go(7.6, 10.0, B, -2.5); mode(10.2, 'sit'); look(7.6, tree); look(10.2, { head: 'girl' }); look(10.9, { head: 'boy' }); look(11.5, cradle);
  look(L(1).start, { head: 'daddy' }); look(L(2).start, { head: 'mommy' }); look(L(3).start, tree); look(L(4).start, cradle);
  look(L(5).start, { head: 'girl' }); look(L(6).start, tree); look(L(7).start, { head: 'boy' }); look(L(8).start, top);
  look(L(9).start, { orn: 'gold1' }); look(W(10, 'silver'), { orn: 'silver1' }); look(L(11).start, { orn: 'gold2' }); look(W(11, 'low') - 0.3, { orn: 'silver2' }); look(L(12).start, tree);
  look(L(13).start, { orn: 'ball1' }); look(L(14).start, { orn: 'bow1' }); look(L(15).start, { orn: 'cane1' }); look(L(16).start, { orn: 'flake1' });
  look(L(17).start, { head: 'mommy' }); look(L(19).start, { head: 'girl' }); look(L(20).start, top);
  go(L(20).end + 0.9, L(20).end + 3.4, C, 2.75); mode(L(20).end + 3.6, 'sit'); look(L(20).end + 0.6, { head: 'daddy' });
  look(L(21).start + 0.8, tree); look(W(21, 'glow'), top, 1.1); look(L(22).start, tree); look(L(23).start + 1.6, top); look(L(24).start, cradle); look(L(25).end + 0.4, tree, 0.9);
  look(L(26).start, tree); look(L(27).start + 0.4, top, 1.0); look(L(28).start, { head: 'mommy' }); look(W(28, 'star'), { star: true });
  go(L(29).start + 0.3, L(29).start + 3.3, D, -2.1); mode(L(29).start + 3.5, 'sit'); look(L(29).start, { head: 'daddy' }); look(L(29).start + 3.5, cradle);
  look(L(30).start, { star: true }, 1.0); // it follows the star all the way to the top
  hops.push(L(33).start + 0.05);
  go(L(34).start + 2.4, L(34).start + 5.2, E, 1.95); look(L(34).start + 2.4, { head: 'girl' });
  const rub = [L(34).start + 5.5, L(34).start + 7.8];
  go(L(35).start + 1.5, L(35).start + 6.6, F, 0.75); mode(L(35).start + 6.9, 'sit'); look(L(35).start + 2, { head: 'mommy' });
  look(L(38).start, { head: 'baby' }); look(L(39).start, { head: 'mommy' }); look(L(41).start, { head: 'girl' }); look(L(42).start + 1.5, top, 1.2);
  mode(L(42).end - 1.5, 'lie', 1.7); look(L(42).end, [F[0] + 0.5, 0.1, F[1] + 0.8], 2.0);
  const sleep = L(42).end - 0.3;
  for (const k of [moves, modes, looks]) k.sort((a, b) => (a.t ?? a.t0) - (b.t ?? b.t0));
  const greet = { who: 'girl', t0: rub[0] - 0.9, t1: rub[1] - 0.3, ry: -0.75 };
  return { greet, start: A, startRy: toward(A, cradle.filter((_, i) => i !== 1)), moves, modes, looks, hops, rub, sleep, purr: sleep };
}

/** Same rule as the people: a new cue blends from wherever the earlier ones had got to. */
function chain(keys, t, value, mix) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  let j = i; while (j > 0 && t - keys[j].t < keys[j].d) j--;
  let v = value(keys[j]); for (let m = j + 1; m <= i; m++) v = mix(v, value(keys[m]), ease((t - keys[m].t) / max(1e-3, keys[m].d))); return v;
}

export class Kitten {
  constructor(gltf, height = 0.36) {
    this.H = height; this.holder = new THREE.Group(); const obj = skeletonClone(gltf.scene); this.obj = obj;
    obj.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; } });
    const box = measureBox(obj); const size = box.getSize(V()), c = box.getCenter(V());
    const fit = new THREE.Group(); obj.position.set(obj.position.x - c.x, obj.position.y - box.min.y, obj.position.z - c.z); fit.add(obj); this.scale = height / size.y; fit.scale.setScalar(this.scale); this.holder.add(fit);
    this.b = {}; this.rest = []; obj.traverse((o) => { if (o.isBone) { this.b[o.name] = o; this.rest.push([o, o.quaternion.clone(), o.position.clone()]); } });
    this.holder.updateMatrixWorld(true);
    // rest relation of every paw to its leg, and leg length (pivot → paw), all in the kitten's own frame
    this.legs = Object.fromEntries(Object.entries(LEGS).map(([k, [leg, paws]]) => { const l = this.b[leg]; const inv = l.matrixWorld.clone().invert(); const ps = paws.filter((p) => this.b[p]).map((p) => ({ bone: this.b[p], rel: inv.clone().multiply(this.b[p].matrixWorld), y: this.b[p].getWorldPosition(V()).y }));
      const pivot = l.getWorldPosition(V()); const low = min(...ps.map((p) => p.y)); return [k, { bone: l, paws: ps, len: max(0.04, pivot.y - low), restY: low }]; }));
    this.lids = this.findEyes();
    this.blob = shade(height * 1.15, height * 1.25, 0.42);
  }
  /** The blue irises are found on the model's own texture. A second copy of that texture has the eyes closed: fur over
   *  each eye and one soft lash line, painted exactly where the eye is, so it follows the face perfectly. */
  findEyes() {
    const out = []; const v = V();
    this.obj.traverse((m) => {
      const img = m.isMesh && m.material?.map?.image; const uv = m.geometry?.attributes.uv; if (!img || !uv) return;
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      const data = g.getImageData(0, 0, c.width, c.height); const px = data.data; const src = new Uint8ClampedArray(px); const flip = m.material.map.flipY;
      const pos = []; const tex = []; const found = [[], []]; const fur = [];
      for (let i = 0; i < uv.count; i++) {
        const u = ((uv.getX(i) % 1) + 1) % 1, w = flip ? 1 - uv.getY(i) : uv.getY(i); tex.push([u * c.width, w * c.height]);
        m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); pos.push(v.clone());
        const o = (min(c.height - 1, max(0, Math.floor(w * c.height))) * c.width + min(c.width - 1, max(0, Math.floor(u * c.width)))) * 4; const r = src[o], gg = src[o + 1], b = src[o + 2];
        if (v.y < this.H * 0.4) continue; if (b > r * 1.25 && b > 70 && gg > r * 1.05) found[v.x > 0 ? 0 : 1].push(v.clone()); else if (r > 120) fur.push([v.clone(), r, gg, b]);
      }
      if (found.some((e) => e.length < 6)) return;
      const eyes = found.map((pts) => { const mid = pts.reduce((t, p) => t.add(p), V()).multiplyScalar(1 / pts.length); const d = pts.map((p) => Math.hypot(p.x - mid.x, p.y - mid.y)).sort((a, b) => a - b); const R = d[Math.floor(d.length * 0.94)] * 1.42;
        const near = fur.filter(([p]) => { const k = p.distanceTo(mid); return k > R * 1.05 && k < R * 1.6 && p.z > mid.z - R * 0.4; }); const med = (j) => near.map((n) => n[j]).sort((a, b) => a - b)[Math.floor(near.length * 0.6)] ?? [0, 225, 180, 140][j];
        return { mid, R, rgb: [med(1), med(2), med(3)] }; });
      const idx = m.geometry.index; const n = idx ? idx.count : uv.count;
      for (let t = 0; t < n; t += 3) {
        const ids = [0, 1, 2].map((k) => (idx ? idx.getX(t + k) : t + k));
        for (const e of eyes) {
          if (!ids.some((i) => Math.hypot(pos[i].x - e.mid.x, pos[i].y - e.mid.y) < e.R * 1.5 && pos[i].z > e.mid.z - e.R)) continue;
          const [a, b, d] = ids.map((i) => tex[i]); const den = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1]); if (Math.abs(den) < 1e-9) continue;
          const x0 = max(0, Math.floor(min(a[0], b[0], d[0]) - 1)), x1 = min(c.width - 1, Math.ceil(max(a[0], b[0], d[0]) + 1)), y0 = max(0, Math.floor(min(a[1], b[1], d[1]) - 1)), y1 = min(c.height - 1, Math.ceil(max(a[1], b[1], d[1]) + 1));
          if ((x1 - x0) * (y1 - y0) > 120000) continue;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const l0 = ((b[1] - d[1]) * (x + 0.5 - d[0]) + (d[0] - b[0]) * (y + 0.5 - d[1])) / den, l1 = ((d[1] - a[1]) * (x + 0.5 - d[0]) + (a[0] - d[0]) * (y + 0.5 - d[1])) / den, l2 = 1 - l0 - l1;
            if (l0 < -0.08 || l1 < -0.08 || l2 < -0.08) continue;
            const qx = (pos[ids[0]].x * l0 + pos[ids[1]].x * l1 + pos[ids[2]].x * l2 - e.mid.x) / e.R, qy = (pos[ids[0]].y * l0 + pos[ids[1]].y * l1 + pos[ids[2]].y * l2 - e.mid.y) / e.R;
            const rr = Math.hypot(qx, qy * 1.04); if (rr > 1.16) continue;
            const o = (y * c.width + x) * 4; const k = rr < 0.96 ? 1 : (1.16 - rr) / 0.2; const shade_ = 1 - 0.07 * max(0, qy);
            const line = Math.abs(qy - (0.4 * qx * qx - 0.28)); const lash = Math.abs(qx) < 0.72 ? max(0, min(1, (0.085 * (1 - 0.6 * qx * qx) - line) / 0.04)) : 0;
            for (let j = 0; j < 3; j++) { const lid = e.rgb[j] * shade_; const paint = lid + ([74, 40, 30][j] - lid) * lash; px[o + j] = src[o + j] + (paint - src[o + j]) * k; }
          }
        }
      }
      g.putImageData(data, 0, 0); const closed = m.material.map.clone(); closed.source = new THREE.Source(c); closed.needsUpdate = true; out.push({ m: m.material, open: m.material.map, closed });
    });
    return out;
  }
  turn(name, x, y = 0, z = 0) { // rotate a joint in the kitten's frame (x: nose down +, y: turn left +, z: roll)
    const bone = this.b[name]; if (!bone || (!x && !y && !z)) return;
    const q = this.holder.quaternion; const wd = q.clone().multiply(Q().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))).multiply(q.clone().invert()); const pq = bone.parent.getWorldQuaternion(Q());
    bone.quaternion.premultiply(pq.clone().invert().multiply(wd).multiply(pq)); bone.updateMatrixWorld(true);
  }
  where(S, t) { // walk path: each walk starts exactly where the kitten is
    if (!this.path) { this.path = []; for (const m of S.moves) { const here = this.at(S, m.t0); const from = here.p; const D = hypot(m.to[0] - from[0], m.to[1] - from[1]); this.path.push({ t0: m.t0, t1: max(m.t1, m.t0 + D / 0.38), from, to: m.to, D, fromRy: here.ry, toRy: m.ry ?? here.ry }); } }
    return this.at(S, t);
  }
  at(S, t) {
    let s = null; for (const q of this.path) { if (q.t0 > t) break; s = q; }
    if (!s) return { p: S.start, ry: S.startRy, walk: 0, dist: 0 };
    const k = clamp01((t - s.t0) / (s.t1 - s.t0)); const e = ease(k); const p = [s.from[0] + (s.to[0] - s.from[0]) * e, s.from[1] + (s.to[1] - s.from[1]) * e];
    const heading = atan2(s.to[0] - s.from[0], s.to[1] - s.from[1]); const w = clamp01(min(k / 0.18, (1 - k) / 0.2));
    const ry = k >= 1 ? s.toRy : mixA(mixA(s.fromRy, s.toRy, ease((k - 0.75) / 0.25)), heading, s.D > 0.1 ? ease(w) : 0);
    return { p, ry, walk: s.D > 0.05 ? w : 0, dist: e * s.D };
  }
  pose(S, t, stage) {
    for (const [b, q, p] of this.rest) { b.quaternion.copy(q); b.position.copy(p); }
    const M = this.where(S, t); this.holder.position.set(M.p[0], 0.018, M.p[1]); this.holder.rotation.set(0, M.ry, 0); this.holder.updateMatrixWorld(true);
    const w = (m) => chain(S.modes, t, (k) => (k.m === m ? 1 : 0), (a, b, k) => a + (b - a) * k);
    const walking = M.walk; const sit = w('sit') * (1 - walking), lie = w('lie') * (1 - walking);
    const H = this.scale; // model units → metres
    // body: sitting tips the chest up over folded back legs; lying lowers everything and stretches the legs forward
    const tip = -34 * RAD * sit;
    this.turn(BONE.body, tip, lie * 12 * RAD);
    const drop = (sit * 0.075 + lie * 0.095) / 1; const body = this.b[BONE.body];
    if (body && drop) { const wp = body.getWorldPosition(V()); wp.y -= drop * H; body.position.copy(body.parent.worldToLocal(wp)); body.updateMatrixWorld(true); }
    // walking: diagonal pairs; a paw on the ground moves backwards exactly as fast as the body moves forward
    const stride = 0.085 * H; const phase = M.dist / (stride * 2);
    const lift = {};
    for (const [k, leg] of Object.entries(this.legs)) {
      const back = k[0] === 'b'; const off = k === 'bl' || k === 'fr' ? 0 : 0.5; const u = ((phase + off) % 1 + 1) % 1;
      const z = u < 0.5 ? 0.5 - u * 2 : -0.5 + (u - 0.5) * 2; const swing = u >= 0.5 ? sin((u - 0.5) * 2 * PI) : 0;
      const step = asin(max(-0.8, min(0.8, -(z * stride) / max(0.03, leg.len * H)))) * walking;
      lift[k] = max(0, swing) * walking * 0.018 * H;
      const fold = back ? sit * (-76 * RAD - tip) + lie * -80 * RAD : sit * -tip + lie * -78 * RAD;
      this.turn(leg.bone.name, step + fold);
    }
    // breathing, and the soft bob of walking
    const breath = sin(t * (lie > 0.5 ? 1.9 : 2.6)); const tor = this.b[BONE.torso]; if (tor) { const k = 1 + 0.018 * breath; tor.scale.set(k, k, 1); }
    if (walking && body) { body.position.y += 0; this.holder.position.y += abs(sin(phase * 2 * PI)) * 0.006 * walking; }
    // head: follows what interests it, never further than a cat's neck goes
    const angles = (at) => {
      let p = null; if (Array.isArray(at)) p = V(...at); else if (at.head) p = stage.actors[at.head].headPoint(); else if (at.orn) p = stage.ornaments.find((o) => o.id === at.orn)?.m.position.clone(); else if (at.star) p = stage.star.position.clone();
      if (!p) return [0, 0];
      const d = p.sub(this.holder.position.clone().add(V(0, this.H * 0.72, 0))).applyQuaternion(this.holder.quaternion.clone().invert());
      const raw = atan2(d.x, d.z); const keep = 1 - ease((abs(raw) - 1.9) / 0.9);
      return [max(-1.05, min(1.05, raw)) * keep, max(-0.62, min(0.35, -atan2(d.y, max(0.25, hypot(d.x, d.z))))) * keep];
    };
    const [yaw, pitch] = chain(S.looks, t, (k) => angles(k.at), (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    const asleep = ease((t - S.sleep) / 1.6); const rubbing = S.rub && t > S.rub[0] && t < S.rub[1] ? ease(min(1, (t - S.rub[0]) / 0.6, (S.rub[1] - t) / 0.6)) : 0;
    const tiltBell = [DATA.lines[8].start, DATA.lines[9].start].reduce((v, a) => max(v, ease(min(1, (t - a - 0.8) / 0.5, (a + 2.1 - t) / 0.5))), 0);
    const nose = -tip * 0.75; // keep the face level while sitting
    this.turn(BONE.neck, nose * 0.4 + pitch * 0.45 * (1 - asleep), yaw * 0.45 * (1 - asleep), 0);
    this.turn(BONE.head, nose * 0.4 + pitch * 0.5 * (1 - asleep) + asleep * 24 * RAD, yaw * 0.5 * (1 - asleep) + asleep * 18 * RAD, (tiltBell * 14 + asleep * 10 + rubbing * sin(t * 3.2) * 14) * RAD);
    if (rubbing) { // lean in until the side of the head meets the toddler's shin, and stroke along it
      this.turn(BONE.torso, 0, sin(t * 2.4) * 6 * rubbing * RAD); this.holder.updateMatrixWorld(true);
      const head = this.b[BONE.head].getWorldPosition(V()); const girl = stage.actors[S.greet.who];
      const shins = [girl.b.lShin, girl.b.rShin].map((b) => b.getWorldPosition(V())).sort((a, b) => hypot(a.x - head.x, a.z - head.z) - hypot(b.x - head.x, b.z - head.z));
      const dx = shins[0].x - head.x, dz = shins[0].z - head.z; const d = hypot(dx, dz) || 1; const reach = max(0, d - this.H * 0.27 - 0.012 * (1 + sin(t * 2.4)));
      this.holder.position.x += (dx / d) * reach * rubbing; this.holder.position.z += (dz / d) * reach * rubbing; this.rubGap = d - reach - this.H * 0.27;
    }
    // one ear flicks now and then; the tail sways, lifts when walking, and wraps round when curled up
    this.turn(BONE.ear, 0, 0, max(0, sin(t * 1.17 + 0.4)) ** 14 * sin(t * 21) * 0.32 * (1 - asleep));
    BONE.tail.forEach((n, i) => this.turn(n, (i === 0 ? walking * -18 : 0) * RAD, (sin(t * (walking ? 3.4 : 1.5) - i * 0.8) * (walking ? 7 : 9) * (1 - asleep) * (1 - lie * 0.7) + lie * 24) * RAD, 0));
    // a happy little hop
    for (const h of S.hops) { const k = (t - h) / 0.6; if (k > 0 && k < 1) { this.holder.position.y += sin(PI * k) * 0.07; this.turn(BONE.body, -12 * sin(PI * k) * RAD); } }
    // paws follow their legs (they hang from a different joint in this rig), then lift on the swing
    this.holder.updateMatrixWorld(true);
    for (const [k, leg] of Object.entries(this.legs)) for (const p of leg.paws) {
      const m = leg.bone.matrixWorld.clone().multiply(p.rel); if (lift[k]) m.elements[13] += lift[k];
      const local = p.bone.parent.matrixWorld.clone().invert().multiply(m); local.decompose(p.bone.position, p.bone.quaternion, p.bone.scale); p.bone.updateMatrixWorld(true);
    }
    // never below the floor
    let low = Infinity; const v = V(); for (const leg of Object.values(this.legs)) for (const p of leg.paws) low = min(low, p.bone.getWorldPosition(v).y - p.y * 1); // p.y: height of this paw joint in the rest pose
    if (low < 0.018) this.holder.position.y += 0.018 - low;
    // blinks (every third one slow and contented), eyes closed asleep
    const n = Math.floor((t + 1.1) / 3.4), kk = t + 1.1 - n * 3.4; const shut = t >= S.sleep + 0.6 || (kk > 2.9 && kk < (n % 3 === 2 ? 3.36 : 3.06));
    for (const l of this.lids) l.m.map = shut ? l.closed : l.open;
    this.blob.position.set(this.holder.position.x, 0.0165, this.holder.position.z); this.blob.rotation.z = -M.ry;
    this.walking = walking;
  }
}
