// Body cross-section (half-widths) around the hip, from the skinned v3 meshes in the idle pose: the hands' clearance ellipse.
import { loadLab } from './harness.mjs';
const { S, THREE } = await loadLab({}); const sc = S.scenes.find((x) => x.id === 'face'); S.pose(sc.from + 0.5, { position: new THREE.Vector3(0, 2, 12) }); S.group.updateMatrixWorld(true);
for (const n of ['mary', 'joseph']) { const A = S.actors[n]; const h = A.pos('Hips'); const inv = A.hq.clone().invert(); const rows = {};
  A.obj.traverse((o) => { if (!o.isSkinnedMesh || !o.visible) return; const P = o.geometry.attributes.position; const sw = o.geometry.attributes.skinWeight, si = o.geometry.attributes.skinIndex; const names = o.skeleton.bones.map((b) => b.name); const p = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; const bn = names[si.getComponent(i, k)]; if (/(Arm|Hand|Shoulder|Neck|Head|Veil|Hair)/.test(bn) || /sleeve|veil|hair|beard/i.test(o.name)) continue;
      o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld).sub(h).applyQuaternion(inv); const band = Math.round(p.y / 0.05) * 5; if (band < -25 || band > 40) continue; const r = rows[band] || (rows[band] = { x: 0, zf: 0, zb: 0 }); r.x = Math.max(r.x, Math.abs(p.x)); r.zf = Math.max(r.zf, p.z); r.zb = Math.max(r.zb, -p.z); } });
  console.log(n, 'hipsY', h.y.toFixed(3)); for (const b of Object.keys(rows).map(Number).sort((a, b) => a - b)) console.log('  y', b, 'cm  halfX', (rows[b].x * 100).toFixed(1), 'front', (rows[b].zf * 100).toFixed(1), 'back', (rows[b].zb * 100).toFixed(1)); }
process.exit(0);
