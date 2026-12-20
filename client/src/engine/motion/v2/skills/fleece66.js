// Ep 66: a child carries a folded cloth on two flat palms, lays it over something low, rests her palms on it and lets go. The cloth is
// placed by this skill; the two palm goals go with it, then stay, then lift away. New, untested: v1 of its first film is its review.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
/**
 * from: the cloth's place while carried (in front of the chest), to: where it is laid (centre of its underside), yaw: its long axis (rad),
 * half: half its length. t0 lay starts, t1 it is down, t2 the hands release, t3 gone.
 * returns { pos (cloth), yaw, held (the hands still carry it), k (hand weight), hands: { Left, Right: {p, n, f} } }
 */
export function fleeceLay(A, t, { from, to, yaw = Math.PI / 2, half = 0.17, t0 = 130.6, t1 = 131.8, t2 = 132.6, t3 = 133.2 }) {
  const u = mj((t - t0) / (t1 - t0)); const pos = from.clone().lerp(to, u); pos.y += Math.sin(Math.PI * u) * 0.06;
  const k = 1 - mj((t - t2) / (t3 - t2)); const ax = V(Math.cos(yaw), 0, -Math.sin(yaw));
  const ends = [pos.clone().addScaledVector(ax, half), pos.clone().addScaledVector(ax, -half)];
  const l = A.pos('LeftArm'); if (ends[0].distanceTo(l) > ends[1].distanceTo(l)) ends.reverse();
  const hands = {};
  // under the cloth while carried, on top of it once it is down (palms down, resting)
  ['Left', 'Right'].forEach((s, i) => { const top = mj((t - t0 - 0.2) / (t1 - t0 - 0.2)); const p = ends[i].clone(); p.y += -0.008 + 0.042 * top; const n = V(0, 1 - 2 * top || 0.01, 0).normalize();
    const f = pos.clone().sub(A.pos(`${s}Arm`)).setY(0).normalize(); hands[s] = { p, n, f }; });
  return { pos, yaw, held: t < t3, k, hands };
}
