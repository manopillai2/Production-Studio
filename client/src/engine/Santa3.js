// "Where Is Santa?" Version 3: the Version 2 performance (frozen, extended here) with the premium reindeer, bough-built
// trees, restaged hiding, pat and finale, and word-timed singing. Opt-in: shots with setting.santa3.
import * as THREE from 'three';
import { loadGLTF } from './three-common.js';
import { Santa2Stage } from './Santa2.js';
import { meshyReindeer, DEER_URL } from './Santa3Deer.js';
import { premiumTrees, restageSet } from './Santa3Set.js';
import { mouthShape } from './FaceRig.js';
import DATA from './santa-data.json';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const { PI, min, max } = Math;

/** Version 3 blocking, written over the Version 2 story: moves starting inside a window are replaced. */
function restage(story) {
  const c = story.cast;
  const moves = (n, a, b, list) => { c[n].moves = c[n].moves.filter((m) => !(m.t0 >= a && m.t0 <= b)).concat(list.map(([t0, t1, x, z, ry, o]) => ({ t0, t1, to: [x, z], ry, ...(o || {}) }))).sort((p, q) => p.t0 - q.t0); };
  const cue = (list, items, a, b) => { const keep = list.filter((k) => !(k.t >= a && k.t <= b)).concat(items); list.length = 0; list.push(...keep.sort((p, q) => p.t - q.t)); };
  const sa = c.santa;
  // the yard: Santa waits behind the stable's east wall; Mommy keeps her mark inside its shadow
  moves('santa', 48.8, 48.95, [[48.9, 50.9, 4.45, -3.2, -PI * 0.3, { tiptoe: true }]]);
  moves('santa', 78.5, 78.7, [[75.9, 77.2, 3.8, -1.82, -PI * 0.3]]);
  moves('santa', 83.5, 83.7, [[83.6, 84.2, 4.45, -3.2, -PI * 0.3]]);
  moves('mommy', 61.9, 62.1, [[62.0, 66.0, 2.55, 0.15, PI * 0.68]]);
  moves('mommy', 73.1, 73.3, [[73.2, 75.0, 2.15, 0.4, PI * 0.68]]);
  // the great tree: they arrive and turn outward to search the plaza ("He's behind you!")
  moves('girl', 94.1, 94.3, [[94.2, 109.0, 8.35, -0.3, 0.05]]);
  moves('boy', 94.3, 94.5, [[94.4, 109.6, 9.1, -0.2, -0.05]]);
  moves('mommy', 94.5, 94.7, [[94.6, 109.8, 7.65, -0.7, 0.2]]);
  // Santa slips out behind them, waves to us, ducks back, waits with his boots showing, then comes round the front of
  // the reindeer (between its nose and the boy) to meet them
  moves('santa', 113.0, 128.0, [
    [112.2, 112.25, 8.1, -3.05, 0.1, { jump: true }], [112.45, 113.35, 6.95, -2.15, 0.05], [113.75, 114.25, 7.75, -2.9, 0.2],
    [114.3, 114.35, 11.5, -2.35, -PI * 0.55, { jump: true }], [118.1, 119.4, 10.0, -1.35, -0.5], [119.5, 120.6, 9.9, 0.0, 0], [120.7, 121.8, 10.1, 0.85, -1.2], [121.85, 122.7, 10.1, 0.85, -2.1]]);
  sa.hide = sa.hide.map(([a, b]) => (b > 110 && a > 90 ? [a, 112.4] : [a, b])).concat([[114.25, 114.45]]);
  cue(sa.look, [{ t: 112.5, at: 'camera', d: 0.4 }, { t: 118.2, at: 'kids', d: 0.6 }], 112.4, 118.3);
  cue(sa.hands.l, [{ t: 112.95, g: 'wave', d: 0.35 }, { t: 113.75, g: 'rest', d: 0.35 }], 112.5, 114.0);
  // they spot the boots (turning to that side), then laugh toward us
  moves('girl', 114.2, 117.9, [[114.35, 114.95, 8.35, -0.3, 1.95], [116.0, 116.5, 8.35, -0.3, 0.6]]);
  moves('boy', 114.2, 117.9, [[114.3, 114.8, 9.1, -0.2, 2.05], [116.05, 116.55, 9.1, -0.2, 0.45]]);
  // the meeting: the children turn to him, which turns their faces to us
  moves('girl', 122.2, 122.35, [[121.5, 122.2, 8.35, -0.3, 0.95], [122.3, 124.3, 8.95, 0.2, 0.95]]);
  moves('boy', 122.35, 122.5, [[121.6, 122.3, 9.1, -0.2, 0.65], [122.4, 124.4, 9.35, -0.1, 0.65]]);
  moves('mommy', 124.1, 124.3, [[121.7, 122.4, 7.65, -0.7, 0.85], [124.2, 126.0, 8.25, -0.5, 0.85]]);
  // the goodbye: everyone gathers by the reindeer and faces the lens
  moves('santa', 128.9, 129.1, [[129.0, 130.6, 9.56, -0.75, -0.05]]);
  moves('girl', 129.1, 135.0, [[129.2, 130.8, 8.55, 0.2, 0.75], [134.8, 135.6, 8.6, 0.25, 0.15]]);
  moves('boy', 129.1, 135.0, [[129.1, 130.6, 9.0, 0.55, 0.85], [134.9, 135.7, 9.05, 0.6, 0.05]]);
  moves('mommy', 128.9, 135.0, []);
  for (const n of ['girl', 'boy', 'mommy', 'santa']) { delete c[n].path; delete c[n].lookSlow; }
}

export class Santa3Stage extends Santa2Stage {
  static async create(assetsByName) {
    const s = await Santa2Stage.create(assetsByName); Object.setPrototypeOf(s, Santa3Stage.prototype);
    s.group.remove(s.deer); s.deer = meshyReindeer(await loadGLTF(DEER_URL)); s.group.add(s.deer);
    s.firCount = premiumTrees(s.set); restageSet(s.set);
    restage(s.story);
    return s;
  }

  face(name, t) {
    super.face(name, t);
    const P = this.actors[name]; if (!P.face) return;
    // the mouth follows each measured word (closed in the gaps), a little wider for the children
    const line = DATA.lines.find((l) => t >= l.start - 0.1 && t < l.end + 0.12);
    const singers = { mommy: true, boy: [8, 14, 18, 20, 24, 26, 28, 29, 30, 31], girl: [14, 18, 20, 24, 26, 28, 29, 30, 31] }[name];
    if (!line || !(singers === true || singers?.includes(line.i))) return;
    const spec = this.story.cast[name]; let k = spec.mood[0]; for (const q of spec.mood) if (q.t <= t) k = q;
    const M = k.m === 'wonder' || k.m === 'curious' ? { wide: true, w: 1 } : k.m === 'joy' || k.m === 'smile' ? { lids: 0.1, w: 0.6 } : null;
    const words = line.words; const w = words.find((x, i) => t >= x.start - 0.05 && t < Math.min(x.end + 0.06, words[i + 1] ? words[i + 1].start - 0.05 : x.end + 0.06));
    const shape = w ? mouthShape(this.env, t, { start: w.start - 0.05, end: w.end + 0.06, text: w.w }) : { open: 0, wide: 0.9, round: 0, teeth: 0 };
    if (name !== 'mommy') shape.open = min(1, shape.open * 1.2);
    P.face.pose(t, shape, null, this.renderer, M);
  }

  deerPose(t) {
    // the goodbye pat: Santa is kneeling, so the reindeer lowers its head to his mitten
    const w = max(0, min(1, (t - 129.6) / 0.9, (133.4 - t) / 0.7)); this.deer.userData.nudge = w ? V(-0.02, -0.2 * w, 0) : null;
    super.deerPose(t);
    const D = this.deer.userData; this.deer.updateMatrixWorld(true);
    // shafts and reins meet the fitted harness, not the V2 one
    const sl = this.sleigh;
    this.shafts.forEach((m, i) => { const side = i ? 1 : -1; const a = sl.localToWorld(V(0.98, 0.36, side * 0.31)); const b = D.tugs[i].getWorldPosition(V()); m.position.copy(a).lerp(b, 0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); });
    const seated = t < 13.35;
    this.reins.forEach((r, i) => { const side = i ? 1 : -1; const bit = D.bit(side); const ring = D.ringAt(side); const end = seated ? this.actors.santa.palmOf(side < 0 ? 'r' : 'l') : sl.localToWorld(V(0.96, 0.92, side * 0.12)); const mid = ring.clone().lerp(end, 0.5); mid.y -= seated ? 0.05 : 0.12;
      r.geometry.dispose(); r.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([bit, ring, mid, end]), 30, 0.007, 6, false); });
  }
}
