// "Ring Your Little Bells" V4 (episode 3), "Bell Point at Sunrise": the world, built from code. Plan: projects/ep03-ring-your-little-bells-hq/DIRECTION-PLAN.md
// Axes: +z toward the camera side (u) and the sunrise, x = -e (picture-left from the front cameras is +e = -x). Children stand at z ~ 0 facing +z.
// Everything is a pure function of song time t. Opt-in: only shots with setting.bells4 use this file.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { halo, shade, rnd } from './GlowSet.js';
import { boughFir } from './Bells4Fir.js';

const { PI, sin, cos, min, max, abs, hypot, exp, sqrt } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const clamp01 = (x) => min(1, max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
const lacquer = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.08, ...o });
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const box = (w, h, d, m, r = 0.02) => mesh(new RoundedBoxGeometry(w, h, d, 3, min(r, w / 2.01, h / 2.01, d / 2.01)), m);
const quiet = (o) => { o.traverse((m) => { m.castShadow = false; }); return o; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const dotTex = (() => { let t; return () => (t ||= canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); })); })();
const glowCard = (color, size, opacity = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex(), color: col(color), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); s.scale.set(size, size, 1); return s; };

// ---------- layout (world metres) ----------
export const L = {
  marks: { boy: [1.0, 0], leo: [0, 0], girl: [-1.0, 0] },            // opening marks (x, z)
  shore: { boy: [0.6, 0.5], leo: [-0.4, 0.5], girl: [-1.4, 0.5] },   // chorus 5 / 6 marks
  fir: [-2.0, -0.4], firH: 1.75,
  pond: { cx: 0, cz: 6.0, a: 5.5, b: 4.4, y: -0.06 },
  cabins: { boy: { x: 2.25, z: -11, y: 2.5, door: '#7B4BC4' }, leo: { x: 0, z: -14, y: 3.2, door: '#12A39A' }, girl: { x: -2.25, z: -11, y: 2.5, door: '#D7263D' } },
  camF: [-2.0, 0.35, -7.4],
};
const smooth = (x) => ease(x);
const pondD = (x, z) => hypot((x - L.pond.cx) / L.pond.a, (z - L.pond.cz) / L.pond.b);
/** Ground height: flat stage, hillside to the cabins, rim hills, the pond basin, drifts. */
export function groundY(x, z) {
  let h = 0;
  const s1 = smooth((-6.5 - z) / 4.5); h = 2.5 * s1 + 0.7 * smooth((-11 - z) / 3);
  const r = hypot(x, z - 2); h += 11 * smooth((r - 30) / 26) + 0.05 * max(0, (-14 - z)) * smooth((-14 - z) / 8) * 0 + 0.0;
  { const ap = (1 - smooth((abs(x + 2) - 3) / 1.2)) * (1 - smooth((-8.2 - z) / 1.0)); h *= 1 - ap; } // flat apron for the sunrise camera strip
  const d = pondD(x, z); if (d < 1) h = lerp(-0.2, h, smooth((d - 0.9) / 0.1)); h += 0.15 * exp(-(((d - 1.0) / 0.1) ** 2));
  const relief = 0.04 * sin(x * 1.3 + 0.4) * sin(z * 1.1) + 0.02 * sin(x * 3.1 + z * 2.7) + 0.05 * sin(x * 0.23 + 1) * sin(z * 0.31);
  h += relief * (0.15 + 0.85 * smooth((hypot(x, z) - 3) / 4));
  for (const c of Object.values(L.cabins)) { const dx = max(abs(x - c.x) - 2.0, 0), dz = max(abs(z - c.z) - 2.2, 0); const k = 1 - smooth(hypot(dx, dz) / 1.5); h = lerp(h, c.y, k); }
  return h;
}

// ---------- materials ----------
const snowMats = [];
const SNOW = (o = {}) => { const m = std('#EEF4FF', { roughness: 0.78, ...o }); snowMats.push(m); return m; };

// ---------- the sky: six keyed states, moon, stars, sun ----------
const SKY = [ // t, zenith, horizon, west band, west k, east colour, east k
  [0, '#142A57', '#34558C', '#4A6AA8', 0.0, '#34558C', 0.0],
  [29.4, '#17305F', '#3A5C93', '#9A86B8', 0.35, '#4A6AA8', 0.1],
  [57.9, '#1C2E66', '#4E629C', '#E6A9BF', 0.9, '#C98AA6', 0.25],
  [75, '#232C64', '#5A5E9C', '#E6A9BF', 1.0, '#D79AA8', 0.35],
  [91.15, '#2F3F7E', '#7A74AE', '#F0B9A8', 0.8, '#F4A98C', 0.55],
  [103.3, '#2B356F', '#C98AA6', '#F4B0A0', 0.6, '#FFB080', 0.8],
  [110, '#4F6FB0', '#F4A98C', '#F8C0A8', 0.4, '#FFC27A', 0.9],
  [115.73, '#6C94CC', '#FFC890', '#FFD0B0', 0.3, '#FFD27F', 1.0],
  [123.2, '#8EC0EE', '#FFE3B8', '#FFE0C8', 0.2, '#FFE8B8', 0.8],
  [139.7, '#9CCBF2', '#FFE6BE', '#FFE0C8', 0.15, '#FFE8B8', 0.7],
];
const SUN_EL = [[0, -30], [91, -22], [103.3, -2], [106.6, 1.5], [115.73, 11.3], [123.2, 15], [139.7, 18]];
const keyed = (tab, t, i) => { let a = tab[0], b = tab[tab.length - 1]; for (let k = 0; k < tab.length - 1; k++) if (t >= tab[k][0] && t <= tab[k + 1][0]) { a = tab[k]; b = tab[k + 1]; break; } const w = t <= a[0] ? 0 : t >= b[0] ? 1 : ease((t - a[0]) / (b[0] - a[0])); return [a[i], b[i], w]; };
export const sunElevation = (t) => { const [a, b, w] = keyed(SUN_EL, t, 1); return lerp(a, b, w); };
export const sunDir = (t) => { const e = sunElevation(t) * PI / 180; return V(0, sin(e), cos(e)); };
export const moonPos = (t) => V(5, 24 - 20 * clamp01(t / 88), -70);

function skyDome() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false,
    uniforms: { zen: { value: col('#142A57') }, hor: { value: col('#34558C') }, west: { value: col('#4A6AA8') }, westK: { value: 0 }, east: { value: col('#34558C') }, eastK: { value: 0 }, sunDir: { value: V(0, 0, 1) }, sunK: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; uniform vec3 zen,hor,west,east,sunDir; uniform float westK,eastK,sunK;
      void main(){ vec3 d = normalize(vP); float h = clamp(d.y,0.0,1.0); float w = smoothstep(-0.3,0.9,-d.z); float e = smoothstep(-0.3,0.9,d.z);
        vec3 hz = mix(hor, west, w*westK*0.85); float band = pow(1.0-h, 3.2);
        vec3 c = mix(zen, hz, band); c += east * e * eastK * exp(-h*5.0) * 0.55;
        float s = max(dot(d, sunDir), 0.0); c += (east*0.9+vec3(0.12)) * pow(s, 14.0) * sunK * 0.8 + vec3(1.0,0.86,0.6) * pow(s, 120.0) * sunK * 0.9;
        if (d.y < 0.0) c = mix(c, hor*0.8, clamp(-d.y*4.0,0.0,1.0));
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(95, 48, 32), mat); m.renderOrder = -10; m.frustumCulled = false; return m;
}

// ---------- bells ----------
export const BELLS = { girl: { colour: '#D7263D', r: 0.0325, h: 0.06 }, leo: { colour: '#12A39A', r: 0.04, h: 0.075 }, boy: { colour: '#7B4BC4', r: 0.05, h: 0.09 } };
/** Origin = the middle of the grip. Turned wood handle (9 x 2.2 cm, colour band), enamel bell with a brass lip and crown, satin bow, clapper pendulum. */
export function handbell(who) {
  const B = BELLS[who]; const g = new THREE.Group(); const swing = new THREE.Group(); g.add(swing);
  const brass = new THREE.MeshPhysicalMaterial({ color: '#E3B65A', metalness: 0.95, roughness: 0.2, envMapIntensity: 2.2, clearcoat: 0.6 });
  const wood = std('#C58B4A', { roughness: 0.45 }); const paint = lacquer(B.colour); const inner = new THREE.MeshStandardMaterial({ color: '#7A5520', metalness: 0.9, roughness: 0.45, side: THREE.BackSide });
  swing.add(at(mesh(new THREE.CylinderGeometry(0.011, 0.0115, 0.09, 18), wood), 0, 0, 0));
  swing.add(at(mesh(new THREE.TorusGeometry(0.0115, 0.0035, 10, 24), paint), 0, 0.012, 0)); swing.children.at(-1).rotation.x = PI / 2;
  swing.add(at(mesh(new THREE.SphereGeometry(0.0175, 24, 16), wood), 0, 0.05, 0));
  swing.add(at(mesh(new THREE.CylinderGeometry(0.016, 0.019, 0.012, 18), brass), 0, -0.05, 0));
  const h = B.h, r = B.r, y0 = -0.056;
  const prof = [[0.001, 0], [r * 0.34, -h * 0.02], [r * 0.5, -h * 0.1], [r * 0.58, -h * 0.3], [r * 0.62, -h * 0.52], [r * 0.72, -h * 0.72], [r * 0.9, -h * 0.88], [r * 1.02, -h * 0.97], [r * 1.04, -h * 1.0]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = mesh(new THREE.LatheGeometry(prof, 56), paint); body.position.y = y0; swing.add(body);
  const inside = mesh(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(max(0.0005, p.x - 0.0035), p.y - 0.002)), 48), inner); inside.position.y = y0; inside.castShadow = false; swing.add(inside);
  const lip = mesh(new THREE.TorusGeometry(r * 1.02, 0.003, 10, 56), brass); lip.rotation.x = PI / 2; lip.position.y = y0 - h * 0.995; swing.add(lip);
  const crown = mesh(new THREE.TorusGeometry(r * 0.34, 0.0028, 10, 32), brass); crown.rotation.x = PI / 2; crown.position.y = y0 - h * 0.03; swing.add(crown);
  const clapper = new THREE.Group(); clapper.position.y = y0 - h * 0.12; clapper.add(at(mesh(new THREE.CylinderGeometry(0.0022, 0.0022, h * 0.6, 8), brass), 0, -h * 0.3, 0)); clapper.add(at(mesh(new THREE.SphereGeometry(0.008, 12, 10), brass), 0, -h * 0.62, 0)); swing.add(clapper);
  const bow = mesh(new THREE.TorusGeometry(0.014, 0.0045, 8, 20), std('#F4E7D0', { roughness: 0.35 })); bow.position.set(0.012, 0.068, 0); swing.add(bow);
  g.userData = { swing, clapper, mouth: y0 - h, knob: 0.07, who, r };
  return g;
}

// ---------- a log cabin ----------
function cabin(doorColor) {
  const g = new THREE.Group(); const wins = []; let lantern; const W = 3.2, D = 3.6;
  const logM = std('#C98B4D', { roughness: 0.62 }); const chink = std('#EADDC5', { roughness: 0.9 });
  const logGeo = new THREE.CylinderGeometry(0.11, 0.11, 1, 14); logGeo.rotateZ(PI / 2);
  const courses = 10; const nFront = courses * 2, nSide = courses * 2;
  const logsX = new THREE.InstancedMesh(logGeo, logM, nFront), logsZ = new THREE.InstancedMesh(logGeo, logM, nSide); const M = new THREE.Matrix4(), Qq = new THREE.Quaternion(), Sc = V(), P = V(); const C = new THREE.Color();
  let ix = 0, iz = 0;
  for (let i = 0; i < courses; i++) {
    const y = 0.3 + i * 0.195; const tint = col('#C98B4D').offsetHSL(0, 0, (rnd(i, 1) - 0.5) * 0.07);
    for (const s of [-1, 1]) {
      Sc.set(W + 0.34, 1, 1); P.set(0, y, s * D / 2); M.compose(P, Qq.identity(), Sc); logsX.setMatrixAt(ix, M); logsX.setColorAt(ix, C.copy(tint).offsetHSL(0, 0, rnd(ix, 4) * 0.04 - 0.02)); ix++;
      Qq.setFromAxisAngle(V(0, 1, 0), PI / 2); Sc.set(D + 0.34, 1, 1); P.set(s * W / 2, y + 0.098, 0); M.compose(P, Qq, Sc); logsZ.setMatrixAt(iz, M); logsZ.setColorAt(iz, C.copy(tint).offsetHSL(0, 0, rnd(iz, 5) * 0.04 - 0.02)); iz++;
    }
  }
  logsX.castShadow = logsX.receiveShadow = logsZ.castShadow = logsZ.receiveShadow = true; g.add(logsX, logsZ);
  g.add(at(box(W - 0.2, 2.0, D - 0.2, chink, 0.01), 0, 1.15, 0)); // chinking core, hides gaps
  g.add(at(box(W + 0.5, 0.25, D + 0.5, std('#8E8C94', { roughness: 0.95 }), 0.04), 0, 0.12, 0)); // stone plinth
  // gable ends (planks) and the snow roof
  const tri = new THREE.Shape(); tri.moveTo(-W / 2 - 0.05, 0); tri.lineTo(W / 2 + 0.05, 0); tri.lineTo(0, 1.2); tri.closePath();
  for (const s of [-1, 1]) { const gab = mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.1, bevelEnabled: false }), logM); gab.position.set(0, 2.1, s * (D / 2) - (s > 0 ? 0 : 0.1) + (s > 0 ? -0.05 : 0.0)); g.add(gab); }
  const ang = Math.atan2(1.2, W / 2 + 0.05); const slabL = hypot(W / 2 + 0.05, 1.2) + 0.35;
  for (const s of [-1, 1]) {
    const wood = at(box(slabL, 0.12, D + 0.7, std('#6A4A32', { roughness: 0.8 }), 0.02), s * (W / 4 + 0.02), 2.1 + 0.6 + 0.04, 0); wood.rotation.z = -s * ang; g.add(wood);
    const sn = at(box(slabL * 0.98, 0.3, D + 0.62, SNOW(), 0.1), s * (W / 4 + 0.02) - s * 0.0, 2.1 + 0.6 + 0.2, 0); sn.rotation.z = -s * ang; sn.translateY(0.02); g.add(sn);
  }
  g.add(at(box(0.3, 0.18, D + 0.5, SNOW(), 0.08), 0, 3.3 + 0.12, 0)); // ridge cap
  // front (+z) door, windows, wreath, lantern, icicles
  const zf = D / 2 + 0.12;
  g.add(at(box(0.95, 1.85, 0.07, std('#EADBC0'), 0.02), 0, 1.0, zf - 0.02)); g.add(at(box(0.8, 1.75, 0.06, lacquer(doorColor, { roughness: 0.4, clearcoat: 0.4 }), 0.015), 0, 0.98, zf + 0.02));
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshStandardMaterial({ color: '#E3B65A', metalness: 0.9, roughness: 0.3 })), 0.28, 0.95, zf + 0.07));
  const wreath = mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 28), std('#2B6B45')); wreath.position.set(0, 1.5, zf + 0.07); g.add(wreath); g.add(at(mesh(new THREE.SphereGeometry(0.04, 10, 8), lacquer('#D7263D')), 0.1, 1.38, zf + 0.12));
  for (const sx of [-1.05, 1.05]) {
    const frame = at(box(0.7, 0.72, 0.06, std('#EADBC0'), 0.02), sx, 1.25, zf - 0.02); g.add(frame);
    const gm = new THREE.MeshBasicMaterial({ color: col('#FFB566').multiplyScalar(0.12), toneMapped: false }); const pane = at(new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.58), gm), sx, 1.25, zf + 0.02); g.add(pane);
    g.add(at(box(0.04, 0.6, 0.02, std('#EADBC0')), sx, 1.25, zf + 0.03), at(box(0.58, 0.04, 0.02, std('#EADBC0')), sx, 1.25, zf + 0.03));
    const hl = glowCard('#FFB566', 1.6, 0); hl.position.set(sx, 1.25, zf + 0.35); g.add(hl); wins.push({ mat: gm, glow: hl });
  }
  { const lg = new THREE.Group(); const lm = new THREE.MeshBasicMaterial({ color: col('#FFB066').multiplyScalar(0.3), toneMapped: false }); lg.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), lm), 0, 0, 0)); lg.add(at(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 12), std('#2B2B33', { metalness: 0.6 })), 0, 0.11, 0), at(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 12), std('#2B2B33', { metalness: 0.6 })), 0, -0.11, 0));
    const gl = glowCard('#FFB066', 1.1, 0.5); lg.add(gl); lg.position.set(0.72, 1.9, zf + 0.22); g.add(lg); lantern = { mat: lm, glow: gl }; }
  { const n = 16; const ic = new THREE.InstancedMesh(new THREE.ConeGeometry(0.035, 1, 7), std('#EAF4FF', { roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.85 }), n);
    for (let i = 0; i < n; i++) { const len = 0.14 + 0.28 * rnd(i, 6); const x = -W / 2 - 0.2 + (W + 0.4) * (i + 0.5) / n; M.compose(V(x, 2.0 - len * 0.5 + 0.05, D / 2 + 0.3), new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), PI), V(1, len, 1), ); ic.setMatrixAt(i, M); } g.add(ic); }
  const chim = at(box(0.42, 1.0, 0.42, std('#9A5B45', { roughness: 0.9 }), 0.03), 0.8, 3.45, -0.8); g.add(chim); g.add(at(box(0.52, 0.16, 0.52, SNOW(), 0.05), 0.8, 3.98, -0.8));
  for (const [x, z, s] of [[-1.9, 1.2, 0.5], [1.8, 1.9, 0.42], [-1.6, -1.4, 0.55]]) g.add(quiet(at(mesh(new THREE.SphereGeometry(s, 16, 10), SNOW()), x, 0.05, z))), g.children.at(-1).scale.set(1.5, 0.45, 1);
  g.userData = { wins, lantern, chimney: V(0.8, 4.1, -0.8) };
  return g;
}

// ---------- the little fir ----------
const FIRC = ['#D7263D', '#12A39A', '#7B4BC4'];
function littleFir() {
  const g = new THREE.Group(); const H = L.firH, R = 0.62, y0 = 0.16;
  const f = boughFir({ H, R, y0, tiers: 16, most: 14, least: 6, step: 0.1, leaf: 0.15, seed: 77, snow: 0 }); g.add(f.group);
  const radius = (y) => { const k = clamp01((y - y0) / (H - y0)); return R * (1 - k) ** 0.9 + R * 0.06; };
  const glass = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.05, metalness: 0.2, clearcoat: 1, envMapIntensity: 2.4 });
  for (let i = 0; i < 12; i++) { const y = 0.34 + (H - 0.5) * (i + 0.5) / 12 * 0.95; const a = i * 2.4 + 0.7; const rr = radius(y) + 0.015; const b = mesh(new THREE.SphereGeometry(0.048, 18, 14), glass(FIRC[i % 3])); b.position.set(sin(a) * rr, y, cos(a) * rr); g.add(b); }
  { const pts = []; for (let i = 0; i <= 60; i++) { const k = i / 60; const y = 0.3 + (H - 0.42) * k; const a = k * PI * 2 * 3.2; const rr = radius(y) + 0.03; pts.push(V(sin(a) * rr, y, cos(a) * rr)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.012, 6, false), std('#F4E7D0', { roughness: 0.4 }))); }
  const n = 1500; const pos = new Float32Array(n * 3); const ph = new Float32Array(n);
  for (let i = 0; i < n; i++) { const y = y0 + 0.1 + (H - y0 - 0.1) * rnd(i, 1) ** 0.85; const a = rnd(i, 2) * PI * 2; const rr = radius(y) * (0.55 + 0.5 * rnd(i, 3)); pos.set([sin(a) * rr, y, cos(a) * rr], i * 3); ph[i] = rnd(i, 4) * 40; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const frost = new THREE.Points(pg, new THREE.PointsMaterial({ map: dotTex(), size: 0.032, color: '#DDEBFF', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); g.add(frost);
  g.userData = { frost, ph, top: V(0, H, 0) };
  return g;
}

// ---------- firs on the rim ----------
let FIRS;
function rimFir(h, kind, seed) {
  FIRS ||= { near: [0, 1, 2].map((i) => boughFir({ H: 2.4, R: 0.7, y0: 0.34, tiers: 18, most: 15, least: 6, step: 0.095, leaf: 0.15, seed: 11 + i * 7 }).group), far: [0, 1].map((i) => boughFir({ H: 2.4, R: 0.72, y0: 0.34, tiers: 11, most: 11, least: 5, step: 0.17, leaf: 0.25, seed: 41 + i * 7, snow: 1 }).group) };
  const list = kind === 'near' ? FIRS.near : FIRS.far; const g = new THREE.Group(); const f = list[Math.abs(Math.round(seed)) % list.length].clone();
  f.scale.setScalar(h / 2.4); f.rotation.y = seed * 2.2; if (kind !== 'near') f.traverse((o) => { o.castShadow = false; }); g.add(f); return g;
}

// ---------- the world ----------
export function world() {
  const g = new THREE.Group();
  const sky = skyDome(); g.add(sky); const U = sky.material.uniforms;
  // terrain
  { const N = 220, S = 130; const geo = new THREE.PlaneGeometry(S, S, N, N); geo.rotateX(-PI / 2); const p = geo.attributes.position; const cols = new Float32Array(p.count * 3); const c = col('#EEF4FF');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + 2; p.setZ(i, p.getZ(i)); const y = groundY(x, p.getZ(i)); p.setY(i, y); const k = 0.94 + 0.06 * sin(x * 0.7) * cos(z * 0.6); const sh = clamp01(0.5 + y * 0.03); cols.set([c.r * k * 0.96, c.g * k * 0.98, c.b * k * (1.0 + 0.04 * sh)], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, SNOW({ vertexColors: true, color: '#ffffff' })); m.receiveShadow = true; m.position.y = 0; g.add(m); }
  // pond: ice with cracks, frost rim, reeds
  const P = L.pond; const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshPhysicalMaterial({ color: '#A9CDE6', roughness: 0.11, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.3 }));
  ice.rotation.x = -PI / 2; ice.scale.set(P.a * 0.995, P.b * 0.995, 1); ice.position.set(P.cx, P.y, P.cz); ice.receiveShadow = true; ice.scale.z = 1; g.add(ice); ice.rotation.order = 'XYZ';
  { const seg = []; for (let k = 0; k < 14; k++) { let a = rnd(k, 1) * PI * 2, r = 0.1 + 0.5 * rnd(k, 2); let x = cos(a) * r * P.a, z = sin(a) * r * P.b; for (let j = 0; j < 7; j++) { a += (rnd(k * 9 + j, 3) - 0.5) * 1.1; const nx = x + cos(a) * 0.7, nz = z + sin(a) * 0.55; if (hypot(nx / P.a, nz / P.b) < 0.97) { seg.push(P.cx + x, P.y + 0.004, P.cz + z, P.cx + nx, P.y + 0.004, P.cz + nz); x = nx; z = nz; } } }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3)); g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#F2F9FF', transparent: true, opacity: 0.7 }))); }
  { const n = 70; const reed = new THREE.InstancedMesh(new THREE.ConeGeometry(0.018, 1, 5), std('#B49A6A', { roughness: 0.9 }), n); const M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = PI * (0.1 + 0.8 * rnd(i, 1)) + (i % 2 ? 0 : PI) * 0; const d = 1.01 + 0.03 * rnd(i, 2); const x = P.cx + cos(a) * P.a * d, z = P.cz + sin(a) * P.b * d; const h = 0.5 + 0.7 * rnd(i, 3); M.compose(V(x, groundY(x, z) + h / 2 - 0.05, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd(i, 4) - 0.5) * 0.3, 0, (rnd(i, 5) - 0.5) * 0.3)), V(1, h, 1)); reed.setMatrixAt(i, M); } reed.castShadow = true; g.add(reed); }
  // cabins and trails
  const cabins = {}; const trails = {};
  for (const [who, c] of Object.entries(L.cabins)) {
    const k = cabin(c.door); k.position.set(c.x, c.y, c.z); g.add(k); cabins[who] = k;
    const from = L.marks[who]; const to = [c.x, c.z + 2.5]; const pts = []; const len = hypot(to[0] - from[0], to[1] - from[1]);
    const m0 = [from[0], from[1] - 0.35]; const ln = hypot(to[0] - m0[0], to[1] - m0[1]);
    for (let i = 0; i <= 64; i++) { const k2 = i / 64; const wob = 0.5 * sin(k2 * PI * 1.4 + (who === 'leo' ? 0.6 : who === 'boy' ? 2 : 4)) * sin(k2 * PI); const x = lerp(m0[0], to[0], k2) + wob * (to[1] - m0[1]) / ln * -1 * 0.5; const z = lerp(m0[1], to[1], k2); pts.push([x, z]); }
    trails[who] = { pts, len: ln };
    const nPrint = Math.floor(ln / 0.46); const fp = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), std('#9DB7DA', { roughness: 0.9 }), nPrint); const M = new THREE.Matrix4(); const Qr = new THREE.Quaternion();
    for (let i = 0; i < nPrint; i++) { const s = (i + 0.5) / nPrint; const idx = Math.min(63, Math.floor(s * 64)); const [x0, z0] = pts[idx], [x1, z1] = pts[idx + 1]; const dx = x1 - x0, dz = z1 - z0; const dl = hypot(dx, dz) || 1; const side = i % 2 ? 1 : -1; const x = x0 - dz / dl * 0.07 * side, z = z0 + dx / dl * 0.07 * side;
      Qr.setFromAxisAngle(V(0, 1, 0), Math.atan2(dx, dz)); M.compose(V(x, groundY(x, z) + 0.004, z), Qr, V(0.05, 0.012, 0.11)); fp.setMatrixAt(i, M); }
    fp.receiveShadow = true; g.add(fp);
  }
  // firs
  const SIDE = [[-8, 2, 3.0], [-9.4, -3.0, 3.6], [8.2, 1.4, 3.2], [9.6, -3.2, 3.8], [-7.5, -7.5, 3.3], [7.6, -7.4, 3.0], [-11, -11, 4.2], [-6.5, -13.5, 3.8], [6.6, -13, 4.0], [11, -11.5, 4.4], [4.5, -17, 4.4], [-4.8, -17.5, 4.6], [0.4, -21, 5.2], [-13, -4, 4.4], [13.4, -4.5, 4.6]];
  SIDE.forEach(([x, z, h], i) => { const f = rimFir(h, i % 3 === 0 ? 'near' : 'far', i + 3); f.position.set(x, groundY(x, z) - 0.05, z); g.add(f); });
  for (const [x, z, h] of [[-14, 12, 4.2], [-10.5, 14, 4.8], [-7.5, 11.5, 3.6], [4.5, 12, 3.8], [8, 14.5, 4.6], [12.5, 12.5, 4.0], [-17, 8, 5], [16, 8, 5]]) { const f = rimFir(h, 'far', x + z); f.position.set(x, groundY(x, z) - 0.05, z); g.add(f); }
  const little = littleFir(); little.position.set(L.fir[0], 0, L.fir[1]); g.add(little);
  // far hills (alpenglow ridge in the west and the east)
  const ridgeMats = []; for (const [z, h, k] of [[-72, 22, 0], [-58, 14, 1], [74, 14, 2]]) { const w = 220, nn = 120; const geo = new THREE.PlaneGeometry(w, h, nn, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); const top = p.getY(i) > 0; if (top) p.setY(i, h * (0.55 + 0.45 * sin(x * 0.05 + k * 2) * sin(x * 0.021 + k) + 0.18 * sin(x * 0.17 + k * 3))); } geo.computeVertexNormals();
    const mat = new THREE.MeshBasicMaterial({ color: '#4C5E90', toneMapped: false, fog: false }); ridgeMats.push(mat); const r = new THREE.Mesh(geo, mat); r.position.set(0, 0, z); if (z > 0) r.rotation.y = PI; r.renderOrder = -8; g.add(r); }
  // stars, moon, sun
  const NS = 150; const sp = new Float32Array(NS * 3), sc = new Float32Array(NS * 3), fadeAt = new Float32Array(NS);
  for (let i = 0; i < NS; i++) { const a = PI * 2 * rnd(i, 61); const el = 0.18 + 1.2 * rnd(i, 63) ** 0.9; const R = 90; sp.set([sin(a) * cos(el) * R, sin(el) * R, cos(a) * cos(el) * R], i * 3); fadeAt[i] = 62 + 50 * rnd(i, 65); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ map: dotTex(), size: 0.9, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, fog: false })); stars.frustumCulled = false; stars.renderOrder = -9; g.add(stars);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), new THREE.MeshBasicMaterial({ color: col('#EEF3FF').multiplyScalar(1.5), toneMapped: false, fog: false, transparent: true })); moon.renderOrder = -7; g.add(moon); const moonHalo = glowCard('#BFD2FF', 17, 0.5); moonHalo.renderOrder = -7; g.add(moonHalo);
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: col('#FFE6B0').multiplyScalar(2.2), toneMapped: false, fog: false, transparent: true })); sunDisc.renderOrder = -7; g.add(sunDisc); const sunHalo = glowCard('#FFC27A', 34, 0.6); sunHalo.renderOrder = -7; g.add(sunHalo);
  // particles: snow, glitter, sound arcs, puffs, smoke, dust, frost
  const NF = 1800; const fpos = new Float32Array(NF * 3); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  const flakes = new THREE.Points(fg, new THREE.PointsMaterial({ map: dotTex(), size: 0.034, transparent: true, opacity: 0.9, depthWrite: true, alphaTest: 0.25 })); flakes.frustumCulled = false; g.add(flakes);
  const NG = 5000; const gpos = new Float32Array(NG * 3); const gcol = new Float32Array(NG * 3); for (let i = 0; i < NG; i++) { const a = rnd(i, 1) * PI * 2, r = 0.5 + 9 * sqrt(rnd(i, 2)); const x = cos(a) * r, z = sin(a) * r * 0.9 - 1; if (pondD(x, z) < 1.02) { gpos.set([x, -50, z], i * 3); continue; } gpos.set([x, groundY(x, z) + 0.012, z], i * 3); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gpos, 3)); gg.setAttribute('color', new THREE.BufferAttribute(gcol, 3));
  const glitter = new THREE.Points(gg, new THREE.PointsMaterial({ map: dotTex(), size: 0.016, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); glitter.frustumCulled = false; g.add(glitter);
  const NA = 3 * 28; const apos = new Float32Array(NA * 3), acol = new Float32Array(NA * 3); const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.BufferAttribute(apos, 3)); ag.setAttribute('color', new THREE.BufferAttribute(acol, 3));
  const arcs = new THREE.Points(ag, new THREE.PointsMaterial({ map: dotTex(), size: 0.1, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); arcs.frustumCulled = false; g.add(arcs);
  const NP = 3 * 40; const ppos = new Float32Array(NP * 3); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(ppos, 3));
  const puffs = new THREE.Points(pg, new THREE.PointsMaterial({ map: dotTex(), size: 0.09, color: '#F4F8FF', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); puffs.frustumCulled = false; g.add(puffs);
  const NM = 3 * 14; const mpos = new Float32Array(NM * 3); const mgm = new THREE.BufferGeometry(); mgm.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
  const smoke = new THREE.Points(mgm, new THREE.PointsMaterial({ map: dotTex(), size: 0.55, color: '#D9DEEA', transparent: true, opacity: 0.0, depthWrite: false, toneMapped: false })); smoke.frustumCulled = false; g.add(smoke);
  const ND = 1200; const dpos = new Float32Array(ND * 3); const dgm = new THREE.BufferGeometry(); dgm.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dgm, new THREE.PointsMaterial({ map: dotTex(), size: 0.022, color: '#FFE6B8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); dust.frustumCulled = false; g.add(dust);
  const ARC = [{ who: 'boy', t0: 44.38 }, { who: 'girl', t0: 44.69 }, { who: 'leo', t0: 45.33 }]; const SPEED = 6;
  const trailAt = (who, s) => { const T = trails[who]; const f = clamp01(s / T.len) * 64; const i = Math.min(63, Math.floor(f)); const w = f - i; const [x0, z0] = T.pts[i], [x1, z1] = T.pts[i + 1]; const x = lerp(x0, x1, w), z = lerp(z0, z1, w); return V(x, groundY(x, z) + 0.34 + 0.1 * sin(clamp01(s / T.len) * PI), z); };
  const SMOKE_T = { boy: 52.5, girl: 53.5, leo: 54.5 }; const WIN_T = { boy: [47.9, 48.6], girl: [49.4, 50.1], leo: [50.9, 51.6] };
  const flakeTime = (t) => t - 0.75 * (min(max(t, 42.45), 47.4) - 42.45);
  const state = { cam: V(0, 1, 6) };
  return {
    group: g, little, cabins, trails, sky, uniforms: U,
    update(t, { cam } = {}) {
      if (cam) state.cam.copy(cam);
      // sky
      { const [z0, z1, w] = keyed(SKY, t, 1); U.zen.value.copy(col(z0)).lerp(col(z1), w); const [h0, h1] = keyed(SKY, t, 2); U.hor.value.copy(col(h0)).lerp(col(h1), w); const [w0, w1] = keyed(SKY, t, 3); U.west.value.copy(col(w0)).lerp(col(w1), w);
        const [k0, k1] = keyed(SKY, t, 4); U.westK.value = lerp(k0, k1, w); const [e0, e1] = keyed(SKY, t, 5); U.east.value.copy(col(e0)).lerp(col(e1), w); const [f0, f1] = keyed(SKY, t, 6); U.eastK.value = lerp(f0, f1, w); }
      const sd = sunDir(t); U.sunDir.value.copy(sd); const el = sunElevation(t); U.sunK.value = clamp01((el + 6) / 8);
      const sPos = V(...L.camF).addScaledVector(sd, 75); sunDisc.position.copy(sPos); sunDisc.lookAt(state.cam); sunHalo.position.copy(sPos); const vis = clamp01((el + 1.5) / 2.5); sunDisc.material.opacity = vis; sunHalo.material.opacity = 0.65 * vis * (0.7 + 0.3 * ramp(t, 103, 116)); sunDisc.visible = vis > 0.01;
      const mp = moonPos(t); moon.position.copy(mp); moon.lookAt(state.cam); moonHalo.position.copy(mp); const mvis = 1 - ramp(t, 82, 88); moon.material.opacity = mvis; moonHalo.material.opacity = 0.5 * mvis; moon.visible = mvis > 0.01;
      ridgeMats.forEach((m, i) => { const k = t < 57.9 ? 0 : ramp(t, 57.9, 91) * (1 - 0.4 * ramp(t, 103, 125)); const base = col(i === 2 ? '#5A6AA0' : '#4C5E90'); const pink = i === 2 ? col('#FFC890') : col('#E6A9BF'); const gold = i === 2 ? col('#FFE0A8') : col('#F4B79A'); m.color.copy(base).lerp(pink, k * (i === 2 ? ramp(t, 91, 112) : 0.9)).lerp(gold, ramp(t, 100, 118) * 0.8).lerp(col('#E9EEF8'), ramp(t, 118, 130) * 0.45); });
      // stars
      { const c = stars.geometry.attributes.color; const bright = clamp01(1 - ramp(t, 60, 112) * 0.0); const dim = 1 - clamp01((sunElevation(t) + 12) / 14) * 0.0;
        for (let i = 0; i < NS; i++) { const fade = 1 - ramp(t, fadeAt[i] - 8, fadeAt[i] + 6); const tw = 0.75 + 0.25 * sin(t * 1.7 + i * 3.1); const rip = 0.9 * exp(-(((t - 71.26) / 0.44 - i / NS) ** 2) * 60); const k = clamp01(fade * tw * bright * dim + rip * (t > 70 && t < 72.5 ? 1 : 0)) * (0.55 + 0.45 * rnd(i, 7)); c.setXYZ(i, k, k, k * 1.05); } c.needsUpdate = true; }
      // snow fall (fades out by 57.9), none near the lens
      { const fa = 1 - ramp(t, 53, 57.9); flakes.material.opacity = 0.9 * fa; flakes.visible = fa > 0.01; if (fa > 0.01) { const tt = flakeTime(t); const p = flakes.geometry.attributes.position; const c = state.cam;
        for (let i = 0; i < NF; i++) { const fall = (rnd(i, 3) + tt * (0.07 + 0.03 * rnd(i, 2))) % 1; let x = c.x - 7 + 14 * rnd(i, 4) + 0.18 * sin(tt * 0.5 + i), z = c.z - 10 + 12 * rnd(i, 5) + 0.12 * cos(tt * 0.4 + i * 2), y = 6 * (1 - fall) - 0.1; if (hypot(x - c.x, y - c.y, z - c.z) < 0.8) y = -50; p.setXYZ(i, x, y, z); } p.needsUpdate = true; } }
      // glitter: twinkle, more in the low sun
      { const c = glitter.geometry.attributes.color; const k = 0.35 + 0.65 * ramp(t, 90, 125); for (let i = 0; i < NG; i += 1) { const v = max(0, sin(t * (1.1 + rnd(i, 8) * 2.5) + rnd(i, 9) * 30)) ** 6 * k * (0.3 + 0.7 * rnd(i, 10)); const warm = ramp(t, 100, 125); c.setXYZ(i, v, v * (0.97 - 0.1 * warm), v * (1 - 0.35 * warm)); } c.needsUpdate = true; }
      // sound arcs travelling home along each trail
      { const p = arcs.geometry.attributes.position, c = arcs.geometry.attributes.color; let n = 0; ARC.forEach((A, ai) => { const head = (t - A.t0) * SPEED; for (let j = 0; j < 28; j++) { const s = head - j * 0.14; const on = s > 0 && s < trails[A.who].len + 0.2 ? 1 : 0; const pt = trailAt(A.who, max(0, min(s, trails[A.who].len))); const a = on * exp(-j * 0.1) * 0.9; p.setXYZ(n, pt.x, pt.y + (on ? 0 : -60), pt.z); c.setXYZ(n, 0.6 * a, 0.85 * a, 1.0 * a); n++; } }); p.needsUpdate = true; c.needsUpdate = true; }
      // roof puffs when the sound reaches each cabin
      { const p = puffs.geometry.attributes.position; let n = 0; let any = 0; ARC.forEach((A) => { const arrive = A.t0 + trails[A.who].len / SPEED; const age = t - arrive; const cb = L.cabins[A.who]; for (let j = 0; j < 40; j++) { if (age < 0 || age > 2.6) { p.setXYZ(n++, 0, -60, 0); continue; } any = 1; const ang = rnd(j, 11) * PI * 2, sp = 0.4 + 0.9 * rnd(j, 12); const x = cb.x + (rnd(j, 13) - 0.5) * 2.4 + cos(ang) * sp * age * 0.5, z = cb.z + (rnd(j, 14) - 0.5) * 3 + sin(ang) * sp * age * 0.3; const y = cb.y + 3.45 + sp * 1.3 * age - 1.6 * age * age; p.setXYZ(n++, x, max(y, cb.y + 1.5), z); } }); puffs.material.opacity = any ? 0.85 : 0; p.needsUpdate = true; }
      // chimney smoke
      { const p = smoke.geometry.attributes.position; let n = 0; let any = 0; for (const who of ['boy', 'girl', 'leo']) { const cb = L.cabins[who]; const on = ramp(t, SMOKE_T[who], SMOKE_T[who] + 2); for (let j = 0; j < 14; j++) { if (on < 0.01) { p.setXYZ(n++, 0, -60, 0); continue; } any = 1; const age = ((t * 0.18 + j / 14 + rnd(j, 5)) % 1); p.setXYZ(n++, cb.x + 0.8 + 0.45 * age * age * 2 + 0.1 * sin(age * 9 + j), cb.y + 4.1 + 1.9 * age, cb.z - 0.8 + 0.1 * cos(age * 7 + j)); } } smoke.material.opacity = any ? 0.3 : 0; p.needsUpdate = true; }
      // diamond dust drifting in the sunbeam
      { const on = ramp(t, 104, 110) * (1 - ramp(t, 128, 132)); dust.material.opacity = 0.7 * on; dust.visible = on > 0.01; if (on > 0.01) { const p = dust.geometry.attributes.position; for (let i = 0; i < ND; i++) { const a = rnd(i, 1) * PI * 2, r = 0.5 + 4.5 * sqrt(rnd(i, 2)); p.setXYZ(i, L.fir[0] + cos(a) * r + 0.25 * sin(t * 0.3 + i), 0.15 + 3.2 * ((rnd(i, 3) + t * 0.02 * (0.5 + rnd(i, 4))) % 1), L.fir[1] + sin(a) * r * 0.9 - 1 + 0.25 * cos(t * 0.25 + i)); } p.needsUpdate = true; } }
      // windows and lanterns wake after the sound reaches the homes
      for (const who of ['boy', 'girl', 'leo']) { const u = cabins[who].userData; const [w0, w1] = WIN_T[who]; const lk = ramp(t, w0, w0 + 0.7); u.wins.forEach((w, i) => { const k = ramp(t, w0 + i * 0.5, w0 + i * 0.5 + 0.7); w.mat.color.copy(col('#FFB566')).multiplyScalar(0.12 + 1.2 * k); w.glow.material.opacity = 0.55 * k; });
        const lant = u.lantern; const base = 0.55 + 0.45 * ramp(t, 0, 3); const fade = 1 - 0.5 * ramp(t, 91, 103) - 0.15 * ramp(t, 110, 125); lant.mat.color.copy(col('#FFB066')).multiplyScalar(1.4 * base * fade); lant.glow.material.opacity = 0.55 * base * fade; }
      // frost on the little fir twinkles as the first rose light reaches it
      { const fr = little.userData.frost; const on = 0.25 * ramp(t, 0, 5) + 0.75 * ramp(t, 86, 89.5); fr.material.opacity = 0.9 * on * (1 - 0.2 * ramp(t, 118, 130)); const sizeK = 0.9 + 0.2 * sin(t * 1.3); fr.material.size = 0.034 * sizeK; }
      for (const m of snowMats) { m.emissive.set('#223A74').multiplyScalar(0.55 * (1 - ramp(t, 90, 120))); m.emissive.lerp(col('#7A5A52'), ramp(t, 95, 120)).multiplyScalar(0.18 + 0.2 * ramp(t, 95, 120)); }
    },
    sunTarget: (t) => V(...L.camF).addScaledVector(sunDir(t), 75),
  };
}

/** Reflections for brass and ice: a cool night sky with a rose horizon, warm windows and the moon. */
export function environmentFor(pmrem) {
  const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.SphereGeometry(8, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: canvasTex(64, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2A4A8C'); gr.addColorStop(0.45, '#6A78B8'); gr.addColorStop(0.5, '#E6A9BF'); gr.addColorStop(0.56, '#8A98B8'); gr.addColorStop(1, '#DCE6F6'); c.fillStyle = gr; c.fillRect(0, 0, 64, 256); }), toneMapped: false })));
  for (const [x, y, z, c, w, h, k] of [[-2, 1.6, -7, '#ffc06a', 1.0, 0.8, 2.4], [2.3, 1.6, -7, '#ffb050', 1.0, 0.8, 2.0], [0.5, 3.4, -6, '#fff3e6', 1.6, 1.6, 1.4], [0, 1.2, 5, '#cfe0ff', 3, 1.2, 1.0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k), toneMapped: false, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 1, 0); s.add(m); }
  return pmrem.fromScene(s, 0.03).texture;
}
export { halo, shade, rnd };
