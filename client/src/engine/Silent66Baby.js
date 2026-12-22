// Episode 66: the baby (episode-66-cast/j/baby.glb, chars/baby66.py). Baby frame: lies along x, head at -x, y up.
// States from PLAN-B BB1-BB9 on the merged timing: asleep, stir, half-open eyes on "infant", yawn and sleep, fully awake on "God",
// first smile on "face", the small hand hello (it only peeks, opens and closes: no touch), yawn and sleep at the end. Pure in song time.
import * as THREE from 'three';

const { max, min, sin, PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, i = 0.4, o = 0.5) => mj((t - a) / i) * (1 - mj((t - b) / o));
const LID_OPEN = -1.45; // rad about the eye's x (as baby61c): 0 = shut

/** eye opening 0..1 [time, value] */
// v3 (PLAN-V3 8, expressive baby close-ups): awake for shot 2 (looks at the lantern, a tiny wave), half open at 31.8, a wave 33.6-35.0,
// a yawn at 37.4, sleepy-half into sleep at 39.18; eyes open at 114.3, a coo at 117.3, a two-hand wave at Teo at 121, the first smile at
// 123.0; slow blinks at 143.5 and 145.2 and asleep at 146.5. Whenever he is awake he blinks every 3-4 s.
const EYES = [[0, 0], [5.3, 0], [5.9, 0.7], [8.3, 0.65], [9.4, 0], [31.0, 0], [31.8, 0.5], [33.4, 0.62], [36.4, 0.5], [38.0, 0.42], [39.18, 0], [113.5, 0], [114.3, 0.6], [115.0, 0.92], [138.6, 0.88], [139.2, 0.7], [140.4, 0.6], [142.5, 0.6], [144.6, 0.5], [145.9, 0.35], [146.5, 0], [160, 0]];
const BLINKS = [33.2, 115.45, 116.1, 120.4, 127.2, 132.6, 138.9];
/** slow sleepy blinks [time, seconds] */
const SLOW = [[143.5, 0.6], [145.2, 0.8]];
/** the regular blink while awake: every 3-4 s (a fixed pseudo-random spacing, pure in t) */
const AUTO = (() => { const out = []; let t = 5.9, k = 0; while (t < 150) { out.push(t); k++; t += 3.0 + ((k * 0.618) % 1); } return out; })();
const SMILE = [[0, 0.3], [5.6, 0.3], [6.6, 0.55], [8.8, 0.3], [22.8, 0.3], [23.8, 0.5], [25.4, 0.3], [34.7, 0.3], [35.6, 0.6], [37.2, 0.35], [43, 0.3], [44, 0.55], [47, 0.3], [122.4, 0.25], [123.1, 0.95], [126.2, 0.85], [127.5, 0.5], [131, 0.6], [137, 0.75], [140, 0.5], [147, 0.55]];
const BROW = [[0, 0], [113.6, 0.2], [115.2, 0.7], [118.0, 0.35], [122.6, 0.7], [126.5, 0.3], [143, 0]];
const key = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * mj((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K.at(-1)[1]; };
export const babyAwake = (t) => key(EYES, t);
export const babyHandOut = (t) => max(win(t, 6.3, 7.7, 0.4, 0.5) * 0.8, win(t, 33.6, 35.0, 0.4, 0.5) * 0.8, win(t, 120.6, 122.4, 0.4, 0.5), win(t, 137.2, 138.6, 0.6, 0.6));
/** both hands up (the two-hand wave at Teo) */
export const babyBothHands = (t) => win(t, 120.6, 122.4, 0.4, 0.5);
export function babyState(t) {
  const open = key(EYES, t); let blink = 0; for (const b of BLINKS) blink = max(blink, win(t, b, b + 0.08, 0.1, 0.18));
  if (open > 0.3) for (const b of AUTO) { if (b > t + 0.5) break; if (!BLINKS.some((x) => Math.abs(x - b) < 1.2)) blink = max(blink, win(t, b, b + 0.08, 0.1, 0.18)); }
  for (const [b, d] of SLOW) blink = max(blink, win(t, b, b + d * 0.4, d * 0.3, d * 0.4));
  const eyes = open * (1 - blink);
  const yawn = win(t, 36.9, 37.9, 0.55, 0.8);
  return {
    eyes: eyes * (1 - yawn), smile: key(SMILE, t), brow: key(BROW, t), yawn: 0.85 * yawn,
    coo: max(win(t, 33.5, 34.0, 0.3, 0.4) * 0.6, win(t, 117.0, 117.8, 0.3, 0.45) * 0.7, win(t, 119.0, 120.0, 0.35, 0.5) * 0.6), pout: max(win(t, 4.1, 5.0, 0.3, 0.6) * 0.5, win(t, 27.9, 28.8, 0.3, 0.6) * 0.5, win(t, 112.4, 113.4, 0.3, 0.6) * 0.5),
    breathe: 0.5 - 0.5 * Math.cos(2 * PI * t * 34 / 60), kick: max(win(t, 4.4, 4.9, 0.25, 0.5), win(t, 28.1, 28.6, 0.3, 0.5), win(t, 112.5, 113.2, 0.3, 0.5), win(t, 119.2, 119.8, 0.3, 0.5)),
    hand: babyHandOut(t), hand2: babyBothHands(t), turn: 0.1 * win(t, 4.3, 5.8, 0.8, 1.0) + 0.14 * win(t, 27.9, 29.6, 0.9, 1.2) + 0.12 * win(t, 112.6, 114.2, 0.9, 1.0),
  };
}

export class Silent66Baby {
  constructor(scene) {
    this.group = new THREE.Group(); this.group.name = 'silent66_babyRoot'; this.group.add(scene); this.group.updateMatrixWorld(true);
    const by = (n) => scene.getObjectByName(n);
    this.head = by('Head'); this.hand = by('HandPeek'); this.lids = ['EyelidL', 'EyelidR'].map(by).filter(Boolean); this.balls = ['EyeBallL', 'EyeBallR'].map(by).filter(Boolean);
    this.brows = ['BrowL', 'BrowR'].map(by).filter(Boolean); this.browY = this.brows.map((b) => b.position.y); this.headQ = this.head.quaternion.clone();
    this.fingers = [0, 1, 2, 3].map((i) => ({ F: by(`Finger${i}`), T: by(`Tip${i}`) })); this.thumb = by('Thumb');
    this.mouth = null; this.cloth = []; let top = 0.14;
    scene.traverse((o) => {
      if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = !o.morphTargetDictionary; o.frustumCulled = false;
      for (const m of [].concat(o.material)) if (m) m.metalness = 0;
      const d = o.morphTargetDictionary; if (d && 'ChestSwell' in d) this.cloth.push(o); if (d && 'smile' in d) this.mouth = o;
    });
    // the swaddle's top over the chest: where the little hand lies when it peeks out
    const sw = by('Swaddle'); if (sw) { sw.updateMatrixWorld(true); let y = 0; sw.traverse((o) => { if (!o.isMesh) return; const P = o.geometry.attributes.position; const p = V(); for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (Math.abs(p.x + 0.09) < 0.02 && Math.abs(p.z) < 0.03) y = max(y, p.y); } }); if (y > 0) top = y; }
    this.top = top; this.set(babyState(0), null);
  }
  /** headCentre / face point in the world */
  headPoint() { this.group.updateMatrixWorld(true); return this.head.localToWorld(V(-0.068, 0.006, 0)); }
  set(S, lookAt) {
    this.head.quaternion.copy(this.headQ).premultiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), S.turn || 0));
    for (const L of this.lids) L.rotation.x = LID_OPEN * clamp(S.eyes);
    let yaw = 0, pitch = 0;
    if (lookAt && this.balls[0]) { const eye = this.balls[0].parent; this.group.updateMatrixWorld(true); const d = eye.worldToLocal(lookAt.clone()); yaw = clamp(Math.atan2(d.x, max(0.01, d.z)), -0.21, 0.21); pitch = clamp(Math.atan2(-d.y, Math.hypot(d.x, d.z)), -0.14, 0.14); }
    for (const b of this.balls) b.rotation.set(pitch, yaw, 0);
    this.brows.forEach((b, i) => { b.position.y = this.browY[i] + 0.002 * (S.brow || 0); });
    if (this.mouth) { const d = this.mouth.morphTargetDictionary, I = this.mouth.morphTargetInfluences; const y = S.yawn || 0;
      if ('smile' in d) I[d.smile] = clamp(S.smile) * (1 - y); if ('open' in d) I[d.open] = 0; if ('yawn' in d) I[d.yawn] = y; if ('coo' in d) I[d.coo] = (S.coo || 0) * (1 - y); if ('pout' in d) I[d.pout] = (S.pout || 0) * (1 - y); }
    for (const m of this.cloth) { const d = m.morphTargetDictionary, I = m.morphTargetInfluences; if ('ChestSwell' in d) I[d.ChestSwell] = S.breathe || 0; if ('Kick' in d) I[d.Kick] = S.kick || 0; }
    if (this.hand) {
      const o = clamp(S.hand || 0); this.hand.visible = o > 0.02;
      this.hand.position.set(-0.1, this.top - 0.03 + 0.042 * o, 0.012); this.hand.rotation.set(0, -0.5, -0.25);
      // open and close twice: a little wave of the whole fist, no grasp of anything
      const curl = 0.5 - 0.5 * sin(2 * PI * ((S.t || 0) - 137.6) * 1.1);
      for (const { F, T } of this.fingers) { if (F) F.rotation.z = 0.15 + 0.7 * curl; if (T) T.rotation.z = 0.2 + 0.8 * curl; }
    }
    this.group.updateMatrixWorld(true);
  }
}
