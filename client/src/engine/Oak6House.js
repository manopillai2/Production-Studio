// "The House in the Old Oak" (episode 40): the round cabin (10 flat wall panels so any panel can be cut away for the
// camera), its deck with a solid railing wall, the round window that opens, the round door, the lift with its basket.
// New file; opt-in (oak6house, oak6lift). Pure functions of shot time u.
//   oak6house {cut:[facets], cutaway:bool, keep:[facets], roof:true, win:{open:{at,dur,deg}}, door:{open:{at,dur,deg}}, glow:[[u,b]],
//              cord:{at}, spill:0..1}   facet 0 = the round window (south), facet 1 = the round door (to the deck)
//   oak6lift {rise:[[u, height of the basket base]…], sway:true}   seat 'a' = the basket seat; eq.points = pull-rope hands
import * as THREE from 'three';
import { OAK, keyed, std, mesh, flat, free, at, glow, tex, plankTex, snowM, rnd, ease, clamp01 } from './Oak6Base.js';

const { PI, sin, cos, min, max, sqrt, atan2, hypot, abs } = Math;
const { WIN, DOOR } = OAK; const [CX, CZ] = OAK.C; const WH = OAK.WH; const FL = OAK.floor;
const ph = (i) => OAK.theta0 + (i * 2 * PI) / OAK.N; const AP = OAK.R * cos(PI / OAK.N); const FW = 2 * OAK.R * sin(PI / OAK.N);
let PALE = false; // pale9 (ep 5 v7, user: the picture is all orange): pale birch walls and floor instead of honey
const honey = () => new THREE.MeshStandardMaterial({ map: plankTex(PALE ? 'o6plank9' : 'o6plank', PALE ? '#DEC3A0' : '#D39A58', 'rgba(70,35,12,0.55)', [0.5, 0.5]), roughness: 0.8, side: THREE.DoubleSide });
const roofTex = () => tex('o6shingle', 256, 256, (g, w, h) => { g.fillStyle = '#7C4B3E'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = -1; c < 8; c++) { const x = c * 36 + (r % 2) * 18, y = r * 32; g.fillStyle = ['#8A5546', '#74443A', '#93604E'][(r + c + 9) % 3]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34, y); g.lineTo(x + 34, y + 20); g.quadraticCurveTo(x + 17, y + 44, x, y + 20); g.closePath(); g.fill(); g.strokeStyle = 'rgba(40,18,10,0.5)'; g.lineWidth = 2; g.stroke(); } }, [3, 2]);
const arch = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, PI, false); s.lineTo(-w / 2, 0); return s; };
const panel = (hole, FW = 2 * OAK.R * sin(PI / OAK.N), WH = OAK.WH) => { const s = new THREE.Shape(); s.moveTo(-FW / 2 - 0.01, 0); s.lineTo(FW / 2 + 0.01, 0); s.lineTo(FW / 2 + 0.01, WH); s.lineTo(-FW / 2 - 0.01, WH); s.lineTo(-FW / 2 - 0.01, 0);
  if (hole === 'win') { const h = new THREE.Path(); h.absarc(0, WIN.sill + WIN.D / 2, WIN.D / 2, 0, PI * 2, true); s.holes.push(h); }
  if (hole === 'door') { const a = arch(DOOR.w, DOOR.h); const h = new THREE.Path(); h.moveTo(-DOOR.w / 2, 0.0); h.lineTo(-DOOR.w / 2, DOOR.h - DOOR.w / 2); h.absarc(0, DOOR.h - DOOR.w / 2, DOOR.w / 2, PI, 0, true); h.lineTo(DOOR.w / 2, 0.0); h.lineTo(-DOOR.w / 2, 0.0); s.holes.push(h); void a; }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false, curveSegments: 28 }); geo.translate(0, 0, -0.08); return geo; };
const tube = (pts, r, m, seg = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 6), m, false);
const arcPts = (cx, y, cz, r, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return new THREE.Vector3(cx + sin(a) * r, y, cz + cos(a) * r); });

function oak6house(p) {
  PALE = !!p.pale9;
  WIN.D = p.winD ?? 1.1; WIN.sill = p.winSill ?? 0.6; // ep 5 v3: opt-in bigger round window (the robin on the bunny is seen through it)
  const R = p.v7 ? 2.9 : OAK.R, WH = p.v7 ? 2.3 : OAK.WH, AP = R * cos(PI / OAK.N), FW = 2 * R * sin(PI / OAK.N); // v7 (3 Dec 2026, ep 40 v5): a bigger cabin (R 2.9, walls 2.3 m), closed ceiling, no cut walls
  const g = new THREE.Group(); const honeyM = honey(); const dark = std('#5E3F2A'); const iron = std('#2C2A2E', { metalness: 0.5, roughness: 0.5 });
  g.position.y = 0;
  // floor, trim
  const floor = mesh(new THREE.CylinderGeometry(R, R, 0.3, 10), new THREE.MeshStandardMaterial({ map: plankTex(p.pale9 ? 'o6floor9' : 'o6floor', p.pale9 ? '#CCA984' : '#C48C52', 'rgba(70,35,12,0.6)', [2, 2]), roughness: 0.7 }), false); floor.rotation.y = OAK.theta0 + PI / OAK.N; floor.position.set(CX, FL - 0.15, CZ); g.add(floor);
  // wall panels
  const facets = []; const win = new THREE.Group(); const doorG = new THREE.Group();
  for (let i = 0; i < OAK.N; i++) {
    const a = ph(i); const pg = new THREE.Group(); pg.position.set(CX + sin(a) * AP, FL, CZ + cos(a) * AP); pg.rotation.y = a;
    const m = mesh(panel(i === 0 ? 'win' : i === 1 ? 'door' : null, FW, WH), honeyM, false); pg.add(m);
    // snow line at the foot, a dark sill band at the top
    const top = at(mesh(new THREE.BoxGeometry(FW + 0.04, 0.09, 0.22), dark, false), 0, WH + 0.02, 0); pg.add(top);
    if (i !== 1) { const sn = at(mesh(new THREE.SphereGeometry(0.3, 10, 6), snowM(), false), 0, 0.02, 0.1); sn.scale.set(2.5, 0.35, 1.0); pg.add(sn); }
    g.add(pg); facets.push(pg);
  }
  // round window: frame ring, sash on a hinge, clean glass, frost on the rim only, latch
  { const f = facets[0]; const wc = WIN.sill + WIN.D / 2; const ringO = mesh(new THREE.TorusGeometry(WIN.D / 2 + 0.03, 0.05, 10, 48), dark, false); ringO.position.set(0, wc, 0.07); f.add(ringO);
    const sill = at(mesh(new THREE.BoxGeometry(0.8, 0.05, 0.62), dark, false), 0, WIN.sill - 0.04, 0.0); f.add(sill); const sp = at(mesh(new THREE.BoxGeometry(0.76, 0.04, 0.26), snowM(), false), 0, WIN.sill - 0.005, 0.2); f.add(sp); // sill = a window seat, deep enough for the robin to stand on inside
    win.position.set(-WIN.D / 2, wc, 0); f.add(win); const sash = new THREE.Group(); sash.position.x = WIN.D / 2; win.add(sash);
    sash.add(mesh(new THREE.TorusGeometry(WIN.D / 2 - 0.005, 0.03, 8, 48), dark, false));
    const glass = new THREE.Mesh(new THREE.CircleGeometry(WIN.D / 2 - 0.02, 40), new THREE.MeshPhysicalMaterial({ color: '#BFD3FF', transparent: true, opacity: 0.04, roughness: 0.04, side: THREE.DoubleSide, depthWrite: false })); sash.add(glass); win.userData.glass = glass;
    // (no cross bars: a bar would cut every face seen through the window)
    const frostTex = tex('o6frost', 256, 256, (c, w, h) => { const r = c.createRadialGradient(128, 128, 70, 128, 128, 128); r.addColorStop(0, 'rgba(235,245,255,0)'); r.addColorStop(0.55, 'rgba(235,245,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0.8)'); c.fillStyle = r; c.fillRect(0, 0, w, h); });
    const frost = new THREE.Mesh(new THREE.RingGeometry(WIN.D / 2 - 0.09, WIN.D / 2 - 0.02, 40, 1), new THREE.MeshBasicMaterial({ map: frostTex, transparent: true, depthWrite: false, opacity: 0.5, toneMapped: false })); frost.position.z = 0.004; sash.add(frost);
    const latch = new THREE.Group(); latch.position.set(WIN.D / 2 - 0.07, 0, -0.04); sash.add(latch); latch.add(mesh(new THREE.BoxGeometry(0.1, 0.03, 0.025), iron, false)); latch.add(at(mesh(new THREE.SphereGeometry(0.022, 8, 6), iron, false), 0.04, 0, -0.02));
    win.userData.sash = sash; win.userData.latch = latch;
    const spill = glow('#FFC05A', 2.0, 0); spill.position.set(0, wc, 0.2); f.add(spill); win.userData.spill = spill;
    const inGlow = glow('#FFC878', 2.2, 0.0); inGlow.position.set(0, wc, -0.4); f.add(inGlow); win.userData.inGlow = inGlow; }
  // round door with iron hinges
  { const f = facets[1]; const lid = mesh(new THREE.ExtrudeGeometry(arch(DOOR.w - 0.02, DOOR.h - 0.01), { depth: 0.06, bevelEnabled: false, curveSegments: 20 }), new THREE.MeshStandardMaterial({ map: plankTex('o6door', '#A86A38', 'rgba(50,25,8,0.7)', [1.4, 1.4]), roughness: 0.75 }), false);
    doorG.position.set(-DOOR.w / 2, 0, 0.0); lid.position.set(DOOR.w / 2, 0, -0.03); doorG.add(lid); f.add(doorG);
    for (const y of [0.25, 1.0]) doorG.add(at(mesh(new THREE.BoxGeometry(0.28, 0.04, 0.012), iron, false), 0.14, y, 0.035));
    doorG.add(at(mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: '#E2B54A', metalness: 0.8, roughness: 0.3 }), false), DOOR.w - 0.12, 0.6, 0.06));
    const arc = tube(Array.from({ length: 16 }, (_, i) => { const a = PI * i / 15; return new THREE.Vector3(cos(a) * (DOOR.w / 2 + 0.03), DOOR.h - DOOR.w / 2 + sin(a) * (DOOR.w / 2 + 0.03), 0.09); }), 0.03, dark, 20); f.add(arc); }
  // interior shell (smartCut shots only): an open cylinder drawn from the inside only, a little wider than the cabin, so the gap left by a hidden front wall shows more wall, never sky or snow
  const shellM = honeyM.clone(); shellM.side = THREE.BackSide; const shell = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.28, R * 1.28, WH + 3.0, 10, 1, true), shellM); shell.rotation.y = OAK.theta0 + PI / OAK.N; shell.position.set(CX, FL - 1.5 + (WH + 3.0) / 2, CZ); shell.visible = false; g.add(shell);
  // roof: shingles with a thick snow cap
  const roof = new THREE.Group(); roof.position.set(CX, FL + WH + 0.08, CZ); g.add(roof);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(R * 1.2, 1.5, 10, 1, true), new THREE.MeshStandardMaterial({ map: roofTex(), roughness: 0.75, side: THREE.DoubleSide })); cone.rotation.y = OAK.theta0 + PI / OAK.N; cone.position.y = 0.75; roof.add(cone);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(R * 1.2 * 0.78, 1.5 * 0.78, 10, 1, true), snowM()); cap.material.side = THREE.DoubleSide; cap.rotation.y = cone.rotation.y; cap.scale.set(1.05, 1.03, 1.05); cap.position.y = 1.5 - 0.75 * 0.78 + 0.04; roof.add(cap);
  for (let i = 0; i < 10; i++) { const a = OAK.theta0 + PI / OAK.N + i * 2 * PI / 10; const pil = at(mesh(new THREE.SphereGeometry(0.3, 12, 8), snowM(), false), sin(a) * R * 1.2 * 0.78 * 0.96, 1.5 - 1.5 * 0.78 + 0.1, cos(a) * R * 1.2 * 0.78 * 0.96); pil.scale.set(1.0, 0.55, 1.0); roof.add(pil); }
  const chim = at(mesh(new THREE.BoxGeometry(0.4, 0.8, 0.4), std('#6E5A56')), 1.1, 0.55, 0.2); roof.add(chim); roof.add(at(mesh(new THREE.BoxGeometry(0.46, 0.1, 0.46), snowM(), false), 1.1, 0.98, 0.2));
  if (p.v7) { // closed plank ceiling (a cone with a small apex) so no shot ever sees the open gap under the roof
    const ceilM = honeyM.clone(); ceilM.side = THREE.DoubleSide; const ceil = new THREE.Mesh(new THREE.ConeGeometry(R * 1.02, 0.9, 10, 1, true), ceilM); ceil.rotation.y = OAK.theta0 + PI / OAK.N; ceil.position.set(CX, FL + WH + 0.45, CZ); ceil.userData.noCast = true; g.add(ceil);
    for (let i = 0; i < 10; i++) { const a = OAK.theta0 + i * 2 * PI / 10; g.add(tube([new THREE.Vector3(CX + sin(a) * R * 0.98, FL + WH, CZ + cos(a) * R * 0.98), new THREE.Vector3(CX, FL + WH + 0.9, CZ)], 0.04, dark, 6)); } }
  // deck, solid railing wall, posts
  const [dx, dz, dr] = OAK.deck; const deck = mesh(new THREE.CylinderGeometry(dr, dr, 0.14, 30), new THREE.MeshStandardMaterial({ map: plankTex(p.pale9 ? 'o6deck9' : 'o6deck', p.pale9 ? '#C4A07C' : '#BF8A50', 'rgba(60,30,10,0.6)', [2, 2]), roughness: 0.8 }), false); deck.position.set(dx, FL - 0.07 - (p.floor9 ? 0.005 : 0), dz); g.add(deck); // floor9 (ep 5 v7): deck 5 mm under the room floor where they overlap; same height flickered in the doorway
  const dopen = atan2(CX - dx, CZ - dz); const arcLen = 2 * PI - (p.railGap ?? 1.0); const a0 = dopen + 0.5;
  const railSegs = []; const NS = 14; // the railing is built in segments: a cutaway shot hides the segments between the camera and the room (like the walls)
  for (let k = 0; k < NS; k++) { const s0 = a0 + (arcLen * k) / NS, s1 = a0 + (arcLen * (k + 1)) / NS; const sg = new THREE.Group();
    const rw = new THREE.Mesh(new THREE.CylinderGeometry(dr - 0.05, dr - 0.05, OAK.RAIL, 6, 1, true, s0, s1 - s0), honeyM); rw.position.set(dx, FL + OAK.RAIL / 2, dz); rw.castShadow = false; sg.add(rw);
    sg.add(tube(arcPts(dx, FL + OAK.RAIL + 0.02, dz, dr - 0.05, s0, s1, 4), 0.045, dark, 6)); sg.add(tube(arcPts(dx, FL + OAK.RAIL + 0.07, dz, dr - 0.05, s0 + (k ? 0.02 : 0.1), s1 - (k < NS - 1 ? 0.02 : 0.1), 4), 0.05, snowM(), 6));
    sg.userData.mid = (s0 + s1) / 2; g.add(sg); railSegs.push(sg); }
  for (let i = 0; i < 4; i++) { const a = a0 + (arcLen * (i + 0.5)) / 4; g.add(at(mesh(new THREE.CylinderGeometry(0.07, 0.09, FL, 8), dark), dx + sin(a) * (dr - 0.2), FL / 2 - 0.1, dz + cos(a) * (dr - 0.2))); }
  // pulley post and beam (the lift hangs its rope from it)
  const pp = new THREE.Vector3(...OAK.pulley); const ea = atan2(pp.x - dx, pp.z - dz); const ex = dx + sin(ea) * (dr - 0.05), ez = dz + cos(ea) * (dr - 0.05);
  g.add(at(mesh(new THREE.CylinderGeometry(0.06, 0.07, pp.y - FL, 8), dark), ex, FL + (pp.y - FL) / 2, ez)); g.add(tube([new THREE.Vector3(ex, pp.y, ez), new THREE.Vector3(pp.x, pp.y, pp.z)], 0.045, dark, 4));
  g.add(at(mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 16), iron, false), pp.x, pp.y - 0.04, pp.z));
  // interior: rug, cushions, lanterns, light cord
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), new THREE.MeshStandardMaterial({ map: tex('o6rug', 256, 256, (c, w, h) => { c.fillStyle = '#F2E6CF'; c.fillRect(0, 0, w, h); c.lineWidth = 12; for (const [r, col] of [[120, '#2E8C8A'], [96, '#E6B04A'], [72, '#F2E6CF'], [48, '#2E8C8A'], [24, '#E6B04A']]) { c.strokeStyle = col; c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); } }), roughness: 1 })); rug.rotation.x = -PI / 2; rug.position.set(0, FL + 0.012, -0.6); rug.receiveShadow = true; g.add(rug);
  const cush = (x, z, c, ry) => { const m = mesh(new THREE.SphereGeometry(0.2, 18, 10), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.9, sheen: 1, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.5) }), false); m.scale.set(1, 0.34, 1); m.position.set(x, FL + 0.07, z); m.rotation.y = ry; g.add(m); };
  cush(-0.9, -0.1, '#E6B04A', 0.4); cush(-0.45, -0.25, '#2E8C8A', -0.3); if (p.v7) { cush(-0.62, -1.55, '#E6B04A', 0.4); cush(-0.62, -1.55, '#D8504A', 0.9); }
  const lanM = new THREE.MeshStandardMaterial({ color: '#FFE0A0', emissive: '#FFA83C', emissiveIntensity: 1.2 }); const lans = [];
  [[-1.4, -0.4], [1.3, -0.6], [0.2, -1.6]].forEach(([x, z], i) => { const l = new THREE.Group(); l.position.set(x, FL + 1.55 + 0.2 * (i % 2), z); l.add(at(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.5, 4), iron, false), 0, 0.33, 0)); l.add(mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.17, 8), lanM, false)); l.add(at(mesh(new THREE.ConeGeometry(0.11, 0.08, 8), std('#B5703A', { metalness: 0.6, roughness: 0.4 }), false), 0, 0.12, 0)); const gl = glow('#FFB860', 0.9, 0.5); l.add(gl); g.add(l); lans.push(gl); });
  const cord = new THREE.Group(); cord.position.set(...(p.cordAt || [-0.55, FL + 1.55, 0.75])); /* opt-in cordAt (3 Dec rework: the cord hangs in the middle of the room) */ g.add(cord); cord.add(at(mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.0, 5), std('#E8D8B8'), false), 0, -0.5, 0)); const toggle = at(mesh(new THREE.CapsuleGeometry(0.02, 0.06, 4, 8), std('#C98A3C'), false), 0, -1.04, 0); cord.add(toggle); cord.userData.base = cord.position.y;
  free(g); flat(g); [floor, rug].forEach((m) => { m.receiveShadow = true; });
  const eq = { group: g, height: 0, fixed: true, facets, points: {}, pose(u) {
    const wo = p.win?.open; const kk = wo ? ease((u - wo.at) / (wo.dur ?? 1.2)) : 0; const sash = win.userData.sash; win.rotation.y = -kk * (wo?.deg ?? 100) * PI / 180; // opens OUTWARD (v2 rework): the leaf never swings into the room
    const dO = p.door?.open; doorG.rotation.y = dO ? -(ease((u - dO.at) / (dO.dur ?? 1.2)) - (dO.shut != null ? ease((u - dO.shut) / 0.8) : 0)) * (dO.deg ?? 100) * PI / 180 : 0;
    const gl = keyed(p.glow, u, 0.7); win.userData.spill.material.opacity = Math.min(0.2, p.spill ?? 0.35) * gl; win.userData.inGlow.material.opacity = Math.min(0.12, (p.inGlow ?? 0) * 0.3) * gl; lanM.emissiveIntensity = 0.5 + 0.9 * gl; lans.forEach((l, i) => { l.material.opacity = 0.18 + 0.4 * gl * (0.92 + 0.08 * sin(u * 3 + i * 2)); });
    const c = p.cord; const d = c ? 0.06 * sin(PI * clamp01((u - c.at) / 0.8)) : 0; toggle.position.y = -1.04 - d; cord.children[0].scale.y = 1 + d; cord.children[0].position.y = -0.5 - d / 2;
    g.updateMatrixWorld(true); eq.points.latch = win.userData.latch.getWorldPosition(new THREE.Vector3());
    const cut = new Set(p.cut || []); facets.forEach((f, i) => { f.visible = !cut.has(i); }); roof.visible = p.roof !== false; frost.visible; },
  onCamera(cam) { railSegs.forEach((sg) => { sg.visible = true; }); if (p.smartCut) return smartCut(cam); if (!p.cutaway) return; if (p.railCut !== false) { const ca = atan2(cam.position.x - OAK.deck[0], cam.position.z - OAK.deck[1]); railSegs.forEach((sg) => { const d = abs(((sg.userData.mid - ca + 3 * PI) % (2 * PI)) - PI); if (d < 0.95) sg.visible = false; }); } const cx = cam.position.x - CX, cz = cam.position.z - CZ; if (hypot(cx, cz) < R + 0.05) return; const keep = new Set(p.keep || []); const l = hypot(cx, cz); facets.forEach((f, i) => { if (keep.has(i)) return; const a = ph(i); if ((sin(a) * cx + cos(a) * cz) / l > 0.3) f.visible = false; }); } };
  // 3 Dec 2026 (user feedback: shots inside the house showed the outside): the SMART cutaway hides ONLY the wall panels that stand between the lens and the people
  // (a fan of sight lines from the lens to points around the room centre, from the floor to head height), never the panels beside the view, so the walls keep closing the room.
  const smartRay = new THREE.Raycaster(); const smartTo = new THREE.Vector3(), smartDir = new THREE.Vector3(), smartFwd = new THREE.Vector3();
  const smartCache = []; const smartMeshes = (f, i) => smartCache[i] || (smartCache[i] = (() => { const l = []; f.traverse((o) => { if (o.isMesh && !o.isSprite && !(o.material && o.material.transparent)) l.push(o); }); return l; })());
  function smartCut(cam) { facets.forEach((f) => { f.visible = true; }); shell.visible = false; g.updateMatrixWorld(true); const cx = cam.position.x - CX, cz = cam.position.z - CZ; if (hypot(cx, cz) < R - 0.35) return; /* lens already inside the room: nothing to hide */
    if (p.inLens === true) { /* 3 Dec: a lens OUTSIDE the cabin sees sky and snow past the cut walls; bring it just inside the circle along its own view and widen the lens so the framing of the people stays about the same */
      const RIN = AP - 0.55; const fw = cam.getWorldDirection(new THREE.Vector3()); const px = cam.position.x - CX, pz = cam.position.z - CZ; const bq = fw.x * px + fw.z * pz, cq = px * px + pz * pz - RIN * RIN; const fh = fw.x * fw.x + fw.z * fw.z;
      if (cq > 0 && fh > 1e-4) { const disc = bq * bq - fh * cq; if (disc > 0) { const dl = (-bq - Math.sqrt(disc)) / fh; if (dl > 0 && dl < 4) { const s0 = Math.max(dl + 0.6, -(px * fw.x + pz * fw.z) / Math.sqrt(fh)); cam.position.addScaledVector(fw, dl); const k = s0 / Math.max(0.4, s0 - dl); const nf = 2 * Math.atan(Math.tan(cam.fov * PI / 360) * k) * 180 / PI; cam.fov = Math.min(Math.max(cam.fov, nf), p.maxFov ?? 62); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); } } } }
    if (hypot(cam.position.x - CX, cam.position.z - CZ) < R - 0.15) return;
    shell.visible = true; shell.scale.set(Math.min(1.5, Math.max(1, hypot(cam.position.x - CX, cam.position.z - CZ) * 1.03 / (R * 1.28))), 1, Math.min(1.5, Math.max(1, hypot(cam.position.x - CX, cam.position.z - CZ) * 1.03 / (R * 1.28))));
    cam.getWorldDirection(smartFwd); smartFwd.y = 0; smartFwd.normalize(); const sideX = smartFwd.z, sideZ = -smartFwd.x; const along = Math.max(0.5, -(cx * smartFwd.x + cz * smartFwd.z)); // distance from the lens to the room axis, along the view
    const spread = p.smartSpread ?? 1.0; const hide = new Set();
    for (const lat of [-spread, -spread / 2, 0, spread / 2, spread]) for (const h of [0.25, 0.9, 1.6]) for (const dz of [-0.4, 0.4]) {
      smartTo.set(cam.position.x + smartFwd.x * (along + dz) + sideX * lat, FL + h, cam.position.z + smartFwd.z * (along + dz) + sideZ * lat); smartDir.copy(smartTo).sub(cam.position); const dist = smartDir.length(); smartDir.normalize(); smartRay.set(cam.position, smartDir); smartRay.far = dist; smartRay.camera = cam;
      facets.forEach((f, i) => { if (!f.visible || (p.keep || []).includes(i)) return; if (smartRay.intersectObjects(smartMeshes(f, i), false).length) hide.add(i); }); }
    hide.forEach((i) => { facets[i].visible = false; });
    if (p.railCut !== false) { const ca = atan2(cam.position.x - OAK.deck[0], cam.position.z - OAK.deck[1]); railSegs.forEach((sg) => { const d = abs(((sg.userData.mid - ca + 3 * PI) % (2 * PI)) - PI); if (d < 0.95) sg.visible = false; }); } }

  const frost = win.userData.sash.children.find((c) => c.material?.map && c.material.transparent && c.geometry.type === 'RingGeometry' && c.material.toneMapped === false);
  return eq;
}

// ---------- the lift: pulley rope, pull rope, the wicker basket with the bunny's seat ----------
function oak6lift(p) {
  const g = new THREE.Group(); const P = new THREE.Vector3(...OAK.pulley); const [lx, , lz] = [P.x, 0, P.z]; const rope = std('#CDB58A', { roughness: 1 }); const dark = std('#5E3F2A');
  const seg = (r) => { const m = mesh(new THREE.CylinderGeometry(r, r, 1, 6), rope, false); g.add(m); return m; };
  const set = (m, A, B) => { const d = B.clone().sub(A); const L = d.length(); m.position.copy(A).addScaledVector(d, 0.5); m.scale.set(1, max(0.001, L), 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  const rA = seg(0.012), rB1 = seg(0.012), rB2 = seg(0.012), rH = [seg(0.008), seg(0.008)];
  const pile = new THREE.Group(); g.add(pile); for (let i = 0; i < 4; i++) { const t = mesh(new THREE.TorusGeometry(0.1 + i * 0.015, 0.012, 6, 20), rope, false); t.rotation.x = PI / 2; t.position.set(0, 0.012 + i * 0.016, 0); pile.add(t); } pile.position.set(2.42, FL + 0.01, 2.5);
  const basket = new THREE.Group(); g.add(basket); const prof = [[0.0, 0.0], [0.3, 0.015], [0.37, 0.1], [0.4, 0.22], [0.39, 0.3]].map(([r, y]) => new THREE.Vector2(r, y));
  const wick = tex('o6wicker', 128, 128, (c, w, h) => { c.fillStyle = '#C79B5A'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#D6AB68' : '#B08848'; c.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); } }, [6, 1]);
  basket.add(mesh(new THREE.LatheGeometry(prof, 28), new THREE.MeshStandardMaterial({ map: wick, roughness: 0.9, side: THREE.DoubleSide }), false)); basket.add(at(mesh(new THREE.TorusGeometry(0.39, 0.022, 8, 32), std('#9A7038'), false), 0, 0.3, 0).rotateX(PI / 2));
  const cushion = at(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 20), std('#C84A56', { roughness: 0.95 }), false), 0, 0.11, 0); basket.add(cushion);
  const hand = tube([new THREE.Vector3(-0.39, 0.3, 0), new THREE.Vector3(-0.3, 0.62, 0), new THREE.Vector3(0, 0.74, 0), new THREE.Vector3(0.3, 0.62, 0), new THREE.Vector3(0.39, 0.3, 0)], 0.017, std('#9A7038'), 24); basket.add(hand);
  const seat = new THREE.Object3D(); seat.position.set(0, 0.1, 0); basket.add(seat);
  free(g);
  const QY = FL + 0.52; const hands = [new THREE.Vector3(lx - 0.38, QY + 0.05, lz - 0.12), new THREE.Vector3(lx - 0.42, QY - 0.12, lz - 0.14)];
  const eq = { group: g, height: 0.4, fixed: true, seats: { a: seat }, points: { hands, basket: new THREE.Vector3() }, pose(u) {
    const vis = p.show == null || u >= p.show; basket.visible = rA.visible = vis; const y = keyed(p.rise, u, 0); const sw = (p.sway === false ? 0 : 1) * min(1, abs(keyed(p.rise, u + 0.2, 0) - keyed(p.rise, u - 0.2, 0)) * 3);
    basket.position.set(lx + 0.03 * sw * sin(u * 1.3), y, lz); basket.rotation.z = 0.035 * sw * sin(u * 1.3 + 1); basket.rotation.y = p.yaw ?? 0;
    const top = new THREE.Vector3(basket.position.x, y + 0.74, lz); set(rA, new THREE.Vector3(P.x, P.y - 0.04, P.z), top);
    const Qp = hands[0]; set(rB1, new THREE.Vector3(P.x - 0.06, P.y - 0.04, P.z - 0.02), Qp); set(rB2, Qp, new THREE.Vector3(pile.position.x, FL + 0.08, pile.position.z)); set(rH[0], hands[1], Qp); set(rH[1], hands[1], new THREE.Vector3(Qp.x + 0.02, Qp.y - 0.25, Qp.z));
    pile.scale.setScalar(0.3 + 0.7 * clamp01(y / 2.4)); eq.points.basket.set(basket.position.x, y, lz); } };
  return eq;
}

const BUILD = { oak6house, oak6lift };
export function buildOak6House(e) { const f = BUILD[e.type]; if (!f) return null; const eq = f(e); return { seats: {}, ...eq }; }
