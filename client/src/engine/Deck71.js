// Episode 71 "Deck the Halls (New Year Edition)": the stage (opt-in: setting.deck71). One continuous performance on one set (great hall, porch, Sunrise Green); shots differ only in camera.
// Body motion from the shared motion package v2; modules Deck71*. pose(t, camera) is a pure function of song time.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Person } from './Hill45Rig.js';
import { measureBody, measureMore, rigHands } from './Manger58Hands.js';
import { MotionLib } from './human/MotionLib.js';
import { environmentWhite } from './Bells6White.js';
import { Animal62, FARM_SPECIES } from './Farm62Animal.js';
import { poseDog, Path62 } from './Farm62Animals.js';
import { buildBody, WHO, mj, pulse } from './Deck71Lab.js';
import { faceOf, applyFace66, buildMouth, exprAt, singers } from './Deck71Face.js';
import { applyGaze, eyesAt } from './Deck71Gaze.js';
import { handsAt } from './Deck71Hands.js';
import { buildDeck71 } from './Deck71Set.js';
import { buildProps } from './Deck71Props.js';
import { buildLights, lightingAt } from './Deck71Lights.js';
import { CLOCK, PEGS, HARP, STOOL } from './Deck71Layout.js';
import { DOG2, dogCue, approved } from './Deck71Score.js';
import { buildExtras } from './Deck71Extras.js';
import { preloadWorld, Folk } from './Deck71World.js'; import { snowY } from './Deck71Set.js'; import { GOLD } from './Deck71Rich.js';

const { max, min, sin, PI } = Math; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const clamp = (x, a = 0, b = 1) => max(a, min(b, x)); const lerp = (a, b, k) => a + (b - a) * k;
/** name, height m, head share, build */
export const CAST = [['wren', 1.15, 0.35, 0.7], ['otto', 1.05, 0.36, 0.8], ['posy', 0.9, 0.4, 0.8], ['gus', 1.55, 0.28, 0.95]];
function dress(a, h, hr, build) {
  a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82; a.eyeH = h * hr * 0.3;
  const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = Math.abs(R.LeftArm.x);
  const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
  a.obj.traverse((o) => { if (!o.isMesh) return; for (const mm of [].concat(o.material)) if (mm) { const au = /gold/i.test(mm.name); mm.metalness = au ? 0.62 : 0; if (au) { mm.roughness = 0.27; mm.emissive?.set('#5a3a08'); mm.emissiveIntensity = 0.28; } } if (o.morphTargetDictionary || /_(head|neck|nose|Leftear|Rightear)$|Eye_|Brow|Cheek|Lash|mouth_/.test(o.name)) o.receiveShadow = false; }); // FACE-03
  measureBody(a); try { measureMore(a); } catch { /* no robe chains */ } rigHands(a);
}
FARM_SPECIES.pup71 = { file: 'episode-71-cast/v2/pup71', nat: 0.46, H: 0.46, stride: 3.0, lift: 0.24, trotLift: 0.2, v0: 0.5, dv: 0.5, r: 0.093, dipN: 0.5, dipH: 0.3, bpm: 24, dog: true }; // own copy of the ep 70 puppy build: short slim legs, toes, smooth coat
/** the puppy: [from, to, start [x, z, deg], legs, faces]; sit windows; who it watches */
const DOG = [[-2, 6.5, [0.86, -7.75, 0], [[-1.2, 2.5, [[0.95, -6.6], [1.35, -5.15]]]], [[2.5, -20]]], [6.5, 14, [-2.72, -4.75, 12], [], []], [14, 80, [-3.75, -3.45, 50], [], []], [80, 93, [-0.32, -3.45, -28], [], []], [93, 104, [-2.06, -4.05, 5], [], []], [104, 116, [-0.1, -8.35, 178], [], []],
  [116, 160, [0.30, -9.7, 180], [[116.6, 121.4, [[0.28, -10.9], [0.32, -12.0]]]], [[121.4, 176]]]];
const SIT = [[7, 14], [14, 80], [80, 93], [93, 99.6], [104, 116], [121.8, 160]];
class Pup {
  static async create(load) { const s = new Pup(); s.A = await Animal62.create('dog', load, { name: 'pup71', species: 'pup71' }); s.group = s.A.holder; s.A.holder.traverse((o) => { if (/^collar\d*$/i.test(o.name)) o.visible = true; }); const mk = (L) => L.map(([a, b, st, legs, faces]) => [a, b, new Path62(st, legs.map(([x, y, p]) => [x - a + 0.001, y - a, p, { ease: 'trap' }]), faces.map(([t, d]) => [t - a, d]), { end: b - a + 1, turnRate: 4 })]); s.paths = mk(DOG); s.paths2 = mk(DOG2); return s; }
  headPoint() { return (this.A.headPoint?.isVector3 ? this.A.headPoint.clone() : this.group.position.clone().add(V(0, 0.4, 0))); }
  pose(t, floor0, look) { if (!approved(t) && t < 122.38) return this.pose2(t, floor0, look, this.paths2); if (t >= 122.38 && !approved(t)) return this.pose2(t, floor0, look, this.paths); const floor = floor0; this.A.setState({ roll: 0, lift: 0, jaw: 0, toss: 0 }); const [a, , p] = this.paths.find((q) => t >= q[0] && t < q[1]) || this.paths.at(-1); const q = p.at(max(0, t - a)); let sit = 0; for (const [x, y] of SIT) if (t >= x && t < y) sit = max(sit, mj((t - x + (x === 121.8 ? 0 : 1)) / 0.7)) ; if (t < 99.7) sit *= 1 - mj((t - 99.25) / 0.36); const happy = t > 93.8 && t < 104 ? 1 : 0.7;
    // Animal62 asks for the ground under each lifted foot without a z; on ground(x, z) that gave NaN and all four lower legs vanished (R4). Answer those calls, one per leg in order, under that leg.
    let i = 0; const k = this.A.k, c = Math.cos(q.heading), sn = sin(q.heading), L = this.A.q.legs; const ground = (x, z) => { if (Number.isFinite(x) && Number.isFinite(z)) return floor(x, z); const h = L[i++ % 4].home; return floor(q.x + (h.x * c + h.z * sn) * k, q.z + (-h.x * sn + h.z * c) * k); };
    poseDog(this.A, { ...q, look, lookW: look ? 0.8 : 0, sit, wag: happy, bound: pulse(t, -1.2, 2.2, 0.3) * 0.9, hop: -0.033 * sit + 0.05 * max(0, sin((t - 99.67) * PI * 2.2)) * pulse(t, 99.67, 101.5, 0.2) }, t, ground, 0.46, 4); }
}

Pup.prototype.pose2 = function pose2(t, floor0, look, paths) { const [a, , p] = paths.find((q) => t >= q[0] && t < q[1]) || paths.at(-1); const q = p.at(max(0, t - a)), c0 = dogCue(t); const floor = c0.seat ? () => 0.135 : floor0; let i = 0; const k = this.A.k, c = Math.cos(q.heading + c0.spin), sn = sin(q.heading + c0.spin), L = this.A.q.legs;
  const ground = (x, z) => { if (Number.isFinite(x) && Number.isFinite(z)) return floor(x, z); const h = L[i++ % 4].home; return floor(q.x + (h.x * c + h.z * sn) * k, q.z + (-h.x * sn + h.z * c) * k); };
  this.A.setState({ roll: c0.roll, lift: c0.howl * 1.6, jaw: c0.howl * 0.8 }); const lk = c0.howl > 0.3 || c0.roll > 0.1 ? null : look; const head = q.heading + 0.0;
  poseDog(this.A, { ...q, heading: head, spin: c0.spin, look: lk, lookW: lk ? 0.8 : 0, sit: c0.sit * (1 - c0.roll), lie: c0.lie, bow: c0.bow, shake: c0.shake, sniff: c0.sniff, bark: c0.howl * 0.7, wag: c0.howl ? 0.4 : 0.85, bound: c0.bound * 0.9, hop: -0.033 * c0.sit + c0.hop }, t, ground, 0.46, 4);
  if (Math.abs(c0.tilt) > 0.01) { const b = this.A.q.bones.Head; if (b) { b.rotateZ(0.32 * c0.tilt); b.updateMatrixWorld(true); } } };

export class Deck71Stage {
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene)); const s = new Deck71Stage();
    await preloadWorld(); s.set = buildDeck71(); s.group = new THREE.Group(); s.group.name = 'deck71'; s.group.add(s.set.group); s.ground = s.set.ground; s.actors = {};
    for (const [n, h, hr, b] of CAST) { const a = new Person(await load(`episode-71-cast/v2/j/${n}`), n); dress(a, h, hr, b); s.actors[n] = a; s.group.add(a.holder); }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    s.P = buildProps(s.group, s.actors); s.body = buildBody({ actors: s.actors, lib, ground: s.ground }); s.pup = await Pup.create(load); s.group.add(s.pup.group);
    s.folk = await Folk.create(s.group, load, lib, snowY, dress, GOLD); s.X = buildExtras(s.group, s.P, s.actors, s.ground); s.lights = buildLights(s.group); s.mouth = buildMouth(); s.state = {}; s._base = new WeakMap(); return s;
  }
  collision() { return { contacts: [] }; }
  environment(pmrem) { this.envMap = environmentWhite(pmrem); }
  camera(cam, shot, u, D) {
    this._shot = shot; const c = shot.camera?.toy || {}; const k0 = clamp(u / D); const k = c.linear ? k0 : (k0 ** 2 * (3 - 2 * k0)) * 0.6 + k0 * 0.4;
    const to = (a, b) => V(...a).lerp(V(...(b || a)), k); const from = to(c.from, c.to), look = to(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look); cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.06; cam.far = 1400; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return { look, d: from.distanceTo(look) };
  }
  light(shot) { return shot?.lighting || null; }
  resolver(t, camera) {
    const A = this.actors, P = this.P; const heads = {}; return (tg) => { if (Array.isArray(tg)) return V(...tg); if (tg?.isVector3) return tg.clone(); if (A[tg]) { heads[tg] ||= A[tg].headPoint(); return heads[tg].clone(); }
      switch (tg) { case 'camera': return camera ? camera.position.clone() : null; case 'puppy': return this.pup.headPoint(); case 'holly': return P.garland.curve ? P.garland.pointAt(0.15) : null; case 'pegW': return V(...PEGS[0]); case 'pegO': return V(...PEGS[3]); case 'clock': return V(CLOCK.x, CLOCK.y, CLOCK.z); case 'bell': return P.bell.position.clone(); case 'strings': case 'harp': return V(...HARP.c); case 'card': return V(1.42, 0.78, -6.42); case 'book': return V(1.42, 0.68, -6.40); case 'knob': return P.knob.getWorldPosition(V()); case 'fire': return V(-2.2, 0.35, -6.45); case 'chest': return V(STOOL.x, STOOL.top + 0.15, STOOL.z); case 'window': return V(2.6, 1.25, -7); case 'cue': return V(-1.9, 2.0, -1.4); default: return null; } };
  }
  pose(t, camera) {
    const A = this.actors, P = this.P;
    for (const n of WHO) { const a = A[n]; a._seated = false; const k = this.body.pose(n, t); a._seated = k.kind === 'sit'; const br = sin(2 * PI * t * (n === 'gus' ? 16 : n === 'posy' ? 24 : 20) / 60 + n.length * 1.7 + n.charCodeAt(0)); a.turn('Spine1', -0.35 * br * PI / 180, 0, 0); a.turn('Spine2', -0.3 * br * PI / 180, 0, 0); a.holder.updateMatrixWorld(true); }
    if (t >= 6.4) P.garlandPlace(t); else if (!P.garland.curve) P.garlandPlace(7);
    const resolve = this.resolver(t, camera); const at = !approved(t) ? (t < 8.3 ? A.wren : t < 17.44 ? A.posy : t < 24 ? A.posy : t < 28.7 ? null : t < 30.7 ? A.posy : t < 44.2 ? null : t < 46.6 ? { headPoint: () => V(3.2, 0.9, -12) } : t < 58.4 ? A.gus : t < 78.8 ? null : t < 94 ? A.posy : t < 103 ? null : t < 105.04 ? { headPoint: () => V(3.2, 0.9, -12) } : null) : t < 6.5 ? A.wren : t < 14 ? A.posy : t < 80 ? A.gus : t < 104 ? A.posy : null; this.pup.pose(t, this.ground, at ? at.headPoint() : camera ? camera.position.clone() : null);
    const look = {}; for (const n of WHO) look[n] = applyGaze(A[n], n, t, exprAt(n, t), resolve);
    for (const n of WHO) handsAt(n, { rest: this.body.standing(n, t), A: A[n], actors: A, P, resolve, pup: () => { const H = this.pup.group, f = V(0, 0, 1).applyQuaternion(H.quaternion); return { p: this.pup.A.pos('Hips').lerp(this.pup.A.pos('Chest'), 0.55).add(V(0, 0.085, 0)), f }; } }, t);
    if (t < 6.4) P.garlandCarry(t);
    const mouth = this.mouth(t) ?? null, sing = singers(t); this.state.faces = {}; for (const n of WHO) { const F = faceOf(n, t, mouth && sing.includes(n) ? mouth : null); applyFace66(A[n], F, eyesAt(A[n], n, t, resolve), 0); this.state.faces[n] = F; }
    this.group.updateMatrixWorld(true); P.update(t, this); this.X.update(t); this.folk.update(t); this.set.update(t, camera); this.lights.update(t);
    if (this._shot) { if (!this._base.has(this._shot)) this._base.set(this._shot, this._shot.lighting || {}); const base = this._base.get(this._shot), L = lightingAt(t, !camera || camera.position.z > -7.1); this._shot.lighting = { ...base, cine: { ...(base.cine || {}), ...L.cine }, grade: { ...(base.grade || {}), ...L.grade }, bloom: L.bloom }; }
    this.state.look = look;
  }
}
