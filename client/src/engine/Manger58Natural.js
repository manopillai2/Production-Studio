// Episode 58 "Away in a Manger", natural motion (Human Motion System, docs/animation/ARCHITECTURE.md). Opt-in per film:
// setting.manger58Move = 'natural' (or setting.humanMotion = 'natural' on a manger58 film). The delivered stage (Manger58.js) is
// untouched: this class takes its set, animals, baby, cameras and lights and replaces how Mary and Joseph move.
// Cast: rig v3 (storage/media/episode-58-cast/v3/*.glb, owner C: fingers, twist, robe/veil/cloak/hair/beard/sash chains).
// The performance is DATA: projects/ep58-away-in-a-manger/natural/performance.json (routes, gaze, emotions, actions per song time).
// Pose stays a pure function of song time: everything with memory is baked in create() (human/*.js).
import * as THREE from 'three';
import { V, clamp, lerp } from './Hill45Rig.js';
import { loadGLTF } from './three-common.js';
import { Manger58Stage, ML, MANGER_BABY, SWADDLE_TOP, RIM_Y, HOOK, STAR } from './Manger58.js';
import { palmAt } from './Manger58Hands.js';
import { NaturalRoute } from './human/Planner.js';
import { HumanBody } from './human/HumanBody.js';
import { MotionLib } from './human/MotionLib.js';
import { LAY, LIFT } from './human/Director.js';
import { ArmBake } from './human/ArmBake.js';
import { mj, mjAt, sin, cos, max, min, floor, PI } from './human/util.js';
import PERF from '../../../projects/ep58-away-in-a-manger/natural/performance.json';
import DATA from './manger58-data.json';

const END = 289; const NAMES = ['mary', 'joseph'];
const SINGERS = ['mary'];
const LINES = DATA.lines.map((l) => [l.start - 0.05, l.end + 0.1]);
const singing = (n, t) => SINGERS.includes(n) && LINES.some(([a, b]) => t >= a && t < b);
const humming = (n, t) => !SINGERS.includes(n) && LINES.some(([a, b]) => t >= a && t < b);
const BABY_HEAD_LAID = [MANGER_BABY.x - 0.255, MANGER_BABY.y + 0.075, MANGER_BABY.z];

export class Manger58Natural extends Manger58Stage {
  /** opts: everything Manger58Stage.create takes, plus { data (performance), lib (MotionLib), libBase, readJSON, cast ('v3' default | 'v1') } */
  static async create(opts = {}) {
    const cast = opts.cast || 'v3'; const dir = cast === 'v1' ? '' : `${cast}/`;
    // a fresh load per person (no clone needed); a loader given by the caller (node harness, motion-qa adapter) gets the cast-relative name 'v3/mary'
    const load = opts.load ? (n) => opts.load(`${dir}${n}`) : async (n) => (await loadGLTF(`/media/episode-58-cast/${dir}${n}.glb`)).scene;
    const s = await Manger58Stage.create({ ...opts, load });
    Object.setPrototypeOf(s, Manger58Natural.prototype);
    s.natural = true; s.cast = cast; s.perf = opts.data || PERF;
    let lib = opts.lib || null;
    if (!lib) { try { lib = await MotionLib.load({ base: opts.libBase, readJSON: opts.readJSON }); } catch { lib = null; } }
    const synth = MotionLib.synthetic(s.actors.mary.restQ);
    s.lib = lib ? lib.fill(synth) : synth; s.libSource = lib ? `library (${lib.clips.size} clips incl. synthetic fill)` : 'synthetic';
    s.bake(); if (opts.armBake !== false) s.bakeArms();
    return s;
  }

  /** resolve a mark name or [x,z] */
  mark(v) { if (Array.isArray(v)) return v; const P = this.perf.marks || {}; if (P[v]) return P[v]; if (v === 'ML') return [ML[0], ML[1]]; const m = this.marks[v]; if (m) return [m[0], m[1]]; throw new Error(`unknown mark ${v}`); }
  /** the walkers' ground: the stage ground plus the tops of the path's flat stones (the stage ground raises only a 0.85 m band of
   *  the path, the edge stones reach ~1.2 m: a foot beside the band would sink 1.2 cm into a stone). Read from the set's stone instances. */
  stoneGround() {
    let im = null; this.group.traverse((o) => { if (o.isInstancedMesh && o.geometry?.type === 'CylinderGeometry' && o.count > 100 && !im) im = o; });
    if (!im) return this.ground;
    const cell = 0.4, grid = new Map(), m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); const top = (im.geometry.parameters?.height ?? 0.024) / 2;
    for (let i = 0; i < im.count; i++) {
      im.getMatrixAt(i, m); m.decompose(p, q, sc); const ry = 2 * Math.atan2(q.y, q.w); const s = { x: p.x, z: p.z, a: sc.x, b: sc.z, c: cos(ry), si: sin(ry), y: p.y + top };
      const r = max(sc.x, sc.z) * 1.05; for (let gx = floor((p.x - r) / cell); gx <= floor((p.x + r) / cell); gx++) for (let gz = floor((p.z - r) / cell); gz <= floor((p.z + r) / cell); gz++) { const k = `${gx},${gz}`; (grid.get(k) || grid.set(k, []).get(k)).push(s); }
    }
    const base = this.ground;
    return (x, z) => { let h = base(x, z); const L = grid.get(`${floor(x / cell)},${floor(z / cell)}`); if (L) for (const s of L) { if (s.y <= h) continue; const dx = x - s.x, dz = z - s.z; const u = (dx * s.c - dz * s.si) / s.a, v = (dx * s.si + dz * s.c) / s.b; if (u * u + v * v <= 1.1) h = s.y; } return h; };
  }
  bake() {
    const P = this.perf; this.R = {}; this.H = {}; if (!this._stoneGround) { this._stoneGround = true; this.ground = this.stoneGround(); } this.feetGround = this.ground; /* one ground for walkers, animals and the checks */
    for (const n of NAMES) {
      const r = P.routes[n]; const spec = { start: this.mark(r.start), walks: r.walks.map(([a, b, ...pts]) => [a, b, ...pts.map((p) => this.mark(p))]), faces: r.faces };
      this.R[n] = new NaturalRoute(spec, this.feetGround, { end: END + 1, turnRate: 88 });
    }
    // the baby's laid state from Mary's lay and lift actions (pure)
    this.babyEvents = (P.actions.mary || []).filter((a) => a.type === 'lay' || a.type === 'lift')
      .map((a) => (a.type === 'lay' ? { start: a.contact + LAY.lower[0], fn: (t) => mjAt(t, a.contact + LAY.lower[0], a.contact) } : { start: a.off, fn: (t) => 1 - mjAt(t, a.off, a.off + LIFT.rise[1]) }))
      .sort((a, b) => a.start - b.start);
    for (const n of NAMES) {
      const spec = { name: n, ...(P.cast[n] || {}), beat: P.beat, sings: (t) => singing(n, t) };
      this.H[n] = new HumanBody(this.actors[n], spec, { route: this.R[n], lib: this.lib, ground: this.feetGround, solids: (t, who, side, ctx) => this.solidsFor(t, who, side, ctx), armMargin: (t, who) => this.armMarginFor(t, who), end: END + 1, gaze: P.gaze[n], emotion: P.emotion[n], actions: P.actions[n], approx: (target, t) => this.approx(target, t, n) });
    }
  }
  laid(t) { let k = 0; for (const e of this.babyEvents) { if (e.start > t) break; k = e.fn(t); } return k; }

  // ---------------------------------------------------------------- the stage interface the base class and the checks use
  heading(n, t) { return this.R?.[n] ? this.R[n].at(t).heading : super.heading(n, t); }
  rootOf(n, t) { if (!this.R?.[n]) return super.rootOf(n, t); const p = this.R[n].at(t).p; return V(p.x, p.y, p.z); }
  anchorOf(n, t) { return this.rootOf(n, t); }
  seatWindow() { return null; }
  holding(t) { return this.laid(t) < 0.5 ? 1 : 0; }

  /** approximate world points for the baked gaze timing and the chest (pure: no posed bones) */
  approx(target, t, who) {
    if (Array.isArray(target)) return target;
    const at = (n) => this.R[n].at(t);
    switch (target) {
      case 'mary': case 'joseph': { const r = at(target); return [r.p.x, r.p.y + this.actors[target].height * 0.9, r.p.z]; }
      case 'baby': { if (this.laid(t) >= 0.5) return BABY_HEAD_LAID; const r = at('mary'); const h = r.heading; return [r.p.x + sin(h) * 0.26 + cos(h) * 0.1, r.p.y + 0.82, r.p.z + cos(h) * 0.26 - sin(h) * 0.1]; }
      case 'manger': return [0, 0.8, -6.3];
      case 'star': return STAR;
      case 'lamb': { const p = this.J.lamb.at(t).p; return [p.x, p.y + 0.35, p.z]; }
      case 'cow': { const p = this.J.cow.at(t).p; return [p.x, p.y + 1.1, p.z]; }
      case 'gate': return [0.3, 1.0, 2.0];
      case 'hook': return HOOK;
      case 'ahead': { const r = at(who); return [r.p.x + sin(r.heading) * 3, r.p.y + 1.4, r.p.z + cos(r.heading) * 3]; }
      default: return [0, 1, 0];
    }
  }
  /** live world points at pose time (the baby, the heads and the animals are posed) */
  livePoint(target, t, who, cam) {
    if (Array.isArray(target)) return V(...target);
    if (target === 'mary' || target === 'joseph') return this.actors[target].headPoint();
    if (target === 'baby') return this.babyHead();
    if (target === 'ahead') return V(...this.approx('ahead', t, who));
    return this.point(target, t, cam, who);
  }

  // ---------------------------------------------------------------- the baby: carried in the crook of both arms, laid by her body
  babyPose(t) {
    const M = this.actors.mary; const k = this.laid(t); const d = this.H.mary.dir.at(t); const HOLD = this.perf.hold || { fwd: 0.15, dy: -0.15, tilt: 0.2 };
    const settle = d.lay ? 0.025 * (1 - d.lay.release) : 0; // hands under him: he rests 2.5 cm up and settles into the hay as they slide out
    const laid = { pos: V(MANGER_BABY.x, MANGER_BABY.y + settle, MANGER_BABY.z), quat: new THREE.Quaternion() };
    if (k >= 0.9999) return laid;
    const sp = M.pos('Spine2'); const q = M.b.Spine2.getWorldQuaternion(new THREE.Quaternion()).multiply(M.restQ.Spine2.clone().invert());
    const fw = V(0, 0, 1).applyQuaternion(q); const yaw = Math.atan2(fw.x, fw.z); const fwd = V(sin(yaw), 0, cos(yaw));
    const quat = new THREE.Quaternion().setFromAxisAngle(fwd, HOLD.tilt).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw + PI)); // head end (her left) raised in the crook of her arm
    const flex = this.H.mary.S?.flex || 0; // bent over (lifting, laying), her chest is further forward than its bone: he goes out with it
    const hold = { pos: sp.clone().addScaledVector(fwd, M.belly + HOLD.fwd + 0.07 * flex).add(V(0, HOLD.dy + 0.05 * flex, 0)), quat };
    if (k <= 0) return hold;
    // the body has already brought him low and forward (the bend); the arms finish: across first while high, then down onto the hay
    const pH = mj(k / 0.6), pV = mj((k - 0.3) / 0.7);
    const pos = V(lerp(hold.pos.x, laid.pos.x, pH), lerp(hold.pos.y, laid.pos.y, pV), lerp(hold.pos.z, laid.pos.z, pH));
    const over = clamp((pos.z + 6.1) / 0.12); if (k < 0.98) pos.y = max(pos.y, lerp(laid.pos.y, RIM_Y + 0.08, over)); // clear of the rim while crossing it
    return { pos, quat: hold.quat.clone().slerp(laid.quat, mj(k)) };
  }

  /** what each palm touches: the baby's grip points while carried/laid/lifted, the swaddle and rim for touches, the lantern */
  contactsFor(n, side, m, t) {
    const out = []; const add = (p, nv, f, c, w, name) => { if (w > 0.001) out.push({ p, n: nv, f, curl: c, w, name }); };
    const A = this.actors[n]; const d = this.H[n].dir.at(t); const O = V(MANGER_BABY.x, MANGER_BABY.y, MANGER_BABY.z);
    if (n === 'mary' && d.carry > 0.001) {
      const q = this.bp.quat; const zb = V(0, 0, 1).applyQuaternion(q); const grip = side === 'Left' ? this.baby.gripBack : this.baby.gripBottom;
      const g = grip.getWorldPosition(V()); const slide = d.lay ? d.lay.release : 0; const sh = min(1, 2 * slide), su = max(0, 2 * slide - 1);
      const p = g.clone().addScaledVector(zb, 0.05 + 0.20 * sh).add(V(0, -0.006 + 0.22 * su, 0));
      if (!(d.lay && d.lay.kind === 'lift')) p.addScaledVector(A.dir(m, 0, 0), 0.21 * (1 - d.carry)).addScaledVector(A.dir(0, 0, 1), 0.08 * (1 - d.carry));
      add(p, V(0, 1, 0), zb.clone().negate().setY(0).normalize(), 0.12 + 0.2 * slide, d.carry, 'baby');
    }
    for (const tc of d.touches) {
      if (tc.side !== side) continue; let r = null; const u = tc.u;
      if (tc.kind === 'stroke') r = { p: V(O.x + lerp(-0.02, 0.10, u) + 0.015 * sin(t * 2.4), O.y + SWADDLE_TOP, O.z + 0.02), n: V(0, -1, 0), f: V(0, 0, -1), curl: 0.08 };
      if (tc.kind === 'rimRock') r = { p: V(-0.57, RIM_Y, -6.2 + 0.012 * sin(t * 2 * PI / 1.95)), n: V(0, -1, 0), f: V(1, 0, 0), curl: 0.1 };
      if (tc.kind === 'tuck') r = { p: V(O.x + lerp(-0.1, 0.12, u), O.y + 0.13, O.z + 0.115) /* on the wrap's front side (z -6.199), not inside it */, n: V(0, -0.6, -0.8).normalize(), f: V(1, 0, 0), curl: 0.1 };
      if (!r) continue; r.p.z += 0.12 * tc.out; r.p.y += 0.1 * tc.out; // letting go: back and up, never down through the hay
      add(r.p, r.n, r.f, r.curl, tc.w, tc.kind);
    }
    if (n === 'joseph' && side === 'Right' && d.lantern) {
      const L = d.lantern; const hips = A.pos('Hips');
      // carried ahead of the right hip with the elbow bent (about 95 deg), forearm forward: the lantern hangs clear of the thigh and the robe
      const k = A.height / 1.66; const sh = A.pos('RightArm'); void hips;
      const carry = sh.addScaledVector(A.dir(-1, 0, 0), 0.05 * k).add(V(0, -0.22 * k, 0)).addScaledVector(A.dir(0, 0, 1), 0.36 * k);
      // to the hook: the palm brings the bail exactly under the hook (the lantern hangs 1.2 cm below the palm), then lets go back and down
      const p = carry.lerp(V(HOOK[0], HOOK[1] - 0.035, HOOK[2]), L.hang).addScaledVector(A.dir(-1, 0, 0.6).normalize(), 0.15 * Math.sin(Math.PI * L.hang)) /* the hand stays under the hook (fingers clear of it) and swings the lantern out round the shoulder on the way up */;
      { // letting go: first sideways off the lantern's axis toward his own shoulder (the hand must not come down through the cage), then down
        const away = A.pos('RightArm').sub(V(...HOOK)).setY(0); if (away.lengthSq() > 1e-6) away.normalize(); const m1 = mj(clamp(L.let / 0.6)); p.addScaledVector(away, 0.18 * m1 + 0.12 * mjAt(t, this.H.joseph.dir.of('lantern')[0].hang[1] + 0.55, this.H.joseph.dir.of('lantern')[0].hang[1] + 1.55)).addScaledVector(A.dir(0, 0, 1), 0.16 * m1).add(V(0, -0.55 * mjAt(t, this.H.joseph.dir.of('lantern')[0].hang[1] + 0.55, this.H.joseph.dir.of('lantern')[0].hang[1] + 1.55), 0)); } /* the drop over 1 s: faster flipped the raised elbow down in one frame */ /* diagonal: 19 cm off the lantern's axis, clear of his own chest, then down */
      add(p, A.dir(1, 0.9, 0).normalize(), A.dir(0, -0.25, 1).normalize(), 0.85 * (1 - L.let * 0.8), L.carry, 'lantern');
    }
    return out;
  }

  /** the arm guard's solids (human/Guard.js): the manger (rim boards, top 0.625), the hay mound, the laid baby in his wrap.
   *  Hands keep 1.5 cm off the rim and out of the wrap; while a hand holds the baby (lay, lift, carry) its fingers may go
   *  into the hay under him, so the hand solids fade with that contact's weight; the forearm and sleeve never enter the rim. */
  solidsFor(t, who, side, ctx) {
    const wH = 1 - (ctx?.babyW || 0); const laid = this.laid(t); const L = [];
    const manger = { kind: 'box', x0: -0.61, x1: 0.61, z0: -6.62, z1: -5.98, y0: 0, y1: 0.628, clear: 0.0175 };
    L.push({ ...manger, hands: false, w: 1 }, { ...manger, forearm: false, w: wH });
    L.push({ kind: 'ell', c: V(0, 0.5, -6.3), r: V(0.55, 0.25, 0.27), clear: 0.006, forearm: false, w: wH }); // the hay mound (top 0.75 in the middle)
    // the baby in his wrap, laid or carried: an ellipsoid in his own frame (measured once from the meshes). Free hands keep 0.8 cm
    // off him; a hand holding him may press 1.5 cm into the soft wrap (the cradle), never more.
    // the other person: torso (an ellipsoid in their own frame) and their arms (spheres along upper arm and forearm), 4 cm clear
    const other = NAMES.find((x) => x !== who); const O = this.actors[other];
    if (who === 'joseph' && O.pos('Hips').distanceTo(this.actors[who].pos('Hips')) < 1.2) { // Mary's arms are solved first each frame: only Joseph sees her current pose
      const hw = O.holder.matrixWorld; const inv = new THREE.Matrix4().copy(hw).invert(); const tc = O.pos('Spine1').applyMatrix4(inv);
      L.push({ kind: 'ell', c: tc, r: V(0.17, 0.3, 0.15), inv, mw: hw, clear: 0.04, w: 1 });
      for (const sd of ['Left', 'Right']) { const sh = O.pos(`${sd}Arm`), el = O.pos(`${sd}ForeArm`), wr = O.pos(`${sd}Hand`); for (const [a2, b2] of [[sh, el], [el, wr]]) for (const f of [0.25, 0.75]) L.push({ kind: 'ell', c: a2.clone().lerp(b2, f), r: V(0.06, 0.06, 0.06), clear: 0.04, w: 1 }); L.push({ kind: 'ell', c: wr.clone(), r: V(0.06, 0.06, 0.06), clear: 0.03, w: 1 }); }
    }
    // Joseph's lantern: hanging from his palm while carried, under the hook once hung (body 7-35 cm below its origin, r 8.5 cm)
    const lan = who === 'joseph' && side === 'Right' ? this.H.joseph.dir.of('lantern')[0] : null;
    if (lan && t < lan.hang[1] + 3) {
      const hung = t >= lan.hang[1] - 0.3; const o = hung ? V(...HOOK) : palmAt(this.actors.joseph, 'Right').add(V(0, 0.012, 0));
      L.push({ kind: 'ell', c: o.clone().add(V(0, -0.21, 0)), r: V(0.095, 0.16, 0.095), clear: 0.035, hands: hung && t > lan.hang[1] + 0.2, w: 1 });
    }
    const B = this.babyShape(); if (B) { const inv = B.inv(); for (const P of B.parts) L.push({ kind: 'ell', c: P.c, r: P.r, inv, mw: this.baby.group.matrixWorld, clear: lerp(0.008, 0.0, ctx?.babyW || 0), w: 1 }); }
    return L;
  }

  /** extra torso clearance for the arms (m): as Mary comes back up from a lay-down her elbows fold in against her chest; 3 cm more
   *  room from contact +1.0 to +2.2 s, blended in and out over 0.5 s (smooth, so the baked arm does not step) */
  armMarginFor(t, who) {
    if (who !== 'mary') return 0; let w = 0;
    for (const a of this.H.mary.dir.of('lay')) w = max(w, mjAt(t, a.contact + 0.5, a.contact + 1.0) * (1 - mjAt(t, a.contact + 2.2, a.contact + 2.7)));
    return 0.03 * w;
  }

  /** the baby's wrap as an ellipsoid in the baby group's frame: centre and radii from the bounding box of his meshes (measured once) */
  babyShape() {
    if (this._babyShape !== undefined) return this._babyShape;
    const g = this.baby?.group; if (!g) return (this._babyShape = null);
    // two solids measured from the real meshes: the swaddle (the lathe) and the head with its hair (every mesh beyond the swaddle's end)
    g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(); const v = V(); const boxOf = (o) => { const bb = new THREE.Box3(); const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { (o.isSkinnedMesh ? o.getVertexPosition(i, v) : v.fromBufferAttribute(P, i)).applyMatrix4(o.matrixWorld).applyMatrix4(inv); bb.expandByPoint(v); } return bb; };
    const meshes = []; g.traverse((o) => { if (o.isMesh && o.visible) meshes.push([o, boxOf(o)]); });
    const body = meshes.find(([o]) => o.geometry.type === 'LatheGeometry')?.[1] || meshes.reduce((a, [, b]) => a.union(b), new THREE.Box3());
    const head = new THREE.Box3(); for (const [, b] of meshes) if (b.getCenter(V()).x < body.min.x - 0.005) head.union(b);
    const part = (bb, k) => ({ c: bb.getCenter(V()), r: bb.getSize(V()).multiplyScalar(0.5 * k) });
    const parts = [part(body, 1.06)]; if (!head.isEmpty()) parts.push(part(head, 1.08)); // an ellipsoid inside a box misses the corners: a few % more
    const m4 = new THREE.Matrix4();
    return (this._babyShape = { parts, inv: () => m4.copy(g.matrixWorld).invert() });
  }

  /** declared contacts for the clipping gate, from the same action data that moves the hands */
  collision() {
    const contacts = []; const add = (a, from, to, b, reason, depth = 4) => contacts.push({ a, aPart: 'hand|forearm', b, from, to, maxDepthCm: depth, reason });
    const M = this.H.mary.dir;
    for (const a of M.of('carry')) add('mary', a.from - 0.2, a.to + 0.6, 'set:manger58Baby', 'Mary carries the baby in both arms (natural stage)');
    for (const w of M.contactWindows()) for (const b of ['set:manger58Baby', 'set:hayManger', 'set:linenCloth', 'set:manger58']) add('mary', w.from, w.to, b, `Mary ${w.kind}: lays, lifts, strokes or steadies the baby over the hay (natural stage)`);
    for (const w of M.contactWindows().filter((x) => x.kind === 'baby')) add('mary', w.from, w.to, 'set:hay', 'soft straw gives way under the sliding hands (natural stage)', 10);
    for (const a of this.H.joseph.dir.of('lantern')) add('joseph', -5, a.hang[1] + 2.4, 'set:lanternJoseph', 'Joseph carries and hangs his lantern (natural stage)');
    for (const w of this.H.joseph.dir.contactWindows()) add('joseph', w.from, w.to, 'set:manger58', 'Joseph rests a hand on the manger (natural stage)');
    for (const a of this.H.joseph.dir.of('lantern')) add('joseph', a.hang[0], a.hang[1] + 0.5, 'set:manger58', 'Joseph\'s hand holds the iron hook while he hangs the lantern on it and lets go (natural stage)', 3);
    return { contacts };
  }

  // ---------------------------------------------------------------- one frame
  /** keeps a free hand target out of the manger and the other person, CONTINUOUSLY: the old box push left through the nearest face,
   * which flips between faces from one frame to the next (the arm pops). Here the point leaves the box along the line back to the
   * person's own hips, by exactly the distance to the box face on that line: zero on the boundary, continuous inside. */
  avoid(A, p, n) {
    const h = A.pos('Hips');
    const out = (x0, x1, z0, z1, top) => {
      if (!(p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1 && p.y < top)) return;
      const d = V(h.x - p.x, 0, h.z - p.z); if (d.lengthSq() < 1e-8) d.set(0, 0, 1); d.normalize();
      const sx = Math.abs(d.x) < 1e-6 ? 9 : d.x > 0 ? (x1 - p.x) / d.x : (x0 - p.x) / d.x, sz = Math.abs(d.z) < 1e-6 ? 9 : d.z > 0 ? (z1 - p.z) / d.z : (z0 - p.z) / d.z;
      const s = min(sx, sz); const k = clamp((s - 0.3) / 0.25); // far inside: over the top instead, blended
      p.addScaledVector(d, s * (1 - k)); p.y += (top - p.y) * k;
    };
    out(-0.66, 0.66, -6.68, -5.93, 0.7);                                           // the manger: rim boards (z -6.61..-5.99, top 0.625) + the hand's radius
    const laid = this.laid(this.t); if (laid > 0.01) out(-0.5, 0.36, -6.55, -5.98, 0.7 + 0.25 * laid); // the laid baby in his wrap
    // the carried baby (Mary's arms): the other person's free hands keep 22 cm from his centre (radial, continuous)
    if (n === 'joseph' && this.bp && this.laid(this.t) < 0.99) { const c = this.bp.pos; const d = p.clone().sub(c); const l = d.length(); const r = 0.22 * (1 - this.laid(this.t)); if (l < r) { if (l < 1e-4) d.set(1, 0, 0); else d.multiplyScalar(1 / l); p.copy(c).addScaledVector(d, r); } }
    return this.avoidPerson(A, p, n);
  }

  /** pose every frame once with the live arm solvers and bake the arms (human/ArmBake.js): continuous arms whatever the solvers do */
  bakeArms(fps = 30) {
    const n = Math.ceil(END * fps) + 2; const t0 = Date.now();
    for (const nm of NAMES) { this.H[nm].arms = new ArmBake(n, fps, 0); }
    for (let i = 0; i < n; i++) {
      const t = i / fps; this.t = t;
      for (const nm of NAMES) this.H[nm].recording = i;
      this.poseRoots(t); for (const nm of NAMES) this.H[nm].poseBody(t); this.group.updateMatrixWorld(true);
      this.poseBaby(t);
      for (const nm of NAMES) { const A = this.actors[nm]; A.padExtra = 0.02; this.H[nm].poseArms(t, (side, m) => this.contactsFor(nm, side, m, t), (p) => this.avoid(A, p, nm)); }
    }
    this.armRepairs = {};
    for (const nm of NAMES) { this.H[nm].recording = null; this.armRepairs[nm] = this.H[nm].arms.finish(18); }
    this.armBakeMs = Date.now() - t0;
  }
  poseRoots(t) { for (const n of NAMES) { const A = this.actors[n]; const r = this.R[n].at(t); A.holder.position.set(r.p.x, r.p.y, r.p.z); A.holder.rotation.set(0, r.heading, 0); } this.group.updateMatrixWorld(true); }
  poseBaby(t) { const bp = this.babyPose(t); this.bp = bp; this.baby.group.position.copy(bp.pos); this.baby.group.quaternion.copy(bp.quat); this.baby.set(this.babyState(t)); this.baby.group.updateMatrixWorld(true); }

  pose(t, camera) {
    const cam = camera.position.clone(); this.set.update(t); this.t = t;
    for (const n of NAMES) { const A = this.actors[n]; const r = this.R[n].at(t); A.holder.position.set(r.p.x, r.p.y, r.p.z); A.holder.rotation.set(0, r.heading, 0); }
    this.group.updateMatrixWorld(true); this.used = {};
    for (const n of NAMES) this.H[n].poseBody(t);
    this.group.updateMatrixWorld(true);
    const bp = this.babyPose(t); this.bp = bp;
    this.baby.group.position.copy(bp.pos); this.baby.group.quaternion.copy(bp.quat);
    this.baby.set(this.babyState(t)); this.baby.group.updateMatrixWorld(true);
    if (this.hayProp?.level) this.hayProp.level(1);
    this.poseLamb(t); this.poseCow(t);
    this.group.updateMatrixWorld(true);
    const eyes = {};
    for (const n of NAMES) eyes[n] = this.H[n].poseHead(t, (target) => this.livePoint(target, t, n, cam));
    this.group.updateMatrixWorld(true);
    for (const n of NAMES) {
      const A = this.actors[n]; A.padExtra = 0.02;
      this.H[n].poseArms(t, (side, m) => this.contactsFor(n, side, m, t), (p) => this.avoid(A, p, n));
      this.used[n] = this.H[n].used;
    }
    this.group.updateMatrixWorld(true);
    for (const n of NAMES) this.face(n, t, eyes[n]);
    this.sec = { joseph: this.H.joseph.secondary(t), mary: this.H.mary.secondary(t) };
    this.placeLantern(t);
    this.group.updateMatrixWorld(true);
  }

  /** the lantern hangs from the palm and swings (baked pendulum); once hung it settles on the hook with a decaying swing */
  placeLantern(t) {
    const J = this.actors.joseph; const lan = this.H.joseph.dir.of('lantern')[0]; const d = this.H.joseph.dir.at(t); const s = this.sec?.joseph || { lanternX: 0, lanternZ: 0 };
    const hungAt = lan ? lan.hang[1] : -9;
    if (lan && t < hungAt) { const hang = d.lantern?.hang || 0; const p = palmAt(J, 'Right'); this.lantern.position.copy(p).add(V(0, 0.012, 0)).lerp(V(...HOOK), mjAt(t, hungAt - 0.3, hungAt)); /* in the hand; it settles onto the hook in the last 0.3 s */ this.lantern.rotation.set(s.lanternX * (1 - hang), 0, s.lanternZ * (1 - hang)); return; }
    const a = t - hungAt; this.lantern.position.set(...HOOK); this.lantern.rotation.set(0, 0, a > 0 && a < 6 ? 0.04 * Math.exp(-a * 1.2) * sin(2 * PI * 1.1 * a) : 0);
  }

  /** drawn face (CAST-08): mood in the eyes, brows and cheeks from the emotion layers; blinks from Idle + gaze shifts; the voice owns the mouth */
  face(n, t, eye) {
    const A = this.actors[n]; const F = this.H[n].S.e.face; const mary = n === 'mary';
    const sings = singing(n, t); const mouth = sings ? this.mouth(t) : null; const talk = mouth ? Object.values(mouth).reduce((a, v) => max(a, v), 0) : 0;
    const x = t * 60, k = floor(x); const env = k >= 0 && k < DATA.env60.length - 1 ? lerp(DATA.env60[k], DATA.env60[k + 1], x - k) : 0; const voice = sings ? clamp(env) : 0;
    const soft = mary && t > 283.5 ? mjAt(t, 283.5, 286.0) * 0.8 : 0;
    const sm = clamp(((mary ? 0.42 : 0.3) + F.smile + (humming(n, t) ? 0.05 : 0)) * (1 - talk * 0.22));
    const lid = (mary ? 0.05 : 0.04) + F.lids + soft * 0.3; const shut = max(eye.blink, soft * 0.3);
    const w = {
      eyeBlinkLeft: shut, eyeBlinkRight: shut, eyeSquintLeft: lid, eyeSquintRight: lid, cheekSquintLeft: 0.1 + sm * 0.3 + F.cheek, cheekSquintRight: 0.1 + sm * 0.3 + F.cheek,
      browInnerUp: clamp(0.06 + F.brow * 0.6 + F.browInner + voice * 0.18), browOuterUpLeft: clamp(0.08 + F.brow + voice * 0.3), browOuterUpRight: clamp(0.08 + F.brow + voice * 0.3),
      eyeWideLeft: F.wide * (1 - shut), eyeWideRight: F.wide * (1 - shut), mouthSmileLeft: clamp(sm * 1.03), mouthSmileRight: clamp(sm * 0.97), jawOpen: F.jaw,
    };
    if (eye.eyeYaw > 0.02) w.eyeLookLeft = 0.6 * min(1, eye.eyeYaw / 0.45); if (eye.eyeYaw < -0.02) w.eyeLookRight = 0.6 * min(1, -eye.eyeYaw / 0.45);
    if (eye.eyePitch > 0.02) w.eyeLookDown = 0.5 * min(1, eye.eyePitch / 0.3); if (eye.eyePitch < -0.02) w.eyeLookUp = 0.6 * min(1, -eye.eyePitch / 0.4);
    if (mouth) { w.jawOpen = 0; for (const [kk, v] of Object.entries(mouth)) w[kk] = max(w[kk] || 0, v); }
    for (const kk of Object.keys(w)) w[kk] = clamp(w[kk]);
    for (const side of ['Left', 'Right']) { const b = w[`eyeBlink${side}`]; if (b) w[`eyeSquint${side}`] *= 1 - b; }
    A.face(w);
  }
}
