// Human Motion System: standing life (ROOT-CAUSES.md 3.8, root cause 7). Baked per person from a seed:
// breathing 12-16 per minute (each breath a little different), weight on one leg then the other every 6-12 s (the hips go over the
// loaded foot, the free knee bends, sometimes the free foot re-plants with a real small step), resting hand habits from a repertoire
// that change every 5-12 s (never the same twice in a row, the second hand 0.1-0.2 s late), blinks every 3-6 s (some double).
// Between changes the body holds still apart from the breath: no constant sway.
import { HZ, rng, clamp, lerp, mj, PI, sin, floor, max, min, ceil } from './util.js';

export const HABITS = {
  // name: { L, R } wrist targets in the body frame; a function (A, side, m, ctx) -> Vector3 is supplied by the stage's habit library
  // the names here are the vocabulary; see HumanBody.habitTarget for the geometry
  adult: ['loose', 'clasp', 'restFront', 'belt', 'chest', 'sleeve', 'behind'],
};

/** o: { seed, end, t0, breath:[lo,hi] per min, habits:[...], habitEvery:[a,b], weightEvery:[a,b], blinkEvery:[a,b], replantP, standAt(t) } */
export function bakeIdle(o) {
  const R = rng(o.seed || 7); const t0 = o.t0 ?? -5; const end = o.end; const n = ceil((end - t0) * HZ) + 2;
  // breathing: phase integrated from a per-breath rate
  const ph = new Float32Array(n); { let p = R() * 2 * PI; let rate = lerp(o.breath?.[0] ?? 12, o.breath?.[1] ?? 16, R()) / 60; for (let i = 0; i < n; i++) { const before = p; p += 2 * PI * rate / HZ; if (floor(before / (2 * PI)) !== floor(p / (2 * PI))) rate = lerp(o.breath?.[0] ?? 12, o.breath?.[1] ?? 16, R()) / 60; ph[i] = p; } }
  // weight shifts
  const wKeys = []; { let t = t0 + R() * 3; let side = R() < 0.5 ? 0.75 : 0.25; while (t < end) { wKeys.push({ t, v: side, d: 1.0 + R() * 0.6 }); const r = R(); side = r < 0.18 ? 0.5 : side > 0.5 ? 0.22 + R() * 0.08 : 0.7 + R() * 0.08; t += lerp(o.weightEvery?.[0] ?? 6, o.weightEvery?.[1] ?? 12, R()); } }
  const weight = new Float32Array(n); { let v = 0.5; for (let i = 0; i < n; i++) { const t = t0 + i / HZ; let x = 0.5; for (const k of wKeys) { if (t < k.t) break; x = lerp(x, k.v, mj((t - k.t) / k.d)); } weight[i] = v = x; } void v; }
  // re-plants of the free foot (fwd, out, toe yaw) chosen at some weight changes; only while standing
  const plant = { Left: [], Right: [] };
  for (const k of wKeys) { if (R() > (o.replantP ?? 0.45) || (o.standAt && o.standAt(k.t + 0.6) < 0.99) || (o.standAt && o.standAt(k.t - 1.0) < 0.99)) continue; const free = k.v > 0.5 ? 'Right' : 'Left'; plant[free].push({ t: k.t + 0.5, v: [-0.02 + R() * 0.08, R() * 0.03, R() * 0.18] }); const other = free === 'Left' ? 'Right' : 'Left'; plant[other].push({ t: k.t + 0.5, v: [0, 0, 0] }); }
  // habits
  const list = o.habits?.length ? o.habits : HABITS.adult; const hab = []; { let t = t0; let last = null; while (t < end) { let name; do { name = list[floor(R() * list.length)]; } while (name === last && list.length > 1); hab.push({ t, name, d: 0.9 + R() * 0.5, late: 0.1 + R() * 0.1 }); last = name; t += lerp(o.habitEvery?.[0] ?? 5, o.habitEvery?.[1] ?? 12, R()); } }
  // blinks
  const blinks = []; { let t = t0 + R() * 2; while (t < end) { blinks.push(t); if (R() < 0.12) blinks.push(t + 0.32); t += lerp(o.blinkEvery?.[0] ?? 3, o.blinkEvery?.[1] ?? 6, R()); } }
  const idx = (t) => { const x = clamp((t - t0) * HZ, 0, n - 1); const i = floor(x); return [i, min(n - 1, i + 1), x - i]; };
  return {
    wKeys, plant, hab, blinks,
    /** -1..1 breath (inhale positive) */
    breath(t) { const [i, j, k] = idx(t); return sin(ph[i] + (ph[j] - ph[i]) * k); },
    /** 0..1 share of weight on the left foot */
    weight(t) { const [i, j, k] = idx(t); return weight[i] + (weight[j] - weight[i]) * k; },
    /** offsets [fwd, out, yaw] of a foot's resting place (a step happens when it changes) */
    replant(t, side) { let v = [0, 0, 0]; for (const p of plant[side]) { if (p.t > t) break; v = p.v; } return v; },
    /** the habit pair and blend for a hand: side 'Left'|'Right' (the second hand is late) */
    habit(t, side, second) { let i = 0; while (i + 1 < hab.length && hab[i + 1].t <= t) i++; const h = hab[i], p = hab[max(0, i - 1)]; const late = second ? h.late : 0; const w = i === 0 ? 1 : mj((t - h.t - late) / h.d); return { from: p.name, to: h.name, w }; },
    /** eyelid closure 0..1 from the blink schedule plus extra blink times */
    blink(t, extra = []) { let v = 0; for (const b of blinks.concat(extra)) { const d = t - b; if (d < -0.06 || d > 0.2) continue; v = max(v, d < 0 ? 1 + d / 0.06 : d < 0.05 ? 1 : 1 - (d - 0.05) / 0.15); } return clamp(v); },
  };
}
