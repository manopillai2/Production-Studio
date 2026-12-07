// Facial expressions for characters whose face is only painted on (no face bones, no blend shapes): eyelids, brows,
// mouth, tears and blush are drawn by the material's shader, positioned in the mesh's own rest coordinates, so they stay
// on the face while the body moves. Where the features are on each character is given in playground.json ("face").
import * as THREE from 'three';

// What each expression changes. lidL/lidR: upper lids (1 = shut), low: lower lids, smile: -1 frown .. 1 smile,
// open: mouth open, wide: mouth width, browY: both brows up/down (m), browIn: inner ends up (+, sad) or down (-, angry).
const FACES = {
  neutral: {},
  happy: { smile: 1, low: 0.3, browY: 0.006, mouth: 1, brow: 1, open: 0.25 },
  laugh: { smile: 1, open: 1, wide: 1.15, low: 0.55, lidL: 0.25, lidR: 0.25, browY: 0.01, mouth: 1, brow: 1 },
  sad: { smile: -1, browIn: 0.018, browY: -0.002, lidL: 0.3, lidR: 0.3, mouth: 1, brow: 1, gazeY: -0.006, gaze: 1 },
  cry: { smile: -1, open: 0.55, browIn: 0.022, lidL: 0.55, lidR: 0.55, low: 0.3, mouth: 1, brow: 1, tears: 1 },
  angry: { smile: -0.7, browIn: -0.022, browY: -0.008, lidL: 0.28, lidR: 0.28, mouth: 1, brow: 1, wide: 0.85 },
  surprised: { smile: 0, open: 1, wide: 0.45, browY: 0.022, mouth: 1, brow: 1 },
  scared: { smile: -0.5, open: 0.7, wide: 0.7, browY: 0.012, browIn: 0.016, mouth: 1, brow: 1, gaze: 1, gazeX: 0.006 },
  sleepy: { lidL: 0.68, lidR: 0.68, browY: -0.004, brow: 1, mouth: 1, smile: 0.1, wide: 0.7 },
  closed: { lidL: 1, lidR: 1 },
  wink: { lidR: 1, smile: 1, mouth: 1, open: 0.2 },
  silly: { smile: 1, open: 0.5, tongue: 1, mouth: 1, lidL: 1, browY: 0.012, brow: 1 },
  shy: { blush: 1, smile: 0.6, mouth: 1, wide: 0.75, gaze: 1, gazeY: -0.007, gazeX: -0.007, lidL: 0.2, lidR: 0.2 },
  think: { gaze: 1, gazeX: 0.008, gazeY: 0.008, browY: 0.008, browIn: 0.006, brow: 1, mouth: 1, smile: -0.15, wide: 0.6 },
  lookLeft: { gaze: 1, gazeX: -0.011 }, lookRight: { gaze: 1, gazeX: 0.011 }, lookUp: { gaze: 1, gazeY: 0.01 }, lookDown: { gaze: 1, gazeY: -0.01 },
  talk: { mouth: 1, smile: 0.4, talk: 1 },
  sing: { mouth: 1, smile: 0.6, talk: 2, browY: 0.01, brow: 1 },
  chew: { mouth: 1, smile: 0.3, talk: 3 },
};
export const FACE_LIST = [
  ['neutral', '😐', 'Normal'], ['happy', '🙂', 'Smile'], ['laugh', '😄', 'Laugh'], ['sad', '🙁', 'Sad'], ['cry', '😢', 'Cry'], ['angry', '😠', 'Angry'], ['surprised', '😮', 'Surprised'],
  ['scared', '😨', 'Scared'], ['sleepy', '😪', 'Sleepy'], ['closed', '😌', 'Eyes shut'], ['wink', '😉', 'Wink'], ['silly', '😝', 'Silly'], ['shy', '😊', 'Shy'], ['think', '🤔', 'Think'],
  ['talk', '🗣️', 'Talk'], ['sing', '🎤', 'Sing'], ['blink', '👁️', 'Blink'], ['lookLeft', '⬅️', 'Eyes left'], ['lookRight', '➡️', 'Eyes right'], ['lookUp', '⬆️', 'Eyes up'], ['lookDown', '⬇️', 'Eyes down'],
];

const KEYS = ['lidL', 'lidR', 'low', 'smile', 'open', 'wide', 'browY', 'browIn', 'gazeX', 'gazeY', 'tears', 'blush', 'tongue', 'mouth', 'brow', 'gaze'];
const U = (k) => `u${k[0].toUpperCase()}${k.slice(1)}`;

const HEAD = /* glsl */`
varying vec3 vRest; varying vec3 vRestN;
uniform float ${KEYS.map(U).join(', ')}, uTime, uZMin, uPupil, uHasMouth, uHasBrow;
uniform vec4 uEyeL, uEyeR;
uniform vec2 uMouthAt; uniform float uMouthW;
uniform vec2 uBrowL[3], uBrowR[3];
uniform vec3 uSkin, uLidCol, uLidColR, uBrowCol;
float segD(vec2 p, vec2 a, vec2 b){ vec2 ab=b-a; return length(p-a-ab*clamp(dot(p-a,ab)/max(dot(ab,ab),1e-9),0.,1.)); }
float soft(float d){ return 1.0 - smoothstep(0.8, 1.0, d); }
vec3 eye(vec3 c, vec2 p, vec4 e, float lid, vec3 lidCol, float side){
  vec2 d = (p - e.xy) / (e.zw * 1.12);
  if (dot(d,d) >= 1.0) return c;
  if (uGaze > 0.01 && length((p - e.xy)/e.zw) < 0.9) {
    vec3 g = vec3(0.86, 0.85, 0.84);
    vec2 pc = e.xy + vec2(uGazeX, uGazeY);
    float r = length(p - pc);
    if (r < uPupil) g = vec3(0.004, 0.005, 0.012);
    if (length(p - pc - vec2(-0.3, 0.35)*uPupil) < uPupil*0.22) g = vec3(0.9);
    c = mix(c, g, uGaze);
  }
  float k = max(0.0, 1.0 - d.x*d.x);
  vec3 line = uBrowCol * 0.8;
  if (lid > 0.9) {
    c = lidCol;
    if (abs(p.y - (e.y - e.w*0.05 - k*e.w*0.3)) < e.w*0.09) c = line;
  } else {
    if (lid > 0.02) {
      float edge = e.y + e.w*1.15 - lid*e.w*1.9 + (k - 0.6)*e.w*0.2 + (uBrowIn/0.022)*side*d.x*e.w*0.4; // inner end up = sad, down = angry
      if (p.y > edge) c = lidCol;
      if (abs(p.y - edge) < e.w*0.07) c = line;
    }
    if (uLow > 0.02) {
      float edge = e.y - e.w*1.15 + uLow*e.w*(0.55 + 0.55*k);
      if (p.y < edge) c = lidCol;
      if (abs(p.y - edge) < e.w*0.05) c = line;
    }
  }
  return c;
}
vec3 brow(vec3 c, vec2 p, vec2 outer, vec2 mid, vec2 inner){
  float was = min(segD(p, outer, mid), segD(p, mid, inner));
  c = mix(c, uSkin, uBrow * soft(was / 0.014));
  vec2 o2 = outer + vec2(0.0, uBrowY - uBrowIn*0.35), m2 = mid + vec2(0.0, uBrowY + uBrowIn*0.2), i2 = inner + vec2(0.0, uBrowY + uBrowIn);
  float now = min(segD(p, o2, m2), segD(p, m2, i2));
  return mix(c, uBrowCol, uBrow * (1.0 - smoothstep(0.0052, 0.0068, now)));
}
vec3 face(vec3 c){
  if (vRest.z < uZMin || normalize(vRestN).z < 0.1) return c;
  vec2 p = vRest.xy;
  if (uHasBrow > 0.5 && uBrow > 0.01) { c = brow(c, p, uBrowL[0], uBrowL[1], uBrowL[2]); c = brow(c, p, uBrowR[0], uBrowR[1], uBrowR[2]); }
  c = eye(c, p, uEyeL, uLidL, uLidCol, 1.0);
  c = eye(c, p, uEyeR, uLidR, uLidColR, -1.0);
  if (uHasMouth > 0.5) {
    if (uBlush > 0.01) {
      float b = min(length((p - vec2(uEyeL.x - 0.025, uMouthAt.y + 0.035))/vec2(0.032,0.022)), length((p - vec2(uEyeR.x + 0.025, uMouthAt.y + 0.035))/vec2(0.032,0.022)));
      c = mix(c, vec3(0.8, 0.12, 0.14), uBlush * 0.55 * (1.0 - smoothstep(0.3, 1.0, b)));
    }
    if (uMouth > 0.01) {
      vec2 m = p - uMouthAt;
      c = mix(c, uSkin, uMouth * (1.0 - smoothstep(0.75, 1.0, length((m - vec2(0.0, 0.003))/vec2(uMouthW*1.3, 0.03)))));
      float w = uMouthW * uWide, u = m.x / w;
      if (abs(u) <= 1.0) {
        float k = 1.0 - u*u, mid = uSmile*0.02*(u*u - 0.4);
        float top = mid + uOpen*0.009*k, bot = mid - uOpen*0.036*k;
        vec3 inside = vec3(0.09, 0.008, 0.012), lip = vec3(0.23, 0.035, 0.03);
        if (uOpen > 0.05 && m.y < top && m.y > bot) {
          vec3 f = inside;
          if (m.y < bot + (top - bot)*0.38 && abs(u) < 0.75) f = vec3(0.62, 0.1, 0.12);
          if (m.y > top - min(0.008, (top-bot)*0.3) && uWide > 0.8) f = vec3(0.82);
          c = mix(c, f, uMouth);
        }
        float t = 0.0022 + 0.0014*k;
        if (min(abs(m.y - top), abs(m.y - bot)) < t) c = mix(c, lip, uMouth);
        if (uTongue > 0.01) {
          vec2 q = (m - vec2(w*0.15, bot - 0.004)) / vec2(0.018, 0.022);
          if (length(q) < 1.0 && m.y < mid - uOpen*0.012) c = mix(c, abs(q.x) < 0.08 ? vec3(0.5, 0.07, 0.1) : vec3(0.72, 0.13, 0.16), uTongue);
        }
      }
    }
    if (uTears > 0.01) {
      for (int i = 0; i < 4; i++) {
        vec4 e = i < 2 ? uEyeL : uEyeR;
        float f = fract(uTime*0.75 + float(i)*0.5);
        vec2 q = (p - vec2(e.x + (i < 2 ? -0.008 : 0.008), e.y - e.w - f*0.085)) / vec2(0.0075, 0.0125);
        if (length(q) < 1.0) c = mix(c, length(q - vec2(-0.3, 0.3)) < 0.3 ? vec3(0.9, 0.97, 1.0) : vec3(0.18, 0.5, 0.85), uTears * (1.0 - f*0.5));
      }
    }
  }
  return c;
}
`;

/** Give a model a face that can be changed. `spec` is the character's "face" entry. Returns { set, blink, update }. */
export function addFace(model, spec) {
  if (!spec) return null;
  const v2 = (a) => new THREE.Vector2(a[0], a[1]);
  const flat = [[0, 0], [0, 0], [0, 0]];
  const uniforms = {
    ...Object.fromEntries(KEYS.map((k) => [U(k), { value: k === 'wide' ? 1 : 0 }])),
    uTime: { value: 0 }, uZMin: { value: spec.zMin }, uPupil: { value: spec.pupil || 0.02 },
    uHasMouth: { value: spec.mouth ? 1 : 0 }, uHasBrow: { value: spec.browL ? 1 : 0 },
    uEyeL: { value: new THREE.Vector4(...spec.eyeL) }, uEyeR: { value: new THREE.Vector4(...spec.eyeR) },
    uMouthAt: { value: v2(spec.mouth?.at || [0, 0]) }, uMouthW: { value: spec.mouth?.w || 0.04 },
    uBrowL: { value: (spec.browL || flat).map(v2) }, uBrowR: { value: (spec.browR || flat).map(v2) },
    uSkin: { value: new THREE.Color(spec.skin || '#ffffff') }, uLidCol: { value: new THREE.Color(spec.lid) }, uLidColR: { value: new THREE.Color(spec.lidR || spec.lid) }, uBrowCol: { value: new THREE.Color(spec.line || '#3a1013') },
  };
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.material = o.material.clone(); // the loaded file is shared with the other viewers
    o.material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying vec3 vRestN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position; vRestN = normal;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`)
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = face(diffuseColor.rgb);');
    };
    o.material.customProgramCacheKey = () => 'playground-face';
  });

  const state = { name: 'neutral', until: 0, t: 0, nextBlink: 2, blinkT: -1 };
  const now = Object.fromEntries(KEYS.map((k) => [k, k === 'wide' ? 1 : 0]));
  return {
    /** Keep an expression (seconds = 0), or show it for a while and go back to normal. */
    set(name, seconds = 0) {
      if (name === 'blink') { state.blinkT = 0; return true; }
      if (!FACES[name] || (spec.only && !spec.only.includes(name))) return false;
      state.name = name; state.until = seconds ? state.t + seconds : 0; return true;
    },
    get name() { return state.name; },
    update(dt) {
      state.t += dt;
      if (state.until && state.t > state.until) { state.name = 'neutral'; state.until = 0; }
      const f = FACES[state.name];
      const target = Object.fromEntries(KEYS.map((k) => [k, f[k] ?? (k === 'wide' ? 1 : 0)]));
      if (f.talk === 1) target.open = Math.max(0, Math.sin(state.t * 11)) * 0.5 + Math.max(0, Math.sin(state.t * 4.3)) * 0.25; // chatter
      if (f.talk === 2) { target.open = 0.35 + 0.6 * Math.abs(Math.sin(state.t * 3.6)); target.wide = 0.6 + 0.45 * Math.abs(Math.sin(state.t * 1.9)); } // long vowels
      if (f.talk === 3) target.open = Math.max(0, Math.sin(state.t * 9)) * 0.18;
      const k = Math.min(1, dt * (f.talk ? 22 : 10));
      for (const key of KEYS) now[key] += (target[key] - now[key]) * k;
      // a quick blink now and then keeps the face alive
      if (state.blinkT < 0 && state.t > state.nextBlink) state.blinkT = 0;
      let shut = 0;
      if (state.blinkT >= 0) {
        state.blinkT += dt; shut = Math.max(0, 1 - Math.abs(state.blinkT - 0.1) / 0.1);
        if (state.blinkT > 0.2) { state.blinkT = -1; state.nextBlink = state.t + 2 + Math.random() * 3; }
      }
      for (const key of KEYS) uniforms[U(key)].value = now[key];
      uniforms.uLidL.value = Math.max(now.lidL, shut); uniforms.uLidR.value = Math.max(now.lidR, shut);
      uniforms.uTime.value = state.t;
    },
  };
}
