// V1 validation: reads ONE posed frame of a Lab-based stage (Manger61Stage and stages built the same way: S.actors with Person rigs,
// S.lab, S.used, S.faces, S.lookOf, S.baby, S.gifts, animals) into the plain-number frame format of tools/checks/v1-validation/README.md.
// SELF-CONTAINED ON PURPOSE (no imports, no closures over module state): the node adapter calls it after S.pose(t), and the page
// runtime (page.mjs, the same browser mechanism as check-clipping) injects its source text and calls it after E.renderAt(t) on
// window.__sceneEngine.glow. It only reads the stage; it changes nothing that a render keeps (Box3 / Raycaster scratch objects only).
// ctx (kept between frames): { cache: {}, cam: [x, y, z] | null, LOOK: { who: [[t, target, ...]] } | null, rim: { y, x, zN, zS } | null,
//   animals: [{ id, key, species, floorOffset }] | null (else discovered), lay: { from, to, release } | null, singers: [ids] }
export function sampleLabStage(S, THREE, t, ctx) {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
  const A3 = (v) => [+v.x.toFixed(5), +v.y.toFixed(5), +v.z.toFixed(5)];
  const C = ctx.cache || (ctx.cache = {}); const D = 180 / Math.PI;
  const ground = (x, z) => (S.ground ? S.ground(x, z) || 0 : 0);
  const fwdOf = (obj, restQ) => { const q = obj.getWorldQuaternion(Q()); if (restQ) q.multiply(restQ.clone().invert()); return V(0, 0, 1).applyQuaternion(q); };
  const yawOf = (v) => Math.atan2(v.x, v.z) * D;
  const out = { t, cam: ctx.cam || null, people: {}, animals: {}, objects: {} };
  const names = Object.keys(S.actors || {});

  // ---------------------------------------------------------------- static per person (once)
  if (!C.people) {
    C.people = {};
    for (const n of names) {
      const A = S.actors[n]; const R = A.restPos || {}; const y = (b) => (R[b] ? R[b].y : null);
      const thigh = R.LeftUpLeg && R.LeftLeg ? R.LeftUpLeg.distanceTo(R.LeftLeg) : null, shin = R.LeftLeg && R.LeftFoot ? R.LeftLeg.distanceTo(R.LeftFoot) : null;
      C.people[n] = { height: A.height || null, leg: thigh && shin ? thigh + shin : null, hipX: R.LeftUpLeg ? Math.abs(R.LeftUpLeg.x - (R.Hips ? R.Hips.x : 0)) : null, ankleY: y('LeftFoot'), toeY: y('LeftToeBase'), headHalf: A.headHalf || null };
    }
  }
  const JOINTS = ['Hips', 'Spine2', 'Neck', 'Head', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand'];
  const lookKey = (n) => { const K = ctx.LOOK?.[n]; if (!K) return null; let cur = null; for (const k of K) { if (k[0] > t) break; cur = k; } if (!cur || cur[1] == null) return null; return Array.isArray(cur[1]) ? `point(${cur[1].map((x) => +x.toFixed(2)).join(',')})` : String(cur[1]); };
  const f30 = Math.round(t * 30);
  for (const n of names) {
    const A = S.actors[n]; if (!A?.b) continue; const st = C.people[n];
    const j = {}; for (const b of JOINTS) if (A.b[b]) j[b] = A3(A.pos(b));
    const g = {}; for (const s of ['Left', 'Right']) { const a = j[`${s}Foot`], to = j[`${s}ToeBase`]; g[s] = [a ? ground(a[0], a[2]) : 0, to ? ground(to[0], to[2]) : 0]; }
    let stance = null; const T = S.lab?.B?.[n]; if (T?.stances) { stance = {}; for (const s of ['Left', 'Right']) stance[s] = (T.stances[s] || []).some(([a, b]) => f30 >= a && f30 <= b); }
    const rq = A.restQ || {};
    const pf = A.b.Hips ? fwdOf(A.b.Hips, rq.Hips) : V(0, 0, 1); const cf = A.b.Spine2 ? fwdOf(A.b.Spine2, rq.Spine2) : pf;
    const list = j.LeftUpLeg && j.RightUpLeg ? Math.atan2(j.LeftUpLeg[1] - j.RightUpLeg[1], Math.hypot(j.LeftUpLeg[0] - j.RightUpLeg[0], j.LeftUpLeg[2] - j.RightUpLeg[2])) * D : null;
    const hq = A.b.Head ? A.b.Head.getWorldQuaternion(Q()).multiply((rq.Head || Q()).clone().invert()) : Q(); const hf = V(0, 0, 1).applyQuaternion(hq);
    const headP = typeof A.headPoint === 'function' ? A.headPoint() : A.pos('Head');
    const F = S.faces?.[n] || null; let eye = null, eyeYaw = null, eyePitch = null, face = null;
    if (F?.w) {
      const L = F.look || {}; const k = ctx.eyeDegPerW ?? 15; const bl = F.blink || 0; const c = (x) => Math.min(1.6, Math.max(0, x || 0)) * (1 - bl);
      eyeYaw = (c(L.eyeLookLeft) - c(L.eyeLookRight)) * k; eyePitch = (c(L.eyeLookUp) - c(L.eyeLookDown)) * k;
      const yr = eyeYaw / D, pr = eyePitch / D; eye = A3(V(Math.sin(yr) * Math.cos(pr), Math.sin(pr), Math.cos(yr) * Math.cos(pr)).applyQuaternion(hq));
      const w = F.w; const vis = Object.entries(w).filter(([kk]) => kk.startsWith('viseme_')).reduce((m, [, v]) => Math.max(m, v || 0), 0);
      face = { blink: Math.max(w.eyeBlinkLeft || 0, w.eyeBlinkRight || 0), mouth: Math.max(w.jawOpen || 0, vis), jaw: w.jawOpen || 0, smile: Math.max(w.mouthSmileLeft || 0, w.mouthSmileRight || 0), brow: Math.max(w.browInnerUp || 0, w.browOuterUpLeft || 0), wide: Math.max(w.eyeWideLeft || 0, w.eyeWideRight || 0), squint: Math.max(w.cheekSquintLeft || 0, w.eyeSquintLeft || 0) };
    }
    let gaze = null;
    if (typeof S.lookOf === 'function') { try { const L = S.lookOf(n, t, ctx.cam ? V(...ctx.cam) : null); if (L?.p) gaze = { name: lookKey(n), p: A3(L.p), w: +L.w.toFixed(3) }; } catch { /* a stage without look targets */ } }
    const palms = {}; for (const s of ['Left', 'Right']) { const hb = A.b[`${s}Hand`]; if (!hb) continue; palms[s] = A3(A.palm?.[s]?.at ? hb.localToWorld(A.palm[s].at.clone()) : A.pos(`${s}Hand`)); }
    const holds = []; for (const s of ['Left', 'Right']) { const u = S.used?.[n]?.[s]; if (u && u.w > 1e-3) holds.push({ hand: s, object: String(u.name), w: +u.w.toFixed(3), miss: +(u.miss || 0).toFixed(4), p: u.p ? A3(u.p) : null }); }
    const heading = typeof S.heading === 'function' ? S.heading(n, t) : A.holder?.rotation?.y || 0;
    out.people[n] = { root: A3(A.holder.position), heading: +heading.toFixed(5), j, g, stance, pelvisYaw: +yawOf(pf).toFixed(3), chestYaw: +yawOf(cf).toFixed(3), pelvisList: list == null ? null : +list.toFixed(3),
      head: { p: A3(headP), fwd: A3(hf) }, eye, eyeYaw: eyeYaw == null ? null : +eyeYaw.toFixed(3), eyePitch: eyePitch == null ? null : +eyePitch.toFixed(3), gaze, face, palms, holds };
  }

  // ---------------------------------------------------------------- objects: the baby, the gifts, the manger rim
  const objList = [];
  if (S.baby?.group) objList.push(['baby', S.baby.group, 'baby']);
  for (const [id, G] of Object.entries(S.gifts || {})) if (G?.group) objList.push([id, G.group, 'prop']);
  for (const [id, P] of Object.entries(S.props || {})) { const g = P?.group || (P?.isObject3D ? P : null); if (g && !objList.some((o) => o[0] === id)) objList.push([id, g, 'prop']); }
  if (!C.obj) {
    C.obj = {};
    for (const [id, obj] of objList) {
      obj.updateMatrixWorld(true); const inv = obj.matrixWorld.clone().invert(); const b = new THREE.Box3(); const pts = []; const p = V(), q = V(), r = V();
      obj.traverse((o) => {
        if (!o.isMesh || !o.geometry?.attributes?.position || !o.visible) return; const m = inv.clone().multiply(o.matrixWorld); const P = o.geometry.attributes.position; const I = o.geometry.index;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox.clone().applyMatrix4(m));
        for (let i = 0; i < P.count; i++) pts.push(p.fromBufferAttribute(P, i).applyMatrix4(m).toArray());
        const tri = I ? I.count / 3 : P.count / 3; for (let k = 0; k < tri; k++) { const a = I ? I.getX(k * 3) : k * 3, bb = I ? I.getX(k * 3 + 1) : k * 3 + 1, c = I ? I.getX(k * 3 + 2) : k * 3 + 2;
          p.fromBufferAttribute(P, a).applyMatrix4(m); q.fromBufferAttribute(P, bb).applyMatrix4(m); r.fromBufferAttribute(P, c).applyMatrix4(m);
          pts.push([(p.x + q.x + r.x) / 3, (p.y + q.y + r.y) / 3, (p.z + q.z + r.z) / 3], [(p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2], [(q.x + r.x) / 2, (q.y + r.y) / 2, (q.z + r.z) / 2]); }
      });
      const step = Math.max(1, Math.ceil(pts.length / 4000)); const cloud = []; for (let i = 0; i < pts.length; i += step) cloud.push(pts[i].map((x) => +x.toFixed(4)));
      C.obj[id] = { box: b.isEmpty() ? null : [b.min.toArray(), b.max.toArray()], cloud };
    }
    // support surfaces: set meshes only (not the people, animals, baby or carried things)
    const skip = new Set([...names.map((n) => S.actors[n].holder), ...objList.map((o) => o[1]), S.dog?.holder, S.kitten?.holder, S.cow?.group, S.lamb?.group, S.doves?.group].filter(Boolean));
    const under = (o) => { for (let x = o; x; x = x.parent) if (skip.has(x)) return true; return false; };
    C.supportMeshes = []; (S.set?.group || S.group)?.traverse?.((o) => { if (o.isMesh && !o.isSkinnedMesh && o.visible && !under(o) && !(o.material && [].concat(o.material).every((m) => m.transparent && (m.opacity ?? 1) < 0.5))) C.supportMeshes.push(o); });
    C.ray = new THREE.Raycaster(); C.support = new Map();
  }
  const heldBy = {}; // object -> { who, hand }
  if (S.giftT?.state) for (const [id] of objList) { if (id === 'baby') continue; try { const s = S.giftT.state(id, t); const key = s.held; if (s.mode && s.mode !== 'rest' && s.mode !== 'leave' && key?.held) heldBy[id] = { who: key.held, hand: key.hand, mode: s.mode }; } catch { /* not a tracked gift */ } }
  if (ctx.lay && t < ctx.lay.release) heldBy.baby = { who: ctx.lay.who || 'mary', hand: 'both', mode: t < ctx.lay.from ? 'held' : 'place' };
  const supportAt = (x, y, z) => { // the highest set surface below (x, y + 5 cm, z); cached on a 1 cm grid
    const key = `${Math.round(x * 100)},${Math.round(y * 100)},${Math.round(z * 100)}`; if (C.support.has(key)) return C.support.get(key);
    C.ray.set(V(x, y + 0.05, z), V(0, -1, 0)); C.ray.far = 3; let s = ground(x, z);
    try { const hit = C.ray.intersectObjects(C.supportMeshes, false)[0]; if (hit && hit.point.y > s) s = hit.point.y; } catch { /* raycast unsupported */ }
    C.support.set(key, s); return s;
  };
  for (const [id, obj, kind] of objList) {
    obj.updateMatrixWorld(true); const c = C.obj[id]; if (!c?.box) continue; const m = obj.matrixWorld.elements.slice();
    const corners = []; for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) corners.push(V(c.box[x][0], c.box[y][1], c.box[z][2]).applyMatrix4(obj.matrixWorld));
    const bottom = Math.min(...corners.map((v) => v.y)); const ctr = corners.reduce((a, v) => a.add(v), V()).multiplyScalar(1 / 8);
    const hb = heldBy[id] || null; const sup = hb ? null : supportAt(ctr.x, bottom, ctr.z);
    out.objects[id] = { kind, p: A3(ctr), m: m.map((x) => +x.toFixed(5)), box: c.box, bottom: +bottom.toFixed(4), support: sup == null ? null : +sup.toFixed(4), heldBy: hb };
  }
  if (ctx.rim) { const R = ctx.rim; out.objects.manger = { kind: 'set', p: [0, R.y / 2, (R.zN + R.zS) / 2], aabb: [[-R.x, 0, Math.min(R.zN, R.zS)], [R.x, R.y, Math.max(R.zN, R.zS)]], bottom: 0, support: 0, heldBy: null, top: R.y }; }

  // ---------------------------------------------------------------- the baby as a living figure (breathing, eyes, small moves)
  if (S.baby?.group) {
    const B = S.baby; const head = typeof S.babyHead === 'function' ? S.babyHead() : B.group.getWorldPosition(V());
    const hr = B.head ? B.head.rotation : null;
    out.animals.baby = { species: 'baby', root: A3(B.group.getWorldPosition(V())), heading: 0, feet: {}, footH: {}, head: A3(head),
      headYaw: hr ? +(hr.y * D).toFixed(3) : null, headPitch: hr ? +(hr.x * D).toFixed(3) : null, headRoll: hr ? +(hr.z * D).toFixed(3) : null,
      // breathing: the v2 baby (Manger61Baby) moves swaddle vertices; its breath phase is B._b = { b, amp } (signal = b * amp); ep 58 baby: swaddle scale
      breath: B._b && Number.isFinite(B._b.b) ? +(B._b.b * (B._b.amp ?? 1)).toFixed(6) : B.swaddle ? +B.swaddle.scale.y.toFixed(6) : null, eyes: B.state?.eyes ?? null, ears: B.state?.handOut ?? null,
      headTurn: B.state?.headTurn ?? null, smile: B.state?.smile ?? null, yawn: B.state?.yawn ?? null, posture: heldBy.baby ? 'carried' : 'lie', asleep: (B.state?.eyes ?? 0) < 0.2 };
  }

  // ---------------------------------------------------------------- animals
  const pets = ctx.animals || [];
  for (const a of pets) {
    const X = S[a.key]; if (!X) continue;
    if (X.b && X.holder) { // a rigged pet (Roof45Rig Actor): paws are bones; their rest height above the holder is the sole offset
      const H = X.holder; const floorAt = (x, z) => ground(x, z) + (a.floorOffset || 0); const feet = {}, footH = {};
      for (const [k, b] of [['FL', 'FrontPawL'], ['FR', 'FrontPawR'], ['BL', 'RearPawL'], ['BR', 'RearPawR']]) { if (!X.b[b]) continue; const p = X.pos(b); feet[k] = A3(p); footH[k] = +(p.y - floorAt(p.x, p.z) - (X.restPos?.[b]?.y ?? 0)).toFixed(4); }
      const hq = X.b.Head ? X.b.Head.getWorldQuaternion(Q()).multiply((X.restQ?.Head || Q()).clone().invert()) : Q(); const hf = V(0, 0, 1).applyQuaternion(hq);
      const bodyYaw = H.rotation.y * D; const hy = ((yawOf(hf) - bodyYaw + 540) % 360) - 180; const hp = Math.asin(Math.max(-1, Math.min(1, hf.y))) * D;
      const rel = (bn) => { const bb = X.b[bn]; if (!bb || !X.restQ?.[bn]) return null; const q = X.restQ[bn].clone().invert().multiply(bb.quaternion); return 2 * Math.asin(Math.max(-1, Math.min(1, q.x))) * D; };
      let eyes = null; const mm = (X.morphs || []).find((m) => m.morphTargetDictionary && 'eyeBlinkLeft' in m.morphTargetDictionary); if (mm) eyes = 1 - (mm.morphTargetInfluences[mm.morphTargetDictionary.eyeBlinkLeft] || 0);
      const drop = H.position.y - floorAt(H.position.x, H.position.z); const pitch = H.rotation.x;
      const posture = drop < -0.04 ? 'lie' : pitch < -0.12 ? 'sit' : 'stand';
      out.animals[a.id] = { species: a.species, root: A3(H.position), heading: +H.rotation.y.toFixed(5), feet, footH, head: A3(X.b.Head ? X.pos('Head') : H.position), headYaw: +hy.toFixed(3), headPitch: +hp.toFixed(3), breath: (X.b.Chest ? (X.b.Chest.scale.x - 1) * 100 : 0) + rel('Chest'), /* Manger61Pets: ribcage widening (Chest lateral scale) + chest lift */ eyes, ears: rel('EarL'), tail: X.b.Tail2 ? rel('Tail2') : null, posture, asleep: eyes != null && eyes < 0.2 };
    } else if (X.beast && X.group) { // a procedural beast (Kings beast: legs[].F bones, body, neck, head, lids)
      const B = X.beast; const G = X.group; const rest = ctx.beastRest?.[a.id] || {}; const feet = {}, footH = {};
      for (const k of ['FL', 'FR', 'BL', 'BR']) { const L = B.legs?.[k]; if (!L?.F) continue; const p = L.F.getWorldPosition(V()); feet[k] = A3(p); footH[k] = +(p.y - ground(p.x, p.z) - (rest[k] ?? 0)).toFixed(4); }
      const hy = ((B.neck?.rotation.y || 0) + (B.head?.rotation.y || 0)) * D; const hp = -((B.neck?.rotation.x || 0) + (B.head?.rotation.x || 0)) * D;
      const lid = B.lids?.[0]; const closed = lid ? Math.max(0, Math.min(1, (lid.rotation.x + 0.98) / 2.48)) : null;
      const st = X.state || {}; const root = Number.isFinite(st.x) ? V(st.x, ground(st.x, st.z), st.z) : G.getWorldPosition(V());
      out.animals[a.id] = { species: a.species, root: A3(root), heading: +(X.state?.heading ?? G.rotation.y).toFixed(5), feet, footH, head: A3(X.headPoint || G.position), headYaw: +hy.toFixed(3), headPitch: +hp.toFixed(3), breath: B.body ? +B.body.position.y.toFixed(6) : null, eyes: closed == null ? null : +(1 - closed).toFixed(3), ears: B.ears?.[0] ? +(B.ears[0].rotation.z * D).toFixed(3) : null, tail: B.tail ? +(B.tail.rotation.z * D).toFixed(3) : null, posture: (X.state?.rest || 0) > 0.5 ? 'rest' : 'stand', asleep: closed != null && closed > 0.8 };
    }
  }
  return out;
}
