// Episode 45 "Up on the Housetop": the Music-Box Rooftop. Everything here is built in code (our own geometry).
// A wind-up music box floating in a night sky; on its lid a toy house open on the east side, so roof and bedroom share a frame.
// Axes: +x east, +y up, +z south (the main camera side). update(t, state) is a pure function of song time.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const { PI, sin, cos, min, max, floor, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (i, k = 1) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - floor(x); };
export const DECK = 3.4;

const canvasTex = (w, h, draw, repeat) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
const speckle = (base, dot, n, r, repeat) => canvasTex(256, 256, (c) => {
  c.fillStyle = base; c.fillRect(0, 0, 256, 256); c.fillStyle = dot;
  for (let i = 0; i < n; i++) { c.globalAlpha = 0.15 + 0.35 * rnd(i, 3); c.beginPath(); c.arc(rnd(i, 1) * 256, rnd(i, 2) * 256, r * (0.5 + rnd(i, 4)), 0, 7); c.fill(); }
  c.globalAlpha = 1;
}, repeat);

export function buildRoof45() {
  const group = new THREE.Group(); group.name = 'roof45';
  const mats = new Map();
  const mat = (color, rough = 0.38, metal = 0, extra = {}) => {
    const key = `${color}|${rough}|${metal}|${JSON.stringify(extra)}`;
    if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra }));
    return mats.get(key);
  };
  const felt = (c) => mat(c, 0.95);
  const brass = mat('#e7c35a', 0.28, 0.85);
  const mesh = (geo, m, p, parent = group, cast = true) => {
    const o = new THREE.Mesh(geo, m); if (p) o.position.set(...p); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
  };
  const box = (w, h, d, m, p, parent, r = 0.02) => mesh(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), m, p, parent);
  const cyl = (r1, r2, h, m, p, parent, seg = 32) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m, p, parent);
  const ball = (r, m, p, parent, s) => { const o = mesh(new THREE.SphereGeometry(r, 24, 16), m, p, parent); if (s) o.scale.set(...s); return o; };
  const torus = (R, r, m, p, parent, rx = PI / 2) => { const o = mesh(new THREE.TorusGeometry(R, r, 12, 96), m, p, parent); o.rotation.x = rx; return o; };
  const glowMats = []; // small warm things: windows, bulbs, key
  const glow = (color, emissive, i = 0.9) => { const m = new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: i, roughness: 0.5 }); m.userData.base = i; glowMats.push(m); return m; };
  const starShape = (R, r) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5; const q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); } s.closePath(); return s; };
  const star = (R, depth, m, p, parent) => { const g = new THREE.ExtrudeGeometry(starShape(R, R * 0.46), { depth, bevelEnabled: true, bevelThickness: depth * 0.4, bevelSize: R * 0.07, bevelSegments: 3 }); g.translate(0, 0, -depth / 2); return mesh(g, m, p, parent); };

  // ---------------------------------------------------------------- sky
  const skyTex = canvasTex(32, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    for (const [k, v] of [[0, '#101c4c'], [0.28, '#223574'], [0.44, '#40579f'], [0.52, '#7188c8'], [0.62, '#5b6fb4'], [1, '#2c3a74']]) g.addColorStop(k, v);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 48, 32), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = -10; group.add(sky);
  const dotTex = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(240,246,255,0.8)'); g.addColorStop(1, 'rgba(220,230,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const sprite = (size, color, p, parent = group, opacity = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(size); s.position.set(...p); parent.add(s); return s; };
  const stars = [];
  for (let i = 0; i < 420; i++) {
    const a = rnd(i, 11) * PI * 2; const e = -0.12 + rnd(i, 12) ** 1.4 * 1.35; const R = 70;
    stars.push(sprite(0.28 + rnd(i, 13) ** 3 * 0.9, '#eef3ff', [R * cos(e) * sin(a), R * sin(e), R * cos(e) * cos(a)]));
  }
  const moon = mesh(new THREE.SphereGeometry(2.6, 32, 24), new THREE.MeshBasicMaterial({ color: '#f4f7ff', fog: false }), [24, 27, -50], group, false);
  sprite(13, '#cfd9ff', [24, 27, -50], group, 0.55); moon.receiveShadow = false;
  // Santa's goodbye star
  const byeStar = new THREE.Group(); byeStar.position.set(-14, 15, -34); group.add(byeStar);
  const byeGlow = sprite(6, '#ffffff', [0, 0, 0], byeStar); const byeShape = star(0.9, 0.2, new THREE.MeshBasicMaterial({ color: '#fffbea', fog: false }), [0, 0, 0], byeStar);

  // ---------------------------------------------------------------- the music box
  const snowFelt = new THREE.MeshStandardMaterial({ color: '#f2f5fb', roughness: 0.96, map: speckle('#ffffff', '#d5ddee', 900, 1.6, [9, 9]) });
  const lid = mesh(new THREE.CylinderGeometry(8, 8, 0.12, 96), snowFelt, [0, -0.062, 0]); lid.castShadow = false;
  const drumTex = canvasTex(1024, 192, (c, w, h) => {
    c.fillStyle = '#b9d3f0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const x = 60 + i * 113; const y = h / 2 + (i % 2 ? 26 : -26); const r = i % 2 ? 24 : 34; for (let k = 0; k < 6; k++) { const a = k * PI / 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * r, y + sin(a) * r); c.moveTo(x + cos(a) * r * 0.6, y + sin(a) * r * 0.6); c.lineTo(x + cos(a + 0.35) * r * 0.9, y + sin(a + 0.35) * r * 0.9); c.stroke(); } }
  }, [4, 1]);
  mesh(new THREE.CylinderGeometry(8.2, 8.2, 1.6, 128, 1, true), new THREE.MeshStandardMaterial({ map: drumTex, roughness: 0.3 }), [0, -0.86, 0]);
  for (const y of [-0.06, -1.66]) torus(8.18, 0.11, brass, [0, y, 0]);
  torus(8.02, 0.06, brass, [0, 0.0, 0]);
  cyl(8.2, 7.4, 0.25, mat('#8fb0dc', 0.35), [0, -1.8, 0], group, 96);
  for (let i = 0; i < 72; i++) { const a = i / 72 * PI * 2; const o = box(0.16, 0.14, 0.14, brass, [8.24 * sin(a), -0.06, 8.24 * cos(a)]); o.rotation.y = a; }
  // window in the drum with the turning pinned cylinder
  box(2.7, 1.12, 0.1, brass, [0, -0.86, 8.2]);
  box(2.45, 0.9, 0.06, mat('#33305a', 0.5), [0, -0.86, 8.24]);
  const barrel = new THREE.Group(); barrel.position.set(0, -0.78, 8.36); group.add(barrel);
  const bc = cyl(0.2, 0.2, 1.9, brass, [0, 0, 0], barrel); bc.rotation.z = PI / 2;
  for (let i = 0; i < 70; i++) { const a = rnd(i, 21) * PI * 2; ball(0.022, mat('#fff4cf', 0.2, 0.7), [-0.9 + rnd(i, 22) * 1.8, sin(a) * 0.21, cos(a) * 0.21], barrel); }
  for (let i = 0; i < 18; i++) box(0.07, 0.26 - i * 0.006, 0.03, mat('#cfd6e6', 0.25, 0.8), [-0.9 + i * 0.106, -1.15, 8.34]);
  for (let i = 0; i < 90; i++) { const a = i / 90 * PI * 2; const r = 7.6 + rnd(i, 31) * 3.4; ball(0.8 + rnd(i, 32) * 1.2, mat('#aebbe6', 1, 0, { emissive: '#27305a' }), [r * sin(a), -3.3 - rnd(i, 33) * 0.9, r * cos(a)], group, [1.2, 0.6, 1.2]).castShadow = false; }
  // snow drifts on the lid
  for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2; const r = 7.55 - rnd(i, 41) * 0.3; if (cos(a) > 0.75) continue; ball(0.28 + rnd(i, 42) * 0.2, snowFelt, [r * sin(a), -0.04, r * cos(a)], group, [1.3, 0.55, 1.0]); }

  // ---------------------------------------------------------------- the house
  const blue = mat('#bfdcf2', 0.34); const white = mat('#ffffff', 0.4); const cream = mat('#fff4e4', 0.5); const red = mat('#d8344a', 0.32);
  const inWall = new THREE.MeshStandardMaterial({ roughness: 0.85, map: canvasTex(256, 256, (c) => { c.fillStyle = '#e9e6fb'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#dcd6f6'; for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 28, 256); c.fillStyle = '#ffffff'; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(rnd(i, 51) * 256, rnd(i, 52) * 256, 4, 0, 7); c.fill(); } }, [1.2, 1]) });
  const wood = new THREE.MeshStandardMaterial({ roughness: 0.45, map: canvasTex(256, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#e9d3b6', '#e2c9a8', '#eedabd', '#e5ceae'][i % 4]; c.fillRect(0, i * 32, 256, 32); c.fillStyle = '#cfb08a'; c.fillRect(0, i * 32, 256, 2); c.fillRect(rnd(i, 61) * 256, i * 32, 2, 32); } }, [3, 2]) });
  mesh(new THREE.BoxGeometry(6.7, 0.05, 4.3), wood, [0, -0.022, -3.0]);
  box(6.8, 2.4, 0.15, blue, [0, 1.2, -5.2]); mesh(new THREE.PlaneGeometry(6.5, 2.4), inWall, [0, 1.2, -5.115]);
  box(0.15, 2.4, 4.4, blue, [-3.4, 1.2, -3.0]); const wp = mesh(new THREE.PlaneGeometry(4.2, 2.4), inWall, [-3.315, 1.2, -3.0]); wp.rotation.y = PI / 2;
  // front wall with a door hole and a round window hole
  const wallShape = new THREE.Shape(); wallShape.moveTo(-3.45, 0); wallShape.lineTo(-2.15, 0); wallShape.lineTo(-2.15, 2.02); wallShape.lineTo(-1.05, 2.02); wallShape.lineTo(-1.05, 0); wallShape.lineTo(3.4, 0); wallShape.lineTo(3.4, 2.4); wallShape.lineTo(-3.45, 2.4); wallShape.closePath();
  const hole = new THREE.Path(); hole.absarc(1.4, 0.98, 0.45, 0, PI * 2, true); wallShape.holes.push(hole);
  const front = mesh(new THREE.ExtrudeGeometry(wallShape, { depth: 0.14, bevelEnabled: false, curveSegments: 48 }), blue, [0, 0, -0.87]); front.receiveShadow = true;
  const inner = mesh(new THREE.ShapeGeometry(wallShape, 48), inWall, [0, 0, -0.873]); inner.material = inWall.clone(); inner.material.side = THREE.DoubleSide; inner.material.map = inWall.map.clone(); inner.material.map.repeat.set(0.3, 0.45); inner.material.map.needsUpdate = true;
  const frame = mat('#ffe27a', 0.35);
  for (const z of [-0.72, -0.89]) torus(0.47, 0.045, frame, [1.4, 0.98, z], group, 0);
  box(1.1, 0.06, 0.2, frame, [1.4, 0.5, -0.7]);
  torus(0.4, 0.03, mat('#eef6ff', 0.9, 0, { transparent: true, opacity: 0.75 }), [1.4, 0.98, -0.8], group, 0);
  box(1.3, 0.1, 0.24, white, [-1.6, 2.08, -0.76]); for (const x of [-2.21, -0.99]) box(0.1, 2.08, 0.2, white, [x, 1.04, -0.76]);
  const door = new THREE.Group(); door.position.set(-2.15, 0, -0.72); group.add(door);
  box(1.08, 1.98, 0.08, mat('#8fd9c2', 0.32), [0.55, 1.0, 0], door);
  for (const y of [0.55, 1.42]) box(0.72, 0.58, 0.03, mat('#a9e6d3', 0.32), [0.55, y, 0.05], door);
  ball(0.06, brass, [0.95, 0.95, 0.08], door); torus(0.2, 0.05, mat('#3e8e6b', 0.9), [0.55, 1.5, 0.09], door, 0); ball(0.05, red, [0.55, 1.31, 0.12], door);
  // east cut edge of the room, so the open side reads as a toy section
  for (const [w, h, d, x, y, z] of [[0.16, 2.4, 0.16, 3.36, 1.2, -0.8], [0.16, 2.4, 0.16, 3.36, 1.2, -5.2], [0.18, 0.14, 4.55, 3.36, 2.44, -3.0], [0.18, 0.06, 4.55, 3.36, -0.0, -3.0]]) box(w, h, d, red, [x, y, z]);
  mesh(new THREE.BoxGeometry(6.65, 0.08, 4.3), cream, [-0.05, 2.43, -3.0]);
  // roof: scalloped lilac slopes up to a flat deck
  const tiles = canvasTex(256, 256, (c) => { c.fillStyle = '#cdbdee'; c.fillRect(0, 0, 256, 256); for (let r = 0; r < 6; r++) for (let i = -1; i < 7; i++) { c.fillStyle = (i + r) % 2 ? '#d9ccf4' : '#c8b6ea'; c.beginPath(); c.arc(i * 42.7 + (r % 2) * 21, r * 42.7, 23, 0, PI); c.fill(); c.strokeStyle = '#efe8ff'; c.lineWidth = 3; c.stroke(); } }, [2.4, 1]);
  const slopeMat = new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.35, side: THREE.DoubleSide });
  const quad = (a, b, c, d, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c, a, c, d].flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals(); return mesh(g, m); };
  const E = 2.44; const D0 = DECK - 0.06;
  quad([-3.7, E, -0.55], [3.45, E, -0.55], [3.45, D0, -1.75], [-2.65, D0, -1.75], slopeMat); // south
  quad([-3.7, E, -5.45], [-3.7, E, -0.55], [-2.65, D0, -1.75], [-2.65, D0, -4.25], slopeMat); // west
  quad([3.45, E, -5.45], [-3.7, E, -5.45], [-2.65, D0, -4.25], [3.45, D0, -4.25], slopeMat); // north
  quad([3.43, E, -0.55], [3.43, E, -5.45], [3.43, D0, -4.25], [3.43, D0, -1.75], new THREE.MeshStandardMaterial({ color: '#fff4e4', roughness: 0.6, side: THREE.DoubleSide })); // section board
  for (const [a, b] of [[[3.45, E, -0.55], [3.45, D0, -1.75]], [[3.45, D0, -1.75], [3.45, D0, -4.25]], [[3.45, D0, -4.25], [3.45, E, -5.45]]]) { const A = V(...a); const B = V(...b); const o = box(0.1, A.distanceTo(B) + 0.08, 0.1, red, A.clone().lerp(B, 0.5).toArray()); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); }
  for (const [w, d, x, z] of [[7.4, 0.12, -0.1, -0.55], [7.4, 0.12, -0.1, -5.45], [0.12, 4.9, -3.7, -3.0]]) box(w, 0.1, d, white, [x, E, z]);
  mesh(new THREE.BoxGeometry(6.1, 0.1, 2.5), snowFelt, [0.4, DECK - 0.05, -3.0]);
  for (let x = -2.55; x <= 3.4; x += 0.3) for (const z of [-1.76, -4.24]) ball(0.09, snowFelt, [x, DECK - 0.07, z], group, [1.5, 0.7, 1]);
  for (let x = -3.5; x <= 3.4; x += 0.42) ball(0.09, snowFelt, [x, E - 0.03, -0.55], group, [1.5, 0.7, 1]);
  // fairy lights along the eaves
  const bulbCols = ['#ffd9e4', '#d6fff0', '#fff2bd', '#dfeaff'];
  const bulbs = bulbCols.map((c) => glow(c, c, 0.75));
  for (let i = 0; i < 24; i++) ball(0.05, bulbs[i % 4], [-3.55 + i * 0.3, E - 0.14 - 0.05 * sin((i % 4) / 3 * PI), -0.5]).castShadow = false;

  // ---------------------------------------------------------------- hearth column and chimney (hollow, east opening in the room)
  const brickTex = canvasTex(256, 256, (c) => { c.fillStyle = '#fff3f0'; c.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { c.fillStyle = (r * 3 + i + 8) % 4 ? '#f2b9c4' : '#f6d0d8'; c.fillRect(i * 86 + (r % 2) * 43 + 3, r * 32 + 3, 80, 26); } }, [1, 2]);
  const brick = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.55 });
  const brickTop = new THREE.MeshStandardMaterial({ map: brickTex.clone(), roughness: 0.55 }); brickTop.map.repeat.set(1, 0.6); brickTop.map.needsUpdate = true;
  const HX = -1.8; const HZ = -3.0;
  box(0.15, 2.4, 1.4, brick, [HX - 0.625, 1.2, HZ], group, 0.01);
  for (const dz of [-0.625, 0.625]) box(1.4, 2.4, 0.15, brick, [HX, 1.2, HZ + dz], group, 0.01);
  box(0.15, 0.45, 1.1, brick, [HX + 0.625, 2.17, HZ], group, 0.01); // lintel above the 1.95 m opening
  box(0.34, 0.1, 1.62, white, [HX + 0.72, 2.02, HZ]); box(0.5, 0.04, 1.5, mat('#cfa9b4', 0.7), [HX + 0.75, 0.005, HZ]);
  mesh(new THREE.BoxGeometry(0.02, 1.95, 1.1), mat('#5a3a55', 0.9), [HX - 0.54, 0.975, HZ]);
  for (const [w, d, x, z] of [[0.15, 1.4, -0.625, 0], [0.15, 1.4, 0.625, 0], [1.1, 0.15, 0, -0.625], [1.1, 0.15, 0, 0.625]]) { box(w, 0.8, d, brickTop, [HX + x, DECK + 0.4, HZ + z], group, 0.01); box(w + 0.1, 0.1, d + (w > d ? 0.1 : 0), white, [HX + x * 1.02, DECK + 0.83, HZ + z * 1.02]); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; ball(0.09, snowFelt, [HX + 0.68 * max(-1, min(1, cos(a) * 1.4)), DECK + 0.9, HZ + 0.68 * max(-1, min(1, sin(a) * 1.4))], group, [1, 0.55, 1]); }
  const plate = box(1.06, 0.06, 1.06, brass, [HX, DECK + 0.22, HZ]); plate.castShadow = false;
  // embers: tiny warm dots at the back of the hearth
  const ember = glow('#ffc870', '#ff9a3c', 0.9);
  for (let i = 0; i < 9; i++) ball(0.035 + rnd(i, 71) * 0.02, ember, [HX - 0.5, 0.04, HZ - 0.4 + i * 0.1]);

  // ---------------------------------------------------------------- room dressing
  const rug = cyl(1.35, 1.35, 0.02, felt('#a9ddf0'), [0.5, 0.004, -2.9]); rug.castShadow = false;
  for (const [r, c] of [[1.12, '#ffffff'], [0.84, '#ffc2d6']]) { const o = cyl(r, r, 0.022, felt(c), [0.5, 0.004 + (1.35 - r) * 0.001, -2.9]); o.castShadow = false; }
  for (const [i, c] of ['#ff8fb2', '#7fd9bd', '#ffd95a'].entries()) { const z = -3.42 + i * 0.42; box(0.05, 0.26, 0.14, felt(c), [HX + 0.92, 1.84, z]); box(0.05, 0.11, 0.2, felt(c), [HX + 0.92, 1.68, z + 0.05]); box(0.07, 0.07, 0.17, felt('#ffffff'), [HX + 0.92, 1.97, z]); }
  // little felt tree
  const tree = new THREE.Group(); tree.position.set(0.0, 0, -4.55); group.add(tree);
  cyl(0.07, 0.09, 0.2, mat('#a9784f', 0.7), [0, 0.1, 0], tree);
  for (let i = 0; i < 4; i++) cyl(0.03, 0.5 - i * 0.09, 0.42, felt('#4fae86'), [0, 0.36 + i * 0.25, 0], tree);
  for (let i = 0; i < 16; i++) { const k = i / 16; const a = i * 2.4; const r = 0.44 * (1 - k) + 0.07; ball(0.045, i % 3 === 0 ? red : i % 3 === 1 ? brass : mat('#7fb8ff', 0.2, 0.4), [r * sin(a), 0.25 + k * 0.95, r * cos(a)], tree); }
  star(0.13, 0.04, glow('#ffe08a', '#ffc640', 0.8), [0, 1.33, 0], tree);
  // framed pictures, shelf with blocks, wreath, window curtains
  for (const [x, c] of [[1.3, '#ffd95a'], [2.2, '#ff8fb2']]) { box(0.55, 0.55, 0.05, white, [x, 1.55, -5.08]); star(0.17, 0.02, mat(c, 0.4), [x, 1.55, -5.04]); }
  box(1.0, 0.06, 0.24, white, [-2.75, 1.3, -4.98]); for (let i = 0; i < 4; i++) box(0.17, 0.17, 0.17, mat(['#ff8fb2', '#7fd9bd', '#ffd95a', '#7fb8ff'][i], 0.4), [-3.1 + i * 0.22, 1.42, -4.97]);
  torus(0.28, 0.07, felt('#3e8e6b'), [-1.0, 1.7, -5.08], group, 0); ball(0.07, red, [-1.0, 1.42, -5.03]);
  for (const x of [0.76, 2.04]) box(0.24, 1.15, 0.07, felt('#ff9fbd'), [x, 0.98, -0.95], group, 0.035);
  box(1.6, 0.07, 0.07, brass, [1.4, 1.6, -0.96]);
  // bunting under the ceiling
  for (let i = 0; i < 16; i++) { const o = mesh(new THREE.ConeGeometry(0.09, 0.17, 3), felt(['#ff8fb2', '#7fd9bd', '#ffd95a', '#7fb8ff'][i % 4]), [-2.9 + i * 0.39, 2.22 - 0.05 * sin((i % 4) / 3 * PI), -5.02]); o.rotation.x = PI; o.scale.z = 0.25; }
  // bed (headboard west; Pip sits facing east; rail on the south side)
  box(1.3, 0.2, 0.74, white, [0.0, 0.18, -1.38]); for (const x of [-0.6, 0.6]) for (const z of [-1.72, -1.04]) cyl(0.045, 0.055, 0.14, white, [x, 0.07, z]);
  box(1.24, 0.1, 0.68, cream, [0.0, 0.31, -1.38], group, 0.045);
  box(0.09, 0.66, 0.78, white, [-0.67, 0.43, -1.38], group, 0.04); box(0.09, 0.42, 0.78, white, [0.67, 0.31, -1.38], group, 0.04);
  star(0.09, 0.02, brass, [-0.62, 0.62, -1.38]).rotation.y = PI / 2;
  box(0.24, 0.09, 0.46, white, [-0.5, 0.4, -1.38], group, 0.045);
  box(0.74, 0.17, 0.72, felt('#ffc2d6'), [0.24, 0.39, -1.38], group, 0.08);
  for (let i = 0; i < 12; i++) ball(0.028, felt('#ffffff'), [-0.04 + (i % 4) * 0.19, 0.478, -1.6 + floor(i / 4) * 0.22], group, [1, 0.35, 1]);
  const rail = box(0.95, 0.055, 0.05, white, [-0.1, 0.545, -1.08]); for (const x of [-0.52, -0.1, 0.32]) cyl(0.022, 0.022, 0.2, white, [x, 0.43, -1.08]);
  rail.receiveShadow = true;

  // ---------------------------------------------------------------- garden
  const lampPosts = [-2.55, -0.65];
  const bulbMat = glow('#ffffff', '#fff6e0', 0.9);
  for (const x of lampPosts) { cyl(0.035, 0.05, 1.25, mat('#6f86c9', 0.35), [x, 0.62, -0.4]); ball(0.11, bulbMat, [x, 1.34, -0.4]); cyl(0.04, 0.13, 0.08, brass, [x, 1.47, -0.4]); }
  const neighbour = (x, z, c, roofC) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = x < 0 ? 0.35 : -0.35; group.add(g);
    box(1.8, 1.35, 1.5, mat(c, 0.35), [0, 0.675, 0], g, 0.06);
    const r = cyl(0.02, 1.45, 0.95, mat(roofC, 0.35), [0, 1.82, 0], g, 4); r.rotation.y = PI / 4;
    for (const wx of [-0.45, 0.45]) { box(0.4, 0.42, 0.04, glow('#fff0c8', '#ffdc90', 0.75), [wx, 0.78, 0.76], g); box(0.44, 0.04, 0.05, white, [wx, 0.78, 0.77], g); box(0.04, 0.46, 0.05, white, [wx, 0.78, 0.77], g); }
    box(0.24, 0.5, 0.24, red, [0.45, 2.0, -0.1], g); ball(0.17, snowFelt, [0.45, 2.27, -0.1], g, [1, 0.5, 1]);
  };
  neighbour(-5.7, -3.9, '#f6c9d6', '#8fb4e8'); neighbour(5.6, -3.7, '#cbefe0', '#f29ab0');
  const fir = (x, z, s, i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); group.add(g);
    cyl(0.07, 0.09, 0.24, mat('#a9784f', 0.7), [0, 0.12, 0], g);
    const green = felt(['#3f9a82', '#57b596', '#348a7a'][i % 3]);
    for (let k = 0; k < 4; k++) { cyl(0.02, 0.55 - k * 0.1, 0.45, green, [0, 0.42 + k * 0.27, 0], g); torus(0.52 - k * 0.1, 0.035, snowFelt, [0, 0.21 + k * 0.27, 0], g); }
    star(0.09, 0.03, brass, [0, 1.5, 0], g);
  };
  [[-6.9, 0.5, 1.2], [-7.0, -1.6, 1.5], [-4.2, -5.8, 1.6], [-2.6, -6.8, 1.1], [-0.4, -7.1, 1.7], [1.8, -6.7, 1.2], [3.9, -5.9, 1.55], [6.9, -1.6, 1.4], [6.9, 0.5, 1.1], [-6.2, -3.0, 0.9], [4.7, -4.9, 0.95], [-4.6, -4.3, 1.0]].forEach(([x, z, s], i) => fir(x, z, s, i));
  // candy-cane path and little gift stacks
  for (const [x, z] of [[-6.3, 3.6], [-5.4, 4.7], [3.9, 3.9], [5.0, 2.9], [6.0, 1.9]]) { cyl(0.05, 0.05, 0.55, red, [x, 0.27, z]); for (let k = 0; k < 3; k++) torus(0.055, 0.016, white, [x, 0.12 + k * 0.17, z]); torus(0.1, 0.05, red, [x + 0.09, 0.54, z], group, 0); }
  const gift = (p, w, c, rib, parent = group) => { const g = new THREE.Group(); g.position.set(...p); parent.add(g); box(w, w * 0.8, w, mat(c, 0.35), [0, w * 0.4, 0], g, 0.02); box(w * 1.02, w * 0.82, w * 0.16, mat(rib, 0.3), [0, w * 0.4, 0], g, 0); box(w * 0.16, w * 0.82, w * 1.02, mat(rib, 0.3), [0, w * 0.4, 0], g, 0); for (const d of [-1, 1]) torus(w * 0.13, w * 0.04, mat(rib, 0.3), [d * w * 0.12, w * 0.86, 0], g, 0); return g; };
  gift([3.3, 0, 1.3], 0.38, '#ff8fb2', '#ffffff'); gift([3.7, 0, 1.0], 0.28, '#7fb8ff', '#ffd95a'); gift([-3.9, 0, -0.2], 0.34, '#ffd95a', '#d8344a');

  // ---------------------------------------------------------------- the wind-up key
  const keyStand = new THREE.Group(); keyStand.position.set(1.46, 0, 1.38); keyStand.rotation.y = PI / 2; group.add(keyStand); // the star faces the lens; post behind it
  cyl(0.13, 0.19, 0.12, brass, [0.18, 0.06, 0], keyStand); cyl(0.045, 0.045, 0.46, brass, [0.18, 0.27, 0], keyStand);
  const axle = cyl(0.035, 0.035, 0.2, brass, [0.1, 0.5, 0], keyStand); axle.rotation.z = PI / 2;
  const keyMat = new THREE.MeshStandardMaterial({ color: '#f0c850', roughness: 0.26, metalness: 0.8, emissive: '#c8901c', emissiveIntensity: 0.12 });
  const keyG = new THREE.Group(); keyG.position.set(0, 0.5, 0); keyStand.add(keyG);
  const ks = star(0.23, 0.05, keyMat, [0, 0, 0], keyG); ks.rotation.y = PI / 2; ball(0.055, red, [-0.04, 0, 0], keyG);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; ball(0.036, keyMat, [0, 0.23 * cos(a), 0.23 * sin(a)], keyG); }
  const keySpark = sprite(0.6, '#fff1bd', [1.46, 0.5, 1.45], group, 0);
  // the three-dot click tiles
  const tile = (p) => {
    const g = new THREE.Group(); g.position.set(...p); group.add(g);
    cyl(0.27, 0.27, 0.014, mat('#fffdf6', 0.4), [0, 0, 0], g);
    torus(0.27, 0.014, brass, [0, 0.008, 0], g);
    const cols = ['#ff5f93', '#35d0a0', '#ffc914'];
    const dots = cols.map((c, i) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.05, roughness: 0.4 }); cyl(0.07, 0.07, 0.016, m, [(i - 1) * 0.155, 0.006, i === 1 ? -0.07 : 0.05], g); const s = sprite(0.42, c, [(i - 1) * 0.155, 0.09, i === 1 ? -0.07 : 0.05], g, 0); return { m, s }; });
    return { g, dots };
  };
  const tilesById = { roof: tile([2.33, DECK + 0.008, -3.05]), pip: tile([0.4, 0.008, 2.72]), clover: tile([-1.9, 0.008, 2.72]) };

  // ---------------------------------------------------------------- sleigh, sack and toys (moved by the stage)
  const sleigh = new THREE.Group(); group.add(sleigh); // local: forward +z, floor at y 0.16
  box(0.84, 0.08, 1.35, red, [0, 0.14, 0], sleigh);
  for (const x of [-0.42, 0.42]) {
    box(0.06, 0.34, 1.35, red, [x, 0.33, 0], sleigh, 0.028); box(0.065, 0.06, 1.37, brass, [x, 0.52, 0], sleigh);
    const sc = torus(0.14, 0.035, cream, [x * 1.06, 0.33, -0.2], sleigh, 0); sc.rotation.y = PI / 2;
    const run = cyl(0.028, 0.028, 1.6, brass, [x * 0.9, 0.03, 0.02], sleigh); run.rotation.x = PI / 2;
    const tip = torus(0.13, 0.028, brass, [x * 0.9, 0.16, 0.82], sleigh, 0); tip.rotation.y = PI / 2;
    for (const z of [-0.45, 0.45]) cyl(0.018, 0.018, 0.12, brass, [x * 0.9, 0.08, z], sleigh);
  }
  box(0.84, 0.52, 0.09, red, [0, 0.55, -0.68], sleigh, 0.04); box(0.86, 0.07, 0.1, brass, [0, 0.82, -0.68], sleigh);
  box(0.84, 0.36, 0.08, red, [0, 0.36, 0.67], sleigh, 0.035); box(0.7, 0.09, 0.28, mat('#8c2338', 0.5), [0, 0.28, -0.46], sleigh);
  gift([-0.2, 0.17, -0.52], 0.24, '#7fb8ff', '#ffffff', sleigh).position.y = 0.34;
  const lantern = ball(0.06, glow('#fff0c0', '#ffd070', 1.0), [0.44, 0.62, 0.66], sleigh);
  lantern.castShadow = false;
  const sack = new THREE.Group(); group.add(sack);
  ball(0.19, felt('#3e8e6b'), [0, 0.18, 0], sack, [1, 1.0, 0.92]); ball(0.13, felt('#3e8e6b'), [0, 0.31, 0], sack);
  torus(0.07, 0.022, brass, [0, 0.4, 0], sack); ball(0.07, felt('#4aa37d'), [0, 0.45, 0], sack, [1, 0.8, 1]);
  star(0.055, 0.015, brass, [0, 0.2, 0.18], sack);
  // toys left on the rug
  const train = new THREE.Group(); group.add(train);
  for (const [i, c] of ['#d8344a', '#4c8df0', '#ffc914'].entries()) { const x = (i - 1) * 0.17; box(0.15, 0.09, 0.11, mat(c, 0.3), [x, 0.07, 0], train); box(0.08, 0.07, 0.1, mat(c, 0.3), [x - 0.02, 0.14, 0], train); for (const dx of [-0.045, 0.045]) for (const dz of [-0.062, 0.062]) { const w = cyl(0.027, 0.027, 0.02, brass, [x + dx, 0.027, dz], train); w.rotation.x = PI / 2; } }
  cyl(0.025, 0.018, 0.07, mat('#3a3a52', 0.4), [-0.13, 0.2, 0], train);
  const teddy = new THREE.Group(); group.add(teddy);
  const fur = felt('#d9a56c'); ball(0.075, fur, [0, 0.08, 0], teddy, [1, 1.1, 0.9]); ball(0.07, fur, [0, 0.21, 0], teddy);
  for (const d of [-1, 1]) { ball(0.028, fur, [d * 0.055, 0.27, 0], teddy); ball(0.033, fur, [d * 0.08, 0.1, 0.03], teddy); ball(0.036, fur, [d * 0.05, 0.025, 0.05], teddy); ball(0.009, mat('#2a1a10', 0.2), [d * 0.025, 0.225, 0.064], teddy); }
  ball(0.026, felt('#ffe8cc'), [0, 0.19, 0.062], teddy); torus(0.055, 0.012, red, [0, 0.155, 0], teddy);
  const toyDeer = new THREE.Group(); group.add(toyDeer);
  const tw = mat('#c98a52', 0.35); box(0.07, 0.07, 0.15, tw, [0, 0.0, 0], toyDeer); ball(0.045, tw, [0, 0.07, 0.085], toyDeer); ball(0.015, red, [0, 0.062, 0.13], toyDeer);
  for (const d of [-1, 1]) { for (const z of [-0.05, 0.05]) cyl(0.011, 0.011, 0.07, tw, [d * 0.025, -0.06, z], toyDeer); const a = cyl(0.006, 0.006, 0.07, cream, [d * 0.028, 0.13, 0.08], toyDeer); a.rotation.z = -d * 0.4; ball(0.007, mat('#2a1a10', 0.2), [d * 0.022, 0.085, 0.122], toyDeer); }
  torus(0.036, 0.01, mat('#7fd9bd', 0.4), [0, 0.035, 0.075], toyDeer, 1.1);
  // harness lines from the sleigh to the big reindeer
  const lines = [-1, 1].map(() => cyl(0.012, 0.012, 1, brass, [0, 0, 0]));

  // ---------------------------------------------------------------- snow, puffs and sparkles
  const N = 1100;
  const snow = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.018, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), N);
  snow.frustumCulled = false; group.add(snow);
  const puffs = Array.from({ length: 14 }, () => sprite(0.3, '#e6eeff', [0, -9, 0], group, 0));
  const sparks = Array.from({ length: 24 }, () => sprite(0.14, '#fff6d0', [0, -9, 0], group, 0));

  // ---------------------------------------------------------------- practical lights (small, near white)
  const point = (color, i, dist, p) => { const l = new THREE.PointLight(color, i, dist, 1.6); l.position.set(...p); l.userData.base = i; group.add(l); return l; };
  const lamps = [
    point('#fff8f0', 3.2, 6, [0.8, 2.1, -2.6]), point('#f4f6ff', 1.6, 5, [-0.4, 1.6, -4.2]), point('#fff6ee', 1.2, 4, [2.6, 1.3, -1.7]),
    point('#fff8ee', 1.5, 3.6, [-1.6, 1.4, -0.1]), point('#ffe6b8', 0.7, 2.2, [1.3, 0.9, 1.4]),
  ];
  const fill = new THREE.DirectionalLight('#dfe7ff', 0.45); fill.position.set(2, 3, 8); group.add(fill);

  const P = V(); const m4 = new THREE.Matrix4(); const q0 = new THREE.Quaternion(); const s1 = V(1, 1, 1);
  const inHouse = (x, y, z) => x > -3.75 && x < 3.5 && z > -5.5 && z < -0.55 && y < DECK;

  /** state: { snowClock, light (0.5..1.2), keyAngle, keyGlow, keySpark, door, plateY, tiles:{id:[a,b,c]}, bye, puffs:[{p,k}], sparks:[{p,k}], barrel } */
  function update(t, S) {
    for (let i = 0; i < N; i++) {
      const x = -9 + rnd(i, 1) * 18 + 0.18 * sin(S.snowClock * 0.7 + i);
      const z = -8.5 + rnd(i, 2) * 17 + 0.12 * cos(S.snowClock * 0.5 + i * 2);
      const y = (((rnd(i, 3) * 8 - S.snowClock * (0.28 + rnd(i, 4) * 0.2)) % 8) + 8) % 8;
      const r = 0.6 + rnd(i, 5) * 0.9;
      m4.compose(V(x, y, z), q0, inHouse(x, y, z) || x * x + z * z > 100 || (S.eye && S.eye.distanceToSquared(P.set(x, y, z)) < 7) ? s1.set(0, 0, 0) : s1.set(r, r, r));
      snow.setMatrixAt(i, m4);
    }
    snow.instanceMatrix.needsUpdate = true;
    stars.forEach((s, i) => { s.material.opacity = (0.55 + 0.45 * sin(t * (0.7 + rnd(i, 7)) + i)) * min(1.2, S.light); });
    const bye = S.bye; byeStar.visible = bye > 0.001; byeShape.scale.setScalar(max(0.001, bye) * (1 + 0.08 * sin(t * 5))); byeShape.rotation.z = 0.15 * sin(t * 1.3); byeGlow.scale.setScalar(6 * bye * (1 + 0.12 * sin(t * 4)));
    barrel.rotation.x = S.keyAngle * 0.4;
    keyG.rotation.x = S.keyAngle; keyMat.emissiveIntensity = 0.1 + 0.5 * S.keyGlow;
    keySpark.material.opacity = S.keySpark; keySpark.scale.setScalar(0.35 + 0.4 * S.keySpark);
    door.rotation.y = -S.door * PI * 0.56;
    plate.position.y = S.plateY;
    plate.visible = S.plateY > 0.05;
    for (const [id, T] of Object.entries(tilesById)) T.dots.forEach((d, i) => { const k = S.tiles?.[id]?.[i] || 0; d.m.emissiveIntensity = 0.05 + 1.1 * k; d.s.material.opacity = 0.9 * k; });
    for (const m of glowMats) m.emissiveIntensity = m.userData.base * (0.25 + 0.75 * S.light);
    bulbs.forEach((m, i) => { m.emissiveIntensity *= 0.8 + 0.25 * sin(t * 2.0 + i * 1.7); });
    for (const l of lamps) l.intensity = l.userData.base * S.light;
    fill.intensity = 0.45 * (0.4 + 0.6 * S.light);
    puffs.forEach((s, i) => { const P = S.puffs?.[i]; s.material.opacity = P ? P.k : 0; if (P) { s.position.copy(P.p); s.scale.setScalar(P.s || 0.3); } });
    sparks.forEach((s, i) => { const P = S.sparks?.[i]; s.material.opacity = P ? P.k : 0; if (P) { s.position.copy(P.p); s.scale.setScalar(P.s || 0.14); } });
  }

  return { group, update, sleigh, sack, train, teddy, toyDeer, lines, sky };
}
