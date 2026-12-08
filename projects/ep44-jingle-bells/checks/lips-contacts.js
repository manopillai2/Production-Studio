// lip-sync (as check-lipsync-scene.js: correlation >= 0.5, lag <= 0.1 s), resting mouths, contacts, reins near heads, foot slide
(() => {
  const E = window.__sceneEngine; const st = E.glow; const env = E.env; const names = ['jingle', 'pip', 'bo', 'bright']; const DT = 1 / 30;
  const cam = E.camera.clone(); cam.position.set(8, 2, 8);
  const open = (a) => { const m = a.faces.find((x) => x.morphTargetDictionary.viseme_aa !== undefined); const get = (n) => m.morphTargetInfluences[m.morphTargetDictionary[n]] || 0; return get('viseme_aa') + 0.7 * get('viseme_E') + 0.6 * get('viseme_O') + 0.45 * get('viseme_I') + 0.35 * get('viseme_U') + 0.25 * get('viseme_nn') + 0.2 * get('viseme_kk') + 0.2 * get('viseme_TH') + 0.1 * get('viseme_FF'); };
  const visemeMax = (a) => { const m = a.faces.find((x) => x.morphTargetDictionary.viseme_aa !== undefined); return Math.max(...Object.entries(m.morphTargetDictionary).filter(([n]) => n.startsWith('viseme_')).map(([, i]) => m.morphTargetInfluences[i])); };
  const lines = []; for (const g of st.track) { const i = g.word.line; const l = lines[i] ||= { i, start: g.word.s, end: g.word.e }; l.start = Math.min(l.start, g.word.s); l.end = Math.max(l.end, g.word.e); } const rows = {}; let restOpen = []; const planted = {}; const slide = {};
  for (let t = 0.02; t < 147.5; t += DT) {
    st.pose(t, cam);
    const line = lines.find((l) => l && t >= l.start && t < l.end);
    for (const n of names) {
      const a = st.actors[n];
      if (line) { const r = rows[`${line.i}|${n}`] ||= { m: [], v: [] }; r.m.push(open(a)); r.v.push(env ? env.env[Math.floor(t * env.rate)] || 0 : 0); }
      if (!st.track.some((g) => t >= g.s - 0.08 && t <= g.e + 0.08 && st.singsWord(n, g.word)) && visemeMax(a) > 0.08) restOpen.push([n, +t.toFixed(2)]);
      for (const s of ['Left', 'Right']) { const b = a.bones[`${s}Foot`]; b.updateWorldMatrix(true, false); const p = b.getWorldPosition(cam.position.clone()); const k = n + s; const P = st.placeOf(n, t); if (P.walking > 0.9 && p.y < a.holder.position.y + a.ankle + 0.012) { if (planted[k]) slide[n] = Math.max(slide[n] || 0, Math.hypot(p.x - planted[k].x, p.z - planted[k].z) / DT); planted[k] = p; } else planted[k] = null; }
    }
    cam.position.set(8, 2, 8);
  }
  const norm = (x) => { const mu = x.reduce((p, q) => p + q, 0) / x.length; const sd = Math.sqrt(x.reduce((p, q) => p + (q - mu) ** 2, 0) / x.length); return x.map((y) => (sd ? (y - mu) / sd : 0)); };
  const res = Object.entries(rows).map(([key, r]) => { const [i, who] = key.split('|'); const m = norm(r.m), v = norm(r.v); let best = -9, lag = 0; for (let l = -6; l <= 6; l++) { let c = 0, n = 0; for (let j = 0; j < m.length; j++) { if (j + l < 0 || j + l >= v.length) continue; c += m[j] * v[j + l]; n++; } c /= n || 1; if (c > best) { best = c; lag = l; } } return { line: +i, who, open: r.m.reduce((p, q) => p + q, 0) / r.m.length, corr: +best.toFixed(2), lag: +(lag * DT).toFixed(2) }; });
  const sung = res.filter((x) => x.open > 0.05); const lead = sung.filter((x) => x.who === 'jingle').map((x) => x.corr).sort((a, b) => a - b);
  // contacts
  const at = (t) => { st.pose(t, cam); cam.position.set(8, 2, 8); };
  const d = (a, b) => +a.distanceTo(b).toFixed(3); const c = {};
  at(102.9); c.cubeToMuzzle = d(st.cube.position, st.pony.muzzleW);
  for (const t of [134.44, 136.02]) { at(t); c['ribbonHand@' + t] = d(st.actors.pip.palm.R, st.tassel.position); }
  at(128.6); c.crackerPipHalf = d(st.cracker[1].position, st.actors.pip.palm.L); c.crackerBoHalf = d(st.cracker[0].position, st.actors.bo.palm.R);
  at(130.65); c.reinsHandsJ_B = d(st.actors.jingle.palm.L, st.actors.bright.palm.R);
  return { envelope: !!env, linesChecked: sung.length, leadMedian: lead[Math.floor(lead.length / 2)], leadMin: lead[0], failed: sung.filter((x) => x.corr < 0.5 || Math.abs(x.lag) > 0.1).map((x) => `${x.line}:${x.who} ${x.corr}@${x.lag}`), restOpen: restOpen.length, restSample: restOpen.slice(0, 5), contacts: c, footSlideMps: slide };
})()
