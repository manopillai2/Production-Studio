// Episode 65 "O Holy Night" (Star Hill): the sky (PLAN.md 2.9 "Sky objects" / 2.16, PLAN-C 2.5-2.7). Dome, star and ray patterns copied from Twinkle64Sky.js (never edited);
// the angel ribbons, the beam shaft and the dawn band are new. States: K1 deep luminous blue (0-41.44), K2 star-lit (41.44-), K3 ribbons (72.5-114, 259.6-306), K4 dawn (262.96-310).
// Everything is a pure function of song time. Metres, y up, +x east, +z south; north is -z.
import { THREE, TEX, V, col, clamp, smooth, up, rad, rnd, glowSprite } from './Holy65Tex.js';

const { PI, sin, cos, sqrt, max, min } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const bump = (t, a, b, e = 1.0) => smooth((t - a) / e) * (1 - smooth((t - b) / e));

/** the Star of Bethlehem, PLAN.md 2.9 (world position; about 33 deg up and due north from the terrace) */
export const STAR = V(3.0, 53.0, -80.0);
export const starDir = STAR.clone().normalize();
/** azimuth (deg from north, + east) and elevation at R metres */
export const skyDir = (az, el, R = 150) => V(sin(rad(az)) * cos(rad(el)) * R, sin(rad(el)) * R, -cos(rad(az)) * cos(rad(el)) * R);

export const CUES = {
  brightly: [14.02, 17.08], stars: 15.9, appear: 41.44, morn: [58.8, 62.4], ribbons1: [72.48, 76.46, 110, 114], christ: 262.96, ribbons2: [259.6, 262.96, 282.4, 296, 306],
  dawn: [282.38, 296], lilac: 237, starsOut: [262.96, 272], settle: 291,
};

const S = (t, top, mid, hor, stars) => ({ t, top: col(top), mid: col(mid), hor: col(hor), stars });
const K = [
  S(0, '#5260B4', '#6470BE', '#8088C2', 0.85), S(41.44, '#5260B4', '#6470BE', '#8088C2', 0.85),           // K1 deep luminous blue (luma >= 80 everywhere, PLAN 2.16)
  S(42.6, '#5868BC', '#6E7EC8', '#929CD2', 0.95), S(58.8, '#5868BC', '#6E7EC8', '#929CD2', 0.95),           // K2 star-lit, cooler silver
  S(62.4, '#5A6ABE', '#7282CA', '#A2AEDC', 0.95), S(209, '#5A6ABE', '#7282CA', '#A2AEDC', 0.95),
  S(212, '#5664B2', '#6C76BC', '#8890C6', 0.95), S(237, '#5664B2', '#6C76BC', '#8890C6', 0.95),            // V3a soft navy-violet
  S(259, '#5E6CB8', '#7A82C4', '#9A9CD0', 0.85), S(262.7, '#5E6CB8', '#7A82C4', '#9A9CD0', 0.8),           // lilac horizon creeps in from 237
  S(263.4, '#6E84CA', '#8EA2DA', '#C6CCEC', 0.45), S(282.4, '#7E98D6', '#A0B8E4', '#D8DEF4', 0.0),         // "Christ is the Lord": the dawn step
  S(296, '#9DB8E8', '#B9D0F2', '#EEF1FA', 0.0), S(320, '#9DB8E8', '#B9D0F2', '#EEF1FA', 0.0),
];
export function skyAt(t) {
  let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++;
  const a = K[i], b = K[i + 1]; const u = smooth((t - a.t) / (b.t - a.t)); const mix = (k) => a[k].clone().lerp(b[k], u);
  return { top: mix('top'), mid: mix('mid'), horizon: mix('hor'), stars: lerp(a.stars, b.stars, u), dawn: dawnK(t), valley: valleyK(t), halo: haloSkyK(t) };
}
/** star strength: 30 % until "appeared", full in 0.8 s, "brightly" x1.25, the glory flare on "Christ is the Lord", a softer star after 291 (it stays to the end: PLAN R16) */
export function starK(t) {
  let k = 0.30 * (1 + 0.25 * bump(t, CUES.brightly[0], CUES.brightly[1], 1.0));
  k += 0.70 * up(t, CUES.appear, 0.8) + 0.40 * up(t, CUES.appear, 0.8) * (1 - up(t, 43.0, 3.0));
  k += 0.55 * bump(t, CUES.christ - 0.2, CUES.christ + 3.0, 0.8) + 0.10 * up(t, CUES.christ, 0.8) - 0.30 * up(t, CUES.settle, 6);
  return k * (1 + 0.04 * sin(t * 1.55)); // calm twinkle (rate 0.5 of a normal star)
}
/** angel ribbons: CH1 (fade in 72.5, full on "angel", out by 114), CH3 from 259.6, brightest 282.4, fade 296-306 */
export function ribbonK(t) {
  const a = up(t, CUES.ribbons1[0], CUES.ribbons1[1] - CUES.ribbons1[0]) * (1 - up(t, CUES.ribbons1[2], CUES.ribbons1[3] - CUES.ribbons1[2]));
  const [s, f, peak, o0, o1] = CUES.ribbons2;
  const b = (0.45 * up(t, s, 1.5) + 0.40 * up(t, f, 1.0) + 0.15 * up(t, peak - 8, 8)) * (1 - up(t, o0, o1 - o0));
  return max(a * 0.9, b);
}
/** the wider southern sweep, only for the glory */
export const domeRibbonK = (t) => up(t, CUES.christ, 1.2) * (1 - up(t, CUES.ribbons2[3], CUES.ribbons2[4] - CUES.ribbons2[3]));
export const dawnK = (t) => up(t, CUES.dawn[0], CUES.dawn[1] - CUES.dawn[0]);
/** "new morn" glow over the valley (58.8-62.4), settles to a third by 72 */
export const valleyK = (t) => up(t, CUES.morn[0], CUES.morn[1] - CUES.morn[0]) * (1 - 0.6 * up(t, 66, 8));
const haloSkyK = (t) => up(t, CUES.appear, 1.0) * (0.7 + 0.3 * up(t, 64.88, 4)) * (1 - 0.6 * up(t, 263, 20));
/** starfield boost: +30 % on "stars" (15.9) */
export const starBoost = (t) => 1 + 0.3 * up(t, CUES.stars, 0.6) * (1 - up(t, 26, 6));
/** beam B1: from 41.44, brighter on "light" 114.64 and at the glory */
export const beamK = (t) => up(t, CUES.appear, 1.0) * (1 + 0.5 * bump(t, 114.64, 118, 0.6) + 0.5 * bump(t, CUES.christ, CUES.christ + 6, 0.8)) * (1 - 0.6 * up(t, 270, 20));

// ------------------------------------------------------------------ builders
function buildDome(G) {
  const U = { top: { value: col('#5260B4') }, mid: { value: col('#6470BE') }, hor: { value: col('#8088C2') }, dawnK: { value: 0 }, valK: { value: 0 }, haloK: { value: 0 }, starDir: { value: starDir.clone() }, dawnDir: { value: V(sin(rad(65)), 0, -cos(rad(65))) } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 28), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform float dawnK; uniform float valK; uniform float haloK; uniform vec3 starDir; uniform vec3 dawnDir; varying vec3 vP;'
      + ' void main(){ vec3 n = normalize(vP); float h = max(n.y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h)); c = mix(c, top, smoothstep(0.2, 0.7, h));'
      + ' float sd = max(dot(n, starDir), 0.0); c = mix(c, vec3(0.78, 0.84, 1.0), clamp((pow(sd, 40.0) * 0.45 + pow(sd, 8.0) * 0.14) * haloK, 0.0, 0.6));'
      + ' float nn = max(dot(normalize(vec2(n.x, n.z)), vec2(0.2, -0.98)), 0.0); c = mix(c, vec3(0.86, 0.89, 0.98), clamp(pow(nn, 2.0) * exp(-pow((h - 0.05) / 0.09, 2.0)) * valK * 0.55, 0.0, 0.6));'
      + ' float dw = pow(max(dot(normalize(vec2(n.x, n.z)), dawnDir.xz), 0.0), 2.5);'
      + ' c = mix(c, vec3(0.945, 0.863, 0.902), clamp(dw * exp(-pow((h - 0.12) / 0.09, 2.0)) * dawnK, 0.0, 0.85));'
      + ' c = mix(c, vec3(0.975, 0.935, 0.825), clamp(dw * exp(-pow(h / 0.07, 2.0)) * dawnK, 0.0, 0.9));'
      + ' gl_FragColor = vec4(c, 1.0); }' }));
  dome.renderOrder = -10; dome.frustumCulled = false; dome.name = 'holy65_sky'; G.add(dome);
  return { dome, U };
}

/** screen-space star points, sized by the height of the buffer being drawn (ep 55 4K lesson) */
function buildStars(G, R, N = 2800) {
  const pos = new Float32Array(N * 3), a = new Float32Array(N * 3); // a: size (px at 720 high), phase, rate
  for (let i = 0; i < N; i++) {
    const az = R() * 360, h = 0.05 + R() ** 1.2 * 0.93; const rr = sqrt(1 - h * h); pos.set([sin(rad(az)) * rr * 330, h * 330, -cos(rad(az)) * rr * 330], i * 3);
    const big = i % 31 === 0; let size = big ? 5.0 + R() * 2.0 : 1.6 + R() * 2.0; let rate = 0.9 + R() * 2.0;
    const d = V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).normalize(); if (d.dot(starDir) > 0.975) { size *= 0.5; rate *= 0.4; } // the named star stands alone
    a.set([size, R() * 20, rate], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(a, 3));
  const U = { op: { value: 0 }, time: { value: 0 }, hk: { value: 1 } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: 'attribute vec3 aS; uniform float time; uniform float op; uniform float hk; varying float vA; void main(){ vA = op * (0.78 + 0.22 * sin(time * aS.z + aS.y)); gl_PointSize = aS.x * hk; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying float vA; void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p); float core = smoothstep(0.5, 0.1, d); gl_FragColor = vec4(1.0, 0.99, 0.95, clamp(vA * core, 0.0, 1.0)); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.name = 'holy65_stars'; pts.renderOrder = -8; const size = new THREE.Vector2();
  pts.onBeforeRender = (r) => { const rt = r.getRenderTarget(); U.hk.value = max(0.35, (rt ? rt.height : r.getDrawingBufferSize(size).y) / 720); };
  G.add(pts); return { pts, U, count: N };
}

/** one translucent flowing band: azimuth a0..a1, centre elevation e0 +- amp, width w (deg) */
function ribbonMat(U) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, uniforms: U,
    vertexShader: 'uniform float time; uniform float a0; uniform float a1; uniform float e0; uniform float amp; uniform float wd; uniform float ph; uniform float dist; varying vec2 vU;'
      + ' void main(){ vU = uv; float az = radians(mix(a0, a1, uv.x)); float el = e0 + amp * sin(uv.x * 7.0 + ph + time * 0.08) + 2.2 * sin(uv.x * 17.0 - time * 0.1 + ph * 2.0);'
      + ' el += (uv.y - 0.5) * wd * (0.65 + 0.35 * sin(uv.x * 11.0 + ph + time * 0.06)); el = radians(el); vec3 p = vec3(sin(az) * cos(el), sin(el), -cos(az) * cos(el)) * dist;'
      + ' gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform float time; uniform float k; uniform vec3 edge; uniform float ph; varying vec2 vU;'
      + ' void main(){ float x = sin(3.14159265 * vU.y); float ends = smoothstep(0.0, 0.18, vU.x) * smoothstep(1.0, 0.82, vU.x); vec3 c = mix(edge, vec3(1.0, 0.965, 0.87), pow(x, 3.0));'
      + ' float fold = 0.72 + 0.28 * sin(vU.x * 46.0 + ph + time * 0.5) * sin(vU.x * 13.0 - time * 0.2); gl_FragColor = vec4(c, clamp(k * 0.42 * pow(x, 1.5) * ends * fold, 0.0, 0.6)); }' });
}
const EDGE = ['#F2C4D8', '#BFEBD6', '#C2DCFA'];
function buildRibbons(G) {
  const geo = new THREE.PlaneGeometry(1, 1, 96, 6); const list = [];
  //        a0    a1   e0  amp  wd  dist  group (0: north, both choruses; 1: the southern sweep of the glory)
  const SPEC = [[-85, 5, 30, 4, 7, 150, 0], [-55, 50, 40, 5, 9, 158, 0], [-10, 85, 29, 4, 7, 152, 0], [-70, 30, 50, 5, 8, 164, 0], [0, 75, 47, 6, 8, 170, 0], [-35, 45, 58, 4, 6, 176, 0],
    [70, 175, 36, 5, 9, 160, 1], [130, 245, 46, 6, 10, 166, 1], [195, 290, 32, 4, 8, 154, 1], [110, 250, 62, 5, 8, 172, 1]];
  SPEC.forEach(([a0, a1, e0, amp, wd, dist, grp], i) => {
    const U = { time: { value: 0 }, k: { value: 0 }, a0: { value: a0 }, a1: { value: a1 }, e0: { value: e0 }, amp: { value: amp }, wd: { value: wd }, ph: { value: i * 1.7 }, dist: { value: dist }, edge: { value: col(EDGE[i % 3]) } };
    const m = new THREE.Mesh(geo, ribbonMat(U)); m.frustumCulled = false; m.renderOrder = -6; m.visible = false; m.name = `holy65_ribbon${i}`; G.add(m); list.push({ m, U, grp });
  });
  return list;
}

/** beam B1: a soft shaft from the star over the crest to the terrace; faint, never over faces (fades out below 2 m) */
function buildBeam(G) {
  const end = V(2.6, 0.0, -2.2); const d = STAR.clone().sub(end); const L = d.length();
  const geo = new THREE.CylinderGeometry(0.5, 3.6, L, 40, 1, true);
  const U = { k: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; varying float vU; void main(){ vU = uv.y; vec4 w = modelMatrix * vec4(position,1.0); vY = w.y; vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float k; varying vec3 vN; varying vec3 vV; varying float vY; varying float vU; void main(){ float soft = pow(abs(dot(normalize(vN), normalize(vV))), 3.0); float a = k * 0.11 * soft * smoothstep(1.8, 9.0, vY) * (1.0 - smoothstep(0.85, 1.0, vU)); gl_FragColor = vec4(0.93, 0.95, 1.0, a); }' });
  const m = new THREE.Mesh(geo, mat); m.position.copy(end).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.frustumCulled = false; m.renderOrder = 3; m.name = 'holy65_beam'; m.visible = false; m.userData.noCollide = true; G.add(m);
  return { m, U };
}

export function buildSky(G, R = rnd(65)) {
  const GLOW = TEX.glowTex();
  const { dome, U } = buildDome(G); const stars = buildStars(G, R); const ribbons = buildRibbons(G); const beam = buildBeam(G);
  const star = new THREE.Group(); star.position.copy(STAR); star.name = 'holy65_star'; G.add(star);
  const rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.raysTex(), color: '#F6F4FF', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false, toneMapped: false })); rays.renderOrder = 4; star.add(rays);
  const glow = glowSprite(star, 0, 0, 0, 11, '#E4ECFF', 0, GLOW), core = glowSprite(star, 0, 0, 0, 3.2, '#FFF6E8', 1, GLOW), pin = glowSprite(star, 0, 0, 0, 1.6, '#FFFFFF', 1, GLOW);
  for (const s of [glow, core, pin]) s.renderOrder = 5;
  const state = { sky: null };
  function update(t) {
    const sk = skyAt(t); state.sky = sk;
    U.top.value.copy(sk.top); U.mid.value.copy(sk.mid); U.hor.value.copy(sk.horizon); U.dawnK.value = sk.dawn; U.valK.value = sk.valley; U.haloK.value = sk.halo;
    stars.U.op.value = min(1, sk.stars * starBoost(t)); stars.U.time.value = t; stars.pts.visible = sk.stars > 0.01;
    const k = starK(t); const kk = clamp((k - 0.3) / 0.7); const over = max(0, k - 1);
    rays.material.opacity = clamp(0.06 + 0.86 * kk); rays.scale.setScalar(6 + 20 * kk + 16 * over);
    glow.material.opacity = 0.22 + 0.5 * kk; glow.scale.setScalar(11 * (0.6 + 0.4 * k));
    core.material.opacity = 0.6 + 0.4 * kk; core.scale.setScalar(3.2 * (0.65 + 0.35 * k));
    pin.material.opacity = 0.7 + 0.3 * kk; pin.scale.setScalar(1.6 * (0.7 + 0.3 * k));
    const r = ribbonK(t), rs = domeRibbonK(t);
    for (const b of ribbons) { const v = b.grp ? rs * r : r; b.U.k.value = v; b.U.time.value = t; b.m.visible = v > 0.005; }
    const bk = beamK(t); beam.U.k.value = bk; beam.m.visible = bk > 0.005;
  }
  update(0);
  return { dome, stars: stars.pts, starCount: stars.count, star, beam: beam.m, ribbons: ribbons.map((r) => r.m), update, uniforms: U, STAR, starPos: STAR, starDir, skyDir, skyAt, starK, ribbonK, dawnK, beamK, valleyK, get state() { return state.sky; } };
}
