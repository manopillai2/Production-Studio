// "Bunny and Robin's Christmas" Version 2, "The House in the Old Oak" (episode 40): the world. New file; opt-in only
// (equipment types starting with oak6). Everything is a pure function of shot time u (and the shot's song start t0).
// Map (x east, z south toward the opening camera; the cabin floor and deck are 2.4 m up, the ground is 0):
//   oak trunk (0,0,-3) r 1.15, cabin = 10-sided round house centre (0,2.4,-0.9) r 2.3, deck SE, low fence ring round the oak,
//   gate SE, lantern post, pulley beam over the basket landing (3.15,0,3.0). Types:
//   oak6sky {t0, aurora:[[songT, brightness]], moon:[[songT, b]]}   oak6wood {}   oak6oak {glow:[[u, b]]}
//   oak6house {cut:[facet…], roof:true, win:{open:{at,dur,deg}}, door:{open:{at,dur}}, glow:[[u,b]], t0}
//   oak6gate {swing:{at,deg,dur}, bell:[u…], lamp:[[u,b]]}  oak6lift {rise:[[u,h]…], sway}  oak6fir {wake:{at,dur}, lit, light, bow}
//   oak6ribbon {from, to (set by Oak6Perform: ends from the hands), len:[[u, metres]…], wrap:[[u, 0..1]…]}  oak6bow {at, dur}
//   oak6robin (Oak6Robin.js)  oak6notes {from,to}  oak6flakes {box, n, speed:[[u, v]…]}
import * as THREE from 'three';
import { boughFir } from './Oak6Fir.js';
import { W8 } from './Oak6Base.js';
import { oak6crown8, oak6life8, oak6wear8 } from './Oak8.js';
import { OAK, surface6, keyed, O6, plankTex, barkTex, snowM, pillows, std, mesh, flat, free, at, glow, glowTex, tex, rnd, ease, clamp01 } from './Oak6Base.js';
import { buildOak6House } from './Oak6House.js';
import { buildOak6Robin } from './Oak6Robin.js';
import { buildOak6Fir } from './Oak6Fir.js';
import { oak6rich, oak6crown, oak6xmas } from './Oak6Rich.js';
import { oak6world7 } from './Oak6World7.js';

export { OAK, surface6, keyed } from './Oak6Base.js';
const { PI, sin, cos, min, max, sqrt, atan2, hypot } = Math;
// ---------- sky: violet dome, stars, moon, faint aurora ----------
function oak6sky(p) {
  W8.on = !!p.warm8; const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 16), new THREE.MeshBasicMaterial({ map: tex('o6sky', 8, 256, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#171346'); l.addColorStop(0.45, '#2E2670'); l.addColorStop(0.75, '#5A4A98'); l.addColorStop(1, '#8E78BC'); c.fillStyle = l; c.fillRect(0, 0, w, h); }), side: THREE.BackSide, toneMapped: false, fog: false, depthWrite: false })); dome.renderOrder = -10; g.add(dome);
  if (p.warm8) { // ep 5 v3 (6 Dec 2026, user: too cold): a warm dusk sky, rose and gold at the horizon
    const wm = tex('o6skywarm', 2048, 1024, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#2A1C5E'); l.addColorStop(0.3, '#5A3480'); l.addColorStop(0.46, '#A8587E'); l.addColorStop(0.56, '#E88E7C'); l.addColorStop(0.62, '#F8B884'); l.addColorStop(1, '#F8B884'); c.fillStyle = l; c.fillRect(0, 0, w, h);
      for (let i = 0; i < (p.stars ?? 900); i++) { const x = rnd(i, 51) * w, y = Math.pow(rnd(i, 52), 0.85) * h * 0.4; const r = 0.8 + 2.0 * Math.pow(rnd(i, 53), 3); c.fillStyle = 'rgba(255,244,220,' + (0.5 + 0.4 * rnd(i, 54)) + ')'; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); } });
    dome.material.map = wm; dome.material.needsUpdate = true;
  } else if (p.rich) { // 3 Dec 2026 (user: no stars in the sky): the stars are painted on the dome (always visible), the old sprites stay as twinkles
    const st = tex('o6skyrich', 2048, 1024, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#171346'); l.addColorStop(0.35, '#2E2670'); l.addColorStop(0.5, '#5A4A98'); l.addColorStop(0.62, '#8E78BC'); l.addColorStop(1, '#8E78BC'); c.fillStyle = l; c.fillRect(0, 0, w, h);
      for (let i = 0; i < (p.stars ?? 900); i++) { const x = rnd(i, 51) * w, y = Math.pow(rnd(i, 52), 0.8) * h * 0.47; const r = 0.8 + 2.2 * Math.pow(rnd(i, 53), 3); c.fillStyle = `rgba(255,248,225,${0.55 + 0.45 * rnd(i, 54)})`; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); if (r > 2) { c.strokeStyle = 'rgba(255,248,225,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - r * 3, y); c.lineTo(x + r * 3, y); c.moveTo(x, y - r * 3); c.lineTo(x, y + r * 3); c.stroke(); } } });
    dome.material.map = st; dome.material.needsUpdate = true; }
  const stars = []; const sm = (i) => new THREE.SpriteMaterial({ map: glowTex(), color: ['#FFFFFF', '#FFF2C8', '#D8E0FF'][i % 3], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
  for (let i = 0; i < 90; i++) { const a = rnd(i, 1) * PI * 2, el = 0.12 + rnd(i, 2) * 1.2; const s = new THREE.Sprite(sm(i)); s.position.set(sin(a) * cos(el) * 100, sin(el) * 100, cos(a) * cos(el) * 100); s.scale.setScalar(1.1 + 1.2 * rnd(i, 3)); s.userData.noCast = s.userData.noCollide = true; g.add(s); stars.push(s); }
  const moonP = p.moonDir ? new THREE.Vector3(...p.moonDir).normalize().multiplyScalar(88) : new THREE.Vector3(-34, 44, -52); // v5: opt-in moonDir, the moon stands in the SSW so it is seen from the south window
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5.2, 28, 18), new THREE.MeshBasicMaterial({ color: '#FFF6DC', toneMapped: false, fog: false })); moon.position.copy(moonP); g.add(moon);
  const halo = glow('#CFD0FF', 38, 0.5); halo.position.copy(moonP); g.add(halo); const halo2 = glow('#FFF0D0', 15, 0.5); halo2.position.copy(moonP); g.add(halo2);
  const curtains = [0, 1, 2].map((i) => { const geo = new THREE.CylinderGeometry(70 + i * 4, 70 + i * 4, 26, 40, 1, true, -0.5 + i * 0.5, 1.1); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false,
    uniforms: { b: { value: 0 }, t: { value: 0 }, c1: { value: new THREE.Color(i % 2 ? '#B9A6F0' : '#7FE6D0') }, c2: { value: new THREE.Color('#7FE6D0') } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float b, t; uniform vec3 c1, c2; varying vec2 vUv; void main(){ float w = 0.5 + 0.5 * sin(vUv.x * 11.0 + t * 0.3 + sin(vUv.x * 4.0 + t * 0.17) * 1.5); float e = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y)); float edge = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x)); gl_FragColor = vec4(mix(c1, c2, vUv.y) * (0.25 + 0.75 * w) * e * edge * b, 1.0); }' }); const o = new THREE.Mesh(geo, m); o.position.y = 30 + i * 3; o.renderOrder = -9; g.add(o); return o; });
  free(g);
  return { group: g, invisible: true, height: 0, pose(u) { const T = (p.t0 || 0) + u; const ab = keyed(p.aurora || [[0, 0.3]], T) * (p.auroraMul ?? 0.5);
    curtains.forEach((c, i) => { c.material.uniforms.b.value = ab * (0.85 - 0.12 * i); c.material.uniforms.t.value = T; });
    halo.material.opacity = 0.4 * keyed(p.moon || [[0, 1]], T); halo2.material.opacity = 0.5 * keyed(p.moon || [[0, 1]], T);
    stars.forEach((s, i) => { s.material.opacity = 0.55 + 0.4 * sin(T * (0.6 + rnd(i, 4)) + i * 3); }); } };
}

// ---------- wood: snowy ground, silver birches, boughed firs, the low fence ring, shrubs ----------
function oak6wood(p = {}) {
  const g = new THREE.Group();
  const ground = mesh(new THREE.CircleGeometry(95, 64), W8.on ? std('#F4E4D2', { roughness: 0.95, emissive: '#6A4430', emissiveIntensity: 0.3 }) : std('#E4E0FA', { roughness: 0.95, emissive: '#2C2860', emissiveIntensity: 0.3 }), false); ground.rotation.x = -PI / 2; g.add(ground);
  for (let i = 0; i < 26; i++) { const a = rnd(i, 1) * PI * 2, r = 5 + 16 * rnd(i, 2); const s = mesh(new THREE.SphereGeometry(1, 14, 9), snowM(), false); s.scale.set(1.2 + 1.4 * rnd(i, 3), 0.28 + 0.25 * rnd(i, 4), 1.0 + 1.0 * rnd(i, 5)); s.position.set(sin(a) * r, 0, cos(a) * r - 2); if ((p.clear8 || []).some(([cx, cz]) => hypot(s.position.x - cx, s.position.z - cz) < 1.6)) continue; g.add(s); }
  // birches: 3 shared shapes, instanced
  const bTex = tex('o6birch', 128, 256, (c, w, h) => { c.fillStyle = '#EFEDF6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(30,28,40,${0.45 + 0.4 * rnd(i, 2)})`; const y = rnd(i, 1) * h; c.fillRect(rnd(i, 3) * w * 0.8, y, 14 + 36 * rnd(i, 4), 3 + 4 * rnd(i, 5)); } });
  const shapes = [[6.4, 0.13, 0.04], [5.2, 0.1, -0.05], [7.4, 0.16, 0.02]].map(([h, r, lean]) => { const geo = new THREE.CylinderGeometry(r * 0.6, r, h, 10, 6); geo.translate(0, h / 2, 0); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) + lean * (P.getY(i) / h) * h * 0.3); geo.computeVertexNormals(); return geo; });
  const clear = (x, z) => { const dx = 6.4 - x, dz = 7.0 - z; const t = ((x - 2.9) * 6.1 + (z - 3.6) * 6.4) / (6.1 * 6.1 + 6.4 * 6.4); const px = 2.9 + 6.1 * t, pz = 3.6 + 6.4 * t; return t > -0.2 && t < 1.8 && hypot(x - px, z - pz) < 2.2; };
  const slots = [[], [], []]; let n = 0;
  for (let i = 0; i < 140 && n < 26; i++) { const a = rnd(i, 11) * PI * 2, r = 7.5 + 18 * rnd(i, 12); const x = sin(a) * r, z = cos(a) * r - 2; if (clear(x, z) || hypot(x - OAK.ring[0], z - OAK.ring[1]) < 6.3) continue; slots[n % 3].push([x, z, rnd(i, 13) * PI * 2, 0.8 + 0.5 * rnd(i, 14)]); n++; }
  slots.forEach((list, k) => { const im = new THREE.InstancedMesh(shapes[k], new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.8 }), list.length); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(); list.forEach(([x, z, ry, s], j) => { Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry); S.set(s, s, s); M.compose(new THREE.Vector3(x, 0, z), Q, S); im.setMatrixAt(j, M); }); im.castShadow = true; im.computeBoundingSphere(); g.add(im);
    // a few thin branches with snow on the birches' upper trunks
    list.forEach(([x, z, ry, s], j) => { for (let b = 0; b < 3; b++) { const br = mesh(new THREE.CylinderGeometry(0.012, 0.03, 1.1, 5), std('#CFC9D8'), false); const a = ry + b * 2.1; br.position.set(x + sin(a) * 0.32 * s, (3.2 + b * 1.1 + 0.4 * rnd(j, b)) * s, z + cos(a) * 0.32 * s); br.rotation.set(0.9 * cos(a), 0, -0.9 * sin(a)); g.add(br); } }); });
  // boughed firs at the edge of the wood
  [[-12, -4, 5.4], [10, -9, 5.8], [-15, -14, 6.2], [14, 2, 4.4]].forEach(([x, z, H], i) => { if (clear(x, z)) return; const t = boughFir({ H, R: H * 0.32, y0: H * 0.1, tiers: 9, most: 14, least: 5, leaf: 0.26, step: 0.2, seed: 40 + i, snow: 1 }); t.group.position.set(x, 0, z); t.group.traverse((m) => { m.userData.noCollide = true; }); g.add(t.group); });
  // the low fence ring
  const [rx, rz, rr] = OAK.ring; const wood = std('#A9835C'); const gapA = OAK.gateAng;
  const posts = []; for (let a = 0; a < PI * 2; a += 0.075) { const aa = a - PI; const d = Math.abs(((aa - gapA + PI * 3) % (PI * 2)) - PI); if (d < (p.fence8 ? 0.088 : 0.2)) continue; posts.push(aa); }
  const picketG = new THREE.BoxGeometry(0.1, 0.33, 0.045); picketG.translate(0, 0.165, 0); const cap = new THREE.SphereGeometry(0.052, 10, 6); cap.scale(1, 0.55, 0.7); cap.translate(0, 0.35, 0);
  const pk = new THREE.InstancedMesh(picketG, wood, posts.length), pc = new THREE.InstancedMesh(cap, snowM(), posts.length); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1);
  posts.forEach((a, j) => { Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a); M.compose(new THREE.Vector3(rx + sin(a) * rr, 0, rz + cos(a) * rr), Q, S); pk.setMatrixAt(j, M); pc.setMatrixAt(j, M); }); pk.castShadow = true; g.add(pk, pc);
  for (const y of [0.1, 0.22]) { const pts = []; for (let i = 0; i <= 90; i++) { const gp = p.fence8 ? 0.09 : 0.2; const aa = gapA + gp + (PI * 2 - 2 * gp) * i / 90; pts.push(new THREE.Vector3(rx + sin(aa) * rr, y, rz + cos(aa) * rr)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.02, 5), wood, false)); }
  // shrubs with snow
  for (let i = 0; i < 12; i++) { const a = rnd(i, 21) * PI * 2, r = rr + 0.5 + 1.6 * rnd(i, 22); if (Math.abs(a - PI - gapA) < 0.5) continue; const s = mesh(new THREE.SphereGeometry(0.34, 12, 8), std('#2F5A48'), false); s.scale.set(1.1, 0.7, 1); s.position.set(rx + sin(a - PI) * r, 0.2, rz + cos(a - PI) * r); g.add(s); const c = mesh(new THREE.SphereGeometry(0.3, 12, 6), snowM(), false); c.scale.set(1.05, 0.34, 0.95); c.position.set(s.position.x, 0.42, s.position.z); g.add(c); }
  free(g); return { group: g, invisible: true, height: 0, pose() {} };
}

// ---------- the old oak: trunk with furrows, root flares, four boughs, knothole ----------
function oak6oak(p) {
  const g = new THREE.Group(); const [tx, tz, tr] = OAK.trunk; const bark = new THREE.MeshStandardMaterial({ map: barkTex([4, 3]), roughness: 0.95, color: '#B8A99A' });
  const geo = new THREE.CylinderGeometry(0.8, 1.25, 11, 56, 30, true); geo.translate(0, 5.5, 0); const P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = P.getY(i); const a = atan2(x, z); const k = 1 + 0.07 * sin(a * 9 + y * 0.35) + 0.04 * sin(a * 5 - y * 0.2) + 0.18 * max(0, 1 - y / 1.4) * (0.5 + 0.5 * sin(a * 5)) * 1.0; P.setX(i, x * k); P.setZ(i, z * k); }
  geo.computeVertexNormals(); g.add(mesh(geo, bark));
  const bm = new THREE.MeshStandardMaterial({ map: barkTex([2, 1]), roughness: 0.95, color: '#B8A99A' });
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; const c = new THREE.CatmullRomCurve3([new THREE.Vector3(sin(a) * 0.8, 1.0, cos(a) * 0.8), new THREE.Vector3(sin(a) * 1.6, 0.3, cos(a) * 1.6), new THREE.Vector3(sin(a) * 2.6, 0.02, cos(a) * 2.6)]); g.add(mesh(new THREE.TubeGeometry(c, 10, 0.3, 8), bm)); g.add(at(mesh(new THREE.SphereGeometry(0.3, 8, 6), snowM(), false), sin(a) * 2.6, 0.04, cos(a) * 2.6)); }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.6; const sx = sin(a), sz = cos(a); const c = new THREE.CatmullRomCurve3([new THREE.Vector3(sx * 0.6, 6.4 + i * 0.5, sz * 0.6), new THREE.Vector3(sx * 1.8, 7.0 + i * 0.4, sz * 1.8), new THREE.Vector3(sx * 3.4, 7.9 + i * 0.3, sz * 3.4), new THREE.Vector3(sx * 5.0, 8.9 + i * 0.3, sz * 5.0)]); g.add(mesh(new THREE.TubeGeometry(c, 16, 0.26, 8), bm)); g.add(pillows(c, 6, 0.3)); }
  // cabin supports: three boughs under the floor
  for (let i = 0; i < 3; i++) { const a = [-0.6, 0.55, 1.5][i]; const c = new THREE.CatmullRomCurve3([new THREE.Vector3(sin(a) * 0.6, 1.4, 1.2 + cos(a) * 0.4), new THREE.Vector3(sin(a) * 1.8, 1.7, 1.6 + cos(a)), new THREE.Vector3(sin(a) * 3.4, 2.2, 1.4 + cos(a) * 2.2)]); g.add(mesh(new THREE.TubeGeometry(c, 10, 0.17, 8), bm)); }
  // the knothole (robin's bedroom): a dark oval cut into the bark, a rim, a glow that wakes
  const kh = new THREE.Group(); const kz = -3 + sqrt(max(0.1, 0.86 * 0.86 - 0.25)) + 0.01; kh.position.set(-0.5, 5.4, kz); kh.rotation.y = 0.0; g.add(kh);
  const hole = mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshStandardMaterial({ color: '#150C08', roughness: 1 }), false); hole.scale.set(0.9, 1.15, 1); kh.add(hole);
  const rim = mesh(new THREE.TorusGeometry(0.32, 0.05, 8, 28), bark, false); rim.scale.set(0.9, 1.15, 1); rim.position.z = 0.01; kh.add(rim);
  const inner = glow('#FFB060', 0.9, 0); inner.position.z = 0.06; kh.add(inner);
  if (p.hole) { kh.position.set(...p.hole); kh.rotation.y = p.holeRy ?? PI; const ledge = mesh(new THREE.BoxGeometry(0.62, 0.05, 0.34), bark, false); ledge.position.set(p.hole[0], p.hole[1] - 0.36, p.hole[2] + (p.holeRy === 0 ? 0.12 : -0.12)); g.add(ledge); const sn = mesh(new THREE.SphereGeometry(0.2, 12, 8), snowM(), false); sn.scale.set(1.4, 0.25, 0.8); sn.position.set(p.hole[0], p.hole[1] - 0.33, ledge.position.z); g.add(sn); } // opt-in (3 Dec rework): the robin's knothole on the open back of the oak with a little ledge, so the robin is seen whole
  g.position.set(tx, 0, tz); free(g);
  return { group: g, fixed: true, invisible: true, height: 0, pose(u) { inner.material.opacity = 0.7 * keyed(p.glow, u, 0); } };
}

// ---------- the gate with its brass bell and the lantern post ----------
function oak6gate(p) {
  const g = new THREE.Group(); const [rx, rz, rr] = OAK.ring; const a = OAK.gateAng; g.position.set(rx + sin(a) * rr, 0, rz + cos(a) * rr); g.rotation.y = a + PI;
  const wood = std('#A9835C'), dark = std('#6E4E34'); const W = 0.78;
  for (const d of [-1, 1]) { g.add(at(mesh(new THREE.BoxGeometry(0.1, 0.5, 0.1), dark), d * (W / 2 + 0.08), 0.25, 0)); g.add(at(mesh(new THREE.SphereGeometry(0.08, 10, 6), snowM(), false), d * (W / 2 + 0.08), 0.52, 0)); }
  const hinge = new THREE.Group(); hinge.position.x = -W / 2; g.add(hinge);
  const n = 5; for (let i = 0; i < n; i++) hinge.add(at(mesh(new THREE.BoxGeometry(0.1, 0.33 + 0.04 * sin(PI * i / (n - 1)), 0.045), wood), (i + 0.5) * W / n, 0.17, 0));
  for (const y of [0.1, 0.24]) hinge.add(at(mesh(new THREE.BoxGeometry(W, 0.05, 0.05), dark), W / 2, y, -0.03));
  const bellG = new THREE.Group(); bellG.position.set(W * 0.85, 0.42, 0); hinge.add(bellG);
  if (p.bell8) { const bk = new THREE.Group(); bk.position.set(1.0, 0, 0.5); g.add(bk); const brass = new THREE.MeshStandardMaterial({ color: '#E8B84A', metalness: 0.75, roughness: 0.28 });
    bk.add(at(mesh(new THREE.BoxGeometry(0.32, 0.03, 0.03), dark), -0.16, 0.92, 0)); const sw = new THREE.Group(); sw.position.set(-0.3, 0.9, 0); bk.add(sw); sw.add(at(mesh(new THREE.CylinderGeometry(0.1, 0.17, 0.2, 16, 1, true), brass), 0, -0.12, 0)); sw.add(at(mesh(new THREE.SphereGeometry(0.1, 14, 8, 0, PI * 2, 0, PI / 2), brass), 0, -0.02, 0)); sw.add(at(mesh(new THREE.SphereGeometry(0.035, 8, 6), brass), 0, -0.24, 0));
    sw.add(at(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 5), std('#C9A06A')), 0, -0.35, 0.0)); const bow8 = at(mesh(new THREE.SphereGeometry(0.05, 8, 6), std('#C8323E')), 0, -0.54, 0); sw.add(bow8); bellG.userData.big = sw; } bellG.add(at(mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshStandardMaterial({ color: '#E2B54A', metalness: 0.8, roughness: 0.3 })), 0, -0.05, 0)); bellG.add(at(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 4), dark), 0, 0, 0));
  const post = new THREE.Group(); post.position.set(1.0, 0, 0.5); g.add(post); post.add(at(mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.1, 8), dark), 0, 0.55, 0));
  const lampM = new THREE.MeshStandardMaterial({ color: '#FFE3A0', emissive: '#FFB438', emissiveIntensity: 1 }); const lamp = at(mesh(new THREE.BoxGeometry(0.16, 0.2, 0.16), lampM, false), 0, 1.2, 0); post.add(lamp); post.add(at(mesh(new THREE.ConeGeometry(0.15, 0.12, 4), std('#3A2A24')), 0, 1.36, 0)); post.add(at(mesh(new THREE.SphereGeometry(0.1, 10, 6), snowM(), false), 0, 1.44, 0));
  const lg = glow('#FFC05A', 1.6, 0.5); lg.position.y = 1.2; post.add(lg);
  free(g);
  return { group: g, fixed: true, height: 0.5, pose(u) { const s = p.swing; const k = s ? ease((u - s.at) / (s.dur ?? 1.2)) : 0; const dec = s ? Math.exp(-max(0, u - s.at - (s.dur ?? 1.2)) * 1.4) : 1; hinge.rotation.y = -(s?.deg ?? 0) * PI / 180 * (k * dec + 0.0); let bell = 0; for (const t of p.bell || []) { const q = u - t; if (q > 0 && q < 1.8) bell += sin(q * 26) * Math.exp(-q * 2.2); } bellG.rotation.z = 0.5 * bell; if (bellG.userData.big) bellG.userData.big.rotation.z = 0.5 * bell * 1.6;
    const b = keyed(p.lamp, u, 0.7); lampM.emissiveIntensity = 0.6 + 1.2 * b; lg.material.opacity = 0.25 + 0.4 * b; } };
}

// ---------- falling snow (few flakes, deterministic) ----------
function oak6flakes(p) {
  const g = new THREE.Group(); const n = p.n ?? 60; const box = p.box || [8, 6, 8]; const c = p.at || [0, 2, 0];
  const sprites = Array.from({ length: n }, (_, i) => { const s = glow('#FFFFFF', 0.045 + 0.04 * rnd(i, 3), 0.85); g.add(s); return s; });
  const dist = (u) => { let d = 0; const k = p.speed || [[0, 0.35]]; const step = 0.25; for (let t = 0; t < u; t += step) d += keyed(k, t) * min(step, u - t); return d; };
  return { group: g, invisible: true, height: 0, pose(u) { const d = dist(u); sprites.forEach((s, i) => { const y = ((rnd(i, 6) * box[1] - d * (0.7 + 0.6 * rnd(i, 7))) % box[1] + box[1]) % box[1]; s.position.set(c[0] + (rnd(i, 5) - 0.5) * box[0] + 0.12 * sin(u * 0.5 + i), c[1] - box[1] / 2 + y, c[2] + (rnd(i, 8) - 0.5) * box[2]); }); } };
}

// ---------- floating notes (robin's tune) ----------
const noteTex = (k) => tex(`o6note${k}`, 128, 128, (g) => { g.shadowColor = 'rgba(40,20,90,0.5)'; g.shadowBlur = 8; g.fillStyle = ['#FFD24A', '#9BE4C4', '#C9B6FF'][k]; g.strokeStyle = g.fillStyle; g.lineWidth = 9; g.beginPath(); g.ellipse(46, 92, 22, 16, -0.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(65, 90); g.lineTo(65, 24); g.quadraticCurveTo(100, 34, 98, 64); g.stroke(); });
function oak6notes(p) {
  const g = new THREE.Group(); const list = Array.from({ length: 5 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex(i % 3), transparent: true, depthWrite: false, toneMapped: false, fog: false })); s.userData.noCast = s.userData.noCollide = true; g.add(s); return s; });
  g.position.set(...(p.at || [0, 0, 0]));
  return { group: g, fixed: true, invisible: true, height: 0, pose(u) { list.forEach((s, i) => { const t = u - (p.from ?? 0) - i * 0.8; const k = t < 0 || u > (p.to ?? 1e9) ? 1 : (t % 4) / 4; const side = i % 2 ? 1 : -1; s.position.set(side * 0.3 * (0.4 + k) + 0.04 * sin(k * 9), k * 0.6, 0.05 * i); s.scale.setScalar(0.16 * (0.7 + 0.3 * ease(k * 3))); s.material.opacity = t < 0 ? 0 : sin(PI * clamp01(k)); }); } };
}

export { oak6sky, oak6wood, oak6oak, oak6gate, oak6flakes, oak6notes };
/** Builder chain entry (same contract as buildDen): null for a type that is not ours. */
const BUILD = { oak6crown8, oak6life8, oak6wear8, oak6sky, oak6wood, oak6oak, oak6gate, oak6flakes, oak6notes, oak6rich, oak6crown, oak6xmas, oak6world7 };
export function buildOak6(e) {
  if (typeof e.type !== 'string' || !e.type.startsWith('oak6')) return null;
  OAK.R = e.v7 ? 2.9 : 2.3; OAK.WH = e.v7 ? 2.3 : 2.1; // v7 (ep 40 v5) cabin size; every v7 item carries v7:true so the floor test and trim follow
  const eq = buildOak6House(e) || buildOak6Fir(e) || buildOak6Robin(e) || (BUILD[e.type] ? { seats: {}, height: 0, ...BUILD[e.type](e) } : null); if (!eq) return null;
  eq.type = e.type; eq.spec = e; if (!eq.fixed) { eq.group.position.set(...(e.pos || [0, 0, 0])); eq.group.rotation.y = Number(e.rot_y || 0); }
  return eq;
}
