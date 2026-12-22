// Ep 67 v7: list distinct near objects (< D m) seen by a shot camera at its middle, with where they are and whether they are registered decor.
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Stars67RStage } = await import(engine('Stars67R.js'));
const s = await Stars67RStage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 1600); const D = +process.env.D || 2.5;
const reg = new Map(); s.set.decor.forEach((d, i) => reg.set(d.obj, i));
for (const n of (process.env.N || '62').split(',').map(Number)) { const sh = shots[n - 1]; const toy = sh.camera.toy; const k = +(process.env.K || 0.5);
  const t = sh.start_override + k * (sh.end_override - sh.start_override); const l = (a, b) => a.map((v, i) => v + ((b || a)[i] - v) * k);
  s._shot = sh; cam.position.set(...l(toy.from, toy.to)); cam.lookAt(...l(toy.look, toy.look2)); cam.fov = toy.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); s.pose(t, cam); s.group.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(); const seen = new Map();
  for (let i = 0; i < 32; i++) for (let j = 0; j < 18; j++) { rc.setFromCamera(new THREE.Vector2(-0.97 + i * 1.94 / 31, -0.95 + j * 1.9 / 17), cam);
    const h = rc.intersectObject(s.group, true).find((x) => { if (x.object.isPoints || x.object.isSprite) return false; for (let p = x.object; p; p = p.parent) if (!p.visible) return false; return true; }); if (!h || h.distance > D) continue;
    const key = h.object.uuid + (h.instanceId ?? ''); const e = seen.get(key) || { o: h.object, inst: h.instanceId, n: 0, d: h.distance, p: h.point }; e.n++; seen.set(key, e); }
  console.log(`shot ${n} t=${t.toFixed(2)} cam ${cam.position.toArray().map((q) => q.toFixed(2))}`);
  for (const e of [...seen.values()].sort((a, b) => b.n - a.n).slice(0, 12)) { let r = null; for (let p = e.o; p && r == null; p = p.parent) r = reg.get(p) ?? null;
    console.log(`  ${e.n} cells ${e.o.name || e.o.type} ${e.o.geometry?.type} col #${e.o.material?.color?.getHexString()} map=${!!e.o.material?.map} inst=${e.inst ?? '-'} d=${e.d.toFixed(2)} hit ${e.p.toArray().map((q) => q.toFixed(2))} decor=${r ?? 'NO'} parent=${e.o.parent?.name || e.o.parent?.type}`); }
}
process.exit(0);
