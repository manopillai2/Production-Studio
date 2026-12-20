// Ep 63 v4 (user, 19 Dec 2026): Berry, the white ewes and the lamb are built and posed the way the Jingle Bells horse and the ep 62 farm animals are:
// our own geometry (projects/ep63-baa-baa-black-sheep/chars/build_sheep63_j.py), the Quad rig of JingleActors.js, and the Jingle5 poseHorse leg cycle (copied from Farm62Animal.js,
// which stays as delivered): foot targets from a gait phase = distance / (stride x leg length), duty 0.62 walk -> 0.48 trot, diagonal pairs at the trot, lift 0.13 + 0.12 trot.
// Sheep63Animal speaks the interface Sheep63.js drives (setState / pose63 / pos / headPoint / nosePoint / group / holder / path / def / P.H / bounds / id / stats).
// The song's jumping: gait 'pronk' / 'canter' = a lively bouncy trot, and the real HOPS are timed events (this.hopTimes, seconds): crouch, push off with the hind legs, tuck, land front legs first.
import * as THREE from 'three';
import { Quad, clamp, ease } from './JingleActors.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const { PI, TAU = PI * 2, sin, cos, abs, max, min, floor, atan2, hypot } = Math;
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const noise = (i, s) => { const x = sin(i * 127.1 + s * 311.7) * 43758.5453; return x - floor(x); };
const blinkAt = (t, seed) => { const i = floor(t / 4.2); let v = 0; for (const k of [i - 1, i]) { const c = k * 4.2 + noise(k, seed) * 2.8; const d = abs(t - c); if (d < 0.1) v = max(v, 1 - d / 0.1); } return v; };

/** per kind (the Beast63 kinds): file, native top height (m of the model), target height H (m), gait numbers (see Farm62Animal FARM_SPECIES), posture numbers.
 *  hc / nz = head centre and nose tip relative to the Head joint (native, glTF axes: x, up, forward) */
export const SHEEP_J = {
  sheep: { file: 'episode-63-cast/j/berry', nat: 0.806, H: 0.66, stride: 2.0, lift: 0.16, trotLift: 0.14, v0: 0.3, dv: 0.5, r: 0.27, dipN: 0.7, dipH: 0.4, bpm: 26, hc: [0, 0.03, 0.11], nz: [0, -0.04, 0.31], hopK: 0.55 },
  flock: { file: 'episode-63-cast/j/ewe', nat: 0.800, H: 0.62, stride: 2.0, lift: 0.16, trotLift: 0.14, v0: 0.3, dv: 0.5, r: 0.27, dipN: 0.7, dipH: 0.4, bpm: 22, hc: [0, 0.03, 0.11], nz: [0, -0.04, 0.31], hopK: 0.5 },
  lamb: { file: 'episode-63-cast/j/lamb', nat: 0.829, H: 0.40, stride: 1.9, lift: 0.18, trotLift: 0.14, v0: 0.25, dv: 0.4, r: 0.25, dipN: 0.7, dipH: 0.4, bpm: 34, hc: [0, 0.03, 0.12], nz: [0, -0.04, 0.33], hopK: 0.7 },
};
const HOP = { crouch: 0.24, fly: 0.40, land: 0.26, total: 0.96 };

export class Sheep63Animal {
  static async create(kind, load, opts = {}) { const cfg = SHEEP_J[kind]; return new Sheep63Animal(kind, await load(cfg.file), opts); }
  constructor(kind, scene, opts = {}) {
    const cfg = SHEEP_J[kind]; this.cfg = cfg; this.kind = kind; this.v63 = true; this.sheepJ = true; this.name = opts.name || kind;
    this.P = { H: opts.H || cfg.H, bpm: cfg.bpm, breathe: 0.18, seed: 7 };
    this.k = this.P.H / cfg.nat;
    const q = new Quad({ scene }, cfg.nat); this.q = q;
    q.obj.traverse((o) => { if (!o.isMesh) return; const mats = [].concat(o.material).map((m) => { const c = m.clone(); c.metalness = 0; return c; }); o.material = Array.isArray(o.material) ? mats : mats[0]; });
    this.group = q.holder; this.holder = q.holder; this.A = { holder: q.holder, pos: (n) => this.pos(n), H: cfg.nat };
    this.lids = ['LidL', 'LidR'].map((n) => q.bones[n]).filter(Boolean); this.setLids(0);
    const r = q.rest; this.L = q.legs[0].a + q.legs[0].b; this.hipZ = r.Hips.p.y; this.lc = r.Chest.p.distanceTo(r.Hips.p);
    this.stride = cfg.stride * this.L;
    this.state = { x: 0, z: 0, y: 0, heading: 0, speed: 0, walk: null, gait: 'walk', ground: null, look: null, lookWeight: 1, headDip: null, lift: 0, low: 0, chew: 0, eyes: 1, flickAt: -99, rest: 0, roll: 0, jaw: 0, toss: 0, hop: 0, tail: null };
    this.hopTimes = opts.hopTimes || [];
    this.headPoint = V(); this.nosePoint = V(); this.path = null; this.stats = {}; this.seed = this.P.seed + (opts.seedOff || 0);
    this.bounds = { radius: 0.9 * this.P.H, halfLength: 0.6 * this.P.H, halfWidth: 0.25 * this.P.H };
    this.leg = {}; this.LEGS = []; this.four = true;
    this.pose63(0, {});
  }
  setState(s) { Object.assign(this.state, s); return this; }
  pos(name) { const b = this.q.bones[name] || this.q.bones.Hips; this.holder.updateMatrixWorld(true); return b.getWorldPosition(V()); }
  pose(t) { return this.pose63(t, {}); }
  morph() {}
  /** eyelids: scale of the lid shells (0 open .. 1 closed) */
  setLids(v) { const s = max(0.001, clamp(v)); for (const b of this.lids) b.scale.setScalar(s); }
  /** the hop envelope at t: { tau, ph: 'crouch'|'fly'|'land'|null, c (crouch 0..1), q (flight 0..1), l (landing 0..1), g (gather weight) } */
  hopAt(t) {
    for (const t0 of this.hopTimes) {
      const tau = t - t0; if (tau < 0 || tau > HOP.total) continue;
      const a = HOP.crouch, b = a + HOP.fly, c = b + HOP.land;
      if (tau < a) return { tau, ph: 'crouch', c: smooth(tau / a), q: 0, l: 0, g: smooth(tau / (a * 0.8)) };
      if (tau < b) return { tau, ph: 'fly', c: 1, q: (tau - a) / HOP.fly, l: 0, g: 1 };
      if (tau < c) return { tau, ph: 'land', c: 0, q: 1, l: (tau - b) / HOP.land, g: 1 - smooth((tau - b) / HOP.land * 1.1 - 0.1) };
      return { tau, ph: 'rec', c: 0, q: 1, l: 1, g: 0 };
    }
    return null;
  }
  pose63(t, o = {}) {
    const S = this.state, q = this.q, k = this.k, L = this.L, cfg = this.cfg, seed = this.seed;
    const ground = S.ground || (() => S.y || 0);
    const speed = S.speed || 0; const moving = clamp((speed - 0.03) / 0.12);
    const lively = S.gait === 'pronk' || S.gait === 'canter';
    const hopSkip = (this.kind !== 'sheep' && S.gait === 'trot') ? clamp(S.hop || 0) : 0; // Daisy and the lamb: the skipping trot of verse 2
    const bound = lively ? 0.45 : hopSkip * 0.5;
    const trot = max(bound, (S.gait === 'trot' || lively) ? clamp((speed - cfg.v0) / cfg.dv) : 0);
    const dist = (S.walk != null ? S.walk : 0) / k; const phase = dist / this.stride;
    const offs = [0, 0.5, 0.75 - 0.25 * trot, 0.25 - 0.25 * trot]; // FL, FR, RL, RR: walk 0 .5 .75 .25, trot 0 .5 .5 0 (the Jingle horse)
    const duty = 0.62 - trot * 0.14; const reach = this.stride * duty * 0.5;
    const lieF = smooth(S.rest || 0), lieR = lieF; const lie = lieF;
    const roll = smooth(S.roll || 0);
    const yawQ = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), S.heading);
    const foot = (leg, dx, dz) => { const w = V(leg.home.x + dx, 0, leg.home.z + dz).multiplyScalar(k).applyQuaternion(yawQ); return ground(S.x + w.x, S.z + w.z); };
    let g = 0; for (const leg of q.legs) g += foot(leg, 0, 0); g /= 4;
    const hf = (foot(q.legs[0], 0, 0) + foot(q.legs[1], 0, 0)) / 2, hb = (foot(q.legs[2], 0, 0) + foot(q.legs[3], 0, 0)) / 2;
    const slope = clamp(atan2(hf - hb, (q.legs[0].home.z - q.legs[2].home.z) * k), -0.3, 0.3);
    const belly = max(0, this.hipZ - cfg.r - 0.02);
    // the real hop: crouch (body drops, nose down a touch), push off (rise, nose up), tuck at the apex, reach and land front legs first, absorb
    const hp = moving > 0.02 || true ? this.hopAt(t) : null; let hopDy = 0, hopPitch = 0, rise = 0, tuck = 0;
    if (hp && !lie) {
      if (hp.ph === 'crouch') { hopDy = -0.20 * L * hp.c; hopPitch = 0.10 * hp.c; }
      else if (hp.ph === 'fly') { rise = cfg.hopK * L * sin(PI * hp.q); tuck = sin(PI * hp.q) ** 0.7; hopDy = -0.20 * L * (1 - smooth(hp.q * 3)); hopPitch = -0.2 * cos(PI * hp.q); }
      else if (hp.ph === 'land') { hopDy = -0.16 * L * sin(PI * hp.l); hopPitch = 0.10 * sin(PI * hp.l); }
    }
    const bounce = trot > 0.01 && bound > 0.01 ? 0.05 * L * abs(sin(phase * PI * 2 + 0.6)) * bound : 0;
    const bodyDy = 0.023 * L * abs(sin(phase * PI * 2)) * moving + -belly * lie * 0.95 + bounce + hopDy + rise + (S.y ? 0 : 0);
    const pitchBody = (lieF - lieR) * 0.22 + hopPitch + (S.lift ? 0 : 0);
    const rq = new THREE.Quaternion().setFromEuler(new THREE.Euler(-slope, 0, roll * 1.35, 'YXZ'));
    q.place(V(S.x, g + (roll > 0.5 ? 0.02 : 0), S.z), yawQ.clone().multiply(rq));
    this.holder.scale.setScalar(k); this.holder.updateMatrixWorld(true);
    const feet = q.legs.map((leg, i) => {
      const h = leg.home.clone(); const u = phase + offs[i]; const f = u - floor(u);
      let dz = 0, lift = 0;
      if (f < duty) dz = reach * (1 - 2 * f / duty); else { const w = (f - duty) / (1 - duty); dz = -reach + 2 * reach * ease(w); lift = sin(PI * w) * (cfg.lift + trot * cfg.trotLift) * L; }
      dz *= moving * 0.8; h.z += dz; h.y += lift * moving;
      h.y += (foot(leg, dz) - g) / k; // hooves follow the visible ground
      const front = i < 2;
      if (hp && hp.g > 0.001 && !lie) { // the hop: blend into the gather / push / tuck / reach poses (all in the body frame)
        const gw = hp.g; const hx = leg.home.x, hz = leg.home.z, hy = h.y;
        let tz = front ? 0.04 * L : -0.05 * L, ty = 0;
        if (hp.ph === 'fly') { const qf = hp.q; // hind legs push back first, then fold forward; the forelegs fold back, then reach forward to land
          if (front) { tz = (0.04 - 0.14 * sin(PI * min(1, qf * 1.2)) + 0.22 * smooth((qf - 0.62) / 0.38)) * L; ty = (0.55 * tuck) * L * (1 - smooth((qf - 0.7) / 0.3)); }
          else { tz = (-0.05 - 0.20 * (1 - smooth(qf * 2.2)) + 0.10 * smooth((qf - 0.4) / 0.4)) * L; ty = 0.62 * tuck * L * smooth(qf * 3) * (1 - smooth((qf - 0.82) / 0.18)); } }
        if (hp.ph === 'land') { tz = front ? (0.08 * (1 - hp.l) + 0.03 * hp.l) * L : (-0.05 * hp.l) * L; }
        h.z = h.z + (hz + tz - h.z) * gw; h.x = h.x + (hx - h.x) * gw; h.y = hy + (-(hy - leg.home.y) * gw + ty + rise / k * (hp.ph === 'fly' ? 1 : 0) * 0 + (g - g)) ;
        h.y += rise; // the feet rise with the body in flight, so the legs hang from the shoulder instead of stretching to the ground
        h.y += (foot(leg, h.z - leg.home.z) - g) / k * gw; // keeps the ground's slope under planted feet
      }
      if (lie > 0.001) { // lying: sphinx with the forelegs forward, the hind legs tucked out and forward
        const tz2 = front ? 0.30 * L : 0.12 * L; const tx = front ? 0.85 : 1.28;
        h.x = h.x * (1 + (tx - 1) * lie); h.z = h.z + tz2 * lie;
      }
      if (roll > 0.01) { h.y += roll * L * (0.5 + 0.18 * sin(t * 7 + i * 1.7)); h.x *= 1 - 0.3 * roll; }
      return h;
    });
    // head, neck, tail, ears
    const dip = clamp(S.headDip ?? 0) + clamp(S.low || 0) * 0.3;
    const toss = clamp(S.toss || 0); const lift = clamp(S.lift || 0); const nod = sin(phase * PI * 4) * 0.045 * moving;
    let neck = 0.03 + dip * cfg.dipN + nod - toss * 0.2 - lift * 0.35 - (hp ? hopPitch * 0.8 : 0);
    let hpch = dip * cfg.dipH - toss * 0.25 - lift * 0.2;
    let hy = 0;
    const aim = S.look && (S.lookWeight || 0) > 0.02 ? S.look : null; const aw = S.lookWeight ?? 0;
    if (aim && this.headPoint.lengthSq() > 1e-6) {
      const l = q.toLocal(aim).sub(q.toLocal(this.headPoint));
      hy += clamp(atan2(l.x, max(0.05, l.z)), -0.9, 0.9) * 0.75 * aw; neck += clamp(atan2(-l.y, max(0.2, hypot(l.x, l.z))), -0.35, 0.6) * 0.5 * aw * 0.5;
    }
    const tailSide = sin(t * 2.2 + seed) * (0.1 + 0.2 * moving) + (sin(t * 9 + seed) * 0.35 * (hp ? 1 : 0)); const tailUp = sin(t * 3.1 + seed) * 0.1 - 0.25 * trot;
    const fl = (c0) => { const f = t - c0; return f >= 0 && f < 0.34 ? sin(PI * f / 0.34) : 0; }; const flick = max(fl(S.flickAt), 0);
    q.pose({
      body: [bodyDy, pitchBody], neck, head: [hpch, hy, sin(t * 0.7 + seed) * 0.03 + toss * 0.1 * sin(t * 18)],
      ears: 0.05 + 0.05 * sin(t * 0.9 + seed) + 0.3 * flick + 0.15 * sin(PI * clamp(hp ? hp.tau / HOP.total : 0)),
      tail: [tailUp, tailSide], feet,
    });
    if (q.bones.Jaw) { const chew = clamp(S.chew || 0) * 0.16 * (0.5 - 0.5 * cos(TAU * t / 0.55)); q.chain('Head', 'Jaw', E(clamp(S.jaw || 0) * 0.5 + chew + clamp(S.low || 0) * 0.1, 0, 0)); }
    this.setLids(max(blinkAt(t, seed * 7 + 3), 1 - clamp(S.eyes ?? 1)));
    this.holder.updateMatrixWorld(true);
    // face points: head centre and nose tip from the posed Head joint (+ the model's offsets), world space
    const hc = V(...cfg.hc), nz = V(...cfg.nz);
    this.headPoint.copy(q.toWorld(q.P.Head.clone().add(hc.clone().applyQuaternion(q.D.Head)))); this.nosePoint.copy(q.toWorld(q.P.Head.clone().add(nz.clone().applyQuaternion(q.D.Head))));
    this.stats = { gait: S.gait, trot, phase, hop: hp ? hp.ph : null };
    this.petState = { lying: lie, stance: {} }; this.v2State = { lying: lie };
    return this;
  }
}

/** the factory Sheep63.js uses: Sheep63Animal unless the old Beast63 is asked for (flag { old: true }, or window.SHEEP63_OLD / localStorage 'sheep63Old') */
export async function createSheep(kind, load, opts, Beast63) {
  const old = opts.old || (typeof window !== 'undefined' && (window.SHEEP63_OLD || (window.location && /[?&]sheepOld=1/.test(window.location.search))));
  if (old || !SHEEP_J[kind]) return Beast63.create(kind, load, opts);
  const { file, ...rest } = opts; void file; // the old GLB path is ignored: the new files are in SHEEP_J
  return Sheep63Animal.create(kind, load, rest);
}
