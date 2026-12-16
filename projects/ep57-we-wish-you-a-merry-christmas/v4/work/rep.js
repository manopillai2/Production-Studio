const A = S.actors; const r = {}; for (const n in A) r[n] = { thighR: +A[n].thighR.toFixed(3), hem: +A[n].hem.toFixed(3), beard: +A[n].beardFront.toFixed(3), headZ: +A[n].headZ.toFixed(3) };
const t0 = performance.now(); for (let t = 0; t < 184; t += 7.3) S.pose(t, E.camera); const ms = (performance.now() - t0) / 26;
return { space: S.space, r, msPerPose: ms.toFixed(1), granny0: S.J.granny.at(0).p, ama43: S.J.ama.at(44).p, teo44: S.J.teo.at(44).p, pip44: S.J.pip.at(44).p };
