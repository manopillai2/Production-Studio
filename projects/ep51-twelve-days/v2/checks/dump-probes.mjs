// Dump a compact probe cache of every module member at 4 Hz (song time 0..304.8) for the direction file and the gates.
// usage: node projects/ep51-twelve-days/v2/checks/dump-probes.mjs [--dt 0.25] [--out v2/work/probe-cache.json]
import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import { openPage } from './cdp.mjs';
const a = process.argv.slice(2); const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const dt = Number(opt('dt', 0.25)); const out = opt('out', fileURLToPath(new URL('../work/probe-cache.json', import.meta.url)));
const pg = await openPage({ mods: 'stage2', w: 320, h: 180 });
const R = await pg.ev(`(() => { const dt=${dt}; const M = {}; const r3=(v)=>v&&v.map((x)=>Math.round(x*1000)/1000); const ts=[];
  for (let i=0, t=0; t<=304.8+1e-9; i++, t=i*dt) { ts.push(t); const P = window.__probe(t);
    for (const [mod, o] of Object.entries(P)) for (const m of (o && o.members) || []) { if (!m.id) continue; const key = mod+':'+m.id; const e = M[key] ||= { mod, id: m.id, g: m.group ?? null, k: m.kind ?? null, s: [] };
      e.s[i] = [ ...(r3(m.pos || m.p || [0,0,0])), ...(r3(m.head || [0,0,0])), ...(r3(m.headFwd || [0,0,1])), m.visible === false ? 0 : 1, Math.round((m.yaw ?? 0)*1000)/1000 ]; } }
  return { dt, n: ts.length, members: M }; })()`);
fs.writeFileSync(out, JSON.stringify(R)); console.log('wrote', out, Object.keys(R.members).length, 'members', R.n, 'samples', (fs.statSync(out).size / 1e6).toFixed(1), 'MB');
const by = {}; for (const m of Object.values(R.members)) { const k = m.mod + ':' + (m.g ?? '-') + ':' + (m.k ?? '-'); by[k] = (by[k] || 0) + 1; } console.log(by);
pg.close(); process.exit(0);
