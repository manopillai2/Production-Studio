import { pathToFileURL } from 'node:url';
const R = await import(pathToFileURL('client/src/engine/Hall50Routes10.js').href);
for (const t of process.argv.slice(2).map(Number)) { const m = R.placed(t); console.log('t', t, 'log', R.LOG_POS(t).map((x) => +x.toFixed(2)).join(','), Object.entries(m).map(([k, v]) => `${k}:${v.q.map((x) => +x.toFixed(2)).join(',')}`).join('  ')); }
