// Episode 54 "My Little Home" v4 (11 Dec 2026, user: "not even close to 10% of the Christmas films"): textured walls with wainscot and crown,
// plank floor, ceiling beams, window seat, floor lamp, big plant, rainbow over the bed. Visual only; everything is noCollide.
import * as THREE from 'three';

const { PI, sin, cos, min, max } = Math;
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

/** one tile of wall: 0.766 m wide x 2.45 m high; wainscot below 0.95 m, chair rail, baseboard, crown, wallpaper above */
function wallTile(tex, kind) {
  const P = { cream: { paper: '#f6efe2', ink: '#eadfca', wain: '#e7dcc6', rail: '#fffaf0', line: '#d3c5a8' }, peach: { paper: '#f9e2d6', ink: '#fff6ee', wain: '#f1cdbd', rail: '#fff6ee', line: '#d9aa97' }, mint: { paper: '#d9f1e7', ink: '#f4fffb', wain: '#bfe6d8', rail: '#fbfffd', line: '#8fc4b2' } }[kind];
  return tex(320, 1024, (g, W, H) => {
    const r = rnd(kind.length * 977 + 11); const px = H / 2.45;
    g.fillStyle = P.paper; g.fillRect(0, 0, W, H);
    if (kind === 'cream') { g.fillStyle = P.ink; for (let y = 0; y < 14; y++) for (let x = 0; x < 5; x++) { const cx = x * 64 + (y % 2) * 32 + 16, cy = 50 + y * 36; g.beginPath(); g.moveTo(cx, cy - 8); g.lineTo(cx + 6, cy); g.lineTo(cx, cy + 8); g.lineTo(cx - 6, cy); g.fill(); } }
    if (kind === 'peach') { for (let i = 0; i < 26; i++) { const cx = r() * W, cy = 40 + r() * 600, s = 5 + r() * 5; g.fillStyle = P.ink; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * PI / 5 - PI / 2, rr = k % 2 ? s * 0.45 : s; g.lineTo(cx + cos(a) * rr, cy + sin(a) * rr); } g.fill(); } }
    if (kind === 'mint') { g.fillStyle = P.ink; for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(x * 56 + (y % 2) * 28 + 14, 40 + y * 34, 4, 0, 7); g.fill(); } }
    const yRail = H - 0.95 * px, yBase = H - 0.11 * px;
    g.fillStyle = P.wain; g.fillRect(0, yRail, W, H - yRail);
    for (let x = 0; x < W; x += 32) { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x, yRail + 14, 3, yBase - yRail - 14); g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(x + 3, yRail + 14, 2, yBase - yRail - 14); }
    g.fillStyle = P.rail; g.fillRect(0, yRail - 9, W, 22); g.fillStyle = 'rgba(0,0,0,0.20)'; g.fillRect(0, yRail + 13, W, 5); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(0, yRail - 9, W, 3);
    g.fillStyle = P.rail; g.fillRect(0, yBase, W, H - yBase); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, yBase, W, 4);
    g.fillStyle = P.rail; g.fillRect(0, 0, W, 34); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 34, W, 7); g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(0, 41, W, 12);
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '120,90,60'},${0.03 * r()})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 8); }
  });
}

/** oak planks running east-west with staggered joints, knots, grain; one tile = 2.3 m x 2.08 m (see floorTex.repeat in Home54Set) */
export function plankTex(tex) {
  return tex(1024, 1024, (g, W, H) => {
    const r = rnd(4242); const rows = 12, rh = H / rows;
    const tones = ['#dcc4a0', '#d3b891', '#e0cba9', '#cfb48a', '#d8bd98'];
    for (let i = 0; i < rows; i++) {
      let x = -r() * 300;
      while (x < W) {
        const len = 360 + r() * 300; g.fillStyle = tones[(r() * tones.length) | 0]; g.fillRect(x, i * rh, len, rh);
        for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${r() > 0.5 ? '255,245,225' : '90,60,30'},${0.05 + 0.10 * r()})`; g.lineWidth = 0.6 + r() * 1.2; const yy = i * rh + 4 + r() * (rh - 8); g.beginPath(); g.moveTo(x + 4, yy); g.bezierCurveTo(x + len * 0.3, yy + (r() - 0.5) * 5, x + len * 0.7, yy + (r() - 0.5) * 5, x + len - 4, yy + (r() - 0.5) * 3); g.stroke(); }
        if (r() > 0.6) { const kx = x + 40 + r() * (len - 80), ky = i * rh + rh * (0.3 + 0.4 * r()); g.strokeStyle = 'rgba(90,60,30,0.35)'; for (let q = 1; q < 4; q++) { g.lineWidth = 1; g.beginPath(); g.ellipse(kx, ky, 3 + q * 3.2, 1.6 + q * 1.4, 0, 0, 7); g.stroke(); } }
        g.fillStyle = 'rgba(60,40,20,0.55)'; g.fillRect(x, i * rh, 2.5, rh); x += len;
      }
      g.fillStyle = 'rgba(60,40,20,0.45)'; g.fillRect(0, i * rh, W, 2.5); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, i * rh + 2.5, W, 1.5);
    }
  });
}

export function dressWalls(M, box, cyl, ball, at, add, tex, group, R, W, floor_, ceil) {
  const nc = (o) => { o.traverse((c) => { if (c.isMesh) c.userData.noCollide = true; }); return o; };
  const cache = {};
  const skin = (mesh, w, kind, tint = '#ffffff') => {
    const base = cache[kind] ||= wallTile(tex, kind);
    const t = base.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(w / 0.766, 1);
    mesh.material = new THREE.MeshStandardMaterial({ map: t, color: tint, roughness: 0.92, side: THREE.FrontSide });
  };
  skin(W.back, 9.2, 'cream'); skin(W.backPeach, 2.6, 'peach'); skin(W.backMint, 2.6, 'mint');
  skin(W.west, 5, 'mint'); skin(W.east, 5, 'peach'); skin(W.sL, 3.75, 'cream'); skin(W.sR, 3.75, 'cream');
  // the planks
  const pt = plankTex(tex); pt.wrapS = pt.wrapT = THREE.RepeatWrapping; pt.repeat.set(4, 2.4); floor_.material = new THREE.MeshStandardMaterial({ map: pt, roughness: 0.62, metalness: 0.0 });
  // ceiling beams (white-washed) across the living zone
  for (const x of [-1.9, 0.3, 2.5]) add(group, nc(at(box(0.15, 0.13, 4.96, '#8a5a38', 0.02), x, R.h - 0.065, 0)));
  // window seat under the west window (plush bunny, two cushions)
  { const g = new THREE.Group(); g.position.set(R.x0 + 0.26, 0, 1.65);
    g.add(at(box(0.46, 0.34, 1.5, '#f4ecde', 0.03), 0, 0.17, 0)); g.add(at(box(0.5, 0.07, 1.54, '#ffffff', 0.03), 0, 0.37, 0));
    g.add(at(box(0.40, 0.08, 1.40, '#ffd9cc', 0.04), 0.01, 0.44, 0));
    for (const [z, hex, ry] of [[-0.45, '#ff9b8a', 0.2], [0.25, '#9fd8f2', -0.15]]) { const c = box(0.22, 0.2, 0.08, hex, 0.04); c.position.set(-0.12, 0.58, z); c.rotation.set(0, ry, -0.25); g.add(c); }
    const b = ball(0.09, '#ffffff'); b.position.set(0.0, 0.58, 0.55); b.scale.set(1, 1.1, 1); g.add(b); const h = ball(0.065, '#ffffff'); h.position.set(0.0, 0.7, 0.55); g.add(h);
    for (const s of [-1, 1]) { const e = ball(0.02, '#ffffff'); e.scale.set(0.7, 2.6, 0.7); e.position.set(s * 0.03, 0.78, 0.55); g.add(e); }
    add(group, nc(g)); }
  // a floor lamp with a warm shade beside the sofa
  { const g = new THREE.Group(); g.position.set(1.28, 0, -2.25); g.add(at(cyl(0.14, 0.16, 0.03, '#b98a5a', 18), 0, 0.015, 0)); g.add(at(cyl(0.012, 0.012, 1.45, '#b98a5a', 8), 0, 0.75, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.25, 0.3, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#fff0c8', emissive: '#ffe2a0', emissiveIntensity: 0.55, side: THREE.DoubleSide, roughness: 0.9 })), 0, 1.58, 0)); add(group, nc(g)); }
  // a big leafy floor plant, south-east corner
  { const g = new THREE.Group(); g.position.set(R.x1 - 0.35, 0, R.z1 - 0.4); g.add(at(cyl(0.2, 0.15, 0.36, '#ff9b8a', 20), 0, 0.18, 0));
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; const l = ball(0.15, ['#6fbf5a', '#7fcf6a', '#5aae4f'][i % 3]); l.scale.set(0.5, 1.6, 0.14); l.position.set(cos(a) * 0.14, 0.78 + (i % 3) * 0.14, sin(a) * 0.14); l.rotation.set(sin(a) * 0.5, 0, -cos(a) * 0.5); g.add(l); }
    add(group, nc(g)); }
  // a rainbow and clouds over the bed
  { const g = new THREE.Group(); g.position.set(R.x1 - 0.03, 1.72, -1.3); g.rotation.y = -PI / 2;
    ['#ff7a6b', '#ffd23f', '#9bd36b', '#7ad1ff'].forEach((hex, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.5 - i * 0.075, 0.035, 8, 28, PI), new THREE.MeshStandardMaterial({ color: hex, roughness: 0.7 })); g.add(m); });
    for (const x of [-0.5, 0.5]) { const c = new THREE.Group(); c.position.set(x, -0.02, 0); for (const [dx, dy, r] of [[-0.07, 0, 0.07], [0, 0.04, 0.09], [0.08, 0, 0.07]]) { const b = ball(r, '#ffffff'); b.position.set(dx, dy, 0); b.scale.z = 0.5; c.add(b); } g.add(c); }
    add(group, nc(g)); }
}
