(() => { const { E, G, A, V3, verts } = window.__L; const S = A.santa; const o = [];
 for (const [cd, cl] of [[0.1,0.7],[0.0,0.7],[0.0,0.9],[-0.05,0.9],[0.05,1.1]]) { window.__CD = cd; window.__CL = cl; E.renderAt(15.0); const v = verts(S.obj, 20000); let lo = 1e9, hi = -1e9, li = 0; for (let i = 1; i < v.length; i += 3) { if (v[i] < lo) { lo = v[i]; li = i - 1; } if (v[i] > hi) hi = v[i]; }
  o.push({ cd, cl, lowest: +lo.toFixed(3), at: [v[li], v[li+1], v[li+2]].map((x) => +x.toFixed(2)), top: +hi.toFixed(3), hips: +S.b.hips.getWorldPosition(new V3()).y.toFixed(2) }); } return o; })()
