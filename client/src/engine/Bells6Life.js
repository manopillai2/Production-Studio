// "Ring Your Little Bells" V4 (6 Dec 2026): the living town. New tree types (snow cherry, silver birch, rowan, willow, light trees, topiary), six house types,
// plaza dressing (chestnut cart, sleigh, bench, mailbox, bunting), ducks and a far flock. Birds that perch use Oak6Robin. Helpers come from Bells5Set.js (H).
import * as THREE from 'three';
import { boughFir } from './Bells6Fir.js';
import { buildOak6Robin } from './Oak6Robin.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function buildLife(H) {
  const { std, velvet, lacquer, lit, metalGold, mesh, at, box, ball, cyl, torus, tube, quiet, canvasTex, SNOW, halo, rnd, V, col, PI, sin, cos, min, max, abs, clamp01, ease, gable, icicles, chimney, wreath, windowFrame, cottage } = H;
  const bark = (c = '#4A3426') => std(c, { roughness: 0.95 });
  const snowCap = (x, y, z, sx, sy, sz) => at(ball(1, SNOW(), sx, sy, sz), x, y, z);
  /** a branching bare-wood tree: trunk + n limbs each with a few twigs; returns the limb tip points for blossoms, berries and snow */
  function limbs({ H: h, spread, n, seed, trunk = 0.07, wood = '#4A3426', droop = 0.0, fine = 0 }) {
    const g = new THREE.Group(); const tips = []; const m = bark(wood);
    g.add(tube([[0, 0, 0], [0.03 * (rnd(seed, 1) - 0.5), h * 0.35, 0.03 * (rnd(seed, 2) - 0.5)], [0.05 * (rnd(seed, 3) - 0.5), h * 0.62, 0.0]], trunk, m, 14));
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed; const y0 = h * (0.34 + 0.55 * (i / n)); const L = spread * (1 - 0.45 * (i / n)) * (0.8 + 0.4 * rnd(i, seed + 4)); const dir = [sin(a), cos(a)];
      const p0 = [0, y0, 0], p1 = [dir[0] * L * 0.5, y0 + L * (0.35 - droop), dir[1] * L * 0.5], p2 = [dir[0] * L, y0 + L * (0.5 - droop * 2.2), dir[1] * L];
      g.add(tube([p0, p1, p2], trunk * 0.42 * (1 - 0.5 * i / n), m, 10)); tips.push(V(...p2), V(...p1));
      for (let k = 0; k < 2; k++) { const b = a + (k ? 0.7 : -0.7); const q1 = [p1[0] + sin(b) * L * 0.32, p1[1] + L * (0.22 - droop), p1[2] + cos(b) * L * 0.32]; g.add(tube([p1, q1], trunk * 0.18, m, 6)); tips.push(V(...q1)); }
    }
    if (fine) { const geos = []; tips.forEach((tp, i) => { for (let k = 0; k < fine; k++) { const b = rnd(i * 5 + k, seed + 11) * PI * 2; const len = 0.22 + 0.26 * rnd(i, k + seed); const e = tp.clone().add(V(sin(b) * len, (rnd(i, k + 40) - 0.35) * len * 0.8, cos(b) * len)); geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([tp.clone(), tp.clone().lerp(e, 0.5).add(V(0, 0.03, 0)), e]), 3, 0.005, 4, false)); tips.push(e); } }); g.add(mesh(mergeGeometries(geos), m)); }
    return { g, tips };
  }
  const instBalls = (pts, r, mat, jitter = 0.03, seed = 1) => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), mat, pts.length); const M = new THREE.Matrix4(); pts.forEach((p, i) => { M.compose(p.clone().add(V((rnd(i, seed) - 0.5) * jitter, (rnd(i, seed + 1) - 0.5) * jitter, (rnd(i, seed + 2) - 0.5) * jitter)), new THREE.Quaternion(), V(1, 0.8 + 0.4 * rnd(i, seed + 3), 1).multiplyScalar(0.7 + 0.6 * rnd(i, seed + 4))); im.setMatrixAt(i, M); }); im.castShadow = false; return im; };
  const trees = {
    /** pink blossom tree wearing snow on every limb: warm, pretty, unmistakably a winter tree */
    cherry(h = 3.2, seed = 1) {
      const { g, tips } = limbs({ H: h, spread: h * 0.5, n: 11, seed, trunk: 0.09, wood: '#3E2A24', droop: 0.05 }); const pts = []; for (const t of tips) for (let k = 0; k < 4; k++) pts.push(t.clone().add(V((rnd(k, seed + tips.indexOf(t)) - 0.5) * 0.45, (rnd(k, 5) - 0.3) * 0.3, (rnd(k, 7) - 0.5) * 0.45)));
      g.add(instBalls(pts, 0.1, new THREE.MeshStandardMaterial({ color: '#F6B8CB', roughness: 0.85, emissive: col('#4a2330'), emissiveIntensity: 0.25 }), 0.05, seed), instBalls(pts.filter((_, i) => i % 3 === 0).map((p) => p.clone().add(V(0.02, 0.06, 0))), 0.085, new THREE.MeshStandardMaterial({ color: '#FFE3EA', roughness: 0.85, emissive: col('#503030'), emissiveIntensity: 0.3 }), 0.05, seed + 5), instBalls(tips.map((t) => t.clone().add(V(0, 0.05, 0))), 0.07, SNOW(), 0.05, seed + 9));
      g.add(snowCap(0, 0.04, 0, 0.5, 0.12, 0.5)); return g;
    },
    /** silver birch: pale trunk with dark marks, thin drooping limbs, snow, a few gold catkins */
    birch(h = 4.0, seed = 1) {
      const { g, tips } = limbs({ H: h, spread: h * 0.34, n: 13, seed, trunk: 0.075, wood: '#E9E4DA', droop: -0.08, fine: 3 });
      const marks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.012, 0.012), std('#2A2622'), 22); const M = new THREE.Matrix4(); for (let i = 0; i < 22; i++) { const y = 0.3 + (h * 0.6) * rnd(i, seed); const a = rnd(i, seed + 3) * PI * 2; M.compose(V(sin(a) * 0.072, y, cos(a) * 0.072), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), V(0.6 + rnd(i, 4), 1, 1)); marks.setMatrixAt(i, M); } g.add(marks);
      g.add(instBalls(tips.filter((_, i) => i % 2 === 0).map((t) => t.clone().add(V(0, 0.025, 0))), 0.028, SNOW(), 0.04, seed + 2), instBalls(tips.filter((_, i) => i % 4 === 1).map((t) => t.clone().add(V(0, -0.06, 0))), 0.02, new THREE.MeshStandardMaterial({ color: '#E3B24A', roughness: 0.8 }), 0.03, seed + 8)); g.add(snowCap(0, 0.04, 0, 0.4, 0.1, 0.4)); return g;
    },
    /** rowan with red berry clusters (robins like it) */
    rowan(h = 2.4, seed = 1) {
      const { g, tips } = limbs({ H: h, spread: h * 0.45, n: 10, seed, trunk: 0.06, wood: '#5A4234', droop: 0.02 });
      g.add(instBalls(tips.flatMap((t) => [t.clone(), t.clone().add(V(0.05, -0.05, 0.04))]), 0.034, lacquer('#D9283F'), 0.07, seed), instBalls(tips.map((t) => t.clone().add(V(0, 0.05, 0))), 0.06, SNOW(), 0.05, seed + 3)); g.add(snowCap(0, 0.04, 0, 0.35, 0.1, 0.35)); return g;
    },
    /** frosted willow: long hanging switches with snow, by the stream */
    willow(h = 3.4, seed = 1) {
      const g = new THREE.Group(); const m = bark('#5E4A38'); g.add(tube([[0, 0, 0], [0.08, h * 0.35, 0.02], [0.0, h * 0.62, 0.0]], 0.11, m, 14));
      const tips = []; for (let i = 0; i < 16; i++) { const a = i * 2.39996 + seed; const r = 0.3 + 0.9 * rnd(i, seed + 4); const x = sin(a) * r, z = cos(a) * r; const y = h * (0.6 + 0.12 * rnd(i, seed + 5)); const len = 1.2 + 1.3 * rnd(i, seed + 6); g.add(tube([[0, y + 0.1, 0], [x * 0.7, y + 0.35, z * 0.7], [x, y + 0.1, z], [x * 1.06, y - len * 0.5, z * 1.06], [x * 1.1, y - len, z * 1.1]], 0.006, std(i % 3 ? '#B8B890' : '#D8D0B0', { roughness: 0.9 }), 12)); tips.push(V(x, y + 0.14, z)); }
      g.add(instBalls(tips, 0.09, SNOW(), 0.08, seed), snowCap(0, h * 0.62, 0, 0.5, 0.14, 0.5)); return g;
    },
    /** a fir wearing warm bulbs; glow(k) fades them up (the "light trees" that wake on the walk home) */
    lightTree(h = 2.2, seed = 1) {
      const g = new THREE.Group(); const f = boughFir({ H: h, R: h * 0.31, y0: h * 0.12, tiers: 14, most: 13, least: 5, step: 0.11, leaf: 0.15, seed: 60 + seed * 5, snow: 1.0 }).group; g.add(f);
      const n = 46; const bm = new THREE.MeshBasicMaterial({ color: '#FFD27A', toneMapped: false }); const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 6), bm, n); const M = new THREE.Matrix4();
      for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; const y = h * 0.16 + (h * 0.78) * k; const r = h * 0.31 * (1 - k) ** 0.9 + 0.05; const a = i * 2.39996 * 1.7 + seed; M.compose(V(sin(a) * r * 1.0, y, cos(a) * r * 1.0), new THREE.Quaternion(), V(1, 1, 1)); bulbs.setMatrixAt(i, M); } g.add(bulbs);
      const hal = halo('#FFC76A', h * 1.5, 0); hal.position.set(0, h * 0.5, 0.2); g.add(hal); const lt = new THREE.PointLight('#FFC77A', 0, 4.8, 1.6); lt.position.set(0, h * 0.5, 0.5); g.add(lt);
      g.userData.set = (k, t) => { const f2 = clamp01(k); bm.color.set('#7A5A38').lerp(col('#FFD27A').multiplyScalar(1.5), f2).multiplyScalar(0.9 + 0.1 * sin(t * 2.0 + seed)); hal.material.opacity = 0.4 * f2; lt.intensity = 1.5 * f2; }; g.userData.set(0, 0); return g;
    },
    /** topiary and holly pots for the doors */
    topiary(seed = 1) { const g = new THREE.Group(); g.add(at(cyl(0.16, 0.12, 0.26, lacquer(seed % 2 ? '#B5283D' : '#2F6E5A'), 18), 0, 0.13, 0), at(ball(0.2, velvet('#2B7A4B')), 0, 0.5, 0), at(ball(0.13, velvet('#2B7A4B')), 0, 0.78, 0), at(ball(0.04, lacquer('#D9283F')), 0.1, 0.55, 0.16)); return g; },
  };
  // ---------- houses: six types on a 0.5 m grid of colour, all with lit windows, snow, wreaths ----------
  const houses = {
    /** tall pastel two-storey with a bay window and flower boxes */
    pastel(o = {}) { const g = new THREE.Group(); const w = o.w || 2.4, h1 = 1.55, h2 = 1.2, d = 1.6; const wm = velvet(o.wall || '#F2B8C6', { sheen: 0.2 });
      g.add(at(box(w, h1 + h2, d, wm, 0.05), 0, (h1 + h2) / 2, 0), at(box(w + 0.08, 0.24, d + 0.08, std('#B3A8A8'), 0.05), 0, 0.12, 0));
      const r = gable(w, d, 0.9, o.roof || '#8A4458', wm); r.position.y = h1 + h2; g.add(r, icicles(w, h1 + h2 + 0.02, d / 2 + 0.14, 16));
      for (const x of [-w * 0.28, w * 0.28]) { const q = windowFrame(0.46, 0.55, '#FFF0D6'); q.position.set(x, h1 + h2 * 0.5, d / 2 + 0.02); g.add(q); }
      const bay = box(0.9, 0.7, 0.4, wm, 0.06); bay.position.set(-w * 0.25, 0.9, d / 2 + 0.15); g.add(bay); const bw = windowFrame(0.7, 0.5, '#FFF0D6'); bw.position.set(-w * 0.25, 0.92, d / 2 + 0.36); g.add(bw);
      g.add(at(box(0.52, 1.05, 0.07, std('#6E3B2A'), 0.03), w * 0.25, 0.58, d / 2 + 0.02)); const wr = wreath(0.11); wr.position.set(w * 0.25, 0.85, d / 2 + 0.08); g.add(wr, at(box(0.7, 0.07, 0.3, SNOW(), 0.03), w * 0.25, 0.06, d / 2 + 0.14));
      for (const x of [-w * 0.28, w * 0.28]) g.add(at(box(0.5, 0.1, 0.14, std('#7A4A2C'), 0.02), x, h1 + h2 * 0.5 - 0.34, d / 2 + 0.12), at(ball(0.07, velvet('#D9283F'), 3, 0.6, 0.9), x, h1 + h2 * 0.5 - 0.25, d / 2 + 0.12));
      const c = chimney(); c.position.set(w * 0.28, h1 + h2 + 0.3, -0.1); g.add(c); return g; },
    /** half-timbered cottage: cream plaster, dark beams, a jettied upper floor */
    timber(o = {}) { const g = new THREE.Group(); const w = o.w || 2.3, d = 1.5; const plaster = velvet('#F3E4C4'), beam = std('#4A2E1E');
      g.add(at(box(w, 1.5, d, plaster, 0.04), 0, 0.75, 0), at(box(w + 0.3, 1.1, d + 0.3, plaster, 0.04), 0, 2.05, 0), at(box(w + 0.1, 0.22, d + 0.1, std('#A39A9A'), 0.05), 0, 0.11, 0));
      for (const x of [-w / 2, -w / 6, w / 6, w / 2]) g.add(at(box(0.08, 1.5, 0.06, beam, 0.01), x, 0.75, d / 2 + 0.01));
      for (const x of [-w / 2 - 0.15, -w / 6, w / 6, w / 2 + 0.15]) g.add(at(box(0.08, 1.1, 0.06, beam, 0.01), x, 2.05, (d + 0.3) / 2 + 0.01));
      for (const y of [0.04, 1.5, 2.6]) g.add(at(box(w + 0.3, 0.09, 0.07, beam, 0.01), 0, y + 0.02, (y > 1.4 ? d + 0.3 : d) / 2 + 0.02));
      const r = gable(w + 0.3, d + 0.3, 0.95, '#6B3A34', plaster); r.position.y = 2.6; g.add(r, icicles(w + 0.3, 2.62, (d + 0.3) / 2 + 0.14, 14));
      for (const x of [-w * 0.3, w * 0.3]) { const q = windowFrame(0.42, 0.5, '#FFF0D6'); q.position.set(x, 2.1, (d + 0.3) / 2 + 0.03); g.add(q); }
      g.add(at(box(0.5, 1.0, 0.07, std('#6E3B2A'), 0.03), -0.4, 0.55, d / 2 + 0.03), at(box(0.66, 0.07, 0.3, SNOW(), 0.03), -0.4, 0.06, d / 2 + 0.16)); const q = windowFrame(0.5, 0.5, '#FFF0D6'); q.position.set(0.55, 0.9, d / 2 + 0.03); g.add(q); const wr = wreath(0.1); wr.position.set(-0.4, 0.82, d / 2 + 0.09); g.add(wr);
      const c = chimney(); c.position.set(-w * 0.3, 3.1, -0.1); g.add(c); return g; },
    /** bakery: striped awning, round sign with a loaf, glowing shop window, bread on a stand */
    bakery() { const g = new THREE.Group(); const w = 2.5, h = 1.8, d = 1.5; const wm = velvet('#E8C27A', { sheen: 0.25 });
      g.add(at(box(w, h, d, wm, 0.05), 0, h / 2, 0), at(box(w + 0.08, 0.22, d + 0.08, std('#A39A9A'), 0.05), 0, 0.11, 0)); const r = gable(w, d, 0.85, '#7A3C34', wm); r.position.y = h; g.add(r, icicles(w, h + 0.02, d / 2 + 0.14, 16));
      const win = windowFrame(1.1, 0.8, '#7A3C34'); win.position.set(-0.35, 0.95, d / 2 + 0.03); g.add(win);
      for (let i = 0; i < 9; i++) { const m = velvet(i % 2 ? '#FFF1D6' : '#2F6E5A'); const s = box(w * 0.5 / 9 * 1.04, 0.05, 0.55, m, 0.02); at(s, -0.35 - 0.62 + i * (1.24 / 8), 1.5, d / 2 + 0.25); s.rotation.x = 0.4; g.add(s); }
      g.add(at(box(0.5, 1.05, 0.07, std('#7A3C34'), 0.03), 0.8, 0.58, d / 2 + 0.03));
      const sign = new THREE.Mesh(new THREE.CircleGeometry(0.22, 28), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(128, 128, (c) => { c.fillStyle = '#7A3C34'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#E9B866'; c.beginPath(); c.ellipse(64, 66, 44, 26, 0, 0, 7); c.fill(); c.strokeStyle = '#B87A3A'; c.lineWidth = 5; for (const x of [44, 64, 84]) { c.beginPath(); c.moveTo(x - 6, 52); c.lineTo(x + 6, 78); c.stroke(); } }) })); sign.position.set(0.8, 1.45, d / 2 + 0.06); g.add(sign);
      const c = chimney(); c.position.set(0.7, h + 0.35, -0.1); g.add(c); return g; },
    /** turret corner house: a round tower with a cone roof */
    turret() { const g = new THREE.Group(); const wm = velvet('#B8A2D6', { sheen: 0.2 }); g.add(at(box(2.0, 1.9, 1.5, wm, 0.05), 0, 0.95, 0), at(cyl(0.7, 0.7, 3.0, wm, 28), 1.1, 1.5, 0.2)); const cone = mesh(new THREE.ConeGeometry(0.88, 1.2, 28), std('#5A3C7A')); cone.position.set(1.1, 3.6, 0.2); g.add(cone, at(ball(0.04, metalGold()), 1.1, 4.25, 0.2), at(ball(0.76, SNOW(), 1, 0.12, 1), 1.1, 3.1, 0.2));
      const r = gable(2.0, 1.5, 0.8, '#5A3C7A', wm); r.position.y = 1.9; g.add(r); for (const [x, y] of [[-0.45, 1.1], [0.2, 1.1], [1.1, 1.0], [1.1, 2.2]]) { const q = windowFrame(0.36, 0.48, '#FFF0D6'); q.position.set(x, y, x > 0.9 ? 0.2 + 0.7 : 0.78); if (x > 0.9) q.position.z = 0.9 + 0.01; g.add(q); } g.add(at(box(0.5, 1.0, 0.07, std('#4A2E5A'), 0.03), -0.5, 0.55, 0.78)); return g; },
    /** narrow stepped-gable row house (Dutch style) */
    stepped(o = {}) { const g = new THREE.Group(); const wm = velvet(o.wall || '#9CC4D8', { sheen: 0.2 }); const w = 1.7, d = 1.5; g.add(at(box(w, 2.6, d, wm, 0.04), 0, 1.3, 0), at(box(w + 0.08, 0.2, d + 0.08, std('#A39A9A'), 0.05), 0, 0.1, 0));
      for (let i = 0; i < 4; i++) g.add(at(box(w - i * 0.4, 0.2, d, wm, 0.02), 0, 2.7 + i * 0.2, 0), at(box(w - i * 0.4 + 0.06, 0.06, d + 0.06, SNOW(), 0.02), 0, 2.82 + i * 0.2, 0));
      for (const y of [1.0, 1.9]) for (const x of [-0.4, 0.4]) { const q = windowFrame(0.38, 0.5, '#FFF0D6'); q.position.set(x, y, d / 2 + 0.02); g.add(q); } g.add(at(box(0.46, 0.7, 0.07, std('#5A3C34'), 0.03), 0.0, 0.5, d / 2 + 0.03)); const wr = wreath(0.09); wr.position.set(0, 0.62, d / 2 + 0.08); g.add(wr); return g; },
    /** village chapel with a swinging bell in a little tower */
    chapel() { const g = new THREE.Group(); const wm = velvet('#F1E6D6', { sheen: 0.2 }); g.add(at(box(2.4, 1.7, 3.0, wm, 0.05), 0, 0.85, 0), at(box(2.5, 0.2, 3.1, std('#A39A9A'), 0.05), 0, 0.1, 0)); const r = gable(2.4, 3.0, 1.1, '#5F4A6A', wm); r.rotation.y = 0; r.position.y = 1.7; g.add(r);
      g.add(at(box(0.8, 2.6, 0.8, wm, 0.05), 0, 1.3, 1.65)); const tc = mesh(new THREE.ConeGeometry(0.65, 1.2, 4), std('#5F4A6A')); tc.rotation.y = PI / 4; tc.position.set(0, 3.2, 1.65); g.add(tc, at(ball(0.04, metalGold()), 0, 3.85, 1.65));
      const arch = at(box(0.36, 0.56, 0.5, std('#2A1E18'), 0.04), 0, 2.4, 2.0); g.add(arch); const bell = new THREE.Group(); bell.position.set(0, 2.62, 1.99); const bb = mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.28, 18, 1, true), metalGold()); bb.position.y = -0.14; bell.add(bb); g.add(bell); g.userData.bell = bell;
      for (const [x, y] of [[-0.6, 1.0], [0.6, 1.0]]) { const q = windowFrame(0.3, 0.7, '#FFF0D6'); q.position.set(x, y, 1.51 + 0); q.position.z = 1.51; g.add(q); } g.add(at(box(0.8, 1.25, 0.07, std('#6E3B2A'), 0.03), 0, 0.64, 1.67 + 0.37));
      g.add(at(box(0.8, 1.25, 0.07, std('#6E3B2A'), 0.03), 0, 0.64, 2.06)); return g; },
  };
  // ---------- plaza dressing ----------
  const dressing = {
    chestnutCart() { const g = new THREE.Group(); const wood = std('#8A5232'); g.add(at(box(0.9, 0.12, 0.6, wood, 0.02), 0, 0.72, 0), at(box(0.85, 0.5, 0.5, wood, 0.03), 0, 0.5, 0)); for (const x of [-0.5, 0.5]) { const w = cyl(0.3, 0.3, 0.06, wood, 20); w.rotation.x = PI / 2; g.add(at(w, x, 0.3, 0.32), at(cyl(0.3, 0.3, 0.06, wood, 20), x, 0.3, -0.32)); g.children.at(-1).rotation.x = PI / 2; }
      g.add(at(cyl(0.18, 0.14, 0.14, std('#2B2B33', { metalness: 0.5 }), 18), 0, 0.85, 0), at(ball(0.13, lit('#FF8A3A', 1.6), 1, 0.3, 1), 0, 0.93, 0)); for (let i = 0; i < 4; i++) g.add(at(cyl(0.012, 0.012, 1.4, std('#5E3420'), 6), (i % 2 ? 1 : -1) * 0.42, 1.4, (i < 2 ? 1 : -1) * 0.24));
      for (let i = 0; i < 7; i++) { const m = velvet(i % 2 ? '#FFF1D6' : '#B5283D'); const s = box(0.17, 0.04, 0.7, m, 0.015); at(s, -0.5 + i * 0.165, 2.05, 0); s.rotation.x = 0.0; g.add(s); } g.add(at(box(1.2, 0.08, 0.8, SNOW(), 0.04), 0, 2.1, 0)); const hl = halo('#FFB45C', 1.4, 0.5); hl.position.set(0, 1.0, 0.1); g.add(hl); return g; },
    sleigh() { const g = new THREE.Group(); const red = lacquer('#B5283D'), gold = metalGold(); g.add(at(box(1.1, 0.12, 0.55, red, 0.04), 0, 0.28, 0), at(box(1.1, 0.35, 0.05, red, 0.02), 0, 0.5, 0.28), at(box(1.1, 0.35, 0.05, red, 0.02), 0, 0.5, -0.28), at(box(0.06, 0.6, 0.55, red, 0.02), -0.55, 0.55, 0));
      for (const z of [-0.26, 0.26]) g.add(tube([[-0.7, 0.2, z], [-0.4, 0.07, z], [0.5, 0.07, z], [0.78, 0.2, z], [0.82, 0.38, z]], 0.025, gold, 18)); for (const x of [-0.3, 0.3]) for (const z of [-0.26, 0.26]) g.add(at(cyl(0.012, 0.012, 0.2, gold, 6), x, 0.17, z));
      for (const [x, c] of [[-0.25, '#3A7BD5'], [0.05, '#3E9B5A'], [0.3, '#F4C04A']]) { g.add(at(box(0.22, 0.2, 0.22, lacquer(c), 0.015), x, 0.45, 0), at(box(0.235, 0.025, 0.04, velvet('#FFF1D6'), 0.005), x, 0.56, 0), at(box(0.04, 0.025, 0.235, velvet('#FFF1D6'), 0.005), x, 0.56, 0)); }
      g.add(at(ball(0.5, SNOW(), 1.4, 0.18, 0.9), 0.1, 0.62, 0)); return g; },
    bench() { const g = new THREE.Group(); const w = std('#8A5232'); g.add(at(box(1.2, 0.05, 0.4, w, 0.015), 0, 0.45, 0), at(box(1.2, 0.35, 0.04, w, 0.015), 0, 0.7, -0.18)); for (const x of [-0.5, 0.5]) g.add(at(box(0.05, 0.45, 0.35, w, 0.01), x, 0.22, 0)); g.add(at(box(1.25, 0.07, 0.42, SNOW(), 0.03), 0, 0.5, 0)); return g; },
    mailbox() { const g = new THREE.Group(); g.add(at(box(0.07, 0.9, 0.07, std('#5E3420'), 0.01), 0, 0.45, 0), at(box(0.3, 0.22, 0.2, lacquer('#C8203A'), 0.03), 0, 0.98, 0), at(ball(0.16, SNOW(), 1.2, 0.3, 0.9), 0, 1.11, 0), at(wreath(0.07), 0, 1.0, 0.11)); return g; },
    bunting(a, b, sag = 0.3, n = 16) { const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag * sin(k * PI), a[2] + (b[2] - a[2]) * k]); } g.add(tube(pts, 0.008, std('#4A3426'), 40));
      for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; const p = pts[Math.floor(k * 20)]; const tri = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.17, 3), new THREE.MeshStandardMaterial({ color: ['#E0394E', '#F4C04A', '#3A7BD5', '#FFF1D6', '#3E9B5A'][i % 5], roughness: 0.8, side: THREE.DoubleSide })); tri.rotation.set(PI, 0, 0); tri.position.set(p[0], p[1] - 0.09, p[2]); g.add(tri); } return g; },
  };
  // ---------- ducks (code-built; paddle on the ice margin) ----------
  function duck(seed = 1) { const g = new THREE.Group(); const w = std('#F3EFE6', { roughness: 0.8 }), br = std('#7A5A3A'), or = std('#F2A52A', { roughness: 0.5 });
    g.add(at(ball(0.11, w, 1.25, 0.8, 1.7), 0, 0.12, 0), at(ball(0.065, std('#2F7A5A', { roughness: 0.6 })), 0, 0.27, 0.15), at(ball(0.07, w, 1, 0.5, 1.2), 0, 0.15, -0.2), at(ball(0.01, std('#111')), 0.04, 0.29, 0.2), at(ball(0.01, std('#111')), -0.04, 0.29, 0.2));
    const beak = at(box(0.05, 0.02, 0.07, or, 0.008), 0, 0.26, 0.23); g.add(beak); for (const s of [-1, 1]) g.add(at(box(0.012, 0.05, 0.06, or, 0.004), s * 0.04, 0.03, 0.03)); const wing = at(ball(0.07, br, 0.35, 0.55, 1.2), 0.09, 0.15, -0.02); g.add(wing, at(ball(0.07, br, 0.35, 0.55, 1.2), -0.09, 0.15, -0.02)); return g; }
  // ---------- a far flock (instanced "V" birds crossing the sky) ----------
  function flock(n = 11) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.3, 0, 0, 0, 0.05, 0.08, 0, 0, 0, 0, 0.05, 0.08, 0.3, 0, 0, 0, 0, 0], 3)); geo.setIndex([0, 1, 2, 3, 4, 5]); geo.computeVertexNormals();
    const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#4A3A44', side: THREE.DoubleSide, toneMapped: false }), n); im.frustumCulled = false; const M = new THREE.Matrix4(); const Qn = new THREE.Quaternion();
    return { object: im, update(t, a, b, active) { for (let i = 0; i < n; i++) { const k = clamp01(((t - a) / (b - a)) * 1.0 + (i % 5) * 0.012 - 0.0); const flap = sin(t * 9 + i * 1.7) * 0.5; Qn.setFromEuler(new THREE.Euler(0, 0, flap * 0.5)); const x = -26 + 52 * k + (i % 4) * 0.9, y = 7 + 0.7 * sin(i * 1.3) + (i % 3) * 0.4, z = -14 - (i % 5) * 0.9 + (i % 2) * 0.6; M.compose(V(x, y, z), Qn, V(1, 1 + 0.3 * flap, 1)); im.setMatrixAt(i, M); } im.instanceMatrix.needsUpdate = true; im.visible = active; } }; }
  /** a robin (the quality Oak6Robin) placed on keys [{t, p:[x,y,z], ry, fly?, dur?}]; pose(u) is song time */
  let robinN = 0;
  const robin = (p) => { const R = buildOak6Robin({ type: 'oak6robin', size: 1.3, ...p }); const s = 1.3; const seed = ++robinN * 3.7; const inner = R.group.children[0]; const head = inner.children[1];
    const wings = inner.children.filter((o) => o.isGroup && Math.abs(o.position.x) > 0.09 * s); const tail = inner.children.find((o) => o.isGroup && o.position.z < -0.08); const base = R.pose.bind(R);
    const step = (u, len, k, amp) => { const i = Math.floor(u / len); const f = ease((u / len - i) * len / 0.12); const a = (rnd(i, k) - 0.5) * 2 * amp, b = (rnd(i - 1, k) - 0.5) * 2 * amp; return b + (a - b) * f; };
    R.pose = (u) => { base(u); const v = u + seed;
      head.rotation.y = step(v, 0.9, 3, 0.95); head.rotation.z += step(v, 1.3, 5, 0.35); head.rotation.x += step(v, 0.7, 7, 0.18);
      const cycle = v % 3.4; const flutter = cycle < 0.55 ? sin((cycle / 0.55) * PI) : 0; wings.forEach((w) => { w.rotation.z += Math.sign(w.position.x) * flutter * (0.7 + 0.5 * sin(v * 38)); });
      const h = (v + 1.6) % 2.9; const hop = h < 0.34 ? sin((h / 0.34) * PI) : 0; inner.position.y += hop * 0.06; inner.rotation.y = step(v + 1.6, 2.9, 9, 0.9); inner.rotation.x += 0.12 * step(v, 1.7, 11, 1) - 0.1 * hop;
      if (tail) tail.rotation.x += (v % 1.9 < 0.25 ? sin((v % 1.9) / 0.25 * PI) * 0.5 : 0) + 0.2 * hop; };
    return R; };
  return { trees, houses, dressing, duck, flock, robin };
}
