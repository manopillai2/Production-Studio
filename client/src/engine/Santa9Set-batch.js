// Santa9 set helpers: a batcher that merges many small shapes into a few draw calls (vertex-coloured, per material class),
// seeded random numbers and small geometry helpers. Everything is deterministic (no Math.random).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs, min, max } = Math;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const col = (c) => new THREE.Color(c);
export const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export const clamp01 = (x) => min(1, max(0, x));
export const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
export const lerp = (a, b, k) => a + (b - a) * k;

/** Material classes. Colour comes from the vertex colours, so one class = one draw call per batch. */
const CLASSES = {
  matte: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }),
  glossy: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.05 }),
  snow: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, emissive: col('#1c2a55') }),
  gold: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.75, emissive: col('#4d3506') }),
  lit: () => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  leaf: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide, emissive: col('#0b1a14'), envMapIntensity: 0.4 }),
  far: () => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: true }),
};

export class Batch {
  constructor(name, { shadow = true, receive = true } = {}) { this.name = name; this.parts = {}; this.shadow = shadow; this.receive = receive; this.group = new THREE.Group(); this.group.name = name; }
  /** geo: any BufferGeometry; positioned by (x,y,z), Euler rotation (rx,ry,rz) and scale (sx,sy,sz); colour is a CSS colour. */
  add(geo, cls, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz));
    g.applyMatrix4(m);
    const c = col(color); const n = g.attributes.position.count; const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    (this.parts[cls] ||= []).push(g); return this;
  }
  /** Same, with a colour per vertex from fn(x, y, z) -> CSS colour / Color (world-space after transform). */
  addShaded(geo, cls, fn, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    this.add(geo, cls, '#ffffff', x, y, z, rx, ry, rz, sx, sy, sz); const g = this.parts[cls].at(-1); const p = g.attributes.position, c = g.attributes.color;
    for (let i = 0; i < p.count; i++) { const k = col(fn(p.getX(i), p.getY(i), p.getZ(i), i)); c.setXYZ(i, k.r, k.g, k.b); } return this;
  }
  box(cls, color, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), cls, color, x, y, z, rx, ry, rz); }
  cyl(cls, color, rt, rb, h, x, y, z, seg = 12, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), cls, color, x, y, z, rx, ry, rz); }
  cone(cls, color, r, h, x, y, z, seg = 4, ry = 0) { return this.add(new THREE.ConeGeometry(r, h, seg), cls, color, x, y, z, 0, ry, 0); }
  sph(cls, color, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 12) { return this.add(new THREE.SphereGeometry(r, seg, max(6, seg >> 1)), cls, color, x, y, z, 0, 0, 0, sx, sy, sz); }
  /** Gable roof prism: width w (x), depth d (z), rise, ridge along z. */
  gable(cls, color, w, d, rise, x, y, z, ry = 0) {
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(0, rise); sh.lineTo(w / 2, 0); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return this.add(g, cls, color, x, y, z, 0, ry, 0);
  }
  /** Roof slab pair (two thin tilted boxes with overhang) for a ridge along z. */
  roof(cls, color, snow, w, d, rise, x, y, z, ry = 0, thick = 0.1) {
    const a = Math.atan2(rise, w / 2); const len = Math.hypot(w / 2, rise) + 0.25;
    for (const s of [-1, 1]) {
      const off = V(s * (w / 4 + 0.06), rise / 2 + 0.02, 0).applyEuler(new THREE.Euler(0, ry, 0)); this.box(cls, color, len, thick, d + 0.3, x + off.x, y + off.y, z + off.z, ry, 0, -s * a);
      if (snow) { const so = V(s * (w / 4 + 0.06) + s * sin(a) * 0.09, rise / 2 + cos(a) * 0.11 + 0.02, 0).applyEuler(new THREE.Euler(0, ry, 0)); this.box('snow', '#EAF1FF', len * 0.98, 0.14 * snow, d + 0.36, x + so.x, y + so.y, z + so.z, ry, 0, -s * a); }
    }
    return this;
  }
  build({ shadow = this.shadow } = {}) {
    for (const [cls, list] of Object.entries(this.parts)) {
      const g = mergeGeometries(list, false); if (!g) continue; g.computeBoundingSphere();
      const m = new THREE.Mesh(g, (this.mats ||= {})[cls] ||= CLASSES[cls]()); m.castShadow = shadow && cls !== 'lit' && cls !== 'far'; m.receiveShadow = this.receive && cls !== 'lit' && cls !== 'far'; m.name = `${this.name}:${cls}`;
      this.group.add(m); list.forEach((q) => q.dispose());
    }
    this.parts = {}; return this.group;
  }
}

/** Shared halo sprite texture (soft white disc) for glows, drawn once. */
let GLOW;
export function glowTex() {
  if (GLOW) return GLOW;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 31);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  GLOW = new THREE.CanvasTexture(c); GLOW.colorSpace = THREE.SRGBColorSpace; return GLOW;
}
export function glowSprite(color, size, opacity = 0.6) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity, toneMapped: false, fog: false }));
  s.scale.setScalar(size); return s;
}
/** A flat pool of additive light on the snow. */
export function pool(x, z, w, d, color, o = 0.4) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: glowTex(), color, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  m.rotation.x = -PI / 2; m.position.set(x, 0.016, z); return m;
}

/** A local frame on a batch: positions are given relative to (ox, oy, oz) and turned by ry about the vertical. */
export class Frame {
  constructor(B, ox, oz, ry = 0, oy = 0) { this.B = B; this.ox = ox; this.oy = oy; this.oz = oz; this.ry = ry; this.c = cos(ry); this.s = sin(ry); }
  w(x, y, z) { return [this.ox + x * this.c + z * this.s, this.oy + y, this.oz - x * this.s + z * this.c]; }
  box(cls, color, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) { const [X, Y, Z] = this.w(x, y, z); this.B.box(cls, color, w, h, d, X, Y, Z, this.ry + ry, rx, rz); return this; }
  cyl(cls, color, rt, rb, h, x, y, z, seg = 12, rx = 0, ry = 0, rz = 0) { const [X, Y, Z] = this.w(x, y, z); this.B.cyl(cls, color, rt, rb, h, X, Y, Z, seg, rx, this.ry + ry, rz); return this; }
  cone(cls, color, r, h, x, y, z, seg = 4, ry = 0) { const [X, Y, Z] = this.w(x, y, z); this.B.cone(cls, color, r, h, X, Y, Z, seg, this.ry + ry); return this; }
  sph(cls, color, r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 12) { const [X, Y, Z] = this.w(x, y, z); this.B.add(new THREE.SphereGeometry(r, seg, max(6, seg >> 1)), cls, color, X, Y, Z, 0, this.ry, 0, sx, sy, sz); return this; }
  add(geo, cls, color, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { const [X, Y, Z] = this.w(x, y, z); this.B.add(geo, cls, color, X, Y, Z, rx, this.ry + ry, rz, sx, sy, sz); return this; }
  gable(cls, color, w, d, rise, x, y, z, ry = 0) { const [X, Y, Z] = this.w(x, y, z); this.B.gable(cls, color, w, d, rise, X, Y, Z, this.ry + ry); return this; }
  roof(cls, color, snow, w, d, rise, x, y, z, ry = 0, thick = 0.1) { const [X, Y, Z] = this.w(x, y, z); this.B.roof(cls, color, snow, w, d, rise, X, Y, Z, this.ry + ry, thick); return this; }
}
