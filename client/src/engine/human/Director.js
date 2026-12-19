// Human Motion System, layer L2: intent -> action curves (ROOT-CAUSES.md 3.7, 3.13). A performance is data: a list of actions per
// person ({ type, from, to, ... } in song seconds). Each action expands into overlapping phases (anticipate, act, follow-through,
// settle) with min-jerk envelopes, never a chain of zero-velocity keys. Channels combine by max (bend, crouch, carry) or by list
// (touches, gestures). Pure: at(t) reads only the action list.
import { env, mjAt, clamp, max, min } from './util.js';

/** the lay-down of the user brief: approach (route), look at the place, feet placed, bend with hips knees and spine, lower with both
 * hands, contact, release gradually, return slowly, look at the baby. `c` = the time the baby touches the bedding */
export const LAY = { look: -2.6, bend: [-2.0, -0.45], lower: [-1.55, 0], release: [0.2, 1.5], hold: 1.1, back: [1.1, 3.0] };
/** the lift: bend, hands come in and slide under, lift off at `c`, rise to the chest, straighten */
export const LIFT = { look: -2.8, bend: [-2.4, -1.0], under: [-1.7, -0.45], rise: [0, 1.25], back: [0.45, 2.3] };

/** sitting down on a seat and standing up (the 8 steps of the user brief: approach, turn and align, feet placed are the route;
 *  then hips and knees bend with the trunk forward (weight over the feet), the hips go back and down onto the seat (contact at
 *  `seated`), settle (trunk back up to a slight forward rest, a small compression)). Standing: trunk forward first, the hips leave
 *  the seat 0.45 s later and rise over the feet. a = { down, seated, up?, stood?, seat: [x, y, z] (top centre), fwd?, restLean? } */
export function sitAt(t, a) {
  const d0 = a.down, d1 = a.seated, u0 = a.up ?? 1e9, u1 = a.stood ?? u0 + 1.5;
  if (t < d0 - 0.05 || t > u1 + 0.8) return null;
  const k = mjAt(t, d0 + 0.25, d1) * (1 - mjAt(t, u0 + 0.45, u1));
  const back = mjAt(t, d0 + 0.05, d1 - 0.2) * (1 - mjAt(t, u0 + 0.5, u1 + 0.1));
  const rest = a.restLean ?? 0.15;
  const lean = t < u0 - 0.05 ? mjAt(t, d0, d0 + 0.65) * (1 - (1 - rest) * mjAt(t, d1 - 0.15, d1 + 0.7)) : (rest + (1 - rest) * mjAt(t, u0 - 0.05, u0 + 0.55)) * (1 - mjAt(t, u1 - 0.3, u1 + 0.5));
  const settle = t > d1 && t < d1 + 0.45 ? 0.008 * Math.sin(Math.PI * (t - d1) / 0.45) : 0;
  return { k, back, lean, settle, seat: a.seat, fwd: a.fwd ?? 0.05, seated: k > 0.999 };
}
/** picking an object up: approach (route), look (gaze key), bend hips/knees/spine, both hands reach and take it (contact c), lift it
 *  as the body rises, recover upright holding it. a = { obj, contact, flex?, crouch?, release? } */
export function pickAt(t, a) {
  const c = a.contact; if (t < c - 2.0 || (a.release != null && t > a.release + 1.2)) return null;
  const bend = mjAt(t, c - 1.7, c - 0.35) * (1 - mjAt(t, c + 0.35, c + 1.7));
  const w = mjAt(t, c - 1.25, c - 0.1) * (a.release != null ? 1 - mjAt(t, a.release, a.release + 1.0) : 1);
  const lift = mjAt(t, c + 0.2, c + 1.6);
  return { obj: a.obj, w, lift, bend, c };
}

export class Director {
  /** actions: [{ type, ... }]; spec: per-person sizes { flexMax, crouchMax } */
  constructor(actions = [], spec = {}) { this.actions = actions.map((a) => ({ ...a })).sort((a, b) => (a.from ?? a.at ?? a.contact ?? a.off ?? 0) - (b.from ?? b.at ?? b.contact ?? b.off ?? 0)); this.spec = spec; }
  of(type) { return this.actions.filter((a) => a.type === type); }
  /** everything at time t */
  at(t) {
    const o = { flex: 0, crouch: 0, hipsBack: 0, carry: 0, lay: null, touches: [], gestures: [], rock: 0, rim: [], habit: null, lantern: null, lean: 0, kneel: 0, sit: null, picks: [], talk: 0, holds: [], flexX: 0 };
    const S = this.spec;
    for (const a of this.actions) {
      switch (a.type) {
        case 'carry': { o.carry = max(o.carry, env(t, a.from, a.to, a.in ?? 0.6, a.out ?? 0.6)); break; }
        case 'lay': case 'lift': {
          const c = a.contact ?? a.off; const P = a.type === 'lay' ? LAY : LIFT; const lo = c + (a.type === 'lay' ? P.bend[0] : P.bend[0]) - 0.1, hi = c + P.back[1] + 0.1;
          if (t < lo || t > hi) break;
          const amt = a.amount ?? 1; const bend = mjAt(t, c + P.bend[0], c + P.bend[1]) * (1 - mjAt(t, c + P.back[0], c + P.back[1])) * amt;
          o.flex = max(o.flex, bend * (S.flexMax ?? 0.6)); o.crouch = max(o.crouch, bend * (S.crouchMax ?? 0.04));
          if (a.type === 'lay') o.lay = { kind: 'lay', c, k: mjAt(t, c + P.lower[0], c + P.lower[1]), release: mjAt(t, c + P.release[0], c + P.release[1]), bend, side: a.side };
          else o.lay = { kind: 'lift', c, k: 1 - mjAt(t, c + P.rise[0], c + P.rise[1]), release: 1 - mjAt(t, c + P.under[0], c + P.under[1]), bend, side: a.side };
          break;
        }
        case 'bend': case 'lean': { const w = env(t, a.from, a.to, a.in ?? 0.9, a.out ?? 1.1) * (a.amount ?? 1); o.flex = max(o.flex, w * (a.flex ?? S.flexMax ?? 0.6) * (a.type === 'lean' ? 0.6 : 1)); o.crouch = max(o.crouch, w * (a.crouch ?? (a.type === 'lean' ? 0.3 : 1) * (S.crouchMax ?? 0.04))); o.lean = max(o.lean, w); break; }
        case 'touch': { const w = env(t, a.from - 0.35, a.to + 0.9, 0.7, 1.1); if (w > 1e-3) o.touches.push({ ...a, w, u: clamp((t - a.from) / (a.to - a.from)), out: mjAt(t, a.to, a.to + 0.9) }); const b = (a.bend ?? 0.7) * env(t, a.from - 0.9, a.to + 1.3, 0.9, 1.3); o.flex = max(o.flex, b * (S.flexMax ?? 0.6)); o.crouch = max(o.crouch, b * 0.6 * (S.crouchMax ?? 0.04)); break; } // the body bend has its own (wider) envelope: never gated by the hand's weight
        case 'gesture': { const w = env(t, a.from - 0.3, a.to + 0.9, 0.8, 1.0); if (w > 1e-3) o.gestures.push({ ...a, w }); break; }
        case 'rock': { o.rock = max(o.rock, env(t, a.from, a.to, 1.2, 1.2) * (a.amount ?? 1)); break; }
        case 'rim': { const w = env(t, a.from - 0.3, a.to + 0.8, 0.8, 1.0); if (w > 1e-3) { o.rim.push({ ...a, w }); const b = (a.bend ?? 0.35) * w; o.flex = max(o.flex, b * (S.flexMax ?? 0.6)); } break; }
        case 'habit': { if (t >= a.from && t <= a.to) o.habit = a.name; break; }
        case 'kneel': { o.kneel = max(o.kneel, env(t, a.from, a.to, 1.2, 1.2)); break; }
        case 'lantern': { if (t <= a.hang[1] + 2.4) o.lantern = { carry: 1 - mjAt(t, a.hang[1] + 0.15, a.hang[1] + 1.9), hang: mjAt(t, a.hang[0], a.hang[1]), let: mjAt(t, a.hang[1], a.hang[1] + 0.9) /* the hand lets go only once the lantern is on the hook */ }; break; }
        // ---- added for the movement test (ep 59); none of these types occur in ep 58, so its timeline is unchanged
        case 'sit': { const s = sitAt(t, a); if (s) { o.sit = s; o.flexX = max(o.flexX, s.lean * (a.flex ?? 0.62)); o.crouch = max(o.crouch, 0); } break; }
        case 'pick': { const p = pickAt(t, a); if (p) { o.picks.push(p); o.flexX = max(o.flexX, p.bend * (a.flex ?? 0.8)); o.crouch = max(o.crouch, p.bend * (a.crouch ?? 0.08)); } break; }
        case 'talk': { if (t >= a.from - 0.1 && t <= a.to + 0.1) o.talk = max(o.talk, env(t, a.from, a.to, 0.15, 0.2)); break; }
        case 'hold': { const w = env(t, a.from, a.to, a.in ?? 0.9, a.out ?? 0.9); if (w > 1e-3) o.holds.push({ ...a, w }); break; }
        case 'habitBlend': { const w = env(t, a.from, a.to, a.in ?? 0.9, a.out ?? 0.9); if (w > 1e-3 && (o.habitW == null || w > o.habitW)) { o.habit = a.name; o.habitW = w; } break; }
        default: break;
      }
    }
    o.flex = min(o.flex, S.flexMax ?? 0.7);
    if (o.flexX > o.flex) o.flex = o.flexX; // sit / pick bends may go past the everyday cap (flexX is 0 unless such an action is on)
    return o;
  }
  /** hand-contact windows for the clipping gate: [{from, to, kind, side}] */
  contactWindows() {
    const out = [];
    for (const a of this.actions) {
      if (a.type === 'lay') out.push({ from: a.contact + LAY.lower[0] - 0.4, to: a.contact + LAY.release[1] + 0.8, kind: 'baby' });
      if (a.type === 'lift') out.push({ from: a.off + LIFT.under[0] - 0.6, to: a.off + LIFT.rise[1] + 0.4, kind: 'baby' });
      if (a.type === 'touch' || a.type === 'rim') out.push({ from: a.from - 0.4, to: a.to + 1.0, kind: a.kind || a.type, side: a.side });
      if (a.type === 'pick') out.push({ from: a.contact - 1.3, to: a.release != null ? a.release + 1.0 : 1e9, kind: a.obj });
      if (a.type === 'hold') out.push({ from: a.from, to: a.to, kind: 'hand', side: a.side, with: a.with });
      if (a.type === 'sit') out.push({ from: a.seated - 0.35, to: (a.up ?? 1e9) + 0.6, kind: 'seat' });
    }
    return out;
  }
}
