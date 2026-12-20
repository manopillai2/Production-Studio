// Episode 64 v2 "Twinkle Twinkle: Granny Rose's Lamplight Walk": the night sky of PLAN-V2.md sections 3 and 9. Opt-in (setting.twinkle64v2). v1 Twinkle64Sky.js stays frozen; its pure
// functions of song time (starK, moonK, CUES, skyDir) are reused, nothing in it is edited. Differences from v1: a deep navy-violet dome (preset N0 #141A4F / #24307F / #4A4CA4 with a lavender
// town-glow band), 3000 screen-space field stars + 40 bright cross-flare stars as THREE.Points with sizeAttenuation off (the size is in pixels and scales with the render height, so 4K keeps the
// look of 360p), a noise Milky Way band with faint pink dust, the hero star at N10E el 24, a crescent moon 5 deg across at N38W el 21, and a sky group that follows the camera (directions stay fixed).
// Everything is a pure function of song time (update(t)). Metres, y up. The group is built in the V2 world frame; the stage rotates it with the town (see Twinkle64V2Set.js).
import { THREE, TEX, V, col, clamp, smooth, up, rad, rnd, glowSprite, lump, mergeGeometries } from './Twinkle64Tex.js';
import { starK, moonK, skyDir, CUES } from './Twinkle64Sky.js';

const { PI, sin, cos, sqrt, atan2 } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const bump = (t, a, b, e = 1.0) => smooth((t - a) / e) * (1 - smooth((t - b) / e));

export const STAR_AZEL = [10, 24], MOON_AZEL = [-38, 21]; // N10E el 24; N38W el 21 (PLAN-V2 section 3)
export const SKY_R = 110; // hero star and moon distance, metres

// ------------------------------------------------------------------ dome states (section 9): top, mid, horizon, town-glow colour + strength, field star count, strength, Milky Way
const S = (t, top, mid, hor, glow, glowK, field, stars, milky) => ({ t, top: col(top), mid: col(mid), hor: col(hor), glow: col(glow), glowK, field, stars, milky });
const K = [
  S(0, '#141A4F', '#24307F', '#4A4CA4', '#8C7CCB', 0.45, 1500, 0.95, 0.35), // N0 velvet arrival
  S(47.04, '#141A4F', '#24307F', '#4A4CA4', '#8C7CCB', 0.45, 1500, 0.95, 0.40),
  S(64.16, '#161C54', '#26338A', '#4E50A8', '#8C7CCB', 0.45, 2600, 1.0, 0.45), // N2 silver moon: stars filled in over 47-64
  S(160.4, '#161C54', '#26338A', '#4E50A8', '#8C7CCB', 0.45, 2600, 1.0, 0.45),
  S(162.4, '#1A2064', '#2E3C94', '#5658B0', '#9A8CD6', 0.48, 2600, 0.9, 0.35), // N4 dream: a step lighter, lilac-silver
  S(198.08, '#1A2064', '#2E3C94', '#5658B0', '#9A8CD6', 0.48, 2600, 0.9, 0.35),
  S(201.18, '#161C54', '#26338A', '#4E50A8', '#8C7CCB', 0.45, 3000, 1.0, 0.65), // N5 wishes: Milky Way 0.65, 3000 stars
  S(237.04, '#161C54', '#26338A', '#4E50A8', '#8C7CCB', 0.45, 3000, 1.0, 0.65),
  S(241.0, '#141A4F', '#24307F', '#4A4CA4', '#8C7CCB', 0.45, 3000, 1.0, 0.6), // N6 goodnight: rich, never crushed
  S(251.76, '#141A4F', '#24307F', '#4A4CA4', '#8C7CCB', 0.45, 3000, 1.0, 0.6),
];
/** dome state at song time t (all numbers smooth in t) */
export function skyAtV2(t) {
  let i = 0; while (i < K.length - 2 && t >= K[i + 1].t) i++;
  const a = K[i], b = K[i + 1]; const u = smooth((t - a.t) / (b.t - a.t)); const n = (k) => lerp(a[k], b[k], u); const m = (k) => a[k].clone().lerp(b[k], u);
  const band = 0.30 * up(t, CUES.band, 2.0) * (1 - 0.17 * up(t, CUES.outro, 2.0)); // aqua-pink promise band from 226.68 (sky only)
  return { top: m('top'), mid: m('mid'), horizon: m('hor'), glow: m('glow'), glowK: n('glowK'), field: Math.round(n('field')), stars: n('stars'), milky: n('milky'), band };
}

const STAR_VS = 'attribute float aSize; attribute float aBr; attribute float aPh; attribute float aSp; attribute float aKind; attribute vec3 aCol; varying float vA; varying float vK; varying vec3 vC; uniform float uPx; uniform float uTime; uniform float uOp;'
  + ' void main(){ float tw = 0.78 + 0.22 * sin(uTime * aSp + aPh); vA = uOp * aBr * tw; vK = aKind; vC = aCol; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aSize * uPx * (0.9 + 0.1 * tw); }';
const STAR_FS = 'varying float vA; varying float vK; varying vec3 vC; void main(){ vec2 p = gl_PointCoord - 0.5; float r = length(p) * 2.0; float a;'
  + ' if (vK < 0.5) { a = 1.0 - smoothstep(0.45, 1.0, r); }'
  + ' else { float core = 1.0 - smoothstep(0.0, 0.34, r); float fl = exp(-abs(p.x) * 70.0) * exp(-abs(p.y) * 8.0) + exp(-abs(p.y) * 70.0) * exp(-abs(p.x) * 8.0); float halo = exp(-r * 5.0) * 0.5; a = clamp(core + fl * 0.7 + halo, 0.0, 1.0); }'
  + ' gl_FragColor = vec4(vC * a * vA, 1.0); }';

/** the V2 sky. G: parent group (the stage group). Returns { group, update(t), dome, fieldStars, brightStars, star, moon, state } */
export function buildSkyV2(G, R = rnd(6464)) {
  const GLOW = TEX.glowTex();
  const SG = new THREE.Group(); SG.name = 'twinkle64v2_sky'; G.add(SG);

  // ---- dome: gradient, lavender town-glow band at the horizon, Milky Way band (noise, lavender-blue with faint pink dust), promise band
  const mwDir = (() => { // a great circle from NE low, through ~75 deg up, to SW low
    const d = V(sin(rad(45)), 0, -cos(rad(45))); const q = V(-sin(rad(45)), 0, -cos(rad(45))); const e = q.clone().multiplyScalar(cos(rad(75))).add(V(0, sin(rad(75)), 0)); return d.clone().cross(e).normalize(); })();
  const U = { top: { value: col('#141A4F') }, mid: { value: col('#24307F') }, hor: { value: col('#4A4CA4') }, glow: { value: col('#8C7CCB') }, glowK: { value: 0.45 }, milkyK: { value: 0.35 }, mwN: { value: mwDir }, bandK: { value: 0 }, bandCol: { value: col('#9ADCEA') }, band2: { value: col('#F4B6D6') } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 28), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: U,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 glow; uniform float glowK; uniform float milkyK; uniform vec3 mwN; uniform float bandK; uniform vec3 bandCol; uniform vec3 band2; varying vec3 vP;'
      + ' float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }'
      + ' float vn(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);'
      + '   return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }'
      + ' float fbm(vec3 p){ return 0.5 * vn(p) + 0.25 * vn(p * 2.03) + 0.125 * vn(p * 4.1) + 0.0625 * vn(p * 8.3); }'
      + ' void main(){ vec3 n = normalize(vP); float h = max(n.y, 0.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.26, h)); c = mix(c, top, smoothstep(0.06, 0.5, h));'
      + '   c = mix(c, glow, clamp(exp(-pow((h - 0.05) / 0.07, 2.0)) * glowK, 0.0, 1.0));'
      + '   if (n.y < 0.0) c = mix(hor, hor * 0.7, clamp(-n.y * 4.0, 0.0, 1.0));'
      + '   float d = dot(n, mwN); float bnd = exp(-pow(d / 0.19, 2.0)); float cl = fbm(n * 7.0); float mw = bnd * (0.40 + 1.0 * cl) * smoothstep(0.02, 0.25, n.y);'
      + '   c += vec3(0.52, 0.58, 1.0) * mw * milkyK * 0.42; c += vec3(1.0, 0.55, 0.82) * bnd * fbm(n * 12.0 + 3.0) * smoothstep(0.02, 0.25, n.y) * milkyK * 0.16;'
      + '   c *= 1.0 - 0.18 * bnd * smoothstep(0.55, 0.78, fbm(n * 10.0 + 7.0)) * milkyK;'
      + '   float pb = pow(max(dot(normalize(vec2(n.x, n.z)), vec2(0.93, -0.37)), 0.0), 2.0) * exp(-pow((h - 0.10) / 0.08, 2.0)); c = mix(c, mix(bandCol, band2, smoothstep(0.0, 0.16, h)), clamp(pb * bandK * 2.2, 0.0, 0.85));'
      + '   gl_FragColor = vec4(c, 1.0); }' }));
  dome.renderOrder = -10; dome.frustumCulled = false; dome.name = 'twinkle64v2_dome'; SG.add(dome);
  // the sky group follows the camera (directions stay fixed everywhere)
  dome.onBeforeRender = (renderer, scene, camera) => { SG.position.copy(camera.position); SG.updateMatrixWorld(true); };

  // ---- stars: THREE.Points, sizeAttenuation off in effect (gl_PointSize in pixels = base * render height / 360)
  const pxScale = (renderer) => { const rt = renderer.getRenderTarget(); return (rt ? rt.height : renderer.domElement.height) / 360; };
  const tints = ['#FFFFFF', '#FFF4DC', '#E6EEFF', '#FFE6F0', '#F6F6FF'].map(col);
  const mkPoints = (n, make, name) => {
    const pos = new Float32Array(n * 3), size = new Float32Array(n), br = new Float32Array(n), ph = new Float32Array(n), sp = new Float32Array(n), kind = new Float32Array(n), cc = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const o = make(i); pos.set([o.d.x * 320, o.d.y * 320, o.d.z * 320], i * 3); size[i] = o.size; br[i] = o.br; ph[i] = R() * 20; sp[i] = 0.9 + R() * 2.3; kind[i] = o.kind || 0; const tc = tints[Math.floor(R() * tints.length)]; cc.set([tc.r, tc.g, tc.b], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); g.setAttribute('aBr', new THREE.BufferAttribute(br, 1));
    g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1)); g.setAttribute('aSp', new THREE.BufferAttribute(sp, 1)); g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1)); g.setAttribute('aCol', new THREE.BufferAttribute(cc, 3));
    const u = { uPx: { value: 1 }, uTime: { value: 0 }, uOp: { value: 1 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, uniforms: u, vertexShader: STAR_VS, fragmentShader: STAR_FS });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.name = name; p.renderOrder = -9; p.onBeforeRender = (renderer) => { u.uPx.value = pxScale(renderer); }; SG.add(p); return { p, u, g };
  };
  const NF = 3000, NB = 40; const bandN = V(...mwDir.toArray()); const e1 = bandN.clone().cross(V(0, 1, 0)).normalize(), e2 = bandN.clone().cross(e1).normalize();
  const field = mkPoints(NF, (i) => { // 3000 field stars at 1.7-2.9 px (360p): 25 % along the Milky Way, the rest denser toward the northern half and low elevations (where the lenses look)
    let d; if (i % 4 === 0) { const a = R() * PI * 2, off = (R() + R() + R() - 1.5) * 0.10; d = e1.clone().multiplyScalar(cos(a)).addScaledVector(e2, sin(a)).addScaledVector(bandN, off).normalize(); if (d.y < 0.05) { d.y = 0.05 + R() * 0.4; d.normalize(); } }
    else { const az = (R() < 0.62 ? (R() - 0.5) * 220 : R() * 360 - 180), el = 4 + 62 * R() ** 1.15; d = V(sin(rad(az)) * cos(rad(el)), sin(rad(el)), -cos(rad(az)) * cos(rad(el))); }
    return { d, size: 2.3 + R() * 1.2 + (R() < 0.18 ? 1.0 : 0), br: 0.72 + R() * 0.28 }; }, 'twinkle64v2_fieldStars');
  const bright = mkPoints(NB, (i) => { const az = (i < 28 ? (R() - 0.5) * 200 : R() * 360 - 180), el = 7 + 62 * R(); const d = V(sin(rad(az)) * cos(rad(el)), sin(rad(el)), -cos(rad(az)) * cos(rad(el)));
    return { d, size: 11 + R() * 8, br: 0.85 + R() * 0.15, kind: 1 }; }, 'twinkle64v2_brightStars');

  // ---- the hero star (N10E el 24): pale-gold core in a near-white glow with long soft rays; sizes scaled for 5 deg-class presence (core >= 6 px at 640 wide)
  const star = new THREE.Group(); star.position.copy(skyDir(STAR_AZEL[0], STAR_AZEL[1], SKY_R)); star.name = 'twinkle64v2_star'; SG.add(star);
  const raysS = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.raysTex(), color: '#fff8e6', transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, opacity: 0, fog: false, toneMapped: false })); star.add(raysS);
  const haloS = glowSprite(star, 0, 0, 0, 12, '#e4ecff', 0, GLOW), coreS = glowSprite(star, 0, 0, 0, 4.2, '#fff2c8', 0, GLOW);

  // ---- the crescent "cradle" moon, 5 deg across (Ro 4.8 m at 110 m), earthshine, halo
  const moon = new THREE.Group(); moon.position.copy(skyDir(MOON_AZEL[0], MOON_AZEL[1], SKY_R)); moon.name = 'twinkle64v2_moon'; SG.add(moon);
  const moonM = new THREE.MeshBasicMaterial({ color: '#fbf8ea', transparent: true, opacity: 0, fog: false, toneMapped: false, side: THREE.DoubleSide });
  { const Ro = 4.8, ri = 4.16, cy = 1.92; const yI = (Ro * Ro - ri * ri + cy * cy) / (2 * cy); const xI = sqrt(Ro * Ro - yI * yI); const a0 = atan2(yI, xI); const pts = [];
    for (let k = 0; k <= 56; k++) { const a = (PI - a0) + (k / 56) * (PI + 2 * a0); pts.push([cos(a) * Ro, sin(a) * Ro]); }
    const b0 = atan2(yI - cy, xI), b1 = atan2(yI - cy, -xI);
    for (let k = 0; k <= 56; k++) { const a = b0 - (k / 56) * ((b0 - b1 + 2 * PI) % (2 * PI)); pts.push([cos(a) * ri, cy + sin(a) * ri]); }
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath(); moon.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), moonM)); }
  const earthM = new THREE.MeshBasicMaterial({ color: '#B8C8F0', transparent: true, opacity: 0, fog: false, toneMapped: false, side: THREE.DoubleSide, depthWrite: false });
  const earth = new THREE.Mesh(new THREE.CircleGeometry(4.8, 48), earthM); earth.position.z = -0.02; moon.add(earth);
  const moonGlow = glowSprite(moon, 0, -0.6, 0.1, 34, '#cfdcff', 0, GLOW);
  SG.updateMatrixWorld(true); const o0 = SG.getWorldPosition(V()); moon.lookAt(o0); // faces the camera group's centre; the group only translates, so this stays true


  // ---- clouds: CL1 over the moon until 65.0 (slides off 65.0-67.2), a thin bank (elev <= 14 or >= 33 deg, clear of the star and moon), the cloud-boat (v1 construction) with the moon riding it 179.3-186
  const cloudMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, emissive: '#8E9EDC', emissiveIntensity: 0.3, transparent: true, opacity: 1, fog: false });
  const cloudGeo = (w, seed, n = 6, flat = 0.5) => { const Rc = rnd(seed); const parts = []; for (let i = 0; i < n; i++) { const u = n === 1 ? 0.5 : i / (n - 1); const r = (0.55 + 0.45 * sin(PI * (0.15 + 0.7 * u))) * w * 0.22 * (0.85 + Rc() * 0.3);
    const g = lump(r, 2, [1.25, flat, 0.95], seed * 10 + i, (c, nx, ny) => c.set('#B4C0EE').lerp(col('#F8F9FF'), clamp(0.35 + 0.55 * ny)).lerp(col('#DCE4FA'), 0.2), 0.2); g.translate((u - 0.5) * w * 0.8, (Rc() - 0.3) * w * 0.05 + sin(PI * u) * w * 0.05, (Rc() - 0.5) * w * 0.12); parts.push(g.toNonIndexed()); } return mergeGeometries(parts); };
  const wp = V(); const cloudAt = (mesh, az, el, R2 = 105) => { mesh.position.copy(skyDir(az, el, R2)); mesh.lookAt(SG.getWorldPosition(wp)); };
  const cmats = []; const cl1m = cloudMat(); cmats.push(cl1m); const cl1 = new THREE.Mesh(cloudGeo(15, 11, 6, 0.55), cl1m); cl1.name = 'twinkle64v2_CL1'; cl1.frustumCulled = false; SG.add(cl1);
  const bank = []; for (const [az, el, w, seed] of [[-72, 10, 15, 21], [-56, 12, 13, 22], [-6, 8.5, 10, 23], [24, 11, 13, 24], [46, 12, 16, 25], [72, 10, 15, 26], [-98, 12, 12, 27], [-34, 37, 15, 28], [34, 44, 17, 29], [-64, 46, 19, 30], [82, 40, 14, 31]]) { const m = cloudMat(); cmats.push(m); const mesh = new THREE.Mesh(cloudGeo(w, seed, 5 + (seed % 3), 0.42), m); mesh.frustumCulled = false; mesh.name = 'twinkle64v2_cloud'; SG.add(mesh); bank.push({ mesh, az, el, v: 0.1 + (seed % 5) * 0.03 }); }
  const BOAT = [[163, -64], [165, -60], [172, -50], [179.3, -38], [186, -30], [198, -10], [215, 6], [224, 12]]; // plan section 3: -60 at 165, -38 under the moon at 179.3, -10 at 198, +6 at 215
  const boatAz = (t) => { let i = 0; while (i < BOAT.length - 2 && t >= BOAT[i + 1][0]) i++; const [t0, a0] = BOAT[i], [t1, a1] = BOAT[i + 1]; const u = clamp((t - t0) / (t1 - t0)); return lerp(a0, a1, u * 0.85 + 0.15 * smooth(u)); };
  const boatM = cloudMat(); boatM.emissiveIntensity = 0.45; cmats.push(boatM); const boat = new THREE.Group(); boat.name = 'twinkle64v2_cloudBoat'; SG.add(boat);
  { const parts = []; const Rb = rnd(6464); const nH = 11; for (let i = 0; i < nH; i++) { const u = i / (nH - 1); const x = (u - 0.5) * 16 * 0.92; const bowUp = 2.6 * (u < 0.15 ? (0.15 - u) / 0.15 : 0) ** 1.5 + 3.4 * (u > 0.85 ? (u - 0.85) / 0.15 : 0) ** 1.5; const r = (1.3 + 0.6 * sin(PI * u)) * (0.9 + Rb() * 0.2);
      const g = lump(r, 2, [1.45, 0.52, 1.0], 700 + i, (c, nx, ny) => c.set('#A8B6E8').lerp(col('#F8F9FF'), clamp(0.15 + 0.7 * ny)), 0.16); g.translate(x, bowUp, (Rb() - 0.5) * 0.3); parts.push(g.toNonIndexed()); }
    for (let i = 0; i < 4; i++) { const u = 0.3 + i * 0.13; const g = lump(0.8 + Rb() * 0.4, 2, [1.1, 0.7, 0.9], 740 + i, (c, nx, ny) => c.set('#D4DCF6').lerp(col('#FFFFFF'), clamp(0.4 + 0.5 * ny)), 0.18); g.translate((u - 0.5) * 16 * 0.9, 0.9 + Rb() * 0.4, (Rb() - 0.5) * 0.6); parts.push(g.toNonIndexed()); }
    const bm = new THREE.Mesh(mergeGeometries(parts), boatM); bm.frustumCulled = false; boat.add(bm); }
  // ---- the gold trail (23.28-29.4): ~60 tiny pale-gold stars painted across the sky, then a faint trail; the shooting star (210.5-211.7)
  const NG = 60; const gPos = new Float32Array(NG * 3), gCol = new Float32Array(NG * 3), gT = new Float32Array(NG); const gold = col('#FFE9A8');
  for (let i = 0; i < NG; i++) { const u = i / (NG - 1); const p = skyDir(lerp(-62, 30, u) + (R() - 0.5) * 3, 30 + 10 * sin(u * PI * 1.3) + (R() - 0.5) * 6, 120); gPos.set([p.x, p.y, p.z], i * 3); gT[i] = 23.28 + u * (27.5 - 23.28); }
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3)); gGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
  const goldPts = new THREE.Points(gGeo, new THREE.PointsMaterial({ map: GLOW, size: 3.4, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true, fog: false })); goldPts.frustumCulled = false; goldPts.visible = false; goldPts.name = 'twinkle64v2_goldTrail'; SG.add(goldPts);
  const shoot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: GLOW, color: '#FFF4D8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide })); shoot.name = 'twinkle64v2_shootingStar'; shoot.frustumCulled = false; shoot.visible = false; SG.add(shoot);
  const shoot2 = shoot.clone(); shoot2.material = shoot.material.clone(); shoot2.name = 'twinkle64v4_shootingStar_walk'; SG.add(shoot2); const s2From = skyDir(-95, 32, 105), s2To = skyDir(-70, 22, 105); const s2Dir = s2To.clone().sub(s2From).normalize(); // v4 shot 10: slow shooting star over the WNW sky 50.2-51.4
  const sFrom = skyDir(36, 44, 105), sTo = skyDir(-4, 30, 105); const sDir = sTo.clone().sub(sFrom).normalize(); // crosses 210.5-211.7, clear of the star (N10E el 24) by > 6 deg at its nearest
  const basis = new THREE.Matrix4(), bz = V(), bxv = V(), byv = V();

  const state = { sky: null };
  function update(t) {
    const sk = skyAtV2(t); state.sky = sk;
    U.top.value.copy(sk.top); U.mid.value.copy(sk.mid); U.hor.value.copy(sk.horizon); U.glow.value.copy(sk.glow); U.glowK.value = sk.glowK; U.milkyK.value = sk.milky; U.bandK.value = sk.band;
    field.g.setDrawRange(0, Math.min(NF, sk.field)); field.u.uOp.value = sk.stars * 0.95; bright.u.uOp.value = sk.stars; field.u.uTime.value = bright.u.uTime.value = t;
    // hero star: faint at 0, blazes at 15.62, answers 205.3 (v1 starK); N5 hero 1.2
    const k = starK(t); const kk = clamp((k - 0.3) / 0.9); const br = sin(t * 1.7) * 0.5 + 0.5; const fade = 1 - up(t, CUES.fade[0], 2.4);
    raysS.material.opacity = (0.28 + 0.72 * kk) * (0.92 + 0.08 * br) * fade; raysS.scale.setScalar(9 + 26 * kk + 2.0 * Math.max(0, k - 1.0) * 6 + 0.9 * br * kk);
    haloS.material.opacity = (0.35 + 0.55 * kk); haloS.scale.setScalar(12 * (0.6 + 0.4 * k)); coreS.material.opacity = 0.7 + 0.3 * kk; coreS.scale.setScalar(4.2 * (0.6 + 0.4 * k));
    // moon: rises out of the cloud glow from 58 (the v2 cloud CL1 is phase 2), full at 65.0; moonK bumps at the interlude, 186-189 and 218-221
    SG.updateMatrixWorld(true);
    // clouds
    const off = smooth((t - CUES.cloudOff[0]) / (CUES.cloudOff[1] - CUES.cloudOff[0])), dr = 0.1 * Math.max(0, t - CUES.cloudOff[1]); cloudAt(cl1, MOON_AZEL[0] - 8.5 * off - dr, MOON_AZEL[1] + 0.2 - 0.4 * off, 104); cl1m.opacity = 1 - up(t, 70, 6); cl1.visible = cl1m.opacity > 0.01;
    const drift = 3 * smooth((t - 66) / 12); for (const c of bank) cloudAt(c.mesh, c.az + c.v * t * 0.6 + drift * (0.7 + 0.5 * c.v * 5), c.el);
    const ri = 0.5 + 0.5 * up(t, CUES.silverRims, 1.5); for (const m of cmats) m.emissiveIntensity = 0.22 + 0.4 * ri; boatM.emissiveIntensity = 0.3 + 0.35 * ri;
    const ba = up(t, 163, 6) * (1 - up(t, 216, 8)); boat.visible = ba > 0.01; boatM.opacity = ba; const bp = skyDir(boatAz(t), 19 + 0.35 * sin(t * 0.55)); if (boat.visible) { boat.position.copy(bp); boat.lookAt(SG.getWorldPosition(wp)); boat.rotation.z += 0.04 * sin(t * 0.5); }
    const ride = up(t, CUES.moonRide[0], 0.9) * (1 - up(t, CUES.moonRide[1], 3.0)); const mb = skyDir(MOON_AZEL[0], MOON_AZEL[1], SKY_R); moon.position.copy(mb); if (ride > 0.001) { moon.position.lerp(bp.clone().add(V(0, 3.6, 0)), ride); moon.lookAt(SG.getWorldPosition(wp)); }
    // gold trail
    let any = false; for (let i = 0; i < NG; i++) { const a = up(t, gT[i], 0.5); const k = a * (0.35 + 0.65 * (1 - up(t, gT[i] + 0.5, 1.5))) * (0.8 + 0.2 * sin(t * 2 + i)); gCol[i * 3] = gold.r * k; gCol[i * 3 + 1] = gold.g * k; gCol[i * 3 + 2] = gold.b * k; if (k > 0.001) any = true; } goldPts.visible = any; if (any) gGeo.attributes.color.needsUpdate = true;
    // shooting star
    { const u = (t - 50.2) / 1.2; shoot2.visible = u > 0 && u < 1; if (shoot2.visible) { const p = s2From.clone().lerp(s2To, u); shoot2.position.copy(p); bz.copy(p).negate().normalize(); bxv.copy(s2Dir).addScaledVector(bz, -s2Dir.dot(bz)).normalize(); byv.crossVectors(bz, bxv); basis.makeBasis(bxv, byv, bz); shoot2.quaternion.setFromRotationMatrix(basis); shoot2.scale.set(16, 0.9, 1); shoot2.material.opacity = Math.sin(PI * u) * 0.95; } }
    { const u = (t - 210.5) / 1.2; shoot.visible = u > 0 && u < 1; if (shoot.visible) { const p = sFrom.clone().lerp(sTo, u); shoot.position.copy(p); bz.copy(p).negate().normalize(); bxv.copy(sDir).addScaledVector(bz, -sDir.dot(bz)).normalize(); byv.crossVectors(bz, bxv); basis.makeBasis(bxv, byv, bz); shoot.quaternion.setFromRotationMatrix(basis); shoot.scale.set(16, 0.9, 1); shoot.material.opacity = Math.sin(PI * u) * 0.95; } }
    const mk = moonK(t), on = up(t, 57.0, 8.0); moonM.opacity = 0.97 * on; earthM.opacity = 0.12 * on; moonGlow.material.opacity = 0.36 * mk * (0.3 + 0.7 * on); moonGlow.scale.setScalar(34 * (1 + 0.1 * (mk - 1))); moon.visible = on > 0.002;
  }
  update(0);
  return { group: SG, dome, fieldStars: field.p, brightStars: bright.p, star, moon, update, uniforms: U, get state() { return state.sky; }, STAR_DIR: star.position.clone(), MOON_DIR: moon.position.clone(), bump, lerp };
}
