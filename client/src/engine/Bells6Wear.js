// Episode 43 preview v2: knitted clothes fitted to a character's own skinned mesh, and a hat fitted to the measured head.
// Everything is measured once in the rest pose, with the performer standing at the origin facing +z.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const skinned = (P) => { const l = []; P.obj.traverse((m) => { if (m.isSkinnedMesh && !m.material.transparent && m.geometry.attributes.position.count > 2000 && !m.userData.shell) l.push(m); }); return l; };
const weightOn = (m, i, set) => { const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight; let w = 0; for (let k = 0; k < 4; k++) if (set.has(m.skeleton.bones[si.getComponent(i, k)])) w += sw.getComponent(i, k); return w; };

/** Which vertices are hair, read from the character's own texture (so loose locks stay hair, not knit). */
const hairMask = (m) => {
  const img = m.material.map && m.material.map.image; const uv = m.geometry.attributes.uv; if (!img || !uv) return () => false;
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 512, 512); const d = x.getImageData(0, 0, 512, 512).data; const flip = m.material.map.flipY;
  return (i) => { const u = ((uv.getX(i) % 1) + 1) % 1, v = ((uv.getY(i) % 1) + 1) % 1; const k = (Math.min(511, Math.floor((flip ? 1 - v : v) * 512)) * 512 + Math.min(511, Math.floor(u * 512))) * 4; const [r, g, b] = [d[k], d[k + 1], d[k + 2]]; return r > 80 && g > r * 0.28 && g < r * 0.66 && b < g * 0.85; };
};

/** A knitted jumper (or jumper dress) as a second skin over the clothes, so it bends exactly with the body.
 *  to: 'waist' | 'knee'. colours: base, band (stripes at chest, hem and cuffs), dot. */
export function sweater(P, { base = '#FBF6EC', band = '#C8203A', dot = '#2F7A4B', to = 'waist', thick = 0.008, keepHair = false } = {}) {
  P.holder.updateMatrixWorld(true);
  const B = P.b; const wp = (b) => b.getWorldPosition(V());
  const body = new Set([B.spine, B.spine1, B.spine2, B.lShoulder, B.rShoulder, B.lArm, B.rArm, B.lFore, B.rFore, B.hips, ...(to === 'knee' ? [B.lThigh, B.rThigh] : [])].filter(Boolean));
  const neckY = wp(B.neck).y + 0.012 * P.H; const hipY = P.m.hipY; const knee = wp(B.lShin).y;
  const low = to === 'knee' ? knee + (hipY - knee) * 0.2 : hipY - 0.035 * P.H;
  const wrists = [wp(B.lHand), wp(B.rHand)]; const cuffR = P.H * 0.05;
  let made = 0;
  for (const m of skinned(P)) {
    const g = m.geometry; const p = g.attributes.position; const n = g.attributes.normal; if (!g.attributes.skinIndex) continue;
    const at = Array.from({ length: p.count }, (_, i) => m.getVertexPosition(i, V()).applyMatrix4(m.matrixWorld));
    // how long one local unit is in the world (the offset is made in bind space)
    let k = 0, c = 0; for (let i = 0; i < p.count - 40 && c < 60; i += 97, c++) { const d = V().fromBufferAttribute(p, i).distanceTo(V().fromBufferAttribute(p, i + 37)); if (d > 1e-6) k += at[i].distanceTo(at[i + 37]) / d; } k = k / Math.max(1, c) || 1;
    // signed distance inside the garment: the shader cuts the cloth on it, so hem, collar and cuffs are clean lines
    const hair = keepHair ? hairMask(m) : () => false;
    const inside = at.map((v, i) => hair(i) && v.y > wp(B.spine1).y ? -1 : Math.min(neckY - v.y, v.y - low, Math.min(...wrists.map((w) => w.distanceTo(v))) - cuffR, (weightOn(m, i, body) - 0.5) * 0.12));
    const idx = g.index ? g.index.array : [...Array(p.count).keys()]; const out = [];
    for (let i = 0; i < idx.length; i += 3) if (inside[idx[i]] > 0 || inside[idx[i + 1]] > 0 || inside[idx[i + 2]] > 0) out.push(idx[i], idx[i + 1], idx[i + 2]);
    if (!out.length) continue;
    const q = new THREE.BufferGeometry(); const pos = new Float32Array(p.count * 3), rest = new Float32Array(p.count * 4);
    const chest = wp(B.spine2 || B.spine1).y;
    for (let i = 0; i < p.count; i++) {
      const v = V().fromBufferAttribute(p, i); const nn = V().fromBufferAttribute(n, i).normalize(); v.addScaledVector(nn, thick / k); pos.set([v.x, v.y, v.z], i * 3);
      rest.set([at[i].x, at[i].y, Math.min(...wrists.map((w) => w.distanceTo(at[i]))), inside[i]], i * 4);
    }
    q.setAttribute('position', new THREE.BufferAttribute(pos, 3)); q.setAttribute('aRest', new THREE.BufferAttribute(rest, 4)); q.setAttribute('normal', n.clone()); q.setAttribute('skinIndex', g.attributes.skinIndex); q.setAttribute('skinWeight', g.attributes.skinWeight); q.setIndex(out);
    const mat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.95, sheen: 0.9, sheenRoughness: 0.5, sheenColor: col('#ffffff'), emissive: col('#2a2220'), emissiveIntensity: 0.35, side: THREE.DoubleSide });
    const U = { uBase: { value: col(base) }, uBand: { value: col(band) }, uDot: { value: col(dot) }, uK: { value: new THREE.Vector4(chest, low, neckY, P.H) }, uCuff: { value: cuffR } };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = ['attribute vec4 aRest;', 'varying vec4 vRest;', sh.vertexShader.replace('#include <begin_vertex>', ['#include <begin_vertex>', '  vRest = aRest;'].join(String.fromCharCode(10)))].join(String.fromCharCode(10));
      sh.fragmentShader = ['varying vec4 vRest;', 'uniform vec3 uBase; uniform vec3 uBand; uniform vec3 uDot; uniform vec4 uK; uniform float uCuff;', ''].join(String.fromCharCode(10)) + sh.fragmentShader.replace('#include <color_fragment>',
        `#include <color_fragment>
  if (vRest.w < 0.0) discard;
  float u = uK.w * 0.016; float zig = abs(mod(vRest.x / (uK.w * 0.035), 2.0) - 1.0) * u * 0.9; float y = vRest.y - uK.x - zig;
  vec3 knit = uBase;
  if (abs(y) < u * 0.75 || vRest.y < uK.y + u * 1.7 || vRest.z < uCuff + u * 1.4 || vRest.y > uK.z - u * 0.9) knit = uBand; else if (abs(y - u * 2.0) < u * 0.45) knit = uDot;
  knit *= 0.94 + 0.06 * sin(vRest.x * 900.0 / uK.w) * sin(vRest.y * 500.0 / uK.w);
  diffuseColor.rgb = knit;`);
    };
    mat.customProgramCacheKey = () => 'bells6-knit';
    const shell = new THREE.SkinnedMesh(q, mat);
    shell.userData.shell = true; shell.castShadow = true; shell.receiveShadow = false; shell.frustumCulled = false; shell.position.copy(m.position); shell.quaternion.copy(m.quaternion); shell.scale.copy(m.scale); m.parent.add(shell); shell.bind(m.skeleton, m.bindMatrix); made += out.length / 3;
  }
  return made;
}

/** Measure the head (hair included) and return how a hat must sit on it: centre offset from the head bone and half widths. */
export function headFit(P) {
  P.holder.updateMatrixWorld(true);
  const head = P.b.head; const set = new Set(); head.traverse((o) => { if (o.isBone) set.add(o); });
  const pts = []; for (const m of skinned(P)) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (weightOn(m, i, set) > 0.6) pts.push(m.getVertexPosition(i, V()).applyMatrix4(m.matrixWorld)); }
  if (pts.length < 50) return null;
  const hp = head.getWorldPosition(V()); const top = pts.reduce((a, v) => Math.max(a, v.y), -9);
  const band = top - (top - hp.y) * 0.3; const slice = pts.filter((v) => Math.abs(v.y - band) < (top - hp.y) * 0.05);
  const box = new THREE.Box3().setFromPoints(slice.length > 20 ? slice : pts);
  const c = box.getCenter(V()); const s = box.getSize(V());
  return { top, band, offset: V(c.x - hp.x, band - hp.y, c.z - hp.z), rx: s.x / 2, rz: s.z / 2 };
}

/** A Santa hat built around the measured head: the fur brim hugs the forehead, the crown covers the top, the tip flops back. */
export function fittedSantaHat(fit) {
  const g = new THREE.Group(); const red = new THREE.MeshPhysicalMaterial({ color: '#C8203A', roughness: 0.9, sheen: 0.6, sheenColor: col('#ff8a90'), side: THREE.DoubleSide });
  const fur = new THREE.MeshPhysicalMaterial({ color: '#FFF8EE', roughness: 1, sheen: 1, sheenColor: col('#ffffff') });
  const R = 1; const crown = (fit.top - fit.band) / fit.rx + 0.12;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R * 1.03, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), red); dome.scale.y = crown / 1.03; g.add(dome);
  const curve = new THREE.CatmullRomCurve3([V(0, crown * 0.55, 0), V(0.05, crown + 0.42, -0.2), V(0.3, crown + 0.5, -0.65), V(0.62, crown + 0.08, -0.95)]);
  const rings = 22, seg = 24; const pos = [], idx = []; const frame = curve.computeFrenetFrames(rings, false);
  for (let i = 0; i <= rings; i++) { const k = i / rings; const c = curve.getPointAt(k); const r = 0.8 * (1 - k) ** 0.85 + 0.07; for (let j = 0; j <= seg; j++) { const a = (j / seg) * Math.PI * 2; const v = c.clone().addScaledVector(frame.normals[i], Math.cos(a) * r).addScaledVector(frame.binormals[i], Math.sin(a) * r); pos.push(v.x, v.y, v.z); if (i && j) { const q = i * (seg + 1) + j; idx.push(q - seg - 2, q - 1, q - seg - 1, q - seg - 1, q - 1, q); } } }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setIndex(idx); cg.computeVertexNormals(); g.add(new THREE.Mesh(cg, red));
  const brim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.04, R * 0.17, 16, 48), fur); brim.rotation.x = Math.PI / 2; g.add(brim);
  const bob = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14), fur); bob.position.copy(curve.getPointAt(1)); g.add(bob);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const wrap = new THREE.Group(); g.scale.set(fit.rx * 1.02, fit.rx * 1.02, fit.rz * 1.02); wrap.add(g); return wrap;
}
