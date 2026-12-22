// Episode 66: Hazel the donkey (lies all film, DK), the lamb and three ewes (ep 63 sheep rig), Biscuit (ep 61 pup2) and two doves.
// The lamb / ewe / pup / dove posers of the delivered films are imported and only driven here (never edited). Hazel's lying pose is new
// (untested; v1 is its first review). Pure in song time.
import * as THREE from 'three';
import { Actor } from './Roof45Rig.js';
import { Sheep63Animal } from './Sheep63Animal.js';
import { posePet, PetPath, Doves61 } from './Manger61Pets.js';
import { hayMound, HAY_BED } from './Silent66Tex.js';

const { max, min, sin, cos, PI, atan2, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, i = 0.4, o = 0.5) => mj((t - a) / i) * (1 - mj((t - b) / o));
const D = PI / 180;

// ------------------------------------------------------------------ Hazel
const DONKEY = [-3.0, -1.9, 100];
/** joint pitch (rad, + = the limb below swings back) of the lying donkey: forelegs folded under the chest, hind legs under the hips */
const LIE = { FrontUp: -1.05, FrontLo: -0.74, FrontCan: 2.55, FrontHoof: 0.15, RearThigh: -1.11, RearShin: 2.75, RearCan: -0.87, RearHoof: 0.5 };
class Donkey {
  constructor(scene, ground, bedRoot) {
    this.A = new Actor(scene, 'hazel'); this.holder = this.A.holder; this.ground = ground; this.holder.scale.setScalar(0.92);
    // she rests on the hay bed: seated by the underside of her barrel (not by a hoof or the tail), 2 cm into the hay
    this.drop = 0; this.pose(0); const skin = this.skin();
    let belly = 9; for (const q of skin) if (q.body) belly = min(belly, q.y);
    this.drop = belly - ground(DONKEY[0], DONKEY[1]) - (HAY_BED.h - 0.02); this.pose(0);
    // the bed is shaped round her: pressed under the body, bunched up against it
    const C = 0.025, under = new Map(); const key = (x, z) => `${Math.floor(x / C)},${Math.floor(z / C)}`;
    for (const q of this.skin()) { const k = key(q.x, q.z); if (!under.has(k) || q.y < under.get(k)) under.set(k, q.y); }
    const over = (x, z) => { let y = under.get(key(x, z)) ?? null; if (y != null) return y; for (const dx of [-C, 0, C]) for (const dz of [-C, 0, C]) { const v = under.get(key(x + dx, z + dz)); if (v != null && (y == null || v < y)) y = v; } return y; };
    this.bed = hayMound({ ...HAY_BED, seed: 6741, n: 1100, over, name: 'silent66_hayBed' }); bedRoot.add(this.bed.group);
  }
  /** posed skin points in the world; body = the barrel (hips, spine, chest) */
  skin() {
    const out = []; const p = V(); this.holder.updateMatrixWorld(true);
    this.holder.traverse((o) => { if (!o.isSkinnedMesh) return; o.skeleton.update(); const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
      for (let i = 0; i < o.geometry.attributes.position.count; i++) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); out.push({ x: p.x, y: p.y, z: p.z, body: /^(Hips|Spine|Chest)/.test(o.skeleton.bones[si.getComponent(i, k)].name) }); } });
    return out;
  }
  pose(t) {
    const [x, z, h] = DONKEY; const A = this.A; A.place(V(x, this.ground(x, z) - (this.drop || 0), z), h * D, 0, 0.92);
    for (const [bone, a] of Object.entries(LIE)) for (const [s, m] of [['L', 1], ['R', -1]]) if (A.b[bone + s]) A.turn(bone + s, a + (bone.startsWith('Front') ? 0.04 * m : 0.06 * m), 0, /Thigh|Up/.test(bone) ? m * 0.1 : 0);
    // head: up and watching; lifts toward Glory 20.5; head down to sleep at 44; a nose-down look at the baby 123-126
    const look = win(t, 26.6, 30.6, 1.0, 1.2); const down = mj((t - 40.6) / 2.2) * (1 - mj((t - 99) / 0.1));
    const sleepy = win(t, 147, 200, 2, 1); const nose = win(t, 119.2, 122.6, 1.0, 1.2);
    A.turn('Neck', 0.1 + 0.55 * down - 0.12 * look + 0.22 * nose + 0.3 * sleepy + 0.015 * sin(t * 1.1), 0.3 * look + 0.12 * sin(t * 0.21), 0);
    A.turn('Head', 0.05 + 0.35 * down + 0.15 * nose, 0.18 * look, 0.05 * sin(t * 0.33));
    const flick = (c) => win(t, c, c + 0.1, 0.08, 0.25);
    A.turn('EarL', 0, 0, 0.35 * (flick(3.1) + flick(30.6) + flick(66) + flick(101) + flick(133.9)) + 0.04 * sin(t * 0.7)); A.turn('EarR', 0, 0, -0.3 * (flick(18.7) + flick(33.4) + flick(117.4) + flick(139)) - 0.04 * sin(t * 0.9));
    A.turn('Tail1', 0.6, 0.18 * sin(t * 0.8) * win(t, 30, 37, 1, 1), 0); A.turn('Tail4', 0.35, 0, 0); // the tail lies curled on the hay
    const blink = (((t + 1.3) % 4.7) < 0.22 ? 1 : 0); const shut = max(blink, down * 0.95, sleepy * 0.7, 0.55 * win(t, 30.5, 36, 0.6, 0.6));
    for (const m of A.morphs) { const d = m.morphTargetDictionary, I = m.morphTargetInfluences; if ('blinkL' in d) I[d.blinkL] = shut; if ('blinkR' in d) I[d.blinkR] = shut; if ('breathe' in d) I[d.breathe] = 0.5 - 0.5 * cos(2 * PI * t / 3.6); }
    this.holder.updateMatrixWorld(true);
  }
  /** top of the neck, where Joseph strokes */
  neckPoint() { const a = this.A.pos('Neck'), b = this.A.pos('Head'); return a.lerp(b, 0.3).add(V(0, 0.11, 0)); }
  headPoint() { return this.A.pos('Head').add(V(0, 0.08, 0)); }
}

// ------------------------------------------------------------------ piecewise walks: [t0, t1, [x, z], [x, z]] (teleports only between cuts)
function track(start, segs, t) {
  let x = start[0], z = start[1], h = start[2] * D, dist = 0, speed = 0;
  for (const [a, b, p0, p1] of segs) {
    if (t < a) break; const len = hypot(p1[0] - p0[0], p1[1] - p0[1]); const u = clamp((t - a) / (b - a)); const k = u * u * (3 - 2 * u) * 0.4 + u * 0.6;
    x = p0[0] + (p1[0] - p0[0]) * k; z = p0[1] + (p1[1] - p0[1]) * k; if (len > 0.02) h = atan2(p1[0] - p0[0], p1[1] - p0[1]); dist += len * k; speed = t < b ? len / (b - a) : 0;
  }
  return { x, z, heading: h, dist, speed };
}
const LAMB = { start: [15.47, -22.7, -75], segs: [[80.9, 82.2, [15.47, -22.7], [14.6, -22.1]], [86.3, 91.0, [13.9, -21.6], [12.3, -20.4]], [91.0, 94.1, [9.1, -16.3], [8.1, -13.9]], [94.1, 99.0, [6.6, -11.4], [5.9, -9.6]],
  [103.1, 106.4, [2.9, -0.9], [1.4, 1.6]], [106.8, 110.5, [1.4, 1.6], [0.9, 1.9]]] };
const BISCUIT = { start: [14.9, -21.0, -100], segs: [[80.7, 81.7, [14.9, -21.0], [13.6, -21.6]], [86.3, 91.0, [13.6, -21.6], [11.9, -20.1]], [91.0, 94.1, [8.9, -15.9], [7.8, -13.5]],
  [94.1, 99.0, [6.3, -11.0], [5.6, -9.2]], [103.1, 106.4, [3.1, -0.2], [2.0, 1.9]], [106.8, 110.5, [2.0, 1.9], [1.9, 2.3]]] };

class Doves66 extends Doves61 {
  constructor() { super({ perches: [[0.3, 2.72, -0.6, 70], [0.5, 2.72, 0.1, 110]], circle: null }); }
  where(i, t) {
    const [px, py, pz, hd] = this.perches[i]; const p1 = V(px, py, pz); const t0 = 2.0 + 0.35 * i, t1 = 4.6 + 0.35 * i;
    if (t >= t1) return { p: p1, yaw: hd * D, fly: 0, speed: 0, flare: win(t, t1 - 0.6, t1 + 0.2, 0.2, 0.3) };
    const p0 = V(px + 3.4, py + 1.1, pz + 1.2 - 2 * i); const at = (tt) => { const k = mj((tt - t0) / (t1 - t0)); const q = p0.clone().lerp(p1, k); q.y += sin(PI * k) * 0.25; return q; };
    const p = at(t), q = at(t + 0.04);
    return { p, yaw: atan2(q.x - p.x || -1, q.z - p.z), fly: 1 - mj((t - (t1 - 0.25)) / 0.25), speed: p.distanceTo(q) / 0.04, flare: win(t, t1 - 0.6, t1 + 0.2, 0.2, 0.3) };
  }
}

export class Silent66Animals {
  static async create({ load, ground }) {
    const s = new Silent66Animals(); s.ground = ground; s.group = new THREE.Group(); s.group.name = 'silent66_animals';
    const bedRoot = new THREE.Group(); s.donkey = new Donkey(await load('episode-66-cast/j/hazel'), ground, bedRoot); s.group.add(s.donkey.holder, bedRoot);
    s.lamb = await Sheep63Animal.create('lamb', load, { seedOff: 3 }); s.group.add(s.lamb.group);
    s.ewes = []; for (const [x, z, h] of [[16.6, -20.5, -80], [17.3, -21.7, -40], [9.2, -24.2, 70]]) { const e = await Sheep63Animal.create('flock', load, { seedOff: s.ewes.length * 11 + 5 }); e.at = [x, z, h]; s.ewes.push(e); s.group.add(e.group); }
    s.dog = new Actor(await load('episode-61-cast/pup2'), 'biscuit'); s.group.add(s.dog.holder);
    s.doves = new Doves66(); s.group.add(s.doves.group);
    return s;
  }
  pose(t) {
    this.donkey.pose(t);
    const g = (x, z) => this.ground(x, z);
    // the sheep poser asks for the ground with an incomplete foot offset (NaN) on some calls: answer with the ground under the animal
    const under = (px, pz) => (x, z) => (Number.isFinite(x) && Number.isFinite(z) ? this.ground(x, z) : this.ground(px, pz));
    const L = track(LAMB.start, LAMB.segs, t); const lambDown = max(1 - mj((t - 80.6) / 1.4), mj((t - 110.6) / 2.0));
    this.lamb.setState({ x: L.x, z: L.z, heading: L.heading, speed: L.speed, walk: L.dist, gait: 'walk', ground: under(L.x, L.z), look: null, rest: lambDown, eyes: t < 80 ? win(t, 53.5, 80, 0.8, 1) * 0.9 : t > 126 && t < 133 ? 0.3 : t > 112 ? 0.6 : 1, flickAt: t > 3.1 && t < 6 ? 3.1 : 66.5 });
    this.lamb.pose63(t, {});
    this.ewes.forEach((e, i) => { const [x, z, h] = e.at; const up = i === 2 ? win(t, 88, 91.5, 0.8, 1) : 0; e.setState({ x, z, heading: h * D, speed: 0, walk: 0, ground: under(x, z), look: t > 59.3 && t < 63.6 ? V(13.9, 3.9, -19.7) : null, rest: 1, eyes: max(up, win(t, 59.5, 76, 0.6, 2) * 0.8), headDip: null }); e.pose63(t, {}); });
    const B = track(BISCUIT.start, BISCUIT.segs, t); const lie = max(1 - mj((t - 80.6) / 0.9), mj((t - 110.8) / 1.8));
    const sky = V(-30, 18, 4); const k = clamp(B.speed / 0.15);
    let walk = null;
    if (k > 0.001) walk = { g: B.dist, dist: B.dist, k, path: { atGait: (gg) => { // the pose at gait coordinate gg, on the segment being walked
      const now = BISCUIT.segs.filter((q) => t >= q[0]).at(-1); const [, , p0, p1] = now; const len = hypot(p1[0] - p0[0], p1[1] - p0[1]); const d = gg - (B.dist - hypot(B.x - p0[0], B.z - p0[1])); const u = d / max(1e-4, len);
      return { x: p0[0] + (p1[0] - p0[0]) * u, z: p0[1] + (p1[1] - p0[1]) * u, heading: B.heading }; } } };
    posePet(this.dog, { kind: 'dog', x: B.x, z: B.z, heading: B.heading, walk, lie, lookW: 0.6, look: t > 53 && t < 80 ? (t < 70 ? V(13.9, 3.7, -19.7) : sky) : null,
      wag: 0.2 + 0.7 * max(win(t, 54, 57, 0.4, 1), win(t, 73, 76, 0.4, 1)), eyes: t < 53 ? 0 : t > 115 && t < 140 ? 0.7 : t > 141 ? 0.15 : 1, flick: 53.0, headDown: (1 - mj((t - 52.8) / 0.8)) + 0.5 * mj((t - 140) / 3), bpm: [[0, 18]] }, t, g, 0.42, 4);
    this.doves.group.visible = t < 49.9 || t > 99;
    this.doves.pose(t, { coo: (tt) => win(tt, 9.5, 10.6, 0.3, 0.4) });
    this.group.updateMatrixWorld(true);
  }
}
void PetPath;
