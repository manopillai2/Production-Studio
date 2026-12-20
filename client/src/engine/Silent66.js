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
import { Silent66Baby, babyState } from './Silent66Baby.js';
import { Silent66Animals } from './Silent66Animals.js';
import { wingKeys, wingPose } from './motion/v2/skills/wings66.js';

const { max, min, sin, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, i = 0.4, o = 0.5) => mj((t - a) / i) * (1 - mj((t - b) / o));

/** name, model, height m, head share, robe build */
export const CAST = [
  ['glory', 'glory', 1.25, 0.33, 0.7], ['mary', 'mary', 1.5, 0.255, 0.9], ['joseph', 'joseph', 1.66, 0.245, 0.9], ['ama', 'ama', 1.15, 0.35, 0.7], ['teo', 'teo', 0.9, 0.4, 0.7], ['grandpa', 'grandpa', 1.55, 0.27, 0.9],
  ['hostA', 'hostA', 1.18, 0.34, 0.6], ['hostB', 'hostB', 1.10, 0.35, 0.6], ['hostC', 'hostC', 1.14, 0.34, 0.6], ['hostD', 'hostD', 1.05, 0.36, 0.6],
];
/** measured seat tops (chars/CAST.md): Mary's bench, Glory's stool and stone, Joseph's ledge */
export const SEATS = { MB: 0.261, GS: 0.169, JL: 0.288, SS: 0.169 };

/** Glory's wings [at, open, seconds]; the hosts open in a 0.2 s ripple on "hallelujah" */
const WINGS = {
  glory: [[59.3, 1, 1.3], [84.6, 0, 1.4], [135.4, 1, 1.6], [143.4, 0, 1.8]],
  ...Object.fromEntries(['A', 'B', 'C', 'D'].map((k, i) => [`host${k}`, [[73.02 + 0.2 * i, 1, 0.9], [84.0 + 0.2 * i, 0, 1.4]]])),
};
const FLUTTER = { glory: [62.9, 133.86], hostA: [74.4], hostB: [74.6], hostC: [74.8], hostD: [75.0] };
/** who is on screen at all (hidden outside their part of the story) */
const present = (n, t) => (n.startsWith('host') ? t > 67.6 && t < 90.6 : n === 'mary' || n === 'joseph' ? t < 49.9 || t >= 99.0 : n === 'glory' ? t < 51.45 || (t >= 51.6 && t < 99.0) || t >= 103.0 : t >= 49.9 && t < 99 || t >= 103.0);

export class Silent66Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, set, lib, readJSON } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Silent66Stage();
    s.set = opts.set || (await import('./Silent66Set.js')).buildSilent66({ seats: SEATS }); s.group = new THREE.Group(); s.group.name = 'silent66'; s.group.add(s.set.group);
    s.ground = (x, z) => s.set.ground(x, z);
    s.actors = {};
    for (const [n, file, h, hr, build] of CAST) {
      const a = new Person(await load(`episode-66-cast/j/${file}`), n);
      a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82; a.eyeH = h * hr * 0.3;
      const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = Math.abs(R.LeftArm.x);
      const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
      a.obj.traverse((o) => { if (o.isMesh) for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; });
      measureBody(a); try { measureMore(a); } catch { /* a rig without robe chains */ } rigHands(a);
      s.actors[n] = a; s.group.add(a.holder);
    }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    s.body = buildBody({ actors: s.actors, lib, ground: s.ground, seats: SEATS });
    s.baby = new Silent66Baby(await load('episode-66-cast/j/baby')); s.group.add(s.baby.group);
    s.animals = await Silent66Animals.create({ load, ground: s.ground }); s.group.add(s.animals.group);
    s.mouth = buildMouth();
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
        case 'sky': return t > 49.9 && t < 86 ? V(12.0, 9, -18.2) : V(6, 9, 3); // over the camp: up and toward the lenses, so faces stay seen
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
    for (const n of Object.keys(A)) { A[n].holder.visible = present(n, t); kind[n] = this.body.pose(n, t).kind; }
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
      if (WINGS[n]) { let fl = 0; for (const c of FLUTTER[n] || []) if (t > c && t < c + 0.6) fl = sin((t - c) / 0.3 * 2 * PI) * sin(PI * (t - c) / 0.6); wingPose(a, open, { breath: sin(2 * PI * t / 3.4 + n.length), flutter: fl }); }
    }
    // the robes follow the thighs when sitting and walking
    for (const n of Object.keys(A)) if (A[n].holder.visible) { try { robeFollowsThighs(A[n]); } catch { /* no robe chains */ } }
    // 5 the baby himself
    const S = babyState(t); S.t = t;
    const who = t > 114.6 && t < 119 ? 'teo' : t >= 119 && t < 140 ? (t > 130 && t < 134 ? 'ama' : 'teo') : 'mary';
    this.baby.group.visible = A.mary.holder.visible; // no baby without his mother (the camp scenes look down at the shelter)
    this.baby.set(S, S.eyes > 0.05 ? A[who].headPoint() : null);
    this.group.updateMatrixWorld(true);
    set.update(t, camera);
    if (this._shot) { // the shot's own light stays the base (kept aside, never stored on the shot)
      if (!this._base.has(this._shot)) this._base.set(this._shot, this._shot.lighting || {}); this._shot.lighting = this.lightAt(t, this._base.get(this._shot)); }
    this.state.look = look;
  }
}
