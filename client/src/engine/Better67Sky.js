// Episode 67 "A Little Better Every Day" (fork of Sheep63Sky.js, never edited): the sky, the sun and moon path, the light script and the night sky of PLAN-C 3 (+ SHOTS-INDEX rulings 4 and 5). Opt-in (setting.sheep63).
// Copy patterns of Farm62Sky.js / Manger61Sky.js (never edited). EVERYTHING here is a pure function of song time: skyAt(t), sunAt(t), moonAt(t), presetAt(t), windAt(t), cloud drift, birds, stars,
// hero stars, sparkle bursts, fireflies, the optional shooting star. Light stays NEAR WHITE (SCENE-02): the dome carries the colour, the sun is white, hemi.ground is ALWAYS set (HEMI_GROUND) and shafts / motes use
// SHAFT_COLOR (the engine defaults #ffd9a0 / #FFE7B8 / #886655 are orange or brown). The night sky never goes darker than PLAN-C's floor #34449E. Metres, y up, +x east, +z south (main camera side).
// Compass azimuth is clockwise from north (-z): east (+x) = 90, south (+z) = 180.
import { THREE, TEX, V, col, clamp, smooth, up, rad, rnd, glowSprite } from './Sheep63Tex.js';

const { PI, sin, cos, sqrt, min, max, abs, floor, exp } = Math;

// ------------------------------------------------------------------ light constants (never the engine defaults)
export const HEMI_GROUND = '#DDE4D2'; // day hemisphere ground colour (PLAN-C 3a)
export const HEMI_GROUND_NIGHT = '#CFCCE0'; // night
export const HEMI_SKY = '#EEF3FF';
export const SHAFT_COLOR = '#FFFDF6'; // day shafts, sunbeams and motes
export const SHAFT_COLOR_NIGHT = '#F4F7FF'; // night shafts
export const MOTE_COLOR = SHAFT_COLOR;
export const FILL_COLOR = '#F4F7FF'; // camera-side NON-shadow directional fill (faces on shots that look into the sun); suggested 0.6-0.8
/** night ground tint (multiplies the terrain, grass, flowers and leaves): 0 by day, rising from the dusk ramp (120 s) to a muted deep green-teal by 151 s. kGround / kFlower: 0 = daylight, 1 = fully night. Near-white light is untouched; only SURFACES dim and cool. */
export const groundTintAt = (t) => { const k = 0.9 * up(t, 124.4, 1.4) * (1 - up(t, 134.9, 1.6)); return { k, flower: clamp(k * 1.05, 0, 1) }; };
export const GROUND_NIGHT = '#6C8E9E', FLOWER_NIGHT = '#5C7392', LEAF_NIGHT = '#7898A0';
export const MOON_COLOR = '#F2F5FF';
export const RIM_COLOR = '#EAF0FF'; export const RIM_COLOR_NIGHT = '#E4EAFF';
export const SKY_FLOOR = '#34449E'; // the night dome top is never darker than this

/** the six presets of PLAN-C 3b. top / mid / hor = dome colours; key = sun intensity; hemi / rim = intensities; grade = [exposure, sat, contrast, vignette, bloom, threshold] */
export const PRESETS = [
  { id: 'S1', name: 'Morning', top: '#79B4F0', mid: '#B4D6F6', hor: '#E6F2FF', rose: 0, key: 2.0, hemi: 0.90, rim: 0.9, moon: 0, sunC: '#FFFAF5', hemiSky: HEMI_SKY, hemiGround: HEMI_GROUND, rimC: RIM_COLOR, grade: [1.02, 1.10, 1.04, 0.12, 0.24, 0.88], cloud: 1, cloudC: '#FFFFFF' },
  { id: 'S2', name: 'Noon', top: '#5FA6EE', mid: '#A8CEF4', hor: '#DDEEFF', rose: 0, key: 2.2, hemi: 0.95, rim: 1.0, moon: 0, sunC: '#FFFFFF', hemiSky: HEMI_SKY, hemiGround: HEMI_GROUND, rimC: RIM_COLOR, grade: [1.02, 1.12, 1.04, 0.12, 0.22, 0.88], cloud: 1, cloudC: '#FFFFFF' },
  { id: 'S3', name: 'Afternoon', top: '#6CA2E6', mid: '#B0C8F0', hor: '#E4E6FA', rose: 0, key: 2.0, hemi: 0.90, rim: 1.0, moon: 0, sunC: '#FFFFFF', hemiSky: HEMI_SKY, hemiGround: HEMI_GROUND, rimC: RIM_COLOR, grade: [1.02, 1.12, 1.04, 0.14, 0.24, 0.88], cloud: 1, cloudC: '#FBF8FF' },
  { id: 'S4', name: 'Late afternoon, lilac', top: '#6F86D8', mid: '#A4B8E4', hor: '#CDE7F2', rose: 1, key: 1.4, hemi: 0.88, rim: 1.1, moon: 0, sunC: '#FFFDFA', hemiSky: '#EDF1FF', hemiGround: '#DCE0D8', rimC: RIM_COLOR, grade: [1.03, 1.12, 1.04, 0.14, 0.27, 0.86], cloud: 1, cloudC: '#F6EAF6' },
  { id: 'S5', name: 'Blue hour', top: '#4A5CC0', mid: '#6E78D0', hor: '#8A8CD8', rose: 0, key: 1.4, hemi: 0.80, rim: 1.1, moon: 1.3, sunC: '#FFFDFA', hemiSky: '#EAEEFF', hemiGround: '#98A4C0', rimC: RIM_COLOR_NIGHT, grade: [1.04, 1.14, 1.04, 0.18, 0.30, 0.84], cloud: 0.55, cloudC: '#AEB4E4' },
  { id: 'S6', name: 'Moon night', top: SKY_FLOOR, mid: '#5560B8', hor: '#6A74C8', rose: 0, key: 1.4, hemi: 0.72, rim: 1.2, moon: 1.3, sunC: '#FFFDFA', hemiSky: '#E6EBFF', hemiGround: '#8692B4', rimC: RIM_COLOR_NIGHT, grade: [1.04, 1.14, 1.04, 0.18, 0.30, 0.84], cloud: 0.25, cloudC: '#8A94CC' },
  { id: 'S7', name: 'Sunrise', top: '#7FA6E8', mid: '#F2C8B4', hor: '#FFD8A6', rose: 1, key: 1.5, hemi: 0.86, rim: 1.0, moon: 0, sunC: '#FFFAF0', hemiSky: '#EDF1FF', hemiGround: '#DCE0D8', rimC: RIM_COLOR, grade: [1.03, 1.12, 1.04, 0.14, 0.26, 0.86], cloud: 1, cloudC: '#FBD9CE' },
  { id: 'S8', name: 'Sunset', top: '#6B78CC', mid: '#EAA9A6', hor: '#FFC38E', rose: 1, key: 1.3, hemi: 0.84, rim: 1.05, moon: 0, sunC: '#FFF6EA', hemiSky: '#EDF0FF', hemiGround: '#D6D8D6', rimC: RIM_COLOR, grade: [1.03, 1.12, 1.04, 0.15, 0.27, 0.86], cloud: 1, cloudC: '#F4C4C4' },
];
const PC = Object.fromEntries(PRESETS.map((p) => [p.id, { ...p, topC: col(p.top), midC: col(p.mid), horC: col(p.hor), hemiSkyC: col(p.hemiSky), hemiGroundC: col(p.hemiGround), rimCC: col(p.rimC), sunCC: col(p.sunC), cloudCC: col(p.cloudC) }]));
/** keyframes (PLAN-C 3b ramps; SHOTS-INDEX ruling 5 moves the S1 -> S2 ramp to 30-48 s): a preset is fully in force at each time, blended smoothly between neighbours */
const KEYS = [[0, 'S1'], [30, 'S1'], [33.0, 'S7'], [36.6, 'S1'], [43.6, 'S1'], [45.8, 'S8'], [50.2, 'S8'], [51.2, 'S7'], [54.0, 'S1'], [56.8, 'S1'], [58.2, 'S8'], [63.3, 'S8'], [64.2, 'S7'], [66.8, 'S2'], [69.6, 'S2'], [71.2, 'S8'], [74.0, 'S8'], [75.4, 'S2'], [84.8, 'S2'], [85.8, 'S7'], [88.4, 'S3'], [95.2, 'S3'], [97.0, 'S8'], [99.2, 'S8'], [100.6, 'S3'], [121, 'S3'], [123.9, 'S4'], [125.2, 'S5'], [126.8, 'S6'], [134.2, 'S6'], [136.6, 'S1'], [150, 'S2'], [185.3, 'S2']];
const bell = (t, c, w) => { const u = (t - c) / w; return exp(-u * u); };
const pw = (tab, t) => { if (t <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (t <= tab[i][0]) { const [a, va] = tab[i - 1], [b, vb] = tab[i]; return va + (vb - va) * (t - a) / (b - a); } return tab[tab.length - 1][1]; };

/** sun visibility 1 -> 0 over 136.5-140 (the sun fades, then the moon is the key) */
export const sunVis = (t) => 1 - up(t, 124.0, 1.6) * (1 - up(t, 135.0, 1.6));
/** moon key factor 0 -> 1 over 140-144 */
export const moonVis = (t) => up(t, 124.6, 1.6) * (1 - up(t, 134.4, 1.4));
/** fade to black after the last "Baa" ends (179.16): 1 until 179.2, 0 at 179.6 */
export const fadeAt = (t) => 1;

/** preset values at t: pure, smooth, never a jump at a cut. Returns colours as THREE.Color (fresh clones) and the grade as a plain object. */
export function presetAt(t) {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const [ta, ia] = KEYS[i], [tb, ib] = KEYS[i + 1]; const k = t <= ta ? 0 : t >= tb ? 1 : smooth((t - ta) / (tb - ta)); const A = PC[ia], B = PC[ib]; const L = (a, b) => a + (b - a) * k;
  const g = A.grade.map((v, j) => L(v, B.grade[j]));
  // light steps (PLAN-C 3c): "you" exposure peak at 70.58, "share" peak at 135.1; V4 lines 5-8 vignette and exposure step down (152-170.66); the final fade
  g[0] += 0.04 * bell(t, 147.0, 1.2);
  
  const sv = sunVis(t), mv = moonVis(t);
  const out = {
    id: k < 0.5 ? ia : ib, from: ia, to: ib, k, top: A.topC.clone().lerp(B.topC, k), mid: A.midC.clone().lerp(B.midC, k), horizon: A.horC.clone().lerp(B.horC, k), rose: L(A.rose, B.rose) * (1 - up(t, 124.8, 1.5)),
    key: L(A.key, B.key) * sv, sunColor: A.sunCC.clone().lerp(B.sunCC, k), hemi: L(A.hemi, B.hemi), hemiSky: A.hemiSkyC.clone().lerp(B.hemiSkyC, k), hemiGround: A.hemiGroundC.clone().lerp(B.hemiGroundC, k),
    rim: L(A.rim, B.rim), rimColor: A.rimCC.clone().lerp(B.rimCC, k), moonKey: L(A.moon, B.moon) * mv, moonColor: col(MOON_COLOR), fill: 0.7 + 0.15 * mv, fillColor: col(FILL_COLOR),
    cloud: L(A.cloud, B.cloud), cloudColor: A.cloudCC.clone().lerp(B.cloudCC, k),
    grade: { exposure: g[0], sat: g[1], contrast: g[2], vignette: g[3], bloom: g[4], threshold: g[5], temp: 0 }, fade: fadeAt(t),
    night: smooth((t - 124.4) / 1.8) * (1 - smooth((t - 134.6) / 2.0)), // 0 day .. 1 night (for the stage: shaft colour, hemisphere)
  };
  out.shaftColor = col(SHAFT_COLOR).lerp(col(SHAFT_COLOR_NIGHT), out.night);
  return out;
}

// ------------------------------------------------------------------ the sun and the moon
const ELEV = [[0, 28], [30, 28], [33.6, -6], [33.8, 3], [36.4, 18], [43.5, 26], [46.0, 6], [46.9, -8], [50.4, -8], [50.9, 3], [53.5, 20], [56.5, 34], [58.4, 5], [59.8, -8], [63.6, -8], [63.9, 3], [66.5, 22], [69.0, 40], [71.4, 5], [72.8, -8], [74.4, -8], [75.2, 45], [85.2, -8], [85.6, 3], [88.4, 16], [95.4, 28], [97.2, 6], [98.7, 2], [99.2, -8], [100.4, 40], [121, 38], [124, 12], [135.4, 8], [137.5, 22], [150, 38], [185.3, 45]];
const AZ = [[0, 90], [30, 92], [33.6, 86], [36.4, 92], [43.5, 170], [46.0, 262], [46.9, 270], [50.4, 270], [50.9, 86], [53.5, 95], [56.5, 175], [58.4, 262], [59.8, 270], [63.6, 270], [63.9, 86], [66.5, 96], [69.0, 170], [71.4, 262], [72.8, 270], [74.4, 270], [75.2, 100], [85.2, 100], [85.6, 86], [88.4, 96], [95.4, 165], [97.2, 260], [98.7, 266], [99.2, 270], [100.4, 140], [121, 150], [124, 168], [135.4, 78], [137.5, 86], [150, 100], [185.3, 120]]; // east (90) in the morning, south-south-east (about 143) after the break, south at dusk
const dirOf = (az, el) => { const e = rad(el), a = rad(az); return V(sin(a) * cos(e), sin(e), -cos(a) * cos(e)); };
/** the sun at song time t: elevation 28 (morning) -> 55 (noon, ramp 30-48 s) -> 35 (afternoon) -> 10 (dusk), white. dir = unit vector from the scene TOWARD the sun (world). key = sun intensity (0 after 140 s). */
export function sunAt(t) { const el = pw(ELEV, t), az = pw(AZ, t); return { elevation: el, azimuth: az, dir: dirOf(az, el), color: presetAt(t).sunColor.getStyle(), key: presetAt(t).key }; }
const MOON_EL = [[123.0, 8], [126.0, 14], [134.4, 17]];
/** the moon: a large crescent at azimuth east-south-east (112), rising 136.5-144 to elevation 28, then drifting up to 32. key = moon-light intensity (0 -> 1.3 over 140-144), camera-side blue-white. */
export function moonAt(t) { const el = pw(MOON_EL, t), az = 6; return { elevation: el, azimuth: az, dir: dirOf(az, el), color: MOON_COLOR, key: presetAt(t).moonKey, visible: t >= 123.0 && t <= 135.5 }; }

// ------------------------------------------------------------------ wind (0 calm .. 1 gust): grass, leaves and flowers follow it
/** gentle all film (a toddler film): .3, a small evening breeze from 113, calm for the night */
export function windAt(t) { return clamp(0.3 + 0.1 * up(t, 100, 12) - 0.18 * up(t, 124, 3) + 0.16 * up(t, 138, 4), 0, 1); }
/** integral of a rate over song time, tabulated at 0.05 s (pure) */
export function cumulative(rate, tMax = 215, dt = 0.05) { const n = Math.ceil(tMax / dt); const T = new Float64Array(n + 1); for (let i = 1; i <= n; i++) T[i] = T[i - 1] + 0.5 * (rate((i - 1) * dt) + rate(i * dt)) * dt; return (t) => { const x = clamp(t / dt, 0, n - 1e-9); const i = Math.floor(x); return T[i] + (T[i + 1] - T[i]) * (x - i) + (t > tMax ? (t - tMax) * rate(tMax) : 0); }; }
export const cloudRate = (t) => 0.4 * (1 + 0.6 * up(t, 113, 12));
export const cloudDrift = cumulative(cloudRate);

// ------------------------------------------------------------------ the light script: windows of the named light steps (the direction reads these; all pure data)
/** PLAN-C 3c shafts, each with its window and colour (always given; the default #ffd9a0 is orange). k = shaft strength. The direction chooses which shots carry one (6 shots). */
export const SHAFT_WINDOWS = [
  { id: 'intro', t0: 0, t1: 6, k: 0.15, color: SHAFT_COLOR },
  { id: 'morning', t0: 135.4, t1: 142, k: 0.25, color: SHAFT_COLOR },
  { id: 'garden', t0: 152.9, t1: 185, k: 0.18, color: SHAFT_COLOR },
];
/** the shaft strength at t from the windows above (0 outside); the stage may use it or choose its own per shot */
export function shaftAt(t) { let best = null; for (const w of SHAFT_WINDOWS) if (t >= w.t0 && t <= w.t1) { const k = w.from != null ? w.from + (w.k - w.from) * up(t, w.t0, w.rampIn || 0.6) : w.k; if (!best || k > best.k) best = { id: w.id, k, color: w.color }; } return best || { id: null, k: 0, color: SHAFT_COLOR }; }
/** dapple (tree shadow + sun-through-leaves) factor: ramps in 116.8-119.94 and stays gentle after */
export const dappleAt = (t) => 0.2 * up(t, 100, 3);
/** hero stars: faint 0 -> .3 over 138-141, blaze .3 -> 1 over 0.6 s from 141.46 and stay; a twinkle peak at "skies" 169.3 */
export const heroStarK = (t) => 0;
/** starfield strength 0 -> 1 over 137-144 */
export const starsAt = (t) => up(t, 124.8, 1.8) * (1 - up(t, 134.4, 1.6));
/** fireflies (optional): fade in 150-156, out 174-178 (a pure function of song time) */
export const fireflyK = (t) => 0;
/** dream flowers glow (pale emissive) 160.78-164.94: k 0 -> .25 over 2 s, back to .12 */
export const dreamGlowAt = (t) => 0;
/** sparkle bursts: 135.1 ("share", <= 12) and 141.46 ("stars", <= 22) */
export const SPARKLE_BURSTS = [{ t0: 145.0, n: 12, dur: 1.4 }, { t0: 164.5, n: 22, dur: 1.6 }];

/** sky state at t for the dome and the hills */
export function skyAt(t) {
  const p = presetAt(t); const s = sunAt(t);
  return { top: p.top, mid: p.mid, horizon: p.horizon, rose: p.rose, sun: sunVis(t), halo: 0.8 + 0.2 * up(t, 14.0, 0.5) * (1 - up(t, 16.0, 1.0)), key: p.key, preset: p.id, night: p.night, stars: starsAt(t), sunDir: s.dir };
}

// ------------------------------------------------------------------ the sky objects
/** build the sky into group G. avoid = [[x, z, r], ...] discs the fireflies keep out of (faces: nest, Granny). Everything is updated by update(t). */
export function buildSky(G, R = rnd(63), { avoid = [] } = {}) {
  const GLOW = TEX.glowTex();
  const U = { top: { value: col('#79B4F0') }, mid: { value: col('#B4D6F6') }, hor: { value: col('#E6F2FF') }, rose: { value: col('#F2CCE0') }, roseK: { value: 0 }, sunDir: { value: V(0.4, 0.5, 0.8).normalize() }, sunK: { value: 1 }, moonDir: { value: V(0.8, 0.4, -0.3).normalize() }, moonK: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 rose; uniform float roseK; uniform vec3 sunDir; uniform float sunK; uniform vec3 moonDir; uniform float moonK; varying vec3 vP;'
      + ' void main(){ vec3 n = normalize(vP); float h = max(n.y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.25, h)); c = mix(c, top, smoothstep(0.22, 0.75, h));'
      + ' vec2 nx = normalize(n.xz + vec2(1e-5)); vec2 sx = normalize(sunDir.xz + vec2(1e-5)); float az = 0.25 + 0.75 * pow(max(dot(nx, sx), 0.0), 2.0);'
      + ' float band = exp(-pow((h - 0.07) / 0.085, 2.0)) * roseK * az; c = mix(c, rose, clamp(band * 0.85, 0.0, 0.85));'
      + ' float ds = max(dot(n, sunDir), 0.0); c += vec3(1.0, 0.99, 0.96) * (pow(ds, 60.0) * 0.30 + pow(ds, 8.0) * 0.06) * sunK;'
      + ' float dm = max(dot(n, moonDir), 0.0); c += vec3(0.82, 0.88, 1.0) * (pow(dm, 90.0) * 0.30 + pow(dm, 10.0) * 0.07) * moonK; gl_FragColor = vec4(c, 1.0); }' }));
  dome.renderOrder = -10; dome.frustumCulled = false; dome.name = 'better67_sky'; G.add(dome);
  U.rose.value.set('#F2CCE0'); // the lilac-rose horizon band of S4 (25 % of the frame or less)

  // white sun disc and halo on the dome (the halo swells on "sun" 14.08)
  const sunG = new THREE.Group(); G.add(sunG); sunG.name = 'better67_sun';
  const sunDisc = glowSprite(sunG, 0, 0, 0, 26, '#FFFFFF', 0.95, GLOW), sunHalo = glowSprite(sunG, 0, 0, 0, 110, '#FFFFFF', 0.4, GLOW);

  // the moon: a large pale crescent (canvas), a soft halo behind it
  const crescent = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.clearRect(0, 0, 256, 256);
    g.fillStyle = '#FBF8EA'; g.beginPath(); g.arc(128, 128, 100, 0, PI * 2); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(166, 112, 92, 0, PI * 2); g.fill(); g.globalCompositeOperation = 'source-over';
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const moonG = new THREE.Group(); G.add(moonG); moonG.name = 'better67_moon';
  const moonHalo = glowSprite(moonG, 0, 0, 0, 120, '#DCE4FF', 0, GLOW);
  const moonDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: crescent, color: '#FFFFFF', transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0 })); moonDisc.scale.set(46, 46, 1); moonDisc.material.rotation = -0.5; moonG.add(moonDisc);

  // stars: one Points system (2,500, #FFFDF8) twinkling +-20 % at 0.15-0.5 Hz, size attenuated with the drawing-buffer height by three.js (sizeAttenuation), from 137 s
  const NS = 2500; const sp = new Float32Array(NS * 3), sc = new Float32Array(NS * 3), sb = new Float32Array(NS), sf = new Float32Array(NS), sph = new Float32Array(NS); const Rs = rnd(6301);
  for (let i = 0; i < NS; i++) { const el = rad(6 + 80 * Math.pow(Rs(), 0.8)), az = Rs() * PI * 2; sp[i * 3] = 380 * cos(el) * sin(az); sp[i * 3 + 1] = 380 * sin(el); sp[i * 3 + 2] = -380 * cos(el) * cos(az); sb[i] = 0.35 + 0.65 * Math.pow(Rs(), 2.2); sf[i] = 0.15 + 0.35 * Rs(); sph[i] = Rs() * 6.28; }
  const stGeo = new THREE.BufferGeometry(); stGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); stGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3)); stGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 500);
  const stars = new THREE.Points(stGeo, new THREE.PointsMaterial({ size: 3.2, sizeAttenuation: true, map: GLOW, vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending, alphaTest: 0.01 })); stars.frustumCulled = false; stars.name = 'better67_stars'; stars.visible = false; G.add(stars);
  const starBase = col('#FFFDF8');

  // hero stars (5-7 large sprites with a 4-point glint) in the open south-east sky, 5-7 of them over the moon
  const RAYS = TEX.raysTex(); const hero = []; const HS = [[96, 42, 15], [108, 55, 12], [124, 38, 14], [133, 52, 17], [142, 33, 12], [118, 63, 13], [150, 46, 11]];
  for (const [az, el, size] of HS) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: RAYS, color: '#FFFDF8', transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0, blending: THREE.AdditiveBlending })); const d = dirOf(az, el).multiplyScalar(340); s.position.copy(d); s.scale.set(size, size, 1); G.add(s); hero.push({ s, ph: Rs() * 6.28, size }); }
  hero.forEach((h) => { h.s.name = 'better67_heroStar'; });

  // optional single slow shooting star 169.3-171.0 (cut first)
  const shoot = glowSprite(G, 0, 0, 0, 10, '#FFFDF8', 0, GLOW); shoot.name = 'better67_shootingStar'; const shootTail = glowSprite(G, 0, 0, 0, 5, '#E4EAFF', 0, GLOW);
  const opt = { shootingStar: false, fireflies: false, stars: true };

  // sparkle bursts: white points ('glint'), a pure function of song time. burst 0 at the shared wool (set by setSparkle), burst 1 around the hero stars
  const SPN = 12 + 22; const spp = new Float32Array(SPN * 3), spc = new Float32Array(SPN * 3); const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spp, 3)); spGeo.setAttribute('color', new THREE.BufferAttribute(spc, 3)); spGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 500);
  const sparkles = new THREE.Points(spGeo, new THREE.PointsMaterial({ size: 0.16, sizeAttenuation: true, map: GLOW, vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); sparkles.frustumCulled = false; sparkles.name = 'better67_sparkles'; G.add(sparkles);
  const sparkleSpec = { share: { c: V(1.4, 0.4, -6.2), r: 0.42 } }; // "share" burst: around the hat on the grass by the burrow (the stage may move it with setSparkle)
  const Rq = rnd(6302); const spDir = Array.from({ length: SPN }, () => { const a = Rq() * PI * 2, e = Rq() * PI - PI / 2; return { x: cos(a) * cos(e), y: sin(e) * 0.8 + 0.3, z: sin(a) * cos(e), s: 0.4 + 0.6 * Rq() }; });

  // fireflies (optional, 30): slow 0.1-0.2 m/s loops over the meadow, 0.5 m+ from the nest and Granny, blinking pale yellow-green
  const NF = 30; const Rf = rnd(6303); const ff = []; while (ff.length < NF) { const x = -9 + Rf() * 16, z = -3.4 + Rf() * 5.0; if (avoid.some(([ax, az, ar]) => (x - ax) ** 2 + (z - az) ** 2 < ar * ar)) continue; ff.push({ x, z, y: 0.35 + Rf() * 0.9, r: 0.3 + Rf() * 0.5, w: (0.12 + Rf() * 0.1) * (Rf() < 0.5 ? 1 : -1), ph: Rf() * 6.28, bl: 0.25 + Rf() * 0.4 }); }
  const ffp = new Float32Array(NF * 3), ffc = new Float32Array(NF * 3); const ffGeo = new THREE.BufferGeometry(); ffGeo.setAttribute('position', new THREE.BufferAttribute(ffp, 3)); ffGeo.setAttribute('color', new THREE.BufferAttribute(ffc, 3)); ffGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 500);
  const fireflies = new THREE.Points(ffGeo, new THREE.PointsMaterial({ size: 0.11, sizeAttenuation: true, map: GLOW, vertexColors: true, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); fireflies.frustumCulled = false; fireflies.name = 'better67_fireflies'; fireflies.visible = false; G.add(fireflies);

  // cloud layers: fluffy cumulus (a few soft clouds) and thin wisps, drifting round the dome on song time, tinted by the preset (never lit)
  const cumM = new THREE.SpriteMaterial({ map: TEX.cumulusTex(), transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.95, color: '#FFFFFF' });
  const wispM = new THREE.SpriteMaterial({ map: TEX.puffTex(), transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.5, color: '#F4F8FF' });
  const layers = []; const mk = (mat, n, el0, el1, rr, szA, szB, flat, seed) => { const Rr = rnd(seed); const g = new THREE.Group(); g.name = 'better67_clouds'; G.add(g);
    for (let i = 0; i < n; i++) { const s = new THREE.Sprite(mat); const a = Rr() * PI * 2, el = el0 + (el1 - el0) * Rr(), sz = szA + (szB - szA) * Rr(); const rad2 = rr + Rr() * 20; s.position.set(cos(a) * rad2 * cos(el), sin(el) * rad2, sin(a) * rad2 * cos(el)); s.scale.set(sz, sz * flat, 1); g.add(s); }
    layers.push({ g, rr, mat }); };
  mk(cumM, 12, 0.12, 0.5, 300, 50, 95, 0.5, 6301); mk(wispM, 10, 0.2, 0.62, 330, 60, 120, 0.3, 6302);

  // a few birds (4): one InstancedMesh, wing beat by scale.y, wide circles over the meadow; they fly home (scale 0) over 116-122 s (pure function of song time)
  const NB = 4; const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.0, -0.9, 0.12, 0.35, -0.9, 0.12, -0.15, 0, 0, 0.0, 0.9, 0.12, -0.15, 0.9, 0.12, 0.35], 3)); bg.computeVertexNormals();
  const birds = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ color: '#4A5568', side: THREE.DoubleSide, fog: false }), NB); birds.frustumCulled = false; birds.name = 'better67_birds'; G.add(birds);
  const bd = Array.from({ length: NB }, (_, i) => ({ cx: -8 + R() * 22, cz: -14 + R() * 18, r: 14 + R() * 20, h: 24 + R() * 18, w: (0.12 + R() * 0.08) * (i % 2 ? 1 : -1), ph: R() * 6.28, fl: 5 + R() * 2.5 }));
  const q = new THREE.Object3D(); const state = { sky: null, preset: null };
  const tmpC = new THREE.Color();
  function update(t) {
    const p = presetAt(t); state.preset = p; const sk = skyAt(t); state.sky = sk; U.top.value.copy(p.top); U.mid.value.copy(p.mid); U.hor.value.copy(p.horizon); U.roseK.value = p.rose;
    const s = sunAt(t); U.sunDir.value.copy(s.dir); U.sunK.value = sunVis(t); sunG.position.copy(s.dir).multiplyScalar(300); sunG.lookAt(0, 0, 0); sunG.visible = sunVis(t) > 0.01; sunDisc.material.opacity = 0.95 * sunVis(t); sunHalo.material.opacity = 0.4 * sk.halo * sunVis(t);
    const m = moonAt(t); U.moonDir.value.copy(m.dir); U.moonK.value = moonVis(t); moonG.position.copy(m.dir).multiplyScalar(300); moonG.visible = m.visible; const mk2 = up(t, 136.5, 3.5); moonDisc.material.opacity = 0.95 * mk2; moonHalo.material.opacity = 0.35 * mk2;
    const d = cloudDrift(t); layers.forEach((l, i) => { l.g.rotation.y = -d / l.rr * (i ? 0.7 : 1); l.mat.color.copy(p.cloudColor); l.mat.opacity = (i ? 0.5 : 0.95) * p.cloud; });
    // stars
    const sk2 = starsAt(t) * (opt.stars ? 1 : 0); stars.visible = sk2 > 0.002;
    if (stars.visible) { const C = stGeo.attributes.color.array; for (let i = 0; i < NS; i++) { const tw = 1 + 0.2 * sin(t * PI * 2 * sf[i] + sph[i]); const k = sk2 * sb[i] * tw * (0.45 + 0.55 * p.night); C[i * 3] = starBase.r * k; C[i * 3 + 1] = starBase.g * k; C[i * 3 + 2] = starBase.b * k; } stGeo.attributes.color.needsUpdate = true; }
    const hk = heroStarK(t) * (opt.stars ? 1 : 0); const skyTw = 1;
    hero.forEach((h) => { h.s.visible = hk > 0.002; h.s.material.opacity = clamp(hk * (0.9 + 0.1 * sin(t * 1.6 + h.ph)) * skyTw, 0, 1); const sc2 = h.size * (0.88 + 0.12 * hk); h.s.scale.set(sc2, sc2, 1); });
    // shooting star: slow arc 169.3-171.0 across the upper right sky
    const su = -1; if (false && su >= 0 && su <= 1) { const az = 150 - 55 * su, el = 52 - 16 * su; const dd = dirOf(az, el).multiplyScalar(330); shoot.position.copy(dd); shoot.material.opacity = 0.9 * sin(PI * su); const d2 = dirOf(az + 3.2, el + 1.0).multiplyScalar(330); shootTail.position.copy(d2); shootTail.material.opacity = 0.5 * sin(PI * su); shoot.visible = shootTail.visible = true; } else shoot.visible = shootTail.visible = false;
    // sparkle bursts
    { const P = spGeo.attributes.position.array, C = spGeo.attributes.color.array; let any = false; let off = 0;
      for (let b = 0; b < SPARKLE_BURSTS.length; b++) { const B = SPARKLE_BURSTS[b]; const u = (t - B.t0) / B.dur; for (let i = 0; i < B.n; i++) { const j = off + i; const dr = spDir[j]; let k = 0; if (u >= 0 && u <= 1) { k = sin(PI * u) ** 0.7 * dr.s; any = true; }
          if (b === 0) { const c = sparkleSpec.share.c; const r = sparkleSpec.share.r * (0.3 + 0.7 * clamp(u)); P[j * 3] = c.x + dr.x * r; P[j * 3 + 1] = c.y + dr.y * r * 0.9; P[j * 3 + 2] = c.z + dr.z * r; }
          else { const h = hero[i % hero.length].s.position; const r = 6 * (0.3 + 0.7 * clamp(u)); P[j * 3] = h.x * 0.96 + dr.x * r; P[j * 3 + 1] = h.y * 0.96 + dr.y * r; P[j * 3 + 2] = h.z * 0.96 + dr.z * r; }
          C[j * 3] = C[j * 3 + 1] = C[j * 3 + 2] = k; } off += B.n; }
      sparkles.visible = any; if (any) { spGeo.attributes.position.needsUpdate = true; spGeo.attributes.color.needsUpdate = true; } }
    // fireflies
    const fk = fireflyK(t) * (opt.fireflies ? 1 : 0); fireflies.visible = fk > 0.002;
    if (fireflies.visible) { const P = ffGeo.attributes.position.array, C = ffGeo.attributes.color.array; for (let i = 0; i < NF; i++) { const f = ff[i]; const a = f.ph + f.w * t; P[i * 3] = f.x + cos(a) * f.r; P[i * 3 + 1] = f.y + 0.12 * sin(t * 0.5 + f.ph); P[i * 3 + 2] = f.z + sin(a * 1.3) * f.r * 0.7; const bl = 0.5 + 0.5 * sin(t * PI * 2 * f.bl + f.ph * 2); tmpC.set('#EAF6A8'); const k = fk * (0.25 + 0.75 * bl * bl); C[i * 3] = tmpC.r * k; C[i * 3 + 1] = tmpC.g * k; C[i * 3 + 2] = tmpC.b * k; } ffGeo.attributes.position.needsUpdate = true; ffGeo.attributes.color.needsUpdate = true; }
    // birds fly home 116-122
    const bk = 1 - 0 * t; const gk = 0.5 + 0.5 * windAt(t); birds.visible = bk > 0.01;
    for (let i = 0; i < NB; i++) { const b = bd[i]; const a = b.ph + b.w * t; q.position.set(b.cx + cos(a) * b.r, b.h + 1.2 * sin(t * 0.7 + b.ph), b.cz + sin(a) * b.r); q.rotation.set(0, -a + (b.w > 0 ? 0 : PI), 0); q.scale.set(bk, (0.35 + 0.65 * abs(sin(t * b.fl * gk + b.ph))) * bk, bk); q.updateMatrix(); birds.setMatrixAt(i, q.matrix); }
    birds.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { dome, sun: sunG, moon: moonG, stars, heroStars: hero.map((h) => h.s), sparkles, fireflies, clouds: layers.map((l) => l.g), birds, skyAt, sunAt, moonAt, presetAt, windAt, update, uniforms: U, options: opt,
    setSparkle(x, y, z, r = 0.42) { sparkleSpec.share.c.set(x, y, z); sparkleSpec.share.r = r; }, get state() { return state.sky; }, get preset() { return state.preset; } };
}
