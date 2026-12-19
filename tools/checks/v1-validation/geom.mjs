// Geometry helpers for objects in the frame format: a point against an object's surface (sampled vertex + triangle point cloud in
// the object's own frame, from the sampler) and its local box. Signed: > 0 outside (the gap), < 0 inside (a depth estimate).
/** inverse of a rigid 4x4 with scale (three.js column-major elements) applied to a point */
export function toLocal(p, m) {
  const x = p[0] - m[12], y = p[1] - m[13], z = p[2] - m[14];
  const sx = Math.hypot(m[0], m[1], m[2]) || 1, sy = Math.hypot(m[4], m[5], m[6]) || 1, sz = Math.hypot(m[8], m[9], m[10]) || 1;
  return [(x * m[0] + y * m[1] + z * m[2]) / sx / sx, (x * m[4] + y * m[5] + z * m[6]) / sy / sy, (x * m[8] + y * m[9] + z * m[10]) / sz / sz];
}
export function boxDepth(q, mn, mx) { // > 0: distance outside; < 0: depth inside (to the nearest face)
  const dx = Math.max(mn[0] - q[0], 0, q[0] - mx[0]), dy = Math.max(mn[1] - q[1], 0, q[1] - mx[1]), dz = Math.max(mn[2] - q[2], 0, q[2] - mx[2]);
  const out = Math.hypot(dx, dy, dz); if (out > 0) return out;
  return -Math.min(q[0] - mn[0], mx[0] - q[0], q[1] - mn[1], mx[1] - q[1], q[2] - mn[2], mx[2] - q[2]);
}
/** signed distance (m) of world point p to object o ({ m, box } or { aabb }), using the point cloud g.cloud when there is one */
export function surface(p, o, g) {
  if (o.aabb) return boxDepth(p, o.aabb[0], o.aabb[1]);
  if (!o.m || !o.box) return null;
  const q = toLocal(p, o.m); const bd = boxDepth(q, o.box[0], o.box[1]);
  const cloud = g?.cloud; if (!cloud?.length) return bd;
  let best = Infinity; for (const c of cloud) { const d = (c[0] - q[0]) ** 2 + (c[1] - q[1]) ** 2 + (c[2] - q[2]) ** 2; if (d < best) best = d; }
  const dc = Math.sqrt(best);
  // inside the box by more than the nearest surface point is far: count as inside (convex objects: baby swaddle, loaf, posy, toy)
  return bd < 0 && -bd > 0.5 * dc ? -dc : dc;
}
