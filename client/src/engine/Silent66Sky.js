// Episode 66 "Silent Night": the sky (PLAN-C 2.6 presets N0..N9). The dome, field stars, the angels' radial lift, the dawn band and the morning pearl; the one large star at a
// fixed world position over the shelter; soft heaven light ribbons beyond the ridge; heaven sparkles over the camp; manger twinkles. Patterns copied from Twinkle64V2Sky.js
// (never edited). Everything is a pure function of song time (update(t)). Metres, y up.
import { THREE, TEX, V, col, clamp, smooth, rnd, glowSprite } from './Silent66Tex.js';
import { lit } from './Silent66Lights.js';

const { PI, sin, cos, sqrt, max, min } = Math;
export const STAR_POS = [-30, 18, 4];
export const HEAVEN_DIR = [1, 0.52, -0.06]; // from the camp toward the angel area (east ridge, high)

// [t, top, mid, horizon, star-field count]
const S = (t, top, mid, hor, field) => ({ t, top: col(top), mid: col(mid), hor: col(hor), field });
const NF = 3200; const NIGHT = ['#0E1440', '#1B2563', '#33407C'], CAMP = ['#0E1440', '#1B2563', '#3A3A80'];
const K = [
  S(0, ...NIGHT, NF), S(48.44, ...NIGHT, NF), // N0 / N1
  S(51.5, ...CAMP, NF), S(104.5, ...CAMP, NF), // N2 / N4
  S(106.74, ...NIGHT, NF), S(124.18, ...NIGHT, NF), // N5 / N6 (the dawn starts from here)
  S(131.14, '#6A7AD4', '#9AA6E6', '#B9C4EE', 2000), S(135.44, '#7486D8', '#A8B4EA', '#D8DCF4', 1200), // N7 / N8
  S(140, '#8FA6E6', '#C4CCF0', '#EAF0F8', 600), S(149.92, '#8FA6E6', '#C4CCF0', '#EAF0F8', 600), // N9
];
/** dome state at song time t */
export function skyAt(t) {
  let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++;
  const a = K[i], b = K[i + 1]; const u = smooth((t - a.t) / (b.t - a.t)); const m = (k) => a[k].clone().lerp(b[k], u);
  return { top: m('top'), mid: m('mid'), horizon: m('hor'), field: Math.round(a.field + (b.field - a.field) * u), stars: lit('stars', t), lift: lit('heavenLift', t), dawn: lit('dawn', t), morning: lit('morning', t), star: lit('star', t) };
}

const DOME_FS = `uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform float lift; uniform vec3 hDir; uniform float dawn; uniform float morning; varying vec3 vP;
void main(){ vec3 n = normalize(vP); float h = max(n.y, 0.0);
  vec3 c = mix(hor, mid, smoothstep(0.0, 0.24, h)); c = mix(c, top, smoothstep(0.08, 0.55, h));
  if (n.y < 0.0) c = mix(hor, hor * 0.82, clamp(-n.y * 4.0, 0.0, 1.0));
  // heaven opens: a soft radial patch, pale-rose edge, periwinkle field, a small silver core
  float a = acos(clamp(dot(n, hDir), -1.0, 1.0));
  c = mix(c, vec3(0.896, 0.651, 0.761), exp(-pow(a / 0.62, 2.0)) * lift * 0.55);
  c = mix(c, vec3(0.270, 0.323, 0.791), exp(-pow(a / 0.40, 2.0)) * lift * 0.8);
  c = mix(c, vec3(0.888, 0.905, 1.0), exp(-pow(a / 0.15, 2.0)) * lift);
  // dawn to the east (+x): pale gold-white at the horizon, pink over aqua, no sun disc
  float east = smoothstep(-0.2, 0.85, dot(normalize(vec2(n.x, n.z)), vec2(1.0, 0.0)));
  float k = dawn * (0.25 + 0.75 * east);
  c = mix(c, vec3(0.552, 0.791, 0.863), exp(-pow((h - 0.13) / 0.07, 2.0)) * k * 0.9);
  c = mix(c, vec3(0.913, 0.591, 0.708), exp(-pow((h - 0.065) / 0.045, 2.0)) * k);
  c = mix(c, vec3(0.982, 0.913, 0.768), exp(-pow(h / 0.035, 2.0)) * k);
  c = mix(c, mix(vec3(0.888, 0.745, 0.823), vec3(0.823, 0.871, 0.939), smoothstep(0.0, 0.18, h)), morning * exp(-pow(h / 0.22, 2.0)) * 0.75);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

const STAR_VS = 'attribute float aSize; attribute float aBr; attribute float aPh; varying float vA; uniform float uPx; uniform float uTime; uniform float uOp;'
  + ' void main(){ float tw = 0.8 + 0.2 * sin(uTime * (0.9 + fract(aPh) * 2.0) + aPh); vA = uOp * aBr * tw; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aSize * uPx; }';
const STAR_FS = 'varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = 1.0 - smoothstep(0.4, 1.0, r); gl_FragColor = vec4(vec3(1.0, 0.985, 0.95) * a * vA, 1.0); }';
// field stars carry a tint (6 % pale gold, rose or aqua)
const FIELD_VS = STAR_VS.replace('varying float vA;', 'attribute vec3 aTint; varying vec3 vC; varying float vA;').replace('vA = uOp', 'vC = aTint; vA = uOp');
const FIELD_FS = 'varying float vA; varying vec3 vC; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = 1.0 - smoothstep(0.4, 1.0, r); gl_FragColor = vec4(vC * a * vA, 1.0); }';
export const MOON_DIR = [-0.35, 0.45, -0.82];
const pxScale = (renderer) => { const rt = renderer.getRenderTarget(); return (rt ? rt.height : renderer.domElement.height) / 360; };

export function buildSky(G, R = rnd(6601)) {
  const GLOW = TEX.glowTex();
  const SG = new THREE.Group(); SG.name = 'silent66_sky'; G.add(SG);
  const U = { top: { value: col('#3F4FB0') }, mid: { value: col('#5C68C4') }, hor: { value: col('#8C93D8') }, lift: { value: 0 }, hDir: { value: V(...HEAVEN_DIR).normalize() }, dawn: { value: 0 }, morning: { value: 0 } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 28), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: DOME_FS }));
  dome.renderOrder = -10; dome.frustumCulled = false; dome.name = 'silent66_dome'; SG.add(dome);
  dome.onBeforeRender = (renderer, scene, camera) => { SG.position.copy(camera.position); SG.updateMatrixWorld(true); dome.userData.moonFor?.(camera); };

  // field stars: sizes in pixels of a 360-line frame
  const g = new THREE.BufferGeometry(); const pos = new Float32Array(NF * 3), size = new Float32Array(NF), br = new Float32Array(NF), ph = new Float32Array(NF);
  for (let i = 0; i < NF; i++) { const az = R() * PI * 2, el = (4 + 68 * R() ** 1.2) * PI / 180; pos.set([cos(az) * cos(el) * 320, sin(el) * 320, sin(az) * cos(el) * 320], i * 3); size[i] = 1.7 + R() * 1.3 + (R() < 0.04 ? 2.0 : 0); br[i] = 0.6 + R() * 0.4; ph[i] = R() * 20; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); g.setAttribute('aBr', new THREE.BufferAttribute(br, 1)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
  const tint = new Float32Array(NF * 3); const RT = rnd(6602); for (let i = 0; i < NF; i++) { const c = RT() < 0.06 ? ['#FFE3A0', '#FFC2DA', '#BDF0FF'][Math.floor(RT() * 3)] : '#FFFBF2'; const k = new THREE.Color(c); tint.set([k.r, k.g, k.b], i * 3); } g.setAttribute('aTint', new THREE.BufferAttribute(tint, 3));
  const su = { uPx: { value: 1 }, uTime: { value: 0 }, uOp: { value: 1 } };
  const stars = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, uniforms: su, vertexShader: FIELD_VS, fragmentShader: FIELD_FS }));
  stars.frustumCulled = false; stars.name = 'silent66_fieldStars'; stars.renderOrder = -9; stars.onBeforeRender = (r) => { su.uPx.value = pxScale(r); }; SG.add(stars);

  // the moon: camera-following (in SG), disc 8 m at 150 m with a glow 3 x its size; fades out if the Star is in the same frame
  const moonTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#F3F0DE'; x.beginPath(); x.arc(128, 128, 124, 0, PI * 2); x.fill(); x.fillStyle = 'rgba(170,170,200,0.18)'; for (const [mx, my, mr] of [[92, 96, 26], [156, 144, 34], [112, 176, 16], [170, 80, 14]]) { x.beginPath(); x.arc(mx, my, mr, 0, PI * 2); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const moonAt = V(...MOON_DIR).normalize().multiplyScalar(150);
  const moonGlow = glowSprite(SG, moonAt.x, moonAt.y, moonAt.z, 24, '#9DB0FF', 0.25, GLOW);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, transparent: true, depthWrite: false, fog: false, toneMapped: false })); moon.position.copy(moonAt); moon.scale.setScalar(8); moon.name = 'silent66_moon'; SG.add(moon);
  moon.renderOrder = -8; moonGlow.renderOrder = -8.5; for (const sp of [moon, moonGlow]) { sp.userData.noCollide = true; sp.frustumCulled = false; }
  let moonK = 1; const q = new THREE.Vector3();
  const starShare = (camera) => { q.set(...STAR_POS).project(camera); if (q.z > 1) return 0; return 1 - clamp((max(Math.abs(q.x), Math.abs(q.y)) - 1) / 0.25); };
  dome.userData.moonFor = (camera) => { const k = moonK * (1 - starShare(camera)); moon.material.opacity = k; moonGlow.material.opacity = 0.25 * k; };

  // the star: world-fixed (not in the camera-following group)
  const star = new THREE.Group(); star.name = 'silent66_star'; star.position.set(...STAR_POS); G.add(star);
  const rays = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.raysTex(), color: '#FFFDF6', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false })); star.add(rays);
  const halo = glowSprite(star, 0, 0, 0, 2.4, '#E4ECFF', 0.4, GLOW), core = glowSprite(star, 0, 0, 0, 1.3, '#FFFFFF', 0.9, GLOW);
  for (const sp of [rays, halo, core]) sp.userData.noCollide = true;

  // heaven light ribbons: far behind the ridge (x 24..29), bottom edge above y 8 so no person is ever behind them or inside them
  const ribbonTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); const gx = x.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.5, 'rgba(255,255,255,1)'); gx.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gx; x.fillRect(0, 0, 64, 256); x.globalCompositeOperation = 'destination-in'; const gy = x.createLinearGradient(0, 0, 0, 256); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.35, 'rgba(0,0,0,1)'); gy.addColorStop(0.75, 'rgba(0,0,0,0.6)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gy; x.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c); })();
  const ribbons = [];
  ['#FF9AD5', '#9AD8FF', '#FFE38A', '#B9A2FF', '#9AF2C8', '#FF9AD5', '#9AD8FF'].forEach((hex, i) => {
    const w = 1.3 + R() * 1.0, H = 11 + R() * 3; const geo = new THREE.PlaneGeometry(w, H, 1, 24); const P = geo.attributes.position; const base = P.array.slice();
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: ribbonTex, color: hex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, side: THREE.DoubleSide }));
    m.position.set(24.5 + R() * 4, 8.2 + H / 2, -29 + i * 2.4 + R()); m.rotation.y = -PI / 2; m.rotation.z = (i - 3) * 0.07; m.name = 'silent66_ribbon' + i; m.visible = false; m.userData.noCollide = true; G.add(m); ribbons.push({ m, base, ph: i * 1.7 });
  });

  // instanced-as-points particles: heaven sparkles (300, falling over the camp, never below y 5.4) and 12 manger twinkles
  const mkDots = (n, name, sizePx, place) => { const gg = new THREE.BufferGeometry(); const p = new Float32Array(n * 3), s = new Float32Array(n), b = new Float32Array(n), h = new Float32Array(n); const seed = [];
    for (let i = 0; i < n; i++) { seed.push(place(R, i)); s[i] = sizePx * (0.7 + 0.6 * R()); b[i] = 0.5 + 0.5 * R(); h[i] = R() * 20; }
    gg.setAttribute('position', new THREE.BufferAttribute(p, 3)); gg.setAttribute('aSize', new THREE.BufferAttribute(s, 1)); gg.setAttribute('aBr', new THREE.BufferAttribute(b, 1)); gg.setAttribute('aPh', new THREE.BufferAttribute(h, 1));
    const u = { uPx: { value: 1 }, uTime: { value: 0 }, uOp: { value: 0 } };
    const pts = new THREE.Points(gg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, uniforms: u, vertexShader: STAR_VS, fragmentShader: STAR_FS }));
    pts.name = name; pts.frustumCulled = false; pts.visible = false; pts.userData.noCollide = true; pts.onBeforeRender = (r) => { u.uPx.value = pxScale(r); }; G.add(pts); return { pts, u, p, seed, attr: gg.attributes.position }; };
  const spark = mkDots(300, 'silent66_sparkles', 3.2, (Rr) => ({ x: 9 + Rr() * 13, z: -28 + Rr() * 12, v: 0.15 + Rr() * 0.15, o: Rr() * 6 }));
  const twink = mkDots(12, 'silent66_twinkles', 3.0, (Rr, i) => ({ a: i / 12 * PI * 2 }));

  const state = { sky: null };
  function update(t) {
    const sk = skyAt(t); state.sky = sk;
    U.top.value.copy(sk.top); U.mid.value.copy(sk.mid); U.hor.value.copy(sk.horizon); U.lift.value = sk.lift; U.dawn.value = sk.dawn; U.morning.value = sk.morning;
    moonK = t < 2.8 ? 0 : clamp(sk.stars / 0.95); moon.visible = moonGlow.visible = moonK > 0.01; moon.material.opacity = moonK; moonGlow.material.opacity = 0.25 * moonK;
    g.setDrawRange(0, min(NF, sk.field)); su.uTime.value = t; su.uOp.value = sk.stars * 0.9; stars.visible = sk.stars > 0.01;
    // star body 1.6 -> 4.2 m of rays (a 40-deg lens at 50 m: 4.5 % -> 11 % of the frame); halo at most 1.5 x the core
    const k = sk.star; const breathe = 1 + 0.05 * sin(t * 1.7); star.visible = k > 0.01;
    rays.scale.setScalar((1.2 + 3.0 * k) * breathe); rays.material.opacity = clamp(0.3 + 0.7 * k) * clamp(k * 5);
    core.scale.setScalar((0.7 + 0.7 * k) * breathe); core.material.opacity = clamp(0.5 + 0.5 * k) * clamp(k * 5);
    halo.scale.setScalar(1.5 * (0.7 + 0.7 * k)); halo.material.opacity = 0.35 * k;
    const rk = lit('ribbons', t);
    for (const r of ribbons) { r.m.visible = rk > 0.005; if (!r.m.visible) continue; r.m.material.opacity = 0.35 * rk * (0.75 + 0.25 * sin(t * 0.9 + r.ph));
      const P = r.m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = r.base[i * 3 + 1]; P.setX(i, r.base[i * 3] + 0.45 * sin(y * 0.55 + t * 0.7 + r.ph)); } P.needsUpdate = true; }
    const sp = lit('sparkles', t); spark.pts.visible = sp > 0.005;
    if (spark.pts.visible) { spark.u.uTime.value = t; spark.u.uOp.value = sp * 0.85; spark.seed.forEach((s, i) => { const y = 11.0 - ((t * s.v + s.o) % 5.6); spark.p[i * 3] = s.x + 0.25 * sin(t * 0.5 + i); spark.p[i * 3 + 1] = y; spark.p[i * 3 + 2] = s.z + 0.25 * cos(t * 0.4 + i * 1.3); }); spark.attr.needsUpdate = true; }
    const tw = lit('twinkles', t); twink.pts.visible = tw > 0.005;
    if (twink.pts.visible) { twink.u.uTime.value = t * 2; twink.u.uOp.value = tw * 0.6; twink.seed.forEach((s, i) => { const a = s.a + t * 0.12; twink.p[i * 3] = -2.05 + cos(a) * 0.3; twink.p[i * 3 + 1] = 0.54 + 0.04 * sin(t + i); twink.p[i * 3 + 2] = 0.72 + sin(a) * 0.42 * (sin(a) > 0 ? 1 : 0.4); }); twink.attr.needsUpdate = true; }
  }
  update(0);
  return { group: SG, dome, moon, moonGlow, stars, star, ribbons: ribbons.map((r) => r.m), sparkles: spark.pts, twinkles: twink.pts, update, skyAt, uniforms: U, get state() { return state.sky; }, STAR_POS: V(...STAR_POS), HEAVEN_DIR: V(...HEAVEN_DIR).normalize() };
}
