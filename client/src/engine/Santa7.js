// "Where Is Santa?" Version 7 (episode 4, "Peekaboo Valley"): one continuous performance in one sunny snowy valley, from bright
// afternoon to a lilac dusk with the first star. Opt-in: shots with setting.santa7 (see projects/ep04-where-is-santa-hq/hooks.md).
// Same public interface as Santa2Stage / Santa3Stage (create, environment, light, pose, camera, followPoint, Raycaster, envMap,
// env, actors, deer, sleigh), but a NEW story (Santa7Story.js, pure data and pure functions of song time) on a NEW set
// (Santa7Set.js: valley()). Nothing here changes an earlier film: Santa2..6 are not imported except for their shared parts
// (the reindeer rig of Santa3Deer.js, the sleigh and mitten meshes of Santa2Set.js).
// Everything is a pure function of song time t (preview = export): no Math.random, no state carried between frames.
import * as THREE from 'three';
import { loadGLTF } from './three-common.js';
import { Performer as KidPerformer } from './Glow7.js'; // jaw / lip rounding / cheek shapes (girl 1.1 / 0.6 / 0.6)
import { Performer as BodyPerformer } from './Glow.js'; // Santa, as in Santa2..6
import { environmentFor, halo, shade } from './GlowSet.js';
import { mouthShape } from './FaceRig.js';
import { sleigh as buildSleigh, mitten, scarfMesh, SEAT } from './Santa2Set.js';
import { HOOF } from './Santa2Deer.js';
import { meshyReindeer, DEER_URL } from './Santa3Deer.js';
import { valley, terrainY } from './Santa7Set.js';
import DATA from './santa-data.json';
import * as ST from './Santa7Story.js';

const { PI, sin, cos, min, max, abs, atan2, hypot, floor, asin, sqrt } = Math;
const { clamp01, ease, ramp, mixN, mixA, win, chain, last, num, SPOT, GROUND, FLIGHT, DEER_T, CHORUS } = ST;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Q = () => new THREE.Quaternion();
const UP = V(0, 1, 0);

export const SLEIGH_S = 0.77; // sleigh scale: length 1.8 m and a back curl of about 1.0 m (plan: ears must clear it; tune after the probe)
export const GAP = 2.3; // deer centre to sleigh origin along the path
export const PAT_REACH = 0.97; // fraction of the arm length Santa may stretch to the deer's forehead
export const PAT_ROLL = globalThis.__PATROLL ?? -0.5; // head tilt into the hand during the pat: the antlers lean away from his face
// KNEE_LIFT: with the foot pitched 1.1 rad the knee and toe hung 7 cm under the snow (probe); lifts the rear foot target by this fraction of the height
const KNEE_LIFT = globalThis.__KL ?? 0.1;
const TIP = 0.038; // heel lift of a tiptoe (m)
const WORDS_LEAD = 0.06; // the girl's mouth opens this long before each word
const FA = [1.1, 0.6, 0.6]; // girl: jaw / lip rounding / cheek (Glow7 FACE_AMT)

// ---------- the reindeer's path: ground run, take-off, circling, swoop, exit ----------
function buildPath(gy = () => 0) {
  const pts = [...GROUND.map((p) => V(p[0], max(p[1], gy(p[0], p[2])), p[2])), ...FLIGHT.map((p) => V(p[1], p[2], p[3]))];
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const N = 200; const div = N * (pts.length - 1);
  curve.arcLengthDivisions = div; const lens = curve.getLengths(div); const PLEN = lens.at(-1); const sAt = (i) => lens[i * N];
  const t0 = curve.getTangentAt(0).normalize(), t1 = curve.getTangentAt(1).normalize(); const p0 = pts[0], p1 = pts.at(-1);
  const pathAt = (s) => (s < 0 ? p0.clone().addScaledVector(t0, s) : s > PLEN ? p1.clone().addScaledVector(t1, s - PLEN) : curve.getPointAt(clamp01(s / PLEN)));
  const tanAt = (s) => (s < 0 ? t0.clone() : s > PLEN ? t1.clone() : curve.getTangentAt(clamp01(s / PLEN)));
  const s1 = sAt(1), sLift = sAt(GROUND.length - 1);
  // ground speed profile: walk 0.4, trot 1.3, canter vc (solved so that the run ends exactly at the lift point)
  const dt = 0.005; const T = DEER_T;
  const vOf = (t, vc) => (t < T.walk0 ? 0 : t < T.trot0 ? 0.4 * min(1, (t - T.walk0) / 0.6) : t < T.canter0 ? 0.4 + 0.9 * min(1, (t - T.trot0) / 0.6) : 1.3 + (vc - 1.3) * min(1, (t - T.canter0) / 0.45));
  const table = (vc) => { const a = [0]; let s = 0; for (let t = T.walk0; t < T.lift; t += dt) { s += vOf(t + dt / 2, vc) * dt; a.push(s); } return a; };
  const f0 = table(0).at(-1), f1 = table(1).at(-1); const vc = (sLift - s1 - f0) / (f1 - f0); const tbl = table(vc);
  if (vc > 3.2) console.warn(`Santa7: the reindeer canter would be ${vc.toFixed(2)} m/s (limit 3.2): move the lift point nearer or start the walk earlier`);
  const keys = [[T.lift, sLift], ...FLIGHT.map((p, i) => [p[0], sAt(GROUND.length + i)])];
  const sec = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / (k[0] - keys[i][0]));
  const m = keys.map((_, i) => (i === 0 ? vc : i === keys.length - 1 ? sec.at(-1) : (sec[i - 1] + sec[i]) / 2));
  const deerS = (t) => {
    if (t <= T.walk0) return s1;
    if (t <= T.lift) { const x = (t - T.walk0) / dt; const i = floor(x); return s1 + mixN(tbl[min(i, tbl.length - 1)], tbl[min(i + 1, tbl.length - 1)], x - i); }
    let i = 0; while (i + 1 < keys.length - 1 && keys[i + 1][0] <= t) i++;
    if (t >= keys.at(-1)[0]) return keys.at(-1)[1] + sec.at(-1) * (t - keys.at(-1)[0]);
    const h = keys[i + 1][0] - keys[i][0]; const u = (t - keys[i][0]) / h; const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * keys[i + 1][1] + (u3 - u2) * h * m[i + 1];
  };
  return { pathAt, tanAt, deerS, s1, sLift, PLEN, vc };
}

/** The model's coat skirt and belt are partly skinned to the thighs, so every step drags the belt crooked and swings the hem.
 *  Above the thigh joints the thigh weight moves to the hips (smoothly), so the coat stays level and only the legs swing.
 *  (Copied from Santa6.js: that module is tied to the old film.) */
const COAT_Y0 = 0.72, COAT_Y1 = 0.88; // bind-pose heights (hips 0.76, thigh joints 0.67)
function steadyCoat(obj) {
  const done = new Set();
  obj.traverse((m) => {
    if (!m.isSkinnedMesh || done.has(m.geometry)) return; done.add(m.geometry);
    const names = m.skeleton.bones.map((b) => b.name); const hips = names.indexOf('Hips'); const th = [names.indexOf('LeftUpLeg'), names.indexOf('RightUpLeg')];
    if (hips < 0 || th.some((i) => i < 0)) return;
    const pos = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight;
    for (let i = 0; i < pos.count; i++) {
      const f = ease((pos.getY(i) - COAT_Y0) / (COAT_Y1 - COAT_Y0)); if (f <= 0) continue;
      let moved = 0; for (let k = 0; k < 4; k++) if (th.includes(si.getComponent(i, k))) { const w = sw.getComponent(i, k); sw.setComponent(i, k, w * (1 - f)); moved += w * f; }
      if (moved <= 0) continue;
      let slot = -1; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === hips) slot = k;
      if (slot < 0) for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) < 1e-4) { slot = k; si.setComponent(i, k, hips); break; }
      if (slot < 0) { let lo = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) < sw.getComponent(i, lo)) lo = k; slot = lo; moved += sw.getComponent(i, lo); si.setComponent(i, lo, hips); sw.setComponent(i, lo, 0); }
      sw.setComponent(i, slot, sw.getComponent(i, slot) + moved);
    }
    si.needsUpdate = true; sw.needsUpdate = true;
  });
}

/** Scarf on the chest bone (copied from Santa2.js, which does not export it). */
function attachScarf(P, colour, stripe) {
  const bone = P.b.spine2 || P.b.spine1; const neck = P.b.neck || P.b.head; if (!bone || !neck) return;
  const H = P.H; const kid = H < 1.3; const g = scarfMesh(H * (kid ? 0.062 : 0.043), H * (kid ? 0.025 : 0.017), H, colour, stripe);
  P.holder.updateMatrixWorld(true); const n = neck.getWorldPosition(V()); g.position.copy(n).add(V(0, H * (kid ? 0.004 : 0.008), H * 0.004)); P.holder.add(g); g.position.copy(P.holder.worldToLocal(g.position)); bone.attach(g);
}

// ---------- light story (PLAN-C table) ----------
const col = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// each key: [t, sun, sunI, hemiSky, hemiGround, hemiI, rim, rimI, exposure, sat, contrast, temp, bloom, threshold, shadows, highlights, skyTop, skyHorizon]
const LIGHT = [
  [0, '#FFF3E2', 2.4, '#CFE5FF', '#EEF2F8', 0.95, '#FFFFFF', 0.8, 1.10, 1.04, 1.04, -0.15, 0.18, 0.92, '#2B4A7A', '#FFF8EE', '#5C9FE8', '#CFEAF8'],
  [8.2, '#FFF3E2', 2.4, '#CFE5FF', '#EEF2F8', 0.95, '#FFFFFF', 0.8, 1.10, 1.04, 1.04, -0.10, 0.18, 0.92, '#2B4A7A', '#FFF8EE', '#5C9FE8', '#CFEAF8'],
  [19.32, '#FFF0D8', 2.5, '#C4DCF8', '#EEF2F8', 0.75, '#FFFFFF', 0.6, 1.10, 1.04, 1.08, -0.10, 0.16, 0.93, '#34588F', '#FFF8EE', '#5C9FE8', '#CFEAF8'],
  [27.32, '#FFF1DC', 2.5, '#C4DCF8', '#EEF2F8', 0.90, '#FFFFFF', 0.8, 1.12, 1.06, 1.04, 0, 0.18, 0.92, '#2B4A7A', '#FFF8EE', '#5C9FE8', '#CFEAF8'],
  [38.06, '#FFF4E6', 2.4, '#DDEBFF', '#EEF2F8', 0.90, '#FFFFFF', 1.2, 1.12, 1.08, 1.04, 0, 0.18, 0.92, '#2B4A7A', '#FFF8EE', '#5C9FE8', '#CFEAF8'],
  [46.78, '#FFF6EA', 2.6, '#DDEBFF', '#EEF2F8', 1.00, '#FFFFFF', 0.9, 1.14, 1.07, 1.04, 0, 0.20, 0.92, '#2B4A7A', '#FFF8EE', '#6FA8E8', '#FFE3B8'],
  [56.80, '#FFE9C8', 2.3, '#D6E4F7', '#EEF2F8', 1.00, '#FFE2B0', 1.4, 1.13, 1.07, 1.04, 0.10, 0.20, 0.92, '#34588F', '#FFF0DA', '#6FA8E8', '#FFE3B8'],
  [65.20, '#FFDDAA', 2.4, '#D9E2F5', '#F6EBDD', 0.90, '#FFD49A', 1.2, 1.13, 1.08, 1.05, 0.20, 0.24, 0.90, '#3A4C86', '#FFF0DC', '#6C8BD4', '#FFCFA2'],
  [75.76, '#FFD8A8', 2.0, '#D9E2F5', '#F6EBDD', 1.10, '#FFD49A', 0.9, 1.13, 1.08, 1.05, 0.20, 0.24, 0.90, '#3A4C86', '#FFF0DC', '#6C8BD4', '#FFCFA2'],
  [83.94, '#FFC98C', 2.2, '#C9D6F2', '#F5E3CF', 0.95, '#FFB872', 1.4, 1.14, 1.10, 1.05, 0.35, 0.28, 0.88, '#3E3F7E', '#FFE9CC', '#6C8BD4', '#FFBE98'],
  [93.96, '#FFB884', 2.0, '#B9C8EE', '#F3DCCB', 1.00, '#FFA866', 1.5, 1.14, 1.10, 1.05, 0.45, 0.32, 0.86, '#44407F', '#FFE4C6', '#6A6EC0', '#FFB090'],
  [111.28, '#FFC08A', 2.2, '#C4CFF0', '#F6E0CC', 1.05, '#FFAE6E', 1.5, 1.14, 1.10, 1.05, 0.45, 0.32, 0.86, '#44407F', '#FFE4C6', '#6A5BA8', '#FFB4A6'],
  [119.56, '#FFC08A', 2.2, '#C4CFF0', '#F6E0CC', 1.05, '#FFAE6E', 1.5, 1.20, 1.10, 1.05, 0.45, 0.42, 0.86, '#44407F', '#FFE4C6', '#6A5BA8', '#FFB4A6'],
  [124.0, '#FFC08A', 2.2, '#C4CFF0', '#F6E0CC', 1.05, '#FFAE6E', 1.5, 1.16, 1.10, 1.05, 0.45, 0.34, 0.86, '#44407F', '#FFE4C6', '#6A5BA8', '#FFB4A6'],
  [136.0, '#FFC08A', 2.2, '#C4CFF0', '#F6E0CC', 1.05, '#FFAE6E', 1.5, 1.16, 1.10, 1.05, 0.45, 0.34, 0.86, '#44407F', '#FFE4C6', '#5A4FA0', '#F0A0B4'],
].map((r) => ({ t: r[0], d: r[0] === 119.56 ? 2.9 : 3.0, v: [...col(r[1]), r[2], ...col(r[3]), ...col(r[4]), r[5], ...col(r[6]), r[7], r[8], r[9], r[10], r[11], r[12], r[13], ...col(r[14]), ...col(r[15]), ...col(r[16]), ...col(r[17])] }));
const ELEV = [{ t: 0, v: 38, d: 3 }, { t: 19.32, v: 20, d: 3 }, { t: 27.32, v: 32, d: 3 }, { t: 38.06, v: 30, d: 3 }, { t: 46.78, v: 40, d: 3 }, { t: 56.8, v: 26, d: 3 }, { t: 65.2, v: 22, d: 3 }, { t: 83.94, v: 14, d: 3 }, { t: 93.96, v: 8, d: 3 }, { t: 111.28, v: 8, d: 3 }, { t: 124.0, v: 5, d: 3 }, { t: 131.0, v: 1, d: 4 }, { t: 140.0, v: -1, d: 4 }];
const FLAKES = [[0, 350], [7.5, 350], [8.2, 200], [17.7, 200], [19.0, 0], [26.9, 0], [27.32, 150], [36.7, 150], [37.8, 0], [45.9, 0], [46.78, 150], [55.7, 150], [56.6, 0], [65.0, 0], [65.3, 250], [74.7, 250], [75.5, 0], [83.8, 0], [84.2, 400], [93.9, 400], [96.0, 400], [99.0, 900], [111.28, 900], [112.5, 1200], [124.28, 1200], [136.0, 700], [144.2, 700]];
const mixV = (a, b, w) => a.map((x, i) => x + (b[i] - x) * w);
const hex = (r, g, b) => `#${new THREE.Color().setRGB(r, g, b).getHexString()}`;

export class Santa7Stage {
  static async create(assetsByName) {
    const s = new Santa7Stage(); s.group = new THREE.Group(); s.set = valley(); s.group.add(s.set.group); s.story = ST.buildStory(); s.actors = {}; s.path = buildPath(terrainY);
    s.gy = (x, z) => (s.set.terrainY ? s.set.terrainY(x, z) : 0);
    let seed = 7;
    for (const [name, asset, height] of [['mommy', 'Glow Mommy', 1.56], ['girl', 'Glow Girl', 1.02], ['boy', 'Glow Boy', 0.94], ['santa', 'Meadow Santa', 1.52]]) {
      const a = assetsByName[asset]; if (!a) throw new Error(`Missing character ${asset}`);
      const rig = a.clips.find((x) => x.category === 'rig') || { url: a.model_url };
      const Cls = name === 'santa' ? BodyPerformer : KidPerformer;
      const P = new Cls(name, await loadGLTF(rig.url), height, (seed += 11)); P.seed = seed; s.actors[name] = P; s.group.add(P.holder);
      P.blob = shade(height * 0.6, height * 0.5, 0.34); s.group.add(P.blob);
    }
    const A = s.actors; A.santa.m.headR = 0.2; A.mommy.m.headR = 0.148; A.girl.m.headR = 0.168; A.boy.m.headR = 0.16;
    for (const P of Object.values(A)) { P.reset(); P.place(V(), 0); }
    attachScarf(A.girl, '#D6263F', '#FFF1D6'); attachScarf(A.boy, '#F2B01E', '#2F7DE1'); attachScarf(A.mommy, '#F6EBD8', '#2FAE63');
    steadyCoat(A.santa.obj);
    s.mittens = { l: mitten(1), r: mitten(-1) }; s.group.add(s.mittens.l, s.mittens.r);
    s.deer = meshyReindeer(await loadGLTF(DEER_URL)); s.group.add(s.deer); s.deerShade = shade(1.3, 0.75, 0.3); s.group.add(s.deerShade);
    s.sleigh = buildSleigh(); s.sleigh.scale.setScalar(SLEIGH_S); s.group.add(s.sleigh); s.sleighShade = shade(2.4, 1.2, 0.3); s.group.add(s.sleighShade);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), new THREE.MeshBasicMaterial({ color: '#FFB066', toneMapped: false })); lantern.position.set(0.96, 1.0, 0); s.sleigh.add(lantern); s.lantern = lantern;
    s.lanternGlow = halo('#FFB066', 0.5, 0); s.sleigh.add(s.lanternGlow); s.lanternGlow.position.copy(lantern.position);
    s.shafts = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1, 10), new THREE.MeshStandardMaterial({ color: '#7A4A2C', roughness: 0.6 })); m.castShadow = true; s.group.add(m); return m; });
    s.reinMat = new THREE.MeshStandardMaterial({ color: '#7A1E22', roughness: 0.6 }); s.reins = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), s.reinMat); m.frustumCulled = false; s.group.add(m); return m; });
    s.reinW = { l: 0, r: 0 };
    // particles: gold trail behind the sleigh, boot puffs, sparkle bursts, the bell glow (all pure functions of t)
    s.trail = Array.from({ length: 22 }, () => { const h = halo('#FFE3A0', 0.2, 0); s.group.add(h); return h; });
    s.puffs = Array.from({ length: 12 }, () => { const h = halo('#FFFFFF', 0.3, 0); h.material.blending = THREE.NormalBlending; s.group.add(h); return h; });
    s.sparks = Array.from({ length: 66 }, () => { const h = halo('#FFF0B0', 0.07, 0); s.group.add(h); return h; });
    s.bellGlow = halo('#FFCF7A', 1.2, 0); s.group.add(s.bellGlow);
    s.env = { rate: 60, env: DATA.env };
    s.words = buildWords(); s.heldEnd = heldEnd();
    s.lightState = {}; s.pose(0, { position: V(0, 1, 5) }, null, true);
    return s;
  }

  environment(pmrem) { this.envMap = this.set.environmentFor?.(pmrem) ?? environmentFor(pmrem); }
  get Raycaster() { return THREE.Raycaster; } // for the check scripts
  gyAt(x, z) { return this.gy(x, z); }

  // ----- named places -----
  /** Where Santa's head is at time t, from the story alone (no bones: the reindeer and the kids look at this). */
  anchor(name, t) {
    const spec = this.story.cast[name]; const T = ST.track(spec, t); const H = this.actors[name].H;
    const k = max(num(spec.kneel, t), num(spec.crouch, t)); return V(T.x, H * 0.93 - H * 0.3 * k + this.gy(T.x, T.z), T.z);
  }
  spot(name, P) {
    if (Array.isArray(name)) return V(...name);
    const A = this.actors; const D = this.deer.userData; const body = (x, y, z) => (P ? P.headPoint().add(V(x, y, z).applyQuaternion(P.q)) : V(x, y, z));
    switch (name) {
      case 'camera': return this.camPos.clone();
      case 'girl': case 'boy': case 'mommy': case 'santa': return A[name].headPoint();
      case 'kids': return A.girl.headPoint().lerp(A.boy.headPoint(), 0.5);
      case 'santaOut': return V(-3.8, 1.3, -7.0);
      case 'deerHead': return D.head.getWorldPosition(V());
      case 'pat': return D.forehead();
      case 'mitten': return this.mittens.l.getWorldPosition(V());
      case 'sleigh': case 'sleighLook': return this.sleigh.localToWorld(V(0, 0.5, 0));
      case 'sleighFront': return this.sleigh.localToWorld(V(0.9, 0.7, 0));
      case 'up': return body(0, 2.2, 0.5);
      case 'skyL': return body(-1.6, 2.2, 1.2);
      case 'skyR': return body(1.6, 2.2, 1.2);
      case 'left': return body(-1.2, -0.1, 1.2);
      case 'right': return body(1.2, -0.1, 1.2);
      case 'ahead': return body(0, -0.15, 2);
      default: return SPOT[name] ? V(...SPOT[name]) : this.set.spots?.[name] ? V(...[].concat(this.set.spots[name])) : V();
    }
  }

  // ----- the reindeer and the sleigh -----
  frameAt(s) { const p = this.path.pathAt(s); p.y = max(p.y, this.gy(p.x, p.z)); const d = this.path.tanAt(s); return { p, yaw: atan2(-d.z, d.x), pitch: asin(max(-1, min(1, d.y))) }; }
  /** Body yaw while standing: the turns of the story (hooves step through them in diagonal pairs). */
  yawStand(t, hoof = -1) {
    const yw = this.yawWest ?? ST.YAW.west; const turns = this.story.deer.turns; let y = yw; const SW = [0.1, 0.55, 0.55, 0.1]; // hooves 0/3 then 1/2
    for (const tr of turns) {
      const from = tr.from === ST.YAW.west ? yw : tr.from; const to = tr.to === ST.YAW.west ? yw : tr.to;
      if (t >= tr.b) { y = to; continue; }
      if (t < tr.a) { y = from; break; }
      const u = (t - tr.a) / (tr.b - tr.a);
      if (hoof < 0) y = mixA(from, to, ease(u)); else { const w = ease((u - SW[hoof]) / 0.4); y = mixA(from, to, w); }
      break;
    }
    return y;
  }
  deerPose(t) {
    const D = this.deer.userData; const P = this.path; const S0 = P.deerS(t); const T = DEER_T; this.yawWest ??= this.frameAt(P.s1).yaw;
    const speed = (P.deerS(t + 0.15) - P.deerS(t - 0.15)) / 0.3; const moving = clamp01((speed - 0.03) / 0.2); const flying = t > T.lift;
    const fr = this.frameAt(S0); const standYaw = this.yawStand(t); const w = clamp01((S0 - P.s1) / 0.3);
    const yaw = mixA(standYaw, fr.yaw, w); const posGround = V(fr.p.x, max(fr.p.y, this.gy(fr.p.x, fr.p.z)), fr.p.z);
    const OFF = [0.25, 0.75, 0, 0.5]; const STANCE = 0.62;
    const body = (s) => { const f = this.frameAt(s); return { p: f.p, yaw: f.yaw }; };
    const groundHoof = (i, tt) => {
      const [hx, hz] = HOOF[i]; const S = P.deerS(tt); const neutral = (b) => b.p.clone().add(V(hx, 0, hz).applyAxisAngle(UP, b.yaw));
      if (S < P.s1 + 0.02) { // standing: planted, stepping round when the body turns (diagonal pairs)
        const yy = this.yawStand(tt, i); let lift = 0; for (const tr of this.story.deer.turns) { if (tt > tr.a && tt < tr.b) { const u = (tt - tr.a) / (tr.b - tr.a); const k = (u - [0.1, 0.55, 0.55, 0.1][i]) / 0.4; if (k > 0 && k < 1) lift = sin(PI * k) * 0.08; } }
        const p = neutral({ p: this.frameAt(P.s1).p, yaw: yy }); p.y += lift; return p;
      }
      const CYC = S > 0.0 && abs((P.deerS(tt + 0.15) - P.deerS(tt - 0.15)) / 0.3) > 1.2 ? 1.1 : 0.78; const ph = S / CYC + OFF[i]; const c = floor(ph); const u = ph - c;
      const plant = (cc) => neutral(body((cc - OFF[i] + STANCE / 2) * CYC)); let p; if (u < STANCE) p = plant(c); else { const wv = ease((u - STANCE) / (1 - STANCE)); p = plant(c).lerp(plant(c + 1), wv); p.y += sin(PI * wv) * 0.09; }
      return p.lerp(neutral(body(S)), 1 - clamp01((abs((P.deerS(tt + 0.15) - P.deerS(tt - 0.15)) / 0.3) - 0.03) / 0.2));
    };
    // head and neck (before the pose, which needs the body matrix: set it first)
    const pitch = flying ? max(-0.25, min(0.25, fr.pitch)) : this.story.deer.pitchUp.reduce((a, [x, y, h]) => a + h * win(t, x, y, 0.5), 0);
    const bob = flying ? 0.04 * sin(t / 1.05 * PI * 4) : moving * 0.012 * sin(S0 / 0.78 * PI * 4);
    this.deer.position.copy(posGround); this.deer.rotation.set(0, yaw, pitch); this.deer.updateMatrixWorld(true);
    const hooves = [0, 1, 2, 3].map((i) => {
      const g = groundHoof(i, min(t, T.lift)); if (!flying) return g;
      const [hx, hz] = HOOF[i]; const fore = i < 2; const ph = (t / 1.05 + OFF[i] * 0.5) * PI * 2;
      const lp = V(hx + (fore ? 0.2 : 0.17) * sin(ph + (fore ? 0 : 2.1)), (fore ? 0.22 : 0.17) + 0.09 * cos(ph + (fore ? 0 : 2.1)), hz); const wv = lp.applyMatrix4(this.deer.matrixWorld);
      return g.lerp(wv, ramp(t, T.lift, T.lift + 0.45));
    });
    const loc = (wp) => this.deer.worldToLocal(wp.clone()); const rest = D.rest.clone();
    const at = (wp, dy = 0, reach = 0.2, frac = 0.25) => { const l = loc(wp); const c = rest.clone(); const d = l.clone().sub(c); const len = d.length(); const p = c.addScaledVector(d.normalize(), min(reach, len * frac)); p.y = max(0.55, min(1.2, p.y + dy)); return { p, to: l }; };
    const kidsMid = this.actors.girl.headPoint().lerp(this.actors.boy.headPoint(), 0.5);
    const headOf = (k) => {
      switch (k.m) {
        case 'fly': return { p: V(0.66, 1.0, 0), to: V(2, 0.9, 0) };
        case 'up': case 'shake': return { p: rest.clone(), to: V(2, 1.0, 0) };
        case 'down': return { p: V(0.66, 0.74, -0.04), to: V(1.4, 0.2, -0.04) };
        case 'ears': return { p: V(0.5, 1.22, -0.05), to: V(2, 1.15, -0.1) };
        case 'peek': return { p: V(0.56, 1.02, -0.28), to: V(-1.1, 0.95, -1.1) };
        case 'munch': return { p: V(0.78, 0.78, 0), to: V(1.3, 0.3, 0) };
        case 'girl': return at(this.actors.girl.headPoint(), -0.12);
        case 'bale': return at(V(...SPOT.baleTop), -0.1, 0.24, 0.35);
        case 'santa': case 'santaFollow': return at(this.anchor('santa', t), -0.05, 0.24, 0.35);
        case 'pat': { const a = this.anchor('santa', t); a.y = 0.1; const r = at(a, 0.0, 0.34, 0.5); r.p.y = 0.6; return r; } // lowers the head into the hand: the nose points at his boots, the forehead is offered up
        case 'kids': return at(kidsMid);
        case 'walk': return { p: V(0.6, 1.0, 0), to: V(2, 0.85, 0) };
        default: return { p: rest.clone(), to: V(2, 1, 0) };
      }
    };
    const H = chain(this.story.deer.head, t, headOf, (a, b, wv) => ({ p: a.p.clone().lerp(b.p, wv), to: a.to.clone().lerp(b.to, wv) }));
    let shake = 0; for (const k of this.story.deer.head) if (k.m === 'shake' && t > k.t && t < k.t + 1.1) shake = sin((t - k.t) * PI * 4.5) * 0.22 * (1 - (t - k.t) / 1.1);
    const d = H.to.clone().sub(H.p); const hy = atan2(-d.z, d.x); const hp = atan2(d.y, hypot(d.x, d.z));
    let soft = 0; for (const [a, b] of this.story.deer.soft) soft = max(soft, win(t, a, b, 0.3, 0.4));
    let chew = 0; for (const [a, b] of this.story.deer.chew) chew = max(chew, win(t, a, b + 0.1, 0.3));
    let jingle = 0; for (const [a, b] of this.story.deer.jingle) jingle = max(jingle, win(t, a, b, 0.2));
    // blinks every 3.7 s (explicit ones at the story's moments), ear flicks every ~5 s
    const bp = (t + 1.3) % 3.7; let blink = bp < 0.2 ? 1 - abs(bp - 0.1) / 0.1 : 0; for (const b of this.story.deer.blinks) if (t > b && t < b + 0.2) blink = max(blink, 1 - abs(t - b - 0.1) / 0.1);
    const fl = (side) => { let v = 0; for (const [e, s] of this.story.deer.ears.flicks) if (s === side) v += 0.3 * win(t, e, e + 0.45, 0.12, 0.25); const ph = (t + (side === 'L' ? 0 : 2.2)) % 5.1; if (ph < 0.4 && t > 3) v += 0.2 * win(ph, 0, 0.4, 0.1); return v; };
    const eu = this.story.deer.ears.up; const perk = win(t, eu[0], eu[1], 0.4) * 0.8 + 0.2;
    const head = H.p.clone(); head.y += 0.018 * soft;
    D.pose({ pos: posGround, yaw, pitch, t, bob, hooves, head, face: { yaw: max(-2.2, min(2.2, hy)) + shake, pitch: max(-0.9, min(0.6, hp)) + soft * 0.08, roll: shake * 0.3 + 0.06 * soft + PAT_ROLL * win(t, 81.2, 84.4, 0.7, 0.7) },
      chew: chew * abs(sin(t * PI * 1.3)), grind: chew * sin(t * PI * 1.3), blink: max(blink, soft * 0.92), hay: num(this.story.deer.hay, t),
      ears: { perk, soft, flickL: fl('L'), flickR: fl('R') }, tail: sin(t * 2.3) * 0.2 + soft * 0.4, jingle: max(jingle, moving * 0.6, flying ? 0.5 : 0) });
    this.deerShade.position.set(posGround.x, this.gy(posGround.x, posGround.z) + 0.012, posGround.z); this.deerShade.rotation.z = yaw; this.deerShade.material.opacity = 0.3 * clamp01(1 - posGround.y / 2);
    // the sleigh follows on the same path
    const sf = this.frameAt(S0 - GAP); const back = this.frameAt(S0 - GAP - 0.9); const yawS = atan2(-(sf.p.z - back.p.z), sf.p.x - back.p.x); const pitchS = atan2(sf.p.y - back.p.y, hypot(sf.p.x - back.p.x, sf.p.z - back.p.z));
    this.sleigh.position.copy(sf.p); this.sleigh.position.y = max(this.gy(sf.p.x, sf.p.z), sf.p.y); this.sleigh.rotation.set(0, yawS, flying ? max(-0.25, min(0.25, pitchS)) : 0, 'YZX'); this.sleigh.updateMatrixWorld(true); this.sleighYaw = yawS;
    this.sleighShade.position.set(sf.p.x, 0.01, sf.p.z); this.sleighShade.rotation.z = yawS; this.sleighShade.material.opacity = 0.3 * clamp01(1 - sf.p.y / 2);
    this.deerS = S0; this.flying = flying;
    D.collar.updateMatrixWorld(true);
    // shafts from the sleigh's front curls to the tug loops on the girth
    const sl = this.sleigh; this.deer.updateMatrixWorld(true);
    this.shafts.forEach((m, i) => { const side = i ? 1 : -1; const a = sl.localToWorld(V(0.98, 0.36, side * 0.31)); const b = D.tugs[i].getWorldPosition(V()); m.position.copy(a).lerp(b, 0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); });
  }
  /** Reins: from the bit rings, past the collar, to Santa's palms (when he holds them) or to the dash hook. Built after the hands. */
  reinsPose(t) {
    const D = this.deer.userData; const sl = this.sleigh; const A = this.actors.santa; const seated = t >= this.story.cast.santa.sit.seat - 0.05;
    this.reins.forEach((r, i) => {
      const side = i ? 1 : -1; const bit = D.bit(side); const ring = D.ringAt(side); const s = side < 0 ? 'r' : 'l'; const held = seated ? this.reinW[s] : 0;
      const hook = sl.localToWorld(V(0.96, 0.92, side * 0.12)); const end = held > 0.01 ? hook.clone().lerp(A.palmOf(s), held) : hook; const mid = ring.clone().lerp(end, 0.5); mid.y -= 0.1;
      r.geometry.dispose(); r.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([bit, ring, mid, end]), 30, 0.007, 6, false);
    });
  }

  // ----- walking with planted steps (kids, Mommy, Santa); kneel, crouch, tiptoe -----
  gait(P, spec, t, name) {
    const T = ST.track(spec, t); const H = P.H; const stance = P.m.half * 0.55; const side = (s) => (s === 'l' ? 1 : -1);
    const footAt = (x, z, r, s, lift = 0, pitch = 0) => { const fx = x + cos(r) * side(s) * stance + sin(r) * P.m[s].foot.z, fz = z - sin(r) * side(s) * stance + cos(r) * P.m[s].foot.z; return { p: V(fx, P.m[s].foot.y + lift + this.gy(fx, fz), fz), pitch }; };
    const M = T.M; const gyR = this.gy(T.x, T.z);
    if (!M || !T.moving) return { root: V(T.x, gyR, T.z), ry: T.ry, feet: { l: footAt(T.x, T.z, T.ry, 'l'), r: footAt(T.x, T.z, T.ry, 'r') }, bob: 0, walking: 0, move: M, T };
    const santa = name === 'santa'; const tip = !!M.tiptoe; const run = !!M.run;
    const step = santa ? H * (tip ? 0.22 : 0.3) : H * (run ? 0.5 : 0.24);
    const N = max(1, Math.round(M.D / step)); const steps = (T.d / M.D) * N; const at = (j) => ST.polyAt(M, M.D * clamp01(j / N));
    const n = floor(steps + 0.5); const u = steps + 0.5 - n; const swing = n % 2 ? 'r' : 'l'; const other = swing === 'l' ? 'r' : 'l';
    const env = clamp01(min(steps, N - steps) * 2); const g = ease(u);
    const a = at(n - 1), b = at(n + 1), planted = at(n), here = at(steps);
    const mix2 = (x, w) => [here[0] + (x[0] - here[0]) * w, here[1] + (x[1] - here[1]) * w];
    const sw = mix2([a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g], env); const pl = mix2(planted, env);
    const lift = sin(PI * u) * (run ? H * 0.09 : tip ? 0.03 : H * (santa ? 0.04 : 0.035)) * env * min(1, M.D / (H * 0.3));
    const tl = tip ? TIP * env : 0; const r = T.ry; const feet = {};
    feet[swing] = footAt(sw[0], sw[1], r, swing, lift + tl, (sin(PI * u) * 0.22 + (tip ? 0.6 : 0)) * env); feet[other] = footAt(pl[0], pl[1], r, other, tl, (tip ? 0.6 : 0) * env);
    return { root: V(here[0], gyR, here[1]), ry: r, feet, bob: -abs(sin(PI * u)) * H * 0.006 * env - (tip ? -TIP * env : H * 0.012 * T.face) + (run ? -H * 0.02 : 0), walking: T.face, run, move: M, T };
  }

  /** Bones of one body (family member or Santa). */
  body(name, t) {
    const P = this.actors[name]; const spec = this.story.cast[name]; P.reset();
    const breathe = sin(t * 1.7 + P.seed);
    const g = this.gait(P, spec, t, name); let { root, ry } = g; const feet = g.feet; let pole = null; let down = -g.bob; let lean = g.walking * 0.05 + (g.run ? 0.1 : 0) + num(spec.lean, t);
    const crouch = name === 'santa' ? num(spec.crouch, t) : 0; const kn = max(num(spec.kneel, t), crouch); let elev = root.y;
    let fit = 1;
    if (name === 'santa') { const st = this.santaSeat(P, t, g); if (st) { root = st.root; ry = st.ry; down = st.down; elev = st.elev; Object.assign(feet, st.feet); pole = st.pole; lean = st.lean; fit = 0; } }
    if (kn > 0 && fit) { // down on one knee: right knee on the ground behind, left foot flat in front (crouch = this plus a forward pitch)
      const q = Q().setFromAxisAngle(UP, ry); const R = P.m.r, Lm = P.m.l; const gyk = this.gy(root.x, root.z);
      const back = root.clone().add(V(-P.m.half * 0.55, R.foot.y + P.H * KNEE_LIFT, -R.shin * 0.93).applyQuaternion(q)); const front = root.clone().add(V(P.m.half * 0.75, Lm.foot.y, Lm.thigh * 0.72).applyQuaternion(q));
      back.y += gyk; front.y += gyk;
      feet.r = { p: feet.r.p.clone().lerp(back, kn), pitch: 1.1 * kn }; feet.l = { p: feet.l.p.clone().lerp(front, kn) };
      pole = { l: V(0.1, 0.3, 1), r: V(-0.05, -1, 0.35) }; down += P.H * (0.3 * kn + (globalThis.__CD ?? 0.0) * crouch); lean += 0.08 * kn + (globalThis.__CL ?? 1.05) * crouch;
    }
    // knee bounces (down and back in 0.3 s) and small jumps (0.45 s)
    for (const [a, h] of spec.dips) if (t > a && t < a + 0.3) down += h * sin(PI * (t - a) / 0.3);
    for (const [a, h] of spec.hops) if (t > a && t < a + 0.45) down -= h * sin(PI * (t - a) / 0.45);
    let wig = 0; for (const [a, b, amp] of spec.wiggle) if (t > a && t < b) wig = amp * sin((t - a) * PI * 2 * 1.9) * min(1, (t - a) / 0.3, (b - t) / 0.3);
    // stamps (Santa): the foot lifts 9 cm and plants on the time
    if (spec.stomps.length && !g.walking) for (const [ts, s] of spec.stomps) if (t > ts - 0.32 && t <= ts + 0.05) { const k = clamp01((t - (ts - 0.32)) / 0.32); const f = feet[s]; f.p = f.p.clone(); f.p.y += 0.09 * sin(PI * min(1, k)) * (t <= ts ? 1 : 0); }
    P.place(V(root.x, elev, root.z), ry);
    const hips = P.b.hips; const w = hips.getWorldPosition(V()).add(V(0, -down, 0)); hips.position.copy(hips.parent.worldToLocal(w)); hips.updateMatrixWorld(true);
    const sway = 0.018 * sin(t * 1.2 + P.seed) * (1 - g.walking);
    P.turn(P.b.spine, lean * 0.45 + 0.012 * breathe, sway * 0.3, sway * 0.5 + wig * 0.5); P.turn(P.b.spine1, lean * 0.35, sway * 0.3, sway * 0.3 + wig * 0.3); P.turn(P.b.spine2, lean * 0.2 - 0.012 * breathe, 0, sway * 0.2 + wig * 0.2);
    P.legs(feet, pole);
    P.blob.position.set(root.x, this.gy(root.x, root.z) + 0.014, root.z); P.blob.visible = true;
    P.rootNow = V(root.x, elev, root.z); P.ryNow = ry;
  }

  /** Santa in the sleigh: the climb over the step (101.9-102.95, boot on the step 102.2), then seated with the reins. */
  santaSeat(P, t, g) {
    const sit = this.story.cast.santa.sit; if (t < sit.climb0) return null;
    const sl = this.sleigh; const toW = (x, y, z) => sl.localToWorld(V(x, y, z)); const yaw = this.sleighYaw; const seatRy = yaw + PI / 2;
    const base = toW(0, SEAT.floor, 0).y; const seat = toW(SEAT.x + 0.02, 0, 0);
    const hipY = (SEAT.y - SEAT.floor) * SLEIGH_S + P.H * 0.065; // hips above the sleigh floor when seated
    const feetSeat = {}; for (const s of ['l', 'r']) { const side = s === 'l' ? 1 : -1; const L = P.m[s]; feetSeat[s] = toW(SEAT.x + 0.02 + (L.thigh * 0.95 + 0.04) / SLEIGH_S, SEAT.floor + L.foot.y / SLEIGH_S, side * P.m.half * 0.62 / SLEIGH_S); }
    const seatPole = { l: V(0.15, 1, 1), r: V(-0.15, 1, 1) };
    if (t >= sit.seat) return { root: V(seat.x, 0, seat.z), ry: seatRy, down: P.m.hipY - hipY, elev: base, feet: { l: { p: feetSeat.l, pitch: 0 }, r: { p: feetSeat.r, pitch: 0 } }, pole: seatPole, lean: 0.04 };
    // the climb: stand at the step, left boot on the step (0.3 m), body over the side panel, down onto the seat
    const k = clamp01((t - sit.climb0) / (sit.seat - sit.climb0)); const from = ST.track(this.story.cast.santa, sit.climb0); const stand = V(from.x, this.gy(from.x, from.z), from.z);
    const kk = ease(k); const rootXZ = stand.clone().lerp(V(seat.x, 0, seat.z), kk);
    const arc = [[0, 0], [0.29, 0.3], [0.62, 0.64], [1, base]]; let y = 0; for (let i = 1; i < arc.length; i++) if (k <= arc[i][0]) { y = mixN(arc[i - 1][1], arc[i][1], ease((k - arc[i - 1][0]) / (arc[i][0] - arc[i - 1][0]))); break; }
    const step = V(...SPOT.step); step.z += 0.06; const q = Q().setFromAxisAngle(UP, from.ry);
    const lStand = stand.clone().add(V(P.m.half * 0.55, P.m.l.foot.y, 0).applyQuaternion(q)); const rStand = stand.clone().add(V(-P.m.half * 0.55, P.m.r.foot.y, 0).applyQuaternion(q));
    const lFoot = lStand.clone().lerp(step.clone().add(V(0.1, 0, 0)), ramp(k, 0.1, 0.29)).lerp(feetSeat.l, ramp(k, 0.62, 0.98));
    const rHang = V(rootXZ.x - 0.05, max(this.gy(rootXZ.x, rootXZ.z) + P.m.r.foot.y, y - 0.5), rootXZ.z + 0.1 * (1 - kk)); const rFoot = rStand.clone().lerp(rHang, ramp(k, 0.15, 0.45)).lerp(feetSeat.r, ramp(k, 0.7, 0.98));
    return { root: V(rootXZ.x, 0, rootXZ.z), ry: mixA(from.ry, seatRy, ease((k - 0.45) / 0.5)), down: (P.m.hipY - hipY) * ramp(k, 0.8, 1), elev: y, feet: { l: { p: lFoot, pitch: 0.3 * (1 - ramp(k, 0.4, 0.6)) }, r: { p: rFoot, pitch: 0 } }, pole: { l: V(0.1, 0.6, 1), r: V(-0.1, 0.6, 1) }, lean: 0.08 + 0.1 * win(t, sit.climb0, sit.seat, 0.3) };
  }

  gesture(P, s, k, t, name) {
    const side = s === 'l' ? 1 : -1; const shoulder = P.b[`${s}Arm`].getWorldPosition(V()); const Lm = P.m[s].arm; const adult = P.H > 1.3;
    const rel = (x, y, z) => shoulder.clone().add(V(side * x, y, z).multiplyScalar(Lm).applyQuaternion(P.q));
    const dir = (x, y, z) => V(side * x, y, z).applyQuaternion(P.q).normalize();
    const reach = (p, f = 0.97) => { const d = p.clone().sub(shoulder); if (d.length() > Lm * f) p.copy(shoulder).addScaledVector(d.normalize(), Lm * f); return p; };
    const age = t - k.t; const per = k.period || 1.2;
    switch (k.g) {
      case 'point': case 'pointUp': case 'pointLow': {
        const to = this.spot(k.to, P).sub(shoulder).normalize().applyQuaternion(P.q.clone().invert()); const x = max(-0.25, min(0.55, side * to.x));
        const lo = k.g === 'pointLow' ? -0.9 : -0.7, hi = k.g === 'pointUp' ? 0.5 : 0.2; const y = max(lo, min(hi, to.y)); const z = max(0.5, to.z);
        return { p: rel(...V(x, y, z).setLength(k.g === 'pointUp' ? 0.85 : 0.9).toArray()), curl: 0.35, palm: dir(-0.3, -1, 0), roll: 0.6, bend: 0.3 };
      }
      case 'wave': { const w = sin(age * (PI * 2 / per)); const ph = ramp(t, k.t + 0.35, k.t + 0.9); const big = k.big ? 1.25 : 1; const slow = 1 - (k.slow ? 0.4 * ramp(t, k.slow, k.slow + 2) : 0); return { p: rel(0.5 + 0.14 * w * ph * big * slow, adult ? 0.05 : 0.22, 0.45), curl: 0.05, palm: dir(0, 0, 1), roll: 1.25, bend: 0.35 }; }
      case 'popup': return { p: rel(0.46, 0.2, 0.4), curl: 0.08, palm: dir(0, 0.3, 1), roll: 1.2, bend: 0.35 }; // ~20 deg above the shoulder, elbow bent
      case 'cheer': return { p: rel(0.62, 0.12, 0.3), curl: 0.05, palm: dir(0, 1, 0.3), roll: 1.1, bend: 0.35 };
      case 'up': return { p: rel(adult ? 0.34 : 0.38, -0.6, 0.48), curl: 0.08, palm: dir(0, 1, 0.1), roll: 1.2, bend: 0.4 };
      case 'tummy': return { p: rel(-0.02, -0.66, adult ? 0.36 : 0.42), curl: 0.2, palm: dir(0, 0, -1), roll: 1.0, bend: 0.35 };
      case 'belly': return { p: rel(0.02, -0.62, 0.5), curl: 0.2, palm: dir(0, 0, -1), roll: 1.0, bend: 0.35 };
      case 'together': return { p: rel(-0.12, -0.42, 0.72), curl: 0.25, palm: dir(-1, 0.1, 0), roll: 0.8, bend: 0.4 };
      case 'open': return { p: rel(0.55, -0.3, 0.55), curl: 0.05, palm: dir(0, 0.35, 1), roll: 1.1, bend: 0.3 };
      case 'heart': return { p: rel(-0.3, -0.35, 0.42), curl: 0.2, palm: dir(0, 0, -1), roll: 1.0, bend: 0.4 };
      case 'palm': return { p: rel(0.08, -0.55, 0.78), curl: 0.02, palm: dir(0, 1, 0), roll: 1.3, bend: 0.4 };
      case 'rein': return { p: rel(-0.05, -0.55, 0.62), curl: 0.6, palm: dir(-1, 0, 0), roll: 0.6, bend: 0.4 };
      case 'beckon': { const w = sin(age * PI * 2 / 0.8); return { p: rel(0.32 + 0.12 * w, 0.05, 0.62), curl: 0.3 + 0.2 * w, palm: dir(0, 0.6, 0.8), roll: 1.0, bend: 0.35 }; }
      case 'touch': { const p = this.spot(k.to, P).add(V(0, 0.07, 0)); return { p: reach(p, 0.97), curl: 0.2, palm: V(0, -1, 0), roll: 1.1, bend: 0.5 }; }
      case 'hatPoint': { // the hand stays 0.25 m from his head centre (>= 0.15 m from the hat), on the side of the target, in front
        const hp = P.headPoint(); return { p: hp.add(V(side * 0.34, 0.14, 0.26).applyQuaternion(P.q)), curl: 0.3, palm: dir(0, -0.3, 1), roll: 0.6, bend: 0.3 }; }
      case 'mittenUp': { // over the bale top: up at 76.4, waves 77.08 and 79.12, squeezes on "soft" 78.42, lifts away 79.4
        const y = 0.8 + (ST.SPOT.baleTop[1] + 0.2 - 0.8) * ramp(t, 76.0, 76.75) - 0.45 * ramp(t, 79.4, 79.95); // straight up from the shoulder: the arm is only 0.48 m
        const wv = (a, b) => win(t, a, b, 0.15, 0.2) * sin((t - a) * PI * 2 / 0.9) * 0.1; const sq = win(t, 78.42, 78.85, 0.1, 0.2);
        return { p: reach(V(-10.22 + 0.2 * ramp(t, 79.3, 79.9) + 0.18 * (1 - ramp(t, 76.35, 76.95)) + wv(77.08, 78.3) + wv(79.12, 79.5), y - 0.03 * sq, -3.66), 1.0), curl: 0.9 * sq + 0.05, palm: V(0, 0, 1), roll: 1.0, bend: 0.4 };
      }
      case 'pat': { // the mitten follows the deer's forehead: hover, then a stroke and two contacts (gap 0 at PAT_T)
        const D = this.deer.userData; const f = D.forehead(); const bk = V(-1, 0, 0).transformDirection(D.head.matrixWorld); const upv = V(0, 1, 0).transformDirection(D.head.matrixWorld);
        const bump = (T0) => ramp(t, T0 - 0.35, T0) * (1 - ramp(t, T0 + 0.12, T0 + 0.4)); const cc = max(bump(ST.PAT_T[0]), bump(ST.PAT_T[1]));
        const away = 0.3 * (1 - ramp(t, 81.9, 82.3)) + 0.3 * ramp(t, 83.9, 84.4); const slide = -0.03 * sin(PI * clamp01((t - ST.PAT_T[0]) / 1.12)); // strokes forward toward the nose, away from the ear and antler bases
        const sd = P.q.clone(); const out = V(-0.8, -0.6, 0.2).applyQuaternion(sd).normalize(); // arrives and leaves down and out on his right side, never across his own face or up into the antler and ear bases
        return { p: reach(f.addScaledVector(bk, slide).addScaledVector(upv, 0.006 + 0.02 * (1 - cc)).addScaledVector(out, away), PAT_REACH), curl: 0.06, palm: V(0, -1, 0), roll: 1.3, bend: 0.6 };
      }
      default: return { p: rel(adult ? 0.14 : 0.3, -0.92, 0.1), curl: 0.14, palm: dir(-1, 0, 0.15), roll: 0.35, bend: 0.5 };
    }
  }

  hands(name, t) {
    const P = this.actors[name]; const spec = this.story.cast[name];
    for (const s of ['l', 'r']) {
      const h = chain(spec.hands[s], t, (k) => this.gesture(P, s, k, t, name), (a, b, w) => ({ p: a.p.clone().lerp(b.p, w), curl: mixN(a.curl, b.curl, w), palm: a.palm.clone().lerp(b.palm, w).normalize(), roll: mixN(a.roll, b.roll, w), bend: mixN(a.bend, b.bend, w) }));
      if (name === 'santa') this.reinW[s] = chain(spec.hands[s], t, (k) => (k.g === 'rein' ? 1 : 0), mixN);
      // G-HEAD: no hand inside any head (own or another's): the palm target stays out of every head sphere (the hat point is 0.25 m away already)
      for (const other of Object.values(this.actors)) { if (!other.holder.visible) continue; const c = other.headPoint(); if (other === P && h.p.y < c.y - other.m.headR * 0.55) continue; const need = other.m.headR + P.m[s].palm * 0.55 + 0.03; if (h.p.distanceTo(c) < need) { const away = h.p.clone().sub(c); if (away.lengthSq() < 1e-6) away.set(0, 0, 1); h.p.copy(c).add(away.setLength(need)); } }
      P.arm(s, h.p, { palm: h.palm, curl: h.curl, roll: h.roll, bend: h.bend, ...(name === 'santa' ? { pole: V((s === 'l' ? 1 : -1) * 0.75, -0.65, 0.1) } : {}) });
    }
  }

  /** Santa's mittens ride his real hand bones; the bare hand curls away inside the cuff (copied from Santa2). */
  dressSanta() {
    const P = this.actors.santa;
    for (const s of ['l', 'r']) {
      const hand = P.b[`${s}Hand`]; const q = hand.getWorldQuaternion(Q()); const F = P.m[s].frame;
      const f = F.f.clone().applyQuaternion(q).normalize(); const n = F.n.clone().applyQuaternion(q); n.addScaledVector(f, -n.dot(f)).normalize(); const back = n.clone().negate(); const x = f.clone().cross(back);
      const M = this.mittens[s]; M.position.copy(hand.getWorldPosition(V())).addScaledVector(f, -0.01).addScaledVector(n, 0.006); M.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, f, back)); M.visible = P.holder.visible;
      hand.scale.setScalar(0.04); hand.updateMatrixWorld(true);
    }
  }

  // ----- faces: gaze, moods, and the girl's word-timed mouth (every other mouth stays closed) -----
  face(name, t) {
    const P = this.actors[name]; const spec = this.story.cast[name];
    const ang = chain(spec.lookSlow ||= spec.look.map((k) => ({ ...k, d: max(0.8, k.d ?? 0.8) })), t, (k) => P.angles(this.spot(k.at, P)), (a, b, w) => [mixN(a[0], b[0], w), mixN(a[1], b[1], w)]);
    const w = name === 'girl' ? this.wordAt(t) : null; const into = w ? 0.6 : 0;
    const k6 = floor(t * 60); let loud = 0; for (let j = 0; j < 5; j++) loud += (DATA.env[k6 - j] || 0) / 5;
    P.look(ang[0] * 0.92, ang[1] * 0.9, sin(t * 0.43 + P.seed * 2) * 0.04 + num(spec.tilt, t), (w ? (loud - 0.4) * 0.12 * into : 0) + sin(t * 0.5 + P.seed) * 0.012);
    if (!P.face) return;
    const mk = last(spec.mood, t); const age = t - mk.t; const m = mk.m;
    const M = m === 'joy' && age > 0.15 && age < 0.95 ? { lids: 0.9, happy: true, w: 1 } : m === 'wonder' || m === 'curious' ? { wide: true, w: 1 } : m === 'smile' ? { lids: 0.1, w: 0.6 } : m === 'tender' ? { lids: 0.3, w: 0.8 } : null;
    const closed = { open: 0, wide: 0.9, round: 0, teeth: 0 };
    let shape = closed;
    if (w) { shape = mouthShape(this.env, t, { start: w.start - WORDS_LEAD, end: w.end + 0.02, text: w.w }); shape.open = min(1, shape.open * 1.1); shape.round *= 0.6; }
    P.face.pose(t, shape, null, this.renderer, M);
    const brow = ({ wonder: 1, curious: 0.65, joy: 0.45, tender: 0.3, smile: 0.12 })[m] ?? 0.1;
    const bI = brow * ease(age / 0.4 + 0.3) + (w ? 0.2 * (loud - 0.35) : 0);
    for (const b of P.brows) { const I = b.morphTargetInfluences; if (!I) continue; I[0] = bI;
      if (name !== 'santa' && I.length >= 4) { I[1] = w ? min(1, shape.open * FA[0]) : 0; I[2] = w ? min(1, shape.round * min(1, shape.open * 2.5) * FA[1]) : 0; I[3] = min(1, ((m === 'joy' ? 0.85 : m === 'smile' ? 0.5 : m === 'tender' ? 0.5 : m === 'wonder' ? 0.15 : 0.2) + (w ? 0.15 * shape.wide : 0)) * FA[2] * 1.6); } }
  }
  /** The word being sung at t (the girl sings every word of every timed line). */
  wordAt(t) { let best = null; for (const w of this.words) { if (w.start - WORDS_LEAD > t) break; if (t < w.end + 0.03 && t >= w.start - WORDS_LEAD) best = w; } return best; }

  // ----- light: the day of PLAN-C, one sun, set windows, bulbs, star, flakes -----
  /** In-world and direction-layer light values at song time t: cine {sun, hemi, rim} and grade, plus the sky values for the set. */
  lightKeys(t) {
    const v = chain(LIGHT, t, (k) => k.v, mixV); const elev = chain(ELEV, t, (k) => k.v, mixN); const e = elev * PI / 180;
    const dir = V(-cos(e) * 0.97, sin(e), -0.25 * cos(e)).normalize();
    const c = (i) => hex(v[i], v[i + 1], v[i + 2]);
    return {
      elev, sunDir: dir,
      cine: { sun: { color: c(0), i: v[3], pos: dir.toArray() }, hemi: { sky: c(4), ground: c(7), i: v[10] }, rim: { color: c(11), i: v[14] } },
      grade: { exposure: v[15], sat: v[16], contrast: v[17], temp: v[18], bloom: v[19], threshold: v[20], shadows: c(21), highlights: c(24) },
      skyTop: c(27), skyHorizon: c(30),
    };
  }
  light(t, cam) {
    const k = this.lightKeys(t); const S = this.lightState; this.keys = k;
    S.sunColor ||= new THREE.Color(); S.top ||= new THREE.Color(); S.hor ||= new THREE.Color(); S.fog ||= new THREE.Color(); S.dir ||= V(); S.cam ||= V();
    S.sunColor.set(k.cine.sun.color); S.top.set(k.skyTop); S.hor.set(k.skyHorizon); S.fog.copy(S.hor).lerp(S.sunColor, 0.15); S.dir.copy(k.sunDir); S.cam.copy(cam.position);
    let windows = 0; for (const a of [128.05, 128.55, 129.10, 129.65, 130.15, 130.70]) windows += ramp(t, a, a + 0.35) / 6;
    const fl = chain(FLAKES.map(([tt, v]) => ({ t: tt, v, d: 1.0 })), t, (q) => q.v, mixN);
    // 0 flakes during the clue lines of the verses; glints (diamond dust) in the bright afternoon only
    const glints = Math.round(2500 * (1 - ramp(t, 46, 49)));
    this.set.update(t, { sun: { dir: S.dir, color: S.sunColor, elev: k.elev }, skyTop: S.top, skyHorizon: S.hor, fog: S.fog, windows, bulbs: ramp(t, ST.FIR_LIGHTS, ST.FIR_LIGHTS + 0.8), star: ramp(t, 128, 131), flakes: Math.round(fl), glints, cam: S.cam, t, look: this.lookAt || V() });
  }

  // ----- effects: bell glow, sparkles, boot puffs, gold trail, lantern (all deterministic) -----
  fx(t) {
    const D = this.deer.userData; const bell = D.bells[1].getWorldPosition(V());
    // bell glow: warm pool on each "bells" word (peak by chorus ladder) and on the outro accents
    let g = 0; const hit = (b, peak) => { const a = t - b; if (a < 0) return 0; return peak * (a < 0.2 ? a / 0.2 : max(0, 1 - (a - 0.2) / 0.9)); };
    CHORUS.BELLS.forEach((b, i) => { g = max(g, hit(b, CHORUS.PEAK[i])); });
    for (const b of [127.25, 128.05, 128.55, 129.10, 129.65, 130.15, 130.70, 137.20, 137.75, 138.30, 138.85, 140.50]) g = max(g, hit(b, 0.5));
    this.bellGlow.position.copy(bell); this.bellGlow.material.opacity = 0.9 * g; this.bellGlow.visible = g > 0.003;
    // sparkle bursts (22 each, radius 0.6): take-off, 122.48 and 123.68 over the fir
    const bursts = [[ST.DEER_T.lift, V(-18.4, 0.5, -0.2), 1.6], [122.48, V(...SPOT.fir).add(V(0.1, 1.5, 0.2)), 1.8], [123.68, V(...SPOT.fir).add(V(-0.1, 1.6, 0.3)), 1.8]];
    this.sparks.forEach((h, j) => {
      const [tb, c, dur] = bursts[floor(j / 22)]; const i = j % 22; const age = (t - tb) / dur; const on = age >= 0 && age < 1;
      const a = i * 2.39996, r = 0.6 * sqrt((i + 0.5) / 22); h.visible = on; if (!on) return;
      h.position.set(c.x + cos(a) * r * (0.4 + age), c.y + 0.25 * sin(i * 1.7) - 0.55 * age * age, c.z + sin(a) * r * (0.4 + age)); h.material.opacity = 0.9 * (1 - age) * clamp01(age * 8); h.scale.setScalar(0.06 + 0.04 * sin(i * 3.1 + t * 9));
    });
    // snow puffs at Santa's boots on each stamp
    const sp = this.story.cast.santa; const P = this.actors.santa;
    this.puffs.forEach((h, i) => { const st = sp.stomps[floor(i / 6)]; if (!st) { h.visible = false; return; } const age = (t - st[0]) / 0.9; h.visible = age >= 0 && age < 1; if (!h.visible) return;
      const T = ST.track(sp, st[0]); const sd = st[1] === 'l' ? 1 : -1; const j = i % 6; const a = j * 1.05; h.position.set(T.x + cos(T.ry) * sd * P.m.half * 0.55 + cos(a) * 0.1 * (1 + age), 0.06 + 0.25 * age, T.z - sin(T.ry) * sd * P.m.half * 0.55 + sin(a) * 0.1 * (1 + age)); h.material.opacity = 0.55 * (1 - age); h.scale.setScalar(0.16 + 0.4 * age); });
    // gold trail behind the flying sleigh, lantern from 103
    const flying = t > ST.DEER_T.lift && t < 142;
    this.trail.forEach((h, i) => { const back = i * 0.55; const p = this.path.pathAt(this.deerS - GAP - 0.8 - back); const age = back / 12; h.position.copy(p).add(V(sin(i * 3.1) * 0.15, 0.25 + cos(i * 2.3) * 0.12, sin(i * 1.7) * 0.15)); h.material.opacity = flying && p.y > 0.3 ? 0.55 * (1 - age) * clamp01(1 - i / 22) : 0; h.scale.setScalar(0.18 + 0.1 * (1 - age)); });
    this.lanternGlow.material.opacity = 0.8 * ramp(t, 103, 103.8); this.lantern.material.color.set('#FFB066').multiplyScalar(0.2 + 0.8 * ramp(t, 103, 103.8));
  }

  pose(t, camera, solo = null, building = false) {
    this.t = t; this.camPos = camera.position.clone();
    if (!building) this.light(t, camera);
    this.deerPose(t);
    for (const n of ['mommy', 'girl', 'boy', 'santa']) this.body(n, t);
    for (const n of ['mommy', 'girl', 'boy']) this.hands(n, t);
    this.hands('santa', t); this.dressSanta(); this.reinsPose(t);
    if (building) return;
    for (const n of ['mommy', 'girl', 'boy', 'santa']) this.face(n, t);
    // Santa is hidden while he moves unseen between hiding places
    const hidden = this.story.cast.santa.hide.some(([a, b]) => t >= a && t < b); const A = this.actors;
    A.santa.holder.visible = !hidden; A.santa.blob.visible = !hidden; this.mittens.l.visible = this.mittens.r.visible = !hidden;
    for (const n of ['girl', 'boy', 'mommy']) { const seen = !solo || solo.includes(n); A[n].holder.visible = A[n].blob.visible = seen; }
    this.fx(t);
  }

  camera(cam, shot, u, D) {
    const c = shot.camera?.glow || {}; const k = ease((u - (c.delay || 0)) / max(0.1, (c.move || D) - (c.delay || 0))); const mix = (a, b) => V(...a).lerp(V(...(b || a)), k);
    let pos = mix(c.from || [0, 1.0, 4.2], c.to); let look = mix(c.look || [0, 0.8, -0.3], c.look2);
    if (c.follow) { // keep a moving subject framed: offsets from where it is now (shots that follow carry start_override = their song time)
      const f = this.followPoint(c.follow, (shot.start_override ?? this.t ?? 0) + u); pos = f.clone().add(mix(c.from, c.to)); look = f.clone().add(mix(c.look || [0, 0, 0], c.look2));
    }
    cam.fov = (c.fov || 36) + ((c.fov2 || c.fov || 36) - (c.fov || 36)) * k; cam.near = 0.05; cam.far = 800; cam.updateProjectionMatrix();
    pos.x += sin(u * 0.45) * 0.004; pos.y += sin(u * 0.37) * 0.003;
    cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld(true); this.lookAt = look;
    return { look, d: pos.distanceTo(look) };
  }
  /** World position (sleigh origin, on the floor) of the sleigh at song time t, a pure function of t (no pose needed): the camera layer follows it ('follow:sleigh'). */
  sleighPos(t) { const p = this.path.pathAt(this.path.deerS(t) - GAP); p.y = max(this.gy(p.x, p.z), p.y); return p; }
  /** Santa's seat in the sleigh at t (follow:'sleighSanta' adds this lift to the camera offsets). */
  santaPos(t) { return this.sleighPos(t).add(V(0, 0.8, 0)); }
  followPoint(what, t) {
    if (what === 'sleigh') return this.sleighPos(t);
    if (what === 'sleighSanta') return this.sleighPos(t).add(V(0, 0.8, 0));
    if (what === 'deer') return this.path.pathAt(this.path.deerS(t));
    const spec = this.story.cast[what]; if (!spec) return V();
    const T = ST.track(spec, t); return V(T.x, this.gy(T.x, T.z), T.z);
  }
}

// ---------- the girl's words ----------
/** Every word of every timed line, with the words the aligner missed at a line's start filled in (lines 6 and 28 start without "where"). */
function buildWords() {
  const out = []; const norm = (x) => x.toLowerCase().replace(/[^a-z]/g, '');
  for (const l of DATA.lines) {
    const ws = l.words.filter((w) => w.start >= l.start - 0.05); if (!ws.length) continue;
    const tokens = l.text.split(/\s+/).map(norm).filter(Boolean); const idx = tokens.indexOf(norm(ws[0].w)); const gap = ws[0].start - l.start;
    if (idx > 0 && gap > 0.25) for (let i = 0; i < idx; i++) out.push({ w: tokens[i], start: l.start + gap * i / idx, end: l.start + gap * (i + 1) / idx - 0.02 });
    for (const w of ws) out.push({ ...w });
  }
  out.sort((a, b) => a.start - b.start); return out;
}
/** The held "here" of the last line: open until the voice has died away (about 127.5). */
function heldEnd() {
  const env = DATA.env; let k = floor(124.28 * 60); let quiet = 0; for (; k < floor(128.2 * 60); k++) { quiet = (env[k] || 0) < 0.1 ? quiet + 1 : 0; if (quiet >= 9) break; }
  return min(127.9, max(124.28, (k - 9) / 60));
}
