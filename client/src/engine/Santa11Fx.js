// Ep 42 V9 effects (opt-in, used only by Santa11Stage): the imagination frame as soft CLOUDS (replaces the frost oval),
// and the blaze of the tree-top star in the finale.
import * as THREE from 'three';

const CLOUD_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform float uR, uA, uT, uAsp, uWhite;
float h(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
// one ring of round puffs on an ellipse: returns coverage and how high inside its puff the pixel is (for shading)
vec2 ring(vec2 q, float R, float N, float size, float seed){
  float cov = 0.0, lit = 0.5;
  for (int i = 0; i < 26; i++) {
    float fi = float(i); if (fi >= N) break;
    float a = 6.2831853 * (fi + 0.35 * (h(fi + seed) - 0.5)) / N + 0.02 * sin(uT * 0.7 + fi);
    vec2 c = vec2(cos(a) * 0.46 * uAsp, sin(a) * 0.45) * (R + 0.19) + 0.006 * vec2(sin(uT * 1.1 + fi * 2.0), cos(uT * 0.9 + fi));
    float r = size * (0.75 + 0.55 * h(fi * 3.0 + seed));
    float d = length(q - c) - r + 0.012 * (vn(q * 22.0 + seed) - 0.5);
    float k = 1.0 - smoothstep(-0.012, 0.006, d);
    if (k > 0.001) { float l = clamp(0.5 + 0.75 * (q.y - c.y) / r, 0.0, 1.0); lit = mix(lit, l, k); cov = max(cov, k); }
  }
  vec2 e = q / vec2(0.46 * uAsp, 0.45);
  float outer = smoothstep(R + 0.17, R + 0.23, length(e));
  lit = mix(lit, 0.8, outer * (1.0 - cov)); cov = max(cov, outer);
  return vec2(cov, lit);
}
void main(){
  vec2 q = (vUv - 0.5) * vec2(uAsp, 1.0);
  vec2 back = ring(q, uR - 0.07, 23.0, 0.105, 7.0);
  vec2 front = ring(q, uR + 0.06, 19.0, 0.135, 31.0);
  vec3 backC = mix(mix(vec3(0.80, 0.70, 0.93), vec3(1.0, 0.88, 0.93), back.y), mix(vec3(0.78, 0.86, 0.97), vec3(0.95, 0.97, 1.0), back.y), uWhite);
  vec3 frontC = mix(vec3(0.84, 0.82, 0.97), vec3(1.0, 0.99, 0.97), smoothstep(0.1, 0.85, front.y));
  frontC = mix(frontC, mix(vec3(0.86, 0.91, 0.98), vec3(1.0), smoothstep(0.1, 0.85, front.y)), uWhite);
  vec3 colr = mix(backC, frontC, front.x);
  float a = max(back.x * 0.93, front.x) * uA;
  gl_FragColor = vec4(colr, a);
  #include <colorspace_fragment>
}`;

export function cloudFrame(overlay) {
  if (!overlay?.mesh) return;
  overlay.u.uWhite = { value: 0 };
  overlay.mesh.material = new THREE.ShaderMaterial({ uniforms: overlay.u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }', fragmentShader: CLOUD_FRAG, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
}

function glowTexture(rays) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.translate(128, 128);
  if (rays) for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); const len = i % 2 ? 70 : 126; const gr = g.createLinearGradient(0, 0, len, 0); gr.addColorStop(0, 'rgba(255,248,215,1)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -5); g.lineTo(len, 0); g.lineTo(0, 5); g.fill(); g.restore(); }
  const r = g.createRadialGradient(0, 0, 0, 0, 0, rays ? 55 : 126); r.addColorStop(0, 'rgba(255,253,235,1)'); r.addColorStop(0.35, 'rgba(255,225,130,0.55)'); r.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 126, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** The star's blaze, centred on the star mesh: warm glow, turning rays, sparks. k = 0..1 */
export function starBlaze(parent, at) {
  const g = new THREE.Group(); g.position.copy(at); parent.add(g);
  const sprite = (map, s) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, toneMapped: false, fog: false })); o.scale.setScalar(s); g.add(o); return o; };
  const soft = glowTexture(false), ray = glowTexture(true);
  const glow = sprite(soft, 2.2), rays = sprite(ray, 2.6), sparks = Array.from({ length: 14 }, () => sprite(ray, 0.3));
  const light = new THREE.PointLight('#FFE3A0', 0, 9, 1.3); g.add(light);
  return (t, k, flash) => {
    g.visible = k > 0.001;
    glow.material.opacity = 0.55 * k; glow.scale.setScalar(1.6 + 0.7 * k + 1.3 * flash + 0.08 * Math.sin(t * 5));
    rays.material.opacity = k; rays.material.rotation = t * 0.35; rays.scale.setScalar(2.1 + 1.6 * flash + 0.18 * Math.sin(t * 7));
    sparks.forEach((s, i) => { const a = i * 2.39996 + t * 0.25; const d = 0.35 + 0.55 * ((t * 0.45 + i / 14) % 1); s.position.set(Math.cos(a) * d, Math.sin(a) * d, 0.1); s.material.opacity = k * (1 - ((t * 0.45 + i / 14) % 1)); s.scale.setScalar(0.18 + 0.1 * Math.sin(t * 9 + i)); });
    light.intensity = 5 * k;
  };
}
