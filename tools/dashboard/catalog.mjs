// The ONE list of Shorts for every dashboard tab (22 Dec 2026). The register decides what must be shown; plan files and
// folders only add details. Before this, each tab built its own list, and work without a plan file in the expected place vanished.
import fs from 'node:fs';
import path from 'node:path';

export const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '');
const dirs = (p) => { try { return fs.readdirSync(p, { withFileTypes: true }); } catch { return []; } };
const text = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };
export const splitRow = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

// Every numbered register row, read straight from the file: 12, S12, C1, T1.
export function registerRows(ROOT) {
  return text(path.join(ROOT, 'registry/RHYME-STATUS.md')).split(/\r?\n/).filter((l) => /^\|\s*[SCT]?\d+\s*\|/.test(l)).map((l) => { const c = splitRow(l); return { id: c[0], kind: /^\d/.test(c[0]) ? 'R' : c[0][0], cells: c }; });
}
export function registerShorts(ROOT) {
  return registerRows(ROOT).filter((r) => r.kind === 'S').map(({ id, cells: c }) => {
    const m = (c[1] || '').match(/^(.*?):\s*Short\s+(\d+),?\s*(.*)$/i) || [];
    return { sid: id, rhyme: m[1] || c[1] || id, key: norm(m[1] || c[1] || id), n: +m[2] || 0, name: m[3] || c[1] || '', from: c[2] || '', version: c[3] || '', loc: (c[4] || '').replace(/`/g, ''), status: c[5] || '', remarks: c[6] || '' };
  });
}
// A folder or plan may carry a shorter or longer name than the register ("twinkle-twinkle" = "Twinkle Twinkle Little Star").
export function filmResolver(ROOT) {
  const keys = [...new Set(registerShorts(ROOT).map((s) => s.key))];
  return (name) => {
    const k = norm(name);
    if (keys.includes(k) || k.length < 8) return k;
    const near = keys.filter((x) => x.startsWith(k) || k.startsWith(x));
    return near.length === 1 ? near[0] : k;
  };
}
// Plan files: shorts*.json at the top level, and <folder>/shorts.json when it names its film and media folder.
export function shortSpecs(ROOT) {
  const SHP = path.join(ROOT, 'projects/shorts-bunny-meadow'), out = [], broken = [];
  const add = (file, work) => { try { const spec = JSON.parse(fs.readFileSync(path.join(SHP, file), 'utf8')); if (spec.film && Array.isArray(spec.shorts) && (!work || spec.media)) out.push({ v: +(file.match(/-v(\d+)/)?.[1] || 1), file, work: work || spec.film, media: spec.media || spec.film, spec }); else if (work) broken.push(file + ' (needs film, media and shorts)'); } catch (e) { broken.push(file + ' (' + e.message + ')'); } };
  for (const e of dirs(SHP)) {
    if (e.isFile() && /^shorts(-v\d+|-ep\d+)?\.json$/.test(e.name)) add(e.name);
    else if (e.isDirectory() && fs.existsSync(path.join(SHP, e.name, 'shorts.json'))) add(e.name + '/shorts.json', e.name);
  }
  out.sort((a, b) => a.v - b.v);
  return Object.assign(out, { broken });
}
// Films for the Shorts tab: every plan, plus every register film and every film folder on disk that has no plan.
export function shortFilms(ROOT) {
  const SHM = path.join(ROOT, 'storage/media/shorts'), key = filmResolver(ROOT), reg = registerShorts(ROOT), films = new Map();
  for (const s of shortSpecs(ROOT)) {
    const k = key(s.spec.film), f = films.get(k) || { key: k, specs: [] };
    Object.assign(f, { film: s.spec.film, media: s.media, work: s.work, episode: s.spec.episode, plan: s.spec.shorts }); f.specs.push(s.file); films.set(k, f);
  }
  for (const s of reg) {
    const f = films.get(s.key) || { key: s.key, specs: [], film: s.rhyme.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), episode: '', plan: [] };
    const m = s.loc.match(/^storage\/media\/shorts\/([^/]+)\//); if (!f.media && m && !/^(final|preview)$/.test(m[1])) f.media = m[1];
    films.set(s.key, f);
  }
  for (const e of dirs(SHM)) {
    if (!e.isDirectory() || /^(final|preview)$|^share-copies/.test(e.name) || films.has(key(e.name)) || [...films.values()].some((f) => f.media === e.name)) continue;
    const ids = new Map();
    for (const sub of [''].concat(dirs(path.join(SHM, e.name)).filter((x) => x.isDirectory()).map((x) => x.name))) for (const f of dirs(path.join(SHM, e.name, sub))) { const m = f.name.match(/^short-(\d+)-(.+)\.mp4$/i); if (m) ids.set(+m[1], m[2].replace(/-/g, ' ')); }
    if (ids.size) films.set(key(e.name), { key: key(e.name), specs: [], film: e.name, media: e.name, episode: '', plan: [...ids].map(([id, title]) => ({ id, title })) });
  }
  return [...films.values()].map((f) => {
    const rows = reg.filter((s) => s.key === f.key), have = new Set(f.plan.map((x) => x.id));
    const shorts = f.plan.concat(rows.filter((s) => !have.has(s.n)).map((s) => ({ id: s.n, title: s.name }))).map((x) => ({ ...x, reg: rows.find((s) => s.n === x.id) || null })).sort((a, b) => a.id - b.id);
    return { ...f, media: f.media || f.film, work: f.work || f.film, name: rows[0]?.rhyme || f.film.replace(/-/g, ' '), shorts };
  });
}
