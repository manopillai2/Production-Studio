const o = [];
for (const [n, t] of [['granny', 153.6], ['teo', 166.1], ['nico', 165.9], ['pip', 166.0], ['ama', 166.0]]) {
  S.pose(t, E.camera); S.group.updateMatrixWorld(true); const A = S.actors[n];
  const c = A.headPoint(); const hd = A.pos('RightHand'), fo = A.pos('RightForeArm'), hl = A.pos('LeftHand');
  // real head extent: head-bone dominated vertices, distance from c, max per direction to the hand
  let maxR = 0; const p = c.clone(); let toward = 0; const u = hd.clone().sub(c).normalize();
  A.obj.traverse((m) => { if (!m.isSkinnedMesh) return; const g = m.geometry; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const names = m.skeleton.bones.map((b) => b.name);
    for (let i = 0; i < g.attributes.position.count; i += 3) { let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j; if (!/Head/.test(names[si.getComponent(i, k)])) continue;
      m.getVertexPosition(i, p); m.localToWorld(p); const d = p.distanceTo(c); maxR = Math.max(maxR, d); toward = Math.max(toward, p.clone().sub(c).dot(u)); } });
  o.push(`${n} t=${t} headHalf=${A.headHalf.toFixed(3)} maxR=${maxR.toFixed(3)} towardHand=${toward.toFixed(3)} hand-c=${hd.distanceTo(c).toFixed(3)} fore-c=${fo.distanceTo(c).toFixed(3)} handL-c=${hl.distanceTo(c).toFixed(3)} handRel=${hd.clone().sub(c).toArray().map((x) => x.toFixed(2))}`);
}
return o.join('\n');
