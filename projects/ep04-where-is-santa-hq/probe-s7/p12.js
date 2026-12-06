(() => { const { E, G, A } = window.__L; const o = []; const f = (v) => v.toArray().map((x) => +x.toFixed(1)).join(',');
  for (const k of [9, 10, 11, 19, 24, 26, 27, 35, 37, 40, 41, 43, 47, 30]) { const x = E.times[k - 1]; const t = x.start + (x.end - x.start) * 0.5; E.renderAt(t); o.push(`${k} t=${t.toFixed(1)} cam=${f(E.camera.position)} girl=${f(A.girl.headPoint())} boy=${f(A.boy.headPoint())} mommy=${f(A.mommy.headPoint())} santa=${f(A.santa.headPoint())}`); }
  return o; })()
