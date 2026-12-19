// Episode 64 "Twinkle Twinkle: Goodnight, Meadow": the sky of PLAN.md section 5/8 and PLAN-C sections 3-4. Opt-in (setting.twinkle64). Copy patterns of Manger61Sky.js (never edited).
// States P0 lilac hush (0-47) -> P1 silver moon night (64-160) -> P3 pearl dream (162-198) -> P4 wishes (201-237) -> P5 goodnight (241-). The dome carries the colour; the lights stay
// near white (SCENE-02). Night sky top never darker than #34449E (the dome sits a step above it: the grade and vignette take about 8 luma off the top band, see ep 61 v2-light).
// STAR (N12E elev 26, 110 m) faint at 0, blazes at 15.62, answers 205.3; MOON crescent "cradle" (N28W elev 21, dia 6) under cloud CL1 until 65.0; CB cloud-boat (elev ~16.5, 16 m) V4 sky event;
// starfield <= 2000 (40 -> 2000 on the instrumental 47.04-64.16); promise band (sky only, <= 20 % of frame) from 226.68; Milky Way band in V5. Everything is a pure function of song time.
// Metres, y up, +x east, +z south (main camera side). Sky sector N35W..N25E above 8 deg stays free of set pieces (clouds sit at elev <= 14 or >= 33 deg so none crosses the star or the moon).
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, up, rad, rnd, lump, glowSprite } from './Twinkle64Tex.js';

const { PI, sin, cos, sqrt, min, max, atan2, asin } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const bump = (t, a, b, e = 1.0) => smooth((t - a) / e) * (1 - smooth((t - b) / e));

/** a sky direction (azimuth deg from north, + east; elevation deg) at distance R metres */
export const skyDir = (az, el, R = 110) => V(sin(rad(az)) * cos(rad(el)) * R, sin(rad(el)) * R, -cos(rad(az)) * cos(rad(el)) * R);
export const STAR = V(20.6, 48.2, -96.7); // N12E elev 26 deg, 110 m
export const MOON = V(-48.2, 39.4, -90.7); // N28W elev 21 deg, 110 m

/** song-time cues (PLAN.md section 3 / 6, PLAN-C section 3 light steps 0-24) */
export const CUES = {
  starBlaze: 15.62, angels: [21.16, 23.3], goldSweep: [23.28, 29.52], starBreath: [35.04, 40.90], starsFill: [47.04, 64.16], moonGlowFrom: 58.0, cloudOff: [65.0, 67.2], silverRims: 69.58, nightlight: 75.52,
  flowerClose: [88.5, 92.4], flowerPause: [89.42, 90.62], peak: [100, 112], lightsOn: [113, 118.02, 120.96], pops: [126.64, 132.70], fireflyStar: [132.7, 138.24], dim: 138.24,
  count: [141.85, 143.50, 143.70], countAll: 144.42, settle: [150.48, 160.9], bloomCut1: [160.9, 162.4], boat: [165, 172, 179.3, 198, 215], moonRide: [178.4, 186.0], moonLift: [186, 189], moonbeam: [187.82, 191.96],
  quiet: [198.08, 201.18], star2: 201.18, starAnswer: 205.3, seeds: 207.0, wishes: [208.8, 212.44], starFill: [212.44, 218.08], tender: [218.08, 224.14], hemiPeak: 222, band: 226.68,
  outro: 237.04, lanternDim: [243.5, 247.0], starTwinkleEnd: 250.0, fade: [249.3, 251.76],
};

// ------------------------------------------------------------------ colour states (dome) and light presets
const S = (t, top, mid, hor, aqua, aquaK, west, stars, milky) => ({ t, top: col(top), mid: col(mid), hor: col(hor), aqua: col(aqua), aquaK, west, stars, milky });
const K = [
  S(0, '#5A6CCB', '#8E96E0', '#EBC6E0', '#CDE7F2', 1.0, 0.55, 0.45, 0.0), // P0 lilac hush
  S(47.04, '#5A6CCB', '#8E96E0', '#EBC6E0', '#CDE7F2', 1.0, 0.55, 0.5, 0.0),
  S(64.16, '#4252B4', '#5E68C2', '#8E90DA', '#8FA2E8', 0.35, 0.0, 0.95, 0.25), // P1 silver moon night (PLAN-C top #3E4FAE, +1 step: ep 61 v2-light)
  S(160.9, '#4252B4', '#5E68C2', '#8E90DA', '#8FA2E8', 0.35, 0.0, 0.95, 0.25), // P2 = P1 colours
  S(162.4, '#6A78D0', '#A5ADE8', '#E6E0F8', '#CFD6F6', 0.45, 0.0, 0.8, 0.15), // P3 pearl dream
  S(198.08, '#6A78D0', '#A5ADE8', '#E6E0F8', '#CFD6F6', 0.45, 0.0, 0.8, 0.15),
  S(201.18, '#4252B4', '#5E68C2', '#8E90DA', '#8FA2E8', 0.35, 0.0, 1.0, 0.7), // P4 wishes (indigo with a soft Milky Way band)
  S(237.04, '#4252B4', '#5E68C2', '#8E90DA', '#8FA2E8', 0.35, 0.0, 1.0, 0.7),
  S(241.0, '#3E4EAA', '#5A64BC', '#8486D2', '#8FA2E8', 0.35, 0.0, 1.0, 0.6), // P5 goodnight
  S(251.76, '#3E4EAA', '#5A64BC', '#8486D2', '#8FA2E8', 0.35, 0.0, 1.0, 0.6),
];
/** sky state at song time t: dome colours, aqua band, west glow, star strength, Milky Way, promise band */
export function skyAt(t) {
  let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++;
  const a = K[i], b = K[i + 1]; const u = smooth((t - a.t) / (b.t - a.t));
  const num = (k) => a[k] + (b[k] - a[k]) * u; const mix = (k) => a[k].clone().lerp(b[k], u);
  const band = 0.30 * up(t, CUES.band, 2.0) * (1 - 0.17 * up(t, CUES.outro, 2.0)); // promise band, sky only, east, <= 20 % of the frame
  return { top: mix('top'), mid: mix('mid'), horizon: mix('hor'), aqua: mix('aqua'), aquaK: num('aquaK'), west: num('west'), stars: num('stars'), milky: num('milky'), band, starsN: starCount(t) };
}
/** visible stars: 40 at the start, up to 2000 over the instrumental 47.04-64.16 (chime onsets to be measured; eased until then) */
export function starCount(t) { return Math.round(lerp(40, 2000, smooth((t - CUES.starsFill[0]) / (CUES.starsFill[1] - CUES.starsFill[0])))); }

// light presets (PLAN-C 3): hemi / key / rim and the grade. Colours stay near white; every preset sets hemi ground and rim colour explicitly (the engine ground default is brown).
const PR = (t, hemiK, ground, keyK, rimK, exp, sat, con, vig, bloom, thr, sky = '#E6EBFF', key = '#F4F6FF') => ({ t, hemiK, ground: col(ground), sky: col(sky), key: col(key), keyK, rimK, exp, sat, con, vig, bloom, thr });
const PK = [
  PR(0, 0.80, '#D6D2E0', 1.30, 1.00, 1.04, 1.14, 1.03, 0.14, 0.26, 0.86, '#E8ECFF', '#FFFFFF'), // P0
  PR(47.04, 0.80, '#D6D2E0', 1.30, 1.00, 1.04, 1.14, 1.03, 0.14, 0.26, 0.86, '#E8ECFF', '#FFFFFF'),
  PR(64.16, 0.74, '#CFCCE0', 1.30, 1.15, 1.04, 1.14, 1.05, 0.17, 0.30, 0.86), // P1 silver moon night
  PR(115.40, 0.74, '#CFCCE0', 1.30, 1.15, 1.04, 1.14, 1.05, 0.17, 0.30, 0.86),
  PR(118.02, 0.72, '#CFCCE0', 1.30, 1.15, 1.04, 1.14, 1.05, 0.17, 0.30, 0.86), // P2 little lights
  PR(150.48, 0.72, '#CFCCE0', 1.30, 1.15, 1.04, 1.14, 1.05, 0.17, 0.30, 0.86),
  PR(160.9, 0.72, '#CFCCE0', 1.30, 1.15, 1.04, 1.14, 1.05, 0.17, 0.30, 0.86),
  PR(162.4, 0.85, '#DAD6EA', 1.20, 1.10, 1.05, 1.10, 0.98, 0.20, 0.36, 0.80, '#EEF2FF', '#FFFFFF'), // P3 pearl dream
  PR(198.08, 0.85, '#DAD6EA', 1.20, 1.10, 1.05, 1.10, 0.98, 0.20, 0.36, 0.80, '#EEF2FF', '#FFFFFF'),
  PR(201.18, 0.74, '#CFCCE0', 1.30, 1.15, 1.04, 1.14, 1.05, 0.17, 0.30, 0.86), // P4 wishes
  PR(218.08, 0.74, '#CFCCE0', 1.30, 1.15, 1.04, 1.14, 1.05, 0.17, 0.30, 0.86),
  PR(221.5, 0.82, '#D6D2E4', 1.30, 1.15, 1.06, 1.14, 1.05, 0.17, 0.32, 0.86),
  PR(224.14, 0.82, '#D6D2E4', 1.30, 1.15, 1.05, 1.14, 1.05, 0.17, 0.32, 0.86),
  PR(237.04, 0.82, '#D6D2E4', 1.30, 1.15, 1.04, 1.14, 1.05, 0.17, 0.30, 0.86), // P5 goodnight
  PR(251.76, 0.66, '#C8C4DC', 1.20, 1.10, 1.00, 1.12, 1.05, 0.24, 0.26, 0.86),
];
/** the light preset at song time t (plus the per-step bumps of PLAN-C 3): hemi/key/rim colour and strength, shaft colour, and the grade numbers for `lighting.grade` */
export function presetAt(t) {
  let i = 0; while (i < PK.length - 2 && t >= PK[i + 1].t) i++;
  const a = PK[i], b = PK[i + 1]; const u = smooth((t - a.t) / (b.t - a.t)); const n = (k) => lerp(a[k], b[k], u);
  const bloom = n('bloom') + 0.04 * bump(t, CUES.peak[0], CUES.peak[1], 3) + 0.06 * up(t, 141.78, 1.5) * (1 - up(t, 148, 3)); // step 9 peak .34, step 14 .36 at 144.42
  return { sky: a.sky.clone().lerp(b.sky, u), ground: a.ground.clone().lerp(b.ground, u), key: a.key.clone().lerp(b.key, u), rim: col('#E4EAFF'), shaft: col('#F6F8FF'), hemiK: n('hemiK'), keyK: n('keyK'), rimK: n('rimK'),
    exp: n('exp'), sat: n('sat'), con: n('con'), vig: n('vig'), bloom, thr: n('thr'), fade: 1 - up(t, CUES.fade[0], CUES.fade[1] - CUES.fade[0]), temp: 0 };
}

// ------------------------------------------------------------------ star, moon, clouds as functions of song time
/** star strength (PLAN-C steps 0,1,4,19; PLAN.md "answers 205.3"): faint .30, blaze to 1.0 at 15.62 (0.8 s), breathes +-10 % per bar 35.04-40.90, second blaze to 1.2 at 201.18, twinkles at 205.3 and 250.0 */
export function starK(t) {
  let k = 0.30 + 0.70 * up(t, CUES.starBlaze, 0.8) + 0.20 * up(t, CUES.star2, 0.8) - 0.20 * up(t, CUES.outro, 4.0);
  k *= 1 + 0.10 * sin(2 * PI * (t - CUES.starBreath[0]) / 2.95) * bump(t, CUES.starBreath[0], CUES.starBreath[1], 0.5);
  k += 0.15 * bump(t, 218.1, 221.0, 0.5) + 0.30 * sin(PI * clamp((t - CUES.starAnswer) / 1.0)) + 0.25 * sin(PI * clamp((t - CUES.starTwinkleEnd) / 1.0));
  return k;
}
/** moon strength: halo 1.0 -> 1.25 at the interlude peak (step 9), +10 % 186-189 (step 17 'moon light'), +15 % 218.1-221.0 */
export function moonK(t) { return 1 + 0.25 * bump(t, CUES.peak[0], CUES.peak[1], 3) + 0.10 * bump(t, 186, 189, 0.5) + 0.15 * bump(t, 218.1, 221.0, 0.5); }
/** cloud rim brightness (step 6 at 69.58, +20 % at the peak) */
export const rimK = (t) => (0.5 + 0.5 * up(t, CUES.silverRims, 1.5)) * (1 + 0.2 * bump(t, CUES.peak[0], CUES.peak[1], 3));
/** the cloud-boat: azimuth (deg, + east) by time, N52W at 165 -> N40W 172 -> N28W 179.3 (under the moon) -> N5W 198 -> N8E 215 -> N12E 222; elevation ~16.5; visible 163-224 */
const BOAT_KEYS = [[163, -56], [165, -52], [172, -40], [179.3, -28], [186, -20], [198, -5], [215, 8], [224, 13]];
export function boatAt(t) {
  let i = 0; while (i < BOAT_KEYS.length - 2 && t >= BOAT_KEYS[i + 1][0]) i++;
  const [t0, a0] = BOAT_KEYS[i], [t1, a1] = BOAT_KEYS[i + 1]; const u = clamp((t - t0) / (t1 - t0)); const az = lerp(a0, a1, u * 0.85 + 0.15 * smooth(u));
  return { az, el: 16.5 + 0.35 * sin(t * 0.55), alpha: up(t, 163, 6) * (1 - up(t, 216, 8)), ride: up(t, CUES.moonRide[0], 0.9) * (1 - up(t, CUES.moonRide[1], 3.0)) };
}
/** the moon's position: its fixed place, but in the cloud-boat like a sail while the boat sails under it (179.3-186) */
export function moonPos(t, out = V()) { const b = boatAt(t); const bp = skyDir(b.az, b.el); bp.y += 3.6; return out.copy(MOON).lerp(bp, b.ride); }

// ------------------------------------------------------------------ builders
const cloudMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, emissive: '#8E9EDC', emissiveIntensity: 0.3, transparent: true, opacity: 1, fog: false });
/** a merged cloud of rounded lobes (soft normals, bluish underside, white top); `w` metres wide; one mesh */
function cloudGeo(w, seed, n = 6, flat = 0.5) {
  const R = rnd(seed); const parts = [];
  for (let i = 0; i < n; i++) { const u = n === 1 ? 0.5 : i / (n - 1); const r = (0.55 + 0.45 * sin(PI * (0.15 + 0.7 * u))) * w * 0.22 * (0.85 + R() * 0.3);
    const g = lump(r, 2, [1.25, flat, 0.95], seed * 10 + i, (c, nx, ny) => c.set('#B4C0EE').lerp(col('#F8F9FF'), clamp(0.35 + 0.55 * ny)).lerp(col('#DCE4FA'), 0.2), 0.2);
    g.translate((u - 0.5) * w * 0.8, (R() - 0.3) * w * 0.05 + sin(PI * u) * w * 0.05, (R() - 0.5) * w * 0.12); parts.push(g.toNonIndexed()); }
  return mergeGeometries(parts);
}

export function buildSky(G, R = rnd(64)) {
  const GLOW = TEX.glowTex();
  const skyU = { top: { value: col('#5A6CCB') }, mid: { value: col('#8E96E0') }, hor: { value: col('#EBC6E0') }, aqua: { value: col('#CDE7F2') }, aquaK: { value: 1 }, west: { value: 0.5 }, westCol: { value: col('#F0BCD8') }, bandK: { value: 0 }, bandCol: { value: col('#F3CFE0') }, band2: { value: col('#CFE9F2') }, milkyK: { value: 0 }, mwN: { value: V(0.35, 0.8, -0.5).normalize() } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 aqua; uniform float aquaK; uniform float west; uniform vec3 westCol; uniform float bandK; uniform vec3 bandCol; uniform vec3 band2; uniform float milkyK; uniform vec3 mwN; varying vec3 vP;'
      + ' void main(){ vec3 n = normalize(vP); float h = max(n.y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h)); c = mix(c, top, smoothstep(0.2, 0.7, h));'
      + ' float band = exp(-pow((h - 0.12) / 0.07, 2.0)) * aquaK; c = mix(c, aqua, clamp(band, 0.0, 1.0));'
      + ' float we = pow(max(dot(normalize(vec2(n.x, n.z)), vec2(-0.9, 0.1)), 0.0), 3.0) * exp(-h * 6.0); c = mix(c, westCol, clamp(we * west, 0.0, 0.8));'
      + ' float pb = pow(max(dot(normalize(vec2(n.x, n.z)), vec2(0.93, -0.37)), 0.0), 2.0) * exp(-pow((h - 0.10) / 0.08, 2.0)); c = mix(c, mix(bandCol, band2, smoothstep(0.0, 0.16, h)), clamp(pb * bandK * 2.2, 0.0, 0.85));'
      + ' float mw = exp(-pow(dot(n, mwN) / 0.16, 2.0)) * milkyK * smoothstep(0.05, 0.35, h); c += vec3(0.62, 0.68, 1.0) * mw * 0.16;'
      + ' gl_FragColor = vec4(c, 1.0); }' }));
  dome.renderOrder = -10; dome.frustumCulled = false; dome.name = 'twinkle64_sky'; G.add(dome);

  // starfield: 2000 twinkling stars (1200 uniform, 800 in a Milky Way band), random order, so InstancedMesh.count slices a random subset (40 at the start, 2000 from 64.16)
  const starShape = new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); const pts = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2 + PI / 2, q = i % 2 ? 0.3 : 1; return [cos(a) * q, sin(a) * q]; }); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; })());
  const NS = 2000; const starU = { op: { value: 0 }, time: { value: 0 } };
  const starMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, uniforms: starU,
    vertexShader: 'attribute float aPh; attribute float aSp; attribute float aBr; varying float vA; uniform float time; uniform float op; void main(){ vA = op * aBr * (0.8 + 0.2 * sin(time * aSp + aPh)); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(1.0, 0.99, 0.94, vA); }' });
  const stars = new THREE.InstancedMesh(starShape, starMat, NS); stars.frustumCulled = false; stars.name = 'twinkle64_stars'; G.add(stars);
  { const q = new THREE.Object3D(); const ph = new Float32Array(NS), sp = new Float32Array(NS), br = new Float32Array(NS); const mwN = V(0.35, 0.8, -0.5).normalize(); const e1 = mwN.clone().cross(V(0, 0, 1)).normalize(), e2 = mwN.clone().cross(e1).normalize();
    const order = Array.from({ length: NS }, (_, i) => i); for (let i = NS - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    for (let s = 0; s < NS; s++) { const i = order[s]; let d; let big = false;
      if (i < 1200) { const a = R() * PI * 2, h = 0.06 + R() ** 1.25 * 0.9; const rr = sqrt(1 - h * h); d = V(cos(a) * rr, h, sin(a) * rr); big = i % 29 === 0; br[s] = 0.7 + R() * 0.3; }
      else { const a = R() * PI * 2, off = (R() + R() + R() - 1.5) * 0.09; d = e1.clone().multiplyScalar(cos(a)).addScaledVector(e2, sin(a)).addScaledVector(mwN, off).normalize(); if (d.y < 0.08) { d.y = 0.08 + R() * 0.5; d.normalize(); } br[s] = 0.35 + R() * 0.35; }
      q.position.set(d.x * 330, d.y * 330, d.z * 330); q.lookAt(0, 0, 0); q.scale.setScalar(big ? 1.7 + R() * 0.5 : i < 1200 ? 0.6 + R() * 0.8 : 0.45 + R() * 0.5); q.updateMatrix(); stars.setMatrixAt(s, q.matrix);
      ph[s] = R() * 20; sp[s] = 0.94 + R() * 2.2; }
    stars.geometry.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 1)); stars.geometry.setAttribute('aSp', new THREE.InstancedBufferAttribute(sp, 1)); stars.geometry.setAttribute('aBr', new THREE.InstancedBufferAttribute(br, 1)); }

  // the gold sweep (R3, step 3, 23.28-29.52): ~60 tiny pale-gold stars painted across the sky over ~4 s (23.3-27.5), one Points call, then they stay as a faint trail (k <= .35)
  const NG = 60; const gPos = new Float32Array(NG * 3), gCol = new Float32Array(NG * 3); const gold = col('#FFE9A8'); const gT = new Float32Array(NG);
  for (let i = 0; i < NG; i++) { const u = i / (NG - 1); const az = lerp(-62, 30, u) + (R() - 0.5) * 3, el = 30 + 10 * sin(u * PI * 1.3) + (R() - 0.5) * 6; const p = skyDir(az, el, 120); gPos.set([p.x, p.y, p.z], i * 3); gT[i] = CUES.goldSweep[0] + u * (27.5 - CUES.goldSweep[0]); }
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3)); gGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
  const goldPts = new THREE.Points(gGeo, new THREE.PointsMaterial({ map: GLOW, size: 3.2, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true, fog: false })); goldPts.frustumCulled = false; goldPts.visible = false; goldPts.name = 'twinkle64_goldSweep'; G.add(goldPts);

  // the crescent "cradle" moon, 6 m across at 110 m, with faint earthshine, a halo, and a gentle lean toward the camera
  const moon = new THREE.Group(); moon.position.copy(MOON); G.add(moon); moon.name = 'twinkle64_moon';
  const moonM = new THREE.MeshBasicMaterial({ color: '#fbf8ea', transparent: true, opacity: 0.96, fog: false, toneMapped: false, side: THREE.DoubleSide });
  { const Ro = 3.0, ri = 2.6, cy = 1.2; const yI = (Ro * Ro - ri * ri + cy * cy) / (2 * cy); const xI = sqrt(Ro * Ro - yI * yI); const a0 = atan2(yI, xI); const pts = [];
    for (let k = 0; k <= 48; k++) { const a = (PI - a0) + (k / 48) * (PI + 2 * a0); pts.push([cos(a) * Ro, sin(a) * Ro]); } // outer arc from the left horn through the bottom to the right horn
    const b0 = atan2(yI - cy, xI), b1 = atan2(yI - cy, -xI); // inner arc back from the right horn to the left horn through the inner circle's bottom
    for (let k = 0; k <= 48; k++) { const a = b0 - (k / 48) * ((b0 - b1 + 2 * PI) % (2 * PI)); pts.push([cos(a) * ri, cy + sin(a) * ri]); }
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath(); moon.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), moonM)); }
  const earth = new THREE.Mesh(new THREE.CircleGeometry(3.0, 40), new THREE.MeshBasicMaterial({ color: '#B8C8F0', transparent: true, opacity: 0.1, fog: false, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); earth.position.z = -0.02; moon.add(earth);
  const moonGlow = glowSprite(moon, 0, -0.4, 0.1, 22, '#cfdcff', 0, GLOW);
  // cloud CL1 over the moon until 65.0, slides off 65.0-67.2 (R4); the cloud bank drifts slowly, faster 66-78 (V2 "guide the clouds"); the cloud-boat
  const mats = []; const cloudAt = (mesh, az, el, R2 = 105) => { const p = skyDir(az, el, R2); mesh.position.copy(p); mesh.lookAt(0, p.y * 0.6, 0); };
  const cl1m = cloudMat(); mats.push(cl1m); const cl1 = new THREE.Mesh(cloudGeo(15, 11, 6, 0.55), cl1m); cl1.name = 'twinkle64_CL1'; cl1.frustumCulled = false; G.add(cl1);
  const cloudBank = []; const bankSpec = [[-72, 10, 15, 21], [-52, 12, 13, 22], [-6, 8.5, 10, 23], [20, 11, 13, 24], [46, 12, 16, 25], [72, 10, 15, 26], [-98, 12, 12, 27], [-34, 37, 15, 28], [30, 44, 17, 29], [-64, 46, 19, 30], [82, 40, 14, 31]];
  for (const [az, el, w, seed] of bankSpec) { const m = cloudMat(); mats.push(m); const mesh = new THREE.Mesh(cloudGeo(w, seed, 5 + (seed % 3), 0.42), m); mesh.frustumCulled = false; mesh.name = 'twinkle64_cloud'; G.add(mesh); cloudBank.push({ mesh, az, el, v: 0.1 + (seed % 5) * 0.03, m }); }
  // cloud-boat: flat hull of merged lobes with a curved bow and stern, 16 m long
  const boatM = cloudMat(); boatM.emissiveIntensity = 0.45; mats.push(boatM); const boat = new THREE.Group(); boat.name = 'twinkle64_cloudBoat'; G.add(boat);
  { const parts = []; const Rb = rnd(6464); const nH = 11;
    for (let i = 0; i < nH; i++) { const u = i / (nH - 1); const x = (u - 0.5) * 16 * 0.92; const bowUp = 2.6 * (u < 0.15 ? (0.15 - u) / 0.15 : 0) ** 1.5 + 3.4 * (u > 0.85 ? (u - 0.85) / 0.15 : 0) ** 1.5; const r = (1.3 + 0.6 * sin(PI * u)) * (0.9 + Rb() * 0.2);
      const g = lump(r, 2, [1.45, 0.52, 1.0], 700 + i, (c, nx, ny) => c.set('#A8B6E8').lerp(col('#F8F9FF'), clamp(0.15 + 0.7 * ny)), 0.16); g.translate(x, bowUp + 0.0, (Rb() - 0.5) * 0.3); parts.push(g.toNonIndexed()); }
    for (let i = 0; i < 4; i++) { const u = 0.3 + i * 0.13; const g = lump(0.8 + Rb() * 0.4, 2, [1.1, 0.7, 0.9], 740 + i, (c, nx, ny) => c.set('#D4DCF6').lerp(col('#FFFFFF'), clamp(0.4 + 0.5 * ny)), 0.18); g.translate((u - 0.5) * 16 * 0.9, 0.9 + Rb() * 0.4, (Rb() - 0.5) * 0.6); parts.push(g.toNonIndexed()); }
    const bm = new THREE.Mesh(mergeGeometries(parts), boatM); bm.frustumCulled = false; boat.add(bm); }

  // the star: one bright pale-gold core in a near-white glow with long soft rays; core 3.0, glow 9.0 (PLAN.md section 5)
  const star = new THREE.Group(); star.position.copy(STAR); star.name = 'twinkle64_star'; G.add(star);
  const raysS = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.raysTex(), color: '#fff8e6', transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, opacity: 0, fog: false, toneMapped: false })); star.add(raysS);
  const haloS = glowSprite(star, 0, 0, 0, 9, '#e4ecff', 0, GLOW), coreS = glowSprite(star, 0, 0, 0, 3, '#fff2c8', 0, GLOW);

  const tmp = V(); const state = { sky: null };
  function update(t) {
    const sk = skyAt(t); state.sky = sk;
    skyU.top.value.copy(sk.top); skyU.mid.value.copy(sk.mid); skyU.hor.value.copy(sk.horizon); skyU.aqua.value.copy(sk.aqua); skyU.aquaK.value = sk.aquaK; skyU.west.value = sk.west; skyU.bandK.value = sk.band; skyU.milkyK.value = sk.milky;
    starU.op.value = sk.stars * 0.9; starU.time.value = t; stars.count = sk.starsN;
    // gold sweep: each star fades in at its time and settles at a faint trail
    let any = false; for (let i = 0; i < NG; i++) { const a = up(t, gT[i], 0.5); const k = a * (0.35 + 0.65 * (1 - up(t, gT[i] + 0.5, 1.5))) * (0.8 + 0.2 * sin(t * 2 + i)); gCol[i * 3] = gold.r * k; gCol[i * 3 + 1] = gold.g * k; gCol[i * 3 + 2] = gold.b * k; if (k > 0.001) any = true; }
    goldPts.visible = any; if (any) gGeo.attributes.color.needsUpdate = true;
    // moon: fixed place, or riding the boat 179.3-186; glow from 58 (behind CL1), full at 65.0
    const mk = moonK(t); moonPos(t, tmp); moon.position.copy(tmp); moon.lookAt(0, tmp.y * 0.5, 0); moonM.opacity = 0.96; moonGlow.material.opacity = 0.34 * mk * (0.35 + 0.65 * up(t, CUES.moonGlowFrom, 7)); moonGlow.scale.setScalar(22 * (1 + 0.1 * (mk - 1)));
    // CL1: a cloud in front of the moon, sliding west-south-west off the crescent 65.0-67.2, then drifting on and fading
    const off = smooth((t - CUES.cloudOff[0]) / (CUES.cloudOff[1] - CUES.cloudOff[0])); const dr = 0.1 * max(0, t - CUES.cloudOff[1]);
    cloudAt(cl1, -28 - 8.5 * off - dr, 21.2 - 0.4 * off, 104); cl1m.opacity = 1 - up(t, 70, 6); cl1.visible = cl1m.opacity > 0.01;
    const ri = rimK(t); const drift = 3 * smooth((t - 66) / 12);
    for (const m of mats) m.emissiveIntensity = 0.22 + 0.4 * ri;
    boatM.emissiveIntensity = 0.3 + 0.35 * ri;
    for (const c of cloudBank) cloudAt(c.mesh, c.az + c.v * t * 0.6 + drift * (0.7 + 0.5 * c.v * 5), c.el);
    // cloud-boat
    const b = boatAt(t); boat.visible = b.alpha > 0.01; boatM.opacity = b.alpha; if (boat.visible) { const p = skyDir(b.az, b.el); boat.position.copy(p); boat.lookAt(0, p.y * 0.5, 0); boat.rotation.z += 0.04 * sin(t * 0.5); boat.updateMatrixWorld(); }
    // the star: faint, blaze at 15.62, breath, second blaze at 201.18, twinkles at 205.3 and 250.0
    const k = starK(t); const kk = clamp((k - 0.3) / 0.9); const br = sin(t * 1.7) * 0.5 + 0.5;
    raysS.material.opacity = (0.12 + 0.88 * kk) * (0.92 + 0.08 * br) * (1 - up(t, CUES.fade[0], 2.4)); raysS.scale.setScalar(5 + 22 * kk + 2.0 * max(0, k - 1.0) * 6 + 0.8 * br * kk);
    haloS.material.opacity = (0.22 + 0.55 * kk); haloS.scale.setScalar(9 * (0.6 + 0.4 * k)); coreS.material.opacity = 0.55 + 0.45 * kk; coreS.scale.setScalar(3.0 * (0.6 + 0.4 * k));
  }
  update(0);
  return { dome, stars, moon, clouds: cloudBank, cloud1: cl1, boat, star, goldPts, update, uniforms: skyU, STAR, MOON, skyAt, presetAt, starK, moonK, boatAt, moonPos, skyDir, get state() { return state.sky; } };
}
