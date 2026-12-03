// The direction of "Little by Little, Watch It Glow!": where everyone is, what they hold, where they look and what the
// camera shows, in song seconds. Intention: everyone has a part, even the smallest; the room's glow grows little by little.
import { TREE, TABLE, CRADLE, treePoint, sofaPoint, SOFA } from './Glow5Set.js';

const { PI, sin, cos, min, max, abs, atan2 } = Math;
const clamp01 = (x) => min(1, max(0, x));
const ease = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));

export function story(DATA) {
  const V3 = (x, y, z) => ({ x, y, z });
  const L = (n) => DATA.lines[n - 1]; // lyric line by its number
  const W = (n, word, k = 0) => { const w = L(n).words.filter((x) => x.w === word)[k]; return w?.start ?? L(n).start; };

  // ---------- hand gestures (side-neutral: +x is outward) ----------
  const REST = null;
  const chest = { sh: [-0.1, -0.45, 0.58], palm: [-1, 0.1, 0.1] };
  const lap = { sh: [-0.04, -0.72, 0.5], palm: [-0.2, -1, 0.1] };
  const open = { sh: [0.22, -0.3, 0.72], palm: [-0.5, 0.7, 0.4], curl: 0.08 };
  const cheer = { sh: [0.2, 0.42, 0.58], palm: [0, 0.1, 1], curl: 0.05 };
  const nearFace = { sh: [-0.04, 0.04, 0.55], palm: [-0.8, 0, 0.3], curl: 0.12 };
  const behindEar = { sh: [0.12, 0.28, 0.18], curl: 0.15 };
  const twinkle = (t, side) => ({ sh: [0.14 + 0.025 * sin(t * 2.5), -0.08 + 0.045 * sin(t * 2.5 + (side > 0 ? 0 : PI)), 0.68], palm: [0, 0.1, 1], curl: 0.1 });
  const rise = (a, b) => (t) => { const k = ramp(t, a, b); return { sh: [-0.14 + 0.42 * k * k, -0.7 + 1.05 * k, 0.58 + 0.08 * k], palm: [0, 0.1, 1], curl: 0.08 }; };
  /** Claps that meet palm to palm exactly on each time in `at`: hands open comfortably, swing in, touch (fingers give
   *  a little), and part. The baby's is smaller, softer and not quite square. */
  const CA = [0, 0.55, 0.83, 0.4]; // clap: finger direction (x, up, forward) and how far the elbows go out
  const clap = (at, z = 0.19, soft = false) => (t, side) => { let best = 9, k = 0; at.forEach((x, i) => { const d = t - x - (soft ? 0.07 * (i % 2 ? 1 : -0.4) : 0); if (abs(d) < abs(best)) { best = d; k = i; } });
    const o = best < 0 ? ease(-best / 0.34) : ease(best / 0.26); const touch = max(0, 1 - abs(best) / 0.07);
    const gap = soft ? 0.009 + 0.085 * o : 0.0065 + 0.15 * o; const skew = 0;
    return { clap: true, local: [gap, (soft ? 0.455 : 0.53) + skew + 0.008 * o, z - 0.012 * o], palm: [-1, 0, 0], aim: [CA[0], CA[1], CA[2]], curl: 0.02 + 0.06 * touch, pole: [CA[3], -0.75, -0.1] }; };
  const beatClap = (a, b, soft = false) => { const at = []; for (let x = a; x <= b; x += 0.627 * (soft ? 1.15 : 1)) at.push(x); return clap(at, soft ? 0.2 : 0.215, soft); };
  const pointAt = (spec, reach = 0.93) => ({ toward: spec, reach, curl: 0.35 });
  const wave = (t) => ({ sh: [0.2 + 0.09 * sin(t * 4.2), 0.3, 0.66], palm: [0, 0.1, 1], curl: 0.05 });
  const world = (x, y, z) => [x, y, z];

  // ---------- the cast ----------
  const cast = {
    daddy: { asset: 'Glow Daddy', height: 1.7, seed: 1.3, at: [3.3, 0.2], ry: -1.7, swayAmp: 0.025 },
    mommy: { asset: 'Glow Mommy', height: 1.56, seed: 2.9, at: [-0.15, -1.3], ry: 0.5, swayAmp: 0.04 },
    girl: { asset: 'Glow Girl', height: 1.02, seed: 4.1, at: [-0.55, 0.2], ry: 0.9, swayAmp: 0.075 },
    boy: { asset: 'Glow Boy', height: 0.94, seed: 5.7, at: [0.05, 0.55], ry: 1.0, swayAmp: 0.055 },
    baby: { asset: 'Glow Baby', height: 0.68, seed: 7.2, at: [0, 0], ry: 0 },
  };
  for (const c of Object.values(cast)) Object.assign(c, { moves: [], hands: { l: [], r: [] }, looks: [], moods: [], modes: [], bounce: [] });
  const move = (who, t0, t1, to, ry) => cast[who].moves.push({ t0, t1, to, ry });
  const hands = (who, t, l, r = l, d = 0.55) => { cast[who].hands.l.push({ t, d, g: l }); cast[who].hands.r.push({ t, d, g: r }); };
  const look = (who, t, at, d = 0.55) => cast[who].looks.push({ t, d, at });
  const mood = (who, t, m) => cast[who].moods.push({ t, m });
  const mode = (who, t, m, d = 0.9) => cast[who].modes.push({ t, d, mode: m });
  const ADULT = ['daddy', 'mommy'], KIDS = ['girl', 'boy'], FAMILY = [...ADULT, ...KIDS];
  const all = (names, f) => names.forEach(f);
  const head = (who) => ({ head: who });
  const TREEMID = [TREE.x, 1.0, TREE.z], TOP = [TREE.x, TREE.H + 0.08, TREE.z], CAM = { cam: true };
  const POSTURE = { stand: {}, tiptoe: {}, crouch: { drop: 0.1, lean: 0.42 }, pick: { drop: 0.15, lean: 0.52 }, bend: { drop: 0.04, lean: 0.2 }, kneel: { drop: 0.25, lean: 0.14 }, sofa: { drop: 0, lean: -0.09 } };
  for (const c of Object.values(cast)) c.posture = POSTURE;

  all([...FAMILY, 'baby'], (n) => { mode(n, 0, 'stand'); hands(n, 0, REST); mood(n, 0, 'smile'); });
  look('daddy', 0, TREEMID); look('mommy', 0, head('daddy')); look('girl', 0, head('daddy')); look('boy', 0, head('daddy')); look('baby', 0, head('daddy'));

  // ---------- the tree: carried in, stood up, branches spread ----------
  const arrive = [0.6, 6.6], from = [2.55, 0.05]; const LEAN = 0.105; // it settles with a 6 degree lean at about 9.8 s, then the girl and Daddy stand it straight
  const tree = (t) => { const k = ramp(t, ...arrive); const lift = ramp(t, 0.1, 0.6) * (1 - ramp(t, 6.7, 7.6)); const y = 0.07 * lift;
    const w = W(2, 'spread'); return { x: from[0] + (TREE.x - from[0]) * k, y, z: from[1] + (TREE.z - from[1]) * k, lean: lift * 0.035 * sin(t * 2.6) + 0.02 * sin(max(0, t - 7.6) * 9) * max(0, 1 - (t - 7.6) / 0.9) * (t > 7.6 ? 1 : 0) + LEAN * ramp(t, 9.3, 9.9) * (1 - ramp(t, 13.0, W(1, 'straight') + 0.25)), spread: 0.74 + 0.1 * ramp(t, w, w + 0.7) + 0.16 * ramp(t, w + 0.7, w + 2.0) }; };
  const trunk = (dz, y) => (t) => { const p = tree(t); return world(p.x + 0.1 - y * sin(p.lean), y + p.y, p.z + dz); };

  // INTRO: Daddy brings the tree in and stands it up
  move('daddy', arrive[0], arrive[1], [1.8, -1.15], -1.55);
  cast.daddy.hands.l = [{ t: 0, d: 0, g: trunk(0.1, 1.12) }]; cast.daddy.hands.r = [{ t: 0, d: 0, g: trunk(-0.1, 0.86) }];
  all(KIDS, (n, i) => { look(n, 1.1, TREEMID); mood(n, 1.5, 'wonder'); cast[n].bounce.push([2.6 + i * 0.3, 4.8 + i * 0.3], [8.6 + i * 0.2, 10.8 + i * 0.2]); mood(n, 4 + i * 0.6, 'smile'); });
  hands('girl', 3.4, pointAt(TREEMID), REST); hands('girl', 5.4, chest);
  hands('boy', 4.4, chest); hands('boy', 6.2, REST);
  look('mommy', 4.4, TREEMID); look('baby', 1.6, TREEMID); mood('baby', 2, 'wonder'); mood('baby', 5, 'smile');
  mode('daddy', 6.5, 'bend'); mode('daddy', 7.8, 'stand');
  hands('daddy', 7.9, REST); look('daddy', 8.2, head('girl')); move('daddy', 8.0, 9.7, [2.15, -0.7], -0.55);
  all(KIDS, (n) => { hands(n, 8.5, beatClap(8.9, 11.2)); hands(n, 11.5, REST); look(n, 8.4, CAM, 0.4); mood(n, 8.7, 'joy'); look(n, 11.5, TREEMID); });
  move('girl', 7.7, 8.6, [-0.55, 0.22], 0.35); move('boy', 7.7, 8.6, [0.05, 0.5], 0.12);
  look('daddy', 10.4, head('baby'));

  // VERSE 1
  const s1 = L(1).start;
  const sT = W(1, 'straight'), tallT = W(1, 'tall'); const pP = treePoint(-0.65, 0.58, 0.01); const pushA = [pP.x, pP.y, pP.z]; // the girl's palm on the trunk (left of the tree, seen from the room)
  move('girl', 9.3, 11.3, [0.8, -0.66], 2.4); hands('girl', 11.6, pointAt(TREEMID, 0.95), REST, 0.5); hands('girl', sT - 0.6, { at: pushA, palm: [0, 0, 1], curl: 0.2 }, REST, 0.5);
  hands('girl', tallT - 0.15, REST, pointAt(TOP, 0.95), 0.4); hands('girl', tallT + 1.0, REST, REST, 0.6); mode('girl', tallT - 0.35, 'tiptoe', 0.3); mode('girl', tallT + 0.7, 'stand', 0.4);
  move('daddy', 10.6, 11.6, [1.7, -1.15], -1.55); hands('daddy', 11.5, trunk(0.1, 1.05), REST, 0.5); // 3 Dec: one steadying hand (two arms in front read as an X) look('daddy', 11.3, TREEMID); look('daddy', sT, head('girl')); hands('daddy', sT + 0.6, REST, REST, 0.6); move('daddy', sT + 0.8, sT + 1.6, [2.15, -0.7], -0.55);
  mood('girl', 12.2, 'smile'); mood('daddy', sT + 0.4, 'joy');
  move('mommy', L(1).start + 0.4, L(2).start - 0.1, [0.28, -0.72], 2.1);
  const pt = (a, y, out = 0) => { const p = treePoint(a, y, out); return [p.x, p.y, p.z]; };
  const spreadHand = (a0, a1, y) => (t) => { const k = ramp(t, W(2, 'spread') - 0.1, W(2, 'spread') + 1.9); return pt(a0 + (a1 - a0) * k, y + 0.04 * sin(t * 7), -0.06 + 0.1 * k); };
  hands('mommy', L(2).start - 0.3, spreadHand(-0.95, -1.4, 0.9), spreadHand(-0.75, -0.45, 0.98)); // 3 Dec: hands were crossed (her left hand went to her right side)
  mode('mommy', L(2).start - 0.3, 'bend'); look('mommy', L(2).start, pt(-0.8, 1.0)); look('mommy', W(2, 'one'), CAM);
  hands('mommy', L(2).end, REST); mode('mommy', L(2).end, 'stand'); move('mommy', L(2).end - 0.9, L(3).start + 0.8, [-0.55, -1.05], 0.65);
  look('daddy', L(2).start, head('mommy')); look('girl', L(2).start, head('mommy')); look('boy', L(2).start + 0.3, TREEMID);
  // L3: both toddlers hang red bows (ornament tasks below); L4: Mommy turns to the cradle
  look('mommy', L(4).start - 0.2, head('baby')); hands('mommy', L(4).start, open, REST); hands('mommy', L(4).end - 0.2, REST);
  look('daddy', L(3).start, head('girl')); look('baby', L(3).start, head('girl')); look('baby', L(4).start, CAM); mood('baby', L(4).start, 'wonder'); mood('baby', W(4, 'cradle'), 'joy'); mood('baby', L(4).end, 'smile');
  hands('baby', 0, lap); hands('baby', 4.0, chest); hands('baby', 5.5, lap); hands('baby', W(4, 'peeks'), nearFace); hands('baby', W(4, 'bed') + 0.2, wave, lap); hands('baby', L(4).end + 0.2, lap);

  // ---------- the chorus (same copyable actions every time) ----------
  const chorus = (n0, who) => {
    const a = L(n0), b = L(n0 + 1), c = L(n0 + 2), d = L(n0 + 3);
    all(who, (n, i) => {
      const late = i * 0.07; mood(n, a.start, 'smile'); look(n, a.start - 0.2, CAM);
      const dad = { sh: [0.22, -0.4, 0.56], palm: [-0.35, 0.85, 0.35], curl: 0.06 }; const shine = n === 'daddy' ? dad : twinkle; look(n, c.start - 0.15, CAM, 0.4);
      hands(n, a.start - 0.3 + late, shine);
      hands(n, b.start - 0.15 + late, rise(W(n0 + 1, 'watch') - 1.3 + late, W(n0 + 1, 'glow') + 0.45 + late), undefined, 0.4);
      hands(n, c.start - 0.2, clap([W(n0 + 2, 'clap'), W(n0 + 2, 'hands'), W(n0 + 2, 'one'), W(n0 + 2, 'two'), W(n0 + 2, 'three')]), undefined, 0.4);
      hands(n, d.start - 0.1 + late, shine); hands(n, W(n0 + 3, 'christmas') - 0.1 + late, n === 'daddy' ? dad : pointAt(TOP, 0.9), n === 'daddy' ? dad : open); hands(n, d.end + 0.1, REST);
      look(n, W(n0 + 3, 'christmas') - 0.2 + late, TREEMID); look(n, d.end - 0.1, CAM);
      mood(n, W(n0 + 3, 'tree'), 'joy'); mood(n, d.end, 'smile');
      if (n === 'girl' || n === 'boy') cast[n].bounce.push([a.start, b.end, 0.022], [d.start, d.end, 0.022]);
    });
  };
  const circle = (t0, dur) => { move('mommy', t0, t0 + dur, [-0.75, -0.55], 0.4); move('girl', t0 + 0.1, t0 + dur + 0.1, [-0.2, 0.15], 0.15); move('boy', t0 + 0.2, t0 + dur, [0.55, 0.3], -0.1); move('daddy', t0, t0 + dur + 0.2, [1.95, -0.05], -0.45); };
  circle(L(5).start - 1.6, 1.5);
  move('daddy', L(8).end + 0.1, L(8).end + 1.8, [2.65, -0.65], -0.75); move('mommy', L(8).end + 0.1, L(8).end + 1.6, [-0.62, -0.95], 0.75);
  chorus(5, FAMILY);
  look('baby', L(5).start, head('girl')); look('baby', L(6).start, head('mommy')); hands('baby', L(7).start - 0.2, clap([W(7, 'clap'), W(7, 'hands'), W(7, 'one'), W(7, 'two'), W(7, 'three')], 0.21, true)); hands('baby', L(7).end + 0.3, lap); look('baby', L(8).start, TREEMID); cast.baby.moods.push({ t: L(7).start, m: 'joy' }, { t: L(8).end, m: 'smile' });

  // ---------- ornaments: hung by hand, they stay for the rest of the film ----------
  const HOME = { girl: [[-0.78, -0.05], 0.8], boy: [[2.05, 0.12], -0.75], mommy: [[-0.62, -0.95], 0.75], daddy: [[2.6, -0.7], -0.75] };
  const ornaments = [];
  const O = (id, kind, who, a, y, take, show, hang, extra = {}) => ornaments.push({ id, kind, who, hand: who === 'girl' || who === 'mommy' ? 'r' : 'l', a, y, take, show, hang, ...extra });
  O('bowA', 'redBow', 'girl', -0.5, 0.5, 16.5, W(3, 'hang') + 0.2, L(3).end - 0.35);
  O('bowB', 'redBow', 'boy', 0.72, 0.52, 16.2, W(3, 'bows') + 0.1, L(3).end - 0.05);
  O('gold1', 'goldBell', 'girl', -0.36, 0.64, 32.1, W(9, 'golden') + 0.1, W(9, 'ding', 2) + 0.25, { showY: 0.04, travel: 0.55, rings: [W(9, 'ding'), W(9, 'ding', 1), W(9, 'ding', 2) + 0.35] });
  O('silver1', 'silverBell', 'boy', 0.46, 0.5, 34.3, W(10, 'silver') + 0.1, W(10, 'ring', 1) + 0.25, { showY: 0.04, travel: 0.55, rings: [W(10, 'ring'), W(10, 'ring', 1), W(10, 'ring', 2) + 0.4] });
  O('gold2', 'goldBell', 'mommy', -0.22, 1.32, 36.6, L(11).start, W(11, 'high') + 0.4, { travel: 0.6, side: -0.3, d: 0.3 });
  O('silver2', 'silverBell', 'boy', 0.42, 0.37, 38.7, L(11).start + 0.9, W(11, 'low') + 0.25, { travel: 0.6, side: 0.4 });
  O('ball1', 'redBall', 'girl', -0.82, 0.64, L(13).start - 0.45, L(13).start + 0.4, L(13).end - 0.15, { scale: 1.2, showY: 0.04 });
  O('bow1', 'blueBow', 'boy', 0.14, 0.5, 44.5, L(14).start + 0.15, L(14).end - 0.25, { scale: 1.25, showY: 0.04 });
  O('cane1', 'candyCane', 'mommy', -0.78, 1.08, 46.9, L(15).start + 0.15, L(15).end - 0.25, { scale: 1.15 });
  O('flake1', 'snowflake', 'girl', -0.25, 0.64, 49.4, L(16).start + 0.1, L(16).end - 0.55, { scale: 1.25, side: -0.3 });

  const place = (o) => { // where to stand to hang it: facing the tree, the working shoulder in line with the branch
    const adult = o.who === 'mommy' || o.who === 'daddy'; const sa = max(-1.3, min(1.3, o.a + (o.side ?? { girl: -0.65, mommy: -0.85, boy: 0.65, daddy: 0.85 }[o.who])));
    const s = treePoint(o.a, o.y, o.out ?? { boy: 0.115, girl: 0.1 }[o.who] ?? 0.075); const d = o.d ?? (adult ? 0.4 : 0.24); const ox = sin(sa), oz = cos(sa); const face = atan2(-ox, -oz); const ry = face - atan2(sin(face), cos(face)) * 0.3; const half = adult ? 0.17 : 0.1; const sh = o.hand === 'r' ? 1 : -1;
    return { to: [s.x + ox * d + cos(ry) * half * sh, max(TREE.z + 0.34, s.z + oz * d - sin(ry) * half * sh)], ry };
  };
  // each picks from their own side of the basket
  // standing spots close to the basket's edge, and where each decoration waits: on its owner's own side
  const side = { girl: [-0.99, 0.12], mommy: [-0.3, -0.95], boy: [0.87, 0.5], daddy: [0.98, -0.2] };
  const pickOf = (o) => { const [dx, dz] = side[o.who]; const n = ornaments.filter((x) => x.who === o.who).findIndex((x) => x.id === o.id); const lat = [-0.055, 0.055, 0, -0.03, 0.03][n % 5]; return V3(TABLE.x + dx * 0.17 - dz * lat, TABLE.top + 0.115, TABLE.z + dz * 0.17 + dx * lat); };
  const standAt = (o) => { const [dx, dz] = side[o.who]; const adult = o.who === 'mommy' || o.who === 'daddy'; const ry = atan2(-dx, -dz); const half = (adult ? 0.15 : 0.09) * (o.hand === 'r' ? 1 : -1); const p = pickOf(o); const d = adult ? 0.19 : 0.27;
    return [[p.x + dx * d + cos(ry) * half, p.z + dz * d - sin(ry) * half], ry]; };
  // a walk that would pass through the little table goes round it (the way points, in order)
  const roundTable = (a, b, R, depth = 0) => { const dx = b[0] - a[0], dz = b[1] - a[1]; const k = clamp01(((TABLE.x - a[0]) * dx + (TABLE.z - a[1]) * dz) / max(1e-6, dx * dx + dz * dz)); const q = [a[0] + dx * k - TABLE.x, a[1] + dz * k - TABLE.z]; const d = Math.hypot(...q);
    if (d >= R - 0.015 || depth > 2 || k < 0.06 || k > 0.94) return [b];
    const n = d > 0.02 ? [q[0] / d, q[1] / d] : [-dz / Math.hypot(dx, dz), dx / Math.hypot(dx, dz)]; const via = [TABLE.x + n[0] * (R + 0.07), TABLE.z + n[1] * (R + 0.07)];
    return [...roundTable(a, via, R, depth + 1), ...roundTable(via, b, R, depth + 1)]; };
  const walk = (who, t0, t1, from, to, ry) => { const pts = roundTable(from, to, who === 'mommy' || who === 'daddy' ? 0.42 : 0.4); const all_ = [from, ...pts]; const len = pts.map((p, i) => Math.hypot(p[0] - all_[i][0], p[1] - all_[i][1])); const total = len.reduce((x, y) => x + y, 0) || 1; let t = t0; pts.forEach((p, i) => { const e = t + (t1 - t0) * len[i] / total; move(who, t, e, p, ry); t = e; }); };
  const pathLength = (who, from, to) => { const pts = [from, ...roundTable(from, to, who === 'mommy' || who === 'daddy' ? 0.42 : 0.4)]; return pts.slice(1).reduce((x, p, i) => x + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0); };
  for (const who of Object.keys(HOME)) {
    const mine = ornaments.filter((o) => o.who === who).sort((a, b) => a.take - b.take);
    mine.forEach((o, i) => {
      const prev = mine[i - 1]; const p = place(o);
      const [at_, ry_] = standAt(o); const chained = prev && prev.hang + 3 > o.take; const from = chained ? place(prev).to : HOME[who][0]; const speed = who === 'mommy' || who === 'daddy' ? 0.7 : 0.5;
      const via = who === 'daddy' ? [1.55, 0.14] : null; const need = (via ? pathLength(who, from, via) + pathLength(who, via, at_) : pathLength(who, from, at_)) / speed + 0.7;
      const t0 = max(o.take - max(1.8, need), prev ? prev.hang + 0.35 : 0);
      if (via) { const mid = t0 + (o.take - 0.12 - t0) * 0.55; walk(who, t0, mid, from, via, ry_); walk(who, mid, o.take - 0.12, via, at_, ry_); } else walk(who, t0, o.take - 0.12, from, at_, ry_);
      walk(who, o.take + 0.14, o.show + 0.45, at_, p.to, p.ry);
      const next = mine[i + 1];
      if (!next || next.take - 1.8 > o.hang + 2.8) { if (who === 'girl') { walk(who, o.hang + 0.6, o.hang + 1.8, p.to, [0.42, 0.22], -0.6); walk(who, o.hang + 1.8, o.hang + 3.2, [0.42, 0.22], HOME[who][0], HOME[who][1]); } else walk(who, o.hang + 0.8, o.hang + 2.8, p.to, HOME[who][0], HOME[who][1]); }
      const low = o.y < (who === 'mommy' || who === 'daddy' ? 1.0 : 0.5);
      mode(who, o.take - 0.55, who === 'girl' || who === 'boy' ? 'bend' : 'pick', 0.5); mode(who, o.take + 0.25, 'stand', 0.5);
      if (low) { mode(who, o.hang - 0.65, 'crouch', 0.55); mode(who, o.hang + 0.55, 'stand', 0.55); }
      hands(who, o.take - 0.5, REST); mood(who, o.show, 'smile'); mood(who, o.hang + 0.1, 'joy'); mood(who, o.hang + 1.2, 'smile');
      look(who, o.hang + 0.35, head(who === 'mommy' ? 'girl' : who === 'daddy' ? 'boy' : 'mommy'));
    });
  }
  const tap = (id, rings, back) => (t) => { let d = 0.07; for (const r of rings) d = Math.min(d, 0.07 * ease(abs(t - r) / 0.14)); return { toward: { orn: id, off: [0, 0.02 + d, 0], back }, reach: 1, curl: 0.5 }; };
  for (const [id, who, hnd] of [['gold1', 'girl', 'l'], ['silver1', 'boy', 'r']]) { const o = ornaments.find((x) => x.id === id); const a = o.rings[0] - 0.45, b = o.rings.at(-1) + 0.5; const g = tap(id, o.rings, who === 'girl' ? 0.025 : 0);
    cast[who].hands[hnd].push({ t: a, d: 0.35, g }, { t: b, d: 0.5, g: null }); }
  // listening to the bells: a hand to the ear
  all(FAMILY, (n, i) => { hands(n, L(12).start + 0.1 + i * 0.1, n === 'girl' || n === 'boy' ? behindEar : REST, undefined, 0.4); hands(n, L(12).end - 0.1, REST); mood(n, L(12).start + 0.4, 'joy'); mood(n, L(12).end, 'smile'); });
  look('baby', L(9).start, { orn: 'gold1' }); mood('baby', L(9).start, 'wonder'); look('baby', L(10).start, { orn: 'silver1' }); mood('baby', W(10, 'ring'), 'joy');
  look('baby', L(11).start, { orn: 'gold2' }); look('baby', W(11, 'low') - 0.4, { orn: 'silver2' }); mood('baby', L(12).start, 'joy'); hands('baby', L(12).start, beatClap(L(12).start + 0.3, L(12).end, true)); hands('baby', L(12).end + 0.2, lap);
  look('baby', L(13).start, { orn: 'ball1' }); mood('baby', L(13).start, 'wonder'); look('baby', L(14).start, { orn: 'bow1' }); mood('baby', L(14).start + 0.8, 'smile'); look('baby', L(15).start, { orn: 'cane1' }); look('baby', L(16).start, { orn: 'flake1' }); mood('baby', L(16).start, 'wonder'); mood('baby', L(16).end, 'smile');
  look('mommy', L(9).start - 0.3, head('girl')); look('daddy', L(10).start, head('boy'));
  all(FAMILY, (n) => { look(n, L(17).start - 0.15, TREEMID); });

  circle(L(17).start - 0.35, 1.6);
  chorus(17, FAMILY);
  hands('baby', L(19).start - 0.2, clap([W(19, 'clap'), W(19, 'hands'), W(19, 'one'), W(19, 'two'), W(19, 'three')], 0.21, true)); hands('baby', L(19).end + 0.3, lap); mood('baby', L(17).start, 'joy'); mood('baby', L(20).end, 'smile'); look('baby', L(17).start, head('mommy')); look('baby', L(20).start, TREEMID);

  // ---------- the lights ----------
  const switchAt = W(21, 'on') + 0.05;
  const c0 = L(20).end - 0.5;
  // E8: Daddy holds the remote at his chest, offers it, the girl takes it (both palms on it for a moment) and presses "on" herself
  const dl = [0.15, 0.66, 0.25]; const gl = [0.04, 0.7, 0.24]; const HF = [1.02, 0.74, 0.34]; // Daddy's hold and the girl's hold (character-height units, x inward), the hand-over point (world)
  const offerT = c0 + 1.1, handT = c0 + 2.0, GP = [0.95, 0.02]; const SW = [1.0, 0.02, -0.2]; // 3 Dec: no hand-over; a small floor switch beside the tree, the girl kneels and presses it
  const holdD = { local: dl, palm: [0, 1, 0], curl: 0.42 }, holdG = { local: gl, palm: [0, 1, 0], curl: 0.45 }, pressG = { local: [-gl[0], gl[1] + 0.045, gl[2] + 0.005], palm: [-0.3, 0.6, 0.7], curl: 0.55 };
  move('daddy', c0 - 0.5, c0 + 0.9, [2.1, 0.15], -0.7); move('girl', c0 - 1.3, c0 + 1.1, GP, 3.04); mode('girl', switchAt - 1.5, 'kneel', 0.6); mode('girl', switchAt + 0.9, 'stand', 0.6);
  look('daddy', c0, head('girl')); mood('daddy', c0, 'smile'); look('daddy', switchAt - 0.4, TREEMID); mood('daddy', switchAt + 0.2, 'joy');
  hands('daddy', c0 + 0.3, REST, REST, 0.6);
  hands('girl', c0 + 0.9, chest, REST, 0.4); look('girl', c0 + 0.5, head('daddy')); look('girl', switchAt - 1.6, { remote: true }, 0.6);
  hands('girl', switchAt - 1.2, REST, { at: [SW[0], 0.08, SW[2]], palm: [0, -1, 0], curl: 0.5 }, 0.7); hands('girl', switchAt - 0.12, REST, { at: [SW[0], 0.035, SW[2]], palm: [0, -1, 0], curl: 0.6 }, 0.15); hands('girl', switchAt + 0.2, REST, { at: [SW[0], 0.09, SW[2]], palm: [0, -1, 0], curl: 0.5 }, 0.3); hands('girl', switchAt + 0.9, chest, REST, 0.8); look('girl', switchAt - 0.5, TREEMID, 0.6); mood('girl', switchAt - 0.3, 'focus'); mood('girl', switchAt + 0.2, 'joy');
  const remote = { from: c0 - 1.4, to: switchAt + 2.2, press: switchAt, offerT, handT, dl, gl, HF, sw: SW, swRy: 3.04 };
  move('boy', c0 + 0.2, c0 + 1.8, [0.1, 0.62], 2.2); move('daddy', switchAt + 0.4, switchAt + 1.6, [2.25, 0.5], -0.6); move('mommy', c0, c0 + 1.6, [-0.78, -0.75], 0.75);
  all(KIDS, (n) => { if (n === 'boy') { look(n, c0 + 1, TREEMID); hands(n, c0 + 2.2, chest); } mood(n, switchAt + 0.2, 'wonder'); mood(n, L(22).start, 'smile'); });
  look('mommy', c0 + 1, head('daddy')); look('mommy', switchAt + 0.1, TREEMID); hands('mommy', switchAt + 0.1, chest); mood('mommy', switchAt + 0.2, 'joy'); mood('mommy', switchAt + 1.5, 'smile');
  look('baby', c0 + 1, head('daddy')); mood('baby', switchAt - 1, 'smile'); look('baby', switchAt, TREEMID); mood('baby', switchAt + 0.1, 'wonder');
  const countWords = [W(22, 'one'), W(22, 'two'), W(22, 'three')]; const countEnd = L(24).start;
  const rowPoint = (i) => pt(-0.6 + 0.52 * i, 0.83, 0.09);
  countWords.forEach((t, i) => { hands('girl', t - 0.25, pointAt(rowPoint(i), 0.9), REST, 0.28); look('girl', t - 0.3, rowPoint(i), 0.28); hands('boy', t - 0.2, REST, pointAt(rowPoint(i), 0.9), 0.28); look('boy', t - 0.25, rowPoint(i), 0.28); });
  const colourWords = [W(23, 'red'), W(23, 'yellow'), W(23, 'green'), W(23, 'blue')];
  hands('girl', L(23).start - 0.1, pointAt(pt(-0.9, 1.1)), REST); hands('girl', colourWords[2] - 0.2, REST, pointAt(pt(-0.35, 0.65))); hands('boy', colourWords[1] - 0.2, pointAt(pt(0.7, 1.15)), REST); hands('boy', colourWords[3] - 0.2, REST, pointAt(pt(0.2, 0.6)));
  all(KIDS, (n) => { look(n, L(23).start, CAM); look(n, L(23).start + 1.2, TREEMID); hands(n, L(23).end + 0.2, REST); mood(n, L(23).start, 'joy'); mood(n, L(23).end, 'smile'); });
  // baby: Ooh! Ahh! then claps and giggles
  const l24 = L(24); look('baby', l24.start - 0.3, CAM); mood('baby', l24.start - 0.3, 'wonder'); hands('baby', l24.start - 0.2, nearFace); hands('baby', l24.start + 0.7, open);
  mood('baby', W(25, 'claps') - 0.2, 'joy'); hands('baby', L(25).start - 0.15, clap([0.15, 0.62, 1.09, 1.56].map((x) => L(25).start + x), 0.2, true), undefined, 0.25); hands('baby', L(26).start - 0.02, lap); mood('baby', L(26).start, 'smile'); look('baby', L(26).start - 0.5, TREEMID);
  all(FAMILY, (n, i) => { look(n, l24.start + 0.1 + i * 0.12, head('baby')); mood(n, W(25, 'baby') + i * 0.1, 'joy'); mood(n, L(26).start - 0.4, 'smile'); });
  hands('mommy', L(25).start - 0.1, open, chest); hands('mommy', L(25).end + 0.3, REST);
  const giggles = [[W(25, 'giggles'), W(25, 'giggles') + 1.5], [L(26).start - 1.8, L(26).start - 0.8], [L(34).start + 1.4, L(34).start + 2.6], [L(42).end + 0.2, L(42).end + 1.2]];
  const babble = (who, t) => { if (who !== 'baby') return 0; for (const [a, b] of giggles) if (t > a && t < b) { const k = abs(sin((t - a) * 11)); return { open: 0.2 + 0.35 * k, wide: 1.15, round: 0, teeth: 0.2 }; } return 0; };

  // ---------- something is missing ----------
  move('mommy', L(26).start - 0.8, L(26).start + 0.6, [-0.5, -0.9], 0.75);
  hands('mommy', L(26).start, open, pointAt(TREEMID, 0.85)); look('mommy', L(26).start, TREEMID); look('mommy', W(26, 'dont'), CAM); look('mommy', W(27, 'somethings'), TOP);
  hands('mommy', W(27, 'missing') - 0.2, pointAt(TOP), REST); hands('mommy', W(27, 'tree') + 0.1, REST, nearFace); mood('mommy', L(27).start, 'wonder'); mood('mommy', L(28).start + 0.5, 'joy');
  move('girl', L(26).start - 0.5, L(26).start + 0.8, [-0.52, 0.08], 0.85); move('boy', L(26).start - 0.4, L(26).start + 1, [0.85, 0.28], 0.35); move('daddy', L(26).start - 0.5, L(26).start + 0.9, [1.95, -0.2], -0.8);
  all(KIDS, (n, i) => { look(n, L(27).start + 0.3 + i * 0.2, TOP); mood(n, L(27).start + 0.5, 'wonder'); look(n, L(28).start - 0.15, CAM); mood(n, L(28).start + 0.1, 'joy'); cast[n].bounce.push([W(28, 'we') - 0.1, L(28).end + 0.4, 0.035]); });
  hands('girl', W(28, 'golden') - 0.3, pointAt([TABLE.x, 0.55, TABLE.z]), cheer); hands('boy', W(28, 'golden') - 0.2, cheer, pointAt([TABLE.x, 0.55, TABLE.z]));
  all(KIDS, (n) => { hands(n, W(28, 'we') - 0.1, beatClap(W(28, 'we'), L(29).start + 0.2)); hands(n, L(29).start + 0.5, REST); look(n, W(28, 'we'), [TABLE.x, 0.6, TABLE.z]); });
  look('daddy', L(26).start, TREEMID); look('daddy', L(27).start + 0.6, TOP); look('daddy', L(28).start, head('girl'));
  look('baby', L(27).start, TOP); look('baby', L(28).start, head('girl'));
  // Mommy finds the star in the basket and lifts it out
  move('mommy', L(28).start - 0.9, L(28).start + 0.7, [-0.12, -0.34], 1.35); mode('mommy', L(28).start + 0.5, 'crouch'); mode('mommy', W(28, 'star') + 0.9, 'stand');
  const under = { at: [TABLE.x - 0.02, TABLE.top + 0.03, TABLE.z], palm: [0, 1, 0.15], curl: 0.3, aim: [-0.2, -0.35, 1] };
  const present = { sh: [-0.12, -0.3, 0.76], palm: [-0.1, 1, 0.1], curl: 0.34, aim: [-0.15, 0.25, 1] };
  look('mommy', L(28).start - 0.2, [TABLE.x, 0.4, TABLE.z]); mood('mommy', L(28).start - 0.2, 'wonder');
  hands('mommy', L(28).start + 0.35, REST, under, 0.7); hands('mommy', W(28, 'star') + 0.5, { sh: [-0.28, -0.5, 0.62], palm: [0, 1, 0], curl: 0.25 }, present, 1.1);
  look('mommy', L(28).start + 0.4, { star: 0 }, 1.2);
  // Daddy notices the baby
  look('daddy', L(29).start - 0.9, head('baby')); mood('daddy', L(29).start - 0.6, 'joy');
  look('baby', L(29).start - 0.4, head('daddy')); mood('baby', L(29).start, 'wonder'); mood('baby', L(29).start + 1.2, 'joy');

  // ---------- the baby's moment ----------
  const CR = CRADLE.ry; const cradleSeat = [CRADLE.x - sin(CR) * 0.075, CRADLE.seat + 0.012, CRADLE.z - cos(CR) * 0.075];
  const kneelAt = L(28).end - 0.55;
  move('daddy', L(27).start + 0.3, kneelAt - 0.05, [-1.08, -0.02], -1.5); mode('daddy', kneelAt, 'kneel', 0.6);
  const reachT = kneelAt + 0.55; const liftT = L(29).start + 0.55; const upT = liftT + 1.55;
  hands('baby', kneelAt, open, undefined, 0.7); cast.baby.leans = [[kneelAt, liftT + 0.6]];
  hands('daddy', reachT - 0.4, { baby: 'right' }, { baby: 'left' }, 0.8);
  mode('daddy', liftT, 'stand', 1.5); look('baby', kneelAt - 0.6, head('daddy')); mood('baby', kneelAt, 'laugh'); mood('baby', liftT, 'joy'); mood('daddy', kneelAt - 0.4, 'smile');
  hands('daddy', upT - 0.7, { baby: 'under' }, { baby: 'left' }, 0.6);
  move('daddy', upT + 0.1, upT + 1.4, [-0.72, 0.14], -0.15);
  look('daddy', reachT, head('baby')); hands('baby', liftT + 0.2, { toward: head('daddy'), reach: 0.6 }, chest, 0.7); look('baby', liftT, head('daddy'));
  // the baby's seat: cradle → hug → carried → up to the top of the tree → down → Daddy's knee
  const seat = [
    { t: 0, w: cradleSeat, ry: CR },
    { t: liftT, d: 1.5, rel: [-0.02, 0.98, 0.34], ry: 0.7, feet: 'dangle' },
    { t: upT, d: 0.9, rel: [-0.1, 0.96, 0.31], ry: 0.55, feet: 'dangle' },
  ];
  cast.baby.seat = seat;
  mood('daddy', liftT, 'joy'); mood('daddy', L(30).start, 'smile');
  // Mommy brings the star across; Daddy takes it and gives it to the baby
  const give = L(30).start;
  // Mommy comes to the baby's side; Daddy keeps both hands under and around the baby the whole time
  move('mommy', upT - 1.3, upT + 0.7, [-0.28, 0.58], -1.75); look('mommy', upT - 0.5, head('baby'));
  hands('mommy', upT - 0.2, { sh: [-0.25, -0.42, 0.62], palm: [0, 1, 0], curl: 0.2 }, present, 0.8);
  hands('mommy', give + 0.2, { sh: [-0.2, -0.38, 0.7], palm: [0, 1, 0], curl: 0.2 }, { toward: { star: 0, off: [0, -0.16, 0] }, reach: 0.97, palm: [0, 1, 0.1], curl: 0.62 }, 0.7);
  hands('mommy', give + 2.7, chest, chest, 0.8); mood('mommy', give + 2.4, 'proud');
  const held = [0.03, 0.05, 0.09];
  hands('baby', give + 1.0, { star: 1 }, { star: -1 }, 1.0); // reaching as it arrives, holding before Mommy lets go
  look('baby', give - 0.8, { star: 0 }); mood('baby', give - 0.3, 'wonder'); mood('baby', W(30, 'care'), 'joy');
  look('daddy', give, { star: 0 }); look('daddy', W(30, 'care'), head('baby'));
  all(KIDS, (n, i) => { move(n, L(29).start + 1.4 + i * 0.3, L(29).start + 3.4 + i * 0.3, i ? [0.05, 0.7] : [-0.5, -0.72], i ? -1.9 : -1.6); look(n, L(29).start + 2.6, head('baby')); mood(n, give, 'smile'); hands(n, W(30, 'star'), chest, undefined, 0.8); });

  // carry to the tree and rise to the top
  const go = L(31).start + 0.1; const there = go + 4.4;
  move('daddy', go, there, [0.6, -1.02], 1.46);
  move('girl', go - 0.4, go + 0.9, [-0.5, -0.72], 1.8); // 3 Dec: she looked away from the tree while Daddy carried the baby to it
  hands('daddy', go - 0.3, { baby: 'sideL', aim: [-0.04, -0.3, 0.95], curl: 0.3 }, { baby: 'sideR', aim: [-0.04, -0.3, 0.95], curl: 0.3 }, 0.7); // both hands around the baby's waist the whole carry
  seat.push({ t: go, d: 1.0, rel: [-0.04, 1.02, 0.34], ry: -0.25, feet: 'dangle' });
  const topSeat = [TREE.x - 0.215, 1.38, TREE.z + 0.075];
  const rise1 = there - 0.2; const placeStart = L(32).start + 0.3; const placedAt = W(32, 'top') + 0.7;
  seat.push({ t: rise1, d: placeStart - rise1 - 0.4, rel: [0.0, 1.24, 0.4], ry: -0.65, feet: 'dangle' });
  seat.push({ t: placeStart - 0.35, d: placedAt - placeStart - 0.35, w: topSeat, ry: 0.78, feet: 'dangle' });
  move('daddy', placeStart - 0.6, placeStart + 1.1, [0.68, -1.0], 1.52);
  look('daddy', go, TREEMID); look('daddy', rise1, head('baby')); look('daddy', placeStart + 0.8, { star: 0 }); look('daddy', placedAt + 0.5, head('baby'));
  mood('daddy', go, 'smile'); mood('daddy', placedAt + 0.4, 'joy');
  look('baby', rise1, TOP); mood('baby', rise1, 'wonder'); look('baby', placeStart, { star: 0 });
  move('mommy', go - 1.2, go + 0.8, [-1.3, 0.45], 1.9); move('mommy', go + 4.0, go + 5.5, [-0.6, -0.5], 1.9); move('girl', go + 3.3, go + 4.9, [0.0, 0.18], 2.5); move('boy', go + 0.7, go + 3.8, [1.8, -0.02], -2.35);
  all(['mommy', ...KIDS], (n, i) => { look(n, go + 1, head('baby')); look(n, placeStart + 0.5 + i * 0.1, { star: 0 }); mood(n, placeStart, 'wonder'); hands(n, rise1, chest, undefined, 0.8); });
  look('mommy', L(32).start, CAM); look('mommy', W(32, 'star'), { star: 0 });
  { const c0_ = L(31).start, c1_ = rise1 + 0.6; const conduct = (t, side) => { const k = ramp(t, c0_, c1_); return { sh: [0.26, -0.22 + 0.72 * k + 0.05 * sin(t * 5 + side), 0.6], palm: [0, 0.3, 1], curl: 0.08 }; }; hands('girl', c0_ - 0.2, conduct, conduct, 0.5); look('girl', c0_, head('daddy'), 0.6); mood('girl', c0_, 'joy'); }
  // the star goes from the baby's hands onto the very top
  const FINAL = [TREE.x, TREE.H + 0.085, TREE.z];
  const star = [
    { t: 0, hide: true },
    { t: L(28).start + 1.15, d: 0.01, w: [TABLE.x - 0.02, TABLE.top + 0.1, TABLE.z] },
    { t: W(28, 'star') + 0.45, d: 0.3, palm: ['mommy', 'r'] }, // only once the hand is under it
    { t: give + 0.7, d: 1.5, baby: held, ry: 0.55 },
    { t: go + 0.2, d: 0.9, baby: [0.03, 0.05, 0.1], ry: 0.45 },
    { t: rise1, d: 1.6, baby: [0.05, 0.1, 0.11], ry: 0.4 },
    { t: placeStart + 0.15, d: placedAt - placeStart - 0.15, w: FINAL, ry: 0.35, arc: 0.07 },
  ];
  // baby lets go, realises, rejoices
  const yay = L(33).start;
  hands('baby', placedAt + 0.35, nearFace, undefined, 0.5); look('baby', placedAt + 0.2, TOP); mood('baby', placedAt + 0.1, 'wonder');
  mood('baby', yay - 0.1, 'joy'); look('baby', yay - 0.1, CAM, 0.4); hands('baby', yay - 0.15, cheer, undefined, 0.35);
  hands('baby', yay + 1.2, beatClap(yay + 1.6, yay + 6.0, true), undefined, 0.4); look('baby', yay + 1.7, head('mommy')); look('baby', yay + 3.6, { star: 0 }); look('baby', yay + 5.2, head('daddy'));
  seat.push({ t: yay - 0.35, d: 1.4, rel: [0.0, 1.27, 0.37], ry: -0.75, feet: 'dangle' });
  cast.baby.kicks = [[2.0, 3.6], [W(10, 'ring'), W(10, 'ring') + 1.4], [L(12).start, L(12).end], [W(25, 'claps'), L(25).end + 1.5], [L(29).start + 1, L(29).start + 3], [yay - 0.1, yay + 3.5], [W(37, 'smiles'), W(37, 'knee') + 1], [L(41).start, L(41).end]];
  hands('daddy', yay + 0.9, { baby: 'left' }, { baby: 'under' });
  // celebration
  all(['mommy', ...KIDS], (n, i) => { mood(n, yay - 0.1 + i * 0.12, 'joy'); hands(n, yay + i * 0.15, cheer, undefined, 0.45); hands(n, L(34).start - 0.1 + i * 0.1, n === 'mommy' ? chest : pointAt(TOP), n === 'mommy' ? chest : cheer, 0.6); look(n, L(34).start - 0.2, { star: 0 }); look(n, L(34).start + 2.4, head('baby')); });
  all(KIDS, (n, i) => cast[n].bounce.push([yay, L(34).end - 1, 0.045 - i * 0.008]));
  hands('mommy', L(34).end - 2.8, beatClap(L(34).end - 2.5, L(34).end - 0.2)); mood('daddy', L(34).start, 'joy');
  const p0 = L(33).start + 0.5;
  mood('daddy', yay + 0.4, 'proud'); look('daddy', p0 + 0.6, head('baby')); mood('daddy', p0 + 3.5, 'laugh'); mood('daddy', p0 + 5.6, 'proud');
  mood('baby', p0 + 1.0, 'laugh'); look('baby', p0 + 1.0, head('girl')); mood('baby', p0 + 2.9, 'wonder'); look('baby', p0 + 2.9, { star: 0 }); mood('baby', p0 + 5.0, 'laugh'); look('baby', p0 + 5.0, head('mommy')); look('baby', p0 + 7.4, head('daddy')); mood('baby', p0 + 7.4, 'smile');
  mood('girl', p0 + 0.4, 'laugh'); look('girl', p0 + 3.0, head('baby')); mood('girl', p0 + 3.2, 'proud'); mood('girl', p0 + 6.0, 'laugh');
  mood('boy', p0 + 1.4, 'wonder'); look('boy', p0 + 1.4, { star: 0 }); look('boy', p0 + 4.2, head('baby')); mood('boy', p0 + 4.4, 'laugh'); mood('boy', p0 + 7.2, 'smile');
  mood('mommy', p0 + 2.2, 'proud'); look('mommy', p0 + 6.4, { star: 0 }); mood('mommy', p0 + 6.4, 'wonder'); mood('mommy', p0 + 8.2, 'smile'); look('mommy', p0 + 8.2, head('daddy'));
  const hug = L(34).start + 2.6;
  seat.push({ t: hug - 0.6, d: 1.6, rel: [-0.07, 1.0, 0.3], ry: -0.35, feet: 'dangle' });
  move('daddy', hug, hug + 2.0, [0.02, -0.55], -0.05); look('daddy', hug, head('baby'));
  move('mommy', hug + 0.2, hug + 2.2, [-0.5, -0.4], 0.75); look('mommy', hug + 0.5, head('baby')); hands('mommy', hug + 2.2, chest, { toward: { baby: 'toes' }, reach: 0.85 }, 0.8);
  move('girl', hug + 0.4, hug + 2.4, [-0.35, 0.28], 2.6); move('boy', hug + 0.5, hug + 2.9, [0.5, 0.0], -1.7);
  hands('girl', hug + 0.6, beatClap(hug + 1.1, hug + 3.4)); hands('girl', hug + 3.9, chest); hands('boy', hug + 0.9, wave, REST); hands('boy', hug + 2.8, { sh: [-0.1, 0.05, 0.55], palm: [-0.8, 0, 0.4] }); hands('boy', hug + 4.6, REST); all(KIDS, (n) => look(n, hug + 1, head('baby')));
  look('baby', hug, head('mommy')); look('baby', hug + 2.5, CAM);

  // ---------- a happy family on the sofa ----------
  const sit = L(35).start - 0.2;
  const along = { girl: -1.02, mommy: -0.45, daddy: 0.24, boy: 0.95 };
  const seatOf = (n) => ({ p: sofaPoint(along[n], n === 'girl' || n === 'boy' ? 0.5 : 0.4), ry: SOFA.ry + (n === 'girl' ? 0.1 : n === 'boy' ? -0.12 : 0) });
  hands('mommy', sit - 0.2, REST, REST, 0.7); look('mommy', sit - 0.2, CAM);
  const walkTo = (n, t0, t1) => { const p = sofaPoint(along[n], 0.78); move(n, t0, t1, [p.x, p.z], SOFA.ry); };
  walkTo('daddy', sit - 1.4, L(36).start - 0.1); walkTo('mommy', sit + 0.7, L(36).start + 0.5); walkTo('girl', sit - 0.4, L(36).start + 0.2); move('boy', sit - 1.6, sit - 0.25, [0.85, 0.45], -1.2); walkTo('boy', sit - 0.2, L(36).start + 0.9);
  mode('daddy', L(36).start, 'sofa', 1.3); mode('mommy', L(36).start + 0.7, 'sofa', 1.2); mode('girl', L(36).start + 0.5, 'sofa', 1.1); mode('boy', L(36).start + 1.1, 'sofa', 1.1);
  seat.push({ t: L(36).start, d: 1.35, rel: [-0.1, 0.55, 0.33], ry: 0.05 });
  hands('daddy', L(36).start + 1.4, { baby: 'sideL', aim: [-0.04, -0.3, 0.95], curl: 0.3 }, { baby: 'sideR', aim: [-0.04, -0.3, 0.95], curl: 0.3 }, 0.7);
  all(['mommy', ...KIDS], (n, i) => { hands(n, L(36).start + 1.8 + i * 0.1, lap, undefined, 0.7); look(n, L(36).start + 1.2 + i * 0.2, TREEMID); });
  look('daddy', L(36).start + 1.5, TREEMID); const knees = { sh: [0.2, -0.62, 0.7], palm: [-0.1, -1, 0.1], curl: 0.15 }; hands('baby', L(36).start, knees); look('baby', L(36).start + 1, TREEMID); mood('baby', L(36).start, 'smile');
  look('baby', L(37).start, CAM); mood('baby', W(37, 'smiles') - 0.1, 'joy'); all(FAMILY, (n, i) => { look(n, L(37).start + i * 0.15, head('baby')); mood(n, W(37, 'smiles') + i * 0.1, 'joy'); mood(n, L(38).start, 'smile'); });
  hands('girl', L(37).start, pointAt(head('baby'), 0.55), lap);
  hands('girl', L(38).start - 0.1, open, lap); hands('boy', L(38).start, lap, open); hands('mommy', L(38).start, chest, open); all(FAMILY, (n) => look(n, L(38).start - 0.1, CAM)); look('baby', L(38).start, CAM);
  // final chorus, seated: the same four actions
  const F = ['mommy', ...KIDS, 'baby'];
  F.forEach((n, i) => { const late = i * 0.07; look(n, L(39).start - 0.1, CAM); mood(n, L(39).start, n === 'baby' ? 'smile' : 'joy'); // 3 Dec: the baby's gentle smile in shots 40-41
    hands(n, L(39).start - 0.3 + late, n === 'baby' ? wave : twinkle); hands(n, L(40).start - 0.15 + late, rise(W(40, 'watch') - 1.3 + late, W(40, 'glow') + 0.45 + late), undefined, 0.4);
    hands(n, L(41).start - 0.2, clap([W(41, 'clap'), W(41, 'hands'), W(41, 'one'), W(41, 'two'), W(41, 'three')], n === 'baby' ? 0.21 : 0.19, n === 'baby'), undefined, 0.4);
    hands(n, L(42).start - 0.1 + late, n === 'baby' ? open : twinkle); hands(n, W(42, 'christmas') - 0.1 + late, pointAt(TOP, 0.9), open); hands(n, L(42).end - 1.0 + late, lap, undefined, 0.9);
    look(n, W(42, 'christmas') + late, TREEMID); mood(n, L(42).end - 1, 'smile'); });
  look('daddy', L(39).start, CAM); mood('daddy', L(39).start, 'joy'); look('daddy', W(42, 'christmas'), TREEMID); mood('daddy', L(42).end, 'smile');
  // the breath before the last line
  const q = L(42).end + 0.1;
  look('baby', q, { star: 0 }); look('daddy', q + 0.2, head('baby')); look('mommy', q + 0.35, head('daddy')); look('girl', q + 0.25, head('baby')); look('boy', q + 0.5, { star: 0 });
  mood('daddy', q, 'proud'); mood('baby', q + 0.3, 'laugh'); mood('girl', q + 0.5, 'laugh'); mood('boy', q + 0.7, 'wonder');
  all(FAMILY, (n, i) => { look(n, L(43).start - 0.4 + i * 0.1, CAM); mood(n, L(43).start, 'joy'); mood(n, L(43).end + 0.8, 'smile'); look(n, L(43).end + 1.4 + i * 0.25, TREEMID); });
  all(['mommy', ...KIDS], (n, i) => { hands(n, L(43).start - 0.2 + i * 0.08, rise(W(43, 'watch') - 1.3, W(43, 'glow') + 0.6), undefined, 0.5); hands(n, L(43).end + 1.0, lap, undefined, 1.0); });
  look('baby', L(43).start, CAM); look('baby', L(43).end + 1.5, { star: 0 }); hands('baby', L(43).end + 2.0, wave, knees); hands('baby', L(43).end + 4.4, knees);
  mood('baby', L(43).end + 3, 'joy'); mood('baby', L(43).end + 5, 'smile');

  for (const o of ornaments) { mood(o.who, o.take - 0.2, 'curious'); mood(o.who, o.show + 0.5, 'focus'); mood(o.who, o.hang + 0.15, o.who === 'girl' || o.who === 'boy' ? 'laugh' : 'proud'); }
  // the girl sings these lines (the song, not the lyric sheet): she turns to us as she does, then back to the action
  for (const n of [1, 12, 16, 21, 31, 36]) { const l = L(n); look('girl', l.start - 0.15, CAM, 0.4); mood('girl', l.start, 'smile'); look('girl', l.end + 0.1, n === 31 ? { star: 0 } : n === 21 ? head('daddy') : TREEMID, 0.6); }

  for (const c of Object.values(cast)) for (const k of c.looks) if (k.t > 0) k.d = max(k.d ?? 0.55, 0.95);

  // every channel in time order (entries were added by topic, not by time)
  for (const c of Object.values(cast)) { for (const k of [c.hands.l, c.hands.r, c.looks, c.moods, c.modes, c.moves]) k.sort((a, b) => (a.t ?? a.t0) - (b.t ?? b.t0)); if (c.seat) c.seat.sort((a, b) => a.t - b.t); }
  for (const c of Object.values(cast)) for (const k of [c.hands.l, c.hands.r]) for (const x of k) if (x.g === undefined) x.g = null;

  return {
    remote, carryEnd: 8.0, cast, ornaments, tree, seatOf, babble, star, placedAt, switchAt, countWords, countEnd, colourWords,
    pickOf, slotOf: (o) => treePoint(o.a, o.y, o.out ?? { boy: 0.115, girl: 0.1 }[o.who] ?? 0.075),
    jingles: [W(12, 'jingle')],
    bellNotes: [
      ...[0, 1, 2].map((i) => ({ i, t: W(9, 'ding', i), orn: 'gold1' })), ...[0, 1, 2].map((i) => ({ i, t: W(10, 'ring', i), orn: 'silver1', silver: true })),
      { i: 0, t: W(12, 'jingle'), orn: 'gold2' }, { i: 1, t: W(12, 'jingle') + 0.25, orn: 'silver2', silver: true }, { i: 2, t: W(12, 'jingle') + 0.5, orn: 'gold1' },
    ],
    marks: { s1, kneelAt, liftT, upT, give, go, rise1, placeStart, placedAt, yay, hug, sit },
  };
}
