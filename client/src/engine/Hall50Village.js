// Episode 50 "Deck the Halls": the VILLAGE beyond the yard (shops, houses, lane, church, pond, moving people and traffic), built from code only.
// Contract: buildVillage() -> { group, update(t, camera), colliders, stats }. The group must sit at the WORLD ORIGIN (children use world metres).
// Axes: metres, y up, +x east, +z south (main lens side), origin = yard hearth. Everything is a pure function of song time t (0..174.08 s), seeded RNG only.
// Style: warm, friendly, rounded, white light (ordinary MeshStandardMaterial, the stage lights it); only tiny bulbs/window panes glow.
// Static geometry is merged per material (vertex colours carry the palette); animated parts are small merged groups.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { buildBirds } from './Hall50Birds.js';

const { PI, sin, cos, min, max, abs, floor, hypot, sqrt, atan2 } = Math;
const TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const frac = (x) => x - floor(x);
const lerpAngle = (a, b, k) => { const d = ((b - a + PI) % TAU + TAU) % TAU - PI; return a + d * k; };
const PASTEL = ['#ff9ec7', '#ffe48a', '#9fe3ff', '#b6f0b0', '#d3b8ff', '#ffc2a8'];

// ------------------------------------------------------------------ procedural textures (near white; the vertex colour tints them)
function canvas(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); };
const speck = (g, w, h, n, r, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '40,50,70'},${a * r()})`; g.fillRect(r() * w, r() * h, 1.6, 1.6); } };
const T = {
  asphalt: () => canvas(256, 256, (g, w, h) => { const r = rnd(11); g.fillStyle = '#f3f5f8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(120,130,150,${0.05 * r()})`; g.beginPath(); g.arc(r() * w, r() * h, 6 + r() * 20, 0, TAU); g.fill(); } speck(g, w, h, 2400, r, 0.28); }),
  paving: () => canvas(256, 256, (g, w, h) => { const r = rnd(12); g.fillStyle = '#c9ced8'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const px = x * 64 + (y % 2) * 32; rr(g, px + 2, y * 32 + 2, 60, 28, 6); g.fillStyle = `rgb(${236 + 14 * r() | 0},${238 + 12 * r() | 0},${244 + 10 * r() | 0})`; g.fill(); } }),
  brick: () => canvas(256, 256, (g, w, h) => { const r = rnd(13); g.fillStyle = '#d9d2d0'; g.fillRect(0, 0, w, h); for (let y = 0; y < 12; y++) for (let x = -1; x < 5; x++) { const px = x * 64 + (y % 2) * 32; rr(g, px + 2, y * 21.3 + 2, 60, 17, 5); const v = 232 + 22 * r() | 0; g.fillStyle = `rgb(${v},${v - 6},${v - 6})`; g.fill(); } }),
  siding: () => canvas(256, 256, (g, w, h) => { const r = rnd(14); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const gr = g.createLinearGradient(0, i * 32, 0, i * 32 + 32); gr.addColorStop(0, 'rgba(0,0,0,0.20)'); gr.addColorStop(0.15, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)'); g.fillStyle = gr; g.fillRect(0, i * 32, w, 32); } speck(g, w, h, 500, r, 0.08); }),
  plaster: () => canvas(256, 256, (g, w, h) => { const r = rnd(15); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '90,90,110'},${0.04 * r()})`; g.beginPath(); g.arc(r() * w, r() * h, 3 + r() * 14, 0, TAU); g.fill(); } speck(g, w, h, 900, r, 0.07); }),
  slate: () => canvas(256, 256, (g, w, h) => { const r = rnd(16); g.fillStyle = '#9aa2b4'; g.fillRect(0, 0, w, h); for (let c = 0; c < 8; c++) { const off = (c % 2) * 22; for (let y = -44; y < h + 44; y += 44) { rr(g, c * 32 + 1, y + off + 1, 30, 42, 9); const v = 236 + 18 * r() | 0; g.fillStyle = `rgb(${v},${v},${v + 4})`; g.fill(); } } }),
  stone: () => canvas(256, 256, (g, w, h) => { const r = rnd(17); g.fillStyle = '#9ba0ab'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) { const px = x * 48 + (y % 2) * 24 + r() * 5; rr(g, px, y * 32 + r() * 3, 40 + r() * 6, 26 + r() * 3, 10); const v = 226 + 26 * r() | 0; g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fill(); } }),
  water: () => canvas(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#a9dcf6'); gr.addColorStop(1, '#8ec9ee'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rnd(18); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(255,255,255,${0.2 + 0.3 * r()})`; g.lineWidth = 1.5; const x = r() * w; const y = r() * h; g.beginPath(); g.arc(x, y, 6 + r() * 14, 0.2, 2.6); g.stroke(); } }),
  clock: () => canvas(256, 256, (g, w, h) => { g.fillStyle = '#4a5a86'; g.beginPath(); g.arc(128, 128, 126, 0, TAU); g.fill(); g.fillStyle = '#fbfcff'; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.fill(); g.fillStyle = '#3c4568'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.arc(128 + sin(a) * 96, 128 - cos(a) * 96, i % 3 === 0 ? 8 : 4.5, 0, TAU); g.fill(); } g.fillStyle = '#ffd36b'; g.beginPath(); g.arc(128, 128, 9, 0, TAU); g.fill(); }),
  sign: (text, bg, fg, deco) => canvas(512, 160, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 34); g.fillStyle = bg; g.fill(); g.lineWidth = 9; g.strokeStyle = fg; rr(g, 16, 16, w - 32, h - 32, 26); g.stroke(); g.fillStyle = fg; g.font = 'bold 78px "Trebuchet MS", Verdana, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); g.fillStyle = deco; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(34 + (i % 3) * 22 + (i < 3 ? 0 : 380), 38 + (i % 2) * 84, 6, 0, TAU); g.fill(); } }),
  board: (lines) => canvas(256, 256, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#3b4a58'; g.fill(); g.strokeStyle = '#f3f6fa'; g.lineWidth = 6; rr(g, 12, 12, w - 24, h - 24, 12); g.stroke(); g.fillStyle = '#ffffff'; g.font = 'bold 40px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, w / 2, 70 + i * 62)); }),
};

// ------------------------------------------------------------------ materials (one per merge key)
const M = {};
function makeMaterials() {
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, ...o });
  M.vc = std({});
  M.asphalt = std({ map: T.asphalt(), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  M.paving = std({ map: T.paving(), roughness: 0.9 });
  M.brick = std({ map: T.brick() });
  M.siding = std({ map: T.siding() });
  M.plaster = std({ map: T.plaster() });
  M.slate = std({ map: T.slate(), side: THREE.DoubleSide, roughness: 0.78 });
  M.stone = std({ map: T.stone(), roughness: 0.9 });
  M.snow = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#ffffff', roughness: 0.9, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
  M.glass = std({ color: '#cfeaf8', roughness: 0.06, transparent: true, opacity: 0.2, depthWrite: false });
  M.win = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new THREE.Color('#fff6e0'), emissiveIntensity: 0.12 });
  M.bulb = new THREE.MeshBasicMaterial({ vertexColors: true });
  M.halo = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false });
  M.halo2 = M.halo.clone();
  M.water = new THREE.MeshStandardMaterial({ map: T.water(), roughness: 0.12, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  M.water.map.repeat.set(2, 1.4);
  M.ripple = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false });
  M.smoke = new THREE.MeshStandardMaterial({ color: '#f6f8fc', roughness: 1, transparent: true, opacity: 0.6, depthWrite: false });
  M.clock = new THREE.MeshStandardMaterial({ map: T.clock(), roughness: 0.5, emissive: new THREE.Color('#fff6e0'), emissiveIntensity: 0.1, emissiveMap: null });
}

// ------------------------------------------------------------------ merge batch with a transform stack
const colCache = new Map();
const colOf = (c) => { let k = colCache.get(c); if (!k) { k = new THREE.Color(c); colCache.set(c, k); } return k; };
const _m = new THREE.Matrix4(); const _q = new THREE.Quaternion(); const _e = new THREE.Euler(); const _v = new THREE.Vector3(); const _s = new THREE.Vector3();
const ngCache = new WeakMap();
const nonIdx = (geo) => { if (!geo.index) return geo; let g = ngCache.get(geo); if (!g) { g = geo.toNonIndexed(); ngCache.set(geo, g); } return g; };
class Batch {
  constructor() { this.l = {}; this.st = [new THREE.Matrix4()]; }
  push(x = 0, y = 0, z = 0, ry = 0) { const m = new THREE.Matrix4().makeRotationY(ry); m.setPosition(x, y, z); this.st.push(this.st[this.st.length - 1].clone().multiply(m)); return this; }
  pop() { this.st.pop(); return this; }
  addM(key, geo, color, m) {
    const g = nonIdx(geo).clone();
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal' && n !== 'uv') g.deleteAttribute(n);
    g.applyMatrix4(this.st[this.st.length - 1].clone().multiply(m));
    const c = colOf(color); const n = g.attributes.position.count; const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    (this.l[key] || (this.l[key] = [])).push(g);
  }
  add(key, geo, color, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    _e.set(rx, ry, rz); _q.setFromEuler(_e); _v.set(x, y, z); _s.set(sx, sy, sz); _m.compose(_v, _q, _s); this.addM(key, geo, color, _m.clone());
  }
  build(parent, opts = {}) {
    const out = [];
    for (const key of Object.keys(this.l)) {
      const g = mergeGeometries(this.l[key], false); const mesh = new THREE.Mesh(g, M[key]); mesh.name = `v-${key}`;
      mesh.receiveShadow = !!opts.receive; mesh.castShadow = false; parent.add(mesh); out.push(mesh);
      if (key === 'glass') mesh.renderOrder = 3; if (key === 'halo' || key === 'halo2' || key === 'snow') mesh.renderOrder = 4;
      this.l[key].forEach((x) => x.dispose());
    }
    this.l = {}; return out;
  }
}
const UB = new THREE.BoxGeometry(1, 1, 1); const US = new THREE.SphereGeometry(1, 10, 7); const USl = new THREE.SphereGeometry(1, 8, 6); const USt = new THREE.SphereGeometry(1, 6, 4);
const UC = new THREE.CylinderGeometry(1, 1, 1, 10); const UCl = new THREE.CylinderGeometry(1, 1, 1, 7); const UK = new THREE.ConeGeometry(1, 1, 10);
const bxG = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const dm = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dm[f][0], uv.getY(i) * dm[f][1]); } return g; };
const TEXKEY = new Set(['asphalt', 'paving', 'brick', 'siding', 'plaster', 'slate', 'stone']);
const bxCache = new Map();
const bxg = (w, h, d) => { const k = `${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`; let g = bxCache.get(k); if (!g) { g = bxG(w, h, d); if (bxCache.size < 400) bxCache.set(k, g); } return g; };
const box = (b, key, col, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => { if (TEXKEY.has(key)) b.add(key, bxg(w, h, d), col, x, y, z, rx, ry, rz); else b.add(key, UB, col, x, y, z, rx, ry, rz, w, h, d); };
const ball = (b, col, x, y, z, rx, ry = rx, rz = rx, key = 'vc', g = US) => b.add(key, g, col, x, y, z, 0, 0, 0, rx, ry, rz);
const cyl = (b, col, x, y, z, r, h, rx = 0, ry = 0, rz = 0, key = 'vc', g = UC) => b.add(key, g, col, x, y, z, rx, ry, rz, r, h, r);
const cone = (b, col, x, y, z, r, h, rx = 0, ry = 0, rz = 0, key = 'vc') => b.add(key, UK, col, x, y, z, rx, ry, rz, r, h, r);
const rbCache = new Map();
const rb = (b, col, x, y, z, w, h, d, r = 0.05, ry = 0, rx = 0, rz = 0, key = 'vc') => { const k = `${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r}`; let g = rbCache.get(k); if (!g) { g = new RoundedBoxGeometry(w, h, d, 1, min(r, min(w, h, d) * 0.5 - 0.001)); if (rbCache.size < 300) rbCache.set(k, g); } b.add(key, g, col, x, y, z, rx, ry, rz); };
const ring = (b, col, x, y, z, R, tube, rx = 0, ry = 0, rz = 0, arc = TAU, key = 'vc') => b.add(key, new THREE.TorusGeometry(R, tube, 6, arc < TAU ? 10 : 18, arc), col, x, y, z, rx, ry, rz);
const _up = new THREE.Vector3(0, 1, 0);
const rod = (b, col, p0, p1, r, key = 'vc') => {
  const d = V(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]); const L = d.length(); if (L < 1e-5) return;
  _q.setFromUnitVectors(_up, d.normalize()); _v.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2); _s.set(r, L, r); _m.compose(_v, _q, _s); b.addM(key, UCl, col, _m.clone());
};
/** gable prism, ridge along x, base z -w/2..w/2, apex at y=h; slopes (slate uv) and/or the two end triangles */
function prismG(len, w, h, { slopes = true, ends = true } = {}) {
  const pos = []; const uv = []; const L = len / 2; const W = w / 2; const sl = sqrt(W * W + h * h);
  const tri = (a, b2, c, ua, ub, uc) => { pos.push(...a, ...b2, ...c); uv.push(...ua, ...ub, ...uc); };
  if (ends) { tri([L, 0, W], [L, 0, -W], [L, h, 0], [0, 0], [w, 0], [W, h]); tri([-L, 0, -W], [-L, 0, W], [-L, h, 0], [0, 0], [w, 0], [W, h]); }
  if (slopes) {
    const q = (p0, p1, p2, p3) => { tri(p0, p1, p2, [0, 0], [len, 0], [len, sl]); tri(p0, p2, p3, [0, 0], [len, sl], [0, sl]); };
    q([-L, 0, W], [L, 0, W], [L, h, 0], [-L, h, 0]); q([L, 0, -W], [-L, 0, -W], [-L, h, 0], [L, h, 0]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------------ timelines: Path (walkers, bikes, cars)
class Path {
  /** ev = [{p:[x,z], wait?:s, face?:rad}], speed m/s, period s (0 = not looping). Pure function at(t). */
  constructor(ev, speed, period = 0, offset = 0) {
    this.items = []; this.offset = offset; let Tt = 0; let D = 0; const n = ev.length;
    const legs = []; for (let i = 0; i < n - 1; i++) { const dx = ev[i + 1].p[0] - ev[i].p[0]; const dz = ev[i + 1].p[1] - ev[i].p[1]; legs.push({ len: hypot(dx, dz), h: atan2(dx, dz) }); }
    for (let i = 0; i < n; i++) {
      const e = ev[i]; const w = e.wait || 0;
      if (w > 0) { const hp = i > 0 ? legs[i - 1].h : (legs[0] ? legs[0].h : 0); const hn = i < n - 1 ? legs[i].h : hp; this.items.push({ k: 'w', t0: Tt, t1: Tt + w, x: e.p[0], z: e.p[1], hp, hn, face: e.face, D }); Tt += w; }
      if (i < n - 1) {
        const L = legs[i]; const acc = w > 0; const dec = (ev[i + 1].wait || 0) > 0; let dur = max(0.02, L.len / speed); let mode = 0;
        if (acc && dec) mode = 3; else if (acc) { mode = 1; dur *= 2; } else if (dec) { mode = 2; dur *= 2; }
        this.items.push({ k: 'm', t0: Tt, t1: Tt + dur, a: ev[i].p, b: ev[i + 1].p, len: L.len, h: L.h, hp: i > 0 ? legs[i - 1].h : L.h, mode, D }); Tt += dur; D += L.len;
      }
    }
    this.total = Tt; this.period = period; this.first = ev[0].p; this.last = ev[n - 1].p;
  }
  at(t) {
    let tl = t + this.offset; if (this.period) tl = ((tl % this.period) + this.period) % this.period;
    const its = this.items;
    if (tl < 0 || tl > this.total || !its.length) { const p = tl < 0 ? this.first : this.last; return { x: p[0], z: p[1], h: 0, amp: 0, dist: 0, visible: false, tl }; }
    for (let i = 0; i < its.length; i++) {
      const it = its[i]; if (tl > it.t1 && i < its.length - 1) continue;
      const dur = it.t1 - it.t0; const el = clamp(tl - it.t0, 0, dur); const k = dur > 0 ? el / dur : 1;
      if (it.k === 'w') {
        const bt = min(0.7, dur / 2); let h = it.hp; if (it.face !== undefined) h = lerpAngle(h, it.face, sm(0, bt, el)); const hf = it.face !== undefined ? it.face : it.hp; h = lerpAngle(it.face !== undefined ? h : hf, it.hn, sm(dur - bt, dur, el));
        return { x: it.x, z: it.z, h, amp: 0, dist: it.D, visible: true, tl };
      }
      const u = it.mode === 0 ? k : it.mode === 1 ? k * k : it.mode === 2 ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k);
      const bt = min(0.8, dur * 0.5); const h = lerpAngle(it.hp, it.h, bt > 0 ? sm(0, bt, el) : 1);
      const amp = it.mode === 1 ? min(1, k * 4) : it.mode === 2 ? min(1, (1 - k) * 4) : it.mode === 3 ? sin(PI * k) ** 0.5 : 1;
      return { x: lerp(it.a[0], it.b[0], u), z: lerp(it.a[1], it.b[1], u), h, amp, dist: it.D + it.len * u, visible: true, tl };
    }
    return { x: this.last[0], z: this.last[1], h: 0, amp: 0, dist: 0, visible: false, tl };
  }
}
const arc = (cx, cz, r, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push({ p: [cx + cos(a) * r, cz + sin(a) * r] }); } return o; };

// ------------------------------------------------------------------ people (matching the main cast: big head, round eyes, rosy cheeks)
function makePerson(o = {}) {
  const s = o.s || 1; const skin = o.skin || '#f6cfb4'; const shirt = o.shirt || '#e58aa5'; const pants = o.pants || '#5f78a8'; const hair = o.hair || '#6d4d3d';
  const root = new THREE.Group(); const B = new Batch();
  rb(B, shirt, 0, 0.78, 0, 0.38, 0.5, 0.26, 0.12); rb(B, pants, 0, 0.52, 0, 0.36, 0.14, 0.24, 0.06);
  if (o.coat) { rb(B, o.coat, 0, 0.7, 0, 0.42, 0.6, 0.3, 0.14); }
  ball(B, skin, 0, 1.27, 0, 0.27, 0.27, 0.26); ball(B, skin, -0.265, 1.26, 0, 0.05); ball(B, skin, 0.265, 1.26, 0, 0.05);
  ball(B, '#2a2438', -0.095, 1.3, 0.238, 0.038, 0.048, 0.03); ball(B, '#2a2438', 0.095, 1.3, 0.238, 0.038, 0.048, 0.03);
  ball(B, '#ffffff', -0.085, 1.318, 0.262, 0.013, 0.013, 0.01); ball(B, '#ffffff', 0.105, 1.318, 0.262, 0.013, 0.013, 0.01);
  ball(B, '#f4a3ad', -0.16, 1.2, 0.21, 0.055, 0.042, 0.03); ball(B, '#f4a3ad', 0.16, 1.2, 0.21, 0.055, 0.042, 0.03);
  ball(B, '#eab59a', 0, 1.235, 0.262, 0.032); ring(B, '#b4535e', 0, 1.185, 0.248, 0.065, 0.011, 0, 0, PI, PI);
  if (o.hat) { ball(B, o.hat, 0, 1.45, -0.005, 0.285, 0.2, 0.285); ring(B, o.hatBand || '#ffffff', 0, 1.385, 0, 0.255, 0.05, PI / 2); ball(B, o.pom || '#ffffff', 0, 1.64, 0, 0.065); }
  else if (o.bonnet) { ball(B, o.bonnet, 0, 1.38, -0.02, 0.29, 0.22, 0.29); box(B, 'vc', o.bonnet, 0, 1.25, -0.2, 0.46, 0.4, 0.16); }
  else { ball(B, hair, 0, 1.385, -0.03, 0.29, 0.17, 0.29); if (o.long) box(B, 'vc', hair, 0, 1.2, -0.2, 0.5, 0.45, 0.14); if (o.bun) ball(B, hair, 0, 1.62, -0.05, 0.1); }
  if (o.scarf) { ring(B, o.scarf, 0, 1.0, 0, 0.17, 0.06, PI / 2); box(B, 'vc', o.scarf, 0.1, 0.84, 0.15, 0.09, 0.3, 0.05); }
  if (o.apron) rb(B, o.apron, 0, 0.7, 0.115, 0.3, 0.42, 0.04, 0.02);
  const body = new THREE.Group(); B.build(body); root.add(body);
  const mkLimb = (name, x, y, build) => { const g = new THREE.Group(); g.position.set(x, y, 0); const b2 = new Batch(); build(b2); b2.build(g); root.add(g); return g; };
  const sleeve = o.sleeve || shirt;
  const armB = (hold) => (b2) => { cyl(b2, sleeve, 0, -0.19, 0, 0.065, 0.38); ball(b2, sleeve, 0, 0, 0, 0.075); ball(b2, skin, 0, -0.42, 0, 0.07); if (hold) hold(b2); };
  const legB = (b2) => { cyl(b2, pants, 0, -0.2, 0, 0.085, 0.4); rb(b2, o.shoe || '#4a4f66', 0, -0.44, 0.04, 0.15, 0.1, 0.26, 0.04); };
  const p = { root, body, s, armL: mkLimb('aL', -0.25, 0.98, armB(o.holdL)), armR: mkLimb('aR', 0.25, 0.98, armB(o.holdR)), legL: mkLimb('lL', -0.1, 0.46, legB), legR: mkLimb('lR', 0.1, 0.46, legB) };
  p.reset = () => { for (const k of ['armL', 'armR', 'legL', 'legR']) p[k].rotation.set(0, 0, 0); body.position.y = 0; body.rotation.set(0, 0, 0); };
  p.place = (x, y, z, h) => { root.position.set(x, y, z); root.rotation.y = h; root.scale.setScalar(s); p.reset(); };
  p.walk = (ph, amp, armAmp = 1) => { const a = 0.62 * amp; p.legL.rotation.x = sin(ph) * a; p.legR.rotation.x = -sin(ph) * a; p.armL.rotation.x = -sin(ph) * a * 0.85 * armAmp; p.armR.rotation.x = sin(ph) * a * 0.85 * armAmp; body.position.y = abs(cos(ph)) * 0.03 * amp; };
  p.waveR = (ph, k = 1) => { p.armR.rotation.z = lerp(0, 2.55 + 0.35 * sin(ph), k); p.armR.rotation.x = 0; };
  p.sit = () => { p.legL.rotation.x = -PI / 2; p.legR.rotation.x = -PI / 2; };
  return p;
}
const faceDir = (p, x, z) => { p.root.rotation.y = atan2(x, z); };

// ================================================================== the village
/** opts.detail: 3 = detailed, living birds (robins, blue tits, sparrows, snowy owls; perching, hopping, taking off and landing, a circling flock). Without it the village is unchanged. */
export function buildVillage(opts = {}) {
  makeMaterials();
  const group = new THREE.Group(); group.name = 'village50';
  const colliders = []; const dyn = []; const reserved = [];
  const S = new Batch();
  const colBox = (cx, cz, w, d, ry = 0) => { const q = abs(sin(ry)) > 0.7; const hw = (q ? d : w) / 2; const hd = (q ? w : d) / 2; colliders.push({ type: 'box', x0: cx - hw, z0: cz - hd, x1: cx + hw, z1: cz + hd }); reserved.push([cx - hw - 1, cz - hd - 1, cx + hw + 1, cz + hd + 1]); };
  const colCircle = (x, z, r) => colliders.push({ type: 'circle', x, z, r });
  const reserve = (x0, z0, x1, z1) => reserved.push([x0, z0, x1, z1]);
  const free = (x, z, r = 0.8) => !reserved.some((q) => x > q[0] - r && x < q[2] + r && z > q[1] - r && z < q[3] + r);
  // areas owned by the stage and the lane/shop corridor
  reserve(-9.5, -9.5, 9, 8.5); reserve(-5.5, -12.5, 5.5, -4.5); reserve(9, -3.5, 14.5, 3); reserve(-60, -33, 60, -19); reserve(-10, -8, -6, -5);
  reserve(-62, 17.5, 62, 29); reserve(14.5, -15, 24.5, 12); reserve(-24.5, -18.5, -12, 9); reserve(29, 2, 39, 13); reserve(-45, -14, -24, 14); reserve(22, -16, 31, 11);
  const yTop = { road: 0.09, pave: 0.17 };

  // ---------- generic builders (local frame: front of a building is +z) ----------
  const lampGlow = (b, x, y, z, r, c = '#ffffff', g2 = 'halo') => { ball(b, c, x, y, z, r, r, r, 'bulb', USt); ball(b, c, x, y, z, r * 3.2, r * 3.2, r * 3.2, g2, USt); };
  const bulbRun = (b, p0, p1, n, sag, ph = 0, r = 0.045) => {
    let prev = p0;
    for (let i = 1; i <= n; i++) {
      const k = i / n; const pt = [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - sag * 4 * k * (1 - k), lerp(p0[2], p1[2], k)];
      rod(b, '#5b6b7a', prev, pt, 0.008); prev = pt;
      if (i < n) { const c = PASTEL[(i + ph) % PASTEL.length]; lampGlow(b, pt[0], pt[1] - 0.05, pt[2], r, c, (i + ph) % 2 ? 'halo' : 'halo2'); }
    }
  };
  const windowQ = (b, x, y, z, w, h, o = {}) => {
    const t = o.trim || '#ffffff'; b.push(x, y, z, 0);
    box(b, 'win', o.pane || '#fff4dc', 0, 0, 0.02, w - 0.14, h - 0.14, 0.05);
    for (const sx of [-1, 1]) box(b, 'vc', t, sx * (w / 2 - 0.035), 0, 0.05, 0.07, h, 0.1); for (const sy of [-1, 1]) box(b, 'vc', t, 0, sy * (h / 2 - 0.035), 0.05, w, 0.07, 0.1);
    box(b, 'vc', t, 0, 0, 0.06, 0.05, h - 0.1, 0.07); box(b, 'vc', t, 0, 0, 0.06, w - 0.1, 0.05, 0.07);
    if (!o.noSill) box(b, 'vc', t, 0, -h / 2 - 0.04, 0.12, w + 0.18, 0.07, 0.22);
    if (o.curtain) { rb(b, o.curtain, -w / 2 + 0.15, 0.1, 0.09, 0.18, h * 0.75, 0.04, 0.02); rb(b, o.curtain, w / 2 - 0.15, 0.1, 0.09, 0.18, h * 0.75, 0.04, 0.02); }
    if (o.shutter) for (const sx of [-1, 1]) rb(b, o.shutter, sx * (w / 2 + 0.2), 0, 0.06, 0.3, h, 0.06, 0.03);
    if (o.box) { rb(b, '#d8e6f0', 0, -h / 2 - 0.18, 0.3, w + 0.1, 0.18, 0.2, 0.05); for (let i = 0; i < 5; i++) { ball(b, '#4e9a62', -w / 2 + 0.12 + i * (w - 0.2) / 4, -h / 2 - 0.02, 0.3, 0.1, 0.12, 0.1); ball(b, PASTEL[(i + 1) % 6], -w / 2 + 0.12 + i * (w - 0.2) / 4, -h / 2 + 0.03, 0.34, 0.045); } }
    if (o.wreath) { ring(b, '#3f8f5b', 0, 0, 0.13, min(w, h) * 0.3, 0.05); ball(b, '#e0505e', 0, -min(w, h) * 0.3, 0.17, 0.07, 0.05, 0.03); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; ball(b, PASTEL[i], cos(a) * min(w, h) * 0.3, sin(a) * min(w, h) * 0.3, 0.17, 0.03); } }
    b.pop();
  };
  const doorQ = (b, x, w, h, col, o = {}) => {
    b.push(x, 0, 0, 0); box(b, 'vc', '#ffffff', 0, h / 2 + 0.05, 0.03, w + 0.24, h + 0.1, 0.1); rb(b, col, 0, h / 2, 0.08, w, h, 0.07, 0.03);
    box(b, 'win', '#fff4dc', 0, h * 0.7, 0.13, w * 0.5, h * 0.22, 0.02); ball(b, '#ffd978', w * 0.34, h * 0.45, 0.14, 0.04);
    box(b, 'stone', '#d6dae2', 0, 0.06, 0.45, w + 0.7, 0.12, 0.8);
    if (o.wreath !== false) { ring(b, '#3f8f5b', 0, h * 0.62, 0.15, 0.27, 0.07); ball(b, '#e0505e', 0, h * 0.62 - 0.26, 0.2, 0.09, 0.07, 0.04); ball(b, '#e0505e', -0.1, h * 0.62 - 0.3, 0.19, 0.05, 0.08, 0.03); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; ball(b, PASTEL[i % 6], cos(a) * 0.27, h * 0.62 + sin(a) * 0.27, 0.2, 0.03); } }
    b.pop();
  };
  const chimney = (b, x, y, z, col = '#d9a99f') => { box(b, 'brick', col, x, y + 0.7, z, 0.7, 1.4, 0.7); box(b, 'stone', '#d6dae2', x, y + 1.45, z, 0.86, 0.14, 0.86); };
  const smokeSrc = []; const addSmoke = (x, y, z) => smokeSrc.push([x, y, z]);
  /** roof along x with overhang; returns top y */
  const gableRoof = (b, w, d, wallH, rise, roofCol, wallKey, wallCol, ov = 0.38, snow = true) => {
    const gw = prismG(w, d, rise, { slopes: false }); b.add(wallKey, gw, wallCol, 0, wallH, 0);
    const d2 = d + 2 * ov; const r2 = rise * d2 / d; const y0 = wallH - rise * (2 * ov / d);
    b.add('slate', prismG(w + 2 * ov, d2, r2, { ends: false }), roofCol, 0, y0, 0);
    box(b, 'vc', '#ffffff', 0, wallH - 0.03, d / 2 + ov * 0.85, w + 2 * ov, 0.1, 0.05); box(b, 'vc', '#ffffff', 0, wallH - 0.03, -d / 2 - ov * 0.85, w + 2 * ov, 0.1, 0.05);
    if (snow) b.add('snow', prismG(w + 2 * ov, d2, r2, { ends: false }), '#ffffff', 0, y0 + 0.06, 0, 0, 0, 0, 1.0, 1.0, 1.02);
    return y0 + r2;
  };
  /** a generic cottage/house. o: x,z,ry,w,d,h,rise,wallKey,wall,roof,trim,doorCol,floors,chim:[x,z]|null,shutter,curtain,boxes */
  // v9 (opts.palette2): the pale blue / lavender walls and slate roofs melted into the sky; warm honey, terracotta, sage and brick instead
  const P2 = { '#cfe6f6': '#f0c070', '#e3d9f4': '#e9a58c', '#d4efdc': '#b9dca0', '#f4d9dc': '#f2b9a8', '#8d9ab6': '#a8574e', '#8a8fb8': '#8f4d46', '#7f9bbf': '#7a4a3a', '#7a9f9a': '#8b5a43', '#9a8fbe': '#6d4a62', '#c28d9a': '#9c4f4a', '#b58bb4': '#9b5a6a' };
  const recol = (o) => (opts.palette2 ? { ...o, wall: P2[o.wall] || o.wall, roof: P2[o.roof] || o.roof } : o);
  const house = (o0) => {
    const o = recol(o0); const { w, d, h } = o; const fl = o.floors || 1; const H = h * fl; S.push(o.x, 0, o.z, o.ry);
    box(S, 'stone', '#b9bfcb', 0, 0.2, 0, w + 0.14, 0.4, d + 0.14); box(S, o.wallKey || 'plaster', o.wall, 0, H / 2 + 0.2, 0, w, H, d);
    const rt = gableRoof(S, w, d, H + 0.4, o.rise || 1.7, o.roof, o.wallKey || 'plaster', o.wall);
    const doorX = o.doorX !== undefined ? o.doorX : 0; doorQ(S, doorX, 0.95, 2.05, o.doorCol || '#7bb0d9'); S.push(0, 0.4, d / 2, 0);
    for (let f = 0; f < fl; f++) for (const wx of o.winX || [-w * 0.3, w * 0.3]) { if (f === 0 && abs(wx - doorX) < 1.1) continue; windowQ(S, wx, h * 0.55 + f * h, 0, 1.1, 1.15, { trim: o.trim || '#ffffff', shutter: o.shutter, curtain: o.curtain, box: o.boxes && f === 0, wreath: f === 1 || o.wreathAll }); }
    if (fl > 1) windowQ(S, doorX, h * 1.55, 0, 1.0, 1.1, { trim: o.trim || '#ffffff', wreath: true });
    S.pop();
    bulbRun(S, [-w / 2 - 0.2, H + 0.3, d / 2 + 0.45], [w / 2 + 0.2, H + 0.3, d / 2 + 0.45], 14, 0.12, o.ph || 0);
    if (o.chim !== false) { const cx = o.chim ? o.chim[0] : w * 0.28; const cz = o.chim ? o.chim[1] : -d * 0.18; chimney(S, cx, rt - 1.0, cz, o.chimCol); addSmoke(...localToWorld(o, cx, rt + 1.55, cz)); }
    S.pop(); colBox(o.x, o.z, w, d, o.ry);
  };
  const localToWorld = (o, lx, ly, lz) => { const c = cos(o.ry); const s = sin(o.ry); return [o.x + lx * c + lz * s, ly, o.z - lx * s + lz * c]; };
  const fenceRun = (x0, z0, x1, z1, h = 0.8, col = '#ffffff', gaps = []) => {
    const dx = x1 - x0; const dz = z1 - z0; const L = hypot(dx, dz); S.push(x0, 0, z0, atan2(dx, dz));
    const n = floor(L / 0.24);
    for (let i = 0; i <= n; i++) { const s = i * L / n; if (gaps.some((g) => s > g[0] && s < g[1])) continue; box(S, 'vc', col, 0, h / 2 + 0.04, s, 0.035, h, 0.1); if (i % 2 === 0) cone(S, col, 0, h + 0.1, s, 0.06, 0.1, 0, 0, 0); }
    box(S, 'vc', col, 0, h * 0.78, L / 2, 0.04, 0.06, L); box(S, 'vc', col, 0, h * 0.35, L / 2, 0.04, 0.06, L); S.pop();
  };
  const hedge = (x0, z0, x1, z1, h = 0.9, w = 0.7, col = '#4f9a62', lights = false) => {
    const dx = x1 - x0; const dz = z1 - z0; const L = hypot(dx, dz); S.push(x0, 0, z0, atan2(dx, dz)); rb(S, col, 0, h / 2, L / 2, w, h, L, w * 0.4);
    const n = floor(L / 0.7); const r = rnd(floor(x0 * 7 + z0 * 3) + 99);
    for (let i = 0; i <= n; i++) { const s = i * L / n; ball(S, r() > 0.5 ? '#5aa86d' : '#478f5b', (r() - 0.5) * 0.15, h + 0.02, s, w * 0.5, h * 0.3, w * 0.5); if (r() > 0.55) ball(S, '#e0505e', (r() - 0.5) * w * 0.8, h * 0.8, s + 0.1, 0.04); }
    if (lights) bulbRun(S, [0, h + 0.1, 0.1], [0, h + 0.1, L - 0.1], max(4, floor(L / 0.7)), 0.0, 1, 0.04);
    S.pop();
  };
  const pine = (x, z, s = 1, dec = false, seed = 1) => {
    const r = rnd(seed * 31 + 7); const cols = ['#3f8a58', '#4a9a66', '#368050']; cyl(S, '#7a5f50', x, 0.5 * s, z, 0.14 * s, 1.0 * s);
    if (opts.richTrees) { for (let i = 0; i < 6; i++) { const rr2 = (1.55 - i * 0.22) * s; const yy = (0.9 + i * 0.62) * s + 0.5 * s; cone(S, cols[i % 3], x, yy, z, rr2, 1.15 * s); cone(S, '#eef5ff', x, yy + 0.32 * s, z, rr2 * 0.62, 0.55 * s); } dec = dec || s > 1.05 || seed % 3 === 0; if (dec) { for (let i = 0; i < 6; i++) { const a = i * 1.1 + seed; ring(S, '#ffd24a', x, (1.3 + i * 0.5) * s, z, (1.25 - i * 0.18) * s, 0.025 * s, PI / 2); ball(S, ['#e04a5a', '#4a8ae0', '#ffd24a'][i % 3], x + cos(a) * (1.2 - i * 0.18) * s, (1.3 + i * 0.5) * s, z + sin(a) * (1.2 - i * 0.18) * s, 0.09 * s); } cone(S, '#ffd24a', x, 4.55 * s, z, 0.2 * s, 0.4 * s); } } else
    for (let i = 0; i < 4; i++) { const rr2 = (1.5 - i * 0.28) * s; cone(S, cols[i % 3], x, (1.1 + i * 0.85) * s + 0.5 * s, z, rr2, 1.5 * s); }
    if (dec) { for (let i = 0; i < 16; i++) { const lv = r(); const yy = (1.5 + lv * 3.0) * s; const rad = (1.3 - lv * 0.9) * s * 0.85; const a = r() * TAU; lampGlow(S, x + cos(a) * rad, yy, z + sin(a) * rad, 0.055 * s, PASTEL[i % 6], i % 2 ? 'halo' : 'halo2'); ball(S, ['#ff9ec7', '#9fe3ff', '#ffe48a'][i % 3], x + cos(a + 1) * rad * 0.95, yy - 0.3 * s, z + sin(a + 1) * rad * 0.95, 0.07 * s); }
      lampGlow(S, x, 4.9 * s, z, 0.12 * s, '#fff2b0', 'halo'); }
    colCircle(x, z, 0.5 * s);
  };
  const roundTree = (x, z, s = 1, col = '#5aa86d') => { cyl(S, '#7a5f50', x, 0.9 * s, z, 0.16 * s, 1.8 * s); ball(S, col, x, 2.4 * s, z, 1.2 * s, 1.0 * s, 1.2 * s); ball(S, '#68b57a', x + 0.5 * s, 2.9 * s, z + 0.1 * s, 0.8 * s); ball(S, col, x - 0.5 * s, 2.7 * s, z - 0.2 * s, 0.7 * s); colCircle(x, z, 0.4 * s); };
  const lamp = (x, z, ry = 0, tall = 3.6) => {
    S.push(x, 0, z, ry); cyl(S, '#4f6f84', 0, 0.12, 0, 0.17, 0.24); cyl(S, '#4f6f84', 0, tall / 2, 0, 0.055, tall); rod(S, '#4f6f84', [0, tall, 0], [0.4, tall + 0.2, 0], 0.04); rod(S, '#4f6f84', [0.4, tall + 0.2, 0], [0.55, tall + 0.1, 0], 0.04);
    cone(S, '#4f6f84', 0.55, tall + 0.46, 0, 0.2, 0.2); cyl(S, '#4f6f84', 0.55, tall - 0.02, 0, 0.08, 0.06); lampGlow(S, 0.55, tall + 0.15, 0, 0.12, '#ffffff', 'halo');
    ring(S, '#3f8f5b', 0, tall * 0.55, 0, 0.12, 0.04, PI / 2); ball(S, '#e0505e', 0.1, tall * 0.55, 0.05, 0.05); S.pop(); colCircle(x, z, 0.2);
  };
  const signMesh = (text, bg, fg, deco, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: T.sign(text, bg, fg, deco), roughness: 0.6, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.0 })); m.material.emissiveMap = m.material.map; m.userData.sign = true; return m; };
  const signs = [];

  // ================================================================== LANE, PAVEMENTS, CROSSING
  const LZ = 23; // lane centre
  box(S, 'asphalt', '#9aa5b6', 0, 0.045, LZ, 130, 0.09, 6);
  box(S, 'paving', '#c9d0dc', 0, 0.085, 19, 130, 0.17, 2.0); box(S, 'paving', '#c9d0dc', 0, 0.085, 27.3, 130, 0.17, 2.6);
  rb(S, '#e4e8ef', 0, 0.12, 20.05, 130, 0.2, 0.18, 0.05); rb(S, '#e4e8ef', 0, 0.12, 25.95, 130, 0.2, 0.18, 0.05);
  for (let x = -62; x < 62; x += 3.4) if (abs(x - 2) > 3) box(S, 'vc', '#ffffff', x, 0.1, LZ, 1.6, 0.012, 0.16);
  for (let i = 0; i < 7; i++) box(S, 'vc', '#ffffff', 2, 0.1, 20.7 + i * 0.75, 3.4, 0.012, 0.42);
  cyl(S, '#98a3b4', -37, 0.055, 23, 5.2, 0.1); // turning circle
  // belisha beacons at the crossing
  for (const [bx, bz] of [[0.0, 19.4], [4.0, 19.4], [0.0, 26.6], [4.0, 26.6]]) { cyl(S, '#f6f8fb', bx, 1.15, bz, 0.05, 2.0); for (let i = 0; i < 4; i++) cyl(S, '#2f3a4a', bx, 0.35 + i * 0.5, bz, 0.052, 0.25); ball(S, '#fff4a8', bx, 2.3, bz, 0.17, 0.17, 0.17, 'bulb', USl); ball(S, '#fff4a8', bx, 2.3, bz, 0.5, 0.5, 0.5, 'halo', USt); }
  // lamps on both pavements + festoon lights between the north lamps
  const northLamps = []; for (let x = -54; x <= 54; x += 9) { if (abs(x - 2) < 4) continue; lamp(x, 18.05, 0); northLamps.push(x); }
  for (let x = -49.5; x <= 54; x += 18) if (abs(x - 2) > 4 && !(x > -20 && x < 17)) lamp(x, 28.0, PI);
  for (let i = 0; i < northLamps.length - 1; i++) { const a = northLamps[i]; const c = northLamps[i + 1]; if (c - a > 10) continue; bulbRun(S, [a + 0.55, 3.8, 18.05], [c + 0.55, 3.8, 18.05], 12, 0.5, i); }
  // post box, bus stop, benches, bins, planters
  { const px = 17.5; S.push(px, 0, 27.4, PI); cyl(S, '#e25b6a', 0, 0.55, 0, 0.3, 1.1); ball(S, '#e25b6a', 0, 1.1, 0, 0.3, 0.2, 0.3); box(S, 'vc', '#2b2f3a', 0, 0.85, 0.28, 0.3, 0.05, 0.04); cyl(S, '#2b2f3a', 0, 0.12, 0, 0.32, 0.06); ring(S, '#3f8f5b', 0, 1.25, 0, 0.22, 0.05, PI / 2); ball(S, '#fff6c8', 0, 1.42, 0, 0.05, 0.05, 0.05, 'bulb', USt); S.pop(); colCircle(px, 27.4, 0.35); }
  { const bx0 = 22; S.push(bx0, 0, 27.6, PI); // bus shelter (opens to the lane = local +z)
    for (const sx of [-1.3, 1.3]) box(S, 'vc', '#5c748c', sx, 1.2, -0.45, 0.08, 2.4, 0.08), box(S, 'vc', '#5c748c', sx, 1.2, 0.45, 0.08, 2.4, 0.08);
    rb(S, '#e8eef6', 0, 2.45, 0, 2.9, 0.12, 1.2, 0.05); box(S, 'glass', '#cfeaf8', 0, 1.2, -0.45, 2.6, 2.2, 0.03); box(S, 'glass', '#cfeaf8', -1.3, 1.2, 0, 0.03, 2.2, 0.9); box(S, 'glass', '#cfeaf8', 1.3, 1.2, 0, 0.03, 2.2, 0.9);
    rb(S, '#c9a47c', 0, 0.5, -0.2, 2.0, 0.08, 0.4, 0.03); box(S, 'vc', '#5c748c', -0.8, 0.25, -0.2, 0.06, 0.5, 0.3); box(S, 'vc', '#5c748c', 0.8, 0.25, -0.2, 0.06, 0.5, 0.3);
    cyl(S, '#4f6f84', 1.7, 1.4, 0.7, 0.04, 2.8); ball(S, '#4a85c7', 1.7, 2.9, 0.7, 0.3, 0.3, 0.05); bulbRun(S, [-1.3, 2.38, 0.6], [1.3, 2.38, 0.6], 8, 0.1, 2); S.pop(); colBox(bx0, 27.6, 3, 1.4, 0); }
  for (const [bx, bz, br] of [[-24, 27.6, PI], [33, 27.5, PI], [-10, 18.25, 0], [38, 18.25, 0]]) { S.push(bx, 0, bz, br); rb(S, '#c9a47c', 0, 0.5, 0, 1.4, 0.1, 0.45, 0.04); rb(S, '#c9a47c', 0, 0.8, -0.2, 1.4, 0.4, 0.07, 0.03); box(S, 'vc', '#4f6f84', -0.6, 0.25, 0, 0.07, 0.5, 0.4); box(S, 'vc', '#4f6f84', 0.6, 0.25, 0, 0.07, 0.5, 0.4); S.pop(); colBox(bx, bz, 1.5, 0.5, 0); }
  for (const bx of [-18, 7, 28, 44]) { cyl(S, '#6fa8a0', bx, 0.4, 27.9, 0.24, 0.8); cyl(S, '#58918a', bx, 0.82, 27.9, 0.27, 0.08); }
  for (let x = -54; x <= 54; x += 9) { if (abs(x - 2) < 4) continue; rb(S, '#e8eef6', x + 4.5, 0.4, 20.5, 1.2, 0.5, 0.34, 0.1); for (let i = 0; i < 5; i++) ball(S, PASTEL[(i + floor(x)) % 6 < 0 ? 0 : (i + abs(floor(x))) % 6], x + 4.5 - 0.45 + i * 0.22, 0.72, 20.5, 0.11, 0.1, 0.1); }

  // ================================================================== SHOP ROW (south of the lane, fronts face north, local +z = north)
  const SHOP_Z = 28.6; const SD = 7; const SW = 8; const shopFrames = {};
  const shop = (cx, name, o0) => {
    const o = recol(o0); const fz = SHOP_Z + SD / 2; const frame = new THREE.Group(); frame.position.set(cx, 0, fz); frame.rotation.y = PI; group.add(frame); shopFrames[name] = frame;
    S.push(cx, 0, fz, PI);
    const H1 = 3.6; const H = 5.7;
    box(S, 'stone', '#b9bfcb', 0, 0.2, 0, SW + 0.1, 0.4, SD + 0.1);
    // solid mass behind the shop room, upper storey over everything
    box(S, 'plaster', o.wall, 0, H1 / 2 + 0.2, -1.75, SW, H1, 3.5); box(S, 'plaster', o.wall, 0, (H1 + H) / 2 + 0.2, 0, SW, H - H1, SD);
    // front wall with openings (window, door), room inside
    const op = [{ x0: -3.7, x1: 0.5, y0: 0.9, y1: 2.9 }, { x0: 1.3, x1: 2.5, y0: 0.0, y1: 2.55 }];
    const ys = [0.4, H1 + 0.2]; op.forEach((q) => { ys.push(q.y0 + 0.4, q.y1 + 0.4); }); const yy = [...new Set(ys.map((v) => +v.toFixed(3)))].sort((a, b) => a - b);
    for (let i = 0; i < yy.length - 1; i++) {
      const ya = yy[i]; const yb = yy[i + 1]; const cov = op.filter((q) => q.y0 + 0.4 <= ya + 1e-4 && q.y1 + 0.4 >= yb - 1e-4).sort((a, b) => a.x0 - b.x0); let cur = -SW / 2;
      for (const q of cov) { if (q.x0 > cur) box(S, 'plaster', o.wall, (cur + q.x0) / 2, (ya + yb) / 2, SD / 2 - 0.15, q.x0 - cur, yb - ya, 0.3); cur = q.x1; }
      if (cur < SW / 2) box(S, 'plaster', o.wall, (cur + SW / 2) / 2, (ya + yb) / 2, SD / 2 - 0.15, SW / 2 - cur, yb - ya, 0.3);
    }
    // room
    const rz1 = SD / 2 - 0.3; const rz0 = SD / 2 - 3.3; const rm = (rz0 + rz1) / 2; box(S, 'vc', o.floor, 0, 0.43, rm, SW - 0.3, 0.06, rz1 - rz0); box(S, 'vc', o.inner, 0, H1 / 2 + 0.4, rz0 - 0.03, SW - 0.3, H1 - 0.2, 0.06);
    box(S, 'vc', o.inner, -SW / 2 + 0.17, H1 / 2 + 0.4, rm, 0.06, H1 - 0.2, rz1 - rz0); box(S, 'vc', o.inner, SW / 2 - 0.17, H1 / 2 + 0.4, rm, 0.06, H1 - 0.2, rz1 - rz0); box(S, 'vc', '#fbf6ee', 0, H1 + 0.3, rm, SW - 0.3, 0.08, rz1 - rz0);
    for (const lx of [-2, 1.8]) { box(S, 'win', '#fff4dc', lx, H1 + 0.22, rm, 0.9, 0.05, 0.45); }
    // window pane + frames, door
    box(S, 'glass', '#cfeaf8', -1.6, 2.3, SD / 2 - 0.05, 4.2, 2.0, 0.03); box(S, 'vc', o.trim, -1.6, 1.28, SD / 2 + 0.04, 4.5, 0.07, 0.12); box(S, 'vc', o.trim, -1.6, 3.32, SD / 2 + 0.04, 4.5, 0.09, 0.12);
    for (const mx of [-3.0, -1.6, -0.2]) box(S, 'vc', o.trim, mx, 2.3, SD / 2 + 0.03, 0.06, 2.0, 0.08);
    rb(S, o.base, -1.6, 0.85, SD / 2 + 0.04, 4.5, 0.9, 0.2, 0.06);
    rb(S, o.doorCol, 1.9, 1.675, SD / 2 - 0.02, 1.2, 2.55, 0.08, 0.04); box(S, 'glass', '#cfeaf8', 1.9, 2.1, SD / 2 + 0.03, 0.8, 1.2, 0.03); ball(S, '#ffd978', 2.3, 1.5, SD / 2 + 0.1, 0.05);
    box(S, 'stone', '#d6dae2', 1.9, 0.43, SD / 2 + 0.5, 1.6, 0.06, 0.9);
    ring(S, '#3f8f5b', 1.9, 2.25, SD / 2 + 0.07, 0.28, 0.07); ball(S, '#e0505e', 1.9, 1.97, SD / 2 + 0.1, 0.1, 0.07, 0.04); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ball(S, PASTEL[i % 6], 1.9 + cos(a) * 0.28, 2.25 + sin(a) * 0.28, SD / 2 + 0.12, 0.03); }
    // awning: striped slabs + scalloped valance
    const ac = o.awning; const nA = 16; const aw = 8.4 / nA;
    for (let i = 0; i < nA; i++) { const c = ac[i % 2]; const ax = -4.2 + aw * (i + 0.5); S.push(ax, 0, SD / 2, 0); rb(S, c, 0, 3.15, 0.55, aw * 0.99, 0.07, 1.15, 0.025, 0, 0.32); cyl(S, c, 0, 2.76, 1.04, aw * 0.5, 0.06, PI / 2, 0, 0); S.pop(); }
    bulbRun(S, [-4.1, 2.62, SD / 2 + 1.0], [4.1, 2.62, SD / 2 + 1.0], 20, 0.14, o.ph || 0);
    // upper windows with wreaths and curtains
    S.push(0, 0, SD / 2, 0); if (opts.cleanSigns) { windowQ(S, -2.2, 4.75, 0, 1.3, 1.3, { trim: o.trim, curtain: o.curtain, wreath: false, box: false, noSill: true }); } else windowQ(S, -2.2, 4.75, 0, 1.3, 1.3, { trim: o.trim, curtain: o.curtain, wreath: true, box: true }); windowQ(S, 2.2, 4.75, 0, 1.3, 1.3, { trim: o.trim, curtain: o.curtain, wreath: true, box: true }); windowQ(S, 0, 4.75, 0, 0.9, 1.3, { trim: o.trim, curtain: o.curtain, wreath: false, noSill: !!opts.cleanSigns }); S.pop();
    box(S, 'vc', o.trim, 0, H + 0.25, SD / 2 + 0.04, SW + 0.2, 0.2, 0.2);
    const rt = gableRoof(S, SW, SD, H + 0.35, 1.9, o.roof, 'plaster', o.wall, 0.45); void rt;
    if (o.chim !== false) { chimney(S, 2.6, H + 1.2, -1.4, o.chimCol); addSmoke(...localToWorld({ x: cx, z: fz, ry: PI }, 2.6, H + 3.4, -1.4)); }
    S.pop(); colBox(cx, fz, SW, SD, PI);
    const sg = signMesh(o.sign, o.signBg, o.signFg, o.signDeco, 3.9, 1.22); sg.position.set(-1.6, 3.92, SD / 2 + 0.16); frame.add(sg); signs.push(sg);
    if (!opts.cleanSigns) for (const sx of [-3.45, 0.25]) { const hb = new Batch(); rod(hb, '#5c748c', [0, 0, 0], [0, 0.35, 0], 0.012); rod(hb, '#5c748c', [0, 0.35, 0], [0, 0.35, 0.18], 0.012); hb.build(frame); frame.children[frame.children.length - 1].position.set(sx, 3.4, SD / 2 + 0.05); }
    return { frame, rm, rz1 };
  };
  const SH = { // shop style table
    bakery: { cx: -12, wall: '#f4d9dc', trim: '#ffffff', roof: '#8d9ab6', awning: ['#ff9db8', '#ffffff'], doorCol: '#f2a3b6', floor: '#efe3d2', inner: '#fbefe9', base: '#e3a6b6', sign: 'BAKERY', signBg: '#fff2f4', signFg: '#d9718f', signDeco: '#ffb3c8', curtain: '#ffd1dc', chimCol: '#e8b8b2', ph: 0 },
    toy: { cx: -4, wall: '#cfe6f6', trim: '#ffffff', roof: '#b58bb4', awning: ['#6fb7ee', '#ffffff'], doorCol: '#ffd36b', floor: '#e9efe3', inner: '#f3f8ff', base: '#8cc3ea', sign: 'TOYS', signBg: '#f3faff', signFg: '#3f88c5', signDeco: '#ffd36b', curtain: '#c9b6f0', chim: false, ph: 2 },
    flower: { cx: 4, wall: '#d4efdc', trim: '#ffffff', roof: '#7a9f9a', awning: ['#69c488', '#ffffff'], doorCol: '#8fd0a8', floor: '#e6efe0', inner: '#f2fbf2', base: '#8ccaa0', sign: 'FLOWERS', signBg: '#f6fff8', signFg: '#3e9a62', signDeco: '#ff9ec7', curtain: '#f6d4ea', ph: 4 },
    cafe: { cx: 12, wall: '#e3d9f4', trim: '#ffffff', roof: '#8a8fb8', awning: ['#6dc9c4', '#ffffff'], doorCol: '#79c6d9', floor: '#efe8f4', inner: '#f8f2fc', base: '#a89fcf', sign: 'CAFE', signBg: '#f8f4ff', signFg: '#7a64b4', signDeco: '#79d1cc', curtain: '#cfe9f8', chimCol: '#d9c0d6', ph: 1 },
  };
  const R = {}; for (const k of Object.keys(SH)) R[k] = shop(SH[k].cx, k, SH[k]);
  // shop interiors (static) -- local frames: x -4..4 across, z 3.5 = front, room z ~0.2..3.2
  const SI = new Batch();
  const shopLocal = (name, fn) => { const o = SH[name]; SI.push(o.cx, 0, SHOP_Z + SD / 2, PI); fn(SI, o); SI.pop(); };
  shopLocal('bakery', (b) => { // counter, glass case with loaves, oven, shelves (all inside the window range x -3.7..0.5)
    rb(b, '#f6dde2', -1.6, 0.8, 1.95, 3.2, 0.7, 0.7, 0.08); rb(b, '#ffffff', -1.6, 1.17, 1.95, 3.3, 0.06, 0.8, 0.03); box(b, 'glass', '#cfeaf8', -1.6, 1.42, 1.95, 3.1, 0.4, 0.5);
    for (let i = 0; i < 6; i++) { ball(b, i % 2 ? '#e0b88e' : '#ecc79d', -2.9 + i * 0.54, 1.3, 1.95 + (i % 2) * 0.1, 0.17, 0.1, 0.12); ball(b, '#fff4f4', -2.9 + i * 0.54, 1.4, 1.75, 0.08, 0.05, 0.08); }
    rb(b, '#cfd3dc', -3.2, 1.3, 0.6, 1.0, 1.7, 0.6, 0.1); box(b, 'win', '#fff0d0', -3.2, 1.1, 0.92, 0.6, 0.5, 0.03); box(b, 'vc', '#4a4f66', -3.2, 2.35, 0.6, 0.9, 0.5, 0.5);
    for (let s2 = 0; s2 < 3; s2++) { box(b, 'vc', '#c9a47c', -1.2, 1.3 + s2 * 0.6, 0.35, 2.4, 0.06, 0.4); for (let i = 0; i < 5; i++) ball(b, '#e3bb8f', -2.1 + i * 0.45, 1.4 + s2 * 0.6, 0.35, 0.16, 0.1, 0.12); }
    // outside: bread table + chalk board
    rb(b, '#c9a47c', -2.6, 0.5, 4.5, 1.3, 0.08, 0.7, 0.03); for (const sx of [-3.1, -2.1]) box(b, 'vc', '#9b7b58', sx, 0.25, 4.5, 0.06, 0.5, 0.6);
    for (let i = 0; i < 5; i++) ball(b, '#e3bb8f', -3.0 + i * 0.22, 0.62, 4.5, 0.1, 0.07, 0.08);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), new THREE.MeshStandardMaterial({ map: T.board(['Fresh', 'Bread', 'Pies']), roughness: 0.7 })); bd.position.set(0.1, 0.8, 4.4); bd.rotation.x = -0.2; shopFrames.bakery.add(bd); rod(b, '#8a6f55', [-0.4, 0, 4.5], [-0.2, 0.9, 4.35], 0.025); rod(b, '#8a6f55', [0.6, 0, 4.5], [0.4, 0.9, 4.35], 0.025);
  });
  shopLocal('toy', (b) => {
    box(b, 'vc', '#e8d6b8', -1.9, 1.35, 2.75, 3.4, 0.06, 0.7); box(b, 'vc', '#e8d6b8', -3.0, 2.3, 2.0, 1.4, 0.06, 0.5);
    const tb = (x, y, z, c, s = 0.28) => { rb(b, c, x, y, z, s, s, s, 0.04); }; tb(-3.2, 1.52, 2.8, '#ff9ec7'); tb(-2.85, 1.52, 2.8, '#9fe3ff'); tb(-3.02, 1.82, 2.8, '#ffe48a');
    ball(b, '#d9b48c', -0.6, 1.55, 2.8, 0.22, 0.24, 0.2); ball(b, '#d9b48c', -0.6, 1.9, 2.8, 0.17); ball(b, '#d9b48c', -0.73, 2.04, 2.8, 0.07); ball(b, '#d9b48c', -0.47, 2.04, 2.8, 0.07); ball(b, '#f1d9bd', -0.6, 1.86, 2.95, 0.07, 0.06, 0.04); ball(b, '#2a2438', -0.66, 1.93, 2.95, 0.02); ball(b, '#2a2438', -0.54, 1.93, 2.95, 0.02); ball(b, '#ff9ec7', -0.6, 1.7, 2.96, 0.08, 0.04, 0.03);
    for (let i = 0; i < 4; i++) ball(b, PASTEL[i], -2.0 + i * 0.3, 1.54, 2.9, 0.12, 0.12, 0.12);
    ring(b, '#9b7b58', -3.0, 2.34, 2.0, 0.5, 0.025, PI / 2);
    for (let s2 = 0; s2 < 3; s2++) { box(b, 'vc', '#e8d6b8', -1.8, 1.2 + s2 * 0.75, 0.45, 3.6, 0.06, 0.45); for (let i = 0; i < 7; i++) tb(-3.3 + i * 0.5, 1.37 + s2 * 0.75, 0.45, PASTEL[(i + s2) % 6], 0.26 - (i % 2) * 0.05); }
    rb(b, '#bfe0f5', -1.0, 0.8, 1.9, 1.6, 0.7, 0.6, 0.06);
    for (let i = 0; i < 4; i++) { rb(b, PASTEL[(i + 2) % 6], 3.4 + (i % 2) * 0.4, 0.3, 4.6 + i * 0.1, 0.42, 0.32 + i * 0.03, 0.42, 0.05); ring(b, '#ffffff', 3.4 + (i % 2) * 0.4, 0.5, 4.6 + i * 0.1, 0.1, 0.02); }
  });
  shopLocal('flower', (b) => {
    for (let s2 = 0; s2 < 3; s2++) { box(b, 'vc', '#d8c9a8', -1.6, 1.0 + s2 * 0.75, 0.5, 3.6, 0.06, 0.5); for (let i = 0; i < 6; i++) { cyl(b, '#c4e2d0', -3.2 + i * 0.58, 1.13 + s2 * 0.75, 0.5, 0.12, 0.2); ball(b, '#4e9a62', -3.2 + i * 0.58, 1.3 + s2 * 0.75, 0.5, 0.14, 0.12, 0.14); ball(b, PASTEL[(i + s2) % 6], -3.2 + i * 0.58, 1.42 + s2 * 0.75, 0.52, 0.08); } }
    rb(b, '#d8f0e2', -1.0, 0.8, 1.9, 1.7, 0.7, 0.6, 0.06); for (let i = 0; i < 5; i++) { ball(b, PASTEL[i % 6], -1.6 + i * 0.3, 1.3, 1.9, 0.1); cyl(b, '#c4e2d0', -1.6 + i * 0.3, 1.2, 1.9, 0.08, 0.14); }
    const crate = (x, z, items) => { rb(b, '#c9a47c', x, 0.22, z, 0.8, 0.4, 0.55, 0.04); for (let i = 0; i < 6; i++) ball(b, items[i % items.length], x - 0.26 + (i % 3) * 0.26, 0.46, z - 0.12 + floor(i / 3) * 0.24, 0.12); };
    crate(-3.2, 4.55, ['#e2565f', '#f08a8a']); crate(-2.3, 4.55, ['#cfe38a', '#b5d87a']); crate(-1.4, 4.55, ['#7fc48a', '#9bd6a0']); crate(-0.5, 4.55, ['#ffd36b', '#ffe38a']);
    for (let i = 0; i < 4; i++) { cyl(b, '#8fb8d8', 0.6 + i * 0.55, 0.3, 4.8, 0.2, 0.6); for (let j = 0; j < 5; j++) ball(b, PASTEL[(i + j) % 6], 0.6 + i * 0.55 + (j - 2) * 0.09, 0.7 + (j % 2) * 0.1, 4.8 + (j % 3 - 1) * 0.07, 0.1); }
    box(b, 'vc', '#9b7b58', 3.3, 0.9, 4.5, 0.06, 1.8, 0.06); box(b, 'vc', '#9b7b58', 3.9, 0.9, 4.5, 0.06, 1.8, 0.06); box(b, 'vc', '#9b7b58', 3.6, 1.7, 4.5, 0.7, 0.05, 0.05); for (let i = 0; i < 2; i++) { ring(b, '#3f8f5b', 3.4 + i * 0.4, 1.4, 4.5, 0.2, 0.06); ball(b, '#e0505e', 3.4 + i * 0.4, 1.2, 4.55, 0.07); }
    for (let i = 0; i < 3; i++) { cyl(b, '#7a5f50', -3.4 + i * 0.7, 0.2, 5.3, 0.05, 0.3); for (let k = 0; k < 3; k++) cone(b, k % 2 ? '#4a9a66' : '#3f8a58', -3.4 + i * 0.7, 0.55 + k * 0.28, 5.3, 0.33 - k * 0.07, 0.45); ball(b, '#ffe48a', -3.4 + i * 0.7, 1.28, 5.3, 0.05); }
  });
  shopLocal('cafe', (b) => {
    rb(b, '#d9d0ec', -1.4, 0.8, 0.95, 2.4, 0.7, 0.6, 0.06); box(b, 'vc', '#4a4f66', -0.6, 1.45, 0.75, 0.5, 0.45, 0.35); for (let i = 0; i < 4; i++) cyl(b, '#ffffff', -2.4 + i * 0.25, 1.2, 0.95, 0.06, 0.1);
    for (let i = 0; i < 3; i++) { cyl(b, '#5c748c', -2.8 + i * 1.4, 2.95, 1.9, 0.01, 0.9); ball(b, '#fff6c8', -2.8 + i * 1.4, 2.5, 1.9, 0.18, 0.12, 0.18, 'win'); }
    for (let i = 0; i < 3; i++) { rb(b, '#e8defa', -3.0 + i * 1.2, 0.72, 2.3, 0.8, 0.06, 0.8, 0.03); box(b, 'vc', '#a89fcf', -3.0 + i * 1.2, 0.55, 2.3, 0.07, 0.3, 0.07); }
    const tbl = (x, z) => { cyl(b, '#ffffff', x, 0.72, z, 0.38, 0.05); cyl(b, '#a89fcf', x, 0.36, z, 0.04, 0.72); cyl(b, '#a89fcf', x, 0.03, z, 0.22, 0.05); cyl(b, '#ffffff', x - 0.1, 0.78, z, 0.06, 0.08); cyl(b, '#ffe0e6', x + 0.15, 0.77, z + 0.1, 0.05, 0.06); for (const ox of [0.62, -0.62]) { cyl(b, '#79d1cc', x + ox, 0.45, z, 0.2, 0.05); for (const lx of [-0.12, 0.12]) { box(b, 'vc', '#79d1cc', x + ox + lx, 0.22, z - 0.1, 0.03, 0.44, 0.03); box(b, 'vc', '#79d1cc', x + ox + lx, 0.22, z + 0.1, 0.03, 0.44, 0.03); } box(b, 'vc', '#79d1cc', x + ox + (ox > 0 ? 0.17 : -0.17), 0.7, z, 0.04, 0.34, 0.3); } };
    tbl(-2.6, 5.15); tbl(-0.4, 5.15); tbl(1.9, 5.15); tbl(4.1, 5.15);
    const mb = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.0), new THREE.MeshStandardMaterial({ map: T.board(['Cocoa', 'Cakes', 'Tea']), roughness: 0.7 })); mb.position.set(3.0, 0.8, 3.9); mb.rotation.x = -0.15; shopFrames.cafe.add(mb);
  });
  SI.build(group);


  // ================================================================== OTHER HOUSES (each with its own activity) + fences/hedges/gardens
  const Hs = {
    washing: { x: 27, z: -9, ry: -PI / 2, w: 7, d: 6, h: 2.7, floors: 1, rise: 1.8, wall: '#f6e7b4', roof: '#9a8fbe', doorCol: '#7bb0d9', shutter: '#9fd0b8', boxes: true, curtain: '#ffffff', ph: 1 },
    tree: { x: 28, z: 5.5, ry: -PI / 2, w: 7, d: 6, h: 2.7, floors: 1, rise: 1.8, wall: '#cfe6f6', roof: '#c28d9a', doorCol: '#ff9ec7', ph: 3, chim: [1.8, -1.0] },
    snowman: { x: -26.5, z: 2, ry: PI / 2, w: 7, d: 6, h: 2.7, floors: 1, rise: 1.8, wall: '#d4efdc', roof: '#7f9bbf', doorCol: '#ffd36b', shutter: '#ff9ec7', boxes: true, curtain: '#ffffff', ph: 5 },
    swing: { x: -27, z: -11, ry: PI / 2, w: 6.4, d: 5.6, h: 2.6, floors: 2, rise: 1.6, wall: '#f4d9dc', roof: '#8d9ab6', doorCol: '#79c6d9', shutter: '#ffffff', ph: 0, winX: [-1.8, 1.8] },
  };
  house(Hs.washing); house(Hs.snowman); house(Hs.swing);
  // the tree-trimming house: big bay window with an interior room (room z 0..2.7, front wall z 2.7..3.0)
  { const o = Hs.tree; const w = o.w; const d = o.d; const H = o.h; S.push(o.x, 0, o.z, o.ry);
    box(S, 'stone', '#b9bfcb', 0, 0.2, 0, w + 0.14, 0.4, d + 0.14); box(S, 'plaster', o.wall, 0, H / 2 + 0.2, -1.5, w, H, 3.0);
    box(S, 'plaster', o.wall, -w / 2 + 0.15, H / 2 + 0.2, 1.35, 0.3, H, 2.7); box(S, 'plaster', o.wall, w / 2 - 0.15, H / 2 + 0.2, 1.35, 0.3, H, 2.7);
    box(S, 'plaster', o.wall, 0, 2.6 + (H - 2.4) / 2 + 0.2 - 0.2, 2.85, w, H - 2.4 + 0.0, 0.3); box(S, 'plaster', o.wall, 0, 0.65 + 0.2, 2.85, w, 0.9, 0.3);
    box(S, 'plaster', o.wall, -2.75, 1.7, 2.85, 1.5, 1.7, 0.3); box(S, 'plaster', o.wall, 2.75, 1.7, 2.85, 1.5, 1.7, 0.3);
    box(S, 'vc', '#efe2cf', 0, 0.45, 1.35, w - 0.3, 0.06, 2.7); box(S, 'vc', '#fbefe9', 0, H / 2 + 0.3, 0.05, w - 0.3, H - 0.3, 0.06); box(S, 'vc', '#fbefe9', 0, H + 0.1, 1.35, w - 0.3, 0.08, 2.7);
    box(S, 'win', '#fff4dc', 0.4, H + 0.04, 1.5, 1.1, 0.05, 0.5);
    box(S, 'glass', '#cfeaf8', 0, 1.75, 2.82, 4.0, 1.7, 0.03); box(S, 'vc', '#ffffff', 0, 0.9, 3.03, 4.2, 0.07, 0.12); box(S, 'vc', '#ffffff', 0, 2.62, 3.03, 4.2, 0.07, 0.12); for (const mx of [-2.0, -0.67, 0.67, 2.0]) box(S, 'vc', '#ffffff', mx, 1.75, 3.03, 0.06, 1.8, 0.08);
    rb(S, '#e8f0f8', 0, 0.7, 3.3, 4.4, 0.2, 0.5, 0.08); for (let i = 0; i < 9; i++) { ball(S, '#4e9a62', -1.9 + i * 0.48, 0.9, 3.33, 0.12, 0.13, 0.12); ball(S, PASTEL[i % 6], -1.9 + i * 0.48, 0.98, 3.4, 0.05); }
    cyl(S, '#7a5f50', 0, 0.65, 1.6, 0.08, 0.4); for (let i = 0; i < 4; i++) cone(S, i % 2 ? '#4a9a66' : '#3f8a58', 0, 1.0 + i * 0.4, 1.6, 0.85 - i * 0.18, 0.7);
    ball(S, '#ffe48a', 0, 2.45, 1.6, 0.1, 0.1, 0.1, 'bulb', USl); for (let i = 0; i < 14; i++) { const lv = i / 14; const a = i * 2.4; const rad = 0.75 - lv * 0.55; lampGlow(S, cos(a) * rad, 1.25 + lv * 1.0, 1.6 + sin(a) * rad * 0.9 + 0.08, 0.04, PASTEL[i % 6], i % 2 ? 'halo' : 'halo2'); }
    rb(S, '#cfe0f4', 2.5, 0.75, 0.7, 0.9, 0.6, 1.0, 0.1); for (let i = 0; i < 3; i++) rb(S, PASTEL[i], 0.9 + i * 0.28, 0.58, 2.1, 0.24, 0.2, 0.24, 0.04);
    doorQ(S, 2.75, 0.95, 2.05, o.doorCol); S.push(0, 0.4, d / 2, 0); windowQ(S, -2.75, 2.2, 0, 1.0, 1.1, { wreath: true, curtain: '#ffffff' }); S.pop();
    const rt = gableRoof(S, w, d, H + 0.4, o.rise, o.roof, 'plaster', o.wall); bulbRun(S, [-w / 2 - 0.2, H + 0.3, d / 2 + 0.45], [w / 2 + 0.2, H + 0.3, d / 2 + 0.45], 14, 0.12, o.ph);
    chimney(S, o.chim[0], rt - 1.0, o.chim[1]); addSmoke(...localToWorld(o, o.chim[0], rt + 1.55, o.chim[1])); S.pop(); colBox(o.x, o.z, w, d, o.ry);
  }
  // far houses on both edges (distant life): smoke, lit windows
  house({ x: 40, z: 14, ry: -PI / 2, w: 6, d: 5.5, h: 2.6, floors: 1, rise: 1.6, wall: '#f4d9dc', roof: '#8d9ab6', doorCol: '#79c6d9', shutter: '#ffffff', ph: 2 });
  house({ x: -40, z: 10, ry: PI / 2, w: 6, d: 5.5, h: 2.6, floors: 2, rise: 1.6, wall: '#cfe6f6', roof: '#c28d9a', doorCol: '#ffd36b', boxes: true, ph: 4, winX: [-1.5, 1.5] });
  house({ x: 40, z: -6, ry: -PI / 2, w: 6, d: 5.5, h: 2.6, floors: 1, rise: 1.6, wall: '#e3d9f4', roof: '#7a9f9a', doorCol: '#ff9ec7', ph: 0 });
  house({ x: -41, z: -8, ry: PI / 2, w: 6, d: 5.5, h: 2.6, floors: 1, rise: 1.6, wall: '#f6e7b4', roof: '#8a8fb8', doorCol: '#7bb0d9', ph: 3 });
  // south-side cottages along the lane (fronts face north)
  house({ x: 26, z: 33, ry: PI, w: 6.4, d: 5.6, h: 2.6, floors: 2, rise: 1.7, wall: '#f4d9dc', roof: '#8d9ab6', doorCol: '#79c6d9', boxes: true, ph: 1, winX: [-1.8, 1.8] });
  house({ x: 34.5, z: 32.5, ry: PI, w: 5.6, d: 5.0, h: 2.6, floors: 1, rise: 1.5, wall: '#d4efdc', roof: '#c28d9a', doorCol: '#ffd36b', shutter: '#ffffff', ph: 3 });
  house({ x: -22, z: 33, ry: PI, w: 6, d: 5.4, h: 2.6, floors: 1, rise: 1.6, wall: '#cfe6f6', roof: '#7f9bbf', doorCol: '#ff9ec7', boxes: true, ph: 5 });
  // garden fences, gates, hedges (gaps are the front paths)
  fenceRun(14.2, -14, 14.2, -4.5, 0.8, '#ffffff'); fenceRun(14.2, 3.8, 14.2, 11, 0.8, '#ffffff'); fenceRun(14.2, -4.5, 24, -4.5, 0.7, '#ffffff'); fenceRun(14.2, 3.8, 24, 3.8, 0.7, '#ffffff');
  fenceRun(-12.5, -3.2, -12.5, 7.5, 0.8, '#ffffff', [[4.5, 6.3]]); fenceRun(-12.5, -3.2, -23, -3.2, 0.7, '#ffffff'); fenceRun(-12.5, 7.5, -23, 7.5, 0.7, '#ffffff');
  fenceRun(-13, -17, -13, -5.5, 0.8, '#ffffff'); fenceRun(-13, -17, -23.5, -17, 0.7, '#ffffff'); fenceRun(-13, -5.5, -23.5, -5.5, 0.7, '#ffffff');
  hedge(14.5, 11.2, 30, 11.2, 0.9, 0.7, '#4f9a62', true); hedge(-12.4, 8.2, -26, 8.2, 0.9, 0.7, '#4f9a62', true); hedge(20, 16, 38, 16, 0.8, 0.6, '#58a56a');
  hedge(24, 27.3 + 1.5, 36, 27.3 + 1.5, 0.8, 0.5, '#58a56a'); hedge(-14, 30, -30, 30, 0.8, 0.5, '#58a56a', true); hedge(-18, 36.5, -30.5, 36.5, 0.8, 0.5, '#58a56a');
  // front paths from the doors to the lane (paving) and the cottage path
  box(S, 'paving', '#d3d8e2', 12, 0.06, 15, 1.3, 0.12, 8.8); box(S, 'paving', '#d3d8e2', 12, 0.06, 11, 1.3, 0.12, 0.4);
  box(S, 'paving', '#d3d8e2', 21.5, 0.06, -9, 5.0, 0.1, 1.1); box(S, 'paving', '#d3d8e2', 22.5, 0.06, 5.5, 6.0, 0.1, 1.1);
  box(S, 'paving', '#d3d8e2', -20.5, 0.06, 2, 7.0, 0.1, 1.1); box(S, 'paving', '#d3d8e2', -21.5, 0.06, -11, 7.0, 0.1, 1.1);

  // ================================================================== CHURCH + CLOCK TOWER (south-west, faces north), christmas tree, market stalls
  const CH = { x: -38, z: 41.5 }; // frame origin; local +z = north (world -z); tower front at local z 2.5, nave behind (local -z)
  const clockHands = [];
  { S.push(CH.x, 0, CH.z, PI);
    box(S, 'stone', '#b0b6c4', 0, 0.3, 0, 5.8, 0.6, 5.8); box(S, 'brick', '#f1d7d0', 0, 5.7, 0, 5.0, 10.2, 5.0);
    for (const [sx, sz] of [[-2.5, 2.5], [2.5, 2.5], [-2.5, -2.5], [2.5, -2.5]]) box(S, 'stone', '#d6dae2', sx, 5.7, sz, 0.34, 10.3, 0.34);
    box(S, 'stone', '#d6dae2', 0, 10.9, 0, 5.4, 0.3, 5.4); box(S, 'brick', '#f1d7d0', 0, 12.1, 0, 4.4, 2.2, 4.4);
    for (const [ox, oz, ry] of [[0, 2.22, 0], [0, -2.22, 0], [2.22, 0, PI / 2], [-2.22, 0, PI / 2]]) { S.push(ox, 12.0, oz, ry); box(S, 'vc', '#4a4f66', 0, -0.2, 0.02, 1.0, 1.3, 0.1); ball(S, '#4a4f66', 0, 0.45, 0.02, 0.5, 0.5, 0.05); S.pop(); }
    ball(S, '#ffd36b', 0, 11.8, 0, 0.35, 0.4, 0.35);
    S.add('slate', new THREE.ConeGeometry(3.3, 5.8, 4), '#7f9bbf', 0, 16.4, 0, 0, PI / 4, 0); cone(S, '#7f9bbf', 0, 19.6, 0, 0.3, 1.6, 0, 0, 0); S.add('snow', new THREE.ConeGeometry(3.3, 5.8, 4), '#ffffff', 0, 16.46, 0, 0, PI / 4, 0, 1.01, 1.0, 1.01);
    box(S, 'vc', '#ffd36b', 0, 20.8, 0, 0.1, 0.9, 0.1); box(S, 'vc', '#ffd36b', 0, 20.9, 0, 0.5, 0.09, 0.09);
    box(S, 'stone', '#d6dae2', 0, 0.35, 3.1, 3.0, 0.3, 1.2); rb(S, '#7f6aae', 0, 1.35, 2.54, 1.5, 2.1, 0.12, 0.05); S.add('vc', new THREE.CylinderGeometry(0.75, 0.75, 0.12, 14, 1, false, 0, PI), '#7f6aae', 0, 2.4, 2.54, PI / 2, PI, 0);
    ring(S, '#3f8f5b', 0, 1.7, 2.66, 0.38, 0.09); ball(S, '#e0505e', 0, 1.3, 2.7, 0.13, 0.09, 0.05); for (let i = 0; i < 8; i++) ball(S, PASTEL[i % 6], cos(i / 8 * TAU) * 0.38, 1.7 + sin(i / 8 * TAU) * 0.38, 2.72, 0.04);
    box(S, 'brick', '#f1d7d0', 0, 2.5, -7.5, 6.2, 5.0, 10);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const zz = -4.4 - i * 2.9; const cc = ['#9fd0f0', '#f6c4dc', '#cfe9b0'][i]; S.push(sx * 3.14, 0, zz, sx * PI / 2); box(S, 'vc', '#ffffff', 0, 2.6, 0.02, 1.2, 2.0, 0.08); box(S, 'vc', cc, 0, 2.5, 0.07, 0.9, 1.5, 0.05); S.add('vc', new THREE.CylinderGeometry(0.45, 0.45, 0.05, 12, 1, false, 0, PI), cc, 0, 3.25, 0.07, PI / 2, PI, 0); box(S, 'vc', '#ffffff', 0, 2.5, 0.1, 0.06, 1.7, 0.04); S.pop(); }
    S.push(0, 0, -7.5, PI / 2); gableRoof(S, 10.2, 6.2, 5.0, 2.8, '#7f9bbf', 'brick', '#f1d7d0', 0.4); S.pop(); bulbRun(S, [-2.9, 4.9, 2.9], [2.9, 4.9, 2.9], 10, 0.0, 3);
    S.pop();
  }
  colBox(CH.x, CH.z + 5, 6.2, 15, 0); reserve(CH.x - 5, CH.z - 4, CH.x + 5, CH.z + 14);
  // churchyard: low wall, lanterns, christmas tree on the green, market stalls
  pine(-27, 31, 1.6, true, 3); pine(-22, 36.5, 1.0, false, 4);
  for (const sx of [-1, 1]) { S.push(sx * 4.2 + -27.5 + 0, 0, 35.5, 0); S.pop(); }
  for (let i = 0; i < 2; i++) { // market stalls with striped roofs, lights, goodies
    const sx = -17 + i * 4.2; const sz = 33; S.push(sx, 0, sz, PI);
    for (const [ax, az] of [[-1.1, -0.5], [1.1, -0.5], [-1.1, 0.5], [1.1, 0.5]]) box(S, 'vc', '#9b7b58', ax, 1.2, az, 0.07, 2.4, 0.07); rb(S, '#c9a47c', 0, 0.9, 0.5, 2.4, 0.9, 0.5, 0.05);
    for (let k = 0; k < 8; k++) rb(S, k % 2 ? '#ffffff' : (i ? '#69c488' : '#ff9db8'), -1.3 + 0.37 * k + 0.18, 2.55, 0, 0.36, 0.06, 1.5, 0.02, 0, 0, 0.0);
    for (let k = 0; k < 5; k++) { ball(S, PASTEL[(k + i * 2) % 6], -0.8 + k * 0.4, 1.5, 0.5, 0.13); } for (let k = 0; k < 4; k++) rb(S, PASTEL[(k + 3) % 6], -0.6 + k * 0.4, 1.4, 0.5, 0.2, 0.22, 0.2, 0.04);
    bulbRun(S, [-1.2, 2.45, 0.75], [1.2, 2.45, 0.75], 8, 0.1, i); S.pop(); colBox(sx, sz, 2.4, 1.4, 0);
  }
  // ================================================================== POND (north-west of the lane) with rim stones, reeds, lilies, bench
  const PD = { x: -19, z: 14.6, a: 5.4, b: 3.0 };
  { const pg = new THREE.CircleGeometry(1, 40); const pm = new THREE.Mesh(pg, M.water); pm.rotation.x = -PI / 2; pm.position.set(PD.x, 0.07, PD.z); pm.scale.set(PD.a, PD.b, 1); group.add(pm);
    const rr2 = rnd(77); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; const k = 1.08 + rr2() * 0.1; ball(S, ['#c9ced8', '#d6dae2', '#b9bfcb'][i % 3], PD.x + cos(a) * PD.a * k, 0.12, PD.z + sin(a) * PD.b * k, 0.34 + rr2() * 0.2, 0.2 + rr2() * 0.1, 0.34 + rr2() * 0.2, 'vc', USl); }
    for (let i = 0; i < 9; i++) { const a = 3.4 + i * 0.22; const rx = PD.x + cos(a) * PD.a * 1.0; const rz = PD.z + sin(a) * PD.b * 1.0; for (let j = 0; j < 4; j++) rod(S, '#6f9d5e', [rx + j * 0.05, 0.1, rz], [rx + j * 0.12 - 0.1, 0.9 + 0.25 * ((i + j) % 3), rz + 0.06], 0.02); ball(S, '#7a5f50', rx + 0.1, 1.0 + 0.2 * (i % 3), rz + 0.06, 0.04, 0.12, 0.04); }
    for (let i = 0; i < 7; i++) { const a = i * 0.9; ball(S, '#58b06c', PD.x + cos(a) * PD.a * 0.6, 0.085, PD.z + sin(a) * PD.b * 0.55, 0.32, 0.015, 0.32, 'vc', USl); if (i % 2) ball(S, '#ffb3cf', PD.x + cos(a) * PD.a * 0.6 + 0.08, 0.12, PD.z + sin(a) * PD.b * 0.55, 0.09, 0.05, 0.09); }
    colCircle(PD.x, PD.z, 3.2); reserve(PD.x - 6.5, PD.z - 4, PD.x + 6.5, PD.z + 4);
    S.push(PD.x - 6.8, 0, PD.z, PI / 2); rb(S, '#c9a47c', 0, 0.5, 0, 1.4, 0.1, 0.45, 0.04); rb(S, '#c9a47c', 0, 0.8, -0.2, 1.4, 0.4, 0.07, 0.03); box(S, 'vc', '#4f6f84', -0.6, 0.25, 0, 0.07, 0.5, 0.4); box(S, 'vc', '#4f6f84', 0.6, 0.25, 0, 0.07, 0.5, 0.4); S.pop(); colBox(PD.x - 6.8, PD.z, 0.6, 1.5, 0);
    roundTree(PD.x - 8.6, PD.z - 1.5, 1.2); pine(PD.x + 6.4, PD.z - 3.5, 1.1, false, 8);
  }
  // ================================================================== trees, scatter, garden furniture, windmill, outdoor extras
  { const r = rnd(2026); let placed = 0;
    for (let tries = 0; tries < 700 && placed < 120; tries++) {
      const side = r(); let x; let z;
      if (side < 0.34) { x = lerp(16, 62, r()); z = lerp(-18, 16, r()); } else if (side < 0.62) { x = -lerp(14, 62, r()); z = lerp(-18, 12, r()); } else if (side < 0.84) { x = lerp(-62, 62, r()); z = lerp(37, 52, r()); } else { x = lerp(-62, 62, r()); z = lerp(30, 40, r()); }
      if (!free(x, z, 1.4)) continue; if (abs(x) < 14 && z < 16) continue; if (x > -10 && x < 8 && z < 17.5) continue;
      const kind = r(); const s = 0.8 + r() * 0.9; if (kind < 0.55) pine(x, z, s, r() > 0.78, placed + 5); else roundTree(x, z, s * 0.9, r() > 0.5 ? '#5aa86d' : '#6ab67c'); reserve(x - 1.2, z - 1.2, x + 1.2, z + 1.2); placed++;
    } }
  // snowman family garden props, washing line poles, swing tree, sled, tree stumps and stacked logs
  { // washing line (east house): two poles
    for (const pz of [-12.2, -5.8]) { cyl(S, '#9b7b58', 19.2, 1.2, pz, 0.05, 2.4); }
    rod(S, '#e8eef6', [19.2, 2.3, -12.2], [19.2, 2.3, -5.8], 0.012); box(S, 'vc', '#d9b48c', 19.0, 0.2, -11.0, 0.9, 0.4, 0.5); // basket on the floor
    // snowman garden: sled, little tree stumps
    rb(S, '#e25b6a', -15.6, 0.1, 6, 1.0, 0.07, 0.4, 0.03); box(S, 'vc', '#c9a47c', -15.6, 0.04, 5.8, 1.0, 0.03, 0.04); box(S, 'vc', '#c9a47c', -15.6, 0.04, 6.2, 1.0, 0.03, 0.04);
    // swing frame + big tree (west house 2)
    const sx = -17.8; const sz = -12.0; cyl(S, '#7a5f50', sx, 1.7, sz - 2.2, 0.28, 3.4); ball(S, '#5aa86d', sx, 4.1, sz - 2.2, 2.0, 1.5, 2.0); ball(S, '#68b57a', sx + 1.2, 4.4, sz - 2.0, 1.2); ball(S, '#5aa86d', sx - 1.3, 4.2, sz - 2.4, 1.1);
    rod(S, '#7a5f50', [sx, 3.0, sz - 2.2], [sx, 3.0, sz + 1.4], 0.1); colCircle(sx, sz - 2.2, 0.5); 
    // logs + presents + lanterns on the east side
    for (let i = 0; i < 6; i++) cyl(S, '#a07c5e', 22 + (i % 3) * 0.35, 0.18 + floor(i / 3) * 0.32, -14.2, 0.17, 0.9, 0, 0, PI / 2);
    for (let i = 0; i < 3; i++) { rb(S, PASTEL[i + 1], 21.5 + i * 0.4, 0.6 + 0.0, 6.2, 0.35, 0.35, 0.35, 0.04); }
  }
  // windmill (east edge, in front of the spruce band): turning sails
  const WM = { x: 40, z: -14 };
  { S.push(WM.x, 0, WM.z, 0); S.add('vc', new THREE.CylinderGeometry(0.85, 1.45, 6.2, 14), '#f6eee0', 0, 3.1, 0); S.add('vc', new THREE.CylinderGeometry(1.45, 1.55, 0.4, 14), '#8d9ab6', 0, 0.2, 0); S.add('slate', new THREE.ConeGeometry(1.25, 1.8, 14), '#7f9bbf', 0, 7.1, 0); rb(S, '#7f6aae', 0, 0.9, 1.35, 0.9, 1.6, 0.1, 0.04); rod(S, '#8a6f55', [0, 5.7, 0], [0, 5.7, 1.0], 0.14);
    for (let i = 0; i < 3; i++) ball(S, '#fff4dc', 0, 2.6 + i * 1.3, 1.05 - 0.2 * i, 0.22, 0.28, 0.06, 'win'); S.pop(); colCircle(WM.x, WM.z, 1.6); reserve(WM.x - 3, WM.z - 3, WM.x + 3, WM.z + 3); }
  S.build(group, { receive: true });

  // windmill sails (animated)
  const sails = new THREE.Group(); { const b = new Batch(); ball(b, '#ffd36b', 0, 0, 0, 0.35, 0.35, 0.3);
    for (let i = 0; i < 4; i++) { b.push(0, 0, 0, 0); const a = i * PI / 2; const c = cos(a); const s2 = sin(a); const pt = (r2, o2) => [-s2 * o2 + c * 0 + 0, 0, 0]; void pt;
      rod(b, '#8a6f55', [0, 0, 0.05], [-s2 * 3.9, c * 3.9, 0.05], 0.06); for (let k = 0; k < 6; k++) { const r2 = 0.9 + k * 0.5; rod(b, '#8a6f55', [-s2 * r2 + c * 0.0, c * r2, 0.05], [-s2 * r2 - c * 0.7, c * r2 - s2 * 0.7, 0.05], 0.025); }
      b.add('vc', UB, '#ffffff', -s2 * 2.4 - c * 0.35, c * 2.4 - s2 * 0.35, 0.06, 0, 0, a, 0.7, 3.0, 0.03); b.pop(); }
    b.build(sails); } sails.position.set(WM.x, 5.7, WM.z + 1.05); group.add(sails);

  // ================================================================== animated: smoke puffs (one instanced mesh for every chimney)
  const SMN = 7; const smokeMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), M.smoke, max(1, smokeSrc.length * SMN)); smokeMesh.frustumCulled = false; smokeMesh.name = 'v-smoke'; group.add(smokeMesh);
  const _o3 = new THREE.Object3D();
  const updSmoke = (t) => { let n = 0; smokeSrc.forEach((s, ci) => { for (let k = 0; k < SMN; k++) { const age = frac(t / 8 + k / SMN + ci * 0.137); const sc = (0.12 + 0.55 * age) * (1 - sm(0.7, 1, age)); _o3.position.set(s[0] + age * 1.8 + 0.2 * sin(age * 6 + ci + k), s[1] + age * 4.0, s[2] + 0.15 * cos(age * 5 + k)); _o3.scale.setScalar(max(0.001, sc)); _o3.updateMatrix(); smokeMesh.setMatrixAt(n++, _o3.matrix); } }); smokeMesh.instanceMatrix.needsUpdate = true; };

  // ================================================================== animated: church clocks (time-lapse: one clock hour per 29 s of song) + weathervane
  { for (const [name, ox, oz, ry] of [['n', 0, 2.55, 0], ['e', 2.55, 0, PI / 2], ['w', -2.55, 0, -PI / 2]]) {
      const fg = new THREE.Group(); fg.position.set(ox, 8.6, oz); fg.rotation.y = ry; const face = new THREE.Mesh(new THREE.CircleGeometry(1.25, 28), M.clock); face.position.z = 0.02; fg.add(face);
      const hb = new Batch(); box(hb, 'vc', '#2f3a5a', 0, 0.45, 0, 0.12, 0.9, 0.06); const hh = new THREE.Group(); hb.build(hh); hh.position.z = 0.1; fg.add(hh);
      const mb = new Batch(); box(mb, 'vc', '#2f3a5a', 0, 0.65, 0, 0.08, 1.3, 0.05); const mm = new THREE.Group(); mb.build(mm); mm.position.z = 0.13; fg.add(mm);
      const hub = new Batch(); ball(hub, '#ffd36b', 0, 0, 0, 0.1, 0.1, 0.06); hub.build(fg); fg.children[fg.children.length - 1].position.z = 0.15;
      const ring2 = new Batch(); ring(ring2, '#4a5a86', 0, 0, 0, 1.3, 0.07); ring2.build(fg);
      const wrap = new THREE.Group(); wrap.position.set(CH.x, 0, CH.z); wrap.rotation.y = PI; wrap.add(fg); group.add(wrap); clockHands.push({ hh, mm });
    }
    const wv = new Batch(); rod(wv, '#4a4f66', [-0.5, 0, 0], [0.5, 0, 0], 0.03); cone(wv, '#4a4f66', 0.6, 0, 0, 0.1, 0.25, 0, 0, -PI / 2); box(wv, 'vc', '#ff9ec7', -0.45, 0.0, 0, 0.3, 0.3, 0.02);
    var weather = new THREE.Group(); wv.build(weather); weather.position.set(CH.x, 21.9, CH.z); group.add(weather); }

  // ================================================================== animated: street traffic and walkers
  const people = [];
  const addPerson = (o, parent = group) => { const p = makePerson(o); parent.add(p.root); people.push(p); return p; };

  // ---- the little friendly car (white/blue), cycle length 90 s ----
  const BASE = 70; // shared phase: t=0 is local 70 s of the 90 s traffic cycle (cyclist mid-lane, car about to enter)
  const car = new THREE.Group(); const carBody = new THREE.Group(); car.add(carBody); group.add(car);
  const wheels = [];
  { const b = new Batch(); const L = 2.7; const W = 1.3;
    rb(b, '#f3f7fc', 0, 0.45, 0, W, 0.5, L, 0.2); rb(b, '#79b4ea', 0, 0.3, 0, W + 0.03, 0.2, L + 0.03, 0.1); rb(b, '#ffffff', 0, 0.62, 0.9, W - 0.1, 0.16, 0.9, 0.08); rb(b, '#3d4b66', 0, 0.2, 1.35, W - 0.1, 0.12, 0.18, 0.05); rb(b, '#3d4b66', 0, 0.2, -1.35, W - 0.1, 0.12, 0.18, 0.05);
    box(b, 'glass', '#cfeaf8', 0, 0.98, -0.1, 1.1, 0.46, 1.34); rb(b, '#f3f7fc', 0, 1.25, -0.1, 1.2, 0.09, 1.46, 0.05);
    for (const [px, pz] of [[-0.57, 0.55], [0.57, 0.55], [-0.57, -0.75], [0.57, -0.75]]) box(b, 'vc', '#f3f7fc', px, 0.98, pz, 0.07, 0.5, 0.08);
    box(b, 'vc', '#79b4ea', 0, 0.9, -0.1, 0.0, 0.0, 0.0);
    rb(b, '#cfd8e6', 0, 0.92, -0.05, 0.96, 0.08, 0.7, 0.03); rb(b, '#cfd8e6', 0, 0.78, -0.55, 0.9, 0.38, 0.12, 0.05);
    ball(b, '#ffffff', -0.42, 0.55, 1.36, 0.12, 0.12, 0.07, 'bulb', USl); ball(b, '#ffffff', 0.42, 0.55, 1.36, 0.12, 0.12, 0.07, 'bulb', USl); ball(b, '#ffffff', -0.42, 0.55, 1.4, 0.36, 0.36, 0.2, 'halo', USt); ball(b, '#ffffff', 0.42, 0.55, 1.4, 0.36, 0.36, 0.2, 'halo', USt);
    ball(b, '#ff8f9a', -0.42, 0.55, -1.36, 0.09, 0.1, 0.05); ball(b, '#ff8f9a', 0.42, 0.55, -1.36, 0.09, 0.1, 0.05);
    ball(b, '#f3f7fc', -0.7, 0.95, 0.5, 0.1, 0.08, 0.06); ball(b, '#f3f7fc', 0.7, 0.95, 0.5, 0.1, 0.08, 0.06); ball(b, '#ffd36b', 0, 0.5, 1.37, 0.11, 0.09, 0.03);
    for (const sx of [-1, 1]) { rod(b, '#8a8f9c', [sx * 0.45, 1.3, -0.6], [sx * 0.45, 1.3, 0.45], 0.025); }
    for (let i = 0; i < 4; i++) cone(b, i % 2 ? '#4a9a66' : '#3f8a58', 0, 1.55, -0.2 + 0.0, 0.26 - i * 0.04, 0.6, PI / 2 * 1.0, 0, 0); // little tree tied on the roof (lies along z)
    ring(b, '#3f8f5b', 0, 0.57, 1.37, 0.17, 0.04); ball(b, '#e0505e', 0, 0.4, 1.4, 0.07, 0.05, 0.03); ball(b, '#ff9ec7', 0, 1.34, 0.52, 0.06);
    b.build(carBody);
    for (const [wx, wz] of [[-0.62, 0.85], [0.62, 0.85], [-0.62, -0.85], [0.62, -0.85]]) { const wg = new THREE.Group(); wg.position.set(wx, 0.28, wz); const wb = new Batch(); cyl(wb, '#39435a', 0, 0, 0, 0.28, 0.2, 0, 0, PI / 2); cyl(wb, '#e2e8f2', wx > 0 ? 0.03 : -0.03, 0, 0, 0.16, 0.2, 0, 0, PI / 2); for (let k = 0; k < 4; k++) box(wb, 'vc', '#b7c3d6', wx > 0 ? 0.12 : -0.12, 0, 0, 0.04, 0.34, 0.05, 0, k * PI / 4); wb.build(wg); carBody.add(wg); wheels.push(wg); } }
  car.scale.setScalar(1.3);
  const carDriver = addPerson({ s: 0.5, shirt: '#ffb3c8', hat: '#ff7fa0', pom: '#ffffff', scarf: '#ffffff' }, carBody); carDriver.root.position.set(-0.25, 0.4, -0.1); carDriver.armL.rotation.x = -1.2; carDriver.armR.rotation.x = -1.2; carDriver.legL.rotation.x = -1.4; carDriver.legR.rotation.x = -1.4; carDriver.reset = () => {}; carDriver.place = () => {};
  const carEv = [{ p: [58, 21.4] }, { p: [-30, 21.4] }, ...arc(-36, 23, 1.6, -PI / 2, -3 * PI / 2, 10).slice(0), { p: [-30, 24.6] }, { p: [4.5, 24.6] }, { p: [12.5, 25.2], wait: 9 }, { p: [18, 24.7] }, { p: [58, 24.6] }];
  // fix the arc direction so the car goes round the west side
  const carPath = new Path(carEv, 4.2, 90, BASE);
  dyn.push((t) => { const s = carPath.at(t); car.visible = s.visible && s.tl < carPath.total; if (!car.visible) return; car.position.set(s.x, 0.09, s.z); car.rotation.y = s.h; carBody.position.y = 0.012 * sin(t * 6) * min(1, s.amp + 0.2); for (const w of wheels) w.rotation.x = s.dist / 0.28; carBody.rotation.z = 0.006 * sin(t * 2.1); });

  // ---- cyclist with bell and basket ----
  const bike = new THREE.Group(); const bikeBody = new THREE.Group(); bike.add(bikeBody); group.add(bike);
  const bikeWheels = []; let pedals; let bellG;
  { const b = new Batch(); const col = '#7ac9d6'; const Bt = [0, 0.34, 0]; const St = [0, 0.8, -0.18]; const Ht = [0, 0.84, 0.42];
    rod(b, col, Bt, St, 0.03); rod(b, col, St, Ht, 0.03); rod(b, col, Bt, Ht, 0.03); rod(b, col, St, [0, 0.34, -0.5], 0.025); rod(b, col, Bt, [0, 0.34, -0.5], 0.025); rod(b, col, Ht, [0, 0.34, 0.5], 0.03);
    rod(b, '#4a4f66', [-0.24, 0.92, 0.42], [0.24, 0.92, 0.42], 0.02); rod(b, '#4a4f66', Ht, [0, 0.92, 0.42], 0.02); ball(b, '#ffe48a', -0.26, 0.92, 0.42, 0.04); ball(b, '#ffe48a', 0.26, 0.92, 0.42, 0.04); rb(b, '#4a4f66', 0, 0.84, -0.2, 0.14, 0.05, 0.3, 0.02);
    // front basket with a little tree, presents and a ribbon
    rb(b, '#d8c39a', 0, 0.78, 0.62, 0.4, 0.2, 0.3, 0.04); for (let i = 0; i < 5; i++) rod(b, '#b9a074', [-0.2 + i * 0.1, 0.68, 0.76], [-0.2 + i * 0.1, 0.9, 0.76], 0.012);
    cone(b, '#3f8a58', 0, 1.0, 0.62, 0.15, 0.34); cone(b, '#4a9a66', 0, 1.2, 0.62, 0.1, 0.3); ball(b, '#ffe48a', 0, 1.38, 0.62, 0.04); rb(b, '#ff9ec7', 0.12, 0.92, 0.7, 0.14, 0.12, 0.14, 0.03);
    b.build(bikeBody);
    for (const wz of [-0.5, 0.5]) { const wg = new THREE.Group(); wg.position.set(0, 0.34, wz); const wb = new Batch(); ring(wb, '#3b4258', 0, 0, 0, 0.33, 0.035, 0, PI / 2, 0); for (let k = 0; k < 4; k++) rod(wb, '#cbd3e0', [0, cos(k * PI / 4) * 0.32, sin(k * PI / 4) * 0.32], [0, -cos(k * PI / 4) * 0.32, -sin(k * PI / 4) * 0.32], 0.007); ball(wb, '#ffd36b', 0, 0, 0, 0.05); wb.build(wg); bikeBody.add(wg); bikeWheels.push(wg); }
    pedals = new THREE.Group(); pedals.position.set(0, 0.34, 0); { const pb = new Batch(); rod(pb, '#4a4f66', [0, 0.17, 0], [0, -0.17, 0], 0.02); box(pb, 'vc', '#3b4258', 0.07, 0.17, 0, 0.14, 0.03, 0.08); box(pb, 'vc', '#3b4258', -0.07, -0.17, 0, 0.14, 0.03, 0.08); pb.build(pedals); } bikeBody.add(pedals);
    bellG = new THREE.Group(); bellG.position.set(0.12, 0.96, 0.42); { const bb = new Batch(); ball(bb, '#e6edf6', 0, 0, 0, 0.055, 0.045, 0.055); ball(bb, '#ffd36b', 0, 0.04, 0, 0.015); bb.build(bellG); } bikeBody.add(bellG); }
  const rider = addPerson({ s: 0.78, shirt: '#ffb86b', coat: null, pants: '#6f7fb0', hat: '#ff7fa0', pom: '#ffffff', scarf: '#9fe3ff', skin: '#f2c4a4' }, bikeBody); rider.root.position.set(0, 0.4, -0.2); rider.reset = () => {}; rider.place = () => {};
  const bikePath = new Path([{ p: [-60, 25.2] }, { p: [60, 25.2] }], 3.2, 90, BASE - 54);
  dyn.push((t) => { const s = bikePath.at(t); bike.visible = s.visible && s.tl < bikePath.total; if (!bike.visible) return; bike.position.set(s.x, 0.09, s.z); bike.rotation.y = s.h; const ph = s.dist / 0.33; for (const w of bikeWheels) w.rotation.x = ph; pedals.rotation.x = ph * 0.8; bikeBody.rotation.z = 0.04 * sin(t * 1.3);
    rider.legL.rotation.x = -1.15 + 0.6 * sin(ph * 0.8); rider.legR.rotation.x = -1.15 - 0.6 * sin(ph * 0.8); rider.armL.rotation.x = -1.0; rider.armR.rotation.x = -1.0; const ring0 = (frac(s.dist / 47) < 0.04) ? sin(t * 45) * 0.6 : 0; bellG.rotation.z = ring0; rider.body.position.y = 0.01 * sin(ph * 0.8); });
  // the bell rings (visible shake) when passing the crossing and the bus stop (dist-based, see above)

  // ---- dog walker + dog on a leash, along the north pavement ----
  const dogW = addPerson({ s: 0.98, shirt: '#8fd0a8', pants: '#5d6f95', hat: '#ff9ec7', pom: '#ffffff', scarf: '#ffffff', coat: '#79b6ad', holdR: (b) => { rb(b, '#e25b6a', 0, -0.46, 0.0, 0.05, 0.05, 0.05, 0.02); } });
  const dog = new THREE.Group(); group.add(dog); let dTail; let dLegF; let dLegB; let dHead;
  { const b = new Batch(); rb(b, '#f6e6c8', 0, 0.38, 0, 0.3, 0.28, 0.62, 0.12); ball(b, '#d9b48c', 0.02, 0.45, -0.1, 0.17, 0.1, 0.22); ball(b, '#f6e6c8', 0, 0.56, 0.34, 0.15, 0.14, 0.15); ball(b, '#f3dcc0', 0, 0.5, 0.48, 0.08, 0.06, 0.08); ball(b, '#2a2438', 0, 0.52, 0.55, 0.03, 0.025, 0.025); ball(b, '#2a2438', -0.06, 0.6, 0.45, 0.022); ball(b, '#2a2438', 0.06, 0.6, 0.45, 0.022); rb(b, '#d9b48c', -0.12, 0.6, 0.3, 0.07, 0.14, 0.1, 0.03, 0, 0, 0.3); rb(b, '#d9b48c', 0.12, 0.6, 0.3, 0.07, 0.14, 0.1, 0.03, 0, 0, -0.3); ring(b, '#e25b6a', 0, 0.5, 0.2, 0.09, 0.02, PI / 2); ball(b, '#ffd36b', 0, 0.41, 0.28, 0.025);
    b.build(dog); dog.userData.head = null;
    dTail = new THREE.Group(); dTail.position.set(0, 0.47, -0.32); { const tb = new Batch(); rod(tb, '#d9b48c', [0, 0, 0], [0, 0.18, -0.12], 0.035); tb.build(dTail); } dog.add(dTail);
    const mkPair = (z) => { const g = new THREE.Group(); g.position.set(0, 0.28, z); const lb = new Batch(); for (const sx of [-0.1, 0.1]) { cyl(lb, '#f6e6c8', sx, -0.12, 0, 0.045, 0.26); ball(lb, '#ffffff', sx, -0.25, 0.03, 0.05, 0.04, 0.07); } lb.build(g); dog.add(g); return g; };
    dLegF = mkPair(0.2); dLegB = mkPair(-0.2); }
  const leash = new THREE.Group(); { const lb = new Batch(); lb.add('vc', UB, '#e25b6a', 0, 0, 0.5, 0, 0, 0, 0.015, 0.015, 1); lb.build(leash); } group.add(leash);
  const dogPath = new Path([{ p: [-60, 19.0] }, { p: [-22, 19.0], wait: 4 }, { p: [10, 19.0], wait: 4 }, { p: [60, 19.0] }], 1.1, 130, 43);
  dyn.push((t) => { const s = dogPath.at(t); dogW.root.visible = dog.visible = leash.visible = s.visible; if (!s.visible) return; dogW.place(s.x, 0.17, s.z, s.h); dogW.walk(s.dist * 5.2, s.amp); dogW.armR.rotation.x = -0.6; dogW.armR.rotation.z = -0.15;
    const fw = 1.45 + 0.35 * sin(t * 0.7); const lat = 0.55 + 0.25 * sin(t * 0.5); const cs = cos(s.h); const sn = sin(s.h); const dx = s.x + sn * fw + cs * lat; const dz = s.z + cs * fw - sn * lat;
    dog.position.set(dx, 0.17, dz); dog.rotation.y = s.h + 0.7 * sin(t * 0.5) * (s.amp > 0 ? 0.5 : 1.2) + (s.amp > 0 ? 0 : 0.9 * sin(t * 0.6)); const trot = (s.amp > 0.1 ? 1 : 0.35) * (t * 9);
    dLegF.rotation.x = sin(trot) * 0.7 * (s.amp > 0.1 ? 1 : 0.3); dLegB.rotation.x = -sin(trot) * 0.7 * (s.amp > 0.1 ? 1 : 0.3); dTail.rotation.z = sin(t * 9) * 0.6; dog.children[0].rotation.x = (s.amp > 0.1 ? 0 : 0.35 * sin(t * 1.4)); dog.position.y = 0.17 + abs(sin(trot)) * 0.02;
    const hx = s.x + sn * 0.36 + cs * 0.3; const hz = s.z + cs * 0.36 - sn * 0.3; leash.position.set(hx, 0.7 + 0.17, hz); leash.lookAt(dx, 0.5 + 0.17, dz); leash.scale.z = hypot(dx - hx, dz - hz, 0.2); });

  // ---- mum with a pram, north pavement heading west ----
  const pramMum = addPerson({ s: 1.0, shirt: '#c9b6f0', pants: '#6f7fb0', bonnet: '#ffd1dc', long: true, scarf: '#ffffff', hair: '#8a5a44' });
  { const b = new Batch(); rb(b, '#ffd1dc', 0, 0.65, 0.95, 0.55, 0.3, 0.8, 0.12); ball(b, '#ffffff', 0, 0.82, 0.8, 0.3, 0.26, 0.32, 'vc', US); box(b, 'vc', '#c9b6f0', 0, 0.55, 0.95, 0.5, 0.06, 0.7); rod(b, '#8fa0b8', [-0.22, 0.6, 0.55], [-0.22, 1.05, 0.0], 0.02); rod(b, '#8fa0b8', [0.22, 0.6, 0.55], [0.22, 1.05, 0.0], 0.02); rod(b, '#8fa0b8', [-0.22, 1.05, 0.0], [0.22, 1.05, 0.0], 0.025);
    for (const [wx, wz] of [[-0.3, 0.65], [0.3, 0.65], [-0.3, 1.25], [0.3, 1.25]]) cyl(b, '#4a4f66', wx, 0.17, wz, 0.17, 0.06, 0, 0, PI / 2); ball(b, '#ffe0c4', 0, 0.8, 1.05, 0.12); ball(b, '#ffd1dc', 0, 0.88, 1.05, 0.12, 0.08, 0.12); ball(b, '#f4a3ad', 0.05, 0.78, 1.15, 0.025);
    var pram = new THREE.Group(); b.build(pram); pramMum.root.add(pram); }
  const pramPath = new Path([{ p: [60, 19.8] }, { p: [-60, 19.8] }], 0.9, 150, 31 + 0);
  dyn.push((t) => { const s = pramPath.at(t); pramMum.root.visible = s.visible; if (!s.visible) return; pramMum.place(s.x, 0.17, s.z, s.h); pramMum.walk(s.dist * 5.4, s.amp, 0.3); pramMum.armL.rotation.x = -0.9; pramMum.armR.rotation.x = -0.9; });

  // ---- shopper strolling door to door on the south pavement with a basket ----
  const shopper = addPerson({ s: 1.0, shirt: '#ffb3c8', pants: '#6f7fb0', coat: '#9fe3ff', hat: '#ffe48a', pom: '#ff9ec7', scarf: '#ff9ec7', holdR: (b) => { rb(b, '#d8c39a', 0, -0.52, 0.0, 0.2, 0.14, 0.16, 0.04); ball(b, '#e0505e', 0, -0.44, 0, 0.05); ball(b, '#7fc48a', 0.05, -0.45, 0, 0.05); } });
  const shopPath = new Path([{ p: [9, 26.6] }, { p: [1.9, 26.5], wait: 5, face: 0 }, { p: [-6.1, 26.5], wait: 5, face: 0 }, { p: [-14.1, 26.5], wait: 6, face: 0 }, { p: [-6.1, 26.5] }, { p: [1.9, 26.5], wait: 3, face: 0 }, { p: [9, 26.6], wait: 6 }], 1.0, 0, 0);
  shopPath.period = shopPath.total;
  dyn.push((t) => { const s = shopPath.at(t); shopper.place(s.x, 0.17, s.z, s.h); shopper.walk(s.dist * 5.4, s.amp); if (s.amp < 0.05) { shopper.armR.rotation.x = -0.2; } });

  // ---- two kids crossing at the zebra, hand in hand (cycle 90 s) ----
  const kidsC = [addPerson({ s: 0.66, shirt: '#ffe48a', pants: '#6f7fb0', hat: '#6fb7ee', pom: '#ffffff', scarf: '#ffffff' }), addPerson({ s: 0.62, shirt: '#ff9ec7', pants: '#7a68b4', hat: '#ff7fa0', pom: '#ffffff', scarf: '#9fe3ff', long: false })];
  const kidsPath = new Path([{ p: [2, 19.3], wait: 54 }, { p: [2, 26.9], wait: 14.0 }, { p: [2, 19.3], wait: 5.1 }], 0.9, 90, BASE);
  dyn.push((t) => { const s = kidsPath.at(t); kidsC.forEach((k, i) => { k.place(s.x + (i ? -0.32 : 0.32), 0.17, s.z, s.h); k.walk(s.dist * 6.2, s.amp, 0.4); if (i === 0) k.armL.rotation.z = 0.2; else k.armR.rotation.z = -0.2; const wv2 = sm(0.1, 0.9, sin(t * 0.7 + i)); if (s.amp < 0.05 && wv2 > 0.7 && i === 1) k.waveR(t * 6, 1); }); });

  // ---- waiter at the bus stop who waves to the car, with a kid bouncing ----
  const busW = addPerson({ s: 1.0, shirt: '#79c6d9', pants: '#5d6f95', coat: '#f6c4dc', bonnet: '#f6c4dc', scarf: '#ffffff', long: true, hair: '#7a4e3a' });
  const busK = addPerson({ s: 0.62, shirt: '#ffd36b', pants: '#6f7fb0', hat: '#79c6d9', pom: '#ffffff' });
  dyn.push((t) => { busW.place(21.4, 0.17, 27.55, PI + 0.15); const wv2 = sm(0.0, 0.1, sin(t * 0.55)); busW.waveR(t * 7, wv2); busW.armL.rotation.x = -0.2; busK.place(22.5, 0.17 + abs(sin(t * 3)) * 0.06 * sm(-0.2, 0.4, sin(t * 0.4)), 27.5, PI - 0.2); busK.armL.rotation.z = -0.5 - 0.3 * sin(t * 3); busK.armR.rotation.z = 0.5 + 0.3 * sin(t * 3); });

  // ---- bench man feeding the ducks at the pond ----
  const bench = addPerson({ s: 1.0, shirt: '#8fb8d8', pants: '#6a6f86', hat: '#6f7fb0', pom: '#ffffff', scarf: '#ff9ec7', hair: '#cfd3dc', coat: '#9db4c9' });
  const crumbs = []; { const b = new Batch(); ball(b, '#f1dbb2', 0, 0, 0, 0.04); for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const bb = new Batch(); ball(bb, '#f1dbb2', 0, 0, 0, 0.035); bb.build(g); group.add(g); crumbs.push(g); } }
  dyn.push((t) => { bench.place(PD.x - 6.8, 0.12, PD.z, PI / 2); bench.sit(); const c = frac(t / 5.5); const th = sm(0.1, 0.35, c) * (1 - sm(0.35, 0.55, c)); bench.armR.rotation.x = -1.2 + 0.8 * th; bench.armR.rotation.z = -0.2; bench.armL.rotation.x = -0.3; bench.root.rotation.y = PI / 2 + 0.1 * sin(t * 0.4); bench.body.rotation.x = 0.05 * sin(t);
    crumbs.forEach((g, i) => { const k = clamp((c - 0.35 - i * 0.03) / 0.3); g.visible = k > 0 && k < 1; g.position.set(PD.x - 6.5 + 2.6 * k, 1.1 + 1.2 * sin(PI * k) - 0.9 * k, PD.z + (i - 1.5) * 0.18 * k); }); });
  // ---- ducks on the pond + ripple rings ----
  const ducks = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const b = new Batch(); const sc = i === 2 ? 0.6 : 1; ball(b, i === 2 ? '#d9b48c' : '#ffffff', 0, 0.16, 0, 0.2 * sc, 0.14 * sc, 0.26 * sc); ball(b, i === 2 ? '#d9b48c' : '#ffffff', 0, 0.32 * sc + 0.0, 0.18 * sc, 0.12 * sc); ball(b, '#3f7f58', 0, 0.37 * sc, 0.2 * sc, 0.1 * sc, 0.06 * sc, 0.1 * sc); ball(b, '#ffd36b', 0, 0.3 * sc, 0.32 * sc, 0.06 * sc, 0.03 * sc, 0.08 * sc); ball(b, '#2a2438', 0.06 * sc, 0.34 * sc, 0.29 * sc, 0.018); ball(b, '#2a2438', -0.06 * sc, 0.34 * sc, 0.29 * sc, 0.018); ball(b, i === 2 ? '#c4a07a' : '#e8eef6', 0, 0.2, -0.26 * sc, 0.08, 0.05, 0.1); b.build(g); g.scale.setScalar(sc === 1 ? 1.15 : 0.8); const rp = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 20), M.ripple); rp.rotation.x = -PI / 2; rp.position.y = 0.09; group.add(rp); group.add(g); ducks.push({ g, rp }); }
  dyn.push((t) => { ducks.forEach((d, i) => { const sp = 0.07 + 0.02 * i; const a = t * sp * (i % 2 ? -1 : 1) + i * 2.1; const ra = [0.55, 0.38, 0.62][i]; const x = PD.x + cos(a) * PD.a * ra; const z = PD.z + sin(a) * PD.b * ra; const dx = -sin(a) * PD.a * ra * (i % 2 ? -1 : 1); const dz = cos(a) * PD.b * ra * (i % 2 ? -1 : 1); d.g.position.set(x, 0.07, z); d.g.rotation.y = atan2(dx, dz); d.g.rotation.z = 0.04 * sin(t * 2 + i); d.g.children[0].position.y = 0; const dive = sm(0.9, 1.0, sin(t * 0.35 + i * 2)); d.g.rotation.x = 0.0 + dive * 0.5; d.rp.position.x = x; d.rp.position.z = z; const rk = frac(t * 0.5 + i * 0.3); d.rp.scale.setScalar(0.6 + rk * 1.2); d.rp.material = M.ripple; }); M.ripple.opacity = 0.3; M.water.map.offset.set(t * 0.004, t * 0.002); });

  // ---- washing line (cycle 48 s: mum hangs six items one by one, they sway, then she takes them down again) ----
  const mumW = addPerson({ s: 1.0, shirt: '#ffe48a', pants: '#7a68b4', hat: null, bun: true, hair: '#7a4e3a', apron: '#ffffff', skin: '#f2c4a4' });
  const cloth = []; { const cols = ['#ff9ec7', '#9fe3ff', '#ffffff', '#ffe48a', '#b6f0b0', '#d3b8ff']; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const b = new Batch(); const big = i % 2 === 0; rb(b, cols[i], 0, big ? -0.3 : -0.17, 0, 0.03, big ? 0.6 : 0.34, big ? 0.46 : 0.28, 0.02); if (big) { rb(b, cols[i], 0, -0.16, -0.28, 0.03, 0.14, 0.22, 0.02, 0, 0.5, 0); rb(b, cols[i], 0, -0.16, 0.28, 0.03, 0.14, 0.22, 0.02, 0, -0.5, 0); } box(b, 'vc', '#9b7b58', 0, 0.0, 0, 0.06, 0.05, 0.05); b.build(g); g.position.set(19.2, 2.3, -11.6 + i * 1.0); group.add(g); cloth.push(g); } }
  const WZ = (i) => -11.6 + i * 1.0;
  dyn.push((t) => { const c = t % 48; let mz; let mh; let reach = 0; let walking = 0; let hung = 0; let hideBelow = 99;
    if (c < 36) { const idx = floor(c / 6); const prog = frac(c / 6); const zPrev = idx === 0 ? -12.8 : WZ(idx - 1); const k = sm(0.0, 0.3, prog); mz = lerp(zPrev, WZ(idx), k); walking = (prog < 0.3) ? 1 : 0; reach = sm(0.35, 0.5, prog) * (1 - sm(0.85, 1.0, prog)); mh = lerpAngle(0, -PI / 2, sm(0.22, 0.36, prog)); hung = idx + (prog > 0.62 ? 1 : 0); }
    else if (c < 42) { mz = WZ(5); mh = -PI / 2; hung = 6; } else { const k = sm(0, 1, (c - 42) / 6); mz = lerp(WZ(5), -12.8, k); mh = lerpAngle(-PI / 2, PI, sm(0.0, 0.15, (c - 42) / 6)); walking = 1; hung = 6; hideBelow = mz; }
    cloth.forEach((g, i) => { const vis = c >= 42 ? (WZ(i) < hideBelow - 0.3) : (i < hung); g.visible = vis; const wsw = sin(t * 1.4 + i * 0.9) * 0.12 + sin(t * 3.1 + i) * 0.03; g.rotation.z = wsw; });
    mumW.place(20.3, 0, mz, mh); mumW.walk(t * 6, walking * 0.6, 0.0);
    mumW.armL.rotation.x = -0.6 - 0.9 * reach; mumW.armR.rotation.x = -(1.2 + 1.0 * reach); mumW.armR.rotation.z = -0.15; mumW.armL.rotation.z = 0.1; mumW.body.position.y += 0.03 * reach; });
  // ---- family trimming the tree at the big window (inside the house, local frame) ----
  const frameTree = new THREE.Group(); frameTree.position.set(Hs.tree.x, 0, Hs.tree.z); frameTree.rotation.y = Hs.tree.ry; group.add(frameTree);
  const parent = addPerson({ s: 0.85, shirt: '#f08aa8', pants: '#6f7fb0', hat: null, hair: '#6d4d3d', long: true }, frameTree); const kidT = addPerson({ s: 0.55, shirt: '#8fd0f0', pants: '#7a68b4', hat: '#ff7fa0', pom: '#ffffff' }, frameTree);
  const baub = []; { for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const b = new Batch(); rod(b, '#ffffff', [0, 0, 0], [0, 0.12, 0], 0.006); ball(b, PASTEL[i], 0, -0.04, 0, 0.07); b.build(g); frameTree.add(g); baub.push(g); } }
  dyn.push((t) => { const c = frac(t / 10); parent.place(-1.3, 0.45, 2.15, 0.35 + 0.1 * sin(t * 0.5)); kidT.place(1.4, 0.45, 2.1, -0.35);
    const up = sm(0.0, 0.35, c) * (1 - sm(0.5, 0.75, c)); parent.armR.rotation.x = -1.2 - 1.2 * up; parent.armR.rotation.z = -0.3 * up; parent.armL.rotation.x = -0.3; parent.body.position.y = 0.04 * up;
    const k2 = frac(t / 6 + 0.3); const rc = sm(0.1, 0.4, k2) * (1 - sm(0.6, 0.85, k2)); kidT.armL.rotation.x = -1.0 - 1.3 * rc; kidT.armR.rotation.x = -0.3; kidT.body.position.y = 0.05 * rc;
    baub.forEach((g, i) => { g.position.set((i - 1) * 0.5 + 0.0, 1.5 + i * 0.35 + 0.02 * sin(t * 1.7 + i), 2.05); g.rotation.z = 0.15 * sin(t * 1.5 + i); }); });
  // ---- snowman built by a kid in the west garden (cycle 60 s: roll, stack, decorate, wave, melt away) ----
  const SMX = -16.2; const SMZ = 2.2; const sp0 = new THREE.Group(); const sp1 = new THREE.Group(); const sp2 = new THREE.Group(); const sp3 = new THREE.Group();
  { const mk = (g, col, r, extra) => { const b = new Batch(); ball(b, col, 0, r, 0, r); if (extra) extra(b); b.build(g); g.position.set(SMX, 0, SMZ); group.add(g); };
    mk(sp0, '#ffffff', 0.55); mk(sp1, '#fdfdff', 0.4);
    mk(sp2, '#ffffff', 0.3, (b) => { ball(b, '#2a2438', -0.1, 0.36, 0.26, 0.03); ball(b, '#2a2438', 0.1, 0.36, 0.26, 0.03); cone(b, '#ffa66b', 0, 0.3, 0.35, 0.045, 0.22, PI / 2, 0, 0); ball(b, '#f4a3ad', -0.17, 0.26, 0.22, 0.045, 0.03, 0.02); ball(b, '#f4a3ad', 0.17, 0.26, 0.22, 0.045, 0.03, 0.02); for (let i = 0; i < 5; i++) ball(b, '#2a2438', (i - 2) * 0.05, 0.2 - 0.02 * (2 - abs(i - 2)), 0.28, 0.015); cyl(b, '#4a4f66', 0, 0.58, 0, 0.2, 0.04); cyl(b, '#6f7fb0', 0, 0.7, 0, 0.14, 0.2); ring(b, '#ff9ec7', 0, 0.62, 0, 0.14, 0.02, PI / 2); });
    mk(sp3, '#ffffff', 0.0001, (b) => { ring(b, '#ff9ec7', 0, 0.02, 0, 0.3, 0.07, PI / 2); box(b, 'vc', '#ff9ec7', 0.2, -0.15, 0.24, 0.1, 0.4, 0.04); rod(b, '#7a5f50', [-0.38, -0.4, 0], [-0.95, 0.0, 0], 0.025); rod(b, '#7a5f50', [0.38, -0.4, 0], [0.95, 0.0, 0], 0.025); for (let i = 0; i < 3; i++) ball(b, '#2a2438', 0, -0.2 - i * 0.2, 0.37 - i * 0.03, 0.03); }); }
  const snowKid = addPerson({ s: 0.7, shirt: '#ff9ec7', pants: '#6f7fb0', hat: '#79c6d9', pom: '#ffffff', scarf: '#ffe48a' });
  dyn.push((t) => { const c = opts.fullSnowman ? 30 : t % 60; const gr = (a, b) => sm(a, b, c); const melt = 1 - gr(50, 58);
    const bs = max(0.001, gr(1, 9) * melt); const ms = max(0.001, gr(10, 17) * melt); const hs = max(0.001, gr(18, 24) * melt); const dec = max(0.001, gr(25, 28) * melt);
    sp0.scale.setScalar(bs); sp1.scale.setScalar(ms); sp1.position.y = 1.0 * bs; sp2.scale.setScalar(hs); sp2.position.y = 1.0 * bs + 0.75 * ms; sp3.scale.setScalar(dec); sp3.position.y = 1.0 * bs + 0.75 * ms; sp3.visible = dec > 0.01;
    const circ = (cc) => { const a = cc * 0.7; return [SMX + 1.35 * cos(a), SMZ + 1.35 * sin(a), atan2(-sin(a), cos(a))]; }; const rest = [SMX + 1.5, SMZ + 1.5]; const rh = atan2(SMX - rest[0], SMZ - rest[1]);
    let kx; let kz; let kh; let amp = 0; let wv2 = 0;
    if (c < 24) { [kx, kz, kh] = circ(c); amp = 0.85; }
    else if (c < 28) { const [x0, z0] = circ(24); const k = sm(24, 28, c); kx = lerp(x0, rest[0], k); kz = lerp(z0, rest[1], k); kh = lerpAngle(circ(24)[2], rh, k); amp = 0.5 * (1 - k); }
    else if (c < 45) { kx = rest[0]; kz = rest[1]; kh = rh; wv2 = sm(29, 31, c) * (1 - sm(43, 45, c)); }
    else if (c < 58) { const k = sm(45, 50, c); kx = lerp(rest[0], SMX + 3.3, k); kz = lerp(rest[1], SMZ + 2.2, k); kh = atan2(SMX - kx, SMZ - kz); amp = 0.5 * (k > 0 && k < 1 ? 1 : 0); }
    else { const [x1, z1] = circ(0); const k = sm(58, 60, c); kx = lerp(SMX + 3.3, x1, k); kz = lerp(SMZ + 2.2, z1, k); kh = atan2(x1 - SMX - 3.3, z1 - SMZ - 2.2); amp = 0.7; }
    snowKid.place(kx, 0, kz, kh); snowKid.walk(t * 5.5, amp); if (wv2 > 0) snowKid.waveR(t * 7, wv2); });
  // ---- kid on the swing (hung from the oak branch, swings across the branch) ----
  const swingG = new THREE.Group(); { const b = new Batch(); rod(b, '#e8eef6', [0, 0, -0.4], [0, -2.0, -0.4], 0.012); rod(b, '#e8eef6', [0, 0, 0.4], [0, -2.0, 0.4], 0.012); rb(b, '#c9a47c', 0, -2.0, 0, 0.28, 0.06, 0.8, 0.02); b.build(swingG); group.add(swingG); swingG.position.set(-17.8, 3.0, -12.0); }
  const swingKid = addPerson({ s: 0.7, shirt: '#ffd36b', pants: '#6f7fb0', hat: '#ff7fa0', pom: '#ffffff', scarf: '#ffffff' }, swingG);
  dyn.push((t) => { const a = 0.6 * sin(t * 1.9) * (0.75 + 0.25 * sin(t * 0.13)); swingG.rotation.z = a; swingKid.place(0, -2.0 + 0.03 - 0.46 * 0.7 + 0.02, 0, PI / 2); const lp = 0.55 * sin(t * 1.9 + 0.6); swingKid.legL.rotation.x = -1.15 + lp; swingKid.legR.rotation.x = -1.15 + lp; swingKid.armL.rotation.x = -0.9; swingKid.armR.rotation.x = -0.9; swingKid.armL.rotation.z = 0.12; swingKid.armR.rotation.z = -0.12; });
  // ---- shopkeepers: baker (trays), toy keeper (waves), florist waters flowers, cafe waiter serves tables, patrons ----
  const bakeFrame = shopFrames.bakery; const baker = addPerson({ s: 0.86, shirt: '#ffffff', pants: '#c9b6f0', bonnet: '#ffffff', apron: '#ffb3c8', long: false, hair: '#7a4e3a' }, bakeFrame);
  const tray = new THREE.Group(); { const b = new Batch(); rb(b, '#cfd3dc', 0, 0, 0, 0.62, 0.04, 0.4, 0.015); for (let i = 0; i < 6; i++) ball(b, '#e3bb8f', -0.22 + (i % 3) * 0.22, 0.06, -0.1 + floor(i / 3) * 0.2, 0.09, 0.06, 0.07); b.build(tray); bakeFrame.add(tray); }
  const bakerPath = new Path([{ p: [-3.0, 1.3], wait: 3, face: PI }, { p: [-0.6, 1.5], wait: 4, face: 0 }, { p: [-3.0, 1.3] }], 0.7, 0, 0); bakerPath.period = bakerPath.total;
  dyn.push((t) => { const s = bakerPath.at(t); baker.place(s.x, 0.43, s.z, s.h); baker.walk(s.dist * 6, s.amp, 0.3); const atRack = abs(s.x + 0.6) < 0.2; const atOven = abs(s.x + 3.0) < 0.2 && s.amp < 0.05; const sw = sin(t * 4);
    baker.armL.rotation.x = -1.3 + (atRack && s.amp < 0.05 ? 0.4 * sin(t * 3) : 0); baker.armR.rotation.x = -1.3 + (atOven ? 0.25 * sw : 0);
    const fwd = V(sin(s.h), 0, cos(s.h)); tray.position.set(s.x + fwd.x * 0.42, 0.43 + 0.95 + (atRack && s.amp < 0.05 ? -0.12 * sm(0.5, 0.6, frac(t / 7)) : 0), s.z + fwd.z * 0.42); tray.rotation.y = s.h; });
  const toyFrame = shopFrames.toy; const toyK = addPerson({ s: 0.88, shirt: '#ffd36b', pants: '#6f7fb0', hat: '#ff7fa0', pom: '#ffffff', long: true, hair: '#8a5a44', apron: '#79c6d9' }, toyFrame);
  const train = new THREE.Group(); { const b = new Batch(); rb(b, '#e25b6a', 0, 0.08, 0, 0.18, 0.16, 0.3, 0.05); cyl(b, '#4a4f66', 0, 0.2, 0.08, 0.05, 0.12); for (let i = 1; i < 3; i++) rb(b, PASTEL[i + 1], 0, 0.07, -0.3 * i, 0.16, 0.12, 0.24, 0.04); b.build(train); toyFrame.add(train); }
  const mobile = new THREE.Group(); { const b = new Batch(); rod(b, '#9b7b58', [0, 0, 0], [0, -0.3, 0], 0.012); for (let i = 0; i < 4; i++) { const a = i * PI / 2; rod(b, '#9b7b58', [0, -0.3, 0], [cos(a) * 0.4, -0.3, sin(a) * 0.4], 0.008); rod(b, '#ffffff', [cos(a) * 0.4, -0.3, sin(a) * 0.4], [cos(a) * 0.4, -0.5, sin(a) * 0.4], 0.004); ball(b, PASTEL[i + 1], cos(a) * 0.4, -0.56, sin(a) * 0.4, 0.07, 0.07, 0.03); } b.build(mobile); mobile.position.set(-2.2, 3.2, 2.2); toyFrame.add(mobile); }
  const horse = new THREE.Group(); { const b = new Batch(); const sx = 0; rb(b, '#fff4e0', 0, 0.62, 0, 0.3, 0.3, 0.7, 0.12); rb(b, '#fff4e0', 0, 0.9, 0.34, 0.18, 0.4, 0.2, 0.08, 0, -0.3); ball(b, '#fff4e0', 0, 1.12, 0.46, 0.14, 0.14, 0.22); ball(b, '#ff9ec7', 0, 1.2, 0.3, 0.05, 0.14, 0.05); box(b, 'vc', '#ff9ec7', 0, 0.78, 0.18, 0.04, 0.3, 0.3, 0, -0.2); ball(b, '#2a2438', 0.08, 1.17, 0.53, 0.025); ball(b, '#2a2438', -0.08, 1.17, 0.53, 0.025); ball(b, '#fff4e0', 0.07, 1.3, 0.38, 0.03, 0.08, 0.03); ball(b, '#fff4e0', -0.07, 1.3, 0.38, 0.03, 0.08, 0.03); rod(b, '#ff9ec7', [0, 0.72, -0.35], [0, 0.55, -0.55], 0.04); rb(b, '#6fb7ee', 0, 0.8, 0.0, 0.34, 0.06, 0.4, 0.03);
    for (const lx of [-0.13, 0.13]) { rod(b, '#fff4e0', [lx, 0.5, 0.25], [lx, 0.08, 0.3], 0.045); rod(b, '#fff4e0', [lx, 0.5, -0.25], [lx, 0.08, -0.3], 0.045); }
    for (const lx of [-0.15, 0.15]) b.add('vc', new THREE.TorusGeometry(0.62, 0.035, 6, 14, PI * 0.75), '#c9a47c', lx, 0.62, 0, 0, PI / 2, -PI / 2 - PI * 0.375, 1, 1, 1);
    b.build(horse); horse.position.set(-6.1 + 2.0 + 0 - 0.9, 0.17, 27.4); horse.rotation.y = PI / 2; group.add(horse); }
  dyn.push((t) => { toyK.place(-0.1, 0.43, 1.2, 0.0); toyK.root.rotation.y = 0.4 * sin(t * 0.3); toyK.walk(0, 0); const w = sm(0.2, 0.3, sin(t * 0.45)); toyK.waveR(t * 6, w); toyK.armL.rotation.x = -0.2;
    const a = t * 0.9; train.position.set(-3.2 + 0 + cos(a) * 0.9 + 0.0, 2.2, 2.0 + sin(a) * 0.35 + 0.0); train.rotation.y = atan2(-sin(a) * 0.9, cos(a) * 0.35) + PI / 2; mobile.rotation.y = t * 0.5; mobile.children.forEach((m) => { m.rotation.z = 0.04 * sin(t); });
    horse.rotation.z = 0.0; horse.rotation.x = 0.0; horse.children.forEach((m) => { m.rotation.x = 0.22 * sin(t * 1.6); }); });
  const flFrame = shopFrames.flower; const florist = addPerson({ s: 0.9, shirt: '#8fd0a8', pants: '#6a6f86', bonnet: '#ffffff', apron: '#ff9ec7', long: true, hair: '#8a5a44', holdR: (b) => { cyl(b, '#79b4ea', 0, -0.5, 0.05, 0.07, 0.14); rod(b, '#79b4ea', [0, -0.46, 0.08], [0, -0.42, 0.28], 0.025); } }, flFrame);
  const drops = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const b = new Batch(); ball(b, '#bfe3ff', 0, 0, 0, 0.02, 0.035, 0.02); b.build(g); flFrame.add(g); drops.push(g); }
  const flPath = new Path([{ p: [-3.0, 1.2], wait: 4, face: PI }, { p: [-1.8, 1.2], wait: 4, face: PI }, { p: [-0.4, 1.2], wait: 5, face: PI }, { p: [-1.8, 1.2], wait: 2 }, { p: [-3.0, 1.2], wait: 2 }], 0.6, 0, 0); flPath.period = flPath.total;
  dyn.push((t) => { const s = flPath.at(t); florist.place(s.x, 0.43, s.z, s.h); florist.walk(s.dist * 6, s.amp, 0.3); const wat = s.amp < 0.05 ? sm(0, 0.5, sin(t * 0.9)) : 0; florist.armR.rotation.x = -1.0 - 0.5 * wat; florist.armR.rotation.z = -0.1; florist.armL.rotation.x = -0.3;
    const fw = V(sin(s.h), 0, cos(s.h)); drops.forEach((g, i) => { const k = frac(t * 1.7 + i * 0.25); g.visible = wat > 0.4; g.position.set(s.x + fw.x * 0.5 + (i - 1.5) * 0.015, 1.15 - k * 0.55, s.z + fw.z * 0.5); }); });
  const cfFrame = shopFrames.cafe; const waiter = addPerson({ s: 0.9, shirt: '#ffffff', pants: '#4a4f66', hat: null, hair: '#6d4d3d', apron: '#79c6d9', scarf: '#ff9ec7' }, cfFrame);
  const cup = new THREE.Group(); { const b = new Batch(); cyl(b, '#ffffff', 0, 0, 0, 0.1, 0.02); cyl(b, '#79d1cc', 0, 0.06, 0, 0.055, 0.1); ball(b, '#fff6ec', 0, 0.12, 0, 0.04, 0.04, 0.04); cyl(b, '#ffffff', 0.12, 0, 0.0, 0.06, 0.02); ball(b, '#ff9ec7', 0.12, 0.06, 0, 0.04); b.build(cup); cfFrame.add(cup); }
  const wtPath = new Path([{ p: [-1.2, 1.9], wait: 3, face: PI }, { p: [1.9, 2.6] }, { p: [1.9, 4.5] }, { p: [-0.4, 4.5], wait: 4, face: 0 }, { p: [1.9, 4.5], wait: 4, face: 0 }, { p: [1.9, 2.6] }, { p: [-1.2, 1.9], wait: 5, face: PI }], 0.8, 0, 0); wtPath.period = wtPath.total;
  dyn.push((t) => { const s = wtPath.at(t); const y = lerp(0.43, 0.17, sm(3.2, 3.9, s.z)); waiter.place(s.x, y, s.z, s.h); waiter.walk(s.dist * 5.6, s.amp, 0.2); waiter.armR.rotation.x = -1.2; waiter.armL.rotation.x = -1.2; const fw = V(sin(s.h), 0, cos(s.h)); cup.position.set(s.x + fw.x * 0.4, y + 0.95, s.z + fw.z * 0.4); });
  const pat1 = addPerson({ s: 0.95, shirt: '#ff9ec7', pants: '#6f7fb0', hat: '#ffe48a', pom: '#ffffff', scarf: '#ffffff', long: true, hair: '#7a4e3a' }, cfFrame); const pat2 = addPerson({ s: 0.6, shirt: '#9fe3ff', pants: '#7a68b4', hat: '#ff7fa0', pom: '#ffffff' }, cfFrame);
  dyn.push((t) => { pat1.place(-3.2, 0.07, 5.15, PI / 2); pat1.sit(); const sip = sm(0.3, 0.5, frac(t / 6)) * (1 - sm(0.6, 0.8, frac(t / 6))); pat1.armR.rotation.x = -0.4 - 0.9 * sip; pat1.armL.rotation.x = -0.7; pat1.body.rotation.x = 0.03 * sin(t);
    pat2.place(-2.0, 0.2, 5.15, -PI / 2); pat2.sit(); pat2.armL.rotation.x = -0.6 - 0.3 * sin(t * 1.3); pat2.armR.rotation.x = -0.7; pat2.legL.rotation.x = -PI / 2 + 0.3 * sin(t * 2.2); pat2.legR.rotation.x = -PI / 2 - 0.3 * sin(t * 2.2); });
  // ---- kite kid on the east green, kite flies over the roofs ----
  const kiteKid = addPerson({ s: 0.7, shirt: '#8fd0f0', pants: '#6f7fb0', hat: '#ff7fa0', pom: '#ffffff', scarf: '#ffffff' }); const KX = 34; const KZ = 9;
  const kite = new THREE.Group(); { const b = new Batch(); b.add('vc', UB, '#ff9ec7', 0, 0, 0, 0, 0, PI / 4, 0.55, 0.55, 0.02); b.add('vc', UB, '#ffe48a', 0, 0, 0.012, 0, 0, PI / 4, 0.28, 0.28, 0.02); rod(b, '#8a6f55', [0, -0.4, 0.02], [0, 0.4, 0.02], 0.012); rod(b, '#8a6f55', [-0.4, 0, 0.02], [0.4, 0, 0.02], 0.012); b.build(kite); group.add(kite); }
  const tails = []; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); const b = new Batch(); ball(b, PASTEL[i % 6], 0, 0, 0, 0.07, 0.04, 0.02); b.build(g); group.add(g); tails.push(g); }
  const kstring = new THREE.Group(); { const b = new Batch(); b.add('vc', UB, '#ffffff', 0, 0, 0.5, 0, 0, 0, 0.008, 0.008, 1); b.build(kstring); group.add(kstring); }
  dyn.push((t) => { const kx = KX - 3 + 5 * sin(t * 0.21) + 2 * sin(t * 0.47); const ky = 10 + 1.4 * sin(t * 0.33); const kz = KZ - 7 - 3 * sin(t * 0.17); kite.position.set(kx, ky, kz); kite.rotation.set(0.5 + 0.1 * sin(t * 0.8), 0.3 * sin(t * 0.4), 0.2 * sin(t * 0.6)); kite.lookAt(kx + 0.5 * sin(t * 0.4), ky - 1, kz + 8); kite.rotation.z += 0.0;
    tails.forEach((g, i) => { g.position.set(kx - 0.5 * sin(t * 1.2 - i * 0.7) * 0.4 - i * 0.12, ky - 0.5 - i * 0.28, kz + 0.1 * i + 0.1 * sin(t * 1.5 - i)); });
    kiteKid.place(KX, 0, KZ, atan2(kx - KX, kz - KZ)); kiteKid.armL.rotation.x = -2.5; kiteKid.armR.rotation.x = -2.3; kiteKid.armR.rotation.z = 0.15; kiteKid.walk(t * 4, 0.1, 0); kiteKid.armL.rotation.x = -2.5; kiteKid.armR.rotation.x = -2.3; kiteKid.root.position.y = 0.04 * abs(sin(t * 2.1));
    kstring.position.set(KX, 1.3, KZ); kstring.lookAt(kx, ky, kz); kstring.scale.z = hypot(kx - KX, ky - 1.3, kz - KZ); });
  // ---- a few extra villagers: a postman, a lamp-hanger and a parent hugging a kid, all with loops ----
  const walkers = [];
  const wk = (o, pts, speed, period, off) => { const p = addPerson(o); const path = new Path(pts, speed, period, off); walkers.push({ p, path }); return p; };
  wk({ s: 1.0, shirt: '#7aa6e0', pants: '#4a4f66', hat: '#e25b6a', pom: '#ffffff', scarf: '#ffffff', hair: '#6d4d3d', holdR: (b) => { rb(b, '#e25b6a', 0, -0.55, 0.0, 0.18, 0.14, 0.04, 0.02); } }, [{ p: [-60, 26.45] }, { p: [17.5, 26.45], wait: 4, face: 0 }, { p: [60, 26.45] }], 1.2, 110, 58);   // postman along the south pavement
  wk({ s: 0.95, shirt: '#ffb3c8', pants: '#6a6f86', coat: '#f6c4dc', hat: '#ffffff', pom: '#ff9ec7', scarf: '#9fe3ff', long: true, hair: '#8a5a44' }, [{ p: [30, 19.45] }, { p: [10, 19.45], wait: 3 }, { p: [-2, 19.45] }, { p: [-12, 19.45], wait: 4, face: 0 }, { p: [-30, 19.45] }], 1.0, 95, 40);
  wk({ s: 0.64, shirt: '#ffe48a', pants: '#7a68b4', hat: '#79c6d9', pom: '#ffffff', scarf: '#ff9ec7' }, [{ p: [-30, 19.62] }, { p: [-16, 19.62], wait: 2 }, { p: [-30, 19.62] }], 1.6, 40, 5);
  wk({ s: 0.98, shirt: '#b6d9a8', pants: '#5d6f95', hat: '#ff9ec7', pom: '#ffffff', scarf: '#ffffff', hair: '#5d4a3a', coat: '#8fb8d8' }, [{ p: [10, 15.5] }, { p: [11.5, 11.4], wait: 3, face: PI }, { p: [11.5, 18.9] }, { p: [11.5, 11.4], wait: 3 }, { p: [10, 15.5] }], 1.0, 0, 0);
  walkers[3].path.period = walkers[3].path.total;
  dyn.push((t) => { for (const w of walkers) { const s = w.path.at(t); w.p.root.visible = s.visible; if (!s.visible) continue; w.p.place(s.x, 0.17, s.z, s.h); w.p.walk(s.dist * 5.4, s.amp); if (s.amp < 0.05 && w.path.items.some((it) => it.k === 'w')) { const wv2 = sm(0.2, 0.6, sin(t * 0.8 + w.p.s * 3)); if (wv2 > 0.6) w.p.waveR(t * 7, 1); } } });
  // ---- birds (two fliers circling over the roofs, three perched on lamp tops/roof ridges) ----
  const detailBirds = (opts.detail || 0) >= 3 ? buildBirds(group) : null; if (detailBirds) dyn.push((t, cam) => detailBirds.update(t, cam));
  const birds = []; const mkBird = (col, wcol) => { const g = new THREE.Group(); const b = new Batch(); ball(b, col, 0, 0, 0, 0.14, 0.12, 0.2); ball(b, col, 0, 0.06, 0.16, 0.09); ball(b, '#ffd36b', 0, 0.05, 0.26, 0.025, 0.02, 0.05); ball(b, '#2a2438', 0.05, 0.09, 0.22, 0.015); ball(b, '#2a2438', -0.05, 0.09, 0.22, 0.015); rb(b, wcol, 0, 0.0, -0.22, 0.08, 0.02, 0.2, 0.01); b.build(g);
    const mkW = (sx) => { const w = new THREE.Group(); const wb = new Batch(); rb(wb, wcol, sx * 0.16, 0, 0, 0.32, 0.02, 0.18, 0.01); wb.build(w); g.add(w); return w; }; g.userData.wl = mkW(-1); g.userData.wr = mkW(1); if (!detailBirds) group.add(g); return g; };
  const flyers = [mkBird('#7fb6e8', '#4f86c4'), mkBird('#ffffff', '#cfd8e6'), mkBird('#d9a7e8', '#9b7fc4')]; const perched = [mkBird('#79b4ea', '#4f86c4'), mkBird('#f6c4dc', '#d986a8'), mkBird('#ffffff', '#cfd8e6')];
  dyn.push((t) => { flyers.forEach((g, i) => { const a = t * (0.16 + 0.03 * i) * (i % 2 ? -1 : 1) + i * 2.0; const cx = [24, -26, 0][i]; const cz = [24, 26, 40][i]; const rr3 = [12, 14, 20][i]; const x = cx + cos(a) * rr3; const z = cz + sin(a) * rr3 * 0.7; const y = [10, 12, 14][i] + 1.2 * sin(t * 0.7 + i); g.position.set(x, y, z); const dx = -sin(a) * (i % 2 ? -1 : 1); const dz = cos(a) * 0.7 * (i % 2 ? -1 : 1); g.rotation.y = atan2(dx, dz); g.rotation.z = (i % 2 ? 1 : -1) * 0.25; const fl = sin(t * 9 + i) * 0.7; g.userData.wl.rotation.z = fl; g.userData.wr.rotation.z = -fl; });
    const spots = [[-17.45, 4.12, 18.4], [9.55, 4.12, 18.4], [-10, 8.05, 32.1]]; perched.forEach((g, i) => { const sp = spots[i]; const hop = sm(0.95, 1.0, sin(t * 0.9 + i * 2)); g.position.set(sp[0], sp[1] + 0.15 + 0.12 * hop, sp[2]); g.rotation.y = 0.8 * sin(t * 0.3 + i * 2) + i; g.userData.wl.rotation.z = 0.3 * hop; g.userData.wr.rotation.z = -0.3 * hop; g.rotation.x = 0.1 * sin(t * 2.2 + i); }); });
  // ---- a hot-air balloon drifting slowly across the far sky, visible above the ridges from the main lens ----
  const balloon = new THREE.Group(); { const b = new Batch(); const cols = ['#ff9ec7', '#ffffff', '#9fe3ff', '#ffe48a', '#d3b8ff', '#ffffff']; for (let i = 0; i < 6; i++) { b.add('vc', new THREE.SphereGeometry(1, 10, 10, i * TAU / 6, TAU / 6, 0, PI), cols[i], 0, 0, 0, 0, 0, 0, 3.4, 4.0, 3.4); } cone(b, '#d3b8ff', 0, -4.35, 0, 1.0, 1.2, PI, 0, 0); for (const [sx, sz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) rod(b, '#8a6f55', [sx * 1.2, -4.9, sz * 1.2], [sx * 0.8, -6.3, sz * 0.8], 0.04); rb(b, '#c9a47c', 0, -6.6, 0, 1.4, 0.6, 1.4, 0.1); b.build(balloon); }
  balloon.scale.setScalar(1.7); group.add(balloon);
  dyn.push((t) => { balloon.position.set(lerp(70, -70, t / 174.08), 42 + 2.0 * sin(t * 0.2), -70 + 6 * sin(t * 0.05)); balloon.rotation.y = t * 0.03; balloon.rotation.z = 0.03 * sin(t * 0.3); });
  // ---- sign glow, windows and halos follow evening ----
  const nightK = (t) => sm(98, 116, t);
  dyn.push((t) => { const n = nightK(t); M.win.emissiveIntensity = 0.1 + 0.72 * n; M.halo.opacity = 0.14 + 0.26 * n + 0.06 * sin(t * 1.3); M.halo2.opacity = 0.14 + 0.26 * n + 0.06 * sin(t * 1.3 + 2.1); M.clock.emissiveIntensity = 0.08 + 0.35 * n; M.snow.opacity = sm(131.56, 150, t) * 0.96; M.snow.visible = M.snow.opacity > 0.004; for (const sg of signs) sg.material.emissiveIntensity = 0.04 + 0.4 * n; });
  // ---- clocks + sails + weathervane ----
  dyn.push((t) => { const mAng = (t / 29) * TAU + 0.0; const hAng = TAU * (9 / 12) + mAng / 12; for (const c of clockHands) { c.mm.rotation.z = -mAng; c.hh.rotation.z = -hAng; } weather.rotation.y = 0.8 * sin(t * 0.17) + 0.4 * sin(t * 0.41); sails.rotation.z = -t * 0.32; });
  dyn.push(updSmoke);
  // ---- stats helper ----
  const update = (t, camera) => { const tt = clamp(t, 0, 174.08); for (const f of dyn) f(tt, camera); };
  update(0);
  group.traverse((o) => { if (o.isMesh) { o.matrixAutoUpdate = true; } });
  const stats = () => { let calls = 0; let tris = 0; group.traverse((o) => { if (o.isMesh && o.visible !== false) { calls++; const g = o.geometry; const n = g.index ? g.index.count : g.attributes.position.count; tris += (o.isInstancedMesh ? n / 3 * o.count : n / 3); } }); return { drawCalls: calls, triangles: Math.round(tris) }; };
  const probe = (t) => ({ car: carPath.at(t), bike: bikePath.at(t), kids: kidsPath.at(t), dog: dogPath.at(t), pram: pramPath.at(t), shopper: shopPath.at(t), carTotal: carPath.total, kidsTotal: kidsPath.total });
  return { group, update, colliders, stats, probe };
}
