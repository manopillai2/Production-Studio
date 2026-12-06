// Prints positions at the given times: window.__t = [..], window.__q = (S,E,t)=>object   (run in the preview)
(() => { const E = window.__sceneEngine, S = E.glow; const f = (v) => v.toArray().map((x) => +x.toFixed(3)); const out = [];
  for (const t of window.__t) { E.renderAt(t); out.push(window.__q(S, E, t, f)); } return { out }; })()
