/* Publish Tracker tab. Loaded by index.html after its own script; uses esc, $, stat, fu, curView. */
let TRK = null, TRKSIG = '', TRKERR = '', TRKMSG = '';
let TF = 'all', TFILM = ''; // 19 Dec 2026: filters start at ALL on every load
const TSEL = new Set();
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const nice = (iso, t) => iso ? new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) + (t ? ' · ' + t : '') : '';
const isDue = (x) => x.state === 'scheduled' && new Date(x.date + 'T' + (x.time || '23:59')) < new Date();
const TVIEWS = [['all', 'COMBINED · ALL', () => true], ['open', 'NOT PUBLISHED', (x) => x.state !== 'published'], ['scheduled', 'SCHEDULED', (x) => x.state === 'scheduled'], ['published', 'PUBLISHED', (x) => x.state === 'published']];

async function loadTrk(force) {
  try {
    const r = await fetch('/api/tracker'); if (!r.ok) throw new Error('The running dashboard is an older version. Restart it to use the tracker.');
    TRK = (await r.json()).items; TRKERR = '';
  } catch (e) { TRKERR = e.message; }
  const sig = JSON.stringify([TRK, TRKERR, today()]);
  const typing = $('v-tracker').contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type !== 'checkbox';
  if (force || (sig !== TRKSIG && !typing)) { TRKSIG = sig; renderTracker(); }
}

async function saveTrk(items, msg) {
  try {
    const r = await fetch('/api/tracker', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'not saved');
    TRK = j.items; TRKMSG = '✔ ' + msg; TRKSIG = JSON.stringify([TRK, '', today()]);
  } catch (e) { TRKMSG = '✖ NOT SAVED: ' + e.message; }
  renderTracker();
}

const rowEl = (key) => [...document.querySelectorAll('#v-tracker tr[data-k]')].find((e) => e.dataset.k === key);
function rowSave(key, state) {
  const tr = rowEl(key), v = (n) => tr.querySelector('[name=' + n + ']').value, x = TRK.find((i) => i.key === key);
  const u = { key, state, date: v('date'), time: v('time'), url: v('url'), note: v('note') };
  if (state === 'scheduled' && !u.date) { TRKMSG = '✖ Pick a date first, then press SCHEDULE.'; return renderTracker(); }
  if (state === 'published' && !u.date) u.date = today();
  if (state === 'unpublished') { u.date = ''; u.time = ''; }
  saveTrk([u], x.film + ' · Short ' + x.id + ' → ' + state.toUpperCase());
}
function planSchedule() {
  const start = $('tstart').value, time = $('ttime').value, gap = +$('tgap').value || 1;
  const pick = TRK.filter((x) => TSEL.has(x.key) && x.state !== 'published');
  if (!pick.length) { TRKMSG = '✖ Tick the Shorts to schedule first.'; return renderTracker(); }
  if (!start) { TRKMSG = '✖ Pick a start date first.'; return renderTracker(); }
  pick.sort((a, b) => a.film.localeCompare(b.film) || (a.order || a.id) - (b.order || b.id));
  const items = pick.map((x, i) => ({ key: x.key, state: 'scheduled', date: addDays(start, i * gap), time }));
  TSEL.clear();
  saveTrk(items, items.length + ' Shorts planned, ' + nice(start) + ' to ' + nice(items[items.length - 1].date));
}
const copyT = (s, b) => navigator.clipboard && navigator.clipboard.writeText(s).then(() => { b.textContent = 'COPIED ✔'; });

function renderTracker() {
  const el = $('v-tracker'); if (!el || curView() !== 'tracker') return;
  if (!TRK) { el.innerHTML = '<div class="ptitle">Publish Tracker</div><div class="empty">' + esc(TRKERR || 'loading…') + '</div>'; return; }
  const films = [...new Set(TRK.map((x) => x.film))];
  if (TFILM && !films.includes(TFILM)) TFILM = '';
  const inFilm = TRK.filter((x) => !TFILM || x.film === TFILM), view = TVIEWS.find((v) => v[0] === TF) || TVIEWS[0], rank = { scheduled: 0, unpublished: 1, published: 2 };
  const list = inFilm.filter(view[2]).sort((a, b) => rank[a.state] - rank[b.state] || (a.date + a.time).localeCompare(b.date + b.time)); // still to do first
  const n = (f) => TRK.filter(f).length, next = TRK.filter((x) => x.state === 'scheduled' && !isDue(x)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const due = TRK.filter(isDue);
  const COL = { published: TH.c[0], scheduled: TH.c[1], unpublished: TH.c[2] };
  let h = '<div class="ptitle">Publish Tracker</div><div class="psub">Every Short in one list. Plan dates here, then upload and schedule in YouTube Studio with the same dates. This page only keeps the record; it does not upload or publish anything.</div>'
    + '<div class="sts six">' + stat('ALL SHORTS', TRK.length, TH.c[0], films.length + ' films') + stat('PUBLISHED', n((x) => x.state === 'published'), TH.c[0]) + stat('SCHEDULED', n((x) => x.state === 'scheduled'), TH.c[1], due.length ? due.length + ' past date: confirm' : '')
    + stat('NOT SCHEDULED', n((x) => x.state === 'unpublished'), TH.c[2]) + stat('READY TO UPLOAD', n((x) => x.state !== 'published' && x.file === 'READY TO UPLOAD'), TH.c[0], 'not published yet') + stat('NEXT UP', next.length ? esc(nice(next[0].date).replace(/,/g, '')) : '—', TH.c[1], next.length ? esc(next[0].film + ' · Short ' + next[0].id) : 'nothing planned') + '</div>';
  if (next.length || due.length) h += '<div class="sec">SCHEDULE</div><div class="panel wp">' + due.concat(next.slice(0, 10)).map((x) => '<div class="lg"><b style="color:' + (isDue(x) ? TH.c[3] : TH.c[1]) + '">' + esc(nice(x.date, x.time)) + '</b> · ' + esc(x.film) + ' · Short ' + x.id + ' · ' + esc(x.name) + (isDue(x) ? ' <span class="chp fill" style="--c:' + TH.c[3] + '">DATE PASSED · PRESS PUBLISHED IF IT IS LIVE</span>' : '') + '</div>').join('') + (next.length > 10 ? '<div class="lg">+ ' + (next.length - 10) + ' more</div>' : '') + '</div>';
  h += '<div class="sec">LIST</div><div class="flt">' + TVIEWS.map((v) => '<button class="chip ' + (v[0] === TF ? 'on' : '') + '" data-tf="' + v[0] + '">' + v[1] + ' <b>' + inFilm.filter(v[2]).length + '</b></button>').join('')
    + '<select id="tfilm" class="tin"><option value="">ALL FILMS</option>' + films.map((f) => '<option' + (f === TFILM ? ' selected' : '') + '>' + esc(f) + '</option>').join('') + '</select></div>';
  h += '<div class="panel wp"><div class="tplan"><b>PLAN A SCHEDULE</b> <span>tick Shorts, then</span> start <input type="date" id="tstart" class="tin" value="' + esc($('tstart')?.value || addDays(today(), 1)) + '"> time <input type="time" id="ttime" class="tin" value="' + esc($('ttime')?.value || '17:00') + '"> every <input type="number" id="tgap" class="tin" min="1" max="30" value="' + esc($('tgap')?.value || '1') + '" style="width:64px"> day(s) <button class="play" data-plan="1">SCHEDULE ' + TSEL.size + ' TICKED</button><button class="play" data-all="1">TICK ALL SHOWN</button><button class="play dim" data-none="1">CLEAR</button></div>'
    + (TRKMSG ? '<div class="say">' + esc(TRKMSG) + '</div>' : '') + '</div>';
  h += '<div class="panel wp" style="overflow-x:auto"><table class="tbl"><tr><th></th><th></th><th>SHORT</th><th>STATUS</th><th>DATE · TIME</th><th>YOUTUBE LINK · NOTE</th><th>SET</th></tr>'
    + (list.length ? list.map((x) => '<tr data-k="' + esc(x.key) + '" data-reg="' + esc(x.sid || '') + '"><td>' + (x.state !== 'published' ? '<input type="checkbox" data-tick="1"' + (TSEL.has(x.key) ? ' checked' : '') + '>' : '') + '</td>'
      + '<td>' + (x.thumb ? '<img class="tth" loading="lazy" src="' + fu(x.thumb) + '" alt="">' : '') + '</td>'
      + '<td><b style="color:#fff">' + esc(x.film) + ' · ' + x.id + '. ' + esc(x.name) + '</b>' + (x.order ? ' <span class="chp">ORDER ' + x.order + '</span>' : '') + (x.title ? '<div class="tm">' + esc(x.title) + '</div>' : '')
      + '<div class="tm" style="color:' + (x.file === 'READY TO UPLOAD' ? TH.c[0] : TH.c[2]) + '">' + esc(x.file) + '</div>'
      + (x.video ? '<button class="play" data-play="' + esc(x.video) + '" data-t="' + esc(x.film + ' · ' + x.name) + '">▶ WATCH</button>' : '') + (x.notepad || x.draft ? '<a class="play np" target="_blank" rel="noopener" href="/api/notepad?k=' + encodeURIComponent(x.key) + '">' + (x.notepad ? '📄 NOTEPAD · TITLE, DESCRIPTION, TAGS' : '📄 DRAFT TEXT · WHOLE FILM') + '</a>' : '') + (x.title ? '<button class="play" data-copy="' + esc(x.title) + '">COPY TITLE</button>' : '') + (x.folder ? '<button class="play" data-copy="' + esc(x.folder) + '">COPY FOLDER</button>' : '') + '</td>'
      + '<td><span class="chp fill" style="--c:' + (isDue(x) ? TH.c[3] : COL[x.state]) + '">' + (isDue(x) ? 'DUE · CONFIRM' : x.state === 'unpublished' ? 'NOT PUBLISHED' : x.state.toUpperCase()) + '</span>' + (x.from === 'register' ? '<div class="tm">from your register</div>' : '') + '</td>'
      + '<td><input type="date" name="date" class="tin" value="' + esc(x.date) + '"><br><input type="time" name="time" class="tin" value="' + esc(x.time) + '"></td>'
      + '<td><input type="url" name="url" class="tin tw" placeholder="https://youtube.com/shorts/…" value="' + esc(x.url) + '"><br><input type="text" name="note" class="tin tw" placeholder="note" value="' + esc(x.note) + '"></td>'
      + '<td><button class="play" data-set="scheduled">SCHEDULE</button><br><button class="play" data-set="published">PUBLISHED</button><br><button class="play dim" data-set="unpublished">NOT PUBLISHED</button></td></tr>').join('') : '<tr><td colspan="7">NOTHING IN THIS VIEW</td></tr>') + '</table></div>';
  el.innerHTML = h;
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('#v-tracker [data-tf], #v-tracker [data-set], #v-tracker [data-copy], #v-tracker [data-plan], #v-tracker [data-all], #v-tracker [data-none]'); if (!t) return;
  if (t.dataset.tf) { TF = t.dataset.tf; localStorage.setItem('bm-tf', TF); TSEL.clear(); TRKMSG = ''; renderTracker(); }
  else if (t.dataset.set) rowSave(t.closest('tr').dataset.k, t.dataset.set);
  else if (t.dataset.copy) copyT(t.dataset.copy, t);
  else if (t.dataset.plan) planSchedule();
  else if (t.dataset.all) { document.querySelectorAll('#v-tracker tr[data-k]').forEach((tr) => { if (tr.querySelector('[data-tick]')) TSEL.add(tr.dataset.k); }); renderTracker(); }
  else { TSEL.clear(); renderTracker(); }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'tfilm') { TFILM = e.target.value; localStorage.setItem('bm-tfilm', TFILM); TSEL.clear(); e.target.blur(); renderTracker(); }
  else if (e.target.dataset.tick) { const k = e.target.closest('tr').dataset.k; e.target.checked ? TSEL.add(k) : TSEL.delete(k); const b = document.querySelector('#v-tracker [data-plan]'); if (b) b.textContent = 'SCHEDULE ' + TSEL.size + ' TICKED'; }
});
addEventListener('hashchange', () => { if (curView() === 'tracker') loadTrk(true); });
loadTrk(true); setInterval(loadTrk, 15000);
