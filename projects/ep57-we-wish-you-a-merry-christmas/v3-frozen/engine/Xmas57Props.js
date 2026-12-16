// Episode 57 v2 contact system (PLAN-B 2.2 / 2.3): the OBJECT is the master. Each prop has a timeline of poses (on a table, carried in
// front of a chest, at an exchange point, in a pocket); each hand that holds it has a grab record with approach, contact, release. The
// stage solves the arm so that the palm lands on the grip socket of the object's pose, so nothing is ever glued to a posed hand.
import * as THREE from 'three';

const { max, min, abs, sin, cos, PI, exp, sqrt, floor, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
const span = (t, a, b, e = 0.4) => ramp(t, a, a + e) * (1 - ramp(t, b - e, b));
const yawQ = (h, pitch = 0, roll = 0) => Q().setFromEuler(new THREE.Euler(pitch, h, roll, 'YXZ'));
export const BEAT = 0.6966, BEAT0 = 0.4122;

/** sockets in the object's own frame: p point, n the way the palm faces (into the object), f the way the fingers point, curl */
const S = (p, n, f, curl) => ({ p: V(...p), n: V(...n).normalize(), f: V(...f).normalize(), curl });
export const SOCKETS = {
  bundle: { endL: S([0.078, 0.033, 0], [-1, 0, 0], [0, -0.35, 1], 0.35), endR: S([-0.078, 0.033, 0], [1, 0, 0], [0, -0.35, 1], 0.35),
    cupL: S([0.038, 0, 0], [0, 1, 0], [-0.25, 0, 1], 0.15), cupR: S([-0.038, 0, 0], [0, 1, 0], [0.25, 0, 1], 0.15), bow: S([0, 0.096, 0], [0, -1, 0], [0, 0, 1], 0.85),
    top: S([0.03, 0.09, 0], [0, -1, 0], [-0.3, 0, 1], 0.15),
    rcupL: S([-0.038, 0, 0], [0, 1, 0], [0.25, 0, -1], 0.15), rcupR: S([0.038, 0, 0], [0, 1, 0], [-0.25, 0, -1], 0.15),
    rendL: S([-0.078, 0.033, 0], [1, 0, 0], [0, -0.35, -1], 0.35), rendR: S([0.078, 0.033, 0], [-1, 0, 0], [0, -0.35, -1], 0.35) },
  bell: { knob: S([0, 0.122, 0], [0, -1, 0], [0, -0.2, 1], 0.6), handle: S([0.014, 0.088, 0], [-1, 0, 0], [0, 0, 1], 0.85), body: S([-0.03, 0.03, 0], [1, 0, 0], [0, 0, 1], 0.4) },
  tray: { endL: S([0.245, 0.016, 0], [-1, 0, 0], [0, -0.2, 1], 0.55), endR: S([-0.245, 0.016, 0], [1, 0, 0], [0, -0.2, 1], 0.55), nearL: S([-0.245, 0.02, -0.03], [0, 0, 1], [1, -0.1, 0], 0.55), nearR: S([-0.245, 0.02, 0.03], [0, 0, -1], [1, -0.1, 0], 0.55) },
  bowl: { L: S([0.15, 0.12, 0], [-1, 0, 0], [0, -0.5, 1], 0.45), R: S([-0.15, 0.12, 0], [1, 0, 0], [0, -0.5, 1], 0.45) },
  lantern: { ring: S([0, 0.27, 0], [0, -1, 0], [0, -0.3, 1], 0.85) },
  cutter: { top: S([0, 0.042, 0], [0, -1, 0], [0, -0.1, 1], 0.1) },
  bag: { body: S([0, 0.11, 0], [0, -0.5, 1], [0.6, -0.5, 0.4], 0.6) },
  wreath: { L: S([0.15, 0.21, 0.02], [-1, 0, 0], [0, -0.2, 1], 0.6), R: S([-0.15, 0.21, 0.02], [1, 0, 0], [0, -0.2, 1], 0.6) },
  cookie: { pinch: S([0, -0.004, 0.05], [0, 0, -1], [0, 1, 0], 0.4) },
};

/** the broom: bristle base H and the upper grip point P in Ono's frame; a stroke every two beats */
export function broomPose(C, t) {
  const h = C.heading('ono', t); const root = C.root('ono', t);
  const W = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), h).add(V(root.x, 0, root.z));
  const slow = 1 - 0.4 * span(t, 17.4, 19.9, 0.5);
  const x = (t - 26.0) / (2 * BEAT) * (t > 17.4 && t < 25 ? slow : 1); const u = x - floor(x);
  const push = u < 0.61; const k = push ? ease(u / 0.61) : 1 - ease((u - 0.61) / 0.39);
  const hx = -0.28 + 0.33 * k; const lift = push ? 0.004 : 0.004 + 0.04 * sin(PI * (u - 0.61) / 0.39);
  const Pz = 0.26, Px = 0.16, Py = 0.78;
  const hz = Pz + sqrt(max(0.05, 1.02 * 1.02 - (Py - lift) ** 2 - (hx - Px) ** 2));
  let base = W(hx, lift, hz); let top = W(Px, Py, Pz);
  // 23.4 - 25.9: upright at his left front while he waves
  const wave = span(t, 23.35, 25.95, 0.35);
  if (wave > 0) { base.lerp(W(0.2, 0.004, 0.27), wave); top.lerp(W(0.2, 0.954 + 0.0, 0.25), wave); }
  const q = Q().setFromUnitVectors(V(0, 1, 0), top.sub(base).normalize()).multiply(yawQ(h));
  return { p: base, q, push, u, wave, side: k };
}

/** Santa's belt bells by bearing from his front (degrees): 1 and 2 on his right, 3 and 4 on his left */
const BELT = { 1: -68, 2: -34, 3: 34, 4: 68 };

/** C: {root, heading, chest (Spine2 world), shoulder (world of a side), bone, actor} */
export function buildPlay() {
  const fixed = (x, y, z, yaw = 0, pitch = 0) => () => ({ p: V(x, y, z), q: yawQ(yaw, pitch) });
  const hidden = () => null;
  // in front of a person's chest: x to their left, y from their shoulder height (bent with them), z from their body axis
  const held = (who, x, dy, z, more = {}) => (C, t) => {
    const A = C.actor(who); const h = C.heading(who, t); const c = C.chest(who);
    const p = V(x, 0, z).applyAxisAngle(V(0, 1, 0), h).add(c); p.y = c.y + (A.shoulderY - A.spine2Y) + dy;
    return { p, q: yawQ(h + (more.yaw || 0), more.pitch || 0) };
  };
  const hug = (who, turned) => (C, t) => { const A = C.actor(who); return held(who, 0, -0.13, A.belly + 0.062, { yaw: turned ? PI : 0 })(C, t); };
  const world = (x, y, z, yawOf, pitch = 0) => (C, t) => ({ p: V(x, y, z), q: yawQ(yawOf !== undefined ? yawOf : 0, pitch) });
  /** the exchange point: from the giver's root toward the receiver's by hg metres, at height y; the object's x axis lies across */
  const meet = (g, r, T, hg, y, turned) => (C) => {
    const a = C.root(g, T), b = C.root(r, T); const d = b.clone().sub(a); d.y = 0; d.normalize();
    return { p: V(a.x + d.x * hg, y, a.z + d.z * hg), q: yawQ(Math.atan2(d.x, d.z) + (turned ? PI : 0)) };
  };
  const pocket = (who, side, turned) => (C) => {
    const A = C.actor(who); const hips = C.bone(who, 'Hips'); const h = C.heading(who, C.t);
    const p = V(side * A.belly * 0.72, 0.1, A.belly * 0.82).applyAxisAngle(V(0, 1, 0), h).add(hips);
    return { p, q: yawQ(h + (turned ? PI : 0) + side * 0.35) };
  };
  const onTray = (dx, dz = -0.02) => (C, t) => { const b = C.pose('tray', t); return { p: V(dx, 0.014, dz).applyQuaternion(b.q).add(b.p), q: b.q.clone() }; };

  const P = {}; // name -> [[t, pose, blend]]
  const G = []; // grabs {who, side, prop, socket, a, c, r, e}
  const grab = (who, side, prop, socket, a, c, r, e) => G.push({ who, side, prop, socket, a, c, r, e });
  const both = (who, prop, l, rr, a, c, r, e) => { grab(who, 'Left', prop, l, a, c, r, e); grab(who, 'Right', prop, rr, a, c, r, e); };

  // ---- kitchen: the dough bowl, from the counter to the table's west end
  P.doughBowl = [[0, fixed(-2.3, 0.85, -11.4, -PI / 2)], [7.3, held('granny', 0, -0.36, 0.3), 0.6], [10.25, fixed(-1.05, 0.46, -12.38, PI / 2), 0.55]];
  both('granny', 'doughBowl', 'L', 'R', 6.3, 7.3, 10.7, 11.3);

  // cutters: picked up, pressed flat, lifted, put back (all within reach of the table edge)
  const CUT_ = { Heart: ['ama', -0.72, -0.5, 25.9, 27.1], Tree: ['teo', 0.02, -0.12, 28.2, 29.22], Star: ['pip', 0.66, 0.46, 30.3, 31.36] };
  for (const [kind, [who, rest, press, t0, t1]] of Object.entries(CUT_)) {
    const n = `cutter${kind}`;
    P[n] = [[0, fixed(rest, 0.46, -12.55)], [t0, fixed(rest, 0.53, -12.55), 0.3], [t0 + 0.35, fixed(press, 0.53, -12.55), 0.45], [t1 - 0.3, fixed(press, 0.466, -12.55), 0.25], [t1 + 0.15, fixed(press, 0.52, -12.55), 0.2],
      [t1 + 0.4, fixed(rest, 0.52, -12.55), 0.35], [t1 + 0.75, fixed(rest, 0.46, -12.55), 0.2], [34.0, hidden]];
    grab(who, 'Right', n, 'top', t0 - 0.7, t0 - 0.05, t1 + 0.95, t1 + 1.4);
  }
  // cut cookies: on the board, then shown to the lens, then on the tray
  const show = (who) => held(who, -0.1, 0.02, 0.2, { pitch: 1.25 });
  P.cookieHeart = [[0, hidden], [27.1, fixed(-0.5, 0.462, -12.55)], [32.5, show('ama'), 0.45], [34.0, onTray(-0.13)], [57.4, held('ama', 0, -0.06, 0.16, { pitch: 1.25 }), 0.6], [59.26, hidden]];
  P.cookieTree = [[0, hidden], [29.22, fixed(-0.12, 0.462, -12.55)], [32.55, show('teo'), 0.45], [34.0, onTray(0)], [59.26, hidden]];
  P.cookieStar = [[0, hidden], [31.36, fixed(0.46, 0.462, -12.55)], [32.6, show('pip'), 0.45], [34.0, onTray(0.19, -0.05)],
    [53.1, held('pip', -0.24, 0.27, 0.11, { pitch: 1.35 }), 0.5], [55.1, held('pip', -0.1, -0.02, 0.19, { pitch: 1.25 }), 0.5], [56.1, onTray(0.19, -0.05), 0.5], [59.26, hidden]];
  grab('ama', 'Right', 'cookieHeart', 'pinch', 32.0, 32.45, 33.85, 34.0); both('ama', 'cookieHeart', 'pinch', 'pinch', 57.3, 58.0, 59.2, 59.26);
  grab('teo', 'Right', 'cookieTree', 'pinch', 32.05, 32.5, 33.85, 34.0);
  grab('pip', 'Right', 'cookieStar', 'pinch', 32.1, 32.55, 33.85, 34.0);
  grab('pip', 'Right', 'cookieStar', 'pinch', 52.3, 53.05, 56.55, 57.1);

  // ---- the tray: picked up by its near handle from the west end, into the oven, out, back on the table (behind a cut)
  const TRAY0 = fixed(-0.92, 0.46, -12.14);
  const trayHeld = (C, t) => held('granny', 0, -0.4, C.actor('granny').belly + 0.3, { yaw: -PI / 2 })(C, t);
  const oven = fixed(-1.76, 0.66, -13.2, PI);
  P.tray = [[0, 'home'], [34.0, TRAY0], [34.65, trayHeld, 0.45], [37.15, oven, 0.55], [41.35, trayHeld, 0.45], [42.4, fixed(0.1, 0.46, -12.52)], [59.26, TRAY0]];
  both('granny', 'tray', 'nearL', 'nearR', 33.8, 34.6, 37.6, 38.2);
  both('granny', 'tray', 'nearL', 'nearR', 40.6, 41.3, 42.38, 42.4);
  // icing: each child takes a bag, squeezes over the tray, puts it back
  for (const [n, who, rest, over, t0, t1, a, b] of [['bagPink', 'ama', -0.62, -0.22, 43.3, 45.3, 43.6, 44.9], ['bagGreen', 'teo', 0.08, -0.05, 45.3, 47.0, 45.75, 46.95], ['bagYellow', 'pip', 0.6, 0.2, 47.4, 49.6, 47.85, 49.1]]) {
    P[n] = [[0, 'home'], [42.4, fixed(rest, 0.46, -12.56)], [t0, fixed(rest, 0.52, -12.56), 0.3], [a - 0.1, fixed(over, 0.5, -12.54, 0, 0.55), 0.45], [b + 0.05, fixed(rest, 0.52, -12.56), 0.35], [t1 - 0.05, fixed(rest, 0.46, -12.56), 0.2]];
    grab(who, 'Right', n, 'body', t0 - 0.7, t0 - 0.05, t1 + 0.15, t1 + 0.6);
  }
  // Bea hangs her wreath on the gate post
  P.wreath = [[0, held('bea', 0, -0.48, 0.3)], [8.6, 'home', 0.55]];
  both('bea', 'wreath', 'L', 'R', -2, -1, 9.2, 9.7);
  P.basket = [[0, fixed(-2.55, 0.85, -11.62)]]; // on Granny's counter, out of the children's way

  // ---- the three bundles: lifted and hugged on "Christmas", carried in both hands, given away
  const BUNDLE = { Red: ['pip', 0.45, 60.84], Green: ['teo', 0.02, 62.94], Yellow: ['ama', -0.44, 65.04] };
  for (const [c, [who, x, T]] of Object.entries(BUNDLE)) {
    P[`bundle${c}`] = [[0, hidden], [59.26, fixed(x, 0.46, -12.54)], [T - 0.4, hug(who), 0.65]];
    both(who, `bundle${c}`, 'endL', 'endR', T - 1.3, T - 0.45, 1e9, 1e9);
  }
  const end = (who, prop, t) => { for (const g of G) if (g.who === who && g.prop === prop && g.r > t) { g.r = t; g.e = t + 0.5; } };
  // Teo frees his right hand to point at the prints (the bundle stays hugged in the left arm)
  for (const g of G) if (g.who === 'teo' && g.side === 'Right' && g.prop === 'bundleGreen') { g.r = 101.25; g.e = 101.65; }
  grab('teo', 'Right', 'bundleGreen', 'endR', 103.3, 103.8, 1e9, 1e9);
  // Pip -> Mr Ono: offered on "share", taken on "cookies"
  P.bundleRed.push([84.75, meet('pip', 'ono', 86.02, 0.25, 0.57), 0.7], [86.45, held('ono', 0, -0.4, 0.3, { yaw: PI }), 0.55], [86.85, held('ono', -0.02, -0.02, 0.22, { yaw: PI }), 0.6], [88.3, held('ono', -0.07, -0.4, 0.3, { yaw: PI }), 0.5], [90.2, pocket('ono', -1, true), 0.7]);
  end('pip', 'bundleRed', 86.4);
  grab('ono', 'Left', 'bundleRed', 'rcupL', 84.9, 86.02, 88.35, 88.8);
  grab('ono', 'Right', 'bundleRed', 'rcupR', 84.9, 86.02, 90.85, 91.3);
  // Ama -> Nico, then Nico -> Bea
  P.bundleYellow.push([96.65, meet('ama', 'nico', 97.64, 0.31, 0.56), 0.75], [98.05, hug('nico', true), 0.65], [100.7, meet('nico', 'bea', 101.6, 0.29, 0.66, true), 0.75], [102.0, held('bea', 0, -0.46, 0.27), 0.5], [102.35, pocket('bea', 1), 0.65]);
  end('ama', 'bundleYellow', 98.05);
  both('nico', 'bundleYellow', 'rcupL', 'rcupR', 96.6, 97.64, 98.05, 98.3);
  both('nico', 'bundleYellow', 'rendL', 'rendR', 98.05, 98.45, 102.0, 102.35);
  grab('bea', 'Left', 'bundleYellow', 'cupL', 100.7, 101.6, 102.9, 103.35);
  grab('bea', 'Right', 'bundleYellow', 'cupR', 100.7, 101.6, 102.2, 102.6);
  // Teo -> seated Santa -> his knee, then hooked on his belt
  const lap = (C) => { const a = C.bone('santa', 'LeftUpLeg'), b = C.bone('santa', 'LeftLeg'); const p = a.lerp(b, 0.55); p.y += C.actor('santa').belly * 0.42; return { p, q: yawQ(C.heading('santa', C.t) + PI) }; };
  const beltSide = (C) => { const A = C.actor('santa'); const h = C.heading('santa', C.t); const hips = C.bone('santa', 'Hips'); const p = V(A.belly + 0.04, -0.06, 0.02).applyAxisAngle(V(0, 1, 0), h).add(hips); return { p, q: yawQ(h + PI / 2) }; };
  P.bundleGreen.push([115.55, meet('teo', 'santa', 116.58, 0.19, 0.58), 0.75], [116.98, held('santa', 0, -0.34, 0.3, { yaw: PI }), 0.45], [117.45, lap, 0.45], [125.55, beltSide, 0.65]);
  end('teo', 'bundleGreen', 116.98);
  both('santa', 'bundleGreen', 'rcupL', 'rcupR', 115.6, 116.58, 117.35, 117.55);
  grab('santa', 'Left', 'bundleGreen', 'top', 117.4, 117.6, 122.3, 122.7);
  grab('santa', 'Left', 'bundleGreen', 'bow', 125.0, 125.5, 126.2, 126.5);

  // ---- Santa's star cookie, out of that bundle: sniffed, bitten, held out on the laugh, halved for Clover and Biscuit
  const lips = (C) => { const A = C.actor('santa'); const h = C.heading('santa', C.t); const p = V(0, -0.5 * A.headHalf, 1.12 * A.headHalf).applyAxisAngle(V(0, 1, 0), h).add(C.head('santa')); return { p, q: yawQ(h, 1.3) }; };
  const out = held('santa', -0.14, -0.14, 0.36, { pitch: 1.2 });
  P.cookieStar.push([117.8, (C) => { const b = lap(C); b.p.y += 0.07; return { p: b.p, q: b.q }; }], [117.95, held('santa', -0.1, -0.22, 0.34, { pitch: 1.2 }), 0.3], [118.25, lips, 0.3], [118.85, out, 0.35], [119.7, lips, 0.3], [120.1, out, 0.35], [122.45, held('santa', -0.02, -0.22, 0.33, { pitch: 1.2 }), 0.35], [122.75, hidden]);
  grab('santa', 'Right', 'cookieStar', 'pinch', 117.45, 117.8, 122.75, 122.95);
  // the two halves
  const muzzle = (C) => ({ p: C.muzzle(), q: yawQ(0, 1.2) });
  const pupMouth = (C) => ({ p: C.petMouth('pup'), q: yawQ(0, 1.2) });
  P.halfA = [[0, hidden], [122.75, held('santa', 0.1, -0.22, 0.32, { pitch: 1.2 })], [122.8, muzzle, 0.55], [123.9, hidden]];
  P.halfB = [[0, hidden], [122.75, held('santa', -0.1, -0.22, 0.32, { pitch: 1.2 })], [122.95, pupMouth, 0.4], [123.9, hidden]];
  grab('santa', 'Left', 'halfA', 'pinch', 122.65, 122.8, 123.0, 123.4);
  grab('santa', 'Right', 'halfB', 'pinch', 122.6, 122.8, 122.9, 123.3);

  // ---- Granny's lantern: from the counter, carried, set on the bench seat
  P.lantern = [[0, 'home'], [65.62, (C, t) => held('granny', -0.2, -0.54, 0.24)(C, t), 0.5], [117.3, fixed(-1.68, 0.362, 3.2), 0.65]];
  grab('granny', 'Right', 'lantern', 'ring', 64.9, 65.6, 118.0, 118.35);

  // ---- the broom drives both of Mr Ono's hands; leaned on the wall with its knob touching it
  const lean = () => { const base = V(-5.8, 0.004, -4.83), knob = V(-5.8, 1.16, -5.1); return { p: base, q: Q().setFromUnitVectors(V(0, 1, 0), knob.sub(base).normalize()) }; };
  const swept = (C, t) => broomPose(C, t);
  P.broom = [[0, swept], [80.45, (C, t) => held('ono', 0.06, -0.93, 0.34)(C, t), 0.5], [81.75, lean, 0.65]];
  grab('ono', 'Left', 'broom', 'upper', -2, -1, 82.4, 82.75);
  grab('ono', 'Right', 'broom', 'lower', -2, -1, 23.2, 23.75); grab('ono', 'Right', 'broom', 'lower', 25.55, 26.35, 82.1, 82.45);

  // ---- the hand bells: unhooked from his own belt, given knob-to-handle
  const beltPose = (i) => (C) => { const p = C.beltBell(i); const h = C.heading('santa', C.t) + (BELT[i] * PI) / 180; return { p, q: yawQ(h) }; };
  const BELLS = [['bell1', 1, 'teo', 127.02, 0.45, 0.5], ['bell2', 2, 'pip', 129.1, 0.41, 0.58], ['bell3', 3, 'ama', 131.16, 0.48, 0.64], ['bell4', 4, 'nico', 133.14, 0.45, 0.63]];
  for (const [name, i, who, T, hg, y] of BELLS) {
    const t0 = T - (i > 2 ? 1.05 : 0.75);
    const front = held('santa', -0.02, -0.3, 0.34);
    P[name] = [[0, hidden], [t0, beltPose(i), 0.01]];
    if (i > 2) { // left hand unhooks and passes it across
      P[name].push([t0 + 0.05, front, 0.4]);
      grab('santa', 'Left', name, 'body', t0 - 0.55, t0, T - 0.45, T - 0.2);
      grab('santa', 'Right', name, 'knob', T - 0.85, T - 0.5, T + 0.4, T + 0.75);
    } else grab('santa', 'Right', name, 'knob', t0 - 0.6, t0, T + 0.4, T + 0.75);
    P[name].push([T - 0.45, meet('santa', who, T, hg, y), 0.45], [T + 0.42, bellCarry(who), 0.55]);
    for (const [a, c, r, e] of [[T - 1.1, T, 156.85, 157.15], [163.15, 163.45, 173.65, 173.95], [181.9, 182.25, 1e9, 1e9]]) grab(who, 'Right', name, 'handle', a, c, r, e);
  }
  return { P, G, meet, held };
}

/** strikes on the sung words: a quick swing that settles */
const RINGS = [136.0, 138.0, 140.02, 142.12, 143.1, 145.16, 147.22, 150.32, 163.42, 164.86, 173.17, 174.56, 177.35, 180.13];
export const ringAt = (t, lag) => RINGS.reduce((v, s) => { const u = t - s - lag + 0.06; return u > 0 && u < 0.9 ? v + sin(u * 2 * PI * 3.3) * exp(-u * 4) : v; }, 0);
const LAG = { teo: 0, pip: 0.05, ama: 0.09, nico: 0.03 };
const ringUp = (t) => RINGS.reduce((v, s) => max(v, span(t, s - 0.55, s + 0.95, 0.4)), 0);
function bellCarry(who) {
  return (C, t) => {
    const A = C.actor(who); const h = C.heading(who, t); const c = C.chest(who); const up = ringUp(t);
    const p = V(-A.shoulderX - 0.07, 0, A.belly + 0.11).applyAxisAngle(V(0, 1, 0), h).add(c);
    p.y = c.y + (A.shoulderY - A.spine2Y) - 0.2 + 0.11 * up;
    const swing = ringAt(t, LAG[who]) * 0.05;
    p.addScaledVector(V(cos(h), 0, -sin(h)), swing);
    C.bell?.(who, t, p); // the dance says where the bell hand goes
    // never further than the arm: the handle stays where a palm can be
    const sh = C.bone(who, 'RightArm'); const d = p.clone().add(V(0, 0.088, 0)).sub(sh); const most = A.arm * 0.98;
    if (d.length() > most) p.add(d.setLength(most).add(sh).sub(p.clone().add(V(0, 0.088, 0))));
    return { p, q: yawQ(h, ringAt(t, LAG[who]) * 0.5, swing * 4) };
  };
}
