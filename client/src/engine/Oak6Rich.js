// "Bunny and Robin's Christmas" (episode 40), 3 Dec 2026 rework (user feedback on preview v3): a richer world. New file, opt-in only:
// equipment type oak6rich {village, forest, props, decor, crown}. Older films never use it, so they render the same.
//   village : colourful cottages with glowing windows in a ring round the oak (the town the children live in), snowy roofs
//   forest  : instanced snowy firs behind and between the cottages (a forest effect, cheap: 7 draw calls)
//   props   : gifts, a snowman, a sled, candy-cane lamps and lanterns standing round the old oak inside the fence
//   decor   : treehouse trim, a light garland on the eaves, a wreath on the door (exterior shots only)
//   crown   : leafy, snow-dusted evergreen clusters with fairy lights on the oak's boughs and a star at the top (no more bare wood)
import * as THREE from 'three';
import { OAK, std, mesh, free, at, glow, rnd } from './Oak6Base.js';
import { snowman9, stocking9 } from './Oak9.js';

const { PI, sin, cos, atan2, hypot } = Math;
const [CX, CZ] = OAK.C; const FL = OAK.floor; const WH = OAK.WH;
const WALLS = ['#D8504A', '#EDA83A', '#3F9C94', '#DE78A4', '#5F86CC', '#86B45E', '#E8855A', '#9A78C8'];
const ROOFS = ['#7A3F36', '#6A4A8A', '#3A5E7E', '#8A5A3A'];
// the corridor of the path from the gate to the opening camera stays clear (same test as oak6wood)
const onPath = (x, z) => { const t = ((x - 2.9) * 6.1 + (z - 3.6) * 6.4) / (6.1 * 6.1 + 6.4 * 6.4); const px = 2.9 + 6.1 * t, pz = 3.6 + 6.4 * t; return t > -0.2 && t < 2.2 && hypot(x - px, z - pz) < 2.6; };
const bulb = (g, x, y, z, col, size = 0.28, o = 0.9) => { const s = glow(col, size, o); s.position.set(x, y, z); g.add(s); const b = mesh(new THREE.SphereGeometry(size * 0.12, 8, 6), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }), false); b.position.set(x, y, z); g.add(b); };

function village(g, n) {
  const spots = [];
  for (let i = 0; i < 160 && spots.length < n; i++) {
    const a = rnd(i, 31) * PI * 2, r = 13 + 17 * rnd(i, 32); const x = sin(a) * r, z = cos(a) * r - 2; const w = 2.6 + 1.6 * rnd(i, 33);
    if (onPath(x, z) || spots.some((s) => hypot(s.x - x, s.z - z) < 6.5)) continue; spots.push({ x, z, w, i });
  }
  spots.forEach(({ x, z, w, i }, k) => {
    const h = 2.0 + 1.2 * rnd(i, 34); const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = atan2(-x, -z + 2);
    const wall = mesh(new THREE.BoxGeometry(w, h, w * 0.85), std(WALLS[k % WALLS.length], { roughness: 0.85 }), false); wall.position.y = h / 2; grp.add(wall);
    const rr = w * 0.86; const roof = mesh(new THREE.ConeGeometry(rr, h * 0.7, 4), std(ROOFS[k % ROOFS.length], { roughness: 0.8 }), false); roof.rotation.y = PI / 4; roof.position.y = h + h * 0.35; roof.scale.z = 0.85; grp.add(roof);
    const snow = mesh(new THREE.ConeGeometry(rr * 0.93, h * 0.62, 4), std('#F4F2FF', { roughness: 0.9, emissive: '#2A2A5A', emissiveIntensity: 0.18 }), false); snow.rotation.y = PI / 4; snow.position.y = h + h * 0.4; snow.scale.z = 0.85; grp.add(snow);
    const wm = new THREE.MeshBasicMaterial({ color: '#FFD27A', toneMapped: false }); const fz = w * 0.85 / 2 + 0.01;
    for (const sx of [-1, 1]) { const win = mesh(new THREE.BoxGeometry(w * 0.2, h * 0.3, 0.05), wm, false); win.position.set(sx * w * 0.26, h * 0.58, fz); grp.add(win); const fr = mesh(new THREE.BoxGeometry(w * 0.25, h * 0.35, 0.03), std('#F3E6CC'), false); fr.position.set(sx * w * 0.26, h * 0.58, fz - 0.015); grp.add(fr); }
    const door = mesh(new THREE.BoxGeometry(w * 0.2, h * 0.5, 0.05), std('#5E3F2A'), false); door.position.set(0, h * 0.25, fz); grp.add(door);
    const ch = mesh(new THREE.BoxGeometry(0.4, h * 0.6, 0.4), std('#7A5A52'), false); ch.position.set(w * 0.28, h + h * 0.4, -w * 0.1); grp.add(ch);
    const cs = mesh(new THREE.SphereGeometry(0.3, 8, 6), std('#F4F2FF'), false); cs.scale.set(1, 0.4, 1); cs.position.set(w * 0.28, h + h * 0.7, -w * 0.1); grp.add(cs);
    const gl = glow('#FFC070', w * 1.8, 0.5); gl.position.set(0, h * 0.55, fz + 0.4); grp.add(gl);
    // a string of coloured lights under the eave
    for (let j = 0; j < 7; j++) bulb(grp, -w * 0.4 + j * w * 0.133, h - 0.12 + 0.05 * sin(j * 0.9), fz + 0.06, ['#FF6E6E', '#FFE07A', '#7AD6FF', '#9DF0A8'][j % 4], 0.22, 0.85);
    g.add(grp);
  });
  return spots;
}

function forest(g, spots, n) {
  const tiers = [[1.0, 1.9, 0.9], [0.78, 1.7, 2.0], [0.55, 1.5, 3.0]]; // [radius share, height, base height]
  const list = [];
  for (let i = 0; i < 400 && list.length < n; i++) {
    const a = rnd(i, 41) * PI * 2, r = 10 + 34 * rnd(i, 42); const x = sin(a) * r, z = cos(a) * r - 2;
    if (onPath(x, z) || hypot(x - OAK.ring[0], z - OAK.ring[1]) < 6.5 || spots.some((s) => hypot(s.x - x, s.z - z) < 4.2)) continue;
    list.push([x, z, 0.8 + 0.9 * rnd(i, 43)]);
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.2, 1.2, 6).translate(0, 0.6, 0), std('#5E4636'), list.length);
  list.forEach(([x, z, s], j) => { M.compose(P.set(x, 0, z), Q, S.set(s, s, s)); trunk.setMatrixAt(j, M); }); g.add(trunk);
  tiers.forEach(([rs, hh, by], t) => {
    const gm = new THREE.InstancedMesh(new THREE.ConeGeometry(1.35 * rs, hh, 9).translate(0, by * 0.8 + hh / 2, 0), std(['#2C6B4A', '#2F7450', '#35805A'][t], { roughness: 0.9 }), list.length);
    const sm = new THREE.InstancedMesh(new THREE.ConeGeometry(1.2 * rs, hh * 0.62, 9).translate(0, by * 0.8 + hh * 0.72, 0), std('#F4F2FF', { roughness: 0.9, emissive: '#2A2A5A', emissiveIntensity: 0.18 }), list.length);
    list.forEach(([x, z, s], j) => { M.compose(P.set(x, 0, z), Q, S.set(s, s, s)); gm.setMatrixAt(j, M); sm.setMatrixAt(j, M); }); g.add(gm, sm);
  });
}

function props(g, keepOnly = false, nine = false) { // keepOnly (v5): only the snowman and the sled stay (the world module places the rest)
  const gift = (x, z, w, h, col, rib, ry = 0) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; b.add(at(mesh(new THREE.BoxGeometry(w, h, w), std(col, { roughness: 0.6 })), 0, h / 2, 0)); b.add(at(mesh(new THREE.BoxGeometry(w + 0.02, h + 0.02, w * 0.18), std(rib), false), 0, h / 2, 0)); b.add(at(mesh(new THREE.BoxGeometry(w * 0.18, h + 0.02, w + 0.02), std(rib), false), 0, h / 2, 0)); b.add(at(mesh(new THREE.TorusGeometry(w * 0.16, w * 0.05, 6, 12), std(rib), false), 0, h + w * 0.1, 0)); g.add(b); };
  if (!keepOnly) [[-3.4, -0.6, 0.5, 0.4, '#D8504A', '#F3E6CC', 0.3], [-3.0, 0.3, 0.38, 0.3, '#3F9C94', '#EDA83A', -0.4], [-3.9, -1.5, 0.45, 0.5, '#5F86CC', '#F3E6CC', 0.9], [-2.7, -2.4, 0.55, 0.42, '#EDA83A', '#D8504A', 0.2],
    [3.6, -2.4, 0.5, 0.4, '#DE78A4', '#F3E6CC', -0.5], [4.2, -1.3, 0.4, 0.34, '#86B45E', '#D8504A', 0.6], [3.2, -3.5, 0.45, 0.46, '#9A78C8', '#EDA83A', 0.1]].forEach((q) => gift(...q));
  // snowman with a scarf, a carrot and a hat
  if (nine) { const s9 = snowman9(); s9.position.set(-4.3, 0, 1.4); s9.rotation.y = 0.75; s9.scale.setScalar(1.08); g.add(s9); }
  const sn = new THREE.Group(); sn.visible = !nine; sn.position.set(-4.3, 0, 1.4); sn.rotation.y = 0.9; const white = std('#F8F6FF', { roughness: 0.9, emissive: '#2A2A5A', emissiveIntensity: 0.15 });
  sn.add(at(mesh(new THREE.SphereGeometry(0.5, 16, 12), white), 0, 0.46, 0)); sn.add(at(mesh(new THREE.SphereGeometry(0.38, 16, 12), white), 0, 1.15, 0)); sn.add(at(mesh(new THREE.SphereGeometry(0.28, 16, 12), white), 0, 1.7, 0));
  sn.add(at(mesh(new THREE.TorusGeometry(0.27, 0.07, 8, 16), std('#D8504A'), false), 0, 1.45, 0)); sn.children.at(-1).rotation.x = PI / 2;
  const carrot = at(mesh(new THREE.ConeGeometry(0.05, 0.28, 8), std('#F08A2E'), false), 0, 1.7, 0.3); carrot.rotation.x = PI / 2; sn.add(carrot);
  for (const s of [-1, 1]) sn.add(at(mesh(new THREE.SphereGeometry(0.035, 8, 6), std('#1B1B22'), false), s * 0.09, 1.78, 0.25));
  sn.add(at(mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.26, 14), std('#2E2A5A')), 0, 2.04, 0)); sn.add(at(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 14), std('#2E2A5A'), false), 0, 1.92, 0));
  for (const s of [-1, 1]) { const arm = at(mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.6, 5), std('#5E3F2A'), false), s * 0.5, 1.2, 0); arm.rotation.z = s * 1.0; sn.add(arm); }
  g.add(sn);
  // a sled leaning in the snow
  const sl = new THREE.Group(); sl.position.set(4.5, 0, -0.2); sl.rotation.y = -0.6; sl.add(at(mesh(new THREE.BoxGeometry(0.5, 0.05, 1.2), std('#B5502E')), 0, 0.2, 0));
  for (const s of [-1, 1]) { sl.add(at(mesh(new THREE.BoxGeometry(0.04, 0.05, 1.3), std('#3A3A44'), false), s * 0.22, 0.1, 0)); for (const z of [-0.4, 0.4]) sl.add(at(mesh(new THREE.BoxGeometry(0.04, 0.12, 0.04), std('#3A3A44'), false), s * 0.22, 0.15, z)); }
  g.add(sl);
  // candy-cane lamp posts with a warm lantern
  if (!keepOnly) [[-3.6, 2.4], [-2.2, 3.6], [5.0, -3.0], [-5.0, -0.2], [2.4, -5.4], [-3.0, -4.4]].forEach(([x, z], k) => {
    const p = new THREE.Group(); p.position.set(x, 0, z);
    for (let j = 0; j < 8; j++) p.add(at(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 8), std(j % 2 ? '#F8F6FF' : '#D8504A'), false), 0, 0.1 + j * 0.2, 0));
    const hook = mesh(new THREE.TorusGeometry(0.12, 0.045, 8, 14, PI), std('#D8504A'), false); hook.position.set(0.12, 1.6, 0); p.add(hook);
    p.add(at(mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFD890', toneMapped: false }), false), 0.24, 1.52, 0)); const gl = glow('#FFC878', 0.9, 0.7); gl.position.set(0.24, 1.52, 0); p.add(gl);
    p.add(at(mesh(new THREE.SphereGeometry(0.12, 8, 6), std('#F4F2FF'), false), 0, 0.04, 0)); g.add(p);
  });
}

function decor(g) {
  // a light garland round the eaves, sagging between the ten wall corners
  const ang = (i) => OAK.theta0 + (i * 2 * PI) / OAK.N; const RR = OAK.R * 1.2 - 0.05; const y0 = FL + OAK.WH + 0.1;
  const pts = []; for (let i = 0; i <= 120; i++) { const a = ang(0) + (i / 120) * 2 * PI; const sag = 0.1 * Math.abs(sin(((i / 120) * OAK.N * PI))); pts.push(new THREE.Vector3(CX + sin(a) * RR, y0 - sag, CZ + cos(a) * RR)); }
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.035, 6, true), std('#2F7450'), false));
  for (let i = 0; i < 60; i++) { const p = pts[Math.floor((i / 60) * 120)]; bulb(g, p.x, p.y - 0.06, p.z, ['#FF6E6E', '#FFE07A', '#7AD6FF', '#9DF0A8', '#FFB3D1'][i % 5], 0.3, 0.9); }
  // a wreath with a red bow above the door (facet 1)
  const a1 = OAK.theta0 + (1 * 2 * PI) / OAK.N; const AP = OAK.R * cos(PI / OAK.N); const w = new THREE.Group(); w.position.set(CX + sin(a1) * (AP + 0.1), FL + 1.62, CZ + cos(a1) * (AP + 0.1)); w.rotation.y = a1;
  w.add(mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 22), std('#2F7A4F'), false)); for (let i = 0; i < 6; i++) { const q = at(mesh(new THREE.SphereGeometry(0.025, 6, 5), std('#D8504A'), false), cos(i * 1.05) * 0.22, sin(i * 1.05) * 0.22, 0.07); w.add(q); }
  w.add(at(mesh(new THREE.SphereGeometry(0.06, 8, 6), std('#D8504A'), false), 0, -0.22, 0.07)); g.add(w);
}

function crown(g) {
  const [tx, tz] = OAK.trunk; const greens = ['#2C6B4A', '#35805A', '#2A7A55', '#3E8E5A'];
  const berry = std('#D8504A'); const snow = std('#F4F2FF', { roughness: 0.9, emissive: '#2A2A5A', emissiveIntensity: 0.18 });
  const cluster = (x, y, z, s, k) => { const c = new THREE.Group(); c.position.set(x, y, z); for (let j = 0; j < 5; j++) { const a = j * 1.26 + k; const b = mesh(new THREE.SphereGeometry(1, 10, 8), std(greens[(k + j) % 4], { roughness: 0.9 }), false); b.scale.set(0.5 * s, 0.34 * s, 0.5 * s); b.position.set(sin(a) * 0.35 * s, (j % 2) * 0.12 * s, cos(a) * 0.35 * s); c.add(b); }
    const cap = mesh(new THREE.SphereGeometry(1, 10, 6), snow, false); cap.scale.set(0.46 * s, 0.14 * s, 0.46 * s); cap.position.y = 0.34 * s; c.add(cap);
    for (let j = 0; j < 3; j++) c.add(at(mesh(new THREE.SphereGeometry(0.035 * s, 6, 5), berry, false), sin(j * 2.1 + k) * 0.4 * s, 0.05 * s, cos(j * 2.1 + k) * 0.4 * s)); g.add(c); };
  let k = 0;
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.6; const sx = sin(a), sz = cos(a);
    for (const f of [0.35, 0.6, 0.85, 1.0]) { const x = tx + sx * (0.6 + 4.4 * f), y = 6.4 + i * 0.5 + (2.5 + 0.0) * f * 0.95 + 0.12, z = tz + sz * (0.6 + 4.4 * f); cluster(x, y, z, 0.9 + 0.5 * f, k++); if (f > 0.5) bulb(g, x + sz * 0.25, y + 0.05, z - sx * 0.25, ['#FF6E6E', '#FFE07A', '#7AD6FF', '#9DF0A8'][k % 4], 0.3, 0.85); } }
  for (let i = 0; i < 9; i++) { const a = i * 0.7; cluster(tx + sin(a) * 1.0, 7.6 + (i % 4) * 0.85, tz + cos(a) * 1.0, 1.0, k++); }
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; cluster(tx + sin(a) * 0.9, 10.0 + (i % 3) * 0.3, tz + cos(a) * 0.9, 0.95, k++); }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), new THREE.MeshBasicMaterial({ color: '#FFE08A', toneMapped: false })); star.scale.set(1, 1, 0.4); star.position.set(tx, 11.5, tz); g.add(star); const sg = glow('#FFE08A', 2.2, 0.8); sg.position.copy(star.position); g.add(sg);
}

export function oak6rich(p) {
  const g = new THREE.Group(); let spots = [];
  if (p.village !== false) spots = village(g, p.houses ?? 11);
  if (p.forest !== false) forest(g, spots, p.trees ?? 46);
  if (p.props !== false) props(g, !!p.keepOnly, !!p.snowman9);
  if (p.decor) decor(g);
  if (p.crown !== false) crown(g);
  free(g);
  return { group: g, invisible: true, height: 0, fixed: true, pose() {} };
}

// ---------- v5 (3 Dec 2026): ONE leafy canopy over the cabin, identical in every shot (the v4 clusters only sat on the bough tips, so frames below ~8 m showed bare wood) ----------
export function oak6crown(p) {
  const g = new THREE.Group(); const [tx, tz] = OAK.trunk; const C = p.centre || [0, 9.0, -2.4], Rd = p.radii || [5.0, 2.6, 4.6];
  const cols = ['#2C6B4A', '#35805A', '#2A7A55', '#3E8E5A']; const lists = cols.map(() => []); const caps = [], bys = [];
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Euler();
  const N = p.puffs ?? 150; const GA = 2.39996;
  for (let i = 0; i < N; i++) {
    const k = (i + 0.5) / N; const y = 1 - 2 * k; const rr = Math.sqrt(1 - y * y); const a = i * GA; const j = 0.82 + 0.22 * rnd(i, 61); // fibonacci shell, slightly inside the radii
    const x = C[0] + sin(a) * rr * Rd[0] * j, yy = C[1] + y * Rd[1] * j, z = C[2] + cos(a) * rr * Rd[2] * j; const sc = 0.95 + 0.55 * rnd(i, 62);
    E.set(rnd(i, 63) * 3, rnd(i, 64) * 3, 0); Q.setFromEuler(E); M.compose(P.set(x, yy, z), Q, S.set(sc * 1.15, sc * 0.8, sc * 1.15)); lists[i % 4].push(M.clone());
    if (y > 0.35) { M.compose(P.set(x, yy + sc * 0.5, z), Q.identity(), S.set(sc * 0.95, sc * 0.3, sc * 0.95)); caps.push(M.clone()); }
  }
  for (let i = 0; i < 40; i++) { const a = i * GA + 0.4, r = 0.8 + 3.8 * Math.sqrt((i + 0.5) / 40); const yb = C[1] - Rd[1] * 0.78 * (1 - (r / Rd[0]) ** 2) - 0.05; const sc = 0.9 + 0.5 * rnd(i, 65); // underside puffs hide the bough tubes from below
    M.compose(P.set(C[0] + sin(a) * r, yb, C[2] + cos(a) * r * (Rd[2] / Rd[0])), Q.identity(), S.set(sc * 1.1, sc * 0.7, sc * 1.1)); lists[(i + 1) % 4].push(M.clone()); }
  const ico = new THREE.IcosahedronGeometry(1, 1);
  lists.forEach((l, i) => { const m = new THREE.InstancedMesh(ico, std(cols[i], { roughness: 0.9 }), l.length); l.forEach((q, j) => m.setMatrixAt(j, q)); m.castShadow = false; g.add(m); });
  const cm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), std('#F4F2FF', { roughness: 0.9, emissive: '#2A2A5A', emissiveIntensity: 0.18 }), caps.length); caps.forEach((q, j) => cm.setMatrixAt(j, q)); g.add(cm);
  for (let i = 0; i < 40; i++) { const a = i * GA * 1.3, y = -0.55 + 1.5 * rnd(i, 66); const rr = Math.sqrt(Math.max(0.05, 1 - y * y)); bulb(g, C[0] + sin(a) * rr * Rd[0] * 1.03, C[1] + y * Rd[1], C[2] + cos(a) * rr * Rd[2] * 1.03, ['#FF6E6E', '#FFE07A', '#7AD6FF', '#9DF0A8'][i % 4], 0.32, 0.85); }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), new THREE.MeshBasicMaterial({ color: '#FFE08A', toneMapped: false })); star.scale.set(1, 1, 0.4); star.position.set(C[0], C[1] + Rd[1] + 0.2, C[2]); g.add(star); const sg = glow('#FFE08A', 2.4, 0.8); sg.position.copy(star.position); g.add(sg);
  free(g); return { group: g, invisible: true, height: 0, fixed: true, pose() {} };
}

// ---------- v8 (3 Dec 2026, ep 40 v6): Christmas inside the cabin: swags of leaves and lights on the walls, wreaths, stockings, gifts under the fir, gold stars hanging from the ceiling ----------
export function oak6xmas(p) {
  const g = new THREE.Group(); const N = OAK.N; const R = 2.9, AP = R * cos(PI / N) - 0.12; const a = (i) => OAK.theta0 + (i * 2 * PI) / N;
  const P = (ang, r, y) => new THREE.Vector3(CX + sin(ang) * r, y, CZ + cos(ang) * r);
  const cols = ['#FF6E6E', '#FFE07A', '#7AD6FF', '#9DF0A8', '#FFB3D1'];
  for (let i = 0; i < N; i++) { // a sagging swag between the wall corners, high up
    const c0 = a(i) - PI / N, c1 = a(i) + PI / N, RC = R * 0.985 - 0.12; const pts = [];
    for (let j = 0; j <= 12; j++) { const t = j / 12; pts.push(P(c0 + (c1 - c0) * t, RC / cos(PI / N * (1 - 2 * t)) * cos(PI / N), FL + 2.02 - 0.2 * sin(PI * t))); }
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.032, 6, false), std('#2F7A4F', { roughness: 0.9 }), false));
    for (let j = 1; j < 12; j += 2) { const q = pts[j]; bulb(g, q.x, q.y - 0.05, q.z, cols[(i + j) % 5], 0.22, 0.85); }
    if (i !== 0 && i !== 1) { const m = P(a(i), AP + 0.02, FL + 1.34); const w = new THREE.Group(); w.position.copy(m); w.rotation.y = a(i) + PI;
      w.add(mesh(new THREE.TorusGeometry(0.24, 0.075, 8, 22), std('#2F7A4F'), false));
      for (let k = 0; k < 8; k++) w.add(at(mesh(new THREE.SphereGeometry(0.028, 6, 5), std(k % 2 ? '#E8B040' : '#D8504A'), false), cos(k * 0.785) * 0.24, sin(k * 0.785) * 0.24, 0.06));
      w.add(at(mesh(new THREE.SphereGeometry(0.07, 8, 6), std('#D8504A'), false), 0, -0.24, 0.08)); w.add(at(mesh(new THREE.BoxGeometry(0.2, 0.05, 0.03), std('#D8504A'), false), 0, -0.24, 0.08)); g.add(w); }
  }
  { const ang = a(8); const base = P(ang, AP + 0.02, FL + 1.28); const rail = new THREE.Group(); rail.position.copy(base); rail.rotation.y = ang + PI; // three stockings on a peg rail
    rail.add(mesh(new THREE.BoxGeometry(1.0, 0.04, 0.05), std('#6A4A32'), false));
    if (p.stock9) [-0.34, 0, 0.34].forEach((x, k) => { const st = stocking9(['#C93A38', '#2F7A4F', '#C93A38'][k], ['#2F7A4F', '#C93A38', '#E8B040'][k]); st.position.set(x - 0.02, 0.01, 0.035); st.rotation.z = (k - 1) * -0.05; rail.add(st); });
    else [-0.34, 0, 0.34].forEach((x, k) => { const st = new THREE.Group(); st.position.set(x, 0, 0.05); st.add(at(mesh(new THREE.BoxGeometry(0.16, 0.3, 0.05), std(['#D8504A', '#2F7A4F', '#D8504A'][k]), false), 0, -0.17, 0)); st.add(at(mesh(new THREE.BoxGeometry(0.2, 0.07, 0.06), std('#F4F2FF'), false), 0, -0.03, 0)); st.add(at(mesh(new THREE.BoxGeometry(0.2, 0.08, 0.05), std(['#D8504A', '#2F7A4F', '#D8504A'][k]), false), 0.04, -0.34, 0)); rail.add(st); }); g.add(rail); }
  const gift = (x, z, w, h, c, rb, ry) => { const b = new THREE.Group(); b.position.set(x, FL, z); b.rotation.y = ry; b.add(at(mesh(new THREE.BoxGeometry(w, h, w), std(c), false), 0, h / 2, 0)); b.add(at(mesh(new THREE.BoxGeometry(w * 1.04, h * 1.04, w * 0.16), std(rb), false), 0, h / 2, 0)); b.add(at(mesh(new THREE.BoxGeometry(w * 0.16, h * 1.04, w * 1.04), std(rb), false), 0, h / 2, 0)); b.add(at(mesh(new THREE.SphereGeometry(w * 0.16, 8, 6), std(rb), false), 0, h + w * 0.08, 0)); g.add(b); };
  gift(-1.95, -2.05, 0.3, 0.24, '#3F9C94', '#F4F2FF', 0.3); gift(-1.55, -2.35, 0.24, 0.3, '#D8504A', '#E8B040', -0.4); gift(-0.95, -2.3, 0.28, 0.2, '#5F86CC', '#F4F2FF', 0.2); gift(-1.85, -1.1, 0.22, 0.2, '#E8B040', '#D8504A', 0.5);
  for (let i = 0; i < 7; i++) { const ang = i * 0.9 + 0.3, r = 0.6 + 1.1 * rnd(i, 71); const q = P(ang, r, FL + 1.85 + 0.12 * rnd(i, 72)); const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.075), new THREE.MeshBasicMaterial({ color: '#FFD86A', toneMapped: false })); st.scale.set(1, 1, 0.35); st.position.copy(q); g.add(st); g.add(at(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 4), std('#C8A860'), false), q.x, q.y + 0.15, q.z)); }
  free(g); return { group: g, invisible: true, height: 0, fixed: true, pose() {} };
}
