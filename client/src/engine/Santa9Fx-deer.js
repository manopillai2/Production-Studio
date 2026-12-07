// "Where Is Santa?" V7 (ep 42): reindeer decorations (PLAN-V7 "Reindeer decor", register row 11), all fitted to the real Meshy reindeer
// (Santa3Deer.js) in its bind pose and parented to the reindeer's own bones, so they follow every pose. No glowing red nose.
//  1 holly-and-berry wreath collar + gold chest bell    2 red harness with 8 gold jingle bells (on the belly band)
//  3 tartan saddle blanket with gold fringe              4 warm fairy lights wound round both antlers (12/side, emissive 0.4)
//  5 red ribbon bow at each antler base                  6 red velvet bridle with a gold star medallion (emissive 0.3)
//  7 red ankle bands with 4 gold bells on each front leg 8 green tail bow
//  9 garland and red bows along both sleigh rails (children of the sleigh group)
// Emissive never above 0.4. measureDecorClip(stage) reports every decoration sample that sits inside the reindeer's skin.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, min, max, abs, atan2, sqrt } = Math;
const H = (i, k) => { const s = sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const col = (h) => new THREE.Color(h);

const MAT = {};
function mats() {
  if (MAT.gold) return MAT;
  MAT.gold = new THREE.MeshStandardMaterial({ color: '#E8B53A', metalness: 0.8, roughness: 0.28, emissive: col('#E8B53A'), emissiveIntensity: 0.12 });
  MAT.goldDark = new THREE.MeshStandardMaterial({ color: '#7A5410', roughness: 0.6 });
  MAT.red = new THREE.MeshPhysicalMaterial({ color: '#B3262E', roughness: 0.62, sheen: 0.7, sheenRoughness: 0.5, sheenColor: col('#FF9AA2') });
  MAT.ribbon = new THREE.MeshPhysicalMaterial({ color: '#C41F2E', roughness: 0.5, sheen: 0.6, sheenColor: col('#FF9AA2'), side: THREE.DoubleSide });
  MAT.leaf = new THREE.MeshStandardMaterial({ color: '#2E7D4F', roughness: 0.55, metalness: 0.0, side: THREE.DoubleSide });
  MAT.leafDark = new THREE.MeshStandardMaterial({ color: '#1E5A38', roughness: 0.8 });
  MAT.berry = new THREE.MeshStandardMaterial({ color: '#D62839', roughness: 0.35 });
  MAT.medal = new THREE.MeshStandardMaterial({ color: '#F5C542', metalness: 0.7, roughness: 0.28, emissive: col('#F5C542'), emissiveIntensity: 0.3 });
  MAT.wire = new THREE.MeshStandardMaterial({ color: '#8A6A2A', roughness: 0.6, metalness: 0.4 });
  MAT.tailGreen = new THREE.MeshPhysicalMaterial({ color: '#2E7D4F', roughness: 0.5, sheen: 0.6, sheenColor: col('#9AE0B0'), side: THREE.DoubleSide });
  return MAT;
}
function tartan() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#C8323C'; c.fillRect(0, 0, 256, 256);
  c.globalAlpha = 0.9; c.fillStyle = '#1F6B45'; for (const [a, w] of [[40, 40], [168, 40]]) { c.fillRect(a, 0, w, 256); c.fillRect(0, a, 256, w); }
  c.globalAlpha = 0.55; c.fillStyle = '#10382A'; c.fillRect(40, 0, 40, 256); c.fillRect(0, 168, 256, 40);
  c.globalAlpha = 1; c.fillStyle = '#F3E6C8'; for (const a of [10, 96, 128, 210]) { c.fillRect(a, 0, 3, 256); c.fillRect(0, a, 3, 256); }
  c.fillStyle = '#E3B93A'; c.fillRect(124, 0, 2, 256); c.fillRect(0, 124, 2, 256);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.repeat.set(2, 2); return t;
}

// ---------- small builders ----------
const bell = (r) => { const g = new THREE.Group(); const m = mats(); g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m.gold)); const slit = new THREE.Mesh(new THREE.BoxGeometry(r * 1.05, r * 0.14, r * 0.14), m.goldDark); slit.position.set(0, -r * 0.62, r * 0.55); g.add(slit);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(r * 0.3, r * 0.09, 6, 12), m.gold); loop.position.y = r * 0.98; g.add(loop); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; };
function bow(size, mat) {
  const g = new THREE.Group(); const lg = new THREE.SphereGeometry(size * 0.5, 14, 10);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(lg, mat); l.scale.set(1.0, 0.62, 0.3); l.position.x = s * size * 0.52; l.rotation.z = s * 0.28; g.add(l);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(size * 0.2, size * 0.8, size * 0.03), mat); tail.position.set(s * size * 0.16, -size * 0.52, 0); tail.rotation.z = s * 0.28; g.add(tail); }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(size * 0.2, 10, 8), mat); knot.scale.z = 0.8; g.add(knot);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
function leafSet(points, n, size, seed, mat, berryMat, berryEvery = 7) {
  // leaves + berries scattered along a polyline; returns a Group of two InstancedMeshes
  const curve = new THREE.CatmullRomCurve3(points); const g = new THREE.Group();
  const lg = new THREE.SphereGeometry(1, 8, 6); lg.scale(size, size * 0.12, size * 0.46);
  const leaves = new THREE.InstancedMesh(lg, mat, n); const nb = Math.ceil(n / berryEvery) * 2; const berries = new THREE.InstancedMesh(new THREE.SphereGeometry(size * 0.28, 8, 6), berryMat, nb);
  const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1); let bi = 0;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n; const p = curve.getPoint(u); const tg = curve.getTangent(u).normalize(); const side = i % 2 ? 1 : -1;
    const ref = abs(tg.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0); const nrm = ref.clone().cross(tg).normalize(); const bin = tg.clone().cross(nrm);
    const ang = (H(i + seed, 1) - 0.5) * PI * 2; const out = nrm.clone().multiplyScalar(cos(ang)).addScaledVector(bin, sin(ang));
    const dir = tg.clone().multiplyScalar(0.6).addScaledVector(out, 0.8).addScaledVector(bin.clone().multiplyScalar(side), 0.5).normalize();
    Qn.setFromUnitVectors(V(1, 0, 0), dir); M.compose(p.clone().addScaledVector(out, size * 0.35), Qn, S); leaves.setMatrixAt(i, M);
    if (i % berryEvery === 0) for (let k = 0; k < 2 && bi < nb; k++) { M.compose(p.clone().addScaledVector(out, size * 0.55).addScaledVector(tg, (k - 0.5) * size * 0.5), Qn.identity(), S); berries.setMatrixAt(bi++, M); }
  }
  berries.count = bi; leaves.castShadow = true; berries.castShadow = true; g.add(leaves, berries); return g;
}

export function installDeerDecor(stage) {
  const deer = stage.deer; const D = deer?.userData;
  const out = { items: [], bones: {}, update() {}, info: {} };
  if (!D?.bones || !D.pose) return out;
  const M = mats();
  const tmp = V();
  // ---- bind pose, at the origin facing +x ----
  D.pose({ pos: V(), yaw: 0, pitch: 0, t: 0 }); deer.updateMatrixWorld(true);
  const bones = D.bones; const B = (n) => bones[n]; const at0 = (n) => B(n).getWorldPosition(V());
  const verts = []; const own = []; const vm = []; const vi = []; const followers = []; const segs = [];
  deer.traverse((m) => {
    if (!m.isSkinnedMesh) return; const sk = m.skeleton, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight; const c = m.geometry.attributes.position.count; const v = V();
    for (let i = 0; i < c; i++) { m.getVertexPosition(i, v); verts.push(v.clone().applyMatrix4(m.matrixWorld)); let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = si.getComponent(i, k); } } own.push(sk.bones[bi]); vm.push(m); vi.push(i); }
  });
  const ownName = (i) => own[i].name;
  const sel = (f) => { const r = []; for (let i = 0; i < verts.length; i++) if (f(verts[i], ownName(i), i)) r.push(i); return r; };
  const dominant = (ids) => { const c = new Map(); for (const i of ids) c.set(own[i], (c.get(own[i]) || 0) + 1); let best = null, bn = -1; for (const [b, n] of c) if (n > bn) { bn = n; best = b; } return best; };
  const nearest = (p, ids = null) => { let bi = -1, bd = 1e9; const list = ids || verts.keys(); for (const i of list) { const d = verts[i].distanceToSquared(p); if (d < bd) { bd = d; bi = i; } } return bi; };
  // ring fit: verts inside a slab around `point` (normal `axis`), measured along e1/e2; returns centre and half extents
  const ring = (point, axis, reach, thick, e1, ids = null) => {
    axis = axis.clone().normalize(); e1 = e1.clone().sub(axis.clone().multiplyScalar(e1.dot(axis))).normalize(); const e2 = axis.clone().cross(e1).normalize();
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, n = 0; const list = ids || verts.keys();
    for (const i of list) { const d = verts[i].clone().sub(point); if (abs(d.dot(axis)) > thick || d.length() > reach) continue; const a = d.dot(e1), b = d.dot(e2); a0 = min(a0, a); a1 = max(a1, a); b0 = min(b0, b); b1 = max(b1, b); n++; }
    if (!n) return null;
    const c = point.clone().addScaledVector(e1, (a0 + a1) / 2).addScaledVector(e2, (b0 + b1) / 2);
    return { c, ra: (a1 - a0) / 2, rb: (b1 - b0) / 2, e1, e2, axis, at: (th, off = 0) => c.clone().addScaledVector(e1, cos(th) * (((a1 - a0) / 2) + off)).addScaledVector(e2, sin(th) * (((b1 - b0) / 2) + off)), n };
  };
  const ringPts = (R, off, n = 64) => Array.from({ length: n }, (_, i) => R.at((i / n) * PI * 2, off));
  const tubeRing = (R, off, tube, mat) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ringPts(R, off), true), 96, tube, 10, true), mat); m.castShadow = true; return m; };
  // skin followers: an object that rides the skinned position of vertex gi (+ its bind offset); optionally turns with a bone
  const follow = (obj, gi, worldP0, bone = null) => { obj.updateMatrixWorld(true); const f = { obj, mesh: vm[gi], idx: vi[gi], o0: worldP0.clone().sub(verts[gi]), bone }; if (bone) { f.q0 = bone.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(obj.getWorldQuaternion(new THREE.Quaternion())); } followers.push(f); };
  const keep = []; // [bone, object] pairs attached at the end (world transforms preserved)
  const put = (bone, obj, name) => { obj.name = name; deer.add(obj); obj.updateMatrixWorld(true); keep.push([bone, obj]); out.items.push({ name, obj, bone }); return obj; };
  const bodyIds = sel((p, n) => !/^(neck|head|ear|jaw|tail)/.test(n));

  // ===== 1. holly wreath collar + gold chest bell (rides the lower neck, above the real collar) =====
  { const nA = at0('neck_02'), nB = at0('neck1'); const axis = nB.clone().sub(nA).normalize(); const R = ring(nA.clone().lerp(nB, 0.5), axis, 0.2, 0.014, V(0, 0, 1), sel((p, n) => /^neck/.test(n)));
    if (R) { const g = new THREE.Group(); const off = 0.016; g.add(tubeRing(R, off, 0.011, M.leafDark));
      const pts = ringPts(R, off + 0.004, 72); pts.push(pts[0].clone(), pts[1].clone()); g.add(leafSet(pts, 70, 0.034, 11, M.leaf, M.berry, 6));
      // chest bell: front of the ring (largest x), hanging 4 cm below it
      let bf = 0, bx = -1e9; for (let i = 0; i < 72; i++) { const p = R.at((i / 72) * PI * 2, off); if (p.x - 0.5 * abs(p.z) > bx) { bx = p.x - 0.5 * abs(p.z); bf = i; } }
      const fp = R.at((bf / 72) * PI * 2, off); const b = bell(0.035); b.position.copy(fp).add(V(0.012, -0.05, 0)); g.add(b);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.034, 6), M.goldDark); cord.position.copy(fp).add(V(0.006, -0.012, 0)); g.add(cord);
      put(B('neck_02'), g, 'wreath-collar'); out.info.wreath = { ra: +R.ra.toFixed(3), rb: +R.rb.toFixed(3), n: R.n }; } }

  // ===== 2. red harness: breast strap on the shoulders + 8 gold jingle bells along the belly band =====
  { const s3 = B('spine_03'); const gs = ring(V(-0.03, at0('spine_03').y, 0), V(1, 0, 0), 0.34, 0.012, V(0, 0, 1), bodyIds);
    if (gs) { const g = new THREE.Group(); const off = 0.019; // sits on the real girth strap (the strap is 6 mm out, tube 17 mm)
      g.add(tubeRing(gs, 0.021, 0.0075, M.red)); // a second, narrower red band just in front of the girth
      const R = gs; const th0 = -PI / 2; for (let i = 0; i < 8; i++) { const th = th0 + (i - 3.5) * (PI / 8.2); const p = R.at(th, 0.036); const b = bell(0.017); b.position.copy(p); b.position.x += 0.0; g.add(b);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.03, 6), M.goldDark); stem.position.copy(R.at(th, 0.02)); stem.lookAt(p); stem.rotateX(PI / 2); g.add(stem); }
      void off; put(s3, g, 'harness-bells'); out.info.belly = { ra: +gs.ra.toFixed(3), rb: +gs.rb.toFixed(3) }; } }

  // ===== 3. tartan saddle blanket with gold fringe (heightfield of the back, draped 10 cm down both flanks) =====
  { const g = new THREE.Group(); const X0 = -0.21, X1 = 0.07, NX = 14, NZ = 18; const off = 0.016;
    const cell = (x, z, hw) => { for (let w = 1; w <= 4; w *= 2) { let top = -1e9; for (const i of bodyIds) { const p = verts[i]; if (abs(p.x - x) < 0.012 * w && abs(p.z - z) < hw * w && p.y > top) top = p.y; } if (top > -1e8) return top; } return -1e9; };
    const cols = []; for (let ix = 0; ix <= NX; ix++) { const x = X0 + (X1 - X0) * ix / NX; const top = cell(x, 0, 0.03); let zw = 0; for (const i of bodyIds) { const p = verts[i]; if (abs(p.x - x) < 0.012 && p.y > top - 0.11) zw = max(zw, abs(p.z)); } cols.push({ x, top, zw: zw * 0.985 }); }
    const P = [], UV = [], I = []; const cy = (c) => c.top - 0.22;
    for (let ix = 0; ix <= NX; ix++) { const c = cols[ix]; for (let iz = 0; iz <= NZ; iz++) { const z = (iz / NZ * 2 - 1) * c.zw; let y = max(cell(c.x, z, 0.03), cell(c.x - 0.02, z, 0.03), cell(c.x + 0.02, z, 0.03)); if (y < -1e8) y = c.top - 0.1; const n = V(0, y - cy(c), z).normalize(); P.push(c.x + n.x * off, y + n.y * off, z + n.z * off); UV.push(ix / NX, iz / NZ); } }
    // despike: a grid point more than 1.5 cm off the mean of its z neighbours is replaced by that mean
    for (let ix = 0; ix <= NX; ix++) for (let iz = 1; iz < NZ; iz++) { const k0 = (ix * (NZ + 1) + iz) * 3; const ka = k0 - 3, kb = k0 + 3; const m = (P[ka + 1] + P[kb + 1]) / 2; if (abs(P[k0 + 1] - m) > 0.015) P[k0 + 1] = m; }
    for (let ix = 0; ix < NX; ix++) for (let iz = 0; iz < NZ; iz++) { const a = ix * (NZ + 1) + iz, b = a + 1, c2 = a + NZ + 1, d = c2 + 1; I.push(a, c2, b, b, c2, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); geo.setIndex(I); geo.computeVertexNormals();
    const blanket = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: tartan(), roughness: 0.9, sheen: 0.5, sheenRoughness: 0.6, sheenColor: col('#FFB0B0'), side: THREE.DoubleSide })); blanket.castShadow = true; g.add(blanket);
    // gold fringe: short threads along the two hanging edges and the two ends
    const fg = new THREE.CylinderGeometry(0.0022, 0.0022, 0.03, 4); const edgeP = []; for (const s of [-1, 1]) for (let ix = 0; ix <= NX; ix++) { const k = (ix * (NZ + 1)) + (s < 0 ? 0 : NZ); edgeP.push([P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]); }
    for (const iz of [0, NZ]) void iz;
    const fr = new THREE.InstancedMesh(fg, M.gold, edgeP.length * 2); const mm = new THREE.Matrix4(); const qq = new THREE.Quaternion(); let fi = 0;
    for (const [x, y, z] of edgeP) for (const k of [0, 1]) { const dz = z > 0 ? 1 : -1; mm.compose(V(x + (k - 0.5) * 0.012, y - 0.014, z + dz * 0.004), qq.setFromEuler(new THREE.Euler(dz * 0.12, 0, 0)), V(1, 1, 1)); fr.setMatrixAt(fi++, mm); }
    fr.count = fi; fr.castShadow = true; g.add(fr);
    put(B('spine_03'), g, 'tartan-blanket'); out.info.blanket = { tops: cols.map((c) => +c.top.toFixed(3)).join(','), half: cols.map((c) => +c.zw.toFixed(3)).join(',') }; }

  // ===== 4+5. antlers: fairy lights (12 per side, wound round) and a red bow at each base =====
  // The antlers are skinned across neck1 and the ear bones, so a rigid child of one bone would drift from the antler: every light, wire
  // segment and bow follows the skinned position of its nearest antler vertex instead (getVertexPosition), the bow also turns with its bone.
  { const ant = sel((p) => p.y > 1.17 && abs(p.z) < 0.2); out.info.antlerVerts = ant.length; const segG = new THREE.CylinderGeometry(0.0022, 0.0022, 1, 5);
    for (const side of [-1, 1]) { const ids = ant.filter((i) => verts[i].z * side > 0.02); if (ids.length < 40) continue; const nm = side < 0 ? 'L' : 'R';
      let y0 = 1e9, y1 = -1e9; for (const i of ids) { y0 = min(y0, verts[i].y); y1 = max(y1, verts[i].y); }
      const NL = 12; const lights = []; const g = new THREE.Group(); g.name = 'antler-lights-' + nm; deer.add(g);
      for (let k = 0; k < NL; k++) { const ya = y0 + (y1 - y0) * (k / NL) * 0.96, yb = y0 + (y1 - y0) * ((k + 1) / NL) * 0.96 + 0.01; const bin = ids.filter((i) => verts[i].y >= ya && verts[i].y < yb); if (bin.length < 4) continue;
        const cen = V(); bin.forEach((i) => cen.add(verts[i])); cen.multiplyScalar(1 / bin.length); const th = k * 1.9 + (side > 0 ? 0 : 1); const dir = V(cos(th), 0.1, sin(th)).normalize();
        let bi = bin[0], bd = -1e9; for (const i of bin) { const d = verts[i].clone().sub(cen).dot(dir); if (d > bd) { bd = d; bi = i; } }
        const p = verts[bi].clone().addScaledVector(dir, 0.01); const mat = new THREE.MeshStandardMaterial({ color: '#FFE6A8', emissive: col('#FFE6A8'), emissiveIntensity: 0.4, roughness: 0.4 });
        const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), mat); g.add(s1); follow(s1, bi, p); lights.push({ obj: s1, mat }); }
      for (let k = 0; k + 1 < lights.length; k++) { const w = new THREE.Mesh(segG, M.wire); g.add(w); segs.push({ obj: w, a: lights[k].obj, b: lights[k + 1].obj }); }
      out.lights = (out.lights || []).concat(lights.map((l) => l.mat)); out.items.push({ name: g.name, obj: g, bone: deer }); out.info['lights' + nm] = lights.length;
      // bow at the base: lowest antler vertices, pushed out and forward; turns with the head bone of that antler
      const low = ids.filter((i) => verts[i].y < y0 + 0.03); const bc = V(); low.forEach((i) => bc.add(verts[i])); bc.multiplyScalar(1 / low.length);
      const bw = bow(0.07, M.ribbon); const wp = bc.clone().add(V(0.03, 0.01, side * 0.035)); bw.position.copy(wp); bw.rotation.set(0, side * 0.5 + 0.3, 0); bw.name = 'antler-bow-' + nm; deer.add(bw);
      follow(bw, nearest(bc, low), wp, dominant(ids)); out.items.push({ name: bw.name, obj: bw, bone: deer }); } }

  // ===== 6. bridle: noseband, browband, cheek straps and a gold star medallion (on the head bone) =====
  { const nose = D.nose(); const fh = D.forehead(); const axis = nose.clone().sub(fh).normalize(); const headIds = sel((p, n) => /^(head|jaw)/.test(n) && !/^ear/.test(n));
    const RN = ring(nose.clone().addScaledVector(axis, -0.09), axis, 0.16, 0.012, V(0, 0, 1), headIds); const RB = ring(fh.clone().addScaledVector(axis, -0.045), axis, 0.2, 0.012, V(0, 0, 1), headIds);
    if (RN && RB) { const g = new THREE.Group(); g.add(tubeRing(RN, 0.007, 0.0085, M.red)); g.add(tubeRing(RB, 0.007, 0.0085, M.red));
      for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 4; k++) { const f = k / 4; const R = ring(fh.clone().lerp(nose, 0.25 + 0.5 * f).addScaledVector(axis, -0.05 * (1 - f)), axis, 0.2, 0.012, V(0, 0, 1), headIds); if (R) pts.push(R.c.clone().addScaledVector(R.e1, s * (R.ra + 0.007))); }
        if (pts.length > 2) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([RB.at(s * PI / 2 * 0 + (s > 0 ? 0 : PI), 0.007), ...pts, RN.at(s > 0 ? 0 : PI, 0.007)]), 40, 0.0065, 6, false), M.red)); }
      // medallion on the forehead centre: the browband point facing up
      const top = RB.at(RB.e2.y > 0 ? PI / 2 : -PI / 2, 0.012); const nrm2 = top.clone().sub(RB.c).normalize(); const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.0125 : 0.03; const a = PI / 2 + i * PI / 5; i ? sh.lineTo(cos(a) * r, sin(a) * r) : sh.moveTo(cos(a) * r, sin(a) * r); } sh.closePath();
      const star = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 1 }), M.medal); star.castShadow = true;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.005, 20), M.gold); disc.rotation.x = PI / 2; disc.position.z = -0.003; const mg = new THREE.Group(); mg.add(disc, star);
      // face the medallion along the forehead normal (z of the group), with its star's up toward the muzzle's +x side
      const zq = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), nrm2); mg.quaternion.copy(zq); mg.position.copy(top).addScaledVector(nrm2, 0.004); g.add(mg);
      put(B('head'), g, 'bridle'); out.info.bridle = { noseR: [+RN.ra.toFixed(3), +RN.rb.toFixed(3)], browR: [+RB.ra.toFixed(3), +RB.rb.toFixed(3)], axis: axis.toArray().map((x) => +x.toFixed(2)) }; } }

  // ===== 7. red ankle bands with 4 gold bells on each front leg =====
  for (const s of ['L', 'R']) { const a = at0(`frontLwr${s}`), b = at0(`frontHorselink${s}`); const axis = b.clone().sub(a).normalize(); const pt = a.clone().lerp(b, 0.72);
    const legIds = sel((p, n) => new RegExp(`^front(Lwr|Horselink|Foot)${s}`).test(n)); const R = ring(pt, axis, 0.1, 0.012, V(0, 0, 1), legIds); if (!R) continue;
    const g = new THREE.Group(); g.add(tubeRing(R, 0.008, 0.012, M.red));
    for (let k = 0; k < 4; k++) { // the half of the ring that faces forward (+x)
      let th = PI * 0.5 + (k - 1.5) * 0.55 - PI / 2; const p0 = R.at(th, 0.02); const p1 = R.at(th + PI, 0.02); const th2 = p0.x > p1.x ? th : th + PI; const p = R.at(th2, 0.03); const bl = bell(0.013); bl.position.copy(p); g.add(bl); }
    put(dominant(legIds), g, `ankle-band-${s}`); out.info[`ankle${s}`] = { ra: +R.ra.toFixed(3), rb: +R.rb.toFixed(3), y: +pt.y.toFixed(3) }; }

  // ===== 8. green tail bow: a ribbon tied round the tail with a bow on each side =====
  { const t1 = at0('tail1'), t4 = at0('tail4'); const axis = t4.clone().sub(t1).normalize(); const tailIds = sel((q, n) => /^tail/.test(n)); const R = ring(t1.clone().lerp(t4, 0.3), axis, 0.12, 0.012, V(0, 0, 1), tailIds);
    if (R) { const g = new THREE.Group(); g.add(tubeRing(R, 0.006, 0.008, M.tailGreen));
      for (const s2 of [-1, 1]) { const bw = bow(0.1, M.tailGreen); const p = R.at(s2 > 0 ? 0 : PI, 0.018); bw.position.copy(p); bw.rotation.set(0, s2 > 0 ? 0 : PI, PI / 2); g.add(bw); }
      put(B('tail1'), g, 'tail-bow'); out.info.tail = { ra: +R.ra.toFixed(3), rb: +R.rb.toFixed(3), c: R.c.toArray().map((x) => +x.toFixed(3)) }; } }

  // ===== 9. garland and red bows along both sleigh rails (children of the sleigh group, local frame x forward, z side) =====
  if (stage.sleigh) { const sl = stage.sleigh; const path = [[0.62, 0.6], [0.4, 0.545], [0.1, 0.56], [-0.2, 0.575], [-0.45, 0.66], [-0.58, 0.8], [-0.64, 0.98]];
    for (const s of [-1, 1]) { const g = new THREE.Group(); const z = s * 0.505;
      // swags: each pair of neighbouring bows hangs a little
      const poly = []; for (let i = 0; i < path.length - 1; i++) for (let k = 0; k < 6; k++) { const f = k / 6; const x = path[i][0] + (path[i + 1][0] - path[i][0]) * f; const y = path[i][1] + (path[i + 1][1] - path[i][1]) * f - 0.035 * sin(PI * f); poly.push(V(x, y, z)); } poly.push(V(path.at(-1)[0], path.at(-1)[1], z));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(poly), 80, 0.017, 8, false), M.leafDark)); g.add(leafSet(poly, 110, 0.045, 31 + s, M.leaf, M.berry, 8));
      for (const [x, y] of [[0.55, 0.595], [0.1, 0.56], [-0.42, 0.65], [-0.64, 0.98]]) { const b = bow(0.12, M.ribbon); b.position.set(x, y, z + s * 0.025); b.rotation.set(0, s > 0 ? 0 : PI, 0); g.add(b); }
      sl.add(g); g.name = `sleigh-garland-${s < 0 ? 'L' : 'R'}`; out.items.push({ name: g.name, obj: g, bone: sl }); } }

  // ---- attach everything to its bone, keeping the world position ----
  deer.updateMatrixWorld(true);
  for (const [bone, obj] of keep) bone.attach(obj);
  // ---- tiny pure-of-time life: fairy lights breathe between 0.3 and 0.4 emissive (never above 0.4) ----
  const tp = V(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), ax = V(0, 1, 0);
  out.update = (t) => {
    deer.updateMatrixWorld(true);
    for (const f of followers) { f.mesh.getVertexPosition(f.idx, tp); tp.applyMatrix4(f.mesh.matrixWorld).add(f.o0); f.obj.position.copy(deer.worldToLocal(tp)); if (f.bone) { f.bone.getWorldQuaternion(qa).multiply(f.q0); deer.getWorldQuaternion(qb).invert().multiply(qa); f.obj.quaternion.copy(qb); } }
    for (const sg of segs) { const a = sg.a.position, b = sg.b.position; sg.obj.position.copy(a).lerp(b, 0.5); sg.obj.scale.set(1, max(1e-4, a.distanceTo(b)), 1); sg.obj.quaternion.setFromUnitVectors(ax, tp.copy(b).sub(a).normalize()); }
    out.lightsStep(t);
  };
  out.lightsStep = (t) => { (out.lights || []).forEach((m, i) => { m.emissiveIntensity = 0.3 + 0.1 * (0.5 + 0.5 * sin(t * 2.2 + i * 1.7)); }); };
  return out;
}

/** Penetration check: every decoration sample point against the reindeer's current skinned surface (face normals). Returns { n, bad, worst, byItem }. */
export function measureDecorClip(stage, fx, tol = 0.004) {
  const deer = stage.deer; const pts = []; const nrm = []; const posAll = []; const tri = [];
  deer.updateMatrixWorld(true); const v = V();
  deer.traverse((m) => { if (!m.isSkinnedMesh) return; const base = posAll.length; const c = m.geometry.attributes.position.count; for (let i = 0; i < c; i++) { m.getVertexPosition(i, v); posAll.push(v.clone().applyMatrix4(m.matrixWorld)); }
    const idx = m.geometry.index; const n = idx ? idx.count : c; for (let i = 0; i < n; i += 3) tri.push([base + (idx ? idx.getX(i) : i), base + (idx ? idx.getX(i + 1) : i + 1), base + (idx ? idx.getX(i + 2) : i + 2)]); });
  const N = posAll.map(() => V()); const a = V(), b = V();
  for (const [i, j, k] of tri) { const f = b.copy(posAll[k]).sub(posAll[i]).cross(a.copy(posAll[j]).sub(posAll[i])); N[i].add(f); N[j].add(f); N[k].add(f); }
  N.forEach((n) => n.normalize());
  { const c = V(); posAll.forEach((q) => c.add(q)); c.multiplyScalar(1 / posAll.length); let sgn = 0; posAll.forEach((q, i) => { sgn += N[i].dot(q.clone().sub(c)) > 0 ? 1 : -1; }); if (sgn < 0) N.forEach((n) => n.negate()); } // orient normals outward
  const cell = 0.04; const key = (p) => `${Math.floor(p.x / cell)},${Math.floor(p.y / cell)},${Math.floor(p.z / cell)}`; const grid = new Map(); posAll.forEach((p, i) => { const k = key(p); (grid.get(k) || grid.set(k, []).get(k)).push(i); });
  const nearestV = (p) => { let bi = -1, bd = 1e9; const cx = Math.floor(p.x / cell), cy = Math.floor(p.y / cell), cz = Math.floor(p.z / cell); for (let r = 1; r <= 3 && bi < 0; r++) for (let x = cx - r; x <= cx + r; x++) for (let y = cy - r; y <= cy + r; y++) for (let z = cz - r; z <= cz + r; z++) { const l = grid.get(`${x},${y},${z}`); if (l) for (const i of l) { const d = posAll[i].distanceToSquared(p); if (d < bd) { bd = d; bi = i; } } } return bi; };
  const res = { n: 0, bad: 0, worst: 0, byItem: {} };
  for (const it of fx.items) { if (!it.obj || it.bone === stage.sleigh) continue; let bad = 0, n = 0, worst = 0;
    it.obj.traverse((o) => { if (!o.isMesh || !o.geometry?.attributes?.position) return; const pa = o.geometry.attributes.position; const step = max(1, Math.floor(pa.count / 120)); o.updateMatrixWorld(true);
      for (let i = 0; i < pa.count; i += step) { const p = V().fromBufferAttribute(pa, i).applyMatrix4(o.isInstancedMesh ? o.matrixWorld : o.matrixWorld); const j = nearestV(p); if (j < 0) continue; const sd = p.clone().sub(posAll[j]).dot(N[j]); n++; if (sd < -tol && p.distanceTo(posAll[j]) < 0.015) { bad++; worst = max(worst, -sd); } } });
    res.byItem[it.name] = { n, bad, worst: +worst.toFixed(4) }; res.n += n; res.bad += bad; res.worst = max(res.worst, worst); }
  void pts; void nrm; void sqrt; void atan2; void tmpV;
  return res;
}
const tmpV = V();
