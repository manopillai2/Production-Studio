// The check bar on every page: server self-check (/api/check) plus what is really drawn on the open tab.
let CHK = null, CHKERR = '';
const TABIDS = { rhymes: ['Rhymes', () => FILT === 'all'], shorts: ['Shorts', () => SHF === 'all' && SHS === 'all'], compilations: ['Compilations', () => true], stories: ['Tamil Stories', () => true], tracker: ['Publish Tracker', () => TF === 'all' && !TFILM] };
function drawnProblems() {
  const v = curView(), t = TABIDS[v]; if (!CHK || !t || !t[1]()) return [];
  const got = [...document.querySelectorAll('#v-' + v + ' [data-reg]')].map((e) => e.dataset.reg).filter(Boolean); if (!got.length && !WS) return [];
  const miss = CHK.expected[v === 'tracker' ? 'shorts' : v].filter((i) => !got.includes(i));
  return miss.length ? [{ area: t[0], text: 'Not drawn on this page: ' + miss.join(', ') }] : [];
}
function paintCheck() {
  const el = $('chk'); if (!el) return;
  const list = (CHKERR ? [{ area: 'Dashboard', text: CHKERR }] : []).concat(LOADERR ? [{ area: 'Dashboard', text: LOADERR }] : [], CHK ? CHK.problems : [], drawnProblems());
  const c = CHK && CHK.counts, sum = c ? c.rhymes + ' rhymes · ' + c.shorts + ' Shorts · ' + c.compilations + ' compilations · ' + c.stories + ' Tamil stories' : '';
  const html = !CHK && !CHKERR ? 'Checking the dashboard…'
    : list.length ? '<b style="color:#ff5d6c">⚠ DASHBOARD CHECK · ' + list.length + ' PROBLEM' + (list.length > 1 ? 'S' : '') + '</b>' + list.map((p) => '<div class="lg"><b>' + esc(p.area) + '</b> · ' + esc(p.text) + '</div>').join('')
    : '<b style="color:#3ddc97">✔ DASHBOARD CHECK PASSED</b> · everything in the register is shown: ' + sum;
  const full = html + (CHK ? '<div class="lg">register compared with every tab and the files on disk · ' + new Date(CHK.at).toLocaleTimeString() + '</div>' : '');
  if (el.dataset.h !== full) { el.dataset.h = full; el.innerHTML = full; }
}
async function loadCheck() {
  try { const r = await fetch('/api/check'); if (!r.ok) throw new Error((await r.text()).slice(0, 200)); CHK = await r.json(); CHKERR = ''; }
  catch (e) { CHKERR = 'The check could not run, so do not rely on these numbers: ' + e.message; }
  paintCheck();
}
addEventListener('hashchange', () => setTimeout(paintCheck, 300));
loadCheck(); setInterval(loadCheck, 15000); setInterval(paintCheck, 3000);
