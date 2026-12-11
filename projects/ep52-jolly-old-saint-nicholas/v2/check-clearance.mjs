// EP 52 clearance + hands gate (one-stage film, Nick6). Runs the REAL pose function (E.renderAt) every 0.1 s over the whole song in a headless browser
// and reports every place where a body passes through another body, furniture, walls, the tree, the hearth, the doorway, or a hand/elbow/knee is twisted wrongly.
//   node projects/ep52-jolly-old-saint-nicholas/v2/check-clearance.mjs [--url http://localhost:5193] [--ep 52] [--step 0.1] [--from 0] [--to 179.6] [--out <dir>]
// Writes clearance-report.json / clearance-report.txt next to this file (or --out). Exit code 1 on FAIL, 2 on tool error.
// Optional clearance-exempt.json next to this file: [[actorA, actorB|object|"*", t0, t1, "why", category?], ...] for documented intentional contacts.
// Models (all in metres, world space): see pageMain() below. Limits are listed at the bottom of the text report.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const { CHROME, GL_ARGS } = await import(pathToFileURL(path.join(ROOT, 'tools/browser-path.mjs')).href);
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const BASE = arg('url', process.env.STUDIO_URL || 'http://localhost:5193').replace(/\/$/, '');
const EP = arg('ep', '52'); const STEP = Number(arg('step', '0.1')); const T0 = Number(arg('from', '0')); const T1 = Number(arg('to', '179.6'));
const OUT = arg('out', HERE);
const EXEMPT_FILE = arg('exempt', path.join(HERE, 'clearance-exempt.json')); // v3: --exempt <file> (Santa helper)
const EXEMPT = JSON.parse(fs.existsSync(EXEMPT_FILE) ? fs.readFileSync(EXEMPT_FILE, 'utf8') : '[]');

// ============================================================================ runs inside the page (no Node scope here)
function pageMain(cfg) {
  const E = window.__sceneEngine, S = E.glow; const A = {}; for (const [n, a] of Object.entries(S.actors)) if (a && a.holder && a.b) A[n] = a;
  const PETS = S.pets; const V = A.santa.holder.position.constructor;
  const { hypot, max, min, abs, PI, atan2, acos, cos, sin, ceil } = Math;
  const r4 = (x) => Math.round(x * 10000) / 10000;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const len = (a) => hypot(a[0], a[1], a[2]); const nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const tmp = new V();
  const wp = (bone) => { bone.getWorldPosition(tmp); return [tmp.x, tmp.y, tmp.z]; };
  function segDist(p1, q1, p2, q2) { // closest distance between segments (Ericson)
    const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2); const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r); let s, t;
    if (a < 1e-9 && e < 1e-9) return len(r);
    if (a < 1e-9) { s = 0; t = min(1, max(0, f / e)); }
    else { const c = dot(d1, r); if (e < 1e-9) { t = 0; s = min(1, max(0, -c / a)); } else { const b = dot(d1, d2); const den = a * e - b * b; s = den > 1e-9 ? min(1, max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = min(1, max(0, -c / a)); } else if (t > 1) { t = 1; s = min(1, max(0, (b - c) / a)); } } }
    return len(sub(add(p1, mul(d1, s)), add(p2, mul(d2, t))));
  }

  // ------------------------------------------------------------------ body models (capsules from skeleton bones)
  const SIDES = ['Left', 'Right'];
  function personParts(n, P) {
    const H = P.height; const tr = max(0.1, max(P.belly, P.shoulderX)); const ar = max(0.028, H * 0.032); const fr = max(0.035, H * 0.03);
    const B = {}; for (const k of Object.keys(P.b)) B[k] = wp(P.b[k]);
    const head = P.headPoint(); const hd = [head.x, head.y, head.z]; const parts = [];
    const add_ = (name, a, b, r, kind) => parts.push({ n: name, a, b, r, kind });
    add_('head', hd, hd, P.headHalf * 0.9, 'head');
    add_('torso', add(B.Hips, mul(nrm(sub(B.Neck, B.Hips)), max(0, tr - 0.1))), B.Neck, tr, 'torso'); // capsule bottom = 10 cm under the hip bone (buttocks)
    for (const s of SIDES) {
      add_(s + 'Thigh', B[s + 'UpLeg'], B[s + 'Leg'], max(0.05, tr * 0.4), 'leg'); add_(s + 'Shin', B[s + 'Leg'], B[s + 'Foot'], max(0.04, tr * 0.3), 'leg');
      const toe = B[s + 'ToeBase']; add_(s + 'Foot', B[s + 'Foot'], add(toe, mul(sub(toe, B[s + 'Foot']), 0.7)), fr, 'foot');
      add_(s + 'UpperArm', B[s + 'Arm'], B[s + 'ForeArm'], ar, 'arm'); add_(s + 'Forearm', B[s + 'ForeArm'], B[s + 'Hand'], ar * 0.85, 'forearm');
      const ix = B[s + 'HandIndex1']; add_(s + 'Hand', B[s + 'Hand'], add(B[s + 'Hand'], mul(sub(ix, B[s + 'Hand']), 1.7)), ar * 1.1, 'hand');
    }
    return { name: n, parts, B, P, kind: n === 'santa' ? 'santa' : 'child' };
  }
  function petParts(n, P) {
    const H = P.H; const B = {}; for (const k of Object.keys(P.b)) B[k] = wp(P.b[k]); const parts = []; const r = (f) => f * H;
    const a_ = (name, a, b, rr, kind) => parts.push({ n: name, a, b, r: rr, kind });
    a_('body', B.Hips, B.Chest, r(0.2), 'torso'); a_('neck', B.Chest, B.Neck, r(0.13), 'torso'); a_('head', B.Neck, B.Head, r(0.14), 'head');
    for (const s of ['L', 'R']) { a_('front' + s, B['FrontLeg' + s], B['FrontLwr' + s], r(0.06), 'leg'); a_('frontPaw' + s, B['FrontLwr' + s], B['FrontPaw' + s], r(0.055), 'foot'); a_('rear' + s, B['RearUpr' + s], B['RearLwr' + s], r(0.07), 'leg'); a_('rearPaw' + s, B['RearLwr' + s], B['RearPaw' + s], r(0.055), 'foot'); }
    return { name: n, parts, B, P, kind: 'pet' };
  }

  // ------------------------------------------------------------------ obstacle volumes: positions of the real set groups, sizes from Nick6Set.js
  const set = S.set; const room = set.room;
  const frame = (o) => ({ c: [o.position.x, o.position.y, o.position.z], ry: o.rotation.y });
  const findAt = (x, z, tol = 0.05) => room.children.find((o) => o.isGroup && abs(o.position.x - x) < tol && abs(o.position.z - z) < tol);
  const OB = [];
  const boxW = (name, cx, cy, cz, sx, sy, sz, soft = 0) => OB.push({ name, kind: 'box', fr: { c: [0, 0, 0], ry: 0 }, c: [cx, cy, cz], h: [sx / 2, sy / 2, sz / 2], soft });
  const boxF = (name, o, cx, cy, cz, sx, sy, sz, soft = 0) => OB.push({ name, kind: 'box', fr: frame(o), c: [cx, cy, cz], h: [sx / 2, sy / 2, sz / 2], soft });
  const AC = set.armchair;
  boxF('armchair seat', AC, 0, 0.38, 0.07, 0.6, 0.12, 0.72, 0.07); boxF('armchair base', AC, 0, 0.21, 0, 0.98, 0.22, 0.92, 0.07);
  for (const sx of [-1, 1]) { boxF('armchair arm', AC, sx * 0.4, 0.45, 0, 0.18, 0.3, 0.82, 0.05); boxF('armchair arm roll', AC, sx * 0.4, 0.6, 0, 0.21, 0.21, 0.86, 0.05); boxF('armchair wing', AC, sx * 0.43, 0.98, -0.2, 0.12, 0.6, 0.36, 0.03); }
  boxF('armchair back', AC, 0, 0.8, -0.37, 0.98, 1.0, 0.18, 0.06); boxF('armchair back roll', AC, 0, 1.25, -0.42, 0.98, 0.18, 0.18, 0.03);
  boxF('stool', set.stool, 0, 0.11, 0, 0.36, 0.22, 0.28, 0.02);
  boxF('nest cushion', set.nest, 0, 0.07, 0, 2.4, 0.14, 0.8, 0.06); boxF('nest bolster', set.nest, 0, 0.28, 0.24, 2.2, 0.28, 0.28, 0.05);
  boxW('bed frame', -3.9, 0.25, -1.4, 0.8, 0.5, 1.9, 0.04); boxW('bedside table', -3.55, 0.21, -2.78, 0.4, 0.42, 0.36);
  const horse = findAt(-1.85, -2.45); if (horse) boxF('rocking horse', horse, 0, 0.4, 0.05, 0.34, 0.8, 1.0, 0.03);
  const cup = findAt(-2.15, 1.3); if (cup) { boxF('cupboard', cup, 0, 0.95, 0, 1.0, 1.9, 0.45); boxF('cupboard top', cup, 0, 1.93, 0, 1.08, 0.1, 0.52); }
  boxW('cuckoo clock', 0.15, 1.65, -2.92, 0.4, 0.62, 0.2);
  const hx = 2.3, hz = -3.0;
  for (const sx of [-1, 1]) boxW('hearth pillar', hx + sx * 0.725, 0.775, hz + 0.28, 0.25, 1.55, 0.55, 0.02);
  boxW('hearth lintel', hx, 1.35, hz + 0.28, 1.7, 0.4, 0.55, 0.02); boxW('hearth breast', hx, 2.0, hz + 0.25, 1.45, 0.9, 0.5); boxW('mantel shelf', hx, 1.59, hz + 0.5, 1.9, 0.07, 0.24, 0.02); boxW('hearthstone', hx, 0.06, hz + 0.46, 1.75, 0.12, 0.92, 0.02);
  boxW('back wall', 0, 1.2, -3.06, 8.9, 2.4, 0.08); boxW('east wall', 4.34, 1.2, 0, 0.08, 2.4, 6.0); boxW('west wall', -4.5, 1.275, 0, 0.14, 2.55, 6.4);
  for (const [z0, z1, y0] of [[-3.0, -2.03, 0], [-1.18, 3.0, 0], [-2.03, -1.18, 1.9]]) boxW(y0 ? 'doorway lintel' : (z0 < -2 ? 'doorframe jamb N' : 'doorframe jamb S'), -2.45, y0 + (2.4 - y0) / 2, (z0 + z1) / 2, 0.1, 2.4 - y0, z1 - z0);
  boxW('ceiling', 0.95, 2.43, 0, 6.8, 0.06, 6.1); for (const z of [-1.9, -0.2, 1.5]) boxW('ceiling beam', 0.95, 2.33, z, 6.8, 0.15, 0.16);
  for (const [x0, x1, y0, y1] of [[-4.5, -2.325, 0, 2.62], [-2.325, -1.375, 2.0, 2.62], [-1.375, 0.15, 0, 2.62], [0.15, 1.05, 0, 0.56], [0.15, 1.05, 1.77, 2.62], [1.05, 2.35, 0, 2.62], [2.35, 3.25, 0, 0.72], [2.35, 3.25, 1.77, 2.62], [3.25, 4.5, 0, 2.62]]) boxW('front wall', (x0 + x1) / 2, (y0 + y1) / 2, 3.155, x1 - x0, y1 - y0, 0.27);
  const ch = [2.3, 0, -2.6]; const TOPY = 4.3;
  for (const [w, d, x, z] of [[1.15, 0.2, 0, 0.425], [1.15, 0.2, 0, -0.425], [0.2, 0.65, 0.475, 0], [0.2, 0.65, -0.475, 0]]) boxW('chimney wall', ch[0] + x, TOPY + 0.275, ch[2] + z, w, 1.85, d);
  OB.push({ name: 'christmas tree', kind: 'tree', c: [3.55, 0, -1.15], soft: 0.05, trunkR: 0.12, trunkTop: 2.0, tiers: [[0.36, 0.72, 0.52], [0.66, 0.62, 0.5], [0.95, 0.52, 0.47], [1.23, 0.41, 0.44], [1.5, 0.31, 0.4], [1.75, 0.21, 0.4]] });

  if (cfg.obst) { // v2 stage: the set's own OBSTACLES list (Nick7Set.js) replaces the v1 hand-built volumes
    OB.length = 0;
    for (const o of cfg.obst) {
      const soft = o.use ? 0.1 : 0.0;
      if (o.type === 'box') OB.push({ name: o.name, kind: 'box', fr: { c: [o.cx, 0, o.cz], ry: o.yaw || 0 }, c: [0, (o.y0 + o.y1) / 2, 0], h: [o.w / 2, (o.y1 - o.y0) / 2, o.d / 2], soft });
      else OB.push({ name: o.name, kind: 'cyl', cx: o.cx, cz: o.cz, rad: o.r, y0: o.y0, y1: o.y1, soft });
    }
  }
  function sdfDepth(o, p, r) { // penetration depth of sphere (p,r) into obstacle o (<=0: clear)
    if (o.kind === 'box') {
      const dx = p[0] - o.fr.c[0], dz = p[2] - o.fr.c[2], cs = cos(o.fr.ry), sn = sin(o.fr.ry);
      const lx = dx * cs - dz * sn, lz = dx * sn + dz * cs, ly = p[1] - o.fr.c[1];
      const qx = abs(lx - o.c[0]) - o.h[0], qy = abs(ly - o.c[1]) - o.h[1], qz = abs(lz - o.c[2]) - o.h[2];
      const sd = hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0);
      return r - sd - o.soft;
    }
    if (o.kind === 'cyl') { const dh = hypot(p[0] - o.cx, p[2] - o.cz) - o.rad; const dy = abs(p[1] - (o.y0 + o.y1) / 2) - (o.y1 - o.y0) / 2; return r - (hypot(max(dh, 0), max(dy, 0)) + min(max(dh, dy), 0)) - o.soft; }
    const dxz = hypot(p[0] - o.c[0], p[2] - o.c[2]); let best = -9;
    if (p[1] > -r && p[1] < o.trunkTop + r) best = r + o.trunkR - dxz;
    for (const [y, rr, h] of o.tiers) { if (p[1] < y - r || p[1] > y + h + r) continue; const yy = min(max(p[1], y), y + h); const rc = rr * (1 - (yy - y) / h); best = max(best, r + rc - dxz); }
    return best - o.soft;
  }
  const HAND_TOL = 0.03; const BODY_TOL = 0.02; const PAIR_TOL = 0.02; const PAIR_HAND_TOL = 0.04;

  // ------------------------------------------------------------------ hand / elbow / knee measures
  const restLocal = {}; const calib = {};
  for (const [n, P] of Object.entries(A)) for (const [bone, q] of P.rest) restLocal[n + '.' + bone.name] = q.clone();
  for (const [n, P] of Object.entries(A)) { // rest calibration: which side of the hand is the palm; baseline wrist angle
    P.reset(); P.holder.updateMatrixWorld(true);
    for (const s of SIDES) {
      const w = wp(P.b[s + 'Hand']), ix = wp(P.b[s + 'HandIndex1']), tb = wp(P.b[s + 'HandThumb1']), el = wp(P.b[s + 'ForeArm']);
      const hd = nrm(sub(ix, w)); const nn = nrm(crs(hd, sub(tb, w)));
      const inward = (s === 'Left' ? -1 : 1); const ax = P.dir(inward, 0, 0); const want = add([0, -1, 0], mul([ax.x, ax.y, ax.z], 0.5));
      calib[n + s] = { sign: dot(nn, want) >= 0 ? 1 : -1, base: acos(min(1, dot(nrm(sub(w, el)), hd))) * 180 / PI };
    }
  }
  const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const deltaQ = (n, bone) => { const q0 = restLocal[n + '.' + bone.name]; const q = bone.quaternion; return qmul([-q0.x, -q0.y, -q0.z, q0.w], [q.x, q.y, q.z, q.w]); };
  const rotvec = (d) => { let [x, y, z, w] = d; if (w < 0) { x = -x; y = -y; z = -z; w = -w; } const s = hypot(x, y, z); if (s < 1e-9) return [0, 0, 0]; const a = 2 * atan2(s, w); return [x / s * a, y / s * a, z / s * a]; };
  const twistAbout = (d, axis) => { const a = nrm(axis); let t = 2 * atan2(dot([d[0], d[1], d[2]], a), d[3]); while (t > PI) t -= 2 * PI; while (t < -PI) t += 2 * PI; return t * 180 / PI; };
  const childPos = (bone, name) => { const c = bone.children.find((k) => k.name === name); return c ? [c.position.x, c.position.y, c.position.z] : [0, 1, 0]; };
  const flexSeries = {}; const stats = {}; const prevN = {}; let prevShot = -1;
  const stat = (who, k, v, t) => { const o = (stats[who] ||= {}); if (!(k in o) || v > o[k][0]) o[k] = [r4(v), r4(t)]; };

  const events = [];
  const cam = E.camera; const vv = new V();
  const onCam = (p) => { vv.set(p[0], p[1], p[2]).project(cam); return vv.z < 1 && abs(vv.x) < 1.08 && abs(vv.y) < 1.08 ? 1 : 0; };
  const ev = (t, cat, who, obj, depth, detail, at) => events.push([r4(t), cat, who, obj, r4(depth), detail || '', at ? onCam(at) : 1]);
  const sampleAt = (t) => {
    E.renderAt(t); const shotNow = E.shotIndexAt(t); const sameShot = shotNow === prevShot; prevShot = shotNow;
    const bodies = [];
    for (const [n, P] of Object.entries(A)) if (P.holder.visible) bodies.push(personParts(n, P));
    for (const [n, P] of Object.entries(PETS)) if (P.holder.visible) bodies.push(petParts(n, P));
    // (a) actor vs actor
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const X = bodies[i], Y = bodies[j]; const worst = {};
      for (const a of X.parts) for (const b of Y.parts) {
        const dep = a.r + b.r - segDist(a.a, a.b, b.a, b.b); const hand = a.kind === 'hand' || b.kind === 'hand';
        if (dep > (hand ? PAIR_HAND_TOL : PAIR_TOL)) { const key = a.n + ' x ' + b.n; if (!worst[key] || dep > worst[key].dep) worst[key] = { dep, key, at: lerp3(a.a, b.a, 0.5) }; }
      }
      const arr = Object.values(worst).sort((p, q) => q.dep - p.dep); if (arr.length) ev(t, 'actor-actor', X.name, Y.name, arr[0].dep, arr.slice(0, 3).map((w) => w.key + ' ' + Math.round(w.dep * 100) + 'cm').join('; '), arr[0].at);
    }
    // (b) actor vs obstacles (worst part per obstacle) and floor
    for (const X of bodies) {
      const worst = {};
      for (const pt of X.parts) {
        const n = max(1, ceil(len(sub(pt.b, pt.a)) / 0.06));
        for (let k = 0; k <= n; k++) {
          const p = lerp3(pt.a, pt.b, k / n);
          for (const o of OB) { const dep = sdfDepth(o, p, pt.r); if (dep > (pt.kind === 'hand' ? HAND_TOL : BODY_TOL) && (!worst[o.name] || dep > worst[o.name].dep)) worst[o.name] = { dep, part: pt.n, at: p }; }
        }
        if (pt.kind === 'foot') { const low = min(pt.a[1], pt.b[1]) - pt.r; if (low < -0.04 && (!worst.floor || -low > worst.floor.dep)) worst.floor = { dep: -low, part: pt.n, at: pt.a }; }
      }
      for (const [o, w] of Object.entries(worst)) ev(t, 'actor-object', X.name, o, w.dep, w.part, w.at);
    }
    // (c) hand / forearm through own torso, head, thighs
    for (const X of bodies) {
      if (X.kind === 'pet') continue;
      const hs = X.parts.filter((p) => p.kind === 'hand' || p.kind === 'forearm'); const bs = X.parts.filter((p) => p.kind === 'torso' || p.kind === 'head' || (p.kind === 'leg' && p.n.includes('Thigh')));
      let best = null; for (const h of hs) for (const b of bs) { const dep = h.r + b.r - segDist(h.a, h.b, b.a, b.b); if (dep > (h.kind === 'hand' ? 0.035 : 0.05) && (!best || dep > best.dep)) best = { dep, h: h.n, b: b.n, at: h.a }; }
      if (best) ev(t, 'hand-own-body', X.name, best.b, best.dep, best.h, best.at);
    }
    // (d) hand orientation, wrist, forearm twist; collect elbow/knee series
    for (const X of bodies) {
      if (X.kind === 'pet') continue; const P = X.P, B = X.B; const fr = P.dir(0, 0, 1); const fl = nrm([fr.x, 0, fr.z]);
      for (const s of SIDES) {
        const cb = calib[X.name + s]; const sh = B[s + 'Arm'], el = B[s + 'ForeArm'], w = B[s + 'Hand'], ix = B[s + 'HandIndex1'], tb = B[s + 'HandThumb1'];
        const fore = nrm(sub(w, el)), hd = nrm(sub(ix, w)); const nn = mul(nrm(crs(hd, sub(tb, w))), cb.sign);
        const ang = acos(min(1, max(-1, dot(fore, hd)))) * 180 / PI - cb.base; const flex = atan2(dot(hd, nn), dot(hd, fore)) * 180 / PI;
        if (ang > 70) ev(t, 'hand-wrist', X.name, s + 'Hand', (ang - 70) / 100, `wrist bend ${Math.round(ang)} deg (${flex < 0 ? 'backwards/dorsal' : 'palmar'})`);
        else if (flex < -50) ev(t, 'hand-wrist', X.name, s + 'Hand', (-flex - 50) / 100, `hand bent backwards (dorsal) ${Math.round(-flex)} deg`, w);
        const armL = len(sub(el, sh)) + len(sub(w, el)); const reach = dot(sub(w, sh), fl) / armL;
        stat(X.name, s + ' wrist bend deg', ang, t); stat(X.name, s + ' wrist dorsal deg', -flex, t); stat(X.name, s + ' palm.front while reaching', reach > 0.55 ? dot(nn, fl) : -1, t);
        stat(X.name, s + ' hand behind body (arm lengths)', -reach, t);
        if (reach < -0.3) ev(t, 'hand-behind', X.name, s + 'Hand', -reach - 0.3, `hand ${r4(-reach)} arm lengths behind the shoulder plane`, w);
        const pn = prevN[X.name + s]; prevN[X.name + s] = nn;
        if (pn && sameShot) { const turn = acos(min(1, max(-1, dot(pn, nn)))) * 180 / PI; stat(X.name, s + ' palm turn deg per step', turn, t); if (turn > 60) ev(t, 'hand-flip', X.name, s + 'Hand', (turn - 60) / 100, `palm turns ${Math.round(turn)} deg in one ${cfg.stepLabel}s step`, w); }
        if (reach > 0.55 && dot(nn, fl) > 0.72) ev(t, 'hand-palm-forward', X.name, s + 'Hand', dot(nn, fl) - 0.72, `palm faces forward away from body while reaching forward (reach ${r4(reach)}, palm.front ${r4(dot(nn, fl))})`, w);
        const fa = P.b[s + 'ForeArm'], ha = P.b[s + 'Hand'];
        const tw = twistAbout(deltaQ(X.name, fa), childPos(fa, s + 'Hand')) + twistAbout(deltaQ(X.name, ha), childPos(ha, s + 'HandIndex1'));
        stat(X.name, s + ' twist deg', abs(tw), t);
        if (abs(tw) > 100) ev(t, 'hand-twist', X.name, s + 'Hand', (abs(tw) - 100) / 100, `forearm+hand twist ${Math.round(tw)} deg`, w);
        (flexSeries[X.name + '.' + s + 'Elbow'] ||= []).push([t, rotvec(deltaQ(X.name, fa)), onCam(el)]);
        (flexSeries[X.name + '.' + s + 'Knee'] ||= []).push([t, rotvec(deltaQ(X.name, P.b[s + 'Leg'])), onCam(B[s + 'Leg'])]);
      }
    }
  };
  const post = () => { // elbow/knee reversed bends: flexion direction = mean rotation vector over the film; a clearly negative component bends the wrong way
    const out = [];
    for (const [key, arr] of Object.entries(flexSeries)) {
      const m = [0, 0, 0]; for (const [, v] of arr) { m[0] += v[0]; m[1] += v[1]; m[2] += v[2]; } const mm = nrm(m); const [who, joint] = key.split('.'); const lim = joint.includes('Elbow') ? 15 : 10;
      for (const [t, v, vis] of arr) { const a = dot(v, mm) * 180 / PI; if (a < -lim) out.push([r4(t), 'joint-reversed', who, joint, r4((-a - lim) / 100), `${joint} bends the wrong way ${Math.round(-a)} deg`, vis]); }
    }
    return out;
  };
  E.setSize(cfg.w, cfg.h);
  window.__ck = { stats: () => stats, run(t0, t1, step) { events.length = 0; for (let t = t0; t < t1 - 1e-6; t += step) sampleAt(t); return events.slice(); }, post, obstacles: OB.map((o) => o.name) };
  return { ok: true, obstacles: OB.length, actors: Object.keys(A), calib };
}

// ============================================================================ Node side: browser driver, merge, report
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9300 + Math.floor(Math.random() * 600); const prof = path.join(os.tmpdir(), `ep52-clear-${port}`);
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=800,600', ...GL_ARGS, '--mute-audio', 'about:blank'], { stdio: 'ignore' });
let ws; let id = 0; const pend = new Map();
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description || JSON.stringify(r.exceptionDetails)).slice(0, 900)); return r.result?.value; };
let OBST = null; if (process.argv.includes('--v2')) { const m = await import(pathToFileURL(path.join(ROOT, 'client/src/engine/' + (arg('set', 'Nick7Set.js')))).href); OBST = m.OBSTACLES; console.log('v2 obstacles from Nick7Set:', OBST.length); }
const events = []; let shots = []; var stats = {}; let obstacles = [];
try {
  let target; for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
  ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const p = pend.get(m.id); if (p) { pend.delete(m.id); p(m.result); } });
  await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 600, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${BASE}/#/project/${EP}/export` });
  const button = `[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generate Preview'))`;
  for (let i = 0; i < 160; i++) { await sleep(500); if (await evalJs(`!!${button}`)) break; } await evalJs(`${button}.click(), 1`);
  for (let i = 0; i < 800; i++) { await sleep(500); if (await evalJs(`!!window.__sceneEngine && !document.querySelector('.scene-overlay')`)) break; } await sleep(1000);
  const info = await evalJs(`(${pageMain.toString()})({w:320,h:180,stepLabel:${STEP},obst:${JSON.stringify(OBST)}})`);
  console.log(`stage ready: ${info.obstacles} obstacle volumes, actors ${info.actors.join(', ')} + pets`);
  const CH = 10;
  for (let t = T0; t < T1; t += CH) { events.push(...await evalJs(`window.__ck.run(${t}, ${Math.min(T1, t + CH)}, ${STEP})`)); process.stdout.write(`\r  sampled to ${Math.min(T1, t + CH).toFixed(0)} s, ${events.length} raw hits   `); }
  events.push(...await evalJs('window.__ck.post()')); console.log();
  shots = await evalJs(`window.__sceneEngine.times.map((x,i)=>[i+1,x.start,x.end,x.shot.title])`);
  obstacles = await evalJs('window.__ck.obstacles'); stats = await evalJs('window.__ck.stats()');
} catch (e) { console.error('FAILED', e.message); process.exitCode = 2; }
finally { try { ws?.close(); } catch {} proc.kill(); await sleep(400); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} }
if (process.exitCode === 2) process.exit(2);

// ---- merge hits into time intervals per (category, actor, object)
const GAP = STEP * 1.6 + 1e-6; const shotAt = (t) => (shots.find((x) => t >= x[1] && t < x[2]) || shots.at(-1))[0];
const groups = new Map();
for (const [t, cat, who, obj, depth, detail, vis] of events.sort((a, b) => a[0] - b[0])) {
  const key = `${cat}|${who}|${obj}`; const arr = groups.get(key) || []; const last = arr.at(-1);
  if (last && t - last.end <= GAP) { last.end = t; last.n++; last.vis = last.vis || vis; if (depth > last.worst) { last.worst = depth; last.tWorst = t; last.detail = detail; } }
  else arr.push({ cat, who, obj, start: t, end: t, n: 1, worst: depth, tWorst: t, detail, vis });
  groups.set(key, arr);
}
let intervals = [...groups.values()].flat().map((i) => ({ ...i, shot: shotAt(i.tWorst), dur: Math.round((i.end - i.start + STEP) * 100) / 100 }));
const isExempt = (i) => EXEMPT.find((x) => ((x[0] === i.who && (x[1] === i.obj || x[1] === '*')) || (x[1] === i.who && x[0] === i.obj)) && i.start >= x[2] - 0.05 && i.end <= x[3] + 0.05 && (!x[5] || x[5] === i.cat));
intervals = intervals.map((i) => { const x = isExempt(i); return x ? { ...i, exempt: x[4] } : i; });
const viol = intervals.filter((i) => !i.exempt && i.vis).sort((a, b) => b.worst - a.worst);
const offcam = intervals.filter((i) => !i.exempt && !i.vis).sort((a, b) => b.worst - a.worst);
const exempt = intervals.filter((i) => i.exempt);
const ANG = ['hand-wrist', 'hand-palm-forward', 'hand-twist', 'joint-reversed', 'hand-behind', 'hand-flip'];
const f1 = (x) => x.toFixed(1).padStart(6);
const amt = (i) => (i.cat === 'hand-palm-forward' ? `+${i.worst.toFixed(2)} cos` : ANG.includes(i.cat) ? (i.cat === 'hand-behind' ? `+${i.worst.toFixed(2)} arm` : `+${Math.round(i.worst * 100)} deg`) : `${(i.worst * 100).toFixed(1)} cm`);
const line = (i) => `${f1(i.start)} - ${f1(i.end)} s  shot ${String(i.shot).padStart(2)}  ${i.who.padEnd(9)} ${String(i.obj).padEnd(18)} worst ${amt(i).padEnd(10)} @${i.tWorst.toFixed(1)}s  ${i.detail}`;
const byCat = {}; for (const i of viol) (byCat[i.cat] ||= []).push(i);
const L = [];
L.push(`EP52 CLEARANCE GATE  ${new Date().toISOString().slice(0, 16)}  server ${BASE}  step ${STEP}s  ${T0}-${T1}s  ${obstacles.length} obstacle volumes`);
L.push(`RESULT: ${viol.length ? 'FAIL' : 'PASS'}  ${viol.length} violation intervals (${exempt.length} exempt intentional, ${offcam.length} more intervals only OFF-CAMERA)`);
for (const [c, a] of Object.entries(byCat)) L.push(`  ${c.padEnd(18)} ${a.length} intervals, ${a.reduce((s, i) => s + i.n, 0)} samples`);
L.push('');
L.push('TOP 15 WORST (clearance categories, by depth):');
viol.filter((i) => ['actor-actor', 'actor-object', 'hand-own-body'].includes(i.cat)).slice(0, 15).forEach((i) => L.push('   ' + line(i)));
L.push('');
const names = { 'actor-actor': 'ACTOR THROUGH ACTOR (capsule overlap)', 'actor-object': 'ACTOR THROUGH FURNITURE / SCENERY (cm into the volume)', 'hand-own-body': 'HAND / FOREARM THROUGH OWN BODY OR HEAD', 'hand-wrist': 'WRIST BENT TOO FAR / HAND BENT BACKWARDS', 'hand-palm-forward': 'PALM FACES FORWARD WHILE REACHING FORWARD (hand turned backwards)', 'hand-twist': 'FOREARM+HAND TWIST BEYOND 100 DEG', 'hand-behind': 'HAND FAR BEHIND THE BODY (arm swung backwards)', 'hand-flip': 'PALM SNAPS OVER (turn above 60 deg in one 0.1 s step = hand flips/pops)', 'joint-reversed': 'ELBOW / KNEE BENDS THE WRONG WAY' };
for (const [c, a] of Object.entries(byCat)) {
  L.push(`== ${names[c] || c}`);
  if (c === 'actor-object') { const g = {}; for (const i of a) (g[i.obj] ||= []).push(i); for (const [o, arr] of Object.entries(g).sort((x, y) => Math.max(...y[1].map((i) => i.worst)) - Math.max(...x[1].map((i) => i.worst)))) { L.push(`-- ${o}  (${arr.length} intervals)`); arr.sort((x, y) => x.start - y.start).forEach((i) => L.push('   ' + line(i))); } }
  else a.sort((x, y) => x.start - y.start).forEach((i) => L.push('   ' + line(i)));
  L.push('');
}
if (offcam.length) { L.push('== OFF-CAMERA ONLY (the contact point is outside the frame of the shot camera; not counted as FAIL)'); offcam.sort((x, y) => x.start - y.start).forEach((i) => L.push('   ' + line(i))); L.push(''); }
if (exempt.length) { L.push('== EXEMPT (documented intentional contacts)'); exempt.forEach((i) => L.push('   ' + line(i) + `  [${i.exempt}]`)); L.push(''); }
L.push('HAND MEASURES (max over the whole film, [value, time]); limits: wrist bend 70 deg, dorsal 50 deg, twist 100 deg, palm.front 0.72:');
for (const [w, o] of Object.entries(stats || {})) L.push('   ' + w.padEnd(8) + Object.entries(o).map(([k, v]) => `${k} ${v[0]}@${v[1]}`).join(' | '));
L.push('');
L.push('LIMITS: bodies are capsules/spheres built from skeleton bones (not the skinned mesh): clothing, hair, beard, hat, cloth and fingers are not measured (hands have only Index1 and Thumb1 bones, so finger curl cannot be measured). Furniture is boxes/cones from Nick6Set.js sizes (rounded corners, rolls, legs approximated). Not modelled: roof, sleigh, deer vs scenery, stockings, presents, held props (quilt, skates, doll, book, teddy), the front door leaf, basket wall, bedroom ceiling. Hands may touch objects up to 3 cm; seat/nest/bed allow a 5-7 cm cushion sink. Palm side is calibrated from the rest pose.');
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'clearance-report.txt'), L.join('\n'));
fs.writeFileSync(path.join(OUT, 'clearance-report.json'), JSON.stringify({ result: viol.length ? 'FAIL' : 'PASS', url: BASE, step: STEP, range: [T0, T1], counts: Object.fromEntries(Object.entries(byCat).map(([c, a]) => [c, a.length])), violations: viol, offCamera: offcam, handStats: stats, exempt, obstacles }, null, 1));
console.log(L.slice(0, 26).join('\n')); console.log(`\nfull report: ${path.join(OUT, 'clearance-report.txt')}`);
process.exit(viol.length ? 1 : 0);
