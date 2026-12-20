// Ep 65 (O Holy Night) cast cards and actor preparation for the motion package. Imported directly (not in index.js).
// The GLBs have: HandIndex1 (other three fingers), HandCurl2 (their tips), HandPoint1/2 (index), HandThumb1/2, Palm (grip socket).
import * as THREE from 'three';
import { Person } from '../../../Hill45Rig.js';
import { measureBody, measureMore, rigHands } from '../../../Manger58Hands.js';
import { measureRows } from '../../v1/Lab.js';
import { rigFingers } from './holy65hands.js';

export const CAST65 = {
  mama: { glb: 'mama65', h: 1.58, hr: 0.262, profile: 'adult' },
  mira: { glb: 'mira65', h: 0.98, hr: 0.385, profile: 'child' },
  kai: { glb: 'kai65', h: 0.9, hr: 0.385, profile: 'toddler' },
  tobi: { glb: 'tobi65', h: 1.0, hr: 0.37, profile: 'child' },
  mary: { glb: 'mary65', h: 1.55, hr: 0.255, profile: 'adult' },
  joseph: { glb: 'joseph65', h: 1.72, hr: 0.245, profile: 'adult' },
  melchior: { glb: 'melchior65', h: 1.55, hr: 0.27, profile: 'elderly' },
  caspar: { glb: 'caspar65', h: 1.68, hr: 0.245, profile: 'adult' },
  balthazar: { glb: 'balthazar65', h: 1.62, hr: 0.255, profile: 'adult' },
};

/** radius of the lower leg below the knee (rest pose), so a kneeling knee rests on the floor, not in it */
function legRadius(A) {
  const a = A.restPos.LeftLeg, ax = A.restPos.LeftFoot.clone().sub(a); const r = []; const p = new THREE.Vector3();
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh) return; const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
    for (let i = 0; i < o.geometry.attributes.position.count; i++) {
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
      if (o.skeleton.bones[si.getComponent(i, k)].name !== 'LeftLeg') continue;
      o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld); A.holder.worldToLocal(p);
      const u = p.clone().sub(a).dot(ax) / ax.lengthSq(); if (u < 0.45 && u > 0.05) r.push(p.distanceTo(a.clone().addScaledVector(ax, u)));
    }
  });
  r.sort((x, y) => x - y); return r.length ? r[Math.floor(r.length * 0.6)] : 0.05;
}

/** the measures the hand, seat and contact code reads. Call once on a freshly loaded Person (before any posing). */
export function prepare65(A, card) {
  const c = typeof card === 'string' ? CAST65[card] : card; A.k = 1; A.height = c.h; A.headHalf = c.h * c.hr * 0.53; A.profile = c.profile;
  const top = c.h * c.hr * 0.46; A.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
  A.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m) m.metalness = Math.min(m.metalness ?? 0, 0.2); });
  A.place(new THREE.Vector3(), 0);
  const R = A.restPos; A.hipY = R.Hips.y; A.hipX = Math.abs(R.LeftUpLeg.x); A.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand);
  measureBody(A); try { measureMore(A); } catch { /* a rig without robe chains */ } rigHands(A);
  // the authored palm socket is more exact than the generic guess: +Y of the Palm bone points out of the palm
  for (const side of ['Left', 'Right']) {
    const palm = A.b[`${side}Palm`], hand = A.b[`${side}Hand`]; if (!palm) continue;
    const inv = hand.getWorldQuaternion(new THREE.Quaternion()).invert();
    const n = new THREE.Vector3(0, 1, 0).applyQuaternion(palm.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(inv).normalize();
    const f = A.b[`${side}HandIndex1`].position.clone().normalize(); n.addScaledVector(f, -n.dot(f)).normalize();
    A.palm[side] = { at: hand.worldToLocal(palm.getWorldPosition(new THREE.Vector3())), f, n };
  }
  A.rows = measureRows(A, -25, 70); A.legR = legRadius(A); rigFingers(A);
  return A;
}
/** Lab / offline loading. In the film the performance builds its own Person and calls prepare65(A, name). */
export async function actor65(load, name) {
  const c = CAST65[name]; const A = new Person(await load(`episode-65-cast/${c.glb}`), name); return prepare65(A, c);
}
