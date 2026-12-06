// Re-runnable camera solver for "Where Is Santa?" ep 4 (probe + solve + loop). The geometry lives in reframe-page.js (runs inside the preview page).
//   node projects/ep04-where-is-santa-hq/reframe.mjs probe            measure the REAL cameras now in the DB (5 times per shot) -> probe/probe.json, probe/table.txt
//   node projects/ep04-where-is-santa-hq/reframe.mjs solve [--only 4,6]   plan cameras (direction.mjs --no-reframe) -> smallest change that satisfies MUST -> reframe.json
//   node projects/ep04-where-is-santa-hq/reframe.mjs loop             solve -> direction.mjs (writes the DB) -> probe -> table
// MUST encodes PLAN section 6 'In frame' and 'Clue' columns. Tokens (reframe-page.js resolve()):
//   girl boy mommy deer      head fully inside |x|<=.88, -.62<=y<=.88 (with radius), ray-visible (occluders: boulder, drift, pile, bale, birches, sleigh)
//   :cheek  partial allowed (OTS foreground cheek: .3<=|x|<=1.15)  :soft centre inside |.97|, no ray  :noray  ray test off  :edge (deer) soft
//   santa   head, required only while he is UP (a ray from a searcher's head reaches him); santa! = whenever visible (soft, no ray); santaFeet = head + boots
//   boulder drift pile bale  object box fully inside |.95| (.c = centre only);  prints:N  first N prints;  printsNear:N  N prints nearest the girl
//   sleigh(.c)[:pct]  mitten[:pct]  collar  fir  presents  village  star  sledge.c
// Deliberately out of frame / hidden (not required): Santa while he hides (shots 1-5, hide windows), the girl's body in OTS shots 4, 13, 22, 30, 45 (cheek only), inserts with noGirl.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const ROOT = path.resolve(DIR, '../..'); const EP = JSON.parse(fs.readFileSync(path.join(DIR, 'state.json'), 'utf8')).episode;
const F = (frame, clue = [], extra = {}) => ({ frame, clue, ...extra });
const MUST = {
  1: F(['girl:soft', 'boy:soft', 'mommy:soft'], ['sledge.c']), 2: F(['girl', 'boy', 'mommy'], ['sledge.c']), 3: F(['girl']), 4: F(['girl:cheek'], ['boulder']), 5: F(['girl', 'boy']),
  6: F(['santa'], ['boulder']), 7: F(['girl', 'boy', 'mommy']), 8: F(['girl'], ['prints:3']), 9: F(['girl', 'boy', 'mommy'], ['prints:8']), 10: F(['girl', 'boy', 'mommy'], ['printsNear:3']),
  11: F(['girl:soft', 'boy:soft', 'mommy:soft', 'santa!'], ['drift']), 12: F(['girl', 'boy']), 13: F(['girl:cheek', 'santa'], ['drift']), 14: F(['santa', 'santaFeet']), 15: F(['girl', 'boy']), 16: F(['santa']),
  17: F(['girl', 'boy', 'mommy']), 18: F(['girl', 'boy', 'mommy'], ['pile.c']), 19: F(['girl', 'boy', 'santa!'], ['pile.c']), 20: F(['girl', 'boy']), 21: F(['girl', 'boy:noray', 'mommy:noray', 'santa'], ['pile.c']),
  22: F(['girl:cheek', 'deer:noray'], ['sleigh.c']), 23: F(['deer'], ['sleigh.c']), 24: F(['girl', 'boy', 'mommy', 'deer:edge'], ['sleigh.c']), 25: F(['deer', 'boy', 'girl'], ['bale']),
  26: F(['girl', 'deer']), 27: F(['girl', 'boy', 'deer']), 28: F(['girl', 'boy'], ['collar']), 29: F(['santa', 'deer', 'girl', 'boy'], ['bale']), 30: F(['girl:cheek'], ['mitten']),
  31: F([], ['mitten:20']), 32: F(['santa', 'deer'], ['bale.c']), 33: F(['santa', 'deer', 'girl', 'boy']), 34: F(['girl', 'boy', 'santa:soft']), 35: F(['girl', 'boy', 'mommy', 'santa!'], ['sleigh.c']),
  36: F(['girl', 'boy', 'deer'], ['collar']), 37: F(['santa', 'girl', 'boy']), 38: F(['girl', 'boy', 'santa:soft']), 39: F(['santa', 'girl', 'boy', 'mommy']), 40: F(['girl', 'boy', 'mommy', 'santa!'], ['sleigh.c']),
  41: F(['santa!', 'deer', 'girl', 'boy', 'mommy'], ['sleigh.c']), 42: F(['girl:soft', 'boy:soft', 'mommy:soft', 'deer:edge'], ['sleigh.c']), 43: F([], ['sleigh.c:3']), 44: F(['girl', 'boy', 'mommy'], ['fir']),
  45: F(['girl:cheek'], ['sleigh.c:3'], { fovMax: 46 }), 46: F(['girl', 'boy', 'mommy']), 47: F(['girl', 'boy', 'mommy'], ['sleigh.c:3'], { until: { sleigh: 0.6 }, fovMax: 50 }), 48: F(['santa!'], ['sleigh.c']), 49: F(['girl', 'boy', 'mommy'], ['fir']),
  50: F(['girl:soft', 'boy:soft', 'mommy:soft'], ['village']), 51: F(['girl', 'boy'], ['presents', 'fir']), 52: F(['girl', 'boy', 'mommy']), 53: F(['girl', 'boy', 'mommy'], ['fir', 'star'], { maxY: -0.1, fovMax: 50 }),
};
const must = Object.entries(MUST).map(([n, m]) => ({ shot: +n, ...m }));
const [mode = 'probe', ...rest] = process.argv.slice(2); const onlyI = rest.indexOf('--only'); const only = onlyI >= 0 ? rest[onlyI + 1].split(',').map(Number) : undefined;
const sh = (cmd, args, env = {}) => spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 400e6, env: { ...process.env, ...env }, shell: false });
const runPage = (input) => { const tpl = fs.readFileSync(path.join(DIR, 'reframe-page.js'), 'utf8'); const js = tpl.replace('/*INPUT*/ null', JSON.stringify(input)); const f = path.join(DIR, 'probe', '_run.js'); fs.writeFileSync(f, js);
  const r = sh('node', ['tools/preview/evalpreview.mjs', String(EP), path.join(DIR, 'probe'), '0.5'], { JS: f }); const line = (r.stdout || '').split('\n').find((l) => l.startsWith('{')); if (!line) throw new Error('page run failed: ' + (r.stdout || '').slice(-1500) + (r.stderr || '').slice(-800)); const tail = (r.stdout || '').split('\n').filter((l) => l.startsWith('ERRORS')); if (tail.length) console.log(tail.join('\n').slice(0, 600)); return JSON.parse(line); };
const doProbe = () => { const res = runPage({ mode: 'probe', must }); fs.writeFileSync(path.join(DIR, 'probe', 'probe.json'), JSON.stringify(res)); const lines = []; let bad = 0;
  for (const r of res.rows) { const m = MUST[r.shot]; const worst = (k) => r.s.reduce((a, s) => a + (s.rows.find((q) => q.k === k)?.ex || 0), 0); const fov = r.s[0].fov; const fe = Math.max(...r.s.map((s) => s.ex)); const hid = r.s.flatMap((s) => s.hidden);
    const lens = Math.min(r.lensPath, ...r.s.map((s) => s.lens)); const hd = Math.min(...r.s.map((s) => s.headMin)); const ov = r.s.flatMap((s) => s.overlap); const gf = r.s.map((s) => s.girlFace).filter((x) => x != null);
    const line = `${String(r.shot).padStart(2)} ${r.t0.toFixed(2).padStart(6)}-${r.t1.toFixed(2).padEnd(6)} fov${String(fov).padStart(3)} frame:${r.s.every((s) => s.ex < 0.001) ? 'OK ' : 'ERR'}(${r.s.map((s) => s.ex).join('/')}) hid:${hid.length ? [...new Set(hid)].join('+') : '-'} lens:${lens.toFixed(2)} head:${hd.toFixed(2)} ovl:${ov.length ? [...new Set(ov)].join('+') : '-'} gface:${gf.length ? Math.max(...gf) : '-'}${r.fails.length ? '  !! ' + r.fails.join(' | ') : ''}`;
    if (r.fails.length) bad++; lines.push(line); }
  lines.push(`\n${res.rows.length} shots, ${bad} with failures`); fs.writeFileSync(path.join(DIR, 'probe', 'table.txt'), lines.join('\n')); console.log(lines.join('\n')); return res; };
const doSolve = () => { const d = sh('node', ['projects/ep04-where-is-santa-hq/direction.mjs', '--dry', '--no-reframe']); if (d.status) throw new Error(d.stderr || d.stdout);
  const dry = JSON.parse(fs.readFileSync(path.join(DIR, 'shots-dry.json'), 'utf8')); const cams = dry.shots.map((s) => s.camera.glow);
  const res = runPage({ mode: 'solve', must, cams, only }); const prev = fs.existsSync(path.join(DIR, 'reframe.json')) && only ? JSON.parse(fs.readFileSync(path.join(DIR, 'reframe.json'), 'utf8')).shots : {}; const shots = { ...prev };
  for (const [n, o] of Object.entries(res.out)) { if (o.override) shots[n] = o.override; else delete shots[n]; console.log(String(n).padStart(2), o.override ? 'CHANGED ' + JSON.stringify(o.par) + ` feasible:${o.frameFeasible} heavyViol:${o.heavyViol}` + (o.hi ? ' HI ' + JSON.stringify(o.hi) : '') + (Object.keys(o.why || {}).length ? ' WHY ' + JSON.stringify(o.why) : '') : 'plan kept ' + (o.note || `(feasible:${o.frameFeasible})`)); }
  fs.writeFileSync(path.join(DIR, 'reframe.json'), JSON.stringify({ generated: new Date().toISOString(), note: 'solver overrides, merged on top of the plan by direction.mjs; node reframe.mjs solve', shots }, null, 1)); console.log('wrote reframe.json', Object.keys(shots).length, 'overrides'); };
const doDirect = () => { const r = sh('node', ['projects/ep04-where-is-santa-hq/direction.mjs']); console.log((r.stdout || '').split('\n').slice(-3).join('\n')); if (r.status) throw new Error(r.stderr); };
if (mode === 'probe') doProbe(); else if (mode === 'solve') doSolve(); else if (mode === 'direct') doDirect(); else if (mode === 'loop') { doSolve(); doDirect(); doProbe(); } else console.log('modes: probe | solve [--only n,n] | direct | loop');
