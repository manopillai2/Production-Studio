// usage: node mine/trial.mjs <shotNo> <variants.json> [base.json]   variants = [{name, toy}]  -> runs run-all on copies of shot n with each toy, prints table
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const [n, vf, base = 'mine/shotsC.json'] = process.argv.slice(2); const S = JSON.parse(fs.readFileSync(base, 'utf8')); const V = JSON.parse(fs.readFileSync(vf, 'utf8'));
const arr = []; for (let i = 0; i < +n - 1; i++) arr.push(S[i]); // keep numbering so shot index n-1+k
const out = []; V.forEach((v) => { const p = JSON.parse(JSON.stringify(S[+n - 1])); p.camera.toy = v.toy; if (v.t0 != null) p.start_override = v.t0; if (v.t1 != null) p.end_override = v.t1; if (v.need) p._meta.need = v.need; out.push(p); });
// trial file: only the variants; run-all numbers them 1..k
fs.writeFileSync(`mine/trial-${n}.json`, JSON.stringify(out));
const r = spawnSync('node', ['checks/run-all.mjs', '--json', `mine/trial-${n}.json`, '--no-light', '--no-perf', '--out', `mine/trial-res-${n}.json`], { encoding: 'utf8', env: process.env, maxBuffer: 1e8 });
const R = JSON.parse(fs.readFileSync(`mine/trial-res-${n}.json`, 'utf8')); fs.writeFileSync('mine/trial-res.json', JSON.stringify(R));
V.forEach((v, i) => { const d = R[i + 1]; const hard = d.detail.filter((x) => !x.soft); const by = {}; for (const x of hard) { const g = x.g.replace('G-', ''); by[g] = (by[g] || 0) + 1; } console.log(String(i).padStart(2), (v.name || '').padEnd(14), JSON.stringify(by), hard.slice(0, 3).map((x) => x.msg.slice(0, 70)).join(' | ')); });
