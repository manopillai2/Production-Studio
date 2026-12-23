// Dashboard self-check (22 Dec 2026): compares what each tab is given with the register file and the disk, read independently.
// GET /api/check shows it on every page; `node tools/dashboard/check.mjs` prints it and exits 1 on any problem.
import fs from 'node:fs';
import path from 'node:path';
import { registerRows, registerShorts, shortSpecs } from './catalog.mjs';

const dirs = (p) => { try { return fs.readdirSync(p, { withFileTypes: true }); } catch { return []; } };
const DONE = /^(uploaded|completed|published)$/i;

export function audit(ROOT, { register, ws, tracker, youtubeState, codeChanged }) {
  const problems = [], add = (area, text) => problems.push({ area, text });
  const rows = registerRows(ROOT), ids = (k) => rows.filter((r) => r.kind === k).map((r) => r.id);
  const expected = { rhymes: ids('R'), shorts: ids('S'), compilations: ids('C'), stories: ids('T') };
  const shown = {
    rhymes: (register.sections[0]?.rows || []).map((r) => r['#']),
    shorts: ws.shorts.films.flatMap((f) => f.shorts.map((s) => s.sid).filter(Boolean)),
    tracker: tracker.map((x) => x.sid).filter(Boolean),
    compilations: ws.compilations.map((c) => c.id),
    stories: ws.stories.groups.flatMap((g) => g.versions.map((v) => v.reg?.id).filter(Boolean)),
  };
  const compare = (tab, want, got) => {
    const miss = want.filter((i) => !got.includes(i)), twice = [...new Set(got.filter((i, n) => got.indexOf(i) !== n))];
    if (miss.length) add(tab, 'In the register but NOT shown: ' + miss.join(', '));
    if (twice.length) add(tab, 'Shown more than once: ' + twice.join(', '));
  };
  compare('Rhymes', expected.rhymes, shown.rhymes); compare('Shorts', expected.shorts, shown.shorts); compare('Publish Tracker', expected.shorts, shown.tracker);
  compare('Compilations', expected.compilations, shown.compilations); compare('Tamil Stories', expected.stories, shown.stories);
  // the register itself
  const all = rows.map((r) => r.id), dup = [...new Set(all.filter((i, n) => all.indexOf(i) !== n))];
  if (dup.length) add('Register', 'Row number used twice: ' + dup.join(', '));
  const width = { R: 8, S: 7, C: 6, T: 6 };
  for (const r of rows) if (r.cells.length !== width[r.kind]) add('Register', `Row ${r.id} has ${r.cells.length} columns, expected ${width[r.kind]}`);
  for (const s of register.sections) for (const r of s.rows) if (r._exists === false) add('Files', `${r['#']} ${r['Rhyme title'] || r.Short || r.Compilation || r.Story}: the file in Location does not exist`);
  // on disk, not in the register
  for (const f of ws.shorts.films) { const x = f.shorts.filter((s) => !s.sid); if (x.length) add('Shorts', `${f.name}: Short ${x.map((s) => s.id).join(', ')} on disk or planned, but not in the register`); }
  const extra = tracker.filter((x) => !x.sid && !ws.shorts.films.some((f) => f.key === x.key.split('|')[0])); if (extra.length) add('Publish Tracker', 'Not in the register: ' + extra.map((x) => x.film + ' Short ' + x.id).join(', '));
  for (const v of ws.stories.groups.flatMap((g) => g.versions)) if (!v.reg) add('Tamil Stories', `stories-ta/stories/${v.name} has no register row`);
  for (const r of register.sections[0]?.rows || []) if (r._virtual) add('Rhymes', `projects/${r._prod} has no register row`);
  for (const u of register.untracked) add('Rhymes', `${u.kind} ${u.name} matches no register row`);
  const cLocs = rows.filter((r) => r.kind === 'C').map((r) => r.cells[3].replace(/`/g, '')), EXP = 'storage/media/exports';
  for (const base of [EXP, EXP + '/compilations']) for (const e of dirs(path.join(ROOT, base))) {
    if (!e.isDirectory() || /^episode-\d+$/.test(e.name) || (base === EXP && e.name === 'compilations')) continue;
    const rel = base + '/' + e.name + '/';
    if (dirs(path.join(ROOT, rel)).some((f) => /\.mp4$/i.test(f.name)) && !cLocs.some((l) => l.startsWith(rel))) add('Compilations', rel + ' has a video but no register row');
  }
  for (const b of shortSpecs(ROOT).broken) add('Shorts', 'Plan file cannot be used: ' + b);
  // register behind the disk
  const S = registerShorts(ROOT);
  for (const f of ws.shorts.films) for (const s of f.shorts) {
    if (!s.sid || !s.per) continue;
    if (/preview/i.test(s.regVersion) && s.stage >= 3) add('Shorts', `${s.sid} ${f.name} Short ${s.id}: the register says preview, but an upload-size file exists`);
  }
  for (const v of ws.stories.groups.flatMap((g) => g.versions)) if (v.reg && v.videos.some((x) => /\/final\//.test(x.rel)) && !/\/final\//.test(v.reg.loc)) add('Tamil Stories', `${v.reg.id} ${v.name}: a final film exists, but the register points to ${v.reg.loc}`);
  // counts written in the register
  for (const r of rows.filter((x) => x.kind === 'R')) {
    const mine = S.filter((s) => parseInt(s.from, 10) === +r.id && !/^C/.test(s.from)), t = r.cells[6] || ''; if (!mine.length) continue;
    const said = [/(\d+)\s*uploaded/i, /(\d+)\s*created/i, /(\d+)\s*in progress/i].map((re) => +(t.match(re)?.[1] || 0));
    const up = mine.filter((s) => DONE.test(s.status)).length, pr = mine.filter((s) => /in progress/i.test(s.status)).length, real = [up, mine.length - up - pr, pr];
    if (said.join() !== real.join()) add('Register', `Row ${r.id} ${r.cells[1]}: Shorts column says "${t}", the S rows say ${real[0]} uploaded, ${real[1]} created, ${real[2]} in progress`);
  }
  for (const x of tracker) if (x.sid && DONE.test(x.register) !== (x.state === 'published')) add('Publish Tracker', `${x.sid} ${x.film} Short ${x.id}: tracker says ${x.state}, register says ${x.register}`);
  // the dashboard itself
  if (codeChanged.length) add('Server', 'Running old code, restart needed (changed since start: ' + codeChanged.join(', ') + ')');
  if (youtubeState.connected && youtubeState.error) add('YouTube', 'Last check failed: ' + youtubeState.error);
  else if (youtubeState.connected && youtubeState.upMs > 120000 && (!youtubeState.at || Date.now() - youtubeState.at > 1800000)) add('YouTube', 'Not checked for more than 30 minutes');
  else if (!youtubeState.connected) add('YouTube', 'Not connected, so Uploaded marks are not being checked');
  return { ok: !problems.length, at: Date.now(), problems, expected, counts: Object.fromEntries(Object.entries(expected).map(([k, v]) => [k, v.length])), youtubeAt: youtubeState.at || null };
}
