// Episode 61 "Away in a Manger" v2 correction pass, workstream BABY (17 Dec 2026; user feedback item 2 and the baby part of item 3).
// Opt-in: only Manger61Stage (setting.manger61) creates it; the ep 58 baby (Manger58Baby.js) is imported read-only and unchanged.
//
// 1. Manger61Baby: the same code-built swaddled newborn (no new asset, no Meshy) with a soft-body animation layer, all pure
//    functions of song time (the same t gives the same picture):
//    - breathing: the swaddle's chest and tummy rise by VERTEX displacement of its lathe and of the fold ribbons that lie on it
//      (radial, upper half only: the underside that lies on the hay or in Mary's hands never moves), 30-40 breaths / min with a
//      slow drift and a deeper sigh now and then; amplitude about 3 mm (the ep 58 uniform scale was 1 mm at 18 / min)
//    - eyes: asleep the lids stay shut but now and then open slowly a little and close again (REM flutter); awake he blinks
//    - sleeping movements: a tiny head roll now and then, little sucking mouth movements, a foot kick under the linen (a bump of the
//      foot end), and once laid the little hand rests out of the fold at times with a finger twitch
// 2. nestHay: the manger's hay is hollowed where he lies (the lump pushed down under him, strands through him lowered), so no
//    straw goes through the blanket or the baby (v1: straw 7.3 cm inside him, 391 points through his upper half)
// 3. babyPose61 / layJobs61 / layBody61: Mary's carry and lay (0:21-0:32): palms ON the linen under his head-and-shoulders and
//    under his bottom (v1: one palm hovered 3.4 cm below him all through the carry, the other hand 1.7-3 cm in him), his hips
//    touch the hay first and his head last (the head higher than the body until the body is down), and she lowers him by bending
//    the knees and dropping the pelvis with a straight-backed hip hinge (v1: knees 7-36 deg, pelvis 1.3 cm, a curled waist fold)
import * as THREE from 'three';
import { Manger58Baby } from './Manger58Baby.js';

const { PI, sin, cos, max, min, exp, atan2, hypot, sqrt } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const env = (t, a, rise, hold, fall) => (t < a || t > a + rise + hold + fall ? 0 : t < a + rise ? smooth((t - a) / rise) : t < a + rise + hold ? 1 : 1 - smooth((t - a - rise - hold) / fall));
const rng = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let x = s; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };

// the ep 58 swaddle (Manger58Baby.js, read): half length, chest radius, the lathe profile
export const SW_HALF = 0.19, SW_R = 0.088, HEAD_R = 0.066;
export const prof = (u) => { const base = SW_R * (0.74 + 0.26 * smooth(u / 0.22)) * (1 - 0.4 * smooth((u - 0.45) / 0.55)); const cap = u > 0.9 ? sqrt(max(0.0025, 1 - ((u - 0.9) / 0.1) ** 2)) : 1; return base * cap; };
// v2b-baby: the detailed cloth (wraps, hems, collar) lies up to 1.3 cm over the lathe: its measured reach per (u, th) bin, so the
// outline (sdf, undersideY, the touch targets) is the cloth's real surface, not the lathe under it. Set by attachModel
let CLOTH = null; const CU = 40, CT = 36;
export const clothOut = (u, th) => { if (!CLOTH) return 0; const i = min(CU - 1, max(0, Math.floor(u * CU))); const j = ((Math.floor((th + PI) / (2 * PI) * CT) % CT) + CT) % CT; return CLOTH[i][j]; };
const SW_Y = SW_R * 0.93; // the swaddle axis above his underside (the ep 58 breathing scale is replaced by the vertex layer)
const HEAD_C = [-0.265, 0.0704, 0]; // the head's centre in the baby's frame (neck -0.2 + head -0.065 along x; the neck's roll keeps it there)
// v2e-baby: baby61c's hood round the face (static in the baby frame): inside a ball round the head centre and above hoodCy(x) (its flattened
// underside, chars/baby61c.py cy); r and the slack below cy measured from the glb by attachModel; null for baby61 / 61b
let HOOD = null; const hoodCy = (x) => 0.006 + 0.018 * smooth((x + 0.255) / 0.04);
const dHood = (x, y, z) => (HOOD ? max(hypot(x - HEAD_C[0], y - HEAD_C[1], z - HEAD_C[2]) - HOOD.r, hoodCy(x) + HOOD.slack - y) : 9);
/** his outline in his own frame (no breathing): swaddle lathe, the collar round the neck end, the head */
export function sdfLocal(x, y, z) {
  const yy = (y - SW_Y) / 0.93; const r = hypot(yy, z); const u = (x + SW_HALF) / (2 * SW_HALF);
  const co = CLOTH ? clothOut(clamp(u), atan2(z, yy)) : 0; // v2b-baby
  const dS = u >= 0 && u <= 1 ? (r - prof(u) - co) * 0.95 : hypot((u < 0 ? -u : u - 1) * 2 * SW_HALF, max(0, r - prof(clamp(u)) - co));
  const dC = hypot(hypot(y - SW_Y, z) - 0.067, x + SW_HALF - 0.012) - 0.011;
  const dH = hypot(x - HEAD_C[0], y - HEAD_C[1], z - HEAD_C[2]) - HEAD_R * 1.04; return min(dS, dC, dH, dHood(x, y, z)); // v2e-baby: + the hood
}
/** the lowest point of his outline under body coordinate x (baby frame, m): where a supporting palm lies */
const _bot = new Map();
export function undersideY(x) { // over a palm's width (x +-3 cm, z +-3 cm): the lowest point inside him
  const k = Math.round(x * 1000); if (_bot.has(k)) return _bot.get(k); let lo = 0.15;
  for (let dx = -0.03; dx <= 0.0301; dx += 0.01) for (let zz = -0.03; zz <= 0.0301; zz += 0.01) for (let y = -0.02; y < lo; y += 0.0005) if (sdfLocal(x + dx, y, zz) < 0) { lo = y; break; }
  _bot.set(k, lo); return lo; }

// ------------------------------------------------------------------ timing tables (song seconds, deterministic)
const END = 290;
function schedule(seed, gapLo, gapHi, first = 2) { const R = rng(seed); const out = []; for (let t = first + R() * gapLo; t < END; t += gapLo + R() * (gapHi - gapLo)) out.push([t, R(), R()]); return out; }
const FLUTTER = schedule(611, 13, 24, 3).concat([[24.6, 0.6, 0.4]]); // a slow REM flutter, plus one in the close shot of him in her arms (07 B, 24-29 s)
const BLINK = schedule(612, 3.5, 8, 1);
const KICK = schedule(613, 7, 15, 4);
const SUCK = schedule(614, 17, 29, 9);
const ROLL = schedule(615, 24, 40, 6);
const PEEK = schedule(616, 30, 45, 34); // once laid: the little hand rests out of the fold for a while
const NOT_DURING = [[28.6, 32.4]]; // nothing that changes his outline while Mary lays him down (her hands are on him)
const quiet = (t) => NOT_DURING.some(([a, b]) => t > a - 0.5 && t < b + 0.5);

/** breaths: phase (rad) and amplitude factor at t. Rate 34 / min drifting +-5 (newborn asleep 30-40), a sigh every 30-50 s */
const SIGH = schedule(617, 30, 50, 12);
export function breath(t) {
  const ph = 2 * PI / 60 * (34 * t - 3 * 23 / (2 * PI) * cos(2 * PI * t / 23) - 2 * 9.7 / (2 * PI) * cos(2 * PI * t / 9.7 + 1));
  const b = 0.5 - 0.5 * cos(ph + 0.35 * sin(ph)); // inhale a little quicker than the exhale
  const sigh = SIGH.reduce((m, [a]) => max(m, env(t, a, 0.6, 0.4, 1.4)), 0);
  return { b, amp: 1 + 0.12 * sin(2 * PI * t / 17) + 0.7 * sigh, ph };
}
const BREATH_AMP = 0.0035; // m of radius at the peak of the chest-tummy bump (upper side), the sigh 1.7 x
const wU = (u) => exp(-(((u - 0.38) / 0.17) ** 2)); // chest and tummy (a newborn breathes with the tummy)
const gTh = (th) => ((1 + cos(th)) / 2) ** 1.5; // upper half only: the underside lies on the hay or her palms

// v2b-baby (draft 11, user: "the baby should be very detailed ... slightly bigger ... the swaddle very much detailed"): the detailed
// model storage/media/episode-61-cast/baby61.glb (chars/baby61.py, Blender, built in this same baby frame at unit size), shown 17 %
// bigger by the group's scale. The analytic outline (sdf, undersideY, the grips) is the same lathe in the baby frame, so it scales
// with the group; world-unit offsets use this.k. Fallback: M61_BABY_OLD (env, window flag or ?M61_BABY_OLD in the URL) keeps the ep 58 meshes
export const BABY_K = 1.17;
// v2d-baby: baby61b (body under the swaddle, expression keys yawn / coo / pout). M61_BABY_V2=0 (env, window flag or ?M61_BABY_V2=0) -> baby61
const babyV2Off = () => { try { if (typeof process !== 'undefined' && process.env?.M61_BABY_V2 === '0') return true; if (typeof window !== 'undefined' && (window.M61_BABY_V2 === false || window.M61_BABY_V2 === 0 || /M61_BABY_V2=0/.test(window.location?.search || ''))) return true; } catch { /* no env */ } return false; };
// v2e-baby: baby61c (hood, crossing flaps, new face) unless M61_BABY_V3=0 (-> baby61b); M61_BABY_V2=0 still -> baby61
const babyV3Off = () => { try { if (typeof process !== 'undefined' && process.env?.M61_BABY_V3 === '0') return true; if (typeof window !== 'undefined' && (window.M61_BABY_V3 === false || window.M61_BABY_V3 === 0 || /M61_BABY_V3=0/.test(window.location?.search || ''))) return true; } catch { /* no env */ } return false; };
export const BABY_GLB = babyV2Off() ? 'episode-61-cast/baby61' : babyV3Off() ? 'episode-61-cast/baby61b' : 'episode-61-cast/baby61c';
// v2d-baby: expression beats (song s): [from, rise, hold, fall, key, weight]; keys absent from the model are skipped
// v2e-baby: re-timed to the lyrics (exports/.../2026-12-18T02-35-07-2160p/captions.srt = song time): 'asleep in the hay' pout / smile, 'the poor
// baby wakes' yawn, 'no crying He makes' smile + coo, 'laid down His sweet head' smile
const EXPR = [[41.0, 0.8, 3.0, 1.0, 'smile', 0.6], [50.0, 0.8, 2.6, 1.0, 'yawn', 0.85], [58.6, 0.6, 3.4, 1.0, 'smile', 0.9], [62.8, 0.5, 1.4, 0.6, 'coo', 0.6],
  [96.0, 0.7, 3.5, 1.0, 'smile', 0.7], [110.5, 1.0, 2.5, 1.0, 'pout', 0.5], [119.0, 0.8, 2.6, 1.0, 'yawn', 0.85], [127.0, 0.6, 3.2, 1.0, 'smile', 0.9], [131.0, 0.5, 1.4, 0.6, 'coo', 0.6],
  [160.6, 0.7, 4.8, 1.2, 'smile', 0.9], [176.0, 1.0, 2.5, 1.0, 'pout', 0.45], [184.5, 0.8, 2.6, 1.0, 'yawn', 0.85], [193.2, 0.6, 3.0, 1.0, 'smile', 0.9], [197.0, 0.5, 1.4, 0.6, 'coo', 0.6],
  [226.0, 0.7, 4.6, 1.0, 'smile', 0.8], [242.0, 1.0, 2.5, 1.0, 'pout', 0.4], [250.5, 0.8, 2.6, 1.0, 'yawn', 0.85], [258.8, 0.6, 3.2, 1.0, 'smile', 0.9], [262.5, 0.5, 1.4, 0.6, 'coo', 0.6], [276.0, 0.8, 4.0, 1.2, 'smile', 0.7]];
export const babyOld = () => { try { if (typeof process !== 'undefined' && process.env?.M61_BABY_OLD) return true; if (typeof window !== 'undefined' && (window.M61_BABY_OLD || /M61_BABY_OLD/.test(window.location?.search || ''))) return true; } catch { /* no env */ } return false; };
const LID_OPEN = -1.45; // rad about the eye's x: the lid rolls up under the brow (0 = shut)

export class Manger61Baby extends Manger58Baby {
  constructor() {
    super();
    // the swaddle meshes that are displaced (the lathe and the three ribbons lie in the swaddle's own frame, before its y 0.93 scale)
    this.soft = []; for (const m of this.swaddle.children) if (m.isMesh && m.geometry?.attributes?.position && m !== this.crease && m.geometry.type !== 'TorusGeometry') { const P = m.geometry.attributes.position; m.geometry = m.geometry.clone(); this.soft.push({ m, P0: Float32Array.from(m.geometry.attributes.position.array) }); void P; }
    this.handTh = this.handAngle; this.fx = true; this.k = 1; this.set({ eyes: 0, smile: 0.3, yawn: 0, handOut: 0, headTurn: 0, breathe: 0 });
  }
  /** v2b-baby: show the detailed model (a loaded glTF scene of baby61.glb) in place of the ep 58 meshes; the groups, anchors and the
   *  animation logic stay (the head under the neck's roll, the hand group, the breathing / kick as the morphs ChestSwell / Kick) */
  attachModel(root) {
    if (!root || babyOld()) return false;
    const by = (n) => { let f = null; root.traverse((o) => { if (!f && o.name === n) f = o; }); return f; };
    const head = by('Head'), hand = by('HandPeek'); if (!head || !hand) return false;
    const old = []; this.group.traverse((o) => { if (o.isMesh) old.push(o); }); for (const m of old) m.parent.remove(m); // the ep 58 meshes leave the scene (set() may still touch them)
    this.soft = []; this.k = BABY_K; this.group.scale.setScalar(BABY_K);
    const cloth = []; for (const n of ['Swaddle', 'WrapUnder', 'WrapOver', 'HemUnder', 'HemOver', 'HemWaist', 'Collar', 'Foot']) { const o = by(n); if (o) cloth.push(o); }
    const hood = []; root.traverse((o) => { if (!o.isMesh) return; if (/^Cloth_/.test(o.name)) cloth.push(o); else if (/^Hood_/.test(o.name)) hood.push(o); }); // v2e-baby: baby61c flaps / bands / hood
    for (const o of [...cloth, ...hood]) { o.removeFromParent(); this.group.add(o); }
    head.removeFromParent(); head.position.set(0, 0, 0); head.quaternion.identity(); this.neck.add(head);
    hand.removeFromParent(); hand.position.set(0, 0, 0); hand.quaternion.identity(); this.hand.add(hand);
    const G = this.glb = { cloth: [], lids: ['EyelidL', 'EyelidR'].map(by).filter(Boolean), mouth: null, fingers: [0, 1, 2, 3].map((i) => ({ F: by(`Finger${i}`), tip: by(`Tip${i}`) })), thumb: by('Thumb'), head, hand };
    for (const o of [...cloth, ...hood, head, hand]) o.traverse((m) => { if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; for (const mm of [].concat(m.material)) if (mm) mm.metalness = 0;
      const d = m.morphTargetDictionary; if (d && 'ChestSwell' in d) G.cloth.push(m); if (d && 'smile' in d) G.mouth = m; });
    // the cloth's reach over the lathe (local radial units, as sdf's r), dilated one bin; and the head's reach per direction
    const T = Array.from({ length: CU }, () => new Float32Array(CT)); const p = V();
    for (const m of cloth) { m.updateMatrix(); const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m.matrix); const yy = (p.y - SW_Y) / 0.93; const r = hypot(yy, p.z); const u = clamp((p.x + SW_HALF) / (2 * SW_HALF)); const th = atan2(p.z, yy);
      const a = min(CU - 1, Math.floor(u * CU)), b = ((Math.floor((th + PI) / (2 * PI) * CT) % CT) + CT) % CT; const o = r - prof(u); if (o > T[a][b]) T[a][b] = o; } }
    CLOTH = T.map((row, a) => Float32Array.from(row, (_, b) => { let mx = 0; for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const aa = a + da; if (aa < 0 || aa >= CU) continue; mx = max(mx, T[aa][(b + db + CT) % CT]); } return mx; })); _bot.clear();
    HOOD = null; if (hood.length) { let r = 0, sl = 0; for (const m of hood) { m.updateMatrix(); const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m.matrix); r = max(r, hypot(p.x - HEAD_C[0], p.y - HEAD_C[1], p.z - HEAD_C[2])); sl = min(sl, p.y - hoodCy(p.x)); } } HOOD = { r, slack: sl }; _bot.clear(); } // v2e-baby
    this.group.updateMatrixWorld(true); const HA = 24, HE = 12; const HR = Array.from({ length: HA }, () => new Float32Array(HE).fill(HEAD_R * 1.04)); const hi = new THREE.Matrix4().copy(this.head.matrixWorld).invert();
    const bin = (q) => { const d = q.clone().normalize(); return [min(HA - 1, Math.floor((atan2(d.z, d.x) + PI) / (2 * PI) * HA)), min(HE - 1, Math.floor((Math.asin(clamp(d.y, -1, 1)) + PI / 2) / PI * HE))]; };
    head.traverse((m) => { if (!m.isMesh) return; const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).applyMatrix4(hi); const [a, b] = bin(p); HR[a][b] = max(HR[a][b], p.length()); } });
    const HRd = HR.map((row, a) => Float32Array.from(row, (_, b) => { let mx = 0; for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const bb = b + db; if (bb < 0 || bb >= HE) continue; mx = max(mx, HR[(a + da + HA) % HA][bb]); } return mx; }));
    const hinv = new THREE.Matrix4(); this.headR = (q) => { hinv.copy(this.head.matrixWorld).invert(); const l = q.clone().applyMatrix4(hinv); const [a, b] = bin(l); return HRd[a][b]; }; // local units (x k = world)
    this.set({ ...this.state }); return true;
  }
  /** the extra radius (m, swaddle frame) of the linen at body coordinate u (0 neck .. 1 feet), angle th from straight up */
  breathAt(u, th) { const s = this._b || { b: 0, amp: 1 }; let d = BREATH_AMP * s.b * s.amp * wU(u) * gTh(th); const k = this._kick; if (k && k.w > 0) d += 0.004 * k.w * exp(-(((u - 0.86) / 0.06) ** 2)) * max(0, cos(th - k.th)) ** 2; return d; }
  set(state = {}) {
    if (!this.fx) return super.set(state);
    const t = state.breathe ?? this.state.breathe ?? 0; const S = { ...state };
    const e0 = S.eyes ?? this.state.eyes ?? 0; const q = quiet(t);
    // eyes: asleep, a slow flutter open a little and shut; awake, a blink
    if (e0 < 0.5) { let f = 0; for (const [a, r1, r2] of FLUTTER) { const hold = 0.5 + r1 * 0.8; f = max(f, (0.3 + 0.14 * r2) * env(t, a, 0.7, hold, 0.9)); } S.eyes = max(e0, f * (1 - e0 * 2)); }
    else { let bl = 0; for (const [a] of BLINK) bl = max(bl, env(t, a, 0.12, 0.04, 0.22)); S.eyes = e0 * (1 - 0.95 * bl); }
    // sucking: three little round-mouth moves (the yawn mouth at its smallest), asleep only
    if (!q && e0 < 0.5) { let s = 0; for (const [a] of SUCK) { const w = env(t, a, 0.15, 1.6, 0.25); if (w > 0) s = max(s, w * smooth((sin(2 * PI * 1.6 * (t - a)) - 0.1) * 3)); } if (s > 0) S.yawn = max(S.yawn ?? 0, 0.15 * s); }
    // the head: a tiny drift and a slow roll to one side now and then (the face rolls about the neck; the head does not move)
    { let r = 0.05 * sin(2 * PI * t / 31); for (const [a, r1, r2] of ROLL) r += (r2 < 0.5 ? -1 : 1) * (0.14 + 0.1 * r1) * env(t, a, 1.3, 2.5 + r1 * 3, 1.6); S.headTurn = clamp((S.headTurn ?? 0) + r, -1, 1); }
    // the little hand: out of the fold at times once he lies in the manger, with a finger twitch
    let tw = 0; if (t > 33.5) { let pk = 0; for (const [a, r1] of PEEK) pk = max(pk, env(t, a, 1.2, 8 + r1 * 7, 1.4)); S.handOut = max(S.handOut ?? 0, 0.5 * pk); }
    if ((S.handOut ?? 0) > 0.2) for (const [a] of KICK) tw = max(tw, env(t, a + 2.1, 0.12, 0.1, 0.35)); if (tw > 0) S.grip = max(S.grip ?? 0, 0.4 * tw);
    super.set(S);
    // breathing and a foot kick by vertex displacement (replaces the ep 58 uniform scale)
    this.swaddle.scale.set(1, 1, 1); this.swaddle.position.y = SW_Y;
    this._b = breath(t); let kw = 0, kth = 0; if (!q) for (const [a, r1] of KICK) { const w = env(t, a, 0.12, 0.08, 0.3); if (w > kw) { kw = w; kth = r1 < 0.5 ? -0.7 : 0.7; } } this._kick = { w: kw, th: kth };
    for (const { m, P0 } of this.soft) { const P = m.geometry.attributes.position; const A = P.array;
      for (let i = 0; i < A.length; i += 3) { const x = P0[i], y = P0[i + 1], z = P0[i + 2]; const r = hypot(y, z); if (r < 1e-5) continue; const u = (x + SW_HALF) / (2 * SW_HALF); const d = this.breathAt(u, atan2(z, y)); A[i + 1] = y + y / r * d; A[i + 2] = z + z / r * d; }
      P.needsUpdate = true; }
    // the hand and its fold ride on the breathing surface
    { const u = (this.handBase.x + SW_HALF) / (2 * SW_HALF); const d = this.breathAt(u, this.handAngle); this.hand.position.y += cos(this.handAngle) * d * 0.93; this.hand.position.z += sin(this.handAngle) * d; this.crease.position.y += cos(this.handAngle) * d * 0.93; this.crease.position.z += sin(this.handAngle) * d; }
    if (this.glb) this._drive(S, kw); // v2b-baby
    this.state.t = t; this.group.updateMatrixWorld(true); return this;
  }
  /** v2b-baby: the detailed model from the state set() resolved (S: eyes, smile, yawn after the flutter / suck; kw: the kick) */
  _drive(S, kw) {
    const G = this.glb; const e = clamp(S.eyes ?? 0); const open = smooth(e / 0.85);
    for (const L of G.lids) L.rotation.x = LID_OPEN * open;
    if (G.mouth) { const d = G.mouth.morphTargetDictionary, I = G.mouth.morphTargetInfluences; const yw = clamp(S.yawn ?? 0); I[d.smile] = clamp(S.smile ?? 0.3) * (1 - yw); I[d.open] = yw; }
    if (G.mouth) { const d = G.mouth.morphTargetDictionary, I = G.mouth.morphTargetInfluences; const t = this.state.breathe ?? 0; // v2d-baby: the expression beats
      for (const k of ['yawn', 'coo', 'pout']) if (k in d) I[d[k]] = 0;
      for (const [a, r, h, f, k, w] of EXPR) { const e = w * env(t, a, r, h, f); if (e > 0 && k in d) { I[d[k]] = max(I[d[k]], e); if (k !== 'smile') I[d.smile] *= 1 - e; } } }
    const b = this._b || { b: 0, amp: 1 }; const sw = b.b * b.amp; // ChestSwell is the 3.5 mm peak of breathAt (BREATH_AMP) baked
    for (const m of G.cloth) { const d = m.morphTargetDictionary, I = m.morphTargetInfluences; I[d.ChestSwell] = sw; if ('Kick' in d) I[d.Kick] = kw; }
    G.fingers.forEach((g, i) => { const o = this.fingers[i]; if (g.F && o) g.F.rotation.copy(o.F.rotation); if (g.tip && o) g.tip.rotation.copy(o.tip.rotation); });
    if (G.thumb) G.thumb.rotation.copy(this.thumb.rotation);
  }
  /** signed distance (m) of a world point to his outline (swaddle lathe incl. breathing + head sphere); for checks and the hay */
  sdf(p) {
    const l = this.swaddle.worldToLocal(p.clone()); const yy = l.y / 0.93, zz = l.z; const r = hypot(yy, zz); const u = (l.x + SW_HALF) / (2 * SW_HALF);
    const k = this.k || 1; // v2b-baby: the group's scale (local distances x k = world)
    const co = CLOTH ? clothOut(clamp(u), atan2(zz, yy)) : 0; // v2b-baby: the detailed cloth's reach over the lathe
    let dS; if (u >= 0 && u <= 1) dS = (r - prof(u) - co - this.breathAt(u, atan2(zz, yy))) * 0.95 * k; else { const dx = (u < 0 ? -u : u - 1) * 2 * SW_HALF; dS = hypot(dx, max(0, r - prof(clamp(u)) - co)) * k; }
    const dC = (hypot(hypot(l.y, l.z) - 0.067, l.x + SW_HALF - 0.012) - 0.011) * k; // the collar
    const dH = p.distanceTo(this.head.getWorldPosition(V())) - (this.headR ? this.headR(p) : HEAD_R * 1.04) * k; // v2b-baby: the detailed face's reach per direction
    const dK = this.hand.visible ? p.distanceTo(this.hand.getWorldPosition(V())) - 0.022 * this.hand.scale.x * k : 9; // the little hand when it is out
    return min(dS, dC, dH, dK, dHood(l.x, l.y + SW_Y, l.z) * k); // v2e-baby: + the hood (swaddle frame y + SW_Y = baby frame)
  }
}

// ------------------------------------------------------------------ the hay hollow (straw never through the blanket)
/** carve the manger hay (Manger61Set prop hayManger) round the laid baby. baby: a Manger61Baby already posed where he lies (its
 *  world matrix), margin m. The lump (one smooth mesh) is pushed down under him; each straw strand (36 vertices, CylinderGeometry
 *  3x1 made non-indexed by Manger61Tex.strands) that passes within the margin of him is lowered as a whole (its shape kept), into
 *  the hay below. Returns { lumpMoved, strandsLowered, maxDrop } */
export function nestHay(hay, baby, { lumpMargin = 0.009, strandMargin = 0.013, extra = [] } = {}) { // strand margin on its axis line (the strand itself is 4.5 mm thick)
  const g = hay?.group || hay; if (!g) return null; g.updateMatrixWorld(true); baby.group.updateMatrixWorld(true);
  const W = V(); const inv = new THREE.Matrix4(); const res = { lumpMoved: 0, strandsLowered: 0, maxDrop: 0 };
  const sd = (p) => min(baby.sdf(p), ...extra.map((f) => f(p)));
  g.traverse((o) => {
    if (!o.isMesh) return; const geo = o.geometry; const P = geo.attributes.position; inv.copy(o.matrixWorld).invert(); const down = V(0, -1, 0).transformDirection(inv); // world down, in mesh space
    const sy = V(0, 1, 0).applyMatrix4(o.matrixWorld).sub(V(0, 0, 0).applyMatrix4(o.matrixWorld)).length() || 1; // world metres per mesh unit along y
    if (!geo.index && P.count % 36 === 0 && P.count > 36 * 50) { // the strands
      for (let s = 0; s < P.count; s += 36) {
        // the strand's axis: its two end centres (bottom / top cap vertices of the unit cylinder, in mesh space after its own transform)
        let a = V(), b = V(); { const c = []; for (let v = s; v < s + 36; v++) c.push(V().fromBufferAttribute(P, v)); let best = -1; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const d = c[i].distanceToSquared(c[j]); if (d > best) { best = d; a = c[i]; b = c[j]; } } }
        const need = (dy) => { let worst = 9; for (let k = 0; k <= 14; k++) { W.copy(a).lerp(b, k / 14).addScaledVector(down, dy / sy).applyMatrix4(o.matrixWorld); worst = min(worst, sd(W)); } return worst; };
        if (need(0) >= strandMargin) continue; let dy = 0; while (dy < 0.25 && need(dy) < strandMargin) dy += 0.004;
        for (let v = s; v < s + 36; v++) { W.fromBufferAttribute(P, v).addScaledVector(down, dy / sy); P.setXYZ(v, W.x, W.y, W.z); }
        res.strandsLowered++; res.maxDrop = max(res.maxDrop, dy);
      }
      P.needsUpdate = true; geo.computeBoundingBox(); geo.computeBoundingSphere(); return;
    }
    if (P.count < 100) return; // the lump
    for (let v = 0; v < P.count; v++) { W.fromBufferAttribute(P, v).applyMatrix4(o.matrixWorld); if (sd(W) >= lumpMargin) continue; let dy = 0; const p0 = W.clone(); while (dy < 0.2 && sd(W.copy(p0).add(V(0, -dy, 0))) < lumpMargin) dy += 0.003;
      W.fromBufferAttribute(P, v).addScaledVector(down, dy / sy); P.setXYZ(v, W.x, W.y, W.z); res.lumpMoved++; res.maxDrop = max(res.maxDrop, dy); }
    // the lump's triangles are ~6 cm: a face between a carved vertex and a high one still cut into him (collar 0.9 cm). Faces sampled
    // (centre and three inner points); a face inside him lowers its three vertices together, repeated until none is
    const I = geo.index; if (I) for (let pass = 0; pass < 12; pass++) { let moved = 0;
      for (let k = 0; k < I.count; k += 3) { const ids = [I.getX(k), I.getX(k + 1), I.getX(k + 2)]; const Pw = ids.map((i) => V().fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld)); let worst = 9;
        for (const [a, b] of [[1 / 3, 1 / 3], [0.6, 0.2], [0.2, 0.6], [0.2, 0.2], [0.5, 0.5], [0.5, 0], [0, 0.5]]) { const c = 1 - a - b; W.copy(Pw[0]).multiplyScalar(a).addScaledVector(Pw[1], b).addScaledVector(Pw[2], c); worst = min(worst, sd(W)); }
        if (worst >= lumpMargin * 0.5) continue; for (const i of ids) { W.fromBufferAttribute(P, i).addScaledVector(down, 0.004 / sy); P.setXYZ(i, W.x, W.y, W.z); } moved++; }
      res.faceFix = (res.faceFix || 0) + moved; if (!moved) break; }
    P.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
  });
  return res;
}

// ------------------------------------------------------------------ Mary's carry and lay
// K: { LAY, MANGER_BABY } from Manger61.js (passed in: no import cycle)
export const LAY2 = { lift: 0.02, slideDur: 0.75, slide: 0.16, slideLow: 0.01, gap: 0.004, curl: 0.12, fingerUp: 0.15, // palms: 4 mm off the linen, fingers nearly flat, tipped 8.5 deg up round his side
  kneeOut: 0.06, drop: 0.04, back: 0.025, hinge: 12 * PI / 180, lean: 8 * PI / 180, bodyIn: [29.05, 1.25], bodyOut: 0.75, bodyOutDur: 1.0, // her body: pelvis down / back (m), hip hinge, spine lean
  path: { across: 1.0, hip: [0.2, 1.0], head: [1.15, 0.6], headPart: 0.4, end: 1.8 } }; // s after LAY.from: across the rim, bottom down 0.2-1.2, head 40 % with it then the rest 1.15-1.75
const GRIP = { hip: 0.10, head: -0.18 }; // body coordinates (m) of the palms: under his bottom, under his neck and the base of his head
const liftAt = (t, L) => LAY2.lift * (1 - mj((t - L.release) / LAY2.slideDur)); // his palms-high rest on her hands, settling as they slide out

/** the baby's world pose at t: in her arms (between her posed hands, as v1), along the lay path (hips down first, head last), on the hay */
export function babyPose61(S, t, K) {
  const L = K.LAY, MB = K.MANGER_BABY;
  const laid = { pos: V(MB.x, MB.y + liftAt(t, L), MB.z), quat: new THREE.Quaternion() };
  const T = LAY2.path; const t0 = L.from; if (t >= t0 + T.end) return laid;
  const live = S._holdPose(t);
  // in the carry, where her idle leans her over the manger, he is carried a little higher (up to 3 cm) so the forearm under him stays
  // above the hay (gate replica: her left sleeve 1.7 cm in the hay at 22.0 once her palm lay on the linen instead of 3 cm below it)
  if (K.RIM && t < t0 + 0.5) { const hp = V(0.115 * (S.baby?.k || 1), 0, 0).applyQuaternion(live.quat).add(live.pos); const R = K.RIM; const ox = max(0, Math.abs(hp.x) - R.x), oz = max(0, R.zN - hp.z, hp.z - R.zS); const wIn = (1 - clamp(hypot(ox, oz) / 0.15)) * (1 - mj((t - t0) / 0.5)); if (wIn > 0) live.pos.y += 0.03 * mj(wIn); }
  if (t <= t0) return live;
  // the path starts from her hold at the start of the lay, fixed in the world (cached at create): as she bends her knees the baby
  // does not ride down with her body; he goes over the rim and down onto the hay and her palms follow him (blended in over 0.5 s)
  const st = S._layStart || live; const kb = mj((t - t0) / 0.5); const hold = { pos: live.pos.clone().lerp(st.pos, kb), quat: live.quat.clone().slerp(st.quat, kb) };
  // two points: his bottom and the top of his back; across first (over the rim, a little lifted), his bottom down onto the hay,
  // his head held up the while (it comes down a little with her hands), then lowered last, slowly, onto the hay
  const k = S.baby?.k || 1; // v2b-baby: the bigger baby's grips (world m)
  const at = (pose, x) => V(x * k, 0, 0).applyQuaternion(pose.quat).add(pose.pos);
  const hip0 = at(hold, 0.115), hd0 = at(hold, -0.105), hip1 = at(laid, 0.115), hd1 = at(laid, -0.105);
  const pH = mj((t - t0) / T.across); const arc = 0.025 * sin(PI * clamp((t - t0) / (T.across * 1.2)));
  const pHip = mj((t - t0 - T.hip[0]) / T.hip[1]); const pHead = T.headPart * mj((t - t0 - T.hip[0]) / T.hip[1]) + (1 - T.headPart) * mj((t - t0 - T.head[0]) / T.head[1]);
  const hip = V(hip0.x + (hip1.x - hip0.x) * pH, hip0.y + (hip1.y - hip0.y) * pHip + arc, hip0.z + (hip1.z - hip0.z) * pH);
  const hdY = hd0.y + (hd1.y - hd0.y) * pHead + arc;
  const hd = V(hd0.x + (hd1.x - hd0.x) * pH, max(hdY, hip.y), hd0.z + (hd1.z - hd0.z) * pH); // his head never lower than his bottom
  const X = hip.clone().sub(hd).normalize(); const Z = X.clone().cross(V(0, 1, 0)).normalize(); const Y = Z.clone().cross(X);
  const quat = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  const pos = hip.clone().sub(V(0.115 * k, 0, 0).applyQuaternion(quat));
  return { pos, quat };
}

/** Mary's palms on him: from the carry to after the release. Each palm ON the linen (LAY2.gap under the lowest point of his outline
 *  over the palm's width), facing up into him, fingers across under him away from her: one hand under his neck and the base of his
 *  head, the other under his bottom. After the release both palms slide back out from under him toward her, low (the hollow in the
 *  hay), and he settles the last 2 cm as they go */
export function layJobs61(S, t, K) {
  const L = K.LAY; const w = 1 - mj((t - (L.release + LAY2.slideDur - 0.15)) / 0.5); if (w < 1e-3) return [];
  const u = mj((t - L.release) / LAY2.slideDur);
  const B = S.baby; const M = S.actors.mary; B.group.updateMatrixWorld(true);
  const Y = V(0, 1, 0).transformDirection(B.group.matrixWorld), Z = V(0, 0, 1).transformDirection(B.group.matrixWorld);
  const toward = B.group.getWorldPosition(V()).sub(M.pos('Hips')); toward.y = 0; toward.normalize();
  const k = B.k || 1; const gap = k > 1 ? (LAY2.gap - 0.0045) / k : LAY2.gap; // v2b-baby: the bigger baby (local units x k = world): the undersideY window now includes the cloth's reach, which put the palm centre 1.7 cm under him; 4.5 mm higher
  const g = (x) => B.group.localToWorld(V(x, undersideY(x) - gap, 0));
  const gHip = g(GRIP.hip), gHead = g(GRIP.head);
  const lat = M.dir(1, 0, 0); const [gl, gr] = gHip.dot(lat) >= gHead.dot(lat) ? [gHip, gHead] : [gHead, gHip]; // the grip on her left to her left hand
  const away = Z.clone().multiplyScalar(Math.sign(Z.dot(toward)) || 1); away.addScaledVector(Y, -away.dot(Y)).normalize(); // across him, away from her
  const out = [];
  for (const [side, p0] of [['Left', gl], ['Right', gr]]) { const head = p0 === gHead;
    const p = p0.clone().addScaledVector(toward, -LAY2.slide * u).addScaledVector(Y, -LAY2.slideLow * sin(PI * u)); // the slide out toward her, a little lower in the middle (under his round side)
    const f = away.clone().addScaledVector(Y, LAY2.fingerUp).normalize();
    out.push({ side, p, n: Y.clone(), f, w, curl: LAY2.curl, kind: 'baby', elbowOut: 0, head }); }
  return out;
}

/** Mary's stroke and tuck (TOUCH 45.0-46.5 and 228.66-230.4): the palm ON the linen (LAY2.gap off it) of his side nearer to her,
 *  facing into him; the stroke travels from his chest to his tummy and back. v1 aimed above / beside him out of her reach (gaps
 *  4.9-10.8 cm at full weight): she now bends to him (BENDS) and the targets lie on his surface */
export function touchTarget61(S, kind, t, from, to, side) {
  const B = S.baby; B.group.updateMatrixWorld(true); const M = S.actors.mary; const near = Math.sign(B.group.worldToLocal(M.pos('Hips')).z) || -1; // his side toward her (local z sign)
  const on = (x, th) => { const u = (x + SW_HALF) / (2 * SW_HALF); const r = prof(u) + clothOut(u, th) + (B.breathAt ? B.breathAt(u, th) : 0) + LAY2.gap; /* v2b-baby: clothOut, on the detailed cloth */ const p = V(x, SW_Y + r * cos(th) * 0.93, r * sin(th)); const nrm = V(0, cos(th) / 0.93, sin(th)).normalize(); return { p: B.group.localToWorld(p), n: nrm.transformDirection(B.group.matrixWorld).negate() }; };
  // the fingers lie along his surface (its tangent round the body: measured, fingers aimed below it went 4-5 cm into the swaddle)
  const tan = (th, dir) => V(0, -0.93 * sin(th), cos(th)).multiplyScalar(dir).normalize();
  let x, th, f;
  if (kind === 'stroke') { x = -0.07 + 0.11 * sin(PI * clamp((t - from - 0.4) / (to - from - 0.8))); th = near * 0.55; f = tan(th, -near); } // fingers over the top of him, away from her
  else if (side === 'Right') { x = -0.06; th = near * 0.8; f = tan(th, near); } // her right hand nearer his head (she faces south: her right is west), fingers down his near side
  else { x = 0.05; th = near * 1.1; f = V(1, 0, 0); } // her left along his legs, fingers toward his feet (low curvature that way; measured: fingers down his side put the ring / little finger 3.5-5.4 cm into him) // fingers down his near side (the edge tucked under); her right hand nearer his head (she faces south: her right is west)
  const g = on(x, th); if (kind === 'tuck') g.p.addScaledVector(g.n, -0.004); // the tucking hands 8 mm off the linen (their fingers curl round him: -1.6 cm at 4 mm)
  return { p: g.p, n: g.n, f: f.transformDirection(B.group.matrixWorld) };
}

/** Mary's body bends to him: the pelvis drops and goes back a little (knees bend over the locked feet), a straight-backed hip hinge,
 *  and a small spine lean; ADDED over the captured pose (nothing of it reduced). The lay (in as she starts to lay him, out as she
 *  straightens after her hands are clear: follow-through), the stroke and the tuck (v1: upright, out of reach). Returns the weight */
export const BENDS = [
  { from: 44.5, in: 0.8, to: 46.6, out: 1.0, drop: 0.03, back: 0.03, hinge: 18 * PI / 180, lean: 10 * PI / 180 }, // the stroke (45.0-46.5)
  { from: 228.1, in: 0.8, to: 230.5, out: 1.0, drop: 0.03, back: 0.03, hinge: 18 * PI / 180, lean: 10 * PI / 180 }, // the tuck (228.66-230.4)
];
export function layBody61(S, t, K) {
  const L = K.LAY; const wl = mj((t - LAY2.bodyIn[0]) / LAY2.bodyIn[1]) * (1 - mj((t - (L.release + LAY2.bodyOut)) / LAY2.bodyOutDur));
  let P = { drop: LAY2.drop, back: LAY2.back, hinge: LAY2.hinge, lean: LAY2.lean }, w = wl;
  for (const b of BENDS) { const wb = mj((t - b.from) / b.in) * (1 - mj((t - b.to) / b.out)); if (wb > w) { w = wb; P = b; } }
  if (w < 1e-3) return 0;
  const A = S.actors.mary; const Q = () => new THREE.Quaternion();
  const legs = ['Left', 'Right'].map((s) => { const hip = A.pos(`${s}UpLeg`), knee = A.pos(`${s}Leg`), ank = A.pos(`${s}Foot`); const ax = ank.clone().sub(hip).normalize(); const pole = knee.clone().sub(hip); pole.addScaledVector(ax, -pole.dot(ax)); if (pole.lengthSq() < 1e-8) pole.copy(A.dir(0, 0, 1)); pole.normalize().lerp(A.dir(0, 0, 1), 0.3).normalize();
    const toe = A.b[`${s}ToeBase`]; return { s, ank, pole, fq: A.b[`${s}Foot`].getWorldQuaternion(Q()), tq: toe ? toe.getWorldQuaternion(Q()) : null }; });
  A.shift('Hips', 0, -P.drop * w, -P.back * w); A.turn('Hips', P.hinge * w, 0, 0); A.holder.updateMatrixWorld(true);
  for (const g of legs) { A.ik(`${g.s}UpLeg`, `${g.s}Leg`, `${g.s}Foot`, g.ank, g.pole); const foot = A.b[`${g.s}Foot`]; foot.quaternion.copy(foot.parent.getWorldQuaternion(Q()).invert().multiply(g.fq)); foot.updateMatrixWorld(true);
    const toe = A.b[`${g.s}ToeBase`]; if (toe && g.tq) { toe.quaternion.copy(toe.parent.getWorldQuaternion(Q()).invert().multiply(g.tq)); toe.updateMatrixWorld(true); } }
  // the bent knees track out over the feet (gate replica: the robe of her left thigh 2.4 cm in the tunic of her right as the knees bent, 29.8-30.5)
  if (S.lab?.kneeOut) { S.lab.kneeOut(A, 'Left', LAY2.kneeOut * w); S.lab.kneeOut(A, 'Right', LAY2.kneeOut * w); }
  const lw = P.lean * w; A.turn('Spine', lw * 0.45, 0, 0); A.turn('Spine1', lw * 0.3, 0, 0); A.turn('Spine2', lw * 0.25, 0, 0);
  A.holder.updateMatrixWorld(true); return w;
}
