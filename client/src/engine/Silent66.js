// Episode 66 "Silent Night": the stage (opt-in: setting.silent66). One continuous performance on one set; the shots differ only in
// camera. Body motion from the shared motion package v2; faces, gaze, hands, baby, animals and props in the Silent66* modules.
// pose(t, camera) is a pure function of song time.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Person } from './Hill45Rig.js';
import { measureBody, measureMore, rigHands } from './Manger58Hands.js';
import { MotionLib } from './human/MotionLib.js';
import { robeFollowsThighs } from './human/HumanBody.js';
import { environmentWhite } from './Bells6White.js';
import { buildBody } from './Silent66Lab.js';
import { exprAt, faceOf, applyFace66, buildMouth, inhaleAt } from './Silent66Face.js';
import { applyGaze, eyesAt } from './Silent66Gaze.js';
import { handsAt } from './Silent66Hands.js';
import { reachBends, propsAndWork, babyPlace, cradle } from './Silent66Props.js';
import { babyState } from './Silent66Baby.js';
import { Silent66BabyK } from './Silent66BabyK.js';
import { buildColour } from './Silent66Colour.js';
import { buildAngels } from './Silent66Angels.js';
import { Silent66Animals } from './Silent66Animals.js';
import { wingKeys, wingPose } from './motion/v2/skills/wings66.js';
import { beat } from './motion/v2/skills/fly66.js';

const { max, min, sin, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, i = 0.4, o = 0.5) => mj((t - a) / i) * (1 - mj((t - b) / o));

/** name, model, height m, head share, robe build */
export const CAST = [
  ['glory', 'glory', 1.25, 0.33, 0.7], ['mary', 'mary', 1.57, 0.265, 0.9], ['joseph', 'joseph', 1.78, 0.24, 0.9], ['ama', 'ama', 1.15, 0.35, 0.7], ['teo', 'teo', 0.9, 0.4, 0.7], ['grandpa', 'grandpa', 1.55, 0.27, 0.9],
  ['hostA', 'hostA', 1.18, 0.34, 0.6], ['hostB', 'hostB', 1.10, 0.35, 0.6], ['hostC', 'hostC', 1.14, 0.34, 0.6], ['hostD', 'hostD', 1.05, 0.36, 0.6],
];
/** measured seat tops (chars/CAST.md): Mary's bench, Glory's stool and stone, Joseph's ledge */
export const SEATS = { MB: 0.261, GS: 0.169, JL: 0.288, SS: 0.169 };

/** wings [at, open, seconds]. v3: half open at home in the Cloud Garden, open for the flights (Glory folds them 5.1-6.1 after landing);
 *  the hosts keep them open from the portal to the portal (the "hallelujah" ripple is the flutter below) */
const WINGS = {
  glory: [[-1, 0.55, 0.1], [1.6, 1, 0.4], [5.1, 0, 1.0], [11.9, 1, 0.5], [17.4, 0, 1.0], [59.3, 1, 1.3], [84.6, 0, 1.4], [111.9, 1, 0.7], [118.7, 0, 1.2], [135.4, 1, 1.6], [143.4, 0, 1.8]],
  ...Object.fromEntries(['A', 'B', 'C', 'D'].map((k, i) => [`host${k}`, [[-1, 0.6, 0.1], [66.9, 1, 0.3]]])),
};
const FLUTTER = { glory: [62.9, 133.86], hostA: [74.4], hostB: [74.6], hostC: [74.8], hostD: [75.0] };
/** who is on screen at all (hidden outside their part of the story) */
const present = (n, t) => (n.startsWith('host') ? t < 2.8 || (t >= 67.15 && t < 88.6) : n === 'mary' || n === 'joseph' ? t < 49.9 || t >= 99.0 : n === 'glory' ? t < 51.45 || (t >= 51.6 && t < 99.0) || t >= 102.0 : t >= 49.9 && t < 99 || t >= 102.0);

/** v3 (PLAN-V3 1): Mary's midnight mantle lifted ~25 % so it reads in the darker cave, the veil raised toward #EFE6D6. Material colour
 *  multipliers only (the GLB is untouched); the materials are cloned so nothing else shares the change */
function recolourMary(obj) {
  obj.traverse((o) => { if (!o.isMesh) return; const ms = [].concat(o.material).map((m) => {
    if (!m) return m; if (/mantle/i.test(m.name)) { m = m.clone(); m.color.multiplyScalar(1.25); }
    else if (/dress/i.test(m.name)) { m = m.clone(); m.color.multiply(new THREE.Color(0.7, 0.84, 1.0)); } // a soft blue gown: she reads as herself
    else if (/veil/i.test(m.name)) { m = m.clone(); m.color.multiply(new THREE.Color(1.1, 1.06, 0.98)); }
    return m; }); o.material = Array.isArray(o.material) ? ms : ms[0]; });
}

/** v3: the new mother's dress hangs on four hem bones (mary65b); they swing with the thighs so the knees stay inside when she sits */
function hemFollowsThighs(a) {
  if (a._hem === undefined) { const by = (n) => a.obj.getObjectByName(n); const H = [['HemFront', 1.05], ['HemLeft', 0.6], ['HemRight', 0.6]].map(([n, k]) => [by(n), k]).filter(([b]) => b); a._hem = H.length ? H.map(([b, k]) => ({ b, k, base: b.quaternion.clone() })) : null; }
  if (!a._hem) return;
  for (const h of a._hem) h.b.quaternion.copy(h.base);
  a.holder.updateMatrixWorld(true); const f = a.dir(0, 0, 1); let pitch = -9;
  for (const s of ['Left', 'Right']) { const k = a.pos(`${s}Leg`).sub(a.pos(`${s}UpLeg`)); pitch = Math.max(pitch, Math.atan2(k.dot(f), -k.y)); }
  if (a._legs === undefined) { a._legs = []; a.obj.traverse((o) => { if (o.isMesh && /leg57/i.test(o.name)) a._legs.push(o); }); }
  for (const m of a._legs) m.visible = pitch < 0.6; // seated: the shin covers are under the gown and only poke through it
  if (pitch < 0.05) return; const ax = a.dir(1, 0, 0);
  for (const h of a._hem) { const pq = h.b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); h.b.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax.clone().applyQuaternion(pq), -pitch * h.k)); }
  a.holder.updateMatrixWorld(true);
}

export class Silent66Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, set, lib, readJSON } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Silent66Stage();
    s.set = opts.set || (await import('./Silent66Set.js')).buildSilent66({ seats: SEATS }); s.group = new THREE.Group(); s.group.name = 'silent66'; s.group.add(s.set.group);
    s.ground = (x, z) => s.set.ground(x, z);
    s.actors = {};
    for (const [n, file, h, hr, build] of CAST) {
      // v3 (user): a new father, mother and baby, copies in episode-66-cast/k
      const a = new Person(await load(`episode-66-cast/${n === 'mary' || n === 'joseph' ? 'k' : 'j'}/${file}`), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82; a.eyeH = h * hr * 0.3;
      const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = Math.abs(R.LeftArm.x);
      const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
      a.obj.traverse((o) => { if (!o.isMesh) return; for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0;
        if (o.morphTargetDictionary || /_(head|neck|nose|Leftear|Rightear)$|Eye_|Brow|Cheek|Lash|mouth_/.test(o.name)) o.receiveShadow = false; }); // FACE-03
      if (n === 'mary') recolourMary(a.obj);
      measureBody(a); try { measureMore(a); } catch { /* a rig without robe chains */ } rigHands(a);
      s.actors[n] = a; s.group.add(a.holder);
    }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    s.body = buildBody({ actors: s.actors, lib, ground: s.ground, seats: SEATS });
    s.baby = new Silent66BabyK(await load('episode-66-cast/k/baby')); s.group.add(s.baby.group);
    s.animals = await Silent66Animals.create({ load, ground: s.ground }); s.group.add(s.animals.group);
    s.mouth = buildMouth();
    s.colour = buildColour(s); s.angels = buildAngels(s); // v3: accent colours (own group) and the other world, portals, halos, trails
    s.state = {}; s._base = new WeakMap();
    return s;
  }

  collision() { return { contacts: [] }; }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  camera(cam, shot, u, D) {
    this._shot = shot;
    const c = shot.camera?.toy || {};
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.6 + clamp(u / D) * 0.4;
    const to = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const from = to(c.from, c.to); const look = to(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  /** the song-time light of the set over the shot's own light: the key direction stays the shot's */
  lightAt(t, base = {}) {
    const L = this.set.lightingAt(t); const c = base.cine || {}; const keep = (n) => ({ ...L.cine[n], ...(c[n]?.pos ? { pos: c[n].pos } : {}) });
    return { ...base, cine: { ...c, ...L.cine, sun: keep('sun'), rim: keep('rim'), ...(c.bg ? { bg: c.bg } : {}) },
      grade: { ...(base.grade || {}), ...L.grade, exposure: L.grade.exposure * (1 - clamp(L.fade || 0)), bloom: L.bloom.strength, threshold: L.bloom.threshold } };
  }
  light(shot, t) { void t; return shot?.lighting || null; }

  /** a world point for a gaze or pointing target */
  resolver(t, camera) {
    const A = this.actors; const heads = {};
    return (tg) => {
      if (Array.isArray(tg)) return V(...tg);
      if (tg?.isVector3) return tg.clone();
      if (A[tg]) { heads[tg] ||= A[tg].headPoint(); return heads[tg].clone(); }
      switch (tg) {
        case 'camera': return camera ? camera.position.clone() : null;
        case 'baby': return this.baby.headPoint();
        case 'skyG': return V(12.0, 7.0, -19.0); // Glory's own 'heaven' look: up and toward the lens
        case 'sky': if (t > 63 && t < 69.2) return V(13.9, 7.5, -19.3); return t > 49.9 && t < 86 ? V(12.0, 9, -18.2) : V(6, 9, 3); // over the camp: up and toward the lenses, so faces stay seen
        case 'dawn': return V(8, 1.7, 0.6);
        case 'shelter': return t > 49.9 && t < 106 ? V(0, 1.2, 0) : V(-2, 0.8, 0);
        case 'lantern': return t < 3 ? V(-1.3, 1.07, -2.75) : t < 10.8 ? A.joseph.pos('Spine').addScaledVector(A.joseph.dir(0, 0, 1), 0.3).add(V(0, 0.1, 0)) : V(1.52, 1.09, -2.4);
        case 'basket': case 'gift': return t < 80.3 ? V(15.75, 3.1, -23.35) : A.ama.pos('Spine1').addScaledVector(A.ama.dir(0, 0, 1), 0.19);
        case 'lamb': return this.animals.lamb.group.position.clone().add(V(0, 0.25, 0));
        case 'donkey': return this.animals.donkey.headPoint();
        case 'doves': return this.animals.doves.birds[0].root.position.clone();
        default: return null;
      }
    };
  }

  /** the singer's mouth at t (only Glory, only on the sung lines) */
  mouthAt(t) { const w = this.mouth?.(t) ?? null; return w; }

  pose(t, camera) {
    const A = this.actors; const set = this.set;
    // 1 bodies (the breath rides on top)
    const kind = {}; this.state.kind = kind;
    for (const n of Object.keys(A)) { A[n].holder.visible = present(n, t); kind[n] = this.body.pose(n, t).kind; A[n]._seated = kind[n] === 'sit' || kind[n] === 'kneel'; }
    // v3: before 2.8 s the picture is the Cloud Garden (a separate place at y 300): the meadow world is switched off
    const home = t < 2.8; set.group.visible = !home; this.animals.group.visible = !home;
    for (const n of Object.keys(A)) {
      const a = A[n]; const rate = n === 'teo' ? 24 : n === 'ama' || n.startsWith('host') || n === 'glory' ? 20 : 14;
      const br = sin(2 * PI * t * rate / 60 + n.length * 1.7); const inh = n === 'glory' ? inhaleAt(t) : 0;
      const awe = (n === 'ama' || n === 'teo') ? win(t, 59.3, 62.0, 0.4, 1) + win(t, 113.6, 115.4, 0.4, 1) : 0;
      a.turn('Spine1', -(0.35 * br + 1.2 * inh) * PI / 180, 0, 0); a.turn('Spine2', -(0.3 * br + 0.8 * inh) * PI / 180, 0, 0);
      const lift = 0.004 * br + 0.008 * inh + 0.012 * awe; if (lift) for (const s of ['LeftShoulder', 'RightShoulder']) a.shift(s, 0, lift * 0.6, 0);
      a.holder.updateMatrixWorld(true);
    }
    reachBends(this, t);
    // 2 the animals and the baby's place (from Mary's body), then everyone's eyes and heads (no target may lag a frame)
    this.animals.pose(t);
    babyPlace(this, t);
    const resolve = this.resolver(t, camera);
    const look = {}; const expr = {};
    for (const n of Object.keys(A)) { if (!A[n].holder.visible) continue; expr[n] = exprAt(n, t); look[n] = applyGaze(A[n], n, t, expr[n], resolve); }
    // 3 hands: scheduled gestures, the cradle, the carried things
    const ctx = { actors: A, resolve, lambBack: () => this.animals.lamb.group.position.clone().add(V(0, 0.25, 0)), animals: this.animals, set, baby: this.baby };
    for (const n of Object.keys(A).sort((a, b) => (a === 'teo') - (b === 'teo'))) if (A[n].holder.visible) handsAt(n, { A: A[n], S: this.body.S[n], C: ctx }, t);
    cradle(ctx, t);
    this.state.work = propsAndWork(ctx, t);
    // 4 faces, wings
    const mouth = this.mouthAt(t); this.state.faces = {};
    for (const n of Object.keys(A)) {
      const a = A[n]; if (!a.holder.visible) continue;
      const F = faceOf(n, t, n === 'glory' ? mouth : null); const eyes = eyesAt(a, n, t, resolve);
      const open = WINGS[n] ? clamp(wingKeys(t, WINGS[n])) : 0;
      applyFace66(a, F, eyes, open); this.state.faces[n] = F;
      if (WINGS[n]) { let fl = 0; for (const c of FLUTTER[n] || []) if (t > c && t < c + 0.6) fl = sin((t - c) / 0.3 * 2 * PI) * sin(PI * (t - c) / 0.6);
        const air = this.body.airborne(n, t); if (air > 0) fl = fl * (1 - air) + air * beat(t + n.length * 0.05).flutter; // fast wingbeat in flight
        wingPose(a, open, { breath: sin(2 * PI * t / 3.4 + n.length), flutter: fl }); }
    }
    // the robes follow the thighs when sitting and walking
    for (const n of Object.keys(A)) if (A[n].holder.visible) { try { robeFollowsThighs(A[n]); } catch { /* no robe chains */ } hemFollowsThighs(A[n]); }
    // 5 the baby himself
    const S = babyState(t); S.t = t;
    const who = t > 114.6 && t < 119 ? 'teo' : t >= 119 && t < 140 ? (t > 130 && t < 134 ? 'ama' : 'teo') : 'mary';
    this.baby.group.visible = A.mary.holder.visible && t >= 2.8; // no baby without his mother (the camp scenes look down at the shelter)
    this.baby.set(S, S.eyes > 0.05 ? (t > 5.4 && t < 9.4 ? resolve('lantern') : A[who].headPoint()) : null); // v3 shot 2: he looks at the lantern light
    this.group.updateMatrixWorld(true);
    set.update(t, camera);
    this.colour.update(t, camera); this.angels.update(t, camera);
    if (this._shot) { // the shot's own light stays the base (kept aside, never stored on the shot)
      if (!this._base.has(this._shot)) this._base.set(this._shot, this._shot.lighting || {}); this._shot.lighting = this.angels.light(t, this.lightAt(t, this._base.get(this._shot))); }
    this.state.look = look;
  }
}
