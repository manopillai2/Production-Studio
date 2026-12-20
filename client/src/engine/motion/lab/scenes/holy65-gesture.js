// Motion Lab, ep 65: easy gestures (arm IK over the idle), captured gesture clips on the ep 65 bodies, walks (toe height).
import * as THREE from 'three';
import { actor65, CAST65 } from '../../v2/skills/holy65cast.js';
import * as H from '../../v2/skills/holy65posture.js';
import * as C from '../../v2/skills/holy65check.js';
import { gestureJobs, gestureEvent, applyGestures, nodBow, armsOut } from '../../v2/skills/holy65gesture.js';
import { palmAt } from '../../v2/skills/holy65contact.js';
import * as P from '../../v2/skills/posture.js';

const { cm, hump } = C;
const pad = () => { const g = new THREE.Group(); C.floorPad(g); return g; };

function gesture(id, title, who, kind, o = {}) {
  return {
    id, title, group: 'Ep 65 gestures', duration: 5, source: 'hand-built',
    async build({ motion, load, lib }) {
      const A = await actor65(load, who); P.sizes(A); const probe = C.handProbe(A); let w = 0, miss = 0;
      const opts = () => (kind === 'point' ? { ...o, target: [-1.2, A.height * 1.3, 2] } : o);
      return {
        actors: [A], props: pad(), focus: () => ({ x: 0, z: 0, height: A.height + 0.2 }),
        pose(t) {
          w = hump(t, 0.6, 1.5, 3.4, 4.3); H.stand(A, lib, t); const jobs = gestureJobs(motion, A, kind, w, opts()); applyGestures(motion, A, [[kind, w, opts()]]);
          miss = w > 0.999 ? Math.max(...jobs.map((j) => palmAt(A, j.side).distanceTo(j.p))) : 0;
        },
        checks() {
          const out = [{ name: 'hand in own head', value: cm(probe.head()), limit: 1.5, unit: 'cm' }, { name: 'palm short of its mark', value: cm(miss), limit: kind === 'point' ? 6 : 3, unit: 'cm' }];
          if (w > 0.999 && kind !== 'point') out.push({ name: 'palm in own clothes', value: cm(probe.clothes()), limit: 2, unit: 'cm' });
          if (w > 0.999 && kind === 'point') out.push({ name: 'index not ahead of the other fingers', value: cm(Math.max(0, C.tipOut(A, 'Right', 'HandCurl2') - C.tipOut(A, 'Right'))), limit: 0, unit: 'cm' });
          return out;
        },
      };
    },
  };
}

function clip(id, title, who, kind, extra = {}, out = 0) {
  return {
    id, title, group: 'Ep 65 gestures', duration: 6, source: 'captured',
    async build({ motion, load, lib }) {
      const A = await actor65(load, who); P.sizes(A); const probe = C.handProbe(A); const f = C.floorProbe(A);
      const cast = new motion.MotionCast({ lib, end: 7, people: [{ name: who, profile: A.profile, actor: A, start: [0, 0, 0], events: [gestureEvent(kind, 0.8, { profile: A.profile, ...extra })] }] }).bake();
      return {
        actors: [A], props: pad(), focus: () => ({ x: 0, z: 0, height: A.height + 0.3 }), pose(t) { cast.pose(t); if (out) armsOut(A, out * hump(t, 0.8, 1.4, 3.6, 4.4)); },
        checks() { return [{ name: 'hand in own head', value: cm(probe.head()), limit: 2, unit: 'cm' }, { name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }]; },
      };
    },
  };
}

const bowNod = {
  id: 'h65-nod-bow-kai', title: 'Toddler palms together and head bow (kneel fallback)', group: 'Ep 65 gestures', duration: 5, source: 'hand-built',
  async build({ motion, load, lib }) {
    const A = await actor65(load, 'kai'); P.sizes(A); const probe = C.handProbe(A); let w = 0;
    return {
      actors: [A], props: pad(), focus: () => ({ x: 0, z: 0, height: 1.1 }),
      pose(t) { w = hump(t, 0.6, 1.5, 3.4, 4.3); H.stand(A, lib, t); nodBow(A, w, 18); applyGestures(motion, A, [['pray', w]]); },
      checks() { const out = [{ name: 'hand in own head', value: cm(probe.head()), limit: 1.5, unit: 'cm' }]; if (w > 0.999) out.push({ name: 'palms apart', value: cm(palmAt(A, 'Left').distanceTo(palmAt(A, 'Right'))), limit: 4, unit: 'cm' }); return out; },
    };
  },
};

/** the walk each person really does in the film, on the ep 65 body: sole depth (the known v2 toe defect) and planted-toe slide */
function walk(who) {
  return {
    id: `h65-walk-${who}`, title: `Walking on the ep 65 body: ${who}`, group: 'Ep 65 walks', duration: 7, source: 'captured',
    async build({ motion, load, lib }) {
      const A = await actor65(load, who); P.sizes(A); const f = C.floorProbe(A);
      const cast = new motion.MotionCast({ lib, end: 8, people: [{ name: who, profile: CAST65[who].profile, actor: A, start: [0, 0, 0], events: [{ walk: 0.8, to: [[0, who === 'kai' ? 1.2 : 2]] }] }] }).bake();
      const T = cast.lab.B[who];
      const slide = () => {
        let worst = 0; for (const s of ['Left', 'Right']) for (const [a, b] of T.stances[s]) {
          if (b - a < 8) continue; let ref = null; for (let fr = a + 3; fr <= b - 3; fr++) { cast.pose(fr / motion.FPS); A.holder.updateMatrixWorld(true); const p = A.pos(`${s}ToeBase`); ref ??= p; worst = Math.max(worst, Math.hypot(p.x - ref.x, p.z - ref.z)); }
        }
        return worst;
      };
      const drift = slide(); const walkInfo = cast.lab.report[who].walks[0]; const speed = (who === 'kai' ? 1.2 : 2) / (walkInfo.to - walkInfo.from);
      return {
        actors: [A], props: pad(), focus: () => ({ x: 0, z: 1, height: A.height + 0.2 }), pose(t) { cast.pose(t); },
        checks() { return [{ name: 'sole under floor', value: cm(f.soles()), limit: 1.5, unit: 'cm' }, { name: 'planted toe slides', value: cm(drift), limit: 3, unit: 'cm' }, { name: 'average speed', value: +speed.toFixed(2), limit: who === 'kai' ? 0.35 : 0.6, unit: 'm/s' }]; },
      };
    },
  };
}

export default [
  gesture('h65-point-mama', 'Mama points at the star', 'mama', 'point', { side: 'Right' }),
  gesture('h65-point-kai', 'Toddler points east', 'kai', 'point', { side: 'Right' }),
  gesture('h65-raise-two-mira', 'Child holds something up with both hands', 'mira', 'raise', {}),
  gesture('h65-raise-one-kai', 'Toddler raises a flower high', 'kai', 'raise', { side: 'Right', preset: 'pinch' }),
  gesture('h65-cup-mira', 'Child cups a hand to the ear', 'mira', 'cup', { side: 'Right' }),
  gesture('h65-cup-kai', 'Toddler cups a hand to the ear', 'kai', 'cup', { side: 'Right' }),
  gesture('h65-heart-mama', 'Mama: hand on heart', 'mama', 'heart'),
  gesture('h65-heart-mira', 'Child: hand on heart', 'mira', 'heart'),
  gesture('h65-pray-mira', 'Child: palms together', 'mira', 'pray'),
  gesture('h65-openpalm-mama', 'Mama: open palm toward', 'mama', 'openPalm', { side: 'Right' }),
  gesture('h65-carry-small-melchior', 'King holds a gift at the chest (hands only)', 'melchior', 'carrySmall', { s: 0.12 }),
  gesture('h65-cheeks-mira', 'Child: both hands to the cheeks', 'mira', 'cheeks'),
  bowNod,
  clip('h65-wave-mira', 'Child looks back and waves', 'mira', 'wave'),
  clip('h65-bow-mama', 'Adult bow', 'mama', 'bow'),
  clip('h65-bow-mira', 'Child bow', 'mira', 'bow'),
  clip('h65-bow-kai', 'Toddler bow', 'kai', 'bow'),
  clip('h65-stretch-tobi', 'Child stretches', 'tobi', 'stretch', {}, 22),
  clip('h65-yawn-kai', 'Toddler yawns', 'kai', 'yawn', {}, 10),
  clip('h65-cheer-mira', 'Child cheers, arms up', 'mira', 'cheer'),
  clip('h65-cheer-kai', 'Toddler cheers, arms up', 'kai', 'cheer'),
  clip('h65-open-arms-mama', 'Mama opens her arms', 'mama', 'openArms'),
  clip('h65-belly-melchior', 'Old king chuckles', 'melchior', 'belly', {}, 16),
  walk('mama'), walk('mira'), walk('kai'), walk('tobi'), walk('melchior'), walk('caspar'),
];
