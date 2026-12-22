// Episode 65 v2 "O Holy Night": the new skinned baby (baby65b.glb, v2/chars/CAST.md) in the rocking cradle. Pure in song time.
// The GLB rests with the arms out, so a pose from holy65v2-baby.json (copy of v2/chars/baby65b-poses.json) is always applied.
// The baby's group is a child of the cradle's rocking body (babySlot.node), so it rocks with it. All mouth morphs are silent.
import * as THREE from 'three';
import DATA from './holy65v2-baby.json' with { type: 'json' };

const { max, min, sin, PI, atan2, hypot } = Math; const D2R = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
const wins = (t, L, ei = 0.5, eo = 0.5) => L.reduce((m, [a, b]) => max(m, win(t, a, b, ei, eo)), 0);

export const HEAD_CENTRE = [-0.212, 0.074, 0];
/** group origin in the cradle's (rocking body) coordinates: PLAN head (2.95, 0.40, -5.0) with the cradle centre at (3.3, 0, -5.0) */
export const ORIGIN = [-0.138, 0.326, 0];
export const TILT = 6 * D2R;
/** 124-209 s: the whole baby is rolled about its long axis toward the south (the lens side), about the head centre */
export const BODY_ROLL = 24 * D2R;

const ONE = { Right: [[125.0, 127.6], [225.6, 227.0]], Left: [[99.6, 101.4]] };
export const WAVE_BOTH = [[92.9, 95.4], [162.2, 164.0], [181.6, 184.6], [263.2, 269.4]];
export const REACH_BOTH = [[169.4, 171.4], [248.8, 252.6]];
export const TOUCH_PETALS = [203.4, 206.2];
const SMILE = [[92.9, 95.5], [126.2, 129], [146.2, 148], [155.8, 157], [162, 164.6], [181, 186.8], [199.2, 203], [205, 209], [226, 228], [249, 253], [263, 270], [280, 282]];
const OPEN = [[126.6, 128], [182.4, 184.6], [205.6, 207.4], [249.6, 252], [269.8, 272.4]];
const COO = [[177.8, 180.4], [193.2, 195.6]];
const YAWN = [[286.2, 287.6], [293.8, 295.2]];
const PETAL = [[204.2, 205.4]];
const KICK = [[92.9, 95], [118, 119], [182, 185], [192.9, 196.2], [263.5, 269]];
const TWITCH = [299.0, 302.0, 307.0];
const LOOKS = [[0, null], [124.0, 'mama'], [126.0, 'lens'], [128.5, 'mary'], [146.5, 'melchior'], [154.0, 'caspar'], [156.0, 'balthazar'], [158.0, 'caspar'], [160.0, 'melchior'], [161.8, 'kai'], [168.5, 'mary'], [171.5, 'kai'], [184.4, 'kai'], [193.4, 'lens'], [196.6, 'flower'], [205.6, 'kai'], [212, 'mary'], [231.5, 'joseph'], [236, 'mary'], [248.8, 'tobi'], [256, 'mary'], [263, 'sky'], [270, 'kai'], [278, 'mary']];

// v3 (setting.holy65v3): the baby is in the film from 0 s (cutaways)
const ONE_V3 = { ...ONE, Left: [[28.5, 30.3], ...ONE.Left] };
const REACH_V3 = [[47.2, 49.3], ...REACH_BOTH];
const SMILE_V3 = [[28.4, 30.6], [47.2, 49.4], [91.9, 92.9], [147.3, 150.5], ...SMILE];
export const SHAFT_POINT = [2.95, 1.26, -6.23]; // 1.5 m from the baby's head toward the star
const MOUTH_POINT = [1.0, 1.3, -1.5];
const LOOKS_V3 = [[0, 'mary'], [47.2, SHAFT_POINT], [49.4, 'mary'], ...LOOKS.slice(1).filter(([a]) => a < 236), [236, 'mary'], [239.6, MOUTH_POINT], [242.7, 'mary'], ...LOOKS.filter(([a]) => a > 242.7)];

const BONES = Object.keys(DATA.poses.rest);
export class Holy65v2Baby {
  constructor(model) {
    this.group = new THREE.Group(); this.group.name = 'holy65v2_baby'; this.group.add(model);
    this.b = {}; this.morphs = [];
    model.traverse((o) => {
      if (o.isBone) this.b[o.name] = o;
      if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.receiveShadow = !(o.morphTargetDictionary || /HeadSkin|Eye_|Lid|Brow|mouth_/i.test(o.name)); if (o.morphTargetDictionary) this.morphs.push(o); }
    });
    this.base = Object.fromEntries(Object.entries(this.b).map(([k, o]) => [k, o.quaternion.clone()]));
    this.pose4 = {}; for (const [n, P] of Object.entries(DATA.poses)) this.pose4[n] = Object.fromEntries(Object.entries(P).map(([k, q]) => [k, Q().fromArray(q)]));
    this.axis = Object.fromEntries(Object.entries(DATA.finger_curl_axis_local).map(([k, a]) => [k, V(...a).normalize()]));
    this.group.position.set(3.162, 0.326, -5.0);
  }
  /** parent the baby into the cradle's rocking body */
  attach(slot) { slot.node.add(this.group); const c = Math.cos(-TILT), s = sin(-TILT); const hc = HEAD_CENTRE; // tilt about the head centre: the head stays on its spot, the feet go down
    this.group.rotation.set(0, 0, -TILT); this.group.position.set(ORIGIN[0] + hc[0] - (c * hc[0] - s * hc[1]), ORIGIN[1] + hc[1] - (s * hc[0] + c * hc[1]), ORIGIN[2]); this.node = slot.node; }
  /** body roll toward the south at time t; the head centre stays where attach() put it */
  roll(t) { if (!this.node) return 0; const late = win(t, 208.8, 400, 0.8, 0.5); const r = max(BODY_ROLL * win(t, this.v3 ? -2 : 123.3, 208.5, 0.5, 0.5), 34 * D2R * late); /* 209 on: rolled further south and 5 cm up on its pillow, clear of the rim */ const e = new THREE.Euler(r, 0, -TILT); const hc = V(...HEAD_CENTRE);
    this.group.rotation.copy(e); this.group.position.set(ORIGIN[0], ORIGIN[1], ORIGIN[2]).add(hc).sub(hc.clone().applyEuler(e)); this.group.position.y += 0.05 * late; return r / D2R; }
  morph(name, v) { for (const m of this.morphs) { const i = m.morphTargetDictionary[name]; if (i != null) m.morphTargetInfluences[i] = clamp(v); } }
  headPoint() { this.group.updateMatrixWorld(true); return this.group.localToWorld(V(...HEAD_CENTRE)); }
  /** world point of a finger tip (for the flower) */
  tip(side = 'Right') { this.group.updateMatrixWorld(true); const a = this.b[`${side}Index1`], c = this.b[`${side}Index2`]; const p = c.getWorldPosition(V()); return p.addScaledVector(p.clone().sub(a.getWorldPosition(V())), 0.8); }
  state(t) {
    const asleep = mj((t - 294.6) / 2.4); const drowsy = 0.75 * win(t, 224.9, 226.4, 0.4, 0.6) * 0.6 + mj((t - (this.v4 ? 262 : 280)) / (this.v4 ? 24 : 8)) * 0.8;
    let blink = 0; for (let k = 0, at = 1.2; at < 295; k++, at += (at > (this.v4 ? 262 : 280) ? 2.0 : 3.1 + 2.2 * (((k * 7) % 5) / 4))) { const sl = at > (this.v4 ? 262 : 280); const w = sl ? (this.v4 ? 0.3 + 0.5 * mj((at - 262) / 24) : 0.45) : 0.08; blink = max(blink, win(t, at, at + w, sl ? 0.25 : 0.08, sl ? 0.35 : 0.14)); } // v4 (setting.holy65v4): the lids close longer, slowly, from 262 s
    for (const at of [125.4, 178.1, 178.9, 205.3, 249.2]) blink = max(blink, win(t, at, at + 0.07, 0.08, 0.14)); // deliberate double blinks
    const yawn = wins(t, YAWN, 0.45, 0.5); const smile = max(wins(t, this.v3 ? SMILE_V3 : SMILE, 0.5, 0.7), 0.6 * win(t, 303.5, 306.5, 1.0, 1.2), 0.18 * (1 - asleep));
    const open = wins(t, OPEN, 0.35, 0.5); const coo = wins(t, COO, 0.35, 0.45) * (0.75 + 0.25 * sin(t * 7));
    const twitch = TWITCH.reduce((m, a) => max(m, win(t, a, a + 0.15, 0.15, 0.3)), 0);
    return { blink: max(asleep, blink, yawn * 0.9), sleepy: clamp(drowsy), asleep, yawn, smile, open, coo, twitch, kick: wins(t, KICK, 0.3, 0.4), breathe: 0.5 + 0.5 * sin(2 * PI * t * (34 + 6 * (1 - asleep)) / 60 + 0.6 * sin(t * 0.21)),
      waveL: wins(t, [...WAVE_BOTH, ...(this.v3 ? ONE_V3 : ONE).Left], 0.45, 0.45), waveR: wins(t, [...WAVE_BOTH, ...ONE.Right], 0.45, 0.45), reach: wins(t, this.v3 ? REACH_V3 : REACH_BOTH, 0.6, 0.6), petals: win(t, TOUCH_PETALS[0], TOUCH_PETALS[1], 0.7, 0.8), grasp: wins(t, PETAL, 0.4, 0.5) };
  }
  /** look(target, t) -> world Vector3 | null, supplied by the stage */
  pose(t, look) {
    const s = this.state(t); const P = this.pose4; const bodyRoll = this.roll(t);
    for (const [k, b] of Object.entries(this.b)) b.quaternion.copy(this.base[k]);
    for (const k of BONES) {
      const b = this.b[k]; if (!b) continue; const side = k.startsWith('Left') ? 'Left' : 'Right'; const q = P.rest[k].clone();
      const blend = (name, w) => { if (w > 0.001 && P[name][k]) q.slerp(P[name][k], w); };
      blend('sleep', s.asleep); blend('waveUp', side === 'Left' ? s.waveL : s.waveR); blend('reach', s.reach); if (side === 'Right') blend('reach', s.petals * 0.7); if (side === 'Right') blend('grasp', s.grasp * 0.5);
      b.quaternion.copy(q);
    }
    this.group.updateMatrixWorld(true);
    // waves: the forearms turn about the baby's face normal at 2 Hz, the fingers open and close; a slow idle curl otherwise
    const up = V(0, 1, 0).applyQuaternion(this.group.getWorldQuaternion(Q()));
    for (const [side, w, ph] of [['Left', s.waveL, 0], ['Right', s.waveR, 0.9]]) {
      const fa = this.b[`${side}ForeArm`]; if (w > 0.001 && fa) { const pq = fa.parent.getWorldQuaternion(Q()).invert(); const ax = up.clone().applyQuaternion(pq); fa.quaternion.premultiply(Q().setFromAxisAngle(ax, 0.4 * w * sin(2 * PI * 2 * t + ph))); }
      const curl = 0.45 * w * (0.5 + 0.5 * sin(2 * PI * 1.3 * t + ph)) + 0.12 * (1 - w) * (0.5 + 0.5 * sin(t * 1.7 + ph * 3)) * (1 - s.asleep) + 0.35 * s.kick * (0.5 + 0.5 * sin(t * 5 + ph)) + 0.25 * s.twitch;
      for (const f of ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) for (const j of [1, 2]) { const k = `${side}${f}${j}`; const b = this.b[k], a = this.axis[k]; if (b && a) b.quaternion.multiply(Q().setFromAxisAngle(a, curl)); }
    }
    // head: rolled 30 deg toward the south (+z, the lens side), turned a little toward what it looks at (+-25 deg)
    let prev = null, cur = null, at = 0; for (const [a, name] of this.v3 ? LOOKS_V3 : LOOKS) { if (t < a) break; prev = cur; cur = name; at = a; }
    const headAt = this.headPoint();
    const roll = (name) => { const p = name && look(name, t); if (!p) return 30; const d = p.clone().sub(headAt); return clamp(atan2(d.z, max(0.2, hypot(d.y, d.x * 0.4))) / D2R * 0.8 + 12, 5, 52); };
    const k = mj((t - at) / 0.9); const r0 = roll(prev), r1 = roll(cur); const rl = (r0 + (r1 - r0) * k + 2 * sin(t * 0.8) * (1 - s.asleep)) * (1 - 0.35 * s.asleep) + 3 * s.twitch;
    const h = this.b.Head; if (h) { const ax = V(1, 0, 0).applyQuaternion(this.group.getWorldQuaternion(Q())).applyQuaternion(h.parent.getWorldQuaternion(Q()).invert()); h.quaternion.premultiply(Q().setFromAxisAngle(ax, max(0, max(26 * min(1, bodyRoll / 20), min(rl, 62 - bodyRoll))) * D2R)); }
    const kick = this.b.Kick; if (kick && s.kick) { const ax = V(0, 0, 1).applyQuaternion(this.group.getWorldQuaternion(Q())).applyQuaternion(kick.parent.getWorldQuaternion(Q()).invert()); kick.quaternion.premultiply(Q().setFromAxisAngle(ax, s.kick * 0.09 * (0.6 + 0.4 * sin(t * 9)))); }
    const happy = clamp(s.open * 0.9);
    this.morph('eyeBlinkL', s.blink * (1 - happy)); this.morph('eyeBlinkR', s.blink * (1 - happy)); this.morph('happyArc', happy); this.morph('sleepyHalf', happy > 0.01 ? 0 : s.sleepy * (1 - s.blink));
    this.morph('smile', s.smile * (1 - s.open) * (1 - s.yawn)); this.morph('openSmile', s.open); this.morph('coo', s.coo * 0.8); this.morph('yawn', s.yawn); this.morph('pout', 0); this.morph('suck', 0.6 * s.twitch); this.morph('browUp', max(s.coo * 0.6, s.reach * 0.7, win(t, 74.4, 76, 0.4, 0.5))); this.morph('breathe', s.breathe);
    // eyes toward the looked-at thing
    const p = cur && look(cur, t); let lr = 0, ud = 0; if (p) { const d = p.clone().sub(headAt).normalize(); ud = clamp(-d.x, -1, 1) * 0.8; lr = clamp(-d.z + 0.3, -1, 1) * 0.8; }
    this.morph('eyeLookLeft', max(0, lr) * (1 - s.blink)); this.morph('eyeLookRight', max(0, -lr) * (1 - s.blink)); this.morph('eyeLookUp', max(0, ud) * (1 - s.blink)); this.morph('eyeLookDown', max(0, -ud) * (1 - s.blink));
    this.group.updateMatrixWorld(true);
    return s;
  }
}
