// "Where Is Santa?" V7 (ep 42): the frost-fern texture, shared by the dream overlay (Santa9Fx-dream.js) and the real window glass (Santa9Set.js).
// White ferns on a transparent canvas, growing inwards from the four corners and the middle of each edge. Alpha = fern density.
import * as THREE from 'three';

const { PI, sin, cos, min, max } = Math;
let SEED = 7; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return SEED / 2147483647; };
let CACHE = null;

function fern(c, x, y, ang, len, wid, depth) {
  const steps = Math.max(5, Math.round(len / 9));
  c.lineWidth = Math.max(0.6, wid); c.beginPath(); c.moveTo(x, y);
  const bend = (rnd() - 0.5) * 0.5; let px = x, py = y; const pts = [];
  for (let i = 1; i <= steps; i++) { const k = i / steps; const a = ang + bend * k; px = x + cos(a) * len * k; py = y + sin(a) * len * k; pts.push([px, py, a, k]); c.lineTo(px, py); }
  c.stroke();
  if (depth <= 0) return;
  pts.forEach(([bx, by, a, k], i) => {
    if (i % 2 && depth < 3) return;
    const L = len * (0.46 - 0.34 * k) * (0.8 + 0.4 * rnd()); if (L < 7) return;
    for (const s of [-1, 1]) fern(c, bx, by, a + s * (0.9 + 0.25 * rnd()), L, wid * 0.62, depth - 1);
  });
}

/** Frost-fern texture (1024x1024 CanvasTexture, white on transparent). Cached. */
export function frostTexture() {
  if (CACHE) return CACHE;
  const W = 1024; const cv = document.createElement('canvas'); cv.width = cv.height = W; const c = cv.getContext('2d');
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,0.92)'; c.shadowColor = 'rgba(255,255,255,0.9)'; c.shadowBlur = 5;
  SEED = 7;
  // seeds: [x, y, base angle toward the centre, fronds, reach]
  const seeds = [[0, 0, PI / 4, 8, 0.5], [W, 0, 3 * PI / 4, 8, 0.5], [0, W, -PI / 4, 8, 0.5], [W, W, -3 * PI / 4, 8, 0.5],
    [W / 2, 0, PI / 2, 5, 0.3], [W / 2, W, -PI / 2, 5, 0.3], [0, W / 2, 0, 5, 0.3], [W, W / 2, PI, 5, 0.3],
    [W * 0.25, 0, PI / 2, 3, 0.24], [W * 0.75, 0, PI / 2, 3, 0.24], [W * 0.25, W, -PI / 2, 3, 0.24], [W * 0.75, W, -PI / 2, 3, 0.24],
    [0, W * 0.25, 0, 3, 0.24], [0, W * 0.75, 0, 3, 0.24], [W, W * 0.25, PI, 3, 0.24], [W, W * 0.75, PI, 3, 0.24]];
  for (const [x, y, a0, n, reach] of seeds) for (let i = 0; i < n; i++) { const a = a0 + ((i + 0.5) / n - 0.5) * 1.5 + (rnd() - 0.5) * 0.18; fern(c, x, y, a, W * reach * (0.7 + 0.3 * rnd()), 3.4, 4); }
  // fine crystals
  c.shadowBlur = 2; c.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 520; i++) { const edge = rnd(); const x = rnd() * W, y = rnd() * W; const dc = Math.hypot(x - W / 2, y - W / 2) / (W * 0.7); if (rnd() > dc * dc) continue; c.beginPath(); c.arc(x, y, 0.8 + rnd() * 2.2, 0, 7); c.fill(); void edge; }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.name = 'frostFern'; t.needsUpdate = true;
  return (CACHE = t);
}
