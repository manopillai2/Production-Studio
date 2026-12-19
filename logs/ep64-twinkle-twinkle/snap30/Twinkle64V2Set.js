// Episode 64 v2: the set. Opt-in (setting.twinkle64v2). v1 Twinkle64Set.js stays frozen; this is a trimmed copy of its KIT (Moon Nest, rug, bolster, pillows, Granny's bench, tin cup, crook posts, bunny bed)
// at the origin in KIT coordinates, so the cast keeps its v1 marks. The V2 world (Twinkle64V2Town.js, Twinkle64V2Sky.js) is rotated/shifted around the kit: the kit is rotated -30 deg about the nest
// centre and placed at NC (+8.0, 0, -0.45) in the V2 frame (PLAN-V2 section 3); the town group gets Ry(+30 deg) and a shift of -Ry(30)*NC. Marks and ground are in kit coordinates.
// STAR / MOON of Twinkle64Sky.js (module constants the v1 stage reads for look targets) are overwritten with the V2 star and moon in kit coordinates when this set is built (one stage per page).
import { THREE, mergeGeometries, TEX, V, col, clamp, smooth, up, rad, rnd, M, tm, VCM, VCM2, mesh, vmesh, ball, cyl, vcyl, vball, vtorus, torus, rod, vrod, group, bx, vbx, bake, paint, onBox, segDist, lump, glowSprite, tubeGeo } from './Twinkle64Tex.js';
import { STAR as STAR1, MOON as MOON1, CUES, skyAt, presetAt } from './Twinkle64Sky.js';
import { COUNT } from './Twinkle64Lights.js';
import { HOLLOW } from './Twinkle64Flora.js';
import { buildSkyV2 } from './Twinkle64V2Sky.js';
import { buildTownV2, liftClone } from './Twinkle64V2Town.js';
import { GRANNY_SEAT } from './Twinkle64Set.js';
export { GRANNY_SEAT, CUES };
const { PI, sin, cos, min, max, abs, hypot, floor, sqrt, exp, atan2 } = Math;
const NEST = { r: 0.85, top: 0.03 }, RUG = { r: 1.4, top: 0.01 };
export const NC = { x: 8.0, z: -0.45 }, KIT_ROT = rad(-30);
export const ground2 = (x, z) => { const r = hypot(x, z); return max(r < NEST.r + 0.02 ? NEST.top * (1 - smooth((r - NEST.r) / 0.02)) : 0, r < RUG.r ? RUG.top : 0); };
export const kitToWorld = (x, z) => { const a = KIT_ROT, c = cos(a), s = sin(a); return [NC.x + x * c + z * s, NC.z - x * s + z * c]; };
export const worldToKit = (X, Z) => { const a = -KIT_ROT, c = cos(a), s = sin(a), x = X - NC.x, z = Z - NC.z; return [x * c + z * s, -x * s + z * c]; };

export function buildTwinkle64V2() {
  const G = new THREE.Group(); G.name = 'twinkle64v2'; const R = rnd(64);
  const ST = new THREE.Group();
  const S = { group: G, props: {}, OBSTACLES: [], marks: {}, ground: ground2, skyAt, presetAt, SEAT: GRANNY_SEAT };
  const ob = (name, x, z, r, h = 1.5, extra = {}) => S.OBSTACLES.push({ name, x, z, r, h, ...extra });
  const obBox = (name, x0, z0, x1, z1, h = 1.5, y0 = 0, extra = {}) => S.OBSTACLES.push({ name, x0, z0, x1, z1, h, y0, ...extra });

  const T = { quilt: TEX.quiltTex(), rug: TEX.rugTex(95), knit: TEX.knitTex(), wood: TEX.woodTex(41, [188, 176, 160]) };
  T.quilt.repeat.set(2.2, 2.2); T.quilt.offset.set(-0.6, -0.6); T.rug.repeat.set(1.4, 1.4); T.rug.offset.set(-0.2, -0.2); T.knit.repeat.set(0.9, 0.9);
  const mat = { quilt: tm(T.quilt, { roughness: 0.95 }), rug: tm(T.rug, { roughness: 0.98 }), knit: tm(T.knit, { roughness: 1 }) };
  // ---------------------------------------------------------------- the moon nest N: flush quilted mattress r 0.85, top 0.03; bolster BO (arc r 0.72, tube 0.15, top 0.33); pillows P1 lilac / P2 mint; round rug RG dia 2.8
  { const rg = mesh(new THREE.CylinderGeometry(RUG.r, RUG.r, 0.01, 48), mat.rug, 0, 0.005, 0, ST); rg.castShadow = false; // RG (0, 0.005, 0)
    vtorus(RUG.r - 0.02, 0.006, '#C98FA0', 0, 0.006, 0, ST, PI * 2, 48).rotation.x = PI / 2; // the rug's rose binding, inside the 0.01 line
    const nest = mesh(new THREE.CylinderGeometry(NEST.r, NEST.r, NEST.top, 48), mat.quilt, 0, NEST.top / 2, 0, ST); nest.castShadow = false; // flush mattress (top 0.03: 0.12 would be 57 % of Teo's 0.21 m leg)
    vtorus(NEST.r - 0.004, 0.012, '#FFF6E8', 0, 0.016, 0, ST, PI * 2, 48).rotation.x = PI / 2; // white piping round the rim, below the 0.03 top
    const A0 = atan2(-0.52, -0.50), /* r5: west end shortened 0.2 m (Granny's left foot sank into the pink end ball) */ A1 = atan2(-0.68, 0.25); const pts = []; for (let k = 0; k <= 22; k++) { const a = A0 + (A1 - A0) * k / 22; pts.push(V(cos(a) * 0.72, 0.18, sin(a) * 0.72)); } // BO: the arc from (-0.62,-0.36) via (0,-0.72) to (0.25,-0.68)
    const bcol = ['#F4B6C6', '#FBF3E4', '#BFE6D2', '#FBF3E4']; const bg = tubeGeo(pts, (u, a) => 0.15 * (u < 0.03 ? 0.7 + 10 * u : u > 0.97 ? 0.7 + 10 * (1 - u) : 1), (c, u, a) => c.set(bcol[floor(u * 22) % 4]).multiplyScalar(0.9 + 0.1 * sin(a * 2)), 12);
    ST.add(mesh(bg, VCM, 0, 0, 0)); for (const k of [0, 1]) { const p = pts[k ? pts.length - 1 : 0]; vball(0.105, k ? '#BFE6D2' : '#F4B6C6', p.x, p.y, p.z, ST, [1, 1, 1], 10, 7); } // rounded bolster ends
    for (let k = 0; k <= 22; k += 4) { const p = pts[k]; ob(`bolster${k}`, p.x, p.z, 0.17, 0.33, { y0: NEST.top }); }
    const pil = (name, x, y, z, c1, c2, ry, tilt) => { const p = mesh(lump(0.17, 2, [1.0, 0.45, 0.76], 640 + floor(x * 10), (c, nx, ny) => c.set(c1).lerp(col(c2), clamp(0.5 + 0.5 * ny)), 0.06), VCM, x, y, z, ST); p.rotation.y = ry; p.rotation.x = tilt; vbx(0.012, 0.012, 0.012, '#FFF6E8', x, y + 0.075, z, ST); S.props[name] = { group: group(G, x, y, z, ry) }; };
    pil('P1', -0.30, 0.40, -0.60, '#C9B6E8', '#E4D8F6', -0.35, -0.12); pil('P2', 0.02, 0.40, -0.64, '#BFE6D2', '#DDF3E8', 0.1, -0.1); // P1 lilac, P2 mint (resting on the bolster, bottoms at 0.33)
    S.props.nest = { group: group(G, 0, 0, 0) }; }

  // ---------------------------------------------------------------- GB: Granny's sky-blue bench (seat x -1.32..-0.92, z -0.65..0.35), crescent-moon back; seat height = ep 60 Granny's measured seat
  { const sb = '#8EC5E8', sd = '#7DB6DC', cm = '#F6E9B8'; const sy = GRANNY_SEAT;
    vbx(0.65, 0.03, 1.0, sb, -1.245, sy - 0.125, -0.15, ST); // clip fix: board and back moved 0.20 m west so her back clears the backrest // seat board, full depth (r6: she sits on its front half, flush)
    for (const [x, z] of [[-1.53, -0.60], [-0.96, -0.60], [-1.53, 0.30], [-0.96, 0.30]]) vbx(0.05, sy - 0.11, 0.05, sd, x, (sy - 0.11) / 2, z, ST); vbx(0.03, 0.04, 0.9, sd, -1.53, 0.16, -0.15, ST); // clip fix r2: cross stretchers removed (her seated feet cleared them by less than 3 cm) // legs and stretchers
    const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0.5, 0); sh.lineTo(0.5, 0.42); sh.quadraticCurveTo(0.5, 0.60, 0.0, 0.62); sh.quadraticCurveTo(-0.5, 0.60, -0.5, 0.42); sh.closePath(); // back profile (z, height above the seat)
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); bg.rotateY(-PI / 2); bg.translate(-1.53, sy, -0.15); ST.add(mesh(paint(bg, sb), VCM, 0, 0, 0));
    const cs = new THREE.Shape(); { const Ro = 0.14, ri = 0.115, cy = 0.05; const yI = (Ro * Ro - ri * ri + cy * cy) / (2 * cy); const xI = sqrt(Ro * Ro - yI * yI); const a0 = atan2(yI, xI); const p = [];
      for (let k = 0; k <= 30; k++) { const a = (PI - a0) + (k / 30) * (PI + 2 * a0); p.push([cos(a) * Ro, sin(a) * Ro]); } const b0 = atan2(yI - cy, xI), b1 = atan2(yI - cy, -xI); for (let k = 0; k <= 30; k++) { const a = b0 - (k / 30) * ((b0 - b1 + 2 * PI) % (2 * PI)); p.push([cos(a) * ri, cy + sin(a) * ri]); }
      p.forEach(([x, y], i) => (i ? cs.lineTo(x, y) : cs.moveTo(x, y))); cs.closePath(); }
    const cg = new THREE.ExtrudeGeometry(cs, { depth: 0.012, bevelEnabled: false }); cg.rotateZ(PI); cg.rotateY(-PI / 2); cg.translate(-1.498, sy + 0.38, -0.15); ST.add(mesh(paint(cg, cm), VCM, 0, 0, 0)); // the crescent, horns up, on the east face of the back
    obBox('bench', -1.61, -0.66, -0.98, 0.36, sy); obBox('benchBack', -1.59, -0.66, -1.51, 0.36, sy + 0.62, sy);
    S.props.GB = { group: group(G, -1.04, 0, -0.15, rad(75)), seat: sy }; }

  // ---------------------------------------------------------------- TC: tin cup with five dandelion clocks in Granny's lap (-0.98, seat+0.15, -0.15); the fifth is handed over (props.clock)
  { const lapY = GRANNY_SEAT + 0.02; const tc = group(G, -0.95, GRANNY_SEAT + 0.02, 0.36); /* on the seat beside her hip (0.37 m from her pelvis, at her right knee, in front of the lantern; was in her lap, inside her body) */ tc.name = 'twinkle64_tinCup';
    const tin = new THREE.MeshStandardMaterial({ color: '#C9D3DE', roughness: 0.4, metalness: 0.5 });
    mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.1, 18, 1, true), tin, 0, 0.05, 0, tc).material.side = THREE.DoubleSide; mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.006, 18), tin, 0, 0.003, 0, tc); mesh(new THREE.TorusGeometry(0.052, 0.005, 6, 18), tin, 0, 0.1, 0, tc).rotation.x = PI / 2;
    // dandelion clock: a fine stem and a ball of pappus spikes (one merged head), pale cream
    const head = (() => { const parts = []; const n = 46; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = sqrt(1 - y * y), a = i * 2.39996; const g = new THREE.CylinderGeometry(0.0012, 0.0016, 0.034, 3, 1); g.translate(0, 0.017, 0); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(cos(a) * r, y, sin(a) * r)); g.applyQuaternion(q); g.translate(cos(a) * r * 0.01, y * 0.01, sin(a) * r * 0.01); parts.push(paint(g.toNonIndexed(), '#FAF8EE'));
      const t = new THREE.SphereGeometry(0.0036, 4, 3); t.translate(cos(a) * r * 0.036, y * 0.036, sin(a) * r * 0.036); parts.push(paint(t.toNonIndexed(), '#FFFFFF')); } const c = new THREE.SphereGeometry(0.012, 8, 6); parts.push(paint(c.toNonIndexed(), '#D8D4BC')); return mergeGeometries(parts.map((g) => { g.deleteAttribute('uv'); return g; })); })();
    head.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(head.attributes.position.count * 2), 2));
    const clocks = []; const mk = (i, x, z, lean, hgt) => { const g = group(tc, x, 0.01, z); g.rotation.z = lean; g.rotation.x = (i % 2 ? 1 : -1) * 0.1; const stem = new THREE.CylinderGeometry(0.0022, 0.003, hgt, 4); stem.translate(0, hgt / 2, 0); g.add(mesh(paint(stem, '#6E9A52'), VCM, 0, 0, 0));
      const hd = new THREE.Object3D(); hd.position.set(0, hgt, 0); g.add(hd); const pap = mesh(head, VCM, 0, 0, 0, hd); pap.castShadow = false; clocks.push({ group: g, head: hd, pappus: pap, stemLen: hgt }); return clocks[clocks.length - 1]; };
    mk(0, -0.02, 0.01, 0.16, 0.30); mk(1, 0.02, -0.01, -0.14, 0.27); mk(2, 0.0, 0.02, 0.05, 0.33); mk(3, 0.025, 0.015, -0.28, 0.25); const hand = mk(4, -0.025, -0.015, 0.2, 0.31);
    S.props.tinCup = { group: tc, clocks }; S.props.clock = { ...hand, grip: V(0, 0.12, 0), update: (t) => { hand.pappus.scale.setScalar(1 - 0.86 * up(t, CUES.seeds, 5.0)); } }; } // the handed-over clock: the pappus thins as the seeds fly 207-212; grip = 0.12 m up the stem

  // ---------------------------------------------------------------- LP-W (-1.55, 0, -0.95), LP-E (1.05, 0, 0.75): shepherd-crook posts 1.55 m with lilac voile drapes and hanging wooden stars
  const voiles = []; const woodStars = [];
  for (const [nm, px, pz] of [['LP_W', -1.55, -0.95], ['LP_E', 1.05, 0.75]]) { const pg = group(G, px, 0, pz); pg.name = `twinkle64_${nm}`; const pc = '#7A8CA4';
    vcyl(0.075, 0.09, 0.03, '#6A7A90', 0, 0.015, 0, ST).position.set(px, 0.015, pz); vrod([px, 0.03, pz], [px, 1.45, pz], 0.011, pc, ST, 6); // base and post
    { const g = new THREE.TorusGeometry(0.1, 0.009, 6, 16, PI * 1.1); g.rotateZ(PI * 0.1); const m = vmesh(g, pc, px + 0.1, 1.45, pz, ST); void m; } vball(0.016, '#B8C4D4', px + 0.1 + 0.1 * cos(PI * 0.1), 1.45 + 0.1 * sin(PI * 0.1), pz, ST); // the crook
    // lilac voile: a segmented plane hanging from the crook (swayed in update), translucent
    const vg = new THREE.PlaneGeometry(0.42, 0.78, 4, 8); vg.translate(0, -0.39, 0); const vm = new THREE.MeshStandardMaterial({ color: '#D9CCF2', roughness: 0.9, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }); const vo = new THREE.Mesh(vg, vm); vo.position.set(px + 0.2, 1.46, pz); vo.castShadow = false; vo.name = `${nm}_voile`; G.add(vo);
    voiles.push({ mesh: vo, base: Float32Array.from(vg.attributes.position.array), ph: px }); const sg = group(G, px + 0.2, 1.46, pz);
    // hanging wooden stars on threads
    for (const [dx, len, sc, c] of [[0.17, 0.30, 1.0, '#E6C98A'], [-0.09, 0.45, 0.8, '#D9B77A']]) { const sp = group(sg, dx, 0, 0); const th = new THREE.CylinderGeometry(0.0012, 0.0012, len, 3); th.translate(0, -len / 2, 0); sp.add(mesh(paint(th, '#F4F0E4'), VCM, 0, 0, 0));
      const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = PI / 2 + k * PI / 5, r = (k % 2 ? 0.02 : 0.05) * sc; (k ? st.lineTo(cos(a) * r, sin(a) * r) : st.moveTo(cos(a) * r, sin(a) * r)); } st.closePath(); const sgm = new THREE.ExtrudeGeometry(st, { depth: 0.012, bevelEnabled: false }); sgm.translate(0, -len - 0.05 * sc, -0.006); sp.add(mesh(paint(sgm, c), VCM, 0, 0, 0)); woodStars.push({ g: sp, ph: dx * 9 + px }); }
    ob(nm, px, pz, 0.09, 1.55, { low: false }); S.props[nm] = { group: pg, top: V(px, 1.52, pz) }; }

  // ---------------------------------------------------------------- BB: the Baby Bunny's woven bed (0.10, 0, -3.55) dia 0.46, rim 0.09, cushion 0.06, fixed knitted blanket on the north half
  { const bb = group(ST, 0.10, 0, -3.55); const wick = ['#D8BC84', '#C9A874', '#D2B27C', '#C4A06C'];
    for (let i = 0; i < 4; i++) vtorus(0.225 - (i === 3 ? 0.006 : 0), 0.0215, wick[i], 0, 0.022 + i * 0.022, 0, bb, PI * 2, 24).rotation.x = PI / 2; // woven rim rings to 0.09
    vcyl(0.205, 0.2, 0.02, '#B89A64', 0, 0.01, 0, bb, 24); bb.add(mesh(lump(0.2, 2, [1, 0.12, 1], 66, (c, nx, ny) => c.set('#F6EAD2').lerp(col('#FFF8EA'), clamp(0.5 + 0.5 * ny)), 0.03), VCM, 0, 0.05, 0)); // cushion, top 0.06
    const bl = new THREE.CylinderGeometry(0.205, 0.205, 0.03, 24, 1, false, PI / 2, PI); ST.add(mesh(bl, mat.knit, 0.10, 0.062, -3.55)); // knitted blanket on the north half, top 0.09 (rim height): the pat target at 81.2 and 85.1
    ob('bunnyBed', 0.10, -3.55, 0.25, 0.09, { low: true }); S.props.bunnyBed = { group: group(G, 0.10, 0, -3.55), blanket: { x: 0.10, y: 0.09, z: -3.64 } }; }

  bake(ST, G, { lookX: 0, lookZ: -1.5, far: 25 });
  G.traverse((o) => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) o.material = liftClone(o.material, 0.16); });
  const ROT = -KIT_ROT; const town = buildTownV2(); town.group.rotation.y = ROT; town.group.position.copy(V(NC.x, 0, NC.z).applyAxisAngle(V(0, 1, 0), ROT).multiplyScalar(-1)); G.add(town.group); S.town = town; S.OBSTACLES.push(...town.OBSTACLES);
  const skyObj = buildSkyV2(G, R); skyObj.group.rotation.y = ROT; S.sky = skyObj; S.star = skyObj.star; S.moon = skyObj.moon;
  { const toKit = (v) => v.clone().applyAxisAngle(V(0, 1, 0), ROT); const s = toKit(skyObj.STAR_DIR), m = toKit(skyObj.MOON_DIR); STAR1.copy(s); MOON1.copy(m); S.STAR = s; S.MOON = m; }
  const STAR = S.STAR, MOON = S.MOON;
  // ---------------------------------------------------------------- marks (PLAN.md section 5, exact) and anchors
  const mk = (x, z, h, extra = {}) => ({ x, z, h, y: ground2(x, z), ...extra });
  S.marks = {
    T0: mk(-1.10, -1.42, -13), A_T: mk(-1.85, -3.70, 10, { y: 0.01, hSing: 10 }), W1: mk(-0.30, -4.10, 80), B_T: mk(0.47, -3.93, -45), B_T2: mk(0.75, -3.45, 50), C_T: mk(2.10, -2.40, 137, { hAfter: 15 }), HOME1: mk(1.05, -0.50, 200), HOME2: mk(0.35, -0.18, 250),
    TS: mk(-0.45, -0.05, -15, { y: 0.045, recline: 10, backGap: 0.03 }), BS: mk(0.30, -0.08, -90, { y: 0.03 }), BB: mk(0.10, -3.55, 0, { y: 0.06, top: 0.09 }), C_B: mk(2.30, -1.95, 205), BUNNY_W1: mk(1.35, -2.10, 200), BUNNY_H1: mk(1.30, -0.20, 250), BUNNY_H2: mk(0.35, 0.15, 270),
    GB: { x: -1.04, y: GRANNY_SEAT, z: -0.15, h: 75, seat: GRANNY_SEAT, top: GRANNY_SEAT }, TC: { x: -0.95, y: GRANNY_SEAT + 0.02, z: 0.36, h: 0 }, HANDOVER: { x: -0.58, y: 0.50, z: 0.06, h: 0 }, LN: { x: -1.12, y: GRANNY_SEAT, z: 0.22, h: 0, knob: { x: -1.04, y: GRANNY_SEAT + 0.14, z: 0.22 } },
    LP_W: mk(-1.55, -0.95, 0), LP_E: mk(1.05, 0.75, 0), GATE: mk(-2.10, -5.0, 0), HY: mk(-1.30, -4.65, 0), FH: mk(HOLLOW.x, HOLLOW.z, 0), FS: { x: 2.95, y: 1.25, z: -3.40, h: 0 },
    F1: { x: COUNT[0].pos[0], y: COUNT[0].pos[1], z: COUNT[0].pos[2], h: 0 }, F2: { x: COUNT[1].pos[0], y: COUNT[1].pos[1], z: COUNT[1].pos[2], h: 0 }, F3: { x: COUNT[2].pos[0], y: COUNT[2].pos[1], z: COUNT[2].pos[2], h: 0 },
    OW: { x: -5.8, y: 3.2, z: -2.4, h: 15 }, HO: mk(-6.2, 5.6, 135), STAR: { x: STAR.x, y: STAR.y, z: STAR.z, h: 0 }, MOON: { x: MOON.x, y: MOON.y, z: MOON.z, h: 0 },
  };
  S.marks.STAR = { x: S.STAR.x, y: S.STAR.y, z: S.STAR.z, h: 0 }; S.marks.MOON = { x: S.MOON.x, y: S.MOON.y, z: S.MOON.z, h: 0 };
  S.lamps = []; S.lightPools = [];
  S.update = (t) => {
    skyObj.update(t); town.update(t);
    const br = 0.35 + 0.65 * (smooth((t - 120.96) / 1.0) * (1 - smooth((t - 127) / 1.5)));
    voiles.forEach((v) => { const P = v.mesh.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = v.base[i * 3 + 1]; const k = (-y / 0.78); P.setZ(i, 0.025 * k * sin(t * 1.3 + y * 5 + v.ph) * br + 0.01 * sin(t * 0.7 + v.base[i * 3] * 9)); P.setX(i, v.base[i * 3] + 0.02 * k * sin(t * 0.9 + v.ph) * br); } P.needsUpdate = true; });
    woodStars.forEach((w) => { w.g.rotation.z = 0.06 * sin(t * 1.1 + w.ph) * br; w.g.rotation.x = 0.05 * sin(t * 0.8 + w.ph * 1.3) * br; });
    S.props.clock.update(t); S.light = presetAt(t);
  };
  S.update(0);
  return S;
}
