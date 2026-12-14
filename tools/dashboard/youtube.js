// Fills the <div class="yt" data-f="upload folder"> slots on the Shorts page.
(() => {
  let st = null;
  const set = (el, html) => { if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; } };
  const btn = 'class="chip on" style="cursor:pointer;margin-top:8px"';
  // Contradictions between YouTube and the register, shown above every dashboard page.
  function issuesBox() {
    let box = document.getElementById('ytissues');
    if (!box) {
      box = document.createElement('div');
      box.id = 'ytissues';
      box.className = 'panel';
      document.querySelector('nav.nav').after(box);
      box.addEventListener('click', (e) => { if (e.target.closest('#ytnow')) { e.preventDefault(); refresh(true); } });
    }
    if (!st || !st.connected) return set(box, '');
    const n = (st.issues || []).length;
    const when = st.checkedAt ? ' · checked ' + new Date(st.checkedAt).toLocaleTimeString() : '';
    set(box, (st.error ? '<b>⚠ YouTube check failed:</b> ' + esc(st.error)
      : n ? '<b style="color:#ffb020">⚠ ' + n + ' CONTRADICTION' + (n > 1 ? 'S' : '') + ' · YOUTUBE vs REGISTER</b>' + st.issues.map((i) => '<div class="lg">' + esc(i) + '</div>').join('')
      : '<b>✔ YouTube and the register agree</b>') + '<div class="lg">' + when + ' · <a href="#" id="ytnow">check now</a></div>'
      + ((st.updates || []).length ? '<details><summary>UPDATED FROM YOUTUBE · last ' + st.updates.length + '</summary>' + st.updates.map((u) => '<div class="lg">' + esc(u) + '</div>').join('') + '</details>' : ''));
  }
  // Full films, at the top of the Rhymes page.
  function filmsBox() {
    const view = document.getElementById('v-rhymes');
    if (!view) return;
    let box = document.getElementById('ytfilms');
    if (!box) { box = document.createElement('div'); box.id = 'ytfilms'; box.className = 'panel'; view.prepend(box); }
    if (!st || !st.connected || !st.films.length) return set(box, '');
    set(box, '<details open><summary><b>FULL FILMS · YOUTUBE</b></summary>' + st.films.map((f) => '<div class="lg" style="margin-top:8px"><b>' + esc(f.title) + '</b>'
      + (f.status ? ' · ' + esc(f.status) : ' · not marked Completed')
      + (f.videoId ? ' · ✔ on YouTube' + (f.privacy === 'public' ? '' : ' (' + esc(f.privacy) + ')') + ' · <a target="_blank" rel="noreferrer" href="https://studio.youtube.com/video/' + esc(f.videoId) + '/edit">open ↗</a>'
        : f.key ? '<br>' + esc(f.file) + ' · ' + f.mb + ' MB<br>' + esc(f.heading) + '<div class="yt" data-f="' + esc(f.key) + '"></div>'
        : ' · not on YouTube · no final video with publishing notes yet') + '</div>').join('') + '</details>');
  }
  function paint() {
    issuesBox();
    filmsBox();
    const bar = document.getElementById('ytbar');
    if (bar) {
      set(bar, !st ? 'YouTube: restart the dashboard to turn on publishing.'
        : !st.configured ? 'YouTube: key file missing.'
        : st.connected ? 'YouTube connected' + (st.channel ? ': <b>' + esc(st.channel) + '</b>' : '') + (st.error ? ' · ' + esc(st.error) : '') + ' · <a href="/api/youtube/connect">reconnect</a>'
        : '<a href="/api/youtube/connect">Connect YouTube ↗</a>');
    }
    document.querySelectorAll('.yt').forEach((el) => {
      if (!st || !st.connected) return set(el, '');
      const m = el.dataset.f.match(/([^/]+)\/Short (\d+) - [^/]*$/);
      if (m && st.published.includes(m[1].toLowerCase().replace(/[^a-z0-9]/g, '') + '|' + Number(m[2]))) return set(el, '');
      const up = st.uploads[el.dataset.f], job = st.jobs[el.dataset.f];
      if (!st.onChannel) return set(el, '<div class="lg">Cannot check YouTube, so uploading is off.</div>');
      if (!up && st.onChannel[el.dataset.f]) return set(el, '<div class="lg">Already on YouTube · <a target="_blank" rel="noreferrer" href="https://studio.youtube.com/video/' + esc(st.onChannel[el.dataset.f]) + '/edit">open ↗</a></div>');
      if (up) return set(el, '<div class="lg">' + 'Uploaded as PRIVATE' + ' · <a target="_blank" rel="noreferrer" href="https://studio.youtube.com/video/' + esc(up.id) + '/edit">open in YouTube Studio ↗</a>' + (up.note ? '<br>' + esc(up.note) : '') + '</div>');
      if (job && job.state === 'uploading') return set(el, '<div class="lg">' + esc(job.message) + '</div>');
      set(el, '<button ' + btn + '>UPLOAD TO YOUTUBE (PRIVATE)</button>' + (job && job.state === 'failed' ? '<div class="lg">Upload failed: ' + esc(job.message) + '</div>' : ''));
    });
  }
  async function refresh(fresh) {
    try { const r = await fetch('/api/youtube/status' + (fresh === true ? '?fresh=1' : '')); st = r.ok ? await r.json() : null; } catch { st = null; }
    paint();
  }
  // Confirmation box with a hidden password field. Resolves to the password, or null on cancel.
  function askPassword(folder) {
    return new Promise((done) => {
      const d = document.createElement('dialog');
      d.style.cssText = 'max-width:460px;padding:22px;border-radius:12px;font:15px system-ui';
      d.innerHTML = '<form method="dialog"><p><b>Upload to YouTube as PRIVATE, marked Made for Kids?</b></p><p>Until Google has audited this app, YouTube may LOCK this video as private. You would then have to upload it again by hand.</p><p>' + esc(folder) + '</p>'
        + '<p>Publish password <input type="password" autocomplete="off" required></p><p><button value="ok">Upload</button> <button value="" formnovalidate>Cancel</button></p></form>';
      d.addEventListener('close', () => { done(d.returnValue === 'ok' ? d.querySelector('input').value : null); d.remove(); });
      document.body.appendChild(d);
      d.showModal();
    });
  }
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('.yt button');
    if (!b) return;
    const folder = b.parentElement.dataset.f;
    const password = await askPassword(folder);
    if (password === null) return;
    b.disabled = true;
    const r = await fetch('/api/youtube/publish?folder=' + encodeURIComponent(folder), { method: 'POST', headers: { 'x-bm': '1', 'x-bm-password': encodeURIComponent(password) } });
    if (!r.ok) alert((await r.json()).error);
    refresh();
  });
  new MutationObserver(paint).observe(document.getElementById('v-shorts'), { childList: true });
  refresh();
  setInterval(refresh, 4000);
})();
