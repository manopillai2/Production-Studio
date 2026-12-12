// Episode 54 "My Little Home": the detailed furniture and decoration (v3, 11 Dec 2026, after the user's "everything is very minimal" feedback).
// Every function builds into the groups of Home54Set.js with the same helpers; nothing here moves except the parts it returns in `set`.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const { PI, sin, cos, min, max } = Math;

export function makeKit(M, box, cyl, ball, at, add, tex) {
  const rbox = (w, h, d, hex, r, o) => box(w, h, d, hex, r, o);
  const nc = (o) => { o.traverse((c) => { if (c.isMesh) c.userData.noCollide = true; }); return o; };
  const torus = (R, r, hex, arc = PI * 2, o) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, r, 8, 24, arc), M(hex, o)); m.castShadow = true; return m; };
  const frameArt = (w, h, kind, hex) => {                       // a framed picture with a simple painted scene
    const g = new THREE.Group(); const fr = rbox(w + 0.06, h + 0.06, 0.03, '#ffffff', 0.01); g.add(fr);
    const t = tex(128, 128, (c, W, H) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, W, H);
      if (kind === 0) { c.fillStyle = '#8fd0ff'; c.fillRect(0, 0, W, 70); c.fillStyle = '#9bd36b'; c.fillRect(0, 70, W, 58); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(92, 32, 14, 0, 7); c.fill(); c.fillStyle = '#ff7a6b'; c.fillRect(30, 50, 40, 32); c.beginPath(); c.moveTo(24, 50); c.lineTo(50, 28); c.lineTo(76, 50); c.fill(); }
      else if (kind === 1) { for (let i = 0; i < 5; i++) { c.fillStyle = ['#ff7a6b', '#ffd23f', '#9bd36b', '#7ad1ff', '#b79cff'][i]; c.beginPath(); c.arc(24 + i * 20, 64 + (i % 2) * 14, 17, 0, 7); c.fill(); } }
      else { c.fillStyle = '#ffe8d6'; c.fillRect(0, 0, W, H); c.fillStyle = hex; c.beginPath(); c.moveTo(64, 98); c.bezierCurveTo(10, 56, 30, 14, 64, 44); c.bezierCurveTo(98, 14, 118, 56, 64, 98); c.fill(); } });
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); pic.position.z = 0.017; g.add(pic); return nc(g);
  };
  return { rbox, nc, torus, frameArt };
}

/** the coral sofa: legs, rolled arms, loose seat and back cushions, two throw pillows, a folded blanket; set.cush = the two seat cushions */
export function buildSofa(kit, M, box, cyl, ball, at, set, SOFA_P) {
  const sofa = new THREE.Group(); sofa.position.set(SOFA_P[0], 0, SOFA_P[2]);
  const col = '#ff8a78', col2 = '#ff9b8a', dark = '#e8705f';
  for (const [x, z] of [[-0.82, -0.4], [0.82, -0.4], [-0.82, 0.4], [0.82, 0.4]]) sofa.add(at(cyl(0.035, 0.028, 0.08, '#b98a5a', 10), x, 0.04, z));
  sofa.add(at(box(1.8, 0.2, 0.95, col, 0.06), 0, 0.17, 0));
  sofa.add(at(box(1.8, 0.52, 0.2, col, 0.09), 0, 0.52, -0.38));
  for (const s of [-1, 1]) {
    sofa.add(at(box(0.2, 0.3, 0.95, col, 0.06), s * 0.8, 0.27, 0));
    const roll = cyl(0.105, 0.105, 0.95, col2, 18); roll.rotation.x = PI / 2; roll.position.set(s * 0.8, 0.44, 0); sofa.add(roll);
    for (const z of [-0.475, 0.475]) { const cap = cyl(0.1, 0.1, 0.02, dark, 18); cap.rotation.x = PI / 2; cap.position.set(s * 0.8, 0.44, z); sofa.add(cap); }
  }
  set.cush = [-1, 1].map((s) => { const c = box(0.7, 0.12, 0.62, col2, 0.05); c.position.set(s * 0.36, 0.31, 0.1); sofa.add(c);
    return c; });
  for (const s of [-1, 1]) { const bc = box(0.66, 0.42, 0.14, col2, 0.07); bc.position.set(s * 0.36, 0.55, -0.22); bc.rotation.x = -0.14; sofa.add(bc); const bt = ball(0.012, '#e8705f'); bt.position.set(0, 0.0, 0.075); bc.add(bt); }
  const p1 = box(0.28, 0.28, 0.1, '#ffd23f', 0.05); p1.position.set(-0.7, 0.47, -0.12); p1.rotation.set(-0.3, 0.5, 0.25); sofa.add(p1);
  const p2 = box(0.26, 0.26, 0.1, '#7ad1ff', 0.05); p2.position.set(0.7, 0.46, -0.1); p2.rotation.set(-0.3, -0.5, -0.2); sofa.add(p2);
  const lamp = new THREE.PointLight('#fff0e6', 0, 3, 2); lamp.position.set(-1.1, 1.1, 0.2); sofa.add(lamp); set.lights.sofa = lamp;
  return sofa;
}

/** Leo's step stool in front of the sofa (the visible step of the staged climb) */
export function buildStool(box, cyl, at, STOOL) {
  const g = new THREE.Group(); g.position.set(STOOL[0], 0, STOOL[1]);
  g.add(at(box(0.36, 0.035, 0.28, '#ffd23f', 0.015), 0, 0.1225, 0));
  for (const [x, z] of [[-0.14, -0.1], [0.14, -0.1], [-0.14, 0.1], [0.14, 0.1]]) g.add(at(cyl(0.022, 0.026, 0.105, '#c9a36a', 8), x, 0.052, z));
  g.add(at(box(0.3, 0.02, 0.02, '#c9a36a', 0.006), 0, 0.06, 0.1)); g.add(at(box(0.3, 0.02, 0.02, '#c9a36a', 0.006), 0, 0.06, -0.1));
  return g;
}

/** the TV on a white unit with open shelves, speaker bar, buttons, little feet, a plush on top */
export function buildTV(kit, M, box, cyl, ball, at, set, TV_P, tvTex, drawTV) {
  const tvg = new THREE.Group(); tvg.position.set(TV_P[0], 0, TV_P[2]);
  const w = '#ffffff', wood = '#e9d3b0';
  tvg.add(at(box(1.34, 0.03, 0.44, w, 0.012), 0, 0.335, 0));              // top slab
  tvg.add(at(box(1.34, 0.03, 0.44, w, 0.012), 0, 0.045, 0));              // base
  for (const s of [-1, 1]) tvg.add(at(box(0.03, 0.3, 0.42, w, 0.01), s * 0.65, 0.19, 0));
  tvg.add(at(box(0.03, 0.3, 0.42, w, 0.01), 0, 0.19, 0));                 // divider
  tvg.add(at(box(1.28, 0.3, 0.02, wood, 0.005), 0, 0.19, -0.2));          // back
  for (const [x, z] of [[-0.6, -0.15], [0.6, -0.15], [-0.6, 0.15], [0.6, 0.15]]) tvg.add(at(cyl(0.025, 0.018, 0.04, '#c9a36a', 8), x, -0.0, z));
  // shelf contents: books, a toy car, a game box, a basket
  for (let i = 0; i < 5; i++) tvg.add(at(box(0.04, 0.2, 0.15, ['#ff7a6b', '#ffd23f', '#7ad1ff', '#9bd36b', '#b79cff'][i], 0.005), -0.55 + i * 0.045, 0.17, 0.0));
  { const car = new THREE.Group(); car.add(at(box(0.16, 0.05, 0.08, '#ff7a6b', 0.02), 0, 0.045, 0), at(box(0.09, 0.04, 0.07, '#ffd0c8', 0.015), 0, 0.09, 0)); for (const [x, z] of [[-0.05, 0.04], [0.05, 0.04], [-0.05, -0.04], [0.05, -0.04]]) { const wh = cyl(0.02, 0.02, 0.015, '#3b3b4f', 10); wh.rotation.x = PI / 2; wh.position.set(x, 0.02, z); car.add(wh); } car.position.set(-0.28, 0.06, 0.05); tvg.add(car); }
  tvg.add(at(box(0.22, 0.05, 0.16, '#7ad1ff', 0.01), 0.3, 0.085, 0.0)); tvg.add(at(box(0.18, 0.04, 0.14, '#ffd23f', 0.01), 0.3, 0.13, 0.0));
  tvg.add(at(cyl(0.12, 0.1, 0.16, '#d2a46a', 16), 0.5, 0.14, 0.0));
  // the TV: dark bezel inside a yellow shell, neck and foot, speaker bar, led, buttons, antenna ears
  const shell = box(1.02, 0.78, 0.1, '#ffd23f', 0.05); shell.position.set(0, 0.84, 0.0); tvg.add(shell);
  const bezel = box(0.9, 0.66, 0.05, '#2a2f3a', 0.03); bezel.position.set(0, 0.84, 0.05); tvg.add(bezel);
  const c = tvTex(); drawTV(c, 0, false);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.58), new THREE.MeshBasicMaterial({ map: c.tx })); scr.position.set(0, 0.84, 0.076); scr.userData.noCollide = true; tvg.add(scr); set.tv = { canvas: c, screen: scr };
  tvg.add(at(box(0.5, 0.035, 0.03, '#3b3b4f', 0.012), 0, 0.485, 0.055));
  for (let i = 0; i < 10; i++) tvg.add(at(ball(0.006, '#9aa3b2'), -0.2 + i * 0.044, 0.485, 0.072));
  { const led = ball(0.012, '#9bd36b', { emissive: '#9bd36b', emissiveIntensity: 0.6 }); led.position.set(0.4, 0.5, 0.072); tvg.add(led); set.tvLed = led; }
  for (let i = 0; i < 3; i++) tvg.add(at(cyl(0.012, 0.012, 0.012, '#ff7a6b', 10), 0.3 + i * 0.045, 0.485, 0.07)).children.at(-1).rotation.x = PI / 2;
  tvg.add(at(cyl(0.035, 0.05, 0.08, '#e8e8ee', 12), 0, 0.395, 0.0)); tvg.add(at(box(0.34, 0.03, 0.2, '#e8e8ee', 0.012), 0, 0.37, 0.0));
  for (const s of [-1, 1]) { const an = cyl(0.007, 0.007, 0.34, '#3b3b4f', 6); an.position.set(s * 0.12, 1.4, 0.0); an.rotation.z = -s * 0.5; tvg.add(an); tvg.add(at(ball(0.015, '#ff7a6b'), s * 0.2, 1.55, 0.0)); }
  tvg.add(at(cyl(0.05, 0.06, 0.04, '#ff7a6b', 12), 0, 1.255, 0.0));
  { const bun = new THREE.Group(); bun.add(at(ball(0.07, '#ffffff'), 0, 0.07, 0)); bun.add(at(ball(0.045, '#ffffff'), 0, 0.17, 0.0)); bun.add(at(ball(0.014, '#3b3b4f'), -0.016, 0.18, 0.04), at(ball(0.014, '#3b3b4f'), 0.016, 0.18, 0.04)); for (const s of [-1, 1]) bun.add(at(ball(0.02, '#ffffff'), s * 0.02, 0.27, 0)).children.at(-1).scale.set(0.6, 2.4, 0.6); bun.position.set(0.3, 1.275, 0); tvg.add(bun); }
  const glow = new THREE.PointLight('#8fd0ff', 0, 3, 2); glow.position.set(0, 0.9, 0.6); tvg.add(glow); set.lights.tv = glow;
  return tvg;
}

/** a floor bed: wooden frame with legs and a round-topped headboard, white sheet, soft pillow, a dotted quilt (folded at the foot, then over Leo) and plush toys */
export function buildBed(kit, M, box, cyl, ball, at, set, BED_P, DOTS) {
  const bed = new THREE.Group(); bed.position.set(BED_P[0], 0, BED_P[2]);
  const wood = '#ffd9a8';
  bed.add(at(box(1.5, 0.1, 0.95, wood, 0.03), 0, 0.08, 0));
  for (const [x, z] of [[-0.68, -0.4], [0.68, -0.4], [-0.68, 0.4], [0.68, 0.4]]) bed.add(at(box(0.07, 0.06, 0.07, '#c98f5a', 0.02), x, 0.03, z));
  bed.add(at(box(1.4, 0.12, 0.86, '#ffffff', 0.05), 0, 0.19, 0));                         // mattress 0.13..0.25
  bed.add(at(box(0.06, 0.55, 0.95, wood, 0.03), 0.74, 0.3, 0));                           // headboard
  { const cap = cyl(0.475, 0.475, 0.06, wood, 28); cap.rotation.x = PI / 2; cap.scale.set(1, 1, 0.45); cap.position.set(0.74, 0.58, 0); bed.add(cap); }
  for (const z of [-0.45, 0.45]) bed.add(at(ball(0.04, '#c98f5a'), 0.74, 0.6, z));
  { const pil = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.1, 0.52, 4, 0.045), M('#ffffff', { roughness: 0.95 })); pil.position.set(0.5, 0.31, 0); pil.castShadow = true; pil.receiveShadow = true; bed.add(pil); set.pillow = pil; }
  // the quilt: a group (top slab, two side drapes, foot drape) so it reads as cloth lying over a body
  const dots = DOTS(); const qm = new THREE.MeshStandardMaterial({ map: dots, roughness: 0.92 });
  const q = new THREE.Group();
  const top = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.07, 0.94, 4, 0.03), qm); top.castShadow = true; top.receiveShadow = true; q.add(top);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.2, 0.04, 3, 0.018), qm); f.position.set(0, -0.1, s * 0.455); f.castShadow = true; q.add(f); }
  { const f = new THREE.Mesh(new RoundedBoxGeometry(0.04, 0.2, 0.94, 3, 0.018), qm); f.position.set(-0.4, -0.1, 0); f.castShadow = true; q.add(f); }
  q.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; }); q.position.set(-0.5, 0.32, 0); bed.add(q); set.quilt = q;
  { const b = new THREE.Group(); b.position.set(-0.55, 0.26, -0.3); b.add(at(ball(0.1, '#c98f5a'), 0, 0.1, 0)); b.add(at(ball(0.07, '#c98f5a'), 0, 0.26, 0.01)); b.add(at(ball(0.03, '#c98f5a'), -0.055, 0.32, 0), at(ball(0.03, '#c98f5a'), 0.055, 0.32, 0)); b.add(at(ball(0.012, '#3b3b4f'), -0.025, 0.27, 0.07), at(ball(0.012, '#3b3b4f'), 0.025, 0.27, 0.07)); b.add(at(ball(0.025, '#e8c9a0'), 0, 0.245, 0.075)); b.add(at(box(0.16, 0.025, 0.04, '#ff7a6b', 0.01), 0, 0.19, 0.06)); bed.add(b); set.bear = b; }
  // night light on a stool, a book, a plush rabbit
  { const t = new THREE.Group(); t.position.set(0.0, 0, 0.78); t.add(at(cyl(0.18, 0.18, 0.03, '#ffd9a8', 20), 0, 0.3, 0)); t.add(at(cyl(0.025, 0.03, 0.3, '#c98f5a', 8), 0, 0.15, 0)); t.add(at(ball(0.07, '#fff1b8', { emissive: '#fff1b8', emissiveIntensity: 0.5 }), 0, 0.38, 0)); t.add(at(box(0.12, 0.025, 0.09, '#7ad1ff', 0.006), 0.08, 0.325, 0.05)); bed.add(t); }
  const lamp = new THREE.PointLight('#d9ccff', 0, 2.6, 2); lamp.position.set(0.2, 0.7, 0.9); bed.add(lamp); set.lights.bed = lamp;
  return bed;
}

/** the fridge's front: two doors' worth of detail, handles, badge, magnets, the kids' pictures, a calendar, and a full inside */
export function dressFridge(kit, M, box, cyl, ball, at, set, fr, hinge, tex) {
  const steel = { metalness: 0.45, roughness: 0.28 };
  hinge.add(at(box(0.035, 0.2, 0.045, '#e9eef2', 0.012, steel), 0.62, 1.5, 0.09));
  hinge.add(at(box(0.035, 0.16, 0.045, '#e9eef2', 0.012, steel), 0.62, 0.76, 0.09));       // second handle on the lower door
  hinge.add(at(box(0.7, 0.012, 0.064, '#dbe6ee', 0.004), 0.35, 1.2, 0.03));
  hinge.add(at(box(0.16, 0.045, 0.012, '#ffffff', 0.006), 0.35, 1.7, 0.066));           // badge
  hinge.add(at(box(0.1, 0.012, 0.004, '#ff7a6b', 0.002), 0.35, 1.7, 0.074));
  const pic = (x, y, w, h, hex, rz, kind) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(64, 64, (c, W, H) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, W, H); c.fillStyle = hex; if (kind) { c.beginPath(); c.arc(32, 32, 20, 0, 7); c.fill(); c.fillStyle = '#3b3b4f'; c.fillRect(24, 26, 4, 4); c.fillRect(38, 26, 4, 4); c.fillRect(24, 40, 18, 3); } else { c.fillRect(8, 30, 48, 26); c.beginPath(); c.moveTo(4, 30); c.lineTo(32, 6); c.lineTo(60, 30); c.fill(); } }) }));
    m.position.set(x, y, 0.066); m.rotation.z = rz; m.userData.noCollide = true; hinge.add(m); const mg = new THREE.Mesh(new THREE.CircleGeometry(0.018, 8), M(hex)); mg.position.set(x, y + h * 0.4, 0.068); mg.userData.noCollide = true; hinge.add(mg); };
  pic(0.2, 1.46, 0.16, 0.16, '#ff7a6b', 0.08, 1); pic(0.52, 1.52, 0.15, 0.15, '#7ad1ff', -0.1, 0); pic(0.18, 1.0, 0.14, 0.14, '#9bd36b', -0.06, 0);
  { const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.28), new THREE.MeshBasicMaterial({ map: tex(96, 128, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#ff7a6b'; c.fillRect(0, 0, W, 26); c.fillStyle = '#c9ced6'; for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) c.fillRect(6 + j * 12, 36 + i * 18, 9, 12); c.fillStyle = '#ffd23f'; c.fillRect(30, 72, 9, 12); }) })); cal.position.set(0.42, 0.62, 0.066); cal.userData.noCollide = true; hinge.add(cal); }
  hinge.traverse((o) => { if (o.isMesh && o.userData.noCollide === undefined) o.userData.noCollide = false; });
  // inside: milk, eggs, jam, carrots, cheese, a pitcher; the shelves already exist at y 0.62 and 1.12
  fr.add(at(box(0.09, 0.22, 0.07, '#ffffff', 0.01), 0.16, 0.74, -0.1)); fr.add(at(box(0.092, 0.07, 0.072, '#7ad1ff', 0.008), 0.16, 0.8, -0.1));
  { const tray = box(0.2, 0.04, 0.12, '#e8d8c0', 0.01); tray.position.set(-0.12, 1.15, -0.05); fr.add(tray); for (let i = 0; i < 6; i++) fr.add(at(ball(0.026, '#fff8ec'), -0.19 + (i % 3) * 0.07, 1.19, -0.08 + floor2(i / 3) * 0.07)); }
  fr.add(at(cyl(0.04, 0.04, 0.1, '#ff7a6b', 12), 0.2, 1.17, -0.12)); fr.add(at(cyl(0.042, 0.042, 0.02, '#ffffff', 12), 0.2, 1.23, -0.12));
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.14, 8), M('#ff9f4a')); c.position.set(-0.05 + i * 0.04, 0.69, 0.2); c.rotation.z = PI / 2; fr.add(c); }
  fr.add(at(box(0.12, 0.06, 0.1, '#ffd23f', 0.01), 0.1, 0.67, 0.1));
  { const p = cyl(0.045, 0.05, 0.16, '#cfe9ff', 14, { transparent: true, opacity: 0.6 }); p.position.set(-0.2, 1.22, 0.12); fr.add(p); }
  fr.add(at(box(0.5, 0.2, 0.46, '#f6fbff', 0.03), 0, 0.12, 0));                              // salad drawer
  fr.add(at(box(0.18, 0.025, 0.02, '#c9d3da', 0.006), 0, 0.17, 0.24));
  // top and feet
  fr.add(at(box(0.7, 0.04, 0.62, '#9fd6f2', 0.02), 0, 1.84, 0));
  for (const [x, z] of [[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]]) fr.add(at(cyl(0.025, 0.03, 0.03, '#8a8f99', 8), x, -0.0, z));
}
const floor2 = Math.floor;

/** kitchen and living-room decoration, windows with curtains, bunting, hanging plants, coat hooks, rugs */
export function dressRoom(kit, M, box, cyl, ball, at, add, group, R, tex, TILES) {
  const nc = kit.nc;
  // backsplash tiles behind the counter, upper cabinet, pendant lamps, hanging utensils, canisters, toaster, board, herbs, faucet, dish rack
  { const t = TILES(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 0.55), M('#ffffff', { map: t, roughness: 0.35 })); sp.position.set(-1.75, 1.17, R.z0 + 0.012); sp.userData.noCollide = true; group.add(sp); }
  add(group, nc(at(box(0.9, 0.5, 0.3, '#fff6e6', 0.03), -2.4, 1.95, R.z0 + 0.16)));
  for (const s of [-1, 1]) add(group, nc(at(box(0.012, 0.4, 0.012, '#c9a36a', 0.004), -2.4 + s * 0.22, 1.95, R.z0 + 0.32)));
  add(group, nc(at(box(0.42, 0.42, 0.012, '#ffd9a8', 0.01), -2.62, 1.95, R.z0 + 0.315)), nc(at(box(0.42, 0.42, 0.012, '#ffd9a8', 0.01), -2.18, 1.95, R.z0 + 0.315)));
  add(group, nc(at(ball(0.014, '#c98f5a'), -2.43, 1.95, R.z0 + 0.325)), nc(at(ball(0.014, '#c98f5a'), -2.37, 1.95, R.z0 + 0.325)));
  for (const x of [-2.0, -1.2]) { const l = new THREE.Group(); l.position.set(x, 0, -1.7); const cord = cyl(0.005, 0.005, 0.55, '#3b3b4f', 6); cord.position.y = R.h - 0.28; const sh = cyl(0.04, 0.16, 0.18, '#ff7a6b', 20); sh.position.y = R.h - 0.64; const bulb = ball(0.05, '#fff1b8', { emissive: '#fff1b8', emissiveIntensity: 0.9 }); bulb.position.y = R.h - 0.72; l.add(cord, sh, bulb); group.add(nc(l)); }
  { const rail = cyl(0.008, 0.008, 0.6, '#9aa3b2', 8); rail.rotation.z = PI / 2; rail.position.set(-1.4, 1.35, R.z0 + 0.1); group.add(nc(rail)); for (let i = 0; i < 4; i++) { const u = new THREE.Group(); u.position.set(-1.62 + i * 0.14, 1.35, R.z0 + 0.1); u.add(at(cyl(0.004, 0.004, 0.06, '#9aa3b2', 4), 0, -0.03, 0)); u.add(at(cyl(0.012, 0.025, 0.14, ['#ff7a6b', '#ffd23f', '#9bd36b', '#7ad1ff'][i], 10), 0, -0.14, 0)); group.add(nc(u)); } }
  for (let i = 0; i < 3; i++) add(group, nc(at(cyl(0.05, 0.05, 0.13 + i * 0.03, ['#ffd23f', '#ffffff', '#9bd36b'][i], 16), -2.45 + i * 0.12, 0.945 + i * 0.015, -2.38)));
  add(group, nc(at(box(0.26, 0.17, 0.17, '#ff9db0', 0.04), -1.1, 0.985, -2.32)), nc(at(box(0.04, 0.012, 0.12, '#3b3b4f', 0.004), -1.14, 1.075, -2.32)), nc(at(box(0.04, 0.012, 0.12, '#3b3b4f', 0.004), -1.06, 1.075, -2.32)));
  add(group, nc(at(box(0.36, 0.02, 0.22, '#c9a36a', 0.01), -1.55, 0.91, -2.0)), nc(at(cyl(0.05, 0.04, 0.07, '#ff9f4a', 14), -2.0, 0.935, -2.38)));
  for (let i = 0; i < 5; i++) { const l = ball(0.03, '#58b865'); l.scale.set(0.5, 1.6, 0.5); l.position.set(-2.0 + sin(i * 1.2) * 0.04, 1.0 + (i % 2) * 0.03, -2.38 + cos(i * 1.2) * 0.04); l.rotation.z = sin(i) * 0.5; group.add(nc(l)); }
  { const f = cyl(0.015, 0.015, 0.2, '#c9ced6', 8, { metalness: 0.5, roughness: 0.25 }); f.position.set(-2.2, 1.0, -2.38); const sp = cyl(0.012, 0.012, 0.12, '#c9ced6', 8, { metalness: 0.5, roughness: 0.25 }); sp.rotation.x = PI / 2; sp.position.set(-2.2, 1.1, -2.31); group.add(nc(f), nc(sp)); }
  // curtains and rods at both windows
  const curtain = (x, z, ry, hex) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const rod = cyl(0.012, 0.012, 2.1, '#c98f5a', 8); rod.rotation.z = PI / 2; rod.position.set(0, 2.05, 0); g.add(rod); for (const s of [-1, 1]) { const c = box(0.42, 1.25, 0.07, hex, 0.03); c.position.set(s * 0.95, 1.4, 0.0); g.add(c); for (let k = -1; k <= 1; k++) g.add(at(box(0.012, 1.22, 0.075, '#ffffff', 0.004, { transparent: true, opacity: 0.35 }), s * 0.95 + k * 0.1, 1.4, 0)); const tie = box(0.45, 0.04, 0.09, '#ffd23f', 0.015); tie.position.set(s * 0.95, 1.2, 0); g.add(tie); } return nc(g); };
  group.add(curtain(R.x0 + 0.1, 0.9, PI / 2, '#ffd9c8'));
  group.add(curtain(R.x1 - 0.1, R.z0 + 1.8, -PI / 2, '#cfe9ff'));
  // living wall: three framed pictures above the sofa, a floating shelf with a plant and books
  const k = kit;
  { const a = k.frameArt(0.36, 0.28, 0, '#ff7a6b'); a.position.set(-0.55, 1.55, R.z0 + 0.03); group.add(a); const b = k.frameArt(0.3, 0.3, 1, '#ff7a6b'); b.position.set(0.0, 1.62, R.z0 + 0.03); group.add(b); const c = k.frameArt(0.26, 0.32, 2, '#ff7a6b'); c.position.set(0.5, 1.52, R.z0 + 0.03); group.add(c); }
  add(group, nc(at(box(1.0, 0.035, 0.18, '#e9d8bd', 0.01), 0.1, 1.15, R.z0 + 0.09)));
  for (let i = 0; i < 4; i++) add(group, nc(at(box(0.035, 0.15 + (i % 2) * 0.03, 0.12, ['#ff7a6b', '#7ad1ff', '#ffd23f', '#9bd36b'][i], 0.004), -0.2 + i * 0.04, 1.23 + (i % 2) * 0.015, R.z0 + 0.09)));
  add(group, nc(at(cyl(0.05, 0.04, 0.09, '#ff9f4a', 14), 0.45, 1.215, R.z0 + 0.09)));
  for (let i = 0; i < 4; i++) { const l = ball(0.05, '#58b865'); l.scale.set(0.5, 1.4, 0.5); l.position.set(0.45 + sin(i * 1.6) * 0.04, 1.31 + (i % 2) * 0.03, R.z0 + 0.09 + cos(i * 1.6) * 0.03); group.add(nc(l)); }
  // bunting across the living area
  { const n = 11; for (let i = 0; i < n; i++) { const u = i / (n - 1); const x = -1.4 + u * 3.6, y = 2.2 - 0.12 * sin(u * PI), z = -2.35; const tri = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 3), M(['#ff7a6b', '#ffd23f', '#9bd36b', '#7ad1ff', '#b79cff'][i % 5], { roughness: 0.8 })); tri.rotation.set(PI, 0, 0); tri.position.set(x, y - 0.1, z); tri.scale.z = 0.25; tri.userData.noCollide = true; group.add(tri); } const s = cyl(0.004, 0.004, 3.7, '#c9a36a', 4); s.rotation.z = PI / 2; s.position.set(0.4, 2.18, -2.35); group.add(nc(s)); }
  // hanging planter by the east window and a floor plant by the sofa
  { const g = new THREE.Group(); g.position.set(1.9, 0, -0.4); const cord = cyl(0.004, 0.004, 0.6, '#c9a36a', 4); cord.position.y = 2.1; const pot = cyl(0.1, 0.07, 0.12, '#ffd23f', 14); pot.position.y = 1.75; g.add(cord, pot); for (let i = 0; i < 7; i++) { const l = ball(0.05, '#58b865'); l.scale.set(0.4, 2.2, 0.4); l.position.set(sin(i * 0.9) * 0.08, 1.62 - (i % 3) * 0.08, cos(i * 0.9) * 0.08); l.rotation.z = sin(i * 0.9) * 0.5; g.add(l); } group.add(nc(g)); }
  // entrance: coat rail with two coats and a bag, shoe rack, welcome mat (south wall, left of the French doors)
  { const g = new THREE.Group(); g.position.set(-2.2, 0, R.z1 - 0.06); g.rotation.y = PI; g.add(at(box(0.9, 0.05, 0.05, '#c9a36a', 0.015), 0, 1.5, 0)); for (let i = 0; i < 4; i++) g.add(at(ball(0.03, '#8a5a3a'), -0.33 + i * 0.22, 1.5, 0.04)); g.add(at(box(0.3, 0.55, 0.07, '#ff7a6b', 0.04), -0.33, 1.2, 0.07)); g.add(at(box(0.3, 0.5, 0.07, '#7ad1ff', 0.04), 0.11, 1.22, 0.07)); g.add(at(box(0.2, 0.22, 0.08, '#ffd23f', 0.04), 0.33, 1.3, 0.07)); group.add(nc(g)); }
  { const g = new THREE.Group(); g.position.set(1.7, 0, R.z1 - 0.2); g.add(at(box(0.7, 0.04, 0.3, '#c9a36a', 0.012), 0, 0.2, 0), at(box(0.7, 0.04, 0.3, '#c9a36a', 0.012), 0, 0.02, 0)); for (const s of [-1, 1]) g.add(at(box(0.03, 0.2, 0.3, '#c9a36a', 0.008), s * 0.33, 0.1, 0)); for (let i = 0; i < 3; i++) { g.add(at(box(0.16, 0.07, 0.07, ['#ff7a6b', '#7ad1ff', '#ffd23f'][i], 0.025), -0.22 + i * 0.22, 0.255, 0)); g.add(at(box(0.1, 0.05, 0.06, ['#ffd23f', '#9bd36b', '#ff9db0'][i], 0.02), -0.22 + i * 0.22, 0.065, 0)); } group.add(nc(g)); }
  add(group, nc(at(box(0.9, 0.02, 0.5, '#9bd36b', 0.01), 0, 0.03, R.z1 + 0.5)));
  // soft round rug in the bed nook and a floor cushion
  { const r = cyl(0.8, 0.8, 0.012, '#fff1b8', 40); r.position.set(3.2, 0.007, 0.55); r.receiveShadow = true; group.add(nc(r)); const r2 = cyl(0.55, 0.55, 0.013, '#ffd9c8', 40); r2.position.set(3.2, 0.008, 0.55); group.add(nc(r2)); add(group, nc(at(box(0.5, 0.1, 0.5, '#b79cff', 0.05), 2.35, 0.06, 0.8))); }
  // kitchen floor rug in front of the counter, and a wall clock is already on the back wall
  { const r = cyl(0.55, 0.55, 0.012, '#ffd23f', 36); r.scale.set(1.7, 1, 0.8); r.position.set(-2.1, 0.01, -1.55); r.receiveShadow = true; group.add(nc(r)); const r2 = cyl(0.42, 0.42, 0.013, '#ffffff', 36); r2.scale.set(1.7, 1, 0.8); r2.position.set(-2.1, 0.011, -1.55); group.add(nc(r2)); }
}
