// Episode 64 v2 stage (PHASE 1 skeleton). Opt-in: setting.twinkle64v2. The v1 stage (Twinkle64.js, frozen) is reused as is: it gets the V2 set (night sky + Lullaby Lane town around the v1 nest kit,
// Twinkle64V2Set.js) through its opts.set hook, so the existing Teo / Granny / Baby Bunny perform in the V2 world at their v1 kit marks. Phase 2 (cast rows, Granny's walk, shots) replaces this wrapper
// with the full copy; the CAST+MOTION builder's buildV2Cast/updateV2Cast are called from here when they land.
import { Twinkle64Stage } from './Twinkle64.js';

export class Twinkle64V2Stage {
  static async create(opts = {}) {
    const set = opts.set || (await import('./Twinkle64V2Set.js')).buildTwinkle64V2();
    const s = await Twinkle64Stage.create({ ...opts, set }); s.v2 = true;
    // the two nearest lit lamps become real point lights for the shot camera; Granny's pole lantern light takes its position from s.poleLanternPos() (a function the cast builder sets: () => THREE.Vector3 | null)
    const town = s.set.town; const cam0 = s.camera.bind(s);
    s.camera = (cam, shot, u, D) => { const r = cam0(cam, shot, u, D); town.setCamera(cam.position); return r; };
    s.setPoleLantern = (fn, level) => town.setPoleLantern(fn, level); s.setPoleLevel = (k) => town.setPoleLevel(k);
    return s;
  }
}
