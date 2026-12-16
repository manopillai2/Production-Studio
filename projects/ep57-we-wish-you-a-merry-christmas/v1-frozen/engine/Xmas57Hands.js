// Episode 57: keep hands out of their owner's clothes without any step in the motion. Same measured outline as Joy6Hands.js
// (measureBody), but the outline is read smoothly between height bands and a hand inside it is eased out sideways or forward, so a moving
// hand never snaps.
import { Vector3 } from 'three';

const { max, min, floor, sqrt } = Math;

function outline(body, y) {
  const n = body.band.length; const x = y / body.top * n - 0.5; const i = floor(x); const k = x - i;
  const at = (j) => { const a = body.band[max(0, min(n - 1, j))]; return a; };
  const wide = (j, key) => max(at(j - 1)[key], at(j)[key], at(j + 1)[key]);
  const mix = (key) => wide(i, key) * (1 - k) + wide(i + 1, key) * k;
  return { x: mix('x'), f: mix('f'), b: mix('b') };
}

/** the move that takes point p out of the body outline (zero outside it): a hand near the back or flank goes round its own side,
 *  a hand at the front goes forward, with a slow hand-over between the two (no step anywhere, so no pop on screen) */
function push(a, p, pad, hips, X, Z, m) {
  const d = p.clone().sub(hips); const lx = d.dot(X), lz = d.dot(Z), y = d.y + a.body.hipY;
  const out = new Vector3();
  if (y < 0 || y > a.body.top) return out;
  const q = outline(a.body, y);
  if (!q.x) return out;
  const rx = q.x + pad, rz = (lz >= 0 ? q.f : q.b) + pad;
  const own = lx * m; const u = 1 - (own / rx) ** 2; const front = (q.f + pad) * sqrt(max(0, u));
  const g = min(1, max(0, lz / (0.7 * (q.f + pad)))); const fwd = g * g * (3 - 2 * g);
  if (own > -rx && lz < front) out.addScaledVector(Z, (front - lz) * fwd);
  const edge = rx * (1 - (lz / (1.25 * rz)) ** 2);
  if (own < edge) out.addScaledVector(X, m * (edge - own) * (1 - fwd));
  return out;
}

/** a wrist target that keeps to its own side and keeps the whole hand (wrist to finger tips) outside the clothes */
export function clearTarget(a, side, m, target) {
  const pad = 0.024 * a.height; const X = a.dir(1, 0, 0), Z = a.dir(0, 0, 1); const hips = a.pos('Hips');
  const own = target.clone().sub(hips).dot(X) * m;
  const soft = 0.04; // ease into the side limit, no corner
  if (own < pad + soft) target.addScaledVector(X, m * (own < pad - soft ? pad - own : (pad + soft - own) ** 2 / (4 * soft)));
  const len = 0.075 * a.height;
  for (let n = 0; n < 2; n++) {
    const dir = target.clone().sub(a.pos(`${side}Arm`)).normalize();
    const sum = new Vector3(); let weight = 0;
    for (const f of [0, 0.5, 1]) { const mv = push(a, target.clone().addScaledVector(dir, len * f), pad, hips, X, Z, m); const w = mv.length() ** 3; sum.addScaledVector(mv, w); weight += w; }
    if (weight < 1e-12) break;
    target.add(sum.multiplyScalar(1 / weight));
  }
  return target;
}
