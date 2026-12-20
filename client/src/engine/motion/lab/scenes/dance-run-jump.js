// Lab scenes: dancing (beat-locked), running, jumping and landing.
import { labActor } from '../cast.js';
import { bakeDance, RATE, measure } from '../../v2/skills/dance.js';
import { runEvents, footReport, lockFeet, toesUp, airHeight, kneeAngle } from '../../v2/skills/jump.js';

/** the camera frames the dancer / runner where they are */
const follow = (A, pose, t) => { pose(t); const h = A.pos('Hips'); return { x: h.x, z: h.z, height: A.height * 1.3 }; };

/** a soft round floor mat, sized from the actor's leg (flat: nothing to collide with) */
function mat(THREE, props, A, z = 0, len = 0) {
  const r = A.restPos.Hips.y * 1.4; const m = new THREE.MeshStandardMaterial({ color: 0xbfe3f5, roughness: 0.9 });
  const disc = new THREE.Mesh(len ? new THREE.BoxGeometry(r, 0.004, len) : new THREE.CircleGeometry(r, 32).rotateX(-Math.PI / 2), m);
  disc.position.set(0, -0.003, z); props.add(disc);
}

const dance = ({ id, title, profile, bpm, downbeat = 0.2, duration = 8, source, blocks }) => ({
  id, title, group: 'Dancing', duration, source,
  async build({ motion, load, lib, THREE }) {
    const A = await labActor(load, profile);
    const { plan, pose, acc, worst } = bakeDance({ motion, lib, A, profile, bpm, downbeat, blocks, end: this.duration });
    const props = new THREE.Group(); mat(THREE, props, A);
    const bad = acc.filter((a) => a.frames > 1); if (bad.length) console.log(`  ${id} off-beat: ${bad.map((a) => `${a.move}@${a.t.toFixed(2)} ${a.frames.toFixed(1)}f`).join(', ')} (${acc.length} accents)`); else console.log(`  ${id}: ${acc.length} accents checked (${[...new Set(acc.map((a) => a.move))].join(', ')}), worst ${worst.toFixed(2)} frames`);
    if (plan.log.length) console.log(`  ${id}: ${plan.log.join('; ')}`);
    const rateOff = Math.max(0, ...plan.rates.map((r) => Math.max(RATE[0] - r, r - RATE[1]) * 100));
    const missing = blocks.filter((b) => !plan.accents.some((a) => a.move === b.move)).length;
    const feet = footReport(A, pose, this.duration);
    const claps = acc.filter((a) => a.move === 'clap'); let clapGap = 0; for (const c of claps) { pose(c.t); clapGap = Math.max(clapGap, measure(A).gap * 100); }
    const fixed = [{ name: 'accent off beat', value: worst, limit: 1, unit: 'frames' }, { name: 'moves with no accent', value: missing, limit: 0, unit: '' }, { name: 'rate outside 15%', value: rateOff, limit: 0, unit: '%' },
      { name: 'planted slide', value: feet.slideCm, limit: 3, unit: 'cm' }, { name: 'sole under floor', value: feet.sinkCm, limit: 1.5, unit: 'cm' },
      ...(claps.length ? [{ name: 'hands apart at clap', value: clapGap, limit: 9, unit: 'cm' }] : [])];
    return { actors: [A], props, pose, checks: () => fixed, focus: (t) => follow(A, pose, t) };
  },
});

const run = (profile, rate, cycles, duration) => ({
  id: `run-${profile}`, title: `Running: ${profile}`, group: 'Running', duration, source: 'captured',
  async build({ motion, load, lib, THREE }) {
    const A = await labActor(load, profile); const R = runEvents(motion, lib, { t: 0.7, cycles, rate });
    const cast = new motion.MotionCast({ lib, end: this.duration + 1, people: [{ name: profile, profile, actor: A, start: [0, 0, 0], events: R.events }] }).bake();
    lockFeet(cast, profile, A);
    const pose = (t) => { cast.pose(t); toesUp(A); }; const feet = footReport(A, pose, this.duration);
    pose(this.duration); const end = A.pos('Hips'); const props = new THREE.Group(); mat(THREE, props, A, end.z / 2, end.z + 1);
    let flight = 0; for (let t = R.from; t <= R.to; t += 1 / 30) { pose(t); if (airHeight(A) > 0.012) flight++; }
    const fixed = [{ name: 'planted slide', value: feet.slideCm, limit: 3, unit: 'cm' }, { name: 'sole under floor', value: feet.sinkCm, limit: 1.5, unit: 'cm' }, { name: 'flight frames short of 4', value: Math.max(0, 4 - flight), limit: 0, unit: '' }];
    return { actors: [A], props, pose, checks: () => fixed, focus: (t) => follow(A, pose, t) };
  },
});

// air: [least, most] clearance of both feet, in leg lengths (hip height) of that body
const jump = ({ profile, acts, duration, air }) => ({
  id: `jump-${profile}`, title: `Jumping and landing: ${profile}`, group: 'Jumping', duration, source: 'captured',
  async build({ motion, load, lib, THREE }) {
    const A = await labActor(load, profile); const events = acts.map(([act, clip]) => ({ act, clip, blend: 0.3 }));
    const cast = new motion.MotionCast({ lib, end: this.duration + 1, people: [{ name: profile, profile, actor: A, start: [0, 0, 0], events }] }).bake();
    lockFeet(cast, profile, A);
    const pose = (t) => { cast.pose(t); toesUp(A); };
    const props = new THREE.Group(); mat(THREE, props, A);
    const feet = footReport(A, pose, this.duration);
    // per jump: how high both feet get, and the deepest knee bend within 0.5 s of touching down
    const L = A.restPos.Hips.y; const lo = air[0] * L * 100, hi = air[1] * L * 100;
    let shortAir = 0, highAir = 0, softKnee = 0;
    for (let i = 0; i < acts.length; i++) {
      const t0 = acts[i][0], t1 = acts[i + 1]?.[0] ?? this.duration; let top = 0, land = null, flying = false;
      for (let t = t0; t < t1; t += 1 / 60) { pose(t); const h = airHeight(A); top = Math.max(top, h); if (h > lo / 200) flying = true; else if (flying && h < 0.004) { land = t; flying = false; } }
      let bend = 0; if (land != null) for (let t = land; t < land + 0.5; t += 1 / 30) { pose(t); bend = Math.max(bend, Math.min(kneeAngle(A, 'Left'), kneeAngle(A, 'Right'))); }
      console.log(`  jump-${profile} ${acts[i][1]}: clearance ${(top * 100).toFixed(1)} cm, landing ${land?.toFixed(2)} s, knee bend ${bend.toFixed(0)} deg`);
      shortAir = Math.max(shortAir, lo - top * 100); highAir = Math.max(highAir, top * 100 - hi); softKnee = Math.max(softKnee, 35 - bend);
    }
    const fixed = [{ name: 'clearance short', value: shortAir, limit: 0, unit: 'cm' }, { name: 'clearance over age limit', value: highAir, limit: 0, unit: 'cm' }, { name: 'landing knee short of 35 deg', value: softKnee, limit: 0, unit: 'deg' },
      { name: 'planted slide', value: feet.slideCm, limit: 3, unit: 'cm' }, { name: 'sole under floor', value: feet.sinkCm, limit: 1.5, unit: 'cm' }];
    return { actors: [A], props, pose, checks: () => fixed, focus: (t) => follow(A, pose, t) };
  },
});

export default [
  dance({ id: 'dance-toddler', title: 'Dance: toddler (bounce, clap, sway, stomp)', profile: 'toddler', bpm: 120, source: 'mixed', blocks: [{ move: 'bounce', from: 0, beats: 4 }, { move: 'clap', from: 4, beats: 4 }, { move: 'sway', from: 8, beats: 4 }, { move: 'stomp', from: 12, beats: 4 }] }),
  dance({ id: 'dance-child', title: 'Dance: child (clap, hop, twirl)', profile: 'child', bpm: 120, source: 'mixed', blocks: [{ move: 'clap', from: 0, beats: 4 }, { move: 'hop', from: 4, beats: 5 }, { move: 'twirlL', from: 9, beats: 6 }] }),
  dance({ id: 'dance-child-steps', title: 'Dance: child (step-touch, wiggle)', profile: 'child', bpm: 116, source: 'mixed', blocks: [{ move: 'stepTouch', from: 0, beats: 7 }, { move: 'wiggle', from: 8, beats: 6 }] }),
  dance({ id: 'dance-child-side', title: 'Dance: child (side-steps)', profile: 'child', bpm: 120, source: 'captured', blocks: [{ move: 'sidestepL', from: 0, beats: 7 }, { move: 'sidestepR', from: 7, beats: 8 }] }),
  dance({ id: 'dance-adult', title: 'Dance: adult (sway, clap, step-touch)', profile: 'adult', bpm: 108, source: 'mixed', blocks: [{ move: 'sway', from: 0, beats: 4 }, { move: 'clap', from: 4, beats: 4 }, { move: 'stepTouch', from: 8, beats: 6 }] }),
  dance({ id: 'dance-elderly', title: 'Dance: elderly (sway, clap, step-touch)', profile: 'elderly', bpm: 96, source: 'mixed', blocks: [{ move: 'sway', from: 0, beats: 3 }, { move: 'clap', from: 3, beats: 3 }, { move: 'stepTouch', from: 6, beats: 6 }] }),
  run('child', 1.15, 2, 6.5),
  run('adult', 1, 1, 5.5),
  jump({ profile: 'child', duration: 8, air: [0.07, 0.5], acts: [[0.5, 'r60_jump_land'], [2.4, 'r60_jump_forward_small'], [4.2, 'r60_jump_big']] }),
  jump({ profile: 'toddler', duration: 5.5, air: [0.06, 0.12], acts: [[0.6, 'r60_jump_land'], [2.8, 'r60_jump_land']] }),
];
