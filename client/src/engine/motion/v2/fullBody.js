// Full-body acts (run, jump, hop, dance) need their own foot lock (skills/jump.lockFeet). lockFeet replaces a person's whole
// lock tables, so here it is blended in over the act's frames only: walking, idle and sitting keep the walk lock.
import { lockFeet } from './skills/jump.js';
import { FPS } from './Lab.js';
const FULL = /^(run_|r60_(jump|hop|clap|twirl|sidestep|wiggle|squat))/;
const RAMP = 8; // frames either side of an act

export function lockFullBody(cast, name, A) {
  const T = cast.lab.B[name]; const F = T.F;
  const acts = T.segs.filter((s) => s.kind === 'act' && FULL.test(String(s.clip || ''))); if (!acts.length) return false;
  const old = { fix: { Left: T.fix.Left.slice(), Right: T.fix.Right.slice() }, stances: T.stances, piv: T.stancePiv, fyT: T.fyT, fyW: T.fyW, fflat: T.fflat };
  const walks = T.segs.some((s) => s.kind === 'walk' || s.kind === 'turn');
  lockFeet(cast, name, A);
  if (!walks) return true; // nothing else to protect: the act lock serves the whole timeline
  const w = new Float32Array(F);
  for (const s of acts) {
    const a = Math.round(s.start * FPS), b = Math.round((s.start + s.dur) * FPS);
    for (let f = Math.max(0, a - RAMP); f <= Math.min(F - 1, b + RAMP); f++) w[f] = Math.max(w[f], Math.min(1, 1 - Math.max(a - f, f - b, 0) / RAMP));
  }
  const inAct = ([a, b]) => w[Math.min(F - 1, (a + b) >> 1)] > 0.5;
  const stances = {}, piv = {};
  for (const s of ['Left', 'Right']) {
    for (let f = 0; f < F; f++) for (let k = 0; k < 3; k++) T.fix[s][f * 3 + k] = old.fix[s][f * 3 + k] * (1 - w[f]) + T.fix[s][f * 3 + k] * w[f];
    const keep = (old.stances[s] || []).map((v, i) => ({ v, p: !!old.piv?.[s]?.[i] })).filter((x) => !inAct(x.v));
    const all = [...keep, ...(T.stances[s] || []).filter(inAct).map((v) => ({ v, p: false }))].sort((p, q) => p.v[0] - q.v[0]);
    stances[s] = all.map((x) => x.v); piv[s] = all.map((x) => x.p);
  }
  const fade = (t) => t && Object.fromEntries(['Left', 'Right'].map((s) => [s, t[s] && Float32Array.from(t[s], (v, f) => v * (1 - w[f]))]));
  T.stances = stances; T.stancePiv = piv; if (old.fyT) { T.fyT = old.fyT; T.fyW = fade(old.fyW); } if (old.fflat) T.fflat = fade(old.fflat);
  return true;
}
