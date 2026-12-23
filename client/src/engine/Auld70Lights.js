// Episode 70: the light script (PLAN.md section 10) as pure functions of song time. Near-white key and fill all day; the evening is a clear blue hour with bright faces. Sun direction follows the sky's sun.
import * as THREE from 'three';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)); const sm = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp(k)).getHexString();
export const nightAt = (t) => sm((t - 121) / 13);
export function lightingAt(t) {
  const n = nightAt(t), g = sm((t - 104.5) / 1.5) * (1 - n); // g: the late golden sun
  return { cine: {
      hemi: { sky: mix('#DCE8FF', '#8F9FE0', n), ground: mix('#B4BC9C', '#4A4C68', n), i: 0.98 - 0.2 * n },
      sun: { color: mix(mix('#FFFFFF', '#FFF3DC', g), '#DDE2FF', n), i: 2.1 - 0.95 * n, pos: t < 104.5 ? [-5, 9, 7] : t < 118 ? [-7, 6, 5] : [-4, 9, 7] },
      rim: { color: mix(mix('#F4F8FF', '#FFE2A8', g), '#C9D6FF', n), i: 0.7 + 0.35 * g }, env: 0.36, bg: '#BFD8F4' },
    grade: { temp: 0, highlights: '#ffffff', shadows: '#000000', sat: 1.12, contrast: 1.04, exposure: 1.02 + 0.08 * n, vignette: 0.14 + 0.08 * n },
    bloom: { strength: 0.3 + 0.2 * n, threshold: 0.86 }, fade: 0 };
}
