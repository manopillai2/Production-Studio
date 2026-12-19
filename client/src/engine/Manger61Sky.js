// Episode 61 "Away in a Manger" (The Garden Children): the sky of PLAN.md 2.2 / PLAN-C 3b. Opt-in (setting.manger61).
// States K1 blue hour (0-57.24) -> K2 luminous star night (65-249.64, never darker than #34449E) -> K3 pre-dawn (peach/pink band in the east from 233.66)
// -> soft dawn (273-289). The dome carries the colour; the lights stay near white (SCENE-02). Everything that changes is a pure function of song time.
// Star of Bethlehem, star beam, sparkles (bursts + yard drift + dawn motes, one Points draw call), quarter moon, sun, clouds, Milky Way stars, fireflies.
// Metres, y up, +x east, +z south (main camera side). Copy patterns of Manger58Set.js (never edited).
import { THREE, TEX, V, col, clamp, smooth, up, rad, rnd, glowSprite } from './Manger61Tex.js';

const { PI, sin, cos, sqrt, min, max, hypot } = Math;

/** song-time cues (PLAN.md 2.3 / PLAN-C 3c) */
export const CUES = {
  lampsUp: 20.38, starBlaze: 33.5, hayGlow: 47.0, burst: [33.5, 102.56, 168.16], rays2: 168.16, hayPulse: 203.6, beam: 233.66, beamEnd: 252, haloPeak: 240.72,
  villageLanterns: [80.41, 82.36, 84.31], lanternsOut: 283.54, fireflies: [84.0, 215.0], shutters: [275.1, 277.3, 279.2], sun: 280.44, doveCircle: [270.2, 283.0], dawnBegin: 273.06,
};
export const STAR = V(0, 12.5, -7.0);
const SL = Math.atan2(1.2, 2.8); // thatch slope of the stable (Manger61Set uses the same numbers)

// ------------------------------------------------------------------ colour states
// v2-light: the night top #34449E -> #4252B4 (luma 71 -> 86) and mid #5560B8 -> #5E68C2: the before-preview's top band read #283990-#2D3D93 (luma 58-62) after the grade
// and vignette on the star shots (darker than the #34449E floor of PLAN-C), so the dome itself sits a step above the floor; the light stays white
const K = [
  { t: 0, top: '#5A6CCB', mid: '#8E96E0', hor: '#F2C4DA', aqua: '#CDE7F2', aquaK: 1.0, west: 0.55, east: 0, stars: 0.05, moon: 0.30, sun: 0 },
  { t: 16, top: '#5A6CCB', mid: '#8E96E0', hor: '#F2C4DA', aqua: '#CDE7F2', aquaK: 1.0, west: 0.55, east: 0, stars: 0.45, moon: 0.35, sun: 0 },
  { t: 57.24, top: '#5A6CCB', mid: '#8E96E0', hor: '#F2C4DA', aqua: '#CDE7F2', aquaK: 1.0, west: 0.55, east: 0, stars: 0.5, moon: 0.4, sun: 0 },
  { t: 65.0, top: '#4252B4', mid: '#5E68C2', hor: '#8A8CD8', aqua: '#8FA2E8', aquaK: 0.35, west: 0, east: 0, stars: 0.95, moon: 0.95, sun: 0 },
  { t: 233.66, top: '#4252B4', mid: '#5E68C2', hor: '#8A8CD8', aqua: '#8FA2E8', aquaK: 0.35, west: 0, east: 0, stars: 0.95, moon: 0.95, sun: 0 },
  { t: 249.64, top: '#4252B4', mid: '#5E68C2', hor: '#8A8CD8', aqua: '#9DB0EC', aquaK: 0.4, west: 0, east: 0.35, stars: 0.95, moon: 0.95, sun: 0 },
  { t: 273.06, top: '#4252B4', mid: '#6470C4', hor: '#B9B4EC', aqua: '#A9C4F0', aquaK: 0.6, west: 0, east: 0.5, stars: 0.95, moon: 0.9, sun: 0 },
  { t: 283.54, top: '#7F98E2', mid: '#A3B4EA', hor: '#F7C6D4', aqua: '#BDE6EE', aquaK: 1.0, west: 0, east: 0.85, stars: 0.0, moon: 0.0, sun: 1 },
  { t: 288.92, top: '#7F98E2', mid: '#A3B4EA', hor: '#F7C6D4', aqua: '#BDE6EE', aquaK: 1.0, west: 0, east: 0.85, stars: 0.0, moon: 0.0, sun: 1 },
];
const KC = K.map((k) => ({ ...k, top: col(k.top), mid: col(k.mid), hor: col(k.hor), aqua: col(k.aqua) }));
/** sky state at song time t: dome colours, aqua band, east / west glows, star and moon strengths, sun strength */
export function skyAt(t) {
  let i = 0; while (i < KC.length - 2 && t >= KC[i + 1].t) i++;
  const a = KC[i], b = KC[i + 1]; const u = smooth((t - a.t) / (b.t - a.t));
  const num = (k) => a[k] + (b[k] - a[k]) * u; const mix = (k) => a[k].clone().lerp(b[k], u);
  return { top: mix('top'), mid: mix('mid'), horizon: mix('hor'), aqua: mix('aqua'), aquaK: num('aquaK'), west: num('west'), east: num('east'), stars: num('stars'), moon: num('moon'), sun: num('sun') };
}
/** star strength: faint .25 until 33.5, blaze to 1.0 over 0.6 s, rays to 1.15 at 168.16 (back to 1.0 by 176), morning star 0.8 at 283.54 (PLAN.md wins over PLAN-C's .45) */
export function starK(t) {
  const blaze = 0.25 + 0.75 * up(t, CUES.starBlaze, 0.6);
  const rays = 0.15 * up(t, CUES.rays2, 0.8) * (1 - up(t, 176, 2));
  const dawn = 1 - 0.2 * smooth((t - CUES.dawnBegin) / (283.54 - CUES.dawnBegin));
  return (blaze + rays) * dawn;
}

// ------------------------------------------------------------------ fireflies: 40 motes over x -8.5..-6.0, z -6..6, y 0.3-1.5, <= 0.15 m/s, 84-215 s
const FF = (() => { const R = rnd(6161); const list = [];
  for (let i = 0; i < 40; i++) {
    const A = [0.3 + R() * 0.35, 0.3 + R() * 0.35, 0.15 + R() * 0.2]; // amplitudes (x, z, y)
    const sp = [0.06 + R() * 0.02, 0.06 + R() * 0.02, 0.04 + R() * 0.015]; // axis speed caps A*w, root-sum-square <= 0.13 m/s
    list.push({ A, w: [sp[0] / A[0], sp[1] / A[1], sp[2] / A[2]], ph: [R() * 6.28, R() * 6.28, R() * 6.28], x: -8.5 + A[0] + R() * (2.5 - 2 * A[0]), z: -6 + A[1] + R() * (12 - 2 * A[1]), y: 0.3 + A[2] + R() * (1.2 - 2 * A[2]), tw: 0.5 + R() * 1.2, tp: R() * 6.28 });
  } return list; })();
export const FIREFLIES = FF;
/** firefly i at song time t (pure function; speed <= 0.15 m/s, inside the declared volume) */
export function fireflyPos(i, t) { const f = FF[i]; return [f.x + f.A[0] * sin(f.w[0] * t + f.ph[0]), f.y + f.A[2] * sin(f.w[2] * t + f.ph[2]), f.z + f.A[1] * sin(f.w[1] * t + f.ph[1])]; }
export const fireflyAlpha = (t) => up(t, CUES.fireflies[0], 2) * (1 - up(t, CUES.fireflies[1] - 2, 2));

export function buildFireflies(G) {
  const GLOW = TEX.glowTex(); const pos = new Float32Array(FF.length * 3), cc = new Float32Array(FF.length * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: GLOW, size: 0.16, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true, fog: false }));
  pts.frustumCulled = false; pts.visible = false; pts.name = 'manger61_fireflies'; G.add(pts);
  const mint = col('#F0FFE8');
  const update = (t) => { const a = fireflyAlpha(t); pts.visible = a > 0.001; if (!pts.visible) return;
    for (let i = 0; i < FF.length; i++) { const p = fireflyPos(i, t); pos.set(p, i * 3); const k = a * (0.55 + 0.45 * sin(t * FF[i].tw + FF[i].tp)); cc[i * 3] = mint.r * k; cc[i * 3 + 1] = mint.g * k; cc[i * 3 + 2] = mint.b * k; }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; };
  return { points: pts, update, count: FF.length };
}

// ------------------------------------------------------------------ the sky
export function buildSky(G, R = rnd(61)) {
  const GLOW = TEX.glowTex();
  const skyU = { top: { value: col('#5A6CCB') }, mid: { value: col('#8E96E0') }, hor: { value: col('#F2C4DA') }, aqua: { value: col('#CDE7F2') }, aquaK: { value: 1 }, west: { value: 0.5 }, east: { value: 0 }, eastCol: { value: col('#F8CBD0') }, westCol: { value: col('#F2B8D6') }, sunDir: { value: V(0.93, 0.05, -0.37).normalize() }, sunK: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 aqua; uniform float aquaK; uniform float west; uniform float east; uniform vec3 eastCol; uniform vec3 westCol; uniform vec3 sunDir; uniform float sunK; varying vec3 vP;'
      + ' void main(){ vec3 n = normalize(vP); float h = max(n.y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h)); c = mix(c, top, smoothstep(0.2, 0.7, h));'
      + ' float band = exp(-pow((h - 0.12) / 0.07, 2.0)) * aquaK; c = mix(c, aqua, clamp(band, 0.0, 1.0));'
      + ' float ea = pow(max(dot(normalize(vec2(n.x, n.z)), vec2(0.93, -0.37)), 0.0), 3.0) * exp(-h * 7.0); c = mix(c, eastCol, clamp(ea * east, 0.0, 0.85));'
      + ' float we = pow(max(dot(normalize(vec2(n.x, n.z)), vec2(-0.9, 0.1)), 0.0), 3.0) * exp(-h * 6.0); c = mix(c, westCol, clamp(we * west, 0.0, 0.8));'
      + ' c += vec3(1.0, 0.98, 0.93) * pow(max(dot(n, sunDir), 0.0), 90.0) * sunK * 0.35; gl_FragColor = vec4(c, 1.0); }' }));
  dome.renderOrder = -10; dome.frustumCulled = false; dome.name = 'manger61_sky'; G.add(dome);

  // 1800 twinkling stars: 1000 uniform, 800 in a Milky Way band (a great circle through the zenith, dimmer, smaller)
  const starShape = new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); const pts = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2 + PI / 2, q = i % 2 ? 0.3 : 1; return [cos(a) * q, sin(a) * q]; }); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; })());
  const NS = 1800; const starU = { op: { value: 0 }, time: { value: 0 } };
  const starMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, uniforms: starU,
    vertexShader: 'attribute float aPh; attribute float aSp; attribute float aBr; varying float vA; uniform float time; uniform float op; void main(){ vA = op * aBr * (0.8 + 0.2 * sin(time * aSp + aPh)); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(1.0, 0.99, 0.94, vA); }' });
  const stars = new THREE.InstancedMesh(starShape, starMat, NS); stars.frustumCulled = false; stars.name = 'manger61_stars'; G.add(stars);
  { const q = new THREE.Object3D(); const ph = new Float32Array(NS), sp = new Float32Array(NS), br = new Float32Array(NS); const mwN = V(0.35, 0.8, -0.5).normalize(); const e1 = mwN.clone().cross(V(0, 0, 1)).normalize(), e2 = mwN.clone().cross(e1).normalize();
    for (let i = 0; i < NS; i++) {
      let d; let big = false;
      if (i < 1000) { const a = R() * PI * 2, h = 0.06 + R() ** 1.25 * 0.9; const rr = sqrt(1 - h * h); d = V(cos(a) * rr, h, sin(a) * rr); big = i % 23 === 0; br[i] = 0.7 + R() * 0.3; }
      else { const a = R() * PI * 2, off = (R() + R() + R() - 1.5) * 0.09; d = e1.clone().multiplyScalar(cos(a)).addScaledVector(e2, sin(a)).addScaledVector(mwN, off).normalize(); if (d.y < 0.08) d.y = 0.08 + R() * 0.5, d.normalize(); br[i] = 0.35 + R() * 0.35; }
      q.position.set(d.x * 330, d.y * 330, d.z * 330); q.lookAt(0, 0, 0); q.scale.setScalar(big ? 1.7 + R() * 0.5 : i < 1000 ? 0.6 + R() * 0.8 : 0.45 + R() * 0.5); q.updateMatrix(); stars.setMatrixAt(i, q.matrix);
      ph[i] = R() * 20; sp[i] = 0.94 + R() * 2.2; } // 0.15-0.5 Hz
    stars.geometry.setAttribute('aPh', new THREE.InstancedBufferAttribute(ph, 1)); stars.geometry.setAttribute('aSp', new THREE.InstancedBufferAttribute(sp, 1)); stars.geometry.setAttribute('aBr', new THREE.InstancedBufferAttribute(br, 1)); }

  // quarter moon, large, in the north-west sky (open sky beside the Star, not behind the roof)
  const moon = new THREE.Group(); moon.position.set(-125, 92, -250); G.add(moon);
  const moonM = new THREE.MeshBasicMaterial({ color: '#fbf8ea', transparent: true, opacity: 0, fog: false, toneMapped: false, side: THREE.DoubleSide });
  { const sh = new THREE.Shape(); sh.absarc(0, 0, 16, -PI / 2, PI / 2, false); sh.closePath(); moon.add(new THREE.Mesh(new THREE.ShapeGeometry(sh, 40), moonM)); }
  const moonGlow = glowSprite(moon, 0, 0, 0, 80, '#cfdcff', 0, GLOW); moon.lookAt(0, 20, 0);
  // the dawn sun: a white disc and glow low in the east-north-east, up from 280.44
  const sunG = new THREE.Group(); G.add(sunG);
  const sunDisc = glowSprite(sunG, 0, 0, 0, 30, '#fffdf6', 0, GLOW), sunHalo = glowSprite(sunG, 0, 0, 0, 120, '#ffe6ee', 0, GLOW);
  // thin soft clouds, kept away from the Star's sky above the stable
  const puffM = new THREE.SpriteMaterial({ map: TEX.puffTex(), transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0.5, color: '#b9c9ee' });
  const clouds = new THREE.Group(); G.add(clouds); const cloudList = [];
  for (const [az, el, n, sz] of [[200, 0.2, 3, 38], [330, 0.27, 2, 30], [95, 0.17, 3, 34], [265, 0.34, 2, 26]]) {
    const cg = new THREE.Group(); clouds.add(cg); const a = rad(az); const rr = 300, y = rr * el;
    for (let k = 0; k < n; k++) { const s = new THREE.Sprite(puffM); s.position.set((k - n / 2) * sz * 0.8, (k % 2) * 3, (R() - 0.5) * 8); s.scale.set(sz * (1.3 + R() * 0.5), sz * 0.45, 1); cg.add(s); }
    cg.position.set(cos(a) * rr, y, sin(a) * rr); cg.lookAt(0, y, 0); cloudList.push({ g: cg, x: cg.position.x, z: cg.position.z, a });
  }

  // the Star of Bethlehem (one bright sprite in open sky over the stable)
  const star = new THREE.Group(); star.position.copy(STAR); star.name = 'manger61_star'; G.add(star);
  const raysS = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.raysTex(), color: '#fff8e8', transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, opacity: 0, fog: false, toneMapped: false }));
  const haloS = glowSprite(star, 0, 0, 0, 4.5, '#cfdcff', 0, GLOW), coreS = glowSprite(star, 0, 0, 0, 1.6, '#fffdf2', 0, GLOW); star.add(raysS);

  // the beam from 233.66: a soft near-white cone onto the stable roof and the yard, two light pools
  const beamU = { op: { value: 0 } };
  const A = STAR.clone().add(V(0, -0.3, 0)), B = V(0, 0.05, -1.4), dir = A.clone().sub(B); const len = dir.length();
  // v2-light (user 17 Dec item 7 "avoid overpowering light beams"): the cone's foot 3.6 -> 2.3 m, its alpha x0.5 -> x0.16 (shader), the pools .5 -> .14,
  // and it eases out over 246.5-249.5 (was 70 % on until 262-268): a faint silver thread from the Star, not a searchlight (before: shots 60 and 65)
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 2.3, len, 36, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, uniforms: beamU,
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = uv.y; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float op; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 2.4) * op * smoothstep(0.0, 0.5, vY) * (0.35 + 0.65 * vY); gl_FragColor = vec4(0.93, 0.96, 1.0, a * 0.16); }' }));
  beam.position.copy(B).addScaledVector(dir, 0.5); beam.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); beam.visible = false; beam.frustumCulled = false; beam.name = 'manger61_beam'; G.add(beam);
  const poolM = new THREE.MeshBasicMaterial({ map: GLOW, color: '#eaf1ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
  const yardPool = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), poolM); yardPool.rotation.x = -PI / 2; yardPool.position.set(0, 0.035, -1.2); yardPool.visible = false; G.add(yardPool);
  const nrm = V(0, cos(SL), sin(SL));
  const roofPool = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 2.8), poolM); roofPool.quaternion.setFromUnitVectors(V(0, 0, 1), nrm.clone()); roofPool.position.set(0, 3.0 + 0.2 * cos(SL) + 0.01, -4.6 + 0.2 * sin(SL)); roofPool.visible = false; G.add(roofPool);

  // sparkles in ONE Points: 3 bursts x 22 at the Star (33.5 / 102.56 / 168.16), 40 beam-drift motes in the yard volume (233.66-252), 60 dawn motes above face height (273-289)
  const NB = 66, ND = 40, NM = 60, NSP = NB + ND + NM; const spPos = new Float32Array(NSP * 3), spCol = new Float32Array(NSP * 3);
  const burstDir = Array.from({ length: 22 }, () => { const a = R() * PI * 2, h = R() * 1.6 - 0.6; const rr = sqrt(1 - min(1, h * h)); return { d: V(cos(a) * rr, h * 0.8, sin(a) * rr).normalize(), sp: 0.7 + R() * 0.6 }; });
  const drift = Array.from({ length: ND }, () => ({ x: (R() - 0.5) * 5.2, z: -1.4 + (R() - 0.5) * 3.6, u: R(), ph: R() * 20, sp: 1 + R() * 2 }));
  const motes = Array.from({ length: NM }, (_, i) => ({ x: -5 + R() * 10, z: -3 + R() * 5, y0: 1.7 + R() * 2.8, ph: R() * 20, ph2: R() * 20, pink: i % 3 === 0 }));
  const spGeo = new THREE.BufferGeometry(); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3)); spGeo.setAttribute('color', new THREE.BufferAttribute(spCol, 3));
  const sparkles = new THREE.Points(spGeo, new THREE.PointsMaterial({ map: GLOW, size: 0.2, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true, fog: false })); sparkles.frustumCulled = false; sparkles.visible = false; sparkles.name = 'manger61_sparkles'; G.add(sparkles);
  const pink = col('#FBD6E2');

  const sunPos = V(0, 0, 0); const sunBase = V(0.93, 0, -0.37).normalize();
  const state = { sky: null };
  function update(t) {
    const sk = skyAt(t); state.sky = sk;
    skyU.top.value.copy(sk.top); skyU.mid.value.copy(sk.mid); skyU.hor.value.copy(sk.horizon); skyU.aqua.value.copy(sk.aqua); skyU.aquaK.value = sk.aquaK; skyU.west.value = sk.west; skyU.east.value = sk.east;
    starU.op.value = sk.stars * 0.9; starU.time.value = t; moonM.opacity = 0.92 * sk.moon; moonGlow.material.opacity = 0.28 * sk.moon;
    // sun: rises from 280.44 (elevation 2 -> 8 deg) in the east-north-east
    const su = up(t, CUES.sun, 3.0); const el = rad(2 + 6 * smooth((t - CUES.sun) / (288.92 - CUES.sun))); sunPos.set(sunBase.x * cos(el), sin(el), sunBase.z * cos(el)).normalize(); sunG.position.copy(sunPos).multiplyScalar(300); sunG.lookAt(0, 0, 0);
    skyU.sunDir.value.copy(sunPos); skyU.sunK.value = su; sunDisc.material.opacity = 0.95 * su; sunHalo.material.opacity = 0.35 * su; sunG.visible = su > 0.001;
    cloudList.forEach((c, i) => { const d = t * (0.06 + i * 0.015); c.g.position.set(c.x - sin(c.a) * d, c.g.position.y, c.z + cos(c.a) * d); }); puffM.opacity = 0.34 + 0.16 * sk.moon * 0.5;
    // the Star: faint at first, blazes at 33.5 (pop, steady breath), rays brighten at 168.16, morning star in the dawn
    const k = starK(t); const blaze = clamp((min(k, 1) - 0.25) / 0.75); const over = max(0, k - 1) / 0.15; const pop = sin(PI * clamp((t - CUES.starBlaze) / 1.2)); const bm = up(t, CUES.beam, 2.0); const breath = sin(t * 1.7) * 0.5 + 0.5;
    const burst = Math.max(0, ...CUES.burst.map((b) => sin(PI * clamp((t - b) / 1.5))));
    raysS.material.opacity = 0.2 + 0.8 * blaze * (0.9 + 0.1 * breath); raysS.scale.setScalar(2.2 + 7.8 * blaze * (1 + 0.1 * over * 1.5) + 2.0 * pop + 1.2 * bm * (1 - up(t, CUES.dawnBegin, 5)) + 1.6 * burst + 0.25 * breath * blaze);
    haloS.material.opacity = 0.25 + 0.5 * blaze; haloS.scale.setScalar(2.2 + 3.2 * blaze + 0.6 * bm + 0.5 * pop); // v2-light: the beam swells the Star's rays +1.2 (was +3.0) and halo +0.6 (was +1.4) coreS.material.opacity = 0.7 + 0.3 * blaze; coreS.scale.setScalar(0.7 + 1.1 * blaze + 0.5 * pop + 0.5 * burst + 0.12 * over);
    // beam, pools (233.66 on, ease out into the dawn)
    const bk = bm * (1 - up(t, 246.5, 3)); beam.visible = bk > 0.001; beamU.op.value = bk; poolM.opacity = 0.14 * bk; // v2-light yardPool.visible = roofPool.visible = bk > 0.001;
    // sparkles
    let any = false; spCol.fill(0);
    CUES.burst.forEach((tb, bi) => { const tau = t - tb; if (tau < 0 || tau > 1.6) return; any = true; const fade = sin(PI * clamp(tau / 1.6)) ** 0.7;
      for (let i = 0; i < 22; i++) { const b = burstDir[i]; const r = 2.8 * (1 - Math.exp(-tau * 2.2)) * b.sp + 0.15; const o = (bi * 22 + i) * 3; spPos[o] = STAR.x + b.d.x * r; spPos[o + 1] = STAR.y + b.d.y * r; spPos[o + 2] = STAR.z + b.d.z * r; const tw = fade * (0.6 + 0.4 * sin(t * 9 + i)); spCol[o] = spCol[o + 1] = spCol[o + 2] = tw; } });
    const dk = up(t, CUES.beam, 1.0) * (1 - up(t, CUES.beamEnd - 2, 2));
    if (dk > 0.001) { any = true; for (let i = 0; i < ND; i++) { const s = drift[i]; const u = (s.u + (t - CUES.beam) * 0.04 * s.sp) % 1; const o = (NB + i) * 3; spPos[o] = s.x + sin(t * 0.3 + s.ph) * 0.2; spPos[o + 1] = 0.4 + (1 - u) * 3.4; spPos[o + 2] = s.z + cos(t * 0.27 + s.ph) * 0.2;
        const tw = max(0, sin(t * s.sp * 2 + s.ph)) ** 3 * dk * (u < 0.1 ? u * 10 : 1) * (u > 0.9 ? (1 - u) * 10 : 1); spCol[o] = spCol[o + 1] = spCol[o + 2] = tw; } }
    const mk = up(t, 273.0, 4) * (1 - up(t, 288.0, 0.9)); // dawn motes: white and pale pink, y >= 1.7 m (above the faces' band)
    if (mk > 0.001) { any = true; for (let i = 0; i < NM; i++) { const s = motes[i]; const o = (NB + ND + i) * 3; const fall = ((t - 273) * 0.08 + s.ph * 0.05) % 3.0; spPos[o] = s.x + sin(t * 0.21 + s.ph) * 0.6; spPos[o + 1] = s.y0 + 0.4 - fall; spPos[o + 2] = s.z + cos(t * 0.17 + s.ph2) * 0.5; if (spPos[o + 1] < 1.7) spPos[o + 1] += 3.0;
        const tw = mk * (0.45 + 0.4 * sin(t * 1.3 + s.ph)); const c = s.pink ? pink : col('#ffffff'); spCol[o] = c.r * tw; spCol[o + 1] = c.g * tw; spCol[o + 2] = c.b * tw; } }
    sparkles.visible = any; if (any) { spGeo.attributes.position.needsUpdate = true; spGeo.attributes.color.needsUpdate = true; }
  }
  update(0);
  return { dome, stars, moon, sun: sunG, clouds, star, beam, sparkles, skyAt, starK, update, uniforms: skyU, STAR, get state() { return state.sky; } };
}
