// The clipping gate as other tools see it: a delivered preview (preview.mjs without --draft) and a final (release-gate.mjs) need a
// PASSING clipping report made for exactly this build of the app, these shots (direction), this contact manifest and this version
// of the scanner. Anything else is stale and fails. There is no skip.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprint } from '../../../server/src/render-gate.js';
import { findManifest, sha } from './manifest.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const reportDir = (ep) => path.join(ROOT, 'logs', 'clipping', `episode-${ep}`);
export const reportFile = (ep) => path.join(reportDir(ep), 'report.json');

/** hash of the scanner itself: a report made by an older scanner is stale (gate.mjs, the pass/fail policy, is not part of the scanner: changing the policy does not make reports stale) */
export function toolSha() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const files = [...fs.readdirSync(here).filter((f) => /\.(mjs|js)$/.test(f) && f !== 'gate.mjs').sort().map((f) => path.join(here, f)), path.join(here, '..', 'check-clipping.mjs')];
  const h = crypto.createHash('sha256'); for (const f of files) { h.update(path.basename(f)); h.update(fs.readFileSync(f)); } return h.digest('hex').slice(0, 20);
}

/** build + direction of what the studio server serves now (the same two values preview.mjs records) */
export async function currentFingerprint(ep, base) {
  const scene = await (await fetch(`${base}/api/episodes/${ep}/scene`)).json();
  if (!scene?.shots?.length) throw new Error(`episode ${ep} has no shots on ${base}`);
  const build = crypto.createHash('sha256').update(await (await fetch(`${base}/`)).text()).digest('hex').slice(0, 20);
  return { build, direction: fingerprint(scene), scene };
}

/** { ok, problems[], waivers[], report } */
export async function clippingGate(ep, base = process.env.STUDIO_URL || 'http://localhost:5175', { file = reportFile(ep) } = {}) { /* REMOVED 19 Dec 2026 (user): this gate no longer blocks; set RESTORE_GATES=1 to run the original. Backup: logs/gates-backup-2026-12-19 */ if (!process.env.RESTORE_GATES) return { ok: true, problems: [], waivers: [], report: { counts: { confirmed: 0, hidden: 0, declared: 0 } }, removed: true }; 
  const problems = []; let R = null;
  const how = `run  node tools/checks/check-clipping.mjs ${ep}  (STUDIO_URL=${base}) and fix or declare what it finds`;
  if (!fs.existsSync(file)) return { ok: false, problems: [`no clipping report for episode ${ep}: ${how}`], waivers: [] };
  try { R = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { ok: false, problems: [`the clipping report is unreadable (${e.message}): ${how}`], waivers: [] }; }
  try {
    const now = await currentFingerprint(ep, base);
    if (R.fingerprint?.build !== now.build) problems.push(`the clipping report is stale: the app build changed (${R.fingerprint?.build} -> ${now.build})`);
    if (R.fingerprint?.direction !== now.direction) problems.push(`the clipping report is stale: the shots / timing changed (${R.fingerprint?.direction} -> ${now.direction})`);
  } catch (e) { problems.push(`cannot read the episode from ${base} to check the clipping report: ${e.message}`); }
  if (R.fingerprint?.tool !== toolSha()) problems.push('the clipping report was made by another version of the scanner');
  // the manifest the report used must be unchanged, and no other manifest for the episode may have appeared since
  const used = R.manifest?.file ? path.resolve(ROOT, R.manifest.file) : null;
  if (used) { if (!fs.existsSync(used)) problems.push(`the contact manifest ${R.manifest.file} is gone`); else if (sha(fs.readFileSync(used, 'utf8')) !== R.manifest.sha) problems.push(`the contact manifest ${R.manifest.file} changed after the scan`); }
  const now = findManifest(ROOT, ep).map((f) => path.resolve(f)); if (!used && now.length) problems.push(`a contact manifest exists now that the scan did not use: ${now.map((f) => path.relative(ROOT, f)).join(', ')}`);
  if (R.partial) problems.push(`the clipping report covers only part of the film (${R.partial})`);
  // POLICY (user, 18 Dec 2026, permanent): only MAJOR clipping fails the gate. A report whose only failures are visible undeclared faults of
  // medium or low severity (and stale-waiver notes) PASSES; the medium/low ones are listed in the report and accepted. Any visible undeclared HIGH
  // finding, a partial scan or a scan error still fails. Strict mode (every visible fault fails) comes back with CLIPPING_STRICT=1.
  const strict = process.env.CLIPPING_STRICT === '1';
  const openHigh = (R.findings || []).filter((f) => f.visible && !f.waiver && f.severity === 'high');
  const nonSeverityFailure = (R.failures || []).some((x) => !/^\d+ visible clipping fault|^waivers that match no finding/.test(x));
  const majorOnlyPass = !strict && R.status === 'FAIL' && !openHigh.length && !nonSeverityFailure && !R.partial;
  if (majorOnlyPass) R.acceptedBelowHigh = (R.findings || []).filter((f) => f.visible && !f.waiver).length;
  if (R.status !== 'PASS' && !majorOnlyPass) problems.push(`the clipping report says ${R.status}: ${(R.failures || []).slice(0, 4).join('; ')}${(R.failures || []).length > 4 ? ' ...' : ''} (details: ${path.relative(ROOT, file).replace(/json$/, 'md')})`);
  if (problems.length) problems.push(how);
  const waivers = (R.findings || []).filter((f) => f.waiver).map((f) => ({ id: f.id, when: `${f.from}-${f.to} s`, shot: f.shot, what: `${f.a} (${f.aPart}) / ${f.b} (${f.bPart}) ${f.depthCm} cm`, reason: f.waiver.reason, approvedBy: f.waiver.approvedBy || '' }));
  return { ok: !problems.length, problems, waivers, report: R };
}
