// "Where Is Santa?" Version 10 (episode 42, the user's feedback on preview v2, 7 Dec 2026). The V9 film (frozen, extended here).
// Opt-in: shots with setting.santa10 (checked BEFORE santa9). Everything is a pure function of song time.
// Register: projects/ep33-where-is-santa/v8/REGISTER.md.
import * as THREE from 'three';
import { Santa9Stage } from './Santa9.js';
import { OPT as SET_OPT } from './Santa9Set.js';
import { SACK, GIFTS } from './Santa4.js';
import DATA from './santa-data.json';
import { buildSnowman } from './Santa10Snowman.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, min, max, abs, atan2, hypot, floor } = Math;
const clamp01 = (x) => max(0, min(1, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
const K = (t, v, d) => ({ t, ...v, d });
const cue = (list, items, a, b) => { const keep = list.filter((k) => !(k.t >= a && k.t <= b)).concat(items); list.length = 0; list.push(...keep.sort((p, q) => p.t - q.t)); };

const SANTA_AT = [9.45, 0.6];
const GIVE = [8.96, 0.82]; // 0.62 m straight in front of the kneeling Santa when he is turned to -1.15
const SACK_GIVE = V(9.72, 0, 1.1), SACK_HUG = V(10.45, 0, 1.05);
const HUG_AT = { girl: [9.11, 0.85], boy: [9.81, 0.87] };
const GIFT_TIMES = [
  { tg: 126.9, tl: 128.0, tp: 129.2, tc: 129.5, tr: 130.1, th: 131.1 },
  { tg: 132.1, tl: 133.2, tp: 134.4, tc: 134.7, tr: 135.3, th: 136.3 },
];
/** old bushes of the first village that stand ON the walking paths (measured: feet inside them) */
const BUSHES = [[-4.9, -0.45], [1.0, -0.4], [6.9, -1.0]];

function restage10(story) {
  const c = story.cast; const { girl, boy, mommy, santa } = c;
  const moves = (n, a, b, list) => { c[n].moves = c[n].moves.filter((m) => !(m.t0 >= a && m.t0 <= b)).concat(list.map(([t0, t1, x, z, ry, o]) => ({ t0, t1, to: [x, z], ry, ...(o || {}) }))).sort((p, q) => p.t0 - q.t0); };
  const hand = (n, s, items, a, b) => cue(c[n].hands[s], items.map(([t, g, o, d]) => K(t, { g, ...(o || {}) }, d)), a, b);
  const both = (n, items, a, b) => { hand(n, 'l', items, a, b); hand(n, 'r', items, a, b); };
  const look = (n, items, a, b) => cue(c[n].look, items.map(([t, at, d]) => K(t, { at }, d ?? 0.6)), a, b);
  const mood = (n, items, a, b) => cue(c[n].mood, items.map(([t, m]) => K(t, { m }, 0.4)), a, b);

  // shot 10: Mommy stays down beside the children, so all three faces fit the window
  cue(mommy.kneel, [K(23.3, { v: 0 }, 0.6)], 16.5, 23.5);

  // shots 16-20: her hands were still reaching for the shop glass behind her back (she had been turned to face the lane)
  hand('girl', 'l', [[37.0, 'rest', {}, 0.5], [38.4, 'together', {}, 0.5], [40.4, 'rest', {}, 0.6], [43.0, 'rest']], 36.8, 46.0);
  hand('girl', 'r', [[37.0, 'rest', {}, 0.5], [38.4, 'together', {}, 0.5], [40.4, 'rest', {}, 0.6], [42.8, 'wavesmall', {}, 0.5], [45.4, 'rest', {}, 0.6]], 36.8, 46.0);
  hand('boy', 'r', [[43.0, 'wavesmall', {}, 0.5], [45.0, 'rest', {}, 0.6]], 42.5, 46.0);

  // Santa never appears out of nothing: every entrance is a walk that starts outside the picture
  { const m = santa.moves.find((q) => abs(q.t0 - 86.6) < 0.06); if (m) m.t0 = 86.45; }
  santa.hide = santa.hide.filter(([a]) => !(a > 84 && a < 85) && !(a > 94 && a < 95) && !(a > 114 && a < 115));
  santa.hide.push([84.3, 86.5], [93.96, 112.1]);
  moves('santa', 112.0, 114.5, [[112.05, 112.1, 4.35, -2.75, 1.2, { jump: true }], [112.12, 113.55, 6.25, -2.3, 0.1], [114.17, 114.19, 12.78, -0.22, -2.3, { jump: true }], [114.2, 115.15, 12.2, -0.8, -1.73]]);

  // shots 43-45: Mommy keeps clear of the stable wall
  moves('mommy', 94.5, 94.7, [[94.6, 96.6, 4.5, -1.35, 1.4], [96.6, 99.0, 5.4, -1.3, 1.4], [99.0, 109.8, 7.65, -0.7, 0.2]]);

  // ===== THE HUG (121-125.9): Santa kneels facing us with arms wide; the children walk in from the FRONT, turn, and are held =====
  moves('santa', 121.9, 144, [[122.0, 122.6, SANTA_AT[0], SANTA_AT[1], 0.0], [125.95, 126.7, SANTA_AT[0], SANTA_AT[1], -1.15], [137.2, 138.0, SANTA_AT[0], SANTA_AT[1], -0.45]]);
  moves('girl', 121.2, 144, [
    [121.3, 123.2, 8.95, 1.5, 2.7, { run: true }], [123.3, 124.25, HUG_AT.girl[0], HUG_AT.girl[1], 2.7], [124.4, 124.95, HUG_AT.girl[0], HUG_AT.girl[1], 0.42],
    [125.95, 126.7, GIVE[0], GIVE[1], 1.99], [131.45, 132.5, 8.35, 1.2, 1.9], [137.3, 138.1, 8.35, 0.7, 0.25]]);
  moves('boy', 121.2, 144, [
    [121.0, 122.1, 9.35, 1.55, 0.8, { run: true }], [122.15, 123.0, 9.98, 1.45, -2.8, { run: true }], [123.3, 124.3, HUG_AT.boy[0], HUG_AT.boy[1], -2.7], [124.45, 125.0, HUG_AT.boy[0], HUG_AT.boy[1], -0.42],
    [125.9, 126.6, 10.15, 0.25, -2.8, { run: true }], [126.6, 127.4, 9.45, -0.1, -1.57, { run: true }], [127.4, 128.3, 8.5, -0.05, 0.9, { run: true }], [132.2, 133.1, GIVE[0], GIVE[1], 1.99], [137.3, 138.1, 9.0, 1.23, 0.05]]);
  moves('mommy', 121.5, 137.5, [[121.7, 122.7, 7.8, 0.0, 0.9], [126.0, 127.5, 7.7, 0.35, 1.3], [136.1, 137.0, 7.75, 0.4, 0.45]]);
  cue(mommy.kneel, [K(121.0, { v: 0 }, 0.5)], 121, 140);
  cue(santa.kneel, [K(122.45, { v: 1 }, 0.9)], 121.9, 144);
  santa.lean9 = (santa.lean9 || []).filter((k) => k.t < 122).concat([{ t: 122.6, v: 0.1, d: 0.5 }, { t: 126.8, v: 0.42, d: 0.6 }, { t: 136.6, v: 0.04, d: 0.6 }]);
  for (const n of ['girl', 'boy']) c[n].lean9 = (c[n].lean9 || []).filter((k) => k.t < 121);
  mommy.lean9 = (mommy.lean9 || []).filter((k) => k.t < 121);

  both('santa', [[121.7, 'hopen', {}, 0.7]], 121.5, 125.9);
  cue(santa.hands.l, [K(124.45, { g: 'hwrap', who: 'boy' }, 0.6)], 124.4, 124.5); cue(santa.hands.r, [K(124.45, { g: 'hwrap', who: 'girl' }, 0.6)], 124.4, 124.5);
  // gifts: the left mitten lifts the present from the sack, then both mittens carry it from underneath
  hand('santa', 'l', [[125.85, 'belly', {}, 0.5], [126.2, 'gxTop', { j: 0 }, 0.6], [127.9, 'gxUnder', { j: 0 }, 0.5], [130.2, 'belly', {}, 0.7], [131.4, 'gxTop', { j: 1 }, 0.6], [133.1, 'gxUnder', { j: 1 }, 0.5], [135.4, 'belly', {}, 0.7], [136.9, 'wave', {}, 0.6], [143.0, 'rest', {}, 1.0]], 125.8, 145);
  hand('santa', 'r', [[125.85, 'belly', {}, 0.5], [127.2, 'gxUnder', { j: 0 }, 0.8], [130.2, 'belly', {}, 0.7], [132.4, 'gxUnder', { j: 1 }, 0.8], [135.4, 'belly', {}, 0.7], [143.2, 'rest', {}, 0.8]], 125.8, 145);
  // the children: together while they run in, hands on their hearts in the hug, both mittens on the SIDES of the present,
  // then one arm cradles it and the other waves goodbye to us
  for (const [n, j, tr, start] of [['girl', 0, 128.7, 0], ['boy', 1, 133.9, 0.15]]) {
    both(n, [[121.3, 'together', {}, 0.5], [124.2, 'heart', {}, 0.5], [125.8, 'rest', {}, 0.5], [tr, 'gxSide', { j }, 0.7]], 121, 137.9);
    cue(c[n].hands.l, [K(138.1 + start, { g: 'gxCradle', j }, 0.6)], 138.0, 145); cue(c[n].hands.r, [K(138.2 + start, { g: 'wave' }, 0.55)], 138.0, 145);
    c[n].bounce = c[n].bounce.filter(([a]) => a < 120); c[n].bounce.push([121.1 + start, 123.0, 0.028], [138.4 + start, 141.6, 0.018]);
  }
  both('mommy', [[121.0, 'together', {}, 0.5], [125.8, 'rest', {}, 0.6], [129.6, 'heart', {}, 0.7], [131.8, 'rest', {}, 0.6]], 120.9, 136.5);
  hand('mommy', 'r', [[136.9, 'wave', {}, 0.6], [143.0, 'rest', {}, 1.0]], 136.6, 145);

  look('santa', [[121.9, 'kids', 0.5], [124.3, 'girl', 0.4], [124.9, 'boy', 0.4], [125.4, 'camera', 0.4], [126.0, 'sack', 0.5], [126.9, 'gift0', 0.4], [128.6, 'girl', 0.6], [131.3, 'sack', 0.5], [132.1, 'gift1', 0.4], [133.8, 'boy', 0.6], [136.4, 'kids', 0.5], [137.8, 'camera', 0.6]], 121.5, 145);
  look('girl', [[121.5, 'santa', 0.5], [124.8, 'camera', 0.5], [126.0, 'santa', 0.5], [127.3, 'gift0', 0.5], [129.9, 'santa', 0.6], [131.7, 'boy', 0.6], [134.6, 'gift1', 0.5], [136.4, 'santa', 0.6], [137.9, 'camera', 0.6]], 121.4, 145);
  look('boy', [[121.2, 'santa', 0.5], [124.9, 'camera', 0.5], [126.0, 'santa', 0.5], [128.8, 'gift0', 0.6], [131.0, 'girl', 0.6], [132.4, 'santa', 0.5], [133.4, 'gift1', 0.5], [135.8, 'santa', 0.6], [137.9, 'camera', 0.6]], 121.1, 145);
  look('mommy', [[122.9, 'kids', 0.6], [126.8, 'girl'], [131.0, 'boy', 0.5], [135.5, 'santa', 0.5], [137.2, 'camera', 0.8]], 122.5, 145);
  mood('santa', [[122.1, 'joy'], [124.3, 'joy'], [129.6, 'joy'], [135.2, 'joy']], 122, 145);
  mood('girl', [[121.0, 'joy'], [124.3, 'joy'], [126.5, 'wonder'], [129.4, 'joy'], [134.6, 'joy'], [138.3, 'joy']], 120.9, 145);
  mood('boy', [[121.1, 'joy'], [124.5, 'joy'], [130.3, 'joy'], [132.6, 'wonder'], [134.6, 'joy'], [138.5, 'joy']], 120.9, 145);
  // joyful: the boy and Mommy smile instead of the blank "wonder / curious" faces (the surprise at 119.5-121 stays)
  for (const n of ['boy', 'mommy']) for (const k of c[n].mood) if ((k.m === 'wonder' || k.m === 'curious') && !(k.t >= 119 && k.t < 121)) k.m = 'joy';
  look('boy', [[21.0, 'camera', 0.5], [23.3, 'prints2', 0.8]], 20.9, 23.4);
  for (const n of ['girl', 'boy', 'mommy', 'santa']) { delete c[n].path; delete c[n].lookSlow; }
  Object.assign(GIFTS[0], GIFT_TIMES[0]); Object.assign(GIFTS[1], GIFT_TIMES[1]);
}

export class Santa10Stage extends Santa9Stage {
  static async create(assetsByName) {
    SET_OPT.snowman = false; let s; try { s = await Santa9Stage.create(assetsByName); } finally { SET_OPT.snowman = true; }
    Object.setPrototypeOf(s, Santa10Stage.prototype);
    restage10(s.story);
    // no passers-by (the cats stay): their time windows are emptied on copies, and the half-built snowman they were making goes too
    for (const v of s.set9?.people?.villagers || []) v.def = { ...v.def, win: [-9, -8] };
    s.kidSnowman = null; s.set9?.world?.traverse((o) => { if (o.isGroup && o.userData?.mid && o.userData?.head) s.kidSnowman = o; });
    for (const o of s.set.group.children) if (o.isGroup && BUSHES.some(([x, z]) => hypot(o.position.x - x, o.position.z - z) < 0.15)) o.visible = false;
    s.windowDeco = []; s.set.group.traverse((o) => { if (o.name === 'windowFlakes' || o.name === 'frostGlass') s.windowDeco.push(o); });
    s.snowman = buildSnowman(); s.snowman.position.set(5.6, 0, 2.4); s.group.add(s.snowman);
    // Mommy's scarf drew as a white bar with two knobs under her chin
    const M = s.actors.mommy; for (const b of [M.b.spine2, M.b.spine1]) for (const o of b?.children || []) if (!o.isBone) o.visible = false;
    // Santa's eyes stay open: the closed-lid line drawn over his big nose reads as a black stripe from the side
    const F = s.actors.santa.face; if (F) { s.santaPose = F.pose; const orig = F.pose.bind(F); F.pose = (t, open, _c, renderer, mood) => orig(t, open, 0, renderer, mood && { ...mood, lids: 0, happy: false }); }
    return s;
  }

  /** shot 10: the little boy rises on his toes (as the girl does later) so the window sill does not hide his face */
  gait(P, spec, t) {
    const g = super.gait(P, spec, t);
    if (P === this.actors.girl && t >= 99.5 && t < 105.5) { const d = V(-0.42, 0, 0.34); g.root = g.root.clone().add(d); g.feet = { l: { ...g.feet.l, p: g.feet.l.p.clone().add(d) }, r: { ...g.feet.r, p: g.feet.r.p.clone().add(d) } }; } // shot 44: out from behind the boy
    if (P === this.actors.mommy && t >= 20.9 && t < 23.3) { const d = V(-0.38 * ramp(t, 20.9, 21.4), 0, 0); g.root = g.root.clone().add(d); g.feet = { l: { ...g.feet.l, p: g.feet.l.p.clone().add(d) }, r: { ...g.feet.r, p: g.feet.r.p.clone().add(d) } }; } // shot 10: Mommy between the two heads
    if (P === this.actors.boy && t >= 20.9 && t < 23.3) { const w = ramp(t, 20.9, 21.4); g.bob = (g.bob || 0) + 0.1 * w; const d = V(-0.13 * w, 0.1 * w, 0); g.root = g.root.clone().add(V(d.x, 0, 0)); g.feet = { l: { ...g.feet.l, p: g.feet.l.p.clone().add(d) }, r: { ...g.feet.r, p: g.feet.r.p.clone().add(d) } }; }
    return g;
  }

  path(P, spec) {
    if (spec.path) return spec.path;
    const base = spec === this.story.cast.santa ? 1.35 : P.H > 1.3 ? 0.7 : 0.6; spec.path = []; let here = spec.at, ry = spec.ry, end = -1;
    for (const m of spec.moves) {
      const D = hypot(m.to[0] - here[0], m.to[1] - here[1]); const t0 = max(m.t0, end); const speed = m.run ? 1.15 : base;
      const t1 = m.jump ? max(m.t1, t0 + 0.02) : max(m.t1 + (t0 - m.t0), t0 + D / speed); end = t1;
      spec.path.push({ ...m, t0, t1, from: [...here], D, fromRy: ry, toRy: m.ry ?? ry }); here = m.to; ry = m.ry ?? ry;
    }
    return spec.path;
  }

  sackPoint(j) { return SACK.clone().add(V(GIFTS[j].rest[0], 0.47, GIFTS[j].rest[1])); }
  /** held at the child's tummy, within reach of both short arms and clear of the chin */
  childHold(P) { return this.shoulderMid(P).addScaledVector(this.fwd(P), 0.17).add(V(0, -0.15, 0)); }
  childChest(P) { return this.shoulderMid(P).addScaledVector(this.fwd(P), 0.14).add(V(0, -0.14, 0)); }

  /** one smooth path: sack -> up in front of Santa -> into the child's hands -> held. w = how far the present belongs to the child. */
  giftAt(j, t) {
    const g = GIFTS[j]; const S = this.actors.santa, C = this.actors[g.who];
    if (t < g.tg) return { pos: this.sackPoint(j), by: 'sack', w: 0, out: 0 };
    const carry = this.shoulderMid(S).addScaledVector(this.fwd(S), 0.36).add(V(0, -0.27, 0));
    const hc = this.childHold(C);
    if (t < g.tl) { const u = ease((t - g.tg) / (g.tl - g.tg)); const a = this.sackPoint(j); const up = a.clone().lerp(carry, 0.5); up.y = max(a.y, carry.y) + 0.22;
      return { pos: a.multiplyScalar((1 - u) * (1 - u)).addScaledVector(up, 2 * u * (1 - u)).addScaledVector(carry, u * u), by: 'santa', w: 0, out: u }; }
    if (t < g.tp) { const u = ease((t - g.tl) / (g.tp - g.tl)); return { pos: carry.lerp(hc, u), by: 'santa', w: u, out: 1 }; }
    const u = ramp(t, g.tr, g.th);
    return { pos: hc.lerp(this.childChest(C), u), by: u > 0 ? 'child' : 'both', w: 1, out: 1 };
  }

  gesture(P, s, k, t) {
    const side = s === 'l' ? 1 : -1;
    if (k.g === 'hopen') { const sh = P.b[`${s}Arm`].getWorldPosition(V()); const L = P.m[s].arm; return { p: sh.add(V(side * 0.78, -0.12, 0.5).multiplyScalar(L).applyQuaternion(P.q)), curl: 0.05, palm: V(-side * 0.7, 0.1, 0.7).applyQuaternion(P.q).normalize(), roll: 1.1, bend: 0.3 }; }
    if (k.g === 'hwrap') { const B = this.actors[k.who]; const out = V(side, 0, 0).applyQuaternion(P.q); const fw = V(0, 0, 1).applyQuaternion(P.q); const p = B.rootNow.clone().addScaledVector(out, 0.13).addScaledVector(fw, 0.09); p.y = B.H * 0.47; return { p, curl: 0.25, palm: out.clone().negate(), roll: 1.0, bend: 0.5 }; }
    if (k.g === 'gxCradle') { const pos = this.giftAt(k.j, t).pos; return { p: pos.clone().add(V(0, -0.1, 0)).addScaledVector(this.fwd(P), 0.03), curl: 0.2, palm: V(0, 1, 0), roll: 1.3, bend: 0.45 }; }
    return super.gesture(P, s, k, t);
  }

  /** the dance of the sack: beside the boy during the hug, back at Santa's hand after the cut */
  pose(t, camera, solo = null, building = false) {
    SACK.copy(t < 125.9 ? SACK_HUG : SACK_GIVE); if (this.sack) this.sack.position.copy(SACK);
    super.pose(t, camera, solo, building);
    if (building) return;
    // the presents turn gradually from Santa's heading to the child's, and stay upright in the child's arms
    GIFTS.forEach((g, j) => {
      const m = this.gifts[j]; const gi = this.giftAt(j, t); const yawOf = (P) => { const f = this.fwd(P); return atan2(f.x, f.z); };
      const a = yawOf(this.actors.santa), b = yawOf(this.actors[g.who]); const yaw = a + atan2(sin(b - a), cos(b - a)) * gi.w; const rest = 0.5 + j;
      const y = rest + atan2(sin(yaw - rest), cos(yaw - rest)) * gi.out;
      m.quaternion.setFromEuler(new THREE.Euler(0.2 * (1 - gi.out), y, (j ? -0.15 : 0.12) * (1 - gi.out), 'YXZ')); m.position.copy(gi.pos);
    });
    // the black stripe by Santa's nose is his mouth overlay seen from the side (proved by switching it off): front views only
    const S = this.actors.santa; const to = camera.position.clone().sub(S.headPoint()).setY(0).normalize();
    if (to.dot(this.fwd(S).setY(0).normalize()) < 0.82) S.obj.traverse((o) => { if (o.userData?.mouthLayer) o.visible = false; });
    if (this.kidSnowman) this.kidSnowman.visible = false;
    for (const o of this.windowDeco || []) o.visible = t < 21.4 || t >= 27.0; // shots 10-11: nothing on the glass in front of the faces
  }

  /** Happy faces: a held open smile with raised brows and a happy squint now and then, instead of a blank face between the cues.
   *  The singer (the girl) keeps her singing mouth; moments of surprise keep their own face. */
  face(name, t) {
    super.face(name, t);
    if (name === 'santa') return;
    const P = this.actors[name]; if (!P.face) return;
    const spec = this.story.cast[name]; let k = spec.mood[0]; for (const q of spec.mood) if (q.t <= t) k = q;
    if ((k.m === 'wonder' || k.m === 'curious') && t - k.t < 1.3) return;
    const singing = name === 'girl' && DATA.lines.some((l) => t >= l.start - 0.1 && t < l.end + 0.12);
    const phase = (t + ({ girl: 0, boy: 1.3, mommy: 2.4 })[name]) % 3.4; const squint = phase < 0.75;
    const M = squint ? { lids: 0.9, happy: true, w: 1 } : { lids: 0.08, w: 0.6 };
    if (!singing) P.face.pose(t, { open: name === 'mommy' ? 0.24 : name === 'boy' ? 0.42 : 0.28, wide: name === 'boy' ? 1.42 : 1.26, round: 0, teeth: 0.85 }, null, this.renderer, M);
    for (const b of P.brows) b.morphTargetInfluences[0] = 0.5;
  }
}
