// "Ring Your Little Bells" (BM-H02): a studio-built outdoor Christmas market at child height. Ground, bell stall,
// Christmas tree with soft gold stars, quiet background stalls, houses and sky, and the three tuned handbells.
// Nothing here needs a download; everything is built once and holds still (kids-first: nothing moves behind the action).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, min, max } = Math;
const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const col = (c) => new THREE.Color(c);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (repeat) t.repeat.set(...repeat); return t;
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
const mesh = (g, m, cast = true) => { const o = new THREE.Mesh(g, typeof m === 'string' ? std(m) : m); o.castShadow = cast; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, m, r = 0.025) => mesh(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const cyl = (a, b, h, m, s = 28) => mesh(new THREE.CylinderGeometry(a, b, h, s), m);
const sphere = (r, m, s = 24) => mesh(new THREE.SphereGeometry(r, s, s * 0.7 | 0), m);

const woodTex = (base, dark) => canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) { c.strokeStyle = `rgba(${dark},${0.05 + 0.12 * rnd(i, 1)})`; c.lineWidth = 1 + 4 * rnd(i, 2); const y = rnd(i, 3) * h; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 64) c.lineTo(x, y + sin(x * 0.012 + i) * 5); c.stroke(); }
});
const wood = (base = '#C98545', dark = '90,45,15', o = {}) => std('#ffffff', { map: woodTex(base, dark), roughness: 0.6, ...o });

let glowT;
const glowTex = () => (glowT ||= canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
export function halo(color, size, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  s.scale.setScalar(size); return s;
}
export function blob(w, d, o = 0.35) {
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: glowTex(), color: '#3a1f14', transparent: true, opacity: o, depthWrite: false }));
  q.rotation.x = -PI / 2; q.renderOrder = 1; return q;
}

function starShape(r) {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + (i * PI) / 5; const k = i % 2 ? r * 0.48 : r; s[i ? 'lineTo' : 'moveTo'](cos(a) * k, sin(a) * k); }
  const g = new THREE.ExtrudeGeometry(s, { depth: r * 0.25, bevelEnabled: true, bevelSize: r * 0.12, bevelThickness: r * 0.12, bevelSegments: 3 }); g.translate(0, 0, -r * 0.12); return g;
}

// ---------- the three tuned handbells ----------
export const BELLS = { high: { colour: '#E23B4E', h: 0.088, r: 0.047 }, mid: { colour: '#12A89D', h: 0.1, r: 0.056 }, low: { colour: '#6B4FC9', h: 0.114, r: 0.066 } };
/** Origin = the middle of the grip. The handle runs along +y through the fist; the bell hangs below it. */
export function handbell(kind) {
  const B = BELLS[kind]; const g = new THREE.Group(); const swing = new THREE.Group(); g.add(swing);
  const gold = new THREE.MeshPhysicalMaterial({ color: '#FFC52E', metalness: 0.92, roughness: 0.24, clearcoat: 0.6, envMapIntensity: 1.35, side: THREE.DoubleSide, emissive: '#5a3a00', emissiveIntensity: 0.25 });
  const paint = std(B.colour, { roughness: 0.35 });
  swing.add(at(cyl(0.0115, 0.0125, 0.088, wood('#D99A55')), 0, 0, 0));
  swing.add(at(sphere(0.0175, paint), 0, 0.054, 0));
  swing.add(at(cyl(0.018, 0.018, 0.012, paint), 0, -0.044, 0));
  const h = B.h, r = B.r; const prof = [[0.001, 0], [r * 0.36, -h * 0.02], [r * 0.52, -h * 0.12], [r * 0.6, -h * 0.34], [r * 0.64, -h * 0.58], [r * 0.76, -h * 0.76], [r * 0.95, -h * 0.9], [r * 1.07, -h * 0.97], [r * 1.0, -h], [r * 0.9, -h * 0.97]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = mesh(new THREE.LatheGeometry(prof, 48), gold); body.position.y = -0.05; swing.add(body);
  const band = mesh(new THREE.TorusGeometry(r * 0.655, 0.0048, 10, 48), paint); band.rotation.x = PI / 2; band.position.y = -0.05 - h * 0.5; swing.add(band);
  const clapper = new THREE.Group(); clapper.position.y = -0.05 - h * 0.2; clapper.add(at(cyl(0.0028, 0.0028, h * 0.78, gold, 8), 0, -h * 0.39, 0)); clapper.add(at(sphere(r * 0.2, gold, 16), 0, -h * 0.84, 0)); swing.add(clapper);
  g.userData = { swing, clapper, mouth: -0.05 - h, kind };
  return g;
}

// ---------- the market ----------
function stall({ awningA, awningB, w = 1.5, counter = 0.56, goods = null, quiet = false }) {
  const g = new THREE.Group(); const W = wood(); const dark = wood('#A9662F');
  const body = quiet ? std(awningA === '#2BB3A6' ? '#BFE3DC' : '#EBD9C6') : W; g.add(at(box(w, counter - 0.06, 0.5, body, 0.04), 0, (counter - 0.06) / 2, 0));
  for (let i = 1; i < 6; i++) g.add(at(box(0.012, counter - 0.14, 0.012, dark, 0.004), -w / 2 + (i * w) / 6, (counter - 0.06) / 2, 0.255));
  g.add(at(box(w + 0.12, 0.06, 0.62, dark), 0, counter - 0.03, 0));
  for (const x of [-w / 2 - 0.02, w / 2 + 0.02]) for (const z of [-0.24, 0.24]) g.add(at(cyl(0.028, 0.032, 1.5, dark), x, 0.75, z));
  const n = 9; const sw = (w + 0.28) / n;
  for (let i = 0; i < n; i++) { const m = std(i % 2 ? awningB : awningA, { roughness: 0.9 });
    const roof = box(sw + 0.002, 0.035, 0.82, m, 0.012); roof.position.set(-(w + 0.28) / 2 + sw * (i + 0.5), 1.56, 0.06); roof.rotation.x = 0.26; g.add(roof);
    const lip = mesh(new THREE.CircleGeometry(sw / 2, 20, PI, PI), std(i % 2 ? awningB : awningA, { side: THREE.DoubleSide })); lip.position.set(roof.position.x, 1.455, 0.47); g.add(lip); }
  g.add(at(box(w + 0.1, 0.95, 0.04, quiet ? std('#E4D6E8') : wood('#E0A765')), 0, 1.03, -0.27));
  if (goods) goods(g, counter);
  return g;
}
function bellStall() {
  return stall({ awningA: '#12A89D', awningB: '#FFF1D6', goods: (g, y) => {
    // a little gold-bell rail at the back and the three colour stands the friends' bells came from
    const rail = cyl(0.012, 0.012, 1.25, wood('#8A4F22'), 12); rail.rotation.z = PI / 2; g.add(at(rail, 0, 1.28, -0.2));
    for (let i = 0; i < 5; i++) { const b = handbell(['high', 'mid', 'low', 'mid', 'high'][i]); b.position.set(-0.5 + i * 0.25, 1.17, -0.2); b.scale.setScalar(0.95); g.add(b); }
    ['high', 'mid', 'low'].forEach((k, i) => { const x = -0.42 + i * 0.42; g.add(at(cyl(0.1, 0.11, 0.035, std(BELLS[k].colour, { roughness: 0.5 })), x, y + 0.018, 0.06)); });
    for (const x of [-0.66, 0.66]) { g.add(at(box(0.15, 0.15, 0.15, std('#E23B4E')), x, y + 0.075, -0.05)); g.add(at(box(0.158, 0.03, 0.158, std('#FFC53D')), x, y + 0.075, -0.05)); }
    const sign = mesh(new THREE.PlaneGeometry(0.6, 0.2), new THREE.MeshStandardMaterial({ transparent: true, map: canvasTex(600, 200, (c) => { c.fillStyle = '#FFF4DC'; c.beginPath(); c.roundRect(6, 6, 588, 188, 60); c.fill(); c.lineWidth = 12; c.strokeStyle = '#12A89D'; c.stroke();
      c.fillStyle = '#FFC53D'; c.strokeStyle = '#8A5A00'; c.lineWidth = 6; for (const x of [150, 300, 450]) { c.beginPath(); c.moveTo(x - 46, 142); c.quadraticCurveTo(x - 30, 130, x - 28, 90); c.quadraticCurveTo(x - 24, 48, x, 46); c.quadraticCurveTo(x + 24, 48, x + 28, 90); c.quadraticCurveTo(x + 30, 130, x + 46, 142); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(x, 156, 11, 0, 7); c.fill(); c.stroke(); } }) }), false);
    g.add(at(sign, 0, 1.76, 0.42));
  } });
}

function tree() {
  const g = new THREE.Group(); const stars = [];
  g.add(at(cyl(0.11, 0.14, 0.28, wood('#8A5228')), 0, 0.14, 0));
  g.add(at(cyl(0.3, 0.24, 0.22, std('#E23B4E', { roughness: 0.5 })), 0, 0.11, 0));
  g.add(at(cyl(0.32, 0.32, 0.05, std('#FFC53D', { roughness: 0.4, metalness: 0.5 })), 0, 0.22, 0));
  // soft scalloped tiers
  const tiers = [[0.72, 0.62, 0.55], [0.6, 0.58, 0.92], [0.47, 0.52, 1.27], [0.34, 0.46, 1.6], [0.21, 0.4, 1.9]];
  tiers.forEach(([r, h, y], i) => {
    const geo = new THREE.ConeGeometry(r, h, 64, 10, false); const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), py = p.getY(k), z = p.getZ(k); const a = Math.atan2(z, x); const low = max(0, 0.5 - py / h); const f = 1 + 0.07 * sin(a * 13 + i) * low; p.setXYZ(k, x * f, py - 0.05 * low * max(0, sin(a * 13 + i)), z * f); }
    geo.computeVertexNormals(); g.add(at(mesh(geo, std(i % 2 ? '#1F9A63' : '#188552', { roughness: 0.95 })), 0, y, 0));
  });
  const rAt = (y) => { let best = 0; for (const [r, h, c] of tiers) { const k = (c + h / 2 - y) / h; if (k >= 0 && k <= 1) best = max(best, r * k); } return best; };
  const goldM = new THREE.MeshStandardMaterial({ color: '#FFD45A', emissive: '#FFB21F', emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.2 });
  [[0.15, 0.55], [-0.55, 0.72], [0.62, 0.95], [-0.12, 1.08], [-0.75, 1.3], [0.4, 1.38], [0.05, 1.72], [-0.45, 1.66]].forEach(([a, y]) => {
    const r = rAt(y) + 0.045; const s = mesh(starShape(0.075), goldM.clone(), false); s.position.set(sin(a) * r, y, cos(a) * r); s.rotation.y = a; g.add(s);
    const h = halo('#FFD27A', 0.3, 0.34); h.position.set(sin(a) * (r + 0.03), y, cos(a) * (r + 0.03)); g.add(h); stars.push({ s, h });
  });
  const top = mesh(starShape(0.16), goldM.clone(), false); top.position.set(0, 2.2, 0.02); g.add(top); const th = halo('#FFD27A', 0.62, 0.45); th.position.set(0, 2.2, 0.08); g.add(th); stars.push({ s: top, h: th });
  const baubles = ['#E23B4E', '#12A89D', '#FFF1D6', '#6B4FC9'];
  for (let i = 0; i < 18; i++) { const y = 0.45 + rnd(i, 1) * 1.45, a = -1.4 + rnd(i, 2) * 2.8; const r = rAt(y) + 0.025; g.add(at(sphere(0.036, std(baubles[i % 4], { roughness: 0.25, metalness: 0.35 }), 16), sin(a) * r, y, cos(a) * r)); }
  g.userData.stars = stars; return g;
}

function house(w, h, wall, roof) {
  const g = new THREE.Group(); g.add(at(box(w, h, 0.5, std(wall), 0.06), 0, h / 2, 0));
  const s = new THREE.Shape(); s.moveTo(-w * 0.6, 0); s.lineTo(0, h * 0.55); s.lineTo(w * 0.6, 0); s.closePath();
  const r = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.56, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), std(roof)); r.position.set(0, h, -0.28); g.add(r);
  const win = new THREE.MeshBasicMaterial({ color: '#FFD98A', toneMapped: false });
  for (const x of [-w * 0.24, w * 0.24]) for (const y of [h * 0.34, h * 0.72]) { g.add(at(mesh(new THREE.PlaneGeometry(w * 0.2, h * 0.2), win, false), x, y, 0.262)); }
  return g;
}

export function market() {
  const group = new THREE.Group();
  // ground: warm rounded paving in big calm shapes
  const paving = canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = '#C9AFA0'; c.fillRect(0, 0, w, h);
    const n = 8, s = w / n; for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) { const l = 58 + rnd(i + 11 * j, 2) * 9; c.fillStyle = `hsl(${18 + rnd(i, j) * 14},30%,${l + 10}%)`; c.beginPath(); c.roundRect(i * s + (j % 2) * s / 2 + 5, j * s + 5, s - 10, s - 10, 34); c.fill(); } }, [9, 9]);
  const floor = mesh(new THREE.PlaneGeometry(24, 24), std('#ffffff', { map: paving, roughness: 0.95 }), false); floor.rotation.x = -PI / 2; group.add(floor);
  const rug = mesh(new THREE.CircleGeometry(1.75, 72), std('#F3D7AE', { roughness: 1 }), false); rug.rotation.x = -PI / 2; rug.position.set(0, 0.003, 0); group.add(rug);
  const ring = mesh(new THREE.RingGeometry(1.6, 1.68, 72), std('#2BB3A6', { roughness: 1 }), false); ring.rotation.x = -PI / 2; ring.position.set(0, 0.005, 0); group.add(ring);
  // sky
  const sky = new THREE.Mesh(new THREE.SphereGeometry(30, 48, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, toneMapped: false, fog: false, map: canvasTex(64, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2F8FCB'); g.addColorStop(0.4, '#6CCBE0'); g.addColorStop(0.485, '#E9F3DA'); g.addColorStop(0.52, '#FFD3A6'); g.addColorStop(1, '#E9B48A'); c.fillStyle = g; c.fillRect(0, 0, w, h); }) })); group.add(sky);
  const stallA = bellStall(); stallA.position.set(-1.72, 0, -1.28); stallA.rotation.y = 0.42; group.add(stallA);
  const xtree = tree(); xtree.position.set(1.78, 0, -1.35); group.add(xtree);
  // the far side of the square: stalls and houses, low contrast, well behind
  for (const [x, z, ry, a, b] of [[-4.3, -3.6, 0.55, '#E86A72', '#FFF1D6'], [0.1, -4.9, 0, '#F2B441', '#FFF1D6'], [4.4, -3.5, -0.55, '#2BB3A6', '#FFF1D6'], [-5.4, -0.6, 1.2, '#8F7BD9', '#FFF1D6'], [5.5, -0.5, -1.2, '#E86A72', '#FFF1D6']]) { const s = stall({ awningA: a, awningB: b, quiet: true, goods: (g, y) => { for (let i = 0; i < 5; i++) g.add(at(box(0.16, 0.12 + 0.08 * rnd(i, 3), 0.16, std(['#F6A5A5', '#9FDCD4', '#FFD98A', '#C4B4EE'][i % 4])), -0.5 + i * 0.25, y + 0.09, 0)); } }); s.position.set(x, 0, z); s.rotation.y = ry; group.add(s); }
  [['#F7C6A3', '#C8566B'], ['#BFE3D8', '#3F8E8A'], ['#F9DE9C', '#B96A3C'], ['#CFC4F0', '#6A58A8'], ['#F5B8B8', '#8E4A63'], ['#C6E6F2', '#4E79A8'], ['#F7D2A8', '#A8563C']].forEach(([w, r], i) => { const x = -9 + i * 3; const hh = house(2.1, 1.5 + 0.5 * rnd(i, 4), w, r); hh.position.set(x, 0, -8.2 - 0.5 * rnd(i, 5) + Math.abs(x) * 0.16); hh.rotation.y = -x * 0.05; group.add(hh); });
  for (const [x, z, s] of [[-3.1, -5.6, 1], [2.7, -5.9, 1.2], [-6.8, -3.2, 1.1], [6.9, -3.4, 0.95]]) { const t = new THREE.Group(); t.add(at(cyl(0.09, 0.11, 0.4, std('#8A5228')), 0, 0.2, 0)); for (let i = 0; i < 3; i++) t.add(at(mesh(new THREE.ConeGeometry(0.6 - i * 0.14, 0.75, 24), std('#4FA987')), 0, 0.7 + i * 0.42, 0)); t.position.set(x, 0, z); t.scale.setScalar(s); group.add(t); }
  // strings of soft lights high above the back of the square (steady)
  const bulbs = []; const wire = [];
  for (const [x0, x1, y, z] of [[-5, -0.1, 2.75, -3.2], [-0.1, 5, 2.75, -3.2], [-4, 4, 3.25, -5.2]]) {
    const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push(V(x0 + (x1 - x0) * k, y - sin(k * PI) * 0.34, z)); }
    wire.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.006, 5, false));
    pts.forEach((p, i) => { if (i % 2) bulbs.push([p, ['#FFE2A0', '#FFE2A0', '#9BF0E4'][(i >> 1) % 3]]); });
  }
  group.add(mesh(mergeGeometries(wire), std('#5C4632'), false));
  bulbs.forEach(([p, c]) => { const b = sphere(0.038, new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), 10); b.castShadow = false; b.position.copy(p).y -= 0.05; group.add(b); const h = halo(c, 0.34, 0.42); h.position.copy(b.position); group.add(h); });
  for (const x of [-5, -0.1, 5]) group.add(at(cyl(0.035, 0.045, 2.8, wood('#9A5F2C')), x, 1.4, -3.22));
  return { group, tree: xtree };
}

/** Warm reflections for the gold bells. */
export function environmentFor(pmrem) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(8, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: canvasTex(64, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#cfeefa'); g.addColorStop(0.45, '#ffe3b8'); g.addColorStop(0.75, '#b9805a'); g.addColorStop(1, '#6b432c'); c.fillStyle = g; c.fillRect(0, 0, 64, 256); }) })));
  for (const [x, y, z, c, w, h, k] of [[-4, 2.4, 3, '#fff6e6', 2.6, 1.8, 2.6], [4.5, 1.6, -1, '#ffc066', 1.4, 1.4, 2], [-2, 2.2, -5, '#8fe0ff', 2, 1.4, 1.3], [1, 5, 1, '#fff0d6', 3, 3, 1.4]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), side: THREE.DoubleSide, toneMapped: false })); q.position.set(x, y, z); q.lookAt(0, 1, 0); s.add(q); }
  return pmrem.fromScene(s, 0.03).texture;
}
