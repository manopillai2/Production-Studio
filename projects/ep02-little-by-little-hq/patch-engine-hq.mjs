// One-time patch: wires the opt-in high-quality tier (client/src/engine/EngineHq.js) into SceneEngine.js and Cine.js.
// Anchors are single lines (the files have mixed line endings); every anchor must occur exactly once.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
function patch(file, edits) {
  const p = path.join(root, file); let s = fs.readFileSync(p, 'utf8');
  for (const [from, to] of edits) {
    const n = s.split(from).length - 1;
    if (n !== 1) throw new Error(`${file}: anchor found ${n} times: ${from.slice(0, 90)}`);
    s = s.replace(from, () => to);
  }
  fs.writeFileSync(p, s); console.log('patched', file);
}

patch('client/src/engine/Cine.js', [
  ['vignette: { value: 0 }, soft: { value: 0 }, toScreen: { value: 1 } },',
   "vignette: { value: 0 }, soft: { value: 0 }, toScreen: { value: 1 }, ss: { value: 1 }, outTexel: { value: new THREE.Vector2() }, shaft: { value: 0 }, shaftUv: { value: new THREE.Vector2(0.5, 0.5) }, shaftColor: { value: new THREE.Color('#ffd9a0') } },"],
  ['uniform float bloom, exposure, sat, contrast, temp, vignette, soft, toScreen; uniform vec3 shadows, highlights; varying vec2 vUv;',
   'uniform float bloom, exposure, sat, contrast, temp, vignette, soft, toScreen, ss, shaft; uniform vec2 outTexel, shaftUv; uniform vec3 shadows, highlights, shaftColor; varying vec2 vUv;\n'
   + '        vec3 src(vec2 uv){ if (ss < 1.01) return texture2D(tColor, uv).rgb; vec2 o = outTexel * 0.25; return (texture2D(tColor, uv + vec2(-o.x, -o.y)).rgb + texture2D(tColor, uv + vec2(o.x, -o.y)).rgb + texture2D(tColor, uv + vec2(-o.x, o.y)).rgb + texture2D(tColor, uv + vec2(o.x, o.y)).rgb) * 0.25; }'],
  ['          vec3 c = texture2D(tColor, vUv).rgb;', '          vec3 c = src(vUv);'],
  ['          c = (c + glow * bloom) * exposure;',
   '          if (shaft > 0.0) { vec2 d = (shaftUv - vUv) / 28.0; vec2 p = vUv; vec3 acc = vec3(0.0); float w = 1.0; for (int i = 0; i < 28; i++) { p += d; acc += texture2D(b1, p).rgb * w; w *= 0.955; } glow += acc * (shaft / 12.0) * shaftColor; } // light shafts: radial smear of the bright parts toward the light\n'
   + '          c = (c + glow * bloom) * exposure;'],
  ["    for (const k of ['bloom', 'exposure', 'sat', 'contrast', 'temp', 'vignette', 'soft']) U[k].value = G[k];",
   "    for (const k of ['bloom', 'exposure', 'sat', 'contrast', 'temp', 'vignette', 'soft']) U[k].value = G[k];\n"
   + '    U.ss.value = G.ss || 1; U.outTexel.value.set(1 / (G.outW || this.hdr.width), 1 / (G.outH || this.hdr.height));\n'
   + '    U.shaft.value = G.shaft || 0; if (G.shaftUv) U.shaftUv.value.set(G.shaftUv[0], G.shaftUv[1]); if (G.shaftColor) U.shaftColor.value.set(G.shaftColor);'],
]);

patch('client/src/engine/SceneEngine.js', [
  ["import { buildLandscape, blobShadowTexture, lookOf, SKY } from './Landscape.js';",
   "import { buildLandscape, blobShadowTexture, lookOf, SKY } from './Landscape.js';\nimport { hqMethods } from './EngineHq.js';"],
  ['    this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(Math.round(w * pr), Math.round(h * pr), { samples: 4 }); this.rt.texture.colorSpace = THREE.SRGBColorSpace;',
   '    this.w = w; this.h = h; const spr = pr * (this.ss || 1); const ms = this.hqSamples || 4;\n    this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(Math.round(w * pr), Math.round(h * pr), { samples: 4 }); this.rt.texture.colorSpace = THREE.SRGBColorSpace;'],
  ['    this.dofRT?.dispose(); this.dofRT = new THREE.WebGLRenderTarget(Math.round(w * pr), Math.round(h * pr), { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(Math.round(w * pr), Math.round(h * pr), THREE.FloatType) });',
   '    this.dofRT?.dispose(); this.dofRT = new THREE.WebGLRenderTarget(Math.round(w * spr), Math.round(h * spr), { samples: ms, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(Math.round(w * spr), Math.round(h * spr), THREE.FloatType) });'],
  ['    if (this.dof) this.dof.mat.uniforms.texel.value.set(1 / (w * pr), 1 / (h * pr));',
   '    if (this.dof) this.dof.mat.uniforms.texel.value.set(1 / (w * spr), 1 / (h * spr));'],
  ['    this.look = look || {}; this.roles = roles || {}; this.sections = sections || [];',
   '    this.look = look || {}; this.roles = roles || {}; this.sections = sections || [];\n    this._applyHq(); // opt-in high-quality tier (look.hq)'],
  ['    if (g.glow?.envMap) this.scene.environment = g.glow.envMap; // Version 2: metals and eyes reflect a warm room',
   '    if (g.glow?.envMap) this.scene.environment = g.glow.envMap; // Version 2: metals and eyes reflect a warm room\n'
   + '    const hq = this.hq ? { ...this.hq, ...(g.shot.lighting?.hq || {}) } : null; // high-quality tier: only when look.hq is set\n'
   + '    if (hq) { this._hqShot(g); if (hq.env) this._liveEnv(g, t, hq); }'],
  ['    if (grade) { this.post ||= new CinePost(); this.post.targets(this.dofRT.width, this.dofRT.height); out = this.post.hdr; }',
   '    if (grade || hq) { this.post ||= new CinePost(); this.post.targets(this.dofRT.width, this.dofRT.height); out = this.post.hdr; }'],
  ['    if ((ap > 0 || grade) && this.dofRT) { // scene → colour + depth, then the blur pass to the screen / transition target',
   '    if ((ap > 0 || grade || hq) && this.dofRT) { // scene → colour + depth, then the blur pass to the screen / transition target'],
  ['      U.aperture.value = ap; U.maxR.value = H * 0.0095; // at most ~10 px of blur at 1080p',
   '      U.aperture.value = ap; U.maxR.value = H * 0.0095; // at most ~10 px of blur at 1080p\n'
   + '      U.aoK.value = hq ? (hq.ao ?? 0.55) : 0; if (hq) { U.aoR.value = hq.aoR ?? 0.35; U.tanHalf.value = Math.tan(this.camera.fov * Math.PI / 360); U.aspectR.value = this.camera.aspect; U.pxH.value = H; }'],
  ['      if (grade) this.post.render(this.renderer, this.post.hdr.texture, target, grade);',
   '      if (grade || hq) this.post.render(this.renderer, this.post.hdr.texture, target, this._gradeFor(grade, hq, g));'],
  // depth-based ambient occlusion in the blur pass
  ['uniform sampler2D tColor; uniform sampler2D tDepth; uniform float near; uniform float far; uniform float focus; uniform float focusFar; uniform float aperture; uniform float maxR; uniform vec2 texel; varying vec2 vUv;',
   'uniform sampler2D tColor; uniform sampler2D tDepth; uniform float near; uniform float far; uniform float focus; uniform float focusFar; uniform float aperture; uniform float maxR; uniform vec2 texel; varying vec2 vUv;\n'
   + '        uniform float aoK; uniform float aoR; uniform float tanHalf; uniform float aspectR; uniform float pxH;\n'
   + '        vec3 vpos(vec2 uv){ float z = -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, near, far); return vec3((uv * 2.0 - 1.0) * vec2(tanHalf * aspectR, tanHalf) * z, -z); }\n'
   + '        float ambientOcclusion(){ vec3 P = vpos(vUv); if (P.z > -0.05 || P.z < -60.0) return 1.0; vec3 n = normalize(cross(dFdx(P), dFdy(P))); if (dot(n, -P) < 0.0) n = -n;\n'
   + '          float focalPx = pxH / (2.0 * tanHalf); float rpx = clamp(aoR * focalPx / -P.z, 3.0, pxH * 0.06); float rot = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831853; float occ = 0.0;\n'
   + '          for (int i = 0; i < 16; i++) { float fi = float(i) + 0.5; float r = sqrt(fi / 16.0); float a = fi * 2.39996 + rot; vec2 uv = vUv + vec2(cos(a), sin(a)) * r * rpx * texel;\n'
   + '            vec3 S = vpos(uv); vec3 v = S - P; float d = length(v); float h = max(0.0, dot(n, v) / max(d, 1e-4) - 0.12); occ += h * (1.0 - smoothstep(aoR * 0.6, aoR * 2.0, d)); }\n'
   + '          return 1.0 - clamp(occ / 16.0 * 2.2, 0.0, 1.0) * aoK; }'],
  ['texel: { value: new THREE.Vector2(1 / width, 1 / height) } },',
   'texel: { value: new THREE.Vector2(1 / width, 1 / height) }, aoK: { value: 0 }, aoR: { value: 0.35 }, tanHalf: { value: 0.36 }, aspectR: { value: 1.78 }, pxH: { value: 720 } },'],
  ['          gl_FragColor = vec4(acc / wsum, 1.0);',
   '          vec3 outc = acc / wsum; if (aoK > 0.0) outc *= ambientOcclusion();\n          gl_FragColor = vec4(outc, 1.0);'],
  ['export class SceneEngine {', 'export class SceneEngine {'],
]);
// mix the tier's methods into the class (after its definition)
{
  const p = path.join(root, 'client/src/engine/SceneEngine.js'); let s = fs.readFileSync(p, 'utf8');
  if (!s.includes('Object.assign(SceneEngine.prototype, hqMethods)')) { s += '\nObject.assign(SceneEngine.prototype, hqMethods); // opt-in high-quality render tier (look.hq)\n'; fs.writeFileSync(p, s); }
}
console.log('done');
