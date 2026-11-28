// Performance layer for the cinematic versions (Project 07): the things that make two characters feel alive and close.
//  actor.gaze   [{t, to}]   looks at something (another actor index, a point [x,y,z], or 'front' = the viewer),
//                           turning chest, neck and head together, then holding the look
//  actor.warm   true        slow weight shift in the body, so nobody stands like a statue
//  actor.touch  [{from, to, hand: 'left'|'right', a, bone, d}]   a hand rests on the other one (shoulder, back)
//  cup.cradle   [{t, who, hands: 'both'|'left'|'right', at: 'chest'|'mouth'|'show'|'give', to}]   the cup is placed
//                           first and the hands are brought to its SIDES, then checked against the hand's real skin:
//                           no part of a hand is ever inside the cup, and the cup never covers the hands.
// Every bone turned here is recorded in body.life and put back before the next frame.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
const Y = V(0, 1, 0);

export const bone = (a, key) => { const B = a?.body; return B?.rig.map[key] ? B.obj.getObjectByName(B.rig.map[key].name) : null; };
const keep = (B, b) => { let r = B.life.get(b); if (!r) { r = { base: new THREE.Quaternion() }; B.life.set(b, r); } if (!r.turned) r.base.copy(b.quaternion); r.turned = true; };
/** Turn a bone by a WORLD rotation, on top of its pose. */
function turnWorld(B, b, q) {
  if (!b) return; keep(B, b); b.parent.updateWorldMatrix(true, false);
  const pq = b.parent.getWorldQuaternion(new THREE.Quaternion());
  b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); b.updateMatrixWorld(true);
}
const facing = (a) => { const f = V(0, 0, 1).applyQuaternion(a.holder.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize(); return { f, left: Y.clone().cross(f), yaw: Math.atan2(f.x, f.z) }; };
const at = (b) => b.getWorldPosition(V());
const height = (a) => a.h0 * a.holder.scale.y;

// ---------- eye contact ----------
function gazeAngles(g, a, head, to) {
  const hp = at(head); const { yaw } = facing(a);
  let p;
  if (to === 'front' || to == null) p = hp.clone().add(V(0, 0, 8));
  else if (typeof to === 'number') { const o = g.actors[to]; const h = bone(o, 'head'); p = h ? at(h) : o.holder.getWorldPosition(V()).add(V(0, height(o) * 0.5, 0)); }
  else p = V(...to).applyMatrix4(g.group.matrixWorld);
  const d = p.sub(hp); let y = Math.atan2(d.x, d.z) - yaw; y = Math.atan2(Math.sin(y), Math.cos(y));
  if (Math.abs(y) > 2.3) y = 0; // behind them: don't wrench the neck round
  return [clamp(y, -0.85, 0.85), clamp(Math.atan2(-d.y, Math.hypot(d.x, d.z)), -0.42, 0.5)]; // + pitch = down
}
function gaze(g, a, u) {
  const keys = a.actor.gaze; const head = bone(a, 'head'); if (!keys?.length || !head) return;
  let i = 0; while (i < keys.length - 1 && u >= keys[i + 1].t) i++;
  const cur = gazeAngles(g, a, head, keys[i].to); const w = i === 0 ? 1 : smooth((u - keys[i].t) / (keys[i].ease ?? 0.55));
  const prev = i === 0 || w >= 1 ? cur : gazeAngles(g, a, head, keys[i - 1].to);
  const k = a.actor.sleep_from != null ? 0 : 1;
  const yaw = (prev[0] + (cur[0] - prev[0]) * w) * k, pitch = (prev[1] + (cur[1] - prev[1]) * w) * k;
  const { f } = facing(a);
  for (const [key, ys, ps] of [['spine2', 0.18, 0.08], ['neck', 0.3, 0.32], ['head', 0.48, 0.55]]) {
    const b = bone(a, key) || (key === 'spine2' ? bone(a, 'spine1') : null); if (!b) continue;
    const right = Y.clone().cross(f.clone().applyAxisAngle(Y, yaw * ys));
    const q = new THREE.Quaternion().setFromAxisAngle(Y, yaw * ys).premultiply(new THREE.Quaternion().setFromAxisAngle(right, pitch * ps));
    turnWorld(a.body, b, q);
  }
}
// ---------- weight shift ----------
function warm(a, u, k) {
  if (!a.actor.warm || a.body.riding || a.actor.sleep_from != null) return;
  const calm = 1 - 0.8 * (a.body.actW || 0); const ph = k * 2.4 + (a.body.phase || 0);
  const { f } = facing(a); const sway = 0.035 * Math.sin(u * 1.05 + ph) * calm;
  turnWorld(a.body, bone(a, 'spine') || bone(a, 'spine1'), new THREE.Quaternion().setFromAxisAngle(f, sway));
  turnWorld(a.body, bone(a, 'neck'), new THREE.Quaternion().setFromAxisAngle(f, -sway * 0.7));
}

// ---------- arms: put a wrist at a point (two bones, the elbow down and out) ----------
function armOf(a, s) { const arm = bone(a, `${s}Arm`), fore = bone(a, `${s}Fore`), hand = bone(a, `${s}Hand`); return arm && fore && hand ? { arm, fore, hand } : null; }
function aim(B, b, from, to) { turnWorld(B, b, new THREE.Quaternion().setFromUnitVectors(from.clone().normalize(), to.clone().normalize())); }
function reach(a, s, target, w = 1) {
  const R = armOf(a, s); if (!R || w <= 0) return;
  const S = at(R.arm), E = at(R.fore), W = at(R.hand); const la = S.distanceTo(E), lb = E.distanceTo(W);
  const T = W.clone().lerp(target, w); const to = T.clone().sub(S); const d = clamp(to.length(), Math.abs(la - lb) + 1e-3, (la + lb) * 0.995); to.normalize();
  const { f, left } = facing(a); const pole = V(0, -1, 0).addScaledVector(left, s === 'l' ? 0.75 : -0.75).addScaledVector(f, -0.25);
  pole.addScaledVector(to, -pole.dot(to)).normalize();
  const x = (la * la - lb * lb + d * d) / (2 * d); const h = Math.sqrt(Math.max(0, la * la - x * x));
  const elbow = S.clone().addScaledVector(to, x).addScaledVector(pole, h);
  aim(a.body, R.arm, E.sub(S), elbow.sub(S));
  const E2 = at(R.fore); aim(a.body, R.fore, at(R.hand).sub(E2), S.clone().addScaledVector(to, d).sub(E2));
}
const knuckle = (hand) => { const kids = hand.children.filter((c) => c.isBone).map(at); return kids.length ? kids.reduce((t, v) => t.add(v), V()).multiplyScalar(1 / kids.length) : null; };
function handLength(a, s) { const h = bone(a, `${s}Hand`); const k = h && knuckle(h); return k ? at(h).distanceTo(k) : height(a) * 0.05; }
/** Skin vertices that move with this hand (its bone and finger bones), a sample of at most 220. */
function handSkin(a, s) {
  const B = a.body; const key = `${s}Skin`; B.handSkin ||= {}; if (B.handSkin[key]) return B.handSkin[key];
  const hand = bone(a, `${s}Hand`); const own = new Set(); hand?.traverse((b) => own.add(b)); const out = [];
  B.obj.traverse((m) => {
    if (!m.isSkinnedMesh || m.userData.mouthLayer || !m.visible) return;
    const idx = new Set(m.skeleton.bones.map((b, i) => (own.has(b) ? i : -1)).filter((i) => i >= 0)); if (!idx.size) return;
    const J = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight;
    for (let i = 0; i < J.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (idx.has(J.getComponent(i, k))) w += W.getComponent(i, k); if (w > 0.6) out.push([m, i]); }
  });
  const step = Math.max(1, Math.floor(out.length / 220));
  return (B.handSkin[key] = out.filter((_, i) => i % step === 0));
}

// ---------- the cup ----------
/** Where the cup should be for one cradle key (its centre, in world space, and how far it tips toward the face). */
function cupSpot(g, k, half, radius) {
  const a = g.actors[k.who]; const { f } = facing(a); const H = height(a);
  const l = at(bone(a, 'lArm')), r = at(bone(a, 'rArm')); const mid = l.add(r).multiplyScalar(0.5);
  const R = armOf(a, 'l'); const len = R ? at(R.arm).distanceTo(at(R.fore)) + at(R.fore).distanceTo(at(R.hand)) : H * 0.3;
  if (k.at === 'mouth') {
    const m = a.face?.mouth?.() || at(bone(a, 'head')).addScaledVector(f, H * 0.12);
    // the near rim at the lips, the cup tipped toward the face
    return { p: m.addScaledVector(f, radius * 1.15 + 0.008).add(V(0, -half * 0.75 - (k.drop ?? 0), 0)), tilt: k.tilt ?? 0.55, f };
  }
  if (k.at === 'give') { const o = g.actors[k.to]; const a2 = at(bone(o, 'lArm')).add(at(bone(o, 'rArm'))).multiplyScalar(0.5);
    const p = mid.clone().lerp(a2, k.share ?? 0.55); p.y = Math.min(mid.y, a2.y) - (k.drop ?? 0.05); return { p, tilt: 0, f }; }
  const show = k.at === 'show';
  const p = mid.addScaledVector(f, len * (show ? 0.92 : 0.78) + radius).add(V(0, len * (show ? 0.12 : -0.42), 0));
  if (k.side) p.addScaledVector(Y.clone().cross(f), k.side * len);
  return { p, tilt: 0, f };
}
function cradle(g, eq) {
  return (u) => {
    const keys = eq.spec.cradle; const sc = eq.group.scale.y; const half = 0.05 * sc, radius = 0.054 * sc;
    if (!eq.rest) eq.rest = { p: eq.group.position.clone(), ry: eq.group.rotation.y };
    const rest = () => { const p = eq.rest.p.clone().applyMatrix4(g.group.matrixWorld); return { p: p.add(V(0, half, 0)), tilt: 0, f: V(0, 0, 1) }; };
    let i = -1; while (i < keys.length - 1 && u >= keys[i + 1].t) i++;
    if (i < 0) { eq.group.position.copy(eq.rest.p); eq.group.rotation.set(0, eq.rest.ry, 0); eq.group.updateMatrixWorld(true); return; }
    const K = keys[i], P = keys[i - 1]; const w = P || K.t > 0.05 ? smooth((u - K.t) / (K.blend ?? 0.6)) : 1;
    const A = P ? cupSpot(g, P, half, radius) : rest(); const C = cupSpot(g, K, half, radius);
    const p = (w >= 1 ? C.p : A.p.lerp(C.p, w)); const tilt = A.tilt + (C.tilt - A.tilt) * w; const f = w < 0.5 && P ? A.f : C.f;
    // who holds how firmly: the old holder lets go only after the new one has arrived
    const grips = new Map(); const add = (key, kk, weight) => { for (const s of kk.hands === 'both' || !kk.hands ? ['l', 'r'] : [kk.hands[0]]) { const id = `${kk.who}${s}`; grips.set(id, { who: kk.who, s, w: Math.max(grips.get(id)?.w || 0, weight) }); } };
    add('new', K, w >= 1 ? 1 : smooth(w / 0.55)); if (P && w < 1) add('old', P, 1 - smooth((w - 0.6) / 0.4));
    // keep the cup within the holder's reach
    for (const grip of grips.values()) { if (grip.who !== K.who || w < 1) continue; const R = armOf(g.actors[grip.who], grip.s); if (!R) continue;
      const S = at(R.arm); const max = (S.distanceTo(at(R.fore)) + at(R.fore).distanceTo(at(R.hand))) * 0.98 + handLength(g.actors[grip.who], grip.s) * 0.6; const d = p.distanceTo(S); if (d > max) p.lerp(S, (d - max) / d); }
    const axis = Y.clone().cross(f.clone().negate()).normalize(); const q = new THREE.Quaternion().setFromAxisAngle(axis, tilt);
    const yaw = Math.atan2(f.x, f.z) - Math.PI / 2; // the handle points away from the holder
    const quat = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y, yaw));
    const up = Y.clone().applyQuaternion(q); const base = p.clone().addScaledVector(up, -half);
    const inv = new THREE.Matrix4().copy(g.group.matrixWorld).invert();
    eq.group.position.copy(base.applyMatrix4(inv)); eq.group.quaternion.copy(quat); eq.group.updateMatrixWorld(true);
    let worst = 0; const v = V();
    for (const grip of grips.values()) {
      const a = g.actors[grip.who]; const s = grip.s; const R = armOf(a, s); if (!R || grip.w <= 0) continue;
      const { f: fw, left } = facing(a); const side = left.clone().multiplyScalar(s === 'l' ? 1 : -1); const Lh = handLength(a, s);
      const fingers = fw.clone().multiplyScalar(0.9).addScaledVector(side, -0.12).addScaledVector(Y, 0.22).normalize();
      let off = radius + Lh * 0.14; let pen = 0;
      const saved = [R.arm, R.fore, R.hand].map((b) => b.quaternion.clone());
      for (let it = 0; it < 6; it++) {
        [R.arm, R.fore, R.hand].forEach((b, j) => b.quaternion.copy(saved[j])); a.holder.updateMatrixWorld(true);
        const palm = p.clone().addScaledVector(side, off).addScaledVector(up, -half * 0.25);
        reach(a, s, palm.clone().addScaledVector(fingers, -Lh * 0.75), grip.w);
        const k = knuckle(R.hand); if (k) aim(a.body, R.hand, k.sub(at(R.hand)), at(R.hand).addScaledVector(fingers, 1).sub(at(R.hand)).lerp(knuckle(R.hand).sub(at(R.hand)), 1 - grip.w));
        // measure: how deep is any skin point of this hand inside the cup?
        a.holder.updateMatrixWorld(true); pen = 0;
        for (const [m, vi] of handSkin(a, s)) { m.getVertexPosition(vi, v); v.applyMatrix4(m.matrixWorld).sub(p); const h = v.dot(up); if (Math.abs(h) > half + 0.006) continue; const r = v.addScaledVector(up, -h).length(); pen = Math.max(pen, radius + 0.003 - r); }
        if (pen <= 0.001) break; off += pen + 0.004;
      }
      if (grip.w > 0.95) worst = Math.max(worst, pen);
    }
    eq.pen = worst; // metres a hand is still inside the cup (QA reads this)
  };
}

function touch(g, a, u) {
  for (const t of a.actor.touch || []) {
    const w = smooth((u - t.from) / 0.7) * smooth(((t.to ?? 1e9) - u) / 0.6 + 0); if (w <= 0) continue;
    const s = (t.hand || 'right')[0]; const o = g.actors[t.a]; const b = bone(o, t.bone || 'rShoulder'); if (!b) continue;
    const { f, left } = facing(o); const d = t.d || [0, 0, 0];
    const p = at(b).addScaledVector(left, d[0]).add(V(0, d[1], 0)).addScaledVector(f, d[2]);
    const R = armOf(a, s); if (!R) continue; const dir = p.clone().sub(at(R.arm)).normalize(); const Lh = handLength(a, s);
    reach(a, s, p.clone().addScaledVector(dir, -Lh), w);
  }
}

/** Squash and stretch for 0.7 s from each time: [width, height] factors. */
function popScale(times, u) { let x = 1, y = 1; for (const t of times) { const k = (u - t) / 0.7; if (k > 0 && k < 1) { const s = Math.sin(k * Math.PI * 3) * (1 - k) * 0.1; x -= s * 0.6; y += s; } } return [x, y]; }
/** Called after the body, listening and life layers: gaze, weight shift, touching and the cup in both hands. */
export function perform(g, u) {
  g.group.updateMatrixWorld(true);
  for (const a of g.actors) if (a.actor.pop) { const [x, y] = popScale(a.actor.pop, u); a.holder.scale.multiply(V(x, y, x)); }
  for (const eq of g.equip || []) if (eq.spec?.pop) { eq.base ||= eq.group.scale.clone(); const [x, y] = popScale(eq.spec.pop, u); eq.group.scale.set(eq.base.x * x, eq.base.y * y, eq.base.z * x); }
  g.group.updateMatrixWorld(true);
  g.actors.forEach((a, i) => { if (a.body?.life) { warm(a, u, i); gaze(g, a, u); } });
  g.actors.forEach((a) => { if (a.body?.life) touch(g, a, u); });
  for (const eq of g.equip || []) if (eq.spec?.cradle?.length) cradle(g, eq)(u);
  for (const eq of g.equip || []) { const o = Number.isInteger(eq.spec?.follow) ? g.actors[eq.spec.follow] : null; if (o) { const p = o.holder.position; eq.group.position.set(p.x - eq.spec.to[0], 0, p.z - eq.spec.to[2]); eq.group.updateMatrixWorld(true); } }
}
