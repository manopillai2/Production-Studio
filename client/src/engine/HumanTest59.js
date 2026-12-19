// Episode 59 "Human Motion Test (low-res validation)": the movement test film of the Human Motion System (ARCHITECTURE.md P3).
// Twelve short scenes on a clean neutral set (HumanTest59Set.js): walks from the front and the side, toward and away, starts and
// stops, 90/180 turns, carrying the baby, sitting and standing, picking up, laying the baby in the manger, idle life, an emotional
// exchange, a walk in long clothing. Opt-in: setting.humanTest59 (SceneEngine.js); shots also carry humanMotion: 'natural'.
// Built on the ep 58 natural stage (Manger58Natural: same cast v3, baby, manger coordinates, contacts and guards). Each scene is its
// own short performance (projects/ep59-human-motion-test/performance-test.json: scenes[i] = { from, dur, routes, gaze, emotion,
// actions, cast } with times in SCENE seconds): one HumanBody per person per scene, baked at create(), so a cut may move the people.
// Pose stays a pure function of film time t: the scene is chosen by t, every table is baked.
import * as THREE from 'three';
import { V, clamp, lerp } from './Hill45Rig.js';
import { loadGLTF } from './three-common.js';
import { Manger58Stage } from './Manger58.js';
import { Manger58Natural } from './Manger58Natural.js';
import { depthIn } from './Manger58Hands.js';
import { NaturalRoute } from './human/Planner.js';
import { HumanBody } from './human/HumanBody.js';
import { MotionLib } from './human/MotionLib.js';
import { LAY, LIFT } from './human/Director.js';
import { ArmBake } from './human/ArmBake.js';
import { mj, mjAt, sin, cos, max, min, floor, PI, seedOf, hash, D2R } from './human/util.js';
import { buildHumanTest59 } from './HumanTest59Set.js';
import PERF from '../../../projects/ep59-human-motion-test/performance-test.json';

const NAMES = ['mary', 'joseph'];
const stub = () => ({ group: new THREE.Group(), headPoint: V(0, 0.4, 0) });
const Q = () => new THREE.Quaternion();

export class HumanTest59 extends Manger58Natural {
  /** opts: { load (cast-relative name -> scene), data (performance), lib, libBase, readJSON, cast ('v3'), armBake } */
  static async create(opts = {}) {
    const perf = opts.data || PERF; const cast = opts.cast || 'v3'; const dir = cast === 'v1' ? '' : `${cast}/`;
    const load = opts.load ? (n) => opts.load(`${dir}${n}`) : async (n) => (await loadGLTF(`/media/episode-58-cast/${dir}${n}.glb`)).scene;
    const set = buildHumanTest59(perf);
    const s = await Manger58Stage.create({ load, set, lamb: stub(), cow: stub() });
    Object.setPrototypeOf(s, HumanTest59.prototype);
    s.natural = true; s.cast = cast; s.perf = perf; s.ground = set.ground; s.feetGround = set.ground; s._stoneGround = true;
    let lib = opts.lib || null;
    if (!lib) { try { lib = await MotionLib.load({ base: opts.libBase, readJSON: opts.readJSON }); } catch { lib = null; } }
    const synth = MotionLib.synthetic(s.actors.mary.restQ);
    s.lib = lib ? lib.fill(synth) : synth; s.libSource = lib ? `library (${lib.clips.size} clips incl. synthetic fill)` : 'synthetic';
    s.bake(); if (opts.armBake !== false) s.bakeArms();
    return s;
  }

  // ---------------------------------------------------------------- scenes
  /** one segment per scene: routes, bodies, the baby's laid events; times inside are scene seconds */
  bake() {
    const P = this.perf; this.segs = [];
    P.scenes.forEach((sc, i) => {
      const end = sc.dur + 1; const seg = { index: i, num: i + 1, sc, from: sc.from, to: sc.from + sc.dur, R: {}, H: {}, babyEvents: [] };
      for (const n of NAMES) {
        // a person who stands the whole scene gets a zero-length walk before it (NaturalRoute puts a route without walks at 0,0)
        const r = sc.routes[n]; const spec = { start: this.mark(r.start), walks: (r.walks?.length ? r.walks : [[-3, -2.9, r.start]]).map(([a, b, ...pts]) => [a, b, ...pts.map((p) => this.mark(p))]), faces: r.faces || [] };
        seg.R[n] = new NaturalRoute(spec, this.ground, { end, turnRate: sc.turnRate ?? 88 });
      }
      seg.babyEvents = ((sc.actions || {}).mary || []).filter((a) => a.type === 'lay' || a.type === 'lift')
        .map((a) => (a.type === 'lay' ? { start: a.contact + LAY.lower[0], fn: (t) => mjAt(t, a.contact + LAY.lower[0], a.contact) } : { start: a.off, fn: (t) => 1 - mjAt(t, a.off, a.off + LIFT.rise[1]) }))
        .sort((a, b) => a.start - b.start);
      this.useSeg(seg);
      for (const n of NAMES) {
        const spec = { name: n, seed: seedOf(`${n}:${sc.id}`), ...(P.cast[n] || {}), ...((sc.cast || {})[n] || {}), beat: P.beat, sings: () => false };
        seg.H[n] = new HumanBody(this.actors[n], spec, { route: seg.R[n], lib: this.lib, ground: this.ground, solids: (t, who, side, ctx) => this.solidsFor(t, who, side, ctx), armMargin: (t, who) => this.armMarginFor(t, who), end, gaze: (sc.gaze || {})[n], emotion: (sc.emotion || {})[n], actions: (sc.actions || {})[n], approx: (target, t) => this.approx(target, t, n) });
      }
      this.segs.push(seg);
    });
    this.useSeg(this.segs[0]);
  }
  useSeg(seg) { this.seg = seg; this.R = seg.R; this.H = seg.H; this.babyEvents = seg.babyEvents; }
  segAt(t) { let s = this.segs[0]; for (const x of this.segs) if (t >= x.from - 1e-6) s = x; return s; }
  local(t, seg) { return clamp(t - seg.from, 0, seg.sc.dur + 0.99); }
  /** a mark name of this film (performance marks, then the ep 58 marks) or [x, z] */
  mark(v) { if (Array.isArray(v)) return v; const P = this.perf.marks || {}; if (P[v]) return P[v]; return super.mark(v); }

  // ---------------------------------------------------------------- targets
  approx(target, t, who) {
    if (Array.isArray(target)) return target;
    const pr = this.set.props[target];
    if (pr) { if (pr.moving) { const o = this.objApprox(target, t); return [o.x, o.y + (pr.def.h ?? 0.13) * 0.6, o.z]; } const [x, z] = pr.def.at; return [x, (pr.def.h ?? 0.2) * 0.8, z]; }
    if (target === 'hands') { const a = this.R.mary.at(t).p, b = this.R.joseph.at(t).p; return [(a.x + b.x) / 2, 0.85, (a.z + b.z) / 2]; }
    if (target === 'feet') { const r = this.R[who].at(t); return [r.p.x + sin(r.heading) * 0.5, 0.05, r.p.z + cos(r.heading) * 0.5]; }
    return super.approx(target, t, who);
  }
  livePoint(target, t, who, cam) {
    if (this.set.props[target] || target === 'hands' || target === 'feet') {
      if (this.set.props[target]?.moving) { const g = this.set.props[target].group; return g.getWorldPosition(V()).add(V(0, (this.set.props[target].def.h ?? 0.13) * 0.6, 0)); }
      return V(...this.approx(target, t, who));
    }
    return super.livePoint(target, t, who, cam);
  }

  // ---------------------------------------------------------------- objects picked up (a pick action of the person in this scene)
  pickOf(id) { for (const n of NAMES) { const a = ((this.seg.sc.actions || {})[n] || []).find((x) => x.type === 'pick' && x.obj === id); if (a) return { who: n, a }; } return null; }
  holderOf(id) { return this.pickOf(id)?.who || null; }
  /** pure approximate object point for the baked gaze (rest, or in front of the holder's chest once lifted) */
  objApprox(id, t) {
    const d = this.set.props[id].def; const rest = V(d.at[0], d.y ?? 0, d.at[1]); const who = this.holderOf(id); if (!who) return rest;
    const a = this.pickOf(id).a; const lift = mjAt(t, a.contact + 0.2, a.contact + 1.6); const r = this.R[who].at(t);
    const hold = V(r.p.x + sin(r.heading) * 0.3, 0.5, r.p.z + cos(r.heading) * 0.3); return rest.lerp(hold, lift);
  }
  /** live object pose (bottom centre + yaw) after the bodies are posed: on its stand, then lifted to the hold in front of the belly */
  objPose(id, t) {
    const P = this.set.props[id]; const d = P.def; const rest = { pos: V(d.at[0], d.y ?? 0, d.at[1]), yaw: (d.ry || 0) * D2R };
    const who = this.holderOf(id); if (!who) return rest;
    const pk = this.H[who].dir.at(t).picks.find((p) => p.obj === id); if (!pk || pk.lift <= 0) return rest;
    const A = this.actors[who]; const sp = A.pos('Spine2'); const q = A.b.Hips.getWorldQuaternion(Q()).multiply(A.restQ.Hips.clone().invert());
    const fw = V(0, 0, 1).applyQuaternion(q); const yaw = Math.atan2(fw.x, fw.z); const fwd = V(sin(yaw), 0, cos(yaw));
    const depth = d.kind === 'basket' ? (d.r ?? 0.12) : (d.d ?? 0.18) / 2;
    const hold = sp.clone().addScaledVector(fwd, A.belly + depth + (d.hold?.fwd ?? 0.04)).add(V(0, d.hold?.dy ?? -0.36, 0));
    const k = pk.lift; const pV = mj(k / 0.7), pH = mj((k - 0.15) / 0.85); // up first (clear of the crate), then in toward the body
    const pos = V(lerp(rest.pos.x, hold.x, pH), lerp(rest.pos.y, hold.y, pV), lerp(rest.pos.z, hold.z, pH));
    let dy = yaw - rest.yaw; dy = Math.atan2(sin(dy), cos(dy));
    return { pos, yaw: rest.yaw + dy * mj(k) };
  }
  placeObjects(t) {
    for (const [id, P] of Object.entries(this.set.props)) { if (!P.moving || !P.def) continue; const o = this.objPose(id, t); P.group.position.copy(o.pos); P.group.rotation.set(0, o.yaw, 0); P.group.updateMatrixWorld(true); }
  }
  /** grip point of a hand on an object: the middle of its side, palm toward the object, fingers down its side */
  gripOf(id, side) {
    const P = this.set.props[id]; const d = P.def; const g = P.group; const m = side === 'Left' ? 1 : -1;
    const half = d.kind === 'basket' ? (d.r ?? 0.12) + 0.012 : (d.w ?? 0.26) / 2 + 0.006; const y = d.kind === 'basket' ? (d.h ?? 0.13) - 0.035 : (d.h ?? 0.14) * 0.58;
    const p = V(m * half, y, 0).applyMatrix4(g.matrixWorld); const X = V(1, 0, 0).transformDirection(g.matrixWorld), Z = V(0, 0, 1).transformDirection(g.matrixWorld);
    return { p, n: X.clone().multiplyScalar(-m), f: V(0, -0.85, 0).addScaledVector(Z, 0.45).normalize() };
  }

  // ---------------------------------------------------------------- contacts and solids
  contactsFor(n, side, m, t) {
    const out = this.seg.sc.baby ? super.contactsFor(n, side, m, t) : [];
    const d = this.H[n].dir.at(t);
    for (const p of d.picks) { if (p.w <= 0.001) continue; const g = this.gripOf(p.obj, side); out.push({ p: g.p, n: g.n, f: g.f, curl: 0.42, w: p.w, name: p.obj }); }
    for (const h of d.holds) {
      if (h.side !== side) continue; const a = this.actors.mary.pos('Hips'), b = this.actors.joseph.pos('Hips');
      const M = a.clone().lerp(b, 0.5); M.y = this.perf.holdY ?? 0.8; const fw = this.actors.mary.dir(0, 0, 1).add(this.actors.joseph.dir(0, 0, 1)).setY(0); if (fw.lengthSq() > 1e-6) M.addScaledVector(fw.normalize(), this.perf.holdFwd ?? 0); /* in front of the two of them */ const toOther = (n === 'mary' ? b.clone().sub(a) : a.clone().sub(b)).setY(0).normalize();
      // Joseph's palm up underneath, Mary's palm down on top of it (both reach the same point: no order between the two arms)
      const up = n === 'joseph'; const p = M.clone().add(V(0, up ? -0.018 : 0.018, 0)).addScaledVector(toOther, up ? 0.02 : -0.02);
      out.push({ p, n: V(0, up ? 1 : -1, 0), f: toOther, curl: up ? 0.3 : 0.2, w: h.w, name: 'hand' });
    }
    return out;
  }
  /** the guard's solids (human/Guard.js) for this scene: the manger and hay (scene with the manger), the baby (scenes with him), the
   *  other person (torso + arms; spheres of a held hand fade with the hold), stools and crates, the objects (hands may take them) */
  solidsFor(t, who, side, ctx) {
    const sc = this.seg.sc; const L = []; const wH = 1 - (ctx?.babyW || 0);
    if (sc.manger) {
      const manger = { kind: 'box', x0: -0.61, x1: 0.61, z0: -6.62, z1: -5.98, y0: 0, y1: 0.628, clear: 0.0175 };
      L.push({ ...manger, hands: false, w: 1 }, { ...manger, forearm: false, w: wH });
      L.push({ kind: 'ell', c: V(0, 0.5, -6.3), r: V(0.55, 0.25, 0.27), clear: 0.006, forearm: false, w: wH });
    }
    const order = sc.armOrder || NAMES; const other = NAMES.find((x) => x !== who); const O = this.actors[other];
    if (order.indexOf(who) > order.indexOf(other) && O.pos('Hips').distanceTo(this.actors[who].pos('Hips')) < 1.2) {
      const hold = this.H[who].dir.at(t).holds.reduce((a, h) => max(a, h.w), 0);
      const hw = O.holder.matrixWorld; const inv = new THREE.Matrix4().copy(hw).invert(); const tc = O.pos('Spine1').applyMatrix4(inv);
      L.push({ kind: 'ell', c: tc, r: V(0.17, 0.3, 0.15), inv, mw: hw, clear: 0.04, w: 1 });
      for (const sd of ['Left', 'Right']) { const sh = O.pos(`${sd}Arm`), el = O.pos(`${sd}ForeArm`), wr = O.pos(`${sd}Hand`); const held = 1 - hold; for (const [a2, b2, f2] of [[sh, el, 1], [el, wr, held]]) for (const f of [0.25, 0.75]) L.push({ kind: 'ell', c: a2.clone().lerp(b2, f), r: V(0.06, 0.06, 0.06), clear: 0.04, w: f2 === 1 ? 1 : (f > 0.5 ? held : 1) }); L.push({ kind: 'ell', c: wr.clone(), r: V(0.06, 0.06, 0.06), clear: 0.03, w: held }); }
    }
    const picks = this.H[who].dir.at(t).picks;
    for (const [id, P] of Object.entries(this.set.props)) {
      const d = P.def; if (!d || !d.scenes?.includes(this.seg.num) || !P.solid) continue;
      if (P.moving) { const g = P.group; const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(); const s = P.solid; const r = s.kind === 'cyl' ? V(s.r, (s.y1 - s.y0) / 2, s.r) : V(s.w / 2, (s.y1 - s.y0) / 2, s.d / 2);
        const c = V(0, (s.y0 + s.y1) / 2, 0); const pw = picks.find((p) => p.obj === id)?.w || 0;
        L.push({ kind: 'ell', c, r: r.clone().multiplyScalar(1.12), inv, mw: g.matrixWorld, clear: 0.01, hands: false, w: 1 }, { kind: 'ell', c, r: r.clone().multiplyScalar(1.12), inv, mw: g.matrixWorld, clear: 0.008, forearm: false, w: 1 - pw });
        continue; }
      const [x, z] = d.at; const s = P.solid; const hx = s.kind === 'cyl' ? s.r : ((d.ry || 0) % 180 ? s.d : s.w) / 2, hz = s.kind === 'cyl' ? s.r : ((d.ry || 0) % 180 ? s.w : s.d) / 2;
      L.push({ kind: 'box', x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, y0: 0, y1: s.y1, clear: 0.015, w: 1 });
    }
    if (sc.baby) { const B = this.babyShape(); if (B) { const inv = B.inv(); for (const P of B.parts) L.push({ kind: 'ell', c: P.c, r: P.r, inv, mw: this.baby.group.matrixWorld, clear: lerp(0.008, 0.0, ctx?.babyW || 0), w: 1 }); } }
    return L;
  }
  avoid(A, p, n, side) { this._side = side; if (this.seg.sc.manger || this.seg.sc.baby) return super.avoid(A, p, n); return this.avoidPerson(A, p, n); }
  /** a free hand keeps out of the other person (the ep 58 version has an ep 58 time window); a hand that holds theirs is let through */
  avoidPerson(A, p, n) {
    const d = this.H[n].dir.at(this.t); if (d.holds.some((h) => h.side === this._side && h.w > 0.05)) return p;
    const o = this.actors[n === 'mary' ? 'joseph' : 'mary']; const hp = o.pos('Hips'); const dd = depthIn(o, p, 0.07);
    if (dd > 0) { const dir = V(p.x - hp.x, 0, p.z - hp.z); if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1); dir.normalize(); p.addScaledVector(dir, dd + 0.03 * clamp(dd / 0.02)); }
    return p;
  }

  /** declared contacts for the clipping gate (film time): carry, lay, picks, seats, the hand-hold */
  collision() {
    const contacts = []; const add = (a, aPart, from, to, b, reason, depth = 4) => contacts.push({ a, aPart, b, from, to, maxDepthCm: depth, reason });
    for (const seg of this.segs) {
      const f = seg.from, to = seg.to;
      for (const n of NAMES) {
        const D = seg.H[n].dir;
        for (const a of D.of('carry')) add(n, 'hand|forearm', f + max(0, a.from - 0.2), min(to, f + a.to + 0.6), 'set:manger58Baby', `scene ${seg.num}: ${n} carries the baby in both arms`);
        for (const w of D.contactWindows()) {
          const from = f + max(0, w.from), till = min(to, f + w.to);
          if (w.kind === 'baby') for (const b of ['set:manger58Baby', 'set:ht59_manger']) add(n, 'hand|forearm', from, till, b, `scene ${seg.num}: ${n} lays the baby in the manger`);
          else if (w.kind === 'seat') add(n, 'body', from, till, `set:ht59_${(D.of('sit')[0]?.seatId) || 'stool'}`, `scene ${seg.num}: ${n} sits on the stool`, 2);
          else if (w.kind === 'hand') add(n, 'hand', from, till, n === 'mary' ? 'joseph' : 'mary', `scene ${seg.num}: Mary and Joseph hold hands`, 2);
          else if (this.set.props[w.kind]) add(n, 'hand', from, till, `set:ht59_${w.kind}`, `scene ${seg.num}: ${n} picks up and holds the ${this.set.props[w.kind].def.kind}`, 2);
        }
      }
    }
    return { contacts };
  }

  // ---------------------------------------------------------------- one frame
  bakeArms(fps = 30) {
    const t0 = Date.now(); this.armRepairs = {};
    for (const seg of this.segs) {
      this.useSeg(seg); const n = Math.ceil((seg.sc.dur + 0.5) * fps) + 2; const order = seg.sc.armOrder || NAMES;
      for (const nm of NAMES) seg.H[nm].arms = new ArmBake(n, fps, 0);
      for (let i = 0; i < n; i++) {
        const u = i / fps; this.t = u;
        for (const nm of NAMES) seg.H[nm].recording = i;
        this.poseRoots(u); for (const nm of NAMES) seg.H[nm].poseBody(u); this.group.updateMatrixWorld(true);
        if (seg.sc.baby) this.poseBaby(u); this.placeObjects(u);
        for (const nm of order) { const A = this.actors[nm]; A.padExtra = this.perf.padExtra?.[nm] ?? 0.02; seg.H[nm].poseArms(u, (side, m) => this.contactsFor(nm, side, m, u), (p, side) => this.avoid(A, p, nm, side)); }
      }
      this.armRepairs[seg.num] = {}; for (const nm of NAMES) { seg.H[nm].recording = null; this.armRepairs[seg.num][nm] = seg.H[nm].arms.finish(18); }
    }
    this.armBakeMs = Date.now() - t0; this.useSeg(this.segs[0]);
  }

  pose(t, camera) {
    const seg = this.segAt(t); this.useSeg(seg); const u = this.local(t, seg); const cam = camera.position.clone();
    this.t = u; this.filmT = t; this.set.update(t, seg.num); this.baby.group.visible = !!seg.sc.baby;
    for (const n of NAMES) { const A = this.actors[n]; const r = this.R[n].at(u); A.holder.position.set(r.p.x, r.p.y, r.p.z); A.holder.rotation.set(0, r.heading, 0); }
    this.group.updateMatrixWorld(true); this.used = {};
    for (const n of NAMES) this.H[n].poseBody(u);
    this.group.updateMatrixWorld(true);
    if (seg.sc.baby) { this.poseBaby(u); if (this.hayProp?.level) this.hayProp.level(1); }
    this.placeObjects(u); this.group.updateMatrixWorld(true);
    const eyes = {};
    for (const n of NAMES) eyes[n] = this.H[n].poseHead(u, (target) => this.livePoint(target, u, n, cam));
    this.group.updateMatrixWorld(true);
    for (const n of seg.sc.armOrder || NAMES) {
      const A = this.actors[n]; A.padExtra = this.perf.padExtra?.[n] ?? 0.02;
      this.H[n].poseArms(u, (side, m) => this.contactsFor(n, side, m, u), (p, side) => this.avoid(A, p, n, side));
      this.used[n] = this.H[n].used;
    }
    this.group.updateMatrixWorld(true);
    for (const n of NAMES) this.face(n, u, eyes[n]);
    this.sec = { joseph: this.H.joseph.secondary(u), mary: this.H.mary.secondary(u) };
    this.group.updateMatrixWorld(true);
  }
  poseBaby(t) { const bp = this.babyPose(t); this.bp = bp; this.baby.group.position.copy(bp.pos); this.baby.group.quaternion.copy(bp.quat); this.baby.set({ eyes: 0, smile: 0.3, breathe: t }); this.baby.group.updateMatrixWorld(true); }
  babyState() { return { eyes: 0, smile: 0.3 }; }

  /** drawn face: mood from the emotion layers, blinks from Idle and gaze shifts, a talking mouth from `talk` actions (no song here) */
  face(n, t, eye) {
    const A = this.actors[n]; const S = this.H[n].S; const F = S.e.face; const mary = n === 'mary'; const talk = S.d.talk || 0;
    const sm = clamp(((mary ? 0.38 : 0.28) + F.smile) * (1 - talk * 0.3)); const lid = (mary ? 0.05 : 0.04) + F.lids; const shut = eye.blink;
    const w = {
      eyeBlinkLeft: shut, eyeBlinkRight: shut, eyeSquintLeft: lid, eyeSquintRight: lid, cheekSquintLeft: 0.1 + sm * 0.3 + F.cheek, cheekSquintRight: 0.1 + sm * 0.3 + F.cheek,
      browInnerUp: clamp(0.06 + F.brow * 0.6 + F.browInner + talk * 0.08), browOuterUpLeft: clamp(0.08 + F.brow + talk * 0.12), browOuterUpRight: clamp(0.08 + F.brow + talk * 0.12),
      eyeWideLeft: F.wide * (1 - shut), eyeWideRight: F.wide * (1 - shut), mouthSmileLeft: clamp(sm * 1.03), mouthSmileRight: clamp(sm * 0.97), jawOpen: F.jaw,
    };
    if (talk > 0.01) { // syllables about 4 per second with short word gaps: jaw and one viseme at a time
      const rate = 4.1; const k = floor(t * rate); const ph = t * rate - k; const gap = hash(floor(t * 1.3), 59) < 0.22 ? 0.15 : 1;
      const open = talk * gap * (0.16 + 0.3 * hash(k, 7)) * sin(PI * ph); const vis = ['viseme_aa', 'viseme_O', 'viseme_E', 'viseme_I', 'viseme_U'][floor(hash(k, 11) * 5)];
      w.jawOpen = max(w.jawOpen || 0, open); w[vis] = max(w[vis] || 0, open * 1.6);
    }
    if (eye.eyeYaw > 0.02) w.eyeLookLeft = 0.6 * min(1, eye.eyeYaw / 0.45); if (eye.eyeYaw < -0.02) w.eyeLookRight = 0.6 * min(1, -eye.eyeYaw / 0.45);
    if (eye.eyePitch > 0.02) w.eyeLookDown = 0.5 * min(1, eye.eyePitch / 0.3); if (eye.eyePitch < -0.02) w.eyeLookUp = 0.6 * min(1, -eye.eyePitch / 0.4);
    for (const kk of Object.keys(w)) w[kk] = clamp(w[kk]);
    for (const side of ['Left', 'Right']) { const b = w[`eyeBlink${side}`]; if (b) w[`eyeSquint${side}`] *= 1 - b; }
    A.face(w);
  }
}
