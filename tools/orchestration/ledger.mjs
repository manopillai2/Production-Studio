// Usage ledger: what each helper really ran on. Reads Claude Code's own transcripts (they tag every reply with its model
// and token usage), so "requested Opus, ran Sonnet" is caught. Runs as a SubagentStop hook and as a CLI:
//   node tools/orchestration/ledger.mjs            (update the ledger)
//   node tools/orchestration/ledger.mjs report     (summary: helpers and main sessions, requested vs actual, tokens)
import fs from 'node:fs';
import path from 'node:path';
import { LEDGER, rows, append, projectTranscriptDir, aliasOf, MODEL_ID } from './lib.mjs';

const dir = projectTranscriptDir();
const done = new Set(rows(LEDGER).map((r) => r.id));
function scan(file) {
  const out = { models: {}, input: 0, output: 0, cache: 0, first: null, last: null }; const seen = new Set();
  for (const l of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!l) continue; let r; try { r = JSON.parse(l); } catch { continue; }
    if (r.timestamp) { out.first ||= r.timestamp; out.last = r.timestamp; }
    const m = r.message; if (r.type !== 'assistant' || !m?.model || seen.has(m.id)) continue; seen.add(m.id);
    out.models[m.model] = (out.models[m.model] || 0) + 1; const u = m.usage || {};
    out.input += u.input_tokens || 0; out.output += u.output_tokens || 0; out.cache += (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  }
  return out;
}
let added = 0;
if (fs.existsSync(dir)) for (const s of fs.readdirSync(dir)) {
  const sub = path.join(dir, s, 'subagents'); if (!fs.existsSync(sub)) continue;
  for (const f of fs.readdirSync(sub).filter((x) => x.endsWith('.jsonl'))) {
    const id = `${s}/${f.replace('.jsonl', '')}`; if (done.has(id)) continue;
    let meta = {}; try { meta = JSON.parse(fs.readFileSync(path.join(sub, f.replace('.jsonl', '.meta.json')), 'utf8')); } catch {}
    if (meta.finished === false) continue;
    const u = scan(path.join(sub, f)); const actual = Object.keys(u.models);
    const requested = aliasOf(meta.model || '');
    const fallback = !!meta.model && actual.length && !actual.every((m) => aliasOf(m) === requested);
    append(LEDGER, { id, ts: u.last, session: s, agent: meta.agentType || 'unknown', description: meta.description || '', requested_model: meta.model || 'inherit', actual_models: u.models, fallback,
      input_tokens: u.input, output_tokens: u.output, cache_tokens: u.cache, seconds: u.first && u.last ? Math.round((Date.parse(u.last) - Date.parse(u.first)) / 1000) : null });
    added++;
  }
}
if (process.argv[2] === 'report') {
  const all = rows(LEDGER);
  console.log(`Helpers recorded: ${all.length}`);
  for (const r of all.slice(-20)) console.log(`${(r.ts || '').slice(0, 16)}  ${r.agent.padEnd(32)} requested ${String(r.requested_model).padEnd(8)} ran ${Object.keys(r.actual_models).map(aliasOf).join('+') || '-'}${r.fallback ? '  << NOT THE REQUESTED MODEL' : ''}  out ${r.output_tokens} tok  ${r.seconds ?? '?'} s`);
  // main sessions: which model answered (the main session can be switched by the user; this shows it honestly)
  const mains = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl')).map((f) => [f, fs.statSync(path.join(dir, f)).mtimeMs]).sort((a, b) => b[1] - a[1]).slice(0, 3) : [];
  for (const [f] of mains) { const u = scan(path.join(dir, f)); console.log(`main session ${f.slice(0, 8)}: ${Object.entries(u.models).map(([m, n]) => `${aliasOf(m)} ${n} replies`).join(', ')}`); }
  console.log('Costs: Claude Code subscription usage is shown in tokens; no dollar amount is invented. Model ids:', JSON.stringify(MODEL_ID));
} else if (added && !process.stdin.isTTY) { /* hook: stay quiet */ }
