// Episode 51 "The Twelve Days of Christmas": toy-world scenery pieces (pear tree, cottage, fir trees, lanterns, signs, snow).
// Same toy style as TwelveKit.js: round, soft, bright, lots of colour on white snow. Opt-in (Twelve stage only).
import * as THREE from 'three';
import { mat, G, ball, cyl, cone, cap, mesh, glow } from './TwelveKit.js';

const { PI, sin, cos } = Math;
export const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

/** big wooden sign with a numeral painted on it (canvas text, curvy font) */
export function numeralSign(n, o = {}) {
  const g = G(null); const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  const col = o.color || '#e0353a';
  x.fillStyle = '#fff6df'; x.beginPath(); x.roundRect(8, 8, 240, 240, 60); x.fill();
  x.lineWidth = 14; x.strokeStyle = col; x.stroke();
  x.fillStyle = col; x.font = `bold ${n >= 10 ? 150 : 190}px "Segoe Print", "Comic Sans MS", cursive`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.strokeText(String(n), 128, 140); x.fillText(String(n), 128, 140);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const s = o.size || 0.7;
  cyl(g, '#9a6a3a', 0.04, 0.05, s * 1.1, [0, s * 0.55, 0]);
  const face = new THREE.Mesh(new THREE.BoxGeometry(s, s, 0.06), [mat('#d9a35a'), mat('#d9a35a'), mat('#d9a35a'), mat('#d9a35a'), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })]);
  face.position.set(0, s * 1.15, 0.0); face.castShadow = true; g.add(face);
  ball(g, '#ffffff', 0.09, [0, s * 0.06, 0], [1.6, 0.5, 1.6]); // snow at the foot
  g.userData.tex = tex; g.userData.face = face; return g;
}

/** a fir tree: stacked round tiers with snow caps and baubles, optionally lit */
export function fir(h = 2.4, o = {}) {
  const g = G(null); const r = rnd(o.seed || 3); const tiers = o.tiers || 4; const green = o.green || '#2f9a58';
  cyl(g, '#7a4a2a', h * 0.05, h * 0.07, h * 0.18, [0, h * 0.09, 0]);
  for (let i = 0; i < tiers; i++) {
    const u = i / tiers; const rad = h * 0.34 * (1 - u * 0.78); const y = h * (0.16 + u * 0.7);
    cone(g, i % 2 ? '#2a8f50' : green, rad, h * 0.4, [0, y + h * 0.1, 0], [0, 0, 0], 22);
    ball(g, '#ffffff', rad * 0.78, [0, y + h * 0.2, 0], [1, 0.22, 1], { roughness: 1 });
    if (o.lights) for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + i; const m = ball(g, ['#ffd34d', '#ff5a5f', '#5ad0ff', '#9f6bff'][(k + i) % 4], h * 0.018, [cos(a) * rad * 0.8, y + h * 0.04, sin(a) * rad * 0.8], [1, 1, 1], { emissive: ['#ffd34d', '#ff5a5f', '#5ad0ff', '#9f6bff'][(k + i) % 4], emissiveIntensity: 1.2 }); m.castShadow = false; }
  }
  if (o.star !== false) ball(g, '#ffd34d', h * 0.045, [0, h * 1.0, 0], [1, 1, 1], { emissive: '#ffb400', emissiveIntensity: 1.1 });
  return g;
}

/** the pear tree: sturdy trunk, round dark-green crown, golden pears, little lanterns; the partridge sits in it */
export function pearTree(o = {}) {
  const g = G(null); const H = o.h || 5.2; const r = rnd(7); const parts = { pears: [], lanterns: [], perches: [] };
  cyl(g, '#8a5a34', 0.28, 0.46, H * 0.46, [0, H * 0.23, 0], [0, 0, 0], 16);
  for (const [a, y, len] of [[0.5, 0.42, 1.3], [2.4, 0.5, 1.5], [4.2, 0.36, 1.3], [5.5, 0.55, 1.1]]) cap(g, '#8a5a34', 0.1, len, [cos(a) * len * 0.45, H * y + len * 0.2, sin(a) * len * 0.45], [sin(a) * 0.9, 0, -cos(a) * 0.9]);
  const crown = G(g, [0, H * 0.7, 0]);
  const blobs = [[0, 0.1, 0, 1.55], [1.3, -0.1, 0.3, 1.1], [-1.2, -0.05, -0.3, 1.15], [0.3, 0.7, -0.8, 1.0], [-0.4, 0.55, 1.0, 1.0], [0.9, 0.55, 0.7, 0.8], [-1.0, 0.5, -0.9, 0.8], [0.2, 1.2, 0, 0.85]];
  blobs.forEach(([x, y, z, rad], i) => ball(crown, i % 2 ? '#3aa55c' : '#2f9a52', rad, [x, y, z], [1, 0.82, 1], { roughness: 0.9 }));
  ball(crown, '#ffffff', 1.0, [0.1, 1.45, 0], [1.1, 0.25, 1.1], { roughness: 1 }); // snow on top
  // pears: golden, round, with a leaf
  for (let i = 0; i < 16; i++) {
    const a = r() * PI * 2; const rr = 1.2 + r() * 1.0; const y = -0.35 + r() * 1.6; const p = G(crown, [cos(a) * rr * 0.95, y, sin(a) * rr * 0.95]);
    ball(p, '#f3d24a', 0.17, [0, 0, 0], [1, 1.15, 1]); ball(p, '#f3d24a', 0.11, [0, 0.16, 0], [1, 1, 1]); ball(p, '#8bd05a', 0.05, [0.04, 0.27, 0], [1.6, 0.4, 0.8]); parts.pears.push(p);
  }
  // lanterns hanging from the boughs
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * PI * 2 + 0.3; const rr = 1.6 + (i % 3) * 0.25; const L = G(crown, [cos(a) * rr, -0.55 + (i % 3) * 0.4, sin(a) * rr]);
    const c = ['#ff5a5f', '#ffd34d', '#5ad0ff', '#7be26b', '#ff9fd0'][i % 5];
    cyl(L, '#d0a040', 0.006, 0.006, 0.25, [0, 0.14, 0]); ball(L, c, 0.09, [0, 0, 0], [1, 1.2, 1], { emissive: c, emissiveIntensity: 1.1 }).castShadow = false; parts.lanterns.push(L);
  }
  // a branch at the front for the partridge (a mark in tree-local coordinates)
  cap(g, '#8a5a34', 0.07, 1.2, [0.2, H * 0.62, 0.9], [0, 0, PI / 2 - 0.12]);
  parts.perch = new THREE.Vector3(0.05, H * 0.62 + 0.1, 0.92);
  parts.crown = crown; parts.H = H; return { group: g, parts };
}

/** a round red cottage with a snowy roof, round windows, a wreath on the door and a smoking chimney (smoke = soft balls) */
export function cottage(o = {}) {
  const g = G(null); const W = 4.6, D = 3.6, Hh = 2.4;
  const wallC = o.wall || '#d9473f';
  mesh(g, new THREE.BoxGeometry(W, Hh, D), mat(wallC), [0, Hh / 2, 0]);
  // timber trim
  for (const x of [-W / 2, W / 2]) mesh(g, new THREE.BoxGeometry(0.12, Hh, 0.12), mat('#fff3df'), [x, Hh / 2, D / 2 + 0.02]);
  mesh(g, new THREE.BoxGeometry(W, 0.12, 0.12), mat('#fff3df'), [0, Hh, D / 2 + 0.02]);
  // roof: two slabs
  for (const s of [-1, 1]) {
    const slab = mesh(g, new THREE.BoxGeometry(W + 0.7, 0.14, D * 0.62), mat('#4b6d9b'), [0, Hh + 0.78, s * D * 0.25], [1, 1, 1], [-s * 0.62, 0, 0]);
    mesh(g, new THREE.BoxGeometry(W + 0.8, 0.16, D * 0.6), mat('#ffffff', { roughness: 1 }), [0, Hh + 0.88, s * D * 0.25], [1, 1, 1], [-s * 0.62, 0, 0]);
  }
  // gable fill (triangular front)
  const tri = new THREE.Shape(); tri.moveTo(-D / 2, 0); tri.lineTo(D / 2, 0); tri.lineTo(0, 1.42); const tg = new THREE.ShapeGeometry(tri);
  for (const sx of [-1, 1]) { const m = mesh(g, tg, mat(wallC), [sx * (W / 2 + 0.01), Hh, 0], [1, 1, 1], [0, sx * PI / 2, 0]); m.material.side = THREE.DoubleSide; }
  // door and windows on the +z face
  mesh(g, new THREE.BoxGeometry(0.9, 1.5, 0.1), mat('#5aa7d8'), [0, 0.75, D / 2 + 0.03]); ball(g, '#ffd34d', 0.06, [0.28, 0.75, D / 2 + 0.12]);
  const wreath = mesh(g, new THREE.TorusGeometry(0.26, 0.07, 8, 24), mat('#2f9a52'), [0, 1.2, D / 2 + 0.12]); for (let i = 0; i < 5; i++) ball(g, '#ff3b4a', 0.045, [cos(i * 1.26) * 0.26, 1.2 + sin(i * 1.26) * 0.26, D / 2 + 0.2]);
  for (const x of [-1.6, 1.6]) { const w = G(g, [x, 1.35, D / 2 + 0.03]); cyl(w, '#fff3df', 0.5, 0.5, 0.1, [0, 0, 0], [PI / 2, 0, 0], 24); cyl(w, '#ffe9a8', 0.4, 0.4, 0.12, [0, 0, 0.005], [PI / 2, 0, 0], 24, { emissive: '#ffcf70', emissiveIntensity: 0.9 }); mesh(w, new THREE.BoxGeometry(0.05, 0.8, 0.14), mat('#fff3df')); mesh(w, new THREE.BoxGeometry(0.8, 0.05, 0.14), mat('#fff3df')); ball(w, '#ffffff', 0.5, [0, -0.5, 0.05], [1.1, 0.14, 0.4], { roughness: 1 }); }
  // chimney
  mesh(g, new THREE.BoxGeometry(0.6, 1.1, 0.6), mat('#a2493f'), [-1.4, Hh + 1.3, -0.5]); ball(g, '#ffffff', 0.36, [-1.4, Hh + 1.9, -0.5], [1, 0.35, 1], { roughness: 1 });
  // bulbs along the eave
  const bulbs = [];
  for (let i = 0; i < 12; i++) { const c = ['#ff5a5f', '#ffd34d', '#5ad0ff', '#7be26b'][i % 4]; bulbs.push(ball(g, c, 0.07, [-W / 2 + 0.2 + i * (W - 0.4) / 11, Hh + 0.02, D / 2 + 0.12], [1, 1, 1], { emissive: c, emissiveIntensity: 1.3 })); }
  return { group: g, parts: { bulbs, W, D, Hh } };
}

/** soft candy-striped lamp post with a glowing ball */
export function lampPost(h = 1.6, c = '#ffd34d') {
  const g = G(null);
  for (let i = 0; i < 6; i++) cyl(g, i % 2 ? '#ffffff' : '#e0353a', 0.05, 0.05, h / 6, [0, h / 12 + i * h / 6, 0]);
  const b = ball(g, c, 0.15, [0, h + 0.12, 0], [1, 1.1, 1], { emissive: c, emissiveIntensity: 1.3 }); b.castShadow = false; g.userData.bulb = b;
  return g;
}

/** a snowman with a carrot nose (a friendly watcher; it doesn't move) */
export function snowman(s = 1) {
  const g = G(null); ball(g, '#ffffff', 0.4 * s, [0, 0.4 * s, 0], [1, 0.9, 1], { roughness: 1 }); ball(g, '#ffffff', 0.3 * s, [0, 0.95 * s, 0], [1, 0.95, 1], { roughness: 1 }); const h = G(g, [0, 1.45 * s, 0]);
  ball(h, '#ffffff', 0.23 * s, [0, 0, 0], [1, 1, 1], { roughness: 1 }); for (const x of [-1, 1]) ball(h, '#222', 0.025 * s, [x * 0.08 * s, 0.05 * s, 0.2 * s]); cone(h, '#ff8a2a', 0.04 * s, 0.22 * s, [0, -0.01 * s, 0.26 * s], [PI / 2, 0, 0], 10);
  cyl(h, '#2b2a3a', 0.13 * s, 0.13 * s, 0.17 * s, [0, 0.27 * s, 0]); cyl(h, '#2b2a3a', 0.22 * s, 0.22 * s, 0.02 * s, [0, 0.19 * s, 0]); cyl(g, '#e0353a', 0.19 * s, 0.19 * s, 0.07 * s, [0, 1.2 * s, 0]);
  return g;
}
export { glow };
