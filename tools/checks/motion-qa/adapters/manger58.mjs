// Motion QA adapter for the ep 58 "Away in a Manger" stage: v1 (client/src/engine/Manger58.js, the delivered path) and the
// natural stage (client/src/engine/human/Manger58Natural.js, selected by setting.manger58Move: 'natural' or --stage natural).
// The adapter interface is documented in docs/animation/QA.md ("Adding an adapter"); tools/checks/motion-qa/adapters/index.mjs lists adapters.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { nodeStage } from '../shim.mjs';
import { CORE } from '../core.mjs';

export const id = 'manger58';
/** does this adapter pose this film? (scene shots as the studio serves them, or the project's shots.json) */
export const matches = (shots) => shots.some((s) => s.setting?.manger58);

/** files whose content defines the motion (the report is stale when any changes) */
export function sources(ROOT, stage) {
  const eng = path.join(ROOT, 'client/src/engine');
  const files = ['Manger58.js', 'Manger58Hands.js', 'Manger58Baby.js', 'Manger58Beast.js', 'Manger58Set.js', 'Manger58Tex.js', 'manger58-data.json', 'Hill45Rig.js', 'Roof45Rig.js', 'Nick12Hands.js', 'Nick12Mouth.js', 'Joy6Hands.js', 'three-common.js'].map((f) => path.join(eng, f));
  const cast = path.join(ROOT, 'storage/media/episode-58-cast');
  files.push(path.join(cast, 'mary.glb'), path.join(cast, 'joseph.glb'));
  if (stage === 'natural') {
    const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
    files.push(...walk(path.join(eng, 'human')), ...walk(path.join(cast, 'v3')).filter((f) => /\.glb$/.test(f)), ...walk(path.join(ROOT, 'tools/motion/library')).filter((f) => /\.json$/.test(f)));
  }
  return files.filter((f) => fs.existsSync(f));
}

/** the out-of-order and duplicate gaze keys of the source (they make the head snap: ROOT-CAUSES 3.7) */
function gazeKeys(ROOT, file) {
  try {
    const src = fs.readFileSync(file, 'utf8'); const m = /const GAZE = (\{[\s\S]*?\n\});/.exec(src); if (!m) return null;
    return new Function(`return ${m[1]}`)(); // a data literal of names and numbers only
  } catch { return null; }
}

export async function open({ ROOT, shots, stage: want }) {
  const { THREE, loadGlb, engine } = await nodeStage(ROOT);
  const natural = want === 'natural' || (want !== 'v1' && shots.some((s) => s.setting?.manger58Move === 'natural'));
  const naturalFile = path.join(ROOT, 'client/src/engine/Manger58Natural.js');
  if (natural && !fs.existsSync(naturalFile)) throw new Error('the shots ask for the natural stage (manger58Move: natural) but client/src/engine/Manger58Natural.js does not exist yet');
  const M = await import(engine('Manger58.js')); const H = await import(engine('Manger58Hands.js'));
  const Stage = natural ? Object.values(await import(pathToFileURL(naturalFile).href)).find((x) => typeof x?.create === 'function') : M.Manger58Stage;
  const cast = path.join(ROOT, 'storage/media/episode-58-cast');
  const load = async (n) => loadGlb(path.join(cast, /\.glb$/.test(n) ? n : `${n}.glb`));
  const S = await Stage.create({ load });
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200);
  const names = Object.keys(S.actors);
  const Q = () => new THREE.Quaternion();

  // ---- static measures of each person (rest pose, holder at the origin)
  const chars = names.map((n) => {
    const A = S.actors[n]; const P = A.restPos;
    const upperArm = P.LeftArm.distanceTo(P.LeftForeArm), foreArm = P.LeftForeArm.distanceTo(P.LeftHand);
    const thigh = P.LeftUpLeg.distanceTo(P.LeftLeg), shin = P.LeftLeg.distanceTo(P.LeftFoot);
    const toeV = P.LeftToeBase.clone().sub(P.LeftFoot); const footFwd = Math.hypot(toeV.x, toeV.z);
    const morph = A.morphs?.find((m) => m.morphTargetDictionary && 'eyeLookLeft' in m.morphTargetDictionary) || null;
    return {
      id: n, kind: 'human', height: A.height, leg: thigh + shin, thigh, shin, arm: upperArm + foreArm, upperArm, foreArm,
      hipX: Math.abs(P.LeftUpLeg.x), hipY: P.LeftUpLeg.y, kneeY: P.LeftLeg.y, ankleY: P.LeftFoot.y, toeY: P.LeftToeBase.y,
      footFwd, footLen: Math.max(footFwd * 1.9, (A.height || 1.6) * 0.14), footW: Math.max(0.05, (A.height || 1.6) * 0.055),
      hemY: Number.isFinite(A.hem) ? A.hem : null, headHalf: A.headHalf || 0.1, mass: 1, eyes: !!morph, _morph: morph,
    };
  });
  const byId = Object.fromEntries(chars.map((c) => [c.id, c]));
  const restQinv = Object.fromEntries(names.map((n) => [n, Object.fromEntries(CORE.map((b) => [b, S.actors[n].restQ[b].clone().invert()]))]));

  // ---- objects a hand may hold or hover near: the baby, the lantern (oriented boxes measured at create), the manger box
  // box of the meshes in the object's own frame (the frame its matrixWorld maps to the world; sampled with it each frame)
  const localBox = (obj) => {
    if (!obj) return null; obj.updateMatrixWorld(true); const inv = obj.matrixWorld.clone().invert(); const b = new THREE.Box3();
    obj.traverse((o) => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld))); });
    return b.isEmpty() ? null : b;
  };
  const boxes = [['baby', S.baby?.group], ['lantern', S.lantern]].map(([name, obj]) => ({ name, obj, box: localBox(obj) })).filter((x) => x.box);
  const manger = S.set?.OBSTACLES?.find((o) => o.name === 'manger');
  const GAZE = natural ? null : gazeKeys(ROOT, path.join(ROOT, 'client/src/engine/Manger58.js'));
  const carried = (t) => M.babyLaid(t) < 0.999; // the baby is in Mary's arms (or on the way down / up)

  const shotAt = (t) => { let k = 0; for (let i = 0; i < shots.length; i++) if (t >= shots[i].start - 1e-6) k = i; return k; };
  const eyeOf = (A, c) => { // world gaze direction of the eyes: head forward turned by the eye-look shape keys (inverse of Manger58 faceOf)
    const hq = A.b.Head.getWorldQuaternion(Q()).multiply(restQinv[A.name].Head);
    const head = V(0, 0, 1).applyQuaternion(hq);
    if (!c._morph) return { head, eye: null };
    const D = c._morph.morphTargetDictionary, I = c._morph.morphTargetInfluences; const w = (k) => (k in D ? I[D[k]] || 0 : 0);
    const yaw = (w('eyeLookLeft') / 0.6) * 0.45 - (w('eyeLookRight') / 0.6) * 0.45; const pitch = (w('eyeLookDown') / 0.5) * 0.3 - (w('eyeLookUp') / 0.6) * 0.4;
    const e = V(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).applyQuaternion(hq);
    return { head, eye: e };
  };
  const intent = (n, t) => { // the declared gaze target (keys sorted by time: what the author asked for)
    if (!GAZE?.[n]) return null; const keys = [...GAZE[n]].sort((a, b) => a[0] - b[0]); let cur = null; for (const [at, v] of keys) if (t >= at + 0.7) cur = v; return cur;
  };

  return {
    stage: natural ? 'Manger58Natural' : 'Manger58 v1', stageKey: natural ? 'natural' : 'v1', characters: chars,
    duration: Math.max(...shots.map((s) => s.end)),
    /** pose the stage at song time t through the shot camera and read every person back */
    sample(t) {
      const k = shotAt(t); const sh = shots[k];
      S.camera(cam, sh.raw || sh, Math.max(0, t - sh.start), sh.end - sh.start);
      S.pose(t, cam); S.group.updateMatrixWorld(true);
      const out = { cam: cam.position.toArray(), shot: k, chars: {}, objects: [] };
      for (const { name, obj, box } of boxes) { obj.updateMatrixWorld(true); out.objects.push({ name, box: [box.min.toArray(), box.max.toArray()], m: obj.matrixWorld.elements.slice() }); }
      if (manger) out.objects.push({ name: 'manger', aabb: [[manger.x0, 0, manger.z0], [manger.x1, 0.72, manger.z1]] });
      for (const n of names) {
        const A = S.actors[n]; const c = byId[n];
        const joints = new Float32Array(CORE.length * 3), local = new Float32Array(CORE.length * 4), world = new Float32Array(CORE.length * 4);
        CORE.forEach((b, i) => { const bone = A.b[b]; const p = bone.getWorldPosition(V()); joints.set([p.x, p.y, p.z], i * 3); const q = bone.quaternion; local.set([q.x, q.y, q.z, q.w], i * 4); const w = bone.getWorldQuaternion(Q()).multiply(restQinv[n][b]); world.set([w.x, w.y, w.z, w.w], i * 4); });
        const g = (p) => S.ground(p.x, p.z);
        const lf = A.pos('LeftFoot'), rf = A.pos('RightFoot'), lt = A.pos('LeftToeBase'), rt = A.pos('RightToeBase');
        const palms = { Left: H.palmAt(A, 'Left').toArray(), Right: H.palmAt(A, 'Right').toArray() };
        const contacts = []; for (const side of ['Left', 'Right']) { const u = S.used?.[n]?.[side]; if (!u) continue; const bw = n === 'mary' && u.name === 'baby' ? M.carryOf(t) : null; contacts.push({ hand: side, object: u.name, w: u.w, miss: u.miss, reach: u.reach, hold: u.w > 0.95 && (!bw || bw.slide < 0.05) }); }
        const { head, eye } = eyeOf(A, c);
        const it = intent(n, t); let gazeTarget = null; if (it && (it === 'mary' || it === 'joseph') && S.actors[it]) gazeTarget = { name: it, p: S.actors[it].headPoint().toArray(), person: true };
        const loads = n === 'mary' && carried(t) && M.babyLaid(t) < 0.5 ? [{ p: S.bp.pos.toArray(), m: 0.06 }] : [];
        const carry = n === 'mary' && carried(t) && M.babyLaid(t) < 0.02 ? { object: 'baby', m: S.baby.group.matrixWorld.elements.slice(), box: boxes.find((b) => b.name === 'baby') ? [boxes.find((b) => b.name === 'baby').box.min.toArray(), boxes.find((b) => b.name === 'baby').box.max.toArray()] : null } : null;
        out.chars[n] = {
          root: A.holder.position.toArray(), heading: A.holder.rotation.y, joints, local, world,
          ground: { Left: [g(lf), g(lt)], Right: [g(rf), g(rt)] }, palms, contacts, headFwd: head.toArray(), eye: eye ? eye.toArray() : null,
          headPoint: A.headPoint().toArray(), gazeIntent: it, gazeTarget, loads, carry, seat: null,
        };
      }
      return out;
    },
    /** problems in the authored data that the motion cannot show (adapter-specific lint) */
    lint() {
      const out = [];
      if (GAZE) for (const [n, keys] of Object.entries(GAZE)) for (let i = 1; i < keys.length; i++) if (keys[i][0] < keys[i - 1][0]) out.push({ t_start: keys[i][0], t_end: keys[i - 1][0], character: n, issue: 'head-turn-rate', severity: 'high', measured: `gaze key [${keys[i][0]}, '${keys[i][1]}'] comes after [${keys[i - 1][0]}, '${keys[i - 1][1]}']`, threshold: 'gaze keys in time order', root_cause: 'out-of-order GAZE key in Manger58.js: lookTarget() stops at the first later key, so the look never plays and the head snaps when the next key arrives (ROOT-CAUSES 3.7)', recommended_correction: 'sort the GAZE keys by time (or let the natural stage gaze layer own the timeline)', auto_correction: 'possible: sort keys at create()' });
      return out;
    },
    /** adapter knowledge of WHY a measured defect happens in this stage (ROOT-CAUSES.md); generic text is used otherwise */
    rootCause(issue) { return (natural ? NATURAL_CAUSES : V1_CAUSES)[issue] || null; },
  };
}

const V1_CAUSES = {
  'foot-slide': 'start/stop time-blends lerp planted feet to the first/last footprints with no lift (Manger58.js body(): 0.4 s before / 0.45 s after each walk; ROOT-CAUSES 3.2)',
  'elbow-lock': 'arm IK driven to its 0.998 reach clamp: relaxed/habit targets near full arm length and forearmClear re-solves without a reach clamp (Manger58.js arms() :556, :572; ROOT-CAUSES 3.3)',
  'static-elbow': 'resting arm targets are a fixed hang (habit "loose") solved straight by IK; no elbow life (ROOT-CAUSES 3.3/3.8)',
  'head-turn-rate': 'gaze keys switch over a 0.7 s smootherstep with the head at 80% of the look, plus out-of-order keys (Manger58.js lookTarget/GAZE; ROOT-CAUSES 3.7)',
  'eye-lead': 'eyes and head change target on the same 0.7 s ramp; the eyes only fill what the head leaves (ROOT-CAUSES 3.11)',
  'robotic-walk': 'cadence constant: step = speed / 2.3 (x0.8 for Mary) in gaitOf, every walk part a sinusoid of one phase (ROOT-CAUSES 3.1)',
  'legs-hidden': 'robe hem below the knee (Mary below the ankle): the legs and the gait cannot be read (ROOT-CAUSES 3.12)',
  'rigid-shoulder': 'clavicle only rolls by high*0.16 rad (Manger58.js :570; ROOT-CAUSES 3.4)',
  'carry-position': 'the baby is placed by a keyed path and the hands are IK\'d onto grip points; forearms straight under the swaddle (ROOT-CAUSES 3.13)',
  'balance': 'no centre-of-mass model: the trunk bends over the manger without the hips moving back (ROOT-CAUSES 3.5)',
  'pose-pop': 'superposed time windows with zero-velocity ramps; a window edge or an IK branch flip changes the pose between two frames (ROOT-CAUSES 3.7)',
  'repetitive-idle': 'idle life is held value noise and beat sines on independent clocks (ROOT-CAUSES 3.1/3.8)',
  'gesture-sync': 'the HANDS table gives Mary and Joseph the same gesture at the same second (Manger58.js HANDS)',
  'arm-swing': 'arm swing is -cos(phase) at a fixed amplitude, or none while a hand holds something (Manger58.js :554)',
};
const NATURAL_CAUSES = {};
