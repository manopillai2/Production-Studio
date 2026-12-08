// The family kitten for "What's Beneath the Christmas Tree?" Version 5 (opt-in: actor.kitten5 on the kitten card).
// A frozen adaptation of GlowPet.js (same approved Christmas Kitten, 46 unnamed joints mapped by what they move): it takes
// over the actor's skeleton each frame and gives it sit / curl-up postures, a head that looks where the story says,
// tail flicks, ear twitches, a head lift, purr breathing, a yawn, sleep, and contact with a hand (the head nudges toward it).
//   kitten5: { modes: [{t, m: 'sit'|'lie', d}], looks: [{t, to: [x,y,z] | actorIndex, d}], events: [{t, ev, d}], contact: [{from, to, who, hand}], sleep }
//   events: tail (two flicks), ear (one twitch), lift (head rises), yawn, purr (breathing for d seconds), hop
// All times are shot seconds; everything is a pure function of time.
import * as THREE from 'three';

const { PI, sin, cos, min, max, abs, atan2, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const clamp01 = (x) => min(1, max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const RAD = PI / 180;
const BONE = { body: 'joint_09', hips: 'joint_12', torso: 'joint_14', chest: 'joint_13', neck: 'joint_34', head: 'joint_33', ear: 'joint_38', tail: ['joint_25', 'joint_24', 'joint_23', 'joint_22'] };
const LEGS = { bl: ['joint_20', ['joint_03', 'joint_04', 'joint_18']], br: ['joint_17', ['joint_08', 'joint_15']], fr: ['joint_28', ['joint_06', 'joint_05', 'joint_26']], fl: ['joint_31', ['joint_11', 'joint_10', 'joint_29']] };

/** blend between keyed values: each cue blends from wherever the earlier ones had got to */
function chain(keys, t, value, mix) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  let j = i; while (j > 0 && t - keys[j].t < keys[j].d) j--;
  let v = value(keys[j]); for (let m = j + 1; m <= i; m++) v = mix(v, value(keys[m]), ease((t - keys[m].t) / max(1e-3, keys[m].d))); return v;
}
const pulse = (t, t0, d) => { const k = (t - t0) / d; return k > 0 && k < 1 ? sin(PI * k) : 0; };

export class Kitten5 {
  constructor(a, g) {
    this.a = a; this.g = g; const B = a.body; this.obj = B.obj; this.holder = a.holder; this.b = {}; this.rest = [];
    this.obj.traverse((o) => { if (o.isBone) { this.b[o.name] = o; const r = B.rig.rest.get(o); this.rest.push([o, r.q.clone(), r.p.clone()]); } });
    this.ok = !!(this.b[BONE.body] && this.b[BONE.head] && this.b[BONE.neck]);
    if (!this.ok) return;
    this.reset(); this.obj.updateMatrixWorld(true);
    this.H = this.obj.getWorldScale(V()).y; // model units to metres
    this.legs = Object.fromEntries(Object.entries(LEGS).map(([k, [leg, paws]]) => { const l = this.b[leg]; const inv = l.matrixWorld.clone().invert(); const ps = paws.filter((p) => this.b[p]).map((p) => ({ bone: this.b[p], rel: inv.clone().multiply(this.b[p].matrixWorld), y: this.b[p].getWorldPosition(V()).y })); return [k, { bone: l, paws: ps }]; }));
    this.floorY = min(...Object.values(this.legs).flatMap((l) => l.paws.map((p) => p.y))) - this.holder.position.y; // lowest paw joint, relative to the holder
  }
  reset() { for (const [b, q, p] of this.rest) { b.quaternion.copy(q); b.position.copy(p); b.scale.set(1, 1, 1); } this.obj.updateMatrixWorld(true); }
  turn(name, x, y = 0, z = 0) { // rotate a joint in the kitten's frame (x: nose down +, y: turn left +, z: roll)
    const bone = this.b[name]; if (!bone || (!x && !y && !z)) return;
    const q = this.holder.getWorldQuaternion(Q()); const wd = q.clone().multiply(Q().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))).multiply(q.clone().invert()); const pq = bone.parent.getWorldQuaternion(Q());
    bone.quaternion.premultiply(pq.clone().invert().multiply(wd).multiply(pq)); bone.updateMatrixWorld(true);
  }
  /** small, uneven, cat-like life: curious head tilts that move and then hold, kneading paws while purring, a travelling tail wave, weight shifts */
  alive(S, u, { wake, lay, purr }) {
    const T = u + (S.t0 || 0); const rnd = (i, k) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) - 0.5; };
    const held = (every, k, move) => { const n = Math.floor(T / every); const w = ease((T - n * every) / move); return rnd(n - 1, k) * (1 - w) + rnd(n, k) * w; };
    const roll = held(2.3, 1, 0.55) * 30 * RAD * wake, yaw = held(1.7, 2, 0.4) * 26 * RAD * wake, nod = held(2.9, 3, 0.6) * 14 * RAD * wake;
    this.turn(BONE.head, nod, yaw, roll); this.turn(BONE.neck, nod * 0.4, yaw * 0.3, roll * 0.25);
    this.turn(BONE.body, 0, held(4.1, 4, 1.2) * 5 * RAD * wake, held(3.7, 5, 1.1) * 6 * RAD * wake);
    this.turn(BONE.chest, sin(T * 2.3) * 2.2 * RAD, 0, 0);
    // kneading: the front paws press in turn while it purrs; awake and quiet, one paw lifts now and then
    const knead = purr * wake * (1 - lay); const n = Math.floor(T / 3.1); const lift = n % 2 ? pulse(T, n * 3.1 + 0.4, 0.9) * wake * (1 - lay) : 0;
    for (const [k, ph] of [['fl', 0], ['fr', PI]]) this.turn(this.legs[k].bone.name, -max(0, sin(T * 6.5 + ph)) * 20 * RAD * knead - (k === 'fl' ? lift * 38 * RAD : 0));
    BONE.tail.forEach((name, i) => this.turn(name, sin(T * 1.9 - i * 1.1) * (4 + i * 3) * RAD * wake, sin(T * 1.3 - i * 0.9) * (6 + i * 5) * RAD * wake + (i === 3 ? pulse(T, Math.floor(T / 2.6) * 2.6, 0.5) * sin(T * 14) * 22 * RAD * wake : 0), 0));
    this.turn(BONE.ear, 0, 0, pulse(T, Math.floor(T / 1.9) * 1.9 + 0.3, 0.35) * sin(T * 40) * 0.32 * wake);
  }
  /** where a look target is, in world space */
  point(at) { if (Array.isArray(at)) return V(...at).applyMatrix4(this.g.group.matrixWorld); const o = this.g.actors[at]; if (!o) return null; const hn = o.body?.rig.map.head?.name; const h = hn ? o.body.obj.getObjectByName(hn) : null; return h ? h.getWorldPosition(V()) : o.holder.getWorldPosition(V()).add(V(0, 0.8, 0)); }
  pose(S, u) {
    if (!this.ok) return;
    this.reset(); this.holder.updateMatrixWorld(true);
    const w = (m) => chain(S.modes || [{ t: 0, d: 0, m: 'sit' }], u, (k) => (k.m === m ? 1 : 0), (a, b, k) => a + (b - a) * k);
    const sit = w('sit'), lie = w('lie'), curl = w('curl'); const lay = max(lie, curl); const H = this.H;
    const tip = -34 * RAD * sit;
    this.turn(BONE.body, tip, lay * 12 * RAD, curl * 8 * RAD);
    const body = this.b[BONE.body]; const drop = sit * 0.075 + lay * 0.095;
    if (body && drop) { const wp = body.getWorldPosition(V()); wp.y -= drop * H; body.position.copy(body.parent.worldToLocal(wp)); body.updateMatrixWorld(true); }
    for (const [k, leg] of Object.entries(this.legs)) { const back = k[0] === 'b'; const fold = back ? sit * (-76 * RAD - tip) + lay * -80 * RAD : sit * -tip + lay * -78 * RAD; this.turn(leg.bone.name, fold); }
    // breathing; purring is a faster, smaller pulse on the torso
    const purr = (S.events || []).filter((e) => e.ev === 'purr').reduce((m, e) => max(m, ease((u - e.t) / 0.5) * ease((e.t + e.d - u) / 0.5)), 0);
    const sleepK = S.sleep != null ? ease((u - S.sleep) / 1.4) : 0;
    const breath = sin(u * (lay > 0.5 ? 1.9 : 2.6)) * (1 - 0.3 * sleepK); const tor = this.b[BONE.torso]; if (tor) { const k = 1 + 0.018 * breath + purr * 0.014 * sin(u * 44); tor.scale.set(k, k, 1); }
    // head: follows what interests it
    const looks = S.looks || [{ t: 0, d: 0, to: [0, 0.3, 4] }];
    const angles = (at) => { const p = this.point(at); if (!p) return [0, 0]; const d = p.sub(this.holder.getWorldPosition(V()).add(V(0, 0.26, 0))).applyQuaternion(this.holder.getWorldQuaternion(Q()).invert()); const raw = atan2(d.x, d.z); const keep = 1 - ease((abs(raw) - 1.9) / 0.9); return [max(-1.05, min(1.05, raw)) * keep, max(-0.62, min(0.35, -atan2(d.y, max(0.25, hypot(d.x, d.z))))) * keep]; };
    const [yaw, pitch] = chain(looks, u, (k) => angles(k.to), (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    let lift = 0, yawn = 0, ear = 0, tail = 0, hop = 0; for (const e of S.events || []) { if (e.ev === 'lift') lift = max(lift, ease((u - e.t) / 0.5) * ease((e.t + e.d - u) / 0.6)); if (e.ev === 'yawn') yawn = max(yawn, pulse(u, e.t, e.d)); if (e.ev === 'ear') ear = max(ear, pulse(u, e.t, e.d)); if (e.ev === 'tail') tail = max(tail, pulse(u, e.t, e.d)); if (e.ev === 'hop') hop = max(hop, pulse(u, e.t, e.d)); }
    const nose = -tip * 0.75; const wake = 1 - sleepK;
    this.turn(BONE.neck, nose * 0.4 + pitch * 0.45 * wake - lift * 10 * RAD - yawn * 14 * RAD + sleepK * 18 * RAD, yaw * 0.45 * wake + sleepK * 12 * RAD, 0);
    this.turn(BONE.head, nose * 0.4 + pitch * 0.5 * wake - lift * 14 * RAD - yawn * 26 * RAD + sleepK * 20 * RAD, yaw * 0.5 * wake + sleepK * 20 * RAD, (sleepK * 12 + (curl + lie) * 3 * sin(u * 0.4)) * RAD);
    // ear twitch: three quick flicks inside the event; the other ear flicks now and then, but never in a clue shot's quiet
    this.turn(BONE.ear, 0, 0, ear * sin(u * 52) * 0.5 + max(0, sin(u * 1.17 + 0.4)) ** 14 * sin(u * 21) * 0.22 * wake * (S.idleEar === false ? 0 : 1));
    // tail: curls round when asleep; flicks twice in a tail event; sways gently otherwise
    BONE.tail.forEach((n, i) => this.turn(n, (tail * -14 + lay * 6) * RAD, (sin(u * 1.5 - i * 0.8) * 9 * wake * (1 - lay * 0.7) + tail * sin(u * 16 - i * 0.7) * 24 + lay * 28 * (1 + i * 0.2)) * RAD, 0));
    this.holder.position.y = (S.y0 ?? this.holder.position.y) + hop * 0.05;
    if (S.alive9) this.alive(S, u, { wake, lay, sit, purr });
    // contact: lean the head into a hand (the hand's palm is the target), then keep the hand and the fur together
    this.gap = null;
    for (const c of S.contact || []) {
      const wgt = ease((u - c.from) / 0.6) * ease((c.to - u) / 0.5); if (wgt <= 0) continue;
      const o = this.g.actors[c.who]; const hb = o?.body?.rig.map[c.hand === 'left' ? 'lHand' : 'rHand']; const hand = hb && o.body.obj.getObjectByName(hb.name); if (!hand) continue;
      this.holder.updateMatrixWorld(true); const head = this.b[BONE.head].getWorldPosition(V()); const palm = hand.getWorldPosition(V()); const d = palm.clone().sub(head); d.y = 0;
      const reach = max(0, d.length() - 0.05) * wgt; const dir = d.normalize(); const step = min(reach, S.alive9 ? 0.13 : 0.06);
      this.holder.position.x += dir.x * step; this.holder.position.z += dir.z * step; // the kitten shifts toward the hand
      const q = this.holder.getWorldQuaternion(Q()).invert(); const loc = dir.clone().applyQuaternion(q); const yawIn = atan2(loc.x, loc.z);
      this.turn(BONE.neck, 6 * RAD * wgt, max(-0.6, min(0.6, yawIn)) * 0.4 * wgt, 0); this.turn(BONE.head, 8 * RAD * wgt, max(-0.6, min(0.6, yawIn)) * 0.4 * wgt, (sin(u * 3.5) * 8 * wgt) * RAD);
      if (S.alive9) { const rub = sin((u - c.from) * 2.4); this.turn(BONE.neck, -10 * RAD * wgt * max(0, rub), 0, 0); this.turn(BONE.head, -14 * RAD * wgt * max(0, rub), 0, 22 * RAD * wgt * rub); } // pushes up and rubs its head into the hand
    }
    // paws follow their legs (they hang from a different joint in this rig)
    this.holder.updateMatrixWorld(true);
    for (const leg of Object.values(this.legs)) for (const p of leg.paws) { const m = leg.bone.matrixWorld.clone().multiply(p.rel); const local = p.bone.parent.matrixWorld.clone().invert().multiply(m); local.decompose(p.bone.position, p.bone.quaternion, p.bone.scale); p.bone.updateMatrixWorld(true); }
    // never below the floor
    let low = Infinity; const v = V(); for (const leg of Object.values(this.legs)) for (const p of leg.paws) low = min(low, p.bone.getWorldPosition(v).y);
    const want = (S.y0 ?? 0) + this.floorY; this.lowest = low; if (low < want) { this.holder.position.y += want - low; this.holder.updateMatrixWorld(true); }
    // blinks (eyes closed asleep): the lids are the texture swap GlowPet does; here a gentle eyelid is left to the model
  }
}

/** Called each frame for the shot's kitten actor(s). */
export function petPose(g, u) {
  for (const a of g.actors) { if (!a.actor.kitten5 || !a.body?.obj || a.body.rig?.quad !== true) continue; a.pet5 ||= new Kitten5(a, g); const S = a.actor.kitten5; S.y0 ??= a.holder.position.y; a.pet5.pose(S, u); }
}
