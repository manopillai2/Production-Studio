// Lab scene: stand, walk a few metres, stop, stand, take a couple of small steps, stop. The same for every age.
import { labActor } from './cast.js';
const DIST = { toddler: 1.5, child: 2.6, adult: 3.2, elderly: 2.4 };
export const walkScene = (profile) => ({
  id: `walk-${profile}`, title: `Walking: ${profile}`, duration: 9.5,
  async build({ motion, load, lib }) {
    const A = await labActor(load, profile); const d = DIST[profile];
    const cast = new motion.MotionCast({ lib, end: this.duration + 1, people: [{ name: profile, profile, actor: A, start: [0, 0, 0], events: [{ walk: 1, to: [[0, d]] }, { walk: 7, to: [[0, d + 0.3]] }] }] }).bake();
    return { actors: [A], cast, pose: (t) => cast.pose(t) };
  },
});
