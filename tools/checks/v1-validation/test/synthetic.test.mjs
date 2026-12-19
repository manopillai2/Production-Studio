// Unit tests of the eight V1 validation checks on SYNTHETIC frames (no stage, no server): each check must pass a clean case and
// catch a planted defect with the right issue, severity and time range.   usage: node tools/checks/v1-validation/test/synthetic.test.mjs
import assert from 'node:assert/strict';
import { validate } from '../index.mjs';
import * as movement from '../movement.mjs';
import * as feet from '../foot-sliding.mjs';
import * as clipping from '../clipping.mjs';
import * as attachment from '../attachment.mjs';
import * as gaze from '../gaze.mjs';
import * as animals from '../animals.mjs';
import * as faces from '../faces.mjs';
import * as contact from '../contact.mjs';
import { predictStep } from '../movement.mjs';

const FPS = 24; let pass = 0; const fails = [];
const test = (name, fn) => { try { fn(); pass++; console.log(`ok   ${name}`); } catch (e) { fails.push(name); console.log(`FAIL ${name}\n     ${e.message.split('\n')[0]}`); } };
const has = (r, issue, sev) => r.findings.some((f) => f.issue === issue && (!sev || [].concat(sev).includes(f.severity)));
const times = (dur) => Array.from({ length: Math.round(dur * FPS) }, (_, i) => i / FPS);
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; const mat = (p) => { const m = ID.slice(); m[12] = p[0]; m[13] = p[1]; m[14] = p[2]; return m; };

// ---------------------------------------------------------------- a walking adult (analytic gait), good or with planted defects
const L = 0.9, ANK = 0.08, TOE = 0.03, HIPX = 0.09;
function knee(h, a, Lh) { const d = Math.hypot(a[0] - h[0], a[1] - h[1], a[2] - h[2]); const m = [(h[0] + a[0]) / 2, (h[1] + a[1]) / 2, (h[2] + a[2]) / 2]; const off = Math.sqrt(Math.max(0, Lh * Lh - (d / 2) ** 2)); return [m[0], m[1], m[2] + off]; }
function person(t, o = {}) {
  const v = o.v ?? 1.2; const s = o.step ?? predictStep(L, v); const c = v / s; const Tc = 2 / c; const walking = o.walk !== false;
  const z = walking ? v * t : 0; const H = ANK + 0.97 * L; const bob = o.bob === false || !walking ? 0 : 0.025;
  const ph = (t / Tc) % 1; const hipY = H - bob * Math.cos(2 * Math.PI * 2 * ph); const hips = [0, hipY, z];
  const j = { Hips: hips }; const st = {};
  for (const [side, sx, off] of [['Left', HIPX, 0], ['Right', -HIPX, 0.5]]) {
    const p = (t / Tc + off) % 1; const k = Math.floor(t / Tc + off); let az, ay = ANK; let on;
    if (!walking) { az = 0; on = true; }
    else if (o.skate) { az = z + (p < 0.6 ? 0.25 - p * 0.5 : -0.05 + (p - 0.6) * 0.75); on = p < 0.6; }
    else if (p < 0.6) { az = v * (k * Tc - off * Tc + 0.3 * Tc); on = true; }
    else { const u = (p - 0.6) / 0.4; const e = u * u * (3 - 2 * u); az = v * ((k + e) * Tc - off * Tc + 0.3 * Tc); ay = ANK + (o.stiff ? 0.005 : 0.15 * L) * Math.sin(Math.PI * u); on = false; }
    const up = [sx, hipY, z]; const an = [sx, ay - (o.sink && side === 'Left' ? 0.03 : 0), az];
    j[`${side}UpLeg`] = up; j[`${side}Foot`] = an; j[`${side}ToeBase`] = [sx, ay - (ANK - TOE), az + 0.12]; j[`${side}Leg`] = knee(up, an, L / 2); st[side] = on;
  }
  const yaw = o.flatPelvis ? 0 : 5 * Math.sin(2 * Math.PI * ph); const list = o.flatPelvis ? 0 : 4 * Math.sin(2 * Math.PI * ph);
  Object.assign(j, { Spine2: [0, hipY + 0.4, z], Neck: [0, hipY + 0.55, z], Head: [0, hipY + 0.6, z], LeftHand: [0.25, hipY - 0.05, z + 0.1 * Math.sin(2 * Math.PI * ph)], RightHand: [-0.25, hipY - 0.05, z - 0.1 * Math.sin(2 * Math.PI * ph)], LeftForeArm: [0.24, hipY + 0.2, z], RightForeArm: [-0.24, hipY + 0.2, z], LeftArm: [0.2, hipY + 0.45, z], RightArm: [-0.2, hipY + 0.45, z] });
  const headFwd = o.headFwd ? o.headFwd(t) : [0, 0, 1];
  return { root: [0, 0, z], heading: 0, j, g: { Left: [0, 0], Right: [0, 0] }, stance: null, pelvisYaw: yaw, chestYaw: 0, pelvisList: list, head: { p: [0, hipY + 0.7, z], fwd: headFwd }, eye: null, eyeYaw: null, eyePitch: null, gaze: o.gaze ? o.gaze(t) : null, face: o.face ? o.face(t) : null, palms: { Left: j.LeftHand, Right: j.RightHand }, holds: o.holds ? o.holds(t) : [] };
}
const metaP = (extra = {}) => ({ fps: FPS, cuts: [], people: { ann: { kind: 'adult', height: 1.7, leg: L, hipX: HIPX, ankleY: ANK, toeY: TOE, playRate: 1, walks: [], ...extra } }, animals: {}, singers: [] });
const film = (dur, fn) => times(dur).map((t) => ({ t, shot: 0, people: { ann: fn(t) }, animals: {}, objects: {} }));

test('movement: a clean Froude-scaled walk passes stride, cadence, pelvis, knee', () => {
  const r = movement.check(film(8, (t) => person(t)), metaP());
  for (const i of ['stride-vs-leg', 'cadence-for-age', 'stiff-knee', 'pelvis-rotation', 'no-vertical-bob', 'speed-scaled-capture']) assert.ok(!has(r, i), `${i}: ${JSON.stringify(r.findings.find((f) => f.issue === i))}`);
  const w = r.numbers.ann.walks[0]; assert.ok(w.stepRatio > 0.9 && w.stepRatio < 1.1, `stepRatio ${w.stepRatio}`);
});
test('movement: stiff, flat, gliding walk and a x1.35 adult capture on a toddler are flagged', () => {
  const m = metaP({ kind: 'toddler', playRate: 1.35, walks: [{ clip: 'walk_brisk', clipAge: 'adult', from: 0, to: 8, k: 1.3 }] });
  const r = movement.check(film(8, (t) => person(t, { stiff: true, bob: false, flatPelvis: true, step: 0.35 })), m);
  for (const [i, s] of [['stiff-knee', ['medium', 'high']], ['no-vertical-bob'], ['pelvis-rotation'], ['speed-scaled-capture', 'high'], ['stretched-stride', 'high']]) assert.ok(has(r, i, s), `missing ${i}`);
  assert.ok(has(movement.check(film(8, (t) => person(t, { step: 0.33 })), metaP()), 'stride-vs-leg', 'high'), 'short steps for the leg');
  assert.equal(r.status, 'FAIL');
});
test('movement: turn rate and a crouch without knee bend are flagged', () => {
  const fr = film(6, (t) => { const p = person(t, { walk: false }); p.heading = t > 2 && t < 2.5 ? (t - 2) * 2 * Math.PI : t >= 2.5 ? Math.PI : 0; if (t > 4 && t < 5.5) { const d = 0.3; for (const k of Object.keys(p.j)) p.j[k] = [p.j[k][0], p.j[k][1] - d, p.j[k][2]]; } /* the whole body sinks: hips down, knees straight */ return p; });
  const r = movement.check(fr, metaP()); assert.ok(has(r, 'turn-rate', 'high'), 'turn-rate'); assert.ok(has(r, 'crouch-knees', 'high'), 'crouch-knees'); assert.ok(has(r, 'crouch-drop'), 'crouch-drop');
});
test('foot sliding: clean stances pass, a skating walk is flagged per stance with times', () => {
  const ok = feet.check(film(6, (t) => person(t)), metaP()); assert.ok(!has(ok, 'foot-slide'), JSON.stringify(ok.findings[0]));
  const bad = feet.check(film(6, (t) => person(t, { skate: true })), metaP()); assert.ok(has(bad, 'foot-slide', ['high', 'critical']), 'slide'); assert.match(bad.findings[0].at, /^\d:\d\d\.\d-\d:\d\d\.\d$/);
});
test('clipping: no report = high; a visible finding = FAIL; a foot 3 cm below the floor is flagged', () => {
  const fr = film(2, (t) => person(t, { walk: false, sink: true }));
  const r0 = clipping.check(fr, metaP()); assert.ok(has(r0, 'no-clipping-report', 'high')); assert.ok(has(r0, 'below-floor'));
  const rep = { status: 'FAIL', failures: ['1 visible'], coverage: { tauCm: { self: 1.5 } }, findings: [{ id: 'x', from: 1, to: 1.2, shot: 0, a: 'ann', b: 'ann', aPart: 'hand', bPart: 'robe', depthCm: 2.4, visible: true, cat: 'self' }] };
  const r1 = clipping.check(film(2, (t) => person(t, { walk: false })), { ...metaP(), clipping: { report: rep, gate: null } }); assert.equal(r1.status, 'FAIL'); assert.ok(r1.findings.some((f) => f.issue === 'clip:self' && f.at === '0:01.0-0:01.2'));
});
test('attachment: a held box in the hand passes; one frame of lag, a 4 cm gap and a float after release are flagged', () => {
  const box = [[-0.05, -0.05, -0.05], [0.05, 0.05, 0.05]]; const geo = { box1: { box, cloud: [] } };
  const mk = (lag, gapZ, floatY) => { const fr = film(6, (t) => { const p = person(t, { walk: false }); const ph = 0.3 * Math.sin(t * 2); p.j.LeftHand = [0.25 + ph, 1.0, 0.3]; p.palms.Left = p.j.LeftHand; return p; });
    fr.forEach((f, i) => { const src = fr[Math.max(0, i - lag)].people.ann.palms.Left; const held = f.t < 4; const pos = held ? [src[0], src[1] - 0.05 - 0.012 - gapZ, src[2]] : [0.4, 0.75 + floatY, 0.3]; f.objects.box1 = { kind: 'prop', p: pos, m: mat(pos), box, bottom: pos[1] - 0.05, support: held ? null : 0.7, heldBy: held ? { who: 'ann', hand: 'Left', mode: 'held' } : null }; }); return fr; };
  const ok = attachment.check(mk(0, 0, 0), { ...metaP(), objectGeometry: geo }); assert.ok(!has(ok, 'object-lag') && !has(ok, 'grip-gap') && !has(ok, 'floating-object'), JSON.stringify(ok.findings.slice(0, 2)));
  const bad = attachment.check(mk(1, 0.04, 0.04), { ...metaP(), objectGeometry: geo }); assert.ok(has(bad, 'object-lag', 'high'), 'lag'); assert.ok(has(bad, 'grip-gap', 'high'), 'gap'); assert.ok(has(bad, 'floating-object', 'high'), 'float');
});
test('gaze: on-target head passes; off-target, slow and shaking heads are flagged', () => {
  const tgt = [0, 1.6, 3]; const g = () => ({ name: 'baby', p: tgt, w: 0.9 });
  const ok = gaze.check(film(6, (t) => person(t, { walk: false, gaze: g, headFwd: () => { const h = person(0, { walk: false }).head.p; const d = [tgt[0] - h[0], tgt[1] - h[1], tgt[2] - h[2]]; return d; } })), metaP());
  assert.equal(ok.numbers.ann.hitRate, 1);
  const off = gaze.check(film(6, (t) => person(t, { walk: false, gaze: g, headFwd: () => [1, 0, 0.3] })), metaP()); assert.ok(has(off, 'gaze-hit-rate', 'high'));
  const sh = gaze.check(film(6, (t) => person(t, { walk: false, headFwd: (tt) => { const a = 8 * Math.sin(2 * Math.PI * 2 * tt) * Math.PI / 180; return [Math.sin(a), 0, Math.cos(a)]; } })), metaP()); assert.ok(has(sh, 'head-shake'), 'shake');
});
test('animals: a breathing, glancing dog passes; a static breathless cow and a floating paw are flagged', () => {
  const fr = times(30).map((t) => ({ t, shot: 0, people: {}, objects: {}, animals: {
    dog: { species: 'dog', root: [0, 0, 0], heading: 0, feet: { FL: [0.1, 0, 0.2], FR: [-0.1, 0, 0.2], BL: [0.1, 0, -0.2], BR: [-0.1, 0, -0.2] }, footH: { FL: 0, FR: 0, BL: 0, BR: 0 }, head: [0, 0.4, 0.3], headYaw: 20 * Math.sin(t / 3) + (Math.floor(t / 7) % 2) * 20, headPitch: 3 * Math.sin(t), breath: Math.sin(2 * Math.PI * 0.4 * t), eyes: 1, ears: 0, tail: 10 * Math.sin(t * 3), posture: 'stand', asleep: false },
    cow: { species: 'cow', root: [3, 0, 0], heading: 0, feet: { FL: [0, 0, 0], FR: [0, 0, 0], BL: [0, 0, 0], BR: [0, 0, 0] }, footH: { FL: t > 10 && t < 12 ? 0.045 : 0, FR: 0, BL: 0, BR: 0 }, head: [3, 1, 1], headYaw: 0, headPitch: 0, breath: 0, eyes: 1, ears: 0, tail: 0, posture: 'stand', asleep: false } } }));
  const r = animals.check(fr, { fps: FPS, cuts: [], people: {}, animals: { dog: { species: 'dog' }, cow: { species: 'cow' } } });
  const dog = r.findings.filter((f) => f.who === 'dog' && f.severity !== 'low'); assert.equal(dog.length, 0, JSON.stringify(dog[0])); assert.ok(r.numbers.dog.breathsPerMin.every((b) => Math.abs(b - 24) < 2), `${r.numbers.dog.breathsPerMin}`);
  assert.ok(r.findings.some((f) => f.who === 'cow' && f.issue === 'no-breathing')); assert.ok(r.findings.some((f) => f.who === 'cow' && f.issue === 'static-pose' && f.severity === 'high')); assert.ok(r.findings.some((f) => f.who === 'cow' && f.issue === 'paw-floating' && f.at === '0:10.0-0:12.0'));
});
test('faces: regular blinks pass; a 30 s stare, mouthing and a 150 ms late lip-sync are flagged', () => {
  const env = Array.from({ length: 60 * 40 }, (_, i) => { const t = i / 60; return t > 5 && t < 35 ? Math.max(0, Math.sin(2 * Math.PI * 1.3 * t) + 0.3 * Math.sin(2 * Math.PI * 3.1 * t)) : 0; });
  const envAt = (t) => { const x = t * 60, i = Math.floor(x); return i < 0 || i >= env.length - 1 ? 0 : env[i] + (env[i + 1] - env[i]) * (x - i); };
  const blink = (t, every) => (every && (t % every) < 0.15 ? 1 : 0);
  const fr = times(40).map((t) => ({ t, shot: 0, animals: {}, objects: {}, people: {
    ann: person(t, { walk: false, face: (tt) => ({ blink: blink(tt, 3.5), mouth: Math.min(1, envAt(tt - 0.15) * 0.8), smile: 0.4 + 0.2 * Math.sin(tt / 2), brow: 0.1, wide: 0, squint: 0.1 }) }),
    bob: person(t, { walk: false, face: (tt) => ({ blink: tt < 30 ? 0 : blink(tt, 3), mouth: tt > 20 && tt < 21 ? 0.3 : 0, smile: 0.4 + 0.1 * Math.sin(tt), brow: 0.1, wide: 0, squint: 0.1 }) }) } }));
  const m = { fps: FPS, cuts: [], people: { ann: { kind: 'adult', height: 1.6 }, bob: { kind: 'adult', height: 1.7 } }, singers: ['ann'], vocal: { rate: 60, env, lines: [[5, 35]] } };
  const r = faces.check(fr, m);
  assert.ok(Math.abs(r.numbers.ann.lipLagMs - 150) <= 20, `lag ${r.numbers.ann.lipLagMs}`); assert.ok(has(r, 'lip-sync-lag'), 'lag finding');
  assert.ok(r.findings.some((f) => f.who === 'bob' && f.issue === 'stare')); assert.ok(r.findings.some((f) => f.who === 'bob' && f.issue === 'mouthing' && f.severity === 'high'));
  assert.ok(!r.findings.some((f) => f.who === 'ann' && (f.issue === 'stare' || f.issue === 'blink-rate')), 'ann blinks fine');
});
test('contact: a declared rim touch resting on the surface passes; hovering 3 cm and 3 cm inside are flagged', () => {
  const rim = { kind: 'set', p: [0, 0.3, 1], aabb: [[-0.5, 0, 0.8], [0.5, 0.6, 1.2]], bottom: 0, support: 0, heldBy: null };
  const mk = (dy) => film(4, (t) => { const p = person(t, { walk: false, holds: () => [{ hand: 'Left', object: 'rim', w: 1, miss: 0 }] }); p.palms.Left = [0.2, 0.6 + 0.0105 + dy, 1.0]; return p; }).map((f) => ({ ...f, objects: { manger: rim } }));
  const m = { ...metaP(), declaredTouchKinds: { rim: 'manger' } };
  const ok = contact.check(mk(0), m); assert.ok(!has(ok, 'contact-hover') && !has(ok, 'contact-inside'), JSON.stringify(ok.findings[0]));
  assert.ok(has(contact.check(mk(0.04), m), 'contact-hover', 'high')); assert.ok(has(contact.check(mk(0.02), m), 'contact-hover', 'medium')); assert.ok(has(contact.check(mk(-0.045), m), 'contact-inside', 'high'));
});
test('index: all eight areas run and summarise', () => {
  const V = validate(film(4, (t) => person(t)), { ...metaP(), clipping: { report: { status: 'PASS', findings: [], coverage: {} }, gate: null } });
  assert.equal(V.areas.length, 8); assert.ok(V.areas.every((a) => a.status !== 'ERROR'), V.areas.filter((a) => a.status === 'ERROR').map((a) => a.error).join('\n')); assert.ok(typeof V.summary.areas.movement.line === 'string');
});
console.log(`\n${pass} passed, ${fails.length} failed${fails.length ? ': ' + fails.join('; ') : ''}`);
process.exit(fails.length ? 1 : 0);
