// A complete four-legged reindeer for "Where Is Santa?" Version 2: continuous lofted body, neck and legs, two-bone
// leg solving to planted hooves (front knee forward; hind stifle forward and hock back), head, jaw, ears, lids, tail.
// Local frame: +x forward, y up, +z the animal's right side. Everything is set from scratch each frame.
import * as THREE from 'three';

const { PI, sin, cos, min, max, abs, sqrt, acos } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const col = (c) => new THREE.Color(c);
const clamp01 = (x) => min(1, max(0, x));
const velvet = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.88, sheen: 0.85, sheenRoughness: 0.5, sheenColor: col(color).lerp(col('#ffe6c8'), 0.45), ...o });
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = false; return o; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const ball = (r, m, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 28, 20), m); o.scale.set(sx, sy, sz); return o; };
const tube = (pts, r, m, seg = 30) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 10, false), m);

/** A closed tapered surface through a smooth curve; radii = [[side, up]] sampled evenly along it. */
function Loft(m, rings = 40, seg = 24) {
  const n = (rings + 1) * seg + 2; const pos = new Float32Array(n * 3); const colr = new Float32Array(n * 3); const idx = [];
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + ((j + 1) % seg), c = a + seg, d = b + seg; idx.push(a, b, c, b, d, c); }
  const A = n - 2, B = n - 1; for (let j = 0; j < seg; j++) { idx.push(A, (j + 1) % seg, j); idx.push(B, rings * seg + j, rings * seg + ((j + 1) % seg)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.setIndex(idx);
  const o = mesh(g, m); o.frustumCulled = false;
  const sample = (list, k) => { const x = clamp01(k) * (list.length - 1); const i = min(list.length - 2, Math.floor(x)); const f = x - i; return list[i].map((v, c) => v + (list[i + 1][c] - v) * f); };
  const p = V(), T = V(), S = V(), U = V(), tint = col('#fff');
  /** points: control points; radii; side: the surface's side direction; paint(k, angle01Up) → colour */
  o.set = (points, radii, side = V(0, 0, 1), paint = null) => {
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
    for (let i = 0; i <= rings; i++) {
      const k = i / rings; curve.getPoint(k, p); curve.getTangent(k, T); S.copy(side).addScaledVector(T, -side.dot(T)).normalize(); U.crossVectors(S, T).normalize(); if (U.y < 0 && abs(T.y) < 0.8) U.negate();
      const [rs, ru] = sample(radii, k);
      for (let j = 0; j < seg; j++) { const a = (j / seg) * PI * 2; const v = (i * seg + j) * 3; pos[v] = p.x + S.x * cos(a) * rs + U.x * sin(a) * ru; pos[v + 1] = p.y + S.y * cos(a) * rs + U.y * sin(a) * ru; pos[v + 2] = p.z + S.z * cos(a) * rs + U.z * sin(a) * ru; const c = paint ? paint(k, sin(a), p) : tint.set('#ffffff'); colr[v] = c.r; colr[v + 1] = c.g; colr[v + 2] = c.b; }
    }
    curve.getPoint(0, p); pos.set([p.x, p.y, p.z], A * 3); curve.getPoint(1, p); pos.set([p.x, p.y, p.z], B * 3);
    for (const [v, k] of [[A, 0], [B, 1]]) { const c = paint ? paint(k, 0, p) : tint.set('#ffffff'); colr.set([c.r, c.g, c.b], v * 3); }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals();
  };
  return o;
}

/** Middle joint of a two-bone limb from a to b, bending toward pole (clamped so it never over-stretches). */
export function twoBone(a, b, la, lb, pole) {
  const to = b.clone().sub(a); const d = min((la + lb) * 0.998, max(abs(la - lb) + 1e-3, to.length())); to.normalize();
  const c = max(-1, min(1, (la * la + d * d - lb * lb) / (2 * la * d))); const bend = pole.clone().addScaledVector(to, -pole.dot(to)).normalize();
  return { mid: a.clone().addScaledVector(to, la * c).addScaledVector(bend, la * sqrt(1 - c * c)), end: a.clone().addScaledVector(to, d) };
}

const FUR = '#A5673A', DARK = '#5A3520', CREAM = '#F0D8B4';
// leg order: 0 left-fore, 1 right-fore, 2 left-hind, 3 right-hind (left = -z)
export const HOOF = [[0.27, -0.13], [0.27, 0.13], [-0.31, -0.13], [-0.31, 0.13]];

export function reindeer() {
  const g = new THREE.Group(); g.rotation.order = 'YZX';
  const hide = velvet('#ffffff', { vertexColors: true, sheenColor: col('#d9a878') }); const cream = velvet(CREAM); const fur = velvet(FUR); const hoofM = std('#3A231A', { roughness: 0.4 }); const inner = velvet('#E9A596'); const antlerM = std('#D9B47C', { roughness: 0.6, emissive: '#2a1c0a' });
  const cFur = col(FUR), cCream = col(CREAM), cDark = col(DARK), tmp = col('#fff'), ss = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const torso = Loft(hide, 36, 32); g.add(torso);
  const neck = Loft(hide, 28, 24); g.add(neck);
  const legs = [0, 1, 2, 3].map(() => { const l = Loft(hide, 40, 18); g.add(l); const hoof = new THREE.Group(); const cap = mesh(new THREE.CylinderGeometry(0.038, 0.05, 0.065, 20), hoofM); at(cap, 0.006, 0.033, 0); hoof.add(cap, at(ball(0.04, hoofM, 1.15, 0.45, 1.05), 0.018, 0.012, 0)); const split = mesh(new THREE.BoxGeometry(0.03, 0.05, 0.004), std('#1c100b')); at(split, 0.05, 0.028, 0); hoof.add(split); g.add(hoof); return { l, hoof }; });
  const tail = new THREE.Group(); tail.add(at(ball(0.062, fur, 0.75, 1.5, 0.8), -0.01, 0.045, 0), at(ball(0.052, cream, 0.6, 1.25, 0.85), -0.04, 0.03, 0)); g.add(tail);
  const rump = ball(0.12, cream, 0.5, 1.0, 1.0); g.add(rump);

  // ---- head: built facing +x ----
  const head = new THREE.Group(); head.rotation.order = 'YZX'; g.add(head);
  head.add(ball(0.148, fur, 1.0, 0.98, 0.98));
  const muzzle = Loft(hide, 20, 24); head.add(muzzle);
  muzzle.set([V(0.03, -0.02, 0), V(0.14, -0.045, 0), V(0.235, -0.062, 0), V(0.29, -0.066, 0)], [[0.12, 0.11], [0.092, 0.083], [0.074, 0.062], [0.05, 0.04]], V(0, 0, 1), (k, up) => tmp.copy(cFur).lerp(cCream, ss(0.25, 0.7, k)));
  head.add(at(ball(0.044, std('#4A2418', { roughness: 0.25 }), 0.85, 0.72, 1.25), 0.292, -0.045, 0));
  for (const s of [-1, 1]) head.add(at(ball(0.0085, std('#fff4ea', { emissive: '#8a7a6a' })), 0.322, -0.03, s * 0.018));
  const jaw = new THREE.Group(); jaw.position.set(0.07, -0.088, 0); jaw.add(at(ball(0.062, cream, 1.9, 0.42, 0.95), 0.105, -0.018, 0)); head.add(jaw);
  const mouth = tube([[0.17, -0.098, -0.055], [0.235, -0.108, -0.02], [0.245, -0.108, 0.02], [0.17, -0.098, 0.055]], 0.0045, std('#6A2F22')); head.add(mouth);
  const lids = []; const brows = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(0.105, 0.032, s * 0.087); e.rotation.order = 'YZX'; e.rotation.y = PI / 2 - s * (PI / 2) + 0; e.rotation.y = -s * 0.72; head.add(e);
    // eye built facing +x
    e.add(ball(0.041, std('#FFFFFF', { roughness: 0.25, emissive: '#33333a' }), 0.55, 1.14, 1));
    e.add(at(ball(0.028, std('#3A1E0E', { roughness: 0.08 }), 0.5, 1.16, 1), 0.016, -0.002, -s * 0.002));
    e.add(at(ball(0.0095, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })), 0.034, 0.014, s * 0.008), at(ball(0.0042, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })), 0.034, -0.012, -s * 0.01));
    const lid = mesh(new THREE.SphereGeometry(0.0445, 24, 14, 0, PI * 2, 0, PI / 2), fur); lid.scale.set(0.74, 1.17, 1.04); e.add(lid); lids.push(lid);
    const brow = tube([[0.028, 0.062, -0.028], [0.038, 0.071, 0], [0.028, 0.062, 0.028]], 0.0058, std(DARK)); e.add(brow); brows.push(brow);
    head.add(at(ball(0.028, velvet('#EE9383', { transparent: true, opacity: 0.5 }), 0.3, 0.75, 1), 0.118, -0.034, s * 0.112));
  }
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(-0.035, 0.07, s * 0.115); const leaf = ball(0.048, fur, 0.45, 1.75, 0.92); at(leaf, 0, 0.082, 0); const pink = ball(0.03, inner, 0.32, 1.85, 0.85); at(pink, 0.018, 0.082, 0); const tip = mesh(new THREE.ConeGeometry(0.022, 0.05, 14), fur); at(tip, 0, 0.168, 0); tip.scale.x = 0.55; e.add(leaf, pink, tip); e.userData.s = s; head.add(e); return e; });
  for (const s of [-1, 1]) {
    const a = new THREE.Group();
    a.add(tube([[-0.02, 0.12, s * 0.045], [-0.055, 0.22, s * 0.075], [-0.07, 0.31, s * 0.13], [-0.04, 0.40, s * 0.16]], 0.022, antlerM), tube([[-0.056, 0.225, s * 0.078], [0.015, 0.275, s * 0.085], [0.045, 0.35, s * 0.08]], 0.017, antlerM), tube([[-0.07, 0.31, s * 0.13], [-0.13, 0.35, s * 0.15], [-0.15, 0.42, s * 0.14]], 0.015, antlerM));
    for (const [x, y, z, r] of [[-0.04, 0.40, 0.16, 0.024], [0.045, 0.35, 0.08, 0.019], [-0.15, 0.42, 0.14, 0.017]]) a.add(at(ball(r, antlerM), x, y, s * z));
    head.add(a);
  }
  head.add(at(ball(0.052, cream, 0.9, 0.7, 1.1), 0.02, 0.13, 0));
  const hay = new THREE.Group(); hay.position.set(0.245, -0.11, 0); const strawM = std('#F1C84B', { emissive: '#4a3606' });
  for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1; const L = 0.08 + 0.09 * ((i * 7) % 10) / 10; const st = mesh(new THREE.CylinderGeometry(0.0042, 0.0028, L, 5), strawM); st.geometry.translate(0, L / 2, 0); st.userData.x = s * (1.05 + 0.08 * (i % 5)); st.rotation.set(st.userData.x, 0, ((i % 7) - 3) * 0.16); st.position.set(((i % 5) - 2) * 0.008, ((i % 3) - 1) * 0.006, s * 0.018); hay.add(st); }
  head.add(hay);

  // ---- breast collar with bells (always worn) ----
  const collar = new THREE.Group(); const band = mesh(new THREE.TorusGeometry(0.128, 0.027, 12, 40), velvet('#C8142C')); band.rotation.x = PI / 2; collar.add(band);
  const trim = mesh(new THREE.TorusGeometry(0.128, 0.008, 8, 40), std('#F2C250', { metalness: 0.7, roughness: 0.3, emissive: '#4d3506' })); trim.rotation.x = PI / 2; trim.position.y = 0.026; collar.add(trim);
  const bellM = std('#F6C84E', { metalness: 0.8, roughness: 0.24, emissive: '#5a3e06' }); const bells = [-0.75, 0, 0.75].map((a) => { const b = new THREE.Group(); b.add(ball(0.034, bellM), at(mesh(new THREE.BoxGeometry(0.036, 0.006, 0.006), std('#4a3006')), 0.002, -0.026, 0)); b.position.set(cos(a) * 0.148, -0.034, sin(a) * 0.148); collar.add(b); return b; });
  g.add(collar);

  const inv = new THREE.Matrix4(); const rest = V(0.56, 1.06, 0);
  g.userData = {
    head, bells, collar, rest,
    /** The world point in front of the antlers, between the ears: where a mitten pats. */
    forehead() { return V(0.075, 0.138, 0).applyMatrix4(head.matrixWorld); },
    nose() { return V(0.33, -0.055, 0).applyMatrix4(head.matrixWorld); },
    ringAt(side) { return V(0.02, 0.0, side * 0.135).applyMatrix4(collar.matrixWorld); },
    /** s: { pos, yaw, pitch, hooves: [4 world points], head: local point, face: {yaw, pitch, roll} (relative to the body),
     *  chew, blink, ears {perk, soft, flickL, flickR}, tail, hay, jingle, t, bob } */
    pose(s) {
      g.position.copy(s.pos); g.rotation.set(0, s.yaw, s.pitch || 0); g.updateMatrixWorld(true); inv.copy(g.matrixWorld).invert();
      const t = s.t || 0; const breathe = sin(t * 2.1) * 0.006; const bob = s.bob || 0;
      const y = 0.63 + bob;
      torso.set([V(-0.47, y + 0.03, 0), V(-0.34, y + 0.03, 0), V(-0.1, y - 0.01, 0), V(0.16, y + 0.005, 0), V(0.33, y + 0.045, 0), V(0.42, y + 0.07, 0)],
        [[0.05, 0.06], [0.185, 0.19], [0.195, 0.19], [0.215, 0.232 + breathe], [0.17, 0.19], [0.06, 0.08]], V(0, 0, 1), (k, up) => tmp.copy(cFur).lerp(cCream, max(ss(-0.45, -0.95, up) * 0.95, 0)));
      tail.position.set(-0.46, y + 0.09, 0); tail.rotation.set(0, (s.tail || 0) * 0.5, 0.45); rump.position.set(-0.425, y + 0.03, 0);
      // head and neck
      const h = (s.head || rest).clone(); h.y += bob * 0.7;
      head.position.copy(h); head.rotation.set(s.face?.roll || 0, s.face?.yaw || 0, s.face?.pitch || 0); head.updateMatrix(); head.updateMatrixWorld(true);
      const root = V(0.25, y + 0.08, 0); const nape = V(-0.065, -0.05, 0).applyMatrix4(head.matrix);
      const mid = root.clone().lerp(nape, 0.52); const lift = nape.y - root.y; mid.x += 0.02 - max(0, lift - 0.2) * 0.12; mid.y += max(0, 0.25 - lift) * 0.22;
      neck.set([root.clone().add(V(-0.08, -0.05, 0)), root, mid, nape, nape.clone().add(V(0.02, 0.015, 0))], [[0.1, 0.12], [0.135, 0.15], [0.092, 0.1], [0.085, 0.088], [0.06, 0.06]], V(0, 0, 1), (k, up) => tmp.copy(cFur).lerp(cCream, ss(-0.55, -0.95, up) * 0.8));
      const dir = nape.clone().sub(mid).normalize(); collar.position.copy(root).lerp(mid, 0.82); collar.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().lerp(mid.clone().sub(root).normalize(), 0.4).normalize()); collar.updateMatrixWorld(true);
      // legs: solved in the body's own frame to the hoof positions
      legs.forEach((L, i) => {
        const front = i < 2; const side = HOOF[i][1] < 0 ? -1 : 1;
        const w = s.hooves?.[i]; const foot = w ? w.clone().applyMatrix4(inv) : V(HOOF[i][0], 0, HOOF[i][1]);
        const top = front ? V(0.23, y - 0.02, side * 0.12) : V(-0.27, y + 0.02, side * 0.12);
        let points, radii;
        const fetlock = foot.clone().add(V(front ? -0.002 : -0.018, 0.092, 0));
        if (front) { const r = twoBone(top, fetlock, 0.285, 0.27, V(1, 0, 0)); const knee = r.mid; points = [top.clone().add(V(-0.02, 0.07, -side * 0.025)), top.clone().lerp(knee, 0.35), top.clone().lerp(knee, 0.75), knee, knee.clone().lerp(r.end, 0.45), r.end, foot.clone().add(V(0.004, 0.045, 0))]; radii = [[0.075, 0.1], [0.073, 0.082], [0.046, 0.05], [0.047, 0.05], [0.031, 0.033], [0.034, 0.036], [0.037, 0.037]]; foot.add(r.end.clone().sub(fetlock)); }
        else { const hock = fetlock.clone().add(V(-0.085, 0.17, 0)); const r = twoBone(top, hock, 0.24, 0.235, V(1, 0.15, 0)); const stifle = r.mid; const shift = r.end.clone().sub(hock); const low = fetlock.clone().add(shift); points = [top.clone().add(V(-0.01, 0.07, -side * 0.025)), top.clone().lerp(stifle, 0.55), stifle, stifle.clone().lerp(r.end, 0.55), r.end, low, foot.clone().add(shift).add(V(0.002, 0.045, 0))]; radii = [[0.085, 0.13], [0.082, 0.11], [0.056, 0.068], [0.038, 0.042], [0.042, 0.048], [0.033, 0.035], [0.037, 0.037]]; foot.add(shift); }
        L.l.set(points, radii, V(0, 0, 1), (k) => tmp.copy(cFur).lerp(cDark, ss(0.55, 0.9, k) * 0.75));
        L.hoof.position.copy(foot); L.hoof.rotation.z = w && foot.y > 0.04 && !s.pitch ? -min(0.5, foot.y * 4) : 0;
      });
      // face
      jaw.rotation.z = -(s.chew || 0) * 0.32 - (s.open || 0) * 0.25; jaw.position.z = (s.grind || 0) * 0.014;
      const E = s.ears || {};
      for (const e of ears) { const side = e.userData.s; const flick = side < 0 ? E.flickL || 0 : E.flickR || 0; e.rotation.set(side * (1.08 - (E.perk || 0) * 0.34 + flick), 0, 0.12 + (E.soft || 0) * 0.5); }
      for (const lid of lids) { const k = clamp01(s.blink || 0); lid.rotation.z = 0.72 - k * 2.2; }
      for (const b of brows) b.position.y = (s.brow || 0) * 0.008;
      hay.visible = (s.hay || 0) > 0.02; hay.scale.setScalar(max(0.001, s.hay || 0)); hay.position.y = -0.11 - (s.chew || 0) * 0.014; hay.children.forEach((st, i) => { st.rotation.x = st.userData.x + sin(t * 7 + i * 1.7) * 0.07 * (s.chew || 0); });
      bells.forEach((b, i) => { b.position.y = -0.034 + (s.jingle || 0) * 0.012 * sin(t * 20 + i * 2.1); b.rotation.z = (s.jingle || 0) * 0.3 * sin(t * 17 + i); });
      g.updateMatrixWorld(true);
    },
  };
  return g;
}
