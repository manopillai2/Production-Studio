// Motion Lab scene of fly-glide-child (skill v2/skills/fly66.js, ep 66 v3). New candidate, not yet reviewed.
// node tools/motion/scene-check.mjs fly66
import * as THREE from 'three';
import { Person } from '../../../Hill45Rig.js';
import { measureBody, measureMore, rigHands } from '../../../Manger58Hands.js';
import * as posture from '../../v2/skills/posture.js';
import { wingPose } from '../../v2/skills/wings66.js';
import { glide, flyPose, standPose, beat, headingOf, landDip } from '../../v2/skills/fly66.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); const D = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)); const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const floorOf = () => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(8, 0.01, 4), new THREE.MeshStandardMaterial({ color: 0xcfe0b8 })); m.position.y = -0.005; g.add(m); return g; };

export default [{
  id: 'fly-glide-child', title: 'Winged child: glide down, wingbeat bob, landing with a knee dip', group: 'Ep 66', duration: 7, source: 'hand-built',
  async build({ load, lib }) {
    const A = new Person(await load('episode-66-cast/j/glory'), 'glory'); A.k = 1; A.height = 1.25;
    A.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m) m.metalness = 0; }); measureBody(A); try { measureMore(A); } catch { /* no robe chains */ } rigHands(A);
    const S = posture.sizes(A); const C = { S, lib };
    const T0 = 0.6, T1 = 3.6; const f = glide([[-3.2, 1.6, 0.2], [-1.6, 0.9, 0.05], [0.8, 0, 0]], T0, T1, { a: 0.2, d: 0.35 });
    let last = {};
    return {
      actors: [A], props: floorOf(), focus: () => ({ x: -1, z: 0, height: 1.8 }),
      pose(t) {
        if (t < T1) {
          const tt = clamp(t, T0, T1); const { p, v } = f.at(tt); const reach = mj((tt - (T1 - 0.5)) / 0.5);
          flyPose(A, C, { p, v: t <= T0 ? V() : v, h: headingOf(v, 90 * D), t, reach }); last = { v: v.length(), air: true };
        } else { standPose(A, C, { at: V(0.8, 0, 0), h: 90 * D, t, dip: landDip(t - T1) }); last = { air: false }; }
        const open = t < T1 + 0.2 ? 1 : 1 - mj((t - T1 - 0.2) / 1.0);
        wingPose(A, open, { breath: Math.sin(2 * Math.PI * t / 3.4), flutter: t < T1 ? beat(t).flutter : 0 });
        if (!last.air) { const p = A.pos('LeftFoot'); const q = A.local(S.footX, S.ankleY, 0); last.slide = Math.hypot(p.x - q.x, p.z - q.z); } // the planted foot stays on its mark (pure)
      },
      checks() {
        return [
          { name: 'flight speed', value: last.air ? last.v : 0, limit: 3.5, unit: 'm/s' },
          { name: 'touchdown speed', value: f.at(T1 - 0.02).v.length(), limit: 0.4, unit: 'm/s' },
          { name: 'planted foot off its mark after touchdown', value: (last.slide || 0) * 100, limit: 2, unit: 'cm' },
          { name: 'foot under floor', value: Math.max(0, -(Math.min(A.pos('LeftFoot').y, A.pos('RightFoot').y) - S.ankleY)) * 100, limit: 1.5, unit: 'cm' },
        ];
      },
    };
  },
}];
