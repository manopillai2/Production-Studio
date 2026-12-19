// Human Motion System: eye-led gaze (ROOT-CAUSES.md 3.11, 3.7). Baked from gaze keys [[t, target], ...]:
// the eyes saccade first (45 ms), the head follows 80-150 ms later with a min-jerk turn whose peak speed stays <= 300 deg/s
// (calmer for small shifts), the chest 200-300 ms after the eyes and slower. A shift over 25 deg brings a blink. During a long hold
// the eyes make small fixational saccades (eyes only). pose(t) chains the parts' own blends between the LIVE target points.
import { Vector3, Quaternion } from 'three';
import { mj, rng, D2R, clamp, max, min, HZ, gauss } from './util.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
export const GAZE_TIMING = { eye: 0.045, headDelay: [0.08, 0.15], chestDelay: [0.2, 0.3], headPeak: 300, blinkOver: 25 };

/** keys: [[t, target]]; o: { approx(target, t) -> [x,y,z], head(t) -> [x,y,z], seed, calm (deg/s cap, default 200) } */
export function bakeGaze(keys, o) {
  const R = rng(o.seed || 1); const out = []; const blinks = []; const micro = [];
  const sorted = keys.map((k) => [...k]).sort((a, b) => a[0] - b[0]).filter((k, i, a) => i === 0 || JSON.stringify(k[1]) !== JSON.stringify(a[i - 1][1]));
  const dirAt = (target, t) => { const h = o.head(t); const p = o.approx(target, t); const d = V(p[0] - h[0], p[1] - h[1], p[2] - h[2]); return d.lengthSq() > 1e-8 ? d.normalize() : V(0, 0, 1); };
  for (let i = 0; i < sorted.length; i++) {
    const [t, target] = sorted[i];
    const amp = i ? dirAt(sorted[i - 1][1], t).angleTo(dirAt(target, t)) / D2R : 0;
    const cap = min(GAZE_TIMING.headPeak, o.calm ?? 200, 60 + 1.8 * amp); // deg/s peak of the head relative to the chest (the body may turn too)
    const hd = GAZE_TIMING.headDelay[0] + (GAZE_TIMING.headDelay[1] - GAZE_TIMING.headDelay[0]) * R();
    const cd = GAZE_TIMING.chestDelay[0] + (GAZE_TIMING.chestDelay[1] - GAZE_TIMING.chestDelay[0]) * R();
    const headDur = max(0.42, 1.875 * amp * 1.25 / cap); // 25% margin: the live target differs from the baked estimate
    out.push({ t, target, amp, eye: [t, t + GAZE_TIMING.eye], head: [t + hd, t + hd + headDur], chest: [t + cd, t + cd + headDur * 1.7] });
    if (amp > GAZE_TIMING.blinkOver) blinks.push(t + 0.01);
  }
  // fixational saccades during holds longer than 1.6 s: small eye-only offsets (rad), each a quick 40 ms move, held
  for (let i = 0; i < sorted.length; i++) {
    const a = out[i].head[1] + 0.3, b = (out[i + 1]?.t ?? (o.end ?? 300)) - 0.2; let t = a + 0.6 + R() * 1.2;
    while (t < b) { micro.push({ t, yaw: (R() - 0.5) * 0.09, pitch: (R() - 0.5) * 0.05 }); t += 1.2 + R() * 2.2; }
    micro.push({ t: b, yaw: 0, pitch: 0 });
  }
  const G = new GazeTrack(out, blinks, micro);
  if (o.heading) G.bakeHead(o);
  return G;
}

const _q = new Quaternion(), _i = new Quaternion();
export class GazeTrack {
  constructor(keys, blinks, micro) { this.keys = keys; this.blinks = blinks; this.micro = micro.sort((a, b) => a.t - b.t); }
  /** the world point a part looks at: part 'eye' | 'head' | 'chest'; point(target) -> Vector3 (live); from = the head point */
  look(part, t, from, point) {
    const K = this.keys; if (!K.length) return null;
    let cur = point(K[0].target).clone().sub(from); let last = K[0].target;
    for (let i = 1; i < K.length; i++) {
      const [s, e] = K[i][part]; if (t < K[i].t) break; if (t <= s) continue;
      const w = mj((t - s) / (e - s)); const b = point(K[i].target).clone().sub(from); last = K[i].target;
      if (w >= 1) { cur = b; continue; }
      const la = cur.length(), lb = b.length(); const an = cur.clone().normalize(), bn = b.clone().normalize();
      _q.setFromUnitVectors(an, bn); _i.identity(); _i.slerp(_q, w); cur = an.applyQuaternion(_i).multiplyScalar(la + (lb - la) * w);
    }
    void last; return cur.add(from);
  }
  /** head yaw/pitch relative to the body heading, baked from the approximate points: a target behind fades smoothly, the turn is
   * rate-limited (yaw <= 190 deg/s relative to the body, so with a body turn the world rate stays < 300, pitch <= 150 deg/s) and lightly smoothed. Pure: only baked tables are read at pose time. */
  bakeHead(o) {
    const t0 = o.t0 ?? -5, end = o.end ?? 300; const n = Math.ceil((end - t0) * HZ) + 2; const Y = new Float32Array(n), P = new Float32Array(n);
    let y = 0, p = 0; const my = 190 * D2R / HZ, mp = 150 * D2R / HZ;
    for (let i = 0; i < n; i++) {
      const t = t0 + i / HZ; const h = o.head(t); const from = V(h[0], h[1], h[2]); const L = this.look('head', t, from, (nm) => V(...o.approx(nm, t)));
      let wy = 0, wp = 0;
      if (L) { const d = L.sub(from); const hd = o.heading(t); const cx = Math.cos(hd), sx = Math.sin(hd); const lx = d.x * cx - d.z * sx, lz = d.x * sx + d.z * cx; const hz = Math.hypot(lx, lz);
        const raw = Math.atan2(lx, lz); const k = 1 - clamp((Math.abs(raw) - 1.75) / 0.8); const over = clamp((hz / Math.max(1e-3, d.length()) - 0.12) / 0.25);
        wy = clamp(raw, -1.3, 1.3) * k * over; wp = clamp(-Math.atan2(d.y, hz), -0.6, 0.7) * k; }
      if (i === 0) { y = wy; p = wp; } y += clamp(wy - y, -my, my); p += clamp(wp - p, -mp, mp); Y[i] = y; P[i] = p;
    }
    this.headTab = { t0, n, Y: gauss(Y, 0.04), P: gauss(P, 0.04) };
  }
  headAngles(t) { const T = this.headTab; if (!T) return null; const x = clamp((t - T.t0) * HZ, 0, T.n - 1); const i = Math.floor(x); const j = Math.min(T.n - 1, i + 1); const k = x - i; return { yaw: T.Y[i] + (T.Y[j] - T.Y[i]) * k, pitch: T.P[i] + (T.P[j] - T.P[i]) * k }; }
  /** the current key's target name (for faces and emotion) and how settled the head is on it */
  current(t) { let k = null; for (const x of this.keys) { if (x.t > t) break; k = x; } return k ? { target: k.target, settled: clamp((t - k.head[0]) / max(0.05, k.head[1] - k.head[0])) } : null; }
  /** fixational eye offset (yaw, pitch) in rad */
  microAt(t) { let prev = { yaw: 0, pitch: 0 }; let cur = prev; let at = -1; for (const m of this.micro) { if (m.t > t) break; prev = cur; cur = m; at = m.t; } if (at < 0) return { yaw: 0, pitch: 0 }; const w = mj((t - at) / 0.04); return { yaw: prev.yaw + (cur.yaw - prev.yaw) * w, pitch: prev.pitch + (cur.pitch - prev.pitch) * w }; }
}
