// "Ring Your Little Bells" (BM-H02, project ep34): one continuous performance on one market set. Opt-in: only shots
// with setting.bells use this file. Everything is a pure function of song time (preview = export). Timing comes from
// bells-data.json, measured on the user's untouched recording.
import * as THREE from 'three';
import { loadGLTF } from './three-common.js';
import { mouthShape } from './FaceRig.js';
import { Performer, V, Q, clamp01, ease, ramp, chain, keyAt, mixN, mixA } from './BellsPerformer.js';
import { market, handbell, halo, blob, environmentFor } from './BellsSet.js';
import DATA from './bells-data.json';

const { PI, sin, cos, min, max, abs, exp, atan2 } = Math;
const NAMES = ['girl', 'leo', 'boy']; // screen left → right; high, middle and low bell
const CAST = {
  girl: { asset: 'Glow Girl', height: 1.02, bell: 'high', seed: 1.3, delay: 0 },
  leo: { asset: 'Little Leo', height: 0.99, bell: 'mid', seed: 2.9, delay: 0.09 },
  boy: { asset: 'Glow Boy', height: 0.96, bell: 'low', seed: 4.4, delay: 0.17 },
};
const STARS = V(1.78, 1.75, -1.1);

// ---------- where they stand (changes only on camera cuts) ----------
export const CUT = { tree: 85.3, back: 93.25, circle: 118.15 };
const HOME = { girl: [-0.74, 0.0, 0.16], leo: [0, -0.1, 0], boy: [0.74, 0.0, -0.16] };
const FORM = [
  [0, HOME],
  [CUT.tree, { girl: [0.2, -0.2, 0.14], leo: [0.88, -0.44, 0.02], boy: [1.54, -0.18, -0.18] }],
  [CUT.back, HOME],
  [CUT.circle, { girl: [-0.62, 0.1, 0.62], leo: [0, -0.36, 0], boy: [0.62, 0.1, -0.62] }],
];
export const standAt = (name, t) => { let f = FORM[0]; for (const x of FORM) if (t >= x[0]) f = x; return f[1][name]; };

// ---------- hands: [out from the body, up, forward] in arm lengths from the shoulder ----------
const R = { ready: [0.3, -0.42, 0.7], show: [0.28, -0.22, 0.8], high: [0.68, 0.66, 0.42], low: [0.3, -0.86, 0.48], left: [0.82, -0.16, 0.42], right: [-0.7, -0.22, 0.8], offer: [0.1, -0.2, 0.9], side: [0.5, -0.3, 0.62], near: [0.04, -0.4, 0.68], still: [0.2, -0.5, 0.7], lift: [0.42, -0.02, 0.68] };
const L = { down: [0.24, -0.9, 0.1], open: [0.42, -0.5, 0.6], tummy: [-0.05, -0.68, 0.55], out: [0.55, -0.62, 0.3], ear: [0.5, 0.2, 0.28] };

const right = { girl: [], leo: [], boy: [] }; const left = { girl: [], leo: [], boy: [] };
const K = (map, who, t, pose, d = 0.6) => { for (const w of who === 'all' ? NAMES : [who]) map[w].push({ t: t + (who === 'all' ? CAST[w].delay * 0.5 : 0), pose, d }); };
K(right, 'all', 0, 'ready', 0.01); K(left, 'all', 0, 'down', 0.01);
// intro: each bell is lifted into view as its tone is heard
K(right, 'girl', 0.1, 'show', 0.5); K(right, 'girl', 2.2, 'ready', 0.7);
K(right, 'leo', 2.2, 'show', 0.5); K(right, 'leo', 3.4, 'ready', 0.7);
K(right, 'boy', 3.1, 'show', 0.5); K(right, 'boy', 4.9, 'ready', 0.7);
/** The chorus gesture a toddler can copy: bell out front for "ding-a-ling", to the side for "ding-a-dong", offered to
 *  the viewer on "come and ring your bell along". */
function chorus(i) {
  const l = DATA.lines.slice(i, i + 6);
  K(right, 'all', l[0].start - 0.45, 'show', 0.4); K(left, 'all', l[0].start - 0.45, 'down', 0.5);
  K(right, 'all', l[2].start - 0.1, 'ready', 0.7); K(left, 'all', l[2].start, 'tummy', 0.8);
  K(right, 'all', l[3].start - 0.35, 'side', 0.4); K(left, 'all', l[3].start - 0.35, 'out', 0.5);
  K(right, 'all', l[5].start - 0.15, 'offer', 0.55); K(left, 'all', l[5].start - 0.1, 'open', 0.6);
  K(right, 'all', l[5].end + 0.25, 'ready', 0.8); K(left, 'all', l[5].end + 0.25, 'down', 0.8);
}
for (const i of [0, 8, 16, 24, 32]) chorus(i);
// verse 1: the ringing hand settles; a friend leans in to listen
K(right, 'girl', 21.15, 'show', 0.45); K(right, 'girl', 23.75, 'still', 0.7); K(left, 'leo', 24.9, 'tummy', 0.8); K(left, 'leo', 28.0, 'down', 0.8);
// verse 2: high, low, be still
K(right, 'all', 40.15, 'high', 0.6); K(right, 'all', 41.45, 'low', 0.75); K(right, 'all', 42.75, 'still', 0.75); K(left, 'all', 40.1, 'down', 0.6);
// verse 3: one continuous shot; "left" goes to the viewer's left, "right" to the viewer's right
K(right, 'all', 67.45, 'ready', 0.4); K(right, 'all', 68.2, 'left', 0.55); K(right, 'all', 69.45, 'right', 0.65); K(right, 'all', 71.05, 'ready', 0.8); K(left, 'all', 67.5, 'down', 0.5);
// verse 4: small and soft, close to the chest
K(right, 'all', 85.3, 'near', 0.01); K(left, 'all', 85.3, 'tummy', 0.01);
// the gentle instrumental
K(right, 'all', 103.5, 'ready', 0.8); K(left, 'all', 103.5, 'down', 0.8);
// final chorus: one circle, three ways of keeping the beat
K(right, 'girl', CUT.circle, 'ready', 0.01); K(right, 'leo', CUT.circle, 'ready', 0.01); K(right, 'boy', CUT.circle, 'near', 0.01); K(left, 'all', CUT.circle, 'down', 0.01);
for (const j of [38, 41]) { const a = DATA.lines[j].start - 0.4; K(right, 'girl', a, 'lift', 0.7); K(right, 'girl', a + 1.9, 'ready', 0.8); K(right, 'leo', a, 'side', 0.8); K(right, 'leo', a + 1.7, 'near', 0.9); }
K(right, 'all', DATA.lines[43].start - 0.2, 'offer', 0.7); K(left, 'all', DATA.lines[43].start - 0.1, 'open', 0.7);
K(right, 'all', 136.9, 'near', 1.2); K(left, 'all', 136.9, 'down', 1.2);
for (const m of [right, left]) for (const w of NAMES) m[w].sort((a, b) => a.t - b.t);

// ---------- looks, moods, leaning ----------
const looks = { girl: [], leo: [], boy: [] }; const moods = { girl: [], leo: [], boy: [] }; const leans = { girl: [], leo: [], boy: [] };
const look = (who, t, at, d = 0.7) => { for (const w of who === 'all' ? NAMES : [who]) looks[w].push({ t: t + (who === 'all' && d > 0.05 ? CAST[w].delay : 0), at, d }); }; // set on a cut (tiny d): no delay, so no snap
const mood = (who, t, m, d = 0.5) => { for (const w of who === 'all' ? NAMES : [who]) moods[w].push({ t: t + (who === 'all' ? CAST[w].delay : 0), m, d }); };
const lean = (who, t, side, fwd = 0, d = 0.8) => { for (const w of who === 'all' ? NAMES : [who]) leans[w].push({ t, side, fwd, d }); };
look('all', 0, 'cam', 0.01); mood('all', 0, 'smile', 0.01); lean('all', 0, 0, 0, 0.01);
// intro: friends notice each bell as it sounds
look('girl', 0.3, 'bell:girl'); look('leo', 0.8, 'bell:girl'); look('boy', 1.0, 'bell:girl'); mood('leo', 1.3, 'wonder'); mood('leo', 2.4, 'smile');
look('leo', 2.35, 'bell:leo'); look('girl', 2.6, 'bell:leo'); look('boy', 2.85, 'bell:leo');
look('boy', 3.3, 'bell:boy'); look('girl', 3.7, 'bell:boy'); look('leo', 3.9, 'bell:boy'); mood('girl', 4.1, 'curious'); mood('girl', 5.2, 'smile');
look('all', 5.7, 'cam');
for (const i of [0, 8, 16, 24, 32]) { const l = DATA.lines.slice(i, i + 6); look('all', l[0].start - 0.4, 'cam'); mood('all', l[0].start - 0.3, 'smile');
  // during the leader's "hear our little bells" the friends listen to one another's bells (a different pair each time)
  const n = i / 8; look(NAMES[n % 3], l[2].start, `bell:${NAMES[(n + 1) % 3]}`); look(NAMES[(n + 1) % 3], l[2].start + 0.35, `${NAMES[(n + 2) % 3]}`); look('all', l[3].start - 0.3, 'cam');
  mood('all', l[5].start, 'joy'); mood('all', l[5].start + 1.4, 'smile'); }
// verse 1
look('girl', 21.2, 'bell:girl'); look('leo', 21.8, 'bell:girl'); look('boy', 22.0, 'bell:girl'); look('girl', 24.7, 'leo'); lean('leo', 24.85, 0.5, 0.6, 1.1); lean('boy', 25.3, 0.15, 0.2, 1.0); mood('leo', 25.0, 'curious'); mood('leo', 26.8, 'wonder'); mood('leo', 28.2, 'smile'); lean('all', 28.3, 0, 0);
look('all', 28.4, 'cam');
// verse 2
look('all', 39.9, 'cam'); look('girl', 40.4, 'bell:girl'); look('leo', 40.4, 'cam'); look('boy', 41.6, 'bell:boy'); look('all', 43.0, 'cam'); mood('all', 43.1, 'calm', 0.7); look('girl', 44.3, 'bell:girl'); look('leo', 44.6, 'bell:leo'); look('boy', 44.9, 'bell:boy'); mood('all', 45.8, 'smile'); look('all', 46.5, 'cam');
// verse 3: finish the gesture, then the stars
look('all', 67.6, 'cam'); look('all', 70.75, 'stars', 1.0); mood('all', 70.9, 'wonder', 0.6); mood('all', 73.2, 'smile'); look('all', 74.5, 'cam');
// verse 4
look('all', 85.3, 'bell:leo', 0.01); mood('all', 85.3, 'calm', 0.01); look('girl', 87.25, 'leo'); look('boy', 87.35, 'leo'); look('leo', 87.4, 'cam'); mood('all', 87.32, 'joy'); mood('all', 88.7, 'smile'); look('all', 88.6, 'cam'); look('boy', 90.0, 'stars'); look('boy', 91.4, 'cam');
// instrumental: whoever answers is watched by the other two
{ let last = -9; for (const [t, who] of NAMES.flatMap((w) => DATA.strikes[w].filter(([t]) => t > 103.3 && t < 117.9).map(([t]) => [t, w])).sort((a, b) => a[0] - b[0])) {
  if (t - last < 1.7) continue; last = t; look(who, t - 0.15, `bell:${who}`, 0.75); NAMES.filter((n) => n !== who).forEach((n, i) => look(n, t + 0.1 + i * 0.12, `bell:${who}`, 0.85)); } }
look('all', 117.9, 'cam');
look('girl', CUT.circle, 'leo', 0.01); look('boy', CUT.circle, 'leo', 0.01); look('leo', CUT.circle, 'cam', 0.01); mood('all', CUT.circle, 'smile', 0.01);
look('girl', 120.2, 'boy'); look('boy', 120.5, 'girl'); look('leo', 121.4, 'girl'); look('all', 122.8, 'cam'); look('girl', 125.7, 'boy'); look('boy', 125.9, 'girl'); look('all', 128.0, 'cam');
mood('all', 130.9, 'joy'); mood('all', 132.4, 'smile'); look('girl', 134.9, 'leo'); look('boy', 135.1, 'leo'); look('all', 136.6, 'cam'); mood('all', 137.0, 'smile');
for (const m of [looks, moods, leans]) for (const w of NAMES) m[w].sort((a, b) => a.t - b.t);
// hands rest and bodies stop swaying while everyone listens
const STILL = [[24.6, 28.0], [43.0, 46.9], [138.6, 200]];

export class BellsStage {
  static async create(assetsByName) {
    const s = new BellsStage();
    s.group = new THREE.Group(); s.set = market(); s.group.add(s.set.group);
    s.actors = {}; let seed = 5;
    for (const name of NAMES) {
      const spec = CAST[name]; const asset = assetsByName[spec.asset]; if (!asset) throw new Error(`Missing character ${spec.asset}`);
      const rig = asset.clips.find((x) => x.category === 'rig') || { url: asset.model_url };
      const P = new Performer(name, await loadGLTF(rig.url), spec.height, (seed += 11)); s.actors[name] = P; s.group.add(P.holder);
      P.blob = blob(spec.height * 0.62, spec.height * 0.5, 0.42); s.group.add(P.blob);
      P.bell = handbell(spec.bell); P.bell.scale.setScalar(1.3); s.group.add(P.bell);
    }
    s.sparks = NAMES.map(() => Array.from({ length: 7 }, () => { const h = halo('#FFF0B8', 0.05, 0); s.group.add(h); return h; }));
    s.env = { rate: 60, env: DATA.env };
    return s;
  }

  environment(pmrem) { this.envMap = environmentFor(pmrem); }

  line(t) { return DATA.lines.find((l) => l.layered && t >= l.start - 0.02 && t < l.end); }

  /** The ringing motion at t: a quick flick whose peak lands on the heard strike, then it dies away. */
  ringing(name, t) {
    let swing = 0, energy = 0, since = 9, amp = 0;
    for (const [at, a] of DATA.strikes[name]) {
      const age = t - (at - 0.075); if (age < 0) break; if (age > 1.6) continue;
      const hand = a * exp(-5.2 * age) * sin(2 * PI * 3.1 * age) * ease(age / 0.05); swing += hand; energy = max(energy, a * exp(-3 * age));
      if (t - at >= -0.02 && t - at < since) { since = max(0, t - at); amp = a; }
    }
    return { swing: max(-1, min(1, swing)), energy, since, amp };
  }

  point(at, P, t) {
    if (at === 'cam') return this.camPos;
    if (at === 'stars') return STARS;
    if (at.startsWith('bell:')) return this.actors[at.slice(5)].bell.position;
    return this.actors[at].headPoint();
  }

  pose(t, camera, solo = null) {
    this.camPos = camera.position.clone(); const A = this.actors;
    // stars glow softly and steadily; a little brighter when the song names them
    const lit = 1 + 0.5 * ramp(t, 71.0, 72.4) * (1 - ramp(t, 75.4, 77.5));
    for (const st of this.set.tree.userData.stars) { st.h.material.opacity = 0.36 * lit; st.s.material.emissiveIntensity = 0.55 * lit; }
    const rings = {};
    const calm = STILL.reduce((k, [a, b]) => min(k, 1 - ramp(t, a, a + 0.9) * (1 - ramp(t, b, b + 0.8))), 1);
    for (const name of NAMES) {
      const P = A[name]; const spec = CAST[name]; P.reset();
      const [x, z, ry] = standAt(name, t);
      const feet = {}; const q = Q().setFromAxisAngle(V(0, 1, 0), ry); const root = V(x, 0, z);
      for (const s of ['l', 'r']) { const side = s === 'l' ? 1 : -1; const M = P.m[s]; feet[s] = { p: root.clone().add(V(side * max(P.m.half * 0.72, abs(M.foot.x)), M.foot.y, M.foot.z).applyQuaternion(q)) }; }
      P.place(root, ry);
      const beat = ((t - DATA.beat.phase - spec.delay) / DATA.beat.period) * PI; // one side each beat
      const sway = sin(beat * 0.5) * calm; const bob = (0.5 - 0.5 * cos(beat * 2)) * calm;
      const [ln] = chain(leans[name], t, (k) => [k.side, k.fwd], (a, b, w) => [mixN(a[0], b[0], w), mixN(a[1], b[1], w)]);
      const [hx] = chain(right[name], t, (k) => R[k.pose][0], mixN); // the body leans a little toward the ringing side
      const hips = P.b.hips; const world = hips.getWorldPosition(V()).add(V(sway * 0.016 - (hx - 0.05) * 0.06 * ramp(t, 67.9, 68.6) * (1 - ramp(t, 70.9, 71.7)), -0.006 - bob * 0.008, 0).applyQuaternion(q)); hips.position.copy(hips.parent.worldToLocal(world)); hips.updateMatrixWorld(true);
      const breathe = sin(t * 1.7 + spec.seed);
      const lr = ramp(t, 67.9, 68.6) * (1 - ramp(t, 70.9, 71.7)); // verse 3
      const tilt = -sway * 0.045 * (1 - lr) + ln[0] * 0.2 + (hx - 0.3) * (0.1 + 0.2 * lr);
      P.turn(P.b.spine, ln[1] * 0.12 + 0.012 * breathe, 0, tilt * 0.45);
      P.turn(P.b.spine1, ln[1] * 0.1, 0, tilt * 0.35); P.turn(P.b.spine2, ln[1] * 0.05 - 0.014 * breathe, 0, tilt * 0.2);
      P.legs(feet);
      P.blob.position.set(x, 0.012, z);
      rings[name] = this.ringing(name, t);
    }
    for (const name of NAMES) {
      const P = A[name]; const ring = rings[name];
      for (const s of ['l', 'r']) {
        const side = s === 'l' ? 1 : -1; const isBell = s === 'r'; const map = isBell ? right : left; const table = isBell ? R : L;
        const sh = P.b[`${s}Arm`].getWorldPosition(V()); const len = P.m[s].arm;
        const [o, top] = chain(map[name], t, (k) => V(...table[k.pose]), (a, b, w) => a.lerp(b, w));
        const idle = 0.012 * sin(t * 1.3 + CAST[name].seed + side);
        const local = V(side * o.x, o.y + idle, o.z);
        if (isBell) local.add(V(side * ring.swing * 0.085, abs(ring.swing) * 0.045, 0));
        
        const target = sh.clone().add(local.multiplyScalar(len).applyQuaternion(P.q));
        // a hand never goes into a face
        for (const other of Object.values(A)) { const c = other.headPoint(); if (other === P && target.y < c.y - other.m.headR * 0.6) continue; const need = other.m.headR + P.m[s].palm * 0.8 + (isBell ? 0.05 : 0); const d = target.distanceTo(c); if (d < need) target.copy(c).add(target.clone().sub(c).setLength(need)); }
        const pole = V(side * 0.5, -0.8, -0.35);
        if (isBell) {
          const aim = V(side * ring.swing * 0.55, 0.05, 1).normalize().applyQuaternion(P.q);
          P.arm(s, target, { palm: V(-side, 0, 0.1).applyQuaternion(P.q).normalize(), curl: 1.15, roll: 0.9, bend: 0.5, aim, pole });
        } else {
          const open = top.pose === 'open'; const palm = (open ? V(-side * 0.25, 0.75, 0.6) : top.pose === 'ear' ? V(-side * 0.7, 0, 0.7) : V(-side, 0, 0.15)).normalize().applyQuaternion(P.q);
          P.arm(s, target, { palm, curl: open ? 0.05 : 0.16, roll: open ? 0.9 : 0.35, pole });
        }
      }
      this.holdBell(P, ring);
    }
    // heads, faces
    const line = this.line(t);
    for (const name of NAMES) {
      const P = A[name]; const spec = CAST[name];
      const [ang] = chain(looks[name], t, (k) => P.angles(this.point(k.at, P, t)), (a, b, w) => [mixN(a[0], b[0], w), mixN(a[1], b[1], w)]);
      const singing = !!line; const into = singing ? clamp01(min(1, (t - line.start + 0.2) / 0.3, (line.end - t) / 0.3)) : 0;
      const k = Math.floor(t * 60); let loud = 0; for (let j = 0; j < 5; j++) loud += (DATA.env[k - j] || 0) / 5;
      const idle = sin(t * 0.5 + spec.seed) * 0.05; const beat = ((t - DATA.beat.phase - spec.delay) / DATA.beat.period) * PI;
      const [ln] = chain(leans[name], t, (kk) => kk.side, mixN);
      P.look(ang[0] * 0.9, ang[1] * 0.85, sin(beat * 0.5 + 0.6) * 0.05 * calm + ln * 0.2, into * (loud - 0.4) * 0.1 + idle * 0.3);
      if (!P.face) continue;
      const [m0, m1, mw] = keyAt(moods[name], t); const m = mw < 0.5 ? m0.m : m1.m; const age = t - (mw < 0.5 ? m0.t : m1.t);
      let shape = singing ? mouthShape(this.env, t, { start: line.start, end: line.end, text: line.text }) : null;
      // a small breath just before the friends' entrance
      const next = DATA.lines.find((l) => l.layered && l.start > t && l.start - t < 0.22);
      if (!shape && next) shape = { open: 0.16 * ease(1 - (next.start - t) / 0.22), wide: 0.85, round: 0.5, teeth: 0 };
      const M = m === 'joy' && age > 0.15 && age < 0.9 ? { lids: 0.9, happy: true, w: 1 } : m === 'wonder' || m === 'curious' ? { wide: true, w: 1 } : m === 'smile' ? { lids: 0.1, w: 0.6 } : m === 'calm' ? { lids: 0.2, w: 0.8 } : null;
      const feel = !shape && m === 'wonder' && age >= 0 && age < 1.3 ? { open: 0.26 * ease(min(age / 0.35, (1.3 - age) / 0.4)), wide: 0.82, round: 0.75, teeth: 0.1 } : null;
      P.face.pose(t, feel && feel.open > 0.1 ? feel : shape || { open: 0, wide: 0.9, round: 0, teeth: 0 }, null, this.renderer, M);
      const brow = { wonder: 0.9, curious: 0.7, joy: 0.45, smile: 0.12, calm: 0 }[m] ?? 0.1;
      for (const b of P.brows) b.morphTargetInfluences[0] = brow + (singing ? 0.2 * (loud - 0.35) : 0);
    }
    this.effects(t, rings);
    for (const name of NAMES) { const seen = !solo || solo.includes(name); const P = A[name]; P.holder.visible = P.blob.visible = P.bell.visible = seen; if (!seen) this.sparks[NAMES.indexOf(name)].forEach((h) => { h.material.opacity = 0; }); }
  }

  /** The handle goes through the fist: its middle sits in the palm and it runs across the palm, thumb side up. */
  holdBell(P, ring) {
    const hand = P.b.rHand; const q = hand.getWorldQuaternion(Q()); const F = P.m.r.frame;
    const f = F.f.clone().applyQuaternion(q).normalize(); const n = F.n.clone().applyQuaternion(q).normalize();
    let up = f.clone().cross(n).normalize(); if (up.y < 0) up.negate();
    up.lerp(V(0, 1, 0), 0.62).normalize(); // the bell hangs nearly upright while the handle stays inside the fist
    const grip = P.palmOf('r').lerp(hand.getWorldPosition(V()), 0.2).addScaledVector(n, 0.019);
    const base = Q().setFromUnitVectors(V(0, 1, 0), up);
    P.bell.position.copy(grip); P.bell.quaternion.copy(base);
    const U = P.bell.userData; const forward = V(0, 0, 1).applyQuaternion(P.q);
    // the bell mouth swings a little further than the wrist, the clapper lags the other way
    const axis = forward.applyQuaternion(base.clone().invert()).normalize();
    U.swing.quaternion.setFromAxisAngle(axis, ring.swing * 0.12);
    U.clapper.quaternion.setFromAxisAngle(axis, -ring.swing * 0.6);
  }

  /** A few small gold sparkles at the bell that is sounding, so a toddler can see which bell it is. */
  effects(t, rings) {
    NAMES.forEach((name, i) => {
      const P = this.actors[name]; const r = rings[name]; const k = r.since / 0.55;
      P.bell.updateMatrixWorld(true); const c = P.bell.userData.swing.localToWorld(V(0, P.bell.userData.mouth + 0.04, 0));
      this.sparks[i].forEach((h, j) => {
        if (k >= 1) { h.material.opacity = 0; return; }
        const a = j * 0.898 + i; const d = 0.075 + 0.1 * ease(k);
        h.position.copy(c).add(V(cos(a) * d, sin(a) * d * 0.8, 0.05));
        h.material.opacity = (1 - k) * 0.85 * r.amp; h.scale.setScalar(0.035 + 0.03 * (1 - k));
      });
    });
  }

  /** Shot camera: from → to (eye) while looking look → look2, with a gentle ease. */
  camera(cam, shot, u, D) {
    const c = shot.camera?.bells || {}; const k = ease(u / max(0.1, D)); const mix = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const pos = mix(c.from || [0, 1.15, 4.4], c.to); const lk = mix(c.look || [0, 0.75, -0.4], c.look2);
    cam.fov = (c.fov || 38) + ((c.fov2 || c.fov || 38) - (c.fov || 38)) * k; cam.near = 0.05; cam.updateProjectionMatrix();
    cam.position.copy(pos); cam.lookAt(lk); cam.updateMatrixWorld(true);
    return { look: lk, d: pos.distanceTo(lk) };
  }
}
