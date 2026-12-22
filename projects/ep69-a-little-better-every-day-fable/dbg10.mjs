// projected overlap of each tap/stream/lever with each child's face (head mesh box) in the real shot camera
import fs from 'node:fs';
import { kit, engine } from '../../tools/motion/node-stage.mjs';
const { THREE, load, lib } = await kit();
const { Fable69Stage } = await import(engine('Fable69.js'));
const s = await Fable69Stage.create({ load, lib });
const shots = JSON.parse(fs.readFileSync(new URL(process.env.SHOTS || 'shots.json', import.meta.url), 'utf8'));
const cam = new THREE.PerspectiveCamera(40, 16 / 9); const V = () => new THREE.Vector3();
const scr = (b) => { const r = { x0: 9, x1: -9, y0: 9, y1: -9 }; for (let i = 0; i < 8; i++) { const p = new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(cam); r.x0 = Math.min(r.x0, p.x); r.x1 = Math.max(r.x1, p.x); r.y0 = Math.min(r.y0, p.y); r.y1 = Math.max(r.y1, p.y); } return r; };
const ov = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
for (let t = +(process.env.T0 || 51); t < +(process.env.T1 || 59.8); t += 0.5) { const sh = shots.find((h) => t >= h.start_override && t < h.end_override); const toy = sh.camera.toy; const u = (t - sh.start_override) / (sh.end_override - sh.start_override); const l = (x, y) => x.map((v, i) => v + (y[i] - v) * u);
  cam.position.set(...l(toy.from, toy.to)); cam.fov = toy.fov; cam.updateProjectionMatrix(); cam.lookAt(...l(toy.look, toy.look2)); cam.updateMatrixWorld(true); s._shot = sh; s.pose(t, cam); s.group.updateMatrixWorld(true);
  const faces = {}; for (const n of ['teo', 'ama', 'nico']) { const A = s.actors[n]; let m = null; A.obj.traverse((o) => { if (!m && o.isSkinnedMesh && o.name === 'm_head') m = o; }); const b = new THREE.Box3(); const P = m.geometry.attributes.position, v = V(); for (let i = 0; i < P.count; i += 4) { m.getVertexPosition(i, v); m.localToWorld(v); b.expandByPoint(v); } faces[n] = { r: scr(b), d: b.getCenter(V()).distanceTo(cam.position) }; }
  const hits = []; const objs = [...s.P.lever, ...s.P.water]; s.P.lever.forEach((lv) => objs.push(lv.parent)); 
  for (const o of s.P.water.concat(s.P.lever)) { if (!o.visible) continue; const b = new THREE.Box3().setFromObject(o); const r = scr(b); const d = b.getCenter(V()).distanceTo(cam.position); for (const [n, f] of Object.entries(faces)) { const a = ov(r, f.r) / ((f.r.x1 - f.r.x0) * (f.r.y1 - f.r.y0)); if (a > 0.02 && d < f.d) hits.push(`${o === o.parent?.children?.[0] ? '' : (s.P.water.includes(o) ? 'stream' : 'lever')}${s.P.water.includes(o) ? s.P.water.indexOf(o) : s.P.lever.indexOf(o)} over ${n} face ${(a * 100).toFixed(0)}%`); } }
  // the tap necks: every brass tube
  s.P.lever.forEach((lv, i) => { lv.parent.children.forEach((c) => { if (c.geometry?.type === 'TubeGeometry' || c.geometry?.type === 'CylinderGeometry' && c.material?.metalness > 0.5) { const b = new THREE.Box3().setFromObject(c); const r = scr(b); const d = b.getCenter(V()).distanceTo(cam.position); for (const [n, f] of Object.entries(faces)) { const a = ov(r, f.r) / ((f.r.x1 - f.r.x0) * (f.r.y1 - f.r.y0)); if (a > 0.02 && d < f.d) hits.push(`tap${i} over ${n} face ${(a * 100).toFixed(0)}%`); } } }); });
  if (hits.length) console.log(t.toFixed(1), sh.title.split(' ')[0], hits.join('; ')); }
process.exit(0);
