// "Where Is Santa?" Version 4 (episode 42): the Version 3 film (frozen, extended here) plus the new ending: Santa kneels,
// takes two wrapped presents out of his sack and hands one to each child (the children take them with both hands).
// Opt-in: shots with setting.santa4. Gifts are never teleported: each gift follows one continuous path
// (sack -> Santa's hands -> the child's hands -> the child's chest) and every hand target is derived from the gift's position.
import * as THREE from 'three';
import { Santa3Stage } from './Santa3.js';
import { Santa2Stage } from './Santa2.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, min, max, sin, cos } = Math;
const clamp01 = (x) => max(0, min(1, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };

/** Where the sack stands, and when each present is taken, carried, handed over and let go. Song time (seconds). */
export const SACK = V(9.72, 0, 0.72);
export const GIFTS = [
  { who: 'girl', tg: 126.1, tl: 127.3, tp: 128.7, tc: 128.9, tr: 129.4, th: 130.4, body: '#E4569B', ribbon: '#FFE6A3', rest: [0.03, -0.05] },
  { who: 'boy', tg: 131.6, tl: 132.8, tp: 134.2, tc: 134.4, tr: 134.9, th: 135.9, body: '#2F86E8', ribbon: '#FFE6A3', rest: [-0.05, 0.08] },
];
const W = 0.2, H = 0.15; // present: 20 x 15 x 20 cm

/** the finale: everybody moves to the gift-giving layout (written over the Version 3 story from 121.9 s on) */
function restage4(story) {
  const K = (t, v, d) => ({ t, ...v, d });
  const c = story.cast;
  const drop = (n, t0) => { const s = c[n]; s.moves = s.moves.filter((m) => m.t0 < t0); for (const a of ['look', 'mood', 'kneel', 'bounce']) s[a] = (s[a] || []).filter((k) => (k.t ?? k[0]) < t0); for (const h of ['l', 'r']) s.hands[h] = s.hands[h].filter((k) => k.t < t0); };
  for (const n of ['girl', 'boy', 'mommy']) drop(n, 122.0);
  drop('santa', 124.0);
  const move = (n, t0, t1, x, z, ry, o) => c[n].moves.push({ t0, t1, to: [x, z], ry, ...(o || {}) });
  const look = (n, t, at, d = 0.6) => c[n].look.push(K(t, { at }, d));
  const mood = (n, t, m) => c[n].mood.push(K(t, { m }, 0.4));
  const hand = (n, s, t, g, o = {}, d = 0.7) => c[n].hands[s].push(K(t, { g, ...o }, d));
  const both = (n, t, g, o = {}, d = 0.7) => { hand(n, 'l', t, g, o, d); hand(n, 'r', t, g, o, d); };
  // layout: Santa kneels beside the reindeer, the sack at his left; the children stand in front of him, facing him
  move('girl', 122.3, 124.3, 8.95, -0.05, 1.3); move('boy', 122.4, 124.4, 8.4, 0.62, 1.7); move('mommy', 122.6, 125.0, 7.85, 0.2, 1.4);
  move('girl', 130.7, 131.9, 8.7, -0.3, 1.3); move('boy', 130.6, 131.9, 9.05, 0.62, 1.85);
  move('santa', 122.2, 124.2, 9.45, 0.25, -2.1); move('santa', 130.5, 131.5, 9.45, 0.25, -0.82);
  // Santa
  c.santa.kneel.push(K(124.4, { v: 1 }, 1.4));
  both('santa', 124.2, 'belly', {}, 0.6);
  look('santa', 124.2, 'kids', 0.5); look('santa', 125.2, 'sack', 0.5); look('santa', 126.2, 'gift0', 0.4); look('santa', 128.0, 'girl', 0.6);
  look('santa', 129.5, 'girl', 0.5); look('santa', 130.7, 'sack', 0.5); look('santa', 131.7, 'gift1', 0.4); look('santa', 133.4, 'boy', 0.6); look('santa', 135.2, 'kids', 0.6); look('santa', 136.4, 'mommy', 0.5); look('santa', 137.4, 'camera', 0.6);
  mood('santa', 124.2, 'joy'); mood('santa', 129.6, 'joy'); mood('santa', 135.2, 'joy');
  GIFTS.forEach((g, j) => {
    hand('santa', 'l', g.tg - 1.0, 'gxTop', { j }, 0.8);
    hand('santa', 'r', g.tg + 0.1, 'belly', {}, 0.5); hand('santa', 'r', g.tg + 0.4, 'gxSide', { j }, 0.7); hand('santa', 'l', g.tg + 0.5, 'gxSide', { j }, 0.6);
    both('santa', g.tr, 'belly', {}, 0.7);
  });
  hand('santa', 'l', 136.6, 'wave'); hand('santa', 'l', 142.8, 'rest', {}, 1.2); both('santa', 143.2, 'rest', {}, 0.8);
  // the children
  look('girl', 124.5, 'santa', 0.6); mood('girl', 124.5, 'joy'); look('boy', 124.6, 'santa', 0.6); mood('boy', 124.6, 'wonder'); look('mommy', 124.5, 'kids', 0.6); mood('mommy', 124.5, 'joy');
  look('girl', 125.4, 'sack', 0.5); look('boy', 125.6, 'sack', 0.5); mood('girl', 125.6, 'wonder');
  look('girl', 126.6, 'gift0', 0.5); look('boy', 126.9, 'gift0', 0.6); look('mommy', 126.8, 'girl', 0.6);
  hand('girl', 'l', 127.6, 'gxUnder', { j: 0 }, 1.0); hand('girl', 'r', 127.6, 'gxUnder', { j: 0 }, 1.0);
  look('girl', 128.4, 'gift0', 0.4); mood('girl', 128.9, 'joy'); look('girl', 129.9, 'santa', 0.6); look('boy', 129.3, 'girl', 0.6); mood('boy', 129.4, 'joy');
  look('mommy', 129.2, 'girl', 0.6); mood('mommy', 129.2, 'joy'); hand('mommy', 'r', 129.5, 'heart', {}, 0.7);
  look('girl', 131.0, 'boy', 0.6); look('boy', 130.9, 'sack', 0.5); mood('boy', 131.2, 'wonder'); look('boy', 132.0, 'gift1', 0.5); look('mommy', 131.6, 'boy', 0.6);
  hand('boy', 'l', 133.0, 'gxUnder', { j: 1 }, 1.0); hand('boy', 'r', 133.0, 'gxUnder', { j: 1 }, 1.0);
  look('boy', 133.8, 'gift1', 0.4); mood('boy', 134.4, 'joy'); look('boy', 135.4, 'santa', 0.6); look('girl', 134.6, 'boy', 0.6); mood('girl', 134.6, 'joy');
  look('girl', 136.0, 'santa', 0.6); look('boy', 137.0, 'camera', 0.7); look('girl', 137.4, 'camera', 0.7); look('mommy', 135.2, 'santa', 0.6); mood('mommy', 135.4, 'joy');
  hand('mommy', 'r', 136.8, 'wave'); hand('mommy', 'r', 142.6, 'rest', {}, 1.2);
  for (const n of ['girl', 'boy', 'mommy']) c[n].mood.push(K(139.5, { m: 'joy' }, 0.4));
  for (const n of ['girl', 'boy', 'mommy', 'santa']) { for (const a of ['look', 'mood', 'kneel']) c[n][a].sort((p, q) => p.t - q.t); for (const h of ['l', 'r']) c[n].hands[h].sort((p, q) => p.t - q.t); c[n].moves.sort((p, q) => p.t0 - q.t0); delete c[n].path; delete c[n].lookSlow; }
  // the reindeer watches, ears and bells, no pat
  const d = story.deer; d.head = d.head.filter((k) => k.t < 124.0).concat([K(124.5, { m: 'santa' }, 0.8), K(129.0, { m: 'kids' }, 0.9), K(131.0, { m: 'santa' }, 0.9), K(133.6, { m: 'kids' }, 0.9), K(135.6, { m: 'shake' }, 0.4), K(136.4, { m: 'camera' }, 0.9)]);
  d.soft = d.soft.filter(([a]) => a < 100); d.jingle = d.jingle.concat([[127.0, 128.0], [133.4, 134.4], [135.6, 136.8]]);
}

function giftMesh(g) {
  const o = new THREE.Group(); const body = new THREE.MeshStandardMaterial({ color: g.body, roughness: 0.55 }), rb = new THREE.MeshStandardMaterial({ color: g.ribbon, roughness: 0.4, metalness: 0.15 });
  const box = (w, h, d, m) => { const x = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); x.castShadow = true; return x; };
  o.add(box(W, H, W, body), box(W * 1.03, H * 1.02, W * 0.17, rb), box(W * 0.17, H * 1.02, W * 1.03, rb));
  const top = H / 2;
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(W * 0.12, W * 0.04, 8, 16), rb); l.position.set(s * W * 0.12, top + W * 0.07, 0); l.rotation.set(0.2, s * 0.55, 0); o.add(l); }
  const k = new THREE.Mesh(new THREE.SphereGeometry(W * 0.06, 10, 8), rb); k.position.y = top + W * 0.04; o.add(k);
  return o;
}
function sackMesh() {
  const o = new THREE.Group(); const cloth = new THREE.MeshStandardMaterial({ color: '#C4283A', roughness: 0.85 }), trim = new THREE.MeshStandardMaterial({ color: '#FFF3DC', roughness: 0.8 });
  const pts = [[0, 0], [0.2, 0.01], [0.3, 0.12], [0.31, 0.26], [0.25, 0.38], [0.2, 0.44], [0.24, 0.5], [0.205, 0.485]].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), cloth); body.castShadow = true; body.material.side = THREE.DoubleSide;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 22), trim); band.rotation.x = PI / 2; band.position.y = 0.45;
  o.add(body, band); return o;
}

export class Santa4Stage extends Santa3Stage {
  static async create(assetsByName) {
    const s = await Santa3Stage.create(assetsByName); Object.setPrototypeOf(s, Santa4Stage.prototype);
    s.sack = sackMesh(); s.sack.position.copy(SACK); s.sack.scale.setScalar(0.85); s.group.add(s.sack);
    s.gifts = GIFTS.map((g) => { const m = giftMesh(g); s.group.add(m); return m; });
    restage4(s.story);
    return s;
  }

  shoulderMid(P) { return P.b.lArm.getWorldPosition(V()).add(P.b.rArm.getWorldPosition(V())).multiplyScalar(0.5); }
  fwd(P) { return V(0, 0, 1).applyQuaternion(P.q); }
  lat(P) { return V(1, 0, 0).applyQuaternion(P.q); }
  /** where the child holds the present out to receive it */
  childHold(P) { return this.shoulderMid(P).addScaledVector(this.fwd(P), 0.22).add(V(0, -0.25, 0)); }
  childChest(P) { return this.shoulderMid(P).addScaledVector(this.fwd(P), 0.2).add(V(0, -0.24, 0)); }
  sackPoint(j) { return SACK.clone().add(V(GIFTS[j].rest[0], 0.47, GIFTS[j].rest[1])); }

  /** the single path of present j over time: {pos, by} (by = who carries it) */
  giftAt(j, t) {
    const g = GIFTS[j]; const S = this.actors.santa, C = this.actors[g.who];
    if (t < g.tg) return { pos: this.sackPoint(j), by: 'sack' };
    const hc = this.childHold(C);
    if (t < g.tp) {
      const sh = this.shoulderMid(S); const f = this.fwd(S), l = this.lat(S);
      const carry = sh.clone().addScaledVector(f, 0.34).add(V(0, -0.36, 0));
      if (t < g.tl) { // lift out of the sack with the left hand, forward over the knee
        const a = this.sackPoint(j), ctrl = sh.clone().addScaledVector(f, 0.3).addScaledVector(l, 0.3).add(V(0, -0.15, 0)); const u = ease((t - g.tg) / (g.tl - g.tg));
        return { pos: a.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(ctrl, 2 * u * (1 - u)).addScaledVector(carry, u * u), by: 'santa' };
      }
      return { pos: carry.lerp(hc, ease((t - g.tl) / (g.tp - g.tl))), by: 'santa' };
    }
    if (t < g.tr + 0.1) return { pos: hc, by: t < g.tc ? 'santa' : 'both' };
    return { pos: hc.lerp(this.childChest(C), ease((t - g.tr - 0.1) / (g.th - g.tr - 0.1))), by: 'child' };
  }

  spot(name, P) {
    if (name === 'sack') return SACK.clone().add(V(0, 0.45, 0));
    if (name === 'gift0' || name === 'gift1') return this.giftAt(+name.slice(4), this.t).pos;
    return super.spot(name, P);
  }

  gesture(P, s, k, t) {
    if (!k.g.startsWith('gx')) return super.gesture(P, s, k, t);
    const side = s === 'l' ? 1 : -1; const gi = this.giftAt(k.j, t); const pos = gi.pos; const lat = this.lat(P);
    const dir = (x, y, z) => V(side * x, y, z).applyQuaternion(P.q).normalize();
    switch (k.g) {
      case 'gxTop': return { p: pos.clone().add(V(0, H / 2 + 0.03, 0)), curl: 0.35, palm: V(0, -1, 0), roll: 1.3, bend: 0.5 };
      case 'gxSide': return { p: pos.clone().addScaledVector(lat, side * (W / 2 + 0.02)), curl: 0.3, palm: dir(-1, 0.05, 0), roll: 0.85, bend: 0.45 };
      default: return { p: pos.clone().add(V(0, -(H / 2 + 0.03), 0)).addScaledVector(lat, side * 0.05), curl: 0.18, palm: V(0, 1, 0), roll: 1.3, bend: 0.45 }; // gxUnder
    }
  }

  pose(t, camera, solo = null, building = false) {
    super.pose(t, camera, solo, building);
    GIFTS.forEach((g, j) => {
      const m = this.gifts[j]; const gi = this.giftAt(j, t); const C = this.actors[g.who], S = this.actors.santa;
      const carrier = gi.by === 'child' || gi.by === 'both' ? C : S; const yaw = Math.atan2(this.fwd(carrier).x, this.fwd(carrier).z);
      m.position.copy(gi.pos); m.quaternion.setFromEuler(new THREE.Euler(gi.by === 'child' ? -0.3 * ease((t - g.tr) / 0.8) : gi.by === 'sack' ? 0.2 : 0, gi.by === 'sack' ? 0.5 + j : yaw, gi.by === 'sack' ? (j ? -0.15 : 0.12) : 0, 'YXZ'));
      m.visible = !building;
    });
  }

  deerPose(t) {
    // Version 3 lowers the head to Santa's mitten at 129.6-133.4; here nobody pats, so skip that nudge
    this.deer.userData.nudge = null;
    Santa2Stage.prototype.deerPose.call(this, t);
    const D = this.deer.userData; this.deer.updateMatrixWorld(true);
    const sl = this.sleigh;
    this.shafts.forEach((m, i) => { const side = i ? 1 : -1; const a = sl.localToWorld(V(0.98, 0.36, side * 0.31)); const b = D.tugs[i].getWorldPosition(V()); m.position.copy(a).lerp(b, 0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); });
    const seated = t < 13.35;
    this.reins.forEach((r, i) => { const side = i ? 1 : -1; const bit = D.bit(side); const ring = D.ringAt(side); const end = seated ? this.actors.santa.palmOf(side < 0 ? 'r' : 'l') : sl.localToWorld(V(0.96, 0.92, side * 0.12)); const mid = ring.clone().lerp(end, 0.5); mid.y -= seated ? 0.05 : 0.12;
      r.geometry.dispose(); r.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([bit, ring, mid, end]), 30, 0.007, 6, false); });
  }
}
