// Publish tracker for the dashboard: every YouTube Short, published or not, with a planned date.
// Reads the register and the Shorts folders. Writes ONLY registry/publish-tracker.json (what you set on the page).
// Never writes RHYME-STATUS.md, and never uploads or schedules anything on YouTube.
import fs from 'node:fs';
import path from 'node:path';
import { filmResolver, shortFilms } from './catalog.mjs';

const dirs = (p) => { try { return fs.readdirSync(p, { withFileTypes: true }); } catch { return []; } };
const isDirAt = (base, e) => e.isDirectory() || (e.isSymbolicLink() && !!fs.statSync(path.join(base, e.name), { throwIfNoEntry: false })?.isDirectory()); // OneDrive shows moved folders as reparse points
const read = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return ''; } };

export function makeTracker(ROOT) {
  const FILE = path.join(ROOT, 'registry', 'publish-tracker.json');
  const SHM = path.join(ROOT, 'storage/media/shorts');
  const SHP = path.join(ROOT, 'projects/shorts-bunny-meadow');
  const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');

  function saved() {
    if (!fs.existsSync(FILE)) return { items: {} };
    const j = JSON.parse(fs.readFileSync(FILE, 'utf8')); // a damaged file must fail loudly, not be overwritten
    return { items: j.items || {} };
  }

  function items() {
    const films = new Map();
    const film = (key, name) => { if (!films.has(key)) films.set(key, { key, name, shorts: new Map() }); return films.get(key); };
    const short = (f, id) => { if (!f.shorts.has(id)) f.shorts.set(id, { id }); return f.shorts.get(id); };

    // 1. register S rows, 2. plans and folders: the shared list used by every tab
    const rk = filmResolver(ROOT), slugOf = new Map();
    for (const F of shortFilms(ROOT)) {
      const f = film(F.key, F.name); slugOf.set(F.key, F);
      for (const x of F.shorts) { const s = short(f, x.id); s.sid = x.reg?.sid || null; s.name = x.reg?.name || x.title; s.regStatus = x.reg?.status || ''; s.remarks = x.reg?.remarks || ''; }
    }
    // 3. files on disk: upload folders first, then final / preview renders
    // upload packages live in storage/media/shorts/final/<Rhyme>/ and storage/media/shorts/preview/<Rhyme>/ (split 16 Dec 2026); the old flat place is still read
    const PACKS = ['final', 'preview', ''].flatMap((stage) => dirs(path.join(SHM, stage)).filter((e) => isDirAt(path.join(SHM, stage), e) && /[ A-Z]/.test(e.name) && !/superseded/i.test(e.name)).map((e) => ({ d: e, base: path.join(SHM, stage), stage })));
    for (const { d, base, stage } of PACKS) {
      const f = film(rk(d.name), d.name);
      for (const sd of dirs(path.join(base, d.name))) {
        const m = sd.name.match(/^Short (\d+) - (.+)$/); if (!m || !isDirAt(path.join(base, d.name), sd)) continue;
        const s = short(f, +m[1]); if (s.folder) continue; const dir = path.join(base, d.name, sd.name), fl = dirs(dir).map((e) => e.name);
        s.name ||= m[2]; s.folder = rel(dir);
        const vid = fl.find((n) => /\.mp4$/i.test(n) && !/share copy/i.test(n)); if (vid) { s.video = rel(path.join(dir, vid)); s.file = stage === 'preview' ? 'PREVIEW ONLY' : 'READY TO UPLOAD'; }
        const th = fl.find((n) => /thumbnail\.jpe?g$/i.test(n)); if (th) s.thumb = rel(path.join(dir, th));
        const tx = fl.find((n) => /upload details\.txt$/i.test(n));
        if (tx) {
          const t = read(path.join(dir, tx)).replace(/\r/g, ''); s.notepad = rel(path.join(dir, tx));
          s.title = (t.match(/^TITLE\b[^\n]*\n(?:-+\n)?([^\n]+)/mi) || [])[1]?.trim();
          s.order = +((t.match(/PUBLISH ORDER:\s*(\d+)/) || [])[1] || 0) || null;
        }
      }
    }
    for (const [key, { media: slug }] of slugOf) {
      const f = films.get(key);
      const subs = dirs(path.join(SHM, slug)).filter((e) => e.isDirectory() && /(final|preview)/i.test(e.name) && !/share|superseded/i.test(e.name))
        .map((e) => e.name).sort((a, b) => (/final/i.test(b) ? 1 : 0) - (/final/i.test(a) ? 1 : 0));
      for (const s of f.shorts.values()) {
        if (s.video) continue;
        for (const sub of subs) {
          const hit = dirs(path.join(SHM, slug, sub)).find((e) => new RegExp('^short-' + s.id + '-.*\\.mp4$', 'i').test(e.name));
          if (hit) { s.video = rel(path.join(SHM, slug, sub, hit.name)); s.file = /final/i.test(sub) ? 'FINAL RENDER · NO UPLOAD FOLDER' : 'PREVIEW ONLY'; break; }
        }
      }
    }

    const draftOf = new Map(); // no notepad yet: the film's METADATA.md holds the draft titles and tags
    for (const [key, { work: slug }] of slugOf) { const p = path.join(SHP, slug, 'METADATA.md'); if (fs.existsSync(p)) draftOf.set(key, rel(p)); }

    const mine = saved().items, out = [];
    for (const f of films.values()) {
      for (const s of [...f.shorts.values()].sort((a, b) => a.id - b.id)) {
        const key = f.key + '|' + s.id, t = mine[key] || {};
        const rs = s.regStatus || '';
        const regState = /(uploaded|published|completed)/i.test(rs) && !/not (yet )?(published|uploaded)/i.test(rs) ? 'published' : 'unpublished';
        out.push({ key, sid: s.sid || null, film: f.name, id: s.id, name: s.name || 'Short ' + s.id, title: s.title || '', order: s.order || null,
          file: s.file || 'NOT RENDERED', video: s.video || null, thumb: s.thumb || null, folder: s.folder || null, notepad: s.notepad || null, draft: !s.notepad && draftOf.has(f.key) ? draftOf.get(f.key) : null,
          state: t.state || regState, from: t.state ? 'tracker' : rs ? 'register' : 'default',
          date: t.date || '', time: t.time || '', url: t.url || '', note: t.note || '', register: rs, remarks: s.remarks || '' });
      }
    }
    return out;
  }

  function save(list) {
    const data = saved(), known = new Set(items().map((x) => x.key));
    for (const u of list) {
      if (!u || !known.has(u.key)) throw new Error('unknown Short: ' + (u && u.key));
      const cur = data.items[u.key] || {};
      for (const k of ['state', 'date', 'time', 'url', 'note']) if (k in u) cur[k] = String(u[k] ?? '').trim().slice(0, 500);
      if (cur.state && !['unpublished', 'scheduled', 'published'].includes(cur.state)) throw new Error('bad state');
      if (cur.date && !/^\d{4}-\d{2}-\d{2}$/.test(cur.date)) throw new Error('bad date');
      if (cur.time && !/^\d{2}:\d{2}$/.test(cur.time)) throw new Error('bad time');
      if (cur.url && !/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(cur.url)) throw new Error('the link must be a youtube.com or youtu.be address');
      if (cur.state === 'scheduled' && !cur.date) throw new Error('a scheduled Short needs a date');
      cur.updated = new Date().toISOString();
      data.items[u.key] = cur;
    }
    const tmp = FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 1));
    fs.renameSync(tmp, FILE);
  }

  return Object.assign(function handle(req, res) {
    if (req.url.startsWith('/api/notepad?')) { // the text file of one Short, chosen by key, never by path
      try {
        const key = new URL(req.url, 'http://x').searchParams.get('k'), x = items().find((i) => i.key === key), file = x && (x.notepad || x.draft);
        if (!file) { res.writeHead(404); return res.end('no notepad for this Short'); }
        res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }); return res.end(read(path.join(ROOT, file)));
      } catch (e) { res.writeHead(500); return res.end(e.message); }
    }
    const send = (code, obj) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };
    try {
      if (req.method === 'GET') return send(200, { items: items() });
      // writes: only from this dashboard page on this computer
      const host = req.headers.host || '', origin = req.headers.origin;
      if (req.method !== 'POST' || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) || (origin && origin !== 'http://' + host) || !/^application\/json/.test(req.headers['content-type'] || '')) return send(403, { error: 'refused' });
      let body = '';
      req.on('data', (c) => { body += c; if (body.length > 200000) req.destroy(); });
      req.on('end', () => { try { save(JSON.parse(body).items || []); send(200, { items: items() }); } catch (e) { send(400, { error: e.message }); } });
    } catch (e) { send(500, { error: e.message }); }
  }, { items });
}
