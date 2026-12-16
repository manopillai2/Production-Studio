// Episode 57 v2 contact system (PLAN-B 2.2 / 2.3): the OBJECT is the master. Each prop has a timeline of poses (on a table, carried in
// front of a chest, at an exchange point, in a pocket); each hand that holds it has a grab record with approach, contact, release. The
// stage solves the arm so that the palm lands on the grip socket of the object's pose, so nothing is ever glued to a posed hand.
import * as THREE from 'three';
import { CUT_Z, DOUGH_TOP, OVEN_FLOOR, PACK, BOX_Z, STOOL_HALF, boxAt, eatAt } from './Xmas57Set.js';
/** v5 frozen interfaces (v5/PLAN.md 6): eatAt(name, t) -> {stage 0..3, crumbs 0..1} for cookieTree, halfA, halfB; boxAt(name, t) ->
 *  {open, tie, hero} for the three boxes (the set applies both itself each frame; calling them again from the stage is harmless) */
export { eatAt, boxAt, PACK };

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
    rendL: S([-0.078, 0.033, 0.03], [1, 0, 0], [0, -1, 0.15], 0.25), rendR: S([0.078, 0.033, 0.03], [-1, 0, 0], [0, -1, 0.15], 0.25),
    // v5 packing: palms down on the folded flaps, then the fingers pinch the ribbon either side of the bow (hands 10 cm apart)
    lidL: S([0.04, 0.074, -0.01], [0, -1, 0], [0, -0.2, 1], 0.12), lidR: S([-0.04, 0.074, -0.01], [0, -1, 0], [0, -0.2, 1], 0.12),
    tieL: S([0.05, 0.08, -0.005], [-1, -0.3, 0], [0, -0.3, 1], 0.6), tieR: S([-0.05, 0.08, -0.005], [1, -0.3, 0], [0, -0.3, 1], 0.6) },
  // v5: handle and knob 2 cm higher (the set's handle is 2 cm longer): a child's fist stays off the brass
  bell: { knob: S([0, 0.142, 0], [0, -1, 0], [0, -0.2, 1], 0.6), handle: S([0.014, 0.108, 0], [-1, 0, 0], [0, 0, 1], 0.85), body: S([-0.03, 0.03, 0], [1, 0, 0], [0, 0, 1], 0.4) },
  tray: { endL: S([0.245, 0.016, 0], [-1, 0, 0], [0, -0.2, 1], 0.55), endR: S([-0.245, 0.016, 0], [1, 0, 0], [0, -0.2, 1], 0.55),
    handle: S([-0.262, 0.03, 0], [0, -1, 0], [-1, -0.3, 0], 0.7), under: S([-0.17, -0.006, 0.05], [0, 1, 0], [1, 0, 0.2], 0.12),
    // v4e: carried on both palms from below, fingers forward (her 0.46 m arms reach the ends only with the forearms over the tray)
    underL: S([0.15, -0.008, -0.09], [0, 1, 0], [-0.15, 0, 1], 0.1), underR: S([-0.15, -0.008, -0.09], [0, 1, 0], [0.15, 0, 1], 0.1) },
  bowl: { L: S([0.15, 0.12, 0], [-1, 0, 0], [0, -0.5, 1], 0.45), R: S([-0.15, 0.12, 0], [1, 0, 0], [0, -0.5, 1], 0.45) },
  // v5: the hand over the ring, fingers hooked down through it, so the forearm rises steeply off it (palm down, fingers forward laid the
  // forearm level across the cap: 6.4 cm, 65.7 s)
  lantern: { ring: S([0, 0.285, 0], [0, -0.8, -0.6], [0, -0.6, 0.8], 0.85) },
  cutter: { top: S([0, 0.042, 0], [0, -1, 0], [0, -0.1, 1], 0.1) },
  bag: { body: S([0, 0.11, 0], [0, -0.5, 1], [0.6, -0.5, 0.4], 0.6) },
  wreath: { L: S([0.15, 0.21, 0.02], [-1, 0, 0], [0, -0.2, 1], 0.6), R: S([-0.15, 0.21, 0.02], [1, 0, 0], [0, -0.2, 1], 0.6) },
  // v5: lift = a palm over a flat cookie, fingers forward (picked up and laid in a box); brkL/brkR = the edges either side, for two
  // hands breaking it (or holding it up) without sharing a point (v4 put both hands on 'pinch')
  cookie: { pinch: S([0, -0.004, 0.05], [0, 0, -1], [0, 1, 0], 0.4), lift: S([0, 0.03, -0.012], [0, -1, 0], [0, -0.25, 1], 0.45),
    brkL: S([0.058, 0.01, 0], [-1, 0, 0], [0, 0, -1], 0.45), brkR: S([-0.058, 0.01, 0], [1, 0, 0], [0, 0, -1], 0.45) },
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

/** v5 (register 8): who gets which bell, in turn, and when (T = the take): each child gets their outfit colour, and Santa gives each
 *  with the hand on the side the bell hangs (bell3 green and bell4 purple from his left, bell1 red and bell2 blue from his right) */
export const BELL_ORDER = [['bell3', 'teo', 127.02], ['bell1', 'pip', 129.10], ['bell4', 'ama', 131.16], ['bell2', 'nico', 133.14]];
/** Santa's belt bells by bearing from his front (degrees): 1 and 2 on his right, 3 and 4 on his left */
const BELT = { 1: -102, 2: -78, 3: 78, 4: 102 }; // v5: cast v4 hangs the bells on the belt's sides (v4: -68, -34, 34, 68 on the belly front)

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
  const hug = (who, turned) => carry(who, (C, t) => { const A = C.actor(who); return held(who, 0, -0.13, A.belly + 0.085, { yaw: turned ? PI : 0 })(C, t); }); // v5: the box is 0.136 deep (v4 0.092): its centre 2.3 cm further out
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
    // v5 gate: the pocket at the coat's side seam, a hand's width out (at belly x 0.78 forward of it, Bea's short forearm lay inside
    // her round coat on the way, 8.4 cm, 102.4-103.75 s)
    const p = V(side * (A.belly * 0.92 + 0.05), 0.12, A.belly * 0.6 + 0.02).applyAxisAngle(V(0, 1, 0), h).add(hips);
    return { p, q: yawQ(h + (turned ? PI : 0) + side * 0.35) };
  };
  const onTray = (dx, dz = 0) => W((C, t) => { const b = C.pose('tray', t); return { p: V(dx, 0.014, dz).applyQuaternion(b.q).add(b.p), q: b.q.clone() }; });

  // v5: the three boxes are declared first, so they are posed before the cookies each frame: a cookie laid in a box (onBox) follows
  // the box's pose of the same frame
  const P = { bundleRed: [], bundleGreen: [], bundleYellow: [] }; // name -> [[t, pose, blend]]
  const G = []; // grabs {who, side, prop, socket, a, c, r, e}
  const grab = (who, side, prop, socket, a, c, r, e) => G.push({ who, side, prop, socket, a, c, r, e });
  const both = (who, prop, l, rr, a, c, r, e) => { grab(who, 'Left', prop, l, a, c, r, e); grab(who, 'Right', prop, rr, a, c, r, e); };
  /** a cookie lying flat in a box's hero slot (on the two plain cookies), lift metres above it */
  const onBox = (name, lift = 0) => W((C) => { const b = C.pose(name); return { p: V(0, 0.015 + lift, 0).applyQuaternion(b.q).add(b.p), q: b.q.clone() }; });

  // ---- kitchen: the dough bowl, from the counter to the table's west end
  // v5: lifted straight up off the counter first, then carried a little higher (from the counter top straight to a hold below it, the
  // bowl and her forearms went through the counter, 4-5.3 cm, 7.1-8.7 s)
  P.doughBowl = [[0, fixed(-2.3, 0.85, -11.4, -PI / 2)], [7.3, fixed(-2.3, 0.95, -11.4, -PI / 2), 0.4], [7.7, held('granny', 0, -0.28, 0.32), 0.55], [10.25, fixed(-1.05, 0.46, -12.38, PI / 2), 0.55]];
  both('granny', 'doughBowl', 'L', 'R', 6.3, 7.3, 10.7, 11.3);

  // cutters: picked up, pressed flat, lifted, put back (all within reach of the table edge)
  // v5 (register 4, 16): west to east, Teo's tree (press 27.1), Ama's heart (29.2), Pip's star (31.4), each from their own place, on
  // their own patch (Xmas57Set.js DOUGH). They rest on the cloth, 10 cm in from the edge, until the 42.4 cut (v4 hid them at 34.0,
  // inside a shot, and rested them 5 cm in, hanging over the edge into the children)
  const CUT_ = { Tree: ['teo', -0.72, -0.5, 25.9, 27.1], Heart: ['ama', 0.1, -0.05, 28.2, 29.22] /* v5 gate: pressed 7 cm toward her left hand (at -0.12 her left forearm lay over the cutter, 3.6 cm) */, Star: ['pip', 0.66, 0.46, 30.3, 31.36] };
  const CUT_REST_Z = -12.5;
  for (const [kind, [who, rest, press, t0, t1]] of Object.entries(CUT_)) {
    const n = `cutter${kind}`;
    // v4: the dough patches lie under the cut (Xmas57Set.js DOUGH); a cutter rests on the table or on its patch, never in it
    const restY = 0.46; // beside the patches, on the cloth
    P[n] = [[0, fixed(rest, restY, CUT_REST_Z)], [t0, fixed(rest, 0.53, CUT_REST_Z), 0.3], [t0 + 0.35, fixed(press, 0.53, CUT_Z), 0.45], [t1 - 0.3, fixed(press, DOUGH_TOP - 0.004, CUT_Z), 0.25], [t1 + 0.15, fixed(press, 0.52, CUT_Z), 0.2],
      [t1 + 0.4, fixed(rest, 0.52, CUT_REST_Z), 0.35], [t1 + 0.75, fixed(rest, restY, CUT_REST_Z), 0.2], [42.4, hidden]];
    grab(who, kind === 'Heart' ? 'Left' : 'Right', n, 'top', t0 - 0.7, t0 - 0.05, t1 + 0.95, t1 + 1.4); // v5 gate: Ama's heart rests on her left: her left hand (the right crossed her left forearm, 27.9 s)
  }
  // cut cookies: on the patch, shown to the lens, laid back on the patch, on the tray in the oven (34.0 cut)
  // v4e: a cookie shown or held up in both hands sits a hand's length in front of the jumper (0.16-0.2 from the body axis folded the
  // children's forearms into their own fronts: Ama 9.7 cm at 58 s)
  const show = (who) => held(who, -0.1, 0.02, 0.25, { pitch: 1.25 });
  const onPatch = (x) => fixed(x, DOUGH_TOP + 0.002, CUT_Z);
  const onCloth = (x, z = -12.47) => fixed(x, 0.46, z);
  // laid in from L to F (0.4 s): over the box, down to just above its rim, let go (the hand stays above the walls: a forearm reaching
  // down into the box went through its back wall, 3.4 cm), and it settles the last 4.5 cm onto the plain cookies
  const lay = (box) => { const L = PACK[box].L; return [[L, onBox(box, 0.07), 0.15], [L + 0.15, onBox(box, 0.045), 0.15], [L + 0.3, onBox(box), 0.1]]; };
  const LET_GO = (box) => PACK[box].L + 0.3;
  // v5 (register 16): after showing them to the lens the children lay them back on their patches (33.6-33.95; v4 let them jump to the
  // tray at 34.0, mid-air); the 34.0 cut finds them on the tray in the oven. After baking (42.4 cut) Ama's heart is on the tray in
  // front of her, Teo's tree and Pip's star on the cloth in front of them (x -+0.55: at -+0.62 they lay where the boxes come at 59.26).
  // Packing (register 5, Xmas57Set PACK): each child lays their own iced cookie in their own box, where it becomes the box's hero
  // (hidden here, shown by the box) as the flaps fold. v4: every box held star, heart and tree
  P.cookieTree = [[0, hidden], [27.1, onPatch(-0.5)], [32.55, show('teo'), 0.45], [33.6, onPatch(-0.5), 0.35], [34.0, onTray(0.06)], [42.4, onCloth(-0.55)],
    [61.15, fixed(-0.55, 0.53, -12.47), 0.25], ...lay('bundleGreen'), [PACK.bundleGreen.F, hidden]];
  P.cookieHeart = [[0, hidden], [29.22, onPatch(-0.05)], [32.5, show('ama'), 0.45], [33.6, onPatch(-0.05), 0.35], [34.0, onTray(-0.06)] /* v5 gate: the three cookies 6 cm deeper on the tray, off the handle her left hand slides it in by (forearm in the heart, 36.4 s) */,
    [57.4, held('ama', 0, -0.02, 0.27, { pitch: 1.25 }), 0.6], ...lay('bundleYellow'), [PACK.bundleYellow.F, hidden]];
  P.cookieStar = [[0, hidden], [31.36, onPatch(0.46)], [32.6, show('pip'), 0.45], [33.6, onPatch(0.46), 0.35], [34.0, onTray(0.18)], [42.4, onCloth(0.55)],
    [53.1, held('pip', -0.24, 0.27, 0.11, { pitch: 1.35 }), 0.5], [55.1, held('pip', -0.1, -0.02, 0.25, { pitch: 1.25 }), 0.5], [56.1, onCloth(0.55), 0.5],
    [59.26, fixed(0.55, 0.53, -12.47)], ...lay('bundleRed'), [PACK.bundleRed.F, hidden]];
  grab('teo', 'Right', 'cookieTree', 'pinch', 32.05, 32.5, 33.95, 34.0);
  grab('ama', 'Right', 'cookieHeart', 'pinch', 32.0, 32.45, 33.95, 34.0);
  grab('pip', 'Right', 'cookieStar', 'pinch', 32.1, 32.55, 33.95, 34.0);
  grab('pip', 'Right', 'cookieStar', 'pinch', 52.3, 53.05, 56.55, 57.1);
  // Ama holds her heart at its two edges from 57.5 (the two hands no longer share one point), then lays it in with her right hand
  both('ama', 'cookieHeart', 'brkL', 'brkR', 57.3, 58.0, 63.05, 63.3);
  grab('ama', 'Right', 'cookieHeart', 'lift', 62.85, 63.15, LET_GO('bundleYellow'), LET_GO('bundleYellow') + 0.3);
  // Teo's tree lies on his left: his left hand lays it in; Pip's hand is on her star as the 59.26 cut comes
  grab('teo', 'Left', 'cookieTree', 'lift', 60.7, 61.0, LET_GO('bundleGreen'), LET_GO('bundleGreen') + 0.3);
  grab('pip', 'Right', 'cookieStar', 'lift', 59.0, 59.26, LET_GO('bundleRed'), LET_GO('bundleRed') + 0.3);

  // ---- the tray: picked up by its near handle from the west end, into the oven, out, back on the table (behind a cut)
  const TRAY0 = fixed(-0.92, 0.46, -11.99); /* v4d: 4 cm clear of the dough bowl (v4c overlapped it by 9 cm; the milk jug moved to the east end) */ const TABLE_TRAY = fixed(0, 0.46, -12.45); // v4: wholly on the cloth (v3 hung 6 cm over Teo's edge)
  // v4b: carried crosswise by its two end handles, hands outside her shoulders (v4a held it end-on by the near handle and under it,
  // so both forearms crossed her blouse: 14 cm measured); it turns end-on only at the oven mouth, held by the right-hand handle
  // v4d: 4 cm higher and 2 cm nearer: over the oven's sill, never on it (v4c brushed the sill as she turned away with it)
  // v4e: within her reach. Her arms are 0.46 m: the v4d hold (0.36 below the shoulders, 0.44 out) put the end handles 0.57 m from her
  // shoulders, so the hands fell short and the forearms folded through the tray and her cardigan (6.9 / 15 cm, 34-42 s). Now it rides
  // on her palms under its near half, at bust height with the near edge 2 cm off her cardigan, the forearms rising to it from below
  const trayHeld = carry('granny', (C, t) => held('granny', 0, -0.07, 0.42)(C, t)); // v5 gate: 6.5 cm further out, its near corners in front of her upper arms (at 0.355 its 0.52 m width went through them, 6.2 cm, 35.2-37.8 s)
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
  grab('granny', 'Left', 'tray', 'underL', 35.25, 35.6, 36.3, 36.45); grab('granny', 'Right', 'tray', 'underR', 35.05, 35.45, 35.95, 36.2); // v5 gate: lets go while it is still at bust height (lowered to the mouth with her hand under it, the forearm went through it, 36.4 s)
  // v4e: she faces north with the oven's mouth ahead-left; her left hand (the near one) slides it in by the east handle and draws it out
  grab('granny', 'Left', 'tray', 'handle', 36.3, 36.45, 37.5, 37.7);
  grab('granny', 'Left', 'tray', 'handle', 40.15, 40.7, 41.25, 41.5); grab('granny', 'Left', 'tray', 'underL', 41.3, 41.65, 42.38, 42.4); // v4c: an unhurried change of grip
  grab('granny', 'Right', 'tray', 'underR', 41.1, 41.5, 42.38, 42.4);
  // icing: each child takes their own bag, squeezes over their own cookie, puts it back, in turn west to east (register 4)
  // v5: the bags stand from the 42.4 cut where they stay (no tidy jump at 59.26): pink and yellow in the gaps between the tray and the
  // tree and star, green on Teo's right behind his box's place, clear of the dough bowl. (The plan's z -12.58/-12.66 stood them over
  // the table's edge, -12.6, in the children's fronts.) Teo's squeeze ends by 44.85 so his hand is free to lick his finger at 45.0
  for (const [n, who, rest, rz, over, oz, t0, t1, a, b] of [
    ['bagGreen', 'teo', -0.83, -12.34, -0.55, -12.47, 43.3, 44.85, 43.75, 44.6],
    ['bagPink', 'ama', -0.36, -12.5, -0.12, -12.45, 45.3, 47.4, 45.9, 46.85],
    ['bagYellow', 'pip', 0.36, -12.5, 0.55, -12.47, 47.4, 49.6, 48.0, 48.95]]) {
    P[n] = [[0, 'home'], [42.4, fixed(rest, 0.46, rz)], [t0, fixed(rest, 0.52, rz), 0.3], [a - 0.1, fixed(over, 0.505, oz, 0, 0.55), 0.45], [b + 0.05, fixed(rest, 0.52, rz), 0.35], [t1 - 0.05, fixed(rest, 0.46, rz), 0.2]];
    grab(who, 'Right', n, 'body', t0 - 0.7, t0 - 0.05, t1 + 0.15, t1 + 0.6);
  }
  // Bea hangs her wreath on the gate post
  // v4d: held to her left of the gate post and its lamp (v4c held it 12 cm from the post's centre: 5-7 cm into post and lamp)
  P.wreath = [[0, held('bea', 0.12, -0.48, 0.22)], [8.6, 'home', 0.55]];
  both('bea', 'wreath', 'L', 'R', -2, -1, 9.2, 9.7);
  P.basket = [[0, fixed(-2.56, 0.85, -11.59)]]; // on Granny's counter, out of the children's way

  // ---- the three boxes (Xmas57Set PACK): open on the cloth at the 59.26 cut, each child lays in their iced cookie, folds the flaps
  // (palms on them), ties the ribbon (fingers either side of the bow), then lifts it by its ends to the hug (existing hug times)
  for (const [name, B] of Object.entries(PACK)) {
    const { who, x, F, K, E } = B;
    P[name].push([0, hidden], [59.26, fixed(x, 0.46, BOX_Z)], [E, hug(who), 0.5]);
    both(who, name, 'lidL', 'lidR', F - 0.15, F + 0.3, K - 0.05, K + 0.12);
    both(who, name, 'tieL', 'tieR', K - 0.12, K + 0.12, E - 0.06, E + 0.12);
    both(who, name, 'endL', 'endR', E - 0.12, E + 0.15, 1e9, 1e9);
  }
  const end = (who, prop, t) => { for (const g of G) if (g.who === who && g.prop === prop && g.r > t) { g.r = t; g.e = t + 0.5; } };
  // Teo frees his right hand to point at the prints (the bundle stays hugged in the left arm)
  for (const g of G) if (g.who === 'teo' && g.side === 'Right' && g.prop === 'bundleGreen' && g.socket === 'endR') { g.r = 101.25; g.e = 101.65; }
  grab('teo', 'Right', 'bundleGreen', 'endR', 103.3, 103.8, 1e9, 1e9);
  // Pip -> Mr Ono: offered on "share", taken on "cookies"
  P.bundleRed.push([84.75, exchange('pip', 'ono', 86.02, 0.13, 0.1), 0.7], [86.45, held('ono', 0, -0.4, 0.3, { yaw: PI }), 0.55], [86.85, held('ono', -0.02, -0.05, 0.31, { yaw: PI }), 0.6], [88.3, held('ono', -0.07, -0.34, 0.37, { yaw: PI }), 0.5] /* v4e: a forearm's room off his coat (0.22 / 0.3 folded both forearms into it, 87-91 s) */, [90.2, pocket('ono', -1, true), 0.7]);
  end('pip', 'bundleRed', 86.4);
  grab('ono', 'Left', 'bundleRed', 'rcupL', 84.9, 86.02, 88.35, 88.8);
  grab('ono', 'Right', 'bundleRed', 'rcupR', 84.9, 86.02, 90.85, 91.3);
  // Ama -> Nico, then Nico -> Bea. v5 (register 7): Bea takes it standing in her gate opening, after lighting her lamp (left hand on
  // the post's switch, Xmas57Set SWITCH2, to 100.55) and stepping to (-4.70, 0.05): her hands come in from 100.75
  P.bundleYellow.push([96.65, exchange('ama', 'nico', 97.64, 0.13, 0.1), 0.75], [98.05, hug('nico', true), 0.65], [100.7, exchange('nico', 'bea', 101.6, 0.13, 0.1, [0, 0], true), 0.75], [102.0, held('bea', 0, -0.46, 0.3), 0.5], [102.35, pocket('bea', 1), 0.65]);
  end('ama', 'bundleYellow', 98.05);
  both('nico', 'bundleYellow', 'rcupL', 'rcupR', 96.6, 97.64, 98.05, 98.3);
  both('nico', 'bundleYellow', 'rendL', 'rendR', 98.05, 98.45, 102.0, 102.35);
  grab('bea', 'Left', 'bundleYellow', 'cupL', 100.75, 101.6, 102.9, 103.35);
  grab('bea', 'Right', 'bundleYellow', 'cupR', 100.75, 101.6, 102.2, 102.6);
  // Teo -> seated Santa -> set on the bench beside his left hip, then hooked on his belt. v4: his round belly overhangs his short
  // thighs, so the v3 'lap' point lay 21 cm inside his coat; the seat beside him is where a parcel really rests
  const lap = W((C) => { const A = C.actor('santa'); const h = C.heading('santa', C.t); const p = V(A.santaSide, 0, 0.03).applyAxisAngle(V(0, 1, 0), h).add(C.bone('santa', 'Hips')); p.y = 0.362; return { p, q: yawQ(h + PI) }; });
  // out in front of his left flank, clear of the belly (measured outline + parcel half size), on the way down to the seat
  const aside = carry('santa', (C) => { const A = C.actor('santa'); const h = C.heading('santa', C.t); const p = V(A.santaSide - 0.04, 0, A.belly * 0.75).applyAxisAngle(V(0, 1, 0), h).add(C.bone('santa', 'Hips')); p.y += 0.2; return { p, q: yawQ(h + PI) }; });
  const beltSide = (C) => { const A = C.actor('santa'); const h = C.heading('santa', C.t); const hips = C.bone('santa', 'Hips'); const p = V(A.belly + 0.04, -0.06, 0.02).applyAxisAngle(V(0, 1, 0), h).add(hips); return { p, q: yawQ(h + PI / 2) }; };
  P.bundleGreen.push([115.55, exchange('teo', 'santa', 116.58, 0.13, 0.1, [0, 1]), 0.75], [116.98, aside, 0.35], [117.3, lap, 0.35], [125.55, beltSide, 0.65]);
  end('teo', 'bundleGreen', 116.98);
  // v4b: both hands take it, then the right lets go and the LEFT alone swings it out past his belly to the seat (v4a carried it with
  // both hands, so the right forearm crossed his coat front: 21.8 cm measured)
  // v4e: by its two ends, palms in (cupped under its middle, his hands met in front of his belly and both forearms lay on his coat, 116-117 s)
  // v5 gate: his LEFT hand alone takes it by its end on his left (Teo stands at G_L): reaching his right hand across to the other end laid
  // the right forearm on his coat (8.8 cm, 115.9-118.5 s)
  grab('santa', 'Left', 'bundleGreen', 'rendL', 115.6, 116.58, 117.6, 117.85);
  grab('santa', 'Left', 'bundleGreen', 'bow', 125.0, 125.5, 126.2, 126.5);

  // ---- v5 (register 9): Santa eats Teo's tree cookie, out of Teo's green box (v4: Pip's star): out 117.8, bite 1 at 118.4, chew,
  // bite 2 at 119.8, chew, laugh holding the rest out to his left away from the beard, 121.9-122.6 broken in two with both hands
  // (the stages are bitten outlines, Xmas57Set eatAt / bite), one half to Clover's nose, the other let fall on the footstool's right end
  // v4: at the mouth means just in front of the moustache and beard (measured), never inside them
  // v4e: offered to his mouth from his left, a hand's width off the beard: his 0.47 m arm folds the forearm back over his chest for a
  // point just off the moustache (5.5 cm in the beard and chest, 116-123 s)
  const lips = (C) => { const A = C.actor('santa'); const h = C.heading('santa', C.t); const p = V(0.07, -0.42 * A.headHalf, max(1.12 * A.headHalf, A.beardFront - (A.headZ || 0) + 0.12)).applyAxisAngle(V(0, 1, 0), h).add(C.head('santa')); return { p, q: yawQ(h, 1.3) }; };
  // v4: his left hand takes it out of the parcel beside his left hip (v3 reached the right hand across his belly into the coat)
  const out = held('santa', 0.14, -0.14, 0.44, { pitch: 1.2 }); // v4b: in front of the belly, not in it
  const brk0 = held('santa', 0.0, -0.05, 0.42, { pitch: 1.2 }); // both hands, at chest height over the belly's top: where it breaks
  P.cookieTree.push([117.8, onBox('bundleGreen')], [118.05, held('santa', 0.12, -0.18, 0.42, { pitch: 1.2 }), 0.3], [118.3, lips, 0.3], [118.85, out, 0.35], [119.7, lips, 0.3], [120.1, out, 0.35],
    [120.5, held('santa', 0.12, -0.1, 0.42, { pitch: 1.2 }), 0.4], [121.6, brk0, 0.3], [122.6, hidden]);
  grab('santa', 'Left', 'cookieTree', 'pinch', 117.6, 117.95, 121.9, 122.15);
  grab('santa', 'Left', 'cookieTree', 'brkL', 121.55, 121.9, 122.6, 122.62); grab('santa', 'Right', 'cookieTree', 'brkR', 121.4, 121.9, 122.6, 122.62);
  // the two halves (Xmas57Set halfA/halfB: the whole cookie's frame, so at 122.6 they lie exactly where it was), each hand keeps its edge
  const muzzle = (C) => ({ p: C.muzzle(), q: yawQ(0, 1.2) });
  // offered just in front of Clover's mouth, on Santa's side of it (at the mouth itself his forearm met her head: 9.7 cm), then she
  // takes it in once he lets go (123.1)
  const offer = (C) => { const m = C.muzzle(); const c = C.chest('santa'); const d = c.clone().sub(m); d.y = 0; d.setLength(0.07); return { p: m.add(d), q: yawQ(0, 1.2) }; };
  const dropFrom = held('santa', -0.2, -0.36, 0.3, { pitch: 0.5 }); // low at his right knee's outside, as far down as his arm goes
  // let go at 122.85, it drops 0.3 m onto the stool top in 0.26 s (free fall), turning flat; Biscuit eats it there (seated Santa cannot
  // reach the stool: his shoulder is ~0.75 m above it with a 0.47 m arm)
  const benchYaw = -25 * PI / 180;
  const fall = W((C, t) => { const s = dropFrom(C, t); const e = V(...STOOL_HALF); const u = clamp((t - 122.85) / 0.26); const p = s.p.clone().lerp(e, u); p.y = s.p.y + (e.y - s.p.y) * u * u; return { p, q: s.q.clone().slerp(yawQ(benchYaw), min(1, u * 1.2)) }; });
  P.halfA = [[0, hidden], [122.6, brk0], [122.62, held('santa', 0.12, -0.08, 0.4, { pitch: 1.2 }), 0.15], [122.75, offer, 0.3], [123.1, muzzle, 0.3], [124.05, hidden]];
  P.halfB = [[0, hidden], [122.6, brk0], [122.62, held('santa', -0.06, -0.1, 0.4, { pitch: 1.2 }), 0.12], [122.72, dropFrom, 0.13], [122.85, fall], [124.05, hidden]];
  grab('santa', 'Left', 'halfA', 'brkL', 122.55, 122.6, 123.1, 123.45);
  grab('santa', 'Right', 'halfB', 'brkR', 122.55, 122.6, 122.85, 123.15);

  // ---- Granny's lantern: from the counter, carried, set on the bench seat
  // v4d: carried lower and nearer her side, the arm sloping down to the ring (v4c held it out at the ring's height, so the forearm ran
  // through the cap; and 0.26 to her right it brushed Mr Ono's cottage corner on the lane)
  // v4d: it stands turned so the ring's grip points away from the hand that takes it (yaw 0 pointed the fingers across her path at
  // 64.9, so the forearm came in under the ring, through the cap: 7.5 cm); on the bench it faces the way she sets it down
  // v5: it waits at the counter's front-west (-2.55, -11.25), clear of the dough-bowl pick-up (open highs 6.7-8.7 and 64.5 s: at the
  // east end her forearms went through it), and on the bench at bench (-0.46, 0) (the plan's -0.55 put it 2.5 cm into the armrest), leaving the seat by his left hip for Teo's box
  P.lantern = [[0, fixed(-2.55, 0.85, -11.25, -PI / 2)], [65.62, held('granny', -0.27, -0.66, 0.24), 0.5] /* v5: hung low at her side, the forearm steep above the ring (0.3 out at ring height laid the forearm over the cap: 6.4 cm, 65.7 s) */, [117.3, fixed(-1.517, 0.362, 3.205, PI / 2), 0.65]];
  grab('granny', 'Right', 'lantern', 'ring', 64.9, 65.6, 118.0, 118.35);

  // ---- the broom drives both of Mr Ono's hands; leaned on the wall with its knob touching it
  // v4d: 5 cm east, off the door trim and the step (v4c: bristles 4 cm in the step, Ono's hand round the handle in the trim);
  // the knob touches the wall, never in it
  // v5: leaned steeper from a foot 0.4 m out (v4 0.27), knob still on the wall face: where his left hand lets go (0.95 up the handle,
  // Xmas57.js socket) the handle is now 0.1 m off the wall, so the fingers round it no longer go into the wall (v4 6 cm, 81.6-83.6 s)
  // the bristles' fan turned along the wall's normal (narrow side to Mr Ono and to the step: v5's steeper lean put them 3.9 cm in his foot)
  const lean = () => { const base = V(-5.8, 0.004, -4.70), knob = V(-5.8, 1.133, -5.075); return { p: base, q: Q().setFromUnitVectors(V(0, 1, 0), knob.sub(base).normalize()).multiply(yawQ(PI / 2)) }; };
  const swept = (C, t) => broomPose(C, t);
  // v4d: carried on his right of centre, in line with where it is leaned (v4c swung the bristles through the step's corner)
  // v5: 4 cm further out: its top passed his face swinging up from the sweep (5 cm, 80.7 s)
  P.broom = [[0, swept], [80.45, (C, t) => held('ono', -0.1, -0.93, 0.42)(C, t), 0.5], [81.75, lean, 0.65]];
  grab('ono', 'Left', 'broom', 'upper', -2, -1, 82.4, 82.75);
  grab('ono', 'Right', 'broom', 'lower', -2, -1, 23.2, 23.75); grab('ono', 'Right', 'broom', 'lower', 25.55, 26.35, 82.1, 82.45);

  // ---- the hand bells: unhooked from his own belt, given knob-to-handle
  // v5 (register 8, BELL_ORDER): one at a time, each by the hand on the bell's side (bells 3-4 hang on his left, 1-2 on his right), to
  // the child standing on that side (Teo and Ama at G_L, Pip and Nico at G_R). v4 passed bells 3-4 across his belly to the right
  // hand (forearm 10-14 cm in his coat, 128-133 s) because Ama and Nico stood on his right
  const beltPose = (i) => (C) => { const p = C.beltBell(i); const h = C.heading('santa', C.t) + (BELT[i] * PI) / 180; return { p, q: yawQ(h) }; };
  for (const [name, who, T] of BELL_ORDER) {
    const i = Number(name.slice(4)); const left = i > 2; const t0 = T - 0.75;
    P[name] = [[0, hidden], [t0, beltPose(i), 0.01], [T - 0.45, exchange('santa', who, T, 0.19, 0.07, [left ? 1 : -1, -1]), 0.45], [T + 0.42, bellCarry(who, T), 0.55]];
    grab('santa', left ? 'Left' : 'Right', name, 'knob', t0 - 0.6, t0, T + 0.4, T + 0.75);
    for (const [a, c, r, e] of [[T - 1.1, T, 156.85, 157.15], [163.15, 163.45, 173.65, 173.95], [181.9, 182.25, 1e9, 1e9]]) grab(who, 'Right', name, 'handle', a, c, r, e);
  }
  return { P, G, meet, held };
}

/** strikes on the sung words: a quick swing that settles */
const RINGS = [136.0, 138.0, 140.02, 142.12, 143.1, 145.16, 147.22, 150.32, 163.42, 164.86, 173.17, 174.56, 177.35, 180.13];
export const ringAt = (t, lag) => RINGS.reduce((v, s) => { const u = t - s - lag + 0.06; return u > 0 && u < 0.9 ? v + sin(u * 2 * PI * 3.3) * exp(-u * 4) : v; }, 0);
const LAG = { teo: 0, pip: 0.05, ama: 0.09, nico: 0.03 };
const ringUp = (t) => RINGS.reduce((v, s) => max(v, span(t, s - 0.55, s + 0.95, 0.4)), 0);
/** T: when this child took it. v5: T+0.5 to T+1.1 the bell is shown, lifted to the chin line a little forward (register 8) */
function bellCarry(who, T = -10) {
  const f = (C, t) => {
    const A = C.actor(who); const h = C.heading(who, t); const c = C.chest(who); const up = ringUp(t); const show = span(t, T + 0.5, T + 1.1, 0.22);
    const p = V(-A.shoulderX - 0.07, 0, A.belly + 0.11 + 0.04 * show).applyAxisAngle(V(0, 1, 0), h).add(c);
    p.y = c.y + (A.shoulderY - A.spine2Y) - 0.2 + max(0.11 * up, 0.15 * show);
    const swing = ringAt(t, LAG[who]) * 0.05;
    p.addScaledVector(V(cos(h), 0, -sin(h)), swing);
    C.bell?.(who, t, p); // the dance says where the bell hand goes
    // never further than the arm: the handle stays where a palm can be
    const sh = C.bone(who, 'RightArm'); const d = p.clone().add(V(0, 0.108, 0)).sub(sh); const most = A.arm * 0.98;
    if (d.length() > most) p.add(d.setLength(most).add(sh).sub(p.clone().add(V(0, 0.108, 0))));
    return { p, q: yawQ(h, ringAt(t, LAG[who]) * 0.5, swing * 4) };
  };
  f.carry = who; return f;
}
