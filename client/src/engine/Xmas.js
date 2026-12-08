// A needle-felt Christmas set built in the engine ("What's Beneath the Christmas Tree?"): the room with a snowy
// window and a fireplace, gift boxes whose lids open, one silver bell, one ride-on toy train, the kitten's basket and
// the tree's slow lights. Opt-in per shot (setting.equipment), so earlier projects render unchanged.
// Everything is a pure function of shot time u (preview = export). Items that move take
//   move: [{t, p: [x,y,z], s, ry}]   keyed position / size / turn,   show: [from, to]   seconds it is visible
// and gift boxes and the bell can be carried in a character's hands (carry: see Perform.js).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const XMAS_ITEMS = ['xroom', 'gift', 'bell', 'train', 'basket', 'treelights'];

const C = { red: '#B3202E', cranberry: '#8E1B2C', green: '#1F6B45', forest: '#17503A', teal: '#14505C', cream: '#FFF1DC', gold: '#E8B23A', brown: '#7A4A2A', dark: '#4A2C1A', blue: '#2E5D9E', pink: '#F29CA3', white: '#FFFFFF' };
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const rnd = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const texCache = new Map();
function canvasTex(key, w, h, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  texCache.set(key, t); return t;
}
/** Wool fibres: thousands of short light and dark strokes over a colour. */
function fibres(g, w, h, base, n, seed = 1) {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = rnd(i, seed) * w, y = rnd(i, seed + 1) * h, a = rnd(i, seed + 2) * Math.PI * 2, l = 3 + rnd(i, seed + 3) * 9;
    g.strokeStyle = rnd(i, seed + 4) > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)'; g.lineWidth = 0.7 + rnd(i, seed + 5);
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.8) * l * 0.5, y + Math.sin(a + 0.8) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
}
const feltTex = () => canvasTex('felt-white', 512, 512, (g, w, h) => fibres(g, w, h, '#EDEDED', 5200));
function felt(color, extra = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, map: feltTex(), roughness: 0.96, metalness: 0, sheen: 0.7, sheenRoughness: 0.75, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.45), ...extra });
  return m;
}
const mesh = (geo, m) => { const o = new THREE.Mesh(geo, typeof m === 'string' ? felt(m) : m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, m, r = 0.03) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const ball = (r, m) => mesh(new THREE.SphereGeometry(r, 18, 12), m);
const cyl = (rt, rb, h, m, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const noCast = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.userData.noCast = true; } }); return o; };
const noCollide = (o) => { o.traverse((m) => { m.userData.noCollide = true; }); return o; };
const glowTex = () => canvasTex('glow', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
function glow(color, size, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity, toneMapped: false, fog: false }));
  s.scale.setScalar(size); s.userData.noCast = s.userData.noCollide = true; return s;
}
const bauble = (r, color, lit = 0.25) => ball(r, felt(color, { emissive: color, emissiveIntensity: lit }));
/** A knitted garland between two points with a sag: pine puffs and a few baubles. */
function garland(a, b, sag, n = 36) {
  const g = new THREE.Group();
  for (let i = 0; i <= n; i++) {
    const k = i / n; const p = new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), k); p.y -= sag * 4 * k * (1 - k);
    for (let j = 0; j < 3; j++) g.add(at(ball(0.052 + 0.02 * rnd(i, j), rnd(i, j + 4) > 0.5 ? C.green : C.forest), p.x + (rnd(i, j + 1) - 0.5) * 0.07, p.y + (rnd(i, j + 2) - 0.5) * 0.07, p.z + (rnd(i, j + 3) - 0.5) * 0.05));
    if (i % 5 === 2) g.add(at(bauble(0.045, [C.red, C.gold, C.cream][(i / 5 | 0) % 3]), p.x, p.y - 0.035, p.z + 0.075));
  }
  return noCast(g);
}
function stocking(color) {
  const s = new THREE.Shape(); s.moveTo(-0.08, 0.2); s.lineTo(0.08, 0.2); s.lineTo(0.08, -0.08); s.quadraticCurveTo(0.08, -0.2, -0.05, -0.2); s.quadraticCurveTo(-0.2, -0.2, -0.19, -0.11); s.quadraticCurveTo(-0.18, -0.05, -0.08, -0.04); s.closePath();
  const g = new THREE.Group(); g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 }), color));
  g.add(at(box(0.21, 0.08, 0.08, C.cream), 0, 0.2, 0.02)); return noCast(g);
}

// ---------- the room ----------
const wallTex = () => canvasTex('xwall', 512, 512, (g, w, h) => {
  fibres(g, w, h, '#1B5A62', 3600, 7);
  g.strokeStyle = 'rgba(255,241,220,0.32)'; g.lineWidth = 4; g.setLineDash([9, 8]);
  for (const [x, y, r] of [[128, 128, 30], [384, 384, 30], [384, 120, 13], [130, 380, 13]]) { for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } }
});
const floorTex = () => canvasTex('xfloor', 512, 512, (g, w, h) => {
  const cols = ['#B9814E', '#AD7544', '#C08A57', '#A86F41'];
  for (let i = 0; i < 4; i++) { g.save(); g.beginPath(); g.rect(i * 128, 0, 128, h); g.clip(); g.translate(i * 128, 0); fibres(g, 128, h, cols[i], 700, 11 + i); g.restore(); g.fillStyle = 'rgba(60,30,10,0.55)'; g.fillRect(i * 128, 0, 3, h); g.fillRect(i * 128, (i * 197) % h, 128, 3); }
});
const rugTex = () => canvasTex('xrug', 1024, 1024, (g, w, h) => {
  fibres(g, w, h, '#EFE0C6', 9000, 21);
  const rings = [[505, C.cranberry], [455, '#EFE0C6'], [430, C.red], [380, '#F6E8CF'], [200, C.green], [170, '#F6E8CF']];
  for (const [r, c] of rings) { g.save(); g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.clip(); fibres(g, w, h, c, 7000, r); g.restore(); }
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 7; g.setLineDash([20, 18]); for (const r of [480, 405, 185]) { g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke(); }
});
const skyTex = () => canvasTex('xsky', 512, 512, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#0C1644'); s.addColorStop(0.65, '#2B4A8E'); s.addColorStop(1, '#7FA2DA'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,230,${0.35 + 0.6 * rnd(i, 3)})`; g.beginPath(); g.arc(rnd(i, 1) * w, rnd(i, 2) * h * 0.65, 0.8 + 1.8 * rnd(i, 4), 0, 7); g.fill(); }
  const m = g.createRadialGradient(370, 120, 10, 370, 120, 100); m.addColorStop(0, 'rgba(255,248,215,0.9)'); m.addColorStop(1, 'rgba(255,248,215,0)'); g.fillStyle = m; g.fillRect(260, 20, 220, 220);
  g.fillStyle = '#FFF6D6'; g.beginPath(); g.arc(370, 120, 42, 0, 7); g.fill();
  for (const [y, c, a, p] of [[385, '#A9C4EA', 34, 0.4], [440, '#D8E6FA', 26, 2.2]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / 90 + p) * a); g.lineTo(w, h); g.fill(); }
  for (let i = 0; i < 7; i++) { const x = 25 + i * 74 + rnd(i, 8) * 30, y = 425 + rnd(i, 9) * 40, s2 = 28 + rnd(i, 10) * 26; g.fillStyle = '#153A55'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, y - s2 * (1.4 - k * 0.35)); g.lineTo(x - s2 * (0.35 + k * 0.14), y - s2 * (0.7 - k * 0.35)); g.lineTo(x + s2 * (0.35 + k * 0.14), y - s2 * (0.7 - k * 0.35)); g.fill(); } }
});

function xroom(p) {
  const g = new THREE.Group(); const W = 8.4, D = 7.6, H = 6.4, EXT = 7;
  const tile = (t, rx, ry) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); return c; };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D + EXT), new THREE.MeshStandardMaterial({ map: tile(floorTex(), W / 1.4, (D + EXT) / 1.4), roughness: 0.8 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.001, EXT / 2); floor.receiveShadow = true; g.add(floor);
  const win = { x: -2.15, y: 0.85, w: 1.75, h: 1.6 };
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex(), roughness: 0.95 });
  const wall = (len, holes, pos, ry) => {
    const s = new THREE.Shape(); s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2, H); s.lineTo(-len / 2, H); s.closePath();
    for (const o of holes) { const q = new THREE.Path(); q.moveTo(o.x - o.w / 2, o.y); q.lineTo(o.x - o.w / 2, o.y + o.h); q.lineTo(o.x + o.w / 2, o.y + o.h); q.lineTo(o.x + o.w / 2, o.y); q.closePath(); s.holes.push(q); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), wallMat); m.position.set(...pos); m.rotation.y = ry; m.receiveShadow = true; g.add(noCast(m));
  };
  wall(W, [win], [0, 0, -D / 2], 0); wall(D + EXT, [], [-W / 2, 0, EXT / 2], Math.PI / 2); wall(D + EXT, [], [W / 2, 0, EXT / 2], -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D + EXT), new THREE.MeshStandardMaterial({ color: '#2A1C18', roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, EXT / 2); g.add(noCast(ceil));
  // cream felt skirting and a dado panel in cranberry
  const dado = at(box(W, 0.55, 0.04, C.cranberry, 0.015), 0, 0.28, -D / 2 + 0.02); g.add(noCast(dado)); g.add(noCast(at(box(W, 0.05, 0.07, C.cream), 0, 0.57, -D / 2 + 0.035)));
  // ---- the window: a night sky behind, snow falling between, felt frame, curtains ----
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(win.w + 0.7, win.h + 0.7), new THREE.MeshBasicMaterial({ map: skyTex(), toneMapped: false, fog: false })); sky.position.set(win.x, win.y + win.h / 2, -D / 2 - 0.34); g.add(sky);
  const flakes = []; const flakeM = new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, toneMapped: false });
  for (let i = 0; i < 70; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flakeM); f.scale.setScalar(0.025 + 0.035 * rnd(i, 31)); flakes.push(f); g.add(f); }
  const bar = (x, y, w, h, d = 0.08) => g.add(noCast(at(box(w, h, d, C.cream, 0.03), x, y, -D / 2 + 0.02)));
  bar(win.x - win.w / 2, win.y + win.h / 2, 0.13, win.h + 0.13); bar(win.x + win.w / 2, win.y + win.h / 2, 0.13, win.h + 0.13); bar(win.x, win.y + win.h, win.w + 0.13, 0.13); bar(win.x, win.y, win.w + 0.3, 0.12, 0.2);
  bar(win.x, win.y + win.h / 2, 0.05, win.h, 0.05); bar(win.x, win.y + win.h / 2, win.w, 0.05, 0.05);
  for (const s of [-1, 1]) {
    const cw = 0.44, ch = win.h + 0.55; const geo = new THREE.PlaneGeometry(cw, ch, 24, 8); const q = geo.attributes.position;
    for (let i = 0; i < q.count; i++) { const u = (q.getX(i) + cw / 2) / cw, v = (q.getY(i) + ch / 2) / ch; q.setZ(i, 0.045 * Math.sin(u * Math.PI * 6)); q.setX(i, q.getX(i) * (0.65 + 0.35 * Math.abs(v - 0.35) * 1.6)); }
    geo.computeVertexNormals(); g.add(noCast(at(mesh(geo, felt(C.red, { side: THREE.DoubleSide })), win.x + s * (win.w / 2 + 0.22), win.y + win.h + 0.14 - ch / 2, -D / 2 + 0.13)));
  }
  g.add(garland([win.x - win.w / 2 - 0.4, win.y + win.h + 0.22, -D / 2 + 0.18], [win.x + win.w / 2 + 0.4, win.y + win.h + 0.22, -D / 2 + 0.18], 0.17, 30));
  // ---- the fireplace: stitched brick, a slow warm fire, mantel, stockings, candles ----
  const fp = new THREE.Group(); fp.position.set(2.25, 0, -D / 2 + 0.25); g.add(fp);
  const brickM = felt('#A94B3C');
  fp.add(at(box(1.85, 1.12, 0.36, '#C4705C', 0.05), 0, 0.56, -0.06));
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const x = -0.82 + c * 0.235 + (r % 2) * 0.11, y = 0.075 + r * 0.137; if ((Math.abs(x) < 0.5 && y < 0.78) || x > 0.86) continue; fp.add(at(box(0.21, 0.115, 0.05, brickM, 0.025), x, y, 0.125)); }
  fp.add(at(box(0.86, 0.7, 0.04, '#1C0F0C', 0.1), 0, 0.37, 0.14));
  for (const [x, rz] of [[-0.12, 0.35], [0.14, -0.3]]) { const log = at(cyl(0.065, 0.065, 0.55, C.dark), x * 0.6, 0.11, 0.22); log.rotation.z = Math.PI / 2 + rz; fp.add(log); }
  const flames = [['#FF8A2A', 0.12, 0.34, -0.16], ['#FFB733', 0.15, 0.46, 0.02], ['#FF6A1E', 0.11, 0.3, 0.19], ['#FFE27A', 0.07, 0.25, 0.01]].map(([col, r, h, x], i) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92, toneMapped: false })); f.position.set(x, 0.14 + h / 2, 0.19 + i * 0.012); f.userData.h = h; fp.add(noCast(f)); return f; });
  const fireGlow = at(glow('#FF9A3C', 1.5, 0.5), 0, 0.38, 0.34); fp.add(fireGlow);
  const fireLight = new THREE.PointLight('#FF9A45', 3.2, 6, 1.4); fireLight.position.set(0, 0.55, 0.6); fp.add(fireLight);
  fp.add(at(box(2.15, 0.12, 0.52, C.cream, 0.04), 0, 1.17, 0)); fp.add(at(box(2.0, 0.07, 0.62, '#8A5A3C', 0.03), 0, 0.04, 0.12));
  fp.add(garland([-1.02, 1.2, 0.27], [1.02, 1.2, 0.27], 0.12, 30));
  [[-0.65, C.red], [0.02, C.green], [0.66, C.gold]].forEach(([x, c]) => fp.add(at(stocking(c), x, 0.86, 0.3)));
  const candles = [-0.78, -0.55, 0.62].map((x, i) => { const h = 0.2 + 0.07 * (i % 2); fp.add(at(cyl(0.04, 0.04, h, C.cream), x, 1.23 + h / 2, -0.05)); const fl = at(glow('#FFD27A', 0.2, 0.95), x, 1.27 + h, -0.05); fp.add(fl); return fl; });
  const wreath = new THREE.Group(); wreath.position.set(0, 2.05, -0.2); fp.add(wreath);
  for (let i = 0; i < 70; i++) { const a = (i / 70) * Math.PI * 2; wreath.add(at(ball(0.075 + 0.025 * rnd(i, 41), i % 2 ? C.green : C.forest), Math.cos(a) * (0.36 + 0.05 * rnd(i, 42)), Math.sin(a) * (0.36 + 0.05 * rnd(i, 43)), rnd(i, 44) * 0.06)); if (i % 9 === 3) wreath.add(at(bauble(0.045, C.red), Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.12)); }
  for (const s of [-1, 1]) { const bow = at(ball(0.1, C.red), s * 0.1, -0.38, 0.13); bow.scale.set(1.1, 0.6, 0.4); wreath.add(bow); }
  noCast(wreath);
  // ---- a string of little lights along the top, a rug, two felt parcels in the corners ----
  const bulbs = [];
  for (let i = 0; i < 34; i++) { const k = i / 33; const x = -3.9 + 7.8 * k, y = 2.98 - 0.16 * Math.abs(Math.sin(k * Math.PI * 4)); const col = ['#FFD27A', '#FF8A7A', '#9FE0C0', '#FFE9B0'][i % 4]; g.add(noCast(at(ball(0.028, felt(col, { emissive: col, emissiveIntensity: 0.9 })), x, y, -D / 2 + 0.07))); const s = at(glow(col, 0.17, 0.6), x, y, -D / 2 + 0.1); g.add(s); bulbs.push(s); }
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.75, 72), new THREE.MeshStandardMaterial({ map: rugTex(), roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.006, -1.0); rug.receiveShadow = true; g.add(rug);
  for (const [x, z, s, c, r] of [[-3.45, -3.2, 0.55, C.gold, C.red], [-2.85, -3.4, 0.36, C.red, C.cream], [3.75, -2.5, 0.5, C.green, C.gold]]) { const gi = giftBody(s, s, s, c, r); gi.group.position.set(x, 0, z); gi.group.rotation.y = x; g.add(noCast(gi.group)); }
  // p.deep (version 2): furniture near the sides gives layers of depth; the acting floor stays open
  if (p.deep) {
    const chair = new THREE.Group(); chair.position.set(-3.05, 0, -1.75); chair.rotation.y = 0.75; g.add(chair);
    chair.add(at(box(1.0, 0.32, 0.8, C.forest, 0.14), 0, 0.3, 0)); chair.add(at(box(0.82, 0.18, 0.62, C.green, 0.09), 0, 0.52, 0.06)); chair.add(at(box(1.0, 0.85, 0.28, C.forest, 0.14), 0, 0.8, -0.32));
    for (const s of [-1, 1]) chair.add(at(box(0.22, 0.42, 0.8, C.forest, 0.11), s * 0.52, 0.55, 0));
    chair.add(at(box(0.4, 0.4, 0.14, C.red, 0.07), -0.1, 0.8, -0.12));
    const table = new THREE.Group(); table.position.set(3.45, 0, -1.9); g.add(table);
    table.add(at(cyl(0.34, 0.34, 0.06, '#8A5A3C'), 0, 0.56, 0)); table.add(at(cyl(0.06, 0.09, 0.54, '#6E4630'), 0, 0.28, 0)); table.add(at(cyl(0.24, 0.26, 0.05, '#6E4630'), 0, 0.03, 0));
    table.add(at(cyl(0.03, 0.07, 0.3, C.cream), 0, 0.74, 0));
    table.add(at(mesh(new THREE.CylinderGeometry(0.13, 0.24, 0.26, 32, 1, true), felt('#FFE3B0', { emissive: '#FFC060', emissiveIntensity: 0.75, side: THREE.DoubleSide })), 0, 0.99, 0));
    table.add(at(glow('#FFC878', 1.1, 0.4), 0, 0.98, 0.1)); const lamp = new THREE.PointLight('#FFC070', 1.8, 4.5, 1.5); lamp.position.set(-0.15, 1.05, 0.3); table.add(lamp);
    // soft contact shadows under everything that stands on the floor
    const sh = new THREE.MeshBasicMaterial({ map: glowTex(), color: '#000000', transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false });
    for (const [x, z, w, d] of [[-3.05, -1.75, 1.9, 1.7], [3.45, -1.9, 1.1, 1.1], [2.25, -3.35, 3.0, 1.2], [-3.1, -3.25, 1.8, 1.1], [0.1, -2.8, 2.0, 1.7]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), sh); q.rotation.x = -Math.PI / 2; q.position.set(x, 0.012, z); g.add(noCast(q)); }
  }
  const extra = p.detail >= 2 ? richRoom(g, fp, { W, D, EXT, win, floor }) : null;
  if (extra) flames.forEach((f) => { f.visible = false; });
  noCollide(g);
  return {
    group: g,
    pose(u) {
      extra?.(u);
      flakes.forEach((f, i) => { const sp = 0.07 + 0.09 * rnd(i, 32); const y = 1 - ((rnd(i, 33) + (u * sp) / (win.h + 0.3)) % 1); f.position.set(win.x + (rnd(i, 34) - 0.5) * (win.w + 0.2) + 0.05 * Math.sin(u * 0.7 + i), win.y - 0.15 + y * (win.h + 0.3), -D / 2 - 0.08 - 0.2 * rnd(i, 35)); });
      flames.forEach((f, i) => { const k = 1 + 0.13 * Math.sin(u * (3.1 + i) + i * 2) + 0.07 * Math.sin(u * 5.3 + i); f.scale.set(1, k, 1); f.position.y = 0.14 + (f.userData.h * k) / 2; });
      const fl = 1 + 0.06 * Math.sin(u * 2.3) + 0.04 * Math.sin(u * 3.9 + 1); fireLight.intensity = (p.fire ?? 3.2) * fl; fireGlow.material.opacity = 0.45 * fl;
      candles.forEach((s, i) => { s.material.opacity = 0.85 + 0.1 * Math.sin(u * 2.7 + i * 2); });
      bulbs.forEach((s, i) => { s.material.opacity = 0.5 + 0.18 * Math.sin(u * 0.9 + i * 1.7); }); // slow: never a flash
    },
  };
}

// ---------- version 3 detail: planked floor, stone fireplace with living flames and embers, moonbeam, wall details ----------
const plankTex = () => canvasTex('xplank', 1024, 1024, (g, w, h) => {
  const cols = ['#B57C48', '#A66E3E', '#C08A55', '#9C6537', '#B98250'];
  for (let i = 0; i < 6; i++) {
    const x = (i * w) / 6, pw = w / 6; g.save(); g.beginPath(); g.rect(x, 0, pw, h); g.clip(); g.fillStyle = cols[i % 5]; g.fillRect(x, 0, pw, h);
    for (let j = 0; j < 46; j++) { const gx = x + rnd(j, i + 3) * pw; g.strokeStyle = rnd(j, i + 4) > 0.55 ? 'rgba(255,220,170,0.16)' : 'rgba(70,35,10,0.20)'; g.lineWidth = 1 + 3 * rnd(j, i + 5); g.beginPath(); for (let y = 0; y <= h; y += 32) { const xx = gx + 9 * Math.sin(y / 90 + j) + 4 * Math.sin(y / 31 + i); if (y) g.lineTo(xx, y); else g.moveTo(xx, y); } g.stroke(); }
    const ky = rnd(i, 71) * h; for (let r = 5; r < 26; r += 6) { g.strokeStyle = 'rgba(80,40,12,0.28)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x + pw * (0.3 + 0.4 * rnd(i, 72)), ky, r * 0.6, r * 1.6, 0, 0, 7); g.stroke(); }
    g.restore(); g.fillStyle = 'rgba(45,20,5,0.6)'; g.fillRect(x, 0, 3, h); g.fillRect(x, (i * 389) % h, pw, 4);
  }
});
const flameTex = () => canvasTex('xflame', 128, 256, (g, w, h) => {
  const shape = (k, colour) => { g.fillStyle = colour; g.beginPath(); g.moveTo(64, h - 6 - (h - 16) * k); g.bezierCurveTo(64 + 14 * k, h - 150 * k, 64 + 56 * k, h - 90 * k, 64 + 44 * k, h - 40 * k); g.bezierCurveTo(64 + 30 * k, h + 2, 64 - 30 * k, h + 2, 64 - 44 * k, h - 40 * k); g.bezierCurveTo(64 - 56 * k, h - 100 * k, 64 - 8 * k, h - 130 * k, 64, h - 6 - (h - 16) * k); g.fill(); };
  g.filter = 'blur(6px)'; shape(1, 'rgba(255,95,20,0.85)'); g.filter = 'blur(4px)'; shape(0.72, 'rgba(255,175,40,0.95)'); shape(0.42, 'rgba(255,240,170,1)');
});
function richRoom(g, fp, { W, D, EXT, win, floor }) {
  const t = plankTex().clone(); t.needsUpdate = true; t.repeat.set(W / 2.2, (D + EXT) / 2.2);
  floor.material = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const stone = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
  // rounded pillars with capitals, an arch of wedge stones round the opening, a stone hearth, a moulded mantel
  for (const s of [-1, 1]) { fp.add(at(box(0.2, 1.05, 0.2, stone('#E4CFB4'), 0.08), s * 0.93, 0.57, 0.14)); fp.add(at(box(0.27, 0.09, 0.27, stone('#F1E1C8'), 0.035), s * 0.93, 1.07, 0.14)); fp.add(at(box(0.27, 0.12, 0.27, stone('#C9B094'), 0.035), s * 0.93, 0.1, 0.14)); }
  for (let i = 0; i <= 10; i++) { const a = Math.PI - (i / 10) * Math.PI; const q = at(box(0.17, 0.12, 0.09, stone(i % 2 ? '#D9BFA0' : '#E9D6BC'), 0.035), Math.cos(a) * 0.5, 0.46 + Math.sin(a) * 0.36, 0.17); q.rotation.z = a - Math.PI / 2; fp.add(q); }
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) fp.add(at(box(0.13, 0.145, 0.09, stone(j % 2 ? '#D9BFA0' : '#E9D6BC'), 0.035), s * 0.5, 0.12 + j * 0.15, 0.17));
  fp.add(at(box(2.3, 0.08, 0.84, stone('#8C7A6E'), 0.035), 0, 0.045, 0.2)); fp.add(at(box(2.26, 0.055, 0.58, stone('#F6E8D0'), 0.025), 0, 1.115, 0.02));
  const clock = new THREE.Group(); clock.position.set(0.3, 1.36, -0.02); fp.add(clock);
  clock.add(box(0.24, 0.24, 0.11, stone('#7A4A2A'), 0.1)); clock.add(at(new THREE.Mesh(new THREE.CircleGeometry(0.085, 40), stone('#FFF4E0')), 0, 0, 0.058));
  for (const [len, rz] of [[0.055, -1.0], [0.072, 0.9]]) { const hand = at(box(0.009, len, 0.006, stone('#3A2418'), 0.002), -Math.sin(rz) * len / 2, Math.cos(rz) * len / 2, 0.063); hand.rotation.z = rz; clock.add(hand); }
  const frame = new THREE.Group(); frame.position.set(-0.62, 1.85, -D / 2 + 0.06); g.add(frame);
  frame.add(box(0.52, 0.42, 0.05, stone('#C99A4E'), 0.02));
  frame.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), new THREE.MeshStandardMaterial({ map: skyTex(), roughness: 0.9 })), 0, 0, 0.028));
  // living flames (soft sprites), a bed of glowing coals and rising embers
  const flames = []; for (let i = 0; i < 11; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.8 })); s.center.set(0.5, 0.06); s.userData = { noCast: true, x: -0.24 + (i % 6) * 0.095 + 0.03 * rnd(i, 81), h: 0.22 + 0.2 * rnd(i, 82) * (1 - Math.abs((i % 6) - 2.5) / 4) + 0.08 }; fp.add(s); flames.push(s); }
  for (let i = 0; i < 22; i++) fp.add(at(ball(0.022 + 0.018 * rnd(i, 83), new THREE.MeshStandardMaterial({ color: '#33140A', emissive: '#FF5A14', emissiveIntensity: 0.5 + 1.4 * rnd(i, 84) })), -0.3 + 0.6 * rnd(i, 85), 0.1, 0.18 + 0.12 * rnd(i, 86)));
  const embers = []; for (let i = 0; i < 18; i++) { const e = glow('#FFB040', 0.022, 0.9); fp.add(e); embers.push(e); }
  const hearthLight = new THREE.PointLight('#FF8A35', 1.6, 3.2, 1.6); hearthLight.position.set(0, 0.3, 0.75); fp.add(hearthLight);
  // cool moonlight falling from the window
  const beamTex = canvasTex('xbeam', 64, 256, (c, w, h) => { const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(190,215,255,0.55)'); v.addColorStop(1, 'rgba(190,215,255,0)'); c.fillStyle = v; c.fillRect(0, 0, w, h); const e = c.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.35, 'rgba(0,0,0,0)'); e.addColorStop(0.65, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = e; c.fillRect(0, 0, w, h); });
  const beamGeo = new THREE.BufferGeometry(); const top = win.y + win.h, z0 = -D / 2 + 0.2;
  beamGeo.setAttribute('position', new THREE.Float32BufferAttribute([win.x - win.w / 2, top, z0, win.x + win.w / 2, top, z0, win.x - win.w / 2 + 0.7, 0.05, z0 + 1.9, win.x + win.w / 2 + 1.0, 0.05, z0 + 1.9], 3));
  beamGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); beamGeo.setIndex([0, 2, 1, 1, 2, 3]);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); g.add(noCast(beam));
  return (u) => {
    flames.forEach((s, i) => { const k = Math.sin(u * (4.3 + (i % 4)) + i * 2.1), m = Math.sin(u * (7.1 + (i % 3) * 0.7) + i); s.scale.set(0.17 * (1 - 0.08 * k), s.userData.h * (1 + 0.16 * k + 0.09 * m), 1); s.position.set(s.userData.x + 0.012 * m, 0.1, 0.2 + i * 0.008); s.material.rotation = 0.07 * Math.sin(u * 2.9 + i); });
    embers.forEach((e, i) => { const k = (u * (0.28 + 0.2 * rnd(i, 87)) + rnd(i, 88)) % 1; e.position.set(-0.26 + 0.52 * rnd(i, 89) + 0.05 * Math.sin(u * 2 + i * 3), 0.15 + k * 0.55, 0.3); e.material.opacity = 0.9 * (1 - k) * Math.min(1, k * 6); });
    hearthLight.intensity = 1.6 + 0.2 * Math.sin(u * 5.1) + 0.14 * Math.sin(u * 8.7 + 1);
    beam.material.opacity = 0.15 + 0.02 * Math.sin(u * 0.5);
  };
}

// ---------- gift boxes ----------
function giftBody(w, h, d, color, ribbon) {
  const group = new THREE.Group(); const m = felt(color), r = felt(ribbon); const t = Math.min(0.025, w * 0.06);
  group.add(at(box(w, t, d, m, 0.008), 0, t / 2, 0));
  for (const s of [-1, 1]) { group.add(at(box(t, h, d, m, 0.01), s * (w / 2 - t / 2), h / 2, 0)); group.add(at(box(w, h, t, m, 0.01), 0, h / 2, s * (d / 2 - t / 2)));
    group.add(at(box(w * 0.16, h, 0.012, r, 0.004), 0, h / 2, s * (d / 2 + 0.002))); group.add(at(box(0.012, h, d * 0.16, r, 0.004), s * (w / 2 + 0.002), h / 2, 0)); }
  const hinge = new THREE.Group(); hinge.position.set(0, h, -d / 2 - 0.008); group.add(hinge);
  const L = h * 0.18;
  hinge.add(at(box(w + 0.035, L, d + 0.035, m, 0.015), 0, L / 2, d / 2 + 0.008));
  hinge.add(at(box(w * 0.16, 0.012, d + 0.04, r, 0.004), 0, L + 0.004, d / 2 + 0.008)); hinge.add(at(box(w + 0.04, 0.012, d * 0.16, r, 0.004), 0, L + 0.006, d / 2 + 0.008));
  for (const s of [-1, 1]) { const loop = at(mesh(new THREE.TorusGeometry(w * 0.13, w * 0.04, 10, 24), r), s * w * 0.12, L + w * 0.09, d / 2 + 0.008); loop.rotation.set(0, 0, s * -0.65); loop.scale.set(1, 0.65, 1); hinge.add(loop); }
  hinge.add(at(ball(w * 0.07, r), 0, L + w * 0.035, d / 2 + 0.008));
  return { group, hinge };
}
/** {size: [w,h,d], color, ribbon, open: {at, dur}, shake: [[from,to]], pos | move, carry} */
function gift(p) {
  const [w, h, d] = p.size || [0.34, 0.26, 0.3]; const root = new THREE.Group(); const inner = new THREE.Group(); root.add(inner);
  const b = giftBody(w, h, d, p.color || C.red, p.ribbon || C.gold); inner.add(b.group);
  const light = at(glow('#FFE7A8', w * 2.2, 0), 0, h * 1.05, 0); inner.add(light);
  noCollide(root); // held in the hands
  return {
    group: root, height: h, half: w / 2,
    pose(u) {
      const k = p.open ? ease((u - p.open.at) / (p.open.dur ?? 0.8)) : 0; b.hinge.rotation.x = -1.95 * k;
      light.material.opacity = p.open ? 0.75 * k * (1 - 0.5 * ease((u - p.open.at - 1.4) / 1.5)) : 0;
      let a = 0; for (const [s, e] of p.shake || []) a = Math.max(a, ease((u - s) / 0.25) * ease((e - u) / 0.25));
      inner.rotation.z = a * 0.17 * Math.sin(u * 15); inner.position.x = a * 0.018 * Math.sin(u * 15 + 1.2); inner.position.y = a * 0.012 * Math.abs(Math.sin(u * 15));
    },
  };
}

// ---------- the silver bell: a red felt loop on top; swings from the loop while rung ----------
/** {size, ring: [[from,to]], glint: [t…], pos | move, carry}. Origin at the bottom rim; the loop is at height 0.2×size. */
function bell(p) {
  const s = p.size ?? 1; const H = 0.2 * s; const root = new THREE.Group(); const swing = new THREE.Group(); swing.position.y = H; root.add(swing);
  const silver = new THREE.MeshStandardMaterial({ color: '#E9EEF5', metalness: 0.88, roughness: 0.2, emissive: '#5A6270', emissiveIntensity: 0.45 });
  const prof = [[0.001, 0.165], [0.022, 0.162], [0.038, 0.148], [0.048, 0.12], [0.052, 0.085], [0.06, 0.05], [0.075, 0.025], [0.092, 0.008], [0.09, 0], [0.078, 0.004], [0.06, 0.03], [0.042, 0.09], [0.03, 0.135], [0.001, 0.148]].map(([x, y]) => new THREE.Vector2(x * s, y * s - H));
  swing.add(mesh(new THREE.LatheGeometry(prof, 48), silver));
  const rim = at(mesh(new THREE.TorusGeometry(0.087 * s, 0.006 * s, 10, 48), silver), 0, 0.01 * s - H, 0); rim.rotation.x = Math.PI / 2; swing.add(rim);
  const clapper = at(mesh(new THREE.SphereGeometry(0.022 * s, 16, 12), silver), 0, -H, 0); swing.add(clapper);
  swing.add(at(mesh(new THREE.TorusGeometry(0.028 * s, 0.009 * s, 10, 28), felt(C.red)), 0, -0.012 * s, 0));
  for (const x of [-1, 1]) { const bow = at(ball(0.022 * s, felt(C.red)), x * 0.026 * s, -0.034 * s, 0.03 * s); bow.scale.set(1.3, 0.75, 0.7); swing.add(bow); }
  const shine = at(glow('#FFFFFF', 0.12 * s, 0), -0.035 * s, -0.09 * s, 0.065 * s); swing.add(shine);
  noCollide(root);
  return {
    group: root, height: H, half: 0.09 * s,
    pose(u) {
      let a = 0; for (const [f, t] of p.ring || []) a = Math.max(a, ease((u - f) / 0.2) * ease((t - u) / 0.35));
      swing.rotation.z = a * 0.42 * Math.sin(u * 9.3); clapper.position.x = -a * 0.03 * s * Math.sin(u * 9.3 + 0.9);
      let g = 0.15 + 0.1 * Math.sin(u * 1.3); for (const t of p.glint || []) { const q = (u - t) / 0.9; if (q > 0 && q < 1) g = Math.max(g, Math.sin(Math.PI * q)); }
      shine.material.opacity = g; shine.scale.setScalar((0.08 + 0.12 * g) * s);
    },
  };
}

// ---------- the ride-on toy train: one little wooden engine with an open cab the child sits in ----------
/** {path: [{t, p: [x,z], ry}], size}. Faces +z at ry = 0. Seat point 'a' in the cab. Wheels turn with distance. */
function train(p) {
  const g = new THREE.Group(); const wood = felt('#D79A55'), red = felt(C.red), green = felt(C.green), gold = felt(C.gold), dark = felt('#3B2A22');
  g.add(at(box(0.36, 0.07, 0.94, wood, 0.025), 0, 0.15, 0));
  const boiler = at(cyl(0.115, 0.115, 0.36, green, 36), 0, 0.29, 0.22); boiler.rotation.x = Math.PI / 2; g.add(boiler);
  for (const z of [0.07, 0.24, 0.39]) { const band = at(mesh(new THREE.TorusGeometry(0.117, 0.011, 10, 36), gold), 0, 0.29, z); g.add(band); }
  const face = at(cyl(0.09, 0.09, 0.03, red, 36), 0, 0.29, 0.415); face.rotation.x = Math.PI / 2; g.add(face);
  const lamp = at(ball(0.035, felt('#FFE9A8', { emissive: '#FFD76A', emissiveIntensity: 1 })), 0, 0.29, 0.44); g.add(lamp); g.add(at(glow('#FFD76A', 0.28, 0.6), 0, 0.29, 0.47));
  g.add(at(cyl(0.03, 0.04, 0.07, dark), 0, 0.415, 0.31)); g.add(at(cyl(0.056, 0.036, 0.04, red), 0, 0.465, 0.31)); g.add(at(ball(0.048, gold), 0, 0.41, 0.14));
  for (const s of [-1, 1]) { g.add(at(box(0.035, 0.2, 0.46, red, 0.015), s * 0.19, 0.28, -0.22)); g.add(at(box(0.042, 0.035, 0.46, gold, 0.015), s * 0.19, 0.385, -0.22)); }
  g.add(at(box(0.415, 0.3, 0.035, red, 0.015), 0, 0.33, -0.455)); g.add(at(box(0.415, 0.04, 0.045, gold, 0.015), 0, 0.485, -0.455));
  g.add(at(box(0.415, 0.15, 0.035, red, 0.015), 0, 0.255, 0.03));
  g.add(at(box(0.3, 0.1, 0.05, gold, 0.02), 0, 0.13, 0.49));
  // p.skirt: closed side boards under the cab, so a seated rider's feet never show between the wheels
  if (p.skirt) for (const s of [-1, 1]) g.add(at(box(0.03, 0.12, 0.66, red, 0.012), s * 0.175, 0.07, -0.14));
  const wheels = [];
  for (const z of [-0.3, 0.02, 0.32]) for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(s * 0.215, 0.105, z); const tyre = cyl(0.105, 0.105, 0.05, dark, 28); tyre.rotation.z = Math.PI / 2; w.add(tyre);
    const hub = cyl(0.062, 0.062, 0.058, gold, 20); hub.rotation.z = Math.PI / 2; w.add(hub); for (let k = 0; k < 2; k++) { const sp = box(0.062, 0.12, 0.018, red, 0.006); sp.rotation.x = (k * Math.PI) / 2; w.add(sp); } g.add(w); wheels.push(w);
  }
  const puffs = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), felt('#FFFFFF', { transparent: true, emissive: '#8890A0', emissiveIntensity: 0.4 })); m.userData.noCast = true; g.add(m); return m; });
  const seat = new THREE.Object3D(); seat.position.set(0, 0.35, -0.27); g.add(seat);
  noCollide(g); // the child sits INSIDE the cab walls
  const s = p.size ?? 1; const keys = p.path;
  if (!(keys?.length > 1) || p.puffs === false) for (const m of puffs) m.visible = false; // puffs hide the rider when seen head-on
  const where = (u) => { let i = 1; while (i < keys.length - 1 && u > keys[i].t) i++; const A = keys[i - 1], B = keys[i]; const k = ease((u - A.t) / Math.max(0.01, B.t - A.t)); const L = (x, y) => x + (y - x) * k;
    return { x: L(A.p[0], B.p[0]), z: L(A.p[1], B.p[1]), ry: L(A.ry ?? 0, B.ry ?? A.ry ?? 0), dist: keys.slice(1, i).reduce((t, q, j) => t + Math.hypot(q.p[0] - keys[j].p[0], q.p[1] - keys[j].p[1]), 0) + k * Math.hypot(B.p[0] - A.p[0], B.p[1] - A.p[1]) }; };
  return {
    group: g, seats: { a: seat }, height: 0.55 * s,
    pose(u) {
      let dist = 0, moving = 0;
      if (keys?.length > 1) { const q = where(u); g.position.x = q.x; g.position.z = q.z; g.rotation.y = q.ry; dist = q.dist; moving = clamp01(Math.abs(where(u + 0.1).dist - dist) * 25); }
      for (const w of wheels) w.rotation.x = dist / (0.105 * s);
      puffs.forEach((m, i) => { const k = (u * 0.55 + i / 5) % 1; m.position.set(0.03 * Math.sin(i * 3 + u), 0.5 + k * 0.3, 0.31 - k * 0.12 * moving); m.scale.setScalar(0.3 + k * 0.75); m.material.opacity = 0.75 * moving * Math.sin(Math.PI * k); m.visible = moving > 0.02 && keys?.length > 1 && p.puffs !== false; });
    },
  };
}

// ---------- the kitten's basket: woven sides and a soft cushion ----------
function basket(p) {
  const g = new THREE.Group(); const rx = p.rx ?? 0.34, rz = p.rz ?? 0.28, H = p.h ?? 0.15; const weave = [felt('#B97F45'), felt('#99622F')];
  for (let r = 0; r < 4; r++) { const ring = at(mesh(new THREE.TorusGeometry(1, (H / 4) * 0.62 / rx, 10, 56), weave[r % 2]), 0, (H / 4) * (r + 0.5), 0); ring.rotation.x = Math.PI / 2; ring.scale.set(rx * (0.9 + r * 0.04), rz * (0.9 + r * 0.04), rx); g.add(ring); }
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; g.add(at(cyl(0.011, 0.011, H, weave[1], 8), Math.cos(a) * rx * 1.02, H / 2, Math.sin(a) * rz * 1.02)); }
  const cushion = at(ball(1, felt(C.cranberry)), 0, p.cushion ?? 0.025, 0); cushion.scale.set(rx * 0.92, 0.045, rz * 0.92); g.add(cushion);
  const rim = at(mesh(new THREE.TorusGeometry(1, 0.075, 12, 56), felt(C.cream)), 0, H, 0); rim.rotation.x = Math.PI / 2; rim.scale.set(rx * 1.04, rz * 1.04, rx); g.add(rim);
  noCollide(g);
  return { group: g, height: H, pose() {} };
}

// ---------- the tree's lights: small warm bulbs spiralling round it, breathing slowly (never flashing) ----------
/** {pos, r: radius at the bottom, from, to: heights, n, star: height} */
function treelights(p) {
  const g = new THREE.Group(); const n = p.n ?? 34; const R = p.r ?? 0.66, y0 = p.from ?? 0.45, y1 = p.to ?? 1.62;
  const set = [];
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; const a = i * 2.39996; const rr = R * (1 - k * 0.86) + 0.035; const col = ['#FFD27A', '#FFF0C0', '#FF9C80', '#FFE08A'][i % 4];
    const s = at(glow(col, p.size ?? 0.13, 0.9), Math.sin(a) * rr, y0 + (y1 - y0) * k, Math.abs(Math.cos(a)) * rr); g.add(s); set.push(s); }
  const star = at(glow('#FFE9A0', 0.55, 0.7), 0, p.star ?? 1.82, 0.12); g.add(star);
  const l = new THREE.PointLight(p.white ? '#FFF3E6' : '#FFC978', p.light ?? 1.6, 4, 1.5); l.position.set(0, 1.0, R + 0.35); g.add(l);
  // p.baubles: glossy ornaments among the lights
  for (let i = 0; i < (p.baubles || 0); i++) { const k = (i + 0.3) / p.baubles; const a = i * 2.39996 + 1.3; const rr = (R * (1 - k * 0.86) + 0.035) * 0.97; const c = ['#E0243A', '#F2B62E', '#2F7FD0', '#E9EEF5'][i % 4];
    const b = at(mesh(new THREE.SphereGeometry(0.036, 24, 18), new THREE.MeshStandardMaterial({ color: c, metalness: 0.75, roughness: 0.18, emissive: c, emissiveIntensity: 0.18 })), Math.sin(a) * rr, y0 + (y1 - y0) * k - 0.05, Math.abs(Math.cos(a)) * rr); b.castShadow = false; g.add(b); g.add(at(glow('#FFFFFF', 0.025, 0.9), b.position.x - 0.012, b.position.y + 0.013, b.position.z + 0.036)); }
  noCollide(g);
  return { group: g, height: 0, invisible: true, pose(u) { set.forEach((s, i) => { s.material.opacity = 0.62 + 0.3 * Math.sin(u * 1.1 + i * 1.9); }); star.material.opacity = 0.6 + 0.15 * Math.sin(u * 0.8); } };
}

const BUILD = { xroom, gift, bell, train, basket, treelights };
/** Build one item from a shot's setting.equipment entry {type, pos, rot_y, scale, move, show, ...params}. */
export function buildXmas(e) {
  const f = BUILD[e.type]; if (!f) return null;
  const eq = { seats: {}, height: 0, ...f(e) }; eq.type = e.type; eq.spec = e;
  eq.group.position.set(...(e.pos || [0, 0, 0])); eq.group.rotation.y = Number(e.rot_y || 0); eq.group.scale.setScalar(Number(e.scale || 1));
  if (e.move || e.show) {
    const own = eq.pose;
    eq.pose = (u, D) => {
      own(u, D);
      eq.group.visible = !e.show || (u >= e.show[0] && u < (e.show[1] ?? 1e9));
      const k = e.move; if (!k) return;
      let i = 0; while (i < k.length - 1 && u >= k[i + 1].t) i++;
      const A = k[i], B = k[i + 1] || A; const w = B === A ? 0 : ease((u - A.t) / (B.t - A.t)); const L = (x, y) => x + (y - x) * w;
      eq.group.position.set(L(A.p[0], B.p[0]), L(A.p[1], B.p[1]), L(A.p[2], B.p[2]));
      eq.group.scale.setScalar(L(A.s ?? 1, B.s ?? 1) * Number(e.scale || 1)); eq.group.rotation.y = L(A.ry ?? 0, B.ry ?? 0);
    };
  }
  return eq;
}
