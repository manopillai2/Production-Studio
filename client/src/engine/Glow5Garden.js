// Version 5 of "Little by Little": the real snowy garden seen through the big window. The sky and the snow darken in
// steps as the room fills with light: DAY 0-33, GOLD 33-64, DUSK 64-78, NIGHT 78 on. Built with the bough-built firs.
// Local origin = the centre of the window; the garden lies behind it (negative z). Pure function of song time.
import * as THREE from 'three';
import { boughFir } from './Bells3Fir.js';

const { sin, min, max } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const ease = (x) => { const c = min(1, max(0, x)); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));

// the four light states of the day (the veil tints everything behind the glass; the sky and snow are set directly)
const STATES = [
  { at: 0, top: '#86B0EE', bot: '#D9E9FB', snow: '#F2F7FF', veil: '#FFFFFF', veilA: 0, sun: 0.5, stars: 0, moon: 0 },
  { at: 33.4, top: '#E7A98E', bot: '#FFD8AA', snow: '#FFE3C6', veil: '#FF9A50', veilA: 0.07, sun: 1, stars: 0, moon: 0 },
  { at: 63.7, top: '#4A60AC', bot: '#B3A8DA', snow: '#B6C3EE', veil: '#26357E', veilA: 0.2, sun: 0.1, stars: 0.25, moon: 0.4 },
  { at: 77.7, top: '#121D4B', bot: '#33488F', snow: '#8197D2', veil: '#0A1440', veilA: 0.3, sun: 0, stars: 1, moon: 1 },
];
const GLIDE = 3.2; // every change takes at least three seconds

function stateAt(t) {
  let i = 0; for (let k = 1; k < STATES.length; k++) if (t >= STATES[k].at) i = k;
  const a = STATES[max(0, i - 1)], b = STATES[i]; return { a, b, w: i === 0 ? 0 : ease((t - b.at) / GLIDE) };
}

export function windowGarden(w, h, { flakes = 55 } = {}) {
  const g = new THREE.Group();
  const bottom = -h / 2; const groundY = bottom - 0.1;
  // sky: a tall gradient far behind
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 40, 1, 8), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false })); sky.position.set(0, 8, -18);
  const skyCol = new Float32Array(sky.geometry.attributes.position.count * 3); sky.geometry.setAttribute('color', new THREE.BufferAttribute(skyCol, 3)); g.add(sky);
  // sun glow low on the left (day and gold), moon and stars (dusk, night)
  const glowT = (c, a) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); const r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, `rgba(${c},${a})`); r.addColorStop(1, `rgba(${c},0)`); x.fillStyle = r; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: glowT('255,214,150', 1), transparent: true, depthWrite: false, toneMapped: false, fog: false })); sun.position.set(-4.5, -0.2, -17); g.add(sun);
  const moon = new THREE.Group(); moon.add(new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.5), new THREE.MeshBasicMaterial({ map: glowT('200,214,255', 0.9), transparent: true, depthWrite: false, toneMapped: false, fog: false })));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40), new THREE.MeshBasicMaterial({ color: '#FFF6D8', transparent: true, toneMapped: false, fog: false })); disc.position.z = 0.01; moon.add(disc); moon.position.set(2.8, 3.4, -17); g.add(moon);
  const starPos = new Float32Array(70 * 3); for (let i = 0; i < 70; i++) starPos.set([(rnd(i, 1) - 0.5) * 24, 0.6 + rnd(i, 2) * 8, -17.5], i * 3);
  const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#FFFFFF', size: 0.16, transparent: true, depthWrite: false, toneMapped: false, fog: false })); g.add(stars);
  // snow ground with gentle waves, drifts, a fence and a lantern post
  const snowM = new THREE.MeshStandardMaterial({ color: '#F2F7FF', roughness: 0.92, emissive: col('#23305e'), emissiveIntensity: 0.25 });
  const gg = new THREE.PlaneGeometry(36, 30, 54, 44); gg.rotateX(-Math.PI / 2); const gp = gg.attributes.position;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i) - 15.1; gp.setXYZ(i, x, 0.1 * sin(x * 0.9) * sin(z * 0.7) + 0.06 * sin(x * 2.1 + z) + max(0, -z - 6) * 0.05, z); } gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, snowM); ground.position.y = groundY; ground.receiveShadow = true; g.add(ground);
  const drift = (x, z, s, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), snowM); m.scale.set(s * 1.6, s * 0.32, s * 0.9); m.position.set(x, groundY + 0.02, z); m.rotation.y = k; g.add(m); };
  [[-1.1, -3.1, 0.55, 0.2], [0.55, -3.4, 0.7, -0.3], [-0.2, -4.6, 0.9, 0.1], [1.8, -5.2, 1.0, 0.5], [-2.4, -5.8, 1.1, -0.2]].forEach(([x, z, s, k]) => drift(x, z, s, k));
  const wood = new THREE.MeshStandardMaterial({ color: '#EADBC2', roughness: 0.7 });
  const fence = new THREE.Group(); for (let i = 0; i < 17; i++) { const x = -1.9 + i * 0.22; const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42 + 0.04 * rnd(i, 3), 0.04), wood); post.position.set(x, groundY + 0.2, -3.7); fence.add(post); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), snowM); cap.scale.set(1, 0.5, 0.8); cap.position.set(x, groundY + 0.43 + 0.04 * rnd(i, 3), -3.7); fence.add(cap); }
  for (const y of [0.14, 0.3]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.04, 0.03), wood); rail.position.set(0, groundY + y, -3.73); fence.add(rail); } g.add(fence);
  // the firs: three shapes (tall, round, young), six trees at different depths
  const shapes = [
    { H: 2.4, R: 0.55, tiers: 16, most: 12, least: 5, seed: 3 },
    { H: 1.7, R: 0.7, tiers: 13, most: 12, least: 5, seed: 8 },
    { H: 1.15, R: 0.34, tiers: 10, most: 9, least: 4, seed: 14 },
  ];
  const place = [[-1.55, -4.4, 0, 1.0], [0.8, -4.9, 1, 1.0], [-0.35, -6.4, 0, 1.45], [2.4, -6.9, 0, 1.3], [-2.8, -7.4, 1, 1.4], [1.0, -3.3, 2, 1.0], [-1.0, -3.5, 2, 0.8]];
  for (const [x, z, k, s] of place) { const sp = shapes[k]; const f = boughFir({ H: sp.H, R: sp.R, y0: sp.H * 0.16, tiers: sp.tiers, most: sp.most, least: sp.least, step: 0.12, leaf: 0.17, seed: sp.seed + Math.round(x * 3), snow: 1 }).group; f.position.set(x, groundY, z); f.scale.setScalar(s); f.rotation.y = rnd(x * 7, 4) * 6; g.add(f); }
  // the veil: tints everything outside (not the sky) toward the time of day
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); veil.position.z = -0.05; veil.renderOrder = 2; g.add(veil);
  // falling snow, a few flakes in front of the trees
  const pos = new Float32Array(flakes * 3); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = glowT('255,255,255', 1); const fl = new THREE.Points(geo, new THREE.PointsMaterial({ map: dot, size: 0.045, transparent: true, depthWrite: false, toneMapped: false })); fl.frustumCulled = false; g.add(fl);
  // a pane of glass with a soft reflection and a snow-covered sill
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#DCEBFF', transparent: true, opacity: 0.05, depthWrite: false, toneMapped: false })); glass.position.z = 0.02; g.add(glass);
  const sill = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, w * 0.92, 6, 12), new THREE.MeshStandardMaterial({ color: '#F4F8FF', roughness: 0.9, emissive: col('#23305e'), emissiveIntensity: 0.2 })); sill.rotation.z = Math.PI / 2; sill.scale.set(1, 1, 1.5); sill.position.set(0, bottom - 0.03, -0.1); g.add(sill);
  const tmp = new THREE.Color(), tmp2 = new THREE.Color();
  g.userData.update = (t) => {
    const { a, b, w: k } = stateAt(t); const mix = (key) => tmp.set(a[key]).lerp(tmp2.set(b[key]), k);
    const top = mix('top').clone(), bot = mix('bot').clone(); const sp = sky.geometry.attributes.position; // plane has 9 rows of 2 vertices
    for (let i = 0; i < sp.count; i++) { const f = (sp.getY(i) + 20) / 40; const c = bot.clone().lerp(top, ease(f)); skyCol.set([c.r, c.g, c.b], i * 3); } sky.geometry.attributes.color.needsUpdate = true;
    snowM.color.copy(mix('snow')); veil.material.color.copy(mix('veil')); veil.material.opacity = a.veilA + (b.veilA - a.veilA) * k;
    const lerp = (key) => a[key] + (b[key] - a[key]) * k; sun.material.opacity = lerp('sun'); moon.children.forEach((m) => { m.material.opacity = lerp('moon'); }); stars.material.opacity = lerp('stars') * (0.75 + 0.25 * sin(t * 1.3)); stars.visible = stars.material.opacity > 0.02; moon.visible = lerp('moon') > 0.02; sun.visible = lerp('sun') > 0.02;
    for (let i = 0; i < flakes; i++) { const y = 1 - ((rnd(i, 3) + t * (0.05 + 0.05 * rnd(i, 2))) % 1); pos[i * 3] = (rnd(i, 4) - 0.5) * (w * 1.1) + 0.05 * sin(t * 0.7 + i); pos[i * 3 + 1] = bottom + 0.05 + y * (h * 0.95); pos[i * 3 + 2] = -0.3 - rnd(i, 5) * 2.5; } geo.attributes.position.needsUpdate = true;
  };
  return g;
}
