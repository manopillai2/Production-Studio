// The body pipeline for a new episode: cast cards + events in, posed actors out. An episode supplies its set, actors and
// performance events and never re-implements this. Contacts (Hands), looks (Gaze) and faces (Face) are layered on top by the stage.
import { LabCast, measureRows } from './Lab.js';
import { gaitSpec } from './Gait.js';
import { profileOf, resolveGait } from './Profiles.js';

export class MotionCast {
  /** lib: MotionLib; ground(x, z) -> y; end: film length (s); people: [{ name, profile, actor, start: [x, z, headingDeg], events, idle?, overrides?, spec? }] */
  constructor({ lib, ground = () => 0, end, people }) {
    this.lab = new LabCast(lib, ground); this.people = people.map((p) => ({ ...p })); this.P = {};
    for (const p of this.people) {
      const A = p.actor; const prof = profileOf(p); const G = resolveGait(p);
      const spec = { start: p.start, events: p.events || [], idle: p.idle, end, L: A.restPos.Hips.y, rateK: 1, strideK: 1, holdIdle: prof.holdIdle, blendK: prof.blendK };
      gaitSpec(p.name, spec, lib, G);
      spec.feetGap = { d: 2 * Math.abs(A.restPos.LeftFoot.x - A.restPos.Hips.x) + 0.012, len: 0.13 * (A.height || 1.6) };
      p.spec = { ...spec, ...(p.spec || {}) };
      this.P[p.name] = { soleFloor: true, armClear: { rows: measureRows(A, -25, 70, /^(Hips|Spine\d?|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg)$/), sleeve: A.sleeveR || 0.05, hand: A.handR || 0.025, margin: 0, maxDeg: 30 } };
    }
  }
  bake(secondary = {}) { for (const p of this.people) this.lab.bake(p.name, p.actor, p.spec, { secondary }); return this; }
  /** pose everyone's body at film time t */
  pose(t) { const [f, k] = this.lab.frameOf(t); for (const p of this.people) this.lab.applyFrame(p.actor, this.lab.B[p.name], f, k, this.P[p.name], true); }
}
