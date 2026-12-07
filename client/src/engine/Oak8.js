// "Orange Peel Prayer" V3 (episode 5, 6 Dec 2026, user round 1): a natural oak crown, a warm Christmas world with people and pets,
// bunny clothes. New file, opt-in item types (oak6crown8, oak6life8, oak6wear8) so every older film renders the same.
//   oak6crown8 {winter:true}                            a real oak crown: limbs and twigs with small leaf clumps, snow on the limbs, a few lights
//   oak6life8  {trees:[{p:[x,z],H,lit}], people:[{path:[[x,z]…], speed, coat, hat, lantern, dog, cat, t0}], lamps:[[x,z]…]}
//   oak6wear8  {card}                                   cape, fur collar and bell for the bunny of that card (placed after the pose by postWear8)
import * as THREE from 'three';
import { OAK, std, mesh, free, at, glow, rnd, snowM, barkTex } from './Oak6Base.js';

const { PI, sin, cos, sqrt, max, min, atan2, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------- the oak's crown ----------
export function oak6crown8(p) {
  const g = new THREE.Group(); const [tx, tz] = OAK.trunk; const C = p.centre || [tx, 0, tz];
  const bark = new THREE.MeshStandardMaterial({ map: barkTex([2, 1]), roughness: 0.95, color: '#B8A99A' });
  const cols = ['#2F6B3F', '#3C7E48', '#2A5F3A', '#4B8B4B', '#6A9A4A'].map((c) => new THREE.Color(c)); const lists = cols.map(() => []);
  const snow = []; const bulbs = []; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Euler();
  let n = 0;
  const clump = (c, r, k) => { // 4 to 7 small lobes round a point, not one big puff
    const m = 4 + Math.floor(3 * rnd(k, 1));
    for (let i = 0; i < m; i++) { const a = rnd(k + i, 2) * PI * 2, e = (rnd(k + i, 3) - 0.35) * 1.2; const d = r * (0.3 + 0.8 * rnd(k + i, 4)); const s = r * (0.3 + 0.3 * rnd(k + i, 5));
      E.set(rnd(k + i, 6) * 3, rnd(k + i, 7) * 3, 0); Q.setFromEuler(E); M.compose(P.set(c.x + sin(a) * cos(e) * d, c.y + sin(e) * d * 0.7, c.z + cos(a) * cos(e) * d), Q, S.set(s * 1.15, s * 0.85, s * 1.15)); lists[(n + i) % 5].push(M.clone());
      if (e > 0.25 && rnd(k + i, 8) > 0.35) { M.compose(P.set(c.x + sin(a) * cos(e) * d, c.y + sin(e) * d * 0.7 + s * 0.62, c.z + cos(a) * cos(e) * d), Q.identity(), S.set(s * 0.8, s * 0.2, s * 0.8)); snow.push(M.clone()); } }
    n += m;
  };
  const limb = (a, dir, len, rad, depth, seed) => {
    const mid = a.clone().addScaledVector(dir, len * 0.5).add(V((rnd(seed, 11) - 0.5) * len * 0.25, len * 0.12, (rnd(seed, 12) - 0.5) * len * 0.25));
    const b = a.clone().addScaledVector(dir, len).add(V(0, len * 0.1, 0)); const curve = new THREE.CatmullRomCurve3([a, mid, b]);
    g.add(mesh(new THREE.TubeGeometry(curve, 10, rad, 7), bark, false));
    if (depth >= 2) { const q = curve.getPoint(0.55); snow.push(new THREE.Matrix4().compose(q.clone().add(V(0, rad + 0.02, 0)), new THREE.Quaternion(), V(rad * 3.2, rad * 0.9, rad * 3.2))); }
    if (depth === 0) { clump(b, 0.8 + 0.35 * rnd(seed, 13), seed * 7); if (rnd(seed, 14) > 0.55) bulbs.push(b.clone().add(V(0.2, -0.3, 0.3))); return; }
    const k = depth === 3 ? 3 : 2;
    for (let i = 0; i < k; i++) { const t = 0.55 + 0.45 * (i + 1) / k; const s0 = curve.getPoint(min(1, t)); const ang = atan2(dir.x, dir.z) + (i % 2 ? 1 : -1) * (0.5 + 0.5 * rnd(seed + i, 15)); const d = V(sin(ang) * (0.7 + 0.2 * rnd(seed + i, 16)), 0.4 + 0.3 * rnd(seed + i, 17), cos(ang) * 0.8).normalize(); limb(s0, d, len * (0.62 + 0.12 * rnd(seed + i, 18)), rad * 0.62, depth - 1, seed * 3 + i + 1); }
    clump(b, 0.7, seed * 5); if (depth >= 1 && rnd(seed, 19) > 0.5) bulbs.push(b.clone().add(V(-0.15, -0.25, 0.2)));
  };
  // limbs rising from the upper trunk (y 6.6 to 10) and spreading about 5.5 m: the old boughs (oak6oak) carry on into these
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.25; const y0 = 6.6 + 0.45 * i; const rad = 0.2 - i * 0.008; const dir = V(sin(a), 0.35 + 0.06 * i, cos(a)).normalize();
    limb(V(C[0] + sin(a) * 0.55, y0, C[2] + cos(a) * 0.55), dir, 2.6 + 0.2 * rnd(i, 20), max(0.12, rad), 3, i + 3); }
  const ico = new THREE.IcosahedronGeometry(1, 1);
  lists.forEach((l, i) => { const m = new THREE.InstancedMesh(ico, std(cols[i], { roughness: 0.92 }), l.length); l.forEach((q, j) => m.setMatrixAt(j, q)); m.castShadow = false; g.add(m); });
  const cm = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 6), snowM(), snow.length); snow.forEach((q, j) => cm.setMatrixAt(j, q)); g.add(cm);
  const bc = ['#FF8A5C', '#FFD27A', '#FF6E6E', '#FFE9A8']; bulbs.forEach((b, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: bc[i % 4], toneMapped: false })); m.position.copy(b); g.add(m); if (i % 2 === 0) { const gl = glow(bc[i % 4], 0.8, 0.5); gl.position.copy(b); g.add(gl); } });
  free(g); return { group: g, invisible: true, height: 0, fixed: true, pose() {} };
}

// ---------- people, pets, trees, lamps ----------
const skinTones = ['#E8B48A', '#C98A5E', '#8A5A3A', '#F0C8A0'];
function person(o, k) {
  const g = new THREE.Group(); const H = o.scale ?? 1.0; const coat = std(o.coat || '#C8323E'), pants = std('#3A3A5A'), skin = std(skinTones[k % 4], { roughness: 0.6 });
  const legs = [-1, 1].map((s) => { const L = new THREE.Group(); L.position.set(s * 0.09, 0.72, 0); g.add(L); L.add(at(mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.7, 8), pants), 0, -0.35, 0)); L.add(at(mesh(new THREE.BoxGeometry(0.11, 0.07, 0.2), std('#4A2E20')), 0, -0.72, 0.04)); return L; });
  g.add(at(mesh(new THREE.CapsuleGeometry(0.21, 0.36, 6, 12), coat), 0, 1.05, 0));
  const arms = [-1, 1].map((s) => { const A = new THREE.Group(); A.position.set(s * 0.27, 1.3, 0); g.add(A); A.add(at(mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.5, 8), coat), 0, -0.25, 0)); A.add(at(mesh(new THREE.SphereGeometry(0.055, 8, 6), skin), 0, -0.52, 0)); return A; });
  g.add(at(mesh(new THREE.SphereGeometry(0.19, 16, 12), skin), 0, 1.56, 0));
  const scarf = at(mesh(new THREE.TorusGeometry(0.15, 0.045, 8, 16), std(o.scarf || '#F2E6C8')), 0, 1.38, 0); scarf.rotation.x = PI / 2; g.add(scarf);
  const hat = at(mesh(new THREE.ConeGeometry(0.16, 0.3, 14), std(o.hat || '#2E6B45')), 0, 1.78, 0); hat.rotation.z = 0.2; g.add(hat); g.add(at(mesh(new THREE.SphereGeometry(0.05, 8, 6), std('#FFFFFF')), 0.05, 1.93, 0));
  if (o.lantern) { const lg = new THREE.Group(); lg.position.set(0.26, 0.78, 0.1); g.add(lg); lg.add(mesh(new THREE.BoxGeometry(0.1, 0.13, 0.1), new THREE.MeshBasicMaterial({ color: '#FFD98A', toneMapped: false }), false)); const gl = glow('#FFC060', 1.1, 0.7); lg.add(gl); }
  g.scale.setScalar(H); return { g, legs, arms };
}
function dog(c) { const g = new THREE.Group(); const m = std(c || '#C9955A'), d = std('#8A5E34');
  const body = at(mesh(new THREE.CapsuleGeometry(0.1, 0.28, 5, 10), m), 0, 0.27, 0); body.rotation.x = PI / 2; g.add(body);
  g.add(at(mesh(new THREE.SphereGeometry(0.095, 12, 10), m), 0, 0.36, 0.26)); g.add(at(mesh(new THREE.SphereGeometry(0.05, 8, 6), d), 0, 0.33, 0.35));
  for (const s of [-1, 1]) { const e = at(mesh(new THREE.SphereGeometry(0.045, 8, 6), d), s * 0.08, 0.4, 0.23); e.scale.set(0.6, 1.2, 0.8); g.add(e); }
  const legs = [[-1, 0.13], [1, 0.13], [-1, -0.13], [1, -0.13]].map(([s, z]) => { const L = new THREE.Group(); L.position.set(s * 0.07, 0.2, z); g.add(L); L.add(at(mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.2, 6), m), 0, -0.1, 0)); return L; });
  const tail = new THREE.Group(); tail.position.set(0, 0.33, -0.27); g.add(tail); const tm = at(mesh(new THREE.CylinderGeometry(0.02, 0.012, 0.18, 6), m), 0, 0.08, 0); tm.rotation.x = -0.6; tail.add(tm);
  g.add(at(mesh(new THREE.TorusGeometry(0.095, 0.015, 6, 12), std('#C8323E')), 0, 0.31, 0.21)); return { g, legs, tail }; }
function cat(c) { const g = new THREE.Group(); const m = std(c || '#6A6A72');
  const body = at(mesh(new THREE.CapsuleGeometry(0.07, 0.2, 5, 10), m), 0, 0.17, 0); body.rotation.x = PI / 2; g.add(body); g.add(at(mesh(new THREE.SphereGeometry(0.07, 12, 10), m), 0, 0.24, 0.19));
  for (const s of [-1, 1]) { const e = at(mesh(new THREE.ConeGeometry(0.03, 0.06, 4), m), s * 0.045, 0.31, 0.19); g.add(e); }
  const legs = [[-1, 0.09], [1, 0.09], [-1, -0.09], [1, -0.09]].map(([s, z]) => { const L = new THREE.Group(); L.position.set(s * 0.05, 0.13, z); g.add(L); L.add(at(mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.14, 6), m), 0, -0.07, 0)); return L; });
  const tail = new THREE.Group(); tail.position.set(0, 0.2, -0.2); g.add(tail); const tm = at(mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.26, 6), m), 0, 0.12, 0); tm.rotation.x = -0.4; tail.add(tm); return { g, legs, tail }; }
function xtree(o, k) { const g = new THREE.Group(); const H = o.H || 3; const dark = std('#2C6A44', { roughness: 0.9 }); const lit = [];
  g.add(at(mesh(new THREE.CylinderGeometry(0.12 * H / 3, 0.18 * H / 3, 0.5, 8), std('#5E3F2A')), 0, 0.25, 0));
  const tiers = 4; for (let i = 0; i < tiers; i++) { const r = H * 0.2 * (1 - i * 0.2), h = H * 0.34; const c = at(mesh(new THREE.ConeGeometry(r, h, 18), dark), 0, 0.4 + H * 0.2 * i * 1.15 + h * 0.5, 0); g.add(c);
    g.add(at(mesh(new THREE.ConeGeometry(r * 0.78, h * 0.35, 16), snowM(), false), 0, 0.4 + H * 0.2 * i * 1.15 + h * 0.86, 0)); }
  const bc = ['#FF6E6E', '#FFE07A', '#7AD6FF', '#FFB3D1', '#9DF0A8']; const NB = Math.round(26 * H / 3);
  for (let i = 0; i < NB; i++) { const f = (i + 0.5) / NB; const y = 0.55 + f * H * 0.78; const r = H * 0.2 * (1 - f * 0.92) * 1.02 + 0.03; const a = i * 2.4;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.07 * H / 3 + 0.02, 8, 6), new THREE.MeshBasicMaterial({ color: bc[i % 5], toneMapped: false })); b.position.set(sin(a) * r, y, cos(a) * r); g.add(b); if (i % 3 === 0) { const gl = glow(bc[i % 5], 0.7, 0.45); gl.position.copy(b.position); g.add(gl); } }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 * H / 3 + 0.04), new THREE.MeshBasicMaterial({ color: '#FFE08A', toneMapped: false })); star.position.y = 0.45 + H * 0.96; star.scale.z = 0.4; g.add(star); const sg = glow('#FFD27A', 2.0 * H / 3, 0.7); sg.position.copy(star.position); g.add(sg);
  const gifts = ['#C8323E', '#2E7DBA', '#E8B84A']; gifts.forEach((c, i) => { const a = 0.9 + i * 2.0; g.add(at(mesh(new THREE.BoxGeometry(0.28, 0.22, 0.28), std(c)), sin(a) * H * 0.27, 0.11, cos(a) * H * 0.27)); });
  return g; }
const lampPost = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(at(mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.7, 8), std('#3A2A24')), 0, 0.85, 0)); const lm = new THREE.MeshBasicMaterial({ color: '#FFE3A0', toneMapped: false }); g.add(at(mesh(new THREE.BoxGeometry(0.2, 0.26, 0.2), lm, false), 0, 1.8, 0)); g.add(at(mesh(new THREE.ConeGeometry(0.19, 0.14, 4), std('#3A2A24')), 0, 2.0, 0)); const gl = glow('#FFC060', 2.4, 0.55); gl.position.y = 1.8; g.add(gl); return g; };

export function oak6life8(p) {
  const root = new THREE.Group(); const walkers = [];
  (p.trees || []).forEach((t, i) => { const x = xtree(t, i); x.position.set(t.p[0], 0, t.p[1]); root.add(x); });
  (p.lamps || []).forEach(([x, z]) => root.add(lampPost(x, z)));
  (p.people || []).forEach((o, i) => { const w = person(o, i); root.add(w.g); const pet = o.dog ? dog(o.dog) : o.cat ? cat(o.cat) : null; if (pet) root.add(pet.g); walkers.push({ o, w, pet, i }); });
  const route = (o) => { const pts = o.path.map(([x, z]) => V(x, 0, z)); const seg = []; let tot = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const l = a.distanceTo(b); seg.push([a, b, l]); tot += l; } return { seg, tot }; };
  const at8 = (R, s) => { s = ((s % R.tot) + R.tot) % R.tot; for (const [a, b, l] of R.seg) { if (s <= l) { const f = s / l; return { p: a.clone().lerp(b, f), d: b.clone().sub(a).normalize() }; } s -= l; } return { p: R.seg[0][0].clone(), d: V(0, 0, 1) }; };
  free(root);
  const routes = walkers.map((q) => route(q.o));
  return { group: root, invisible: true, height: 0, fixed: true, pose(u) {
    walkers.forEach((q, i) => { const R = routes[i]; const T = (p.t0 || 0) + u; const sp = q.o.speed ?? 0.6; const s = sp * T + (q.o.off || 0); const { p: pos, d } = at8(R, s); const ph = s * 5.2;
      q.w.g.position.copy(pos); q.w.g.rotation.y = atan2(d.x, d.z); q.w.legs[0].rotation.x = sin(ph) * 0.55; q.w.legs[1].rotation.x = -sin(ph) * 0.55; q.w.arms[0].rotation.x = -sin(ph) * 0.4; q.w.arms[1].rotation.x = sin(ph) * 0.4; q.w.g.position.y = Math.abs(sin(ph)) * 0.02;
      if (q.pet) { const lag = at8(R, s - 0.9 - (q.o.petLag || 0)); const off = V(-lag.d.z, 0, lag.d.x).multiplyScalar(0.55); q.pet.g.position.copy(lag.p).add(off); q.pet.g.rotation.y = atan2(lag.d.x, lag.d.z); const pp = ph * 1.3; q.pet.legs.forEach((L, j) => { L.rotation.x = sin(pp + (j % 2 ? PI : 0) + (j > 1 ? PI / 2 : 0)) * 0.6; }); q.pet.tail.rotation.z = sin(T * 9) * 0.5; q.pet.g.position.y = Math.abs(sin(pp)) * 0.015; }
    }); } };
}

// ---------- bunny clothes: a short red cape with a fur collar and a gold bell, following the bunny's chest ----------
let capeCache = null;
function buildCape() {
  const g = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: '#C8323E', roughness: 0.85, side: THREE.DoubleSide }); const fur = std('#FFF6EA', { roughness: 0.95 });
  const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.23, 0.3, 28, 1, true, PI * 0.5, PI * 1.0), red); cape.position.set(0, -0.17, -0.06); cape.rotation.x = -0.14; cape.scale.set(1.35, 1, 0.9); cape.castShadow = true; g.add(cape);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 26, PI * 1.35), fur); collar.rotation.x = PI / 2; collar.rotation.z = PI * 0.825; collar.position.set(0, 0.04, 0.0); g.add(collar);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshStandardMaterial({ color: '#E8B84A', metalness: 0.8, roughness: 0.3 })); bell.position.set(0, -0.03, 0.2); g.add(bell);
  const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.035, 28, 1, true, PI * 0.5, PI * 1.0), fur); hem.position.set(0, -0.32, -0.1); hem.rotation.x = -0.14; hem.scale.set(1.35, 1, 0.9); g.add(hem);
  return g;
}
export function oak6wear8(p) { const g = new THREE.Group(); if (!capeCache) capeCache = true; const cape = buildCape(); g.add(cape); free(g); return { group: g, invisible: true, height: 0, fixed: true, pose() {} }; }

/** After the pose: the cape sits on the bunny's neck with the holder's turn and scale (every oak6wear8 item of the shot). */
export function postWear8(g) {
  for (const a of g.actors) if (a.actor.dress8) dressBunny(a);
  for (const eq of g.equip || []) { if (eq.type !== 'oak6wear8') continue;
    const a = g.actors.find((x) => x.actor.card_id === eq.spec.card); const B = a?.body; if (!B) continue;
    const nm = B.rig.map[eq.spec.bone || 'neck']?.name; const bone = nm && B.obj.getObjectByName(nm); if (!bone) continue;
    a.holder.updateWorldMatrix(true, false); const wp = bone.getWorldPosition(V()); const wq = a.holder.getWorldQuaternion(new THREE.Quaternion()); const ws = a.holder.getWorldScale(V());
    const par = eq.group.parent; if (par) { par.updateWorldMatrix(true, false); par.worldToLocal(wp); }
    eq.group.position.copy(wp).add(V(0, (eq.spec.dy ?? -0.02) * ws.x, 0)); eq.group.quaternion.copy(wq); eq.group.scale.copy(ws); }
}

// ---------- bunny sweater (ep 5 v4, user: the cape did not fit): painted on the skin by the bone weights, so it follows the body exactly ----------
// Weight of the torso, shoulder and upper-arm bones per vertex ('sw'); the fragment shader turns that into a red knit with cream bands
// at the cuffs, the hem and under the scarf. Opt-in: actor.dress8 = true on the bunny.
const SW_BONES = ['spine', 'spine1', 'spine2', 'lShoulder', 'rShoulder', 'lArm', 'rArm', 'hips'];
function dressBunny(a) {
  const B = a.body; if (!B) return; const names = SW_BONES.map((k) => B.rig.map[k]?.name).filter(Boolean);
  a.holder.traverse((m) => { if (!m.isSkinnedMesh || m.userData.dress8 || !m.geometry.attributes.skinIndex) return; m.userData.dress8 = true;
    const bones = m.skeleton.bones; const set = new Set(); bones.forEach((b, i) => { if (names.includes(b.name)) set.add(i); });
    const g = m.geometry.clone(); const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = si.count; const arr = new Float32Array(n);
    for (let i = 0; i < n; i++) { let w = 0; for (let k = 0; k < 4; k++) if (set.has(si.getComponent(i, k))) w += sw.getComponent(i, k); arr[i] = w; }
    g.setAttribute('sw8', new THREE.BufferAttribute(arr, 1)); m.geometry = g; m.userData.earBase = null;
    const mat = m.material.clone(); mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float sw8;\nvarying float vSw8;\nvarying vec3 vRest8;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSw8 = sw8; vRest8 = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSw8;\nvarying vec3 vRest8;').replace('#include <map_fragment>', `#include <map_fragment>
        float k8 = smoothstep(0.45, 0.62, vSw8);
        float knit = 0.5 + 0.5 * sin(vRest8.y * 95.0) * sin((vRest8.x + vRest8.z) * 85.0);
        vec3 red8 = mix(vec3(0.62, 0.07, 0.11), vec3(0.78, 0.12, 0.16), knit);
        float band8 = smoothstep(0.30, 0.45, vSw8) * (1.0 - smoothstep(0.45, 0.62, vSw8));
        vec3 sweater8 = mix(red8, vec3(0.96, 0.9, 0.78), step(0.5, fract(vRest8.y * 7.0)) * 0.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.9, 0.78), band8 * 0.95);
        diffuseColor.rgb = mix(diffuseColor.rgb, sweater8, k8);`); };
    mat.customProgramCacheKey = () => 'sweater8'; mat.needsUpdate = true; m.material = mat; });
}
