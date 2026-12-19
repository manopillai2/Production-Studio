// seated: which vertices lie over the stool (within its radius) near/below its top, by bone and mesh (min height above the top, cm)
import { loadTest } from './harness59.mjs';
const { S, THREE } = await loadTest({}); const cam = { position: new THREE.Vector3(0, 2, 12) }; const V = () => new THREE.Vector3();
const seg = S.segs[6]; const u = +(process.argv[2] || 10.5); S.pose(seg.from + u, cam); S.group.updateMatrixWorld(true);
for (const n of ['mary', 'joseph']) { const a = seg.sc.actions[n].find((x) => x.type === 'sit'); const st = S.set.props[a.seatId].def; const r = st.r ?? Math.min(st.w, st.d) / 2; const out = {};
  S.actors[n].obj.traverse((o) => { if (!o.isSkinnedMesh || (process.env.SKIN && /^m_g_/.test(o.name))) return; const P = o.geometry.attributes.position; const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; const p = V();
    for (let i = 0; i < P.count; i++) { o.getVertexPosition(i, p); p.applyMatrix4(o.matrixWorld); const dx = p.x - st.at[0], dz = p.z - st.at[1]; if (Math.hypot(dx, dz) > r) continue; if (p.y > st.h + 0.12) continue;
      let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; const key = `${o.name}/${o.skeleton.bones[si.getComponent(i, k)].name}`; const h = (p.y - st.h) * 100; if (!out[key] || h < out[key].min) out[key] = { min: +h.toFixed(1), z: +(dz * 100).toFixed(0), n: (out[key]?.n || 0) + 1 }; else out[key].n++; } });
  console.log(n, 'seat top', st.h, 'hip joints', ((S.actors[n].pos('LeftUpLeg').y - st.h) * 100).toFixed(1), 'cm above'); for (const [k, v] of Object.entries(out).sort((a, b) => a[1].min - b[1].min).slice(0, 10)) console.log('  ', k, v); }
process.exit(0);
