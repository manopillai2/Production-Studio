// Episode 62 v2: the village beyond the forecourt street. Six houses with different footprints, roofs (thatch, red / slate / brown tile), chimneys with smoke, framed windows with shutters,
// window boxes of autumn flowers, coloured doors, stone plinths, pickets or hedges; a chapel with a bell tower; a well on a small green. Code-built, near-white light (colour from surfaces).
// buildVillage(ST, G, ctx) adds static kit to ST (the caller bakes it) and the smoke to G; returns { update(t), houses, chapel, well }. Fronts face NORTH (the street, the farm).
import { THREE, TEX, V, col, clamp, smooth, rad, rnd, tm, VCM, VCM2, group, bx, vbx, vball, vcyl, vrod, vmesh, paint, mesh, mergeGeometries } from './Farm62Tex.js';

const { PI, sin, cos, atan2, hypot, max, min, floor } = Math;
const polyShape = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };

export const HOUSES = [ // v2 round 3: only two small village houses, far from the farm (z >= 16) and off to the sides; the chapel and the well are far too
  { id: 'H1', x: -16.0, z: 17.5, w: 3.8, d: 3.4, wall: 2.2, ridge: 3.7, wallC: '#F1E6CF', roof: 'thatch', roofC: '#C7A560', door: '#4E7A52', shut: '#6A9A6E', hd: 176, wing: null },
  { id: 'H3', x: 27.0, z: 22.0, w: 4.4, d: 3.2, wall: 2.3, ridge: 3.6, wallC: '#EBD27A', roof: 'slate', roofC: '#59616C', door: '#3E5E8A', shut: '#3E5E8A', hd: 180, wing: null },
];

export function buildVillage(ST, G, ctx) {
  const { ground = () => 0, ob, obBox, R = rnd(6280) } = ctx; const abs0 = Math.abs; const MT = { plaster: tm(TEX.plasterTex(33), { vertexColors: true }), thatch: tm(TEX.thatchTex(), { vertexColors: true, roughness: 1 }), stone: tm(TEX.roughStoneTex(), { vertexColors: true }) };
  const smokes = []; const mums = ['#E8832A', '#D8442E', '#F2C232', '#C85A8A', '#F4F0E6'];
  const roofMat = (kind) => (kind === 'thatch' ? MT.thatch : VCM);
  function gableEnds(g, w, d, wall, ridge, c, z0) { for (const s of [-1, 1]) { const sh = polyShape([[-d / 2, wall], [d / 2, wall], [0, ridge]]); const e = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false }); e.rotateY(PI / 2); e.translate(s > 0 ? w / 2 - 0.14 : -w / 2, 0, 0); paint(e, c); mesh(e.toNonIndexed(), MT.plaster, 0, 0, 0, g); } void z0; }
  function roofPanels(g, w, d, wall, ridge, kind, c) {
    const a = atan2(ridge - wall, d / 2), L = hypot(d / 2, ridge - wall) + 0.35; const th = kind === 'thatch' ? 0.22 : 0.07; const m = roofMat(kind); const out = [];
    for (const s of [-1, 1]) { const p = bx(w + 0.5, th, L, m, 0, (wall + ridge) / 2 + th * 0.4, s * (d / 4) * 1.0, g, { c, texel: 0.8 }); p.rotation.x = s * a; out.push(p);
      if (kind === 'tile' || kind === 'slate') for (let k = 1; k < 7; k++) { const u = k / 7; const row = vbx(w + 0.52, 0.02, 0.025, kind === 'tile' ? '#9A3A28' : '#454B54', 0, 0, 0, g); const yy = wall + (ridge - wall) * (1 - u) + th * 0.5 + 0.04; row.position.set(0, yy, s * (d / 2) * u); row.rotation.x = s * a; row.scale.set(1, 1, 1); } }
    vbx(w + 0.55, 0.1, 0.12, kind === 'thatch' ? '#8A6C38' : '#3A3E44', 0, ridge + 0.04, 0, g); return out;
  }
  function windowAt(g, x, y, z, ry, shutC, boxC) { const w = group(g, x, y, z, ry); vbx(0.72, 0.84, 0.08, '#F6F2E6', 0, 0, 0, w); vbx(0.56, 0.68, 0.06, '#BFD8E6', 0, 0, 0.03, w); vbx(0.56, 0.04, 0.07, '#F6F2E6', 0, 0, 0.04, w); vbx(0.04, 0.68, 0.07, '#F6F2E6', 0, 0, 0.04, w); for (const s of [-1, 1]) vbx(0.28, 0.8, 0.04, shutC, s * 0.5, 0, 0.0, w); vbx(0.7, 0.16, 0.2, '#8A5A34', 0, -0.52, 0.12, w); for (let k = 0; k < 6; k++) vball(0.06, mums[(k + floor(x * 3)) % 5], -0.26 + k * 0.104, -0.4 + 0.02 * (k % 2), 0.16, w); void boxC; }
  function house(h) {
    const g = group(ST, h.x, ground(h.x, h.z), h.z, rad(h.hd)); const { w, d, wall, ridge } = h;
    bx(w + 0.3, 0.3, d + 0.3, MT.stone, 0, 0.15, 0, g, { c: '#A9A598', texel: 1.2 }); // stone plinth
    bx(w, wall, d, MT.plaster, 0, wall / 2, 0, g, { c: h.wallC, texel: 1.6 }); gableEnds(g, w, d, wall, ridge, h.wallC);
    roofPanels(g, w, d, wall, ridge, h.roof, h.roofC);
    // beams on the walls
    for (const sz of [-1, 1]) for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) vbx(0.08, wall, 0.06, '#8A7A66', x, wall / 2, sz * (d / 2 + 0.01), g);
    // front (+z) door and windows, back (-z) windows
    const fz = d / 2 + 0.02; vbx(0.98, 1.84, 0.1, '#F6F2E6', 0, 1.22, fz, g); vbx(0.8, 1.72, 0.08, h.door, 0, 1.16, fz + 0.03, g); vball(0.04, '#D8B24A', 0.27, 1.2, fz + 0.1, g); vbx(1.2, 0.06, 0.5, '#B9B5AA', 0, 0.33, fz + 0.2, g); vbx(1.0, 0.04, 0.34, '#CFCBC0', 0, 0.36, fz + 0.16, g);
    const nx = max(1, floor((w - 1.6) / 1.4)); const slots = []; for (let k = 0; k < nx; k++) slots.push((k - (nx - 1) / 2) * 1.4 + (nx % 2 ? 0 : 0)); for (const sx of [-1, 1]) windowAt(g, sx * max(1.15, w / 2 - 0.6), 1.75, fz, 0, h.shut);
    if (h.wall > 2.8) for (const sx of [-1.1, 1.1]) windowAt(g, sx, h.wall - 0.75, fz, 0, h.shut);
    for (const sx of [-w / 4, w / 4]) windowAt(g, sx, 1.75, -d / 2 - 0.02, PI, h.shut);
    for (const sz of [-d / 4, d / 4]) { windowAt(g, w / 2 + 0.02, 1.75, sz, PI / 2, h.shut); windowAt(g, -w / 2 - 0.02, 1.75, sz, -PI / 2, h.shut); }
    // chimney with smoke
    const cx = w * 0.25, cz = -d * 0.1; vbx(0.55, ridge - wall + 0.9, 0.55, '#B8705A', cx, (ridge + wall) / 2 + 0.45 - 0.2, cz, g); vbx(0.7, 0.1, 0.7, '#6A6660', cx, ridge + 0.78, cz, g);
    const wx = h.x + (cx * cos(rad(h.hd)) + cz * sin(rad(h.hd))), wz = h.z + (-cx * sin(rad(h.hd)) + cz * cos(rad(h.hd))); smokes.push({ x: wx, y: ground(h.x, h.z) + ridge + 0.85, z: wz, ph: R() * 6 });
    if (h.wing) { const wg = h.wing; const wgx = wg.side * (w / 2 + wg.w / 2 - 0.1); bx(wg.w, wg.h, wg.d, MT.plaster, wgx, wg.h / 2, -0.3, g, { c: h.wallC, texel: 1.6 }); const r2 = bx(wg.w + 0.3, 0.07, wg.d / 2 + 0.5, roofMat(h.roof), wgx, wg.h + 0.18, -0.3 + wg.d / 4, g, { c: h.roofC, texel: 0.8 }); r2.rotation.x = 0.0; const r3 = bx(wg.w + 0.3, 0.07, wg.d / 2 + 0.5, roofMat(h.roof), wgx, wg.h + 0.18, -0.3 - wg.d / 4, g, { c: h.roofC, texel: 0.8 }); r3.rotation.x = 0.0; r2.rotation.x = 0.35; r3.rotation.x = -0.35; windowAt(g, wgx, 1.1, wg.d / 2 - 0.28, 0, h.shut); }
    // garden front: low picket fence with a gate gap, hedge at the sides, a pumpkin by the door
    if (!h.bare) { const pz = d / 2 + 1.9; for (let i = 0; i < 22; i++) { const x = -w / 2 - 0.2 + i * (w + 0.4) / 21; if (abs0(x) < 0.7) continue; vbx(0.06, 0.52, 0.02, '#F6F4EE', x, 0.26, pz, g); } for (const y of [0.15, 0.38]) { vbx((w + 0.4) / 2 - 0.55, 0.04, 0.03, '#F0EEE6', -(w + 0.4) / 4 - 0.35, y, pz, g); vbx((w + 0.4) / 2 - 0.55, 0.04, 0.03, '#F0EEE6', (w + 0.4) / 4 + 0.35, y, pz, g); }
    for (const s of [-1, 1]) { const hg = group(g, s * (w / 2 + 0.2), 0, d / 2 + 1.0, 0); hg.add(mesh(paintLump(0.45, 7000 + floor(h.x * 7), ['#6F8F3E', '#8A9A3A', '#A8A040']), VCM, 0, 0.3, 0)); hg.scale.set(0.8, 0.9, 2.2); }
    vball(0.14, '#E8832A', 0.9, 0.16, fz + 0.5, g, [1.1, 0.8, 1.1]); }
    obBox('house' + h.id, h.x - w / 2 - 0.3, h.z - d / 2 - 0.3, h.x + w / 2 + 0.3, h.z + d / 2 + 0.3, ridge);
  }
  function paintLump(r, seed, cs) { const rr = rnd(seed); const g = new THREE.IcosahedronGeometry(r, 1); const P = g.attributes.position; const cc = new Float32Array(P.count * 3); const k = cs.map(col); for (let i = 0; i < P.count; i++) { const q = 1 + 0.18 * Math.sin(P.getX(i) * 9 + rr() * 0.3) * Math.sin(P.getZ(i) * 7); P.setXYZ(i, P.getX(i) * q, P.getY(i) * q, P.getZ(i) * q); const c = k[floor(rr() * k.length)]; cc.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.count * 2), 2)); g.computeVertexNormals(); return g.toNonIndexed(); }
  for (const h of [...HOUSES, ...(ctx.extra || [])]) house(h);
  // ---- chapel (18.5, 18): nave 4 x 6, slate roof, bell tower with a spire, arched door, tall windows
  { const g = group(ST, 18.5, 0, 18, rad(180)); bx(4.2, 0.3, 6.2, MT.stone, 0, 0.15, 0, g, { c: '#A9A598' }); bx(4, 3, 6, MT.plaster, 0, 1.5, 0, g, { c: '#EFE7D4', texel: 1.6 });
    const sh = polyShape([[-2, 3], [2, 3], [0, 4.7]]); for (const z of [2.84, -3.0]) { const e = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false }); e.translate(0, 0, z); paint(e, '#EFE7D4'); mesh(e.toNonIndexed(), MT.plaster, 0, 0, 0, g); }
    const a = atan2(1.7, 2), L = hypot(2, 1.7) + 0.3; for (const s of [-1, 1]) vbx(L, 0.1, 6.5, '#59616C', s * 1.0, 3.85, 0, g).rotation.z = -s * a; vbx(0.14, 0.1, 6.5, '#3A3E44', 0, 4.72, 0, g);
    bx(1.6, 5.2, 1.6, MT.plaster, 0, 2.6 + 0.3, 3.4, g, { c: '#F2EBD8', texel: 1.6 }); const spire = new THREE.ConeGeometry(1.1, 2.6, 4); spire.rotateY(PI / 4); vmesh(spire, '#59616C', 0, 5.5 + 1.3, 3.4, g); vbx(0.9, 0.9, 0.06, '#2E2A2A', 0, 4.6, 3.4 + 0.82, g); vbx(0.06, 0.8, 0.06, '#C9A24A', 0, 8.3, 3.4, g); vbx(0.4, 0.06, 0.06, '#C9A24A', 0, 8.4, 3.4, g);
    vbx(1.1, 2.0, 0.12, '#F6F2E6', 0, 1.0 + 0.3, 3.0 + 0.82 + 0.06, g); vbx(0.9, 1.8, 0.1, '#7A3A3A', 0, 1.0 + 0.25, 3.0 + 0.9, g); for (const s of [-1, 1]) for (const z of [-1.5, 0.6]) { vbx(0.1, 1.4, 0.7, '#F6F2E6', s * 2.02, 1.7, z, g); vbx(0.06, 1.2, 0.5, '#9FB8D8', s * 2.04, 1.7, z, g); }
    obBox('chapel', 16.1, 14.5, 20.9, 21.3, 8.5); }
  // ---- the well on a little green (5.5, 10.5)
  { const g = group(ST, 5.5, 0, 10.5, 0); const ring = new THREE.CylinderGeometry(0.62, 0.7, 0.7, 16, 1, true); vmesh(ring, '#A9A598', 0, 0.35, 0, g).material = VCM2; vmesh(new THREE.TorusGeometry(0.62, 0.07, 6, 16), '#BDB9AC', 0, 0.7, 0, g).rotation.x = PI / 2; vmesh(new THREE.CircleGeometry(0.58, 14), '#2C4A5A', 0, 0.45, 0, g).rotation.x = -PI / 2;
    for (const s of [-1, 1]) vbx(0.1, 1.6, 0.1, '#7A5E42', s * 0.62, 0.8 + 0.4, 0, g); vrod([-0.7, 2.0, 0], [0, 2.5, 0], 0.04, '#7A5E42', g, 5); vrod([0.7, 2.0, 0], [0, 2.5, 0], 0.04, '#7A5E42', g, 5); vbx(0.08, 0.08, 1.4, '#7A5E42', 0, 1.8, 0, g).rotation.set(0, 0, 0); vcyl(0.06, 0.06, 1.4, '#6A5238', 0, 1.7, 0, g, 6).rotation.z = PI / 2; vcyl(0.12, 0.1, 0.18, '#8A6A48', 0.1, 1.2, 0, g, 8); vrod([0.1, 1.7, 0], [0.1, 1.3, 0], 0.01, '#5A5A5A', g, 3);
    for (const s of [-1, 1]) { const p = bx(1.1, 0.05, 1.4, VCM, s * 0.45, 2.25, 0, g, { c: '#8A6A48' }); p.rotation.z = -s * 0.55; } ob('well', 5.5, 10.5, 0.8, 2.5); }
  // ---- smoke wisps: four soft sprites per chimney, a pure function of song time
  const sm = new THREE.SpriteMaterial({ map: TEX.puffTex(), transparent: true, depthWrite: false, opacity: 0, color: '#E8EAEE' }); const puffs = []; for (const s of smokes) for (let k = 0; k < 4; k++) { const sp = new THREE.Sprite(sm.clone()); sp.visible = false; G.add(sp); puffs.push({ sp, s, k }); }
  function update(t, wind = 0.3) { for (const { sp, s, k } of puffs) { const u = ((t * 0.09 + k / 4 + s.ph) % 1 + 1) % 1; sp.visible = true; sp.position.set(s.x + u * (0.6 + 1.6 * wind) + 0.1 * sin(t + s.ph + k), s.y + u * 1.9, s.z + 0.08 * sin(t * 0.7 + k)); sp.scale.setScalar(0.25 + 0.7 * u); sp.material.opacity = 0.45 * (1 - u) * smooth(u / 0.12); } }
  update(0);
  return { update, houses: HOUSES, smokeCount: puffs.length };
}
