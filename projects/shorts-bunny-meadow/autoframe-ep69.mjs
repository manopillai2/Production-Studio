// Ep 69 Shorts: per-shot vertical framing from the MEASURED children (no stills): the three children's heads and hips projected in each shot's
// own camera at 15% and 85% of the shot; aim = their mean x, zoom so their spread fits the 9:16 frame (0.316 of the film width at zoom 1).
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const { FB } = await import(engine('Fable69Layout.js'));
const DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
const s = await Fable69Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('../ep69-a-little-better-every-day-fable/shots.json', import.meta.url), 'utf8'));
const cfgF = new URL('shorts-ep69.json', import.meta.url); const cfg = JSON.parse(fs.readFileSync(cfgF, 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9); const framing = {}; const report = [];
const need = new Set(); for (const sh of cfg.shorts) for (const [a, b] of sh.segments) shots.forEach((h, k) => { if (h.end_override > a + 0.01 && h.start_override < b - 0.01) need.add(k); });
for (const k of [...need].sort((a, b) => a - b)) { const sh = shots[k]; const toy = sh.camera.toy; const out = [];
  for (const u of [0.15, 0.85]) { const l = (x, y) => x.map((v, i) => v + (y[i] - v) * u); cam.position.set(...l(toy.from, toy.to)); cam.fov = toy.fov + ((toy.fov2 ?? toy.fov) - toy.fov) * u; cam.updateProjectionMatrix(); cam.lookAt(...l(toy.look, toy.look2)); cam.updateMatrixWorld(true);
    const t = sh.start_override + u * (sh.end_override - sh.start_override); s._shot = sh; s.pose(t, cam); s.group.updateMatrixWorld(true);
    const day = DAYS.findIndex((d) => new RegExp(d + ' sign').test(sh.title || '')); const fo = (sh.title || '').match(/flower opens \((\d)\)/);
    if (day >= 0 || fo) { const pts = day >= 0 ? [-1, 1].flatMap((e) => [0, 1].map((v) => new THREE.Vector3(FB.x0 + FB.dx * day + e * FB.signW * 0.6, FB.signY0 + v * FB.signH, FB.signZ))) : [-1, 1].map((e) => s.P.anchors.bloom(+fo[1] - 1).add(new THREE.Vector3(e * 0.12, 0.04, 0.05)));
      const xs2 = pts.map((p) => (p.clone().project(cam).x + 1) / 2); out.push({ c: (Math.min(...xs2) + Math.max(...xs2)) / 2, w: Math.max(...xs2) - Math.min(...xs2), subj: day >= 0 ? 'sign' : 'bloom' }); continue; }
    const xs = []; for (const n of ['teo', 'ama', 'nico']) { const A = s.actors[n]; if (!A.holder.visible) continue; for (const p of [A.headPoint(), A.pos('Hips')]) { const q = p.clone().project(cam); if (q.z < 1 && Math.abs(q.x) < 1.05 && Math.abs(q.y) < 1.1) xs.push((q.x + 1) / 2); } }
    out.push(xs.length ? { c: (Math.min(...xs) + Math.max(...xs)) / 2, w: Math.max(...xs) - Math.min(...xs) } : { c: 0.5, w: 0 }); }
  const spread = Math.max(out[0].w, out[1].w) + 0.09; const z = +Math.max(0.42, Math.min(1, 0.316 / spread)).toFixed(3);
  const half = 0.316 / z / 2; const cl = (c) => +Math.min(1 - half, Math.max(half, c)).toFixed(3);
  framing[k] = [cl(out[0].c), cl(out[1].c), z, 0.5, 0.5, z]; report.push(`shot ${k + 1}: aim ${framing[k][0]}->${framing[k][1]} zoom ${z} (${out[0].subj || 'children'} spread ${(spread - 0.09).toFixed(2)} of the frame${!out[0].subj && out[0].w === 0 ? ', no child' : ''})`); }
cfg.framing = framing; fs.writeFileSync(cfgF, JSON.stringify(cfg, null, 1)); console.log(report.join('\n')); process.exit(0);
