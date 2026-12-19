// Episode 58 "Away in a Manger": painted canvas textures for the set (sandstone, rough stone, plaster, aged oak, planks, thatch,
// straw, earth detail, linen weave, glow and rays). Every texture tiles seamlessly (strokes are drawn at 3x3 wrap offsets) and one
// tile is exactly 1 m on the set, so Manger58Set only has to scale the uvs by the real size of a face.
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
function speckle(c, w, h, R, n, dark = 'rgba(60,40,20,0.10)', light = 'rgba(255,240,210,0.08)') {
  for (let i = 0; i < n; i++) { c.fillStyle = R() < 0.5 ? dark : light; const s = 1 + R() * 2; c.fillRect(R() * w, R() * h, s, s); }
}

/** coursed sandstone blocks, tone-varied, soft mortar (house walls and the stable front) */
export function sandstoneTex(seed = 11) {
  return make(512, 512, (c, w, h) => {
    const R = rnd(seed); c.fillStyle = '#8e8068'; c.fillRect(0, 0, w, h);
    const rows = 6, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -R() * 80;
      while (x < w) {
        const bw = 70 + R() * 90, y = r * rh, tone = R();
        const base = [208 + tone * 22, 190 + tone * 22, 156 + tone * 22];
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
        const base = [188 + tone * 36, 175 + tone * 34, 145 + tone * 30];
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
    const R = rnd(seed); c.fillStyle = '#d5bc92'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, r = 30 + R() * 80; const g = c.createRadialGradient(x, y, 2, x, y, r); const d = R() < 0.5; g.addColorStop(0, d ? 'rgba(150,110,70,0.14)' : 'rgba(255,240,210,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; wrap(c, w, h, () => c.fillRect(x - r, y - r, r * 2, r * 2)); }
    c.strokeStyle = 'rgba(120,90,55,0.10)'; c.lineWidth = 2;
    for (let r = 1; r < 5; r++) { c.beginPath(); c.moveTo(0, r * h / 5 + (R() - 0.5) * 6); c.lineTo(w, r * h / 5 + (R() - 0.5) * 6); c.stroke(); }
    speckle(c, w, h, R, 4200);
  });
}

/** aged oak: grain along u, knots, cracks, weathered grey streaks */
export function woodTex(seed = 41, base = [122, 88, 54]) {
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
      const t = R(); c.fillStyle = hex(118 + t * 26, 84 + t * 20, 52 + t * 14); c.fillRect(0, i * ph, w, ph);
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
      const x = R() * w, y = R() * h, l = 40 + R() * 170, t = R() ** 1.4; c.strokeStyle = hex(116 + t * 102, 102 + t * 92, 74 + t * 80); c.globalAlpha = 0.4 + R() * 0.55; c.lineWidth = 0.8 + R() * 2.2;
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
      const x = R() * w, y = R() * h, l = 24 + R() * 70, a = R() * PI * 2, t = R(); c.strokeStyle = hex(204 + t * 40, 190 + t * 40, 140 + t * 44); c.globalAlpha = 0.5 + R() * 0.5; c.lineWidth = 1.2 + R() * 1.8;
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
export const TEX = { sandstoneTex, roughStoneTex, plasterTex, woodTex, plankTex, thatchTex, strawTex, groundTex, weaveTex, glowTex, raysTex, puffTex };
