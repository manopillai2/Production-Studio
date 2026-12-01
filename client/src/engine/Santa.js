// "Where Is Santa?": one continuous performance in the snowy plaza. Characters are posed from scratch every frame
// (the same two-bone solver as "Little by Little"); every cue is a pure function of song time.
// Opt-in: only shots with setting.santa use this (they also set setting.glow so the engine treats them as a stage).
import * as THREE from 'three';
import { loadGLTF } from './three-common.js';
import { Performer } from './Glow.js';
import { shade, halo, environmentFor } from './GlowSet.js';
import { plaza, reindeer, sleighPoint, SLEIGH, MARKS, TRAIL } from './SantaSet.js';
import DATA from './santa-data.json';

const { PI, sin, cos, min, max, abs, atan2, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => min(1, max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
const mixN = (a, b, w) => a + (b - a) * w;
/** 1 between a and b, easing in over `i` seconds and out over `o`. */
const win = (t, a, b, i = 0.6, o = i) => min(ramp(t, a, a + i), 1 - ramp(t, b - o, b));
/** Keyed values that never jump: each cue blends from wherever the earlier ones had got to. */
function chain(keys, t, value, mix) {
  let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  let j = i; while (j > 0 && t - keys[j].t < (keys[j].d ?? 0.9)) j--;
  let v = value(keys[j]); for (let m = j + 1; m <= i; m++) v = mix(v, value(keys[m]), ease((t - keys[m].t) / max(1e-3, keys[m].d ?? 0.9)));
  return v;
}
const last = (keys, t) => { let k = keys[0]; for (const q of keys) if (q.t <= t) k = q; return k; };

const L = (n) => DATA.lines[n - 1].start; // lyric lines, 1-based
const CHORUS = [1, 7, 13, 19, 25, 29]; // first line of each chorus
const DEER_STEP = L(18) - 0.08; // the cut to the munching reindeer
const PAT_FROM = L(23) - 1.5, PAT_TO = L(25) - 0.07; // cuts: the reindeer stands in front, beside Santa
const REVEAL = L(32) + 3.72; // the held, final "Santa's here" (121.96 s)

// ---------- the story ----------
function story() {
  const K = (t, v, d) => ({ t, ...v, d });
  const kids = {};
  for (const n of ['girl', 'boy', 'mommy']) kids[n] = { look: [], hands: { l: [K(0, { g: 'rest' })], r: [K(0, { g: 'rest' })] }, mood: [K(0, { m: 'smile' })], turn: [K(0, { ry: MARKS[n].ry })], lean: [K(0, { v: 0 })] };
  const look = (n, t, at, d = 0.9) => kids[n].look.push(K(t, { at }, d));
  const hand = (n, s, t, g, d = 0.9, to) => kids[n].hands[s].push(K(t, { g, to }, d));
  const point = (n, s, a, b, to) => { hand(n, s, a, 'point', 0.9, to); hand(n, s, b, 'rest', 1.1); };
  const wave = (n, s, a, b) => { hand(n, s, a, 'wave', 0.9); hand(n, s, b, 'rest', 1.1); };
  const together = (n, a, b) => { for (const s of ['l', 'r']) { hand(n, s, a, 'together', 0.9); hand(n, s, b, 'rest', 1.0); } };
  const mood = (n, t, m) => kids[n].mood.push(K(t, { m }, 0.5));
  look('girl', 0, 'camera'); look('boy', 0, 'camera'); look('mommy', 0, 'kids');

  // intro and first chorus: one searches, the other notices the red tip
  look('girl', 3.4, 'farL', 1.4); look('boy', 4.6, 'girl', 1.0); look('mommy', 5.0, 'sleigh', 1.4);
  look('girl', 8.2, 'farL', 0.9); look('girl', 9.75, 'farR', 1.4); look('boy', 9.9, 'girl', 0.7);
  look('boy', 10.66, 'hat', 0.8); mood('boy', 11.2, 'curious'); look('girl', 11.8, 'boy', 0.8);
  point('boy', 'l', 12.0, 15.6, 'hat'); look('girl', 13.0, 'hat', 0.9); look('mommy', 13.04, 'girl');
  mood('girl', 15.0, 'wonder'); mood('boy', 15.0, 'wonder'); look('mommy', 15.4, 'hat'); together('girl', 16.7, 19.0); mood('girl', 16.9, 'smile'); mood('boy', 16.9, 'smile');
  // verse 1: the footprints; look first, point after the viewer has had time
  for (const [n, d] of [['girl', 0], ['boy', 0.25], ['mommy', 0.5]]) { look(n, 17.9 + d, 'trail0', 1.2); look(n, 20.8 + d, 'trail1', 1.8); look(n, 23.3 + d, 'trail2', 1.8); }
  mood('girl', 19.4, 'curious'); mood('boy', 19.6, 'curious'); point('girl', 'l', 24.7, 28.2, 'trail2'); look('boy', 25.8, 'sleigh', 1.2); look('mommy', 25.6, 'girl');
  // choruses 2..5 act the same way each time: search left, right; point over there; share a smile; greet
  CHORUS.slice(1, 5).forEach((c, k) => {
    const t = L(c); mood('girl', t, 'curious'); mood('boy', t, 'curious');
    look('girl', t, 'farL', 0.8); look('boy', t + 0.25, 'farR', 0.8); look('girl', t + 1.3, 'farR', 1.1); look('boy', t + 1.5, 'girl', 0.8);
    const who = k % 2 ? 'girl' : 'boy'; const other = k % 2 ? 'boy' : 'girl';
    const clue = [undefined, 'hat', 'reindeer', 'reindeer'][k] || 'trail2';
    look(who, L(c + 1) - 0.05, clue, 0.8); point(who, 'l', L(c + 1) + 0.2, L(c + 2) + 0.2, clue); look(other, L(c + 1) + 0.4, clue, 0.9); look('mommy', L(c + 1) + 0.5, clue);
    look('girl', L(c + 2), 'boy', 0.7); look('boy', L(c + 2) + 0.15, 'girl', 0.7); look('mommy', L(c + 2) + 0.3, 'kids'); mood('girl', L(c + 2), 'joy'); mood('boy', L(c + 2) + 0.2, 'joy');
    look('girl', L(c + 3), clue, 0.8); look('boy', L(c + 3) + 0.2, clue, 0.8); mood('girl', L(c + 3), 'wonder'); mood('boy', L(c + 3), 'smile');
    together(other, L(c + 3) + 0.4, L(c + 3) + 2.2);
  });
  // verse 2: the hat, the boots, the wave back
  look('girl', 37.7, 'hat', 0.8); look('boy', 37.9, 'hat', 0.8); look('mommy', 38.1, 'hat'); mood('girl', 38.6, 'wonder');
  look('girl', 39.2, 'boots', 0.9); look('boy', 39.45, 'boots', 0.9); look('girl', 41.9, 'mitten', 0.9); look('boy', 42.2, 'mitten', 0.9); mood('girl', 43.2, 'joy'); mood('boy', 44.0, 'smile');
  wave('girl', 'l', 44.2, 46.9);
  // verse 3: guess from two ears, then the reveal
  look('boy', 56.2, 'reindeer', 0.9); look('girl', 56.5, 'reindeer', 0.9); look('mommy', 56.9, 'reindeer'); mood('boy', 57.4, 'curious'); mood('girl', 57.8, 'curious');
  mood('girl', 61.4, 'wonder'); mood('boy', 61.5, 'wonder'); point('boy', 'l', 62.2, 65.0, 'reindeer'); mood('boy', 63.6, 'joy'); mood('girl', 64.0, 'smile');
  // verse 4: the mitten and the pat
  look('girl', 75.5, 'mitten', 0.9); look('boy', 75.8, 'mitten', 0.9); look('mommy', 76.1, 'mitten'); mood('girl', 76.5, 'curious'); point('girl', 'l', 77.6, 79.9, 'mitten');
  mood('girl', 81.2, 'wonder'); mood('boy', 81.4, 'smile'); mood('girl', 82.8, 'smile'); together('girl', 81.6, 84.0);
  // gentle instrumental: a look of recognition, then quiet looking
  look('girl', 94.4, 'trail1', 1.4); look('boy', 94.7, 'trail1', 1.4); look('girl', 96.4, 'reindeer', 1.8); look('boy', 96.9, 'reindeer', 1.8); look('girl', 99.2, 'hat', 1.2); look('boy', 99.8, 'hat', 1.2); look('mommy', 100.0, 'hat');
  look('girl', 102.4, 'boy', 0.9); look('boy', 102.7, 'girl', 0.9); mood('girl', 103.1, 'wonder'); mood('boy', 103.3, 'wonder'); mood('girl', 104.8, 'joy'); mood('boy', 105.0, 'joy'); look('mommy', 104.6, 'kids');
  look('girl', 106.3, 'hat', 1.1); look('boy', 106.6, 'hat', 1.1); mood('girl', 107, 'smile'); mood('boy', 107.2, 'smile'); look('mommy', 108.0, 'hat');
  // final chorus: hold the children's view, then the reveal and the shared discovery
  look('girl', L(29), 'farL', 1.0); look('boy', L(29) + 0.3, 'farR', 1.0); look('girl', L(29) + 1.4, 'hat', 1.0); look('boy', L(29) + 1.6, 'hat', 1.0);
  point('boy', 'l', L(30) + 0.2, L(31) + 0.3, 'hat'); look('girl', L(31), 'boy', 0.8); look('boy', L(31) + 0.2, 'girl', 0.8); mood('girl', L(31), 'joy'); look('mommy', L(31) + 0.3, 'kids');
  look('girl', L(32), 'santa', 0.8); look('boy', L(32) + 0.15, 'santa', 0.8); look('mommy', L(32) + 0.5, 'santa'); mood('girl', L(32), 'curious');
  mood('girl', REVEAL, 'wonder'); mood('boy', REVEAL + 0.15, 'wonder'); together('girl', REVEAL + 0.2, 126.4); hand('mommy', 'r', REVEAL + 0.5, 'chest', 1.0); hand('mommy', 'r', 126.8, 'rest', 1.2);
  mood('girl', 124.6, 'joy'); mood('boy', 124.9, 'joy'); mood('girl', 126, 'smile'); mood('boy', 126.4, 'smile');
  wave('boy', 'l', 126.0, 141.6); wave('girl', 'l', 126.7, 142.6); wave('mommy', 'l', 128.4, 139.4);
  look('girl', 130.5, 'boy', 0.8); look('girl', 132.4, 'santa', 0.8); look('boy', 134.0, 'girl', 0.8); look('boy', 135.8, 'santa', 0.8); look('mommy', 131, 'kids'); look('mommy', 134.5, 'santa');
  for (const n of ['girl', 'boy', 'mommy']) { kids[n].look.sort((a, b) => a.t - b.t); kids[n].mood.sort((a, b) => a.t - b.t); for (const s of ['l', 'r']) kids[n].hands[s].sort((a, b) => a.t - b.t); }
  // excited little bounces (children only)
  kids.girl.bounce = [[16.9, 18.4], [104.9, 106.0], [124.3, 126.2]]; kids.boy.bounce = [[15.3, 16.8], [63.7, 65.0], [124.6, 126.4]];

  // Santa: hidden below the rail until the end (u = how far he has sat up)
  const santa = {
    up: [K(0, { v: 0 }), K(15.3, { v: 0.09 }, 0.7), K(17.3, { v: 0 }, 0.9), K(L(4) + 18.4, { v: 0 }),
      K(33.9, { v: 0.06 }, 0.8), K(35.9, { v: 0 }, 0.9), K(41.8, { v: 0.05 }, 1.0), K(46.4, { v: 0 }, 1.2), K(74.4, { v: 0 }, 0.8), K(84.4, { v: 0 }, 1.4), K(94.2, { v: 0.07 }, 1.5), K(L(32) + 1.0, { v: 0.22 }, 1.4), K(REVEAL - 0.9, { v: 1 }, 1.2)],
    boots: [K(0, { v: 0 }), K(38.55, { v: 1 }, 0.9), K(55.9, { v: 0 }, 1.0), K(94.0, { v: 1 }, 1.5)],
    // right hand: rest → mitten rises for one slow wave (verse 2) → mitten shown, then one pat (verse 4) → final wave
    hand: [K(0, { g: 'lap' }), K(42.4, { g: 'hello' }, 1.5), K(46.2, { g: 'lap' }, 1.4),
      K(74.9, { g: 'show' }, 1.2), K(79.5, { g: 'above' }, 1.0), K(81.0, { g: 'pat' }, 0.7), K(82.6, { g: 'above' }, 0.8), K(84.2, { g: 'lap' }, 1.3),
      K(124.0, { g: 'wave' }, 1.4)],
  };
  // the reindeer: where its head is. hide (only ears show) → munch (beside the sleigh) → lean (to Santa's mitten)
  const deer = {
    head: [K(0, { p: 'low' }), K(54.6, { p: 'peek' }, 1.8), K(DEER_STEP, { p: 'bowed' }, 0.01), K(61.35, { p: 'munch' }, 1.7), K(65.2, { p: 'beside' }, 1.4), K(PAT_FROM, { p: 'pat' }, 0.01), K(PAT_TO, { p: 'beside' }, 0.01)],
    face: [K(0, { at: 'front' }), K(61.2, { at: 'camera' }, 1.2), K(65.6, { at: 'kids' }, 1.2), K(68.0, { at: 'santa' }, 1.4), K(73.2, { at: 'front' }, 1.6), K(84.8, { at: 'santa' }, 1.4), K(90.5, { at: 'kids' }, 1.4), K(96, { at: 'camera' }, 1.8), K(106, { at: 'santa' }, 1.8), K(126, { at: 'kids' }, 1.6)],
    hay: [K(0, { v: 0 }), K(60.2, { v: 1 }, 0.5), K(72.6, { v: 0 }, 0.8)],
    chew: [[61.6, 65.1], [65.4, 67.4], [94.5, 97.5]],
  };
  return { kids, santa, deer };
}

/** A knitted scarf that rides on the chest bone: a soft ring at the neck and two short ends. */
function scarf(P, colour, stripe) {
  const bone = P.b.spine2 || P.b.spine1; const neck = P.b.neck || P.b.head; if (!bone || !neck) return;
  const g = new THREE.Group(); const H = P.H; const kid = H < 1.3;
  const m = new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.95, sheen: 0.8, sheenColor: new THREE.Color(colour).lerp(new THREE.Color('#fff'), 0.4) }); const m2 = new THREE.MeshStandardMaterial({ color: stripe, roughness: 0.95 });
  const R = H * (kid ? 0.062 : 0.043); const r = H * (kid ? 0.025 : 0.017);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, r, 14, 40), m); ring.rotation.x = PI / 2 + 0.14; ring.scale.set(1.08, 1, 1); g.add(ring);
  const end = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.85, H * (kid ? 0.085 : 0.09), 6, 14), m); end.position.set(R * 0.5, -H * 0.065, R * 0.98); end.rotation.set(-0.12, 0, 0.1); end.scale.z = 0.5; g.add(end);
  for (const k of [-0.035, -0.012]) { const s = new THREE.Mesh(new THREE.TorusGeometry(r * 0.87, r * 0.16, 8, 20), m2); s.rotation.x = PI / 2; s.scale.y = 0.55; s.position.set(R * 0.5 + 0.004, -H * 0.075 + k * H, R * 0.98 + 0.004); g.add(s); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  P.holder.updateMatrixWorld(true); const n = neck.getWorldPosition(V());
  g.position.copy(n).add(V(0, H * (kid ? 0.004 : 0.008), H * 0.004)); P.holder.add(g); g.position.copy(P.holder.worldToLocal(g.position)); bone.attach(g);
  return g;
}

/** Santa's red mittens: the generated model came with bare hands, so each hand is drawn into the sleeve and a studio
 *  mitten (palm, thumb, white fluffy cuff) rides on the wrist. +y = fingers, +z = palm. */
function mitten(side) {
  const g = new THREE.Group(); const red = new THREE.MeshPhysicalMaterial({ color: '#D1142C', roughness: 0.8, sheen: 0.8, sheenColor: new THREE.Color('#ff8a94'), sheenRoughness: 0.5 });
  const white = new THREE.MeshStandardMaterial({ color: '#FBFAF7', roughness: 1 });
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.058, 0.062, 8, 24), red, 0, 0.082, 0, 1.12, 1, 0.66);
  add(new THREE.CapsuleGeometry(0.026, 0.045, 8, 16), red, side * 0.068, 0.058, 0.008).rotation.z = -side * 0.75;
  add(new THREE.TorusGeometry(0.047, 0.026, 14, 32), white, 0, 0.0, 0, 1.1, 0.85, 1).rotation.x = PI / 2;
  g.userData.side = side; return g;
}

/** One black boot with its red trouser leg, sole at the origin: the clue that shows under the sleigh rail. */
function boot() {
  const g = new THREE.Group(); const black = new THREE.MeshPhysicalMaterial({ color: '#17161A', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const red = new THREE.MeshPhysicalMaterial({ color: '#C8142C', roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color('#ff8a94') });
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; g.add(o); return o; };
  add(new THREE.CapsuleGeometry(0.062, 0.05, 8, 20), black, 0, 0.056, 0.035, 1.05, 1, 1).rotation.x = PI / 2; add(new THREE.CylinderGeometry(0.066, 0.058, 0.14, 24), black, 0, 0.13, -0.01);
  add(new THREE.TorusGeometry(0.062, 0.014, 10, 28), black, 0, 0.2, -0.01).rotation.x = PI / 2; add(new THREE.CylinderGeometry(0.055, 0.06, 0.24, 20), red, 0, 0.31, -0.03);
  return g;
}
/** The reaching sleeve for the pat: a red arm that comes up over the rail from behind, ending in a mitten. */
function sleeve() {
  const g = new THREE.Group(); const red = new THREE.MeshPhysicalMaterial({ color: '#C8142C', roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color('#ff8a94') });
  const tube = new THREE.Mesh(new THREE.BufferGeometry(), red); tube.castShadow = true; tube.frustumCulled = false; const hand = mitten(1); hand.scale.setScalar(1.12); g.add(tube, hand);
  g.userData = { set(from, wrist, f, down) {
    const mid = from.clone().lerp(wrist, 0.45); mid.y = max(from.y, wrist.y) + 0.1; const end = wrist.clone().addScaledVector(f, -0.015);
    tube.geometry.dispose(); tube.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, mid, end), 24, 0.058, 16, false);
    const n = down.clone().addScaledVector(f, -down.dot(f)).normalize(); const x = f.clone().cross(n);
    hand.position.copy(wrist); hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, f, n));
  } };
  return g;
}

export class SantaStage {
  static async create(assetsByName) {
    const s = new SantaStage(); s.group = new THREE.Group(); s.set = plaza(); s.group.add(s.set.group); s.story = story(); s.actors = {};
    let seed = 5;
    for (const [name, asset, height] of [['mommy', 'Glow Mommy', 1.6], ['girl', 'Glow Girl', 1.02], ['boy', 'Glow Boy', 0.96], ['santa', 'Meadow Santa', 1.52]]) {
      const a = assetsByName[asset]; if (!a) throw new Error(`Missing character ${asset}`);
      const rig = a.clips.find((x) => x.category === 'rig') || { url: a.model_url };
      const P = new Performer(name, await loadGLTF(rig.url), height, (seed += 11)); P.seed = seed; s.actors[name] = P; s.group.add(P.holder);
      if (name !== 'santa') { P.blob = shade(height * 0.62, height * 0.5, 0.32); s.group.add(P.blob); }
    }
    const A = s.actors; A.santa.m.headR = 0.2;
    s.mittens = { l: mitten(-1), r: mitten(1) }; s.group.add(s.mittens.l, s.mittens.r);
    s.boots = [boot(), boot()]; s.group.add(...s.boots); s.sleeve = sleeve(); s.group.add(s.sleeve);
    P0(A); scarf(A.girl, '#D6263F', '#FFF1D6'); scarf(A.boy, '#F2B01E', '#2F7DE1'); scarf(A.mommy, '#F6EBD8', '#2FAE63');
    s.deer = reindeer(); s.group.add(s.deer);
    s.deer.userData.body.rotation.y = SLEIGH.ry; s.deerShade = shade(1.2, 0.7, 0.28); s.group.add(s.deerShade);
    s.sparks = Array.from({ length: 10 }, () => { const h = halo('#FFE9A8', 0.06, 0); s.group.add(h); return h; });
    return s;
  }

  environment(pmrem) { this.envMap = environmentFor(pmrem); }

  /** Named places the characters look at or point to. */
  spot(name, P) {
    const A = this.actors;
    switch (name) {
      case 'camera': return this.camPos.clone();
      case 'sleigh': return sleighPoint(0.1, 0.95, 0.4);
      case 'hat': return sleighPoint(-0.32, 1.12, 0.05);
      case 'boots': return sleighPoint(0.42, 0.28, 0.4);
      case 'mitten': return this.mittenAt ? this.mittenAt.clone() : sleighPoint(0.05, 1.18, 0.25);
      case 'santa': return A.santa.headPoint();
      case 'reindeer': return this.deer.userData.head.position.clone().add(V(0, 0.05, 0));
      case 'trail0': return TRAIL[0].p.clone().add(V(0, 0.02, 0));
      case 'trail1': return TRAIL[3].p.clone();
      case 'trail2': return TRAIL[7].p.clone().add(V(0, 0.15, 0));
      case 'farL': return V(-0.4, 1.0, -3.4);
      case 'farR': return V(2.6, 0.7, 1.9);
      case 'kids': return A.girl.headPoint().lerp(A.boy.headPoint(), 0.5);
      default: return A[name] ? A[name].headPoint() : V();
    }
  }

  gesture(P, s, k, t) {
    const side = s === 'l' ? 1 : -1; const shoulder = P.b[`${s}Arm`].getWorldPosition(V()); const Lm = P.m[s].arm;
    const rel = (x, y, z) => shoulder.clone().add(V(side * x, y, z).multiplyScalar(Lm).applyQuaternion(P.q));
    const dir = (x, y, z) => V(side * x, y, z).applyQuaternion(P.q).normalize();
    const adult = P.H > 1.3;
    if (k.g === 'point') {
      const to = this.spot(k.to, P).sub(shoulder).normalize().applyQuaternion(P.q.clone().invert());
      // keep the arm in front of the chest and below shoulder height + a little (jumpers stretch higher up)
      const x = max(-0.25, min(0.55, side * to.x)); const y = max(-0.7, min(0.18, to.y)); const z = max(0.55, to.z);
      const p = rel(...V(x, y, z).setLength(0.9).toArray()); return { p, curl: 0.35, palm: dir(-0.3, -1, 0), roll: 0.6, bend: 0.3 };
    }
    if (k.g === 'wave') { const w = sin((t - k.t) * (PI * 2 / 1.1)); const ph = ramp(t, k.t + 0.35, k.t + 0.9);
      return { p: rel(0.52 + 0.16 * w * ph, adult ? 0.04 : 0.24, 0.45), curl: 0.05, palm: dir(0, 0, 1), roll: 1.25, bend: 0.35 }; }
    if (k.g === 'together') return { p: rel(-0.12, -0.42, 0.72), curl: 0.25, palm: dir(-1, 0.1, 0), roll: 0.8, bend: 0.4 };
    if (k.g === 'chest') return { p: rel(-0.28, -0.38, 0.45), curl: 0.2, palm: dir(0, 0, -1), roll: 1.0, bend: 0.4 };
    return { p: rel(adult ? 0.16 : 0.3, -0.92, 0.1), curl: 0.14, palm: dir(-1, 0, 0.15), roll: 0.35, bend: 0.5 };
  }

  poseKid(name, t) {
    const P = this.actors[name]; const S = this.story.kids[name]; const mark = this.marks?.[name] || MARKS[name]; P.reset(); // marks may be overridden for the thumbnail
    const ry = this.marks?.[name] ? mark.ry : chain(S.turn, t, (k) => k.ry, mixN);
    const root = V(mark.at[0], 0, mark.at[1]); let hop = 0; for (const [a, b] of S.bounce || []) if (t > a && t < b) hop = abs(sin((t - a) * PI / 0.55)) * 0.022 * min(1, (t - a) / 0.3, (b - t) / 0.3);
    P.place(root, ry);
    const breathe = sin(t * 1.7 + P.seed); const down = P.H * (0.006 - hop + (hop > 0 ? 0.012 : 0));
    const hips = P.b.hips; const w = hips.getWorldPosition(V()).add(V(0, -down, 0)); hips.position.copy(hips.parent.worldToLocal(w)); hips.updateMatrixWorld(true);
    const sway = 0.022 * sin(t * 1.176 + P.seed) ;
    // the chest turns a little toward what the child is looking at
    const yawTo = chain(S.look, t, (k) => { const p = this.spot(k.at, P).sub(P.headPoint()).applyQuaternion(P.q.clone().invert()); const a = atan2(p.x, p.z); return max(-0.9, min(0.9, a)) * (1 - ease((abs(a) - 1.9) / 0.9)); }, mixN);
    P.turn(P.b.spine, 0.012 * breathe + 0.015, yawTo * 0.1, sway * 0.5); P.turn(P.b.spine1, 0, yawTo * 0.1, sway * 0.3); P.turn(P.b.spine2, -0.012 * breathe, yawTo * 0.1, 0);
    const side = (s) => (s === 'l' ? 1 : -1); const feet = {};
    for (const s of ['l', 'r']) { const x = side(s) * P.m.half * 0.55, z = P.m[s].foot.z; feet[s] = { p: V(root.x + cos(ry) * x + sin(ry) * z, P.m[s].foot.y, root.z - sin(ry) * x + cos(ry) * z) }; }
    P.legs(feet);
    P.blob.position.set(root.x, 0.012, root.z);
    P.yawTo = yawTo;
  }

  handsKid(name, t) {
    const P = this.actors[name]; const S = this.story.kids[name];
    for (const s of ['l', 'r']) {
      const h = chain(S.hands[s], t, (k) => this.gesture(P, s, k, t), (a, b, w) => ({ p: a.p.lerp(b.p, w), curl: mixN(a.curl, b.curl, w), palm: a.palm.lerp(b.palm, w).normalize(), roll: mixN(a.roll, b.roll, w), bend: mixN(a.bend, b.bend, w) }));
      for (const other of [this.actors.girl, this.actors.boy, this.actors.mommy]) { const c = other.headPoint(); if (other === P && h.p.y < c.y - other.m.headR * 0.55) continue; const need = other.m.headR + P.m[s].palm * 0.55; if (h.p.distanceTo(c) < need) { const away = h.p.clone().sub(c); if (away.lengthSq() < 1e-6) away.set(0, 0, 1); h.p.copy(c).add(away.setLength(need)); } }
      if (s === 'l') { const reach = 1 + 0.12 * win(t, 41.9, 46.8, 0.9); P.b.lHand.position.multiplyScalar(reach); P.b.lFore.position.multiplyScalar(reach); P.holder.updateMatrixWorld(true); } // a long sleeve for the pat
      P.arm(s, h.p, { palm: h.palm, curl: h.curl, roll: h.roll, bend: h.bend });
    }
  }

  faceKid(name, t) {
    const P = this.actors[name]; const S = this.story.kids[name];
    const ang = chain(S.look, t, (k) => P.angles(this.spot(k.at, P)), (a, b, w) => [mixN(a[0], b[0], w), mixN(a[1], b[1], w)]);
    const idle = sin(t * 0.5 + P.seed) * 0.04;
    P.look((ang[0] - (P.yawTo || 0) * 0.3) * 0.92, ang[1] * 0.85, sin(t * 0.43 + P.seed * 2) * 0.045, idle * 0.4);
    if (!P.face) return;
    const k = last(S.mood, t); const age = t - k.t; const m = k.m;
    const M = m === 'joy' && age > 0.15 && age < 0.95 ? { lids: 0.92, happy: true, w: 1 } : m === 'wonder' || m === 'curious' ? { wide: true, w: 1 } : m === 'smile' ? { lids: 0.1, w: 0.6 } : null;
    const feel = m === 'wonder' && age >= 0 && age < 1.5 ? { open: 0.36 * ease(min(age / 0.35, (1.5 - age) / 0.4)), wide: 0.82, round: 0.75, teeth: 0.1 } : m === 'joy' && age >= 0 && age < 1.2 ? { open: 0.42 * ease(min(age / 0.3, (1.2 - age) / 0.4)), wide: 1.12, round: 0, teeth: 0.9 } : null;
    P.face.pose(t, feel && feel.open > 0.1 ? feel : 0, null, this.renderer, M);
    const brow = ({ wonder: 1, curious: 0.65, joy: 0.45, smile: 0.12 })[m] ?? 0.1;
    for (const b of P.brows) b.morphTargetInfluences[0] = brow * ease(age / 0.4 + 0.3);
  }

  poseSanta(t) {
    const P = this.actors.santa; const S = this.story.santa; P.reset();
    const up = chain(S.up, t, (k) => k.v, mixN); const boots = chain(S.boots, t, (k) => k.v, mixN);
    // seated, slumped low behind the rail; "up" lifts him onto the high seat and leans him toward the children
    const hipY = 0.28 + 0.38 * up; const xs = -0.34 + 0.06 * up;
    const seat = sleighPoint(xs, 0, -0.04 + 0.05 * up);
    const turn = ramp(t, REVEAL - 0.9, REVEAL + 0.6);
    const ry = SLEIGH.ry - 0.28 * turn;
    P.place(V(seat.x, hipY - P.m.hipY, seat.z), ry);
    const breathe = sin(t * 1.6 + 1);
    const lean = -0.1 * (1 - up) + 0.2 * ramp(t, REVEAL - 0.6, REVEAL + 0.8);
    const pat = win(t, 80.2, 83.6, 0.8);
    P.turn(P.b.spine, lean * 0.5, 0, -0.05 * pat); P.turn(P.b.spine1, lean * 0.35 + 0.012 * breathe, 0.12 * pat, -0.05 * pat); P.turn(P.b.spine2, lean * 0.15, 0, 0);
    // legs: knees bent along the sleigh; stretched out, the boots show in the open footwell under the rail
    const feet = {}; const pole = {};
    for (const s of ['l', 'r']) {
      const o = s === 'l' ? 0 : 1; feet[s] = { p: sleighPoint(-0.16 + o * 0.05, 0.22, -0.08 + o * 0.14), pitch: 0 };
      pole[s] = V(0.7, 1, 0.3);
    }
    P.legs(feet, pole);
    // the boots swing down into the open footwell under the rail
    const show = boots * (1 - ramp(up, 0.5, 0.9));
    this.boots.forEach((b, i) => { b.visible = show > 0.02; b.position.copy(sleighPoint(0.31 + i * 0.19, 0.16 + (1 - show) * 0.5, 0.33 - i * 0.015)); b.rotation.set(0.03 * sin(t * 1.8 + i * 2), SLEIGH.ry + 0.12 - i * 0.2, 0, 'YXZ'); });
  }

  handsSanta(t) {
    const P = this.actors.santa; const S = this.story.santa; const D = this.deer.userData;
    const headTop = D.head.position.clone().add(V(0, 0.185, 0.02));
    for (const s of ['l', 'r']) {
      const side = s === 'l' ? 1 : -1; const sh = P.b[`${s}Arm`].getWorldPosition(V()); const Lm = P.m[s].arm;
      const rel = (x, y, z) => sh.clone().add(V(side * x, y, z).multiplyScalar(Lm).applyQuaternion(P.q));
      const dir = (x, y, z) => V(side * x, y, z).applyQuaternion(P.q).normalize();
      const lap = () => ({ p: rel(-0.1, -0.7, 0.4), palm: dir(0, -1, 0), roll: 0.4, bend: 0.4 });
      // the "right" hand of the story is the one nearer the reindeer: Santa's left (+x of the sleigh)
      const val = (k) => {
        if (s !== 'l' || k.g === 'lap' || ['show', 'above', 'pat'].includes(k.g)) return lap(); // the pat is the reaching sleeve
        if (k.g === 'hello') { const w = sin((t - 43.6) * (PI * 2 / 1.6)) * ramp(t, 43.5, 44.1); const p = sleighPoint(0.03 + 0.1 * w, 1.2, 0.22); return { p, palm: V(0, 0, 1).applyQuaternion(P.q), roll: 1.3, bend: 0.4 }; }
        if (k.g === 'show') return { p: headTop.clone().add(V(-0.09, -0.07, 0.12)), palm: V(0, 0, 1).applyQuaternion(P.q), roll: 1.2, bend: 0.35 };
        if (k.g === 'above') return { p: headTop.clone().add(V(-0.03, 0.14, 0.02)), palm: V(0, -1, 0), roll: 1.3, bend: 0.55 };
        if (k.g === 'pat') return { p: headTop.clone().add(V(-0.0, 0.012 - 0.035 * win(t, 81.7, 82.5, 0.35), 0.02)), palm: V(0, -1, 0), roll: 1.3, bend: 0.65 };
        if (k.g === 'wave') { const w = sin((t - 124.8) * (PI * 2 / 1.5)) * ramp(t, 124.9, 125.6); return { p: rel(0.5 + 0.2 * w, 0.28, 0.55), palm: V(0, 0, 1).applyQuaternion(P.q), roll: 1.35, bend: 0.35 }; }
        return lap();
      };
      const h = chain(S.hand, t, val, (a, b, w) => ({ p: a.p.lerp(b.p, w), palm: a.palm.lerp(b.palm, w).normalize(), roll: mixN(a.roll, b.roll, w), bend: mixN(a.bend, b.bend, w) }));
      if (s === 'l') { const reach = 1 + 0.12 * win(t, 41.9, 46.8, 0.9); P.b.lHand.position.multiplyScalar(reach); P.b.lFore.position.multiplyScalar(reach); P.holder.updateMatrixWorld(true); } // a long sleeve for the pat
      P.arm(s, h.p, { palm: h.palm, curl: 0.05, roll: h.roll, bend: h.bend, pole: V(side * 0.75, -0.65, 0.1) });
      if (s === 'l') this.mittenAt = P.palmOf(s);
      { // the mitten takes the hand's own directions; the bare hand shrinks away inside the cuff
        const hand = P.b[`${s}Hand`]; const q = hand.getWorldQuaternion(new THREE.Quaternion()); const F = P.m[s].frame;
        const f = F.f.clone().applyQuaternion(q).normalize(); const n = F.n.clone().applyQuaternion(q); n.addScaledVector(f, -n.dot(f)).normalize(); const x = f.clone().cross(n);
        const M = this.mittens[s]; M.position.copy(hand.getWorldPosition(V())).addScaledVector(f, -0.012); M.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, f, n)); M.visible = P.holder.visible;
        hand.scale.setScalar(0.04); hand.updateMatrixWorld(true);
      }
    }
    // head: toward the children, then the viewer, with a small happy tilt
    const to = this.spot(t < 127 || (t > 132 && t < 137) ? 'kids' : 'camera'); const ang = P.angles(to);
    const turn = ramp(t, REVEAL - 0.7, REVEAL + 0.5);
    P.look(mixN(0, ang[0] * 0.85, turn), mixN(0.06, ang[1] * 0.6, turn), sin(t * 0.9) * 0.03 + 0.08 * turn * sin(t * 0.7 + 2), 0);
    if (P.face) { const joy = (t > REVEAL + 0.6 && t < REVEAL + 1.5) || (t > 133 && t < 133.8); P.face.pose(t, 0, null, this.renderer, joy ? { lids: 0.9, happy: true, w: 1 } : { lids: 0.08, w: 0.5 }); }
  }

  /** Verse 4: the mitten rests against the reindeer's coat, lifts, gives one soft pat and lifts away. */
  patting(t) {
    const on = t >= PAT_FROM && t < PAT_TO; this.sleeve.visible = on; if (!on) return;
    const head = this.deer.userData.head.position.clone();
    const over = V(0.72, -0.4, 0.5).normalize(), down = V(0, -1, 0.12).normalize();
    const rest = head.clone().add(V(-0.27, -0.03, 0.13)), high = head.clone().add(V(-0.15, 0.3, 0.1)), touch = head.clone().add(V(-0.11, 0.18, 0.12)), away = head.clone().add(V(-0.32, 0.25, 0.12));
    const keys = [{ t: 0, p: rest, f: V(0.55, 0.8, 0.05).normalize(), n: V(0, 0, 1) }, { t: 79.4, d: 1.4, p: high, f: over, n: down }, { t: 81.25, d: 0.75, p: touch, f: over, n: down }, { t: 82.65, d: 0.8, p: high, f: over, n: down }, { t: 83.2, d: 0.7, p: away, f: over, n: down }];
    const h = chain(keys, t, (k) => ({ p: k.p.clone(), f: k.f.clone(), n: k.n.clone() }), (a, b, w) => ({ p: a.p.lerp(b.p, w), f: a.f.lerp(b.f, w).normalize(), n: a.n.lerp(b.n, w).normalize() }));
    h.p.addScaledVector(over, 0.035 * win(t, 82.0, 82.65, 0.25));
    h.p.y += 0.006 * sin(t * 2.2) * (1 - win(t, 81.2, 82.8, 0.3));
    this.mittenAt = h.p.clone().addScaledVector(h.f, 0.09);
    this.sleeve.userData.set(sleighPoint(0.22, 0.82, 0.12), h.p, h.f, h.n);
  }

  poseDeer(t) {
    const D = this.deer.userData; const S = this.story.deer; const body = D.body;
    // while it hides, the reindeer stands wholly behind the sleigh; it has stepped out by the next cut
    const front = t >= PAT_FROM && t < PAT_TO;
    body.position.copy(front ? sleighPoint(1.36, 0, 0.8) : sleighPoint(t < DEER_STEP ? 0.5 : 0.92, 0, -0.74)); body.rotation.y = SLEIGH.ry + (front ? PI : 0); this.deerShade.position.copy(body.position).setY(0.01); body.updateMatrixWorld(true);
    const chest = V(0.27, 0.7, 0).applyMatrix4(body.matrixWorld);
    const places = {
      low: { p: sleighPoint(0.3, 0.5, -0.74), arch: 0.05 }, peek: { p: sleighPoint(0.36, 0.9, -0.66), arch: 0.08 },
      bowed: { p: sleighPoint(1.5, 0.86, -0.3), arch: 0.14 }, munch: { p: sleighPoint(1.42, 1.17, -0.18), arch: 0.1 }, beside: { p: sleighPoint(1.34, 1.2, -0.3), arch: 0.12 },
      pat: { p: sleighPoint(0.72, 1.04, 0.66), arch: 0.07 },
    };
    const h = chain(S.head, t, (k) => places[k.p], (a, b, w) => { const p = a.p.clone().lerp(b.p, w); p.y += sin(PI * w) * (a.p.distanceTo(b.p) > 0.6 ? 0.22 : 0.03); return { p, arch: mixN(a.arch, b.arch, w) }; });
    const pat = win(t, 81.3, 84.2, 0.7);
    const headAt = h.p.clone().add(V(-0.045 * pat, -0.025 * win(t, 81.7, 82.5, 0.35) + 0.012 * win(t, 82.3, 83.8, 0.5) + sin(t * 1.1) * 0.005, 0));
    const face = chain(S.face, t, (k) => { const to = k.at === 'camera' ? this.camPos.clone() : k.at === 'kids' ? this.spot('kids') : k.at === 'santa' ? sleighPoint(-0.35, 1.15, 0.2) : sleighPoint(headAt.x > 99 ? 0 : 0.5, 1.1, 3.0);
      const d = to.sub(headAt).normalize(); d.y = max(-0.3, min(0.25, d.y)); d.z = max(d.z, 0.35); return d.normalize(); }, (a, b, w) => a.lerp(b, w).normalize());
    let chew = 0; for (const [a, b] of S.chew) chew = max(chew, win(t, a, b, 0.35));
    const cycle = abs(sin((t - 61.6) * PI / 0.8));
    const blink = ((t + 1.3) % 4.2) < 0.18 ? 1 - abs(((t + 1.3) % 4.2) - 0.09) / 0.09 : 0;
    let jingle = 0; for (const c of CHORUS) jingle = max(jingle, win(t, L(c + 2), L(c + 2) + 1.7, 0.2, 0.5));
    D.pose(chest, headAt, face, { t, arch: h.arch, chew: chew * cycle, grind: chew * sin((t - 61.6) * PI / 0.8) , hay: chain(S.hay, t, (k) => k.v, mixN), blink: max(blink, pat * 0.75), perk: win(t, 57.5, 61.5, 0.8) + 0.2, soft: pat, roll: 0.14 * pat + 0.03 * sin(t * 0.6),
      flick: [0.22 * win(t, 58.3, 59.1, 0.25), 0.22 * win(t, 59.4, 60.2, 0.25)], jingle });
    this.jingle = jingle;
  }

  pose(t, camera, solo = null) {
    this.t = t; this.camPos = camera.position.clone(); this.set.update(t);
    for (const s of ['l', 'r']) this.actors.santa.b[`${s}Hand`].scale.setScalar(1);
    for (const n of ['girl', 'boy', 'mommy']) this.poseKid(n, t);
    this.poseSanta(t); this.poseDeer(t); this.handsSanta(t); this.patting(t);
    for (const n of ['girl', 'boy', 'mommy']) this.handsKid(n, t);
    for (const n of ['girl', 'boy', 'mommy']) this.faceKid(n, t);
    // a few warm glints on the reindeer's bells as they ring
    const at = this.deer.userData.bells[1].getWorldPosition(V());
    this.sparks.forEach((s, i) => { const k = (t * 0.8 + i / 10) % 1; const a = i * 2.39996; s.position.copy(at).add(V(cos(a) * (0.05 + 0.16 * k), sin(a) * (0.03 + 0.1 * k), 0.1)); s.material.opacity = (this.jingle || 0) * (1 - k) * 0.6; });
    for (const n of ['girl', 'boy', 'mommy']) { const seen = !solo || solo.includes(n); this.actors[n].holder.visible = this.actors[n].blob.visible = seen; }
  }

  /** Shot camera: from → to (eye) while looking look → look2, eased. */
  camera(cam, shot, u, D) {
    const c = shot.camera?.glow || {}; const k = ease((u - (c.delay || 0)) / max(0.1, (c.move || D) - (c.delay || 0))); const mix = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const pos = mix(c.from || [0, 1.0, 4.2], c.to); const look = mix(c.look || [0, 0.8, -0.3], c.look2);
    cam.fov = (c.fov || 36) + ((c.fov2 || c.fov || 36) - (c.fov || 36)) * k; cam.near = 0.05; cam.updateProjectionMatrix();
    pos.x += sin(u * 0.45) * 0.004; pos.y += sin(u * 0.37) * 0.003;
    cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld(true);
    return { look, d: pos.distanceTo(look) };
  }
}
/** Rest every performer once so attachments are measured in the rest pose. */
function P0(A) { for (const P of Object.values(A)) { P.reset(); P.place(V(), 0); } }
