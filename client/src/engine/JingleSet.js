// Ep 44 "Jingle Bells": the set, a Scandinavian Christmas table seen at 1:15 scale (DIRECTION-PLAN.md "World").
// Everything is code-built. Metres of the story world; table top at y = 0; +x east (travel), +z south (camera side).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp, ramp } from './JingleActors.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos } = Math;
export const rnd = (i, k = 0) => { const s = sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453; return s - Math.floor(s); };

export function canvasTex(w, h, draw, repeat = null) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
export const felt = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.45), ...o });
export const brass = () => new THREE.MeshStandardMaterial({ color: '#e0b45a', metalness: 0.9, roughness: 0.28, emissive: '#3a2a08', emissiveIntensity: 0.35 });
export const silver = () => new THREE.MeshStandardMaterial({ color: '#dfe6ee', metalness: 0.9, roughness: 0.25, emissive: '#30343c', emissiveIntensity: 0.4 });

export function mesh(geo, material, pos = [0, 0, 0], rot = [0, 0, 0], parent = null, cast = true) {
  const m = new THREE.Mesh(geo, material); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = cast; m.receiveShadow = true;
  parent?.add(m); return m;
}
export const box = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2));
const sphere = (r, a = 24, b = 16) => new THREE.SphereGeometry(r, a, b);
const cyl = (a, b, h, n = 24, open = false, ts = 0, tl = PI * 2) => new THREE.CylinderGeometry(a, b, h, n, 1, open, ts, tl);

/** a folk-painted flower (flat disc petals), facing +z of the group */
export function flower(parent, pos, size, petal, centre, rot = [0, 0, 0]) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); parent.add(g);
  const pm = mat(petal, { roughness: 0.6, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; const p = mesh(new THREE.CircleGeometry(size * 0.36, 16), pm, [cos(a) * size * 0.45, sin(a) * size * 0.45, 0.002 + i * 0.0002], [0, 0, a], g, false); p.scale.set(1.25, 0.8, 1); }
  mesh(new THREE.CircleGeometry(size * 0.27, 20), mat(centre, { roughness: 0.5 }), [0, 0, 0.006], [0, 0, 0], g, false);
  for (const s of [-1, 1]) { const l = mesh(new THREE.CircleGeometry(size * 0.3, 12), mat('#4f8f6a', { side: THREE.DoubleSide }), [s * size * 0.8, -size * 0.55, 0.001], [0, 0, s * 0.7], g, false); l.scale.set(1.5, 0.55, 1); }
  return g;
}

export function bellShape(h, material) {
  const pts = [[0.0, 1.0], [0.16, 0.98], [0.27, 0.86], [0.3, 0.62], [0.33, 0.4], [0.4, 0.2], [0.52, 0.04], [0.5, 0.0], [0.42, 0.04], [0.28, 0.35]].map(([r, y]) => new THREE.Vector2(r * h, y * h));
  const g = new THREE.Group();
  mesh(new THREE.LatheGeometry(pts, 32), material, [0, 0, 0], [0, 0, 0], g).material.side = THREE.DoubleSide;
  mesh(sphere(h * 0.12), material, [0, h * 0.08, 0], [0, 0, 0], g);
  mesh(new THREE.TorusGeometry(h * 0.1, h * 0.035, 8, 20), material, [0, h * 1.06, 0], [0, 0, 0], g);
  return g;
}

export function buildSet() {
  const G = new THREE.Group(); G.name = 'jingle-set';
  const anim = {};
  // ---------------- the table: woven linen, stripes, edges
  const linen = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#d9d4c8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const hz = i % 2; const x = rnd(i, 1) * w, y = rnd(i, 2) * h; c.fillStyle = rnd(i, 3) > 0.5 ? 'rgba(255,255,255,0.20)' : 'rgba(120,108,92,0.13)'; c.fillRect(x, y, hz ? 26 : 2, hz ? 2 : 26); }
  }, [24, 5]);
  mesh(box(70, 0.4, 14, 0.2), mat('#ffffff', { map: linen, roughness: 0.95 }), [0, -0.2, 0], [0, 0, 0], G, false);
  for (const z of [-6, 6]) { mesh(new THREE.PlaneGeometry(69.6, 0.5), felt('#9db8a0'), [0, 0.006, z], [-PI / 2, 0, 0], G, false); for (const d of [-0.36, 0.36]) mesh(new THREE.PlaneGeometry(69.6, 0.08), felt('#c8323c'), [0, 0.007, z + d], [-PI / 2, 0, 0], G, false); }
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(70, 6), felt('#d3cdc0', { side: THREE.DoubleSide }), [0, -3.2, s * 7.02], [0, 0, 0], G, false);
  mesh(new THREE.PlaneGeometry(260, 200), mat('#b9a58c'), [0, -11, 0], [-PI / 2, 0, 0], G, false);

  // ---------------- window wall (north) with the sky behind the panes: it tells the time of day
  const sky = new THREE.ShaderMaterial({ uniforms: { top: { value: new THREE.Color('#9cc8f0') }, bottom: { value: new THREE.Color('#f4f8fc') }, stars: { value: 0 } },
    vertexShader: 'varying vec3 p; void main(){ p = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform float stars; varying vec3 p;
      float h(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7))) * 43758.5453); }
      void main(){ vec3 c = mix(bottom, top, clamp((p.y - 1.0) / 16.0, 0.0, 1.0));
        vec2 q = floor(p.xy * 2.2); vec2 f = fract(p.xy * 2.2) - 0.5; float s = step(0.93, h(q)) * smoothstep(0.14, 0.0, length(f)) * step(3.0, p.y);
        c += s * stars * 1.4; gl_FragColor = vec4(c, 1.0); }`, fog: false });
  mesh(new THREE.PlaneGeometry(300, 90), sky, [0, 26, -24], [0, 0, 0], G, false);
  anim.sky = sky.uniforms;
  // snowy hill and little fir silhouettes outside
  for (let i = 0; i < 9; i++) mesh(sphere(1, 24, 12), mat('#e8eef6', { roughness: 1 }), [-52 + i * 13, -3.5, -19 - rnd(i) * 3], [0, 0, 0], G, false).scale.set(11, 5.5 + rnd(i, 4) * 2.5, 3);
  for (let i = 0; i < 26; i++) { const x = -50 + i * 4 + rnd(i, 7) * 2; const h = 1.6 + rnd(i, 8) * 2.2; mesh(new THREE.ConeGeometry(h * 0.32, h, 9), mat('#5f8f86'), [x, 1.3 + h / 2 + rnd(i, 9), -17.5], [0, 0, 0], G, false); }
  const frame = mat('#f4f1ea', { roughness: 0.6 });
  mesh(box(124, 2.6, 0.6), frame, [0, 0.4, -11], [0, 0, 0], G, false);
  mesh(box(124, 0.5, 1.3), frame, [0, 1.75, -10.7], [0, 0, 0], G, false);
  mesh(box(124, 6, 0.6), frame, [0, 21.5, -11], [0, 0, 0], G, false);
  for (const x of [-60, -54, -36, -18, 0, 18, 36, 54, 60]) mesh(box(1.1, 18, 0.7, 0.1), frame, [x, 10.4, -11], [0, 0, 0], G, false);
  for (const x of [-45, -27, -9, 9, 27, 45]) { mesh(box(0.28, 17, 0.3), frame, [x, 10.4, -11.1], [0, 0, 0], G, false); mesh(box(17, 0.28, 0.3), frame, [x, 7.4, -11.1], [0, 0, 0], G, false); }
  // frost creeping in from the pane corners
  const frostTex = canvasTex(512, 512, (c, w, h) => {
    for (let i = 0; i < 2400; i++) { const edge = Math.pow(rnd(i, 1), 2.2); const side = i % 4; let x = rnd(i, 2) * w, y = rnd(i, 3) * h; if (side === 0) x = edge * w * 0.4; if (side === 1) x = w - edge * w * 0.4; if (side === 2) y = h - edge * h * 0.4; if (side === 3) { x = edge * w * 0.3; y = h - rnd(i, 4) * h * 0.3; }
      c.fillStyle = `rgba(255,255,255,${0.1 + rnd(i, 5) * 0.25})`; c.beginPath(); c.arc(x, y, 1 + rnd(i, 6) * 7, 0, 7); c.fill(); }
  });
  const frostMat = new THREE.MeshBasicMaterial({ map: frostTex, transparent: true, opacity: 0, depthWrite: false, fog: false });
  for (const x of [-45, -27, -9, 9, 27, 45]) mesh(new THREE.PlaneGeometry(17, 15), frostMat, [x, 9.4, -11.35], [0, 0, 0], G, false);
  anim.frost = frostMat;

  // ---------------- south side of the room, only for shots that look south: soft bokeh wall
  const bok = canvasTex(1024, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e9eef4'); gr.addColorStop(1, '#cfd8dd'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const cols = ['#ffffff', '#fff3dc', '#cfe3f5', '#bcd8c4', '#f2c6c6'];
    for (let i = 0; i < 240; i++) { const x = rnd(i, 1) * w, y = rnd(i, 2) * h, r = 4 + rnd(i, 3) * 22; const g2 = c.createRadialGradient(x, y, 0, x, y, r); const col = cols[i % cols.length]; g2.addColorStop(0, col); g2.addColorStop(0.65, col + 'aa'); g2.addColorStop(1, col + '00'); c.fillStyle = g2; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  });
  const wall = new THREE.MeshBasicMaterial({ map: bok, side: THREE.DoubleSide, fog: false });
  mesh(new THREE.CylinderGeometry(60, 60, 60, 64, 1, true, -PI * 0.5, PI), wall, [0, 12, -11], [0, 0, 0], G, false);
  anim.wall = wall;

  // ---------------- gingerbread house (Mr. Jingle's home) at (-31.6, 1)
  const ginger = felt('#c99a6b'), icing = mat('#fffaf2', { roughness: 0.55 });
  const house = new THREE.Group(); house.position.set(-31.6, 0, 1); G.add(house);
  const W2 = 1.4, D2 = 1.7, HW = 2.3;
  mesh(box(0.14, HW, D2 * 2), ginger, [-W2, HW / 2, 0], [0, 0, 0], house);
  for (const z of [-D2, D2]) mesh(box(W2 * 2, HW, 0.14), ginger, [0, HW / 2, z], [0, 0, 0], house);
  for (const z of [-1.1, 1.1]) mesh(box(0.14, HW, D2 - 0.5), ginger, [W2, HW / 2, z * 1.0 + (z < 0 ? -0.0 : 0)], [0, 0, 0], house);
  mesh(box(0.14, HW - 1.98, 1.0), ginger, [W2, 1.98 + (HW - 1.98) / 2, 0], [0, 0, 0], house);
  const gable = new THREE.Shape(); gable.moveTo(-D2, 0); gable.lineTo(D2, 0); gable.lineTo(0, 1.3); gable.closePath();
  for (const x of [-W2, W2]) mesh(new THREE.ExtrudeGeometry(gable, { depth: 0.12, bevelEnabled: false }), ginger, [x - 0.06, HW, 0], [0, PI / 2, 0], house);
  const slope = Math.atan2(1.3, D2); const sl = Math.hypot(1.3, D2) + 0.35;
  for (const s of [-1, 1]) {
    mesh(box(W2 * 2 + 0.5, 0.16, sl), felt('#a8714a'), [0, HW + 0.68, s * D2 * 0.52], [s * slope, 0, 0], house);
    for (let i = 0; i < 12; i++) mesh(sphere(0.13), icing, [-W2 - 0.2 + i * 0.29, HW - 0.1, s * (D2 + 0.22)], [0, 0, 0], house);
    for (let i = 0; i < 6; i++) mesh(sphere(0.07), mat(['#c8323c', '#9db8a0', '#f6c945'][i % 3], { roughness: 0.4 }), [-1.1 + i * 0.44, HW + 0.8, s * D2 * 0.55], [0, 0, 0], house);
  }
  mesh(box(W2 * 2 + 0.55, 0.18, 0.2), icing, [0, HW + 1.36, 0], [0, 0, 0], house);
  const glowWin = mat('#fff6e2', { emissive: '#ffe2a8', emissiveIntensity: 0.3, roughness: 0.4 });
  for (const [x, y, z, ry] of [[W2 + 0.08, 1.15, -1.15, PI / 2], [W2 + 0.08, 1.15, 1.15, PI / 2], [-0.6, 1.15, D2 + 0.08, 0], [0.6, 1.15, D2 + 0.08, 0]]) {
    mesh(new THREE.CircleGeometry(0.3, 28), glowWin, [x, y, z], [0, ry, 0], house, false);
    mesh(new THREE.TorusGeometry(0.31, 0.05, 8, 28), icing, [x, y, z], [0, ry, 0], house);
    mesh(box(0.6, 0.035, 0.03), icing, [x, y, z], [0, ry, 0], house); mesh(box(0.035, 0.6, 0.03), icing, [x, y, z], [0, ry, 0], house);
  }
  const door = new THREE.Group(); door.position.set(W2 + 0.09, 0, -0.43); house.add(door); // hinge at the north jamb
  mesh(box(0.07, 1.95, 0.85, 0.03), felt('#c8323c'), [0, 0.975, 0.43], [0, 0, 0], door);
  mesh(sphere(0.05), brass(), [0.07, 0.95, 0.72], [0, 0, 0], door);
  flower(door, [0.045, 1.45, 0.43], 0.17, '#fffaf2', '#f6c945', [0, PI / 2, 0]);
  anim.homeDoor = door; anim.glowWin = glowWin;
  // star cookie
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2; const r = i % 2 ? 0.28 : 0.62; i ? star.lineTo(cos(a) * r, sin(a) * r) : star.moveTo(cos(a) * r, sin(a) * r); }
  mesh(new THREE.ExtrudeGeometry(star, { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 }), ginger, [-31.0, 0.55, 2.85], [-0.22, 0, 0], G);
  // cinnamon sticks
  for (let i = 0; i < 6; i++) mesh(cyl(0.09, 0.09, 1.6, 14), felt('#9a5b34'), [-19 + (i % 3) * 0.04, 0.09 + Math.floor(i / 3) * 0.17, -3.35 + (i % 3) * 0.19 + Math.floor(i / 3) * 0.09], [0, 0, PI / 2], G);

  // ---------------- Pip's house: an upturned sage mug at (-12.5, 3.9), arched door facing north (-z)
  const stone = new THREE.MeshPhysicalMaterial({ color: '#86bd97', roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide });
  const mug = new THREE.Group(); mug.position.set(-12.5, 0, 3.9); G.add(mug);
  const gap = 2 * Math.asin(0.33 / 0.85);
  mesh(cyl(0.85, 0.85, 1.9, 48, true, PI + gap / 2, PI * 2 - gap), stone, [0, 0.95, 0], [0, 0, 0], mug);
  mesh(cyl(0.85, 0.85, 0.68, 12, true, PI - gap / 2, gap), stone, [0, 1.56, 0], [0, 0, 0], mug);
  mesh(cyl(0.88, 0.88, 0.12, 48), stone, [0, 1.94, 0], [0, 0, 0], mug);
  mesh(new THREE.TorusGeometry(0.46, 0.13, 14, 32, PI), stone, [0.84, 0.98, 0], [0, 0, -PI / 2], mug);
  for (const y of [1.55, 1.72]) mesh(new THREE.TorusGeometry(0.855, 0.022, 8, 64), mat('#fffaf2', { roughness: 0.4 }), [0, y, 0], [PI / 2, 0, 0], mug);
  mesh(new THREE.TorusGeometry(0.34, 0.045, 10, 32, PI), mat('#fffaf2'), [0, 1.2, -0.8], [0, 0, 0], mug);
  const mugLamp = mat('#fff6e0', { emissive: '#ffe9bc', emissiveIntensity: 0.2 });
  mesh(sphere(0.09), mugLamp, [0.0, 1.55, 0.3], [0, 0, 0], mug, false);
  mesh(new THREE.CircleGeometry(0.16, 24), mugLamp, [0.55, 1.2, -0.66], [0, PI - 0.7, 0], mug, false);
  const mugDoor = new THREE.Group(); mugDoor.position.set(-0.31, 0, -0.84); mug.add(mugDoor);
  mesh(box(0.62, 1.16, 0.06, 0.03), felt('#d4606f'), [0.31, 0.58, 0], [0, 0, 0], mugDoor);
  flower(mugDoor, [0.31, 0.82, -0.04], 0.12, '#fffaf2', '#f6c945', [0, PI, 0]);
  mesh(sphere(0.035), brass(), [0.52, 0.55, -0.05], [0, 0, 0], mugDoor);
  anim.mugDoor = mugDoor; anim.mugLamp = mugLamp;

  // ---------------- Bo's house: a folded Christmas card standing like a tent at (-2.5, -2.6)
  const print = canvasTex(512, 640, (c, w, h) => {
    c.fillStyle = '#3e6fb5'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(rnd(i, 1) * w, rnd(i, 2) * h * 0.55, 2 + rnd(i, 3) * 4, 0, 7); c.fill(); }
    c.fillStyle = '#fffaf2'; c.fillRect(0, h * 0.72, w, h * 0.28);
    for (const [x, col] of [[70, '#c8323c'], [230, '#f6c945'], [390, '#9db8a0']]) { c.fillStyle = col; c.fillRect(x - 50, h * 0.55, 100, h * 0.2); c.beginPath(); c.moveTo(x - 64, h * 0.56); c.lineTo(x, h * 0.45); c.lineTo(x + 64, h * 0.56); c.fill(); c.fillStyle = '#fff3dc'; c.fillRect(x - 24, h * 0.6, 22, 26); c.fillRect(x + 6, h * 0.6, 22, 26); }
    c.strokeStyle = '#f3ead8'; c.lineWidth = 22; c.strokeRect(14, 14, w - 28, h - 28);
  });
  const card = new THREE.Group(); card.position.set(-2.5, 0, -2.6); G.add(card);
  const tilt = Math.atan2(0.9, 2.4);
  for (const s of [-1, 1]) {
    mesh(box(0.07, 2.56, 2.0, 0.02), mat('#f3ead8'), [s * 0.45, 1.2, 0], [0, 0, s * tilt], card);
    mesh(new THREE.PlaneGeometry(1.96, 2.5), mat('#ffffff', { map: print, roughness: 0.6 }), [s * 0.495, 1.215, 0], [0, s * PI / 2, 0], card, false).rotateOnWorldAxis(V(0, 0, 1), s * tilt);
  }
  mesh(box(0.9, 0.16, 0.8, 0.08), felt('#c8323c'), [0, 0.08, -0.2], [0, 0, 0], card);

  // ---------------- the bud-vase "forest"
  const glass = new THREE.MeshPhysicalMaterial({ color: '#cfe8ee', roughness: 0.05, transparent: true, opacity: 0.42, clearcoat: 1 });
  const needles = felt('#3f7a63'), needles2 = felt('#5a9478');
  const fir = (x, z, base, h, seed) => {
    mesh(cyl(0.05, 0.08, h, 8), mat('#6b4a35'), [x, base + h / 2, z], [0, 0, 0], G);
    for (let i = 0; i < 6; i++) { const y = base + h * (0.18 + i * 0.145); const r = h * 0.27 * (1 - i / 7.4); mesh(new THREE.ConeGeometry(r, h * 0.26, 14), i % 2 ? needles : needles2, [x, y, z], [0, seed + i, 0], G);
      mesh(sphere(r * 0.16, 8, 6), mat('#fbfdff'), [x + cos(seed + i * 2) * r * 0.7, y - h * 0.09, z + sin(seed + i * 2) * r * 0.7], [0, 0, 0], G, false); }
  };
  for (const [i, [x, z]] of [[-7.8, -4.4], [-6.2, -5.2], [2.6, -4.6], [4.4, -3.9], [6.1, -5.0]].entries()) {
    mesh(new THREE.LatheGeometry([[0, 0.02], [0.3, 0.02], [0.34, 0.4], [0.27, 1.2], [0.14, 1.55], [0.17, 1.8]].map(([r, y]) => new THREE.Vector2(r, y)), 24), glass, [x, 0, z], [0, 0, 0], G, false);
    fir(x, z, 1.1, 2.0 + rnd(i, 2) * 0.6, i);
  }
  // little paper trees and gifts that dress the road (far side only)
  for (const [i, [x, z, s]] of [[-27, -3.4, 1.4], [-24.5, -4.3, 1.9], [-15.5, -3.9, 1.7], [-10.5, -2.7, 1.2], [0.4, -3.6, 1.5], [12.6, -3.8, 1.8], [15, -4.7, 1.3], [23.4, -3.6, 1.7], [26, -4.6, 2.1], [32.6, -3.2, 1.6]].entries()) {
    const pale = i % 3 === 0 ? felt('#f3ead8') : i % 3 === 1 ? needles2 : felt('#c8d8c0');
    mesh(new THREE.ConeGeometry(s * 0.3, s, 24), pale, [x, s / 2 + 0.1, z], [0, 0, 0], G); mesh(cyl(0.05, 0.05, 0.2, 8), mat('#6b4a35'), [x, 0.08, z], [0, 0, 0], G);
    mesh(sphere(0.09), brass(), [x, s + 0.16, z], [0, 0, 0], G);
  }
  const gift = (x, z, s, a, b, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g); mesh(box(s, s * 0.8, s, 0.04), felt(a), [0, s * 0.4, 0], [0, 0, 0], g); mesh(box(s * 1.02, s * 0.82, s * 0.16, 0.02), felt(b), [0, s * 0.4, 0], [0, 0, 0], g); mesh(box(s * 0.16, s * 0.82, s * 1.02, 0.02), felt(b), [0, s * 0.4, 0], [0, 0, 0], g); for (const k of [-1, 1]) mesh(new THREE.TorusGeometry(s * 0.13, s * 0.045, 8, 20), felt(b), [k * s * 0.12, s * 0.87, 0], [0, 0.5 * k, 0], g); };
  gift(-26.2, -2.6, 0.7, '#c8323c', '#f3ead8', 0.4); gift(-8.8, -2.9, 0.55, '#3e6fb5', '#f6c945', -0.3); gift(-0.2, -2.5, 0.5, '#f3ead8', '#c8323c', 0.7); gift(13.8, -2.5, 0.62, '#9db8a0', '#c8323c', 0.2); gift(25.2, -2.7, 0.8, '#c8323c', '#f6c945', -0.5); gift(27.0, -2.3, 0.5, '#3e6fb5', '#f3ead8', 0.3);

  // ---------------- Bright's house: a white lantern at (9.4, -2.6)
  const white = new THREE.MeshStandardMaterial({ color: '#f7f6f2', roughness: 0.35, metalness: 0.15 });
  const lan = new THREE.Group(); lan.position.set(9.4, 0, -2.6); G.add(lan);
  mesh(box(1.72, 0.1, 1.72, 0.03), white, [0, 0.05, 0], [0, 0, 0], lan); mesh(box(1.72, 0.14, 1.72, 0.03), white, [0, 2.6, 0], [0, 0, 0], lan);
  for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) mesh(box(0.1, 2.55, 0.1, 0.02), white, [x, 1.32, z], [0, 0, 0], lan);
  const pane = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false });
  for (const [x, z, ry] of [[-0.8, 0, PI / 2], [0.8, 0, PI / 2], [0, -0.8, 0]]) mesh(new THREE.PlaneGeometry(1.5, 2.45), pane, [x, 1.32, z], [0, ry, 0], lan, false);
  mesh(new THREE.ConeGeometry(1.2, 0.55, 4), white, [0, 2.94, 0], [0, PI / 4, 0], lan);
  mesh(new THREE.TorusGeometry(0.25, 0.045, 10, 28), white, [0, 3.42, 0], [0, 0, 0], lan);
  const candle = mat('#fff8ea', { emissive: '#ffe6b4', emissiveIntensity: 0.15 });
  mesh(cyl(0.22, 0.22, 0.9, 24), candle, [0.38, 0.55, -0.42], [0, 0, 0], lan);
  const flame = mat('#fff1c8', { emissive: '#ffca5a', emissiveIntensity: 1.5 });
  mesh(sphere(0.07), flame, [0.38, 1.12, -0.42], [0, 0, 0], lan, false).scale.y = 1.8;
  const lanDoor = new THREE.Group(); lanDoor.position.set(-0.72, 0, 0.8); lan.add(lanDoor);
  for (const [w, h, x, y] of [[0.06, 1.9, 0, 0.95], [0.06, 1.9, 1.38, 0.95], [1.44, 0.06, 0.69, 1.9], [1.44, 0.06, 0.69, 0.14]]) mesh(box(w, h, 0.06, 0.02), white, [x, y, 0], [0, 0, 0], lanDoor);
  mesh(new THREE.PlaneGeometry(1.36, 1.74), pane, [0.69, 1.02, 0], [0, 0, 0], lanDoor, false);
  anim.lanDoor = lanDoor; anim.candle = candle;
  const lanLight = new THREE.PointLight('#fff2da', 0, 5, 1.6); lanLight.position.set(9.4, 1.9, -2.2); G.add(lanLight); anim.lanLight = lanLight;

  // ---------------- pine cones (never between a lens and the cast)
  for (const [x, z] of [[-24.6, -4.9], [-6.5, 5.2], [5, 5], [24.5, 4.8]]) {
    const cone = new THREE.Group(); cone.position.set(x, 0.4, z); cone.rotation.z = PI / 2 - 0.1; G.add(cone);
    for (let i = 0; i < 46; i++) { const y = -0.55 + i / 46 * 1.1; const r = 0.38 * Math.sqrt(clamp(1 - Math.pow(y / 0.62, 2))); const a = i * 2.4; mesh(sphere(0.12, 10, 8), felt('#7a5236'), [cos(a) * r, y, sin(a) * r], [0, -a, 0], cone).scale.set(1.1, 0.6, 1.1); }
  }

  // ---------------- sugar bowl, spoon, cubes, and the cotton drift
  const china = new THREE.MeshPhysicalMaterial({ color: '#fbfaf6', roughness: 0.2, clearcoat: 1, side: THREE.DoubleSide });
  const bowl = new THREE.Group(); bowl.position.set(21.4, 0.45, -1.8); bowl.rotation.set(0.95, 0.5, 0); G.add(bowl);
  mesh(new THREE.LatheGeometry([[0.2, -0.5], [0.45, -0.48], [0.72, -0.15], [0.75, 0.3], [0.7, 0.5]].map(([r, y]) => new THREE.Vector2(r, y)), 36), china, [0, 0, 0], [0, 0, 0], bowl);
  mesh(new THREE.TorusGeometry(0.7, 0.045, 10, 48), mat('#3e6fb5', { roughness: 0.3 }), [0, 0.5, 0], [PI / 2, 0, 0], bowl);
  const spoonM = silver();
  mesh(box(2.0, 0.07, 0.17, 0.03), spoonM, [21.9, 0.07, -2.7], [0, 0.12, 0], G); mesh(sphere(0.36), spoonM, [23.1, 0.12, -2.85], [0, 0, 0], G).scale.set(1.3, 0.3, 1);
  const sugar = mat('#fffdf8', { roughness: 0.55, emissive: '#ffffff', emissiveIntensity: 0.06 });
  for (const [i, [x, z]] of [[21.9, -0.9], [22.3, -0.6], [20.5, -1.3], [22.0, -1.6], [20.3, -0.8]].entries()) mesh(box(0.25, 0.25, 0.25, 0.035), sugar, [x, 0.125, z], [0, i, 0], G);
  const cotton = felt('#fbfcfe', { roughness: 1 });
  const lump = (x, y, z, rx, ry, rz, seed = 0) => { const g = new THREE.SphereGeometry(1, 40, 24); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i); const n = 1 + 0.06 * sin(v.x * 9 + seed) * sin(v.y * 11) * sin(v.z * 8 + seed) + 0.03 * sin(v.x * 23) * sin(v.z * 19 + seed); p.setXYZ(i, v.x * n, v.y * n, v.z * n); } g.computeVertexNormals(); const m = mesh(g, cotton, [x, y, z], [0, 0, 0], G, false); m.scale.set(rx, ry, rz); return m; };
  lump(19.5, -0.08, -0.15, 1.3, 0.5, 0.85, 1); lump(18.7, -0.05, -0.45, 0.8, 0.42, 0.7, 2); lump(20.4, -0.04, -0.05, 0.65, 0.33, 0.6, 3);

  // ---------------- clothes-peg posts with fairy lights along the north edge
  const peg = felt('#d9b98c');
  const bulbs = [];
  const bulbGeo = new THREE.SphereGeometry(0.15, 16, 12);
  for (let n = 0; n < 14; n++) {
    const x = -32.5 + n * 5;
    for (const s of [-1, 1]) mesh(box(0.1, 2.2, 0.18, 0.03), peg, [x + s * 0.08, 1.08, -5.8], [0, 0, s * 0.035], G);
    mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 20), silver(), [x, 1.7, -5.8], [0, 0, 0], G);
    if (n < 13) {
      const curve = new THREE.QuadraticBezierCurve3(V(x, 2.2, -5.8), V(x + 2.5, 1.4, -5.8), V(x + 5, 2.2, -5.8));
      mesh(new THREE.TubeGeometry(curve, 24, 0.014, 5), mat('#4f5a4a'), [0, 0, 0], [0, 0, 0], G, false);
      for (const u of [0.32, 0.68]) { const p = curve.getPoint(u); const m = new THREE.MeshStandardMaterial({ color: '#fff7e8', emissive: '#ffe4ae', emissiveIntensity: 0.1, roughness: 0.3 }); mesh(bulbGeo, m, [p.x, p.y - 0.17, p.z], [0, 0, 0], G, false).scale.set(0.8, 1.15, 0.8); mesh(cyl(0.05, 0.05, 0.09, 8), mat('#4f5a4a'), [p.x, p.y - 0.01, p.z], [0, 0, 0], G, false); bulbs.push({ m, x: p.x }); }
    }
  }
  anim.bulbs = bulbs;

  // ---------------- the Bell Tree (the goal): a painted birch arch with the giant bell
  const birch = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f2eee6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(70,60,50,${0.2 + rnd(i) * 0.5})`; c.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, 10 + rnd(i, 3) * 34, 2 + rnd(i, 4) * 4); } }, [2, 3]);
  const bm = mat('#ffffff', { map: birch, roughness: 0.7 });
  for (const z of [-1.0, 3.0]) { mesh(cyl(0.17, 0.2, 3.5, 20), bm, [30.4, 1.75, z], [0, 0, 0], G); mesh(box(0.7, 0.16, 0.7, 0.05), felt('#c8323c'), [30.4, 0.08, z], [0, 0, 0], G); }
  mesh(cyl(0.16, 0.16, 4.5, 20), bm, [30.4, 3.45, 1.0], [PI / 2, 0, 0], G);
  for (let i = 0; i < 40; i++) { const z = -1.1 + i * 0.108; mesh(new THREE.ConeGeometry(0.2, 0.42, 8), i % 2 ? needles : needles2, [30.4, 3.62 + 0.05 * sin(i), z], [rnd(i) - 0.5, 0, rnd(i, 1) - 0.5], G); if (i % 5 === 2) mesh(sphere(0.1), mat('#c8323c', { roughness: 0.25 }), [30.22, 3.55, z], [0, 0, 0], G); }
  for (const [y, z] of [[2.2, -1.0], [1.3, -1.0], [2.2, 3.0], [1.3, 3.0]]) flower(G, [30.2, y, z], 0.15, '#c8323c', '#f6c945', [0, -PI / 2, 0]);
  const pivot = new THREE.Group(); pivot.position.set(30.4, 3.3, 1.75); G.add(pivot);
  mesh(box(0.14, 0.24, 0.5, 0.05), felt('#c8323c'), [0, 0, 0], [0, 0, 0], pivot);
  const big = bellShape(0.92, brass()); big.position.set(0, -1.1, 0); pivot.add(big);
  anim.bigBell = pivot;
  // garland and two candles close the east end of the table
  for (let i = 0; i < 90; i++) { const z = -6.6 + i * 0.148; mesh(new THREE.ConeGeometry(0.28, 0.7, 7), i % 2 ? needles : needles2, [34.4 + 0.25 * sin(i * 1.7), 0.22, z], [PI / 2 + sin(i) * 0.5, 0, cos(i * 2.1)], G); if (i % 9 === 4) mesh(sphere(0.18), mat(i % 18 === 4 ? '#c8323c' : '#f6c945', { roughness: 0.2, metalness: 0.3 }), [34.1, 0.2, z], [0, 0, 0], G); }
  const flames = [];
  for (const [x, z] of [[34, -4], [34, 4.5]]) { mesh(cyl(0.22, 0.22, 2.2, 24), mat('#f7f0df', { emissive: '#ffeccc', emissiveIntensity: 0.12 }), [x, 1.1, z], [0, 0, 0], G); const f = mesh(sphere(0.11), flame, [x, 2.36, z], [0, 0, 0], G, false); f.scale.y = 1.8; flames.push(f); }

  // ---------------- the cotton snow runner along the road (built from the road curve)
  anim.runner = (curve) => {
    const n = 420; const pos = []; const uv = []; const idx = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n; const p = curve.getPointAt(u); const t = curve.getTangentAt(u); const side = V(-t.z, 0, t.x).normalize();
      for (let j = 0; j <= 10; j++) {
        const k = j / 10 * 2 - 1; const w = 1.5 + 0.12 * sin(i * 0.37 + (k > 0 ? 2 : 0)) + 0.07 * sin(i * 1.31);
        const q = p.clone().addScaledVector(side, k * w);
        const y = 0.004 + 0.05 * Math.sqrt(clamp(1 - k * k)) + 0.012 * sin(i * 0.9 + j * 2.1) * sin(i * 0.23 + j);
        pos.push(q.x, y, q.z); uv.push(u * 60, j / 10);
      }
      if (i < n) for (let j = 0; j < 10; j++) { const a = i * 11 + j, b = a + 11; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    mesh(g, felt('#f6f9fd', { roughness: 1, side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], G, false);
    // glitter
    const gl = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.014), new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0.6, roughness: 0.15, emissive: '#ffffff', emissiveIntensity: 0.35 }), 900);
    const M = new THREE.Matrix4();
    for (let i = 0; i < 900; i++) { const u = rnd(i, 11); const p = curve.getPointAt(u); const t = curve.getTangentAt(u); M.makeRotationY(i); M.setPosition(p.x - t.z * (rnd(i, 12) * 2.6 - 1.3), 0.062, p.z + t.x * (rnd(i, 12) * 2.6 - 1.3)); gl.setMatrixAt(i, M); }
    G.add(gl);
  };
  // field folds
  for (let i = 0; i < 4; i++) mesh(sphere(1, 32, 16), felt(i % 2 ? '#c8d8c0' : '#e8e2d4'), [-22.5 + i * 2.7, -0.05, 5.2 + (i % 2) * 0.5], [0, 0.25 - i * 0.14, 0], G, false).scale.set(1.8, 0.28 + (i % 3) * 0.08, 0.8);

  // ---------------- snow falling outside the window
  const flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), 1800);
  flakes.frustumCulled = false; G.add(flakes);
  const M = new THREE.Matrix4();
  anim.snow = (t, count) => {
    flakes.count = count;
    for (let i = 0; i < count; i++) {
      const y = 22 - ((t * (0.7 + rnd(i, 3) * 0.5) + rnd(i, 2) * 22) % 22);
      M.makeTranslation(-48 + rnd(i, 1) * 96 + sin(t * 0.6 + i) * 0.35, y, -12.4 - rnd(i, 4) * 4.5); flakes.setMatrixAt(i, M);
    }
    flakes.instanceMatrix.needsUpdate = true;
  };

  anim.sky3 = (t) => {
    const K = [[0, '#9cc8f0', '#f4f8fc', 0], [12.6, '#8ec2f2', '#f2f7fc', 0], [38, '#8ec2f2', '#f2f7fc', 0], [40, '#a8d2f6', '#ffffff', 0], [64, '#a8d2f6', '#ffffff', 0], [67, '#d9dcec', '#eef0f6', 0], [93.9, '#d9dcec', '#eef0f6', 0], [96.5, '#8ec2f2', '#f2f7fc', 0], [105, '#8ec2f2', '#f2f7fc', 0], [107.5, '#5e6fc8', '#b9b4e6', 0.4], [118, '#5e6fc8', '#b9b4e6', 0.6], [121, '#26336f', '#5b63a8', 1], [150, '#26336f', '#5b63a8', 1]];
    let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
    const a = K[i], b = K[i + 1]; const w = ramp(t, a[0], b[0]);
    sky.uniforms.top.value.set(a[1]).lerp(new THREE.Color(b[1]), w); sky.uniforms.bottom.value.set(a[2]).lerp(new THREE.Color(b[2]), w); sky.uniforms.stars.value = a[3] + (b[3] - a[3]) * w;
    const dim = ramp(t, 105, 121); wall.color.setRGB(1 - 0.8 * dim, 1 - 0.76 * dim, 1 - 0.58 * dim);
    flames.forEach((f, k) => f.scale.set(1, 1.8 + 0.25 * sin(t * 9 + k * 3), 1));
  };
  return { group: G, anim };
}
