// Episode 61 "Away in a Manger" v2: the three gifts (code-built, no files) and how they travel between hands and shelves (MOVE-14).
//   posy  : red / blue / white anemones, 0.25 m, ONE hand at the stems (Ama)
//   loaf  : round star-scored loaf, dia 0.18, TWO hands at its sides (Pip)
//   toy   : carved toy lamb, 0.16 x 0.12, TWO hands at its sides (Teo)
// Every prop has grip points in its own frame (origin = bottom centre, y up, +z forward). A prop is either resting (a fixed world
// pose) or held: one hand = fixed in that palm's frame (no sliding), two hands = centred between the two palms of the captured
// pose (the Lab's holdFrame), the palms then put on its sides by IK. Placing and picking are min-jerk paths between the held pose
// and the resting pose; the hands follow the object (their weight is 1 through the move, ramps in before a pick, out after a place).
// Pure functions of song time: the timeline is data, the world pose is computed from the posed bodies of this frame.
import * as THREE from 'three';
import { palmAt } from './Manger58Hands.js'; // read-only import: palm anchors of a rigged hand

const { PI, sin, cos, max, min } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
export const PETS_FLAGS = { toyGrip: true }; // v2b-pets: the palms ON the toy lamb's wool (P.palmAbs); false = draft-10 (an object so a probe can compare)
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
const mesh = (g, geo, mat, p = [0, 0, 0], s = null, r = null) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };

/** a posy of anemones: stems bound with a red thread, blooms on top (bottom of the stems at the origin, up = +y) */
function buildPosy() {
  const g = new THREE.Group(); g.name = 'manger61_posy';
  const stem = std('#3f8a3a', { roughness: 0.8 }); const thread = std('#c8283c'); const centre = std('#22202c', { roughness: 0.6 });
  const cols = ['#d8213a', '#2f4fb8', '#f4f1f8', '#d8213a', '#8a3fb5', '#f4f1f8', '#d8213a'];
  for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; const r = i ? 0.022 : 0; const top = 0.16 + (i % 3) * 0.012;
    const s = mesh(g, new THREE.CylinderGeometry(0.0035, 0.004, top, 6), stem, [r * cos(a) * 0.5, top / 2, r * sin(a) * 0.5], null, [r * sin(a) * 2.2, 0, -r * cos(a) * 2.2]); void s;
    const bx = r * cos(a) * 1.6, bz = r * sin(a) * 1.6, by = top + 0.008; const pet = std(cols[i], { roughness: 0.55, side: THREE.DoubleSide });
    for (let k = 0; k < 6; k++) { const b = k / 6 * 2 * PI + i; mesh(g, new THREE.SphereGeometry(0.016, 8, 6), pet, [bx + 0.013 * cos(b), by, bz + 0.013 * sin(b)], [1, 0.32, 0.7], [0, -b, 0]); }
    mesh(g, new THREE.SphereGeometry(0.008, 8, 6), centre, [bx, by + 0.004, bz]);
    for (let k = 0; k < 2; k++) mesh(g, new THREE.SphereGeometry(0.012, 6, 4), stem, [r * cos(a) * 1.2 + 0.01 * k, top * 0.6, r * sin(a) * 1.2], [0.4, 0.15, 1.3], [0, a + k, 0.4]);
  }
  mesh(g, new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10), thread, [0, 0.07, 0]);
  return { group: g, kind: 'posy', hands: 'one', h: 0.25, w: 0.06, gripY: 0.07, grip: { one: V(0, 0.07, 0) }, len: 0.25 };
}
/** a round loaf, scored with a six-point star (origin = bottom centre) */
function buildLoaf() {
  const g = new THREE.Group(); g.name = 'manger61_loaf'; const crust = std('#c98a4a', { roughness: 0.85 }); const crumb = std('#f2dcae', { roughness: 0.9 }); const flour = std('#f6efe2', { roughness: 0.95 });
  mesh(g, new THREE.SphereGeometry(0.09, 28, 16), crust, [0, 0.042, 0], [1, 0.55, 1]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI; mesh(g, new THREE.BoxGeometry(0.13, 0.006, 0.012), crumb, [0, 0.087, 0], null, [0, a, 0]); }
  for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 0.02 + (i % 5) * 0.012; mesh(g, new THREE.SphereGeometry(0.004, 5, 4), flour, [r * cos(a), 0.083 - r * r * 1.5, r * sin(a)]); }
  // 17 Dec (final pass, gate: Pip's left hand 2-3.8 cm in the loaf and her right forearm 1.6-3 cm in her vest, 10-150 s): held centred
  // between the palms and pushed out for two forearms, the loaf sat 1.25-1.55 arm lengths from her shoulders, 12 cm to her right (her
  // arm is 0.29 m): the left palm stopped 9-13 cm short and the right forearm folded into her vest. Now it is held as the toy: the
  // forearms from the sides (gap 1.5 cm), carried at least 45 % of the way from hips to shoulders, and on her midline (centre)
  return { group: g, kind: 'loaf', hands: 'both', h: 0.09, w: 0.18, d: 0.18, gap: 0.015, liftK: 0.45, centre: 1, leftOff: -0.012, round: true, gripY: 0.045, len: 0.18, grip: { one: V(0, 0.045, 0) } };
}
/** a carved wooden toy lamb (origin = bottom centre, +z = its nose) */
function buildToy() {
  const g = new THREE.Group(); g.name = 'manger61_toy'; const wood = std('#efe3cc', { roughness: 0.7 }); const dark = std('#6b4a32', { roughness: 0.7 }); const wool = std('#fbf7ee', { roughness: 0.95 });
  mesh(g, new THREE.SphereGeometry(0.06, 20, 14), wool, [0, 0.07, -0.005], [1, 0.8, 1.25]);
  for (let i = 0; i < 9; i++) mesh(g, new THREE.SphereGeometry(0.022, 8, 6), wool, [0.04 * cos(i * 2.1), 0.1 + 0.01 * sin(i), -0.04 + i * 0.01]);
  mesh(g, new THREE.SphereGeometry(0.03, 14, 10), wood, [0, 0.105, 0.07], [0.85, 0.9, 1.1]);
  for (const s of [-1, 1]) { mesh(g, new THREE.SphereGeometry(0.012, 8, 6), wood, [s * 0.028, 0.115, 0.06], [1.6, 0.5, 0.8], [0, 0, s * 0.5]); mesh(g, new THREE.SphereGeometry(0.004, 6, 4), dark, [s * 0.014, 0.112, 0.095]); }
  for (const [x, z] of [[-0.025, 0.04], [0.025, 0.04], [-0.025, -0.05], [0.025, -0.05]]) mesh(g, new THREE.CylinderGeometry(0.008, 0.009, 0.035, 8), wood, [x, 0.0175, z]);
  // gap 0.015 (17 Dec): the palms hold its flanks, the forearms come from the sides; the default room for two forearms between it and
  // the tunic put it 13 cm beyond the toddler's reach in the carry (palms 8-13 cm off it, 41-43 s); liftK 0.7: carried at least 70 % of
  // the way from hips to shoulders (in front of his chest, not his round tummy: his straight short arms ran along his tunic's sides);
  // palmOut 0.8: the palms 0.8 hand radius off its flanks, fingersFwd 0.8: the fingers more along it (the forearms lay 2-2.9 cm in its wool)
  return { group: g, kind: 'toy', hands: 'both', h: 0.13, w: 0.12, d: 0.16, gap: 0.015, liftK: 0.7, bodyFwd: [[35.85, 38.6, 'spine'], [82.8, 86.2]], /* only where he swaps hands (the Spine1 forward: his right hand came across through his tunic, 36-38) and where his idle turns his whole body 60-70 deg from his heading (elsewhere the chest's turn before the look layer misleads it: 18-28 s) */ palmOut: 0.8, palmAbs: 0.010, fingersIn: 0.3 /* v2b-pets: anchor 1 cm off the wool = the palm skin just pressing it (swept 0.005-0.012 / 0-0.6) */, fingersFwd: 0.8, gripY: 0.07, len: 0.16, grip: { one: V(0, 0.07, -0.01) } };
}
export function buildGifts() { return { posy: buildPosy(), loaf: buildLoaf(), toy: buildToy() }; }

/** two-hand held frame from the palms (as HumanLab.holdFrame): centred between them, width axis along palm-to-palm, facing the body */
export function holdFrame(A, P) {
  const Lp = palmAt(A, 'Left'), Rp = palmAt(A, 'Right'); const C = Lp.clone().add(Rp).multiplyScalar(0.5); const a = Rp.clone().sub(Lp); a.y = 0;
  if (a.lengthSq() < 1e-6) a.copy(A.dir(-1, 0, 0)); a.normalize(); const fwd = a.clone().cross(V(0, 1, 0)); if (fwd.dot(A.dir(0, 0, 1)) < 0) fwd.negate();
  return { pos: V(C.x, C.y - P.gripY, C.z), yaw: Math.atan2(fwd.x, fwd.z) };
}
/** one-hand held frame: the stems across the fist (palm normal x finger direction), blooms up; the grip point sits in the fist */
export function fistFrame(A, side, P) {
  const hq = A.b[`${side}Hand`].getWorldQuaternion(new THREE.Quaternion()); const def = A.palm[side];
  const f = def.f.clone().applyQuaternion(hq).normalize(), n = def.n.clone().applyQuaternion(hq).normalize(); let up = f.clone().cross(n).normalize(); if (up.y < 0) up.negate();
  const wide = (P.w || 0) > 0.08; // ep 61 fix 2 (gate 17 Dec: Teo's hand 4.4 cm in the toy lamb held in one hand, 33-39 s): a wide object sits ON the palm (its half-width out along the palm normal), only thin stems go into the fist
  // (the wide case is handled in GiftTracks.heldPose: held in front of the body, the palm put on its outer flank by IK)
  const c = palmAt(A, side).addScaledVector(n, 0.016 * (A.height || 1)).addScaledVector(f, 0.02 * (A.height || 1)); // into the curled fingers
  if (wide) { const away = palmAt(A, side).sub(A.pos('Spine2')); away.y = 0; if (away.lengthSq() > 1e-6) c.addScaledVector(away.normalize(), P.w / 2 + 0.02); } // held at its side, the body of it outside the hand (away from the body: a palm-side offset put it in his tunic)
  // final pass (gate: Ama's tunic 2 cm into the posy's blooms as she rose from picking it, 6.07): the stems tip away from the body
  // about the fist (the grip does not move) when the blooms would be inside the measured front of the clothes
  if (!wide && (P._tiltW ?? 0) > 0) { const fwd = bodyFwdOf(A); const d = up.dot(fwd); if (d < 0.15) { const ax = up.clone().cross(fwd); if (ax.lengthSq() > 1e-6) up.applyAxisAngle(ax.normalize(), (Math.asin(Math.min(1, 0.15)) - Math.asin(Math.max(-1, d))) * P._tiltW); } } // as it is lifted (and 0.6 s after), the blooms do not lean back toward the holder (they leaned 30 deg back into her tunic as she rose, 6.07)
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up); const pos = c.clone().sub(P.grip.one.clone().applyQuaternion(q));
  return { pos, quat: q };
}
/** a two-hand object is kept in front of its holder's body: its back face clears the measured front of the body at its height
 *  (A.rows: [y cm rel. hips, halfX, front, back] cm) by 2 cm; the palms then follow it (the carry pose's arms reach a little forward) */
export function clearBody(A, pos, P, gap = null) { // gap: the room between the object and the clothes (default: room for two forearms)
  const rows = A.rows; if (!rows?.length) return pos; const bw = !P.bodyFwd ? 0 : P.bodyFwd === true ? 1 : P.bodyFwd.reduce((m, [a, b]) => max(m, mj((P._t - a) / 0.4) * (1 - mj((P._t - b + 0.4) / 0.4))), 0); const plain = Array.isArray(P.bodyFwd) && P.bodyFwd.some(([a, b, k]) => k === 'spine' && P._t >= a && P._t <= b); const fwd = bw > 0 ? (plain ? A.dir(0, 0, 1).setY(0).normalize().lerp(bodyFwd(A), bw).normalize() : turnedFwd(A, bw)) : A.dir(0, 0, 1); fwd.y = 0; fwd.normalize(); const h = A.pos('Hips');
  const yc = (pos.y + (P.gripY || 0) - h.y) * 100; const b = max(0, min(rows.length - 1, (yc - rows[0][0]) / 5)); const i = Math.floor(b), j = min(rows.length - 1, i + 1); const front = (rows[i][2] + (rows[j][2] - rows[i][2]) * (b - i)) / 100;
  // fix (gate draft 1: the toy / loaf 10 cm in the tunic / vest, the hands and sleeves with it): the rows are measured standing, so the
  // clothes' front follows the posed spine line at that height; and there is room for the forearms between the object and the body
  const y = pos.y + (P.gripY || 0); const chain = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck'].filter((n) => A.b[n]).map((n) => A.pos(n)); let lean = 0;
  for (let k = 1; k < chain.length; k++) if (y <= chain[k].y || k === chain.length - 1) { const u = max(0, min(1.2, (y - chain[k - 1].y) / max(1e-3, chain[k].y - chain[k - 1].y))); lean = chain[k - 1].clone().lerp(chain[k], u).sub(h).dot(fwd); break; }
  const along = pos.clone().sub(h).dot(fwd); const need = front + lean + (P.d || P.w || 0.12) / 2 + (gap ?? 0.04 + (A.sleeveR || 0.04) + (A.handR || 0.02) * 0.5); // fix 2: 4 cm (was 2): the forearms that hold it still met the vest / tunic (Pip 110, Teo 84: 3-6 cm)
  if (along < need) pos.addScaledVector(fwd, need - along); return pos;
}
/** 17 Dec (final pass, gate: Teo's right forearm 2.3-4 cm across his tunic and his left forearm 3 cm in the toy, 83.3-85.2 s): the
 *  captured idle turns his whole body 60 deg to his right and back (hips yaw 108-117 against his heading of 173), while the toy was
 *  kept in front of his HEADING: his arms reached round his side to it. With bodyFwd the object is kept in front of the body's own
 *  middle (the Spine1 bone's forward, level), so it turns with him */
export function bodyFwd(A) { const k = A.b.Spine1 ? 'Spine1' : 'Hips'; const q = A.b[k].getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ[k].clone().invert()); const f = V(0, 0, 1).applyQuaternion(q); f.y = 0; return f.lengthSq() > 1e-6 ? f.normalize() : A.dir(0, 0, 1); }
const bodyFwdOf = (A) => bodyFwd(A);
/** the heading's forward, turned toward the body's own only when the body has turned well away from its heading (> 35 deg, fully past
 *  55 deg: Teo's idle turns 60 deg at 84 s); for small differences the heading is kept (the plain Spine1 forward put Teo's toy closer to
 *  his tunic in the ordinary carry, 18-28 / 110-116) */
function turnedFwd(A, kw = 1) { const h = A.dir(0, 0, 1); h.y = 0; h.normalize(); const k = A.b.Spine2 ? 'Spine2' : 'Hips'; const l = V(1, 0, 0).applyQuaternion(A.b[k].getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ[k].clone().invert())); const b = V(-l.z, 0, l.x); if (b.lengthSq() < 1e-6) return h; b.normalize(); /* the chest's own facing, from its side axis (robust in a bow) */ const ang = Math.acos(Math.max(-1, Math.min(1, h.dot(b)))); const w = Math.max(0, Math.min(1, (ang - 35 * PI / 180) / (20 * PI / 180))) * kw; return h.lerp(b, w).normalize(); }
/** a wide object (the toy lamb) held in one hand: carried by its flank in front of the body (see heldPose) */
const oneWide = (P, key) => key.hand !== 'both' && (P.w || 0) > 0.08;
const restQuat = (yawDeg, tiltDeg = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltDeg * PI / 180, yawDeg * PI / 180, 0, 'YXZ'));

/** the gift timelines (song seconds). keys: { t, rest: [x, y, z, yawDeg, tiltDeg] } | { t, held: who, hand: 'Left'|'Right'|'both' };
 *  a held key after a rest key is a PICK at t (hands in before t, object lifts after); a rest key after a held key is a PLACE at t
 *  (object travels to the rest pose over `move` s before t, hands leave after t). */
export class GiftTracks {
  constructor(props, tracks, move = 0.8) { this.props = props; this.tracks = tracks; this.move = move; }
  /** state of a prop at t: { mode: 'rest'|'held'|'pick'|'place', key, prev, next, k } */
  state(id, t) {
    const K = this.tracks[id]; let i = 0; while (i + 1 < K.length && K[i + 1].t <= t) i++; const cur = K[i], nxt = K[i + 1];
    if (cur.rest && nxt?.held && t > nxt.t - 0.7) return { mode: 'reach', rest: cur, held: nxt, w: mj((t - (nxt.t - 0.7)) / 0.7), away: 1 - mj((t - (nxt.t - 0.7)) / 0.6) };
    if (cur.held && i > 0 && K[i - 1].rest && t < cur.t + this.move) return { mode: 'pick', rest: K[i - 1], held: cur, k: mj((t - cur.t) / this.move), w: 1 };
    if (cur.held && nxt?.rest && t > nxt.t - this.move) return { mode: 'place', rest: nxt, held: cur, k: mj((t - (nxt.t - this.move)) / this.move), w: 1 };
    // 17 Dec (last clipping pass: Pip's hands and forearms 4-5 cm in the loaf just after she set it down, 155.0): the hands first slide
    // off it, out and up, at full weight (0.35 s), stay clear while the captured reach of the set-down ends (to 0.9 s), then let go (0.5 s)
    if (cur.rest && i > 0 && K[i - 1].held && t < cur.t + 1.4) return { mode: 'leave', rest: cur, held: K[i - 1], w: 1 - mj((t - cur.t - 0.9) / 0.5), away: mj((t - cur.t) / 0.35) };
    if (cur.held && i > 0 && K[i - 1].held && t < cur.t + 1.0) return { mode: 'swap', from: K[i - 1], held: cur, k: mj((t - cur.t) / 1.0), w: 1 }; // the other hand takes it (fix 2: over 1.0 s, was 0.5)
    if (cur.held) return { mode: 'held', held: cur, w: 1 };
    return { mode: 'rest', rest: cur, w: 0 };
  }
  /** the held pose (from the holder's posed palms) of a prop */
  heldPose(P, key, actors) {
    const A = actors[key.held]; if (key.hand === 'both') { const f = holdFrame(A, P); if (P.liftK) { const hy = A.pos('Hips').y; f.pos.y = Math.max(f.pos.y, hy + P.liftK * (A.pos('LeftArm').y - hy) - P.gripY); f.pos.y = Math.min(f.pos.y, A.headPoint().y - A.headHalf * 1.1 - 0.04 - P.h - (A.sleeveR || 0.04)); /* ...and its top (with the forearms on it) below the chin when he bows (his forearm 10 cm in his head, 110 s) */ } clearBody(A, f.pos, P, P.gap);
      if (P.centre) { const lat = A.dir(1, 0, 0); lat.y = 0; lat.normalize(); const mid = A.pos('LeftArm').add(A.pos('RightArm')).multiplyScalar(0.5); f.pos.addScaledVector(lat, -f.pos.clone().sub(mid).dot(lat) * P.centre + (P.leftOff || 0)); } // on the holder's midline (both palms reach)
      return { pos: f.pos, quat: restQuat(f.yaw / PI * 180) }; }
    // 17 Dec (last clipping pass: Teo's left hand 4.6 cm in the toy lamb held in one hand, 36-39.9 s; seating it on the palm put it in
    // his thigh instead): a WIDE object in one hand is held upright in front of the body where the captured hand is, facing the way the
    // child faces, and the palm is put on its outer flank by IK (oneWide in place()), as one hand of the two-hand hold
    if (oneWide(P, key)) { const fw = A.dir(0, 0, 1); const m = key.hand === 'Left' ? 1 : -1; const pos = palmAt(A, key.hand).addScaledVector(A.dir(-m, 0, 0), P.w / 2 + 0.004); pos.y = Math.min(pos.y, A.pos('Hips').y + 0.07 * (A.height || 1)) - (P.gripY || 0); // low, the arm long (a bent arm brought the forearm under Teo's bowed chin)
      clearBody(A, pos, P, 0.015);
      // 17 Dec (last 14, gate: Teo's left hand 4.4 cm through the toy, 36.0-36.3): where his captured left arm swings out wide (35.9-36.3,
      // as his right arm points at the star) the toy, kept low and in front of his round tunic, ran 1.2-1.4 arm lengths from his shoulder:
      // his palm could not reach its flank and lay on and in its wool. Only there, it is drawn back toward the shoulder until its flank
      // grip is within 1.25 arm lengths (swept 1.08-1.35 on 35.5-36.6: 1.25 with the palm 1.4 hand radii off the flank (gripOf) was the
      // only clean pair; tighter pulled the toy into his tunic at 33.4), so the hand stays on it
      { const sh = A.pos(`${key.hand}Arm`); const lat = A.dir(m, 0, 0); lat.y = 0; lat.normalize(); const g = pos.clone().add(V(0, P.gripY || 0, 0)).addScaledVector(lat, P.w / 2 + 0.004 + (A.handR || 0.02) * 0.9); const d = g.sub(sh); const most = 1.25 * (A.arm || 0.4); const L = d.length(); if (L > most) pos.addScaledVector(d, -(L - most) / L); }
      return { pos, quat: restQuat(Math.atan2(fw.x, fw.z) / PI * 180 + m * 28) }; } // its nose turned 28 deg out: the back end away from the holding forearm
    return fistFrame(A, key.hand, P);
  }
  restPose(key) { const r = key.rest; return { pos: V(r[0], r[1], r[2]), quat: restQuat(r[3] || 0, r[4] || 0) }; }
  /** place every prop for t (after the bodies are posed, before the hand IK); returns hand jobs { who, side, p, n, f, w, curl, prop } */
  place(t, actors) {
    const jobs = [];
    for (const [id, P] of Object.entries(this.props)) {
      const S = this.state(id, t); let pose; P._t = t; P._tiltW = S.mode === 'pick' ? 1 : S.mode === 'held' && S.held.hand !== 'both' ? 1 - mj((t - S.held.t - this.move) / 0.6) : 0;
      if (S.mode === 'rest') pose = this.restPose(S.rest);
      else if (S.mode === 'reach' || S.mode === 'leave') pose = this.restPose(S.rest);
      else if (S.mode === 'held') pose = this.heldPose(P, S.held, actors);
      else if (S.mode === 'swap') { const a = this.heldPose(P, S.from, actors), b = this.heldPose(P, S.held, actors); pose = { pos: a.pos.lerp(b.pos, S.k), quat: a.quat.slerp(b.quat, S.k) }; }
      else { const a = this.restPose(S.rest), b = this.heldPose(P, S.held, actors); const k = S.mode === 'pick' ? S.k : 1 - S.k; // k: 0 rest .. 1 held
        // 17 Dec (final pass, gate: Pip's left hand 3.8-6.9 cm in the loaf as she lifts it, 9.9-10.2 s): the round loaf turned 180 deg
        // between the basket and her hands, so half-way its grip sides faced front and back and the far palm reached through it. A round
        // loaf looks the same turned half a turn: it takes the nearer of the two held yaws (no spin)
        if (P.round && a.quat.angleTo(b.quat) > PI / 2) b.quat.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), PI));
        const lift = sin(PI * k) * 0.04; pose = { pos: a.pos.clone().lerp(b.pos, k).add(V(0, lift, 0)), quat: a.quat.clone().slerp(b.quat, k) }; }
      P.group.position.copy(pose.pos); P.group.quaternion.copy(pose.quat); P.group.updateMatrixWorld(true); P.t = t;
      if (S.mode === 'rest' || S.w <= 1e-3) continue;
      if (S.mode === 'held' && S.held.hand !== 'both' && !oneWide(P, S.held)) continue; // fixed in the palm: the hand leads, refit() re-seats it after the arm layers
      const key = S.held; const sides = key.hand === 'both' ? ['Left', 'Right'] : [key.hand];
      for (const side of sides) { const g = this.gripOf(P, side, actors[key.held], key.hand !== 'both', S.mode, S.mode === 'place' ? S.k : S.mode === 'leave' ? 1 : 0);
        // fix 2 (gate 17 Dec: Teo's right forearm 7.9 cm across his tunic at 39.7): in a swap the hand that did not hold it comes in only as the object reaches the middle
        const w = S.mode === 'swap' && S.from.hand !== 'both' && side !== S.from.hand ? S.w * mj((S.k - 0.35) / 0.65) : S.w;
        // final pass (gate: Teo's right hand 2.3 cm through his tunic as it came across to the toy, 38.09): the incoming hand arrives from in front of the body
        if (S.mode === 'swap' && S.from.hand !== 'both' && side !== S.from.hand) g.p.addScaledVector(bodyFwd(actors[key.held]), 0.07 * (1 - mj((S.k - 0.35) / 0.5)));
        if (S.away) { if (!oneWide(P, key)) g.p.addScaledVector(g.n, -0.08 * S.away); g.p.add(V(0, (oneWide(P, key) ? 0.07 : 0.04) * S.away, 0)); } // one hand beside a wide object (Teo's toy at his head): straight up // off its side and up (leave), or coming in from there (reach)
        jobs.push({ who: key.held, side, ...g, w, curl: key.hand !== 'both' && !oneWide(P, key) ? 0.85 : 0.35, prop: id }); }
    }
    return jobs;
  }
  /** after every arm layer: a one-hand prop that is simply held is re-seated in its palm (the object never lags or slides) */
  refit(t, actors) {
    for (const [id, P] of Object.entries(this.props)) { const S = this.state(id, t); if (S.mode !== 'held' || S.held.hand === 'both' || oneWide(P, S.held)) continue;
      const pose = this.heldPose(P, S.held, actors); P.group.position.copy(pose.pos); P.group.quaternion.copy(pose.quat); P.group.updateMatrixWorld(true); }
  }
  /** a hand's grip on a prop in world space: point (palm anchor), palm normal (into the object), fingers direction */
  gripOf(P, side, A, one = P.hands === 'one', mode = '', down = 0) { // down: 0..1 as a one-hand wide object is set down (place k; leave 1)
    const M = P.group.matrixWorld; const X = V(1, 0, 0).transformDirection(M), Y = V(0, 1, 0).transformDirection(M), Z = V(0, 0, 1).transformDirection(M); const one0 = one;
    if (one && (P.w || 0) > 0.08) one = false; // fix 2: a wide object (the toy lamb) held in one hand is gripped at its side, not at its centre (Teo's hand was 5.7 cm in it, 33 s)
    if (one) { const p = P.grip.one.clone().applyMatrix4(M); const toBody = A.pos('Spine2').sub(p); toBody.addScaledVector(Y, -toBody.dot(Y)); const n = toBody.lengthSq() > 1e-6 ? toBody.normalize().negate() : Z.clone();
      const f = Y.clone().cross(n).normalize(); return { p: p.addScaledVector(n, -0.016 * (A.height || 1)), n, f }; } // palm on the near side of the stems, fingers round them
    // 17 Dec (last clipping pass: Teo's right hand 2-4 cm in the toy and Pip's left hand 3-5 cm in the loaf in 0.05 s blips, 36-181 s):
    // the side was taken from where the captured palm happened to be, so a palm drifting past the object's middle flipped its grip to
    // the far side THROUGH the object for a frame. The side is now the holder's own: the left hand on the side toward the holder's left.
    // 17 Dec (last 14, gate: Teo's left hand and forearm 4.2-4.4 cm through the toy for one in-between frame, 36.30 and 197.70): the
    // shoulder rule flipped the palm from one flank to the other in a single frame whenever his shoulder crossed the toy's middle while
    // he simply carried it (36.3: the hand jumped 19 cm through it). While it is CARRIED in one hand (held, or a hand swap) the palm stays
    // on the flank toward that hand's side of the body (the same flank as in the two-hand hold, and the one heldPose puts it on); only the
    // set-down / let-go (place, leave) take the flank toward the shoulder, and the toy's shelf yaw is chosen so the two agree (SHELF.toy)
    const carried = mode === 'held' || mode === 'swap';
    const c = V(0, P.gripY, one0 && (P.w || 0) > 0.08 ? 0.035 : 0).applyMatrix4(M); const s = one0 && (P.w || 0) > 0.08 && carried ? (Math.sign(A.dir(1, 0, 0).dot(X)) || 1) * (side === 'Left' ? 1 : -1) : one0 && (P.w || 0) > 0.08 ? (Math.sign(A.pos(`${side}Arm`).sub(c).dot(X)) || 1) /* one hand on a wide object: on its flank toward that shoulder (it may be set down beside him) */ : (Math.sign(A.dir(1, 0, 0).dot(X)) || 1) * (side === 'Left' ? 1 : -1); const out = X.clone().multiplyScalar(s);
    const wide1 = one0 && (P.w || 0) > 0.08; // one hand on a wide object: fingers more along it, the wrist off its wool (Teo's forearm 2-3 cm in the toy's back, 35-36); 17 Dec (last 14): the palm 1.4 hand radii off the flank (was 0.9: his forearm 2-3 cm in its wool where he holds it at full reach, 36.0-36.2)
    // v2b-pets (user draft-10: "not even touching the pet ... looks like flying"; measured: the palm anchor, which is ON the palm's skin
    // (Manger58Hands.rigHands), sat handR x 0.8-1.4 = 3.7-6.6 cm off the toy's wool): with P.palmAbs the palm lies on the wool, that many m off
    const off = P.palmAbs != null && PETS_FLAGS.toyGrip ? P.palmAbs : 0.004 + (A.handR || 0.02) * (wide1 ? 1.4 : P.palmOut ?? 0.4);
    return { p: c.clone().addScaledVector(out, P.w / 2 + off).add(V(0, wide1 ? 0.025 * down : 0, 0)), /* ...and the palm 2.5 cm higher on it (his hand's heel 1.6 cm in the plank's edge, 197.87) */ n: out.clone().negate(), f: Z.clone().multiplyScalar(wide1 ? 0.8 : P.fingersFwd ?? 0.45).add(V(0, wide1 ? -0.6 + 0.4 * down : -0.85, 0)).addScaledVector(out, -(P.palmAbs != null && PETS_FLAGS.toyGrip ? P.fingersIn ?? 0 : 0)).normalize() /* v2b-pets: fingersIn, the fingers round its flank and the wrist cocked back off it (the forearm, thicker than the palm, lay in the wool with the palm flat on it) */ /* 17 Dec (last 14, gate: Teo's fingertips 1.7 cm in the west shelf's plank as he set the toy on it, 197.87): as it is set down the fingers turn level along its flank (not down past its base) */ };
  }
  /** the held windows (song seconds) of each prop, per holder: for the contact manifest and the grip check */
  windows() {
    const out = []; for (const [id, K] of Object.entries(this.tracks)) for (let i = 0; i < K.length; i++) if (K[i].held) { const a = K[i].t - 0.7, b = K[i + 1] ? K[i + 1].t + 1.4 : 1e4; /* 17 Dec: + 1.4, the hands leave over 1.4 s */ out.push({ id, who: K[i].held, hand: K[i].hand, from: a, to: b, pickAt: K[i].t, placeAt: K[i + 1]?.t ?? null }); }
    return out;
  }
}
