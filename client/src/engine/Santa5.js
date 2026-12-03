// "Where Is Santa?" Version 5 (episode 42, feedback round): the Version 4 film (frozen, extended here) with
// sightlines the children can believe: while Santa hides, the children's heads look elsewhere or the set stands between
// them and his body (measured by projects/ep33-where-is-santa/v5/check-hide.js). Opt-in: shots with setting.santa5.
import { Santa4Stage } from './Santa4.js';

const K = (t, v, d) => ({ t, ...v, d });

/** replace the cues of one list inside [a, b] */
const cue = (list, items, a, b) => { const keep = list.filter((k) => !(k.t >= a && k.t <= b)).concat(items); list.length = 0; list.push(...keep.sort((p, q) => p.t - q.t)); };
/** the first move that starts at t0 (within 0.06 s) */
const mv = (c, n, t0) => c[n].moves.find((m) => Math.abs(m.t0 - t0) < 0.06);

export const AWAY = {
  // the children search the plaza (south side of the lane) while Santa peeks round the stall
  lane: [-4.4, 1.0, 3.2],
  // they look at Mommy and the deer, away from the hatch
  stable: null,
  // they look across the plaza (+x) while Santa slips behind the trees
  plaza: [9.5, 1.0, 1.2],
  south: [3.2, 1.0, 3.6],
  west: [4.0, 1.0, -0.5],
};

/** Version 5 blocking, written over the Version 4 story */
function restage5(story) {
  const c = story.cast; const { girl, boy } = c;
  // A. 34.6-38.9 s: "Red hat, black boots": the children look down the lane and toward the plaza, not at the stall
  // they stop facing the plaza (+z) instead of the stall where Santa peeks
  for (const [n, t0, ry] of [['girl', 33.9, 0.2], ['boy', 34.1, 0.3]]) { const m = mv(c, n, t0); if (m) m.ry = ry; }
  for (const [n, d0] of [['girl', 0], ['boy', 0.12]]) cue(c[n].look, [K(34.0 + d0, { at: AWAY.lane }, 0.5)], 33.5, 45.0);
  // B. 76-84 s: the mitten shows through the hatch; Santa stands deeper behind the stable; after "See that mitten" the children look at Mommy
  // Santa crouches below the hatch gap while the mitten shows, so his head cannot line up with it
  cue(c.santa.kneel, [K(76.0, { v: 1 }, 0.5), K(79.0, { v: 0 }, 0.7)], 75.5, 84.0);
  const m1 = mv(c, 'santa', 75.9); if (m1) m1.to = [3.78, -1.72]; // half a hand closer to the hatch so the mitten reaches the forehead
  cue(girl.look, [K(75.9, { at: 'mitten' }, 0.5), K(78.3, { at: 'mommy' }, 0.6)], 75.8, 83.9);
  cue(boy.look, [K(76.6, { at: 'mitten' }, 0.5), K(78.5, { at: 'mommy' }, 0.6)], 76.5, 83.9);
  // D. 114.3-118.2 s ("He is behind you!"): Santa stays where the camera sees his boots; the children search the other way (west), then turn to him
  for (const [n, t0] of [['girl', 114.35], ['boy', 114.3]]) { const m = mv(c, n, t0); if (m) m.ry = -1.2; }
  cue(girl.look, [K(114.4, { at: AWAY.west }, 0.5)], 114.3, 118.0);
  cue(boy.look, [K(114.3, { at: AWAY.west }, 0.5)], 114.2, 118.0);
  for (const [n, t0, ry] of [['girl', 84.4, 0.9], ['boy', 84.6, 0.8]]) { const m = mv(c, n, t0); if (m) m.ry = ry; }
  // C. 86.6-94.6 s: Santa slips away; the children search the other way, then turn to the tree
  cue(girl.look, [K(85.3, { at: AWAY.south }, 0.5), K(93.9, { at: 'tree' }, 0.7)], 85.0, 94.0);
  cue(boy.look, [K(85.4, { at: AWAY.south }, 0.5), K(93.9, { at: 'tree' }, 0.7)], 85.0, 94.0);
}

export class Santa5Stage extends Santa4Stage {
  static async create(assetsByName) {
    const s = await Santa4Stage.create(assetsByName); Object.setPrototypeOf(s, Santa5Stage.prototype);
    restage5(s.story);
    return s;
  }
}
