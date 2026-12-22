// Episode 66 "Silent Night": painted canvas textures and geometry helpers for Silent66Set / Flora / Sky. Copied from Sheep63Tex.js (never edited); limestoneTex added at the end. Near-white light.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, floor, max, min, abs, hypot } = Math;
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
function speckle(c, w, h, R, n, dark = 'rgba(60,40,20,0.10)', light = 'rgba(255,240,210,0.08)') {
  for (let i = 0; i < n; i++) { c.fillStyle = R() < 0.5 ? dark : light; const s = 1 + R() * 2; c.fillRect(R() * w, R() * h, s, s); }
}

/** coursed sandstone blocks, tone-varied, soft mortar (house walls and the stable front) */
export function sandstoneTex(seed = 11) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#9a9080'; c.fillRect(0, 0, w, h);
    const rows = 6, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -R() * 80;
      while (x < w) {
        const bw = 70 + R() * 90, y = r * rh, tone = R();
        const base = [226 + tone * 20, 216 + tone * 20, 194 + tone * 20];
        wrap(c, w, h, () => {
          c.fillStyle = hex(...base); c.beginPath(); c.roundRect(x + 3, y + 3, bw - 6, rh - 6, 8); c.fill();
          const g = c.createLinearGradient(0, y, 0, y + rh); g.addColorStop(0, 'rgba(255,250,238,0.22)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(62,52,40,0.20)');
          c.fillStyle = g; c.beginPath(); c.roundRect(x + 3, y + 3, bw - 6, rh - 6, 8); c.fill();
        });
        x += bw;
      }
    }
    for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, l = 20 + R() * 70; c.strokeStyle = `rgba(100,88,70,${0.05 + R() * 0.07})`; c.lineWidth = 1 + R() * 2; wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + (R() - 0.5) * 6); c.stroke(); }); }
    speckle(c, w, h, R, 2600); 
  });
}

/** rough coursed sandstone: uneven rectangular blocks in 4 rows, chipped corners, grey-tan tones, a little moss (the stable walls) */
export function roughStoneTex(seed = 23) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#5f574a'; c.fillRect(0, 0, w, h);
    const rows = 4; let y = 0;
    for (let r = 0; r < rows; r++) {
      const rh = h / rows * (0.9 + R() * 0.2) * (r === rows - 1 ? 0 : 1) || h - y; let x = -R() * 120; const yy = y;
      while (x < w) {
        const bw = 110 + R() * 150, tone = R(), top = 3 + R() * 4, bot = 3 + R() * 4;
        const base = [214 + tone * 28, 206 + tone * 28, 186 + tone * 26];
        wrap(c, w, h, () => {
          c.fillStyle = hex(...base); c.beginPath(); c.roundRect(x + 5, yy + top, bw - 10, rh - top - bot, [14 + R() * 8, 9, 14, 8]); c.fill();
          const g = c.createLinearGradient(0, yy, 0, yy + rh); g.addColorStop(0, 'rgba(255,251,240,0.28)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(56,48,40,0.30)');
          c.fillStyle = g; c.beginPath(); c.roundRect(x + 5, yy + top, bw - 10, rh - top - bot, 12); c.fill();
          for (let k = 0; k < 14; k++) { c.fillStyle = R() < 0.5 ? 'rgba(78,68,55,0.16)' : 'rgba(255,248,232,0.12)'; c.beginPath(); c.ellipse(x + R() * bw, yy + R() * rh, 3 + R() * 9, 2 + R() * 5, R() * 3, 0, PI * 2); c.fill(); }
          if (R() < 0.12) { c.fillStyle = 'rgba(95,120,70,0.20)'; c.beginPath(); c.ellipse(x + bw * 0.5, yy + rh * 0.85, bw * 0.3, rh * 0.12, 0, 0, PI * 2); c.fill(); }
        });
        x += bw;
      }
      y += rh;
    }
    speckle(c, w, h, R, 3200);
  });
}

/** warm sandstone plaster with soft blotches (village houses); mortar lines only faintly */
export function plasterTex(seed = 31) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#eadbcc'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, r = 30 + R() * 80; const g = c.createRadialGradient(x, y, 2, x, y, r); const d = R() < 0.5; g.addColorStop(0, d ? 'rgba(150,110,70,0.14)' : 'rgba(255,240,210,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; wrap(c, w, h, () => c.fillRect(x - r, y - r, r * 2, r * 2)); }
    c.strokeStyle = 'rgba(120,90,55,0.10)'; c.lineWidth = 2;
    for (let r = 1; r < 5; r++) { c.beginPath(); c.moveTo(0, r * h / 5 + (R() - 0.5) * 6); c.lineTo(w, r * h / 5 + (R() - 0.5) * 6); c.stroke(); }
    speckle(c, w, h, R, 4200);
  });
}

/** aged oak: grain along u, knots, cracks, weathered grey streaks */
export function woodTex(seed = 41, base = [120, 100, 80]) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = hex(...base); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const y = R() * h, t = R(); const l = 160 + R() * 340, x = R() * w;
      c.strokeStyle = `rgba(${40 + t * 40},${25 + t * 25},12,${0.10 + R() * 0.22})`; c.lineWidth = 0.6 + R() * 2.6;
      wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y + (R() - 0.5) * 6, x + l * 0.6, y + (R() - 0.5) * 6, x + l, y + (R() - 0.5) * 5); c.stroke(); });
    }
    for (let i = 0; i < 26; i++) { const y = R() * h, x = R() * w, l = 120 + R() * 260; c.strokeStyle = 'rgba(190,175,150,0.13)'; c.lineWidth = 2 + R() * 6; wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + (R() - 0.5) * 8); c.stroke(); }); }
    for (let i = 0; i < 4; i++) { const x = R() * w, y = R() * h; for (let k = 4; k > 0; k--) { c.strokeStyle = `rgba(50,30,15,${0.14 + (4 - k) * 0.05})`; c.lineWidth = 2; wrap(c, w, h, () => { c.beginPath(); c.ellipse(x, y, k * 8, k * 4, 0, 0, PI * 2); c.stroke(); }); } c.fillStyle = 'rgba(40,24,10,0.5)'; wrap(c, w, h, () => { c.beginPath(); c.ellipse(x, y, 5, 3, 0, 0, PI * 2); c.fill(); }); }
    for (let i = 0; i < 5; i++) { const x = R() * w, y = R() * h, l = 60 + R() * 120; c.strokeStyle = 'rgba(25,14,6,0.55)'; c.lineWidth = 1.4; wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + (R() - 0.5) * 4); c.stroke(); }); }
    speckle(c, w, h, R, 1800);
  });
}

/** four boards per tile (u) with dark seams and nail heads: doors, fence rails, shutters; boards run along u */
export function plankTex(seed = 53) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); const n = 4, ph = h / n;
    for (let i = 0; i < n; i++) {
      const t = R(); c.fillStyle = hex(114 + t * 24, 96 + t * 20, 76 + t * 14); c.fillRect(0, i * ph, w, ph);
      for (let k = 0; k < 26; k++) { const y = i * ph + R() * ph, x = R() * w, l = 100 + R() * 260; c.strokeStyle = `rgba(45,28,12,${0.10 + R() * 0.2})`; c.lineWidth = 0.6 + R() * 2; wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + (R() - 0.5) * 4); c.stroke(); }); }
      c.fillStyle = 'rgba(25,14,6,0.8)'; c.fillRect(0, i * ph, w, 3); c.fillStyle = 'rgba(255,235,200,0.10)'; c.fillRect(0, i * ph + 4, w, 2);
      c.fillStyle = 'rgba(30,26,22,0.8)'; for (const x of [28, w - 28]) { c.beginPath(); c.arc(x, i * ph + ph / 2, 3.5, 0, PI * 2); c.fill(); }
    }
    speckle(c, w, h, R, 1600);
  });
}

/** thatch: shaggy straw strokes running along v (down the slope), tone-varied, no regular bands */
export function thatchTex(seed = 61) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#716650'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) {
      const x = R() * w, y = R() * h, l = 40 + R() * 170, t = R() ** 1.4; c.strokeStyle = hex(120 + t * 96, 112 + t * 90, 90 + t * 80); c.globalAlpha = 0.4 + R() * 0.55; c.lineWidth = 0.8 + R() * 2.2;
      const dx = (R() - 0.5) * 36; wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + dx * 0.3, y + l * 0.3, x + dx * 0.8, y + l * 0.7, x + dx, y + l); c.stroke(); });
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 60; i++) { const x = R() * w, y = R() * h, r = 20 + R() * 60; const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, R() < 0.5 ? 'rgba(48,40,30,0.22)' : 'rgba(232,222,196,0.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; wrap(c, w, h, () => c.fillRect(x - r, y - r, r * 2, r * 2)); }
  });
}

/** loose straw/hay, strokes in every direction on a dark gap colour */
export function strawTex(seed = 71) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#7a6a48'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3800; i++) {
      const x = R() * w, y = R() * h, l = 24 + R() * 70, a = R() * PI * 2, t = R(); c.strokeStyle = hex(196 + t * 34, 184 + t * 34, 148 + t * 40); c.globalAlpha = 0.5 + R() * 0.5; c.lineWidth = 1.2 + R() * 1.8;
      wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); });
    }
    c.globalAlpha = 1;
  });
}

/** greyscale-ish ground detail that multiplies the vertex colours (grass, earth, tawny hills); 1 tile = 3 m */
export function groundTex(seed = 81) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#d9d9d9'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const x = R() * w, y = R() * h, r = 8 + R() * 40; const d = R() < 0.5; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, d ? 'rgba(90,90,90,0.18)' : 'rgba(255,255,255,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; wrap(c, w, h, () => c.fillRect(x - r, y - r, r * 2, r * 2)); }
    for (let i = 0; i < 2600; i++) { const x = R() * w, y = R() * h, l = 4 + R() * 12, a = -PI / 2 + (R() - 0.5) * 1.2; c.strokeStyle = R() < 0.5 ? 'rgba(70,70,70,0.22)' : 'rgba(255,255,255,0.25)'; c.lineWidth = 1; wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); }); }
    speckle(c, w, h, R, 3000, 'rgba(0,0,0,0.12)', 'rgba(255,255,255,0.14)');
  });
}

/** cream linen / wool weave (swaddle-style cloth, manger cloth, bale blanket); stripes optional */
export function weaveTex(seed = 91, stripe = null) {
  return make(256, 256, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#efe4cb'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { c.fillStyle = `rgba(120,95,60,${0.07 + R() * 0.07})`; c.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 3) { c.fillStyle = `rgba(255,250,235,${0.10 + R() * 0.10})`; c.fillRect(x, 0, 1, h); }
    if (stripe) for (const [y, hh, col] of stripe) { c.fillStyle = col; c.fillRect(0, y * h, w, hh * h); }
    speckle(c, w, h, R, 600);
  });
}

/** woven rug / wall hanging: many fine, soft stripes (indigo, rose, teal, ochre on cream, each blended 40-55 % toward the cream so the contrast stays low), bands along v, weave grain.
 *  One tile = 1 texel metre; the stripe period is 1/6 of the tile. Colour stays (PLAN-C colour script), no grey. */
export function rugTex(seed = 95) {
  return make(256, 256, (c, w, h) => {
    const R = rnd(seed); const cream = [236, 224, 200]; c.fillStyle = hex(...cream); c.fillRect(0, 0, w, h);
    const mix = (rgb, k) => hex(...rgb.map((v, i) => cream[i] + (v - cream[i]) * k));
    const cols = [[70, 96, 196], [226, 104, 134], [40, 170, 162], [236, 184, 76]]; // indigo, rose, teal, ochre
    const period = h / 6; const pat = [[0.0, 0.16, 0], [0.26, 0.05, 1], [0.34, 0.12, 2], [0.52, 0.04, 3], [0.60, 0.16, 0], [0.84, 0.05, 1]]; // [start, width, colour] as fractions of one period
    for (let k = 0; k < 6; k++) for (const [st, wd, ci] of pat) { c.fillStyle = mix(cols[ci], 0.62); c.fillRect(0, (k + st) * period, w, wd * period); }
    for (let k = 0; k < 12; k++) { c.fillStyle = mix(cols[(k * 3) % 4], 0.35); c.fillRect(0, (k + 0.5) * period / 2, w, 1.2); } // pinstripes
    for (let y = 0; y < h; y += 3) { c.fillStyle = `rgba(120,95,60,${0.05 + R() * 0.05})`; c.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 3) { c.fillStyle = `rgba(255,250,235,${0.08 + R() * 0.08})`; c.fillRect(x, 0, 1, h); }
    speckle(c, w, h, R, 600);
  });
}

/** soft round glow (white; tint with the sprite colour) */
export function glowTex() {
  return make(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.5)'); g.addColorStop(0.6, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, { repeat: false });
}
/** the Star of Bethlehem's four long soft rays (a cross) with a tight bright core; rays are thin and fade to nothing at the edge */
export function raysTex() {
  return make(512, 512, (c) => {
    const C = 256; c.fillStyle = '#000'; c.clearRect(0, 0, 512, 512); c.globalCompositeOperation = 'lighter';
    for (const [a, len, wid] of [[0, 250, 9], [PI / 2, 250, 9], [PI / 4, 130, 5], [-PI / 4, 130, 5]]) {
      c.save(); c.translate(C, C); c.rotate(a);
      const g = c.createLinearGradient(-len, 0, len, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.42, 'rgba(255,255,255,0.28)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(0.58, 'rgba(255,255,255,0.28)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(-len, 0); c.quadraticCurveTo(0, -wid, len, 0); c.quadraticCurveTo(0, wid, -len, 0); c.fill(); c.restore();
    }
    const g = c.createRadialGradient(C, C, 0, C, C, 70); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  }, { repeat: false });
}
/** wispy cloud puff */
export function puffTex() {
  return make(128, 64, (c, w, h) => { const R = rnd(5); for (let i = 0; i < 22; i++) { const x = 18 + R() * 92, y = 22 + R() * 20, r = 8 + R() * 14; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } }, { repeat: false });
}
export const TEXBASE = { sandstoneTex, roughStoneTex, plasterTex, woodTex, plankTex, thatchTex, strawTex, groundTex, weaveTex, glowTex, raysTex, puffTex, rugTex };

/** soft ripple stripes for the stream (the water material multiplies it); 1 tile = 2 m along the stream */
export function rippleTex() {
  return make(256, 256, (c, w, h) => { const R = rnd(17); c.fillStyle = '#c9e6e8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, l = 16 + R() * 56; c.strokeStyle = R() < 0.5 ? 'rgba(255,255,255,0.75)' : 'rgba(20,90,110,0.38)'; c.lineWidth = 0.8 + R() * 1.8; wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y - 3, x + l * 0.6, y + 3, x + l, y); c.stroke(); }); }
    for (let i = 0; i < 14; i++) { const x = R() * w, y = R() * h; wrap(c, w, h, () => { c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, 6 + R() * 8, 2 + R() * 2, 0, 0, PI * 2); c.stroke(); }); } // ring ripples / sky glints
  });
}

// ---------------------------------------------------------------- Sheep63 additions
/** pale cool hay (PLAN-C 2.6: about #C8B688, never orange): strokes in every direction on a grey-brown gap colour */
export function hayTex(seed = 73) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#857C64'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) {
      const x = R() * w, y = R() * h, l = 22 + R() * 66, a = R() * PI * 2, t = R(); c.strokeStyle = hex(186 + t * 36, 178 + t * 34, 138 + t * 40); c.globalAlpha = 0.5 + R() * 0.5; c.lineWidth = 1.2 + R() * 1.8;
      wrap(c, w, h, () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * l, y + sin(a) * l); c.stroke(); });
    }
    c.globalAlpha = 1;
  });
}
/** one painted gate letter on a transparent ground: fat cartoon capital, white outline, soft inner highlight */
export function letterTex(ch, color) {
  return make(128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 112px "Arial Black", Impact, "Helvetica Neue", Arial, sans-serif'; c.lineJoin = 'round';
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 14; c.strokeText(ch, w / 2, h / 2 + 5); c.fillStyle = color; c.fillText(ch, w / 2, h / 2 + 5);
    c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 8, 0, h - 8); g.addColorStop(0, 'rgba(255,255,255,0.32)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.12)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  }, { repeat: false });
}
/** concentric ripple rings (white on transparent) for mud and puddles */
export function ringTex() {
  return make(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (const [r, a, lw] of [[112, 0.55, 5], [84, 0.4, 4], [56, 0.3, 3]]) { c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = lw; c.beginPath(); c.arc(w / 2, h / 2, r, 0, PI * 2); c.stroke(); } }, { repeat: false });
}
/** fluffy cumulus puff: several soft overlapping discs, flat grey-blue underside (white sprite; tinted by the material) */
export function cumulusTex(seed = 9) {
  return make(256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); const R = rnd(seed);
    for (let i = 0; i < 26; i++) { const x = 40 + R() * 176, y = 40 + R() * 36 - (1 - Math.abs(x - 128) / 128) * 14, r = 16 + R() * 26; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.6, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    const g2 = c.createLinearGradient(0, h * 0.5, 0, h * 0.85); g2.addColorStop(0, 'rgba(120,140,175,0)'); g2.addColorStop(1, 'rgba(120,140,175,0.35)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g2; c.fillRect(0, 0, w, h);
  }, { repeat: false });
}
export const TEX = { ...TEXBASE, rippleTex, hayTex, letterTex, ringTex, cumulusTex, flagTex };

// ------------------------------------------------------------------ shared helpers (math, materials, primitives, bake)
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const col = (c) => new THREE.Color(c);
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const up = (t, a, len = 0.35) => smooth((t - a) / len);
export const rad = (d) => d * PI / 180;
export { rnd };
export const MATS = new Map();
export function M(color, o = {}) { const key = color + JSON.stringify(o); if (!MATS.has(key)) MATS.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o })); return MATS.get(key); }
export const tm = (map, o = {}) => new THREE.MeshStandardMaterial({ map, color: '#ffffff', roughness: 0.92, metalness: 0, ...o });
export const vcMat = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, ...o });
/** the shared vertex-colour materials of the baked world (all painted geometry merges into a few draw calls) */
export const VCM = vcMat(); export const VCM2 = vcMat({ side: THREE.DoubleSide, roughness: 0.85 });
export const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent?.add(m); return m; };
/** fill a geometry's colour attribute with one colour (needed for every geometry in a vertexColors material) */
export function paint(geo, c) { const n = geo.attributes.position.count; const k = col(c); const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; }
/** painted mesh in the shared vertex-colour material */
export const vmesh = (geo, c, x = 0, y = 0, z = 0, parent, mat = VCM) => mesh(paint(geo, c), mat, x, y, z, parent);
export const ball = (r, mat, x, y, z, parent, sc, ws = 12, hs = 8) => { const m = mesh(new THREE.SphereGeometry(r, ws, hs), mat, x, y, z, parent); if (sc) m.scale.set(...sc); return m; };
export const vball = (r, c, x, y, z, parent, sc, ws = 10, hs = 7) => { const m = vmesh(new THREE.SphereGeometry(r, ws, hs), c, x, y, z, parent); if (sc) m.scale.set(...sc); return m; };
export const cyl = (r0, r1, h, mat, x, y, z, parent, seg = 12) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z, parent);
export const vcyl = (r0, r1, h, c, x, y, z, parent, seg = 10) => vmesh(new THREE.CylinderGeometry(r0, r1, h, seg), c, x, y, z, parent);
export const torus = (r, tube, mat, x, y, z, parent, arc = PI * 2, seg = 20) => mesh(new THREE.TorusGeometry(r, tube, 6, seg, arc), mat, x, y, z, parent);
export const vtorus = (r, tube, c, x, y, z, parent, arc = PI * 2, seg = 16) => vmesh(new THREE.TorusGeometry(r, tube, 6, seg, arc), c, x, y, z, parent);
function rodTo(m, a, b) { const A = V(...a), B = V(...b), d = B.clone().sub(A); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }
export const rod = (a, b, r, mat, parent, seg = 6) => rodTo(cyl(r, r, V(...b).distanceTo(V(...a)), mat, 0, 0, 0, parent, seg), a, b);
export const vrod = (a, b, r, c, parent, seg = 6) => rodTo(vcyl(r, r, V(...b).distanceTo(V(...a)), c, 0, 0, 0, parent, seg), a, b);
export const group = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent?.add(g); return g; };
/** box whose uvs follow its real size: one texture tile = `texel` metres; `vertical` runs the grain up the side faces; `c` paints it (vertex-colour materials) */
export function bx(w, h, d, mat, x, y, z, parent, { ry = 0, rx = 0, rz = 0, texel = 1, vertical = false, off = [0, 0], c = null } = {}) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; const u = uv.getX(i), q = uv.getY(i); const [a, b] = dims[f];
    if (vertical && f !== 2 && f !== 3) uv.setXY(i, q * b / texel + off[0], u * a / texel + off[1]); else uv.setXY(i, u * a / texel + off[0], q * b / texel + off[1]); }
  if (c) paint(g, c);
  const m = mesh(g, mat, x, y, z, parent); m.rotation.set(rx, ry, rz); return m;
}
/** painted box in the shared vertex-colour material (o.mat picks another vertex-colour material) */
export const vbx = (w, h, d, c, x, y, z, parent, o = {}) => bx(w, h, d, o.mat || VCM, x, y, z, parent, { ...o, c });
/** merge every mesh under `root` into one mesh per material and shadow flags; shadows are dropped for anything 25 m or more from the look point (PLAN-C 4c) */
export function bake(root, parent, { lookX = -2, lookZ = -1, far = 25 } = {}) {
  root.updateMatrixWorld(true); const bins = new Map(); const ctr = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal' && n !== 'uv' && !(n === 'color' && o.material.vertexColors)) g.deleteAttribute(n);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (o.material.vertexColors && !g.attributes.color) paint(g, '#ffffff');
    g.applyMatrix4(o.matrixWorld); g.computeBoundingBox(); g.boundingBox.getCenter(ctr);
    const cast = o.castShadow && hypot(ctr.x - lookX, ctr.z - lookZ) < far;
    const key = o.material.uuid + (cast ? 'c' : '') + (o.receiveShadow ? 'r' : '');
    if (!bins.has(key)) bins.set(key, { mat: o.material, cast, recv: o.receiveShadow, list: [] }); bins.get(key).list.push(g);
  });
  for (const b of bins.values()) { const m = new THREE.Mesh(mergeGeometries(b.list), b.mat); m.castShadow = b.cast; m.receiveShadow = b.recv; parent.add(m); }
}
export const tintGeo = (geo, fn) => { const n = geo.attributes.position.count; const a = new Float32Array(n * 3); const P = geo.attributes.position; const c = new THREE.Color(); for (let i = 0; i < n; i++) { fn(c, P.getX(i), P.getY(i), P.getZ(i), i); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
/** a tube along `pts` (parallel transport frames); r(u, a) radius, c(color, u, a, i) per-vertex colour */
export function tubeGeo(pts, r, c, seg = 8) {
  const N = pts.length - 1; const pos = [], nor = [], colr = [], idx = []; let n = null; const cc = new THREE.Color();
  for (let i = 0; i <= N; i++) {
    const T = (i === 0 ? pts[1].clone().sub(pts[0]) : i === N ? pts[N].clone().sub(pts[N - 1]) : pts[i + 1].clone().sub(pts[i - 1])).normalize();
    if (!n) n = abs(T.y) > 0.9 ? V(1, 0, 0).cross(T).normalize() : V(0, 1, 0).cross(T).normalize(); else n = n.clone().addScaledVector(T, -n.dot(T)).normalize();
    const b = T.clone().cross(n); const u = i / N;
    for (let k = 0; k <= seg; k++) { const a = k / seg * PI * 2; const d = n.clone().multiplyScalar(cos(a)).addScaledVector(b, sin(a)); const rr = r(u, a);
      pos.push(pts[i].x + d.x * rr, pts[i].y + d.y * rr, pts[i].z + d.z * rr); nor.push(d.x, d.y, d.z); c(cc, u, a, i); colr.push(cc.r, cc.g, cc.b); }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < seg; k++) { const a = i * (seg + 1) + k, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); return g;
}
/** lumpy displaced ball with vertex colours (tree crowns, rocks, hay mounds, blossom clouds) */
export function lump(r, detail, sc, seed, colorFn, amp = 0.16) {
  let g = new THREE.IcosahedronGeometry(r, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); const P = g.attributes.position; const R = rnd(seed); const ph = [R() * 9, R() * 9, R() * 9];
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const q = 1 + amp * (sin(x / r * 3.1 + ph[0]) * sin(y / r * 2.7 + ph[1]) + 0.6 * sin(z / r * 4.3 + ph[2]) * cos(x / r * 2.3)); P.setXYZ(i, x * q * sc[0], y * q * sc[1], z * q * sc[2]); }
  g.computeVertexNormals(); const cc = new THREE.Color(); const P2 = g.attributes.position; const a = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { colorFn(cc, P2.getX(i) / (r * sc[0]), P2.getY(i) / (r * sc[1]), P2.getZ(i) / (r * sc[2]), i); a[i * 3] = cc.r; a[i * 3 + 1] = cc.g; a[i * 3 + 2] = cc.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.count * 2), 2)); return g;
}
/** thin straw/hay strands scattered by `place(R) -> [x,y,z,len,ax,ay,az]`, pale golden, vertex-coloured */
export function strands(n, seed, place, r = 0.0045, pal = ['#c2b488', '#e4dab8', '#9a8e68']) {
  const R = rnd(seed); const list = []; const base = new THREE.CylinderGeometry(r, r * 0.6, 1, 3, 1); const q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler(); const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const [x, y, z, len, rx, ry, rz] = place(R); const g = base.clone(); const t = R(); const c = col(pal[0]).lerp(col(pal[1]), t).lerp(col(pal[2]), R() * 0.3);
    e.set(rx, ry, rz); q.setFromEuler(e); s.set(1, len * (0.7 + R() * 0.6), 1); p.set(x, y, z); m.compose(p, q, s); g.applyMatrix4(m);
    const cnt = g.attributes.position.count; const a = new Float32Array(cnt * 3); for (let k = 0; k < cnt; k++) a.set([c.r, c.g, c.b], k * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); list.push(g.toNonIndexed());
  }
  return mergeGeometries(list);
}
export const STRAW_M = vcMat({ roughness: 0.95, side: THREE.DoubleSide });
export const onBox = (x, z, x0, z0, x1, z1) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
export function segDist(x, z, pts) {
  let best = 1e9;
  for (let i = 1; i < pts.length; i++) { const [ax, az] = pts[i - 1], [bx2, bz] = pts[i]; const dx = bx2 - ax, dz = bz - az; const u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); best = min(best, hypot(x - ax - dx * u, z - az - dz * u)); }
  return best;
}
/** additive soft glow sprite (white texture tinted by colour); never fogged, never tone mapped */
export function glowSprite(parent, x, y, z, size, color = '#fff3d6', opacity = 0, map = null) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: map || glowSprite.map || (glowSprite.map = glowTex()), color, transparent: true, depthWrite: false, opacity, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
  sp.position.set(x, y, z); sp.scale.setScalar(size); parent?.add(sp); return sp;
}
export { THREE, mergeGeometries, mergeVertices };

// ---------------------------------------------------------------- v2b-flora (draft-11): alpha-cut leaf-clump cards and bark, drawn on canvas.
// Leaf cards are drawn in their true surface colours on a transparent ground (alphaTest cuts them); the per-instance colour only shifts value/hue a little.
const LEAF_CACHE = new Map();
function leafShape(c, kind, L, W, R) {
  c.beginPath();
  if (kind === 'fig') { // three to five rounded lobes on a short stalk
    const lobes = R() < 0.5 ? 3 : 5; for (let i = 0; i < lobes; i++) { const a = -PI / 2 + (i - (lobes - 1) / 2) * (lobes === 3 ? 0.9 : 0.62); const d = L * (i === (lobes - 1) / 2 ? 0.55 : 0.42); c.moveTo(cos(a) * d + W * 0.5, sin(a) * d); c.ellipse(cos(a) * d, sin(a) * d, W * 0.5, W * 0.62, a + PI / 2, 0, PI * 2); }
    c.moveTo(W * 0.55, 0); c.arc(0, 0, W * 0.55, 0, PI * 2);
  } else if (kind === 'petal') { c.ellipse(0, -L * 0.5, W * 0.5, L * 0.5, 0, 0, PI * 2); }
  else { c.moveTo(0, 0); c.quadraticCurveTo(W * 0.62, -L * 0.45, 0, -L); c.quadraticCurveTo(-W * 0.62, -L * 0.45, 0, 0); } // lanceolate / oval by W:L
}
const LEAF_SPEC = {
  olive: { n: 70, L: [38, 58], W: 0.16, cols: ['#6F8F62', '#7E9C70', '#9DB295', '#B7C6AE', '#5F7E58'], twig: '#6E6A60' },
  fig: { n: 9, L: [70, 96], W: 0.62, cols: ['#5C9140', '#6FA34A', '#4E8238', '#7FB055'], twig: '#7C7464', fig: true },
  pomegranate: { n: 80, L: [20, 32], W: 0.36, cols: ['#4D8A3A', '#62A048', '#3E7A34', '#79B455'], twig: '#6E5E50', gloss: true },
  lemon: { n: 46, L: [30, 44], W: 0.48, cols: ['#3E7A36', '#4F8C40', '#346E30', '#5E9A48'], twig: '#6A6050', gloss: true },
  almond: { n: 16, L: [28, 40], W: 0.3, cols: ['#8DBE6A', '#A0C878'], twig: '#6E5E54', blossom: 42 },
  oak: { n: 64, L: [22, 34], W: 0.5, cols: ['#3F7A36', '#4E8C3F', '#2F6A2E', '#5E9A48', '#6AA650'], twig: '#5E5648' },
  lime: { n: 54, L: [26, 38], W: 0.62, cols: ['#8CC453', '#9ACD5E', '#7DB848', '#A6D468'], twig: '#6E6A58' },
  birch: { n: 74, L: [14, 22], W: 0.5, cols: ['#9CCB5A', '#B0D86A', '#86BC4E', '#C2E07A'], twig: '#CFCBC0' },
  blossom: { n: 9, L: [22, 30], W: 0.4, cols: ['#9BCB78', '#B0D68A'], twig: '#6E5E54', blossom: 90 },
  rowan: { n: 60, L: [22, 32], W: 0.26, cols: ['#6FA050', '#80B05E', '#5C8E48', '#8BBB68'], twig: '#6E5E54' },
  willow: { n: 96, L: [36, 54], W: 0.1, cols: ['#9DBE7C', '#B2CE92', '#88AE6A', '#A8C886'], twig: '#7A7260' },
  hawthorn: { n: 40, L: [14, 22], W: 0.5, cols: ['#5E9A4C', '#6FAB58', '#4E8A42'], twig: '#5E5648', blossom: 70 },
  pine: { n: 170, L: [12, 20], W: 0.22, cols: ['#234A36', '#2E5A44', '#1E4030', '#386650'], twig: '#3A3A30' },
  cypress: { n: 150, L: [10, 18], W: 0.5, cols: ['#2E5C44', '#3B6C50', '#4A7E5E', '#26503C', '#56886A'], twig: '#3E4A38' },
  lavender: { n: 60, L: [40, 70], W: 0.1, cols: ['#8FA08A', '#9EAE96', '#7E9078'], spikes: ['#8A6BC4', '#9A7ED0', '#7A5CB4'], upright: true },
  rosemary: { n: 90, L: [16, 26], W: 0.14, cols: ['#3E6A48', '#4C7A54', '#5A8A60'], spikes: ['#A8B8E0', '#C0CCEC'], upright: true },
};
/** one leaf-clump card (256 px, transparent): many small leaves round a centre (trees) or rising from the bottom (shrubs) */
export function leafCardTex(kind, seed = 7) {
  if (LEAF_CACHE.has(kind)) return LEAF_CACHE.get(kind);
  const S = LEAF_SPEC[kind]; const t = make(256, 256, (c, w, h) => {
    const R = rnd(seed + kind.length * 101); c.clearRect(0, 0, w, h); c.lineCap = 'round';
    if (!S.upright) { c.strokeStyle = S.twig; for (let i = 0; i < 5; i++) { c.lineWidth = 3 - i * 0.4; c.beginPath(); c.moveTo(128, 128); const a = R() * PI * 2; c.quadraticCurveTo(128 + cos(a) * 40, 128 + sin(a) * 40 + 10, 128 + cos(a) * 92, 128 + sin(a) * 92); c.stroke(); } }
    for (let i = 0; i < S.n; i++) {
      const L = S.L[0] + R() * (S.L[1] - S.L[0]); let x, y, a;
      if (S.upright) { x = 128 + (R() - 0.5) * 170; y = 250; a = (x - 128) / 128 * 0.7 + (R() - 0.5) * 0.4; }
      else { const ang = R() * PI * 2, d = Math.sqrt(R()) * (118 - L * 0.55); x = 128 + cos(ang) * d * 0.35; y = 128 + sin(ang) * d * 0.35; a = ang + PI / 2 + (R() - 0.5) * 0.9; x += cos(ang) * d * 0.65; y += sin(ang) * d * 0.65; }
      const Lh = S.upright ? L * (1.4 + R() * 1.6) : L; const cc = S.cols[floor(R() * S.cols.length)];
      c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = cc; leafShape(c, S.fig ? 'fig' : 'leaf', Lh, Lh * S.W, R); c.fill();
      c.strokeStyle = 'rgba(30,50,25,0.35)'; c.lineWidth = 1; c.stroke(); // dark edge so neighbouring leaves read apart
      c.strokeStyle = 'rgba(225,235,200,0.45)'; c.lineWidth = S.fig ? 1.6 : 0.9; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -Lh * (S.fig ? 0.55 : 0.9)); c.stroke(); // midrib
      if (S.fig) for (const s of [-1, 1]) for (const k of [0.25, 0.45]) { c.beginPath(); c.moveTo(0, -Lh * k); c.lineTo(s * Lh * 0.3, -Lh * (k + 0.2)); c.stroke(); }
      if (S.gloss) { c.fillStyle = 'rgba(255,255,240,0.22)'; c.beginPath(); c.ellipse(-Lh * S.W * 0.12, -Lh * 0.5, Lh * S.W * 0.1, Lh * 0.25, 0, 0, PI * 2); c.fill(); }
      c.restore();
      if (S.upright && S.spikes && R() < 0.5) { c.fillStyle = S.spikes[floor(R() * S.spikes.length)]; const tx = x + sin(a) * Lh, ty = y - cos(a) * Lh; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(tx + sin(a) * k * 4, ty - cos(a) * k * 4 + 2, 3.2 - k * 0.3, 0, PI * 2); c.fill(); } }
    }
    if (S.blossom) for (let i = 0; i < S.blossom; i++) { // five-petal almond blossoms, white to pale pink, deep-pink eye
      const ang = R() * PI * 2, d = Math.sqrt(R()) * 100; const x = 128 + cos(ang) * d, y = 128 + sin(ang) * d; const r = 9 + R() * 6; const pc = ['#FFF6FA', '#FBE3EC', '#F6CFDF', '#FFFFFF'][floor(R() * 4)];
      c.save(); c.translate(x, y); c.rotate(R() * PI); for (let k = 0; k < 5; k++) { c.rotate(PI * 2 / 5); c.fillStyle = pc; c.beginPath(); c.ellipse(0, -r * 0.55, r * 0.38, r * 0.55, 0, 0, PI * 2); c.fill(); c.strokeStyle = 'rgba(200,120,150,0.35)'; c.lineWidth = 0.8; c.stroke(); }
      c.fillStyle = '#C2507A'; c.beginPath(); c.arc(0, 0, r * 0.2, 0, PI * 2); c.fill(); c.restore(); }
  }, { repeat: false }); LEAF_CACHE.set(kind, t); return t;
}
/** pale bark (tileable 1 x 1 m): vertical fissures and ridges; the vertex colour of the trunk gives the hue (olive grey, fig grey, almond brown) */
export function barkTex(seed = 211) {
  if (LEAF_CACHE.has('bark')) return LEAF_CACHE.get('bark');
  const t = make(256, 256, (c, w, h) => { const R = rnd(seed); c.fillStyle = '#d6d0c8'; c.fillRect(0, 0, w, h);
    wrap(c, w, h, () => { for (let i = 0; i < 70; i++) { const x = R() * w; const dark = R() < 0.6; c.strokeStyle = dark ? `rgba(70,62,54,${0.35 + R() * 0.35})` : `rgba(250,246,236,${0.2 + R() * 0.3})`; c.lineWidth = dark ? 1.5 + R() * 3 : 1 + R() * 2; c.beginPath(); let y = R() * h; c.moveTo(x, y); let xx = x; for (let k = 0; k < 6; k++) { xx += (R() - 0.5) * 10; y += 12 + R() * 22; c.lineTo(xx, y); } c.stroke(); } });
    speckle(c, w, h, R, 900, 'rgba(50,44,38,0.18)', 'rgba(255,250,240,0.14)'); });
  LEAF_CACHE.set('bark', t); return t;
}

/** cool grey-blue flagstones (patio, steps, dry-stone walls): irregular slabs, soft mortar lines, low saturation (no orange). One tile = 1 m. */
export function flagTex(seed = 301) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#8F959C'; c.fillRect(0, 0, w, h);
    const rows = 4; let y = 0;
    for (let r = 0; r < rows; r++) {
      const rh = h / rows * (0.92 + R() * 0.16); const yy = y; let x = -R() * 100;
      while (x < w) {
        const bw = 110 + R() * 140, tone = R();
        const base = [176 + tone * 34, 182 + tone * 32, 190 + tone * 30];
        wrap(c, w, h, () => {
          c.fillStyle = hex(...base); c.beginPath(); c.roundRect(x + 4, yy + 4, bw - 8, rh - 8, [10 + R() * 6, 8, 12, 7]); c.fill();
          const g = c.createLinearGradient(0, yy, 0, yy + rh); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,46,56,0.22)');
          c.fillStyle = g; c.beginPath(); c.roundRect(x + 4, yy + 4, bw - 8, rh - 8, 10); c.fill();
        });
        x += bw;
      }
      y += rh;
    }
    speckle(c, w, h, R, 2600, 'rgba(30,36,46,0.14)', 'rgba(255,255,255,0.12)');
  });
}

// ---------------------------------------------------------------- ep 66 additions
/** pale warm-grey limestone: bedding strata, pores, fine cracks; multiplied by the vertex colour. One tile = 1 m. Tileable. */
export function limestoneTex(seed = 661) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#e6e3dc'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const y = R() * h, th = 3 + R() * 22; c.fillStyle = R() < 0.5 ? `rgba(120,112,100,${0.05 + R() * 0.09})` : `rgba(255,253,246,${0.10 + R() * 0.14})`; const ph = R() * 6; wrap(c, w, h, () => { c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + sin(x / w * PI * 4 + ph) * 5); for (let x = w; x >= 0; x -= 32) c.lineTo(x, y + th + sin(x / w * PI * 2 + ph) * 4); c.fill(); }); }
    for (let i = 0; i < 34; i++) { let x = R() * w, y = R() * h; c.strokeStyle = `rgba(96,88,78,${0.14 + R() * 0.2})`; c.lineWidth = 0.8 + R() * 1.2; const pts = [[x, y]]; for (let k = 0; k < 6; k++) { x += 6 + R() * 16; y += (R() - 0.5) * 12; pts.push([x, y]); } wrap(c, w, h, () => { c.beginPath(); pts.forEach(([a, b], n) => (n ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); }); }
    speckle(c, w, h, R, 3600, 'rgba(80,74,66,0.16)', 'rgba(255,255,250,0.2)');
  });
}

/** natural cave rock: noise blotches, pores and cracks running every way, no bedding bands; near white, the vertex colour gives the stone its hue. One tile = 1 m, tileable. */
export function caveRockTex(seed = 667) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#dedad2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) { const x = R() * w, y = R() * h, r = 10 + R() ** 2 * 70; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, R() < 0.55 ? `rgba(88,76,62,${0.12 + R() * 0.2})` : `rgba(255,250,238,${0.16 + R() * 0.24})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; wrap(c, w, h, () => c.fillRect(x - r, y - r, r * 2, r * 2)); }
    for (let i = 0; i < 46; i++) { let x = R() * w, y = R() * h, a = R() * PI * 2; const pts = [[x, y]]; for (let k = 0; k < 5; k++) { a += (R() - 0.5) * 1.5; x += cos(a) * (6 + R() * 14); y += sin(a) * (6 + R() * 14); pts.push([x, y]); } c.strokeStyle = `rgba(66,56,46,${0.2 + R() * 0.3})`; c.lineWidth = 0.7 + R() * 1.6; wrap(c, w, h, () => { c.beginPath(); pts.forEach(([p, q], n) => (n ? c.lineTo(p, q) : c.moveTo(p, q))); c.stroke(); }); }
    speckle(c, w, h, R, 6500, 'rgba(60,50,40,0.22)', 'rgba(255,252,242,0.22)');
  });
}

// ---------------------------------------------------------------- farm hay: soft lumpy mounds covered with strands lying along the surface
export const HAY_BED = { x: -3.05, z: -1.9, rx: 0.8, rz: 0.55, h: 0.2 };
export const HAY_PAL = ['#C9A963', '#E2CB8A', '#A88A52'];
const HAY_M = new THREE.MeshStandardMaterial({ color: '#F2D795', roughness: 1, side: THREE.DoubleSide });
/**
 * one mound on the floor (y 0): centre (x, z), half sizes rx / rz, height h, n strands of length len.
 * over(x, z) (optional) = underside height of a body lying on it: the hay is pressed down under it and bunches up against it.
 * returns { group, top(x, z) }
 */
export function hayMound({ x, z, rx, rz, h, seed, n = 500, len = 0.14, over = null, name = 'silent66_haymound' }) {
  HAY_M.map ||= hayTex();
  const R = rnd(seed); const ph = [R() * 6, R() * 6, R() * 6];
  const rim = (a) => 1 + 0.07 * sin(a * 3 + ph[0]) + 0.05 * sin(a * 7 + ph[1]);
  const top = (px, pz) => {
    const u = (px - x) / rx, v = (pz - z) / rz; const d = hypot(u, v) / rim(Math.atan2(v, u));
    let y = d < 1 ? h * (1 - d * d) ** 0.6 * (1 + 0.1 * sin(px * 13 + ph[2]) * sin(pz * 11 + ph[0])) : 0;
    if (over) { const b = over(px, pz); if (b != null && b - y < 0.2) y = max(0.012, min(b + 0.012, h + 0.16)); }
    return y;
  };
  const group = new THREE.Group(); group.name = name;
  const NR = 18, NA = 64, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NR; i++) for (let k = 0; k <= NA; k++) { const a = k / NA * PI * 2, d = i / NR * rim(a); const px = x + cos(a) * d * rx, pz = z + sin(a) * d * rz; pos.push(px, i === NR ? 0.002 : max(0.004, top(px, pz)), pz); uv.push(px / 0.7, pz / 0.7); }
  for (let i = 0; i < NR; i++) for (let k = 0; k < NA; k++) { const a = i * (NA + 1) + k, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const core = new THREE.Mesh(g, HAY_M); core.receiveShadow = true; core.name = name + '_core'; group.add(core);
  const q = new THREE.Quaternion(), e = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  const st = new THREE.Mesh(strands(n, seed + 1, (r) => {
    const a = r() * PI * 2, edge = r() < 0.22, d = edge ? 0.85 + r() * 0.3 : Math.sqrt(r()) * 0.95; const px = x + cos(a) * d * rx, pz = z + sin(a) * d * rz;
    const az = edge ? Math.atan2(sin(a) * rz, cos(a) * rx) + (r() - 0.5) * 0.9 : r() * PI * 2; const l = len * (edge ? 1.25 : 1);
    const dx = cos(az) * l / 2, dz = sin(az) * l / 2; const y0 = top(px - dx, pz - dz), y1 = top(px + dx, pz + dz);
    dir.set(dx * 2, y1 - y0 + (r() - 0.5) * 0.03, dz * 2).normalize(); e.setFromQuaternion(q.setFromUnitVectors(UP, dir));
    return [px, max(0.008, max(top(px, pz), (y0 + y1) / 2) + 0.003 + r() * 0.012), pz, l, e.x, e.y, e.z];
  }, 0.0038, HAY_PAL), STRAW_M);
  st.receiveShadow = true; st.name = name + '_straw'; group.add(st);
  return { group, top };
}
