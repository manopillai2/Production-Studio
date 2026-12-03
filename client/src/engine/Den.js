// "What's Beneath the Christmas Tree?" Version 5, "The Lantern Tree" (episode 39): a moonlit glasshouse with one giant fir whose
// lowest boughs sweep to the floor and make a dome-shaped den. Opt-in item types denhouse, denfir, denquilt, denlights, dennest,
// dengift, denbell, dentrain (gift/bell/train reuse the Xmas5 builders). The trunk is at the origin, +z is the front (the door).
// Pure functions of shot time u.
//   denfir {lv: [A,B,C,D start levels], wake: [[group, t]], bloom: t, dim: [t, seconds, to], starAt, starsOnly: [t, s], curtain: {from, to, deg}}
//   denlights {glow, nooks, key, dim}   dennest {}   denquilt {}   denhouse {moon: [x,y,z]}
import * as THREE from 'three';
import { boughFir, sprig, leafMats } from './Tree5Fir.js';
import { buildXmas5 } from './Xmas5.js';

export const DEN_ITEMS = ['denhouse', 'denfir', 'denquilt', 'denlights', 'dennest', 'dengift', 'denbell', 'dentrain'];
const { PI, sin, cos, min, max } = Math;
const clamp01 = (x) => min(1, max(0, x)); const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const cache = new Map();
const tex = (key, w, h, draw) => { if (cache.has(key)) return cache.get(key); const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; cache.set(key, t); return t; };
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const noCast = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.userData.noCast = true; } }); return o; };
const noCollide = (o) => { o.traverse((m) => { m.userData.noCollide = true; }); return o; };
const glowTex = () => tex('dglow', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
function glow(color, size, opacity = 0.8) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity, toneMapped: false, fog: false })); s.scale.setScalar(size); s.userData.noCast = s.userData.noCollide = true; return s; }
const velvet = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.9, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.5), ...o });
export const DOME = { H: 6.4, R: 3.4, y0: 2.6, dome: 2.8 }; // underside h(r) is measured from the built tips (check-den.js)

function denfir(p) {
  const { H, R, y0, dome } = DOME; const g = new THREE.Group();
  const fir = boughFir({ H, R, y0, tiers: 34, most: 30, least: 9, leaf: 0.34, step: 0.2, seed: 9, snow: 0, dome, gap: p.gap === false ? null : { a0: 2.75, a1: 3.55, ymax: 1.0 } }); g.add(fir.group);
  const core = mesh(new THREE.CylinderGeometry(0.5, 1.0, 5.2, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#0A2A1E', roughness: 1, side: THREE.BackSide })); core.position.y = 2.9; g.add(noCast(core));
  const tips = fir.tips;
  const bark = new THREE.MeshStandardMaterial({ color: '#6B3F2A', roughness: 0.85 });
  const prof = []; for (let i = 0; i <= 10; i++) { const k = i / 10; prof.push(new THREE.Vector2(0.22 + 0.4 * (1 - k) ** 3, k * 2.2)); }
  g.add(mesh(new THREE.LatheGeometry(prof, 36), bark));
  for (const s of [-1, 1]) { const root = mesh(new THREE.SphereGeometry(1, 16, 10), bark); root.scale.set(0.2, 0.28, 0.65); root.position.set(s * 0.42, 0.14, -0.62); root.rotation.y = s * 0.5; g.add(root); }
  const sel = tips.filter((t) => t.y < 3.6 && t.y > 0.5); const bulbs = [];
  for (let i = 0; i < 42; i++) { const t = sel[Math.floor(rnd(i, 21) * sel.length)]; const a = Math.atan2(t.p.x, t.p.z); const grp = Math.abs(a) > 2.4 ? 2 : a > 0.4 ? 1 : a < -0.4 ? 0 : 3; const col = ['#F2B45A', '#FFC878', '#E98A3A', '#E7A18A'][i % 4]; const s = glow(col, 0.55, 1.0); s.position.copy(t.p).multiplyScalar(0.82); s.position.y = t.p.y + 0.06; g.add(s); bulbs.push({ s, grp }); }
  const star = new THREE.Group(); star.position.set(0, H + 0.1, 0); g.add(star);
  const starM = new THREE.MeshStandardMaterial({ color: '#F6C84A', metalness: 0.8, roughness: 0.3, emissive: '#B8801C', emissiveIntensity: 0.6, flatShading: true });
  { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? 0.18 : 0.42; i ? sh.lineTo(cos(a) * q, sin(a) * q) : sh.moveTo(cos(a) * q, sin(a) * q); } star.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.02, bevelSegments: 1 }), starM)); }
  const halo = glow('#FFE0A0', 2.4, 0.5); star.add(halo);
  const lantern = glow('#F2B45A', 17, 0.0); lantern.position.set(0, 2.6, 0); g.add(lantern); // the glow seen from outside the tree
  const clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e6); const mats = []; g.traverse((m) => { if (m.material && !m.isSprite && !m.isLine) mats.push(m.material); });
  let curtain = null;
  if (p.curtain) { curtain = new THREE.Group(); curtain.position.set(0, 2.05, 2.6); g.add(curtain); const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.6, 0.15), new THREE.Vector3(0, -1.3, 0.1), new THREE.Vector3(0, -1.9, 0.2)]);
    curtain.add(mesh(new THREE.TubeGeometry(curve, 10, 0.03, 5, false), new THREE.MeshStandardMaterial({ color: '#4E3220' }))); const geo = sprig(0.45, 0.3), mats = leafMats(); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(); const list = [];
    for (let i = 0; i < 90; i++) { curve.getPoint(i / 90, P); P.x += (rnd(i, 1) - 0.5) * 0.3; P.z += (rnd(i, 2) - 0.5) * 0.15; Q.setFromEuler(new THREE.Euler((rnd(i, 3) - 0.5) * 1.2 + 1.2, (rnd(i, 4) - 0.5) * 3, 0)); S.setScalar(0.8 + 0.5 * rnd(i, 5)); M.compose(P, Q, S); list.push(M.clone()); }
    const inst = new THREE.InstancedMesh(geo, mats[2], list.length); list.forEach((m, j) => inst.setMatrixAt(j, m)); inst.computeBoundingSphere(); curtain.add(inst); }
  noCollide(g);
  const lv = p.lv || [0.3, 0.3, 0.3, 0.3];
  return {
    group: g, height: H, tips,
    onCamera(cam) { // needles nearer than the cut-away distance are not drawn, so the camera never sits in foliage
      try { const E = window.__sceneEngine; if (E && !E.renderer.localClippingEnabled) E.renderer.localClippingEnabled = true; } catch { /* no engine handle */ }
      const p = cam.position, rc = Math.hypot(p.x, p.z), dir = cam.getWorldDirection(new THREE.Vector3());
      if (rc < 3.9 && p.y < 3) { const cut = Math.max(0.4, rc - 1.9 + 0.3); clip.setFromNormalAndCoplanarPoint(dir, p.clone().addScaledVector(dir, cut)); } else clip.set(new THREE.Vector3(0, 1, 0), 1e6);
      for (const m of mats) { if (!m.clippingPlanes || !m.clippingPlanes.length) m.needsUpdate = true; m.clippingPlanes = [clip]; }
    },
    pose(u) {
      const lift = p.starAt == null ? 1 : 0.5 + 0.5 * ease((u - p.starAt) / 0.8);
      const d = p.dim ? 1 - (1 - (p.dim[2] ?? 0.25)) * ease((u - p.dim[0]) / (p.dim[1] || 3)) : 1;
      const so = p.starsOnly ? ease((u - p.starsOnly[0]) / (p.starsOnly[1] || 2)) : 0;
      lantern.material.opacity = 0.95 * (p.lantern ?? 0) * d; starM.emissiveIntensity = 0.4 + 0.9 * lift * (0.4 + 0.6 * d); halo.material.opacity = (0.25 + 0.5 * lift) * (0.4 + 0.6 * d);
      bulbs.forEach(({ s, grp }, i) => { let l = lv[grp]; for (const [gg, t] of p.wake || []) if (gg === grp) l = max(l, lv[grp] + (1 - lv[grp]) * ease((u - t) / 0.8)); if (p.bloom != null) l = max(l, lv[grp] + (1 - lv[grp]) * ease((u - p.bloom) / 0.8)); const keep = i % 6 === 0 ? 1 : 1 - so * 0.95; s.material.opacity = 0.9 * l * d * keep * (0.9 + 0.1 * sin(u * 0.9 + i)); });
      if (curtain && p.curtain) { const c = p.curtain; curtain.rotation.x = -(c.deg ?? 28) * PI / 180 * ease((u - c.from) / (c.to - c.from)); }
    },
  };
}
function denquilt() {
  const t = tex('dquilt', 512, 512, (g, w, h) => { g.fillStyle = '#E9CF9E'; g.fillRect(0, 0, w, h); g.strokeStyle = '#B07A1E'; g.lineWidth = 5; g.setLineDash([10, 7]); for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 512, 512); g.stroke(); g.beginPath(); g.moveTo(i * 64 + 512, 0); g.lineTo(i * 64, 512); g.stroke(); } for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(120,90,50,${0.02 + 0.03 * rnd(i, 3)})`; g.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, 2, 1); } });
  const tt = t.clone(); tt.needsUpdate = true; tt.repeat.set(3, 3);
  const m = new THREE.Mesh(new THREE.CircleGeometry(3.6, 72), new THREE.MeshPhysicalMaterial({ map: tt, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color('#fff4e0') })); m.rotation.x = -PI / 2; m.position.y = 0.012; m.receiveShadow = true;
  const rim = mesh(new THREE.TorusGeometry(3.6, 0.05, 8, 72), velvet('#D9A441')); rim.rotation.x = PI / 2; rim.position.y = 0.03;
  const g = new THREE.Group(); g.add(m, rim); noCollide(g); return { group: g, pose() {} };
}
function denlights(p) {
  const g = new THREE.Group(); const L = [];
  for (const [x, z] of [[-0.95, 0.95], [1.0, 0.9], [0, -0.6]]) { const l = new THREE.PointLight('#FFC878', 1.4, 4.5, 1.4); l.position.set(x, 1.1, z); g.add(l); L.push(l); }
  const gl = new THREE.PointLight('#F2B45A', 1.0, 9, 1.2); gl.position.set(0, 0.8, 0.2); g.add(gl);
  const key = new THREE.PointLight('#FFDCB4', 1.6, 7, 1.5); key.position.set(-1.2, 1.6, 2.2); g.add(key);
  noCollide(g); const nk = p.nooks ?? 1;
  return { group: g, height: 0, invisible: true, pose(u) { const d = p.dim ? 1 - 0.7 * ease((u - p.dim[0]) / (p.dim[1] || 3)) : 1; L.forEach((l) => { l.intensity = 1.4 * nk * d; }); gl.intensity = (p.glow ?? 1.0) * (p.glowTo == null ? 1 : 1 - (1 - p.glowTo / (p.glow || 1)) * ease((u - (p.glowAt ?? 0)) / (p.glowDur ?? 3))); key.intensity = 1.6 * (p.key ?? 1); } };
}
function dennest() {
  const g = new THREE.Group(); const knit = velvet('#F1DFC8', { roughness: 1 });
  const ring = mesh(new THREE.TorusGeometry(0.34, 0.1, 12, 36), knit); ring.rotation.x = PI / 2; ring.position.y = 0.1; g.add(ring);
  const cush = mesh(new THREE.SphereGeometry(1, 18, 10), velvet('#E7A18A')); cush.scale.set(0.34, 0.07, 0.34); cush.position.y = 0.06; g.add(cush);
  noCollide(g); return { group: g, height: 0.2, pose() {} };
}
function denhouse(p) {
  const g = new THREE.Group(); const S = 11; const iron = new THREE.MeshStandardMaterial({ color: '#EFE6D2', roughness: 0.5 });
  const ft = tex('dherring', 512, 512, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = ['#B8603E', '#A9552F', '#C26C48'][(x + y * 2) % 3]; c.fillRect(x * 64, y * 64, 62, 62); } }); const ftt = ft.clone(); ftt.needsUpdate = true; ftt.repeat.set(5, 5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(S, S), new THREE.MeshStandardMaterial({ map: ftt, roughness: 0.75 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; g.add(floor);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#16244A', transparent: true, opacity: 0.12, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false });
  for (const [x, z, ry] of [[0, -S / 2, 0], [0, S / 2, PI], [-S / 2, 0, PI / 2], [S / 2, 0, -PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(S, 7.6), glass); m.position.set(x, 3.8, z); m.rotation.y = ry; g.add(m); }
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(S, S), glass); roof.rotation.x = PI / 2; roof.position.y = 7.6; g.add(roof);
  for (let i = -5; i <= 5; i++) for (const [x, z] of [[i, -S / 2], [i, S / 2], [-S / 2, i], [S / 2, i]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.06, 7.6, 0.06), iron); c.position.set(x, 3.8, z); g.add(c); }
  for (let i = 0; i < 12; i++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(S, 0.06, 0.06), iron); bar.position.set(0, 0.6 + i * 0.64, -S / 2 + 0.03); g.add(bar); }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12), new THREE.MeshBasicMaterial({ map: tex('dsky', 8, 256, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#070F2C'); l.addColorStop(0.6, '#16306A'); l.addColorStop(1, '#3A5C98'); c.fillStyle = l; c.fillRect(0, 0, w, h); }), side: THREE.BackSide, toneMapped: false, fog: false })); g.add(sky);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFF6D8', toneMapped: false, fog: false })); const mp = p.moon || [8, 9, -18]; moon.position.set(...mp); g.add(moon); const mh = glow('#CFE0FF', 6, 0.5); mh.position.set(...mp); g.add(mh);
  const snow = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: '#DDE8FF', roughness: 0.9, emissive: '#2A3C78', emissiveIntensity: 0.55 })); snow.rotation.x = -PI / 2; snow.position.y = -0.05; g.add(snow);
  [[-8, -9, 3.4], [7, -10, 4.4], [-10, 2, 3.8], [10, 4, 3.4], [-4, -13, 5]].forEach(([x, z, h], i) => { const t = boughFir({ H: h, R: h * 0.3, y0: h * 0.12, tiers: 12, most: 14, least: 5, leaf: 0.2, step: 0.14, seed: 30 + i, snow: 1 }); t.group.position.set(x, -0.05, z); t.group.traverse((m) => { m.castShadow = false; m.userData.noCast = true; }); g.add(t.group); });
  for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3, 0.05), iron); d.position.set(s * 0.62, 1.5, S / 2); g.add(d); }
  const lan = []; for (let i = 0; i < 5; i++) { const s = glow('#F2B45A', 0.9, 0.9); s.position.set(-4 + i * 2, 4.4 + (i % 2) * 0.4, -2 + (i % 2) * 3); g.add(s); lan.push(s); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFE0A0', toneMapped: false })); b.position.copy(s.position); g.add(b); }
  const flakes = []; for (let i = 0; i < 55; i++) { const f = glow('#ffffff', 0.05 + 0.05 * rnd(i, 3), 0.8); g.add(f); flakes.push(f); }
  noCollide(g);
  return { group: g, pose(u) { flakes.forEach((f, i) => { const sp = 0.25 + 0.3 * rnd(i, 4); f.position.set(-9 + 18 * rnd(i, 5) + sin(u * 0.4 + i), (((rnd(i, 6) * 7) - u * sp) % 7 + 7) % 7, -9 + 18 * rnd(i, 7)); }); lan.forEach((s, i) => { s.material.opacity = 0.8 + 0.1 * sin(u * 0.7 + i); }); } };
}
const BUILD = { denhouse, denfir, denquilt, denlights, dennest };
/** Same contract as buildXmas5: null for a type that is not ours. */
export function buildDen(e) {
  if (e.type === 'dengift' || e.type === 'denbell' || e.type === 'dentrain') {
    const map = { dengift: 'gift5', denbell: 'bell5', dentrain: 'train5' }; const eq = buildXmas5({ ...e, type: map[e.type] }); if (!eq) return null;
    if (e.type === 'dentrain') { const spot = new THREE.SpotLight('#FFE3A0', 6, 7, 0.35, 0.5, 1); spot.position.set(0, 0.32, 0.5); spot.target.position.set(0, 0.2, 3); eq.group.add(spot, spot.target); }
    return eq;
  }
  const f = BUILD[e.type]; if (!f) return null;
  const eq = { seats: {}, height: 0, ...f(e) }; eq.type = e.type; eq.spec = e;
  eq.group.position.set(...(e.pos || [0, 0, 0])); eq.group.rotation.y = Number(e.rot_y || 0); eq.group.scale.setScalar(Number(e.scale || 1));
  return eq;
}
