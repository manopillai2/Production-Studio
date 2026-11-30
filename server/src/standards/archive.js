// Final approval → content-addressed project snapshot → verification, restoration and backups.
// Honest about protection: files are made read-only and hash-verified (tamper-EVIDENT). That is NOT true immutability.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { db, one } from '../db.js';
import { ROOT_DIR, STORAGE_DIR, MEDIA_DIR } from '../paths.js';
import { FFMPEG } from '../media.js';
import { config, archiveRoot, restoreRoot, gdb, EVIDENCE_DIR, doc, docs, docById, addDoc, putDoc, audit, now, sha256, sha256File, walk, posix, StdError, gone, grun } from './store.js';
import { projectFiles, schemaSql } from './project.js';
import { evidenceFor } from './assets.js';
import { runQc } from './qc.js';
import { screeningState } from './screening.js';
import { STANDARDS_VERSION } from './libraries.js';

const objPath = (root, sha) => path.join(root, 'objects', sha.slice(0, 2), sha);
const snapDir = (root, id) => path.join(root, 'snapshots', id);
const copyable = (f) => { try { fs.chmodSync(f, 0o444); return true; } catch { return false; } };

// ---------- signing (shows a manifest was not altered; not proof of ownership) ----------
const KEY_FILE = path.join(STORAGE_DIR, 'secrets-signing.json'); // git-ignored, never copied into snapshots
function keys() {
  if (!fs.existsSync(KEY_FILE)) {
    const k = crypto.generateKeyPairSync('ed25519', { publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
    fs.writeFileSync(KEY_FILE, JSON.stringify(k), { mode: 0o600 });
  }
  return JSON.parse(fs.readFileSync(KEY_FILE, 'utf8'));
}

/** Store a file once, by content. Existing objects are verified, never rewritten. */
async function put(root, file) {
  const sha = await sha256File(file);
  const dest = objPath(root, sha);
  if (fs.existsSync(dest)) {
    if (await sha256File(dest) !== sha) throw new Error(`Archive object ${sha} is damaged. Restore it from a backup before archiving.`);
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const tmp = `${dest}.part-${process.pid}`;
    fs.rmSync(tmp, { force: true });
    fs.copyFileSync(file, tmp);
    if (await sha256File(tmp) !== sha) { fs.rmSync(tmp, { force: true }); throw new Error(`${path.basename(file)} changed while it was being copied.`); }
    fs.renameSync(tmp, dest);
    copyable(dest);
  }
  return { sha256: sha, size: fs.statSync(dest).size };
}

function sourceFiles() {
  const keep = [];
  const skip = (p, e) => e.isDirectory() && ['node_modules', '.git', '.claude'].includes(e.name);
  for (const d of ['client/src', 'client/dist', 'client/public', 'server/src', 'tools']) keep.push(...walk(path.join(ROOT_DIR, d), skip));
  for (const f of ['package.json', 'package-lock.json', 'README.md', 'client/package.json', 'client/package-lock.json', 'client/index.html', 'client/vite.config.js', 'server/package.json', 'server/package-lock.json']) if (fs.existsSync(path.join(ROOT_DIR, f))) keep.push(path.join(ROOT_DIR, f));
  keep.push(...['docs', 'projects', 'logs'].flatMap((d) => walk(path.join(ROOT_DIR, d), skip)).filter((f) => /\.(mjs|js|py|json|md|ps1|txt|html)$/i.test(f) && fs.statSync(f).size < 5e6));
  return keep;
}
const cmd = (bin, args) => { try { return execFileSync(bin, args, { cwd: ROOT_DIR, encoding: 'utf8', windowsHide: true }).trim(); } catch { return null; } };
function software() {
  const locked = (lock, name) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, lock), 'utf8')).packages?.[`node_modules/${name}`]?.version || null; } catch { return null; } };
  return { standards: STANDARDS_VERSION, node: process.version, os: `${os.type()} ${os.release()} ${os.arch()}`, ffmpeg: FFMPEG ? cmd(FFMPEG, ['-version'])?.split('\n')[0] : null,
    git_commit: cmd('git', ['rev-parse', 'HEAD']), git_uncommitted_files: (cmd('git', ['status', '--porcelain', '--', 'client', 'server', 'tools']) || '').split('\n').filter(Boolean).length,
    three: locked('client/package-lock.json', 'three') || locked('package-lock.json', 'three'), vite: locked('client/package-lock.json', 'vite') || locked('package-lock.json', 'vite'),
    renderer: 'Frames are rendered by the browser (WebGL) that ran the export; its version is not recorded.' };
}

const busy = new Set();
/** Build, verify and protect the snapshot for one approval. Safe to retry: nothing is labelled complete until verified. */
export async function archiveApproval(approvalId) {
  const approval = docById(approvalId);
  if (!approval || approval.type !== 'approval') throw new StdError(404, 'Approval not found.');
  const projectId = approval.project_id;
  if (approval.archive_status === 'archived') return approval;
  if (busy.has(projectId)) throw new StdError(409, 'Archiving is already running for this project.');
  busy.add(projectId);
  const set = (patch) => { const row = gone('SELECT data FROM g_docs WHERE id=?', approvalId); grun('UPDATE g_docs SET data=?, updated_at=? WHERE id=?', JSON.stringify({ ...JSON.parse(row.data), ...patch }), now(), approvalId); return docById(approvalId); };
  const root = archiveRoot();
  const staging = path.join(root, `.staging-${approvalId}`);
  try {
    set({ archive_status: 'archiving', archive_error: null });
    fs.rmSync(staging, { recursive: true, force: true });
    fs.mkdirSync(path.join(staging, 'data'), { recursive: true });
    const { rows, files, video, usedCards } = projectFiles(projectId, approval.video_job_id);
    if (!video) throw new Error('The approved video is no longer on disk.');
    const missing = files.filter((f) => !f.exists);
    const required = missing.filter((f) => f.required);
    if (required.length) throw new Error(`Required files are missing: ${required.map((f) => f.rel).join(', ')}`);

    const entries = []; const unresolved = missing.map((f) => ({ item: f.rel, why: `Old file referenced by project history is missing (${f.role}).` }));
    const take = async (abs, logical, role, extra = {}) => entries.push({ path: posix(logical), role, ...(await put(root, abs)), ...extra });

    for (const f of files.filter((x) => x.exists)) {
      const reg = gone('SELECT uid, version FROM g_assets WHERE rel_path=? ORDER BY id DESC', f.rel);
      await take(f.abs, `media/${f.rel}`, f.role, { required: f.required, asset: reg ? `${reg.uid}@v${reg.version}` : null });
    }
    const videoEntry = entries.find((e) => e.path === `media/${video.rel}`);
    if (videoEntry.sha256 !== approval.video_sha256) throw new Error('The video file changed after approval. Approve the new video instead.');

    for (const f of sourceFiles()) await take(f, `source/${path.relative(ROOT_DIR, f)}`, 'production software and scripts');
    for (const f of walk(path.join(STORAGE_DIR, 'fonts'))) await take(f, `fonts/${path.basename(f)}`, 'font');

    // licensing evidence, screening, quality checks and approvals as they were at approval time
    const evidence = [];
    for (const e of entries.filter((x) => x.path.startsWith('media/') && !x.path.startsWith('media/exports/'))) {
      const rec = evidenceFor(e.sha256);
      evidence.push({ path: e.path, ...rec });
      for (const file of rec.files) {
        const src = path.join(EVIDENCE_DIR, e.sha256.slice(0, 16), file.name);
        if (!fs.existsSync(src)) throw new Error(`Licensing evidence file is missing: ${file.name}`);
        await take(src, `evidence/${e.sha256.slice(0, 16)}/${file.name}`, 'licensing evidence');
      }
      if (rec.status !== 'approved' && e.required) unresolved.push({ item: e.path, why: `Licensing evidence ${rec.status}.` });
    }
    const records = { brief: doc('brief', projectId), direction: doc('direction', projectId), directionHistory: docs('direction-history', projectId), signature: doc('signature'), standards: config(),
      qc: doc('qc-run', projectId), qcManual: doc('qc-manual', projectId), screening: screeningState(projectId), youtube: doc('youtube-check', projectId), approval: docById(approvalId) };
    const json = async (name, data, role) => { const p = path.join(staging, 'data', name); fs.writeFileSync(p, JSON.stringify(data, null, 2)); await take(p, `data/${name}`, role); };
    await json('database.json', { schema: schemaSql(), rows }, 'project database rows (lyrics, prompts, shots, cameras, timing, settings)');
    await json('licensing-evidence.json', evidence, 'licensing evidence records');
    await json('records.json', records, 'brief, direction, quality checks, screening, approval');

    unresolved.push({ item: 'Web fonts', why: fs.existsSync(path.join(STORAGE_DIR, 'fonts')) ? 'Check that storage/fonts holds every font used.' : 'Fonts load from Google Fonts. Put the font files in storage/fonts to include them.' });
    unresolved.push({ item: 'Installed packages and browser', why: 'node_modules and the browser are not copied; lock files record package versions.' });
    unresolved.push({ item: 'Blender files', why: 'This studio uses none: 3D assets are .glb files plus engine code.' });
    unresolved.push({ item: 'Provider-side originals', why: 'Only files downloaded into the studio are kept (for example the Suno web page or Meshy task are not copied).' });

    const sw = software();
    if (sw.git_uncommitted_files) unresolved.push({ item: 'Source code', why: `${sw.git_uncommitted_files} uncommitted code file(s) at archive time. The copies in the snapshot are authoritative.` });
    const project = rows.episodes[0];
    const version = fs.existsSync(path.join(root, 'snapshots')) ? fs.readdirSync(path.join(root, 'snapshots')).filter((d) => d.startsWith(`P${projectId}-v`)).length + 1 : 1;
    const snapshotId = `P${projectId}-v${version}-${videoEntry.sha256.slice(0, 8)}`;
    const cfg = config().archive;
    const protection = { method: 'read-only file attribute + SHA-256 verification + signed manifest', immutable: false,
      status: 'NOT immutable. Tamper-evident only: someone with access to this computer can still change or delete the files.',
      external_worm: cfg.protection === 'external-worm' ? { status: 'attested by the owner, NOT verified by the studio', note: cfg.wormNote } : null, retention_years_intended: cfg.retentionYears };
    const manifest = {
      format: 'production-studio-snapshot/1', project_id: projectId, project_name: project.title, snapshot_id: snapshotId, snapshot_version: version,
      approved_by: approval.approver, final_approval_at: approval.at, archived_at: now(), video: { path: videoEntry.path, sha256: videoEntry.sha256, job_id: video.job_id },
      escalations: approval.escalations || [], files: entries, file_count: entries.length, total_bytes: entries.reduce((a, e) => a + e.size, 0),
      used_assets: usedCards.map((c) => ({ card_id: c.id, name: c.name, kind: c.kind, model: c.model_path ? `media/${posix(c.model_path)}` : null, library_item: c.item_id || c.match_item_id, version_id: c.saved_version_id })),
      dependencies: usedCards.map((c) => ({ from: c.name, needs: files.filter((f) => f.role.includes(c.name) || f.rel === c.model_path).map((f) => `media/${f.rel}`) })),
      software: sw, unresolved_dependencies: unresolved, protection, storage: root, backup_status: 'see the backup records; a new snapshot is not backed up yet',
      note: 'Hashes and timestamps are internal integrity records. They are not proof of copyright ownership.',
    };
    const body = JSON.stringify(manifest, null, 2);
    fs.writeFileSync(path.join(staging, 'manifest.json'), body);
    const k = keys();
    fs.writeFileSync(path.join(staging, 'manifest.sig'), JSON.stringify({ algorithm: 'ed25519', manifest_sha256: sha256(Buffer.from(body)), signature: crypto.sign(null, Buffer.from(body), k.privateKey).toString('base64'), public_key: k.publicKey }, null, 2));
    fs.writeFileSync(path.join(staging, 'MANIFEST.md'), manifestMarkdown(manifest));
    fs.rmSync(path.join(staging, 'data'), { recursive: true, force: true });

    const final = snapDir(root, snapshotId);
    fs.mkdirSync(path.dirname(final), { recursive: true });
    fs.renameSync(staging, final);
    const check = await verifySnapshot(snapshotId);
    if (!check.ok) { fs.renameSync(final, `${final}.failed-${Date.now()}`); throw new Error(`Verification failed: ${check.problems.join('; ')}`); }
    const protectedOk = ['manifest.json', 'manifest.sig', 'MANIFEST.md'].map((n) => copyable(path.join(final, n))).every(Boolean);
    if (!protectedOk) throw new Error('The snapshot was written but could not be made read-only.');
    audit('archive.completed', { snapshotId, files: entries.length }, projectId);
    return set({ archive_status: 'archived', snapshot_id: snapshotId, archived_at: manifest.archived_at, protection: protection.status, unresolved: unresolved.length, verified_at: check.at, backup_status: 'not backed up yet' });
  } catch (e) {
    audit('archive.failed', { error: e.message }, projectId);
    set({ archive_status: 'failed', archive_error: e.message });
    return docById(approvalId);
  } finally { fs.rmSync(staging, { recursive: true, force: true }); busy.delete(projectId); }
}

function manifestMarkdown(m) {
  return [`# Snapshot ${m.snapshot_id}`, `Project ${m.project_id}: ${m.project_name}`, `Approved by ${m.approved_by} on ${m.final_approval_at}`, `Archived ${m.archived_at}`,
    `Final video: ${m.video.path}`, `SHA-256: ${m.video.sha256}`, `Files: ${m.file_count} (${(m.total_bytes / 1e6).toFixed(1)} MB)`, `Protection: ${m.protection.status}`, '', m.note, '',
    '## Assets used', ...m.used_assets.map((a) => `- ${a.name} (${a.kind}) ${a.model || ''}`), '',
    '## Escalations accepted at approval', ...(m.escalations.length ? m.escalations.map((e) => `- ${e.id}: ${e.reason}`) : ['- none']), '',
    '## Unresolved dependencies and limits', ...m.unresolved_dependencies.map((u) => `- ${u.item}: ${u.why}`), '',
    '## Software', ...Object.entries(m.software).map(([k, v]) => `- ${k}: ${v}`), '',
    '## Files', '| SHA-256 | Bytes | Path |', '|---|---|---|', ...m.files.map((f) => `| ${f.sha256} | ${f.size} | ${f.path} |`)].join('\n');
}

/**
 * The creative approval. Only an explicit request from the user reaches this. It is refused while a mandatory check is
 * open; licensing evidence (only) may be escalated with a written reason.
 */
export async function finalApproval(projectId, { video_job_id, approver, confirm, escalations = [] }) {
  if (confirm !== true) throw new StdError(400, 'Final approval needs an explicit confirmation.');
  if (!String(approver || '').trim()) throw new StdError(400, 'Enter your name.');
  if (!video_job_id) throw new StdError(400, 'Choose the exact video you are approving.');
  const qc = await runQc(projectId, { videoJobId: Number(video_job_id) });
  const accepted = escalations.filter((e) => e.id === 'licences' && String(e.reason || '').trim().length >= 10);
  const blocking = qc.gate.blocking.filter((b) => !accepted.some((e) => e.id === b.id));
  if (blocking.length) throw new StdError(409, `Final approval is blocked by ${blocking.length} check(s): ${blocking.slice(0, 5).map((b) => b.text).join('; ')}${blocking.length > 5 ? '…' : ''}`);
  const { files, video } = projectFiles(projectId, Number(video_job_id));
  const abs = files.find((f) => f.rel === video.rel).abs;
  const videoSha = await sha256File(abs);
  let approval = docs('approval', projectId).find((a) => a.video_sha256 === videoSha);
  if (!approval) {
    approval = addDoc('approval', projectId, { approver: String(approver).slice(0, 100), at: now(), video_job_id: Number(video_job_id), video: video.rel, video_sha256: videoSha, escalations: accepted, creative_status: 'approved', archive_status: 'not archived' });
    audit('approval.final', { video: video.rel, approver }, projectId);
  }
  return archiveApproval(approval.id);
}

export function listSnapshots() {
  const root = archiveRoot();
  const dir = path.join(root, 'snapshots');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((d) => !d.includes('.failed') && fs.existsSync(path.join(dir, d, 'manifest.json'))).map((id) => {
    const m = JSON.parse(fs.readFileSync(path.join(dir, id, 'manifest.json'), 'utf8'));
    return { id, project_id: m.project_id, project: m.project_name, archived_at: m.archived_at, files: m.file_count, bytes: m.total_bytes, protection: m.protection.status, unresolved: m.unresolved_dependencies.length, verification: doc('verify', 0, id) };
  });
}
const readManifest = (root, id) => {
  if (!/^P\d+-v\d+-[0-9a-f]{8}$/.test(id)) throw new StdError(400, 'Invalid snapshot id.');
  const f = path.join(snapDir(root, id), 'manifest.json');
  if (!fs.existsSync(f)) throw new StdError(404, 'Snapshot not found.');
  const body = fs.readFileSync(f);
  return { body, manifest: JSON.parse(body) };
};
export async function verifySnapshot(id, root = archiveRoot()) {
  const { body, manifest } = readManifest(root, id);
  const problems = [];
  try {
    const sig = JSON.parse(fs.readFileSync(path.join(snapDir(root, id), 'manifest.sig'), 'utf8'));
    if (!crypto.verify(null, body, sig.public_key, Buffer.from(sig.signature, 'base64'))) problems.push('The manifest signature does not match (manifest altered).');
    if (sig.public_key !== keys().publicKey) problems.push('The manifest was signed with a different key from this studio’s key.');
  } catch { problems.push('The manifest signature is missing or unreadable.'); }
  for (const f of manifest.files) {
    const p = objPath(root, f.sha256);
    if (!fs.existsSync(p)) problems.push(`Missing: ${f.path}`);
    else if (await sha256File(p) !== f.sha256) problems.push(`Changed: ${f.path}`);
  }
  const res = { at: now(), ok: !problems.length, checked: manifest.files.length, problems: problems.slice(0, 50), root };
  if (root === archiveRoot()) { putDoc('verify', 0, res, id); audit('archive.verified', { id, ok: res.ok }); }
  return res;
}

/** Make an editable copy of an archived production. The archive itself is only read. */
export async function restoreSnapshot(id, { from = archiveRoot() } = {}) {
  const check = await verifySnapshot(id, from);
  const { manifest } = readManifest(from, id);
  const target = path.join(restoreRoot(), `${id}-${now().replace(/[:.]/g, '-').slice(0, 19)}`);
  if (posix(path.resolve(target)).startsWith(posix(path.resolve(from)))) throw new StdError(400, 'The restore folder must be outside the archive.');
  fs.mkdirSync(target, { recursive: true });
  const problems = [...check.problems]; let restored = 0;
  const layout = (p) => (p.startsWith('media/') ? `storage/${p}` : p.startsWith('source/') ? p.slice(7) : `snapshot-${p}`);
  for (const f of manifest.files) {
    const dest = path.resolve(target, layout(f.path));
    if (!dest.startsWith(path.resolve(target) + path.sep)) { problems.push(`Unsafe path skipped: ${f.path}`); continue; }
    const src = objPath(from, f.sha256);
    if (!fs.existsSync(src)) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest); fs.chmodSync(dest, 0o644);
    if (await sha256File(dest) !== f.sha256) problems.push(`Copy differs: ${f.path}`); else restored++;
  }
  // rebuild a studio database holding only this project, so the copy can be opened and edited
  const dbFile = path.join(target, 'snapshot-data', 'database.json');
  if (fs.existsSync(dbFile)) {
    const { schema, rows } = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    const out = new DatabaseSync(path.join(target, 'storage', 'studio.sqlite'));
    out.exec('PRAGMA foreign_keys = OFF');
    for (const s of schema) out.exec(s);
    for (const [table, list] of Object.entries(rows)) for (const row of list) {
      const cols = Object.keys(row);
      out.prepare(`INSERT INTO ${table} (${cols.map((c) => `"${c}"`).join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...cols.map((c) => row[c]));
    }
    out.close();
  } else problems.push('The database export is missing.');
  const current = software();
  const differences = Object.entries(manifest.software).filter(([k, v]) => k !== 'git_uncommitted_files' && v !== current[k]).map(([k, v]) => `${k}: archived ${v}, this computer ${current[k]}`);
  const report = { snapshot: id, restored_to: target, files_restored: restored, files_expected: manifest.files.length, ok: !problems.length && restored === manifest.files.length, problems, software_differences: differences, unresolved: manifest.unresolved_dependencies };
  fs.writeFileSync(path.join(target, 'RESTORE-REPORT.md'), [`# Restored copy of ${id}`, report.ok ? 'All files restored and hash-verified.' : 'INCOMPLETE: see problems.', '',
    '## Open it', '```powershell', `cd "${target}"`, 'npm.cmd run setup', '$env:PORT=5180; npm.cmd start', '```', 'The approved video in storage/media/exports is the authoritative output; a re-render may not be pixel-identical.', '',
    '## Problems', ...(problems.length ? problems : ['none']).map((p) => `- ${p}`), '', '## Software differences', ...(differences.length ? differences : ['none']).map((p) => `- ${p}`), '', '## Known limits', ...manifest.unresolved_dependencies.map((u) => `- ${u.item}: ${u.why}`)].join('\n'));
  audit('archive.restored', { id, ok: report.ok, target }, manifest.project_id);
  return report;
}

// ---------- backups (copies to folders you configure; never deletes anything at the destination) ----------
let backingUp = false;
async function mirror(srcDir, destDir, { hash = false } = {}, tally) {
  for (const src of walk(srcDir, (p, e) => e.name.startsWith('.staging') || e.name.endsWith('.part'))) {
    const dest = path.join(destDir, path.relative(srcDir, src));
    const s = fs.statSync(src);
    const d = fs.existsSync(dest) ? fs.statSync(dest) : null;
    let same = d && d.size === s.size && d.mtimeMs >= s.mtimeMs - 2000;
    if (same && hash) same = await sha256File(src) === await sha256File(dest);
    if (same) { tally.unchanged++; continue; }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (d) {
      fs.chmodSync(dest, 0o644);
      // keep the earlier copy: a damaged or encrypted source must not silently replace a good backup
      const old = path.join(destDir, '..', 'previous-versions', path.basename(destDir), `${path.relative(srcDir, src)}.${Math.round(d.mtimeMs)}`);
      fs.mkdirSync(path.dirname(old), { recursive: true }); fs.copyFileSync(dest, old);
    }
    await fs.promises.copyFile(src, dest);
    if (await sha256File(dest) !== await sha256File(src)) throw new Error(`Copy verification failed: ${path.relative(srcDir, src)}`);
    tally.copied++; tally.bytes += s.size;
  }
}
export async function runBackup() {
  const { destinations } = config().backup;
  if (!destinations.length) throw new StdError(400, 'No backup destination is configured.');
  if (backingUp) throw new StdError(409, 'A backup is already running.');
  backingUp = true;
  const results = [];
  try {
    for (const dest of destinations) {
      const tally = { destination: dest, copied: 0, unchanged: 0, bytes: 0, ok: false };
      try {
        const base = path.resolve(dest);
        if (posix(base).startsWith(posix(STORAGE_DIR)) || posix(base).startsWith(posix(archiveRoot()))) throw new Error('A backup cannot be inside the folder it backs up.');
        fs.mkdirSync(base, { recursive: true });
        await mirror(archiveRoot(), path.join(base, 'archive'), {}, tally);
        await mirror(MEDIA_DIR, path.join(base, 'media'), {}, tally);
        await mirror(EVIDENCE_DIR, path.join(base, 'evidence'), {}, tally);
        const stamp = now().replace(/[:.]/g, '-').slice(0, 19);
        const dbDir = path.join(base, 'databases', stamp); fs.mkdirSync(dbDir, { recursive: true });
        for (const [name, handle] of [['studio.sqlite', db], ['governance.sqlite', gdb]]) {
          const file = path.join(dbDir, name);
          handle.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
          const copy = new DatabaseSync(file, { readOnly: true });
          const check = copy.prepare('PRAGMA integrity_check').get(); copy.close();
          if (Object.values(check)[0] !== 'ok') throw new Error(`${name} backup failed its integrity check.`);
        }
        tally.ok = true;
        try { const s = fs.statfsSync(base); tally.free_gb = Math.round((s.bavail * s.bsize) / 1e9); } catch { /* not supported */ }
        tally.same_drive = path.parse(base).root.toLowerCase() === path.parse(STORAGE_DIR).root.toLowerCase();
      } catch (e) { tally.error = e.message; }
      results.push(tally);
    }
    const rec = addDoc('backup', 0, { at: now(), ok: results.every((r) => r.ok), results, note: 'Signing key and API keys (storage/secrets*.json) are not backed up. Keep your own safe copy.' });
    audit('backup.run', { ok: rec.ok });
    if (rec.ok) for (const a of docs('approval')) if (a.archive_status === 'archived') { const row = gone('SELECT data FROM g_docs WHERE id=?', a.id); grun('UPDATE g_docs SET data=? WHERE id=?', JSON.stringify({ ...JSON.parse(row.data), backup_status: `backed up ${rec.at}` }), a.id); }
    return rec;
  } finally { backingUp = false; }
}
/** Restore test: verify every snapshot inside each backup copy. */
export async function testBackups() {
  const out = [];
  for (const dest of config().backup.destinations) {
    const root = path.join(path.resolve(dest), 'archive');
    const dir = path.join(root, 'snapshots');
    const ids = fs.existsSync(dir) ? fs.readdirSync(dir).filter((d) => /^P\d+-v\d+-[0-9a-f]{8}$/.test(d)) : [];
    for (const id of ids) out.push({ destination: dest, id, ...(await verifySnapshot(id, root)) });
    if (!ids.length) out.push({ destination: dest, id: null, ok: false, problems: ['No snapshot in this backup to test.'] });
  }
  const rec = addDoc('backup-test', 0, { at: now(), ok: out.length > 0 && out.every((x) => x.ok), results: out });
  audit('backup.tested', { ok: rec.ok });
  return rec;
}
export function backupStatus() {
  const cfg = config().backup;
  const last = docs('backup')[0] || null; const test = docs('backup-test')[0] || null;
  const drives = new Set([path.parse(STORAGE_DIR).root.toLowerCase(), ...cfg.destinations.map((d) => path.parse(path.resolve(d)).root.toLowerCase())]);
  const age = last ? (Date.now() - Date.parse(last.at)) / 36e5 : null;
  const warnings = [
    !cfg.destinations.length && 'No backup destination configured: there is only ONE copy of your work (plus git for part of it).',
    cfg.destinations.length === 1 && '3-2-1: only 2 copies. Add a third, off-site.',
    cfg.destinations.length > 0 && drives.size < 2 && '3-2-1: every copy is on the same drive. Use an external drive or off-site storage.',
    cfg.destinations.length > 0 && (!last || age > cfg.everyHours) && 'A backup is due.',
    last && !last.ok && `The last backup failed: ${last.results.filter((r) => !r.ok).map((r) => r.error).join('; ')}`,
    cfg.destinations.length > 0 && (!test || (Date.now() - Date.parse(test.at)) / 864e5 > cfg.verifyEveryDays) && 'A restore test is due.',
    test && !test.ok && 'The last restore test failed.',
  ].filter(Boolean);
  let free = null; try { const s = fs.statfsSync(STORAGE_DIR); free = Math.round((s.bavail * s.bsize) / 1e9); } catch { /* not supported */ }
  return { config: cfg, last, test, warnings, running: backingUp, free_gb: free, archive_root: archiveRoot(), restore_root: restoreRoot() };
}
/** Runs a due backup when automatic backups are switched on (checked hourly while the server runs). */
export function scheduleBackups() {
  const tick = () => {
    const c = config().backup; const last = docs('backup')[0];
    if (c.auto && c.destinations.length && (!last || Date.now() - Date.parse(last.at) > c.everyHours * 36e5)) runBackup().catch((e) => audit('backup.error', { error: e.message }));
  };
  setInterval(tick, 3600e3).unref();
  setTimeout(tick, 60e3).unref();
}
export const projectApprovals = (projectId) => (one('SELECT id FROM episodes WHERE id=?', projectId) ? docs('approval', projectId) : []);
