// "Orange Peel Prayer" Version 3, Studio Quality (episode 5), "The Orange Lantern Cottage": the world. New file; opt-in only
// (equipment types starting with peel5, setting.peel5). Everything is a pure function of shot time u (and the shot's song start t0).
// Map (m; +x east, +z south toward the garden, floor y = 0, plan: projects/ep05-orange-peel-prayer-hq/DIRECTION-PLAN.md):
//   kitchen x -3..3, z -2.4..2.4 (closed room, ceiling 2.5); front wall z 2.40-2.70 with the picture window (x -1.6..-0.2, y 0.34..1.45)
//   and the clementine door (x 0.2..1.1, hinge east); porch z 2.7..3.6; path x 0.25..1.05 to the stone wall + gate at z 5.6; orchard beyond.
// Types (all take move / show:[[a,b]] in shot time):
//   peel5sky {t0}   peel5world {}   peel5cottage {door:[[u,deg]…], doorLight:[[u,b]…], warm:[[u,b]…]}   peel5garden {swing:{at,deg,dur}, bell:[u…], lamps:[[u,b]…], string:[[u,b]…], gateLamp:[[u,b]…]}
//   peel5lantern {on:[[u,b]…], hold:[…]}   peel5cup {hold:[…]}   peel5stars {at:[u,u,u]}   peel5snow {at, box, n, speed:[[u,v]…]}   peel5neckbow {hold:[…]}   peel5puff {at:[u…], hold}
// Performance (hold resolvers) is in Peel5Perform.js.
import * as THREE from 'three';
import { boughFir } from './Oak6Fir.js';
import { keyed, tex, std, mesh, flat, free, at, glow, rnd, ease, clamp01, snowM, pillows } from './Oak6Base.js';

const { PI, sin, cos, min, max, sqrt, atan2, hypot } = Math;
// ---------- shared cache: every shot clones these (geometry and materials are shared, nothing is rebuilt per shot) ----------
const MEMO = new Map(); const memo = (k, f) => { let v = MEMO.get(k); if (!v) { v = f(); MEMO.set(k, v); } return v; };
const M = () => memo('mats', () => ({
  snow: new THREE.MeshStandardMaterial({ color: '#F4F7FF', roughness: 0.88, emissive: '#26386A', emissiveIntensity: 0.15 }),
  stone: new THREE.MeshStandardMaterial({ color: '#B9B6B0', roughness: 0.95 }),
  white: new THREE.MeshStandardMaterial({ color: '#F3EEE4', roughness: 0.92 }),
  plaster: new THREE.MeshStandardMaterial({ color: '#F6E2A4', roughness: 0.9 }),
  cream: new THREE.MeshStandardMaterial({ color: '#FBF1DA', roughness: 0.6 }),
  corn: new THREE.MeshStandardMaterial({ color: '#4C7BD6', roughness: 0.55 }),
  clem: new THREE.MeshStandardMaterial({ color: '#F08A24', roughness: 0.5 }),
  wood: new THREE.MeshStandardMaterial({ color: '#B98550', roughness: 0.75 }),
  dark: new THREE.MeshStandardMaterial({ color: '#5A3A24', roughness: 0.8 }),
  slate: new THREE.MeshStandardMaterial({ color: '#4A5F86', roughness: 0.8 }),
  brass: new THREE.MeshStandardMaterial({ color: '#E2B54A', metalness: 0.85, roughness: 0.3 }),
  copper: new THREE.MeshStandardMaterial({ color: '#C8743A', metalness: 1, roughness: 0.28 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#BFD8FF', transparent: true, opacity: 0.07, roughness: 0.05, metalness: 0, depthWrite: false, side: THREE.DoubleSide }),
  lampM: new THREE.MeshStandardMaterial({ color: '#FFE3A0', emissive: '#FFB438', emissiveIntensity: 1 }),
  pend: new THREE.MeshStandardMaterial({ color: '#FFE3A0', emissive: '#FFB84A', emissiveIntensity: 1.4 }),
  orange: new THREE.MeshStandardMaterial({ color: '#F28A1C', roughness: 0.45 }),
  red: new THREE.MeshStandardMaterial({ color: '#C8102E', roughness: 0.4 }),
  green: new THREE.MeshStandardMaterial({ color: '#2F7D5B', roughness: 0.8 }),
  bark: new THREE.MeshStandardMaterial({ color: '#6E5A4E', roughness: 0.95 }),
  starM: new THREE.MeshStandardMaterial({ color: '#F6A030', emissive: '#FF9A30', emissiveIntensity: 0.9, roughness: 0.5 }),
  bulbM: new THREE.MeshBasicMaterial({ color: '#FFC870', toneMapped: false }),
}));
const box = (w, h, d, m, shadow = true) => mesh(new THREE.BoxGeometry(w, h, d), m, shadow);
const place = (o, x, y, z) => { o.position.set(x, y, z); return o; };
/** Height of the snow ground: flat near the cottage, path and porch, gently rolling beyond. */
export const groundY = (x, z) => { const d = max(0, hypot(x, z - 3.5) - 7.5); return min(0.15, d * 0.02) * (0.5 + 0.5 * sin(x * 0.37 + 1.3) * cos(z * 0.29)); };

// ---------- sky: cobalt dome, painted stars, moon ----------
function peel5sky(p) {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 16), new THREE.MeshBasicMaterial({ map: tex('p5sky', 2048, 1024, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#0B1740'); l.addColorStop(0.35, '#1C3670'); l.addColorStop(0.5, '#3A5E9C'); l.addColorStop(0.62, '#6B8CC4'); l.addColorStop(1, '#6B8CC4'); c.fillStyle = l; c.fillRect(0, 0, w, h);
    for (let i = 0; i < (p.stars ?? 1400); i++) { const x = rnd(i, 51) * w, y = Math.pow(rnd(i, 52), 0.8) * h * 0.47; const r = 0.8 + 2.2 * Math.pow(rnd(i, 53), 3); c.fillStyle = `rgba(255,246,220,${0.55 + 0.45 * rnd(i, 54)})`; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); if (r > 2) { c.strokeStyle = 'rgba(255,246,220,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - r * 3, y); c.lineTo(x + r * 3, y); c.moveTo(x, y - r * 3); c.lineTo(x, y + r * 3); c.stroke(); } } }), side: THREE.BackSide, toneMapped: false, fog: false, depthWrite: false }));
  dome.renderOrder = -10; g.add(dome);
  const moonP = new THREE.Vector3(...(p.moonDir || [-1, 0.38, 0.35])).normalize().multiplyScalar(88);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5.2, 28, 18), new THREE.MeshBasicMaterial({ color: '#FFF6DC', toneMapped: false, fog: false })); moon.position.copy(moonP); g.add(moon);
  const halo = glow('#CFE0FF', 38, 0.5); halo.position.copy(moonP); g.add(halo); const halo2 = glow('#FFF0D0', 15, 0.5); halo2.position.copy(moonP); g.add(halo2);
  const stars = []; for (let i = 0; i < 70; i++) { const a = rnd(i, 1) * PI * 2, el = 0.12 + rnd(i, 2) * 1.2; const s = glow(['#FFFFFF', '#FFF2C8', '#D8E0FF'][i % 3], 1.1 + 1.2 * rnd(i, 3), 0.7); s.position.set(sin(a) * cos(el) * 100, sin(el) * 100, cos(a) * cos(el) * 100); g.add(s); stars.push(s); }
  free(g);
  return { group: g, invisible: true, fixed: true, height: 0, pose(u) { const T = (p.t0 || 0) + u; const hb = keyed(p.moon || [[0, 0.7], [98.5, 0.7], [99.6, 1.0], [200, 1.0]], T); halo.material.opacity = 0.4 * hb; halo2.material.opacity = 0.5 * hb; stars.forEach((s, i) => { s.material.opacity = 0.5 + 0.4 * sin(T * (0.6 + rnd(i, 4)) + i * 3); }); } };
}

// ---------- world: rolling snow ground, hills, far firs, apple orchard ----------
function appleTree(x, z, seed, big) {
  const g = new THREE.Group(); const m = M(); const H = (big ? 1.0 : 0.85) * (3.2 + 0.8 * rnd(seed, 1)) * 0.5;
  const trunk = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.08 * sin(seed), H * 0.5, 0.05), new THREE.Vector3(0.1, H, 0)]);
  g.add(mesh(new THREE.TubeGeometry(trunk, 10, 0.16, 8), m.bark));
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + seed; const len = 1.1 + 0.7 * rnd(seed + i, 3); const y0 = H * (0.55 + 0.1 * (i % 3)); const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0.08, y0, 0), new THREE.Vector3(0.08 + sin(a) * len * 0.5, y0 + 0.35, cos(a) * len * 0.5), new THREE.Vector3(0.08 + sin(a) * len, y0 + 0.55 + 0.3 * rnd(i, seed), cos(a) * len)]);
    g.add(mesh(new THREE.TubeGeometry(c, 10, 0.055, 6), m.bark, false)); g.add(pillows(c, 3, 0.1)); }
  g.position.set(x, groundY(x, z), z); free(g); return g;
}
function peel5world() {
  const root = memo('p5world', () => {
    const g = new THREE.Group(); const m = M();
    const geo = new THREE.PlaneGeometry(120, 120, 120, 120); geo.rotateX(-PI / 2); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, groundY(P.getX(i), P.getZ(i)) - 0.005); geo.computeVertexNormals();
    g.add(mesh(geo, new THREE.MeshStandardMaterial({ color: '#F4F7FF', roughness: 0.9, emissive: '#2A3C70', emissiveIntensity: 0.18 }), false));
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2 + 0.2, r = 40 + 16 * rnd(i, 3); const h = mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshStandardMaterial({ color: i % 2 ? '#DCE6FA' : '#C9D8F4', roughness: 1, emissive: '#2C4378', emissiveIntensity: 0.3 }), false); h.scale.set(14 + 10 * rnd(i, 4), 5 + 5 * rnd(i, 5), 14 + 8 * rnd(i, 6)); h.position.set(sin(a) * r, -1.2, cos(a) * r); g.add(h); }
    [[-12, -6, 5.4], [10, -10, 5.8], [-16, 6, 6.2], [15, 4, 4.8], [-9, 16, 5.0], [8, 18, 5.6], [22, -2, 6], [-24, -4, 6.4]].forEach(([x, z, H], i) => { const t = boughFir({ H, R: H * 0.32, y0: H * 0.1, tiers: 9, most: 14, least: 5, leaf: 0.26, step: 0.2, seed: 60 + i, snow: 1 }); t.group.position.set(x, groundY(x, z), z); t.group.traverse((o) => { o.userData.noCollide = true; }); g.add(t.group); });
    [[-2.8, 4.2, 1, 1], [-4.8, 6.8, 2, 1], [3.4, 7.5, 3, 1], [-1.5, 9.5, 4, 1], [5.6, 4.6, 5, 0], [2.2, 11, 6, 1]].forEach(([x, z, s, b]) => g.add(appleTree(x, z, s, b)));
    // the window tree: a limb that reaches (-2.0, 1.30, 3.30) for the sleeping robin, with a string of lights
    const limb = new THREE.CatmullRomCurve3([new THREE.Vector3(-2.7, 1.5, 4.1), new THREE.Vector3(-2.4, 1.45, 3.7), new THREE.Vector3(-2.0, 1.27, 3.3), new THREE.Vector3(-1.75, 1.3, 3.1)]); g.add(mesh(new THREE.TubeGeometry(limb, 12, 0.04, 6), m.bark, false)); g.add(pillows(limb, 3, 0.07));
    free(g); return g;
  });
  const g = root.clone(true); return { group: g, invisible: true, fixed: true, height: 0, pose() {} };
}

// ---------- the cottage: exterior shell, kitchen, picture window, door, porch ----------
const checker = () => tex('p5check', 256, 256, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#F4E8CF' : '#C5D4F0'; c.fillRect(x * 32, y * 32, 32, 32); c.fillStyle = 'rgba(80,70,60,0.18)'; c.fillRect(x * 32, y * 32, 32, 2); c.fillRect(x * 32, y * 32, 2, 32); } }, [3.2, 3.2]);
const rugTex = () => tex('p5rug', 256, 128, (c, w, h) => { c.fillStyle = '#E8A55A'; c.fillRect(0, 0, w, h); c.strokeStyle = '#FBF1DA'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, h - 20); c.strokeStyle = '#4C7BD6'; c.lineWidth = 4; c.strokeRect(22, 22, w - 44, h - 44); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#FBF1DA' : '#4C7BD6'; c.beginPath(); c.arc(40 + i * 22, h / 2, 7, 0, 7); c.fill(); } });
const frostTex = () => tex('p5frost', 512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const edge = (x, y, r) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(235,245,255,0.8)'); q.addColorStop(1, 'rgba(235,245,255,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }; for (let i = 0; i < 160; i++) { const side = i % 4; const t = rnd(i, 1); const r = 14 + 40 * rnd(i, 2); if (side === 0) edge(t * w, 4, r); else if (side === 1) edge(t * w, h - 4, r * 1.3); else if (side === 2) edge(4, t * h, r); else edge(w - 4, t * h, r); } });
function peel5cottage() {
  const root = memo('p5cottage', () => {
    const g = new THREE.Group(); const m = M(); const T = 0.3;
    const W = (x0, x1, y0, y1, zc, { inner = true } = {}) => { const w = x1 - x0, h = y1 - y0; const o = flat(place(box(w, h, T, m.white, false), (x0 + x1) / 2, (y0 + y1) / 2, zc)); g.add(o);
      if (inner) { const s = flat(place(box(w, h, 0.02, m.plaster, false), (x0 + x1) / 2, (y0 + y1) / 2, zc - T / 2 - 0.011)); if (zc > 0) g.add(s); } };
    // front wall with openings (window x -1.6..-0.2, y 0.34..1.45; door x 0.2..1.1, y 0..1.85)
    const zf = 2.55; const WL = 2.5;
    const FW = (x0, x1, y0, y1) => { const w = x1 - x0, h = y1 - y0; g.add(flat(place(box(w, h, T, m.white, false), (x0 + x1) / 2, (y0 + y1) / 2, zf))); g.add(flat(place(box(w, h, 0.02, m.plaster, false), (x0 + x1) / 2, (y0 + y1) / 2, zf - T / 2 - 0.011))); };
    FW(-3.3, -1.6, 0, WL); FW(-1.6, -0.2, 0, 0.34); FW(-1.6, -0.2, 1.45, WL); FW(-0.2, 0.2, 0, WL); FW(0.2, 1.1, 1.85, WL); FW(1.1, 3.3, 0, WL);
    // back and side walls
    g.add(flat(place(box(6.6, WL, T, m.white, false), 0, WL / 2, -2.55))); g.add(flat(place(box(6.0, WL, 0.02, m.plaster, false), 0, WL / 2, -2.39)));
    for (const sx of [-1, 1]) { g.add(flat(place(box(T, WL, 5.4, m.white, false), sx * 3.15, WL / 2, 0))); g.add(flat(place(box(0.02, WL, 4.8, m.plaster, false), sx * 2.99, WL / 2, 0))); }
    // wainscot, dado rail, skirting (cream beadboard 0.9 m, cornflower rail)
    const wain = (w, d, x, z, ry) => { const o = flat(place(box(w, 0.9, d, m.cream, false), x, 0.45, z)); o.rotation.y = ry; g.add(o); const r = flat(place(box(w, 0.05, d + 0.02, m.corn, false), x, 0.92, z)); r.rotation.y = ry; g.add(r); };
    wain(6.0, 0.03, 0, -2.37, 0); wain(4.8, 0.03, -2.97, 0, PI / 2); wain(4.8, 0.03, 2.97, 0, PI / 2); wain(1.5, 0.03, -2.25, 2.4 - 0.15, 0); wain(2.3, 0.03, 2.0, 2.4 - 0.15, 0);
    // floor, ceiling, beams, rug
    const floor = mesh(new THREE.PlaneGeometry(6, 4.8), new THREE.MeshStandardMaterial({ map: checker(), roughness: 0.6 }), false); floor.rotation.x = -PI / 2; floor.position.y = 0.004; g.add(floor);
    const ceil = flat(mesh(new THREE.PlaneGeometry(6, 4.8), m.cream, false)); ceil.rotation.x = PI / 2; ceil.position.y = WL; g.add(ceil);
    for (let i = -2; i <= 2; i++) g.add(flat(place(box(0.14, 0.16, 4.8, m.wood, false), i * 1.2, WL - 0.08, 0)));
    const rug = mesh(new THREE.PlaneGeometry(2.6, 1.5), new THREE.MeshStandardMaterial({ map: rugTex(), roughness: 1 }), false); rug.rotation.x = -PI / 2; rug.position.set(0.1, 0.008, 1.25); g.add(rug);
    const mat = mesh(new THREE.PlaneGeometry(0.7, 0.4), new THREE.MeshStandardMaterial({ color: '#8A5A38', roughness: 1 }), false); mat.rotation.x = -PI / 2; mat.position.set(0.65, 0.01, 2.02); g.add(mat);
    // kitchen: range (west), dresser and table (north), pans, bowl of oranges
    g.add(place(box(0.8, 0.95, 1.2, m.cream), -2.55, 0.475, -0.8)); g.add(place(box(0.84, 0.04, 1.24, m.dark), -2.55, 0.97, -0.8)); for (let i = 0; i < 4; i++) g.add(place(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 16), m.dark, false), -2.55 + (i % 2 ? 0.16 : -0.16), 1.0, -0.8 + (i < 2 ? -0.28 : 0.28)));
    g.add(place(box(0.5, 1.4, 0.3, m.corn), -0.9, 0.7, -2.2)); for (let i = 0; i < 3; i++) g.add(place(box(0.46, 0.03, 0.26, m.cream, false), -0.9, 0.5 + i * 0.4, -2.2));
    for (let i = 0; i < 4; i++) { const pl = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.015, 18), m.cream, false); pl.rotation.x = PI / 2 - 0.2; pl.position.set(-1.05 + i * 0.1, 0.95, -2.04); g.add(pl); }
    const tb = place(box(1.0, 0.04, 0.7, m.wood), 1.7, 0.72, -1.1); g.add(tb); for (const [dx, dz] of [[-0.45, -0.3], [0.45, -0.3], [-0.45, 0.3], [0.45, 0.3]]) g.add(place(box(0.05, 0.7, 0.05, m.wood), 1.7 + dx, 0.36, -1.1 + dz));
    g.add(place(mesh(new THREE.SphereGeometry(0.13, 16, 10, 0, PI * 2, PI / 2, PI / 2), m.cream, false), 1.7, 0.74, -1.1)); for (let i = 0; i < 5; i++) g.add(place(mesh(new THREE.SphereGeometry(0.06, 14, 10), m.orange, false), 1.7 + 0.06 * sin(i * 1.3), 0.81 + (i > 3 ? 0.07 : 0), -1.1 + 0.06 * cos(i * 1.3)));
    for (let i = 0; i < 4; i++) { const pan = mesh(new THREE.CylinderGeometry(0.1 + 0.02 * i, 0.09 + 0.02 * i, 0.06, 18), m.copper, false); pan.rotation.x = PI / 2; pan.position.set(-2.95, 1.6 - 0.02 * i, -1.5 + i * 0.3); pan.rotation.z = PI / 2; g.add(pan); }
    // pendant lamp (warm, no flame) and garland of dried orange slices over the window
    g.add(place(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.5, 4), m.dark, false), 0.2, 2.25, 0.4)); g.add(place(mesh(new THREE.SphereGeometry(0.11, 16, 12, 0, PI * 2, 0, PI * 0.7), m.pend, false), 0.2, 1.98, 0.4));
    for (let i = 0; i < 18; i++) { const k = i / 17; const x = -1.7 + 1.6 * k; const y = 1.62 - 0.12 * sin(PI * k); const s = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 18), new THREE.MeshStandardMaterial({ color: '#F2A030', emissive: '#C86A10', emissiveIntensity: 0.35, roughness: 0.6 }), false); s.rotation.x = PI / 2; s.position.set(x, y, 2.2); g.add(s); }
    // picture window: frame (cornflower), sills, glass (clean), frost on the rim only
    const fr = (w, h, d, x, y, z) => g.add(place(box(w, h, d, m.corn), x, y, z));
    for (const z of [2.275, 2.72]) { fr(1.5, 0.07, 0.06, -0.9, 1.485, z); fr(1.5, 0.07, 0.06, -0.9, 0.305, z); fr(0.07, 1.18, 0.06, -1.635, 0.9, z); fr(0.07, 1.18, 0.06, -0.165, 0.9, z); }
    g.add(place(box(1.6, 0.04, 0.16, m.cream), -0.9, 0.34, 2.34)); // inner sill board z 2.26..2.42
    g.add(place(box(1.6, 0.04, 0.36, m.cream), -0.9, 0.32, 2.6)); g.add(place(box(1.6, 0.045, 0.3, m.snow, false), -0.9, 0.35, 2.64)); // outer ledge and its snow
    const glass = mesh(new THREE.PlaneGeometry(1.4, 1.11), m.glass, false); glass.position.set(-0.9, 0.895, 2.42); glass.userData.noCollide = true; glass.renderOrder = 5; g.add(glass);
    const frost = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.11), new THREE.MeshBasicMaterial({ map: frostTex(), transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false })); frost.position.set(-0.9, 0.895, 2.418); frost.renderOrder = 6; frost.userData.noCollide = true; g.add(frost);
    // door frame, wreath outside, porch hood, flagstone porch
    fr(0.07, 1.9, 0.34, 0.165, 0.95, zf); fr(0.07, 1.9, 0.34, 1.135, 0.95, zf); fr(1.0, 0.07, 0.34, 0.65, 1.885, zf);
    const wreath = mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 24), m.green, false); wreath.position.set(0.65, 1.55, 2.73); g.add(wreath); const bw = mesh(new THREE.SphereGeometry(0.06, 10, 8), m.red, false); bw.scale.set(1.5, 1, 0.6); bw.position.set(0.65, 1.35, 2.76); g.add(bw);
    for (let i = 0; i < 8; i++) { const s = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.006, 14), m.starM, false); s.rotation.x = PI / 2; s.position.set(0.65 + 0.2 * cos(i * 0.785), 1.55 + 0.2 * sin(i * 0.785), 2.755); g.add(s); }
    const porch = place(box(1.9, 0.05, 1.0, m.stone), 0.65, 0.025, 3.15); g.add(porch); g.add(place(box(1.9, 0.03, 1.0, m.snow, false), 0.65, 0.065, 3.15)); porch.scale.setScalar(1);
    const hood = place(box(1.7, 0.07, 0.7, m.slate), 0.65, 2.15, 3.0); hood.rotation.x = -0.2; g.add(hood); const hs = place(box(1.72, 0.07, 0.72, m.snow, false), 0.65, 2.22, 3.0); hs.rotation.x = -0.2; g.add(hs);
    for (const x of [-0.1, 1.4]) { const br = place(box(0.05, 0.4, 0.05, m.dark), x, 2.0, 2.78); g.add(br); }
    const pl = place(box(0.14, 0.2, 0.14, m.lampM, false), 1.35, 1.75, 2.85); pl.name = 'porchLamp'; g.add(pl);
    // roof (slate under a rounded snow cap), gables, chimney
    for (const s of [-1, 1]) { const r = place(box(7.0, 0.12, 3.5, m.slate), 0, 3.3, s * 1.5); r.rotation.x = s * -0.485; g.add(flat(r)); const c = place(box(7.0, 0.22, 3.5, m.snow, false), 0, 3.38, s * 1.5); c.rotation.x = s * -0.485; g.add(flat(c)); }
    const gab = new THREE.Shape(); gab.moveTo(-2.75, 0); gab.lineTo(2.75, 0); gab.lineTo(0, 1.65); gab.lineTo(-2.75, 0); for (const sx of [-1, 1]) { const o = mesh(new THREE.ExtrudeGeometry(gab, { depth: 0.3, bevelEnabled: false }), m.white, false); o.rotation.y = PI / 2; o.position.set(sx * 3.3 + (sx > 0 ? 0 : 0.3) - 0.15, 2.5, 0); o.position.x = sx * 3.15 - 0.15; g.add(flat(o)); }
    g.add(flat(place(box(0.6, 1.6, 0.6, m.stone), -2.4, 3.6, -0.6))); g.add(flat(place(box(0.7, 0.14, 0.7, m.snow, false), -2.4, 4.45, -0.6)));
    // lights: pendant (kitchen), window spill (outside), door spill, porch lantern
    const pend = new THREE.PointLight('#FFD08A', 1.2, 6.5, 1.5); pend.position.set(0.2, 1.9, 0.4); pend.name = 'pend'; g.add(pend);
    const win = new THREE.PointLight('#FFB066', 0, 5, 1.6); win.position.set(-0.9, 0.9, 3.5); win.name = 'winSpill'; g.add(win);
    const door = new THREE.PointLight('#FFC27A', 0, 5, 1.6); door.position.set(0.65, 1.0, 3.6); door.name = 'doorSpill'; g.add(door);
    const porchL = new THREE.PointLight('#FFC27A', 0.7, 3.2, 1.6); porchL.position.set(1.35, 1.7, 3.1); porchL.name = 'porchLight'; g.add(porchL);
    // glow sprites: window (outside) and porch lantern
    const wg = glow('#FFB45A', 3.0, 0); wg.position.set(-0.9, 0.9, 3.2); wg.name = 'winGlow'; g.add(wg);
    // the door leaf (hinge east, opens inward)
    const hinge = new THREE.Group(); hinge.position.set(1.1, 0, zf); hinge.name = 'doorHinge'; g.add(hinge);
    const leaf = place(box(0.9, 1.85, 0.07, m.clem), -0.45, 0.925, 0); hinge.add(leaf); hinge.add(place(box(0.5, 0.5, 0.075, m.clem), -0.45, 1.45, 0));
    const kn = place(mesh(new THREE.SphereGeometry(0.035, 12, 8), m.brass, false), -0.8, 0.95, -0.06); hinge.add(kn); hinge.add(place(mesh(new THREE.SphereGeometry(0.035, 12, 8), m.brass, false), -0.8, 0.95, 0.06));
    free(g); return g;
  });
  const g = root.clone(true);
  return { group: g, fixed: true, height: 0, seats: {}, pose(u, sp) { const s = sp || this.spec || {}; const hinge = g.getObjectByName('doorHinge'); hinge.rotation.y = -(keyed(s.door, u, 0)) * PI / 180;
    g.getObjectByName('doorSpill').intensity = 2.2 * keyed(s.doorLight, u, 0); g.getObjectByName('winSpill').intensity = 1.5 * keyed(s.warm, u, 0.7); g.getObjectByName('winGlow').material.opacity = 0.22 * keyed(s.warm, u, 0.7);
    g.getObjectByName('pend').intensity = 1.2 * (s.inside ?? 1); g.getObjectByName('porchLight').intensity = 0.7 * keyed(s.porch, u, 1); } };
}

// ---------- the garden: path, stone wall, gate with bell, lamps, apple-tree lights ----------
function peel5garden() {
  const root = memo('p5garden', () => {
    const g = new THREE.Group(); const m = M();
    for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) { const s = mesh(new THREE.BoxGeometry(0.22, 0.03, 0.17), m.stone, false); s.position.set(0.38 + j * 0.25 + 0.03 * sin(i * 3 + j), 0.012, 3.7 + i * 0.17 * 1.0 + 0.02 * cos(j)); s.rotation.y = 0.2 * sin(i + j * 2); g.add(s); }
    for (let i = 0; i < 40; i++) { const x = i < 20 ? -9 + i * 0.4 : 1.05 + (i - 20) * 0.4; const w = mesh(new THREE.BoxGeometry(0.4, 0.44 + 0.03 * rnd(i, 1), 0.26), m.stone); w.position.set(x < 0.25 && x > -9 ? x : x, 0.22, 5.6); if (x > 0.25 && x < 1.05) continue; g.add(w); const c = mesh(new THREE.BoxGeometry(0.42, 0.06, 0.28), m.snow, false); c.position.set(x, 0.47 + 0.015 * rnd(i, 1), 5.6); g.add(c); }
    for (const x of [0.2, 1.1]) { g.add(place(box(0.12, 0.62, 0.12, m.dark), x, 0.31, 5.6)); g.add(place(mesh(new THREE.SphereGeometry(0.09, 10, 6), m.snow, false), x, 0.64, 5.6)); }
    const hinge = new THREE.Group(); hinge.position.set(0.25, 0, 5.6); hinge.name = 'gateHinge'; g.add(hinge); const GW = 0.8;
    for (let i = 0; i < 5; i++) hinge.add(place(box(0.11, 0.33 + 0.05 * sin(PI * i / 4), 0.045, m.corn), (i + 0.5) * GW / 5, 0.2, 0));
    for (const y of [0.1, 0.28]) hinge.add(place(box(GW, 0.05, 0.05, m.corn), GW / 2, y, -0.03));
    const bell = new THREE.Group(); bell.position.set(GW * 0.85, 0.46, 0); bell.name = 'bell'; bell.add(place(mesh(new THREE.SphereGeometry(0.045, 12, 8), m.brass, false), 0, -0.05, 0)); hinge.add(bell);
    const gl = place(box(0.12, 0.16, 0.12, m.lampM, false), 1.15, 0.72, 5.6); gl.name = 'gateLamp'; g.add(gl); const gg = glow('#FFC05A', 1.2, 0.4); gg.position.set(1.15, 0.74, 5.6); gg.name = 'gateGlow'; g.add(gg);
    [[0.1, 3.95], [1.2, 4.45], [0.1, 4.95], [1.2, 5.3]].forEach(([x, z], i) => { g.add(place(mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.28, 8), m.dark, false), x, 0.14, z)); const l = place(mesh(new THREE.SphereGeometry(0.075, 14, 10), m.lampM, false), x, 0.34, z); l.name = 'lamp' + i; g.add(l); const q = glow('#FFC070', 0.8, 0.5); q.position.set(x, 0.36, z); q.name = 'lampGlow' + i; g.add(q); });
    for (let i = 0; i < 16; i++) { const k = i / 15; const b = place(mesh(new THREE.SphereGeometry(0.022, 8, 6), m.bulbM, false), -2.7 + 0.85 * k + 0.0, 1.5 - 0.1 * sin(PI * k) + 0.0, 4.1 - 0.9 * k); b.name = 'str' + i; g.add(b); }
    const lampL = new THREE.PointLight('#FFC070', 0, 3.2, 1.8); lampL.position.set(0.65, 0.6, 4.6); lampL.name = 'pathLight'; g.add(lampL);
    free(g); return g;
  });
  const g = root.clone(true); const m = M();
  return { group: g, fixed: true, invisible: false, height: 0, pose(u, sp) { const s = sp || this.spec || {};
    const sw = s.swing; const k = sw ? ease((u - sw.at) / (sw.dur ?? 1.2)) : 0; const dec = sw ? Math.exp(-max(0, u - sw.at - (sw.dur ?? 1.2)) * 1.0) : 1; g.getObjectByName('gateHinge').rotation.y = (sw?.deg ?? 0) * PI / 180 * (k * (0.35 + 0.65 * dec));
    let bell = 0; for (const t of s.bell || []) { const q = u - t; if (q > 0 && q < 1.8) bell += sin(q * 26) * Math.exp(-q * 2.2); } g.getObjectByName('bell').rotation.z = 0.5 * bell;
    const lb = keyed(s.lamps, u, 0.35); for (let i = 0; i < 4; i++) { const wake = s.lampWake ? clamp01((u - (s.lampWake + 0.2 * i)) / 0.3) : 1; const b = lb * wake; g.getObjectByName('lamp' + i).material = b > 0.5 ? m.lampM : memo('lampOff', () => new THREE.MeshStandardMaterial({ color: '#B8A890', emissive: '#7A5A30', emissiveIntensity: 0.25 })); g.getObjectByName('lampGlow' + i).material.opacity = 0.5 * b; }
    g.getObjectByName('pathLight').intensity = 1.2 * lb; const gb = keyed(s.gateLamp, u, 0.6); g.getObjectByName('gateGlow').material.opacity = 0.5 * gb; m.lampM.emissiveIntensity = 0.7 + 1.0 * lb;
    const sb = keyed(s.string, u, 0); for (let i = 0; i < 16; i++) { const b = g.getObjectByName('str' + i); b.visible = sb > 0.01 && clamp01(sb * 1.2 - i * 0.05) > 0; } } };
}

// ---------- the orange-peel lantern: a hollowed orange, star holes, clove ring, brass bail; no flame ----------
const peelTex = () => tex('p5peel', 256, 256, (c, w, h) => { c.fillStyle = '#F28A1C'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${150 + 90 * rnd(i, 2) | 0},${60 + 50 * rnd(i, 3) | 0},10,0.16)`; c.beginPath(); c.arc(rnd(i, 1) * w, rnd(i, 4) * h, 1 + 1.6 * rnd(i, 5), 0, 7); c.fill(); } });
const holeTex = () => tex('p5holes', 512, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFC060'; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = (i + (r % 2) * 0.5) * w / 6 + 40, y = 70 + r * 55; c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * PI / 5 - PI / 2, rr = k % 2 ? 7 : 16; c.lineTo(x + cos(a) * rr, y + sin(a) * rr); } c.closePath(); c.fill(); } });
function peel5lantern() {
  const root = memo('p5lantern', () => {
    const g = new THREE.Group(); const m = M();
    const fruit = mesh(new THREE.SphereGeometry(0.1, 28, 20), new THREE.MeshPhysicalMaterial({ map: peelTex(), color: '#FFFFFF', roughness: 0.42, clearcoat: 0.35, emissive: '#FFFFFF', emissiveMap: holeTex(), emissiveIntensity: 0 }), false); fruit.scale.set(1, 0.92, 1); fruit.position.y = 0.092; fruit.name = 'fruit'; g.add(fruit);
    const rim = mesh(new THREE.TorusGeometry(0.043, 0.008, 8, 24), new THREE.MeshStandardMaterial({ color: '#FFF1D6', roughness: 0.8 }), false); rim.rotation.x = PI / 2; rim.position.y = 0.18; g.add(rim);
    for (let i = 0; i < 12; i++) { const c = mesh(new THREE.SphereGeometry(0.008, 6, 5), new THREE.MeshStandardMaterial({ color: '#5A3622' }), false); c.position.set(0.075 * cos(i * 0.5236), 0.145, 0.075 * sin(i * 0.5236)); g.add(c); }
    const bail = mesh(new THREE.TorusGeometry(0.075, 0.0045, 6, 24, PI), m.brass, false); bail.position.y = 0.175; g.add(bail); bail.position.y = 0.176;
    const gl = glow('#FFB45A', 0.7, 0); gl.position.y = 0.09; gl.name = 'lglow'; g.add(gl);
    const pl = new THREE.PointLight('#FFB45A', 0, 3.0, 1.8); pl.position.y = 0.1; pl.name = 'llight'; g.add(pl);
    free(g); return g;
  });
  const g = root.clone(true); const fruit = g.getObjectByName('fruit');
  return { group: g, fixed: true, height: 0.2, pose(u, sp) { const s = sp || this.spec || {}; const b = keyed(s.on, u, 1); fruit.material = this._mat ||= fruit.material.clone(); fruit.material.emissiveIntensity = 1.6 * b; g.getObjectByName('lglow').material.opacity = 0.55 * b; g.getObjectByName('llight').intensity = 0.9 * b; g.visible = s.show ? s.show.some(([a, c]) => u >= a && u < c) : true; } };
}
function peel5cup() {
  const root = memo('p5cup', () => { const g = new THREE.Group(); const m = M();
    g.add(place(mesh(new THREE.SphereGeometry(0.07, 18, 12, 0, PI * 2, PI / 2, PI / 2), new THREE.MeshStandardMaterial({ color: '#F28A1C', roughness: 0.5, side: THREE.DoubleSide }), false), 0, 0.07, 0));
    const ring = mesh(new THREE.TorusGeometry(0.07, 0.006, 8, 24), new THREE.MeshStandardMaterial({ color: '#FFF1D6', roughness: 0.8 }), false); ring.rotation.x = PI / 2; ring.position.y = 0.07; g.add(ring);
    for (let i = 0; i < 9; i++) g.add(place(mesh(new THREE.SphereGeometry(0.008, 6, 5), new THREE.MeshStandardMaterial({ color: '#C9A15A' }), false), 0.03 * cos(i * 2.1) * (i % 3 ? 1 : 0.4), 0.052, 0.03 * sin(i * 2.1)));
    free(g); return g; });
  const g = root.clone(true); return { group: g, fixed: true, height: 0.08, pose(u, sp) { const s = sp || this.spec || {}; g.visible = s.show ? s.show.some(([a, c]) => u >= a && u < c) : true; } };
}
/** Peel stars pressed on the window (inner face of the glass), each appears at its time. */
function peel5stars() {
  const root = memo('p5stars', () => { const g = new THREE.Group(); const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k * PI / 5 - PI / 2, r = k % 2 ? 0.026 : 0.06; sh.lineTo(cos(a) * r, sin(a) * r); } sh.closePath();
    const geo = new THREE.ShapeGeometry(sh); [[-1.2, 1.1], [-0.8, 1.2], [-0.5, 1.02], [-1.05, 0.7], [-0.62, 0.62]].forEach(([x, y], i) => { const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#F6A030', emissive: '#FF9A30', emissiveIntensity: 0.8, side: THREE.DoubleSide })); o.position.set(x, y, 2.412); o.rotation.z = i * 0.7; o.name = 'st' + i; g.add(o); });
    free(g); return g; });
  const g = root.clone(true); return { group: g, fixed: true, height: 0, invisible: true, pose(u, sp) { const s = sp || this.spec || {}; for (let i = 0; i < 5; i++) { const o = g.getObjectByName('st' + i); const t = (s.at || [])[i]; o.visible = t != null && u >= t; o.scale.setScalar(t != null ? 0.2 + 0.8 * ease((u - t) / 0.25) : 1); } } };
}
/** Neck bow (bunny's own bow): sits on the bunny's neck, visible in the show windows. */
function peel5neckbow() {
  const root = memo('p5neckbow', () => { const g = new THREE.Group(); const m = M();
    const k = mesh(new THREE.SphereGeometry(0.018, 10, 8), m.red, false); g.add(k); for (const d of [-1, 1]) { const l = mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 16), m.red, false); l.scale.set(1, 0.7, 0.6); l.position.x = d * 0.035; l.rotation.z = d * 0.3; g.add(l); const t = place(box(0.016, 0.06, 0.004, m.red, false), d * 0.012, -0.04, 0); t.rotation.z = d * 0.2; g.add(t); }
    free(g); return g; });
  const g = root.clone(true); return { group: g, fixed: true, height: 0, invisible: true, pose(u, sp) { const s = sp || this.spec || {}; g.visible = (s.show || [[0, 1e9]]).some(([a, c]) => u >= a && u < c); } };
}
/** Falling snow: instanced points, deterministic from shot time (box centred on at; flakes inside the near-lens zone are not made). */
function peel5snow(p) {
  const n = p.n ?? 3000; const box = p.box || [8, 5, 8]; const c = p.at || [0, 2.5, 3];
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: p.size ?? 0.035, map: tex('p5flake', 64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,0.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, sizeAttenuation: true, toneMapped: false, opacity: 0.9 })); pts.frustumCulled = false;
  const g = new THREE.Group(); g.add(pts); free(g);
  const dist = (u) => { let d = 0; const k = p.speed || [[0, 0.35]]; const step = 0.25; for (let t = 0; t < u; t += step) d += keyed(k, t) * min(step, u - t); return d; };
  return { group: g, fixed: true, invisible: true, height: 0, pose(u) { const d = dist(u); const P = geo.attributes.position; for (let i = 0; i < n; i++) { const y = ((rnd(i, 6) * box[1] - d * (0.7 + 0.6 * rnd(i, 7))) % box[1] + box[1]) % box[1]; P.setXYZ(i, c[0] + (rnd(i, 5) - 0.5) * box[0] + 0.12 * sin(u * 0.5 + i), c[1] - box[1] / 2 + y, c[2] + (rnd(i, 8) - 0.5) * box[2]); } P.needsUpdate = true; } };
}
/** A breath puff in front of a mouth (cold bunny). hold places it; at = start times. */
function peel5puff() {
  const g = new THREE.Group(); const s = [0, 1, 2].map((i) => { const q = glow('#FFFFFF', 0.1, 0); g.add(q); return q; }); free(g);
  return { group: g, fixed: true, invisible: true, height: 0, pose(u, sp) { const p = sp || this.spec || {}; s.forEach((q, i) => { let o = 0, k = 0; for (const t of p.at || []) { const x = (u - t) / 1.1; if (x > 0 && x < 1) { o = max(o, sin(PI * x) * 0.5); k = x; } } q.material.opacity = o * (1 - i * 0.25); q.scale.setScalar(0.08 + 0.2 * k + i * 0.05); q.position.set(0.05 * i + 0.03 * k, 0.04 * k * (i + 1), 0.12 * k + 0.03 * i); }); } };
}

const BUILD = { peel5sky, peel5world, peel5cottage, peel5garden, peel5lantern, peel5cup, peel5stars, peel5neckbow, peel5snow, peel5puff };
export function buildPeel5(e) {
  if (typeof e.type !== 'string' || !e.type.startsWith('peel5') || !BUILD[e.type]) return null;
  const eq = { seats: {}, height: 0, ...BUILD[e.type](e) }; eq.type = e.type; eq.spec = e;
  const basePose = eq.pose; const showWin = e.show; eq.pose = (u) => { basePose.call(eq, u, e); if (showWin && !['peel5lantern', 'peel5cup', 'peel5neckbow'].includes(e.type)) eq.group.visible = showWin.some(([a, b]) => u >= a && u < b); };
  return eq;
}
