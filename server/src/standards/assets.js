// Digital Asset Library registry (ids, versions, hashes), licensing evidence, and the Character / World Bible.
import fs from 'node:fs';
import path from 'node:path';
import { one, all } from '../db.js';
import { MEDIA_DIR } from '../paths.js';
import { probe } from '../media.js';
import { projectFiles } from './project.js';
import { EVIDENCE_DIR, gall, gone, grun, now, sha256File, walk, posix, doc, docs, putDoc, audit, StdError } from './store.js';

const parse = (s, d) => { try { return JSON.parse(s); } catch { return d; } };

function categoryOf(rel, row) {
  if (rel.startsWith('exports/')) return 'final output';
  if (row?.category === 'model3d') {
    const kind = one('SELECT i.kind FROM item_versions v JOIN items i ON i.id=v.item_id WHERE v.id=?', row.owner_id)?.kind;
    return { character: 'master character', location: 'landscape / scenery', prop: 'prop', landscape: 'master world' }[kind] || '3D model';
  }
  const m = { rig: 'character rig', clip: 'animation clip', song: 'music', instrumental: 'music', vocal: 'vocals', hum: 'music', sound: 'sound effect', logo: 'fonts and branding', render: 'reference image', landscape: 'master world' };
  if (row && m[row.category]) return m[row.category];
  if (/\.(glb|gltf|fbx|blend|obj)$/i.test(rel)) return '3D model';
  if (/\.(wav|mp3|m4a|flac|ogg)$/i.test(rel)) return 'music';
  if (/\.(png|jpe?g|webp)$/i.test(rel)) return 'reference image';
  return 'other';
}

/** What the database already knows about where a file came from (kept as evidence suggestions, not proof). */
function provenance(rel, row, abs) {
  const p = {};
  const card = one('SELECT * FROM asset_cards WHERE model_path=? ORDER BY id DESC', rel);
  const rev = one('SELECT * FROM card_revisions WHERE model_path=? ORDER BY id DESC', rel);
  const src = row?.source || rev?.method || card?.method || '';
  if (/meshy/i.test(`${src} ${rel}`)) p.provider = 'Meshy';
  else if (/procedural|studio|local-synth|sample/i.test(src)) p.provider = 'Studio (built locally)';
  else if (/gptImage|openai/i.test(src)) p.provider = 'OpenAI';
  else if (src) p.provider = src;
  const note = parse(row?.notes || '', null);
  if (note?.meshy_rig_task_id) p.provider_asset_id = note.meshy_rig_task_id;
  const dir = rev ? parse(rev.direction, null) : null;
  if (dir?.prompt) p.prompt = dir.prompt;
  else if (card?.prompt && p.provider === 'Meshy') p.prompt = card.prompt;
  if (rev?.created_at) p.created = rev.created_at;
  if (row?.created_at) p.created ||= row.created_at;
  if (/\.(wav|mp3|m4a|flac)$/i.test(rel)) {
    const tags = probe(abs)?.tags;
    const text = JSON.stringify(tags || {});
    if (/suno/i.test(text)) { p.provider = 'Suno'; p.provider_asset_id = text.match(/id=([0-9a-f-]{36})/i)?.[1]; p.created = text.match(/created=([^;"]+)/i)?.[1] || p.created; }
  }
  return p;
}

let scanning = null;
/** Hash every media file. New content at a known path becomes a new version; the old record is kept. */
export function scanAssets() {
  scanning ||= (async () => {
    const rows = new Map(all('SELECT * FROM assets ORDER BY id').map((a) => [posix(a.file_path), a]));
    const seen = new Set(); const result = { total: 0, added: 0, changed: [], missing: [] };
    for (const abs of walk(MEDIA_DIR)) {
      const rel = posix(path.relative(MEDIA_DIR, abs));
      if (/\.(txt|log)$/i.test(rel)) continue;
      seen.add(rel); result.total++;
      const st = fs.statSync(abs); const row = rows.get(rel);
      const prev = gone(`SELECT * FROM g_assets WHERE rel_path=? AND state='current'`, rel);
      const approval = row?.status || (one(`SELECT id FROM asset_cards WHERE model_path=? AND status='approved'`, rel) ? 'approved' : 'draft');
      if (prev && prev.size === st.size && Math.abs(prev.mtime - st.mtimeMs) < 2) {
        grun('UPDATE g_assets SET last_seen=?, approval=? WHERE id=?', now(), approval, prev.id);
        continue;
      }
      const hash = await sha256File(abs);
      if (prev && prev.sha256 === hash) { grun('UPDATE g_assets SET mtime=?, last_seen=?, approval=? WHERE id=?', st.mtimeMs, now(), approval, prev.id); continue; }
      if (prev) {
        grun(`UPDATE g_assets SET state='replaced' WHERE id=?`, prev.id);
        result.changed.push({ rel, was_approved: prev.approval === 'approved' });
        audit(prev.approval === 'approved' ? 'asset.approved-file-changed' : 'asset.new-version', { rel, from: prev.sha256, to: hash });
      } else result.added++;
      const uid = prev?.uid || `PS-A-${hash.slice(0, 12)}`;
      const p = provenance(rel, row, abs);
      grun(`INSERT INTO g_assets(uid,version,rel_path,sha256,size,mtime,category,name,provider,approval,meta,first_seen,last_seen,state) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?, 'current')`,
        uid, (prev?.version || 0) + 1, rel, hash, st.size, st.mtimeMs, categoryOf(rel, row), row?.label || path.basename(rel), p.provider || 'unknown', approval, JSON.stringify(p), now(), now());
    }
    for (const r of gall(`SELECT * FROM g_assets WHERE state='current'`)) if (!seen.has(r.rel_path)) { grun(`UPDATE g_assets SET state='missing' WHERE id=?`, r.id); result.missing.push(r.rel_path); }
    putDoc('asset-scan', 0, { at: now(), ...result });
    return result;
  })().finally(() => { scanning = null; });
  return scanning;
}

// ---------- licensing evidence (one record per content hash, so identical files share it) ----------
export const EVIDENCE_FIELDS = {
  provider: 'Source provider', provider_asset_id: 'Provider asset / song ID', source_url: 'Source URL', created: 'Creation or acquisition date',
  prompt: 'Generation prompt', concept: 'Original concept and instructions', lyrics: 'Original lyrics', human_contribution: 'Human-authored work and changes',
  plan: 'Subscription plan', plan_active_proof: 'Proof the paid plan was active at that date (invoice number / file)', terms: 'Licence terms and their date',
  commercial_use: 'Commercial use allowed? (yes / no / unclear)', rights: 'Rights: exclusive / non-exclusive / own work / unclear', attribution: 'Attribution required', restrictions: 'Usage restrictions (modify, merchandise, sublicense…)',
  provider_confirmation: 'Written confirmation from the provider', screening_notes: 'Screening / manual review notes',
};
const REQUIRED = {
  default: ['provider', 'created', 'terms', 'commercial_use', 'rights'],
  Meshy: ['provider', 'provider_asset_id', 'created', 'prompt', 'plan', 'plan_active_proof', 'terms', 'commercial_use', 'rights'],
  Suno: ['provider', 'provider_asset_id', 'source_url', 'created', 'prompt', 'lyrics', 'plan', 'plan_active_proof', 'terms', 'commercial_use', 'rights'],
  'Studio (built locally)': ['provider', 'created', 'commercial_use', 'rights'],
};
export function evidenceFor(sha) {
  const a = gone('SELECT * FROM g_assets WHERE sha256=? ORDER BY id DESC', sha);
  const rec = doc('evidence', 0, sha) || { fields: {}, files: [], review: 'not reviewed' };
  const auto = parse(a?.meta, {});
  const fields = { ...rec.fields };
  const provider = fields.provider || (auto.provider !== 'unknown' ? auto.provider : '');
  const need = REQUIRED[provider] || REQUIRED.default;
  // automatic values are suggestions: they only count after the record has been reviewed
  const missing = need.filter((k) => !String(fields[k] || '').trim() && !(auto[k] && rec.review === 'approved'));
  if (need.includes('plan_active_proof') && !missing.includes('plan_active_proof') && !rec.files?.length) missing.push('an uploaded proof file');
  const status = fields.commercial_use === 'no' ? 'blocked' : missing.length ? 'incomplete' : rec.review === 'approved' ? 'approved' : 'complete, awaiting review';
  return { sha256: sha, fields, suggested: auto, files: rec.files || [], review: rec.review, reviewed_at: rec.reviewed_at, missing: missing.map((k) => EVIDENCE_FIELDS[k] || k), status };
}
export function saveEvidence(sha, body) {
  if (!gone('SELECT id FROM g_assets WHERE sha256=?', sha)) throw new StdError(404, 'Unknown asset. Run a library scan first.');
  const prev = doc('evidence', 0, sha) || { fields: {}, files: [] };
  const fields = { ...prev.fields };
  for (const k of Object.keys(EVIDENCE_FIELDS)) if (k in (body.fields || {})) fields[k] = String(body.fields[k]).slice(0, 8000);
  const patch = { fields };
  if (body.review) { patch.review = ['approved', 'not reviewed', 'rejected'].includes(body.review) ? body.review : 'not reviewed'; patch.reviewed_at = now(); }
  else if (JSON.stringify(fields) !== JSON.stringify(prev.fields)) patch.review = 'not reviewed';
  putDoc('evidence', 0, patch, sha);
  audit('evidence.saved', { sha, keys: Object.keys(body.fields || {}), review: body.review });
  return evidenceFor(sha);
}
/** Apply the same fields (e.g. one subscription invoice and its terms) to many assets. Existing values are kept. */
export function bulkEvidence({ provider, fields }) {
  const shas = [...new Set(gall(`SELECT sha256 FROM g_assets WHERE state='current' AND provider=? AND category<>'final output'`, provider).map((r) => r.sha256))];
  for (const sha of shas) {
    const prev = doc('evidence', 0, sha)?.fields || {};
    saveEvidence(sha, { fields: Object.fromEntries(Object.entries(fields || {}).filter(([k, v]) => v && !prev[k])) });
  }
  return { updated: shas.length };
}
export async function addEvidenceFile(sha, file, label) {
  if (!gone('SELECT id FROM g_assets WHERE sha256=?', sha)) throw new StdError(404, 'Unknown asset.');
  const dir = path.join(EVIDENCE_DIR, sha.slice(0, 16));
  fs.mkdirSync(dir, { recursive: true });
  const name = `${Date.now()}-${path.basename(file.originalname).replace(/[^\w.\-]+/g, '_').slice(-80)}`;
  fs.copyFileSync(file.path, path.join(dir, name)); fs.rmSync(file.path, { force: true });
  const prev = doc('evidence', 0, sha) || { fields: {}, files: [] };
  putDoc('evidence', 0, { fields: prev.fields, files: [...(prev.files || []), { name, label: String(label || file.originalname).slice(0, 200), sha256: await sha256File(path.join(dir, name)), added: now() }] }, sha);
  audit('evidence.file-added', { sha, name });
  return evidenceFor(sha);
}

export function listAssets({ category, status, q, project_files } = {}) {
  let rows = gall(`SELECT * FROM g_assets WHERE state='current' ORDER BY category, name`);
  const usage = assetUsage();
  if (project_files) { const set = new Set(project_files); rows = rows.filter((r) => set.has(r.rel_path)); }
  if (category) rows = rows.filter((r) => r.category === category);
  if (q) rows = rows.filter((r) => `${r.name} ${r.rel_path} ${r.provider}`.toLowerCase().includes(String(q).toLowerCase()));
  const screened = new Map(docs('screen-item').map((d) => [d.key, d.status]));
  let out = rows.map((r) => ({ uid: r.uid, version: r.version, name: r.name, category: r.category, provider: r.provider, approval: r.approval, path: r.rel_path, size: r.size, sha256: r.sha256, created: r.first_seen,
    projects: usage.get(r.rel_path) || [], evidence: evidenceFor(r.sha256).status, screening: screened.get(r.sha256) || 'Not screened' }));
  if (status) out = out.filter((x) => x.evidence === status);
  return out;
}
export const assetHistory = (uid) => gall('SELECT * FROM g_assets WHERE uid=? ORDER BY version', uid);
function assetUsage() {
  const map = new Map();
  const add = (rel, title) => { if (!rel) return; const k = posix(rel); const l = map.get(k) || []; if (!l.includes(title)) l.push(title); map.set(k, l); };
  for (const r of all('SELECT c.model_path p, e.title FROM asset_cards c JOIN episodes e ON e.id=c.episode_id')) add(r.p, r.title);
  for (const r of all(`SELECT a.file_path p, e.title FROM assets a JOIN item_versions v ON a.owner_type='version' AND v.id=a.owner_id JOIN episode_cast ec ON ec.item_id=v.item_id JOIN episodes e ON e.id=ec.episode_id`)) add(r.p, r.title);
  for (const r of all(`SELECT a.file_path p, e.title FROM assets a JOIN episodes e ON a.owner_type='episode' AND a.owner_id=e.id`)) add(r.p, r.title);
  return map;
}

/** Which of a project's files still lack complete, reviewed licensing evidence. New files are registered first. */
export async function projectLicensing(projectId) {
  const { files } = projectFiles(projectId);
  const mine = files.filter((f) => f.exists && !f.rel.startsWith('exports/'));
  // before there are shots, nothing is "used" yet: then every file of the project counts
  const used = mine.filter((f) => f.required);
  const list = used.some((f) => f.rel.endsWith('.glb')) ? used : mine;
  const find = (rel) => gone(`SELECT sha256, name FROM g_assets WHERE rel_path=? AND state='current'`, rel);
  if (list.some((f) => !find(f.rel))) await scanAssets();
  const missing = list.map((f) => { const a = find(f.rel); return { path: f.rel, name: a?.name || f.rel, status: a ? evidenceFor(a.sha256).status : 'incomplete' }; }).filter((x) => x.status !== 'approved');
  return { total: list.length, missing: missing.length, names: missing.slice(0, 4).map((x) => x.name), files: missing };
}

// ---------- Character Bible and Master World notes ----------
export const BIBLE_FIELDS = ['personality', 'proportions', 'colors', 'clothing', 'expressions', 'rig', 'behaviour', 'never_change'];
export function bible(kind = 'character') {
  return all('SELECT * FROM items WHERE kind=? ORDER BY name', kind).map((i) => {
    const versions = all('SELECT * FROM item_versions WHERE item_id=? ORDER BY id', i.id);
    const v = [...versions].reverse().find((x) => x.status === 'approved');
    const spec = parse(v?.spec, {});
    const rig = v && one(`SELECT label, notes FROM assets WHERE owner_type='version' AND owner_id=? AND category='rig'`, v.id);
    const saved = doc('bible', 0, String(i.id))?.fields || {};
    const auto = { personality: spec.personality || i.notes, proportions: spec.look || spec.description || i.description, colors: (spec.palette || []).join(', '), rig: rig?.label || '', never_change: spec.signature_features || '' };
    return { item_id: i.id, name: i.name, kind: i.kind, approved_version: v ? v.label : null, versions: versions.map((x) => `${x.label} (${x.status})`),
      fields: Object.fromEntries(BIBLE_FIELDS.map((k) => [k, saved[k] ?? auto[k] ?? ''])) };
  });
}
export function saveBible(itemId, fields) {
  if (!one('SELECT id FROM items WHERE id=?', itemId)) throw new StdError(404, 'Library item not found.');
  const prev = doc('bible', 0, String(itemId))?.fields || {};
  const next = { ...prev };
  for (const k of BIBLE_FIELDS) if (k in (fields || {})) next[k] = String(fields[k]).slice(0, 2000);
  audit('bible.saved', { itemId, previous: prev });
  return putDoc('bible', 0, { fields: next }, String(itemId));
}
export function bibleMarkdown(kind) {
  return [`# ${kind === 'character' ? 'Character Bible' : 'World Library notes'}`, '', ...bible(kind).flatMap((b) => [`## ${b.name}`, `Approved version: ${b.approved_version || 'none'}`, ...BIBLE_FIELDS.filter((k) => b.fields[k]).map((k) => `- **${k.replace('_', ' ')}**: ${b.fields[k]}`), ''])].join('\n');
}
