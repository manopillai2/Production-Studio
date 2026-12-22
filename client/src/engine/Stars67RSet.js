// Episode 67 "Five Little Stars" v2: the world of DIRECTION-V2.md. Opt-in (setting.stars67r). One connected hillside, travelled screen right:
// cottages and tulips -> garden gate -> red garden bed -> pond and arched footbridge -> sunflower terrace -> pergola and low gate -> blossom grove with the picnic blanket -> gazebo hill.
// Metres, y up, +x = screen right, +z = toward the lens (the route lies at z ~ 0, the village and hills behind it). Everything is a pure function of song time: update(t, camera).
// Colour rule (SCENE-02): near-white light, the dome carries the colour, warmth only on small things (windows, lanterns, the stars' own light). Sparkles twinkle slowly (< 0.9 Hz).
import { THREE, glowSprite, vmesh, vbx, vcyl, vball, vrod, VCM, VCM2, smooth, rnd, col, mergeGeometries, TEX, paint } from './Sheep63Tex.js';
import { buildStar } from './Stars67Set.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ground, starAt, gateAngle, GATE, BED, TULIP_HERO, TULIPS3, BLANKET, BASE_SPOT, DAWN2, HORIZON2, SUNUP, COLORS, mj, BLINK_STAR, roofAnchor, baseAnchor, petalAt, posAt, BRIDGE, LAMPS, FINALCAM, terrainY, deckY, BLANKET_BOX, BY, HOUSE_YAW, BASKET_SPOT } from './Stars67RScript.js';

const { PI, sin, cos, min, max, hypot, sqrt, abs, floor } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mixC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k));
const hillH = (x, z) => { const far = 20 * smooth((-z - 40) / 45) * (0.55 + 0.45 * sin(x * 0.045 + 1.0) * cos(z * 0.03)); const side = 9 * smooth((x - 42) / 30) + 7 * smooth((-x - 22) / 25); const ch = 0.17 * smooth((x - (BRIDGE.x0 - 0.25)) / 0.6) * (1 - smooth((x - (BRIDGE.x1 - 0.35)) / 0.6)) * smooth((z + 2.6) / 0.7) * (1 - smooth((z - 3.9) / 0.7)); return terrainY(x, z) - ch + far + side; };
export const terrainH = hillH;
const MB = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const MS = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });

export function buildStars67R() {
  const G = new THREE.Group(); G.name = 'stars67r'; const R = rnd(671); const S = { group: G, ground, terrainH: hillH };
  const upd = []; // per-frame updaters (t, camera, d)
  const decor = []; S.decor = decor; const reg = (obj, x, y, z, r, o = {}) => { decor.push({ obj, x, y, z, r, ...o }); return obj; }; const regI = (ims, i, x, y, z, r) => { decor.push({ ims, i, x, y, z, r }); };
  // ---------------------------------------------------------------- sky
  const domeMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: col('#262E78') }, mid: { value: col('#3E4A98') }, hor: { value: col('#7472B4') } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y, 0.0, 1.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.32, h)); c = mix(c, top, smoothstep(0.28, 0.9, h)); if (vP.y < 0.0) c = hor * (1.0 + vP.y * 0.6); gl_FragColor = vec4(c, 1.0); }' });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), domeMat); dome.renderOrder = -10; dome.frustumCulled = false; G.add(dome);
  const N = 1800; const sp = new Float32Array(N * 3); const sc = new Float32Array(N * 3);
  for (let k = 0; k < N; k++) { const y = 0.04 + 0.96 * R() ** 0.8; const a = R() * PI * 2; const rr = sqrt(1 - y * y); sp[k * 3] = cos(a) * rr * 880; sp[k * 3 + 1] = y * 880; sp[k * 3 + 2] = sin(a) * rr * 880; const w = 0.7 + 0.3 * R(); const tint = R(); sc[k * 3] = w * (0.9 + 0.1 * tint); sc[k * 3 + 1] = w * 0.95; sc[k * 3 + 2] = w * (1.0 - 0.1 * tint); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const starsMat = new THREE.PointsMaterial({ size: 3.2, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, fog: false, sizeAttenuation: true });
  const skyStars = new THREE.Points(sg, starsMat); skyStars.frustumCulled = false; skyStars.renderOrder = -9; G.add(skyStars);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(15, 32), new THREE.MeshBasicMaterial({ color: '#F4F1E4', fog: false, transparent: true, depthWrite: false })); moon.position.set(-150, 300, -600); moon.lookAt(0, 0, 0); moon.renderOrder = -8; G.add(moon);
  const moonGlow = glowSprite(G, -150, 300, -598, 120, '#DCE4FF', 0.45); moonGlow.renderOrder = -8;
  const sunGlow = glowSprite(G, 14, -40, -820, 340, '#FFD6A0', 0.0); sunGlow.renderOrder = -8; const sunDisc = glowSprite(G, 14, -40, -819, 80, '#FFF2D0', 0.0); sunDisc.renderOrder = -8;
  // clouds that catch a little gold at sunrise
  const clouds = []; { const ct = TEX.cumulusTex(); for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false, fog: false, opacity: 0.75, color: '#C9D2F0' })); m.scale.set(220 + 80 * R(), 220 + 80 * R(), 1); m.position.set(-300 + k * 110 + 40 * R(), 150 + 60 * R(), -700); m.renderOrder = -7; G.add(m); clouds.push(m); } }
  // ---------------------------------------------------------------- terrain
  const X0 = -45, X1 = 72, Z0 = -110, Z1 = 22; const SX = 234, SZ = 264; const tg = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, SX, SZ); tg.rotateX(-PI / 2); tg.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const tp = tg.attributes.position; const cc = new Float32Array(tp.count * 3);
  for (let k = 0; k < tp.count; k++) { const x = tp.getX(k), z = tp.getZ(k); tp.setY(k, hillH(x, z)); const far = smooth((-z - 16) / 60); const c = col('#6DBA6E').lerp(col('#3F7F63'), far); const v = 0.93 + 0.07 * sin(x * 1.3) * cos(z * 1.1) + 0.04 * sin(x * 0.31 + z * 0.17); cc[k * 3] = c.r * v; cc[k * 3 + 1] = c.g * v; cc[k * 3 + 2] = c.b * v; }
  tg.setAttribute('color', new THREE.BufferAttribute(cc, 3)); tg.computeVertexNormals();
  const terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, color: '#C4CCDC' }); const terrain = new THREE.Mesh(tg, terrainMat); terrain.receiveShadow = true; G.add(terrain);
  // the path: a tan ribbon with stepping stones
  { const pts = []; for (let i = 0; i <= 160; i++) { const x = -5 + i * 0.145; pts.push(x); } const pos = []; const idx = []; const colr = [];
    pts.forEach((x, i) => { for (const z of [-0.5, 0.85]) { pos.push(x, terrainY(x, 0.2) + 0.012, z); const c = col('#CDB98F'); const v = 0.95 + 0.05 * sin(x * 7); colr.push(c.r * v, c.g * v, c.b * v); } if (i && !(x > BRIDGE.x0 - 0.3 && x < BRIDGE.x1 + 0.3)) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide })); m.receiveShadow = true; G.add(m);
    for (let k = 0; k < 26; k++) { const x = -3 + k * 0.82 + R() * 0.2; if ((x > BRIDGE.x0 - 0.2 && x < BRIDGE.x1 + 0.2) || (x > 11.0 && x < 13.2)) continue; const z = 0.18 + (R() - 0.5) * 0.7; const r = 0.1 + 0.07 * R(); const m2 = vcyl(r, r * 1.05, 0.03, ['#B7B2A8', '#C6BFB2', '#A9A59B'][k % 3], x, ground(x, z) + 0.02, z, G, 9); m2.scale.z = 0.8; } }
  // round paving stone where Teo stops in the red garden
  vcyl(0.24, 0.25, 0.04, '#BDB6A8', 3.3, 0.03, 0.3, G, 16);
  // ---------------------------------------------------------------- cottages (a back row on the route, a village far behind)
  const winMats = []; const winBase = '#FFD58A';
  function cottage(x, z, w, d, h, wall, roof, seed, front = true) {
    const g = new THREE.Group(); g.position.set(x, ground(x, z), z); G.add(g);
    vbx(w, h, d, wall, 0, h / 2, 0, g); const rg = new THREE.ConeGeometry(w * 0.78, h * 0.55, 4); rg.rotateY(PI / 4); const r = vmesh(rg, roof, 0, h + h * 0.27, 0, g); r.scale.z = d / w * 1.05;
    vbx(0.22, h * 0.45, 0.22, '#8A5A44', w * 0.28, h + h * 0.28, -d * 0.12, g);
    const nw = Math.max(1, Math.round(w / 1.2)); for (let k = 0; k < nw; k++) { const wm = new THREE.MeshBasicMaterial({ color: winBase }); winMats.push({ m: wm, k: ((seed * 7 + k * 13) % 10) / 10 }); const px = (k - (nw - 1) / 2) * 1.0; const win = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.56), wm); win.position.set(px, h * 0.55, d / 2 + 0.01); g.add(win);
      vbx(0.56, 0.06, 0.08, '#F2EBDD', px, h * 0.55 - 0.3, d / 2 + 0.04, g); vbx(0.06, 0.66, 0.08, '#F2EBDD', px, h * 0.55, d / 2 + 0.03, g); }
    vbx(0.4, 0.8, 0.06, '#7A4E3A', -w * 0.3, 0.4, d / 2 + 0.02, g); return g;
  }
  const WALL = ['#E8DAC4', '#D9E2EE', '#EEDBD2', '#DCE6D2', '#F0E4C6']; const ROOF = ['#9A5248', '#5F6E98', '#7F5A4A', '#6C5A86', '#A5604A'];
  for (let k = 0; k < 16; k++) { const x = -6 + k * 1.75 + R() * 0.7; const z = -6.4 - R() * 3.6; cottage(x, z, 2.1 + R() * 0.8, 1.9 + R() * 0.6, 1.6 + 0.5 * R(), WALL[k % 5], ROOF[(k * 2) % 5], k); }
  for (let k = 0; k < 36; k++) { const x = -22 + k * 2.9 + R() * 1.4; const z = -20 - R() * 16; cottage(x, z, 2.2 + R(), 2.0 + R() * 0.6, 1.7 + 0.7 * R(), WALL[(k + 2) % 5], ROOF[(k * 3) % 5], k + 40); }
  // the bakery at the start of the route: a big warm window with paper streamers and a striped awning
  { const bx0 = 1.25, bz = -3.5; const g = new THREE.Group(); g.position.set(bx0, 0, bz); G.add(g);
    vbx(2.8, 2.3, 2.2, '#EAD9BF', 0, 1.15, 0, g); const rg = new THREE.ConeGeometry(2.3, 1.1, 4); rg.rotateY(PI / 4); const r = vmesh(rg, '#A5604A', 0, 2.85, 0, g); r.scale.z = 0.85;
    const bw = new THREE.MeshBasicMaterial({ color: '#FFD08A' }); winMats.push({ m: bw, k: 0, keep: 1 }); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), bw); win.position.set(-0.35, 1.0, 1.11); g.add(win);
    for (let k = 0; k < 9; k++) { const c = ['#FF6B6B', '#FFD93B', '#6BCB77', '#4D96FF', '#FF9AD1'][k % 5]; const st = vbx(0.045, 0.34 + 0.12 * (k % 3), 0.01, c, -1.0 + k * 0.16, 1.2 - 0.1, 1.13, g); st.rotation.z = 0.12 * sin(k * 2.0); }
    for (let k = 0; k < 8; k++) vbx(0.5, 0.04, 0.5, k % 2 ? '#FFFFFF' : '#E85D5D', -0.35 + (k - 3.5) * 0.14 * 0 + 0, 0, 0, g).visible = false;
    for (let k = 0; k < 9; k++) { const aw = vbx(0.32, 0.03, 0.5, k % 2 ? '#FFFFFF' : '#E85D5D', -1.15 + k * 0.32, 1.62, 1.35, g); aw.rotation.x = 0.35; }
    vbx(0.9, 1.7, 0.06, '#7A4E3A', 0.95, 0.85, 1.12, g); vbx(1.2, 0.3, 0.05, '#C98A4B', 0.0, 2.0, 1.13, g);
    for (let k = 0; k < 5; k++) vball(0.09, '#D9A65E', -1.05 + k * 0.22, 0.62 + 0.0, 1.2, g, [1.3, 0.8, 1], 8, 6).position.y = 0.62; }
  // ---------------------------------------------------------------- tulips, daisies and grass (instanced)
  const stemGeo = new THREE.CylinderGeometry(0.004, 0.008, 0.34, 4, 4); stemGeo.translate(0, 0.17, 0); { const pp = stemGeo.attributes.position; for (let i = 0; i < pp.count; i++) { const yy = pp.getY(i) / 0.34; pp.setX(i, pp.getX(i) + 0.04 * yy * yy); } }
  const leafGeo = new THREE.ConeGeometry(0.02, 0.17, 4); leafGeo.translate(0, 0.085, 0); leafGeo.rotateZ(-0.55); leafGeo.scale(1, 1, 0.35);
  const cupGeo = new THREE.LatheGeometry([[0.0, 0.0], [0.022, 0.006], [0.036, 0.03], [0.034, 0.062], [0.022, 0.082], [0.012, 0.074], [0.0, 0.068]].map(([a, b]) => new THREE.Vector2(a, b)), 8); cupGeo.translate(0.04, 0.32, 0);
  const NT = 1500; const stems = new THREE.InstancedMesh(stemGeo, MS('#4F9A55'), NT); const cups = new THREE.InstancedMesh(cupGeo, MS('#FFFFFF', { roughness: 0.6 }), NT); const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const eu = new THREE.Euler(); let nt = 0; const leaves = new THREE.InstancedMesh(leafGeo, MS('#5BA75E'), NT);
  const TC = ['#E5303A', '#E5303A', '#E5303A', '#FF6B7A', '#F5C93A', '#FF8FC0', '#F7F0E6'];
  const addTulip = (x, z, s, c) => { if (nt >= NT) return; const y = ground(x, z); eu.set((R() - 0.5) * 0.3, R() * 6, (R() - 0.5) * 0.3); q.setFromEuler(eu); m4.compose(V(x, y, z), q, V(s, s, s)); stems.setMatrixAt(nt, m4); cups.setMatrixAt(nt, m4); leaves.setMatrixAt(nt, m4); cups.setColorAt(nt, col(c)); regI([stems, cups, leaves], nt, x, y + 0.2, z, 0.07); nt++; };
  const bedClear = (x, z) => hypot(x - BED.x, z - BED.z) < BED.r + 0.1;
  for (let k = 0; k < 520; k++) { const x = -5 + R() * 24; if (x > BRIDGE.x0 - 0.5 && x < BRIDGE.x1 + 0.5) continue; const side = R() < 0.5; const z = side ? -0.7 - R() * 0.75 : 0.95 + R() * 0.55; if (!side && R() < 0.75) continue; if (Math.sin(x * 1.7 + z * 2.3) < -0.15) continue; addTulip(x, z, 0.8 + 0.7 * R(), x < 9 ? TC[floor(R() * 7)] : ['#FFB3C7', '#FFFFFF', '#FFD0DE'][k % 3]); }
  for (let k = 0; k < 90; k++) { const a = R() * PI * 2, r = sqrt(R()) * (BED.r - 0.05); addTulip(BED.x + cos(a) * r, BED.z + sin(a) * r * 0.9, 1.1 + 0.5 * R(), ['#E5303A', '#E5303A', '#E5303A', '#FF4B4B', '#C91F2E'][k % 5]); }
  stems.instanceMatrix.needsUpdate = true; cups.instanceMatrix.needsUpdate = true; if (cups.instanceColor) cups.instanceColor.needsUpdate = true; stems.count = nt; cups.count = nt; leaves.count = nt; leaves.instanceMatrix.needsUpdate = true; stems.castShadow = false; G.add(stems, cups, leaves);
  // the red bed: a shallow bowl of soil in a ring of stones
  { const ring = new THREE.Group(); ring.position.set(BED.x, ground(BED.x, BED.z), BED.z); G.add(ring); for (let k = 0; k < 26; k++) { const a = k / 26 * PI * 2; const st = vball(0.1, ['#B9B2A6', '#A8A296', '#C7C0B2'][k % 3], cos(a) * BED.r, 0.05, sin(a) * BED.r * 0.9, ring, [1, 0.7, 1], 8, 6); st.scale.set(1.2, 0.7, 1); }
    const soil = vcyl(BED.r - 0.04, BED.r - 0.04, 0.05, '#5A4033', 0, 0.02, 0, ring, 22); soil.scale.z = 0.9; }
  // the tulips that open on cue: Teo's hero tulip and three on the bed's lower edge (petals swing outward)
  const heroTulips = [];
  function heroTulip(x, z, h, c, at, dur) { const g = new THREE.Group(); g.position.set(x, ground(x, z), z); G.add(g); vcyl(0.008, 0.01, h, '#4F9A55', 0, h / 2, 0, g, 5); const petals = [];
    for (let k = 0; k < 3; k++) { const a = k / 3 * PI * 2; const p = vball(0.045, c, 0, h + 0.05, 0, g, [0.7, 1.5, 0.45], 8, 6); const pg = new THREE.Group(); pg.position.set(0, h, 0); pg.rotation.y = a; g.add(pg); p.parent.remove(p); p.position.set(0, 0.06, 0.012); pg.add(p); petals.push(pg); }
    heroTulips.push({ petals, at, dur }); return g; }
  heroTulip(TULIP_HERO.x, TULIP_HERO.z, 0.44, '#E5303A', TULIP_HERO.open[0], TULIP_HERO.open[1] - TULIP_HERO.open[0]);
  TULIPS3.forEach((t3) => heroTulip(t3.x, t3.z, 0.34, '#E5303A', t3.at, 0.5));
  heroTulip(13.55, -0.58, 0.4, '#E5303A', 190.6, 1.0); // the last red tulip opens in the near planter (shot 67)
  // shot 1: one big crimson tulip beside Teo's cheek that Red peeks around (a fixed foreground flower)
  { const g = new THREE.Group(); g.position.set(-0.27, 0, 0.36); G.add(g); vcyl(0.012, 0.016, 0.72, '#4F9A55', 0, 0.36, 0, g, 6); for (let k = 0; k < 3; k++) { const a = k / 3 * PI * 2; const p = vball(0.07, '#D92635', 0, 0.78, 0, g, [0.75, 1.5, 0.5], 9, 7); p.position.set(sin(a) * 0.028, 0.78, cos(a) * 0.028); p.rotation.y = a; p.rotation.x = 0.15; }
    const lf = vball(0.18, '#4F9A55', 0.1, 0.22, 0.02, g, [0.2, 1, 0.5], 8, 6); lf.rotation.z = -0.6; }
  // daisies (a clump near Teo and Ama in the red garden, a few elsewhere)
  { const geoD = new THREE.CircleGeometry(0.035, 8); geoD.rotateX(-PI / 2); const dm = new THREE.InstancedMesh(geoD, new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.7, side: THREE.DoubleSide }), 220); const ctr = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 5, 4), MS('#F5C93A'), 220);
    for (let k = 0; k < 220; k++) { const clump = k < 120; const x = clump ? 2.85 + (R() - 0.5) * 0.9 : -4 + R() * 24; const z = clump ? 0.55 + (R() - 0.5) * 0.45 : (R() < 0.5 ? -0.6 : 1.2) + (R() - 0.5) * 0.5; if (k % 4 === 3 || (x > BRIDGE.x0 - 0.3 && x < BRIDGE.x1 + 0.3) || (!clump && z > 0.9)) { m4.makeScale(0, 0, 0); dm.setMatrixAt(k, m4); ctr.setMatrixAt(k, m4); continue; } const y = ground(x, z) + 0.12 + 0.05 * R(); m4.makeTranslation(x, y, z); dm.setMatrixAt(k, m4); ctr.setMatrixAt(k, m4.clone().setPosition(x, y + 0.006, z)); }
    dm.userData.dec = 1; for (let k = 0; k < 220; k++) { dm.getMatrixAt(k, m4); const e0 = m4.elements; if (e0[0] === 0 && e0[5] === 0) continue; regI([dm, ctr], k, e0[12], e0[13], e0[14], 0.05); }
    G.add(dm, ctr); const gs = new THREE.InstancedMesh(new THREE.ConeGeometry(0.03, 0.2, 4), MS('#5FAE63'), 900); for (let k = 0; k < 900; k++) { const x = -5 + R() * 24; const z = -3 + R() * 5.5; if (k % 4 === 3 || (z > -0.4 && z < 0.9)) { m4.makeScale(0, 0, 0); gs.setMatrixAt(k, m4); continue; } eu.set((R() - 0.5) * 0.4, R() * 6, (R() - 0.5) * 0.4); q.setFromEuler(eu); const s = 0.7 + R(); m4.compose(V(x, ground(x, z) + 0.09, z), q, V(s, s, s)); gs.setMatrixAt(k, m4); } for (let k = 0; k < 900; k++) { gs.getMatrixAt(k, m4); const e0 = m4.elements; if (e0[0] === 0 && e0[5] === 0) continue; regI([gs], k, e0[12], e0[13] + 0.1, e0[14], 0.08); } G.add(gs); }
  // ---------------------------------------------------------------- the low stone wall behind the start, hedges, the garden gate
  { for (let k = 0; k < 24; k++) { const x = -4.2 + k * 0.26; const h = 0.34 + 0.1 * R(); const st = vbx(0.25, h, 0.3, ['#B9B2A6', '#A8A296', '#C7C0B2', '#B0A99C'][k % 4], x, h / 2, -1.2 + (R() - 0.5) * 0.04, G); st.rotation.y = (R() - 0.5) * 0.1; }
    for (let k = 0; k < 24; k++) { const x = -4.2 + k * 0.26; vbx(0.26, 0.07, 0.34, '#9C9689', x, 0.52 - 0.04 + 0.02 * (k % 2), -1.2, G); } }
  { // hedges: a front hedge pair at the gate, and the long hedge behind the red garden with a gap at x 4.1..4.7
    const hed = (x0, x1, z, h) => { const n = Math.ceil((x1 - x0) / 0.5); for (let k = 0; k < n; k++) { const x = x0 + (k + 0.5) * (x1 - x0) / n; for (let j = 0; j < 3; j++) { const r = 0.16 + 0.12 * R(); const b = vball(r, ['#3F8F4E', '#4FA25B', '#37804A', '#5AAB5C', '#2F7646'][(k + j * 2) % 5], x + (R() - 0.5) * 0.34, 0, z + (R() - 0.5) * 0.3, G, [1.1 + 0.3 * R(), (h / 0.6) * (0.55 + 0.3 * R()), 1.0 + 0.2 * R()], 7, 5); b.position.y = ground(b.position.x, z) + h * (0.25 + 0.25 * j / 2) + 0.05 * R(); reg(b, b.position.x, b.position.y, b.position.z, r * 1.1); } } };
    hed(2.5, 4.05, -2.2, 0.85); hed(4.75, 6.0, -2.2, 0.85); hed(1.0, 2.0, -2.2, 0.7);
    const g = new THREE.Group(); g.position.set(2.3, 0, 0); g.scale.set(1, 1, 1.53); G.add(g); vbx(0.12, 1.35, 0.12, '#8A5E3A', 0, 0.68, -0.62, g); const arch = vmesh(new THREE.TorusGeometry(0.62, 0.05, 6, 20, PI), '#8A5E3A', 0, 1.3, 0, g); arch.rotation.y = PI / 2;
    for (let k = 0; k < 16; k++) { const a = k / 15 * PI; vball(0.06, ['#E85D75', '#FF9AB4', '#F8F0E0'][k % 3], 0, 1.3 + sin(a) * 0.62, cos(a) * 0.62, g); }
    const leaf = new THREE.Group(); leaf.position.set(0, 0, -0.62); leaf.rotation.y = -PI / 2.2; g.add(leaf); for (let k = 0; k < 3; k++) vbx(0.04, 0.05, 1.05, '#B58A5E', 0, 0.3 + k * 0.22, 0.55, leaf); for (let k = 0; k < 5; k++) vbx(0.05, 0.7, 0.04, '#B58A5E', 0, 0.55, 0.08 + k * 0.23, leaf);
    const lam = new THREE.Group(); lam.position.set(0, 1.0, 0.0); g.add(lam); }
  // ---------------------------------------------------------------- lanterns (emissive; warm glow sprites) and bunting
  const lanternGlows = [];
  function lantern(x, z, h = 1.4) { const y = ground(x, z); reg(vbx(0.06, h, 0.06, '#5B4636', x, y + h / 2, z, G), x, y + h / 2, z, 0.06); const lm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.17), new THREE.MeshBasicMaterial({ color: '#FFD08A' })); lm.position.set(x, y + h + 0.1, z); G.add(lm); vbx(0.22, 0.05, 0.22, '#3E3228', x, y + h + 0.23, z, G); const gl = glowSprite(G, x, y + h + 0.1, z, 0.9, '#FFC878', 0.55); lanternGlows.push(gl); return lm; }
  for (const [x, z, h] of LAMPS) lantern(x, z, h);
  { const g = new THREE.Group(); G.add(g); for (let k = 0; k < 12; k++) { const x = -0.3 + k * 0.38; const y = 2.0 - 0.12 * sin(PI * k / 11) * 1 - 0.0; const t3 = vbx(0.14, 0.18, 0.01, ['#FF6B6B', '#FFD93B', '#6BCB77', '#4D96FF', '#FF9AD1'][k % 5], x, y, -0.9, g); t3.rotation.z = 0.2 * (k % 2 ? 1 : -1); } }
  // ---------------------------------------------------------------- the pond, the stream under the bridge, lily pads, reeds, willows
  const pondMat = new THREE.MeshStandardMaterial({ color: '#3F6FB4', roughness: 0.08, metalness: 0.0, emissive: '#102448', emissiveIntensity: 0.55, transparent: true, opacity: 0.94 });
  { const pond = new THREE.Mesh(new THREE.CircleGeometry(1, 44), pondMat); pond.rotation.x = -PI / 2; pond.scale.set(3.9, 3.0, 1); pond.position.set(7.4, 0.02, -5.4); G.add(pond);
    const neck = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 6.4, 1, 1), pondMat); neck.rotation.x = -PI / 2; neck.position.set(6.0, -0.02, 0.7); G.add(neck);
    for (let k = 0; k < 28; k++) { const a = R() * PI * 2; const r = sqrt(R()); const x = 7.4 + cos(a) * r * 3.5, z = -5.4 + sin(a) * r * 2.7; const lp = vcyl(0.16 + 0.08 * R(), 0.16, 0.012, ['#4E9A4F', '#5FAE5E', '#3F8A47'][k % 3], x, 0.04, z, G, 12); lp.rotation.y = R() * 6; if (k % 4 === 0) vball(0.05, '#FF9AC4', x, 0.07, z, G, [1, 0.6, 1]); }
    for (let k = 0; k < 8; k++) { const x = 5.4 + k * 0.31 * 0.4 + (k > 3 ? 3.2 : 0); const z = -2.4 + (R() - 0.5) * 0.25; const lp = vcyl(0.22, 0.2, 0.012, '#4E9A4F', 5.9 + (k - 3.5) * 0.12, 0.04, -2.0 + (R() - 0.5) * 0.4, G, 12); lp.rotation.y = R() * 6; void x; void z; }
    // reeds along the near bank and by the footbridge, two tall ones that frame the water at the end of shot 20
    const reeds = (x, z, n, hmax) => { for (let k = 0; k < n; k++) { const h = hmax * (0.6 + 0.5 * R()); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.012, h, 4), MS('#7BA55A')); r.position.set(x + (R() - 0.5) * 0.3, ground(x, z) + h / 2, z + (R() - 0.5) * 0.2); r.rotation.z = (R() - 0.5) * 0.25; G.add(r); reg(r, r.position.x, r.position.y, r.position.z, 0.06); const tip = vball(0.016, '#7A5236', r.position.x + r.rotation.z * -h * 0.5, ground(x, z) + h, r.position.z, G, [1, 3, 1], 6, 4); void tip; } };
    reeds(4.3, -2.4, 14, 0.8); reeds(8.7, -2.5, 10, 0.7); reeds(5.0, -1.8, 3, 1.2); reeds(7.2, -1.8, 3, 1.2); reeds(9.9, -3.0, 8, 0.8); reeds(3.2, -2.8, 8, 0.9);
    // stepping stones in the shallows and a stone edge
    for (let k = 0; k < 22; k++) { const a = PI + (k / 21) * PI; vball(0.1, ['#A8A296', '#B9B2A6'][k % 2], 7.4 + cos(a) * 3.95, 0.06, -5.4 + sin(a) * 3.05 * -1, G, [1.3, 0.7, 1]); } }
  function willow(x, z, h) { const g = new THREE.Group(); g.position.set(x, ground(x, z), z); G.add(g); reg(g, x, h * 0.6, z, 1.3); vcyl(0.06, 0.11, h, '#6B4A33', 0, h / 2, 0, g, 7); for (let k = 0; k < 15; k++) { const a = k / 15 * PI * 2; const L = 0.9 + 0.7 * R(); const s0 = V(cos(a) * 0.2, h - 0.1, sin(a) * 0.2), s1 = V(cos(a) * 0.62, h - L * 0.5, sin(a) * 0.62); vrod([s0.x, s0.y, s0.z], [s1.x, s1.y, s1.z], 0.012, '#5E7A44', g); const s2 = V(cos(a) * 0.72, h - L, sin(a) * 0.72); vrod([s1.x, s1.y, s1.z], [s2.x, s2.y, s2.z], 0.01, '#6EA457', g); for (let j = 0; j < 4; j++) vball(0.05, '#79B35E', lerp(s1.x, s2.x, j / 3), lerp(s1.y, s2.y, j / 3), lerp(s1.z, s2.z, j / 3), g, [1.8, 0.6, 1]); } for (let k = 0; k < 7; k++) vball(0.4, ['#5E9F55', '#6AAE5C'][k % 2], cos(k) * 0.3, h + 0.05 + 0.1 * (k % 2), sin(k) * 0.3, g, [1, 0.6, 1]); }
  willow(3.0, -1.7, 2.7); willow(8.2, -1.6, 2.6);
  // ripple ring and the blue streak across the water (shot 22)
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 40), new THREE.MeshBasicMaterial({ color: '#CFE4FF', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -PI / 2; ring.position.set(5.9, 0.04, -2.0); G.add(ring);
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.1), new THREE.MeshBasicMaterial({ color: '#7FB8FF', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); streak.rotation.x = -PI / 2; streak.position.set(6.4, 0.045, -2.0); G.add(streak);
  // ---------------------------------------------------------------- the arched footbridge
  { // ONE shallow arch from landing to landing: 18 planks on the curve, two continuous beams under them, 9 uprights standing on the beams, two continuous handrails between the end posts. Never registered as decor: it is never hidden.
    const g = new THREE.Group(); G.add(g); const x0 = BRIDGE.x0, x1 = BRIDGE.x1; const zc = (BRIDGE.z0 + BRIDGE.z1) / 2, zw = BRIDGE.z1 - BRIDGE.z0; const n = 18;
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n; const x = lerp(x0, x1, u); const sl = BRIDGE.rise * PI / (x1 - x0) * cos(PI * u); const p = vbx((x1 - x0) / n * 1.06 / cos(Math.atan(sl)), 0.05, zw + 0.06, ['#C4935E', '#B58A5E', '#BE8D58'][k % 3], x, deckY(x) - 0.025, zc, g); p.rotation.z = Math.atan(sl); }
    for (const z of [BRIDGE.z0 + 0.06, BRIDGE.z1 - 0.06]) { const m = 16; for (let k = 0; k < m; k++) { const xa = lerp(x0, x1, k / m), xb = lerp(x0, x1, (k + 1) / m); vrod([xa, deckY(xa) - 0.075, z], [xb, deckY(xb) - 0.075, z], 0.034, '#6B4A33', g, 6); }
      const P = 9; for (let k = 0; k <= P; k++) { const x = lerp(x0, x1, k / P); vrod([x, deckY(x) - 0.075, z], [x, deckY(x) + 0.64, z], 0.03, '#7A5236', g, 6); vball(0.04, '#7A5236', x, deckY(x) + 0.66, z, g, [1, 1, 1], 6, 5); }
      for (const hh of [0.62, 0.34]) { const r = 22; for (let k = 0; k < r; k++) { const xa = lerp(x0, x1, k / r), xb = lerp(x0, x1, (k + 1) / r); vrod([xa, deckY(xa) + hh, z], [xb, deckY(xb) + hh, z], hh > 0.5 ? 0.026 : 0.018, '#8A5E3A', g, 6); } } }
    for (const [xa, xb] of [[x0 - 0.35, x0], [x1, x1 + 0.35]]) vbx(xb - xa, 0.05, zw + 0.06, '#A98255', (xa + xb) / 2, -0.015, zc, g); // flush landings on the banks
  }
  // ---------------------------------------------------------------- sunflowers: a hero by the bridge exit, three on the terrace, a patch behind
  const sunflowers = [];
  function sunflower(x, z, h, big = 1) {
    const g = new THREE.Group(); g.position.set(x, ground(x, z), z); G.add(g); const bend = (R() - 0.5) * 0.3 * h; const seg = 5; const P = []; for (let i = 0; i <= seg; i++) { const u = i / seg; P.push([bend * u * u, h * u]); }
    for (let i = 0; i < seg; i++) vrod([P[i][0], P[i][1], 0], [P[i + 1][0], P[i + 1][1], 0], (0.02 - 0.009 * i / seg) * big, '#4F9A55', g, 5);
    for (const [u, sd] of [[0.28, 1], [0.5, -1], [0.7, 1]]) { const k = Math.round(u * seg); const lf = vball(0.1 * big, k % 2 ? '#5BA75E' : '#4A9250', P[k][0] + sd * 0.1 * big, P[k][1], 0, g, [1.6, 0.1, 0.75], 7, 5); lf.rotation.z = -sd * 0.55; lf.rotation.y = (R() - 0.5) * 0.8; }
    const head = new THREE.Group(); head.position.set(P[seg][0], P[seg][1], 0); head.rotation.y = R() * 6.28; head.rotation.x = -0.15 - R() * 0.25; g.add(head);
    const front = new THREE.Group(); head.add(front); front.rotation.x = -0.0;
    vcyl(0.075 * big, 0.085 * big, 0.05 * big, '#4A2F1E', 0, 0, 0, front, 14).rotation.x = PI / 2; vcyl(0.045 * big, 0.05 * big, 0.04 * big, '#6B4423', 0, 0, 0.012 * big, front, 12).rotation.x = PI / 2;
    for (let ring = 0; ring < 2; ring++) for (let k = 0; k < (ring ? 13 : 16); k++) { const a = k / (ring ? 13 : 16) * PI * 2 + ring * 0.2; const r = (0.105 - ring * 0.02) * big; const p = vball(0.04 * big, ring ? '#E8A400' : (k % 2 ? '#FFC21F' : '#FFB400'), cos(a) * r, sin(a) * r, -0.015 * big - ring * 0.012 * big, front, [0.85, 2.3, 0.3], 6, 4); p.rotation.z = a - PI / 2; p.rotation.x = 0.15; }
    sunflowers.push({ head, base: head.rotation.x }); reg(g, x, h * 0.6, z, 0.26 * big); return g; }
  sunflower(7.0, -0.95, 1.0, 1.0);
  SUNF_LIST().forEach(([x, z]) => sunflower(x, z, 0.85 + 0.15 * R(), 0.95));
  for (let k = 0; k < 13; k++) { const x = 7.8 + R() * 5.2; const z = -1.9 - R() * 1.1; sunflower(x, z, 0.9 + 0.7 * R(), 0.85 + 0.25 * R()); }
  function SUNF_LIST() { return [[9.6, -0.95], [10.4, -0.95], [11.2, -0.95]]; }
  // railing behind the terrace
  for (let k = 0; k < 9; k++) vbx(0.06, 0.8, 0.06, '#9A6E48', 8.8 + k * 0.4, 0.4, -2.35, G); vbx(3.4, 0.05, 0.05, '#9A6E48', 10.5, 0.7, -2.35, G); vbx(3.4, 0.05, 0.05, '#9A6E48', 10.5, 0.42, -2.35, G);
  // ---------------------------------------------------------------- the pergola with vines and fairy lights, the low gate with a broad wooden handle
  { const g = new THREE.Group(); G.add(g); for (const x of [10.2, 11.9]) for (const z of [-1.7]) vbx(0.09, 1.85, 0.09, '#8A5E3A', x, 0.92, z, g); for (const z of [-1.7, 1.7]) vbx(1.9, 0.08, 0.09, '#8A5E3A', 11.05, 1.85, z, g); for (let k = 0; k < 8; k++) vbx(0.06, 0.07, 3.5, '#9A6E48', 10.25 + k * 0.22, 1.9, 0, g);
    for (let k = 0; k < 70; k++) { const vx = 10.1 + R() * 2.0, vz = -1.7 + R() * 3.4, vy = 1.78 + R() * 0.3; vball(0.1 + 0.07 * R(), ['#4E9A4F', '#5FAE5E', '#3F8A47'][k % 3], vx, vy, vz, g, [1.3, 0.55, 1.3]); } for (let k = 0; k < 18; k++) vball(0.04, '#FFF4D8', 10.2 + R() * 1.8, 1.7 - 0.05 * R(), -1.65 + R() * 3.3, g).material = MB('#FFF4D8');
    for (const x of [10.55, 11.55]) for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), MB('#FFE9B0')); m.position.set(x + (R() - 0.5) * 0.2, 1.1 + R() * 0.7, (k % 2 ? 1 : -1) * (1.65 + 0.04 * R())); g.add(m); } }
  const gate = new THREE.Group(); gate.position.set(GATE.hinge[0], ground(GATE.hinge[0], GATE.hinge[1]), GATE.hinge[1]); G.add(gate);
  vbx(0.1, 0.9, 0.1, '#7A5236', GATE.hinge[0], ground(11, 0) + 0.45, GATE.hinge[1], G); 
  for (const y of [0.18, 0.4, 0.62]) vbx(0.04, 0.07, GATE.len, '#B58A5E', 0, y, GATE.len / 2, gate); for (let k = 0; k < 6; k++) vbx(0.04, 0.62, 0.06, '#B58A5E', 0, 0.4, 0.05 + k * 0.18, gate);
  vbx(0.07, 0.07, 0.2, '#6A4630', 0, 0.6, GATE.len - 0.06, gate); // the broad wooden handle
  upd.push((t) => { gate.rotation.y = -gateAngle(t); });
  // ---------------------------------------------------------------- blossom grove, picnic blanket, basket, blocks
  const blossomMats = ['#FFC6D8', '#FFB3CB', '#FFD9E4', '#FFFFFF'];
  function blossomTree(x, z, h, spread) { const g = new THREE.Group(); g.position.set(x, ground(x, z), z); G.add(g); reg(g, x, h * 0.8, z, spread * 1.1); vcyl(0.09, 0.15, h, '#6B4A33', 0, h / 2, 0, g, 7); for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; const e = V(cos(a) * spread, h + 0.5 + 0.3 * (k % 2), sin(a) * spread); vrod([0, h * 0.8, 0], [e.x, e.y, e.z], 0.035, '#6B4A33', g); }
    for (let k = 0; k < 46; k++) { const a = R() * PI * 2, r = sqrt(R()) * spread * 1.1; vball(0.16 + 0.12 * R(), blossomMats[k % 4], cos(a) * r, h + 0.35 + 0.5 * R() + 0.3 * (1 - r / spread), sin(a) * r, g, [1, 0.75, 1], 7, 5); } return g; }
  blossomTree(15.2, -3.2, 2.1, 1.3); blossomTree(17.0, -3.6, 2.4, 1.5); blossomTree(9.4, -3.6, 2.2, 1.2); blossomTree(19.0, -3.0, 2.0, 1.2);
  // two hanging blossom branches that frame the opening above the blanket (Pink sits between them at x ~ 12.15)
  for (const [bx0, d] of [[BLANKET.x - 0.72, -1], [BLANKET.x + 0.78, 1]]) { const g = new THREE.Group(); G.add(g); vrod([bx0 + d * 1.6, 2.4, -2.2], [bx0, 2.05, -1.0], 0.03, '#6B4A33', g); for (let k = 0; k < 12; k++) { const u = k / 11; vball(0.09 + 0.05 * R(), blossomMats[k % 4], lerp(bx0 + d * 1.6, bx0, u) + (R() - 0.5) * 0.2, lerp(2.4, 2.05, u) - 0.12 - 0.2 * R(), lerp(-2.2, -1.0, u), g, [1, 0.9, 1], 7, 5); } for (let k = 0; k < 5; k++) { const bx = bx0 + (R() - 0.5) * 0.3; vrod([bx, 2.0, -1.0], [bx + 0.02, 1.72 - 0.15 * R(), -1.0], 0.008, '#7C5A40', g); vball(0.07, blossomMats[k % 4], bx + 0.02, 1.7 - 0.15 * R(), -1.0, g); } }
  const blanket = new THREE.Group(); G.add(blanket);
  { const W = BLANKET_BOX.x1 - BLANKET_BOX.x0, Dd = BLANKET_BOX.z1 - BLANKET_BOX.z0; const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * Dd / W); const c = cv.getContext('2d'); c.fillStyle = '#F4EEE2'; c.fillRect(0, 0, cv.width, cv.height);
    const cell = cv.width / 12; c.fillStyle = '#E56B6B'; for (let i = 0; i * cell < cv.width; i += 2) c.fillRect(i * cell, 0, cell, cv.height); c.globalAlpha = 0.55; for (let j = 0; j * cell < cv.height; j += 2) c.fillRect(0, j * cell, cv.width, cell); c.globalAlpha = 1;
    c.strokeStyle = '#8F3A3A'; c.lineWidth = 3; c.setLineDash([9, 6]); c.strokeRect(10, 10, cv.width - 20, cv.height - 20); c.setLineDash([]); c.strokeStyle = '#D9C9B0'; c.lineWidth = 8; c.strokeRect(2, 2, cv.width - 4, cv.height - 4);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(W, Dd, 12, 8); geo.rotateX(-PI / 2); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, BLANKET_BOX.y);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.position.set((BLANKET_BOX.x0 + BLANKET_BOX.x1) / 2, 0, (BLANKET_BOX.z0 + BLANKET_BOX.z1) / 2); m.receiveShadow = true; blanket.add(m); }
  // the toy basket: a small woven basket with a low side handle (kept away from faces and hands)
  const basket = new THREE.Group(); G.add(basket); { vcyl(0.15, 0.115, 0.12, '#B98E57', 0, 0.06, 0, basket, 14); vcyl(0.158, 0.158, 0.014, '#9A7344', 0, 0.12, 0, basket, 14); for (let k = 0; k < 3; k++) vcyl(0.152 - k * 0.012, 0.12 - k * 0.01, 0.012, '#A67F4B', 0, 0.025 + k * 0.035, 0, basket, 14); const h = vmesh(new THREE.TorusGeometry(0.1, 0.012, 6, 14, PI), '#9A7344', 0, 0.12, 0, basket); h.rotation.set(0, PI / 2, 0); h.scale.set(1, 0.55, 1); }
  // the toy house: a rounded blue base with a door, two windows and a chimney stub, and a separate pink roof with thickness, trim and a chimney
  const toyWin = new THREE.MeshBasicMaterial({ color: '#CFE3F5' });
  const blue = new THREE.Group(); G.add(blue); { vmesh(new RoundedBoxGeometry(0.27, 0.17, 0.2, 3, 0.022), '#6FA8E8', 0, 0.085, 0, blue); vmesh(new RoundedBoxGeometry(0.29, 0.024, 0.22, 2, 0.01), '#4F86CC', 0, 0.012, 0, blue); vmesh(new RoundedBoxGeometry(0.29, 0.02, 0.22, 2, 0.01), '#4F86CC', 0, 0.16, 0, blue);
    const dr = vbx(0.06, 0.1, 0.012, '#8A5532', -0.055, 0.06, 0.104, blue); vball(0.014, '#FFD34A', -0.04, 0.06, 0.114, blue); vbx(0.07, 0.014, 0.02, '#8A5532', -0.055, 0.115, 0.104, blue); void dr;
    for (const x of [0.04, 0.095]) { vbx(0.056, 0.056, 0.014, '#FFFDF0', x, 0.1, 0.104, blue); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.036), toyWin); w.position.set(x, 0.1, 0.112); blue.add(w); vbx(0.056, 0.01, 0.022, '#F8F0DC', x, 0.07, 0.108, blue); } }
  const roof = new THREE.Group(); G.add(roof); { const sh = new THREE.Shape(); sh.moveTo(-0.17, 0); sh.lineTo(0.17, 0); sh.lineTo(0.0, 0.14); sh.lineTo(-0.17, 0); const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.23, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }); eg.translate(0, 0, -0.115); const rm = vmesh(eg, '#FF8DB5', 0, 0, 0, roof); void rm;
    vbx(0.012, 0.03, 0.25, '#D9608F', 0, 0.142, 0, roof); vbx(0.045, 0.07, 0.045, '#C45C8A', 0.07, 0.1, -0.04, roof); vbx(0.055, 0.012, 0.055, '#A84A78', 0.07, 0.138, -0.04, roof); for (const sd of [-1, 1]) vbx(0.012, 0.012, 0.25, '#D9608F', sd * 0.1, 0.07, 0, roof).rotation.z = -sd * 0.74; }
  const petal = new THREE.Mesh(new THREE.CircleGeometry(0.03, 8), new THREE.MeshBasicMaterial({ color: '#FFB6CB', side: THREE.DoubleSide })); petal.scale.set(1.3, 1, 1); petal.visible = false; G.add(petal);
  const NP = 90; const petP = new Float32Array(NP * 3); const petS = Array.from({ length: NP }, () => ({ x: 11 + R() * 4.5, y: R() * 3, z: -3 + R() * 3.5, ph: R() * 6.28, sp: 0.2 + R() * 0.3 })); const petG = new THREE.BufferGeometry(); petG.setAttribute('position', new THREE.BufferAttribute(petP, 3));
  const petMat = new THREE.PointsMaterial({ size: 0.05, color: '#FFC9D8', transparent: true, opacity: 0.8, depthWrite: false, sizeAttenuation: true }); const petals = new THREE.Points(petG, petMat); petals.frustumCulled = false; G.add(petals);
  // ---------------------------------------------------------------- the gazebo on the hill, planters
  { const gx = 16.4, gz = -1.1, gy = ground(gx, gz); const g = new THREE.Group(); g.position.set(gx, gy, gz); G.add(g); reg(g, gx, gy + 1.2, gz, 1.9); vcyl(1.45, 1.5, 0.12, '#B9B2A6', 0, 0.06, 0, g, 8); for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + PI / 8; vbx(0.1, 2.3, 0.1, '#F1EADB', cos(a) * 1.25, 1.2, sin(a) * 1.25, g); if (k % 2) vbx(0.5, 0.05, 0.05, '#F1EADB', cos(a) * 1.25, 0.8, sin(a) * 1.25, g).rotation.y = -a + PI / 2; }
    const cg = new THREE.ConeGeometry(1.75, 1.0, 8); const cone = vmesh(cg, '#7A8CC0', 0, 2.8, 0, g); void cone; vball(0.1, '#F5C93A', 0, 3.4, 0, g); for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2; const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 5), MB('#FFE9B0')); m.position.set(cos(a) * 1.4, 2.25, sin(a) * 1.4); g.add(m); } }
  for (const [px, pz] of [[13.4, -0.62], [13.5, 1.12]]) { reg(vbx(0.7, 0.28, 0.3, '#9A6E48', px, ground(px, pz) + 0.14, pz, G), px, ground(px, pz) + 0.3, pz, 0.4); for (let k = 0; k < 14; k++) reg(vball(0.07, ['#FF8FC0', '#F5C93A', '#E5303A', '#FFFFFF'][k % 4], px - 0.3 + 0.045 * k, ground(px, pz) + 0.34, pz + (k % 2) * 0.05 - 0.02, G), px, ground(px, pz) + 0.4, pz, 0.08); }
  // the final shot's flowers: two clumps in the lower corners, placed from the final camera (low, so they never reach a face)
  for (const sd of [-1, 1]) for (let k = 0; k < 34; k++) { const x = FINALCAM.from[0] + sd * (0.75 + 0.9 * R()), z = FINALCAM.from[2] - 2.35 + 0.6 * R(); const c = ['#E5303A', '#FF8FC0', '#F5C93A', '#FFFFFF'][k % 4]; const h = 0.18 + 0.2 * R(); const st = vcyl(0.006, 0.008, h, '#4F9A55', x, ground(x, z) + h / 2, z, G, 4); const hd = vball(0.045, c, x, ground(x, z) + h + 0.02, z, G, [0.8, 1.3, 0.8], 7, 5); reg(st, x, ground(x, z) + h / 2, z, 0.05, { fin: 1 }); reg(hd, x, ground(x, z) + h, z, 0.06, { fin: 1 }); }
  // ---------------------------------------------------------------- sparkles, fireflies, the star-sparkle ring
  const NS = 150; const sparkP = new Float32Array(NS * 3); const sparkS = Array.from({ length: NS }, () => ({ x: -4 + R() * 22, y: 0.4 + R() * 3.0, z: -3 + R() * 5, ph: R() * 6.28, sp: 0.4 + R() * 0.5 })); const sparkG = new THREE.BufferGeometry(); sparkG.setAttribute('position', new THREE.BufferAttribute(sparkP, 3));
  const sparkMat = new THREE.PointsMaterial({ size: 0.07, color: '#FFF4D6', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }); const sparks = new THREE.Points(sparkG, sparkMat); sparks.frustumCulled = false; G.add(sparks);
  const NF = 40; const flyP = new Float32Array(NF * 3); const flyG = new THREE.BufferGeometry(); flyG.setAttribute('position', new THREE.BufferAttribute(flyP, 3)); const flyMat = new THREE.PointsMaterial({ size: 0.09, color: '#F2F7B0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }); const flies = new THREE.Points(flyG, flyMat); flies.frustumCulled = false; G.add(flies);
  const fly = Array.from({ length: NF }, () => ({ x: 4 + R() * 14, y: 0.3 + R() * 1.5, z: -2 + R() * 3.5, ph: R() * 6.28, sp: 0.15 + R() * 0.25 }));
  // ---------------------------------------------------------------- the five face-stars
  S.stars = [0, 1, 2, 3, 4].map((i) => buildStar(i, G));
  S.starPos = (i, t) => { const p = starAt(i, t).p; return V(p[0], p[1], p[2]); };
  S.blockPos = { roof: (t) => V(...roofAnchor(t)), base: (t) => V(...baseAnchor(t)) };
  const blink = (i, t) => { let b = 0; if (i === 0) for (const [t0, d] of BLINK_STAR) { const u = (t - t0) / d; if (u > 0 && u < 1) b = max(b, sin(PI * u)); } const u = ((t + i * 1.7) % 4.1) / 0.16; if (u < 1 && !(i === 0 && t < 1.5)) b = max(b, sin(PI * u)); return b; };
  S.blue = blue; S.roof = roof;
  // visibility state for the current shot: hidden decor indices (a Set) and the sky-only mode (the countdown)
  const saved = new Map(); const M0 = new THREE.Matrix4(); let curKey = '';
  S.applyVis = (key, hidden, skyOnly) => { if (key === curKey) return; curKey = key; const ims = new Set();
    for (const o of S.scenery) o.visible = !skyOnly; // FIRST the sky-only switch, THEN the per-shot hide list (v7: the old order reset every hidden direct child of the set back to visible)
    decor.forEach((d, i) => { const hid = hidden.has(i);
      if (d.obj) d.obj.visible = !hid; else for (const im of d.ims) { if (!saved.has(im)) saved.set(im, im.instanceMatrix.array.slice()); const a = saved.get(im); const m = im.instanceMatrix.array; for (let q = 0; q < 16; q++) m[d.i * 16 + q] = hid ? (q < 11 && q % 4 !== 3 ? 0 : a[d.i * 16 + q]) : a[d.i * 16 + q]; ims.add(im); } });
    for (const im of ims) im.instanceMatrix.needsUpdate = true; };
  S.update = (t, camera) => {
    const d = DAWN2(t), hz = HORIZON2(t); const n = 1 - d; if (camera) dome.position.copy(camera.position);
    domeMat.uniforms.top.value.copy(mixC('#262E78', '#5568B8', d)); domeMat.uniforms.mid.value.copy(mixC('#3E4A98', '#C196C4', d)); domeMat.uniforms.hor.value.copy(mixC(mixC(mixC('#7472B4', '#C98E9E', hz), '#FFCB9A', d), '#FFA45E', 0.85 * smooth((t - 172) / 6) * (1 - smooth((t - 193) / 8))));
    starsMat.opacity = 0.92 * (1 - 0.92 * d); moon.material.opacity = 1 - 0.85 * d; moonGlow.material.opacity = 0.45 * (1 - 0.85 * d);
    const su = SUNUP(t); const sy = -50 + 150 * su; sunGlow.position.set(14, sy, -820); sunDisc.position.set(14, sy, -819); sunGlow.material.opacity = 0.6 * smooth((t - 170) / 8) + 0.25 * hz * (1 - su); sunDisc.material.opacity = 0.95 * smooth((t - 173) / 6);
    terrainMat.color.copy(mixC('#C4CCDC', '#E4DDCB', d)); clouds.forEach((c, k) => c.material.color.copy(mixC('#C9D2F0', '#FFE0A8', smooth((t - 190) / 8) * (0.5 + 0.5 * sin(k)))));
    for (const w of winMats) { w.m.color.copy(mixC('#5A4A3A', winBase, w.keep ? 1 : smooth((t - 1.0 - w.k * 4) / 1.5) * (t < 164 ? 0.55 + 0.35 * w.k : 1.0) + (t >= 164 ? 0.0 : 0))); if (!w.keep && t >= 164) w.m.color.copy(mixC('#9A7A4A', '#FFE2A0', smooth((t - 164 - w.k * 4) / 1.5))); }
    toyWin.color.copy(mixC('#CFE3F5', '#FFD27A', smooth((t - 164.3) / 1.2)));
    S.stars.forEach((st, i) => {
      const s = starAt(i, t); const p = s.p; st.g.position.set(p[0], p[1], p[2]); st.g.scale.setScalar(s.size / 1.4);
      if (camera) { const dx = camera.position.x - p[0], dz = camera.position.z - p[2]; st.g.rotation.set(0, Math.atan2(dx, dz), s.roll, 'YXZ'); }
      st.mat.emissiveIntensity = 0.3 + 1.0 * s.glow; st.halo.material.opacity = 0.1 + 0.6 * s.glow; st.halo.scale.setScalar(1.7 + 1.2 * s.glow);
      st.light.intensity = (s.size < 0.8 ? 1.15 : 0) * s.glow * (1 - 0.6 * DAWN2(t)); st.light.position.set(0, 0, 0.5);
      for (const e of st.eyes) e.scale.y = 1.25 * (1 - 0.88 * blink(i, t));
    });
    // opening tulips
    for (const h of heroTulips) { const o = mj((t - h.at) / h.dur); h.petals.forEach((pg, k) => { pg.rotation.x = 0; pg.children[0].rotation.x = 0; pg.rotation.z = 0; const tilt = lerp(0.05, 0.55, o); pg.rotation.set(0, k / 3 * PI * 2, 0); pg.children[0].position.set(0, 0.06, 0.012 + 0.03 * o); pg.children[0].rotation.x = tilt; }); }
    // gate handled by upd; the petals; the sunflowers lift their heads while Yellow sails over the pergola (104.6-106.6)
    for (const f of sunflowers) f.head.rotation.x = f.base - 0.45 * mj((t - 104.6) / 1.2) * (1 - mj((t - 107.4) / 1.5));
    for (const fn of upd) fn(t, camera);
    // pond: ripple ring at 60.4 and the blue streak at 59.3-60.5
    { const u = (t - 60.4) / 2.2; ring.visible = u > 0 && u < 1; if (ring.visible) { ring.scale.setScalar(0.1 + 0.9 * u); ring.material.opacity = 0.7 * (1 - u); } const w = (t - 59.3) / 1.2; streak.visible = w > 0 && w < 1.4; if (streak.visible) { streak.scale.set(0.2 + 1.8 * clamp(w), 1, 1); streak.material.opacity = 0.55 * (1 - clamp(w - 0.2, 0, 1)); } }
    // the blocks, basket and petal
    { const r = roofAnchor(t), b = baseAnchor(t); const on = t >= 128.0; blue.visible = roof.visible = on; basket.visible = on && t < 170; blue.position.set(b[0], b[1] - 0.07, b[2]); roof.position.set(r[0], r[1] - 0.05, r[2]); basket.position.set(BASKET_SPOT[0], BY, BASKET_SPOT[1]);
      blue.rotation.y = HOUSE_YAW; roof.rotation.y = HOUSE_YAW; const pt = petalAt(t); petal.visible = !!pt && pt.gone < 0.99; if (pt) { petal.position.set(pt.p[0] + 0.1 * pt.gone, pt.p[1], pt.p[2]); petal.rotation.set(1.2 + pt.rot * 0.3, pt.rot, 0.3); petal.scale.setScalar(1 - pt.gone); } }
    // soft sparkles and fireflies; petals drifting down in the grove
    const festive = 0.3 + 0.5 * (smooth((t - 4) / 4) * 0.5 + smooth((t - 150) / 3) * 0.5 + smooth((t - 171) / 3)); sparkMat.opacity = clamp(0.4 * festive + 0.12 * sin(2 * PI * t * 0.45)) * (1 - 0.35 * d);
    for (let k = 0; k < NS; k++) { const s = sparkS[k]; sparkP[k * 3] = s.x + 0.14 * sin(t * s.sp + s.ph); sparkP[k * 3 + 1] = s.y + 0.1 * sin(t * s.sp * 0.7 + s.ph * 2); sparkP[k * 3 + 2] = s.z + 0.12 * cos(t * s.sp + s.ph); } sparkG.attributes.position.needsUpdate = true;
    flyMat.opacity = 0.75 * n * smooth((t - 2) / 3); for (let k = 0; k < NF; k++) { const s = fly[k]; flyP[k * 3] = s.x + 0.7 * sin(t * s.sp + s.ph); flyP[k * 3 + 1] = s.y + 0.25 * sin(t * s.sp * 1.7 + s.ph); flyP[k * 3 + 2] = s.z + 0.6 * cos(t * s.sp * 0.8 + s.ph); } flyG.attributes.position.needsUpdate = true;
    for (let k = 0; k < NP; k++) { const s = petS[k]; const y = ((s.y - t * s.sp * 0.25) % 3 + 3) % 3; petP[k * 3] = s.x + 0.3 * sin(t * s.sp + s.ph); petP[k * 3 + 1] = y; petP[k * 3 + 2] = s.z + 0.2 * cos(t * s.sp + s.ph); } petG.attributes.position.needsUpdate = true; petMat.opacity = 0.8 * smooth((t - 120) / 4) * (1 - smooth((t - 172) / 6));
    for (const g of lanternGlows) g.material.opacity = 0.55 * (1 - 0.7 * d);
  };
  { const keep = new Set([dome, skyStars, moon, moonGlow, sunGlow, sunDisc, ...clouds, ...S.stars.map((q) => q.g)]); S.scenery = G.children.filter((c) => !keep.has(c)); }
  return S;
}
void VCM; void VCM2; void paint; void mergeGeometries; void BASE_SPOT; void posAt; void abs; void COLORS; void hillH;

/** the light script (near white; the dome carries the colour): night, then dawn from 163 s */
export function lightingAtR(t) {
  const d = DAWN2(t); const sun = SUNUP(t);
  return {
    cine: {
      hemi: { sky: '#' + mixC('#E2E4FF', '#FFF0E0', d).getHexString(), ground: '#' + mixC('#A3A3C6', '#B8AE9C', d).getHexString(), i: 0.64 + 0.3 * d },
      sun: { color: '#' + mixC('#F4F4FF', '#FFF1DC', d).getHexString(), i: 1.0 + 0.9 * sun },
      rim: { color: '#' + mixC('#CFD8FF', '#FFE6D2', d).getHexString(), i: 0.8 },
      env: 0.32, bg: '#' + mixC('#6A68AC', '#FFCB9A', d).getHexString(),
    },
    grade: { temp: 0, highlights: '#ffffff', shadows: '#000000', sat: 1.12, contrast: 1.05, exposure: 1.02 + 0.03 * d, vignette: 0.2 },
    bloom: { strength: 0.34 + 0.08 * d, threshold: 0.76 },
  };
}
