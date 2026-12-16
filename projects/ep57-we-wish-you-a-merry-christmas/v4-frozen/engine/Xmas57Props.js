// Episode 57 v2 contact system (PLAN-B 2.2 / 2.3): the OBJECT is the master. Each prop has a timeline of poses (on a table, carried in
// front of a chest, at an exchange point, in a pocket); each hand that holds it has a grab record with approach, contact, release. The
// stage solves the arm so that the palm lands on the grip socket of the object's pose, so nothing is ever glued to a posed hand.
import * as THREE from 'three';
import { CUT_Z, DOUGH_TOP, OVEN_FLOOR } from './Xmas57Set.js';

const { max, min, abs, sin, cos, PI, exp, sqrt, floor, hypot } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
const lerp = (a, b, k) => a + (b - a) * k;
// Bea's picket fence and gate leaf (Xmas57Set.js), tops with the pickets' points
const FENCES = [{ x0: -4.97, x1: -4.83, z0: -1.2, z1: -0.3, y1: 0.8 }, { x0: -4.97, x1: -4.83, z0: 0.7, z1: 1.6, y1: 0.8 }, { x0: -4.9, x1: -4.22, z0: 0.66, z1: 0.77, y1: 0.8 }];
const span = (t, a, b, e = 0.4) => ramp(t, a, a + e) * (1 - ramp(t, b - e, b));
const yawQ = (h, pitch = 0, roll = 0) => Q().setFromEuler(new THREE.Euler(pitch, h, roll, 'YXZ'));
export const BEAT = 0.6966, BEAT0 = 0.4122;

/** sockets in the object's own frame: p point, n the way the palm faces (into the object), f the way the fingers point, curl */
const S = (p, n, f, curl) => ({ p: V(...p), n: V(...n).normalize(), f: V(...f).normalize(), curl });
export const SOCKETS = {
  // v4: in a hand-over the giver holds the ends on its own half (fingers down the end, curling under), the receiver cups the far
  // half from below; the two pairs of hands never share space (v3 put both sets of fingers under the middle)
  bundle: { endL: S([0.078, 0.033, -0.03], [-1, 0, 0], [0, -1, -0.15], 0.25), endR: S([-0.078, 0.033, -0.03], [1, 0, 0], [0, -1, -0.15], 0.25),
    cupL: S([0.036, 0, -0.04], [0, 1, 0], [-0.25, 0, 1], 0.15), cupR: S([-0.036, 0, -0.04], [0, 1, 0], [0.25, 0, 1], 0.15), bow: S([0, 0.096, 0], [0, -1, 0], [0, 0, 1], 0.85),
    top: S([0.03, 0.09, 0], [0, -1, 0], [-0.3, 0, 1], 0.15),
    rcupL: S([-0.036, 0, 0.04], [0, 1, 0], [0.25, 0, -1], 0.15), rcupR: S([0.036, 0, 0.04], [0, 1, 0], [-0.25, 0, -1], 0.15),
    rendL: S([-0.078, 0.033, 0.03], [1, 0, 0], [0, -1, 0.15], 0.25), rendR: S([0.078, 0.033, 0.03], [-1, 0, 0], [0, -1, 0.15], 0.25) },
  bell: { knob: S([0, 0.122, 0], [0, -1, 0], [0, -0.2, 1], 0.6), handle: S([0.014, 0.088, 0], [-1, 0, 0], [0, 0, 1], 0.85), body: S([-0.03, 0.03, 0], [1, 0, 0], [0, 0, 1], 0.4) },
  tray: { endL: S([0.245, 0.016, 0], [-1, 0, 0], [0, -0.2, 1], 0.55), endR: S([-0.245, 0.016, 0], [1, 0, 0], [0, -0.2, 1], 0.55),
    handle: S([-0.262, 0.03, 0], [0, -1, 0], [-1, -0.3, 0], 0.7), under: S([-0.17, -0.006, 0.05], [0, 1, 0], [1, 0, 0.2], 0.12),
    // v4e: carried on both palms from below, fingers forward (her 0.46 m arms reach the ends only with the forearms over the tray)
    underL: S([0.15, -0.008, -0.09], [0, 1, 0], [-0.15, 0, 1], 0.1), underR: S([-0.15, -0.008, -0.09], [0, 1, 0], [0.15, 0, 1], 0.1) },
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
  // v4d: the upper grip 6 cm further forward: the handle's top end (0.16 m past the grip) passed through his left upper arm (6 cm)
  const Pz = 0.32, Px = 0.17, Py = 0.78;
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
  const W = (f) => { f.world = true; return f; }; const carry = (who, f) => { f.carry = who; return f; };
  const fixed = (x, y, z, yaw = 0, pitch = 0) => W(() => ({ p: V(x, y, z), q: yawQ(yaw, pitch) }));
  const hidden = () => null;
  // in front of a person's chest: x to their left, y from their shoulder height (bent with them), z from their body axis
  // v4e: turned with the carrier's chest, not with the feet: a chest turned toward a look (up to 29 deg) swung its corner into a tray
  // that kept to the heading (Granny 8.5 cm, 35-42 s)
  const held = (who, x, dy, z, more = {}) => carry(who, (C, t) => {
    const A = C.actor(who); const h = C.chestYaw ? C.chestYaw(who, t) : C.heading(who, t); const c = C.chest(who);
    const p = V(x, 0, z).applyAxisAngle(V(0, 1, 0), h).add(c); p.y = c.y + (A.shoulderY - A.spine2Y) + dy;
    return { p, q: yawQ(h + (more.yaw || 0), more.pitch || 0) };
  });
  const hug = (who, turned) => carry(who, (C, t) => { const A = C.actor(who); return held(who, 0, -0.13, A.belly + 0.062, { yaw: turned ? PI : 0 })(C, t); });
  /**
   * v4 exchange point (replaces v3 meet: a fixed share of the way at a fixed height, which put bells and bundles under the
   * children's chins and gloves in their faces). Searched on the line between the two at T: the object clears both heads by its
   * size, sits between the two fronts, stays in both arms' reach, toward the taker's hand, as near chest height as allowed.
   * top: object height above its pose point incl. the upper hand; r: its radius; hands: [giver side, taker side] (1 left, -1 right, 0 both)
   */
  const exchange = (g, r, T, top, rad, hands = [0, 0], turned = false) => W((C) => {
    const a = C.root(g, T), b = C.root(r, T); const d = b.clone().sub(a); d.y = 0; const L = d.length(); d.normalize(); const side = V(d.z, 0, -d.x); // side = giver's left
    const E = [C.est(g, T), C.est(r, T)];
    let best = null;
    for (let i = 0; i <= 8; i++) for (const lat of [0, 0.05, 0.1, 0.14]) for (let y = 0.25; y <= 1.35; y += 0.02) {
      const s = lerp(max(E[0].front * 1.35 + 0.04, E[0].front + 0.15), L - max(E[1].front * 1.35 + 0.04, E[1].front + 0.15), i / 8); /* v4e: a forearm's room off each front (Bea's 0.18 m front left her parcel 6 cm off her coat: both forearms folded into it, 101-102 s) */ const latDir = hands[1] ? -hands[1] : hands[0]; // room for arms round a round front; lateral toward the taker's hand
      const p = V(a.x + d.x * s, y, a.z + d.z * s).addScaledVector(side, lat * (latDir || 0));
      let bad = 0;
      for (const e of E) { const dh = p.clone().add(V(0, top * 0.5, 0)).distanceTo(e.head) - (e.headR + rad + 0.035); if (dh < 0) bad += -dh * 4; }
      for (const [k, e] of E.entries()) { const grip = p.clone().add(V(0, k === 0 ? top * 0.6 : 0.03, 0)); const hs = hands[k] || 0; const sh = e.shoulder(hs); const over = grip.distanceTo(sh) - (e.arm * 0.96 + e.lean); if (over > 0) bad += over * 3;
        // the arm from shoulder to grip passes over a fence, never through it (v3/v4a: Bea's hands through the pickets)
        for (let u = 0.1; u < 1.01; u += 0.15) { const q = sh.clone().lerp(grip, u); q.y -= 0.05; for (const B of FENCES) if (q.x > B.x0 - 0.05 && q.x < B.x1 + 0.05 && q.z > B.z0 - 0.05 && q.z < B.z1 + 0.05 && q.y < B.y1 + 0.03) bad += (B.y1 + 0.03 - q.y) * 3; } }
      // over a fence or gate: the object and the cupping hands under it pass above the pickets
      for (const B of FENCES) { if (p.x > B.x0 - rad - 0.06 && p.x < B.x1 + rad + 0.06 && p.z > B.z0 - rad - 0.06 && p.z < B.z1 + rad + 0.06 && p.y - 0.07 < B.y1) bad += (B.y1 - p.y + 0.07) * 4; }
      const score = bad * 100 + abs(y - E[1].chest) + lat * 0.6 + abs(i / 8 - 0.5) * 0.15;
      if (!best || score < best.score) best = { score, p };
    }
    return { p: best.p, q: yawQ(Math.atan2(d.x, d.z) + (turned ? PI : 0)) };
  });
  const world = (x, y, z, yawOf, pitch = 0) => W((C, t) => ({ p: V(x, y, z), q: yawQ(yawOf !== undefined ? yawOf : 0, pitch) }));
  /** the exchange point: from the giver's root toward the receiver's by hg metres, at height y; the object's x axis lies across */
  const meet = (g, r, T, hg, y, turned) => (C) => {
    const a = C.root(g, T), b = C.root(r, T); const d = b.clone().sub(a); d.y = 0; d.normalize();
    return { p: V(a.x + d.x * hg, y, a.z + d.z * hg), q: yawQ(Math.atan2(d.x, d.z) + (turned ? PI : 0)) };
  };
  const pocket = (who, side, turned) => (C) => {
    const A = C.actor(who); const hips = C.bone(who, 'Hips'); const h = C.heading(who, C.t);
    const p = V(side * A.belly * 0.78, 0.1, A.belly * 0.82).applyAxisAngle(V(0, 1, 0), h).add(hips);
    return { p, q: yawQ(h + (turned ? PI : 0) + side * 0.35) };
  };
  const onTray = (dx, dz = 0) => W((C, t) => { const b = C.pose('tray', t); return { p: V(dx, 0.014, dz).applyQuaternion(b.q).add(b.p), q: b.q.clone() }; });

  const P = {}; // name -> [[t, pose, blend]]
  const G = []; // grabs {who, side, prop, socket, a, c, r, e}
  const grab = (who, side, prop, socket, a, c, r, e) => G.push({ who, side, prop, socket, a, c, r, e });
  const both = (who, prop, l, rr, a, c, r, e) => { grab(who, 'Left', prop, l, a, c, r, e); grab(who, 'Right', prop, rr, a, c, r, e); };

  // ---- kitchen: the dough bowl, from the counter to the table's west end
  P.doughBowl = [[0, fixed(-2.3, 0.85, -11.4, -PI / 2)], [7.3, held('granny', 0, -0.36, 0.3), 0.6], [10.25, fixed(-1.05, 0.46, -12.38, PI / 2), 0.55]];
  both('granny', 'doughBowl', 'L', 'R', 6.3, 7.3, 10.7, 11.3);

  // cutters: picked up, pressed flat, lifted, put back (all within reach of the table edge)
  const CUT_ = { Heart: ['ama', -0.72, -0.5, 25.9, 27.1], Tree: ['teo', 0.1, -0.12, 28.2, 29.22], Star: ['pip', 0.66, 0.46, 30.3, 31.36] };
  for (const [kind, [who, rest, press, t0, t1]] of Object.entries(CUT_)) {
    const n = `cutter${kind}`;
    // v4: the dough patches lie under the cut (Xmas57Set.js DOUGH); a cutter rests on the table or on its patch, never in it
    const restY = 0.46; // beside the patches, on the cloth
    P[n] = [[0, fixed(rest, restY, -12.55)], [t0, fixed(rest, 0.53, -12.55), 0.3], [t0 + 0.35, fixed(press, 0.53, CUT_Z), 0.45], [t1 - 0.3, fixed(press, DOUGH_TOP - 0.004, CUT_Z), 0.25], [t1 + 0.15, fixed(press, 0.52, CUT_Z), 0.2],
      [t1 + 0.4, fixed(rest, 0.52, -12.55), 0.35], [t1 + 0.75, fixed(rest, restY, -12.55), 0.2], [34.0, hidden]];
    grab(who, 'Right', n, 'top', t0 - 0.7, t0 - 0.05, t1 + 0.95, t1 + 1.4);
  }
  // cut cookies: on the board, then shown to the lens, then on the tray
  // v4e: a cookie shown or held up in both hands sits a hand's length in front of the jumper (0.16-0.2 from the body axis folded the
  // children's forearms into their own fronts: Ama 9.7 cm at 58 s)
  const show = (who) => held(who, -0.1, 0.02, 0.25, { pitch: 1.25 });
  // v4: the three named cookies in the tray's middle row, 0.12 apart, clear of the six on the rows either side (Xmas57Set.js)
  P.cookieHeart = [[0, hidden], [27.1, fixed(-0.5, DOUGH_TOP + 0.002, CUT_Z)], [32.5, show('ama'), 0.45], [34.0, onTray(-0.12)], [57.4, held('ama', 0, -0.06, 0.27, { pitch: 1.25 }), 0.6], [59.26, hidden]];
  P.cookieTree = [[0, hidden], [29.22, fixed(-0.12, DOUGH_TOP + 0.002, CUT_Z)], [32.55, show('teo'), 0.45], [34.0, onTray(0)], [59.26, hidden]];
  P.cookieStar = [[0, hidden], [31.36, fixed(0.46, DOUGH_TOP + 0.002, CUT_Z)], [32.6, show('pip'), 0.45], [34.0, onTray(0.12)],
    [53.1, held('pip', -0.24, 0.27, 0.11, { pitch: 1.35 }), 0.5], [55.1, held('pip', -0.1, -0.02, 0.25, { pitch: 1.25 }), 0.5], [56.1, onTray(0.12), 0.5], [59.26, hidden]];
  grab('ama', 'Right', 'cookieHeart', 'pinch', 32.0, 32.45, 33.85, 34.0); both('ama', 'cookieHeart', 'pinch', 'pinch', 57.3, 58.0, 59.2, 59.26);
  grab('teo', 'Right', 'cookieTree', 'pinch', 32.05, 32.5, 33.85, 34.0);
  grab('pip', 'Right', 'cookieStar', 'pinch', 32.1, 32.55, 33.85, 34.0);
  grab('pip', 'Right', 'cookieStar', 'pinch', 52.3, 53.05, 56.55, 57.1);

  // ---- the tray: picked up by its near handle from the west end, into the oven, out, back on the table (behind a cut)
  const TRAY0 = fixed(-0.92, 0.46, -11.99); /* v4d: 4 cm clear of the dough bowl (v4c overlapped it by 9 cm; the milk jug moved to the east end) */ const TABLE_TRAY = fixed(0, 0.46, -12.45); // v4: wholly on the cloth (v3 hung 6 cm over Teo's edge)
  // v4b: carried crosswise by its two end handles, hands outside her shoulders (v4a held it end-on by the near handle and under it,
  // so both forearms crossed her blouse: 14 cm measured); it turns end-on only at the oven mouth, held by the right-hand handle
  // v4d: 4 cm higher and 2 cm nearer: over the oven's sill, never on it (v4c brushed the sill as she turned away with it)
  // v4e: within her reach. Her arms are 0.46 m: the v4d hold (0.36 below the shoulders, 0.44 out) put the end handles 0.57 m from her
  // shoulders, so the hands fell short and the forearms folded through the tray and her cardigan (6.9 / 15 cm, 34-42 s). Now it rides
  // on her palms under its near half, at bust height with the near edge 2 cm off her cardigan, the forearms rising to it from below
  const trayHeld = carry('granny', (C, t) => held('granny', 0, -0.06, 0.355)(C, t));
  // v4: the oven has a real mouth now (Xmas57Set.js): the tray lines up in front of it at floor height, slides in level and sits
  // wholly inside on the floor (v3 left it half out, floating through the white frame)
  // she stands 0.3 m back while it lines up with the mouth, then steps in with it (Xmas57.js granny walks 37.0 / 40.15)
  const mouth = fixed(-1.62, OVEN_FLOOR, -13.2, PI); const oven = fixed(-1.86, OVEN_FLOOR, -13.2, PI); // v4e: in to the handle (it stays 13 cm out of the arch, in her reach)
  const low = fixed(-1.3, OVEN_FLOOR + 0.03, -13.2, PI); // v4e: lowered to the mouth's height before it goes in, drawn out level before it rises (the arch's top, 41.9 s)
  // v4e: lifted by the near (west) handle with the other hand under it, straight up clear of the dough bowl, then turned crosswise
  // and taken by the two ends (v4d reached for the far end, 0.8 m away, through the bowl: 7.1 cm, and swung the tray's end into it)
  const lifted = fixed(-0.95, 0.62, -11.97);
  P.tray = [[0, 'home'], [34.0, TRAY0], [34.6, lifted, 0.4], [35.0, trayHeld, 0.45], [36.3, low, 0.3], [36.65, mouth, 0.35], [37.0, oven, 0.45], [40.6, mouth, 0.4], [41.0, low, 0.3], [41.35, trayHeld, 0.35], [42.39, trayHeld], [42.4, TABLE_TRAY], [59.26, TRAY0]];
  grab('granny', 'Right', 'tray', 'handle', 33.8, 34.5, 35.2, 35.5); // v4e: the left hand comes in under it only once it has turned crosswise
  grab('granny', 'Left', 'tray', 'underL', 35.25, 35.6, 36.3, 36.45); grab('granny', 'Right', 'tray', 'underR', 35.05, 35.45, 36.35, 36.6);
  // v4e: she faces north with the oven's mouth ahead-left; her left hand (the near one) slides it in by the east handle and draws it out
  grab('granny', 'Left', 'tray', 'handle', 36.3, 36.45, 37.5, 37.7);
  grab('granny', 'Left', 'tray', 'handle', 40.15, 40.7, 41.25, 41.5); grab('granny', 'Left', 'tray', 'underL', 41.3, 41.65, 42.38, 42.4); // v4c: an unhurried change of grip
  grab('granny', 'Right', 'tray', 'underR', 41.1, 41.5, 42.38, 42.4);
  // icing: each child takes a bag, squeezes over the tray, puts it back
  // v4: bags rest beside the tray (v3 stood the green one in the tree cookie) and squeeze over their own cookie (tray at x 0, z -12.45)
  const TIDY = { bagPink: -0.3, bagGreen: -0.18, bagYellow: -0.06 };
  // v4d: Ama's and Pip's bags stand between their own two resting forearms, 12 cm in from the edge (v4c stood them under a forearm)
  for (const [n, who, rest, over, t0, t1, a, b, rz] of [['bagPink', 'ama', -0.5, -0.12, 43.3, 45.3, 43.6, 44.9, -12.44], ['bagGreen', 'teo', -0.15, 0, 45.3, 47.0, 45.75, 46.95, -12.5] /* v4e: on Teo's right, out of Ama's reach (at -0.36 it stood under Ama's left forearm: 4.8 cm, 43-59 s) */, ['bagYellow', 'pip', 0.47, 0.12, 47.4, 49.6, 47.85, 49.1, -12.44]]) {
    // v4d: on the cut to the bundles (59.26, where the tray goes back to its corner) the bags stand together on the far side of the
    // table, out of the hugs (v4c left them at the children's edge: bundles and forearms through them, 59-68 s)
    P[n] = [[0, 'home'], [42.4, fixed(rest, 0.46, rz)], [t0, fixed(rest, 0.52, rz), 0.3], [a - 0.1, fixed(over, 0.505, -12.45, 0, 0.55), 0.45], [b + 0.05, fixed(rest, 0.52, rz), 0.35], [t1 - 0.05, fixed(rest, 0.46, rz), 0.2],
      [59.26, fixed(TIDY[n], 0.46, -11.93)]];
    grab(who, 'Right', n, 'body', t0 - 0.7, t0 - 0.05, t1 + 0.15, t1 + 0.6);
  }
  // Bea hangs her wreath on the gate post
  // v4d: held to her left of the gate post and its lamp (v4c held it 12 cm from the post's centre: 5-7 cm into post and lamp)
  P.wreath = [[0, held('bea', 0.12, -0.48, 0.22)], [8.6, 'home', 0.55]];
  both('bea', 'wreath', 'L', 'R', -2, -1, 9.2, 9.7);
  P.basket = [[0, fixed(-2.56, 0.85, -11.59)]]; // on Granny's counter, out of the children's way

  // ---- the three bundles: lifted and hugged on "Christmas", carried in both hands, given away
  const BUNDLE = { Red: ['pip', 0.55, 60.84], Green: ['teo', 0.0, 62.94], Yellow: ['ama', -0.5, 65.04] }; // v4d: each centred between its child's two hands
  for (const [c, [who, x, T]] of Object.entries(BUNDLE)) {
    P[`bundle${c}`] = [[0, hidden], [59.26, fixed(x, 0.46, -12.48)], [T - 0.4, hug(who), 0.65]]; // v4d: 6 cm in from the edge, past the resting hands
    both(who, `bundle${c}`, 'endL', 'endR', T - 1.3, T - 0.45, 1e9, 1e9);
  }
  const end = (who, prop, t) => { for (const g of G) if (g.who === who && g.prop === prop && g.r > t) { g.r = t; g.e = t + 0.5; } };
  // Teo frees his right hand to point at the prints (the bundle stays hugged in the left arm)
  for (const g of G) if (g.who === 'teo' && g.side === 'Right' && g.prop === 'bundleGreen') { g.r = 101.25; g.e = 101.65; }
  grab('teo', 'Right', 'bundleGreen', 'endR', 103.3, 103.8, 1e9, 1e9);
  // Pip -> Mr Ono: offered on "share", taken on "cookies"
  P.bundleRed.push([84.75, exchange('pip', 'ono', 86.02, 0.13, 0.09), 0.7], [86.45, held('ono', 0, -0.4, 0.3, { yaw: PI }), 0.55], [86.85, held('ono', -0.02, -0.05, 0.31, { yaw: PI }), 0.6], [88.3, held('ono', -0.07, -0.34, 0.37, { yaw: PI }), 0.5] /* v4e: a forearm's room off his coat (0.22 / 0.3 folded both forearms into it, 87-91 s) */, [90.2, pocket('ono', -1, true), 0.7]);
  end('pip', 'bundleRed', 86.4);
  grab('ono', 'Left', 'bundleRed', 'rcupL', 84.9, 86.02, 88.35, 88.8);
  grab('ono', 'Right', 'bundleRed', 'rcupR', 84.9, 86.02, 90.85, 91.3);
  // Ama -> Nico, then Nico -> Bea
  P.bundleYellow.push([96.65, exchange('ama', 'nico', 97.64, 0.13, 0.09), 0.75], [98.05, hug('nico', true), 0.65], [100.7, exchange('nico', 'bea', 101.6, 0.13, 0.09, [0, 0], true), 0.75], [102.0, held('bea', 0, -0.46, 0.27), 0.5], [102.35, pocket('bea', 1), 0.65]);
  end('ama', 'bundleYellow', 98.05);
  both('nico', 'bundleYellow', 'rcupL', 'rcupR', 96.6, 97.64, 98.05, 98.3);
  both('nico', 'bundleYellow', 'rendL', 'rendR', 98.05, 98.45, 102.0, 102.35);
  grab('bea', 'Left', 'bundleYellow', 'cupL', 100.7, 101.6, 102.9, 103.35);
  grab('bea', 'Right', 'bundleYellow', 'cupR', 100.7, 101.6, 102.2, 102.6);
  // Teo -> seated Santa -> set on the bench beside his left hip, then hooked on his belt. v4: his round belly overhangs his short
  // thighs, so the v3 'lap' point lay 21 cm inside his coat; the seat beside him is where a parcel really rests
  const lap = W((C) => { const A = C.actor('santa'); const h = C.heading('santa', C.t); const p = V(A.santaSide, 0, 0.03).applyAxisAngle(V(0, 1, 0), h).add(C.bone('santa', 'Hips')); p.y = 0.362; return { p, q: yawQ(h + PI) }; });
  // out in front of his left flank, clear of the belly (measured outline + parcel half size), on the way down to the seat
  const aside = carry('santa', (C) => { const A = C.actor('santa'); const h = C.heading('santa', C.t); const p = V(A.santaSide - 0.04, 0, A.belly * 0.75).applyAxisAngle(V(0, 1, 0), h).add(C.bone('santa', 'Hips')); p.y += 0.2; return { p, q: yawQ(h + PI) }; });
  const beltSide = (C) => { const A = C.actor('santa'); const h = C.heading('santa', C.t); const hips = C.bone('santa', 'Hips'); const p = V(A.belly + 0.04, -0.06, 0.02).applyAxisAngle(V(0, 1, 0), h).add(hips); return { p, q: yawQ(h + PI / 2) }; };
  P.bundleGreen.push([115.55, exchange('teo', 'santa', 116.58, 0.13, 0.09), 0.75], [116.98, aside, 0.35], [117.3, lap, 0.35], [125.55, beltSide, 0.65]);
  end('teo', 'bundleGreen', 116.98);
  // v4b: both hands take it, then the right lets go and the LEFT alone swings it out past his belly to the seat (v4a carried it with
  // both hands, so the right forearm crossed his coat front: 21.8 cm measured)
  // v4e: by its two ends, palms in (cupped under its middle, his hands met in front of his belly and both forearms lay on his coat, 116-117 s)
  grab('santa', 'Left', 'bundleGreen', 'rendL', 115.6, 116.58, 117.6, 117.85); grab('santa', 'Right', 'bundleGreen', 'rendR', 115.6, 116.58, 116.95, 117.25);
  grab('santa', 'Left', 'bundleGreen', 'bow', 125.0, 125.5, 126.2, 126.5);

  // ---- Santa's star cookie, out of that bundle: sniffed, bitten, held out on the laugh, halved for Clover and Biscuit
  // v4: at the mouth means just in front of the moustache and beard (measured), never inside them
  // v4e: offered to his mouth from his left, a hand's width off the beard: his 0.47 m arm folds the forearm back over his chest for a
  // point just off the moustache (5.5 cm in the beard and chest, 116-123 s)
  const lips = (C) => { const A = C.actor('santa'); const h = C.heading('santa', C.t); const p = V(0.07, -0.42 * A.headHalf, max(1.12 * A.headHalf, A.beardFront - (A.headZ || 0) + 0.12)).applyAxisAngle(V(0, 1, 0), h).add(C.head('santa')); return { p, q: yawQ(h, 1.3) }; };
  // v4: his left hand takes it out of the parcel beside his left hip (v3 reached the right hand across his belly into the coat)
  const out = held('santa', 0.14, -0.14, 0.44, { pitch: 1.2 }); // v4b: in front of the belly, not in it
  P.cookieStar.push([117.8, (C) => { const b = lap(C); b.p.y += 0.07; return { p: b.p, q: b.q }; }], [118.05, held('santa', 0.12, -0.18, 0.42, { pitch: 1.2 }), 0.3], [118.3, lips, 0.3], [118.85, out, 0.35], [119.7, lips, 0.3], [120.1, out, 0.35], [122.45, held('santa', 0.02, -0.16, 0.42, { pitch: 1.2 }), 0.35], [122.75, hidden]);
  grab('santa', 'Left', 'cookieStar', 'pinch', 117.6, 117.95, 122.6, 122.75);
  // the two halves
  const muzzle = (C) => ({ p: C.muzzle(), q: yawQ(0, 1.2) });
  const pupMouth = (C) => ({ p: C.petMouth('pup'), q: yawQ(0, 1.2) });
  P.halfA = [[0, hidden], [122.75, held('santa', 0.1, -0.16, 0.42, { pitch: 1.2 })], [122.8, muzzle, 0.55], [123.9, hidden]];
  P.halfB = [[0, hidden], [122.75, held('santa', -0.1, -0.16, 0.42, { pitch: 1.2 })], [122.95, pupMouth, 0.4], [123.9, hidden]];
  grab('santa', 'Left', 'halfA', 'pinch', 122.6, 122.75, 123.0, 123.4);
  grab('santa', 'Right', 'halfB', 'pinch', 122.6, 122.8, 122.9, 123.3);

  // ---- Granny's lantern: from the counter, carried, set on the bench seat
  // v4d: carried lower and nearer her side, the arm sloping down to the ring (v4c held it out at the ring's height, so the forearm ran
  // through the cap; and 0.26 to her right it brushed Mr Ono's cottage corner on the lane)
  // v4d: it stands turned so the ring's grip points away from the hand that takes it (yaw 0 pointed the fingers across her path at
  // 64.9, so the forearm came in under the ring, through the cap: 7.5 cm); on the bench it faces the way she sets it down
  P.lantern = [[0, fixed(-2.02, 0.85, -11.2, -PI / 2)], [65.62, held('granny', -0.15, -0.58, 0.3), 0.5], [117.3, fixed(-1.556, 0.362, 3.242, PI / 2), 0.65]];
  grab('granny', 'Right', 'lantern', 'ring', 64.9, 65.6, 118.0, 118.35);

  // ---- the broom drives both of Mr Ono's hands; leaned on the wall with its knob touching it
  // v4d: 5 cm east, off the door trim and the step (v4c: bristles 4 cm in the step, Ono's hand round the handle in the trim);
  // the knob touches the wall, never in it
  const lean = () => { const base = V(-5.75, 0.004, -4.83), knob = V(-5.75, 1.16, -5.075); return { p: base, q: Q().setFromUnitVectors(V(0, 1, 0), knob.sub(base).normalize()) }; };
  const swept = (C, t) => broomPose(C, t);
  // v4d: carried on his right of centre, in line with where it is leaned (v4c swung the bristles through the step's corner)
  P.broom = [[0, swept], [80.45, (C, t) => held('ono', -0.1, -0.93, 0.34)(C, t), 0.5], [81.75, lean, 0.65]];
  grab('ono', 'Left', 'broom', 'upper', -2, -1, 82.4, 82.75);
  grab('ono', 'Right', 'broom', 'lower', -2, -1, 23.2, 23.75); grab('ono', 'Right', 'broom', 'lower', 25.55, 26.35, 82.1, 82.45);

  // ---- the hand bells: unhooked from his own belt, given knob-to-handle
  const beltPose = (i) => (C) => { const p = C.beltBell(i); const h = C.heading('santa', C.t) + (BELT[i] * PI) / 180; return { p, q: yawQ(h) }; };
  const BELLS = [['bell1', 1, 'teo', 127.02, 0.45, 0.5], ['bell2', 2, 'pip', 129.1, 0.41, 0.58], ['bell3', 3, 'ama', 131.16, 0.48, 0.64], ['bell4', 4, 'nico', 133.14, 0.45, 0.63]];
  for (const [name, i, who, T, hg, y] of BELLS) {
    const t0 = T - (i > 2 ? 1.05 : 0.75);
    const front = held('santa', -0.02, -0.24, 0.44); // v4b: in front of the belly (0.34 was inside the coat)
    P[name] = [[0, hidden], [t0, beltPose(i), 0.01]];
    if (i > 2) { // left hand unhooks and passes it across
      P[name].push([t0 + 0.05, front, 0.4]);
      grab('santa', 'Left', name, 'body', t0 - 0.55, t0, T - 0.45, T - 0.2);
      grab('santa', 'Right', name, 'knob', T - 0.85, T - 0.5, T + 0.4, T + 0.75);
    } else grab('santa', 'Right', name, 'knob', t0 - 0.6, t0, T + 0.4, T + 0.75);
    P[name].push([T - 0.45, exchange('santa', who, T, 0.17, 0.07, [-1, -1]), 0.45], [T + 0.42, bellCarry(who), 0.55]);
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
  const f = (C, t) => {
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
  f.carry = who; return f;
}
