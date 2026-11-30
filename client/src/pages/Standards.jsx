// Studio-wide standards: libraries, settings, asset evidence, archive, backups and incidents.
import { useState } from 'react';
import { api } from '../api.js';
import { useAction, Field, Confirm } from '../ui.jsx';
import { S, useLoad, Status, Form, DirectionPicker } from './StandardsParts.jsx';

const TABS = [['overview', 'Overview'], ['libraries', 'Direction & camera'], ['assets', 'Assets & evidence'], ['bible', 'Character & world bible'], ['archive', 'Archive & backups'], ['incidents', 'Copyright incidents'], ['settings', 'Settings']];

export default function Standards() {
  const query = new URLSearchParams(window.location.hash.split('?')[1] || '');
  const project = query.get('project'); // from a project's warning
  const tab = project ? 'assets' : query.get('tab') || 'overview';
  const setTab = (k) => { window.location.hash = `/standards?tab=${k}`; };
  const Body = { overview: Overview, libraries: Libraries, assets: Assets, bible: Bible, archive: Archive, incidents: Incidents, settings: Settings }[tab] || Overview;
  return (
    <div className="stack">
      <div className="row wrap">{TABS.map(([k, l]) => <button key={k} className={`btn ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>)}</div>
      <Body project={project} />
    </div>
  );
}

function Overview() {
  const [o, reload] = useLoad(`${S}/overview`);
  const [f, setF] = useState({});
  const [act] = useAction();
  if (!o) return <div className="muted">Loading…</div>;
  return (
    <div className="stack">
      <div className="card">
        <h3>Studio standards v{o.version}</h3>
        <p className="small">Calm, premium, original, safe to imitate. Full text: <code>docs/standards/STUDIO-STANDARDS.md</code>. Each project has a “Release” stage.</p>
        <h4>Needs your attention ({o.alerts.length})</h4>
        {o.alerts.length ? <ul>{o.alerts.map((a) => <li key={a} className="warn">{a}</li>)}</ul> : <p className="ok">Nothing open.</p>}
        <p className="muted small">{o.snapshots} archived snapshot(s) · {o.incidents} open incident(s)</p>
      </div>
      <div className="card">
        <h3>Record a policy review</h3>
        <p className="muted small">Check YouTube’s kids and copyright policies and paediatric media guidance on their official pages, then note it here.</p>
        <Form value={f} onChange={setF} fields={[['by', 'Your name'], ['notes', 'What you checked and any change needed', 'area']]} />
        <button className="btn" onClick={() => act(async () => { await api.post(`${S}/policy-review`, f); setF({}); reload(); }, 'Recorded')}>Record</button>
      </div>
    </div>
  );
}

function Libraries() {
  const [lib, reload] = useLoad(`${S}/libraries`);
  if (!lib) return <div className="muted">Loading…</div>;
  return <LibrariesBody lib={lib} reload={reload} />;
}
function LibrariesBody({ lib, reload }) {
  const [dir, setDir] = useState(lib.signature);
  const [act] = useAction();
  const save = (approve) => act(async () => { await api.put(`${S}/signature`, { ...dir, approve }); reload(); }, approve ? 'Signature direction approved' : 'Saved');
  return (
    <div className="stack">
      <div className="card">
        <h3>Signature brand direction <Status value={lib.signature.status} /></h3>
        <p className="muted small">The starting point for every project. A recommendation, not a rule.</p>
        <DirectionPicker styles={lib.directions} value={dir} onChange={setDir} />
        <Field label="Notes"><textarea rows={2} value={dir.notes || ''} onChange={(e) => setDir({ ...dir, notes: e.target.value })} /></Field>
        <div className="row"><button className="btn" onClick={() => save(false)}>Save as proposed</button><button className="btn approve" onClick={() => save(true)}>Approve signature</button></div>
      </div>
      <div className="card">
        <h3>Camera technique library ({lib.cameras.length})</h3>
        <div className="std-scroll"><table className="std-table">
          <thead><tr><th>Technique</th><th>Engine support</th><th>Adjustable</th><th>Ages</th><th>Note</th></tr></thead>
          <tbody>{lib.cameras.map((c) => <tr key={c.id}><td>{c.name}</td><td>{c.support === 'native' ? 'Built in' : 'Manual setup'}</td><td className="small">{c.params.join(', ')}</td><td>{c.ages.join(', ')}</td><td className="small">{c.note}</td></tr>)}</tbody>
        </table></div>
        <ul className="small">{Object.entries(lib.cameraParams).map(([k, v]) => <li key={k}><code>{k}</code>: {v}</li>)}</ul>
      </div>
    </div>
  );
}

function Assets({ project }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [list, reload] = useLoad(`${S}/assets?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}${project ? `&project_id=${project}` : ''}`);
  const [open, setOpen] = useState(null);
  const [bulk, setBulk] = useState({ provider: 'Meshy' });
  const [act, busy] = useAction();
  return (
    <div className="stack">
      {open && <Evidence key={open.sha256} asset={open} close={() => { setOpen(null); reload(); }} />}
      <div className="card">
        <div className="section-head">
          <div><h3>Digital asset library{project ? ' · files of this project that still need data' : ''}</h3><p className="muted small">Every media file with an ID, version and SHA-256. Missing evidence is shown, never assumed.</p></div>
          <button className="btn primary" disabled={busy} onClick={() => act(async () => { await api.post(`${S}/assets/scan`); reload(); }, 'Library scanned')}>{busy ? 'Scanning…' : 'Scan files'}</button>
        </div>
        <div className="row wrap">
          <input placeholder="Search name, path or provider" value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All evidence states</option>{['incomplete', 'complete, awaiting review', 'approved', 'blocked'].map((s) => <option key={s}>{s}</option>)}</select>
          <span className="muted small">{list?.length || 0} file(s){list?.length > 200 ? ', first 200 shown' : ''}</span>
        </div>
        <div className="std-scroll"><table className="std-table">
          <thead><tr><th>Asset</th><th>Category</th><th>Source</th><th>Version</th><th>Evidence</th><th>Screening</th><th /></tr></thead>
          <tbody>{(list || []).slice(0, 200).map((a) => (
            <tr key={a.path}>
              <td>{a.name}<br /><small className="muted">{a.uid} · {a.projects.join(', ')}</small></td>
              <td>{a.category}</td><td>{a.provider}</td><td>v{a.version} <small className="muted">{a.approval}</small></td>
              <td><Status value={a.evidence} /></td><td className="small">{a.screening}</td>
              <td><button className="btn tiny" onClick={() => setOpen(a)}>Evidence</button></td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
      <div className="card">
        <h3>Apply the same evidence to all files from one provider</h3>
        <p className="muted small">For a subscription plan, invoice number or terms that cover many files. Only empty fields are filled, and each file still needs review.</p>
        <Form value={bulk} onChange={setBulk} fields={[['provider', 'Provider', ['Meshy', 'Suno', 'Studio (built locally)', 'unknown']], ['plan', 'Subscription plan'], ['plan_active_proof', 'Invoice number / proof'], ['terms', 'Licence terms and date'], ['commercial_use', 'Commercial use', ['yes', 'no', 'unclear']], ['rights', 'Rights', ['exclusive', 'non-exclusive', 'own work', 'unclear']]]} />
        <Confirm className="btn" text="Apply to all of that provider’s files?" onYes={() => act(async () => { const { provider, ...fields } = bulk; await api.post(`${S}/evidence-bulk`, { provider, fields }); reload(); }, 'Applied')}>Apply</Confirm>
      </div>
    </div>
  );
}

function Evidence({ asset, close }) {
  const [e, reload] = useLoad(`${S}/evidence/${asset.sha256}`);
  const [names] = useLoad(`${S}/evidence-fields`);
  const [draft, setDraft] = useState({});
  const [act] = useAction();
  if (!e || !names) return <div className="muted">Loading…</div>;
  const value = { ...e.fields, ...draft };
  const save = (review) => act(async () => { await api.put(`${S}/evidence/${asset.sha256}`, { fields: draft, review }); setDraft({}); reload(); }, 'Saved');
  return (
    <div className="card">
      <div className="section-head"><h3>Evidence: {asset.name} <Status value={e.status} /></h3><button className="btn ghost" onClick={close}>Close</button></div>
      <p className="small"><code>{asset.path}</code><br />SHA-256 <code>{asset.sha256}</code></p>
      {e.missing.length > 0 && <p className="warn small">Missing: {e.missing.join(', ')}</p>}
      {Object.keys(e.suggested).length > 0 && <p className="small">Found automatically (confirm before relying on it): {Object.entries(e.suggested).map(([k, v]) => `${k}: ${String(v).slice(0, 120)}`).join(' · ')}
        <button className="btn tiny" onClick={() => setDraft({ ...Object.fromEntries(Object.entries(e.suggested).filter(([k]) => names[k] && !value[k])), ...draft })}>Copy into empty fields</button></p>}
      <Form value={value} onChange={(v) => setDraft(v)} fields={Object.entries(names).map(([k, l]) => [k, l, ['prompt', 'lyrics', 'concept', 'human_contribution', 'restrictions', 'provider_confirmation', 'screening_notes'].includes(k) ? 'area' : 'text'])} />
      <div className="row wrap">
        <button className="btn" onClick={() => save()}>Save</button>
        <button className="btn approve" onClick={() => save('approved')}>Save and mark reviewed</button>
        <label className="btn">Upload proof (invoice, screenshot, terms)
          <input type="file" hidden onChange={(ev) => { const f = ev.target.files[0]; if (f) act(async () => { await api.upload(`${S}/evidence/${asset.sha256}/files`, [f], { label: f.name }); reload(); }, 'Uploaded'); }} />
        </label>
      </div>
      <ul className="small">{e.files.map((f) => <li key={f.name}><a href={`${S}/evidence/${asset.sha256}/files/${f.name}`}>{f.label}</a> · {f.added}</li>)}</ul>
      <p className="muted small">Do not store card numbers or passwords. This is your own record, not a licence certificate or copyright registration.</p>
    </div>
  );
}

function Bible() {
  const [kind, setKind] = useState('character');
  const [list, reload] = useLoad(`${S}/bible/${kind}`);
  return (
    <div className="stack">
      <div className="row"><select value={kind} onChange={(e) => setKind(e.target.value)}><option value="character">Characters</option><option value="location">Worlds and scenery</option><option value="prop">Props</option></select>
        <a className="btn" href={`${S}/bible/${kind}/download`}>⬇ Download bible</a></div>
      {(list || []).map((b) => <BibleCard key={b.item_id} b={b} reload={reload} />)}
    </div>
  );
}
function BibleCard({ b, reload }) {
  const [v, setV] = useState(b.fields);
  const [act] = useAction();
  return (
    <details className="card">
      <summary><b>{b.name}</b> <span className="muted small">approved: {b.approved_version || 'none'} · {b.versions.length} version(s)</span></summary>
      <Form value={v} onChange={setV} fields={Object.keys(b.fields).map((k) => [k, k.replace('_', ' '), 'area'])} />
      <button className="btn" onClick={() => act(async () => { await api.put(`${S}/bible/item/${b.item_id}`, { fields: v }); reload(); }, 'Saved')}>Save</button>
    </details>
  );
}

function Archive() {
  const [snaps, reloadS] = useLoad(`${S}/snapshots`);
  const [b, reloadB] = useLoad(`${S}/backups`);
  const [act, busy] = useAction();
  const [report, setReport] = useState(null);
  const [dest, setDest] = useState(null);
  if (!b) return <div className="muted">Loading…</div>;
  const list = dest ?? b.config.destinations.join('\n');
  return (
    <div className="stack">
      <div className="card">
        <h3>Archived productions</h3>
        <p className="muted small">Stored in <code>{b.archive_root}</code>. Read-only and hash-checked; not true immutable storage.</p>
        {!snaps?.length && <p className="muted">None yet. They are created by Final approval in a project’s Release stage.</p>}
        {(snaps || []).map((s) => (
          <div key={s.id} className="std-block">
            <b>{s.project}</b> <code>{s.id}</code><br />
            <span className="small">{s.files} files · {(s.bytes / 1e6).toFixed(0)} MB · {s.archived_at} · {s.unresolved} limitation(s) · {s.verification ? (s.verification.ok ? `verified ${s.verification.at}` : 'VERIFICATION FAILED') : 'not re-verified'}</span>
            <div className="row">
              <button className="btn small" disabled={busy} onClick={() => act(async () => { setReport(await api.post(`${S}/snapshots/${s.id}/verify`)); reloadS(); })}>Verify</button>
              <button className="btn small" disabled={busy} onClick={() => act(async () => setReport(await api.post(`${S}/snapshots/${s.id}/restore`)), 'Restored to a new folder')}>Restore a copy</button>
            </div>
          </div>
        ))}
        {report && <pre className="std-pre">{JSON.stringify(report, null, 2)}</pre>}
      </div>
      <div className="card">
        <h3>Backups</h3>
        {b.warnings.map((w) => <p key={w} className="warn small">{w}</p>)}
        <p className="small">Free space: {b.free_gb} GB · Last backup: {b.last ? `${b.last.at} (${b.last.ok ? 'ok' : 'failed'})` : 'never'} · Last restore test: {b.test ? `${b.test.at} (${b.test.ok ? 'ok' : 'failed'})` : 'never'}</p>
        <Field label="Destination folders, one per line (external drive, NAS or a synced folder). The studio never deletes anything there."><textarea rows={3} value={list} onChange={(e) => setDest(e.target.value)} placeholder={'E:\\StudioBackup'} /></Field>
        <label className="check"><input type="checkbox" checked={b.config.auto} onChange={(e) => act(async () => { await api.put(`${S}/config`, { patch: { backup: { auto: e.target.checked } }, why: 'automatic backup switch' }); reloadB(); }, 'Saved')} /> Back up automatically every {b.config.everyHours} hours while the studio is running</label>
        <div className="row wrap">
          <button className="btn" onClick={() => act(async () => { await api.put(`${S}/config`, { patch: { backup: { destinations: list.split('\n').map((x) => x.trim()).filter(Boolean) } }, why: 'backup destinations' }); setDest(null); reloadB(); }, 'Saved')}>Save destinations</button>
          <button className="btn primary" disabled={busy} onClick={() => act(async () => { setReport(await api.post(`${S}/backups/run`)); reloadB(); }, 'Backup finished — check the result')}>{busy ? 'Working…' : 'Back up now'}</button>
          <button className="btn" disabled={busy} onClick={() => act(async () => { setReport(await api.post(`${S}/backups/test`)); reloadB(); }, 'Restore test finished')}>Test the backups</button>
        </div>
      </div>
    </div>
  );
}

function Incidents() {
  const [d, reload] = useLoad(`${S}/incidents`);
  const [f, setF] = useState({});
  const [act] = useAction();
  const [eps] = useLoad('/api/episodes');
  const [pack, setPack] = useState(null);
  if (!d) return <div className="muted">Loading…</div>;
  return (
    <div className="stack">
      <div className="card">
        <h3>Copyright incident response</h3>
        <p className="warn small">Act on the first strike at once. The studio never submits a dispute, counter notification or takedown. Evidence does not guarantee the channel is unaffected.</p>
        <ol className="small">{d.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      </div>
      <div className="card">
        <h3>{f.id ? 'Update incident' : 'Record an incident'}</h3>
        <Form value={f} onChange={setF} fields={[['kind', 'Type', Object.entries(d.types)], ['project_id', 'Project', (eps || []).map((e) => [e.id, e.title])], ['video', 'Affected video'], ['claimant', 'Claimant'], ['received_on', 'Received', 'date'], ['deadline', 'Platform deadline', 'date'], ['segment', 'Disputed asset or time range'], ['options', 'Options available', 'area'], ['status', 'Status', ['open', 'evidence gathered', 'legal review', 'waiting', 'resolved', 'closed']], ['legal_advice', 'Legal advice', 'area'], ['actions', 'Actions taken', 'area'], ['resolution', 'Outcome', 'area']]} />
        <button className="btn primary" onClick={() => act(async () => { await api.post(`${S}/incidents`, f); setF({}); reload(); }, 'Saved')}>Save incident</button>
      </div>
      {d.list.map((i) => (
        <div key={i.id} className="card">
          <b>{d.types[i.kind]}</b> <Status value={i.status} /> <span className="small">{i.priority} · received {i.received_on} · deadline {i.deadline || 'not recorded'} · {i.claimant}</span>
          <div className="row"><button className="btn small" onClick={() => setF(i)}>Edit</button><button className="btn small" onClick={() => act(async () => setPack(await api.post(`${S}/incidents/${i.id}/package`)), 'Evidence package built')}>Build evidence package</button></div>
        </div>
      ))}
      {pack && <pre className="std-pre">{JSON.stringify(pack, null, 2)}</pre>}
    </div>
  );
}

function Settings() {
  const [c, reload] = useLoad(`${S}/config`);
  const [text, setText] = useState(null);
  const [why, setWhy] = useState('');
  const [act] = useAction();
  const [log] = useLoad(`${S}/audit`);
  if (!c) return <div className="muted">Loading…</div>;
  const value = text ?? JSON.stringify(c.value, null, 2);
  return (
    <div className="stack">
      <div className="card">
        <h3>Configurable standards</h3>
        <p className="muted small">Age groups and pacing, delivery limits, screening providers and thresholds, budgets, storage, backups and retention. Starting values are the studio’s choice, not scientific limits. Retention is recorded only: no irreversible lock is ever switched on.</p>
        <textarea rows={24} className="mono" value={value} onChange={(e) => setText(e.target.value)} />
        <Field label="Why are you changing it?"><input value={why} onChange={(e) => setWhy(e.target.value)} /></Field>
        <button className="btn primary" disabled={text == null || !why} onClick={() => act(async () => { await api.put(`${S}/config`, { patch: JSON.parse(value), why }); setText(null); setWhy(''); reload(); }, 'Settings saved')}>Save settings</button>
        <p className="muted small">{c.history.length} earlier version(s) kept.</p>
      </div>
      <div className="card">
        <h3>Audit log</h3>
        <div className="std-scroll"><table className="std-table"><tbody>{(log || []).map((l) => <tr key={l.id}><td className="small">{l.ts}</td><td>{l.action}</td><td>{l.project_id || ''}</td><td className="small">{l.detail.slice(0, 160)}</td></tr>)}</tbody></table></div>
      </div>
    </div>
  );
}
