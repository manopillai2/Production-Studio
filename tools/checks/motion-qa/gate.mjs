// Motion QA as other tools see it: where the report lives, the project config, the fingerprint, and the preview gate.
// A delivered preview (preview.mjs without --draft) of a film that declares humanMotion needs a PASSING, complete motion-qa report made
// for exactly this direction (shots/timing), app build, motion sources (stage code, rigs, clip library), tool version and config.
// Films that do not declare humanMotion are not gated (legacy films unaffected). DRAFT previews are never gated.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fingerprint } from '../../../server/src/render-gate.js';
import { pick } from './adapters/index.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const reportDir = (ep) => path.join(ROOT, 'logs', 'motion-qa', `episode-${ep}`);
export const reportFile = (ep) => path.join(reportDir(ep), 'report.json');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 20);

/** the project folder of an episode: the one whose motion-qa.json or clipping-contacts.json names it, else projects/ep<N>-* */
export function projectDir(ep) {
  const dir = path.join(ROOT, 'projects');
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    for (const f of ['motion-qa.json', 'clipping-contacts.json']) { const p = path.join(dir, d.name, f); try { if (fs.existsSync(p) && String(JSON.parse(fs.readFileSync(p, 'utf8')).episode) === String(ep)) return path.join(dir, d.name); } catch {} }
  }
  const m = fs.readdirSync(dir).find((d) => new RegExp(`^ep0*${ep}-`).test(d)); return m ? path.join(dir, m) : null;
}
/** projects/<folder>/motion-qa.json: { episode, humanMotion: bool, adapter?, stage?: 'v1'|'natural'|'auto', intent?: { lens: [[from, to, who]] } } */
export function loadConfig(ep) {
  const d = projectDir(ep); const file = d && path.join(d, 'motion-qa.json');
  if (!file || !fs.existsSync(file)) return { file: null, sha: null, humanMotion: false };
  const text = fs.readFileSync(file, 'utf8'); const j = JSON.parse(text);
  if (String(j.episode) !== String(ep)) throw new Error(`${path.relative(ROOT, file)}: "episode" is ${j.episode}, expected ${ep}`);
  return { ...j, file: path.relative(ROOT, file).replace(/\\/g, '/'), sha: sha(text), humanMotion: j.humanMotion === true };
}
/** a film uses the human motion system when its config says so or a shot selects a natural stage */
export const declaresHumanMotion = (shots, cfg) => !!cfg?.humanMotion || (shots || []).some((s) => s.setting?.humanMotion || s.setting?.manger58Move === 'natural');

export function toolSha() {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.(mjs|js)$/.test(e.name) ? [path.join(d, e.name)] : [])).sort();
  const h = crypto.createHash('sha256'); for (const f of [path.join(HERE, '..', 'motion-qa.mjs'), ...walk(HERE)]) { h.update(path.relative(HERE, f)); h.update(fs.readFileSync(f)); } return h.digest('hex').slice(0, 20);
}
export function sourcesSha(files) { const h = crypto.createHash('sha256'); for (const f of [...files].sort()) { h.update(path.relative(ROOT, f).replace(/\\/g, '/')); h.update(fs.readFileSync(f)); } return h.digest('hex').slice(0, 20); }

/** build + direction + scene of what the studio server serves now (null when the server cannot be reached) */
export async function serverFingerprint(ep, base, timeoutMs = 4000) {
  try {
    const get = async (u) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), timeoutMs); try { return await fetch(u, { signal: c.signal }); } finally { clearTimeout(t); } };
    const scene = await (await get(`${base}/api/episodes/${ep}/scene`)).json(); if (!scene?.shots?.length) return null;
    const build = sha(await (await get(`${base}/`)).text());
    return { build, direction: fingerprint(scene), scene };
  } catch { return null; }
}

/** { ok, required, problems[], report } for preview.mjs (and release tools) */
export async function motionQaGate(ep, base = process.env.STUDIO_URL || 'http://localhost:5175', { file = reportFile(ep) } = {}) { /* REMOVED 19 Dec 2026 (user): this gate no longer blocks; set RESTORE_GATES=1 to run the original. Backup: logs/gates-backup-2026-12-19 */ if (!process.env.RESTORE_GATES) return { ok: true, problems: [], required: false, removed: true }; 
  const how = `run  node tools/checks/motion-qa.mjs ${ep}  (with the studio server up at ${base}) and fix what it finds`;
  let cfg; try { cfg = loadConfig(ep); } catch (e) { return { ok: false, required: true, problems: [`the motion-qa config is not valid: ${e.message}`] }; }
  const now = await serverFingerprint(ep, base);
  if (!now) return { ok: !cfg.humanMotion, required: cfg.humanMotion, problems: cfg.humanMotion ? [`cannot read episode ${ep} from ${base} to check the motion-qa report`] : [] };
  const required = declaresHumanMotion(now.scene.shots, cfg);
  if (!required) return { ok: true, required: false, problems: [] };
  const problems = []; let R = null;
  if (!fs.existsSync(file)) return { ok: false, required, problems: [`no motion-qa report for episode ${ep}: ${how}`] };
  try { R = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { ok: false, required, problems: [`the motion-qa report is unreadable (${e.message}): ${how}`] }; }
  if (R.fingerprint?.direction !== now.direction) problems.push(`the motion-qa report is stale: the shots / timing changed (${R.fingerprint?.direction || 'none'} -> ${now.direction})`);
  if (R.fingerprint?.build !== now.build) problems.push(`the motion-qa report is stale: the app build changed (${R.fingerprint?.build || 'none'} -> ${now.build})`);
  if (R.fingerprint?.tool !== toolSha()) problems.push('the motion-qa report was made by another version of the tool');
  if ((R.fingerprint?.config || null) !== (cfg.sha || null)) problems.push(`the motion-qa config changed after the report (${cfg.file || 'removed'})`);
  const adapter = pick(now.scene.shots, cfg.adapter);
  if (!adapter) problems.push('no motion-qa adapter can pose this film: write one (docs/animation/QA.md "Adding an adapter")');
  else { const files = adapter.sources(ROOT, R.stageKey); const s = files.length ? sourcesSha(files) : null; if (s !== R.fingerprint?.sources) problems.push('the motion-qa report is stale: the stage code, rigs or clip library changed'); }
  if (R.partial) problems.push(`the motion-qa report covers only part of the film (${R.partial})`);
  if (R.status !== 'PASS') problems.push(`the motion-qa report says ${R.status}: ${R.counts?.critical ?? '?'} critical, ${R.counts?.high ?? '?'} high (details: ${path.relative(ROOT, file).replace(/json$/, 'md')})`);
  if (problems.length) problems.push(how);
  return { ok: !problems.length, required, problems, report: R };
}
