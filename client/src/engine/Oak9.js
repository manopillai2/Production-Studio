// Ep 5 Orange Peel Prayer, preview v5 (7 Dec 2026, user's v4 feedback). All opt-in:
//   actor.hop9 {at, dur, to:[x,y,z], h, yaw}   a real jump: crouch, leap in an arc with tucked legs, soft landing
//   actor.guard9 true                          hands are kept outside the character's own body and head (no hand through the body)
//   actor.noShade9 true                        no room shadows across the face (v6: dark band over Holly's nose from lamps and beams)
//   actor.pace9 n                              walking pace factor for small walkers whose planted feet slid (SceneEngine _body)
//   oak6rich {snowman9}, oak6world7 {gifts9}, oak6xmas {stock9}   better snowman, gifts clear of the door, shaped stockings
import * as THREE from 'three';
import { std, mesh, at, ease, clamp01 } from './Oak6Base.js';
import { bone, reach } from './Perform.js';

const { PI, sin, cos, max, min } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const wp = (b) => b.getWorldPosition(V());

// ---------- jump ----------
function hop(g, a, u) {
  const h = a.actor.hop9; const k = (u - h.at) / h.dur; const B = a.body;
  if (k < -0.35 / h.dur) return;
  if (k < 0) { const c = sin(PI * clamp01((u - h.at + 0.35) / 0.35) * 0.5); a.holder.scale.y *= 1 - 0.14 * c; return; } // gather
  const c = clamp01(k); const from = a.holder.position.clone(); const to = V(...h.to);
  a.holder.position.lerpVectors(from, to, c); a.holder.position.y = from.y + (to.y - from.y) * c + (h.h ?? 0.5) * 4 * c * (1 - c);
  if (h.yaw != null) { let d = h.yaw - a.holder.rotation.y; d = Math.atan2(sin(d), cos(d)); a.holder.rotation.y += d * ease(c); }
  const air = sin(PI * c);
  a.holder.updateMatrixWorld(true);
  if (B && air > 0.01) {
    const right = V(1, 0, 0).applyQuaternion(a.holder.getWorldQuaternion(new THREE.Quaternion()));
    for (const [key, ang] of [['lThigh', -0.9], ['rThigh', -0.9], ['lShin', 1.2], ['rShin', 1.2]]) {
      const b = bone(a, key); if (!b) continue; let r = B.life.get(b); if (!r) { r = { base: new THREE.Quaternion() }; B.life.set(b, r); } if (!r.turned) r.base.copy(b.quaternion); r.turned = true;
      const pq = b.parent.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.premultiply(pq.clone().invert().multiply(new THREE.Quaternion().setFromAxisAngle(right, ang * air)).multiply(pq)); b.updateMatrixWorld(true);
    }
    a.holder.scale.y *= 1 + 0.08 * air;
  }
  if (k >= 1 && k < 1 + 0.25 / h.dur) a.holder.scale.y *= 1 - 0.12 * sin(PI * (u - h.at - h.dur) / 0.25); // landing squash
  a.holder.updateMatrixWorld(true);
}

// ---------- hands stay outside the body ----------
/** Radius of the trunk: the 55th percentile distance of the torso's skin from the hips-neck line (measured once). */
function trunk(a) {
  const B = a.body; if (B.trunk9 !== undefined) return B.trunk9;
  const hips = bone(a, 'hips'), neck = bone(a, 'neck'); if (!hips || !neck) return (B.trunk9 = null);
  const own = new Set(['spine', 'spine1', 'spine2'].map((k) => bone(a, k)).filter(Boolean));
  const A = wp(hips), axis = wp(neck).sub(A); const len2 = axis.lengthSq(); const d = []; const v = V();
  B.obj.traverse((m) => {
    if (!m.isSkinnedMesh || m.userData.mouthLayer || !m.visible) return;
    const idx = new Set(m.skeleton.bones.map((b, i) => (own.has(b) ? i : -1)).filter((i) => i >= 0)); if (!idx.size) return;
    const J = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight; const step = max(1, Math.floor(J.count / 4000));
    for (let i = 0; i < J.count; i += step) { let w = 0; for (let k = 0; k < 4; k++) if (idx.has(J.getComponent(i, k))) w += W.getComponent(i, k); if (w < 0.7) continue;
      m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).sub(A); const t = clamp01(v.dot(axis) / len2); d.push(v.addScaledVector(axis, -t).length()); }
  });
  d.sort((x, y) => x - y);
  return (B.trunk9 = d.length > 20 ? d[Math.floor(d.length * 0.55)] / a.holder.getWorldScale(V()).x : null);
}
const handPoints = (a, s) => { const hand = bone(a, `${s}Hand`), fore = bone(a, `${s}Fore`); if (!hand || !fore) return []; const pts = [wp(hand), wp(fore).lerp(wp(hand), 0.55)]; hand.traverse((b) => { if (b !== hand && b.isBone) pts.push(wp(b)); }); return pts; };
/** Deepest point of this hand inside the trunk or the head: {depth (m), push direction}. */
function inside(a, s, r) {
  const A = wp(bone(a, 'hips')), N = wp(bone(a, 'neck')); const axis = N.clone().sub(A); const len2 = axis.lengthSq();
  const head = bone(a, 'head'); const H = a.h0 * a.holder.scale.y; const hc = head ? wp(head).add(V(0, H * 0.13, 0)) : null; const hr = H * 0.17;
  let worst = { depth: 0, dir: null };
  for (const p of handPoints(a, s)) {
    const q = p.clone().sub(A); const t = q.dot(axis) / len2;
    if (t > -0.12 && t < 1.05) { const rad = q.addScaledVector(axis, -clamp01(t)); const d = rad.length(); if (r - d > worst.depth) worst = { depth: r - d, dir: rad.normalize() }; }
    if (hc) { const q2 = p.clone().sub(hc); const d = q2.length(); if (hr - d > worst.depth) worst = { depth: hr - d, dir: q2.normalize() }; }
  }
  return worst;
}
function guard(a) {
  const base = trunk(a); if (!base) return; a.holder.updateMatrixWorld(true);
  const r = base * a.holder.getWorldScale(V()).x; const q = a.holder.getWorldQuaternion(new THREE.Quaternion());
  const f = V(0, 0, 1).applyQuaternion(q).setY(0).normalize(); const left = V(0, 1, 0).cross(f);
  let pen = 0;
  for (const s of ['l', 'r']) {
    const hand = bone(a, `${s}Hand`); if (!hand) continue; const side = left.clone().multiplyScalar(s === 'l' ? 1 : -1);
    let target = wp(hand); let w = inside(a, s, r);
    for (let it = 0; it < 6 && w.depth > 0.004; it++) {
      const dir = w.dir.clone().addScaledVector(side, 0.8).addScaledVector(f, 0.45).normalize();
      target = wp(hand).addScaledVector(dir, w.depth + 0.015); reach(a, s, target, 1); a.holder.updateMatrixWorld(true); w = inside(a, s, r);
    }
    pen = max(pen, w.depth);
  }
  a.body.pen9 = pen; // metres still inside (tools/checks/check-hand-body.js reads this)
}

// ---------- the bow is carried in both hands and placed on the tree (oak6bow {carry9:[{from, actor, blend}], place9:{at, dur}, yaw9}) ----------
function bow9(g, eq, u) {
  const sp = eq.spec; const mid = (c) => { const a = g.actors[c.actor]; const l = a && bone(a, 'lHand'), r = a && bone(a, 'rHand'); if (!l || !r) return null; const f = V(0, 0, 1).applyQuaternion(a.holder.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize(); const m = wp(l).add(wp(r)).multiplyScalar(0.5); return c.off ? m.add(V(...c.off)) : m.addScaledVector(f, c.fwd ?? 0.07).add(V(0, c.up ?? 0.03, 0)); }; // off: the bow sits this far from the hands in the room, so a side-on holder's arms stay behind it
  const list = (sp.carry9 || []).filter((c) => u >= c.from); const c = list.at(-1); let p = c ? mid(c) : null;
  if (p && c.blend && list.length > 1) { const q = mid(list.at(-2)); if (q) p = q.lerp(p, ease(clamp01((u - c.from) / c.blend))); }
  const pl = sp.place9; if (pl && u >= pl.at) { const to = V(...sp.bowAt); p = p ? p.lerp(to, ease(clamp01((u - pl.at) / (pl.dur ?? 0.4)))) : to; if (u >= pl.at + (pl.dur ?? 0.4)) p = to; }
  eq.group.visible = !!p; if (p) { eq.group.position.copy(p); eq.group.rotation.y = sp.yaw9 ?? 0; eq.group.updateMatrixWorld(true); }
}

export function post9(g, u) {
  for (const a of g.actors) if (a.actor.hop9) hop(g, a, u);
  for (const a of g.actors) if (a.actor.noShade9 && a.body && !a.body.shade9) { const h = bone(a, 'head'); if (h) { h.traverse((m) => { if (m.isMesh) { m.receiveShadow = false; m.material.needsUpdate = true; } }); a.body.shade9 = true; } }
  g.group.updateMatrixWorld(true);
  for (const a of g.actors) if (a.actor.guard9 && a.body?.life) guard(a);
  for (const eq of g.equip || []) if (eq.spec?.type === 'oak6bow' && eq.spec.v9) bow9(g, eq, u);
}

// ---------- the snowman ----------
export function snowman9() {
  const g = new THREE.Group(); const snow = std('#FFF8F0', { roughness: 0.92, emissive: '#6A5266', emissiveIntensity: 0.16 });
  const coal = std('#1E1A22', { roughness: 0.5 }), red = std('#D2403C', { roughness: 0.9 }), cream = std('#F8ECD4', { roughness: 0.95 }), wood = std('#5E3F2A'), carrotM = std('#F28A28', { roughness: 0.6 });
  const ball = (r, x, y, z, m = snow, sy = 0.92) => { const o = at(mesh(new THREE.SphereGeometry(r, 36, 26), m), x, y, z); o.scale.y = sy; g.add(o); return o; };
  ball(0.56, 0, 0.12, 0, snow, 0.35); ball(0.5, 0, 0.5, 0); ball(0.37, 0, 1.11, 0.02); ball(0.31, 0, 1.64, 0.03, snow, 0.95);
  for (const s of [-1, 1]) { ball(0.045, s * 0.11, 1.71, 0.31, coal, 1); ball(0.012, s * 0.11 + 0.015, 1.73, 0.352, std('#FFFFFF', { emissive: '#FFFFFF', emissiveIntensity: 0.6 }), 1); ball(0.05, s * 0.18, 1.6, 0.27, std('#F29A9A', { roughness: 0.9 }), 0.7); }
  for (let i = -3; i <= 3; i++) ball(0.019, i * 0.043, 1.51 + i * i * 0.0065, 0.318 - i * i * 0.004, coal, 1);
  const nose = at(mesh(new THREE.ConeGeometry(0.055, 0.3, 16), carrotM), 0.01, 1.63, 0.46); nose.rotation.x = PI / 2; g.add(nose);
  for (const y of [1.24, 1.08, 0.92]) ball(0.036, 0, y, 0.02 + Math.sqrt(max(0, 0.137 - ((y - 1.11) / 0.92) ** 2)), coal, 1);
  const ring = (R, t, y, m) => { const o = at(mesh(new THREE.TorusGeometry(R, t, 12, 36), m), 0, y, 0.02); o.rotation.x = PI / 2; g.add(o); };
  ring(0.255, 0.075, 1.39, red); ring(0.272, 0.022, 1.39, cream);
  const tail = new THREE.Group(); tail.position.set(0.16, 1.36, 0.28); tail.rotation.set(-0.12, 0.25, 0.16); g.add(tail);
  for (let i = 0; i < 6; i++) tail.add(at(mesh(new THREE.BoxGeometry(0.14, 0.075, 0.05), i % 2 ? cream : red), 0, -0.04 - i * 0.075, 0.004 * i));
  for (let i = -2; i <= 2; i++) tail.add(at(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 6), red), i * 0.028, -0.51, 0.024));
  const hat = new THREE.Group(); hat.position.set(0, 1.87, 0.01); hat.rotation.z = -0.14; g.add(hat);
  hat.add(mesh(new THREE.SphereGeometry(0.255, 28, 18, 0, PI * 2, 0, PI / 2), red));
  const band = mesh(new THREE.TorusGeometry(0.25, 0.05, 12, 36), cream); band.rotation.x = PI / 2; hat.add(band); hat.add(at(mesh(new THREE.SphereGeometry(0.09, 18, 14), cream), 0, 0.29, 0));
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(s * 0.33, 1.16, 0.02); arm.rotation.z = -s * (PI / 2 - 0.5); g.add(arm);
    arm.add(at(mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.42, 8), wood), 0, 0.2, 0));
    const mit = at(mesh(new THREE.SphereGeometry(0.085, 18, 14), red), 0, 0.47, 0); mit.scale.set(0.85, 1.15, 0.7); arm.add(mit); arm.add(at(mesh(new THREE.SphereGeometry(0.038, 10, 8), red), -s * 0.07, 0.44, 0)); arm.add(at(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.045, 14), cream), 0, 0.39, 0));
  }
  return g;
}

// ---------- one knitted stocking (origin at its hanging loop, faces +z) ----------
export function stocking9(body, trim) {
  const g = new THREE.Group(); const s = new THREE.Shape();
  s.moveTo(-0.075, -0.07); s.lineTo(0.075, -0.07); s.lineTo(0.072, -0.27); s.quadraticCurveTo(0.075, -0.3, 0.115, -0.31);
  s.quadraticCurveTo(0.175, -0.325, 0.17, -0.38); s.quadraticCurveTo(0.16, -0.435, 0.07, -0.43); s.quadraticCurveTo(-0.08, -0.425, -0.08, -0.32); s.lineTo(-0.075, -0.07);
  const boot = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 4, curveSegments: 16 });
  g.add(mesh(boot, std(body, { roughness: 0.95 }), false));
  const cuff = at(mesh(new THREE.CapsuleGeometry(0.042, 0.115, 8, 16), std('#FBF3E4', { roughness: 1 }), false), 0, -0.085, 0.022); cuff.rotation.z = PI / 2; g.add(cuff);
  const patch = (x, y, r) => { const p = at(mesh(new THREE.CircleGeometry(r, 20), std(trim, { roughness: 0.95 }), false), x, y, 0.056); g.add(p); };
  patch(0.128, -0.373, 0.038); patch(-0.037, -0.372, 0.037);
  for (const y of [-0.175, -0.225]) g.add(at(mesh(new THREE.BoxGeometry(0.148, 0.018, 0.006), std(trim), false), -0.001, y, 0.056));
  g.add(at(mesh(new THREE.TorusGeometry(0.025, 0.005, 8, 16), std(trim), false), -0.05, -0.03, 0.025));
  return g;
}
