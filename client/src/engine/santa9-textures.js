// Santa9 textures (canvas, cached, seeded): frost ferns for the window glass (also used by the dream overlay), star wallpaper,
// oak planks, cobbles, knit stripes, braided rug. No text anywhere.
import * as THREE from 'three';
import { rnd } from './Santa9Set-batch.js';

const cache = new Map();
function tex(key, w, h, draw, rep, srgb = true) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } cache.set(key, t); return t;
}

/** One frost fern: a stem that grows from (x,y) toward angle a, with paired side branches that shrink, strokes in white-blue. */
function fern(g, x, y, a, len, depth, seed, w) {
  if (len < 5 || depth > 4) return;
  const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; g.lineWidth = Math.max(0.6, w); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
  const n = Math.max(3, Math.round(len / 9));
  for (let i = 1; i <= n; i++) {
    const k = i / (n + 1); const bx = x + (x2 - x) * k, by = y + (y2 - y) * k; const bl = len * 0.42 * (1 - k * 0.7) * (0.8 + 0.4 * rnd(i, seed + depth));
    for (const s of [-1, 1]) fern(g, bx, by, a + s * (0.9 + 0.25 * rnd(i, seed + 7 + s)), bl, depth + 1, seed + i * 3, w * 0.62);
  }
}
/** Frost on glass, transparent canvas: ferns growing from the corners, a faint haze near the edges, clear centre. */
export function frostCanvas(w = 512, h = 512, seed = 3, { clear = 0.5 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const haze = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * clear * 0.5, w / 2, h / 2, Math.hypot(w, h) * 0.5);
  haze.addColorStop(0, 'rgba(235,244,255,0)'); haze.addColorStop(0.6, 'rgba(235,244,255,0.16)'); haze.addColorStop(1, 'rgba(240,248,255,0.55)'); g.fillStyle = haze; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(244,250,255,0.85)'; g.lineCap = 'round';
  const corners = [[0, 0, 0.78], [w, 0, 2.36], [0, h, -0.78], [w, h, 3.92]];
  corners.forEach(([x, y, a], i) => { for (let j = 0; j < 3; j++) fern(g, x, y, a + (j - 1) * 0.5 + (rnd(i, seed + j) - 0.5) * 0.2, Math.min(w, h) * (0.3 + 0.1 * rnd(j, seed + i)), 0, seed + i * 11 + j, 2.4); });
  for (let i = 0; i < 4; i++) { const t = rnd(i, seed + 40); fern(g, t * w, 0, PI2 / 4 + (rnd(i, 9) - 0.5) * 0.7, h * 0.16, 1, seed + i, 1.6); fern(g, (1 - t) * w, h, -PI2 / 4 + (rnd(i, 8) - 0.5) * 0.7, h * 0.16, 1, seed + 5 + i, 1.6); }
  g.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 120; i++) { const a = rnd(i, seed + 90) * Math.PI * 2, r = (0.42 + 0.1 * rnd(i, seed + 91)) * Math.hypot(w, h) * 0.5; const x = w / 2 + Math.cos(a) * r * 1.1, y = h / 2 + Math.sin(a) * r * 0.95; if (x > 0 && x < w && y > 0 && y < h) g.fillRect(x, y, 1.5, 1.5); }
  return c;
}
const PI2 = Math.PI * 2;
export function frostTexture(w = 512, h = 512, seed = 3, opts) { return tex(`frost${w}x${h}:${seed}:${opts?.clear}`, w, h, (g) => g.drawImage(frostCanvas(w, h, seed, opts), 0, 0)); }

export const starWallpaper = () => tex('wall', 256, 256, (g, w, h) => {
  g.fillStyle = '#F6E7CC'; g.fillRect(0, 0, w, h); g.fillStyle = '#EAD3AE'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 2, h);
  g.fillStyle = '#D9A24C'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 32 + i * 64 + (j % 2) * 32, y = 32 + j * 64; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 4 : 10; const a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
}, [2.4, 1.1]);
export const oakPlanks = () => tex('oak', 256, 256, (g, w, h) => {
  for (let i = 0; i < 8; i++) { const v = 150 + 40 * rnd(i, 5); g.fillStyle = `rgb(${v},${Math.round(v * 0.62)},${Math.round(v * 0.36)})`; g.fillRect(0, i * 32, w, 31); g.strokeStyle = 'rgba(70,35,15,0.35)'; for (let k = 0; k < 6; k++) { g.beginPath(); const y = i * 32 + 3 + k * 5; g.moveTo(0, y); g.bezierCurveTo(80, y + 3 * rnd(k, i), 170, y - 3, w, y + 2); g.stroke(); } g.fillStyle = 'rgba(50,25,10,0.7)'; g.fillRect(0, i * 32 + 31, w, 1); g.fillRect(rnd(i, 2) * w, i * 32, 1.5, 32); }
}, [4, 3]);
export const cobbles = () => tex('cobble', 512, 512, (g, w, h) => {
  g.fillStyle = '#9AA2C0'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 10; c++) { const x = c * 52 + (r % 2) * 26 + (rnd(r, c) - 0.5) * 6, y = r * 32; const v = 185 + 55 * rnd(r * 7 + c, 3); g.fillStyle = `rgb(${v * 0.9 | 0},${v * 0.92 | 0},${Math.min(255, v) | 0})`; g.beginPath(); g.ellipse(x + 24, y + 15, 22, 13.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(x + 22, y + 11, 14, 6, 0, 0, 7); g.fill(); if (rnd(r * 11 + c, 8) > 0.55) { g.fillStyle = 'rgba(246,250,255,0.85)'; g.beginPath(); g.ellipse(x + 24, y + 9, 17, 7, 0, 0, 7); g.fill(); } }
}, [3.4, 3.4]);
export const knitStripes = (a = '#C8323C', b = '#F3E6CC', c = '#1F6B45') => tex(`knit${a}${b}${c}`, 128, 128, (g, w, h) => {
  const cols = [a, b, a, c, b, c]; cols.forEach((k, i) => { g.fillStyle = k; g.fillRect(0, (i * h) / cols.length, w, h / cols.length + 1); });
  g.strokeStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < w; x += 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 3, h); g.stroke(); }
}, [2, 2]);
export const ovalRug = () => tex('rug', 256, 180, (g, w, h) => {
  g.fillStyle = '#B22A32'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { g.strokeStyle = ['#F2DDB0', '#2F6B4A', '#F2DDB0', '#7A1B23'][i]; g.lineWidth = i === 3 ? 10 : 5; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 8 - i * 17, h / 2 - 8 - i * 17, 0, 0, 7); g.stroke(); }
  g.fillStyle = '#F2DDB0'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.arc(w / 2 + Math.cos(a) * 26, h / 2 + Math.sin(a) * 18, 4, 0, 7); g.fill(); }
});
/** Painted picture for the frame on the wall (a snowy cottage), no text. */
export const pictureArt = () => tex('picture', 128, 96, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3A4C8C'); gr.addColorStop(1, '#C7D4F2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#F4F7FF'; g.fillRect(0, 62, w, 34); g.fillStyle = '#A8483E'; g.fillRect(44, 44, 38, 24); g.fillStyle = '#4B3D7A'; g.beginPath(); g.moveTo(38, 46); g.lineTo(63, 26); g.lineTo(88, 46); g.fill(); g.fillStyle = '#FFD982'; g.fillRect(52, 52, 9, 9);
  g.fillStyle = '#FFF'; for (let i = 0; i < 30; i++) g.fillRect(rnd(i, 1) * w, rnd(i, 2) * 60, 1.5, 1.5);
});
export const ridges = (hex = '#ffffff') => tex(`ridge${hex}`, 8, 64, (g, w, h) => { g.fillStyle = hex; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, w, 6); });
