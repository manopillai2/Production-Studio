// Shared by the holy65b Lab scenes (no scenes here): actors, probes and the numeric checks (trunk lean, wrist, palm gap, reach).
import * as THREE from 'three';
import { Person } from '../../../Hill45Rig.js';
import { loadMotion } from '../../index.js';
import { CAST65, prepare65 } from '../../v2/skills/holy65cast.js';
import * as C from '../../v2/skills/holy65check.js';
import * as P from '../../v2/skills/posture.js';
import * as U from '../../v2/skills/holy65bposture.js';
import * as W from '../../v2/skills/holy65bwrist.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const { cm, hump, ramp } = C;
export const LEAN = { adult: 4.5, child: 5.5, toddler: 5.5, elderly: 6 };
/** mary / joseph: the v2 bodies (mary65b, joseph65b) when the cast builder has made them, else the v1 ones (noted in A.stand_in) */
export async function actor(load, name) {
  let obj = null, standIn = false; if (name === 'mary' || name === 'joseph') { try { obj = await load(`episode-65-cast/${name}65b`); } catch { standIn = true; } }
  const A = new Person(obj || await load(`episode-65-cast/${CAST65[name].glb}`), name); prepare65(A, CAST65[name]); A.standIn = standIn; A.name65 = name;
  A.S = P.sizes(A); A.probe = C.handProbe(A); U.restLean(A); A.W = W.wristRef(A); return A;
}
export const v1 = () => loadMotion('lab', { version: 'v1' }); // the film walks and idles on the stable v1 (MOTION-NOTES decision 1)

/**
 * A scene: make(ctx) -> { actors, props, pose(t) -> report, focus }. report = { hands: [{A, gap?, reach?}], lean: [{A, seated, on}],
 * extra: [check] }. Checks: trunk lean, the wrists of every listed hand, palm gap, reach, hand in head / clothes.
 */
export function scene(id, title, duration, make, source = 'hand-built') {
  return {
    id, title, group: 'Ep 65 v2', duration, source,
    async build(env) {
      const S = await make(env); const props = S.props || new THREE.Group(); C.floorPad(props, 2.6); let rep = {};
      return {
        actors: S.actors, props, focus: S.focus || (() => ({ x: 0, z: 0, height: 1.7 })),
        pose(t) { rep = S.pose(t) || {}; },
        checks() {
          const out = [];
          for (const { A, seated, on = true } of rep.lean || []) { if (!on) continue; const L = U.trunkLean(A); const lim = seated ? 7 : LEAN[A.profile];
            out.push({ name: `${A.name65} lean fwd`, value: L.fwd, limit: lim, unit: 'deg' }, { name: `${A.name65} lean back`, value: -L.fwd, limit: lim, unit: 'deg' },
              { name: `${A.name65} lean side`, value: Math.abs(L.side), limit: seated ? 3 : 3.2, unit: 'deg' }, { name: `${A.name65} head ahead`, value: cm(L.head), limit: 3, unit: 'cm' }); }
          for (const h of rep.hands || []) { const n = h.A.name65;
            for (const side of h.side ? [h.side] : ['Left', 'Right']) { const a = W.wristAngles(h.A, side, h.A.W);
              out.push({ name: `${n} wrist back`, value: -a.flex, limit: 41, unit: 'deg' }, { name: `${n} wrist fwd`, value: a.flex, limit: 56, unit: 'deg' },
                { name: `${n} wrist thumbward`, value: a.dev, limit: 16, unit: 'deg' }, { name: `${n} wrist littleward`, value: -a.dev, limit: 26, unit: 'deg' }, { name: `${n} wrist twist`, value: Math.abs(a.twist), limit: 21, unit: 'deg' }); }
            if (h.gap != null) out.push({ name: `${n} palm gap`, value: cm(h.gap), limit: 1.5, unit: 'cm' });
            if (h.reach != null) out.push({ name: `${n} reach / arm`, value: h.reach, limit: 0.92, unit: '' });
            out.push({ name: `${n} hand in head`, value: cm(h.A.probe.head()), limit: 1.5, unit: 'cm' });
            if (h.A.pos('Hips').y > h.A.restPos.Hips.y * 0.85) out.push({ name: `${n} palm in clothes`, value: cm(h.A.probe.clothes()), limit: 2, unit: 'cm' }); // the standing outline: not valid seated or kneeling
          }
          return [...out, ...(rep.extra || [])];
        },
      };
    },
  };
}
export default [];
