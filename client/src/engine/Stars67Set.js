// Episode 67 "Five Little Stars": the world of PLAN.md. Opt-in (setting.stars67). A round grassy hilltop on New Year's night turning to dawn: the star arch with five little face-stars
// on strings (red, blue, yellow, green, pink), pine trees, a sleepy village far below, a sky dome (night -> dawn), soft sparkles and fireflies. Metres, y up, +x east, +z south (camera side).
// The children stand at z ~ 0 on the left (x -1.2 .. 0.4); the arch stands at x 1.1 .. 4.3, z 0.9, so the lens sees both. Everything is a pure function of song time (update(t, camera)).
// Colour rule (SCENE-02): near-white light, the dome carries the colour. Sparkles twinkle slowly (<= 0.9 Hz), never flash.
import { THREE, glowSprite, vmesh, VCM, smooth, up, rnd, col } from './Sheep63Tex.js';

const { PI, sin, cos, min, max, hypot, sqrt, floor } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mixC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), clamp(k));

export const ARCH = { z: 0.9, beamY: 2.45, x0: 1.1, x1: 4.3 };
export const STAR_X = [1.7, 2.25, 2.8, 3.35, 3.9];
export const STAR_Y = 1.98;
export const COLORS = ['#FF4B4B', '#3F8CFF', '#FFD93B', '#43D17A', '#FF7FB5'];
export const NAMES = ['red', 'blue', 'yellow', 'green', 'pink'];
export const WAKE = [2.0, 3.3, 4.6, 5.9, 7.2]; // each star wakes and lights (the instrumental opening)
export const VERSE = [[38.4, 56.2], [56.2, 77.0], [88.4, 108.7], [108.7, 132.0], [132.0, 150.0]]; // star k is the spotlight star
export const RISE = [[55.4, 60.0], [72.0, 76.8], [105.0, 109.6], [126.0, 130.6], [148.4, 153.0]]; // the star floats up to the sky
export const RETURN0 = 166.4; // the five come back to their hooks (+0.35 s each), 4.4 s flight
// the rainbow arc: a vertical arc of five stars about 40 m away toward +x (where the children look), 24 deg of azimuth, elevation 26-36 deg
const SKY_C = [38.4, 0, -10], SKY_U = [0.25, 0, 0.96], SKY_Y = [20, 26, 29, 26, 20];
export const SKY = SKY_Y.map((y, i) => [SKY_C[0] + SKY_U[0] * (i - 2) * 9, y, SKY_C[2] + SKY_U[2] * (i - 2) * 9]);
export const SKY_CENTRE = [38.4, 25, -10];
export const DAWN = (t) => smooth((t - 150) / 34); // 0 night .. 1 dawn
const ease = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };

/** where star i is (0 = on its hook, 1 = in the sky) at song time t */
export function flight(i, t) {
  const [a, b] = RISE[i]; const rise = ease((t - a) / (b - a)); const back = ease((t - (RETURN0 + 0.35 * i)) / 4.4);
  return clamp(rise - back);
}
/** star i's world position, scale (m per unit star), glow 0..1 and roll */
export function starState(i, t) {
  const f = flight(i, t); const hook = V(STAR_X[i], STAR_Y, ARCH.z); const sky = V(...SKY[i]);
  const sway = sin(2 * PI * (t / 3.2) + i * 1.3) * (1 - f);
  const p = hook.clone().add(V(0.06 * sway, 0.02 * cos(t * 1.7 + i), 0)).lerp(sky, f);
  p.x += sin(f * PI) * (i - 2) * 1.2 + sin(f * PI) * 0.8; p.y += sin(f * PI) * 2.4;
  const awake = ease((t - WAKE[i]) / 0.9);
  const [v0, v1] = VERSE[i]; const spot = ease((t - v0) / 0.7) * (1 - ease((t - (RISE[i][1] - 1.0)) / 1.0));
  const pulse = (c) => { const u = (t - c) / 0.55; return u > 0 && u < 1 ? sin(PI * u) : 0; };
  const count = [150.2, 150.7, 151.2, 151.7, 152.2][i]; const colour = [155.7, 156.55, 157.4, 158.45, 159.5][i];
  const dawnPop = (() => { const u = (t - (RETURN0 + 0.35 * i + 4.4)) / 1.4; return u > 0 && u < 1 ? sin(PI * u) : 0; })();
  const glow = clamp(0.16 + 0.52 * awake + 0.42 * spot + 0.45 * (pulse(count) + pulse(colour)) + 0.35 * dawnPop + 0.3 * sin(PI * f));
  const size = lerp(0.56, 3.4, f) * (1 + 0.07 * spot * sin(2 * PI * t / 1.3)) * (1 + 0.12 * pulse(colour));
  const roll = 0.07 * sin(2 * PI * t / 2.6 + i) + 0.16 * spot * sin(2 * PI * t / 1.3) + 0.35 * sin(f * PI);
  return { f, p, size, glow, roll, awake, spot };
}

// ------------------------------------------------------------------ terrain: a flat hilltop (the cast stands on 0), a gentle slope, a village basin and a ring of far hills
const hillH = (x, z) => {
  const r = hypot(x, z + 4); if (r < 9) return 0;
  const slope = -3.6 * smooth((r - 9) / 34); const far = (14 + 6 * sin(x * 0.04 + 1.3) * cos(z * 0.03)) * smooth((r - 62) / 40);
  return slope + far;
};
export const ground67 = (x, z) => hillH(x, z);

function starShape(R = 0.6, r = 0.31) { const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2 + PI / 2; const rr = k % 2 ? r : R; if (k === 0) sh.moveTo(cos(a) * rr, sin(a) * rr); else sh.lineTo(cos(a) * rr, sin(a) * rr); } sh.closePath(); return sh; }
function starGeo() { const g = new THREE.ExtrudeGeometry(starShape(), { depth: 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 6, curveSegments: 4 }); g.translate(0, 0, -0.1); return g; }

export function buildStar(i, parent) {
  const g = new THREE.Group(); g.name = `star67_${NAMES[i]}`;
  const mat = new THREE.MeshStandardMaterial({ color: COLORS[i], emissive: COLORS[i], emissiveIntensity: 0.3, roughness: 0.5, metalness: 0 });
  const body = new THREE.Mesh(starGeo(), mat); body.castShadow = false; g.add(body);
  const eyeM = new THREE.MeshBasicMaterial({ color: '#3A2418' });
  const eyes = [-0.14, 0.14].map((x) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), eyeM); e.position.set(x, 0.06, 0.225); e.scale.set(1, 1.25, 0.6); g.add(e); return e; });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.017, 6, 14, PI), eyeM); smile.position.set(0, -0.02, 0.22); smile.rotation.z = PI; g.add(smile);
  for (const x of [-0.24, 0.24]) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.052, 14), new THREE.MeshBasicMaterial({ color: '#FF8FA8', transparent: true, opacity: 0.55 })); c.position.set(x, -0.04, 0.226); g.add(c); }
  const halo = glowSprite(g, 0, 0, 0.1, 1.9, COLORS[i], 0.0);
  const light = new THREE.PointLight(COLORS[i], 0, 4.2, 2); light.castShadow = false; g.add(light);
  parent.add(g);
  return { g, mat, eyes, halo, light };
}

export function buildStars67() {
  const G = new THREE.Group(); G.name = 'stars67'; const R = rnd(67);
  const S = { group: G, ground: ground67, terrainH: ground67 };
  // ---- the dome: a gradient (night -> dawn), stars, the moon, the sun
  const domeMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: col('#262E78') }, mid: { value: col('#3E4A98') }, hor: { value: col('#7472B4') } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(vP.y, 0.0, 1.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.32, h)); c = mix(c, top, smoothstep(0.28, 0.9, h)); if (vP.y < 0.0) c = hor * (1.0 + vP.y * 0.6); gl_FragColor = vec4(c, 1.0); }' });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), domeMat); dome.renderOrder = -10; dome.frustumCulled = false; G.add(dome);
  const N = 1800; const sp = new Float32Array(N * 3); const sc = new Float32Array(N * 3);
  for (let k = 0; k < N; k++) { const y = 0.04 + 0.96 * R() ** 0.8; const a = R() * PI * 2; const rr = sqrt(1 - y * y); sp[k * 3] = cos(a) * rr * 880; sp[k * 3 + 1] = y * 880; sp[k * 3 + 2] = sin(a) * rr * 880; const w = 0.7 + 0.3 * R(); const tint = R(); sc[k * 3] = w * (0.9 + 0.1 * tint); sc[k * 3 + 1] = w * 0.95; sc[k * 3 + 2] = w * (1.0 - 0.1 * tint); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const starsMat = new THREE.PointsMaterial({ size: 3.2, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, fog: false, sizeAttenuation: true });
  const skyStars = new THREE.Points(sg, starsMat); skyStars.frustumCulled = false; skyStars.renderOrder = -9; G.add(skyStars);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(15, 32), new THREE.MeshBasicMaterial({ color: '#F4F1E4', fog: false, transparent: true, depthWrite: false })); moon.position.set(-250, 330, -560); moon.lookAt(0, 0, 0); moon.renderOrder = -8; G.add(moon);
  const moonGlow = glowSprite(G, -250, 330, -558, 120, '#DCE4FF', 0.45); moonGlow.renderOrder = -8;
  const sunGlow = glowSprite(G, 140, -40, -800, 300, '#FFD6A0', 0.0); sunGlow.renderOrder = -8; const sunDisc = glowSprite(G, 140, -40, -799, 70, '#FFF2D0', 0.0); sunDisc.renderOrder = -8;
  // ---- the ground, a terrain mesh with painted vertices
  const SEG = 96; const tg = new THREE.PlaneGeometry(420, 420, SEG, SEG); tg.rotateX(-PI / 2); const pos = tg.attributes.position; const cc = new Float32Array(pos.count * 3);
  for (let k = 0; k < pos.count; k++) { const x = pos.getX(k), z = pos.getZ(k); const h = hillH(x, z); pos.setY(k, h); const r = hypot(x, z + 4); const mixk = smooth((r - 8) / 50); const c1 = col('#63B26B'), c2 = col('#3D7A62'); const c = c1.clone().lerp(c2, mixk); const v = 0.94 + 0.06 * sin(x * 0.7) * cos(z * 0.6); cc[k * 3] = c.r * v; cc[k * 3 + 1] = c.g * v; cc[k * 3 + 2] = c.b * v; }
  tg.setAttribute('color', new THREE.BufferAttribute(cc, 3)); tg.computeVertexNormals();
  const terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, color: '#C4CCDC' }); const terrain = new THREE.Mesh(tg, terrainMat); terrain.receiveShadow = true; G.add(terrain);
  // ---- tufts, flowers, pines, the village
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.22, 5), new THREE.MeshStandardMaterial({ roughness: 0.9, color: '#6FBF74' }), 520); const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const e = new THREE.Euler();
  for (let k = 0; k < 520; k++) { const a = R() * PI * 2, r = 1.5 + 8 * sqrt(R()); const x = cos(a) * r, z = sin(a) * r * 0.8 - 1; if (x > -2 && x < 1.3 && z > -0.7 && z < 0.9) { m4.makeScale(0, 0, 0); tufts.setMatrixAt(k, m4); continue; } e.set((R() - 0.5) * 0.4, R() * 6, (R() - 0.5) * 0.4); q.setFromEuler(e); const s = 0.7 + 0.8 * R(); m4.compose(V(x, 0.1, z), q, V(s, s, s)); tufts.setMatrixAt(k, m4); tufts.setColorAt?.(k, col(['#6FBF74', '#58A862', '#7DCB7A'][k % 3])); }
  G.add(tufts);
  for (let k = 0; k < 90; k++) { const a = R() * PI * 2, r = 2 + 7 * sqrt(R()); const x = cos(a) * r, z = sin(a) * r * 0.8 - 1; if (x > -2 && x < 1.3 && z > -0.7 && z < 0.9) continue; const c = ['#FFFFFF', '#FFF2A8', '#FFB8D0', '#BBD8FF'][k % 4]; const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })); f.position.set(x, 0.2 + 0.08 * R(), z); G.add(f); }
  const pineM = new THREE.MeshStandardMaterial({ color: '#2F6A52', roughness: 0.9 }); const trunkM = new THREE.MeshStandardMaterial({ color: '#6B4A33', roughness: 0.9 });
  for (let k = 0; k < 16; k++) { const a = PI * 0.15 + (k / 16) * PI * 1.7; const r = 12 + 5 * R(); const x = cos(a) * r, z = sin(a) * r - 4; if (z > 3) continue; const h = 3.2 + 2.4 * R(); const gy = hillH(x, z); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, h * 0.3, 7), trunkM); tr.position.set(x, gy + h * 0.15, z); G.add(tr);
    for (let l = 0; l < 3; l++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(h * (0.32 - l * 0.07), h * 0.5, 8), pineM); cn.position.set(x, gy + h * (0.35 + l * 0.22), z); G.add(cn); } }
  const winM = new THREE.MeshBasicMaterial({ color: '#FFF0C8' }); const wallC = ['#D8C8B0', '#C8D4E4', '#E4D0C8', '#CBD8C4']; const roofC = ['#8C4F46', '#5C6E94', '#7A5A4C'];
  for (let k = 0; k < 18; k++) { const a = -PI * 0.5 + (k / 17 - 0.5) * 1.9; const r = 46 + 20 * R(); const x = sin(a) * r, z = -cos(a) * r - 4; const gy = hillH(x, z); const w = 3 + 1.5 * R(); const hh = 2.2 + R();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, hh, w * 0.9), new THREE.MeshStandardMaterial({ color: wallC[k % 4], roughness: 0.9 })); wall.position.set(x, gy + hh / 2, z); G.add(wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.8, 1.6, 4), new THREE.MeshStandardMaterial({ color: roofC[k % 3], roughness: 0.9 })); roof.position.set(x, gy + hh + 0.8, z); roof.rotation.y = PI / 4; G.add(roof);
    for (const dx of [-0.25, 0.25]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.65), winM); wn.position.set(x + dx * w, gy + hh * 0.55, z + w * 0.451); G.add(wn); } }
  // ---- the arch with its fairy lights, and the five stars on strings
  const wood = '#B5834F'; const post = (x) => vmesh(new THREE.CylinderGeometry(0.08, 0.1, 2.55, 10), wood, x, 1.275, ARCH.z, G, VCM);
  post(ARCH.x0); post(ARCH.x1); vmesh(new THREE.BoxGeometry(ARCH.x1 - ARCH.x0 + 0.3, 0.12, 0.14), wood, (ARCH.x0 + ARCH.x1) / 2, ARCH.beamY, ARCH.z, G, VCM);
  for (let k = 0; k < 20; k++) { const u = k / 19; const x = lerp(ARCH.x0, ARCH.x1, u); const y = ARCH.beamY - 0.1 - 0.06 * sin(PI * u * 5) * 0.4; const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFF4D8' })); b.position.set(x, y, ARCH.z + 0.08); G.add(b); }
  S.stars = [0, 1, 2, 3, 4].map((i) => buildStar(i, G)); S.strings = STAR_X.map((x) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 4), new THREE.MeshBasicMaterial({ color: '#E8DCC0' })); G.add(c); return c; });
  // ---- sparkles: steady soft points around the hill, and trails behind a rising or returning star
  const NS = 150; const sparkP = new Float32Array(NS * 3); const sparkS = []; for (let k = 0; k < NS; k++) { sparkS.push({ x: (R() - 0.35) * 9, y: 0.4 + R() * 3.4, z: (R() - 0.6) * 6, ph: R() * 6.28, sp: 0.4 + R() * 0.5 }); }
  const sparkG = new THREE.BufferGeometry(); sparkG.setAttribute('position', new THREE.BufferAttribute(sparkP, 3));
  const sparkMat = new THREE.PointsMaterial({ size: 0.075, color: '#FFF4D6', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }); const sparks = new THREE.Points(sparkG, sparkMat); sparks.frustumCulled = false; G.add(sparks);
  const NT = 5 * 28; const trailP = new Float32Array(NT * 3); const trailC = new Float32Array(NT * 3); const trailG = new THREE.BufferGeometry(); trailG.setAttribute('position', new THREE.BufferAttribute(trailP, 3)); trailG.setAttribute('color', new THREE.BufferAttribute(trailC, 3));
  const trails = new THREE.Points(trailG, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false })); trails.frustumCulled = false; G.add(trails);
  const NF = 26; const flyP = new Float32Array(NF * 3); const flyG = new THREE.BufferGeometry(); flyG.setAttribute('position', new THREE.BufferAttribute(flyP, 3));
  const flyMat = new THREE.PointsMaterial({ size: 0.09, color: '#F2F7B0', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }); const flies = new THREE.Points(flyG, flyMat); flies.frustumCulled = false; G.add(flies);
  const fly = Array.from({ length: NF }, () => ({ x: (R() - 0.5) * 16, y: 0.3 + R() * 1.6, z: (R() - 0.6) * 9, ph: R() * 6.28, sp: 0.15 + R() * 0.25 }));

  S.sunAt = (t) => { const d = DAWN(t); return V(0.15, -0.12 + 0.3 * d, -1).normalize(); };
  S.update = (t, camera) => {
    const d = DAWN(t); const n = 1 - d; if (camera) dome.position.copy(camera.position);
    domeMat.uniforms.top.value.copy(mixC('#262E78', '#5568B8', d)); domeMat.uniforms.mid.value.copy(mixC('#3E4A98', '#C196C4', d)); domeMat.uniforms.hor.value.copy(mixC('#7472B4', '#FFCB9A', d));
    starsMat.opacity = 0.92 * (1 - 0.92 * d); moon.material.opacity = 1 - 0.85 * d; moonGlow.material.opacity = 0.45 * (1 - 0.85 * d);
    const sy = -40 + 190 * smooth((t - 158) / 40); sunGlow.position.set(140, sy, -800); sunDisc.position.set(140, sy, -799); sunGlow.material.opacity = 0.7 * smooth((t - 160) / 22); sunDisc.material.opacity = 0.8 * smooth((t - 166) / 18);
    terrainMat.color.copy(mixC('#C4CCDC', '#E4DDCB', d));
    // stars on their strings
    S.stars.forEach((st, i) => {
      const s = starState(i, t); st.g.position.copy(s.p); st.g.scale.setScalar(s.size / 0.6 * 0.62); st.g.rotation.set(0, 0, s.roll);
      const facing = camera ? camera.position.clone().sub(s.p) : null; if (facing && s.f > 0.02) st.g.rotation.y = Math.atan2(facing.x, facing.z) * clamp(s.f * 3);
      st.mat.emissiveIntensity = 0.25 + 1.05 * s.glow; st.halo.material.opacity = 0.1 + 0.62 * s.glow * (0.6 + 0.4 * s.f); st.halo.scale.setScalar(1.7 + 1.1 * s.glow);
      st.light.intensity = 1.05 * s.glow * (1 - 0.8 * s.f); st.light.position.set(0, 0, 0.5);
      const blink = (() => { const u = ((t + i * 1.7) % 4.1) / 0.16; return u < 1 ? sin(PI * u) : 0; })(); for (const e of st.eyes) e.scale.y = 1.25 * (1 - 0.88 * blink);
      const str = S.strings[i]; const on = s.f < 0.02; str.visible = on; if (on) { const top = V(STAR_X[i], ARCH.beamY - 0.04, ARCH.z); const bot = s.p.clone().add(V(0, 0.34, 0)); const mid = top.clone().add(bot).multiplyScalar(0.5); str.position.copy(mid); const len = top.distanceTo(bot); str.scale.set(1, len, 1); str.quaternion.setFromUnitVectors(V(0, 1, 0), top.clone().sub(bot).normalize()); }
      // trail
      for (let k = 0; k < 28; k++) { const lag = k * 0.045; const sp2 = starState(i, t - lag); const j = (i * 28 + k) * 3; const live = clamp(abs(sp2.f - starState(i, t - lag - 0.2).f) * 8) * (1 - k / 28); const jit = 0.1 + 0.22 * sp2.f * 4; trailP[j] = sp2.p.x + sin(k * 7.3 + i) * jit; trailP[j + 1] = sp2.p.y + cos(k * 5.1 + i) * jit - 0.1 * k * 0.1; trailP[j + 2] = sp2.p.z + sin(k * 3.7) * jit * 0.6;
        const c = col(COLORS[i]).lerp(col('#FFFFFF'), 0.4); trailC[j] = c.r * live; trailC[j + 1] = c.g * live; trailC[j + 2] = c.b * live; }
    });
    trailG.attributes.position.needsUpdate = true; trailG.attributes.color.needsUpdate = true;
    // soft sparkles: slow twinkle (opacity breathes under 0.9 Hz); a little more when the stars glow
    const festive = 0.3 + 0.5 * (smooth((t - 6) / 4) * 0.5 + (t > 24 && t < 26.5 ? 1 : 0) * 0.5 + smooth((t - 150) / 3) * 0.5 + smooth((t - 171) / 3));
    sparkMat.opacity = clamp(0.4 * festive + 0.12 * sin(2 * PI * t * 0.45)) * (1 - 0.35 * d);
    for (let k = 0; k < NS; k++) { const s = sparkS[k]; sparkP[k * 3] = s.x + 0.14 * sin(t * s.sp + s.ph); sparkP[k * 3 + 1] = s.y + 0.1 * sin(t * s.sp * 0.7 + s.ph * 2); sparkP[k * 3 + 2] = s.z + 0.12 * cos(t * s.sp + s.ph); }
    sparkG.attributes.position.needsUpdate = true;
    flyMat.opacity = 0.75 * n * smooth((t - 2) / 3); for (let k = 0; k < NF; k++) { const s = fly[k]; flyP[k * 3] = s.x + 0.7 * sin(t * s.sp + s.ph); flyP[k * 3 + 1] = s.y + 0.25 * sin(t * s.sp * 1.7 + s.ph); flyP[k * 3 + 2] = s.z + 0.6 * cos(t * s.sp * 0.8 + s.ph); } flyG.attributes.position.needsUpdate = true;
  };
  S.starPos = (i, t) => starState(i, t).p;
  return S;
}
const abs = Math.abs; void floor; void up;

/** the light script (near white; the dome carries the colour): night hill -> dawn */
export function lightingAt(t) {
  const d = DAWN(t); const L = 0; void L;
  return {
    cine: {
      hemi: { sky: '#' + mixC('#DDE2FF', '#FFF0E0', d).getHexString(), ground: '#' + mixC('#9A9FC4', '#B8AE9C', d).getHexString(), i: 0.62 + 0.3 * d },
      sun: { color: '#' + mixC('#F0F3FF', '#FFF1DC', d).getHexString(), i: 1.0 + 0.85 * d },
      rim: { color: '#' + mixC('#C9D6FF', '#FFE6D2', d).getHexString(), i: 0.8 },
      env: 0.32, bg: '#' + mixC('#6A68AC', '#FFCB9A', d).getHexString(),
    },
    grade: { temp: 0, highlights: '#ffffff', shadows: '#000000', sat: 1.12, contrast: 1.05, exposure: 1.02 + 0.03 * d, vignette: 0.2 },
    bloom: { strength: 0.42 + 0.1 * d, threshold: 0.72 },
  };
}
