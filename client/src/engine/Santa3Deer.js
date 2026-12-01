// "Where Is Santa?" Version 3: the premium reindeer (Meshy model with a four-leg rig), driven through the same pose()
// interface as the Version 2 code-built animal, so the performance carries over. Everything is set from the bind pose
// every frame. Local frame: +x forward, y up, +z the animal's right side.
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { twoBone, HOOF } from './Santa2Deer.js';

const { PI, sin, cos, min, max, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const clamp = (x, a, b) => min(b, max(a, x));

export const DEER_URL = '/media/cards/168/meshy-1796133797983-rig.glb';
const SCALE = 1.25, SHIFT = 0.08; // model metres → set metres; forward offset so the hooves sit where the V2 path expects
const OLD_REST = V(0.56, 1.06, 0); // the V2 head-centre rest point the story's head targets are written against
const CENTRE = [0, 0.895, 0.262]; // head centre in the model's own bind pose (+z forward)
const LEG = [ // 0 left-fore, 1 right-fore, 2 left-hind, 3 right-hind
  ['frontUprL', 'frontLwrL', null, 'frontHorselinkL', 'frontFootL'], ['frontUprR', 'frontLwrR', null, 'frontHorselinkR', 'frontFootR'],
  ['rearUprL', 'rearLeg_L_02', 'rearLwrL', 'rearHorselinkL', 'rearFootL'], ['rearUprR', 'rearLeg_R_02', 'rearLwrR', 'rearHorselinkR', 'rearFootR'],
];

const wpos = (o) => o.getWorldPosition(V());
const wquat = (o) => o.getWorldQuaternion(Q());
/** Rotate a bone by a world rotation. */
function rotate(bone, q) { const nw = q.clone().multiply(wquat(bone)); bone.quaternion.copy(wquat(bone.parent).invert().multiply(nw)); bone.updateMatrixWorld(true); }
/** Swing a bone so that the point `from` (rigid under it) points toward `to`. */
function aim(bone, from, to, limit = PI) {
  const o = wpos(bone); const a = from.clone().sub(o).normalize(), b = to.clone().sub(o).normalize(); const q = Q().setFromUnitVectors(a, b);
  const ang = 2 * Math.acos(min(1, abs(q.w))); if (ang > limit) q.slerp(Q(), 1 - limit / ang); rotate(bone, q);
}

export function meshyReindeer(gltf) {
  const g = new THREE.Group(); g.rotation.order = 'YZX';
  const fit = new THREE.Group(); const model = skeletonClone(gltf.scene); fit.add(model); fit.rotation.y = PI / 2; fit.scale.setScalar(SCALE); fit.position.x = SHIFT; g.add(fit);
  const bones = {}; const meshes = []; const rest = [];
  model.traverse((o) => { if (o.isBone) { bones[o.name] = o; rest.push([o, o.quaternion.clone(), o.position.clone()]); } if (o.isMesh) { meshes.push(o); o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; } });
  const B = (n) => { const b = bones[n] || bones[n.replace(/_([LR])_/, '$1_')]; if (!b) throw new Error(`reindeer bone ${n} missing (have ${Object.keys(bones).join(' ')})`); return b; };
  for (const m of meshes) { const old = m.material; m.material = new THREE.MeshPhysicalMaterial({ map: old.map, normalMap: old.normalMap || null, roughness: 0.74, metalness: 0, sheen: 0.4, sheenRoughness: 0.55, sheenColor: new THREE.Color('#ffdcb4'), envMapIntensity: 0.55, emissive: new THREE.Color('#ffffff'), emissiveMap: old.map, emissiveIntensity: 0.035 }); }
  g.updateMatrixWorld(true);
  const toModel = (x, y, z) => fit.localToWorld(V(x, y, z));
  const at0 = (n) => wpos(B(n));
  // bind measurements (g is at the origin, so world = local)
  const legs = LEG.map(([a, b, c, d, e]) => { const S = at0(a), K = at0(b), H = c ? at0(c) : null, F = at0(d), P = at0(e); const ground = V(P.x + 0.035, 0, P.z); return { a: B(a), b: B(b), c: c ? B(c) : null, d: B(d), e: B(e), la: S.distanceTo(K), lb: K.distanceTo(H || F), ground, F: F.clone().sub(ground), P: P.clone().sub(F), H: H ? H.clone().sub(F) : null, footQ: wquat(B(e)) }; });
  const headBone = B('head'); const centre0 = toModel(...CENTRE); const centreLocal = headBone.worldToLocal(centre0.clone()); const headQ = wquat(headBone);

  // every bind vertex once, to fit the harness to the real body
  const verts = []; for (const m of meshes) { const v = V(); const n = m.geometry.attributes.position.count; for (let i = 0; i < n; i++) { m.getVertexPosition(i, v); verts.push(v.clone().applyMatrix4(m.matrixWorld)); } }
  const slice = (point, axis, reach, thick = 0.012) => { const side = V(0, 0, 1); const up = side.clone().cross(axis).normalize(); if (up.y < 0 && abs(axis.y) < 0.7) up.negate(); const s = [1e9, -1e9], u = [1e9, -1e9]; for (const p of verts) { const d = p.clone().sub(point); if (abs(d.dot(axis)) > thick || d.length() > reach) continue; const a = d.dot(side), b = d.dot(up); s[0] = min(s[0], a); s[1] = max(s[1], a); u[0] = min(u[0], b); u[1] = max(u[1], b); } return { side, up, half: (s[1] - s[0]) / 2, tall: (u[1] - u[0]) / 2, centre: point.clone().addScaledVector(side, (s[0] + s[1]) / 2).addScaledVector(up, (u[0] + u[1]) / 2) }; };
  const ringMesh = (sl, axis, tube, m, grow = 0.006) => { const pts = []; for (let i = 0; i < 64; i++) { const a = (i / 64) * PI * 2; pts.push(sl.centre.clone().addScaledVector(sl.side, cos(a) * (sl.half + grow)).addScaledVector(sl.up, sin(a) * (sl.tall + grow))); } const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, tube, 12, true), m); o.castShadow = true; return o; };
  const red = new THREE.MeshPhysicalMaterial({ color: '#B8132A', roughness: 0.6, sheen: 0.6, sheenColor: new THREE.Color('#ff9aa2'), clearcoat: 0.25 });
  const gold = new THREE.MeshStandardMaterial({ color: '#F2C250', metalness: 0.8, roughness: 0.26, emissive: '#4d3506' });

  // breast collar with three bells, riding the lower neck
  const nA = at0('neck_02'), nB = at0('neck1'); const axis = nB.clone().sub(nA).normalize(); const collarAt = nA.clone().lerp(nB, 0.28);
  const cs = slice(collarAt, axis, 0.2); const collar = new THREE.Group(); collar.position.copy(cs.centre); g.add(collar); g.updateMatrixWorld(true);
  const band = ringMesh(cs, axis, 0.016, red); const trim = ringMesh({ ...cs, centre: cs.centre.clone().addScaledVector(axis, 0.017) }, axis, 0.005, gold, 0.009); collar.attach(band); collar.attach(trim);
  const front = cs.up.x > 0 ? 1 : -1; // which way along "up" is the chest
  const bells = [-0.7, 0, 0.7].map((a) => { const b = new THREE.Group(); b.add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 16), gold)); const slit = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.005, 0.005), new THREE.MeshStandardMaterial({ color: '#4a3006' })); slit.position.set(0.001, -0.023, 0); b.add(slit);
    const p = cs.centre.clone().addScaledVector(cs.side, sin(a) * (cs.half + 0.03)).addScaledVector(cs.up, front * cos(a) * (cs.tall + 0.03)).addScaledVector(axis, -0.028); const hold = new THREE.Group(); hold.position.copy(collar.worldToLocal(p)); hold.add(b); collar.add(hold); return b; });
  B('neck_02').attach(collar);
  // girth, saddle pad and tug loops, riding the barrel
  const gs = slice(V(-0.03, at0('spine_03').y, 0), V(1, 0, 0), 0.34); const girth = new THREE.Group(); g.add(girth);
  girth.add(ringMesh(gs, V(1, 0, 0), 0.017, red)); girth.add(ringMesh({ ...gs, centre: gs.centre.clone().add(V(0.02, 0, 0)) }, V(1, 0, 0), 0.0045, gold, 0.012));
  const tugs = [-1, 1].map((s) => { const p = gs.centre.clone().add(V(0, -0.02, s * (gs.half + 0.022))); const loop = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 10, 24), gold); loop.position.copy(p); girth.add(loop); const anchor = new THREE.Object3D(); anchor.position.copy(p); girth.add(anchor); return anchor; });
  const rings = [-1, 1].map((s) => { const p = gs.centre.clone().add(V(0.02, gs.tall * 0.78, s * (gs.half * 0.68 + 0.015))); const r = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0055, 8, 18), gold); r.position.copy(p); girth.add(r); return r; });
  girth.traverse((o) => { if (o.isMesh) o.castShadow = true; }); B('spine_03').attach(girth);

  // a wisp of hay drooping from one corner of the mouth, carried by a stand-in "head" with the V2 head frame
  const head = new THREE.Group(); head.rotation.order = 'YZX'; g.add(head);
  const hay = new THREE.Group(); const straw = new THREE.MeshStandardMaterial({ color: '#E7C15A', roughness: 0.7, emissive: '#3a2a05' });
  for (let i = 0; i < 8; i++) { const L = 0.07 + 0.012 * ((i * 5) % 7); const curve = new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(0.02 + 0.004 * i, -0.01, 0.035 + 0.004 * (i % 3)), V(0.012 * ((i % 5) - 2), -L, 0.05 + 0.009 * (i % 4))); hay.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.0026, 5), straw)); }
  head.add(hay); const MOUTH = V(0.15, -0.115, 0.045);

  const eyes = paintLids(meshes, toModel);
  const hips = B('hips'), n1 = B('neck_02'), n2 = B('neck1'), jaw = B('jaw_01');
  const inHead = (x, y, z) => V(x, y, z).applyMatrix4(head.matrixWorld);

  g.userData = {
    head, bells, collar, rest: OLD_REST.clone(), meshy: true, tugs, rings, bones, eyes,
    forehead() { return inHead(0.048, 0.068, 0); },
    nose() { return inHead(0.2, -0.065, 0); },
    bit(side) { return inHead(0.13, -0.1, side * 0.055); },
    ringAt(side) { return rings[side < 0 ? 0 : 1].getWorldPosition(V()); },
    /** s as in Santa2Deer: { pos, yaw, pitch, hooves, head, face, chew, grind, blink, ears, tail, hay, jingle, t, bob } */
    pose(s) {
      for (const [b, q, p] of rest) { b.quaternion.copy(q); b.position.copy(p); }
      g.position.copy(s.pos); g.rotation.set(0, s.yaw, s.pitch || 0); g.updateMatrixWorld(true);
      const t = s.t || 0; const W = wquat(g); const dir = (x, y, z) => V(x, y, z).applyQuaternion(W);
      // body: a little slack in the legs, breathing, bob
      const hp = wpos(hips).add(dir(0, (s.bob || 0) - 0.012, 0)); hips.position.copy(hips.parent.worldToLocal(hp)); hips.updateMatrixWorld(true);
      B('spine_03').scale.setScalar(1 + 0.007 * sin(t * 2.1)); B('spine_03').updateMatrixWorld(true);
      rotate(B('tail1'), Q().setFromAxisAngle(dir(0, 1, 0), (s.tail || 0) * 0.5));
      // neck and head: reach the story's head point, then turn the head the way the story asks
      const want = (s.head || OLD_REST).clone().sub(OLD_REST).multiplyScalar(0.92); if (g.userData.nudge) want.add(g.userData.nudge); want.y = clamp(want.y, -0.5, 0.16); want.x = clamp(want.x, -0.18, 0.24); want.z = clamp(want.z, -0.3, 0.3);
      const target = g.localToWorld(g.worldToLocal(headBone.localToWorld(centreLocal.clone())).add(want).add(V(0, (s.bob || 0) * -0.3, 0)));
      const F = s.face || {}; const yaw = clamp(F.yaw || 0, -1.45, 1.45), pitch = clamp(F.pitch || 0, -0.75, 0.55), roll = F.roll || 0;
      rotate(n1, Q().setFromAxisAngle(dir(0, 1, 0), yaw * 0.16)); rotate(n2, Q().setFromAxisAngle(dir(0, 1, 0), yaw * 0.2));
      for (let k = 0; k < 5; k++) { aim(n2, headBone.localToWorld(centreLocal.clone()), target, 0.3); aim(n1, headBone.localToWorld(centreLocal.clone()), target, 0.24); }
      const faceQ = Q().setFromEuler(new THREE.Euler(roll, yaw, pitch, 'YZX'));
      const nowQ = wquat(headBone.parent).multiply(headBone.quaternion.clone());
      const wantQ = W.clone().multiply(faceQ).multiply(headQ);
      headBone.quaternion.copy(wquat(headBone.parent).invert().multiply(nowQ.slerp(wantQ, 1))); headBone.updateMatrixWorld(true);
      head.position.copy(g.worldToLocal(headBone.localToWorld(centreLocal.clone()))); head.rotation.set(roll, yaw, pitch); head.updateMatrixWorld(true);
      // jaw, ears, lids, hay
      const side = V(0, 0, 1).applyQuaternion(wquat(head)), fwd = V(1, 0, 0).applyQuaternion(wquat(head));
      rotate(jaw, Q().setFromAxisAngle(side, -((s.chew || 0) * 0.17 + (s.open || 0) * 0.12))); if (s.grind) rotate(jaw, Q().setFromAxisAngle(V(0, 1, 0).applyQuaternion(wquat(head)), s.grind * 0.07));
      const E = s.ears || {};
      for (const [n, e, flick] of [['earL_01', -1, E.flickL || 0], ['earR_01', 1, E.flickR || 0]]) rotate(B(n), Q().setFromAxisAngle(fwd, e * ((E.soft || 0) * 0.35 - (E.perk || 0) * 0.28 + flick)));
      const shut = (s.blink || 0) > 0.45; for (const l of eyes) l.m.map = l.m.emissiveMap = shut ? l.closed : l.open;
      hay.visible = (s.hay || 0) > 0.02; hay.scale.setScalar(max(0.001, s.hay || 0)); hay.position.copy(MOUTH); hay.position.y -= (s.chew || 0) * 0.012; hay.children.forEach((st, i) => { st.rotation.x = sin(t * 7 + i * 1.7) * 0.09 * (s.chew || 0); });
      bells.forEach((b, i) => { b.position.y = (s.jingle || 0) * 0.012 * sin(t * 20 + i * 2.1) - 0.0; b.rotation.z = (s.jingle || 0) * 0.3 * sin(t * 17 + i); });
      // legs: solve each to its planted hoof
      legs.forEach((L, i) => {
        const w = s.hooves?.[i];
        const ground = w ? w.clone().add(dir(L.ground.x - HOOF[i][0], 0, L.ground.z - HOOF[i][1])) : g.localToWorld(L.ground.clone());
        const fet = ground.clone().add(L.F.clone().applyQuaternion(W)); const S0 = wpos(L.a);
        const end = L.c ? fet.clone().add(L.H.clone().applyQuaternion(W)) : fet;
        const r = twoBone(S0, end, L.la, L.lb, dir(1, 0.05, 0));
        aim(L.a, wpos(L.b), r.mid); aim(L.b, wpos(L.c || L.d), r.end);
        if (L.c) aim(L.c, wpos(L.d), r.end.clone().add(fet).sub(end));
        aim(L.d, wpos(L.e), wpos(L.d).add(L.P.clone().applyQuaternion(W)));
        const fq = W.clone().multiply(L.footQ); if (w && g.worldToLocal(ground.clone()).y > 0.04 && !s.pitch) fq.premultiply(Q().setFromAxisAngle(dir(0, 0, 1), -min(0.5, ground.y * 4)));
        L.e.quaternion.copy(wquat(L.e.parent).invert().multiply(fq)); L.e.updateMatrixWorld(true);
      });
      g.updateMatrixWorld(true);
    },
  };
  return g;
}

/** The dark eyes are found on the model's own texture; a second copy of that texture has them closed (fur-coloured lid
 *  and one soft lash line painted exactly where each eye is). */
function paintLids(meshes, toModel) {
  const out = []; const v = V(); const lo = toModel(0, 0.845, 0).y, hi = toModel(0, 0.955, 0).y; const frontX = toModel(0, 0, 0.215).x;
  for (const m of meshes) {
    const img = m.material.map?.image; const uv = m.geometry.attributes.uv; if (!img || !uv) continue;
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const data = g.getImageData(0, 0, c.width, c.height); const px = data.data; const src = new Uint8ClampedArray(px); const flip = m.material.map.flipY;
    const pos = [], tex = [], found = [[], []], fur = [];
    for (let i = 0; i < uv.count; i++) {
      const u = ((uv.getX(i) % 1) + 1) % 1, w = flip ? 1 - uv.getY(i) : uv.getY(i); tex.push([u * c.width, w * c.height]);
      m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); pos.push(v.clone());
      if (v.y < lo || v.y > hi || v.x < frontX || abs(v.z) < 0.04 || abs(v.z) > 0.17) continue;
      const o = (min(c.height - 1, max(0, Math.floor(w * c.height))) * c.width + min(c.width - 1, max(0, Math.floor(u * c.width)))) * 4; const r = src[o], gg = src[o + 1], b = src[o + 2];
      if (r < 85 && gg < 55 && b < 50) found[v.z < 0 ? 0 : 1].push(v.clone()); else if (r > 120) fur.push([v.clone(), r, gg, b]);
    }
    if (found.some((e) => e.length < 4)) continue;
    const eyes = found.map((pts) => {
      const med = (k) => pts.map((p) => p.getComponent(k)).sort((a, b) => a - b)[Math.floor(pts.length / 2)]; const mid = V(med(0), med(1), med(2));
      const d = pts.map((p) => p.distanceTo(mid)).filter((k) => k < 0.075).sort((a, b) => a - b); const R = clamp((d[Math.floor(d.length * 0.9)] || 0.035) * 1.45, 0.034, 0.062);
      const near = fur.filter(([p]) => { const k = p.distanceTo(mid); return k > R && k < R * 1.7; }); const tone = (j) => near.map((n) => n[j]).sort((a, b) => a - b)[Math.floor(near.length * 0.55)] ?? [0, 214, 140, 80][j];
      return { mid, R, rgb: [tone(1), tone(2), tone(3)] };
    });
    const idx = m.geometry.index; const n = idx ? idx.count : uv.count;
    for (let t = 0; t < n; t += 3) {
      const ids = [0, 1, 2].map((k) => (idx ? idx.getX(t + k) : t + k));
      for (const e of eyes) {
        if (!ids.some((i) => pos[i].distanceTo(e.mid) < e.R * 1.7)) continue;
        const [a, b, d] = ids.map((i) => tex[i]); const den = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1]); if (abs(den) < 1e-9) continue;
        const x0 = max(0, Math.floor(min(a[0], b[0], d[0]) - 1)), x1 = min(c.width - 1, Math.ceil(max(a[0], b[0], d[0]) + 1)), y0 = max(0, Math.floor(min(a[1], b[1], d[1]) - 1)), y1 = min(c.height - 1, Math.ceil(max(a[1], b[1], d[1]) + 1));
        if ((x1 - x0) * (y1 - y0) > 120000) continue;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const l0 = ((b[1] - d[1]) * (x + 0.5 - d[0]) + (d[0] - b[0]) * (y + 0.5 - d[1])) / den, l1 = ((d[1] - a[1]) * (x + 0.5 - d[0]) + (a[0] - d[0]) * (y + 0.5 - d[1])) / den, l2 = 1 - l0 - l1;
          if (l0 < -0.08 || l1 < -0.08 || l2 < -0.08) continue;
          const p = V().addScaledVector(pos[ids[0]], l0).addScaledVector(pos[ids[1]], l1).addScaledVector(pos[ids[2]], l2).sub(e.mid);
          const rr = p.length() / e.R; if (rr > 1.15) continue;
          const qx = p.z / e.R, qy = p.y / e.R; const k = rr < 0.92 ? 1 : (1.15 - rr) / 0.23;
          const line = abs(qy - (0.42 * qx * qx - 0.26)); const lash = abs(qx) < 0.7 ? max(0, min(1, (0.1 * (1 - 0.6 * qx * qx) - line) / 0.045)) : 0;
          const o = (y * c.width + x) * 4;
          for (let j = 0; j < 3; j++) { const lid = e.rgb[j] * (1 - 0.07 * max(0, qy)); const paint = lid + ([70, 36, 24][j] - lid) * lash; px[o + j] = src[o + j] + (paint - src[o + j]) * k; }
        }
      }
    }
    g.putImageData(data, 0, 0); const closed = m.material.map.clone(); closed.source = new THREE.Source(c); closed.needsUpdate = true; out.push({ m: m.material, open: m.material.map, closed, at: eyes.map((e) => [...e.mid.toArray().map((x) => +x.toFixed(3)), +e.R.toFixed(3)]) });
  }
  return out;
}
