// End-to-end test of the studio standards on a COPY of storage, over HTTP, on port 5190.
// Usage (from the repo root): node tools/testing/standards.mjs . <empty-work-folder>   (PROJECT=<id> to choose; needs a finished export)
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

const [repo, work] = process.argv.slice(2).map((p) => path.resolve(p));
if (!work || path.resolve(work).startsWith(path.join(repo, 'storage'))) throw new Error('Give a work folder outside storage: it is deleted and recreated.');
if (fs.existsSync(work) && fs.readdirSync(work).length && !fs.existsSync(path.join(work, 'storage', 'studio.sqlite'))) throw new Error('The work folder is not empty and is not an earlier test folder.');
const store = path.join(work, 'storage');
const PROJECT = Number(process.env.PROJECT || 16);
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(path.join(store, 'media'), { recursive: true });

// copy the database consistently, and the media except old exports (keep one finished video of the test project)
const real = new DatabaseSync(path.join(repo, 'storage', 'studio.sqlite'), { readOnly: true });
real.exec(`VACUUM INTO '${path.join(store, 'studio.sqlite').replace(/'/g, "''")}'`);
const jobs = real.prepare(`SELECT * FROM jobs WHERE type='render' AND status='done' AND episode_id=? ORDER BY id DESC`).all(PROJECT);
real.close();
const mediaSrc = path.join(repo, 'storage', 'media');
fs.cpSync(mediaSrc, path.join(store, 'media'), { recursive: true, filter: (s) => !s.startsWith(path.join(mediaSrc, 'exports')) });
const video = jobs.map((j) => ({ j, rel: JSON.parse(j.output).mp4.replace('/media/', '') })).find((x) => fs.existsSync(path.join(mediaSrc, x.rel)));
if (!video) throw new Error('No finished video on disk for the test project.');
fs.mkdirSync(path.dirname(path.join(store, 'media', video.rel)), { recursive: true });
fs.copyFileSync(path.join(mediaSrc, video.rel), path.join(store, 'media', video.rel));

let server; let passed = 0; let failed = 0;
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ` — ${extra}` : ''}`); };
const base = 'http://127.0.0.1:5190';
async function call(method, url, body) {
  const r = await fetch(base + url, { method, headers: body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let data; try { data = JSON.parse(t); } catch { data = t; }
  return { status: r.status, data };
}
const get = async (u) => (await call('GET', u)).data;
const post = (u, b = {}) => call('POST', u, b);
const put = (u, b = {}) => call('PUT', u, b);

try {
  server = spawn(process.execPath, ['src/index.js'], { cwd: path.join(repo, 'server'), env: { ...process.env, STORAGE_DIR: store, PORT: '5190', SKIP_SAMPLE: '1', ENABLE_PAID_GENERATION: 'false', ANTHROPIC_API_KEY: '', MESHY_API_KEY: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; server.stdout.on('data', (d) => { log += d; }); server.stderr.on('data', (d) => { log += d; });
  for (let i = 0; ; i++) { try { await fetch(`${base}/api/health`); break; } catch { if (i > 60) throw new Error(`Server did not start:\n${log}`); await new Promise((r) => setTimeout(r, 500)); } }
  const S = '/api/standards'; const P = `${S}/projects/${PROJECT}`;

  check('existing API still works', (await get('/api/episodes')).length > 5);
  check('scene API still works', (await get(`/api/episodes/${PROJECT}/scene`)).shots.length > 0);
  const lib = await get(`${S}/libraries`);
  check('12 direction styles', lib.directions.length === 12);
  check('camera library', lib.cameras.length >= 19, `${lib.cameras.length} techniques`);
  check('signature starts as a proposal', lib.signature.status === 'proposed');

  check('brief saved', (await put(`${P}/brief`, { ageGroup: '2-4', objective: 'Opposites: up and down' })).status === 200);
  check('unknown age refused', (await put(`${P}/brief`, { ageGroup: '9-12' })).status === 400);
  const rec = (await post(`${P}/direction/recommend`)).data;
  check('direction recommendation explains itself', rec.recommended.length > 0 && rec.recommended[0].why.length > 10);
  await put(`${P}/direction`, { primary: 'musical', secondary: ['minimalist'] });
  const dir = (await put(`${P}/direction`, { primary: 'cinematic', secondary: ['character'], approve: true })).data;
  check('direction approved with history', dir.status === 'approved' && (await get(P)).directionHistory.length === 1);

  const before = await get(P);
  const shot = before.shots[0];
  const cam = await post(`${P}/shots/${shot.id}/camera`, { technique: 'low-angle' });
  check('camera technique applied to a shot', cam.status === 200 && cam.data.camera.height === -0.7);
  check('manual-only technique refused', (await post(`${P}/shots/${shot.id}/camera`, { technique: 'pov' })).status === 400);

  const scan = (await post(`${S}/assets/scan`)).data;
  check('library scan', scan.total > 50, `${scan.total} files`);
  check('rescan adds nothing', (await post(`${S}/assets/scan`)).data.added === 0);
  const list = await get(`${S}/assets?project_id=${PROJECT}`);
  check('assets have ids and are incomplete by default', list.length > 0 && list.every((a) => a.uid) && list.some((a) => a.evidence === 'incomplete'), `${list.length} project files`);
  const meshy = list.find((a) => a.provider === 'Meshy');
  check('Meshy provenance picked up', !!meshy);
  const notices = await get(`${P}/notices`);
  check('project warns about missing licensing data', notices.licensing.missing > 0 && notices.licensing.names.length > 0, `${notices.licensing.missing}/${notices.licensing.total}`);
  check('chosen direction stops the question', notices.direction.chosen === true);
  check('the warning’s link lists exactly the counted files', (await get(`${S}/assets?project_id=${PROJECT}`)).length === notices.licensing.missing);
  const other = (await get('/api/episodes')).find((e) => e.id !== PROJECT).id;
  const o = await get(`${S}/projects/${other}/notices`);
  check('another project is asked, with Cinematic as the default', o.direction.chosen === false && o.direction.fallback === 'cinematic');
  const all = await get(`${S}/licensing`);
  check('projects list gets licensing status for every project', Object.keys(all).length === (await get('/api/episodes')).length);
  const ev = (await put(`${S}/evidence/${meshy.sha256}`, { fields: { plan: 'Pro', terms: 't', commercial_use: 'yes', rights: 'non-exclusive' }, review: 'approved' })).data;
  check('missing proof stays incomplete', ev.status === 'incomplete', ev.missing.join(', '));
  const fd = new FormData(); fd.append('files', new Blob(['invoice']), '../../evil name.txt'); fd.append('label', 'invoice');
  const up = await call('POST', `${S}/evidence/${meshy.sha256}/files`, fd);
  check('evidence upload keeps a safe name', up.status === 200 && !up.data.files[0].name.includes('..') && !up.data.files[0].name.includes('/'));
  let leaked = false;
  for (const u of [`/media/../evidence/${meshy.sha256.slice(0, 16)}/`, `/media/%2e%2e/evidence/${meshy.sha256.slice(0, 16)}/`, '/media/%2e%2e%2fgovernance.sqlite', '/media/..%5cgovernance.sqlite']) {
    const body = await (await fetch(base + u + (u.includes('governance') ? '' : up.data.files[0].name))).text();
    if (body === 'invoice' || body.startsWith('SQLite format')) leaked = true;
  }
  check('evidence and governance database cannot be fetched through /media', !leaked);
  const trav = await fetch(`${base}/api/standards/evidence/%2e%2e/files/governance.sqlite`);
  check('evidence route cannot reach other storage files', trav.status === 404, String(trav.status));
  check('Character Bible lists characters', (await get(`${S}/bible/character`)).length > 0);

  const refDir = path.join(store, 'screening-references', 'lyrics'); fs.mkdirSync(refDir, { recursive: true });
  const sceneLines = (await get(`/api/episodes/${PROJECT}/scene`)).lines.map((l) => l.text);
  fs.writeFileSync(path.join(refDir, 'planted.txt'), sceneLines.slice(0, 6).join('\n'));
  let t = Date.now();
  const scr = (await post(`${P}/screening`, { video_job_id: video.j.id })).data;
  check('screening finds the planted lyric match', scr.status === 'Potential match detected' && scr.lyrics.matches.some((m) => m.source.includes('planted')), `${((Date.now() - t) / 1000).toFixed(0)} s`);
  check('audio and frames extracted', scr.video?.framesExtracted > 3 && fs.existsSync(path.join(scr.video.folder, 'final-audio.mp3')), `${scr.video?.framesExtracted} frames`);
  check('report never claims clearance', (await get(`${P}/screening/report`)).includes('not a legal copyright clearance'));
  const scr2 = (await post(`${P}/screening`, { video_job_id: video.j.id })).data;
  check('unchanged assets reuse results', scr2.reusedResults === scr2.assetsScreened && scr2.assetsScreened > 0);
  check('review needs a name', (await post(`${P}/screening/review`, { decision: 'Approved for intended use after review' })).status === 400);
  await post(`${P}/screening/review`, { reviewer: 'Tester', notes: 'test data only', decision: 'Approved for intended use after review' });

  t = Date.now();
  const qc = (await post(`${P}/qc/run`, { video_job_id: video.j.id })).data;
  const item = (id) => qc.items.find((i) => i.id === id);
  check('quality checks run', qc.items.length > 30, `${((Date.now() - t) / 1000).toFixed(0)} s`);
  for (const id of ['render', 'loudness', 'av-sync', 'flashing', 'overlap', 'pace', 'ending', 'licences']) console.log(`     ${id}: ${item(id).status} — ${item(id).detail}`);
  check('video was measured', item('render').status !== 'not_validated' && item('loudness').status !== 'not_validated');
  check('human checks are not auto-passed', item('movement').status === 'manual_required' && item('clipping').status === 'manual_required');
  const approval = { video_job_id: video.j.id, approver: 'Tester', confirm: true };
  check('approval needs confirmation', (await post(`${P}/final-approval`, { ...approval, confirm: false })).status === 400);
  const blocked = await post(`${P}/final-approval`, approval);
  check('approval blocked while checks are open', blocked.status === 409, String(blocked.data.error).slice(0, 90));
  check('nothing archived while blocked', (await get(`${S}/snapshots`)).length === 0);

  const open = qc.gate.blocking.filter((b) => b.id !== 'licences');
  check('passing a failed check needs a reason', open.filter((b) => b.status === 'failed').length === 0 || (await post(`${P}/qc/record`, { by: 'Tester', items: [{ id: open.find((b) => b.status === 'failed').id, status: 'manual_pass' }] })).status === 400);
  const qc2 = (await post(`${P}/qc/record`, { by: 'Tester', items: open.map((b) => ({ id: b.id, status: 'manual_pass', note: 'TEST ONLY on a storage copy' })) })).data;
  check('only licensing remains', qc2.gate.blocking.every((b) => b.id === 'licences'), qc2.gate.blocking.map((b) => b.id).join(','));
  const done = await post(`${P}/final-approval`, { ...approval, escalations: [{ id: 'licences', reason: 'TEST ONLY: evidence still being collected' }] });
  const a = done.data;
  check('approved and archived', done.status === 200 && a.archive_status === 'archived', a.archive_error || a.snapshot_id || JSON.stringify(a).slice(0, 200));
  const again = await post(`${P}/final-approval`, { ...approval, escalations: [{ id: 'licences', reason: 'TEST ONLY: evidence still being collected' }] });
  check('repeating approval does not duplicate the snapshot', again.data.snapshot_id === a.snapshot_id && (await get(`${S}/snapshots`)).length === 1);

  const root = path.join(store, 'archive');
  const man = JSON.parse(fs.readFileSync(path.join(root, 'snapshots', a.snapshot_id, 'manifest.json'), 'utf8'));
  console.log(`     snapshot: ${man.file_count} files, ${(man.total_bytes / 1e6).toFixed(0)} MB, ${man.unresolved_dependencies.length} unresolved`);
  const has = (re) => man.files.some((f) => re.test(f.path));
  check('snapshot holds video, models, song, source, data and evidence', has(/^media\/exports\//) && has(/\.glb$/) && has(/\.(wav|mp3)$/) && has(/source\/client\/src\/engine\/SceneEngine\.js/) && has(/data\/database\.json/) && has(/^evidence\//));
  check('no secrets in the snapshot', !man.files.some((f) => /secrets|governance\.sqlite/.test(f.path)));
  check('protection is not called immutable', man.protection.immutable === false);
  check('verification passes', (await post(`${S}/snapshots/${a.snapshot_id}/verify`)).data.ok === true);

  // change a working asset: the archive must not change
  const model = man.used_assets.find((x) => x.model).model.replace('media/', '');
  const entry = man.files.find((f) => f.path === `media/${model}`);
  const obj = path.join(root, 'objects', entry.sha256.slice(0, 2), entry.sha256);
  fs.chmodSync(path.join(store, 'media', model), 0o644); fs.appendFileSync(path.join(store, 'media', model), 'x');
  check('editing the working asset leaves the archive intact', (await post(`${S}/snapshots/${a.snapshot_id}/verify`)).data.ok === true);
  const rescan = (await post(`${S}/assets/scan`)).data;
  check('changed approved file is reported as a new version', rescan.changed.some((c) => c.rel === model));
  let denied = false; try { fs.appendFileSync(obj, 'x'); } catch { denied = true; }
  check('archived object is read-only', denied);

  await put(`${S}/config`, { patch: { archive: { restoreRoot: path.join(work, 'restores') }, backup: { destinations: [path.join(work, 'backup')] } }, why: 'test' });
  const restore = (await post(`${S}/snapshots/${a.snapshot_id}/restore`)).data;
  check('restore is complete and verified', restore.ok === true, `${restore.files_restored}/${restore.files_expected} ${restore.problems?.slice(0, 2).join(';') || ''}`);
  const rdb = new DatabaseSync(path.join(restore.restored_to, 'storage', 'studio.sqlite'), { readOnly: true });
  check('restored database holds the project and its shots', rdb.prepare('SELECT COUNT(*) n FROM scene_shots').get().n === before.shots.length && rdb.prepare('SELECT COUNT(*) n FROM episodes').get().n === 1);
  rdb.close();
  // the restored copy opens in the studio
  const r2 = spawn(process.execPath, [path.join(repo, 'server', 'src', 'index.js')], { cwd: path.join(repo, 'server'), env: { ...process.env, STORAGE_DIR: path.join(restore.restored_to, 'storage'), PORT: '5191', SKIP_SAMPLE: '1' }, stdio: 'ignore' });
  let sc = null; for (let i = 0; i < 40 && !sc; i++) { await new Promise((r) => setTimeout(r, 500)); try { sc = await (await fetch(`http://127.0.0.1:5191/api/episodes/${PROJECT}/scene`)).json(); } catch { /* starting */ } }
  check('restored project opens', sc?.shots?.length === before.shots.length && sc.assets.length > 0);
  r2.kill();

  const bk = (await post(`${S}/backups/run`)).data;
  check('backup runs and verifies', bk.ok === true, bk.results?.map((x) => x.error || `${x.copied} files`).join(';'));
  check('second backup is incremental', (await post(`${S}/backups/run`)).data.results[0].copied === 0);
  check('restore test of the backup passes', (await post(`${S}/backups/test`)).data.ok === true);
  check('same-drive backup is warned', (await get(`${S}/backups`)).warnings.some((w) => /same drive/.test(w)));
  const bobj = path.join(work, 'backup', 'archive', 'objects', entry.sha256.slice(0, 2), entry.sha256);
  fs.chmodSync(bobj, 0o644); fs.appendFileSync(bobj, 'x');
  check('damaged backup is detected', (await post(`${S}/backups/test`)).data.ok === false);
  fs.chmodSync(obj, 0o644); fs.appendFileSync(obj, 'x');
  check('tampered archive is detected', (await post(`${S}/snapshots/${a.snapshot_id}/verify`)).data.ok === false);
  check('failed verification is raised in the overview', (await get(`${S}/overview`)).alerts.some((x) => /FAILED verification/.test(x)));

  // archival failure must not look like success: a second video, with a used model missing at archive time
  const rel2 = video.rel.replace(/.mp4$/, '-take2.mp4');
  fs.copyFileSync(path.join(store, 'media', video.rel), path.join(store, 'media', rel2)); fs.chmodSync(path.join(store, 'media', rel2), 0o644); fs.appendFileSync(path.join(store, 'media', rel2), 'take2');
  const wdb = new DatabaseSync(path.join(store, 'studio.sqlite'));
  const job2 = Number(wdb.prepare(`INSERT INTO jobs(type,episode_id,status,params,output) VALUES('render',?,'done',?,?)`).run(PROJECT, video.j.params, JSON.stringify({ mp4: '/media/' + rel2 })).lastInsertRowid); wdb.close();
  await post(`${P}/screening`, { video_job_id: job2 });
  const q = (await post(`${P}/qc/run`, { video_job_id: job2 })).data;
  check('manual results do not carry to a new video', q.items.find((i) => i.id === 'movement').status === 'manual_required');
  await post(`${P}/screening/review`, { reviewer: 'Tester', notes: 'test', decision: 'Approved for intended use after review' });
  await post(`${P}/qc/record`, { by: 'Tester', items: q.gate.blocking.filter((x) => x.id !== 'licences').map((x) => ({ id: x.id, status: 'manual_pass', note: 'TEST ONLY' })) });
  const usedModel = path.join(store, 'media', model); fs.renameSync(usedModel, `${usedModel}.gone`);
  const esc = { video_job_id: job2, approver: 'Tester', confirm: true, escalations: [{ id: 'licences', reason: 'TEST ONLY: evidence still being collected' }] };
  const bad = (await post(`${P}/final-approval`, esc)).data;
  check('missing file makes archiving fail, not succeed', bad.archive_status === 'failed' && /missing/i.test(bad.archive_error), bad.archive_error || bad.error);
  check('creative approval stays separate from archive status', bad.creative_status === 'approved' && (await get(`${S}/snapshots`)).length === 1);
  check('failed archive is raised in the overview', (await get(`${S}/overview`)).alerts.some((x) => /NOT archived/.test(x)));
  fs.renameSync(`${usedModel}.gone`, usedModel);
  const fixed = (await post(`${S}/approvals/${bad.id}/retry-archive`)).data;
  check('retry after a damaged archive object', fixed.archive_status === 'failed' ? /damaged/.test(fixed.archive_error) : fixed.archive_status === 'archived', fixed.archive_status + ' ' + (fixed.archive_error || ''));
  await put(`${S}/config`, { patch: { archive: { root: path.join(work, 'archive2') } }, why: 'clean archive for retry' });
  const ok2 = (await post(`${S}/approvals/${bad.id}/retry-archive`)).data;
  check('retry archives successfully', ok2.archive_status === 'archived', ok2.archive_error || ok2.snapshot_id);
  await put(`${S}/config`, { patch: { archive: { root } }, why: 'back' });
  const yt = await post(`${P}/youtube-check`, { result: 'no issues found', checked_by: 'Tester' });
  check('YouTube check recorded', yt.status === 200);
  const pub = (await post(`${P}/publications`, { video_id: 'abc' })).data;
  check('publication links the newest snapshot', !!pub.snapshot_id);
  check('monitoring record', (await post(`${P}/matches`, { copied_url: 'https://example.invalid/v' })).status === 200);
  const inc = (await post(`${S}/incidents`, { kind: 'strike', project_id: PROJECT })).data;
  check('strike is urgent', /URGENT/.test(inc.priority));
  const pack = (await post(`${S}/incidents/${inc.id}/package`)).data;
  check('evidence package built', pack.included.includes('README.md') && pack.included.includes('licensing-evidence.json'), `${pack.included.length} files`);
  check('overview raises the incident', (await get(`${S}/overview`)).alerts.some((x) => /strike/i.test(x)));
  // duplicating a project copies its work and points every shot at the copy's own cards
  const dupRes = await post(`/api/episodes/${PROJECT}/duplicate`);
  const dup = dupRes.data;
  check('project can be duplicated', dupRes.status === 200 && dup.id !== PROJECT && /[(]copy/.test(dup.title), dup.title || dup.error);
  const a1 = await get(`/api/episodes/${PROJECT}/scene`); const a2 = await get(`/api/episodes/${dup.id}/scene`);
  const ids2 = new Set(a2.assets.map((x) => x.card_id)); const ids1 = new Set(a1.assets.map((x) => x.card_id));
  const refs = a2.shots.flatMap((x) => [x.setting?.card_id, ...(x.actors || []).map((q) => q.card_id)]).filter(Boolean);
  check('copy has the same shots, song and timing', a2.shots.length === a1.shots.length && !!a2.audio && a2.timing.lines?.length === a1.timing.lines?.length && dup.progress.stages.find((x) => x.key === 'music').done);
  check('copy uses only its own cards', refs.length > 0 && refs.every((id) => ids2.has(id) && !ids1.has(id)));
  check('copy asks for its own direction', (await get(`${S}/projects/${dup.id}/notices`)).direction.chosen === false);
  await call('DELETE', `/api/episodes/${dup.id}`);
  const a3 = await get(`/api/episodes/${PROJECT}/scene`);
  check('deleting the copy leaves the original whole', a3.shots.length === a1.shots.length && !!a3.audio && (await fetch(base + a3.audio.url)).status === 200);
  const dash = await get('/api/dashboard');
  check('dashboard gives a picture and a shot count', dash.episodes.some((e) => e.thumbnail_url) && dash.episodes.some((e) => e.shots > 0));
  check('approved library item cannot be deleted', await (async () => {
    const items = await get('/api/items'); const it = (Array.isArray(items) ? items : items.items || []).find((x) => x.locked || x.approved || true);
    const db = new DatabaseSync(path.join(store, 'studio.sqlite'), { readOnly: true });
    const row = db.prepare(`SELECT item_id FROM item_versions WHERE status='approved' AND item_id NOT IN (SELECT item_id FROM episode_cast) LIMIT 1`).get(); db.close();
    return !row || !it ? true : (await call('DELETE', `/api/items/${row.item_id}`)).status === 409;
  })());
  check('server log has no crashes', !/TypeError|ReferenceError|SyntaxError|ERR_/.test(log), log.split('\n').filter((l) => /Error/.test(l)).slice(0, 3).join(' | '));
} catch (e) { failed++; console.log('FAIL test run:', e.stack); }
finally { server?.kill(); console.log(`\n${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0); }
