// Episode 51 "The Twelve Days of Christmas": the stage the scene engine drives (opt-in: shots with setting.twelve and camera.toy).
// One continuous toy world; every module is a pure function of song time. The shots only differ in camera and light.
import * as THREE from 'three';
import { environmentWhite } from './Bells6White.js';
import { buildWorld } from './TwelveWorld.js';
import { buildAnimals } from './TwelveAnimals.js';
import { buildCrowd } from './TwelveCrowd.js';
import { buildCast } from './TwelveCast.js';

const { PI } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const smooth = (x) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;

export class TwelveStage {
  static async create() {
    const s = new TwelveStage(); s.group = new THREE.Group(); s.mods = [];
    for (const build of [buildWorld, buildAnimals, buildCrowd, buildCast]) { const m = build({}); s.group.add(m.group); s.mods.push(m); }
    s.world = s.mods[0];
    return s;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }

  /** camera.toy: { from, look, fov, to?, look2?, fov2?, linear? } or { keys: [{ t, from, look, fov }] } with absolute song times */
  camera(cam, shot, u, D) {
    const c = shot.camera?.toy || {}; const t = (shot.start_override || 0) + u;
    let from; let look; let fov;
    if (c.keys?.length) {
      const K = c.keys; let i = 0; while (i < K.length - 1 && K[i + 1].t <= t) i++;
      const a = K[i]; const b = K[Math.min(i + 1, K.length - 1)]; const k = b.t > a.t ? clamp((t - a.t) / (b.t - a.t)) : 0;
      from = V(...a.from).lerp(V(...b.from), k); look = V(...a.look).lerp(V(...b.look), k); fov = lerp(a.fov || 36, b.fov || a.fov || 36, k);
    } else {
      const x = clamp(u / D); const k = c.linear ? x : smooth(x) * 0.7 + x * 0.3;
      from = V(...c.from).lerp(V(...(c.to || c.from)), k); look = V(...c.look).lerp(V(...(c.look2 || c.look)), k); fov = lerp(c.fov || 36, c.fov2 || c.fov || 36, k);
    }
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = fov; cam.near = 0.06; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }

  pose(t, camera) { for (const m of this.mods) m.update(t, camera); }

  /** every module's probe at song time t (gates) */
  probe(t) { return Object.fromEntries(this.mods.filter((m) => m.probe).map((m, i) => [['world', 'animals', 'crowd', 'cast'][i], m.probe(t)])); }
}
export { PI };
