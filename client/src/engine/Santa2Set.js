// "Where Is Santa?" Version 2: one blue-hour Christmas village with story zones (home, print lane, toy shop,
// stable yard, great tree), the great tree that lights one band per clue, Santa's sleigh and mitten.
// Used only by shots with setting.santa2. +x east, +z toward the viewer; the camera stays south and looks north.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { halo, shade, rnd } from './GlowSet.js';

const { PI, sin, cos, min, max, abs, hypot, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const clamp01 = (x) => min(1, max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
const velvet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, sheen: 0.45, sheenRoughness: 0.55, sheenColor: col(color).lerp(col('#ffffff'), 0.3), ...o });
const lacquer = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.2 });
const lit = (color, k = 1) => new THREE.MeshBasicMaterial({ color: col(color).multiplyScalar(k), toneMapped: false });
const gold = () => new THREE.MeshStandardMaterial({ color: '#F2C250', metalness: 0.75, roughness: 0.26, emissive: '#4d3506' });
const mesh = (g, m) => { const o = new THREE.Mesh(g, typeof m === 'string' ? std(m) : m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, m, r = 0.03) => mesh(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const ball = (r, m, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 24, 16), m); o.scale.set(sx, sy, sz); return o; };
const cyl = (rt, rb, h, m, seg = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const torus = (R, r, m, arc = PI * 2) => mesh(new THREE.TorusGeometry(R, r, 12, 40, arc), m);
const tube = (pts, r, m, seg = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 10, false), m);
const quiet = (o) => { o.traverse((m) => { m.castShadow = false; }); return o; };
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
const SNOW = () => std('#EAF1FF', { roughness: 0.72, emissive: col('#1c2a55') });

// ---------- layout (the director's map: the journey runs west → east, the camera stays south) ----------
export const LAYOUT = {
  home: { x: -9.6, z: -1.0 }, shop: { x: -3.4, z: -0.8 }, wall: { x: -1.3, z0: -0.7, z1: -4.2 },
  stable: { x: 2.45, z: -3.75 }, rack: { x: 3.86, z: -2.95 }, tree: { x: 9.7, z: -3.6, s: 1.95 },
};

// ---------- boot prints: each one a small real hollow in the snow, shown once its boot has lifted ----------
function printGeometry() {
  const n = 34; const g = new THREE.PlaneGeometry(0.34, 0.46, n, n); g.rotateX(-PI / 2); const p = g.attributes.position; const colr = new Float32Array(p.count * 3);
  const base = col('#DCE6FB'), floor = col('#4F68B8'), bright = col('#FFFFFF');
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = -p.getZ(i); // v along the step (toe +), u across
    const sole = hypot(u / 0.074, (v - 0.045) / 0.108), heel = hypot(u / 0.058, (v + 0.105) / 0.058); const q = min(sole, heel);
    const inside = 1 - ease((q - 0.82) / 0.3); const ring = max(0, 1 - abs(q - 1.35) / 0.35) * (1 - inside);
    const fade = clamp01((1 - hypot(u / 0.17, v / 0.23)) / 0.4);
    p.setY(i, -0.006 + (0.024 + (-0.026 * inside + 0.009 * ring)) * ease(fade));
    const c = base.clone().lerp(floor, inside * 0.92).lerp(bright, ring * 0.85); colr.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.computeVertexNormals(); return g;
}
let PRINT_GEO;
/** steps: [{ x, z, ry, t }] → group; update(t) shows each print from its time. */
export function prints(steps, mat) {
  PRINT_GEO ||= printGeometry(); const g = new THREE.Group();
  const list = steps.map((s) => { const m = new THREE.Mesh(PRINT_GEO, mat); m.position.set(s.x, 0, s.z); m.rotation.y = s.ry; m.receiveShadow = true; m.visible = false; g.add(m); return [m, s.t]; });
  g.userData.update = (t) => { for (const [m, at0] of list) m.visible = t >= at0; };
  return g;
}
export const snowMat = () => new THREE.MeshStandardMaterial({ map: snowTex(), vertexColors: true, roughness: 0.86, emissive: col('#1d2a58'), emissiveIntensity: 0.55 });
let SNOWTEX;
function snowTex() { if (SNOWTEX) return SNOWTEX; SNOWTEX = canvasTex(1024, 1024, (c, w) => { c.fillStyle = '#EEF2FA'; c.fillRect(0, 0, w, w); for (let i = 0; i < 2400; i++) { const x = rnd(i, 1) * w, y = rnd(i, 2) * w, r = 5 + 30 * rnd(i, 3) ** 3; const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rnd(i, 4) > 0.5 ? 'rgba(255,255,255,0.7)' : 'rgba(188,202,232,0.4)'); gr.addColorStop(1, 'rgba(238,242,250,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 1800; i++) { c.fillStyle = '#ffffff'; c.fillRect(rnd(i, 7) * w, rnd(i, 8) * w, 2, 2); } }, [1, 1]); SNOWTEX.wrapS = SNOWTEX.wrapT = THREE.RepeatWrapping; return SNOWTEX; }
function ground() {
  const g = new THREE.PlaneGeometry(80, 60, 160, 120); g.rotateX(-PI / 2); g.translate(0, 0, -12); const p = g.attributes.position; const uv = g.attributes.uv; const colr = new Float32Array(p.count * 3); const base = col('#DCE6FB');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const far = clamp01((hypot(x - 1, z + 1) - 14) / 10); p.setY(i, (sin(x * 1.7 + z * 0.9) + sin(x * 0.6 - z * 2.1)) * 0.004 + far * 0.6 * (1 + sin(x * 0.3) * 0.5) - 0.002); uv.setXY(i, x / 4, -z / 4); colr.set([base.r, base.g, base.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.computeVertexNormals();
  const o = mesh(g, snowMat()); o.castShadow = false; return o;
}

/** A soft pool of lamp light painted on the snow (no extra light needed). */
function pool(x, z, w, d, color, o = 0.4) { const q = halo(color, 1, o); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: q.material.map, color, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.rotation.x = -PI / 2; m.position.set(x, 0.014, z); return m; }

// ---------- houses ----------
const glassTex = (() => { let t; return () => (t ||= canvasTex(128, 160, (c) => { const gr = c.createRadialGradient(64, 70, 6, 64, 90, 120); gr.addColorStop(0, '#FFF3C4'); gr.addColorStop(0.55, '#FFC66A'); gr.addColorStop(1, '#C96F35'); c.fillStyle = gr; c.fillRect(0, 0, 128, 160); c.fillStyle = 'rgba(150,60,40,0.55)'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(46, 30, 14, 160); c.lineTo(0, 160); c.fill(); c.beginPath(); c.moveTo(128, 0); c.quadraticCurveTo(82, 30, 114, 160); c.lineTo(128, 160); c.fill(); })); })();
function windowFrame(w, h, trim) {
  const g = new THREE.Group(); const m = std(trim, { roughness: 0.6 });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glassTex(), toneMapped: false })); g.add(glass);
  for (const [x, y, bw, bh] of [[0, h / 2, w + 0.08, 0.06], [0, -h / 2, w + 0.08, 0.06], [-w / 2, 0, 0.06, h], [w / 2, 0, 0.06, h], [0, 0, 0.025, h], [0, h * 0.08, w, 0.025]]) g.add(at(box(bw, bh, 0.05, m, 0.012), x, y, 0.02));
  g.add(at(box(w + 0.18, 0.07, 0.13, SNOW(), 0.035), 0, -h / 2 - 0.03, 0.055));
  return g;
}
function wreath(r = 0.15) { const g = new THREE.Group(); const leaf = velvet('#1F7A48'); g.add(torus(r, r * 0.3, leaf)); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; g.add(at(ball(r * 0.12, lacquer(i % 3 ? '#D9283F' : '#F4C04A')), cos(a) * r, sin(a) * r, r * 0.28)); } const bow = velvet('#D9283F'); for (const s of [-1, 1]) { const b = ball(r * 0.26, bow, 1.5, 0.8, 0.5); at(b, s * r * 0.28, -r, r * 0.34); b.rotation.z = s * 0.5; g.add(b); } return g; }
function icicles(w, y, z, n) { const m = new THREE.MeshStandardMaterial({ color: '#E6F2FF', roughness: 0.2, metalness: 0.1, emissive: '#3c5a96' }); const geo = new THREE.ConeGeometry(0.016, 1, 6); geo.rotateX(PI); geo.translate(0, -0.5, 0); const im = new THREE.InstancedMesh(geo, m, n); const q = new THREE.Matrix4(); for (let i = 0; i < n; i++) { q.compose(V(-w / 2 + (i + 0.5) * (w / n), y, z), new THREE.Quaternion(), V(1, 0.05 + 0.13 * rnd(i, 21) ** 2, 1)); im.setMatrixAt(i, q); } return im; }
/** Steep gable roof with thick rounded snow on both slopes and an eave of icicles. Ridge runs front to back. */
function gable(w, d, rise, roofColor, wallMat) {
  const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(0, rise); sh.lineTo(w / 2, 0); sh.closePath();
  const face = mesh(new THREE.ExtrudeGeometry(sh, { depth: d - 0.1, bevelEnabled: false }), wallMat); face.position.z = -d / 2 + 0.05; g.add(face);
  const len = hypot(w / 2, rise) + 0.22; const a = atan2(rise, w / 2);
  for (const s of [-1, 1]) {
    const slab = box(len, 0.08, d + 0.28, std(roofColor), 0.03); at(slab, s * (w / 4 + 0.05), rise / 2 + 0.01, 0); slab.rotation.z = -s * a; g.add(slab);
    const snow = box(len * 0.99, 0.13, d + 0.34, SNOW(), 0.064); at(snow, s * (w / 4 + 0.06) + s * sin(a) * 0.075, rise / 2 + cos(a) * 0.09 + 0.02, 0); snow.rotation.z = -s * a; g.add(snow);
  }
  g.add(at(ball(0.11, SNOW(), 1.4, 0.75, 1), 0, rise + 0.1, d / 2 + 0.1), at(cyl(0.1, 0.1, d + 0.3, SNOW(), 14), 0, rise + 0.11, 0));
  g.children.at(-1).rotation.x = PI / 2;
  return g;
}
function chimney() { const g = new THREE.Group(); g.add(at(box(0.3, 0.6, 0.3, std('#9A4A3A'), 0.03), 0, 0.3, 0), at(box(0.38, 0.09, 0.38, std('#6E342C'), 0.02), 0, 0.62, 0), at(ball(0.17, SNOW(), 1.2, 0.5, 1.2), 0, 0.69, 0)); return g; }
function house({ w = 2, h = 1.6, d = 1.4, wall = '#C9795A', roof = '#7A3440', trim = '#FFF0D6', rise = 0.95, seed = 1, door = true }) {
  const g = new THREE.Group(); const wm = velvet(wall, { sheen: 0.2 });
  g.add(at(box(w, h, d, wm, 0.05), 0, h / 2, 0), at(box(w + 0.08, 0.28, d + 0.08, std('#8E8AA6'), 0.05), 0, 0.14, 0));
  for (const s of [-1, 1]) g.add(at(box(0.09, h, 0.09, std(trim), 0.02), s * (w / 2), h / 2, d / 2));
  g.add(at(box(w, 0.08, 0.07, std(trim), 0.02), 0, h - 0.04, d / 2 + 0.01));
  const r = gable(w, d, rise, roof, wm); r.position.y = h; g.add(r);
  const eave = icicles(w, h + 0.02, d / 2 + 0.14, 16); g.add(eave);
  const c = chimney(); c.position.set((rnd(seed, 3) > 0.5 ? 1 : -1) * w * 0.28, h + rise * 0.28, -d * 0.1); g.add(c);
  const dx = door ? (rnd(seed, 5) - 0.5) * 0.3 + w * 0.22 : 9;
  for (const x of door ? [-w * 0.23] : [-w * 0.25, w * 0.25]) { const q = windowFrame(0.44, 0.52, trim); q.position.set(x, h * 0.55, d / 2 + 0.02); g.add(q); }
  if (door) { g.add(at(box(0.5, 1.0, 0.07, std('#6E3B2A'), 0.03), dx, 0.55, d / 2 + 0.02), at(ball(0.03, gold()), dx - 0.16, 0.55, d / 2 + 0.08)); const wr = wreath(0.11); wr.position.set(dx, 0.8, d / 2 + 0.08); g.add(wr, at(box(0.7, 0.07, 0.25, SNOW(), 0.03), dx, 0.06, d / 2 + 0.12)); }
  const attic = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), new THREE.MeshBasicMaterial({ map: glassTex(), toneMapped: false })); attic.position.set(0, h + rise * 0.36, d / 2 + 0.01); g.add(attic, at(torus(0.155, 0.028, std(trim)), 0, h + rise * 0.36, d / 2 + 0.02));
  return g;
}

/** Home: a warm room seen through a wide window, and an open door to step out of. Front face at z = 0 locally. */
function home(update) {
  const g = new THREE.Group(); const wm = velvet('#B4524E', { sheen: 0.2 }), trim = std('#FFF0D6', { roughness: 0.6 }), wood = std('#8A4F2A');
  const X = (x) => x + 4.9; // local coordinates (window -1.02..0.26, door 0.52..1.28)
  const win = { a: X(-5.92), b: X(-4.64), lo: 0.56, hi: 1.72 }, dr = { a: X(-4.38), b: X(-3.62), hi: 1.86 };
  const wall = (x0, x1, y0, y1) => g.add(at(box(x1 - x0, y1 - y0, 0.18, wm, 0.02), (x0 + x1) / 2, (y0 + y1) / 2, -0.09));
  wall(-1.45, win.a, 0, 2.15); wall(win.a, win.b, 0, win.lo); wall(win.a, win.b, win.hi, 2.15); wall(win.b, dr.a, 0, 2.15); wall(dr.a, dr.b, dr.hi, 2.15); wall(dr.b, 1.55, 0, 2.15);
  const room = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.1), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 360, (c, w, h) => { const gr = c.createRadialGradient(150, 170, 20, 200, 190, 380); gr.addColorStop(0, '#FFE3A6'); gr.addColorStop(0.6, '#E9A25A'); gr.addColorStop(1, '#8F4A32'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#7A3E2A'; c.fillRect(0, h - 46, w, 46); c.fillStyle = '#6A3424'; c.fillRect(30, 60, 90, 10); for (let i = 0; i < 5; i++) { c.fillStyle = ['#D9283F', '#2F9E6B', '#F4C04A', '#3B7DD8', '#E78AB0'][i]; c.fillRect(36 + i * 16, 32, 11, 28); } c.fillStyle = '#2D7A50'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(430 - 56 + i * 10, 300 - i * 52); c.lineTo(430, 210 - i * 52); c.lineTo(430 + 56 - i * 10, 300 - i * 52); c.fill(); } for (let i = 0; i < 26; i++) { c.fillStyle = ['#FFE066', '#FF7A66', '#9FE6FF'][i % 3]; c.beginPath(); c.arc(390 + rnd(i, 2) * 82, 120 + rnd(i, 4) * 170, 4, 0, 7); c.fill(); } }) }));
  room.position.set(-0.1, 1.05, -1.35); g.add(room);
  g.add(at(box(3.0, 0.06, 1.35, wood, 0.01), -0.1, -0.02, -0.72));
  // window frame (open centre: faces must stay clear), snowy sill
  const wc = (win.a + win.b) / 2, ww = win.b - win.a, wy = (win.lo + win.hi) / 2, wh = win.hi - win.lo;
  for (const [x, y, bw, bh] of [[wc, win.hi, ww + 0.12, 0.09], [wc, win.lo, ww + 0.12, 0.08], [win.a, wy, 0.09, wh], [win.b, wy, 0.09, wh], [wc, win.hi - 0.22, ww, 0.03]]) g.add(at(box(bw, bh, 0.1, trim, 0.02), x, y, 0.02));
  g.add(at(box(ww + 0.24, 0.1, 0.2, SNOW(), 0.05), wc, win.lo - 0.03, 0.11));
  // door frame, door swung open outward against the wall, steps, porch lantern, garland and wreath
  const dc = (dr.a + dr.b) / 2;
  g.add(at(box(0.08, dr.hi, 0.14, trim), dr.a - 0.02, dr.hi / 2, 0.02), at(box(0.08, dr.hi, 0.14, trim), dr.b + 0.02, dr.hi / 2, 0.02), at(box(dr.b - dr.a + 0.16, 0.1, 0.14, trim), dc, dr.hi + 0.02, 0.02));
  // the door hangs on its east post; rotation.y = PI is shut, PI/2 is wide open (it swings into the house)
  const door = new THREE.Group(); door.add(at(box(0.74, 1.8, 0.06, std('#B2283A'), 0.03), 0.37, 0.9, 0), at(ball(0.035, gold()), 0.64, 0.86, -0.06)); const wr = wreath(0.17); wr.position.set(0.37, 1.3, -0.07); wr.rotation.y = PI; door.add(wr); door.position.set(dr.b, 0, -0.05); door.rotation.y = PI; g.add(door); g.userData.door = door;
  g.add(at(box(1.05, 0.07, 0.5, SNOW(), 0.03), dc, -0.005, 0.26));
  const lantern = new THREE.Group(); lantern.add(at(box(0.14, 0.2, 0.14, lit('#FFD982'), 0.02), 0, 0, 0), at(mesh(new THREE.ConeGeometry(0.13, 0.1, 4), std('#2B3550')), 0, 0.15, 0), at(halo('#FFC866', 0.75, 0.5), 0, 0, 0.1)); lantern.position.set(dr.a - 0.15, 1.52, 0.14); g.add(lantern);
  const bulbs = []; const garland = []; for (let i = 0; i <= 28; i++) { const k = i / 28; const x = -1.4 + k * 2.9; const y = 1.99 - 0.07 * abs(sin(k * PI * 4)); garland.push([x, y, 0.09]); if (i % 2 === 0) { const c = ['#FFD45A', '#FF7B6B', '#7FE0A0', '#7EC3FF'][(i / 2) % 4]; g.add(at(ball(0.026, lit(c)), x, y - 0.05, 0.13)); const h = at(halo(c, 0.16, 0.5), x, y - 0.05, 0.16); g.add(h); bulbs.push(h); } }
  g.add(tube(garland, 0.045, velvet('#1F6E44'), 90));
  const r = gable(3.0, 1.55, 1.15, '#4B3D7A', wm); r.position.set(0.05, 2.14, -0.75); g.add(r, at(icicles(2.9, 2.16, 0.16, 26), 0, 0, 0));
  const c = chimney(); c.position.set(-0.85, 2.7, -0.8); g.add(c);
  g.add(at(box(0.3, 2.15, 1.3, wm), -1.42, 1.07, -0.78), at(box(0.3, 2.15, 1.3, wm), 1.52, 1.07, -0.78));
  const warm = new THREE.PointLight('#FFC074', 2.6, 3.6, 1.5); warm.position.set(wc + 0.35, 1.5, -0.35); g.add(warm);
  update.push((t) => bulbs.forEach((h, i) => { h.material.opacity = 0.45 + 0.12 * sin(t * 1.2 + i * 2.1); }));
  return g;
}

// ---------- toy shop ----------
function teddy() { const g = new THREE.Group(); const m = velvet('#C98A4B'), l = velvet('#F0D3A6'); g.add(at(ball(0.13, m, 1, 1.15, 0.9), 0, 0.14, 0), at(ball(0.1, m), 0, 0.34, 0.01), at(ball(0.045, l, 1.1, 0.85, 0.8), 0, 0.315, 0.095), at(ball(0.014, std('#2b1a12')), 0, 0.335, 0.132)); for (const s of [-1, 1]) g.add(at(ball(0.04, m), s * 0.075, 0.425, 0), at(ball(0.012, std('#2b1a12')), s * 0.037, 0.37, 0.092), at(ball(0.05, m, 0.8, 1.5, 0.8), s * 0.13, 0.17, 0.04), at(ball(0.06, m, 1, 0.8, 1.3), s * 0.075, 0.05, 0.09)); return g; }
function gift(w, c, r) { const g = new THREE.Group(); const m = lacquer(c), rb = velvet(r); g.add(at(box(w, w * 0.82, w, m, 0.02), 0, w * 0.41, 0), at(box(w * 1.02, w * 0.84, w * 0.16, rb, 0.01), 0, w * 0.41, 0), at(box(w * 0.16, w * 0.84, w * 1.02, rb, 0.01), 0, w * 0.41, 0)); for (const s of [-1, 1]) { const l = torus(w * 0.14, w * 0.05, rb); at(l, s * w * 0.13, w * 0.9, 0); l.rotation.y = s * 0.5; g.add(l); } return g; }
function toyShop(update) {
  const g = new THREE.Group(); const wm = velvet('#2C7F94', { sheen: 0.2 }), cream = std('#FFF0D6'), wood = std('#8A4F2A');
  g.add(at(box(2.5, 2.2, 0.9, wm, 0.04), 0, 1.1, -0.55), at(box(2.58, 0.26, 0.98, std('#8E8AA6'), 0.05), 0, 0.13, -0.55));
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshBasicMaterial({ map: glassTex(), toneMapped: false })); at(inside, -0.2, 1.0, -0.095); g.add(inside);
  const ledge = at(box(1.66, 0.07, 0.34, wood), -0.2, 0.5, 0.04); g.add(ledge);
  const t = teddy(); at(t, -0.72, 0.53, 0.04); g.add(quiet(t));
  for (const [x, w, c, r] of [[-0.25, 0.2, '#D9283F', '#F4C04A'], [0.12, 0.28, '#2F9E6B', '#FFF0D6'], [0.45, 0.17, '#3B7DD8', '#F4C04A']]) { const q = gift(w, c, r); at(q, x, 0.54, 0.03); g.add(quiet(q)); }
  for (const [x, y, w, h] of [[-0.2, 1.52, 1.76, 0.09], [-1.04, 1.01, 0.09, 1.06], [0.64, 1.01, 0.09, 1.06], [-0.2, 1.04, 0.03, 0.96]]) g.add(at(box(w, h, 0.1, cream), x, y, -0.05));
  g.add(at(box(1.7, 0.07, 0.2, SNOW(), 0.035), -0.2, 0.465, 0.17));
  for (let i = 0; i < 10; i++) { const m = velvet(i % 2 ? '#FFF1D6' : '#D5283E'); const s = box(0.19, 0.05, 0.46, m, 0.02); at(s, -1.055 + i * 0.19, 1.74, 0.12); s.rotation.x = 0.45; g.add(s); const sc = cyl(0.095, 0.095, 0.03, m, 18); sc.rotation.x = PI / 2; at(sc, -1.055 + i * 0.19, 1.62, 0.33); g.add(sc); }
  g.add(at(box(0.5, 1.25, 0.08, wood), 0.96, 0.62, -0.08)); const wr = wreath(0.12); wr.position.set(0.96, 0.98, 0.0); g.add(wr);
  const r = gable(2.6, 1.05, 0.85, '#8A2F4E', wm); r.position.set(0, 2.2, -0.55); g.add(r, at(icicles(2.5, 2.2, 0.1, 22), 0, 0, 0));
  const glow = new THREE.PointLight('#FFC266', 2.0, 3.0, 1.6); glow.position.set(-0.2, 1.1, 0.55); g.add(glow);
  return g;
}

// ---------- firs ----------
function tierGeometry(R, H, seed, lobes = 11) {
  const geo = new THREE.ConeGeometry(R, H, 44, 6, true); const p = geo.attributes.position; const v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = clamp01(0.5 - v.y / H); const a = atan2(v.x, v.z); const wave = 1 + 0.17 * k * k * sin(a * lobes + seed) ; const droop = -0.12 * H * k * k * (0.6 + 0.4 * sin(a * lobes + seed)); const bulge = 1 + 0.18 * sin(PI * k); v.x *= wave * bulge; v.z *= wave * bulge; v.y += droop; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); return geo;
}
function fir(h, color, seed) {
  const g = new THREE.Group(); const m = velvet(color, { sheen: 0.25, side: THREE.DoubleSide }); const snow = std('#E4EEFF', { roughness: 0.75, emissive: col('#1a2750'), side: THREE.DoubleSide });
  g.add(at(cyl(h * 0.035, h * 0.055, h * 0.2, std('#5A3826')), 0, h * 0.1, 0));
  for (let i = 0; i < 5; i++) { const R = h * (0.29 - i * 0.047); const th = h * 0.27; const y = h * (0.25 + i * 0.155); g.add(at(mesh(tierGeometry(R, th, seed + i * 1.7), m), 0, y, 0)); const cap = mesh(tierGeometry(R * 0.7, th * 0.55, seed + i * 1.7), snow); at(cap, 0, y + th * 0.24 + 0.004, 0); g.add(cap); }
  g.add(at(ball(h * 0.035, snow, 1, 1.4, 1), 0, h * 0.99, 0));
  g.rotation.z = (rnd(seed, 1) - 0.5) * 0.05; return g;
}

// ---------- the great tree: four bands of light, one per clue, then the star ----------
const BANDS = [{ y: 0.78, c: '#FF6B6B' }, { y: 1.42, c: '#FFD24A' }, { y: 2.04, c: '#5CE1A0' }, { y: 2.62, c: '#6FC6FF' }];
function greatTree() {
  const g = new THREE.Group(); const green = velvet('#1F6B48', { sheen: 0.3, side: THREE.DoubleSide }); const snow = std('#E4EEFF', { roughness: 0.75, emissive: col('#1a2750'), side: THREE.DoubleSide });
  g.add(at(cyl(0.62, 0.7, 0.28, std('#8E8AA6'), 36), 0, 0.14, 0), at(torus(0.64, 0.07, SNOW()), 0, 0.29, 0)); g.children.at(-1).rotation.x = PI / 2;
  g.add(at(cyl(0.16, 0.2, 0.5, std('#5A3826')), 0, 0.5, 0));
  const tiers = [[1.12, 0.78, 0.74], [0.97, 0.74, 1.18], [0.82, 0.7, 1.62], [0.68, 0.66, 2.04], [0.52, 0.62, 2.46], [0.35, 0.56, 2.86], [0.2, 0.42, 3.2]];
  tiers.forEach(([R, H, y], i) => { g.add(at(mesh(tierGeometry(R, H, i * 2.3, 13), green), 0, y, 0)); const cap = mesh(tierGeometry(R * 0.5, H * 0.34, i * 2.3, 13), snow); at(cap, 0, y + H * 0.36, 0); g.add(cap); });
  const radiusAt = (y) => { let r = 0; for (const [R, H, c] of tiers) { const k = clamp01((c + H / 2 - y) / H); if (y > c - H / 2 - 0.05 && y < c + H / 2) r = max(r, R * k * (1 + 0.18 * sin(PI * k))); } return r || 0.15; };
  const bands = BANDS.map((b, n) => {
    const dim = col(b.c).multiplyScalar(0.12); const mat = new THREE.MeshBasicMaterial({ color: dim.clone(), toneMapped: false }); const halos = []; const wire = [];
    const count = Math.round(30 - n * 4);
    for (let i = 0; i < count; i++) { const a = (i / count) * PI * 2; const y = b.y + 0.07 * sin(a * 3 + n); const r = radiusAt(y) + 0.045; const p = V(sin(a) * r, y, cos(a) * r); wire.push([p.x, p.y + 0.012, p.z]); const q = new THREE.Mesh(new THREE.SphereGeometry(0.043, 12, 10), mat); q.position.copy(p); g.add(q); const h = halo(b.c, 0.27, 0); h.position.set(p.x * 1.04, p.y, p.z * 1.04); g.add(h); halos.push(h); }
    wire.push(wire[0]); g.add(tube(wire, 0.007, std('#14402C'), 120));
    return { mat, halos, dim, on: col(b.c) };
  });
  // quiet baubles between the bands
  for (let i = 0; i < 26; i++) { const y = 0.6 + 2.45 * rnd(i, 31); if (BANDS.some((b) => abs(b.y - y) < 0.17)) continue; const a = rnd(i, 33) * PI * 2; const r = radiusAt(y) + 0.02; g.add(quiet(at(ball(0.05, new THREE.MeshStandardMaterial({ color: ['#D9283F', '#F4C04A', '#C7D6F5'][i % 3], metalness: 0.7, roughness: 0.25 })), sin(a) * r, y, cos(a) * r))); }
  const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5; const r = i % 2 ? 0.1 : 0.23; if (i) shape.lineTo(cos(a) * r, sin(a) * r); else shape.moveTo(cos(a) * r, sin(a) * r); } shape.closePath();
  const starM = new THREE.MeshBasicMaterial({ color: '#6B5A2A', toneMapped: false }); const star = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 }), starM); star.position.set(0, 3.6, -0.035); g.add(star);
  const starHalo = at(halo('#FFE9A0', 1.5, 0), 0, 3.6, 0.1); g.add(starHalo);
  const light = new THREE.PointLight('#FFD9A0', 0, 6.5, 1.4); light.position.set(0, 1.8, 1.5); g.add(light);
  // a few presents on the far sides of the stone ring
  for (const [x, z, w, c, r] of [[-1.15, 0.15, 0.3, '#D9283F', '#F4C04A'], [-1.3, -0.35, 0.22, '#3B7DD8', '#FFF0D6'], [1.12, -0.2, 0.28, '#7A4FB5', '#F4C04A']]) { const q = gift(w, c, r); q.position.set(x, 0, z); q.rotation.y = x; g.add(q); }
  g.userData.set = (levels, starK) => { let total = 0; bands.forEach((b, i) => { const k = levels[i]; total += k; b.mat.color.copy(b.dim).lerp(b.on, k); b.halos.forEach((h) => { h.material.opacity = 0.5 * k; }); }); starM.color.set('#6B5A2A').lerp(col('#FFF1B0'), starK); starHalo.material.opacity = 0.75 * starK; starHalo.scale.setScalar(0.9 + 0.8 * starK); light.intensity = total * 0.75 + starK * 2.2; };
  return g;
}

// ---------- stable yard ----------
function lamp(h = 1.9) { const g = new THREE.Group(); const iron = std('#28405C', { metalness: 0.5, roughness: 0.45 }); g.add(at(cyl(0.09, 0.13, 0.12, iron), 0, 0.06, 0), at(cyl(0.028, 0.04, h, iron), 0, h / 2, 0), at(ball(0.115, lit('#FFE3A0')), 0, h + 0.08, 0), at(mesh(new THREE.ConeGeometry(0.19, 0.13, 6), iron), 0, h + 0.23, 0), at(ball(0.085, SNOW(), 1.5, 0.5, 1.5), 0, h + 0.31, 0), at(halo('#FFD27A', 0.85, 0.5), 0, h + 0.08, 0.05)); const wr = torus(0.09, 0.028, velvet('#1F7A48')); wr.position.set(0, h - 0.18, 0.05); g.add(wr, at(ball(0.035, velvet('#D9283F'), 1.4, 0.8, 0.6), 0, h - 0.28, 0.07)); return g; }
function straw(n, w, d, h, seed) { const m = std('#E9BF45', { roughness: 0.75, emissive: col('#3a2a05') }); const geo = new THREE.CylinderGeometry(0.0055, 0.0035, 1, 5); const im = new THREE.InstancedMesh(geo, m, n); const q = new THREE.Matrix4(), r = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < n; i++) { const x = (rnd(i, seed) - 0.5) * w, z = (rnd(i, seed + 2) - 0.5) * d; const top = h * (1 - (abs(x) / w + abs(z) / d)); e.set(PI / 2 - 0.45 * rnd(i, seed + 3), rnd(i, seed + 4) * 7, 0, 'YXZ'); r.setFromEuler(e); q.compose(V(x, 0.012 + rnd(i, seed + 5) * max(0.01, top), z), r, V(1, 0.11 + 0.14 * rnd(i, seed + 6), 1)); im.setMatrixAt(i, q); } im.castShadow = false; return im; }
function stable() {
  const g = new THREE.Group(); const wood = std('#7A4A2C'), plank = std('#8F5A34');
  for (const x of [-1.15, 1.15]) for (const z of [-0.45, 0.45]) g.add(at(box(0.14, 1.9, 0.14, wood), x, 0.95, z));
  for (let i = 0; i < 11; i++) g.add(at(box(0.22, 1.45, 0.06, i % 2 ? plank : wood, 0.015), -1.1 + i * 0.22, 0.73, -0.52));
  g.add(at(box(2.55, 0.14, 0.14, wood), 0, 1.85, 0.45), at(box(2.55, 0.14, 0.14, wood), 0, 1.98, -0.45));
  const roof = box(2.9, 0.1, 1.5, std('#4B2E22'), 0.03); at(roof, 0, 2.08, 0); roof.rotation.x = 0.13; g.add(roof); const sn = box(2.96, 0.17, 1.56, SNOW(), 0.08); at(sn, 0, 2.2, 0); sn.rotation.x = 0.13; g.add(sn, at(icicles(2.8, 1.97, 0.76, 24), 0, 0, 0));
  g.add(tube([[-0.55, 1.83, 0.46], [-0.55, 1.66, 0.47]], 0.008, std('#222')), at(box(0.15, 0.2, 0.15, lit('#FFD27A'), 0.025), -0.55, 1.55, 0.47), at(mesh(new THREE.ConeGeometry(0.13, 0.09, 4), std('#2B3550')), -0.55, 1.69, 0.47), at(halo('#FFC060', 0.9, 0.55), -0.55, 1.55, 0.56));
  const glow = new THREE.PointLight('#FFB85A', 3.0, 4.2, 1.5); glow.position.set(-0.55, 1.45, 0.75); g.add(glow);
  const heap = straw(320, 0.9, 0.55, 0.28, 7); heap.position.set(0.5, 0, -0.2); g.add(heap);
  // closed sides, and a plank wing on the east that runs forward: Santa can stand behind it, unseen from the yard
  for (const x of [-1.15, 1.15]) for (let i = 0; i < 5; i++) g.add(at(box(0.06, 1.45, 0.2, i % 2 ? plank : wood, 0.015), x, 0.73, -0.42 + i * 0.2));
  for (let i = 0; i < 9; i++) g.add(at(box(0.07, 1.6, 0.2, i % 2 ? plank : wood, 0.015), 1.17, 0.8, 0.56 + i * 0.2));
  g.add(at(box(0.1, 0.1, 1.85, wood), 1.17, 1.62, 1.33), at(box(0.16, 0.12, 1.85, SNOW(), 0.05), 1.17, 1.7, 1.33));
  // hay rack on the wing's yard side, near its front end
  const rack = new THREE.Group(); rack.add(at(box(0.18, 0.06, 0.55, wood), 0, 0.72, 0), at(box(0.04, 0.32, 0.55, wood), -0.08, 0.86, 0)); for (let i = 0; i < 6; i++) rack.add(at(cyl(0.012, 0.012, 0.36, wood, 6), 0.06, 0.9, -0.24 + i * 0.096)); const rh = straw(140, 0.16, 0.5, 0.16, 27); rh.position.set(0, 0.74, 0); rack.add(rh); rack.position.set(1.0, 0, 2.27); g.add(rack);
  return g;
}
function fence(n, gap = 0.17) { const g = new THREE.Group(); const m = std('#8A5A3C'); for (let i = 0; i < n; i++) { g.add(at(box(0.06, 0.38, 0.035, m, 0.012), i * gap, 0.19, 0), at(ball(0.043, SNOW(), 1, 0.7, 0.8), i * gap, 0.39, 0)); } for (const y of [0.14, 0.28]) g.add(at(box((n - 1) * gap, 0.04, 0.025, m, 0.008), ((n - 1) * gap) / 2, y, -0.025)); return g; }
function bench() { const g = new THREE.Group(); const w = std('#7A4A2C'); for (const [y, z] of [[0.3, 0.06], [0.3, -0.08], [0.46, -0.17], [0.56, -0.18]]) g.add(at(box(0.9, 0.045, 0.11, w), 0, y, z)); for (const x of [-0.38, 0.38]) g.add(at(box(0.07, 0.3, 0.28, w), x, 0.15, -0.02), at(box(0.05, 0.34, 0.04, w), x, 0.45, -0.19)); g.add(at(box(0.88, 0.05, 0.1, SNOW(), 0.025), 0, 0.6, -0.18)); return g; }
function bush(s) { const g = new THREE.Group(); const m = velvet('#2A6B58', { sheen: 0.3 }); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.17 * s, r = (0.14 + 0.07 * rnd(i, s * 9)) * s; g.add(at(ball(r, m), x, r * 0.7, (rnd(i, 4) - 0.5) * 0.12), at(ball(r * 0.72, SNOW(), 1.1, 0.55, 1.1), x, r * 1.33, (rnd(i, 4) - 0.5) * 0.12)); } return g; }

// ---------- sky ----------
function skyDome(stops) { return new THREE.Mesh(new THREE.SphereGeometry(46, 48, 28), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, fog: false, transparent: true, depthWrite: false, map: canvasTex(64, 512, (c) => { const gr = c.createLinearGradient(0, 0, 0, 512); for (const [k, v] of stops) gr.addColorStop(k, v); c.fillStyle = gr; c.fillRect(0, 0, 64, 512); }) })); }

export const MOON = V(-28.4, 11.5, -15.6);
function stoneWall(len, h) { const g = new THREE.Group(); const m = std('#8F8AA8', { roughness: 0.95 }); g.add(at(box(0.32, h, len, m, 0.06), 0, h / 2, len / 2)); for (let i = 0; i < len / 0.34; i++) for (let r = 0; r < 3; r++) g.add(quiet(at(box(0.04, 0.012, 0.3, std('#77729A'), 0.004), 0.165, 0.3 + r * (h / 3.2), 0.17 + i * 0.34 + (r % 2) * 0.17))); g.add(at(box(0.42, 0.16, len + 0.08, SNOW(), 0.08), 0, h + 0.06, len / 2)); return g; }
export function village() {
  const g = new THREE.Group(); const update = [];
  g.add(ground());
  const dusk = skyDome([[0, '#27388A'], [0.26, '#4257B0'], [0.4, '#8A7FCB'], [0.465, '#E8A7B8'], [0.5, '#F6C7A8'], [1, '#9FB4E6']]); dusk.renderOrder = -3; g.add(dusk);
  const night = skyDome([[0, '#0F1C55'], [0.28, '#1E327E'], [0.43, '#3D55A8'], [0.5, '#7F8FD0'], [1, '#8FA6E0']]); night.renderOrder = -2; night.scale.setScalar(0.995); g.add(night);
  const starN = 420; const sp = new Float32Array(starN * 3); for (let i = 0; i < starN; i++) { const a = PI * (0.45 + 1.1 * rnd(i, 61)); const el = 0.09 + 1.05 * rnd(i, 63); const R = 43; sp.set([sin(a) * cos(el) * R, sin(el) * R, cos(a) * cos(el) * R], i * 3); }
  const dot = canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ map: dot, size: 0.2, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false, fog: false })); stars.frustumCulled = false; g.add(stars);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(1.8, 48), new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, map: canvasTex(128, 128, (c) => { c.fillStyle = '#FFF6D8'; c.fillRect(0, 0, 128, 128); c.fillStyle = 'rgba(214,200,170,0.45)'; for (const [x, y, r] of [[44, 50, 15], [82, 76, 21], [70, 34, 9], [38, 92, 8]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }) })); moon.position.copy(MOON); moon.lookAt(0, 1, 0); g.add(moon, at(halo('#C9D4FF', 8.5, 0.5), MOON.x, MOON.y, MOON.z + 0.2));
  // hills and the far village up the slope, bluer with distance
  const hill = std('#B9C8F0', { emissive: col('#26356b') }); for (const [x, z, s] of [[-16, -20, 6.5], [-5, -23, 8], [7, -21, 7], [18, -15, 6], [-24, -9, 6], [26, -6, 6], [1, -30, 10]]) g.add(quiet(at(ball(s, hill, 1.6, 0.36, 1), x, -0.2, z)));
  const far = [[-13.5, -10.5, '#8878B4', '#46386E', 0.35, 2.0, 2.0], [-9.6, -11.8, '#B0789A', '#5A3560', 0.15, 1.7, 1.4], [-5.8, -12.6, '#7C96C4', '#35507F', 0.05, 2.1, 1.7], [-1.4, -12.2, '#B58A7C', '#6A3C4C', 0, 1.8, 2.3], [2.8, -11.6, '#7FA6A0', '#2F5A66', -0.1, 2.0, 1.5], [6.6, -11.0, '#A38BC4', '#4F3D7C', -0.2, 1.9, 1.8], [11.5, -10.6, '#C9A06A', '#6A3C4C', -0.35, 2.1, 1.6], [15.5, -9.2, '#8FA7D8', '#3B4C80', -0.55, 1.8, 1.7]];
  far.forEach(([x, z, wall, roof, ry, w, h], i) => { const k = quiet(house({ w, h, wall, roof, rise: 0.8 + 0.4 * rnd(i, 71), seed: i, trim: '#D8D2F0', door: i % 2 === 0 })); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); });
  { const c = new THREE.Group(); c.add(at(box(1.0, 3.0, 1.0, std('#9C93C8')), 0, 1.5, 0), at(mesh(new THREE.ConeGeometry(0.82, 1.9, 4), std('#3C3470')), 0, 3.95, 0), at(ball(0.14, SNOW()), 0, 4.92, 0)); c.children[1].rotation.y = PI / 4; const q = windowFrame(0.3, 0.5, '#D8D2F0'); q.position.set(0, 2.35, 0.52); c.add(q); c.position.set(-3.6, 0, -15.5); g.add(quiet(c)); }
  // the street row behind the action (west to east), each one different
  for (const [x, z, o, ry] of [[-12.9, -2.2, { w: 2.0, h: 1.7, wall: '#C9A24E', roof: '#8A3A30', rise: 1.0, seed: 3 }, 0.12], [-6.4, -3.6, { w: 2.1, h: 2.0, wall: '#6FA58C', roof: '#5A3560', rise: 0.9, seed: 12, door: false }, 0.05], [-0.1, -6.6, { w: 2.2, h: 1.75, wall: '#D29A5E', roof: '#7A3440', rise: 1.15, seed: 4 }, 0], [5.3, -6.2, { w: 1.9, h: 1.5, wall: '#7B8FD0', roof: '#33406E', rise: 0.85, seed: 8 }, -0.05], [13.6, -5.4, { w: 2.2, h: 1.9, wall: '#C46E86', roof: '#4B3D7A', rise: 1.05, seed: 6 }, -0.3], [14.2, -1.4, { w: 1.8, h: 1.5, wall: '#E0B26A', roof: '#7A3440', rise: 1.0, seed: 9 }, -0.9]]) { const k = quiet(house(o)); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); }
  for (let i = 0; i < 44; i++) { const x = -20 + 40 * (i / 43) + (rnd(i, 9) - 0.5) * 0.8; const z = -8.2 - 2.5 * rnd(i, 11); const p = quiet(fir(1.6 + 1.6 * rnd(i, 13), ['#245E50', '#2E7058', '#1F5148'][i % 3], i)); p.position.set(x, 0, z); g.add(p); }
  // the fir row on the camera side of the meadow, and the clump that hides the lane beyond the house
  for (const [x, z, h, s] of [[-12.6, 2.6, 2.4, 1], [-12.3, 3.4, 2.9, 5], [-7.8, 2.8, 2.6, 9], [-6.7, 3.2, 2.2, 13], [-6.6, -1.55, 2.5, 17], [-5.9, -1.95, 2.9, 19], [-6.2, -2.6, 2.2, 21], [-1.55, -2.3, 1.5, 23], [4.4, -6.8, 2.6, 25], [3.7, -7.7, 2.0, 27], [13.0, -3.0, 2.4, 29], [12.1, 1.6, 1.7, 31]]) { const p = fir(h, '#27644E', s); p.position.set(x, 0, z); g.add(p); }
  const h = home(update); h.position.set(LAYOUT.home.x, 0, LAYOUT.home.z); g.add(h);
  const shop = toyShop(update); shop.position.set(LAYOUT.shop.x, 0, LAYOUT.shop.z); g.add(shop);
  const wall = stoneWall(LAYOUT.wall.z0 - LAYOUT.wall.z1, 1.3); wall.position.set(LAYOUT.wall.x, 0, LAYOUT.wall.z1); g.add(wall);
  const tree = greatTree(); tree.position.set(LAYOUT.tree.x, 0, LAYOUT.tree.z); tree.scale.setScalar(LAYOUT.tree.s); g.add(tree);
  const st = stable(); st.position.set(LAYOUT.stable.x, 0, LAYOUT.stable.z); g.add(st);
  for (const [x, z, hgt] of [[-7.4, -0.6, 1.9], [-2.0, -0.4, 1.9], [5.6, -0.5, 2.0], [12.4, -0.3, 1.9]]) { const l = lamp(hgt); l.position.set(x, 0, z); g.add(l, pool(x, z + 0.4, 2.8, 2.2, '#FFB45C', 0.3)); }
  g.add(pool(-9.9, -0.4, 2.6, 1.6, '#FFB45C', 0.42), pool(-3.6, -0.3, 2.6, 1.4, '#FFB45C', 0.36), pool(2.4, -2.1, 3.4, 2.6, '#FFA94A', 0.26));
  const treePool = pool(LAYOUT.tree.x, LAYOUT.tree.z + 2.4, 7.5, 5.0, '#FFD58A', 0); g.add(treePool);
  const f1 = fence(14); f1.position.set(-12.4, 0, 1.0); g.add(f1); const f2 = fence(8); f2.position.set(-0.8, 0, 0.9); g.add(f2);
  const be = bench(); be.position.set(7.4, 0, -3.6); be.rotation.y = 0.35; g.add(be);
  for (const [x, z, s] of [[-11.6, -0.45, 1.1], [-7.7, -0.75, 0.9], [-4.9, -0.45, 0.8], [1.0, -0.4, 0.8], [6.9, -1.0, 1.0], [12.0, -1.6, 1.1], [-3.0, 1.8, 0.7], [4.3, 1.6, 0.75]]) { const q = bush(s); q.position.set(x, 0, z); g.add(quiet(q)); }
  const bank = SNOW(); for (let i = 0; i < 30; i++) { const x = -15 + 30 * (i / 29) + (rnd(i, 3) - 0.5); const z = 4.6 + 1.4 * rnd(i, 4); g.add(quiet(at(ball(0.55 + 0.5 * rnd(i, 5), bank, 1.6, 0.26, 1), x, 0, z))); }
  // soft snowfall around the camera, never close to the lens
  const n = 260; const pos = new Float32Array(n * 3); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const flakes = new THREE.Points(fg, new THREE.PointsMaterial({ map: dot, size: 0.028, transparent: true, opacity: 0.8, depthWrite: false })); flakes.frustumCulled = false; g.add(flakes);
  const door = h.userData.door;
  return {
    group: g, tree,
    /** night 0 = dusk … 1 = starry evening; bands = four tree levels 0..1; star 0..1; door 0 shut … 1 open; cam = camera position */
    update(t, { night: k = 0, bands = [0, 0, 0, 0], star = 0, door: d = 0, cam = V(0, 1, 6), look = V(0, 1, 0) } = {}) {
      update.forEach((f) => f(t)); night.material.opacity = k; stars.material.opacity = 0.25 + 0.65 * k; tree.userData.set(bands, star); treePool.material.opacity = 0.07 * bands.reduce((a, b) => a + b, 0) + 0.2 * star;
      door.rotation.y = PI - (PI / 2) * ease(d);
      const f = look.clone().sub(cam).normalize(); const c = cam.clone().addScaledVector(f, 4.5);
      for (let i = 0; i < n; i++) { const fall = (rnd(i, 3) + t * (0.035 + 0.025 * rnd(i, 2))) % 1; pos.set([c.x - 5 + 10 * rnd(i, 4) + 0.12 * sin(t * 0.5 + i), c.y - 2.5 + 5.5 * (1 - fall), c.z - 3.5 + 7 * rnd(i, 5) + 0.08 * cos(t * 0.4 + i * 2)], i * 3); }
      fg.attributes.position.needsUpdate = true;
    },
  };
}

// ---------- Santa's sleigh: solid curved sides (no openings), a real seat and floor, runners, presents ----------
export const SEAT = { x: -0.3, y: 0.5, floor: 0.215, rail: 0.78 };
export const SHAFT = { x: 0.98, y: 0.36, z: 0.31 };
export function sleigh() {
  const g = new THREE.Group(); const red = lacquer('#C3142E'), cream = velvet('#F3D6A0'), deep = velvet('#8E1526'), brass = gold();
  const side = new THREE.Shape(); side.moveTo(-0.86, 0.16); side.lineTo(0.74, 0.16); side.quadraticCurveTo(1.08, 0.2, 1.1, 0.62); side.quadraticCurveTo(1.12, 0.96, 0.88, 0.98); side.quadraticCurveTo(0.76, 0.97, 0.78, 0.86); side.quadraticCurveTo(0.66, 0.58, 0.38, 0.56); side.lineTo(-0.28, 0.58); side.quadraticCurveTo(-0.58, 0.76, -0.66, 1.06); side.quadraticCurveTo(-0.74, 1.3, -1.0, 1.24); side.quadraticCurveTo(-1.12, 1.18, -1.04, 1.04); side.quadraticCurveTo(-0.95, 1.1, -0.9, 0.98); side.quadraticCurveTo(-1.08, 0.4, -0.86, 0.16);
  const geo = new THREE.ExtrudeGeometry(side, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 28 });
  const edge = side.getPoints(24).map((p) => [p.x, p.y]);
  for (const s of [-1, 1]) {
    const p = mesh(geo, red); p.position.z = s * 0.41 - 0.035; g.add(p);
    g.add(tube(edge.map(([x, y]) => [x, y, s * 0.47]), 0.022, brass, 220));
    const curl = []; for (let i = 0; i <= 60; i++) { const a = (i / 60) * PI * 3.3; const r = 0.15 * (1 - i / 76); curl.push([-0.42 + r * cos(a) * 1.2, 0.46 + r * sin(a) * 0.85, s * 0.467]); }
    g.add(tube(curl, 0.009, brass, 90), tube([[-0.2, 0.5, s * 0.467], [0.14, 0.58, s * 0.467], [0.46, 0.44, s * 0.467], [0.72, 0.52, s * 0.467], [0.86, 0.7, s * 0.467]], 0.009, brass));
    g.add(tube([[-1.02, 0.18, s * 0.42], [-0.86, 0.045, s * 0.42], [-0.5, 0.03, s * 0.42], [0.4, 0.03, s * 0.42], [0.92, 0.055, s * 0.42], [1.2, 0.22, s * 0.42], [1.24, 0.42, s * 0.42], [1.1, 0.5, s * 0.42], [1.03, 0.4, s * 0.42]], 0.028, brass, 100));
    for (const x of [-0.58, 0.05, 0.62]) g.add(at(cyl(0.02, 0.02, 0.14, brass, 10), x, 0.1, s * 0.42));
    g.add(at(ball(0.04, brass), SHAFT.x, SHAFT.y, s * SHAFT.z));
  }
  g.add(at(box(1.72, 0.07, 0.82, deep, 0.025), -0.04, SEAT.floor - 0.035, 0)); // floor
  g.add(at(box(0.07, 0.74, 0.8, red, 0.03), 0.96, 0.52, 0), at(box(0.05, 0.6, 0.74, cream, 0.02), 0.91, 0.46, 0)); // front board and its lining
  const back = box(0.09, 0.72, 0.8, red, 0.04); at(back, -0.82, 0.74, 0); back.rotation.z = 0.14; g.add(back); const pad = box(0.09, 0.5, 0.66, deep, 0.045); at(pad, -0.72, 0.74, 0); pad.rotation.z = 0.14; g.add(pad);
  g.add(at(box(0.5, 0.14, 0.74, deep, 0.065), SEAT.x - 0.1, SEAT.y - 0.07, 0), at(box(0.46, 0.2, 0.7, cream, 0.03), SEAT.x - 0.12, 0.31, 0));
  for (const s of [-1, 1]) g.add(at(box(1.3, 0.3, 0.04, cream, 0.015), 0.05, 0.37, s * 0.365));
  for (const [x, y, z, w, c, r] of [[-0.98, 0.5, -0.15, 0.28, '#2F9E6B', '#F4C04A'], [-0.98, 0.5, 0.2, 0.22, '#3B7DD8', '#FFF0D6']]) { const q = gift(w, c, r); q.position.set(x, y, z); g.add(q); }
  g.add(at(box(0.34, 0.05, 0.76, red, 0.02), -0.98, 0.47, 0));
  return g;
}

// ---------- one mitten, worn or held: +y fingers, +z back of the hand ----------
export function mitten(side = 1) {
  const g = new THREE.Group(); const red = new THREE.MeshPhysicalMaterial({ color: '#E0142F', roughness: 0.82, sheen: 0.9, sheenColor: col('#ff9aa2'), sheenRoughness: 0.45, bumpMap: canvasTex(128, 128, (c) => { c.fillStyle = '#888'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#ddd'; c.lineWidth = 4; for (let x = 0; x < 128; x += 12) for (let y = 0; y < 128; y += 10) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + 8); c.lineTo(x + 12, y); c.stroke(); } }, [3, 3]), bumpScale: 1.1 });
  const white = new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 1, emissive: '#2a2a33' });
  // palm: a lathed, rounded, slightly flattened shape that widens toward the finger end
  const prof = [[0.0001, 0.158], [0.028, 0.154], [0.05, 0.14], [0.064, 0.115], [0.067, 0.085], [0.06, 0.05], [0.048, 0.02], [0.046, 0.0]].map(([x, y]) => new THREE.Vector2(x, y));
  const palm = mesh(new THREE.LatheGeometry(prof.reverse(), 32), red); palm.scale.set(1.08, 1, 0.62); g.add(palm);
  const thumb = mesh(new THREE.CapsuleGeometry(0.024, 0.044, 8, 16), red); thumb.position.set(side * 0.066, 0.058, 0.004); thumb.rotation.z = -side * 0.68; thumb.scale.z = 0.75; g.add(thumb);
  g.add(at(mesh(new THREE.SphereGeometry(0.032, 18, 12), red), side * 0.045, 0.035, 0.0)); g.children.at(-1).scale.set(1, 1.1, 0.62);
  const cuff = new THREE.Group(); for (let i = 0; i < 22; i++) { const a = (i / 22) * PI * 2; cuff.add(at(mesh(new THREE.SphereGeometry(0.019, 10, 8), white), cos(a) * 0.052, 0.003 * sin(i * 5), sin(a) * 0.036)); } const ring = mesh(new THREE.TorusGeometry(0.047, 0.018, 10, 30), white); ring.rotation.x = PI / 2; ring.scale.y = 0.7; cuff.add(ring); g.add(cuff);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const bar = mesh(new THREE.CapsuleGeometry(0.0033, 0.042, 4, 8), white); bar.position.set(0, 0.092, s * 0.0415); bar.rotation.z = (i * PI) / 3; g.add(bar); }
  return g;
}

/** Red knitted scarf riding on the chest bone (children and mother). */
export function scarfMesh(R, r, H, colour, stripe) {
  const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.95, sheen: 0.8, sheenColor: col(colour).lerp(col('#fff'), 0.4) }); const m2 = std(stripe, { roughness: 0.95 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, r, 14, 40), m); ring.rotation.x = PI / 2 + 0.14; ring.scale.set(1.08, 1, 1); g.add(ring);
  const end = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.85, H * 0.088, 6, 14), m); end.position.set(R * 0.5, -H * 0.065, R * 0.98); end.rotation.set(-0.12, 0, 0.1); end.scale.z = 0.5; g.add(end);
  for (const k of [-0.035, -0.012]) { const s = new THREE.Mesh(new THREE.TorusGeometry(r * 0.87, r * 0.16, 8, 20), m2); s.rotation.x = PI / 2; s.scale.y = 0.55; s.position.set(R * 0.5 + 0.004, -H * 0.075 + k * H, R * 0.98 + 0.004); g.add(s); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export { shade };
