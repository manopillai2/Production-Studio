// Episode 65 "O Holy Night": the awake baby (baby65.glb, a node rig: CAST.md "baby65"). Pure in song time: breath, lids, eyes, head roll,
// mouth, the peeking hand (move, grasp round the flower stem, wave) and a soft kick. No mouth movement is tied to the song.
import * as THREE from 'three';

const { max, min, sin, atan2, hypot, sqrt, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const wins = (t, L, ei, eo) => L.reduce((m, [a, b]) => max(m, win(t, a, b, ei, eo)), 0);

/** the baby's origin on the crib nest (underside), head toward -x. 8 cm west of the set's slot so Kai's flower can reach the hand */
export const BABY_POS = [3.17, 0.62, -4.9];
export const BABY_HEAD_POS = [2.9, 0.69, -4.9];
const LOOKS = [[0, null], [93.5, 'mary'], [99.6, 'joseph'], [101.5, 'mary'], [124.0, 'mama'], [126.5, 'mira'], [130, null], [146.5, 'melchior'], [154.0, 'caspar'], [156.5, 'balthazar'], [158.5, 'caspar'], [160.5, 'melchior'], [161.8, 'mira'],
  [164.7, 'kai'], [177, 'mary'], [180.9, 'kai'], [184.0, 'lens'], [185.6, 'kai'], [192.8, 'prop:strawStar'], [196.8, 'prop:starFlower'], [205.0, 'kai'], [212, 'mary'], [231.5, 'joseph'], [236, 'mary'], [248.8, 'tobi'], [258, 'mary'], [262.9, 'star'], [270, 'kai'], [280, 'mary'], [295.6, 'kai']];
export const BABY_SMILE = [[45.9, 47.6], [126.5, 129], [154.8, 156.4], [161.8, 164.5], [181.6, 187], [199.8, 204], [205.0, 209], [231.5, 233], [248.9, 253], [266, 269.5], [296, 299.5]];
const YAWN = [[95.55, 96.65]];
const COO = [[193.2, 194.6]];
export const GRASP = [204.2, 205.2];
export const WAVES = [[161.9, 163.2], [266.0, 269.3], [296.0, 298.6]];
const HANDOUT = [[99.8, 101.4], [124.5, 127], [161.6, 163.6], [199.6, 209.5], [248.6, 254], [265.6, 270], [295.6, 299]];

export class Holy65Baby {
  constructor(model) {
    this.group = new THREE.Group(); this.group.name = 'holy65_baby'; this.group.add(model); this.group.position.set(...BABY_POS);
    this.n = {}; this.morphs = []; model.traverse((o) => { if (o.name) this.n[o.name] = o; if (o.isMesh) { o.castShadow = true; o.receiveShadow = !o.morphTargetDictionary && !/Head|Nose|Skin/.test(o.name); if (o.morphTargetDictionary) this.morphs.push(o); } });
    this.base = Object.fromEntries(Object.entries(this.n).map(([k, o]) => [k, { p: o.position.clone(), q: o.quaternion.clone(), r: o.rotation.clone() }]));
    this.headPoint = V(...BABY_HEAD_POS);
  }
  morph(name, v) { for (const m of this.morphs) { const i = m.morphTargetDictionary[name]; if (i != null) m.morphTargetInfluences[i] = clamp(v); } }
  /** where the peeking hand's stem grip is (world) */
  gripPoint(far = false) { this.group.updateMatrixWorld(true); const o = this.n[far ? 'GripStem_far' : 'GripStem']; return o ? o.getWorldPosition(V()) : V(...BABY_POS).add(V(-0.05, 0.17, 0.07)); }
  state(t) {
    const awake = mj((t - 92.9) / 0.8); const yawn = wins(t, YAWN, 0.35, 0.4); const smile = wins(t, BABY_SMILE, 0.5, 0.7); const bliss = win(t, 205.0, 206.1, 0.35, 0.4);
    let blink = 0; for (let k = 0, at = 94.6; at < 312; k++, at += 3.1 + 1.7 * ((k * 7) % 5) / 4) blink = max(blink, win(t, at, at + 0.06, 0.09, 0.13));
    blink = max(blink, win(t, 224.9, 225.4, 0.3, 0.4), win(t, 226.4, 226.8, 0.3, 0.4)); // drowsy blinks on "peace"
    const flutter = win(t, 77.0, 77.35, 0.25, 0.4) * 0.25 + win(t, 42.0, 42.3, 0.3, 0.5) * 0.12;
    const open = clamp(max(flutter, awake * (1 - blink) * (1 - 0.7 * yawn) * (1 - 0.85 * bliss)));
    return { open, smile: max(smile, 0.25 * (1 - awake)), yawn, coo: wins(t, COO, 0.3, 0.4), breathe: 0.5 + 0.5 * sin(2 * PI * t * (awake > 0.5 ? 40 : 34) / 60), kick: wins(t, [[13.0, 13.5], [55.0, 55.6], [118, 118.7], [199.5, 201], [266.4, 268.6]], 0.3, 0.4) };
  }
  /** look(target, t) -> world Vector3 | null, supplied by the stage */
  pose(t, look) {
    const n = this.n, B = this.base, s = this.state(t); const reset = (o) => { if (n[o]) { n[o].position.copy(B[o].p); n[o].quaternion.copy(B[o].q); } };
    // where it looks: blend of the last two look keys
    const head = V(...BABY_HEAD_POS); let prev = null, cur = null, at = 0; for (const [a, name] of LOOKS) { if (t < a) break; prev = cur; cur = name; at = a; }
    const angles = (name) => { const p = name && look(name, t); if (!p) return { roll: 1.0, yaw: 0, pitch: 0 }; const d = p.clone().sub(head); const roll = clamp(atan2(d.z, max(0.15, d.y)) * 0.8 + 0.25, -0.45, 1.44); return { roll, x: d.x, y: d.y, z: d.z }; };
    const a = angles(prev), b = angles(cur), k = mj((t - at) / 0.9); const roll = a.roll + (b.roll - a.roll) * k;
    if (n.Head) { n.Head.rotation.x = roll + 0.03 * sin(t * 0.83); }
    // eyes: +x of the head (feet side) / across; within 0.25 rad
    const eye = (q) => { if (q.x == null) return [0, 0]; const L = hypot(q.x, q.y, q.z) || 1; const up = V(0, sin(PI / 2 - roll), sin(roll)); const fy = q.y / L, fz = q.z / L; const side = fy * -sin(roll) + fz * Math.cos(roll); void up; return [clamp(-side * 0.5, -0.25, 0.25), clamp(q.x / L * 0.35, -0.25, 0.25)]; };
    const ea = eye(a), eb = eye(b); const ex = ea[0] + (eb[0] - ea[0]) * k, ey = ea[1] + (eb[1] - ea[1]) * k;
    for (const side of ['L', 'R']) {
      const lid = n[`Eyelid${side}`], low = n[`LowerLid${side}`], ball = n[`EyeBall${side}`];
      if (lid) lid.rotation.x = -1.45 * s.open;
      if (low) low.rotation.x = 1.25 - 0.75 * s.smile;
      if (ball) { ball.rotation.x = ex; ball.rotation.y = ey; }
    }
    this.morph('smile', s.smile * 0.9); this.morph('yawn', s.yawn); this.morph('coo', s.coo * 0.5); this.morph('open', 0); this.morph('ChestSwell', s.breathe * 0.8); this.morph('Kick', s.kick * (0.5 + 0.5 * sin(t * 9)));
    // hands: peek out, wave (two-handed at the glory), curl round the flower stem
    const out = wins(t, HANDOUT, 0.6, 0.6); const wave = wins(t, WAVES, 0.35, 0.35); const grasp = mj((t - GRASP[0]) / (GRASP[1] - GRASP[0])) * (1 - mj((t - 259) / 1));
    for (const far of ['', '_far']) {
      const H = `HandPeek${far}`; reset(H); reset(`WristPivot${far}`); if (!n[H]) continue;
      const w = far ? wins(t, [WAVES[1]], 0.35, 0.35) : max(out, wave, grasp);
      n[H].visible = w > 0.02; const lift = 0.035 * wave + 0.012 * w; n[H].position.y += lift - 0.02 * (1 - w); n[H].position.x -= 0.015 * grasp * (far ? 0 : 1);
      if (n[`WristPivot${far}`]) n[`WristPivot${far}`].rotation.y = wave * 0.35 * sin(2 * PI * 2 * t);
      const idle = 0.12 + 0.08 * sin(t * 2.1 + (far ? 1.3 : 0));
      const curl = [[0.3, 1.5], [0.4, 1.6], [0.3, 1.6], [0.2, 1.5]];
      curl.forEach(([f, tip], i) => { const fn = n[`Finger${i}${far}`], tn = n[`Tip${i}${far}`]; const g = far ? 0 : grasp; if (fn) fn.rotation.z = idle + (f - idle) * g; if (tn) tn.rotation.z = idle * 1.5 + (tip - idle * 1.5) * g; });
      const th = n[`Thumb${far}`]; if (th) { const g = far ? 0 : grasp; th.rotation.y = 0.5 * g * (far ? -1 : 1); th.rotation.z = idle + (0.9 - idle) * g; }
    }
    this.group.position.set(...BABY_POS); this.group.updateMatrixWorld(true); void sqrt;
    return s;
  }
}
