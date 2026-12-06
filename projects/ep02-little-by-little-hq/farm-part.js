// ---------- Version 7: the Nordic farmhouse (red cottage on a snowy night). Same coordinates as the V6 room, so the story and cameras carry over ----------
const PAL = { panel: '#A7BCC4', lime: '#EFE6D6', pine: '#DCC8A6', beam: '#C89B62', lingon: '#B5303B', cobalt: '#3D5A9E', brass: '#C9A04A', rose: '#E79AAE', cream: '#EFE3CC', settle: '#7F98A3' };
const smooth5 = (x) => { const c = min(1, max(0, x)); return c * c * c * (c * (c * 6 - 15) + 10); };
const keyed = (t, keys) => { let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[min(i + 1, keys.length - 1)]; return a[1] + (b[1] - a[1]) * smooth5((t - a[0]) / max(1e-4, b[0] - a[0])); };

function boardsTex() {
  return canvasTex('f-boards', 1024, 1024, (c, w) => {
    c.fillStyle = '#D9C3A0'; c.fillRect(0, 0, w, w); const n = 8; const bh = w / n;
    for (let r = 0; r < n; r++) { const shade = 0.9 + 0.2 * rnd(r, 4); c.fillStyle = `rgb(${Math.round(222 * shade)},${Math.round(200 * shade)},${Math.round(162 * shade)})`; c.fillRect(0, r * bh + 2, w, bh - 3);
      for (let k = 0; k < 90; k++) { c.strokeStyle = `rgba(120,86,48,${0.05 + 0.08 * rnd(r * 90 + k, 5)})`; c.lineWidth = 1 + rnd(k, r) * 1.5; const y = r * bh + 6 + rnd(k, r + 9) * (bh - 12); c.beginPath(); c.moveTo(rnd(k, 3) * w, y); c.lineTo(rnd(k, 3) * w + 120 + 260 * rnd(k, 6), y + (rnd(k, 8) - 0.5) * 6); c.stroke(); }
      const j = (r * 337) % w; c.fillStyle = 'rgba(70,46,26,0.55)'; c.fillRect(j, r * bh + 1, 3, bh - 1); }
    c.fillStyle = 'rgba(60,40,22,0.6)'; for (let r = 0; r <= n; r++) c.fillRect(0, r * bh - 1, w, 3);
  });
}
function panelTex() {
  return canvasTex('f-panel', 512, 512, (c, w) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w); const n = 6; const bw = w / n;
    for (let i = 0; i < n; i++) { const v = 0.94 + 0.06 * rnd(i, 2); c.fillStyle = `rgb(${Math.round(255 * v)},${Math.round(255 * v)},${Math.round(255 * v)})`; c.fillRect(i * bw + 3, 0, bw - 6, w); c.fillStyle = 'rgba(40,60,70,0.35)'; c.fillRect(i * bw - 1, 0, 3, w); c.fillStyle = 'rgba(40,60,70,0.12)'; c.fillRect(i * bw + 5, 0, 2, w);
      for (let k = 0; k < 40; k++) { c.fillStyle = 'rgba(80,100,110,0.05)'; c.fillRect(i * bw + 6 + rnd(k, i) * (bw - 12), rnd(k, i + 5) * w, 1.5, 30 + 80 * rnd(k, 3)); } } });
}
function limeTex() { return canvasTex('f-lime', 512, 512, (c, w) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { const v = 238 + Math.round(rnd(i, 1) * 17); c.fillStyle = `rgba(${v},${v - 6},${v - 18},0.35)`; const s = 2 + rnd(i, 5) * 9; c.fillRect(rnd(i, 2) * w, rnd(i, 3) * w, s, s * (0.5 + rnd(i, 7))); } }); }
function gingham(c1 = '#C9303A') { return canvasTex('f-gingham' + c1, 256, 256, (c, w) => { c.fillStyle = '#F6F1E7'; c.fillRect(0, 0, w, w); c.fillStyle = c1 + 'AA'; for (let i = 0; i < 8; i++) { c.fillRect(i * 32, 0, 16, w); c.fillRect(0, i * 32, w, 16); } }); }
function ragRugTex() {
  return canvasTex('f-rag', 1024, 1024, (c, w) => {
    const cols = [PAL.rose, PAL.cream, PAL.lingon, PAL.cream, PAL.rose, '#F6D3DB']; const rings = 22;
    for (let i = rings; i > 0; i--) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.arc(w / 2, w / 2, (i / rings) * w / 2, 0, 7); c.fill(); }
    for (let i = 0; i < 70000; i++) { const x = rnd(i, 1) * w, y = rnd(i, 2) * w; const a = Math.atan2(y - w / 2, x - w / 2) + 1.57; c.strokeStyle = `rgba(${rnd(i, 3) > 0.5 ? '255,244,238' : '110,30,50'},0.13)`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + cos(a) * 8, y + sin(a) * 8); c.stroke(); }
  });
}
function tileTex() {
  return canvasTex('f-tile', 512, 512, (c, w) => {
    c.fillStyle = '#F4F1EA'; c.fillRect(0, 0, w, w); const n = 8; const s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const cx = x * s + s / 2, cy = y * s + s / 2; c.strokeStyle = '#D9D4C8'; c.lineWidth = 2; c.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2);
      c.fillStyle = PAL.cobalt; for (let p = 0; p < 4; p++) { const a = p * PI / 2 + PI / 4; c.beginPath(); c.ellipse(cx + cos(a) * s * 0.2, cy + sin(a) * s * 0.2, s * 0.13, s * 0.07, a, 0, 7); c.fill(); } c.beginPath(); c.arc(cx, cy, s * 0.07, 0, 7); c.fill();
      c.fillStyle = PAL.cobalt + '88'; for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.fillRect(x * s + (dx > 0 ? s - 7 : 3), y * s + (dy > 0 ? s - 7 : 3), 4, 4); }
  });
}
function heartMesh(size, m) { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.7, 0.05, -0.45, 0.55, 0, 0.25); s.bezierCurveTo(0.45, 0.55, 0.7, 0.05, 0, -0.5); const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false }); g.scale(size, size, 1); return mesh(g, m); }

/** A wall along x or z made of boxes with holes (window and door openings), panelled below 0.95 m and limewashed above. */
function holeWall(g, along, fixed, U0, U1, H, holes, out, thick = 0.2) {
  const pm = std('#ffffff', { map: panelTex().clone(), color: PAL.panel, roughness: 0.62 }); const lm = std('#ffffff', { map: limeTex(), color: PAL.lime, roughness: 0.92 }); const RAIL = 0.95;
  const piece = (u0, u1, v0, v1) => { if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3) return; for (const [a, b, m] of [[v0, min(v1, RAIL), pm], [max(v0, RAIL), v1, lm]]) { if (b - a < 1e-3) continue;
    const du = u1 - u0, dv = b - a; const o = along === 'x' ? new THREE.Mesh(new THREE.BoxGeometry(du, dv, thick), m) : new THREE.Mesh(new THREE.BoxGeometry(thick, dv, du), m); o.receiveShadow = true;
    const u = (u0 + u1) / 2, v = (a + b) / 2, f = fixed + out * thick / 2; o.position.set(along === 'x' ? u : f, v, along === 'x' ? f : u); g.add(o); } };
  const cuts = [...new Set([U0, U1, ...holes.flatMap((h) => [h.u0, h.u1])])].sort((p, q) => p - q);
  for (let i = 0; i + 1 < cuts.length; i++) { const a = cuts[i], b = cuts[i + 1]; const hs = holes.filter((h) => h.u0 <= a + 1e-6 && h.u1 >= b - 1e-6).sort((p, q) => p.v0 - q.v0); let v = 0; for (const h of hs) { piece(a, b, v, h.v0); v = h.v1; } piece(a, b, v, H); }
}
/** A window: frame, bars and a clear pane, set in a wall opening. */
function windowFrame(g, along, fixed, out, uc, vc, w, h, cols, rows, thick = 0.2) {
  const white = std('#F2EEE4', { roughness: 0.55 }); const glass = new THREE.MeshPhysicalMaterial({ color: '#D8E6F0', transparent: true, opacity: 0.05, roughness: 0.04, depthWrite: false, side: THREE.DoubleSide });
  const f = fixed + out * thick * 0.5; const put = (bw, bh, bd, u, v, d = 0) => { const o = at(box(bw, bh, bd, white, 0.004), 0, 0, 0); quiet(o); const ff = f + d; o.position.set(along === 'x' ? u : ff, v, along === 'x' ? ff : u); if (along === 'z') o.rotation.y = 0; g.add(o); return o; };
  const T = 0.05; const dim = (a, b) => (along === 'x' ? [a, b, 0.045] : [0.045, b, a]);
  for (const [a, b, u, v] of [[w + 2 * T, T, uc, vc + h / 2 + T / 2], [w + 2 * T, T, uc, vc - h / 2 - T / 2], [T, h, uc - w / 2 - T / 2, vc], [T, h, uc + w / 2 + T / 2, vc]]) put(...dim(a, b), u, v);
  for (let i = 1; i < cols; i++) put(...dim(0.035, h), uc - w / 2 + (w * i) / cols, vc); for (let j = 1; j < rows; j++) put(...dim(w, 0.035), uc, vc - h / 2 + (h * j) / rows);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass); pane.renderOrder = 5; pane.position.set(along === 'x' ? uc : f, vc, along === 'x' ? f : uc); if (along === 'z') pane.rotation.y = PI / 2; g.add(pane);
  const sill = at(box(along === 'x' ? w + 0.16 : 0.28, 0.05, along === 'x' ? 0.28 : w + 0.16, white, 0.01), 0, 0, 0); sill.position.set(along === 'x' ? uc : fixed - out * 0.05, vc - h / 2 - 0.05, along === 'x' ? fixed - out * 0.05 : uc); quiet(sill); g.add(sill);
}

function nordicStove(parts) {
  const g = new THREE.Group(); const tile = std('#ffffff', { map: tileTex().clone(), roughness: 0.15, metalness: 0.02 }); tile.map.repeat.set(3, 5); tile.map.needsUpdate = true; const brass = gloss(PAL.brass, { metalness: 0.9, roughness: 0.3, clearcoat: 0 });
  const body = cyl(0.37, 0.4, 1.9, tile, 40); body.position.y = 1.0; g.add(body); g.add(at(cyl(0.43, 0.43, 0.1, tile, 40), 0, 0.05, 0), at(cyl(0.41, 0.41, 0.06, brass, 40), 0, 1.96, 0), at(torus(0.4, 0.02, brass), 0, 1.0, 0).rotateX(PI / 2));
  g.children.at(-1).position.y = 1.5; const cap = at(cyl(0.14, 0.2, 0.18, tile, 24), 0, 2.07, 0); g.add(cap);
  const door = new THREE.Group(); door.position.set(-0.12, 0.35, 0.37); g.add(door); door.add(at(box(0.24, 0.22, 0.025, brass, 0.01), 0.12, 0.11, 0)); door.add(at(ball(0.012, brass), 0.2, 0.11, 0.02)); parts.stoveDoor = door;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.13), new THREE.MeshBasicMaterial({ color: '#FF9A3C', toneMapped: false })); win.position.set(0.12, 0.11, 0.015); door.add(win);
  const hh = halo('#FF9A3C', 0.9, 0.0); hh.position.set(0, 0.5, 0.55); g.add(hh); g.userData.halo = hh; g.userData.win = win; g.add(shade(1.2, 1.2));
  return g;
}
function farmCradle() {
  const g = new THREE.Group(); const red = std(PAL.lingon, { roughness: 0.5 }); const dark = std('#8E2430', { roughness: 0.55 }); const white = velvet('#FFF6EA'); const cream = velvet(PAL.cream); const heartM = std('#FFF6EA', { roughness: 0.5 });
  for (const z of [-0.27, 0.27]) { const rocker = at(torus(0.62, 0.028, dark, 1.1), 0, 0.645, z); rocker.rotation.z = -PI / 2 - 0.55; g.add(rocker); for (const x of [-0.28, 0.28]) g.add(at(cyl(0.022, 0.022, 0.26, dark, 12), x, 0.17, z)); }
  g.add(at(box(0.7, 0.06, 0.6, red, 0.02), 0, 0.26, 0)); g.add(at(box(0.64, 0.08, 0.54, white, 0.035), 0, 0.31, 0));
  for (const s of [-1, 1]) { g.add(at(box(0.04, 0.3, 0.62, red, 0.015), s * 0.35, 0.42, 0)); g.add(at(box(0.05, 0.045, 0.64, dark, 0.02), s * 0.35, 0.58, 0)); }
  g.add(at(box(0.74, 0.46, 0.04, red, 0.015), 0, 0.5, -0.29)); g.add(at(box(0.78, 0.06, 0.06, dark, 0.025), 0, 0.74, -0.29)); const h1 = at(heartMesh(0.13, heartM), 0, 0.5, -0.32); h1.rotation.y = PI; g.add(quiet(h1));
  g.add(at(box(0.68, 0.075, 0.04, red, 0.018), 0, 0.325, 0.29));
  for (const s of [-1, 1]) { const hs = at(heartMesh(0.1, heartM), 0, 0.43, 0); hs.rotation.y = s * PI / 2; hs.position.x = s * 0.372; g.add(quiet(hs)); }
  const pillow = at(box(0.42, 0.2, 0.09, cream, 0.045), 0, 0.46, -0.22); pillow.rotation.x = -0.18; g.add(pillow);
  g.add(at(starMesh(0.045, 0.012, gloss('#F5C542', { metalness: 0.6 })), 0, 0.76, -0.31));
  for (const x of [-0.35, 0.35]) for (const z of [-0.3, 0.3]) g.add(at(ball(0.034, dark), x, 0.64, z));
  for (let i = 0; i < 6; i++) g.add(at(box(0.095, 0.022, 0.14, velvet([PAL.rose, '#FFE3A0', '#BFD3E6'][i % 3]), 0.01), -0.24 + i * 0.096, 0.36, 0.2));
  g.add(shade(1.0, 0.85)); g.position.set(CRADLE.x, 0, CRADLE.z); g.rotation.y = CRADLE.ry; return g;
}
function ragRug() {
  const tex = ragRugTex(); const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: tex, bumpMap: tex, bumpScale: 2.6, roughness: 1, sheen: 0.5, sheenColor: col('#ffd6e6'), sheenRoughness: 0.9 }); const R = 1.38;
  const top = mesh(new THREE.CircleGeometry(R, 96), m); top.rotation.x = -PI / 2; top.position.y = 0.011; top.castShadow = false;
  const g = new THREE.Group(); g.add(top); const edge = at(torus(R, 0.016, velvet(PAL.lingon)), 0, 0.007, 0); edge.rotation.x = PI / 2; g.add(quiet(edge)); g.position.set(0.12, 0, 0.05); g.scale.set(1.18, 1, 0.82); return g;
}
function gingham_settle() {
  const g = new THREE.Group(); const W = SOFA.w; const paint = std(PAL.settle, { roughness: 0.5 }); const dk = std('#667F8A', { roughness: 0.55 }); const gm = std('#ffffff', { map: gingham().clone(), roughness: 0.95 }); gm.map.repeat.set(4, 2); gm.map.needsUpdate = true; const red = velvet('#C9303A');
  g.add(at(box(W + 0.08, 0.2, 0.62, paint, 0.03), 0, 0.2, 0.2));
  for (let i = 0; i < 3; i++) g.add(at(box(W / 3 - 0.03, 0.12, 0.56, gm, 0.05), -W / 3 + i * (W / 3), SOFA.seat - 0.06, 0.24));
  g.add(at(box(W + 0.08, 0.7, 0.07, paint, 0.025), 0, 0.5, -0.28)); g.add(at(box(W + 0.14, 0.07, 0.1, dk, 0.025), 0, 0.88, -0.28)); for (let i = -2; i <= 2; i++) g.add(at(box(0.05, 0.62, 0.03, dk, 0.01), i * 0.5, 0.5, -0.23));
  for (const s of [-1, 1]) { g.add(at(box(0.07, 0.4, 0.66, paint, 0.025), s * (W / 2 + 0.04), 0.4, 0.2)); g.add(at(box(0.12, 0.05, 0.7, dk, 0.02), s * (W / 2 + 0.04), 0.62, 0.2)); }
  for (const x of [-W / 2, W / 2]) for (const z of [-0.22, 0.5]) g.add(at(cyl(0.035, 0.028, 0.12, dk, 12), x, 0.06, z));
  const pil = at(box(0.36, 0.34, 0.12, red, 0.06), W / 2 - 0.3, 0.64, 0.05); pil.rotation.set(-0.18, -0.25, 0.1); g.add(pil);
  g.add(shade(W + 0.9, 1.5)); g.position.set(SOFA.x, 0, SOFA.z); g.rotation.y = SOFA.ry; return g;
}
function treeBox() {
  const g = new THREE.Group(); const red = std(PAL.lingon, { roughness: 0.5 }); const dark = std('#8E2430', { roughness: 0.6 }); const cream = std(PAL.cream, { roughness: 0.6 });
  for (const x of [-0.19, 0.19]) for (const z of [-0.15, 0.15]) g.add(at(cyl(0.022, 0.018, TABLE.top - 0.08, dark, 10), x, (TABLE.top - 0.08) / 2, z));
  g.add(at(box(0.5, 0.03, 0.4, red, 0.008), 0, TABLE.top - 0.075, 0));
  for (const [w, d, x, z] of [[0.5, 0.03, 0, 0.185], [0.5, 0.03, 0, -0.185], [0.03, 0.4, 0.235, 0], [0.03, 0.4, -0.235, 0]]) for (const y of [0, 0.05]) g.add(at(box(w, 0.04, d, y ? cream : red, 0.006), x, TABLE.top - 0.04 + y, z));
  for (let i = 0; i < 11; i++) { const a = i * 2.39996, r = 0.02 + 0.14 * ((i * 5) % 11) / 11; g.add(at(ball(0.03 + 0.005 * rnd(i, 31), gloss(['#C8142F', '#E4B23C', '#1670E0', '#FFF1DE', '#2FA566'][i % 5])), cos(a) * r, TABLE.top - 0.02, sin(a) * r * 0.75)); }
  const star = halo('#FFE49A', 0.28, 0.7); star.position.set(0.05, TABLE.top + 0.02, 0); g.add(star); g.userData.glint = star;
  g.position.set(TABLE.x, 0, TABLE.z); return g;
}
function dresserAndClock(g, update) {
  const paint = std(PAL.settle, { roughness: 0.5 }); const dk = std('#667F8A'); const z1 = HOUSE.z1;
  const d = new THREE.Group(); d.add(at(box(1.5, 0.82, 0.42, paint, 0.02), 0, 0.46, 0), at(box(1.56, 0.05, 0.46, dk, 0.015), 0, 0.9, 0)); for (const x of [-0.5, 0, 0.5]) { d.add(at(box(0.44, 0.34, 0.015, dk, 0.01), x, 0.56, 0.215)); d.add(at(ball(0.018, gloss(PAL.brass, { metalness: 0.9 })), x, 0.56, 0.235)); }
  for (const x of [-0.6, 0.6]) d.add(at(cyl(0.03, 0.025, 0.08, dk, 10), x, 0.04, 0.16));
  d.position.set(0.4, 0, z1 - 0.23); g.add(d);
  // plates on the wall
  for (let i = 0; i < 7; i++) { const p = cyl(0.12, 0.12, 0.012, std(i % 2 ? '#F4F1EA' : '#FFFFFF', { roughness: 0.2 }), 28); p.rotation.x = PI / 2; p.position.set(-0.15 + i * 0.26 - 0.1, 1.5 + (i % 2) * 0.28, z1 - 0.03); g.add(quiet(p)); const r = cyl(0.075, 0.075, 0.014, std(PAL.cobalt, { roughness: 0.25 }), 28); r.rotation.x = PI / 2; r.position.copy(p.position); r.position.z -= 0.002; g.add(quiet(r)); }
  const wr = at(torus(0.22, 0.05, std('#1F6E43')), 0.4, 2.0, z1 - 0.04); g.add(quiet(wr)); g.add(quiet(at(box(0.18, 0.08, 0.03, velvet(PAL.lingon), 0.02), 0.4, 1.78, z1 - 0.04)));
  // mora clock
  const c = new THREE.Group(); c.add(at(box(0.3, 1.7, 0.2, std('#B5303B', { roughness: 0.5 }), 0.02), 0, 0.88, 0), at(box(0.34, 0.1, 0.24, dk, 0.02), 0, 1.78, 0)); const face = new THREE.Mesh(new THREE.CircleGeometry(0.11, 32), new THREE.MeshStandardMaterial({ color: '#FFF6EA' })); face.position.set(0, 1.45, -0.101); face.rotation.y = PI; c.add(face);
  const pend = at(cyl(0.03, 0.03, 0.01, gloss(PAL.brass, { metalness: 0.9 }), 20), 0, 0.8, -0.102); pend.rotation.x = PI / 2; c.add(pend); update.push((t) => { pend.position.x = 0.07 * sin(t * PI); });
  c.position.set(2.35, 0, z1 - 0.12); c.rotation.y = PI; g.add(c);
}
function pendant(g, update) {
  const L = new THREE.PointLight('#FFD9A0', 0, 6, 1.5); L.position.set(0.12, 1.85, 0.05); g.add(L);
  const shadeM = new THREE.MeshStandardMaterial({ color: '#FFF1D8', emissive: '#FFC27A', emissiveIntensity: 0.6, side: THREE.DoubleSide });
  g.add(at(mesh(new THREE.ConeGeometry(0.22, 0.2, 32, 1, true), shadeM), 0.12, 1.95, 0.05), quiet(at(cyl(0.004, 0.004, 0.45, std('#2A2A2A'), 6), 0.12, 2.3, 0.05)));
  const h = halo('#FFC978', 0.9, 0.0); h.position.set(0.12, 1.88, 0.05); g.add(h);
  update.push((t) => { const k = keyed(t, [[0, 0.55], [22.4, 0.6], [27.52, 0.9], [63.7, 0.9], [67.5, 0.75], [100.5, 0.8], [113, 1], [147.6, 1]]); L.intensity = 2.2 * k; shadeM.emissiveIntensity = 0.25 + 0.7 * k; h.material.opacity = 0.22 * k; });
}
function windowWorld(parts, update) {
  const g = new THREE.Group(); const gl = new THREE.Group(); g.add(gl);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: '#B9C6E4', roughness: 1 })); ground.rotation.x = -PI / 2; ground.position.set(0, -0.06, -20); ground.receiveShadow = false; gl.add(ground);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, toneMapped: false, map: canvasTex('f-sky', 16, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0B1534'); gr.addColorStop(0.5, '#1B2D5E'); gr.addColorStop(0.9, '#3A4F86'); gr.addColorStop(1, '#5B6E9E'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }) })); gl.add(sky);
  const fir = (x, z, s) => { const f = new THREE.Group(); for (let i = 0; i < 4; i++) { f.add(at(mesh(new THREE.ConeGeometry(1.1 * s * (1 - i * 0.2), 1.6 * s, 10), std('#14402A', { roughness: 1 })), 0, (0.9 + i * 0.95) * s, 0)); f.add(at(mesh(new THREE.ConeGeometry(0.8 * s * (1 - i * 0.2), 0.7 * s, 10), std('#F4F7FF', { roughness: 1 })), 0, (1.35 + i * 0.95) * s, 0)); } f.position.set(x, -0.06, z); quiet(f); gl.add(f); };
  for (const [x, z, s] of [[-4, -8, 1.4], [-1, -11, 1.8], [3, -9, 1.2], [6, -13, 2], [-7, -14, 1.9], [-9, -4, 1.5], [-12, 1, 1.8], [-8, 5, 1.3], [9, -6, 1.6], [-14, -9, 2.2]]) fir(x, z, s);
  const barn = new THREE.Group(); barn.add(at(box(5, 2.4, 3.4, std('#9E2B25', { roughness: 0.8 }), 0.02), 0, 1.2, 0), at(mesh(new THREE.ConeGeometry(3.2, 1.4, 4), std('#F2F5FF', { roughness: 1 })), 0, 3.0, 0)); barn.children.at(-1).rotation.y = PI / 4; barn.children.at(-1).scale.set(1.15, 1, 0.78);
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), new THREE.MeshBasicMaterial({ color: '#FFC46A', toneMapped: false })); bw.position.set(0.6, 1.5, 1.72); barn.add(bw); barn.position.set(-11, -0.06, -17); barn.rotation.y = 0.35; quiet(barn); gl.add(barn);
  for (let i = 0; i < 22; i++) gl.add(quiet(at(box(0.08, 0.9, 0.06, std('#C9B79A'), 0.01), -6 + i * 0.9, 0.4, -5.5)));
  gl.add(quiet(at(box(20, 0.06, 0.05, std('#C9B79A'), 0.01), 3.4, 0.7, -5.5)));
  // moon, stars, clouds (open on "sky")
  const moon = halo('#E6EEFF', 5, 0); moon.position.set(0, 34, -52); gl.add(moon); const disc = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), new THREE.MeshBasicMaterial({ color: '#F4F8FF', toneMapped: false, transparent: true, opacity: 0, fog: false })); disc.position.set(0, 34, -51.5); disc.lookAt(0, 1, 0); gl.add(disc);
  const sp = []; for (let i = 0; i < 90; i++) { const a = rnd(i, 1) * PI * 2, e = 0.12 + rnd(i, 2) * 0.9; sp.push(sin(a) * cos(e) * 60, sin(e) * 60, -Math.abs(cos(a)) * cos(e) * 60 - 8); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#FFFFFF', size: 0.7, sizeAttenuation: false, transparent: true, opacity: 0, toneMapped: false, fog: false })); gl.add(stars);
  const cloudTex = canvasTex('f-cloud', 512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const r = 18 + rnd(i, 2) * 46; const x = rnd(i, 1) * w, y = rnd(i, 3) * h; const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(120,134,170,0.55)'); gr.addColorStop(1, 'rgba(120,134,170,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(62, 32, 16, 0, PI * 2, 0, PI / 2), new THREE.MeshBasicMaterial({ map: cloudTex, side: THREE.BackSide, transparent: true, opacity: 0.95, depthWrite: false, fog: false, toneMapped: false })); clouds.renderOrder = 2; gl.add(clouds);
  // snow falling outside only
  const N = 3200; const pos = new Float32Array(N * 3); const seed = []; for (let i = 0; i < N; i++) seed.push([rnd(i, 1) * 26 - 15, rnd(i, 2) * 12, rnd(i, 3) * 26 - 21, 0.5 + rnd(i, 4) * 0.7]);
  const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const snow = new THREE.Points(sgeo, new THREE.PointsMaterial({ color: '#FFFFFF', size: 3.2, sizeAttenuation: false, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false })); snow.frustumCulled = false; gl.add(snow);
  // moon light and beams
  const moonL = new THREE.DirectionalLight('#B9CCF0', 0); moonL.position.set(0, 30, -40); moonL.target.position.set(0.3, 0, 0.3); g.add(moonL, moonL.target);
  const beams = []; const beamTex = canvasTex('f-beam', 64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.15, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const gx = c.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = gx; c.fillRect(0, 0, w, h); });
  for (const [xc, w] of [[-0.12, 0.34], [0.2, 0.3], [0.52, 0.34]]) { const geo = new THREE.BufferGeometry(); const y0 = 1.95, y1 = 0.03, zw = HOUSE.z0 - 0.02, run = (y0 - y1) / Math.tan(0.55); const v = [xc - w / 2, y0, zw, xc + w / 2, y0, zw, xc + w / 2 * 1.4 - 0.05, y1, zw + run, xc - w / 2 * 1.4 - 0.05, y1, zw + run];
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: beamTex, color: '#BFD3FF', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.renderOrder = 6; g.add(m); beams.push(m); }
  const dust = []; update.push((t) => {
    const open = smooth5((t - 100.9) / 8.8); clouds.material.opacity = 0.95 - 0.88 * open; stars.material.opacity = smooth5((t - 108.4) / 2.5) * 0.95 + 0.05 * (t > 95 ? 1 : 0); moon.material.opacity = smooth5((t - 108.4) / 2) * 0.9; disc.material.opacity = smooth5((t - 108.4) / 2); stars.material.size = 0.7 + 0.25 * sin(t * 2.3);
    const lit = smooth5((t - 108.6) / 2.2); moonL.intensity = 0.7 * lit; for (let i = 0; i < beams.length; i++) beams[i].material.opacity = 0.16 * lit * (0.85 + 0.15 * sin(t * 0.7 + i * 2));
    const dens = keyed(t, [[0, 1], [40, 1], [75, 0.35], [88, 0.2], [95, 0], [147.6, 0]]); const vis = Math.floor(N * dens); sgeo.setDrawRange(0, vis);
    if (vis > 0) { const a = sgeo.attributes.position; for (let i = 0; i < vis; i++) { const s = seed[i]; const y = ((s[1] - t * s[3]) % 12 + 12) % 12; a.setXYZ(i, s[0] + sin(t * 0.7 + i) * 0.25, y, s[2]); } a.needsUpdate = true; }
  });
  parts.window = { clouds, moon, stars, snow }; return g;
}
function hallStub() {
  const g = new THREE.Group(); const x1 = HOUSE.x1; const w = std('#D9CBB2', { roughness: 0.9, side: THREE.DoubleSide });
  g.add(at(box(1.6, 0.06, 1.6, std('#B8956A'), 0.01), x1 + 0.9, -0.03, 0.4), at(box(0.06, 2.3, 1.6, w, 0.01), x1 + 1.7, 1.15, 0.4), at(box(1.6, 2.3, 0.06, w, 0.01), x1 + 0.9, 1.15, -0.4), at(box(1.6, 2.3, 0.06, w, 0.01), x1 + 0.9, 1.15, 1.2), at(box(1.6, 0.06, 1.6, w, 0.01), x1 + 0.9, 2.3, 0.4));
  const l = new THREE.PointLight('#FFC98A', 1.0, 4, 1.6); l.position.set(x1 + 0.9, 1.9, 0.4); g.add(l, halo('#FFC98A', 0.7, 0.35).translateX(x1 + 0.9).translateY(1.9).translateZ(0.4));
  for (let i = 0; i < 3; i++) g.add(quiet(at(box(0.04, 0.14, 0.04, std('#6B4A2E'), 0.005), x1 + 1.64, 1.55, -0.2 + i * 0.35)));
  return g;
}
function farmhouse() {
  const g = new THREE.Group(); const update = []; const parts = {}; const { x0, x1, z0, z1 } = HOUSE; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; const CEIL = 2.5;
  // floor
  const fl = boardsTex().clone(); fl.needsUpdate = true; fl.repeat.set(3, 2); const floor = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), std('#ffffff', { map: fl, roughness: 0.62 })); floor.rotation.x = -PI / 2; floor.position.set(cx, 0, cz); floor.receiveShadow = true; g.add(floor);
  // walls with real openings: north window W1, west window W2, east door
  holeWall(g, 'x', z0, x0 - 0.2, x1 + 0.2, CEIL, [{ u0: -0.45, u1: 0.85, v0: 0.8, v1: 2.05 }], -1);
  holeWall(g, 'x', z1, x0 - 0.2, x1 + 0.2, CEIL, [], 1);
  holeWall(g, 'z', x0, z0 - 0.2, z1 + 0.2, CEIL, [{ u0: -0.7, u1: 0.0, v0: 0.95, v1: 2.0 }], -1);
  holeWall(g, 'z', x1, z0 - 0.2, z1 + 0.2, CEIL, [{ u0: 0.0, u1: 0.9, v0: 0, v1: 1.95 }], 1);
  windowFrame(g, 'x', z0, -1, 0.2, 1.425, 1.3, 1.25, 2, 3); windowFrame(g, 'z', x0, -1, -0.35, 1.475, 0.7, 1.05, 2, 2);
  // chair rail, skirting, ceiling and beams
  const trim = std('#F2EEE4', { roughness: 0.6 }); for (const [w, d, x, z] of [[x1 - x0, 0.03, cx, z0 + 0.015], [x1 - x0, 0.03, cx, z1 - 0.015], [0.03, z1 - z0, x0 + 0.015, cz], [0.03, z1 - z0, x1 - 0.015, cz]]) { g.add(quiet(at(box(w, 0.05, d, trim, 0.008), x, 0.95, z))); g.add(quiet(at(box(w, 0.1, d + 0.01, trim, 0.008), x, 0.05, z))); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 + 0.4, z1 - z0 + 0.4), std('#ffffff', { map: limeTex(), color: '#F4EBDB', roughness: 0.95, side: THREE.FrontSide })); ceil.rotation.x = PI / 2; ceil.position.set(cx, CEIL, cz); g.add(ceil);
  const beamM = std(PAL.beam, { roughness: 0.7 }); for (const x of [-1.6, 0, 1.6]) g.add(quiet(at(box(0.16, 0.18, z1 - z0 + 0.2, beamM, 0.01), x, CEIL - 0.09, cz)));
  const cordBeam = at(box(x1 - x0, 0.1, 0.12, beamM, 0.01), cx, CEIL - 0.08, CORD.z); g.add(quiet(cordBeam));
  // furniture
  const stv = nordicStove(parts); stv.position.set(-2.45, 0, -1.55); stv.rotation.y = 0.3; g.add(stv);
  const bench = at(box(0.9, 0.42, 0.38, std('#D9B98A', { roughness: 0.6 }), 0.03), -2.05, 0.21, -0.85); bench.rotation.y = 0.3; g.add(bench); const sk = at(ball(0.3, velvet(PAL.cream), 1, 0.22, 0.7), -2.05, 0.46, -0.85); g.add(quiet(sk));
  const se = gingham_settle(); parts.settee = se; g.add(ragRug(), farmCradle(), se); const cr = treeBox(); g.add(cr); parts.crate = cr;
  const stool = new THREE.Group(); stool.add(at(cyl(0.2, 0.2, 0.05, std('#B98350'), 24), 0, 0.44, 0)); for (let i = 0; i < 3; i++) { const a = i * 2.09; stool.add(at(cyl(0.02, 0.015, 0.44, std('#8A5E36'), 8), cos(a) * 0.14, 0.22, sin(a) * 0.14)); } stool.position.set(-1.35, 0, -0.5); g.add(stool);
  const po = poinsettia(); po.position.set(3.1, 0, 1.9); g.add(po);
  for (const [x, z, s, c, r, ry] of [[2.0, -1.85, 0.34, '#C4304A', '#F5C542', 0.4], [1.62, -2.0, 0.25, '#3E7FC4', '#FFF1DC', -0.3], [2.5, -1.9, 0.38, '#2E9E62', '#F5C542', 0.1]]) { const q = gift(s, c, r); q.position.set(x, 0, z); q.rotation.y = ry; g.add(q); }
  dresserAndClock(g, update); pendant(g, update);
  // the door (hinged at its south edge, opens as the children run in) and the hall behind it
  const door = new THREE.Group(); door.position.set(x1 - 0.1, 0, 0.9); g.add(door); parts.door = door; door.add(at(box(0.05, 1.95, 0.9, std(PAL.settle, { roughness: 0.5 }), 0.01), 0, 0.975, -0.45), at(ball(0.035, gloss(PAL.brass, { metalness: 0.9 })), -0.05, 0.95, -0.82)); g.add(hallStub());
  // cord for the lights
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6), std('#E8DCC4')); g.add(cord); const bead = at(ball(0.03, std('#B0723A', { roughness: 0.5 })), CORD.x, CORD.y, CORD.z); g.add(bead); parts.cord = { cord, bead };
  const tree = christmasTree(); tree.position.set(TREE.x, 0, TREE.z); g.add(tree); parts.tree = tree;
  const treeShade = shade(1.7, 1.7, 0.4); treeShade.position.x = TREE.x; treeShade.position.z = TREE.z; g.add(treeShade); parts.treeShade = treeShade;
  // fire: grows little by little (chorus 1), settles at its full glow; flicker is a pure function of time
  const sl = new THREE.PointLight('#FF9A44', 0, 5, 1.6); sl.position.set(-2.2, 0.8, -1.2); g.add(sl);
  g.add(windowWorld(parts, update));
  update.push((t) => { const f = keyed(t, [[0, 0.22], [22.4, 0.3], [25.36, 0.62], [26.22, 0.85], [27.52, 1], [147.6, 1]]); const fl2 = 1 + 0.09 * sin(t * 5.1) * sin(t * 1.9) + 0.04 * sin(t * 9.7); sl.intensity = 1.8 * f * fl2; stv.userData.halo.material.opacity = (0.15 + 0.4 * f) * fl2; stv.userData.win.material.color.setRGB(1, 0.6, 0.24).multiplyScalar(0.5 + 0.7 * f * fl2);
    parts.door.rotation.y = -1.45 * ease((t - 2.2) / 1.0) * (1 - ease((t - 8.6) / 1.2)); });
  update.push((t) => { se.visible = t > 109.3; });
  return { group: g, update: (t) => update.forEach((f) => f(t)), parts };
}
