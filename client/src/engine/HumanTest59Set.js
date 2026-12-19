// Episode 59 "Human Motion Test": a clean neutral set for the movement test film (docs/animation/ARCHITECTURE.md P3).
// A flat grey-green ground with a faint 0.5 m grid (foot sliding reads against the lines), subtle path strips, a plain pale sky,
// and the props of each scene (stools, low crates, a box and a basket to pick up, the ep 58 manger with its hay). Everything is
// built from the performance data (projects/ep59-human-motion-test/performance-test.json): `props` and `paths` list the scene
// numbers they belong to and update(t, scene) shows only those. The manger stands where ep 58 has it, (0, -6.3), with the same
// dimensions (copied from Manger58Set.js, which does not export it), so the ep 58 lay-down code works unchanged.
// Metres, y up, +x east, +z south. Heading 0 faces +z.
import * as THREE from 'three';
import { TEX } from './Manger58Tex.js';

const { PI, sin, cos, sqrt } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, ...o });
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent?.add(m); return m; };
const box = (w, h, d, mat, x, y, z, parent) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);
const cyl = (r0, r1, h, mat, x, y, z, parent, seg = 16) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z, parent);
function rod(a, b, r, mat, parent, seg = 8) { const A = V(...a), B = V(...b), d = B.clone().sub(A); const m = cyl(r, r, d.length(), mat, 0, 0, 0, parent, seg); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

/** the ground tile: 2 m x 2 m, faint lines every 0.5 m, a slightly stronger line every 2 m (browser canvas; a stub in node) */
function gridTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#9aa68d'; g.fillRect(0, 0, 512, 512);
  const R = rnd(59); for (let i = 0; i < 2600; i++) { g.fillStyle = R() < 0.5 ? 'rgba(80,96,70,0.10)' : 'rgba(190,198,170,0.10)'; g.fillRect(R() * 512, R() * 512, 2 + R() * 3, 2 + R() * 3); }
  g.strokeStyle = 'rgba(60,72,54,0.30)'; g.lineWidth = 2; for (const k of [128, 256, 384]) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
  g.strokeStyle = 'rgba(50,62,46,0.45)'; g.lineWidth = 4; g.strokeRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** straw strands (the manger hay), merged */
function strands(n, seed, place, mat) {
  const R = rnd(seed); const g = new THREE.Group();
  const base = new THREE.CylinderGeometry(0.0045, 0.003, 1, 3, 1); const pos = []; const q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), m4 = new THREE.Matrix4();
  const P = base.attributes.position; const idx = base.index.array; const out = []; const ind = [];
  for (let i = 0; i < n; i++) { const [x, y, z, len, rx, ry, rz] = place(R); e.set(rx, ry, rz); q.setFromEuler(e); s.set(1, len, 1); p.set(x, y, z); m4.compose(p, q, s); const o = out.length / 3; for (let k = 0; k < P.count; k++) { const v = V().fromBufferAttribute(P, k).applyMatrix4(m4); out.push(v.x, v.y, v.z); } for (const k of idx) ind.push(o + k); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); geo.setIndex(ind); geo.computeVertexNormals(); void pos;
  const m = new THREE.Mesh(geo, mat); m.castShadow = false; g.add(m); return g;
}

/** perf: the test performance (props, paths). Returns the set object the stage expects (group, props, marks, OBSTACLES, ground, update) */
export function buildHumanTest59(perf = {}) {
  const G = new THREE.Group(); G.name = 'humanTest59';
  const S = { group: G, props: {}, marks: {}, OBSTACLES: [], ground: () => 0, scenes: [] };
  const wood = new THREE.MeshStandardMaterial({ map: TEX.woodTex(41), color: '#ffffff', roughness: 0.85, metalness: 0 });
  const woodD = new THREE.MeshStandardMaterial({ map: TEX.woodTex(43, [88, 62, 40]), color: '#ffffff', roughness: 0.9, metalness: 0 });
  const straw = M('#d8c48f', { roughness: 1 }); const strawS = M('#e6d6a6', { roughness: 0.95, side: THREE.DoubleSide });

  // ---------------------------------------------------------------- sky: a plain pale dome (no sun disc, no clouds)
  const skyU = { top: { value: new THREE.Color('#a9c6e6') }, hor: { value: new THREE.Color('#eef2f4') } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = max(normalize(vP).y, 0.0); gl_FragColor = vec4(mix(hor, top, smoothstep(0.0, 0.55, h)), 1.0); }' }));
  sky.renderOrder = -10; sky.frustumCulled = false; G.add(sky);

  // ---------------------------------------------------------------- ground: flat, the grid tile repeated (2 m), a soft far edge
  { const tex = gridTex(); tex.repeat.set(60, 60); const geo = new THREE.PlaneGeometry(120, 120, 1, 1); geo.rotateX(-PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, color: '#ffffff', roughness: 0.96, metalness: 0 })); m.receiveShadow = true; m.name = 'ground59'; m.userData.noCollide = true; G.add(m);
    // far ring: the grid fades into a plain band toward the horizon
    const ring = new THREE.Mesh(new THREE.RingGeometry(26, 60, 48, 1), new THREE.MeshBasicMaterial({ color: '#b9c2ae', transparent: true, opacity: 0.85, depthWrite: false })); ring.rotation.x = -PI / 2; ring.position.y = 0.002; ring.userData.noCollide = true; G.add(ring); }

  const tagged = []; // [{ group, scenes }]
  const own = (g, scenes) => { tagged.push({ group: g, scenes: scenes || null }); return g; };

  // ---------------------------------------------------------------- path strips (per scene): a lighter packed-earth band, 2 mm proud
  for (const p of perf.paths || []) {
    const [x0, z0, x1, z1] = p.line; const w = p.w ?? 1.0; const L = Math.hypot(x1 - x0, z1 - z0);
    const g = new THREE.Group(); const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, L + w), new THREE.MeshStandardMaterial({ color: '#c5bea6', roughness: 1, transparent: true, opacity: 0.55, depthWrite: false }));
    strip.rotation.x = -PI / 2; strip.rotation.z = -Math.atan2(x1 - x0, z1 - z0); strip.position.set((x0 + x1) / 2, 0.003, (z0 + z1) / 2); strip.receiveShadow = true; strip.userData.noCollide = true; g.add(strip);
    G.add(own(g, p.scenes));
  }

  // ---------------------------------------------------------------- props from the data
  for (const d of perf.props || []) {
    const g = new THREE.Group(); g.name = `ht59_${d.id}`; const [x, z] = d.at || [0, 0]; g.position.set(x, 0, z); g.rotation.y = (d.ry || 0) * PI / 180; G.add(own(g, d.scenes));
    const P = { group: g, def: d };
    if (d.kind === 'stool') { // a low three-legged milking stool: round seat (top at h), splayed legs
      const r = d.r ?? 0.15, h = d.h ?? 0.2, th = 0.032;
      cyl(r, r * 0.97, th, wood, 0, h - th / 2, 0, g, 24);
      for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.5; rod([cos(a) * r * 0.5, h - th, sin(a) * r * 0.5], [cos(a) * r * 0.95, 0, sin(a) * r * 0.95], 0.018, woodD, g); }
      P.solid = { kind: 'cyl', r, y0: 0, y1: h };
    }
    if (d.kind === 'seatbox') { // a low closed wooden box seat (top board at h, panelled sides): reads as a seat from any side
      const w = d.w ?? 0.46, dd = d.d ?? 0.32, h = d.h ?? 0.2;
      box(w, h - 0.03, dd - 0.02, woodD, 0, (h - 0.03) / 2, 0, g); box(w + 0.02, 0.03, dd, wood, 0, h - 0.015, 0, g);
      for (const s of [-1, 1]) for (const z of [-1, 1]) box(0.035, h - 0.03, 0.035, wood, s * (w / 2 - 0.012), (h - 0.03) / 2, z * (dd / 2 - 0.012), g);
      P.solid = { kind: 'box', w, d: dd, y0: 0, y1: h };
    }
    if (d.kind === 'crate') { // a low slatted crate (top board at h)
      const w = d.w ?? 0.5, dd = d.d ?? 0.4, h = d.h ?? 0.22;
      box(w, 0.025, dd, wood, 0, h - 0.0125, 0, g);
      for (const s of [-1, 1]) { box(0.03, h - 0.025, dd, woodD, s * (w / 2 - 0.015), (h - 0.025) / 2, 0, g); for (const y of [0.05, h - 0.07]) box(w - 0.06, 0.05, 0.02, wood, 0, y + 0.025, s * (dd / 2 - 0.01), g); }
      P.solid = { kind: 'box', w, d: dd, y0: 0, y1: h };
    }
    if (d.kind === 'box') { // a small wooden box with a lid (picked up): origin at its bottom centre
      const w = d.w ?? 0.26, dd = d.d ?? 0.18, h = d.h ?? 0.14;
      box(w, h - 0.02, dd, M('#9a6a3e'), 0, (h - 0.02) / 2, 0, g); box(w + 0.01, 0.02, dd + 0.01, M('#7a5030'), 0, h - 0.01, 0, g);
      for (const s of [-1, 1]) box(0.012, 0.03, 0.06, M('#3a3028', { metalness: 0.4, roughness: 0.5 }), s * (w / 2 + 0.006), h * 0.62, 0, g);
      g.position.y = d.y ?? 0; P.solid = { kind: 'box', w, d: dd, y0: 0, y1: h }; P.moving = true;
    }
    if (d.kind === 'basket') { // a round woven basket with two side grips: origin at its bottom centre
      const r = d.r ?? 0.12, h = d.h ?? 0.13; const weave = new THREE.MeshStandardMaterial({ map: TEX.weaveTex(91), color: '#e0c890', roughness: 0.95 });
      const b = cyl(r, r * 0.82, h, weave, 0, h / 2, 0, g, 20); b.material.side = THREE.DoubleSide;
      mesh(new THREE.TorusGeometry(r, 0.012, 6, 24), M('#b08850'), 0, h, 0, g).rotation.x = PI / 2;
      for (const s of [-1, 1]) { const ear = mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12, PI), M('#a07a44'), s * (r + 0.012), h - 0.03, 0, g); ear.rotation.y = PI / 2; }
      const apples = M('#c8503a', { roughness: 0.6 }); for (const [ax, az] of [[-0.04, 0.02], [0.04, -0.02], [0.0, 0.05]]) mesh(new THREE.SphereGeometry(0.035, 10, 8), apples, ax, h - 0.025, az, g);
      g.position.y = d.y ?? 0; P.solid = { kind: 'cyl', r, y0: 0, y1: h }; P.moving = true;
    }
    if (d.kind === 'manger') buildManger(g, wood, woodD, straw, strawS, S);
    S.props[d.id] = P;
  }

  S.update = (t, scene) => { for (const x of tagged) if (x.scenes) x.group.visible = scene == null || x.scenes.includes(scene); };
  S.update(0, null);
  return S;
}

/** the ep 58 manger (Manger58Set.js "the manger (M)"), same sizes, at its ep 58 place: the group must sit at (0, 0, -6.3) */
function buildManger(m, w, oakD, straw, strawS, S) {
  box(1.0, 0.04, 0.4, oakD, 0, 0.40, 0, m);
  for (const s of [-1, 1]) { const side = box(1.1, 0.24, 0.045, w, 0, 0.51, s * 0.255, m); side.rotation.x = -s * 0.18; const rimb = box(1.12, 0.05, 0.075, w, 0, 0.6, s * 0.275, m); rimb.rotation.x = -s * 0.06; }
  for (const s of [-1, 1]) { const end = box(0.045, 0.24, 0.5, w, s * 0.535, 0.51, 0, m); end.rotation.z = s * 0.14; box(0.075, 0.05, 0.52, w, s * 0.55, 0.6, 0, m); }
  for (const s of [-1, 1]) for (const z of [-1, 1]) rod([s * 0.4, 0.48, z * 0.19], [s * 0.54, 0.0, z * 0.29], 0.032, oakD, m, 7);
  for (const s of [-1, 1]) rod([s * 0.47, 0.22, -0.25], [s * 0.47, 0.22, 0.25], 0.02, oakD, m, 6);
  // the hay (ep 58: a lump 0.5 x 0.21 x 0.21 at y 0.53, top about 0.74, plus loose strands)
  const hay = new THREE.Group(); hay.position.set(0, 0.5, 0); m.add(hay);
  const mound = mesh(new THREE.SphereGeometry(0.5, 28, 14), straw, 0, 0.03, 0, hay); mound.scale.set(1.0, 0.42, 0.42);
  hay.add(strands(500, 93, (r) => { const u = r() * 6.28, d = sqrt(r()); const x = cos(u) * d * 0.5, z = sin(u) * d * 0.2; const y = 0.2 * (1 - d * d * 0.7); return [x, y - 0.03 + r() * 0.05, z, 0.22, (r() - 0.5) * 1.4, r() * 6.28, (r() - 0.5) * 1.4]; }, strawS));
  S.props.hayManger = { group: hay, level: (k) => { hay.scale.y = 0.55 + 0.45 * Math.max(0, Math.min(1, k)); } };
  S.OBSTACLES.push({ name: 'manger', x0: -0.62, z0: -6.61, x1: 0.62, z1: -5.99, h: 0.62 });
}
