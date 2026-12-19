// Human Motion System, layer L4: baked secondary motion (ROOT-CAUSES.md 3.10, 3.12). Damped springs (pendulums) driven by the baked
// accelerations of the root and pelvis, solved once at create() into 60 Hz tables (pose(t) stays a pure function of t):
//   hem (fore-aft lag, side lag, lift from the knee of the swing leg), veil/hair (lag of the head), sash, a hand-held lantern.
// Rig v3 (owner C) adds robe/veil/hair/sash bones; applySecondary() drives any bone whose name matches the chains below and silently
// skips what the rig does not have (on the v2 glbs only the lantern swing is visible: a clean hook for v3).
import { Quaternion, Vector3, Euler } from 'three';
import { HZ, clamp, gauss, springBake, sin, cos, min, floor } from './util.js';

const G = 9.81;
/** route: NaturalRoute, bal: bakeBalance(), steps: bakeSteps(); o: { hemFreq, veilFreq, lanternLen } */
export function bakeSecondary(route, bal, steps, o = {}) {
  const n = route.n; const T0 = route.t0;
  const vx = new Float32Array(n), vz = new Float32Array(n); for (let i = 1; i < n; i++) { vx[i] = (route.X[i] - route.X[i - 1]) * HZ; vz[i] = (route.Z[i] - route.Z[i - 1]) * HZ; }
  const sx = gauss(vx, 0.06), sz = gauss(vz, 0.06);
  const aF = new Float32Array(n), aL = new Float32Array(n), yawR = new Float32Array(n), kneeL = new Float32Array(n), kneeR = new Float32Array(n);
  for (let i = 1; i < n; i++) {
    const ax = (sx[i] - sx[i - 1]) * HZ, az = (sz[i] - sz[i - 1]) * HZ; const h = route.H[i];
    const latAcc = i > 1 ? (bal.T.lat[i] - 2 * bal.T.lat[i - 1] + bal.T.lat[i - 2]) * HZ * HZ : 0;
    aF[i] = ax * sin(h) + az * cos(h); aL[i] = ax * cos(h) - az * sin(h) + latAcc; yawR[i] = (route.H[i] - route.H[i - 1]) * HZ;
    kneeL[i] = clamp(steps.feet.Left.lift[i] / 0.04); kneeR[i] = clamp(steps.feet.Right.lift[i] / 0.04);
  }
  const drive = (a, gain) => { const out = new Float32Array(n); for (let i = 0; i < n; i++) out[i] = clamp(-a[i] / G * gain, -0.5, 0.5); return out; };
  const T = {
    hemFwd: springBake(drive(gauss(aF, 0.05), 1.2), o.hemFreq ?? 1.6, 0.35),
    hemSide: springBake(drive(gauss(aL, 0.05), 1.2), o.hemFreq ?? 1.6, 0.35),
    hemLiftL: springBake(kneeL, 3.0, 0.6), hemLiftR: springBake(kneeR, 3.0, 0.6),
    veilFwd: springBake(drive(gauss(aF, 0.05), 1.0), o.veilFreq ?? 1.2, 0.3),
    veilYaw: springBake(Float32Array.from(gauss(yawR, 0.08), (v) => clamp(-v * 0.12, -0.3, 0.3)), o.veilFreq ?? 1.2, 0.3),
    lanternX: springBake(drive(gauss(aF, 0.03), 1), Math.sqrt(G / (o.lanternLen ?? 0.2)) / (2 * Math.PI), 0.09),
    lanternZ: springBake(drive(gauss(aL, 0.03), 1), Math.sqrt(G / (o.lanternLen ?? 0.2)) / (2 * Math.PI), 0.09),
  };
  return { T, at(t) { const x = clamp((t - T0) * HZ, 0, n - 1); const i = floor(x); const j = min(n - 1, i + 1); const k = x - i; const r = {}; for (const [key, a] of Object.entries(T)) r[key] = a[i] + (a[j] - a[i]) * k; return r; } };
}

/** rig v3 chains (names agreed with owner C; any missing bone is skipped) */
export const CHAINS = {
  robeFront: /^(Robe|Cloak)Front[123]$/, robeBack: /^(Robe|Cloak)Back[123]$/, robeLeft: /^(Robe|Cloak)L[123]$/, robeRight: /^(Robe|Cloak)R[123]$/,
  veil: /^Veil[LR][123]$/, hair: /^Hair[123]$/, sash: /^SashTail[12]$/, beard: /^Beard[12]$/,
};
const _e = new Euler(), _q = new Quaternion();
/** apply the baked values to whatever secondary bones the rig has: s = bakeSecondary().at(t), knee = {Left, Right} flexion (rad) */
export function applySecondary(A, s, knee = { Left: 0, Right: 0 }) {
  if (!A._secondary) { A._secondary = {}; for (const [k, re] of Object.entries(CHAINS)) A._secondary[k] = Object.keys(A.b).filter((b) => re.test(b)).sort(); }
  const S = A._secondary; const turn = (names, x, y, z) => { const per = {}; for (const nm of names) (per[nm.replace(/[0-9]$/, '')] ||= []).push(nm); for (const ch of Object.values(per)) ch.sort().forEach((nm) => A.turn(nm, x / ch.length, y / ch.length, z / ch.length)); };
  const lift = (knee.Left + knee.Right) * 0.5;
  // panels swing OUTWARD only (front forward, back backward, sides out); inward is softly limited to 2 cm-ish (0.03 rad) so no panel
  // folds into the legs or the torso. Signs: a hanging bone turned by +pitch moves back, by +roll moves to the character's left.
  const out = (v, sg) => (v * sg >= 0 ? v : -sg * 0.012 * Math.tanh(Math.abs(v) / 0.012)); // inward at most ~1 cm at the hem (was 0.03 rad: the shin met the panel)
  turn(S.robeFront, out(-s.hemFwd * 0.8 - lift * 0.25, -1), 0, s.hemSide * 0.4); turn(S.robeBack, out(-s.hemFwd * 0.8 + lift * 0.15, 1), 0, s.hemSide * 0.4);
  turn(S.robeLeft, 0, 0, out(s.hemSide * 0.8 + knee.Left * 0.15, 1)); turn(S.robeRight, 0, 0, out(s.hemSide * 0.8 - knee.Right * 0.15, -1));
  turn(S.veil, -s.veilFwd, s.veilYaw, 0); turn(S.hair, -s.veilFwd * 0.6, s.veilYaw * 0.6, 0); turn(S.sash, -s.hemFwd, 0, s.hemSide); turn(S.beard, -s.veilFwd * 0.4, s.veilYaw * 0.3, 0);
  void _e; void _q; void Vector3;
  return Object.values(S).some((a) => a.length);
}
