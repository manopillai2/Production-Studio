// Episode 66 v3: the Cloud Garden, the star-flower portals, the angels' dress (robes, sashes, wing tips, flower crowns, halos), flight
// trails and the hosts' rising song sparkles (PLAN-V3 sections 4-5). Everything is built in code (0 credits) and is a pure function of
// song time. The garden is a separate place at y 300, seen only before 2.8 s; the portals open on their cue and close after the flights.
import * as THREE from 'three';
import { GARDEN, PORTALS, HOSTS } from './Silent66Lab.js';

const { sin, cos, PI, max, min, abs, floor } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
const C = (h) => new THREE.Color(h);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const backOut = (u) => { const c = clamp(u), s = 1.70158; return 1 + (s + 1) * (c - 1) ** 3 + s * (c - 1) ** 2; };
const rng = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, fog: false, ...o });
const glow = (o = {}) => ({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, ...o });
const PASTEL = ['#FF9EC8', '#FFC48A', '#FFE38A', '#B8F2C8', '#9ED8FF', '#C6B8FF'].map(C);

/** the angels' looks (PLAN-V3 5): robe, wing tip(s), crown kind, crown colours, trail colour */
export const LOOKS = {
  glory: { robe: '#FFF4DC', sash: '#FF8FB8', tips: ['#FFC6E2', '#C6B8FF'], crown: 'blossom', colours: ['#FFB3D1', '#FFE38A', '#B8E0FF'], trail: '#FFD3EC', hem: '#F5C451' },
  hostA: { robe: '#FFC9DD', sash: '#F2C14E', tips: ['#FF9EC8'], crown: 'daisy', colours: ['#FFFFFF'], trail: '#FF9ED2' },
  hostB: { robe: '#BFE3FF', sash: '#F2C14E', tips: ['#8FC8FF'], crown: 'star', colours: ['#FFE07A'], trail: '#8FF0F0' },
  hostC: { robe: '#FFE9A6', sash: '#F2C14E', tips: ['#FFCF5A'], crown: 'rosebud', colours: ['#FF7FA8'], trail: '#FFD25A' },
  hostD: { robe: '#DCCBFF', sash: '#F2C14E', tips: ['#B69CFF'], crown: 'bluebell', colours: ['#7FA0FF'], trail: '#C9A8FF' },
};

// ------------------------------------------------------------------ dress
function dress(A, L) {
  A.obj.traverse((o) => {
    if (!o.isMesh) return;
    const ms = [].concat(o.material).map((m) => {
      if (!m) return m; const n = m.name || '';
      if (/robe|sleeve|collar/i.test(n)) { m = m.clone(); m.color.copy(C(L.robe)); }
      else if (/sash|ribbon|bow/i.test(n)) { m = m.clone(); m.color.copy(C(L.sash)); }
      else if (/wingFeather/i.test(n)) { m = m.clone(); m.vertexColors = true; m.emissive = C('#FFF0F8'); m.emissiveIntensity = 0.12; }
      return m;
    });
    o.material = Array.isArray(o.material) ? ms : ms[0];
    // wing tips: white at the root -> the tip colour(s), a vertex gradient by distance from the wing root
    if (/wing[LR]$/.test(o.name) && o.geometry.attributes.color) {
      const g = o.geometry = o.geometry.clone(); const P = g.attributes.position, Cc = g.attributes.color; const p = V();
      let root = null, rx = Infinity; for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); if (abs(p.x) < rx) { rx = abs(p.x); root = p.clone(); } }
      let far = 0; for (let i = 0; i < P.count; i++) far = max(far, p.fromBufferAttribute(P, i).distanceTo(root));
      const stops = [C('#FFFFFF'), ...L.tips.map(C)]; const c = new THREE.Color();
      for (let i = 0; i < P.count; i++) {
        const d = clamp((p.fromBufferAttribute(P, i).distanceTo(root) / far - 0.35) / 0.65) * (stops.length - 1); const k = min(stops.length - 2, floor(d));
        c.copy(stops[k]).lerp(stops[k + 1], mj(d - k)); Cc.setXYZ(i, Cc.getX(i) * c.r, Cc.getY(i) * c.g, Cc.getZ(i) * c.b);
      }
      Cc.needsUpdate = true;
    }
    // Glory: gold star dots round the hem (vertex colour over the cream robe)
    if (L.hem && /_robe$/.test(o.name)) {
      const g = o.geometry = o.geometry.clone(); const P = g.attributes.position; const col = new Float32Array(P.count * 3); const p = V(); const gold = C(L.hem).multiply(C(L.robe).clone().setRGB(1 / C(L.robe).r, 1 / C(L.robe).g, 1 / C(L.robe).b));
      let lo = Infinity; for (let i = 0; i < P.count; i++) lo = min(lo, p.fromBufferAttribute(P, i).y);
      for (let i = 0; i < P.count; i++) {
        p.fromBufferAttribute(P, i); const a = (Math.atan2(p.x, p.z) / (2 * PI) + 1) * 14; const dot = abs((a % 1) - 0.5) < 0.22 && p.y - lo > 0.012 && p.y - lo < 0.05; const band = p.y - lo < 0.012;
        const c = dot || band ? gold : C('#FFFFFF'); col.set([c.r, c.g, c.b], i * 3);
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); for (const m of [].concat(o.material)) { m.vertexColors = true; }
    }
  });
}

/** one little flower of a crown kind */
function flower(kind, color, size) {
  const g = new THREE.Group(); const em = (c, i = 0.35) => std(c, { emissive: C(c), emissiveIntensity: i, roughness: 0.6 });
  if (kind === 'blossom' || kind === 'daisy') {
    const n = kind === 'daisy' ? 8 : 5; const pm = em(color, 0.3);
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(size * 0.42, 8, 6), pm); const a = (i / n) * 2 * PI; m.scale.set(1, 0.35, kind === 'daisy' ? 0.55 : 0.85); m.position.set(cos(a) * size * 0.5, 0, sin(a) * size * 0.5); m.rotation.y = -a; g.add(m); }
    const c = new THREE.Mesh(new THREE.SphereGeometry(size * 0.28, 8, 6), em(kind === 'daisy' ? '#FFD84A' : '#FFF6D8', 0.45)); c.position.y = size * 0.08; g.add(c);
  } else if (kind === 'star') {
    const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? size * 0.32 : size * 0.75; const a = (i / 10) * 2 * PI + PI / 2; if (i) s.lineTo(cos(a) * r, sin(a) * r); else s.moveTo(cos(a) * r, sin(a) * r); }
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: size * 0.18, bevelEnabled: false }), em(color, 0.6)); m.rotation.x = -PI / 2.6; g.add(m);
  } else if (kind === 'rosebud') {
    const b = new THREE.Mesh(new THREE.SphereGeometry(size * 0.48, 10, 8), em(color, 0.3)); b.scale.set(1, 1.25, 1); b.position.y = size * 0.25; g.add(b);
    for (const a of [0, 2.1, 4.2]) { const l = new THREE.Mesh(new THREE.SphereGeometry(size * 0.3, 6, 4), em('#7BC47F', 0.15)); l.scale.set(0.5, 0.25, 1); l.position.set(cos(a) * size * 0.4, 0, sin(a) * size * 0.4); g.add(l); }
  } else { // bluebell
    const b = new THREE.Mesh(new THREE.ConeGeometry(size * 0.45, size * 0.8, 10, 1, true), em(color, 0.35)); b.material.side = THREE.DoubleSide; b.rotation.x = PI; b.position.y = size * 0.1; g.add(b);
  }
  return g;
}

/** halo and crown riding the head bone (set each frame from the head's own frame) */
function headwear(A, L) {
  const scale = A.headHalf / 0.219; A.holder.updateMatrixWorld(true); const top = A.headPoint().y - A.pos('Head').y; // crown height over the head bone
  const g = new THREE.Group(); g.name = `silent66_headwear_${A.name || ''}`;
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.11 * scale, 0.012 * scale, 10, 48), std('#FFD873', { emissive: C('#FFD873'), emissiveIntensity: 0.8, roughness: 0.35 }));
  halo.rotation.x = PI / 2 - 20 * PI / 180; halo.castShadow = false; halo.receiveShadow = false; g.add(halo);
  const crown = new THREE.Group(); const n = 7; const rr = A.headHalf * 0.82;
  for (let i = 0; i < n; i++) {
    const a = -PI * 0.62 + (i / (n - 1)) * PI * 1.24; const f = flower(L.crown, L.colours[i % L.colours.length], 0.034 * scale);
    f.position.set(sin(a) * rr, -A.headHalf * 0.12 - 0.012 * cos(a), cos(a) * rr * 0.92); f.rotation.set(cos(a) * 0.5, a, -sin(a) * 0.5); crown.add(f);
  }
  g.add(crown);
  return { g, halo, crown, top };
}

// ------------------------------------------------------------------ the Cloud Garden (a separate group at y 300)
function cloudLump(R, r, colors, em = 0.25) {
  const g = new THREE.Group(); const n = 4 + floor(R() * 4);
  for (let i = 0; i < n; i++) {
    const c = colors[floor(R() * colors.length)]; const m = new THREE.Mesh(new THREE.SphereGeometry(r * (0.45 + R() * 0.4), 14, 10), std(c, { emissive: C(c), emissiveIntensity: em, roughness: 1 }));
    m.position.set((R() - 0.5) * r * 1.4, (R() - 0.3) * r * 0.4, (R() - 0.5) * r * 0.8); m.scale.y = 0.72; g.add(m);
  }
  return g;
}
function buildGarden() {
  const G = new THREE.Group(); G.name = 'silent66_cloudGarden'; G.position.set(0, GARDEN.y, 0); G.userData.noCollide = true; const R = rng(6601);
  // the heaven sky: top #8A7BE8, mid #F4B8E0, horizon #FFE6C8 (vertex gradient on an inside-out sphere)
  const sky = new THREE.SphereGeometry(80, 32, 20); const col = []; const p = V(); const top = C('#8A7BE8'), mid = C('#F4B8E0'), hor = C('#FFE6C8'); const c = new THREE.Color();
  for (let i = 0; i < sky.attributes.position.count; i++) { p.fromBufferAttribute(sky.attributes.position, i); const u = p.y / 80; if (u > 0.25) c.copy(mid).lerp(top, mj((u - 0.25) / 0.6)); else c.copy(hor).lerp(mid, mj((u + 0.1) / 0.35)); col.push(c.r, c.g, c.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  G.add(new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })));
  // the cloud floor they stand on
  const floorM = new THREE.Mesh(new THREE.CylinderGeometry(7, 6, 0.3, 40), std('#FFF6FB', { emissive: C('#FBE8F6'), emissiveIntensity: 0.25, roughness: 1 })); floorM.position.y = -0.16; G.add(floorM);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * PI; const l = cloudLump(R, 1.0 + R() * 0.6, ['#FFFFFF', '#FBE8F6', '#E9E2FF']); l.position.set(cos(a) * 6.6, -0.15, sin(a) * 6.6); G.add(l); }
  // ~40 cloud lumps 0.8-2.0 m around and below (kept off the lens line and the faces)
  for (let i = 0; i < 40; i++) {
    const a = R() * 2 * PI; const d = 8 + R() * 22; const l = cloudLump(R, 0.8 + R() * 1.2, ['#FFFFFF', '#FBE8F6', '#E9E2FF']);
    l.position.set(cos(a) * d, -4 + R() * 9, sin(a) * d - (sin(a) > 0.6 ? 14 : 0)); G.add(l);
  }
  // three floating islands with candy trees
  const crowns = ['#FF9EC8', '#9ED8FF', '#FFE38A', '#B8F2C8'];
  [[-9, 3.2, -12, 2.2], [10, 2.0, -14, 2.6], [1.5, 6.0, -22, 3.0]].forEach(([x, y, z, r], k) => {
    const I = new THREE.Group(); I.position.set(x, y, z);
    const rock = new THREE.Mesh(new THREE.ConeGeometry(r, r * 1.4, 9), std('#E8D9F2', { emissive: C('#F4E6FF'), emissiveIntensity: 0.15 })); rock.rotation.x = PI; rock.position.y = -r * 0.7; I.add(rock);
    const lawn = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, 0.18, 18), std('#BDEFC4', { emissive: C('#BDEFC4'), emissiveIntensity: 0.2 })); I.add(lawn);
    for (let j = 0; j < 4; j++) {
      const a = R() * 2 * PI, d = R() * r * 0.6; const h = 0.8 + R() * 0.7;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, h, 7), std('#F7E3C0')); trunk.position.set(cos(a) * d, h / 2, sin(a) * d); I.add(trunk);
      const cc = crowns[(j + k) % crowns.length]; const cr = new THREE.Mesh(new THREE.SphereGeometry(0.42 + R() * 0.2, 14, 10), std(cc, { emissive: C(cc), emissiveIntensity: 0.35 })); cr.position.set(cos(a) * d, h + 0.3, sin(a) * d); I.add(cr);
    }
    G.add(I);
  });
  // a rainbow arc of 6 bands, radius 9-9.6 m, behind the hosts
  ['#FF6B8A', '#FFA552', '#FFE066', '#7EE08A', '#6BB8FF', '#B48CFF'].forEach((h, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(9.6 - i * 0.12, 0.06, 6, 96, PI), new THREE.MeshBasicMaterial({ color: h, ...glow({ opacity: 0.55, blending: THREE.NormalBlending }) }));
    m.position.set(0, -1.2, -12); G.add(m);
  });
  // pearl pillars with a golden arch (the door home), well behind the hosts
  for (const x of [-1.9, 1.9]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.0, 16), std('#FBF4EE', { emissive: C('#FFF4FA'), emissiveIntensity: 0.25, roughness: 0.3 })); pl.position.set(x, 1.5, -5.2); G.add(pl); }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.09, 10, 40, PI), std('#F5C451', { emissive: C('#F5C451'), emissiveIntensity: 0.5, roughness: 0.35 })); arch.position.set(0, 3.0, -5.2); G.add(arch);
  // 300 coloured sparkles
  const sp = new THREE.BufferGeometry(); const pos = [], cols = [];
  for (let i = 0; i < 300; i++) { pos.push((R() - 0.5) * 24, R() * 9 - 1, -R() * 18 + 2); const k = PASTEL[floor(R() * PASTEL.length)]; cols.push(k.r, k.g, k.b); }
  sp.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sp.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const sparkles = new THREE.Points(sp, new THREE.PointsMaterial({ size: 0.07, vertexColors: true, ...glow({ opacity: 0.9 }) })); G.add(sparkles);
  G.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  return { G, sparkles };
}

// ------------------------------------------------------------------ a star-flower portal
function buildPortal(name, P, facing) {
  const g = new THREE.Group(); g.name = `silent66_portal_${name}`; g.userData.noCollide = true; g.position.set(...P.c);
  g.lookAt(V(...facing)); const R = P.r; const inner = new THREE.Group(); g.add(inner);
  // the rim: 12 soft petal lobes (a tube on a sine-modulated circle, tube 0.06 R), pastel rainbow, additive
  const pts = []; for (let i = 0; i < 240; i++) { const a = (i / 240) * 2 * PI; const r = R * (1 + 0.07 * sin(12 * a)); pts.push(V(cos(a) * r, sin(a) * r, 0)); }
  const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, 0.06 * R, 8, true); const tc = []; const c = new THREE.Color();
  for (let i = 0; i < tube.attributes.position.count; i++) { const x = tube.attributes.position.getX(i), y = tube.attributes.position.getY(i); const u = ((Math.atan2(y, x) / (2 * PI)) + 1) % 1 * PASTEL.length; const k = floor(u); c.copy(PASTEL[k % PASTEL.length]).lerp(PASTEL[(k + 1) % PASTEL.length], u - k); tc.push(c.r, c.g, c.b); }
  tube.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3));
  const rim = new THREE.Mesh(tube, new THREE.MeshBasicMaterial({ vertexColors: true, ...glow({ opacity: 0.95 }) })); inner.add(rim);
  // the inside: radial gradient #FFF6E0 -> #F4B8E0 -> #8A7BE8, then two turning cloud layers (vertex blotches) and glints
  const disc = (seed, op, blot) => {
    const d = new THREE.RingGeometry(0.001, R * 0.97, 64, 10); const dc = []; const Rr = rng(seed); const a = C('#FFF6E0'), b = C('#F4B8E0'), e = C('#8A7BE8');
    for (let i = 0; i < d.attributes.position.count; i++) { const x = d.attributes.position.getX(i), y = d.attributes.position.getY(i); const u = Math.hypot(x, y) / R; c.copy(u < 0.5 ? a : b).lerp(u < 0.5 ? b : e, u < 0.5 ? u / 0.5 : (u - 0.5) / 0.5); if (blot) c.multiplyScalar(0.55 + 0.9 * Rr() * Rr()); dc.push(c.r, c.g, c.b); }
    d.setAttribute('color', new THREE.Float32BufferAttribute(dc, 3)); return new THREE.Mesh(d, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, ...glow({ opacity: op }) }));
  };
  const core = disc(1, 0.75, false); const c1 = disc(7, 0.32, true); const c2 = disc(13, 0.26, true); c1.position.z = 0.01; c2.position.z = 0.02; inner.add(core, c1, c2);
  // glints inside, and the 120-sparkle burst on opening
  const mk = (n, seed, spread, size) => { const G2 = new THREE.BufferGeometry(); const Rr = rng(seed); const base = [], cols = []; for (let i = 0; i < n; i++) { const a = Rr() * 2 * PI, r = Math.sqrt(Rr()) * spread; base.push(cos(a) * r, sin(a) * r, (Rr() - 0.5) * 0.3); const k = PASTEL[floor(Rr() * PASTEL.length)]; cols.push(k.r, k.g, k.b); } G2.setAttribute('position', new THREE.Float32BufferAttribute(base.slice(), 3)); G2.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); G2.userData.base = base; G2.userData.R = Array.from({ length: n }, () => 0.6 + Rr() * 0.8); return new THREE.Points(G2, new THREE.PointsMaterial({ size, vertexColors: true, ...glow({ opacity: 0.95 }) })); };
  const glints = mk(40, 21, R * 0.85, 0.05 * R); glints.position.z = 0.03; inner.add(glints);
  const burst = mk(120, 33, R * 0.3, 0.07 * R); g.add(burst);
  // the soft light cone down to the ground (open cone, opacity 0.12)
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.6, R * 1.6, P.c[1], 32, 1, true), new THREE.MeshBasicMaterial({ color: '#FFE6F4', side: THREE.DoubleSide, ...glow({ opacity: 0.12 }) }));
  const coneHolder = new THREE.Group(); coneHolder.position.set(...P.c); cone.position.y = -P.c[1] / 2; coneHolder.add(cone);
  g.traverse((o) => { if (o.isMesh || o.isPoints) { o.castShadow = false; o.receiveShadow = false; o.raycast = () => {}; } }); cone.raycast = () => {};
  return { g, inner, rim, c1, c2, glints, burst, cone, coneHolder, P, mats: [rim, core, c1, c2, glints, burst, cone].map((m) => [m.material, m.material.opacity]) };
}
function poseOpen(Pt, t) {
  const [o, od] = Pt.P.open, [cz, cd] = Pt.P.close;
  const k = t < cz ? (t <= o ? 0 : backOut((t - o) / od)) : 1 - mj((t - cz) / cd); const vis = k > 0.002;
  Pt.g.visible = vis; Pt.coneHolder.visible = vis; if (!vis) return 0;
  const soft = mj((t - o) / (od * 0.9)) * (t < cz ? 1 : 1 - mj((t - cz) / cd)); // the portal fades in softly (no white flash)
  Pt.inner.scale.setScalar(max(0.001, k)); Pt.rim.rotation.z = 0.3 * t; Pt.c1.rotation.z = 0.11 * t; Pt.c2.rotation.z = -0.07 * t + 1; Pt.glints.rotation.z = -0.2 * t;
  for (const [m, op] of Pt.mats) m.opacity = op * soft;
  // burst: 120 sparkles fly out over 1.4 s from the opening
  const u = (t - o) / 1.4; const B = Pt.burst.geometry; const base = B.userData.base; const P = B.attributes.position;
  Pt.burst.visible = u > 0 && u < 1;
  if (Pt.burst.visible) { for (let i = 0; i < P.count; i++) { const s = 1 + u * 6 * B.userData.R[i]; P.setXYZ(i, base[i * 3] * s, base[i * 3 + 1] * s - u * u * 0.6 * Pt.P.r, base[i * 3 + 2] + u * 0.8 * B.userData.R[i]); } P.needsUpdate = true; Pt.burst.material.opacity = 0.95 * (1 - u); }
  return k;
}

// ------------------------------------------------------------------ flight trails and the hosts' song sparkles
function trail(color) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(30 * 3), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(30 * 3), 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.06, vertexColors: true, ...glow({ opacity: 1 }) })); pts.frustumCulled = false; pts.userData.c = C(color); return pts;
}
function songSparks(color, seed) {
  const n = 26; const g = new THREE.BufferGeometry(); const Rr = rng(seed); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  g.userData.seed = Array.from({ length: n }, () => [Rr(), Rr() * 2 * PI, 0.12 + Rr() * 0.2, PASTEL[floor(Rr() * PASTEL.length)].clone().lerp(C(color), 0.5)]);
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.05, vertexColors: true, ...glow({ opacity: 1 }) })); pts.frustumCulled = false; return pts;
}

export function buildAngels(stage) {
  const root = new THREE.Group(); root.name = 'silent66_angels'; root.userData.noCollide = true; stage.group.add(root);
  const A = stage.actors; const angels = ['glory', ...HOSTS.map((k) => `host${k}`)].filter((n) => A[n]);
  const wear = {};
  for (const n of angels) { dress(A[n], LOOKS[n]); wear[n] = headwear(A[n], LOOKS[n]); root.add(wear[n].g); }
  const garden = buildGarden(); root.add(garden.G);
  const portals = { meadow: buildPortal('meadow', PORTALS.meadow, [0.2, 0.62, 0.4]), ridge: buildPortal('ridge', PORTALS.ridge, [10.9, 3.4, -20.2]) };
  for (const P of Object.values(portals)) root.add(P.g, P.coneHolder);
  const trails = Object.fromEntries(angels.map((n) => [n, trail(LOOKS[n].trail)])); for (const p of Object.values(trails)) root.add(p);
  const sparks = Object.fromEntries(HOSTS.map((k, i) => [`host${k}`, songSparks(LOOKS[`host${k}`].trail, 900 + i)])); for (const p of Object.values(sparks)) root.add(p);
  const F = stage.body.flights; const S = stage.body.S;

  return {
    group: root, garden, portals,
    /** the Cloud Garden's own light (before 2.8 s): soft, bright, pastel; otherwise the night light is kept */
    light(t, L) {
      if (t >= 2.8 || !L) return L;
      const cine = { ...(L.cine || {}) };
      cine.hemi = { ...(cine.hemi || {}), sky: '#FFF2FB', ground: '#EADFFF', i: 0.95 }; cine.sun = { ...(cine.sun || {}), color: '#FFF3E6', i: 1.7 }; cine.rim = { ...(cine.rim || {}), color: '#FFE0F4', i: 1.0 }; cine.bg = '#F4B8E0';
      return { ...L, cine, grade: { ...(L.grade || {}), exposure: 1.04, sat: 1.08, contrast: 1.02, vignette: 0.18, bloom: 0.5, threshold: 0.8 } };
    },
    update(t) {
      garden.G.visible = t < 2.8;
      if (garden.G.visible) garden.sparkles.rotation.y = 0.02 * sin(t * 0.8);
      for (const P of Object.values(portals)) poseOpen(P, t);
      // halos and crowns ride the head (in the head's own frame: y up, z forward); the halo bobs 1 cm at 0.5 Hz
      for (const n of angels) {
        const a = A[n]; const W = wear[n]; W.g.visible = a.holder.visible; if (!W.g.visible) continue;
        const hq = a.b.Head.getWorldQuaternion(Q()).multiply(a.restQ.Head.clone().invert());
        W.g.position.copy(a.pos('Head')); W.g.quaternion.copy(hq);
        W.halo.position.set(0, W.top + 0.10 + 0.01 * sin(2 * PI * 0.5 * t + n.length), -0.04); W.crown.position.set(0, W.top, 0);
        W.g.updateMatrixWorld(true);
      }
      // trails: 30 points over the last 1.2 s of each flight path (hip height), fading
      for (const n of angels) {
        const P = trails[n]; const pos = P.geometry.attributes.position, col = P.geometry.attributes.color; let any = false;
        for (let i = 0; i < 30; i++) {
          const tk = t - i * 0.04; let p = null;
          if (A[n].holder.visible) for (const f of F[n] || []) if (tk >= f.t0 && tk <= f.t1 && t <= f.t1 + 1.2) { p = f.g.at(tk).p; p.y += S[n].hipY * 0.9; }
          if (p) { const j = sin(i * 2.3 + n.length) * 0.05; pos.setXYZ(i, p.x + j, p.y + cos(i * 1.7) * 0.05, p.z - j); const k = (1 - i / 30) ** 1.5; col.setXYZ(i, P.userData.c.r * k, P.userData.c.g * k, P.userData.c.b * k); any = true; }
          else { pos.setXYZ(i, 0, -50, 0); col.setXYZ(i, 0, 0, 0); }
        }
        pos.needsUpdate = col.needsUpdate = true; P.visible = any;
      }
      // the hosts "sing" with their bodies: a stream of coloured sparkles rises from each (72.28 until the wave goodbye)
      for (const [n, P] of Object.entries(sparks)) {
        const w = mj((t - 72.0) / 0.6) * (1 - mj((t - 84.6) / 0.6)); P.visible = w > 0.01 && A[n].holder.visible; if (!P.visible) continue;
        const base = A[n].pos('Spine2'); const pos = P.geometry.attributes.position, col = P.geometry.attributes.color;
        P.geometry.userData.seed.forEach(([s, a, r, c], i) => { const u = (t * 0.45 + s) % 1; pos.setXYZ(i, base.x + cos(a + u * 3) * r * (0.6 + u), base.y + 0.15 + u * 1.3, base.z + sin(a + u * 3) * r * (0.6 + u)); const k = w * sin(PI * u); col.setXYZ(i, c.r * k, c.g * k, c.b * k); });
        pos.needsUpdate = col.needsUpdate = true;
      }
      root.updateMatrixWorld(true);
    },
  };
}
