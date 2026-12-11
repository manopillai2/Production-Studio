// ep 52 v2: the village folk who live their own little stories while the family's song plays
// (Mr Bun minds the shop, Pip walks her bike along Holly Lane, Rose and the baby wait in their lit window,
// Grandpa Tom drives his red car home in the morning, a snowman guards the yard). Pure function of song time.
import * as THREE from 'three';
import { Person, Journey, V, clamp, ramp, pulse, lerp } from './Hill45Rig.js';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { buildBike, buildCar, buildSnowman } from './Nick12Folk.js';

const { sin, cos, abs, max, min, PI, hypot } = Math;
const STILL = new Journey([0, 0, 0], [], [[0, 0]]);

export async function loadFolk(stage, S) {
  const specs = [['mrbun', 1.45, 0.42, 1.35], ['pip', 1.40, 0.4, 0.95], ['rose', 1.40, 0.4, 0.95], ['tom', 1.42, 0.42, 1.3], ['baby', 0.52, 0.5, 0.5]];
  const out = await Promise.all(specs.map(async ([n, h, hr, build]) => {
    const g = await loadGLTF(`/media/episode-52-cast-v6/${n}.glb`);
    const a = new Person(clone(g.scene), n);
    a.k = 1; a.height = h; a.headHalf = h * hr * 0.53; a.belly = 0.1 * h * build * 0.82;
    const R = a.restPos;
    a.ankle = R.LeftFoot.y; a.hipY = R.Hips.y; a.hipX = abs(R.LeftUpLeg.x); a.shoulderY = R.LeftArm.y; a.shoulderX = abs(R.LeftArm.x);
    a.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand);
    const up = h * hr * 0.46;
    a.headPoint = function head() { const p = this.pos('Head'); p.y += up; return p; };
    a.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) m.metalness = /brass|iron|gold|buckle/i.test(m.name) ? 0.8 : 0; });
    a.waveRate = 9; S.group.add(a.holder);
    return [n, a];
  }));
  const V2 = { folk: Object.fromEntries(out) };
  V2.bike = buildBike(); V2.car = buildCar(); V2.snow = buildSnowman({ scale: 1.0, hat: 'bobble', scarf: '#c9363c', seed: 3 });
  V2.snow2 = buildSnowman({ scale: 0.75, hat: 'top', scarf: '#2f8f5a', seed: 8 });
  for (const o of [V2.bike, V2.car, V2.snow, V2.snow2]) S.group.add(o.group);
  V2.snow.group.position.set(4.4, 0, 6.4); V2.snow.group.rotation.y = -0.5;
  V2.snow2.group.position.set(-4.6, 0, 7.6); V2.snow2.group.rotation.y = 0.6;
  return V2;
}

const BASE = { reach: 0.84, width: 0.06, bob: 0.028, sway: 0.02, hipYaw: 0.09, roll: 0.05, chest: 0.06, swing: 0.24, out: 0.1, lean: 0.01, clear: 0.045, toeOut: 0.1, breath: 2.4 };
const style = (seed, o = {}) => ({ ...BASE, seed, ...o });
const face = (t, seed, smile = 0.7, joy = 0.15) => {
  const i = Math.floor(t / 4.3); let blink = 0; const c = i * 4.3 + ((sin(i * 127.1 + seed) * 43758.5 % 1 + 1) % 1) * 2.5; const d = abs(t - c); if (d < 0.1) blink = 1 - d / 0.1;
  return { eyeBlinkLeft: blink, eyeBlinkRight: blink, eyeSquintLeft: 0.08 + joy * 0.3, eyeSquintRight: 0.08 + joy * 0.3, cheekSquintLeft: 0.22 + joy * 0.25, cheekSquintRight: 0.22 + joy * 0.25, mouthSmileLeft: smile, mouthSmileRight: smile, browInnerUp: 0.04, browOuterUpLeft: 0.1, browOuterUpRight: 0.1 };
};

/* v7 (user: every walk too fast for babies): Pip walks her bike at 0.45 m/s (v6 1.15 m/s): 7.65 m in the evening (0-17 s), 8.55 m at dawn (158-177 s) */
const PIP = new Journey([-1.0, 0, 14.4], [{ a: 0.0, b: 17.0, pts: [[-8.65, 0, 14.4]] }, { a: 158.0, b: 177.0, jump: [3.0, 0, 14.4], pts: [[-5.55, 0, 14.4]] }], [[0, -90], [157, 90, 1.0]]);

const wave = (A, side, m, t, t0, t1) => {
  const w = pulse(t, t0, t1, 0.5);
  return (AA, tt, relaxed) => {
    if (w <= 0.001) return relaxed;
    const sh = AA.pos(`${side}Arm`);
    const up = sh.clone().add(AA.dir(m * 0.28, 0.1, 0.5).multiplyScalar(AA.arm * 0.8)).add(V(0, AA.arm * 0.62, 0)).add(AA.dir(m * sin(tt * 7) * 0.09, 0, 0));
    return relaxed.clone().lerp(up, w);
  };
};

function carState(t) {
  // the red car crosses the lane in the opening, hides, and drives home at 160 s
  if (t < 12) { const x = lerp(14, -14, clamp(t / 12)); return { x, vis: true, speed: 2.3, door: 0, dist: -x }; }
  if (t < 158) return { x: -14, vis: false, speed: 0, door: 0, dist: 28 };
  const k = clamp((t - 158) / 8.5); const e = 1 - (1 - k) ** 2; const x = lerp(12, -1.8, e);
  return { x, vis: true, speed: k < 1 ? 1 : 0, door: 0, dist: 28 + (12 - x) };
}

/** called by Nick12Stage.pose after the family is posed */
export function poseVillage(t, cam, S) {
  const { folk, bike, car, snow, snow2 } = S.village; const set = S.set;
  const kid = (A, o) => S.person(A, STILL, t, cam, { seatH: 0.1, seatReach: 0.8, grip: () => 0.28, palm: undefined, ...o });
  const here = (x, y, z) => V(x, y, z);
  // ---- Mr Bun: minds the shop, waves at the dawn customers
  { const A = folk.mrbun; const w = ramp(t, 163.0, 163.6) * (1 - ramp(t, 168.8, 169.4));
    kid(A, { style: style(3.1), root: () => ({ p: here(12.0, 0.0, 16.9), heading: PI + 0.18 + 0.12 * sin(t * 0.35), walk: null }),
      left: (AA, tt, r) => r, right: wave(A, 'Right', -1, t, 163.4, 168.8), gaze: () => here(10.5 + 2 * sin(t * 0.2), 1.3, 14.6) });
    A.face(face(t, 3, 0.8, 0.2 + 0.4 * w)); }
  // ---- Pip: walks her bike along Holly Lane (twice: once in the evening, once at dawn)
  { const A = folk.pip; const vis = t < 19 || t > 157; A.holder.visible = vis; bike.group.visible = vis;
    if (vis) {
      const st = PIP.at(t); const root = st.p.clone(); const hd = st.heading; const wk = st.walk;
      const fwd = V(sin(hd), 0, cos(hd)); const right = V(-cos(hd), 0, sin(hd)).multiplyScalar(-1); // pip's left (+x) is (cos,-sin)
      const left = V(cos(hd), 0, -sin(hd));
      const dist = t < 19 ? (wk ? wk.s : (t >= 17 ? 7.65 : 0)) : 7.65 + (wk ? wk.s : (t >= 177 ? 8.55 : 0)); /* the wheels roll exactly as far as she walks */
      bike.group.position.copy(root).addScaledVector(left, -0.36); bike.group.rotation.y = hd; bike.update(dist, { bell: pulse(t, 164.2, 164.8, 0.2), basket: true });
      bike.group.updateMatrixWorld(true);
      const g = new THREE.Vector3(); bike.anchors.gripL.getWorldPosition(g);
      const want = root.clone().addScaledVector(left, -0.30).addScaledVector(fwd, 0.30); want.y = g.y;
      bike.group.position.add(want.sub(g).setY(0)); bike.group.updateMatrixWorld(true);
      bike.anchors.gripL.getWorldPosition(g);
      const wv = pulse(t, 165.8, 169.5, 0.5);
      kid(A, { style: style(7.7, { reach: 0.9 }), root: () => ({ p: root.clone(), heading: hd, walk: wk }),
        left: wave(A, 'Left', 1, t, 166.0, 169.4), right: (AA, tt, r) => g.clone().add(V(0, 0.02, 0)), gaze: () => (t > 164 ? here(-1.85, 1.0, 4.4) : root.clone().addScaledVector(fwd, 3).setY(1.2)) });
      A.face(face(t, 7, 0.75, 0.2 + 0.4 * wv));
    }
  }
  // ---- Rose and the baby: a lit window, a lullaby, an early wake-up
  // v4: a proper cradle hold. The baby lies on its back across Rose's forearms in front of her chest, below her chin (head to her left, bottom in her right hand);
  // her left hand cups the baby's shoulder from underneath, her right hand its bottom; the baby's back rests on both forearms and no hand goes through the blanket, the body or the head. She looks down at it and now and then up at the street, rocking slowly.
  { const A = folk.rose; const B = folk.baby; const rock = sin(t * 0.9) * 0.015; const sway = sin(t * 0.9 + 0.6);
    const look = 0.5 + 0.5 * sin(t * 0.33 + 1.0); const fc = pulse(t, 30.9, 33.6, 0.5); /* v6 face-camera key: shot 14 (31.3-33.3 s) she looks up at the street, smiling, never down at the baby */ const down = ramp(look, 0.35, 0.65) * (1 - fc);
    kid(A, { style: style(5.2), root: () => ({ p: here(-7.05, 0.07, 0.05), heading: PI / 2 - 0.1 + sway * 0.04, walk: null }),
      left: (AA, tt, r) => here(-6.70, 0.86 + rock, -0.13), right: (AA, tt, r) => here(-6.70, 0.86 + rock, 0.13),
      gaze: () => here(-6.62, 0.95, -0.12).lerp(here(-5.6, 1.3, 0.3 * sin(t * 0.3)).lerp(here(-4.9, 1.3, 0.0), fc), 1 - down) });
    A.face(face(t, 5, 0.85, 0.25 + 0.3 * fc));
    B.place(here(-6.68, 0.915 + rock, 0.27), 0.1 * sway, -PI / 2, 1); B.holder.updateMatrixWorld(true); B.face(face(t, 9, 0.7, 0.1)); }
  // ---- Grandpa Tom: drives his red car home at dawn and waves from the window
  { const A = folk.tom; const c = carState(t); car.group.visible = c.vis; A.holder.visible = c.vis;
    if (c.vis) {
      car.group.position.set(c.x, 0, 13.2); car.group.rotation.y = -PI / 2; car.update(c.dist, { lights: t < 12 || t > 157, brake: c.speed === 0 && t > 158 ? 1 : 0, door: 0, snowRoof: t < 12 ? 0.8 : 0.3, snowScreen: 0 });
      car.group.updateMatrixWorld(true);
      const seat = new THREE.Vector3(); car.anchors.driverSeat.getWorldPosition(seat); const wheel = new THREE.Vector3(); car.anchors.steeringWheel.getWorldPosition(wheel);
      const wv = ramp(t, 167.0, 167.6) * (1 - ramp(t, 172.5, 173.2));
      kid(A, { style: style(1.4), seat: () => 1, seatH: 0.1, root: () => ({ p: here(seat.x, seat.y + 0.06 - 0.1, seat.z), heading: -PI / 2, walk: null }),
        left: (AA, tt, r) => wheel.clone().add(V(0, 0, 0.14)), right: wave(A, 'Right', -1, t, 167.2, 172.8), gaze: () => (t > 164 ? here(-1.85, 1.1, 4.0) : here(c.x - 4, 1.2, 13.2)) });
      A.face(face(t, 1, 0.9, 0.3 + 0.4 * wv)); }
  }
  // ---- snowmen sway; the big one nods when the sleigh crosses
  snow.update(t, { wind: 0.4 }); snow2.update(t + 2, { wind: 0.3 });
}
