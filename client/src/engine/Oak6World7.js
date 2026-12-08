// "Bunny and Robin's Christmas" (episode 40) V7 world: a natural, not artificial, outside (Creative Director plan). New file, opt-in only:
// equipment type oak6world7 {village, forest, props, hills}. Older films never use it, so they render the same.
//   hills   : smooth half-buried snow hills west and north, a hazy lilac far ridge, two soft mist cylinders; the oak knoll stays flat
//   lane    : a trodden-snow lane with six glowing lamp posts, curving from the gate to the village
//   village : 11 gable-roofed houses and a chapel clustered south / south-east (not a ring), lit windows, smoke, picket gardens
//   forest  : bough-built firs only, placed in clumps with clearings, cloned from 3 shapes x 2 detail levels
//   props   : bird feeder, mailbox, candy-cane lamps, log pile, two gifts on the deck
import * as THREE from 'three';
import { boughFir } from './Oak6Fir.js';
import { OAK, std, mesh, flat, free, at, glow, glowTex, rnd, snowM } from './Oak6Base.js';

const { PI, sin, cos, atan2, hypot, sqrt, max, min } = Math;
const WALLS = ['#C9694F', '#D9A35A', '#5E9C94', '#C77F9E', '#6F8FCB', '#8EB26A', '#D98C64', '#A58AD0'];
const ROOFS = ['#6B3A34', '#4E4A7A', '#365A72', '#7A5A3A'];
const CREAM = '#F3E6CC', WOOD = '#6B4A32', HAZE = new THREE.Color('#8C7CC0');
const LANE = [[3.0, 4.2], [5, 9], [8, 15], [14, 20], [20, 26]];
const polar = (a, r) => [-sin(a) * r, cos(a) * r]; // angle measured from +z toward -x
const DEG = PI / 180;
const box = (w, h, d, m, x, y, z, sh = false) => at(mesh(new THREE.BoxGeometry(w, h, d), m, sh), x, y, z);

// hills, ridge and mist --------------------------------------------------------------------------------------
const HILLS = [];
function hills(g) {
  const near = std('#E4E0FA', { roughness: 0.92, emissive: '#2A2A5A', emissiveIntensity: 0.18 }), far = std('#9C90C8', { roughness: 0.95, emissive: '#3A3068', emissiveIntensity: 0.25 });
  const geo = new THREE.SphereGeometry(1, 28, 18);
  const add = (x, z, rx, h, rz, m, ry) => { const o = mesh(geo, m, false); o.position.set(x, 0, z); o.scale.set(rx, h, rz); o.rotation.y = ry; g.add(o); HILLS.push({ x, z, rx, h, rz, ry }); };
  for (let i = 0; i < 11; i++) { const a = (55 + 190 * i / 10 + 14 * (rnd(i, 71) - 0.5)) * DEG, r = 30 + 20 * rnd(i, 72); const [x, z] = polar(a, r); add(x, z, 10 + 8 * rnd(i, 73), 3 + 3 * rnd(i, 74), 9 + 7 * rnd(i, 75), near, rnd(i, 76) * PI); }
  for (let i = 0; i < 16; i++) { const a = (62 + 228 * i / 15 + 8 * (rnd(i, 81) - 0.5)) * DEG, r = 70 + 20 * rnd(i, 82); const [x, z] = polar(a, r); add(x, z, 15 + 8 * rnd(i, 83), 8 + 6 * rnd(i, 84), 11 + 6 * rnd(i, 85), far, a); }
  for (const [rad, hh, op] of [[38, 10, 0.10], [62, 16, 0.16]]) {
    const m = mesh(new THREE.CylinderGeometry(rad, rad, hh, 56, 1, true), new THREE.MeshBasicMaterial({ color: '#7A6CB4', transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false }), false);
    m.position.y = hh / 2; m.userData.noCollide = true; g.add(m);
  }
}
const hillY = (x, z) => { let y = 0; for (const h of HILLS) { const dx = x - h.x, dz = z - h.z, c = cos(h.ry), s = sin(h.ry); const u = (dx * c - dz * s) / h.rx, v = (dx * s + dz * c) / h.rz, q = 1 - u * u - v * v; if (q > 0) y = max(y, h.h * sqrt(q)); } return y; };

// lane and lamps --------------------------------------------------------------------------------------------
const curve = new THREE.CatmullRomCurve3(LANE.map(([x, z]) => new THREE.Vector3(x, 0, z)));
const lanePts = curve.getSpacedPoints(60);
const laneDist = (x, z) => { let d = 1e9; for (const p of lanePts) d = min(d, hypot(p.x - x, p.z - z)); return d; };
function lane(g, nine = false) { // nine (ep 5 v5): warm trodden snow that starts as a narrow soft end, not a purple slab
  const N = 48, pos = [], idx = [];
  for (let i = 0; i <= N; i++) { const t = i / N, p = curve.getPoint(t), tg = curve.getTangent(t), wd = nine ? 0.62 * min(1, 0.08 + t * 7) : 0.8, nx = -tg.z * wd, nz = tg.x * wd; pos.push(p.x + nx, 0.02, p.z + nz, p.x - nx, 0.02, p.z - nz); if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  g.add(mesh(geo, std(nine ? '#E8CFC0' : '#CDC4EE', { roughness: 0.95, side: THREE.DoubleSide, emissive: nine ? '#6A4030' : '#2A2A5A', emissiveIntensity: nine ? 0.18 : 0.12, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), false));
  const pole = std('#2A2630'), lant = new THREE.MeshBasicMaterial({ color: '#FFD890', toneMapped: false });
  for (let i = 0; i < 6; i++) {
    const t = 0.1 + i * 0.155, p = curve.getPoint(t), tg = curve.getTangent(t), s = i % 2 ? 1 : -1, x = p.x - tg.z * 1.2 * s, z = p.z + tg.x * 1.2 * s;
    const lp = new THREE.Group(); lp.position.set(x, 0, z);
    lp.add(at(mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.2, 8), pole, false), 0, 1.1, 0));
    lp.add(at(mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), lant, false), 0, 2.33, 0));
    lp.add(at(mesh(new THREE.ConeGeometry(0.17, 0.12, 4), pole, false), 0, 2.52, 0));
    lp.add(at(glow('#FFC070', 1.4, 0.6), 0, 2.33, 0)); g.add(lp);
  }
}

// houses ----------------------------------------------------------------------------------------------------
const TYPES = [{ w: 4.2, d: 3.4, h: 2.6, ridge: 1.6, win: [[-1.3, 1.5], [1.3, 1.5]], door: 0 }, { w: 4, d: 3.6, h: 4.6, ridge: 1.8, win: [[-1.2, 1.4], [1.2, 1.4], [-1.2, 3.4], [1.2, 3.4]], door: 0 }, { w: 3.2, d: 2.6, h: 2.2, ridge: 1.2, win: [[0.8, 1.3]], door: -0.7 }];
const snowW = () => std('#F4F2FF', { roughness: 0.9, emissive: '#2A2A5A', emissiveIntensity: 0.18 });
// gable roof prism: span across x, length along z (alongZ rotates it so the ridge runs along x)
function roof(span, len, ridge, alongZ) {
  const hw = span / 2, tri = (a, y1, y2) => { const s = new THREE.Shape(); s.moveTo(-a, y1); s.lineTo(a, y1); s.lineTo(0, y2); s.closePath(); return s; };
  const ex = (s, L) => { const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }); g.translate(0, 0, -L / 2); if (alongZ) g.rotateY(PI / 2); return g; };
  return [ex(tri(hw, 0, ridge), len), ex(tri(hw - 0.1, ridge * 0.1 / hw + 0.09, ridge + 0.09), len - 0.2)];
}
const MAT = { cream: null, door: null, litM: null, dark: null, snow: null };
function house(g, k, type, x, z, smokes, chapel) {
  const T = chapel ? { w: 3.4, d: 5, h: 3.2, ridge: 2.0, win: [[-1.2, 1.7], [1.2, 1.7]], door: 0 } : TYPES[type]; const sc = chapel ? 1 : 0.92 + 0.2 * rnd(k, 61);
  const w = T.w * sc, d = T.d * sc, h = T.h, ridge = T.ridge;
  const ry = atan2(3 - x, 4 - z) + (rnd(k, 62) - 0.5) * 0.7; const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry;
  const wc = new THREE.Color(chapel ? '#E6D8C0' : WALLS[(k * 3 + type + (rnd(k, 63) > 0.5 ? 1 : 0)) % 8]); if (hypot(x, z) > 28) wc.lerp(HAZE, 0.25);
  grp.add(box(w, h, d, std(wc, { roughness: 0.85 }), 0, h / 2, 0, true));
  const [rg, sg] = roof(chapel ? w + 0.6 : d + 0.7, chapel ? d + 0.6 : w + 0.7, ridge, !chapel);
  const rf = mesh(rg, std(ROOFS[(k + type) % 4], { roughness: 0.8 }), true); rf.position.y = h; grp.add(rf);
  const sn = mesh(sg, snowW(), false); sn.position.y = h; grp.add(sn);
  const fz = d / 2; const cream = (MAT.cream ||= std(CREAM));
  for (const s of [-1, 1]) grp.add(box(0.1, h, 0.1, cream, s * (w / 2), h / 2, fz + 0.02)); // corner trim
  const dx = T.door * sc, dw = 0.85, dh = chapel ? 2.0 : 1.75;
  grp.add(box(dw + 0.2, dh + 0.1, 0.06, cream, dx, dh / 2, fz + 0.015)); grp.add(box(dw, dh, 0.08, (MAT.door ||= std(WOOD)), dx, dh / 2, fz + 0.04));
  grp.add(box(dw + 0.5, 0.08, 0.5, snowW(), dx, dh + 0.15, fz + 0.2)); // small snowy porch hood
  T.win.forEach(([wx, wy], j) => {
    const lit = rnd(k * 10 + j, 9) < 0.6 || (j === 0 && k % 2 === 0), ww = 0.7 * (chapel ? 1.1 : 1), wh = 0.9;
    grp.add(box(ww + 0.16, wh + 0.16, 0.06, cream, wx * sc, wy, fz + 0.015));
    grp.add(box(ww, wh, 0.06, lit ? (MAT.litM ||= new THREE.MeshBasicMaterial({ color: '#FFD27A', toneMapped: false })) : (MAT.dark ||= std('#1E2748', { roughness: 0.3 })), wx * sc, wy, fz + 0.045));
    if (lit) grp.add(at(glow('#FFC070', 1.2 + 0.2 * rnd(k, j), 0.45), wx * sc, wy, fz + 0.4));
  });
  if (!chapel) { // chimney with a snow cap
    const cx = w * 0.25, cz = -d * 0.15, top = h + ridge + 0.6;
    grp.add(box(0.45, top - (h + ridge * 0.4), 0.45, std('#7A5A52'), cx, (top + h + ridge * 0.4) / 2, cz, true)); grp.add(box(0.6, 0.12, 0.6, snowW(), cx, top + 0.06, cz));
    if (type !== 2 || k % 2 === 0) { const c = Math.cos(ry), s = sin(ry); smokes.push({ x: x + cx * c + cz * s, y: top + 0.15, z: z - cx * s + cz * c, k }); }
  } else { // tower with a steeple
    grp.add(box(1.5, 5.2, 1.5, std(wc, { roughness: 0.85 }), 0, 2.6, fz + 0.5, true));
    const st = mesh(new THREE.ConeGeometry(1.25, 2.6, 4), std(ROOFS[1], { roughness: 0.8 }), true); st.rotation.y = PI / 4; st.position.set(0, 5.2 + 1.3, fz + 0.5); grp.add(st);
    const ss = mesh(new THREE.ConeGeometry(1.1, 2.0, 4), snowW(), false); ss.rotation.y = PI / 4; ss.position.set(0, 5.2 + 1.45, fz + 0.5); grp.add(ss);
    grp.add(box(0.06, 0.7, 0.06, std('#E8D8A0'), 0, 8.1, fz + 0.5)); grp.add(box(0.4, 0.06, 0.06, std('#E8D8A0'), 0, 8.2, fz + 0.5));
    grp.add(at(mesh(new THREE.CircleGeometry(0.32, 16), (MAT.litM ||= new THREE.MeshBasicMaterial({ color: '#FFD27A', toneMapped: false })), false), 0, 4.2, fz + 1.27)); grp.add(at(glow('#FFC070', 1.5, 0.45), 0, 4.2, fz + 1.7));
  }
  g.add(grp); return { x, z, ry, w, d };
}

function village(g, fences) {
  const smokes = [], houses = [];
  const spots = [[7.5, 12.5], [2.5, 15.5], [11, 17], [16, 22], [22, 24], [19, 30], [27, 28], [13, 31], [25, 35], [31, 32], [20, 38]];
  spots.forEach(([x, z], k) => houses.push(house(g, k, [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1][(k + floorOf(rnd(k, 64) * 3)) % 11 % 3], x, z, smokes, false)));
  houses.push(house(g, 20, 0, 28, 40, smokes, true));
  // picket fences round 4 gardens (instanced)
  const pts = [];
  [0, 1, 3, 5].forEach((hi) => {
    const H = houses[hi], c = cos(H.ry), s = sin(H.ry), xx = H.w / 2 + 1.0, fr = H.d / 2 + 1.7, back = H.d / 2 - 0.4;
    const put = (lx, lz, a) => pts.push([H.x + lx * c + lz * s, H.z - lx * s + lz * c, H.ry + a]);
    for (let q = -xx; q <= xx + 0.01; q += 0.2) if (abs(q) > 0.6) put(q, fr, 0);
    for (let q = back; q <= fr; q += 0.2) { put(-xx, q, PI / 2); put(xx, q, PI / 2); }
  });
  const pg = new THREE.BoxGeometry(0.06, 0.62, 0.04).translate(0, 0.31, 0), rg = new THREE.BoxGeometry(0.2, 0.05, 0.03), m = std('#F1E8D6');
  const pk = new THREE.InstancedMesh(pg, m, pts.length), rl = new THREE.InstancedMesh(rg, m, pts.length * 2);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  pts.forEach(([x, z, a], i) => { Q.setFromAxisAngle(Y, a); pk.setMatrixAt(i, M.compose(P.set(x, 0, z), Q, S)); rl.setMatrixAt(i * 2, M.compose(P.set(x, 0.18, z), Q, S)); rl.setMatrixAt(i * 2 + 1, M.compose(P.set(x, 0.42, z), Q, S)); });
  pk.castShadow = rl.castShadow = false; g.add(pk, rl);
  // chimney smoke: 4 soft sprites per chimney, rising 0.15 m/s on 4 s loops
  const sprites = [];
  for (const sm of smokes) for (let j = 0; j < 4; j++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#EDEAF5', transparent: true, depthWrite: false, opacity: 0.25, toneMapped: false, fog: false })); s.userData.noCast = s.userData.noCollide = true; s.userData.sm = sm; s.userData.j = j; g.add(s); sprites.push(s); }
  fences.houses = houses; fences.sprites = sprites;
}
const floorOf = Math.floor, abs = Math.abs;

// forest ----------------------------------------------------------------------------------------------------
function forest(g, houses) {
  const HS = [4.5, 5.8, 7.2];
  const mk = (far, i) => { const H = HS[i]; const f = boughFir(far ? { H, R: H * 0.3, y0: H * 0.1, tiers: 7, most: 9, least: 4, step: 0.45, leaf: 0.34, seed: 70 + i, snow: 1 } : { H, R: H * 0.3, y0: H * 0.1, tiers: 9, most: 12, least: 5, step: 0.25, leaf: 0.24, seed: 50 + i, snow: 1 }).group; flat(f); return f; };
  const mid = [0, 1, 2].map((i) => mk(false, i)), far = [0, 1, 2].map((i) => mk(true, i));
  const dens = (a) => { const d = ((a / DEG) % 360 + 360) % 360; return d > 60 && d < 270 ? 1 : d > 40 && d < 300 ? 0.45 : 0.18; }; // west, north, north-east dense
  const placed = []; const ok = (x, z) => hypot(x, z + 1.2) >= 9 && laneDist(x, z) > 2.5 && !houses.some((h) => hypot(h.x - x, h.z - z) <= 4.5);
  const ring = (lo, hi, target, kseed) => {
    let n = 0;
    for (let c = 0; c < 900 && n < target; c++) {
      const a = rnd(c, kseed) * PI * 2, r = lo + (hi - lo) * rnd(c, kseed + 1);
      if (rnd(c, kseed + 2) > dens(a) || rnd(c, kseed + 3) < 0.16) continue; // sparse side and clearings
      const [cx, cz] = polar(a, r), m = 3 + floorOf(rnd(c, kseed + 4) * 3);
      for (let j = 0; j < m; j++) { const aa = rnd(c * 7 + j, kseed + 5) * PI * 2, rr = 0.8 + 2.4 * rnd(c * 7 + j, kseed + 6), x = cx + sin(aa) * rr, z = cz + cos(aa) * rr; if (ok(x, z)) { placed.push({ x, z, id: c * 7 + j, ks: kseed }); n++; } }
    }
  };
  ring(15, 25, 26, 100); ring(25, 45, 90, 200);
  for (const p of placed) {
    const r = hypot(p.x, p.z), shape = floorOf(rnd(p.id, p.ks + 7) * 3), f = (r > 30 ? far : mid)[shape].clone();
    f.position.set(p.x, hillY(p.x, p.z) - 0.08, p.z); f.rotation.y = rnd(p.id, p.ks + 8) * PI * 2; f.scale.setScalar(0.8 + 0.45 * rnd(p.id, p.ks + 9)); f.userData.noCollide = true; g.add(f);
  }
  return placed.length;
}

// props -----------------------------------------------------------------------------------------------------
function props(g, nine = false) {
  const wood = std('#8A5A3A'), bsn = snowM();
  const bf = new THREE.Group(); bf.position.set(0.25, 3.0, 2.15);
  bf.add(box(0.3, 0.03, 0.2, wood, 0, 0, 0)); bf.add(box(0.02, 0.1, 0.22, wood, -0.14, 0.035, 0)); bf.add(box(0.02, 0.1, 0.22, wood, 0.14, 0.035, 0));
  for (const s of [-1, 1]) { const br = box(0.025, 0.2, 0.025, wood, s * 0.1, -0.1, -0.12); br.rotation.x = -0.6; bf.add(br); }
  const sno = mesh(new THREE.SphereGeometry(0.1, 10, 6), bsn, false); sno.scale.set(1.2, 0.3, 0.8); sno.position.y = 0.035; bf.add(sno); g.add(bf);
  // mailbox
  const mb = new THREE.Group(); mb.position.set(0.5, 0, 5.0); mb.rotation.y = 0.5; mb.add(at(mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.0, 8), wood, false), 0, 0.5, 0));
  mb.add(box(0.4, 0.22, 0.22, std('#C0392B'), 0, 1.1, 0, true)); mb.add(at(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.4, 12, 1, false, 0, PI).rotateZ(PI / 2).rotateX(0), std('#C0392B'), false), 0, 1.21, 0));
  mb.add(box(0.03, 0.14, 0.02, std('#F2C230'), 0.22, 1.2, 0)); mb.add(box(0.36, 0.05, 0.2, bsn, 0, 1.33, 0)); g.add(mb);
  // candy-cane lamps
  [[0.0, 4.7], [1.0, 5.3]].forEach(([x, z], i) => {
    const c = new THREE.Group(); c.position.set(x, 0, z); const red = std('#D8344A'), wh = std('#F6F2EA');
    for (let j = 0; j < 8; j++) c.add(at(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 8), j % 2 ? wh : red, false), 0, 0.1 + j * 0.2, 0));
    const hook = mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 14, PI), red, false); hook.position.set(0.15 * (i ? -1 : 1), 1.6, 0); hook.rotation.z = i ? PI / 2 * 0 : 0; c.add(hook);
    const lx = 0.3 * (i ? -1 : 1); c.add(at(mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFD890', toneMapped: false }), false), lx, 1.5, 0)); c.add(at(glow('#FFC070', 0.9, 0.6), lx, 1.5, 0)); g.add(c);
  });
  // log pile under the deck
  const lg = new THREE.Group(); lg.position.set(2.2, 0, 3.2); lg.rotation.y = 0.4;
  [[-0.2, 0.1], [0.0, 0.1], [0.2, 0.1], [-0.1, 0.27], [0.1, 0.27], [0, 0.44]].forEach(([lx, ly], i) => { const l = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 10), std(i % 2 ? '#6B4A32' : '#7A5A3C'), false); l.rotation.x = PI / 2; l.position.set(lx, ly, 0); lg.add(l); lg.add(at(mesh(new THREE.CircleGeometry(0.085, 10), std('#C9A06A'), false), lx, ly, 0.351)); });
  lg.add(box(0.7, 0.05, 0.5, bsn, 0, 0.5, 0)); g.add(lg);
  // two gifts on the deck
  (nine ? [[0.3, 2.4, 2.95, 0.34, 0.28, '#D8504A', '#F3E6CC', 0.3], [0.7, 2.4, 3.3, 0.26, 0.2, '#5F86CC', '#EDA83A', -0.5]] : [[1.6, 2.4, 1.6, 0.36, 0.3, '#D8504A', '#F3E6CC', 0.3], [1.95, 2.4, 1.3, 0.3, 0.24, '#5F86CC', '#EDA83A', -0.5]]).forEach(([x, y, z, w, hh, col, rib, ry]) => {
    const b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = ry; const rm = std(rib);
    b.add(box(w, hh, w, std(col, { roughness: 0.6 }), 0, hh / 2, 0, true)); b.add(box(w + 0.01, hh + 0.01, w * 0.16, rm, 0, hh / 2, 0)); b.add(box(w * 0.16, hh + 0.01, w + 0.01, rm, 0, hh / 2, 0));
    for (const s of [-1, 1]) { const lo = at(mesh(new THREE.TorusGeometry(w * 0.13, w * 0.035, 6, 12), rm, false), s * w * 0.12, hh + w * 0.08, 0); lo.rotation.y = PI / 2; b.add(lo); }
    g.add(b);
  });
}

export function oak6world7(p = {}) {
  const group = new THREE.Group(); const info = {};
  if (p.hills !== false) hills(group);
  let nF = 0;
  if (p.village !== false) { lane(group, !!p.gifts9); village(group, info); }
  if (p.forest !== false) nF = forest(group, info.houses || []);
  if (p.props !== false) props(group, !!p.gifts9);
  const sprites = info.sprites || [];
  const ph = (v) => ((v % 1) + 1) % 1;
  const pose = (u) => {
    for (const s of sprites) {
      const { sm, j } = s.userData, f = ph(u / 4 + j / 4 + rnd(sm.k, 5)), a = sin(PI * f);
      s.position.set(sm.x + 0.12 * sin(f * 3 + sm.k), sm.y + 0.15 * 4 * f, sm.z + 0.08 * cos(f * 2 + j));
      s.scale.setScalar(0.35 + 0.8 * f); s.material.opacity = 0.25 * a;
    }
  };
  pose(0); group.userData.counts = { houses: (info.houses || []).length, firs: nF, lamps: 6, smokes: new Set(sprites.map((s) => s.userData.sm)).size };
  free(group);
  return { group, invisible: true, height: 0, fixed: true, pose };
}
