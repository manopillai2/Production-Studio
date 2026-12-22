// Episode 67 "Five Little Stars": the stage (opt-in: setting.stars67). One continuous performance on one set (the star hill); the shots differ only in camera.
// Body motion from the shared motion package v2 (posture skill, contact hands); faces, gaze, hands in the Stars67* modules (forks of the ep 67 sibling modules, never edited here).
// pose(t, camera) is a pure function of song time.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Person } from './Hill45Rig.js';
import { measureBody, measureMore, rigHands } from './Manger58Hands.js';
import { MotionLib } from './human/MotionLib.js';
import { environmentWhite } from './Bells6White.js';
import { buildBody, KIDS } from './Stars67Lab.js';
import { faceOf, applyFace66, buildMouth, exprAt, singers } from './Stars67Face.js';
import { applyGaze, eyesAt } from './Stars67Gaze.js';
import { handsAt } from './Stars67Hands.js';
import { buildStars67, lightingAt, SKY_CENTRE, STAR_X, STAR_Y, ARCH } from './Stars67Set.js';

const { max, min, sin, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };

/** name, model, height m, head share, build (the ep 63 children: Teo the toddler, Ama and Nico the older children) */
export const CAST = [['teo', 'episode-67-stars-cast/teo63', 0.9, 0.4, 0.7], ['ama', 'episode-67-stars-cast/ama63', 1.15, 0.35, 0.7], ['nico', 'episode-67-stars-cast/nico63', 1.08, 0.36, 0.7]];
export const BLOCKS = { show: [140.9, 149.96] }; // the two toy blocks of the sharing verse

function dress(a, h, hr, build) {
  a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82; a.eyeH = h * hr * 0.3;
  const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = Math.abs(R.LeftArm.x);
  const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
  a.obj.traverse((o) => { if (!o.isMesh) return; for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; if (o.morphTargetDictionary || /_(head|neck|nose|Leftear|Rightear)$|Eye_|Brow|Cheek|Lash|mouth_/.test(o.name)) o.receiveShadow = false; }); // FACE-03
  measureBody(a); try { measureMore(a); } catch { /* a rig without robe chains */ } rigHands(a);
}

export class Stars67Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, set, lib, readJSON } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Stars67Stage();
    s.set = opts.set || buildStars67(); s.group = new THREE.Group(); s.group.name = 'stars67'; s.group.add(s.set.group);
    s.ground = (x, z) => s.set.ground(x, z);
    s.actors = {};
    for (const [n, file, h, hr, b] of CAST) { const a = new Person(await load(file), n); dress(a, h, hr, b); s.actors[n] = a; s.group.add(a.holder); }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    s.body = buildBody({ actors: s.actors, lib, ground: s.ground });
    // the two toy blocks (sharing verse): small coloured cubes with a star on top
    const mk = (c) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); m.castShadow = true; g.add(m); g.visible = false; s.group.add(g); return g; };
    s.blockA = mk('#FF9EC4'); s.blockB = mk('#9CCBFF');
    s.mouth = buildMouth(); s.state = {}; s._base = new WeakMap();
    return s;
  }

  collision() { return { contacts: [] }; }
  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  camera(cam, shot, u, D) {
    this._shot = shot; const c = shot.camera?.toy || {};
    const k0 = clamp(u / D); const k = c.linear ? k0 : (k0 ** 2 * (3 - 2 * k0)) * 0.6 + k0 * 0.4;
    const to = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const from = to(c.from, c.to); const look = to(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.06; cam.far = 1600; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }
  lightAt(t, base = {}) {
    const L = lightingAt(t); const c = base.cine || {}; const keep = (n) => ({ ...L.cine[n], ...(c[n]?.pos ? { pos: c[n].pos } : {}) });
    return { ...base, cine: { ...c, ...L.cine, sun: keep('sun'), rim: keep('rim'), ...(c.bg ? { bg: L.cine.bg } : {}) }, grade: { ...(base.grade || {}), ...L.grade, bloom: L.bloom.strength, threshold: L.bloom.threshold } };
  }
  light(shot) { return shot?.lighting || null; }

  /** a world point for a gaze or pointing target */
  resolver(t, camera) {
    const A = this.actors; const heads = {};
    return (tg) => {
      if (Array.isArray(tg)) return V(...tg);
      if (tg?.isVector3) return tg.clone();
      if (A[tg]) { heads[tg] ||= A[tg].headPoint(); return heads[tg].clone(); }
      if (typeof tg === 'string' && /^star[1-5]$/.test(tg)) return this.set.starPos(+tg[4] - 1, t).clone();
      switch (tg) {
        case 'camera': return camera ? camera.position.clone() : null;
        case 'stars': return V((STAR_X[0] + STAR_X[4]) / 2, STAR_Y, ARCH.z);
        case 'sky': return V(...SKY_CENTRE);
        case 'block': return this.blockA.position.clone();
        default: return null;
      }
    };
  }

  handover() { const A = this.actors; const p = A.teo.pos('Spine2').lerp(A.ama.pos('Spine2'), 0.5); p.y -= 0.03; p.z += 0.14; return p; }

  pose(t, camera) {
    const A = this.actors; const set = this.set;
    const kind = {}; this.state.kind = kind;
    for (const n of KIDS) { A[n]._seated = false; const a = this.body.pose(n, t); kind[n] = a.kind; A[n].holder.visible = true; }
    for (const n of KIDS) { const a = A[n]; const br = sin(2 * PI * t * (n === 'teo' ? 24 : 20) / 60 + n.length * 1.7); a.turn('Spine1', -0.35 * br * PI / 180, 0, 0); a.turn('Spine2', -0.3 * br * PI / 180, 0, 0); a.holder.updateMatrixWorld(true); }
    set.update(t, camera); // the stars first: the children look at and point to their current places
    const resolve = this.resolver(t, camera);
    const look = {}; const expr = {};
    for (const n of KIDS) { expr[n] = exprAt(n, t); look[n] = applyGaze(A[n], n, t, expr[n], resolve); }
    // hands
    const C = { resolve, actors: A, handover: () => this.handover() };
    for (const n of KIDS.slice().sort((a, b) => (a === 'teo') - (b === 'teo'))) handsAt(n, { A: A[n], S: this.body.S[n], C }, t);
    // faces
    const mouth = this.mouth(t) ?? null; const sing = singers(t); this.state.faces = {};
    for (const n of KIDS) { const a = A[n]; const F = faceOf(n, t, mouth && sing.includes(n) ? mouth : null); const eyes = eyesAt(a, n, t, resolve); applyFace66(a, F, eyes, 0); this.state.faces[n] = F; }
    this.group.updateMatrixWorld(true);
    // the blocks: both in Teo's hands, then the right-hand one goes to Ama's left palm (MOVE-14: both hands drive it, the block follows the palm in the same frame)
    const palm = (kid, side) => { const a = A[kid]; a.holder.updateMatrixWorld(true); const h = a.pos(`${side}Hand`); const f = h.clone().sub(a.pos(`${side}ForeArm`)).normalize(); return h.addScaledVector(f, 0.035).add(V(0, 0.05, 0)); };
    const on = t >= BLOCKS.show[0] && t < BLOCKS.show[1]; this.blockA.visible = this.blockB.visible = on;
    if (on) { this.blockB.position.copy(palm('teo', 'Left')); const give = mj((t - 146.1) / 0.7); this.blockA.position.copy(palm('teo', 'Right').lerp(palm('ama', 'Left'), give)); this.blockA.rotation.y = 0.4 * give; }
    if (this._shot) { if (!this._base.has(this._shot)) this._base.set(this._shot, this._shot.lighting || {}); this._shot.lighting = this.lightAt(t, this._base.get(this._shot)); }
    this.state.look = look;
  }
}
