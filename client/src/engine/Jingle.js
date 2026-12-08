// Ep 44 "Jingle Bells": The Christmas Table Ride. Opt-in: shots with setting.jingle. One continuous performance as a function
// of song time on one set; shots only choose cameras (projects/ep44-jingle-bells/DIRECTION-PLAN.md and PLAN-B).
import * as THREE from 'three';
import DATA from './jingle-data.json';
import { loadBiped, loadQuad, visemeTrack, mouthAt, VISEMES, clamp, ease, ramp, bump } from './JingleActors.js';
import { buildSet, mesh, box, mat, felt, brass, silver, bellShape, rnd } from './JingleSet.js';
import { makeRoad, sleighFrame, toWorld, buildSleigh, dressPony, makeLine } from './JingleRide.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const YQ = (a) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
const { PI, sin, cos, abs, max, min, floor, hypot, atan2 } = Math;

const CFG = {
  jingle: { H: 1.55, head: 0.31, stride: 0.66, jaw: 0.9, sit: [-0.76, 0.33], seatY: 0.35, gap: [-0.15, 0.98], phase: 0.0, size: 1 },
  pip: { H: 0.93, head: 0.42, stride: 0.42, jaw: 0.78, sit: [0.43, 0.33], seatY: 0.27, gap: [0.87, 0.98], phase: 0.35, size: 0.8 },
  bo: { H: 1.08, head: 0.38, stride: 0.36, jaw: 0.8, sit: [0.43, -0.33], seatY: 0.28, gap: [0.87, -0.98], phase: 0.15, size: 1.15 },
  bright: { H: 1.1, head: 0.38, stride: 0.38, jaw: 0.78, sit: [-0.76, -0.33], seatY: 0.37, gap: [-0.15, -0.98], phase: 0.25, size: 0.95 },
};
const FLOOR = 0.15;

// ---------------------------------------------------------------- the beat (half-beat grid measured from the song)
const B = DATA.beats;
function beat(t) {
  let i = 0; let lo = 0, hi = B.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (B[m] <= t) lo = m; else hi = m - 1; }
  i = lo; const a = B[i], b = B[i + 1] ?? a + 0.41;
  return { i, f: clamp((t - a) / (b - a)) };
}
/** +1 / -1 swing that reaches its peak on every half beat */
const shakeWave = (t) => { const { i, f } = beat(t); return (i % 2 ? -1 : 1) * cos(PI * f); };
const bounce = (t) => { const { f } = beat(t); return abs(sin(PI * f)); };
const sway = (t, ph = 0) => { const { i, f } = beat(t - ph); return sin((i + f) * PI / 4); };

/** value from keys [[t, v], ...] with a blend of dur seconds into each new value */
function key(keys, t, dur = 0.4) {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [kt, kv, d = dur] = keys[i]; if (t < kt) break; v += (kv - v) * ramp(t, kt, kt + d); }
  return v;
}
function polyline(pts, u) {
  const L = []; let total = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); L.push(d); total += d; }
  let s = clamp(u, 0, total);
  for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { const w = L[i] ? s / L[i] : 0; return { p: pts[i].clone().lerp(pts[i + 1], w), dir: pts[i + 1].clone().sub(pts[i]).normalize(), total }; } s -= L[i]; }
  return { p: pts[0].clone(), dir: V(0, 0, 1), total: 0 };
}
const yawOf = (d) => atan2(d.x, d.z);
const angLerp = (a, b, w) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return a + d * w; };

export class JingleStage {
  static async create(env = null) {
    const s = new JingleStage();
    s.env = env; // loudness of the vocal range, from the engine
    const [jingle, pip, bo, bright, pony] = await Promise.all([
      loadBiped('jingle', 1.55, 0.31), loadBiped('pip', 0.93, 0.42), loadBiped('bo', 1.08, 0.38), loadBiped('bright', 1.10, 0.38), loadQuad('bobtail', 1.1, 1.3),
    ]);
    s.actors = { jingle, pip, bo, bright };
    s.pony = pony;
    s.group = new THREE.Group();
    const set = buildSet(); s.set = set.anim; s.group.add(set.group);
    s.road = makeRoad(); set.anim.runner(s.road.curve);
    s.sleigh = buildSleigh(); s.group.add(s.sleigh.group);
    for (const a of Object.values(s.actors)) s.group.add(a.holder);
    s.group.add(pony.holder);
    s.harness = dressPony(pony);
    s.track = visemeTrack(DATA.words);
    s.dressUp(); s.plan();
    s.headPoint = (n) => s.actors[n].headW;
    return s;
  }

  environment(pmrem) {
    const sc = new THREE.Scene(); sc.background = new THREE.Color('#dfe6ee');
    const panel = (c, i, p, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); sc.add(m); };
    panel('#ffffff', 2.4, [3, 8, 6], 8, 5); panel('#cfe3f5', 1.5, [0, 4, -10], 14, 6); panel('#ffffff', 1.2, [-9, 3, 2], 4, 6); panel('#8c7b66', 1, [0, -8, 0], 20, 20);
    this.envMap = pmrem.fromScene(sc, 0.03).texture;
  }

  // ------------------------------------------------------------ extra props
  dressUp() {
    const G = this.group; const A = this.actors;
    // Mr. Jingle's strap of brass bells across the chest
    const J = A.jingle; const r = J.rest; const strap = new THREE.Group();
    const tr = J.H * 0.104;
    const curve = new THREE.CatmullRomCurve3([V(J.shX * 0.75, J.shY + J.H * 0.012, tr * 0.5), V(J.shX * 0.3, J.shY - J.H * 0.05, tr * 0.93), V(-J.shX * 0.2, J.hipY + (J.shY - J.hipY) * 0.5, tr * 1.04), V(-J.shX * 0.65, J.hipY + (J.shY - J.hipY) * 0.22, tr * 0.9)]);
    mesh(new THREE.TubeGeometry(curve, 30, 0.022, 8), felt('#7a5236'), [0, 0, 0], [0, 0, 0], strap);
    this.strapBells = [];
    for (let i = 0; i < 5; i++) { const p = curve.getPointAt(0.12 + i * 0.19); const b = bellShape(0.05, brass()); b.position.copy(p).add(V(0, -0.045, 0.028)); strap.add(b); this.strapBells.push(b); }
    J.attach('Spine1', strap, V(0, 0, 0));
    // hand bells (they start in the basket; Bright carries her own)
    this.bells = {};
    for (const [n, m, c] of [['pip', brass(), '#c8323c'], ['bo', brass(), '#3e6fb5'], ['bright', silver(), '#b9a4ee']]) {
      const g = new THREE.Group(); const b = bellShape(0.13, m); b.position.y = -0.15; g.add(b);
      mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 10), felt(c), [0, 0.01, 0], [0, 0, 0], g);
      mesh(new THREE.SphereGeometry(0.028, 12, 8), felt(c), [0, 0.07, 0], [0, 0, 0], g);
      G.add(g); this.bells[n] = g;
    }
    // reins, shafts, bell ribbon, cracker
    this.reins = [makeLine(G, 4, 0.012, felt('#c8323c')), makeLine(G, 4, 0.012, felt('#c8323c'))];
    this.shafts = [makeLine(G, 1, 0.03, mat('#f6f1e6', { roughness: 0.4 })), makeLine(G, 1, 0.03, mat('#f6f1e6', { roughness: 0.4 }))];
    this.ribbon = makeLine(G, 6, 0.022, felt('#b01e30'));
    this.tassel = mesh(new THREE.ConeGeometry(0.07, 0.17, 14), felt('#b01e30'), [0, 0, 0], [0, 0, 0], G);
    const paper = felt('#c8323c'), gold = brass();
    this.cracker = [0, 1].map(() => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.13, 16), paper, [0, 0, 0], [0, 0, PI / 2], g); mesh(new THREE.TorusGeometry(0.046, 0.009, 8, 20), gold, [-0.035, 0, 0], [0, PI / 2, 0], g); mesh(new THREE.ConeGeometry(0.045, 0.06, 14, 1, true), felt('#fffaf2', { side: THREE.DoubleSide }), [-0.095, 0, 0], [0, 0, -PI / 2], g); G.add(g); return g; });
    // Pip's sugar cube
    this.cube = mesh(box(0.14, 0.14, 0.14, 0.022), mat('#fffdf8', { roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.12 }), [0, 0, 0], [0, 0, 0], G);
    // snow caps that land on every head in the drift
    this.caps = {};
    for (const [n, a] of Object.entries(A)) {
      const cap = new THREE.Group(); const r = a.headRx;
      for (let i = 0; i < 9; i++) mesh(new THREE.SphereGeometry(r * (0.2 + rnd(i, 3) * 0.12), 12, 10), felt('#fbfdff', { roughness: 1 }), [(rnd(i, 1) - 0.5) * r * 0.9, rnd(i, 2) * r * 0.06 - abs(rnd(i, 1) - 0.5) * r * 0.3, (rnd(i, 4) - 0.5) * r * 0.8], [0, 0, 0], cap).scale.y = 0.6;
      a.attach('Head', cap, V(0, a.H + (n === 'jingle' ? 0.13 : n === 'bo' ? 0.045 : 0.015), 0)); this.caps[n] = cap; cap.visible = false;
    }
    // particle bursts
    const burst = (n, size, colors) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(size, size * 0.3, size * 0.7), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.15 }), n); m.frustumCulled = false; m.visible = false; for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(colors[i % colors.length])); G.add(m); return m; };
    this.puff = burst(420, 0.06, ['#ffffff', '#f2f7ff']);
    this.confetti = burst(170, 0.05, ['#c8323c', '#f6c945', '#3e6fb5', '#9db8a0', '#e8718f']);
    this.spray = burst(240, 0.022, ['#ffffff']);
    this.sparks = burst(60, 0.045, ['#fff6d0', '#ffffff', '#ffe08a']);
    // small warm practical light for the finale
    this.bellLight = new THREE.PointLight('#fff3dc', 0, 5, 1.7); this.bellLight.position.set(29.6, 2.0, 2.6); G.add(this.bellLight);
  }

  // ------------------------------------------------------------ where everyone is
  gapPoint(name, t, outer = 1) { const F = sleighFrame(this.road, t); const [x, z] = CFG[name].gap; const p = V(x, 0, z * outer).applyQuaternion(F.q).add(F.pos); p.y = 0.05; return p; }

  plan() {
    const feed = this.feedSpot();
    this.feed = feed;
    const g = (n, t) => this.gapPoint(n, t);
    this.script = {
      jingle: [{ start: V(-31.2, 0, 1.0), yaw: PI / 2 },
        { walk: [4.7, 10.5], via: [V(-29.7, 0, 1.05), V(-28.5, 0, 2.35), g('jingle', 11)] },
        { board: [10.6, 11.95] },
        { alight: [94.9, 96.1] },
        { walk: [96.2, 99.2], via: [V(16.9, 0, 2.2), V(18.5, 0, 2.15)], face: V(19.6, 0, 3.6) },
        { walk: [113.4, 115.5], via: [V(17.2, 0, 2.2), g('jingle', 116)] },
        { board: [115.55, 116.9] }],
      pip: [{ start: V(-12.5, 0, 3.78), yaw: PI },
        { walk: [31.4, 32.7], via: [V(-12.5, 0, 3.1)], face: V(-12.4, 0, 1) },
        { walk: [35.8, 39.25], via: [V(-12.2, 0, 2.65), g('pip', 40)] },
        { board: [39.35, 41.1] },
        { alight: [95.95, 96.85] },
        { walk: [96.85, 99.5], via: [V((g('pip', 97).x + feed.x) / 2, 0, 2.0), V(feed.x + 0.22, 0, 1.55), feed], face: V(feed.x - 0.55, 0, feed.z + 0.75) },
        { walk: [110.4, 113.3], via: [V(feed.x + 0.22, 0, 1.55), V((g('pip', 114).x + feed.x) / 2, 0, 2.05), g('pip', 114)] },
        { board: [113.45, 114.85] }],
      bo: [{ start: V(-2.5, 0, -2.75), yaw: 0 },
        { walk: [47.6, 51.2], via: [V(-2.45, 0, -1.4), V(-2.35, 0, -0.65)], face: V(-2.35, 0, 1) },
        { walk: [51.6, 52.5], via: [g('bo', 53)] },
        { board: [52.55, 54.1] }],
      bright: [{ start: V(9.35, 0, -2.45), yaw: 0 },
        { walk: [74.7, 78.1], via: [V(9.4, 0, -1.45), V(9.0, 0, -0.6), g('bright', 78)] },
        { board: [78.15, 79.45] }],
    };
  }

  feedSpot() {
    this.posePony(101.5);
    const m = this.pony.muzzleW;
    return V(m.x + 0.3, 0, m.z - 0.14); // east of the muzzle, so her face turns to the south lenses
  }

  /** {pos, quat, sit 0..1, walk: {dist, w}, seated} */
  placeOf(name, t) {
    const C = CFG[name]; const list = this.script[name];
    let tilt = null; let tiltW = 0; let pos = list[0].start.clone(); let yaw = list[0].yaw; let sit = 0; let walking = 0; let dist = 0; let inSleigh = false; let path = null;
    for (let i = 1; i < list.length; i++) {
      const e = list[i];
      if (e.walk) {
        const [a, b] = e.walk;
        const pts = [pos.clone(), ...e.via];
        if (t < a) break;
        const L = polyline(pts, 1e9).total;
        const u = clamp((t - a) / (b - a)); const r = min(0.18, 0.5 / (b - a));
        const k = u < r ? (u * u) / (2 * r) : u > 1 - r ? 1 - r - (1 - u) * (1 - u) / (2 * r) : u - r / 2;
        const s = L * k / (1 - r);
        const q = polyline(pts, s);
        const startYaw = yaw;
        const heading = polyline(pts, s + 0.28).p.sub(polyline(pts, s - 0.28).p);
        yaw = angLerp(startYaw, yawOf(heading.lengthSq() > 1e-6 ? heading : q.dir), ramp(t, a - 0.1, a + 0.55));
        if (t >= b) { const end = pts[pts.length - 1]; const last = yawOf(end.clone().sub(pts[pts.length - 2])); yaw = e.face ? angLerp(last, yawOf(e.face.clone().sub(end).setY(0)), ramp(t, b, b + 0.8)) : last; pos = end.clone(); }
        else { pos = q.p; walking = bump(t, a, b, 0.3); dist = s; path = { pts, s }; break; }
      } else if (e.board) {
        const [a, b] = e.board; if (t < a) break;
        const F = sleighFrame(this.road, t);
        const gap = this.gapPoint(name, t);
        const inside = toWorld(F, C.sit[0] + 0.04, FLOOR, C.sit[1]);
        const seatYaw = yawOf(V(1, 0, 0).applyQuaternion(F.q));
        const u = clamp((t - a) / (b - a));
        const w1 = ease(u / 0.6); const w2 = ease((u - 0.5) / 0.5);
        const from = pos.clone().lerp(gap, 0);
        pos = from.lerp(inside, w1); pos.y += sin(PI * w1) * 0.34;
        yaw = angLerp(yaw, seatYaw, ease((u - 0.25) / 0.5));
        sit = w2; inSleigh = u >= 0.999; tilt = F.full.clone().multiply(YQ(PI / 2)); tiltW = w2;
        if (u < 0.999) break;
        yaw = seatYaw; tilt = null;
      } else if (e.alight) {
        const [a, b] = e.alight; if (t < a) break;
        const F = sleighFrame(this.road, t);
        const gap = this.gapPoint(name, t);
        const inside = toWorld(F, C.sit[0] + 0.04, FLOOR, C.sit[1]);
        const u = clamp((t - a) / (b - a)); const w1 = ease(u / 0.45); const w2 = ease((u - 0.4) / 0.6);
        const outYaw = yawOf(gap.clone().sub(inside).setY(0));
        yaw = angLerp(yawOf(V(1, 0, 0).applyQuaternion(F.q)), outYaw, w1);
        pos = inside.clone().lerp(gap, w2); pos.y += sin(PI * w2) * 0.34;
        sit = 1 - w1; inSleigh = false; tilt = F.full.clone().multiply(F.q.clone().invert()).multiply(YQ(yaw)); tiltW = 1 - w2; // lean with the tipped sleigh until stepped out
        if (u < 0.999) break;
        pos = gap.clone(); yaw = outYaw; tilt = null;
      }
    }
    let quat = YQ(yaw);
    if (tilt) quat.slerp(tilt, tiltW);
    if (inSleigh) {
      const F = sleighFrame(this.road, t);
      pos = toWorld(F, C.sit[0] + 0.04, FLOOR, C.sit[1]);
      quat = F.full.clone().multiply(YQ(PI / 2));
      sit = 1;
    }
    return { pos, quat, sit, walking, dist, path, inSleigh };
  }

  // ------------------------------------------------------------ the pony
  posePony(t) {
    const R = this.road; const P = this.pony; const H = P.H;
    const s = R.sAt(t) + 3.0;
    const p = R.point(s);
    const d = R.point(s + 0.5).sub(R.point(s - 0.5)).setY(0).normalize();
    const drift = ramp(t, 89.4, 90.6) * (1 - ramp(t, 119.3, 120.4));
    p.y = 0.045 - 0.14 * drift;
    P.place(p, YQ(yawOf(d)));
    const speed = R.speed(t); const moving = clamp(speed / 0.2);
    const size = P.holder.scale.x; const L = 0.84 * size; const duty = 0.6;
    const feet = P.legs.map((leg, i) => {
      const off = [0, 0.5, 0.5, 0][i];
      const u = (s) / L + off; const k = floor(u); const f = u - k;
      const plant = (n) => (n - off) * L + duty * L / 2;
      let fs = plant(k); let lift = 0;
      if (f >= duty) { const w = (f - duty) / (1 - duty); fs = plant(k) + (plant(k + 1) - plant(k)) * ease(w); lift = sin(PI * w) * 0.13 * size; }
      const bodyS = s + (fs - s) * moving;
      const tn = R.tangent(bodyS + leg.home.z * size); const side = V(tn.z, 0, -tn.x);
      const w = R.point(bodyS + leg.home.z * size).addScaledVector(side, leg.home.x * size); w.y = 0.045 + leg.home.y * size - drift * 0.2 + lift * moving;
      if (i < 2 && t > 129.52 && t < 130.1 && i === 0) w.y += sin(PI * clamp((t - 129.52) / 0.5)) * 0.16;
      return P.toLocal(w);
    });
    const tired = bump(t, 80.6, 86.0, 1.0); const eat = bump(t, 99.6, 104.6, 0.9); const proud = bump(t, 63.6, 67.6, 0.8) + bump(t, 122.3, 126, 0.6);
    const nod = (t > 39 && t < 64) || (t > 94 && t < 106) || t > 132.3 ? bounce(t * 1) * 0.045 : 0;
    const bellsWord = DATA.words.some((w) => w.w === 'bells' && t > w.s && t < w.s + 0.32);
    const nibble = eat * bump(t, 102.7, 104.0, 0.2) * abs(sin(t * 13)) * 0.1;
    const neck = 0.04 + tired * 0.34 + eat * 0.58 - proud * 0.14 + nod + sin(s * PI * 2 / L * 2) * 0.03 * moving;
    const look = key([[0, 0], [2.0, 0.45, 0.8], [11.6, 0, 0.7], [33, -0.4, 0.8], [39.5, -0.9, 0.8], [42, 0, 0.8], [85.6, -0.35, 0.5], [89, 0, 0.8], [106.8, 0.35, 1], [113, 0, 1], [140.6, -0.8, 1.2]], t);
    const ears = bump(t, 84.1, 85.8, 0.5) * 0.75 + tired * 0.25 + (bellsWord ? 0.28 * abs(sin(t * 18)) : 0) - bump(t, 85.7, 89, 0.3) * 0.15;
    P.pose({
      body: [0.012 * abs(sin(s * PI / L * 2)) * moving + 0.006 * sin(t * 2.2) - 0.02 * tired, 0.02 * tired],
      neck, head: [eat * 0.12 + nibble - proud * 0.06, look, bellsWord ? 0.05 : 0], ears,
      tail: [sin(t * 3.1) * 0.1 - 0.12 * proud - (t > 26.8 && t < 27.5 ? 0.5 * sin(PI * (t - 26.8) / 0.7) : 0), shakeWave(t) * (0.12 + 0.22 * moving) + (t > 119.6 && t < 122.3 ? sin(t * 15) * 0.4 : 0)],
      feet,
    });
    this.ponyFrame = { p, d, s };
    this.harness.tailBell.rotation.z = shakeWave(t) * (moving * 0.5 + (t > 26.8 && t < 31 ? 0.7 : 0) + (t > 105.2 && t < 106.4 ? 0.8 : 0));
  }

  // ------------------------------------------------------------ one person
  /** named hand positions in the character's own space; side m: +1 left, -1 right */
  hand(name, pose, m, t) {
    const A = this.actors[name]; const L = A.arm; const sh = A.shY; const x = A.shX; const clear = A.headRx + A.H * 0.06;
    const w = shakeWave(t);
    switch (pose) {
      case 'rest': return V(m * (x + L * 0.3), sh - L * 0.87, L * 0.1);
      case 'lap': return V(m * (x * 0.75), A.hipY + A.H * 0.05, L * 0.58);
      case 'chest': return V(m * x * 0.75, sh - L * 0.2, L * 0.62);
      case 'ready': return V(m * x * 0.7, sh - L * 0.38, L * 0.62);
      case 'shake': return V(m * (x * 0.95 + 0.02), sh - L * 0.14 + w * m * 0.0 + w * L * 0.1, L * 0.68);
      case 'soft': return V(m * x * 0.9, sh - L * 0.34 + w * L * 0.035, L * 0.66);
      case 'high': return V(m * max(clear, x + L * 0.72), sh + L * 0.18 + w * L * 0.12, L * 0.3);
      case 'reach': return V(m * x * 1.15, sh - L * 0.08, L * 0.95);
      case 'wide': return V(m * max(clear, x + L * 0.85), sh - L * 0.05, L * 0.28);
      case 'low': return V(m * x * 0.6, sh - L * 0.72, L * 0.5);
      case 'reins': return V(m * A.H * 0.07, sh - L * 0.55 + bounce(t) * 0.012, L * 0.72);
      case 'palm': return V(m * (x + L * 0.45), sh - L * 0.38, L * 0.72);
      case 'point': return V(m * (x + L * 0.1), sh + L * 0.05, L * 0.94);
      case 'heart': return V(m * 0.02, sh - L * 0.3, A.H * 0.135);
      case 'belly': return V(m * A.H * 0.07, A.hipY + (sh - A.hipY) * 0.4, A.H * 0.135);
      case 'once': return V(m * (x + L * 0.75), sh - L * 0.06, L * 0.4);
      case 'wave': return V(m * max(clear + 0.03, x + L * 0.65) + sin(t * 7.2 + (m > 0 ? 0 : 1)) * L * 0.16, sh + L * 0.28, L * 0.3);
      case 'clap': return V(m * (0.03 + 0.11 * (1 - bump(t, 129.46, 129.8, 0.12))), sh - L * 0.3, L * 0.7);
      case 'clapLoop': return V(m * (0.03 + 0.09 * abs(sin(t * 7.7))), sh - L * 0.3, L * 0.68);
      case 'cheer': return V(m * max(clear, x + L * 0.62), sh + L * 0.34 + bounce(t) * 0.03, L * 0.42);
      default: return V(m * (x + L * 0.3), sh - L * 0.87, L * 0.1);
    }
  }
  /** keys: [[t, left pose, right pose, blend seconds]] */
  hands(name, keys, t) {
    const out = [];
    for (const [i, m] of [[1, 1], [2, -1]]) {
      let v = this.hand(name, keys[0][i], m, t);
      for (let k = 1; k < keys.length; k++) { const [kt, , , d = 0.45] = keys[k]; if (t < kt) break; const w = ramp(t, kt, kt + d); if (w >= 1) v = this.hand(name, keys[k][i], m, t); else v.lerp(this.hand(name, keys[k][i], m, t), w); }
      out.push(v);
    }
    return out;
  }

  handKeys(name) {
    const J = [[0, 'rest', 'rest'], [11.9, 'reins', 'reins', 0.4], [16.1, 'reins', 'point'], [18.3, 'reins', 'reins'], [22.1, 'belly', 'belly', 0.5], [25.6, 'reins', 'reins'], [27.4, 'reins', 'once'], [30.2, 'reins', 'reins'],
      [33.6, 'reins', 'palm'], [36.8, 'reins', 'reins'], [38.5, 'ready', 'ready'], [39.0, 'shake', 'shake', 0.25], [40.8, 'reach', 'reach', 0.25], [42.4, 'low', 'low', 0.3], [43.4, 'wide', 'wide', 0.7], [45.3, 'reins', 'reins'],
      [52.0, 'reins', 'shake', 0.25], [55.3, 'reins', 'high', 0.5], [58.2, 'reins', 'reins'], [60.7, 'reins', 'shake'], [64.0, 'reins', 'reins'], [67.6, 'reins', 'once', 0.6], [70.8, 'reins', 'reins'], [71.6, 'heart', 'reins'], [73.0, 'reins', 'palm'], [76.2, 'reins', 'reins'],
      [94.1, 'chest', 'wide', 0.5], [96.0, 'rest', 'rest'], [97.8, 'belly', 'rest'], [99.8, 'clapLoop', 'clapLoop'], [101.4, 'rest', 'rest'], [102.2, 'chest', 'chest'], [105.2, 'clapLoop', 'clapLoop'], [106.5, 'rest', 'rest'],
      [107.4, 'rest', 'once', 0.8], [110.0, 'rest', 'palm', 0.5], [112.6, 'rest', 'rest'], [116.8, 'soft', 'soft', 0.8], [119.2, 'reins', 'reins'], [129.46, 'clap', 'clap', 0.12], [129.9, 'reins', 'reins', 0.35],
      [132.2, 'shake', 'shake', 0.3], [135.0, 'reach', 'reach', 0.3], [136.5, 'high', 'high', 0.4], [138.8, 'lap', 'wave', 0.6], [145.6, 'lap', 'lap', 0.8]];
    const P = [[0, 'rest', 'rest'], [30.9, 'heart', 'heart'], [33.9, 'rest', 'wave'], [35.4, 'rest', 'rest'], [41.0, 'lap', 'lap'], [41.9, 'heart', 'lap', 0.3], [43.7, 'shake', 'lap', 0.25], [45.4, 'heart', 'lap'], [47.7, 'shake', 'lap'], [49.0, 'chest', 'lap'], [50.0, 'shake', 'lap'], [51.2, 'heart', 'lap'],
      [52.0, 'shake', 'shake'], [55.4, 'high', 'high', 0.5], [58.4, 'chest', 'lap'], [59.2, 'shake', 'lap'], [60.5, 'heart', 'lap'], [62.9, 'high', 'high'], [64.3, 'heart', 'lap'], [80.5, 'lap', 'lap'], [84.3, 'heart', 'heart'], [88.0, 'lap', 'lap'], [90.6, 'wide', 'wide', 0.3], [93.0, 'belly', 'belly'],
      [94.2, 'shake', 'wave'], [96.3, 'rest', 'rest'], [105.15, 'clapLoop', 'clapLoop', 0.2], [106.7, 'rest', 'rest'], [107.2, 'heart', 'rest'], [115.2, 'soft', 'lap'], [119.4, 'shake', 'lap'], [122.2, 'high', 'high'], [125.4, 'soft', 'lap'],
      [129.46, 'clap', 'clap', 0.15], [130.4, 'heart', 'lap'], [132.3, 'shake', 'lap'], [133.8, 'shake', 'reach', 0.35], [136.6, 'high', 'high', 0.4], [138.9, 'wave', 'lap', 0.5], [145.7, 'heart', 'heart', 0.8]];
    const O = [[0, 'rest', 'rest'], [50.2, 'rest', 'wave'], [51.6, 'rest', 'rest'], [54.0, 'lap', 'shake', 0.25], [55.4, 'high', 'high', 0.5], [58.5, 'lap', 'chest'], [60.7, 'lap', 'shake'], [62.0, 'lap', 'chest'], [63.0, 'high', 'high'], [64.4, 'lap', 'lap'], [80.9, 'low', 'low', 0.8], [83.6, 'lap', 'lap'], [90.6, 'high', 'high', 0.3], [93.0, 'belly', 'belly'],
      [94.2, 'shake', 'shake'], [100.4, 'high', 'high'], [103.5, 'shake', 'shake'], [106.4, 'lap', 'lap'], [107.3, 'once', 'lap', 0.8], [110.0, 'cheer', 'cheer', 0.4], [112.4, 'lap', 'lap'], [113.8, 'wave', 'lap'], [115.8, 'lap', 'soft'], [119.5, 'shake', 'shake'], [122.2, 'high', 'high'], [125.4, 'lap', 'lap'],
      [129.46, 'clap', 'clap', 0.15], [130.6, 'cheer', 'cheer'], [132.3, 'shake', 'shake'], [136.5, 'high', 'high', 0.4], [138.9, 'wave', 'wave', 0.5], [145.6, 'lap', 'lap', 0.8]];
    const R = [[0, 'chest', 'chest'], [74.8, 'rest', 'chest'], [79.5, 'lap', 'chest'], [90.6, 'high', 'high', 0.35], [93.0, 'lap', 'belly'], [94.2, 'shake', 'shake'], [100.4, 'wide', 'high'], [103.5, 'shake', 'shake'], [106.5, 'lap', 'chest'], [110.0, 'cheer', 'cheer'], [112.5, 'lap', 'chest'], [115.8, 'lap', 'soft'], [119.5, 'lap', 'shake'], [122.2, 'wide', 'high'], [125.3, 'lap', 'chest'],
      [129.46, 'clap', 'clap', 0.15], [130.1, 'reins', 'reins', 0.3], [136.5, 'reins', 'high', 0.4], [138.9, 'reins', 'wave', 0.5], [145.6, 'reins', 'lap', 0.8]];
    return { jingle: J, pip: P, bo: O, bright: R }[name];
  }

  singsWord(name, w) {
    if (name === 'jingle') return true;
    const l = w.line;
    if (l >= 8 && l <= 11) return name === 'pip' && w.s >= 42.4;
    if (l >= 12 && l <= 15) return name === 'pip' || (name === 'bo' && w.s >= 53.7); // only once aboard
    if (l >= 24 && l <= 27) return name !== 'jingle' && !(name === 'pip' && w.s > 96.3 && w.s < 99.6); // she is busy walking to the pony
    if (l >= 36) return true;
    return false;
  }

  gazeTarget(name, t, camera) {
    const A = this.actors; const cam = camera ? camera.position : V(0, 1, 5);
    const H = (n) => A[n].headW.clone();
    const keys = {
      jingle: [[0, 'cam'], [5.0, 'ahead'], [12.2, 'bell'], [13.4, 'cam'], [16.1, 'pony'], [18.4, 'cam'], [26.2, 'pony'], [28.4, 'cam'], [31.6, 'pip'], [35.2, 'cam'], [36.6, 'pip'], [38.8, 'cam'], [41.0, 'pip'], [42.6, 'cam'], [49.6, 'bo'], [52.4, 'cam'], [67.6, 'cam'], [74.6, 'bright'], [77.9, 'cam'], [79.4, 'bright'], [80.6, 'cam'], [86.4, 'pony'], [88.2, 'cam'], [96.6, 'pip'], [100.4, 'cam'], [102.4, 'pip'], [104.0, 'cam'], [110.0, 'pip'], [112.0, 'cam'], [128.0, 'bo'], [129.5, 'cam'], [130.1, 'bright'], [131.4, 'cam']],
      pip: [[0, 'cam'], [30.6, 'cam'], [33.0, 'jingle'], [34.6, 'cam'], [40.0, 'basket'], [43.0, 'cam'], [52.2, 'bo'], [54.2, 'cam'], [70.2, 'jingle'], [74.4, 'bright'], [78, 'cam'], [80.8, 'pony'], [90.4, 'cam'], [96.4, 'cube'], [99.2, 'muzzle'], [105.0, 'cam'], [110.2, 'jingle'], [111.4, 'cam'], [117, 'cam'], [126.2, 'bo'], [129.8, 'cam'], [133.8, 'bell'], [136.4, 'cam']],
      bo: [[0, 'cam'], [48.2, 'sleigh'], [50.0, 'cam'], [52.0, 'jingle'], [53.6, 'basket'], [55.0, 'cam'], [62, 'pip'], [63.4, 'cam'], [68.0, 'jingle'], [75.6, 'bright'], [79, 'cam'], [80.8, 'pony'], [83.4, 'cam'], [86.6, 'pony'], [90.4, 'cam'], [96.6, 'pip'], [100.2, 'cam'], [103, 'pony'], [105, 'cam'], [108, 'window'], [112, 'cam'], [114, 'jingle'], [117, 'cam'], [125.8, 'pip'], [129.8, 'cam'], [133.9, 'bell'], [136.2, 'cam']],
      bright: [[0, 'cam'], [79.6, 'jingle'], [81, 'pony'], [90.4, 'cam'], [96.8, 'pip'], [100.4, 'cam'], [103, 'pip'], [105.4, 'cam'], [108, 'window'], [113.8, 'jingle'], [117.2, 'cam'], [130.0, 'jingle'], [131.3, 'cam'], [134, 'ahead'], [136.4, 'cam']],
    }[name];
    const point = (what) => {
      if (what === 'cam') return cam.clone();
      if (what === 'pony') return this.pony.headW.clone();
      if (what === 'muzzle') return this.pony.muzzleW.clone();
      if (what === 'cube') return this.cube.position.clone();
      if (what === 'bell') return V(30.4, 2.4, 1.75);
      if (what === 'window') return V(A[name].holder.position.x + 2, 6, -11);
      if (what === 'basket') return toWorld(this.frame, 0.45, 0.5, 0);
      if (what === 'sleigh') return toWorld(this.frame, 0, 0.7, 0);
      if (what === 'ahead') return V(0, A[name].headY, 3).applyQuaternion(A[name].holder.quaternion).add(A[name].holder.position);
      return H(what);
    };
    let i = 0; for (let k = 1; k < keys.length; k++) if (keys[k][0] <= t) i = k;
    const now = point(keys[i][1]);
    if (!i) return now;
    const w = ramp(t, keys[i][0], keys[i][0] + 0.8);
    return w >= 1 ? now : point(keys[i - 1][1]).lerp(now, w);
  }

  person(name, t, camera) {
    const A = this.actors[name]; const C = CFG[name]; const P = this.placeOf(name, t);
    A.place(P.pos, P.quat);
    const ph = C.phase; const tt = t - ph * 0.3; const sizeK = C.size;
    const sit = P.sit; const walk = P.walking;
    const chorus = (t > 38.9 && t < 64.1) || (t > 94.1 && t < 106) || t > 132.2 && t < 138.8;
    const energy = chorus ? 1 : 0.5;
    // hips: standing bounce on the beat, or seated on the bench
    const seatHip = (C.seatY - FLOOR) + A.H * 0.062 - A.hipY;
    const bb = bounce(tt) * A.H * (chorus ? 0.013 : 0.006) * sizeK * (1 - walk);
    const strideBob = walk * abs(sin(P.dist / C.stride * PI * 2)) * A.H * 0.016;
    let hip = V(0, -bb * (1 - sit) + strideBob + (seatHip + bb * 1.1) * sit, -A.H * 0.01 * sit);
    const roll = sway(t, ph * 0.4) * 0.06 * energy * sizeK;
    const laugh = (name === 'jingle' ? bump(t, 22.1, 25.8, 0.4) : 0) + bump(t, 92.6, 94.4, 0.3);
    let spine = [0.02 + walk * 0.08 + laugh * (-0.08 + 0.05 * abs(sin(t * 13))), sway(t, ph) * 0.05 * (1 - walk), roll * (1 - walk * 0.6)];
    // posture accents from the lyric
    if (name === 'jingle') spine[0] += bump(t, 67.5, 70.6, 0.7) * 0.18 - bump(t, 122.3, 125.4, 0.6) * 0.12;
    else spine[0] += bump(t, 68.2, 70.9, 0.8) * 0.14 - bump(t, 122.3, 125.4, 0.6) * 0.14 + bump(t, 89.8, 90.9, 0.25) * 0.22;
    if (name === 'bright') spine[2] += bump(t, 77.8, 80.4, 0.7) * 0.12;
    if (name === 'bo') spine[0] += bump(t, 80.9, 83.4, 0.7) * -0.16;
    const hop = (a, h) => (t > a && t < a + 0.55 ? sin(PI * (t - a) / 0.55) * h : 0);
    if (name === 'bo') hip.y += hop(30.6, 0.05) + hop(110.1, 0.09) + hop(111.8, 0.07);
    if (name === 'bright') hip.y += hop(110.2, 0.07);
    // Pip bends to pick up the sugar cube
    const bend = name === 'pip' ? bump(t, 99.4, 100.45, 0.45) : 0;
    hip.y -= bend * A.hipY * 0.35; hip.z -= bend * A.H * 0.05; spine[0] += bend * 0.55;
    const kneel = name === 'jingle' ? bump(t, 99.0, 106.0, 1.0) * 0.55 : 0;
    hip.y -= kneel * A.hipY * 0.4; spine[0] += kneel * 0.14;

    // hands
    let [hl, hr] = this.hands(name, this.handKeys(name), t - ph * 0.35);
    if (walk > 0) { const sw = sin(P.dist / C.stride * PI) * A.arm * 0.34; const wl = this.hand(name, 'rest', 1, t).add(V(0, 0, -sw)); const wr = name === 'bright' ? hr.clone() : this.hand(name, 'rest', -1, t).add(V(0, 0, sw)); hl.lerp(wl, walk); hr.lerp(wr, walk); }
    const W = (hand, world, w) => { if (w > 0) hand.lerp(A.toLocal(world), w); };
    const F = this.frame;
    if (name === 'pip') {
      W(hl, toWorld(F, 0.45, 0.52, 0.07), max(bump(t, 41.2, 42.5, 0.35), bump(t, 95.1, 96.0, 0.35), bump(t, 114.9, 116.0, 0.35)));
      const lift = ramp(t, 100.0, 100.85);
      const cubeAt = V(this.feed.x - 0.2, 0.075, this.feed.z + 0.12);
      const offer = this.pony.muzzleW.clone().add(V(0.1, -0.1, 0.04));
      const at = cubeAt.clone().lerp(offer, lift);
      const hold = ramp(t, 99.45, 99.95) * (1 - ramp(t, 103.7, 104.5));
      const across = V(1, 0, 0).applyQuaternion(A.holder.quaternion).multiplyScalar(0.085);
      W(hl, at.clone().add(across).add(V(0, -0.02, 0)), hold); W(hr, at.clone().sub(across).add(V(0, -0.02, 0)), hold);
      const eaten = ramp(t, 103.1, 103.7);
      this.cube.position.copy(t < 99.95 ? cubeAt : at); this.cube.scale.setScalar(max(0.001, 1 - eaten)); this.cube.visible = eaten < 1;
      if (t > 99.95 && t < 103.1) this.cube.position.copy(at).add(V(0, 0.03, 0));
      W(hl, toWorld(F, 0.5, 0.72, 0.1), bump(t, 127.4, 129.9, 0.4));
      const ring = bump(t, 133.85, 137.3, 0.45);
      const pull = (a) => (t > a - 0.18 && t < a + 0.42 ? sin(PI * (t - a + 0.18) / 0.6) : 0);
      W(hr, toWorld(F, 0.62, 0.92 - 0.1 * (pull(134.44) + pull(136.02)), 0.72), ring);
      this.ribbonGrip = ring;
    }
    if (name === 'bo') { W(hr, toWorld(F, 0.45, 0.54, -0.07), bump(t, 53.3, 54.4, 0.3)); W(hr, toWorld(F, 0.52, 0.72, -0.07), bump(t, 125.45, 129.95, 0.5)); }
    if (name === 'jingle' || name === 'bright') {
      const giving = bump(t, 130.15, 131.25, 0.35);
      const meet = toWorld(F, -0.52, 0.88, 0);
      W(name === 'jingle' ? hl : hr, meet.clone().add(toWorld(F, 0, 0, name === 'jingle' ? 0.04 : -0.04).sub(F.pos)), giving);
    }

    // feet
    let fl = V(A.legX * 1.05, A.ankle, 0), fr = V(-A.legX * 1.05, A.ankle, 0);
    if (walk > 0 && P.path) {
      const Lc = C.stride; const duty = 0.58;
      [fl, fr] = [0, 1].map((i) => {
        const off = i * 0.5; const u = P.path.s / Lc + off; const k = floor(u); const f = u - k;
        const plant = (n) => (n - off) * Lc + duty * Lc / 2;
        let fs = plant(k); let lift = 0;
        if (f >= duty) { const w = (f - duty) / (1 - duty); fs += (plant(k + 1) - plant(k)) * ease(w); lift = sin(PI * w) * A.H * 0.05; }
        const q = polyline(P.path.pts, clamp(fs, 0, 1e9));
        const side = V(q.dir.z, 0, -q.dir.x);
        const world = q.p.clone().addScaledVector(side, (i ? -1 : 1) * A.legX * 1.05);
        world.y = A.ankle + lift;
        const local = A.toLocal(world);
        const still = V((i ? -1 : 1) * A.legX * 1.05, A.ankle, 0);
        return still.lerp(local, clamp(walk * 1.6));
      });
    }
    if (sit > 0) {
      const dangle = name === 'jingle' ? 0 : sin(t * 3.4 + ph * 9) * 0.02 * (chorus ? 1 : 0.4);
      const fz = name === 'jingle' || name === 'bright' ? A.thigh * 1.55 : A.thigh * 1.4;
      fl.lerp(V(A.legX * 1.15, A.ankle + dangle * 0.5, fz), sit); fr.lerp(V(-A.legX * 1.15, A.ankle - dangle * 0.5, fz), sit);
    }
    if (kneel > 0) { fl.z -= kneel * A.H * 0.06; fr.z -= kneel * A.H * 0.18; }

    // head: look at the target, nod on the beat
    const goal = this.gazeTarget(name, t - ph * 0.5, camera);
    const local = A.toLocal(goal).sub(V(0, A.headY + hip.y, 0));
    let yaw = clamp(atan2(local.x, local.z), -0.85, 0.85); if (abs(atan2(local.x, local.z)) > 2.4) yaw *= 0.3;
    const pitch = clamp(-atan2(local.y, hypot(local.x, local.z)), -0.34, 0.3);
    const word = this.track.find((g) => g.vowel && t >= g.s && t < g.e && this.singsWord(name, g.word));
    const nod = (word ? -0.025 : 0) + bounce(tt) * 0.035 * energy;
    const shy = name === 'pip' ? bump(t, 30.6, 38.6, 0.6) * 0.14 : 0;
    const tiltHead = sway(t, ph + 0.4) * 0.07 * energy + shy;

    A.pose({ hip, hipR: [bend * 0.2, 0, roll * 0.25 * (1 - sit)], spine, head: [pitch + nod + laugh * -0.06, yaw, tiltHead], handL: hl, handR: hr, footL: fl, footR: fr,
      elbow: V(0.75, -0.55, -0.5), kneeOut: 0.1 + sit * 0.1 });
    this.face(name, t);
    return P;
  }

  face(name, t) {
    const A = this.actors[name]; const C = CFG[name];
    const mouth = mouthAt(this.track, t, (w) => this.singsWord(name, w), C.jaw);
    // half word shape, half the singer's real loudness, lips about 40 ms ahead of the sound (learning "Lip sync is measured")
    if (this.env && Object.keys(mouth).length) {
      const at = (x) => this.env.env[floor(x * this.env.rate)] ?? 0;
      const v = at(t) * 0.2 + at(t + 0.03) * 0.3 + at(t + 0.06) * 0.3 + at(t + 0.09) * 0.2;
      const loud = clamp((v - 0.08) / 0.5); const gate = clamp((v - 0.025) / 0.07);
      const lips = 1 - clamp((mouth.viseme_PP || 0) / C.jaw);
      for (const k of Object.keys(mouth)) mouth[k] *= (0.35 + 0.35 * loud) * gate + (k === 'viseme_PP' ? 0.5 : 0);
      mouth.viseme_aa = clamp((mouth.viseme_aa || 0) + loud * 0.6 * C.jaw * lips * gate);
    }
    let open = 0;
    for (const v of VISEMES) { A.morph(v, clamp(mouth[v] || 0)); open = max(open, mouth[v] || 0); }
    const surprised = bump(t, 90.8, 92.5, 0.25) + (name !== 'jingle' ? bump(t, 30.4, 31.6, 0.3) * 0.5 + bump(t, 129.58, 130.3, 0.12) : 0);
    const laughing = bump(t, 92.6, 94.4, 0.3) + (name === 'jingle' ? bump(t, 22.1, 25.8, 0.3) : 0) + bump(t, 129.9, 131.6, 0.3);
    const sad = (name !== 'jingle' ? bump(t, 84.2, 87.4, 0.6) : bump(t, 84.2, 86.3, 0.6) * 0.5);
    const smile = clamp(0.5 + laughing * 0.5 + bump(t, 30.4, 36, 0.8) * 0.35 + (t > 138.6 ? 0.35 : 0) - sad * 0.6 - surprised * 0.4) * (1 - open * 0.55);
    A.morph('mouthSmileLeft', smile); A.morph('mouthSmileRight', smile);
    A.morph('jawOpen', clamp(surprised * 0.5 + laughing * (1 - open) * (0.3 + 0.15 * abs(sin(t * 13)))));
    const period = 3.1 + C.phase * 2; const bt = (t + C.phase * 7) % period;
    const blink = bt < 0.16 ? sin(PI * bt / 0.16) : 0;
    A.morph('eyeBlinkLeft', blink); A.morph('eyeBlinkRight', blink);
    A.morph('eyeSquintLeft', laughing * 0.3); A.morph('eyeSquintRight', laughing * 0.3);
    A.morph('eyeWideLeft', surprised * 0.8); A.morph('eyeWideRight', surprised * 0.8);
    A.morph('browInnerUp', clamp(sad * 0.8 + surprised * 0.9 + (word0(t) ? 0.15 : 0)));
    A.morph('cheekSquintLeft', smile * 0.5); A.morph('cheekSquintRight', smile * 0.5);
  }

  ponyFace(t) {
    const P = this.pony;
    const bt = (t + 1.3) % 3.7; const blink = bt < 0.17 ? sin(PI * bt / 0.17) : 0;
    P.morph('eyeBlinkLeft', blink); P.morph('eyeBlinkRight', blink);
    const sad = bump(t, 80.6, 85.6, 0.8); const happy = 0.55 - sad * 0.5 + bump(t, 103.2, 106.4, 0.5) * 0.45;
    P.morph('mouthSmileLeft', happy); P.morph('mouthSmileRight', happy);
    P.morph('browInnerUp', sad * 0.8 + bump(t, 85.6, 89.4, 0.3) * 0.6);
    P.morph('jawOpen', bump(t, 102.8, 103.8, 0.15) * abs(sin(t * 13)) * 0.45 + bump(t, 81.6, 83.4, 0.4) * 0.25);
  }

  // ------------------------------------------------------------ the whole picture at song time t
  pose(t, camera) {
    const A = this.actors; const S = this.sleigh; const set = this.set;
    const F = this.frame = sleighFrame(this.road, t);
    S.group.position.copy(F.pos); S.group.quaternion.copy(F.full); S.group.updateMatrixWorld();
    this.posePony(t); this.ponyFace(t);
    const where = {};
    for (const n of ['jingle', 'pip', 'bo', 'bright']) where[n] = this.person(n, t, camera);

    // hand bells: in the basket until taken; they hang from the palm and swing with the hand
    const take = { pip: [42.0, 'L', -0.05], bo: [53.85, 'R', 0.05], bright: [-1, 'R', 0] };
    for (const [n, [at, side, bx]] of Object.entries(take)) {
      const bell = this.bells[n];
      // Pip puts the bell back in the basket while off the sleigh feeding the pony, and takes it again after
      const parked = n === 'pip' ? ramp(t, 95.45, 95.65) * (1 - ramp(t, 115.35, 115.55)) : 0;
      if (t < at) { bell.position.copy(toWorld(F, 0.45 + bx * 0.4, 0.5, bx)); bell.quaternion.copy(F.full); continue; }
      const palm = A[n].palm[side];
      bell.position.copy(palm).add(V(0, 0.0, 0));
      const shaking = DATA.words.some((w) => t > w.s - 0.1 && t < w.e) ? 1 : 0.4;
      bell.quaternion.setFromEuler(new THREE.Euler(0, 0, shakeWave(t - 0.04) * 0.42 * shaking));
      if (parked > 0) { bell.position.lerp(toWorld(F, 0.45 + bx * 0.4, 0.5, bx), parked); bell.quaternion.slerp(F.full, parked); }
    }
    this.strapBells.forEach((b, i) => { b.rotation.z = shakeWave(t - 0.05 * i) * 0.25 * bounce(t); });

    // reins and shafts
    const ring = this.harness.rings.map((o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(V()); });
    const holding = where.jingle.inSleigh ? 1 : 0;
    const give = ramp(t, 130.35, 130.95);
    for (let i = 0; i < 2; i++) {
      const sx = i === 0 ? 1 : -1; // +1 is the sleigh's right (south) side
      const side = sx > 0 ? 0 : 1;
      const guide = toWorld(F, 1.3, 0.54, sx * 0.05);
      const low = toWorld(F, -0.2, 0.5, sx * 0.05); // the reins run below the children's chins
      let hand = guide.clone();
      if (holding) hand = (sx > 0 ? A.jingle.palm.R : A.jingle.palm.L).clone();
      if (t > 129.9) hand.lerp((sx > 0 ? A.bright.palm.R : A.bright.palm.L).clone(), give);
      const pr = ring[side === 0 ? 0 : 1];
      const other = ring[side === 0 ? 1 : 0];
      const rr = pr.distanceTo(toWorld(F, 3, 0.7, sx)) < other.distanceTo(toWorld(F, 3, 0.7, sx)) ? pr : other;
      const sag = guide.clone().lerp(rr, 0.5); sag.y -= 0.1;
      this.reins[i]([hand, low, guide, sag, rr]);
      this.shafts[i]([toWorld(F, 1.32, 0.28, sx * 0.55), V(rr.x - this.ponyFrame.d.x * 0.1, rr.y - 0.24, rr.z - this.ponyFrame.d.z * 0.1)]);
    }

    // doors and lamps
    set.homeDoor.rotation.y = ramp(t, 3.9, 4.8) * PI * 0.92 - ramp(t, 12.0, 13.2) * 0;
    set.mugDoor.rotation.y = ramp(t, 30.5, 31.3) * PI * 0.82;
    set.lanDoor.rotation.y = -ramp(t, 73.9, 74.8) * PI * 0.9;
    set.mugLamp.emissiveIntensity = 0.2 + 1.6 * ramp(t, 30.5, 30.9);
    const bright = ramp(t, 75.5, 76.5);
    set.candle.emissiveIntensity = 0.15 + 0.8 * bright; set.lanLight.intensity = 3 * bright;
    const night = ramp(t, 105.5, 121);
    set.glowWin.emissiveIntensity = 0.3 + 1.2 * night;
    set.sky3(t); set.frost.opacity = 0.85 * ramp(t, 107, 119);
    set.snow(t, t > 106 ? 1800 : t > 66 ? 1300 : 650);
    const flash = bump(t, 129.55, 130.2, 0.08) + bump(t, 136.5, 138.7, 0.2) * abs(sin(t * 7.7)) * 0.7;
    for (const b of set.bulbs) {
      const on = 107.3 + (b.x + 33) / 66 * 11.2; const q = DATA.beats.find((x) => x >= on) ?? on;
      b.m.emissiveIntensity = 0.12 + 1.9 * ramp(t, q, q + 0.25) + flash * 1.6;
    }

    // the giant bell and its ribbon
    const swingFrom = (a, amp) => (t < a ? 0 : amp * Math.exp(-(t - a) * 0.75) * sin((t - a) * 5.2));
    const angle = swingFrom(134.44, 0.22) + swingFrom(136.02, 0.26) + swingFrom(137.0, 0.34) + swingFrom(141.0, 0.12);
    set.bigBell.rotation.x = angle; set.bigBell.updateMatrixWorld();
    const lip = V(0, -1.12, 0).applyMatrix4(set.bigBell.matrixWorld);
    let end = V(30.15, 0.85, 2.2 + angle * 0.3);
    const grip = this.ribbonGrip || 0;
    if (grip > 0) end.lerp(A.pip.palm.R, grip);
    const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; const p = lip.clone().lerp(end, u); p.y -= sin(PI * u) * 0.12 * (1 - grip * 0.5); pts.push(p); }
    this.ribbon(pts); this.tassel.position.copy(end).add(V(0, -0.09, 0));
    this.bellLight.intensity = 5 * ramp(t, 131, 134);

    // the cracker: out of the basket, held between two mittens, then it pops apart
    const out = ramp(t, 125.5, 126.4); const popped = ramp(t, 129.58, 129.75);
    const inBasket = toWorld(F, 0.45, 0.5, 0);
    const mid = t > 127.7 ? A.bo.palm.R.clone().lerp(A.pip.palm.L, 0.5) : A.bo.palm.R.clone().add(toWorld(F, 0, 0, 0.09).sub(F.pos));
    const centre = inBasket.clone().lerp(mid, out);
    const axis = V(0, 0, 1).applyQuaternion(F.full);
    this.cracker.forEach((c, i) => {
      const m = i ? -1 : 1; // 0 = Bo's half (north), 1 = Pip's
      const dir = i ? 1 : -1;
      let p = centre.clone().addScaledVector(axis, dir * 0.065);
      if (popped > 0) p.lerp(i ? A.pip.palm.L : A.bo.palm.R, popped);
      c.position.copy(p);
      c.quaternion.setFromUnitVectors(V(-1, 0, 0), axis.clone().multiplyScalar(dir));
      if (out < 1) c.quaternion.slerp(F.full.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, m * PI / 2.4))), 1 - out);
    });

    // snow caps land after the tumble and are shaken off in the chorus
    let i = 0;
    for (const [n, cap] of Object.entries(this.caps)) {
      const grow = ramp(t, 91.7 + i * 0.1, 92.25 + i * 0.1); const off = ramp(t, 94.5 + i * 0.4, 95.0 + i * 0.4);
      const k = grow * (1 - off); cap.visible = k > 0.01; cap.scale.setScalar(max(0.01, k)); i++;
    }
    this.bursts(t, F);
  }

  bursts(t, F) {
    const M = new THREE.Matrix4(); const q = new THREE.Quaternion(); const s = V(1, 1, 1);
    const emit = (m, from, until, fn) => {
      m.visible = t >= from && t < until; if (!m.visible) return;
      for (let i = 0; i < m.count; i++) { const r = fn(i, t - from); q.setFromEuler(new THREE.Euler(i + t * 4, i * 2 + t * 3, i)); M.compose(r.p, q, s.setScalar(r.s)); m.setMatrixAt(i, M); }
      m.instanceMatrix.needsUpdate = true;
    };
    const at = V(19.2, 0.15, 0.5);
    emit(this.puff, 89.7, 93.4, (i, u) => {
      const d = i < 160 ? 0 : 1.45; const v = max(0, u - d); const a = rnd(i, 1) * PI * 2; const sp = 0.4 + rnd(i, 2) * 1.5; const up = 1.4 + rnd(i, 3) * 2.2;
      const p = at.clone().add(V(cos(a) * sp * v * 0.8 - 1.2 * d, up * v - 1.9 * v * v, sin(a) * sp * v * 0.5 + d * 0.3));
      p.y = max(0.05, p.y);
      return { p, s: v > 0 ? clamp(1.6 - v * 0.55) : 0.001 };
    });
    emit(this.confetti, 129.58, 134.5, (i, u) => {
      const c = toWorld(F, 0.5, 0.75, 0); const a = rnd(i, 1) * PI * 2; const sp = 0.25 + rnd(i, 2) * 0.9;
      const k = (1 - Math.exp(-u * 2.2)) / 2.2;
      return { p: c.add(V(cos(a) * sp * k * 2, (1.5 + rnd(i, 3) * 2.4) * k - 0.2 * u * u * 0.6, sin(a) * sp * k * 2)), s: clamp(2 - u * 0.4) };
    });
    const moving = F.speed > 0.15;
    this.spray.visible = moving;
    if (moving) {
      for (let i = 0; i < this.spray.count; i++) {
        const life = (t * 1.7 + rnd(i, 1)) % 1; const side = i % 2 ? 0.62 : -0.62;
        const p = toWorld(F, -1.35 - life * 0.55 * F.speed, 0.04 + sin(PI * life) * 0.14 * rnd(i, 2), side + (rnd(i, 3) - 0.5) * 0.22);
        M.compose(p, q.setFromEuler(new THREE.Euler(i, t, i)), s.setScalar((1 - life) * clamp(F.speed))); this.spray.setMatrixAt(i, M);
      }
      this.spray.instanceMatrix.needsUpdate = true;
    }
    // sparkles around the bells on the sung "jingle" and "bells" words
    const w = DATA.words.find((x) => (x.w === 'jingle' || x.w === 'bells') && t >= x.s && t < x.s + 0.55);
    this.sparks.visible = !!w;
    if (w) {
      const u = (t - w.s) / 0.55;
      const homes = [this.actors.jingle.palm.R, this.bells.pip.position, this.bells.bo.position, this.bells.bright.position];
      for (let i = 0; i < this.sparks.count; i++) {
        const h = homes[i % 4]; const a = rnd(i, 5) * PI * 2; const e = rnd(i, 6) * PI - PI / 2;
        M.compose(h.clone().add(V(cos(a) * cos(e), sin(e), sin(a) * cos(e)).multiplyScalar(0.12 + u * 0.22)), q.setFromEuler(new THREE.Euler(i, t * 6, i)), s.setScalar(sin(PI * u) * 0.45)); this.sparks.setMatrixAt(i, M);
      }
      this.sparks.instanceMatrix.needsUpdate = true;
    }
  }

  // ------------------------------------------------------------ the camera of a shot
  camera(cam, shot, u, D) {
    const c = shot.camera?.jingle || {};
    const t = (c.t0 ?? 0) + u;
    const k = ease(c.hold ? (u - (D - c.hold)) / c.hold : u / max(0.1, D));
    const lin = clamp((u - (c.delay || 0)) / max(0.1, D - (c.delay || 0)));
    const w = c.exp ? (Math.exp(c.exp * lin) - 1) / (Math.exp(c.exp) - 1) : c.linear ? lin : k * 0.6 + lin * 0.4;
    const mix = (a, b) => V(...a).lerp(V(...(b || a)), w);
    let eye = mix(c.eye || [0, 2, 6], c.eye2), look = mix(c.look || [0, 1, 0], c.look2);
    const anchor = (mode) => {
      if (mode === 'sleigh') { const F = sleighFrame(this.road, t); const F2 = sleighFrame(this.road, t - 0.3), F3 = sleighFrame(this.road, t + 0.3); return { p: F.pos.clone().setY(0), q: F2.q.clone().slerp(F3.q, 0.5) }; }
      if (mode === 'pony') { const s = this.road.sAt(t) + 3; const d = this.road.point(s + 0.8).sub(this.road.point(s - 0.8)).setY(0).normalize(); return { p: this.road.point(s), q: new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), atan2(-d.z, d.x)) }; }
      return null;
    };
    const a = anchor(c.mode); if (a) { eye.applyQuaternion(a.q).add(a.p); look.applyQuaternion(a.q).add(a.p); }
    eye.add(V(sin(t * 0.61) * 0.006, sin(t * 0.83) * 0.005, 0));
    const fov = (c.fov || 34) + ((c.fov2 || c.fov || 34) - (c.fov || 34)) * w;
    cam.fov = fov; cam.near = 0.08; cam.far = 400; cam.position.copy(eye); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    return { look, d: eye.distanceTo(look) };
  }
}
const word0 = (t) => DATA.words.some((w) => t >= w.s && t < w.s + 0.2);
