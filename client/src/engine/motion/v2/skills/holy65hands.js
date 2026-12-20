// Ep 65 finger presets. Works with: the ep 65 hand (Index1+Curl2 = three fingers, Point1/2 = index, Thumb1/2), five full chains
// (Index/Middle/Ring/Pinky/Thumb 1-3), or two bones (HandIndex1 + HandThumb1). Call AFTER any solveHands / placeHand (those only
// curl HandIndex1): fingers() sets every finger bone from its rest pose, so it is pure and may be called every frame.
import * as THREE from 'three';

/** curl 0 = bind pose open, 1 = closed; index = pointing finger, rest = the other fingers, thumb */
export const PRESETS = {
  relaxed: { index: 0.18, rest: 0.18, thumb: 0.12 }, open: { index: 0.04, rest: 0.04, thumb: 0 }, clap: { index: 0, rest: 0, thumb: 0 },
  prayer: { index: 0.1, rest: 0.1, thumb: 0.1 }, cup: { index: 0.35, rest: 0.35, thumb: 0.3 }, point: { index: 0, rest: 0.85, thumb: 0.6 },
  hold: { index: 0.5, rest: 0.5, thumb: 0.4 }, ribbon: { index: 0.55, rest: 0.55, thumb: 0.5 }, stroke: { index: 0.15, rest: 0.15, thumb: 0.1 },
  highfive: { index: 0.05, rest: 0.05, thumb: 0 }, twoHand: { index: 0.3, rest: 0.3, thumb: 0.3 }, pinch: { index: 0.6, rest: 0.25, thumb: 0.85 },
  carry: { index: 0.4, rest: 0.45, thumb: 0.3 }, palm: { index: 0.06, rest: 0.08, thumb: 0.05 },
};
const FIVE = ['Index', 'Middle', 'Ring', 'Pinky'];

// the ep 65 rig's own authored poses and bone-local curl axes (chars/CAST.md; left hand, mira65; + bends toward the palm)
const EP65_BONES = ['Index1', 'Curl2', 'Point1', 'Point2', 'Thumb1', 'Thumb2'];
const AXIS = [[-0.616, 0, 0.788], [-0.307, 0.045, 0.951], [-0.535, -0.157, 0.830], [-0.304, -0.139, 0.942], [-0.456, -0.673, 0.583], [-0.317, -0.663, 0.678]];
const EP65 = {
  relaxed: [0, 0, 0, 0, 0, 0], prayer: [0.12, 0.10, 0, 0.10, 0.10, 0.05], cup: [0.45, 0.40, 0, 0.40, 0.30, 0.25], point: [1.35, 1.10, -1.35, 0, 0.60, 0.55],
  open: [-0.10, -0.08, 0, -0.08, -0.15, 0], palm: [-0.06, -0.05, 0, -0.05, -0.08, 0], clap: [0, 0, 0, 0, -0.10, 0], ribbon: [0.75, 0.55, -0.20, 0.45, 0.55, 0.35],
  stroke: [0.20, 0.12, 0, 0.12, 0.10, 0], hold: [0.70, 0.55, 0, 0.55, 0.40, 0.25], highfive: [-0.05, -0.05, 0, -0.05, -0.10, 0], pinch: [0.95, 0.80, -0.15, 0.70, 0.60, 0.40],
  twoHand: [0.35, 0.28, 0, 0.28, 0.25, 0.15], carry: [0.50, 0.42, 0, 0.40, 0.30, 0.25],
};
/** a custom {index, rest, thumb} pose in the ep 65 bones */
const ep65Of = (p) => (typeof p === 'string' ? EP65[p] : [p.rest * 1.35, p.rest * 1.1, (p.index - p.rest) * 1.35, p.index * 0.7, p.thumb * 0.7, p.thumb * 0.6]);

export function rigFingers(A) {
  const rest = new Map(A.rest.map(([o, q]) => [o, q.clone()])); A.fingerRig = {};
  for (const side of ['Left', 'Right']) {
    const kind = A.b[`${side}HandMiddle1`] ? 'five' : A.b[`${side}HandPoint1`] ? 'ep65' : 'two';
    const bones = Object.keys(A.b).filter((n) => n.startsWith(`${side}Hand`) && n !== `${side}Hand`).map((n) => [A.b[n], rest.get(A.b[n])]).filter((x) => x[1]);
    A.fingerRig[side] = { kind, bones };
  }
}

const val = (p) => (typeof p === 'string' ? PRESETS[p] : p);
/** pose = preset name or {index, rest, thumb}; w blends from `from` (default relaxed) to pose */
export function fingers(A, side, pose, w = 1, from = 'relaxed') {
  const R = A.fingerRig?.[side]; if (!R) return; const a = val(from), b = val(pose); if (!a || !b) throw new Error(`holy65hands: unknown preset ${pose}`);
  const k = Math.max(0, Math.min(1, w));
  if (R.kind === 'ep65') {
    const u = ep65Of(from), v = ep65Of(pose);
    for (const [bone, q] of R.bones) bone.quaternion.copy(q);
    EP65_BONES.forEach((name, i) => {
      const bone = A.b[`${side}Hand${name}`]; if (!bone) return; const x = AXIS[i]; const m = side === 'Left' ? 1 : -1; const thumb = name.startsWith('Thumb');
      const axis = new THREE.Vector3(x[0], thumb ? x[1] * m : x[1], x[2] * m).normalize();
      bone.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(axis, u[i] + (v[i] - u[i]) * k));
    });
    A.b[`${side}Hand`].updateMatrixWorld(true); return;
  }
  const c = Object.fromEntries(['index', 'rest', 'thumb'].map((n) => [n, a[n] + (b[n] - a[n]) * k]));
  for (const [bone, q] of R.bones) bone.quaternion.copy(q);
  A.b[`${side}Hand`].updateMatrixWorld(true);
  const def = A.palm[side]; const hq = A.b[`${side}Hand`].getWorldQuaternion(new THREE.Quaternion());
  const axis = def.f.clone().applyQuaternion(hq).cross(def.n.clone().applyQuaternion(hq)).normalize(); // + = toward the palm
  const turn = (name, angle) => { const bone = A.b[`${side}Hand${name}`]; if (bone && Math.abs(angle) > 1e-4) A.worldTurn(bone, new THREE.Quaternion().setFromAxisAngle(axis, angle)); };
  if (R.kind === 'five') {
    const share = [0.62, 0.52, 0.4];
    for (const f of FIVE) for (let j = 1; j <= 3; j++) turn(`${f}${j}`, (f === 'Index' ? c.index : c.rest) * share[j - 1]);
    for (let j = 1; j <= 3; j++) turn(`Thumb${j}`, c.thumb * (j === 1 ? 0.25 : 0.3));
  } else { turn('Index1', ((c.index + c.rest) / 2) * 1.25); turn('Thumb1', c.thumb * 0.35); }
  A.b[`${side}Hand`].updateMatrixWorld(true);
}
export const bothHands = (A, pose, w = 1, from) => { fingers(A, 'Left', pose, w, from); fingers(A, 'Right', pose, w, from); };
