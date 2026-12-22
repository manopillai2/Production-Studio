// Episode 68 v3: the envelope of the big house: floors, north walls with arched windows (single-sided, so a lens behind them sees through), shared partitions with painted door frames and open doors,
// the east end wall (French door, window, siding), the removable south facade, the gable roof, the porch and the chimney. Named parts can be hidden per shot (view flags).
import * as THREE from 'three';
import { kit, mat, canvasTex, archPath } from './Fable69Kit.js';
import { ROOMS, T, WALL_H, FLOOR, Z0, Z1, DOOR, EWIN, NWIN, PATIO, FDOOR } from './Fable69Layout.js';
import { TEX } from './Sheep63Tex.js';

const { PI, atan2, hypot } = Math;
const ZC = (Z0 + Z1) / 2;
const brickTex = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#B5604A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#E8D2C0'; g.lineWidth = 3; for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 16) % 2 ? 0 : 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 16); g.stroke(); } } }, [2, 2]);
const sidingTex = (c0, c1) => canvasTex(64, 128, (g, w, h) => { g.fillStyle = c0; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = c1; g.fillRect(0, y + 13, w, 3); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, y, w, 2); } }, [4, 3]);
const tilesTex = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#B5604A'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) { g.fillStyle = (x + y) % 64 ? '#C06E52' : '#A95640'; g.beginPath(); g.arc(x + 16, y, 16, 0, PI); g.fill(); g.strokeStyle = '#8E4634'; g.lineWidth = 2; g.stroke(); } } }, [8, 3]);
const wainTex = (a, b) => canvasTex(64, 64, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.fillRect(0, 0, 6, h); }, [14, 1]);

export function buildHouse(G, { tex = {} } = {}) {
  const K = kit(G); const H = { group: G, named: {}, update: () => {} };
  const trim = mat('#FFFFFF', { roughness: 0.6 });
  const name = (n, o) => { H.named[n] = o; o.name = `fable69_${n}`; return o; };
  const W = (c, o = {}) => mat(c, { roughness: 0.92, ...o });
  const floorTex = { plank: TEX.plankTex(53), plank2: TEX.plankTex(57), tile: canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#F4F6F4'; g.fillRect(0, 0, w, h); g.fillStyle = '#BFE3EA'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.strokeStyle = '#DDE6E8'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, [6, 6]) };
  for (const k of ['plank', 'plank2']) if (floorTex[k]) { floorTex[k].wrapS = floorTex[k].wrapT = THREE.RepeatWrapping; floorTex[k].repeat.set(4, 4); }
  const FL = { BE: '#EBD5B0', BA: '#FFFFFF', KI: '#F2DDBC', KR: '#F4E4C8' };
  // ---------------------------------------------------------------- floors, north walls, skirting, picture rails
  for (const [id, r] of Object.entries(ROOMS)) {
    const Wd = r.x1 - r.x0, D = r.z1 - r.z0, xm = (r.x0 + r.x1) / 2;
    const fl = K.box(Wd + 0.2, 0.06, D + 0.2, FL[id], xm, FLOOR - 0.03, (r.z0 + r.z1) / 2, G, { m: new THREE.MeshStandardMaterial({ map: floorTex[r.floor], color: FL[id], roughness: 0.8 }), cast: false }); fl.name = `fable69_floor_${id}`;
    const sh = new THREE.Shape(); sh.moveTo(r.x0, 0); sh.lineTo(r.x1, 0); sh.lineTo(r.x1, r.h); sh.lineTo(r.x0, r.h); sh.closePath();
    const nw = NWIN[id]; if (nw) sh.holes.push(archPath(nw.cx, nw.sill, nw.top, nw.w));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 14), new THREE.MeshStandardMaterial({ color: r.wall, roughness: 0.92, side: THREE.FrontSide })); m.position.set(0, 0, r.z0); m.receiveShadow = true; G.add(m); name(`north_${id}`, m);
    K.box(Wd, 0.12, 0.03, '#FFFFFF', xm, 0.07, r.z0 + 0.02, G, { mat: { roughness: 0.6 } }); K.box(Wd, 0.06, 0.04, '#FFFFFF', xm, r.h - 0.04, r.z0 + 0.025, G, { mat: { roughness: 0.6 } });
    if (id === 'BE' || id === 'KR' || id === 'KI') K.box(Wd, 0.04, 0.03, '#FFFFFF', xm, 1.0, r.z0 + 0.02, G, { mat: { roughness: 0.6 } }); // chair rail
    if (nw) { // frame (ring), sill, glass, cross bars, curtains rail
      const ring = new THREE.Shape(); const rr = nw.w / 2 + 0.06; ring.moveTo(nw.cx - rr, nw.sill - 0.06); ring.lineTo(nw.cx + rr, nw.sill - 0.06); ring.lineTo(nw.cx + rr, nw.top - nw.w / 2); ring.absarc(nw.cx, nw.top - nw.w / 2, rr, 0, PI, false); ring.closePath(); ring.holes.push(archPath(nw.cx, nw.sill, nw.top, nw.w));
      const f = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: 0.07, bevelEnabled: false }), trim); f.position.set(0, 0, r.z0 + 0.0); G.add(f);
      K.box(nw.w + 0.3, 0.05, 0.2, '#FFFFFF', nw.cx, nw.sill - 0.08, r.z0 + 0.1, G, { mat: { roughness: 0.5 } });
      K.plane(nw.w, nw.top - nw.sill, '#CFE6F6', nw.cx, (nw.sill + nw.top - nw.w / 2) / 2, r.z0 + 0.02, G, { mat: { transparent: true, opacity: 0.1, roughness: 0.1 } }).visible = false; // (glass kept invisible: the dome shows clean)
      K.box(0.025, nw.top - nw.w / 2 - nw.sill + nw.w * 0.5, 0.03, '#FFFFFF', nw.cx, (nw.sill + nw.top) / 2, r.z0 + 0.04, G, { mat: { roughness: 0.5 } });
      K.box(nw.w, 0.025, 0.03, '#FFFFFF', nw.cx, nw.sill + (nw.top - nw.sill) * 0.42, r.z0 + 0.04, G, { mat: { roughness: 0.5 } });
    }
  }
  // ---------------------------------------------------------------- partitions (one wall, two painted faces) with door openings
  const wallBox = (x, z0, z1, y0, y1, cw, ce, tag, parent) => { const g = new THREE.BoxGeometry(T, y1 - y0, z1 - z0); const mw = W(cw), me = W(ce); const m = new THREE.Mesh(g, [me, mw, trim, trim, me, mw]); m.position.set(x, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const partition = (tag, x, cw, ce, holes) => { const g = new THREE.Group(); G.add(g); name(tag, g);
    const zs = [Z0, ...holes.flatMap((h) => [h.z0, h.z1]), Z1]; for (let i = 0; i < zs.length - 1; i++) { const a = zs[i], b = zs[i + 1]; if (b - a < 1e-6) continue; const hole = holes.find((h) => h.z0 <= a + 1e-6 && h.z1 >= b - 1e-6);
      if (!hole) wallBox(x, a, b, 0, WALL_H, cw, ce, tag, g); else { if (hole.y0 > 0) wallBox(x, a, b, 0, hole.y0, cw, ce, tag, g); wallBox(x, a, b, hole.y1, WALL_H, cw, ce, tag, g); } }
    for (const h of holes) { const zm = (h.z0 + h.z1) / 2; const fw = 0.07;
      for (const sx of [-1, 1]) { const px = x + sx * (T / 2 + 0.012); K.box(0.025, h.y1 - h.y0 + 0.06, fw, '#FFFFFF', px, (h.y0 + h.y1) / 2 + 0.03, h.z0 - fw / 2, g); K.box(0.025, h.y1 - h.y0 + 0.06, fw, '#FFFFFF', px, (h.y0 + h.y1) / 2 + 0.03, h.z1 + fw / 2, g); K.box(0.025, fw, h.z1 - h.z0 + 2 * fw, '#FFFFFF', px, h.y1 + fw / 2, zm, g); }
      if (h.door) { const hinge = K.grp(x, 0, h.z1 - 0.02, 0, g); hinge.rotation.y = h.door; K.box(0.04, h.y1 - 0.02, (h.z1 - h.z0) - 0.04, h.dc || '#E7A7B5', 0, (h.y1 - 0.02) / 2 + 0.01, -(h.z1 - h.z0) / 2, hinge); K.sph(0.025, '#E3C060', 0.03, 1.0, -(h.z1 - h.z0) + 0.1, hinge); } }
    return g; };
  const doorHole = (z0, z1, door, dc) => ({ z0, z1, y0: 0, y1: 2.1, door, dc });
  partition('part_BE_BA', -11.6, ROOMS.BE.wall, ROOMS.BA.wall, [doorHole(0.4, 1.3, -1.45, '#8FB8E0')]);
  partition('part_BA_KI', -7.05, ROOMS.BA.wall, ROOMS.KI.wall, [doorHole(0.4, 1.3, 1.45, '#E7A7B5')]);
  partition('part_KI_KR', -2.65, ROOMS.KI.wall, ROOMS.KR.wall, [doorHole(0.3, 1.3, -1.45, '#8FD0A8')]);
  // ---------------------------------------------------------------- the end walls: west (bedroom) and east (living room: French door + window), siding outside
  const siding = sidingTex('#F4EBD8', '#D8CCB4'); const sidM = new THREE.MeshStandardMaterial({ map: siding, color: '#FFFFFF', roughness: 0.9 });
  const endBox = (x, z0, z1, y0, y1, inner, east, parent) => { const g = new THREE.BoxGeometry(T, y1 - y0, z1 - z0); const mi = W(inner); const m = new THREE.Mesh(g, east ? [sidM, mi, trim, trim, sidM, sidM] : [mi, sidM, trim, trim, mi, sidM]); m.position.set(x, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  { const g = new THREE.Group(); G.add(g); name('wall_W', g); endBox(ROOMS.BE.x0 - T / 2, Z0, Z1, 0, WALL_H, ROOMS.BE.wall, false, g); }
  { const g = new THREE.Group(); G.add(g); name('wall_E', g); const x = ROOMS.KR.x1 + T / 2; const holes = [{ z0: DOOR.z0, z1: DOOR.z1, y0: 0, y1: 2.1 }, { z0: EWIN.z0, z1: EWIN.z1, y0: EWIN.sill, y1: EWIN.top }].sort((a, b) => a.z0 - b.z0);
    const zs = [Z0, ...holes.flatMap((h) => [h.z0, h.z1]), Z1]; for (let i = 0; i < zs.length - 1; i++) { const a = zs[i], b = zs[i + 1]; const hole = holes.find((h) => h.z0 <= a + 1e-6 && h.z1 >= b - 1e-6);
      if (!hole) endBox(x, a, b, 0, WALL_H, ROOMS.KR.wall, true, g); else { if (hole.y0 > 0) endBox(x, a, b, 0, hole.y0, ROOMS.KR.wall, true, g); endBox(x, a, b, hole.y1, WALL_H, ROOMS.KR.wall, true, g); } }
    for (const h of holes) for (const sx of [-1, 1]) { const fw = 0.07, px = x + sx * (T / 2 + 0.014); K.box(0.03, h.y1 - h.y0 + 0.07, fw, '#FFFFFF', px, (h.y0 + h.y1) / 2 + 0.035, h.z0 - fw / 2, g); K.box(0.03, h.y1 - h.y0 + 0.07, fw, '#FFFFFF', px, (h.y0 + h.y1) / 2 + 0.035, h.z1 + fw / 2, g); K.box(0.03, fw, h.z1 - h.z0 + 2 * fw, '#FFFFFF', px, h.y1 + fw / 2, (h.z0 + h.z1) / 2, g);
      if (h.sill > 0 || h.y0 > 0) { K.box(0.16, 0.05, h.z1 - h.z0 + 0.2, '#FFFFFF', x + sx * 0.12, h.y0 - 0.03, (h.z0 + h.z1) / 2, g); K.box(0.02, h.y1 - h.y0, 0.025, '#FFFFFF', x + sx * 0.03, (h.y0 + h.y1) / 2, (h.z0 + h.z1) / 2, g); K.box(0.02, 0.025, h.z1 - h.z0, '#FFFFFF', x + sx * 0.03, (h.y0 + h.y1) / 2, (h.z0 + h.z1) / 2, g); } }
    // flower box and shutters on the east window (outside)
    { const z = (EWIN.z0 + EWIN.z1) / 2; K.box(0.22, 0.14, EWIN.z1 - EWIN.z0 + 0.2, '#8B5E3C', x + 0.2, EWIN.sill - 0.12, z, g); for (let i = 0; i < 9; i++) { K.sph(0.06, ['#F29AB0', '#F4D44A', '#FFFFFF'][i % 3], x + 0.2 + 0.03 * ((i * 7) % 3 - 1), EWIN.sill + 0.01 + 0.03 * (i % 2), EWIN.z0 - 0.04 + (i + 0.5) * (EWIN.z1 - EWIN.z0 + 0.08) / 9, g); K.sph(0.05, '#5CAF4A', x + 0.2, EWIN.sill - 0.03, EWIN.z0 - 0.04 + (i + 0.5) * (EWIN.z1 - EWIN.z0 + 0.08) / 9, g); }
      for (const dz of [-0.45, EWIN.z1 - EWIN.z0 + 0.45]) K.box(0.03, EWIN.top - EWIN.sill + 0.06, 0.4, '#3E8E8A', x + 0.08, (EWIN.top + EWIN.sill) / 2, EWIN.z0 + dz - (dz < 0 ? 0 : 0.0) + (dz < 0 ? 0 : -0.0), g); }
  }
  // the East door leaves: two glazed leaves hinged at the opening, animated by the props (named for the update)
  { const fz = (z, s) => { const L = K.grp(DOOR.x + 0.02, 0, z, 0, G); K.box(0.04, 2.0, 0.6, '#FFFFFF', 0, 1.0, s * 0.3, L); K.box(0.046, 1.6, 0.46, '#BFE2F4', 0, 1.05, s * 0.3, L, { mat: { transparent: true, opacity: 0.35 } }); K.sph(0.025, '#E3C060', 0.03, 1.0, s * 0.52, L); return L; }; H.doorL = fz(DOOR.z0, 1); H.doorR = fz(DOOR.z1, -1); }
  // ---------------------------------------------------------------- the south facade (only on exterior shots): wall with windows
  { const g = new THREE.Group(); G.add(g); name('facade', g); g.visible = false; const x0 = ROOMS.BE.x0 - T, x1 = ROOMS.KR.x1 + T; const sh = new THREE.Shape(); sh.moveTo(x0, 0); sh.lineTo(FDOOR.x0, 0); sh.lineTo(FDOOR.x0, FDOOR.h); sh.lineTo(FDOOR.x1, FDOOR.h); sh.lineTo(FDOOR.x1, 0); sh.lineTo(x1, 0); sh.lineTo(x1, WALL_H); sh.lineTo(x0, WALL_H); sh.closePath();
    const wins = [-15.8, -13.8, -12.6, -10.3, -8.6, -5.4, -3.9, -1.2, 0.4]; for (const cx of wins) { const h = new THREE.Path(); const w = 0.5; h.moveTo(cx - w, 0.95); h.lineTo(cx + w, 0.95); h.lineTo(cx + w, 2.2); h.lineTo(cx - w, 2.2); h.closePath(); sh.holes.push(h); }
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: siding, color: '#FFFFFF', roughness: 0.9 })); m.position.set(0, 0, Z1); m.castShadow = true; m.receiveShadow = true; g.add(m);
    for (const cx of wins) { K.box(1.12, 0.06, 0.18, '#FFFFFF', cx, 0.92, Z1 + 0.1, g); K.box(0.04, 1.28, 0.05, '#FFFFFF', cx, 1.58, Z1 + 0.05, g); K.box(1.0, 0.04, 0.05, '#FFFFFF', cx, 1.58, Z1 + 0.05, g); for (const s of [-1, 1]) K.box(0.28, 1.3, 0.04, '#3E8E8A', cx + s * 0.66, 1.58, Z1 + 0.07, g); K.plane(1.0, 1.25, '#CFE6F6', cx, 1.58, Z1 + 0.04, g, { mat: { transparent: true, opacity: 0.35, roughness: 0.1 } }); }
    // the front door: frame, a step with a mat, a canopy, and the leaf (hinged at the west jamb, swings OUT to the south; opened by the props, see H.fdoor)
    { const dx = (FDOOR.x0 + FDOOR.x1) / 2, dw = FDOOR.x1 - FDOOR.x0; for (const x of [FDOOR.x0 - 0.04, FDOOR.x1 + 0.04]) K.box(0.08, FDOOR.h + 0.08, 0.16, '#FFFFFF', x, (FDOOR.h + 0.08) / 2, Z1 + 0.1, g); K.box(dw + 0.16, 0.08, 0.16, '#FFFFFF', dx, FDOOR.h + 0.04, Z1 + 0.1, g);
      K.box(dw + 0.5, FDOOR.step, 0.5, '#CDBB98', dx, FDOOR.step / 2, Z1 + 0.45, g); K.box(dw - 0.1, 0.012, 0.36, '#C0392B', dx, FDOOR.step + 0.006, Z1 + 0.45, g); K.box(dw + 0.5, 0.06, 0.55, '#B5604A', dx, FDOOR.h + 0.26, Z1 + 0.34, g, { rot: [0.22, 0, 0] });
      const hinge = K.grp(FDOOR.x0, 0, Z1 + 0.06, 0, g); K.box(dw - 0.02, FDOOR.h - 0.04, 0.05, '#3E8E8A', (dw - 0.02) / 2, (FDOOR.h - 0.04) / 2 + 0.02, 0, hinge); K.sph(0.028, '#E3C060', dw - 0.12, 1.0, 0.04, hinge); K.box(0.3, 0.5, 0.012, '#CFE6F6', dw * 0.5, 1.5, 0.03, hinge, { mat: { transparent: true, opacity: 0.45 } }); H.fdoor = hinge; } }
  // ---------------------------------------------------------------- the roof (gable along x), hidden on interior shots
  { const g = new THREE.Group(); G.add(g); name('roof', g); g.visible = false; const x0 = ROOMS.BE.x0 - 0.45, x1 = ROOMS.KR.x1 + 0.55, len = x1 - x0, xm = (x0 + x1) / 2; const rise = 1.5, half = (Z1 - Z0) / 2 + 0.5, ang = atan2(rise, half), sl = hypot(rise, half);
    const rt = tilesTex(); const rm = new THREE.MeshStandardMaterial({ map: rt, color: '#FFFFFF', roughness: 0.8 });
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, sl), rm); m.position.set(xm, WALL_H - 0.2 + rise / 2 + 0.2, ZC + s * half / 2); m.rotation.x = s * ang; m.castShadow = false; m.receiveShadow = true; g.add(m); }
    K.box(len + 0.1, 0.1, 0.3, '#8E4634', xm, WALL_H + rise - 0.05 + 0.2, ZC, g);
    for (const x of [ROOMS.BE.x0 - T, ROOMS.KR.x1 + T]) { const tri = new THREE.Shape(); tri.moveTo(Z0, 0); tri.lineTo(Z1, 0); tri.lineTo(ZC, rise - 0.08); tri.closePath(); const gm = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: T, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: siding, color: '#FFFFFF', roughness: 0.9 })); gm.rotation.y = -PI / 2; gm.position.set(x + T / 2, WALL_H, 0); g.add(gm); }
    K.cyl(0.32, 0.32, 0.06, '#FFFFFF', ROOMS.KR.x1 + T + 0.05, WALL_H + 0.75, ZC, g, { rot: [0, 0, PI / 2] }); K.cyl(0.26, 0.26, 0.07, '#CFE6F6', ROOMS.KR.x1 + T + 0.07, WALL_H + 0.75, ZC, g, { rot: [0, 0, PI / 2], mat: { transparent: true, opacity: 0.6 } }); }
  // ---------------------------------------------------------------- the chimney: breast on the west wall of the living room (fireplace wall), a brick stack above the roof line
  { const bt = brickTex(); const bm = new THREE.MeshStandardMaterial({ map: bt, color: '#FFFFFF', roughness: 0.9 }); const cz = -1.6;
    K.box(0.5, WALL_H, 1.5, ROOMS.KR.wall, ROOMS.KR.x0 + 0.25, WALL_H / 2, cz, G, { mat: { roughness: 0.9 } });
    const stack = K.box(0.55, 2.0, 0.85, '#FFFFFF', ROOMS.KR.x0 + 0.28, WALL_H + 0.98, cz, G, { m: bm }); K.box(0.7, 0.1, 1.0, '#E8E2D8', ROOMS.KR.x0 + 0.28, WALL_H + 2.03, cz, G); for (const dz of [-0.2, 0.2]) K.box(0.17, 0.2, 0.17, '#B5604A', ROOMS.KR.x0 + 0.28, WALL_H + 2.18, cz + dz, G); void stack; }
  // ---------------------------------------------------------------- the porch over the French door: two posts, a small gable, lanterns and a house number
  { const g = new THREE.Group(); G.add(g); name('porch', g); const x = ROOMS.KR.x1 + T; const zA = DOOR.z0 - 0.5, zB = DOOR.z1 + 0.5, zm = (zA + zB) / 2;
    for (const z of [zA + 0.05, zB - 0.05]) K.cyl(0.07, 0.07, 2.5, '#FFFFFF', x + 1.15, 1.25, z, g); K.box(0.22, 0.14, zB - zA, '#FFFFFF', x + 1.15, 2.55, zm, g, { cast: false }); K.box(1.4, 0.08, zB - zA + 0.2, '#B5604A', x + 0.6, 2.55 + 0.1, zm, g, { cast: false, rot: [0, 0, 0.06] });
    K.box(0.04, 0.5, 0.5, '#FFFFFF', x + 0.05, 2.35, zm, g); K.shape([[-0.25, 0], [0.25, 0], [0, 0.3]], 0.04, '#B5604A', x + 0.06, 2.62, zm, g, { cast: false, rot: [0, PI / 2, 0] });
    for (const z of [DOOR.z0 - 0.25, DOOR.z1 + 0.25]) { K.box(0.1, 0.05, 0.1, '#2E2A28', x + 0.15, 1.9, z, g); K.box(0.07, 0.16, 0.07, '#FFE9A6', x + 0.15, 1.78, z, g, { mat: { emissive: '#FFE9A6', emissiveIntensity: 0.7 } }); }
    K.box(0.04, 0.16, 0.16, '#2E2A28', x + 0.06, 2.0, DOOR.z0 + 0.6, g); // house number plate
    K.box(0.7, 0.012, 0.5, '#8B5E3C', x + 1.1, PATIO.top + 0.01, zm - 0.2, g, { cast: false }); // door mat
  }
  return H;
}
