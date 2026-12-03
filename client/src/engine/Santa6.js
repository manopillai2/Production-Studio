// "Where Is Santa?" Version 6 (episode 42, feedback round of 3 Dec): the Version 5 film (frozen, extended here) with
//  - the daughter singing the WHOLE song (Mommy and the boy keep their mouths closed),
//  - Santa's walk with a longer, calmer stride (the coat hem and belt no longer wobble),
//  - the children expressive while they walk and at "Oh, it is him!",
//  - the children spread out so each face is seen (per-window offsets measured by projects/ep33-where-is-santa/v5/check-vis.js),
//  - the first present lifted from the sack in front of Santa, Mommy's wave looking at Santa.
// Opt-in: shots with setting.santa6.
import * as THREE from 'three';
import { Santa5Stage } from './Santa5.js';
import { mouthShape } from './FaceRig.js';
import DATA from './santa-data.json';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, min, max, abs, atan2, floor } = Math;
const clamp01 = (x) => max(0, min(1, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
const mixA = (a, b, w) => a + atan2(sin(b - a), cos(b - a)) * w;
const K = (t, v, d) => ({ t, ...v, d });
const cue = (list, items, a, b) => { const keep = list.filter((k) => !(k.t >= a && k.t <= b)).concat(items); list.length = 0; list.push(...keep.sort((p, q) => p.t - q.t)); };

/** Per-window offsets (metres, world x/z) that keep the three faces apart on screen. [t0, t1, {name: [dx, dz]}] */
export const SPREAD = [
[23.3, 27, {girl: [-0.40, 0.01], mommy: [-0.20, 0.00]}],
[27, 29.85, {girl: [-0.35, 0.19]}],
[36.75, 38, {girl: [-0.02, -0.20]}],
[46.75, 48.95, {girl: [-0.40, 0.45]}],
[59.3, 61, {girl: [0.11, 0.17], boy: [0.22, 0.33]}],
[65.2, 67.62, {girl: [0.08, -0.18], boy: [0.08, -0.18]}],
[67.62, 68.7, {girl: [-0.06, -0.19]}],
[70.02, 71.76, {girl: [0.30, -0.52], boy: [0.30, -0.52]}],
[74.68, 77.4, {girl: [-0.06, -0.19]}],
[79.54, 81, {girl: [-0.04, -0.20]}],
[83.94, 86.5, {girl: [0.38, -0.46], boy: [0.13, -0.15]}],
[89.05, 90.98, {girl: [0.44, -0.41]}],
[99.5, 105.5, {girl: [-0.07, -0.39]}],
[105.5, 109, {girl: [-0.12, 0.16]}],
[119.56, 120.8, {mommy: [0.17, -0.11]}],
[121.96, 124.2, {girl: [0.20, 0.01]}],
[131.4, 133.8, {girl: [-0.23, 0.33], boy: [0.12, -0.16]}],
[133.8, 135.7, {girl: [-0.19, 0.07], mommy: [0.19, -0.07]}],
];

/** Santa's stride: a step is this fraction of his height (V5 and earlier: 0.2, a shuffle of ~4 steps a second). */
const SANTA_STEP = 0.3;

function restage6(story) {
  const c = story.cast; const { girl, boy, mommy } = c;
  const mood = (n, t, m) => c[n].mood.push(K(t, { m }, 0.4));
  // ---- the children look excited while they walk: a happy burst, then wide eyes, never a flat face ----
  const walks = [[25.4, 37.6], [46.9, 51.0], [52.9, 56.8], [61.6, 66.2], [73.0, 74.8], [84.4, 90.7], [94.2, 109.5]];
  const near = (n, t) => c[n].mood.some((k) => k.t > t - 1.3 && k.t < t + 1.0);
  for (const [a, b] of walks) {
    for (const [n, off, seq] of [['girl', 0.5, ['joy', 'wonder', 'joy', 'smile']], ['boy', 1.4, ['wonder', 'joy', 'smile', 'joy']], ['mommy', 2.0, ['joy', 'smile']]]) {
      let i = 0; for (let t = a + off; t < b - 0.8; t += n === 'mommy' ? 3.6 : 2.4) { if (!near(n, t)) mood(n, t, seq[i % seq.length]); i++; }
    }
    for (const n of ['girl', 'boy']) for (let t = a + (n === 'girl' ? 1.2 : 2.2); t < b - 1.4; t += 4.2) c[n].bounce.push([t, t + 1.1, 0.022]);
  }
  for (const n of ['girl', 'boy', 'mommy']) c[n].mood.sort((p, q) => p.t - q.t);
  // ---- "Oh, it is him!" (119.6-124.2): wide eyes, then joy, arms up, a little jump ----
  cue(girl.mood, [K(119.7, { m: 'wonder' }, 0.3), K(121.0, { m: 'joy' }, 0.3), K(122.6, { m: 'joy' }, 0.3)], 119.5, 123.0);
  cue(boy.mood, [K(119.8, { m: 'wonder' }, 0.3), K(121.2, { m: 'joy' }, 0.3), K(122.8, { m: 'joy' }, 0.3)], 119.5, 123.0);
  cue(mommy.mood, [K(120.4, { m: 'wonder' }, 0.3), K(121.6, { m: 'joy' }, 0.3)], 119.5, 123.0);
  for (const n of ['girl', 'boy']) { for (const s of ['l', 'r']) { c[n].hands[s].push(K(121.1 + (n === 'boy' ? 0.15 : 0), { g: 'up' }, 0.35)); c[n].hands[s].sort((p, q) => p.t - q.t); } c[n].bounce.push([121.3, 122.4, 0.03]); }
  // ---- the presents: Santa turns so the sack stands at his left hand; the children stand where both are seen ----
  const s1 = c.santa.moves.find((m) => abs(m.t0 - 122.2) < 0.06); if (s1) s1.ry = -1.0;
  const g2 = c.girl.moves.find((m) => abs(m.t0 - 130.7) < 0.06); if (g2) { g2.to = [8.45, 0.35]; g2.ry = 1.15; }
  const b2 = c.boy.moves.find((m) => abs(m.t0 - 130.6) < 0.06); if (b2) { b2.to = [9.1, 0.78]; b2.ry = 1.9; }
  // ---- the last shot: Mommy waves to Santa, not to us ----
  cue(mommy.look, [K(135.2, { at: 'santa' }, 0.6)], 135.0, 144.5);
  for (const n of ['girl', 'boy']) cue(c[n].look, [K(136.2, { at: 'santa' }, 0.6), K(138.6, { at: 'camera' }, 0.7)], 136.0, 144.5);
}

/** The model's coat skirt and belt are partly skinned to the thighs, so every step drags the belt crooked and swings the hem.
 *  Above the thigh joints the thigh weight moves to the hips (smoothly), so the coat stays level and only the legs swing. */
function steadyCoat(obj) {
  const done = new Set();
  obj.traverse((m) => {
    if (!m.isSkinnedMesh || done.has(m.geometry)) return; done.add(m.geometry);
    const names = m.skeleton.bones.map((b) => b.name); const hips = names.indexOf('Hips'); const th = [names.indexOf('LeftUpLeg'), names.indexOf('RightUpLeg')];
    if (hips < 0 || th.some((i) => i < 0)) return;
    const pos = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight;
    for (let i = 0; i < pos.count; i++) {
      const f = ease((pos.getY(i) - COAT_Y0) / (COAT_Y1 - COAT_Y0)); if (f <= 0) continue;
      let moved = 0; for (let k = 0; k < 4; k++) if (th.includes(si.getComponent(i, k))) { const w = sw.getComponent(i, k); sw.setComponent(i, k, w * (1 - f)); moved += w * f; }
      if (moved <= 0) continue;
      let slot = -1; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === hips) slot = k;
      if (slot < 0) for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) < 1e-4) { slot = k; si.setComponent(i, k, hips); break; }
      if (slot < 0) { let lo = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) < sw.getComponent(i, lo)) lo = k; slot = lo; moved += sw.getComponent(i, lo); si.setComponent(i, lo, hips); sw.setComponent(i, lo, 0); }
      sw.setComponent(i, slot, sw.getComponent(i, slot) + moved);
    }
    si.needsUpdate = true; sw.needsUpdate = true;
  });
}
const COAT_Y0 = 0.72, COAT_Y1 = 0.88; // bind-pose heights (hips 0.76, thigh joints 0.67)

export class Santa6Stage extends Santa5Stage {
  static async create(assetsByName) {
    const s = await Santa5Stage.create(assetsByName); Object.setPrototypeOf(s, Santa6Stage.prototype);
    restage6(s.story);
    steadyCoat(s.actors.santa.obj);
    return s;
  }

  /** Santa: planted steps with a longer stride; the others as before, shifted by SPREAD (or this.fixOff while measuring). */
  gait(P, spec, t) {
    const name = Object.keys(this.actors).find((n) => this.actors[n] === P);
    if (name === 'santa') return this.santaGait(P, spec, t);
    const g = super.gait(P, spec, t);
    let off = null;
    if (this.fixOff) off = this.fixOff[name]; else for (const [a, b, o] of SPREAD) if (t >= a && t < b && o[name]) off = o[name];
    if (off) { const d = V(off[0], 0, off[1]); g.root = g.root.clone().add(d); for (const s of ['l', 'r']) if (g.feet[s]) g.feet[s] = { ...g.feet[s], p: g.feet[s].p.clone().add(d) }; }
    return g;
  }

  santaGait(P, spec, t) {
    const path = this.path(P, spec); let M = null; let p = spec.at, ry = spec.ry;
    for (const m of path) { if (m.t0 > t) break; M = m; p = m.to; ry = m.toRy; }
    const side = (s) => (s === 'l' ? 1 : -1); const stance = P.m.half * 0.55;
    const footAt = (x, z, r, s, lift = 0, pitch = 0) => ({ p: V(x + cos(r) * side(s) * stance + sin(r) * P.m[s].foot.z, P.m[s].foot.y + lift, z - sin(r) * side(s) * stance + cos(r) * P.m[s].foot.z), pitch });
    if (!M || t >= M.t1 || M.jump || M.D < 0.04) { if (M && t < M.t1 && !M.jump) { p = M.from; } const r = M && t < M.t1 && !M.jump ? mixA(M.fromRy, M.toRy, ease((t - M.t0) / (M.t1 - M.t0))) : ry; return { root: V(p[0], 0, p[1]), ry: r, feet: { l: footAt(p[0], p[1], r, 'l'), r: footAt(p[0], p[1], r, 'r') }, bob: 0, walking: 0, move: M }; }
    const k = clamp01((t - M.t0) / (M.t1 - M.t0)); const e = ease(k);
    const heading = atan2(M.to[0] - M.from[0], M.to[1] - M.from[1]);
    const face = min(ramp(t, M.t0, M.t0 + 0.75), 1 - ramp(t, M.t1 - 0.75, M.t1)) * clamp01((M.D - 0.25) / 0.35);
    const r = mixA(mixA(M.fromRy, M.toRy, e), heading, face);
    const N = max(1, Math.round(M.D / (P.H * SANTA_STEP * (M.tiptoe ? 0.7 : 1)))); const steps = e * N;
    const at = (j) => { const w = clamp01(j / N); return [M.from[0] + (M.to[0] - M.from[0]) * w, M.from[1] + (M.to[1] - M.from[1]) * w]; };
    const n = floor(steps + 0.5); const u = steps + 0.5 - n; const swing = n % 2 ? 'r' : 'l'; const other = swing === 'l' ? 'r' : 'l';
    const env = clamp01(min(steps, N - steps) * 2); const gq = ease(u);
    const a = at(n - 1), b = at(n + 1), planted = at(n), here = at(steps);
    const mix2 = (x, w) => [here[0] + (x[0] - here[0]) * w, here[1] + (x[1] - here[1]) * w];
    const sw = mix2([a[0] + (b[0] - a[0]) * gq, a[1] + (b[1] - a[1]) * gq], env); const pl = mix2(planted, env);
    const lift = sin(PI * u) * P.H * (M.step ? 0.2 : M.tiptoe ? 0.035 : 0.04) * env * min(1, M.D / (P.H * 0.3));
    const feet = {}; feet[swing] = footAt(sw[0], sw[1], r, swing, lift, sin(PI * u) * 0.22 * env + (M.tiptoe ? 0.25 : 0)); feet[other] = footAt(pl[0], pl[1], r, other, 0, M.tiptoe ? 0.25 : 0);
    return { root: V(here[0], 0, here[1]), ry: r, feet, bob: -abs(sin(PI * u)) * P.H * 0.006 * env - (M.tiptoe ? -P.H * 0.008 : P.H * 0.012 * face), walking: face, move: M };
  }

  /** The daughter sings every line (word-timed); Mommy and the boy do not sing. */
  face(name, t) {
    super.face(name, t);
    const P = this.actors[name]; if (!P.face || name === 'santa') return;
    const line = DATA.lines.find((l) => t >= l.start - 0.1 && t < l.end + 0.12);
    if (!line) return;
    const spec = this.story.cast[name]; let k = spec.mood[0]; for (const q of spec.mood) if (q.t <= t) k = q;
    const M = k.m === 'wonder' || k.m === 'curious' ? { wide: true, w: 1 } : k.m === 'joy' || k.m === 'smile' ? { lids: 0.1, w: 0.6 } : null;
    if (name !== 'girl') { // closed mouth in the sung lines (their own joy / wonder faces still show)
      const age = t - k.t; const feel = (k.m === 'wonder' && age >= 0 && age < 1.4) || (k.m === 'joy' && age >= 0 && age < 1.1);
      if (!feel) P.face.pose(t, { open: 0, wide: 0.9, round: 0, teeth: 0 }, null, this.renderer, M);
      return;
    }
    const words = line.words; const w = words.find((x, i) => t >= x.start - 0.05 && t < min(x.end + 0.06, words[i + 1] ? words[i + 1].start - 0.05 : x.end + 0.06));
    const shape = w ? mouthShape(this.env, t, { start: w.start - 0.05, end: w.end + 0.06, text: w.w }) : { open: 0, wide: 0.9, round: 0, teeth: 0 };
    shape.open = min(1, shape.open * 1.2);
    P.face.pose(t, shape, null, this.renderer, M);
  }
}
