// Ep 65 contacts: carry / place a set prop by its grip points, children's and mixed hand-holds, side hug, kneeling side
// embrace, a palm on a surface. All pure functions; call after the bodies are posed (and on their marks).
import * as THREE from 'three';
import { placeHand, ease, palmAt, approachArc } from './contact.js';
import { fingers } from './holy65hands.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
export { palmAt, ease };

/** palm to a world point, facing n, by weight w. Returns the shortfall in m. */
export function touch(A, side, p, n, w, { f, preset = 'palm', elbowOut = 0, arc = 0 } = {}) {
  if (w <= 0.001) return 0;
  const goal = { p, n: n.clone().normalize(), f: f || p.clone().sub(A.pos(`${side}Arm`)).normalize() };
  const short = placeHand(A, side, goal, w, { curl: 0.15, elbowOut, arc: arc ? approachArc(goal, w, arc) : null });
  fingers(A, side, preset, w); return short;
}

/** the grip points of a prop (userData.grips: local points) assigned to the holder's hands by which side they are on */
export function gripsFor(A, prop, names) {
  const G = prop.userData.grips; prop.updateMatrixWorld(true);
  const pts = names.map((n) => ({ name: n, p: prop.localToWorld(V(...G[n])) }));
  if (pts.length === 1) return pts.map((g) => ({ ...g, side: null }));
  const x = A.dir(1, 0, 0); pts.sort((a, b) => b.p.dot(x) - a.p.dot(x));
  return [{ ...pts[0], side: 'Left' }, { ...pts[1], side: 'Right' }];
}

/**
 * Carry a prop from one resting pose to another and let go. Also covers: hold up, lower onto a bench / the hay, place high.
 * o: { grips: ['left','right'] | ['pinch'], side (one-hand), from: {p: Vector3, q?}, to: {p, q?}, reach: [t0, t1] hands arrive,
 *      move: [t2, t3] the prop travels, release: [t4, t5] | omitted: hands stay, lift: arc height (m), preset }
 * The prop rests exactly at `from` before the move and at `to` after it; hands leave only after it rests.
 * Returns { w, gap (worst palm-to-grip in m while fully holding), u }.
 */
export function carry(A, prop, t, o) {
  const { grips = ['left', 'right'], from, to, reach, move, release = null, lift = 0.06, preset = grips.length > 1 ? 'twoHand' : 'pinch' } = o;
  const u = ease(t, move[0], move[1]);
  prop.position.copy(from.p).lerp(to.p, u); prop.position.y += Math.sin(Math.PI * u) * lift;
  prop.quaternion.copy(from.q || Q()).slerp(to.q || from.q || Q(), u); prop.updateMatrixWorld(true);
  const w = ease(t, reach[0], reach[1]) * (release ? 1 - ease(t, release[0], release[1]) : 1);
  const out = { w, gap: 0, u }; if (w <= 0.001) return out;
  const gs = gripsFor(A, prop, grips); const centre = gs.reduce((s, g) => s.add(g.p), V()).multiplyScalar(1 / gs.length);
  for (const g of gs) {
    const side = g.side || o.side || 'Right'; const sh = A.pos(`${side}Arm`);
    const f = g.p.clone().sub(sh).setY(0).normalize().add(V(0, -0.25, 0)).normalize();
    const n = gs.length > 1 ? centre.clone().sub(g.p).normalize() : V(0, -1, 0);
    const short = touch(A, side, g.p, n, w, { f, preset, arc: 0.04, elbowOut: 0.2 });
    if (w > 0.999) out.gap = Math.max(out.gap, short, palmAt(A, side).distanceTo(g.p));
  }
  return out;
}

/** hand in hand: `a` gives its `sideA` hand, `b` the opposite one; works child-child and adult-child, standing or walking.
 *  Returns the palm-to-palm distance (m). */
export function holdHands(a, b, w, { sideA = 'Right' } = {}) {
  if (w <= 0.001) return 0; const sideB = sideA === 'Right' ? 'Left' : 'Right';
  const A = a.pos(`${sideA}Arm`), B = b.pos(`${sideB}Arm`);
  const y = Math.max(A.y - a.arm * 0.93, B.y - b.arm * 0.93, Math.min(A.y - a.arm * 0.62, B.y - b.arm * 0.62));
  const p = V((A.x + B.x) / 2, y, (A.z + B.z) / 2).addScaledVector(a.dir(0, 0, 1), 0.015);
  for (let i = 0; i < 16; i++) for (const [sh, arm] of [[A, a.arm], [B, b.arm]]) if (p.distanceTo(sh) > arm * 0.93) p.sub(sh).setLength(arm * 0.93).add(sh);
  const n = B.clone().sub(A).setY(0).normalize(); const f = V(0, -1, 0).addScaledVector(a.dir(0, 0, 1), 0.35).normalize();
  touch(a, sideA, p.clone().addScaledVector(n, -0.004), n, w, { f, preset: 'hold' });
  touch(b, sideB, p.clone().addScaledVector(n, 0.004), n.clone().negate(), w, { f, preset: 'hold' });
  touch(a, sideA, palmAt(b, sideB).addScaledVector(n, -0.006), n, w, { f, preset: 'hold' }); // the first hand comes to where the second could get
  return palmAt(a, sideA).distanceTo(palmAt(b, sideB));
}

/** high five: the two right palms (or `side`) meet in front, about shoulder height. Returns the palm distance (m). */
export function highFive(a, b, w, { side = 'Right', lift = 0.02 } = {}) {
  if (w <= 0.001) return 0;
  const A = a.pos(`${side}Arm`), B = b.pos(`${side}Arm`); const p = A.clone().add(B).multiplyScalar(0.5); p.y = Math.min(A.y, B.y) + lift;
  for (let i = 0; i < 16; i++) for (const [sh, arm] of [[A, a.arm], [B, b.arm]]) if (p.distanceTo(sh) > arm * 0.94) p.sub(sh).setLength(arm * 0.94).add(sh);
  const n = B.clone().sub(A).setY(0).normalize(); const f = V(0, 1, 0);
  touch(a, side, p.clone().addScaledVector(n, -0.004), n, w, { f, preset: 'highfive', arc: 0.05 });
  touch(b, side, p.clone().addScaledVector(n, 0.004), n.clone().negate(), w, { f, preset: 'highfive', arc: 0.05 });
  touch(a, side, palmAt(b, side).addScaledVector(n, -0.006), n, w, { f, preset: 'highfive' });
  return palmAt(a, side).distanceTo(palmAt(b, side));
}
/** the point on a person's back (measured outline), `dy` above Spine1, `dx` toward their left */
export function backPoint(A, dy = 0, dx = 0) {
  const chest = A.pos('Spine1'); const back = Math.max(...A.rows.filter((r) => r[0] >= 5 && r[0] <= 25).map((r) => r[3]), 4) / 100;
  return chest.addScaledVector(A.dir(0, 0, 1), -back * 0.9).add(V(0, dy, 0)).addScaledVector(A.dir(1, 0, 0), dx);
}
/** side hug for big-headed children: shoulder to shoulder facing the same way, each inner palm on the partner's near
 *  upper arm (a's from behind, b's from the front, so the arms do not cross through each other). Returns each hand's miss (m). */
export function sideHug(a, b, w) {
  if (w <= 0.001) return { a: 0, b: 0 };
  const one = (me, you, z) => {
    const side = you.pos('Hips').sub(me.pos('Hips')).dot(me.dir(1, 0, 0)) > 0 ? 'Left' : 'Right'; const near = side === 'Left' ? 'Right' : 'Left';
    const p = you.pos(`${near}Arm`).lerp(you.pos(`${near}ForeArm`), 0.35).addScaledVector(you.dir(0, 0, 1), z * you.arm);
    touch(me, side, p, you.dir(0, 0, 1).multiplyScalar(-Math.sign(z)), w, { f: p.clone().sub(me.pos(`${side}Arm`)).normalize(), preset: 'palm', elbowOut: 0.3 });
    return palmAt(me, side).distanceTo(p);
  };
  return { a: one(a, b, -0.15), b: one(b, a, 0.15) };
}
/** adult (kneeling) behind two children: a palm on each child's back. onShoulders = the PLAN fallback.
 *  Returns each hand's distance from its mark (m). */
export function sideEmbrace(adult, kids, w, { onShoulders = false } = {}) {
  if (w <= 0.001) return [];
  const x = adult.dir(1, 0, 0); const sorted = [...kids].sort((p, q) => q.pos('Hips').dot(x) - p.pos('Hips').dot(x));
  return [['Left', sorted[0]], ['Right', sorted[1]]].map(([side, kid]) => {
    const p = onShoulders ? kid.pos(`${side}Arm`).add(V(0, kid.arm * 0.14, 0)) : backPoint(kid, 0.02);
    touch(adult, side, p, onShoulders ? V(0, -1, 0) : kid.dir(0, 0, 1), w, { preset: 'palm', elbowOut: 0.35 });
    return palmAt(adult, side).distanceTo(p);
  });
}
