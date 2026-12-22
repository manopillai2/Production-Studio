// Episode 67 "A Little Better Every Day": the stage (opt-in: setting.better67). One continuous performance on one set; the shots differ only in camera.
// Body motion from the shared motion package v2 (posture skills, contact hands); faces, gaze, hands, bunny, props and set in the Better67* modules.
// pose(t, camera) is a pure function of song time.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Person } from './Hill45Rig.js';
import { measureBody, measureMore, rigHands } from './Manger58Hands.js';
import { MotionLib } from './human/MotionLib.js';
import { environmentWhite } from './Bells6White.js';
import { buildBody, ALT_T, KIDS, WHO } from './Better67Lab.js';
import { faceOf, applyFace66, buildMouth, exprAt, singers } from './Better67Face.js';
import { applyGaze, eyesAt } from './Better67Gaze.js';
import { handsAt } from './Better67Hands.js';
import { Better67Bunny, LOOK as BLOOK } from './Better67Bunny.js';
import { buildLights, lightingAt, nightAt } from './Better67Lights.js';
import { SQ, BOARD, WASH } from './Better67Props.js';
import { DINE, BOARDC } from './Better67Layout.js';

const { max, min, sin, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;

/** name, model, height m, head share, build */
export const CAST = [['teo', 'j/teo63', 0.9, 0.4, 0.7], ['ama', 'j/ama63', 1.15, 0.35, 0.7], ['nico', 'j/nico63', 1.08, 0.36, 0.7]];
export const PJ = ['teoP', '../episode-64-cast/v3/teo64', 0.9, 0.4, 0.7]; // Teo in pyjamas (from the night scene)
export const MOM = ['mom', 'episode-65-cast/mama65', 1.58, 0.265, 0.9]; // Mom (the ep 65 mother model, same rig), added in v3
const SEATS = {};

function dress(a, h, hr, build) {
  a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82; a.eyeH = h * hr * 0.3;
  const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = Math.abs(R.LeftArm.x);
  const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
  a.obj.traverse((o) => { if (!o.isMesh) return; for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; if (o.morphTargetDictionary || /_(head|neck|nose|Leftear|Rightear)$|Eye_|Brow|Cheek|Lash|mouth_/.test(o.name)) o.receiveShadow = false; }); // FACE-03
  measureBody(a); try { measureMore(a); } catch { /* a rig without robe chains */ } rigHands(a);
}

export class Better67Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, set, lib, readJSON } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Better67Stage();
    s.set = opts.set || (await import('./Better67Set.js')).buildBetter67(); s.group = new THREE.Group(); s.group.name = 'better67'; s.group.add(s.set.group);
    s.ground = (x, z) => s.set.ground(x, z); s.P = s.set.P;
    s.actors = {}; s.day = {}; s.alt = {};
    for (const [n, file, h, hr, b] of CAST) { const a = new Person(await load(`episode-67-cast/${file}`), n); dress(a, h, hr, b); s.day[n] = a; s.actors[n] = a; s.group.add(a.holder); }
    try { const [n, file, h, hr, b] = PJ; const a = new Person(await load(file.startsWith('../') ? file.slice(3) : `episode-67-cast/${file}`), 'teo'); dress(a, h, hr, b); s.alt.teo = a; s.group.add(a.holder); a.holder.visible = false; } catch (e) { s.pjFallback = String(e.message || e); s.alt = {}; }
    try { const [n, file, h, hr, b] = MOM; const a = new Person(await load(file), n); dress(a, h, hr, b); a.holder.visible = false; s.mom = a; s.actors.mom = a; s.group.add(a.holder); } catch (e) { s.momFallback = String(e.message || e); s.mom = null; delete s.actors.mom; }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    s.body = buildBody({ actors: s.day, lib, ground: s.ground, alt: s.alt, mom: s.mom });
    s.bunny = await Better67Bunny.create(load); s.group.add(s.bunny.group);
    s.lights = buildLights(s.group);
    s.mouth = buildMouth(); s.state = {}; s._base = new WeakMap(); s._P0 = null;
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
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.06; cam.far = 1400; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }
  lightAt(t, base = {}) {
    const L = lightingAt(t); const c = base.cine || {}; const keep = (n) => ({ ...L.cine[n], ...(c[n]?.pos ? { pos: c[n].pos } : {}) });
    return { ...base, cine: { ...c, ...L.cine, sun: keep('sun'), rim: keep('rim'), ...(c.bg ? { bg: c.bg } : {}) }, grade: { ...(base.grade || {}), ...L.grade }, bloom: L.bloom };
  }
  light(shot) { return shot?.lighting || null; }

  /** a world point for a gaze or pointing target */
  resolver(t, camera) {
    const A = this.actors; const P = this.P; const heads = {};
    return (tg, who) => {
      if (Array.isArray(tg)) return V(...tg);
      if (tg?.isVector3) return tg.clone();
      if (A[tg]) { heads[tg] ||= A[tg].headPoint(); return heads[tg].clone(); }
      if (typeof tg === 'string' && /^star\d$/.test(tg)) return SQ(+tg[4] - 1).add(V(0, 0.12, 0.25));
      switch (tg) {
        case 'camera': return camera ? camera.position.clone() : null;
        case 'mirror': return who ? V(who.pos('Head').x, 1.25, -3.3) : null;
        case 'handStar': return A.teo.pos(t > 46.5 ? 'LeftHand' : 'RightHand').add(V(0, 0.05, 0));
        case 'board': return BOARDC();
        case 'bigstar': return V(BOARD.cx, BOARD.y1 + 0.42, BOARD.z + 0.2);
        case 'bunny': return this.bunny.headPoint();
        case 'ball': return P.ballS.position.clone();
        case 'ballB': return P.ballB.position.clone();
        case 'water': case 'basin': return V(who && who.pos('Hips').x > 0 ? WASH.x : -8.45, 0.62, who && who.pos('Hips').x > 0 ? WASH.z : -3.1);
        case 'moon': return V(-13.7, 2.3, -6.0);
        case 'window': return V(-13.7, 1.7, -3.3);
        case 'sky': return V(7.5, 8.0, 2.0);
        case 'oak': return V(12, 3.2, -4);
        case 'treetop': return V(12, 7.5, -4);
        case 'sapling': return V(9.2, 1.0, -2.4);
        case 'blossom': return P.anchors.blossom.clone();
        case 'finger': return P.anchors.finger ? P.anchors.finger.clone() : null;
        case 'toybox': return V(-0.3, 0.4, 1.5);
        case 'toes': return who ? who.pos('LeftFoot').add(V(0.05, 0, 0.05)) : null;
        case 'teddy': return P.teddy.position.clone().add(V(0, 0.15, 0));
        case 'apple': return V(who ? who.pos('Hips').x : DINE.kx.teo, DINE.top + 0.05, DINE.plateZ);
        case 'cup': return V((who ? who.pos('Hips').x : DINE.kx.teo) + 0.27, DINE.top + 0.1, DINE.plateZ);
        case 'mess': case 'blocks': return V(-0.3, 0.1, 1.2);
        case 'bird': return P.birds[2].position.clone();
        default: return null;
      }
    };
  }

  pose(t, camera) {
    const A = this.actors; const set = this.set; const P = this.P;
    // 1 who is Teo now: the day clothes, or the pyjamas from the night scene
    const pj = this.alt.teo && t >= ALT_T; A.teo = pj ? this.alt.teo : this.day.teo; this.day.teo.holder.visible = !pj; if (this.alt.teo) this.alt.teo.holder.visible = !!pj;
    const kind = {}; this.state.kind = kind;
    for (const n of KIDS) { A[n]._seated = false; const a = this.body.pose(n, t); kind[n] = a.kind; A[n]._seated = a.kind === 'sit'; A[n].holder.visible = true; }
    if (pj) this.day.teo.holder.visible = false; else if (this.alt.teo) this.alt.teo.holder.visible = false;
    const momOn = !!(this.mom && this.body.pose('mom', t)); if (this.mom) this.mom.holder.visible = momOn;
    const WH = momOn ? WHO : KIDS;
    for (const n of KIDS) { const a = A[n]; const br = sin(2 * PI * t * (n === 'teo' ? 24 : 20) / 60 + n.length * 1.7); a.turn('Spine1', -0.35 * br * PI / 180, 0, 0); a.turn('Spine2', -0.3 * br * PI / 180, 0, 0); a.holder.updateMatrixWorld(true); }
    // 2 the bunny (before the gaze: they look at it)
    const bl = (() => { let k = BLOOK[0]; for (const q of BLOOK) if (t >= q[0]) k = q; return k; })();
    const tgt = bl[1] ? (bl[1] === 'teo' ? A.teo.headPoint() : bl[1] === 'star' ? A.teo.pos('RightHand') : bl[1] === 'ball' ? P.ballS.position.clone() : null) : null;
    this.bunny.pose(t, { ground: this.ground, support: this.ground, look: tgt ? { p: tgt, w: bl[2] } : null, echo: [], hand: null });
    this.bunny.group.visible = true;
    const resolve = this.resolver(t, camera);
    const look = {}; const expr = {};
    for (const n of WH) { expr[n] = exprAt(n, t); look[n] = applyGaze(A[n], n, t, expr[n], resolve); }
    // 3 hands
    const ctx = { actors: A, resolve, C: null, P, bunnyBack: () => this.bunny.backPoint() };
    for (const n of WH.slice().sort((a, b) => (a === 'teo') - (b === 'teo'))) { const S = n === 'teo' && pj ? this.body.S.teoP : this.body.S[n]; const c = { A: A[n], S, C: { ...ctx, resolve, actors: A, P, bunnyBack: ctx.bunnyBack } }; handsAt(n, c, t); }
    // 4 faces
    const mouth = this.mouth(t) ?? null; const sing = singers(t); this.state.faces = {};
    for (const n of WH) { const a = A[n]; const F = faceOf(n, t, mouth && sing.includes(n) && n !== 'mom' ? mouth : null); const eyes = eyesAt(a, n, t, resolve); applyFace66(a, F, eyes, 0); this.state.faces[n] = F; }
    this.group.updateMatrixWorld(true);
    // 5 held things, props, set, lights
    const handOf = (kid, side) => { const a = A[kid]; if (!a) return null; a.holder.updateMatrixWorld(true); const h = a.pos(`${side}Hand`); const f = a.pos(`${side}Hand`).sub(a.pos(`${side}ForeArm`)).normalize(); return h.addScaledVector(f, 0.035); };
    P.carry(t, handOf); set.update(t, camera, this._shot?.setting?.better67v); this.lights.update(t);
    if (this._shot) { if (!this._base.has(this._shot)) this._base.set(this._shot, this._shot.lighting || {}); this._shot.lighting = this.lightAt(t, this._base.get(this._shot)); }
    this.state.look = look; this.state.night = nightAt(t);
  }
}
