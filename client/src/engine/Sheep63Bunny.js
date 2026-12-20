// Ep 63 v5 (user, 19 Dec 2026): "the bunny is not looking cute": Clover rebuilt the Jingle way. Our own geometry (chars/build_bunny63_j.py -> episode-63-cast/j/bunny.glb:
// round head, big glossy catchlight eyes, pink nose + Y mouth, long ears with pink inside, tan/cream coat with a white belly, cotton tail), a real armature, and this file's direct
// bone posing (the rest pose is SITTING; every pose is a delta in model axes: rx > 0 pitches the part forward/down, ry > 0 turns it to the animal's left).
// Bunny63J extends Bunny63 (Sheep63Animals.js: the hop table, peek / out windows, the interface Sheep63.js drives) and replaces the model and the pose.
// The old Bunny63 stays as the fallback: ?bunnyOld=1 or createBunny(load, Bunny63, { old: true }).
// Moments: peek out of the burrow; hop out; PAUSE and sit up on the hind legs (nose wiggle, ear flick, ears up, looking at the kids); hop (crouch, push, stretch, land front paws first, ears trailing);
// the hat drag (head down, mouth on the bobble, backing in).
import * as THREE from 'three';
import { Bunny63, bunnyTable, BUNNY } from './Sheep63Animals.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, abs, max, min, atan2, hypot } = Math;
const TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const win = (t, a, b, ei = 0.4, eo = 0.4) => sm((t - a) / ei) * (1 - sm((t - b) / eo));
const E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const D2R = PI / 180;

// the hop legs: out of the hole in ONE small hop to the mouth of the burrow, a PAUSE (sit up, look at the kids), then one hop to the out-mark; the drag back is unchanged
const LEGS_J = [
  [120.2, 120.8, [[1.68, -6.55]]],
  [122.0, 122.6, [[BUNNY.BR[0], BUNNY.BR[1]]]],
  [135.1, 136.4, [[1.67, -6.55], [BUNNY.BB[0] - 0.02, BUNNY.BB[1] + 0.02]], { back: true }],
];
const SIT1 = [120.95, 121.95]; // the pause beat at the mouth of the burrow
const SIT2 = [122.9, 124.2]; // sits up at BR on "bunny"
const FLICKS = [[121.15, 'L'], [121.6, 'R'], [123.1, 'L'], [123.7, 'R'], [133.6, 'L'], [100.4, 'R'], [1.9, 'L']];
const NOSE_BURSTS = [120.95, 121.5, 123.0, 134.2, 100.2, 1.6];
const IN_HOLE = 0.72; // size inside the burrow (peek, mouth, drag back); full size once she has hopped out
const HOPH = 1.55; // the hop arc of the table x this

const PI2 = PI / 2; void PI2;

export class Bunny63J extends Bunny63 {
  static async create(load, file = 'episode-63-cast/j/bunny') {
    let scene = null, ph = false; try { scene = await load(file); } catch { scene = null; }
    if (!scene) return null; void ph;
    const holder = new THREE.Group(); holder.name = 'clover'; holder.add(scene);
    scene.traverse((o) => { if (!o.isMesh) return; const mats = [].concat(o.material).map((m) => { const c = m.clone(); c.metalness = 0; return c; }); o.material = Array.isArray(o.material) ? mats : mats[0]; });
    return new Bunny63J(holder, scene);
  }
  constructor(holder, scene) {
    super({ holder, b: {}, restPos: {}, restQ: {} });
    this.table = bunnyTable(182, LEGS_J); this.model = scene; this.holder = holder; this.group = holder; this.group.visible = false; this.v5 = true;
    this.bones = {}; this.order = []; scene.traverse((o) => { if (o.isBone) { this.bones[o.name] = o; this.order.push(o); } });
    holder.updateMatrixWorld(true);
    this.restW = {}; this.restPos = {}; this.restWp = {}; this.restLocalQ = {};
    for (const b of this.order) { this.restW[b.name] = b.getWorldQuaternion(new THREE.Quaternion()); this.restPos[b.name] = b.position.clone(); this.restLocalQ[b.name] = b.quaternion.clone(); this.restWp[b.name] = b.parent.getWorldQuaternion(new THREE.Quaternion()); }
    this.lids = ['LidL', 'LidR'].map((n) => this.bones[n]).filter(Boolean); this.setLids(0);
    this.restY = { L: this.bones.RearPawL.getWorldPosition(V()).y, R: this.bones.RearPawR.getWorldPosition(V()).y };
    this.Dq = {}; this.Doff = {}; this.sit = 0;
  }
  setLids(v) { const s = max(0.001, clamp(v)); for (const b of this.lids) b.scale.setScalar(s); }
  /** set the pose of one bone: euler delta in model axes (+ an optional offset in model axes) */
  _d(name, rx = 0, ry = 0, rz = 0, off = null) { this.Dq[name] = [rx, ry, rz]; if (off) this.Doff[name] = off; }
  _apply() {
    for (const b of this.order) {
      const n = b.name; const d = this.Dq[n]; const rw = this.restW[n]; const rp = this.restWp[n];
      if (!d) { b.quaternion.copy(this.restLocalQ[n]); } else { b.quaternion.copy(rp.clone().invert().multiply(E(d[0], d[1], d[2])).multiply(rw)); }
      b.position.copy(this.restPos[n]); const o = this.Doff[n]; if (o) b.position.add(V(...o).applyQuaternion(rp.clone().invert()));
    }
  }
  /** nearest hop: crouch amount before the next hop start, recover amount after the last one */
  _hopCtx(t) {
    let crouch = 0, rec = 0;
    for (let d = 0; d <= 0.24; d += 0.03) { if (this.where(t + d).mv > 0.5) { crouch = 1 - d / 0.24; break; } }
    if (this.where(t).mv < 0.5) for (let d = 0; d <= 0.22; d += 0.03) { if (this.where(t - d).mv > 0.5) { rec = 1 - d / 0.22; break; } }
    return { crouch: sm(crouch), rec: sm(rec) };
  }
  /** keep a hind foot flat on the ground: search the thigh angle so the toe is at ground level (local y of the model = 0 + sink) */
  _plantHind(s, toeY, sit, hipsPitch) {
    const toe = `RearPaw${s}`; const heel = `RearLwr${s}`; let best = 0, bd = 9;
    for (let a = -0.3; a <= 1.3; a += 0.05) {
      const k = 0.55;
      this._d(`RearUpr${s}`, a, 0, 0); this._d(heel, -a * k, 0, 0); this._d(toe, -(hipsPitch + a * (1 - k)) , 0, 0);
      this._apply(); this.holder.updateMatrixWorld(true);
      const e = this._toeEnd(s); const dd = abs(e) + 0.012 * (a - 0.2) ** 2;
      if (dd < bd) { bd = dd; best = a; }
    }
    const k = 0.55; this._d(`RearUpr${s}`, best, 0, 0); this._d(heel, -best * k, 0, 0); this._d(toe, -(hipsPitch + best * (1 - k)), 0, 0);
  }
  _toeEnd(s) { const p = this.bones[`RearPaw${s}`].getWorldPosition(V()); return (p.y - this.holder.position.y) - this.restY[s]; }
  pose(t, ctx) {
    const w = this.where(t); const peek = this.peekAt(t); const out = this.outAt(t);
    this.group.visible = out || peek > 0.02;
    const hc = this._hopCtx(t);
    const air = out ? w.air : 0; const inAir = out && air > 0 && air < 1 && w.mv > 0.5; const ext = inAir ? sin(PI * air) ** 0.85 : 0; const u = inAir ? air : 0;
    const crouch = out && !inAir ? hc.crouch : 0; const rec = out && !inAir ? hc.rec : 0;
    const sitUp = out ? max(win(t, SIT1[0], SIT1[1], 0.35, 0.3), win(t, SIT2[0], SIT2[1], 0.4, 0.5)) * (1 - hc.crouch) : 0;
    const su = sm(sitUp); const drag = win(t, 134.9, 136.5, 0.2, 0.2);
    const hop = out ? w.hop * HOPH : 0; let X = w.x, Z = w.z, hd = w.heading;
    let yBase = ctx.support(X, Z);
    if (!out) { const d = V(sin(BUNNY.BB[2] * D2R), 0, cos(BUNNY.BB[2] * D2R)); X = BUNNY.BB[0] - d.x * (0.2 - 0.15 * peek); Z = BUNNY.BB[1] - d.z * (0.2 - 0.15 * peek); hd = BUNNY.BB[2] * D2R; yBase = ctx.support(X, Z) + 0.0; }
    this.Dq = {}; this.Doff = {};
    // alertness and look
    const look = ctx.look?.p || null; const lw = clamp(ctx.look?.w ?? 0.4);
    const alert = clamp(lw * 0.5 + 0.6 * su + 0.5 * peek + 0.4 * ext + 0.15);
    // body: sitting rest; crouch (anticipation), flight (stretch), landing absorb, sit up (rear up on the hind legs)
    const breath = sin(TAU * t * 0.42) * 0.5 + 0.5; const pitch = (0.10 * crouch + 0.58 * ext + 0.06 * rec + 0.05 * breath * (1 - ext)) - 0.30 * su;
    this._d('Hips', pitch, 0, 0, [0, -0.012 * crouch - 0.008 * rec + 0.004 * breath, 0]);
    this._d('Spine', 0.06 * ext - 0.10 * su, 0, 0); this._d('Chest', 0.05 * crouch + 0.06 * ext - 0.08 * su - 0.012 * breath, 0, 0);
    // head: looks at the target (yaw/pitch split neck/head); level in flight; up for the sit-up
    let yaw = 0, pit = 0;
    if (look && !inAir) { const m = this.group.matrixWorld.clone().invert(); const hp = this._head.clone(); const lp = look.clone(); hp.applyMatrix4(m); lp.applyMatrix4(m); const l = lp.sub(hp); yaw = clamp(atan2(l.x, max(0.05, l.z)), -1.0, 1.0) * clamp(lw + 0.2); pit = clamp(atan2(-l.y, max(0.2, hypot(l.x, l.z))), -0.5, 0.5) * clamp(lw + 0.1); }
    const lookUp = -0.1 * su; const dragDip = 0.35 * drag; const peekUp = -0.18 * peek;
    const netBody = pitch; // the head keeps level: take the body pitch back out
    this._d('Neck', 0.5 * pit + dragDip - netBody * 0.35 + lookUp * 0.5 + peekUp * 0.5, yaw * 0.45, 0);
    this._d('Head', 0.5 * pit + 0.3 * drag - netBody * 0.4 + lookUp * 0.5 + peekUp * 0.5 - 0.12 * ext, yaw * 0.55, sin(t * 0.7) * 0.02);
    // ears: relaxed lean -> upright when alert; trail back in the air; flicks
    for (const [s, sg] of [['L', 1], ['R', -1]]) {
      let fl = 0; for (const [ft, side] of FLICKS) if (side === s) { const f = t - ft; if (f >= 0 && f < 0.3) fl = max(fl, sin(PI * f / 0.3)); }
      const lean = (1 - alert) * 0.22; const trail = -0.85 * ext - 0.15 * crouch;
      this._d(`Ear${s}`, trail + 0.12 * lean, 0, -sg * (lean * 0.55 + 0.4 * fl));
      this._d(`Ear${s}2`, -0.35 * ext + 0.1 * (1 - alert) + sin(TAU * 0.9 * t + (sg > 0 ? 0 : 2)) * 0.02 - 0.25 * fl, 0, sg * (0.1 * (1 - alert) + 0.15 * fl));
    }
    // front legs: planted; reach in the air; tucked up to the chest when sitting up; hat drag keeps them planted
    for (const [s, sg] of [['L', 1], ['R', -1]]) {
      const reach = -1.05 * ext + 0.15 * crouch; const tuck = su;
      this._d(`FrontLeg${s}`, reach + 0.30 * tuck - 0.4 * pitch * (1 - tuck), 0, 0);
      this._d(`FrontLwr${s}`, -0.2 * ext - 0.35 * tuck + 0.3 * pitch * (1 - tuck), 0, 0);
      this._d(`FrontPaw${s}`, 0.3 * ext + 0.2 * tuck - 0.15 * pitch * (1 - tuck), 0, 0);
    }
    this._d('Tail', -0.3 * ext - 0.25 * su + sin(TAU * 0.5 * t) * 0.04, sin(t * 2.0) * 0.12 * (1 + ext), 0);
    // nose: breathing wiggle, bursts on the cues
    let nb = 0; for (const c of NOSE_BURSTS) { const f = t - c; if (f >= 0 && f < 0.7) nb = max(nb, sin(PI * f / 0.7) * (0.55 + 0.45 * sin(TAU * 7 * f))); }
    const br = 0.25 + 0.3 * sin(TAU * 1.1 * t) + 0.9 * nb + (ctx.sniff || 0) * 0.8;
    this._d('Nose', -0.12 * br, 0, 0, [0, 0.0016 * br, 0]);
    if (this.bones.Nose) this.bones.Nose.scale.setScalar(1 + 0.12 * clamp(br, 0, 1.4));
    // hind legs: flat on the ground (planted) or stretched back in flight; whole pose in model axes
    const hipsPitch = pitch;
    if (inAir) { for (const s of ['L', 'R']) { this._d(`RearUpr${s}`, 0.85 * ext - 0.25 * sm((u - 0.7) / 0.3) * 0, 0, 0); this._d(`RearLwr${s}`, 0.4 * ext, 0, 0); this._d(`RearPaw${s}`, -hipsPitch * 0.0 + 0.55 * ext - 0.2, 0, 0); } this._apply(); }
    else { this._apply(); this.holder.updateMatrixWorld(true); for (const s of ['L', 'R']) this._plantHind(s, 0, su, hipsPitch); this._apply(); }
    // the group
    this.holder.position.set(X, yBase + hop, Z); this.holder.rotation.set(0, hd, 0); this.holder.scale.setScalar(IN_HOLE + (1 - IN_HOLE) * sm((t - 120.2) / 0.6) * (1 - sm((t - 135.5) / 1.0))); // smaller while she is in the burrow (user, 19 Dec 2026: 4K)
    if (!out) this.holder.position.y = yBase;
    this.setLids(max(0, 1 - clamp(ctx.eyes ?? 1)) + this._blink(t));
    this.holder.updateMatrixWorld(true);
    this._head = this.bones.Head.getWorldPosition(V()); this._nose = this.bones.Nose ? this.bones.Nose.getWorldPosition(V()) : this._head.clone();
    this._back = this.bones.Spine.getWorldPosition(V()).add(V(0, 0.045, 0)); this.state = { ...w, sitUp, peek, out, drag };
    return this.state;
  }
  _blink(t) { const i = Math.floor(t / 3.3); let v = 0; for (const k of [i - 1, i]) { const c = k * 3.3 + (Math.sin(k * 12.9898) * 0.5 + 0.5) * 2.2; const d = abs(t - c); if (d < 0.09) v = max(v, 1 - d / 0.09); } return v; }
  headPoint() { return this._head.clone().add(V(0, 0.04, 0)); }
  mouthPoint() { return this._nose.clone().add(V(0, -0.03, 0.0)); }
  pawPoints() { const o = {}; for (const n of ['FrontPawL', 'FrontPawR', 'RearPawL', 'RearPawR']) if (this.bones[n]) o[n] = this.bones[n].getWorldPosition(V()); return o; }
}

/** the factory Sheep63.js uses: the new bunny unless ?bunnyOld=1 / window.BUNNY63_OLD / { old: true } (or the GLB is missing) */
export async function createBunny(load, Bunny63Old, opts = {}) {
  const old = opts.old || (typeof window !== 'undefined' && (window.BUNNY63_OLD || (window.location && /[?&]bunnyOld=1/.test(window.location.search))));
  if (!old) { const b = await Bunny63J.create(load); if (b) return b; }
  return Bunny63Old.create(load);
}
