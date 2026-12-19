// Foot-contact detection and root extraction for retargeted clips.
//   import { detectFootContacts, extractRoot, ranges } from './contacts.mjs'
//   node tools/motion/scripts/contacts.mjs <cmu id> [fromSec toSec]   (prints a per-frame table for choosing clip ranges)
//
// Contacts come from the BVH ankle (heel) and ToeBase joint (ball) paths, scaled to the reference rig and floor-corrected
// by retarget_bvh.py. Per foot: heel on = height < ON_H and speed < ON_V; heel off = height > OFF_H or speed > OFF_V
// (hysteresis); same for the ball. Value 1 = heel and ball down (flat), 0.5 = only one of them (heel strike / toe roll),
// 0 = swing. Runs shorter than MIN_ON frames are dropped, gaps shorter than MIN_GAP frames are filled.
// Thresholds are in leg-length units (hip height at bind = 1), so they do not depend on the character.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { qRot } from './lib/quat.mjs';
import { MOTION } from './lib/rig.mjs';

export const TH = { ON_H: 0.030, OFF_H: 0.050, ON_V: 0.45, OFF_V: 0.80, MIN_ON: 3, MIN_GAP: 2 };
// stricter pair for "flat" (value 1): the heel and the ball are both down AND still
export const TH_FLAT = { ON_H: 0.022, OFF_H: 0.032, ON_V: 0.22, OFF_V: 0.36, MIN_ON: 3, MIN_GAP: 2 };

function speed(pts, fps) {
  return pts.map((p, i) => { const q = pts[i === 0 ? 1 : i - 1]; const s = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) * fps; return s; });
}
function hyst(h, v, th) {
  const out = new Array(h.length).fill(0); let on = false;
  for (let i = 0; i < h.length; i++) {
    if (!on && h[i] < th.ON_H && v[i] < th.ON_V) on = true;
    else if (on && (h[i] > th.OFF_H || v[i] > th.OFF_V)) on = false;
    out[i] = on ? 1 : 0;
  }
  return clean(out, th);
}
function clean(a, th) {
  const r = a.slice();
  // fill short gaps
  let i = 0; while (i < r.length) { if (r[i] === 0) { let j = i; while (j < r.length && r[j] === 0) j++; if (i > 0 && j < r.length && j - i < th.MIN_GAP) for (let k = i; k < j; k++) r[k] = 1; i = j; } else i++; }
  i = 0; while (i < r.length) { if (r[i] === 1) { let j = i; while (j < r.length && r[j] === 1) j++; if (j - i < th.MIN_ON) for (let k = i; k < j; k++) r[k] = 0; i = j; } else i++; }
  return r;
}
const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };

/** src = retarget json .src[Side] = {ankle, toe}; returns {lf:[], rf:[], heel:{L,R}, ball:{L,R}} */
export function detectFootContacts(src, legLen, fps = 30, ankleBindY, th = TH, thf = TH_FLAT) {
  const res = {};
  for (const [S, key] of [['Left', 'lf'], ['Right', 'rf']]) {
    const A = src[S].ankle, B = src[S].toe;
    const vA = speed(A, fps).map((x) => x / legLen), vB = speed(B, fps).map((x) => x / legLen);
    const hA = A.map((p) => (p[1] - ankleBindY) / legLen);
    // ball flat level: median ball height over frames where the ball is slow and low
    const lowB = B.map((p) => p[1]); const lim = [...lowB].sort((x, y) => x - y)[Math.floor(lowB.length * 0.4)];
    const flat = median(B.filter((p, i) => vB[i] < th.ON_V && p[1] <= lim).map((p) => p[1])) || Math.min(...lowB);
    const hB = B.map((p) => (p[1] - flat) / legLen);
    const heel = hyst(hA, vA, th), ball = hyst(hB, vB, th);
    const fh = hyst(hA, vA, thf), fb = hyst(hB, vB, thf);
    res[key] = heel.map((h, i) => (fh[i] && fb[i] && h && ball[i] ? 1 : h || ball[i] ? 0.5 : 0));
    res['heel_' + key] = heel; res['ball_' + key] = ball;
  }
  return res;
}

/** [[a,b],...] inclusive frame ranges where pred(value) */
export function ranges(arr, pred = (v) => v > 0) {
  const out = []; let s = -1;
  arr.forEach((v, i) => { if (pred(v) && s < 0) s = i; if (!pred(v) && s >= 0) { out.push([s, i - 1]); s = -1; } });
  if (s >= 0) out.push([s, arr.length - 1]);
  return out;
}

/** heel strikes: frames where the foot goes from swing (0) to touching (>0) */
export function strikes(c) { const o = []; for (let i = 1; i < c.length; i++) if (c[i] > 0 && c[i - 1] === 0) o.push(i); return o; }

function unwrapDeg(a) { const o = [a[0]]; for (let i = 1; i < a.length; i++) { let d = a[i] - a[i - 1]; while (d > 180) d -= 360; while (d < -180) d += 360; o.push(o[i - 1] + d); } return o; }
/** box filter with odd reflection at the ends (keeps linear trends: start/stop clips keep their speed ramps) */
export function boxOdd(x, w) {
  if (w < 2) return x.slice(); const h = Math.floor(w / 2), n = x.length;
  const at = (i) => (i < 0 ? 2 * x[0] - x[Math.min(n - 1, -i)] : i >= n ? 2 * x[n - 1] - x[Math.max(0, 2 * (n - 1) - i)] : x[i]);
  const o = new Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = -h; k <= h; k++) s += at(i + k); o[i] = s / (2 * h + 1); }
  return o;
}
export const heading = (q) => { const f = qRot(q, [0, 0, 1]); return Math.atan2(f[0], f[2]) * 180 / Math.PI; };

/**
 * Root extraction.
 *  hipsPos: [[x,y,z]] metres (reference rig), hipsQ: world hips rotation per frame, feet: {L:[[x,y,z]],R:[...]} ankles.
 *  mode 'travel': root = pelvis ground projection low-passed over one stride (box x2), yaw = pelvis heading low-passed.
 *  mode 'turn':   root position fixed at the mean ankle midpoint, yaw = low-passed pelvis heading.
 *  mode 'inplace': root fixed at the mean ankle midpoint, yaw fixed at the mean heading.
 * Returns {pos:[[x,z]] metres, yaw:[deg]} in the source world frame (not yet clip-local).
 */
export function extractRoot(hipsPos, hipsQ, feet, mode, win = 30) {
  const n = hipsPos.length; const yawRaw = unwrapDeg(hipsQ.map(heading));
  const mid = feet.L.map((p, i) => [(p[0] + feet.R[i][0]) / 2, (p[2] + feet.R[i][2]) / 2]);
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  let pos, yaw;
  if (mode === 'travel') {
    const xs = boxOdd(boxOdd(hipsPos.map((p) => p[0]), win), win), zs = boxOdd(boxOdd(hipsPos.map((p) => p[2]), win), win);
    pos = xs.map((x, i) => [x, zs[i]]); yaw = boxOdd(boxOdd(yawRaw, win), win);
  } else {
    const c = [mean(mid.map((m) => m[0])), mean(mid.map((m) => m[1]))]; pos = new Array(n).fill(0).map(() => c.slice());
    yaw = mode === 'turn' ? boxOdd(boxOdd(yawRaw, Math.max(9, Math.round(win / 2))), Math.max(9, Math.round(win / 2))) : new Array(n).fill(mean(yawRaw));
  }
  return { pos, yaw, yawRaw };
}

// ------------------------------------------------------------------ CLI: inspection table
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv[2]; const r = JSON.parse(fs.readFileSync(path.join(MOTION, 'build', 'retarget', id + '.json'), 'utf8'));
  const c = detectFootContacts(r.src, r.legLen, 30, 0.0675);
  const a = Number(process.argv[3] || 0) * 30, b = Math.min(r.frames, process.argv[4] ? Number(process.argv[4]) * 30 : r.frames);
  const step = Number(process.argv[5] || 3);
  const q = r.q;
  console.log('f    t     hipX   hipY   hipZ   yaw   L  R   heelL ballL heelR ballR');
  for (let f = a; f < b; f += step) {
    const h = r.hipsPos[f]; const hq = [q[f * 104], q[f * 104 + 1], q[f * 104 + 2], q[f * 104 + 3]];
    console.log(String(f).padStart(4), (f / 30).toFixed(2).padStart(6), h.map((v) => v.toFixed(3).padStart(6)).join(' '), heading(hq).toFixed(0).padStart(5),
      ' ', c.lf[f], c.rf[f], '  ', ((r.src.Left.ankle[f][1] - 0.0675) * 100).toFixed(1), ((r.src.Left.toe[f][1]) * 100).toFixed(1), ((r.src.Right.ankle[f][1] - 0.0675) * 100).toFixed(1), ((r.src.Right.toe[f][1]) * 100).toFixed(1));
  }
}
