// Episode 67 "A Little Better Every Day": the light script as pure functions of song time, and the stage-owned lights. Near-white light everywhere (SCENE-02):
// warmth only on the bedside lamp's glow. Day for the whole film except the night in the kids' room (123.86-134.9).
import * as THREE from 'three';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp(k)).getHexString();
/** 0 day .. 1 night */
export const nightAt = (t) => sm((t - 123.9) / 1.2) * (1 - sm((t - 134.9) / 1.6));

export function lightingAt(t, { horizon = '#BFD8F4' } = {}) {
  const n = nightAt(t); const lamp = n * (1 - 0.6 * sm((t - 132.5) / 2));
  return {
    cine: {
      hemi: { sky: mix('#DCE8FF', '#6F7FC8', n), ground: mix('#A8B090', '#1C2034', n), i: 0.95 - 0.5 * n },
      sun: { color: mix('#FFFFFF', '#C4CEFF', n), i: 2.1 - 1.2 * n },
      rim: { color: mix('#F4F8FF', '#C9D6FF', n), i: 0.7 },
      env: 0.35, bg: horizon,
    },
    grade: { temp: 0, highlights: '#ffffff', shadows: '#000000', sat: 1.1, contrast: 1.04, exposure: 1.02 + 0.04 * n, vignette: 0.16 + 0.1 * n },
    bloom: { strength: 0.34 + 0.2 * n + 0.2 * Math.max(0, sm((t - 144.9) / 0.5) * (1 - sm((t - 148) / 1.5))), threshold: 0.84 },
    fade: 0, lamp,
  };
}

/** stage-owned point lights: a soft white fill in each room (no shadows), the bedside lamp and the big-star glow */
export function buildLights(G) {
  const point = (name, color, dist, x, y, z) => { const l = new THREE.PointLight(color, 0, dist, 2); l.name = name; l.position.set(x, y, z); l.castShadow = false; G.add(l); return l; };
  const kr = point('better67_fillKR', '#FFFFFF', 7, -0.2, 2.3, -0.6), ba = point('better67_fillBA', '#FFFFFF', 6, -9.3, 2.3, -1.0), ki = point('better67_fillKI', '#FFFFFF', 6, -4.85, 2.3, -0.4), be = point('better67_fillBE', '#FFFFFF', 6, -14.3, 2.3, -1.6), fire = point('better67_fire', '#FFB066', 3.2, -1.7, 0.55, -1.6);
  const lamp = point('better67_lamp', '#FFE6C4', 3.5, -15.45, 0.95, -2.95), star = point('better67_star', '#FFE9A0', 3.0, -1.2, 1.9, -2.7);
  function update(t) {
    const n = nightAt(t); const L = lightingAt(t);
    kr.intensity = 0.7; ba.intensity = 0.6; ki.intensity = 0.6; be.intensity = 0.65 * (1 - 0.85 * n); fire.intensity = 0.55 * (0.9 + 0.1 * Math.sin(t * 9.3) * Math.sin(t * 5.1));
    lamp.intensity = 1.1 * L.lamp * (1 + 0.02 * Math.sin(t * 6.1));
    star.intensity = 1.2 * sm((t - 144.98) / 0.6) * (1 - 0.4 * sm((t - 150) / 2));
  }
  return { kr, ba, ki, be, fire, lamp, star, update };
}
