// Connections > AI Intelligence and Model Orchestration: who does what, on which model, within which limits; the Meshy
// budgets the user approves; and what really ran (from the usage ledger). Saving rewrites .claude/agents/*.md.
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAction } from '../ui.jsx';

const TASK_LABEL = { lyrics: 'Lyrics assistant', direction: 'Shot director', design: 'Design assistant', analysis: 'Cast and asset analysis', assets: 'Meshy prompt writer', music: 'Music assistant', review: 'Look check', world: 'World style and landscape' };
const LIMIT_LABEL = { opus_calls_per_day: 'Opus helper calls per day before asking', duplicate_window_minutes: 'Refuse identical requests within (minutes)', max_delegation_depth: 'Maximum delegation depth', max_concurrent_agents: 'Maximum helpers at once', retry_limit: 'Retries for an unavailable model' };

export function Orchestration() {
  const [data, setData] = useState(null); const [usage, setUsage] = useState(null); const [budgets, setBudgets] = useState({});
  const [act, busy] = useAction();
  const load = async () => { setData(await api.get('/api/orchestration')); setBudgets(await api.get('/api/meshy/approvals')); api.get('/api/orchestration/usage').then(setUsage).catch(() => {}); };
  useEffect(() => { load().catch(() => {}); }, []);
  if (!data) return <div className="card"><h3>AI Intelligence and Model Orchestration</h3><p className="muted small">Loading…</p></div>;
  const c = data.config;
  const save = (body, msg) => act(async () => { const r = await api.put('/api/orchestration', body); setData(r); if (r.sync) console.info(r.sync); }, msg);
  const approve = (scope, calls, credits, note) => act(async () => {
    const r = await fetch(`/api/meshy/approvals/${scope}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-User-Action': 'approve-meshy-budget' }, body: JSON.stringify({ calls, credits, note, confirm: true }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error); setBudgets(j);
  }, calls ? 'Meshy budget approved' : 'Meshy budget removed');
  return (
    <div className="stack">
      <div className="card">
        <h3>AI Intelligence and Model Orchestration</h3>
        <p className="muted small">Sonnet runs the production, Opus is called for creative plans, artistic reviews and hard technical problems, Haiku for small organising jobs, and local tools for everything measurable. Saving here rewrites the helper definitions in <code>.claude/agents/</code>, so this controls what really runs. Rules: <code>docs/standards/MODEL-ORCHESTRATION.md</code>.</p>
        <label className="row small"><input type="checkbox" checked={c.auto_select} disabled={busy} onChange={(e) => save({ auto_select: e.target.checked }, 'Saved')} /> Automatic model selection (a routing note is added to every request)</label>
        {data.env_override && <p className="small warn">CLAUDE_MODEL={data.env_override} is set on the server and overrides the studio task models below.</p>}
        <table className="std-table"><thead><tr><th>Role</th><th>Helper</th><th>Model</th><th>Effort</th><th>On</th></tr></thead>
          <tbody>{Object.entries(c.roles).map(([k, r]) => (
            <tr key={k}><td>{r.label}</td><td><code>{r.agent || 'main session'}</code></td>
              <td><select value={r.model} disabled={busy} onChange={(e) => save({ roles: { [k]: { model: e.target.value } } }, `${r.label}: ${e.target.value}`)}>{data.models.map((m) => <option key={m}>{m}</option>)}</select></td>
              <td>{r.agent ? <select value={r.effort || 'medium'} disabled={busy} onChange={(e) => save({ roles: { [k]: { effort: e.target.value } } }, 'Saved')}>{data.efforts.map((m) => <option key={m}>{m}</option>)}</select> : <span className="muted">-</span>}</td>
              <td>{r.agent ? <input type="checkbox" checked={r.active !== false} disabled={busy} onChange={(e) => save({ roles: { [k]: { active: e.target.checked } } }, e.target.checked ? 'On' : 'Off')} /> : <span className="muted">always</span>}</td></tr>))}</tbody></table>
        <p className="muted small">The main session's model is the project default (<code>.claude/settings.json</code>); change it for one session with <code>/model</code> in Claude Code.</p>
      </div>
      <div className="card">
        <h3>Limits and fallback</h3>
        <table className="std-table"><tbody>{Object.entries(c.limits).map(([k, v]) => (
          <tr key={k}><td>{LIMIT_LABEL[k] || k}</td><td><input type="number" min="0" max="100" defaultValue={v} disabled={busy} onBlur={(e) => Number(e.target.value) !== v && save({ limits: { [k]: Number(e.target.value) } }, 'Saved')} style={{ width: 70 }} /></td></tr>))}</tbody></table>
        <p className="muted small">If a helper runs on a different model than requested (for example Opus not allowed), the ledger marks it and it is reported, never hidden; no automatic paid upgrades. Enforced now: on/off, Opus per-day limit, duplicate refusal. Advisory: depth, concurrency, retries.</p>
      </div>
      <div className="card">
        <h3>Studio assistant calls (Claude API key)</h3>
        <table className="std-table"><thead><tr><th>Task</th><th>Model</th><th>Model id used</th></tr></thead>
          <tbody>{Object.entries(c.app_tasks).map(([k, v]) => (
            <tr key={k}><td>{TASK_LABEL[k] || k}</td><td><select value={v} disabled={busy} onChange={(e) => save({ app_tasks: { [k]: e.target.value } }, 'Saved')}>{data.models.map((m) => <option key={m}>{m}</option>)}</select></td><td><code>{data.app_models[k]}</code></td></tr>))}</tbody></table>
      </div>
      <MeshyBudgets budgets={budgets} approve={approve} busy={busy} />
      <div className="card">
        <h3>What really ran</h3>
        {!usage ? <p className="muted small">Reading the ledger…</p> : !usage.recent.length ? <p className="muted small">No helper calls recorded yet.</p> : (
          <table className="std-table"><thead><tr><th>When</th><th>Helper</th><th>Requested</th><th>Ran on</th><th>Output tokens</th><th>Seconds</th></tr></thead>
            <tbody>{usage.recent.map((r) => <tr key={r.id} className={r.fallback ? 'warn' : ''}><td>{(r.ts || '').slice(0, 16).replace('T', ' ')}</td><td>{r.agent}</td><td>{r.requested_model}</td><td>{Object.keys(r.actual_models).join(', ')}{r.fallback ? ' (not as requested)' : ''}</td><td>{r.output_tokens.toLocaleString()}</td><td>{r.seconds ?? '-'}</td></tr>)}</tbody></table>)}
        <p className="muted small">{usage?.note}</p>
      </div>
    </div>
  );
}

function MeshyBudgets({ budgets, approve, busy }) {
  const [scope, setScope] = useState(''); const [calls, setCalls] = useState(''); const [credits, setCredits] = useState(''); const [note, setNote] = useState('');
  return (
    <div className="card">
      <h3>Meshy budget (paid)</h3>
      <p className="muted small">The server refuses every paid Meshy call (preview, model, rig, clip, retexture) unless it fits a budget approved here. Calls are counted from the Meshy call log.</p>
      {Object.keys(budgets).length ? <table className="std-table"><thead><tr><th>Scope</th><th>Calls used / approved</th><th>Credits approved</th><th>Note</th><th>Approved</th><th></th></tr></thead>
        <tbody>{Object.entries(budgets).map(([k, b]) => <tr key={k}><td>{k === 'library' ? 'My World items' : `Project ${k}`}</td><td>{b.used} / {b.calls}</td><td>{b.credits}</td><td>{b.note}</td><td>{b.approved_at}</td><td><button className="btn ghost small" disabled={busy} onClick={() => approve(k, 0, 0, '')}>Remove</button></td></tr>)}</tbody></table>
        : <p className="small">No budget approved: no paid Meshy call can run.</p>}
      <div className="row small">
        <input placeholder="Project id or library" value={scope} onChange={(e) => setScope(e.target.value.trim())} style={{ width: 150 }} />
        <input type="number" placeholder="Calls" value={calls} onChange={(e) => setCalls(e.target.value)} style={{ width: 80 }} />
        <input type="number" placeholder="Credits" value={credits} onChange={(e) => setCredits(e.target.value)} style={{ width: 90 }} />
        <input placeholder="What for" value={note} onChange={(e) => setNote(e.target.value)} className="grow" />
        <button className="btn primary small" disabled={busy || !scope || !calls} onClick={() => approve(scope, Number(calls), Number(credits || 0), note)}>Approve budget</button>
      </div>
    </div>
  );
}
