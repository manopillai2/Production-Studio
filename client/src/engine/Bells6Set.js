// "Ring Your Little Bells" Version 2 (episode 35): one snowy winter street from a golden afternoon to lavender dusk.
// West to east: the bell shop and its bell stand, a lane, a frozen stream with a footbridge, the star arch, the great tree.
// Used only by shots with setting.bells2 (Version 1 keeps BellsSet.js). +x east, +z south (toward the opening camera).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { halo, shade, rnd } from './GlowSet.js';
import { boughFir } from './Bells6Fir.js';
import { buildShop, SHOP } from './Bells6Shop.js';
import { buildLife } from './Bells6Life.js';

const { PI, sin, cos, min, max, abs, hypot, atan2, exp } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const clamp01 = (x) => min(1, max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
const velvet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, sheen: 0.45, sheenRoughness: 0.55, sheenColor: col(color).lerp(col('#ffffff'), 0.3), ...o });
const lacquer = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.75, clearcoatRoughness: 0.18, ...o });
const lit = (color, k = 1) => new THREE.MeshBasicMaterial({ color: col(color).multiplyScalar(k), toneMapped: false });
const metalGold = (o = {}) => new THREE.MeshPhysicalMaterial({ color: '#FFD47A', metalness: 0.92, roughness: 0.2, envMapIntensity: 2.1, emissive: col('#4a2e06'), emissiveIntensity: 0.55, clearcoat: 0.8, clearcoatRoughness: 0.15, envMapIntensity: 1.5, ...o });
const mesh = (g, m) => { const o = new THREE.Mesh(g, typeof m === 'string' ? std(m) : m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, m, r = 0.03) => mesh(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const ball = (r, m, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 24, 16), m); o.scale.set(sx, sy, sz); return o; };
const cyl = (rt, rb, h, m, seg = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const torus = (R, r, m, arc = PI * 2) => mesh(new THREE.TorusGeometry(R, r, 12, 40, arc), m);
const tube = (pts, r, m, seg = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 10, false), m);
const quiet = (o) => { o.traverse((m) => { m.castShadow = false; }); return o; };
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
// warm afternoon snow: cream with a faint peach glow, never grey
const snowMats = []; const SNOW = () => { const m = std('#F7F3EE', { roughness: 0.74, emissive: col('#3a2a24'), emissiveIntensity: 0.35 }); snowMats.push(m); return m; };

// ---------- layout (metres) ----------
export const L = {
  stand: { x: -7.3, z: -4.8, bar: 0.5, hooks: [-7.85, -7.3, -6.75] },
  shop: { x: -7.5, z: -6.0 }, stall: { x: -9.25, z: -4.95 }, forecourt: { x: -7.3, z: -3.6 },
  stream: { x: -3.6, w: 1.25 }, bridge: { x0: -4.45, x1: -2.75, z: -3.3, w: 0.95 },
  arch: { x: -0.6, z: -3.3, half: 1.15, h: 2.35 }, tree: { x: 1.6, z: -5.9, H: 4.6, R: 1.3 },
  lamps: [[-5.95, -4.95], [-4.85, -4.55]], snowman: [-11.6, -0.8],
};
export const STARS_AT = V(L.arch.x, L.arch.h + 0.1, L.arch.z);

// ---------- ground: snow field with a soft packed lane and a sunken frozen stream ----------
const streamDepth = (x) => { const d = abs(x - L.stream.x) / (L.stream.w / 2); return d >= 1.6 ? 0 : -0.22 * (1 - ease((d - 0.55) / 1.05)); };
function ground() {
  const axis = (lo, hi, a, b, fine, coarse) => { const out = []; for (let x = lo; x < a; x += coarse) out.push(x); for (let x = a; x < b; x += fine) out.push(x); for (let x = b; x <= hi + 1e-6; x += coarse) out.push(x); return out; };
  const xs = axis(-30, 30, -5.4, -1.8, 0.05, 0.5), zs = axis(-30, 20, -12, 6, 0.25, 0.8);
  const pos = new Float32Array(xs.length * zs.length * 3), colr = new Float32Array(pos.length), uv = new Float32Array(xs.length * zs.length * 2), idx = [];
  const base = col('#FBF7F1'), lane = col('#E9DCCF'), bank = col('#EAF0FA');
  zs.forEach((z, j) => xs.forEach((x, i) => {
    const k = j * xs.length + i; const h = streamDepth(x) + (sin(x * 1.3 + z * 0.7) + sin(x * 0.5 - z * 1.9)) * 0.006;
    pos.set([x, h - 0.002, z], k * 3); uv.set([x / 5, -z / 5], k * 2);
    const onLane = clamp01(1 - (abs(z - (-3.4)) - 0.75) / 0.45) * clamp01((x + 10) / 1) * clamp01((4.5 - x) / 1) * (abs(x - L.stream.x) < 1.1 ? 0 : 1);
    const c = base.clone().lerp(lane, onLane * 0.55).lerp(bank, clamp01(-h / 0.12) * 0.7); colr.set([c.r, c.g, c.b], k * 3);
    if (i && j) { const a = k - xs.length - 1, b = k - xs.length, c2 = k - 1; idx.push(a, c2, b, b, c2, k); }
  }));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const tex = canvasTex(1024, 1024, (c, w) => { c.fillStyle = '#F4F1EC'; c.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { const x = rnd(i, 1) * w, y = rnd(i, 2) * w, r = 5 + 30 * rnd(i, 3) ** 3; const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rnd(i, 4) > 0.5 ? 'rgba(255,255,255,0.75)' : 'rgba(214,206,214,0.35)'); gr.addColorStop(1, 'rgba(244,241,236,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 2200; i++) { c.fillStyle = '#ffffff'; c.fillRect(rnd(i, 7) * w, rnd(i, 8) * w, 2, 2); } }, [1, 1]);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, bumpMap: tex, bumpScale: 0.3, roughness: 0.86, emissive: col('#3a2a24'), emissiveIntensity: 0.3 }); snowMats.push(m);
  const o = mesh(g, m); o.castShadow = false;
  // the ice: a glossy ribbon in the bottom of the stream, with a few pale cracks
  const ice = new THREE.Mesh(new THREE.PlaneGeometry(L.stream.w * 0.62, 34), new THREE.MeshPhysicalMaterial({ color: '#BFD8EC', roughness: 0.12, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4,
    map: canvasTex(128, 1024, (c, w, h) => { c.fillStyle = '#C9DDEE'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { c.beginPath(); let x = rnd(i, 1) * w, y = rnd(i, 2) * h; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd(i, k + 3) - 0.5) * 40; y += 10 + rnd(i, k + 9) * 26; c.lineTo(x, y); } c.stroke(); } }) }));
  ice.rotation.x = -PI / 2; ice.position.set(L.stream.x, -0.205, -8); ice.receiveShadow = true;
  const grp = new THREE.Group(); grp.add(o, ice); return grp;
}

// ---------- buildings ----------
const glassTex = (() => { let t; return () => (t ||= canvasTex(128, 160, (c) => { const gr = c.createRadialGradient(64, 70, 6, 64, 90, 120); gr.addColorStop(0, '#FFF3C4'); gr.addColorStop(0.55, '#FFC66A'); gr.addColorStop(1, '#C96F35'); c.fillStyle = gr; c.fillRect(0, 0, 128, 160); c.fillStyle = 'rgba(150,60,40,0.5)'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(46, 30, 14, 160); c.lineTo(0, 160); c.fill(); c.beginPath(); c.moveTo(128, 0); c.quadraticCurveTo(82, 30, 114, 160); c.lineTo(128, 160); c.fill(); })); })();
const windowMats = [];
function glassMat() { const m = new THREE.MeshBasicMaterial({ map: glassTex(), toneMapped: false, color: col('#ffffff') }); windowMats.push(m); return m; }
function windowFrame(w, h, trim) {
  const g = new THREE.Group(); const m = std(trim, { roughness: 0.6 });
  g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat()));
  for (const [x, y, bw, bh] of [[0, h / 2, w + 0.08, 0.06], [0, -h / 2, w + 0.08, 0.06], [-w / 2, 0, 0.06, h], [w / 2, 0, 0.06, h], [0, 0, 0.025, h], [0, h * 0.08, w, 0.025]]) g.add(at(box(bw, bh, 0.05, m, 0.012), x, y, 0.02));
  g.add(at(box(w + 0.18, 0.07, 0.13, SNOW(), 0.035), 0, -h / 2 - 0.03, 0.055));
  return g;
}
function wreath(r = 0.15) { const g = new THREE.Group(); const leaf = velvet('#2B7A4B'); g.add(torus(r, r * 0.3, leaf)); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; g.add(at(ball(r * 0.12, lacquer(i % 3 ? '#D9283F' : '#F4C04A')), cos(a) * r, sin(a) * r, r * 0.28)); } const bow = velvet('#C8203A'); for (const s of [-1, 1]) { const b = ball(r * 0.26, bow, 1.5, 0.8, 0.5); at(b, s * r * 0.28, -r, r * 0.34); b.rotation.z = s * 0.5; g.add(b); } return g; }
function icicles(w, y, z, n) { const m = new THREE.MeshStandardMaterial({ color: '#F2F7FF', roughness: 0.2, metalness: 0.1, emissive: '#4a4a5a' }); const geo = new THREE.ConeGeometry(0.016, 1, 6); geo.rotateX(PI); geo.translate(0, -0.5, 0); const im = new THREE.InstancedMesh(geo, m, n); const q = new THREE.Matrix4(); for (let i = 0; i < n; i++) { q.compose(V(-w / 2 + (i + 0.5) * (w / n), y, z), new THREE.Quaternion(), V(1, 0.04 + 0.11 * rnd(i, 21) ** 2, 1)); im.setMatrixAt(i, q); } return im; }
function gable(w, d, rise, roofColor, wallMat) {
  const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(0, rise); sh.lineTo(w / 2, 0); sh.closePath();
  const face = mesh(new THREE.ExtrudeGeometry(sh, { depth: d - 0.1, bevelEnabled: false }), wallMat); face.position.z = -d / 2 + 0.05; g.add(face);
  const len = hypot(w / 2, rise) + 0.22; const a = atan2(rise, w / 2);
  for (const s of [-1, 1]) {
    const slab = box(len, 0.08, d + 0.28, std(roofColor), 0.03); at(slab, s * (w / 4 + 0.05), rise / 2 + 0.01, 0); slab.rotation.z = -s * a; g.add(slab);
    const snow = box(len * 0.99, 0.14, d + 0.34, SNOW(), 0.066); at(snow, s * (w / 4 + 0.06) + s * sin(a) * 0.075, rise / 2 + cos(a) * 0.09 + 0.02, 0); snow.rotation.z = -s * a; g.add(snow);
  }
  const ridge = cyl(0.1, 0.1, d + 0.3, SNOW(), 14); ridge.rotation.x = PI / 2; g.add(at(ridge, 0, rise + 0.11, 0));
  return g;
}
function chimney() { const g = new THREE.Group(); g.add(at(box(0.3, 0.6, 0.3, std('#A0563E'), 0.03), 0, 0.3, 0), at(box(0.38, 0.09, 0.38, std('#74382C'), 0.02), 0, 0.62, 0), at(ball(0.17, SNOW(), 1.2, 0.5, 1.2), 0, 0.69, 0)); return g; }
function cottage({ w = 2, h = 1.6, d = 1.4, wall = '#C9795A', roof = '#7A3440', trim = '#FFF0D6', rise = 0.95, seed = 1, door = true }) {
  const g = new THREE.Group(); const wm = velvet(wall, { sheen: 0.2 });
  g.add(at(box(w, h, d, wm, 0.05), 0, h / 2, 0), at(box(w + 0.08, 0.26, d + 0.08, std('#A39A9A'), 0.05), 0, 0.13, 0));
  for (const s of [-1, 1]) g.add(at(box(0.09, h, 0.09, std(trim), 0.02), s * (w / 2), h / 2, d / 2));
  const r = gable(w, d, rise, roof, wm); r.position.y = h; g.add(r, icicles(w, h + 0.02, d / 2 + 0.14, 14));
  const c = chimney(); c.position.set((rnd(seed, 3) > 0.5 ? 1 : -1) * w * 0.28, h + rise * 0.28, -d * 0.1); g.add(c);
  const dx = door ? (rnd(seed, 5) - 0.5) * 0.3 + w * 0.22 : 9;
  for (const x of door ? [-w * 0.23] : [-w * 0.25, w * 0.25]) { const q = windowFrame(0.44, 0.52, trim); q.position.set(x, h * 0.55, d / 2 + 0.02); g.add(q); }
  if (door) { g.add(at(box(0.5, 1.0, 0.07, std('#6E3B2A'), 0.03), dx, 0.55, d / 2 + 0.02)); const wr = wreath(0.11); wr.position.set(dx, 0.8, d / 2 + 0.08); g.add(wr, at(box(0.7, 0.07, 0.25, SNOW(), 0.03), dx, 0.06, d / 2 + 0.12)); }
  return g;
}

// ---------- the bell shop (front face at local z = 0, facing south) ----------
function bellShop(swingers) {
  const g = new THREE.Group(); const wm = velvet('#E6B26A', { sheen: 0.25 }), trim = std('#FFF4E2', { roughness: 0.6 }), wood = std('#7E4A2C'), green = std('#2F6E5A');
  const W = 4.0, H = 2.45, D = 1.6;
  g.add(at(box(W, H, D, wm, 0.05), 0, H / 2, -D / 2), at(box(W + 0.1, 0.3, D + 0.1, std('#A39A9A'), 0.05), 0, 0.15, -D / 2));
  for (const x of [-W / 2, W / 2]) g.add(at(box(0.12, H, 0.12, trim, 0.02), x, H / 2, 0.01));
  // big bay window full of hanging golden bells, warm inside
  const win = { x: 0.95, w: 1.6, y: 1.12, h: 1.1 };
  g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(win.w, win.h), glassMat()), win.x, win.y, 0.005));
  for (const [x, y, bw, bh] of [[win.x, win.y + win.h / 2, win.w + 0.12, 0.08], [win.x, win.y - win.h / 2, win.w + 0.14, 0.09], [win.x - win.w / 2, win.y, 0.08, win.h], [win.x + win.w / 2, win.y, 0.08, win.h], [win.x, win.y, 0.03, win.h]]) g.add(at(box(bw, bh, 0.09, green, 0.02), x, y, 0.04));
  g.add(at(box(win.w + 0.3, 0.08, 0.26, SNOW(), 0.04), win.x, win.y - win.h / 2 - 0.02, 0.12));
  const rail = cyl(0.01, 0.01, win.w - 0.1, std('#5A3826'), 10); rail.rotation.z = PI / 2; g.add(at(rail, win.x, win.y + 0.36, 0.06));
  for (let i = 0; i < 7; i++) { const b = handbell(['high', 'mid', 'low'][i % 3], { plain: true }); b.scale.setScalar(0.85 + 0.25 * rnd(i, 4)); const x = win.x - win.w / 2 + 0.16 + i * ((win.w - 0.32) / 6); const y = win.y + 0.36 - 0.03 - 0.12 * (i % 2); g.add(at(tube([[x, win.y + 0.36, 0.06], [x, y + 0.05, 0.07]], 0.003, std('#C8203A'), 4)), at(b, x, y - 0.02, 0.07)); swingers.push({ o: b, seed: i, amp: 0.05 }); }
  // the door with a wreath, steps
  const dx = -0.85; g.add(at(box(0.86, 1.72, 0.08, green, 0.03), dx, 0.86 + 0.06, 0.03), at(new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), glassMat()), dx, 1.35, 0.08), at(ball(0.035, metalGold()), dx + 0.3, 0.9, 0.1));
  for (const [x, y, bw, bh] of [[dx, 1.83, 1.0, 0.1], [dx - 0.48, 0.92, 0.08, 1.8], [dx + 0.48, 0.92, 0.08, 1.8]]) g.add(at(box(bw, bh, 0.12, trim, 0.02), x, y, 0.05));
  const wr = wreath(0.16); wr.position.set(dx, 1.12, 0.12); g.add(wr);
  g.add(at(box(1.1, 0.07, 0.4, SNOW(), 0.03), dx, 0.035, 0.24));
  // striped cranberry and cream awning over the window
  for (let i = 0; i < 9; i++) { const m = velvet(i % 2 ? '#FFF1D6' : '#B5283D'); const s = box(0.2, 0.05, 0.52, m, 0.02); at(s, win.x - 0.8 + i * 0.2, 1.9, 0.18); s.rotation.x = 0.42; g.add(s); const sc = cyl(0.1, 0.1, 0.03, m, 18); sc.rotation.x = PI / 2; at(sc, win.x - 0.8 + i * 0.2, 1.77, 0.41); g.add(sc); }
  g.add(at(box(1.9, 0.1, 0.34, SNOW(), 0.05), win.x, 2.02, 0.1));
  // painted sign board above the door: three bells
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.34), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(780, 204, (c) => { c.fillStyle = '#2F6E5A'; c.beginPath(); c.roundRect(4, 4, 772, 196, 40); c.fill(); c.lineWidth = 10; c.strokeStyle = '#F4C04A'; c.stroke();
    for (const [x, colr] of [[250, '#E0394E'], [390, '#3A7BD5'], [530, '#3E9B5A']]) { c.fillStyle = '#F4C04A'; c.strokeStyle = '#7A5200'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 46, 150); c.quadraticCurveTo(x - 30, 136, x - 28, 92); c.quadraticCurveTo(x - 24, 50, x, 48); c.quadraticCurveTo(x + 24, 50, x + 28, 92); c.quadraticCurveTo(x + 30, 136, x + 46, 150); c.closePath(); c.fill(); c.stroke(); c.fillStyle = colr; c.fillRect(x - 7, 16, 14, 34); c.beginPath(); c.arc(x, 16, 11, 0, 7); c.fill(); c.fillStyle = '#7A5200'; c.beginPath(); c.arc(x, 162, 10, 0, 7); c.fill(); } }) }));
  g.add(at(sign, dx + 0.05, 2.16, 0.06));
  // garland with small warm bulbs along the eave
  const garland = []; for (let i = 0; i <= 30; i++) { const k = i / 30; garland.push([-W / 2 + 0.1 + k * (W - 0.2), H - 0.08 - 0.08 * abs(sin(k * PI * 5)), 0.1]); }
  g.add(tube(garland, 0.045, velvet('#24684A'), 120));
  garland.forEach(([x, y, z], i) => { if (i % 2) return; g.add(at(ball(0.022, lit('#FFD982', 1.1)), x, y - 0.05, z + 0.04)); });
  const r = gable(W, D, 1.05, '#6A3A5A', wm); r.position.set(0, H, -D / 2); g.add(r, at(icicles(W - 0.2, H, 0.14, 26), 0, 0, 0));
  const ch = chimney(); ch.position.set(1.2, H + 0.4, -1.0); g.add(ch);
  // a big brass bell sign on a bracket, swinging gently in the breeze
  const arm = new THREE.Group(); arm.add(at(box(0.62, 0.045, 0.045, std('#2B2B33', { metalness: 0.5, roughness: 0.4 }), 0.01), 0.31, 0, 0), at(tube([[0, -0.25, 0], [0.18, -0.06, 0], [0.55, -0.02, 0]], 0.012, std('#2B2B33', { metalness: 0.5, roughness: 0.4 }), 12)));
  const big = handbell('mid', { plain: true }); big.scale.setScalar(2.4); big.rotation.z = PI; const hang = new THREE.Group(); hang.position.set(0.52, -0.02, 0); const inner = new THREE.Group(); inner.add(at(big, 0, -0.06, 0)); big.rotation.z = 0; inner.add(at(tube([[0, 0, 0], [0, -0.06, 0]], 0.006, std('#2B2B33'), 4))); hang.add(inner); arm.add(hang);
  // the bell hangs mouth down: rebuild so its handle points up
  big.position.y = -0.2; arm.position.set(W / 2 - 0.02, 2.6, 0.06); g.add(arm); swingers.push({ o: inner, seed: 9, amp: 0.06, axis: 'z' });
  const glow = new THREE.PointLight('#FFC266', 1.6, 3.4, 1.6); glow.position.set(win.x, 1.15, 0.7); g.add(glow);
  return g;
}

// ---------- the bell stand where the three bells wait ----------
function bellStand() {
  const g = new THREE.Group(); const wood = std('#8A5232', { roughness: 0.7 }), dark = std('#5E3420');
  const bar = L.stand.bar; const span = 1.7;
  for (const s of [-1, 1]) { const leg = box(0.07, bar + 0.16, 0.07, wood, 0.015); leg.position.set(s * span / 2, (bar + 0.16) / 2, 0); g.add(leg); const foot = box(0.07, 0.06, 0.5, dark, 0.02); foot.position.set(s * span / 2, 0.03, 0); g.add(foot); }
  const top = cyl(0.03, 0.03, span + 0.12, wood, 14); top.rotation.z = PI / 2; g.add(at(top, 0, bar + 0.06, 0));
  // a little snowy canopy with a cream and green trim
  for (let i = 0; i < 8; i++) { const m = velvet(i % 2 ? '#FFF1D6' : '#2F6E5A'); const s = box(span / 8 + 0.004, 0.035, 0.42, m, 0.012); at(s, -span / 2 + (i + 0.5) * span / 8, bar + 0.62, 0.0); s.rotation.x = 0.25; g.add(s); }
  for (const s of [-1, 1]) g.add(at(box(0.05, 0.56, 0.05, wood, 0.012), s * span / 2, bar + 0.36, -0.05));
  g.add(at(box(span + 0.2, 0.09, 0.46, SNOW(), 0.045), 0, bar + 0.7, -0.04));
  // a small wooden tag on each side post with the three colours
  for (const [x, c] of []) { const tag = box(0.12, 0.08, 0.02, std('#F7E8CC'), 0.01); tag.position.set(x, bar - 0.12, 0.03); g.add(tag); g.add(at(box(0.05, 0.05, 0.01, std(c), 0.01), x, bar - 0.12, 0.045)); }
  return g;
}

// ---------- lamps, fence, snowman, firs ----------
function lamp(h = 1.9) {
  const g = new THREE.Group(); const iron = std('#2E3A4A', { metalness: 0.5, roughness: 0.45 });
  const glassM = new THREE.MeshBasicMaterial({ color: col('#6E5A44'), toneMapped: false });
  g.add(at(cyl(0.09, 0.13, 0.12, iron), 0, 0.06, 0), at(cyl(0.028, 0.04, h, iron), 0, h / 2, 0), at(mesh(new THREE.SphereGeometry(0.11, 20, 14), glassM), 0, h + 0.08, 0), at(mesh(new THREE.ConeGeometry(0.19, 0.13, 6), iron), 0, h + 0.23, 0), at(ball(0.085, SNOW(), 1.5, 0.5, 1.5), 0, h + 0.31, 0));
  const hl = at(halo('#FFD27A', 0.9, 0), 0, h + 0.08, 0.05); g.add(hl);
  const wr = torus(0.09, 0.028, velvet('#2B7A4B')); wr.position.set(0, h - 0.18, 0.05); g.add(wr, at(ball(0.035, velvet('#C8203A'), 1.4, 0.8, 0.6), 0, h - 0.28, 0.07));
  const light = new THREE.PointLight('#FFC77A', 0, 4.2, 1.6); light.position.set(0, h + 0.05, 0.1); g.add(light);
  const pool = poolMesh(2.4, 2.0, '#FFB45C', 0); pool.position.set(0, 0.016, 0.2); g.add(pool);
  g.userData.set = (k) => { glassM.color.set('#6E5A44').lerp(col('#FFE6A8'), k); hl.material.opacity = 0.6 * k; light.intensity = 1.8 * k; pool.material.opacity = 0.32 * k; };
  return g;
}
function poolMesh(w, d, color, o) { const q = halo(color, 1, o); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: q.material.map, color, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.rotation.x = -PI / 2; return m; }
function fence(n, gap = 0.2) { const g = new THREE.Group(); const m = std('#8A5A3C'); for (let i = 0; i < n; i++) { g.add(at(box(0.06, 0.4, 0.035, m, 0.012), i * gap, 0.2, 0), at(ball(0.043, SNOW(), 1, 0.7, 0.8), i * gap, 0.41, 0)); } for (const y of [0.15, 0.3]) g.add(at(box((n - 1) * gap, 0.04, 0.025, m, 0.008), ((n - 1) * gap) / 2, y, -0.025)); return g; }
function snowman() {
  const g = new THREE.Group(); const s = SNOW();
  g.add(at(ball(0.3, s), 0, 0.27, 0), at(ball(0.22, s), 0, 0.67, 0), at(ball(0.16, s), 0, 0.98, 0));
  const nose = mesh(new THREE.ConeGeometry(0.03, 0.13, 10), std('#F07A2A')); nose.rotation.x = PI / 2; g.add(at(nose, 0, 0.98, 0.2));
  for (const x of [-0.055, 0.055]) g.add(at(ball(0.017, std('#2A2420')), x, 1.03, 0.14));
  for (let i = 0; i < 3; i++) g.add(at(ball(0.02, std('#2A2420')), 0, 0.58 + i * 0.09, 0.21 - abs(i - 1) * 0.01));
  const sc = torus(0.15, 0.04, velvet('#E0394E')); sc.rotation.x = PI / 2; g.add(at(sc, 0, 0.84, 0));
  g.add(at(cyl(0.12, 0.12, 0.02, std('#2A2420')), 0, 1.12, 0), at(cyl(0.08, 0.085, 0.16, std('#2A2420')), 0, 1.2, 0));
  for (const s2 of [-1, 1]) { const arm = tube([[s2 * 0.2, 0.7, 0], [s2 * 0.38, 0.82, 0.02], [s2 * 0.48, 0.92, 0.03]], 0.012, std('#6A4228'), 8); g.add(arm); }
  return g;
}
function tierGeometry(R, H, seed, lobes = 11) {
  const geo = new THREE.ConeGeometry(R, H, 44, 6, true); const p = geo.attributes.position; const v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = clamp01(0.5 - v.y / H); const a = atan2(v.x, v.z); const wave = 1 + 0.17 * k * k * sin(a * lobes + seed); const droop = -0.12 * H * k * k * (0.6 + 0.4 * sin(a * lobes + seed)); const bulge = 1 + 0.18 * sin(PI * k); v.x *= wave * bulge; v.z *= wave * bulge; v.y += droop; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); return geo;
}
/** Three near shapes and two far ones, built once and copied (instanced meshes share their geometry). */
let FIRS;
function fir(h, color, seed) {
  FIRS ||= { near: [0, 1, 2].map((i) => boughFir({ H: 2.4, R: 0.7, y0: 0.34, tiers: 18, most: 15, least: 6, step: 0.095, leaf: 0.15, seed: 11 + i * 7 }).group), far: [0, 1].map((i) => boughFir({ H: 2.4, R: 0.72, y0: 0.34, tiers: 11, most: 11, least: 5, step: 0.17, leaf: 0.25, seed: 41 + i * 7, snow: 1.2 }).group) };
  const list = color === 'near' ? FIRS.near : FIRS.far; const g = new THREE.Group(); const f = list[Math.abs(Math.round(seed)) % list.length].clone();
  f.scale.setScalar(h / 2.4); f.rotation.y = seed * 2.2; if (color !== 'near') f.traverse((o) => { o.castShadow = false; }); g.add(f); return g;
}
function gift(w, c, r) { const g = new THREE.Group(); const m = lacquer(c), rb = velvet(r); g.add(at(box(w, w * 0.82, w, m, 0.02), 0, w * 0.41, 0), at(box(w * 1.02, w * 0.84, w * 0.16, rb, 0.01), 0, w * 0.41, 0), at(box(w * 0.16, w * 0.84, w * 1.02, rb, 0.01), 0, w * 0.41, 0)); for (const s of [-1, 1]) { const l = torus(w * 0.14, w * 0.05, rb); at(l, s * w * 0.13, w * 0.9, 0); l.rotation.y = s * 0.5; g.add(l); } return g; }

// ---------- footbridge (deck level with the lane; the stream is sunken below it) ----------
function footbridge() {
  const g = new THREE.Group(); const B = L.bridge; const len = B.x1 - B.x0; const wood = std('#9A6038', { roughness: 0.7 }), dark = std('#6A3E24');
  for (let i = 0; i < 12; i++) g.add(at(box(len / 12 - 0.012, 0.03, B.w, i % 2 ? wood : std('#A86A40', { roughness: 0.7 }), 0.008), B.x0 + (i + 0.5) * len / 12, -0.002, 0));
  for (const s of [-1, 1]) {
    const z = s * (B.w / 2 + 0.03);
    for (let i = 0; i <= 4; i++) g.add(at(box(0.06, 0.5, 0.06, dark, 0.012), B.x0 + i * len / 4, 0.24, z));
    g.add(tube([[B.x0, 0.47, z], [B.x0 + len / 2, 0.5, z], [B.x1, 0.47, z]], 0.028, wood, 24));
    g.add(at(box(len, 0.035, 0.035, wood, 0.01), B.x0 + len / 2, 0.22, z));
    for (let i = 0; i <= 4; i++) g.add(at(ball(0.045, SNOW(), 1, 0.6, 1), B.x0 + i * len / 4, 0.51, z));
    const garl = []; for (let i = 0; i <= 16; i++) { const k = i / 16; garl.push([B.x0 + k * len, 0.45 - 0.06 * abs(sin(k * PI * 4)), z + s * 0.03]); } g.add(tube(garl, 0.025, velvet('#2B7A4B'), 60));
    for (let i = 1; i < 4; i++) g.add(at(ball(0.03, lacquer('#D9283F')), B.x0 + i * len / 4, 0.42, z + s * 0.05));
  }
  // beams under the deck down to the stream banks
  for (const x of [B.x0 + 0.15, B.x1 - 0.15]) g.add(at(box(0.12, 0.3, B.w + 0.1, dark, 0.02), x, -0.16, 0));
  g.position.z = B.z; return g;
}

// ---------- the star arch: nine star lanterns that wake from the centre outward ----------
function starArch() {
  const g = new THREE.Group(); const A = L.arch; const wood = std('#7A4A2C', { roughness: 0.7 }); const lanterns = [];
  for (const s of [-1, 1]) { g.add(at(box(0.12, A.h - 0.35, 0.12, wood, 0.02), 0, (A.h - 0.35) / 2, s * A.half)); g.add(at(ball(0.07, SNOW(), 1.2, 0.6, 1.2), 0, A.h - 0.33, s * A.half)); }
  const pts = []; for (let i = 0; i <= 24; i++) { const a = PI * (i / 24); pts.push([0, A.h - 0.35 + sin(a) * 0.38, -cos(a) * A.half]); }
  g.add(tube(pts, 0.05, wood, 60), tube(pts.map(([x, y, z]) => [x + 0.02, y + 0.06, z]), 0.055, velvet('#2B7A4B'), 60));
  const starShape = (r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5; const k = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](cos(a) * k, sin(a) * k); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: r * 0.3, bevelEnabled: true, bevelSize: r * 0.12, bevelThickness: r * 0.12, bevelSegments: 2 }); };
  for (let i = 0; i < 9; i++) {
    const a = PI * (0.1 + 0.8 * (i / 8)); const y = A.h - 0.35 + sin(a) * 0.38 - 0.2 - (i === 4 ? 0 : 0.06 * rnd(i, 3)); const z = -cos(a) * A.half;
    const m = new THREE.MeshStandardMaterial({ color: '#C9A050', roughness: 0.35, metalness: 0.4, emissive: col('#FFD36A'), emissiveIntensity: 0 });
    const st = mesh(starShape(i === 4 ? 0.13 : 0.085), m); st.rotation.y = -PI / 2; st.castShadow = false;
    const hang = new THREE.Group(); hang.position.set(0, A.h - 0.35 + sin(a) * 0.38 - 0.02, z); hang.add(at(tube([[0, 0, 0], [0, y - (A.h - 0.35 + sin(a) * 0.38 - 0.02) + 0.1, 0]], 0.004, std('#5A3826'), 4)), at(st, 0, y - (A.h - 0.35 + sin(a) * 0.38 - 0.02), 0));
    const h = halo('#FFE29A', 0.5, 0); h.position.set(-0.05, y - (A.h - 0.35 + sin(a) * 0.38 - 0.02), 0); hang.add(h); g.add(hang);
    lanterns.push({ m, h, hang, order: abs(i - 4) });
  }
  const light = new THREE.PointLight('#FFD78A', 0, 4.5, 1.6); light.position.set(0.6, A.h - 0.4, 0); g.add(light);
  g.position.set(A.x, 0, A.z);
  g.userData = { lanterns, set: (k, t) => { let sum = 0; for (const l of lanterns) { const e = ease((k * 5.2 - l.order) / 1.2); sum += e; l.m.emissiveIntensity = 1.6 * e * (0.94 + 0.06 * sin(t * 1.9 + l.order)); l.h.material.opacity = 0.55 * e; } light.intensity = 0.28 * sum; } };
  return g;
}

// ---------- the great tree: layered drooping branches, baubles in the friends' colours, a ribbon that fills with light, the star ----------
export const TREE_COLOURS = { leo: '#E0394E', girl: '#3A7BD5', boy: '#3E9B5A' };
function greatTree(swingers) {
  const T = L.tree; const g = new THREE.Group(); const H = T.H;
  const crown = boughFir({ H: H + 0.04, R: T.R * 1.04, y0: 0.42, tiers: 26, most: 24, least: 8, step: 0.095, leaf: 0.165, seed: 23, snow: 0.85 }); g.add(crown.group);
  const M = new THREE.Matrix4();
  const rAt = (y) => crown.radius(y) * 0.97 + 0.09;
  // baubles: three colours, each can wake on its own
  const baubles = {}; const geo = new THREE.SphereGeometry(0.058, 18, 12);
  Object.entries(TREE_COLOURS).forEach(([who, c], n) => {
    const m = new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.55, roughness: 0.22, clearcoat: 0.8, emissive: col(c), emissiveIntensity: 0 });
    const cnt = 18; const ib = new THREE.InstancedMesh(geo, m, cnt); const halos = [];
    for (let i = 0; i < cnt; i++) { const y = 0.75 + (H - 1.6) * ((i + 0.5 * n / 3 + 0.3 * rnd(i, n + 20)) / cnt); const a = i * 2.39996 + n * 2.1; const r = rAt(y) - 0.04; M.compose(V(sin(a) * r, y - 0.05, cos(a) * r), new THREE.Quaternion(), V(1, 1, 1)); ib.setMatrixAt(i, M); const h = halo(c, 0.32, 0); h.position.set(sin(a) * (r + 0.05), y - 0.05, cos(a) * (r + 0.05)); g.add(h); halos.push(h); }
    g.add(ib); baubles[who] = { m, halos };
  });
  // twelve small golden bells that sway
  for (let i = 0; i < 12; i++) { const y = 0.9 + (H - 1.9) * (i / 11); const a = i * 1.7 + 0.6; const r = rAt(y) - 0.02; const b = handbell(['high', 'mid', 'low'][i % 3], { plain: true }); b.scale.setScalar(0.62); const hang = new THREE.Group(); hang.position.set(sin(a) * r, y, cos(a) * r); hang.add(at(b, 0, -0.07, 0)); g.add(hang); swingers.push({ o: hang, seed: i + 30, amp: 0.07 }); }
  // the ribbon: a cream-gold spiral; a glowing copy fills from the bottom up
  const spiral = []; const turns = 3.2; for (let i = 0; i <= 160; i++) { const k = i / 160; const y = 0.7 + k * (H - 1.35); const a = k * turns * PI * 2 + 0.4; const r = rAt(y) + 0.015; spiral.push([sin(a) * r, y, cos(a) * r]); }
  g.add(tube(spiral, 0.03, velvet('#F3DDA8', { sheen: 0.8, sheenColor: col('#fff4d0') }), 400));
  const glowGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral.map((p) => V(p[0] * 1.012, p[1], p[2] * 1.012))), 400, 0.034, 8, false);
  const glowM = new THREE.MeshBasicMaterial({ color: col('#FFE7A6').multiplyScalar(1.4), toneMapped: false, transparent: true, opacity: 0.95 }); const ribbonGlow = new THREE.Mesh(glowGeo, glowM); ribbonGlow.geometry.setDrawRange(0, 0); g.add(ribbonGlow);
  const total = glowGeo.index.count;
  // the topper: a bevelled golden star with a glowing core
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5; const r = i % 2 ? 0.11 : 0.26; s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } s.closePath();
  const starM = new THREE.MeshPhysicalMaterial({ color: '#E8B64C', metalness: 0.85, roughness: 0.25, clearcoat: 0.7, emissive: col('#FFD76A'), emissiveIntensity: 0 });
  const star = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), starM); star.position.set(0, H + 0.12, -0.035); star.castShadow = false; g.add(star);
  const starHalo = at(halo('#FFE9A0', 1.6, 0), 0, H + 0.12, 0.12); g.add(starHalo);
  const light = new THREE.PointLight('#FFD9A0', 0, 7.5, 1.3); light.position.set(0, 1.9, 1.8); g.add(light);
  // presents and a snowy skirt
  g.add(at(mesh(new THREE.CylinderGeometry(T.R * 0.95, T.R * 1.05, 0.06, 40), SNOW()), 0, 0.03, 0));
  for (const [x, z, w, c, r] of [[-0.95, 0.75, 0.34, '#C8203A', '#F4C04A'], [-0.45, 1.05, 0.26, '#3A7BD5', '#FFF0D6'], [0.55, 1.0, 0.3, '#3E9B5A', '#F4C04A'], [1.0, 0.6, 0.22, '#E9A23B', '#C8203A'], [0.1, 1.15, 0.2, '#8A5AC8', '#FFF0D6']]) { const q = gift(w, c, r); q.position.set(x, 0, z); q.rotation.y = x * 0.8; g.add(q); }
  g.position.set(T.x, 0, T.z);
  g.userData.set = ({ red = 0, blue = 0, green = 0, ribbon = 0, star: k = 0 }, t) => {
    const lv = { leo: red, girl: blue, boy: green }; let sum = 0;
    for (const [who, b] of Object.entries(baubles)) { const v = lv[who]; sum += v; b.m.emissiveIntensity = 0.85 * v; b.halos.forEach((h, i) => { h.material.opacity = 0.42 * v * (0.85 + 0.15 * sin(t * 1.9 + i * 1.3)); }); }
    ribbonGlow.geometry.setDrawRange(0, Math.floor(total * clamp01(ribbon) / 3) * 3); glowM.opacity = 0.9 * min(1, ribbon * 4);
    starM.emissiveIntensity = 2.2 * k; starHalo.material.opacity = 0.8 * k; starHalo.scale.setScalar(1.0 + 0.9 * k);
    light.intensity = sum * 0.5 + ribbon * 0.9 + k * 2.6;
  };
  return g;
}

// ---------- sky: afternoon, sunset and dusk domes blended by song time ----------
function skyDome(stops, r = 34) { return new THREE.Mesh(new THREE.SphereGeometry(r, 48, 28), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, fog: false, transparent: true, depthWrite: false, map: canvasTex(64, 512, (c) => { const gr = c.createLinearGradient(0, 0, 0, 512); for (const [k, v] of stops) gr.addColorStop(k, v); c.fillStyle = gr; c.fillRect(0, 0, 64, 512); }) })); }

export function village() {
  const g = new THREE.Group(); const swingers = []; const set5 = {};
  g.add(ground());
  const afternoon = skyDome([[0, '#8DB8DE'], [0.28, '#B9D2E2'], [0.42, '#FFE6CC'], [0.49, '#FFD9AE'], [0.52, '#FFC98A'], [1, '#F1C09A']]); afternoon.renderOrder = -4; g.add(afternoon);
  const sunset = skyDome([[0, '#7C78B0'], [0.3, '#C792B4'], [0.43, '#F7A99A'], [0.49, '#FFC08A'], [0.52, '#FFAA78'], [1, '#D99A8A']], 33.9); sunset.renderOrder = -3; g.add(sunset);
  const dusk = skyDome([[0, '#3A3A7A'], [0.28, '#6A5A9E'], [0.42, '#C79AB8'], [0.49, '#F7C2A0'], [0.52, '#F7C2A0'], [1, '#C8A0B8']], 33.8); dusk.renderOrder = -2; g.add(dusk);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40), new THREE.MeshBasicMaterial({ color: col('#FFE7B0').multiplyScalar(1.3), toneMapped: false, fog: false, transparent: true })); sun.position.set(-30, 4.5, 10); sun.lookAt(0, 1, 0); g.add(sun); const sunHalo = halo('#FFD49A', 9, 0.55); sunHalo.position.copy(sun.position).multiplyScalar(0.99); g.add(sunHalo);
  const starN = 380; const sp = new Float32Array(starN * 3); for (let i = 0; i < starN; i++) { const a = PI * 2 * rnd(i, 61); const el = 0.12 + 1.0 * rnd(i, 63); const R = 32; sp.set([sin(a) * cos(el) * R, sin(el) * R, cos(a) * cos(el) * R], i * 3); }
  const dot = canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const skyStars = new THREE.Points(sg, new THREE.PointsMaterial({ map: dot, size: 0.22, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false })); skyStars.frustumCulled = false; g.add(skyStars);
  // hills and the far village
  const hill = std('#E9E6F0', { emissive: col('#2a2433'), emissiveIntensity: 0.4 }); snowMats.push(hill); for (const [x, z, s] of [[-14, -20, 6], [-3, -24, 8], [9, -21, 7], [19, -11, 5], [-20, -8, 5.5], [2, -30, 10]]) g.add(quiet(at(ball(s, hill, 1.6, 0.34, 1), x, -0.25, z)));
  // ---- the V4 town: six house types, new trees, plaza dressing, bunting (all warm) ----
  const hx = { snowMats, windowMats };
  const life = buildLife({ std, velvet, lacquer, lit, metalGold, mesh, at, box, ball, cyl, torus, tube, quiet, canvasTex, SNOW, halo, rnd, V, col, PI, sin, cos, min, max, abs, clamp01, ease, gable, icicles, chimney, wreath, windowFrame, cottage });
  const place = (o, x, z, ry = 0, s = 1) => { o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); g.add(o); return o; };
  const H = life.houses;
  const back = [[H.pastel({ wall: '#F2B8C6' }), -13.2, -9.4, 0.12], [H.timber(), -2.9, -10.2, 0], [H.bakery(), 0.2, -9.6, -0.08], [H.stepped({ wall: '#9CC4D8' }), 4.6, -9.2, -0.15], [H.turret(), 8.2, -8.6, -0.45], [H.pastel({ wall: '#CFE3B8', roof: '#7A4A5A', w: 2.2 }), -16.5, -6.6, 0.55], [H.stepped({ wall: '#F4C98A' }), 11.6, -5.4, -0.85]];
  for (const [o, x, z, ry] of back) quiet(place(o, x, z, ry));
  const chapel = place(H.chapel(), 9.5, -12.5, -0.25, 1.1); quiet(chapel);
  for (const [o, x, z, ry] of [[H.timber(), -9.0, 3.5, PI], [H.pastel({ wall: '#F6D9A8', roof: '#7A3440' }), -4.2, 3.9, PI + 0.1], [H.stepped({ wall: '#E8A8A0' }), -0.7, 3.6, PI - 0.12], [H.bakery(), 3.4, 3.8, PI + 0.06], [H.pastel({ wall: '#B8D8E8', roof: '#4A5A7A' }), -13.4, 3.2, PI - 0.1]]) quiet(place(o, x, z, ry));
  for (let i = 0; i < 34; i++) { if (i % 5 === 2) continue; const a = PI * 2 * (i / 34) + (rnd(i, 9) - 0.5) * 0.14; const r = 13 + 4 * rnd(i, 11); const kind = i % 5 === 0 ? 'birch' : i % 7 === 0 ? 'cherry' : 'fir'; const p = kind === 'fir' ? fir(2 + 2 * rnd(i, 13), 'far', i) : life.trees[kind](kind === 'birch' ? 4 + rnd(i, 2) : 3.2, i + 1); p.position.set(-3 + sin(a) * r, 0, -3 + cos(a) * r); quiet(p); g.add(p); }
  { const Tr = life.trees; const put = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
    for (const [x, z, h, s] of [[-12.5, -4.0, 2.4, 1], [4.8, -6.6, 2.6, 9], [8.0, -2.2, 1.9, 17], [-6.5, -11.6, 2.2, 3]]) put(fir(h, 'near', s), x, z, s);
    for (const [x, z, h, s] of [[-11.6, -4.4, 3.4, 1], [3.9, -7.4, 3.4, 3], [-14.5, -2.0, 3.0, 4]]) put(Tr.cherry(h, s), x, z, s);
    for (const [x, z, h, s] of [[-1.2, -8.0, 4.2, 1], [-12.5, -7.5, 4.4, 3], [5.8, -1.5, 3.8, 4], [7.4, -4.8, 4.0, 5]]) put(Tr.birch(h, s), x, z, s);
    for (const [x, z, h, s] of [[-3.1, -8.3, 2.6, 2], [-9.0, -0.6, 2.2, 3]]) put(Tr.rowan(h, s), x, z, s);
    put(Tr.willow(3.6, 1), -2.0, -7.6, 0.4);
    for (const [x, z, s] of [[-9.8, 4.6, 3], [-1.0, 4.8, 2]]) put(Tr.topiary(s), x, z);
    const lightTrees = [[-1.5, -7.1, 2.1, 1], [4.9, -2.4, 2.2, 2], [5.4, -5.3, 2.0, 3], [-0.7, -5.7, 2.1, 4]].map(([x, z, h, s]) => put(Tr.lightTree(h, s), x, z, s)); set5.lightTrees = lightTrees; }
  // plaza dressing, bunting, ducks, robins, a far flock
  { const D = life.dressing; const put = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };
    put(D.chestnutCart(), -12.1, -1.9, 0.35); put(D.sleigh(), -12.6, -5.0, 0.5); put(D.bench(), -10.1, -5.2, 0.1); put(D.bench(), 5.8, -3.8, -1.2);
    g.add(D.bunting([-10.3, 2.6, -2.4], [-7.0, 2.9, -2.4], 0.35, 14), D.bunting([-3.0, 2.8, -3.9], [-0.6, 2.7, -3.9], 0.25, 9)); }
  set5.ducks = [[-3.45, -0.17, -4.0, 0.2], [-3.75, -0.17, -4.5, -0.4]].map(([x, y, z, ry], i) => { const d = life.duck(i); d.position.set(x, y, z); d.rotation.y = ry; d.userData.base = [x, y, z, ry]; g.add(d); return d; });
  set5.flock = life.flock(11); g.add(set5.flock.object);
  set5.robins = [
    life.robin({ keys: [{ t: 0, p: [-6.33, 2.42, -5.72], ry: -0.3 }] , taps: [0.6], chirp: [1.8], hop: [3.0], perch: [] }),
    life.robin({ keys: [{ t: 0, p: [-1.6, 0.42, -1.8], ry: 1.2 }, { t: 45, p: [-1.6, 0.42, -1.8], ry: 1.2 }, { t: 47, p: [-5.95, 2.27, -4.95], ry: 0.5, fly: true, dur: 1.6 }], taps: [20, 24], chirp: [10, 33], hop: [14, 28] }),
    life.robin({ keys: [{ t: 0, p: [-0.6, 2.06, -2.15], ry: 0.2 }], chirp: [60, 66, 72], hop: [64], tilt: [{ t: 66, a: 0.3 }] }),
    life.robin({ keys: [{ t: 0, p: [-0.6, 2.5, -3.3], ry: 1.2 }], chirp: [75, 80], hop: [77] }),
    life.robin({ keys: [{ t: 0, p: [-4.85, 2.27, -5.05], ry: 0.6 }], sing: [[100, 110]], chirp: [90, 96], hop: [120] }),
  ]; set5.robins.forEach((r) => g.add(r.group));
  set5.chapelBell = chapel.userData.bell;
  // the story places
  const shop = buildShop({ std, velvet, lacquer, lit, metalGold, mesh, at, box, ball, cyl, torus, tube, quiet, canvasTex, SNOW, handbell, halo, rnd, V, col, PI, sin, cos, min, max, abs, clamp01, ease, gable, icicles, chimney, wreath, windowMats }); g.add(shop.group);
  const lamps = L.lamps.map(([x, z]) => { const l = lamp(1.9); l.position.set(x, 0, z); g.add(l); return l; });
  const bridge = footbridge(); g.add(bridge);
  const arch = starArch(); g.add(arch);
  const tree = greatTree(swingers); g.add(tree);
  const f1 = fence(26); f1.position.set(-9.4, 0, -1.8); g.add(f1); const f2 = fence(11); f2.position.set(-2.6, 0, -1.8); g.add(f2);
  for (const x of [-8.0, -5.6]) { const w = wreath(0.11); w.position.set(x, 0.3, -1.76); g.add(w); }
  const sm = snowman(); sm.position.set(L.snowman[0], 0, L.snowman[1]); sm.rotation.y = 0.5; g.add(sm);
  for (let i = 0; i < 18; i++) { const x = -10 + rnd(i, 3) * 15; const z = -6.8 + rnd(i, 5) * 1.1; if (abs(x - L.stream.x) < 1.2 || (x > -9.6 && x < -5.4)) continue; g.add(quiet(at(ball(0.35 + 0.35 * rnd(i, 7), SNOW(), 1.6, 0.3, 1), x, 0, z))); }
  // snowfall: big, slow flakes in a box around the action
  const n = 320; const pos = new Float32Array(n * 3); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const flakes = new THREE.Points(fg, new THREE.PointsMaterial({ map: dot, size: 0.03, transparent: true, opacity: 0.85, depthWrite: false })); flakes.frustumCulled = false; g.add(flakes);
  const state = { cam: V() };
  const updateSnow = (t) => { const c = state.cam; for (let i = 0; i < n; i++) { const fall = (rnd(i, 3) + t * (0.06 + 0.03 * rnd(i, 2))) % 1; let x = c.x - 5 + 10 * rnd(i, 4) + 0.15 * sin(t * 0.5 + i), z = c.z - 7 + 8 * rnd(i, 5) + 0.1 * cos(t * 0.4 + i * 2); const y = 4.2 * (1 - fall); if (hypot(x - c.x, y - c.y, z - c.z) < 0.8) x += 2.5; pos.set([x, y, z], i * 3); } fg.attributes.position.needsUpdate = true; };
  return {
    group: g, tree, lamps, arch, shop, set5, chapel,
    /** sky 0 afternoon … 1 sunset … 2 dusk; lamps [0..1, 0..1]; arch 0..1; tree {red, blue, green, ribbon, star}; cam = camera position */
    update(t, { sky = 0, lamps: lk = [0, 0], arch: ak = 0, tree: tk = {}, cam, wake = {}, sign = [0, 0, 0], lightK = 0, flockOn = null, white = false } = {}) {
      if (cam) state.cam.copy(cam); updateSnow(t);
      sunset.material.opacity = clamp01(sky); dusk.material.opacity = clamp01(sky - 1); skyStars.material.opacity = 0.7 * clamp01((sky - 1.05) / 0.6);
      const sunK = clamp01(1 - sky * 0.75); sun.material.opacity = sunK; sunHalo.material.opacity = 0.55 * sunK + 0.2 * clamp01(sky) * clamp01(2 - sky); sun.position.y = 4.5 - 3.2 * clamp01(sky); sunHalo.position.y = sun.position.y; sun.material.color.set('#FFE7B0').lerp(col('#FF9A6A'), clamp01(sky)).multiplyScalar(1.3);
      for (const m of snowMats) { m.emissive.set('#3a2a24').lerp(col('#4a3040'), clamp01(sky)).lerp(col('#4A3444'), clamp01(sky - 1)); }
      for (const m of windowMats) m.color.setScalar(0.85 + 0.35 * clamp01(sky / 2));
      if (white) { sun.material.color.set('#FFFDF6').multiplyScalar(1.3); sunHalo.material.color.set('#F4F8FF'); sunHalo.material.opacity *= 0.6; for (const m of snowMats) m.emissive.set('#2a3040').lerp(col('#303454'), clamp01(sky - 1)); }
      lamps.forEach((l, i) => l.userData.set(lk[i] || 0)); arch.userData.set(ak, t); tree.userData.set(tk, t);
      shop.update(t, wake, sign); set5.lightTrees.forEach((o, i) => o.userData.set(clamp01(lightK[i] ?? lightK), t)); for (const r of set5.robins) r.pose(t);
      set5.ducks.forEach((d, i) => { const b = d.userData.base; d.position.set(b[0] + 0.05 * sin(t * 0.5 + i * 2), b[1], b[2] + 0.12 * sin(t * 0.37 + i)); d.rotation.y = b[3] + 0.3 * sin(t * 0.4 + i); d.position.y = b[1] + 0.012 * sin(t * 2.2 + i); });
      if (flockOn) set5.flock.update(t, flockOn[0], flockOn[1], true); else set5.flock.update(t, 0, 1, false);
      if (chapel.userData.bell && flockOn !== undefined) chapel.userData.bell.rotation.z = t > 134.3 ? 0.35 * sin((t - 134.3) * 4.5) * Math.exp(-0.15 * (t - 134.3)) : 0;
      for (const s of swingers) { const a = s.amp * (sin(t * 1.1 + s.seed * 1.7) * 0.7 + sin(t * 0.47 + s.seed) * 0.3); if (s.axis === 'z') s.o.rotation.z = a; else { s.o.rotation.z = a; s.o.rotation.x = 0.6 * s.amp * sin(t * 0.83 + s.seed * 2.3); } }
    },
  };
}

// ---------- the friends' handbells: high (small, red), middle (blue), low (large, green) ----------
export const BELLS = { high: { colour: '#E0394E', r: 0.03, h: 0.055 }, mid: { colour: '#3A7BD5', r: 0.0445, h: 0.08 }, low: { colour: '#3E9B5A', r: 0.062, h: 0.108 } };
/** Origin = the middle of the grip. The handle runs along +y through the fist; the bell hangs below it, mouth down.
 *  userData: swing (bell body pivot), clapper (pendulum), mouth (y of the lip), knob (y of the knob top). */
export function handbell(kind, { plain = false, paint = null } = {}) {
  // V4 (6 Dec 2026): a TRADITIONAL brass handbell: flared tulip body with engraved rings and a beaded lip, a turned beech handle with a
  // brass collar, and a velvet bow in the child's colour. Same origin, extents and userData as the V3 bell, so every grip carries over.
  const B = BELLS[kind]; const g = new THREE.Group(); const swing = new THREE.Group(); g.add(swing);
  const brass = new THREE.MeshPhysicalMaterial({ color: '#F4CB68', metalness: 1.0, roughness: 0.22, envMapIntensity: 2.6, emissive: col('#5a3a08'), emissiveIntensity: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.12 });
  const inner = new THREE.MeshStandardMaterial({ color: '#6E4C1C', metalness: 0.9, roughness: 0.45, side: THREE.BackSide });
  const beech = new THREE.MeshPhysicalMaterial({ color: '#C48A4C', roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.35 });
  const ribbon = velvet(B.colour);
  // turned handle: swelling grip, two rings, a rounded knob (all within the V3 extents: y -0.046 .. 0.065)
  const hp = [[0.0005, -0.046], [0.010, -0.046], [0.0125, -0.036], [0.0105, -0.026], [0.0098, -0.012], [0.0125, 0.002], [0.0135, 0.014], [0.0112, 0.026], [0.0100, 0.034], [0.0136, 0.043], [0.0150, 0.052], [0.0112, 0.060], [0.0005, 0.065]].map(([x, y]) => new THREE.Vector2(x, y));
  swing.add(mesh(new THREE.LatheGeometry(hp, 28), beech));
  swing.add(at(cyl(0.0185, 0.0205, 0.012, brass, 24), 0, -0.05, 0)); // brass collar
  const h = B.h, r = B.r; const y0 = -0.056;
  const prof = [[0.0008, 0], [r * 0.30, -h * 0.015], [r * 0.46, -h * 0.07], [r * 0.52, -h * 0.2], [r * 0.56, -h * 0.38], [r * 0.64, -h * 0.55], [r * 0.78, -h * 0.74], [r * 0.95, -h * 0.9], [r * 1.08, -h * 0.97], [r * 1.1, -h * 1.0]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = mesh(new THREE.LatheGeometry(prof, 64), paint ? lacquer(paint, { roughness: 0.22, emissive: col(paint), emissiveIntensity: 0.28, side: THREE.DoubleSide }) : brass); body.position.y = y0; swing.add(body);
  if (paint) { const white = lacquer('#FFF8EC'); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; const rr = r * 0.6; const star = new THREE.Group(); for (let k = 0; k < 3; k++) { const bar = box(0.013, 0.0022, 0.0016, white, 0.0006); bar.rotation.z = (k * PI) / 3; star.add(bar); } star.position.set(sin(a) * rr, y0 - h * 0.66, cos(a) * rr); star.rotation.y = a; star.position.multiply(V(1.16, 1, 1.16)); swing.add(star); } }
  const inside = mesh(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(max(0.0005, p.x - 0.0035), p.y - 0.002)), 48), inner); inside.position.y = y0; inside.castShadow = false; if (!paint) swing.add(inside);
  const lip = mesh(new THREE.TorusGeometry(r * 1.1, 0.0032, 10, 64), brass); lip.rotation.x = PI / 2; lip.position.y = y0 - h * 0.995; swing.add(lip);
  const radiusAt = (k) => { for (let i = 1; i < prof.length; i++) { const a = -prof[i - 1].y / h, b = -prof[i].y / h; if (k <= b) return prof[i - 1].x + (prof[i].x - prof[i - 1].x) * ((k - a) / Math.max(1e-6, b - a)); } return prof.at(-1).x; };
  for (const k of [0.34, 0.5, 0.82]) { const ring = mesh(new THREE.TorusGeometry(radiusAt(k) + 0.0012, 0.0022, 8, 56), brass); ring.rotation.x = PI / 2; ring.position.y = y0 - h * k; swing.add(ring); } // engraved rings
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0022, 8, 6), brass, 26); { const q = new THREE.Matrix4(); for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2; q.setPosition(sin(a) * r * 1.08, y0 - h * 0.9, cos(a) * r * 1.08); beads.setMatrixAt(i, q); } swing.add(beads); }
  const clapper = new THREE.Group(); clapper.position.y = y0 - h * 0.1; clapper.add(at(cyl(0.0022, 0.0022, h * 0.6, brass, 8), 0, -h * 0.3, 0)); clapper.add(at(ball(0.0085, brass), 0, -h * 0.62, 0)); swing.add(clapper);
  if (!plain) { // velvet bow tied under the collar: two loops and two short tails (tails sway a little in the engine via userData.bow)
    const bow = new THREE.Group(); bow.position.set(0, -0.058, 0.0);
    bow.add(at(ball(0.0075, ribbon), 0, 0, 0.012)); for (const s of [-1, 1]) { const loop = at(ball(0.011, ribbon, 1.5, 0.8, 0.45), s * 0.0125, 0.0, 0.013); loop.rotation.z = s * 0.4; bow.add(loop); const tail = at(box(0.007, 0.03, 0.0035, ribbon, 0.001), s * 0.006, -0.018, 0.012); tail.rotation.z = s * 0.18; bow.add(tail); }
    swing.add(bow); g.userData.bow = bow;
  }
  g.userData = { ...g.userData, swing, clapper, mouth: y0 - h, knob: 0.065, kind, r };
  return g;
}

/** A knitted scarf ring with one short tail on the wearer's left chest. Built around the neck at local origin. */
export function scarf(R, colour) {
  const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.95, sheen: 0.8, sheenColor: col(colour).lerp(col('#fff'), 0.4),
    bumpMap: canvasTex(64, 64, (c) => { c.fillStyle = '#888'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#ddd'; for (let x = 0; x < 64; x += 8) c.fillRect(x, 0, 3, 64); }, [10, 1]), bumpScale: 0.9 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, R * 0.27, 14, 40), m); ring.rotation.x = PI / 2; ring.scale.set(1.0, 1.0, 0.8); ring.castShadow = true; g.add(ring);
  const tail = new THREE.Group(); tail.position.set(R * 0.55, -R * 0.15, R * 0.86); const segs = []; let parent = tail;
  for (let i = 0; i < 3; i++) { const s = new THREE.Group(); s.position.y = i ? -R * 0.62 : 0; const piece = new THREE.Mesh(new RoundedBoxGeometry(R * 0.62, R * 0.7, R * 0.22, 3, R * 0.09), m); piece.position.y = -R * 0.31; piece.castShadow = true; s.add(piece);
    if (i === 2) { s.add(at(new THREE.Mesh(new THREE.BoxGeometry(R * 0.64, R * 0.1, R * 0.24), std('#FFF4E2', { roughness: 0.95 })), 0, -R * 0.38, 0)); for (let k = 0; k < 5; k++) s.add(at(new THREE.Mesh(new THREE.CylinderGeometry(R * 0.025, R * 0.025, R * 0.24, 6), m), (k - 2) * R * 0.12, -R * 0.76, 0)); }
    parent.add(s); parent = s; segs.push(s); }
  g.userData.segs = segs;
  g.add(tail); g.userData.tail = tail; return g;
}
/** Glow Boy's green and cream bobble beanie. Origin at the head centre; radius R. */
export function beanie(R) {
  const g = new THREE.Group(); const green = velvet('#3E9B5A'), cream = velvet('#FFF4E2');
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.06, 32, 20, 0, PI * 2, 0, PI * 0.5), green); cap.castShadow = true; cap.position.y = R * 0.08; cap.scale.y = 0.8; g.add(cap);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.04, R * 0.12, 12, 40), cream); brim.rotation.x = PI / 2; brim.position.y = R * 0.1; g.add(brim);
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(R * 0.86, R * 0.06, 10, 40), cream); stripe.rotation.x = PI / 2; stripe.position.y = R * 0.6; g.add(stripe);
  g.add(at(ball(R * 0.26, cream), 0, R * 1.18, 0));
  return g;
}


/** Santa hat for the seller (red cone with a bobble and a white fur brim). Origin at the head centre; radius R; same placement as beanie(). */
export function santaHat(R) {
  const g = new THREE.Group(); const red = velvet('#C8203A'), fur = velvet('#FFF8EE', { roughness: 1 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(R * 0.98, R * 1.7, 28, 1, true), red); cone.castShadow = true; cone.position.set(0, R * 0.85, -R * 0.12); cone.rotation.x = -0.22; g.add(cone);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 1.0, 28, 14, 0, PI * 2, 0, PI * 0.5), red); cap.position.y = R * 0.08; cap.scale.y = 0.8; g.add(cap);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.0, R * 0.16, 12, 40), fur); brim.rotation.x = PI / 2; brim.position.y = R * 0.1; g.add(brim);
  g.add(at(ball(R * 0.24, fur), 0, R * 1.62, -R * 0.52));
  return g;
}

// ---------- the toy counter: a Christmas toy stall beside the bell stand (seller stands behind it, +z is the customer side) ----------
function toyStall() {
  const g = new THREE.Group(); const wood = std('#8A5232', { roughness: 0.7 }), dark = std('#5E3420'); const W = 1.5, D = 0.52, H = 0.82;
  g.add(at(box(W, H, D, wood, 0.02), 0, H / 2, 0), at(box(W + 0.1, 0.05, D + 0.1, std('#B8875A', { roughness: 0.6 }), 0.02), 0, H + 0.025, 0));
  for (let i = 0; i < 6; i++) g.add(at(box(W / 6 - 0.01, H * 0.62, 0.02, velvet(i % 2 ? '#FFF1D6' : '#B5283D'), 0.01), -W / 2 + (i + 0.5) * W / 6, H * 0.5, D / 2 + 0.012)); // striped cloth on the front
  g.add(at(box(W + 0.16, 0.07, D + 0.16, SNOW(), 0.03), 0, H + 0.07, 0));
  const top = H + 0.05;
  // teddy bear
  const tb = std('#B27A4A', { roughness: 0.95 }); const bear = new THREE.Group(); bear.add(at(ball(0.07, tb, 1, 1.1, 0.9), 0, 0.07, 0), at(ball(0.052, tb), 0, 0.185, 0.005), at(ball(0.018, tb), -0.04, 0.23, 0), at(ball(0.018, tb), 0.04, 0.23, 0), at(ball(0.02, std('#E8C9A0')), 0, 0.178, 0.045), at(ball(0.008, std('#2A1A12')), 0, 0.185, 0.06), at(ball(0.028, tb), -0.075, 0.09, 0.02), at(ball(0.028, tb), 0.075, 0.09, 0.02), at(ball(0.012, lit('#FF9FA8')), 0, 0.14, 0.07));
  bear.add(at(box(0.15, 0.025, 0.03, velvet('#C8203A'), 0.01), 0, 0.14, 0.055)); g.add(at(bear, -0.52, top, 0.03));
  // toy drum
  const drum = new THREE.Group(); drum.add(at(cyl(0.085, 0.085, 0.12, lacquer('#C8203A'), 24), 0, 0.06, 0), at(cyl(0.088, 0.088, 0.012, std('#FFF1D6'), 24), 0, 0.126, 0), at(cyl(0.088, 0.088, 0.012, std('#FFF1D6'), 24), 0, 0.0, 0));
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; drum.add(at(box(0.012, 0.1, 0.012, metalGold(), 0.004), sin(a) * 0.087, 0.06, cos(a) * 0.087)); }
  g.add(at(drum, -0.28, top, 0.08));
  // nutcracker
  const nc = new THREE.Group(); nc.add(at(box(0.085, 0.045, 0.085, std('#2F6E5A'), 0.01), 0, 0.022, 0), at(cyl(0.032, 0.04, 0.16, lacquer('#C8203A'), 16), 0, 0.125, 0), at(ball(0.036, std('#F1C9A0')), 0, 0.235, 0), at(cyl(0.034, 0.038, 0.07, std('#1D1D26'), 16), 0, 0.295, 0), at(box(0.05, 0.012, 0.012, std('#FFF8EE'), 0.004), 0, 0.215, 0.034), at(box(0.07, 0.01, 0.01, metalGold(), 0.004), 0, 0.17, 0.038)); g.add(at(nc, 0.0, top, 0.02));
  // toy train
  const tr = new THREE.Group(); tr.add(at(box(0.2, 0.05, 0.075, lacquer('#2E5FA8'), 0.01), 0, 0.045, 0), at(box(0.07, 0.07, 0.075, lacquer('#C8203A'), 0.01), 0.07, 0.1, 0), at(cyl(0.028, 0.028, 0.09, lacquer('#2E5FA8'), 16), -0.04, 0.115, 0).rotateZ(PI / 2), at(cyl(0.014, 0.018, 0.05, std('#1D1D26'), 12), -0.075, 0.15, 0));
  for (const x of [-0.07, 0.0, 0.07]) for (const z of [-0.04, 0.04]) { const w = cyl(0.026, 0.026, 0.014, std('#2B2B33'), 16); w.rotation.x = PI / 2; tr.add(at(w, x, 0.026, z)); }
  g.add(at(tr, 0.3, top, 0.06)); g.children.at(-1).rotation.y = 0.35;
  // two wrapped gifts and a snow globe
  g.add(at(box(0.13, 0.11, 0.13, lacquer('#7A3BA8'), 0.012), 0.55, top + 0.055, -0.02), at(box(0.135, 0.02, 0.02, metalGold(), 0.005), 0.55, top + 0.056, -0.02), at(box(0.02, 0.115, 0.02, metalGold(), 0.005), 0.55, top + 0.056, -0.02));
  g.add(at(box(0.09, 0.08, 0.09, lacquer('#2F9F72'), 0.01), 0.62, top + 0.04, 0.1), at(box(0.095, 0.016, 0.016, std('#FFF8EE'), 0.004), 0.62, top + 0.042, 0.1));
  const globe = new THREE.Group(); globe.add(at(cyl(0.05, 0.06, 0.03, wood, 20), 0, 0.015, 0), at(new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#CFE6FF', transparent: true, opacity: 0.35, roughness: 0.05, transmission: 0.2 })), 0, 0.095, 0), at(ball(0.02, std('#F7F3EE')), 0, 0.065, 0), at(ball(0.014, std('#F7F3EE')), 0, 0.095, 0)); g.add(at(globe, 0.42, top, 0.12));
  // candy canes in a jar
  const jar = new THREE.Group(); jar.add(at(cyl(0.05, 0.045, 0.1, new THREE.MeshPhysicalMaterial({ color: '#DDEEFF', transparent: true, opacity: 0.4, roughness: 0.1 }), 20), 0, 0.05, 0));
  for (let i = 0; i < 4; i++) { const a = i * 1.6; jar.add(tube([[sin(a) * 0.02, 0.0, cos(a) * 0.02], [sin(a) * 0.025, 0.17, cos(a) * 0.025], [sin(a) * 0.02 + 0.03, 0.2, cos(a) * 0.02], [sin(a) * 0.02 + 0.05, 0.17, cos(a) * 0.02]], 0.007, std(i % 2 ? '#FFF8EE' : '#C8203A'), 16)); }
  g.add(at(jar, -0.7, top, 0.1));
  // a back shelf with more toys on two posts, and a bunting + sign
  for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) g.add(at(box(0.05, 1.5, 0.05, wood, 0.01), x, 0.75, -D / 2 + 0.02));
  g.add(at(box(W, 0.03, 0.2, wood, 0.01), 0, 1.15, -D / 2 + 0.1));
  for (const [x, c] of [[-0.5, '#E0394E'], [-0.2, '#3A7BD5'], [0.1, '#3E9B5A'], [0.4, '#F4C04A']]) g.add(at(ball(0.05, lacquer(c), 1, 1, 1), x, 1.2, -D / 2 + 0.1));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(720, 180, (c) => { c.fillStyle = '#2F6E5A'; c.beginPath(); c.roundRect(4, 4, 712, 172, 36); c.fill(); c.lineWidth = 8; c.strokeStyle = '#F4C04A'; c.stroke(); c.fillStyle = '#FFF4E2'; c.font = 'bold 74px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Christmas Toys', 360, 96); }) }));
  g.add(at(sign, 0, 1.55, -D / 2 + 0.05));
  const bunt = []; for (let i = 0; i <= 12; i++) { const k = i / 12; bunt.push([-W / 2 + k * W, 1.45 - 0.06 * sin(k * PI), -D / 2 + 0.07]); } g.add(tube(bunt, 0.008, std('#2B7A4B'), 40));
  g.add(at(box(W + 0.2, 0.06, D + 0.3, SNOW(), 0.03), 0, 1.5 + 0.2, -D / 2 + 0.05)); g.children.at(-1).visible = false;
  return g;
}

/** Reflections for gold: a warm street at the end of the afternoon (windows, snow, sky). */
export function environmentFor(pmrem) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(8, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: canvasTex(64, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#9fc4ec'); g.addColorStop(0.42, '#ffe0c0'); g.addColorStop(0.55, '#f4efe8'); g.addColorStop(1, '#c9bcb4'); c.fillStyle = g; c.fillRect(0, 0, 64, 256); }) })));
  for (const [x, y, z, c, w, h, k] of [[-4, 1.4, 3, '#ffc06a', 1.6, 1.0, 2.4], [4.5, 1.2, -1, '#ffb050', 1.2, 0.9, 2], [-2, 2.2, -5, '#fff3e6', 2.4, 1.6, 1.4], [1, 5, 1, '#fff0d6', 3, 3, 1.3], [5, 1.0, 4, '#ffd07a', 0.8, 0.8, 2.6]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide, toneMapped: false })); q.position.set(x, y, z); q.lookAt(0, 1, 0); s.add(q); }
  return pmrem.fromScene(s, 0.03).texture;
}
export { halo, shade, rnd };
