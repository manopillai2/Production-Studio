// Motion v2 posture skills: sit / stand, bend / kneel, stairs, hug, hand-in-hand. Every function is pure in its arguments.
// The pelvis path and the legs are built here (IK to fixed world points); the trunk and arms come from library captures
// where one fits. Sizes are measured on the actor's own skinned meshes.
import * as THREE from 'three';
import { newPose, applyPose, blendPoses, BONES } from '../../../human/Clip.js';
import { fixLeg, ankleAngles } from '../Legs.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
export const span = (t, a, b) => smooth((t - a) / (b - a));
export const D = Math.PI / 180;
const FULL = Object.fromEntries(BONES.map((b) => [b, 1]));

/** piecewise eased keys [[t, v], ...] */
export function keys(t, K) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], smooth((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])));
  return K.at(-1)[1];
}

/** bone rotations from captures: parts [[clipId, clipTime, weight, pingpong]] */
export function capture(A, lib, parts) {
  const list = parts.filter((p) => p[2] > 1e-3).map(([id, u, w, pp]) => { const c = lib.get(id); if (!c) throw new Error(`posture: clip ${id} missing`); const p = newPose(); if (pp) c.samplePingPong(u, p, 1); else c.sample(u, p, 1); return { pose: p, w }; });
  applyPose(A, list.length === 1 ? list[0].pose : blendPoses(list), FULL);
}

export function setBone(A, name, world) { const b = A.b[name]; b.position.copy(b.parent.worldToLocal(world.clone())); b.updateMatrixWorld(true); }
export function setWorldQ(bone, q) { bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(q)); bone.updateMatrixWorld(true); }
const yawQ = (h) => Q().setFromAxisAngle(V(0, 1, 0), h);

/** give thigh and shin the roll of a hinge knee: both bones turn so their side axis is the knee's own axis */
export function squareLeg(A, side, h) {
  const hip = A.pos(`${side}UpLeg`), knee = A.pos(`${side}Leg`), ank = A.pos(`${side}Foot`);
  const lat = V(Math.cos(h), 0, -Math.sin(h)); const n = knee.clone().sub(hip).normalize().cross(ank.clone().sub(knee).normalize()).addScaledVector(lat, 0.12).normalize();
  const frame = (dir, x) => { const d = dir.clone().normalize(); const s = x.clone().addScaledVector(d, -x.dot(d)).normalize(); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(s, d, s.clone().cross(d))); };
  for (const [bone, child, to] of [[`${side}UpLeg`, `${side}Leg`, knee.clone().sub(hip)], [`${side}Leg`, `${side}Foot`, ank.clone().sub(knee)]]) {
    const rest = A.restPos[child].clone().sub(A.restPos[bone]);
    setWorldQ(A.b[bone], frame(to, n).multiply(frame(rest, V(1, 0, 0)).invert()).multiply(A.restQ[bone])); A.holder.updateMatrixWorld(true);
  }
}

/** ankle on `target` (world), foot flat (or pitched, toe down +) with heading h, knee toward the toes */
export function leg(A, side, target, h = 0, pitch = 0, out = 0.12, relax = 0, poleUp = 0.05, square = false) {
  const m = side === 'Left' ? 1 : -1; const pole = V(Math.sin(h) + Math.cos(h) * m * out, poleUp, Math.cos(h) - Math.sin(h) * m * out);
  A.ik(`${side}UpLeg`, `${side}Leg`, `${side}Foot`, target, pole);
  const flat = () => { for (const n of [`${side}Foot`, `${side}ToeBase`]) if (A.b[n]) setWorldQ(A.b[n], yawQ(h).multiply(Q().setFromAxisAngle(V(1, 0, 0), pitch)).multiply(A.restQ[n])); };
  if (square) squareLeg(A, side, h); flat(); if (!square) { fixLeg(A, side); flat(); }
  if (relax > 0) { // a foot in the air tips with its shin (a relaxed ankle), about the foot's own cross axis only
    const d = A.pos(`${side}Foot`).sub(A.pos(`${side}Leg`)); const back = -(d.x * Math.sin(h) + d.z * Math.cos(h));
    const tip = relax * clamp(Math.atan2(back, -d.y), -30 * D, 55 * D);
    for (const n of [`${side}Foot`, `${side}ToeBase`]) if (A.b[n]) setWorldQ(A.b[n], yawQ(h).multiply(Q().setFromAxisAngle(V(1, 0, 0), pitch + tip)).multiply(A.restQ[n]));
  }
  A.holder.updateMatrixWorld(true);
}

/** skinned vertices by dominant bone, picked once per actor */
export function vertexSet(A, re, max = 900) {
  A.holder.updateMatrixWorld(true); const all = [];
  A.obj.traverse((o) => {
    if (!o.isSkinnedMesh || !o.visible) return; const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight;
    for (let i = 0; i < o.geometry.attributes.position.count; i++) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; if (re.test(o.skeleton.bones[si.getComponent(i, k)].name)) all.push([o, i]); }
  });
  const step = Math.max(1, all.length / max); const pick = []; for (let x = 0; x < all.length; x += step) pick.push(all[Math.floor(x)]);
  return () => pick.map(([o, i]) => o.getVertexPosition(i, V()).applyMatrix4(o.matrixWorld));
}

/** measures used to size seats, stairs and rails (rest pose, holder at the origin) */
export function sizes(A) {
  A.place(V(), 0); const R = A.restPos;
  const feet = vertexSet(A, /^Left(Foot|ToeBase)$/, 2000)();
  const heel = R.LeftFoot.z - Math.min(...feet.map((p) => p.z)), toe = Math.max(...feet.map((p) => p.z)) - R.LeftFoot.z;
  const thigh = vertexSet(A, /^LeftUpLeg$/, 1200)(); const a = R.LeftUpLeg, ax = R.LeftLeg.clone().sub(a); const radii = [];
  for (const p of thigh) { const u = p.clone().sub(a).dot(ax) / ax.lengthSq(); if (u > 0.5 && u < 0.85) radii.push(p.distanceTo(a.clone().addScaledVector(ax, u))); }
  radii.sort((x, y) => x - y);
  A.arm ??= R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); // the palm IK reads these (labActor does not set them)
  A.hipY ??= R.Hips.y; if (A.body) A.body.hipY ??= R.Hips.y;
  return {
    hipY: R.Hips.y, kneeY: R.LeftLeg.y, ankleY: R.LeftFoot.y, hipX: Math.abs(R.LeftUpLeg.x), footX: Math.abs(R.LeftFoot.x), heel, toe,
    thighLen: R.LeftUpLeg.distanceTo(R.LeftLeg), shinLen: R.LeftLeg.distanceTo(R.LeftFoot), thighR: radii.length ? radii[Math.floor(radii.length * 0.8)] : 0.05,
    shoulderY: R.LeftArm.y, shoulderX: Math.abs(R.LeftArm.x), arm: R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand),
  };
}

/** standing pelvis height: legs very nearly straight */
export const standHips = (S) => S.hipY - 0.012 * S.hipY;

/** lower the pelvis just enough that both ankles are within the legs' reach (a planted foot never gives way) */
export function reachHips(A, targets) {
  for (let it = 0; it < 2; it++) {
    let drop = 0;
    for (const [side, t] of targets) {
      const hip = A.pos(`${side}UpLeg`), knee = A.pos(`${side}Leg`); const max = (hip.distanceTo(knee) + knee.distanceTo(A.pos(`${side}Foot`))) * 0.996;
      const flat = Math.hypot(t.x - hip.x, t.z - hip.z); const up = Math.sqrt(Math.max(0, max * max - flat * flat)); drop = Math.max(drop, hip.y - t.y - up);
    }
    if (drop <= 1e-5) return; const h = A.pos('Hips'); h.y -= drop; setBone(A, 'Hips', h);
  }
}

/** a foot that is off the ground (or peeling off it) comes toward the hip when its mark is out of the leg's reach */
export function withinReach(A, side, t) {
  const hip = A.pos(`${side}UpLeg`), knee = A.pos(`${side}Leg`); const max = (hip.distanceTo(knee) + knee.distanceTo(A.pos(`${side}Foot`))) * 0.996;
  if (hip.distanceTo(t) <= max) return t;
  const flat = Math.hypot(t.x - hip.x, t.z - hip.z); // the heel lifts straight up where it can, so the toe does not push into a riser
  return flat < max * 0.95 ? V(t.x, hip.y - Math.sqrt(max * max - flat * flat), t.z) : t.clone().sub(hip).setLength(max).add(hip);
}

/** a planted foot whose shin tips far forward rolls onto the ball: the heel lifts, the toe joint stays where it is.
 *  Returns the ankle point used. */
export function rollingLeg(A, side, mark, h = 0, limit = 26, poleUp = 0.5) {
  const v = A.restPos[`${side}ToeBase`].clone().sub(A.restPos[`${side}Foot`]); const ball = v.clone().applyQuaternion(yawQ(h)).add(mark);
  let at = mark;
  for (let i = 0; i <= 9; i++) {
    const p = i * 6 * D; at = ball.clone().sub(v.clone().applyQuaternion(Q().setFromAxisAngle(V(1, 0, 0), p)).applyQuaternion(yawQ(h)));
    leg(A, side, at, h, p, 0.12, 0, poleUp, true);
    const toe = A.b[`${side}ToeBase`]; setWorldQ(toe, yawQ(h).multiply(A.restQ[`${side}ToeBase`])); A.holder.updateMatrixWorld(true);
    if (ankleAngles(A, side).flex > -limit) break;
  }
  return at;
}

// ------------------------------------------------------------------------------------------------ sit and stand
/** pose of a sitter. P: { lib, S, hips: {y, z}, feet: {z, x}, clips: [[id,u,w,pp]], lean (deg, added), hands?: (A) => jobs, solveHands } */
export function seated(A, P) {
  const { S } = P; A.place(V(), 0); capture(A, P.lib, P.clips);
  if (P.levelHips) setWorldQ(A.b.Hips, A.restQ.Hips.clone()); // the pelvis stays level; the trunk does the leaning
  setBone(A, 'Hips', V(0, P.hips.y, P.hips.z));
  if (P.lean) { A.turn('Spine', P.lean * D * 0.4); A.turn('Spine1', P.lean * D * 0.35); A.turn('Spine2', P.lean * D * 0.25); A.turn('Neck', -P.lean * D * 0.5); }
  const t = [['Left', V(P.feet.x, S.ankleY, P.feet.z)], ['Right', V(-P.feet.x, S.ankleY, P.feet.z)]]; reachHips(A, t);
  for (const [side, p] of t) leg(A, side, p, 0, 0, P.out ?? 0.15);
}

/** jobs that put both palms on top of the own thighs, near the knees */
export function onThighs(A, S, w, along = 0.72) {
  return ['Left', 'Right'].map((side) => { const hip = A.pos(`${side}UpLeg`), knee = A.pos(`${side}Leg`); const dir = knee.clone().sub(hip).normalize(); const up = V(0, 1, 0).addScaledVector(dir, -dir.y).normalize();
    return { side, p: hip.clone().lerp(knee, along).addScaledVector(up, S.thighR), n: up.clone().negate(), f: dir.clone(), w, curl: 0.25, elbowOut: 0.25 }; });
}

// ------------------------------------------------------------------------------------------------ kneeling
/** one knee on the floor: left foot planted ahead, right knee down under the right hip, right foot behind on its toes */
export function halfKneel(A, S, k, { hipsZ = 0, frontZ = S.thighLen * 0.85, kneeR = S.thighR * 0.75 } = {}) {
  const top = standHips(S); const rightHipDrop = S.hipY - A.restPos.RightUpLeg.y; const low = kneeR + S.thighLen * 0.985 + rightHipDrop;
  const hy = lerp(top, low, k); setBone(A, 'Hips', V(0, hy, hipsZ));
  // the front foot steps forward, the back foot goes back: each lifts in turn, never slides
  const fu = smooth(k / 0.45), bu = smooth((k - 0.15) / 0.75);
  leg(A, 'Left', V(S.footX, S.ankleY + Math.sin(Math.PI * fu) * S.ankleY * 0.6, frontZ * fu), 0, 0);
  const hip = A.pos('RightUpLeg'); const toeUp = S.ankleY + S.toe * 0.6;
  const back = V(-S.footX, toeUp, hip.z - Math.sqrt(Math.max(0.0001, S.shinLen ** 2 - (toeUp - kneeR) ** 2)));
  const t = V(-S.footX, S.ankleY, 0).lerp(back, bu); t.y += Math.sin(Math.PI * bu) * S.ankleY * 0.8;
  // the knee points forward while standing and turns down to the floor as the foot goes back
  A.ik('RightUpLeg', 'RightLeg', 'RightFoot', t, V(0, -bu, 1 - 0.85 * bu));
  const pitch = 70 * D * smooth((k - 0.35) / 0.65); for (const n of ['RightFoot', 'RightToeBase']) setWorldQ(A.b[n], Q().setFromAxisAngle(V(1, 0, 0), pitch).multiply(A.restQ[n]));
  fixLeg(A, 'Right'); A.holder.updateMatrixWorld(true);
}

// ------------------------------------------------------------------------------------------------ stairs
export function makeStairs(S, { steps = 3, z0 = 0.2 } = {}) {
  const rise = 0.3 * S.kneeY, tread = S.heel + S.toe + 0.25 * S.heel + 0.01; const width = 6 * S.hipX + 0.2;
  const edge = (i) => z0 + (i - 1) * tread;
  const height = (z) => { if (z < z0) return 0; return Math.min(steps, Math.floor((z - z0) / tread) + 1) * rise; };
  /** ankle z of a foot standing on level i, facing dir (+1 up, -1 down) */
  const footZ = (i, dir) => { const slack = (tread - S.heel - S.toe) / 2;
    if (i === 0) return z0 - (dir > 0 ? S.toe : S.heel) - slack - 0.01;
    return dir > 0 ? edge(i) + S.heel + slack : edge(i) + tread - S.heel - slack; };
  return { steps, rise, tread, width, z0, edge, height, footZ };
}

/** the list of foot moves. alternate: each foot passes the other (two levels); else one foot always leads */
export function stepPlan(steps, dir, alternate) {
  const lv = (n) => (dir > 0 ? n : steps - n); const moves = []; const at = { Left: 0, Right: 0 };
  const go = (side, n) => { moves.push({ side, a: lv(at[side]), b: lv(n) }); at[side] = n; };
  if (alternate) { let side = 'Left'; for (let n = 1; n <= steps; n++) { go(side, n); side = side === 'Left' ? 'Right' : 'Left'; } go(side, steps); }
  else for (let n = 1; n <= steps; n++) { go('Left', n); go('Right', n); }
  return moves;
}

/** where feet and pelvis are at time t of a stair walk. Level changes only happen while a foot is in the air. */
export function stairState(S, st, moves, dir, t, start, each, clearance) {
  const lvl = { Left: moves[0].a, Right: moves[0].a }; const z = (i) => st.footZ(i, dir);
  const feet = {}; let k = Math.floor((t - start) / each); const u = clamp((t - start) / each - k); k = clamp(k, 0, moves.length);
  const n = t < start ? 0 : Math.min(k, moves.length);
  for (let i = 0; i < n; i++) lvl[moves[i].side] = moves[i].b;
  for (const s of ['Left', 'Right']) feet[s] = { y: lvl[s] * st.rise, z: z(lvl[s]), air: 0 };
  const rest = (L) => ({ y: Math.min(L.Left, L.Right) * st.rise, z: (z(L.Left) + z(L.Right)) / 2 });
  let pelvis = { x: 0, ...rest(lvl) }; let move = null; let w = 0;
  if (t >= start && k < moves.length) {
    move = moves[k]; const { side, a, b } = move; const other = side === 'Left' ? 'Right' : 'Left';
    const s = clamp((u - 0.03) / 0.81); const up = b > a; const ya = a * st.rise, yb = b * st.rise, za = z(a), zb = z(b);
    // up: rise first, then travel; down: travel first, then drop (the foot clears the nosing either way)
    const ky = up ? smooth(s / 0.75) : smooth((s - 0.45) / 0.55); const kz = up ? smooth((s - 0.33) / 0.67) : smooth(s / 0.7);
    feet[side] = { y: lerp(ya, yb, ky) + Math.pow(Math.max(0, Math.sin(Math.PI * s)), 0.6) * clearance * (up ? 1.35 : 1.7), z: lerp(za, zb, kz), air: s < 1 ? 1 : 0, s };
    const after = { ...lvl, [side]: b }; const p0 = rest(lvl), p1 = rest(after);
    w = span(u, 0, 0.22) * (1 - span(u, 0.7, 1)); // weight over the stance foot
    const stanceZ = feet[other].z;
    pelvis = { x: (other === 'Left' ? 1 : -1) * S.footX * 0.75 * w, y: lerp(p0.y, p1.y, span(u, up ? 0.12 : 0.3, up ? 0.65 : 0.85)), z: lerp(lerp(p0.z, stanceZ, 0.7 * span(u, 0, 0.45)), p1.z, span(u, 0.55, 1)) };
  }
  return { feet, pelvis, move, u, w, index: k };
}

// ------------------------------------------------------------------------------------------------ body contact
/** capsules [name, a, b, radius] around trunk, head and arms, radius measured on the skinned meshes at rest */
export function capsules(A) {
  A.place(V(), 0);
  const seg = [['pelvis', 'Hips', 'Spine1', /^(Hips|Spine)$/], ['chest', 'Spine1', 'Neck', /^(Spine1|Spine2)$/], ['neck', 'Neck', 'Head', /^Neck$/]];
  for (const s of ['Left', 'Right']) seg.push([`${s} upper arm`, `${s}Arm`, `${s}ForeArm`, new RegExp(`^${s}Arm$`)], [`${s} forearm`, `${s}ForeArm`, `${s}Hand`, new RegExp(`^${s}ForeArm$`)], [`${s} thigh`, `${s}UpLeg`, `${s}Leg`, new RegExp(`^${s}UpLeg$`)]);
  const caps = seg.map(([name, a, b, re]) => {
    const pa = A.pos(a), ax = A.pos(b).sub(pa); const d = vertexSet(A, re, 500)().map((p) => { const u = clamp(p.clone().sub(pa).dot(ax) / ax.lengthSq()); return p.distanceTo(pa.clone().addScaledVector(ax, u)); }).sort((x, y) => x - y);
    return { name, a, b, r: d.length ? d[Math.floor(d.length * (name === 'pelvis' || name === 'chest' ? 0.5 : 0.7))] : 0.03 };
  });
  const head = vertexSet(A, /^Head$/, 800)(); const c = head.reduce((s, p) => s.add(p), V()).multiplyScalar(1 / head.length);
  const d = head.map((p) => p.distanceTo(c)).sort((x, y) => x - y); const off = A.b.Head.worldToLocal(c.clone());
  caps.push({ name: 'head', off, r: d[Math.floor(d.length * 0.6)] });
  return () => caps.map((k) => (k.off ? { name: k.name, p: A.b.Head.localToWorld(k.off.clone()), q: null, r: k.r } : { name: k.name, p: A.pos(k.a), q: A.pos(k.b), r: k.r }));
}
/** deepest overlap (m) between two capsule sets */
export function overlap(P, R) {
  const near = (a, b, x) => { if (!b) return a.clone(); const ab = b.clone().sub(a); return a.clone().addScaledVector(ab, clamp(x.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq()))); };
  let worst = 0, pair = '';
  for (const a of P) for (const b of R) {
    let dist = Infinity; for (let i = 0; i <= 10; i++) { const x = a.q ? a.p.clone().lerp(a.q, i / 10) : a.p; dist = Math.min(dist, x.distanceTo(near(b.p, b.q, x))); }
    for (let i = 0; i <= 10; i++) { const x = b.q ? b.p.clone().lerp(b.q, i / 10) : b.p; dist = Math.min(dist, x.distanceTo(near(a.p, a.q, x))); }
    const depth = a.r + b.r - dist; if (depth > worst) { worst = depth; pair = `${a.name}/${b.name}`; }
  }
  return { depth: worst, pair };
}
