// Episode 60 "Ringa Ringa Little Roses": the seven hero butterflies BF1-BF7 (PLAN.md Act 3/4, PLAN-C R1 option 1, BUILD-CONTRACT SET).
// Everything is a pure function of song time (update(t)); nothing is random at run time. Wingspan 0.14 m (oversized), two-sided wing textures
// (upper side bright, underside = the colour of the rose it rests on), states folded / open-rest / flight (flap 6 Hz), scripted paths <= 1.2 m/s.
// NO ambient flying things before 62.0 s: every butterfly sits on its rose (folded) until its scripted take-off.
// Metres, y up, +x east, +z south; heading 0 faces +z, 90 = +x (rotation.y = heading). Local frame of a butterfly: body along +z, wings out along +/-x.
import * as THREE from 'three';
import { wingTex, wingOutline, WING, glowTex } from './Rose60Tex.js';

const { PI, sin, cos, atan2, hypot, abs, max, min, exp } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const lerp = (a, b, k) => a + (b - a) * k;

/** the sun of PLAN-C D1 (one fixed key light), used for the wing glow when the caller gives no sun */
export const SUN = V(0.5, 0.8, 0.5).normalize();
/** ring centre C and the ring of PLAN.md (above the heads) */
export const C = { x: -0.60, z: -0.70 };
export const RING = { r: 0.9, y: 1.75 };

/** rose colours of the six bushes (PLAN-C colour script) and the bush each butterfly rests on */
export const ROSE = { B1: '#F6F4F0', B2: '#F49AC0', B3: '#F6D85A', B4: '#D8344A', B5: '#F27C6A', B6: '#D8A0D8' };
export const COLORS = { BF1: '#3C7DF0', BF2: '#F0404A', BF3: '#FFE04A', BF4: '#4CCB6A', BF5: '#FF9A3A', BF6: '#9A6AF0', BF7: '#FF8AC8' };
export const BUSH_OF = { BF1: 'B3', BF7: 'B3', BF3: 'B2', BF4: 'B4', BF5: 'B5', BF6: 'B6', BF2: 'B1' };
/** rest marks (PLAN.md Set): x, y (body centre, on top of the rest bloom), z */
export const REST = { BF1: [-0.15, 0.74, -3.12], BF7: [0.25, 0.73, -3.15], BF3: [-1.85, 1.06, -2.60], BF4: [1.75, 1.01, -2.65], BF5: [2.95, 0.91, -1.15], BF6: [3.05, 1.11, 1.05], BF2: [-2.70, 0.96, 1.75] };
export const IDS = ['BF1', 'BF2', 'BF3', 'BF4', 'BF5', 'BF6', 'BF7'];

/** the timeline of the contract (song seconds) */
export const TIMES = {
  discovery: 55.5, riseStart: 62.0, riseEnd: 64.5,
  open: { BF7: 65.0, BF5: 65.7, BF6: 66.4, BF2: 67.1, BF3: 67.8, BF4: 68.5 },
  ringComplete: 73.62, rainbow: 76.14, rise: 78.40, settle: 87.2,
  nose: 98.18, lift: 101.22, backOnB3: 103.0, overC: 119.5,
};
/** Nico in the break-2 V (PLAN.md) and the reveal point of PLAN-C R6: 0.25-0.35 m in front of, 0.10-0.15 m east of his eye */
export const NICO_V = { x: -0.25, z: -2.60, h: 167 };
export const NICO_EYE_Y = 0.98;
const fwdV = V(sin(NICO_V.h * PI / 180), 0, cos(NICO_V.h * PI / 180));
export const REVEAL = V(NICO_V.x + fwdV.x * 0.30 + 0.12, NICO_EYE_Y, NICO_V.z + fwdV.z * 0.30);
/** default nose perch (Nico in the four-way arc, mark V2): used when no head bone is bound; the stage should call boundTo(...) */
export const NOSE_DEFAULT = V(-0.93 + sin(12 * PI / 180) * 0.15, 0.955, -1.49 + cos(12 * PI / 180) * 0.15);
const OVER_C = V(C.x, 2.5, C.z);

// ------------------------------------------------------------------ motion helpers
/** trapezoid ease: fraction of the distance covered after t of T seconds, accelerating and braking for `a` s (peak speed = length / (T - a)) */
function trap(t, T, a) {
  if (t <= 0) return 0; if (t >= T) return 1; a = min(a, T / 2); const v = 1 / (T - a);
  if (t < a) return 0.5 * v * t * t / a;
  if (t > T - a) { const r = T - t; return 1 - 0.5 * v * r * r / a; }
  return 0.5 * v * a + v * (t - a);
}
/** integral of smoothstep, so a rotation can start from rest without a kink */
const G = (x) => (x <= 0 ? 0 : x <= 1 ? x * x * x - x * x * x * x / 2 : x - 0.5);
const RING_W = 0.30, RING_TAU = 1.5; // rad/s once the ring is complete (0.27 m/s at r 0.9)
/** ring rotation phase (clockwise seen from above; starts turning at 73.62) */
const ringPhase = (t) => RING_W * RING_TAU * G((t - TIMES.ringComplete) / RING_TAU);
const ringY = (t) => RING.y + 1.05 * smooth((t - TIMES.rise) / 3.0); // 1.75 -> 2.8 m from 78.40 (0.35 m/s)

function curveOf(pts) { return new THREE.CatmullRomCurve3(pts, false, 'centripetal'); }
const hOf = (dx, dz) => atan2(dx, dz);
const angDiff = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };

/** slot angles on the ring: sort by the bearing of the rest mark from C and spread evenly, choosing the rotation that moves them least */
function slotAngles() {
  const ids = IDS.slice().sort((a, b) => atan2(REST[a][2] - C.z, REST[a][0] - C.x) - atan2(REST[b][2] - C.z, REST[b][0] - C.x));
  const bear = ids.map((id) => atan2(REST[id][2] - C.z, REST[id][0] - C.x));
  let best = null;
  for (let base = 0; base < 360; base += 1) for (let shift = 0; shift < 7; shift++) {
    let cost = 0; ids.forEach((id, i) => { const a = (base * PI / 180) + ((i + shift) % 7) * 2 * PI / 7; cost += abs(angDiff(a, bear[i])); });
    if (!best || cost < best.cost) best = { cost, base, shift };
  }
  const out = {}; ids.forEach((id, i) => { out[id] = (best.base * PI / 180) + ((i + best.shift) % 7) * 2 * PI / 7; }); return out;
}
export const SLOT = slotAngles();

// ------------------------------------------------------------------ the script of one butterfly: a list of pieces {a, b, f(t) -> state}
// state: { x, y, z, h (heading), o (openness 0 folded .. 1 open), fl (flap 0..1), bound }
const S_ = (x, y, z, h, o, fl) => ({ x, y, z, h, o, fl });
const breath = (t, ph) => 0.9 + 0.1 * sin(t * 1.9 + ph);

/** sits at p; o(t) gives the openness */
function rest(a, b, p, h, o) { return { a, b, f: (t) => S_(p[0], p[1], p[2], h, o(t), 0) }; }
/** flight along a path through `pts`, from time a to b; the first/last 0.3-0.45 s open the wings / settle them */
function fly(a, b, pts, { ramp = 0.35, fromO = 1, toO = 1, endH = null, bob = 0.012, ph = 0 } = {}) {
  const cv = curveOf(pts); const T = b - a; const len = cv.getLength();
  const endTan = cv.getTangentAt(1); const hEnd = endH == null ? hOf(endTan.x, endTan.z) : endH;
  const piece = { a, b, len, peak: len / (T - min(ramp, T / 2)), f: (t) => {
    const s = t - a; const u = trap(s, T, ramp); const p = cv.getPointAt(clamp(u)); const tg = cv.getTangentAt(clamp(u));
    const takeoff = smooth(s / 0.35), land = 1 - smooth((t - (b - 0.45)) / 0.45); const fl = takeoff * land;
    const o = s < 0.35 ? lerp(fromO, 1, smooth(s / 0.25)) : t > b - 0.45 ? lerp(1, toO, smooth((t - (b - 0.45)) / 0.45)) : 1;
    let h = hOf(tg.x, tg.z); if (endH != null && t > b - 0.6) h += angDiff(hEnd, h) * smooth((t - (b - 0.6)) / 0.6); // turn to the rest heading while settling
    return S_(p.x, p.y + bob * sin(2 * PI * 1.7 * t + ph) * fl, p.z, h, o, fl);
  } };
  piece.endH = hEnd; return piece;
}
/** hovering around p (flapping), a small Lissajous of radius rr */
function hover(a, b, p, h, rr = 0.03, ph = 0) {
  return { a, b, f: (t) => S_(p.x + rr * sin(t * 1.3 + ph), p.y + rr * 0.7 * sin(t * 1.9 + ph * 2), p.z + rr * cos(t * 1.1 + ph), h + 0.25 * sin(t * 0.7 + ph), 1, 1) };
}
/** a place on the ring: angle = slot + ring phase; radius r(t) and height y(t) */
function ringPos(id, t, r, y, extraAng = 0) {
  const phi = SLOT[id] + ringPhase(t) + extraAng;
  return V(C.x + r * cos(phi), y, C.z + r * sin(phi));
}
function orbit(a, b, id, rf, yf, ph = 0) {
  return { a, b, f: (t) => {
    const k = smooth((t - a) / 1.0); const p = ringPos(id, t, rf(t), yf(t));
    const p2 = ringPos(id, t + 0.05, rf(t + 0.05), yf(t + 0.05)); const hd = hOf(p2.x - p.x, p2.z - p.z);
    const mov = hypot(p2.x - p.x, p2.z - p.z) > 1e-4;
    return S_(p.x, p.y + 0.04 * sin(t * 1.6 + ph) * k, p.z, mov ? hd : atan2(-sin(SLOT[id]), cos(SLOT[id])), 1, 1);
  } };
}
const restH = (id) => (id === 'BF1' || id === 'BF3' || id === 'BF5' || id === 'BF2' ? PI / 2 : -PI / 2); // body along x: the wing planes face north / south

/** builds the piece list of one butterfly */
function script(id) {
  const rp = REST[id]; const P = []; const rv = V(...rp); const H0 = restH(id); const ph = IDS.indexOf(id) * 1.7;
  if (id === 'BF1') {
    // discovery pulse at 55.5 (opens, closes once), then folded until the rise
    P.push(rest(0, TIMES.riseStart, rp, H0, (t) => smooth((t - 55.5) / 0.25) * (1 - smooth((t - 56.0) / 0.35))));
    const toEye = fly(TIMES.riseStart, TIMES.riseEnd, [rv, V(rp[0] + 0.02, rp[1] + 0.10, rp[2] + 0.07), V(REVEAL.x - 0.03, REVEAL.y - 0.07, REVEAL.z + 0.03), REVEAL.clone()], { ramp: 0.6, fromO: 0, ph });
    P.push(toEye);
    const hv = hover(TIMES.riseEnd, 67.4, REVEAL, hOf(-fwdV.x, -fwdV.z), 0.03, ph); P.push(hv);
    const slot = ringPos('BF1', 72.9, RING.r, RING.y);
    const away = V(REVEAL.x + (slot.x - REVEAL.x) * 0.45, 1.75, REVEAL.z + (slot.z - REVEAL.z) * 0.45);
    P.push(fly(67.4, 72.9, [REVEAL.clone(), V(REVEAL.x + 0.1, REVEAL.y + 0.35, REVEAL.z + 0.35), away, slot], { ramp: 0.8, ph }));
    // ring, rising with the others, then hovering near the ring in break 3 (radius grows, height settles at 2.3 m) until the nose approach
    const rf = (t) => RING.r + 0.55 * smooth((t - 83.0) / 5.0), yf = (t) => ringY(t) - 0.5 * smooth((t - 83.0) / 5.0);
    P.push(orbit(72.9, 94.0, 'BF1', rf, yf, ph));
    const from = ringPos('BF1', 94.0, rf(94.0), yf(94.0));
    const nose = NOSE_DEFAULT; const above = V(nose.x, nose.y + 0.45, nose.z + 0.38);
    P.push(fly(94.0, TIMES.nose, [from, V(lerp(from.x, nose.x, 0.45), 1.75, lerp(from.z, nose.z, 0.45)), above, nose.clone()], { ramp: 0.5, toO: 0, ph }));
    const perchH = 12 * PI / 180 + PI / 2; // wings face the lens (the lens stands 25-35 deg off the front of the face)
    P.push({ a: TIMES.nose, b: TIMES.lift, perch: true, f: () => S_(nose.x, nose.y, nose.z, perchH, 0, 0) });
    P.push(fly(TIMES.lift, TIMES.backOnB3, [nose.clone(), V(lerp(nose.x, rp[0], 0.5), lerp(nose.y, rp[1], 0.5) + 0.12, lerp(nose.z, rp[2], 0.5)), rv], { ramp: 0.1, fromO: 0, toO: 1, endH: H0, ph }));
    P.push(rest(TIMES.backOnB3, TIMES.overC, rp, H0, (t) => breath(t, ph)));
    P.push(fly(TIMES.overC, 124.5, [rv, V(rp[0] - 0.1, rp[1] + 0.6, rp[2] + 0.35), V(lerp(rp[0], OVER_C.x, 0.55), 1.7, lerp(rp[2], OVER_C.z, 0.55)), OVER_C.clone()], { ramp: 0.8, fromO: 1, ph }));
    P.push({ a: 124.5, b: 1e9, f: (t) => { const k = smooth((t - 124.5) / 2.0); return S_(OVER_C.x + 0.10 * sin(t * 0.8) * k, OVER_C.y + 0.06 * sin(t * 0.55) * k, OVER_C.z + 0.08 * (cos(t * 0.7) - 1) * k, 0.6 + 0.4 * sin(t * 0.4), 1, 1); } });
    return P;
  }
  // the six that open on the bushes at 65.0-68.5 (order of PLAN-C R1 option 1)
  const tOpen = TIMES.open[id]; const rank = ['BF7', 'BF5', 'BF6', 'BF2', 'BF3', 'BF4'].indexOf(id);
  const arr = TIMES.ringComplete - 0.5 + 0.1 * rank; // arrivals 73.12 ... 73.62 (BF4 last)
  const slotP = ringPos(id, arr, RING.r, RING.y + 0.04 * (rank % 2 ? 1 : -1));
  const dh = hypot(slotP.x - rp[0], slotP.z - rp[2]);
  const T = max(2.6, (dh + 0.8) / 1.0 + 0.4); const dep = max(tOpen + 1.5, arr - T); // opened wings stay visible >= 1.5 s before the ascent
  const mid = V(lerp(rp[0], slotP.x, 0.55), 1.7, lerp(rp[2], slotP.z, 0.55));
  const lift = V(rp[0] + (slotP.x - rp[0]) * 0.1, rp[1] + 0.55, rp[2] + (slotP.z - rp[2]) * 0.1);
  // open (resting) until `dep`, then the ascent
  P.push(rest(0, dep, rp, H0, (t) => (t < tOpen ? 0 : breath(t, ph) * smooth((t - tOpen) / 0.4))));
  P.push(fly(dep, arr, [rv, lift, mid, slotP], { ramp: 0.7, ph }));
  // ring: rises to 2.8 m from 78.40 with the others, then goes down to its rose
  const land = TIMES.settle - 0.5 + 0.1 * rank; // landings 86.7 ... 87.2 (BF4 last)
  const rf = () => RING.r, yf = ringY;
  const approx = ringPos(id, land - 5, RING.r, 2.8); const dd = hypot(approx.x - rp[0], approx.z - rp[2]); const dv = 2.8 - rp[1];
  const T2 = max(3.6, (hypot(dd, dv) + 0.4) / 0.62 + 0.6); const leave = land - T2;
  P.push(orbit(arr, leave, id, rf, yf, ph));
  const st = ringPos(id, leave, RING.r, ringY(leave));
  const above = V(rp[0] + (st.x - rp[0]) * 0.18, rp[1] + 0.8, rp[2] + (st.z - rp[2]) * 0.18);
  const mid2 = V(lerp(st.x, rp[0], 0.55), lerp(st.y, rp[1], 0.55) + 0.2, lerp(st.z, rp[2], 0.55));
  P.push(fly(leave, land, [st, mid2, above, rv], { ramp: 0.7, toO: 1, endH: H0, ph }));
  P.push(rest(land, 1e9, rp, H0, (t) => breath(t, ph)));
  return P;
}

// ------------------------------------------------------------------ the object
const WING_GEO = (() => {
  // right-wing geometry (x >= 0) in the XZ plane: shape y -> world -z so the forewing points to +z; uv as in wingTex
  const pts = wingOutline(60).map(([x, y]) => new THREE.Vector2(x * WING.L, y * WING.L));
  const mk = (mirror) => {
    const src = mirror ? pts.map((p) => new THREE.Vector2(-p.x, p.y)) : pts;
    const g = new THREE.ShapeGeometry(new THREE.Shape(src)); g.rotateX(-PI / 2);
    const P = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < P.count; i++) { const x = abs(P.getX(i)) / WING.L, y = -P.getZ(i) / WING.L; uv.setXY(i, x / WING.U, 1 - (y - WING.y0) / (WING.y1 - WING.y0)); }
    return g;
  };
  return { R: mk(false), L: mk(true) };
})();

export function buildButterflies() {
  const group = new THREE.Group(); group.name = 'rose60_butterflies';
  const items = {}; const body = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#3A2A24', roughness: 0.7 });
  const bodyGeo = (() => { const g = new THREE.CapsuleGeometry(0.0062, 0.040, 3, 8); g.rotateX(PI / 2); g.translate(0, 0, -0.004); return g; })();
  const headGeo = new THREE.SphereGeometry(0.0062, 8, 6); const thoraxGeo = new THREE.SphereGeometry(0.0072, 8, 6);
  const antGeo = new THREE.CylinderGeometry(0.0006, 0.0006, 0.034, 4); antGeo.translate(0, 0.017, 0); const tipGeo = new THREE.SphereGeometry(0.0022, 6, 4);
  const view = { cam: null, sun: SUN.clone() };
  const tmp = V(), tmp2 = V();

  for (const id of IDS) {
    const root = new THREE.Group(); root.name = `rose60_${id}`; const pivot = new THREE.Group(); root.add(pivot);
    const under = ROSE[BUSH_OF[id]];
    const upper = new THREE.MeshStandardMaterial({ map: wingTex(COLORS[id], 'upper', 3 + IDS.indexOf(id)), side: THREE.FrontSide, roughness: 0.6, alphaTest: 0.4, emissive: COLORS[id], emissiveIntensity: 0 });
    const lower = new THREE.MeshStandardMaterial({ map: wingTex(under, 'under', 11 + IDS.indexOf(id)), side: THREE.BackSide, roughness: 0.6, alphaTest: 0.4, emissive: under, emissiveIntensity: 0 });
    const wings = {};
    for (const side of ['R', 'L']) {
      const w = new THREE.Group(); const up = new THREE.Mesh(WING_GEO[side], upper), dn = new THREE.Mesh(WING_GEO[side], lower);
      for (const m of [up, dn]) { m.castShadow = false; m.receiveShadow = false; } w.add(up, dn); pivot.add(w); wings[side] = w;
    }
    const b = new THREE.Mesh(bodyGeo, bodyMat); const hd = new THREE.Mesh(headGeo, bodyMat); hd.position.set(0, 0, 0.027); const th = new THREE.Mesh(thoraxGeo, bodyMat); th.position.set(0, 0, 0.012);
    pivot.add(b, hd, th);
    for (const s of [-1, 1]) { const a = new THREE.Mesh(antGeo, bodyMat); a.position.set(s * 0.003, 0.002, 0.03); a.rotation.set(PI / 2 - 0.5, 0, -s * 0.35); const tip = new THREE.Mesh(tipGeo, bodyMat); tip.position.set(0, 0.034, 0); a.add(tip); pivot.add(a); }
    for (const m of root.children[0].children) { m.castShadow = false; }
    root.traverse((m) => { if (m.isMesh) m.castShadow = false; });
    group.add(root);
    items[id] = { id, root, pivot, wings, upper, lower, script: script(id), ph: IDS.indexOf(id) * 1.37, override: null, binding: null, cur: null };
  }

  /** state of `id` at song time t (pure; the bound / override layers are applied in update) */
  function scripted(id, t) {
    const P = items[id].script; let i = 0; while (i < P.length - 1 && t >= P[i].b) i++;
    return P[i].f(clamp(t, P[i].a, P[i].b));
  }
  /** a pure function of t: where the butterfly body is (a Vector3), used by tests and the director */
  function positionAt(id, t, out = V()) { const s = scripted(id, t); return out.set(s.x, s.y, s.z); }

  function apply(it, s, t) {
    const o = clamp(s.o), fl = clamp(s.fl);
    const rest_ = lerp(1.50, 0.10, o); const flap = 0.55 + 0.80 * sin(2 * PI * 6 * t + it.ph);
    const th = lerp(rest_, flap, fl);
    it.wings.R.rotation.z = th; it.wings.L.rotation.z = -th;
    it.root.position.set(s.x, s.y, s.z); it.root.rotation.set(0, s.h, 0);
    it.pivot.rotation.set(-0.14 * fl + 0.05 * sin(t * 7 + it.ph) * fl, 0, 0.10 * sin(t * 2.3 + it.ph) * fl);
    // wingGlow: emissive = colour x .35 x max(0, view . sun) (backlit wings glow), castShadow stays false
    let g = 0;
    if (view.cam) { tmp.set(s.x, s.y, s.z).sub(view.cam).normalize(); g = max(0, tmp.dot(view.sun)); } else { g = max(0, tmp.set(0, -0.2, -1).normalize().dot(view.sun)); }
    it.upper.emissiveIntensity = 0.35 * g; it.lower.emissiveIntensity = 0.35 * g; it.glow = g;
  }

  // ---- wing dust glints (<= 20 at 62.0, <= 10 per opening): a pure function of t, one Points object
  const EVENTS = [{ id: 'BF1', t: TIMES.discovery + 0.1, n: 6, life: 0.7 }, { id: 'BF1', t: TIMES.riseStart, n: 18, life: 1.0 }, ...Object.entries(TIMES.open).map(([id, t]) => ({ id, t, n: 8, life: 0.7 }))];
  const MAXP = 40; const gPos = new Float32Array(MAXP * 3), gCol = new Float32Array(MAXP * 3);
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3)); gGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
  const glints = new THREE.Points(gGeo, new THREE.PointsMaterial({ map: glowTex(), size: 0.045, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true, fog: false, color: '#FFFDF8' }));
  glints.frustumCulled = false; glints.renderOrder = 5; group.add(glints);
  const hash = (i) => { const x = sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  /** intensity 0..1 of the wing dust of one butterfly at t (the director can also read it) */
  function glint(id, t) { let v = 0; for (const e of EVENTS) if (e.id === id) { const age = t - e.t; if (age >= 0 && age < e.life) v = max(v, 1 - age / e.life); } return v; }
  function updateGlints(t) {
    let k = 0;
    for (const [ei, e] of EVENTS.entries()) { const age = t - e.t; if (age < 0 || age >= e.life) continue; const base = positionAt(e.id, e.t + age * 0.5, tmp2);
      for (let j = 0; j < e.n && k < MAXP; j++, k++) { const s = ei * 31 + j; const ang = hash(s) * PI * 2, rr = 0.03 + 0.08 * hash(s + 7); const a = (1 - age / e.life) * (0.45 + 0.55 * max(0, sin(t * 18 + s * 2.1)));
        gPos[k * 3] = base.x + cos(ang) * rr; gPos[k * 3 + 1] = base.y + 0.02 + 0.07 * hash(s + 3) + 0.05 * age; gPos[k * 3 + 2] = base.z + sin(ang) * rr; gCol[k * 3] = gCol[k * 3 + 1] = gCol[k * 3 + 2] = a; } }
    for (; k < MAXP; k++) { gPos[k * 3 + 1] = -50; gCol[k * 3] = gCol[k * 3 + 1] = gCol[k * 3 + 2] = 0; }
    gGeo.attributes.position.needsUpdate = true; gGeo.attributes.color.needsUpdate = true;
  }

  const S = {
    group, items, ids: IDS, TIMES, REST, COLORS, SLOT, positionAt, glint, scripted,
    /** override a butterfly: set(id, { state: 'folded'|'open'|'flight', pos: [x,y,z], heading, from, until }) ; set(id, null) clears */
    set(id, o) { const it = items[id]; if (!it) return; it.override = o ? { state: o.state || 'folded', pos: o.pos, heading: o.heading ?? 0, from: o.from ?? -1e9, until: o.until ?? 1e9 } : null; },
    clear(id) { this.set(id, null); },
    /** the stage hands in the lens position (world) and the sun direction (toward the sun) for the wing glow */
    setView(camPos, sunDir) { view.cam = camPos ? (view.cam || V()).copy(camPos) : null; if (sunDir) view.sun.copy(sunDir).normalize(); },
    /**
     * perch `id` on a moving object (Nico's head bone) from t0 to t1: the body sits at obj.localToWorld(localOffset), wings folded upright;
     * 0.25 s blends in and out. opts: forward (local vector of the face front, default +z) and yaw (default +90 deg: the wings face the lens that
     * looks along the face front), yOffset (default 0). Keep the wings >= 0.02 m above the lip and >= 0.01 m off the glasses with localOffset.
     */
    boundTo(id, obj, localOffset, t0 = TIMES.nose, t1 = TIMES.lift, opts = {}) { const it = items[id]; if (!it) return; it.binding = obj ? { obj, off: (localOffset || V()).clone(), t0, t1, fwd: (opts.forward || V(0, 0, 1)).clone(), yaw: opts.yaw ?? PI / 2, approach: opts.approach ?? 0.25, depart: opts.depart ?? 0.25, clear: opts.clear ?? 0 } : null; },
    unbind(id) { this.boundTo(id, null); },
    /** pure function of song time: pose every butterfly */
    update(t) {
      for (const id of IDS) {
        const it = items[id]; let s = scripted(id, t); const ov = it.override;
        if (ov && t >= ov.from && t <= ov.until) {
          s = ov.state === 'flight' ? S_(ov.pos?.[0] ?? s.x, ov.pos?.[1] ?? s.y, ov.pos?.[2] ?? s.z, ov.heading, 1, 1) : S_(ov.pos?.[0] ?? s.x, ov.pos?.[1] ?? s.y, ov.pos?.[2] ?? s.z, ov.heading, ov.state === 'open' ? 1 : 0, 0);
        }
        const b = it.binding;
        if (b && b.obj && t > b.t0 - b.approach && t < b.t1 + b.depart) {
          b.obj.updateWorldMatrix(true, false); tmp2.copy(b.off); b.obj.localToWorld(tmp2);
          tmp.copy(b.fwd).transformDirection(b.obj.matrixWorld); const hh = atan2(tmp.x, tmp.z) + b.yaw;
          const k = smooth((t - (b.t0 - b.approach)) / b.approach) * (1 - smooth((t - b.t1) / b.depart));
          // clearance: the perch target is held off the face (along the head's forward and up) while arriving and leaving, so the animated head never meets the wings
          const ce = max(1 - smooth((t - (b.t0 - 0.35)) / 0.35), smooth((t - b.t1) / b.depart)); if (b.clear > 0 && ce > 0) { tmp2.addScaledVector(tmp, b.clear * ce); tmp2.y += b.clear * 0.5 * ce; }
          const dh = angDiff(hh, s.h);
          s = S_(lerp(s.x, tmp2.x, k), lerp(s.y, tmp2.y, k), lerp(s.z, tmp2.z, k), s.h + dh * k, lerp(s.o, 0, k), lerp(s.fl, 0, k));
        }
        it.cur = s; apply(it, s, t);
      }
      updateGlints(t);
    },
  };
  S.update(0);
  return S;
}
