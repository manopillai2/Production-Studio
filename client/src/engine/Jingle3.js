// Ep 44 "Jingle Bells" version 3: the sweet spot between version 2 and our toddler films. Opt-in: setting.jingle3.
// A copy of Jingle2.js; versions 1 and 2 keep their own files unchanged.
import * as THREE from 'three';
import DATA from './jingle-data.json';
import { loadGLTF } from './three-common.js';
import { Biped, Quad, ik, clamp, ease, ramp, bump, visemeTrack, mouthAt, VISEMES } from './JingleActors.js';
import { buildValley, groundY, rnd } from './Jingle3Set.js';
import { frameAt, local, sleighX, buildSleigh, makeLine, buildTracks, handBell, nickel, HORSE_AHEAD, LIFT } from './Jingle3Ride.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const YQ = (a) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
const { PI, sin, cos, abs, max, min, floor, hypot, atan2 } = Math;
const yawOf = (d) => atan2(d.x, d.z);
const angLerp = (a, b, w) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return a + d * w; };

// ------------------------------------------------------------ beat
const B = DATA.beats;
function beat(t) { let lo = 0, hi = B.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (B[m] <= t) lo = m; else hi = m - 1; } const a = B[lo], b = B[lo + 1] ?? a + 0.41; return { i: lo, f: clamp((t - a) / (b - a)) }; }
const shakeWave = (t) => { const { i, f } = beat(t); return (i % 2 ? -1 : 1) * cos(PI * f); };
const bounce = (t) => abs(sin(PI * beat(t).f));
const sway = (t, ph = 0) => { const { i, f } = beat(t - ph); return sin((i + f) * PI / 4); };

function swing(restDir, restPole, dir, pole) {
  const basis = (d, p) => { const x = d.clone().normalize(); const z = p.clone().addScaledVector(x, -p.dot(x)); if (z.lengthSq() < 1e-8) z.set(0, 0, 1).addScaledVector(x, -x.z); z.normalize(); return new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z); };
  return Q().setFromRotationMatrix(basis(dir, pole).multiply(basis(restDir, restPole).transpose()));
}

/** MPFB people: their rest arms hang in an A-pose with a bent elbow, so upper and lower arm have their own rest lines. */
class Person extends Biped {
  constructor(gltf, H, headRatio, headScale = 1) {
    super(gltf, H, headRatio);
    this.bones.Head.scale.setScalar(headScale);
    const neck = this.rest.Head.p.y;
    this.headY = neck + (this.headY - neck) * headScale; this.headRx *= headScale;
    this.obj.traverse((o) => { if (o.isMesh && o.name === 'high-poly') for (const m of [].concat(o.material)) { if (m.map) m.map = friendlyEye(m.map); m.roughness = 0.18; } });
    const r = this.rest;
    this.armB = r.LeftForeArm.p.distanceTo(r.LeftHand.p) + r.LeftHand.p.distanceTo(r.LeftHandMiddle1.p) * 0.8;
    this.arm = this.armA + this.armB;
    this.obj.traverse((o) => { if (o.isMesh) o.morphTargetInfluences?.fill(0); if (o.isMesh) for (const m of [].concat(o.material)) { if (/gold_wire|iron|buttons_metal/.test(m.name)) { m.metalness = 1; } if (/beard|hair|brows|wisps|fur|moustache/.test(m.name)) m.side = THREE.DoubleSide; } });
  }
  pose(a) {
    const hipD = E(a.hipR?.[0] || 0, a.hipR?.[1] || 0, a.hipR?.[2] || 0);
    this.moveRootBone('Hips', a.hip || V()); this.set('Hips', hipD, null);
    const sp = a.spine || [0, 0, 0]; const sq = E(sp[0] / 3, sp[1] / 3, sp[2] / 3);
    this.chain('Hips', 'Spine', sq); this.chain('Spine', 'Spine1', sq); this.chain('Spine1', 'Spine2', sq);
    const hd = a.head || [0, 0, 0];
    this.chain('Spine2', 'Neck', E(hd[0] * 0.35, hd[1] * 0.35, hd[2] * 0.35));
    this.chain('Neck', 'Head', E(hd[0] * 0.65, hd[1] * 0.65, hd[2] * 0.65));
    this.headW.copy(this.toWorld(this.P.Head.clone().add(V(0, this.headY - this.rest.Head.p.y, 0).applyQuaternion(this.D.Head))));
    const headC = this.toLocal(this.headW);
    for (const [side, m, key] of [['Left', 1, 'handL'], ['Right', -1, 'handR']]) {
      this.chain('Spine2', `${side}Shoulder`, Q());
      const S = this.from(`${side}Shoulder`, `${side}Arm`);
      const T = (a[key] || this.restHand(m)).clone();
      const away = T.clone().sub(headC); const need = this.headRx + this.H * 0.05; const dl = away.length();
      if (dl < need) T.copy(headC).addScaledVector(away.normalize(), need);
      const s = ik(S, T, this.armA, this.armB, V(m * 0.75, -0.55, -0.5));
      const up = this.rest[`${side}ForeArm`].p.clone().sub(this.rest[`${side}Arm`].p);
      const low = this.rest[`${side}Hand`].p.clone().sub(this.rest[`${side}ForeArm`].p);
      const upD = swing(up, V(0, 0, -1), s.mid.clone().sub(S), s.perp);
      const loD = swing(low, V(0, 0, -1), s.end.clone().sub(s.mid), s.perp);
      this.P[`${side}Arm`] = S; this.set(`${side}Arm`, upD, this.D[`${side}Shoulder`]);
      this.P[`${side}ForeArm`] = s.mid; this.set(`${side}ForeArm`, loD, upD);
      this.set(`${side}Hand`, loD, loD);
      this.palm[side[0]] = this.toWorld(s.end);
    }
    for (const [side, m, key] of [['Left', 1, 'footL'], ['Right', -1, 'footR']]) {
      const S = this.from('Hips', `${side}UpLeg`);
      const T = (a[key] || V(m * this.legX * 1.05, this.ankle, 0)).clone();
      const s = ik(S, T, this.thigh, this.shin, V(m * (a.kneeOut || 0.12), 0, 1));
      const r1 = this.rest[`${side}Leg`].p.clone().sub(this.rest[`${side}UpLeg`].p); const r2 = this.rest[`${side}Foot`].p.clone().sub(this.rest[`${side}Leg`].p);
      const upD = swing(r1, V(0, 0, 1), s.mid.clone().sub(S), s.perp); const loD = swing(r2, V(0, 0, 1), s.end.clone().sub(s.mid), s.perp);
      this.set(`${side}UpLeg`, upD, this.D.Hips); this.set(`${side}Leg`, loD, upD);
      this.set(`${side}Foot`, E(a.footPitch || 0, 0, 0), loD);
    }
  }
}

/** the MPFB eye picture with a bigger iris and a painted catchlight, as in our toddler films */
function friendlyEye(map) {
  const img = map.image; const W = img.width; const k = W / 1024;
  const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'); g.drawImage(img, 0, 0, W, W);
  for (const [cx, cy] of [[724, 304], [297, 726]]) {
    const r = 120, R = 178;
    g.save(); g.beginPath(); g.arc(cx * k, cy * k, R * k, 0, PI * 2); g.clip();
    g.drawImage(img, (cx - r) * k, (cy - r) * k, 2 * r * k, 2 * r * k, (cx - R) * k, (cy - R) * k, 2 * R * k, 2 * R * k); g.restore();
    g.fillStyle = '#ffffff'; for (const [dx, dy, rr] of [[-55, -58, 34], [52, 48, 15]]) { g.beginPath(); g.arc((cx + dx) * k, (cy + dy) * k, rr * k, 0, PI * 2); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.flipY = map.flipY; t.colorSpace = map.colorSpace; t.anisotropy = 8;
  return t;
}

const load = (n) => loadGLTF(`/media/localai/jingle3/${n}.glb`);

// seats in the sleigh's space; floor = where the feet rest; ph = personal timing offset
const CFG = {
  santa: { scale: 1.10, smile: 0.50, wide: 0.10, H: 1.82, head: 0.15, seat: [0.30, 0.30], seatY: 0.80, floor: 0.38, jaw: 0.75, stride: 0.62, ph: 0.0, energy: 0.8 },
  fanny: { scale: 1.16, smile: 0.55, wide: 0.15, H: 1.32, head: 0.17, seat: [0.30, -0.30], seatY: 0.80, floor: 0.38, jaw: 0.8, stride: 0.50, ph: 0.30, energy: 0.8 },
  arlo: { scale: 1.22, smile: 0.55, wide: 0.20, H: 1.08, head: 0.19, seat: [-0.82, 0.40], seatY: 0.98, floor: 0.66, jaw: 0.85, stride: 0.40, ph: 0.12, energy: 1.25 },
  tilly: { scale: 1.24, smile: 0.55, wide: 0.22, H: 0.87, head: 0.22, seat: [-0.88, -0.40], seatY: 0.98, floor: 0.97, jaw: 0.52, stride: 0.2, ph: 0.45, energy: 1.0 },
};
const NAMES = Object.keys(CFG);

function polyline(pts, u) {
  const L = []; let total = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); L.push(d); total += d; }
  let s = clamp(u, 0, total);
  for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { const w = L[i] ? s / L[i] : 0; return { p: pts[i].clone().lerp(pts[i + 1], w), dir: pts[i + 1].clone().sub(pts[i]).setY(0).normalize(), total }; } s -= L[i]; }
  return { p: pts[0].clone(), dir: V(0, 0, 1), total: 0 };
}
const G = (x, z, lift = 0) => V(x, groundY(x, z) + lift, z);

export class Jingle3Stage {
  static async create(env = null) {
    const s = new Jingle3Stage(); s.env = env;
    const [santa, fanny, arlo, tilly, horse] = await Promise.all([...NAMES.map(load), load('bramble')]);
    const g = { santa, fanny, arlo, tilly };
    s.actors = Object.fromEntries(NAMES.map((n) => [n, new Person(g[n], CFG[n].H, CFG[n].head, CFG[n].scale)]));
    s.horse = new Quad(horse, 1.5);
    s.horse.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { if (/nickel/.test(m.name)) { m.metalness = 1; m.roughness = 0.28; } if (/black_hair/.test(m.name)) m.side = THREE.DoubleSide; } });
    s.group = new THREE.Group();
    s.set = buildValley(); s.group.add(s.set.group);
    s.sleigh = buildSleigh(); s.group.add(s.sleigh.group);
    s.tracks = buildTracks(s.group);
    for (const a of Object.values(s.actors)) s.group.add(a.holder);
    s.group.add(s.horse.holder);
    s.track = visemeTrack(DATA.words);
    s.props();
    s.fill = new THREE.DirectionalLight('#F4F7FF', 0.35); s.fill.castShadow = false; s.group.add(s.fill, s.fill.target);
    s.script = s.plan();
    s.headPoint = (n) => s.actors[n].headW;
    return s;
  }

  environment(pmrem) {
    const sc = new THREE.Scene(); sc.background = new THREE.Color('#cdd9ea');
    const panel = (c, i, p, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); sc.add(m); };
    panel('#ffffff', 1.9, [4, 5, 7], 6, 4); panel('#9ec3ee', 1.1, [0, 9, 0], 16, 16); panel('#f2f6fb', 1.0, [0, -6, 0], 24, 24); panel('#7d8ea3', 0.8, [0, 1, -11], 22, 4);
    this.envMap = pmrem.fromScene(sc, 0.04).texture;
  }

  props() {
    const G0 = this.group; const leather = new THREE.MeshStandardMaterial({ color: '#1a1512', roughness: 0.5 });
    this.bells = { arlo: handBell(0.085), tilly: handBell(0.062, '#b3202a'), fanny: handBell(0.095, '#7a2f2a') };
    for (const b of Object.values(this.bells)) G0.add(b);
    this.strap = new THREE.Group(); // Santa's strap of sleigh bells, held in his left glove
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), nickel()); b.position.set((i % 2 ? 0.03 : -0.03), -0.06 - i * 0.045, 0); b.castShadow = true; this.strap.add(b); }
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.33, 0.012), leather); band.position.y = -0.17; this.strap.add(band); G0.add(this.strap);
    this.reins = [makeLine(G0, 8, 0.011, leather), makeLine(G0, 8, 0.011, leather)];
    const shaft = new THREE.MeshStandardMaterial({ color: '#5a3d28', roughness: 0.55 });
    this.shafts = [makeLine(G0, 10, 0.028, shaft), makeLine(G0, 10, 0.028, shaft)];
    const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
    const burst = (n, size) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(geo, new THREE.PointsMaterial({ map: dot, size, color: '#ffffff', transparent: true, depthWrite: false })); p.frustumCulled = false; p.visible = false; G0.add(p); return p; };
    this.spray = burst(500, 0.09); this.tumble = burst(700, 0.11); this.toss = burst(420, 0.065); this.clapPuff = burst(90, 0.05); this.breath = burst(120, 0.11); this.breath.material.opacity = 0.4;
  }

  // ------------------------------------------------------------ where everyone walks
  plan() {
    return {
      santa: [{ start: G(-100.0, -1.15), yaw: PI },
        { walk: [7.7, 10.7], via: [G(-101.2, -0.85), G(-103.7, -0.92)] },
        { board: [10.75, 12.0] },
        { tumble: [91.7, 92.55], to: G(71.45, 2.15, -0.03), yaw: -0.75 },
        { rise: [100.7, 102.0], to: G(71.35, 1.5), face: V(71.3, 0, 0) },
        { walk: [102.05, 102.4], via: [G(71.35, 1.32)], face: V(71.35, 0, 0) },
        { walk: [109.3, 112.3], via: [G(72.2, 1.45), G(73.1, 0.98)], face: V(73.1, 0, -1) },
        { board: [113.9, 115.6] }],
      arlo: [{ seat: true },
        { tumble: [91.8, 92.65], to: G(70.0, 2.35, -0.03), yaw: -0.55 },
        { rise: [100.9, 101.9], to: G(70.2, 1.6), face: V(70.2, 0, 0) },
        { walk: [102.0, 102.5], via: [G(70.25, 1.28)], face: V(70.25, 0, 0) },
        { walk: [109.2, 112.4], via: [G(70.9, 1.5), G(71.95, 1.0)], face: V(71.95, 0, -1) },
        { board: [112.5, 113.7] }],
      fanny: [{ start: G(53.5, -6.0), yaw: 0 },
        { walk: [70.7, 74.85], via: [G(53.6, -3.2), G(55.3, -0.95)] },
        { board: [74.95, 76.7] }],
      tilly: [{ seat: true }],
    };
  }

  seatPlace(name, F) {
    const C = CFG[name];
    return { pos: local(F, C.seat[0], C.floor, C.seat[1]), quat: F.full.clone().multiply(YQ(PI / 2)) };
  }

  /** {pos, quat, sit 0..1, ground 0..1 (sitting on the snow), walking, path, seated} */
  placeOf(name, t) {
    const list = this.script[name]; const F = this.frame;
    let pos, yaw, sit = 0, ground = 0, walking = 0, path = null, seated = false, tilt = null, tiltW = 0;
    if (list[0].seat) { seated = true; pos = V(); yaw = PI / 2; } else { pos = list[0].start.clone(); yaw = list[0].yaw; }
    for (let i = 1; i < list.length; i++) {
      const e = list[i]; const [a, b] = e.walk || e.board || e.tumble || e.rise;
      if (t < a) break;
      const u = clamp((t - a) / (b - a));
      if (e.walk) {
        seated = false;
        const pts = [pos.clone(), ...e.via];
        const L = polyline(pts, 1e9).total; const r = min(0.2, 0.5 / (b - a));
        const k = u < r ? (u * u) / (2 * r) : u > 1 - r ? 1 - r - (1 - u) * (1 - u) / (2 * r) : u - r / 2;
        const s = L * k / (1 - r);
        const here = polyline(pts, s);
        const head = polyline(pts, s + 0.3).p.sub(polyline(pts, s - 0.3).p).setY(0);
        yaw = angLerp(yaw, yawOf(head.lengthSq() > 1e-6 ? head : here.dir), ramp(t, a - 0.1, a + 0.5));
        if (t >= b) { const end = pts[pts.length - 1]; const last = yawOf(end.clone().sub(pts[pts.length - 2]).setY(0)); yaw = e.face ? angLerp(last, yawOf(e.face.clone().sub(end).setY(0)), ramp(t, b, b + 0.7)) : last; pos = end.clone(); } else { pos = here.p; walking = bump(t, a, b, 0.3); path = { pts, s }; break; }
      } else if (e.board) {
        const seat = this.seatPlace(name, F); const seatYaw = F.yaw + PI / 2;
        const w1 = ease(u / 0.62); const w2 = ease((u - 0.55) / 0.45);
        const from = pos.clone();
        pos = from.lerp(seat.pos, w1); pos.y += sin(PI * w1) * 0.18;
        yaw = angLerp(yaw, seatYaw, ease((u - 0.3) / 0.55));
        sit = w2; ground = 0;
        if (u >= 1) { seated = true; sit = 1; } else { seated = false; break; }
      } else if (e.tumble) {
        const seat = this.seatPlace(name, F); const w = ease(u);
        pos = seat.pos.clone().lerp(e.to, w); pos.y += sin(PI * w) * 0.28;
        yaw = angLerp(F.yaw + PI / 2, e.yaw, ease(u * 1.1));
        tilt = F.full.clone().multiply(YQ(PI / 2)); tiltW = 1 - ease(u / 0.8);
        sit = 1; ground = w; seated = false;
        if (u >= 1) { pos = e.to.clone(); yaw = e.yaw; tilt = null; } else break;
      } else if (e.rise) {
        const w = ease(u);
        pos = pos.clone().lerp(e.to, w); sit = 1 - w; ground = 1 - w;
        yaw = angLerp(yaw, yawOf(e.face.clone().sub(e.to).setY(0)), ease((u - 0.3) / 0.7));
        if (u < 1) break;
        pos = e.to.clone();
      }
    }
    if (seated) { const p = this.seatPlace(name, F); return { pos: p.pos, quat: p.quat, sit: 1, ground: 0, walking: 0, path: null, seated: true }; }
    const quat = YQ(yaw);
    if (tilt) quat.slerp(tilt, tiltW);
    return { pos, quat, sit, ground, walking, path, seated: false };
  }

  // ------------------------------------------------------------ the horse
  poseHorse(t) {
    const R = this.horse; const F = this.frame;
    const sunk = ramp(t, 89.2, 90.4) * (1 - ramp(t, 104.2, 105.2));
    const fly = ramp(t, LIFT - 0.1, LIFT + 0.7);
    // on the ground the horse follows the road; after the brow it follows the sleigh's flight; both are blended
    const gx = min(F.x, sleighX(LIFT)) + HORSE_AHEAD;
    // the snow bank has a sharp edge, so the horse stands on the ground averaged over its own length
    const gy = (x) => { let sum = 0; for (let k = -4; k <= 4; k++) sum += groundY(x + k * 0.22, this.roadAt(x + k * 0.22)); return sum / 9; };
    const onRoad = V(gx, gy(gx), this.roadAt(gx));
    const inDrift = ramp(t, 86.4, 87.4) * (1 - ramp(t, 105.6, 107.0));
    onRoad.y += (-0.02 - onRoad.y) * inDrift;
    let pos = onRoad;
    let yaw = yawOf(V(1, 0, (this.roadAt(gx + 0.9) - this.roadAt(gx - 0.9)) / 1.8));
    let pitch = atan2(gy(gx + 0.8) - gy(gx - 0.8), 1.6);
    const up = ramp(t, LIFT - 0.5, LIFT + 0.9);
    if (up > 0) {
      pos = onRoad.lerp(F.pos.clone().add(V(HORSE_AHEAD, 0, 0).applyQuaternion(F.q)), up);
      yaw = angLerp(yaw, F.yaw + PI / 2, up); pitch += (F.pitch - pitch) * up;
    }
    pos.y -= sunk * 0.52; pos.z -= sunk * 0.5; yaw += sunk * 0.17;
    const heave = bump(t, 104.1, 105.4, 0.35);
    pos.y += heave * 0.22;
    R.place(pos, YQ(yaw).multiply(E(-pitch - heave * 0.2, 0, 0)));
    const speed = max(0, (sleighX(t + 0.05) - sleighX(t - 0.05)) / 0.1);
    const moving = clamp(speed / 0.35) * (1 - fly);
    const trot = clamp((speed - 2.0) / 1.5);
    const stride = 1.25 + clamp(speed / 6) * 1.1; const s = F.x;
    const phase = t < LIFT ? this.stridePhase(s) : 0;
    const air = (t - LIFT) * 1.15;
    const offs = trot > 0.5 ? [0, 0.5, 0.5, 0] : [0, 0.5, 0.75, 0.25];
    const duty = 0.62 - trot * 0.14;
    const feet = R.legs.map((leg, i) => {
      const h = leg.home.clone();
      const u = phase + offs[i]; const f = u - floor(u);
      const reach = stride * duty * 0.5;
      let dz = 0, lift = 0;
      if (f < duty) dz = reach * (1 - 2 * f / duty); else { const w = (f - duty) / (1 - duty); dz = -reach + 2 * reach * ease(w); lift = sin(PI * w) * (0.13 + trot * 0.12); }
      h.z += dz * moving * 0.62; h.y += lift * moving;
      if (fly > 0) { const a = (air + offs[[0, 1, 2, 3][i]] * 0.5) * PI * 2; h.z += fly * ((leg.front ? 0.14 : -0.12) + sin(a) * 0.26); h.y += fly * (0.24 + max(0, cos(a)) * 0.18); }
      if (sunk > 0) { h.y += sunk * (leg.front ? 0.12 : 0.04); h.z += sunk * (leg.front ? 0.1 : 0); if (heave) h.y += sin(t * 14 + i * 2) * 0.1 * heave; }
      if (i === 0) h.y += bump(t, 84.3, 85.3, 0.3) * 0.08;
      return h;
    });
    const tired = bump(t, 80.5, 88.2, 1.0); const proud = bump(t, 105.4, 108, 0.7) + ramp(t, 122, 123);
    const lookBack = bump(t, 116.6, 119.4, 0.7); const buckle = bump(t, 3.9, 8.0, 0.6);
    const ears = bump(t, 84, 87, 0.6) * 0.8 + sunk * 0.4 - bump(t, 102.9, 104.4, 0.25) * 0.5;
    const shake = bump(t, 105.35, 106.3, 0.2) * sin(t * 24);
    const nod = sin(phase * PI * 4) * 0.045 * moving + (this.isChorus(t) ? bounce(t) * 0.03 : 0);
    R.pose({
      body: [0.02 * abs(sin(phase * PI * 2)) * moving + 0.005 * sin(t * 1.9), 0],
      neck: 0.03 + tired * 0.42 + sunk * 0.15 - proud * 0.10 + nod - bump(t, 102.9, 104.4, 0.3) * 0.2 + buckle * 0.05,
      head: [-proud * 0.05 + tired * 0.08, lookBack * 0.85 + buckle * 0.2 + shake * 0.25 + 0.5 * bump(t, 102.9, 103.9, 0.35), shake * 0.2],
      ears,
      tail: [sin(t * 3.1) * 0.1 - 0.25 * trot - fly * 0.4 + (t > 26.7 && t < 28.2 ? 0.45 * sin(t * 12) : 0), shakeWave(t) * (0.1 + 0.2 * moving) + (t > 119.5 && t < 121.5 ? sin(t * 13) * 0.45 : 0)],
      feet,
    });
    this.horseBase = pos; this.horseMoving = moving;
  }

  roadAt(x) { return this._road(x); }

  stridePhase(x) {
    // phase grows with distance at the stride that suits the speed there (tabulated once)
    if (!this._phase) {
      this._phase = []; let ph = 0; let t = 0; let last = sleighX(0);
      for (let k = 0; t <= LIFT + 0.1; k++, t = k * 0.02) { const nx = sleighX(t); const v = max(0, (nx - last) / 0.02); ph += max(0, nx - last) / (1.25 + clamp(v / 6) * 1.1); this._phase.push([nx, ph]); last = nx; }
    }
    const P = this._phase; let lo = 0, hi = P.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (P[m][0] < x) lo = m + 1; else hi = m; }
    return P[lo][1];
  }

  isChorus(t) { return (t > 38.9 && t < 64.1) || (t > 93.3 && t < 106) || (t > 132.2 && t < 138.9); }

  // ------------------------------------------------------------ hands
  /** named hand places in the character's own space; m: +1 left, -1 right */
  hand(name, pose, m, t) {
    const A = this.actors[name]; const L = A.arm; const sh = A.shY; const x = A.shX; const clear = A.headRx + A.H * 0.06; const w = shakeWave(t);
    const hip = A.hipY + (this.hipOff || 0);
    const up = this.hipOff || 0; // seated and crouched bodies carry the hands down with them
    const Y = (y) => y + up;
    switch (pose) {
      case 'rest': return V(m * (x + L * 0.22), Y(sh - L * 0.9), L * 0.08);
      case 'lap': return V(m * x * 0.55, hip + A.H * 0.06, L * 0.48);
      case 'reins': return V(m * A.H * 0.075, Y(sh - L * 0.58) + bounce(t) * 0.012, L * 0.66);
      case 'shake': return V(m * (x * 1.15), Y(sh - L * 0.16) + w * L * (name === 'santa' ? 0.15 : 0.23), L * 0.66);
      case 'soft': return V(m * x * 0.9, Y(sh - L * 0.42) + w * L * 0.04, L * 0.6);
      case 'high': return V(m * max(clear, x + L * 0.6), Y(sh + L * (name === 'santa' ? 0.36 : 0.26)) + w * L * 0.17, L * 0.34);
      case 'conduct': return V(m * (x + L * 0.42), Y(sh - L * 0.06) + shakeWave(t + 0.08) * L * 0.1, L * 0.55);
      case 'point': return V(m * (x * 0.9), Y(sh + L * 0.1), L * 0.96);
      case 'wide': return V(m * max(clear, x + L * 0.78), Y(sh - L * 0.12), L * 0.35);
      case 'belly': return V(m * A.H * 0.09, A.hipY + up + (sh - A.hipY) * 0.35, A.H * 0.19);
      case 'heart': return V(m * 0.02, Y(sh - L * 0.28), A.H * 0.15);
      case 'knees': return V(m * x * 0.55, hip + A.H * 0.02 + abs(sin(t * 6.3 + m)) * 0.06, L * 0.6);
      case 'rail': return V(m * x * 0.95, Y(sh - L * 0.55) + (name === 'arlo' ? 0.06 : 0), L * 0.9);
      case 'grip': return V(m * x * 1.25, Y(sh - L * 0.55), L * 0.45);
      case 'lean': return V(m * (x + L * 0.82), Y(sh - L * 0.1), L * 0.1);
      case 'wave': return V(m * max(clear + 0.03, x + L * 0.55) + sin(t * (name === 'tilly' ? 7.5 : name === 'santa' ? 6 : 7.8) + (m > 0 ? 0 : 1)) * L * 0.14, Y(sh + L * 0.3), L * 0.3);
      case 'clap': return V(m * (0.035 + 0.13 * (1 - bump(t, 129.46, 129.78, 0.12))), Y(sh - L * 0.28), L * 0.68);
      case 'clapLoop': return V(m * (0.035 + 0.09 * abs(sin(t * 7.7))), Y(sh - L * 0.3), L * 0.66);
      case 'throw': return V(m * (x + L * 0.25), Y(sh - L * 0.7 + bump((t % 1.44), 0.3, 0.9, 0.3) * L * 1.0), L * 0.6);
      case 'cheer': return V(m * max(clear, x + L * 0.5), Y(sh + L * 0.48) + bounce(t) * 0.03, L * 0.35);
      case 'hat': return V(m * clear * 0.95, Y(sh + L * 0.26), A.H * 0.13);
      case 'strap': return V(m * A.H * 0.12, Y(sh - L * 0.4), L * 0.75);
      default: return V(m * (x + L * 0.22), Y(sh - L * 0.9), L * 0.08);
    }
  }
  /** keys: [t, left pose, right pose, blend seconds] */
  hands(name, t) {
    const K = this.handKeys(name);
    return [[1, 1], [2, -1]].map(([i, m]) => {
      let v = this.hand(name, K[0][i], m, t);
      for (let k = 1; k < K.length; k++) { const [kt, , , d = 0.5] = K[k]; if (t < kt) break; const w = ramp(t, kt, kt + d); if (w >= 1) v = this.hand(name, K[k][i], m, t); else v.lerp(this.hand(name, K[k][i], m, t), w); }
      return v;
    });
  }
  handKeys(name) {
    return {
      santa: [[0, 'rest', 'rest'], [3.6, 'strap', 'strap', 0.7], [6.9, 'rest', 'strap'], [8.0, 'rest', 'rest'], [10.9, 'grip', 'rest', 0.4], [11.9, 'reins', 'point', 0.35], [13.0, 'reins', 'reins'], [16.2, 'reins', 'wide'], [18.6, 'reins', 'reins'], [22.0, 'reins', 'belly', 0.4], [25.2, 'reins', 'reins'], [26.1, 'reins', 'shake', 0.25], [28.2, 'reins', 'reins'], [30.4, 'reins', 'wide', 0.7], [32.2, 'reins', 'shake', 0.4], [36.4, 'reins', 'reins'],
        [38.9, 'reins', 'conduct', 0.3], [45.3, 'reins', 'belly'], [47.4, 'reins', 'conduct'], [51.4, 'reins', 'reins'], [52.5, 'reins', 'conduct', 0.3], [56.7, 'reins', 'high', 0.3], [58.4, 'reins', 'conduct'], [63.0, 'reins', 'high', 0.3], [64.4, 'reins', 'reins'], [67.6, 'reins', 'point', 0.6], [70.4, 'reins', 'reins'], [74.4, 'reins', 'wide', 0.6], [76.9, 'reins', 'heart'], [79.8, 'reins', 'reins'],
        [90.9, 'reins', 'wide', 0.3], [92.4, 'belly', 'belly', 0.5], [94.5, 'throw', 'throw', 0.35], [97.2, 'wide', 'wide'], [99.2, 'hat', 'belly', 0.45], [100.6, 'rest', 'rest'], [102.3, 'rail', 'rail', 0.35], [104.85, 'wide', 'wide', 0.45], [105.4, 'cheer', 'cheer', 0.35], [106.5, 'rest', 'rest', 0.6], [107.2, 'heart', 'rest', 0.8], [108.9, 'rest', 'rest'], [112.4, 'grip', 'rest', 0.4], [113.5, 'grip', 'hat', 0.45], [114.7, 'grip', 'rest'], [115.7, 'reins', 'reins', 0.5],
        [116.9, 'reins', 'soft', 0.7], [122.2, 'reins', 'reins'], [126.4, 'strap', 'reins'], [128.4, 'reins', 'reins'], [129.46, 'clap', 'clap', 0.12], [129.95, 'rest', 'wide', 0.35], [131.0, 'lap', 'conduct', 0.4], [133.2, 'reins', 'conduct', 0.4], [136.4, 'reins', 'high', 0.4], [138.8, 'reins', 'wave', 0.6], [144.0, 'reins', 'lap', 0.8]],
      fanny: [[0, 'rest', 'rest'], [63.9, 'rest', 'high', 0.5], [68.0, 'rest', 'soft'], [70.6, 'rest', 'rest'], [75.1, 'grip', 'rest', 0.4], [76.8, 'lap', 'lap', 0.7], [78.3, 'lap', 'wave'], [79.6, 'lap', 'lap'], [90.8, 'grip', 'grip', 0.3], [94.2, 'grip', 'shake', 0.35], [102.2, 'grip', 'lean', 0.6], [104.9, 'lap', 'shake'], [105.5, 'cheer', 'cheer'], [106.7, 'lap', 'lap', 0.7], [113.6, 'heart', 'lap'], [115.4, 'lap', 'soft'], [122.0, 'grip', 'lap'], [128.6, 'reins', 'reins', 0.6], [136.4, 'reins', 'reins'], [138.9, 'reins', 'wave'], [143.5, 'reins', 'reins']],
      arlo: [[0, 'shake', 'knees'], [5.0, 'knees', 'knees'], [8.2, 'wave', 'knees'], [10.2, 'lap', 'shake'], [12.2, 'lap', 'point'], [13.2, 'lap', 'shake'], [16.3, 'wide', 'wide'], [18.6, 'knees', 'knees'], [22.2, 'belly', 'belly'], [25.4, 'lap', 'shake'], [28.4, 'knees', 'knees'], [32.6, 'lap', 'soft'], [36.4, 'knees', 'knees'],
        [39.0, 'lap', 'shake', 0.2], [45.3, 'knees', 'knees'], [47.5, 'lap', 'shake'], [52.4, 'shake', 'shake'], [56.7, 'high', 'high', 0.3], [58.4, 'lap', 'shake'], [63.0, 'high', 'high', 0.3], [64.5, 'lap', 'lap'], [73.4, 'lap', 'wave'], [76.8, 'lap', 'soft'], [80.2, 'knees', 'knees'], [84.0, 'grip', 'grip'], [91.0, 'wide', 'wide', 0.25], [92.7, 'belly', 'belly'], [94.5, 'throw', 'throw', 0.3], [97.4, 'cheer', 'cheer'], [99.6, 'belly', 'rest'], [102.3, 'rail', 'rail', 0.3], [104.85, 'cheer', 'cheer', 0.3], [106.6, 'rest', 'rest'], [107.4, 'rest', 'point'], [108.9, 'rest', 'rest'], [112.6, 'grip', 'rest'], [114.0, 'lap', 'lap'], [115.6, 'lap', 'soft'], [122.2, 'high', 'high'], [125.6, 'lap', 'soft'], [129.5, 'clap', 'clap', 0.15], [130.4, 'cheer', 'cheer'], [132.3, 'lap', 'shake'], [135.3, 'high', 'high'], [138.9, 'lap', 'wave'], [144.6, 'lap', 'lap']],
      tilly: [[0, 'shake', 'shake'], [4.6, 'lap', 'lap'], [10.0, 'shake', 'shake'], [13.0, 'lap', 'lap'], [22.7, 'belly', 'belly'], [25.6, 'shake', 'shake'], [28.4, 'lap', 'lap'], [39.4, 'soft', 'soft'], [42.6, 'shake', 'shake'], [45.4, 'clapLoop', 'clapLoop'], [48.8, 'shake', 'shake'], [51.6, 'lap', 'lap'], [52.7, 'shake', 'shake'], [56.9, 'high', 'high'], [58.6, 'clapLoop', 'clapLoop'], [63.1, 'high', 'high'], [64.8, 'lap', 'lap'], [74.2, 'lap', 'wave'], [77.5, 'lap', 'lap'], [90.9, 'grip', 'grip', 0.3], [95.0, 'shake', 'grip'], [102.4, 'high', 'high', 0.35], [104.9, 'clapLoop', 'clapLoop'], [106.8, 'lap', 'lap'], [108.0, 'lap', 'point'], [110.4, 'lap', 'lap'], [115.8, 'soft', 'soft'], [119.0, 'lap', 'lap'], [122.4, 'high', 'high'], [125.4, 'shake', 'shake'], [129.6, 'clap', 'clap', 0.2], [130.6, 'lap', 'lap'], [133.8, 'shake', 'shake'], [136.5, 'high', 'high'], [138.9, 'wave', 'lap'], [144.8, 'lap', 'lap']],
    }[name];
  }

  // ------------------------------------------------------------ who sings, who looks where
  singsWord(name, w) {
    const l = w.line;
    if (name === 'santa') return true;
    const chorus = (l >= 8 && l <= 15) || (l >= 24 && l <= 27) || l >= 36;
    if (!chorus) return false;
    if (name === 'arlo') return true;
    if (name === 'fanny') return l >= 24;
    return /^(jingle|bells|way)$/.test(w.w.replace(/[^a-z]/g, ''));
  }

  gazeKeys(name) {
    return {
      santa: [[0, 'horse'], [7.9, 'cam'], [9.0, 'arlo'], [10.6, 'cam'], [11.8, 'spruce'], [12.7, 'cam'], [22.4, 'arlo'], [24.0, 'cam'], [31.9, 'arlo'], [33.6, 'tilly'], [35.2, 'cam'], [41.2, 'tilly'], [43.2, 'cam'], [49.4, 'tilly'], [50.8, 'cam'], [64.4, 'fanny'], [67.8, 'cam'], [74.0, 'fanny'], [77.6, 'cam'], [78.4, 'fanny'], [79.8, 'cam'], [84.2, 'horse'], [86.4, 'cam'], [87.6, 'horse'], [92.6, 'arlo'], [94.0, 'cam'], [101.8, 'sleigh'], [105.4, 'cam'], [107.0, 'moon'], [109.4, 'cam'], [113.5, 'cam'], [115.0, 'fanny'], [116.0, 'cam'], [117.4, 'horse'], [119.4, 'cam'], [128.4, 'fanny'], [129.5, 'cam'], [130.0, 'fanny'], [131.6, 'cam'], [139.6, 'cam']],
      fanny: [[0, 'cam'], [63.8, 'cam'], [75.0, 'cam'], [76.9, 'santa'], [78.6, 'santa'], [79.8, 'tilly'], [80.8, 'horse'], [90.0, 'cam'], [92.4, 'santa'], [94.2, 'cam'], [101.8, 'horse'], [105.0, 'cam'], [107.2, 'moon'], [110, 'santa'], [115.4, 'cam'], [119.6, 'horse'], [121.6, 'cam'], [128.3, 'santa'], [129.4, 'horse'], [131.0, 'cam'], [133.4, 'ahead'], [136, 'cam'], [141.2, 'cam']],
      arlo: [[0, 'cam'], [8.4, 'santa'], [11.9, 'spruce'], [13.2, 'cam'], [19.6, 'valley'], [22.1, 'santa'], [25, 'horse'], [27.6, 'cam'], [32.2, 'santa'], [36.8, 'cam'], [64.2, 'fanny'], [67.6, 'cam'], [74.5, 'fanny'], [80.6, 'horse'], [86, 'santa'], [87.6, 'horse'], [92.8, 'santa'], [94.2, 'cam'], [102.2, 'sleigh'], [105.2, 'cam'], [107.1, 'moon'], [109.3, 'cam'], [122.4, 'ahead'], [125.6, 'santa'], [129.8, 'cam'], [141.4, 'cam']],
      tilly: [[0, 'cam'], [5, 'horse'], [8.6, 'santa'], [12.0, 'spruce'], [13.4, 'cam'], [22.8, 'santa'], [25.6, 'arlo'], [28.6, 'cam'], [39.2, 'santa'], [45, 'cam'], [52, 'arlo'], [55, 'cam'], [73.8, 'fanny'], [78, 'cam'], [80.8, 'horse'], [90, 'cam'], [92.5, 'santa'], [96, 'cam'], [101.9, 'horse'], [105.2, 'cam'], [107.4, 'moon'], [110.4, 'santa'], [115.8, 'cam'], [133.6, 'ahead'], [136, 'cam'], [141.6, 'cam']],
    }[name];
  }
  gazePoint(name, what, camera) {
    const A = this.actors;
    if (what === 'cam') return camera.position.clone();
    if (what === 'horse') return this.horse.headW.clone();
    if (what === 'sleigh') return local(this.frame, 0, 0.9, 0);
    if (what === 'spruce') return V(142, 24, -10);
    if (what === 'moon') return A[name].headW.clone().add(V(20, 4.4, -1.4));
    if (what === 'valley') return A[name].headW.clone().add(V(2, -3, 8));
    if (what === 'ahead') return local(this.frame, 8, 1.4, 0);
    return A[what].headW.clone();
  }
  gaze(name, t, camera) {
    const keys = this.gazeKeys(name);
    let i = 0; for (let k = 1; k < keys.length; k++) if (keys[k][0] <= t) i = k;
    const now = this.gazePoint(name, keys[i][1], camera);
    if (!i) return now;
    const w = ramp(t, keys[i][0], keys[i][0] + 0.9);
    return w >= 1 ? now : this.gazePoint(name, keys[i - 1][1], camera).lerp(now, w);
  }

  // ------------------------------------------------------------ one person
  person(name, t, camera) {
    const A = this.actors[name]; const C = CFG[name]; const P = this.placeOf(name, t);
    A.place(P.pos, P.quat);
    const ph = C.ph; const tt = t - ph * 0.3;
    const sit = P.sit; const walk = P.walking; const chorus = this.isChorus(t);
    const energy = (chorus ? 1 : 0.4) * C.energy;
    const bench = (C.seatY - C.floor) + A.H * 0.055 - A.hipY;
    const onSnow = A.H * 0.085 - A.hipY;
    const bb = bounce(tt) * A.H * (chorus ? 0.007 : 0.003) * C.energy;
    const rideBob = P.seated && this.frame.speed > 0.4 ? 0.006 * sin(this.frame.x * 5.3 + ph * 7) : 0;
    const seatHip = (bench + (onSnow - bench) * P.ground) * sit;
    let hip = V(0, seatHip + bb + rideBob + walk * abs(sin((P.path?.s || 0) / C.stride * PI * 2)) * A.H * 0.014, -A.H * 0.01 * sit);
    this.hipOff = hip.y;
    const laugh = (name === 'santa' ? bump(t, 22.0, 25.4, 0.4) : 0) + bump(t, 92.6, 94.2, 0.35) + (name === 'arlo' ? bump(t, 22.4, 25.4, 0.4) : 0) + bump(t, 105.3, 106.4, 0.3);
    const roll = sway(t, ph * 0.4) * 0.05 * energy;
    let spine = [0.02 + walk * 0.07 + laugh * (-0.07 + 0.045 * abs(sin(t * 12 + ph * 5))), sway(t, ph) * 0.045 * (1 - walk) * (chorus ? 1 : 0.4), roll * (1 - walk * 0.6)];
    // lean with the haystack bends, feel the lyric
    if (P.seated) {
      const bend = (frameAt(t + 0.25).yaw - frameAt(t - 0.25).yaw) / 0.5;
      spine[2] += clamp(bend * 0.55, -0.2, 0.2) * (t > 50 && t < 65 ? 1.7 : 0.7);
      spine[0] += -0.09 * bump(t, 122.3, 125.6, 0.6) - this.frame.pitch * 0.35 * (1 - ramp(t, LIFT, LIFT + 1));
    }
    if (name === 'santa') spine[0] += bump(t, 3.5, 7.6, 0.7) * 0.28 + bump(t, 84.2, 87.4, 0.7) * 0.2 + bump(t, 102.3, 104.8, 0.4) * 0.3;
    if (name === 'arlo') spine[0] += bump(t, 87.8, 91.4, 0.5) * 0.18 + bump(t, 102.3, 104.8, 0.4) * 0.36;
    if (name === 'tilly') spine[0] += bump(t, 30.4, 33, 0.8) * -0.08 + bump(t, 74, 78, 0.7) * 0.14;
    if (name === 'fanny') spine[2] += bump(t, 102.1, 105.0, 0.5) * -0.34;
    if (name === 'fanny') spine[0] += bump(t, 128.6, 133.5, 0.7) * 0.1;

    let [hl, hr] = this.hands(name, t - ph * 0.25);
    if (walk > 0) { const sw = sin((P.path?.s || 0) / C.stride * PI) * A.arm * 0.3; hl.lerp(this.hand(name, 'rest', 1, t).add(V(0, 0, -sw)), walk); hr.lerp(this.hand(name, 'rest', -1, t).add(V(0, 0, sw)), walk); }
    // hands that touch real things
    const F = this.frame;
    const touch = (hand, world, w) => { if (w > 0) hand.lerp(A.toLocal(world), w); };
    if (name === 'santa') {
      const girth = V(-99.93, groundY(-99.93, -2) + 1.12, -1.58);
      touch(hl, girth.clone().add(V(0.09, 0.02 + 0.03 * sin(t * 5), 0)), bump(t, 3.7, 7.0, 0.6)); touch(hr, girth.clone().add(V(-0.09, -0.02 - 0.03 * sin(t * 5), 0)), bump(t, 3.7, 7.6, 0.6));
      touch(hr, girth.clone().add(V(0.25 + 0.04 * sin(t * 6), 0.2, 0.03)), bump(t, 6.9, 7.7, 0.3));
      const rail = bump(t, 102.3, 104.9, 0.4);
      touch(hl, local(F, 0.62, 0.74, 0.72), rail); touch(hr, local(F, 0.02, 0.72, 0.72), rail);
    }
    if (name === 'arlo') { const rail = bump(t, 102.35, 104.9, 0.4); touch(hl, local(F, -0.62, 1.02, 0.72), rail); touch(hr, local(F, -1.02, 1.12, 0.72), rail); }
    if (name === 'fanny') { const w = ramp(t, 128.7, 129.4); touch(hl, local(F, 0.66, 1.04, -0.20), w * (1 - ramp(t, 138.8, 139.4))); touch(hr, local(F, 0.66, 1.04, -0.38), w * (1 - ramp(t, 138.8, 139.4))); }
    if (name === 'santa') touch(hr, local(F, 0.66, 1.1, -0.2), bump(t, 133.3, 137.0, 0.6) * 0);

    // feet
    let fl = V(A.legX * 1.1, A.ankle, 0), fr = V(-A.legX * 1.1, A.ankle, 0);
    if (walk > 0 && P.path) {
      const Lc = C.stride; const duty = 0.6;
      [fl, fr] = [0, 1].map((i) => {
        const off = i * 0.5; const u = P.path.s / Lc + off; const k = floor(u); const f = u - k;
        const plant = (n) => (n - off) * Lc + duty * Lc / 2;
        let fs = plant(k); let lift = 0;
        if (f >= duty) { const w = (f - duty) / (1 - duty); fs += (plant(k + 1) - plant(k)) * ease(w); lift = sin(PI * w) * A.H * 0.07; }
        const q = polyline(P.path.pts, clamp(fs, 0, 1e9));
        const side = V(q.dir.z, 0, -q.dir.x);
        const world = q.p.clone().addScaledVector(side, (i ? -1 : 1) * A.legX * 1.1);
        world.y = groundY(world.x, world.z) + A.ankle + lift;
        return V((i ? -1 : 1) * A.legX * 1.1, A.ankle, 0).lerp(A.toLocal(world), clamp(walk * 1.6));
      });
    }
    if (sit > 0) {
      const dangle = (name === 'arlo' ? sin(t * 4.2) * 0.035 : sin(t * 2.7 + ph * 9) * 0.008) * (chorus ? 1.6 : 0.6) * (1 - P.ground);
      const seatLegs = (m) => {
        if (name === 'tilly') return V(m * A.legX * 1.25, A.hipY + hip.y - A.H * 0.03, (A.thigh + A.shin) * 0.93);
        return V(m * A.legX * 1.25, A.ankle + (name === 'arlo' ? 0.02 : 0) + dangle * m, A.thigh * (name === 'arlo' ? 1.05 : 1.18));
      };
      const snowLegs = (m) => V(m * A.legX * 2.1, A.ankle * 0.8 + A.H * (m > 0 ? 0.02 : 0.11), (A.thigh + A.shin) * (m > 0 ? 0.9 : 0.55));
      fl.lerp(seatLegs(1).lerp(snowLegs(1), P.ground), sit); fr.lerp(seatLegs(-1).lerp(snowLegs(-1), P.ground), sit);
    }
    if (P.seated && t >= 74.95 && name === 'fanny' && t < 76.7) { /* stepping up: legs follow the blend above */ }

    // head: look at the target, nod on the beat
    const goal = this.gaze(name, t - ph * 0.4, camera);
    const loc = A.toLocal(goal).sub(V(0, A.headY + hip.y, 0));
    const raw = atan2(loc.x, loc.z);
    let yaw = clamp(raw, -0.95, 0.95); if (abs(raw) > 2.3) yaw *= clamp((PI - abs(raw)) / 0.84);
    const pitch = clamp(-atan2(loc.y, hypot(loc.x, loc.z)), -0.36, 0.3);
    const sung = this.track.find((g) => g.vowel && t >= g.s && t < g.e && this.singsWord(name, g.word));
    const nod = (sung ? -0.02 : 0) + bounce(tt) * 0.028 * energy;
    const tilt = sway(t, ph + 0.4) * 0.06 * energy + (name === 'tilly' ? bump(t, 28.6, 32, 0.8) * 0.18 : 0);
    // shoulders and chest turn a little with the gaze so a seated singer can face a side lens
    spine[1] += yaw * 0.28;
    A.pose({ hip, hipR: [-this.frame.pitch * 0 * sit, 0, roll * 0.2 * (1 - sit)], spine, head: [pitch + nod - laugh * 0.05, yaw * 0.72, tilt], handL: hl, handR: hr, footL: fl, footR: fr, kneeOut: 0.12 + sit * 0.15 });
    this.face(name, t);
    this.hipOff = 0;
    return P;
  }

  face(name, t) {
    const A = this.actors[name]; const C = CFG[name];
    const gate0 = !(name === 'fanny' && t < 76.7);
    const mouth = mouthAt(this.track, t, (w) => gate0 && this.singsWord(name, w), C.jaw);
    let loud = 0, singing = Object.keys(mouth).length > 0;
    if (this.env && singing) {
      const at = (x) => this.env.env[floor(x * this.env.rate)] ?? 0;
      const v = at(t) * 0.2 + at(t + 0.03) * 0.3 + at(t + 0.06) * 0.3 + at(t + 0.09) * 0.2;
      loud = clamp((v - 0.08) / 0.5); const gate = clamp((v - 0.025) / 0.07);
      const lips = 1 - clamp((mouth.viseme_PP || 0) / C.jaw);
      for (const k of Object.keys(mouth)) mouth[k] *= (0.35 + 0.35 * loud) * gate + (k === 'viseme_PP' ? 0.5 : 0);
      mouth.viseme_aa = clamp((mouth.viseme_aa || 0) + loud * 0.55 * C.jaw * lips * gate);
      loud *= gate * lips;
    }
    let open = 0;
    for (const v of VISEMES) { A.morph(v, clamp(mouth[v] || 0)); if (v !== 'viseme_PP') open = max(open, mouth[v] || 0); }
    const surprised = bump(t, 91.0, 92.6, 0.3);
    const wonder = bump(t, 105.2, 109.6, 0.4) + bump(t, 133.1, 135.4, 0.4);
    const startled = name === 'tilly' ? bump(t, 129.58, 130.4, 0.12) : 0;
    const laughing = clamp(bump(t, 92.6, 94.4, 0.3) + (name === 'santa' || name === 'arlo' ? bump(t, 22.1, 25.4, 0.3) : 0) + bump(t, 105.3, 106.6, 0.3) + bump(t, 130.2, 131.8, 0.3));
    const uhoh = bump(t, 84.4, 90.8, 0.6) * (name === 'santa' ? 1 : 0.8);
    const end = ramp(t, 141.2, 142.2);
    const smile = clamp(C.smile + laughing * 0.4 + end * 0.2 - uhoh * 0.4 - (surprised + startled) * 0.45) * (1 - open * 0.3);
    A.morph('mouthSmileLeft', smile); A.morph('mouthSmileRight', smile);
    const jaw = open * 0.3 + loud * 0.12 + (surprised + startled) * 0.3 + wonder * 0.12 * (1 - open) + uhoh * 0.08 * (1 - open) + laughing * (1 - open) * (0.2 + 0.1 * abs(sin(t * 12)));
    A.morph('jawOpen', clamp(jaw, 0, name === 'santa' ? 0.4 : 0.55));
    A.morph('mouthFunnel', (uhoh * 0.25 + surprised * 0.4) * (1 - open));
    const period = 3.1 + C.ph * 2.6; const bt = (t + C.ph * 7) % period;
    const blink = bt < 0.16 ? sin(PI * bt / 0.16) : 0;
    const wink = name === 'santa' ? bump(t, 145.9, 146.7, 0.18) : 0;
    A.morph('eyeBlinkLeft', max(blink * (1 - end), wink)); A.morph('eyeBlinkRight', blink * (1 - wink));
    A.morph('eyeSquintLeft', laughing * 0.18); A.morph('eyeSquintRight', laughing * 0.18);
    const wide = clamp(C.wide + (surprised + startled) * 0.4 + wonder * 0.35 - laughing * 0.1);
    A.morph('eyeWideLeft', wide * (1 - wink)); A.morph('eyeWideRight', wide);
    const brow = clamp(uhoh * 0.5 + surprised * 0.5 + wonder * 0.35 + (name === 'santa' && open > 0.05 ? 0.3 : 0.05));
    A.morph('browInnerUp', brow); A.morph('browOuterUpLeft', surprised * 0.45 + wonder * 0.25); A.morph('browOuterUpRight', surprised * 0.45 + wonder * 0.25);
    A.morph('cheekSquintLeft', smile * 0.6); A.morph('cheekSquintRight', smile * 0.6);
  }

  // ------------------------------------------------------------ the whole picture at song time t
  pose(t, camera) {
    this._road ||= (x) => groundRoad(x);
    const F = this.frame = frameAt(t);
    this.sleigh.group.position.copy(F.pos); this.sleigh.group.quaternion.copy(F.full); this.sleigh.group.updateMatrixWorld();
    this.poseHorse(t);
    const where = {};
    for (const n of NAMES) where[n] = this.person(n, t, camera);
    const A = this.actors;

    // hand bells hang from the palm and swing behind it
    const hold = { arlo: 'R', tilly: 'R', fanny: 'R' };
    for (const [n, side] of Object.entries(hold)) {
      const bell = this.bells[n]; bell.position.copy(A[n].palm[side]);
      const ringing = this.isChorus(t) || t < 4 ? 1 : 0.25;
      bell.quaternion.setFromEuler(new THREE.Euler(sin(t * 5) * 0.06, 0, shakeWave(t - 0.06) * 0.5 * ringing));
      bell.visible = !(n === 'fanny' && t > 128.6);
    }
    const strapOn = (t > 25.6 && t < 28.6) || (t > 32.0 && t < 36.8);
    this.strap.visible = strapOn;
    if (strapOn) { this.strap.position.copy(A.santa.palm.R); this.strap.rotation.z = shakeWave(t - 0.05) * 0.28; }

    // reins from the driver's hands to the bit; shafts from the sleigh to the collar
    const bit = (s) => this.horse.toWorld(this.horse.P.Head.clone().add(V(s * 0.1, -0.24, 0.33).applyQuaternion(this.horse.D.Head)));
    const collar = (s) => this.horse.toWorld(this.horse.P.Chest.clone().add(V(s * 0.38, -0.12, 0.28).applyQuaternion(this.horse.D.Chest)));
    const give = ramp(t, 128.8, 129.4);
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1; // +1 the horse's left = sleigh north side
      const seated = where.santa.seated;
      const rest = local(F, 1.31, 1.07, -s * 0.18);
      let hand = rest.clone();
      if (seated) { hand = (s > 0 ? A.santa.palm.L : A.santa.palm.R).clone(); if (t > 128.8) hand.lerp((s > 0 ? A.fanny.palm.L : A.fanny.palm.R).clone(), give * (1 - ramp(t, 138.8, 139.4))); }
      const b = bit(-s);
      const dash = local(F, 1.34, 1.06, -s * 0.2);
      const sag = dash.clone().lerp(b, 0.5); sag.y -= 0.22 - 0.12 * clamp(F.speed / 5);
      this.reins[i]([hand, dash, sag, b]);
      const c = collar(-s);
      const a = local(F, 1.35, 0.52, -s * 0.6);
      const m = a.clone().lerp(c, 0.5); m.y -= 0.12;
      this.shafts[i]([a, m, c]);
    }
    this.tracks(t);
    this.set.update(t, camera);
    this.bursts(t, F);
  }

  bursts(t, F) {
    const emit = (pts, on, fn) => {
      pts.visible = on; if (!on) return;
      const p = pts.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { const r = fn(i); if (r) p.setXYZ(i, r.x, r.y, r.z); else p.setXYZ(i, 0, -500, 0); }
      p.needsUpdate = true;
    };
    const cam = (v) => v; // kept for clarity
    // powder thrown back by the runners and hooves
    emit(this.spray, F.speed > 0.5 && t < LIFT, (i) => {
      const life = (t * (1.3 + rnd(i, 2) * 0.8) + rnd(i, 1)) % 1; const k = clamp(F.speed / 4);
      if (rnd(i, 7) > k) return null;
      const hoof = i % 3 === 0;
      const x = hoof ? HORSE_AHEAD - 0.6 - life * 0.8 : -1.55 - life * 0.9;
      return cam(local(F, x + (rnd(i, 5) - 0.5) * 0.3, 0.04 + sin(PI * life) * (0.14 + 0.3 * rnd(i, 3)) * k, (i % 2 ? 0.58 : -0.58) * (hoof ? 0.4 : 1) + (rnd(i, 4) - 0.5) * 0.35 * life));
    });
    // the drift: powder bursts up as the horse sinks, as the two land, and as it heaves out
    const events = [[89.6, V(74.8, 0.5, -0.6), 1.5], [92.45, V(71.4, 0.3, 2.2), 1.1], [92.55, V(70.0, 0.3, 2.4), 0.9], [104.55, V(75.6, 0.4, -0.7), 1.6]];
    emit(this.tumble, t > 89.6 && t < 107, (i) => {
      const [at, c, size] = events[i % 4]; const u = t - at; if (u < 0 || u > 1.7) return null;
      const a = rnd(i, 11) * PI * 2, sp = (0.3 + rnd(i, 12) * 1.3) * size, up = (0.8 + rnd(i, 13) * 2.0) * size;
      const p = V(c.x + cos(a) * sp * u * 0.8, c.y + up * u - 2.1 * u * u, c.z + sin(a) * sp * u * 0.7);
      return p.y < c.y - 0.35 ? null : p;
    });
    // handfuls tossed on "bells" and "way" in the third chorus
    const throws = [94.9, 96.34, 99.22];
    emit(this.toss, t > 94.8 && t < 101, (i) => {
      const k = i % 3; const u = t - throws[k] - rnd(i, 21) * 0.12; if (u < 0 || u > 1.3) return null;
      const who = i % 2 ? this.actors.santa : this.actors.arlo;
      const from = who.palm[i % 4 < 2 ? 'L' : 'R'];
      return V(from.x + (rnd(i, 22) - 0.5) * u * 1.2, from.y + (1.3 + rnd(i, 23) * 1.2) * u - 2.0 * u * u, from.z + (rnd(i, 24) - 0.35) * u * 1.1);
    });
    emit(this.clapPuff, t > 129.58 && t < 130.6, (i) => {
      const u = t - 129.58; const c = this.actors.santa.palm.L.clone().lerp(this.actors.santa.palm.R, 0.5);
      const a = rnd(i, 31) * PI * 2, e = rnd(i, 32) * PI - PI / 2, d = (0.1 + rnd(i, 33) * 0.35) * (1 - Math.exp(-u * 5));
      return c.add(V(cos(a) * cos(e) * d, sin(e) * d - u * u * 0.18, sin(a) * cos(e) * d));
    });
    // the horse's breath
    emit(this.breath, t < LIFT, (i) => {
      const cycle = (t * 0.7 + (i % 2) * 0.5) % 1; if (cycle > 0.55) return null;
      const u = cycle / 0.55; const nose = this.horse.muzzleW.clone();
      const fwd = V(0, 0, 1).applyQuaternion(this.horse.holder.quaternion);
      return nose.addScaledVector(fwd, u * 0.5 + rnd(i, 41) * 0.12 * u).add(V((rnd(i, 42) - 0.5) * 0.2 * u, -0.08 * u + (rnd(i, 43) - 0.5) * 0.18 * u - 0.12, (rnd(i, 44) - 0.5) * 0.2 * u));
    });
  }

  // ------------------------------------------------------------ the camera of a shot
  camera(cam, shot, u, D) {
    const c = shot.camera?.jingle3 || {};
    const t = (c.t0 ?? 0) + u;
    const lin = clamp(u / max(0.1, D)); const w = ease(lin) * 0.6 + lin * 0.4;
    const mix = (a, b) => V(...a).lerp(V(...(b || a)), w);
    const eye = mix(c.eye || [0, 2, 6], c.eye2), look = mix(c.look || [0, 1, 0], c.look2);
    const F = frameAt(t);
    if (c.mode === 'sleigh') { const q = YQ(F.yaw); eye.applyQuaternion(q).add(F.pos); look.applyQuaternion(q).add(F.pos); }
    else if (c.mode === 'horse') { const q = YQ(F.yaw); const p = local(F, HORSE_AHEAD, 0, 0); if (t < LIFT) p.set(F.x + HORSE_AHEAD, groundY(F.x + HORSE_AHEAD, groundRoad(F.x + HORSE_AHEAD)), groundRoad(F.x + HORSE_AHEAD)); eye.applyQuaternion(q).add(p); look.applyQuaternion(q).add(p); }
    else if (c.mode === 'track') { const x = F.x; eye.add(V(x, F.pos.y, 0)); look.add(V(x, F.pos.y, 0)); }
    else if (c.mode === 'face') {
      // framed from the singer's own head: eye and look are offsets in the sleigh's heading (x forward, z right)
      const A = this.actors[c.who || 'santa'];
      const F2 = this.frame = frameAt(t);
      this.sleigh.group.position.copy(F2.pos); this.sleigh.group.quaternion.copy(F2.full);
      const P = this.placeOf(c.who || 'santa', t);
      const hipY = (CFG[c.who || 'santa'].seatY - CFG[c.who || 'santa'].floor + A.H * 0.055 - A.hipY) * P.sit * (1 - P.ground) + (A.H * 0.085 - A.hipY) * P.ground;
      const head = V(0, A.headY + hipY, 0).applyQuaternion(P.quat).add(P.pos);
      const q = YQ(c.yaw ?? F2.yaw);
      eye.applyQuaternion(q).add(head); look.applyQuaternion(q).add(head);
    }
    eye.add(V(sin(t * 0.61) * 0.004, sin(t * 0.83) * 0.0035, 0));
    this.fill.position.copy(eye).add(V(0, 0.35, 0)); this.fill.target.position.copy(look); this.fill.target.updateMatrixWorld(); this.fill.updateMatrixWorld();
    const fov = (c.fov || 32) + ((c.fov2 || c.fov || 32) - (c.fov || 32)) * w;
    cam.fov = fov; cam.near = 0.1; cam.far = 3000; cam.position.copy(eye); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    return { look, d: eye.distanceTo(look) };
  }
}

import { roadZ } from './Jingle3Set.js';
function groundRoad(x) { return roadZ(x); }
