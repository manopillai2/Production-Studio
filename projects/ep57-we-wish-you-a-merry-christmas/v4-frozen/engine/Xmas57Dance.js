// Episode 57 v2 finale: a big, joyful dance, bar by bar from 142.518 to the end. Pure function of song time.
// A wide staggered formation (children in front, grown-ups in the gaps behind), a contrasting move every bar or two:
// jumps, overhead sways, side slides, spins, bunny hops, bell shakes. The stage adds danceOffset() to each journey,
// plants the feet with its stepper, and asks danceArm() where each hand goes.
import * as THREE from 'three';

const { max, min, abs, sin, cos, PI, floor } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const hit = (t, at, len = 0.35) => { const u = (t - at) / len; return u > 0 && u < 1 ? sin(PI * u) : 0; };
export const BAR1 = 142.518, BARLEN = 2.0898, BEATLEN = 0.6966;
export const barStart = (b) => BAR1 + (b - 1) * BARLEN;
/** the hidden re-mark into the dance formation: the edit cuts here */
export const DANCE_CUT = 142.575;
const KIDS = ['pip', 'teo', 'ama', 'nico'];

// front row (children) and back row (grown-ups in the gaps), x and z in metres
export const HOME57 = { nico: [-3.3, 5.8], ama: [-2.1, 6.05], pip: [-0.9, 6.05], teo: [0.3, 5.8], ono: [-3.95, 4.6], granny: [-2.72, 4.4], bea: [-1.5, 4.35], santa: [0.02, 4.6] };
const FRONT = (n) => (KIDS.includes(n) ? 1 : -1);
// where Teo and Santa meet for their high five, and where Ono and Granny join hands (bars 9-10)
const MEET = { santa: [-0.44, 5.22, 14], teo: [0.42, 5.4, -10], ono: [-3.72, 4.57, 45], granny: [-2.9, 4.43, -45] }; // v4e: Ono and Granny 0.84 m apart for the joined-hands swing (0.7 put both elbows under the hands 8 cm apart: cuff through sleeve, 161-163.6 s)
const LAG = { nico: 0, ama: 0.04, pip: 0.08, teo: 0.12, ono: 0.02, granny: 0.06, bea: 0.1, santa: 0.14 };

// bars 1..20:  SH bell shake · WV two-arm wave · JV cheer jumps · SW overhead sway · SL side slide · SP spin · HO bunny hops
//              TW twist and punch · HF high five · HG hug · HH hands joined · WL walk away · FP final pose
const ROWS = {
  nico: 'SH JV SL JV SP HO SH JV SL SW SH SW WV SP SL JV HO SW SP FP',
  ama: 'SH JV SL JV SP HO SH JV SL SW SH SW WV SP SL JV HO SW SP FP',
  pip: 'SH JV SL JV SP HO SH JV SL SW SH SW WV SP SL JV HO SW SP FP',
  teo: 'SH JV SL JV SP HO SH JV HF HG SH SW WV SP SL JV HO SW SP FP',
  ono: 'WV SW SL JV SP SW TW JV HH HH WV SW WV SW SL JV HO SW SP FP',
  granny: 'WV SW SL JV SP SW TW JV HH HH WV SW WV SW SL JV HO SW SP FP',
  bea: 'WV SW SL JV SP SW TW JV JV SW WV SW WV SW SL JV HO SW SP FP',
  santa: 'WV SW SL JV SP SW TW JV HF HG WV SW WV WL WL WL WL WL WL WL',
};
const MOVES = Object.fromEntries(Object.entries(ROWS).map(([n, s]) => [n, s.split(' ')]));

export const barAt = (n, t, back = 0) => { const x = (t - BAR1 - LAG[n]) / BARLEN; const b = clamp(floor(x) + 1, 0, 20) - back; return { b, u: x - floor(x) + back, code: b >= 1 ? MOVES[n][b - 1] : null, tb: barStart(b) + LAG[n] }; };
/** 0 before the dance, 1 inside it */
export const danceK = (t) => ramp(t, BAR1 - 0.3, BAR1 + 0.2);
/** how far the current bar's move has taken over from the last one's */
const fade = (u) => ease((u * BARLEN) / 0.45);
const shortest = (d) => ((d + 540) % 360) - 180;

/** a move's place on the floor: metres from home and degrees of turn, u = bars into the move */
function floorOf(n, code, b, u) {
  const o = { dx: 0, dz: 0, dh: 0 }; const v = min(u, 1);
  if (code === 'SL') { o.dx = 0.34 * sin(2 * PI * v) * FRONT(n); o.dh = 18 * sin(2 * PI * v) * FRONT(n); }
  if (code === 'HO') { o.dx = 0.2 * sin(2 * PI * v); o.dz = 0.1 * sin(4 * PI * v); }
  if (code === 'SP') o.dh = 360 * ease(v / 0.92) * (FRONT(n) * (b % 2 ? 1 : -1));
  if (code === 'SW') o.dh = 14 * sin(2 * PI * u);
  if (code === 'JV') o.dz = 0.14 * sin(PI * v);
  return o;
}

/** metres from the journey position, and degrees added to the journey heading */
export function danceOffset(n, t, base) {
  const { code, u, b } = barAt(n, t); if (!code) return { dx: 0, dz: 0, dh: 0 };
  if (code === 'WL') { // ease off the last step before walking away
    const k = fade(u); const old = MOVES[n][b - 2]; if (k >= 1 || old === 'WL') return { dx: 0, dz: 0, dh: 0 };
    const o = floorOf(n, old, b - 1, u + 1); return { dx: o.dx * (1 - k), dz: o.dz * (1 - k), dh: o.dh * (1 - k) };
  }
  const cur = floorOf(n, code, b, u); const w = fade(u);
  if (w < 1 && b > 1) { const old = floorOf(n, MOVES[n][b - 2], b - 1, u + 1); cur.dx = lerp(old.dx, cur.dx, w); cur.dz = lerp(old.dz, cur.dz, w); cur.dh = old.dh + shortest(cur.dh - old.dh) * w; }
  const m = MEET[n];
  if (m) { // step together on bar 8, apart again on bar 11
    const k = ramp(t, barStart(8) + 0.3, barStart(9) - 0.05) * (1 - ramp(t, barStart(11) - 0.1, barStart(11) + 1.6));
    const near = n === 'santa' ? 0.34 * ramp(t, barStart(10) - 0.35, barStart(10) + 0.35) : 0;
    if (k > 0) { cur.dx = lerp(cur.dx, m[0] + near - base.x, k); cur.dz = lerp(cur.dz, m[1] - base.z, k); cur.dh = lerp(cur.dh, shortest(m[2] - base.h), k); }
  }
  return cur;
}

const HOPS = { pip: 0.19, teo: 0.18, ama: 0.2, nico: 0.19, granny: 0.09, ono: 0.09, bea: 0.12, santa: 0.07 };
const still = () => ({ drop: 0, hop: 0, sway: 0, twist: 0, pitch: 0, roll: 0 });
/** body accents of one move */
function bodyOf(n, code, u, t, A) {
  const o = still(); const H = HOPS[n]; const s = sin(2 * PI * u);
  const bounce = (k) => k * A.leg * abs(sin(PI * u * 3));
  // a jump: crouch, leave the floor, land, soften
  const jump = (at, h, len = 0.24) => { const p = (u - at + len / 2) / len; if (p > 0 && p < 1) o.hop += h * 4 * p * (1 - p); o.drop += 0.17 * A.leg * (hit(u, at - len / 2 - 0.13, 0.17) + 0.7 * hit(u, at + len / 2 - 0.02, 0.17)); };
  if (code === 'SH') { o.drop = bounce(0.14); o.sway = 0.05 * A.height * sin(PI * u * 3); o.roll = 0.1 * sin(PI * u * 3); o.pitch = -0.08; }
  if (code === 'WV') { o.drop = bounce(0.09); o.sway = 0.07 * A.height * sin(2 * PI * u * 1.5); o.roll = 0.12 * sin(2 * PI * u * 1.5); o.pitch = -0.1; }
  if (code === 'JV') { jump(0.33, H); jump(0.77, H); o.pitch = -0.12 * (hit(u, 0.2, 0.28) + hit(u, 0.64, 0.28)); }
  if (code === 'SW') { o.sway = 0.11 * A.height * s; o.roll = 0.22 * s; o.drop = 0.1 * A.leg * abs(cos(2 * PI * u)); o.pitch = -0.1; }
  if (code === 'SL') { o.drop = bounce(0.1); o.roll = -0.14 * s; o.sway = 0.04 * A.height * s; }
  if (code === 'SP') jump(0.86, H * 0.55, 0.2);
  if (code === 'HO') { const p = (u * 3) % 1; o.hop = H * 0.62 * sin(PI * clamp((p - 0.18) / 0.72)); o.drop = 0.14 * A.leg * hit(p, 0, 0.22); o.roll = 0.1 * s; }
  if (code === 'TW') { o.twist = 0.55 * sin(PI * u * 3); o.drop = 0.16 * A.leg * abs(sin(PI * u * 3)); o.roll = 0.07 * sin(PI * u * 3); }
  if (code === 'HG') o.sway = 0.015 * s;
  if (code === 'HH') { o.sway = 0.03 * A.height * s; o.roll = 0.07 * s; o.drop = bounce(0.07); }
  if (code === 'FP') { o.sway = 0.015 * sin(t * 3); o.pitch = -0.14; }
  return o;
}

export function danceBody(n, t, A) {
  const { code, u, b, tb } = barAt(n, t); if (!code || code === 'WL') return still();
  const cur = bodyOf(n, code, u, t, A); const w = fade(u);
  if (w < 1 && b > 1) { const old = bodyOf(n, MOVES[n][b - 2], u + 1, t, A); for (const k in cur) cur[k] = lerp(old[k], cur[k], w); }
  if (code === 'FP') { const p = (t - (tb + 0.25)) / 0.55; if (p > 0 && p < 1) cur.hop += HOPS[n] * 4 * p * (1 - p); cur.drop += 0.18 * A.leg * (hit(t, tb, 0.32) + hit(t, tb + 0.78, 0.35)); }
  return cur;
}

/**
 * one hand's wish. ctx: {A, t, m, side, back, shoulder(n) world, actor(n)}. Returns null (rest), {wrist} (a gesture) or
 * {palm, n, f, curl} (a palm on a point)
 */
export function danceArm(n, side, ctx) {
  const { A, t, m } = ctx; const { code, u, tb } = barAt(n, t, ctx.back || 0); if (!code) return null;
  const AL = A.arm; const sh = A.pos(`${side}Arm`);
  // in arm lengths from the shoulder: x out to the hand's own side, y up, z forward
  const at = (x, y, z) => sh.clone().add(A.dir(m, 0, 0).multiplyScalar(x * AL)).add(V(0, y * AL, 0)).add(A.dir(0, 0, 1).multiplyScalar(z * AL));
  const q = (x, y, z) => ({ wrist: at(x, y, z) });
  const mix = (a, c, k) => ({ wrist: a.lerp(c, clamp(k)) });
  const s = sin(2 * PI * u); const right = m < 0;
  const UP = () => at(0.72, 0.68, 0.14); const LOW = () => at(0.55, -0.55, 0.3);
  switch (code) {
    case 'SH': { // the bell hand high and ringing, the other swinging out wide
      const ring = sin(2 * PI * u * 5);
      if (right) return q(0.68 + 0.18 * ring, 0.7 + 0.05 * abs(ring), 0.22);
      return q(0.85, -0.05 + 0.45 * sin(2 * PI * u * 1.5), 0.3);
    }
    case 'WV': { const w = sin(2 * PI * u * 1.5) * m; return q(0.66 + 0.3 * w, 0.72 - 0.1 * abs(w), 0.16); }
    case 'JV': { const up = max(hit(u, 0.1, 0.46), hit(u, 0.54, 0.46)); return mix(LOW(), UP(), ease(up * 1.3)); }
    case 'SW': { const w = s * m; return q(0.6 + 0.38 * w, 0.66 - 0.18 * abs(s), 0.16); }
    case 'SL': return mix(at(0.12, -0.22, 0.6), at(0.8, 0.58, 0.14), ease((1 + s * m) / 2));
    case 'SP': return q(1.0, 0.1 + 0.12 * sin(4 * PI * u), 0.08);
    case 'HO': { const p = abs(sin(PI * u * 3)); return q(0.5 + 0.2 * p, -0.15 + 0.6 * p, 0.45); }
    case 'TW': return mix(at(0.3, -0.2, 0.5), at(0.45, 0.85, 0.12), ease(sin(PI * u * 3) * m));
    case 'HF': case 'HG': { // Teo and Santa side by side, facing the lens: a high five, then Santa's arm round him
      const teo = ctx.actor('teo'); const santa = ctx.actor('santa');
      // Teo's right hand and Santa's left are the ones between them
      if ((n === 'teo' ? -1 : 1) !== m) return q(0.75, 0.55 + 0.25 * sin(2 * PI * u * 1.5), 0.2); // the free hand cheers
      const out = teo.dir(-1, 0, 0);
      if (code === 'HF') { // out beside Teo's head, where both faces and both palms are clear
        const P = teo.pos('RightArm').addScaledVector(out, teo.arm * 0.82).addScaledVector(teo.dir(0, 0, 1), 0.05); P.y += teo.arm * 0.6;
        const apart = 0.14 * (1 - ease(hit(u, 0.28, 0.72) * 1.6)); // the palms meet in the middle of the bar
        const face = out.clone().multiplyScalar(n === 'teo' ? 1 : -1);
        return { palm: P.addScaledVector(face, -0.004 - apart), n: face, f: V(0, 1, 0), curl: 0.0 };
      }
      if (n === 'teo') return q(0.6, 0.25 + 0.2 * s, 0.35);
      const fwd = teo.dir(0, 0, 1);
      return { palm: teo.pos('Spine2').addScaledVector(out, -teo.belly * 0.9).addScaledVector(fwd, -teo.belly * 0.55), n: fwd, f: out.clone().negate(), curl: 0.25 };
    }
    case 'HH': { // Ono and Granny: inner hands joined high, swinging; outer hands out
      const other = n === 'ono' ? 'granny' : 'ono'; const inner = n === 'ono' ? m > 0 : m < 0;
      if (!inner) return q(0.8, 0.25 + 0.35 * s, 0.2);
      const P = ctx.shoulder(n).lerp(ctx.shoulder(other), 0.5); P.y = 1.14 + 0.08 * s;
      const along = ctx.shoulder(other).sub(ctx.shoulder(n)).setY(0).normalize();
      // v4e: the joined hands a little in front of the pair, so the arms reach instead of folding (shoulders 0.46 m apart put both
      // elbows on the same spot between them: forearm through forearm, 161-163 s)
      const fw = ctx.actor(n).dir(0, 0, 1).add(ctx.actor(other).dir(0, 0, 1)).setY(0); if (fw.lengthSq() > 1e-6) P.addScaledVector(fw.normalize(), 0.16);
      // v4e: palm to palm, each palm a hand's half-thickness short of the middle (v4c's 4 mm let the fingers into the other's hand).
      // Still open: the two wrists sit 4 cm apart and the cuffs are 9 cm thick (stacking the hands moved the clash, did not remove it)
      return { palm: P.addScaledVector(along, -0.016), n: along, f: V(0, 1, 0), curl: 0.25 };
    }
    case 'FP': { const w = sin(2 * PI * (t - tb) / BEATLEN) * m; return mix(at(0.5, -0.5, 0.3), at(0.72 + 0.16 * w, 0.7, 0.14), ramp(t, tb, tb + 0.45)); }
    default: return null;
  }
}
