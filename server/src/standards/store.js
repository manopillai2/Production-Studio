// Governance records (evidence, screening, approvals, incidents, settings) in their own database.
// It is NOT committed to git (it can hold invoice details), unlike studio.sqlite.
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { STORAGE_DIR, ROOT_DIR } from '../paths.js';

export const GOV_DB_PATH = path.join(STORAGE_DIR, 'governance.sqlite');
export const EVIDENCE_DIR = path.join(STORAGE_DIR, 'evidence');
export const SCREEN_DIR = path.join(STORAGE_DIR, 'screening');
export const REFERENCE_DIR = path.join(STORAGE_DIR, 'screening-references');
export const INCIDENT_DIR = path.join(STORAGE_DIR, 'incidents');
fs.mkdirSync(STORAGE_DIR, { recursive: true });

export const gdb = new DatabaseSync(GOV_DB_PATH);
gdb.exec(`PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS g_docs (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, project_id INTEGER DEFAULT 0,
  key TEXT DEFAULT '', data TEXT NOT NULL DEFAULT '{}', created_at TEXT, updated_at TEXT);
CREATE INDEX IF NOT EXISTS idx_gdocs ON g_docs(type, project_id, key);
CREATE TABLE IF NOT EXISTS g_assets (id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT NOT NULL, version INTEGER NOT NULL,
  rel_path TEXT NOT NULL, sha256 TEXT NOT NULL, size INTEGER, mtime REAL, category TEXT, name TEXT, provider TEXT, approval TEXT,
  meta TEXT DEFAULT '{}', first_seen TEXT, last_seen TEXT, state TEXT DEFAULT 'current');
CREATE INDEX IF NOT EXISTS idx_gassets ON g_assets(rel_path, state);
CREATE TABLE IF NOT EXISTS g_audit (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT, action TEXT, project_id INTEGER, detail TEXT);
`);

export class StdError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
export const now = () => new Date().toISOString();
export const gall = (sql, ...p) => gdb.prepare(sql).all(...p);
export const gone = (sql, ...p) => gdb.prepare(sql).get(...p);
export const grun = (sql, ...p) => gdb.prepare(sql).run(...p);

export function audit(action, detail = {}, projectId = 0) {
  grun('INSERT INTO g_audit(ts,action,project_id,detail) VALUES(?,?,?,?)', now(), action, projectId, JSON.stringify(detail).slice(0, 4000));
}

// ---------- generic documents ----------
const out = (r) => r && { id: r.id, type: r.type, project_id: r.project_id, key: r.key, created_at: r.created_at, updated_at: r.updated_at, ...JSON.parse(r.data) };
export const doc = (type, projectId = 0, key = '') => out(gone('SELECT * FROM g_docs WHERE type=? AND project_id=? AND key=? ORDER BY id DESC', type, projectId, key));
export const docById = (id) => out(gone('SELECT * FROM g_docs WHERE id=?', id));
export const docs = (type, projectId = null) => (projectId == null
  ? gall('SELECT * FROM g_docs WHERE type=? ORDER BY id DESC', type)
  : gall('SELECT * FROM g_docs WHERE type=? AND project_id=? ORDER BY id DESC', type, projectId)).map(out);
const clean = (data) => { const { id, type, project_id, key, created_at, updated_at, ...rest } = data || {}; return rest; };
export function addDoc(type, projectId, data, key = '') {
  const r = grun('INSERT INTO g_docs(type,project_id,key,data,created_at,updated_at) VALUES(?,?,?,?,?,?)', type, projectId, key, JSON.stringify(clean(data)), now(), now());
  return docById(Number(r.lastInsertRowid));
}
/** Create or merge the single document of this type/project/key. */
export function putDoc(type, projectId, data, key = '') {
  const prev = doc(type, projectId, key);
  if (!prev) return addDoc(type, projectId, data, key);
  grun('UPDATE g_docs SET data=?, updated_at=? WHERE id=?', JSON.stringify({ ...clean(prev), ...clean(data) }), now(), prev.id);
  return docById(prev.id);
}

// ---------- configurable standards ----------
export const DEFAULT_CONFIG = {
  // Starting values chosen by the studio, NOT scientific limits. Change them per project or here.
  defaultAgeGroup: '2-4',
  ageGroups: {
    '0-2': { label: 'Babies and young toddlers (under 2)', minShotSeconds: 4, maxActors: 2, maxProps: 1, maxWordsPerLine: 6, tempo: [70, 95], minRepetition: 0.4, note: 'Paediatric guidance generally advises very little screen use at this age, apart from shared viewing.' },
    '2-4': { label: 'Toddlers and preschoolers (2–4)', minShotSeconds: 2, maxActors: 3, maxProps: 2, maxWordsPerLine: 9, tempo: [75, 115], minRepetition: 0.25, note: '' },
    '4-6': { label: 'Older preschoolers (4–6)', minShotSeconds: 1.8, maxActors: 4, maxProps: 3, maxWordsPerLine: 12, tempo: [80, 125], minRepetition: 0.15, note: '' },
  },
  delivery: { minHeight: 2160, fps: 30, maxTruePeakDb: -1, loudnessLufs: [-20, -12], minEndingSeconds: 1.2 },
  screening: {
    lyricNgram: 6, imageHashDistance: 8, frameEverySeconds: 10, maxFrames: 40, rescreenDays: 180,
    providers: [
      { id: 'local', label: 'Local checks (hashes, text overlap, reference folder)', enabled: true, implemented: true, estimatedCostPerItem: 0 },
      { id: 'acrcloud', label: 'ACRCloud audio recognition', enabled: false, implemented: false, estimatedCostPerItem: null },
      { id: 'google-vision', label: 'Google Cloud Vision Web Detection', enabled: false, implemented: false, estimatedCostPerItem: null },
      { id: 'tineye', label: 'TinEye reverse image search', enabled: false, implemented: false, estimatedCostPerItem: null },
      { id: 'copyscape', label: 'Copyscape text matching', enabled: false, implemented: false, estimatedCostPerItem: null },
      { id: 'manual', label: 'Manual search (Google Lens, web search, YouTube)', enabled: true, implemented: true, estimatedCostPerItem: 0 },
    ],
  },
  budgets: { externalApiMonthly: 0, approvalRequiredAbove: 0 },
  archive: { root: '', restoreRoot: '', protection: 'readonly', retentionYears: 10, wormNote: '' },
  backup: { destinations: [], auto: false, everyHours: 24, verifyEveryDays: 30 },
  reviews: { policyReviewDays: 90 },
};

const merge = (a, b) => (b && typeof b === 'object' && !Array.isArray(b) && a && typeof a === 'object' && !Array.isArray(a)
  ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, k in b ? merge(a[k], b[k]) : a[k]]))
  : b === undefined ? a : b);

export function config() { return merge(DEFAULT_CONFIG, doc('config')?.value || {}); }
export function saveConfig(patch, why = '') {
  const prev = doc('config')?.value || {};
  const value = merge(prev, patch || {});
  if (!['readonly', 'external-worm'].includes(merge(DEFAULT_CONFIG, value).archive.protection)) throw new StdError(400, 'archive.protection must be "readonly" or "external-worm".');
  addDoc('config-history', 0, { value: prev, why });
  putDoc('config', 0, { value });
  audit('config.changed', { patch, why });
  return config();
}
export const archiveRoot = () => path.resolve(config().archive.root || path.join(STORAGE_DIR, 'archive'));
export const restoreRoot = () => path.resolve(config().archive.restoreRoot || path.join(ROOT_DIR, '..', 'Production Studio Restores'));

// ---------- hashing ----------
export function sha256File(file) {
  return new Promise((resolve, reject) => {
    const h = crypto.createHash('sha256');
    fs.createReadStream(file).on('data', (d) => h.update(d)).on('error', reject).on('end', () => resolve(h.digest('hex')));
  });
}
export const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
export function walk(dir, skip = () => false, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (skip(p, e)) continue;
    if (e.isDirectory()) walk(p, skip, acc); else if (e.isFile()) acc.push(p);
  }
  return acc;
}
export const posix = (p) => p.split(path.sep).join('/');
