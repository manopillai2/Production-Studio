// Episode 50 "Deck the Halls": the set, built from code only (no assets). Contract: projects/ep50-deck-the-halls/HALL-INTERFACE.md, coordinates: PLAN.md "Set" and "Marks".
// Lead change (coordinator): chest mirrored to the WEST side (-1.6,0,-7.4) facing SE; both garland hooks on post P1 (-2.52,.95,-5.78) and (-2.28,.80,-5.78).
// Axes: metres, y up, +x east, +z south (main lens side), origin = centre of the yard hearth. The set group must sit at the world origin (snow, sky and billboards use world coordinates).
// Everything is a pure function of the song time t. Static geometry is merged per material; repeats are merged or instanced.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { limb } from './Toy5Deer.js';

const { PI, sin, cos, min, max, abs, floor, hypot, sqrt, pow, atan2, exp } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const frac = (x) => x - floor(x);

// ------------------------------------------------------------------ procedural textures
function canvas(w, h, draw, repeat = [1, 1], srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const grain = (g, w, h, n, r, a, vert = false) => { for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${a * r()})`; const x = r() * w; const y = r() * h; g.lineWidth = 0.5 + r(); g.beginPath(); g.moveTo(x, y); if (vert) g.lineTo(x + (r() - 0.5) * 2, y + 10 + r() * 60); else g.lineTo(x + 10 + r() * 60, y + (r() - 0.5) * 2); g.stroke(); } };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); };
/** courses of boards or stones with shaded joints (one tile = 1 m on our metre UVs) */
const courses = (base, joint, rows, seed, vertical = false) => canvas(256, 256, (g, w, h) => {
  const r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  const d = w / rows;
  for (let i = 0; i < rows; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.07 * r()})`;
    if (vertical) g.fillRect(i * d, 0, d, h); else g.fillRect(0, i * d, w, d);
    const grd = vertical ? g.createLinearGradient(i * d, 0, i * d + d, 0) : g.createLinearGradient(0, i * d, 0, i * d + d);
    grd.addColorStop(0, joint); grd.addColorStop(0.18, 'rgba(0,0,0,0)'); grd.addColorStop(0.45, 'rgba(255,255,255,0.07)'); grd.addColorStop(0.9, 'rgba(0,0,0,0.1)'); grd.addColorStop(1, joint);
    g.fillStyle = grd; if (vertical) g.fillRect(i * d, 0, d, h); else g.fillRect(0, i * d, w, d);
  }
  grain(g, w, h, 200, r, 0.1, vertical);
});
const boardBatten = (base, batten, seed) => canvas(256, 256, (g, w, h) => {
  const r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.05 + 0.05 * r()})`; g.fillRect(i * 64, 0, 64, h); }
  grain(g, w, h, 260, r, 0.12, true);
  for (let i = 0; i < 4; i++) {
    const x = i * 64;
    for (const xx of (i === 0 ? [0, 256] : [x])) {
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(xx - 9, 0, 3, h); g.fillRect(xx + 7, 0, 4, h);
      g.fillStyle = batten; g.fillRect(xx - 6, 0, 13, h);
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(xx - 5, 0, 3, h);
    }
  }
});
/** overlapping scales/slates; columns because our roof UVs run along the slope in u (courses are lines of constant u) */
const scales = (base, seed, colW = 32, slateH = 44, round = 9, joint = 'rgba(8,16,30,0.55)') => canvas(256, 256, (g, w, h) => {
  const r = rnd(seed); g.fillStyle = joint; g.fillRect(0, 0, w, h);
  const cols = floor(w / colW);
  for (let c = 0; c < cols; c++) {
    const off = (c % 2) * slateH / 2;
    for (let y = -slateH; y < h + slateH; y += slateH) {
      rr(g, c * colW + 1, y + off + 1, colW - 1, slateH - 2, round); g.fillStyle = base; g.fill();
      g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.04 + 0.13 * r()})`; g.fill();
      const gr = g.createLinearGradient(c * colW, 0, c * colW + colW, 0); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.20)'); g.fillStyle = gr; g.fill();
    }
  }
});
const stucco = (base, seed) => canvas(256, 256, (g, w, h) => {
  const r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 360; i++) { g.fillStyle = `rgba(${r() > 0.45 ? '255,255,255' : '90,70,0'},${0.03 + 0.05 * r()})`; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 14, 0, PI * 2); g.fill(); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '60,50,0'},${0.08 * r()})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
});
const stonesTex = (base, seed, dark = '#4b4a47') => canvas(256, 256, (g, w, h) => {
  const r = rnd(seed); g.fillStyle = dark; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) {
    const px = x * 48 + (y % 2) * 24 + r() * 6; const py = y * 32 + r() * 4;
    rr(g, px, py, 38 + r() * 10, 24 + r() * 6, 9); g.fillStyle = base; g.fill();
    g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.16 * r()})`; g.fill();
  }
});
const meadowTex = canvas(512, 512, (g, w, h) => {
  const r = rnd(5); g.fillStyle = '#7fcf86'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const x = r() * w; const y = r() * h; const rad = 30 + r() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, rad); const light = r() > 0.5; gr.addColorStop(0, light ? 'rgba(200,255,200,0.22)' : 'rgba(40,120,80,0.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 2600; i++) { g.strokeStyle = r() > 0.5 ? 'rgba(40,130,80,0.3)' : 'rgba(150,230,150,0.3)'; g.lineWidth = 1; const x = r() * w; const y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 7); g.stroke(); }
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * r()})`; g.beginPath(); g.arc(r() * w, r() * h, 0.8 + r() * 1.6, 0, PI * 2); g.fill(); }
}, [70, 70]);
const gravelTex = canvas(256, 256, (g, w, h) => {
  const r = rnd(13); g.fillStyle = '#cbc3b8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { const v = 150 + r() * 90; g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 4, 1.6 + r() * 3, r() * 3, 0, PI * 2); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 0.7; g.stroke(); }
});
const hayTex = canvas(256, 256, (g, w, h) => {
  const r = rnd(21); g.fillStyle = '#e9cf72'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.strokeStyle = r() > 0.5 ? 'rgba(255,240,170,0.6)' : 'rgba(170,130,40,0.4)'; g.lineWidth = 1 + r() * 1.4; const x = r() * w; const y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + r() * 36, y + (r() - 0.5) * 6); g.stroke(); }
});
const barkTex = canvas(128, 256, (g, w, h) => {
  const r = rnd(31); g.fillStyle = '#6a5049'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.strokeStyle = r() > 0.4 ? 'rgba(25,15,12,0.55)' : 'rgba(190,150,130,0.25)'; g.lineWidth = 1 + r() * 3; const x = r() * w; const y = r() * h; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 4, y + 30, x - 4, y + 60, x + 2, y + 90 + r() * 40); g.stroke(); }
}, [3, 1]);
const ringsTex = canvas(128, 128, (g, w, h) => {
  g.fillStyle = '#ead3c0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.strokeStyle = `rgba(110,70,60,${0.2 + 0.05 * (i % 3)})`; g.lineWidth = 1.6; g.beginPath(); g.arc(64, 64, 4 + i * 5, 0, PI * 2); g.stroke(); }
  g.strokeStyle = 'rgba(90,50,40,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 64); g.lineTo(100, 70); g.stroke();
});
const poleTex = canvas(128, 128, (g, w, h) => {
  g.fillStyle = '#f8f6f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8323c';
  for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(0 + k * 128, 128); g.lineTo(0 + k * 128, 64); g.lineTo(128 + k * 128, 0); g.lineTo(128 + k * 128, 64); g.closePath(); g.fill(); }
}, [1, 11]);
const matTex = canvas(128, 128, (g, w, h) => {
  g.fillStyle = '#2f9a96'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f6f1e4' : '#f2b632'; g.fillRect(0, 8 + i * 14, w, i % 2 ? 6 : 4); }
  for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(255,255,255,${0.08 * Math.random()})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); }
});
const hollyTex = canvas(256, 256, (g, w, h) => {
  const r = rnd(41); g.fillStyle = '#237a45'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { const x = r() * w; const y = r() * h; g.save(); g.translate(x, y); g.rotate(r() * 6.3); g.fillStyle = r() > 0.5 ? 'rgba(80,190,110,0.5)' : 'rgba(10,70,40,0.55)'; g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; const rad = (k % 2 ? 6 : 13) * (0.8 + 0.4 * r()); g.lineTo(cos(a) * rad, sin(a) * rad * 0.6); } g.fill(); g.restore(); }
}, [2, 2]);
const speckleN = (seed, a) => canvas(256, 256, (g, w, h) => { const r = rnd(seed); g.fillStyle = '#8080ff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${108 + r() * 40},${108 + r() * 40},255,${a})`; g.beginPath(); g.arc(r() * w, r() * h, 0.6 + r() * 2.2, 0, PI * 2); g.fill(); } }, [1, 1], false);
const radialTex = (inner = 'rgba(255,255,255,1)', mid = 'rgba(255,255,255,0.35)') => canvas(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 1, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(0.35, mid); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const sparkTex = canvas(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 1, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.moveTo(64, 2); g.quadraticCurveTo(68, 60, 126, 64); g.quadraticCurveTo(68, 68, 64, 126); g.quadraticCurveTo(60, 68, 2, 64); g.quadraticCurveTo(60, 60, 64, 2); g.fill();
});
const puffTex = canvas(128, 128, (g) => {
  for (const [x, y, rad] of [[64, 70, 38], [40, 76, 26], [88, 74, 28], [58, 48, 26], [78, 52, 22]]) { const gr = g.createRadialGradient(x, y, 2, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
});
const flameTex = (c0, c1, c2) => canvas(128, 256, (g, w, h) => {
  const path = () => { g.beginPath(); g.moveTo(64, 6); g.bezierCurveTo(80, 70, 112, 118, 104, 184); g.bezierCurveTo(100, 230, 84, 250, 64, 250); g.bezierCurveTo(44, 250, 28, 230, 24, 184); g.bezierCurveTo(16, 118, 48, 74, 64, 6); g.closePath(); };
  const gr = g.createLinearGradient(0, 250, 0, 6); gr.addColorStop(0, c0); gr.addColorStop(0.55, c1); gr.addColorStop(1, c2);
  g.shadowColor = c1; g.shadowBlur = 16; g.fillStyle = gr; path(); g.fill(); g.shadowBlur = 0;
  const gl = g.createLinearGradient(0, 0, 0, h); gl.addColorStop(0, 'rgba(0,0,0,0.0)'); g.globalCompositeOperation = 'destination-in';
  const fade = g.createLinearGradient(0, 0, 0, h); fade.addColorStop(0, 'rgba(0,0,0,0.05)'); fade.addColorStop(0.3, 'rgba(0,0,0,0.8)'); fade.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = fade; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
}, [1, 1]);
const noteTex = (kind, color) => canvas(128, 128, (g) => {
  g.lineCap = 'round'; g.lineJoin = 'round';
  const draw = (stroke, fill, lw) => {
    g.lineWidth = lw; g.strokeStyle = stroke; g.fillStyle = fill;
    const head = (x, y) => { g.beginPath(); g.ellipse(x, y, 17, 12, -0.45, 0, PI * 2); g.fill(); if (lw > 0 && stroke !== fill) g.stroke(); };
    if (kind === 0) { head(46, 96); g.beginPath(); g.moveTo(60, 92); g.lineTo(60, 24); g.stroke(); }
    else if (kind === 1) { head(44, 98); g.beginPath(); g.moveTo(58, 94); g.lineTo(58, 22); g.bezierCurveTo(62, 44, 94, 48, 92, 76); g.stroke(); }
    else { head(30, 100); head(86, 90); g.beginPath(); g.moveTo(44, 96); g.lineTo(44, 30); g.lineTo(100, 20); g.lineTo(100, 86); g.stroke(); g.beginPath(); g.moveTo(44, 48); g.lineTo(100, 38); g.stroke(); }
  };
  draw('#ffffff', '#ffffff', 16); draw(color, color, 8);
});
const moonTex = canvas(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 90, 128, 128, 126); gr.addColorStop(0, '#f8f9ff'); gr.addColorStop(1, '#e4e9fb'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 124, 0, PI * 2); g.fill();
  for (const [x, y, rad] of [[90, 100, 24], [160, 150, 30], [150, 80, 14], [96, 170, 16], [190, 110, 10]]) { g.fillStyle = 'rgba(160,170,210,0.35)'; g.beginPath(); g.arc(x, y, rad, 0, PI * 2); g.fill(); }
});
const sunTex = canvas(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(0.56, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

// ------------------------------------------------------------------ merging registry: everything static is merged per material
function prep(geo) {
  let g = geo.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  if (g.index) g = g.toNonIndexed();
  const out = new THREE.BufferGeometry(); const p = g.attributes.position;
  out.setAttribute('position', p); out.setAttribute('normal', g.attributes.normal);
  out.setAttribute('uv', g.attributes.uv || new THREE.BufferAttribute(new Float32Array(p.count * 2), 2));
  return out;
}
class Reg {
  constructor() { this.m = new Map(); }
  addM(mat, geo, matrix) { const g = prep(geo); g.applyMatrix4(matrix); let a = this.m.get(mat); if (!a) { a = []; this.m.set(mat, a); } a.push(g); }
  add(mat, geo, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1) {
    const s = Array.isArray(scl) ? scl : [scl, scl, scl];
    this.addM(mat, geo, new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])), V(...s)));
  }
  flush(parent, cast = true) {
    const out = [];
    for (const [mat, gs] of this.m) { const mesh = new THREE.Mesh(mergeGeometries(gs, false), mat); mesh.castShadow = cast && !mat.userData.noShadow; mesh.receiveShadow = true; mesh.name = mat.name; parent.add(mesh); out.push(mesh); for (const g of gs) g.dispose(); }
    this.m.clear(); return out;
  }
}
const boxG = (w, h, d) => {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]); }
  return g;
};
const bx = (R, mat, s, pos, rot) => R.add(mat, boxG(...s), pos, rot);
const rbx = (R, mat, s, r, pos, rot) => R.add(mat, new RoundedBoxGeometry(s[0], s[1], s[2], 2, min(r, min(...s) / 2 - 0.001)), pos, rot);
const cyl = (R, mat, r1, r2, h, pos, rot, seg = 14) => R.add(mat, new THREE.CylinderGeometry(r1, r2, h, seg), pos, rot);
const ball = (R, mat, r, pos, scl = 1, seg = 12) => R.add(mat, new THREE.SphereGeometry(r, seg, max(6, floor(seg * 0.7))), pos, [0, 0, 0], scl);
const rod = (R, mat, a, b, r, seg = 6) => {
  const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = d.length(); if (len < 1e-6) return;
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  R.addM(mat, new THREE.CylinderGeometry(r, r, len, seg), new THREE.Matrix4().compose(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, V(1, 1, 1)));
};
const lm = (R, mat, pts, sides = 7, rings = 3) => R.add(mat, limb(pts, mat, sides, rings).geometry);
const rrPath = (p, x, y, w, h, r) => { p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h); p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); return p; };
const ext = (shape, depth, bevel = 0) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 });
function lumpy(radius, seed, detail = 2) {
  let g = new THREE.IcosahedronGeometry(radius, detail); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const p = g.attributes.position; const r = rnd(seed);
  const a = r() * 9; const b = r() * 9;
  for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i); const k = 1 + 0.14 * sin(v.x / radius * 3.1 + a) * sin(v.z / radius * 2.7 + b) + 0.06 * sin(v.y / radius * 5 + a + v.x / radius * 4); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  g.computeVertexNormals(); return g;
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
/** emissive glow material: dull body colour + emissive light (no real lights) */
const glass = (color, emissive) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.1, roughness: 0.35 });

// ------------------------------------------------------------------ billboards (world-sized camera-facing quads, CPU-written each frame)
function billboards(n, map, { additive = false, depthTest = true } = {}) {
  const base = new THREE.PlaneGeometry(1, 1); const g = new THREE.InstancedBufferGeometry();
  g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv); g.instanceCount = n;
  const P = new Float32Array(n * 4); const C = new Float32Array(n * 4); const Rr = new Float32Array(n);
  const aP = new THREE.InstancedBufferAttribute(P, 4); const aC = new THREE.InstancedBufferAttribute(C, 4); const aR = new THREE.InstancedBufferAttribute(Rr, 1);
  for (const a of [aP, aC, aR]) a.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aP', aP); g.setAttribute('aC', aC); g.setAttribute('aR', aR);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: map }, uOp: { value: 1 } }, transparent: true, depthWrite: false, depthTest, fog: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `attribute vec4 aP; attribute vec4 aC; attribute float aR; varying vec4 vC; varying vec2 vUv;
      void main(){ vUv = uv; vC = aC; vec4 mv = viewMatrix * vec4(aP.xyz, 1.0); float c = cos(aR); float s = sin(aR);
        mv.xy += vec2(position.x * c - position.y * s, position.x * s + position.y * c) * aP.w; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uOp; varying vec4 vC; varying vec2 vUv;
      void main(){ vec4 t = texture2D(uMap, vUv); gl_FragColor = vec4(vC.rgb * t.rgb, vC.a * t.a * uOp); if (gl_FragColor.a < 0.002) discard;
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = 6;
  const set = (i, x, y, z, size, r, gg, b, a, rot = 0) => { P[i * 4] = x; P[i * 4 + 1] = y; P[i * 4 + 2] = z; P[i * 4 + 3] = size; C[i * 4] = r; C[i * 4 + 1] = gg; C[i * 4 + 2] = b; C[i * 4 + 3] = a; Rr[i] = rot; };
  const hide = (i) => { P[i * 4 + 3] = 0; C[i * 4 + 3] = 0; };
  const flush = () => { aP.needsUpdate = true; aC.needsUpdate = true; aR.needsUpdate = true; };
  return { mesh, set, hide, flush, n };
}

// ------------------------------------------------------------------ star shape, holly leaf
function starShape(Ro, Ri, kOut = 0.2, kIn = 0.14) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5; const r = i % 2 ? Ri : Ro; pts.push([cos(a) * r, sin(a) * r]); }
  const s = new THREE.Shape(); const A = []; const B = [];
  for (let i = 0; i < 10; i++) { const p = pts[i]; const pv = pts[(i + 9) % 10]; const nx = pts[(i + 1) % 10]; const k = i % 2 ? kIn : kOut; A.push([p[0] + (pv[0] - p[0]) * k, p[1] + (pv[1] - p[1]) * k]); B.push([p[0] + (nx[0] - p[0]) * k, p[1] + (nx[1] - p[1]) * k]); }
  s.moveTo(...A[0]);
  for (let i = 0; i < 10; i++) { s.quadraticCurveTo(pts[i][0], pts[i][1], ...B[i]); s.lineTo(...A[(i + 1) % 10]); }
  return s;
}
let HOLLY_LEAF = null;
function hollyLeaf() {
  if (HOLLY_LEAF) return HOLLY_LEAF;
  const s = new THREE.Shape(); const n = 40;
  for (let i = 0; i < n; i++) { const u = i / n * PI * 2; const f = 1 + 0.26 * (1 - 2 * abs(cos(3.5 * u))); const x = 0.5 * sin(u) * f * 0.62; const y = (0.5 + 0.5 * cos(u)) * f; if (i === 0) s.moveTo(x, y); else s.lineTo(x, y); }
  s.closePath(); const g = ext(s, 0.05, 0.02); g.translate(0, 0, -0.035);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) + (x * x) * 0.9); } // slight V fold
  g.computeVertexNormals(); HOLLY_LEAF = g; return g;
}

// ------------------------------------------------------------------ detail 3 helpers (used only by buildHall({ detail: 3 }))
const AXY = V(0, 1, 0); const AXZ = V(0, 0, 1);
/** leaf outline, length 1 along +y from the origin, normal +z, folded along the vein and cupped */
function leafGeoD3(kind) {
  const wf = {
    round: (t) => 0.3 * sin(PI * pow(t, 0.75)),
    holly: (t) => 0.3 * sin(PI * pow(t, 0.8)) * (0.7 + 0.3 * abs(cos(t * PI * 4.5))),
    ivy: (t) => 0.5 * pow(sin(PI * pow(t, 0.62)), 0.9) * (0.62 + 0.38 * abs(cos(t * PI * 2.5))),
    oak: (t) => 0.27 * sin(PI * t) * (0.62 + 0.38 * cos(t * PI * 7)),
  }[kind];
  const s = new THREE.Shape(); const n = 14; s.moveTo(0, 0);
  for (let i = 1; i <= n; i++) { const t = i / n; s.lineTo(max(0.004, wf(t)), t); }
  for (let i = n - 1; i >= 1; i--) { const t = i / n; s.lineTo(-max(0.004, wf(t)), t); }
  s.closePath();
  const g = new THREE.ShapeGeometry(s); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, abs(p.getX(i)) * 0.45 + p.getY(i) * p.getY(i) * 0.16);
  g.computeVertexNormals(); return g;
}
/** one grass blade: base width .07, height 1, bends toward +z */
function bladeGeoD3() {
  const pos = []; const idx = []; const seg = 3;
  for (let k = 0; k <= seg; k++) { const t = k / seg; const w = 0.035 * (1 - t * 0.93); pos.push(-w, t, 0.28 * t * t, w, t, 0.28 * t * t); }
  for (let k = 0; k < seg; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** a rough split-wood cylinder along y (radius r0 at the bottom, r1 at the top), open ended; caps are added by the caller */
function roughLogD3(r0, r1, len, seed, seg = 10, hs = 4) {
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, hs, true); const p = g.attributes.position; const r = rnd(seed); const ph = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const a = atan2(z, x); const k = 1 + 0.07 * sin(a * 3 + y * 9 + ph[0]) + 0.045 * sin(a * 7 - y * 14 + ph[1]) + 0.04 * sin(y * 5 + ph[2]); p.setXYZ(i, x * k, y, z * k); }
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * max(1, len * 1.6));
  g.computeVertexNormals(); return g;
}
const sphUD3 = (r) => { const z = r() * 2 - 1; const t = r() * PI * 2; const s = sqrt(max(0, 1 - z * z)); return V(s * cos(t), z, s * sin(t)); };
const quatDirD3 = (dir, roll = 0) => { const q = new THREE.Quaternion().setFromUnitVectors(AXY, dir.clone().normalize()); if (roll) q.multiply(new THREE.Quaternion().setFromAxisAngle(AXY, roll)); return q; };

// ================================================================== the set
export function buildHall(opts = {}) {
  const D3 = opts.detail === 3; // detail pass for version 3: campfire, plants, trees, grounding. Off = identical to versions 1 and 2.
  const root = new THREE.Group(); root.name = 'hall50';
  const R = new Reg(); const SN = new Reg();
  const snowN = speckleN(11, 0.5); snowN.repeat.set(0.5, 0.5);

  const M = {
    meadow: std('#ffffff', { map: meadowTex, roughness: 1 }),
    gravel: std('#ffffff', { map: gravelTex, roughness: 1 }),
    barnBoard: std('#ffffff', { map: boardBatten('#c8353a', '#d9494c', 3), roughness: 0.8 }),
    barnTrim: std('#f6f3ec', { roughness: 0.6 }),
    slate: std('#ffffff', { map: scales('#5f6f86', 7), roughness: 0.6 }),
    whitewash: std('#ffffff', { map: courses('#f2efe8', 'rgba(110,115,130,0.35)', 8, 8, true), roughness: 0.9, side: THREE.FrontSide }),
    barnFloor: std('#ffffff', { map: courses('#c9ccd2', 'rgba(70,78,98,0.35)', 8, 12), roughness: 0.7 }),
    beam: std('#e9e5da', { roughness: 0.7 }),
    iron: std('#4f5660', { roughness: 0.45, metalness: 0.8 }),
    brass: std('#e4b84a', { roughness: 0.3, metalness: 0.9 }),
    leanBoard: std('#ffffff', { map: courses('#86bfa2', 'rgba(20,70,50,0.5)', 6, 17), roughness: 0.85 }),
    leanRoof: std('#9a86c8', { roughness: 0.55 }),
    hay: std('#ffffff', { map: hayTex, roughness: 1 }),
    twine: std('#f4f0e6', { roughness: 0.9 }),
    chest: std('#7b4fa6', { roughness: 0.55 }),
    chestLining: std('#f7e8dc', { roughness: 0.9 }),
    boxBlue: std('#3f78d8', { roughness: 0.45 }),
    green: std('#2f9a52', { roughness: 0.7 }),
    holly: std('#ffffff', { map: hollyTex, roughness: 0.7 }),
    hollyLeaf: std('#1f8a4c', { roughness: 0.55 }),
    berry: std('#e0333c', { roughness: 0.3 }),
    garlandGreen: std('#277f48', { roughness: 0.8 }),
    garlandGreen2: std('#3a9a5a', { roughness: 0.8 }),
    cord: std('#f0e6d2', { roughness: 0.9 }),
    stone: std('#ffffff', { map: stonesTex('#cfcac4', 23, '#8a8782'), roughness: 0.9 }),
    brickKerb: std('#ffffff', { map: stonesTex('#c9594a', 29, '#6a3028'), roughness: 0.9 }),
    slab: std('#bdb9b4', { roughness: 0.95 }),
    ash: std('#2d2a2a', { roughness: 1 }),
    kindling: std('#7a6258', { roughness: 0.95 }),
    bark: std('#ffffff', { map: barkTex, roughness: 0.95 }),
    rings: std('#ffffff', { map: ringsTex, roughness: 0.9 }),
    benchMint: std('#7fcfae', { roughness: 0.6 }),
    benchLeg: std('#f6f2ea', { roughness: 0.6 }),
    pole: std('#ffffff', { map: poleTex, roughness: 0.55 }),
    poleRed: std('#d8323c', { roughness: 0.5 }),
    fence: std('#f7f4ec', { roughness: 0.6 }),
    stepping: std('#cfd3d9', { roughness: 0.85 }),
    mat: std('#ffffff', { map: matTex, roughness: 1 }),
    woodRing: std('#ffffff', { map: ringsTex, roughness: 0.9 }),
    cottageWall: std('#ffffff', { map: stucco('#f5d35a', 51), roughness: 0.95 }),
    cottageRoof: std('#ffffff', { map: scales('#2f9a96', 53, 32, 40, 14, 'rgba(0,40,40,0.5)'), roughness: 0.5, side: THREE.DoubleSide }),
    cottageDoor: std('#ffffff', { map: courses('#3f7fd0', 'rgba(0,20,60,0.5)', 5, 55, true), roughness: 0.55 }),
    cottageTrim: std('#fbf8f0', { roughness: 0.55 }),
    cottageBrick: std('#ffffff', { map: stonesTex('#e4796b', 57, '#9a4a40'), roughness: 0.9 }),
    cottagePlinth: std('#d3dbe2', { roughness: 0.9 }),
    cottageGlass: new THREE.MeshStandardMaterial({ color: '#dff0ff', roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false }),
    shutter: std('#2f9a96', { roughness: 0.6 }),
    windowBox: std('#f06a8e', { roughness: 0.6 }),
    roomWall: std('#fbf3e8', { roughness: 0.95, emissive: '#fff4e0', emissiveIntensity: 0.1 }),
    roomFloor: std('#b9c9dc', { roughness: 0.8, emissive: '#fff4e0', emissiveIntensity: 0.06 }),
    roomCeil: std('#ffffff', { roughness: 0.9, emissive: '#fff4e0', emissiveIntensity: 0.1 }),
    roomBed: std('#fdfbf6', { roughness: 0.6 }),
    roomBlanket: std('#f07ba0', { roughness: 0.9, emissive: '#ffd0e0', emissiveIntensity: 0.05 }),
    roomRug: std('#7ec8e8', { roughness: 1 }),
    curtain: std('#f6b8d0', { roughness: 0.95 }),
    toyYellow: std('#f2b632', { roughness: 0.6 }), toyBlue: std('#4aa3e0', { roughness: 0.6 }), toyRed: std('#e0353f', { roughness: 0.6 }),
    birch: std('#f4f1ea', { roughness: 0.8 }), birchMark: std('#2c2a2a', { roughness: 0.9 }),
    oakBark: std('#6e5d58', { roughness: 0.95 }),
    spruce: std('#ffffff', { roughness: 0.95, vertexColors: true }),
    robinBody: std('#8a6a5e', { roughness: 0.9 }), robinBreast: std('#ee5a3a', { roughness: 0.8 }), robinBeak: std('#2c2a2a', { roughness: 0.5 }),
    vane: std('#e9b02e', { roughness: 0.35, metalness: 0.7 }),
    holly2: std('#2f8a4f', { roughness: 0.8 }),
    baubleRed: std('#e0353f', { roughness: 0.25, metalness: 0.3 }), baubleGold: std('#f2c14e', { roughness: 0.25, metalness: 0.7 }), baubleBlue: std('#4aa3e0', { roughness: 0.25, metalness: 0.3 }), baubleGreen: std('#2f9a52', { roughness: 0.25, metalness: 0.3 }), baubleSilver: std('#dfe6f2', { roughness: 0.2, metalness: 0.8 }),
    socket: std('#2a5a44', { roughness: 0.7 }),
    tinsel: std('#f2d27a', { roughness: 0.3, metalness: 0.8 }),
    harpWood: std('#efe3d3', { roughness: 0.6 }),
    string: std('#fffaf0', { roughness: 0.4 }),
    elfRed: std('#d8323c', { roughness: 0.9 }), felt: std('#fbfaf6', { roughness: 1 }),
    antler: std('#9b6b52', { roughness: 1 }), antlerBand: std('#8a6a58', { roughness: 1 }),
    crownGold: std('#f2c14e', { roughness: 0.25, metalness: 0.85 }), crownSilver: std('#e4eaf4', { roughness: 0.2, metalness: 0.9 }),
    stakeStripe: std('#d8323c', { roughness: 0.5 }),
    ridgeFar: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }),
    ridgeNear: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }),
  };
  // glowing materials (levels set by the set handles)
  const G = {
    lantern: glass('#e9e7e1', '#fff8ec'), loft: glass('#cfe0f5', '#fff6e2'), cottageLamp: glass('#efe9dc', '#fff6e8'), cottageLampShade: std('#fff7ea', { roughness: 0.6, emissive: '#fff4de', emissiveIntensity: 0.1 }),
    handLantern: glass('#f1f0ec', '#fff8ec'),
    star: new THREE.MeshStandardMaterial({ color: '#ffcf3a', emissive: '#ffb81c', emissiveIntensity: 1.0, roughness: 0.35, metalness: 0.25 }),
    ember: new THREE.MeshStandardMaterial({ color: '#2a1c1c', emissive: '#ff6a2a', emissiveIntensity: 0, roughness: 1 }),
  };
  for (const k of Object.keys(M)) M[k].name = k;
  G.lantern.name = 'lantern-glass-barn'; G.loft.name = 'loft-window-glow'; G.cottageLamp.name = 'cottage-window-lamp'; G.cottageLampShade.name = 'cottage-lamp-shade'; G.handLantern.name = 'lantern-glass-hand'; G.star.name = 'star-gold'; G.ember.name = 'fire-embers';
  for (const k of ['cottageGlass']) M[k].userData.noShadow = true;
  M.ridgeFar.userData.noShadow = true; M.ridgeNear.userData.noShadow = true;
  // snow cover: one white layer that grows in patches by t (hash + noise dissolve, no transparency)
  const COVER = { value: 0 };
  const MS = new THREE.MeshStandardMaterial({ color: '#f4f7ff', roughness: 0.88, normalMap: snowN, normalScale: new THREE.Vector2(0.4, 0.4), emissive: '#0f1428', emissiveIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  MS.name = 'snowcover'; MS.userData.noShadow = true;
  MS.onBeforeCompile = (sh) => {
    sh.uniforms.uCover = COVER;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPs;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPs = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWPs; uniform float uCover;
      float h31(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float vn(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x), mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x), f.y), mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x), mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x), f.y), f.z); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      { float far = 1.0 - smoothstep(30.0, 46.0, length(vWPs.xz - vec2(0.0, -3.0)));
        float hh = 0.5 * h31(floor(vWPs * 11.0)) + 0.5 * vn(vWPs * 0.45 + 3.7);
        if (!(hh < uCover * far * 1.02 - 0.005)) discard; }`);
  };
  MS.customProgramCacheKey = () => 'hall50-snowcover';

  // detail-3 materials (only built when opts.detail === 3)
  const M3 = D3 ? (() => {
    const paleBark = canvas(128, 256, (g, w, h) => {
      const r = rnd(331); g.fillStyle = '#cdb28d'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i++) { g.strokeStyle = r() > 0.35 ? 'rgba(70,44,28,0.5)' : 'rgba(255,240,215,0.3)'; g.lineWidth = 1 + r() * 3; const x = r() * w; const y = r() * h; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 4, y + 30, x - 4, y + 60, x + 2, y + 90 + r() * 40); g.stroke(); }
      for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(60,38,26,0.35)'; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 5, 6 + r() * 10, 0, 0, PI * 2); g.fill(); }
    }, [3, 1]);
    const speck = canvas(128, 128, (g, w, h) => {
      const r = rnd(347); g.fillStyle = '#e9e5de'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '70,60,50'},${0.05 + 0.1 * r()})`; g.beginPath(); g.ellipse(r() * w, r() * h, 4 + r() * 14, 3 + r() * 9, r() * 3, 0, PI * 2); g.fill(); }
      for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '40,36,30'},${0.2 * r()})`; g.fillRect(r() * w, r() * h, 1.6, 1.6); }
      g.strokeStyle = 'rgba(60,55,50,0.3)'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(r() * w, r() * h); g.lineTo(r() * w, r() * h); g.stroke(); }
    });
    const dbl = { side: THREE.DoubleSide };
    const M3o = {
      logBark: std('#ffffff', { map: paleBark, roughness: 0.95, emissive: '#ff5a18', emissiveIntensity: 0 }),
      woodUp: std('#ffffff', { map: paleBark, roughness: 0.95, emissive: '#ff5a18', emissiveIntensity: 0 }),
      logEnd: std('#ffffff', { map: ringsTex, roughness: 0.9, emissive: '#ff6a24', emissiveIntensity: 0 }),
      stoneA: std('#d4cfc8', { map: speck, roughness: 0.92 }), stoneB: std('#b8b3ac', { map: speck, roughness: 0.92 }), stoneC: std('#e0d6c8', { map: speck, roughness: 0.92 }), stoneD: std('#a5a29f', { map: speck, roughness: 0.92 }), stoneE: std('#c9b9a8', { map: speck, roughness: 0.92 }),
      soot: std('#3b3532', { roughness: 1 }), mortar: std('#9b8e7d', { roughness: 1 }), soil: std('#4a3b30', { roughness: 1, ...dbl }), dirt: std('#5b4b3a', { roughness: 1 }),
      ashBed: std('#bdb9b4', { roughness: 1, emissive: '#ff5a1a', emissiveIntensity: 0, ...dbl }),
      coalA: std('#241b19', { roughness: 1, emissive: '#ff6a22', emissiveIntensity: 0 }), coalB: std('#33261f', { roughness: 1, emissive: '#ff9a3a', emissiveIntensity: 0 }),
      crack: std('#2a1a14', { roughness: 1, emissive: '#ff8a3a', emissiveIntensity: 0 }),
      leafA: std('#1c6b3b', { roughness: 0.55, ...dbl }), leafB: std('#27904d', { roughness: 0.55, ...dbl }), leafC: std('#3aa95e', { roughness: 0.55, ...dbl }), leafD: std('#134f2e', { roughness: 0.6, ...dbl }), leafY: std('#86b84c', { roughness: 0.6, ...dbl }),
      core: std('#1b5d38', { roughness: 0.8 }),
      russet1: std('#b8692c', { roughness: 0.8, ...dbl }), russet2: std('#9a4e22', { roughness: 0.8, ...dbl }), russet3: std('#d08a3a', { roughness: 0.8, ...dbl }), leafGold: std('#dcc050', { roughness: 0.8, ...dbl }),
      grassA: std('#5db46a', { roughness: 0.8, ...dbl }), grassB: std('#8bd37d', { roughness: 0.8, ...dbl }), grassC: std('#3f9a58', { roughness: 0.8, ...dbl }),
      stem: std('#3c8a45', { roughness: 0.7 }), vine: std('#4b3a2c', { roughness: 0.9 }), bed: std('#5a4536', { roughness: 1 }),
      bloomPink: std('#f06a8e', { roughness: 0.6 }), bloomYellow: std('#f7cf45', { roughness: 0.6 }), bloomWhite: std('#fffaf0', { roughness: 0.6 }), bloomBlue: std('#8a9cf5', { roughness: 0.6 }), bloomRed: std('#e0353f', { roughness: 0.6 }), bloomCoral: std('#ff8e6e', { roughness: 0.6 }),
      roseRed: std('#d8323c', { roughness: 0.5 }), roseDark: std('#9e1f2c', { roughness: 0.55 }), rosePink: std('#f27ba0', { roughness: 0.5 }),
      oakDark: std('#4c3d38', { roughness: 0.95 }), oakLight: std('#85726a', { roughness: 0.95 }), moss: std('#5f9a45', { roughness: 1 }), birchTwig: std('#e9e4da', { roughness: 0.85 }),
    };
    for (const k of Object.keys(M3o)) M3o[k].name = 'd3-' + k;
    return M3o;
  })() : null;

  // ================================================================ ground
  const ground =new THREE.Mesh(new THREE.PlaneGeometry(500, 500), M.meadow); ground.rotation.x = -PI / 2; ground.receiveShadow = true; ground.name = 'ground'; root.add(ground);
  // gravel path: a ragged ribbon from (-12,0,5) to (-3.5,0,-1.5)
  {
    const cp = new THREE.CatmullRomCurve3([V(-12, 0.018, 5), V(-9.2, 0.018, 4.6), V(-6.6, 0.018, 2.7), V(-4.6, 0.018, 0.2), V(-3.5, 0.018, -1.5)]);
    const N = 40; const pos = []; const uv = []; const idx = []; const rr2 = rnd(77);
    for (let i = 0; i <= N; i++) {
      const u = i / N; const p = cp.getPoint(u); const t = cp.getTangent(u); const nx = -t.z; const nz = t.x; const w = 0.78 + 0.12 * sin(u * 17) + 0.08 * (rr2() - 0.5);
      pos.push(p.x + nx * w, p.y, p.z + nz * w, p.x - nx * w, p.y, p.z - nz * w); uv.push(u * 8.5 * 1.0, 0, u * 8.5, 1.6);
    }
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.gravel); m.receiveShadow = true; m.name = 'gravel-path'; root.add(m);
  }
  // distant rolling ridges (hazy, lit by time in sky.update)
  const ridge = (z, x0, x1, hMin, hMax, seed, c0, c1, mat) => {
    const q = rnd(seed); const a = q() * 9; const b = q() * 9; const c = q() * 9; const NX = 60; const NY = 6; const pos = []; const col = []; const idx = [];
    const lo = new THREE.Color(c0); const hi = new THREE.Color(c1);
    for (let i = 0; i <= NX; i++) {
      const x = x0 + (x1 - x0) * i / NX; const edge = min(1, i / 5, (NX - i) / 5);
      const H = (hMin + (hMax - hMin) * (0.5 + 0.28 * sin(x * 0.035 + a) + 0.16 * sin(x * 0.09 + b) + 0.06 * sin(x * 0.21 + c))) * (0.3 + 0.7 * edge);
      for (let j = 0; j <= NY; j++) { const v = j / NY; pos.push(x, -2 + H * pow(v, 1.1), z + (1 - v) * H * 1.6); const k = new THREE.Color().copy(lo).lerp(hi, v); col.push(k.r, k.g, k.b); }
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const p = i * (NY + 1) + j; const r2 = p + NY + 1; idx.push(p, r2, p + 1, r2, r2 + 1, p + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const mesh = new THREE.Mesh(g, mat); mesh.name = mat.name; mesh.material.side = THREE.DoubleSide; root.add(mesh); return mesh;
  };
  ridge(-82, -160, 160, 16, 34, 3, '#b3cce6', '#d8e6f6', M.ridgeFar);
  ridge(-58, -120, 120, 9, 20, 9, '#88c2a2', '#b8dcc6', M.ridgeNear);
  // spruce band z -20..-32 as one instanced mesh
  {
    const parts = [];
    const tier = (r0, h, y, c0, c1) => { const g = new THREE.ConeGeometry(r0, h, 10, 1); g.translate(0, y + h / 2, 0); const p = g.attributes.position; const col = []; for (let i = 0; i < p.count; i++) { const k = clamp((p.getY(i) - y) / h); const c = new THREE.Color(c0).lerp(new THREE.Color(c1), k); col.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); parts.push(g.toNonIndexed()); };
    const trunk = new THREE.CylinderGeometry(0.06, 0.09, 0.4, 6); trunk.translate(0, 0.2, 0); { const col = []; for (let i = 0; i < trunk.attributes.position.count; i++) col.push(0.3, 0.2, 0.18); trunk.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); parts.push(trunk.toNonIndexed()); }
    tier(0.5, 0.55, 0.3, '#1c5a4a', '#2c7a60'); tier(0.4, 0.5, 0.62, '#1f6450', '#348a66'); tier(0.29, 0.46, 0.94, '#236e56', '#9ac8b0');
    for (const g of parts) { g.deleteAttribute('uv'); }
    const geo = mergeGeometries(parts, false); geo.computeVertexNormals();
    const rows = [-20.5, -24.5, -29, -33.5]; const items = []; const r = rnd(91);
    for (const z of rows) for (let x = -78; x <= 78; x += 3.1 + r() * 1.6) { const hgt = 5 + r() * 4.2; items.push([x + (r() - 0.5) * 1.5, z + (r() - 0.5) * 2.2, hgt, 0.75 + r() * 0.5, r() * 6.3]); }
    const im = new THREE.InstancedMesh(geo, M.spruce, items.length); const mm = new THREE.Matrix4(); const cc = new THREE.Color();
    items.forEach((it, i) => { mm.compose(V(it[0], 0, it[1]), new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.06, it[4], (r() - 0.5) * 0.06)), V(it[2] * 0.2 * it[3], it[2] / 1.4, it[2] * 0.2 * it[3])); im.setMatrixAt(i, mm); im.setColorAt(i, cc.setHSL(0.42 + (r() - 0.5) * 0.06, 0.4, 0.75 + r() * 0.3)); });
    im.castShadow = true; im.receiveShadow = true; im.name = 'spruce-band'; root.add(im);
  }

  // ================================================================ BARN (red board-and-batten, blue-grey slate gambrel, gable south)
  const GP = [[-5, 3.4], [-3.3, 5.3], [0, 6.4], [3.3, 5.3], [5, 3.4]];
  {
    const front = new THREE.Shape(); front.moveTo(-5, 0); front.lineTo(-2, 0); front.lineTo(-2, 3); front.lineTo(2, 3); front.lineTo(2, 0); front.lineTo(5, 0);
    for (let i = 4; i >= 0; i--) front.lineTo(GP[i][0], GP[i][1]); front.closePath();
    front.holes.push(new THREE.Path().absarc(0, 4.7, 0.55, 0, PI * 2, true));
    R.add(M.barnBoard, ext(front, 0.14), [0, 0, -5.14]);
    R.add(M.whitewash, ext(front, 0.03), [0, 0, -5.17]);
    const back = new THREE.Shape(); back.moveTo(-5, 0); back.lineTo(5, 0); for (let i = 4; i >= 0; i--) back.lineTo(GP[i][0], GP[i][1]); back.closePath();
    R.add(M.barnBoard, ext(back, 0.14), [0, 0, -11]); R.add(M.whitewash, ext(back, 0.03), [0, 0, -10.86]);
    for (const s of [-1, 1]) { bx(R, M.barnBoard, [0.14, 3.4, 6], [s * 4.93, 1.7, -8]); bx(R, M.whitewash, [0.03, 3.4, 5.72], [s * 4.845, 1.7, -8]); }
    rbx(R, M.barnFloor, [9.7, 0.06, 5.7], 0.02, [0, -0.015, -8.0]);
    // roof: slate slopes with a white-washed ceiling under them, white fascia, rounded caps
    const slab = (mat, p0, p1, zA, zB, th, off, e0, e1) => {
      const dx = p1[0] - p0[0]; const dy = p1[1] - p0[1]; const len = hypot(dx, dy); const dir = [dx / len, dy / len]; const a = atan2(dy, dx); const L = len + e0 + e1;
      const mx = (p0[0] - dir[0] * e0 + p1[0] + dir[0] * e1) / 2; const my = (p0[1] - dir[1] * e0 + p1[1] + dir[1] * e1) / 2;
      R.add(mat, boxG(L, th, zB - zA), [mx - sin(a) * off, my + cos(a) * off, (zA + zB) / 2], [0, 0, a]);
    };
    for (let i = 0; i < 4; i++) {
      const e0 = i === 0 ? 0.45 : 0.1; const e1 = i === 3 ? 0.45 : 0.1;
      slab(M.slate, GP[i], GP[i + 1], -11.3, -4.7, 0.12, 0.06, e0, e1);
      slab(M.whitewash, GP[i], GP[i + 1], -11.0, -5.0, 0.03, -0.075, i === 0 ? 0.2 : 0.1, i === 3 ? 0.2 : 0.1);
      for (const z of [-4.7, -11.3]) slab(M.barnTrim, GP[i], GP[i + 1], z - 0.025, z + 0.025, 0.22, 0.02, e0, e1);
    }
    for (const [x, y, rad] of [[-3.3, 5.3, 0.1], [3.3, 5.3, 0.1], [0, 6.4, 0.11]]) cyl(R, M.barnTrim, rad, rad, 6.7, [x, y + 0.04, -8.0], [PI / 2, 0, 0], 12);
    // interior tie beams + posts P1/P2 (.22 sq) with tie-beam y 3.3
    for (const z of [-5.9, -8.5, -10.6]) rbx(R, M.beam, [9.7, 0.2, 0.22], 0.04, [0, 3.2, z]);
    for (const x of [-2.4, 2.4]) { rbx(R, M.beam, [0.22, 3.2, 0.22], 0.03, [x, 1.6, -5.9]); rbx(R, M.beam, [0.34, 0.1, 0.34], 0.03, [x, 0.05, -5.9]); ball(R, M.beam, 0.12, [x, 3.28, -5.9], [1, 0.5, 1]); }
    // trim: door frame, corner boards, skirting
    for (const x of [-2.075, 2.075]) rbx(R, M.barnTrim, [0.15, 3.12, 0.07], 0.02, [x, 1.56, -4.965]);
    rbx(R, M.barnTrim, [4.3, 0.18, 0.07], 0.03, [0, 3.09, -4.965]);
    for (const x of [-5, 5]) rbx(R, M.barnTrim, [0.17, 3.4, 0.17], 0.03, [x, 1.7, -5]);
    if (opts.doorSill === false) { for (const s of [-1, 1]) rbx(R, M.barnTrim, [2.9, 0.24, 0.05], 0.02, [s * 3.6, 0.12, -4.98]); } // v6: the base board stops at the door posts (people walked through it)
    else rbx(R, M.barnTrim, [10.0, 0.24, 0.05], 0.02, [0, 0.12, -4.98]);
    // round loft window (0,4.7,-4.93)
    R.add(M.barnTrim, new THREE.TorusGeometry(0.58, 0.07, 10, 40), [0, 4.7, -4.93]);
    bx(R, M.barnTrim, [1.1, 0.045, 0.05], [0, 4.7, -4.97]); bx(R, M.barnTrim, [0.045, 1.1, 0.05], [0, 4.7, -4.97]);
    cyl(R, G.loft, 0.56, 0.56, 0.04, [0, 4.7, -5.06], [PI / 2, 0, 0], 28);
    // iron rail and brackets for the sliding leaf
    cyl(R, M.iron, 0.035, 0.035, 8.9, [2.15, 3.12, -4.88], [0, 0, PI / 2], 8);
    for (const x of [-2.1, 0, 2.1, 4.2, 6.1]) { bx(R, M.iron, [0.06, 0.1, 0.12], [x, 3.12, -4.94]); }
    // lantern hook, west jamb
    cyl(R, M.iron, 0.014, 0.014, 0.12, [-2.12, 1.30, -4.95], [PI / 2, 0, 0], 6); R.add(M.iron, new THREE.TorusGeometry(0.04, 0.012, 6, 12, PI), [-2.12, 1.34, -4.89], [0, 0, PI]);
    // rooster weathervane (0,6.7,-5.3)
    cyl(R, M.iron, 0.016, 0.016, 0.55, [0, 6.78, -5.3], [0, 0, 0], 6);
    for (const [dx, dz, n] of [[0.26, 0, 0], [-0.26, 0, 0], [0, 0.26, 1], [0, -0.26, 1]]) { rod(R, M.iron, [0, 6.7, -5.3], [dx, 6.7, -5.3 + dz], 0.009); ball(R, M.iron, 0.03, [dx, 6.7, -5.3 + dz]); }
    ball(R, M.vane, 0.05, [0, 6.7, -5.3]);
    const rs = new THREE.Shape();
    rs.moveTo(-0.10, 0.10); rs.bezierCurveTo(-0.22, 0.12, -0.30, 0.26, -0.24, 0.40); rs.bezierCurveTo(-0.20, 0.34, -0.16, 0.30, -0.12, 0.30); rs.bezierCurveTo(-0.06, 0.28, -0.02, 0.30, 0.02, 0.32);
    rs.bezierCurveTo(0.06, 0.34, 0.08, 0.40, 0.10, 0.44); rs.bezierCurveTo(0.10, 0.50, 0.14, 0.56, 0.19, 0.55); rs.lineTo(0.20, 0.62); rs.lineTo(0.23, 0.57); rs.lineTo(0.25, 0.63); rs.lineTo(0.27, 0.56); rs.lineTo(0.30, 0.53); rs.lineTo(0.37, 0.50); rs.lineTo(0.29, 0.47);
    rs.bezierCurveTo(0.29, 0.43, 0.26, 0.42, 0.22, 0.42); rs.bezierCurveTo(0.20, 0.36, 0.18, 0.22, 0.10, 0.08); rs.closePath();
    const rg = ext(rs, 0.04, 0.012); rg.translate(0, 0, -0.026); R.add(M.vane, rg, [0, 7.02, -5.3], [0, 0, 0], 0.9);
  }
  // lean-to x 5..7.2, z -9.5..-5, eave 2.4 (sage clapboard, lilac ribbed roof)
  {
    const sh = new THREE.Shape(); sh.moveTo(5, 0); sh.lineTo(7.2, 0); sh.lineTo(7.2, 2.4); sh.lineTo(5, 3.25); sh.closePath();
    R.add(M.leanBoard, ext(sh, 0.12), [0, 0, -5.12]); R.add(M.leanBoard, ext(sh, 0.12), [0, 0, -9.5]);
    bx(R, M.leanBoard, [0.12, 2.4, 4.5], [7.14, 1.2, -7.25]);
    const a = atan2(2.4 - 3.25, 7.2 - 5); const L = hypot(2.2, 0.85) + 0.5; const cx = 6.1 + 0.15; const cy = 2.825 + 0.04;
    R.add(M.leanRoof, boxG(L, 0.1, 4.7), [cx + 0.05, cy + 0.04, -7.25], [0, 0, a]);
    for (let k = 0; k < 14; k++) R.add(M.leanRoof, new THREE.CylinderGeometry(0.035, 0.035, 4.7, 5), [cx + 0.05 + cos(a) * (-L / 2 + 0.2 + k * L / 14) - sin(a) * 0.1, cy + 0.04 + sin(a) * (-L / 2 + 0.2 + k * L / 14) + cos(a) * 0.1, -7.25], [PI / 2, 0, 0]);
    R.add(M.barnTrim, new THREE.TorusGeometry(0.2, 0.04, 8, 24), [6.55, 1.6, -4.97]); cyl(R, M.cottageGlass, 0.19, 0.19, 0.02, [6.55, 1.6, -4.99], [PI / 2, 0, 0], 20);
    // woodpile outside the west wall
    const rw = rnd(4);
    for (let row = 0; row < 4; row++) for (let k = 0; k < 7 - row; k++) { const x = -6.15 + k * 0.17 + row * 0.085; const y = 0.09 + row * 0.15; const z0 = -8.2 + rw() * 0.12; const rad = 0.075 + rw() * 0.02; cyl(R, M.bark, rad, rad, 0.95, [x, y, z0 + 0.45], [PI / 2, 0, 0], 8); R.add(M.woodRing, new THREE.CircleGeometry(rad * 0.98, 8), [x, y, z0 + 0.45 + 0.476], [0, 0, 0]); }
    bx(R, M.beam, [1.35, 0.06, 1.1], [-5.75, 0.74, -7.75]); for (const x of [-6.35, -5.15]) bx(R, M.beam, [0.06, 0.74, 0.06], [x, 0.37, -7.28]);
  }
  // ================================================================ barn interior: hay, chest, lanterns, loft, runner
  const haybale = (pos, size, rot = 0, bandAxis = 'x') => {
    rbx(R, M.hay, size, 0.06, pos, [0, rot, 0]);
    const q = new THREE.Matrix4().makeRotationY(rot);
    for (const o of [-0.26, 0.26]) { const lx = bandAxis === 'x' ? o * size[0] / 0.5 * 0.9 : 0; const lz = bandAxis === 'z' ? o * size[2] / 0.5 * 0.9 : 0; const bandSize = bandAxis === 'x' ? [0.03, size[1] + 0.014, size[2] + 0.014] : [size[0] + 0.014, size[1] + 0.014, 0.03]; const off = V(lx, 0, lz).applyMatrix4(q); rbx(R, M.twine, bandSize, 0.008, [pos[0] + off.x, pos[1], pos[2] + off.z], [0, rot, 0]); }
  };
  haybale([0, 0.225, -6.25], [0.9, 0.45, 0.5], 0, 'x');
  for (const [z, y] of [[-7.0, 0.225], [-7.95, 0.225], [-8.9, 0.225], [-7.45, 0.675], [-8.4, 0.675], [-7.9, 1.125]]) haybale([-4.4, y, z], [0.5, 0.45, 0.9], 0, 'z');
  { const r = rnd(7); for (let i = 0; i < 6; i++) { const rad = 0.2 + r() * 0.15; R.add(M.hay, lumpy(rad, 80 + i, 1), [-3.3 + r() * 1.2, D3 ? 0.015 + rad * 0.34 * 0.55 : 0.05, -9.8 + r() * 0.7], [0, r() * 6, 0], [1.3, 0.34, 1.0]); } } // detail 3: the loose hay rests on the floor (top .015)
  rbx(R, M.beam, [1.2, 0.02, 5.8], 0.01, [0, D3 ? 0.025 : 0.05, -8.0]);  // pale runner base (detail 3: lies on the floor, no gap)
  // loft and ladder (back wall)
  bx(R, M.beam, [9.6, 0.1, 1.6], [0, 3.15, -10.05]); for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) bx(R, M.beam, [0.12, 3.1, 0.12], [x, 1.55, -9.3]);
  if (!D3) {
    for (let i = 0; i < 12; i++) bx(R, M.beam, [0.06, 0.06, 0.06], [-4.0 + i * 0.8, 3.6, -9.27]); bx(R, M.beam, [9.6, 0.05, 0.05], [0, 3.62, -9.27]);
    for (const x of [3.7, 4.2]) bx(R, M.beam, [0.05, 3.3, 0.05], [x, 1.65, -9.0], [0.22, 0, 0]); for (let i = 0; i < 9; i++) bx(R, M.beam, [0.5, 0.04, 0.05], [3.95, 0.3 + i * 0.33, -9.0 + 0.02 - (0.3 + i * 0.33) * 0.2]);
  } else {
    // detail 3 grounding: the loft rail is carried by real balusters standing on the loft deck (top y 3.2), and the ladder leans on the deck edge with its feet on the floor and rungs that sit on the rails
    bx(R, M.beam, [9.6, 0.05, 0.05], [0, 3.62, -9.27]);
    for (let i = 0; i < 12; i++) { const x = -4.0 + i * 0.8; if (x > 3.55 && x < 4.35) continue; bx(R, M.beam, [0.05, 0.42, 0.05], [x, 3.41, -9.27]); }
    for (const x of [3.7, 4.2]) bx(R, M.beam, [0.05, 3.3, 0.05], [x, 1.62, -9.0], [-0.22, 0, 0]);
    for (let i = 0; i < 9; i++) { const y = 0.3 + i * 0.33; bx(R, M.beam, [0.5, 0.04, 0.05], [3.95, y, -9.0 - (y - 1.62) * Math.tan(0.22)]); }
  }
  for (let i = 0; i < 4; i++) haybale([-3.4 + i * 1.1, 3.4, -10.2], [0.9, 0.45, 0.5], 0, 'x');
  // pendant lanterns (5)
  const lantern = [[-1.6, -6], [0, -6], [1.6, -6], [-1.6, -8.5], [1.6, -8.5]];
  for (const [x, z] of lantern) {
    cyl(R, M.cord, 0.01, 0.01, 0.34, [x, 3.14, z], [0, 0, 0], 5); cyl(R, M.brass, 0.06, 0.15, 0.1, [x, 3.0, z], [0, 0, 0], 12); ball(R, M.brass, 0.03, [x, 3.07, z]);
    R.add(G.lantern, new THREE.CylinderGeometry(0.16, 0.14, 0.3, 14), [x, 2.82, z]);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; rod(R, M.brass, [x + cos(a) * 0.16, 2.97, z + sin(a) * 0.16], [x + cos(a) * 0.14, 2.67, z + sin(a) * 0.14], 0.01); }
    cyl(R, M.brass, 0.14, 0.09, 0.07, [x, 2.65, z], [0, 0, 0], 12); ball(R, M.brass, 0.025, [x, 2.6, z]);
  }
  // ================================================================ v9 barn dressing (opts.barnDecor): the room was bare and cold; a decorated tree, wreaths, bunting, presents, rug, fairy lights, stockings, candy canes
  if (opts.barnDecor) {
    const dm = (c, o = {}) => std(c, { roughness: 0.75, ...o });
    const red = dm('#c8283a'); const green = dm('#2f8a4d'); const green2 = dm('#46a866'); const gold = dm('#e8b93c', { metalness: 0.3, roughness: 0.4 }); const white = dm('#f6f2ea'); const blue = dm('#3f78c8'); const pink = dm('#e86a98');
    const warm = new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffc864', emissiveIntensity: 1.6, roughness: 0.4 });
    const bark = dm('#6b4a36'); const rugRed = dm('#a8323f', { roughness: 1 }); const rugCream = dm('#ecdcb8', { roughness: 1 });
    // round rug in the middle of the floor, two rings
    cyl(R, rugRed, 1.55, 1.55, 0.02, [0, 0.045, -7.4], [0, 0, 0], 40); cyl(R, rugCream, 1.3, 1.3, 0.022, [0, 0.047, -7.4], [0, 0, 0], 40); cyl(R, rugRed, 1.05, 1.05, 0.024, [0, 0.049, -7.4], [0, 0, 0], 40);
    // the tree on the east side: trunk, five tiers, tinsel rings, baubles, glowing lights, a gold star
    { const tx = 3.55; const tz = -6.5; cyl(R, bark, 0.09, 0.12, 0.5, [tx, 0.3, tz], [0, 0, 0], 8);
      for (let i = 0; i < 5; i++) { const rr = 0.95 - i * 0.16; const y = 0.55 + i * 0.5; R.add(i % 2 ? green2 : green, new THREE.ConeGeometry(rr, 0.85, 18), [tx, y + 0.4, tz]); }
      const rn = rnd(91); for (let i = 0; i < 26; i++) { const lv = rn(); const y = 0.7 + lv * 2.2; const rad = (0.95 - (y - 0.55) / 2.5 * 0.82) * 0.86; const a = rn() * 6.283; const c = [red, gold, blue, pink, white][i % 5]; ball(R, c, 0.065, [tx + cos(a) * rad, y, tz + sin(a) * rad]); }
      for (let i = 0; i < 22; i++) { const lv = i / 22; const y = 0.75 + lv * 2.1; const rad = (0.92 - (y - 0.55) / 2.5 * 0.8) * 0.9; const a = i * 2.4; ball(R, warm, 0.035, [tx + cos(a) * rad, y - 0.06, tz + sin(a) * rad]); }
      for (let i = 0; i < 3; i++) { const y = 1.0 + i * 0.6; const rad = (0.95 - (y - 0.55) / 2.5 * 0.82) * 0.92; R.add(gold, new THREE.TorusGeometry(rad, 0.018, 6, 30), [tx, y, tz], [PI / 2, 0, 0]); }
      R.add(gold, new THREE.OctahedronGeometry(0.17, 0), [tx, 3.12, tz], [0, 0.3, 0], [1, 1.3, 0.5]);
      // presents round the foot
      const gifts = [[-0.55, 0.45, 0.32, 0.26, red, white], [0.0, 0.7, 0.4, 0.3, blue, gold], [0.55, 0.3, 0.3, 0.3, gold, red], [-0.25, 0.85, 0.28, 0.22, pink, white], [0.5, 0.75, 0.26, 0.22, green, gold]];
      for (const [dx, dz, w, h, c, rb] of gifts) { rbx(R, c, [w, h, w], 0.02, [tx + dx, h / 2 + 0.02, tz + dz]); bx(R, rb, [w + 0.01, h + 0.005, 0.045], [tx + dx, h / 2 + 0.02, tz + dz]); bx(R, rb, [0.045, h + 0.005, w + 0.01], [tx + dx, h / 2 + 0.02, tz + dz]); ball(R, rb, 0.05, [tx + dx, h + 0.06, tz + dz]); } }
    // wreaths with red bows on both side walls and the back wall
    const wreath = (x, y, z, ry) => { R.add(green, new THREE.TorusGeometry(0.34, 0.09, 8, 24), [x, y, z], [0, ry, 0]); R.add(green2, new THREE.TorusGeometry(0.34, 0.05, 6, 24), [x, y, z], [0, ry, 0], [1, 1, 1.6]);
      const nx = Math.sin(ry) * 0.1; const nz = Math.cos(ry) * 0.1; ball(R, red, 0.07, [x + nx, y - 0.32, z + nz]); ball(R, red, 0.07, [x + nx + 0.1 * Math.cos(ry), y - 0.34, z + nz - 0.1 * Math.sin(ry)]); ball(R, red, 0.07, [x + nx - 0.1 * Math.cos(ry), y - 0.34, z + nz + 0.1 * Math.sin(ry)]);
      for (let i = 0; i < 7; i++) { const a = i * 0.9; ball(R, red, 0.035, [x + Math.cos(a) * 0.34 * Math.cos(ry), y + Math.sin(a) * 0.34, z - Math.cos(a) * 0.34 * Math.sin(ry) + 0.0]); } };
    for (const z of [-6.2, -8.0, -9.4]) { wreath(4.68, 2.1, z, -PI / 2); wreath(-4.68, 2.1, z, PI / 2); }
    for (const x of [-3.0, 0, 3.0]) wreath(x, 2.2, -9.88, 0);
    // bunting across the room: coloured pennants on a cord, two swags
    for (const [zc, yc] of [[-7.0, 3.0], [-9.0, 3.0]]) { const cols = [red, gold, green, blue, pink, white]; for (let i = 0; i < 17; i++) { const x = -4.4 + i * 0.55; const y = yc - 0.28 * (1 - ((x / 4.4)) ** 2) - 0.0; R.add(cols[i % 6], new THREE.ConeGeometry(0.13, 0.3, 3), [x, y - 0.14, zc], [0, 0, PI], [1, 1, 0.25]); } bx(R, dm('#8a7a60'), [8.9, 0.012, 0.012], [0, yc + 0.0, zc]); }
    // fairy lights along the tie beams and the loft front
    for (let i = 0; i < 28; i++) { const x = -4.4 + i * 0.32; ball(R, warm, 0.04, [x, 3.5 - 0.06 * Math.abs(Math.sin(i * 0.8)), -9.2]); }
    for (let i = 0; i < 16; i++) { const z = -5.6 - i * 0.28; ball(R, warm, 0.04, [-4.5, 2.9 + 0.1 * Math.sin(i), z]); ball(R, warm, 0.04, [4.5, 2.9 + 0.1 * Math.sin(i + 1), z]); }
    // stockings on a mantel board on the west wall
    bx(R, bark, [0.12, 0.08, 2.2], [-4.62, 1.5, -6.6]); for (let i = 0; i < 4; i++) { const z = -5.9 - i * 0.55; const c = [red, green, blue, pink][i]; bx(R, c, [0.06, 0.4, 0.17], [-4.6, 1.28, z]); bx(R, c, [0.06, 0.12, 0.26], [-4.6, 1.1, z + 0.05]); bx(R, white, [0.07, 0.08, 0.19], [-4.6, 1.46, z]); }
    // candy canes by the door posts and a shelf of jars and cookies at the back
    for (const x of [-2.5, 2.5]) { cyl(R, white, 0.03, 0.03, 0.9, [x, 0.55, -5.2], [0, 0, 0], 8); for (let k = 0; k < 4; k++) cyl(R, red, 0.032, 0.032, 0.1, [x, 0.25 + k * 0.22, -5.2], [0, 0, 0], 8); R.add(red, new THREE.TorusGeometry(0.1, 0.03, 6, 12, PI), [x + 0.1, 1.0, -5.2], [0, 0, 0]); }
    bx(R, bark, [3.0, 0.06, 0.4], [0, 1.2, -9.8]); bx(R, bark, [3.0, 0.06, 0.4], [0, 1.9, -9.8]);
    for (let i = 0; i < 7; i++) { cyl(R, [pink, gold, white, red, blue, green2, gold][i], 0.11, 0.11, 0.2, [-1.3 + i * 0.43, 1.33, -9.8], [0, 0, 0], 10); cyl(R, rugRed, 0.12, 0.12, 0.04, [-1.3 + i * 0.43, 1.45, -9.8], [0, 0, 0], 10); }
    for (let i = 0; i < 6; i++) { ball(R, [gold, bark][i % 2], 0.08, [-1.1 + i * 0.45, 1.96, -9.8], [1, 0.3, 1]); }
    // gold paper stars hanging from the beams
    for (const [x, z, y] of [[-3.2, -6.4, 2.5], [-0.5, -9.0, 2.4], [2.2, -7.9, 2.55], [-2.0, -8.0, 2.6]]) { cyl(R, dm('#8a7a60'), 0.005, 0.005, 0.7, [x, y + 0.45, z], [0, 0, 0], 4); R.add(gold, new THREE.OctahedronGeometry(0.16, 0), [x, y, z], [0, 0.4, 0], [1, 1.2, 0.35]); }
  }
  // ================================================================ garland rope across the doorway (14 bulbs), hooks on P1
  const garlandPts = []; for (let i = 0; i <= 40; i++) { const x = -2.4 + 4.8 * i / 40; garlandPts.push(V(x, 1.70 - 0.15 * (1 - (x / 2.4) ** 2), -5.78)); }
  const garlandCurve = new THREE.CatmullRomCurve3(garlandPts);
  R.add(M.cord, new THREE.TubeGeometry(garlandCurve, 60, 0.03, 6, false));
  { const r = rnd(33); for (let i = 0; i < 70; i++) { const u = i / 69; const p = garlandCurve.getPoint(u); const m = i % 2 ? M.garlandGreen : M.garlandGreen2; ball(R, m, 0.055 + r() * 0.025, [p.x + (r() - 0.5) * 0.05, p.y + (r() - 0.5) * 0.06, p.z + (r() - 0.5) * 0.06], [1, 0.9, 1], 8); if (i % 7 === 3) ball(R, M.berry, 0.02, [p.x, p.y + 0.06, p.z + 0.06], 1, 6); } }
  rbx(R, M.barnTrim, [0.07, 0.07, 0.07], 0.015, [-2.4, 1.70, -5.8]); rbx(R, M.barnTrim, [0.07, 0.07, 0.07], 0.015, [2.4, 1.70, -5.8]);
  const hookP = (x, y) => { cyl(R, M.brass, 0.012, 0.012, 0.08, [x, y, -5.82], [PI / 2, 0, 0], 6); R.add(M.brass, new THREE.TorusGeometry(0.03, 0.01, 6, 12, PI * 1.2), [x, y + 0.03, -5.77], [0, 0, PI * 0.9]); };
  hookP(-2.52, 0.95); hookP(-2.28, 0.80);
  // ================================================================ chest K (-1.6,0,-7.4), front faces SE, lid hinged on the NW edge (opens away from the children)
  const chestG = new THREE.Group(); chestG.position.set(-1.6, 0, -7.4); chestG.rotation.y = PI / 4; root.add(chestG); chestG.name = 'chest';
  const chestLid = new THREE.Group(); chestLid.position.set(0, 0.34, -0.3); chestG.add(chestLid);
  {
    const L = new Reg();
    rbx(L, M.chest, [1.0, 0.06, 0.6], 0.02, [0, 0.03, 0]); rbx(L, M.chest, [1.0, 0.34, 0.05], 0.02, [0, 0.17, 0.275]); rbx(L, M.chest, [1.0, 0.34, 0.05], 0.02, [0, 0.17, -0.275]);
    rbx(L, M.chest, [0.05, 0.34, 0.6], 0.02, [0.475, 0.17, 0]); rbx(L, M.chest, [0.05, 0.34, 0.6], 0.02, [-0.475, 0.17, 0]);
    rbx(L, M.chestLining, [0.9, 0.02, 0.5], 0.005, [0, 0.07, 0]); bx(L, M.chestLining, [0.9, 0.26, 0.012], [0, 0.2, -0.244]); bx(L, M.chestLining, [0.012, 0.26, 0.5], [0.444, 0.2, 0]); bx(L, M.chestLining, [0.012, 0.26, 0.5], [-0.444, 0.2, 0]); bx(L, M.chestLining, [0.9, 0.26, 0.012], [0, 0.2, 0.244]);
    for (const x of [-0.36, 0.36]) rbx(L, M.brass, [0.07, 0.36, 0.64], 0.015, [x, 0.17, 0]);
    rbx(L, M.brass, [0.14, 0.12, 0.03], 0.012, [0, 0.3, 0.3]); ball(L, M.iron, 0.014, [0, 0.29, 0.318], 1, 6);
    for (const [x, z] of [[-0.46, -0.28], [0.46, -0.28], [-0.46, 0.28], [0.46, 0.28]]) ball(L, M.brass, 0.035, [x, 0.02, z], 1, 8);
    const r = rnd(12); const bm = [M.baubleRed, M.baubleGold, M.baubleBlue, M.baubleGreen, M.baubleSilver];
    for (let i = 0; i < 22; i++) ball(L, bm[i % 5], 0.045 + r() * 0.03, [(r() - 0.5) * 0.78, 0.12 + r() * 0.12, (r() - 0.5) * 0.38], 1, 10);
    for (let i = 0; i < 3; i++) L.add(M.tinsel, new THREE.TorusGeometry(0.16 + i * 0.03, 0.022, 6, 20), [(i - 1) * 0.25, 0.2 + i * 0.02, (i - 1) * 0.06], [PI / 2 + 0.2 * i, 0, i]);
    L.flush(chestG);
  }
  // barrel lid: half cylinder along x, 0.21 high
  {
    const T = new Reg(); const prof = new THREE.Shape(); prof.moveTo(-0.3, 0); prof.absarc(0, 0, 0.3, PI, 0, true); prof.closePath();
    const lg = ext(prof, 1.0); lg.translate(0, 0, -0.5); lg.rotateY(PI / 2); // axis along x
    T.add(M.chest, lg, [0, 0, 0.3], [0, 0, 0], [1, 0.7, 1]);
    for (const x of [-0.36, 0.36]) { const sg = ext(prof, 0.07); sg.translate(0, 0, -0.035); sg.rotateY(PI / 2); T.add(M.brass, sg, [x, 0.0, 0.3], [0, 0, 0], [1.02, 0.72, 1.06]); }
    ball(T, M.brass, 0.03, [0, 0.0, 0.6], 1, 8);
    T.flush(chestLid);
  }
  // ---------------------------------------------------------------- detail 3: the campfire pit (stones, dished ash bed, coals, stacked logs)
  const FIRE3 = { cx: 0.08, cz: 0.02 }; // where the flames rise (between the pile at (.2,.15) and the yule log side)
  const bedY = (rad) => { // dished bed height: low in the middle, heaped ash rim at r .75, falling to the ground at r 1.16
    const T = [[0, 0.03], [0.3, 0.034], [0.55, 0.05], [0.75, 0.078], [0.88, 0.07], [0.98, 0.04], [1.08, 0.012], [1.16, 0]];
    if (rad >= 1.16) return 0; for (let i = 0; i < T.length - 1; i++) if (rad <= T[i + 1][0]) { const k = (rad - T[i][0]) / (T[i + 1][0] - T[i][0]); return lerp(T[i][1], T[i + 1][1], k); } return 0;
  };
  const stoneTop3 = [];
  function buildHearth3() {
    const r = rnd(2603); const lathe = (mat, off, n = 36) => {
      const pts = []; for (let i = 0; i <= 29; i++) { const rad = (1 - i / 29) * 1.16; pts.push(new THREE.Vector2(rad * (mat === M3.ashBed ? 0.93 : 1), bedY(rad) + off)); }
      pts.reverse(); const g = new THREE.LatheGeometry(pts, n); const p = g.attributes.position; const rr2 = rnd(off > 0 ? 71 : 73);
      for (let i = 0; i < p.count; i++) { const rad = hypot(p.getX(i), p.getZ(i)); if (rad > 0.02 && rad < 1.1) p.setY(i, p.getY(i) + (rr2() - 0.5) * 0.008 * (mat === M3.ashBed ? 1 : 0.5)); }
      g.computeVertexNormals(); return g;
    };
    R.add(M3.soil, lathe(M3.soil, 0)); R.add(M3.ashBed, lathe(M3.ashBed, 0.007));
    // trampled dirt skirt around the ring (irregular disc), pebbles and mortar
    { const n = 56; const pos = [0, 0.006, 0]; const idx = []; const rd = rnd(2711); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; const rad = 1.27 + 0.07 * sin(a * 3 + 1) + 0.05 * sin(a * 7) + 0.03 * (rd() - 0.5); pos.push(cos(a) * rad, 0.006, sin(a) * rad); idx.push(0, 1 + (i + 1) % n, 1 + i); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); R.add(M3.dirt, g); }
    for (let i = 0; i < 14; i++) { const a = r() * PI * 2; const rad = 1.4 + r() * 0.35; const sz = 0.03 + r() * 0.035; R.add([M3.stoneB, M3.stoneD, M3.stoneE][i % 3], lumpy(sz, 2800 + i, 1), [cos(a) * rad, sz * 0.4, sin(a) * rad], [0, r() * 6, 0], [1.2, 0.7, 1]); }
    // ring of irregular stones (same opening as before), sooty on the inside, mortar blobs in the joints, a few stones stacked on top
    const gap = 1.4; const th0 = atan2(-1, -1); const span = 2 * PI - gap; const n = 13; const mats = [M3.stoneA, M3.stoneB, M3.stoneC, M3.stoneD, M3.stoneE]; const RR = 1.12; const st = [];
    for (let i = 0; i < n; i++) {
      const th = th0 + gap / 2 + (i + 0.5) * span / n + (r() - 0.5) * 0.04; const phi = -(th + PI / 2); const rad = RR + (r() - 0.5) * 0.05;
      const rx = 0.16 + r() * 0.045; const rz = 0.115 + r() * 0.05; const ry = 0.075 + r() * 0.04; const cy = ry * 0.78; const cxs = cos(th) * rad; const czs = sin(th) * rad;
      R.add(mats[floor(r() * 5)], lumpy(1, 2900 + i, 2), [cxs, cy, czs], [0, phi, 0], [rx, ry, rz]);
      const inx = -cos(th); const inz = -sin(th); // toward the fire
      R.add(M3.soot, lumpy(1, 2950 + i, 1), [cxs + inx * rz * 0.62, cy - ry * 0.08, czs + inz * rz * 0.62], [0, phi, 0], [rx * 0.6, ry * 0.5, rz * 0.5]);
      st.push({ th, rad, top: cy + ry * 1.02, ry });
    }
    for (let i = 0; i < n - 1; i++) { const a = (st[i].th + st[i + 1].th) / 2; R.add(M3.mortar, lumpy(1, 3000 + i, 1), [cos(a) * RR, 0.04, sin(a) * RR], [0, -(a + PI / 2), 0], [0.075, 0.06, 0.1]); }
    for (const i of [1, 4, 7, 10]) { const a = (st[i].th + st[i + 1].th) / 2; const ry2 = 0.06 + r() * 0.02; const top = min(st[i].top, st[i + 1].top); const cy = top + ry2 * 0.4; const rad = RR + 0.01;
      R.add(mats[floor(r() * 5)], lumpy(1, 3100 + i, 2), [cos(a) * rad, cy, sin(a) * rad], [0, -(a + PI / 2), 0], [0.13 + r() * 0.03, ry2, 0.1]);
      R.add(M3.soot, lumpy(1, 3140 + i, 1), [cos(a) * (rad - 0.05), cy, sin(a) * (rad - 0.05)], [0, -(a + PI / 2), 0], [0.1, ry2 * 0.8, 0.065]); }
    // coal bed
    for (let i = 0; i < 60; i++) { const a = r() * PI * 2; const rad = sqrt(r()) * 0.7; const sz = 0.022 + r() * 0.032; const x = cos(a) * rad; const z = sin(a) * rad; const y = bedY(rad) + sz * 0.3;
      R.add(i % 3 ? M3.coalA : M3.coalB, lumpy(sz, 3200 + i, 1), [x, y, z], [r() * 3, r() * 6, r() * 3], [1.15, 0.62 + r() * 0.2, 1]); }
    // the wood pile: log-cabin base (big logs), crossed layer, thin sticks, leaning split kindling
    const PC = V(0.2, 0, 0.15); const yb = bedY(PC.length()) + 0.004; const d1 = V(cos(0.45), 0, sin(0.45)); const p1 = V(-d1.z, 0, d1.x);
    const cr = new Reg();
    const piece = (a, b, r0, r1, seed, mat, split = false, knots = 0) => {
      const A = a.clone(); const B = b.clone(); const dv = B.clone().sub(A); const len = dv.length(); const dir = dv.clone().normalize(); const q = new THREE.Quaternion().setFromUnitVectors(AXY, dir);
      R.addM(mat, roughLogD3(r0, r1, len, seed), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, V(1, 1, 1)));
      for (const [P, nrm, rad] of [[A, dir.clone().negate(), r0], [B, dir, r1]]) R.addM(M3.logEnd, new THREE.CircleGeometry(rad * 0.97, 10), new THREE.Matrix4().compose(P.clone().addScaledVector(nrm, 0.0015), new THREE.Quaternion().setFromUnitVectors(AXZ, nrm), V(1, 1, 1)));
      const rs = rnd(seed + 5);
      if (split) { // a crack across the end grain and two splinters
        const sq = new THREE.Quaternion().setFromUnitVectors(AXZ, dir); sq.multiply(new THREE.Quaternion().setFromAxisAngle(AXZ, rs() * 3));
        R.addM(M3.soot, new THREE.BoxGeometry(r1 * 1.5, 0.007, 0.004), new THREE.Matrix4().compose(B.clone().addScaledVector(dir, 0.003), sq, V(1, 1, 1)));
        for (let k = 0; k < 2; k++) { const off = V(rs() - 0.5, rs() - 0.5, 0).multiplyScalar(r1 * 1.2); off.applyQuaternion(q); R.addM(M3.logEnd, new THREE.ConeGeometry(max(0.007, r1 * 0.16), 0.05 + rs() * 0.05, 4), new THREE.Matrix4().compose(B.clone().add(off).addScaledVector(dir, 0.02), quatDirD3(dir.clone().add(V(rs() - 0.5, rs() - 0.5, rs() - 0.5).multiplyScalar(0.5))), V(1, 1, 1))); }
      }
      for (let k = 0; k < knots; k++) { const u = 0.2 + rs() * 0.6; const c = A.clone().lerp(B, u); const side = V(rs() - 0.5, rs() - 0.2, rs() - 0.5).normalize(); R.addM(mat, new THREE.ConeGeometry(r0 * 0.4, r0 * 0.9, 6), new THREE.Matrix4().compose(c.addScaledVector(side, lerp(r0, r1, u) * 0.85), quatDirD3(side), V(1, 1, 1))); }
    };
    const at = (c, dir, half, y, off = V()) => [V(c.x + off.x - dir.x * half, y, c.z + off.z - dir.z * half), V(c.x + off.x + dir.x * half, y, c.z + off.z + dir.z * half)];
    // layer 1: two big logs along d1
    { const [a, b] = at(PC, d1, 0.5, yb + 0.115, p1.clone().multiplyScalar(0.15)); piece(a, b, 0.118, 0.108, 3301, M3.logBark, true, 1); }
    { const [a, b] = at(PC, d1, 0.45, yb + 0.1, p1.clone().multiplyScalar(-0.15)); piece(a, b, 0.102, 0.094, 3302, M3.logBark, true, 1); }
    // layer 2: two logs across
    const y2 = yb + 0.3; { const [a, b] = at(PC, p1, 0.42, y2, d1.clone().multiplyScalar(0.24)); piece(a, b, 0.078, 0.07, 3303, M3.logBark, true, 1); }
    { const [a, b] = at(PC, p1, 0.38, y2 - 0.006, d1.clone().multiplyScalar(-0.24)); piece(a, b, 0.072, 0.064, 3304, M3.logBark, true); }
    // layer 3: three sticks along d1
    const y3 = y2 + 0.12; [[-0.2, 0.34, 0.052, 3305], [0.0, 0.36, 0.05, 3306], [0.2, 0.31, 0.046, 3307]].forEach(([o, h, rad, sd]) => { const [a, b] = at(PC, d1, h, y3 + (rad - 0.05), p1.clone().multiplyScalar(o)); piece(a, b, rad, rad * 0.9, sd, M3.woodUp, true); });
    // layer 4: two sticks across on top
    const y4 = y3 + 0.082; [[-0.13, 3308], [0.14, 3309]].forEach(([o, sd]) => { const [a, b] = at(PC, p1, 0.29, y4, d1.clone().multiplyScalar(o)); piece(a, b, 0.036, 0.03, sd, M3.woodUp, true); });
    // leaning split kindling (skip the side where the yule log lies down)
    const yule = atan2(-0.6 - PC.z, -0.6 - PC.x); let kk = 0;
    for (let i = 0; i < 8; i++) {
      const ang = i / 8 * PI * 2 + 0.2; let da = ang - yule; da = atan2(sin(da), cos(da)); if (abs(da) < 0.7) continue;
      const big = i % 2 === 0; const rad0 = big ? 0.82 : 0.62; const base = V(PC.x + cos(ang) * rad0, bedY(hypot(PC.x + cos(ang) * rad0, PC.z + sin(ang) * rad0)) + 0.004, PC.z + sin(ang) * rad0); if (hypot(base.x, base.z) > 0.92) continue;
      const apex = V(PC.x + (r() - 0.5) * 0.1, big ? yb + 0.66 : yb + 0.52, PC.z + (r() - 0.5) * 0.1);
      piece(base, apex, big ? 0.04 : 0.02, big ? 0.022 : 0.012, 3400 + i, M3.woodUp, big); kk++;
    }
    // loose twigs lying on the bed
    for (let i = 0; i < 7; i++) { const a = r() * PI * 2; const rad = 0.5 + r() * 0.35; const c = V(PC.x * 0.5 + cos(a) * rad, 0, PC.z * 0.5 + sin(a) * rad); const ang = r() * PI * 2; const h = 0.09 + r() * 0.1; const rr3 = 0.009 + r() * 0.007; const yy = bedY(hypot(c.x, c.z)) + rr3;
      piece(V(c.x - cos(ang) * h, yy, c.z - sin(ang) * h), V(c.x + cos(ang) * h, yy, c.z + sin(ang) * h), rr3, rr3 * 0.8, 3500 + i, M3.woodUp, false); }
    // glowing seams on the big logs (hidden until the fire is lit)
    const seam = (c, y, sx, sz, sd) => cr.add(M3.crack, lumpy(1, sd, 1), [c.x, y, c.z], [0, atan2(-d1.z, d1.x) * 1, 0], [sx, 0.011, sz]);
    for (let k = 0; k < 4; k++) { seam(V(PC.x + p1.x * 0.15 + d1.x * (k - 1.5) * 0.22, 0, PC.z + p1.z * 0.15 + d1.z * (k - 1.5) * 0.22), yb + 0.115 + 0.112, 0.08, 0.026, 3600 + k); seam(V(PC.x - p1.x * 0.15 + d1.x * (k - 1.5) * 0.2, 0, PC.z - p1.z * 0.15 + d1.z * (k - 1.5) * 0.2), yb + 0.1 + 0.098, 0.07, 0.024, 3610 + k); }
    for (const s of [-1, 1]) cr.add(M3.crack, lumpy(1, 3620 + s, 1), [PC.x + d1.x * 0.24 * s, y2 + 0.074, PC.z + d1.z * 0.24 * s], [0, atan2(-p1.z, p1.x), 0], [0.09, 0.011, 0.026]);
    const g = new THREE.Group(); g.name = 'fire-seams'; root.add(g); cr.flush(g, false); fireSeams = g;
  }
  let fireSeams = null;
  // ---------------------------------------------------------------- detail 3: the flames, sparks, smoke and light
  function makeFire3() {
    const g = new THREE.Group(); g.name = 'fire-d3'; root.add(g); const FCx = FIRE3.cx; const FCz = FIRE3.cz;
    const ft = { outer: flameTex('rgba(255,160,80,0.0)', 'rgba(255,178,100,0.92)', 'rgba(255,220,150,0.0)'), mid: flameTex('rgba(255,190,100,0.0)', 'rgba(255,214,140,0.95)', 'rgba(255,236,185,0.0)'), inner: flameTex('rgba(255,235,170,0.0)', 'rgba(255,248,226,0.96)', 'rgba(255,255,248,0.0)') };
    const cg = crossed();
    const mkLayer = (name, tex, specs) => { const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: name === 'outer' ? 0.8 : name === 'mid' ? 0.5 : 0.36, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }); m.name = 'flame3-' + name; const im = new THREE.InstancedMesh(cg, m, specs.length); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.renderOrder = 4; im.name = 'flames-' + name; g.add(im); return { im, specs }; };
    const rf = rnd(4401);
    const gen = (n, rad, hMin, hMax, wMin, wMax) => Array.from({ length: n }, () => { const a = rf() * PI * 2; const d = sqrt(rf()) * rad; const x = cos(a) * d; const z = sin(a) * d; const hh = hMin + (hMax - hMin) * rf() * (1 - 0.5 * d / rad); return { x, z, y0: 0.12 + 0.32 * max(0, 1 - d / (rad * 0.8)) * (0.5 + 0.5 * rf()), h: hh, w: wMin + (wMax - wMin) * rf(), ph: rf() * 6.3, lean: (rf() - 0.5) * 0.3 }; });
    const layers = [
      mkLayer('outer', ft.outer, gen(11, 0.34, 0.55, 1.15, 0.22, 0.38)),
      mkLayer('mid', ft.mid, [...gen(8, 0.26, 0.45, 0.9, 0.18, 0.28), ...gen(7, 0.5, 0.14, 0.3, 0.08, 0.12)]),
      mkLayer('inner', ft.inner, gen(4, 0.14, 0.26, 0.5, 0.1, 0.15)),
    ];
    const glowTex3 = radialTex('rgba(255,255,255,1)', 'rgba(255,255,255,0.28)');
    const glowGround = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshBasicMaterial({ map: glowTex3, color: '#ffe6cc', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }));
    glowGround.rotation.x = -PI / 2; glowGround.position.set(0, 0.1, 0); glowGround.renderOrder = 3; glowGround.name = 'fire-glow-ground'; g.add(glowGround);
    const sparkFx = billboards(30, sparkTex, { additive: true }); sparkFx.mesh.name = 'fire-sparks'; g.add(sparkFx.mesh);
    const haloFx = billboards(1, glowTex3, { additive: true }); haloFx.mesh.name = 'fire-halo'; g.add(haloFx.mesh);
    const smokeFx3 = billboards(8, puffTex); smokeFx3.mesh.name = 'fire-smoke'; g.add(smokeFx3.mesh);
    const light = new THREE.PointLight('#ffe8d2', 0, 7, 2); light.position.set(FCx, 0.55, FCz); g.add(light);
    const seeds = Array.from({ length: 30 }, (_, i) => { const q = rnd(900 + i * 19); q(); return { per: 1.0 + q() * 1.3, ph: q(), x: (q() - 0.5) * 0.4, z: (q() - 0.5) * 0.4, vx: (q() - 0.5) * 0.6, vz: (q() - 0.5) * 0.6, vy: 1.1 + q() * 1.3, s: 0.022 + q() * 0.035, c: q() }; });
    const cA = new THREE.Color('#ffd89a'); const cB = new THREE.Color('#fff4d6'); const cHalo = new THREE.Color('#ffdcb0'); const cSmoke = new THREE.Color('#d9dde4');
    const dummy = new THREE.Object3D(); const cFresh = new THREE.Color('#ffffff'); const cChar = new THREE.Color('#34292a'); const cCharUp = new THREE.Color('#5a4a42'); const cAshCold = new THREE.Color('#8f8c88'); const cAshHot = new THREE.Color('#4f4945'); const cEndChar = new THREE.Color('#4a3a32');
    const fireApi = {
      light,
      update(t, level = 1) {
        level = clamp(level); const on = level > 0.015; glowGround.visible = on; let main = 0;
        layers.forEach(({ im, specs }, li) => {
          specs.forEach((s, i) => {
            const f = 0.5 * sin(t * (5.1 + ((i + li) % 4) * 0.9) + s.ph) + 0.3 * sin(t * (9.3 + (i % 3) * 1.7) + s.ph * 1.7) + 0.2 * sin(t * 15.7 + s.ph * 0.6); if (li === 0 && i === 0) main = f;
            const hh = on ? max(0.001, s.h * pow(level, 0.75) * (0.8 + 0.2 * f)) : 0.0001; const ww = s.w * (0.55 + 0.45 * sqrt(level)) * (0.92 + 0.08 * sin(t * 7.1 + s.ph));
            dummy.position.set(FCx + s.x, s.y0, FCz + s.z); dummy.rotation.set(0.07 * sin(t * 2.3 + s.ph) + s.lean, s.ph + 0.5 * sin(t * 0.9 + s.ph), 0.1 * sin(t * 3.1 + s.ph * 2) * level + s.lean * 0.5); dummy.scale.set(ww, hh, ww); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
          });
          im.instanceMatrix.needsUpdate = true; im.visible = on;
        });
        const lv = pow(level, 0.7); const flick = 0.85 + 0.15 * main;
        M3.logBark.color.copy(cFresh).lerp(cChar, lv * 0.9); M3.woodUp.color.copy(cFresh).lerp(cCharUp, lv * 0.85); M3.logEnd.color.copy(cFresh).lerp(cEndChar, lv * 0.75);
        M3.logBark.emissiveIntensity = 0.035 * level * flick; M3.woodUp.emissiveIntensity = 0.05 * level * flick; M3.logEnd.emissiveIntensity = 0.1 * level * flick;
        M3.coalA.emissiveIntensity = 0.65 * level * (0.8 + 0.2 * sin(t * 3.3)) * flick; M3.coalB.emissiveIntensity = 0.4 * level * (0.8 + 0.2 * sin(t * 4.1 + 2)) * flick; M3.crack.emissiveIntensity = 2.4 * level * flick;
        M3.ashBed.color.copy(cAshCold).lerp(cAshHot, lv); M3.ashBed.emissiveIntensity = 0.0;
        if (fireSeams) fireSeams.visible = on;
        glowGround.material.opacity = 0.2 * level * flick; light.intensity = 1.35 * level * (0.86 + 0.14 * (0.5 + 0.5 * main)); light.visible = on;
        const showN = level > 0.45 ? floor(30 * (level - 0.3) / 0.7) : 0;
        for (let i = 0; i < 30; i++) {
          if (i >= showN) { sparkFx.hide(i); continue; } const s = seeds[i]; const u = frac(t / s.per + s.ph); const y = 0.4 + s.vy * u * (1 - 0.45 * u) * 1.2; const x = FCx + s.x + s.vx * u + 0.12 * sin(u * 9 + s.ph * 6) * u; const z = FCz + s.z + s.vz * u + 0.1 * cos(u * 8 + s.ph * 5) * u;
          const c = s.c > 0.5 ? cA : cB; sparkFx.set(i, x, y, z, s.s * (0.7 + 0.5 * (1 - u)), c.r, c.g, c.b, pow(1 - u, 1.4) * min(1, u * 8), u * 4);
        }
        sparkFx.flush();
        haloFx.set(0, FCx, 0.5, FCz, (2.2 + 0.15 * main) * (0.3 + 0.7 * level), cHalo.r, cHalo.g, cHalo.b, on ? 0.26 * level * flick : 0); haloFx.flush();
        for (let i = 0; i < 8; i++) { const u = frac(t / 5.5 + i / 8); const al = on ? 0.2 * level * sin(PI * pow(u, 0.7)) : 0; smokeFx3.set(i, FCx + 0.12 + 0.3 * u * sin(u * 4 + i * 1.3) + 0.25 * u, 0.7 + u * 2.3, FCz + 0.2 * u * cos(u * 3 + i), 0.14 + 0.5 * u, cSmoke.r, cSmoke.g, cSmoke.b, al, i * 1.3 + u); }
        smokeFx3.flush();
      },
    };
    return fireApi;
  }
  // ================================================================ hearth, kindling, fire
  if (D3) buildHearth3(); else {
    cyl(R, M.slab, 0.95, 1.0, 0.08, [0, 0.04, 0], [0, 0, 0], 48);
    const gap = 1.4; const th0 = atan2(-1, -1); const span = 2 * PI - gap; const n = 10;
    for (let i = 0; i < n; i++) {
      const th = th0 + gap / 2 + (i + 0.5) * span / n; const phi = -(th + PI / 2); const brick = i === 2 || i === 5 || i === 8;
      R.add(brick ? M.brickKerb : M.stone, new RoundedBoxGeometry(0.43, 0.18, 0.24, 2, 0.06), [cos(th) * 1.0, 0.09, sin(th) * 1.0], [0, phi, 0]);
    }
    cyl(R, G.ember, 0.46, 0.5, 0.025, [-0.05, 0.095, -0.1], [0, 0, 0], 20); cyl(R, M.ash, 0.55, 0.6, 0.02, [-0.05, 0.085, -0.1], [0, 0, 0], 20);
    // kindling teepee at (.22,.08,.18)
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; rod(R, M.kindling, [0.22 + cos(a) * 0.17, 0.08, 0.18 + sin(a) * 0.17], [0.22 + cos(a) * 0.015, 0.50, 0.18 + sin(a) * 0.015], 0.017, 5); }
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; rod(R, M.kindling, [0.22 + cos(a) * 0.2, 0.1, 0.18 + sin(a) * 0.2], [0.22 - cos(a) * 0.15, 0.11, 0.18 - sin(a) * 0.15], 0.02, 5); }
  }
  const fireGroup = new THREE.Group(); fireGroup.name = 'fire'; root.add(fireGroup);
  const tex = { outer: flameTex('rgba(255,70,40,0.0)', 'rgba(255,120,48,0.95)', 'rgba(255,190,80,0.0)'), mid: flameTex('rgba(255,140,50,0.0)', 'rgba(255,190,70,0.95)', 'rgba(255,230,120,0.0)'), inner: flameTex('rgba(255,220,120,0.0)', 'rgba(255,245,200,0.95)', 'rgba(255,255,255,0.0)') };
  const flameMats = Object.fromEntries(Object.entries(tex).map(([k, t]) => { const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }); m.name = 'flame-' + k; return [k, m]; }));
  const crossed = () => { const a = new THREE.PlaneGeometry(1, 1); a.translate(0, 0.5, 0); const b = a.clone(); b.rotateY(PI / 2); return mergeGeometries([a.toNonIndexed(), b.toNonIndexed()]); };
  const FC = [-0.05, 0.08, -0.1];
  const tongues = [
    [0, 0, 0.46, 0.74, 0.0, 'outer'], [0.22, 0.06, 0.34, 0.55, 1.1, 'outer'], [-0.24, 0.1, 0.36, 0.58, 2.2, 'outer'], [0.06, -0.26, 0.34, 0.52, 3.3, 'outer'], [-0.1, 0.27, 0.32, 0.5, 4.4, 'outer'], [0.3, -0.18, 0.26, 0.42, 5.5, 'outer'], [-0.3, -0.2, 0.26, 0.4, 0.7, 'outer'],
    [0.03, 0.02, 0.34, 0.6, 1.8, 'mid'], [0.16, -0.08, 0.26, 0.46, 2.9, 'mid'], [-0.15, 0.04, 0.26, 0.48, 3.7, 'mid'], [-0.04, -0.14, 0.24, 0.42, 5.0, 'mid'],
    [0.02, 0.0, 0.2, 0.42, 0.4, 'inner'], [-0.08, 0.08, 0.15, 0.3, 2.6, 'inner'],
  ].map(([x, z, w, h, ph, layer]) => { const m = new THREE.Mesh(crossed(), flameMats[layer]); m.position.set(FC[0] + x, FC[1] - 0.005, FC[2] + z); m.rotation.y = ph; m.frustumCulled = false; m.renderOrder = 4; fireGroup.add(m); return { m, w, h, ph }; });
  const glowTex = radialTex('rgba(255,255,255,1)', 'rgba(255,255,255,0.28)');
  const glowGround = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), new THREE.MeshBasicMaterial({ map: glowTex, color: '#ffc890', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }));
  glowGround.rotation.x = -PI / 2; glowGround.position.set(-0.05, 0.1, -0.1); glowGround.renderOrder = 3; glowGround.name = 'fire-glow-ground'; fireGroup.add(glowGround);
  const fireFx = billboards(40, sparkTex, { additive: true }); fireGroup.add(fireFx.mesh); fireFx.mesh.name = 'fire-fx';
  const glowTexB = glowTex; const haloFx = billboards(2, glowTexB, { additive: true }); fireGroup.add(haloFx.mesh); haloFx.mesh.name = 'fire-halo';
  const fireLight = new THREE.PointLight('#ffe4c4', 0, 6, 2); fireLight.position.set(-0.05, 0.6, -0.1); fireGroup.add(fireLight);
  const sparkSeeds = Array.from({ length: 22 }, (_, i) => { const r = rnd(500 + i * 17); r(); return { per: 1.1 + r() * 1.0, ph: r(), x: (r() - 0.5) * 0.4, z: (r() - 0.5) * 0.4, vx: (r() - 0.5) * 0.5, vz: (r() - 0.5) * 0.5, vy: 1.3 + r() * 1.1, s: 0.03 + r() * 0.04, c: r() }; });
  const colSparkA = new THREE.Color('#ffd070'); const colSparkB = new THREE.Color('#fff3c4'); const colHalo = new THREE.Color('#ffb870');
  const fireLegacy = {
    light: fireLight,
    update(t, level = 1) {
      level = clamp(level); const on = level > 0.015;
      fireGroup.visible = true; glowGround.visible = on;
      let main = 0;
      tongues.forEach(({ m, w, h, ph }, i) => {
        const f = 0.5 * sin(t * (5.1 + (i % 4) * 0.9) + ph) + 0.3 * sin(t * (9.3 + (i % 3) * 1.7) + ph * 1.7) + 0.2 * sin(t * 15.7 + ph * 0.6);
        if (i === 0) main = f;
        const hh = h * pow(level, 0.75) * (0.82 + 0.18 * f); const ww = w * (0.55 + 0.45 * sqrt(level)) * (0.92 + 0.08 * sin(t * 7.1 + ph));
        m.visible = on; m.scale.set(ww, max(0.001, hh), ww); m.rotation.y = ph + 0.5 * sin(t * 0.9 + ph); m.rotation.z = 0.1 * sin(t * 3.1 + ph * 2) * level; m.rotation.x = 0.07 * sin(t * 2.3 + ph);
      });
      G.ember.emissiveIntensity = 0.1 + 2.4 * level * (0.85 + 0.15 * main);
      glowGround.material.opacity = 0.42 * level * (0.88 + 0.12 * main);
      fireLight.intensity = 1.2 * level * (0.86 + 0.14 * (0.5 + 0.5 * main));
      fireLight.visible = on;
      // sparks
      for (let i = 0; i < 22; i++) {
        const s = sparkSeeds[i]; const showN = level > 0.5 ? floor(22 * (level - 0.35) / 0.65) : 0;
        if (i >= showN) { fireFx.hide(i); continue; }
        const u = frac(t / s.per + s.ph); const y = 0.42 + s.vy * u * (1 - 0.45 * u) * 1.2; const x = -0.05 + s.x + s.vx * u + 0.12 * sin(u * 9 + s.ph * 6) * u; const z = -0.1 + s.z + s.vz * u + 0.1 * cos(u * 8 + s.ph * 5) * u;
        const c = s.c > 0.5 ? colSparkA : colSparkB; const a = pow(1 - u, 1.4) * min(1, u * 8);
        fireFx.set(i, x, y, z, s.s * (0.7 + 0.5 * (1 - u)), c.r, c.g, c.b, a, u * 4);
      }
      for (let i = 22; i < 40; i++) fireFx.hide(i);
      fireFx.flush();
      haloFx.set(0, -0.05, 0.5, -0.1, (2.2 + 0.15 * main) * (0.3 + 0.7 * level), colHalo.r, colHalo.g, colHalo.b, on ? 0.34 * level * (0.88 + 0.12 * main) : 0);
      haloFx.hide(1); haloFx.flush();
    },
  };
  const fire = D3 ? makeFire3() : fireLegacy;
  if (D3) fireGroup.visible = false;
  fire.update(0, 0);

  // ================================================================ yule log
  const logGroup = new THREE.Group(); logGroup.name = 'log'; root.add(logGroup);
  const barkMesh = (() => {
    const g = new THREE.CylinderGeometry(0.22, 0.22, 1.1, 28, 10, false); const p = g.attributes.position; const r = rnd(61); const ph = [r() * 6, r() * 6, r() * 6];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i); const a = atan2(z, x); const k = 1 + 0.045 * sin(a * 5 + y * 3 + ph[0]) + 0.03 * sin(a * 11 - y * 5 + ph[1]) + 0.04 * sin(y * 7 + ph[2]) * sin(a * 3); p.setXYZ(i, x * k, y, z * k); }
    g.computeVertexNormals(); g.rotateZ(-PI / 2);
    const m = new THREE.Mesh(g, [M.bark, M.rings, M.rings]); m.castShadow = true; m.receiveShadow = true; m.name = 'log-bark'; return m;
  })();
  logGroup.add(barkMesh);
  for (const [x, a] of [[-0.25, 0.7], [0.18, 3.6], [0.38, 5.2]]) { // branch stubs roll with the bark
    const gg = new THREE.CylinderGeometry(0.03, 0.05, 0.09, 6); gg.applyMatrix4(new THREE.Matrix4().compose(V(x, cos(a) * 0.235, sin(a) * 0.235), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(0, cos(a), sin(a))), V(1, 1, 1)));
    const stub = new THREE.Mesh(gg, M.bark); stub.castShadow = true; barkMesh.add(stub);
  }
  const logSnow = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 8), MS); logSnow.scale.set(2.5, 0.28, 0.9); logSnow.position.set(0, 0.2, 0); logGroup.add(logSnow);
  const log = { group: logGroup, bark: barkMesh, roll(a) { barkMesh.rotation.x = a; } };
  logGroup.position.set(-1.70, 0.22, -1.90); logGroup.rotation.y = atan2(0.667, 0.745); // initial; the stage overrides

  // ================================================================ bench AB and treasure box
  const BR = atan2(0.6, 0.8);
  const bench = new THREE.Group(); bench.position.set(-2.40, 0, -1.50); bench.rotation.y = BR; root.add(bench); bench.name = 'bench';
  {
    const L = new Reg(); rbx(L, M.benchMint, [1.3, 0.06, 0.4], 0.025, [0, 0.19, 0]);
    for (const x of [-0.55, 0.55]) {
      const s = new THREE.Shape(); s.moveTo(-0.18, 0); s.lineTo(-0.12, 0); s.quadraticCurveTo(0, 0.1, 0.12, 0); s.lineTo(0.18, 0); s.lineTo(0.18, 0.16); s.lineTo(-0.18, 0.16); s.closePath();
      const g = ext(s, 0.05, 0.01); g.rotateY(PI / 2); g.translate(x - 0.025, 0.0, 0); L.add(M.benchLeg, g);
    }
    rbx(L, M.benchLeg, [1.14, 0.03, 0.04], 0.01, [0, 0.12, 0]);
    L.flush(bench);
  }
  const boxG2 = new THREE.Group(); boxG2.position.set(...(opts.benchProps ? [-2.0, 0.22, -1.8] : [-1.88, 0.22, -1.89])); // v7: the box sits fully ON the seat (it overhung the bench end by half its width)
  boxG2.rotation.y = BR; root.add(boxG2); boxG2.name = 'treasure-box';
  const boxLid = new THREE.Group(); boxLid.position.set(0, 0.11, -0.11); boxG2.add(boxLid);
  {
    const L = new Reg(); rbx(L, M.boxBlue, [0.30, 0.11, 0.22], 0.02, [0, 0.055, 0]); rbx(L, M.chestLining, [0.26, 0.02, 0.18], 0.005, [0, 0.1, 0]);
    for (const x of [-0.11, 0.11]) rbx(L, M.brass, [0.025, 0.115, 0.225], 0.008, [x, 0.055, 0]);
    L.flush(boxG2);
    const T = new Reg(); const prof = new THREE.Shape(); prof.moveTo(-0.11, 0); prof.absarc(0, 0, 0.11, PI, 0, true); prof.closePath();
    const lg = ext(prof, 0.30); lg.translate(0, 0, -0.15); lg.rotateY(PI / 2); T.add(M.boxBlue, lg, [0, 0, 0.11], [0, 0, 0], [1, 0.62, 1]);
    for (const x of [-0.11, 0.11]) { const sg = ext(prof, 0.026); sg.translate(0, 0, -0.013); sg.rotateY(PI / 2); T.add(M.brass, sg, [x, 0, 0.11], [0, 0, 0], [1.03, 0.65, 1.04]); }
    rbx(T, M.brass, [0.05, 0.05, 0.02], 0.008, [0, 0.01, 0.225]); ball(T, M.brass, 0.014, [0, 0.0, 0.24], 1, 8);
    T.flush(boxLid);
  }
  // ================================================================ star pole SP (3.40,0,-1.40)
  const PX = 3.40; const PZ = -1.40;
  {
    R.add(M.pole, new THREE.CylinderGeometry(0.075, 0.075, 3.85, 18, 1), [PX, 1.925, PZ]);
    cyl(R, M.poleRed, 0.14, 0.14, 0.06, [PX, 0.03, PZ], [0, 0, 0], 20);
    rbx(R, M.fence, [0.95, 0.07, 0.1], 0.025, [PX, 0.035, PZ]); rbx(R, M.fence, [0.1, 0.07, 0.95], 0.025, [PX, 0.035, PZ]);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; rod(R, M.poleRed, [PX + cos(a) * 0.4, 0.07, PZ + sin(a) * 0.4], [PX + cos(a) * 0.1, 0.4, PZ + sin(a) * 0.1], 0.02, 6); ball(R, M.poleRed, 0.04, [PX + cos(a) * 0.45, 0.04, PZ + sin(a) * 0.45], 1, 8); }
    ball(R, M.poleRed, 0.12, [PX, 3.85, PZ], [1, 0.55, 1], 16); cyl(R, M.brass, 0.1, 0.1, 0.03, [PX, 3.78, PZ], [0, 0, 0], 16);
    for (const z of [-0.045, 0.045]) rbx(R, M.brass, [0.05, 0.16, 0.012], 0.005, [PX, 3.95, PZ + z]);
    R.add(M.brass, new THREE.CylinderGeometry(0.08, 0.08, 0.03, 18), [PX, 3.98, PZ], [PI / 2, 0, 0]); cyl(R, M.iron, 0.012, 0.012, 0.12, [PX, 3.98, PZ], [PI / 2, 0, 0], 6);
    // ribbon hooks (y .90) on the diagonals, cleat for the pull line (3.48,.95,-1.40), star-line eye (3.32,1.05)
    for (const [sx, sz] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) { const d = 0.7071; rod(R, M.brass, [PX + sx * d * 0.07, 0.9, PZ + sz * d * 0.07], [PX + sx * d * 0.12, 0.9, PZ + sz * d * 0.12], 0.011); ball(R, M.brass, 0.022, [PX + sx * d * 0.125, 0.9, PZ + sz * d * 0.125], 1, 8); }
    rbx(R, M.brass, [0.07, 0.03, 0.1], 0.008, [PX + 0.105, 0.95, PZ]); ball(R, M.brass, 0.02, [PX + 0.135, 0.95, PZ - 0.04], 1, 8); ball(R, M.brass, 0.02, [PX + 0.135, 0.95, PZ + 0.04], 1, 8);
    R.add(M.brass, new THREE.TorusGeometry(0.022, 0.007, 6, 12), [PX - 0.085, 1.05, PZ], [0, PI / 2, 0]);
  }
  // ribbons
  const RIB = [{ n: 'teddy', c: '#2f9a52', a: [1, -1] }, { n: 'pia', c: '#e0353f', a: [1, 1] }, { n: 'bo', c: '#4aa3e0', a: [-1, 1] }, { n: 'noor', c: '#f2b632', a: [-1, -1] }];
  // order requested: [NE,SE,SW,NW] holding colours [teddy, pia, bo, noor]
  const ribbonRestFn = (i) => {
    const [sx, sz] = RIB[i].a; const a0 = atan2(sz, sx); const pts = [];
    for (let k = 0; k <= 14; k++) { const s = k / 14; const y = lerp(3.84, 0.9, s); const r = 0.12 + 0.2 * sin(s * PI) * (1 - s * 0.2) - 0.045 * s; const a = a0 + s * 1.1 * (i % 2 ? 1 : -1); pts.push(V(PX + cos(a) * r, y, PZ + sin(a) * r)); }
    const e = pts[14]; pts.push(V(e.x + 0.04, 0.72, e.z + 0.02), V(e.x + 0.07, 0.52, e.z + 0.05)); return pts;
  };
  const MAXP = 48;
  const ribbons = RIB.map((rb, i) => {
    const g = new THREE.BufferGeometry(); const pos = new Float32Array(MAXP * 2 * 3); const nor = new Float32Array(MAXP * 2 * 3); const uvs = new Float32Array(MAXP * 2 * 2); const idx = [];
    for (let k = 0; k < MAXP - 1; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    for (let k = 0; k < MAXP; k++) { uvs[k * 4] = 0; uvs[k * 4 + 1] = k / 4; uvs[k * 4 + 2] = 1; uvs[k * 4 + 3] = k / 4; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setIndex(idx);
    const mat = new THREE.MeshStandardMaterial({ color: rb.c, roughness: 0.38, side: THREE.DoubleSide, emissive: rb.c, emissiveIntensity: 0.08 }); mat.name = 'ribbon-' + rb.n;
    const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = true; mesh.name = 'ribbon-' + rb.n; root.add(mesh);
    const side = V(); const tan = V(); const prev = V(); const tmp = V();
    const handle = {
      mesh, width: 0.10,
      update(points) {
        let P = points; if (P.length > MAXP) { P = []; for (let k = 0; k < MAXP; k++) P.push(points[floor(k * (points.length - 1) / (MAXP - 1))]); }
        const n = P.length; if (n < 2) { g.setDrawRange(0, 0); return; }
        for (let k = 0; k < n; k++) {
          tan.copy(P[min(n - 1, k + 1)]).sub(P[max(0, k - 1)]); if (tan.lengthSq() < 1e-10) tan.set(0, -1, 0); tan.normalize();
          if (k === 0) { side.crossVectors(tan, V(0, 0, 1)); if (side.lengthSq() < 0.05) side.crossVectors(tan, V(1, 0, 0)); side.normalize(); }
          else { side.addScaledVector(tan, -side.dot(tan)); if (side.lengthSq() < 1e-8) side.crossVectors(tan, V(0, 0, 1)); side.normalize(); }
          const w = handle.width / 2; const p = P[k]; const o = k * 6;
          pos[o] = p.x - side.x * w; pos[o + 1] = p.y - side.y * w; pos[o + 2] = p.z - side.z * w; pos[o + 3] = p.x + side.x * w; pos[o + 4] = p.y + side.y * w; pos[o + 5] = p.z + side.z * w;
          tmp.crossVectors(tan, side).normalize(); nor[o] = nor[o + 3] = tmp.x; nor[o + 1] = nor[o + 4] = tmp.y; nor[o + 2] = nor[o + 5] = tmp.z;
        }
        g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.setDrawRange(0, (n - 1) * 6); g.computeBoundingSphere();
      },
    };
    void prev; handle.update(ribbonRestFn(i)); return handle;
  });
  // ropes (thin tubes): pull line and star line
  const makeRope = (name, maxN = 48, radius = 0.013) => {
    const SIDES = 6; const g = new THREE.BufferGeometry(); const pos = new Float32Array(maxN * SIDES * 3); const nor = new Float32Array(maxN * SIDES * 3); const idx = [];
    for (let k = 0; k < maxN - 1; k++) for (let s = 0; s < SIDES; s++) { const a = k * SIDES + s; const b = k * SIDES + (s + 1) % SIDES; idx.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(maxN * SIDES * 2), 2)); g.setIndex(idx);
    const mesh = new THREE.Mesh(g, M.cord); mesh.frustumCulled = false; mesh.name = name; mesh.castShadow = false; root.add(mesh);
    const tan = V(); const side = V(); const up = V(); const c = V();
    return {
      mesh,
      update(points) {
        let P = points; if (P.length > maxN) { P = []; for (let k = 0; k < maxN; k++) P.push(points[floor(k * (points.length - 1) / (maxN - 1))]); }
        const n = P.length; if (n < 2) { g.setDrawRange(0, 0); return; }
        for (let k = 0; k < n; k++) {
          tan.copy(P[min(n - 1, k + 1)]).sub(P[max(0, k - 1)]); if (tan.lengthSq() < 1e-10) tan.set(0, -1, 0); tan.normalize();
          if (k === 0) { side.crossVectors(tan, V(0, 0, 1)); if (side.lengthSq() < 0.05) side.crossVectors(tan, V(1, 0, 0)); side.normalize(); } else { side.addScaledVector(tan, -side.dot(tan)); if (side.lengthSq() < 1e-8) side.crossVectors(tan, V(0, 0, 1)); side.normalize(); }
          up.crossVectors(tan, side).normalize();
          for (let s = 0; s < SIDES; s++) { const a = s / SIDES * PI * 2; c.copy(side).multiplyScalar(cos(a)).addScaledVector(up, sin(a)); const o = (k * SIDES + s) * 3; pos[o] = P[k].x + c.x * radius; pos[o + 1] = P[k].y + c.y * radius; pos[o + 2] = P[k].z + c.z * radius; nor[o] = c.x; nor[o + 1] = c.y; nor[o + 2] = c.z; }
        }
        g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.setDrawRange(0, (n - 1) * 6 * SIDES); g.computeBoundingSphere();
      },
    };
  };
  const pullRope = makeRope('pull-rope'); const starRope = makeRope('star-rope', 8, 0.012);
  pullRope.update([V(PX + 0.14, 0.95, PZ), V(PX + 0.14, 0.9, PZ)]); // cleat stub until the stage drives it
  const starRopeUpdate = (starPos) => {
    const ring = V(starPos.x, starPos.y + 0.27, starPos.z); const top = V(PX - 0.085, 3.98, PZ);
    const pts = [top, V(PX - 0.085, lerp(3.98, ring.y, 0.5) + 0.0, PZ)];
    if (abs(ring.x - (PX - 0.085)) > 0.01 || abs(ring.z - PZ) > 0.01) pts.push(V(PX - 0.085, ring.y + 0.2, PZ)); pts.push(ring);
    starRope.update(pts);
  };
  // star
  const starGroup = new THREE.Group(); starGroup.name = 'star'; root.add(starGroup);
  const starMesh = new THREE.Mesh((() => { const g = ext(starShape(0.19, 0.088, 0.22, 0.16), 0.044, 0.018); g.translate(0, 0, -0.022); return g; })(), G.star); starMesh.castShadow = false; starGroup.add(starMesh);
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.009, 8, 16), M.brass); ring.position.set(0, 0.245, 0); starGroup.add(ring); }
  const starHaloTex = radialTex('rgba(255,236,150,1)', 'rgba(255,214,90,0.4)');
  const starHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: starHaloTex, color: '#ffe48a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.2, fog: false })); starHalo.scale.setScalar(0.9); starHalo.position.z = -0.03; starHalo.renderOrder = 7; starGroup.add(starHalo);
  starGroup.position.set(-1.88, 0.30, -1.89); starGroup.visible = false;
  const star = { group: starGroup, glow(k) { k = clamp(k); G.star.emissiveIntensity = 0.9 + 2.4 * k; starHalo.scale.setScalar(0.9 + 1.7 * k); starHalo.material.opacity = 0.2 + 0.7 * k; } };
  star.glow(0);

  // ================================================================ fence, gate, robins, bushes, stepping stones, mat
  {
    const FX = 6.8; const posts = [-4.5, -2.5, -0.1, 0.9, 2.7, 4.7, 6.5, 7.5];
    for (const z of posts) { rbx(R, M.fence, [0.11, 0.9, 0.11], 0.02, [FX, 0.45, z]); ball(R, M.fence, 0.075, [FX, 0.93, z], 1, 10); }
    for (const [z0, z1] of [[-4.5, -0.1], [0.9, 7.5]]) {
      const len = z1 - z0; const zc = (z0 + z1) / 2;
      rbx(R, M.fence, [0.07, 0.07, len], 0.025, [FX, 0.72, zc]); rbx(R, M.fence, [0.05, 0.06, len], 0.02, [FX + 0.04, 0.38, zc]);
      for (let z = z0 + 0.2; z < z1 - 0.05; z += 0.22) { const pg = new RoundedBoxGeometry(0.03, 0.58, 0.09, 2, 0.012); R.add(M.fence, pg, [FX - 0.015, 0.38, z]); R.add(M.fence, new THREE.ConeGeometry(0.06, 0.07, 4), [FX - 0.015, 0.7, z], [0, PI / 4, 0], [0.5, 1, 0.35]); }
      SN.add(MS, new RoundedBoxGeometry(0.1, 0.035, len, 2, 0.015), [FX, 0.765, zc]);
    }
    // robins on the top rail
    for (const [z, ry] of [[3.1, 0.3], [3.38, -0.5]]) {
      const g = new THREE.Group(); g.position.set(FX, 0.755, z); g.rotation.y = ry; root.add(g);
      const L = new Reg(); ball(L, M.robinBody, 0.04, [0, 0.055, 0], [1, 0.9, 1.2], 10); ball(L, M.robinBreast, 0.036, [0, 0.05, 0.02], [0.95, 0.9, 1.0], 10); ball(L, M.robinBody, 0.03, [0, 0.1, 0.035], 1, 10); ball(L, M.robinBreast, 0.022, [0, 0.092, 0.058], 1, 8);
      rod(L, M.robinBody, [0, 0.06, -0.04], [0, 0.07, -0.1], 0.012, 5); L.add(M.robinBeak, new THREE.ConeGeometry(0.008, 0.025, 5), [0, 0.1, 0.075], [PI / 2, 0, 0]);
      for (const x of [-0.01, 0.01]) { cyl(L, M.robinBeak, 0.003, 0.003, 0.03, [x, 0.015, 0], [0, 0, 0], 4); }
      ball(L, M.robinBeak, 0.005, [-0.012, 0.108, 0.058], 1, 5); ball(L, M.robinBeak, 0.005, [0.012, 0.108, 0.058], 1, 5);
      L.flush(g);
    }
    // gate leaf (ajar 35 deg into the garden, hinged on the north post)
    const gate = new THREE.Group(); gate.position.set(FX, 0, -0.1); gate.rotation.y = (opts.gateDeg ?? 35) * PI / 180; root.add(gate); gate.name = 'gate';
    const L = new Reg(); rbx(L, M.fence, [0.05, 0.06, 0.94], 0.02, [0, 0.66, 0.5]); rbx(L, M.fence, [0.05, 0.06, 0.94], 0.02, [0, 0.2, 0.5]);
    for (let z = 0.1; z < 0.95; z += 0.2) { L.add(M.fence, new RoundedBoxGeometry(0.03, 0.62, 0.09, 2, 0.012), [-0.02, 0.4, z + 0.05]); L.add(M.fence, new THREE.ConeGeometry(0.06, 0.07, 4), [-0.02, 0.74, z + 0.05], [0, PI / 4, 0], [0.5, 1, 0.35]); }
    rod(L, M.fence, [0.04, 0.2, 0.05], [0.04, 0.66, 0.95], 0.02, 6); ball(L, M.brass, 0.022, [0.03, 0.43, 0.92], 1, 8);
    L.flush(gate);
  }
  // holly bushes: three different forms
  const bushLobe = (parts, seed) => {
    for (const [mat, cap, [cx, cy, cz], [rx, ry, rz], sd] of parts) {
      R.add(M.holly, lumpy(1, sd + seed, 2), [cx, cy, cz], [0, sd, 0], [rx, ry, rz]);
      if (cap) SN.add(MS, lumpy(1, sd + 5, 1), [cx, cy + ry * 0.78, cz], [0, sd, 0], [rx * 0.72, 0.17, rz * 0.72]);
      void mat;
    }
  };
  const bushData = [];
  const berries = (pos, lobes, n, seed, rad = 0.028) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const l = lobes[floor(r() * lobes.length)]; const a = r() * PI * 2; const e = 0.1 + r() * 1.3; const dir = V(cos(a) * cos(e), sin(e), sin(a) * cos(e)); ball(R, M.berry, rad, [pos[0] + l[0] + dir.x * l[3] * 0.97, pos[1] + l[1] + dir.y * l[4] * 0.97, pos[2] + l[2] + dir.z * l[5] * 0.97], 1, 7); } };
  {
    // HB1 dome r .8 h 1.35 (picking)
    const P1 = [-3, 0, -3.7]; const l1 = [[0, 0.62, 0, 0.82, 0.74, 0.82], [0.55, 0.4, 0.2, 0.5, 0.45, 0.5], [-0.5, 0.4, -0.15, 0.5, 0.48, 0.5], [0.1, 0.42, -0.55, 0.45, 0.42, 0.45], [-0.15, 0.4, 0.55, 0.46, 0.42, 0.46]];
    bushLobe(l1.map((l, i) => [M.holly, i === 0, [P1[0] + l[0], l[1], P1[2] + l[2]], [l[3], l[4], l[5]], 3 + i]), 1); if (D3) bushData.push({ P: P1, l: l1, sd0: 3, seed: 1, kind: 'dome' }); else berries(P1, l1, 46, 5);
    // HB2 cone r .55 h 2.0 (tiers)
    const P2 = [6.2, 0, -3.7]; const l2 = []; for (let j = 0; j < 5; j++) l2.push([0, 0.36 + j * 0.36, 0, 0.55 * (1 - j * 0.17), 0.3, 0.55 * (1 - j * 0.17)]);
    bushLobe(l2.map((l, i) => [M.holly, i % 2 === 0, [P2[0] + l[0], l[1], P2[2] + l[2]], [l[3], l[4], l[5]], 21 + i]), 2); if (D3) bushData.push({ P: P2, l: l2, sd0: 21, seed: 2, kind: 'cone' }); else berries(P2, l2, 30, 6, 0.026);
    // HB3 low spreading r 1.0 h .9
    const P3 = [6, 0, 3.6]; const l3 = [[0, 0.4, 0, 0.62, 0.42, 0.62]]; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + 0.3; l3.push([cos(a) * 0.62, 0.28, sin(a) * 0.62, 0.5, 0.3, 0.5]); }
    bushLobe(l3.map((l, i) => [M.holly, i === 0 || i % 2 === 1, [P3[0] + l[0], l[1], P3[2] + l[2]], [l[3], l[4], l[5]], 41 + i]), 3); if (D3) bushData.push({ P: P3, l: l3, sd0: 41, seed: 3, kind: 'low' }); else berries(P3, l3, 40, 7);
    // round shrubs by the cottage door
    if (!D3) for (const [x, z, s] of [[9.0, -0.4, 0.4], [9.0, 1.5, 0.36]]) { R.add(M.garlandGreen, lumpy(1, 77 + z, 2), [x, s * 0.9, z], [0, 1, 0], [s, s * 0.9, s]); SN.add(MS, lumpy(1, 9, 1), [x, s * 1.62, z], [0, 0, 0], [s * 0.6, 0.12, s * 0.6]); for (let i = 0; i < 7; i++) { const a = i * 2.4; ball(R, M.berry, 0.022, [x + cos(a) * s * 0.85, s * (0.9 + 0.2 * sin(i * 3.1 + 1)), z + sin(a) * s * 0.85], 1, 6); } }
  }
  // stepping stones gate -> cottage door, mat, hearth-side details
  [[7.35, 0.45], [7.95, 0.5], [8.5, 0.56], [9.02, 0.6]].forEach(([x, z], i) => R.add(M.stepping, new RoundedBoxGeometry(0.5, 0.05, 0.42, 2, 0.02), [x, 0.03, z], [0, 0.4 * i, 0]));
  rbx(R, M.mat, [1.2, 0.04, 0.7], 0.015, [0.9, 0.025, -4.55]);
  rbx(R, M.barnTrim, [1.35, 0.045, 0.2], 0.02, [0, 0.0225, -4.85]);

  // ================================================================ COTTAGE C (yellow stucco, teal rounded hip roof)
  const CX0 = 9.4; const CX1 = 13.8; const CZ0 = -3; const CZ1 = 2.4;
  {
    // west wall with the window hole (outer stucco skin + inner cream skin)
    const ws = new THREE.Shape(); ws.moveTo(CZ0, 0); ws.lineTo(CZ1, 0); ws.lineTo(CZ1, 2.3); ws.lineTo(CZ0, 2.3); ws.closePath();
    const hole = rrPath(new THREE.Path(), -1.975, 0.56, 0.85, 0.75, 0.06); ws.holes.push(hole);
    const wg = (d) => { const g = ext(ws, d); g.rotateY(-PI / 2); return g; };
    R.add(M.cottageWall, wg(0.06), [CX0 + 0.06, 0, 0]); R.add(M.roomWall, wg(0.19), [CX0 + 0.25, 0, 0]);
    bx(R, M.cottageWall, [CX1 - CX0, 2.3, 0.25], [(CX0 + CX1) / 2, 1.15, CZ0 + 0.125]); bx(R, M.cottageWall, [CX1 - CX0, 2.3, 0.25], [(CX0 + CX1) / 2, 1.15, CZ1 - 0.125]); bx(R, M.cottageWall, [0.25, 2.3, CZ1 - CZ0], [CX1 - 0.125, 1.15, (CZ0 + CZ1) / 2]);
    bx(R, M.cottageWall, [CX1 - CX0 - 0.1, 0.1, CZ1 - CZ0 - 0.1], [(CX0 + CX1) / 2, 2.25, (CZ0 + CZ1) / 2]);
    // plinth
    rbx(R, M.cottagePlinth, [0.12, 0.32, CZ1 - CZ0 + 0.14], 0.04, [CX0 - 0.04, 0.16, (CZ0 + CZ1) / 2]); rbx(R, M.cottagePlinth, [CX1 - CX0 + 0.14, 0.32, 0.12], 0.04, [(CX0 + CX1) / 2, 0.16, CZ0 - 0.04]); rbx(R, M.cottagePlinth, [CX1 - CX0 + 0.14, 0.32, 0.12], 0.04, [(CX0 + CX1) / 2, 0.16, CZ1 + 0.04]); rbx(R, M.cottagePlinth, [0.12, 0.32, CZ1 - CZ0 + 0.14], 0.04, [CX1 + 0.04, 0.16, (CZ0 + CZ1) / 2]);
    // window frame, muntins, glass, sill, shutters, window box
    const wz = -1.55;
    rbx(R, M.cottageTrim, [0.08, 0.09, 1.05], 0.02, [CX0 - 0.03, 1.36, wz]); rbx(R, M.cottageTrim, [0.1, 0.07, 1.0], 0.02, [CX0 - 0.03, 0.56, wz]);
    for (const dz of [-0.46, 0.46]) rbx(R, M.cottageTrim, [0.08, 0.84, 0.09], 0.02, [CX0 - 0.03, 0.935, wz + dz]);
    rbx(R, M.cottageTrim, [0.04, 0.75, 0.04], 0.01, [CX0 + 0.02, 0.935, wz]); rbx(R, M.cottageTrim, [0.04, 0.04, 0.85], 0.01, [CX0 + 0.02, 0.935, wz]);
    R.add(M.cottageGlass, new THREE.PlaneGeometry(0.85, 0.75), [CX0 + 0.015, 0.935, wz], [0, -PI / 2, 0]);
    rbx(R, M.roomWall, [0.25, 0.03, 0.85], 0.01, [CX0 + 0.125, 0.575, wz]);
    for (const dz of [-0.68, 0.68]) { rbx(R, M.shutter, [0.04, 0.8, 0.38], 0.02, [CX0 - 0.02, 0.935, wz + dz]); for (let k = 0; k < 4; k++) bx(R, M.cottageTrim, [0.012, 0.03, 0.3], [CX0 - 0.045, 0.7 + k * 0.14, wz + dz]); }
    if (!D3) {
  rbx(R, M.windowBox, [0.22, 0.2, 1.0], 0.04, [CX0 - 0.13, 0.42, wz]); { const r = rnd(8); for (let i = 0; i < 12; i++) ball(R, i % 2 ? M.garlandGreen : M.garlandGreen2, 0.065, [CX0 - 0.13 + (r() - 0.5) * 0.08, 0.56 + r() * 0.06, wz - 0.45 + i * 0.082], [1, 0.9, 1], 8); for (let i = 0; i < 9; i++) ball(R, M.berry, 0.022, [CX0 - 0.13 + (r() - 0.5) * 0.12, 0.62 + r() * 0.05, wz - 0.42 + i * 0.1], 1, 6); SN.add(MS, lumpy(1, 14, 1), [CX0 - 0.13, 0.64, wz], [0, 0, 0], [0.12, 0.05, 0.46]); }
    }
    // round-top blue door (9.40,0,.60) .85 x 1.8
    const ds = new THREE.Shape(); ds.moveTo(-0.425, 0); ds.lineTo(0.425, 0); ds.lineTo(0.425, 1.375); ds.absarc(0, 1.375, 0.425, 0, PI, false); ds.lineTo(-0.425, 0);
    const dg = ext(ds, 0.07, 0.008); dg.rotateY(-PI / 2); R.add(M.cottageDoor, dg, [CX0 + 0.01, 0, 0.6]);
    const fs = new THREE.Shape(); fs.moveTo(-0.52, 0); fs.lineTo(0.52, 0); fs.lineTo(0.52, 1.375); fs.absarc(0, 1.375, 0.52, 0, PI, false); fs.lineTo(-0.52, 0); const fh = new THREE.Path(); fh.moveTo(-0.43, 0); fh.lineTo(-0.43, 1.375); fh.absarc(0, 1.375, 0.43, PI, 0, true); fh.lineTo(0.43, 0); fh.lineTo(-0.43, 0); fs.holes.push(fh);
    const fg = ext(fs, 0.06, 0.01); fg.rotateY(-PI / 2); R.add(M.cottageTrim, fg, [CX0 - 0.005, 0, 0.6]);
    ball(R, M.brass, 0.04, [CX0 - 0.09, 0.9, 0.6 + 0.3], 1, 10); R.add(M.cottageTrim, new THREE.TorusGeometry(0.1, 0.018, 8, 20), [CX0 - 0.09, 1.3, 0.6], [0, PI / 2, 0]); cyl(R, M.cottageGlass, 0.095, 0.095, 0.02, [CX0 - 0.085, 1.3, 0.6], [0, 0, PI / 2], 16);
    rbx(R, M.cottagePlinth, [0.5, 0.07, 1.2], 0.03, [CX0 - 0.25, 0.035, 0.6]);
    // hip roof: rounded teal pillow over the walls with a white rolled eave
    const ox = 0.38; const rx0 = CX0 - ox; const rx1 = CX1 + ox; const rz0 = CZ0 - ox; const rz1 = CZ1 + ox; const hx = (rx1 - rx0) / 2; const hz = (rz1 - rz0) / 2; const cxm = (rx0 + rx1) / 2; const czm = (rz0 + rz1) / 2; const H = 2.3;
    const roofGrid = (lift, nx = 30, nz = 36) => {
      const pos = []; const uv = []; const idx = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = (i / nx - 0.5) * 2; const v = (j / nz - 0.5) * 2; const m = pow(pow(abs(u), 2.8) + pow(abs(v), 2.8), 1 / 2.8); const h = H * pow(max(0, 1 - pow(min(m, 1), 2.3)), 0.62); pos.push(cxm + u * hx, 2.3 + h + lift, czm + v * hz); uv.push((cxm + u * hx) * 0.9, (czm + v * hz) * 0.9 + h * 0.4); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; const b = a + 1; const c = a + nx + 1; const d = c + 1; idx.push(a, c, b, b, c, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    R.add(M.cottageRoof, roofGrid(0)); SN.add(MS, roofGrid(0.035, 24, 28));
    R.add(M.cottageTrim, (() => { const g = new THREE.PlaneGeometry(rx1 - rx0, rz1 - rz0); g.rotateX(PI / 2); return g; })(), [cxm, 2.29, czm]);
    for (const z of [rz0, rz1]) cyl(R, M.cottageTrim, 0.065, 0.065, rx1 - rx0, [cxm, 2.31, z], [0, 0, PI / 2], 10); for (const x of [rx0, rx1]) cyl(R, M.cottageTrim, 0.065, 0.065, rz1 - rz0, [x, 2.31, czm], [PI / 2, 0, 0], 10);
    for (const x of [rx0, rx1]) for (const z of [rz0, rz1]) ball(R, M.cottageTrim, 0.065, [x, 2.31, z], 1, 8);
    // chimney (12.9,0,-1.9) top 5.3
    rbx(R, M.cottageBrick, [0.6, 3.5, 0.6], 0.04, [12.9, 3.55, -1.9]); rbx(R, M.cottageTrim, [0.78, 0.14, 0.78], 0.04, [12.9, 5.22, -1.9]); rbx(R, M.cottageTrim, [0.7, 0.12, 0.7], 0.04, [12.9, 5.3, -1.9]);
    SN.add(MS, lumpy(1, 31, 1), [12.9, 5.38, -1.9], [0, 0, 0], [0.34, 0.07, 0.34]);
    // window room (x 9.4..11, z -3..-.1, ceiling 2.3) with the near-white lamp (10.6,1.6,-2.6)
    const rz = (CZ0 + 0.25); // -2.75
    bx(R, M.roomFloor, [1.35, 0.04, 2.7], [10.275, 0.02, -1.45]); bx(R, M.roomCeil, [1.35, 0.04, 2.7], [10.275, 2.25, -1.45]);
    bx(R, M.roomWall, [1.35, 2.3, 0.04], [10.275, 1.15, rz + 0.02]); bx(R, M.roomWall, [0.04, 2.3, 2.7], [10.93, 1.15, -1.45]); bx(R, M.roomWall, [1.35, 2.3, 0.04], [10.275, 1.15, -0.12]);
    bx(R, M.roomWall, [1.35, 2.3, 0.04], [10.275, 1.15, -0.1]);
    R.add(M.roomRug, new THREE.CylinderGeometry(0.46, 0.46, 0.012, 24), [10.18, 0.05, -1.5]);
    rbx(R, M.roomBed, [0.55, 0.22, 1.5], 0.03, [10.62, 0.15, -1.9]); rbx(R, M.roomBlanket, [0.5, 0.1, 1.0], 0.03, [10.62, 0.3, -1.65]); rbx(R, M.roomBed, [0.4, 0.09, 0.28], 0.04, [10.62, 0.33, -2.47]); rbx(R, M.roomBed, [0.55, 0.5, 0.06], 0.02, [10.62, 0.42, -2.68]);
    bx(R, M.roomBed, [0.28, 0.04, 0.8], [10.77, 1.3, -1.7]); bx(R, M.toyYellow, [0.1, 0.1, 0.1], [10.78, 1.37, -1.9]); ball(R, M.toyBlue, 0.055, [10.78, 1.39, -1.65], 1, 8); bx(R, M.toyRed, [0.09, 0.14, 0.09], [10.78, 1.39, -1.45]);
    for (const dz of [-0.55, 0.55]) rbx(R, M.curtain, [0.05, 1.1, 0.26], 0.02, [CX0 + 0.3, 1.28, -1.55 + dz]);
    cyl(R, M.cord, 0.008, 0.008, 0.55, [10.6, 2.02, -2.6], [0, 0, 0], 4);
    R.add(G.cottageLampShade, new THREE.SphereGeometry(0.19, 16, 12, 0, PI * 2, 0, PI * 0.62), [10.6, 1.72, -2.6], [PI, 0, 0]); R.add(G.cottageLamp, new THREE.SphereGeometry(0.1, 12, 10), [10.6, 1.6, -2.6]);
  }

  // ================================================================ trees: winter oak, birch pair
  {
    const r = rnd(1234);
    const branchy = (R2, mat, o, dir, len, rad, depth, rr2) => {
      const end = o.clone().addScaledVector(dir, len); const mid = o.clone().lerp(end, 0.5).add(V((rr2() - 0.5) * len * 0.2, (rr2() - 0.2) * len * 0.1, (rr2() - 0.5) * len * 0.2));
      lm(R2, mat, [[o.x, o.y, o.z, rad], [mid.x, mid.y, mid.z, rad * 0.8], [end.x, end.y, end.z, rad * 0.58]], 6, 2);
      if (depth > 0) { const n = 2 + (rr2() > 0.55 ? 1 : 0); for (let i = 0; i < n; i++) branchy(R2, mat, end, dir.clone().add(V((rr2() - 0.5) * 1.3, 0.2 + rr2() * 0.35, (rr2() - 0.5) * 1.3)).normalize(), len * (0.66 + rr2() * 0.15), rad * 0.6, depth - 1, rr2); }
    };
    // oak (-8,0,-6.5) h 8.5
    const OX = -8; const OZ = -6.5;
    lm(R, M.oakBark, [[OX, -0.1, OZ, 0.72], [OX + 0.05, 1.2, OZ, 0.5], [OX + 0.1, 3.0, OZ + 0.1, 0.38], [OX, 4.8, OZ, 0.28]], 10, 4);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.5; lm(R, M.oakBark, [[OX + cos(a) * 0.35, 0.1, OZ + sin(a) * 0.35, 0.18], [OX + cos(a) * 0.8, 0.0, OZ + sin(a) * 0.8, 0.1]], 6, 2); }
    if (!D3) {
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + r(); const y = 3.9 + r() * 1.6; branchy(R, M.oakBark, V(OX + 0.05, y, OZ), V(cos(a) * 0.9, 0.55 + r() * 0.3, sin(a) * 0.9).normalize(), 2.4 + r() * 0.8, 0.2, 2, r); }
      branchy(R, M.oakBark, V(OX, 4.8, OZ), V(0.1, 1, 0.05).normalize(), 2.8, 0.2, 2, r);
    }
    // birches
    for (const [bx0, bz0, hh, sd] of [[15.6, -6, 7.4, 2], [16.6, -4.4, 6.4, 3]]) {
      const rb = rnd(500 + sd); const lean = (rb() - 0.5) * 0.4;
      lm(R, M.birch, [[bx0, -0.1, bz0, 0.16], [bx0 + lean * 0.4, hh * 0.35, bz0, 0.12], [bx0 + lean, hh * 0.7, bz0, 0.08], [bx0 + lean * 1.4, hh, bz0, 0.04]], 8, 4);
      for (let k = 0; k < 9; k++) { const y = 0.5 + k * hh * 0.1; const a = rb() * 6.3; const rr3 = 0.165 - y * 0.012 * 0.9; ball(R, M.birchMark, 0.045, [bx0 + lean * (y / hh) * 1.2 + cos(a) * max(0.07, rr3 * 0.8), y, bz0 + sin(a) * max(0.07, rr3 * 0.8)], [1, 0.4, 0.6], 6); }
      if (!D3) for (let k = 0; k < 7; k++) { const y = hh * (0.4 + k * 0.08); const a = rb() * 6.3; branchy(R, M.birch, V(bx0 + lean * (y / hh) * 1.2, y, bz0), V(cos(a) * 0.8, 0.9, sin(a) * 0.8).normalize(), 1.4 + rb() * 0.7, 0.05, 2, rb); }
    }
  }

  if (D3) buildGarden3();

  // ================================================================ detail 3: lush plants and trees (built only when opts.detail === 3)
  function buildGarden3() {
    const LG = { holly: leafGeoD3('holly'), round: leafGeoD3('round'), ivy: leafGeoD3('ivy'), oak: leafGeoD3('oak') };
    const blade = bladeGeoD3(); const petalG = new THREE.SphereGeometry(1, 6, 4); const ballG = new THREE.SphereGeometry(1, 7, 5); const capG = lumpy(1, 9, 1);
    const IQ = new THREE.Quaternion(); const S3 = (a, b = a, c = a) => V(a, b, c);
    const put = (mat, geo, p, q, sc) => R.addM(mat, geo, new THREE.Matrix4().compose(p, q, sc));
    const leaf = (mat, kind, base, dir, size, roll, wide = 1) => put(mat, LG[kind], base, quatDirD3(dir, roll), S3(size * wide, size, size));
    const stalk = (a, b, r = 0.006, mat = M3.stem) => rod(R, mat, [a.x, a.y, a.z], [b.x, b.y, b.z], r, 4);
    const mix = (list, rr, k) => list[min(list.length - 1, floor(clamp(k) * list.length * 0.999 + (rr() - 0.5) * 1.4))] ?? list[0];
    // --- lobes of a bush: exact surface of the lumpy core so leaves and berries are rooted in it
    const surf = (L, u) => { const q = rnd(L.seedL); const a = q() * 9; const b = q() * 9; const k = 1 + 0.14 * sin(u.x * 3.1 + a) * sin(u.z * 2.7 + b) + 0.06 * sin(u.y * 5 + a + u.x * 4); return V(u.x * k * L.s[0], u.y * k * L.s[1], u.z * k * L.s[2]).applyAxisAngle(AXY, L.sd).add(V(L.c[0], L.c[1], L.c[2])); };
    const insideOther = (lobes, L, p) => { for (const O of lobes) { if (O === L) continue; const dx = (p.x - O.c[0]) / O.s[0]; const dy = (p.y - O.c[1]) / O.s[1]; const dz = (p.z - O.c[2]) / O.s[2]; if (dx * dx + dy * dy + dz * dz < 0.78) return true; } return false; };
    const pickLobe = (lobes, rr) => { const w = lobes.map((L) => (L.s[0] + L.s[1] + L.s[2]) ** 2); let t = rr() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < lobes.length; i++) { t -= w[i]; if (t <= 0) return lobes[i]; } return lobes[lobes.length - 1]; };
    const shell = (lobes, n, size, seed, kind, mats, upBias = 0.3) => {
      const rr = rnd(seed); const topY = max(...lobes.map((L) => L.c[1] + L.s[1])); let placed = 0; let tries = 0;
      while (placed < n && tries < n * 8) {
        tries++; const L = pickLobe(lobes, rr); const u = sphUD3(rr); if (u.y < -0.15) continue; const p = surf(L, u); if (insideOther(lobes, L, p)) continue;
        const nrm = V(u.x / L.s[0], u.y / L.s[1], u.z / L.s[2]).normalize().applyAxisAngle(AXY, L.sd);
        const dir = nrm.clone().add(V((rr() - 0.5) * 0.5, upBias + (rr() - 0.5) * 0.3, (rr() - 0.5) * 0.5)).normalize();
        const base = V(L.c[0] + (p.x - L.c[0]) * 0.9, L.c[1] + (p.y - L.c[1]) * 0.9, L.c[2] + (p.z - L.c[2]) * 0.9); const sz = size * (0.75 + rr() * 0.55);
        if (base.y < 0.07 || base.y + dir.y * sz < 0.035) continue;
        leaf(mix(mats, rr, base.y / topY * 0.7 + rr() * 0.4), kind, base, dir, sz, rr() * 6.28, 0.9 + rr() * 0.3); placed++;
      }
    };
    const berryClusters = (lobes, n, seed, rad = 0.024) => {
      const rr = rnd(seed); const topY = max(...lobes.map((L) => L.c[1] + L.s[1])); let placed = 0; let tries = 0;
      while (placed < n && tries < n * 10) {
        tries++; const L = pickLobe(lobes, rr); const u = sphUD3(rr); if (u.y < 0.05) continue; const p = surf(L, u); if (insideOther(lobes, L, p) || p.y < 0.2 || p.y > topY * 1.02) continue;
        const nrm = V(u.x / L.s[0], u.y / L.s[1], u.z / L.s[2]).normalize().applyAxisAngle(AXY, L.sd); const root0 = V(L.c[0] + (p.x - L.c[0]) * 0.93, L.c[1] + (p.y - L.c[1]) * 0.93, L.c[2] + (p.z - L.c[2]) * 0.93);
        const hub = root0.clone().addScaledVector(nrm, 0.11); stalk(root0, hub, 0.005, M3.vine);
        for (let j = 0; j < 4; j++) { const a = j / 4 * PI * 2 + rr(); const bp = hub.clone().add(V(cos(a) * 0.022, 0.012 * (j % 2) - 0.01, sin(a) * 0.022)); put(M.berry, ballG, bp, IQ, S3(rad * (0.9 + 0.25 * rr()))); }
        placed++;
      }
    };
    // --- grass tufts, flowers, fallen leaves
    const GM = [M3.grassC, M3.grassA, M3.grassB];
    const tuft = (x, z, h, rr, snowy = false) => {
      const n = 6 + floor(rr() * 4);
      for (let i = 0; i < n; i++) {
        const a = rr() * PI * 2; const off = rr() * 0.045; const hh = h * (0.55 + rr() * 0.6); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1 + rr() * 0.5, rr() * PI * 2, 0, 'YXZ'));
        put(GM[floor(rr() * 3)], blade, V(x + cos(a) * off, -0.004, z + sin(a) * off), q, V(hh * (1.2 + rr() * 0.8), hh, hh));
      }
      if (snowy) SN.add(MS, capG, [x, h * 0.5, z], [0, 0, 0], [0.065, 0.03, 0.065]);
    };
    const BL = [M3.bloomPink, M3.bloomYellow, M3.bloomWhite, M3.bloomBlue, M3.bloomRed, M3.bloomCoral];
    const flower = (x, z, h, rr, mat, y0 = 0) => {
      const lean = V((rr() - 0.5) * 0.3, 1, (rr() - 0.5) * 0.3).normalize(); const top = V(x + lean.x * h, y0 + lean.y * h, z + lean.z * h);
      stalk(V(x, y0 - 0.004, z), top, 0.005);
      for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + rr(); put(mat, petalG, V(top.x + cos(a) * 0.021, top.y + 0.004, top.z + sin(a) * 0.021), IQ, S3(0.021, 0.011, 0.021)); }
      put(mat === M3.bloomYellow ? M3.bloomRed : M3.bloomYellow, petalG, V(top.x, top.y + 0.009, top.z), IQ, S3(0.013, 0.011, 0.013));
      const a2 = rr() * 6.28; leaf(M3.leafB, 'round', V(x, y0 + h * 0.15, z), V(cos(a2) * 0.8, 0.5, sin(a2) * 0.8), 0.07 + rr() * 0.04, rr() * 6);
    };
    const FALL = [M3.russet1, M3.russet2, M3.russet3];
    const fallen = (cx, cz, r0, r1, n, seed, mats = FALL, sz = 0.1) => {
      const rr = rnd(seed); for (let i = 0; i < n; i++) { const a = rr() * PI * 2; const d = r0 + (r1 - r0) * sqrt(rr()); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2 + (rr() - 0.5) * 0.15, rr() * PI * 2, 0, 'YXZ')); const s = sz * (0.7 + rr() * 0.6); put(mats[floor(rr() * mats.length)], LG.oak, V(cx + cos(a) * d, 0.008 + 0.004 * rr(), cz + sin(a) * d), q, S3(s)); }
    };
    const bed = (cx, cz, rx, rz, nFl, seed, avoid = []) => {
      const rr = rnd(seed); R.add(M3.bed, lumpy(1, seed, 1), [cx, 0.02, cz], [0, rr() * 3, 0], [rx, 0.07, rz]);
      for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; R.add(i % 2 ? M3.stoneA : M3.stoneC, lumpy(0.07, 3900 + seed + i, 1), [cx + cos(a) * rx * 1.03, 0.03, cz + sin(a) * rz * 1.03], [0, a, 0], [1.2, 0.75, 0.9]); }
      let placed = 0; let tries = 0;
      while (placed < nFl && tries < nFl * 6) { tries++; const a = rr() * PI * 2; const d = sqrt(rr()) * 0.9; const x = cx + cos(a) * rx * d; const z = cz + sin(a) * rz * d; if (avoid.some(([ax, az, ar]) => hypot(x - ax, z - az) < ar)) continue; flower(x, z, 0.1 + rr() * 0.16, rr, BL[floor(rr() * BL.length)], 0.06); placed++; }
      for (let i = 0; i < 10; i++) { const a = rr() * PI * 2; const d = 0.5 + rr() * 0.45; const x = cx + cos(a) * rx * d; const z = cz + sin(a) * rz * d; if (!avoid.some(([ax, az, ar]) => hypot(x - ax, z - az) < ar)) tuft(x, z, 0.14 + rr() * 0.08, rr, false); }
    };
    const ringTufts = (lobes, P, n, seed, hMul = 1) => {
      const rr = rnd(seed); for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + rr() * 0.3; const ext = max(...lobes.map((L) => (L.c[0] - P[0]) * cos(a) + (L.c[2] - P[2]) * sin(a) + (L.s[0] + L.s[2]) / 2 * 0.95)); const d = ext + 0.03 + rr() * 0.12; tuft(P[0] + cos(a) * d, P[2] + sin(a) * d, (0.16 + rr() * 0.1) * hMul, rr, k % 3 === 0); if (k % 4 === 1) flower(P[0] + cos(a + 0.2) * (d + 0.06), P[2] + sin(a + 0.2) * (d + 0.06), 0.06 + rr() * 0.05, rr, k % 8 === 1 ? M3.bloomYellow : M3.bloomWhite); }
    };
    const hollyMats = [M3.leafD, M3.leafA, M3.leafB, M3.leafC];

    // --- the three holly bushes (the core lumps stay, they are the collision shapes) with leaf clusters, berries, tufts and flowers at the base
    for (const bd of bushData) {
      const lobes = bd.l.map((l, i) => ({ c: [bd.P[0] + l[0], l[1], bd.P[2] + l[2]], s: [l[3], l[4], l[5]], sd: bd.sd0 + i, seedL: bd.sd0 + i + bd.seed }));
      const n = bd.kind === 'dome' ? 380 : bd.kind === 'cone' ? 240 : 420;
      shell(lobes, n, 0.19, 9100 + bd.sd0, 'holly', hollyMats); shell(lobes, floor(n * 0.25), 0.12, 9200 + bd.sd0, 'holly', [M3.leafY, M3.leafC], 0.5);
      berryClusters(lobes, bd.kind === 'cone' ? 14 : 22, 9300 + bd.sd0);
      ringTufts(lobes, bd.P, 16, 9400 + bd.sd0); fallen(bd.P[0], bd.P[2], 1.0, 1.6, 12, 9500 + bd.sd0, [M3.leafD, M3.russet1, M3.russet2], 0.08);
    }
    // --- round shrubs by the cottage door: five lobes each, leaf clusters, a few berries; flower beds around them
    const doorShrub = (x, z, s, seedBase) => {
      const mk = (c, sc, sd) => ({ c, s: sc, sd, seedL: seedBase + sd });
      const lobes = [mk([x, s * 0.85, z], [s, s * 0.85, s], 1)]; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.6; lobes.push(mk([x + cos(a) * s * 0.72, s * 0.5, z + sin(a) * s * 0.72], [s * 0.55, s * 0.5, s * 0.55], 2 + i)); }
      lobes.forEach((L) => R.add(M3.core, lumpy(1, L.seedL, 2), L.c, [0, L.sd, 0], L.s));
      SN.add(MS, lumpy(1, 9, 1), [x, s * 1.62, z], [0, 0, 0], [s * 0.6, 0.12, s * 0.6]);
      shell(lobes, 150, 0.13, seedBase + 50, 'round', [M3.leafD, M3.leafA, M3.leafB, M3.leafC, M3.leafY]); berryClusters(lobes, 8, seedBase + 60, 0.02); return lobes;
    };
    const shrubN = doorShrub(9.0, -0.4, 0.4, 6100); const shrubS = doorShrub(9.0, 1.5, 0.36, 6200);
    ringTufts(shrubN, [9.0, 0, -0.4], 8, 6300, 0.8); ringTufts(shrubS, [9.0, 0, 1.5], 8, 6310, 0.8);
    bed(9.05, -1.5, 0.34, 0.72, 26, 6400, [[9.0, -0.4, 0.5]]); bed(9.0, 2.0, 0.4, 0.4, 16, 6410, [[9.0, 1.5, 0.45]]); bed(8.55, 0.0, 0.3, 0.3, 10, 6420);
    fallen(9.0, 0.5, 0.6, 1.8, 14, 6430, [M3.leafD, M3.russet1, M3.russet2, M3.russet3], 0.08);

    // --- window box on the cottage wall (x 9.2..9.4), carried by brackets, full of leaves and flowers with ivy trailing over the front
    {
      const wz = -1.55; const bx0 = 9.3; const rr = rnd(7001);
      rbx(R, M.windowBox, [0.2, 0.2, 1.0], 0.03, [bx0, 0.42, wz]); rbx(R, M.barnTrim, [0.22, 0.025, 1.04], 0.01, [bx0 - 0.005, 0.52, wz]); rbx(R, M.barnTrim, [0.012, 0.03, 0.9], 0.005, [bx0 - 0.104, 0.42, wz]);
      for (const dz of [-0.38, 0.38]) { bx(R, M.iron, [0.2, 0.015, 0.05], [bx0, 0.3125, wz + dz]); bx(R, M.iron, [0.015, 0.16, 0.05], [9.3925, 0.24, wz + dz]); rod(R, M.iron, [9.39, 0.16, wz + dz], [bx0 - 0.07, 0.31, wz + dz], 0.008, 5); }
      bx(R, M3.bed, [0.17, 0.03, 0.94], [bx0, 0.505, wz]);
      for (let i = 0; i < 80; i++) { const base = V(bx0 + (rr() - 0.5) * 0.14, 0.51, wz + (rr() - 0.5) * 0.92); const d = V((rr() - 0.5) * 0.8 - 0.25, 0.6 + rr() * 0.5, (rr() - 0.5) * 0.8); leaf(mix([M3.leafD, M3.leafA, M3.leafB, M3.leafC], rr, rr()), 'round', base, d, 0.07 + rr() * 0.06, rr() * 6); }
      for (let i = 0; i < 16; i++) flower(bx0 - 0.02 + (rr() - 0.5) * 0.1, wz - 0.44 + i * 0.058, 0.09 + rr() * 0.08, rr, i % 3 === 0 ? M3.bloomWhite : i % 3 === 1 ? M3.bloomPink : M3.bloomCoral, 0.51);
      for (let k = 0; k < 7; k++) { const z = wz - 0.4 + k * 0.133 + (rr() - 0.5) * 0.04; let p = V(bx0 - 0.1, 0.51, z); const len = 0.12 + rr() * 0.13; const q = V(bx0 - 0.108, 0.51 - len, z + (rr() - 0.5) * 0.04); stalk(p, q, 0.005, M3.vine); for (let j = 0; j < 4; j++) { const t = (j + 0.5) / 4; leaf(mix([M3.leafA, M3.leafB, M3.leafC], rr, rr()), 'ivy', V(bx0 - 0.104 - 0.003, 0.51 - len * t, z), V(-0.5, -0.8, (rr() - 0.5) * 0.8), 0.06, rr() * 6); } }
      SN.add(MS, lumpy(1, 14, 1), [bx0, 0.6, wz], [0, 0, 0], [0.1, 0.045, 0.46]);
      // curtain rod behind the glass, on two wall brackets
      cyl(R, M.brass, 0.009, 0.009, 1.55, [9.69, 1.865, wz], [PI / 2, 0, 0], 6); for (const dz of [-0.76, 0.76]) { bx(R, M.brass, [0.05, 0.02, 0.02], [9.675, 1.865, wz + dz]); ball(R, M.brass, 0.02, [9.69, 1.865, wz + dz * 1.02], 1, 6); }
    }

    // --- climbing ivy and roses on the cottage wall south of the door (wall face x 9.40)
    {
      const wallX = 9.4; const rr = rnd(5151); const lw = (alpha) => { const y = V(-0.25, cos(alpha), sin(alpha)).normalize(); const z = V(-1, 0, 0); const x = new THREE.Vector3().crossVectors(y, z).normalize(); z.crossVectors(x, y).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
      const wl = (mat, base, alpha, size) => put(mat, LG.ivy, base, lw(alpha), S3(size));
      const IV = [M3.leafD, M3.leafA, M3.leafB, M3.leafC];
      const stem = (z0, y0, steps, drift, zMin, zMax, mats) => {
        let z = z0; let y = y0; const pts = [];
        for (let i = 0; i < steps; i++) {
          const nz = clamp(z + (rr() - 0.5) * 0.16 + drift, zMin, zMax); const ny = y + 0.07 + rr() * 0.09; rod(R, M3.vine, [wallX - 0.012, y, z], [wallX - 0.012, ny, nz], 0.007 * (1 - i / steps * 0.5), 4);
          for (let k = 0; k < 2; k++) wl(mix(mats, rr, rr()), V(wallX - 0.016, y + (ny - y) * rr(), z + (nz - z) * rr()), rr() * 6.28, 0.085 + rr() * 0.05);
          if (i % 4 === 2 && steps > 6) stem(nz, ny, floor(steps * 0.45), (rr() - 0.5) * 0.06, zMin, zMax, mats); pts.push([nz, ny]); z = nz; y = ny;
        } return pts;
      };
      for (const [z0, n] of [[1.62, 17], [1.98, 19], [2.22, 15]]) { rod(R, M3.vine, [wallX - 0.2, 0, z0 + 0.04], [wallX - 0.05, 0.2, z0 + 0.02], 0.012, 5); rod(R, M3.vine, [wallX - 0.05, 0.2, z0 + 0.02], [wallX - 0.012, 0.34, z0], 0.01, 5); stem(z0, 0.34, n, 0, 1.3, 2.34, IV); }
      for (let i = 0; i < 8; i++) { const z = 1.4 + rr() * 0.9; const y = 0.4 + rr() * 1.5; wl(mix(IV, rr, rr()), V(wallX - 0.018, y, z), rr() * 6.28, 0.09 + rr() * 0.05); }
      // climbing roses: layered petals, buds and a few leaves
      for (let i = 0; i < 9; i++) {
        const z = 1.55 + rr() * 0.72; const y = 0.9 + rr() * 1.0; const mat = i % 3 === 0 ? M3.rosePink : M3.roseRed; const x = wallX - 0.032;
        put(mat, ballG, V(x, y, z), IQ, S3(0.034, 0.045, 0.045)); put(M3.roseDark, ballG, V(x - 0.014, y, z), IQ, S3(0.022, 0.032, 0.032)); put(mat, ballG, V(x - 0.024, y + 0.004, z), IQ, S3(0.014, 0.02, 0.02));
        for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.5; put(mat, petalG, V(x + 0.004, y + cos(a) * 0.034, z + sin(a) * 0.034), IQ, S3(0.012, 0.022, 0.022)); }
        for (let k = 0; k < 3; k++) wl(M3.leafB, V(wallX - 0.02, y - 0.02, z), rr() * 6.28, 0.08);
      }
      // a second, smaller patch of ivy on the north corner of the same wall
      for (const [z0, n] of [[-2.75, 11]]) { rod(R, M3.vine, [wallX - 0.2, 0, z0], [wallX - 0.012, 0.34, z0], 0.01, 5); stem(z0, 0.34, n, 0, -2.9, -2.45, IV); }
    }

    // --- fence line (x 6.8): grass tufts, flowers and snow-dusted tufts; the gate swing and the stepping stones stay clear
    {
      const rr = rnd(8800); const FX = 6.8; const skip = (z) => z > -0.35 && z < 1.35;
      for (let z = -4.45; z < 7.5; z += 0.26 + rr() * 0.12) { if (skip(z)) continue; const side = rr() > 0.4 ? -1 : 1; const x = FX + side * (0.1 + rr() * 0.08); tuft(x, z, 0.18 + rr() * 0.14, rr, rr() > 0.55); if (rr() > 0.62) flower(x + side * 0.06, z + 0.05, 0.07 + rr() * 0.07, rr, rr() > 0.5 ? M3.bloomWhite : M3.bloomYellow); }
      for (const z of [-4.5, -2.5, 2.7, 4.7, 6.5, 7.5]) { tuft(FX - 0.11, z + 0.04, 0.27, rr, true); tuft(FX + 0.11, z - 0.04, 0.24, rr, false); }
      for (let z = -9.3; z < -5.1; z += 0.34 + rr() * 0.12) tuft(7.38 + rr() * 0.12, z, 0.16 + rr() * 0.12, rr, rr() > 0.6);       // along the lean-to wall
      for (const s of [-1, 1]) for (let k = 0; k < 6; k++) tuft(s * (5.3 + rr() * 0.12), -4.7 + rr() * 0.4 - k * 0.0, 0.14 + rr() * 0.1, rr, k % 2 === 0); // barn front corners
    }

    // --- the winter oak: bark ridges, root flare, moss, knot holes, a fuller crown of branches with twigs, clinging russet leaves and snow-laden limbs
    {
      const OX = -8; const OZ = -6.5; const ro = rnd(8801); const segs = []; const tips = [];
      const trunkC = (y) => y < 1.2 ? [OX + 0.05 * (y + 0.1) / 1.3, OZ, lerp(0.72, 0.5, (y + 0.1) / 1.3)] : y < 3 ? [OX + 0.05 + 0.05 * (y - 1.2) / 1.8, OZ + 0.1 * (y - 1.2) / 1.8, lerp(0.5, 0.38, (y - 1.2) / 1.8)] : [OX + 0.1 - 0.1 * (y - 3) / 1.8, OZ + 0.1 - 0.1 * (y - 3) / 1.8, lerp(0.38, 0.28, clamp((y - 3) / 1.8))];
      for (let j = 0; j < 16; j++) { const a0 = j / 16 * PI * 2 + (ro() - 0.5) * 0.2; const mat = j % 3 === 0 ? M3.oakLight : M3.oakDark; let prev = null;
        for (let y = 0.0; y <= 4.2; y += 0.42) { const a = a0 + 0.3 * sin(y * 1.7 + j); const c = trunkC(y); const p = V(c[0] + cos(a) * c[2] * 0.985, y, c[1] + sin(a) * c[2] * 0.985); if (prev) rod(R, mat, [prev.x, prev.y, prev.z], [p.x, p.y, p.z], 0.032 + 0.01 * (j % 2), 5); prev = p; } }
      for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 1.2; lm(R, M.oakBark, [[OX + cos(a) * 0.4, 0.14, OZ + sin(a) * 0.4, 0.15], [OX + cos(a) * 0.95, 0.02, OZ + sin(a) * 0.95, 0.08], [OX + cos(a) * 1.35, 0.0, OZ + sin(a) * 1.35, 0.035]], 6, 2); }
      for (const [a, y, sc] of [[3.4, 0.35, 1], [3.9, 0.7, 0.8], [2.9, 0.15, 0.7], [0.5, 0.25, 0.6]]) { const c = trunkC(y); R.add(M3.moss, lumpy(1, 8810 + floor(a * 10), 1), [c[0] + cos(a) * c[2] * 0.97, y, c[1] + sin(a) * c[2] * 0.97], [0, a, 0], [0.16 * sc, 0.12 * sc, 0.14 * sc]); }
      for (const [a, y] of [[1.9, 1.6], [5.0, 2.3]]) { const c = trunkC(y); R.add(M.birchMark, lumpy(1, 8830 + y * 10, 1), [c[0] + cos(a) * c[2] * 0.97, y, c[1] + sin(a) * c[2] * 0.97], [0, a, 0], [0.09, 0.14, 0.05]); }
      const limbSeg = (a, b, r0, r1) => { const len = a.distanceTo(b); const mid = a.clone().lerp(b, 0.5).add(V((ro() - 0.5) * len * 0.2, (ro() - 0.2) * len * 0.1, (ro() - 0.5) * len * 0.2)); lm(R, M.oakBark, [[a.x, a.y, a.z, r0], [mid.x, mid.y, mid.z, (r0 + r1) * 0.5], [b.x, b.y, b.z, r1]], 6, 2); segs.push({ a, b, r: (r0 + r1) / 2 }); };
      const br = (o, dir, len, rad, depth) => {
        const end = o.clone().addScaledVector(dir, len); limbSeg(o, end, rad, rad * 0.6);
        if (depth > 0) { const n = 2 + (ro() > 0.5 ? 1 : 0); for (let i = 0; i < n; i++) br(end, dir.clone().add(V((ro() - 0.5) * 1.3, 0.15 + ro() * 0.35, (ro() - 0.5) * 1.3)).normalize(), len * (0.68 + ro() * 0.12), rad * 0.6, depth - 1); }
        else { for (let i = 0; i < 4; i++) { const td = dir.clone().add(V((ro() - 0.5) * 1.6, (ro() - 0.3) * 0.8, (ro() - 0.5) * 1.6)).normalize(); const te = end.clone().addScaledVector(td, 0.3 + ro() * 0.35); stalk(end, te, 0.011, M.oakBark); tips.push(te); if (i === 0) { const tf = te.clone().addScaledVector(td, 0.18); stalk(te, tf, 0.007, M.oakBark); tips.push(tf); } } }
      };
      for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + ro(); const y = 3.8 + ro() * 1.7; br(V(OX + 0.05, y, OZ), V(cos(a) * 0.9, 0.5 + ro() * 0.3, sin(a) * 0.9).normalize(), 2.4 + ro() * 0.8, 0.21, 3); }
      br(V(OX, 4.8, OZ), V(0.1, 1, 0.05).normalize(), 2.6, 0.2, 3);
      for (const sg of segs) { const d = sg.b.clone().sub(sg.a); const len = d.length(); d.normalize(); if (sg.r < 0.03 || abs(d.y) > 0.88) continue; SN.addM(MS, capG, new THREE.Matrix4().compose(sg.a.clone().lerp(sg.b, 0.5).add(V(0, sg.r * 0.8, 0)), new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d), V(len * 0.5, max(0.025, sg.r * 0.6), sg.r * 1.15))); }
      tips.forEach((t, i) => { if (i % 3 !== 0) return; for (let k = 0; k < 5; k++) leaf([M3.russet1, M3.russet2, M3.russet3][(i + k) % 3], 'oak', t, V(ro() - 0.5, (ro() - 0.7) * 0.8, ro() - 0.5), 0.1 + ro() * 0.05, ro() * 6); });
      ringTufts([{ c: [OX, 0, OZ], s: [1, 1, 1] }], [OX, 0, OZ], 18, 8850, 1.1); fallen(OX, OZ, 0.9, 3.6, 150, 8860, FALL, 0.12);
    }
    // --- birches: more drooping branches and twigs, bark scars, snow on the limbs, yellow leaves on the ground
    for (const [bx0, bz0, hh, sd] of [[15.6, -6, 7.4, 2], [16.6, -4.4, 6.4, 3]]) {
      const rb = rnd(500 + sd); const lean = (rb() - 0.5) * 0.4; const ro = rnd(7000 + sd); const segs = []; const tips = [];
      for (let k = 0; k < 16; k++) { const y = 0.3 + ro() * hh * 0.9; const a = ro() * 6.3; const rr3 = max(0.04, 0.165 - y * 0.012 * 0.9); R.add(M.birchMark, lumpy(1, 7100 + sd * 40 + k, 1), [bx0 + lean * (y / hh) * 1.2 + cos(a) * rr3 * 0.98, y, bz0 + sin(a) * rr3 * 0.98], [0, a, 0], [0.05, 0.016 + 0.02 * ro(), 0.035]); }
      const br = (o, dir, len, rad, depth) => {
        const end = o.clone().addScaledVector(dir, len); const mid = o.clone().lerp(end, 0.5).add(V(0, -len * 0.05, 0)); lm(R, M.birch, [[o.x, o.y, o.z, rad], [mid.x, mid.y, mid.z, rad * 0.75], [end.x, end.y, end.z, rad * 0.55]], 6, 2); segs.push({ a: o, b: end, r: rad * 0.75 });
        if (depth > 0) { for (let i = 0; i < 2 + (ro() > 0.6 ? 1 : 0); i++) br(end, dir.clone().add(V((ro() - 0.5) * 1.1, 0.05 - 0.25 * ro(), (ro() - 0.5) * 1.1)).normalize(), len * (0.7 + ro() * 0.12), rad * 0.62, depth - 1); }
        else for (let i = 0; i < 3; i++) { const td = dir.clone().add(V((ro() - 0.5) * 1.2, -0.4 - ro() * 0.5, (ro() - 0.5) * 1.2)).normalize(); const te = end.clone().addScaledVector(td, 0.3 + ro() * 0.3); stalk(end, te, 0.007, M3.birchTwig); tips.push(te); }
      };
      for (let k = 0; k < 9; k++) { const y = hh * (0.38 + k * 0.065); const a = ro() * 6.3; br(V(bx0 + lean * (y / hh) * 1.2, y, bz0), V(cos(a) * 0.8, 0.7, sin(a) * 0.8).normalize(), 1.3 + ro() * 0.7, 0.05, 3); }
      for (const sg of segs) { const d = sg.b.clone().sub(sg.a); const len = d.length(); d.normalize(); if (sg.r < 0.02 || abs(d.y) > 0.85) continue; SN.addM(MS, capG, new THREE.Matrix4().compose(sg.a.clone().lerp(sg.b, 0.5).add(V(0, sg.r * 0.9, 0)), new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d), V(len * 0.5, max(0.02, sg.r * 0.6), sg.r * 1.2))); }
      tips.forEach((t, i) => { if (i % 4 === 0) leaf(M3.leafGold, 'round', t, V(ro() - 0.5, -0.8, ro() - 0.5), 0.09, ro() * 6); });
      ringTufts([{ c: [bx0, 0, bz0], s: [0.12, 1, 0.12] }], [bx0, 0, bz0], 9, 7300 + sd, 1); fallen(bx0, bz0, 0.4, 2.4, 40, 7400 + sd, [M3.leafGold, M3.russet3, M3.leafY], 0.08);
    }
  }

  // ================================================================ bulbs (instanced, emissive via unlit instance colours + additive halo)
  const PASTEL = ['#a8e6cf', '#f7b7c8', '#f8e08e', '#ffffff'].map((c) => new THREE.Color(c));
  const bulbGeo = new THREE.SphereGeometry(0.05, 10, 8); bulbGeo.scale(1, 1.22, 1);
  const haloGeo = new THREE.SphereGeometry(0.15, 10, 8);
  const makeBulbs = (name, positions) => {
    const n = positions.length;
    const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }); mat.name = 'bulb-' + name;
    const hmat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); hmat.name = 'bulb-halo-' + name;
    const im = new THREE.InstancedMesh(bulbGeo, mat, n); const hm = new THREE.InstancedMesh(haloGeo, hmat, n);
    const m4 = new THREE.Matrix4(); const sc = new THREE.Color();
    positions.forEach((p, i) => { m4.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, m4); hm.setMatrixAt(i, m4); });
    for (const m of [im, hm]) { m.frustumCulled = false; m.instanceMatrix.needsUpdate = true; }
    im.name = 'bulbs-' + name; hm.name = 'bulbs-halo-' + name; hm.renderOrder = 6; im.castShadow = false;
    root.add(im); root.add(hm);
    const h = {
      count: n, positions,
      set(level = 0, chase = 1) {
        level = clamp(level); const th = clamp(chase) * n;
        for (let i = 0; i < n; i++) {
          const lit = level * clamp(th - i + 0.5); const base = PASTEL[i % 4];
          im.setColorAt(i, sc.copy(base).multiplyScalar(0.32 + 0.78 * lit)); hm.setColorAt(i, sc.copy(base).multiplyScalar(0.8 * lit));
        }
        im.instanceColor.needsUpdate = true; hm.instanceColor.needsUpdate = true; hm.visible = level > 0.001 && chase > 0.001;
      },
    };
    h.set(0, 1); return h;
  };
  // garland: 14 bulbs along the rope
  const garlandBulbPos = []; for (let i = 0; i < 14; i++) { const p = garlandCurve.getPoint((i + 0.5) / 14); garlandBulbPos.push(V(p.x, p.y - 0.1, p.z + 0.03)); cyl(R, M.socket, 0.016, 0.016, 0.05, [p.x, p.y - 0.045, p.z + 0.03], [0, 0, 0], 6); }
  // barn eave + gable: along the front fascia, west to east
  const eavePos = [];
  {
    const poly = [[-5.45, 3.0]]; for (const p of GP) poly.push(p); poly.push([5.45, 3.0]);
    // extend: first/last points follow the slope past the wall
    const d0 = V(GP[1][0] - GP[0][0], GP[1][1] - GP[0][1], 0).normalize(); poly[0] = [GP[0][0] - d0.x * 0.4, GP[0][1] - d0.y * 0.4]; const d1 = V(GP[4][0] - GP[3][0], GP[4][1] - GP[3][1], 0).normalize(); poly[poly.length - 1] = [GP[4][0] + d1.x * 0.4, GP[4][1] + d1.y * 0.4];
    let total = 0; const segs = []; for (let i = 0; i < poly.length - 1; i++) { const l = hypot(poly[i + 1][0] - poly[i][0], poly[i + 1][1] - poly[i][1]); segs.push(l); total += l; }
    const N = 30; for (let k = 0; k < N; k++) { let s = (k + 0.5) / N * total; let i = 0; while (i < segs.length - 1 && s > segs[i]) { s -= segs[i]; i++; } const u = s / segs[i]; const x = lerp(poly[i][0], poly[i + 1][0], u); const y = lerp(poly[i][1], poly[i + 1][1], u); eavePos.push(V(x, y - 0.0, -4.64)); cyl(R, M.socket, 0.016, 0.016, 0.05, [x, y, -4.67], [PI / 2, 0, 0], 6); }
  }
  // cottage eave: along the west eave, south to north
  const cottagePos = []; for (let k = 0; k < 15; k++) { const z = 2.75 - k * (6.1 / 14); cottagePos.push(V(CX0 - 0.43, 2.22, z)); cyl(R, M.socket, 0.016, 0.016, 0.05, [CX0 - 0.43, 2.285, z], [0, 0, 0], 6); }
  // pole spiral y 1.4-3.7, 36 bulbs
  const polePos = []; for (let i = 0; i < 36; i++) { const u = i / 35; const a = u * PI * 2 * 3.5 + 0.6; polePos.push(V(PX + cos(a) * 0.118, lerp(1.4, 3.7, u), PZ + sin(a) * 0.118)); }
  const bulbs = { garland: makeBulbs('garland', garlandBulbPos), eave: makeBulbs('eave', eavePos), pole: makeBulbs('pole', polePos), cottage: makeBulbs('cottage', cottagePos) };
  const lanterns = {
    set(level = 0) { level = clamp(level); G.lantern.emissiveIntensity = 0.1 + 1.6 * level; G.loft.emissiveIntensity = 0.05 + 1.5 * level; G.cottageLamp.emissiveIntensity = 0.1 + 2.0 * level; G.cottageLampShade.emissiveIntensity = 0.1 + 1.2 * level; M.roomWall.emissiveIntensity = 0.1 + 0.4 * level; M.roomFloor.emissiveIntensity = 0.06 + 0.3 * level; M.roomCeil.emissiveIntensity = 0.1 + 0.4 * level; },
  };
  lanterns.set(0);

  // ================================================================ sky, sun, moon, clouds
  const KEYS = [[0, '#9fc4f0', '#6fa3e6'], [48, '#9fc4f0', '#6fa3e6'], [85, '#aeb8ea', '#869be0'], [109.8, '#8f93d8', '#6f78cc'], [114, '#34408f', '#222d70'], [150, '#34408f', '#222d70'], [154, '#283478', '#1a2360'], [162.1, '#283478', '#1a2360'], [166, '#34408f', '#222d70'], [999, '#34408f', '#222d70']].map(([t, h, tp]) => ({ t, h: new THREE.Color(h), tp: new THREE.Color(tp) }));
  const cH = new THREE.Color(); const cT = new THREE.Color();
  const skyAt = (t) => {
    let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
    const a = KEYS[i]; const b = KEYS[i + 1]; const k = clamp((t - a.t) / (b.t - a.t)); const e = k * k * (3 - 2 * k);
    cH.copy(a.h).lerp(b.h, e); cT.copy(a.tp).lerp(b.tp, e);
    return { hor: cH, top: cT, stars: sm(110, 114, t), moon: sm(109.8, 114, t), sun: 1 - sm(80, 99, t), night: sm(100, 114, t) };
  };
  const skyGroup = new THREE.Group(); skyGroup.name = 'sky'; root.add(skyGroup);
  const skyU = { uHor: { value: new THREE.Color() }, uTop: { value: new THREE.Color() }, uStar: { value: 0 }, uT: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(380, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, fog: false, depthWrite: false, uniforms: skyU,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vDir; uniform vec3 uHor; uniform vec3 uTop; uniform float uStar; uniform float uT;
      float hs(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      void main(){ vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(uHor, uTop, pow(smoothstep(0.0, 0.9, h), 0.6));
        vec3 q = d * 70.0; vec3 id = floor(q); vec3 f = fract(q) - 0.5; float r = hs(id);
        if (r > 0.9) { vec3 off = (vec3(hs(id + 1.7), hs(id + 2.9), hs(id + 4.1)) - 0.5) * 0.55; float dd = length(f - off); float sz = 0.1 + 0.16 * hs(id + 7.7);
          float s = smoothstep(sz, 0.0, dd) * (0.65 + 0.35 * sin(uT * 2.0 + r * 60.0)); c += vec3(1.0, 0.97, 0.9) * s * uStar * smoothstep(0.04, 0.3, d.y) * 1.6; }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  dome.renderOrder = -10; dome.frustumCulled = false; dome.name = 'sky-dome'; skyGroup.add(dome);
  const spr = (map, color, size, op, additive = true) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, opacity: op, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })); s.scale.setScalar(size); s.renderOrder = -9; skyGroup.add(s); return s; };
  const sunDisc = spr(sunTex, '#fffbe8', 30, 1, false); const sunHalo = spr(glowTex, '#fff6dc', 130, 0.5);
  const moonDisc = spr(moonTex, '#ffffff', 38, 0, false); const moonHalo = spr(glowTex, '#dbe2fb', 150, 0);
  const moonDir = V(-0.32, 0.5, -0.8).normalize().multiplyScalar(340); moonDisc.position.copy(moonDir); moonHalo.position.copy(moonDir);
  // clouds: merged puffy blobs on a ring, drifting with t
  const cloudMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.92, fog: false, depthWrite: false }); cloudMat.name = 'clouds';
  const cloudGroup = new THREE.Group(); skyGroup.add(cloudGroup);
  {
    const C = new Reg(); const r = rnd(808);
    for (let c = 0; c < 11; c++) { const az = c / 11 * PI * 2 + r() * 0.3; const el = 0.16 + r() * 0.42; const cx = cos(el) * cos(az) * 300; const cy = sin(el) * 300; const cz = cos(el) * sin(az) * 300; const nb = 4 + floor(r() * 3);
      for (let b = 0; b < nb; b++) { const rad = 9 + r() * 9; C.add(cloudMat, new THREE.SphereGeometry(rad, 10, 8), [cx + (b - nb / 2) * 11 * (cos(az) * 0 + 1) * -sin(az) + (r() - 0.5) * 4, cy + (r() - 0.3) * 4, cz + (b - nb / 2) * 11 * cos(az) + (r() - 0.5) * 4], [0, 0, 0], [1.3, 0.6, 1]); } }
    const cm = C.flush(cloudGroup, false); cm.forEach((m) => { m.renderOrder = -8; m.frustumCulled = false; });
  }
  const cWhite = new THREE.Color('#ffffff'); const cLilac = new THREE.Color('#d6d2f2'); const cNight = new THREE.Color('#4a549f'); const cTmp = new THREE.Color(); const ridgeNight = new THREE.Color('#5a66ab'); const camPos = V();
  const sky = {
    group: skyGroup,
    update(t, camera) {
      const s = skyAt(t);
      if (camera) { camera.getWorldPosition(camPos); skyGroup.position.copy(camPos); }
      skyU.uHor.value.copy(s.hor); skyU.uTop.value.copy(s.top); skyU.uStar.value = s.stars; skyU.uT.value = t;
      const ang = lerp(25, 155, clamp(t / 100)) * PI / 180; const el = 0.3 + 0.38 * sin(PI * clamp(t / 100));
      const sd = V(cos(ang), el, -sin(ang) * 0.9).normalize().multiplyScalar(330); sunDisc.position.copy(sd); sunHalo.position.copy(sd);
      sunDisc.material.opacity = s.sun; sunHalo.material.opacity = 0.5 * s.sun; sunDisc.visible = sunHalo.visible = s.sun > 0.003;
      moonDisc.material.opacity = s.moon; moonHalo.material.opacity = 0.45 * s.moon; moonDisc.visible = moonHalo.visible = s.moon > 0.003;
      cTmp.copy(cWhite).lerp(cLilac, sm(70, 100, t)).lerp(cNight, s.night); cloudMat.color.copy(cTmp); cloudMat.opacity = lerp(0.92, 0.5, s.night); cloudGroup.rotation.y = t * 0.0016;
      cTmp.copy(cWhite).lerp(ridgeNight, s.night * 0.7); M.ridgeFar.color.copy(cTmp); M.ridgeNear.color.copy(cTmp);
    },
  };
  const skyColors = (t) => { const s = skyAt(t); return { bg: '#' + s.hor.getHexString(), top: '#' + s.top.getHexString() }; };

  // ================================================================ snow: GPU-animated instanced flakes (pure function of t, camera-centred volume) + cover
  const SN_N = 3000;
  const snowU = { uT: { value: 0 }, uCam: { value: V() }, uDen: { value: 0 }, uFade: { value: 1 }, uMap: { value: radialTex('rgba(255,255,255,1)', 'rgba(255,255,255,0.7)') } };
  const flakeGeo = new THREE.InstancedBufferGeometry(); { const pl = new THREE.PlaneGeometry(1, 1); flakeGeo.index = pl.index; flakeGeo.setAttribute('position', pl.attributes.position); flakeGeo.setAttribute('uv', pl.attributes.uv); const rs = rnd(2024); const seeds = new Float32Array(SN_N * 4); for (let i = 0; i < SN_N * 4; i++) seeds[i] = rs(); flakeGeo.setAttribute('aS', new THREE.InstancedBufferAttribute(seeds, 4)); flakeGeo.instanceCount = SN_N; }
  const flakes = new THREE.Mesh(flakeGeo, new THREE.ShaderMaterial({
    uniforms: snowU, transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute vec4 aS; uniform float uT; uniform vec3 uCam; uniform float uDen; uniform float uFade; varying vec2 vUv; varying float vA;
      void main(){ vUv = uv; vec3 box = vec3(36.0, 14.0, 36.0); float spd = 0.45 + aS.w * 0.5;
        vec3 b = aS.xyz * box; b.y -= uT * spd; b.x += sin(uT * 0.55 + aS.w * 40.0) * 0.35 + uT * 0.12; b.z += cos(uT * 0.47 + aS.w * 33.0) * 0.35;
        vec3 p; p.x = uCam.x + mod(b.x - uCam.x + box.x * 0.5, box.x) - box.x * 0.5; p.z = uCam.z + mod(b.z - uCam.z + box.z * 0.5, box.z) - box.z * 0.5; p.y = mod(b.y, box.y) - 0.3;
        float d = distance(p, uCam); float vis = step(fract(aS.w * 37.1 + aS.x * 5.3), uDen) * smoothstep(2.6, 3.4, d) * step(0.0, p.y);
        bool inBarn = p.x > -5.3 && p.x < 5.3 && p.z > -11.4 && p.z < -4.6 && p.y < 6.8; if (inBarn) vis = 0.0;
        float s = (0.05 + 0.06 * fract(aS.w * 13.0)) * vis * uFade; vA = 0.9;
        vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * s; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; varying float vA; void main(){ vec4 t = texture2D(uMap, vUv); gl_FragColor = vec4(vec3(0.93, 0.96, 1.0) * t.rgb, t.a * vA); if (gl_FragColor.a < 0.01) discard;
      #include <colorspace_fragment>
    }`,
  }));
  flakes.frustumCulled = false; flakes.renderOrder = 8; flakes.name = 'snow-flakes'; flakes.visible = false; root.add(flakes);
  // ground snow overlay (holes for the buildings so the barn floor stays clean)
  {
    const sh = new THREE.Shape(); sh.moveTo(-60, -44); sh.lineTo(60, -44); sh.lineTo(60, 52); sh.lineTo(-60, 52); sh.closePath();
    const hole = (x0, x1, z0, z1) => { const p = new THREE.Path(); p.moveTo(x0, -z0); p.lineTo(x0, -z1); p.lineTo(x1, -z1); p.lineTo(x1, -z0); p.closePath(); sh.holes.push(p); };
    hole(-5, 7.2, -11, -5); hole(CX0 - 0.1, CX1 + 0.1, CZ0 - 0.1, CZ1 + 0.1);
    const g = new THREE.ShapeGeometry(sh, 4); g.rotateX(-PI / 2); SN.add(MS, g, [0, 0.03, 0]);
  }
  SN.flush(root, false).forEach((m) => { m.visible = false; m.name = 'snow-cover'; m.receiveShadow = true; });
  const snowCoverMeshes = root.children.filter((c) => c.name === 'snow-cover');
  logSnow.visible = false;
  const snow = {
    update(t, camera) {
      const den = sm(131.56, 136, t); const fade = 1 - sm(172, 174, t);
      flakes.visible = den > 0.001 && fade > 0.001; snowU.uT.value = t; snowU.uDen.value = den; snowU.uFade.value = fade;
      if (camera) camera.getWorldPosition(snowU.uCam.value);
    },
    cover(t) { const k = sm(131.56, 160, t); COVER.value = k; const on = k > 0.001; snowCoverMeshes.forEach((m) => { m.visible = on; }); logSnow.visible = on; return k; },
  };
  const coverApi = snow.cover;

  // ================================================================ smoke, sparkle burst, music notes
  const smokeFx = billboards(14, puffTex); smokeFx.mesh.name = 'smoke'; root.add(smokeFx.mesh);
  const smoke = {
    update(t) {
      for (let i = 0; i < 14; i++) {
        const u = frac(t / 7 + i / 14); const x = 12.9 + u * 1.7 + 0.18 * sin(u * 7 + i * 1.7); const y = 5.45 + u * 2.9; const z = -1.9 + 0.18 * cos(u * 5 + i);
        smokeFx.set(i, x, y, z, 0.28 + 1.05 * u, 0.93, 0.95, 1.0, 0.55 * sin(PI * pow(u, 0.7)) * (0.5 + 0.5 * u), i * 1.3 + u);
      }
      smokeFx.flush();
    },
  };
  smoke.update(0);
  const BN = 400; const burstFx = billboards(BN, sparkTex, { additive: true }); burstFx.mesh.name = 'sparkle-burst'; root.add(burstFx.mesh);
  const bSeeds = (() => { const r = rnd(162); const a = []; for (let i = 0; i < BN; i++) { const th = r() * PI * 2; const cz = r() * 2 - 1; const sx = sqrt(1 - cz * cz); a.push({ d: [sx * cos(th), cz, sx * sin(th)], sp: 1.2 + pow(r(), 0.7) * 3.6, life: 0.7 + r() * 0.9, size: 0.2 + r() * 0.26, rot: r() * 6, spin: (r() - 0.5) * 6, c: r() }); } return a; })();
  const bGold = new THREE.Color('#ffd45a'); const bWhite = new THREE.Color('#ffffff'); const bPale = new THREE.Color('#fff0b0');
  const BT0 = 162.10; const BO = [3.40, 3.55, -1.40];
  const burst = {
    update(t) {
      const s = t - BT0; const on = s >= 0 && s < 1.7; burstFx.mesh.visible = on; if (!on) return;
      for (let i = 0; i < BN; i++) {
        const b = bSeeds[i]; if (i === 0) { const f = clamp(s / 0.5); burstFx.set(0, BO[0], BO[1], BO[2], 0.5 + 1.1 * f, bPale.r, bPale.g, bPale.b, 0.55 * (1 - f), 0); continue; }
        const dist = b.sp * (1 - exp(-2.4 * s)) / 2.4; const grav = -0.7 * s * s;
        const c = b.c < 0.5 ? bGold : b.c < 0.8 ? bWhite : bPale; const a = min(1, s / 0.04) * (1 - sm(b.life * 0.5, b.life, s));
        burstFx.set(i, BO[0] + b.d[0] * dist, BO[1] + b.d[1] * dist + grav, BO[2] + b.d[2] * dist, b.size * 0.55, c.r, c.g, c.b, a * 0.85, b.rot + b.spin * s);
      }
      burstFx.flush();
    },
  };
  burstFx.mesh.visible = false;
  const NOTE_COL = ['#f7a1c4', '#8fe3c0', '#f4d46a', '#9ccff5']; const noteSprites = [];
  for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex(i % 3, NOTE_COL[i]), transparent: true, depthWrite: false, fog: false })); s.visible = false; s.renderOrder = 7; s.name = 'note-' + i; root.add(s); noteSprites.push(s); }
  const NA = V(0.6, 1.6, -5); const NB = V(9.4, 1.0, -1.55);
  const notes = {
    update(t) {
      noteSprites.forEach((s, i) => {
        const t0 = 39.6 + i * 0.35; const u = (t - t0) / 3.3; const on = u >= 0 && u <= 1; s.visible = on; if (!on) return;
        const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
        s.position.set(lerp(NA.x, NB.x, e) + 0.2 * sin(u * 9 + i), lerp(NA.y, NB.y, e) + 1.0 * sin(PI * u) * (0.8 + 0.1 * i) + 0.12 * sin(u * 18 + i * 2), lerp(NA.z, NB.z, e) + 0.3 * sin(u * 6 + i * 1.3));
        const a = sm(0, 0.12, u) * (1 - sm(0.86, 1, u)); s.material.opacity = a; s.scale.setScalar(0.5 * (0.6 + 0.4 * a)); s.material.rotation = 0.3 * sin(u * 8 + i * 1.9);
      });
    },
  };

  // ================================================================ hand props (hidden by default; origin and orientation in the report)
  const props = {};
  const hollyProp = (name, len, leafN, leafSz, berryN, berryR, seed, stems = 1, fan = 0) => {
    const g = new THREE.Group(); g.name = name; g.visible = false; const L = new Reg(); const r = rnd(seed);
    for (let s = 0; s < stems; s++) {
      const ang = stems === 1 ? 0 : (s / (stems - 1) - 0.5) * 2 * fan; const dir = V(sin(ang), cos(ang), 0); const lz = (s % 2 ? 1 : -1) * 0.02 * s; const slen = len * (stems === 1 ? 1 : 0.85 + 0.15 * (s === 1 ? 1 : 0));
      lm(L, M.kindling, [[0, 0, lz, 0.012], [dir.x * slen * 0.5, dir.y * slen * 0.5, lz + 0.02, 0.01], [dir.x * slen, dir.y * slen, lz, 0.006]], 5, 2);
      const per = floor(leafN / stems);
      for (let k = 0; k < per; k++) {
        const u = 0.18 + 0.8 * (k / per); const side = k % 2 ? 1 : -1; const a2 = (r() - 0.5) * 0.6; const base = V(dir.x * slen * u, dir.y * slen * u, lz + 0.015 * sin(k));
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(side * 0.5 + a2 * 0.3, r() * 1.6 - 0.8, (ang + side * (0.9 - 0.4 * u)) * -1 + a2));
        const sc = leafSz * (1.1 - 0.5 * u) * (0.85 + 0.3 * r()); L.addM(M.hollyLeaf, hollyLeaf(), new THREE.Matrix4().compose(base, q, V(sc, sc, sc)));
        if (k % 3 === 1 && berryN > 0) for (let b = 0; b < 3; b++) ball(L, M.berry, berryR, [base.x + (b - 1) * berryR * 1.5, base.y + 0.01 + (b === 1 ? berryR : 0), base.z + berryR * 1.2], 1, 8);
      }
      for (let b = 0; b < berryN; b++) ball(L, M.berry, berryR, [dir.x * slen * 0.5 + (b - berryN / 2) * berryR * 1.2, dir.y * slen * 0.5 + 0.02, lz + 0.02 + (b % 2) * berryR], 1, 8);
    }
    L.flush(g); root.add(g); return g;
  };
  props.bough = hollyProp('prop-bough', 0.42, 42, 0.095, 6, 0.018, 71, 3, 0.55);
  props.sprig = [0, 1, 2, 3].map((i) => hollyProp('prop-sprig-' + i, 0.17, 6, 0.05, 3, 0.012, 80 + i));
  props.sprigHook = [new THREE.Object3D(), new THREE.Object3D()]; props.sprigHook[0].position.set(-2.52, 0.95, -5.78); props.sprigHook[1].position.set(-2.28, 0.80, -5.78); props.sprigHook.forEach((o, i) => { o.name = 'sprig-hook-' + i; root.add(o); });
  { // elf hat: origin = centre of the rim plane (head top ring), hat grows +y
    const g = new THREE.Group(); g.name = 'prop-hat'; g.visible = false; const pts = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector2(0.148 * pow(1 - u, 0.85) + 0.004, 0.02 + u * 0.3)); }
    const lg = new THREE.LatheGeometry(pts, 20); const p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const u = clamp((y - 0.02) / 0.3); p.setX(i, p.getX(i) + 0.12 * u * u); p.setY(i, y - 0.02 * u * u); }
    lg.computeVertexNormals(); const L = new Reg(); L.add(M.elfRed, lg); L.add(M.felt, new THREE.TorusGeometry(0.15, 0.034, 10, 24), [0, 0.03, 0], [PI / 2, 0, 0], [1, 1, 1.15]);
    ball(L, M.felt, 0.038, [0.132, 0.3, 0], 1, 10); ball(L, M.brass, 0.026, [0.145, 0.262, 0], 1, 10); L.flush(g); root.add(g); props.hat = g;
  }
  { // tinsel crown: origin = rim plane centre
    const g = new THREE.Group(); g.name = 'prop-crown'; g.visible = false; const L = new Reg();
    L.add(M.crownGold, new THREE.CylinderGeometry(0.13, 0.13, 0.05, 20, 1, true), [0, 0.025, 0]); L.add(M.tinsel, new THREE.TorusGeometry(0.13, 0.016, 6, 24), [0, 0.0, 0], [PI / 2, 0, 0]); L.add(M.crownSilver, new THREE.TorusGeometry(0.13, 0.016, 6, 24), [0, 0.05, 0], [PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) { const a = PI / 2 + i * PI * 2 / 3; const x = cos(a) * 0.13; const z = sin(a) * 0.13; L.add(i === 1 ? M.crownSilver : M.crownGold, new THREE.ConeGeometry(0.04, 0.11, 8), [x, 0.1, z]); ball(L, i === 1 ? M.crownGold : M.crownSilver, 0.02, [x, 0.165, z], 1, 8); }
    L.flush(g); root.add(g); props.crown = g;
  }
  { // antler headband: origin = head centre, band arcs ear to ear (over +y), antlers up
    const g = new THREE.Group(); g.name = 'prop-antlers'; g.visible = false; const L = new Reg(); const band = []; for (let i = 0; i <= 8; i++) { const a = PI - i / 8 * PI; band.push([cos(a) * 0.15, sin(a) * 0.15, 0, 0.012]); }
    lm(L, M.antlerBand, band, 8, 2);
    for (const s of [-1, 1]) {
      lm(L, M.antler, [[s * 0.07, 0.13, 0, 0.016], [s * 0.1, 0.2, 0.01, 0.014], [s * 0.115, 0.28, 0.0, 0.01]], 8, 3); ball(L, M.antler, 0.013, [s * 0.115, 0.285, 0], 1, 8);
      lm(L, M.antler, [[s * 0.1, 0.19, 0.01, 0.011], [s * 0.15, 0.23, 0.02, 0.009], [s * 0.17, 0.27, 0.02, 0.007]], 6, 2); ball(L, M.antler, 0.01, [s * 0.17, 0.275, 0.02], 1, 6);
      lm(L, M.antler, [[s * 0.108, 0.24, 0, 0.009], [s * 0.07, 0.29, -0.02, 0.007], [s * 0.06, 0.32, -0.02, 0.006]], 6, 2); ball(L, M.antler, 0.009, [s * 0.06, 0.325, -0.02], 1, 6);
    }
    L.flush(g); root.add(g); props.antlers = g;
  }
  { // holly hairband for Auntie Lu: origin = head centre, band arc r .17
    const g = new THREE.Group(); g.name = 'prop-hairband'; g.visible = false; const L = new Reg(); const r = rnd(97); const band = [];
    for (let i = 0; i <= 10; i++) { const a = PI - i / 10 * PI; band.push([cos(a) * 0.17, sin(a) * 0.17, 0, 0.012]); } lm(L, M.green, band, 8, 2);
    for (let i = 0; i < 16; i++) { const a = PI - (i + 0.5) / 16 * PI; const rx = cos(a) * 0.172; const ry = sin(a) * 0.172; const sc = 0.062; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (i % 2 ? 1 : -1) * 0.5, a - PI / 2 + (i % 2 ? 0.7 : -0.7))); L.addM(M.hollyLeaf, hollyLeaf(), new THREE.Matrix4().compose(V(rx, ry, 0.01), q, V(sc, sc, sc))); if (i % 3 === 1) for (let b = 0; b < 3; b++) ball(L, M.berry, 0.016, [rx + (b - 1) * 0.025, ry + 0.01, 0.03], 1, 8); }
    void r; L.flush(g); root.add(g); props.hairband = g;
  }
  { // hand lantern: origin = handle ring centre, body hangs down
    const g = new THREE.Group(); g.name = 'prop-lantern'; g.visible = false; const L = new Reg();
    L.add(M.brass, new THREE.TorusGeometry(0.045, 0.008, 8, 20, PI), [0, 0.0, 0]); L.add(M.brass, new THREE.ConeGeometry(0.07, 0.05, 12), [0, -0.045, 0]); cyl(L, M.brass, 0.075, 0.06, 0.03, [0, -0.215, 0], [0, 0, 0], 12);
    L.add(G.handLantern, new THREE.CylinderGeometry(0.056, 0.05, 0.14, 12), [0, -0.13, 0]);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; rod(L, M.brass, [cos(a) * 0.058, -0.07, sin(a) * 0.058], [cos(a) * 0.052, -0.2, sin(a) * 0.052], 0.005, 5); }
    L.flush(g);
    const fl = new THREE.Mesh(crossed(), new THREE.MeshBasicMaterial({ map: tex.mid, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0, fog: false })); fl.material.name = 'flame-hand'; fl.position.y = -0.195; fl.scale.set(0.05, 0.09, 0.05); g.add(fl);
    g.userData.level = 0;
    g.light = (level = 0) => { level = clamp(level); G.handLantern.emissiveIntensity = 0.1 + 1.5 * level; fl.visible = level > 0.02; fl.material.opacity = level; fl.scale.set(0.05, 0.05 + 0.05 * level, 0.05); };
    g.light(0); root.add(g); props.lantern = g;
  }
  { // lap harp .55 tall, 12 strings, pale wood: origin = bottom centre of the sound box, strings in the xy plane facing +z
    const g = new THREE.Group(); g.name = 'prop-harp'; g.visible = false; const L = new Reg();
    const sb = new THREE.Shape(); sb.moveTo(-0.17, 0); sb.lineTo(0.14, 0); sb.lineTo(0.14, 0.06); sb.lineTo(-0.11, 0.32); sb.lineTo(-0.17, 0.32); sb.closePath(); const sg = ext(sb, 0.06, 0.012); sg.translate(0, 0, -0.03); L.add(M.harpWood, sg);
    rbx(L, M.harpWood, [0.034, 0.54, 0.05], 0.012, [0.14, 0.27, 0]);
    const neck = [[0.14, 0.54, 0], [0.04, 0.565, 0], [-0.07, 0.5, 0], [-0.135, 0.34, 0]]; lm(L, M.harpWood, neck.map((p) => [p[0], p[1], p[2], 0.02]), 8, 4);
    const nc = new THREE.CatmullRomCurve3(neck.map((p) => V(p[0], p[1], p[2])));
    for (let i = 0; i < 12; i++) { const f = i / 11; const np = nc.getPoint(0.12 + f * 0.78); const bp = V(lerp(-0.105, 0.115, f), lerp(0.32, 0.075, f), 0.02); rod(L, M.string, [np.x, np.y - 0.01, 0.0], [bp.x, bp.y, 0.0], 0.0028, 4); ball(L, M.brass, 0.008, [np.x, np.y, 0.022], 1, 6); }
    L.flush(g); root.add(g); props.harp = g;
  }

  // ================================================================ handles
  const setDoor = (k) => { doorG.position.x = lerp(0, 4.05, clamp(k, -0.05, 1.1)); };
  const doorG = new THREE.Group(); doorG.name = 'barn-door'; doorG.position.set(0, 0, -4.93); root.add(doorG);
  {
    const L = new Reg();
    L.add(M.barnBoard, boxG(4.1, 3.05, 0.08), [0, 1.525, 0]);
    for (const x of [-1.95, 1.95]) rbx(L, M.barnTrim, [0.16, 3.05, 0.03], 0.01, [x, 1.525, 0.05]);
    for (const y of [0.1, 2.95]) rbx(L, M.barnTrim, [4.1, 0.16, 0.03], 0.01, [0, y, 0.05]);
    rbx(L, M.barnTrim, [4.0, 0.14, 0.03], 0.01, [0, 1.5, 0.05]);
    rbx(L, M.barnTrim, [hypot(3.8, 2.7), 0.14, 0.03], 0.01, [0, 1.5, 0.05], [0, 0, atan2(2.7, 3.8)]);
    for (const x of [-1.4, 1.4]) { bx(L, M.iron, [0.07, 0.34, 0.03], [x, 3.0, 0.055]); cyl(L, M.iron, 0.055, 0.055, 0.05, [x, 3.17, 0.0], [PI / 2, 0, 0], 12); cyl(L, M.iron, 0.012, 0.012, 0.12, [x, 3.17, 0.0], [PI / 2, 0, 0], 6); }
    // handle (-1.85,1.0,-4.85) -> local z +.08
    cyl(L, M.iron, 0.016, 0.016, 0.3, [-1.85, 1.0, 0.1], [0, 0, 0], 8); for (const y of [0.87, 1.13]) cyl(L, M.iron, 0.014, 0.014, 0.06, [-1.85, y, 0.07], [PI / 2, 0, 0], 6); ball(L, M.brass, 0.022, [-1.85, 1.0, 0.1], 1, 8);
    L.flush(doorG);
    doorG.children.forEach((c) => { c.castShadow = true; });
  }
  setDoor(0);

  const chestK = (k) => { chestLid.rotation.x = -clamp(k) * 100 * PI / 180; };
  const boxK = (k) => { boxLid.rotation.x = -clamp(k) * 100 * PI / 180; };
  chestK(0); boxK(0);

  // marks
  const mk = (x, z, y = 0) => V(x, y, z);
  const marks = {
    auntieStart: mk(-6.6, 1.2), row: { teddy: mk(3.05, 1.15), pia: mk(3.75, 1.15), noor: mk(4.45, 1.15), bo: mk(5.10, 1.15), auntie: mk(5.90, 1.05) },
    hookAuntie: mk(2.80, -1.05), kneelWelcome: mk(5.60, 0.10),
    pull: { bo: mk(4.05, -0.70), noor: mk(4.00, -1.20), auntieKneel: mk(4.75, -0.95) }, watching: { teddy: mk(2.75, -0.45), pia: mk(3.10, 0.10) },
    fireRing: { teddy: mk(1.25, -1.25), pia: mk(-0.05, -1.80), bo: mk(-1.30, -1.20) },
    harpArc: { teddy: mk(-1.21, -1.33), pia: mk(-1.68, -0.54), bo: mk(-2.57, -0.31) },
    push: { teddy: mk(-1.81, -2.47), pia: mk(-2.25, -2.07), bo: mk(-0.95, -2.75) },
    chestArc: { a: mk(-0.86, -6.66), b: mk(-0.57, -7.22), c: mk(-1.42, -6.37) },
    gate: { noorOutside: mk(7.30, 0.45), boInside: mk(6.25, 0.45) }, noorWindow: mk(9.85, -1.55),
    biscuit: { mat: mk(0.9, -4.55), fire: mk(1.9, -0.3) }, mitten: { sill: V(9.58, 0.56, -1.30), behindCorner: mk(9.7, 2.9), meet: mk(5.6, 0.3) },
    bench: { centre: mk(-2.40, -1.50), harp: opts.benchProps ? V(-2.50, 0.22, -1.43) : V(-2.92, 0.22, -1.11), box: opts.benchProps ? V(-2.0, 0.22, -1.8) : V(-1.88, 0.22, -1.89) }, hearth: mk(0, 0), log: { start: V(-1.70, 0.22, -1.90), rest: V(-0.40, 0.30, -0.45) },
    pole: mk(PX, PZ), pulley: V(PX, 3.98, PZ), cleat: V(PX + 0.08, 0.95, PZ), starHookLow: V(PX - 0.08, 1.05, PZ), starTop: V(PX, 3.55, PZ), chest: mk(-1.6, -7.4), door: mk(0, -5),
  };
  const hooks = { teddy: V(-2.52, 0.95, -5.78), pia: V(-2.28, 0.80, -5.78), boughCentre: V(0, 1.55, -5.78), lanternJamb: V(-2.12, 1.30, -4.95), pulley: V(PX, 3.98, PZ), cleat: V(PX + 0.08, 0.95, PZ), starHookLow: V(PX - 0.08, 1.05, PZ) };

  const set = {
    group: root,
    door: doorG, setDoor,
    fire, log,
    chestLid, setChest: chestK, boxLid, setBox: boxK, chest: chestG, treasureBox: boxG2, bench,
    star, starRope: { update: starRopeUpdate, mesh: starRope.mesh }, pullRope,
    ribbons, ribbonRest: (i) => ribbonRestFn(i),
    bulbs, lanterns, sky, skyColors, snow, smoke, burst, notes, props, hooks, marks,
    update(t, camera) { sky.update(t, camera); snow.update(t, camera); coverApi(t); smoke.update(t); burst.update(t); notes.update(t); },
  };
  R.flush(root);
  // everything starts in its rest state at t = 0
  set.update(0, null);
  return set;
}
