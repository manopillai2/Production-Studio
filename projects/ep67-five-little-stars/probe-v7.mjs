// Ep 67 v7: what does each shot camera see (ray grid), shot by shot, in node (no render). N=57,62 node probe-v7.mjs
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Stars67RStage } = await import(engine('Stars67R.js'));
const s = await Stars67RStage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL('shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 1600);
const nm = (o) => { const L = []; for (let p = o; p && L.length < 4; p = p.parent) L.push(p.name || p.type); return L.join('<'); };
for (const n of (process.env.N || '57').split(',').map(Number)) {
  const sh = shots[n - 1]; const toy = sh.camera.toy;
  for (const k of (process.env.K || '0.1,0.5,0.9').split(',').map(Number)) {
    const t = sh.start_override + k * (sh.end_override - sh.start_override); const l = (a, b) => a.map((v, i) => v + ((b || a)[i] - v) * k);
    s._shot = sh; cam.position.set(...l(toy.from, toy.to)); cam.lookAt(...l(toy.look, toy.look2)); cam.fov = toy.fov + ((toy.fov2 ?? toy.fov) - toy.fov) * k; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    s.pose(t, cam); s.group.updateMatrixWorld(true);
    const rc = new THREE.Raycaster(); const tally = new Map();
    for (let i = 0; i < 24; i++) for (let j = 0; j < 14; j++) { const u = -0.96 + i * 1.92 / 23, v = -0.94 + j * 1.88 / 13; rc.setFromCamera(new THREE.Vector2(u, v), cam);
      const h = rc.intersectObject(s.group, true).find((x) => { if (x.object.isPoints || x.object.isSprite) return false; for (let p = x.object; p; p = p.parent) if (!p.visible) return false; return true; }); if (!h || h.distance > (+process.env.D || 2.5)) continue;
      const m = h.object; const c = m.material?.color ? '#' + m.material.color.getHexString() : ''; let mx = ""; if (m.isInstancedMesh && h.instanceId != null) { const M = new THREE.Matrix4(); m.getMatrixAt(h.instanceId, M); mx = " inst " + h.instanceId + " m=" + M.elements.slice(0, 11).map((q) => q.toFixed(2)).join(","); } const wp = m.getWorldPosition(new THREE.Vector3()); const gi = `${m.geometry?.type}:${m.geometry?.attributes?.position?.count} vc=${!!m.material?.vertexColors} map=${!!m.material?.map} at ${wp.toArray().map((q) => q.toFixed(2))} sc ${m.getWorldScale(new THREE.Vector3()).toArray().map((q) => q.toFixed(2))} hit ${h.point.toArray().map((q) => q.toFixed(2))}`; const key = `${nm(m)} ${c} ${(process.env.G ? m.geometry?.type === process.env.G : m.geometry?.type === "SphereGeometry") && (i * 14 + j) % 7 === 0 ? gi : m.geometry?.type} d<=${Math.ceil(h.distance * 4) / 4}${i % 6 === 0 ? mx : ""}`; tally.set(key, (tally.get(key) || 0) + 1); }
    console.log(`shot ${n} t=${t.toFixed(2)} near hits (<2.5 m):`); for (const [kk, v] of [...tally].sort((a, b) => b[1] - a[1]).slice(0, 10)) console.log('  ', v, kk);
  }
}
process.exit(0);
