// "Where Is Santa?": one continuous snowy village plaza (toy shop window, stationary sleigh, reindeer, boot prints).
// Studio-built; used only by shots with setting.santa, so earlier productions render unchanged.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { halo, shade, rnd } from './GlowSet.js';

const { PI, sin, cos, min, max, abs, hypot, atan2 } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const clamp01 = (x) => min(1, max(0, x));
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
const velvet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, sheen: 0.55, sheenRoughness: 0.55, sheenColor: col(color).lerp(col('#ffffff'), 0.3), ...o });
const gold = () => new THREE.MeshStandardMaterial({ color: '#F2BE45', metalness: 0.75, roughness: 0.28, emissive: '#4a3206' });
const mesh = (g, m) => { const o = new THREE.Mesh(g, typeof m === 'string' ? std(m) : m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, m, r = 0.03) => mesh(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const ball = (r, m, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 28, 20), m); o.scale.set(sx, sy, sz); return o; };
const cyl = (rt, rb, h, m, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const torus = (R, r, m, arc = PI * 2) => mesh(new THREE.TorusGeometry(R, r, 12, 48, arc), m);
const tube = (pts, r, m, seg = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 10, false), m);
const quiet = (o) => { o.traverse((m) => { m.castShadow = false; }); return o; };
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }

// ---------- layout (metres; +z toward the viewer) ----------
export const SLEIGH = { x: 1.12, z: -0.62, ry: -0.36, rail: 1.025, seat: 0.28, sy: 0.84 };
export const MARKS = {
  mommy: { at: [-2.0, -0.28], ry: 0.95 },
  girl: { at: [-1.44, 0.14], ry: 0.98 },
  boy: { at: [-0.74, 0.46], ry: 1.05 },
};
/** A point in the sleigh's own frame (x toward its front, z toward the side the children see) → world. */
export const sleighPoint = (x, y, z) => V(SLEIGH.x + cos(SLEIGH.ry) * x + sin(SLEIGH.ry) * z, y, SLEIGH.z - sin(SLEIGH.ry) * x + cos(SLEIGH.ry) * z);

// ---------- the sleigh ----------
function sidePanel(shape, m, z, depth = 0.07) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 3, curveSegments: 24 });
  g.translate(0, 0, z - depth / 2); return mesh(g, m);
}
function sleigh() {
  const g = new THREE.Group(); const red = velvet('#C8142C', { roughness: 0.5, sheen: 0.25, clearcoat: 0.45, clearcoatRoughness: 0.3 }); const green = velvet('#126B45', { roughness: 0.55, sheen: 0.25, clearcoat: 0.35 }); const brass = gold();
  // front side: a deep panel that hides a seated passenger, with one open footwell near the front
  const top = new THREE.Shape(); top.moveTo(0.14, 0.62); top.lineTo(0.64, 0.62); top.quadraticCurveTo(0.98, 0.62, 1.04, 1.0); top.quadraticCurveTo(1.1, 1.32, 0.9, 1.32); top.quadraticCurveTo(0.78, 1.22, 0.6, 1.19); top.lineTo(-0.5, 1.19); top.quadraticCurveTo(-0.72, 1.24, -0.8, 1.48); top.quadraticCurveTo(-1.04, 1.46, -1.0, 1.1); top.quadraticCurveTo(-0.98, 0.4, -0.82, 0.15); top.lineTo(0.14, 0.15); top.lineTo(0.14, 0.62);
  g.add(sidePanel(top, red, 0.4));
  { const s = new THREE.Shape(); s.moveTo(0.68, 0.15); s.lineTo(0.9, 0.15); s.quadraticCurveTo(0.88, 0.4, 0.86, 0.64); s.lineTo(0.66, 0.64); s.lineTo(0.68, 0.15); g.add(sidePanel(s, green, 0.395)); }
  // far side: lower, so a neck can reach over it
  const back = new THREE.Shape(); back.moveTo(-0.78, 0.15); back.lineTo(0.82, 0.15); back.quadraticCurveTo(0.95, 0.5, 0.88, 0.8); back.lineTo(-0.62, 0.8); back.quadraticCurveTo(-0.78, 0.9, -0.84, 1.28); back.quadraticCurveTo(-1.02, 1.2, -0.96, 0.8); back.quadraticCurveTo(-0.94, 0.35, -0.78, 0.15);
  g.add(sidePanel(back, red, -0.42));
  g.add(at(box(1.66, 0.08, 0.86, green), 0.02, 0.17, -0.01)); // floor
  g.add(at(box(0.1, 0.85, 0.86, red, 0.04), -0.9, 0.7, -0.01)); // back rest
  g.add(at(box(0.07, 0.78, 0.8, green, 0.03), 0.9, 0.52, -0.01)); // front board
  g.add(at(box(1.5, 0.45, 0.05, velvet('#F6D79A'), 0.02), 0, 0.41, -0.34)); // inside of the footwell
  g.add(at(box(0.55, 0.12, 0.5, velvet('#8E1526'), 0.05), -0.45, 0.3, -0.1)); // seat cushion
  // golden rail along the top of the front side, and trim around the footwell
  const rail = [[-0.8, 1.51, 0.43], [-0.68, 1.29, 0.43], [-0.5, 1.225, 0.43], [0.2, 1.22, 0.43], [0.6, 1.225, 0.43], [0.8, 1.27, 0.43], [0.94, 1.35, 0.43], [1.06, 1.28, 0.43], [1.07, 1.16, 0.43]];
  g.add(tube(rail, 0.027, brass, 80), tube(rail.map(([x, y]) => [x, y - 0.04, -0.4]).slice(0, 3), 0.024, brass));
  g.add(tube([[0.14, 0.17, 0.455], [0.14, 0.45, 0.455], [0.17, 0.6, 0.455], [0.3, 0.625, 0.455], [0.66, 0.625, 0.455], [0.92, 0.7, 0.455], [1.01, 0.94, 0.455]], 0.016, brass, 60));
  // painted gold swirl on the panel
  const curl = []; for (let i = 0; i <= 60; i++) { const a = (i / 60) * PI * 3.4; const r = 0.17 * (1 - i / 75); curl.push([-0.34 + r * cos(a) * 1.25, 0.74 + r * sin(a) * 0.85, 0.458]); }
  g.add(tube(curl, 0.009, brass, 90), tube([[0.12, 0.9, 0.458], [0.34, 0.98, 0.458], [0.56, 0.9, 0.458], [0.64, 0.94, 0.458]], 0.009, brass));
  // runners: long golden curves on short struts
  for (const z of [0.42, -0.44]) {
    g.add(tube([[-1.05, 0.2, z], [-0.92, 0.06, z], [-0.6, 0.035, z], [0.3, 0.035, z], [0.88, 0.05, z], [1.14, 0.17, z], [1.2, 0.34, z], [1.08, 0.42, z], [1.0, 0.33, z]], 0.032, brass, 90));
    for (const x of [-0.6, 0.55]) g.add(at(cyl(0.022, 0.022, 0.16, brass, 10), x, 0.11, z));
  }
  return g;
}

// ---------- the reindeer: every part we need to move is separate (neck, head, jaw, ears, tail, eyelids) ----------
export function reindeer() {
  const g = new THREE.Group(); const fur = velvet('#9A5F34', { sheen: 0.8 }); const light = velvet('#E9CFA8'); const dark = std('#3B241A', { roughness: 0.6 }); const inner = velvet('#E9A08C'); const antler = std('#C9A06A', { roughness: 0.65 });
  const body = new THREE.Group(); g.add(body);
  const torsoM = mesh(new THREE.CapsuleGeometry(0.24, 0.36, 12, 28), fur); torsoM.rotation.z = PI / 2; torsoM.position.set(0, 0.6, 0); torsoM.scale.set(1, 1, 0.92); body.add(torsoM);
  body.add(at(ball(0.2, light, 0.75, 0.9, 0.9), 0.24, 0.55, 0), at(ball(0.11, light, 0.8, 1, 1), -0.42, 0.66, 0));
  for (const [x, z] of [[0.24, 0.14], [0.24, -0.14], [-0.24, 0.14], [-0.24, -0.14]]) { body.add(at(cyl(0.07, 0.045, 0.46, fur), x, 0.28, z), at(cyl(0.05, 0.058, 0.08, dark), x, 0.045, z)); }
  const tail = ball(0.075, light, 0.8, 1.2, 0.8); at(tail, -0.45, 0.74, 0); body.add(tail);
  // neck: rebuilt each frame as a tapered curve from the shoulders to the head
  const neckGeo = new THREE.CylinderGeometry(1, 1, 1, 24, 18, true); const base = neckGeo.attributes.position.array.slice(); const neck = mesh(neckGeo, fur); neck.frustumCulled = false; g.add(neck);
  const collar = new THREE.Group(); const band = torus(0.138, 0.028, velvet('#C8142C')); band.rotation.x = PI / 2; collar.add(band); const bells = [-0.7, 0, 0.7].map((a) => { const b = at(ball(0.036, gold()), sin(a) * 0.15, -0.035, cos(a) * 0.15); collar.add(b); return b; }); g.add(collar);
  // head: built facing +z around its centre
  const head = new THREE.Group(); g.add(head);
  head.add(at(ball(0.165, fur, 1, 0.98, 1), 0, 0, 0)); const muzzle = ball(0.108, light, 1.05, 0.78, 1.18); at(muzzle, 0, -0.052, 0.14); head.add(muzzle);
  head.add(at(ball(0.047, std('#2E1A14', { roughness: 0.35 }), 1.35, 0.9, 0.9), 0, -0.022, 0.262));
  for (const s of [-1, 1]) head.add(at(ball(0.012, std('#fff4e8', { emissive: col('#fff4e8'), emissiveIntensity: 0.5 })), s * 0.02, -0.008, 0.303));
  const jaw = new THREE.Group(); jaw.position.set(0, -0.085, 0.06); jaw.add(at(ball(0.075, light, 1.0, 0.45, 1.25), 0, -0.022, 0.085)); head.add(jaw);
  const eyes = []; for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.083, 0.04, 0.128); e.rotation.y = s * 0.42;
    e.add(ball(0.043, std('#ffffff', { roughness: 0.3 }), 1, 1.12, 0.55), at(ball(0.029, std('#3A1F10', { roughness: 0.12 }), 1, 1.12, 0.5), -s * 0.004, 0, 0.017), at(ball(0.0085, new THREE.MeshBasicMaterial({ color: '#ffffff' })), -s * 0.012, 0.012, 0.033));
    const lid = mesh(new THREE.SphereGeometry(0.046, 24, 14, 0, PI * 2, 0, PI / 2), fur); lid.scale.set(1.02, 1.14, 0.8); lid.rotation.x = -0.35; e.add(lid); eyes.push(lid); head.add(e);
    head.add(at(ball(0.03, velvet('#E88A7A', { transparent: true, opacity: 0.55 }), 1, 0.7, 0.3), s * 0.115, -0.035, 0.108));
  }
  // long ears (the first clue) and small antlers
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * 0.125, 0.085, -0.025); const outer = ball(0.06, fur, 0.92, 2.75, 0.5); at(outer, 0, 0.15, 0); const pink = ball(0.036, inner, 0.9, 3.0, 0.35); at(pink, 0, 0.148, 0.024); e.add(outer, pink); e.rotation.z = -s * 0.55; e.userData.s = s; head.add(e); return e; });
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.scale.setScalar(0.66); a.position.set(0, 0.052, -0.025); a.rotation.x = -0.2; a.add(tube([[s * 0.05, 0.13, -0.03], [s * 0.075, 0.25, -0.05], [s * 0.12, 0.34, -0.055], [s * 0.13, 0.42, -0.05]], 0.019, antler), tube([[s * 0.082, 0.265, -0.05], [s * 0.04, 0.32, -0.02], [s * 0.03, 0.37, -0.005]], 0.014, antler), at(ball(0.021, antler), s * 0.13, 0.42, -0.05), at(ball(0.016, antler), s * 0.03, 0.37, -0.005)); head.add(a); }
  head.add(at(ball(0.05, fur, 1.3, 0.8, 1), 0, 0.15, 0.03));
  // hay held in the mouth
  const hay = new THREE.Group(); hay.position.set(0, -0.085, 0.2); const straw = std('#F1C84B', { roughness: 0.7, emissive: col('#3b2c05') });
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1; const L = 0.1 + 0.11 * rnd(i, 2); const st = cyl(0.0045, 0.003, L, straw, 5); st.geometry.translate(0, L / 2, 0); st.rotation.z = -s * (1.15 + 0.85 * rnd(i, 4)); st.rotation.x = (rnd(i, 6) - 0.35) * 0.8; st.position.set(s * 0.02 * rnd(i, 8), (rnd(i, 9) - 0.5) * 0.02, (rnd(i, 10) - 0.5) * 0.04); st.userData.z = st.rotation.z; hay.add(st); }
  head.add(hay);
  const P = neckGeo.attributes.position; const N = V(), B = V(), T = V(), p = V();
  g.userData = {
    head, jaw, ears, eyes, hay, tail, bells, body,
    /** chest and head centre in the reindeer's frame; face = direction the nose points; s = state of the small parts. */
    pose(chest, headAt, face, s = {}) {
      head.position.copy(headAt); const f = face.clone().normalize(); head.rotation.set(0, 0, 0); head.rotation.order = 'YXZ'; head.rotation.y = atan2(f.x, f.z); head.rotation.x = -Math.asin(max(-1, min(1, f.y))); head.rotation.z = s.roll || 0; head.updateMatrix();
      const nape = V(0, -0.055, -0.075).applyMatrix4(head.matrix);
      const mid = chest.clone().lerp(nape, 0.5); mid.add(V(0.0, s.arch ?? 0.06, 0));
      const curve = new THREE.QuadraticBezierCurve3(chest, mid, nape);
      for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2]; const k = clamp01(y + 0.5); curve.getPoint(k, p); curve.getTangent(k, T); N.set(0, 0, 1).addScaledVector(T, -T.z); if (N.lengthSq() < 1e-4) N.set(1, 0, 0).addScaledVector(T, -T.x); N.normalize(); B.crossVectors(T, N); const r = 0.155 - 0.062 * k; p.addScaledVector(N, z * r).addScaledVector(B, x * r); P.setXYZ(i, p.x, p.y, p.z); }
      P.needsUpdate = true; neckGeo.computeVertexNormals();
      curve.getPoint(0.55, p); curve.getTangent(0.55, T); collar.position.copy(p); collar.quaternion.setFromUnitVectors(V(0, 1, 0), T); band.scale.setScalar(0.9);
      jaw.rotation.x = 0.02 + (s.chew || 0) * 0.3; jaw.position.x = (s.grind || 0) * 0.014;
      for (const e of ears) { const side = e.userData.s; e.rotation.z = -side * (0.55 - (s.perk || 0) * 0.3 + (s.flick?.[side > 0 ? 1 : 0] || 0)); e.rotation.x = -0.05 - (s.soft || 0) * 0.35; }
      for (const lid of eyes) { const k = clamp01(s.blink || 0); lid.rotation.x = -1.12 + k * 2.55; }
      hay.visible = (s.hay || 0) > 0.01; hay.scale.setScalar(s.hay || 0.001); hay.position.y = -0.088 - (s.chew || 0) * 0.014; hay.children.forEach((st, i) => { st.rotation.z = st.userData.z + sin((s.t || 0) * 7 + i * 1.7) * 0.07 * (s.chew || 0); });
      tail.position.z = sin((s.t || 0) * 1.3) * 0.012;
      bells.forEach((b, i) => { b.position.y = -0.035 + (s.jingle || 0) * 0.012 * sin((s.t || 0) * 22 + i * 2.1); });
    },
  };
  return g;
}

// ---------- boot prints ----------
function printTexture() {
  return canvasTex(256, 512, (c) => {
    const sole = (dx, dy, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(128 + dx, 178 + dy, 82, 135, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(128 + dx, 412 + dy, 66, 70, 0, 0, 7); c.fill(); };
    c.filter = 'blur(9px)'; sole(0, -9, 'rgba(255,255,255,0.95)'); c.filter = 'blur(3px)'; sole(0, 6, 'rgba(112,140,188,0.9)'); sole(0, 16, 'rgba(158,184,222,0.85)');
    c.filter = 'none'; c.fillStyle = 'rgba(104,132,180,0.75)'; for (const y of [110, 160, 210, 260]) { c.beginPath(); c.roundRect(76, y, 104, 16, 8); c.fill(); } for (const y of [392, 428]) { c.beginPath(); c.roundRect(88, y, 80, 15, 7); c.fill(); }
  });
}
/** Boot prints from the children's side of the plaza to the sleigh's step: toes point the way he walked. */
export const TRAIL = (() => {
  const end = sleighPoint(-0.02, 0, 0.78); const pts = [V(-0.55, 0, 1.55), V(-0.12, 0, 1.18), V(0.3, 0, 0.78), V(0.62, 0, 0.42), V(end.x, 0, end.z)];
  const curve = new THREE.CatmullRomCurve3(pts); const out = [];
  for (let i = 0; i < 9; i++) { const k = i / 8.4; const p = curve.getPointAt(min(1, k)); const t = curve.getTangentAt(min(1, k)); const s = i % 2 ? 1 : -1; out.push({ p: V(p.x - t.z * s * 0.1, 0, p.z + t.x * s * 0.1), ry: atan2(t.x, t.z), s }); }
  return out;
})();
function footprints() {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ map: printTexture(), transparent: true, depthWrite: false, toneMapped: true, color: '#e8eefc' });
  TRAIL.forEach((f, i) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.34), m); q.rotation.set(-PI / 2, 0, f.ry + PI, 'YXZ'); q.rotation.set(-PI / 2, 0, 0); const h = new THREE.Group(); h.add(q); h.rotation.y = f.ry + PI; h.position.set(f.p.x, 0.012 + i * 0.0002, f.p.z); g.add(h); });
  return g;
}

// ---------- the toy shop and the village around the plaza ----------
function snowCap(w, d, y, m) { const s = box(w, 0.14, d, m, 0.07); s.position.y = y; return s; }
function teddy() { const g = new THREE.Group(); const m = velvet('#C98A4B'), l = velvet('#F0D3A6'); g.add(at(ball(0.13, m, 1, 1.15, 0.9), 0, 0.14, 0), at(ball(0.1, m), 0, 0.34, 0.01), at(ball(0.045, l, 1.1, 0.85, 0.8), 0, 0.315, 0.095), at(ball(0.014, '#2b1a12'), 0, 0.335, 0.132));
  for (const s of [-1, 1]) g.add(at(ball(0.04, m), s * 0.075, 0.425, 0), at(ball(0.012, '#2b1a12'), s * 0.037, 0.37, 0.092), at(ball(0.05, m, 0.8, 1.5, 0.8), s * 0.13, 0.17, 0.04), at(ball(0.06, m, 1, 0.8, 1.3), s * 0.075, 0.05, 0.09)); g.add(at(torus(0.07, 0.018, velvet('#1F8A5B')), 0, 0.255, 0)); g.children.at(-1).rotation.x = PI / 2; return g; }
function blocks() { const g = new THREE.Group(); [['#2F7DE1', -0.09, 0.07, 'A'], ['#F4B422', 0.09, 0.07, 'B'], ['#2FAE63', 0.0, 0.215, 'C']].forEach(([c, x, y, ch], i) => { const t = canvasTex(128, 128, (q) => { q.fillStyle = c; q.fillRect(0, 0, 128, 128); q.fillStyle = '#fff'; q.font = '900 92px Fredoka, "Arial Rounded MT Bold", sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(ch, 64, 68); }); const b = box(0.14, 0.14, 0.14, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }), 0.012); at(b, x, y, 0); b.rotation.y = (i - 1) * 0.25; g.add(b); }); return g; }
function drum() { const g = new THREE.Group(); g.add(at(cyl(0.13, 0.13, 0.17, velvet('#1B64C4')), 0, 0.085, 0), at(cyl(0.132, 0.132, 0.02, '#FFF3DA'), 0, 0.175, 0)); for (const y of [0.012, 0.165]) { const r = torus(0.132, 0.012, gold()); r.rotation.x = PI / 2; r.position.y = y; g.add(r); } for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; const l = cyl(0.005, 0.005, 0.17, gold(), 6); at(l, sin(a) * 0.134, 0.088, cos(a) * 0.134); l.rotation.z = i % 2 ? 0.5 : -0.5; g.add(l); } return g; }
function toyShop(update) {
  const g = new THREE.Group(); const wall = velvet('#2C8C94', { sheen: 0.2 }), cream = std('#FFF1D6'), wood = std('#8A4F2A'), snow = std('#F7FBFF', { roughness: 0.7 });
  // facade around a big window (window opening: x -0.75..0.75, y 0.5..1.55)
  g.add(at(box(0.5, 2.5, 0.3, wall), -1.05, 1.25, -0.1), at(box(1.2, 2.5, 0.3, wall), 1.4, 1.25, -0.1), at(box(1.62, 0.5, 0.3, wall), 0, 0.25, -0.1), at(box(1.62, 0.9, 0.3, wall), 0, 2.03, -0.1));
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), new THREE.MeshBasicMaterial({ map: canvasTex(256, 192, (c) => { const gr = c.createRadialGradient(128, 80, 8, 128, 96, 190); gr.addColorStop(0, '#FFF0BF'); gr.addColorStop(0.55, '#F7B85A'); gr.addColorStop(1, '#A85A2C'); c.fillStyle = gr; c.fillRect(0, 0, 256, 192); }), toneMapped: false })); at(inside, 0, 1.03, -0.42); g.add(inside);
  g.add(at(box(1.56, 0.07, 0.42, wood), 0, 0.52, -0.16), at(box(1.5, 0.035, 0.16, wood), 0, 1.14, -0.32));
  const t = teddy(); at(t, -0.38, 0.555, -0.12); const b = blocks(); at(b, 0.2, 0.555, -0.08); const d = drum(); at(d, 0.55, 0.555, -0.16); g.add(quiet(t), quiet(b), quiet(d));
  for (const [x, c] of [[-0.5, '#E23B4E'], [-0.15, '#2FAE63'], [0.2, '#F4B422'], [0.52, '#2F7DE1']]) { g.add(quiet(at(ball(0.075, velvet(c, { clearcoat: 0.6, roughness: 0.3 })), x, 1.235, -0.3))); }
  // frame, mullion, sill, snow on the sill
  g.add(at(box(1.66, 0.09, 0.12, cream), 0, 1.57, 0.06), at(box(1.74, 0.1, 0.2, cream), 0, 0.48, 0.08), at(box(0.09, 1.1, 0.12, cream), -0.79, 1.03, 0.06), at(box(0.09, 1.1, 0.12, cream), 0.79, 1.03, 0.06), at(box(0.035, 1.05, 0.05, cream), 0, 1.04, 0.03), at(box(1.52, 0.035, 0.05, cream), 0, 1.36, 0.03), at(box(1.68, 0.06, 0.16, snow, 0.03), 0, 0.55, 0.13));
  // awning with scallops
  for (let i = 0; i < 10; i++) { const m = velvet(i % 2 ? '#FFF1D6' : '#D5283E'); const s = box(0.19, 0.05, 0.52, m, 0.02); at(s, -0.855 + i * 0.19, 1.83, 0.24); s.rotation.x = 0.42; g.add(s); const sc = cyl(0.095, 0.095, 0.03, m, 20); sc.rotation.x = PI / 2; at(sc, -0.855 + i * 0.19, 1.7, 0.49); g.add(sc); }
  // a door at the right end with a wreath
  g.add(at(box(0.7, 1.62, 0.08, wood, 0.03), 1.45, 0.81, 0.08), at(ball(0.035, gold()), 1.2, 0.8, 0.15)); const wr = torus(0.17, 0.055, velvet('#1F7A45')); at(wr, 1.45, 1.25, 0.16); g.add(wr, at(ball(0.04, '#D5283E'), 1.45, 1.08, 0.22));
  g.add(at(box(3.3, 0.3, 0.5, wall), 0.35, 2.6, -0.1), snowCap(3.5, 0.75, 2.82, snow)); g.children.at(-1).position.set(0.35, 2.8, -0.05);
  // fairy lights along the window head
  const bulbs = []; for (let i = 0; i <= 12; i++) { const x = -0.84 + i * 0.14; const y = 1.64 - 0.05 * sin((i % 4) / 4 * PI); const c = ['#FFD45A', '#FF7B6B', '#7FE0A0', '#7EC3FF'][i % 4]; const q = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); at(q, x, y, 0.15); const h = halo(c, 0.12, 0.45); h.position.copy(q.position); g.add(q, h); bulbs.push(h); }
  const glow = new THREE.PointLight('#FFC266', 2.2, 3.4, 1.6); glow.position.set(0, 1.0, 0.55); g.add(glow);
  update.push((time) => bulbs.forEach((h, i) => { h.material.opacity = 0.42 + 0.1 * sin(time * 1.3 + i * 2.1); }));
  return g;
}
function cottage(color, roof, w, h) {
  const g = new THREE.Group(); const snow = std('#F4F9FF'); g.add(at(box(w, h, 1.2, velvet(color, { sheen: 0.2 }), 0.08), 0, h / 2, 0));
  const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.18, 0); sh.lineTo(0, w * 0.42); sh.lineTo(w / 2 + 0.18, 0); sh.closePath();
  const r = mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }), std(roof)); r.position.set(0, h, -0.7); g.add(r);
  const cap = mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.52, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 4 }), snow); cap.scale.set(0.82, 0.82, 1); cap.position.set(0, h + w * 0.1, -0.76); g.add(cap);
  const win = new THREE.MeshBasicMaterial({ color: '#FFD98A', toneMapped: false });
  for (const x of [-w * 0.24, w * 0.24]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.4), win); q.position.set(x, h * 0.52, 0.66); g.add(q, at(box(0.4, 0.05, 0.08, '#FFF1D6'), x, h * 0.52 - 0.23, 0.66), at(box(0.03, 0.4, 0.02, '#FFF1D6'), x, h * 0.52, 0.675)); }
  return quiet(g);
}
function pine(h, c) { const g = new THREE.Group(); g.add(at(cyl(0.08, 0.1, h * 0.2, '#6B4329'), 0, h * 0.1, 0)); for (let i = 0; i < 3; i++) { const r = h * (0.3 - i * 0.065); const y = h * (0.32 + i * 0.22); g.add(at(mesh(new THREE.ConeGeometry(r, h * 0.34, 20), velvet(c, { sheen: 0.2 })), 0, y, 0), at(mesh(new THREE.ConeGeometry(r * 0.56, h * 0.17, 20), std('#F2F8FF')), 0, y + h * 0.095, 0)); } return quiet(g); }
function lamp() { const g = new THREE.Group(); const iron = std('#264B63', { metalness: 0.5, roughness: 0.45 }); g.add(at(cyl(0.1, 0.13, 0.1, iron), 0, 0.05, 0), at(cyl(0.032, 0.042, 1.9, iron), 0, 1.0, 0), at(ball(0.13, new THREE.MeshBasicMaterial({ color: '#FFE3A0', toneMapped: false })), 0, 2.05, 0), at(mesh(new THREE.ConeGeometry(0.2, 0.14, 20), iron), 0, 2.2, 0), at(ball(0.09, std('#F7FBFF'), 1.5, 0.5, 1.5), 0, 2.27, 0), at(halo('#FFD27A', 0.8, 0.35), 0, 2.05, 0.05)); return g; }

export function plaza() {
  const g = new THREE.Group(); const update = [];
  const snowTex = canvasTex(1024, 1024, (c, w) => { c.fillStyle = '#E4EEFB'; c.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { const x = rnd(i, 1) * w, y = rnd(i, 2) * w, r = 4 + 22 * rnd(i, 3) ** 3; const gr = c.createRadialGradient(x, y, 0, x, y, r); const light = rnd(i, 4) > 0.5; gr.addColorStop(0, light ? 'rgba(255,255,255,0.55)' : 'rgba(176,199,232,0.3)'); gr.addColorStop(1, 'rgba(228,238,251,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 1400; i++) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(rnd(i, 7) * w, rnd(i, 8) * w, 2, 2); } }, [9, 9]);
  const ground = mesh(new THREE.CircleGeometry(26, 96), new THREE.MeshStandardMaterial({ map: snowTex, bumpMap: snowTex, bumpScale: 0.4, roughness: 0.88, color: '#eef4ff' })); ground.rotation.x = -PI / 2; ground.castShadow = false; g.add(ground);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, fog: false, map: canvasTex(64, 512, (c) => { const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#5E9BE6'); gr.addColorStop(0.3, '#8FC2F4'); gr.addColorStop(0.46, '#D9EEFF'); gr.addColorStop(0.5, '#FFF0DC'); gr.addColorStop(1, '#DCEBFA'); c.fillStyle = gr; c.fillRect(0, 0, 64, 512); }) })); g.add(sky);
  // soft banks of snow at the edge of the plaza
  const bank = std('#F2F8FF'); for (let i = 0; i < 26; i++) { const a = (i / 26) * PI * 2 + 0.07; const r = 5.4 + rnd(i, 3) * 1.2; if (cos(a) > 0.45) continue; g.add(quiet(at(ball(0.6 + 0.5 * rnd(i, 5), bank, 1.5, 0.28, 1), sin(a) * r, 0.0, cos(a) * r))); }
  const shop = toyShop(update); shop.position.set(-2.55, 0, -1.75); shop.rotation.y = 0.5; g.add(shop);
  // the village: calm pastel cottages and firs, well behind the action
  for (const [x, z, c, r, w, h, ry] of [[0.2, -7.4, '#E9A05C', '#A8433A', 2.2, 1.7, 0.02], [3.5, -6.6, '#8FB4E8', '#34608E', 2.0, 1.5, -0.35], [6.3, -4.2, '#E88FA6', '#8E3F63', 1.9, 1.6, -0.8], [-4.0, -6.9, '#F2CE6B', '#B5632F', 2.0, 1.6, 0.35], [-6.8, -2.6, '#9ED3A4', '#3E7B52', 1.8, 1.5, 1.0], [7.6, -0.4, '#C3A6E8', '#5F4A8E', 1.8, 1.4, -1.25], [-7.2, 1.8, '#F0A882', '#9A4B36', 1.8, 1.5, 1.45]]) { const k = cottage(c, r, w, h); k.position.set(x, 0, z); k.rotation.y = ry; g.add(k); }
  for (let i = 0; i < 24; i++) { const a = PI * (0.42 + 1.16 * (i / 23)) + (rnd(i, 9) - 0.5) * 0.12; const r = 8.6 + 2.6 * rnd(i, 11); const p = pine(1.4 + 1.2 * rnd(i, 13), ['#2F7A55', '#3C8C62', '#276849'][i % 3]); p.position.set(sin(a) * r, 0, cos(a) * r); g.add(p); }
  for (const [x, z, h] of [[3.25, -2.6, 1.7], [-0.35, -3.9, 1.5]]) { const p = pine(h, '#2F7A55'); p.position.set(x, 0, z); g.add(p); }
  const l = lamp(); l.position.set(3.05, 0, -1.15); g.add(l);
  const hill = std('#E8F1FD'); for (const [x, z, s] of [[-9, -13, 5.5], [1, -16, 7], [11, -12, 6], [16, -3, 5], [-16, -2, 5]]) g.add(quiet(at(ball(s, hill, 1.5, 0.42, 1), x, -0.2, z)));
  const s = sleigh(); s.scale.y = SLEIGH.sy; s.position.set(SLEIGH.x, 0, SLEIGH.z); s.rotation.y = SLEIGH.ry; g.add(s);
  const sShade = shade(2.7, 1.4, 0.26); sShade.position.set(SLEIGH.x, 0.008, SLEIGH.z); sShade.rotation.z = SLEIGH.ry; g.add(sShade);
  const prints = footprints(); g.add(prints);
  // a loose heap of hay by the reindeer's feet
  const heap = new THREE.Group(); const straw = std('#E9BF45', { roughness: 0.75 }); for (let i = 0; i < 90; i++) { const L = 0.14 + 0.14 * rnd(i, 2); const st = cyl(0.006, 0.004, L, straw, 5); st.rotation.set(PI / 2 - 0.5 * rnd(i, 3), rnd(i, 4) * 7, 0, 'YXZ'); st.position.set((rnd(i, 5) - 0.5) * 0.36, 0.015 + rnd(i, 6) * 0.09 * (1 - abs(rnd(i, 5) - 0.5) * 1.6), (rnd(i, 7) - 0.5) * 0.28); heap.add(st); } heap.position.copy(sleighPoint(1.72, 0, -0.18)); g.add(quiet(heap));
  // sparse snowfall: soft round flakes that drift down and sway
  const n = 170; const pos = new Float32Array(n * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = canvasTex(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
  const flakes = new THREE.Points(geo, new THREE.PointsMaterial({ map: dot, size: 0.028, transparent: true, opacity: 0.85, depthWrite: false })); flakes.frustumCulled = false; g.add(flakes);
  update.push((t) => { for (let i = 0; i < n; i++) { const fall = (rnd(i, 3) + t * (0.045 + 0.03 * rnd(i, 2))) % 1; pos[i * 3] = (rnd(i, 4) - 0.5) * 9 + 0.12 * sin(t * 0.5 + i); pos[i * 3 + 1] = 3.2 * (1 - fall); pos[i * 3 + 2] = (rnd(i, 5) - 0.68) * 6.5 + 0.08 * cos(t * 0.4 + i * 2); } geo.attributes.position.needsUpdate = true; });
  return { group: g, prints, update: (t) => update.forEach((f) => f(t)) };
}
