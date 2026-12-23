// Prints the dashboard self-check. Run before saying the dashboard is up to date: node tools/dashboard/check.mjs
const url = `http://localhost:${process.env.PORT || 5180}/api/check`;
try {
  const r = await fetch(url, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + (await r.text()).slice(0, 300));
  const c = await r.json();
  console.log('Register rows: ' + Object.entries(c.counts).map(([k, n]) => k + ' ' + n).join(', '));
  for (const p of c.problems) console.log('PROBLEM  ' + p.area + ': ' + p.text);
  console.log(c.ok ? 'PASS: every register row is on its tab and nothing on disk is missing from the register' : 'FAIL: ' + c.problems.length + ' problem(s)');
  process.exitCode = c.ok ? 0 : 1;
} catch (e) { console.log('FAIL: no answer from ' + url + ' (' + e.message + '). Is the dashboard running the current code?'); process.exitCode = 1; }
