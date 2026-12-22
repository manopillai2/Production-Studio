// Episode 67 v2/v3 (setting.stars67r): lightweight camera visibility. For ONE shot, decide once which decorative items (flowers, bushes, reeds, sunflowers, rails ...) stand between the lens and a subject
// (face, upper body, hands, learning object, star) or sit in the near foreground; those items are hidden for the whole shot (never mid-shot, so nothing pops). Pure functions, no three.js.
const { hypot, atan2, tan, PI, acos } = Math;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const nrm = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); }; const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const ASPECT = 16 / 9;
/** camera sample from a toy camera (linear in k) */
export function camAt(toy, k) { const l = (a, b) => a.map((v, i) => v + ((b || a)[i] - v) * k); return { from: l(toy.from, toy.to), look: l(toy.look, toy.look2), fov: toy.fov + ((toy.fov2 ?? toy.fov) - toy.fov) * k }; }
function basis(c) { const f = nrm(sub(c.look, c.from)); const r = nrm(cross(f, [0, 1, 0])); const u = cross(r, f); return { f, r, u, tn: tan(c.fov * PI / 360) }; }
const ndc = (c, B, p) => { const q = sub(p, c.from); const z = dot(q, B.f); return { x: dot(q, B.r) / (z * B.tn * ASPECT), y: dot(q, B.u) / (z * B.tn), z }; };
/** items: [{x,y,z,r,keep?}]; samples: [{ cam, subjects: [{p:[x,y,z], r}] }]. Returns the Set of item indices to hide. near = foreground depth (m) */
export function hiddenItems(items, samples, { near = 1.1 } = {}) {
  const hide = new Set();
  for (const S of samples) {
    const B = basis(S.cam); const subj = S.subjects.map((s) => ({ ...s, n: ndc(S.cam, B, s.p) })).filter((s) => s.n.z > 0.15 && Math.abs(s.n.x) < 1.15 && Math.abs(s.n.y) < 1.15);
    for (let i = 0; i < items.length; i++) { const it = items[i]; if (it.keep || hide.has(i)) continue; const p = [it.x, it.y, it.z]; const n = ndc(S.cam, B, p); if (n.z < 0.1) continue;
      // the item's screen radius (ndc units, vertical) and the foreground rule
      const rv = it.r / (n.z * B.tn); if (n.z < near && Math.abs(n.x) < 1.15 + rv && Math.abs(n.y) < 1.15 + rv) { hide.add(i); continue; }
      for (const s of subj) { if (n.z >= s.n.z - 0.05) continue; const rs = s.r / (s.n.z * B.tn); const dx = (n.x - s.n.x) * ASPECT, dy = n.y - s.n.y; if (hypot(dx, dy) < rv + rs * 1.05) { hide.add(i); break; } }
    }
  }
  return hide;
}
void atan2; void acos;
