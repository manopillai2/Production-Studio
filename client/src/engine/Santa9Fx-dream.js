// "Where Is Santa?" V7 (ep 42): the Frost-Frame Dream (PLAN-V7 "Dream frame"). Everything here is a pure function of song time.
//  - overlay: a full-screen quad drawn last (no edit of SceneEngine): frosted cream border with ferns, oval clear centre, gold sparkle line,
//    40 twinkles, a faint warm veil inside the oval. Frost is cream (#F4F1FF, opacity >= 0.82), never dark.
//  - dream sky: lavender -> rose -> gold dome + 2x twinkling stars + aurora ribbons + glitter snow, faded in/out around song time 10.66-14.9.
import * as THREE from 'three';
import { frostTexture } from './Santa9Fx-frost.js';

const { PI, sin, cos, min, max, sqrt } = Math;
const ease = (x) => { const c = max(0, min(1, x)); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / (b - a));
export const DREAM = { grow: [10.2, 11.0], melt: [14.5, 15.3], skyIn: [10.6, 10.8], skyOut: [14.7, 14.9], oval: [0.44, 0.42] };

/** Frost state at song time t: R (oval radius where frost begins; 1.68 = just corners, 1.9 = all clear, 1.0 = the oval), lead (fern reach), on. */
export function frostAt(t) {
  const g = ramp(t, ...DREAM.grow), m = ramp(t, ...DREAM.melt);
  const R = 1.0 + 0.68 * (1 - g) + 0.9 * m + (g >= 1 && m <= 0 ? 0.004 * sin(t * 1.3) : 0);
  const lead = 0.04 + 0.3 * (4 * g * (1 - g) + 4 * m * (1 - m));
  return { R, lead, on: t > DREAM.grow[0] - 0.02 && t < DREAM.melt[1] + 0.02 };
}
export const skyAt = (t) => max(0, min(1, ramp(t, ...DREAM.skyIn) - ramp(t, ...DREAM.skyOut)));

const col = (h) => new THREE.Color(h);
const H = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

const FROST_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D tFern; uniform float uR, uA, uLead, uT, uAsp; uniform vec3 uCream, uGold, uWarm; uniform vec4 uSp[40];
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return (0.5 * vn(p) + 0.25 * vn(p * 2.1) + 0.125 * vn(p * 4.3) + 0.0625 * vn(p * 8.7)) / 0.9375; }
vec4 over(vec4 top, vec4 bot){ float a = top.a + bot.a * (1.0 - top.a); return vec4(a > 1e-4 ? (top.rgb * top.a + bot.rgb * bot.a * (1.0 - top.a)) / a : vec3(0.0), a); }
void main(){
  vec2 uv = vUv; vec2 p = (uv - 0.5) / vec2(0.44, 0.42); float d = length(p);
  float fern = texture2D(tFern, uv).a; float n = fbm(uv * vec2(uAsp, 1.0) * 9.0);
  float e = d - uR + fern * uLead + 0.07 * (n - 0.5);
  float cov = smoothstep(0.0, 0.06, e);
  // warm veil inside the clear oval (temperature +, a touch of exposure)
  float inside = (1.0 - cov) * uA;
  vec4 veil = vec4(uWarm, 0.07 * inside * (0.5 + 0.5 * (1.0 - min(d, 1.0))));
  // frosted body: cream, brighter where the ferns are; alpha never below 0.82
  float lines = fern * smoothstep(-0.02, 0.1, d - uR + 0.3);
  vec3 fc = mix(uCream, vec3(1.0), clamp(lines * 0.85 + (n - 0.5) * 0.3, 0.0, 1.0));
  vec4 frost = vec4(fc, uA * cov * (0.84 + 0.05 * n + 0.07 * fern));
  // gold sparkle line on the inner edge of the frost
  float ring = exp(-pow((d - (uR - 0.016)) / 0.011, 2.0)); float glint = 0.65 + 0.35 * sin(atan(p.y, p.x) * 26.0 + uT * 5.0 + n * 6.0);
  float gl = ring * glint * uA * (1.0 - smoothstep(1.55, 1.8, uR));
  vec4 gold = vec4(uGold, 0.9 * gl);
  // twinkles
  float tw = 0.0;
  for (int i = 0; i < 40; i++) {
    vec4 s = uSp[i]; if (s.w < uR - 0.02) continue;
    vec2 dd = (uv - s.xy) * vec2(uAsp, 1.0); float k = 0.5 + 0.5 * sin(uT * (2.5 + fract(s.x * 7.0) * 2.0) + s.x * 40.0);
    float sz = 0.004 + 0.008 * fract(s.y * 13.0);
    float spark = exp(-dot(dd, dd) / (sz * sz)) + 0.6 * (exp(-abs(dd.x) / (sz * 0.18)) * exp(-abs(dd.y) / (sz * 3.2)) + exp(-abs(dd.y) / (sz * 0.18)) * exp(-abs(dd.x) / (sz * 3.2)));
    tw += spark * (0.25 + 0.75 * k * k) * uA;
  }
  vec4 spk = vec4(mix(vec3(1.0), uGold, 0.5), min(1.0, tw));
  vec4 o = over(spk, over(gold, over(frost, veil)));
  gl_FragColor = o;
  #include <colorspace_fragment>
}`;

const VERT_QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }';

function makeOverlay() {
  const sp = []; let k = 0;
  while (sp.length < 40 && k < 4000) { k++; const x = H(k, 1), y = H(k, 2); const d = Math.hypot((x - 0.5) / 0.44, (y - 0.5) / 0.42); if (d > 1.12 && d < 1.9 && H(k, 3) > 0.15) sp.push(new THREE.Vector4(x, y, H(k, 4), d)); }
  while (sp.length < 40) sp.push(new THREE.Vector4(0, 0, 0, -9));
  const u = { tFern: { value: frostTexture() }, uR: { value: 1.9 }, uA: { value: 0 }, uLead: { value: 0.1 }, uT: { value: 0 }, uAsp: { value: 16 / 9 }, uCream: { value: col('#F4F1FF') }, uGold: { value: col('#FFD98A') }, uWarm: { value: col('#FFC9A0') }, uSp: { value: sp } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT_QUAD, fragmentShader: FROST_FRAG, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); o.frustumCulled = false; o.renderOrder = 10000; o.name = 'dreamFrost'; o.visible = false; return { mesh: o, u };
}

// ---------------- dream sky ----------------
const DOME_VERT = 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const DOME_FRAG = /* glsl */`
varying vec3 vDir; uniform float uO, uT; uniform vec3 uLav, uRose, uGold;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec3 d = normalize(vDir); float y = d.y;
  vec3 c = mix(uGold, uRose, smoothstep(0.0, 0.2, y)); c = mix(c, uLav, smoothstep(0.16, 0.62, y));
  float az = atan(d.z, d.x); float cl = vn(vec2(az * 3.0 + uT * 0.02, y * 9.0)) * smoothstep(0.02, 0.2, y) * (1.0 - smoothstep(0.3, 0.6, y));
  c = mix(c, vec3(1.0, 0.93, 0.9), cl * 0.18);
  gl_FragColor = vec4(c, uO);
  #include <colorspace_fragment>
}`;
const PT_VERT = /* glsl */`
attribute vec4 aS; uniform float uT, uH, uSize, uO; varying float vK; varying float vC;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0); float tw = 0.5 + 0.5 * sin(uT * (1.5 + aS.z * 3.0) + aS.w * 40.0);
  vK = (0.3 + 0.7 * tw * tw) * uO; vC = aS.y;
  gl_PointSize = max(1.0, uSize * (0.55 + 0.9 * tw) * (0.6 + 0.8 * aS.x) * uH * 0.5 * projectionMatrix[1][1] / max(0.1, -mv.z));
  gl_Position = projectionMatrix * mv;
}`;
const PT_FRAG = /* glsl */`
varying float vK; varying float vC;
void main(){
  vec2 q = gl_PointCoord - 0.5; float r = length(q);
  float a = exp(-r * r * 40.0) + 0.5 * (exp(-abs(q.x) * 40.0) * exp(-abs(q.y) * 6.0) + exp(-abs(q.y) * 40.0) * exp(-abs(q.x) * 6.0));
  vec3 c = mix(vec3(1.0, 1.0, 1.0), vec3(1.0, 0.86, 0.55), vC);
  gl_FragColor = vec4(c, min(1.0, a) * vK);
  #include <colorspace_fragment>
}`;
const SNOW_VERT = /* glsl */`
attribute vec4 aS; uniform float uT, uH, uSize, uO; uniform vec3 uCen; varying float vK; varying float vC;
void main(){
  float fall = fract(aS.x + uT * (0.05 + 0.04 * aS.y));
  vec3 p = uCen + vec3(-5.0 + 10.0 * aS.z + 0.15 * sin(uT * 0.7 + aS.w * 50.0), -2.5 + 5.5 * (1.0 - fall), -3.5 + 7.0 * aS.w + 0.1 * cos(uT * 0.5 + aS.z * 50.0));
  vec4 mv = viewMatrix * vec4(p, 1.0); float tw = 0.5 + 0.5 * sin(uT * 9.0 + aS.z * 90.0);
  float near = smoothstep(0.7, 1.6, -mv.z);
  vK = (0.35 + 0.65 * tw * tw * tw) * uO * near * smoothstep(0.0, 0.08, fall) * smoothstep(1.0, 0.9, fall); vC = aS.y;
  gl_PointSize = max(1.0, uSize * (0.6 + 0.8 * aS.w) * (0.5 + 0.8 * tw) * uH * 0.5 * projectionMatrix[1][1] / max(0.1, -mv.z));
  gl_Position = projectionMatrix * mv;
}`;
const AUR_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const AUR_FRAG = /* glsl */`
varying vec2 vUv; uniform float uT, uO; uniform vec3 uCol; uniform float uPh;
void main(){
  float sh = 0.7 + 0.3 * sin(vUv.x * 40.0 + uT * 0.9 + uPh) * sin(vUv.x * 13.0 - uT * 0.5);
  float a = uO * 0.35 * pow(1.0 - vUv.y, 1.3) * smoothstep(0.0, 0.12, vUv.y) * sh * smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
  gl_FragColor = vec4(mix(uCol, vec3(0.8, 0.7, 1.0), vUv.y * 0.6), a);
  #include <colorspace_fragment>
}`;

function seeds(n, off) { const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) a[i * 4 + k] = H(i + off, k + 1); return a; }

function makeSky(stage) {
  const g = new THREE.Group(); g.name = 'dreamSky'; g.visible = false;
  const u = { uO: { value: 0 }, uT: { value: 0 }, uLav: { value: col('#B9A7E8') }, uRose: { value: col('#F4B6C8') }, uGold: { value: col('#FFD98A') } };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(45.2, 48, 28), new THREE.ShaderMaterial({ uniforms: u, vertexShader: DOME_VERT, fragmentShader: DOME_FRAG, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  dome.renderOrder = -1; dome.frustumCulled = false; g.add(dome);
  const common = { uT: u.uT, uO: u.uO, uH: { value: 540 } };
  // stars: twice the 420 of the real night sky, twinkling
  const N = 840; const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = H(i, 11) * PI * 2, el = 0.06 + 1.2 * H(i, 12) ** 0.8; pos.set([cos(a) * cos(el) * 43.5, sin(el) * 43.5, sin(a) * cos(el) * 43.5], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('aS', new THREE.BufferAttribute(seeds(N, 100), 4));
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: { ...common, uSize: { value: 0.5 } }, vertexShader: PT_VERT, fragmentShader: PT_FRAG, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
  stars.frustumCulled = false; stars.renderOrder = 1; g.add(stars);
  // aurora ribbons (alpha 0.35)
  const mkRibbon = (base, amp, hgt, ph, hue) => {
    const NS = 96; const P = [], UV = [], I = [];
    for (let i = 0; i <= NS; i++) { const a = (i / NS) * PI * 2; for (let j = 0; j <= 1; j++) { const el = base + amp * sin(a * 3 + ph) + 0.05 * sin(a * 7 + ph * 2) + j * hgt * (0.8 + 0.2 * sin(a * 5 + ph)); P.push(cos(a) * cos(el) * 41, sin(el) * 41, sin(a) * cos(el) * 41); UV.push(i / NS, j); } }
    for (let i = 0; i < NS; i++) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); geo.setIndex(I);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uT: u.uT, uO: u.uO, uCol: { value: col(hue) }, uPh: { value: ph } }, vertexShader: AUR_VERT, fragmentShader: AUR_FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
    m.frustumCulled = false; m.renderOrder = 0; return m;
  };
  g.add(mkRibbon(0.42, 0.07, 0.32, 0.0, '#7FE0C4'), mkRibbon(0.62, 0.05, 0.24, 2.1, '#9CF0D8'));
  // glitter snow around the camera
  const NF = 300; const fp = new Float32Array(NF * 3); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('aS', new THREE.BufferAttribute(seeds(NF, 900), 4));
  const snowU = { uT: u.uT, uO: u.uO, uH: common.uH, uSize: { value: 0.045 }, uCen: { value: new THREE.Vector3() } };
  const snow = new THREE.Points(fg, new THREE.ShaderMaterial({ uniforms: snowU, vertexShader: SNOW_VERT, fragmentShader: PT_FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
  snow.frustumCulled = false; snow.renderOrder = 2; g.add(snow);
  // a soft rose-lavender fill light so the cast stays readable against the bright dream sky (intensity 0 outside the dream)
  const fill = new THREE.HemisphereLight(col('#D9CCFF'), col('#F7B8C8'), 0); fill.name = 'dreamFill'; g.add(fill);
  void stage; return { group: g, u, snowU, fill };
}

/** Install the overlay and the dream sky on the stage. Returns { update(t, camera), overlay, sky }. */
export function installDream(stage) {
  const ov = makeOverlay(); const sky = makeSky(stage);
  stage.group.add(sky.group, ov.mesh);
  // the real night sky's moon (and its halo) would sit on top of the dream dome: hidden only while the dream sky is up
  const MOON = new THREE.Vector3(-28.4, 11.5, -15.6); const moon = []; stage.set?.group?.traverse?.((o) => { if (o.position && o.position.distanceTo(MOON) < 0.6 && (o.isMesh || o.isSprite)) moon.push([o, o.visible]); });
  const v2 = new THREE.Vector2(); const fwd = new THREE.Vector3();
  return {
    overlay: ov, sky, moon,
    update(t, camera) {
      const f = frostAt(t); const s = skyAt(t);
      ov.mesh.visible = f.on; if (f.on) { ov.u.uR.value = f.R; ov.u.uLead.value = f.lead; ov.u.uA.value = 1; ov.u.uT.value = t; ov.u.uAsp.value = camera?.aspect || 16 / 9; }
      sky.group.visible = s > 0.001;
      if (sky.group.visible) {
        sky.u.uO.value = s; sky.u.uT.value = t; sky.fill.intensity = 0.55 * s;
        const rr = stage.renderer; if (rr) { rr.getDrawingBufferSize(v2); sky.u.uO.value = s; sky.group.traverse((o) => { if (o.material?.uniforms?.uH) o.material.uniforms.uH.value = v2.y; }); }
        if (camera) { camera.getWorldDirection(fwd); sky.snowU.uCen.value.copy(camera.position).addScaledVector(fwd, 4.5); }
      }
      for (const [o, vis] of moon) o.visible = vis && s < 0.5;
    },
  };
}
void sqrt; void cos;
