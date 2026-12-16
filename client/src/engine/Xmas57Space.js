// Episode 57 v4 (v4/FEEDBACK.md): room for everyone, solved at the root instead of per timestamp.
// v5 (v5/PLAN.md item 10): the journeys are solved up to the first dance bar (BAR1) and the finale field starts there: the walk to the
// dance places is a real walk, no longer a re-mark hidden by the cut at DANCE_CUT. Pairs may declare a planned closeness (allow).
//  1. safe marks and paths: every mark and walked point keeps the walker's measured radius clear of the set's obstacles
//  2. a spacing solver: people and animals keep their measured personal space. A hold moves as a whole (planted feet never slide),
//     a walk bends round whoever it would pass through; the finale gets a smooth offset field (its steps are planted from it)
//  3. pose-level room: heads and chests lean away from other heads, bodies, furniture and props instead of passing through
//  4. hands: targets kept out of their own head, other people's heads and bodies, the neighbour's side and table tops; forearms
//     out of their own clothes
// Everything is a pure function of song time: the solvers run once at load, the pose passes are continuous in the pose.
import * as THREE from 'three';
import { inside } from './Joy6Hands.js';

const { max, min, abs, hypot, sqrt, sin, cos, PI, floor, exp } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };

// ------------------------------------------------------------------ the set: obstacles on the floor (x, z), with a top height
/** the set's own list (circles and boxes) plus the parts it leaves out, each with the height it reaches */
export function obstaclesOf(S) {
  const TOP = { table: 0.46, counter: 0.875, oven: 1.25, backWall: 1.17, shelf: 1.0, hedge: 1.15, fenceN: 0.75, fenceS: 0.75, gateLeaf: 0.75, gatePost: 1.29, gatePostS: 0.95, villageTree: 4.6, cane: 0.55, mailbox: 1.0, sack: 0.3, benchStoolA: 0.29, benchStoolB: 0.29 };
  const list = (S.OBSTACLES || []).map((o) => ({ ...o, top: TOP[o.name] ?? (/^bench/.test(o.name) ? 0.8 : /^stool/.test(o.name) ? 0.33 : 2.6) }));
  // the drawn shapes are bigger than the set's floor list: hedge leaves stand 5 cm proud of its box, a cane's hook reaches 14 cm
  // east of its stick, the tree's baubles and garland reach 1.5 m out at the bottom tier (measured on the meshes, v4)
  for (const o of list) {
    if (o.name === 'hedge') { o.x0 -= 0.06; o.x1 += 0.06; o.z0 -= 0.06; o.z1 += 0.06; }
    if (o.name === 'cane') { o.x += 0.07; o.r = 0.11; }
    if (o.name === 'villageTree') o.r = 1.52;
  }
  // Bea's wreath and lamp stand out from the gate post at head height; the two doorsteps are a step up
  list.push({ name: 'wreathPost', x: -4.74, z: -0.3, r: 0.15, top: 1.2 }, { name: 'lamp2', x: -4.84, z: -0.35, r: 0.13, top: 1.5 });
  list.push({ name: 'step1', x0: -6.9, z0: -5.1, x1: -5.9, z1: -4.65, top: 0.12, step: true }, { name: 'step2', x0: -5.6, z0: -0.35, x1: -5.15, z1: 1.15, top: 0.12, step: true });
  return list;
}

/** push the floor point (x, z) out of every obstacle by radius r; `skip` names obstacles this walker may stand at */
export function clearPoint(obs, x, z, r, skip = () => false, rLow = r, below = 0, ref = null) {
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const o0 of obs) {
      if (skip(o0) || o0.step) continue; // a doorstep is stood on (its height is in the ground), not walked round
      const o = o0; const r0 = r; r = o.top < below ? rLow : r0; // under a big head only the body needs room (a table edge)
      try {
      if (o.r !== undefined) {
        const dx = x - o.x, dz = z - o.z; const d = hypot(dx, dz); const need = o.r + r;
        if (d < need) { const k = d > 1e-4 ? need / d : 1; x = o.x + (d > 1e-4 ? dx * k : need); z = o.z + (d > 1e-4 ? dz * k : 0); moved = true; }
      } else {
        const ex = [x - (o.x0 - r), o.x1 + r - x, z - (o.z0 - r), o.z1 + r - z];
        if (min(...ex) > 0) { // inside the grown box: leave by the nearest side
          // leave on the side of the planned point (ref), so a sideways nudge never flips a walk to the far side of a hedge
          let i = ex.indexOf(min(...ex));
          if (ref) { const er = [ref[0] - (o.x0 - r), o.x1 + r - ref[0], ref[1] - (o.z0 - r), o.z1 + r - ref[1]]; const outs = [0, 1, 2, 3].filter((k) => er[k] <= 0); if (outs.length) i = outs.reduce((a, b) => (ex[a] <= ex[b] ? a : b)); }
          if (i === 0) x = o.x0 - r; else if (i === 1) x = o.x1 + r; else if (i === 2) z = o.z0 - r; else z = o.z1 + r; moved = true;
        }
      }
      } finally { r = r0; }
    }
    if (!moved) break;
  }
  return [x, z];
}

// ------------------------------------------------------------------ measured sizes
/** floor radius of a person: the widest band of the body (no arms) or the head, plus room for swinging sleeves */
export const floorRadius = (A) => max(max(...A.body.band.map((b) => max(b.x, b.f, b.b))), A.headHalf * 1.02) + 0.02;
const PET = { pup: { r: 0.22, mass: 0.5 }, clover: { r: 0.48, mass: 6 } };

// ------------------------------------------------------------------ 2. the spacing solver for the journeys (song time 0 .. stopAt)
/**
 * plans: name -> {start:[x,y,z], list:[{a,b,pts:[[x,y,z]..], jump?}], faces}. Moves whole holds and bends walks so that no two
 * walkers come closer than their radii (plus a gap) at any 0.1 s, and keeps every point clear of the obstacles. Mutates plans.
 * who: name -> {r, mass, present(t), at(t) override (Santa's seat), skip(o)}; build(plan) -> Journey.
 */
export function solveJourneys(plans, who, build, obs, ground, stopAt, report = []) {
  const names = Object.keys(plans).filter((n) => who[n]);
  const base = Object.fromEntries(names.map((n) => [n, build(plans[n])]));
  // nodes: 0 = start, then per walk an optional jump node and its end node
  const struct = {};
  for (const n of names) {
    const J = base[n]; const nodes = [[0, 0]]; const walks = [];
    let cur = 0;
    J.walks.forEach((w, i) => {
      let from = cur; if (w.jump) { nodes.push([0, 0]); from = nodes.length - 1; }
      nodes.push([0, 0]); const to = nodes.length - 1; walks.push({ from, to, bumps: [] }); cur = to;
    });
    struct[n] = { nodes, walks };
  }
  const where = (n, t) => { // which node or walk governs n at t, and the base point
    const J = base[n]; const st = J.at(t); const S = struct[n];
    if (st.walk) { const i = J.walks.indexOf(st.walk.w); return { p: st.p, walk: i, s: st.walk.s, len: st.walk.w.len }; }
    let node = 0; J.walks.forEach((w, i) => { if (t >= w.b) node = S.walks[i].to; });
    return { p: st.p, node };
  };
  const win = (d, W) => (abs(d) >= W ? 0 : cos(PI * d / (2 * W)) ** 2);
  const offset = (n, g) => {
    const S = struct[n];
    if (g.node !== undefined) return S.nodes[g.node];
    const w = S.walks[g.walk]; const k = g.len > 1e-6 ? g.s / g.len : 1; const a = S.nodes[w.from], b = S.nodes[w.to];
    let x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k;
    const fade = smooth(g.s / 0.35) * smooth((g.len - g.s) / 0.35);
    for (const q of w.bumps) { const f = win(g.s - q.s, 0.75) * fade; x += q.v[0] * f; z += q.v[1] * f; }
    return [x, z];
  };
  const posAt = (n, t) => {
    if (who[n].at) { const p = who[n].at(t); if (p) return { p: V(p[0], 0, p[1]), fixed: true }; }
    const g = where(n, t); const o = offset(n, g);
    const [x, z] = clearPoint(obs, g.p.x + o[0], g.p.z + o[1], who[n].r, who[n].skip, who[n].rLow, who[n].below, [g.p.x, g.p.z]);
    return { p: V(x, 0, z), g };
  };
  const STEP = 0.1; const times = []; for (let t = 0; t < stopAt; t += STEP) times.push(t);
  for (let it = 0; it < 14; it++) {
    const pushNode = {}, pushWalk = {};
    let worst = 0;
    for (const t of times) {
      const live = names.filter((n) => who[n].present(t)).map((n) => ({ n, ...posAt(n, t) }));
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
        const A = live[i], B = live[j];
        // v5: allow(other, t) lets a pair come closer for a planned contact (Biscuit eating at the footstool by Santa's boots)
        const need = who[A.n].r + who[B.n].r + (who[A.n].gap ?? 0.05) * 0.5 + (who[B.n].gap ?? 0.05) * 0.5 - (who[A.n].allow?.(B.n, t) ?? 0) - (who[B.n].allow?.(A.n, t) ?? 0);
        const dx = A.p.x - B.p.x, dz = A.p.z - B.p.z; let d = hypot(dx, dz); if (d >= need) continue;
        worst = max(worst, need - d);
        const ux = d > 1e-4 ? dx / d : 1, uz = d > 1e-4 ? dz / d : 0; const pen = need - d + 0.004;
        const mA = A.fixed ? 1e6 : who[A.n].mass, mB = B.fixed ? 1e6 : who[B.n].mass;
        for (const [X, s, k] of [[A, 1, mB / (mA + mB)], [B, -1, mA / (mA + mB)]]) {
          if (X.fixed || k < 1e-3) continue; const v = [ux * pen * k * s, uz * pen * k * s]; const other = X === A ? B.n : A.n; const g = X.g;
          if (g.node !== undefined || g.s < 0.35 || g.len - g.s < 0.35) {
            const node = g.node !== undefined ? g.node : g.s < 0.35 ? struct[X.n].walks[g.walk].from : struct[X.n].walks[g.walk].to;
            const key = `${X.n}|${node}|${other}`; const cur = pushNode[key]; if (!cur || hypot(...v) > hypot(...cur.v)) pushNode[key] = { n: X.n, node, v };
          } else {
            const key = `${X.n}|${g.walk}|${other}|${floor(g.s / 0.3)}`; const cur = pushWalk[key]; if (!cur || hypot(...v) > hypot(...cur.v)) pushWalk[key] = { n: X.n, walk: g.walk, s: g.s, v };
          }
        }
      }
    }
    if (worst < 0.004) { report.push(`journeys: clear after ${it} passes`); break; }
    const relax = 0.85;
    for (const q of Object.values(pushNode)) { const o = struct[q.n].nodes[q.node]; o[0] += q.v[0] * relax; o[1] += q.v[1] * relax; }
    for (const q of Object.values(pushWalk)) {
      const bumps = struct[q.n].walks[q.walk].bumps; const near = bumps.find((b) => abs(b.s - q.s) < 0.2);
      // a bump only bends the path sideways, so the walker keeps going the same way (no step back)
      const J = base[q.n]; const w = J.walks[q.walk]; const th = Math.atan2(...(() => { const a = w.pts[0], b = w.pts[w.pts.length - 1]; return [b.x - a.x, b.z - a.z]; })());
      const side = [cos(th), -sin(th)]; const lat = q.v[0] * side[0] + q.v[1] * side[1]; const v = [side[0] * lat * relax * 1.3, side[1] * lat * relax * 1.3];
      if (near) { near.v[0] += v[0]; near.v[1] += v[1]; } else bumps.push({ s: q.s, v });
    }
    if (it === 13) report.push(`journeys: ${worst.toFixed(3)} m left after 14 passes`);
  }
  // write the solved points back: holds as a whole, walks bent, every point clear of the set, then smoothed and cleared again
  for (const n of names) {
    const P = plans[n]; const S = struct[n]; const J = base[n]; const r = who[n].r;
    const put = (p, o) => { const [x, z] = clearPoint(obs, p[0] + o[0], p[2] + o[1], r, who[n].skip, who[n].rLow, who[n].below, [p[0], p[2]]); return [x, ground(x, z), z]; };
    P.start = put(P.start, S.nodes[0]);
    let prevEnd = P.start;
    P.list.forEach((w, i) => {
      const W = S.walks[i]; const jw = J.walks[i];
      if (w.jump) w.jump = put(w.jump, S.nodes[W.from]);
      const first = w.jump || prevEnd;
      const len = jw.len; let pts = w.pts.map((p, k) => {
        const s = jw.cum[k + 1]; const o = offset(n, { walk: i, s, len }); return put(p, o);
      });
      // keep the last point exactly on its hold
      pts[pts.length - 1] = put(w.pts[w.pts.length - 1], S.nodes[W.to]);
      for (let pass = 0; pass < 2; pass++) pts = pts.map((p, k) => (k === pts.length - 1 ? p : (() => { const a = k === 0 ? first : pts[k - 1]; const b = pts[k + 1]; const x = (a[0] + 2 * p[0] + b[0]) / 4, z = (a[2] + 2 * p[2] + b[2]) / 4; const c = clearPoint(obs, x, z, r, who[n].skip, who[n].rLow, who[n].below, [p[0], p[2]]); return [c[0], ground(c[0], c[1]), c[1]]; })()));
      // sanity: a straight stretch between two cleared points must not cut through a box (a waypoint on the wrong side)
      let a = first; for (const b of pts) { for (let k = 1; k < 8; k++) { const x = a[0] + (b[0] - a[0]) * k / 8, z = a[2] + (b[2] - a[2]) * k / 8; const c = clearPoint(obs.filter((o) => o.x0 !== undefined), x, z, r * 0.6, who[n].skip); if (hypot(c[0] - x, c[1] - z) > 0.05) { report.push(`WARN ${n} walk ${w.a} cuts a box near (${x.toFixed(2)}, ${z.toFixed(2)})`); break; } } a = b; }
      w.pts = pts; prevEnd = pts[pts.length - 1];
    });
  }
  return report;
}

// ------------------------------------------------------------------ 2b. the finale's offset field (t >= from), 30 Hz, smooth
/** pos(n, t) -> {x, z} before the field; r(n), mass(n); fixed: [{x, z, r, from, to}]; pairGap(a, b, t) -> extra metres (negative allows contact) */
export function solveField(names, pos, rad, mass, from, to, pets, pairGap, report = []) {
  const HZ = 30; const N = Math.ceil((to - from) * HZ) + 1;
  const off = Object.fromEntries(names.map((n) => [n, new Float32Array(N * 2)]));
  const base = Object.fromEntries(names.map((n) => [n, Array.from({ length: N }, (_, i) => pos(n, from + i / HZ))]));
  const blur = (a) => { // gaussian, sigma 0.2 s, edges held
    const s = 6, k = []; let sum = 0; for (let i = -3 * s; i <= 3 * s; i++) { const w = exp(-(i * i) / (2 * s * s)); k.push(w); sum += w; }
    const out = new Float32Array(a.length);
    for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) { let v = 0; for (let j = -3 * s; j <= 3 * s; j++) v += a[clamp(i + j, 0, N - 1) * 2 + c] * k[j + 3 * s]; out[i * 2 + c] = v / sum; }
    return out;
  };
  let worst = 0;
  for (let it = 0; it < 40; it++) {
    worst = 0; const add = Object.fromEntries(names.map((n) => [n, new Float32Array(N * 2)]));
    for (let i = 0; i < N; i++) {
      const t = from + i / HZ;
      const P = names.map((n) => ({ n, x: base[n][i].x + off[n][i * 2], z: base[n][i].z + off[n][i * 2 + 1] }));
      for (let a = 0; a < P.length; a++) {
        for (let b = a + 1; b < P.length; b++) {
          const A = P[a], B = P[b]; const need = rad(A.n) + rad(B.n) + 0.05 + pairGap(A.n, B.n, t);
          const dx = A.x - B.x, dz = A.z - B.z; const d = hypot(dx, dz); if (d >= need) continue; worst = max(worst, need - d);
          const ux = d > 1e-4 ? dx / d : 1, uz = d > 1e-4 ? dz / d : 0; const pen = need - d + 0.003; const ma = mass(A.n), mb = mass(B.n);
          add[A.n][i * 2] += ux * pen * mb / (ma + mb); add[A.n][i * 2 + 1] += uz * pen * mb / (ma + mb);
          add[B.n][i * 2] -= ux * pen * ma / (ma + mb); add[B.n][i * 2 + 1] -= uz * pen * ma / (ma + mb);
        }
        for (const q of pets) { if (t < q.from || t > q.to) continue; const A = P[a]; const need = rad(A.n) + q.r + 0.04; const dx = A.x - q.x, dz = A.z - q.z; const d = hypot(dx, dz); if (d >= need) continue; worst = max(worst, need - d); add[A.n][i * 2] += dx / max(d, 1e-4) * (need - d + 0.003); add[A.n][i * 2 + 1] += dz / max(d, 1e-4) * (need - d + 0.003); }
      }
    }
    if (worst < 0.003) break;
    // a correction spreads over its neighbourhood in time (blurred, then re-applied until it holds), so the field stays smooth
    for (const n of names) { const b = blur(add[n]); for (let i = 0; i < N * 2; i++) off[n][i] += max(abs(b[i]), abs(add[n][i]) * 0.5) * Math.sign(add[n][i] || b[i]) * 1.6; off[n] = blur(off[n]); }
  }
  report.push(`finale field: ${worst.toFixed(3)} m left`);
  return (n, t) => { if (!off[n] || t < from) return [0, 0]; const x = clamp((t - from) * HZ, 0, N - 1); const i = floor(x), k = x - i, j = min(N - 1, i + 1); const o = off[n]; return [o[i * 2] + (o[j * 2] - o[i * 2]) * k, o[i * 2 + 1] + (o[j * 2 + 1] - o[i * 2 + 1]) * k]; };
}

// ------------------------------------------------------------------ 3. pose-level room: heads and chests lean away
/** world turn of the spine that carries point `at` along v (small angles), shared by Spine and Spine1 */
export function nudge(A, at, v, most = 0.32) {
  const pivot = A.pos('Spine'); const r = at.clone().sub(pivot); const rl = r.length(); if (rl < 0.05) return;
  const axis = r.clone().cross(v); const al = axis.length(); if (al < 1e-7) return;
  const ang = min(most, v.length() / rl);
  const q = new THREE.Quaternion().setFromAxisAngle(axis.multiplyScalar(1 / al), ang * 0.6);
  A.worldTurn(A.b.Spine, q); A.worldTurn(A.b.Spine1, new THREE.Quaternion().setFromAxisAngle(axis, ang * 0.4));
}
const HAIR = { teo: 1.1, pip: 1.08, ama: 1.06, nico: 1.05, granny: 1.04, ono: 1.04, bea: 1.05, santa: 1.06 };
export const headR = (n, A) => A.headHalf * (HAIR[n] || 1.04);
/** torso as a capsule from just above the hips to the chest */
const torso = (A) => ({ a: A.pos('Hips').add(V(0, 0.04 * A.height, 0)), b: A.pos('Spine2'), r: A.belly * 0.95 });
const onSegment = (p, a, b) => { const ab = b.clone().sub(a); const k = clamp(p.clone().sub(a).dot(ab) / max(1e-9, ab.lengthSq())); return a.clone().addScaledVector(ab, k); };
/** how far a sphere (c, r) is inside a box {x0,x1,y0,y1,z0,z1} and the way out (the face with the least travel; up is cheap) */
function outOfBox(c, r, B) {
  const ex = [c.x + r - B.x0, B.x1 - (c.x - r), c.z + r - B.z0, B.z1 - (c.z - r), B.y1 - (c.y - r)];
  if (min(...ex) <= 0 || c.y + r < (B.y0 ?? 0)) return null;
  const dirs = [V(-1, 0, 0), V(1, 0, 0), V(0, 0, -1), V(0, 0, 1), V(0, 1, 0)];
  let i = 0; for (let k = 1; k < 5; k++) if (ex[k] * (k === 4 ? 0.7 : 1) < ex[i] * (i === 4 ? 0.7 : 1)) i = k;
  return dirs[i].multiplyScalar(ex[i]);
}
/** v4c: as outOfBox, with a side pad (a hand's measured half width) apart from the pad over the top (half its thickness) */
function outOfBox2(c, rs, ry, B) {
  const ex = [c.x + rs - B.x0, B.x1 - (c.x - rs), c.z + rs - B.z0, B.z1 - (c.z - rs), B.y1 - (c.y - ry)];
  if (min(...ex) <= 0 || c.y + ry < (B.y0 ?? 0)) return null;
  const dirs = [V(-1, 0, 0), V(1, 0, 0), V(0, 0, -1), V(0, 0, 1), V(0, 1, 0)];
  let i = 0; for (let k = 1; k < 5; k++) if (ex[k] * (k === 4 ? 0.7 : 1) < ex[i] * (i === 4 ? 0.7 : 1)) i = k;
  return dirs[i].multiplyScalar(ex[i]);
}
/** v4c: a hand inside a table or counter leaves either over the top (when it is near the top) or by the face toward its owner,
 *  blended by height so the choice never flips: v4b took the cheapest face per sample, and the time-averaged wrist of a small child
 *  by the table edge (some samples lifted, some pushed back) ended between the two, 2 cm inside the edge (gate: Teo, Ama, Pip) */
function handOutOfBox(c, rs, ry, B, owner, shY = 9, front = 0) {
  if (!outOfBox2(c, rs, ry, B)) return null;
  if (B.x1 - B.x0 < 0.3 || B.z1 - B.z0 < 0.3) return outOfBox2(c, rs, ry, B); // posts and pickets: round or over them, never into the owner
  const faces = [[owner.x - B.x0 < 0 ? B.x0 - owner.x : -1, V(-1, 0, 0), c.x + rs - B.x0], [owner.x - B.x1 > 0 ? owner.x - B.x1 : -1, V(1, 0, 0), B.x1 - (c.x - rs)],
    [owner.z - B.z0 < 0 ? B.z0 - owner.z : -1, V(0, 0, -1), c.z + rs - B.z0], [owner.z - B.z1 > 0 ? owner.z - B.z1 : -1, V(0, 0, 1), B.z1 - (c.z - rs)]];
  const f = faces.reduce((a, b) => (b[0] > a[0] ? b : a)); if (f[0] < 0) return outOfBox2(c, rs, ry, B); // owner inside the outline: old rule
  // v4e: with no room for a hand between the owner's front and the face (a child pressed to the table edge), the face side would put
  // the hand into the owner's own coat: the hand goes over the top instead (gate: Pip's and Ama's forearms 9 cm in their own jumpers
  // when the refrain's open hands met the table edge, 30-59 s)
  const room = front > 0 && B.y1 < shY ? smooth((2 * rs + 0.03 - (f[0] - front)) / 0.04) * smooth(f[2] / 0.06) : 0; // continuous: it takes over as the hand goes in
  // v5 gate: the 'shoulders level with the top' term only when they are (it was on for any box above the shoulders: Mr Ono's hands and
  // the parcel he held were lifted onto his 2.2 m wall's top, 89-91 s); shY -9 still means always over
  const level = shY < -1 ? 1 : smooth((shY - (B.y1 - 0.3)) / 0.06);
  const up = B.y1 + ry - c.y; const u = max(room, smooth((c.y - (B.y1 - 0.07)) / 0.07), smooth((B.y1 + 0.07 - shY) / 0.03) * level); // a small child's shoulders are level with the top: hands rest on it (shY -9: always over)
  return f[1].clone().multiplyScalar(max(0, f[2]) * (1 - u)).add(V(0, max(0, up) * u, 0));
}
/** depth of a forearm point inside a box (0 outside) */
const boxDepth = (p, r, B) => { const o = outOfBox2(p, r, r, B); return o ? o.length() : 0; };
/**
 * After every body is posed: lean heads (and chests) out of each other, out of other people's bodies, out of furniture and
 * out of props that are not riding on that person. people: [name]; actors; boxes: world boxes; props: [{name, c, r, rider}]
 */
export function roomForHeads(people, actors, boxes, props, contacts = () => false) {
  for (let pass = 0; pass < 3; pass++) {
    const H = people.map((n) => ({ n, A: actors[n], c: actors[n].headPoint(), r: headR(n, actors[n]), T: torso(actors[n]) }));
    for (let i = 0; i < H.length; i++) {
      const P = H[i]; const v = V();
      for (let j = 0; j < H.length; j++) {
        if (i === j) continue; const Q = H[j];
        if (hypot(P.c.x - Q.c.x, P.c.z - Q.c.z) > 1.3) continue;
        if (contacts(P.n, Q.n)) continue;
        // head against head: each leans half the way
        let d = P.c.distanceTo(Q.c); let need = P.r + Q.r + 0.015 - d;
        if (need > 0) { const u = P.c.clone().sub(Q.c); u.y *= 0.3; u.normalize(); v.addScaledVector(u, need * 0.5 + 0.002); }
        // head against the other's chest: this one leans all the way
        const q = onSegment(P.c, Q.T.a, Q.T.b); d = P.c.distanceTo(q); need = P.r + Q.T.r + 0.012 - d;
        if (need > 0) { const u = P.c.clone().sub(q); u.y *= 0.3; u.normalize(); v.addScaledVector(u, need + 0.002); }
      }
      for (const B of boxes) { const o = outOfBox(P.c, P.r + 0.01, B); if (o) v.add(o); }
      for (const p of props) {
        if (p.rider === P.n) continue; const d = P.c.distanceTo(p.c); const need = P.r + p.r + 0.01 - d;
        if (need > 0) { const u = P.c.clone().sub(p.c).normalize(); if (u.y < 0.2) u.y = 0.2; v.addScaledVector(u.normalize(), need + 0.002); }
      }
      if (v.lengthSq() > 1e-8) nudge(P.A, P.c, v);
      // the chest against furniture (bowing over a table edge)
      const T = torso(P.A); const w = V();
      for (const B of boxes) for (const k of [0.35, 0.7, 1]) { const c = T.a.clone().lerp(T.b, k); const o = outOfBox(c, T.r, B); if (o) { o.y = 0; w.add(o.multiplyScalar(0.5)); } }
      if (w.lengthSq() > 1e-8) nudge(P.A, T.b, w, 0.25);
    }
  }
}

// ------------------------------------------------------------------ 3b. the body outline follows the spine (v4c)
// Root cause of most "forearm in own coat" findings (gate, 14 Dec): the measured outline (Joy6Hands measureBody) is a rest-pose
// shape tested in the hips' frame, so when the back bows (taking a parcel, carrying a tray, bending over the table), leans or the
// chest turns, the real coat moves forward and down while the outline stays upright, and the forearm solved against it sank into
// the clothes. Here a point is taken back into the rest pose through the torso bone that carries it (blended at each joint, like
// the skin), tested against the same outline, and the way out is turned back with that bone.
const TORSO = ['Hips', 'Spine', 'Spine1', 'Spine2'];
/** at rest (before any pose): each torso bone's rest matrix in the holder frame */
export function rigTorso(A) {
  A.holder.updateMatrixWorld(true); const inv = A.holder.matrixWorld.clone().invert();
  A.torsoRest = TORSO.filter((n) => A.b[n]).map((n) => { const M = inv.clone().multiply(A.b[n].matrixWorld); return { n, M, y: V().setFromMatrixPosition(M).y }; });
  A.torsoKey = null;
}
function torsoMaps(A) {
  const T = A.torsoRest; const e = A.b.Spine2.matrixWorld.elements, h = A.b.Hips.matrixWorld.elements;
  const key = A.torsoKey; if (key && key[0] === e[12] && key[1] === e[13] && key[2] === e[14] && key[3] === e[0] && key[4] === e[5] && key[5] === h[12] && key[6] === h[14] && key[7] === h[0]) return A.torsoMap;
  A.torsoMap = T.map((t) => { const toW = A.b[t.n].matrixWorld.clone().multiply(t.M.clone().invert()); return { toR: toW.clone().invert(), toW, lin: new THREE.Matrix3().setFromMatrix4(toW) }; });
  A.torsoKey = [e[12], e[13], e[14], e[0], e[5], h[12], h[14], h[0]]; return A.torsoMap;
}
function torsoWeights(T, y) {
  const BL = 0.06; const w = []; for (let i = 0; i < T.length; i++) { const lo = i === 0 ? 1 : smooth((y - T[i].y) / BL + 0.5); const hi = i === T.length - 1 ? 0 : smooth((y - T[i + 1].y) / BL + 0.5); w.push(max(0, lo - hi)); } return w;
}
/** world point -> rest holder frame (x left, y up from the soles, z front) through the torso; back(v) turns a rest vector to world */
export function toRest(A, p) {
  const T = A.torsoRest; const Mp = torsoMaps(A);
  let q = p.clone().applyMatrix4(Mp[0].toR); let w = null;
  for (let it = 0; it < 2; it++) { w = torsoWeights(T, q.y); const s = V(); for (let i = 0; i < T.length; i++) if (w[i] > 0) s.addScaledVector(p.clone().applyMatrix4(Mp[i].toR), w[i]); q = s; }
  return { q, back: (v) => { const s = V(); for (let i = 0; i < T.length; i++) if (w[i] > 0) s.addScaledVector(v.clone().applyMatrix3(Mp[i].lin), w[i]); return s; } };
}
const BANDS_OF = (A, y) => { const b = A.body.band; return b[max(0, min(b.length - 1, floor(y / A.body.top * b.length)))]; };
/** same contract as Joy6Hands inside(): depth (m) of world point p in the own outline, `out` gets the world move onto it */
export function insideBody(A, p, pad, out) {
  out?.set(0, 0, 0); if (!A.torsoRest) return inside(A, p, pad, out);
  const { q, back } = toRest(A, p); const lx = q.x, lz = q.z, y = q.y;
  if (y < 0 || y > A.body.top) return 0;
  const b = BANDS_OF(A, y); if (!b.x) return 0;
  const rx = b.x + pad, rz = (lz >= 0 ? b.f : b.b) + pad; if (hypot(lx / rx, lz / rz) >= 1) return 0;
  const nz = lz > -0.25 * rz ? rz * sqrt(max(0, 1 - (lx / rx) ** 2)) : lz;
  const nx = lz > -0.25 * rz ? lx : (lx >= 0 ? 1 : -1) * rx * sqrt(max(0, 1 - (lz / rz) ** 2));
  const move = back(V(nx - lx, 0, nz - lz)); out?.copy(move); return move.length();
}

// ------------------------------------------------------------------ 4. hands
/**
 * a wrist target that keeps the whole hand (wrist to finger tips) out of its own head, the heads and bodies of the others near it,
 * the other side of a neighbour (dance only) and the inside of table tops. Smooth in the target: no step anywhere.
 */
/**
 * v4: push p out of A's measured head (an ellipsoid fitted to the head box in the Head bone's frame, each half on its own side)
 * with margin pad (m); returns the push (world) or null
 */
export function outOfHead(A, p, pad) {
  if (!A.headLo) return null; const H = A.b.Head; const q = H.worldToLocal(p.clone()).sub(A.headC);
  const s = new THREE.Vector3().setFromMatrixScale(H.matrixWorld).x || 1; const pl = pad / s; // pad in bone units
  const ax = (q.x >= 0 ? A.headHi.x : -A.headLo.x) + pl, ay = (q.y >= 0 ? A.headHi.y : -A.headLo.y) + pl, az = (q.z >= 0 ? A.headHi.z : -A.headLo.z) + pl;
  const k = Math.hypot(q.x / ax, q.y / ay, q.z / az); if (k >= 1 || k < 1e-6) return null;
  const out = H.localToWorld(q.clone().multiplyScalar(1 / k).add(A.headC)); return out.sub(p);
}

export function clearHand(A, side, m, target, others, boxes, opt = {}) {
  const h = A.height; const pad = (opt.pad ?? 0.022 * h); const len = 0.075 * h; const sh = A.pos(`${side}Arm`);
  const solids = [{ c: A.headPoint(), r: A.headHalf * (opt.ownHead ?? 1.0) + pad }];
  for (const o of others) { solids.push({ c: o.A.headPoint(), r: headR(o.n, o.A) + pad }); const T = torso(o.A); solids.push({ seg: [T.a, T.b], r: T.r + pad }); }
  for (const s of lap(A)) solids.push({ seg: s, r: A.lapR + pad }); // v4: a seated lap (thighs in the coat) is solid too
  for (const q of opt.props || []) solids.push({ c: q.c, r: q.r + (A.handR ?? 0.02) * 0.6 }); // v4e: objects on the table the hand is not handling (Granny's arm in the dough bowl, 33 s)
  for (let pass = 0; pass < 5; pass++) {
    const dir = target.clone().sub(sh).normalize(); const sum = V(); let wsum = 0;
    for (const f of [0, 0.5, 1]) {
      const p = target.clone().addScaledVector(dir, len * f);
      for (const s of solids) {
        const c = s.seg ? onSegment(p, s.seg[0], s.seg[1]) : s.c; const d = p.distanceTo(c); const need = s.r - d;
        if (need > 0) { const u = d > 1e-5 ? p.clone().sub(c).multiplyScalar(1 / d) : V(0, 1, 0); const w = need ** 3; sum.addScaledVector(u, need * w); wsum += w; }
      }
      // v4c: the hand's measured half width at the sides (v4b used 1.2 cm, so a hand hanging by the table edge sank 2 cm into it)
      // v4e: over the top by the hand's measured half thickness (v4c used 1.5 cm: resting hands 2 cm into the table cloth)
      for (const B of boxes) { const o = handOutOfBox(p, A.handR ?? 0.012, (A.handT ?? 0.015) + 0.006, B, A.holder.position, sh.y, A.belly); if (o) { const w = o.length() ** 3; sum.addScaledVector(o, w); wsum += w; } }
      for (const X of [A, ...others.map((o) => o.A)]) { const o = outOfHead(X, p, pad); if (o) { const w = o.length() ** 3; sum.addScaledVector(o, w); wsum += w; } }
    }
    // the forearm too: points back toward the shoulder (where the forearm runs) keep out of the own head (hair included);
    // the push moves the wrist sideways away from the head, which carries the forearm out with it
    const own = solids[0]; const hr = A.headHalf * 1.1 + pad;
    // v4b: the wrist and the forearm line keep the sleeve's thickness out of the own body outline (coat, apron, belly)
    // v4c: and the forearm line over a table or counter edge
    if (A.sleeveR) for (const f of [0.15, 0.3, 0.45]) { const p = target.clone().lerp(sh, f); for (const B of boxes) { const o = handOutOfBox(p, A.sleeveR, A.sleeveR, B, A.holder.position, -9); if (o) { const w = o.length() ** 3; sum.addScaledVector(o, w / (1 - f * 0.5)); wsum += w; } } }
    if (A.sleeveR) for (const f of [0, 0.25, 0.5]) { const p = target.clone().lerp(sh, f); const o = V(); const d = insideBody(A, p, A.sleeveR + 0.006, o); if (d > 0) { const w = o.length() ** 3 + 1e-9; sum.addScaledVector(o, w / (1 - f * 0.5)); wsum += w; } }
    for (const f of [0.2, 0.35, 0.5]) {
      const p = target.clone().lerp(sh, f); const o = outOfHead(A, p, pad);
      if (o) { const need = o.length(); o.y *= 0.3; o.setLength(need / (1 - f * 0.6)); const w = need ** 3; sum.addScaledVector(o, w); wsum += w; }
      else { const d = p.distanceTo(own.c); const need = hr - d; if (need > 0 && !A.headLo) { const u = p.clone().sub(own.c); u.y *= 0.3; u.normalize(); const w = need ** 3; sum.addScaledVector(u, (need / (1 - f * 0.6)) * w); wsum += w; } }
    }
    if (wsum < 1e-15) break;
    target.add(sum.multiplyScalar(1 / wsum));
  }
  // a dancer's hand stays on its own side of the half-way line to each neighbour (arms out never reach into the next person)
  if (opt.halves) for (const o of opt.halves) {
    const me = A.holder.position, them = o.A.holder.position; const u = V(me.x - them.x, 0, me.z - them.z); const L = u.length(); if (L < 1e-3) continue; u.multiplyScalar(1 / L);
    const reach = A.arm + o.A.arm + 0.4; if (L > reach) continue;
    const mid = me.clone().add(them).multiplyScalar(0.5); const s = target.clone().sub(mid).dot(u);
    // v4e: never closer to the own centre than the shoulder plus the sleeve: with someone close beside a walker the half-way line
    // runs through her own side, and the rule pushed her hand into her coat (Granny 81 s, Ono 88 s, 130 s, 163 s)
    const side = Math.abs(sh.clone().sub(me).dot(u)) + (A.sleeveR ?? 0.03) + 0.03; const want = min(0.06, L / 2 - side);
    if (s < want + 0.05) { const k = s < want - 0.05 ? want - s : (want + 0.05 - s) ** 2 / 0.2; target.addScaledVector(u, k); }
  }
  return target;
}

/** a forearm that would pass through its own clothes swings its elbow out (pole) and is solved again; the hand keeps its turn */
/** the thighs as segments when they lie forward (seated or crouched), else none: the standing coat is covered by the body bands */
function lap(A) {
  if (!A.lapR) return [];
  const out = []; for (const s of ['Left', 'Right']) { const a = A.pos(`${s}UpLeg`), b = A.pos(`${s}Leg`); if (Math.abs(b.y - a.y) < 0.6 * a.distanceTo(b)) out.push([a, b]); }
  return out;
}
/** push p out of a seated lap (world vector, or null) */
export function outOfLap(A, p, pad) { let best = null, bd = 0; for (const [a, b] of lap(A)) { const c = onSegment(p, a, b); const d = A.lapR + pad - p.distanceTo(c); if (d > bd) { bd = d; best = p.clone().sub(c).setLength(d); } } return best; }
const inLap = (A, p, pad) => { let d = 0; for (const [a, b] of lap(A)) d = max(d, A.lapR + pad - p.distanceTo(onSegment(p, a, b))); return d; };

export function elbowOut(A, side, m, wrist, pole, boxes = [], others = [], obbs = []) {
  const pad = (A.sleeveR ?? 0.018 * A.height) + 0.004; // v4b: the sleeve's measured radius, not a guess
  const hq = A.b[`${side}Hand`].getWorldQuaternion(new THREE.Quaternion());
  const s0 = A.pos(`${side}Arm`);
  const depth = () => { const e = A.pos(`${side}ForeArm`), w = A.pos(`${side}Hand`); let deep = 0, edge = 0;
    // v4c: the elbow itself and the lower upper arm count too (a hand at the beard folded Santa's elbow into his chest, 118.5 s)
    for (const f of [-0.15, 0, 0.15, 0.3, 0.55, 0.8]) { const q = f < 0 ? e.clone().lerp(s0, -f) : e.clone().lerp(w, f); const r = f <= 0 ? pad * 0.5 : pad; const hd = outOfHead(A, q, r); deep = max(deep, insideBody(A, q, r), inLap(A, q, r), hd ? hd.length() : 0); for (const o of others) { const h2 = outOfHead(o.A, q, r * 0.6); if (h2) deep = max(deep, h2.length()); } /* v4e: other people's heads too (Granny's forearm through Teo's head, 13 s) */ /* the upper arm lies against the side at rest: half the pad there */ for (const B of boxes) edge = max(edge, boxDepth(q, r, B)); for (const O of obbs) edge = max(edge, boxDepth(q.clone().applyMatrix4(O.inv), r, O.b)); }
    return deep + edge; }; // v4c: the own head and beard too
  const solve = (p) => { A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, wrist, p); const hand = A.b[`${side}Hand`]; hand.quaternion.copy(hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(hq)); hand.updateMatrixWorld(true); };
  const d0 = depth(); if (d0 < 0.003) return;
  // v4c: the elbow is searched all round the shoulder-wrist line instead of nudged one way (v4b left a seated Santa's forearm 9 cm in
  // his belly while he took the bells off his belt). A soft minimum keeps it continuous in time: cost = depth, plus a small price
  // for turning away from the natural elbow, and a high one for an elbow above the shoulder.
  const sh = A.pos(`${side}Arm`); const n = wrist.clone().sub(sh).normalize(); const p0 = pole.clone().addScaledVector(n, -pole.dot(n)); if (p0.lengthSq() < 1e-8) return; p0.normalize();
  const up = A.dir(0, 1, 0); const sum = V(); let wsum = 0;
  for (let i = -12; i <= 12; i++) {
    const th = i / 12 * PI; const p = p0.clone().applyAxisAngle(n, th); solve(p);
    const el = A.pos(`${side}ForeArm`); const high = max(0, el.clone().sub(sh).dot(up) - 0.02);
    const cost = depth() * 60 + abs(th) * 0.12 + high * 8; const w = exp(-cost / 0.06); sum.addScaledVector(p, w); wsum += w;
  }
  solve(wsum > 1e-30 && sum.lengthSq() > 1e-10 ? sum.normalize() : pole);
}

/** v4e: after a contact has placed the hand, the wrist, palm and finger tips are pushed out of other people's heads (a hand letting
 *  go of a partner rose through his head on its way to the next move: Santa's hand in Teo's head, 163.5 s) */
export function handOutOfHeads(A, side, others, palm, pole) {
  if (!others.length) return 0; const hand = A.b[`${side}Hand`]; const w = A.pos(`${side}Hand`); const p = palm(A, side); const tip = p.clone().lerp(w, -1);
  const push = V(); let most = 0;
  for (const o of others) for (const q of [w, p, tip]) { const d = outOfHead(o.A, q, 0.012); if (d && d.length() > most) { most = d.length(); push.copy(d); } }
  if (most < 0.003) return 0;
  const hq = hand.getWorldQuaternion(new THREE.Quaternion());
  A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, w.add(push), pole);
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(hq)); hand.updateMatrixWorld(true);
  return most;
}

/**
 * v4: a hand that ends up inside a work surface (the reach from a hanging arm swings up through the counter's edge to a bowl on
 * it) is lifted onto the surface: the wrist rises by the depth of the palm/fingertips below the top, the hand keeps its turn.
 * boxes: world {x0,x1,y0,y1,z0,z1}; palm(A, side) -> world palm centre.
 */
export function handOnTop(A, side, boxes, palm, pole) {
  const hand = A.b[`${side}Hand`]; const w = A.pos(`${side}Hand`); const p = palm(A, side); const tip = p.clone().lerp(w, -1); // fingertips ~ palm + (palm - wrist)
  let dy = 0;
  for (const B of boxes) for (const q of [w, p, tip]) {
    if (B.x1 - B.x0 < 0.3 || B.z1 - B.z0 < 0.3 || B.y1 > 1.2) continue; // v4c: work surfaces only (a hand by the gate post was lifted 33 cm onto its top, Bea 0-6 s)
    if (q.x < B.x0 - 0.02 || q.x > B.x1 + 0.02 || q.z < B.z0 - 0.02 || q.z > B.z1 + 0.02) continue;
    if (q.y < B.y1 + 0.012 && q.y > B.y1 - 0.45) dy = max(dy, B.y1 + 0.012 - q.y);
  }
  if (dy < 0.003) return 0;
  const hq = hand.getWorldQuaternion(new THREE.Quaternion());
  A.ik(`${side}Arm`, `${side}ForeArm`, `${side}Hand`, w.add(V(0, dy, 0)), pole);
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(hq)); hand.updateMatrixWorld(true);
  return dy;
}
