// Episode 67 "A Little Better Every Day": what the children's hands do and when. Palm goals for the shared contact skill (contact.placeHand), driven by a job table per child:
// [from, to, ease in, ease out, goalFn(ctx, t) -> [{ side, p, n, f, curl }]]. Weights ease in and out, so no hand jumps. ctx = { A, S, C (resolve, actors, bunny, P), t }.
// The things the children hold are placed in the palm by Better67Props.carry(); the goals below only bring the hand where the thing belongs.
import * as THREE from 'three';
import { contact } from './motion/v2/index.js';
import { SQ, STARS, LEDGE } from './Better67Props.js';
import { DINE } from './Better67Layout.js';

const { sin, cos, max, min, PI, abs } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const SIDES = [['Left', 1], ['Right', -1]];
const fwd = (A) => A.dir(0, 0, 1); const left = (A) => A.dir(1, 0, 0);
const sc = (A) => A.height / 1.2;
const chest = (A, ahead, drop, x = 0) => A.pos('Neck').addScaledVector(fwd(A), ahead * sc(A)).addScaledVector(left(A), x * sc(A)).add(V(0, -drop * sc(A), 0));
const goal = (side, p, n, f, curl = 0.2) => ({ side, p, n, f, curl });
const sideM = (side) => (side === 'Left' ? 1 : -1);

const both = (fn) => (c, t) => SIDES.flatMap(([side, m]) => fn(c, t, side, m));
const cheeks = both(({ A }, t, side, m) => [goal(side, A.pos('Head').add(V(0, 0.05 * sc(A), 0)).addScaledVector(left(A), m * A.height * 0.14).addScaledVector(fwd(A), A.height * 0.09), left(A).multiplyScalar(-m), V(0, 1, 0).addScaledVector(fwd(A), 0.2).normalize(), 0.15)]);
const armsUp = both(({ A }, t, side, m) => { const s = A.pos(`${side}Arm`); return [goal(side, s.clone().addScaledVector(left(A), m * A.arm * 0.42).addScaledVector(fwd(A), A.arm * 0.3).add(V(0, A.arm * 0.72, 0)), fwd(A), V(0, 1, 0).addScaledVector(left(A), m * 0.3).normalize(), 0.08)]; });
const openArms = both(({ A }, t, side, m) => { const s = A.pos(`${side}Arm`); return [goal(side, s.clone().addScaledVector(left(A), m * A.arm * 0.62).addScaledVector(fwd(A), A.arm * 0.45).add(V(0, -A.arm * 0.2, 0)), fwd(A).add(V(0, 0.3, 0)).normalize(), left(A).multiplyScalar(m).add(V(0, -0.3, 0)).normalize(), 0.1)]; });
const clap = (at) => ({ A }, t) => { let g = 0.07; for (const c of at) g = min(g, 0.012 + 0.058 * clamp(abs(t - c) / 0.28)); return SIDES.map(([side, m]) => goal(side, chest(A, 0.14, 0.1, m * g), left(A).multiplyScalar(-m), fwd(A).add(V(0, 1, 0)).normalize(), 0.08)); };
const waveHi = (t0, side = 'Right', hz = 1.6) => ({ A }, t) => { const m = sideM(side); const s = A.pos(`${side}Arm`); const lat = left(A).multiplyScalar(m).setY(0).normalize(); const f = fwd(A).setY(0).normalize(); const w = sin(2 * PI * hz * (t - t0));
  return [goal(side, s.clone().addScaledVector(lat, A.arm * (0.62 + 0.12 * w)).addScaledVector(f, A.arm * 0.32).add(V(0, A.arm * 0.22, 0)), f, V(0, 1, 0).addScaledVector(lat, 0.35 + 0.25 * w).normalize(), 0.06)]; };
const heart = ({ A }) => [goal('Right', chest(A, 0.1, 0.17, -0.02), fwd(A).multiplyScalar(-1), left(A).add(V(0, 0.5, 0)).normalize(), 0.12)];
const raiseR = ({ A }) => { const s = A.pos('RightArm'); return [goal('Right', s.clone().addScaledVector(fwd(A), A.arm * 0.3).addScaledVector(left(A), -A.arm * 0.2).add(V(0, A.arm * 0.78, 0)), fwd(A), V(0, 1, 0), 0.3)]; };
const lowR = ({ A }) => [goal('Right', A.pos('RightArm').addScaledVector(fwd(A), A.arm * 0.6).add(V(0, -A.arm * 0.55, 0)), V(0, 1, 0), fwd(A), 0.3)];
const wiggle = both(({ A }, t, side, m) => [goal(side, chest(A, 0.2, 0.08, m * (0.1 + 0.04 * sin(t * 18))), V(0, 1, 0), fwd(A), 0.05 + 0.5 * abs(sin(t * 18)))]);
const point = (side, target) => ({ A, C }, t) => { const s = A.pos(`${side}Arm`); const d = C.resolve(typeof target === 'function' ? target(t) : target).sub(s).normalize(); return [goal(side, s.clone().addScaledVector(d, A.arm * 0.96), V(0, -1, 0).addScaledVector(d, d.y).normalize(), d, 0.12)]; };
/** a hand carrying something to a world point (a star to its square), palm facing it */
const toPoint = (side, fn) => ({ A }, t) => { const p = typeof fn === 'function' ? fn(t) : fn; return [goal(side, p.clone(), V(0, 0, -1), V(0, 1, 0), 0.3)]; };
const brush = (side = 'Right', hz = 3.2, t0 = 41.58) => ({ A }, t) => { const w = sin(2 * PI * hz * (t - t0)); const m = sideM(side);
  return [goal(side, A.pos('Head').addScaledVector(fwd(A), A.height * 0.1 + 0.02 * w).add(V(0, -A.height * 0.06, 0)).addScaledVector(left(A), m * A.height * 0.012 + 0.012 * w), left(A).multiplyScalar(-m), V(0, 1, 0).addScaledVector(fwd(A), 0.2).normalize(), 0.5)]; };
const toBasin = (rub = false) => both(({ A, C }, t, side, m) => { const b = C.P.anchors.wash(A); const w = rub ? 0.05 * sin(t * 12 + m) : 0; return [goal(side, b.clone().add(V(m * 0.075 + w, 0.0, 0.0)).add(V(0, 0.03, 0.02 * (rub ? sin(t * 12) : 0))), V(0, 1, 0), V(0, 0, 1), 0.3)]; });
const interlace = both(({ A }, t, side, m) => [goal(side, chest(A, 0.15, 0.12, m * 0.012), left(A).multiplyScalar(-m), fwd(A).add(V(0, 1, 0)).normalize(), 0.7)]);
const pet = (who = 'bunny') => ({ A, C }, t) => { const p = C.bunnyBack().add(V(0.0, 0.03, 0)); return [goal('Right', p.clone().add(V(0.02 * sin(t * 5), 0, 0)), V(0, -1, 0), fwd(A), 0.3)]; };
const hold = (side, ahead = 0.14, drop = 0.14, x = 0.03) => ({ A }) => [goal(side, chest(A, ahead, drop, sideM(side) * -x * 1), V(0, 1, 0), fwd(A), 0.4)];
const showUp = (side) => ({ A }) => [goal(side, A.pos(`${side}Arm`).addScaledVector(fwd(A), A.arm * 0.5).add(V(0, A.arm * 0.35, 0)), V(0, 1, 0), fwd(A), 0.4)];
const toToes = both(({ A }, t, side) => [goal(side, A.pos(`${side}Foot`).add(V(0, 0.03, 0.03)), V(0, 0, 1), fwd(A), 0.3)]);
const shoulder = (other) => ({ A, C }) => { const o = C.actors[other]; const p = o.pos('LeftShoulder').lerp(o.pos('LeftArm'), 0.5).add(V(0, 0.045, 0)); const side = p.clone().sub(A.pos('RightArm')).length() < p.clone().sub(A.pos('LeftArm')).length() ? 'Right' : 'Left'; return [goal(side, p, V(0, -1, 0), p.clone().sub(A.pos('Neck')).setY(0).normalize(), 0.25)]; };
const highFive = (side, other) => ({ A, C }) => { const o = C.actors[other]; const p = A.pos('Head').lerp(o.pos('Head'), 0.5).add(V(0, A.height * 0.18, 0)); return [goal(side, p, V(0, 0, 1), V(0, 1, 0), 0.08)]; };
const toLid = ({ A, C }) => [goal('Left', C.P.toybox.localToWorld(V(0, 0.38, -0.2)), V(0, 1, 0), V(1, 0, 0), 0.3)];
const hammer = (side) => ({ A }, t) => [goal(side, A.pos('Head').addScaledVector(fwd(A), A.height * 0.14).add(V(0, A.height * 0.04 * (1 + sin(t * 5)), 0)), V(0, 0, 1), V(0, 1, 0), 0.2)];
const sit = (side) => ({ A }) => { const hip = A.pos(`${side}UpLeg`), knee = A.pos(`${side}Leg`); return [goal(side, hip.clone().lerp(knee, 0.6).add(V(0, 0.04, 0)), V(0, -1, 0), knee.clone().sub(hip).normalize(), 0.2)]; };
const behind = both(({ A }, t, side, m) => [goal(side, A.pos('Hips').addScaledVector(left(A), m * 0.16 * sc(A)).addScaledVector(fwd(A), -0.14 * sc(A)).add(V(0, 0.02, 0)), V(0, 1, 0), fwd(A), 0.2)]);
const starPress = (kid, sq) => toPoint('Left', () => SQ(sq).add(V(0, 0, 0.03)));
const pileGrab = () => ({ A }) => [goal('Right', LEDGE.clone().add(V(0.08, 0.02, 0)), V(0, 1, 0), V(-1, 0, 0), 0.3)];
const tuck = ({ A, C }) => { const o = C.actors.teo; const p = o.pos('Spine2').add(V(0, -0.02, 0.05)); return [goal('Right', p, V(0, 1, 0), fwd(A), 0.3)]; };
/** v2 dining: the right hand takes the apple from its plate (reach), lifts it, bites twice on 'crunch an apple, take a bite', puts it back; then takes the cup, drinks, puts it back */
const dine = (ai, ci) => ({ A, C }, t) => {
  const kx = [DINE.kx.teo, DINE.kx.ama, DINE.kx.nico]; const ap = V(kx[ai], 0, DINE.plateZ); const cp = V(kx[ci] + 0.27, 0, DINE.plateZ - 0.02); const mouth = A.pos('Head').addScaledVector(fwd(A), A.height * 0.095).add(V(0, -A.height * 0.07, 0));
  const plate = V(ap.x, DINE.top + 0.014 + 0.045, ap.z); const cup = V(cp.x, DINE.top + 0.04, cp.z); const chestP = chest(A, 0.11, 0.1);
  const L = (a, b, k) => a.clone().lerp(b, mj(k)); let p;
  if (t < 92.0) p = L(A.pos('RightArm').addScaledVector(fwd(A), 0.06), plate, (t - 90.9) / 1.1);
  else if (t < 93.5) p = L(plate, chestP, (t - 92.0) / 1.5);
  else if (t < 95.96) { const u = 0.5 - 0.5 * cos(2 * PI * (t - 93.55) / 1.2); p = chestP.clone().lerp(mouth, u * u * (3 - 2 * u)); }
  else if (t < 96.4) p = L(chestP, plate, (t - 95.96) / 0.44);
  else if (t < 96.9) p = L(plate, cup, (t - 96.4) / 0.5);
  else if (t < 97.5) p = L(cup, chestP, (t - 96.9) / 0.6);
  else if (t < 98.2) p = L(chestP, mouth, (t - 97.5) / 0.5);
  else p = L(mouth, cup, (t - 98.2) / 0.45);
  return [goal('Right', p, left(A).multiplyScalar(1), fwd(A), 0.35)];
};
const toBunnyWave = (side) => waveHi(128.76, side, 1.8);

/** Mom pours water into Nico's cup (jug carried by Better67Props.carry at 90.9-93.6), her other hand rests on her knee */
const pourJug = ({ A }, t) => { const rest = V(-3.65, DINE.top + 0.13, -0.28); const over = V(DINE.kx.nico + 0.27, DINE.top + 0.24, DINE.plateZ); const k = mj((t - 90.9) / 0.9) * (1 - mj((t - 92.8) / 0.8)); const p = rest.clone().lerp(over, k); return [goal('Right', p, V(0, 1, 0).addScaledVector(fwd(A), 0.2).normalize(), fwd(A), 0.5)]; };
const strokeHair = (other) => ({ A, C }, t) => { const o = C.actors[other]; const p = o.pos('Head').add(V(0.02 * sin(t * 3), o.height * 0.16, 0)); return [goal('Right', p, V(0, -1, 0), V(0, 0, 1), 0.3)]; };
export const JOBS = {
  mom: [[86.4, 90.6, 0.5, 0.4, sit('Left')], [90.6, 93.9, 0.5, 0.5, pourJug], [94.4, 98.4, 0.5, 0.5, sit('Right')], [128.2, 131.0, 0.5, 0.5, strokeHair('ama')], [131.4, 134.4, 0.5, 0.5, shoulder('nico')], [153.0, 157.2, 0.6, 0.4, waveHi(153.4, 'Right', 1.3)], [178.2, 185.6, 0.6, 0.5, waveHi(178.66, 'Right', 1.25)]],
  teo: [
    [0.3, 3.4, 0.35, 0.3, raiseR], [3.4, 6.6, 0.4, 0.5, hold('Right', 0.2, 0.32, 0.03)], [10.18, 12.0, 0.3, 0.3, armsUp], [17.4, 18.2, 0.3, 0.3, wiggle],
    [23.6, 27.9, 0.5, 0.4, clap([23.83, 25.07, 26.4])], [27.98, 28.8, 0.3, 0.3, openArms], [28.8, 30.0, 0.3, 0.3, cheeks], [30.1, 31.2, 0.3, 0.3, openArms], [31.3, 33.8, 0.5, 0.4, pet()],
    [36.5, 38.6, 0.4, 0.3, hold('Right', 0.14, 0.2)], [40.7, 44.4, 0.5, 0.4, brush('Right', 3.2, 41.58)], [44.6, 46.96, 0.4, 0.3, cheeks],
    [46.96, 48.4, 0.3, 0.5, starPress('teo', 0)], [50.0, 51.0, 0.3, 0.3, clap([50.6])], [52.4, 59.82, 0.6, 0.5, (c, t) => (t < 58.8 ? toBasin(t > 56.48 && t < 57.4)(c, t) : interlace(c, t))],
    [64.0, 66.4, 0.6, 0.6, armsUp], [67.9, 69.6, 0.5, 0.4, toToes], [70.16, 71.0, 0.2, 0.3, armsUp], [72.38, 73.1, 0.2, 0.4, armsUp],
    [75.2, 76.2, 0.3, 0.3, point('Right', () => SQ(0).add(V(0, 0.08, 0.2))) ], [76.5, 77.5, 0.3, 0.3, point('Right', () => SQ(1).add(V(0, 0.08, 0.2)))], [77.9, 79.0, 0.3, 0.3, point('Right', () => SQ(2).add(V(0, 0.08, 0.2)))],
    [80.66, 81.4, 0.3, 0.3, cheeks], [83.2, 85.4, 0.5, 0.4, pet()],
    [90.9, 98.7, 0.3, 0.4, dine(0, 0)], [98.7, 100.0, 0.3, 0.4, starPress('teo', 3)],
    [107.9, 109.4, 0.3, 0.3, showUp('Right')], [110.1, 111.2, 0.3, 0.4, lowR], [115.9, 117.4, 0.3, 0.3, hold('Right', 0.1, 0.15)], [119.9, 120.9, 0.3, 0.4, showUp('Right')], [121.4, 121.9, 0.1, 0.2, highFive('Left', 'nico')],
    [125.8, 126.6, 0.3, 0.4, point('Right', 'moon')], [127.0, 134.7, 0.4, 0.8, hold('Right', 0.12, 0.1)], [128.7, 130.3, 0.2, 0.4, toBunnyWave('Left')],
    [137.14, 138.4, 0.3, 0.4, point('Right', () => SQ(0).add(V(0, 0.08, 0.2)))], [139.7, 140.6, 0.3, 0.4, point('Right', () => SQ(3).add(V(0, 0.08, 0.2)))], [142.42, 144.7, 0.4, 0.4, starPress('teo', 6)],
    [145.0, 147.0, 0.3, 0.4, armsUp], [147.54, 148.3, 0.3, 0.3, armsUp], [150.26, 152.9, 0.5, 0.5, shoulder('nico')],
    [156.6, 157.3, 0.2, 0.3, armsUp], [159.0, 159.78, 0.4, 0.3, point('Right', 'blossom')], [160.6, 161.6, 0.3, 0.4, cheeks], [162.06, 162.9, 0.2, 0.3, openArms], [163.2, 164.9, 0.2, 0.5, armsUp],
    [167.52, 168.6, 0.2, 0.4, armsUp], [168.8, 170.4, 0.6, 0.6, point('Right', () => [0, 0, 0].map(() => 0) && 'finger')], [172.0, 174.2, 0.5, 0.5, behind], [177.4, 178.2, 0.3, 0.3, heart], [178.66, 180.5, 0.3, 0.5, waveHi(178.66, 'Right', 1.6)], [183.0, 185.0, 0.4, 0.4, waveHi(183.2, 'Right', 1.4)],
  ],
  ama: [
    [0.4, 3.4, 0.3, 0.3, cheeks], [10.18, 12.0, 0.3, 0.3, armsUp], [14.0, 15.0, 0.3, 0.4, point('Right', () => SQ(0).add(V(0, 0.08, 0.2)))], [17.5, 18.2, 0.3, 0.3, wiggle], [22.9, 27.9, 0.4, 0.4, clap([23.68, 24.92, 26.3])], [27.98, 28.8, 0.3, 0.3, openArms], [28.8, 30.0, 0.3, 0.3, cheeks], [31.0, 32.6, 0.3, 0.4, highFive('Right', 'nico')],
    [36.5, 38.6, 0.4, 0.3, hold('Right', 0.14, 0.2)], [39.0, 41.0, 0.4, 0.3, hold('Right', 0.16, 0.18)], [40.6, 44.4, 0.3, 0.4, brush('Right', 3.2, 41.58)], [44.6, 46.96, 0.4, 0.3, cheeks],
    [50.0, 51.2, 0.3, 0.4, clap([50.8])], [51.2, 52.4, 0.3, 0.3, hold('Right', 0.1, 0.1)], [52.8, 59.82, 0.6, 0.5, (c, t) => (t < 58.8 ? toBasin(t > 56.48 && t < 57.4)(c, t) : interlace(c, t))],
    [59.82, 61.3, 0.3, 0.4, starPress('ama', 1)], [64.0, 66.4, 0.6, 0.6, armsUp], [67.9, 69.6, 0.5, 0.4, toToes], [70.16, 71.0, 0.2, 0.3, armsUp], [72.38, 73.1, 0.2, 0.4, armsUp], [75.2, 79.0, 0.3, 0.4, clap([75.56, 76.78, 78.22])],
    [80.9, 83.0, 0.4, 0.4, (c, t) => hold('Right', 0.14, 0.12)(c, t)], [83.3, 85.4, 0.4, 0.4, shoulder('nico')],
    [90.9, 98.7, 0.3, 0.4, dine(1, 1)], [102.6, 104.0, 0.3, 0.4, hold('Right', 0.1, 0.1)], [103.7, 105.0, 0.3, 0.4, armsUp], [111.7, 113.2, 0.3, 0.4, starPress('ama', 4)],
    [113.5, 118.0, 0.5, 0.6, toLid], [118.6, 120.2, 0.2, 0.3, pileGrab(0)], [120.3, 121.8, 0.2, 0.3, toLid], [124.0, 126.0, 0.5, 0.5, hold('Right', 0.1, 0.15)], [128.7, 130.3, 0.2, 0.4, toBunnyWave('Left')], [132.0, 133.8, 0.3, 0.5, tuck],
    [137.14, 142.0, 0.4, 0.5, (c, t) => (t < 139.5 ? point('Right', () => SQ(1).add(V(0, 0.08, 0.2)))(c, t) : t < 141.0 ? [] : point('Right', () => SQ(4).add(V(0, 0.08, 0.2)))(c, t))], [145.0, 147.0, 0.3, 0.4, armsUp], [147.54, 148.3, 0.3, 0.3, armsUp], [150.26, 152.9, 0.5, 0.5, shoulder('teo')],
    [157.5, 159.78, 0.4, 0.4, point('Right', 'blossom')], [160.6, 161.6, 0.3, 0.4, cheeks], [162.06, 162.9, 0.2, 0.3, openArms], [163.2, 164.9, 0.2, 0.5, armsUp], [167.52, 168.6, 0.2, 0.4, armsUp], [172.0, 174.2, 0.5, 0.5, behind], [177.4, 178.2, 0.3, 0.3, heart], [178.66, 180.5, 0.3, 0.5, waveHi(178.66, 'Right', 1.7)], [183.0, 185.0, 0.4, 0.4, waveHi(183.3, 'Right', 1.5)],
  ],
  nico: [
    [0.6, 3.4, 0.3, 0.3, hold('Right', 0.1, 0.15)], [6.9, 10.0, 0.4, 0.4, (c, t) => point('Right', () => SQ(clamp((t - 6.9) / 0.5, 0, 6)).add(V(0.35, 0, 0)))(c, t)], [10.18, 12.0, 0.3, 0.3, armsUp], [22.9, 27.9, 0.4, 0.4, clap([23.8, 25.05, 26.4])], [27.98, 28.8, 0.3, 0.3, openArms], [28.8, 30.0, 0.3, 0.3, cheeks], [31.0, 32.6, 0.3, 0.4, highFive('Left', 'ama')],
    [36.5, 38.6, 0.4, 0.3, hold('Right', 0.14, 0.2)], [41.0, 44.4, 0.4, 0.4, brush('Right', 3.2, 41.58 + 0.1)], [44.6, 46.96, 0.4, 0.3, cheeks], [49.4, 50.0, 0.2, 0.2, lowR], [54.3, 56.4, 0.3, 0.3, showUp('Right')],
    [56.6, 59.82, 0.5, 0.5, (c, t) => (t < 58.8 ? toBasin(t > 56.48 && t < 57.4)(c, t) : interlace(c, t))], [64.0, 66.4, 0.6, 0.6, armsUp], [67.9, 69.6, 0.5, 0.4, toToes], [70.16, 71.0, 0.2, 0.3, armsUp], [72.38, 73.1, 0.2, 0.4, armsUp],
    [72.9, 74.2, 0.3, 0.4, starPress('nico', 2)], [75.2, 79.0, 0.3, 0.4, clap([75.56, 76.78, 78.22])], [83.3, 85.4, 0.4, 0.4, shoulder('ama')], [90.9, 98.7, 0.3, 0.4, dine(2, 2)],
    [102.5, 103.8, 0.3, 0.4, point('Right', 'oak')], [106.3, 108.0, 0.3, 0.4, showUp('Right')], [122.8, 123.9, 0.3, 0.4, starPress('nico', 5)], [118.8, 120.5, 0.2, 0.3, pileGrab(1)], [128.7, 130.3, 0.2, 0.4, toBunnyWave('Left')],
    [141.3, 142.0, 0.3, 0.3, cheeks], [142.42, 143.5, 0.3, 0.4, point('Right', () => SQ(5).add(V(0, 0.08, 0.2)))], [145.0, 147.0, 0.3, 0.4, armsUp], [147.54, 148.3, 0.3, 0.3, armsUp], [150.26, 152.9, 0.5, 0.5, shoulder('teo')],
    [157.5, 159.78, 0.4, 0.4, behind], [160.6, 161.6, 0.3, 0.4, cheeks], [162.06, 162.9, 0.2, 0.3, openArms], [163.2, 164.9, 0.2, 0.5, armsUp], [167.52, 168.6, 0.2, 0.4, armsUp], [172.0, 174.2, 0.5, 0.5, behind], [177.4, 178.2, 0.3, 0.3, heart], [178.66, 180.5, 0.3, 0.5, waveHi(178.66, 'Right', 1.5)], [183.0, 185.0, 0.4, 0.4, waveHi(183.1, 'Right', 1.6)],
  ],
};
void cos; void STARS; void hammer; void sit;

/** put a list of goals on an actor with weight k */
export function place(A, goals, k, elbowOut = 0.25) { for (const g of goals) contact.placeHand(A, g.side, { p: g.p, n: g.n, f: g.f }, k, { curl: g.curl ?? 0.25, rest: g.curl ?? 0.25, elbowOut }); }
/** the scheduled jobs of child n; returns the number of active jobs */
export function handsAt(n, ctx, t) {
  let live = 0;
  for (const [a, b, ei, eo, fn] of JOBS[n] || []) { if (t <= a || t >= b) continue; const k = mj((t - a) / ei) * mj((b - t) / eo); if (k < 1e-3) continue; const goals = fn({ ...ctx, t }, t); if (goals && goals.length) { place(ctx.A, goals, k); live++; } }
  return live;
}
