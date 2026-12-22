// Headless smoke test of the ep 67 stage: poses at many song times, reports exceptions and non-finite bone positions.
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Better67Stage } = await import(engine('Better67.js'));
const s = await Better67Stage.create({ load, lib });
console.log('stage created; pyjama fallback:', s.pjFallback || 'no (pyjama Teo loaded)');
const cam = new THREE.PerspectiveCamera(40, 16 / 9); cam.position.set(0, 1.2, 4); cam.lookAt(0, 0.6, 0); cam.updateMatrixWorld(true);
const T = (process.env.TIMES || '0.5,2,5,8,12,17,20,25,29,31,35,40,42,45,47,50,53,57,60,63,66,68,71,73,76,80,83,87,89,92,95,97,99,103,105,108,110,114,117,120,122,124,126,128,130,133,136,140,144,146,148,151,155,158,162,164,167,169,172,176,178,181,184').split(',').map(Number);
let bad = 0;
for (const t of T) {
  try { s.pose(t, cam); s.group.updateMatrixWorld(true);
    for (const n of ['teo', 'ama', 'nico']) { const a = s.actors[n]; const p = a.pos('Hips'); const h = a.pos('Head'); if (![p.x, p.y, p.z, h.x, h.y, h.z].every(Number.isFinite)) { bad++; console.log('NaN', n, t); } }
  } catch (e) { bad++; console.log('ERR at', t, e.stack.split('\n').slice(0, 4).join(' | ')); if (bad > 4) break; }
}
console.log('done, problems:', bad);
process.exit(0);
