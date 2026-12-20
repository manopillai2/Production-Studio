// Motion Lab: ten whole-body emotions (child + adult side by side), playing with a toy, petting an animal.
import { labActor } from '../cast.js';
import { emotionFace, applyEmotionBody, emotionEnvelope, emotionHands, emotionEvents, applyEmotionFace, EMOTIONS } from '../../v2/skills/emotion.js';
import { singMouth } from '../../v1/Face.js';
import { solveHands, gestureTarget, strokeTarget } from '../../v1/Hands.js';
import { palmAt, depthIn } from '../../../Manger58Hands.js';
import { mouthTrack } from '../../../Roof45Rig.js';

const { sin, max, min, abs, PI } = Math;
const mj = (u) => { const c = max(0, min(1, u)); return c * c * c * (c * (c * 6 - 15) + 10); };

// one spoken test line per actor: [word, start, length]
const line = (words) => { const lines = [{ words: words.map(([w, start, len]) => ({ w, start, end: start + len, p: 1 })) }]; return { track: singMouth(mouthTrack(lines), lines), from: words[0][1], to: words.at(-1)[1] + words.at(-1)[2] }; };
const LINES = {
  child: line([['mama', 2.0, 0.35], ['look', 2.45, 0.3], ['at', 2.8, 0.2], ['me', 3.05, 0.4]]),
  adult: line([['oh', 4.1, 0.35], ['my', 4.5, 0.25], ['little', 4.8, 0.35], ['bunny', 5.2, 0.45]]),
  toddler: line([['my', 3.0, 0.3], ['duck', 3.35, 0.4]]),
};
const speakW = (L, t) => mj((t - (L.from - 0.25)) / 0.2) * (1 - mj((t - (L.to + 0.05)) / 0.2));

const cache = new Map();
async function actor(load, profile) {
  if (!cache.has(profile)) cache.set(profile, await labActor(load, profile));
  return cache.get(profile);
}
/** a focus box that really holds the action: bones, head and props over the whole scene (the runner's panels are narrow) */
function fit(THREE, A, props, pose, duration) {
  const box = new THREE.Box3(); const p = new THREE.Vector3();
  for (let t = 0; t <= duration; t += 0.25) {
    pose(t); A.holder.updateMatrixWorld(true); for (const k of Object.keys(A.b)) box.expandByPoint(A.pos(k));
    p.copy(A.headPoint()); p.y += A.headHalf * 1.35; box.expandByPoint(p);
    if (props.children.length) { props.updateMatrixWorld(true); box.union(new THREE.Box3().setFromObject(props)); }
  }
  const top = box.max.y + 0.04 * A.height;
  const f = { x: (box.min.x + box.max.x) / 2, z: (box.min.z + box.max.z) / 2, y: top * 0.5, height: top * 1.04, width: max(box.max.x - box.min.x, box.max.z - box.min.z) + 0.16 * A.height };
  return () => f;
}
/** the start heading (deg) that leaves the chest and face toward the front camera (+z) while the gesture holds */
function facing(THREE, A, bake) {
  const c = bake(0); const sum = new THREE.Vector3();
  for (const t of [2, 2.75, 3.5, 4.25, 5]) { c.pose(t); A.holder.updateMatrixWorld(true); for (const b of ['Hips']) sum.add(new THREE.Vector3(0, 0, 1).applyQuaternion(A.b[b].getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ[b].clone().invert()))); }
  return -Math.atan2(sum.x, sum.z) * 180 / PI;
}
/** the captured idle looks well off to each side (head +-90 deg): the chest and head are turned back to the front camera, the feet stay */
function faceFront(THREE, A) {
  const yaw = (b) => { const f = new THREE.Vector3(0, 0, 1).applyQuaternion(A.b[b].getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ[b].clone().invert())); return Math.atan2(f.x, f.z); };
  A.holder.updateMatrixWorld(true); A.turn('Spine', 0, -0.85 * yaw('Spine2'), 0); A.holder.updateMatrixWorld(true);
  const h = yaw('Head'); A.turn('Neck', 0, -0.36 * h, 0); A.turn('Head', 0, -0.54 * h, 0);
  A.turn('LeftArm', 0, 0, 0.035); A.turn('RightArm', 0, 0, -0.035); // the twisted trunk must not meet the hanging arms A.holder.updateMatrixWorld(true);
}
function makeCast(motion, lib, duration, people) {
  return new motion.MotionCast({ lib, end: duration + 1, people: people.map(([A, profile, x, events, heading = 0]) => ({ name: profile, profile, actor: A, start: [x, 0, heading], events })) }).bake();
}

const morph = (A, key) => { let v = 0; for (const m of A.morphs) { const i = m.morphTargetDictionary[key]; if (i != null) v = max(v, m.morphTargetInfluences[i]); } return v; };
const mouthKeys = (A) => [...new Set(A.morphs.flatMap((m) => Object.keys(m.morphTargetDictionary)))].filter((k) => k === 'jawOpen' || k.startsWith('viseme_'));
/** how far the actor's mouth morphs differ from the voice track (0 = the emotion left the lip sync alone) */
const mouthError = (A, m, keys) => keys.reduce((e, k) => max(e, abs(morph(A, k) - min(1, m?.[k] || 0))), 0);
const tipOf = (A, side) => { const k = A.pos(`${side}HandIndex1`); return k.clone().addScaledVector(k.clone().sub(A.pos(`${side}Hand`)), 0.8); };
const handPoints = (A, side) => [A.pos(`${side}Hand`), palmAt(A, side), tipOf(A, side)];
function headDepth(A) { const c = A.headPoint(); let d = 0; for (const s of ['Left', 'Right']) for (const p of handPoints(A, s)) d = max(d, A.headHalf - p.distanceTo(c)); return d * 100; }
const bodyDepth = (A) => ['Left', 'Right'].reduce((d, s) => max(d, ...handPoints(A, s).map((p) => depthIn(A, p))), 0) * 100;
const maxDiff = (a, b) => Object.keys({ ...a.w, ...a.look, ...b.w, ...b.look }).reduce((d, k) => max(d, abs((a.w[k] ?? a.look[k] ?? 0) - (b.w[k] ?? b.look[k] ?? 0))), 0);

/** one emotion on one person, filling the frame, facing the front camera */
const emotionScene = (name, age) => ({
  id: `emotion-${name}-${age}`, title: `Emotion: ${name} (${age})`, group: 'Emotions', duration: 8,
  source: 'mixed', // a captured clip or idle under hand-built hands, head and face
  async build({ motion, load, lib, THREE }) {
    const t0 = 0.6; const A = await actor(load, age);
    const bake = (heading) => makeCast(motion, lib, this.duration, [[A, age, 0, emotionEvents(name, { t0, age, dur: 5.6 }), heading]]);
    const cast = bake(facing(THREE, A, bake));
    cast.pose(0); A.rows = motion.measureRows(A, -25, 45);
    const keys = mouthKeys(A); const L = LINES[age];
    const face = (t) => emotionFace(name, t, { t0, age, mouth: L.track(t), speaking: speakW(L, t), seed: age === 'child' ? 1 : 2 });
    const props = new THREE.Group();
    // curiosity has something to be curious about: a butterfly beside the person
    let fly = null; const wings = [];
    if (name === 'curiosity') {
      fly = new THREE.Group(); for (const m of [1, -1]) { const w = ball(THREE, 0.06 * A.height, 0xff8a3d); w.scale.set(1, 0.85, 0.15); const hinge = new THREE.Group(); w.position.x = m * 0.06 * A.height; hinge.add(w); fly.add(hinge); wings.push([hinge, m]); }
      props.add(fly);
    }
    const pose = (t) => {
      cast.pose(t); faceFront(THREE, A);
      if (fly) {
        fly.position.set(-0.27 * A.height + 0.04 * A.height * sin(2 * PI * t / 2.7), 0.62 * A.height + 0.05 * A.height * sin(2 * PI * t / 1.9), 0.3 * A.height);
        for (const [h, m] of wings) h.rotation.y = m * 0.7 * sin(2 * PI * t / 0.3); props.updateMatrixWorld(true);
        A.look(fly.position, 0.6 * emotionEnvelope(name, t, { t0, age }));
      }
      applyEmotionBody(A, name, t, { t0, age, headK: fly ? 0.5 : 1 });
      const jobs = emotionHands(A, name, t, { t0, age, gestureTarget });
      if (jobs.length) solveHands(A, jobs, 0.18, (a, side) => cast.lab.sleevePen(a, cast.P[age].armClear, side));
      applyEmotionFace(A, face(t));
      A.holder.updateMatrixWorld(true);
    };
    return {
      actors: [A], props, pose,
      checks(t) {
        const out = []; const F = face(t);
        if (speakW(L, t) > 0.99) out.push({ name: 'mouth changed by emotion while speaking', value: mouthError(A, L.track(t), keys) + max(morph(A, 'mouthFrownLeft'), morph(A, 'mouthFrownRight')), limit: 0.001, unit: '' });
        else out.push({ name: 'mouth opened by emotion', value: mouthError(A, L.track(t), keys), limit: 0.001, unit: '' });
        if (emotionEnvelope(name, t, { t0, age }) > 0.98) {
          const flat = emotionFace(name, t, { t0: 99, age, seed: age === 'child' ? 1 : 2, mouth: L.track(t), speaking: speakW(L, t) });
          out.push({ name: 'emotion not visible on face', value: speakW(L, t) > 0 ? 0 : 0.12 - maxDiff(F, flat), limit: 0, unit: '' });
        }
        if (t > 0.5) out.push({ name: 'frozen face', value: maxDiff(F, face(t - 0.5)) < 0.004 ? 1 : 0, limit: 0, unit: '' });
        out.push({ name: 'hand in head', value: headDepth(A), limit: 0.5, unit: 'cm' });
        out.push({ name: 'hand in body', value: bodyDepth(A), limit: 1.5, unit: 'cm' });
        return out;
      },
      focus: fit(THREE, A, props, pose, this.duration),
    };
  },
});

// ------------------------------------------------------------------ toy and pet
const MAT = (THREE, color) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
const ball = (THREE, r, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), MAT(THREE, color)); m.position.set(x, y, z); return m; };

/** a soft duck toy held in both hands: lifted to look at, shaken, lowered. The hands stay on its sides the whole time */
const toyScene = (age, emotion) => ({
  id: `toy-${age}`, title: `Playing with a toy: ${age}`, group: 'Toy and pet', duration: 8, source: 'mixed',
  async build({ motion, load, lib, THREE }) {
    const A = await actor(load, age); const bake = (heading) => makeCast(motion, lib, this.duration, [[A, age, 0, [], heading]]); const cast = bake(facing(THREE, A, bake)); cast.pose(0);
    const R = 0.085 * A.height; const L = LINES[age]; const keys = mouthKeys(A);
    const chest = A.pos('Spine1'); const front = (() => { const p = chest.clone(); let z = p.z; while (depthIn(A, p.set(chest.x, chest.y, z)) > 0 && z < chest.z + 0.5) z += 0.005; return z; })();
    const toy = new THREE.Group(); toy.add(ball(THREE, R, 0xffdc5e), ball(THREE, R * 0.55, 0xffdc5e, 0, R * 1.3, R * 0.2), ball(THREE, R * 0.2, 0xff9f43, 0, R * 1.25, R * 0.75), ball(THREE, R * 0.08, 0x333333, R * 0.22, R * 1.45, R * 0.66), ball(THREE, R * 0.08, 0x333333, -R * 0.22, R * 1.45, R * 0.66));
    const props = new THREE.Group(); props.add(toy);
    const lift = (t) => mj((t - 1.6) / 1.2) * (1 - mj((t - 6.2) / 1.2));
    const shake = (t) => mj((t - 3.4) / 0.4) * (1 - mj((t - 5.4) / 0.4)) * sin(2 * PI * (t - 3.4) / 0.8);
    // the toy sits in the frame of the shoulders (the idle turns the trunk), no farther than the arms comfortably reach
    const frame = () => { const l = A.pos('LeftArm'), r = A.pos('RightArm'); const X = l.clone().sub(r).setY(0).normalize(); return { mid: l.add(r).multiplyScalar(0.5), X, Z: new THREE.Vector3(-X.z, 0, X.x) }; };
    const f0 = frame(); const dz = front + R + 0.02 * A.height - f0.mid.z; const drop = min(f0.mid.y - (A.pos('Spine').y * 0.4 + A.pos('Spine1').y * 0.6), Math.sqrt(max(0.001, (0.88 * A.arm) ** 2 - dz * dz)));
    const centre = (t) => { const F = frame(); return F.mid.addScaledVector(F.Z, dz + lift(t) * 0.03 * A.height).addScaledVector(F.X, shake(t) * 0.02 * A.height).add(new THREE.Vector3(0, -drop + lift(t) * 0.04 * A.height, 0)); };
    const face = (t) => emotionFace(emotion, t, { t0: 0.6, age, mouth: L.track(t), speaking: speakW(L, t), seed: 3, hold: 5.5 });
    const scene = {
      actors: [A], props,
      pose(t) {
        cast.pose(t); faceFront(THREE, A); applyEmotionBody(A, emotion, t, { t0: 0.6, age, hold: 5.5, headK: 0.3 });
        const c = centre(t); const X = frame().X; toy.position.copy(c); toy.rotation.set(0, Math.atan2(-X.z, X.x) + shake(t) * 0.25, shake(t) * 0.12, 'YXZ'); props.updateMatrixWorld(true);
        A.look(c, 0.75);
        solveHands(A, [['Left', 1], ['Right', -1]].map(([side, m]) => ({ side, w: 1, curl: 0.4, p: c.clone().addScaledVector(X, m * (R + 0.004)), n: X.clone().multiplyScalar(-m), f: frame().Z.add(new THREE.Vector3(0, 0.25, 0)).normalize() })), 0.18, (a, side) => cast.lab.sleevePen(a, cast.P[age].armClear, side));
        const F = face(t); F.look.eyeLookDown = max(F.look.eyeLookDown || 0, 0.45 * (1 - 0.6 * lift(t))); delete F.look.eyeLookUp; applyEmotionFace(A, F); A.holder.updateMatrixWorld(true);
      },
      checks(t) {
        const c = centre(t); const out = [];
        for (const side of ['Left', 'Right']) { out.push({ name: `${side} hand-toy gap`, value: abs(palmAt(A, side).distanceTo(c) - R) * 100, limit: 1.5, unit: 'cm' }); out.push({ name: `${side} fingers in toy`, value: (R - tipOf(A, side).distanceTo(c)) * 100, limit: 1.5, unit: 'cm' }); }
        out.push({ name: 'toy in body', value: depthIn(A, c.clone().addScaledVector(frame().Z, -R)) * 100, limit: 0.5, unit: 'cm' });
        out.push({ name: 'hand in head', value: headDepth(A), limit: 0.5, unit: 'cm' });
        out.push({ name: 'toy in head', value: (A.headHalf + R - c.distanceTo(A.headPoint())) * 100, limit: 0.5, unit: 'cm' });
        out.push({ name: 'mouth changed by emotion', value: mouthError(A, L.track(t), keys), limit: 0.001, unit: '' });
        if (t > 0.5) out.push({ name: 'frozen face', value: maxDiff(face(t), face(t - 0.5)) < 0.004 ? 1 : 0, limit: 0, unit: '' });
        return out;
      },
    };
    scene.focus = fit(THREE, A, props, scene.pose, this.duration);
    return scene;
  },
});

/** a small low-poly lamb in front of the person, stroked along its back with the right hand */
const petScene = (age) => ({
  id: `pet-${age}`, title: `Petting an animal: ${age}`, group: 'Toy and pet', duration: 8, source: 'mixed',
  async build({ motion, load, lib, THREE }) {
    const A = await actor(load, age); const bake = (heading) => makeCast(motion, lib, this.duration, [[A, age, 0, [], heading]]); const cast = bake(facing(THREE, A, bake)); cast.pose(0);
    const H = A.height; const L = LINES[age]; const keys = mouthKeys(A);
    const r = 0.11 * H, half = 0.14 * H; const top = A.pos('RightArm').y - A.arm * 0.74; const cx = A.pos('RightArm').x + 0.03 * H, cy = top - r, cz = A.pos('RightArm').z + A.arm * 0.66;
    const props = new THREE.Group(); const pet = new THREE.Group(); pet.position.set(cx, cy, cz); props.add(pet);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(r, half * 2, 8, 24), MAT(THREE, 0xfaf6ee)); body.rotation.z = PI / 2; pet.add(body);
    const head = new THREE.Group(); head.position.set(half + r * 0.75, r * 0.6, 0); pet.add(head);
    head.add(ball(THREE, r * 0.68, 0xf1e4d3), ball(THREE, r * 0.22, 0xe8c9b0, r * 0.05, r * 0.45, r * 0.55), ball(THREE, r * 0.22, 0xe8c9b0, r * 0.05, r * 0.45, -r * 0.55));
    const eyes = [ball(THREE, r * 0.08, 0x333333, r * 0.18, r * 0.12, -r * 0.63), ball(THREE, r * 0.08, 0x333333, -r * 0.2, r * 0.12, -r * 0.65)]; head.add(...eyes);
    const tail = new THREE.Group(); tail.position.set(-half - r * 0.9, r * 0.2, 0); tail.add(ball(THREE, r * 0.28, 0xfaf6ee, -r * 0.15, 0, 0)); pet.add(tail);
    const legH = cy - r * 0.6; const crate = max(0, legH - 1.6 * r);
    for (const x of [-half, half]) for (const z of [-r * 0.45, r * 0.45]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.16, r * 0.16, legH - crate, 8), MAT(THREE, 0xe8c9b0)); leg.position.set(x, -r * 0.6 - (legH - crate) / 2, z); pet.add(leg); }
    if (crate > 0) { const box = new THREE.Mesh(new THREE.BoxGeometry((half + r) * 2, crate, r * 2), MAT(THREE, 0xd9b98c)); box.position.set(cx, crate / 2, cz); props.add(box); }
    // signed distance (m) to the lamb's body capsule
    const sd = (p) => { const x = max(-half, min(half, p.x - cx)); return Math.hypot(p.x - cx - x, p.y - cy, p.z - cz) - r; };
    const tilt = 0.35; const up = new THREE.Vector3(0, Math.cos(tilt), -sin(tilt));
    const onBack = (x) => new THREE.Vector3(x, cy + r * up.y, cz + r * up.z);
    const P0 = onBack(min(cx + 0.05 * H, cx + half)), P1 = onBack(cx - 0.07 * H);
    const reach = (t) => mj((t - 0.5) / 0.9) * (1 - mj((t - 7.0) / 0.9));
    const hover = (t) => (1 - mj((t - 1.2) / 0.6)) + mj((t - 6.4) / 0.6); // the hand comes in and leaves from above, never through the lamb
    const face = (t) => emotionFace('affection', t, { t0: 0.6, age, mouth: L.track(t), speaking: speakW(L, t), seed: 5, hold: 5.5 });
    const scene = {
      actors: [A], props,
      pose(t) {
        cast.pose(t); faceFront(THREE, A); applyEmotionBody(A, 'affection', t, { t0: 0.6, age, hold: 5.5, headK: 0.4 });
        const k = reach(t); A.turn('Spine', 0.1 * k, 0, 0); A.turn('Spine1', 0.08 * k, 0, 0); A.holder.updateMatrixWorld(true);
        const happy = mj((t - 2.0) / 0.8) * (1 - mj((t - 7.0) / 0.8));
        head.rotation.set(0, 0, 0.16 * happy + 0.04 * sin(2 * PI * t / 2.6)); tail.rotation.y = 0.5 * happy * sin(2 * PI * t / 0.7); for (const e of eyes) e.scale.y = 1 - 0.75 * happy; props.updateMatrixWorld(true);
        const s = strokeTarget(t, 1.7, P0, P1, up, { period: 1.6, lift: 0.006, gap: 0.004 });
        const f = new THREE.Vector3(-0.3, 0, 1); const into = s.n.clone().negate(); f.addScaledVector(into, -f.dot(into)).normalize();
        s.p.y += hover(t) * 0.17 * H;
        A.look(s.p.clone().lerp(head.getWorldPosition(new THREE.Vector3()), 0.35), 0.7 * k);
        solveHands(A, [{ side: 'Right', w: k, curl: 0.3, p: s.p, n: s.n, f }], 0.18, (a, side) => cast.lab.sleevePen(a, cast.P[age].armClear, side));
        const F = face(t); F.look.eyeLookDown = max(F.look.eyeLookDown || 0, 0.5 * k); delete F.look.eyeLookUp; applyEmotionFace(A, F); A.holder.updateMatrixWorld(true);
      },
      checks(t) {
        const out = [];
        if (reach(t) > 0.999 && hover(t) < 0.001) { out.push({ name: 'hand-fur gap', value: abs(sd(palmAt(A, 'Right'))) * 100, limit: 1.5, unit: 'cm' }); }
        out.push({ name: 'hand sinks into pet', value: max(...['Left', 'Right'].flatMap((s) => handPoints(A, s).map((p) => -sd(p)))) * 100, limit: 1.5, unit: 'cm' });
        // the lamb's near flank against the person's outline
        let d = 0; for (let x = -half; x <= half; x += half / 4) d = max(d, depthIn(A, new THREE.Vector3(cx + x, cy, cz - r))); out.push({ name: 'pet in body', value: d * 100, limit: 0.5, unit: 'cm' });
        out.push({ name: 'hand in head', value: headDepth(A), limit: 0.5, unit: 'cm' });
        out.push({ name: 'mouth changed by emotion', value: mouthError(A, L.track(t), keys), limit: 0.001, unit: '' });
        if (t > 0.5) out.push({ name: 'frozen face', value: maxDiff(face(t), face(t - 0.5)) < 0.004 ? 1 : 0, limit: 0, unit: '' });
        return out;
      },
    };
    scene.focus = fit(THREE, A, props, scene.pose, this.duration);
    return scene;
  },
});

export default [...EMOTIONS.flatMap((n) => [emotionScene(n, 'child'), emotionScene(n, 'adult')]), toyScene('child', 'happiness'), toyScene('toddler', 'curiosity'), petScene('child'), petScene('adult')];
