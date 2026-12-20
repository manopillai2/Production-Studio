// STUDIO MOTION PACKAGE v1 - contacts, gestures, finger curl. Extracted from Twinkle64V2Hands.js (19 Dec 2026); behaviour is proven identical by
// tools/motion/parity.mjs. Do not copy this file into an episode: import it through engine/motion/index.js.
// History comments below are from the source film.
// Episode 64 (copy of Manger61Hands.js, never edited; the 'reach' gesture kind is new): hands on things (MOVE-04/13/14), layered AFTER the Lab body (the arms keep the captured pose
// until a contact needs the palm somewhere; then the palm is put on the contact point by the ep 58 palm IK, weighted in and out).
// Contacts: grip points on the gifts and on the baby (Twinkle64Props / Manger58Baby), the manger rim, the swaddle, and the few
// keyed touches of the plan (hand on the heart, hands to the cheeks, the "shh", a point at the star). The forearm is kept out of
// the clothes by swinging the ELBOW outward (pole), never by shortening the reach. Fingers curl round what they hold.
// The helpers of Manger58Hands.js / human/HumanBody.js are imported read-only (they stay as delivered).
import * as THREE from 'three';
import { reachPalm, palmAt, forearmClear } from '../../Manger58Hands.js';
import { gripAll, twistShare } from '../../human/HumanBody.js';

const { max, min } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
export const SIDES = [['Left', 1], ['Right', -1]];

/** keyed touch windows: [who, side, from, to, kind, arg]; envelope in over 0.45 s, out over 0.55 s */
export function touchW(t, from, to, ein = 0.45, eout = 0.55) { return mj((t - from) / ein) * (1 - mj((t - to) / eout)); }

/** a keyed gesture target for a hand: { p, n (palm facing), f (fingers) } */
export function gestureTarget(A, side, kind, arg) {
  const m = side === 'Left' ? 1 : -1; const fwd = A.dir(0, 0, 1), up = V(0, 1, 0), lat = A.dir(m, 0, 0);
  const hh = A.headHalf || 0.1; const head = A.headPoint();
  // 17 Dec (last clipping pass: Pip's hand 5.5 cm and Teo's 4 cm in the vest / tunic on the hand-on-heart, Mary's 1.9): the palm on the
  // MEASURED front of the clothes at the chest (A.rows, the standing outline, taken through the chest bone's own frame), not a guess
  if (kind === 'heart' && A.rows?.length) { const R = A.restPos; const yRel = (R.Spine2.y - R.Hips.y) * 100; const rows = A.rows; const b = clamp((yRel - rows[0][0]) / 5, 0, rows.length - 1); const i = Math.floor(b), j = min(rows.length - 1, i + 1); const front = (rows[i][2] + (rows[j][2] - rows[i][2]) * (b - i)) / 100 - (R.Spine2.z - R.Hips.z);
    const q = A.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Spine2.clone().invert()); const cf = V(0, 0, 1).applyQuaternion(q), cl = lat.clone().addScaledVector(cf, -lat.dot(cf)).normalize(); // the hand's own side of the chest
    const p = A.pos('Spine2').addScaledVector(cf, front + ((A.height || 1) > 1.1 ? 0.055 : 0.03)).addScaledVector(cl, 0.035 * (A.height || 1)).add(V(0, 0.04 * (A.height || 1), 0)); /* high on the chest: the forearm off the tummy (Teo 202-203: 3.6 cm) */ return { p, n: cf.clone().negate(), f: cl.clone().multiplyScalar(-0.7).add(V(0, 0.7, 0)).normalize() }; }
  if (kind === 'heart') { const p = A.pos('Spine2').addScaledVector(fwd, (A.belly || 0.08) + 0.025).addScaledVector(lat, 0.035 * (A.height || 1)).add(V(0, 0.01 * (A.height || 1), 0)); return { p, n: fwd.clone().negate(), f: A.dir(-m * 0.7, 0.7, 0).normalize() }; }
  if (kind === 'cheek') { const p = head.clone().addScaledVector(lat, hh * 1.25).addScaledVector(up, -hh * 0.3).addScaledVector(fwd, hh * 0.35); return { p, n: lat.clone().negate(), f: up.clone().addScaledVector(fwd, 0.2).normalize() }; }
  if (kind === 'shh') { const p = head.clone().addScaledVector(fwd, hh * 1.05 + 0.20).addScaledVector(up, -hh * 0.42).addScaledVector(lat, 0.01); return { p, n: lat.clone().negate(), f: up.clone() }; }
  // ep 61 fix 2 (gate 17 Dec: a point at the high star put the forearm 4-6 cm in the big drawn head, Joseph 204-206, Teo 37): the higher the point, the more the arm opens out to the side of the head
  if (kind === 'point') { const sh = A.pos(`${side}Arm`); const d = V(...arg).sub(sh).normalize(); d.addScaledVector(lat, 0.5 * max(1, hh / (A.height || 1) / 0.13) ** 1.5 * max(0, d.y)).normalize(); /* final pass: ** 1.5 (Teo's sleeve still 2.2 cm in his head, 37.0; Joseph unchanged) */ /* 17 Dec: opens out with the head's size (Teo's sleeve 3 cm in his big head, 37.0) */ return { p: sh.clone().addScaledVector(d, (A.arm || 0.4) * 0.92), n: V(0, -1, 0).addScaledVector(lat, -0.3).normalize(), f: d }; }
  if (kind === 'hush') { const p = A.pos('Hips').addScaledVector(fwd, (A.belly || 0.08) + 0.14 * (A.height || 1)).addScaledVector(lat, 0.06 * (A.height || 1)).add(V(0, 0.05 * (A.height || 1) - (arg || 0), 0)); return { p, n: V(0, -1, 0), f: fwd.clone() }; }
  // ep 64: a hand held out in the body's own frame (twinkle, paint, book, cupped moon, near / far, sunrise, wave, count). arg: { f, u, s (arm
  // lengths: forward, up, outward from this shoulder), n, fing: 'down'|'up'|'fwd'|'back'|'in'|'out' (palm normal / fingers), abs: [x, y, z] world
  // point instead }. Reach <= 0.9 of the measured arm; the hand never above shoulder + 0.15 m (PLAN-B 7); level / world points pass through
  if (kind === 'reach') { const a = arg || {}; const sh = A.pos(`${side}Arm`); const arm = A.arm || 0.4; const fw0 = fwd.clone(); fw0.y = 0; fw0.normalize(); const lt = lat.clone(); lt.y = 0; lt.normalize();
    let p = a.abs ? V(...a.abs) : sh.clone().addScaledVector(fw0, (a.f ?? 0.6) * arm).addScaledVector(up, (a.u ?? 0) * arm).addScaledVector(lt, (a.s ?? 0.1) * arm);
    const d = p.clone().sub(sh); const L = d.length(); if (!a.exact && L > 0.9 * arm) p = sh.clone().addScaledVector(d, 0.9 * arm / L); if (!a.free && !a.exact) p.y = min(p.y, sh.y + 0.15);
    const dirOf0 = (k) => (k === 'down' ? V(0, -1, 0) : k === 'up' ? V(0, 1, 0) : k === 'fwd' ? fw0.clone() : k === 'back' ? fw0.clone().negate() : k === 'in' ? lt.clone().negate() : k === 'out' ? lt.clone() : V(0, -1, 0));
    const dirOf = (k) => (k && typeof k === 'object' ? dirOf0(k.a).lerp(dirOf0(k.b), k.k).normalize() : dirOf0(k)); // { a, b, k }: a palm turning from one facing to another
    return { p, n: dirOf(a.n || 'down'), f: dirOf(a.fing || 'fwd') }; }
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
  const used = {};
  for (const [side, m] of SIDES) {
    const list = jobs.filter((j) => j.side === side && j.w > 1e-3); let g = rest;
    if (list.length) {
      let sum = 0, top = 0; const p = V(), n = V(), f = V(); let c = 0;
      for (const x of list) { const k = x.w * x.w; sum += k; top = max(top, x.w); p.addScaledVector(x.p, k); n.addScaledVector(x.n, k); f.addScaledVector(x.f, k); c += (x.curl ?? 0.3) * k; }
      p.multiplyScalar(1 / sum); n.normalize(); f.normalize(); c /= sum;
      const out = list.reduce((a, x) => max(a, x.elbowOut || 0), 0); // ep 61 fix 2: a job may ask for the elbow out to the side (hands low in front of a robe)
      const pole = A.pos(`${side}ForeArm`).sub(A.pos(`${side}Arm`)).normalize().add(A.dir(m * (0.35 + out), -0.25, -0.1));
      const holdW = list.reduce((a, x) => (x.kind === 'hold' ? max(a, x.w) : a), 0); const held = holdW > 1e-3;
      if (held) pole.lerp(A.dir(m * 0.12, -1, -0.55), min(1, holdW)); // v6b: a held hand: the elbow hangs down and a little back (never a sideways chicken wing), blended in with the hold
      const chain = [`${side}Arm`, `${side}ForeArm`, `${side}Hand`].map((b) => A.b[b]); const q0 = chain.map((b) => b.quaternion.clone()); // the arm before any IK (retries start from it)
      const solve = (pl) => { chain.forEach((b, i) => b.quaternion.copy(q0[i])); A.holder.updateMatrixWorld(true); reachPalm(A, side, m, p, n, f, top, pl);
        for (let it = 0; it < 3 && !held && top > 0.2 && A.body; it++) { const fc = forearmClear(A, side, m); if (fc.pen < 0.002) break; pl.addScaledVector(A.dir(m, 0, 0), 1.6 * min(1, fc.pen / 0.012)); reachPalm(A, side, m, p, n, f, top, pl); } };
      solve(pole.clone());
      // 17 Dec (last clipping pass: forearms 2-6 cm in the vest / tunic / robe while carrying, laying, pointing; a sleeve in the big head):
      // the same section test as the Lab's arm clearance, after the IK; the palm stays on its point, the ELBOW swings out (pole), the
      // farther the deeper, and the best of the tries is kept (never a shorter reach, never a damped swing)
      // (out, then down, back, and down-in: a hand holding something beside the body may need its elbow lower rather than wider)
      if (pen && !held && top > 0.05) { /* a held hand keeps its hanging elbow */ const d0 = pen(A, side); if (d0 > 0.004) { let best = { d: d0, pl: null }, last = null;
        const dirs = [A.dir(m, -0.15, 0), V(0, -1, 0), A.dir(0, -0.3, -1), A.dir(-m * 0.5, -1, 0), A.dir(0, -0.2, 1)]; // final pass: last, FORWARD (a forearm across the chest, the elbow against the front of the robe: Mary 28.9)
        out: for (const dv of dirs) for (const k of [0.8, 1.6, 3.0]) { const pl = pole.clone().addScaledVector(dv, k); solve(pl.clone()); last = pl; const d = pen(A, side); if (d < best.d - 1e-4) best = { d, pl }; if (d < 0.003) break out; }
        if (best.pl !== last) solve(best.pl ? best.pl.clone() : pole.clone()); } }
      g = rest + (c - rest) * top; const main = list.reduce((a, b) => (b.w > a.w ? b : a));
      used[side] = { name: main.prop || main.kind || 'touch', p: p.clone(), w: top, miss: palmAt(A, side).distanceTo(p), reach: p.distanceTo(A.pos(`${side}Arm`)) / (A.arm || 0.5) };
    }
    twistShare(A, side); gripAll(A, side, m, g);
  }
  A.holder.updateMatrixWorld(true);
  return used;
}
