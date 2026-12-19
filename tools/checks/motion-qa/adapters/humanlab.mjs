// Motion QA adapter for the Human Motion Lab (client/src/engine/HumanLab.js, selected by setting.humanLab): short movement tests of
// Mary and Joseph, mocap played on all core bones with foot lock (projects/human-motion-lab/). Same reading as humantest59.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { nodeStage } from '../shim.mjs';
import { CORE } from '../core.mjs';

export const id = 'humanlab';
export const matches = (shots) => shots.some((s) => s.setting?.humanLab);

export function sources(ROOT) {
  const eng = path.join(ROOT, 'client/src/engine');
  const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
  const files = ['HumanLab.js', 'HumanTest59.js', 'HumanTest59Set.js', 'Manger58Natural.js', 'Manger58.js', 'Manger58Hands.js', 'Manger58Baby.js', 'Roof45Rig.js', 'three-common.js'].map((f) => path.join(eng, f));
  files.push(path.join(ROOT, 'projects/human-motion-lab/performance-lab.json'), ...walk(path.join(eng, 'human')), ...walk(path.join(ROOT, 'storage/media/episode-58-cast/v3')).filter((f) => /\.glb$/.test(f)), ...walk(path.join(ROOT, 'tools/motion/library')).filter((f) => /\.json$/.test(f)));
  return files.filter((f) => fs.existsSync(f));
}

export async function open({ ROOT, shots }) {
  const { THREE, loadGlb, engine } = await nodeStage(ROOT);
  const H = await import(engine('Manger58Hands.js')); const T = await import(engine('HumanLab.js')); const { MotionLib } = await import(engine('human/MotionLib.js'));
  const libDir = path.join(ROOT, 'tools/motion/library'); const lib = await MotionLib.load({ readJSON: async (rel) => JSON.parse(fs.readFileSync(path.join(libDir, rel), 'utf8')) });
  const cast = path.join(ROOT, 'storage/media/episode-58-cast');
  const S = await T.HumanLab.create({ lib, load: async (n) => loadGlb(path.join(cast, /\.glb$/.test(n) ? n : `${n}.glb`)) });
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
  const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200); const names = Object.keys(S.actors);
  const chars = names.map((n) => {
    const A = S.actors[n]; const P = A.restPos;
    const upperArm = P.LeftArm.distanceTo(P.LeftForeArm), foreArm = P.LeftForeArm.distanceTo(P.LeftHand), thigh = P.LeftUpLeg.distanceTo(P.LeftLeg), shin = P.LeftLeg.distanceTo(P.LeftFoot);
    const toeV = P.LeftToeBase.clone().sub(P.LeftFoot); const footFwd = Math.hypot(toeV.x, toeV.z);
    const morph = A.morphs?.find((m) => m.morphTargetDictionary && 'eyeLookLeft' in m.morphTargetDictionary) || null;
    return { id: n, kind: 'human', height: A.height, leg: thigh + shin, thigh, shin, arm: upperArm + foreArm, upperArm, foreArm, hipX: Math.abs(P.LeftUpLeg.x), hipY: P.LeftUpLeg.y, kneeY: P.LeftLeg.y, ankleY: P.LeftFoot.y, toeY: P.LeftToeBase.y,
      footFwd, footLen: Math.max(footFwd * 1.9, (A.height || 1.6) * 0.14), footW: Math.max(0.05, (A.height || 1.6) * 0.055), hemY: Number.isFinite(A.hem) ? A.hem : null, headHalf: A.headHalf || 0.1, mass: 1, eyes: !!morph, _morph: morph };
  });
  const byId = Object.fromEntries(chars.map((c) => [c.id, c]));
  const restQinv = Object.fromEntries(names.map((n) => [n, Object.fromEntries(CORE.map((b) => [b, S.actors[n].restQ[b].clone().invert()]))]));
  const shotAt = (t) => { let k = 0; for (let i = 0; i < shots.length; i++) if (t >= shots[i].start - 1e-6) k = i; return k; };
  const eyeOf = (A, c) => {
    const hq = A.b.Head.getWorldQuaternion(Q()).multiply(restQinv[A.name].Head); const head = V(0, 0, 1).applyQuaternion(hq); if (!c._morph) return { head, eye: null };
    const D = c._morph.morphTargetDictionary, I = c._morph.morphTargetInfluences; const w = (k) => (k in D ? I[D[k]] || 0 : 0);
    const yaw = (w('eyeLookLeft') / 0.6) * 0.45 - (w('eyeLookRight') / 0.6) * 0.45; const pitch = (w('eyeLookDown') / 0.5) * 0.3 - (w('eyeLookUp') / 0.6) * 0.4;
    return { head, eye: V(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).applyQuaternion(hq) };
  };
  return {
    stage: 'HumanLab (mocap on all bones, cast v3)', stageKey: 'natural', characters: chars, duration: Math.max(...shots.map((s) => s.end)),
    sample(t) {
      const k = shotAt(t); const sh = shots[k];
      S.camera(cam, sh.raw || sh, Math.max(0, t - sh.start), sh.end - sh.start); S.pose(t, cam); S.group.updateMatrixWorld(true);
      const sc = S.cur; const u = t - sc.from;
      const out = { cam: cam.position.toArray(), shot: k, chars: {}, objects: [] };
      for (const n of names) {
        const A = S.actors[n]; const c = byId[n];
        const joints = new Float32Array(CORE.length * 3), local = new Float32Array(CORE.length * 4), world = new Float32Array(CORE.length * 4);
        CORE.forEach((b, i) => { const bone = A.b[b]; const p = bone.getWorldPosition(V()); joints.set([p.x, p.y, p.z], i * 3); const q = bone.quaternion; local.set([q.x, q.y, q.z, q.w], i * 4); const w = bone.getWorldQuaternion(Q()).multiply(restQinv[n][b]); world.set([w.x, w.y, w.z, w.w], i * 4); });
        const g = () => 0; const { head, eye } = eyeOf(A, c);
        const lookP = (sc.people[n].look || []).filter(([at]) => u >= at + 0.7).at(-1); const it = lookP && lookP[1] === 'partner' ? names.find((x) => x !== n) : null;
        const seatP = (sc.props || []).find((p) => (p.kind === 'chair' || p.kind === 'bench') && (p.who || 'mary') === n && u >= p.window[0] + 0.6 && u <= p.window[1] - 0.6);
        out.chars[n] = { root: A.holder.position.toArray(), heading: A.holder.rotation.y, joints, local, world, ground: { Left: [g(), g()], Right: [g(), g()] },
          palms: { Left: H.palmAt(A, 'Left').toArray(), Right: H.palmAt(A, 'Right').toArray() }, contacts: [], headFwd: head.toArray(), eye: eye ? eye.toArray() : null,
          headPoint: A.headPoint().toArray(), gazeIntent: it, gazeTarget: it ? { name: it, p: S.actors[it].headPoint().toArray(), person: true } : null, loads: [], carry: null, seat: null, sitting: !!seatP };
      }
      return out;
    },
    lint() { return []; },
    rootCause() { return null; },
  };
}
