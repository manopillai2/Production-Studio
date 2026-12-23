// Episode 70 "Auld Lang Syne": the stage (opt-in: setting.auld70). One continuous performance on one set; the shots differ only in camera. pose(t, camera) is a pure function of song time.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Person } from './Hill45Rig.js';
import { measureBody, measureMore, rigHands } from './Manger58Hands.js';
import { MotionLib } from './human/MotionLib.js';
import { environmentWhite } from './Bells6White.js';
import { buildBody, WHO, PADSTEPS } from './Auld70Lab.js';
import { faceOf, applyFace66, buildMouth, exprAt, singers } from './Auld70Face.js';
import { applyGaze, eyesAt } from './Auld70Gaze.js';
import { actsAt } from './Auld70Acts.js';
import { Tam70 } from './Auld70Tam.js';
import { lightingAt, nightAt } from './Auld70Lights.js';
import { buildAuld70 } from './Auld70Set.js';
import { tamFilm, TAM_LOOK, bench70 } from './Auld70Film.js';
import { sunAt } from './Auld70Sky.js';

const { max, min, sin, PI } = Math; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const clamp = (x, a = 0, b = 1) => max(a, min(b, x)); const lerp = (a, b, k) => a + (b - a) * k;
/** name, model, height m, head share, build */
export const CAST = [['isla', 'isla70', 1.12, 0.345, 0.7], ['rafi', 'rafi70', 1.03, 0.36, 0.8], ['pip', 'pip70', 0.90, 0.39, 0.8], ['mae', 'mae70', 1.52, 0.27, 1.0], ['fern', 'fern70', 1.62, 0.25, 0.75]];
function dress(a, h, hr, build) {
  a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82; a.eyeH = h * hr * 0.3; const R = a.restPos; a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); a.hipY = R.Hips.y; a.shoulderY = R.LeftArm.y; a.shoulderX = Math.abs(R.LeftArm.x);
  const top = h * hr * 0.46; a.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
  a.obj.traverse((o) => { if (!o.isMesh) return; o.frustumCulled = false; for (const mm of [].concat(o.material)) if (mm) mm.metalness = 0; if (o.morphTargetDictionary || /_(head|neck|nose|Leftear|Rightear)$|Eye_|Brow|Cheek|Lash|mouth_/.test(o.name)) o.receiveShadow = false; });
  measureBody(a); try { measureMore(a); } catch { /* a rig without robe chains */ } rigHands(a);
}
export class Auld70Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, lib, readJSON } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene)); const s = new Auld70Stage(); s.set = buildAuld70(); s.group = new THREE.Group(); s.group.name = 'auld70stage'; s.group.add(s.set.group); s.group.add(bench70()); s.ground = s.set.ground; s.P = s.set.P; s.actors = {};
    for (const [n, file, h, hr, b] of CAST) { const a = new Person(await load(`episode-70-cast/${file}`), n); dress(a, h, hr, b); a.name70 = n; s.actors[n] = a; s.group.add(a.holder); }
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON }); s.body = buildBody({ actors: s.actors, lib, ground: s.ground }); s.tam = await Tam70.create(load); s.group.add(s.tam.group);
    s.mouth = buildMouth(); s.state = {}; s._base = new WeakMap();
    // water rings: each planted wading foot, the walk in, and Tam's splash
    const ev = [[115.92, 10.52, -0.35, 1.8, 40, 1.8], [116.05, 10.5, -0.1, 1.2, 30, 1.2], [117.3, 8.6, -0.86, 0.5, 8, 0.6], [112.0, 10.05, -0.35, 0.8, 18, 1.0], [107.72, 11.08, -0.3, 1.5, 34, 1.5], [107.78, 11.0, -0.1, 1.1, 30, 1.2]]; for (const [w, t, side] of PADSTEPS) { s.body.pose(w, t); const p = s.actors[w].pos(`${side}Foot`); ev.push([t, p.x, p.z, w === 'isla' ? 0.62 : 0.55, 9, 0.62]); } for (const [w, a] of [['isla', 106.25], ['isla', 106.62], ['rafi', 106.7], ['rafi', 107.05]]) { s.body.pose(w, a); const p = s.actors[w].pos('Hips'); ev.push([a, p.x, p.z, 0.6, 8, 0.55]); } s.events = ev.sort((x, y) => x[0] - y[0]);
    return s;
  }
  collision() { return { contacts: [] }; }
  environment(pmrem) { this.envMap = environmentWhite(pmrem); }
  camera(cam, shot, u, D) {
    this._shot = shot; const c = shot.camera?.toy || {}; const k0 = clamp(u / D); const k = c.linear ? k0 : (k0 ** 2 * (3 - 2 * k0)) * 0.6 + k0 * 0.4; const to = (a, b) => V(...a).lerp(V(...(b || a)), k); const from = to(c.from, c.to), look = to(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look); cam.fov = lerp(c.fov || 40, c.fov2 || c.fov || 40, k); cam.near = 0.06; cam.far = 1400; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return { look, d: from.distanceTo(look) };
  }
  lightAt(t, base = {}) { const L = lightingAt(t); const c = base.cine || {}; return { ...base, cine: { ...c, ...L.cine }, grade: { ...(base.grade || {}), ...L.grade }, bloom: L.bloom }; }
  light(shot) { return shot?.lighting || null; }
  resolver(t, camera) {
    const A = this.actors, P = this.P, S = this.set; const head = {};
    return (tg, who) => { if (Array.isArray(tg)) return V(...tg); if (tg?.isVector3) return tg.clone(); if (A[tg]) { head[tg] ||= A[tg].headPoint(); return head[tg].clone(); } if (typeof tg !== 'string') return null;
      if (tg.startsWith('cup:')) return P.cups[tg.slice(4)].position.clone().add(V(0, 0.08, 0)); if (tg.startsWith('lamp')) return S.lamps[+tg[4]].p.clone();
      switch (tg) { case 'sun': return A.isla.pos('Neck').addScaledVector(sunAt(t).dir, 50); case 'flowerI': return P.daisy.I.position.clone().add(V(0, 0.14, 0)); case 'flowerR': return P.daisy.R.position.clone().add(V(0, 0.14, 0)); case 'camera': return camera ? camera.position.clone() : null; case 'gate': return V(1.6, 0.85, -5.4); case 'tam': return this.tam.headPoint(); case 'daisyI': return P.daisy.I.position.clone().add(V(0, 0.14, 0)); case 'daisyR': return P.daisy.R.position.clone().add(V(0, 0.14, 0)); case 'feet': return who ? who.pos('LeftFoot').addScaledVector(who.dir(0, 0, 1), 0.35) : null; default: return null; } };
  }
  pose(t, camera) {
    const A = this.actors, set = this.set; const kind = {}; this.state.kind = kind;
    for (const n of WHO) { const a = A[n]; const r = this.body.pose(n, t); kind[n] = r.kind; (this.state.handK ||= {})[n] = r.handK ?? (r.kind === 'walk' ? 0 : 1); a._seated = false; a.holder.visible = true; const br = sin(2 * PI * t * (n === 'mae' || n === 'fern' ? 16 : 22) / 60 + n.length * 1.7); a.turn('Spine1', -0.35 * br * PI / 180, 0, 0); a.turn('Spine2', -0.3 * br * PI / 180, 0, 0); a.holder.updateMatrixWorld(true); }
    const lookT = tamFilm(t) ? this.resolver(t, camera)(TAM_LOOK(t)) : t < 1.3 ? A.isla.headPoint() : t < 3 ? V(1.6, 0.8, -5.4) : t < 13.4 ? A.pip.headPoint() : t > 51 && t < 60 ? A.pip.headPoint() : t > 105 && t < 120 ? A.rafi.headPoint() : t > 136 && t < 159.8 ? (camera ? camera.position.clone() : null) : null;
    this.tam.pose(t, this.ground, lookT);
    // the cups are at their place of this moment before anybody looks at them
    const resolve = this.resolver(t, camera); const look = {}, expr = {}; for (const n of WHO) { expr[n] = exprAt(n, t); look[n] = applyGaze(A[n], n, t, expr[n], resolve); }
    this.state.gaps = actsAt(t, { A, P: this.P, set, walking: kind, handK: this.state.handK });
    const mouth = this.mouth(t) ?? null, sing = singers(t); this.state.faces = {};
    for (const n of WHO) { const F = faceOf(n, t, mouth && sing.includes(n) ? mouth : null); applyFace66(A[n], F, eyesAt(A[n], n, t, resolve), 0); this.state.faces[n] = F; }
    this.group.updateMatrixWorld(true); set.update(t); this.P.water(this.events, t); this.P.showCards(t, camera);
    if (this._shot) { if (!this._base.has(this._shot)) this._base.set(this._shot, this._shot.lighting || {}); this._shot.lighting = this.lightAt(t, this._base.get(this._shot)); }
    // v3 (user): the last picture fades softly to black; the song itself is untouched
    if (camera) { const k = clamp((t - 186.1) / 1.3); let f = this._fade; if (!f && k > 0) { f = this._fade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); f.name = 'auld70_fade'; f.renderOrder = 9999; f.frustumCulled = false; this.group.add(f); }
      if (f) { f.visible = k > 0; if (k > 0) { f.material.opacity = k * k * (3 - 2 * k); f.quaternion.copy(camera.quaternion); f.position.copy(camera.position).add(V(0, 0, -0.2).applyQuaternion(camera.quaternion)); f.scale.setScalar(0.8); f.updateMatrixWorld(true); } } }
    this.state.look = look; this.state.night = nightAt(t);
  }
}
