// Clover vs the village tree: every 0.1 s, the deer's mesh points against the tree's drawn outline (tiers + baubles/garland 0.06 proud)
const R = (y) => 1.4 * Math.min(1, Math.max(0.06, 1 - (y - 0.35) / 4.45)) + 0.06; const T = [0.8, 1.6];
const p = S.deer.group.position.clone(); let worst = 0, at = 0; const out = [];
const pts = []; S.deer.group.traverse((m) => { if (m.isMesh && m.geometry.attributes.position) pts.push(m); });
for (let t = 0; t < 184.8; t += 0.1) {
  S.pose(t, E.camera); if (!S.deer.group.visible) continue; S.deer.group.updateMatrixWorld(true); let d = 0;
  for (const m of pts) { if (!m.visible) continue; const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i += 4) { p.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (p.y < 0.35 || p.y > 4.6) continue; const pen = R(p.y) - Math.hypot(p.x - T[0], p.z - T[1]); if (pen > d) d = pen; } }
  if (d > 0.005) out.push(`${t.toFixed(1)}:${(d * 100).toFixed(1)}`); if (d > worst) { worst = d; at = t; }
}
return `worst ${(worst * 100).toFixed(1)} cm at ${at.toFixed(1)}; ${out.length} frames: ${out.slice(0, 40).join(' ')}`;
