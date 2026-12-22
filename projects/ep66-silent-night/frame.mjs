// Ep 66 framing: from each shot's lens, aim and zoom on the named subjects' real heads (and bodies). Writes framing.json, which direction.mjs applies.
//   node projects/ep66-silent-night/frame.mjs      (reads shots.json for lens positions and times)
//   SHOTS=<file> node frame.mjs                    (v3: the raw lens table from direction.mjs RAW=..., so the pull never compounds)
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const shots = JSON.parse(fs.readFileSync(process.env.SHOTS || new URL('shots.json', import.meta.url), 'utf8'));
const shotOf = (n) => shots.find((q) => q.title.split(' ')[0] === String(n));
const { THREE, load, lib } = await kit();
const { Silent66Stage } = await import(engine('Silent66.js'));
const s = await Silent66Stage.create({ load, lib });
const cam = new THREE.PerspectiveCamera(40, 16 / 9);
const G = 'glory', M = 'mary', J = 'joseph', A = 'ama', T = 'teo', P = 'grandpa', B = 'baby';
// shot number: [framing, subjects, tightest fov, lens pull toward the subject 0..1]. c = head and shoulders, m = to the waist, w = whole bodies
const F = {
  2: ['c', [M, B], 24, .1], 4: ['m', [G], 24, .2], 5: ['w', [G, M], 30], 6: ['m', [G, M, B], 26], 7: ['m', [G, M, B], 26, .15], 8: ['c', [G, B], 20, .25], 9: ['c', [G, M, B], 24, .2],
  10: ['c', [G], 18, .25], 11: ['w', [G, M, J], 34], 12: ['m', [G, M, B], 28], 13: ['m', [G], 26], 14: ['w', [G], 34], 16: ['m', [G, A, T, P], 30], 17: ['m', [G, A, T, P], 30],
  18: ['m', [G], 28], 22: ['m', [G, A, T, P], 30], 23: ['c', [G], 20, .2], 29: ['w', [G, T, P], 30], 30: ['m', [G, A, T, P], 30], 31: ['w', [G, M, A, T, P, B], 30],
  32: ['m', [G, M, T, B], 26, .15], 33: ['c', [M, B, G], 24, .25], 34: ['m', [G, M, J, A, T, P], 30], 35: ['c', [G, B], 20, .3], 36: ['m', [T, G, A, P], 28, .1], 37: ['m', [G, T, M], 30],
  38: ['m', [A, G, B], 26, .15], 39: ['c', [M, A, G], 24, .2], 40: ['w', [G, M, J, A, T, P, B], 32], 41: ['c', [G, T, P], 24, .2], 42: ['c', [B], 20, .3],
};
// lenses raised or moved after looking at the draft: the baby over the basket rim, the singer clear of other heads
const LENS = { 5: [.5, 1.25, -1.7], 30: [.8, 1.6, -.5], 32: [.95, 1.5, .55], 33: [.8, 1.65, -.7], 35: [.95, 1.45, .35], 37: [.9, 1.3, -.35], 42: [.5, 2.3, .65] };
const out = {};
for (const [n, [kind, who, tight, pull = 0]] of Object.entries(F)) {
  const shot = shotOf(n); if (!shot) continue; const a = shot.start_override, D = shot.end_override - a; const t = { ...shot.camera.toy, ...(LENS[n] && { from: LENS[n] }) };
  const pts = [];
  for (const u of [0.25 * D, 0.5 * D, 0.8 * D]) {
    cam.position.set(...t.from); cam.lookAt(...t.look); cam.updateMatrixWorld(true); s.pose(a + u, cam); s.group.updateMatrixWorld(true);
    for (const w of who) {
      if (w === 'baby') { const p = s.baby.headPoint(); pts.push(p.clone().add(new THREE.Vector3(0, 0.14, 0)), p.clone().add(new THREE.Vector3(0, -0.2, 0))); continue; }
      const X = s.actors[w]; if (!X.holder.visible) continue; const p = X.headPoint(); const h = X.headHalf;
      const drop = kind === 'c' ? 2.4 * h : kind === 'm' ? 0.55 * X.height : 0.92 * X.height;
      for (const [dx, dy] of [[-h, 0], [h, 0], [0, h * 1.25], [0, -drop]]) { const q = p.clone(); q.y += dy; const r = new THREE.Vector3().subVectors(p, new THREE.Vector3(...t.from)).setY(0).normalize(); q.x += -r.z * dx; q.z += r.x * dx; pts.push(q); }
    }
  }
  if (!pts.length) continue;
  const box = new THREE.Box3().setFromPoints(pts); const c = box.getCenter(new THREE.Vector3());
  const from = new THREE.Vector3(...t.from).lerp(c, pull);
  cam.position.copy(from); cam.lookAt(c); cam.updateMatrixWorld(true); const inv = cam.matrixWorld.clone().invert();
  let ty = 0; for (const p of pts) { const q = p.clone().applyMatrix4(inv); ty = Math.max(ty, Math.abs(q.y / q.z), Math.abs(q.x / q.z) * 9 / 16); }
  const fov = Math.min(50, Math.max(tight, 2 * Math.atan(ty / 0.82) * 180 / Math.PI));
  const r = (v) => v.toArray().map((x) => +x.toFixed(2));
  out[n] = { from: r(from), look: r(c), fov: +fov.toFixed(1) };
  console.log(n, shot.title.slice(3), 'fov', t.fov, '->', fov.toFixed(1), 'dist', from.distanceTo(c).toFixed(1));
}
fs.writeFileSync(new URL('framing.json', import.meta.url), JSON.stringify(out, null, 1));
process.exit(0);
