// HumanStage: the generic opt-in for natural human motion (shot setting humanMotion: 'natural'). A film's stage mixes it in and
// hands it the rigged people, a ground function and a performance file (the same format as
// projects/ep58-away-in-a-manger/natural/performance.json); the base bakes routes, footsteps, balance, gaze, idle, emotion,
// director and secondary motion at create() and poses every person as a pure function of t. See docs/animation/USAGE.md.
//
//   class MyNatural extends MyStage { ... }  Object.assign(MyNatural.prototype, HumanStageMixin);
//   in create(): s.initHumans({ actors: { anna: A }, ground: s.ground, perf: PERF, end: 180, approx: (target, t, who) => [x, y, z] });
//   in pose(t): s.poseHumans(t, { contacts: (who, side, m, t) => [], point: (target, t, who) => Vector3, avoid: (p, who) => p });
import { NaturalRoute } from './Planner.js';
import { HumanBody } from './HumanBody.js';
import { MotionLib } from './MotionLib.js';

export const HumanStageMixin = {
  /** o: { actors {name: Actor}, ground(x,z), perf, end, approx(target,t,who)->[x,y,z], mark?(name)->[x,z] (film marks), lib?, libBase?, readJSON?, turnRate? } */
  async initHumans(o) {
    let lib = o.lib || null;
    if (!lib) { try { lib = await MotionLib.load({ base: o.libBase, readJSON: o.readJSON }); } catch { lib = null; } }
    const first = Object.values(o.actors)[0]; const synth = MotionLib.synthetic(first.restQ);
    this.lib = lib ? lib.fill(synth) : synth;
    this.bakeHumans(o);
    return this;
  },
  bakeHumans(o) {
    const P = o.perf; const mark = (v) => (Array.isArray(v) ? v : P.marks?.[v] || o.mark?.(v) || (() => { throw new Error(`unknown mark ${v}`); })());
    this.humanNames = Object.keys(o.actors); this.R = {}; this.H = {};
    for (const n of this.humanNames) {
      const r = P.routes[n]; const spec = { start: mark(r.start), walks: (r.walks || []).map(([a, b, ...pts]) => [a, b, ...pts.map(mark)]), faces: r.faces };
      this.R[n] = new NaturalRoute(spec, o.ground, { end: o.end + 1, turnRate: o.turnRate ?? 88 });
    }
    for (const n of this.humanNames) {
      const spec = { name: n, ...(P.cast?.[n] || {}), beat: P.beat };
      this.H[n] = new HumanBody(o.actors[n], spec, { route: this.R[n], lib: this.lib, ground: o.ground, end: o.end + 1, gaze: P.gaze?.[n], emotion: P.emotion?.[n], actions: P.actions?.[n], approx: (target, t) => o.approx(target, t, n) });
    }
  },
  /** the whole-body pose of every person at time t, in the order the system needs: bodies, heads, arms, secondary */
  poseHumans(t, cb = {}) {
    const out = {};
    for (const n of this.humanNames) this.H[n].poseBody(t);
    for (const n of this.humanNames) out[n] = { head: this.H[n].poseHead(t, (target) => cb.point?.(target, t, n)) };
    for (const n of this.humanNames) this.H[n].poseArms(t, (side, m) => cb.contacts?.(n, side, m, t) || [], (p) => (cb.avoid ? cb.avoid(p, n) : p));
    for (const n of this.humanNames) out[n].secondary = this.H[n].secondary(t);
    return out;
  },
};
