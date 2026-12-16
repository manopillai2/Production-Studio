const o = []; const f = (v) => v ? `(${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)})` : '-';
for (const t of [99.5, 100.2, 100.9, 101.3, 101.6, 101.9]) { S.pose(t, E.camera); S.group.updateMatrixWorld(true); const A = S.actors.bea;
  o.push(`t=${t} bea ${f(A.holder.position)} L ${f(A.pos('LeftHand'))} R ${f(A.pos('RightHand'))} Lfore ${f(A.pos('LeftForeArm'))} bundle ${f(S.poses.bundleYellow?.p)} nico ${f(S.actors.nico.holder.position)} nicoR ${f(S.actors.nico.pos('RightHand'))}`); }
for (const n of ['granny', 'teo', 'pip']) { const A = S.actors[n]; o.push(`${n} headLo ${f(A.headLo)} hi ${f(A.headHi)}`); }
return o.join('\n');
