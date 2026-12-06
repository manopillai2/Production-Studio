// Cinematic layer (Project 07, the two film-style versions). Everything is OPT-IN per shot, so earlier projects render
// exactly as before:
//  - shot.camera.keys      a keyframed camera that always frames the listed points (exact fit, caption space kept free)
//  - shot.lighting.cine    key / fill / rim light for the shot; shot.lighting.grade: colour grade, bloom, vignette
//  - setting.equipment     light shafts, dust motes, a spotlight, sparkles
// All of it is a pure function of shot time, so the preview and the export are identical.
import * as THREE from 'three';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => { const c = clamp01(x); return c * c * c * (c * (c * 6 - 15) + 10); }; // smootherstep: no jolt at either end
const rnd = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/** The value of a key list [{t, ...}] at time u: the two keys around u and the eased blend between them. */
export function span(keys, u) {
  if (u <= keys[0].t) return [keys[0], keys[0], 0];
  for (let i = 1; i < keys.length; i++) if (u < keys[i].t) return [keys[i - 1], keys[i], smooth((u - keys[i - 1].t) / (keys[i].t - keys[i - 1].t))];
  const last = keys[keys.length - 1]; return [last, last, 0];
}

/** A point reference: [x,y,z] in the shot, or {a: actor index, h: share of its height, d: [x,y,z] offset}. */
export function refPoint(g, ref) {
  if (Array.isArray(ref)) return new THREE.Vector3(...ref).applyMatrix4(g.group.matrixWorld);
  const a = g.actors[ref.a]; if (!a) return new THREE.Vector3();
  const p = a.holder.getWorldPosition(new THREE.Vector3()); p.y += a.h0 * a.holder.scale.y * (ref.h ?? 0.6);
  if (ref.d) p.add(new THREE.Vector3(...ref.d));
  return p;
}

/**
 * Keyframed camera: each key says what must be in the picture (fit: points), from which side (yaw, elev) and how much
 * room to leave. The distance is solved exactly, so nothing listed is ever cut off.
 *   key: {t, fit: [refs], look?: ref, yaw, elev, zoom (×distance), fov, top, bottom, side (free share of the half frame)}
 */
export function cineCamera(cam, g, c, u) {
  if (c.path6?.length) { // opt-in (episode 40): explicit eye / look / fov keys, eased; no room clamp
    const [a, b, w] = span(c.path6, u); const L = (x, y) => x + (y - x) * w; const eye = new THREE.Vector3(L(a.eye[0], b.eye[0]), L(a.eye[1], b.eye[1]), L(a.eye[2], b.eye[2])); const look = new THREE.Vector3(L(a.look[0], b.look[0]), L(a.look[1], b.look[1]), L(a.look[2], b.look[2]));
    cam.fov = L(a.fov ?? 36, b.fov ?? 36); cam.updateProjectionMatrix(); cam.position.copy(eye); cam.lookAt(look); cam.updateMatrixWorld(true); return { look, d: eye.distanceTo(look) };
  }
  const solve = (k) => {
    const pts = (k.fit || [[0, 1, 0]]).map((r) => refPoint(g, r));
    const box = new THREE.Box3().setFromPoints(pts);
    const look = k.look ? refPoint(g, k.look) : box.getCenter(new THREE.Vector3());
    const yaw = k.yaw ?? 0, elev = k.elev ?? 0.08, fov = k.fov ?? 34;
    const back = new THREE.Vector3(Math.sin(yaw) * Math.cos(elev), Math.sin(elev), Math.cos(yaw) * Math.cos(elev));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)); const up = back.clone().cross(right);
    const tv = Math.tan((fov * Math.PI) / 360), th = tv * (cam.aspect || 16 / 9);
    const top = k.top ?? 0.12, bottom = k.bottom ?? 0.3, side = k.side ?? 0.1; // the bottom keeps room for the lyric captions
    let d = k.min ?? 1.2;
    for (const p of pts) { const r = p.clone().sub(look); const x = r.dot(right), y = r.dot(up), z = r.dot(back);
      d = Math.max(d, z + Math.abs(x) / (th * (1 - side)), z + Math.abs(y) / (tv * (1 - (y > 0 ? top : bottom)))); }
    return { look, yaw, elev, fov, d: d * (k.zoom ?? 1) };
  };
  const [a, b, w] = span(c.keys, u); const A = solve(a), B = b === a ? A : solve(b);
  const L = (x, y) => x + (y - x) * w;
  const look = A.look.lerp(B.look.clone(), w); const yaw = L(A.yaw, B.yaw), elev = L(A.elev, B.elev), fov = L(A.fov, B.fov);
  const d = Math.exp(L(Math.log(A.d), Math.log(B.d)));
  const pos = new THREE.Vector3(look.x + Math.sin(yaw) * Math.cos(elev) * d, look.y + Math.sin(elev) * d, look.z + Math.cos(yaw) * Math.cos(elev) * d);
  // a gentle hand-held float: slow, tiny, never shaky
  const f = Number(c.float ?? 0) * d * 0.004;
  pos.x += f * (Math.sin(u * 0.9) + 0.5 * Math.sin(u * 1.7 + 1)); pos.y += f * 0.7 * (Math.sin(u * 1.1 + 2) + 0.4 * Math.sin(u * 2.1));
  if (!c.free) { pos.x = Math.max(-4.05, Math.min(4.05, pos.x)); pos.y = Math.max(0.12, pos.y); } // inside the room (camera.free: no clamp)
  cam.fov = fov; cam.updateProjectionMatrix(); cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld(true);
  return { look, d };
}

// ================================================================= post-processing: bloom, colour grade, vignette
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export const GRADE_DEFAULT = { exposure: 1, sat: 1.06, contrast: 1.04, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: 0.22, bloom: 0.35, threshold: 0.82, soft: 0 };

export class CinePost {
  constructor() {
    this.scene = new THREE.Scene(); this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.scene.add(this.quad);
    const base = { depthTest: false, depthWrite: false, toneMapped: false, vertexShader: VERT };
    // 13-tap downsample; the first level keeps only what is brighter than the threshold (soft knee)
    this.down = new THREE.ShaderMaterial({ ...base, uniforms: { tex: { value: null }, texel: { value: new THREE.Vector2() }, threshold: { value: 0 } },
      fragmentShader: `uniform sampler2D tex; uniform vec2 texel; uniform float threshold; varying vec2 vUv;
        vec3 s(float x, float y){ return texture2D(tex, vUv + vec2(x, y) * texel).rgb; }
        void main(){ vec3 c = s(0.,0.)*0.25 + (s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*0.125 + (s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*0.0625;
          if (threshold > 0.0) { float l = max(c.r, max(c.g, c.b)); float k = clamp(l - threshold + 0.2, 0.0, 0.4); k = k * k / 0.8; c *= max(k, l - threshold) / max(l, 1e-4); c = min(c, vec3(4.0)); }
          gl_FragColor = vec4(c, 1.0); }` });
    this.final = new THREE.ShaderMaterial({ ...base, uniforms: { tColor: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, b4: { value: null }, bloom: { value: 0 }, exposure: { value: 1 }, sat: { value: 1 }, contrast: { value: 1 }, temp: { value: 0 }, shadows: { value: new THREE.Color() }, highlights: { value: new THREE.Color() }, vignette: { value: 0 }, soft: { value: 0 }, toScreen: { value: 1 }, ss: { value: 1 }, outTexel: { value: new THREE.Vector2() }, shaft: { value: 0 }, shaftUv: { value: new THREE.Vector2(0.5, 0.5) }, shaftColor: { value: new THREE.Color('#ffd9a0') } },
      fragmentShader: `uniform sampler2D tColor, b1, b2, b3, b4; uniform float bloom, exposure, sat, contrast, temp, vignette, soft, toScreen, ss, shaft; uniform vec2 outTexel, shaftUv; uniform vec3 shadows, highlights, shaftColor; varying vec2 vUv;
        vec3 src(vec2 uv){ if (ss < 1.01) return texture2D(tColor, uv).rgb; vec2 o = outTexel * 0.25; return (texture2D(tColor, uv + vec2(-o.x, -o.y)).rgb + texture2D(tColor, uv + vec2(o.x, -o.y)).rgb + texture2D(tColor, uv + vec2(-o.x, o.y)).rgb + texture2D(tColor, uv + vec2(o.x, o.y)).rgb) * 0.25; }
        vec3 neutral(vec3 c){ float start = 0.76; float x = min(c.r, min(c.g, c.b)); float off = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= off;
          float peak = max(c.r, max(c.g, c.b)); if (peak < start) return c; float d = 1.0 - start; float np = 1.0 - d * d / (peak + d - start); c *= np / peak;
          float g = 1.0 - 1.0 / (0.15 * (peak - np) + 1.0); return mix(c, vec3(np), g); }
        void main(){
          vec3 c = src(vUv);
          vec3 glow = texture2D(b1, vUv).rgb * 0.35 + texture2D(b2, vUv).rgb * 0.3 + texture2D(b3, vUv).rgb * 0.22 + texture2D(b4, vUv).rgb * 0.18;
          if (soft > 0.0) c = mix(c, texture2D(b1, vUv).rgb * 0.0 + c, 0.0);
          if (shaft > 0.0) { vec2 d = (shaftUv - vUv) / 28.0; vec2 p = vUv; vec3 acc = vec3(0.0); float w = 1.0; for (int i = 0; i < 28; i++) { p += d; acc += texture2D(b1, p).rgb * w; w *= 0.955; } glow += acc * (shaft / 12.0) * shaftColor; } // light shafts: radial smear of the bright parts toward the light
          c = (c + glow * bloom) * exposure;
          c *= vec3(1.0 + 0.10 * temp, 1.0 + 0.01 * temp, 1.0 - 0.12 * temp);   // warmer (+) or cooler (-)
          c = neutral(c);
          c = pow(max(c, 0.0), vec3(1.0 / 2.2));                                   // grade in display space
          float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
          c += shadows * (1.0 - smoothstep(0.0, 0.6, l)) * 0.22;                     // tinted shadows
          c *= mix(vec3(1.0), highlights, smoothstep(0.35, 1.0, l));                 // tinted highlights
          l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, sat);
          c = mix(c, c * c * (3.0 - 2.0 * c), (contrast - 1.0) * 2.0);
          vec2 q = vUv - 0.5; float v = smoothstep(0.28, 0.82, length(q * vec2(1.0, 0.82))); c *= 1.0 - vignette * v;
          c = clamp(c, 0.0, 1.0);
          c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0; // dither: no banding in soft light
          if (toScreen < 0.5) c = pow(c, vec3(2.2));                                // a render target encodes to sRGB itself
          gl_FragColor = vec4(c, 1.0); }` });
    this.size = '';
  }
  targets(w, h) {
    const key = `${w}x${h}`; if (key === this.size) return; this.dispose(); this.size = key;
    this.hdr = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
    this.levels = [2, 4, 8, 16].map((s) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w / s)), Math.max(1, Math.round(h / s)), { type: THREE.HalfFloatType }));
  }
  dispose() { this.hdr?.dispose(); this.levels?.forEach((l) => l.dispose()); this.size = ''; }
  /** src: linear HDR texture of the scene → graded picture in `target` (null = screen). */
  render(renderer, src, target, grade) {
    const G = { ...GRADE_DEFAULT, ...(grade || {}) };
    let prev = src, pw = this.hdr.width, ph = this.hdr.height;
    this.levels.forEach((lv, i) => { const U = this.down.uniforms; U.tex.value = prev; U.texel.value.set(1 / pw, 1 / ph); U.threshold.value = i === 0 ? G.threshold : 0;
      this.quad.material = this.down; renderer.setRenderTarget(lv); renderer.render(this.scene, this.camera); prev = lv.texture; pw = lv.width; ph = lv.height; });
    const U = this.final.uniforms; U.tColor.value = src; U.b1.value = this.levels[0].texture; U.b2.value = this.levels[1].texture; U.b3.value = this.levels[2].texture; U.b4.value = this.levels[3].texture;
    for (const k of ['bloom', 'exposure', 'sat', 'contrast', 'temp', 'vignette', 'soft']) U[k].value = G[k];
    U.ss.value = G.ss || 1; U.outTexel.value.set(1 / (G.outW || this.hdr.width), 1 / (G.outH || this.hdr.height));
    U.shaft.value = G.shaft || 0; if (G.shaftUv) U.shaftUv.value.set(G.shaftUv[0], G.shaftUv[1]); if (G.shaftColor) U.shaftColor.value.set(G.shaftColor);
    U.shadows.value.set(G.shadows).convertLinearToSRGB(); U.highlights.value.set(G.highlights).convertLinearToSRGB(); U.toScreen.value = target ? 0 : 1;
    this.quad.material = this.final; renderer.setRenderTarget(target); renderer.render(this.scene, this.camera);
  }
}

// ================================================================= light effects built as scene items
export const CINE_ITEMS = ['sunbeam', 'motes', 'spotlight', 'sparkles'];
const light = (o) => { o.traverse((m) => { m.userData.noCast = true; m.userData.noCollide = true; if (m.isMesh || m.isPoints || m.isSprite) { m.castShadow = false; } }); return o; };
let dotTex = null, starTex = null;
const radial = (draw) => { const c = document.createElement('canvas'); c.width = c.height = 128; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const dot = () => (dotTex ||= radial((g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
const starShape = () => (starTex ||= radial((g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 60); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2; const rr = i % 2 ? 12 : 62; g.lineTo(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); } g.closePath(); g.fill(); }));
const additive = (extra) => ({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, ...extra });
/** on/off windows [[from, to], …] (seconds in the shot) → strength 0..1 with soft edges. */
const windowed = (on, u, fade = 0.35) => (on ? Math.max(0, ...on.map(([a, b = 1e9]) => smooth((u - a) / fade) * smooth((b - u) / fade + 1))) : 1);

/** Soft shaft of light between two points (a window to the floor, a lamp to an object). */
function shaft(from, to, r0, r1, color) {
  const dir = new THREE.Vector3().subVectors(to, from); const len = dir.length();
  const geo = new THREE.CylinderGeometry(r0, r1, len, 40, 1, true);
  const mat = new THREE.ShaderMaterial(additive({ side: THREE.DoubleSide, uniforms: { color: { value: new THREE.Color(color) }, opacity: { value: 0 }, time: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
    // brightest through the middle, nothing at the silhouette and at both ends, with slow soft streaks
    fragmentShader: 'uniform vec3 color; uniform float opacity; uniform float time; varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.2); float e = smoothstep(0.0, 0.28, vUv.y) * smoothstep(0.0, 0.12, 1.0 - vUv.y); float s = 0.82 + 0.18 * sin(vUv.x * 62.83 + sin(vUv.x * 25.1 + time * 0.25) * 2.0); gl_FragColor = vec4(color * f * e * s * opacity, 1.0); }' }));
  const m = new THREE.Mesh(geo, mat); m.position.copy(from).addScaledVector(dir, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize()); m.renderOrder = 5; return m;
}
function pool(r, color) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial(additive({ map: dot(), color, opacity: 0 }))); m.rotation.x = -Math.PI / 2; m.renderOrder = 4; return m; }
function particles(n, size, color, tex) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial(additive({ size, map: tex, vertexColors: true, sizeAttenuation: true, color }))); p.frustumCulled = false; p.renderOrder = 6; return p;
}

const BUILD = {
  /** {from: [x,y,z], to: [x,y,z], r0, r1, color, opacity, patch: radius} — a window's sunlight (or moonlight). */
  sunbeam(p) {
    const g = new THREE.Group(); const from = new THREE.Vector3(...p.from), to = new THREE.Vector3(...p.to);
    const s = shaft(from, to, p.r0 ?? 0.45, p.r1 ?? 0.9, p.color || '#FFD9A0'); g.add(s);
    const fl = pool((p.patch ?? 1) , p.color || '#FFD9A0'); fl.position.set(to.x, 0.022, to.z); g.add(fl);
    return { group: g, pose(u) { s.material.uniforms.opacity.value = (p.opacity ?? 0.16) * (0.9 + 0.1 * Math.sin(u * 0.7)); s.material.uniforms.time.value = u; fl.material.opacity = (p.opacity ?? 0.16) * 1.6; } };
  },
  /** {at: [x,y,z], box: [w,h,d], n, size, color, opacity} — dust (or fireflies) drifting in the light. */
  motes(p) {
    const g = new THREE.Group(); const n = p.n ?? 90; const [w, h, d] = p.box || [3, 2, 2]; const c = p.at || [0, 1.3, -2];
    const pts = particles(n, p.size ?? 0.025, '#ffffff', dot()); g.add(pts); const col = new THREE.Color(p.color || '#FFE7B8');
    return { group: g, pose(u) { const P = pts.geometry.attributes.position, C = pts.geometry.attributes.color;
      for (let i = 0; i < n; i++) { const sp = 0.015 + 0.03 * rnd(i, 1); const y = (rnd(i, 2) + (u * sp) / h) % 1;
        P.setXYZ(i, c[0] + (rnd(i, 3) - 0.5) * w + 0.08 * Math.sin(u * 0.4 + i), c[1] + (y - 0.5) * h, c[2] + (rnd(i, 4) - 0.5) * d + 0.08 * Math.cos(u * 0.33 + i * 2));
        const k = (p.opacity ?? 0.7) * Math.sin(Math.PI * y) * (0.55 + 0.45 * Math.sin(u * (1 + rnd(i, 5)) + i * 7)); C.setXYZ(i, col.r * k, col.g * k, col.b * k); }
      P.needsUpdate = C.needsUpdate = true; } };
  },
  /** {from, to, radius, color, intensity, on: [[a,b]]} — a stage spotlight on one object: real light, a soft cone, a pool. */
  spotlight(p) {
    const g = new THREE.Group(); const from = new THREE.Vector3(...p.from), to = new THREE.Vector3(...p.to); const col = p.color || '#FFE2A8'; const R = p.radius ?? 0.9;
    const dist = from.distanceTo(to);
    const l = new THREE.SpotLight(col, 0, dist * 2.2, Math.atan2(R * 1.15, dist), 0.75, 1.2); l.position.copy(from); l.target.position.copy(to); g.add(l, l.target);
    const s = shaft(from, new THREE.Vector3(to.x, 0.02, to.z).lerp(to, 0.15), 0.08, R, col); g.add(s);
    const fl = pool(R * 1.25, col); fl.position.set(to.x, 0.024, to.z); g.add(fl);
    return { group: g, pose(u) { const k = windowed(p.on, u); l.intensity = (p.intensity ?? 14) * k * Math.pow(dist, 1.2) / 3; s.material.uniforms.opacity.value = (p.cone ?? 0.14) * k; s.material.uniforms.time.value = u; fl.material.opacity = (p.pool ?? 0.35) * k; } };
  },
  /** {at: [x,y,z], times: [t…], radius, n, color, size, rate} — a burst of little stars at each time (rate: also a calm steady twinkle). */
  sparkles(p) {
    const g = new THREE.Group(); const n = p.n ?? 22; const times = p.times || []; const R = p.radius ?? 0.7; const c = new THREE.Vector3(...(p.at || [0, 1, 0]));
    const sets = (times.length ? times : [null]).map(() => { const pts = particles(n, (p.size ?? 0.11) * 1.9, '#ffffff', starShape()); g.add(pts); return pts; });
    const cols = [p.color || '#FFE58A', '#FFFFFF', p.color2 || '#9FE8FF'].map((x) => new THREE.Color(x));
    return { group: g, pose(u) { sets.forEach((pts, j) => { const P = pts.geometry.attributes.position, C = pts.geometry.attributes.color; const t0 = times[j];
      for (let i = 0; i < n; i++) { const a = rnd(i, j) * Math.PI * 2, el = (rnd(i, j + 9) - 0.35) * 1.8; const rr = R * (0.55 + 0.55 * rnd(i, j + 3));
        let k, grow, y = 0;
        if (t0 == null) { const ph = (u * (p.rate ?? 0.35) + rnd(i, 5)) % 1; k = Math.sin(Math.PI * ph) ** 2; grow = 1; y = ph * 0.15; }
        else { const q = (u - t0) / 1.3; k = q < 0 || q > 1 ? 0 : Math.sin(Math.PI * Math.min(1, q * 1.15)) ; grow = 0.35 + 0.65 * (1 - (1 - clamp01(q)) ** 3); y = 0.25 * clamp01(q); }
        P.setXYZ(i, c.x + Math.cos(a) * Math.cos(el) * rr * grow, c.y + Math.sin(el) * rr * grow * 0.7 + y, c.z + Math.sin(a) * Math.cos(el) * rr * 0.5 * grow);
        const col = cols[i % 3]; const m = Math.max(0, k) * (p.opacity ?? 1) * (0.7 + 0.3 * Math.sin(u * 9 + i)); C.setXYZ(i, col.r * m, col.g * m, col.b * m); }
      P.needsUpdate = C.needsUpdate = true; }); } };
  },
};
export function buildCine(e) {
  const f = BUILD[e.type]; if (!f) return null;
  // these items are placed with their own absolute coordinates
  const eq = f(e); eq.group.position.set(0, 0, 0); light(eq.group);
  return { seats: {}, height: 0, invisible: true, ...eq, type: e.type, spec: e };
}
