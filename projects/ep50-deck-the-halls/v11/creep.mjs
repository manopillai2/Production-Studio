import { pathToFileURL } from 'node:url';
const R = await import(pathToFileURL('client/src/engine/Hall50Routes11.js').href);
const ST = R.ST;
for (const [n, r] of Object.entries(ST)) {
  let prev = { p: r.start, t: 0, go: 0 };
  r.list.forEach((e, i) => {
    const d = Math.hypot(e.p[0] - prev.p[0], e.p[1] - prev.p[1]); const dur = e.t - (prev.go ?? prev.t);
    if (d > 0.45 && !e.pts && dur > 0 && d / dur < 0.5) console.log(n, 'seg', i, 'from', (prev.go ?? prev.t).toFixed(1), 'to', e.t.toFixed(1), 'dist', d.toFixed(2), 'v', (d / dur).toFixed(2));
    prev = e;
  });
}
