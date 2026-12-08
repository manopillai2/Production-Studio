// "Ring Your Little Bells" V4 (episode 41 rework, 6 Dec 2026): the toy shop. A closed warm room with the gift bench where the three friends are given
// and unwrap their bells, plus the shopfront (red and green, gold lettering, striped awning, iron bell sign). Everything here is a pure function of song time.
// Helpers are injected from Bells5Set.js (H) so this file has no import cycle. World coordinates (m): +x east, +z south; the shop front faces south.
import * as THREE from 'three';
import { buildToys } from './Bells6Toys.js';

export const SHOP = {
  x0: -10.5, x1: -4.5, zBack: -10.4, zFront: -6.0, h: 2.7, wall: 0.15,
  door: { x0: -8.05, x1: -6.95, h: 2.1 },
  windows: [{ x0: -10.1, x1: -8.5, y0: 0.7, y1: 1.95, name: 'bay' }, { x0: -6.4, x1: -5.0, y0: 0.7, y1: 1.95, name: 'east' }],
  bench: { x0: -8.5, x1: -8.04, z0: -8.55, z1: -6.85, top: 0.42 },
  carousel: [-6.9, -9.85], train: [-9.3, -6.75], horse: [-7.9, -9.6], seat: [-9.95, -9.4], stove: [-4.95, -7.6],
  // each friend's gift box rests on the bench top: x centre, z centre, size (w, h, d)
  box: { leo: { z: -7.05, w: 0.16, h: 0.18 }, girl: { z: -7.68, w: 0.18, h: 0.2 }, boy: { z: -8.3, w: 0.21, h: 0.22 } },
  signBells: { x: [-7.85, -7.5, -7.15], y: 2.12, z: -5.42 },
};
export const BOX_COLOURS = { leo: '#E0394E', girl: '#3A7BD5', boy: '#3E9B5A' };

export function buildShop(H) {
  const { std, velvet, lacquer, lit, metalGold, mesh, at, box, ball, cyl, torus, tube, quiet, canvasTex, SNOW, handbell, halo, rnd, V, col, PI, sin, cos, min, max, abs, clamp01, ease, gable, icicles, chimney, wreath, windowMats } = H;
  const S = SHOP; const g = new THREE.Group(); const T = S.wall; const Hh = S.h;
  const paper = velvet('#F3E3C4', { sheen: 0.2 }), wainscot = std('#2F6E5A', { roughness: 0.7 }), honey = std('#C9904F', { roughness: 0.6 });
  const outer = velvet('#B5283D', { sheen: 0.25 }), outerHi = velvet('#F6E7C8', { sheen: 0.2 }), trim = std('#FFF4E2', { roughness: 0.55 }), gold = metalGold();
  const wallCol = new Map(); const seg = (mat, x0, x1, y0, y1, z0, z1) => { const o = box(x1 - x0, y1 - y0, z1 - z0, mat, 0.012); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(o); return o; };
  // ---- floor, ceiling ----
  const floorTex = canvasTex(512, 512, (c, w) => { c.fillStyle = '#C48A4A'; c.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#B87B3C' : '#CF9958'; c.fillRect(0, i * 64, w, 62); } c.strokeStyle = 'rgba(90,50,20,0.35)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); for (let j = 0; j < 3; j++) { const x = rnd(i * 7 + j, 3) * w; c.beginPath(); c.moveTo(x, i * 64); c.lineTo(x, i * 64 + 64); c.stroke(); } } }, [3, 3]);
  const floor = box(S.x1 - S.x0, 0.05, S.zFront - S.zBack, new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 }), 0.01); floor.name = 'floor6'; floor.position.set((S.x0 + S.x1) / 2, 0.0, (S.zBack + S.zFront) / 2); g.add(floor);
  const ceil = box(S.x1 - S.x0 + 0.2, 0.08, S.zFront - S.zBack + 0.2, std('#F4E4C8', { roughness: 0.9 }), 0.01); ceil.position.set((S.x0 + S.x1) / 2, Hh + 0.04, (S.zBack + S.zFront) / 2); g.add(ceil);
  // ---- walls: inner layer (wallpaper over a green wainscot) and outer layer (shopfront red/cream), with openings ----
  const openings = [{ x0: S.door.x0, x1: S.door.x1, y0: 0, y1: S.door.h }, ...S.windows.map((w) => ({ x0: w.x0, x1: w.x1, y0: w.y0, y1: w.y1 }))].sort((a, b) => a.x0 - b.x0);
  const frontLayer = (mat, zA, zB, wain) => { // along x with holes
    let x = S.x0 - 0.0; const parts = [];
    for (const o of openings) { if (o.x0 > x) parts.push([x, o.x0, 0, Hh]); parts.push([o.x0, o.x1, 0, o.y0], [o.x0, o.x1, o.y1, Hh]); x = o.x1; }
    parts.push([x, S.x1, 0, Hh]);
    for (const [a, b, y0, y1] of parts) if (b - a > 0.001 && y1 - y0 > 0.001) { seg(mat, a, b, y0, y1, zA, zB); if (wain && y0 < 0.9) seg(wain, a, b, y0, Math.min(y1, 0.9), zA - 0.005, zA + 0.0); }
  };
  frontLayer(paper, S.zFront - T, S.zFront - T + 0.04, null); frontLayer(outer, S.zFront - T + 0.04, S.zFront, null);
  seg(paper, S.x0 + T, S.x1 - T, 0, Hh, S.zBack + T - 0.04, S.zBack + T); seg(outer, S.x0, S.x1, 0, Hh, S.zBack, S.zBack + T - 0.04);
  seg(paper, S.x0 + T - 0.04, S.x0 + T, 0, Hh, S.zBack + T, S.zFront - T); seg(outer, S.x0, S.x0 + T - 0.04, 0, Hh, S.zBack, S.zFront);
  seg(paper, S.x1 - T, S.x1 - T + 0.04, 0, Hh, S.zBack + T, S.zFront - T); seg(outer, S.x1 - T + 0.04, S.x1, 0, Hh, S.zBack, S.zFront);
  // green wainscot and a honey chair rail on the three inner walls
  seg(wainscot, S.x0 + T, S.x1 - T, 0.03, 0.9, S.zBack + T, S.zBack + T + 0.025); seg(wainscot, S.x0 + T, S.x0 + T + 0.025, 0.03, 0.9, S.zBack + T, S.zFront - T); seg(wainscot, S.x1 - T - 0.025, S.x1 - T, 0.03, 0.9, S.zBack + T, S.zFront - T);
  seg(honey, S.x0 + T, S.x1 - T, 0.9, 0.95, S.zBack + T, S.zBack + T + 0.04); seg(honey, S.x0 + T, S.x0 + T + 0.04, 0.9, 0.95, S.zBack + T, S.zFront - T); seg(honey, S.x1 - T - 0.04, S.x1 - T, 0.9, 0.95, S.zBack + T, S.zFront - T);
  // front wall green wainscot between the openings (inside face)
  { let x = S.x0 + T; for (const o of openings) { if (o.x0 > x) seg(wainscot, x, o.x0, 0.03, 0.9, S.zFront - T - 0.025, S.zFront - T); x = o.x1; } if (S.x1 - T > x) seg(wainscot, x, S.x1 - T, 0.03, 0.9, S.zFront - T - 0.025, S.zFront - T); }
  // outer base and corner posts (gold-trimmed), cream upper band
  { const bm = std('#7A2634'); seg(bm, S.x0 - 0.04, S.door.x0 - 0.02, 0, 0.3, S.zFront, S.zFront + 0.05); seg(bm, S.door.x1 + 0.02, S.x1 + 0.04, 0, 0.3, S.zFront, S.zFront + 0.05); seg(bm, S.x0 - 0.04, S.x1 + 0.04, 0, 0.3, S.zBack - 0.03, S.zBack); seg(bm, S.x0 - 0.04, S.x0, 0, 0.3, S.zBack, S.zFront); seg(bm, S.x1, S.x1 + 0.04, 0, 0.3, S.zBack, S.zFront); }
  for (const x of [S.x0 - 0.02, S.x1 + 0.02]) seg(trim, x - 0.07, x + 0.07, 0, Hh, S.zFront - 0.02, S.zFront + 0.07);
  seg(outerHi, S.x0, S.x1, Hh - 0.45, Hh, S.zFront, S.zFront + 0.03); // cream fascia band for the lettering
  // window frames, glass (a real hole: only a faint pane), sills with snow, flower boxes
  const glass = new THREE.MeshPhysicalMaterial({ color: '#FFF3DC', transparent: true, opacity: 0.07, roughness: 0.05, metalness: 0, depthWrite: false });
  for (const w of S.windows) {
    const cx = (w.x0 + w.x1) / 2, ww = w.x1 - w.x0, hh = w.y1 - w.y0, cy = (w.y0 + w.y1) / 2;
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), glass); pane.position.set(cx, cy, S.zFront - T / 2); g.add(pane);
    for (const [x, y, bw, bh] of [[cx, w.y1, ww + 0.12, 0.07], [cx, w.y0, ww + 0.14, 0.08], [w.x0, cy, 0.07, hh], [w.x1, cy, 0.07, hh], [cx, cy, 0.03, hh], [cx, cy + hh * 0.12, ww, 0.03]]) g.add(at(box(bw, bh, 0.1, std('#1F5A48', { roughness: 0.55 }), 0.012), x, y, S.zFront + 0.03));
    g.add(at(box(ww + 0.3, 0.07, 0.3, SNOW(), 0.035), cx, w.y0 - 0.06, S.zFront + 0.15));
    const fb = at(box(ww + 0.1, 0.16, 0.18, std('#7A4A2C'), 0.02), cx, w.y0 - 0.17, S.zFront + 0.12); g.add(fb);
    for (let i = 0; i < 9; i++) g.add(at(ball(0.05 + 0.025 * rnd(i, w.x0 * 7), velvet(i % 3 === 0 ? '#C8203A' : '#2B7A4B')), w.x0 + 0.12 + (ww - 0.24) * (i / 8), w.y0 - 0.07 + 0.03 * rnd(i, 4), S.zFront + 0.12));
  }
  // door frame, leaf swung open into the room (hinged on the east jamb), brass handle, step with snow, wreath
  const d = S.door; const dw = d.x1 - d.x0;
  for (const [x, y, bw, bh] of [[(d.x0 + d.x1) / 2, d.h + 0.045, dw + 0.22, 0.12], [d.x0 - 0.035, d.h / 2, 0.1, d.h], [d.x1 + 0.035, d.h / 2, 0.1, d.h]]) g.add(at(box(bw, bh, 0.2, std('#1F5A48'), 0.02), x, y, S.zFront - 0.03));
  const leaf = new THREE.Group(); leaf.position.set(d.x0, 0, S.zFront + 0.12); leaf.rotation.y = Math.PI; // opened outward, flat against the facade west of the door
  leaf.add(at(box(dw - 0.04, d.h - 0.04, 0.07, std('#2F6E5A'), 0.02), (dw - 0.04) / 2, (d.h - 0.04) / 2, 0), at(box(dw * 0.5, d.h * 0.28, 0.02, std('#FFF3DC'), 0.01), dw * 0.5, d.h * 0.7, -0.04), at(ball(0.035, gold), dw - 0.14, 1.0, -0.06), at(box(dw * 0.5, d.h * 0.28, 0.02, std('#FFF3DC'), 0.01), dw * 0.5, d.h * 0.7, 0.04));
  g.add(leaf); g.add(at(box(dw + 0.5, 0.06, 0.5, SNOW(), 0.03), (d.x0 + d.x1) / 2, 0.03, S.zFront + 0.25));
  // wreath on the leaf's outside is hidden (it swings in): hang a big one on the wall beside the door instead
  { const wr = wreath(0.2); wr.position.set(d.x1 + 0.0, 1.9, S.zFront + 0.08); wr.position.x = d.x0 - 0.32; g.add(wr); }
  { const rv = std('#1F5A48', { roughness: 0.6 }); for (const o of openings) { seg(rv, o.x0 - 0.002, o.x0 + 0.014, o.y0, o.y1, S.zFront - T - 0.032, S.zFront + 0.006); seg(rv, o.x1 - 0.014, o.x1 + 0.002, o.y0, o.y1, S.zFront - T - 0.032, S.zFront + 0.006); seg(rv, o.x0, o.x1, o.y1 - 0.014, o.y1 + 0.002, S.zFront - T - 0.032, S.zFront + 0.006); if (o.y0 > 0) seg(rv, o.x0, o.x1, o.y0 - 0.002, o.y0 + 0.014, S.zFront - T - 0.032, S.zFront + 0.006); } }
  // fascia lettering: gold "TOYS" with small stars, on a cream board over the openings
  const board = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.38), new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(1840, 152, (c, w, h) => { c.fillStyle = '#2F6E5A'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 30); c.fill(); c.lineWidth = 7; c.strokeStyle = '#F4C04A'; c.stroke(); c.fillStyle = '#F4C04A'; c.font = 'bold 80px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★ TOYS & BELLS ★', w / 2, h / 2 + 6); }) }));
  board.position.set(-7.5, Hh - 0.22, S.zFront + 0.06); g.add(board);
  // striped awnings over the two windows
  for (const w of S.windows) { const cx = (w.x0 + w.x1) / 2, ww = w.x1 - w.x0; const n = Math.round(ww / 0.2); for (let i = 0; i < n; i++) { const m = velvet(i % 2 ? '#FFF1D6' : '#B5283D'); const s = box(ww / n, 0.05, 0.6, m, 0.02); at(s, w.x0 + (i + 0.5) * ww / n, w.y1 + 0.3, S.zFront + 0.3); s.rotation.x = 0.42; g.add(s); const sc = cyl(ww / n / 2, ww / n / 2, 0.03, m, 14); sc.rotation.x = PI / 2; at(sc, w.x0 + (i + 0.5) * ww / n, w.y1 + 0.08, S.zFront + 0.56); g.add(sc); } g.add(at(box(ww + 0.25, 0.09, 0.4, SNOW(), 0.04), cx, w.y1 + 0.42, S.zFront + 0.2)); }
  // roof, chimney with smoke, icicles
  const roof = gable(S.x1 - S.x0, S.zFront - S.zBack, 1.1, '#6A3A5A', velvet('#B5283D')); roof.position.set((S.x0 + S.x1) / 2, Hh + 0.08, (S.zBack + S.zFront) / 2); roof.rotation.y = 0; g.add(roof);
  { const ch = chimney(); ch.position.set(-5.5, Hh + 0.5, -8.4); g.add(ch); }
  g.add(at(icicles(S.x1 - S.x0 - 0.3, Hh + 0.02, S.zFront + 0.14, 34), (S.x0 + S.x1) / 2, 0, 0));
  // eave garland with warm bulbs
  { const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40; pts.push([S.x0 + 0.1 + k * (S.x1 - S.x0 - 0.2), Hh - 0.52 - 0.07 * abs(sin(k * PI * 7)), S.zFront + 0.1]); } g.add(tube(pts, 0.04, velvet('#24684A'), 160)); pts.forEach(([x, y, z], i) => { if (i % 2) g.add(at(ball(0.022, lit(['#FFD982', '#FF9A7A', '#FFE9A8'][i % 3], 1.1)), x, y - 0.05, z + 0.04)); }); }
  // two potted holly bushes beside the door
  const toys = buildToys(H);
  [d.x0 - 1.25, d.x1 + 0.55].forEach((x, i) => g.add(at(toys.pottedHolly(3 + i * 4, i ? '#2F6E5A' : '#B5283D'), x, 0, S.zFront + 0.42)));
  for (const x of [d.x0 - 0.2, d.x1 + 0.2]) { const l = new THREE.Group(); l.add(at(box(0.16, 0.24, 0.16, std('#2E3A4A', { metalness: 0.5, roughness: 0.4 }), 0.02), 0, 0, 0), at(box(0.12, 0.18, 0.12, lit('#FFD08A', 1.2), 0.01), 0, 0, 0), at(halo('#FFC266', 0.9, 0.55), 0, 0, 0.1)); l.position.set(x, 2.2, S.zFront + 0.14); g.add(l); }
  // ---- the iron bracket and the three traditional sign bells (they swing and strike on the intro tones) ----
  const iron = std('#2B2B33', { metalness: 0.55, roughness: 0.4 }); const sb = S.signBells;
  g.add(at(box(0.07, 0.07, 0.8, iron, 0.01), -7.5, 2.36, S.zFront + 0.35), at(box(1.2, 0.05, 0.05, iron, 0.01), -7.5, 2.36, sb.z)); const scroll = tube([[-7.5, 2.0, S.zFront + 0.05], [-7.5, 2.2, S.zFront + 0.12], [-7.5, 2.34, S.zFront + 0.3]], 0.012, iron, 14); g.add(scroll);
  const signs = sb.x.map((x, i) => { const hang = new THREE.Group(); hang.position.set(x, 2.35, sb.z); const paintC = ['#F0334F', '#2F8BE0', '#2FB065'][i]; const b = handbell('mid', { plain: true, paint: paintC }); const sc = [1.9, 2.15, 1.9][i]; b.scale.setScalar(sc); b.position.set(0, -0.065 * sc - 0.07, 0); hang.add(b);
    hang.add(at(cyl(0.004, 0.004, 0.09, gold, 6), 0, -0.04, 0)); const bowM = velvet(['#FFD24A', '#FF8FB1', '#FFD24A'][i]);
    for (const k of [-1, 1]) { const loop = ball(0.032, bowM, 1.5, 0.8, 0.45); loop.rotation.z = k * 0.45; hang.add(at(loop, k * 0.042, -0.085, 0.03)); const tail = box(0.022, 0.085, 0.008, bowM, 0.003); tail.rotation.z = k * 0.35; hang.add(at(tail, k * 0.026, -0.13, 0.04)); } hang.add(at(ball(0.019, bowM), 0, -0.085, 0.045));
    g.add(hang); return { hang, bell: b, i }; });
  // a robin sits on the scroll end (placed by the ambient layer); a warm window glow outside the bay window
  const bayGlow = new THREE.PointLight('#FFB45C', 0, 4.5, 1.6); bayGlow.position.set(-9.3, 1.2, S.zFront + 0.9); g.add(bayGlow);

  // ---------------- INTERIOR ----------------
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.05, 48), new THREE.MeshStandardMaterial({ roughness: 1, map: canvasTex(512, 512, (c, w) => { c.fillStyle = '#8E2A3A'; c.fillRect(0, 0, w, w); for (const [r, col2] of [[250, '#E9C46A'], [226, '#8E2A3A'], [190, '#F6E7C8'], [140, '#2F6E5A'], [90, '#F4C04A'], [50, '#C8203A']]) { c.fillStyle = col2; c.beginPath(); c.arc(256, 256, r, 0, 7); c.fill(); } for (let i = 0; i < 1200; i++) { c.fillStyle = `rgba(255,255,255,${0.04 + 0.05 * rnd(i, 2)})`; c.fillRect(rnd(i, 3) * w, rnd(i, 4) * w, 3, 3); } }) })); rug.rotation.x = -PI / 2; rug.position.set(-7.5, 0.03, -7.7); rug.receiveShadow = true; g.add(rug);
  // gift bench: low wooden bench with a red velvet runner; the three boxes sit on it
  const B = S.bench; const bcx = (B.x0 + B.x1) / 2, bcz = (B.z0 + B.z1) / 2;
  { const top = std('#B9773F', { roughness: 0.4 }), legM = std('#7A4526', { roughness: 0.5 }); const lx = B.x1 - B.x0, lz = B.z1 - B.z0;
    g.add(at(box(lx + 0.05, 0.04, lz + 0.06, top, 0.016), bcx, B.top - 0.022, bcz), at(box(lx - 0.07, 0.065, lz - 0.1, legM, 0.01), bcx, B.top - 0.072, bcz));
    const legG = new THREE.LatheGeometry([[0.001, 0], [0.026, 0.004], [0.032, 0.03], [0.018, 0.07], [0.026, 0.12], [0.034, 0.18], [0.02, 0.27], [0.028, 0.31], [0.03, B.top - 0.04]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
    for (const z of [B.z0 + 0.07, B.z1 - 0.07]) for (const x of [B.x0 + 0.06, B.x1 - 0.06]) g.add(at(mesh(legG, legM), x, 0.025, z));
    g.add(at(box(lx - 0.08, 0.008, lz + 0.075, velvet('#B5283D'), 0.003), bcx, B.top + 0.002, bcz));
    for (const z of [B.z0 - 0.036, B.z1 + 0.036]) { g.add(at(box(lx - 0.08, 0.1, 0.008, velvet('#B5283D'), 0.003), bcx, B.top - 0.045, z)); for (let i = 0; i < 12; i++) g.add(at(ball(0.011, gold, 1, 1.5, 0.7), B.x0 + 0.055 + i * (lx - 0.11) / 11, B.top - 0.105, z)); } }
  // gift boxes: base (white tissue inside), lid with a ribbon cross and a bow in the child's colour (the lid is its own object)
  const boxes = {};
  for (const [who, spec] of Object.entries(S.box)) {
    const grp = new THREE.Group(); const w = spec.w, h = spec.h; const c = BOX_COLOURS[who]; const paperM = lacquer('#FBF1DC', { roughness: 0.55 }); const rb = velvet(c, { sheen: 0.6 });
    grp.add(at(box(w, h, w, paperM, 0.008), 0, h / 2, 0), at(box(w + 0.003, h + 0.002, w * 0.14, rb, 0.004), 0, h / 2, 0), at(box(w * 0.14, h + 0.002, w + 0.003, rb, 0.004), 0, h / 2, 0));
    const tissue = at(box(w - 0.03, 0.03, w - 0.03, new THREE.MeshStandardMaterial({ color: '#FFF8EC', roughness: 0.9, transparent: true, opacity: 0.96 }), 0.01), 0, h - 0.005, 0); grp.add(tissue);
    const lid = new THREE.Group(); const lh = 0.045; lid.add(at(box(w + 0.014, lh, w + 0.014, lacquer(c, { roughness: 0.4 }), 0.008), 0, lh / 2, 0), at(box(w * 0.14, lh + 0.002, w + 0.02, velvet('#F4C04A'), 0.004), 0, lh / 2, 0), at(box(w + 0.02, lh + 0.002, w * 0.14, velvet('#F4C04A'), 0.004), 0, lh / 2, 0));
    for (const s of [-1, 1]) { const loop = torus(w * 0.11, w * 0.028, velvet('#F4C04A')); loop.position.set(s * w * 0.1, lh + w * 0.05, 0); loop.rotation.y = PI / 2; loop.rotation.x = s * 0.5; lid.add(loop); }
    lid.add(at(ball(w * 0.045, velvet('#F4C04A')), 0, lh + w * 0.03, 0));
    for (let i = 0; i < 5; i++) { const star = at(ball(0.006, gold), (rnd(i, who.length) - 0.5) * w * 0.7, lh + 0.002, (rnd(i, 9) - 0.5) * w * 0.7); star.scale.y = 0.4; lid.add(star); }
    lid.position.y = h; grp.add(lid); g.add(grp); boxes[who] = { grp, lid, base: grp, w, h, lh, rest: V(bcx, B.top, spec.z) };
    grp.position.copy(boxes[who].rest);
  }
  // music-box carousel on the bench's north end (turns when it wakes)
  const carousel = new THREE.Group(); { carousel.add(at(cyl(0.16, 0.17, 0.05, lacquer('#C8203A'), 28), 0, 0.025, 0), at(cyl(0.012, 0.012, 0.32, gold, 10), 0, 0.2, 0)); const top = at(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.1, 28), velvet('#F6E7C8')), 0, 0.4, 0); carousel.add(top); carousel.add(at(ball(0.02, gold), 0, 0.46, 0));
    const turn = new THREE.Group(); for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2; const horse = new THREE.Group(); horse.add(at(box(0.05, 0.045, 0.02, lacquer(['#F6E7C8', '#E0394E', '#3A7BD5', '#3E9B5A'][i]), 0.008), 0, 0, 0), at(box(0.015, 0.05, 0.015, lacquer(['#F6E7C8', '#E0394E', '#3A7BD5', '#3E9B5A'][i]), 0.004), 0.02, 0.04, 0), at(cyl(0.003, 0.003, 0.25, gold, 6), 0, 0.12, 0)); horse.position.set(cos(a) * 0.12, 0.18, sin(a) * 0.12); horse.rotation.y = -a; horse.userData.k = i; turn.add(horse); } carousel.add(turn); carousel.userData.turn = turn; }
  carousel.position.set(S.carousel[0], 0.955, S.carousel[1]); g.add(carousel);
  // train table in the display bay, circular track, locomotive + two wagons
  const table = new THREE.Group(); table.position.set(S.train[0], 0, S.train[1]); table.add(at(box(1.0, 0.05, 0.8, std('#8A5232', { roughness: 0.55 }), 0.02), 0, 0.5, 0)); for (const [x, z] of [[-0.45, -0.35], [0.45, -0.35], [-0.45, 0.35], [0.45, 0.35]]) table.add(at(box(0.06, 0.5, 0.06, std('#5E3420'), 0.01), x, 0.25, z));
  table.add(at(cyl(0.38, 0.38, 0.01, std('#2F6E5A', { roughness: 0.8 }), 40), 0, 0.535, 0), at(torus(0.3, 0.008, std('#3A2A22', { metalness: 0.5, roughness: 0.4 })), 0, 0.545, 0)); table.children.at(-1).rotation.x = PI / 2;
  const train = new THREE.Group(); { const loco = new THREE.Group(); loco.add(at(box(0.1, 0.05, 0.05, lacquer('#2E5FA8'), 0.008), 0, 0.04, 0), at(cyl(0.022, 0.022, 0.07, lacquer('#2E5FA8'), 14), 0.03, 0.095, 0), at(box(0.04, 0.05, 0.05, lacquer('#C8203A'), 0.008), -0.04, 0.085, 0), at(cyl(0.01, 0.014, 0.03, lacquer('#222'), 10), 0.045, 0.145, 0), at(ball(0.01, lit('#FFE6A0', 1.4)), 0.055, 0.045, 0));
    for (const x of [-0.03, 0.03]) for (const z of [-0.027, 0.027]) { const w = cyl(0.014, 0.014, 0.01, std('#2B2B33'), 12); w.rotation.x = PI / 2; loco.add(at(w, x, 0.015, z)); } train.add(loco); train.userData.loco = loco;
    const wag = []; for (let i = 0; i < 2; i++) { const w = new THREE.Group(); w.add(at(box(0.08, 0.045, 0.05, lacquer(['#F4C04A', '#3E9B5A'][i], { roughness: 0.4 }), 0.008), 0, 0.04, 0), at(ball(0.012, lacquer('#C8203A')), 0, 0.075, 0)); for (const x of [-0.02, 0.02]) for (const z of [-0.027, 0.027]) { const wh = cyl(0.012, 0.012, 0.008, std('#2B2B33'), 10); wh.rotation.x = PI / 2; w.add(at(wh, x, 0.012, z)); } train.add(w); wag.push(w); } train.userData.wag = wag; }
  train.position.y = 0.548; table.add(train); g.add(table);
  // toy shelves along the west and back walls, counter, window seat with cushions, rocking horse, toy soldiers, stove
  const shelfWood = std('#9A6038', { roughness: 0.6 });
  const toyBlocks = (x, y, z, ry = 0) => { const gr = new THREE.Group(); const cs = ['#E0394E', '#3A7BD5', '#F4C04A', '#3E9B5A', '#8A5AC8']; for (let i = 0; i < 5; i++) gr.add(at(box(0.07, 0.07, 0.07, lacquer(cs[i]), 0.008), (i % 3) * 0.075 - 0.075, 0.035 + (i > 2 ? 0.07 : 0), 0)); gr.position.set(x, y, z); gr.rotation.y = ry; return gr; };
  const doll = (c) => { const d2 = new THREE.Group(); d2.add(at(cyl(0.035, 0.05, 0.12, velvet(c), 14), 0, 0.06, 0), at(ball(0.03, std('#F1C9A0')), 0, 0.15, 0), at(ball(0.028, velvet('#6A3A22'), 1, 0.7, 1), 0, 0.17, -0.004)); return d2; };
  const bear = (c) => { const b = new THREE.Group(); const m = std(c, { roughness: 0.95 }); b.add(at(ball(0.06, m, 1, 1.1, 0.9), 0, 0.06, 0), at(ball(0.045, m), 0, 0.16, 0.005), at(ball(0.016, m), -0.035, 0.2, 0), at(ball(0.016, m), 0.035, 0.2, 0), at(box(0.12, 0.02, 0.03, velvet('#C8203A'), 0.008), 0, 0.12, 0.05)); return b; };
  const shelves = [[-10.28, -8.0, PI / 2, 2.4], [-7.3, -10.17, 0, 2.2]];
  for (const [sx, sz, ry, len] of shelves) { const sg = new THREE.Group(); sg.position.set(sx, 0, sz); sg.rotation.y = ry; for (const x of [-len / 2, len / 2]) sg.add(at(box(0.05, 2.0, 0.28, shelfWood, 0.008), x, 1.0, 0)); for (const y of [0.45, 0.95, 1.45, 1.95]) sg.add(at(box(len, 0.035, 0.28, shelfWood, 0.008), 0, y, 0));
    let n = ry ? 0 : 7; const per = 5; for (const y of [0.45, 0.95, 1.45]) for (let i = 0; i < per; i++) { const x = -len / 2 + 0.25 + i * (len - 0.5) / (per - 1) + 0.04 * (rnd(n, 5) - 0.5); const o = toys.ALL[n % toys.ALL.length](); o.scale.setScalar(1.35); o.position.set(x, y + 0.018, 0.02); o.rotation.y = (rnd(n, 7) - 0.5) * 0.6; sg.add(o); n++; }
    for (let i = 0; i < 3; i++) { const o = [toys.teddy, toys.rocket, toys.ragdoll][(i + (ry ? 0 : 1)) % 3](); o.scale.setScalar(1.45); o.position.set(-len / 3 + i * len / 3, 1.97, 0); sg.add(o); }
    g.add(sg); }
  // counter along the back wall (east half) with till, ribbon spools, paper rolls
  g.add(at(box(2.1, 0.9, 0.55, std('#8A5232', { roughness: 0.6 }), 0.02), -5.95, 0.45, -9.85), at(box(2.2, 0.05, 0.62, std('#D9A878', { roughness: 0.5 }), 0.015), -5.95, 0.93, -9.85));
  g.add(at(box(0.3, 0.22, 0.22, std('#2B2B33', { metalness: 0.4 }), 0.01), -5.2, 1.06, -9.85), at(ball(0.05, gold), -5.2, 1.22, -9.85));
  for (let i = 0; i < 5; i++) g.add(at(cyl(0.06, 0.06, 0.09, velvet(['#E0394E', '#3A7BD5', '#3E9B5A', '#F4C04A', '#8A5AC8'][i]), 18), -6.6 + i * 0.16, 1.0, -9.85));
  for (let i = 0; i < 3; i++) { const r = cyl(0.05, 0.05, 0.4, lacquer('#FBF1DC'), 14); r.rotation.z = PI / 2; g.add(at(r, -6.35 + i * 0.12, 1.2 + 0.0, -10.05)); }
  // window seat (west of the back wall) with red cushions and the kitten basket
  g.add(at(box(0.75, 0.38, 1.0, std('#8A5232'), 0.02), S.seat[0], 0.19, S.seat[1]), at(box(0.7, 0.09, 0.95, velvet('#B5283D'), 0.04), S.seat[0], 0.43, S.seat[1]));
  for (const [dz, c] of [[-0.32, '#F4C04A'], [0.3, '#2F6E5A']]) g.add(at(box(0.3, 0.3, 0.1, velvet(c), 0.04), S.seat[0] - 0.22, 0.62, S.seat[1] + dz));
  { const bk = new THREE.Group(); bk.add(at(cyl(0.2, 0.17, 0.12, std('#C8A06A', { roughness: 0.9 }), 22), 0, 0.06, 0), at(cyl(0.17, 0.17, 0.02, velvet('#F6E7C8'), 22), 0, 0.12, 0)); bk.position.set(S.seat[0] + 0.05, 0.48, S.seat[1]); g.add(bk); }
  // rocking horse (rocks when it wakes)
  const horse = new THREE.Group(); { const m = lacquer('#F6E7C8'); const body = at(box(0.5, 0.26, 0.2, m, 0.08), 0, 0.5, 0); horse.add(body, at(box(0.18, 0.34, 0.14, m, 0.05), 0.24, 0.66, 0), at(box(0.16, 0.12, 0.12, m, 0.04), 0.35, 0.8, 0), at(box(0.04, 0.12, 0.05, velvet('#6A3A22'), 0.01), 0.26, 0.82, 0.0));
    for (const [x, z] of [[-0.18, 0.09], [-0.18, -0.09], [0.18, 0.09], [0.18, -0.09]]) horse.add(at(box(0.04, 0.34, 0.04, m, 0.01), x, 0.26, z));
    for (const z of [-0.1, 0.1]) { const rk = tube([[-0.45, 0.07, z], [-0.2, 0.0, z], [0.0, -0.02, z], [0.2, 0.0, z], [0.45, 0.07, z]], 0.018, lacquer('#C8203A'), 20); horse.add(rk); }
    horse.add(at(box(0.3, 0.025, 0.2, velvet('#C8203A'), 0.01), 0.0, 0.64, 0), at(ball(0.03, gold), 0.38, 0.83, 0.07)); }
  horse.position.set(S.horse[0], 0.04, S.horse[1]); horse.rotation.y = -0.6; g.add(horse);
  // toy soldiers on the rug edge, stove, a small fir with presents behind the counter
  for (const [o, x, y, z, k, r] of [[toys.nutcracker(), -6.45, 0.03, -6.42, 1.6, -0.3], [toys.nutcracker(), -6.2, 0.03, -6.42, 1.6, 0.1], [toys.teddy(), -9.95, 0.47, -9.1, 1.5, 1.2], [toys.teddy('#C99A62'), -6.0, 0.03, -9.3, 2.4, 0.5], [toys.duck(), -6.55, 0.03, -9.15, 1.7, -2.2], [toys.beachBall(), -8.9, 0.03, -9.55, 1.8, 0], [toys.train(), -5.75, 0.955, -9.75, 1.5, 0.3], [toys.ragdoll(), -6.05, 0.955, -9.75, 1.4, 0]]) { o.position.set(x, y, z); o.scale.setScalar(k); o.rotation.y = r; g.add(o); }
  { const st = new THREE.Group(); st.add(at(box(0.5, 0.9, 0.45, std('#2B2B33', { metalness: 0.5, roughness: 0.5 }), 0.03), 0, 0.45, 0), at(box(0.28, 0.24, 0.02, lit('#FF9A50', 1.6), 0.01), -0.26, 0.38, 0), at(cyl(0.05, 0.05, 0.9, std('#2B2B33', { metalness: 0.5 }), 12), 0, 1.35, 0)); st.position.set(S.stove[0], 0, S.stove[1]); g.add(st); const sl = new THREE.PointLight('#FF9A50', 1.1, 3.4, 1.8); sl.position.set(S.stove[0] - 0.5, 0.5, S.stove[1]); g.add(sl); st.userData.light = sl; }
  // beams, paper stars and a fairy-light swag across the ceiling; pendants (warm point lights)
  for (const z of [-9.0, -7.7, -6.6]) g.add(at(box(S.x1 - S.x0 - 0.3, 0.12, 0.14, std('#6E4224'), 0.02), (S.x0 + S.x1) / 2, Hh - 0.06, z));
  const fairy = []; for (const [z, y0] of [[-9.0, 2.35], [-7.0, 2.3]]) { const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push([S.x0 + 0.25 + k * (S.x1 - S.x0 - 0.5), y0 - 0.14 * sin(k * PI * 3), z]); } g.add(tube(pts, 0.006, std('#2B7A4B'), 90)); pts.forEach(([x, y, zz], i) => { const b = at(ball(0.026, lit(['#FFD982', '#FF8A7A', '#9ADCFF', '#B8F0A0'][i % 4], 1.0)), x, y - 0.03, zz); g.add(b); fairy.push({ b, i }); }); }
  for (let i = 0; i < 7; i++) { const sx = -10 + i * 0.9, sy = 2.1 + 0.15 * rnd(i, 3), sz = -8.2 + 0.7 * rnd(i, 4) - 0.35; const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = PI / 2 + (k * PI) / 5; const r = k % 2 ? 0.05 : 0.12; s[k ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: ['#FFE9A8', '#FFD0C8', '#E6F0FF'][i % 3], side: THREE.DoubleSide })); m.position.set(sx, sy, sz); m.rotation.y = rnd(i, 8) * 3; g.add(m, at(tube([[sx, sy, sz], [sx, Hh - 0.05, sz]], 0.002, std('#ddd'), 3), 0, 0, 0)); }
  const pendants = [[-8.4, -8.6], [-6.4, -7.4], [-9.3, -6.9]].map(([x, z]) => { const p = new THREE.PointLight('#FFC47A', 1.5, 6.2, 1.5); p.position.set(x, 2.15, z); g.add(p, at(cyl(0.01, 0.01, 0.55, iron, 6), x, 2.45, z), at(cyl(0.015, 0.2, 0.22, velvet('#B5283D'), 18), x, 2.1, z), at(ball(0.05, lit('#FFE4A8', 1.4)), x, 2.04, z)); return p; });
  // the room's own warm fill (door and window daylight, no shadows): keeps faces lit whatever the outside sun does
  const fillDoor = new THREE.PointLight('#FFD9A0', 1.2, 5.5, 1.6); fillDoor.position.set(-7.5, 1.7, -6.5); g.add(fillDoor);
  const fillBack = new THREE.PointLight('#FFE2B8', 0.9, 7, 1.5); fillBack.position.set(-7.5, 2.3, -8.3); g.add(fillBack);
  quiet(g.children.find((o) => o === rug) || rug);

  return {
    group: g, boxes, carousel, train, horse, signs, pendants, fairy,
    /** k: {train, carousel, horse, fairy} 0..1 wake levels; sign: [swing of the 3 sign bells]; t song time */
    update(t, k = {}, sign = [0, 0, 0]) {
      const wake = (x) => clamp01(x ?? 0);
      carousel.userData.turn.rotation.y = -(wake(k.carousel) * (t - (k.carouselT0 ?? 0)) * 1.6) * (k.carousel > 0 ? 1 : 0);
      const a = wake(k.train) > 0 ? (t - (k.trainT0 ?? 0)) * 1.3 * wake(k.train) : 0; train.userData.loco.position.set(cos(a) * 0.3, 0, sin(a) * 0.3); train.userData.loco.rotation.y = -a - PI / 2;
      train.userData.wag.forEach((w, i) => { const b = a - 0.38 * (i + 1); w.position.set(cos(b) * 0.3, 0, sin(b) * 0.3); w.rotation.y = -b - PI / 2; });
      horse.rotation.z = wake(k.horse) > 0 ? sin((t - (k.horseT0 ?? 0)) * 3.4) * 0.12 * wake(k.horse) * Math.exp(-0.25 * max(0, t - (k.horseT0 ?? 0) - 3)) : 0;
      const f = 0.55 + 0.45 * wake(k.fairy); for (const { b, i } of fairy) b.material.color.set(['#FFD982', '#FF8A7A', '#9ADCFF', '#B8F0A0'][i % 4]).multiplyScalar(f * (0.9 + 0.1 * sin(t * 1.8 + i)));
      signs.forEach((s, i) => { s.hang.rotation.z = (sign[i] || 0) * 0.35; s.bell.userData.clapper.rotation.z = -(sign[i] || 0) * 0.5; });
      bayGlow.intensity = 0.9;
    },
  };
}
