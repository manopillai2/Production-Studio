// Episode 43 preview v2 (user: "the toys in the store look artificial, not only small boxes"): real-looking toys with faces,
// wheels and details, and a leafy potted holly for the shopfront. Helpers are injected from Bells6Set.js (H). Origin at the base.
import * as THREE from 'three';

export function buildToys(H) {
  const { std, velvet, lacquer, lit, metalGold, mesh, at, box, ball, cyl, torus, tube, canvasTex, SNOW, rnd, V, col, PI, sin, cos, max } = H;
  const fur = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 1, sheen: 1, sheenRoughness: 0.45, sheenColor: col(c).lerp(col('#fff'), 0.45) });
  const black = lacquer('#1B120C', { roughness: 0.1 }), wood = std('#D2A066', { roughness: 0.55 }), skin = std('#F3C9A4', { roughness: 0.7 }), gold = metalGold();
  const eyes = (g, y, z, dx, r = 0.009) => { for (const s of [-1, 1]) { g.add(at(ball(r, black), s * dx, y, z)); g.add(at(ball(r * 0.32, lit('#ffffff', 1.1)), s * dx - r * 0.3, y + r * 0.35, z + r * 0.85)); } };
  const wheel = (r, c = '#C8203A') => { const w = new THREE.Group(); const t = cyl(r, r, r * 0.5, lacquer(c), 20); t.rotation.x = PI / 2; const h = cyl(r * 0.3, r * 0.3, r * 0.6, gold, 10); h.rotation.x = PI / 2; w.add(t, h); return w; };

  const teddy = (c = '#B7814C') => { const g = new THREE.Group(); const m = fur(c), pale = fur('#EBD3AE');
    g.add(at(ball(0.072, m, 1, 1.12, 0.9), 0, 0.085, 0), at(ball(0.042, pale, 1, 1.15, 0.5), 0, 0.08, 0.05), at(ball(0.062, m), 0, 0.2, 0.005));
    for (const s of [-1, 1]) g.add(at(ball(0.025, m, 1, 1, 0.6), s * 0.047, 0.255, 0), at(ball(0.013, pale, 1, 1, 0.4), s * 0.047, 0.255, 0.014), at(ball(0.027, m, 0.9, 1.7, 0.9), s * 0.082, 0.105, 0.02), at(ball(0.033, m, 1, 0.9, 1.45), s * 0.046, 0.032, 0.055), at(ball(0.018, pale, 1, 1, 0.35), s * 0.046, 0.033, 0.104));
    g.add(at(ball(0.029, pale, 1.15, 0.85, 0.9), 0, 0.183, 0.052), at(ball(0.011, black, 1.3, 0.9, 1), 0, 0.195, 0.078)); eyes(g, 0.215, 0.058, 0.023, 0.0085);
    for (const s of [-1, 1]) { const loop = ball(0.02, velvet('#C8203A'), 1.4, 0.75, 0.45); loop.rotation.z = s * 0.45; g.add(at(loop, s * 0.022, 0.142, 0.062)); } g.add(at(ball(0.01, velvet('#C8203A')), 0, 0.14, 0.07)); return g; };

  const ragdoll = (dress = '#D9486A', hair = '#C0582A') => { const g = new THREE.Group(); const d = velvet(dress);
    const skirt = mesh(new THREE.ConeGeometry(0.078, 0.14, 22), d); g.add(at(skirt, 0, 0.1, 0), at(cyl(0.03, 0.036, 0.06, d, 16), 0, 0.165, 0), at(torus(0.07, 0.007, velvet('#FFF4E2')), 0, 0.034, 0));
    g.children.at(-1).rotation.x = PI / 2;
    for (const s of [-1, 1]) { const arm = cyl(0.01, 0.01, 0.09, skin, 8); arm.rotation.z = s * 0.85; g.add(at(arm, s * 0.06, 0.15, 0), at(ball(0.014, skin), s * 0.095, 0.12, 0), at(ball(0.022, lacquer('#5A2E22'), 1, 0.7, 1.4), s * 0.028, 0.016, 0.03)); }
    g.add(at(ball(0.055, skin), 0, 0.245, 0), at(ball(0.059, std(hair, { roughness: 1 }), 1.04, 0.82, 0.96), 0, 0.268, -0.012));
    for (const s of [-1, 1]) g.add(at(ball(0.027, std(hair, { roughness: 1 }), 0.9, 1.3, 0.9), s * 0.062, 0.222, -0.004), at(ball(0.012, velvet('#FFF4E2')), s * 0.058, 0.255, 0.006), at(ball(0.009, lit('#F29A92'), 1, 0.7, 0.4), s * 0.033, 0.23, 0.047));
    eyes(g, 0.248, 0.05, 0.018, 0.007); g.add(at(torus(0.012, 0.0025, lacquer('#C0394A'), PI), 0, 0.226, 0.052)); g.children.at(-1).rotation.z = PI; return g; };

  const train = () => { const g = new THREE.Group(); g.add(at(box(0.2, 0.025, 0.09, wood, 0.008), 0, 0.045, 0));
    const boiler = cyl(0.038, 0.038, 0.11, lacquer('#2E5FA8'), 20); boiler.rotation.z = PI / 2; g.add(at(boiler, 0.03, 0.095, 0), at(box(0.07, 0.095, 0.085, lacquer('#C8203A'), 0.012), -0.06, 0.105, 0), at(box(0.09, 0.018, 0.1, lacquer('#F4C04A'), 0.006), -0.06, 0.162, 0));
    for (const s of [-1, 1]) g.add(at(box(0.035, 0.032, 0.004, lit('#FFE9B0', 1.0), 0.002), -0.06, 0.12, s * 0.044));
    g.add(at(cyl(0.02, 0.012, 0.055, black, 14), 0.055, 0.155, 0), at(ball(0.017, gold), 0.015, 0.138, 0), at(ball(0.018, lit('#FFE6A0', 1.3), 0.6, 1, 1), 0.087, 0.095, 0));
    for (const x of [-0.065, 0.005, 0.065]) for (const s of [-1, 1]) g.add(at(wheel(0.028, '#2F6E5A'), x, 0.028, s * 0.052)); return g; };

  const duck = () => { const g = new THREE.Group(); const y = lacquer('#F7C531'); g.add(at(ball(0.06, y, 1.35, 0.95, 1), 0, 0.09, 0), at(ball(0.04, y), 0.055, 0.17, 0), at(ball(0.02, lacquer('#EE7B22'), 1.5, 0.55, 1), 0.098, 0.162, 0), at(ball(0.035, lacquer('#E0A81E'), 1.3, 0.7, 0.35), -0.01, 0.095, 0.058));
    for (const s of [-1, 1]) g.add(at(ball(0.0075, black), 0.072, 0.185, s * 0.034)); g.add(at(box(0.16, 0.018, 0.07, lacquer('#3E9B5A'), 0.006), 0, 0.032, 0));
    for (const x of [-0.055, 0.055]) for (const s of [-1, 1]) g.add(at(wheel(0.022), x, 0.022, s * 0.042)); return g; };

  const rocket = () => { const g = new THREE.Group(); const body = mesh(new THREE.LatheGeometry([[0.001, 0], [0.032, 0.004], [0.046, 0.06], [0.044, 0.13], [0.03, 0.18], [0.001, 0.215]].map(([x, y]) => new THREE.Vector2(x, y)), 28), lacquer('#E9EEF5')); body.position.y = 0.04; g.add(body, at(mesh(new THREE.ConeGeometry(0.032, 0.055, 24), lacquer('#C8203A')), 0, 0.245, 0), at(torus(0.02, 0.006, gold), 0, 0.15, 0.043), at(ball(0.017, lacquer('#7FC4F0'), 1, 1, 0.4), 0, 0.15, 0.043));
    for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2; const fin = box(0.012, 0.075, 0.045, lacquer('#C8203A'), 0.004); fin.rotation.y = a; g.add(at(fin, sin(a) * 0.052, 0.045, cos(a) * 0.052)); } return g; };

  const drum = () => { const g = new THREE.Group(); g.add(at(cyl(0.072, 0.072, 0.09, lacquer('#C8203A'), 28), 0, 0.048, 0), at(cyl(0.075, 0.075, 0.012, std('#FFF3D8'), 28), 0, 0.097, 0)); for (const y of [0.006, 0.092]) { const r = torus(0.074, 0.006, gold); r.rotation.x = PI / 2; g.add(at(r, 0, y, 0)); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; const c = cyl(0.003, 0.003, 0.1, std('#FFF3D8'), 6); c.rotation.z = i % 2 ? 0.5 : -0.5; c.rotation.y = a; g.add(at(c, sin(a) * 0.074, 0.049, cos(a) * 0.074)); }
    for (const s of [-1, 1]) { const stick = cyl(0.006, 0.006, 0.12, wood, 8); stick.rotation.z = s * 1.15; g.add(at(stick, s * 0.02, 0.118, 0), at(ball(0.013, wood), s * 0.074, 0.141, 0)); } return g; };

  const rings = () => { const g = new THREE.Group(); g.add(at(cyl(0.065, 0.07, 0.018, wood, 24), 0, 0.009, 0), at(cyl(0.009, 0.009, 0.19, wood, 10), 0, 0.105, 0)); ['#E0394E', '#F08A2A', '#F4C04A', '#3E9B5A', '#3A7BD5'].forEach((c, i) => { const r = torus(0.052 - i * 0.007, 0.016 - i * 0.0012, lacquer(c)); r.rotation.x = PI / 2; g.add(at(r, 0, 0.034 + i * 0.028, 0)); }); g.add(at(ball(0.018, lacquer('#8A5AC8')), 0, 0.205, 0)); return g; };

  const letter = (ch, c) => new THREE.MeshStandardMaterial({ roughness: 0.55, map: canvasTex(128, 128, (x) => { x.fillStyle = '#FFF1D6'; x.fillRect(0, 0, 128, 128); x.strokeStyle = c; x.lineWidth = 16; x.strokeRect(8, 8, 112, 112); x.fillStyle = c; x.font = 'bold 78px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 64, 70); }) });
  const blocks = () => { const g = new THREE.Group(); [['A', '#C8203A', -0.037, 0.036, 0.1], ['B', '#2E5FA8', 0.038, 0.036, -0.15], ['C', '#2F6E5A', 0.002, 0.107, 0.35]].forEach(([ch, c, x, y, r]) => { const b = mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), letter(ch, c)); b.rotation.y = r; g.add(at(b, x, y, 0)); }); return g; };

  const nutcracker = () => { const g = new THREE.Group(); g.add(at(box(0.09, 0.025, 0.07, lacquer('#2F6E5A'), 0.006), 0, 0.012, 0)); for (const s of [-1, 1]) g.add(at(cyl(0.015, 0.015, 0.07, black, 10), s * 0.019, 0.06, 0), at(cyl(0.011, 0.011, 0.085, lacquer('#C8203A'), 10), s * 0.049, 0.14, 0), at(ball(0.012, skin), s * 0.049, 0.092, 0));
    g.add(at(cyl(0.033, 0.036, 0.09, lacquer('#C8203A'), 18), 0, 0.14, 0), at(torus(0.035, 0.004, gold), 0, 0.105, 0), at(ball(0.032, skin), 0, 0.213, 0), at(cyl(0.03, 0.033, 0.062, black, 18), 0, 0.262, 0), at(ball(0.011, gold), 0, 0.298, 0), at(box(0.045, 0.012, 0.012, std('#F7F3EE'), 0.004), 0, 0.2, 0.03), at(ball(0.017, std('#F7F3EE'), 1, 1.2, 0.6), 0, 0.178, 0.024)); g.children.find((o) => o.geometry?.type === 'TorusGeometry').rotation.x = PI / 2; eyes(g, 0.22, 0.028, 0.012, 0.0055); return g; };

  const globe = () => { const g = new THREE.Group(); g.add(at(cyl(0.05, 0.062, 0.035, wood, 22), 0, 0.018, 0), at(mesh(new THREE.ConeGeometry(0.025, 0.07, 14), std('#2B7A4B')), -0.008, 0.077, 0), at(ball(0.017, std('#F7F3EE')), 0.024, 0.054, 0.01), at(ball(0.012, std('#F7F3EE')), 0.024, 0.078, 0.01)); const glass = new THREE.Mesh(new THREE.SphereGeometry(0.065, 28, 18), new THREE.MeshPhysicalMaterial({ color: '#E6F4FF', transparent: true, opacity: 0.22, roughness: 0.04, clearcoat: 1, depthWrite: false })); g.add(at(glass, 0, 0.092, 0)); return g; };

  const spinTop = () => { const g = new THREE.Group(); const m = mesh(new THREE.LatheGeometry([[0.001, 0], [0.012, 0.012], [0.065, 0.062], [0.067, 0.082], [0.035, 0.105], [0.009, 0.11], [0.009, 0.145], [0.001, 0.148]].map(([x, y]) => new THREE.Vector2(x, y)), 28), lacquer('#8A5AC8')); m.rotation.z = 0.2; g.add(m); for (const [y, r, c] of [[0.062, 0.066, '#F4C04A'], [0.082, 0.067, '#FFF1D6']]) { const t = torus(r, 0.005, lacquer(c)); t.rotation.x = PI / 2; t.rotation.y = 0.2; g.add(at(t, -sin(0.2) * y, cos(0.2) * y, 0)); } return g; };

  const beachBall = () => { const g = new THREE.Group(); const cs = ['#E0394E', '#FFF1D6', '#3A7BD5', '#F4C04A', '#3E9B5A', '#FFF1D6']; cs.forEach((c, i) => { const m = mesh(new THREE.SphereGeometry(0.062, 8, 18, (i / 6) * PI * 2, PI / 3), lacquer(c)); g.add(at(m, 0, 0.062, 0)); }); return g; };

  const boat = () => { const g = new THREE.Group(); g.add(at(ball(0.085, lacquer('#2E5FA8'), 1.35, 0.42, 0.6), 0, 0.04, 0), at(box(0.17, 0.012, 0.075, wood, 0.004), 0, 0.07, 0), at(cyl(0.004, 0.004, 0.17, wood, 6), 0, 0.155, 0)); const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(0.085, 0); tri.lineTo(0, 0.13); tri.closePath(); g.add(at(new THREE.Mesh(new THREE.ShapeGeometry(tri), std('#FFF4E2', { side: THREE.DoubleSide })), 0.006, 0.095, 0), at(box(0.04, 0.022, 0.003, velvet('#C8203A'), 0.001), -0.022, 0.232, 0)); return g; };

  const ALL = [() => teddy(), () => train(), () => ragdoll(), () => rocket(), () => blocks(), () => duck(), () => drum(), () => nutcracker(), () => rings(), () => teddy('#E8C8A0'), () => boat(), () => ragdoll('#3A7BD5', '#4A2C1A'), () => globe(), () => beachBall(), () => spinTop()];

  /** A shopfront pot: glazed pot with a rim and bow, a cone-shaped holly bush made of real leaves, berries, a little snow. */
  const pottedHolly = (seed = 1, glaze = '#B5283D') => { const g = new THREE.Group();
    g.add(mesh(new THREE.LatheGeometry([[0.001, 0], [0.11, 0], [0.12, 0.015], [0.135, 0.09], [0.162, 0.22], [0.168, 0.25], [0.19, 0.255], [0.192, 0.295], [0.17, 0.3], [0.155, 0.285]].map(([x, y]) => new THREE.Vector2(x, y)), 36), lacquer(glaze)), at(cyl(0.158, 0.158, 0.02, std('#3B2618', { roughness: 1 }), 24), 0, 0.272, 0), at(cyl(0.022, 0.028, 0.14, std('#5A3A26'), 8), 0, 0.34, 0));
    const leaf = new THREE.Shape(); leaf.moveTo(0, -0.045); for (const [x, y] of [[0.02, -0.028], [0.013, -0.012], [0.027, 0.004], [0.012, 0.018], [0.017, 0.03], [0, 0.048], [-0.017, 0.03], [-0.012, 0.018], [-0.027, 0.004], [-0.013, -0.012], [-0.02, -0.028]]) leaf.lineTo(x, y);
    const lg = new THREE.ShapeGeometry(leaf); const n = 520; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const [k, c] of [[0, '#1F5C3A'], [1, '#2F7A48'], [2, '#4C9558']]) { const im = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, side: THREE.DoubleSide }), n / 3 | 0);
      for (let i = 0; i < im.count; i++) { const j = i * 3 + k; const h = (j + 0.5) / n; const a = j * 2.39996 + seed; const R = 0.21 * (1 - h * 0.86) * (0.6 + 0.45 * rnd(j, seed)); e.set(-0.9 + rnd(j, 3) * 0.7, a + (rnd(j, 4) - 0.5), (rnd(j, 5) - 0.5) * 1.2, 'YXZ'); q.setFromEuler(e); M.compose(V(sin(a) * R, 0.36 + h * 0.62, cos(a) * R), q, V(1, 1, 1).multiplyScalar(0.75 + 0.55 * rnd(j, 6))); im.setMatrixAt(i, M); }
      im.castShadow = true; g.add(im); }
    for (let i = 0; i < 16; i++) { const h = rnd(i, seed + 8); const a = i * 2.1 + seed; const R = 0.2 * (1 - h * 0.86) + 0.012; g.add(at(ball(0.017, lacquer('#D81F33')), sin(a) * R, 0.38 + h * 0.55, cos(a) * R)); }
    for (let i = 0; i < 9; i++) { const h = 0.2 + 0.75 * rnd(i, seed + 20); const a = i * 1.9 + seed; const R = 0.18 * (1 - h * 0.86); g.add(at(ball(0.032, SNOW(), 1.3, 0.4, 1.1), sin(a) * R, 0.39 + h * 0.62, cos(a) * R)); }
    g.add(at(ball(0.03, SNOW(), 1.1, 0.6, 1.1), 0, 1.0, 0));
    for (const s of [-1, 1]) { const loop = ball(0.045, velvet('#F4C04A'), 1.4, 0.7, 0.35); loop.rotation.z = s * 0.4; g.add(at(loop, s * 0.05, 0.19, 0.162)); } g.add(at(ball(0.022, velvet('#F4C04A')), 0, 0.188, 0.172));
    return g; };

  return { teddy, ragdoll, train, duck, rocket, drum, rings, blocks, nutcracker, globe, spinTop, beachBall, boat, ALL, pottedHolly };
}
