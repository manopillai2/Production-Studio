// Episode 60 "Ringa Ringa Little Roses": painted canvas textures for the garden set (lawn with daisies, sage painted wood, pale cottage
// plaster, slate roof, stepping stones, ground detail, cloud puff, glow) and the two-sided butterfly wings. Opt-in (setting.rose60).
// Every repeating texture tiles seamlessly (strokes are drawn at 3x3 wrap offsets). Copy patterns of Manger58Tex.js; never edit it.
import * as THREE from 'three';

const { PI, sin, cos, floor, max, min } = Math;
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

function make(w, h, draw, { repeat = true, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 8; return t;
}
/** run fn at the 9 wrap offsets so anything drawn near an edge continues on the opposite edge */
function wrap(c, w, h, fn) { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { c.save(); c.translate(dx, dy); fn(); c.restore(); } }
const hex = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
function speckle(c, w, h, R, n, dark = 'rgba(40,50,30,0.10)', light = 'rgba(255,255,240,0.08)') {
  for (let i = 0; i < n; i++) { c.fillStyle = R() < 0.5 ? dark : light; const s = 1 + R() * 2; c.fillRect(R() * w, R() * h, s, s); }
}

/** mid-green lawn #5A9E58 (red/blue ~1.02): blade strokes, faint mowing bands, clover patches and a scatter of daisies; 1 tile = 2 m */
export function lawnTex(seed = 11) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#5A9E58'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(20,50,20,0.03)'; c.fillRect(0, i * h / 8, w, h / 8); }
    for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, r = 14 + R() * 40; const g = c.createRadialGradient(x, y, 1, x, y, r); const d = R() < 0.5; g.addColorStop(0, d ? 'rgba(40,90,50,0.16)' : 'rgba(150,200,120,0.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; wrap(c, w, h, () => c.fillRect(x - r, y - r, r * 2, r * 2)); }
    for (let i = 0; i < 3800; i++) { const x = R() * w, y = R() * h, l = 4 + R() * 11, a = -PI / 2 + (R() - 0.5) * 1.1; c.strokeStyle = R() < 0.5 ? 'rgba(48,104,56,0.55)' : 'rgba(128,190,110,0.5)'; c.lineWidth = 1 + R() * 0.8; wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); }); }
    for (let i = 0; i < 16; i++) { const x = R() * w, y = R() * h, r = 3 + R() * 2.2; wrap(c, w, h, () => { c.fillStyle = '#FFFEF8'; for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; c.beginPath(); c.ellipse(x + cos(a) * r, y + sin(a) * r, r * 0.7, r * 0.3, a, 0, PI * 2); c.fill(); } c.fillStyle = '#F2C94A'; c.beginPath(); c.arc(x, y, r * 0.45, 0, PI * 2); c.fill(); }); }
    speckle(c, w, h, R, 2600);
  });
}

/** greyscale ground detail that multiplies the vertex colours (outer lawn, meadows, hills); 1 tile = 3 m */
export function groundTex(seed = 81) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#dcdcdc'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h, r = 8 + R() * 40; const d = R() < 0.5; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, d ? 'rgba(90,90,90,0.16)' : 'rgba(255,255,255,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; wrap(c, w, h, () => c.fillRect(x - r, y - r, r * 2, r * 2)); }
    for (let i = 0; i < 2600; i++) { const x = R() * w, y = R() * h, l = 4 + R() * 12, a = -PI / 2 + (R() - 0.5) * 1.2; c.strokeStyle = R() < 0.5 ? 'rgba(70,70,70,0.2)' : 'rgba(255,255,255,0.25)'; c.lineWidth = 1; wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); }); }
    speckle(c, w, h, R, 3000, 'rgba(0,0,0,0.12)', 'rgba(255,255,255,0.14)');
  });
}

/** sage-green painted garden wood (bench, gate, fence): grain along u, a few chipped patches showing pale wood; boards run along u */
export function sageWoodTex(seed = 41) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#93AD8E'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) { const y = R() * h, x = R() * w, l = 140 + R() * 330; c.strokeStyle = `rgba(52,74,52,${0.08 + R() * 0.16})`; c.lineWidth = 0.6 + R() * 2.2; wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y + (R() - 0.5) * 5, x + l * 0.6, y + (R() - 0.5) * 5, x + l, y + (R() - 0.5) * 4); c.stroke(); }); }
    for (let i = 0; i < 18; i++) { const x = R() * w, y = R() * h, l = 20 + R() * 70, th = 3 + R() * 5; c.fillStyle = 'rgba(214,200,168,0.55)'; wrap(c, w, h, () => { c.beginPath(); c.roundRect(x, y, l, th, 2); c.fill(); }); }
    for (let i = 0; i < 3; i++) { const y = (i + 0.5) * h / 3; c.fillStyle = 'rgba(40,58,42,0.45)'; c.fillRect(0, y - 1, w, 2.5); }
    speckle(c, w, h, R, 1500, 'rgba(30,50,30,0.12)', 'rgba(255,255,240,0.10)');
  });
}

/** pale blue-white cottage plaster, soft blotches; 1 tile = 1.6 m */
export function plasterTex(seed = 31) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#E9EFF5'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, r = 30 + R() * 80; const d = R() < 0.5; const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, d ? 'rgba(150,170,196,0.14)' : 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; wrap(c, w, h, () => c.fillRect(x - r, y - r, r * 2, r * 2)); }
    speckle(c, w, h, R, 3600, 'rgba(90,110,140,0.10)', 'rgba(255,255,255,0.12)');
  });
}

/** slate-blue roof tiles #6F82A8 in offset rows, tone-varied; 1 tile = 1 m */
export function slateTex(seed = 61) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#56668A'; c.fillRect(0, 0, w, h);
    const rows = 10, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -(r % 2) * 25; while (x < w) { const bw = 50; const t = R(); const y = r * rh;
        wrap(c, w, h, () => { c.fillStyle = hex(98 + t * 26, 116 + t * 24, 160 + t * 20); c.beginPath(); c.roundRect(x + 2, y + 2, bw - 4, rh - 2, [2, 2, 8, 8]); c.fill();
          const g = c.createLinearGradient(0, y, 0, y + rh); g.addColorStop(0, 'rgba(255,255,255,0.14)'); g.addColorStop(1, 'rgba(10,20,50,0.28)'); c.fillStyle = g; c.beginPath(); c.roundRect(x + 2, y + 2, bw - 4, rh - 2, [2, 2, 8, 8]); c.fill(); });
        x += bw; }
    }
    speckle(c, w, h, R, 1400, 'rgba(20,30,60,0.12)', 'rgba(255,255,255,0.08)');
  });
}

/** flat grey-cream garden stones (stepping stones, bird bath); 1 tile = 0.6 m */
export function stoneTex(seed = 23) {
  return make(256, 256, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#BDBAB0'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) { const x = R() * w, y = R() * h, r = 10 + R() * 34; const d = R() < 0.5; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, d ? 'rgba(110,108,100,0.22)' : 'rgba(255,252,240,0.26)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; wrap(c, w, h, () => c.fillRect(x - r, y - r, r * 2, r * 2)); }
    for (let i = 0; i < 14; i++) { const x = R() * w, y = R() * h; c.fillStyle = 'rgba(96,130,84,0.22)'; wrap(c, w, h, () => { c.beginPath(); c.ellipse(x, y, 4 + R() * 8, 3 + R() * 4, R() * 3, 0, PI * 2); c.fill(); }); }
    speckle(c, w, h, R, 1400, 'rgba(60,58,50,0.14)', 'rgba(255,255,250,0.14)');
  });
}

/** soft round glow (white; tint with the sprite colour) */
export function glowTex() {
  return make(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.5)'); g.addColorStop(0.6, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, { repeat: false });
}
/** a soft white cloud puff (round, brighter core) */
export function puffTex() {
  return make(256, 128, (c) => { const R = rnd(5);
    for (let i = 0; i < 46; i++) { const x = 36 + R() * 184, y = 44 + R() * 40 - (1 - Math.abs(x - 128) / 92) * 14, r = 16 + R() * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.6, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  }, { repeat: false });
}

// ------------------------------------------------------------------ butterfly wings
/** the right wing outline in wing units (x outward from the body, y positive = backward; 1 unit = WING.L metres); forewing at y < 0 */
export const WING = { U: 1.04, y0: -0.84, y1: 0.80, L: 0.0675 }; // span = 2 * U * L = 0.1404 m
const OUTLINE_PTS = [[0.0, -0.10], [0.28, -0.46], [0.62, -0.78], [0.92, -0.84], [1.04, -0.62], [0.96, -0.30], [0.80, -0.02], [0.92, 0.28], [0.84, 0.58], [0.60, 0.80], [0.32, 0.64], [0.12, 0.30], [0.0, 0.12]];
export function wingOutline(n = 70) {
  const curve = new THREE.CatmullRomCurve3(OUTLINE_PTS.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal');
  return curve.getPoints(n).map((p) => [Math.max(0, p.x), p.y]);
}
const px = (x, w) => x / WING.U * w, py = (y, h) => (y - WING.y0) / (WING.y1 - WING.y0) * h;
const shade = (hexc, k) => { const c = new THREE.Color(hexc); return `rgb(${Math.round(Math.min(255, c.r * 255 * k))},${Math.round(Math.min(255, c.g * 255 * k))},${Math.round(Math.min(255, c.b * 255 * k))})`; };
function clipWing(c, w, h) { const o = wingOutline(); c.beginPath(); o.forEach(([x, y], i) => (i ? c.lineTo(px(x, w), py(y, h)) : c.moveTo(px(x, w), py(y, h)))); c.closePath(); }
/**
 * a wing texture for the RIGHT wing (the left uses mirrored uvs on the same image). uv: u = x / U, v = 1 - (y - y0) / (y1 - y0).
 * kind 'upper': bright colour, dark border with pale spots, veins. kind 'under': the colour of the rose the butterfly rests on, pale veins and a small eye spot.
 */
export function wingTex(color, kind = 'upper', seed = 7) {
  return make(256, 256, (c, w, h) => {
    const R = rnd(seed); c.clearRect(0, 0, w, h);
    c.save(); clipWing(c, w, h); c.clip();
    if (kind === 'upper') {
      const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, shade(color, 0.72)); g.addColorStop(0.35, shade(color, 1.0)); g.addColorStop(1, shade(color, 1.1)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(255,255,255,0.20)'; c.lineWidth = 2; for (let k = 0; k < 7; k++) { const a = -0.8 + k * 0.28; c.beginPath(); c.moveTo(px(0.02, w), py(0.0, h)); c.lineTo(px(1.0, w), py(Math.sin(a) * 1.0, h)); c.stroke(); }
      const hl = c.createRadialGradient(px(0.5, w), py(-0.35, h), 2, px(0.5, w), py(-0.35, h), w * 0.32); hl.addColorStop(0, 'rgba(255,255,255,0.30)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hl; c.fillRect(0, 0, w, h);
      c.lineWidth = w * 0.085; c.strokeStyle = 'rgba(34,26,44,0.82)'; clipWing(c, w, h); c.stroke();
      c.fillStyle = 'rgba(255,253,246,0.95)'; const o = wingOutline(40); for (let i = 3; i < o.length - 3; i += 3) { const [x, y] = o[i]; if (x < 0.25) continue; c.beginPath(); c.arc(px(x * 0.95, w), py(y * 0.93, h), 3.4 + R() * 1.4, 0, PI * 2); c.fill(); }
    } else {
      const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, shade(color, 0.86)); g.addColorStop(1, shade(color, 1.0)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(255,255,255,0.34)'; c.lineWidth = 2; for (let k = 0; k < 8; k++) { const a = -0.9 + k * 0.26; c.beginPath(); c.moveTo(px(0.02, w), py(0.0, h)); c.lineTo(px(1.0, w), py(Math.sin(a) * 1.02, h)); c.stroke(); }
      c.strokeStyle = 'rgba(70,60,70,0.30)'; c.lineWidth = 1.5; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(px(0.0, w), py(0.0, h), w * (0.3 + k * 0.14), -1.2, 1.2); c.stroke(); }
      c.fillStyle = 'rgba(40,30,50,0.55)'; c.beginPath(); c.arc(px(0.62, w), py(0.4, h), 7, 0, PI * 2); c.fill(); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(px(0.62, w) - 2, py(0.4, h) - 2, 2.4, 0, PI * 2); c.fill();
      c.lineWidth = w * 0.05; c.strokeStyle = 'rgba(60,48,66,0.55)'; clipWing(c, w, h); c.stroke();
    }
    c.restore();
  }, { repeat: false });
}

export const TEX = { lawnTex, groundTex, sageWoodTex, plasterTex, slateTex, stoneTex, glowTex, puffTex, wingTex };
