// Episode 60: body keep-out shapes fitted to each actor's REAL skinned meshes (the clipping gate tests the meshes, not an outline).
// fitBody(A) is run once at create (rest pose): per bone a stack of elliptical slices along the bone's axis in the bone's own frame
// (torso: Hips..Spine2 incl. clavicles, head+neck, thighs, shins). keepOut(A, others) then swings an arm out of those shapes (own and
// others'): never a damp of the clip, only the smallest abduction that puts hand, forearm and (for others) upper arm outside by a margin.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { min, max, abs, sqrt, atan2, cos, sin, hypot } = Math;

/** bone name -> the shape (bone the slices hang from) its vertices are fitted to */
const SHAPE_OF = {
  Hips: 'Hips', Spine: 'Spine', Spine1: 'Spine1', Spine2: 'Spine2', LeftShoulder: 'Spine2', RightShoulder: 'Spine2',
  Neck: 'Head', Head: 'Head',
  LeftUpLeg: 'LeftUpLeg', RightUpLeg: 'RightUpLeg', LeftLeg: 'LeftLeg', RightLeg: 'RightLeg',
  LeftFoot: 'LeftFoot', RightFoot: 'RightFoot', LeftToeBase: 'LeftFoot', RightToeBase: 'RightFoot',
};
const AXIS_TO = { Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Head: null, LeftUpLeg: 'LeftLeg', RightUpLeg: 'RightLeg', LeftLeg: 'LeftFoot', RightLeg: 'RightFoot', LeftFoot: 'LeftToeBase', RightFoot: 'RightToeBase' };
const GROUP = { Hips: 'torso', Spine: 'torso', Spine1: 'torso', Spine2: 'torso', Head: 'head', LeftUpLeg: 'leg', RightUpLeg: 'leg', LeftLeg: 'leg', RightLeg: 'leg', LeftFoot: 'leg', RightFoot: 'leg' };
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[min(s.length - 1, max(0, Math.round(p * (s.length - 1))))]; };

export function fitBody(A, opts = {}) {
  const STEP = opts.step ?? 0.025; const P = opts.pct ?? 0.995;
  A.holder.updateMatrixWorld(true);
  const shapes = {}; const raw = {};
  const wb = (n) => A.b[n]; const invs = {};
  for (const n of Object.keys(AXIS_TO)) { if (!wb(n)) continue; invs[n] = wb(n).matrixWorld.clone().invert(); }
  const p = V();
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const g = o.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = o.skeleton.bones.map((b) => b.name);
    for (let i = 0; i < g.attributes.position.count; i++) {
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
      const bn = names[si.getComponent(i, k)]; const sh = SHAPE_OF[bn]; if (!sh) continue;
      o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld);
      (raw[sh] ||= []).push(p.clone().applyMatrix4(invs[sh]));
    }
  });
  for (const [bone, pts] of Object.entries(raw)) {
    if (pts.length < 20) continue;
    // axis in the bone frame: toward the child bone (or up for the head); e1 = the body's lateral, e2 = its forward, both made perpendicular
    const child = AXIS_TO[bone]; const worldAxis = child ? A.pos(child).sub(A.pos(bone)).normalize() : V(0, 1, 0);
    const q = wb(bone).getWorldQuaternion(new THREE.Quaternion()).invert();
    const ax = worldAxis.clone().applyQuaternion(q).normalize();
    const lat = V(1, 0, 0); lat.addScaledVector(worldAxis, -lat.dot(worldAxis)).normalize(); const fwd = new THREE.Vector3().crossVectors(lat, worldAxis).normalize();
    const e1 = lat.applyQuaternion(q).normalize(), e2 = fwd.applyQuaternion(q).normalize();
    const us = pts.map((v) => v.dot(ax)); const u0 = pct(us, 0.01), u1 = pct(us, 0.99);
    const slices = [];
    for (let u = u0; u < u1; u += STEP) {
      const sel = pts.filter((v) => { const x = v.dot(ax); return x >= u && x < u + STEP; }); if (sel.length < 6) continue;
      const a = sel.map((v) => v.dot(e1)), b = sel.map((v) => v.dot(e2)); const l1 = pct(a, 1 - P), h1 = pct(a, P), l2 = pct(b, 1 - P), h2 = pct(b, P);
      slices.push({ u: u + STEP / 2, c1: (l1 + h1) / 2, c2: (l2 + h2) / 2, r1: max(0.012, (h1 - l1) / 2), r2: max(0.012, (h2 - l2) / 2) });
    }
    if (slices.length) shapes[bone] = { bone, group: GROUP[bone], ax, e1, e2, slices };
  }
  return shapes;
}

const m4 = new THREE.Matrix4(); const lp = V();
/** per-frame cache: bone-inverse matrices of one actor's shapes */
export function shapeFrames(A) {
  const out = []; for (const sh of Object.values(A.shapes || {})) { const b = A.b[sh.bone]; out.push({ sh, inv: m4.copy(b.matrixWorld).invert().clone(), mat: b.matrixWorld.clone() }); }
  return out;
}
/** penetration of a sphere (centre p, radius R) into the shapes of one actor: { pen, n (world, outward), group } or null. skip(group) can exclude */
export function sphereIn(frames, p, R, skip) {
  let best = null;
  for (const { sh, inv, mat } of frames) {
    if (skip && skip(sh)) continue;
    lp.copy(p).applyMatrix4(inv); const u = lp.dot(sh.ax); const S = sh.slices; const f = S[0], l = S[S.length - 1];
    if (u < f.u - 0.02 - R * 0.5 || u > l.u + 0.02 + R * 0.5) continue;
    let i = 0; while (i + 1 < S.length && S[i + 1].u < u) i++; const a = S[i], b = S[min(S.length - 1, i + 1)]; const k = b.u === a.u ? 0 : max(0, Math.min(1, (u - a.u) / (b.u - a.u)));
    const c1 = a.c1 + (b.c1 - a.c1) * k, c2 = a.c2 + (b.c2 - a.c2) * k, r1 = a.r1 + (b.r1 - a.r1) * k, r2 = a.r2 + (b.r2 - a.r2) * k;
    const v1 = lp.dot(sh.e1) - c1, v2 = lp.dot(sh.e2) - c2; const d = hypot(v1, v2); const th = atan2(v2, v1); const rd = 1 / sqrt((cos(th) / r1) ** 2 + (sin(th) / r2) ** 2);
    let pen = rd + R - d;
    // beyond the slice stack's ends the shape fades out
    const over = max(0, f.u - u, u - l.u); pen -= over * 1.5;
    if (pen <= 0) continue;
    if (!best || pen > best.pen) { const nl = sh.e1.clone().multiplyScalar(d > 1e-5 ? v1 / d : 1).addScaledVector(sh.e2, d > 1e-5 ? v2 / d : 0); const nw = nl.transformDirection(mat); best = { pen, n: nw, group: sh.group, bone: sh.bone }; }
  }
  return best;
}

const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion();
/** rotate bone about a world axis through the world point `at` by `ang` (the bone's children follow) */
export function swing(bone, axis, ang) {
  bone.getWorldQuaternion(qa); qb.setFromAxisAngle(axis, ang); qb.multiply(qa); bone.parent.getWorldQuaternion(qc).invert(); bone.quaternion.copy(qc.multiply(qb)); bone.updateMatrixWorld(true);
}

/**
 * Swing arm `side` of actor A (named n) out of the keep-out shapes of all actors: samples on hand, wrist, forearm middle and near-elbow (and
 * the upper arm against other bodies). The arm is abducted about the shoulder just enough to clear, at most `cap` rad in total.
 * allowOwn(group, bone) -> false skips an own shape (hand on the own knee, boop).
 */
const r0 = (S, p) => S.find((q) => q[0] === p)[1];
export function keepOut(A, n, side, actors, framesOf, opt = {}) {
  const cap = opt.cap ?? 1.1; const margin = opt.margin ?? 0.012; const arm = A.b[`${side}Arm`]; const fore = A.b[`${side}ForeArm`];
  const R = { hand: A.handR + 0.006, wrist: A.sleeveR * 0.85, fore: A.sleeveR * 0.95, elbow: A.sleeveR, up: A.sleeveR * 1.05 };
  let total = 0, worst = 0;
  for (let it = 0; it < 10; it++) {
    const sh = A.pos(`${side}Arm`), el = A.pos(`${side}ForeArm`), wr = A.pos(`${side}Hand`); const mid = el.clone().lerp(wr, 0.5); const hnd = wr.clone().addScaledVector(wr.clone().sub(el).normalize(), A.handR * 0.8);
    const near = el.clone().lerp(wr, 0.2); const upm = sh.clone().lerp(el, 0.55);
    const S = [[hnd, R.hand, 'hand'], [wr, R.wrist, 'wrist'], [mid, R.fore, 'fore'], [near, R.elbow, 'elbow'], [upm, R.up, 'up']];
    let bp = null, bs = null;
    for (const [other, frames] of framesOf) {
      const own = other === n;
      for (const [pt, r, kind] of S) {
        if (kind === 'up' && own) continue; // the upper arm is not tested against its own torso (shoulder joint)
        if (pt.distanceTo(frames.centre) > 1.3) continue;
        const hit = sphereIn(frames.list, pt, r + margin, (shp) => own && opt.skipOwn && opt.skipOwn(shp));
        if (hit && (!bp || hit.pen > bp.pen)) { bp = hit; bs = pt; }
      }
    }
    if (!bp || bp.pen < 0.002) { worst = 0; break; } worst = bp.pen; if (globalThis.DBG_KO) console.log('  it', it, side, bp.pen.toFixed(3), bp.group, bp.bone, bp.n.toArray().map((x) => x.toFixed(2)).join(','), 'total', total.toFixed(2));
    { // squeezed between two bodies (the pushes oppose): go up out of the slot instead of swinging back and forth
      const rs = r0(S, bs); const hs = []; for (const [other, frames] of framesOf) { if (bs.distanceTo(frames.centre) > 1.3) continue; const own = other === n; const h = sphereIn(frames.list, bs, rs + margin, (shp) => own && opt.skipOwn && opt.skipOwn(shp)); if (h && h.pen > 0.004) hs.push(h); }
      if (hs.length >= 2) { const sum = V(); let tp = 0; for (const h of hs) { sum.addScaledVector(h.n, h.pen); tp += h.pen; } if (sum.length() < 0.5 * tp) { bp = { ...bp, n: V(0, 1, 0).addScaledVector(sum, 0.5 / Math.max(1e-6, tp)).normalize(), pen: Math.max(...hs.map((h) => h.pen)) }; } }
    }
    const rr = bs.clone().sub(sh); const dist = max(0.1, rr.length()); const axis = new THREE.Vector3().crossVectors(rr, bp.n); if (axis.lengthSq() < 1e-8) axis.set(0, 0, 1); axis.normalize();
    // the angle that moves that sample out by the penetration (+ a little), limited per step
    const ang = Math.min(0.35, (bp.pen + 0.003) / dist); if (total + ang > cap) { if (cap - total <= 0.002) break; }
    const a2 = Math.min(ang, cap - total); swing(arm, axis, a2); total += a2; A.holder.updateMatrixWorld(true);
  }
  void fore; return { total, worst };
}

// ------------------------------------------------------------------ legs against legs
const segSeg = (p1, q1, p2, q2) => { // closest points of two segments: { d, a (point on 1), b (point on 2), s, t }
  const d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2); const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r);
  let s = 0, t = 0; const c = d1.dot(r), b = d1.dot(d2), den = a * e - b * b;
  s = den > 1e-9 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / (e || 1e-9);
  if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / (a || 1e-9))); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / (a || 1e-9))); }
  const A1 = p1.clone().addScaledVector(d1, s), B1 = p2.clone().addScaledVector(d2, t); return { d: A1.distanceTo(B1), a: A1, b: B1, s, t };
};
const meanR = (sh, f0 = 0.15, f1 = 0.85) => { if (!sh) return 0.05; const S = sh.slices; const i0 = Math.floor(S.length * f0), i1 = Math.max(i0 + 1, Math.ceil(S.length * f1)); let r = 0, n = 0; for (let i = i0; i < i1; i++) { r += (S[i].r1 + S[i].r2) / 2; n++; } return r / n; };
/**
 * How far the legs of one person overlap (thigh, shin, foot capsules against the other side's; radii from the fitted meshes) and the sideways
 * shift of each ankle and knee that removes it (hips fixed). Pure measurement: the Lab bakes it per frame and smooths it in time, so a
 * planted foot never slides: legApply() moves the legs.
 */
export function legNeed(A, opt = {}) {
  const margin = opt.margin ?? 0.006; const cap = opt.cap ?? 0.07; const sh = A.shapes || {};
  A.rl ??= {}; const R = (s) => (A.rl[s] ??= { thigh: meanR(sh[s + 'UpLeg']), shin: meanR(sh[s + 'Leg']), foot: Math.max(0.035, meanR(sh[s + 'Foot'], 0, 0.8)) });
  const segs = {}; for (const s of ['Left', 'Right']) { const hip = A.pos(s + 'UpLeg'), kn = A.pos(s + 'Leg'), an = A.pos(s + 'Foot'); const toe = A.b[s + 'ToeBase'] ? A.pos(s + 'ToeBase') : an.clone().add(V(0, 0, 0.1)); segs[s] = { thigh: [hip, kn], shin: [kn, an], foot: [an, toe] }; }
  const out = { Left: { a: V(), k: V() }, Right: { a: V(), k: V() } }; const pl = opt.planted || {};
  for (const x of ['thigh', 'shin', 'foot']) for (const y of ['thigh', 'shin', 'foot']) {
    if ((x === 'foot' && y === 'thigh') || (x === 'thigh' && y === 'foot')) continue;
    const c = segSeg(segs.Left[x][0], segs.Left[x][1], segs.Right[y][0], segs.Right[y][1]);
    if (x === 'thigh' && y === 'thigh' && c.s < 0.15 && c.t < 0.15) continue; // at the pelvis the thighs meet
    const need = R('Left')[x] + R('Right')[y] + margin - c.d; if (need <= 0.001) continue;
    const u = c.a.clone().sub(c.b); u.y = 0; if (u.lengthSq() < 1e-8) { u.copy(A.dir(1, 0, 0)); u.y = 0; } u.normalize();
    const k = Math.min(need, cap) * 0.5;
    const wK = x === 'thigh' || y === 'thigh' ? 1.4 : x === 'shin' || y === 'shin' ? 0.6 : 0, wA = x === 'foot' || y === 'foot' ? 1 : x === 'shin' || y === 'shin' ? 1 : 0;
    const gl = pl.Left && !pl.Right ? 0 : pl.Right && !pl.Left ? 2 : 1, gr = 2 - gl; // a planted foot takes none of it when the other is free
    out.Left.a.addScaledVector(u, k * wA * gl); out.Right.a.addScaledVector(u, -k * wA * gr); out.Left.k.addScaledVector(u, k * wK); out.Right.k.addScaledVector(u, -k * wK);
  }
  for (const s of ['Left', 'Right']) { if (out[s].a.length() > cap) out[s].a.setLength(cap); if (out[s].k.length() > cap) out[s].k.setLength(cap); }
  return out;
}
/** move the legs by a (smoothed) need: ankle and knee shifted, hips and foot rotation kept */
export function legApply(A, need, w = 1) {
  for (const s of ['Left', 'Right']) {
    const a = need[s].a, k = need[s].k; if (w * (a.lengthSq() + k.lengthSq()) < 1e-8) continue;
    const foot = A.b[s + 'Foot']; const fq = foot.getWorldQuaternion(new THREE.Quaternion()); const toe = A.b[s + 'ToeBase']; const tq = toe ? toe.getWorldQuaternion(new THREE.Quaternion()) : null;
    const hip = A.pos(s + 'UpLeg'), kn = A.pos(s + 'Leg'), an = A.pos(s + 'Foot');
    A.ik(s + 'UpLeg', s + 'Leg', s + 'Foot', an.clone().addScaledVector(a, w), kn.clone().addScaledVector(k, w).sub(hip));
    foot.quaternion.copy(foot.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(fq)); foot.updateMatrixWorld(true);
    if (toe) { toe.quaternion.copy(toe.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(tq)); toe.updateMatrixWorld(true); }
  }
  A.holder.updateMatrixWorld(true);
}

// ------------------------------------------------------------------ heads against heads (the real head meshes carry buns, hats and hair beyond the Xmas57 head sphere)
const headFit = (A) => { if (A._hf) return A._hf; const sh = A.shapes?.Head; if (!sh) return null; const S = sh.slices; const m = S[Math.floor(S.length * 0.55)]; const loc = sh.ax.clone().multiplyScalar(m.u).addScaledVector(sh.e1, m.c1).addScaledVector(sh.e2, m.c2); let R = 0;
  for (const q of S) { const l2 = sh.ax.clone().multiplyScalar(q.u).addScaledVector(sh.e1, q.c1).addScaledVector(sh.e2, q.c2); R = max(R, l2.distanceTo(loc) * 0.5 + max(q.r1, q.r2) * 0.9); }
  A._hf = { loc, R }; return A._hf; };
/** lean any two heads that overlap apart (each the half way): the spine swings toward the clear position, three bones share it */
export function headsApart(names, actors, margin = 0.012) {
  for (let pass = 0; pass < 2; pass++) {
    const C = {}; for (const n of names) { const A = actors[n]; const f = headFit(A); if (!f) continue; A.b.Head.updateMatrixWorld(true); C[n] = { A, c: f.loc.clone().applyMatrix4(A.b.Head.matrixWorld), R: f.R }; }
    const move = {}; for (const a of names) { if (!C[a]) continue; for (const b of names) { if (a === b || !C[b]) continue; const d = C[a].c.distanceTo(C[b].c); const need = C[a].R + C[b].R + margin - d; if (need <= 0) continue;
      const u = C[a].c.clone().sub(C[b].c); u.y *= 0.3; u.normalize(); (move[a] ||= V()).addScaledVector(u, need * 0.5 + 0.002); } }
    for (const [n, v] of Object.entries(move)) { const { A, c } = C[n]; const hp = A.pos('Hips'); const r = c.clone().sub(hp); const axis = new THREE.Vector3().crossVectors(r, v); if (axis.lengthSq() < 1e-10) continue; axis.normalize();
      const ang = Math.min(0.4, v.length() / Math.max(0.2, r.length())); for (const [b, k] of [['Spine', 0.3], ['Spine1', 0.35], ['Spine2', 0.35]]) swing(A.b[b], axis, ang * k); A.holder.updateMatrixWorld(true); }
    if (!Object.keys(move).length) break;
  }
}
