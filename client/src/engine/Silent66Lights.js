// Episode 66 "Silent Night": the light and colour script of PLAN-C-camera-light.md 2.4 / 2.6 / 2.7 as pure functions of song time, and the stage-owned lights
// (lamp, manger fill, camp fire, heaven fill, eye light). Near-white light everywhere (SCENE-02): warmth only on the flame, the embers and the dawn band.
import * as THREE from 'three';

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smoother = (x) => { const c = clamp(x); return c * c * c * (c * (c * 6 - 15) + 10); };
const lerp = (a, b, k) => a + (b - a) * k;

/** keys [[t, v], ...]: holds between keys of equal value, smootherstep ramps otherwise */
export function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, va] = keys[i - 1], [b, vb] = keys[i]; return lerp(va, vb, smoother((t - a) / (b - a))); }
  return keys[keys.length - 1][1];
}

// ------------------------------------------------------------------ named light values (section 2.7: ramps on word times)
export const TRACKS = {
  lamp: [[0, 0.6], [22.6, 0.6], [23.6, 0.72], [45.46, 0.72], [48.44, 0.64], [95, 0.6], [100, 0.75], [104.5, 0.75], [106.74, 0.71], [138, 0.71], [142, 0.6]],
  lampGlass: [[0, 0.8], [22.6, 0.8], [23.6, 1.0], [45.46, 1.0], [48.44, 0.9]],
  star: [[0, 0.3], [15.92, 0.3], [17.42, 0.45], [22.6, 0.45], [23.6, 0.6], [48.44, 0.6], [51.5, 0.3], [78, 0.55], [81, 1.0], [124.18, 1.0], [131.14, 0.6], [135.44, 0.4], [142, 0.0]],
  heavenLift: [[0, 0], [59.3, 0], [61.3, 0.45], [63.3, 0.45], [69.18, 0.7], [72.3, 0.8], [75.18, 0.8], [78, 0.8], [81, 0.4], [84, 0]],
  ribbons: [[0, 0], [63.5, 0], [65.5, 1], [69, 1], [75.18, 0.7], [81, 0]],
  sparkles: [[0, 0], [63.3, 0], [66, 1], [78, 1], [82, 0]],
  angelLight: [[0, 0], [59.3, 0], [60.6, 1], [82, 1], [84.6, 0], [135.44, 0], [137, 0.8], [142, 0.3]],
  mangerFill: [[0, 0], [117.26, 0], [118.5, 0.35], [142, 0.35], [149.92, 0.2]],
  halo: [[0, 0.18], [117.26, 0.18], [118.5, 0.25], [135, 0.22]],
  twinkles: [[0, 0], [118, 0], [119, 1], [123, 1], [124, 0]],
  dawn: [[0, 0], [124.18, 0], [126.32, 0.75], [131.14, 1]],
  morning: [[0, 0], [135.44, 0], [140, 1]],
  firstLight: [[0, 0], [131.14, 0], [135.44, 0.3]],
  stars: [[0, 0.95], [124.18, 0.95], [131.14, 0.2], [133, 0]],
  skinLift: [[0, 0.06], [124.18, 0.06], [135.44, 0.03]],
  eye: [[0, 0.28], [104.5, 0.28], [106.74, 0.3], [131.14, 0.3], [135.44, 0.34]],
  hemi: [[0, 0.52], [48.44, 0.52], [51.5, 0.5], [59.3, 0.5], [72.3, 0.58], [78, 0.58], [84, 0.52], [104.5, 0.54], [124.18, 0.54], [131.14, 0.64], [135.44, 0.74], [149.92, 0.7]],
  sun: [[0, 1.35], [48.44, 1.35], [51.5, 1.4], [104.5, 1.4], [106.74, 1.35], [131.14, 1.4], [135.44, 1.45]],
  rim: [[0, 1.0], [48.44, 1.0], [51.5, 1.1], [104.5, 1.1], [106.74, 0.95]],
  fire: [[0, 0.45]],
  exposure: [[0, 1.02], [45.46, 1.02], [48.44, 1.0], [51.5, 1.02], [131.14, 1.02], [133.9, 1.05], [136, 1.03], [142, 1.03], [149.92, 1.0]],
  sat: [[0, 1.12], [124.18, 1.12], [131.14, 1.14], [135.44, 1.16]],
  contrast: [[0, 1.04]],
  vignette: [[0, 0.2], [124.18, 0.2], [131.14, 0.16], [135.44, 0.14], [142, 0.14], [149.92, 0.22]],
  bloom: [[0, 0.18], [104.5, 0.18], [106.74, 0.12]],
  threshold: [[0, 0.9], [104.5, 0.9], [106.74, 0.93]],
  fade: [[0, 0], [148.4, 0], [149.92, 1]],
};
/** a named light value at song time t (0 for an unknown name) */
export function lit(name, t) { const k = TRACKS[name]; return k ? track(k, t) : 0; }

const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp(k)).getHexString();
/** the engine's per-shot light plan at time t: shot.lighting.cine plus grade values. The key direction (sun.pos) is the SHOT's (20-40 deg off the lens, elevation 18-30). */
export function lightingAt(t, { interior = false, horizon = '#8C93D8' } = {}) {
  const d = lit('dawn', t);
  return {
    cine: {
      hemi: { sky: '#E6EBFF', ground: mix('#D2CEE0', '#DCD8E8', d), i: lit('hemi', t) },
      sun: { color: mix(interior ? '#FFFFFF' : '#F4F6FF', '#FFFDF8', d), i: lit('sun', t) },
      rim: { color: '#E4EAFF', i: lit('rim', t) },
      env: 0.26, bg: horizon,
    },
    grade: { temp: 0, highlights: '#ffffff', shadows: '#000000', sat: lit('sat', t), contrast: lit('contrast', t), exposure: lit('exposure', t), vignette: lit('vignette', t) },
    bloom: { strength: lit('bloom', t), threshold: lit('threshold', t) },
    fade: lit('fade', t),
  };
}

/** the stage-owned lights: 3 point lights (lamp, manger fill, fire), 2 non-shadow directionals (heaven fill, eye light). No shadow casters here. */
export function buildLights(G) {
  const point = (name, color, dist, x, y, z) => { const l = new THREE.PointLight(color, 0, dist, 2); l.name = name; l.position.set(x, y, z); l.castShadow = false; G.add(l); return l; };
  const dir = (name, color) => { const l = new THREE.DirectionalLight(color, 0); l.name = name; l.castShadow = false; G.add(l); G.add(l.target); return l; };
  const lamp = point('silent66_lampLight', '#FFF2E4', 2.4, 1.3, 1.7, -2.2);
  const manger = point('silent66_mangerFill', '#F6F8FF', 1.8, -2.05, 0.88, 0.3);
  const fire = point('silent66_fireLight', '#FFF0E2', 1.8, 14, 3.3, -22);
  const heaven = dir('silent66_heavenFill', '#F4F7FF'); heaven.position.set(26, 12, -23); heaven.target.position.set(13.8, 3.8, -22);
  const eye = dir('silent66_eyeLight', '#F6F8FF');
  const fwd = new THREE.Vector3(), upv = new THREE.Vector3();
  function update(t, lantern) {
    if (lantern) { lantern.getWorldPosition(fwd); lamp.position.set(fwd.x - 0.18, Math.max(1.6, fwd.y + 0.45), fwd.z + 0.25); }
    lamp.intensity = lit('lamp', t) * (1 + 0.025 * Math.sin(t * 7.1) + 0.015 * Math.sin(t * 11.3));
    manger.intensity = lit('mangerFill', t);
    fire.intensity = lit('fire', t) * (1 + 0.1 * Math.sin(t * 8.7) + 0.06 * Math.sin(t * 13.1 + 1));
    heaven.intensity = 0.38 * lit('heavenLift', t);
    eye.intensity = lit('eye', t);
  }
  /** call after the camera is solved for the frame: the eye light comes from the lens, 6 deg above it */
  function eyeFrom(camera) {
    camera.getWorldDirection(fwd); upv.set(0, 1, 0).applyQuaternion(camera.quaternion);
    eye.position.copy(camera.position).addScaledVector(upv, 0.32); eye.target.position.copy(camera.position).addScaledVector(fwd, 3); eye.target.updateMatrixWorld();
  }
  return { lamp, manger, fire, heaven, eye, update, eyeFrom };
}
