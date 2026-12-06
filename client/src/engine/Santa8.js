// "Where Is Santa?" Version 8 (episode 42, technical-defect round of 6 Dec 2026): the Version 6 film (frozen, extended here)
// with three technical fixes, each in its own function below. Opt-in: shots with setting.santa8 (checked before santa6).
//  1. FACE LAYERS THAT RECEIVE SHADOW (register row 12, "black circle around the right eye"; row 13 may be the same cause).
//  2. (row 13) see fixSantaNose.
//  3. (row 15) Santa vs. the plaza tree: see TREE_FIX.
import * as THREE from 'three';
import { Santa6Stage } from './Santa6.js';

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

export class Santa8Stage extends Santa6Stage {
  static async create(assetsByName) {
    const s = await Santa6Stage.create(assetsByName); Object.setPrototypeOf(s, Santa8Stage.prototype);
    s.fixFaceShadows();
    return s;
  }

  fixFaceShadows() { for (const a of Object.values(this.actors)) if (a.obj) matchLayerShadow(a); }

  face(name, t) {
    super.face(name, t);
    const P = this.actors[name]; if (P?.obj && !P.obj.userData.s8shadow) { P.obj.userData.s8shadow = true; matchLayerShadow(P); }
  }
}
