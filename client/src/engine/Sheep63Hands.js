// Episode 63 "Baa Baa Black Sheep": hands on things (copy of Manger61Hands.js, which stays as delivered; the farm gestures are appended below) (MOVE-04/13/14), layered AFTER the Lab body (the arms keep the captured pose
// until a contact needs the palm somewhere; then the palm is put on the contact point by the ep 58 palm IK, weighted in and out).
// Contacts: grip points on the gifts and on the baby (Manger61Props / Manger58Baby), the manger rim, the swaddle, and the few
// keyed touches of the plan (hand on the heart, hands to the cheeks, the "shh", a point at the star). The forearm is kept out of
// the clothes by swinging the ELBOW outward (pole), never by shortening the reach. Fingers curl round what they hold.
// The helpers of Manger58Hands.js / human/HumanBody.js are imported read-only (they stay as delivered).
import * as THREE from 'three';
import { reachPalm, palmAt, forearmClear } from './Manger58Hands.js';
import { gripAll, twistShare } from './human/HumanBody.js';

const { max, min } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
export const SIDES = [['Left', 1], ['Right', -1]];

/** keyed touch windows: [who, side, from, to, kind, arg]; envelope in over 0.45 s, out over 0.55 s */
export function touchW(t, from, to, ein = 0.45, eout = 0.55) { return mj((t - from) / ein) * (1 - mj((t - to) / eout)); }

/** a keyed gesture target for a hand: { p, n (palm facing), f (fingers) } */
function gestureTarget61(A, side, kind, arg) {
  const m = side === 'Left' ? 1 : -1; const fwd = A.dir(0, 0, 1), up = V(0, 1, 0), lat = A.dir(m, 0, 0);
  const hh = A.headHalf || 0.1; const head = A.headPoint();
  // 17 Dec (last clipping pass: Pip's hand 5.5 cm and Teo's 4 cm in the vest / tunic on the hand-on-heart, Mary's 1.9): the palm on the
  // MEASURED front of the clothes at the chest (A.rows, the standing outline, taken through the chest bone's own frame), not a guess
  if (kind === 'heart' && A.rows?.length) { const R = A.restPos; const yRel = (R.Spine2.y - R.Hips.y) * 100; const rows = A.rows; const b = clamp((yRel - rows[0][0]) / 5, 0, rows.length - 1); const i = Math.floor(b), j = min(rows.length - 1, i + 1); const front = (rows[i][2] + (rows[j][2] - rows[i][2]) * (b - i)) / 100 - (R.Spine2.z - R.Hips.z);
    const q = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert()); const cf = V(0, 0, 1).applyQuaternion(q), cl = lat.clone().addScaledVector(cf, -lat.dot(cf)).normalize(); // the hand's own side of the chest
    const p = A.pos('Spine2').addScaledVector(cf, front + 0.012).addScaledVector(cl, 0.035 * (A.height || 1)).add(V(0, 0.04 * (A.height || 1), 0)); /* high on the chest: the forearm off the tummy (Teo 202-203: 3.6 cm) */ return { p, n: cf.clone().negate(), f: cl.clone().multiplyScalar(-0.7).add(V(0, 0.7, 0)).normalize() }; }
  if (kind === 'heart') { const p = A.pos('Spine2').addScaledVector(fwd, (A.belly || 0.08) + 0.025).addScaledVector(lat, 0.035 * (A.height || 1)).add(V(0, 0.01 * (A.height || 1), 0)); return { p, n: fwd.clone().negate(), f: A.dir(-m * 0.7, 0.7, 0).normalize() }; }
  if (kind === 'cheek') { const p = head.clone().addScaledVector(lat, hh * 1.02).addScaledVector(up, -hh * 0.3).addScaledVector(fwd, hh * 0.35); return { p, n: lat.clone().negate(), f: up.clone().addScaledVector(fwd, 0.2).normalize() }; }
  if (kind === 'shh') { const p = head.clone().addScaledVector(fwd, hh * 1.05 + 0.05).addScaledVector(up, -hh * 0.42).addScaledVector(lat, 0.01); return { p, n: lat.clone().negate(), f: up.clone() }; }
  // ep 61 fix 2 (gate 17 Dec: a point at the high star put the forearm 4-6 cm in the big drawn head, Joseph 204-206, Teo 37): the higher the point, the more the arm opens out to the side of the head
  if (kind === 'point') { const sh = A.pos(`${side}Arm`); const d = V(...arg).sub(sh).normalize(); const cfr = chestFrame(A); const latC = cfr.cl.clone().multiplyScalar(m); /* fix C: the TRUNK's own side and front (the hips' differ while the trunk is turned to the target) */ d.addScaledVector(latC, 0.85 * max(1, hh / (A.height || 1) / 0.13) ** 1.5 * max(0, d.y) + 0.6).normalize(); { const fd = d.dot(cfr.cf); if (fd < 0.5) d.addScaledVector(cfr.cf, (0.5 - fd) * 1.2).normalize(); } /* a target at the side or behind: the arm comes round in FRONT of the shoulder, never across the torso */ /* ep 63 fix C: and always a little outward (a low point forward across the chest put the forearm 13 cm in Teo's torso, 123.3) */ /* final pass: ** 1.5 (Teo's sleeve still 2.2 cm in his head, 37.0; Joseph unchanged) */ /* 17 Dec: opens out with the head's size (Teo's sleeve 3 cm in his big head, 37.0) */ return { p: sh.clone().addScaledVector(d, (A.arm || 0.4) * 0.92), n: V(0, -1, 0).addScaledVector(lat, -0.3).normalize(), f: d }; }
  if (kind === 'hush') { const p = A.pos('Hips').addScaledVector(fwd, (A.belly || 0.08) + 0.14 * (A.height || 1)).addScaledVector(lat, 0.06 * (A.height || 1)).add(V(0, 0.05 * (A.height || 1) - (arg || 0), 0)); return { p, n: V(0, -1, 0), f: fwd.clone() }; }
  if (kind === 'point3') return { p: V(...arg.p), n: V(...(arg.n || [0, -1, 0])).normalize(), f: V(...(arg.f || [0, 0, -1])).normalize() }; // a fixed world contact (rim, swaddle)
  // v2-story (user 17 Dec item 5, "praying"): palms together in front of the sternum, fingers up and a little forward. As 'heart', the
  // point is taken from the MEASURED front of the clothes at the chest (A.rows) in the chest bone's own frame (so it follows a bow), then
  // out in front by room for the forearms; each palm sits half a hand thickness off the midline, its normal toward the other palm
  if (kind === 'pray' && A.rows?.length) { const R = A.restPos; const yRel = (R.Spine2.y - R.Hips.y) * 100; const rows = A.rows; const b = clamp((yRel - rows[0][0]) / 5, 0, rows.length - 1); const i = Math.floor(b), j = min(rows.length - 1, i + 1); const front = (rows[i][2] + (rows[j][2] - rows[i][2]) * (b - i)) / 100 - (R.Spine2.z - R.Hips.z);
    const q = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert()); const cf = V(0, 0, 1).applyQuaternion(q); cf.y = max(-0.2, cf.y); cf.normalize(); const cl = V(1, 0, 0).applyQuaternion(q); cl.addScaledVector(cf, -cl.dot(cf)).normalize(); // cl: the chest's own left
    const H = A.height || 1; const out = front + (arg?.out ?? 0.075) * H + (A.handR || 0.02); const half = (A.handR || 0.02) * 0.55;
    const p = A.pos('Spine2').addScaledVector(cf, out).add(V(0, (arg?.up ?? 0.02) * H, 0)).addScaledVector(cl, m * half);
    return { p, n: cl.clone().multiplyScalar(-m), f: V(0, 1, 0).addScaledVector(cf, 0.35).normalize() }; }
  return null;
}

/** v2-story (user 17 Dec item 5, "petting the animals"): a palm stroking along a surface path. P0 -> P1 (world points ON the fur), up =
 *  the surface normal there. Strokes of `period` s: 62 % of each period the palm slides P0 -> P1 in contact (eased), the rest it lifts
 *  `lift` m off the fur and comes back over an arc. Returns { p, n (palm into the fur), f (fingers along the stroke) } for solveHands */
export function strokeTarget(t, from, P0, P1, up, { period = 1.6, lift = 0.03, gap = 0.004, snap = null } = {}) {
  const u = max(0, t - from) / period; const ph = u - Math.floor(u); const on = ph < 0.62; const s = on ? mj(ph / 0.62) : 1 - mj((ph - 0.62) / 0.38);
  let n = up.clone().normalize(); const off = gap + (on ? 0 : lift * Math.sin(Math.PI * (ph - 0.62) / 0.38)); let p = P0.clone().lerp(P1, s);
  // v2b-pets (user 17 Dec draft-10: "they are not even touching the pet, it looks like flying"; measured: Teo's palm 1.9-5.2 cm off the
  // lamb's crown, Ama's 3.1-7.7 cm off the cow's nose, 216-254 s): the path point is put ON the posed animal's own surface by a ray
  // (snap), so the palm lies on the fur whatever the mesh (the ANIMALS-MODEL meshes may change); the normal is the surface's own
  if (snap) { const h = snap(p, n); if (h) { p = h.point; n = n.clone().lerp(h.normal, 0.6).normalize(); } }
  p.addScaledVector(n, off);
  const f = P1.clone().sub(P0); f.addScaledVector(n, -f.dot(n)); if (f.lengthSq() < 1e-8) f.set(1, 0, 0); f.normalize();
  return { p, n: n.clone().negate(), f };
}

/** v2b-pets: the nearest surface of `root` (an animal's group: every visible mesh, skinned meshes posed) under a point, along -up:
 *  a ray from `reach` m above p down to `reach` m below it. -> { point, normal (world, out of the surface) } | null */
const _ray = new THREE.Raycaster();
export function surfaceSnap(root, p, up, reach = 0.15) {
  if (!root) return null; const d = up.clone().normalize(); _ray.set(p.clone().addScaledVector(d, reach), d.clone().negate()); _ray.near = 0; _ray.far = reach * 2;
  const meshes = []; root.traverse((o) => { if (o.isMesh && o.visible && o.geometry?.attributes?.position) meshes.push(o); });
  for (const m of meshes) if (m.isSkinnedMesh) { m.boundingSphere = null; m.boundingBox = null; } // posed this frame (three r169 caches them)
  const hit = _ray.intersectObjects(meshes, false)[0]; if (!hit) return null;
  const nrm = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : d.clone(); if (nrm.dot(d) < 0) nrm.negate();
  return { point: hit.point.clone(), normal: nrm };
}

/** solve both hands of one person from a job list [{ side, p, n, f, w, curl }] (weights combine as in Manger58.arms) */
export function solveHands(A, jobs, rest = 0.18, pen = null) { // pen(A, side) -> m: the sleeve / hand depth in the clothes or the head (LabCast.sleevePen)
  const used = {}; const penH = pen && ((A2, sd) => max(pen(A2, sd), A2.headPoint ? (A2.headHalf || 0.1) * 1.36 + 0.04 - A2.pos(`${sd}Hand`).distanceTo(A2.headPoint()) : 0));
  for (const [side, m] of SIDES) {
    const list = jobs.filter((j) => j.side === side && j.w > 1e-3); let g = rest;
    if (list.length) {
      let sum = 0, top = 0; const p = V(), n = V(), f = V(); let c = 0;
      for (const x of list) { if (x.prop && /^(r1|r2|b1|b2|y1|y2|y3)$/.test(x.prop)) x.p = clearPoint(A, side, x.p); /* ep 63 fix C: a hat gripped at the crown is gripped where the arm reaches, outside the head ball (the hat follows the palm: refit) */ const k = x.w * x.w; sum += k; top = max(top, x.w); p.addScaledVector(x.p, k); n.addScaledVector(x.n, k); f.addScaledVector(x.f, k); c += (x.curl ?? 0.3) * k; }
      p.multiplyScalar(1 / sum); n.normalize(); f.normalize(); c /= sum;
      const out = max(list.reduce((a, x) => max(a, x.elbowOut || 0), 0), list.some((x) => x.prop) ? ((A.height || 1) > 1.3 ? 0.9 : 0.6) : 0); /* round 4: Granny's hat arm opens out, clear of her bowed head */ // ep 61 fix 2: a job may ask for the elbow out to the side (hands low in front of a robe)
      const pole = A.pos(`${side}ForeArm`).sub(A.pos(`${side}Arm`)).normalize().add(A.dir(m * (0.35 + out), -0.25, -0.1));
      const chain = [`${side}Arm`, `${side}ForeArm`, `${side}Hand`].map((b) => A.b[b]); const q0 = chain.map((b) => b.quaternion.clone()); // the arm before any IK (retries start from it)
      const solve = (pl) => { chain.forEach((b, i) => b.quaternion.copy(q0[i])); A.holder.updateMatrixWorld(true); reachPalm(A, side, m, p, n, f, top, pl);
        for (let it = 0; it < 3 && top > 0.2 && A.body; it++) { const fc = forearmClear(A, side, m); if (fc.pen < 0.002) break; pl.addScaledVector(A.dir(m, 0, 0), 1.6 * min(1, fc.pen / 0.012)); reachPalm(A, side, m, p, n, f, top, pl); } };
      solve(pole.clone());
      // 17 Dec (last clipping pass: forearms 2-6 cm in the vest / tunic / robe while carrying, laying, pointing; a sleeve in the big head):
      // the same section test as the Lab's arm clearance, after the IK; the palm stays on its point, the ELBOW swings out (pole), the
      // farther the deeper, and the best of the tries is kept (never a shorter reach, never a damped swing)
      // (out, then down, back, and down-in: a hand holding something beside the body may need its elbow lower rather than wider)
      if (pen && top > 0.05) { const d0 = pen(A, side); if (d0 > 0.004) { let best = { d: d0, pl: null }, last = null;
        const dirs = [A.dir(m, -0.15, 0), V(0, -1, 0), A.dir(0, -0.3, -1), A.dir(-m * 0.5, -1, 0), A.dir(0, -0.2, 1), A.dir(m, -0.6, -0.8), A.dir(m * 1.5, 0.6, -0.4), A.dir(m * 0.5, 1, 0)]; /* ep 63 fix C: out-back-down, out-up, up (a low reach across the lap: the elbow goes up and out) */ // final pass: last, FORWARD (a forearm across the chest, the elbow against the front of the robe: Mary 28.9)
        out: for (const dv of dirs) for (const k of [0.8, 1.6, 3.0, 5.0]) { const pl = pole.clone().addScaledVector(dv, k); solve(pl.clone()); last = pl; const d = pen(A, side); if (d < best.d - 1e-4) best = { d, pl }; if (d < 0.003) break out; }
        if (best.pl !== last) solve(best.pl ? best.pl.clone() : pole.clone()); } }
      // ep 63 FEEDBACK-1 (user: the small kid's elbow looks wrong when he raises a hand): the elbow hinge must keep its natural side. Measured in the arm's own frame
      // (hinge = upper x fore, mean of the film): where the elbow plane flipped (hinge.mean < 0, Teo 70.7 R -0.95, 130.6 R -0.97, 157.8 L -0.64) or twisted (~0) the pole is
      // swung to out / down-behind (the elbow of a person raising a hand) until the hinge is back within 0.55 of its mean; pen is not allowed to get worse
      if (top > 0.05) { const HM = side === 'Left' ? [0.36, 0, 0.93] : [0.31, 0, -0.95]; const hd = () => { const sh = A.pos(`${side}Arm`), el = A.pos(`${side}ForeArm`), wr = A.pos(`${side}Hand`); const u = sh.clone().sub(el).normalize(), ff = wr.clone().sub(el).normalize(); if (u.dot(ff) < -0.97) return 1; const n = u.clone().cross(ff).normalize().applyQuaternion(A.b[`${side}Arm`].getWorldQuaternion(new THREE.Quaternion()).invert()); return n.x * HM[0] + n.y * HM[1] + n.z * HM[2]; };
        const d0 = hd(); if (d0 < 0.55) { const p0 = pen ? pen(A, side) : 0; let best = { sc: d0 - 8 * max(0, p0 - 0.004), pl: null };
          const cand = [A.dir(m * 0.5, -1, -0.7), A.dir(m, -0.6, -0.2), A.dir(m * 0.3, -0.3, -1), A.dir(m, 0.3, -0.6), A.dir(m * 0.2, -1, 0.1)]; { const ax = p.clone().sub(A.pos(`${side}Arm`)).normalize(); const e1 = V(0, 1, 0).addScaledVector(ax, -ax.y); if (e1.lengthSq() < 1e-4) e1.set(1, 0, 0); e1.normalize(); const e2 = ax.clone().cross(e1); for (let th = 0; th < 12; th++) cand.push(e1.clone().multiplyScalar(Math.cos(th * Math.PI / 6)).addScaledVector(e2, Math.sin(th * Math.PI / 6))); }
          out3: for (const dv of cand) for (const k of [1, 2.2, 4]) { const pl = pole.clone().addScaledVector(dv, k); solve(pl.clone()); const h = hd(), pp = pen ? pen(A, side) : 0; const sc = h - 8 * max(0, pp - 0.004); if (sc > best.sc + 1e-3) best = { sc, pl }; if (h > 0.7 && pp < p0 + 0.006) { best = { sc: 9, pl }; break out3; } }
          solve(best.pl ? best.pl.clone() : pole.clone()); } }
      // ep 63 fix C: a held object's grip that still leaves the forearm / hand 3+ cm in the clothes after every elbow try is moved OUT of the torso (away from the chest axis, up to 6 cm a step, 3 steps); the object follows the palm (refit)
      if (pen && top > 0.5 && (A.height || 1) < 1.3 && list.some((x) => x.prop)) for (let it = 0; it < 5; it++) { const d1 = pen(A, side); if (d1 < 0.02) break; const ax = A.pos('Spine2'); const o = p.clone().sub(ax); o.y = 0; if (o.lengthSq() < 1e-6) o.copy(A.dir(m, 0, 0)); o.normalize(); o.addScaledVector(chestFrame(A).cf, 0.6).normalize(); /* out and forward of the chest */ p.addScaledVector(o, min(0.08, d1 * 0.8)); solve(pole.clone()); }
      g = rest + (c - rest) * top; const main = list.reduce((a, b) => (b.w > a.w ? b : a));
      used[side] = { name: main.prop || main.kind || 'touch', p: p.clone(), w: top, miss: palmAt(A, side).distanceTo(p), reach: p.distanceTo(A.pos(`${side}Arm`)) / (A.arm || 0.5) };
    }
    else if (penH && penH(A, side) > 0.004) { // (the hand also kept off the HAIR: gate 63b, Nico's right hand 7.7 cm in his hair at 84-86 s) // ep 63 fix C: a FREE arm the capture holds up beside / through the big head (Teo's right 18 cm at 106 s) or into the torso: swung about the body's forward axis, either way, up to 120 degrees, the least depth kept (the stage's own loop stops at 50, one way)
      const hq = A.b.Hips.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Hips.clone().invert()); const f0 = V(0, 0, 1).applyQuaternion(hq); const fw = V(f0.x, 0, f0.z).normalize();
      const bn = A.b[`${side}Arm`]; const wq0 = bn.getWorldQuaternion(new THREE.Quaternion()); const pq = bn.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); const q0 = bn.quaternion.clone();
      const apply = (ang) => { const wq = wq0.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(fw, ang)); bn.quaternion.copy(pq.clone().multiply(wq)); A.holder.updateMatrixWorld(true); };
      let best = { d: penH(A, side), ang: 0 };
      out2: for (const sg of [m, -m]) for (let k = 1; k <= 12; k++) { const ang = sg * k * 10 * Math.PI / 180; apply(ang); const d = penH(A, side); if (d < best.d - 1e-4) best = { d, ang }; if (d < 0.003) break out2; }
      if (best.ang) apply(best.ang); else { bn.quaternion.copy(q0); A.holder.updateMatrixWorld(true); } }
    twistShare(A, side); gripAll(A, side, m, g);
  }
  A.holder.updateMatrixWorld(true);
  return used;
}

// ================================================================== ep 63: the farm gestures (new; every one is untested in the Lab, v1 is its first review)
// Same contract as the ep 61 targets: { p (palm point), n (palm facing), f (fingers) }, solved by the palm IK after the Lab body (the
// capture is never damped; the hand layer fades in and out by touchW). t and from (song seconds) drive the little oscillations.
const lerpN = (a, b, k) => a + (b - a) * k;
/** the chest's own forward / left axes (follows a bow or a turn of the trunk) */
function chestFrame(A) {
  const q = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert());
  const cf = V(0, 0, 1).applyQuaternion(q); cf.y = 0; if (cf.lengthSq() < 1e-6) cf.copy(A.dir(0, 0, 1)); cf.normalize();
  const cl = V(1, 0, 0).applyQuaternion(q); cl.y = 0; cl.addScaledVector(cf, -cl.dot(cf)); if (cl.lengthSq() < 1e-6) cl.copy(A.dir(1, 0, 0)); cl.normalize();
  return { cf, cl };
}
/** front of the measured clothes (A.rows: [y cm rel. hips, halfX, front, back] cm) at a height above the hips (m), interpolated */
export function rowAt(A, yRel) {
  const rows = A.rows; if (!rows?.length) return { half: 0.1 * (A.height || 1), front: 0.08 * (A.height || 1) };
  const b = clamp((yRel * 100 - rows[0][0]) / 5, 0, rows.length - 1); const i = Math.floor(b), j = min(rows.length - 1, i + 1); const k = b - i;
  return { half: (rows[i][1] + (rows[j][1] - rows[i][1]) * k) / 100, front: (rows[i][2] + (rows[j][2] - rows[i][2]) * k) / 100 };
}
/** the nearest beat distance (s) of a beat list (sorted) */
export function beatDist(list, t) { let lo = 0, hi = list.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (list[m] < t) lo = m + 1; else hi = m; } let d = abs(list[lo] - t); if (lo > 0) d = min(d, abs(list[lo - 1] - t)); return d; }
const abs = Math.abs;

/** gestureTarget(A, side, kind, arg, t, from): the ep 61 kinds (heart, point, pray, shh, ...) plus the farm kinds:
 *   wave   one hand up beside the head, the wrist waving (children: <= shoulder + 0.15 m, the toddler + 0.10 m out to the side)
 *   clap   both palms at the chest, meeting on the beats (arg: beat list; closed gap 0, open gap 0.55 arm lengths, side by side)
 *   hip    the palm on the hip (clothes' own half width): the duck flap's elbows then swing out (job.elbowOut)
 *   wind   the arm out to the side at shoulder height, palm down, a little sway (V5 breeze)
 *   cheer  the arm up and out, palm in
 *   reins  the fist at the chest, thumb up (the gallop in place)
 *   paw    the hand at the chest, wrist bent down (puppy paws)
 *   tummy  the palm circling on the tummy (the cow's "yum")
 *   belly  the palm on the round belly (a belly laugh)
 *   offer  a flat palm held out low toward arg.at [x, z] (the grass, the pup, the foal's nose), arg.h (m above the hips), arg.reach (arms)
 *   knee   the palm on the thigh above the knee (the snuffle bob; Manger61Gait.kneeTarget)
 *   brim   the palm on the hat brim (hat tip / clamp): arg { clamp: 1 } presses it down on the crown */
function gestureTarget0(A, side, kind, arg, t = 0, from = 0) {
  const m = side === 'Left' ? 1 : -1; const H = A.height || 1; const { cf, cl } = chestFrame(A); const lat = cl.clone(); const up = V(0, 1, 0);
  const sh = A.pos(`${side}Arm`); const arm = A.arm || 0.4; const u = t - from; const sw = Math.sin;
  switch (kind) {
    case 'wave': {
      const lim = H > 1.3 ? arm * 0.85 : H < 0.95 ? 0.10 : 0.15; // adults free; children's hand <= shoulder + 0.15 m, the toddler + 0.10 m (PLAN-B T15)
      const wob = sw(u * 2 * Math.PI * 1.9) * 0.05 * H; const out = (H < 0.95 ? 0.85 : 0.75) * arm + wob; // the toddler waves out to the side (whole arm)
      const p = V(sh.x, sh.y + lim * 0.9, sh.z).addScaledVector(lat, m * out).addScaledVector(cf, arm * 0.3);
      return { p, n: cf.clone().multiplyScalar(0.8).addScaledVector(lat, -m * 0.2).normalize(), f: up.clone().addScaledVector(lat, m * 0.35).normalize() };
    }
    case 'clap': {
      const list = arg || []; const d = list.length ? beatDist(list, t) : 0.2; const open = clamp(d / 0.16); // 0 on the beat (palms meet), 1 between
      const e = open * open * (3 - 2 * open); const c = A.pos('Spine2').addScaledVector(cf, rowAt(A, (A.pos('Spine2').y - A.pos('Hips').y)).front + 0.17 * H + 0.04).add(V(0, -0.02 * H, 0));
      const half = 0.0035 + 0.275 * arm * e; // each palm half the gap from the midline: side by side, never crossing
      return { p: c.addScaledVector(lat, m * half), n: lat.clone().multiplyScalar(-m), f: up.clone().addScaledVector(cf, 0.45).normalize() };
    }
    case 'hip': { const r = rowAt(A, 0.02); const p = A.pos('Hips').addScaledVector(lat, m * (r.half + 0.012)).add(V(0, 0.03 * H, 0)).addScaledVector(cf, 0.0); return { p, n: lat.clone().multiplyScalar(-m), f: up.clone().multiplyScalar(-0.6).addScaledVector(cf, 0.5).normalize() }; }
    case 'wind': { const k = 0.92 + 0.04 * sw(u * 2.2); const p = sh.clone().addScaledVector(lat, m * arm * k).add(V(0, -0.02 * H + 0.03 * sw(u * 1.6) * H, 0)).addScaledVector(cf, 0.02); return { p, n: V(0, -1, 0), f: lat.clone().multiplyScalar(m) }; }
    case 'cheer': { const p = sh.clone().addScaledVector(lat, m * (arm * 0.88 + (H < 0.95 ? 0.06 : 0))).add(V(0, arm * 0.8 - 0.08 - (H < 0.95 ? 0.06 : 0), 0)).addScaledVector(cf, 0.03); return { p, n: lat.clone().multiplyScalar(-m), f: up.clone() }; }
    case 'reins': { const p = A.pos('Spine2').addScaledVector(cf, rowAt(A, A.pos('Spine2').y - A.pos('Hips').y).front + 0.06 * H).addScaledVector(lat, m * 0.07 * H).add(V(0, -0.02 * H, 0)); return { p, n: lat.clone().multiplyScalar(-m), f: cf.clone().multiplyScalar(0.7).addScaledVector(up, 0.3).normalize() }; }
    case 'paw': { const p = A.pos('Spine2').addScaledVector(cf, rowAt(A, A.pos('Spine2').y - A.pos('Hips').y).front + 0.07 * H).addScaledVector(lat, m * 0.06 * H); return { p, n: V(0, -1, 0).addScaledVector(cf, 0.4).normalize(), f: cf.clone().multiplyScalar(0.5).addScaledVector(up, -0.7).normalize() }; }
    case 'tummy': { const y = (A.pos('Spine').y - A.pos('Hips').y) * 0.5; const r = rowAt(A, y); const ph = u * 2 * Math.PI * 1.1; const p = A.pos('Hips').add(V(0, y, 0)).addScaledVector(cf, r.front + 0.012).addScaledVector(lat, m * (0.035 * H + 0.03 * H * sw(ph))).add(V(0, 0.03 * H * Math.cos(ph), 0)); return { p, n: cf.clone().negate(), f: lat.clone().multiplyScalar(-m).addScaledVector(up, 0.3).normalize() }; }
    case 'belly': { const y = 0.10 * H; const r = rowAt(A, y); const p = A.pos('Hips').add(V(0, y, 0)).addScaledVector(cf, r.front + 0.012).addScaledVector(lat, m * 0.07 * H); return { p, n: cf.clone().negate(), f: lat.clone().multiplyScalar(-m * 0.6).addScaledVector(up, -0.4).normalize() }; }
    case 'offer': { const at = arg?.at || [0, 0]; const dx = at[0] - A.pos('Hips').x, dz = at[1] - A.pos('Hips').z; const d = V(dx, 0, dz); if (d.lengthSq() < 1e-6) d.copy(cf); d.normalize(); const reach = (arg?.reach ?? 0.78) * arm;
      const p = sh.clone().addScaledVector(d, reach).add(V(0, (arg?.h != null ? A.pos('Hips').y + arg.h - sh.y : -0.22 * H), 0)).addScaledVector(lat, m * 0.02 * H); return { p, n: V(0, 1, 0), f: d.clone() }; }
    case 'knee': return kneeTarget(A, side, arg || {});
    case 'brim': { const head = A.headPoint(); const hh = A.headHalf || 0.1; const clampK = arg?.clamp ? 1 : 0;
      const p = head.clone().addScaledVector(cf, hh * (1.0 + 0.1 * (1 - clampK)) + 0.05).addScaledVector(lat, m * (hh * (0.85 + 0.1 * (1 - clampK)) + 0.075)).add(V(0, hh * (0.12 - 0.08 * clampK) + 0.02, 0)); return { p, n: lat.clone().multiplyScalar(-m * 0.8).addScaledVector(up, -0.3).normalize(), f: up.clone().addScaledVector(cf, 0.3).normalize() }; }
    default: return gestureTarget61(A, side, kind, arg);
  }
}
import { kneeTarget } from './Manger61Gait.js';

// ep 63 clipping fix C (18 Dec, gate 63b: forearms 5-16 cm inside the big drawn heads and 8-10 cm in the torso on brim / cheek / eye-rub / cheer / point): every
// gesture palm target is kept REACHABLE (<= REACH x the shoulder-to-wrist length: a farther target stretched the IK arm back through the head) and OUTSIDE
// the head ball the clipping test uses (head half x headK + the sleeve), by the nearest point of that shell that the arm can reach. The gesture keeps its
// meaning (palm at the side of the head / hat), the forearm stays clear of the head.
const REACH = 0.92;
/** the palm point p kept reachable (<= REACH x the arm) and outside the clipping head ball: returns the point (same object when already fine) */
export function clearPoint(A, side, p0) {
  const sh = A.pos(`${side}Arm`), arm = (A.arm || 0.4) * REACH, c = A.headPoint ? A.headPoint() : null, hh = A.headHalf || 0.1;
  const Rw = c ? hh * ((A.height || 1) < 0.95 ? 1.2 : 1.08) + ((A.height || 1) > 1.3 ? 0.09 : 0.095) : 0; /* gate 63b scans: a hand 7-8 cm in the drawn head / hair / hat at the old 0.045 */ const ok = (q) => q.distanceTo(sh) <= arm + 1e-4 && (!c || q.distanceTo(c) >= Rw - 1e-4);
  if (ok(p0)) return p0;
  let best = null, bd = 9; const consider = (q) => { if (!ok(q)) return; const d = q.distanceTo(p0); if (d < bd) { bd = d; best = q.clone(); } };
  { const d = p0.clone().sub(sh); if (d.length() > arm) consider(sh.clone().addScaledVector(d.normalize(), arm)); }
  if (c) { const q = V(); for (let i = 0; i < 40; i++) { const el = (i / 39 - 0.5) * Math.PI * 0.95; for (let j = 0; j < 72; j++) { const az = j * Math.PI * 2 / 72; q.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)).multiplyScalar(Rw).add(c); consider(q); } } }
  if (!best) { const d = p0.clone().sub(sh).normalize(); best = sh.clone().addScaledVector(d, arm * 0.95); }
  return best;
}
export function gestureTarget(A, side, kind, arg, t = 0, from = 0) {
  const g = gestureTarget0(A, side, kind, arg, t, from); if (!g || !g.p || kind === 'point3' || kind === 'hush' || kind === 'offer') return g;
  g.p = clearPoint(A, side, g.p); return g;
}

// ================================================================== ep 63 round 3: the lean layer (hand-overs, Granny's hat, Teo's bow)
/** [who, toward, from, to, strength (rad of trunk pitch/roll)] : the trunk leans toward the partner's head so both palms reach the object between them */
export const LEAN = [['teo', 'ama', 126.9, 128.9, 0.38], ['ama', 'teo', 126.9, 128.9, 0.22], ['teo', 'granny', 29.0, 31.8, 0.3], ['granny', 'teo', 28.8, 31.8, 0.0],
  ['teo', 'nico', 84.6, 86.2, 0.3], ['nico', 'teo', 84.6, 86.2, 0.22], ['teo', 'ama', 87.8, 89.6, 0.3], ['ama', 'teo', 87.8, 89.6, 0.22], // b1 / b2 hand-overs
  ['teo', [-2.0, 0.52, -4.075], 71.5, 72.9, 0.5], ['teo', [-1.72, 0.52, -4.075], 72.7, 73.9, 0.5], // the peg picks
];
export function leanFor(A, actors, name, t) {
  let k = 0, toward = null, mag = 0; for (const [w, o, a, b, m] of LEAN) { if (w !== name) continue; const e = touchW(t, a, b, 0.5, 0.5); if (e > k) { k = e; toward = o; mag = m; } }
  if (k < 0.01 || (!Array.isArray(toward) && !actors[toward])) return;
  const B = Array.isArray(toward) ? { headPoint: () => V(...toward) } : actors[toward]; const bones = ['Spine', 'Spine1', 'Spine2'].filter((n) => A.b[n]); const sh = [0.4, 0.35, 0.25];
  A.holder.updateMatrixWorld(true); const { cf, cl } = chestFrame(A); const d = B.headPoint().sub(A.pos('Hips')); d.y = 0; const dl = d.length(); if (dl < 1e-3) return; d.normalize(); const fx = d.dot(cf), lz = d.dot(cl);
  const q0 = bones.map((n) => A.b[n].quaternion.clone()); let best = null;
  for (const sx of [1, -1]) for (const sz of [1, -1]) { bones.forEach((n, i) => A.b[n].quaternion.copy(q0[i])); bones.forEach((n, i) => A.turn(n, sx * mag * k * sh[i] * fx, 0, sz * mag * k * sh[i] * lz)); A.holder.updateMatrixWorld(true); const dd = A.pos('Head').distanceTo(B.headPoint()); if (!best || dd < best.dd) best = { dd, sx, sz }; }
  bones.forEach((n, i) => A.b[n].quaternion.copy(q0[i])); bones.forEach((n, i) => A.turn(n, best.sx * mag * k * sh[i] * fx, 0, best.sz * mag * k * sh[i] * lz)); A.holder.updateMatrixWorld(true);
}
