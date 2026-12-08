// "Where Is Santa?" V7 set (ep 42, opt-in: setting.santa9). installSet(stage, THREE[, assets]) rebuilds the village around the
// Santa2..8 set the stage already has: a new home (Santa9Set-home.js), nine distinct houses and a far row (Santa9Set-houses.js),
// five tree species with per-instance seeds (Santa9Set-trees.js), hazed hills, the plaza redesign, villagers and pets
// (Santa9Set-people.js). Old objects it replaces are hidden by position; nothing in Santa2..8 is edited. Everything is a pure
// function of song time; nothing random happens at runtime.
import * as THREE from 'three';
import { Batch, Frame, rnd, V, glowSprite, pool, glowTex, ease, ramp } from './Santa9Set-batch.js';
import { buildHome, HOME, doorOpenAt } from './Santa9Set-home.js';
import { buildHouses, buildFarRow } from './Santa9Set-houses.js';
import { buildTrees } from './Santa9Set-trees.js';
import { installPeople } from './Santa9Set-people.js';
import { cobbles } from './santa9-textures.js';
export { doorOpenAt };

const { PI, sin, cos, min, max, abs, hypot } = Math;
export const GREAT_TREE = { x: 9.7, z: -3.6, ring: 2.95 };
const near = (o, x, z, e = 0.02) => abs(o.position.x - x) < e && abs(o.position.z - z) < e;

/** Named tree placements of PLAN-V7 (T1 bough fir, T2 slim spruce, T3 birch, T4 Scots pine, T5 holly bush). */
export const TREES = [
  { sp: 'T3', x: -12.6, z: 2.6, seed: 101 }, { sp: 'T5', x: -12.3, z: 3.4, seed: 102 }, { sp: 'T2', x: -7.8, z: 2.8, h: 2.8, seed: 103 }, { sp: 'T1', x: -6.7, z: 3.2, h: 2.3, seed: 104 },
  { sp: 'T5', x: -6.6, z: -1.55, h: 0.95, seed: 105 }, { sp: 'T3', x: -5.9, z: -1.95, seed: 106 }, { sp: 'T1', x: -6.2, z: -2.6, h: 1.5, r: 0.55, seed: 107 }, { sp: 'T2', x: -1.55, z: -2.3, h: 2.3, seed: 108 },
  { sp: 'T4', x: 3.7, z: -7.0, seed: 109 }, { sp: 'T3', x: 3.2, z: -7.9, seed: 110 },
];

/** Background band z -8.2..-10.7: 18 T1, 10 T2, 8 T4, 8 T3, varied heights, none inside a house footprint. */
function bandTrees(houses) {
  const kinds = [...Array(18).fill('T1'), ...Array(10).fill('T2'), ...Array(8).fill('T4'), ...Array(8).fill('T3')]; const order = kinds.map((k, i) => ({ k, r: rnd(i, 55) })).sort((a, b) => a.r - b.r).map((o) => o.k);
  const out = []; const near_ = (x, z) => houses.some((h) => { const dx = x - h.x, dz = z - h.z; const c = cos(h.ry), s = sin(h.ry); const lx = dx * c - dz * s, lz = dx * s + dz * c; return abs(lx) < h.hw + 1.1 && abs(lz) < h.hd + 1.1; });
  order.forEach((sp, i) => {
    let x = -22 + 44 * (i + 0.5) / 44 + (rnd(i, 9) - 0.5) * 0.7, z = -8.2 - 2.5 * rnd(i, 11);
    for (let k = 0; k < 8 && near_(x, z); k++) { x += 1.1; z = -8.2 - 2.5 * rnd(i, 11 + k); }
    const base = sp === 'T1' ? 2.4 + 1.6 * rnd(i, 13) : sp === 'T2' ? 2.6 + 1.8 * rnd(i, 13) : undefined;
    out.push({ sp, x, z, h: base, r: sp === 'T1' ? 0.75 : undefined, seed: 200 + i });
  });
  for (let it = 0; it < 60; it++) { let moved = false; for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) { const a = out[i], b = out[j]; const dx = b.x - a.x, dz = b.z - a.z; const d = hypot(dx, dz) || 0.01; const need = 1.15; if (d < need) { const k = (need - d) / 2 / d; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; a.z = max(-10.7, min(-8.2, a.z)); b.z = max(-10.7, min(-8.2, b.z)); moved = true; } } for (const t of out) if (near_(t.x, t.z)) { t.x += 1.2; moved = true; } if (!moved) break; }
  return out;
}

function hills() {
  const B = new Batch('hills', { shadow: false, receive: false });
  const layers = [{ z: -22, c0: '#4F5EA6', c1: '#7886C8', a: 3.6, ph: 0.4 }, { z: -26, c0: '#6B79BC', c1: '#98A4D8', a: 4.6, ph: 2.1 }, { z: -30, c0: '#8A97CE', c1: '#B4BEE6', a: 5.6, ph: 4.3 }];
  layers.forEach((L, li) => {
    const n = 90, x0 = -70, dx = 140 / n; const pos = [], col = [], idx = [];
    const hAt = (x) => L.a * (0.55 + 0.25 * sin(x * 0.07 + L.ph) + 0.15 * sin(x * 0.19 + L.ph * 2) + 0.07 * sin(x * 0.47 + L.ph * 3));
    for (let i = 0; i <= n; i++) { const x = x0 + i * dx; const hh = hAt(x); pos.push(x, -2, L.z, x, hh, L.z); const a = new THREE.Color(L.c0), b = new THREE.Color(L.c1); col.push(a.r, a.g, a.b, b.r, b.g, b.b); }
    for (let i = 0; i < n; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    B.add(g, 'far', '#ffffff');
    // the vertex colours were supplied by hand; add() overwrote them with white, so restore from `col`
    const last = B.parts.far.at(-1); last.setAttribute('color', new THREE.Float32BufferAttribute(g.toNonIndexed().attributes.position.array.length ? (() => { const o = []; for (const i of idx) o.push(col[i * 3], col[i * 3 + 1], col[i * 3 + 2]); return o; })() : [], 3));
    if (li < 2) for (let k = 0; k < 22; k++) { const x = -48 + 96 * rnd(k, 70 + li), y = 0.35 + (hAt(x) - 0.6) * rnd(k, 71 + li) * 0.8; B.box('lit', rnd(k, 72) > 0.5 ? '#FFC77A' : '#FFB864', 0.28, 0.22, 0.05, x, y, L.z + 0.2); }
  });
  return B.build({ shadow: false });
}

function plaza(world, out) {
  const B = new Batch('plaza'); const { x, z, ring } = GREAT_TREE;
  // cobbled disc, centre (9.7,-2.0), r 7, soft edge
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 20, 64, 64, 63); gr.addColorStop(0, '#fff'); gr.addColorStop(0.7, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const am = new THREE.CanvasTexture(c); const disc = new THREE.Mesh(new THREE.CircleGeometry(7, 56), new THREE.MeshStandardMaterial({ map: cobbles(), alphaMap: am, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, color: '#E4E8FA' }));
  disc.rotation.x = -PI / 2; disc.position.set(9.7, 0.012, -2.0); disc.receiveShadow = true; disc.renderOrder = 1; world.add(disc);
  // hedge ring r 2.95, 0.35 m high, snow on top, red berries
  const N = 46; for (let i = 0; i < N; i++) { const a = i / N * PI * 2; const px = x + cos(a) * ring, pz = z + sin(a) * ring; const r = 0.19 + 0.03 * rnd(i, 5);
    B.sph('leaf', i % 2 ? '#1F5B3A' : '#2A6B45', r, px, 0.17, pz, 1.35, 1.0, 1.35, 8); B.sph('snow', '#EAF1FF', r * 0.95, px, 0.3, pz, 1.2, 0.5, 1.2, 8);
    for (let k = 0; k < 3; k++) { const aa = a + (rnd(i * 3 + k, 6) - 0.5) * 0.1; B.sph('glossy', '#D62839', 0.024, x + cos(aa) * (ring + (rnd(i, k) - 0.5) * 0.18), 0.24 + 0.08 * rnd(i, k + 3), z + sin(aa) * (ring + (rnd(i, k) - 0.5) * 0.18), 1, 1, 1, 6); } }
  out.colliders.push({ kind: 'ring', x, z, r: ring, w: 0.35, id: 'hedge' });
  // garland between the lamps (5.6,-0.5) and (12.4,-0.3) at y 2.6, with a short finial on each lamp and warm bulbs
  for (const [lx, lz] of [[5.6, -0.5], [12.4, -0.3]]) B.cyl('matte', '#28405C', 0.012, 0.015, 0.4, lx, 2.5, lz, 6);
  { const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40; pts.push(V(5.6 + 6.8 * k, 2.62 - 0.42 * sin(k * PI), -0.5 + 0.2 * k)); if (i % 2 === 1 && i < 40) B.sph('lit', ['#FFD45A', '#FF8B6B', '#FFE9A0', '#9DE8B0', '#8FC4FF'][i % 5], 0.036, pts[i].x, pts[i].y - 0.05, pts[i].z, 1, 1, 1, 6); }
    B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 70, 0.03, 6, false), 'matte', '#1F6E44'); for (let i = 3; i < 40; i += 6) B.sph('glossy', '#D9283F', 0.04, pts[i].x, pts[i].y + 0.02, pts[i].z + 0.03, 1.5, 1, 0.8, 6); }
  // lantern post with garland at (13.6,-3.4) (replaces the tree that touched the sleigh)
  { const lx = 13.6, lz = -3.4, h = 1.95; B.cyl('matte', '#28405C', 0.09, 0.13, 0.12, lx, 0.06, lz, 10); B.cyl('matte', '#28405C', 0.028, 0.04, h, lx, h / 2, lz, 8); B.sph('lit', '#FFE3A0', 0.115, lx, h + 0.08, lz, 1, 1, 1, 10); B.cone('matte', '#28405C', 0.19, 0.13, lx, h + 0.23, lz, 6); B.sph('snow', '#EAF1FF', 0.085, lx, h + 0.31, lz, 1.5, 0.5, 1.5, 8);
    const pts = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI * 4; pts.push(V(lx + cos(a) * (0.07 + 0.012 * i), 0.5 + i * 0.1, lz + sin(a) * (0.07 + 0.012 * i))); } B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.018, 6, false), 'matte', '#1F6E44');
    for (let i = 1; i < 14; i += 2) B.sph('lit', ['#FFD45A', '#FF8B6B', '#FFE9A0'][i % 3], 0.025, pts[i].x, pts[i].y, pts[i].z, 1, 1, 1, 6); B.add(new THREE.TorusGeometry(0.1, 0.03, 8, 18), 'matte', '#1F7A48', lx, h - 0.2, lz + 0.05); B.sph('matte', '#D9283F', 0.04, lx, h - 0.3, lz + 0.1, 1.5, 0.8, 0.6, 6);
    out.colliders.push({ kind: 'circle', x: lx, z: lz, r: 0.15, id: 'lanternPost' }); world.add(pool(lx, lz + 0.4, 2.8, 2.2, '#FFB45C', 0.26)); out.spots.lanternPost = [lx, 0, lz]; }
  // snowman (5.6,2.4) + T5 bush (5.0,3.0) crane foreground (the bush comes from the tree list)
  if (OPT.snowman) { const sx = 5.6, sz = 2.4; B.sph('snow', '#F4F8FF', 0.36, sx, 0.33, sz); B.sph('snow', '#F4F8FF', 0.27, sx, 0.85, sz); B.sph('snow', '#F4F8FF', 0.2, sx, 1.24, sz); B.sph('matte', '#1A1A1E', 0.026, sx - 0.07, 1.28, sz + 0.17, 1, 1, 1, 6); B.sph('matte', '#1A1A1E', 0.026, sx + 0.07, 1.28, sz + 0.17, 1, 1, 1, 6);
    B.add(new THREE.ConeGeometry(0.028, 0.22, 8), 'glossy', '#F08A24', sx, 1.23, sz + 0.28, PI / 2, 0, 0); for (const k of [0, 1, 2]) B.sph('matte', '#1A1A1E', 0.024, sx, 0.72 - k * 0.15, sz + 0.26, 1, 1, 1, 6);
    B.cyl('matte', '#D9283F', 0.17, 0.18, 0.18, sx, 1.47, sz, 12); B.cyl('matte', '#F6EBD8', 0.19, 0.19, 0.05, sx, 1.37, sz, 12); B.sph('snow', '#EAF1FF', 0.05, sx, 1.62, sz); B.add(new THREE.TorusGeometry(0.2, 0.05, 8, 18), 'matte', '#2F8F57', sx, 1.07, sz, PI / 2, 0, 0); for (const s of [-1, 1]) B.cyl('matte', '#5A3826', 0.013, 0.013, 0.55, sx + s * 0.38, 0.95, sz, 5, 0, 0, s * 0.9);
    out.colliders.push({ kind: 'circle', x: sx, z: sz, r: 0.42, id: 'plazaSnowman' }); }
  if (!OPT.snowman) out.colliders.push({ kind: 'circle', x: 5.6, z: 2.4, r: 0.45, id: 'plazaSnowman' });
  // brass switch post for shot 41 (Santa's TREE_FIX mark ~(8.26,-6.90)): post at (8.45,-6.45) h 1.2, plate, lever, bulb
  { const sx = 8.45, sz = -6.45; B.cyl('gold', '#C9A04A', 0.05, 0.07, 1.2, sx, 0.6, sz, 12); B.cyl('gold', '#C9A04A', 0.1, 0.12, 0.08, sx, 0.04, sz, 12); B.box('gold', '#D6B25A', 0.2, 0.28, 0.07, sx, 1.15, sz + 0.0); B.box('matte', '#2A2438', 0.09, 0.16, 0.02, sx, 1.15, sz + 0.045); B.box('gold', '#F2C250', 0.02, 0.1, 0.02, sx, 1.17, sz + 0.07, 0, 0, 0.35); B.sph('gold', '#F2C250', 0.025, sx - 0.036, 1.215, sz + 0.07, 1, 1, 1, 8); B.sph('lit', '#FFE08A', 0.03, sx, 1.34, sz, 1, 1, 1, 8);
    out.colliders.push({ kind: 'circle', x: sx, z: sz, r: 0.12, id: 'switchPost' }); out.spots.switchPost = [sx, 1.15, sz]; out.spots.switchLook = [sx, 1.2, sz - 0.15]; }
  world.add(B.build());
}

/** opt-in switches for later versions (default = the V9 set unchanged) */
export const OPT = { snowman: true };

/** Hide the old village objects this set replaces (by position, since the Santa2/3 set exposes only one flat group). */
function retire(set) {
  const keep = [[-3.4, -0.8], [-1.3, -4.2], [9.7, -3.6], [2.45, -3.75], [-7.4, -0.6], [-0.95, -1.25], [5.6, -0.5], [12.4, -0.3], [-12.4, 1.0], [-0.8, 0.9], [7.4, -3.6], [-11.6, -0.45 + 99], [-7.7, -0.75 + 99],
    [-4.9, -0.45], [1.0, -0.4], [6.9, -1.0], [12.0, -1.6], [-3.0, 1.8], [4.3, 1.6]];
  const seen = { hidden: 0, kept: 0 }; let lamp, bench; const pools = [];
  for (const o of set.group.children) {
    if (o.isMesh && o.geometry.type === 'SphereGeometry' && abs(o.position.y + 0.2) < 1e-3) { o.visible = false; seen.hidden++; continue; } // old hills
    if (o.isMesh && o.geometry.type === 'PlaneGeometry' && abs(o.position.y - 0.014) < 1e-3) { pools.push(o); continue; }
    if (!o.isGroup) continue;
    if (keep.some(([x, z]) => near(o, x, z))) { seen.kept++; if (near(o, -7.4, -0.6)) lamp = o; if (near(o, 7.4, -3.6)) bench = o; continue; }
    if (abs(o.position.y) < 1e-3 && o.children.length) { o.visible = false; seen.hidden++; }
  }
  if (lamp) lamp.position.set(-7.1, 0, -0.3); const lp = pools.find((p) => near(p, -7.4, -0.2, 0.05)); if (lp) lp.position.set(-7.1, lp.position.y, 0.1);
  if (bench) bench.position.set(6.0, 0, -3.2);
  // the stage's own named pools: the old home's pool in front of its door stays (it lights the snow); nothing else to move
  return { ...seen, lamp: !!lamp, bench: !!bench };
}

/** Install the V7 set on `stage` (Santa2..8 stage). Returns the contract for Santa9.js. */
export async function installSet(stage, _THREE, assets) {
  const set = stage.set; const world = new THREE.Group(); world.name = 'santa9Set'; set.group.add(world);
  const info = { retired: retire(set) };
  const colliders = []; const spots = {}; const out = { colliders, spots };
  const home = buildHome(world); colliders.push(...home.colliders); Object.assign(spots, home.spots);
  const V9 = new Batch('village'); const hs = buildHouses(V9); world.add(V9.build()); colliders.push(...hs.list.map((h) => ({ kind: 'box', x: h.x, z: h.z, hw: h.hw, hd: h.hd, ry: h.ry, id: h.name, top: h.top })));
  { const FB = new Batch('farRow', { shadow: false, receive: false }); buildFarRow(FB); world.add(FB.build({ shadow: false })); }
  world.add(hills());
  const treeList = [...TREES, ...bandTrees(hs.list)]; const nearTrees = treeList.slice(0, TREES.length); const band = treeList.slice(TREES.length);
  const tn = buildTrees(nearTrees, 'treesNear'); const tb = buildTrees(band, 'treesBand', { shadow: false }); world.add(tn.group, tb.group);
  for (const t of tn.list) colliders.push({ kind: 'circle', x: t.x, z: t.z, r: t.sp === 'T3' ? 0.18 : t.sp === 'T5' ? t.R * 0.9 : t.sp === 'T4' ? 0.2 : t.R * 0.7, id: `${t.sp}@${t.x},${t.z}`, sp: t.sp, H: t.H });
  plaza(world, out);
  // steam over the cocoa cup (a soft sprite loop)
  const steam = Array.from({ length: 3 }, () => { const s = glowSprite('#FFF6E8', 0.2, 0); s.material.blending = THREE.NormalBlending; world.add(s); return s; }); const sp0 = hs.extra.steam;
  // people and pets
  let people = null; try { people = await installPeople(stage, world, { assets, colliders, spots }); } catch (e) { info.peopleError = String(e?.message || e); console.warn('Santa9Set people:', e); }
  const occluders = []; world.traverse((m) => { if (m.isMesh && m.visible !== false && !m.userData.noOccluder && m.material && !m.material.transparent) occluders.push(m); });
  Object.assign(out, {
    info: { ...info, houses: hs.list, trees: [...tn.list, ...tb.list.map((t) => ({ ...t }))], people: people?.info },
    houses: hs.list, trees: { near: tn.list, band: tb.list }, world, home, occluders, people,
    doorOpenAt, doorLeafSegment: home.leafSegment, spots,
    update(t, camera) {
      home.update(t); people?.update(t, camera);
      steam.forEach((s, i) => { const k = ((t * 0.3 + i / 3) % 1); s.position.set(sp0[0] + 0.03 * sin(k * 7 + i), sp0[1] + k * 0.35, sp0[2] + 0.02); s.scale.setScalar(0.1 + 0.2 * k); s.material.opacity = 0.3 * sin(PI * k); });
    },
  });
  return out;
}
