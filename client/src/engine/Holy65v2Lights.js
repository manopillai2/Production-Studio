// Episode 65 v2 light story "Starlight Cradle" (v2/PLAN-C-camera-light.md 2.7-2.9): states H0 N1 N2 A R K L S Z, no dawn; outdoor air-perspective fog and mist strength per state;
// the set's small practical lights ('#FFF4E6', reach <= 2.4 m, intensity <= 1.0). The set adds no key / hemisphere / rim lights: the direction feeds lighting.cine / lighting.grade
// from lightAt(t). lightAt(t).fog is for an opt-in lighting.fog (the engine hard-sets its own fog, see SceneEngine). Pure functions of song time. v1 builders are imported read-only.
import { THREE, col, smooth, up, group, vtorus, glowSprite } from './Holy65v2Tex.js';
import { buildHalo as halo1, buildBabyFill, buildPathGlow, windowK, bloomK, pathGlowK } from './Holy65Lights.js';
export { buildPathGlow, windowK, bloomK, pathGlowK };

const { PI, sin, cos, max, min } = Math;
const bump = (t, a, b, e = 1.0) => smooth((t - a) / e) * (1 - smooth((t - b) / e));
const ST = (hemiSky, hemiGround, hemiK, key, keyK, rim, rimK, env, exposure, sat, contrast, bloom, threshold, vignette, shadows, fogNear, fogFar, fogColor, mist) =>
  ({ hemiSky, hemiGround, hemiK, key, keyK, rim, rimK, env, exposure, sat, contrast, bloom, threshold, vignette, shadows, temp: 0, highlights: '#FFFFFF', fogNear, fogFar, fogColor, mist });
const G = '#454A62';
export const STATES = {
  H0: ST('#C8D2F0', G, 0.55, '#F2F5FF', 2.1, '#D6E0FF', 0.8, 0.30, 1.05, 1.05, 1.03, 0.40, 0.82, 0.18, '#151B34', 10, 55, '#6A72A4', 0.10),
  N1: ST('#C8D2F0', G, 0.55, '#F2F5FF', 2.2, '#D6E0FF', 0.85, 0.30, 1.06, 1.05, 1.04, 0.45, 0.80, 0.18, '#141A33', 10, 55, '#6A72A4', 0.10),
  N2: ST('#D2DAF4', G, 0.60, '#F4F6FF', 2.35, '#DDE6FF', 0.9, 0.30, 1.08, 1.05, 1.04, 0.48, 0.80, 0.17, '#141A33', 12, 65, '#7880B2', 0.08),
  A: ST('#DCE2F8', '#484C62', 0.65, '#F7F8FF', 2.4, '#F0F3FF', 1.1, 0.35, 1.09, 1.05, 1.04, 0.52, 0.78, 0.15, '#161C36', 12, 65, '#8890BE', 0.06),
  R: ST('#C4D0EE', '#3E4258', 0.55, '#F2F6FF', 2.2, '#D0DCFF', 0.85, 0.35, 1.05, 1.08, 1.05, 0.45, 0.80, 0.18, '#141A33', 14, 75, '#8890BE', 0.08),
  K: ST('#D8E0F8', '#46495E', 0.68, '#F8F9FF', 2.45, '#F4F6FF', 1.1, 0.38, 1.08, 1.08, 1.04, 0.50, 0.78, 0.15, '#161C36', 14, 75, '#8890BE', 0.06),
  L: ST('#C8D0EE', '#3E4258', 0.52, '#F2F5FF', 2.15, '#D6E0FF', 0.75, 0.30, 1.05, 1.06, 1.03, 0.40, 0.80, 0.19, '#141A33', 14, 75, '#747CAC', 0.08),
  S: ST('#E6ECFF', '#555A70', 0.85, '#FFFFFF', 2.6, '#FFFFFF', 1.2, 0.45, 1.10, 1.08, 1.04, 0.55, 0.78, 0.13, '#1A2038', 18, 90, '#98A0CC', 0.04),
  Z: ST('#C8D2F0', G, 0.50, '#F2F5FF', 2.0, '#D6E0FF', 0.7, 0.28, 1.02, 1.04, 1.02, 0.35, 0.82, 0.24, '#141A33', 10, 55, '#6A72A4', 0.10),
};
/** [time the ramp starts, ramp length, state] */
export const STATE_KEYS = [[0, 0.01, 'H0'], [12.0, 1.5, 'N1'], [39.98, 2.6, 'N2'], [64.88, 3.0, 'A'], [110.44, 2.0, 'R'], [163.46, 2.0, 'K'], [209.0, 3.0, 'L'], [262.6, 1.2, 'S'], [295.36, 4.0, 'Z']];
const COLS = ['hemiSky', 'hemiGround', 'key', 'rim', 'shadows', 'fogColor', 'highlights'];
const mixState = (a, b, u) => { const o = {}; for (const k of Object.keys(a)) o[k] = COLS.includes(k) ? '#' + col(a[k]).lerp(col(b[k]), u).getHexString() : a[k] + (b[k] - a[k]) * u; return o; };
export function stateNameAt(t) { let n = 'H0'; for (const [a, , s] of STATE_KEYS) if (t >= a) n = s; return n; }
/** the blended light at song time t with the lyric cues; .fog = {color, near, far}, .mist = ground-mist opacity */
export function lightAt(t) {
  let o = { ...STATES.H0 };
  for (const [a, len, s] of STATE_KEYS.slice(1)) if (t > a) o = mixState(o, STATES[s], up(t, a, len));
  o.keyK += 0.15 * bump(t, 43.7, 47.06, 0.8);                               // "soul felt its worth"
  const born = bump(t, 91.76, 95.5, 1.0); o.rimK += 0.3 * born;
  o.bloom += max(0, 0.55 - o.bloom) * bump(t, 84.68, 87.2, 0.8);            // "divine"
  o.bloom = min(0.55, o.bloom + 0.05 * born);
  o.exposure *= 1 - 0.05 * up(t, 297, 9);                                   // lullaby ease-down
  o.fog = { color: o.fogColor, near: o.fogNear, far: o.fogFar };
  return o;
}
export const fogAt = (t) => lightAt(t).fog;
export const HQ = { ss: 2, samples: 8, shadow: 4096, ao: 0.45, aoR: 0.35, env: false, envSize: 128, aniso: 16, maxPx: 16e6 };
export const SHAFT_COLOR = '#F6F4FF', MOTE_COLOR = '#F4F6FF', SPARKLE_COLORS = ['#FFFFFF', '#CFE6FF'], FILL_COLOR = '#E8EEFF', SUNBEAM_COLOR = '#F6F4FF', SPOT_COLOR = '#F6F4FF';
/** [from, to, strength k, source] */
export const SHAFT_WINDOWS = [[41.4, 47, 0.25, 'star'], [64.9, 79.7, 0.45, 'star'], [91.8, 95.5, 0.45, 'star'], [180.7, 185.2, 0.45, 'star'], [201.5, 209, 0.45, 'star'], [230.9, 232.1, 0.3, 'star'], [277.1, 291, 0.45, 'star']];
export const SPARKLE_CUES = [41.44, 49.5, 76.46, 84.68, 92.94, 134.68, 183.46, 196.46, 230.9, 248.7, 272.58, 290.14];

export const PRACTICAL = '#FFF4E6';
export const babyGlowK = (t) => up(t, 118, 6) * (0.75 + 0.25 * bump(t, 196.46, 201, 1.0) + 0.3 * up(t, 262.96, 0.8)) * (1 - 0.4 * up(t, 295.36, 4));
/** v3 (setting.holy65v3): the cradle is lit from 0 s (0.55, +0.20 as v2's ramp comes in); identical to babyGlowK after 124 s */
export const babyGlowK3 = (t) => babyGlowK(t) + 0.55 * (1 - up(t, 118, 6));
/** v3: shot 05 "the stars": star points x2 and full opacity */
export const starsV3 = (t) => bump(t, 15.7, 20.3, 0.4);
export const haloK = (t) => max(0, 0.20 + 0.14 * up(t, 124.36, 1.5) + 0.14 * bump(t, 196.46, 202, 1.0) + 0.25 * up(t, 262.96, 1.0) + 0.03 * sin(t * 2.0) - 0.2 * up(t, 295.36, 4));
export const lampK = (t) => (1 + 0.04 * sin(t * 5.1) * (1 - up(t, 242.64, 1.5))) * (1 - 0.3 * up(t, 295.36, 4));

/** a pierced clay star-lamp 0.16 x 0.26 (same design as v1, cooler glow). Origin at its base. */
export function buildLamp(parent, x, y, z) {
  const g = group(parent, x, y, z); g.name = 'holy65v2_lamp';
  const clay = new THREE.MeshStandardMaterial({ color: '#C2A898', roughness: 0.85 });
  const prof = [[0.001, 0], [0.055, 0], [0.078, 0.04], [0.08, 0.13], [0.062, 0.19], [0.038, 0.215], [0.045, 0.23], [0.001, 0.235]].map((p) => new THREE.Vector2(...p));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), clay); body.castShadow = true; g.add(body);
  const glowM = new THREE.MeshBasicMaterial({ color: PRACTICAL, toneMapped: false, side: THREE.DoubleSide });
  const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.011 : 0.027; shape[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } shape.closePath();
  const sg = new THREE.ShapeGeometry(shape);
  for (const [a, h] of [[0, 0.09], [0.9, 0.14], [-0.9, 0.14], [1.7, 0.08], [-1.7, 0.08]]) { const m = new THREE.Mesh(sg, glowM); m.position.set(sin(a) * 0.0815, h, cos(a) * 0.0815); m.rotation.y = a; g.add(m); }
  vtorus(0.02, 0.006, '#A89484', 0, 0.25, 0, g, PI * 2, 12);
  const glow = glowSprite(g, 0, 0.12, 0.09, 0.42, PRACTICAL, 0.4);
  const light = new THREE.PointLight(PRACTICAL, 0.9, 2.4, 2); light.position.set(0, 0.14, 0.16); g.add(light);
  return { group: g, light, halo: glow, update(t) { const k = lampK(t); light.intensity = 0.9 * k; glow.material.opacity = 0.4 * k; } };
}
/** the baby's soft halo and near-white fill: the v1 sprites with the v2 curves */
export function buildHalo(parent, head) { const h = halo1(parent, head); h.sprite.name = 'holy65v2_halo'; return { sprite: h.sprite, update(t) { h.sprite.material.opacity = haloK(t); h.sprite.scale.setScalar(0.42 * (1 + 0.04 * sin(t * 2.0) + 0.2 * up(t, 262.96, 1.0))); } }; }
export function buildFill(parent) { const f = buildBabyFill(parent); f.light.name = 'holy65v2_babyFill'; return { light: f.light, update(t) { f.light.intensity = 0.85 * babyGlowK(t); } }; }
