// Ep 62 v3 (user, 19 Dec 2026): "rework on the horse design ... use the Jingle Bells horse ... use the same style of it walking".
// Horse62 = the Jingle Bells horse (jingle5/bramble.glb, the Quad rig of JingleActors.js) in the Beast62 interface the Farm62 stage drives
// (setState / pose62 / pos / headPoint / nosePoint / holder / state). The sleigh tack (harness, bells, holly, collar...) is hidden.
// Legs: the Jingle5 poseHorse cycle: foot targets from a gait phase, duty 0.62 walk -> 0.48 trot, diagonal pairs at the trot, lift 0.13 + 0.12 * trot.
import * as THREE from 'three';
import { Quad, clamp, ease } from './JingleActors.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, abs, max, floor, atan2, hypot } = Math;
const TACK = /^(bell\d+|bow[LR]\d|browband|cheek[LR]|collar|crupper|girth|hame[LR]|knot[LR]|leaf[LR]\d|ring[LR]|noseband|tailbell\d)$/;
const COATS = { Ginger: { coat: '#e08a4a', hair: '#3a2416' }, Pebble: { coat: '#6e655e', hair: '#efe6d4' } };
const NATIVE_H = 1.5; // the Jingle horse is built at 1.5 m; foals are scaled down by P.H / 1.5
const STRIDE = 1.7;   // native metres per gait cycle (one fixed value, so the phase is a pure function of distance travelled)

export class Horse62 {
  static async create(kind, load, opts = {}) {
    const scene = await load('localai/jingle5/bramble'); return new Horse62(kind, scene, opts);
  }
  constructor(kind, scene, opts = {}) {
    this.kind = kind; this.v62 = true; this.horse62 = true; this.name = opts.name || kind;
    this.P = { H: opts.H || 1.15, bpm: 20, breathe: 0.18, seed: 11, stride: { walk: 0.95, trot: 1.5 }, tail: 'swish', ear: [3, 9] };
    this.k = this.P.H / NATIVE_H;
    const q = new Quad({ scene }, NATIVE_H); this.q = q;
    const coat = COATS[opts.coat || (/pebble/i.test(this.name) ? 'Pebble' : 'Ginger')];
    q.obj.traverse((o) => {
      if (!o.isMesh) return;
      if (TACK.test(o.name)) { o.visible = false; return; }
      const mats = [].concat(o.material).map((m) => { const c = m.clone(); if (c.name === 'coat') c.color.set(coat.coat); else if (c.name === 'black_hair') { c.color.set(coat.hair); c.side = THREE.DoubleSide; } c.metalness = 0; return c; });
      o.material = Array.isArray(o.material) ? mats : mats[0];
    });
    this.group = q.holder; this.holder = q.holder; this.A = { holder: q.holder, pos: (n) => this.pos(n), H: NATIVE_H };
    this.morphs = q.faces;
    this.state = { x: 0, z: 0, y: 0, heading: 0, speed: 0, walk: null, gait: 'walk', ground: null, look: null, lookWeight: 1, headDip: null, lift: 0, low: 0, chew: 0, eyes: 1, flickAt: -99, rest: 0, roll: 0, jaw: 0, toss: 0, hop: 0, tail: null, nose: null, noseW: 0, scratch: 0, scratchSide: 1 };
    this.headPoint = V(); this.nosePoint = V(); this.path = null; this.stats = {}; this.seed = this.P.seed + (opts.seedOff || 0);
    this.bounds = { radius: 0.9 * this.P.H, halfLength: 0.6 * this.P.H, halfWidth: 0.25 * this.P.H };
    this.leg = {}; this.LEGS = []; this.four = true;
    this.pose62(0, {});
  }
  setState(s) { Object.assign(this.state, s); return this; }
  pos(name) { const b = this.q.bones[name] || this.q.bones.Hips; this.holder.updateMatrixWorld(true); return b.getWorldPosition(V()); }
  pose(t) { return this.pose62(t, {}); }
  morph(name, v) { for (const m of this.morphs) { const D = m.morphTargetDictionary; if (D && name in D) m.morphTargetInfluences[D[name]] = clamp(v); } }
  pose62(t, o = {}) {
    const S = this.state, q = this.q, k = this.k;
    const ground = S.ground || (() => S.y || 0);
    const speed = S.speed || 0; const moving = clamp((speed - 0.03) / 0.12);
    const trot = S.gait === 'trot' ? clamp((speed - 0.5) / 0.7) : 0; // continuous: the diagonal pairing fades in with speed, no pop at the switch
    const dist = (S.walk != null ? S.walk : 0) / k; const phase = dist / STRIDE;
    const offs = [0, 0.5, 0.75 - 0.25 * trot, 0.25 - 0.25 * trot]; // FL, FR, RL, RR (Jingle order): walk 0 .5 .75 .25, trot 0 .5 .5 0
    const duty = 0.62 - trot * 0.14; const reach = STRIDE * duty * 0.5;
    const yawQ = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), S.heading);
    const foot = (leg, dz) => { const w = V(leg.home.x, 0, leg.home.z + dz).multiplyScalar(k).applyQuaternion(yawQ); return ground(S.x + w.x, S.z + w.z); };
    let g = 0; for (const leg of q.legs) g += foot(leg, 0); g /= 4; // the body rides the mean ground of its feet
    const hf = (foot(q.legs[0], 0) + foot(q.legs[1], 0)) / 2, hb = (foot(q.legs[2], 0) + foot(q.legs[3], 0)) / 2;
    const pitch = clamp(atan2(hf - hb, (q.legs[0].home.z - q.legs[2].home.z) * k), -0.3, 0.3);
    q.place(V(S.x, g, S.z), yawQ.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch, 0, 0))));
    this.holder.scale.setScalar(k); this.holder.updateMatrixWorld(true);
    const feet = q.legs.map((leg, i) => {
      const h = leg.home.clone(); const u = phase + offs[i]; const f = u - floor(u);
      let dz = 0, lift = 0;
      if (f < duty) dz = reach * (1 - 2 * f / duty); else { const w = (f - duty) / (1 - duty); dz = -reach + 2 * reach * ease(w); lift = sin(PI * w) * (0.13 + trot * 0.12); }
      dz *= moving * 0.8; h.z += dz; h.y += lift * moving;
      h.y += (foot(leg, dz) - g) / k; // hooves follow the visible ground
      return h;
    });
    // head, neck, tail: the Jingle poses plus the cues the stage sets (graze, toss, look, nose)
    const dip = clamp(S.headDip ?? 0); const toss = clamp(S.toss || 0); const nod = sin(phase * PI * 4) * 0.045 * moving;
    let neck = 0.03 + dip * 0.55 + nod - toss * 0.2; const hp = dip * 0.3 - toss * 0.25; let hy = 0;
    const useNose = S.nose && S.noseW > 0.02; const aim = useNose ? S.nose : (S.look && S.lookWeight > 0.02 ? S.look : null); const aw = useNose ? S.noseW : (S.lookWeight || 0);
    if (aim && this.headPoint.lengthSq() > 1e-6) {
      const l = q.toLocal(aim).sub(q.toLocal(this.headPoint));
      hy += clamp(atan2(l.x, max(0.05, l.z)), -0.9, 0.9) * 0.75 * aw; neck += clamp(atan2(-l.y, max(0.2, hypot(l.x, l.z))), -0.35, 0.6) * 0.5 * aw * (useNose ? 1 : 0.5);
    }
    const breathe = sin(t * (this.P.bpm / 60) * PI * 2) * 0.006;
    q.pose({
      body: [0.02 * abs(sin(phase * PI * 2)) * moving + breathe, 0],
      neck, head: [hp, hy, 0], ears: 0.05 + 0.05 * sin(t * 0.9 + this.seed),
      tail: [sin(t * 3.1 + this.seed) * 0.1 - 0.25 * trot, sin(t * 2.2 + this.seed) * (0.1 + 0.2 * moving)], feet,
    });
    this.holder.updateMatrixWorld(true);
    this.headPoint.copy(q.headW); this.nosePoint.copy(q.muzzleW);
    this.stats = { gait: S.gait, trot, phase };
    return this;
  }
}
