// Episode 65 v2: faces. The v1 face module (Holy65Face.js, imported read-only: presets, lyric keys, voice-driven mouth for Mama Nia
// only) plus the v2 additions: silent yawns in the gaps, brighter smiles on the looks to the lens, sleepy lids at the end.
import { face65Weights, applyFace, singer, noFaceShadows } from './Holy65Face.js';
export { applyFace, singer, noFaceShadows };

const { max, min, PI, sin } = Math;
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, e = 0.4) => mj((t - a) / e) * (1 - mj((t - b) / e));
/** silent yawns [from, to] (inside vocal gaps, or on a listener) */
export const YAWNS = { kai: [[28.6, 30.4], [285.0, 287.2]], mira: [[292.2, 294.0]] };
/** share beats: a brighter smile while looking at the lens */
export const SHARE = {
  mira: [[2, 3.8], [4.4, 7.6], [18.2, 19.8], [45.8, 47.4], [70.2, 71.8], [89.6, 91.4], [162.8, 164.4], [270, 272]],
  kai: [[10.2, 11.4], [22.6, 24.0], [35, 36.4], [55.4, 57.2], [95.6, 96.8], [183.4, 185.4], [204.8, 206.6], [270, 272]],
  tobi: [[225.6, 227.4], [250.2, 252]], mama: [[14, 15.6], [25.2, 27.6], [84.6, 86.4], [295.6, 297.4]],
};
// v3 (setting.holy65v3): Kai's share moves before the cutaway, Mary smiles in C1 / C7, Kai yawns after the baby cutaway C2
const SHARE_V3 = { ...SHARE, kai: [[7.8, 9.0], ...SHARE.kai.slice(1)], mary: [[10.1, 11.5], [105.0, 107.4]] };
const YAWNS_V3 = { ...YAWNS, kai: [[31.0, 32.6], ...YAWNS.kai.slice(1)] };
/** lids settle for the lullaby ending: [name] -> [from, strength] */
const SLEEPY = { kai: [284, 0.45], mira: [288, 0.3], tobi: [289, 0.3] };

export function faceWeights(n, t, G, mouth = null, v3 = false) {
  const F = face65Weights(n, t, G, mouth); const w = F.w;
  if (!mouth) for (const k of Object.keys(w)) if (k.startsWith('viseme_')) w[k] = 0;
  const sh = ((v3 ? SHARE_V3 : SHARE)[n] || []).reduce((m, [a, b]) => max(m, win(t, a, b)), 0);
  if (sh) { w.mouthSmileLeft = max(w.mouthSmileLeft, 0.78 * sh); w.mouthSmileRight = max(w.mouthSmileRight, 0.76 * sh); w.cheekSquintLeft = max(w.cheekSquintLeft, 0.45 * sh); w.cheekSquintRight = max(w.cheekSquintRight, 0.45 * sh); w.eyeSparkle = max(w.eyeSparkle, 0.8 * sh); }
  for (const [a, b] of (v3 ? YAWNS_V3 : YAWNS)[n] || []) {
    const y = win(t, a, b - 0.4); if (!y) continue;
    w.jawOpen = max(w.jawOpen || 0, 0.3 * y); w.mouthSmileLeft *= 1 - y; w.mouthSmileRight *= 1 - y; w.eyeBlinkLeft = max(w.eyeBlinkLeft, 0.85 * y); w.eyeBlinkRight = max(w.eyeBlinkRight, 0.85 * y); w.eyeSquintLeft *= 1 - y; w.eyeSquintRight *= 1 - y; w.eyeWideLeft *= 1 - y; w.eyeWideRight *= 1 - y;
  }
  const s = SLEEPY[n]; if (s && t > s[0]) { const k = s[1] * mj((t - s[0]) / 6); w.eyeBlinkLeft = max(w.eyeBlinkLeft, k); w.eyeBlinkRight = max(w.eyeBlinkRight, k); }
  return F;
}
