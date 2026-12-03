// Version 6 "The Lantern House": the winter garden around the glasshouse: snow, drifts, fence, bough-built firs, the main
// house 14 m south with warm windows, a path with footprints, a keyed sky (blue hour to full night), stars that appear on
// cue, a rising moon, snow that falls outside the glass only, and a warm ring on the snow that swells with the story.
// Pure function of song time.
import * as THREE from 'three';
import { boughFir } from './Glow6Fir.js';

const { sin, cos, min, max, PI } = Math;
const col = (c) => new THREE.Color(c);
const rnd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const ease = (x) => { const c = min(1, max(0, x)); return c * c * (3 - 2 * c); };
const key = (t, keys) => { let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[min(i + 1, keys.length - 1)]; const w = ease((t - a[0]) / max(1e-4, b[0] - a[0])); return { a, b, w }; };
const lerp1 = (t, keys) => { const { a, b, w } = key(t, keys); return a[1] + (b[1] - a[1]) * w; };
// sky colours (top, horizon) and snow colour by time: blue hour, deepening to night
const SKY = [[0, '#1E3A6B', '#6A9CC0', '#CFE0F2'], [22.8, '#1A3363', '#5A8AB4', '#C3D6EE'], [53, '#172B57', '#3F6B94', '#AFC4E4'], [77, '#101F45', '#2C4C78', '#8FA7CF'], [112, '#0C1838', '#223D6C', '#7F98C6']];
export const STAR_TIMES = (() => { const L = [56.06, 56.92, 58.18]; for (let i = 0; i < 9; i++) L.push(64 + i * 1.4); for (let i = 0; i < 48; i++) L.push(108.16 + i * 0.03); return L; })();

export function lanternGarden() {
  const g = new THREE.Group(); const O = new THREE.Vector3(0.4, 0, 0.1);
  const glowT = (c, a) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); const r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, `rgba(${c},${a})`); r.addColorStop(1, `rgba(${c},0)`); x.fillStyle = r; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  // sky dome with a vertical gradient
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, toneMapped: false, fog: false })); dome.position.copy(O); const dc = new Float32Array(dome.geometry.attributes.position.count * 3); dome.geometry.setAttribute('color', new THREE.BufferAttribute(dc, 3)); g.add(dome);
  // faint peach band low in the south-west at the start
  const peach = new THREE.Mesh(new THREE.PlaneGeometry(40, 9), new THREE.MeshBasicMaterial({ map: glowT('255,190,150', 0.55), transparent: true, depthWrite: false, toneMapped: false, fog: false })); peach.position.set(-30, 4, 26); peach.lookAt(0, 4, 0); g.add(peach);
  // stars: each has its own time
  const stars = STAR_TIMES.map((t0, i) => { const first = i < 3; const az = first ? 1.2 + 0.35 * i : rnd(i, 3) * PI * 2; const el = first ? 0.62 + 0.14 * (i % 2) : 0.22 + rnd(i, 4) * 1.2; const r = 46; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT('255,250,225', 1), transparent: true, depthWrite: false, toneMapped: false, fog: false, opacity: 0 })); s.position.set(O.x + r * cos(el) * sin(az), r * sin(el), O.z + r * cos(el) * cos(az)); s.scale.setScalar(first ? 2.6 : 1.5 + rnd(i, 5)); g.add(s); return { s, t0 }; });
  // moon: rises behind the east firs from 90 s
  const moon = new THREE.Group(); moon.add(new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: glowT('200,214,255', 0.8), transparent: true, depthWrite: false, toneMapped: false, fog: false }))); const disc = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ color: '#FFF6D8', toneMapped: false, fog: false })); disc.position.z = 0.01; moon.add(disc); g.add(moon);
  // snow ground with gentle waves, drifts, a fence
  const snowM = new THREE.MeshStandardMaterial({ color: '#CFE0F2', roughness: 0.92, emissive: col('#23305e'), emissiveIntensity: 0.22 });
  const gg = new THREE.PlaneGeometry(120, 120, 80, 80); gg.rotateX(-PI / 2); const gp = gg.attributes.position; for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i); const away = max(0, Math.hypot(x - O.x, z - O.z) - 6); gp.setY(i, (0.12 * sin(x * 0.7) * sin(z * 0.6) + 0.07 * sin(x * 1.9 + z)) * min(1, away / 3)); } gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, snowM); ground.position.y = -0.03; ground.receiveShadow = true; g.add(ground);
  const drift = (x, z, sx, sy, sz, k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), snowM); m.scale.set(sx, sy, sz); m.position.set(x, -0.03, z); m.rotation.y = k; g.add(m); };
  for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; const rx = 4.9 + (i % 3) * 0.1, rz = 3.4; drift(0.4 + cos(a) * (HOUSE_RX() + 0.2), 0.1 + sin(a) * (HOUSE_RZ() + 0.25), 0.9 + 0.5 * rnd(i, 1), 0.28 + 0.12 * rnd(i, 2), 0.5 + 0.3 * rnd(i, 3), a); }
  drift(6.5, 2, 2.2, 0.7, 1.2, 0.3); drift(-6, 1, 2.4, 0.8, 1.4, -0.4); drift(2, -6.5, 3, 0.8, 1.3, 0.1);
  const wood = new THREE.MeshStandardMaterial({ color: '#EADBC2', roughness: 0.7 });
  const fence = new THREE.Group(); for (let i = 0; i < 40; i++) { const x = -9 + i * 0.5; const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.62 + 0.04 * rnd(i, 3), 0.05), wood); post.position.set(x, 0.28, 7.5); fence.add(post); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), snowM); cap.scale.set(1, 0.5, 0.8); cap.position.set(x, 0.62 + 0.04 * rnd(i, 3), 7.5); fence.add(cap); }
  for (const y of [0.22, 0.46]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(20, 0.04, 0.035), wood); rail.position.set(0.5, y, 7.52); fence.add(rail); } g.add(fence);
  // firs: three shapes, ten trees
  const shapes = [{ H: 3.4, R: 0.85, tiers: 13, most: 10, least: 5, seed: 3 }, { H: 2.5, R: 1.0, tiers: 11, most: 10, least: 5, seed: 8 }, { H: 1.8, R: 0.55, tiers: 9, most: 8, least: 4, seed: 14 }];
  for (const [x, z, k, s] of [[7.2, -3.5, 0, 1.2], [8.4, 3.2, 1, 1.1], [6.4, -8.5, 0, 1.5], [-7.0, -3, 0, 1.3], [-6.6, 4.2, 1, 1.1], [-8.8, -8.5, 0, 1.6], [1.5, -9.5, 0, 1.4], [-3.4, -11.5, 1, 1.5], [4.2, -12.5, 0, 1.7], [-5.2, 11.5, 2, 1.6]]) { const sp = shapes[k]; const f = boughFir({ H: sp.H, R: sp.R, y0: sp.H * 0.16, tiers: sp.tiers, most: sp.most, least: sp.least, step: 0.2, leaf: 0.22, seed: sp.seed + Math.round(x), snow: 1 }).group; f.position.set(x, -0.03, z); f.scale.setScalar(s); f.rotation.y = rnd(x * 7, 4) * 6; g.add(f); }
  // the main house, 14 m south, with warm windows; a path with footprints from the glasshouse door
  const mh = new THREE.Group(); const walls = new THREE.MeshStandardMaterial({ color: '#D9B48C', roughness: 0.9 }); mh.add(new THREE.Mesh(new THREE.BoxGeometry(7, 3.2, 4.4), walls));
  const rf = new THREE.Shape(); rf.moveTo(-3.8, 0); rf.lineTo(0, 1.9); rf.lineTo(3.8, 0); rf.closePath(); const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(rf, { depth: 4.8, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#6A4A3A', roughness: 0.8 })); roof.position.set(0, 1.6, -2.4); mh.add(roof);
  const snowCap = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.2, 4.9), snowM); snowCap.position.y = 3.3; snowCap.scale.y = 0.6; mh.add(snowCap);
  const warm = new THREE.MeshBasicMaterial({ color: '#FFC570', toneMapped: false }); for (const x of [-2.2, 0, 2.2]) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 0.06), warm); w.position.set(x, 1.7, -2.23); mh.add(w); const hh = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT('255,190,100', 0.8), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.8 })); hh.position.set(x, 1.7, -2.5); hh.scale.setScalar(3.2); mh.add(hh); }
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.6, 0.7), new THREE.MeshStandardMaterial({ color: '#8A4B3A' })); chim.position.set(2.4, 3.8, 0); mh.add(chim); mh.position.set(1.5, 1.6, 17.5); mh.rotation.y = PI; g.add(mh);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 16), new THREE.MeshStandardMaterial({ color: '#E6EEF8', roughness: 0.95, emissive: col('#2a3a6a'), emissiveIntensity: 0.18 })); path.rotation.x = -PI / 2; path.rotation.z = 0.3; path.position.set(5.3, 0.0, 8.8); g.add(path);
  for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), new THREE.MeshBasicMaterial({ color: '#8EA3C8', transparent: true, opacity: 0.55, depthWrite: false })); f.rotation.x = -PI / 2; f.scale.set(0.7, 1.3, 1); const u = i / 26; f.position.set(4.0 + u * 5.0 * 0.95 + (i % 2 ? 0.16 : -0.16), 0.02, 0.8 + u * 15 + 0.0); g.add(f); }
  // warm ring on the snow round the glasshouse (swells on cue)
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: glowT('255,196,110', 0.8), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); ring.rotation.x = -PI / 2; ring.position.set(O.x, 0.03, O.z); g.add(ring);
  // snow falling outside the glass only
  const N = 120; const pos = new Float32Array(N * 3); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const flakes = new THREE.Points(fg, new THREE.PointsMaterial({ map: glowT('255,255,255', 1), size: 0.07, transparent: true, depthWrite: false, toneMapped: false })); flakes.frustumCulled = false; g.add(flakes);
  const home = []; for (let i = 0; i < N; i++) { let x = O.x + (rnd(i, 4) - 0.5) * 16, z = O.z + (rnd(i, 5) - 0.5) * 14; if (x > -3.2 && x < 4.0 && z > -2.6 && z < 2.8) z = z < 0.1 ? -2.7 - rnd(i, 6) * 3 : 2.9 + rnd(i, 6) * 3; home.push([x, z]); }
  const tmp = new THREE.Color(), tmp2 = new THREE.Color();
  g.userData.update = (t) => {
    const { a, b, w } = key(t, SKY); const top = tmp.set(a[1]).lerp(tmp2.set(b[1]), w).clone(), bot = tmp.set(a[2]).lerp(tmp2.set(b[2]), w).clone(); const sp = dome.geometry.attributes.position;
    for (let i = 0; i < sp.count; i++) { const f = max(0, sp.getY(i) / 50); const c = bot.clone().lerp(top, ease(f * 1.4)); dc.set([c.r, c.g, c.b], i * 3); } dome.geometry.attributes.color.needsUpdate = true;
    snowM.color.set(a[3]).lerp(tmp2.set(b[3]), w); peach.material.opacity = 1 - ease((t - 12) / 14); peach.visible = peach.material.opacity > 0.02;
    for (const { s, t0 } of stars) { const k = ease((t - t0) / 0.6); s.material.opacity = k * (0.8 + 0.2 * sin(t * 1.3 + t0)); s.visible = k > 0.01; }
    const mk = ease((t - 90) / 22); moon.position.set(O.x + 28, 6 + 20 * mk, O.z - 14 - 8 * mk); moon.lookAt(O.x, 5, O.z + 20); moon.visible = t > 89; moon.scale.setScalar(1);
    const swell = ease((t - 126.94) / 1.2) * 0.35 + ease((t - 140.8) / 1.2) * 0.2; ring.material.opacity = (0.1 * ease((t - 63) / 20) + swell) * (0.85 + 0.15 * sin(t * 1.4));
    for (let i = 0; i < N; i++) { const y = 6 - ((rnd(i, 3) + t * (0.06 + 0.05 * rnd(i, 2))) % 1) * 6; pos[i * 3] = home[i][0] + 0.2 * sin(t * 0.7 + i); pos[i * 3 + 1] = y; pos[i * 3 + 2] = home[i][1]; } fg.attributes.position.needsUpdate = true;
  };
  return g;
}
const HOUSE_RX = () => 3.5; const HOUSE_RZ = () => 2.6;
