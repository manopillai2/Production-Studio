// Ep 65 numeric checks and simple Lab props, shared by the holy65 Lab scenes (no motion here).
import * as THREE from 'three';
import { vertexSet } from './posture.js';
import { headShape, headDepth, palmAt } from './contact.js';
import { depthIn } from '../../../Manger58Hands.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const cm = (x) => x * 100;
export const mat = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
export function box(g, w, h, d, x, y, z, color) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color)); m.position.set(x, y, z); g.add(m); return m; }
export const floorPad = (g, s = 1.8) => box(g, s, 0.01, s, 0, -0.005, 0, 0xcfe0b8);
/** a box prop with userData.grips like the set's props (origin at the centre of its base) */
export function gripProp(g, w, h, d, color, grips) {
  const o = new THREE.Group(); box(o, w, h, d, 0, h / 2, 0, color); o.userData.grips = grips || { left: [-w / 2, h / 2, 0], right: [w / 2, h / 2, 0], pinch: [0, h * 0.6, 0] }; g.add(o); return o;
}
/** deepest point (m) below height(x, z) of the soles / of the legs and clothes */
export function floorProbe(A, height = () => 0) {
  const soles = vertexSet(A, /(Foot|ToeBase)$/, 500), body = vertexSet(A, /^(Hips|Spine|LeftUpLeg|RightUpLeg|LeftLeg|RightLeg)$/, 1200);
  const worst = (pts) => pts.reduce((m, p) => Math.max(m, height(p.x, p.z) - p.y), 0);
  return { soles: () => worst(soles()), body: () => worst(body()) };
}
/** call once before any pose: how deep (m) any hand point is inside the own head, or the palm inside the own clothes */
export function handProbe(A) {
  const shape = headShape(A);
  return {
    head: () => Math.max(...['Left', 'Right'].flatMap((s) => [palmAt(A, s), ...['Hand', 'HandPoint2', 'HandCurl2', 'HandThumb2'].filter((n) => A.b[`${s}${n}`]).map((n) => A.pos(`${s}${n}`))]).map((p) => headDepth(A, shape, p))),
    clothes: () => Math.max(...['Left', 'Right'].map((s) => depthIn(A, palmAt(A, s)))),
  };
}
/** fingertip-to-palm spread used to prove a preset really moves the fingers: distance of the index tip from the palm (m) */
export const tipOut = (A, side, bone = 'HandPoint2') => (A.b[`${side}${bone}`] ? A.pos(`${side}${bone}`).distanceTo(palmAt(A, side)) : 0);
export const ramp = (t, a, b) => { const c = Math.max(0, Math.min(1, (t - a) / (b - a))); return c * c * (3 - 2 * c); };
export const hump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
export { V };
