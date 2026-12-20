// Episode 64 v4 world rework (user feedback on draft 3: trees, houses, grass and flowers looked artificial): natural trees with real bark and alpha-cut leaf clumps, textured grass ground and
// triplanar textured house materials, copied from the patterns of Sheep63Flora.js (episode 63 draft 3, the user's reference; read-only imports, never edited) and lit for the night town.
// Everything moving is a pure function of song time (update(t)). Opt-in through Twinkle64V2Town.js only.
import { THREE, mergeGeometries, V, col, clamp, rnd, group, mesh, tubeGeo, bake, leafCardTex, barkTex } from './Sheep63Tex.js';

const { PI, sin, cos, max, hypot, sqrt, floor } = Math;
export const HAS_DOC = typeof document !== 'undefined';
const WIND = { value: 0 }, WINDK = { value: 0.3 };

/** add the town's moonlit emissive floor (proportional to the surface colour) on top of a material's own shader patch; once per material */
export function liftMat(m, lift) {
  if (!m || m.userData.n64lift != null) return m; m.userData.n64lift = lift; const prev = m.onBeforeCompile; const pk = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
  m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.84, 0.90, 1.0) * ' + lift.toFixed(3) + ';'); };
  m.customProgramCacheKey = () => (pk ? pk() : '') + 'n64lift' + lift.toFixed(3); m.needsUpdate = true; return m;
}

/** a tileable mown-grass ground texture: mottled greens with fine blade strokes (one tile = 1.6 m), so a lawn never reads as a flat tile */
export function grassGroundTex(seed = 5) {
  if (!HAS_DOC) return null; const w = 512, h = 512; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const R = rnd(seed);
  g.fillStyle = '#6AAA5E'; g.fillRect(0, 0, w, h);
  const wrap = (fn) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.save(); g.translate(dx, dy); fn(); g.restore(); } };
  wrap(() => { for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h, r = 24 + R() * 70; const gr = g.createRadialGradient(x, y, 2, x, y, r); const d = R() < 0.5; gr.addColorStop(0, d ? 'rgba(40,96,48,0.30)' : 'rgba(168,214,110,0.30)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } });
  wrap(() => { for (let i = 0; i < 2600; i++) { const x = R() * w, y = R() * h, L = 6 + R() * 12, a = -PI / 2 + (R() - 0.5) * 1.1; const k = R(); g.strokeStyle = k < 0.45 ? `rgba(36,92,44,${0.25 + R() * 0.3})` : k < 0.8 ? `rgba(150,206,98,${0.25 + R() * 0.3})` : `rgba(206,226,130,${0.18 + R() * 0.2})`; g.lineWidth = 1 + R() * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * L, y + sin(a) * L); g.stroke(); } });
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** tileable clay-tile roof texture (one tile = 1 m): staggered rows of rounded tiles with dark joints */
export function roofTileTex(seed = 8) {
  if (!HAS_DOC) return null; const w = 256, h = 256; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const R = rnd(seed); g.fillStyle = '#5a5058'; g.fillRect(0, 0, w, h);
  const rows = 8, cols = 6; const th = h / rows, tw = w / cols;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols + 1; k++) { const x = k * tw + (r % 2 ? tw / 2 : 0) - tw / 2, y = r * th; const v = 196 + R() * 52; g.fillStyle = `rgb(${v | 0},${(v - 8) | 0},${(v - 4) | 0})`; g.beginPath(); g.roundRect(x + 1.5, y + 1, tw - 3, th + 4, [3, 3, tw / 2 - 2, tw / 2 - 2]); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(x + 4, y + 2, tw - 8, 3); g.fillStyle = 'rgba(20,10,30,0.18)'; g.fillRect(x + 2, y + th - 4, tw - 4, 4); }
  for (let i = 0; i < 700; i++) { g.fillStyle = R() < 0.5 ? 'rgba(40,30,30,0.10)' : 'rgba(255,250,240,0.08)'; g.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** a night material that samples `map` by world-axis projection (so unwrapped boxes and instanced scaled boxes tile at `scale` metres) and multiplies the vertex / instance colour */
export function triMat(map, scale, lift, o = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, vertexColors: !o.instanced, side: THREE.DoubleSide, color: o.color || '#ffffff', ...(o.mat || {}) });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTri = { value: map }; sh.uniforms.uTriS = { value: 1 / scale };
    sh.vertexShader = 'varying vec3 vTP; varying vec3 vTN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vec4 tp4 = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n  tp4 = instanceMatrix * tp4;\n#endif\n  vTP = tp4.xyz; vTN = normal;');
    sh.fragmentShader = 'uniform sampler2D uTri; uniform float uTriS; varying vec3 vTP; varying vec3 vTN;\n' + sh.fragmentShader.replace('#include <map_fragment>', '  { vec3 an = abs(vTN); vec2 uvp = (an.x > an.z && an.x > an.y) ? vTP.zy : (an.y > an.z ? vTP.xz : vTP.xy); diffuseColor.rgb *= texture2D(uTri, uvp * uTriS).rgb; }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.84, 0.90, 1.0) * ' + lift.toFixed(3) + ';'); };
  m.customProgramCacheKey = () => 'n64tri' + (o.key || '') + lift.toFixed(3); return m;
}

// ------------------------------------------------------------------ trees (copy of the Sheep63Flora.js tree pattern, own wind uniforms, night-lifted)
let BARK_M = null; const LEAF_M = new Map();
function barkMat() { if (!BARK_M) { const map = barkTex(); map.wrapS = map.wrapT = THREE.RepeatWrapping; BARK_M = liftMat(new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.95, metalness: 0 }), 0.45); } return BARK_M; }
function leafMat(kind, sway) {
  if (LEAF_M.has(kind)) return LEAF_M.get(kind);
  const m = new THREE.MeshStandardMaterial({ map: leafCardTex(kind), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.7, metalness: 0 });
  m.onBeforeCompile = (sh) => { sh.uniforms.uTime = WIND; sh.uniforms.uSway = { value: sway }; sh.uniforms.uWindK = WINDK;
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/normal\s*\*=\s*faceDirection;/g, '').replace(/normal\s*=\s*normal\s*\*\s*faceDirection;/g, ''));
    sh.vertexShader = 'uniform float uTime; uniform float uSway; uniform float uWindK;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
    { vec3 ip = vec3(instanceMatrix[3]); float ph = ip.x * 0.9 + ip.z * 0.7 + ip.y * 0.35; float k = 0.5 + 1.7 * uWindK;
      float w = sin(uTime * 1.6 + ph) * 0.6 + sin(uTime * 2.7 + ph * 1.7) * 0.4;
      transformed += vec3(w, 0.3 * sin(uTime * 2.2 + ph * 1.3), w * 0.55) * uSway * k * (0.6 + position.y); }
#endif`); };
  m.customProgramCacheKey = () => 'n64v4leaf'; liftMat(m, 0.50); LEAF_M.set(kind, m); return m;
}
function clumpGeo() {
  const parts = []; for (let k = 0; k < 4; k++) { const g = new THREE.PlaneGeometry(1, 1); if (k === 3) g.rotateX(-PI / 2 + 0.35); else g.rotateY(k / 3 * PI); parts.push(g); }
  const g = mergeGeometries(parts); const P = g.attributes.position, N = g.attributes.normal; const v = V();
  for (let i = 0; i < P.count; i++) { v.set(P.getX(i), P.getY(i) + 0.25, P.getZ(i)).normalize(); N.setXYZ(i, v.x, v.y, v.z); } return g;
}
function barkTube(pts, rf, cf, seg, len, r0) { const g = tubeGeo(pts, rf, cf, seg); const N = pts.length - 1; const uv = g.attributes.uv; const around = max(1, Math.round(2 * PI * r0 / 0.35));
  for (let i = 0; i <= N; i++) for (let k = 0; k <= seg; k++) uv.setXY(i * (seg + 1) + k, k / seg * around, i / N * len / 0.8); return g; }
const BARK = { lime: ['#8A8274', '#665E52'], birch: ['#EDEAE4', '#B8B4AC'], blossom: ['#716A66', '#4E4846'], rowan: ['#8C8678', '#625C52'], willow: ['#8E887A', '#645E52'], oak: ['#807A70', '#58524A'] };
const SWAY = { oak: 0.035, lime: 0.045, birch: 0.05, blossom: 0.04, rowan: 0.045, willow: 0.06, hawthorn: 0.03 };

/** the named near trees. spec: kind, seed, H (trunk height), r0, lean [dx, dz], y0 / y1 (crown, height above ground), rx / rz (crown reach), n (clumps), size, base / hi tints, limbs.
 *  ground(x, z) -> y. Returns { names, crowns, clumps, update(t, breeze) }. */
export function buildNearTrees(G, ground, list) {
  const root = new THREE.Group(); const CL = {}; const out = { names: [], crowns: {}, clumps: 0 };
  const roots = (parent, R, r0, n, cf) => { for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + R() * 0.6; const L = r0 * (1.6 + R() * 1.0); const pts = [];
    for (let i = 0; i <= 4; i++) { const u = i / 4; pts.push(V(cos(a) * (r0 * 0.5 + L * u), 0.22 * r0 * 3 * (1 - u) ** 1.5 - 0.05 * u, sin(a) * (r0 * 0.5 + L * u))); }
    parent.add(mesh(barkTube(pts, (u) => r0 * 0.55 * (1 - 0.85 * u), cf, 5, L, r0 * 0.5), barkMat(), 0, 0, 0)); } };
  for (const [name, x, z, s] of list) {
    const gy = ground(x, z); const g = group(root, x, gy, z); out.names.push(name); const R = rnd(s.seed); const kind = s.kind; const bk = BARK[s.bark || kind];
    const cf = (c, u, a, i) => c.set(bk[0]).lerp(col(bk[1]), 0.5 + 0.5 * sin(a * 3 + i * 0.9)).multiplyScalar(0.92 + 0.16 * u);
    const lean = s.lean || [0, 0]; const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V(lean[0] * u * u + 0.06 * sin(u * 5 + s.seed), s.H * u, lean[1] * u * u + 0.06 * cos(u * 4 + s.seed))); }
    g.add(mesh(barkTube(pts, (u, a) => s.r0 * (1 - 0.42 * u) * (1 + 0.06 * sin(a * 3 + u * 7 + s.seed)) * (u < 0.12 ? 1 + (0.12 - u) * 2.5 : 1), cf, 10, s.H, s.r0), barkMat(), 0, 0, 0));
    roots(g, R, s.r0, s.roots ?? 5, cf);
    const top = pts[8]; const yc = (s.y0 + s.y1) / 2; const ry = (s.y1 - s.y0) / 2; const cx = top.x * 0.6, cz = top.z * 0.6; const rx = s.rx - s.size * 0.4, rz = (s.rz || s.rx) - s.size * 0.4; const ryy = ry - s.size * 0.35;
    const tips = []; const nl = s.limbs ?? 5;
    for (let k = 0; k < nl; k++) { const a = k / nl * PI * 2 + R(); const d = 0.55 + 0.35 * R(); const tgt = V(cx + cos(a) * rx * d, yc + ryy * (0.1 + 0.5 * R()) - ryy * 0.2, cz + sin(a) * rz * d); const mid = top.clone().lerp(tgt, 0.5); mid.y += 0.25 + 0.2 * R();
      const lp = [top.clone(), top.clone().lerp(mid, 0.5), mid, mid.clone().lerp(tgt, 0.5), tgt]; const rr = s.r0 * (0.5 - 0.1 * R());
      g.add(mesh(barkTube(lp, (u) => rr * (1 - 0.8 * u), cf, 6, tgt.distanceTo(top), rr), barkMat(), 0, 0, 0)); tips.push(tgt);
      const sb = V(tgt.x + (R() - 0.5) * 1.0, tgt.y + 0.4 + 0.5 * R(), tgt.z + (R() - 0.5) * 1.0); g.add(mesh(barkTube([mid.clone(), mid.clone().lerp(sb, 0.5).add(V(0, 0.15, 0)), sb], (u) => rr * 0.5 * (1 - 0.8 * u), cf, 5, mid.distanceTo(sb), rr * 0.5), barkMat(), 0, 0, 0)); tips.push(sb); }
    const L = (CL[kind] ||= []); const floorY = s.y0 + s.size * 0.4;
    for (let i = 0; i < s.n; i++) { let ux, uy, uz, l2; do { ux = R() * 2 - 1; uy = R() * 2 - 1; uz = R() * 2 - 1; l2 = ux * ux + uy * uy + uz * uz; } while (l2 > 1 || l2 < 0.0004); const rr = Math.pow(sqrt(l2), 0.55) / sqrt(l2); ux *= rr; uy *= rr; uz *= rr; if (uy < 0) uy *= 0.75;
      const px = cx + ux * rx, py = max(floorY, yc + uy * ryy), pz = cz + uz * rz; const ny = clamp(uy * 0.6 + 0.5); const v = clamp(0.66 + 0.4 * ny + (R() - 0.5) * 0.14 - 0.1 * (1 - hypot(ux, uy, uz)), 0.55, 1.12);
      const c = col('#ffffff').setRGB(v, v, v); if (s.base) c.lerp(col(s.base), 0.16 + R() * 0.12); if (s.hi && R() < 0.3) c.lerp(col(s.hi), 0.22);
      L.push({ x: x + px, y: gy + py, z: z + pz, s: s.size * (0.75 + 0.5 * R()), ry: R() * PI * 2, rx: (R() - 0.5) * 0.5, c }); }
    for (const p of tips) for (let k = 0; k < 3; k++) { const v = 0.8 + R() * 0.25; L.push({ x: x + p.x + (R() - 0.5) * 0.5, y: gy + max(p.y, floorY) + (R() - 0.3) * 0.4, z: z + p.z + (R() - 0.5) * 0.5, s: s.size * (0.7 + 0.4 * R()), ry: R() * 6.28, rx: (R() - 0.5) * 0.5, c: col('#ffffff').setRGB(v, v, v) }); }
    out.crowns[name] = { x, z, y0: s.y0, y1: s.y1, rx: s.rx, rz: s.rz || s.rx };
  }
  bake(root, G, { far: 0 });
  const q = new THREE.Object3D(); const cg = clumpGeo();
  for (const [kind, lst] of Object.entries(CL)) { const im = new THREE.InstancedMesh(cg, leafMat(kind, SWAY[kind] ?? 0.04), lst.length); im.name = `twinkle64v4_leaves_${kind}`; im.frustumCulled = false;
    lst.forEach((f, i) => { q.position.set(f.x, f.y, f.z); q.rotation.set(f.rx, f.ry, 0); q.scale.set(f.s, f.s, f.s); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, f.c); }); im.instanceColor.needsUpdate = true; G.add(im); out.clumps += lst.length; }
  out.update = (t, breeze = 0.35) => { WIND.value = t; WINDK.value = breeze; };
  return out;
}
export { clumpGeo as leafClumpGeo, leafMat as nearLeafMat };
