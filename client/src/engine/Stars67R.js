// Episode 67 "Five Little Stars" v2 (opt-in: setting.stars67r). The approved shot-by-shot direction (DIRECTION-V2.md): one connected hillside travelled left to right, the three children WALK
// the route (shown walks only, SCENE-01), kneel at the picnic blanket, build the toy cottage, then climb to the gazebo hill at dawn. Body motion from the shared motion package v2 (posture skill:
// stand, walk on a foot lattice, half-kneel; contact hands). Faces and gaze in the Stars67R* modules. pose(t, camera) is a pure function of song time. The v1 stage is untouched.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Person } from './Hill45Rig.js';
import { measureBody, measureMore, rigHands } from './Manger58Hands.js';
import { MotionLib } from './human/MotionLib.js';
import { environmentWhite } from './Bells6White.js';
import { buildBodyR, KIDS } from './Stars67RLab.js';
import { faceOf, applyFace66, buildMouth, exprAt, singers } from './Stars67RFace.js';
import { applyGaze, eyesAt } from './Stars67RGaze.js';
import { handsAt } from './Stars67RHands.js';
import { buildStars67R, lightingAtR } from './Stars67RSet.js';
import { GATE, gateHandle, roofAnchor, baseAnchor, TULIP_HERO, posAt, kneelAt, starAt, KH } from './Stars67RScript.js';
import { hiddenItems, camAt } from './Stars67RVis.js';
import { CAST } from './Stars67.js';

const { max, min, sin, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;

function dress(a, h, hr, build) {
  a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82; a.eyeH = h * hr * 0.3;
  const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = Math.abs(R.LeftArm.x);
  const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
  a.obj.traverse((o) => { if (!o.isMesh) return; for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; if (o.morphTargetDictionary || /_(head|neck|nose|Leftear|Rightear)$|Eye_|Brow|Cheek|Lash|mouth_/.test(o.name)) o.receiveShadow = false; });
  measureBody(a); try { measureMore(a); } catch { /* a rig without robe chains */ } rigHands(a);
}

export class Stars67RStage {
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Stars67RStage();
    s.set = opts.set || buildStars67R(); s.group = new THREE.Group(); s.group.name = 'stars67r'; s.group.add(s.set.group);
    s.ground = (x, z) => s.set.ground(x, z);
    s.actors = {};
    for (const [n, file, h, hr, b] of CAST) { const a = new Person(await load(file), n); dress(a, h, hr, b); s.actors[n] = a; s.group.add(a.holder); }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON });
    s.body = buildBodyR({ actors: s.actors, lib });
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
    cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.05; cam.far = 1600; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }
  lightAt(t, base = {}) {
    const L = lightingAtR(t); const c = base.cine || {}; const keep = (n) => ({ ...L.cine[n], ...(c[n]?.pos ? { pos: c[n].pos } : {}) });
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
        case 'stars': { const p = V(); for (let i = 0; i < 5; i++) p.add(this.set.starPos(i, t)); return p.multiplyScalar(0.2); }
        case 'sky': return A.teo.pos('Head').add(V(1.5, 9, -8));
        case 'gate': return V(...gateHandle(t));
        case 'tulip': return V(TULIP_HERO.x, 0.42, TULIP_HERO.z);
        case 'block': return V(...roofAnchor(t));
        default: return null;
      }
    };
  }

  /** which decor is hidden for this shot (decided once per shot from five camera samples; sky-only for the countdown shots 53, 55, 56) */
  _visFor(shot) {
    this._vc ||= new WeakMap(); if (this._vc.has(shot)) return this._vc.get(shot);
    const n = parseInt(shot.title, 10) || 0; const sky = [53, 55, 56].includes(n); const t0 = shot.start_override ?? 0, t1 = shot.end_override ?? 0; const samples = [];
    for (const k of [0.02, 0.25, 0.5, 0.75, 0.98]) { const t = t0 + k * (t1 - t0); const subjects = [];
      for (const kid of KIDS) { const p = posAt(kid, t); const gy = this.ground(p.x, p.z); const kn = kneelAt(kid, t); const H = KH[kid];
        subjects.push({ p: [p.x, gy + H * (0.88 - 0.36 * kn), p.z], r: 0.14 }, { p: [p.x, gy + H * (0.62 - 0.25 * kn), p.z], r: 0.2 }, { p: [p.x, gy + H * (0.42 - 0.15 * kn), p.z], r: 0.2 }); }
      for (let i = 0; i < 5; i++) { const q = starAt(i, t); subjects.push({ p: q.p, r: 0.5 * q.size / 1.4 }); }
      if (t > 128 && t < 150) subjects.push({ p: roofAnchor(t), r: 0.14 }, { p: baseAnchor(t), r: 0.14 });
      samples.push({ cam: camAt(shot.camera.toy, k), subjects }); }
    const hidden = sky ? new Set() : hiddenItems(this.set.decor, samples, { near: [57, 62].includes(n) ? 2.8 : 1.1 }); /* v7: the clap/wave and smile group shots clear all decor within 2.8 m of the lens */ if (n < 69) this.set.decor.forEach((d, i) => { if (d.fin) hidden.add(i); }); const v = { key: `${n}`, hidden, sky }; this._vc.set(shot, v); return v;
  }

  /** a star never sits across a face: if its screen disc overlaps a child's head disc it is moved away on the screen (up-biased), by the overlap only, so the move is continuous */
  _avoidFaces(camera) {
    if (!camera) return; const A = this.actors; const tn = Math.tan(camera.fov * Math.PI / 360); const asp = camera.aspect || 16 / 9; camera.updateMatrixWorld(true);
    const right = V().setFromMatrixColumn(camera.matrixWorld, 0).normalize(); const up = V().setFromMatrixColumn(camera.matrixWorld, 1).normalize();
    const heads = KIDS.map((n) => { const p = A[n].headPoint(); p.y -= 0.08 * A[n].height; const d = p.clone().applyMatrix4(camera.matrixWorldInverse); return { p, n: p.clone().project(camera), z: -d.z, r: 0.17 * A[n].height }; }).filter((h) => h.z > 0.2);
    for (const st of this.set.stars) { const g = st.g; const p = g.position.clone(); const rs0 = 0.75 * g.scale.x; /* the star body (0.6) plus the bright core of its halo, at the current pulse scale */ const d = p.clone().applyMatrix4(camera.matrixWorldInverse); const z = -d.z; if (z < 0.3) continue;
      for (const h of heads) { const sn = p.clone().project(camera); const rs = rs0 / (z * tn), rf = h.r / (h.z * tn); let dx = (sn.x - h.n.x) * asp, dy = sn.y - h.n.y; const dist = Math.hypot(dx, dy); const need = rs + rf + 0.03 - dist; if (need <= 0 || Math.abs(z - h.z) > 3.5) continue;
        dy += 0.35 * need / (rs + rf); const l = Math.hypot(dx, dy) || 1; const ux = dx / l, uy = dy / l; const m = need * tn * z; p.addScaledVector(right, ux * m).addScaledVector(up, uy * m); g.position.copy(p); }
    }
  }

  pose(t, camera) {
    const A = this.actors; const set = this.set;
    const kind = {}; this.state.kind = kind;
    for (const n of KIDS) { A[n]._seated = false; const a = this.body.pose(n, t); kind[n] = a.kind; A[n].holder.visible = true; }
    for (const n of KIDS) { const a = A[n]; const br = sin(2 * PI * t * (n === 'teo' ? 24 : 20) / 60 + n.length * 1.7); a.turn('Spine1', -0.35 * br * PI / 180, 0, 0); a.turn('Spine2', -0.3 * br * PI / 180, 0, 0); a.holder.updateMatrixWorld(true); }
    set.update(t, camera);
    const resolve = this.resolver(t, camera);
    const look = {}; const expr = {};
    for (const n of KIDS) { expr[n] = exprAt(n, t); look[n] = applyGaze(A[n], n, t, expr[n], resolve); }
    for (const n of KIDS) A[n].holder.updateMatrixWorld(true); this._avoidFaces(camera); this._avoidFaces(camera); /* v7: after the head turns (gaze), twice so a push off one face cannot land on another */
    const C = { resolve, actors: A };
    for (const n of KIDS) handsAt(n, { A: A[n], S: this.body.S[n], C }, t);
    const mouth = this.mouth(t) ?? null; const sing = singers(t); this.state.faces = {};
    for (const n of KIDS) { const a = A[n]; const F = faceOf(n, t, mouth && sing.includes(n) ? mouth : null); const eyes = eyesAt(a, n, t, resolve); applyFace66(a, F, eyes, 0); this.state.faces[n] = F; }
    if (this._shot) { const v = this._visFor(this._shot); set.applyVis(v.key, v.hidden, v.sky); }
    this.group.updateMatrixWorld(true);
    // held objects follow the palms that hold them (look, reach, contact, grip, lift, transfer, release): the anchors only say where the object rests
    { const palm = (kid, side) => { const a = A[kid]; const h = a.pos(`${side}Hand`); const f = h.clone().sub(a.pos(`${side}ForeArm`)).normalize(); return h.addScaledVector(f, 0.035); };
      const mjj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
      const wb = mjj((t - 140.2) / 0.7) * (1 - mjj((t - 143.6) / 0.6)); if (wb > 0.001) set.blue.position.lerp(palm('teo', 'Right').add(V(0, 0.075, 0)), wb);
      const wr = mjj((t - 140.2) / 0.7) * (1 - mjj((t - 148.0) / 0.4)); if (wr > 0.001) { const tl = palm('teo', 'Left'); const am = palm('ama', 'Left').lerp(palm('ama', 'Right'), 0.5); set.roof.position.lerp(tl.lerp(am, mjj((t - 145.4) / 0.8)).add(V(0, 0.05, 0)), wr); } }
    // the held toy never passes through a torso: push its centre out horizontally to torso radius + toy half size (continuous)
    if (t > 139.0 && t < 149.0) for (const o of [set.blue, set.roof]) for (const kid of KIDS) { const a = A[kid]; const h = a.pos('Hips'), nk = a.pos('Neck'); const ab = nk.clone().sub(h); const u = clamp(o.position.clone().sub(h).dot(ab) / ab.lengthSq(), 0, 1); const c = h.clone().addScaledVector(ab, u);
      const dx = o.position.x - c.x, dz = o.position.z - c.z; const dist = Math.hypot(dx, dz); const need = 0.1 * a.height / 0.9 * 0.95 + 0.1; if (o.position.y > c.y - 0.5 && dist < need && dist > 1e-4) { o.position.x = c.x + dx / dist * need; o.position.z = c.z + dz / dist * need; } }
    this.group.updateMatrixWorld(true);
    if (this._shot) { if (!this._base.has(this._shot)) this._base.set(this._shot, this._shot.lighting || {}); this._shot.lighting = this.lightAt(t, this._base.get(this._shot)); }
    this.state.look = look;
  }
}
void GATE;
