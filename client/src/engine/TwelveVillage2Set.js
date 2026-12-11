// Episode 51 v2 VILLAGE: the street set owned by the village agent (SOLIDS owner 'village'): five HOLLOW shops with real doorways (people walk in), two houses with back yards (stump, log stack,
// washing line, basket), five street lamps, the bus shelter, the letterbox post, the pillar box, the crates and the pear pyramid base. Everything static is merged per material; doors, window glow,
// lamp glow, chimney smoke and the toy-shop train are animated here as pure functions of t. Walls are thin boxes, so a person can stand in a doorway or inside a shop; see colliders().
import * as THREE from 'three';
import * as D from './TwelveData2.js';
import { Parts, std, rodMesh, setRod, V3, clamp, smooth, lerp, ramp, frac, PI, sin, cos, abs, hypot, TAU, shade } from './TwelveVillage2Kit.js';

const MAT = std({ roughness: 0.8 });
const WT = 0.14; // wall thickness
function sign(text, bg, fg, w, h, deco) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext('2d'); const W = c.width, H = c.height;
  g.fillStyle = bg; g.fillRect(0, 0, W, H); g.lineWidth = 10; g.strokeStyle = fg; g.strokeRect(10, 10, W - 20, H - 20); g.fillStyle = fg; g.font = `bold ${Math.round(H * 0.38)}px "Trebuchet MS", Verdana, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H * (deco ? 0.4 : 0.52)); if (deco) { g.font = `${Math.round(H * 0.3)}px "Segoe UI Emoji", sans-serif`; g.fillText(deco, W / 2, H * 0.78); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.7, metalness: 0 })); m.castShadow = false; return m;
}
function gableRoof(P, x0, x1, z0, z1, y0, rise, roofCol, snowCol, gableCol, ov = 0.14) {
  const zm = (z0 + z1) / 2, half = (z1 - z0) / 2 + ov, L = hypot(half, rise), a = Math.atan2(rise, half), len = x1 - x0 + 2 * ov * 1.2, xc = (x0 + x1) / 2;
  P.box(roofCol, len, 0.07, L, [xc, y0 + rise / 2, (z0 - ov + zm) / 2 + 0.0], [-a, 0, 0]); P.box(roofCol, len, 0.07, L, [xc, y0 + rise / 2, (z1 + ov + zm) / 2], [a, 0, 0]);
  P.box(snowCol, len - 0.1, 0.06, L - 0.12, [xc, y0 + rise / 2 + 0.06, (z0 - ov + zm) / 2], [-a, 0, 0]); P.box(snowCol, len - 0.1, 0.06, L - 0.12, [xc, y0 + rise / 2 + 0.06, (z1 + ov + zm) / 2], [a, 0, 0]); P.cyl(snowCol, 0.05, 0.05, len - 0.1, [xc, y0 + rise + 0.07, zm], [0, 0, PI / 2], 8);
  for (const xe of [x0, x1]) { const sh = new THREE.Shape(); sh.moveTo(-half + ov, 0); sh.lineTo(half - ov, 0); sh.lineTo(0, rise); sh.lineTo(-half + ov, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: WT, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(xe - (xe === x0 ? 0 : WT), y0, zm); P.put(g, gableCol, [0, 0, 0]); }
}
/** a wall in the plane z = zc, from x0..x1, y 0..h, with rectangular holes [{x0,x1,y0,y1}] */
function wallHoles(P, color, zc, x0, x1, h, holes, t = WT) {
  const xs = [x0, x1, ...holes.flatMap((q) => [q.x0, q.x1])].sort((a, b) => a - b).filter((v, i, a) => i === 0 || v - a[i - 1] > 1e-6);
  for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1], xm = (a + b) / 2; const hole = holes.find((q) => xm > q.x0 && xm < q.x1); if (!hole) P.box(color, b - a, h, t, [xm, h / 2, zc]); else { if (hole.y0 > 0) P.box(color, b - a, hole.y0, t, [xm, hole.y0 / 2, zc]); if (hole.y1 < h) P.box(color, b - a, h - hole.y1, t, [xm, (hole.y1 + h) / 2, zc]); } }
}
const frame = (P, col, x0, x1, y0, y1, z, t = 0.05, d = 0.05) => { P.box(col, x1 - x0 + t, t, d, [(x0 + x1) / 2, y0, z]); P.box(col, x1 - x0 + t, t, d, [(x0 + x1) / 2, y1, z]); P.box(col, t, y1 - y0, d, [x0, (y0 + y1) / 2, z]); P.box(col, t, y1 - y0, d, [x1, (y0 + y1) / 2, z]); };

const SHOP_STYLE = {
  S1: { wall: '#f6c9d6', trim: '#ffffff', roof: '#9a6a52', snow: '#ffffff', gable: '#f6c9d6', door: '#ffffff', inside: '#fbe6ec', floor: '#e9d9c8', sign: ['Pear Drop Bakery', '#f6c9d6', '#7a3a4a', '\u{1F350}'] },
  S2: { wall: '#a9d3f2', trim: '#ffffff', roof: '#4f7cb8', snow: '#ffffff', gable: '#a9d3f2', door: '#e8c35a', inside: '#e3f1fb', floor: '#d9d0c0', sign: ['Tick-Tock Toys', '#4f7cb8', '#ffffff', '\u{1F682}'] },
  S3: { wall: '#9fdcd4', trim: '#ffffff', roof: '#3f9a92', snow: '#ffffff', gable: '#9fdcd4', door: '#ffffff', inside: '#e6f7f4', floor: '#d9d2c4', sign: ["Piper's Corner", '#2f7f78', '#f5d56a', '\u{1F3B6}'] },
  S4: { wall: '#f6ea9a', trim: '#ffffff', roof: '#6aa56a', snow: '#ffffff', gable: '#f6ea9a', door: '#ffffff', inside: '#fbf6d8', floor: '#d9d0c0', sign: ['Golden Pears', '#6aa56a', '#fff1b0', '\u{1F350}'] },
  S5: { wall: '#ef8f95', trim: '#ffffff', roof: '#8a4a58', snow: '#ffffff', gable: '#ef8f95', door: '#ffffff', inside: '#f9dde0', floor: '#d9d0c0', sign: ['Post Office', '#c9373f', '#ffffff', '✉'] },
};
const CHIM = {}; // chimney tops (smoke sources)

export function buildSet() {
  const group = new THREE.Group(); const P = new Parts(); const GL = new Parts(); const CH = []; const anim = { doors: {}, train: null, fifes: [] }; const solids = [];
  const addSolid = (id, kind, c, size, yaw = 0, tags = []) => solids.push({ id, owner: 'village', kind, centre: c, size, yaw, tags });
  // ---------------------------------------------------------------- shops
  for (const s of D.SHOPS) {
    const st = SHOP_STYLE[s.id]; const { x0, x1, z0, z1, h } = s; const xc = (x0 + x1) / 2; const doorH = 1.85; const holes = [{ x0: s.door[0], x1: s.door[1], y0: 0, y1: doorH }]; if (s.window) holes.push({ x0: s.window[0], x1: s.window[1], y0: 0.8, y1: 1.75 });
    wallHoles(P, st.wall, z0 + WT / 2, x0, x1, h, holes); // front wall; side and back walls; floor; ceiling
    P.box(st.wall, WT, h, z1 - z0, [x0 + WT / 2, h / 2, (z0 + z1) / 2]); P.box(st.wall, WT, h, z1 - z0, [x1 - WT / 2, h / 2, (z0 + z1) / 2]); P.box(st.wall, x1 - x0, h, WT, [xc, h / 2, z1 - WT / 2]); P.box(st.floor, x1 - x0 - 0.1, 0.05, z1 - z0 - 0.1, [xc, 0.025, (z0 + z1) / 2]); P.box('#ffffff', x1 - x0, 0.06, z1 - z0, [xc, h + 0.03, (z0 + z1) / 2]);
    // interior walls are lighter (a second skin on the inside)
    P.box(st.inside, x1 - x0 - 2 * WT, h - 0.1, 0.02, [xc, h / 2, z1 - WT - 0.01]); P.box(st.inside, 0.02, h - 0.1, z1 - z0 - WT - 0.1, [x0 + WT + 0.01, h / 2, (z0 + z1 + WT) / 2]); P.box(st.inside, 0.02, h - 0.1, z1 - z0 - WT - 0.1, [x1 - WT - 0.01, h / 2, (z0 + z1 + WT) / 2]);
    // plinth + corner posts + door frame + window frame and sill
    P.box(shade(st.wall, 0.86), x1 - x0 + 0.06, 0.18, 0.06, [xc, 0.09, z0 - 0.02]); for (const x of [x0, x1]) P.box(st.trim, 0.1, h, 0.1, [x, h / 2, z0 + 0.03]);
    P.box(st.trim, s.door[1] - s.door[0] + 0.14, 0.09, 0.1, [(s.door[0] + s.door[1]) / 2, doorH + 0.05, z0 - 0.01]); for (const x of s.door) P.box(st.trim, 0.07, doorH, 0.1, [x, doorH / 2, z0 - 0.01]); P.box('#e9eef5', s.door[1] - s.door[0] + 0.2, 0.06, 0.26, [(s.door[0] + s.door[1]) / 2, 0.03, z0 - 0.1]); // door step
    if (s.window) { frame(P, st.trim, s.window[0], s.window[1], 0.8, 1.75, z0 - 0.015, 0.08, 0.1); P.box(st.trim, 0.04, 0.95, 0.08, [(s.window[0] + s.window[1]) / 2, 1.275, z0 - 0.01]); P.box(st.trim, s.window[1] - s.window[0] + 0.2, 0.06, 0.2, [(s.window[0] + s.window[1]) / 2, 0.78, z0 - 0.09]); GL.box('#ffffff', s.window[1] - s.window[0], 0.95, 0.02, [(s.window[0] + s.window[1]) / 2, 1.275, z0 + 0.06]); }
    // roof
    gableRoof(P, x0, x1, z0, z1, h + 0.06, s.id === 'S3' || s.id === 'S5' ? 0.42 : 0.62, st.roof, st.snow, st.gable);
    // chimney on the back slope
    const cx = lerp(x0, x1, s.id === 'S2' ? 0.2 : 0.75), cz = z1 - 0.7; P.box('#c9a58f', 0.32, 1.0, 0.32, [cx, h + 0.55, cz]); P.box(st.snow, 0.38, 0.06, 0.38, [cx, h + 1.07, cz]); CHIM[s.id] = [cx, h + 1.1, cz];
    // sign board above the door (canvas), brackets
    const sg = sign(...st.sign.slice(0, 3), 1.2, 0.34, st.sign[3]); sg.position.set((s.door[0] + s.door[1]) / 2 + (s.id === 'S3' ? 0.0 : 0.0), 2.15, z0 - 0.07); sg.rotation.y = PI; group.add(sg); P.box(st.trim, 1.26, 0.04, 0.05, [sg.position.x, 2.15 + 0.19, z0 - 0.05]); P.box(st.trim, 1.26, 0.04, 0.05, [sg.position.x, 2.15 - 0.19, z0 - 0.05]);
    const sg2 = sign(...st.sign.slice(0, 3), 1.2, 0.34, st.sign[3]); sg2.position.copy(sg.position); sg2.position.z -= 0.0; // (one board facing north; the back is plain)
    // doorway interior: a lit lamp inside and a rug
    P.box('#e9a0aa', 0.6, 0.02, 0.5, [(s.door[0] + s.door[1]) / 2, 0.06, z0 + 0.45]);
    // door leaf (animated): hinge at the west jamb, swings INWARD up to 100 degrees
    const leaf = new THREE.Group(); const lp = new Parts(); lp.rbox(st.door, s.door[1] - s.door[0] - 0.02, doorH - 0.04, 0.05, 0.02, [(s.door[1] - s.door[0]) / 2, doorH / 2, 0]); lp.box('#ffffff', 0.5 * (s.door[1] - s.door[0]), 0.5, 0.06, [(s.door[1] - s.door[0]) / 2, doorH * 0.68, 0], [0, 0, 0]); lp.sph('#e8c35a', 0.035, [s.door[1] - s.door[0] - 0.12, doorH * 0.5, -0.05]);
    const lm = lp.mesh(MAT); leaf.add(lm); leaf.position.set(s.door[0] + 0.01, 0.0, z0 + 0.04); group.add(leaf); anim.doors[s.id] = leaf;
    // wall collision boxes (hollow): front wall segments (around the door and the window), sides, back
    const segs = []; { const xs = [x0, x1, ...holes.flatMap((q) => [q.x0, q.x1])].sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1], xm = (a + b) / 2; const hole = holes.find((q) => xm > q.x0 && xm < q.x1); if (b - a < 1e-6) continue; if (!hole) segs.push([a, b, 0, h]); else { if (hole.y0 > 0) segs.push([a, b, 0, hole.y0]); if (hole.y1 < h) segs.push([a, b, hole.y1, h]); } } }
    segs.forEach(([a, b, y0, y1], i) => addSolid(`shop-${s.id}-front-${i}`, 'box', [(a + b) / 2, (y0 + y1) / 2, z0 + WT / 2], [b - a, y1 - y0, WT], 0, y0 > 0 ? ['thin'] : [])); addSolid(`shop-${s.id}-west`, 'box', [x0 + WT / 2, h / 2, (z0 + z1) / 2], [WT, h, z1 - z0]); addSolid(`shop-${s.id}-east`, 'box', [x1 - WT / 2, h / 2, (z0 + z1) / 2], [WT, h, z1 - z0]); addSolid(`shop-${s.id}-back`, 'box', [xc, h / 2, z1 - WT / 2], [x1 - x0, h, WT]);
  }
  // ---- shop interiors and awnings (per shop)
  const S = Object.fromEntries(D.SHOPS.map((s) => [s.id, s]));
  { // S1 bakery: counter, shelves of loaves, oven, display window tray, bun trays; awning red/white with the colly rail
    const s = S.S1; const aw = s.awning; const z0 = s.z0;
    P.rbox('#d9b88f', 1.1, 0.85, 0.5, 0.03, [-1.2, 0.43, 24.6]); P.rbox('#fffdf5', 1.14, 0.04, 0.54, 0.02, [-1.2, 0.87, 24.6]); P.rbox('#d9b88f', 1.1, 0.85, 0.5, 0.03, [-2.55, 0.43, 24.6]); P.rbox('#fffdf5', 1.14, 0.04, 0.54, 0.02, [-2.55, 0.87, 24.6]); // window counter (the cat's)
    P.rbox('#c98a6a', 1.8, 1.6, 0.5, 0.05, [-2.0, 0.8, 24.85]); P.rbox('#3a2a22', 0.7, 0.5, 0.05, 0.03, [-1.8, 0.9, 24.58]); for (let i = 0; i < 4; i++) P.box('#e6c79a', 1.5, 0.04, 0.36, [-2.0, 0.5 + i * 0.35, 24.9]); for (let i = 0; i < 9; i++) P.sph(['#e9c58a', '#d9a86a', '#f2d9a8'][i % 3], 0.09, [-2.5 + (i % 5) * 0.28, 0.58 + Math.floor(i / 5) * 0.7, 24.9], [1.3, 0.8, 1]);
    for (let i = 0; i < 7; i++) P.sph(['#e9c58a', '#d9a86a', '#f2d9a8', '#f2c4d2'][i % 4], 0.07, [-3.1 + (i % 4) * 0.14 + 0.3, 0.84, 23.5 + Math.floor(i / 4) * 0.2], [1.3, 0.9, 1.1]); P.box('#f6e0b0', 1.0, 0.03, 0.4, [-2.55, 0.8, 23.45]); // window display tray + buns
    const rows = 7; for (let i = 0; i < rows; i++) { const x = aw.rail.x[0] - 0.2 + i * 0.0; const c0 = i % 2 ? '#ffffff' : '#e24b57'; P.box(c0, 0.36, 0.05, aw.depth, [-3.4 + 0.18 + i * 0.4 + 0.0, (aw.y0 + aw.y1) / 2 + 0.05 - 0.0, z0 - aw.depth / 2 - 0.05], [0.28, 0, 0]); } for (const x of [-3.35, -0.62]) P.link('#9aa3b4', 0.015, [x, 2.0, z0 - 0.02], [x, 1.5, z0 - aw.depth - 0.04]);
    P.cyl('#8a6a52', 0.02, 0.02, 1.0, [-1.93, aw.rail.y, aw.rail.z], [0, 0, PI / 2], 8); for (const x of [-2.4, -1.45]) P.link('#8a6a52', 0.015, [x, 2.0, z0 - 0.04], [x, aw.rail.y, aw.rail.z]); // the colly rail (y 1.80, z 22.15)
  }
  { // S2 toys: shelves with toys, the train table in the window, a teddy, blocks
    const s = S.S2; P.rbox('#e8d2a0', 1.2, 0.8, 0.9, 0.03, [1.95, 0.4, 24.05]); const cols = ['#e86a7a', '#7fc4f2', '#f2d36a', '#9bd69b', '#d3b3f2'];
    for (let i = 0; i < 4; i++) { P.box('#e8d2a0', 1.6, 0.04, 0.3, [1.0, 0.5 + i * 0.4, 24.95]); for (let k = 0; k < 6; k++) P.rbox(cols[(i + k) % 5], 0.16, 0.18, 0.16, 0.03, [0.35 + k * 0.26, 0.62 + i * 0.4, 24.95]); }
    P.sph('#e8c8a0', 0.1, [2.5, 0.92, 23.6]); P.sph('#e8c8a0', 0.06, [2.5, 1.06, 23.6]); for (const sx of [-1, 1]) P.sph('#e8c8a0', 0.03, [2.5 + sx * 0.05, 1.1, 23.6]); for (let k = 0; k < 4; k++) P.rbox(cols[k], 0.12, 0.12, 0.12, 0.02, [1.9 + k * 0.14, 0.86, 23.5]);
    P.box('#3a4660', 0.9, 0.02, 0.5, [2.2, 0.82, 23.55]); // the train mat (the train runs in animated)
  }
  { // S3 music: rack of 11 fifes in the window (each hides when its piper leaves), a drum, accordion on a stand
    const s = S.S3; P.rbox('#c9a578', 1.6, 0.9, 0.45, 0.03, [6.9, 0.45, 24.8]); P.box('#8a6a52', 0.9, 0.05, 0.3, [7.75, 0.78, 23.5]); P.cyl('#e8c35a', 0.2, 0.2, 0.18, [6.3, 0.35, 24.1], [0, 0, 0], 24); P.cyl('#f5efdf', 0.19, 0.19, 0.02, [6.3, 0.45, 24.1], [0, 0, 0], 24); P.box('#8a6a52', 0.55, 0.04, 0.04, [7.75, 1.05, 23.35]);
    for (let i = 0; i < 11; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), new THREE.MeshStandardMaterial({ color: '#f1d9a0', roughness: 0.5, metalness: 0 })); m.position.set(7.45 + i * 0.058, 0.96, 23.42); m.rotation.z = PI / 2 + 0.0; m.rotation.x = 0.0; m.rotation.y = 0; m.rotation.z = 0; m.rotation.order = 'XYZ'; m.rotation.x = PI / 2 - 0.0; m.rotation.x = 0; m.position.y = 0.96; m.rotation.set(0, 0, 0.35 * ((i % 2) ? 1 : -1) * 0 + 0); m.scale.set(1, 1, 1); m.rotation.z = PI / 2; m.position.set(7.75, 0.84 + i * 0.075, 23.42); group.add(m); anim.fifes.push(m); } // each fife lies on the rack in a stack
  }
  { // S4 grocer: counter with a scale, crates of green pears inside, hanging garlic strings, awning, crates outside (with the pyramid)
    const s = S.S4; const cr = s.crates; P.rbox('#c9a578', 1.5, 0.9, 0.45, 0.03, [10.2, 0.45, 24.7]); P.box('#e8d2a0', 1.2, 0.04, 0.3, [10.2, 0.92, 24.7]); for (let i = 0; i < 5; i++) P.rbox('#b5de7e', 0.2, 0.17, 0.2, 0.08, [9.65 + i * 0.22, 1.03, 24.7]);
    for (let i = 0; i < 3; i++) P.rbox('#e8d2a0', 0.5, 0.3, 0.4, 0.03, [11.1, 0.15 + 0.3 * 0, 24.2 + i * 0.3 - 0.3]);
    const aw = s.awning; for (let i = 0; i < 7; i++) P.box(i % 2 ? '#ffffff' : '#6aa56a', 0.4, 0.05, aw.depth, [8.8 + 0.2 + i * 0.4, (aw.y0 + aw.y1) / 2 + 0.05, s.z0 - aw.depth / 2 - 0.05], [0.28, 0, 0]); for (const x of [8.85, 11.55]) P.link('#9aa3b4', 0.015, [x, 2.0, s.z0 - 0.02], [x, 1.5, s.z0 - aw.depth - 0.04]);
    // the crate row outside on trestles: two crates (z 22.62-22.98, h 0.7) with slats and pears
    P.box('#c9a578', cr.x1 - cr.x0, cr.h - 0.02, cr.z1 - cr.z0, [(cr.x0 + cr.x1) / 2, (cr.h - 0.02) / 2 + 0.0, (cr.z0 + cr.z1) / 2]); for (let i = 0; i < 7; i++) P.box('#e8d2a0', (cr.x1 - cr.x0) / 3 - 0.04, 0.05, 0.02, [cr.x0 + 0.22 + (i % 3) * 0.53, 0.12 + Math.floor(i / 3) * 0.2, cr.z0 - 0.002]); P.box('#8a6a52', cr.x1 - cr.x0, 0.03, cr.z1 - cr.z0, [(cr.x0 + cr.x1) / 2, cr.h, (cr.z0 + cr.z1) / 2]);
    for (let i = 0; i < 9; i++) pear(P, '#cfe58a', 0.045, [cr.x0 + 0.12 + i * 0.12, cr.h + 0.05, cr.z0 + 0.1 + (i % 2) * 0.12]);
  }
  { // S5 post office: counter, pigeonholes, parcels; pillar box outside (r 0.22, h 1.0)
    const s = S.S5; P.rbox('#c9a578', 1.8, 0.95, 0.5, 0.03, [13.6, 0.48, 24.6]); P.box('#fffdf5', 1.9, 0.04, 0.54, [13.6, 0.97, 24.6]); for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) P.box(['#e86a7a', '#7fc4f2', '#f2d36a'][(r + c) % 3], 0.2, 0.2, 0.22, [12.55 + c * 0.24, 1.3 + r * 0.24, 24.98]);
    for (let i = 0; i < 4; i++) P.rbox(['#d9b88f', '#e8d2a0'][i % 2], 0.28, 0.2, 0.22, 0.03, [14.3 - (i % 2) * 0.3, 0.08 + 0.2 * Math.floor(i / 2) + 0.1, 24.1]);
    const [px, pz, pr, ph] = s.pillarBox; P.cyl('#e24b57', pr, pr * 1.04, ph - 0.12, [px, (ph - 0.12) / 2 + 0.0, pz], [0, 0, 0], 24); P.sph('#e24b57', pr * 1.04, [px, ph - 0.12, pz], [1, 0.55, 1]); P.sph('#c9373f', 0.05, [px, ph - 0.03, pz]); P.box('#2a1a1a', 0.18, 0.025, 0.02, [px, 0.72, pz - pr * 1.03]); P.cyl('#c9373f', pr * 1.08, pr * 1.08, 0.04, [px, 0.1, pz], [0, 0, 0], 24); P.cyl('#c9373f', pr * 1.06, pr * 1.06, 0.03, [px, ph - 0.25, pz], [0, 0, 0], 24);
  }
  // ---------------------------------------------------------------- houses
  for (const hse of D.HOUSES) {
    const { x0, x1, z0, z1, h } = hse; const xc = (x0 + x1) / 2; const zc = (z0 + z1) / 2; const wall = hse.id === 'H1' ? '#a9c3e8' : '#f6e49a'; const roof = hse.id === 'H1' ? '#59647c' : '#c95a5a'; const trim = '#ffffff';
    P.box(wall, x1 - x0, h, z1 - z0, [xc, h / 2, zc]); P.box(shade(wall, 0.86), x1 - x0 + 0.06, 0.2, z1 - z0 + 0.06, [xc, 0.1, zc]); for (const x of [x0, x1]) for (const z of [z0, z1]) P.box(trim, 0.1, h, 0.1, [x, h / 2, z]);
    gableRoof(P, x0, x1, z0, z1, h, 0.75, roof, '#ffffff', wall, 0.2); const cx = xc + (hse.id === 'H1' ? 0.9 : -0.9); P.box('#c9a58f', 0.34, 1.1, 0.34, [cx, h + 0.6, zc - 0.15]); P.box('#ffffff', 0.4, 0.06, 0.4, [cx, h + 1.17, zc - 0.15]); CHIM[hse.id] = [cx, h + 1.2, zc - 0.15];
    // front (south, z1) door + 2 windows; back (north, z0) door + 2 windows; shutters, window boxes, step, lantern
    for (const [zf, dir] of [[z1, 1], [z0, -1]]) { const zz = zf + dir * 0.03; P.rbox(hse.id === 'H1' ? '#e9d9a0' : '#7fa6d8', 0.62, 1.6, 0.06, 0.03, [xc, 0.8, zz]); P.box(trim, 0.7, 0.07, 0.08, [xc, 1.62, zz]); P.sph('#e8c35a', 0.03, [xc + 0.2, 0.8, zz + dir * 0.05]); P.box('#e9eef5', 0.8, 0.12, 0.34, [xc, 0.06, zf + dir * 0.2]);
      for (const sx of [-1, 1]) { const wx = xc + sx * 0.95; GL.box('#ffffff', 0.5, 0.6, 0.02, [wx, 1.35, zz + dir * 0.0]); frame(P, trim, wx - 0.25, wx + 0.25, 1.05, 1.65, zz + dir * 0.01, 0.06, 0.08); P.box(trim, 0.04, 0.6, 0.07, [wx, 1.35, zz + dir * 0.01]); P.box(trim, 0.5, 0.04, 0.07, [wx, 1.35, zz + dir * 0.01]); for (const sh of [-1, 1]) P.box(hse.id === 'H1' ? '#59647c' : '#c95a5a', 0.14, 0.62, 0.04, [wx + sh * 0.37, 1.35, zz + dir * 0.02]); P.box('#8a6a52', 0.58, 0.14, 0.14, [wx, 1.0, zz + dir * 0.09]); for (let k = 0; k < 4; k++) P.sph(['#e86a7a', '#ffffff', '#9bd69b', '#f2d36a'][k], 0.05, [wx - 0.2 + k * 0.13, 1.1, zz + dir * 0.09]); } }
    addSolid('house-' + hse.id, 'box', [xc, h / 2, zc], [x1 - x0, h, z1 - z0]);
  }
  // ---------------------------------------------------------------- back yards: Ted's stump, log stack and basket; Rosa's washing line posts, line, basket
  { const y = D.HOUSES[0].yard; const [sx, sz, sr] = y.stump; P.cyl('#d9b88f', sr, sr * 1.1, 0.45, [sx, 0.225, sz], [0, 0, 0], 20); P.cyl('#ecd2a2', sr * 0.96, sr * 0.96, 0.02, [sx, 0.455, sz], [0, 0, 0], 20); for (const r of [0.06, 0.12, 0.17]) P.tor('#c9a578', r, 0.005, [sx, 0.468, sz], [PI / 2, 0, 0]);
    // log stack (kindling, 6 logs lying) west of Ted; the basket (r 0.25, h 0.4) east of the stump
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3 - r; c++) { const lx = -12.78 + c * 0.17 + r * 0.085, lz = 17.3; P.cyl('#d9b88f', 0.075, 0.075, 0.45, [lx, 0.075 + r * 0.13, lz], [PI / 2, 0, 0], 12); P.cyl('#ecd2a2', 0.065, 0.065, 0.01, [lx, 0.075 + r * 0.13, lz + 0.225], [PI / 2, 0, 0], 12); }
    const [bx, bz] = y.logBasket; P.cyl('#c9a05a', 0.25, 0.22, 0.4, [bx, 0.2, bz], [0, 0, 0], 20); P.tor('#a9803f', 0.25, 0.018, [bx, 0.4, bz], [PI / 2, 0, 0]); for (let i = 0; i < 4; i++) P.tor('#b78f4a', 0.235, 0.008, [bx, 0.1 + i * 0.09, bz], [PI / 2, 0, 0]); addSolid('stump', 'cyl', [sx, 0.225, sz], [sr, 0.45], 0, ['low']); addSolid('log-basket', 'cyl', [bx, 0.2, bz], [0.25, 0.4], 0, ['low']); addSolid('log-stack', 'box', [-12.7, 0.2, 17.3], [0.55, 0.4, 0.45], 0, ['low']); }
  { const y = D.HOUSES[1].yard; const lineY = 1.28; for (const [x, z] of [y.lineA, y.lineB]) { P.cyl('#8a6a52', 0.05, 0.055, 1.5, [x, 0.75, z], [0, 0, 0], 10); P.box('#8a6a52', 0.04, 0.04, 0.3, [x, 1.38, z]); P.sph('#8a6a52', 0.06, [x, 1.5, z]); } P.link('#f5efdf', 0.006, [y.lineA[0], lineY, y.lineA[1]], [y.lineB[0], lineY - 0.02, y.lineB[1]]);
    const [bx, bz] = y.basket; P.cyl('#f5efdf', 0.22, 0.2, 0.3, [bx, 0.15, bz], [0, 0, 0], 20); P.tor('#e9eef5', 0.22, 0.016, [bx, 0.3, bz], [PI / 2, 0, 0]); P.sph('#bfe0f2', 0.14, [bx, 0.28, bz], [1.2, 0.5, 1]); P.sph('#f6c9d6', 0.1, [bx + 0.08, 0.31, bz - 0.04], [1.1, 0.5, 1]); // washing basket with a heap
    P.cyl('#7a7a86', 0.05, 0.05, 1.2, [-6.0, 0.6, 20.2], [0, 0, 0], 10); P.rbox('#e24b57', 0.26, 0.2, 0.15, 0.04, [-6.0, 1.28, 20.2]); P.box('#2a1a1a', 0.14, 0.02, 0.01, [-6.0, 1.28, 20.2 + 0.078]); P.box('#ffffff', 0.1, 0.04, 0.01, [-6.0, 1.34, 20.2 + 0.078]); P.rbox('#e24b57', 0.27, 0.04, 0.17, 0.02, [-6.0, 1.4, 20.2]); } // letterbox on its post (slot faces south, to the lane)
  addSolid('wash-post-a', 'cyl', [-8.4, 0.75, 17.2], [0.05, 1.5], 0, ['thin']); addSolid('wash-post-b', 'cyl', [-6.0, 0.75, 17.2], [0.05, 1.5], 0, ['thin']); addSolid('wash-basket', 'cyl', [-7.2, 0.15, 17.6], [0.22, 0.3], 0, ['low']); addSolid('letterbox-post', 'cyl', [-6.0, 0.7, 20.2], [0.05, 1.4], 0, ['thin']); addSolid('pillar-box', 'cyl', [14.55, 0.5, 22.7], [0.22, 1.0]); addSolid('shop-crates', 'box', [10.1, 0.35, 22.8], [1.6, 0.7, 0.36], 0, ['low']);
  // ---------------------------------------------------------------- lamps, shelter
  const lampGlass = new THREE.MeshStandardMaterial({ color: '#f4f2ec', emissive: new THREE.Color('#fff3d9'), emissiveIntensity: 0, roughness: 0.3, metalness: 0, transparent: true, opacity: 0.92 });
  const LP = new Parts(); const lampBulbs = []; for (const [i, l] of D.STREET_LAMPS.entries()) { const [x, , z] = l.p; P.cyl('#4a5568', 0.045, 0.07, l.height, [x, l.height / 2, z], [0, 0, 0], 10); P.cyl('#4a5568', 0.09, 0.09, 0.1, [x, 0.05, z], [0, 0, 0], 12); P.link('#4a5568', 0.022, [x, l.height - 0.08, z], [x, l.height + 0.0, z + 0.0]); P.box('#4a5568', 0.3, 0.04, 0.3, [x, l.height + 0.12, z]); P.cone('#4a5568', 0.22, 0.14, [x, l.height + 0.32, z], [0, 0, 0], 4, [1, 1, 1]); const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.22), lampGlass); b.position.set(x, l.height + 0.0 + 0.2 - 0.0, z); lampBulbs.push(b); group.add(b); P.cyl('#4a5568', 0.012, 0.012, 0.3, [x + 0.0, l.height + 0.2, z + 0.115], [0, 0, 0], 6); P.sph('#fff3d9', 0.02, [x, l.height + 0.2, z]); }
  { const sh = D.SHELTER; const [x, , z] = sh.c; const [w, hh, d] = sh.size; P.rbox('#7fa6d8', w + 0.2, 0.08, d + 0.3, 0.03, [x, hh - 0.04, z]); P.box('#ffffff', w + 0.16, 0.05, d + 0.26, [x, hh + 0.025, z]); for (const sx of [-1, 1]) P.box('#59647c', 0.07, hh - 0.08, 0.07, [x + sx * (w / 2 - 0.03), (hh - 0.08) / 2, z - d / 2 + 0.05]); for (const sx of [-1, 1]) P.box('#59647c', 0.07, hh - 0.08, 0.07, [x + sx * (w / 2 - 0.03), (hh - 0.08) / 2, z + d / 2 - 0.05]);
    GL.box('#ffffff', w - 0.1, 1.5, 0.03, [x, 1.3, z - d / 2 + 0.03]); for (const sx of [-1, 1]) GL.box('#ffffff', 0.03, 1.5, d - 0.15, [x + sx * (w / 2 - 0.04), 1.3, z]); P.box('#ffffff', w - 0.1, 0.05, 0.05, [x, 0.55, z - d / 2 + 0.05]); P.rbox('#fffdf5', 0.4, 0.55, 0.03, 0.01, [x + 0.45, 1.5, z - d / 2 + 0.07]); P.box('#59647c', 0.36, 0.1, 0.01, [x + 0.45, 1.65, z - d / 2 + 0.09]); }
  const glassMat = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#bfd9ea', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.28, depthWrite: false, emissive: new THREE.Color('#fff1d0'), emissiveIntensity: 0.0 });
  const gm = new THREE.Mesh(GL.geo(), glassMat); gm.renderOrder = 2; group.add(gm);
  addSolid('bus-shelter', 'box', [7.5, 1.15, 17.9], [1.6, 2.3, 0.8], 0, ['thin']); for (const [i, l] of D.STREET_LAMPS.entries()) addSolid(`street-lamp-${i}`, 'cyl', [l.p[0], l.height / 2, l.p[2]], [0.06, l.height], 0, ['thin']);
  group.add(P.mesh(MAT));
  // ---------------------------------------------------------------- smoke (instanced puffs), the toy-shop train, window glow
  const puffs = []; const chim = Object.entries(CHIM); const NP = 5; const sm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: '#f3f6fb', roughness: 1, metalness: 0, transparent: true, opacity: 0.8, depthWrite: false }), chim.length * NP); sm.frustumCulled = false; group.add(sm);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Vp = new THREE.Vector3(), Vs = new THREE.Vector3();
  const train = new THREE.Group(); { const tp = new Parts(); for (let i = 0; i < 4; i++) { tp.rbox(i === 0 ? '#e86a7a' : ['#7fc4f2', '#f2d36a', '#9bd69b'][i - 1], 0.12, 0.08, 0.07, 0.02, [i * 0.135, 0.0, 0]); tp.cyl('#3a4660', 0.015, 0.015, 0.08, [i * 0.135 - 0.04, -0.045, 0], [PI / 2, 0, 0], 8); tp.cyl('#3a4660', 0.015, 0.015, 0.08, [i * 0.135 + 0.04, -0.045, 0], [PI / 2, 0, 0], 8); } const tm = tp.mesh(MAT); tm.position.set(-0.27, 0, 0); const holder = new THREE.Group(); holder.add(tm); train.add(holder); anim.train = { holder, group: train }; group.add(train);
    const tr = new Parts(); const cx = 2.2, cz = 23.58; tr.tor('#8a6a52', 0.3, 0.012, [0, 0, 0], [PI / 2, 0, 0], TAU, [1, 0.55, 1]); const tm2 = tr.mesh(MAT); tm2.position.set(cx, 0.84, cz); group.add(tm2); const tp2 = new Parts(); tp2.cone('#3f9a62', 0.06, 0.18, [0, 0.09, 0], [0, 0, 0], 8); tp2.cyl('#8a6a52', 0.01, 0.01, 0.04, [0, -0.01, 0], [0, 0, 0], 6); tp2.sph('#e8c35a', 0.015, [0, 0.19, 0]); const tt = tp2.mesh(MAT); tt.position.set(cx, 0.85, cz); group.add(tt); train.userData = { cx, cz, ay: 0.3, az: 0.165, y: 0.86 }; }
  const update = (t, doorK = {}) => {
    const sky = D.skyAt2(t); glassMat.emissiveIntensity = 0.85 * sky.windows; glassMat.opacity = 0.28 + 0.22 * sky.windows; lampGlass.emissiveIntensity = 1.2 * (t >= 96 ? 1 : 0) * smooth((t - 96) / 4);
    for (const [id, leaf] of Object.entries(anim.doors)) leaf.rotation.y = smooth(doorK[id] || 0) * (100 * PI / 180); // swings inward (+z): the hinge is at the west jamb, the leaf rotates about y by +angle (toward +z for the east tip)
    // train: runs the oval at 0.35 m/s on the mat (ellipse a 0.3 x b 0.165)
    { const u = train.userData; const ph = (t * 0.35) / (TAU * 0.24); const a = ph * TAU; const x = u.cx + u.ay * cos(a), z = u.cz + u.az * sin(a); const dx = -u.ay * sin(a), dz = u.az * cos(a); anim.train.holder.position.set(x, u.y, z); anim.train.holder.rotation.y = Math.atan2(-dz, dx) * 1.0; train.position.set(0, 0, 0); }
    // fifes: fife i is taken by piper i as he leaves the shop (168 + 0.5 i); invisible from then on
    anim.fifes.forEach((m, i) => { m.visible = t < D.PIPER_BOARD.t0 + i * D.PIPER_BOARD.step - 0.4; });
    // smoke
    chim.forEach(([id, c], k) => { for (let j = 0; j < NP; j++) { const ph = frac(t / 7 + j / NP + k * 0.137); const wind = 0.5 + 0.2 * sin(k + t * 0.05); Vp.set(c[0] + wind * ph * 0.9 + 0.05 * sin(ph * 9 + k), c[1] + ph * 1.1, c[2] + 0.1 * sin(ph * 5 + j)); const sc = (0.5 + 1.6 * ph) * (1 - smooth((ph - 0.7) / 0.3)); Vs.set(sc, sc, sc); M4.compose(Vp, Q, Vs); sm.setMatrixAt(k * NP + j, M4); } }); sm.instanceMatrix.needsUpdate = true;
  };
  const colliders = () => solids.map((s) => ({ kind: s.kind, id: s.id, centre: s.centre.slice(), size: s.size.slice(), yaw: s.yaw, tags: s.tags, owner: 'village' }));
  return { group, update, solids, colliders, anim, CHIM, windowMat: glassMat, lampMat: lampGlass };
}
/** a pear: body sphere + neck sphere + stalk + leaf (centre = pos) */
export function pear(P, color, r, pos) { P.sph(color, r, [pos[0], pos[1], pos[2]], [1, 0.95, 1]); P.sph(color, r * 0.68, [pos[0], pos[1] + r * 0.85, pos[2]], [1, 1.05, 1]); P.cyl('#6a4a2a', r * 0.07, r * 0.07, r * 0.4, [pos[0], pos[1] + r * 1.55, pos[2]], [0.2, 0, 0], 5); P.sph('#4f9a4a', r * 0.3, [pos[0] + r * 0.3, pos[1] + r * 1.5, pos[2]], [1.6, 0.3, 0.8], [0, 0, 0.4]); }
