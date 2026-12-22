// Production rounds (user, 22 Dec 2026): ONE state file for every episode that the orchestration code reads before any model handoff
// or preview. A round = from the user's own feedback (or the start) to the delivered preview. Per round:
//   - at most ONE Fable creative handoff (limits.fable_handoffs_per_round) and limits.max_helper_handoffs_per_round helper handoffs;
//   - every helper handoff must be a REGISTERED handoff (made by context.mjs, which writes it here with its episode): the agent guard
//     finds the handoff id in the prompt, whatever the path style, and refuses an unidentified Fable call;
//   - the creative plan (PLAN.md) is hash-locked at its first passing plan check; Opus records deviations in DEVIATIONS.md instead;
//   - after the delivered preview (Preview V1 of the round) everything stops: no handoff, no Agent call, no preview or diagnostic for the
//     episode until the user's own words open the next round (`node tools/orchestration/rounds.mjs feedback <ep> "<their words>"`,
//     also done by `preview.mjs --feedback`). The same words never open a second round.
// No model calls; plain JSON. ORCH_LOG_DIR is the isolated-test hook (lib.mjs).
//   node tools/orchestration/rounds.mjs status <ep> | feedback <ep> "<user words>"
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { LOG_DIR, config } from './lib.mjs';
import * as budget from '../budget/budget.mjs';

const FILE = () => path.join(LOG_DIR, 'rounds.json');
const now = () => new Date().toISOString();
const h = (s) => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 16);
function load() { try { return JSON.parse(fs.readFileSync(FILE(), 'utf8')); } catch { return { episodes: {}, handoffs: {} }; } }
function save(s) { fs.mkdirSync(LOG_DIR, { recursive: true }); const t = `${FILE()}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify(s, null, 1)); for (let i = 0; i < 8; i++) { try { fs.renameSync(t, FILE()); return; } catch (e) { if (i === 7) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); } } }
const fresh = (round = 1) => ({ round, fable: 0, helpers: 0, delivered: false, planSha: null, opened: now(), words: [] });
function mut(fn) { const s = load(); const r = fn(s); save(s); return r; }
const ep_ = (s, ep) => (s.episodes[String(Number(ep))] ||= fresh());
export const limits = () => { const l = config().limits || {}; return { fable: l.fable_handoffs_per_round ?? 1, helpers: l.max_helper_handoffs_per_round ?? 2 }; };

export function status(ep) { return load().episodes[String(Number(ep))] || null; }
/** The user's own words open the next round (idempotent per words). Budgeted episodes restart their counters too. */
export function feedback(ep, words) {
  if (!String(words || '').trim()) return { opened: false, msg: 'no words: a round opens only from the user\'s own feedback' };
  const id = h(words);
  const r = mut((s) => { const e = ep_(s, ep); if ((e.words || []).includes(id) || (s.used || []).includes(`${Number(ep)}:${id}`)) return { opened: false, msg: 'these words already opened a round: they cannot open another one' };
    const next = fresh(e.round + 1); next.words = [id]; next.fableArch = !!e.fableArch; s.used = [...(s.used || []), `${Number(ep)}:${id}`]; s.episodes[String(Number(ep))] = next; return { opened: true, msg: `round ${next.round} opened for episode ${ep}` }; });
  if (r.opened && budget.isEnforced(ep)) budget.feedback(ep, words);
  return r;
}
/** Register a handoff written by context.mjs. Refused after the delivered preview of the round. */
export function register(id, ep, role) {
  return mut((s) => { const e = ep_(s, ep); if (e.delivered) return { ok: false, msg: stopMsg(ep) }; s.handoffs[id] = { ep: Number(ep), role, round: e.round, at: now(), used: false }; return { ok: true }; });
}
export const stopMsg = (ep) => `HARD STOP: Preview V1 of this round is delivered for episode ${ep}. No model handoff, Agent call, preview or diagnostic until the user's own feedback opens the next round: node tools/orchestration/rounds.mjs feedback ${ep} "<their exact words>" (or preview.mjs ${ep} --feedback "<their words>").`;
/** Find a registered handoff id in an Agent prompt, independent of slashes, case and surrounding path. */
export function findHandoff(prompt) {
  const s = load(); const ids = String(prompt || '').match(/\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-[a-z_]+(?:-[a-z0-9]+)*/gi) || [];
  for (const raw of ids) { const k = Object.keys(s.handoffs).find((x) => x.toLowerCase() === raw.toLowerCase()); if (k) return { id: k, ...s.handoffs[k] }; }
  return null;
}
/** Decide an Agent call that carries a registered handoff; spends the handoff (single use) and the round counters when allowed. */
export function claim(id, { fable }) {
  return mut((s) => { const hd = s.handoffs[id]; if (!hd) return { ok: false, msg: 'unknown handoff' }; const e = ep_(s, hd.ep); const L = limits();
    if (e.delivered) return { ok: false, msg: stopMsg(hd.ep) };
    if (hd.round !== e.round) return { ok: false, msg: `handoff ${id} belongs to round ${hd.round}; episode ${hd.ep} is in round ${e.round}. Make a new handoff for this round.` };
    if (hd.used) return { ok: false, msg: `handoff ${id} was already used (one Agent call per handoff). Reuse its reply.` };
    if (fable && e.fable >= L.fable) return { ok: false, msg: `FABLE PLANNING LIMIT: ${e.fable}/${L.fable} Fable handoff(s) already used for episode ${hd.ep} in round ${e.round}. Opus implements the existing PLAN.md; a new Fable round needs the user's own feedback.` };
    if (e.helpers >= L.helpers) return { ok: false, msg: `HELPER LIMIT: ${e.helpers}/${L.helpers} helper handoffs used for episode ${hd.ep} in round ${e.round}. Do the work in the Opus main session.` };
    hd.used = true; hd.usedAt = now(); e.helpers++; if (fable) { e.fable++; e.fableArch = true; } return { ok: true, ep: hd.ep, round: e.round }; });
}
/** Lock the creative plan at its first passing check of the round; a later change of PLAN.md fails the check. */
export function lockPlan(ep, sha) {
  return mut((s) => { const e = ep_(s, ep); if (!e.planSha) { e.planSha = sha; e.planLockedAt = now(); return { ok: true, locked: true }; }
    return e.planSha === sha ? { ok: true } : { ok: false, msg: `PLAN.md changed after it was locked (round ${e.round}). The Fable plan is the creative source of truth: restore it and write technically unavoidable deviations into DEVIATIONS.md (shot, what changed, why). A changed plan needs a new round from the user's feedback.` }; });
}
/** Preview gate, called by preview.mjs before anything renders. */
export function previewGate(ep, { feedbackWords = null } = {}) {
  const e = status(ep); if (!e?.delivered) return { ok: true };
  if (feedbackWords) { const r = feedback(ep, feedbackWords); return r.opened ? { ok: true, msg: r.msg } : { ok: false, msg: `${stopMsg(ep)} (${r.msg})` }; }
  return { ok: false, msg: stopMsg(ep) };
}
/** Called by preview.mjs when a delivered (non-draft) preview finished: the round stops here. */
export function previewDelivered(ep, file) { return mut((s) => { const e = ep_(s, ep); e.delivered = true; e.deliveredAt = now(); e.preview = file || null; return e; }); }

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [cmd, ep, ...rest] = process.argv.slice(2);
  if (!/^\d+$/.test(ep || '')) { console.error('usage: rounds.mjs status <ep> | feedback <ep> "<user words>"'); process.exit(2); }
  if (cmd === 'status') console.log(JSON.stringify(status(ep) || 'no round recorded yet (round 1, nothing used)', null, 1));
  else if (cmd === 'feedback') { const r = feedback(ep, rest.join(' ')); console.log(r.msg); process.exit(r.opened ? 0 : 3); }
  else { console.error(`unknown command ${cmd}`); process.exit(2); }
}
