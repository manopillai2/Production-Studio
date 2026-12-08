// "What's Beneath the Christmas Tree?" Version 5 (episode 39): new set pieces, opt-in per shot through setting.equipment
// item types xroom5, fir5, treelights5, gift5, bell5, train5 and basket5. Xmas.js stays as it was (episodes 21-23 and 30
// render unchanged); these items only dress or re-build what it makes. Pure functions of shot time u (preview = export).
//   fir5       {H, R, baubles, bulbs, starAt, dim: [from, seconds]}  bough-built tree, glass baubles, warm bulbs, gold star, velvet skirt
//   treelights5 {r, light, starAt, dim}                              the warm light and halo that breathe with the tree (cue states)
//   xroom5     {fire}                                                panelled, papered room with a snowy garden outside
//   gift5      {size, color, ribbon, open: {at, dur}, shake: [[from,to]], carry}   printed paper, satin ribbon, curled bow
//   bell5, train5, basket5                                           the V4 pieces with polished metal, lacquer and velvet
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildXmas } from './Xmas.js';
import { boughFir, sprig, leafMats } from './Tree5Fir.js';

export const XMAS5_ITEMS = ['xroom5', 'fir5', 'treelights5', 'gift5', 'bell5', 'train5', 'basket5'];
const { PI, sin, cos, min, max } = Math;
const clamp01 = (x) => min(1, max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const texCache = new Map();
function canvasTex(key, w, h, draw, repeat = true) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  texCache.set(key, t); return t;
}
const mesh = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, m, r = 0.03) => mesh(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const ball = (r, m, s = 18) => mesh(new THREE.SphereGeometry(r, s, s * 0.7), m);
const cyl = (rt, rb, h, m, seg = 28) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const noCast = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.userData.noCast = true; } }); return o; };
const noCollide = (o) => { o.traverse((m) => { m.userData.noCollide = true; }); return o; };
const glowTex = () => canvasTex('x5glow', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
function glow(color, size, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity, toneMapped: false, fog: false }));
  s.scale.setScalar(size); s.userData.noCast = s.userData.noCollide = true; return s;
}
const velvet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.55), ...o });
const satin = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, sheen: 1, sheenRoughness: 0.25, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.6), clearcoat: 0.3, clearcoatRoughness: 0.3 });
const lacquer = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.12, ...o });
const brass = () => new THREE.MeshStandardMaterial({ color: '#D9A93E', metalness: 0.9, roughness: 0.28, emissive: '#3A2808', emissiveIntensity: 0.5 });

// ---------------------------------------------------------------------------------------------- the tree
const baubleColours = ['#B3202E', '#E8B23A', '#2F5FA8', '#EDEFF5', '#8E1B2C', '#1F6B45'];
function starGeometry(R, r, depth) {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5; const q = i % 2 ? r : R; i ? s.lineTo(cos(a) * q, sin(a) * q) : s.moveTo(cos(a) * q, sin(a) * q); } s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.5, bevelSize: R * 0.05, bevelSegments: 1 }); g.translate(0, 0, -depth / 2); return g; // flat facets: bevelSegments 1
}
function fir5(p) {
  const H = p.H ?? 2.25, R = p.R ?? 0.82; const g = new THREE.Group();
  const fir = boughFir({ H, R, y0: p.trunk ?? 0.34, tiers: 24, most: 22, least: 8, leaf: 0.17, seed: p.seed ?? 4, snow: 0, gap: p.gap === false ? null : { a0: 2.4, a1: 4.6, ymax: 0.75 } }); g.add(fir.group);
  const tips = fir.tips.filter((t) => t.y > 0.3 && t.y < H - 0.25);
  // glass baubles hang from the bough ends; warm bulbs sit a little inside them
  const glass = baubleColours.map((c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.55, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, emissive: c, emissiveIntensity: 0.16 }));
  const nB = p.baubles ?? 28; for (let i = 0; i < nB; i++) { const t = tips[Math.floor(rnd(i, 5) * tips.length)]; const r = 0.032 + 0.014 * rnd(i, 6); const b = ball(r, glass[i % glass.length], 20); b.position.copy(t.p).multiplyScalar(0.94); b.position.y = t.p.y - r * 1.3; g.add(b); const cap = cyl(r * 0.28, r * 0.28, r * 0.35, brass(), 8); cap.position.set(b.position.x, b.position.y + r * 1.0, b.position.z); g.add(cap); }
  const bulbs = []; const nL = p.bulbs ?? 60; for (let i = 0; i < nL; i++) { const t = tips[Math.floor(rnd(i, 15) * tips.length)]; const col = ['#FFD27A', '#FFE9B0', '#FFC66A', '#FFDD98'][i % 4]; const s = glow(col, 0.1, 0.9); s.position.copy(t.p).multiplyScalar(0.8 + 0.12 * rnd(i, 16)); s.position.y = t.p.y + 0.03; g.add(s); bulbs.push(s); }
  // faceted gold star
  const star = new THREE.Group(); star.position.set(0, H + 0.04, 0.0); g.add(star);
  const starM = new THREE.MeshStandardMaterial({ color: '#F6C84A', metalness: 0.85, roughness: 0.32, emissive: '#B8801C', emissiveIntensity: 0.5, flatShading: true });
  star.add(mesh(starGeometry(0.1, 0.045, 0.03), starM)); const halo = glow('#FFE9A0', 0.5, 0.5); star.add(halo);
  // cranberry velvet skirt, gathered in soft folds
  const prof = []; for (let i = 0; i <= 12; i++) { const k = i / 12; prof.push(new THREE.Vector2(0.2 + (R * 1.18 - 0.2) * k ** 0.8, 0.2 * (1 - k) ** 1.3 + 0.012)); }
  const sk = new THREE.LatheGeometry(prof, 72); const q = sk.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)); const r0 = Math.hypot(q.getX(i), q.getZ(i)); const k = 1 + 0.045 * sin(a * 11) * min(1, r0 / 0.8); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } sk.computeVertexNormals();
  g.add(mesh(sk, velvet('#8E1B2C', { side: THREE.DoubleSide })));
  const rim = at(mesh(new THREE.TorusGeometry(R * 1.18, 0.012, 8, 72), satin('#E8B23A')), 0, 0.014, 0); rim.rotation.x = PI / 2; g.add(rim);
  noCollide(g);
  const starAt = p.starAt, dim = p.dim;
  return {
    group: g, height: H, tips: fir.tips,
    pose(u) {
      const lift = starAt == null ? 1 : 0.55 + 0.45 * ease((u - starAt) / 0.8); // the star brightens over 0.8 s on its word
      const d = dim ? 1 - 0.65 * ease((u - dim[0]) / (dim[1] || 3)) : 1;
      starM.emissiveIntensity = 0.35 + 0.9 * lift * (0.5 + 0.5 * d); halo.material.opacity = (0.3 + 0.55 * lift) * (0.35 + 0.65 * d); halo.scale.setScalar(0.38 + 0.3 * lift);
      bulbs.forEach((b, i) => { b.material.opacity = (0.55 + 0.25 * sin(u * 0.9 + i * 1.9)) * d; });
    },
  };
}
function treelights5(p) {
  const g = new THREE.Group(); const R = p.r ?? 0.8;
  const l = new THREE.PointLight('#FFC978', p.light ?? 1.7, 4.2, 1.5); l.position.set(0, 1.0, R + 0.3); g.add(l);
  const l2 = new THREE.PointLight('#FFD79A', (p.light ?? 1.7) * 0.5, 2.5, 1.6); l2.position.set(0, 2.0, 0.2); g.add(l2);
  noCollide(g); const starAt = p.starAt, dim = p.dim;
  return { group: g, height: 0, invisible: true, pose(u) { const d = dim ? 1 - 0.65 * ease((u - dim[0]) / (dim[1] || 3)) : 1; const s = starAt == null ? 1 : 0.85 + 0.15 * ease((u - starAt) / 0.8); l.intensity = (p.light ?? 1.7) * d * (0.94 + 0.06 * sin(u * 1.1)); l2.intensity = (p.light ?? 1.7) * 0.5 * d * s; } };
}

// ---------------------------------------------------------------------------------------------- the room
const paperTex = () => canvasTex('x5paper', 512, 512, (g, w, h) => {
  g.fillStyle = '#16224A'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(255,255,255,${0.012 + 0.02 * rnd(i, 3)})`; g.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, 1 + 2 * rnd(i, 4), 1 + 2 * rnd(i, 5)); }
  g.strokeStyle = 'rgba(214,226,255,0.6)'; g.lineCap = 'round';
  const flake = (x, y, r) => { g.lineWidth = 1.6; for (let k = 0; k < 6; k++) { const a = (k * PI) / 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * r, y + sin(a) * r); g.stroke(); const bx = x + cos(a) * r * 0.62, by = y + sin(a) * r * 0.62; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + cos(a + s * 0.8) * r * 0.3, by + sin(a + s * 0.8) * r * 0.3); g.stroke(); } } };
  for (const [x, y, r] of [[128, 128, 26], [384, 384, 26], [384, 128, 15], [128, 384, 15], [256, 256, 10]]) flake(x, y, r);
});
const gardenSky = () => canvasTex('x5sky', 256, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#070F2C'); l.addColorStop(0.55, '#16306A'); l.addColorStop(1, '#3A5C98'); g.fillStyle = l; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,240,${0.4 + 0.5 * rnd(i, 9)})`; g.fillRect(rnd(i, 7) * w, rnd(i, 8) * h * 0.7, 1.5, 1.5); } }, false);
const rugTex = () => canvasTex('x5rug', 1024, 1024, (g, w, h) => {
  const c = w / 2; g.fillStyle = '#F1E4C8'; g.fillRect(0, 0, w, h);
  const ring = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill(); };
  ring(c, '#F1E4C8'); ring(c * 0.93, '#1F5A3E'); ring(c * 0.86, '#F1E4C8'); ring(c * 0.8, '#7C1626'); ring(c * 0.56, '#8E1B2C');
  g.strokeStyle = '#F1E4C8'; g.lineWidth = 6; for (let k = 0; k < 24; k++) { const a = (k * PI * 2) / 24; g.beginPath(); g.arc(c + cos(a) * c * 0.68, c + sin(a) * c * 0.68, 22, 0, 7); g.stroke(); }
  g.strokeStyle = 'rgba(241,228,200,0.7)'; g.lineWidth = 5; for (let k = 0; k < 8; k++) { const a = (k * PI) / 4; g.beginPath(); g.moveTo(c + cos(a) * 24, c + sin(a) * 24); g.lineTo(c + cos(a) * c * 0.5, c + sin(a) * c * 0.5); g.stroke(); }
  for (let i = 0; i < 9000; i++) { g.strokeStyle = `rgba(${rnd(i, 3) > 0.5 ? '255,255,255' : '0,0,0'},0.08)`; g.lineWidth = 1; const x = rnd(i, 1) * w, y = rnd(i, 2) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 * cos(i), y + 6 * sin(i)); g.stroke(); }
});
function xroom5(p) {
  const base = buildXmas({ type: 'xroom', detail: 2, deep: true, fire: p.fire ?? 2.0 }); const g = base.group; const W = 8.4, D = 7.6, EXT = 7; const win = { x: -2.15, y: 0.85, w: 1.75, h: 1.6 };
  const CEIL = 3.3;
  // take over the old surfaces: wallpaper, dado, curtains, sky, old chair, old rug, ceiling
  const paper = paperTex().clone(); paper.needsUpdate = true; paper.repeat.set(1 / 0.9, 1 / 0.9);
  const paperM = new THREE.MeshStandardMaterial({ map: paper, roughness: 0.92 });
  g.traverse((m) => {
    if (!m.isMesh) return; const gt = m.geometry?.type; const pr = m.geometry?.parameters || {};
    if (gt === 'ShapeGeometry') m.material = paperM;
    else if (pr.width === W && pr.depth !== undefined && pr.height < 0.6) m.visible = false; // old dado and its trim
    else if (p.hideDado && m.position.x === 0 && Math.abs(m.position.z + D / 2) < 0.05 && (Math.abs(m.position.y - 0.28) < 1e-6 || Math.abs(m.position.y - 0.57) < 1e-6)) m.visible = false; // opt-in hideDado (3 Dec, ep 39): RoundedBox reports width 1, so the old cranberry dado was never hidden and z-fought the green panels (red flicker)
    else if (pr.widthSegments === 24 && pr.heightSegments === 8) m.visible = false; // old curtains
    else if (gt === 'PlaneGeometry' && Math.abs((pr.width || 0) - (win.w + 0.7)) < 1e-6) m.visible = false; // old window sky
    else if (gt === 'CircleGeometry' && pr.radius === 1.75) m.visible = false; // old rug
    else if (gt === 'PlaneGeometry' && pr.width === W && pr.height === D + EXT && m.rotation.x > 0) m.visible = false; // old ceiling
  });
  const oldChair = g.children.find((c) => c.isGroup && Math.abs(c.position.x + 3.05) < 1e-6 && Math.abs(c.position.z + 1.75) < 1e-6); if (oldChair) oldChair.visible = false;
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D + EXT), new THREE.MeshStandardMaterial({ color: '#241C22', roughness: 1 })); ceil.rotation.x = PI / 2; ceil.position.set(0, CEIL, EXT / 2); g.add(noCast(ceil));
  const wood = (c = '#2C6B47') => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 });
  const cream = new THREE.MeshStandardMaterial({ color: '#F3E6CC', roughness: 0.6 });
  // green panelled wainscot on the back wall (around the window) and the side walls, rail on top, skirting board below
  const WH = 0.95; const panel = (len, x, z, ry, skipX = null) => {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry; g.add(noCast(grp));
    grp.add(at(box(len, WH, 0.04, wood(), 0.01), 0, WH / 2, 0.02)); grp.add(at(box(len, 0.07, 0.085, cream, 0.02), 0, WH + 0.035, 0.04)); grp.add(at(box(len, 0.13, 0.07, cream, 0.02), 0, 0.065, 0.035));
    const n = Math.floor(len / 0.62); const pw = len / n; for (let i = 0; i < n; i++) grp.add(at(box(pw - 0.1, WH - 0.3, 0.025, wood('#2F7350'), 0.01), -len / 2 + pw * (i + 0.5), WH / 2 + 0.02, 0.05));
  };
  panel(W, 0, -D / 2, 0); panel(D + EXT, -W / 2, EXT / 2, PI / 2); panel(D + EXT, W / 2, EXT / 2, -PI / 2);
  // crown moulding where the wall meets the ceiling
  g.add(noCast(at(box(W, 0.16, 0.14, cream, 0.03), 0, CEIL - 0.08, -D / 2 + 0.07))); for (const s of [-1, 1]) g.add(noCast(at(box(0.14, 0.16, D + EXT, cream, 0.03), s * (W / 2 - 0.07), CEIL - 0.08, EXT / 2)));
  // deep window reveal with a snowy sill
  const rev = 0.3; for (const s of [-1, 1]) g.add(noCast(at(box(0.06, win.h, rev, cream, 0.02), win.x + s * (win.w / 2 + 0.02), win.y + win.h / 2, -D / 2 - rev / 2 + 0.02)));
  g.add(noCast(at(box(win.w + 0.1, 0.06, rev, cream, 0.02), win.x, win.y + win.h + 0.02, -D / 2 - rev / 2 + 0.02)));
  const sill = at(box(win.w + 0.3, 0.07, rev + 0.28, cream, 0.025), win.x, win.y - 0.03, -D / 2 - rev / 2 + 0.1); g.add(noCast(sill));
  const snowM = new THREE.MeshStandardMaterial({ color: '#EAF1FF', roughness: 0.7, emissive: '#2A3A70', emissiveIntensity: 0.5 });
  g.add(noCast(at(mesh(new THREE.SphereGeometry(1, 20, 10), snowM), win.x, win.y + 0.025, -D / 2 - rev / 2 - 0.02))); g.children.at(-1).scale.set(win.w * 0.46, 0.035, 0.18);
  // the garden outside: sky, snowy ground, drifts, a fence, five snowy firs and the moon
  const out = new THREE.Group(); g.add(out); const GZ = -D / 2;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.5), new THREE.MeshBasicMaterial({ map: gardenSky(), toneMapped: false, fog: false })); sky.position.set(win.x, 1.9, GZ - 5.6); out.add(sky);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFF6D8', toneMapped: false, fog: false })); moon.position.set(win.x + 0.55, 2.35, GZ - 5.3); out.add(moon); const mh = glow('#CFE0FF', 1.1, 0.5); mh.position.copy(moon.position); mh.position.z += 0.05; out.add(mh);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshStandardMaterial({ color: '#DDE8FF', roughness: 0.9, emissive: '#2A3C78', emissiveIntensity: 0.6 })); ground.rotation.x = -PI / 2; ground.position.set(win.x, 0.55, GZ - 3.4); out.add(ground);
  for (const [dx, dz, s] of [[-0.7, 0.7, 0.8], [0.6, 1.1, 1.0], [0.1, 1.9, 1.3], [-1.0, 2.4, 1.2], [1.2, 2.7, 1.4]]) { const d = mesh(new THREE.SphereGeometry(1, 20, 10), snowM); d.scale.set(0.6 * s, 0.14 * s, 0.45 * s); d.position.set(win.x + dx, 0.57, GZ - 0.8 - dz); d.castShadow = false; out.add(d); }
  for (let i = 0; i < 9; i++) { const post = box(0.05, 0.32, 0.05, new THREE.MeshStandardMaterial({ color: '#D9D2C0', roughness: 0.8 }), 0.01); post.position.set(win.x - 1.4 + i * 0.35, 0.72, GZ - 1.9); post.castShadow = false; out.add(post); const cap = ball(0.04, snowM, 10); cap.position.set(post.position.x, 0.9, GZ - 1.9); cap.scale.y = 0.5; cap.castShadow = false; out.add(cap); }
  { const rail = box(3.0, 0.035, 0.035, new THREE.MeshStandardMaterial({ color: '#D9D2C0', roughness: 0.8 }), 0.01); rail.position.set(win.x, 0.8, GZ - 1.9); rail.castShadow = false; out.add(rail); }
  [[-0.95, 3.4, 1.3, 0.5], [0.0, 4.2, 1.7, 0.6], [0.9, 3.2, 1.1, 0.45], [-0.4, 2.7, 0.9, 0.38], [1.5, 4.0, 1.5, 0.55]].forEach(([dx, dz, H, R], i) => { const t = boughFir({ H, R, y0: H * 0.12, tiers: 11, most: 12, least: 5, leaf: 0.14, seed: 20 + i, snow: 1 }); t.group.position.set(win.x + dx, 0.55, GZ - dz); t.group.traverse((m) => { m.castShadow = false; m.userData.noCast = true; }); out.add(t.group); });
  // linen curtains in soft pleats on a brass rod
  for (const s of [-1, 1]) {
    const cw = 0.5, ch = win.h + 0.5; const geo = new THREE.PlaneGeometry(cw, ch, 44, 6); const q = geo.attributes.position;
    for (let i = 0; i < q.count; i++) { const uu = (q.getX(i) + cw / 2) / cw, v = (q.getY(i) + ch / 2) / ch; q.setZ(i, 0.05 * sin(uu * PI * 8) * (0.7 + 0.3 * v)); q.setX(i, q.getX(i) * (0.62 + 0.38 * v)); }
    geo.computeVertexNormals(); const cur = mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#DCCFB4', roughness: 0.95, sheen: 0.6, sheenColor: new THREE.Color('#FFF4DC'), side: THREE.DoubleSide })); cur.position.set(win.x + s * (win.w / 2 + 0.27), win.y + win.h + 0.12 - ch / 2, -D / 2 + 0.15); g.add(noCast(cur));
  }
  { const rod = cyl(0.016, 0.016, win.w + 1.15, brass(), 10); rod.rotation.z = PI / 2; rod.position.set(win.x, win.y + win.h + 0.2, -D / 2 + 0.17); g.add(noCast(rod)); for (const s of [-1, 1]) g.add(noCast(at(ball(0.035, brass(), 12), win.x + s * (win.w / 2 + 0.6), win.y + win.h + 0.2, -D / 2 + 0.17))); }
  // wool rug with a border
  const rt = rugTex(); const rug = new THREE.Mesh(new THREE.CircleGeometry(1.75, 80), new THREE.MeshStandardMaterial({ map: rt, roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(0, 0.008, -1.0); rug.receiveShadow = true; g.add(rug);
  // armchair: rolled arms, buttoned back, green velvet
  { const ch = new THREE.Group(); ch.position.set(-3.05, 0, -1.75); ch.rotation.y = 0.75; g.add(ch); const v = velvet('#1F6B45'); const v2 = velvet('#2A8057');
    ch.add(at(box(1.0, 0.3, 0.82, v, 0.12), 0, 0.3, 0)); ch.add(at(box(0.8, 0.16, 0.64, v2, 0.08), 0, 0.5, 0.07)); ch.add(at(box(1.0, 0.92, 0.26, v, 0.12), 0, 0.82, -0.34));
    for (const s of [-1, 1]) { const arm = at(cyl(0.11, 0.11, 0.8, v, 22), s * 0.5, 0.64, 0); arm.rotation.x = PI / 2; ch.add(arm); ch.add(at(box(0.2, 0.42, 0.78, v, 0.09), s * 0.52, 0.45, 0)); ch.add(at(ball(0.11, v, 14), s * 0.5, 0.64, 0.4)); }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = -0.33 + c * 0.22 + (r % 2) * 0.11, y = 0.66 + r * 0.17; ch.add(at(ball(0.017, brass(), 8), x, y, -0.2)); }
    for (const [x, z] of [[-0.42, 0.34], [0.42, 0.34], [-0.42, -0.36], [0.42, -0.36]]) ch.add(at(cyl(0.035, 0.026, 0.14, wood('#4A2C1A'), 10), x, 0.07, z));
    ch.add(at(box(0.36, 0.34, 0.12, satin('#8E1B2C'), 0.06), -0.12, 0.78, -0.18)); }
  // garland of needle sprigs along the mantel (the old felt one stays behind it)
  { const fp = g.children.find((c) => c.isGroup && Math.abs(c.position.x - 2.25) < 1e-6 && Math.abs(c.position.z - (-D / 2 + 0.25)) < 1e-6);
    if (fp) { const mats = leafMats(); const geo = sprig(0.16, 0.14); const list = []; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
      for (let i = 0; i <= 90; i++) { const k = i / 90; const x = -1.0 + 2.0 * k, y = 1.24 - 0.13 * sin(PI * k) ** 1.2 + 0.03 * sin(i * 3); P.set(x + 0.02 * rnd(i, 1), y + 0.06 * rnd(i, 2), 0.32 + 0.04 * rnd(i, 3)); Q.setFromEuler(new THREE.Euler(-0.4 + 0.3 * rnd(i, 4), (rnd(i, 5) - 0.5) * 2.4, PI / 2 + (rnd(i, 6) - 0.5))); S.setScalar(0.8 + 0.5 * rnd(i, 7)); M.compose(P, Q, S); list.push(M.clone()); }
      const inst = new THREE.InstancedMesh(geo, mats[2], list.length); list.forEach((m, j) => inst.setMatrixAt(j, m)); inst.castShadow = false; inst.computeBoundingSphere(); fp.add(inst);
      for (let i = 0; i < 9; i++) { const k = (i + 0.5) / 9; fp.add(at(ball(0.026, new THREE.MeshPhysicalMaterial({ color: ['#B3202E', '#E8B23A'][i % 2], metalness: 0.5, roughness: 0.15, clearcoat: 1 }), 12), -1.0 + 2.0 * k, 1.24 - 0.13 * sin(PI * k) ** 1.2 - 0.01, 0.38)); } } }
  if (p.white) g.traverse((o) => { if (o.isPointLight) { o.color.set('#FFF3E6'); o.intensity *= 0.6; } }); // opt-in (ep 39 v7): warm-white lamps; flames stay orange
  noCollide(g);
  const hearth = []; if (p.white) g.traverse((o) => { if (o.isPointLight) hearth.push([o, o.intensity]); });
  return { group: g, pose: (u) => { base.pose(u); for (const [l, i] of hearth) l.intensity = i; }, onCamera: base.onCamera };
}

// ---------------------------------------------------------------------------------------------- presents
const paperCache = new Map();
function paperMat(color, ribbon) {
  const key = color + ribbon; if (paperCache.has(key)) return paperCache.get(key);
  const tex = canvasTex('x5print' + key, 256, 256, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.22)'; g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 3;
    for (const [x, y] of [[64, 64], [192, 192]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, r = i % 2 ? 11 : 24; g.lineTo(x + cos(a) * r, y + sin(a) * r); } g.closePath(); g.fill(); }
    for (const [x, y] of [[192, 64], [64, 192]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + 0.03 * rnd(i, 3)})`; g.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, 2, 1); }
  });
  const t = tex.clone(); t.needsUpdate = true; t.repeat.set(1, 1);
  const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: t, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 }); paperCache.set(key, m); return m;
}
function giftBody5(w, h, d, color, ribbon) {
  const group = new THREE.Group(); const m = paperMat(color, ribbon), r = satin(ribbon); const t = min(0.025, w * 0.06);
  group.add(at(box(w, t, d, m, 0.006), 0, t / 2, 0));
  for (const s of [-1, 1]) { group.add(at(box(t, h, d, m, 0.008), s * (w / 2 - t / 2), h / 2, 0)); group.add(at(box(w, h, t, m, 0.008), 0, h / 2, s * (d / 2 - t / 2)));
    group.add(at(box(w * 0.15, h, 0.012, r, 0.004), 0, h / 2, s * (d / 2 + 0.002))); group.add(at(box(0.012, h, d * 0.15, r, 0.004), s * (w / 2 + 0.002), h / 2, 0)); }
  const hinge = new THREE.Group(); hinge.position.set(0, h, -d / 2 - 0.008); group.add(hinge);
  const L = h * 0.18;
  hinge.add(at(box(w + 0.035, L, d + 0.035, m, 0.012), 0, L / 2, d / 2 + 0.008));
  hinge.add(at(box(w * 0.15, 0.012, d + 0.04, r, 0.004), 0, L + 0.004, d / 2 + 0.008)); hinge.add(at(box(w + 0.04, 0.012, d * 0.15, r, 0.004), 0, L + 0.006, d / 2 + 0.008));
  // a curled bow: four loops and two curled tails
  const bw = w * 0.13; for (const [s, ry] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { const loop = at(mesh(new THREE.TorusGeometry(bw, bw * 0.3, 10, 24), r), s * bw * 0.95 * (ry ? 0.6 : 1), L + bw * (ry ? 1.15 : 0.7), d / 2 + 0.008); loop.rotation.set(ry ? 0.4 : 0, ry ? s * 0.5 : 0, s * -0.7); loop.scale.set(1, ry ? 0.75 : 0.62, 0.7); hinge.add(loop); }
  hinge.add(at(ball(bw * 0.62, r, 14), 0, L + bw * 0.45, d / 2 + 0.008));
  for (const s of [-1, 1]) { const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(s * bw * 1.2, -bw * 0.5, bw * 0.4), new THREE.Vector3(s * bw * 2.2, -bw * 0.1, bw * 0.9), new THREE.Vector3(s * bw * 2.6, bw * 0.6, bw * 1.1)]); const tail = mesh(new THREE.TubeGeometry(curve, 12, bw * 0.15, 6, false), r); tail.position.set(0, L + bw * 0.3, d / 2 + 0.008); hinge.add(tail); }
  return { group, hinge };
}
function gift5(p) {
  const [w, h, d] = p.size || [0.34, 0.26, 0.3]; const root = new THREE.Group(); const inner = new THREE.Group(); root.add(inner);
  const b = giftBody5(w, h, d, p.color || '#B3202E', p.ribbon || '#E8B23A'); inner.add(b.group);
  const light = at(glow('#FFE7A8', w * 2.2, 0), 0, h * 1.05, 0); inner.add(light); noCollide(root);
  return {
    group: root, height: h, half: w / 2,
    pose(u) {
      const k = p.open ? ease((u - p.open.at) / (p.open.dur ?? 0.8)) : 0; b.hinge.rotation.x = -1.95 * k;
      light.material.opacity = p.open ? 0.75 * k * (1 - 0.5 * ease((u - p.open.at - 1.4) / 1.5)) : 0;
      let a = 0; for (const [s, e, kk = 1] of p.shake || []) a = max(a, kk * ease((u - s) / 0.25) * ease((e - u) / 0.25));
      inner.rotation.z = a * 0.17 * sin(u * 15); inner.position.x = a * 0.018 * sin(u * 15 + 1.2); inner.position.y = a * 0.012 * Math.abs(sin(u * 15));
    },
  };
}

// ---------------------------------------------------------------------------------------------- bell, train, basket
function rework(eqType, p, fn) { const e = buildXmas({ ...p, type: eqType, pos: [0, 0, 0], rot_y: 0, scale: 1, move: undefined, show: undefined }); fn(e.group, e); return e; }
function bell5(p) {
  return rework('bell', p, (g) => g.traverse((m) => {
    if (!m.isMesh) return; const mat = m.material;
    if (mat.metalness > 0.8) { mat.color.set('#F7F9FC'); mat.metalness = 1; mat.roughness = 0.09; mat.emissive.set('#5C6678'); mat.emissiveIntensity = 0.4; mat.envMapIntensity = 1.8; }
    else if (mat.color && mat.color.getHexString() === 'b3202e') m.material = satin('#8E1B2C');
  }));
}
function train5(p) {
  return rework('train', p, (g) => g.traverse((m) => {
    if (!m.isMesh || !m.material.color) return; const hex = m.material.color.getHexString();
    if (hex === 'd79a55') m.material = lacquer('#D69A52'); else if (hex === 'b3202e') m.material = lacquer('#8E1B2C'); else if (hex === '1f6b45') m.material = lacquer('#1F6B45'); else if (hex === 'e8b23a') m.material = brass(); else if (hex === '3b2a22') m.material = lacquer('#2A1C16', { clearcoat: 0.5 });
  }));
}
function basket5(p) {
  return rework('basket', p, (g) => g.traverse((m) => { if (m.isMesh && m.geometry?.parameters?.radius === 1 && m.geometry.type === 'SphereGeometry') m.material = velvet('#8E1B2C'); }));
}

const BUILD = { xroom5, fir5, treelights5, gift5, bell5, train5, basket5 };
/** Same contract as buildXmas: returns the built item or null when the type is not one of ours. */
export function buildXmas5(e) {
  const f = BUILD[e.type]; if (!f) return null;
  const eq = { seats: {}, height: 0, ...f(e) }; eq.type = ['bell5', 'train5'].includes(e.type) ? e.type.slice(0, -1) : e.type === 'gift5' ? 'gift' : e.type; eq.spec = e; // bell/train/gift share the carry and ride code
  eq.group.position.set(...(e.pos || [0, 0, 0])); eq.group.rotation.y = Number(e.rot_y || 0); eq.group.scale.setScalar(Number(e.scale || 1));
  if (e.move || e.show) {
    const own = eq.pose;
    eq.pose = (u, D) => {
      own(u, D); eq.group.visible = !e.show || (u >= e.show[0] && u < (e.show[1] ?? 1e9));
      const k = e.move; if (!k) return;
      let i = 0; while (i < k.length - 1 && u >= k[i + 1].t) i++;
      const A = k[i], B = k[i + 1] || A; const w = B === A ? 0 : ease((u - A.t) / (B.t - A.t)); const L = (x, y) => x + (y - x) * w;
      eq.group.position.set(L(A.p[0], B.p[0]), L(A.p[1], B.p[1]), L(A.p[2], B.p[2]));
      eq.group.scale.setScalar(L(A.s ?? 1, B.s ?? 1) * Number(e.scale || 1)); eq.group.rotation.y = L(A.ry ?? 0, B.ry ?? 0);
    };
  }
  return eq;
}
