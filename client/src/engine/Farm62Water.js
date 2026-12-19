// Episode 62 v2: the duck pond's surface effects. V-wake decals behind swimming ducks, ring ripples (drips, dabbles, plops, feet), floating autumn leaves.
// The animal builder calls: water.addWake(pos, speed, heading, id)  every frame for each swimmer (speed 0 hides it)
//                           water.ripple(t, pos, size)              once per splash / dabble / plop (idempotent: same t + place registers once)
// Everything shown is a pure function of the song time passed to update(t) (bursts are remembered by their start time, so scrubbing and re-renders agree).
import { THREE, TEX, col, rnd, smooth } from './Farm62Tex.js';

const { PI, sin, cos, hypot, floor, max, min } = Math;
const PO = { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 };

function wakeTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.clearRect(0, 0, 256, 256); x.lineCap = 'round';
  // apex at the top centre (the duck's chest), the two arms trail down and out, fading with distance, plus a faint centre trail
  for (const s of [-1, 1]) for (const [w, a0] of [[5, 0.75], [3, 0.5], [2, 0.35]]) { const off = [0, 26, 52][[5, 3, 2].indexOf(w)]; const g = x.createLinearGradient(0, 8, 0, 256); g.addColorStop(0, `rgba(255,255,255,${a0})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.strokeStyle = g; x.lineWidth = w; x.beginPath(); x.moveTo(128 + s * (off * 0.5), 12 + off * 0.2); x.quadraticCurveTo(128 + s * (46 + off), 100, 128 + s * (92 + off * 0.8), 250); x.stroke(); }
  const g2 = x.createLinearGradient(0, 8, 0, 256); g2.addColorStop(0, 'rgba(255,255,255,0.35)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g2; x.beginPath(); x.moveTo(118, 8); x.lineTo(138, 8); x.lineTo(146, 256); x.lineTo(110, 256); x.closePath(); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** the pond water effects. pond = { cx, cz, rx, rz, y }; ground(x, z) optional (leaves keep to the water). Returns the API below; add `group` to the scene (done here when G is given). */
export function createWater(G, pond, { seed = 6262, nWake = 8, nRing = 26, nLeaf = 16 } = {}) {
  const y = pond.y; const group = new THREE.Group(); group.name = 'farm62_waterFx'; G?.add(group); const R = rnd(seed);
  const inside = (x, z) => ((x - pond.cx) / pond.rx) ** 2 + ((z - pond.cz) / pond.rz) ** 2;
  // ---- wakes: a plane per swimmer, apex at the chest, length and width grow with speed
  const wTex = wakeTex(); const wakes = []; for (let i = 0; i < nWake; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: wTex, transparent: true, opacity: 0, depthWrite: false, fog: false, color: '#EEF6FA', ...PO })); m.visible = false; m.renderOrder = 3; m.name = 'farm62_wake'; group.add(m); wakes.push({ m, used: false }); }
  const wslot = new Map(); let wnext = 0;
  /** pos {x, z}, speed m/s, heading rad (0 faces +z, 90 deg = +x), id: any key per swimmer. speed < 0.03 hides the wake. */
  function addWake(pos, speed, heading, id = 0) {
    let k = wslot.get(id); if (k == null) { k = wnext++ % nWake; wslot.set(id, k); } const w = wakes[k]; const op = smooth((speed - 0.03) / 0.2);
    if (op <= 0.001 || inside(pos.x, pos.z) > 1.05) { w.m.visible = false; return; }
    const L = 0.55 + 2.2 * min(speed, 0.4), W = 0.45 + 1.5 * min(speed, 0.4); w.m.visible = true; w.m.material.opacity = 0.62 * op; w.m.position.set(pos.x + sin(heading) * 0.12, y + 0.004, pos.z + cos(heading) * 0.12);
    w.m.rotation.set(0, heading + PI, 0); w.m.scale.set(W, 1, L);
  }
  // ---- ring ripples: a pool of expanding rings (burst time + place registered once, drawn as pure function of t)
  const rTex = TEX.ringTex(); const rings = []; for (let i = 0; i < nRing; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: rTex, transparent: true, opacity: 0, depthWrite: false, fog: false, color: '#EAF4F8', ...PO })); m.visible = false; m.renderOrder = 3; m.name = 'farm62_ripple'; group.add(m); rings.push(m); }
  const bursts = []; const seen = new Set(); const DUR = 1.6;
  /** ring ripple at song time t at pos {x, z}; size = final diameter in m (default 0.7). Call as often as you like: the same (t, place) registers once. */
  function ripple(t, pos, size = 0.7) { const key = (t * 20 | 0) + ':' + (pos.x * 8 | 0) + ':' + (pos.z * 8 | 0); if (seen.has(key)) return; seen.add(key); bursts.push({ t, x: pos.x, z: pos.z, size }); if (bursts.length > 4000) bursts.splice(0, 1000); }
  // ---- floating autumn leaves (keep to the pond, drift on slow loops; a few bunch against the reeds)
  const lg = new THREE.CircleGeometry(0.06, 6); lg.rotateX(-PI / 2); lg.scale(1, 1, 1.5); const lim = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, side: THREE.DoubleSide }), nLeaf); lim.name = 'farm62_pondLeaves'; lim.receiveShadow = true; group.add(lim);
  const LC = ['#C8321E', '#E0521C', '#F4A12A', '#F2C232', '#C2702E', '#B8262E'].map(col); const leaves = Array.from({ length: nLeaf }, (_, i) => ({ a: R() * 6.28, e: 0.25 + R() * 0.62, w: (R() - 0.5) * 0.05, ph: R() * 6.28, s: 0.8 + R() * 0.7, c: LC[i % LC.length] }));
  leaves.forEach((l, i) => lim.setColorAt(i, l.c)); lim.instanceColor.needsUpdate = true; lim.frustumCulled = false; const q = new THREE.Object3D();
  function update(t) {
    for (const m of rings) m.visible = false; let k = 0;
    for (let i = bursts.length - 1; i >= 0 && k < nRing; i--) { const b = bursts[i]; const u = (t - b.t) / DUR; if (u < 0 || u > 1) continue; const m = rings[k++]; m.visible = true; m.material.opacity = 0.7 * (1 - u) * smooth(u / 0.06); m.scale.setScalar(b.size * (0.15 + 0.85 * u)); m.position.set(b.x, y + 0.006, b.z); }
    leaves.forEach((l, i) => { const a = l.a + l.w * t + 0.12 * sin(t * 0.21 + l.ph); const e = l.e + 0.04 * sin(t * 0.17 + l.ph * 2); q.position.set(pond.cx + cos(a) * pond.rx * e * 0.9, y + 0.008 + 0.002 * sin(t * 1.3 + l.ph), pond.cz + sin(a) * pond.rz * e * 0.9); q.rotation.set(0, l.ph + 0.3 * sin(t * 0.4 + l.ph), 0); q.scale.setScalar(l.s); q.updateMatrix(); lim.setMatrixAt(i, q.matrix); }); lim.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { group, addWake, ripple, update, wakes, leaves: lim };
}
