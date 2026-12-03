(() => { const E = window.__sceneEngine; const S = E.glow.story.cast; const o = {};
  for (const n of ['girl', 'boy', 'mommy']) { o[n + '.moves'] = S[n].moves.filter((m) => m.t1 > 30 && m.t0 < 124).map((m) => [m.t0, m.t1, ...m.to, m.ry, m.jump ? 'J' : '']).join(' | '); o[n + '.look'] = S[n].look.filter((k) => k.t > 30 && k.t < 124).map((k) => k.t + ':' + (Array.isArray(k.at) ? '[' + k.at + ']' : k.at)).join(' '); }
  o.santa = S.santa.moves.filter((m) => m.t1 > 30 && m.t0 < 124).map((m) => [m.t0, m.t1, ...m.to, m.ry, m.jump ? 'J' : ''].join(',')).join(' | '); return o; })()
