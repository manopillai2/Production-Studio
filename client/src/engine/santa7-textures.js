// "Where Is Santa?" episode 4 (Peekaboo Valley): canvas textures for the code-built set. Browser only (uses canvas), all
// deterministic (hash noise, no Math.random). Every texture is created once and cached.
import * as THREE from 'three';

const { PI, sin, cos } = Math;
export const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const cache = {};
const once = (key, make) => (cache[key] ||= make());

export function canvasOf(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }

export function canvasTex(w, h, draw, { repeat = null, srgb = true, aniso = 16 } = {}) {
  const t = new THREE.CanvasTexture(canvasOf(w, h, draw));
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}

/** Tangent-space normal map from the red channel of a canvas used as a height field (wraps at the edges). */
export function normalFromCanvas(canvas, strength = 2, repeat = true) {
  const w = canvas.width, h = canvas.height; const src = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const H = new Float32Array(w * h); for (let i = 0; i < w * h; i++) H[i] = src[i * 4] / 255;
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const gx = H[y * w + ((x + 1) % w)] - H[y * w + ((x - 1 + w) % w)], gy = H[((y + 1) % h) * w + x] - H[((y - 1 + h) % h) * w + x];
    let nx = -gx * strength, ny = -gy * strength, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const o = (y * w + x) * 4; out[o] = (nx * 0.5 + 0.5) * 255; out[o + 1] = (ny * 0.5 + 0.5) * 255; out[o + 2] = (nz * 0.5 + 0.5) * 255; out[o + 3] = 255;
  }
  const t = new THREE.DataTexture(out, w, h, THREE.RGBAFormat); t.needsUpdate = true; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 16;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Soft round glow used for halos and the round flake edge. */
export const haloTex = () => once('halo', () => canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.28, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, { aniso: 1 }));

/** Fine sparkle bumps for snow: thousands of tiny crystals plus soft wind drifts. */
export const snowNormal = () => once('snowN', () => {
  const cv = canvasOf(512, 512, (c, w) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 260; i++) { const x = rnd(i, 1) * w, y = rnd(i, 2) * w, r = 14 + 40 * rnd(i, 3) ** 2; const g = c.createRadialGradient(x, y, 0, x, y, r); const v = rnd(i, 4) > 0.5 ? 255 : 0; g.addColorStop(0, `rgba(${v},${v},${v},0.16)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 9000; i++) { const v = Math.round(rnd(i, 7) * 255); c.fillStyle = `rgba(${v},${v},${v},0.8)`; const s = 1 + (rnd(i, 8) > 0.8 ? 1 : 0); c.fillRect(rnd(i, 5) * w, rnd(i, 6) * w, s, s); }
  });
  return normalFromCanvas(cv, 2.4);
});

/** Ice: faint scratch normal (long thin scratches plus short clusters). */
export const iceNormal = () => once('iceN', () => {
  const cv = canvasOf(1024, 512, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); c.lineCap = 'round';
    for (let i = 0; i < 110; i++) { const x = rnd(i, 1) * w, y = rnd(i, 2) * h, L = 60 + 380 * rnd(i, 3) ** 2, a = (rnd(i, 4) - 0.5) * 1.3; const v = rnd(i, 5) > 0.5 ? 235 : 25; c.strokeStyle = `rgba(${v},${v},${v},${0.18 + 0.32 * rnd(i, 6)})`; c.lineWidth = 0.8 + 1.4 * rnd(i, 7); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * L * 0.5, y + sin(a) * L * 0.5 + (rnd(i, 8) - 0.5) * 20, x + cos(a) * L, y + sin(a) * L); c.stroke(); }
    for (let k = 0; k < 24; k++) { const cx = rnd(k, 11) * w, cy = rnd(k, 12) * h; for (let j = 0; j < 9; j++) { const a = rnd(k * 9 + j, 13) * PI * 2, L = 8 + 30 * rnd(k * 9 + j, 14); c.strokeStyle = `rgba(${j % 2 ? 235 : 25},${j % 2 ? 235 : 25},${j % 2 ? 235 : 25},0.4)`; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + cos(a) * L, cy + sin(a) * L); c.stroke(); } }
  });
  return normalFromCanvas(cv, 1.6, false);
});

/** Ice colour: deep blue centre, frosty pale edge (uv runs across the ellipse), pale cracks and trapped bubbles. */
export const iceMap = () => once('iceM', () => canvasTex(1024, 512, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, '#9FC8E8'); g.addColorStop(0.62, '#B4D3EC'); g.addColorStop(0.9, '#D6E8F6'); g.addColorStop(1, '#EAF3FB'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const x = rnd(i, 21) * w, y = rnd(i, 22) * h, r = 30 + 90 * rnd(i, 23); const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rnd(i, 24) > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(70,120,175,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
  c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = rnd(i, 31) * w, y = rnd(i, 32) * h; c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); let px = x, py = y; for (let s = 0; s < 5; s++) { px += (rnd(i * 5 + s, 33) - 0.4) * 70; py += (rnd(i * 5 + s, 34) - 0.5) * 40; c.lineTo(px, py); } c.stroke(); }
  for (let i = 0; i < 140; i++) { c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1; c.beginPath(); c.arc(rnd(i, 41) * w, rnd(i, 42) * h, 1.5 + 4 * rnd(i, 43), 0, 7); c.stroke(); }
}, { aniso: 8 }));

/** White birch bark with dark horizontal lenticel marks (tiles around the trunk). */
export const barkTex = () => once('bark', () => canvasTex(256, 512, (c, w, h) => {
  c.fillStyle = '#F1EFE8'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const x = rnd(i, 1) * w, v = Math.round(206 + 36 * rnd(i, 2)); c.fillStyle = `rgba(${v},${v - 3},${v - 10},0.35)`; c.fillRect(x, rnd(i, 3) * h, 2 + 7 * rnd(i, 4), 20 + 120 * rnd(i, 5)); }
  const mark = (x, y, mw, mh, a, col) => { for (const dx of [-w, 0, w]) { c.fillStyle = col.replace('A', a); c.beginPath(); c.ellipse(x + dx, y, mw / 2, mh / 2, 0, 0, 7); c.fill(); } };
  for (let i = 0; i < 74; i++) { const x = rnd(i, 11) * w, y = rnd(i, 12) * h, mw = 12 + 56 * rnd(i, 13) ** 1.5, mh = 3 + 5 * rnd(i, 14); mark(x, y, mw, mh, 0.55 + 0.4 * rnd(i, 15), 'rgba(34,30,28,A)'); if (rnd(i, 16) > 0.55) mark(x + 3, y + mh * 0.6, mw * 0.8, mh * 0.5, 0.35, 'rgba(110,92,80,A)'); }
  for (let i = 0; i < 9; i++) { const x = rnd(i, 51) * w, y = rnd(i, 52) * h; mark(x, y, 26 + 20 * rnd(i, 53), 16 + 20 * rnd(i, 54), 0.45, 'rgba(48,40,36,A)'); }
  c.strokeStyle = 'rgba(150,140,126,0.4)'; c.lineWidth = 1; for (let i = 0; i < 60; i++) { const y = rnd(i, 61) * h, x = rnd(i, 62) * w, L = 20 + 70 * rnd(i, 63); c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y + (rnd(i, 64) - 0.5) * 3); c.stroke(); }
}, { repeat: [1, 1] }));

/** Log end grain: bark rim, growth rings, centre pith, radial checks. */
export const endGrainTex = () => once('grain', () => canvasTex(256, 256, (c) => {
  c.fillStyle = '#5A3A22'; c.fillRect(0, 0, 256, 256);
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 118); g.addColorStop(0, '#E4B878'); g.addColorStop(1, '#D1A064'); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill();
  for (let r = 6; r < 112; r += 4 + rnd(r, 1) * 3) { c.strokeStyle = `rgba(120,76,36,${0.22 + 0.25 * rnd(r, 2)})`; c.lineWidth = 1 + rnd(r, 3) * 1.4; c.beginPath(); for (let a = 0; a <= 64; a++) { const t = (a / 64) * PI * 2; const rr = r + 2.2 * sin(t * 3 + r) + 1.4 * sin(t * 5 + r * 2); c[a ? 'lineTo' : 'moveTo'](128 + cos(t) * rr + 3, 128 + sin(t) * rr - 2); } c.stroke(); }
  c.fillStyle = '#7A4C26'; c.beginPath(); c.arc(131, 126, 5, 0, 7); c.fill();
  c.strokeStyle = 'rgba(70,42,20,0.65)'; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const a = rnd(i, 9) * PI * 2, L = 40 + 55 * rnd(i, 8); c.beginPath(); c.moveTo(131 + cos(a) * 8, 126 + sin(a) * 8); c.lineTo(131 + cos(a + 0.05) * L, 126 + sin(a + 0.05) * L); c.stroke(); }
}, { aniso: 8 }));

/** Log bark (side of the cylinder): dark brown with vertical furrows. */
export const logBarkTex = () => once('logbark', () => canvasTex(128, 128, (c, w, h) => {
  c.fillStyle = '#6A4429'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const v = Math.round(60 + 50 * rnd(i, 1)); c.fillStyle = `rgba(${v + 30},${v + 4},${v - 22},0.8)`; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * h, 1.5 + 2.5 * rnd(i, 4), 14 + 60 * rnd(i, 5)); }
}, { aniso: 8 }));

/** A bundle of straw blades with alpha, for the cards that stick out of the bale. */
export const strawCardTex = () => once('strawcard', () => canvasTex(128, 128, (c) => {
  c.clearRect(0, 0, 128, 128); c.lineCap = 'round';
  const cols = ['#EBC95C', '#D9AE42', '#F3DC8A', '#BE8E2E', '#E6BE4E'];
  for (let i = 0; i < 12; i++) { const x0 = 18 + 92 * rnd(i, 1), lean = (rnd(i, 2) - 0.5) * 70, top = 8 + 30 * rnd(i, 3); c.strokeStyle = cols[i % 5]; c.lineWidth = 2.2 + 2 * rnd(i, 4); c.beginPath(); c.moveTo(x0, 128); c.quadraticCurveTo(x0 + lean * 0.3, 70, x0 + lean, top); c.stroke(); }
}, { aniso: 4 }));

/** Wound straw on the skin of the bale (u runs around the bale). */
export const strawSkinTex = () => once('strawskin', () => canvasTex(512, 256, (c, w, h) => {
  c.fillStyle = '#D6AC48'; c.fillRect(0, 0, w, h);
  const cols = ['#EBCB66', '#C99A36', '#E0B84F', '#B58A2C', '#F1D98A'];
  for (let i = 0; i < 3400; i++) { c.strokeStyle = cols[i % 5]; c.globalAlpha = 0.5 + 0.4 * rnd(i, 3); c.lineWidth = 1 + rnd(i, 4) * 1.6; const x = rnd(i, 1) * w, y = rnd(i, 2) * h, L = 24 + 110 * rnd(i, 5); c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y + (rnd(i, 6) - 0.5) * 7); c.stroke(); }
  c.globalAlpha = 1; for (let i = 0; i < 5; i++) { const y = (i + 0.5) * (h / 5) + (rnd(i, 7) - 0.5) * 6; c.fillStyle = 'rgba(120,84,24,0.22)'; c.fillRect(0, y, w, 3); }
}, { aniso: 8 }));

/** Spiral wound straw on the round faces of the bale. */
export const strawCapTex = () => once('strawcap', () => canvasTex(256, 256, (c) => {
  c.fillStyle = '#CFA23E'; c.fillRect(0, 0, 256, 256); const cols = ['#EBCB66', '#B58A2C', '#E0B84F', '#9E7424'];
  for (let k = 0; k < 6; k++) { c.strokeStyle = cols[k % 4]; c.lineWidth = 2.2; c.globalAlpha = 0.7; c.beginPath(); for (let a = 0; a < 900; a++) { const t = a * 0.07 + k * (PI / 3); const r = 3 + a * 0.138 + 1.2 * sin(a * 0.3 + k); c[a ? 'lineTo' : 'moveTo'](128 + cos(t) * r, 128 + sin(t) * r); } c.stroke(); }
  c.globalAlpha = 1; c.fillStyle = 'rgba(90,60,16,0.35)'; c.beginPath(); c.arc(128, 128, 9, 0, 7); c.fill();
}, { aniso: 8 }));

/** Cottage window: warm glow with a dark frame and cross bars; tinted per instance (on = warm, off = dusk blue). */
export const windowTex = () => once('window', () => canvasTex(64, 80, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h * 0.55, 3, w / 2, h * 0.55, h * 0.62); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#C9B08A'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#2E1C10'; c.fillRect(0, 0, w, 4); c.fillRect(0, h - 4, w, 4); c.fillRect(0, 0, 4, h); c.fillRect(w - 4, 0, 4, h); c.fillRect(w / 2 - 2, 0, 4, h); c.fillRect(0, h * 0.42, w, 4);
}, { aniso: 4 }));

export const cloudTex = () => once('cloud', () => canvasTex(256, 64, (c, w, h) => {
  for (let i = 0; i < 26; i++) { const x = 30 + (w - 60) * rnd(i, 1), y = h * (0.35 + 0.3 * rnd(i, 2)), r = 12 + 18 * rnd(i, 3); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
}, { aniso: 1 }));
