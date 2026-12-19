// Episode 62 "Old MacDonald Had a Farm" (Gate to Gate): the sky, the sun path and the wind of PLAN-C 2.6. Opt-in (setting.farm62). Copy patterns of Manger61Sky.js (never edited).
// EVERYTHING here is a pure function of song time: sunAt(t), skyAt(t), presetAt(t), windAt(t), cloud drift, birds. Light stays NEAR WHITE (SCENE-02): the dome carries the blue, the sun is white (#FFFDF6),
// hemi.ground is always set (HEMI_GROUND) and shafts, sunbeams and motes use SHAFT_COLOR (the engine defaults are orange).
// Metres, y up, +x east, +z south (main camera side). Compass azimuth is clockwise from north (-z): east (+x) = 90, south (+z) = 180.
import { THREE, TEX, V, col, clamp, smooth, up, rad, rnd, glowSprite } from './Farm62Tex.js';

const { PI, sin, cos, sqrt, min, max, abs } = Math;

export const HEMI_GROUND = '#D8E3CF'; // PLAN-C 2.6: the engine default #88AA77 tints chins green (P7 uses #DCE6D4)
export const SHAFT_COLOR = '#FFFDF6'; // shafts, sunbeams and motes (engine defaults #ffd9a0 / #FFE7B8 are orange)
export const SUN_COLOR = '#FFFDF6';

/** PLAN-C 2.6 light presets P0-P10: sky dome top / horizon, sun key, hemisphere k, rim, grade [exposure, sat, contrast, vignette, bloom, threshold] */
export const PRESETS = [
  { id: 'P0', name: 'Dew', t0: 0, t1: 12.22, top: '#7DB8F2', hor: '#EAF4FF', key: 1.8, hemi: 0.85, rim: 1.0, grade: [1.02, 1.08, 1.03, 0.14, 0.26, 0.86] },
  { id: 'P1', name: 'Fresh morning', t0: 12.22, t1: 37.34, top: '#74B2F0', hor: '#E6F2FF', key: 2.0, hemi: 0.90, rim: 1.0, grade: [1.03, 1.10, 1.04, 0.12, 0.24, 0.88] },
  { id: 'P2', name: 'Sparkle', t0: 37.96, t1: 62.96, top: '#66AAF0', hor: '#E8F3FF', key: 2.1, hemi: 0.90, rim: 1.1, grade: [1.03, 1.12, 1.04, 0.12, 0.28, 0.84] },
  { id: 'P3', name: 'Bold play', t0: 63.54, t1: 88.58, top: '#5FA6EE', hor: '#E8F3FF', key: 2.3, hemi: 0.82, rim: 1.1, grade: [1.03, 1.14, 1.07, 0.12, 0.22, 0.88] },
  { id: 'P4', name: 'Breath', t0: 88.58, t1: 95.78, top: '#66AAEE', hor: '#E8F3FF', key: 2.3, hemi: 0.90, rim: 1.0, grade: [1.02, 1.08, 1.03, 0.14, 0.24, 0.88] },
  { id: 'P5', name: 'Soft wool', t0: 95.78, t1: 120.62, top: '#6CB0F2', hor: '#EAF4FF', key: 1.9, hemi: 1.0, rim: 1.3, grade: [1.03, 1.08, 1.02, 0.12, 0.30, 0.84] },
  { id: 'P6', name: 'Breeze', t0: 121.12, t1: 146.18, top: '#5AA2EE', hor: '#E2F0FF', key: 2.2, hemi: 0.90, rim: 1.1, grade: [1.03, 1.12, 1.05, 0.10, 0.24, 0.88] },
  { id: 'P7', name: 'Embrace', t0: 146.56, t1: 171.96, top: '#6AAEF0', hor: '#E8F3FF', key: 1.9, hemi: 1.05, rim: 1.0, grade: [1.04, 1.10, 1.02, 0.16, 0.30, 0.84] },
  { id: 'P8', name: 'Celebrate', t0: 172.56, t1: 184.88, top: '#62A8F0', hor: '#E8F3FF', key: 2.1, hemi: 0.95, rim: 1.1, grade: [1.06, 1.14, 1.05, 0.10, 0.26, 0.86] },
  { id: 'P9', name: 'Farewell', t0: 184.96, t1: 198.88, top: '#68AAEE', hor: '#E8F2FF', key: 2.0, hemi: 0.95, rim: 1.0, grade: [1.04, 1.10, 1.02, 0.14, 0.28, 0.86] },
  { id: 'P10', name: 'Rest', t0: 198.88, t1: 208.32, top: '#7AB0E8', hor: '#EEF3FA', key: 1.5, hemi: 1.0, rim: 0.9, grade: [1.03, 1.06, 1.01, 0.18, 0.28, 0.86] },
];
const PC = PRESETS.map((p) => ({ ...p, topC: col(p.top), horC: col(p.hor) }));

/** index of the preset in force at t (gaps between sections belong to the preset that follows: the verse starts are the cuts) */
function presetIndex(t) { let i = 0; for (let k = 0; k < PC.length; k++) if (t >= PC[k].t0 - 0.6) i = k; return i; }
/** preset values at t, blended over 0.8 s into each new section (never jumps at a cut, PLAN-C 2.6) */
export function presetAt(t) {
  const i = presetIndex(t); const p = PC[i], q = PC[max(0, i - 1)]; const k = i === 0 ? 1 : smooth((t - (p.t0 - 0.4)) / 0.8); const L = (a, b) => b + (a - b) * k;
  let key = L(p.key, q.key);
  if (p.id === 'P4') { const dip = up(t, 88.9, 1.7) * (1 - up(t, 92.8, 1.7)); key = 2.3 - 0.8 * dip; } // a cloud crosses the sun 88.9-90.6, back by 94.5
  if (p.id === 'P9') key = L(2.0 - 0.3 * up(t, 184.96, 3.0), q.key); // veil cloud over the sun 184.96-188
  return { id: p.id, name: p.name, top: p.topC.clone().lerp(q.topC, 1 - k), horizon: p.horC.clone().lerp(q.horC, 1 - k), key, hemi: L(p.hemi, q.hemi), rim: L(p.rim, q.rim), grade: p.grade.map((v, j) => L(v, q.grade[j])), hemiGround: HEMI_GROUND };
}

// ------------------------------------------------------------------ the sun
const ELEV = [[0, 18], [12.22, 20], [37.34, 26], [37.96, 27], [62.96, 32], [63.54, 33], [88.58, 38], [95.78, 40], [120.62, 43], [121.12, 44], [146.18, 48], [146.56, 48], [171.96, 51], [172.56, 52]];
function elevAt(t) { if (t <= 0) return ELEV[0][1]; for (let i = 1; i < ELEV.length; i++) if (t <= ELEV[i][0]) { const [a, ea] = ELEV[i - 1], [b, eb] = ELEV[i]; return ea + (eb - ea) * (t - a) / (b - a); } return 52; }
/** the sun at song time t: elevation 18 deg at 0 s to 52 at 172 s (then holds), azimuth 112 -> 157 (ESE to SSE, 0.26 deg/s), white. dir = unit vector from the scene TOWARD the sun (world). */
export function sunAt(t) {
  const el = elevAt(t), az = 112 + 0.26 * min(max(t, 0), 172); const e = rad(el), a = rad(az);
  return { elevation: el, azimuth: az, dir: V(sin(a) * cos(e), sin(e), -cos(a) * cos(e)), color: SUN_COLOR, key: presetAt(t).key };
}

// ------------------------------------------------------------------ wind (0 calm .. 1 gust): grass, leaves, manes, hair and the windpump follow it
const GUST = [136.86, 139.5]; // the windpump spins 1.2 rev/s inside 136.9-139.5
/** wind strength at song time t (pure): .3 intro and V1-V3, rising 115-127 (the breeze), .6 in V5, the gust 136.86-139.5 = 1, then .5 */
export function windAt(t) {
  const base = 0.3 + 0.3 * up(t, 113, 12) - 0.1 * up(t, 146, 2) - 0.15 * up(t, 196, 6);
  const gust = up(t, GUST[0] - 0.2, 0.7) * (1 - up(t, GUST[1], 1.4));
  return clamp(base * (1 - gust) + gust, 0, 1);
}
export const GUST_WINDOW = GUST;
/** integral of a rate function over song time, tabulated at 0.05 s (pure: cumulative revolutions / metres) */
export function cumulative(rate, tMax = 215, dt = 0.05) { const n = Math.ceil(tMax / dt); const T = new Float64Array(n + 1); for (let i = 1; i <= n; i++) T[i] = T[i - 1] + 0.5 * (rate((i - 1) * dt) + rate(i * dt)) * dt; return (t) => { const x = clamp(t / dt, 0, n - 1e-9); const i = Math.floor(x); return T[i] + (T[i + 1] - T[i]) * (x - i) + (t > tMax ? (t - tMax) * rate(tMax) : 0); }; }
/** windpump revolutions per second: 0.4, 1.2 during the gust 136.9-139.5 */
export const pumpRate = (t) => 0.4 + 0.8 * up(t, 136.9, 0.4) * (1 - up(t, 139.5, 0.4));
export const pumpRevs = cumulative(pumpRate);
/** cloud speed (m/s along the dome): 0.55, three times faster across the V5 breeze (PLAN-C P6) */
export const cloudRate = (t) => 0.55 * (1 + 2 * up(t, 121.12, 2) * (1 - up(t, 146.18, 2)));
export const cloudDrift = cumulative(cloudRate);

/** sky state at t for the dome and the hills: top, mid, horizon colours, sun strength, halo (.8 -> 1.0 on "sun" 28.46) */
export function skyAt(t) {
  const p = presetAt(t); const mid = p.top.clone().lerp(p.horizon, 0.5);
  return { top: p.top, mid, horizon: p.horizon, sun: 1, halo: 0.8 + 0.2 * up(t, 28.2, 0.5) * (1 - up(t, 30.4, 1.0)), key: p.key, preset: p.id };
}

// ------------------------------------------------------------------ the sky objects
export function buildSky(G, R = rnd(62)) {
  const GLOW = TEX.glowTex();
  const U = { top: { value: col('#74B2F0') }, mid: { value: col('#B2D4F6') }, hor: { value: col('#E6F2FF') }, sunDir: { value: V(0.4, 0.5, 0.8).normalize() }, sunK: { value: 1 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sunDir; uniform float sunK; varying vec3 vP;'
      + ' void main(){ vec3 n = normalize(vP); float h = max(n.y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.25, h)); c = mix(c, top, smoothstep(0.22, 0.75, h));'
      + ' c += vec3(1.0, 0.99, 0.96) * (pow(max(dot(n, sunDir), 0.0), 60.0) * 0.30 + pow(max(dot(n, sunDir), 0.0), 8.0) * 0.06) * sunK; gl_FragColor = vec4(c, 1.0); }' }));
  dome.renderOrder = -10; dome.frustumCulled = false; dome.name = 'farm62_sky'; G.add(dome);
  // white sun disc and halo on the dome (the halo swells .8 -> 1.0 on "sun" 28.46)
  const sunG = new THREE.Group(); G.add(sunG);
  const sunDisc = glowSprite(sunG, 0, 0, 0, 26, SUN_COLOR, 0.95, GLOW), sunHalo = glowSprite(sunG, 0, 0, 0, 110, SUN_COLOR, 0.4, GLOW); sunG.name = 'farm62_sun';
  // cloud layers: fluffy cumulus (the "sheep clouds") and thin wisps, drifting round the dome on song time
  const cumM = new THREE.SpriteMaterial({ map: TEX.cumulusTex(), transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.95, color: '#FFFFFF' });
  const wispM = new THREE.SpriteMaterial({ map: TEX.puffTex(), transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.5, color: '#F4F8FF' });
  const layers = []; const mk = (mat, n, el0, el1, rr, szA, szB, flat, seed) => { const Rr = rnd(seed); const g = new THREE.Group(); g.name = 'farm62_clouds'; G.add(g);
    for (let i = 0; i < n; i++) { const s = new THREE.Sprite(mat); const a = Rr() * PI * 2, el = el0 + (el1 - el0) * Rr(), sz = szA + (szB - szA) * Rr(); const rad2 = rr + Rr() * 20; s.position.set(cos(a) * rad2 * cos(el), sin(el) * rad2, sin(a) * rad2 * cos(el)); s.scale.set(sz, sz * flat, 1); g.add(s); }
    layers.push({ g, rr }); };
  mk(cumM, 18, 0.12, 0.5, 300, 50, 95, 0.5, 6201); mk(wispM, 14, 0.2, 0.62, 330, 60, 120, 0.3, 6202);
  // a few birds: one InstancedMesh, wing beat by scale.y, wide circles over the farm (pure function of song time)
  const NB = 7; const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.0, -0.9, 0.12, 0.35, -0.9, 0.12, -0.15, 0, 0, 0.0, 0.9, 0.12, -0.15, 0.9, 0.12, 0.35], 3)); bg.computeVertexNormals();
  const birds = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ color: '#4A5568', side: THREE.DoubleSide, fog: false }), NB); birds.frustumCulled = false; birds.name = 'farm62_birds'; G.add(birds);
  const bd = Array.from({ length: NB }, (_, i) => ({ cx: -8 + R() * 22, cz: -12 + R() * 18, r: 14 + R() * 20, h: 22 + R() * 18, w: (0.12 + R() * 0.08) * (i % 2 ? 1 : -1), ph: R() * 6.28, fl: 5 + R() * 2.5 }));
  const q = new THREE.Object3D(); const state = { sky: null };
  function update(t) {
    const sk = skyAt(t); state.sky = sk; U.top.value.copy(sk.top); U.mid.value.copy(sk.mid); U.hor.value.copy(sk.horizon);
    const s = sunAt(t); U.sunDir.value.copy(s.dir); sunG.position.copy(s.dir).multiplyScalar(300); sunG.lookAt(0, 0, 0); sunDisc.material.opacity = 0.95; sunHalo.material.opacity = 0.4 * sk.halo;
    const d = cloudDrift(t); layers.forEach((l, i) => { l.g.rotation.y = -d / l.rr * (i ? 0.7 : 1); });
    const gk = 0.5 + 0.5 * windAt(t);
    for (let i = 0; i < NB; i++) { const b = bd[i]; const a = b.ph + b.w * t; q.position.set(b.cx + cos(a) * b.r, b.h + 1.2 * sin(t * 0.7 + b.ph), b.cz + sin(a) * b.r); q.rotation.set(0, -a + (b.w > 0 ? 0 : PI), 0); q.scale.set(1, 0.35 + 0.65 * abs(sin(t * b.fl * gk + b.ph)), 1); q.updateMatrix(); birds.setMatrixAt(i, q.matrix); }
    birds.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { dome, sun: sunG, clouds: layers.map((l) => l.g), birds, skyAt, sunAt, presetAt, windAt, update, uniforms: U, get state() { return state.sky; } };
}
