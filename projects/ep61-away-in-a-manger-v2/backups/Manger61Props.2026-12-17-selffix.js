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
  return { group: g, kind: 'loaf', hands: 'both', h: 0.09, w: 0.18, d: 0.18, gripY: 0.045, len: 0.18, grip: { one: V(0, 0.045, 0) } };
}
/** a carved wooden toy lamb (origin = bottom centre, +z = its nose) */
function buildToy() {
  const g = new THREE.Group(); g.name = 'manger61_toy'; const wood = std('#efe3cc', { roughness: 0.7 }); const dark = std('#6b4a32', { roughness: 0.7 }); const wool = std('#fbf7ee', { roughness: 0.95 });
  mesh(g, new THREE.SphereGeometry(0.06, 20, 14), wool, [0, 0.07, -0.005], [1, 0.8, 1.25]);
  for (let i = 0; i < 9; i++) mesh(g, new THREE.SphereGeometry(0.022, 8, 6), wool, [0.04 * cos(i * 2.1), 0.1 + 0.01 * sin(i), -0.04 + i * 0.01]);
  mesh(g, new THREE.SphereGeometry(0.03, 14, 10), wood, [0, 0.105, 0.07], [0.85, 0.9, 1.1]);
  for (const s of [-1, 1]) { mesh(g, new THREE.SphereGeometry(0.012, 8, 6), wood, [s * 0.028, 0.115, 0.06], [1.6, 0.5, 0.8], [0, 0, s * 0.5]); mesh(g, new THREE.SphereGeometry(0.004, 6, 4), dark, [s * 0.014, 0.112, 0.095]); }
  for (const [x, z] of [[-0.025, 0.04], [0.025, 0.04], [-0.025, -0.05], [0.025, -0.05]]) mesh(g, new THREE.CylinderGeometry(0.008, 0.009, 0.035, 8), wood, [x, 0.0175, z]);
  return { group: g, kind: 'toy', hands: 'both', h: 0.13, w: 0.12, d: 0.16, gripY: 0.07, len: 0.16, grip: { one: V(0, 0.07, -0.01) } };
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
  const c = palmAt(A, side).addScaledVector(n, 0.016 * (A.height || 1)).addScaledVector(f, 0.02 * (A.height || 1)); // into the curled fingers
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), up); const pos = c.clone().sub(P.grip.one.clone().applyQuaternion(q));
  return { pos, quat: q };
}
/** a two-hand object is kept in front of its holder's body: its back face clears the measured front of the body at its height
 *  (A.rows: [y cm rel. hips, halfX, front, back] cm) by 2 cm; the palms then follow it (the carry pose's arms reach a little forward) */
export function clearBody(A, pos, P) {
  const rows = A.rows; if (!rows?.length) return pos; const fwd = A.dir(0, 0, 1); fwd.y = 0; fwd.normalize(); const h = A.pos('Hips');
  const yc = (pos.y + (P.gripY || 0) - h.y) * 100; const b = max(0, min(rows.length - 1, (yc - rows[0][0]) / 5)); const i = Math.floor(b), j = min(rows.length - 1, i + 1); const front = (rows[i][2] + (rows[j][2] - rows[i][2]) * (b - i)) / 100;
  // fix (gate draft 1: the toy / loaf 10 cm in the tunic / vest, the hands and sleeves with it): the rows are measured standing, so the
  // clothes' front follows the posed spine line at that height; and there is room for the forearms between the object and the body
  const y = pos.y + (P.gripY || 0); const chain = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck'].filter((n) => A.b[n]).map((n) => A.pos(n)); let lean = 0;
  for (let k = 1; k < chain.length; k++) if (y <= chain[k].y || k === chain.length - 1) { const u = max(0, min(1.2, (y - chain[k - 1].y) / max(1e-3, chain[k].y - chain[k - 1].y))); lean = chain[k - 1].clone().lerp(chain[k], u).sub(h).dot(fwd); break; }
  const along = pos.clone().sub(h).dot(fwd); const need = front + lean + (P.d || P.w || 0.12) / 2 + 0.02 + (A.sleeveR || 0.04) + (A.handR || 0.02) * 0.5;
  if (along < need) pos.addScaledVector(fwd, need - along); return pos;
}
const restQuat = (yawDeg, tiltDeg = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltDeg * PI / 180, yawDeg * PI / 180, 0, 'YXZ'));

/** the gift timelines (song seconds). keys: { t, rest: [x, y, z, yawDeg, tiltDeg] } | { t, held: who, hand: 'Left'|'Right'|'both' };
 *  a held key after a rest key is a PICK at t (hands in before t, object lifts after); a rest key after a held key is a PLACE at t
 *  (object travels to the rest pose over `move` s before t, hands leave after t). */
export class GiftTracks {
  constructor(props, tracks, move = 0.8) { this.props = props; this.tracks = tracks; this.move = move; }
  /** state of a prop at t: { mode: 'rest'|'held'|'pick'|'place', key, prev, next, k } */
  state(id, t) {
    const K = this.tracks[id]; let i = 0; while (i + 1 < K.length && K[i + 1].t <= t) i++; const cur = K[i], nxt = K[i + 1];
    if (cur.rest && nxt?.held && t > nxt.t - 0.7) return { mode: 'reach', rest: cur, held: nxt, w: mj((t - (nxt.t - 0.7)) / 0.7) }; // hands come to the resting object
    if (cur.held && i > 0 && K[i - 1].rest && t < cur.t + this.move) return { mode: 'pick', rest: K[i - 1], held: cur, k: mj((t - cur.t) / this.move), w: 1 };
    if (cur.held && nxt?.rest && t > nxt.t - this.move) return { mode: 'place', rest: nxt, held: cur, k: mj((t - (nxt.t - this.move)) / this.move), w: 1 };
    if (cur.rest && i > 0 && K[i - 1].held && t < cur.t + 0.6) return { mode: 'leave', rest: cur, held: K[i - 1], w: 1 - mj((t - cur.t) / 0.6) };
    if (cur.held && i > 0 && K[i - 1].held && t < cur.t + 0.5) return { mode: 'swap', from: K[i - 1], held: cur, k: mj((t - cur.t) / 0.5), w: 1 }; // the other hand takes it
    if (cur.held) return { mode: 'held', held: cur, w: 1 };
    return { mode: 'rest', rest: cur, w: 0 };
  }
  /** the held pose (from the holder's posed palms) of a prop */
  heldPose(P, key, actors) {
    const A = actors[key.held]; if (key.hand === 'both') { const f = holdFrame(A, P); clearBody(A, f.pos, P); return { pos: f.pos, quat: restQuat(f.yaw / PI * 180) }; }
    return fistFrame(A, key.hand, P);
  }
  restPose(key) { const r = key.rest; return { pos: V(r[0], r[1], r[2]), quat: restQuat(r[3] || 0, r[4] || 0) }; }
  /** place every prop for t (after the bodies are posed, before the hand IK); returns hand jobs { who, side, p, n, f, w, curl, prop } */
  place(t, actors) {
    const jobs = [];
    for (const [id, P] of Object.entries(this.props)) {
      const S = this.state(id, t); let pose;
      if (S.mode === 'rest') pose = this.restPose(S.rest);
      else if (S.mode === 'reach' || S.mode === 'leave') pose = this.restPose(S.rest);
      else if (S.mode === 'held') pose = this.heldPose(P, S.held, actors);
      else if (S.mode === 'swap') { const a = this.heldPose(P, S.from, actors), b = this.heldPose(P, S.held, actors); pose = { pos: a.pos.lerp(b.pos, S.k), quat: a.quat.slerp(b.quat, S.k) }; }
      else { const a = this.restPose(S.rest), b = this.heldPose(P, S.held, actors); const k = S.mode === 'pick' ? S.k : 1 - S.k; // k: 0 rest .. 1 held
        const lift = sin(PI * k) * 0.04; pose = { pos: a.pos.clone().lerp(b.pos, k).add(V(0, lift, 0)), quat: a.quat.clone().slerp(b.quat, k) }; }
      P.group.position.copy(pose.pos); P.group.quaternion.copy(pose.quat); P.group.updateMatrixWorld(true); P.t = t;
      if (S.mode === 'rest' || S.w <= 1e-3) continue;
      if (S.mode === 'held' && S.held.hand !== 'both') continue; // fixed in the palm: the hand leads, refit() re-seats it after the arm layers
      const key = S.held; const sides = key.hand === 'both' ? ['Left', 'Right'] : [key.hand];
      for (const side of sides) { const g = this.gripOf(P, side, actors[key.held], key.hand !== 'both'); jobs.push({ who: key.held, side, ...g, w: S.w, curl: key.hand !== 'both' ? 0.85 : 0.35, prop: id }); }
    }
    return jobs;
  }
  /** after every arm layer: a one-hand prop that is simply held is re-seated in its palm (the object never lags or slides) */
  refit(t, actors) {
    for (const [id, P] of Object.entries(this.props)) { const S = this.state(id, t); if (S.mode !== 'held' || S.held.hand === 'both') continue;
      const pose = this.heldPose(P, S.held, actors); P.group.position.copy(pose.pos); P.group.quaternion.copy(pose.quat); P.group.updateMatrixWorld(true); }
  }
  /** a hand's grip on a prop in world space: point (palm anchor), palm normal (into the object), fingers direction */
  gripOf(P, side, A, one = P.hands === 'one') {
    const M = P.group.matrixWorld; const X = V(1, 0, 0).transformDirection(M), Y = V(0, 1, 0).transformDirection(M), Z = V(0, 0, 1).transformDirection(M);
    if (one) { const p = P.grip.one.clone().applyMatrix4(M); const toBody = A.pos('Spine2').sub(p); toBody.addScaledVector(Y, -toBody.dot(Y)); const n = toBody.lengthSq() > 1e-6 ? toBody.normalize().negate() : Z.clone();
      const f = Y.clone().cross(n).normalize(); return { p: p.addScaledVector(n, -0.016 * (A.height || 1)), n, f }; } // palm on the near side of the stems, fingers round them
    const c = V(0, P.gripY, 0).applyMatrix4(M); const s = Math.sign(palmAt(A, side).sub(c).dot(X)) || (side === 'Left' ? 1 : -1); const out = X.clone().multiplyScalar(s);
    return { p: c.clone().addScaledVector(out, P.w / 2 + 0.004), n: out.clone().negate(), f: Z.clone().multiplyScalar(0.45).add(V(0, -0.85, 0)).normalize() };
  }
  /** the held windows (song seconds) of each prop, per holder: for the contact manifest and the grip check */
  windows() {
    const out = []; for (const [id, K] of Object.entries(this.tracks)) for (let i = 0; i < K.length; i++) if (K[i].held) { const a = K[i].t - 0.7, b = K[i + 1] ? K[i + 1].t + 0.6 : 1e4; out.push({ id, who: K[i].held, hand: K[i].hand, from: a, to: b, pickAt: K[i].t, placeAt: K[i + 1]?.t ?? null }); }
    return out;
  }
}
