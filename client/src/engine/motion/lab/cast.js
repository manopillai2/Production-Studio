// The four reference characters of the Motion Lab, one per age profile (existing studio models).
import { Person } from '../../Hill45Rig.js';
import { measureBody, measureMore, rigHands } from '../../Manger58Hands.js';

export const LAB_CAST = {
  toddler: { rels: ['episode-64-cast/v3/teo64', 'episode-64-cast/teo64'], h: 0.9, hr: 0.3 },
  child: { rels: ['episode-63-cast/ama63', 'episode-62-cast/ama'], h: 1.15, hr: 0.24 },
  adult: { rels: ['episode-54-cast/mommy', 'episode-55-cast-v5/joseph'], h: 1.6, hr: 0.16 },
  elderly: { rels: ['episode-64-cast/v3/grandpa64', 'episode-64-cast/grandpa64'], h: 1.55, hr: 0.19 },
};
export async function labActor(load, profile, name = profile) {
  const c = LAB_CAST[profile]; let scene = null, last = null;
  for (const rel of c.rels) { try { scene = await load(rel); break; } catch (e) { last = e; } }
  if (!scene) throw last;
  const A = new Person(scene, name); A.k = 1; A.height = c.h; A.headHalf = c.h * c.hr * 0.53;
  const top = c.h * c.hr * 0.46; A.headPoint = function headPoint() { const p = this.pos('Head'); p.y += top; return p; };
  A.obj.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) if (m) m.metalness = 0; });
  measureBody(A); try { measureMore(A); } catch { /* a rig without robe chains */ } rigHands(A);
  // the measurements the hand and body helpers read
  const R = A.restPos; A.hipY = R.Hips.y; A.hipX = Math.abs(R.LeftUpLeg.x); A.arm = R.LeftArm.distanceTo(R.LeftForeArm) + R.LeftForeArm.distanceTo(R.LeftHand); if (A.body) A.body.hipY = A.hipY;
  return A;
}
