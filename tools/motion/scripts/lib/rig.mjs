// Studio rig (26 core bones) read straight from a glb, and forward kinematics of a clip frame on it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { qMul, qRot, qYaw, vAdd } from './quat.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
export const MOTION = path.join(ROOT, 'tools', 'motion');
export const BONES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm',
  'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftHandIndex1', 'RightHandIndex1', 'LeftHandThumb1',
  'RightHandThumb1', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'];
export const MIRROR = BONES.map((b) => BONES.indexOf(b.startsWith('Left') ? 'Right' + b.slice(4) : b.startsWith('Right') ? 'Left' + b.slice(5) : b));

export function loadRig(glb = path.join(ROOT, 'storage', 'media', 'episode-58-cast', 'mary.glb')) {
  const b = fs.readFileSync(glb); const n = b.readUInt32LE(12); const j = JSON.parse(b.subarray(20, 20 + n).toString('utf8'));
  const idx = new Map(j.nodes.map((nd, i) => [nd.name, i])); const parent = new Map();
  j.nodes.forEach((nd, i) => (nd.children || []).forEach((c) => parent.set(c, i)));
  const bones = BONES.map((name) => {
    const i = idx.get(name); if (i === undefined) throw new Error(`bone ${name} missing in ${glb}`);
    const nd = j.nodes[i]; const p = parent.get(i); const pn = p === undefined ? null : j.nodes[p].name;
    return { name, parent: BONES.includes(pn) ? BONES.indexOf(pn) : -1, t: nd.translation || [0, 0, 0], q: nd.rotation || [0, 0, 0, 1] };
  });
  const rig = { glb, bones };
  const rest = fk(rig, BONES.map(() => [0, 0, 0, 1]), bones[0].t, [0, 0, 0, 1], [0, 0, 0]);
  rig.restP = rest.P; rig.restW = rest.W;
  rig.legLen = bones[0].t[1]; // hip height above the ground at bind = 1 leg length
  rig.ankleY = rest.P[BONES.indexOf('LeftFoot')][1]; rig.toeY = rest.P[BONES.indexOf('LeftToeBase')][1];
  return rig;
}

/** world rotations W[b] and joint positions P[b] for local deltas d[b] (bone.quaternion = bind * delta) */
export function fk(rig, d, hipsLocalPos, rootQ, rootP) {
  const W = new Array(26), P = new Array(26);
  rig.bones.forEach((bn, i) => {
    const local = qMul(bn.q, d[i]);
    if (bn.parent < 0) { W[i] = qMul(rootQ, local); P[i] = vAdd(rootP, qRot(rootQ, hipsLocalPos)); }
    else { W[i] = qMul(W[bn.parent], local); P[i] = vAdd(P[bn.parent], qRot(W[bn.parent], bn.t)); }
  });
  return { W, P };
}

export function frameDeltas(q, f) { const o = []; for (let b = 0; b < 26; b++) { const k = f * 104 + b * 4; o.push([q[k], q[k + 1], q[k + 2], q[k + 3]]); } return o; }

/** FK of a baked clip frame (format of ARCHITECTURE.md) on a rig; positions in metres of that rig */
export function clipFrame(rig, clip, f) {
  const L = rig.legLen; const [rx, rz, yaw] = clip.root[f]; const [dx, dy, dz] = clip.hips[f];
  return fk(rig, frameDeltas(clip.q, f), [dx * L, L + dy * L, dz * L], qYaw(yaw), [rx * L, 0, rz * L]);
}

/** extra points: toe tip (end of ToeBase) and hand tip (end of HandIndex1), ~ bone lengths of the rig */
export function tipPoint(rig, pose, bone, len) { const i = BONES.indexOf(bone); return vAdd(pose.P[i], qRot(pose.W[i], [0, len, 0])); }
