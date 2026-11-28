// Pre-production brief, YouTube pre-publishing check, publication records, monitoring and copyright incidents.
// Everything here is a record kept by a person. Nothing is uploaded, published or submitted anywhere.
import fs from 'node:fs';
import path from 'node:path';
import { one } from '../db.js';
import { config, INCIDENT_DIR, EVIDENCE_DIR, archiveRoot, doc, docById, docs, putDoc, addDoc, audit, now, StdError, gone, grun } from './store.js';
import { projectFiles } from './project.js';

const pick = (b, keys, max = 4000) => Object.fromEntries(keys.filter((k) => k in (b || {})).map((k) => [k, String(b[k] ?? '').slice(0, max)]));
const needProject = (id) => { const p = one('SELECT id, title FROM episodes WHERE id=?', id); if (!p) throw new StdError(404, 'Project not found.'); return p; };

// ---------- pre-production brief ----------
export const BRIEF_FIELDS = { ageGroup: 'Intended age group', objective: 'Primary educational or developmental objective', takeaway: 'What the child should take away', lyricsPlan: 'Lyric simplicity and repetition plan', musicPlan: 'Tempo and vocal clarity', tone: 'Emotional tone', participation: 'Ways the child can take part', offScreen: 'Activity to try away from the screen', stimulation: 'Visual and audio stimulation level', risks: 'Possible clipping or contact problems', ending: 'Natural ending', licensing: 'Licensing status of assets', costs: 'Expected costs' };
export function saveBrief(projectId, b) {
  needProject(projectId);
  const data = pick(b, Object.keys(BRIEF_FIELDS));
  if (data.ageGroup && !config().ageGroups[data.ageGroup]) throw new StdError(400, 'Unknown age group.');
  audit('brief.saved', data, projectId);
  return putDoc('brief', projectId, data);
}

// ---------- YouTube checks and publications ----------
export const YT_RESULTS = ['no issues found', 'claim detected', 'viewing restriction', 'other issue'];
export function saveYoutubeCheck(projectId, b) {
  needProject(projectId);
  if (!YT_RESULTS.includes(b.result) || !String(b.checked_by || '').trim()) throw new StdError(400, 'Record the result and your name.');
  const rec = { ...pick(b, ['result', 'checked_by', 'private_video_url', 'notes', 'screenshot_note']), checked_at: b.checked_at || now() };
  const prev = doc('youtube-check', projectId);
  if (prev) addDoc('youtube-check-history', projectId, prev);
  audit('youtube.check', rec, projectId);
  return putDoc('youtube-check', projectId, rec);
}
export function addPublication(projectId, b) {
  needProject(projectId);
  const rec = pick(b, ['video_id', 'url', 'published_on', 'video_sha256', 'snapshot_id', 'made_for_kids', 'ai_disclosure', 'notes']);
  if (!rec.video_id && !rec.url) throw new StdError(400, 'Enter the YouTube video ID or URL.');
  const approval = docs('approval', projectId)[0];
  rec.video_sha256 ||= approval?.video_sha256 || ''; rec.snapshot_id ||= approval?.snapshot_id || '';
  rec.warnings = [!approval && 'No final approval is recorded for this project.', approval && approval.archive_status !== 'archived' && 'The approved production is not archived.', !doc('youtube-check', projectId) && 'No YouTube pre-publishing check is recorded.'].filter(Boolean);
  audit('publication.recorded', rec, projectId);
  return addDoc('publication', projectId, rec);
}

export const MATCH_FIELDS = ['copied_url', 'copied_channel', 'match_details', 'detected_on', 'review_status', 'actions', 'resolution', 'rights_basis', 'found_with'];
export function saveMatch(projectId, b) {
  needProject(projectId);
  const data = pick(b, MATCH_FIELDS);
  if (b.id) { const m = docById(+b.id); if (!m || m.type !== 'match') throw new StdError(404, 'Match not found.'); grun('UPDATE g_docs SET data=?, updated_at=? WHERE id=?', JSON.stringify({ ...JSON.parse(gone('SELECT data FROM g_docs WHERE id=?', m.id).data), ...data }), now(), m.id); audit('monitoring.updated', data, projectId); return docById(m.id); }
  if (!data.copied_url) throw new StdError(400, 'Enter the address of the possibly copied video.');
  data.detected_on ||= now().slice(0, 10); data.review_status ||= 'to review';
  audit('monitoring.added', data, projectId);
  return addDoc('match', projectId, data);
}

// ---------- incidents ----------
export const INCIDENT_TYPES = { 'content-id': 'Content ID claim', removal: 'Copyright removal request', strike: 'Copyright strike', 'false-claim': 'Suspected false or malicious complaint' };
export const INCIDENT_STEPS = [
  'Read the notice in YouTube Studio; record claimant, dates and deadline.',
  'Build the evidence package (approved snapshot, licences, creation history).',
  'Identify the disputed asset or video segment.',
  'Check the current YouTube rules for the available options and their deadlines.',
  'For a strike or removal request, get legal advice BEFORE any counter notification (it has legal consequences).',
  'Decide yourself whether to dispute. The studio never submits anything.',
  'Record the outcome and what to change next time.',
];
const INCIDENT_FIELDS = ['kind', 'video', 'claimant', 'received_on', 'deadline', 'segment', 'options', 'status', 'actions', 'resolution', 'legal_advice', 'notes'];
export function saveIncident(b) {
  const data = pick(b, INCIDENT_FIELDS);
  if (b.id) {
    const row = gone(`SELECT * FROM g_docs WHERE id=? AND type='incident'`, +b.id);
    if (!row) throw new StdError(404, 'Incident not found.');
    grun('UPDATE g_docs SET data=?, updated_at=? WHERE id=?', JSON.stringify({ ...JSON.parse(row.data), ...data }), now(), row.id);
    audit('incident.updated', data, row.project_id);
    return docById(row.id);
  }
  if (!INCIDENT_TYPES[data.kind]) throw new StdError(400, 'Choose the incident type.');
  const projectId = Number(b.project_id) || 0; if (projectId) needProject(projectId);
  data.status ||= 'open'; data.received_on ||= now().slice(0, 10);
  data.priority = data.kind === 'strike' || data.kind === 'removal' ? 'URGENT: review now' : 'review';
  audit('incident.opened', data, projectId);
  return addDoc('incident', projectId, data);
}
/** Copy the approved snapshot manifest and all licensing evidence for the project into one folder. */
export function evidencePackage(incidentId) {
  const inc = docById(incidentId);
  if (!inc || inc.type !== 'incident') throw new StdError(404, 'Incident not found.');
  const dir = path.join(INCIDENT_DIR, `incident-${inc.id}`);
  fs.mkdirSync(dir, { recursive: true });
  const included = []; const missing = [];
  const write = (name, data) => { fs.writeFileSync(path.join(dir, name), typeof data === 'string' ? data : JSON.stringify(data, null, 2)); included.push(name); };
  write('incident.json', inc);
  if (inc.project_id) {
    const approvals = docs('approval', inc.project_id);
    write('approvals.json', approvals);
    write('publications.json', docs('publication', inc.project_id));
    write('screening.json', { reports: docs('screen-report', inc.project_id), reviews: docs('screen-review', inc.project_id), youtube: doc('youtube-check', inc.project_id) });
    const snap = approvals.find((a) => a.snapshot_id)?.snapshot_id;
    const manifest = snap && path.join(archiveRoot(), 'snapshots', snap, 'manifest.json');
    if (manifest && fs.existsSync(manifest)) for (const n of ['manifest.json', 'MANIFEST.md', 'manifest.sig']) { fs.copyFileSync(path.join(path.dirname(manifest), n), path.join(dir, n)); included.push(n); }
    else missing.push('No archived snapshot for this project.');
    const evidence = [];
    for (const f of projectFiles(inc.project_id).files.filter((x) => x.required && x.exists)) {
      const row = gone('SELECT sha256 FROM g_assets WHERE rel_path=? ORDER BY id DESC', f.rel);
      const e = row && doc('evidence', 0, row.sha256);
      if (!e) { missing.push(`No licensing evidence: ${f.rel}`); continue; }
      evidence.push({ path: f.rel, sha256: row.sha256, ...e });
      for (const file of e.files || []) {
        const src = path.join(EVIDENCE_DIR, row.sha256.slice(0, 16), file.name);
        if (fs.existsSync(src)) { fs.copyFileSync(src, path.join(dir, file.name)); included.push(file.name); } else missing.push(`Evidence file missing: ${file.name}`);
      }
    }
    write('licensing-evidence.json', evidence);
  } else missing.push('The incident is not linked to a project.');
  write('README.md', [`# Evidence package: ${INCIDENT_TYPES[inc.kind]}`, `Built ${now()}. Internal records, not a copyright registration or legal proof of ownership.`, '', '## Steps', ...INCIDENT_STEPS.map((s, i) => `${i + 1}. ${s}`), '', '## Gaps', ...(missing.length ? missing : ['none']).map((m) => `- ${m}`)].join('\n'));
  audit('incident.package', { incidentId, files: included.length }, inc.project_id);
  return { folder: dir, included, missing };
}
