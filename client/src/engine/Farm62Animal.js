// Ep 62 v4 (user, 19 Dec 2026): every farm animal is built and posed the way the Jingle Bells horse was (ep 44 v5): our own geometry (projects/ep62-old-macdonald-farm/chars/
// build_farm62.py / build_foal62.py / build_dog62.py), the Quad rig of JingleActors.js, and the Jingle5 poseHorse leg cycle: foot targets from a gait phase (duty 0.62 walk -> 0.48
// trot, diagonal pairs at the trot, lift 0.13 + 0.12 * trot of a 0.87 m leg). Animal62 speaks the interface the Farm62 stage drives (setState / pose62 / pos / headPoint / nosePoint).
import * as THREE from 'three';
import { Quad, clamp, ease } from './JingleActors.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const { PI, TAU = PI * 2, sin, cos, abs, max, min, floor, atan2, hypot } = Math;
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const TACK = /^(bell\d+|bow[LR]\d|browband|cheek[LR]|collar\d*|crupper|girth|hame[LR]|knot[LR]|leaf[LR]\d|ring[LR]|noseband|tailbell\d)$/;

/** per species: file, native top height (m of the Blender model), target height H, gait numbers, posture numbers
 *  stride = gait cycle / leg length, lift / trotLift = foot lift / leg length, v0 / dv = trot blend (world m/s), r = body radius at the hips, dipN / dipH = neck / head pitch to the ground */
export const FARM_SPECIES = {
  foal_ginger: { file: 'episode-62-cast/j/foal_ginger', nat: 2.11, H: 1.3, stride: 1.95, lift: 0.15, trotLift: 0.14, v0: 0.5, dv: 0.7, r: 0.38, dipN: 0.5, dipH: 0.3, bpm: 20 },
  foal_pebble: { file: 'episode-62-cast/j/foal_pebble', nat: 2.11, H: 1.2, stride: 1.95, lift: 0.15, trotLift: 0.14, v0: 0.5, dv: 0.7, r: 0.38, dipN: 0.5, dipH: 0.3, bpm: 22 },
  cow: { file: 'episode-62-cast/q/cow', nat: 1.435, H: 1.43, stride: 1.9, lift: 0.13, trotLift: 0.1, v0: 0.6, dv: 0.8, r: 0.41, dipN: 0.8, dipH: 0.45, bpm: 29 },
  calf: { file: 'episode-62-cast/q/cow', nat: 1.435, H: 0.95, stride: 1.9, lift: 0.14, trotLift: 0.12, v0: 0.5, dv: 0.7, r: 0.41, dipN: 0.8, dipH: 0.45, bpm: 32 },
  pig: { file: 'episode-62-cast/q/rosie', nat: 0.424, H: 0.42, stride: 2.2, lift: 0.16, trotLift: 0.14, v0: 0.3, dv: 0.5, r: 0.13, dipN: 0.5, dipH: 0.3, bpm: 40 },
  dot: { file: 'episode-62-cast/q/dot', nat: 0.424, H: 0.42, stride: 2.2, lift: 0.16, trotLift: 0.14, v0: 0.3, dv: 0.5, r: 0.13, dipN: 0.5, dipH: 0.3, bpm: 42 },
  ewe: { file: 'episode-62-cast/q/sheep', nat: 0.626, H: 0.62, stride: 1.9, lift: 0.16, trotLift: 0.14, v0: 0.35, dv: 0.5, r: 0.2, dipN: 0.7, dipH: 0.4, bpm: 24 },
  puff: { file: 'episode-62-cast/q/sheep', nat: 0.626, H: 0.4, stride: 1.9, lift: 0.18, trotLift: 0.16, v0: 0.3, dv: 0.4, r: 0.2, dipN: 0.7, dipH: 0.4, bpm: 30 },
  cloud: { file: 'episode-62-cast/q/sheep', nat: 0.626, H: 0.4, stride: 1.9, lift: 0.18, trotLift: 0.16, v0: 0.3, dv: 0.4, r: 0.2, dipN: 0.7, dipH: 0.4, bpm: 30 },
  biscuit: { file: 'episode-62-cast/j/biscuit', nat: 0.46, H: 0.46, stride: 3.2, lift: 0.28, trotLift: 0.24, v0: 0.5, dv: 0.5, r: 0.093, dipN: 0.5, dipH: 0.3, bpm: 24, dog: true },
  patch: { file: 'episode-62-cast/j/patch', nat: 0.46, H: 0.46, stride: 3.2, lift: 0.28, trotLift: 0.24, v0: 0.5, dv: 0.5, r: 0.093, dipN: 0.5, dipH: 0.3, bpm: 24, dog: true },
};
/** which species a stage animal id / kind uses */
export const farmSpeciesOf = (id, kind) => ({ ginger: 'foal_ginger', pebble: 'foal_pebble', daisy: 'cow', calf: 'calf', rosie: 'pig', dot: 'dot', snowy: 'ewe', puff: 'puff', cloud: 'cloud', biscuit: 'biscuit', patch: 'patch' }[id]
  || ({ foal: 'foal_ginger', cow: 'cow', calf: 'calf', pig: 'pig', ewe: 'ewe', lamb: 'puff' }[kind]));

export class Animal62 {
  static async create(kind, load, opts = {}) {
    const sp = opts.species || farmSpeciesOf(opts.name, kind); const cfg = FARM_SPECIES[sp];
    const scene = await load(cfg.file); return new Animal62(kind, scene, { ...opts, species: sp });
  }
  constructor(kind, scene, opts = {}) {
    const sp = opts.species; const cfg = FARM_SPECIES[sp]; this.cfg = cfg; this.species = sp;
    this.kind = kind; this.v62 = true; this.animal62 = true; this.name = opts.name || kind; this.dog = !!cfg.dog;
    this.P = { H: opts.H || cfg.H, bpm: cfg.bpm, breathe: 0.18, seed: 11, stride: { walk: 0.9, trot: 1.5 }, tail: 'swish', ear: [3, 9] };
    this.k = this.P.H / cfg.nat;
    const q = new Quad({ scene }, cfg.nat); this.q = q;
    q.obj.traverse((o) => {
      if (!o.isMesh) return;
      if (TACK.test(o.name)) { o.visible = false; return; }
      const mats = [].concat(o.material).map((m) => { const c = m.clone(); c.metalness = 0; if (c.name === 'black_hair') c.side = THREE.DoubleSide; return c; });
      o.material = Array.isArray(o.material) ? mats : mats[0];
      if (o.material.name === 'coat' || /_coat$/.test(o.material.name) || /^puppy_(coat|fur|ear)$/.test(o.material.name)) (this.coats ||= []).push(o.material);
    });
    this.group = q.holder; this.holder = q.holder; this.A = { holder: q.holder, pos: (n) => this.pos(n), H: cfg.nat };
    this.morphs = q.faces;
    const r = q.rest; this.L = q.legs[0].a + q.legs[0].b; this.hipZ = r.Hips.p.y; this.lc = r.Chest.p.distanceTo(r.Hips.p);
    this.stride = cfg.stride * this.L;
    this.state = { x: 0, z: 0, y: 0, heading: 0, speed: 0, walk: null, gait: 'walk', ground: null, look: null, lookWeight: 1, headDip: null, lift: 0, low: 0, chew: 0, eyes: 1, flickAt: -99, rest: 0, restB: null, roll: 0, jaw: 0, toss: 0, hop: 0, tail: null, nose: null, noseW: 0, scratch: 0, scratchSide: 1, mud: 0, rock: 0, tailSpin: 0, shake: 0, butt: 0, buck: 0, air: 0, jump: 0, snuffle: 0, sit: 0, lie: 0, bow: 0, bound: 0, sniff: 0, wag: 0.35, bark: 0, yawn: 0, headDown: 0, pant: 0 };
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
    const S = this.state, q = this.q, k = this.k, L = this.L, cfg = this.cfg, seed = this.seed;
    const ground = S.ground || (() => S.y || 0);
    const speed = S.speed || 0; const moving = clamp((speed - 0.03) / 0.12);
    const bound = clamp(S.bound || 0);
    const trot = max(bound, S.gait === 'trot' ? clamp((speed - cfg.v0) / cfg.dv) : 0);
    const dist = (S.walk != null ? S.walk : 0) / k; const phase = dist / this.stride;
    // horse (liked by the user as it is) keeps the Jingle offsets; the others walk in the lateral sequence of real cattle, sheep, pigs and dogs: left hind, left fore, right hind, right fore
    const offs = this.species.startsWith('foal') ? [0, 0.5, 0.75 - 0.25 * trot, 0.25 - 0.25 * trot] : [0.75 - 0.25 * trot, 0.25 - 0.25 * trot, 0, 0.5]; // FL, FR, RL, RR: walk 0 .5 .75 .25, trot 0 .5 .5 0 (the Jingle horse)
    const duty = 0.62 - trot * 0.14; const reach = this.stride * duty * 0.5;
    // postures: lying (front / rear), sitting, play bow, rolling
    const lieF = smooth(max(S.rest || 0, S.lie || 0)), lieR = smooth(S.restB != null ? max(S.restB, S.lie || 0) : max(S.rest || 0, S.lie || 0)); const lie = (lieF + lieR) / 2;
    const sit = smooth(S.sit || 0) * (1 - lie); const bow = smooth(S.bow || 0); const roll = smooth(S.roll || 0); const buck = clamp(S.buck || 0);
    const heading = S.heading + (S.shake > 0.01 ? sin(t * TAU * 7.5) * 0.22 * S.shake : 0) + (S.spin || 0);
    const yawQ = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), heading);
    const foot = (leg, dx, dz) => { const w = V(leg.home.x + dx, 0, leg.home.z + dz).multiplyScalar(k).applyQuaternion(yawQ); return ground(S.x + w.x, S.z + w.z); };
    let g = 0; for (const leg of q.legs) g += foot(leg, 0, 0); g /= 4;
    const hf = (foot(q.legs[0], 0, 0) + foot(q.legs[1], 0, 0)) / 2, hb = (foot(q.legs[2], 0, 0) + foot(q.legs[3], 0, 0)) / 2;
    let slope = clamp(atan2(hf - hb, (q.legs[0].home.z - q.legs[2].home.z) * k), -0.3, 0.3);
    // the body's drop (native m): lying puts the belly on the ground, sitting drops the hips under the raised chest
    const belly = max(0, this.hipZ - cfg.r - 0.02); const sitP = 0.62; // sit: chest raised 0.62 rad, hips lowered so the shoulders keep their height
    const dyLie = -belly * (lieF * 0.55 + lieR * 0.45); const dySit = -this.lc * sin(sitP) * sit;
    const pitchBody = -sitP * sit + (lieF - lieR) * 0.22 + 0.32 * bow + buck * 0.3 - slope * 0 + (S.lie ? 0 : 0);
    const bounce = bound > 0.01 ? (0.06 * L * abs(sin(phase * PI * 2 + 0.6)) * bound) : 0;
    const bodyDy = 0.023 * L * abs(sin(phase * PI * 2)) * moving + dyLie + dySit - 0.2 * L * bow * 0 + bounce + (this.dog ? (S.hop || 0) : 0) / k + (S.jump || 0) / k + (S.air || 0) / k;
    const rollA = roll * 1.35 + clamp(S.rock || 0) * 0.28 * sin(t * 5.2);
    const rq = new THREE.Quaternion().setFromEuler(new THREE.Euler(-slope, 0, rollA, 'YXZ'));
    q.place(V(S.x, g + (roll > 0.5 ? 0.02 : 0), S.z), yawQ.clone().multiply(rq));
    this.holder.scale.setScalar(k); this.holder.updateMatrixWorld(true);
    const feet = q.legs.map((leg, i) => {
      const h = leg.home.clone(); const u = phase + offs[i]; const f = u - floor(u);
      let dz = 0, lift = 0;
      if (f < duty) dz = reach * (1 - 2 * f / duty); else { const w = (f - duty) / (1 - duty); dz = -reach + 2 * reach * ease(w); lift = sin(PI * w) * (cfg.lift + trot * cfg.trotLift) * L; }
      dz *= moving * 0.8; h.z += dz; h.y += lift * moving;
      h.y += (foot(leg, dz) - g) / k; // hooves follow the visible ground
      const front = i < 2; const lw = front ? lieF : lieR;
      if (lw > 0.001) { // lying: sphinx with the forelegs forward, the hind legs tucked out and forward
        const tz = front ? 0.30 * L : 0.12 * L; const tx = front ? 0.85 : 1.28;
        h.x = h.x * (1 + (tx - 1) * lw); h.z = h.z + (tz - dz * 0) * lw; h.y = h.y + (-(h.y - leg.home.y)) * lw * 0;
      }
      if (sit > 0.001 && !front) { h.z += 0.34 * L * sit; h.x *= 1 + 0.18 * sit; }
      if (roll > 0.01) { h.y += roll * L * (0.5 + 0.18 * sin(t * 7 + i * 1.7)); h.x *= 1 - 0.3 * roll; }
      if (buck > 0.01 && !front) h.y += buck * L * 0.45;
      return h;
    });
    // head, neck, tail: the Jingle poses plus the stage cues (graze, toss, look, nose, mouth, ears)
    const dip = clamp(S.headDip ?? 0) + clamp(S.headDown || 0) * 0.8 + clamp(S.sniff || 0) * (0.6 + 0.2 * sin(t * 11)) + clamp(S.snuffle || 0) * (0.25 + 0.1 * sin(t * 9));
    const toss = clamp(S.toss || 0); const lift = clamp(S.lift || 0); const nod = sin(phase * PI * 4) * 0.045 * moving;
    let neck = 0.03 + dip * cfg.dipN + nod - toss * 0.2 - lift * 0.35 - sit * 0.25 + bow * 0.35 + (S.butt || 0) * 0.25;
    let hp = dip * cfg.dipH - toss * 0.25 - lift * 0.2 - 0.3 * clamp(S.bark || 0) * (0.5 + 0.5 * sin(t * 30)) - 0.25 * clamp(S.yawn || 0);
    let hy = 0;
    const useNose = S.nose && S.noseW > 0.02; const aim = useNose ? S.nose : (S.look && (S.lookWeight || S.lookW) > 0.02 ? S.look : null); const aw = useNose ? S.noseW : (S.lookWeight ?? S.lookW ?? 0);
    if (aim && this.headPoint.lengthSq() > 1e-6) {
      const l = q.toLocal(aim).sub(q.toLocal(this.headPoint));
      hy += clamp(atan2(l.x, max(0.05, l.z)), -0.9, 0.9) * 0.75 * aw; neck += clamp(atan2(-l.y, max(0.2, hypot(l.x, l.z))), -0.35, 0.6) * 0.5 * aw * (useNose ? 1 : 0.5);
    }
    const breathe = sin(t * (cfg.bpm / 60) * TAU) * 0.006 * (1 + 0.5 * clamp(S.pant || 0));
    const wag = this.dog ? clamp(S.wag ?? 0.35) : 0; const tailSide = this.dog ? sin(t * 14 + seed) * 0.7 * wag : sin(t * 2.2 + seed) * (0.1 + 0.2 * moving) + (S.tailSpin ? sin(t * 17) * 0.8 * clamp(S.tailSpin) : 0);
    const tailUp = sin(t * 3.1 + seed) * 0.1 - 0.25 * trot + (this.dog ? -0.3 * wag : 0);
    q.pose({
      body: [bodyDy, pitchBody], neck, head: [hp, hy, clamp(S.scratch || 0) * 0.25 * (S.scratchSide || 1) * sin(t * 12)],
      ears: 0.05 + 0.05 * sin(t * 0.9 + seed) + 0.5 * clamp(S.lift || 0) * 0,
      tail: [tailUp, tailSide], feet,
    });
    if (q.bones.Jaw) { // the mouth: the sound table (S.jaw), chewing, a bark, a yawn
      const chew = clamp(S.chew || 0) * 0.16 * (0.5 - 0.5 * cos(TAU * t / 0.55)); const open = clamp(S.jaw || 0) * 0.5 + chew + clamp(S.bark || 0) * 0.35 * (0.5 + 0.5 * sin(t * 30)) + clamp(S.yawn || 0) * 0.55 + 0.1 * clamp(S.pant || 0) * (0.5 + 0.5 * sin(t * 20));
      q.chain('Head', 'Jaw', E(open, 0, 0));
    }
    if (this.coats && S.mud !== undefined) { const m = clamp(S.mud) * 0.78; for (const c of this.coats) { c.color.setRGB(1 - m * 0.55, 1 - m * 0.68, 1 - m * 0.85); c.roughness = 0.55 + 0.3 * m; } }
    this.holder.updateMatrixWorld(true);
    this.headPoint.copy(q.headW); this.nosePoint.copy(q.muzzleW);
    this.stats = { gait: S.gait, trot, phase, species: this.species };
    return this;
  }
}
