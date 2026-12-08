// "Where Is Santa?" Version 11 (episode 42, the user's last corrections before 4K, 7 Dec 2026). The V10 film (frozen, extended here).
// Opt-in: shots with setting.santa11 (checked BEFORE santa10).
import * as THREE from 'three';
import { Santa10Stage } from './Santa10.js';
import { HOME_OPT } from './Santa9Set-home.js';
import { cloudFrame, starBlaze } from './Santa11Fx.js';
import DATA from './santa-data.json';
import { whiten, environmentWhite } from './Santa11White.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, min, max } = Math;
const ease = (x) => { const c = max(0, min(1, x)); return c * c * (3 - 2 * c); };
const ramp = (t, a, b) => ease((t - a) / max(1e-4, b - a));
export const STAR_ON = 141.45; // the topper stays dark until the last pull-back, then blazes
export const BYE = [[139.0, 139.75], [140.55, 141.3], [142.0, 142.7]]; // the children mouth "bye" (no lyric is sung here)

export class Santa11Stage extends Santa10Stage {
  static async create(assetsByName) {
    HOME_OPT.candleX = -9.28; let s; try { s = await Santa10Stage.create(assetsByName); } finally { HOME_OPT.candleX = -9.6; }
    Object.setPrototypeOf(s, Santa11Stage.prototype);
    // Santa blinks again (V10 switched his lids off; the stripe was the mouth overlay, which V10 already hides in side views)
    const F = s.actors.santa.face; if (F) { delete F.pose; if (s.santaPose) F.pose = s.santaPose; }
    cloudFrame(s.fx9?.dream?.overlay);
    // the star: find it on the great tree
    let star = null; s.set.group.traverse((o) => { if (o.isMesh && o.geometry.type === 'ExtrudeGeometry' && o.material?.emissive?.getHexString() === 'ffdf7a') star = o; });
    s.star11 = star; if (star) s.blaze = starBlaze(star.parent, star.position.clone().add(V(0, 0, -0.14)));
    const update = s.set.update.bind(s.set); s.set.update = (t, o) => update(t, { ...o, star: ramp(t, STAR_ON, STAR_ON + 0.5) });
    return s;
  }

  environment(pmrem) { super.environment(pmrem); this.envWarm = this.envMap; this.envWhite = environmentWhite(pmrem); }

  camera(cam, shot, u, D) {
    this.white = !!shot.camera?.glow?.white;
    if (this.envWhite) this.envMap = this.white ? this.envWhite : this.envWarm;
    const O = this.fx9?.dream?.overlay?.u; if (O?.uWhite) O.uWhite.value = this.white ? 1 : 0;
    if (this.white && !this.whitened) { this.whitened = true; whiten(this); }
    return super.camera(cam, shot, u, D);
  }

  /** the boy is shorter: he is offered his present a little higher and closer, so Santa's mittens reach it */
  childHold(P) { const p = super.childHold(P); if (P === this.actors.boy) p.add(V(0, 0.055, 0)).addScaledVector(this.fwd(P), 0.02); return p; }

  gait(P, spec, t) {
    const g = super.gait(P, spec, t);
    let d = null;
    if (P === this.actors.girl && t < 26.6) d = V(0, 0, -0.1 * (1 - ramp(t, 26.0, 26.6))); // a hand's width back from the sill
    if (P === this.actors.mommy && t < 7.8) d = V(-0.15, 0, 0.15).multiplyScalar(1 - ramp(t, 7.1, 7.8)); // clear of the indoor tree's skirt
    if (d) { g.root = g.root.clone().add(d); g.feet = { l: { ...g.feet.l, p: g.feet.l.p.clone().add(d) }, r: { ...g.feet.r, p: g.feet.r.p.clone().add(d) } }; }
    return g;
  }

  pose(t, camera, solo = null, building = false) {
    super.pose(t, camera, solo, building);
    if (building || !this.blaze) return;
    const k = ramp(t, STAR_ON, STAR_ON + 0.45);
    this.blaze(t, k, sin(PI * max(0, min(1, (t - STAR_ON) / 1.1))));
    this.star11.material.emissiveIntensity = 0.05 + 1.15 * k;
    this.star11.scale.setScalar(1 + 0.75 * k);
  }

  /** bigger smiles that still read in a wide shot, and a silent "bye, bye" for the camera */
  face(name, t) {
    super.face(name, t);
    if (name === 'santa') return;
    const P = this.actors[name]; if (!P.face) return;
    const happy = ((t + ({ girl: 0, boy: 1.3, mommy: 2.4 })[name]) % 3.4) < 0.75;
    const M = happy ? { lids: name === 'mommy' ? 0.5 : 0.9, happy: true, w: 1 } : { lids: 0.06, w: 0.6 };
    const bye = name !== 'mommy' && BYE.find(([a, b]) => t >= a && t < b);
    if (bye) { const u = (t - bye[0]) / (bye[1] - bye[0]); const o = u < 0.12 ? 0 : sin(PI * (u - 0.12) / 0.88); P.face.pose(t, { open: 0.9 * o, wide: 1.0 + 0.4 * u, round: 0, teeth: 0.5 }, null, this.renderer, { lids: 0.06, w: 0.6 }); return; }
    const spec = this.story.cast[name]; let k = spec.mood[0]; for (const q of spec.mood) if (q.t <= t) k = q;
    if ((k.m === 'wonder' || k.m === 'curious') && t - k.t < 1.3) return;
    const singing = name === 'girl' && DATA.lines.some((l) => t >= l.start - 0.1 && t < l.end + 0.12);
    if (!singing) P.face.pose(t, { open: ({ boy: 0.62, girl: 0.44, mommy: 0.36 })[name], wide: ({ boy: 1.7, girl: 1.34, mommy: 1.38 })[name], round: 0, teeth: 1 }, null, this.renderer, M);
  }
}
