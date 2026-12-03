(() => { const E = window.__sceneEngine; const G = E.glow; const A = G.actors; const S = G.story.cast; const r = (v) => v.toArray().map((x) => +x.toFixed(2));
  const rows = []; for (const t of [33, 35, 36.5, 38, 40, 46, 55, 62, 70, 76, 79, 83, 86.6, 90, 94, 100, 110, 114.6, 116, 118, 120, 122]) { E.renderAt(t); rows.push([t, ...['santa', 'girl', 'boy', 'mommy'].map((n) => n + ' ' + r(A[n].holder.position).filter((_, i) => i !== 1).join(',') + ' ry' + (+A[n].holder.rotation.y.toFixed(2)))]); }
  return { hide: S.santa.hide, rows }; })()
