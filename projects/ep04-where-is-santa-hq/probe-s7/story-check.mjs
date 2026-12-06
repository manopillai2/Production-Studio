import * as ST from '../../../client/src/engine/Santa7Story.js';
const { cast } = ST.buildStory();
const caps = { girl: 0.5, boy: 0.5, mommy: 0.55, santa: 0.7 };
for (const n of Object.keys(cast)) { const sp = cast[n]; const m = ST.maxSpeed(sp); const st = sp.path.filter((p) => p.stretch > 0.05 || p.late > 0.05).map((p) => `${p.t0.toFixed(1)}-${p.t1.toFixed(1)} D=${p.D.toFixed(2)} stretch ${p.stretch.toFixed(2)} late ${p.late.toFixed(2)}`); console.log(n, 'max', m.v.toFixed(2), '@', m.t.toFixed(1), st.join(' | ')); }
// min pairwise distance of kids/Mommy/Santa every 0.1 s (where Santa is visible)
const HIDE = ST.HIDE; const names = ['girl', 'boy', 'mommy', 'santa']; const worst = {};
for (let t = 0; t < 144; t += 0.1) { const P = {}; for (const n of names) { const a = ST.track(cast[n], t); P[n] = [a.x, a.z]; }
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const a = names[i], b = names[j]; if ((a === 'santa' || b === 'santa') && (HIDE.some(([x, y]) => t >= x && t < y) || t > 101.9)) continue; const d = Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); const k = a + '-' + b; if (!worst[k] || d < worst[k].d) worst[k] = { d: +d.toFixed(2), t: +t.toFixed(1) }; } }
console.log(JSON.stringify(worst));
