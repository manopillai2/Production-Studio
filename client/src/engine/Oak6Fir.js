// "The House in the Old Oak" (episode 40): the child-sized fir with its spiral of lights, the red ribbon and its bow.
// The bough builder is the one from Christmas Tree V5 / Bells V3 (re-exported, not changed). New file; opt-in (oak6fir, oak6ribbon, oak6bow).
//   oak6fir {H, R, wake:{at,dur}, lit:0..1, light:{at}}   bow mount = top of the tree: OAK.FIR + (0, H, 0)
//   oak6ribbon {len:[[u, metres]…], wrap:[[u, 0..1]…], roll:true}: ends are placed every frame by Oak6Perform (hands) via eq.setEnds(A, B)
//   oak6bow {at, dur, size}
import * as THREE from 'three';
import { boughFir } from './Tree5Fir.js';
import { OAK, keyed, std, mesh, free, at, glow, ease, clamp01, rnd } from './Oak6Base.js';

export { boughFir };
const { PI, sin, cos, min, max, sqrt } = Math;
const satin = () => new THREE.MeshPhysicalMaterial({ color: '#C8102E', roughness: 0.38, sheen: 1, sheenColor: new THREE.Color('#F0405A'), sheenRoughness: 0.35, side: THREE.DoubleSide, emissive: '#2A0006', emissiveIntensity: 0.5 });

function oak6fir(p) {
  const H = p.H ?? 0.84, R = p.R ?? 0.38; const g = new THREE.Group();
  const f = boughFir({ H, R, y0: H * 0.1, tiers: 14, most: 16, least: 5, leaf: 0.17, step: 0.1, seed: 7, snow: 0 }); g.add(f.group);
  const rug = mesh(new THREE.CylinderGeometry(R * 0.7, R * 0.78, 0.08, 18), std('#B32A38', { roughness: 0.9 })); rug.position.y = 0.04; g.add(rug); // a little round skirt
  const n = 44; const bulbs = []; const cols = ['#FFC878', '#FF9AA8', '#9DEBCB', '#FFE08A'];
  for (let i = 0; i < n; i++) { const k = i / (n - 1); const y = 0.1 + (H - 0.2) * k; const r = (R * (1 - k) ** 0.9 + R * 0.06) * 0.78; const a = k * PI * 2 * 5.5; const col = cols[i % 4];
    const s = glow(col, 0.1, 0); s.position.set(sin(a) * r, y, cos(a) * r); g.add(s); const b = mesh(new THREE.SphereGeometry(0.014, 8, 6), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }), false); b.position.copy(s.position); g.add(b); bulbs.push({ s, b, k }); }
  const light = new THREE.PointLight('#FFC27A', 0, 3, 1.6); light.position.set(0, H * 0.55, 0.2); g.add(light);
  free(g);
  const top = new THREE.Vector3(OAK.FIR[0], OAK.FIR[1] + H, OAK.FIR[2]);
  return { group: g, height: H, tips: f.tips, top, pose(u) {
    let all = 0;
    bulbs.forEach(({ s, b, k }, i) => { const lit = p.wake ? clamp01((u - (p.wake.at + (p.wake.dur ?? 1.9) * k)) / 0.35) : (p.lit ?? 0); const tw = 0.9 + 0.1 * sin(u * 2 + i * 1.7); s.material.opacity = 0.85 * ease(lit) * tw; b.material.color.set(cols[i % 4]).multiplyScalar(0.18 + 0.82 * ease(lit)); if (k > 0.99) all = ease(lit); });
    light.intensity = 1.2 * (p.wake ? all : (p.lit ?? 0)) * (p.dim ?? 1);
  } };
}

function oak6ribbon(p) {
  const g = new THREE.Group(); const N = 28; const geo = new THREE.BufferGeometry(); const pos = new Float32Array((N + 1) * 2 * 3); const idx = [];
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); const strip = new THREE.Mesh(geo, satin()); strip.frustumCulled = false; strip.castShadow = false; g.add(strip);
  const roll = new THREE.Group(); const rm = satin(); const spool = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.075, 18), rm, false); spool.rotation.z = PI / 2; roll.add(spool); roll.add(mesh(new THREE.TorusGeometry(0.052, 0.008, 6, 18), std('#E8B23A'), false)); g.add(roll);
  free(g);
  const state = { A: new THREE.Vector3(0, 0, 0), B: new THREE.Vector3(0, 0, 0), u: 0, top: new THREE.Vector3(...(p.top || [OAK.FIR[0], OAK.FIR[1] + 0.82, OAK.FIR[2]])) };
  const build = () => {
    const u = state.u; const A = state.A, B = state.B; const Lr = keyed(p.len, u, 0.02); const w = keyed(p.wrap, u, 0); const d = max(0.05, A.distanceTo(B));
    const sag = Lr > d ? sqrt(3 * d * (Lr - d) / 8) : 0; const m1 = A.clone().lerp(B, 0.5); m1.y -= sag;
    const T = state.top; const pts = [A.clone()];
    const tied = w > 0.001; const side = new THREE.Vector3(0, 0, 1);
    if (tied) { const around = [T.clone().add(new THREE.Vector3(0.07, 0.0, 0.08)), T.clone().add(new THREE.Vector3(-0.08, 0.02, 0.07)), T.clone().add(new THREE.Vector3(-0.07, 0.0, -0.08)), T.clone().add(new THREE.Vector3(0.08, 0.03, -0.07))];
      pts.push(A.clone().lerp(m1, 0.5).lerp(around[0], w)); around.forEach((q) => pts.push(m1.clone().lerp(q, w))); pts.push(B.clone().lerp(m1, 0.5).lerp(around[3], w)); }
    else { pts.push(A.clone().lerp(m1, 0.5)); pts.push(m1); pts.push(m1.clone().lerp(B, 0.5)); }
    pts.push(B.clone()); const curve = new THREE.CatmullRomCurve3(pts); const P = geo.attributes.position; const vis = clamp01(Lr / max(0.05, d + sag * 1.3)); const showFrac = Lr < 0.06 ? 0 : 1;
    for (let i = 0; i <= N; i++) { const k = (i / N) * (showFrac ? 1 : 0.0001); const c = curve.getPoint(k); const t = curve.getTangent(k); const side2 = new THREE.Vector3().crossVectors(t, new THREE.Vector3(0, 1, 0)); if (side2.lengthSq() < 1e-6) side2.set(1, 0, 0); side2.normalize().multiplyScalar(0.024); const tw = sin(k * 9 + u) * 0.4; side2.applyAxisAngle(t, tw);
      P.setXYZ(i * 2, c.x - side2.x, c.y - side2.y, c.z - side2.z); P.setXYZ(i * 2 + 1, c.x + side2.x, c.y + side2.y, c.z + side2.z); }
    P.needsUpdate = true; strip.visible = showFrac > 0; roll.position.copy(A); roll.visible = p.roll !== false && (w < 0.99) && Lr < Math.max(0.7, d + 0.1); roll.rotation.y = 0.0; roll.rotation.x = u * 3 * (Lr > 0.1 && Lr < 1.2 ? 1 : 0);
  };
  return { group: g, invisible: true, height: 0.1, fixed: true, setEnds(A, B) { state.A.copy(A); state.B.copy(B); }, pose(u) { state.u = u; build(); } };
}

function oak6bow(p) {
  const g = new THREE.Group(); const m = satin(); const s = p.size ?? 1;
  const strap = mesh(new THREE.TorusGeometry(0.045 * s, 0.012 * s, 8, 24), m, false); strap.rotation.x = PI / 2; g.add(strap);
  const loops = [-1, 1].map((d) => { const q = new THREE.Group(); const t = mesh(new THREE.TorusGeometry(0.085 * s, 0.021 * s, 10, 28), m, false); t.scale.set(1, 0.62, 0.5); t.rotation.z = d * 0.25; t.position.x = d * 0.09 * s; q.add(t); g.add(q); return q; });
  const tails = [-1, 1].map((d) => { const q = new THREE.Group(); const t = mesh(new THREE.BoxGeometry(0.045 * s, 0.17 * s, 0.01 * s), m, false); t.position.set(d * 0.04 * s, -0.1 * s, 0.02 * s); t.rotation.z = d * 0.28; q.add(t); g.add(q); return q; });
  const knot = mesh(new THREE.SphereGeometry(0.04 * s, 12, 8), m, false); g.add(knot); const shine = glow('#FFF0D0', 0.4 * s, 0); shine.position.z = 0.07; g.add(shine);
  free(g);
  return { group: g, invisible: true, height: 0.2, pose(u) { const k = clamp01((u - p.at) / (p.dur ?? 1.26)); const a = ease(k / 0.3), b = ease((k - 0.3) / 0.4), c = ease((k - 0.7) / 0.3);
    strap.visible = knot.visible = a > 0.01; strap.scale.setScalar(max(0.01, a)); knot.scale.setScalar(max(0.01, a)); loops.forEach((q) => { q.visible = b > 0.01; q.scale.setScalar(max(0.01, b)); }); tails.forEach((q) => { q.visible = c > 0.01; q.scale.set(1, max(0.01, c), 1); });
    const q = clamp01((u - p.at - (p.dur ?? 1.26)) / 1.2); shine.material.opacity = 0.5 * sin(PI * q); g.visible = u >= p.at; } };
}

const BUILD = { oak6fir, oak6ribbon, oak6bow };
export function buildOak6Fir(e) { const f = BUILD[e.type]; if (!f) return null; const eq = { seats: {}, height: 0, ...f(e) }; if (e.type === 'oak6fir') eq.group.position.set(...OAK.FIR); else if (e.type === 'oak6bow') eq.group.position.set(OAK.FIR[0], OAK.FIR[1] + (e.H ?? 0.84) - 0.02, OAK.FIR[2]); eq.fixed = true; return eq; }
