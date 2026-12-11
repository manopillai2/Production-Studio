// EP 51 "The Twelve Days of Christmas": MEASURED stage clearance gate (characters, animals, props vs the world and each other).
// Runs the REAL module probes (TwelveWorld/Animals/Crowd/Cast via client/twelve.html) every 0.1 s over the whole song in headless Chrome and measures:
//   (a) body capsules (hips-to-head torso, head sphere, thighs, shins, feet, arms, hands) inside solid obstacle volumes (cottage, fence, gate arch, signs, lane posts,
//       pear tree, coop, dovecote, bird table, ring stand, bales, barn, silo, stools, pails, cows, deck/field/banner poles, band shell, star arch, toboggan, pond rim, snowmen)
//   (b) actor vs actor body overlaps (people and non-flying animals), declared contacts excluded (hug window, hand-holds, partridge on Nana's hat, maid hand at her udder)
//   (c) legs/thighs/torso against seats: stools, toboggan, cows (class "seat-and-cow")
//   (d) hands behind the shoulder plane by more than 3% of the figure height (kids, Nana, pipers, drummers, maids, ladies, lords)
//   (e) held props: fife and drum sticks, distance from the prop segment to the holding hand (> 3 cm = floating)
//   plus: feet below the terrain, people standing in the pond water.
// usage:  node tools/checks/twelve-clearance.mjs [--serve 5251 | --url http://localhost:5251] [--step 0.1] [--from 0] [--to 305] [--out projects/ep51-twelve-days/v2] [--tag v1] [--baseline]
//   --serve <port> starts `npx vite --port <port>` in client/ for the run and stops it afterwards (only the process it started).
// Writes <out>/CLEARANCE-<tag>.json, CLEARANCE-<tag>.txt and (with --baseline) CLEARANCE-BASELINE-<tag>.md. Exit code 1 on FAIL, 2 on tool error.
// Optional tools/checks/twelve-clearance-exempt.json: [[who|"*", object|"*", t0, t1, "why", class?], ...] for documented intentional contacts.
// The stage is not modified. No git, no live server (5175), no client/dist builds.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const { CHROME, GL_ARGS } = await import(pathToFileURL(path.join(ROOT, 'tools/browser-path.mjs')).href);
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes('--' + k);
const SERVE = arg('serve', ''); const BASE = (SERVE ? `http://localhost:${SERVE}` : arg('url', 'http://localhost:5251')).replace(/\/$/, '');
const STEP = Number(arg('step', '0.1')); const T0 = Number(arg('from', '0')); const T1 = Number(arg('to', '305'));
const MODS = arg('mods', 'world,animals,crowd,cast'); // v2: --mods world2,village2,animals2,crowd2,cast2 (or stage2); the position data then comes from TwelveData2.js
const DATA = MODS.split(',').some((m) => m.endsWith('2')) ? '/src/engine/TwelveData2.js' : '/src/engine/TwelveData.js';
const OUT = path.resolve(ROOT, arg('out', 'projects/ep51-twelve-days/v2')); const TAG = arg('tag', 'run');
const EXEMPT = (() => { const f = path.join(HERE, 'twelve-clearance-exempt.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []; })();

// ============================================================================ runs inside the page (no Node scope)
async function pageMain(cfg) {
  const D = await import(cfg.data || '/src/engine/TwelveData.js'); const V2 = !!cfg.v2;
  const scene = window.__scenes.find((s) => s.children.length > 3) || window.__scenes[0];
  const { hypot, max, min, abs, PI, atan2, cos, sin, ceil, floor } = Math;
  const r4 = (x) => Math.round(x * 10000) / 10000;
  const gY = D.groundY;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const len = (a) => hypot(a[0], a[1], a[2]); const nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  function segDist(p1, q1, p2, q2) { // closest distance between segments (Ericson)
    const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2); const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r); let s, t;
    if (a < 1e-9 && e < 1e-9) return len(r);
    if (a < 1e-9) { s = 0; t = min(1, max(0, f / e)); }
    else { const c = dot(d1, r); if (e < 1e-9) { t = 0; s = min(1, max(0, -c / a)); } else { const b = dot(d1, d2); const den = a * e - b * b; s = den > 1e-9 ? min(1, max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = min(1, max(0, -c / a)); } else if (t > 1) { t = 1; s = min(1, max(0, (b - c) / a)); } } }
    return len(sub(add(p1, mul(d1, s)), add(p2, mul(d2, t))));
  }
  const pSeg = (p, a, b) => segDist(p, p, a, b);
  const toW = (m, p) => { const e = m.elements; return [e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]]; };
  const bpos = (b) => { const e = b.matrixWorld.elements; return [e[12], e[13], e[14]]; };
  const pct = (arr, q) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); return s[min(s.length - 1, floor(q * s.length))]; };

  // ------------------------------------------------------------------ obstacle volumes (world space, metres). Sizes read from TwelveWorld.js builders.
  const OB = []; // { name, cat, k:'box'|'cyl'|'cap'|'ell'|'shell', ..., soft, bs:[x,y,z,R] }
  let ADD = true; const OBpush = OB.push.bind(OB); OB.push = (...a) => (ADD ? OBpush(...a) : OB.length); // v2: the v1 scenery lists are switched off (ADD=false) and rebuilt from TwelveData2.SOLIDS
  const rotY = (yaw, lx, lz) => [lx * cos(yaw) + lz * sin(yaw), -lx * sin(yaw) + lz * cos(yaw)]; // three.js rotation.y: local -> world xz
  const box = (name, cat, cx, cy, cz, hx, hy, hz, yaw = 0, soft = 0) => OB.push({ name, cat, k: 'box', c: [cx, cy, cz], h: [hx, hy, hz], yaw, soft, bs: [cx, cy, cz, hypot(hx, hy, hz)] });
  const boxL = (name, cat, ox, oy, oz, oyaw, lx, ly, lz, hx, hy, hz, yawL = 0, soft = 0) => { const [wx, wz] = rotY(oyaw, lx, lz); box(name, cat, ox + wx, oy + ly, oz + wz, hx, hy, hz, oyaw + yawL, soft); };
  const cyl = (name, cat, x, z, r, y0, y1, soft = 0) => OB.push({ name, cat, k: 'cyl', c: [x, 0, z], r, y0, y1, soft, bs: [x, (y0 + y1) / 2, z, hypot(r, (y1 - y0) / 2)] });
  const cap = (name, cat, a, b, r, soft = 0) => OB.push({ name, cat, k: 'cap', a, b, r, soft, bs: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, len(sub(b, a)) / 2 + r] });
  const ell = (name, cat, c, ax, soft = 0, ymin = -9) => OB.push({ name, cat, k: 'ell', c, ax, soft, ymin, bs: [c[0], c[1], c[2], max(ax[0], ax[1], ax[2]) + 0.05] });
  const post = (name, cat, x, z, r, h, soft = 0) => { const y = gY(x, z); cyl(name, cat, x, z, r, y - 0.1, y + h, soft); };

  ADD = !V2;
  // cottage (5.5 x 2.5 x 6 + icing), at (-10.5, 11)
  { const y = gY(-10.5, 11); box('cottage', 'building', -10.5, y + 1.25, 11, 2.8, 1.25, 3.05, 0, 0.0); box('cottage roof (eave band)', 'building', -10.5, y + 2.6, 11, 2.9, 0.2, 3.1, 0, 0.0); }
  // pear tree: trunk r .3 -> .1, canopy ellipsoid above y 1.95, two gift boxes
  { const x0 = -3.2, z0 = 9.6; const y = gY(x0, z0); cap('pear trunk', 'tree', [x0, y, z0], [x0, y + 2.8, z0], 0.24, 0.0); ell('pear canopy', 'tree', [x0, y + 2.6, z0], [1.75, 1.0, 1.75], 0.0, y + 1.95);
    box('gift box A', 'prop', x0 - 0.8, y + 0.13, z0 + 0.6, 0.17, 0.13, 0.15, 0.4); box('gift box B', 'prop', x0 + 0.55, y + 0.1, z0 + 0.95, 0.14, 0.1, 0.14, -0.3); }
  // fence: ellipse centre (0.5,10) rx 8.5 rz 6.5, phi 150..400 deg, minus the cottage footprint and the 1.02 m gate gap; thin wall 0.75 m high
  if (!V2) { const F = D.PLACES.fence; const fp = (phi) => [F.cx + F.rx * cos(phi), F.cz + F.rz * sin(phi)]; const inCot = (x, z) => x < -7.2 && x > -14 && z > 7.4 && z < 14.6; const nearGate = (x, z) => hypot(x - 3.8, z - 4.0) < 1.02;
    const PH0 = 150 * PI / 180, PH1 = 400 * PI / 180; const N = 360; let prev = null;
    for (let i = 0; i <= N; i++) { const phi = PH0 + (PH1 - PH0) * i / N; const p = fp(phi); if (prev) { const mx = (p[0] + prev[0]) / 2, mz = (p[1] + prev[1]) / 2; if (!inCot(mx, mz) && !nearGate(mx, mz)) { const l = hypot(p[0] - prev[0], p[1] - prev[1]); const yaw = atan2(p[0] - prev[0], p[1] - prev[1]); const y = gY(mx, mz); box('fence', 'fence', mx, y + 0.38, mz, 0.045, 0.38, l / 2 + 0.01, yaw, 0.0); } } prev = p; }
    // gate arch: candy posts at +-0.95 along the arch axis (heading -ang), arch ring r .95 about y 1.3
    const ang = atan2(0.306, 0.952); const ux = cos(ang), uz = sin(ang); const gy = gY(3.8, 4.0);
    for (const sx of [-1, 1]) cap('gate post', 'fence', [3.8 + sx * 0.95 * ux, gy, 4.0 + sx * 0.95 * uz], [3.8 + sx * 0.95 * ux, gy + 1.3, 4.0 + sx * 0.95 * uz], 0.075, 0);
    for (let i = 0; i < 12; i++) { const a0 = PI * i / 12, a1 = PI * (i + 1) / 12; const P = (a) => [3.8 + cos(a) * 0.95 * ux, gy + 1.3 + sin(a) * 0.95, 4.0 + cos(a) * 0.95 * uz]; cap('gate arch', 'fence', P(a0), P(a1), 0.075, 0); }
  }
  // signs (post r .042 to .68, board 0.8 x 0.88 x 0.06 at y .65..1.53, lantern to 1.8)
  { const faceDir = (n) => { const sg = D.SIGNS[n - 1]; const k = D.K[n <= 2 ? 0 : Math.min(n, 11)]; let dx = k[0] - sg.p[0], dz = k[2] - sg.p[2]; const l = hypot(dx, dz) || 1; dx /= l; dz /= l; dz += 0.75; const l2 = hypot(dx, dz) || 1; return atan2(dx / l2, dz / l2); };
    for (const sg of D.SIGNS) { const x = sg.p[0], z = sg.p[2], y = gY(x, z); const yaw = faceDir(sg.n); const nm = 'sign ' + sg.n;
      cap(nm + ' post', 'sign', [x, y, z], [x, y + 0.68, z], 0.05, 0); box(nm + ' board', 'sign', x, y + 1.09, z, 0.4, 0.44, 0.04, yaw, 0); cap(nm + ' lantern', 'sign', [x, y + 1.53, z], [x, y + 1.8, z], 0.085, 0); } }
  // lane posts (candy canes with lanterns): same placement loop as buildLane(), copied (laneSamples is not exported)
  if (!V2) { const pts = [[-7.75, 11.6], [-6.2, 12.25], ...D.LANE.map((p) => [p[0], p[2]])]; const out = []; const push = (x, z) => out.push([x, z]); push(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], bb = pts[i], c = pts[i + 1]; const lab = hypot(a[0] - bb[0], a[1] - bb[1]), lbc = hypot(c[0] - bb[0], c[1] - bb[1]); const r = min(1.8, 0.42 * lab, 0.42 * lbc);
      const p1 = [bb[0] + (a[0] - bb[0]) / lab * r, bb[1] + (a[1] - bb[1]) / lab * r], p2 = [bb[0] + (c[0] - bb[0]) / lbc * r, bb[1] + (c[1] - bb[1]) / lbc * r];
      for (let k = 0; k <= 8; k++) { const u = k / 8; push((1 - u) * (1 - u) * p1[0] + 2 * u * (1 - u) * bb[0] + u * u * p2[0], (1 - u) * (1 - u) * p1[1] + 2 * u * (1 - u) * bb[1] + u * u * p2[1]); } }
    push(pts.at(-1)[0], pts.at(-1)[1]); const res = []; let acc = 0; const prev = out[0]; res.push({ x: prev[0], z: prev[1], s: 0 }); let carry = 0;
    for (let i = 1; i < out.length; i++) { const a = out[i - 1], bb = out[i]; const l = hypot(bb[0] - a[0], bb[1] - a[1]); let d = 0.3 - carry; while (d <= l) { const u = d / l; acc += 0.3; res.push({ x: a[0] + (bb[0] - a[0]) * u, z: a[1] + (bb[1] - a[1]) * u, s: acc }); d += 0.3; } carry = l - (d - 0.3); }
    for (let i = 0; i < res.length; i++) { const a = res[max(0, i - 1)], c = res[min(res.length - 1, i + 1)]; const l = hypot(c.x - a.x, c.z - a.z) || 1; res[i].tx = (c.x - a.x) / l; res[i].tz = (c.z - a.z) / l; }
    let n = 0, placed = 0;
    for (let sd = 2.5; sd < res.at(-1).s - 1; sd += 5) { const i = min(res.length - 1, Math.round(sd / 0.3)); const p = res[i], pa = res[max(0, i - 6)], pc = res[min(res.length - 1, i + 6)];
      const cr = (p.x - pa.x) * (pc.z - p.z) - (p.z - pa.z) * (pc.x - p.x); const side = abs(cr) > 0.02 ? (cr > 0 ? -1 : 1) : (n % 2 ? 1 : -1); const x = p.x - p.tz * 1.45 * side * -1, z = p.z + p.tx * 1.45 * side * -1; n++;
      let ok = true; for (const k of Object.values(D.K)) if (hypot(x - k[0], z - k[2]) < 1.3) ok = false; for (const sg of D.SIGNS) if (hypot(x - sg.p[0], z - sg.p[2]) < 1.25) ok = false;
      if (hypot(x - 3.8, z - 4.0) < 1.9) ok = false; if (x > -1.6 && x < 3.2 && z > 0.8 && z < 2.5) ok = false; if (x < -6.4 && z > 10 && z < 14) ok = false; if (!ok) continue; placed++;
      const y = gY(x, z); cap('lane post ' + placed, 'lane-post', [x, y, z], [x, y + 1.15, z], 0.055, 0); } }
  // dovecote (post r .065, ledge 0.96 x 0.72 at y 1.445, house 0.7 x 0.55 x 0.45 + roof), at (0.2, 8.0)
  { const x = 0.2, z = 8.0, y = gY(x, 8.1); cap('dovecote post', 'building', [x, y, z + 0.1], [x, y + 1.45, z + 0.1], 0.065, 0); box('dovecote ledge', 'building', x, y + 1.445, z + 0.36, 0.48, 0.03, 0.36, 0, 0); box('dovecote house', 'building', x, y + 1.77, z, 0.36, 0.28, 0.23, 0, 0); box('dovecote roof', 'building', x, y + 2.1, z, 0.46, 0.1, 0.3, 0, 0); }
  // hen coop at (7.0, 11.4) yaw -90 deg: body 1.6 x .62 x 1.4 at y .22.., roof, nest box, hay bale
  { const x = 7.0, z = 11.4, y = gY(x, z), Y = -PI / 2;
    boxL('hen coop', 'building', x, y, z, Y, 0, 0.53, 0, 0.8, 0.31, 0.7, 0, 0); boxL('hen coop roof', 'building', x, y, z, Y, 0, 1.0, 0, 0.95, 0.2, 0.75, 0, 0);
    for (const [lx, lz] of [[-0.7, -0.6], [0.7, -0.6], [-0.7, 0.6], [0.7, 0.6]]) { const [wx, wz] = rotY(Y, lx, lz); cap('hen coop leg', 'building', [x + wx, y, z + wz], [x + wx, y + 0.24, z + wz], 0.065, 0); }
    boxL('hen nest box', 'building', x, y, z, Y, -1.05, 0.5, 0, 0.25, 0.17, 0.2, 0, 0); { const [wx, wz] = rotY(Y, 1.35, 0.9); cyl('hen hay bale', 'prop', x + wx, z + wz, 0.3, y, y + 0.5, 0); } }
  // bird table at (5.63, 6.57): pedestal, top 1.1 x .45 at y .73, roof posts, roof
  { const x = 5.63, z = 6.57, y = gY(x, z), Y = atan2(-0.6, 0.8); cap('bird table pedestal', 'building', [x, y, z], [x, y + 0.75, z], 0.07, 0); boxL('bird table top', 'building', x, y, z, Y, 0, 0.72, 0, 0.57, 0.03, 0.245, 0, 0);
    for (const sx of [-1, 1]) { const [wx, wz] = rotY(Y, sx * 0.5, -0.18); cap('bird table roof post', 'building', [x + wx, y + 0.75, z + wz], [x + wx, y + 1.6, z + wz], 0.03, 0); } boxL('bird table roof', 'building', x, y, z, Y, 0, 1.72, -0.18, 0.64, 0.05, 0.4, 0, 0); }
  // ring stand (royal blue): 2.4 x .31 x .56 on y .22, rails to .57; entry ramp is a walk-on
  { const y = 0.22; box('ring stand', 'building', 0.4, y + 0.17, 1.6, 1.23, 0.17, 0.31, 0, 0); for (const sz of [-1, 1]) cap('ring stand rail', 'building', [0.4 - 1.2, y + 0.36, 1.6 + sz * 0.14], [0.4 + 1.2, y + 0.36, 1.6 + sz * 0.14], 0.05, 0); }
  // straw bales behind the nests, banner posts
  for (let i = 0; i < 5; i++) { const x = -9.1 + i * 1.0 + (i % 2) * 0.05, z = -4.65; box('straw bale ' + (i + 1), 'prop', x, gY(x, z) + 0.18, z, 0.4, 0.18, 0.25, (i - 2) * 0.05, 0); }
  for (const x of [-9.7, -4.4]) post('nest banner post', 'prop', x, -4.65, 0.04, 1.2);
  // pond rim stones (ring at 1.18 x the pond radii, skipping the stream mouth); radius .22 (RNG sizes are not reproduced)
  { const P = D.POND; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI; if (cos(a) > 0.82 && abs(sin(a)) < 0.45) continue; const x = P.cx + cos(a) * P.rx * 1.18, z = P.cz + sin(a) * P.rz * 1.18; ell('pond rim stone ' + i, 'pond', [x, gY(x, z) + 0.05, z], [0.22, 0.18, 0.22], 0, -9); } }
  // barn at (-9.5,-20): gambrel profile, extrude z -2.25..2.25 around the centre; silo, bales
  { const y = gY(-9.5, -20); box('barn lower', 'building', -9.5, y + 1.05, -20, 4.5, 1.05, 2.25, 0, 0); box('barn gambrel', 'building', -9.5, y + 2.8, -20, 3.1, 0.75, 2.25, 0, 0); box('barn ridge', 'building', -9.5, y + 4.2, -20, 1.5, 0.6, 2.25, 0, 0); cyl('silo', 'building', -15.0, -20.3, 0.9, y, y + 4.0, 0);
    for (const [bx, by, bz] of [[5.35, 0.4, -0.2], [5.35, 0.4, 0.75], [5.35, 1.15, 0.28]]) box('barn hay bale', 'prop', -9.5 + bx, y + by, -20 + bz, 0.43, 0.4, 0.4, 0, 0); }
  ADD = true;
  // stools and pails at the cow marks
  D.MARKS[8].forEach((m, i) => { const st = m.stool, pl = m.pail; const sy = gY(st[0], st[2]); cyl('stool ' + (i + 1), 'stool', st[0], st[2], 0.17, sy, sy + 0.18, 0.04); const py = gY(pl[0], pl[2]); cyl('pail ' + (i + 1), 'prop', pl[0], pl[2], 0.125, py, py + 0.25, 0); });
  ADD = !V2;
  // dance deck poles (10 around (7.5,-21) R 4), field banner poles, band shell, star arch
  for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + 0.31; post('deck pole ' + (i + 1), 'prop', 7.5 + cos(a) * 4, -21 + sin(a) * 4, 0.07, 2.5); }
  for (const [x, z] of [[-14.4, -25.6], [-2.6, -25.6], [-14.4, -30.0], [-2.6, -30.0]]) post('field banner pole', 'prop', x, z, 0.07, 2.6);
  { const cx = 9.5, cy = 5.4, cz = -35.5, R = 4.8; OB.push({ name: 'band shell dome', cat: 'building', k: 'shell', c: [cx, cy, cz], R, th: 0.1, soft: 0, bs: [cx, cy, cz, R + 0.3] });
    for (const sx of [-1, 1]) { cyl('band shell pillar', 'building', cx + sx * R, cz, 0.14, cy, cy + 0.5, 0); post('music stand pole', 'prop', cx + sx * 4.6, cz + 1.4, 0.04, 1.8); } }
  { const y = gY(0, -38); for (const sx of [-1, 1]) cap('star arch post', 'building', [sx * 2.0, y, -38], [sx * 2.0, y + 2.1, -38], 0.14, 0);
    for (let i = 0; i < 16; i++) { const a0 = PI * i / 16, a1 = PI * (i + 1) / 16; cap('star arch ring', 'building', [cos(a0) * 2.0, y + 2.1 + sin(a0) * 2.0, -38], [cos(a1) * 2.0, y + 2.1 + sin(a1) * 2.0, -38], 0.13, 0); } }
  ADD = true;
  if (V2) for (const q of D.SOLIDS) { if (q.t0 !== undefined || /^(cow-|pond|v1-snowman|verge-snowman)/.test(q.id)) continue; const cat = /^(fence|gate|hedge)/.test(q.id) ? 'fence' : /^(candy|path-lantern)/.test(q.id) ? 'lane-post' : /^sign/.test(q.id) ? 'sign' : /^(cottage|barn|shop|house|coop|dovecote|band-shell|bird-table|ring)/.test(q.id) ? 'building' : 'prop';
    if (q.kind === 'cyl') cyl(q.id, cat, q.centre[0], q.centre[2], q.size[0], q.centre[1] - q.size[1] / 2, q.centre[1] + q.size[1] / 2, 0);
    else if (q.kind === 'box') box(q.id, cat, q.centre[0], q.centre[1], q.centre[2], q.size[0] / 2, q.size[1] / 2, q.size[2] / 2, q.yaw || 0, 0);
    else if (q.kind === 'ell') ell(q.id, cat, q.centre, [q.size[0], q.size[1] / 2, q.size[2]], 0, -9); }
  // snowmen (three balls r .5/.37/.29) and the candy canes along z 17
  for (const [x, z, sc] of (V2 ? [[15.0, -3.6, 1.15], [-12.4, -9.0, 0.95], [15.4, -12.6, 1.3], [-12.8, -35, 1.0], [14.8, 5.6, 0.8]] : [[-4.5, 15.5, 1], [12.6, -3.6, 1.15], [-12.4, -9.0, 0.95], [13.6, -13.5, 1.3]])) { const y = gY(x, z); ell('snowman base', 'snowman', [x, y + 0.46 * sc, z], [0.5 * sc, 0.47 * sc, 0.5 * sc], 0, -9); ell('snowman mid', 'snowman', [x, y + 1.12 * sc, z], [0.37 * sc, 0.35 * sc, 0.37 * sc], 0, -9); ell('snowman head', 'snowman', [x, y + 1.62 * sc, z], [0.29 * sc, 0.29 * sc, 0.29 * sc], 0, -9); }
  if (!V2) for (const x of [-3.2, -1.6, 0, 1.6, 3.0]) post('candy cane (garden road)', 'lane-post', x, 17, 0.05, 1.25);
  const STATIC_N = OB.length; // cows and the toboggan are added per frame
  const POND = D.POND;

  function sdf(o, p) { // signed distance from point p to obstacle o (negative inside); o.soft is subtracted by the caller
    switch (o.k) {
      case 'box': { const dx = p[0] - o.c[0], dz = p[2] - o.c[2]; const cs = cos(o.yaw), sn = sin(o.yaw); const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs, ly = p[1] - o.c[1];
        const qx = abs(lx) - o.h[0], qy = abs(ly) - o.h[1], qz = abs(lz) - o.h[2]; return hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0); }
      case 'cyl': { const q = hypot(p[0] - o.c[0], p[2] - o.c[2]) - o.r; const w = max(o.y0 - p[1], p[1] - o.y1); return hypot(max(q, 0), max(w, 0)) + min(max(q, w), 0); }
      case 'cap': return pSeg(p, o.a, o.b) - o.r;
      case 'ell': { if (p[1] < o.ymin) return 9; const x = (p[0] - o.c[0]) / o.ax[0], y = (p[1] - o.c[1]) / o.ax[1], z = (p[2] - o.c[2]) / o.ax[2]; const k0 = hypot(x, y, z); const k1 = hypot(x / o.ax[0], y / o.ax[1], z / o.ax[2]); return (k0 - 1) * k0 / (k1 || 1e-6); }
      case 'shell': { if (p[2] > o.c[2] + 0.2 || p[1] < o.c[1] - 0.1) return 9; return abs(hypot(p[0] - o.c[0], p[1] - o.c[1], p[2] - o.c[2]) - o.R) - o.th / 2; }
      default: return 9;
    }
  }

  // ------------------------------------------------------------------ rigs: skinned meshes -> bone/bind data
  const meshes = []; scene.traverse((o) => { if (o.isSkinnedMesh) meshes.push(o); });
  const rigs = { crowd: [], cast: [] };
  for (const m of meshes) { const names = m.skeleton.bones.map((b) => b.name); if (names.includes('pel')) rigs.crowd.push(m); else if (names.includes('hip')) rigs.cast.push(m); }
  scene.updateMatrixWorld(true);
  function bindData(mesh, crowd) {
    const sk = mesh.skeleton; const B = {}; sk.bones.forEach((b, i) => { B[b.name] = i; });
    const bm = mesh.bindMatrix; const bindPos = (name) => { const inv = sk.boneInverses[B[name]].clone().invert(); const e = inv.elements; return [e[12], e[13], e[14]]; };
    const pos = mesh.geometry.attributes.position, si = mesh.geometry.attributes.skinIndex, sw = mesh.geometry.attributes.skinWeight; const V = [];
    for (let v = 0; v < pos.count; v++) { let bi = si.getX(v), bw = sw.getX(v); if (sw.getY(v) > bw) { bi = si.getY(v); bw = sw.getY(v); } const p = toW(bm, [pos.getX(v), pos.getY(v), pos.getZ(v)]); V.push({ p, b: sk.bones[bi].name, bi }); }
    let y0 = 1e9, y1 = -1e9; for (const v of V) { y0 = min(y0, v.p[1]); y1 = max(y1, v.p[1]); }
    const H = y1 - y0; const hip = bindPos(crowd ? 'pel' : 'hip'); const head = bindPos('head'); const out = { B, H, sk, mesh };
    const torsoB = crowd ? ['pel', 'tor'] : ['hip', 'spine'];
    out.rTorso = max(0.04, pct(V.filter((v) => torsoB.includes(v.b)).map((v) => pSeg(v.p, hip, head)), 0.8));
    const hv = V.filter((v) => v.b === 'head' || v.b === 'hair'); let hc = [0, 0, 0]; for (const v of hv) hc = add(hc, v.p); hc = mul(hc, 1 / max(1, hv.length)); out.headLocal = toW(sk.boneInverses[B.head], hc); out.rHead = max(0.04, pct(hv.map((v) => len(sub(v.p, hc))), 0.9));
    for (const s of ['L', 'R']) {
      const sh = bindPos('sh' + s), el = bindPos('el' + s), th = bindPos('th' + s), kn = bindPos('kn' + s); const ankle = crowd ? add(kn, sub(kn, th)) : bindPos('ft' + s);
      out['rUA' + s] = max(0.02, pct(V.filter((v) => v.b === 'sh' + s).map((v) => pSeg(v.p, sh, el)), 0.7)); out['rFA' + s] = max(0.02, min(pct(V.filter((v) => v.b === 'el' + s).map((v) => pSeg(v.p, el, add(el, sub(el, sh)))), 0.7), 1.3 * out['rUA' + s])); // clamp: Nana's baton is bound to the elbow bone
      out['rTh' + s] = max(0.03, pct(V.filter((v) => v.b === 'th' + s).map((v) => pSeg(v.p, th, kn)), 0.7)); out['rSh' + s] = max(0.025, pct(V.filter((v) => v.b === 'kn' + s).map((v) => pSeg(v.p, kn, ankle)), 0.7));
    }
    // held props: farthest bound vertex of fife / stick bones (bone-local end point)
    const farEnd = (bn) => { if (!(bn in B)) return null; const o = bindPos(bn); let best = null, bd2 = -1; for (const v of V) if (v.b === bn) { const d = len(sub(v.p, o)); if (d > bd2) { bd2 = d; best = v.p; } } return best ? { bone: sk.bones[B[bn]], local: toW(sk.boneInverses[B[bn]], best), len: bd2 } : null; };
    out.fife = farEnd('fife'); out.stk = { L: farEnd('stkL'), R: farEnd('stkR') };
    return out;
  }
  const bd = { crowd: rigs.crowd.map((m) => bindData(m, true)), cast: rigs.cast.map((m) => bindData(m, false)) };

  const CAPK = { torso: 0.02, head: 0.02, thigh: 0.025, shin: 0.025, foot: 0.03, uarm: 0.03, farm: 0.03, hand: 0.04 };
  function personParts(rig, hands, feet, H) {
    const bones = rig.sk.bones; const Bi = rig.B; const w = (n) => bpos(bones[Bi[n]]); const crowd = 'pel' in Bi; const hipP = w(crowd ? 'pel' : 'hip'); const headB = bones[Bi.head];
    const hc = toW(headB.matrixWorld, rig.headLocal); const parts = [];
    const up = nrm(sub(hc, hipP)); const topT = sub(hc, mul(up, rig.rHead * 0.9));
    parts.push({ n: 'torso', a: hipP, b: topT, r: rig.rTorso, k: 'torso' }); parts.push({ n: 'head', a: hc, b: hc, r: rig.rHead, k: 'head' });
    for (let i = 0; i < 2; i++) { const s = i ? 'R' : 'L'; const sh = w('sh' + s), el = w('el' + s), th = w('th' + s), kn = w('kn' + s);
      parts.push({ n: s + 'Thigh', a: th, b: kn, r: rig['rTh' + s], k: 'thigh' }); const ank = crowd ? feet[i] : w('ft' + s); parts.push({ n: s + 'Shin', a: kn, b: ank, r: rig['rSh' + s], k: 'shin' }); parts.push({ n: s + 'Foot', a: feet[i], b: feet[i], r: 0.04 * H, k: 'foot' });
      parts.push({ n: s + 'UpperArm', a: sh, b: el, r: rig['rUA' + s], k: 'uarm' }); parts.push({ n: s + 'Forearm', a: el, b: hands[i], r: rig['rFA' + s], k: 'farm' }); parts.push({ n: s + 'Hand', a: hands[i], b: hands[i], r: 0.04 * H, k: 'hand' }); }
    return parts;
  }
  const ANIM_R = { partridge: 0.07, dove: 0.06, hen: 0.1, colly: 0.07, goose: 0.13, swan: 0.16, puppy: 0.12 };
  const grpOf = (m) => (m.kind === 'child' ? 'kids' : m.kind === 'nana' ? 'Nana' : m.kind === 'piper' ? 'pipers' : m.kind === 'drummer' ? 'drummers' : m.kind === 'maid' ? 'maids' : m.kind === 'lady' ? 'ladies' : m.kind === 'lord' ? 'lords' : 'animals');

  const events = []; const stats = {}; const stat = (g, k, v, t, who) => { const o = ((stats[g] ||= {})[k] ||= [0, 0, '']); if (v > o[0]) { o[0] = r4(v); o[1] = r4(t); o[2] = who; } };
  const ev = (t, cls, who, wg, obj, depth, detail, at) => events.push([r4(t), cls, who, wg, obj, r4(depth), detail || '', at ? [r4(at[0]), r4(at[1]), r4(at[2])] : null]);
  let mapChecked = 0, mapBad = 0;

  function sampleAt(t) {
    const P = window.__probe(t); scene.updateMatrixWorld(true);
    const people = []; P.crowd ||= { members: [] }; P.cast ||= { members: [] }; P.animals ||= { members: [] }; // --mods subsets: a missing module contributes no rows
    const members = [...P.crowd.members.map((m) => ({ m, src: 'crowd' })), ...P.cast.members.filter((m) => m.kind !== 'sled').map((m) => ({ m, src: 'cast' }))];
    const asg = new Map(); globalThis.__unm ||= []; // rig assignment: all (member, rig) head distances sorted, smallest first, each rig and member once (a swap between two close figures cannot happen)
    const isMarch = (x) => x.src === 'crowd' && /^(piper|drummer)/.test(String(x.m.id || '') + String(x.m.kind || '')); // Crowd2 marchers use the 'hip' rig of Cast2
    for (const src of ['crowd', 'cast']) { const pool = src === 'crowd' ? bd.crowd : bd.cast; const ms = members.filter((x) => (src === 'cast' ? (x.src === 'cast' || isMarch(x)) : (x.src === 'crowd' && !isMarch(x))) && x.m.visible && (x.m.hands || x.m.contacts?.hands)); const pairs = [];
      for (const x of ms) for (const r of pool) { const hw = toW(r.sk.bones[r.B.head].matrixWorld, r.headLocal); pairs.push([hypot(hw[0] - x.m.head[0], hw[1] - x.m.head[1], hw[2] - x.m.head[2]), x.m, r]); }
      pairs.sort((p, q) => p[0] - q[0]); const usedR = new Set(); for (const [d, m, r] of pairs) { if (asg.has(m) || usedR.has(r)) continue; asg.set(m, { d, rig: r }); usedR.add(r); } }
    let ci = 0, ki = 0;
    for (const { m, src } of members) {
      if (!m.visible || !(m.hands || m.contacts?.hands)) { ci++; ki++; continue; }
      // match the skinned rig by NEAREST HEAD (v2: the village's villagers are skinned 'hip' rigs too, so scene order no longer equals member order)
      mapChecked++; const hit = asg.get(m); if (!hit || hit.d > 0.35) { mapBad++; if (globalThis.__unm) globalThis.__unm.push([t, m.id, src, m.kind, hit ? hit.d : -1]); continue; } const rig = hit.rig;
      const hands = src === 'crowd' ? m.hands : m.contacts.hands; const feet = m.feet; const H = rig.H;
      const parts = personParts(rig, hands, feet, H);
      const headW = parts[1].a;
      const bones = rig.sk.bones; const Bi = rig.B; const hipB = bones[Bi['pel' in Bi ? 'pel' : 'hip']]; const e = hipB.matrixWorld.elements; const hz = nrm([e[8], 0, e[10]]);
      const shL = bpos(bones[Bi.shL]), shR = bpos(bones[Bi.shR]); const shM = lerp3(shL, shR, 0.5); const upT = nrm(sub(parts[1].a, parts[0].a)); let f = nrm(crs(sub(shR, shL), upT)); if (dot(f, hz) < 0) f = mul(f, -1);
      people.push({ id: m.id, name: m.name || m.id, g: grpOf(m), kind: m.kind, H, parts, hands, feet, f, shM, rig, aabb: [parts[0].a, H] });
    }
    // village members (v2): pos/head/feet/hands/headFwd/palm -> torso capsule, head sphere, hands and feet as points
    for (const m of (P.village?.members || [])) { if (m.visible === false || !m.pos || !m.head) continue; const H = max(0.5, m.head[1] - m.pos[1] + 0.12); const hands = m.hands || m.contacts?.hands || []; const feet = m.feet || [m.pos, m.pos];
      const hp = [m.pos[0], m.pos[1] + 0.9 * H * 0.5, m.pos[2]]; const parts = [{ n: 'torso', a: hp, b: sub(m.head, [0, 0.1, 0]), r: 0.12 * H / 1.4, k: 'torso' }, { n: 'head', a: m.head, b: m.head, r: 0.1, k: 'head' }];
      hands.forEach((h, i) => h && parts.push({ n: i ? 'RightHand' : 'LeftHand', a: h, b: h, r: 0.04, k: 'hand' })); feet.forEach((f, i) => f && parts.push({ n: i ? 'RightFoot' : 'LeftFoot', a: f, b: f, r: 0.05, k: 'foot' }));
      const f = m.headFwd ? nrm(m.headFwd) : [0, 0, 1]; const shM = [m.pos[0], m.pos[1] + 0.8 * H, m.pos[2]];
      people.push({ id: m.id, name: m.name || m.id, g: 'village', kind: 'villager', H, parts, hands, feet, f, shM, rig: {}, aabb: [parts[0].a, H], village: true }); }
    // animals as bodies (non-flying, not rings/eggs/cows)
    const animals = [];
    for (const m of P.animals.members) { if (!m.visible || !ANIM_R[m.kind]) continue; if (m.contacts?.fly) continue; const r = ANIM_R[m.kind]; const a = [m.pos[0], m.pos[1] + r, m.pos[2]]; const b = [m.head[0], max(m.head[1], m.pos[1] + r), m.head[2]]; animals.push({ id: m.id, name: m.id, g: 'animals', kind: m.kind, H: 0.5, parts: [{ n: 'body', a, b, r, k: 'torso' }], aabb: [a, 0.5] }); }
    // cows -> obstacle volumes this frame
    OB.length = STATIC_N; const cows = P.animals.members.filter((m) => m.kind === 'cow');
    for (const c of cows) { const i = +c.id.slice(3); const m = D.MARKS[8][i].cow; const gyc = gY(m[0], m[2]); const s = (c.contacts.udder[1] - gyc) / 0.30; const nm = 'cow ' + (i + 1);
      ell(nm + ' body', 'cow', [m[0], gyc + 0.59 * s, m[2]], [0.305 * s, 0.30 * s, 0.58 * s], 0, -9); ell(nm + ' belly', 'cow', [m[0], gyc + 0.47 * s, m[2] + 0.05 * s], [0.27 * s, 0.2 * s, 0.5 * s], 0, -9);
      ell(nm + ' udder', 'cow', [m[0], gyc + 0.31 * s, m[2] - 0.26 * s], [0.15 * s, 0.12 * s, 0.14 * s], 0, -9); const hp = c.contacts.headObj; ell(nm + ' head', 'cow', [hp[0], hp[1], hp[2]], [0.15 * s, 0.15 * s, 0.17 * s], 0, -9);
      for (const lx of [-1, 1]) for (const lz of [-1, 1]) { const x = m[0] + lx * 0.15 * s, z = m[2] + lz * 0.33 * s; cap(nm + ' leg', 'cow', [x, gyc + 0.02, z], [x, gyc + 0.46 * s, z], 0.07 * s, 0); } }
    // sled
    const sl = P.cast.members.find((m) => m.kind === 'sled'); let sled = null; const sledIn = sl && sl.visible !== false && t >= 284; // only while the sled is in play
    if (sledIn) { const psi = sl.psi; const yF = gY(sl.pos[0] + sin(psi) * 1.15, sl.pos[2] + cos(psi) * 1.15), yR = gY(sl.pos[0] - sin(psi) * 1.15, sl.pos[2] - cos(psi) * 1.15); const y = (yF + yR) / 2; sled = { x: sl.pos[0], y, z: sl.pos[2], psi };
      OB.push({ name: 'toboggan deck', cat: 'sled', k: 'box', c: [sl.pos[0], y + 0.06, sl.pos[2]], h: [0.285, 0.07, 1.12], yaw: psi, soft: 0.03, bs: [sl.pos[0], y + 0.1, sl.pos[2], 1.3] });
      const fx = sl.pos[0] + sin(psi) * 1.0, fz = sl.pos[2] + cos(psi) * 1.0; OB.push({ name: 'toboggan curl', cat: 'sled', k: 'box', c: [fx, y + 0.25, fz], h: [0.28, 0.2, 0.15], yaw: psi, soft: 0, bs: [fx, y + 0.25, fz, 0.4] }); }
    // seated-body check (sled): the real skinned vertices inside the deck volume, to compare with the torso capsule (the capsule is a conservative model of the seated body)
    if (sled) { const deck = OB.find((o) => o.name === 'toboggan deck'); for (const X of people) { if (!X.rig?.mesh || !['kids', 'Nana'].includes(X.g)) continue; const dx = X.parts[0].a[0] - sled.x, dz = X.parts[0].a[2] - sled.z; if (hypot(dx, dz) > 1.4) continue;
      const mesh = X.rig.mesh; const v = new mesh.geometry.attributes.position.constructor(3); let deep = 0; const tmp = { x: 0, y: 0, z: 0, set(a, b, c) { this.x = a; this.y = b; this.z = c; return this; } };
      const THREE_V = mesh.position.clone(); const n = mesh.geometry.attributes.position.count; for (let i = 0; i < n; i += 3) { THREE_V.set(0, 0, 0); mesh.getVertexPosition(i, THREE_V); THREE_V.applyMatrix4(mesh.matrixWorld); const d = -sdf(deck, [THREE_V.x, THREE_V.y, THREE_V.z]); if (d > deep) deep = d; }
      stat(X.g, 'seated skinned mesh into the deck volume (m)', deep, t, X.name); const cap = X.parts.filter((q) => q.k === 'torso').reduce((m2, q) => { let b = 0; for (let k = 0; k <= 8; k++) b = max(b, q.r - sdf(deck, lerp3(q.a, q.b, k / 8))); return max(m2, b); }, 0); stat(X.g, 'seated torso capsule (uncorrected) into the deck volume (m)', cap, t, X.name);
      // the hip bone sits ~0.2 m below the seated pelvis surface: lift the torso capsule start and shrink its radius so the seated capsule matches the skinned mesh (measured 0.07 m vs 0.32 m)
      const tq = X.parts[0]; if (tq.a[1] < deck.c[1] + deck.h[1] + 0.45 && !tq.seated) { const up = nrm(sub(tq.b, tq.a)); tq.a = add(tq.a, mul(up, 0.2)); tq.r *= 0.8; tq.seated = true; }
      let cap2 = 0; for (let k = 0; k <= 8; k++) cap2 = max(cap2, X.parts[0].r - sdf(deck, lerp3(X.parts[0].a, X.parts[0].b, k / 8))); stat(X.g, 'seated torso capsule (corrected) into the deck volume (m)', cap2, t, X.name); } }
    const bodies = [...people, ...animals];
    const near = (a, b, R) => hypot(a.aabb[0][0] - b.aabb[0][0], a.aabb[0][2] - b.aabb[0][2]) < R && abs(a.aabb[0][1] - b.aabb[0][1]) < R;

    // ---- (a)/(c) bodies vs obstacles
    for (const X of bodies) {
      const R = (X.g === 'animals' ? 0.8 : 2.2 * X.H) + 0.6; const cand = OB.filter((o) => hypot(o.bs[0] - X.aabb[0][0], o.bs[2] - X.aabb[0][2]) < o.bs[3] + R && abs(o.bs[1] - X.aabb[0][1]) < o.bs[3] + R + 1.2);
      const worst = {};
      for (const pt of X.parts) {
        const tol = CAPK[pt.k]; const n = max(1, ceil(len(sub(pt.b, pt.a)) / 0.06));
        for (const o of cand) {
          if (o.cat === 'cow' && o.name.endsWith('udder') && (pt.k === 'hand' || pt.k === 'farm') && X.g === 'maids') continue; // declared contact: the maid's hands at the udder
          let best = 0, at = null;
          for (let k = 0; k <= n; k++) { const p = lerp3(pt.a, pt.b, k / n); const dep = pt.r - sdf(o, p) - o.soft; if (dep > best) { best = dep; at = p; } }
          if (best > tol) { if (!worst[o.name] || best > worst[o.name].dep) worst[o.name] = { dep: best, part: pt.n, k: pt.k, o, at }; }
        }
        if (pt.k === 'foot' && X.g !== 'animals') {
          const gy = gY(pt.a[0], pt.a[2]); const sink = gy - pt.a[1]; if (sink > 0.03 && (!worst.terrain || sink > worst.terrain.dep)) worst.terrain = { dep: sink, part: pt.n, k: pt.k, o: { cat: 'terrain', name: 'terrain' }, at: pt.a };
          const q = hypot((pt.a[0] - POND.cx) / POND.rx, (pt.a[2] - POND.cz) / POND.rz); if (q < 0.97 && pt.a[1] < POND.water - 0.02) { const dep = POND.water - pt.a[1]; if (!worst['pond water'] || dep > worst['pond water'].dep) worst['pond water'] = { dep, part: pt.n, k: pt.k, o: { cat: 'pond', name: 'pond water' }, at: pt.a }; }
        }
      }
      for (const w of Object.values(worst)) { const seat = ['stool', 'sled', 'cow'].includes(w.o.cat) && ['thigh', 'shin', 'torso', 'foot'].includes(w.k); ev(t, seat ? 'seat-and-cow' : 'body-obstacle', X.name, X.g, w.o.name, w.dep, w.part + ' [' + w.o.cat + ']', w.at); }
    }
    // ---- (b) actor vs actor
    const onSled = (X) => { if (!sled || t < D.RIDE_T0 - 3) return false; const dx = X.parts[0].a[0] - sled.x, dz = X.parts[0].a[2] - sled.z; const u = dx * sin(sled.psi) + dz * cos(sled.psi), v = dx * cos(sled.psi) - dz * sin(sled.psi); return abs(u) < 1.3 && abs(v) < 0.5 && X.parts[0].a[1] < sled.y + 0.9; };
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const X = bodies[i], Y = bodies[j]; if (!near(X, Y, 2.0)) continue; const worst = {};
      const hug = t > 254.0 && t < 258.0 && ['Nana', 'kids'].includes(X.g) && ['Nana', 'kids'].includes(Y.g);
      const nanaHat = (X.name === 'Nana' && Y.kind === 'partridge') || (Y.name === 'Nana' && X.kind === 'partridge');
      for (const a of X.parts) for (const b of Y.parts) {
        const ha = a.k === 'hand' || a.k === 'farm' || a.k === 'uarm', hb = b.k === 'hand' || b.k === 'farm' || b.k === 'uarm';
        if (a.k === 'hand' && (b.k === 'hand' || b.k === 'farm')) continue; if (b.k === 'hand' && a.k === 'farm') continue; // hand-holds
        if (hug && (ha || hb)) continue; if (nanaHat && (a.k === 'head' || b.k === 'head')) continue;
        const dep = a.r + b.r - segDist(a.a, a.b, b.a, b.b); const tol = max(CAPK[a.k] || 0.02, CAPK[b.k] || 0.02); if (dep > tol) { const key = a.n + ' x ' + b.n; if (!worst[key] || dep > worst[key].dep) worst[key] = { dep, key, at: lerp3(a.a, b.a, 0.5) }; }
      }
      const arr = Object.values(worst).sort((p, q) => q.dep - p.dep); if (arr.length) { const sl2 = onSled(X) && onSled(Y); ev(t, sl2 ? 'sled-riders' : 'actor-actor', X.name, X.g + '/' + Y.g, Y.name, arr[0].dep, arr.slice(0, 3).map((w) => w.key + ' ' + Math.round(w.dep * 100) + 'cm').join('; '), arr[0].at); }
    }
    // ---- (d) hands behind the shoulder plane, (e) held props
    for (const X of people) { if (X.village) continue;
      for (let i = 0; i < 2; i++) { const h = X.hands[i]; const fwd = dot(sub(h, X.shM), X.f) / X.H; stat(X.g, 'hand behind shoulder plane (frac of H)', -fwd, t, X.name); if (fwd < -0.03) ev(t, 'hand-behind', X.name, X.g, i ? 'RightHand' : 'LeftHand', -fwd - 0.03, `palm centre ${r4(-fwd * 100)}% of height behind the shoulder plane`, h); }
      const r = X.rig;
      if (r.fife) { const a = bpos(r.fife.bone); const b = toW(r.fife.bone.matrixWorld, r.fife.local); let g = 9; for (const h of X.hands) g = min(g, pSeg(h, a, b)); stat(X.g, 'fife to nearest hand (m)', g, t, X.name); if (g > 0.03) ev(t, 'held-prop', X.name, X.g, 'fife', g - 0.03, `fife ${r4(g * 100)} cm from the nearest hand`, a); }
      for (const [i, s] of [[0, 'L'], [1, 'R']]) if (r.stk[s]) { const a = bpos(r.stk[s].bone); const b = toW(r.stk[s].bone.matrixWorld, r.stk[s].local); const g = pSeg(X.hands[i], a, b); stat(X.g, 'stick to its hand (m)', g, t, X.name); if (g > 0.03) ev(t, 'held-prop', X.name, X.g, 'stick ' + s, g - 0.03, `drum stick ${r4(g * 100)} cm from its hand`, a); }
    }
  }
  window.__ck = { unmatched: () => { const c = {}; for (const u of globalThis.__unm) { const k = u[1] + ' (' + u[2] + ' ' + u[3] + ')'; (c[k] ||= { n: 0, t0: u[0], t1: u[0], dmin: u[4] }); c[k].n++; c[k].t1 = u[0]; } return c; }, run(t0, t1, step) { events.length = 0; for (let t = t0; t < t1 - 1e-6; t += step) sampleAt(t); return events.slice(); }, stats: () => stats, mapping: () => [mapChecked, mapBad] };
  const rr = (b) => ({ H: r4(b.H), rT: r4(b.rTorso), rH: r4(b.rHead), rTh: r4(b.rThL), rSh: r4(b.rShL), rUA: r4(b.rUAL), rFA: [r4(b.rFAL), r4(b.rFAR)], fife: !!b.fife });
  return { ok: true, obstacles: STATIC_N, crowd: rigs.crowd.length, cast: rigs.cast.length, radii: bd.cast.map(rr).concat(bd.crowd.map(rr)) };
}

// ============================================================================ Node side
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let vite = null;
const port = 9300 + Math.floor(Math.random() * 600); const prof = path.join(os.tmpdir(), `ep51-clear-${port}`);
let proc, ws; let id = 0; const pend = new Map();
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || JSON.stringify(r.exceptionDetails)).slice(0, 900)); return r.result?.value; };
const events = []; let info = null; let stats = {}; let mapping = [0, 0]; let unm = {};
try {
  if (SERVE) { vite = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', '--port', SERVE, '--strictPort'], { cwd: path.join(ROOT, 'client'), stdio: 'ignore', shell: process.platform === 'win32' }); for (let i = 0; i < 60; i++) { await sleep(500); try { if ((await fetch(BASE + '/twelve.html')).ok) break; } catch {} } }
  proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=800,600', ...GL_ARGS, '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  let target; for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pend.get(m.id); if (p) { pend.delete(m.id); p(m.result); } });
  await send('Runtime.enable'); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__THREE_DEVTOOLS__=new EventTarget();window.__scenes=[];__THREE_DEVTOOLS__.addEventListener('observe',e=>{if(e.detail&&e.detail.isScene)window.__scenes.push(e.detail)});` });
  const boot = async () => {
  await send('Page.navigate', { url: `${BASE}/twelve.html?mods=${MODS}&w=320&h=180` });
  for (let i = 0; i < 360; i++) { await sleep(500); if (await evalJs('!!window.__ready')) break; }
  const errs = await evalJs('window.__errors || []'); if (errs.length) throw new Error('module errors: ' + errs.join('; '));
  info = await evalJs(`(${pageMain.toString()})(${JSON.stringify({ data: DATA, v2: MODS.split(',').some((m) => m === 'world2' || m === 'stage2') })})`);
  };
  await boot();
  console.log(`stage ready: ${info.obstacles} static obstacle volumes, ${info.crowd} crowd + ${info.cast} cast skinned figures`);
  if (flag('radii')) console.log(JSON.stringify(info.radii));
  const CH = 10;
  for (let t = T0; t < T1; t += CH) { { let got; for (let tr = 0; tr < 4 && !got; tr++) { try { got = await evalJs(`window.__ck.run(${t}, ${Math.min(T1, t + CH)}, ${STEP})`); } catch (e) { process.stdout.write(' [page reloaded (a source file changed under vite): rebooting] '); await boot(); } } if (!got) throw new Error('page kept reloading'); events.push(...got); } process.stdout.write(`\r  sampled to ${Math.min(T1, t + CH).toFixed(0)} s, ${events.length} raw hits   `); }
  console.log(); unm = await evalJs('window.__ck.unmatched()'); stats = await evalJs('window.__ck.stats()'); mapping = await evalJs('window.__ck.mapping()');
} catch (e) { console.error('FAILED', e.message); process.exitCode = 2; }
finally { try { ws?.close(); } catch {} try { proc?.kill(); } catch {} if (vite) { try { if (process.platform === 'win32') spawn('taskkill', ['/PID', String(vite.pid), '/T', '/F'], { stdio: 'ignore' }); else vite.kill(); } catch {} } await sleep(500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
if (process.exitCode === 2) process.exit(2);

// ---- merge hits into time intervals per (class, actor, object)
const GAP = STEP * 1.6 + 1e-6;
const D2 = DATA.includes('Data2') ? await import(pathToFileURL(path.join(ROOT, 'client/src/engine/TwelveData2.js')).href) : null; // ALLOW2 = the declared contacts
const idOf = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '');
const allow2 = (i) => { if (!D2) return null; for (const a of [i.who, idOf(i.who)]) for (const b of [i.obj, idOf(i.obj), String(i.obj).split(' x ')[0]]) for (const [x, y] of [[a, b], [b, a]]) for (const tt of [i.start, i.tWorst, i.end]) { try { if (D2.allowed(x, y, tt)) return true; } catch {} } return null; };
const isExempt = (i) => (allow2(i) && ['actor-actor', 'body-obstacle', 'sled-riders'].includes(i.cls) ? [0, 0, 0, 0, 'ALLOW2 (declared contact)'] : null) || EXEMPT.find((x) => (x[0] === i.who || x[0] === '*') && (x[1] === i.obj || x[1] === '*') && i.start >= x[2] - 0.05 && i.end <= x[3] + 0.05 && (!x[5] || x[5] === i.cls));
const groups = new Map();
for (const [t, cls, who, wg, obj, depth, detail, at] of events.sort((a, b) => a[0] - b[0])) {
  const key = `${cls}|${who}|${obj}`; const arr = groups.get(key) || []; const last = arr.at(-1);
  if (last && t - last.end <= GAP) { last.end = t; last.n++; if (depth > last.worst) { last.worst = depth; last.tWorst = t; last.detail = detail; last.at = at; } }
  else arr.push({ cls, who, wg, obj, start: t, end: t, n: 1, worst: depth, tWorst: t, detail, at });
  groups.set(key, arr);
}
let intervals = [...groups.values()].flat().map((i) => ({ ...i, dur: Math.round((i.end - i.start + STEP) * 100) / 100 }));
intervals = intervals.map((i) => { const x = isExempt(i); return x ? { ...i, exempt: x[4] } : i; });
const viol = intervals.filter((i) => !i.exempt).sort((a, b) => b.worst - a.worst); const exempt = intervals.filter((i) => i.exempt);
const amt = (i) => (i.cls === 'hand-behind' ? `+${(i.worst * 100).toFixed(1)}% H` : `${(i.worst * 100).toFixed(1)} cm`);
const f1 = (x) => x.toFixed(1).padStart(6);
const line = (i) => `${f1(i.start)} - ${f1(i.end)} s  ${i.cls.padEnd(13)} ${String(i.who).padEnd(10)} ${String(i.obj).padEnd(22)} worst ${amt(i).padEnd(10)} @${i.tWorst.toFixed(1)}s  ${i.detail}`;
const CLASSES = ['body-obstacle', 'actor-actor', 'seat-and-cow', 'sled-riders', 'hand-behind', 'held-prop'];
const CNAME = { 'body-obstacle': '(a) BODY THROUGH SOLID OBSTACLE (cm of capsule inside the volume)', 'actor-actor': '(b) ACTOR THROUGH ACTOR (capsule overlap, declared contacts excluded)', 'seat-and-cow': '(c) LEGS/TORSO THROUGH SEAT OR COW (stools, toboggan, cows)', 'sled-riders': '(b2) RIDERS THROUGH EACH OTHER ON THE TOBOGGAN (reported apart: the brief lists seated-on-sled as a declared contact, the user feedback complains about it)', 'hand-behind': '(d) HAND BEHIND THE SHOULDER PLANE by more than 3% of height', 'held-prop': '(e) HELD PROP MORE THAN 3 CM FROM ITS HAND (floating)' };
const byCls = {}; for (const i of viol) (byCls[i.cls] ||= []).push(i);
const WG = ['village', 'kids', 'Nana', 'pipers', 'drummers', 'maids', 'ladies', 'lords', 'animals'];
const grpOfInterval = (i) => String(i.wg).split('/')[0];
const matrix = {}; for (const c of CLASSES) for (const i of byCls[c] || []) { const g = grpOfInterval(i); ((matrix[c] ||= {})[g] ||= { iv: 0, n: 0 }); matrix[c][g].iv++; matrix[c][g].n += i.n; }
const objCat = (i) => { const m = /\[(.+?)\]$/.exec(i.detail || ''); return m ? m[1] : '-'; };
const catTab = {}; for (const i of [...(byCls['body-obstacle'] || []), ...(byCls['seat-and-cow'] || [])]) { const c = objCat(i); ((catTab[c] ||= { iv: 0, n: 0, worst: 0 })); catTab[c].iv++; catTab[c].n += i.n; catTab[c].worst = Math.max(catTab[c].worst, i.worst); }
const counts = Object.fromEntries(CLASSES.map((c) => [c, { intervals: (byCls[c] || []).length, samples: (byCls[c] || []).reduce((s, i) => s + i.n, 0), seconds: Math.round((byCls[c] || []).reduce((s, i) => s + i.n, 0) * STEP * 10) / 10 }]));
const gate = ['body-obstacle', 'actor-actor', 'seat-and-cow', 'held-prop'].reduce((s, c) => s + counts[c].intervals, 0);
const L = [];
L.push(`EP51 CLEARANCE GATE (${TAG})  ${new Date().toISOString().slice(0, 16)}  step ${STEP}s  ${T0}-${T1}s  ${info.obstacles} static obstacle volumes  figures mapped ${mapping[0] - mapping[1]}/${mapping[0]} samples`);
L.push(`RESULT: ${gate ? 'FAIL' : 'PASS'}  gate classes (a,b,c,e): ${gate} intervals; hand-behind (d) ${counts['hand-behind'].intervals}; sled-riders ${counts['sled-riders'].intervals}; ${exempt.length} exempt`);
L.push('UNMATCHED MEMBERS (no skinned rig within 0.35 m of the member head; skipped): ' + Object.entries(unm).sort((a, b) => b[1].n - a[1].n).slice(0, 14).map(([k, v]) => `${k} x${v.n} ${v.t0.toFixed(0)}-${v.t1.toFixed(0)}s d${v.dmin.toFixed(2)}`).join('; '));
L.push(''); L.push('COUNTS BY CLASS (intervals = merged runs; samples at the step; seconds = time in violation summed over pairs):');
for (const c of CLASSES) L.push(`  ${c.padEnd(14)} ${String(counts[c].intervals).padStart(5)} intervals  ${String(counts[c].samples).padStart(6)} samples  ${String(counts[c].seconds).padStart(7)} s`);
L.push(''); L.push('BY ACTOR GROUP (intervals; for actor-actor the first actor group of the pair):'); L.push('  ' + 'class'.padEnd(15) + WG.map((g) => g.padStart(9)).join(''));
for (const c of CLASSES) L.push('  ' + c.padEnd(15) + WG.map((g) => String(matrix[c]?.[g]?.iv || 0).padStart(9)).join(''));
L.push(''); L.push('BODY-OBSTACLE AND SEAT BY OBSTACLE CATEGORY:'); for (const [c, v] of Object.entries(catTab).sort((a, b) => b[1].iv - a[1].iv)) L.push(`  ${c.padEnd(12)} ${String(v.iv).padStart(5)} intervals ${String(v.n).padStart(6)} samples  worst ${(v.worst * 100).toFixed(1)} cm`);
L.push(''); L.push('WORST 40 EVENTS (all classes; hand-behind ranked at 0.4 x its percentage, only those above 8% of height):');
const rank = (i) => (i.cls === 'hand-behind' ? i.worst * 0.4 : i.worst); const top = [...viol].filter((i) => i.cls !== 'hand-behind' || i.worst > 0.08).sort((a, b) => rank(b) - rank(a)).slice(0, 40);
top.forEach((i, k) => L.push(`${String(k + 1).padStart(3)}. ` + line(i)));
for (const c of CLASSES) { const a = byCls[c] || []; L.push(''); L.push(`== ${CNAME[c]}   [${a.length} intervals]`); a.sort((x, y) => x.start - y.start).slice(0, c === 'hand-behind' ? 60 : 400).forEach((i) => L.push('   ' + line(i))); if (c === 'hand-behind' && a.length > 60) L.push(`   ... ${a.length - 60} more in the json`); }
if (exempt.length) { L.push(''); L.push('== EXEMPT (documented intentional contacts, twelve-clearance-exempt.json)'); exempt.forEach((i) => L.push('   ' + line(i) + `  [${i.exempt}]`)); }
L.push(''); L.push('MEASURES (max over the film per group): value @time (who)'); for (const [g, o] of Object.entries(stats)) L.push('  ' + g.padEnd(9) + Object.entries(o).map(([k, v]) => `${k} ${v[0]}@${v[1]} (${v[2]})`).join(' | '));
L.push('');
const LIMITS = 'bodies are capsules/spheres built from the real skeleton bones (radii = 70-80th percentile of the skinned vertices around each bone in the bind pose), not the skinned mesh: cloth (skirts, capes), hair, hats, fingers and toes are not measured. The head sphere is the mean of the head/hair vertices. Crowd figures expose no ankle/toe bone: the shin ends at the probe foot point. Obstacles are boxes/cylinders/capsules/ellipsoids read from TwelveWorld.js (see the obstacle list at the top of pageMain); scatter trees (woods), the background village, roof overhangs, snow drifts, fairy lights and bunting are not modelled. Lane posts replicate buildLane() (laneSamples is not exported). Pond rim stones are approximated (RNG sizes). Hand-held props measured: fife and drum sticks only (other props are not parented to a figure or are not exposed). No camera data: every violation is counted, on-camera or not. Hands are the probe hand points, not palm centres.';
L.push('LIMITS: ' + LIMITS);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, `CLEARANCE-${TAG}.txt`), L.join('\n'));
fs.writeFileSync(path.join(OUT, `CLEARANCE-${TAG}.json`), JSON.stringify({ result: gate ? 'FAIL' : 'PASS', url: BASE, step: STEP, range: [T0, T1], counts, matrix, categories: catTab, stats, top, violations: viol, exempt, mapping }, null, 1));
console.log(L.slice(0, 30).join('\n')); console.log(`\nfull report: ${path.join(OUT, `CLEARANCE-${TAG}.txt`)}`);
if (flag('baseline')) {
  const M = [];
  M.push(`# Ep 51 clearance baseline: ${TAG}`); M.push(''); M.push(`Generated ${new Date().toISOString().slice(0, 16)} by \`node tools/checks/twelve-clearance.mjs --serve 5251 --tag ${TAG} --baseline\` (step ${STEP} s, ${T0}-${T1} s, ${info.obstacles} static obstacle volumes + cows and the toboggan per frame). Full list: CLEARANCE-${TAG}.txt / .json.`); M.push('');
  M.push('## Counts by class'); M.push('| class | intervals | samples | seconds |'); M.push('|---|---:|---:|---:|'); for (const c of CLASSES) M.push(`| ${c} | ${counts[c].intervals} | ${counts[c].samples} | ${counts[c].seconds} |`);
  M.push(''); M.push('## Intervals by actor group'); M.push('| class | ' + WG.join(' | ') + ' |'); M.push('|---|' + WG.map(() => '---:').join('|') + '|'); for (const c of CLASSES) M.push(`| ${c} | ` + WG.map((g) => matrix[c]?.[g]?.iv || 0).join(' | ') + ' |');
  M.push(''); M.push('## Body-vs-obstacle and seat by obstacle category'); M.push('| category | intervals | samples | worst cm |'); M.push('|---|---:|---:|---:|'); for (const [c, v] of Object.entries(catTab).sort((a, b) => b[1].iv - a[1].iv)) M.push(`| ${c} | ${v.iv} | ${v.n} | ${(v.worst * 100).toFixed(1)} |`);
  M.push(''); M.push('## Worst 40 events'); M.push('| # | time (s) | class | who | object | worst | detail |'); M.push('|--:|---|---|---|---|---|---|'); top.forEach((i, k) => M.push(`| ${k + 1} | ${i.start.toFixed(1)}-${i.end.toFixed(1)} (peak ${i.tWorst.toFixed(1)}) | ${i.cls} | ${i.who} | ${i.obj} | ${amt(i)} | ${i.detail} |`));
  M.push(''); M.push('## Measures (max per group)'); for (const [g, o] of Object.entries(stats)) M.push(`- **${g}**: ` + Object.entries(o).map(([k, v]) => `${k} ${v[0]} @${v[1]}s (${v[2]})`).join('; '));
  M.push(''); M.push('## Limits'); M.push(LIMITS);
  fs.writeFileSync(path.join(OUT, `CLEARANCE-BASELINE-${TAG}.md`), M.join('\n')); console.log('baseline written: ' + path.join(OUT, `CLEARANCE-BASELINE-${TAG}.md`));
}
process.exit(gate ? 1 : 0);
