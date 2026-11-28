// HTTP routes for the studio standards. All records are local; nothing here calls a paid or external service.
import fs from 'node:fs';
import path from 'node:path';
import { one, all, run } from '../db.js';
import { config, saveConfig, DEFAULT_CONFIG, EVIDENCE_DIR, doc, docs, addDoc, now, audit, gall, StdError } from './store.js';
import * as lib from './libraries.js';
import * as assets from './assets.js';
import * as screening from './screening.js';
import * as qc from './qc.js';
import * as release from './release.js';
import * as archive from './archive.js';
import { lyricLines, finishedVideos } from './project.js';

export function registerStandards(app, { h, upload }) {
  const pid = (req) => { const id = +req.params.id; if (!one('SELECT id FROM episodes WHERE id=?', id)) throw new StdError(404, 'Project not found.'); return id; };
  const md = (res, name, text) => { res.type('text/markdown; charset=utf-8').attachment(name).send(text); };
  const route = (method, url, fn) => app[method](`/api/standards${url}`, h(fn));

  // ---- overview, settings, audit ----
  route('get', '/overview', () => {
    const incidents = docs('incident').filter((i) => !['closed', 'resolved'].includes(String(i.status).toLowerCase()));
    const backup = archive.backupStatus();
    const policyDue = (Date.now() - Date.parse(doc('policy-review')?.at || '2026-11-28')) / 864e5 > config().reviews.policyReviewDays;
    const alerts = [
      ...incidents.map((i) => `Open incident: ${release.INCIDENT_TYPES[i.kind]}${i.deadline ? `, deadline ${i.deadline}` : ''} (${i.priority})`),
      ...docs('approval').filter((a) => a.archive_status !== 'archived').map((a) => `Project ${a.project_id} is approved but NOT archived${a.archive_error ? `: ${a.archive_error}` : ''}.`),
      ...backup.warnings,
      ...archive.listSnapshots().filter((s) => s.verification && !s.verification.ok).map((s) => `Snapshot ${s.id} FAILED verification: restore it from a backup.`),
      ...(doc('asset-scan')?.changed || []).filter((c) => c.was_approved).map((c) => `An approved file changed on disk: ${c.rel}`),
      policyDue && 'Review current YouTube policies and children’s media guidance.',
    ].filter(Boolean);
    return { version: lib.STANDARDS_VERSION, alerts, incidents: incidents.length, snapshots: archive.listSnapshots().length, lastScan: doc('asset-scan') };
  });
  route('get', '/config', () => ({ value: config(), defaults: DEFAULT_CONFIG, history: docs('config-history').slice(0, 20) }));
  route('put', '/config', (req) => saveConfig(req.body.patch, req.body.why));
  route('get', '/audit', () => gall('SELECT * FROM g_audit ORDER BY id DESC LIMIT 200'));
  route('post', '/policy-review', (req) => {
    const { by, notes } = req.body;
    if (!by || !notes) throw new StdError(400, 'Record who reviewed and what was checked.');
    audit('policy.reviewed', { by, notes });
    return addDoc('policy-review', 0, { by, notes, at: now() });
  });

  // ---- libraries ----
  route('get', '/libraries', () => ({ directions: lib.DIRECTION_STYLES, cameras: lib.CAMERA_TECHNIQUES, cameraParams: lib.CAMERA_PARAMS, signature: lib.signature(), briefFields: release.BRIEF_FIELDS, ageGroups: config().ageGroups }));
  route('put', '/signature', (req) => lib.saveSignature(req.body));

  // ---- asset library, evidence, bible ----
  route('post', '/assets/scan', () => assets.scanAssets());
  // for one project: exactly the files its warning counts
  route('get', '/assets', async (req) => assets.listAssets({ ...req.query, project_files: req.query.project_id ? (await assets.projectLicensing(+req.query.project_id)).files.map((f) => f.path) : null }));
  route('get', '/assets/:uid/history', (req) => assets.assetHistory(req.params.uid));
  route('get', '/evidence-fields', () => assets.EVIDENCE_FIELDS);
  route('get', '/evidence/:sha', (req) => assets.evidenceFor(req.params.sha));
  route('put', '/evidence/:sha', (req) => assets.saveEvidence(req.params.sha, req.body));
  route('post', '/evidence-bulk', (req) => assets.bulkEvidence(req.body));
  app.post('/api/standards/evidence/:sha/files', upload.single('files'), h((req) => { if (!req.file) throw new StdError(400, 'Choose a file.'); return assets.addEvidenceFile(req.params.sha, req.file, req.body.label); }));
  app.get('/api/standards/evidence/:sha/files/:name', (req, res) => {
    const f = path.resolve(EVIDENCE_DIR, req.params.sha.slice(0, 16), path.basename(req.params.name));
    // the folder name must be a hash: '..' here would reach other files in storage
    if (!/^[0-9a-f]{64}$/.test(req.params.sha) || !f.startsWith(path.resolve(EVIDENCE_DIR) + path.sep) || !fs.existsSync(f)) return res.status(404).json({ error: 'File not found.' });
    res.download(f);
  });
  route('get', '/bible/:kind', (req) => assets.bible(req.params.kind));
  route('put', '/bible/item/:id', (req) => assets.saveBible(+req.params.id, req.body.fields));
  app.get('/api/standards/bible/:kind/download', (req, res) => md(res, `${req.params.kind}-bible.md`, assets.bibleMarkdown(req.params.kind)));

  // ---- one project ----
  route('get', '/projects/:id', (req) => {
    const id = pid(req);
    return { brief: doc('brief', id), direction: lib.projectDirection(id), directionHistory: docs('direction-history', id), musicSuffix: lib.musicSuffix(id),
      shots: all('SELECT id, position, title, camera FROM scene_shots WHERE episode_id=? ORDER BY position, id', id).map((s) => ({ ...s, camera: JSON.parse(s.camera || '{}') })),
      videos: finishedVideos(id), qc: doc('qc-run', id), screening: screening.screeningState(id), youtube: doc('youtube-check', id), publications: docs('publication', id), matches: docs('match', id), approvals: archive.projectApprovals(id) };
  });
  route('get', '/projects/:id/notices', async (req) => {
    const id = pid(req); const d = lib.projectDirection(id);
    return { licensing: await assets.projectLicensing(id), direction: { chosen: d?.status === 'approved', fallback: lib.FALLBACK_DIRECTION.primary } };
  });
  route('get', '/licensing', async () => {
    const out = {};
    for (const e of all('SELECT id FROM episodes')) { const l = await assets.projectLicensing(e.id); out[e.id] = { total: l.total, missing: l.missing }; }
    return out;
  });
  route('put', '/projects/:id/brief', (req) => release.saveBrief(pid(req), req.body));
  route('post', '/projects/:id/direction/recommend', (req) => {
    const id = pid(req); const ep = one('SELECT * FROM episodes WHERE id=?', id);
    return lib.recommendDirection({ text: [ep.title, ep.theme, ep.learning_goals, doc('brief', id)?.objective, ...lyricLines(id).map((l) => `${l.text} ${l.en}`)].join(' '), ageGroup: lib.ageProfile(id).group });
  });
  route('put', '/projects/:id/direction', (req) => lib.saveDirection(pid(req), req.body));
  /** Apply a camera technique to one shot (the manual per-shot override stays in Stage 4). */
  route('post', '/projects/:id/shots/:shot/camera', (req) => {
    const id = pid(req);
    const s = one('SELECT * FROM scene_shots WHERE id=? AND episode_id=?', +req.params.shot, id);
    const t = lib.CAMERA_TECHNIQUES.find((c) => c.id === req.body.technique);
    if (!s || !t) throw new StdError(404, 'Shot or technique not found.');
    if (!t.camera) throw new StdError(400, `${t.name} needs manual camera setup: ${t.note}`);
    const camera = { ...JSON.parse(s.camera || '{}'), ...t.camera, technique: t.id };
    run('UPDATE scene_shots SET camera=? WHERE id=?', JSON.stringify(camera), s.id);
    run(`UPDATE episodes SET review_flags=json_set(COALESCE(NULLIF(review_flags,''),'{}'),'$.export',json(?)) WHERE id=?`, JSON.stringify({ reason: 'A shot camera changed after the last export', at: new Date().toISOString() }), id);
    audit('camera.applied', { shot: s.id, technique: t.id, previous: JSON.parse(s.camera || '{}') }, id);
    return { camera, ageWarning: t.ages.includes(lib.ageProfile(id).group) ? null : `${t.name} is not suggested for this age group.` };
  });
  route('post', '/projects/:id/screening', (req) => screening.screenProject(pid(req), { videoJobId: req.body.video_job_id || null, force: !!req.body.force }));
  route('post', '/projects/:id/screening/review', (req) => screening.manualReview(pid(req), req.body));
  app.get('/api/standards/projects/:id/screening/report', (req, res) => md(res, `screening-project-${+req.params.id}.md`, screening.reportMarkdown(+req.params.id)));
  route('post', '/projects/:id/qc/run', (req) => qc.runQc(pid(req), { videoJobId: req.body.video_job_id || null }));
  route('post', '/projects/:id/qc/record', async (req) => { const id = pid(req); qc.recordQc(id, req.body); return qc.runQc(id, { videoJobId: doc('qc-run', id).videoJobId }); });
  route('post', '/projects/:id/youtube-check', (req) => release.saveYoutubeCheck(pid(req), req.body));
  route('post', '/projects/:id/publications', (req) => release.addPublication(pid(req), req.body));
  route('post', '/projects/:id/matches', (req) => release.saveMatch(pid(req), req.body));
  route('post', '/projects/:id/final-approval', (req) => archive.finalApproval(pid(req), req.body));
  route('post', '/approvals/:aid/retry-archive', (req) => archive.archiveApproval(+req.params.aid));

  // ---- incidents, archive, backups ----
  route('get', '/incidents', () => ({ types: release.INCIDENT_TYPES, steps: release.INCIDENT_STEPS, list: docs('incident'), matches: docs('match') }));
  route('post', '/incidents', (req) => release.saveIncident(req.body));
  route('post', '/incidents/:iid/package', (req) => release.evidencePackage(+req.params.iid));
  route('get', '/snapshots', () => archive.listSnapshots());
  route('post', '/snapshots/:sid/verify', (req) => archive.verifySnapshot(req.params.sid));
  route('post', '/snapshots/:sid/restore', (req) => archive.restoreSnapshot(req.params.sid));
  route('get', '/backups', () => archive.backupStatus());
  route('post', '/backups/run', () => archive.runBackup());
  route('post', '/backups/test', () => archive.testBackups());

  archive.scheduleBackups();
}
