// "Where Is Santa?" Version 8 (episode 42, technical-defect round of 6 Dec 2026): the Version 6 film (frozen, extended here)
// with three technical fixes, each in its own function below. Opt-in: shots with setting.santa8 (checked before santa6).
//  1. FACE LAYERS THAT RECEIVE SHADOW (register row 12, "black circle around the right eye"; row 13 may be the same cause).
//  2. (row 13) see fixSantaNose.
//  3. (row 15) Santa vs. the plaza tree: see TREE_FIX.
import * as THREE from 'three';
import { Santa6Stage } from './Santa6.js';
import { FACE_FIX } from './FaceRig.js';

/** 2. (row 13) Santa's eyelid layer reaches over the bridge of his big nose: the layer's triangles on the nose are drawn a little in
 *  front of the real nose and their edges show as thin black scratches along the nose. Leave out triangles in front of this depth
 *  (eye-lid widths from the lid plane; the eye itself and the skin around it lie behind). */
export const EYE_Z_MAX = null;
export const EYE_FACING = 0.5; // cos of the largest tilt away from the lid plane (60 degrees)

/** 1. The eyelid layers and the mouth layer (FaceRig.mouthLayer) are copies of the face triangles. The face mesh itself has
 *  receiveShadow = false, but the copies were created with receiveShadow = true, and they lie exactly on the surface of the
 *  head that casts the shadow: so the copy is shadowed by its own head (a dark, polygon-shaped patch around the eye, shadow
 *  acne), while the real face next to it is not. Make the copies behave exactly like the face they copy. */
export function matchLayerShadow(actor) {
  let n = 0;
  actor.obj.traverse((o) => {
    if (!o.userData?.mouthLayer || o.userData.shadowMatched) return;
    let face = null; o.parent.traverse((q) => { if (q.isSkinnedMesh && !q.userData.mouthLayer && !face) face = q; });
    o.receiveShadow = face ? face.receiveShadow : false; o.userData.shadowMatched = true; n++;
  });
  return n;
}

/** 3. (row 15) The plaza tree and Santa's marks, in ONE block so the plaza redo can re-tune them.
 *  Measured at 6 Dec 2026 (probe projects/ep33-where-is-santa/v7/probe/scan.js): the great tree stands at (9.7, -3.6), scale 1.95;
 *  its foliage reaches 2.9 m from the trunk at the ground (the skirt), 2.4 m at 1 m height, 2.1 m at 1.5 m. Santa's marks at
 *  112.2-114.3 s were 1.7-2.2 m from the trunk: his body was inside the boughs (worst 1.5 m deep). Every Santa mark in the
 *  window is pushed straight out from the trunk until his skin is at least CLEAR m from the foliage. */
export const TREE_FIX = { tree: [9.7, -3.6], skirt: 2.95, clear: 0.35, margin: 0.3, from: 83, to: 125 };

/** Push one mark [x, z] out from the trunk to skirt + clear + margin. */
export function clearMark(p, T = TREE_FIX) {
  const R = T.skirt + T.clear + T.margin; const dx = p[0] - T.tree[0], dz = p[1] - T.tree[1]; const d = Math.hypot(dx, dz);
  if (d >= R) return p;
  const k = d < 1e-3 ? 0 : R / d; return d < 1e-3 ? [T.tree[0], T.tree[1] + R] : [T.tree[0] + dx * k, T.tree[1] + dz * k];
}

/** Move Santa's marks in the window out of the tree, and bend any walk whose straight line would cut through the boughs
 *  into an arc around them (opt-in, setting.santa8). */
function clearSantaFromTree(story, T = TREE_FIX) {
  const R = T.skirt + T.clear + T.margin; const out = []; let prev = story.cast.santa.at;
  for (const m of story.cast.santa.moves) {
    if (m.t1 < T.from || m.t0 > T.to || !m.to) { out.push(m); prev = m.to || prev; continue; }
    const to = clearMark(m.to, T); const from = prev; prev = to;
    const seg = [to[0] - from[0], to[1] - from[1]]; const L2 = seg[0] * seg[0] + seg[1] * seg[1];
    const u = L2 < 1e-6 ? 0 : Math.max(0, Math.min(1, ((T.tree[0] - from[0]) * seg[0] + (T.tree[1] - from[1]) * seg[1]) / L2));
    const nearest = Math.hypot(from[0] + seg[0] * u - T.tree[0], from[1] + seg[1] * u - T.tree[1]);
    if (m.jump || nearest >= R - 1e-3) { out.push({ ...m, to }); continue; }
    const a0 = Math.atan2(from[1] - T.tree[1], from[0] - T.tree[0]); let da = Math.atan2(to[1] - T.tree[1], to[0] - T.tree[0]) - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
    const n = Math.max(2, Math.ceil(Math.abs(da) / 0.4)); const dt = (m.t1 - m.t0) / n;
    for (let i = 1; i <= n; i++) {
      const ang = a0 + da * (i / n); const last = i === n;
      out.push({ ...m, t0: m.t0 + dt * (i - 1), t1: m.t0 + dt * i, to: last ? to : [T.tree[0] + Math.cos(ang) * R, T.tree[1] + Math.sin(ang) * R], ry: last ? m.ry : undefined });
    }
  }
  story.cast.santa.moves.length = 0; story.cast.santa.moves.push(...out);
}

export class Santa8Stage extends Santa6Stage {
  static async create(assetsByName) {
    FACE_FIX.eyeZMax = EYE_Z_MAX; FACE_FIX.eyeFacing = globalThis.__EYEF ?? EYE_FACING; let s; try { s = await Santa6Stage.create(assetsByName); } finally { FACE_FIX.eyeZMax = null; FACE_FIX.eyeFacing = null; }
     Object.setPrototypeOf(s, Santa8Stage.prototype);
    s.fixFaceShadows();
    clearSantaFromTree(s.story);
    return s;
  }

  fixFaceShadows() { for (const a of Object.values(this.actors)) if (a.obj) matchLayerShadow(a); }

  face(name, t) {
    super.face(name, t);
    const P = this.actors[name]; if (P?.obj && !P.obj.userData.s8shadow) { P.obj.userData.s8shadow = true; matchLayerShadow(P); }
  }
}
