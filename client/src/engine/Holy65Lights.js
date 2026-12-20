// Episode 65 "O Holy Night" (Star Hill): light states (PLAN-C 2.6, exact numbers), light cues, and the set's own small practical lights (two pierced star-lamps, the baby glow and halo,
// the glowing path). The set adds NO key / hemisphere / rim lights: the direction supplies lighting.cine / lighting.grade from lightAt(t). Colours stay near white (SCENE-02);
// warmth only on small practicals ('#FFF1DC', reach <= 2.4 m, intensity <= 1.2). Everything is a pure function of song time.
import { THREE, TEX, V, col, clamp, smooth, up, group, vcyl, vtorus, vmesh, glowSprite, rnd } from './Holy65Tex.js';

const { PI, sin, cos, min, max, hypot, atan2 } = Math;
const bump = (t, a, b, e = 1.0) => smooth((t - a) / e) * (1 - smooth((t - b) / e));

/** PLAN-C 2.6 table. cine = hemi / key (sun) / rim; grade = exposure ... vignette, shadows tint; temp 0 and highlights white everywhere */
const ST = (hemiSky, hemiGround, hemiK, key, keyK, rim, rimK, env, exposure, sat, contrast, bloom, threshold, vignette, shadows) =>
  ({ hemiSky, hemiGround, hemiK, key, keyK, rim, rimK, env, exposure, sat, contrast, bloom, threshold, vignette, shadows, temp: 0, highlights: '#FFFFFF' });
export const STATES = {
  N1: ST('#C8D2F0', '#3E4258', 0.55, '#F2F5FF', 2.2, '#D6E0FF', 0.8, 0.30, 1.06, 1.06, 1.06, 0.45, 0.80, 0.18, '#141A33'),
  N2: ST('#D2DAF4', '#3E4258', 0.60, '#F4F6FF', 2.35, '#DDE6FF', 0.9, 0.30, 1.08, 1.06, 1.06, 0.50, 0.80, 0.17, '#141A33'),
  A: ST('#DCE2F8', '#44485E', 0.65, '#F7F8FF', 2.4, '#F0F3FF', 1.2, 0.35, 1.10, 1.05, 1.05, 0.60, 0.76, 0.15, '#161C36'),
  R: ST('#C4D0EE', '#3E4258', 0.55, '#F2F6FF', 2.2, '#D0DCFF', 0.85, 0.35, 1.05, 1.10, 1.07, 0.45, 0.80, 0.18, '#141A33'),
  K: ST('#D8E0F8', '#46495E', 0.70, '#F8F9FF', 2.5, '#F4F6FF', 1.2, 0.40, 1.10, 1.12, 1.06, 0.60, 0.76, 0.14, '#161C36'),
  L: ST('#C8D0EE', '#3E4258', 0.50, '#F2F5FF', 2.1, '#D6E0FF', 0.7, 0.30, 1.04, 1.06, 1.04, 0.40, 0.80, 0.20, '#141A33'),
  G: ST('#EEF2FF', '#6A6E7E', 0.95, '#FFFFFF', 2.7, '#FFFFFF', 1.1, 0.55, 1.10, 1.10, 1.06, 0.50, 0.80, 0.12, '#1E2438'),
};
/** [time the ramp starts, ramp length, state] */
export const STATE_KEYS = [[0, 0.01, 'N1'], [39.98, 2.6, 'N2'], [64.88, 3.0, 'A'], [110.4, 2.1, 'R'], [163.46, 2.0, 'K'], [209.0, 3.0, 'L'], [262.6, 0.6, 'G']];
const COLS = ['hemiSky', 'hemiGround', 'key', 'rim', 'shadows'];
const mixState = (a, b, u) => { const o = {}; for (const k of Object.keys(a)) o[k] = COLS.includes(k) || k === 'highlights' ? '#' + col(a[k]).lerp(col(b[k]), u).getHexString() : a[k] + (b[k] - a[k]) * u; return o; };
export function stateNameAt(t) { let n = 'N1'; for (const [a, , s] of STATE_KEYS) if (t >= a) n = s; return n; }
/** the blended light at song time t, with the lyric cues of PLAN-C 2.5 */
export function lightAt(t) {
  let o = { ...STATES.N1 };
  for (const [a, len, s] of STATE_KEYS.slice(1)) if (t > a) o = mixState(o, STATES[s], up(t, a, len));
  const long = bump(t, 31.34, 39.98, 1.2); o.hemiK *= 1 - 0.10 * long; o.bloom += (0.40 - o.bloom) * long; o.vignette += (0.22 - o.vignette) * long;
  o.keyK += 0.15 * bump(t, 43.7, 47.06, 0.8);                                   // "soul felt its worth"
  o.bloom += (0.55 - o.bloom) * bump(t, 62.0, 64.9, 0.8);                       // "glorious morn"
  const born = bump(t, 91.76, 95.5, 1.0); o.rimK += 0.3 * born; o.bloom += 0.1 * born;
  o.bloom += max(0, 0.6 - o.bloom) * bump(t, 84.68, 87.2, 0.8);                 // "divine"
  const pre = up(t, 237, 25) * (1 - up(t, 262.6, 0.6)); o.hemiK += 0.15 * pre; o.keyK += 0.30 * pre; // the pre-dawn ramp
  return o;
}
export const HQ = { ss: 2, samples: 8, shadow: 4096, ao: 0.45, aoR: 0.35, env: false, envSize: 128, aniso: 16, maxPx: 16e6 };
export const SHAFT_COLOR = '#F6F4FF', MOTE_COLOR = '#F4F6FF', SPARKLE_COLORS = ['#FFFFFF', '#CFE6FF'], FILL_COLOR = '#E8EEFF', SUNBEAM_COLOR = '#F6F4FF', SPOT_COLOR = '#F6F4FF';
/** PLAN-C Z1: [from, to, strength k, source]; the direction turns them into lighting.hq.shaft with the source in shot coordinates */
export const SHAFT_WINDOWS = [[41.4, 47, 0.25, 'star'], [64.9, 79.7, 0.45, 'star'], [91.8, 95.5, 0.5, 'star'], [180.7, 185.2, 0.5, 'star'], [201.5, 209, 0.45, 'star'], [230.9, 232.1, 0.3, 'star'], [277.1, 291, 0.45, 'star']];
export const SPARKLE_CUES = [41.44, 49.5, 76.46, 84.68, 92.94, 134.68, 183.46, 196.46, 230.9, 248.7, 272.58, 290.14];

// ------------------------------------------------------------------ cue functions the set drives
/** how lit village window i of n is: dark until 279.0, one by one to 288.0 (R15) */
export const windowK = (i, n, t) => up(t, 279.0 + (i / max(1, n - 1)) * 8.4, 0.6);
/** star-flower bloom at distance fraction s (0 at the grotto, 1 at the camp): the wave of 92.94-95.5 (R5) */
export const bloomK = (s, t) => up(t, 92.94 + clamp(s) * 2.2, 0.4);
/** flagstone glow at fraction s along the path (0 at the camp end): rolls ahead from 104.3, breathes, fades after the arrival */
export const pathGlowK = (s, t) => up(t, 104.3 + clamp(s) * 5.0, 1.2) * (1 - up(t, 124.0, 5.0)) * (0.85 + 0.15 * sin(t * 2.1 - s * 9));
export const babyGlowK = (t) => up(t, 118, 6) * (0.75 + 0.25 * bump(t, 196.46, 201, 1.0) + 0.35 * up(t, 262.96, 0.8));
export const haloK = (t) => clamp(0.20 + 0.14 * up(t, 124.36, 1.5) + 0.16 * bump(t, 196.46, 202, 1.0) + 0.35 * up(t, 262.96, 1.0) + 0.03 * sin(t * 2.0));
export const lampK = (t) => 1 + 0.04 * sin(t * 5.1) * (1 - up(t, 242.64, 1.5)); // "cease": the lamps steady

// ------------------------------------------------------------------ practicals
/** a pierced clay star-lamp 0.16 x 0.26, steady glow, no flame. Origin at its base. */
export function buildLamp(parent, x, y, z) {
  const g = group(parent, x, y, z); g.name = 'holy65_lamp';
  const clay = new THREE.MeshStandardMaterial({ color: '#C7A48E', roughness: 0.85 });
  const prof = [[0.001, 0], [0.055, 0], [0.078, 0.04], [0.08, 0.13], [0.062, 0.19], [0.038, 0.215], [0.045, 0.23], [0.001, 0.235]].map((p) => new THREE.Vector2(...p));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), clay); body.castShadow = true; g.add(body);
  const glowM = new THREE.MeshBasicMaterial({ color: '#FFF1DC', toneMapped: false, side: THREE.DoubleSide });
  const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.011 : 0.027; shape[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } shape.closePath();
  const sg = new THREE.ShapeGeometry(shape);
  for (const [a, h] of [[0, 0.09], [0.9, 0.14], [-0.9, 0.14], [1.7, 0.08], [-1.7, 0.08]]) { const m = new THREE.Mesh(sg, glowM); m.position.set(sin(a) * 0.0815, h, cos(a) * 0.0815); m.rotation.y = a; g.add(m); }
  vtorus(0.02, 0.006, '#A88A76', 0, 0.25, 0, g, PI * 2, 12);
  const halo = glowSprite(g, 0, 0.12, 0.09, 0.42, '#FFF1DC', 0.4);
  const light = new THREE.PointLight('#FFF1DC', 1.0, 2.4, 2); light.position.set(0, 0.14, 0.16); g.add(light);
  return { group: g, light, halo, update(t) { const k = lampK(t); light.intensity = 1.0 * k; halo.material.opacity = 0.4 * k; } };
}

/** the soft camera-facing glow behind the baby's head. userData.head (world) is where the head is; before each draw the sprite is put 0.22 m beyond it, seen from the lens. */
export function buildHalo(parent, head = V(2.9, 0.68, -4.9)) {
  const sp = glowSprite(parent, head.x, head.y + 0.16, head.z - 0.2, 0.45, '#FFF6E6', 0.2); sp.name = 'holy65_halo'; sp.userData.head = head.clone(); sp.userData.back = 0.22; sp.userData.noCollide = true;
  const d = V(), p = V();
  sp.onBeforeRender = (r, s, camera) => { p.setFromMatrixPosition(camera.matrixWorld); d.copy(sp.userData.head).sub(p).normalize(); p.copy(sp.userData.head).addScaledVector(d, sp.userData.back); p.y += 0.04; sp.matrixWorld.setPosition(p); };
  return { sprite: sp, update(t) { sp.material.opacity = haloK(t); sp.scale.setScalar(0.45 * (1 + 0.04 * sin(t * 2.0) + 0.25 * up(t, 262.96, 1.0))); } };
}

/** the near-white "baby glow" fill from the crib toward the faces (R/B <= 1.2) */
export function buildBabyFill(parent) {
  const light = new THREE.PointLight('#F8F6FF', 0, 2.6, 2); light.position.set(3.1, 1.25, -4.55); light.name = 'holy65_babyFill'; parent.add(light);
  return { light, update(t) { light.intensity = 0.9 * babyGlowK(t); } };
}

/** additive soft light on each flagstone; stones = [{x, z, r, s}] (s = 0 at the camp end) */
export function buildPathGlow(parent, stones) {
  const map = TEX.glowTex(); const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-PI / 2);
  const list = stones.map((st) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, color: '#E4ECFF', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false, fog: false }));
    m.position.set(st.x, 0.022, st.z); m.scale.set(st.r * 2.6, 1, st.r * 2.6); m.renderOrder = 2; m.visible = false; m.userData.noCollide = true; m.name = 'holy65_pathGlow'; parent.add(m); return { m, s: st.s }; });
  return { list, update(t) { for (const { m, s } of list) { const k = pathGlowK(s, t); m.material.opacity = 0.75 * k; m.visible = k > 0.005; } } };
}
