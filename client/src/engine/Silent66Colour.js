// Episode 66 v3: the 10-15 % colour accents (PLAN-V3 section 3) and the night retints of section 2 that live on other modules' objects. Greens and blues stay dominant.
// buildColour(stage) -> { group, update(t, camera) }: own group under stage.group; existing objects are found by name and only their materials are touched. Pure in song time.
import { THREE, TEX, V, col, rnd, glowSprite } from './Silent66Tex.js';

const { PI, sin, cos, max, floor, hypot } = Math;
const FLOWERS = ['#FF5A6E', '#FFB238', '#4F8BFF', '#FF8FD1', '#B07CFF']; // poppy, marigold, cornflower, pink, lilac
const DOT_VS = 'attribute vec3 aCol; attribute float aPh; uniform float uTime; uniform float uPx; varying vec3 vC; varying float vA;'
  + ' void main(){ vC = aCol; vA = 0.55 + 0.45 * sin(uTime * (1.1 + fract(aPh) * 1.4) + aPh * 7.0); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = 3.0 * uPx; }';
const DOT_FS = 'varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = 1.0 - smoothstep(0.3, 1.0, r); gl_FragColor = vec4(vC * a * vA * 1.3, 1.0); }';

export function buildColour(stage) {
  const set = stage?.set; if (!set?.group) return { update() {} };
  const G = new THREE.Group(); G.name = 'silent66_colour'; stage.group.add(G);
  const R = rnd(6633); const ground = (x, z) => set.ground(x, z);
  const std = (c, glow = 0.12, extra = {}) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: glow, roughness: 0.9, side: THREE.DoubleSide, ...extra });
  const mats = new Map(); const mat = (c, glow = 0.12) => { const k = c + glow; if (!mats.has(k)) mats.set(k, std(c, glow)); return mats.get(k); };
  const add = (geo, c, x, y, z, glow = 0.12, parent = G) => { const m = new THREE.Mesh(geo, mat(c, glow)); m.position.set(x, y, z); m.castShadow = false; m.receiveShadow = true; m.userData.noCollide = true; parent.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const ball = (r, w = 8, h = 6) => new THREE.SphereGeometry(r, w, h);

  // ---------------------------------------------------------------- meadow and path: 40 % of the flower heads retinted, petals glow 0.15
  Object.values(set.flora?.heads || {}).forEach((im, k) => {
    for (let i = 0; i < im.count; i++) if ((i * 7 + k) % 5 < 2) im.setColorAt(i, col(FLOWERS[floor(R() * FLOWERS.length)]));
    im.instanceColor.needsUpdate = true;
    im.material.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.15;'); };
    im.material.customProgramCacheKey = () => 'silent66_petalGlow'; im.material.needsUpdate = true;
  });
  // extra glowing blooms on the camp hill (clear of the fire and the sheepskin)
  { const spots = [[10.6, -24.3], [17.4, -24.1], [18.0, -19.4], [11.3, -18.4], [13.0, -25.2], [19.8, -21.5], [9.8, -20.8], [16.0, -17.6]]; const n = spots.length * 28;
    const im = new THREE.InstancedMesh(ball(0.035, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' }), n); const q = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const [cx, cz] = spots[floor(i / 28)]; const a = R() * PI * 2, d = Math.sqrt(R()) * 0.75; const x = cx + cos(a) * d, z = cz + sin(a) * d; q.position.set(x, ground(x, z) + 0.07 + R() * 0.09, z); q.scale.set(1, 0.6, 1); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, col(FLOWERS[floor(R() * FLOWERS.length)]).multiplyScalar(0.75)); }
    im.name = 'silent66_campBlooms'; im.userData.noCollide = true; G.add(im); }

  // ---------------------------------------------------------------- fireflies: 60 points drifting along the path and the meadow edges
  const NFF = 60; const home = []; const fPos = new Float32Array(NFF * 3), fCol = new Float32Array(NFF * 3), fPh = new Float32Array(NFF);
  { const path = set.PATH || []; const edges = [[0.9, 4.0], [4.0, 4.5], [7.0, 4.0], [8.6, 2.4], [3.6, -3.2], [-1.0, 5.4], [5.5, -13.5], [11.5, -17.4]];
    for (let i = 0; i < NFF; i++) { let x, z;
      if (i < 36 && path.length > 1) { const s = (i / 36) * (path.length - 1); const j = Math.min(path.length - 2, floor(s)); const u = s - j; const side = i % 2 ? 1 : -1; x = path[j][0] + (path[j + 1][0] - path[j][0]) * u + side * (0.9 + R() * 0.8); z = path[j][2] + (path[j + 1][2] - path[j][2]) * u; }
      else { const e = edges[i % edges.length]; x = e[0] + (R() - 0.5) * 1.4; z = e[1] + (R() - 0.5) * 1.4; }
      home.push([x, ground(x, z) + 0.25 + R() * 0.8, z]); const c = col(i % 3 ? '#FFE98A' : '#CFFF8A'); fCol.set([c.r, c.g, c.b], i * 3); fPh[i] = R() * 20; } }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fPos, 3)); fg.setAttribute('aCol', new THREE.BufferAttribute(fCol, 3)); fg.setAttribute('aPh', new THREE.BufferAttribute(fPh, 1));
  const fu = { uTime: { value: 0 }, uPx: { value: 1 } };
  const flies = new THREE.Points(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false, uniforms: fu, vertexShader: DOT_VS, fragmentShader: DOT_FS }));
  flies.name = 'silent66_fireflies'; flies.frustumCulled = false; flies.userData.noCollide = true; flies.onBeforeRender = (r) => { const rt = r.getRenderTarget(); fu.uPx.value = (rt ? rt.height : r.domElement.height) / 360; }; G.add(flies);

  // ---------------------------------------------------------------- 6 clay pots along the yard wall (inside the yard), a blue band and a bloom each
  const potGeo = new THREE.LatheGeometry([[0, 0], [0.11, 0.01], [0.17, 0.12], [0.16, 0.24], [0.1, 0.3], [0.13, 0.34]].map(([a, b]) => new THREE.Vector2(a, b)), 18);
  [[1.3, 3.95], [2.4, 4.15], [3.5, 4.35], [4.8, 4.25], [5.9, 4.05], [7.4, 3.6]].forEach(([x, z], i) => { const y = ground(x, z); add(potGeo, '#C8643A', x, y, z, 0.1);
    add(new THREE.CylinderGeometry(0.173, 0.173, 0.05, 18, 1, true), '#3E7BD6', x, y + 0.18, z, 0.15);
    for (let k = 0; k < 5; k++) add(ball(0.05), FLOWERS[(i + k) % 5], x + (k ? cos(k * 1.57) * 0.08 : 0), y + (k ? 0.36 : 0.41), z + (k ? sin(k * 1.57) * 0.08 : 0), 0.3); });

  // ---------------------------------------------------------------- the town: windows warm and bright, door curtains and awnings on 8 houses, 9 lamps across the gate
  const win = set.world?.windows;
  if (win) { const a = col('#FFCF7A'), b = col('#FFF1D4'); win.material.color.setRGB(a.r / b.r * 1.6, a.g / b.g * 1.6, a.b / b.b * 1.6);
    const m = new THREE.Matrix4(), p1 = V(), p2 = V(), q = new THREE.Quaternion(), s = V(); const tints = ['#E2475F', '#2FA4A0', '#F2B33D', '#7A5BD6'];
    // odd houses: window 0 at (+0.24 w, 0.56 h), window 1 over the door at (-0.2 w, 0.76 h): the door foot follows from the two
    for (let n = 0; n < 8; n++) { const h = 2 * n + 1; if (2 * h + 1 >= win.count) break; win.getMatrixAt(2 * h, m); m.decompose(p1, q, s); win.getMatrixAt(2 * h + 1, m); m.decompose(p2, q, s);
      const y0 = p1.y - 0.56 * (p2.y - p1.y) / 0.2; const d = new THREE.Group(); d.position.set(p2.x, y0, p2.z); d.quaternion.copy(q); G.add(d);
      add(box(0.62, 1.0, 0.05), tints[n % 4], 0, 0.6, 0.03, 0.3, d); add(box(1.0, 0.08, 0.5), tints[(n + 2) % 4], 0, 1.3, 0.2, 0.3, d).rotation.x = 0.35; } }
  { const A = V(29.0, ground(29.6, 19.6) + 2.9, 20.3), B = V(28.9, ground(29.4, 23.6) + 2.9, 22.9); const c = ['#FF8A7A', '#FFD36A', '#7FE0D0', '#C3A6FF'];
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9; const p = A.clone().lerp(B, u); p.y -= 0.45 * sin(PI * u); const lamp = new THREE.Mesh(ball(0.11), new THREE.MeshBasicMaterial({ color: c[i % 4], toneMapped: false })); lamp.position.copy(p); lamp.userData.noCollide = true; G.add(lamp); glowSprite(G, p.x - 0.12, p.y, p.z, 0.6, c[i % 4], 0.45).userData.noCollide = true; } }

  // ---------------------------------------------------------------- the shelter: hangings 15 % toward cream, painted jars, dried flowers, the patchwork quilt
  const cream = col('#F4EEE0');
  set.group.traverse((o) => { if (o.name !== 'silent66_hanging') return; const hex = o.position.z < -0.7 ? '#C2384E' : o.position.z > 0.7 ? '#2F7F8A' : '#F2B33D'; const m = o.material;
    const map = TEX.weaveTex(130 + floor(o.position.z * 7), [[0.08, 0.1, '#EFE6D2'], [0.45, 0.07, '#8A6A90'], [0.72, 0.12, '#EFE6D2']]); m.map = m.emissiveMap = map; m.color.copy(col(hex).lerp(cream, 0.15)); m.emissive.copy(m.color); m.emissiveIntensity = 0.1; m.needsUpdate = true; });
  { const jarGeo = new THREE.LatheGeometry([[0, 0], [0.09, 0.01], [0.15, 0.13], [0.13, 0.27], [0.06, 0.34], [0.078, 0.39], [0.064, 0.4]].map(([a, b]) => new THREE.Vector2(a, b)), 18);
    [[-4.07, 1.33, -0.75, 0.7, '#2F8F7E'], [-4.07, 1.38, 0.75, 0.7, '#C8553D'], [-3.2, 1.57, -2.8, 0.75, '#3D5DB8'], [-2.95, 1.57, -2.8, 0.55, '#C8553D'], [-2.72, 1.57, -2.8, 0.65, '#2F8F7E']]
      .forEach(([x, y, z, s, c]) => add(jarGeo, c, x, y, z, 0.12).scale.setScalar(s * 1.03)); }
  { const x = -1.9, y = 2.25, z = -2.8; // the dried bunch: tied at the top, heads hanging
    for (let i = 0; i < 26; i++) { const dx = (R() - 0.5) * 0.24, dy = -0.2 - R() * 0.14, dz = (R() - 0.5) * 0.08; const stem = add(new THREE.CylinderGeometry(0.004, 0.004, hypot(dx, dy), 4), '#9A8C5A', x + dx / 2, y + dy / 2, z + dz / 2, 0.05); stem.rotation.z = Math.atan2(dx, -dy); add(ball(0.022, 6, 4), i % 3 ? '#9A7BD8' : '#F0A030', x + dx, y + dy, z + dz, 0.2); } }
  { const top = (set.seats?.JL ?? 0.288) + 0.006; const c = ['#E05A6B', '#F2C14E', '#4AA3C9', '#7BC47F'];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) add(box(0.098, 0.006, 0.098), c[(i + 2 * j) % 4], -1.35 + i * 0.1, top, -2.6 + j * 0.1, 0.12);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) add(box(0.098, 0.098, 0.008), c[(i + 2 * j + 1) % 4], -1.35 + i * 0.1, top - 0.05 - j * 0.1, -2.238, 0.12); }

  // ---------------------------------------------------------------- the camp: a striped blanket roll on the boulder BO, ewe collars with brass bells
  { const roll = new THREE.Group(); roll.position.set(12.2, 3.82, -23.3); roll.rotation.y = 0.5; G.add(roll); const c = ['#D94F5C', '#F2B33D', '#3E7BD6'];
    for (let i = 0; i < 9; i++) add(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 16), c[i % 3], (i - 4) * 0.07, 0, 0, 0.15, roll).rotation.z = PI / 2; }
  const collars = (stage.animals?.ewes || []).map((e, i) => { const H = e.P?.H || 0.6; const g = new THREE.Group(); g.name = 'silent66_collar' + i; G.add(g);
    add(new THREE.TorusGeometry(0.12 * H, 0.022 * H, 8, 20), ['#E2475F', '#2FA4A0', '#F2B33D'][i % 3], 0, 0, 0, 0.25, g);
    const bell = add(new THREE.ConeGeometry(0.035 * H, 0.06 * H, 10), '#D9A441', 0, 0, 0, 0.25, G); return { e, g, bell, H }; });

  const rock = []; set.group.traverse((o) => { if (['silent66_wall', 'silent66_ceiling', 'silent66_mouthFace', 'silent66_outerRock'].includes(o.name)) rock.push(o.material); });

  return {
    group: G,
    update(t) {
      for (const m of rock) m.emissiveIntensity = 0; // section 2: the rock no longer lights itself (set.update writes it each frame, this runs after)
      G.visible = t >= 2.8; if (!G.visible) return; // the Cloud Garden has its own colours
      fu.uTime.value = t;
      home.forEach(([x, y, z], i) => { const p = fPh[i]; fPos[i * 3] = x + 0.35 * sin(t * 0.31 + p) + 0.12 * sin(t * 0.83 + p * 2); fPos[i * 3 + 1] = max(ground(x, z) + 0.12, y + 0.18 * sin(t * 0.47 + p * 3)); fPos[i * 3 + 2] = z + 0.35 * cos(t * 0.27 + p * 1.7); });
      fg.attributes.position.needsUpdate = true;
      for (const { e, g, bell, H } of collars) { const n = e.pos('Neck'), h = e.pos('Head'); g.position.copy(n).lerp(h, 0.3); g.lookAt(h); bell.position.copy(g.position); bell.position.y -= 0.14 * H; }
    },
  };
}
