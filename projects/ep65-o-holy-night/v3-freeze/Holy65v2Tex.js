// Episode 65 v2: the v1 helpers (Holy65Tex.js, imported read-only, never edited) plus the few textures the new lane and cradle need: willow weave, knit, soft mist.
import { THREE } from './Holy65Tex.js';
export * from './Holy65Tex.js';

const { PI, sin } = Math;
const rnd2 = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repeat) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; } t.anisotropy = 8; return t;
}
/** painted willow basketwork: horizontal withies passing over and under upright stakes; 8 stakes and 8 courses per tile */
export function willowTex(seed = 401) {
  return canvasTex(256, 256, (c, w, h) => {
    const R = rnd2(seed); c.fillStyle = '#6E5A44'; c.fillRect(0, 0, w, h); const n = 8, cw = w / n, rh = h / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const over = (i + j) % 2 === 0, t = R(), x = i * cw, y = j * rh;
      const g = c.createLinearGradient(0, y, 0, y + rh); g.addColorStop(0, 'rgba(70,52,34,1)'); g.addColorStop(0.45, `rgb(${170 + t * 34},${142 + t * 30},${104 + t * 24})`); g.addColorStop(1, 'rgba(70,52,34,1)');
      c.fillStyle = g; c.fillRect(x - 1, y + 1, cw + 2, rh - 2);
      if (!over) { const v = c.createLinearGradient(x + cw * 0.3, 0, x + cw * 0.7, 0); v.addColorStop(0, '#5E4A34'); v.addColorStop(0.5, '#BC9C72'); v.addColorStop(1, '#5E4A34'); c.fillStyle = v; c.fillRect(x + cw * 0.3, y, cw * 0.4, rh); }
    }
  });
}
/** knitted wool: rows of small V stitches (white; tint with the vertex colour) */
export function knitTex() {
  return canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = '#E8E4DC'; c.fillRect(0, 0, w, h); c.lineCap = 'round';
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * 16, y = j * 16; c.lineWidth = 4; c.strokeStyle = '#FFFDF8'; c.beginPath(); c.moveTo(x + 3, y + 2); c.lineTo(x + 8, y + 13); c.lineTo(x + 13, y + 2); c.stroke(); c.strokeStyle = 'rgba(110,100,90,0.30)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); }
  });
}
/** a soft ragged mist patch (white, alpha); no uniform sheet */
export function mistTex(seed = 405) {
  return canvasTex(256, 128, (c, w, h) => {
    const R = rnd2(seed);
    for (let i = 0; i < 70; i++) { const u = R(), x = 34 + u * (w - 68), y = h * 0.62 + (R() - 0.5) * h * 0.3, r = 10 + R() * 24 * sin(PI * u); const g = c.createRadialGradient(x, y, 0, x, y, r + 2); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4); }
  }, false);
}
