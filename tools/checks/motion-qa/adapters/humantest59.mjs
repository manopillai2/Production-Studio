// Motion QA adapter for the ep 59 movement test film (client/src/engine/HumanTest59.js, selected by setting.humanTest59): twelve
// scenes on a neutral set, each its own baked performance (projects/ep59-human-motion-test/performance-test.json). Same reading as the
// manger58 adapter (docs/animation/QA.md "Adding an adapter"), plus the seated hip height (sit-position) and the picked-up objects.
import fs from 'node:fs';
import path from 'node:path';
import { nodeStage } from '../shim.mjs';
import { CORE } from '../core.mjs';

export const id = 'humantest59';
export const matches = (shots) => shots.some((s) => s.setting?.humanTest59);

export function sources(ROOT) {
  const eng = path.join(ROOT, 'client/src/engine');
  const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
  const files = ['HumanTest59.js', 'HumanTest59Set.js', 'Manger58Natural.js', 'Manger58.js', 'Manger58Hands.js', 'Manger58Baby.js', 'Manger58Set.js', 'Hill45Rig.js', 'Roof45Rig.js', 'three-common.js'].map((f) => path.join(eng, f));
  files.push(path.join(ROOT, 'projects/ep59-human-motion-test/performance-test.json'), ...walk(path.join(eng, 'human')), ...walk(path.join(ROOT, 'storage/media/episode-58-cast/v3')).filter((f) => /\.glb$/.test(f)), ...walk(path.join(ROOT, 'tools/motion/library')).filter((f) => /\.json$/.test(f)));
  return files.filter((f) => fs.existsSync(f));
}

export async function open({ ROOT, shots }) {
  const { THREE, loadGlb, engine } = await nodeStage(ROOT);
  const H = await import(engine('Manger58Hands.js')); const T = await import(engine('HumanTest59.js'));
  const cast = path.join(ROOT, 'storage/media/episode-58-cast');
  const S = await T.HumanTest59.create({ load: async (n) => loadGlb(path.join(cast, /\.glb$/.test(n) ? n : `${n}.glb`)) });
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const Q = () => new THREE.Quaternion();
  const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200); const names = Object.keys(S.actors);
  const chars = names.map((n) => {
    const A = S.actors[n]; const P = A.restPos;
    const upperArm = P.LeftArm.distanceTo(P.LeftForeArm), foreArm = P.LeftForeArm.distanceTo(P.LeftHand), thigh = P.LeftUpLeg.distanceTo(P.LeftLeg), shin = P.LeftLeg.distanceTo(P.LeftFoot);
    const toeV = P.LeftToeBase.clone().sub(P.LeftFoot); const footFwd = Math.hypot(toeV.x, toeV.z);
    const morph = A.morphs?.find((m) => m.morphTargetDictionary && 'eyeLookLeft' in m.morphTargetDictionary) || null;
    return { id: n, kind: 'human', height: A.height, leg: thigh + shin, thigh, shin, arm: upperArm + foreArm, upperArm, foreArm, hipX: Math.abs(P.LeftUpLeg.x), hipY: P.LeftUpLeg.y, kneeY: P.LeftLeg.y, ankleY: P.LeftFoot.y, toeY: P.LeftToeBase.y,
      footFwd, footLen: Math.max(footFwd * 1.9, (A.height || 1.6) * 0.14), footW: Math.max(0.05, (A.height || 1.6) * 0.055), hemY: Number.isFinite(A.hem) ? A.hem : null, headHalf: A.headHalf || 0.1, mass: 1, eyes: !!morph, _morph: morph,
      _hipsAboveUpLeg: P.Hips.y - P.LeftUpLeg.y };
  });
  const byId = Object.fromEntries(chars.map((c) => [c.id, c]));
  const restQinv = Object.fromEntries(names.map((n) => [n, Object.fromEntries(CORE.map((b) => [b, S.actors[n].restQ[b].clone().invert()]))]));
  const localBox = (obj) => { if (!obj) return null; obj.updateMatrixWorld(true); const inv = obj.matrixWorld.clone().invert(); const b = new THREE.Box3(); obj.traverse((o) => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld))); }); return b.isEmpty() ? null : b; };
  const babyBox = localBox(S.baby?.group);
  const movers = Object.entries(S.set.props).filter(([, p]) => p.moving && p.def).map(([name, p]) => ({ name, obj: p.group, box: localBox(p.group), p }));
  const shotAt = (t) => { let k = 0; for (let i = 0; i < shots.length; i++) if (t >= shots[i].start - 1e-6) k = i; return k; };
  const eyeOf = (A, c) => {
    const hq = A.b.Head.getWorldQuaternion(Q()).multiply(restQinv[A.name].Head); const head = V(0, 0, 1).applyQuaternion(hq); if (!c._morph) return { head, eye: null };
    const D = c._morph.morphTargetDictionary, I = c._morph.morphTargetInfluences; const w = (k) => (k in D ? I[D[k]] || 0 : 0);
    const yaw = (w('eyeLookLeft') / 0.6) * 0.45 - (w('eyeLookRight') / 0.6) * 0.45; const pitch = (w('eyeLookDown') / 0.5) * 0.3 - (w('eyeLookUp') / 0.6) * 0.4;
    return { head, eye: V(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).applyQuaternion(hq) };
  };
  // the declared look at a person (eye contact), from the scene's gaze keys (scene time)
  const intent = (n, seg, u) => { const keys = seg.sc.gaze?.[n] || []; let cur = null; for (const [at, v] of keys) if (u >= at + 0.7) cur = v; return typeof cur === 'string' ? cur : null; };
  return {
    stage: 'HumanTest59 (natural, cast v3)', stageKey: 'natural', characters: chars, duration: Math.max(...shots.map((s) => s.end)),
    sample(t) {
      const k = shotAt(t); const sh = shots[k];
      S.camera(cam, sh.raw || sh, Math.max(0, t - sh.start), sh.end - sh.start); S.pose(t, cam); S.group.updateMatrixWorld(true);
      const seg = S.seg; const u = t - seg.from;
      const out = { cam: cam.position.toArray(), shot: k, chars: {}, objects: [] };
      if (seg.sc.baby && babyBox) { S.baby.group.updateMatrixWorld(true); out.objects.push({ name: 'baby', box: [babyBox.min.toArray(), babyBox.max.toArray()], m: S.baby.group.matrixWorld.elements.slice() }); }
      for (const m of movers) if (m.box && m.p.def.scenes.includes(seg.num)) out.objects.push({ name: m.name, box: [m.box.min.toArray(), m.box.max.toArray()], m: m.obj.matrixWorld.elements.slice() });
      if (seg.sc.manger) out.objects.push({ name: 'manger', aabb: [[-0.61, 0, -6.62], [0.61, 0.72, -5.98]] });
      for (const n of names) {
        const A = S.actors[n]; const c = byId[n]; const d = S.H[n].dir.at(u);
        const joints = new Float32Array(CORE.length * 3), local = new Float32Array(CORE.length * 4), world = new Float32Array(CORE.length * 4);
        CORE.forEach((b, i) => { const bone = A.b[b]; const p = bone.getWorldPosition(V()); joints.set([p.x, p.y, p.z], i * 3); const q = bone.quaternion; local.set([q.x, q.y, q.z, q.w], i * 4); const w = bone.getWorldQuaternion(Q()).multiply(restQinv[n][b]); world.set([w.x, w.y, w.z, w.w], i * 4); });
        const g = (p) => S.ground(p.x, p.z); const lf = A.pos('LeftFoot'), rf = A.pos('RightFoot'), lt = A.pos('LeftToeBase'), rt = A.pos('RightToeBase');
        const contacts = []; for (const side of ['Left', 'Right']) { const x = S.used?.[n]?.[side]; if (x) contacts.push({ hand: side, object: x.name, w: x.w, miss: x.miss, reach: x.reach, hold: x.w > 0.95 }); }
        const { head, eye } = eyeOf(A, c); const it = intent(n, seg, u);
        const gazeTarget = it && S.actors[it] ? { name: it, p: S.actors[it].headPoint().toArray(), person: true } : null;
        const carrying = n === 'mary' && seg.sc.baby && d.carry > 0.98 && !(d.lay && d.lay.k > 0.02); // not while laying him down (the hands slide out from under him)
        const loads = carrying ? [{ p: S.bp.pos.toArray(), m: 0.06 }] : []; for (const pk of d.picks) if (pk.lift > 0.5) { const o = movers.find((m) => m.name === pk.obj); if (o) loads.push({ p: o.obj.getWorldPosition(V()).toArray(), m: 0.03 }); }
        const carry = carrying && babyBox ? { object: 'baby', m: S.baby.group.matrixWorld.elements.slice(), box: [babyBox.min.toArray(), babyBox.max.toArray()] } : null;
        let seat = null; if (d.sit && d.sit.k > 0.98) { const a = seg.sc.actions[n].find((x) => x.type === 'sit'); const sitH = S.H[n].spec.sitH ?? 0.075 * A.height / 1.5; seat = { hipY: a.seat[1] + sitH + c._hipsAboveUpLeg - (d.sit.settle || 0) }; }
        out.chars[n] = { root: A.holder.position.toArray(), heading: A.holder.rotation.y, joints, local, world, ground: { Left: [g(lf), g(lt)], Right: [g(rf), g(rt)] },
          palms: { Left: H.palmAt(A, 'Left').toArray(), Right: H.palmAt(A, 'Right').toArray() }, contacts, headFwd: head.toArray(), eye: eye ? eye.toArray() : null,
          headPoint: A.headPoint().toArray(), gazeIntent: it, gazeTarget, loads, carry, seat, sitting: !!(d.sit && d.sit.k > 0.25) };
      }
      return out;
    },
    lint() { return []; },
    rootCause() { return null; },
  };
}
