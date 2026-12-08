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
  if (to === 'front' || to == null || typeof to === 'string' || (typeof to === 'number' && !g.actors[to])) p = hp.clone().add(V(0, 0, 8)); // an unknown target must never break the pose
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
/** World point the eyes aim at (studio-built characters): the gaze key's target, else the camera; eased between keys. */
export function eyeTarget(g, a, u, camera) {
  const keys = a.actor.gaze; if (!keys?.length) return camera.position.clone();
  const point = (to) => { if (to === 'front' || to == null || typeof to === 'string' || (typeof to === 'number' && !g.actors[to])) return camera.position.clone(); if (typeof to === 'number') { const o = g.actors[to]; const h = bone(o, 'head'); return h ? at(h) : o.holder.getWorldPosition(V()).add(V(0, height(o) * 0.5, 0)); } return V(...to).applyMatrix4(g.group.matrixWorld); };
  let i = 0; while (i < keys.length - 1 && u >= keys[i + 1].t) i++;
  const w = i === 0 ? 1 : smooth((u - keys[i].t) / 0.22); const cur = point(keys[i].to);
  return w >= 1 ? cur : point(keys[i - 1].to).lerp(cur, w);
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
export function reach(a, s, target, w = 1) {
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
    const s = (t.hand || 'right')[0]; const R = armOf(a, s); if (!R) continue; const Lh = handLength(a, s);
    let p;
    if (t.self) { // [out to the hand's side, height share, forward] of this character
      const { f, left } = facing(a); const base = a.holder.getWorldPosition(V()); const H = height(a);
      p = base.addScaledVector(left, (s === 'l' ? 1 : -1) * t.self[0] * H).add(V(0, t.self[1] * H, 0)).addScaledVector(f, t.self[2] * H);
    } else if (t.p) p = V(...t.p).applyMatrix4(g.group.matrixWorld);
    else {
      const o = g.actors[t.a]; const b = bone(o, t.bone || 'rShoulder'); if (!b) continue;
      const { f, left } = facing(o); const d = t.d || [0, 0, 0];
      p = at(b).addScaledVector(left, d[0]).add(V(0, d[1], 0)).addScaledVector(f, d[2]);
    }
    if (t.wob) p.add(V(...t.wob.axis).multiplyScalar(Math.sin((u - t.from) * Math.PI * 2 * (t.wob.hz ?? 1))));
    const dir = p.clone().sub(at(R.arm)).normalize();
    reach(a, s, p.clone().addScaledVector(dir, -Lh * (t.short ?? 1)), w);
  }
}

// ---------- lean to a side on the word (Christmas rhyme): actor.lean [{t, a}] ----------
// a > 0 leans toward the VIEWER's right (+x), a < 0 toward the viewer's left, like a teacher facing children.
function lean(a, u) {
  if (a.actor.peek9) { const { left } = facing(a); const v = a.actor.peek9 * Math.PI / 180 * smooth((u + 0.4) / 0.6); // opt-in (ep 5 v5): bend forward to look over a railing
    for (const [key, share] of [['spine', 0.45], ['spine1', 0.35], ['spine2', 0.2]]) { const b = bone(a, key); if (b) turnWorld(a.body, b, new THREE.Quaternion().setFromAxisAngle(left, v * share)); } }
  const k = a.actor.lean; if (!k?.length) return;
  let i = 0; while (i < k.length - 1 && u >= k[i + 1].t) i++;
  if (u < k[0].t) return;
  const prev = i ? k[i - 1].a : 0; const v = prev + (k[i].a - prev) * smooth((u - k[i].t) / (k[i].ease ?? 0.6));
  for (const [key, share] of [['spine', 0.5], ['spine1', 0.35], ['spine2', 0.2], ['head', 0.3]]) {
    const b = bone(a, key); if (b) turnWorld(a.body, b, new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -v * 0.24 * share));
  }
}

// ---------- carrying a box or the bell (Christmas rhyme): eq.carry [{from, to, who, hands, y, f, x, blend}] ----------
// The thing is placed first (height share y, forward f, out to the side x), then the hands are brought to it.
function carry(g, eq, u) {
  const list = eq.spec.carry; const sc = eq.group.scale.x;
  // always start from where it stands (not from last frame), so any moment renders the same
  eq.restP ||= eq.group.position.clone(); if (!eq.spec.move) eq.group.position.copy(eq.restP);
  for (const c of list) {
    const blend = c.blend ?? 0.6; const w = smooth((u - c.from) / blend) * smooth(((c.to ?? 1e9) - u) / blend);
    if (w <= 0) continue;
    const a = g.actors[c.who]; if (!a?.body) continue;
    const { f, left } = facing(a); const H = height(a); const side = c.x ?? 0;
    const p = a.holder.getWorldPosition(V()).addScaledVector(f, (c.f ?? 0.3) * H).add(V(0, (c.y ?? 0.45) * H, 0)).addScaledVector(left, side * H);
    if (c.bob) p.y += c.bob * Math.sin((u - c.from) * Math.PI * 2 * 1.1);
    const inv = new THREE.Matrix4().copy(g.group.matrixWorld).invert();
    const bell = eq.type === 'bell'; // held by the loop on top; a box is held by its two sides, around its middle
    const base = p.clone().applyMatrix4(inv); base.y -= (eq.height || 0.2) * sc * (bell ? 1 : 0.5);
    eq.group.position.lerp(base, w); eq.group.updateMatrixWorld(true);
    const now = eq.group.getWorldPosition(V()); now.y += (eq.height || 0.2) * sc * (bell ? 1 : 0.5);
    let shake = 0; for (const [s0, s1, kk = 1] of eq.spec.shake || []) shake = Math.max(shake, kk * smooth((u - s0) / 0.25) * smooth((s1 - u) / 0.25)); // kk (opt-in third value): a harder shake
    now.x += shake * 0.018 * Math.sin(u * 15 + 1.2); now.y += shake * 0.012 * Math.abs(Math.sin(u * 15));
    for (const s of bell ? [(c.hands || 'right')[0]] : ['l', 'r']) {
      const R = armOf(a, s); if (!R) continue; const Lh = handLength(a, s);
      const target = bell ? now.clone() : now.clone().addScaledVector(left, (s === 'l' ? 1 : -1) * ((eq.half || 0.15) * sc + Lh * 0.2));
      const dir = target.clone().sub(at(R.arm)).normalize();
      reach(a, s, target.addScaledVector(dir, -Lh * (bell ? 0.7 : 0.75)), w);
    }
    // the bell follows the real hand, so it never floats off it when the arm is too short
    if (bell && w > 0.97) { const hand = bone(a, (c.hands || 'right')[0] + 'Hand'); const palm = knuckle(hand) ? at(hand).lerp(knuckle(hand), 0.9) : at(hand);
      const q = palm.applyMatrix4(inv); q.y -= (eq.height || 0.2) * sc * 0.96; eq.group.position.copy(q); eq.group.updateMatrixWorld(true); }
  }
}

// ---------- closed eyes for a four-legged character with big front eyes (Christmas kitten): actor.eyes_closed ----------
// The face painter can't place lids on animals, so the blue irises are found in the model's texture and a furry lid
// with a curved "sleeping smile" line is laid over each eye, on the head bone. Shown from actor.sleep_from on.
function findEyes(a) {
  const head = bone(a, 'head') || a.holder; // a still model: the lids ride on the whole character
  const root = a.body?.obj || a.holder; const low = a.holder.getWorldPosition(V()).y + height(a) * 0.4;
  const { f, left } = facing(a); const centre = a.holder.getWorldPosition(V()); const found = [[], []]; const fur = []; const v = V();
  root.traverse((m) => {
    const img = m.isMesh && m.material?.map?.image; const uv = m.geometry?.attributes.uv; if (!img || !uv) return;
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, c.width, c.height).data; const flip = m.material.map.flipY;
    for (let i = 0; i < uv.count; i++) {
      const x = Math.min(c.width - 1, Math.max(0, Math.floor((uv.getX(i) % 1) * c.width))), y = Math.min(c.height - 1, Math.max(0, Math.floor((flip ? 1 - uv.getY(i) : uv.getY(i)) * c.height)));
      const o = (y * c.width + x) * 4; const r = px[o], gg = px[o + 1], b = px[o + 2];
      const blue = b > r * 1.25 && b > 70 && gg > r * 1.05;
      m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld);
      if (v.y < low) continue; if (blue) found[v.clone().sub(centre).dot(left) > 0 ? 0 : 1].push(v.clone()); else if (r > 120) fur.push([v.clone(), r, gg, b]);
    }
  });
  if (found.some((e) => e.length < 6)) return null;
  return found.map((pts) => {
    const mid = pts.reduce((t, p) => t.add(p), V()).multiplyScalar(1 / pts.length);
    const d = pts.map((p) => { const q = p.clone().sub(mid); q.addScaledVector(f, -q.dot(f)); return q.length(); }).sort((x, y) => x - y);
    const R = d[Math.floor(d.length * 0.92)] * 1.18; const front = Math.max(...pts.map((p) => p.clone().sub(mid).dot(f)));
    const near = fur.filter(([p]) => { const k = p.distanceTo(mid); return k > R * 1.05 && k < R * 1.7 && p.clone().sub(mid).dot(f) > -R * 0.4; });
    const med = (j) => near.map((n) => n[j]).sort((x, y) => x - y)[Math.floor(near.length * 0.6)] ?? [0, 225, 180, 140][j];
    const colour = new THREE.Color().setRGB(med(1) / 255, med(2) / 255, med(3) / 255, THREE.SRGBColorSpace);
    const lid = new THREE.Group();
    const skin = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), new THREE.MeshStandardMaterial({ color: colour, roughness: 0.9 })); skin.scale.set(1, 1, 0.34); lid.add(skin);
    const lash = new THREE.Mesh(new THREE.TorusGeometry(R * 0.62, R * 0.075, 8, 32, Math.PI * 0.72), new THREE.MeshStandardMaterial({ color: '#4A2A22', roughness: 0.8 }));
    lash.rotation.z = Math.PI * 1.14; lash.position.set(0, R * 0.28, R * 0.36); lid.add(lash);
    // placed in the world, then handed to the head bone so it moves with the head
    lid.position.copy(mid).addScaledVector(f, front * 0.55);
    lid.quaternion.setFromAxisAngle(Y, Math.atan2(f.x, f.z));
    lid.traverse((m) => { m.userData.noCast = true; m.userData.noCollide = true; });
    a.holder.parent.add(lid); lid.updateMatrixWorld(true); head.attach(lid);
    return lid;
  });
}
function sleepyEyes(a, u) {
  const c = a.actor.eyes_closed; if (!c && !a.actor.alive) return;
  if (a.lids === undefined) a.lids = findEyes(a);
  // a living animal also blinks (about every 3.4 s; every third one is a slow, contented blink)
  const n = Math.floor((u + 1.1) / 3.4), k = u + 1.1 - n * 3.4; const blink = !!a.actor.alive && k > 2.9 && k < (n % 3 === 2 ? 3.36 : 3.08);
  const shut = blink || (!!c && u >= Number(c.from ?? 0));
  for (const l of a.lids || []) l.visible = shut;
}

// ---------- head tilt for a STILL model (Christmas kitten): actor.tilt [{t, roll, pitch}] (radians) ----------
// The vertices above the neck turn about the neck, blended smoothly; always computed from the untouched shape.
function stillTilt(a, u) {
  const k = a.actor.tilt || []; const alive = a.actor.alive; if ((!k.length && !alive) || a.body) return;
  let i = 0; while (i < k.length - 1 && u >= k[i + 1].t) i++;
  const prev = i ? k[i - 1] : {}; const w = k.length ? smooth((u - k[i].t) / (k[i].ease ?? 0.7)) : 0;
  const mix = (n) => (!k.length || u < k[0].t ? 0 : (prev[n] || 0) + ((k[i][n] || 0) - (prev[n] || 0)) * w);
  const roll = mix('roll'), pitch = mix('pitch');
  a.holder.updateMatrixWorld(true); const { f } = facing(a); const right = Y.clone().cross(f); const H = height(a);
  const base = a.holder.getWorldPosition(V()); const pivot = base.clone().add(V(0, H * 0.46, 0)).addScaledVector(f, H * 0.08);
  const qr = new THREE.Quaternion().setFromAxisAngle(f, 0), qp = new THREE.Quaternion(); const v = V(), rel = V();
  a.holder.traverse((m) => {
    if (!m.isMesh || !m.geometry.attributes.position || m.userData.noCollide) return;
    if (!m.userData.tiltBase) { m.geometry = m.geometry.clone(); m.userData.tiltBase = m.geometry.attributes.position.array.slice(); }
    const P = m.geometry.attributes.position; const B = m.userData.tiltBase; const inv = m.matrixWorld.clone().invert();
    const L = Y.clone().cross(f); const breath = alive ? Math.sin(u * 2.5) : 0; const purr = alive === 'purr' ? 0.0016 * H * Math.sin(u * 38) : 0;
    // ears flick now and then, one after the other; the tail sways slowly
    const flick = (ph) => (alive ? 0.3 * Math.max(0, Math.sin(u * 1.25 + ph)) ** 14 * Math.sin(u * 22) : 0); const earL = flick(0.4), earR = flick(2.9);
    for (let j = 0; j < P.count; j++) {
      v.set(B[j * 3], B[j * 3 + 1], B[j * 3 + 2]).applyMatrix4(m.matrixWorld);
      const up = smooth((v.y - base.y - H * 0.42) / (H * 0.16)); const front = smooth((rel.copy(v).sub(base).dot(f) + H * 0.06) / (H * 0.16)); const s = up * front; // the tail stays still
      if (alive) {
        rel.copy(v).sub(base); const hy = rel.y / H, fw = rel.dot(f) / H, side = rel.dot(L) / H;
        const chest = smooth((hy - 0.08) / 0.2) * (1 - smooth((hy - 0.42) / 0.14)) * smooth((fw + 0.25) / 0.2);
        v.addScaledVector(L, side * 0.045 * H * breath * chest).addScaledVector(f, H * 0.008 * breath * chest); v.y += purr * chest;
        const ear = smooth((hy - 0.82) / 0.09) * smooth((Math.abs(side) - 0.07) / 0.07);
        if (ear > 0) { const root = base.clone().addScaledVector(L, Math.sign(side) * 0.14 * H).addScaledVector(f, fw * H); root.y += 0.82 * H; v.sub(root).applyAxisAngle(f, (side > 0 ? earL : -earR) * ear).add(root); }
        const tail = smooth((-fw - 0.24) / 0.2) * smooth((hy - 0.1) / 0.3);
        if (tail > 0) v.addScaledVector(L, H * 0.07 * tail * Math.sin(u * 1.7 + hy * 3));
      }
      if (s > 0) { qr.setFromAxisAngle(f, roll * s); qp.setFromAxisAngle(right, pitch * s); v.sub(pivot).applyQuaternion(qr).applyQuaternion(qp).add(pivot); }
      v.applyMatrix4(inv); P.setXYZ(j, v.x, v.y, v.z);
    }
    P.needsUpdate = true;
  });
  // the closed-eye lids ride along with the head
  for (const l of a.lids || []) {
    l.userData.home ||= { p: l.position.clone(), q: l.quaternion.clone() };
    l.parent.updateWorldMatrix(true, false); const pm = l.parent.matrixWorld; const pq = l.parent.getWorldQuaternion(new THREE.Quaternion());
    const q = new THREE.Quaternion().setFromAxisAngle(f, roll).multiply(new THREE.Quaternion().setFromAxisAngle(right, pitch));
    const wp = l.userData.home.p.clone().applyMatrix4(pm).sub(pivot).applyQuaternion(q).add(pivot);
    l.position.copy(wp.applyMatrix4(pm.clone().invert())); l.quaternion.copy(pq.clone().invert().multiply(q).multiply(pq).multiply(l.userData.home.q));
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
  g.actors.forEach((a) => { if (a.body?.life) lean(a, u); });
  g.group.updateMatrixWorld(true);
  g.actors.forEach((a) => { if (a.body?.life) touch(g, a, u); });
  for (const eq of g.equip || []) if (eq.spec?.carry?.length) carry(g, eq, u);
  g.actors.forEach((a) => sleepyEyes(a, u));
  g.actors.forEach((a) => stillTilt(a, u));
  for (const eq of g.equip || []) if (eq.spec?.cradle?.length) cradle(g, eq)(u);
  for (const eq of g.equip || []) { const o = Number.isInteger(eq.spec?.follow) ? g.actors[eq.spec.follow] : null; if (o) { const p = o.holder.position; eq.group.position.set(p.x - eq.spec.to[0], 0, p.z - eq.spec.to[2]); eq.group.updateMatrixWorld(true); } }
}
