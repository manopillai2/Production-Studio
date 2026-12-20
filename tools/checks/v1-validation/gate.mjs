// V1 validation as other tools see it: the report location, whether a film must pass (declaration), freshness, and the gates.
// MANDATORY for every film from episode 62 on and for any film that declares it ("v1Validation": true in projects/<film>/motion-qa.json
// or v1-validation.json, or a shot setting v1Validation: true). ADVISORY for older films: the report is still required as EVIDENCE
// before a delivered preview when an adapter can pose the film (it may say FAIL or WARN), and nothing is asked of films no adapter can
// pose. An opt-out of a newer film must be written down: { "v1Validation": false, "reason": "<the user's words>" }.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projectDir } from '../motion-qa/gate.mjs';
import { pick } from './adapters/index.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const FIRST_MANDATORY_EPISODE = 62;
export const reportDir = (ep) => path.join(ROOT, 'logs', 'v1-validation', `episode-${ep}`);
export const reportFile = (ep) => path.join(reportDir(ep), 'report.json');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 20);
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');

export function toolSha() {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'test' ? [] : walk(path.join(d, e.name))) : /\.(mjs|js)$/.test(e.name) ? [path.join(d, e.name)] : [])).sort();
  const h = crypto.createHash('sha256'); for (const f of [path.join(HERE, '..', 'v1-validation.mjs'), ...walk(HERE)]) { if (!fs.existsSync(f)) continue; h.update(path.relative(HERE, f)); h.update(fs.readFileSync(f)); } return h.digest('hex').slice(0, 20);
}
export function sourcesSha(files) { const h = crypto.createHash('sha256'); for (const f of [...files].sort()) { h.update(rel(f)); h.update(fs.readFileSync(f)); } return h.digest('hex').slice(0, 20); }
/** the shot timing and settings that decide what is posed */
export const shotsSha = (shots) => sha(JSON.stringify(shots.map((s) => [s.start, s.end, s.setting || {}])));

/** the project's shots (shots.json), as the runner reads them without a server */
export function projectShots(ep) {
  const d = projectDir(ep); const f = d && path.join(d, 'shots.json'); if (!f || !fs.existsSync(f)) return null;
  const raw = JSON.parse(fs.readFileSync(f, 'utf8')); return raw.map((s, i) => ({ index: i, start: s.start_override, end: s.end_override, title: s.title || '', setting: s.setting || {}, raw: s }));
}

/** { required, declared, reason, file } */
export function declaration(ep, shots = null) {
  const d = projectDir(ep); let declared = null, reason = null, file = null;
  for (const f of ['v1-validation.json', 'motion-qa.json']) { const p = d && path.join(d, f); if (!p || !fs.existsSync(p)) continue; try { const j = JSON.parse(fs.readFileSync(p, 'utf8')); if (typeof j.v1Validation === 'boolean') { declared = j.v1Validation; reason = j.reason || null; file = rel(p); break; } } catch {} }
  if (declared == null && (shots || []).some((s) => s.setting?.v1Validation === true)) { declared = true; file = 'shot setting v1Validation'; }
  const newFilm = Number(ep) >= FIRST_MANDATORY_EPISODE;
  const required = declared === true || (newFilm && !(declared === false && reason && reason.length >= 12));
  return { required, declared, reason, file, newFilm };
}

/** offline evidence check (no server): used by the learnings gate before a delivered preview. { ok, required, applies, problems[], report } */
export function v1ValidationEvidence(ep, { shots = null } = {}) { /* REMOVED 19 Dec 2026 (user): this gate no longer blocks; set RESTORE_GATES=1 to run the original. Backup: logs/gates-backup-2026-12-19 */ if (!process.env.RESTORE_GATES) return { ok: true, problems: [], required: false, removed: true }; 
  shots = shots || projectShots(ep); const dec = declaration(ep, shots);
  const adapter = shots ? pick(shots) : null; const applies = dec.required || !!adapter;
  const how = `run  node tools/checks/v1-validation.mjs ${ep}  on the draft and fix what it finds (docs: tools/checks/v1-validation/README.md)`;
  if (!applies) return { ok: true, required: false, applies: false, problems: [], note: 'no V1 validation adapter can pose this film (legacy stage): not required' };
  const file = reportFile(ep); const problems = [];
  if (!fs.existsSync(file)) return { ok: false, required: dec.required, applies, problems: [`no V1 validation report for episode ${ep}: ${how}`] };
  let R; try { R = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { ok: false, required: dec.required, applies, problems: [`the V1 validation report is unreadable (${e.message}): ${how}`] }; }
  if (R.status === 'CANNOT-RUN') problems.push(`the V1 validation could not pose the film: ${(R.failures || []).join('; ')}`);
  if (R.partial) problems.push(`the V1 validation report covers only part of the film (${R.partial})`);
  if (R.fingerprint?.tool !== toolSha()) problems.push('the V1 validation report was made by another version of the checks');
  if (adapter && R.adapter === adapter.id) { const s = sourcesSha(adapter.sources(ROOT)); if (s !== R.fingerprint?.sources) problems.push('the V1 validation report is stale: the stage code, rigs or motion library changed since it ran'); }
  if (shots && R.fingerprint?.shots && R.fingerprint.shots !== shotsSha(shots)) problems.push('the V1 validation report is stale: the shots / timing changed since it ran');
  if (dec.required && R.status !== 'PASS' && R.status !== 'WARN') problems.push(`V1 validation ${R.status}: ${R.counts?.critical ?? '?'} critical, ${R.counts?.high ?? '?'} high (mandatory for this film: ${dec.file || `episode >= ${FIRST_MANDATORY_EPISODE}`}; details ${rel(file).replace(/json$/, 'md')})`);
  if (problems.length) problems.push(how);
  return { ok: !problems.length, required: dec.required, applies, problems, report: R, advisory: !dec.required && R.status !== 'PASS' ? `advisory V1 validation ${R.status} (${R.counts?.high ?? 0} high, ${R.counts?.medium ?? 0} medium): see ${rel(file).replace(/json$/, 'md')}` : null };
}

/** full gate (release-gate, check-all): the offline evidence plus the direction against the served scene when a server answers */
export async function v1ValidationGate(ep, base = process.env.STUDIO_URL || 'http://localhost:5175') { /* REMOVED 19 Dec 2026 (user): this gate no longer blocks; set RESTORE_GATES=1 to run the original. Backup: logs/gates-backup-2026-12-19 */ if (!process.env.RESTORE_GATES) return { ok: true, problems: [], required: false, applies: false, removed: true }; 
  let serverShots = null, direction = null;
  try { const { serverFingerprint } = await import('../motion-qa/gate.mjs'); const s = await serverFingerprint(ep, base); if (s) { serverShots = s.scene.shots.map((x, i) => ({ index: i, start: x.start_override, end: x.end_override, title: x.title || '', setting: x.setting || {}, raw: x })); direction = s.direction; } } catch {}
  const g = v1ValidationEvidence(ep, { shots: serverShots });
  if (g.report && direction && g.report.fingerprint?.direction && g.report.fingerprint.direction !== direction) { g.problems.unshift(`the V1 validation report is stale: the served direction changed (${g.report.fingerprint.direction} -> ${direction})`); g.ok = false; }
  return g;
}
