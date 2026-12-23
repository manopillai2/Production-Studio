// Compares the YouTube channel with the register and the publish tracker.
// Writes (only when apply is true): Shorts that are PUBLIC on YouTube become "Uploaded" in the register and
// "published" in the tracker, and a rhyme whose full film is certainly on YouTube and public becomes "Completed"
// (user's standing command, 13 Dec 2026). Everything else is only reported.
import fs from 'node:fs';
import path from 'node:path';

const norm = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const DONE = /^(uploaded|completed|published)$/i;
const cells = (line) => line.split('|').map((c) => c.trim());
const read = (f, fallback) => { try { return fs.readFileSync(f, 'utf8'); } catch { return fallback; } };
const save = (f, text) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', text); fs.renameSync(f + '.tmp', f); };

export function reconcile(root, videos, readNotes, apply, packs = {}) {
  const REG = path.join(root, 'registry/RHYME-STATUS.md');
  const TRACK = path.join(root, 'registry/publish-tracker.json');
  const LINKS = path.join(root, 'logs/shorts-bunny-meadow/youtube-links.json');
  const SHM = path.join(root, 'storage/media/shorts');
  if (!videos.length) throw new Error('YouTube returned no videos; nothing was compared.');
  const before = fs.readFileSync(REG, 'utf8');
  const eol = before.includes('\r\n') ? '\r\n' : '\n';
  const lines = before.split(/\r?\n/);
  const links = JSON.parse(read(LINKS, '{}'));
  const tracker = JSON.parse(read(TRACK, '{"items":{}}')); // a damaged file must fail loudly
  tracker.items ||= {};
  const byId = new Map(videos.map((v) => [v.id, v]));

  // Shorts = the register's S rows, with their upload folders where they exist.
  const shorts = [];
  lines.forEach((line, i) => {
    const c = cells(line);
    const m = /^S\d+$/.test(c[1] || '') && c[2].match(/^(.*?):\s*Short\s+(\d+),?\s*(.*)$/i);
    if (m) shorts.push({ i, rhyme: m[1], n: +m[2], name: m[3], key: norm(m[1]) + '|' + +m[2], from: parseInt(c[3], 10), status: c[6] || '' });
  });
  const rhymeDir = new Map();
  // upload packages: shorts/final/<Rhyme>, shorts/preview/<Rhyme> (16 Dec 2026), old flat place last; a final wins over a preview
  for (const st of ['', 'preview', 'final']) { try { for (const e of fs.readdirSync(path.join(SHM, st), { withFileTypes: true })) if ((e.isDirectory() || e.isSymbolicLink()) && /[ A-Z]/.test(e.name)) rhymeDir.set(norm(e.name), st ? st + '/' + e.name : e.name); } catch {} }
  for (const s of shorts) {
    const rk = s.key.split('|')[0];
    // the folder may carry a shorter name than the register ("Twinkle Twinkle" for "Twinkle Twinkle Little Star")
    const dir = rhymeDir.get(rk) || [...rhymeDir].find(([k]) => k.length >= 8 && rk.startsWith(k))?.[1];
    if (!dir) continue;
    const sub = fs.readdirSync(path.join(SHM, dir)).find((e) => e.startsWith(`Short ${s.n} - `));
    if (!sub) continue;
    s.folder = `storage/media/shorts/${dir}/${sub}`;
    const notes = fs.readdirSync(path.join(root, s.folder)).find((f) => /upload details\.txt$/i.test(f));
    if (notes) s.title = readNotes(path.join(root, s.folder, notes)).title;
  }

  // Match each Short to a video: remembered link, then exact title, then a short video whose title starts with the Short's name.
  const used = new Set();
  const small = videos.filter((v) => v.seconds <= 90);
  const take = (s, v) => { s.video = v; used.add(v.id); links[s.key] = v.id; };
  for (const s of shorts) if (byId.has(links[s.key])) take(s, byId.get(links[s.key]));
  for (const test of [(s, v) => !!s.title && norm(v.title) === norm(s.title), (s, v) => norm(v.title).startsWith(norm(s.name))]) {
    for (const s of shorts) {
      if (s.video) continue;
      const hits = small.filter((v) => !used.has(v.id) && test(s, v));
      if (hits.length === 1) take(s, hits[0]);
    }
  }

  const issues = [], changes = [];
  const label = (s) => `${s.rhyme}, Short ${s.n} (${s.name})`;
  for (const s of shorts) {
    const pub = s.video?.privacy === 'public';
    const t = tracker.items[s.key] || {};
    if (s.video && !s.video.kids) issues.push(`${label(s)}: on YouTube but NOT marked Made for Kids.`);
    if (pub && !DONE.test(s.status)) {
      changes.push(`Register: ${label(s)} "${s.status}" -> "Uploaded"`);
      const c = lines[s.i].split('|');
      c[6] = ' Uploaded ';
      lines[s.i] = c.join('|');
      s.status = 'Uploaded';
    }
    if (pub && (t.state !== 'published' || !t.url)) {
      const when = new Date(s.video.publishedAt);
      tracker.items[s.key] = { ...t, state: 'published', url: 'https://youtube.com/shorts/' + s.video.id,
        date: when.toLocaleDateString('en-CA'), time: when.toTimeString().slice(0, 5), updated: new Date().toISOString() };
      changes.push(`Tracker: ${label(s)} -> published`);
    }
    if (!pub && DONE.test(s.status)) {
      issues.push(`${label(s)}: the register says "${s.status}", but ${s.video ? 'on YouTube it is ' + s.video.privacy.toUpperCase() : 'no matching video was found on the channel'}.`);
    } else if (!pub && s.video) {
      issues.push(`${label(s)}: on YouTube as ${s.video.privacy.toUpperCase()}${s.video.publishAt ? ', scheduled' : ''}; not public yet.`);
    }
    if (!pub && !DONE.test(s.status) && t.state === 'published') issues.push(`${label(s)}: the tracker says published, but it is not public on YouTube.`);
  }
  for (const v of small) if (!used.has(v.id)) issues.push(`On YouTube but matching no Short in the register: "${v.title}" (${v.privacy}).`);

  // Rhyme table: per-rhyme Shorts counts, and a full film for every completed rhyme.
  const long = videos.filter((v) => v.seconds > 90 && v.privacy === 'public').map((v) => norm(v.title));
  let completed = 0;
  lines.forEach((line, i) => {
    const c = cells(line);
    if (!/^\d+$/.test(c[1] || '') || c.length < 10) return;
    if (/^completed$/i.test(c[6])) {
      completed++;
      const words = c[2].replace(/\(.*?\)/g, '').split(/\s+/).map(norm).filter(Boolean);
      const need = words.length > 2 ? words.length - 1 : words.length;
      if (!long.some((t) => words.filter((w) => t.includes(w)).length >= need)) issues.push(`${c[2]}: marked Completed, but no public full film was found on the channel.`);
    }
    const mine = shorts.filter((s) => s.from === +c[1]);
    const up = mine.filter((s) => DONE.test(s.status)).length;
    const said = (re) => +(c[7].match(re)?.[1] || 0), going = mine.filter((s) => /in progress/i.test(s.status)).length, made = mine.length - up - going;
    if (mine.length && (up !== said(/(\d+)\s*uploaded/i) || made !== said(/(\d+)\s*created/i) || going !== said(/(\d+)\s*in progress/i))) {
      const text = [up && `${up} uploaded`, made && `${made} created, not published yet`, going && `${going} in progress`].filter(Boolean).join(', ');
      changes.push(`Register: ${c[2]} Shorts column "${c[7]}" -> "${text}"`);
      const p = lines[i].split('|');
      p[7] = ` ${text} `;
      lines[i] = p.join('|');
    }
  });

  // Full films: which rhyme is on the channel, and which still has to be uploaded.
  const words = (t) => String(t).toLowerCase().replace(/['’]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  // Compilations = the register's C rows, linked by the youtu.be address in the row; never matched to a single rhyme (22 Dec 2026).
  const comps = lines.map(cells).filter((c) => /^C\d+$/.test(c[1] || '')).map((c) => ({ name: c[2], version: c[3], status: c[5], video: byId.get(c[3].match(/youtu\.be\/([\w-]{11})/)?.[1]) }));
  const compIds = new Set(comps.map((c) => c.video?.id).filter(Boolean));
  const bigger = videos.filter((v) => v.seconds > 90 && !/collection/i.test(v.title) && !compIds.has(v.id));
  const films = [];
  const uploads = JSON.parse(read(path.join(root, 'logs/shorts-bunny-meadow/youtube-uploads.json'), '{}'));
  for (const [i, line] of lines.entries()) {
    const c = cells(line);
    if (!/^\d+$/.test(c[1] || '') || c.length < 10) continue;
    const key = Object.keys(packs).find((k) => packs[k].rhyme === c[2]);
    const want = [...new Set(words(c[2].replace(/\(.*?\)/g, '')))];
    const need = want.length > 3 ? want.length - 1 : want.length;
    const sure = byId.get(links['film|' + c[1]]) || (key && byId.get(uploads[key]?.id)) || (key && bigger.find((x) => norm(x.title) === norm(packs[key].title)));
    const v = sure || bigger.find((x) => { if (films.some((f) => f.videoId === x.id)) return false; const has = words(x.title.replace(/bunny meadow/ig, '')); return want.filter((w) => has.includes(w)).length >= need; });
    if (sure) links['film|' + c[1]] = sure.id;
    films.push({ title: c[2], status: c[6], key: key || null, videoId: v?.id || null, privacy: v?.privacy || null,
      file: key ? path.basename(packs[key].video) : null, mb: key ? packs[key].mb : null, heading: key ? packs[key].title : null });
    if (v && v.privacy !== 'public') issues.push(`${c[2]}: the full film is on YouTube as ${v.privacy.toUpperCase()}; not public yet.`);
    else if (v && !/^completed$/i.test(c[6])) {
      if (sure) {
        changes.push(`Register: ${c[2]} "${c[6] || 'blank'}" -> "Completed" (full film is public on YouTube)`);
        const p = lines[i].split('|');
        p[6] = ' Completed ';
        lines[i] = p.join('|');
        films[films.length - 1].status = 'Completed';
      } else issues.push(`${c[2]}: a public video on YouTube looks like this film ("${v.title}"), but I am not certain. Mark it Completed yourself if it is.`);
    }
  }

  // The total line under the rhyme table.
  const total = shorts.filter((s) => DONE.test(s.status)).length;
  const at = lines.findIndex((l) => l.startsWith('**YouTube Shorts uploaded:'));
  completed = lines.map(cells).filter((c) => /^\d+$/.test(c[1] || '') && c.length >= 10 && /^completed$/i.test(c[6])).length;
  if (at >= 0 && (+lines[at].match(/uploaded:\s*(\d+)/)?.[1] !== total || +lines[at].match(/of (\d+) completed/)?.[1] !== completed)) {
    const per = new Map();
    for (const s of shorts) if (DONE.test(s.status)) per.set(s.rhyme, (per.get(s.rhyme) || 0) + 1);
    lines[at] = `**YouTube Shorts uploaded: ${total}** (${[...per].map(([r, n]) => r + ' ' + n).join(', ')}). Completed with Shorts: ${per.size} of ${completed} completed rhymes. (Counted from the rows below; kept current by the dashboard from YouTube.)`;
    changes.push(`Register: total Shorts uploaded -> ${total}`);
  }

  if (apply) {
    const after = lines.join(eol);
    if (after !== before) {
      save(path.join(root, 'logs/register-backups', `RHYME-STATUS-${new Date().toISOString().replace(/[:.]/g, '-')}.md`), before);
      save(REG, after);
    }
    if (changes.some((c) => c.startsWith('Tracker'))) save(TRACK, JSON.stringify(tracker, null, 1));
    save(LINKS, JSON.stringify(links, null, 1));
    if (changes.length) fs.appendFileSync(path.join(root, 'logs/shorts-bunny-meadow/youtube-register-changes.log'), changes.map((c) => `${new Date().toLocaleString('en-GB')} · ${c}\n`).join(''));
  }
  const onChannel = {};
  for (const s of shorts) if (s.video && s.folder) onChannel[s.folder] = s.video.id;
  for (const f of films) if (f.videoId && f.key) onChannel[f.key] = f.videoId;
  // Side by side for the Compare page: register on the left, YouTube on the right.
  const studio = (i) => cells(lines[i]);
  const yt = (v) => v && { id: v.id, title: v.title, privacy: v.privacy, kids: v.kids, seconds: v.seconds, date: new Date(v.publishedAt).toLocaleDateString('en-CA') };
  const compare = { videos: [], shorts: [] };
  const taken = new Set();
  for (const line of lines) {
    const c = cells(line);
    if (!/^\d+$/.test(c[1] || '') || c.length < 10) continue;
    const f = films.find((x) => x.title === c[2]);
    if (f?.videoId) taken.add(f.videoId);
    compare.videos.push({ studio: { name: c[2], episode: c[3], version: c[4], status: c[6] }, youtube: yt(byId.get(f?.videoId)) || null });
  }
  for (const c of comps) {
    if (c.video) taken.add(c.video.id);
    compare.videos.push({ studio: { name: c.name, version: c.version, status: c.status }, youtube: yt(c.video) || null });
  }
  for (const s of shorts) {
    const c = studio(s.i);
    if (s.video) taken.add(s.video.id);
    compare.shorts.push({ studio: { name: s.rhyme + ' · Short ' + s.n, sub: s.name, version: c[4], status: c[6] }, youtube: yt(s.video) || null });
  }
  for (const v of videos) if (!taken.has(v.id)) compare[v.seconds > 90 ? 'videos' : 'shorts'].push({ studio: null, youtube: yt(v) });

  return { compare, issues, changes, onChannel, films, matched: used.size, videos: videos.length, total };
}
