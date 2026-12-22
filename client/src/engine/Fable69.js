// Episode 67 "A Little Better Every Day": the stage (opt-in: setting.fable69). One continuous performance on one set; the shots differ only in camera.
// Body motion from the shared motion package v2 (posture skills, contact hands); faces, gaze, hands, bunny, props and set in the Fable69* modules.
// pose(t, camera) is a pure function of song time.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Person } from './Hill45Rig.js';
import { measureBody, measureMore, rigHands } from './Manger58Hands.js';
import { MotionLib } from './human/MotionLib.js';
import { environmentWhite } from './Bells6White.js';
import { buildBody, ALT_T, ALT_END, KIDS, WHO } from './Fable69Lab.js';
import { faceOf, applyFace66, buildMouth, exprAt, singers } from './Fable69Face.js';
import { applyGaze, eyesAt } from './Fable69Gaze.js';
import { handsAt, hugFrame, lipsOf } from './Fable69Hands.js';
import { Fable69Bunny, LOOK as BLOOK } from './Fable69Bunny.js';
import { buildLights, lightingAt, nightAt } from './Fable69Lights.js';
import { WASH, BUNT } from './Fable69Props.js';
import { DINE, FB, FDOOR, OAK, SAPLING, PLAY } from './Fable69Layout.js';

const { max, min, sin, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;

/** name, model, height m, head share, build */
export const CAST = [['teo', 'j/teo63', 0.9, 0.4, 0.7], ['ama', 'j/ama63', 1.15, 0.35, 0.7], ['nico', 'j/nico63', 1.08, 0.36, 0.7]];
export const PJ = ['teoP', '../episode-64-cast/v3/teo64', 0.9, 0.4, 0.7]; // Teo in pyjamas (from the night scene)
const SEATS = {};

function dress(a, h, hr, build) {
  a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82; a.eyeH = h * hr * 0.3;
  const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = Math.abs(R.LeftArm.x);
  const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
  a.obj.traverse((o) => { if (!o.isMesh) return; for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; if (o.morphTargetDictionary || /_(head|neck|nose|Leftear|Rightear)$|Eye_|Brow|Cheek|Lash|mouth_/.test(o.name)) o.receiveShadow = false; }); // FACE-03
  measureBody(a); try { measureMore(a); } catch { /* a rig without robe chains */ } rigHands(a);
}

export class Fable69Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, set, lib, readJSON } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Fable69Stage();
    s.set = opts.set || (await import('./Fable69Set.js')).buildFable69(); s.group = new THREE.Group(); s.group.name = 'fable69'; s.group.add(s.set.group);
    s.ground = (x, z) => s.set.ground(x, z); s.P = s.set.P;
    s.actors = {}; s.day = {}; s.alt = {};
    for (const [n, file, h, hr, b] of CAST) { const a = new Person(await load(`episode-67-cast/${file}`), n); dress(a, h, hr, b); s.day[n] = a; s.actors[n] = a; s.group.add(a.holder); }
    try { const [n, file, h, hr, b] = PJ; const a = new Person(await load(file.startsWith('../') ? file.slice(3) : `episode-67-cast/${file}`), 'teo'); dress(a, h, hr, b); s.alt.teo = a; s.group.add(a.holder); a.holder.visible = false; } catch (e) { s.pjFallback = String(e.message || e); s.alt = {}; }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    s.body = buildBody({ actors: s.day, lib, ground: s.ground, alt: s.alt });
    s.bunny = await Fable69Bunny.create(load); s.group.add(s.bunny.group);
    s.lights = buildLights(s.group);
    s.mouth = buildMouth(); s.state = {}; s._base = new WeakMap(); s._P0 = null;
    return s;
  }

  /** a see-through shot's hideBox also hides the small props (cups, brushes, foam) whose centre lies inside it */
  hideProps(v) { const list = this.P.hideable || []; const boxes = v?.hideBox || []; if (!boxes.length) return; const w = V(); for (const o of list) { if (o.userData.held) continue; o.getWorldPosition(w); for (const [x0, y0, z0, x1, y1, z1] of boxes) if (w.x >= x0 && w.x <= x1 && w.y >= y0 && w.y <= y1 && w.z >= z0 && w.z <= z1) o.visible = false; } }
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
      if (typeof tg === 'string' && /^bloom\d$/.test(tg)) return P.anchors.bloom(+tg[5]).add(V(0, 0.04, 0.05));
      if (typeof tg === 'string' && /^sign\d$/.test(tg)) return V(FB.x0 + FB.dx * +tg[4], FB.signY0 + FB.signH * 0.5, FB.signZ);
      switch (tg) {
        case 'camera': return camera ? camera.position.clone() : null;
        case 'mirror': return who ? V(who.pos('Head').x, 1.25, -3.3) : null;
        case 'water': return who ? (who.pos('Hips').z > 0 ? V(who.pos('Hips').x, 0.55, WASH.z) : V(who.pos('Hips').x, 0.9, -3.0)) : null;
        case 'bunny': return this.bunny.headPoint();
        case 'ball': return P.ballS.position.clone();
        case 'ballB': return P.ballB.position.clone();
        case 'can': return P.can.position.clone();
        case 'cord': return V(BUNT.x1 - 0.03, 1.15, BUNT.z + 0.03);
        case 'bunting': return V((BUNT.x0 + BUNT.x1) / 2, BUNT.y - 0.1, BUNT.z);
        case 'door': return V((FDOOR.x0 + FDOOR.x1) / 2, 1.2, 1.6);
        case 'moon': return V(-13.7, 2.3, -6.0);
        case 'window': return V(-13.7, 1.7, -3.3);
        case 'sky': return V(7.5, 8.0, 2.0);
        case 'oak': return V(OAK.x, 3.0, OAK.z);
        case 'treetop': return V(OAK.x, 6.5, OAK.z);
        case 'sapling': return V(SAPLING.x, 0.7, SAPLING.z);
        case 'toes': return who ? who.pos('LeftFoot').add(V(0.05, 0, 0.05)) : null;
        case 'teddy': return P.teddy.position.clone().add(V(0, 0.12, 0));
        case 'apple': return P.apples[0].position.clone().add(V(0, 0.04, 0));
        case 'cup': return P.cups[2].position.clone().add(V(0, 0.05, 0));
        case 'basket': return P.basket.position.clone().add(V(0, 0.1, 0));
        case 'ballBig': return P.ballB.position.clone();
        case 'toybox': case 'mess': case 'blocks': return V(PLAY.chest[0], 0.35, PLAY.chest[1]);
        case 'bird': return P.birds[2].position.clone();
        default: return null;
      }
    };
  }

  pose(t, camera) {
    const A = this.actors; const set = this.set; const P = this.P;
    // 1 who is Teo now: the day clothes, or the pyjamas from the night scene
    const pj = this.alt.teo && t >= ALT_T && t < ALT_END; A.teo = pj ? this.alt.teo : this.day.teo; this.day.teo.holder.visible = !pj; if (this.alt.teo) this.alt.teo.holder.visible = !!pj;
    const kind = {}; this.state.kind = kind;
    for (const n of KIDS) { A[n]._seated = false; const a = this.body.pose(n, t); kind[n] = a.kind; A[n]._seated = a.kind === 'sit'; A[n].holder.visible = true; }
    if (pj) this.day.teo.holder.visible = false; else if (this.alt.teo) this.alt.teo.holder.visible = false;
    const WH = KIDS;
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
    for (const n of WH) { const a = A[n]; const F = faceOf(n, t, mouth && sing.includes(n) ? mouth : null); const eyes = eyesAt(a, n, t, resolve); applyFace66(a, F, eyes, 0); this.state.faces[n] = F; }
    this.group.updateMatrixWorld(true);
    // 5 held things, props, set, lights
    const handOf = (kid, side) => { const a = A[kid]; if (!a) return null; a.holder.updateMatrixWorld(true); const h = a.pos(`${side}Hand`); const f = a.pos(`${side}Hand`).sub(a.pos(`${side}ForeArm`)).normalize(); return h.addScaledVector(f, 0.035); };
    const dirF = (a) => a.dir(0, 0, 1); const pts = { mouth: (k) => { const a = A[k]; return a ? lipsOf(a) : null; }, nose: (k) => { const a = A[k]; return a ? a.pos('Head').addScaledVector(dirF(a), a.height * 0.1).add(V(0, -a.height * 0.04, 0)) : null; }, hand: (k, side) => handOf(k, side), actor: (k) => A[k] || null, hug: (k) => (A[k] ? hugFrame(A[k]) : null) };
    P.pts = pts; P.carry(t, handOf, pts); set.update(t, camera, this._shot?.setting?.fable69v); this.hideProps(this._shot?.setting?.fable69v); this.lights.update(t);
    if (this._shot) { if (!this._base.has(this._shot)) this._base.set(this._shot, this._shot.lighting || {}); this._shot.lighting = this.lightAt(t, this._base.get(this._shot)); }
    this.state.look = look; this.state.night = nightAt(t);
  }
}
