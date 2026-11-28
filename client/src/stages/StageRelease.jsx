// Release: plan before animating, then check, screen, approve and archive after exporting.
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useStudio, useAction, useCopy, Field } from '../ui.jsx';
import { S, useLoad, Status, Form, DirectionPicker, LABEL } from '../pages/StandardsParts.jsx';

const TABS = [['plan', '1 · Plan'], ['qc', '2 · Quality checks'], ['screen', '3 · Copyright screening'], ['approve', '4 · Final approval & archive'], ['publish', '5 · YouTube & monitoring']];

export default function StageRelease() {
  const { episode } = useStudio();
  const base = `${S}/projects/${episode.id}`;
  const [data, reload] = useLoad(base);
  const [lib] = useLoad(`${S}/libraries`);
  const [tab, setTab] = useState('plan');
  const [video, setVideo] = useState('');
  const [act, busy] = useAction();
  if (!data || !lib) return <div className="muted">Loading…</div>;
  const videoId = Number(video || data.videos[0]?.job_id) || null;
  const go = (fn, msg) => act(async () => { await fn(); await reload(); }, msg);
  const props = { data, lib, base, go, busy, videoId, reload };
  return (
    <div className="stack">
      <div className="row wrap">
        {TABS.map(([k, l]) => <button key={k} className={`btn ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>)}
        <span className="grow" />
        {tab !== 'plan' && <Field label="Video">
          <select value={videoId || ''} onChange={(e) => setVideo(e.target.value)}>
            {!data.videos.length && <option value="">No export yet (Stage 5)</option>}
            {data.videos.map((v) => <option key={v.job_id} value={v.job_id}>#{v.job_id} · {v.params.height || v.params.resolution}p · {v.at}</option>)}
          </select>
        </Field>}
      </div>
      {tab === 'plan' && <Plan {...props} />}
      {tab === 'qc' && <Quality {...props} />}
      {tab === 'screen' && <Screening {...props} />}
      {tab === 'approve' && <Approve {...props} />}
      {tab === 'publish' && <Publish {...props} />}
    </div>
  );
}

function Plan({ data, lib, base, go, busy }) {
  const copy = useCopy();
  const [act] = useAction();
  const [brief, setBrief] = useState(data.brief || {});
  const [dir, setDir] = useState(data.direction || { primary: lib.signature.primary, secondary: lib.signature.secondary, notes: '' });
  const [rec, setRec] = useState(null);
  const ages = Object.entries(lib.ageGroups).map(([k, v]) => [k, v.label]);
  const fields = Object.entries(lib.briefFields).map(([k, l]) => [k, l, k === 'ageGroup' ? ages : 'area']);
  return (
    <div className="stack">
      <div className="card">
        <h3>Before animating: the brief</h3>
        <Form fields={fields} value={brief} onChange={setBrief} />
        <button className="btn primary" disabled={busy} onClick={() => go(() => api.put(`${base}/brief`, brief), 'Brief saved')}>Save brief</button>
      </div>
      <div className="card">
        <div className="section-head">
          <div><h3>Creative direction {data.direction && <Status value={data.direction.status} />}</h3><p className="muted small">One primary style, optional others. The approved choice is sent with AI prompts.</p></div>
          <button className="btn" onClick={() => act(async () => { const r = await api.post(`${base}/direction/recommend`); setRec(r); setDir((d) => ({ ...d, ...r.suggestion })); })}>Recommend (offline)</button>
        </div>
        {rec && <ul className="small">{rec.recommended.map((r) => <li key={r.id}><b>{r.name}</b>: {r.why}</li>)}</ul>}
        <DirectionPicker styles={lib.directions} value={dir} onChange={setDir} />
        <Field label="Notes and mixing instructions"><textarea rows={2} value={dir.notes || ''} onChange={(e) => setDir({ ...dir, notes: e.target.value })} /></Field>
        <p className="small"><b>Summary:</b> {[dir.primary, ...(dir.secondary || [])].map((id) => lib.directions.find((d) => d.id === id)?.prompt).join(' ')}</p>
        <div className="row">
          <button className="btn" disabled={busy} onClick={() => go(() => api.put(`${base}/direction`, dir), 'Saved as proposed')}>Save as proposed</button>
          <button className="btn approve" disabled={busy} onClick={() => go(() => api.put(`${base}/direction`, { ...dir, approve: true }), 'Direction approved')}>Approve direction</button>
          <span className="muted small">{data.directionHistory.length} earlier version(s) kept.</span>
        </div>
      </div>
      <div className="card">
        <h3>Music prompt additions</h3>
        <p className="small">{data.musicSuffix}</p>
        <button className="btn small" onClick={() => copy(data.musicSuffix, 'Copied')}>📋 Copy for Suno or another tool</button>
      </div>
      <Cameras data={data} lib={lib} base={base} go={go} />
    </div>
  );
}

function Cameras({ data, lib, base, go }) {
  const { toast } = useStudio();
  const styles = [data.direction?.primary, ...(data.direction?.secondary || [])].map((id) => lib.directions.find((d) => d.id === id)).filter(Boolean);
  const suggested = [...new Set(styles.flatMap((d) => d.cameras))].map((id) => lib.cameras.find((c) => c.id === id)?.name).filter(Boolean);
  return (
    <div className="card">
      <h3>Camera technique per shot</h3>
      <p className="muted small">Applies a library technique to one shot. Fine-tune it in Stage 4. “Manual” techniques need a keyed camera.</p>
      {suggested.length > 0 && <p className="small"><b>Suggested for your direction:</b> {suggested.join(', ')}.</p>}
      {!data.shots.length && <p className="muted">No shots yet (Stage 4).</p>}
      <div className="std-scroll">
        <table className="std-table"><tbody>
          {data.shots.map((s, i) => (
            <tr key={s.id}>
              <td>{i + 1}. {s.title}</td>
              <td className="muted">{[s.camera.preset, s.camera.size].filter(Boolean).join(' · ')}</td>
              <td>
                <select value={s.camera.technique || ''} onChange={(e) => e.target.value && go(async () => { const r = await api.post(`${base}/shots/${s.id}/camera`, { technique: e.target.value }); if (r.ageWarning) toast(r.ageWarning, 'error'); }, 'Camera updated')}>
                  <option value="">choose a technique…</option>
                  {lib.cameras.map((c) => <option key={c.id} value={c.id} disabled={!c.camera}>{c.name}{c.camera ? '' : ' (manual)'}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody></table>
      </div>
    </div>
  );
}

function Quality({ data, base, go, busy, videoId }) {
  const [by, setBy] = useState('');
  const [draft, setDraft] = useState({});
  const run = data.qc;
  const changes = Object.entries(draft).filter(([, v]) => v.status).map(([id, v]) => ({ id, ...v }));
  return (
    <div className="card">
      <div className="section-head">
        <div><h3>Quality checks</h3><p className="muted small">Only measurable things pass automatically. Watch the video and record the rest.</p></div>
        <button className="btn primary" disabled={busy} onClick={() => go(() => api.post(`${base}/qc/run`, { video_job_id: videoId }), 'Checks run')}>{busy ? 'Checking…' : 'Run checks'}</button>
      </div>
      {!run ? <p className="muted">Not run yet. Measuring a long 4K video takes a few minutes.</p> : (
        <>
          <p className={run.gate.ready ? 'ok' : 'warn'}>{run.gate.ready ? 'Ready for final approval.' : `${run.gate.blocking.length} check(s) still block final approval.`} <span className="muted">Video #{run.videoJobId || 'none'} · {run.at}</span></p>
          <div className="std-scroll">
            <table className="std-table">
              <thead><tr><th>Check</th><th>Status</th><th>Detail</th><th>Your result</th><th>Note</th></tr></thead>
              <tbody>
                {run.items.map((i) => (
                  <tr key={i.id}>
                    <td><small className="muted">{i.group}</small><br />{i.text}</td>
                    <td><Status value={i.status} /></td>
                    <td className="small">{i.detail}</td>
                    <td><select value={draft[i.id]?.status || ''} onChange={(e) => setDraft({ ...draft, [i.id]: { ...draft[i.id], status: e.target.value } })}>
                      <option value="">—</option>{['manual_pass', 'failed', 'na', 'manual_required'].map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
                    </select></td>
                    <td><input value={draft[i.id]?.note || ''} onChange={(e) => setDraft({ ...draft, [i.id]: { ...draft[i.id], note: e.target.value } })} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row">
            <input placeholder="Your name" value={by} onChange={(e) => setBy(e.target.value)} />
            <button className="btn" disabled={busy || !changes.length || !by} onClick={() => go(async () => { await api.post(`${base}/qc/record`, { items: changes, by }); setDraft({}); }, 'Results recorded')}>Record {changes.length} result(s)</button>
          </div>
        </>
      )}
    </div>
  );
}

function Screening({ data, base, go, busy, videoId }) {
  const { report, review, status } = data.screening;
  const [f, setF] = useState({});
  return (
    <div className="stack">
      <div className="card">
        <div className="section-head">
          <div><h3>Copyright risk screening <Status value={status} /></h3><p className="muted small">Local checks only, no cost. It is not a legal clearance, and “no match” does not mean copyright-free.</p></div>
          <div className="row">
            <button className="btn primary" disabled={busy} onClick={() => go(() => api.post(`${base}/screening`, { video_job_id: videoId }), 'Screening finished')}>{busy ? 'Screening…' : 'Run screening'}</button>
            {report && <a className="btn" href={`${base}/screening/report`}>⬇ Report</a>}
          </div>
        </div>
        {report && (
          <div className="small">
            <p>{report.assetsScreened} asset(s) screened ({report.reusedResults} reused) · {report.databases}</p>
            {report.video && <p>Audio and {report.video.framesExtracted} frames for manual search: <code>{report.video.folder}</code></p>}
            <h4>Potential matches</h4>
            <ul>
              {report.items.filter((i) => i.matches?.length).map((i) => <li key={i.path}>{i.path}: {i.matches.map((m) => m.source).join(', ')}</li>)}
              {report.lyrics.matches.map((m) => <li key={m.source}>Lyrics vs {m.source}: {m.passages.join(' / ')}</li>)}
              {(report.video?.matches || []).map((m) => <li key={m.frame + m.source}>Video {m.time}s looks like {m.source}</li>)}
            </ul>
            <h4>Missing licensing evidence ({report.licensing.length})</h4>
            <ul>{report.licensing.slice(0, 20).map((l) => <li key={l.path}>{l.path}: {l.status}</li>)}</ul>
            {report.licensing.length > 0 && <p><a href="#/standards">Add evidence in Studio Standards → Assets & evidence</a></p>}
            <h4>Do by hand</h4><ul>{report.manualReview.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        )}
      </div>
      {report && <div className="card">
        <h3>Record your review</h3>
        {review && <p className="small">Last: <Status value={review.decision} /> by {review.reviewer}. {review.notes}</p>}
        <Form value={f} onChange={setF} fields={[['reviewer', 'Your name'], ['tools', 'Tools you used'], ['notes', 'What you checked and found', 'area'], ['decision', 'Decision', ['Approved for intended use after review', 'Blocked pending resolution', 'Manual review required', 'Potential match detected']]]} />
        <button className="btn" disabled={busy} onClick={() => go(() => api.post(`${base}/screening/review`, f), 'Review recorded')}>Record review</button>
      </div>}
    </div>
  );
}

function Approve({ data, base, go, busy, videoId }) {
  const [approver, setApprover] = useState('');
  const [reason, setReason] = useState('');
  const [sure, setSure] = useState(false);
  useEffect(() => setSure(false), [videoId]);
  const blocking = data.qc?.gate.blocking || [];
  const video = data.videos.find((v) => v.job_id === videoId);
  return (
    <div className="stack">
      <div className="card">
        <h3>Final approval</h3>
        <p className="muted small">Approving locks this exact video and everything it was made from into a versioned snapshot. The archive is read-only and hash-checked, but NOT true immutable (WORM) storage. Later changes never alter it.</p>
        {video && <video src={`/media/${video.rel}`} controls preload="metadata" style={{ width: '100%', maxWidth: 640 }} />}
        {!data.qc && <p className="warn">Run the quality checks first.</p>}
        {blocking.length > 0 && <><p className="warn">Open checks:</p><ul className="small">{blocking.map((b) => <li key={b.id}>{b.text} — <Status value={b.status} /></li>)}</ul></>}
        {blocking.some((b) => b.id === 'licences') && <Field label="Escalate missing licensing evidence (written reason; it is recorded in the snapshot)"><textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>}
        <Field label="Your name"><input value={approver} onChange={(e) => setApprover(e.target.value)} /></Field>
        <label className="check"><input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} /> I watched this video and give it final approval.</label>
        <button className="btn approve" disabled={busy || !sure || !approver || !video} onClick={() => go(() => api.post(`${base}/final-approval`, { video_job_id: videoId, approver, confirm: true, escalations: reason ? [{ id: 'licences', reason }] : [] }), 'Approval recorded: check the archive status below')}>{busy ? 'Archiving…' : 'Give final approval & archive'}</button>
      </div>
      <div className="card">
        <h3>Approvals and archive status</h3>
        {!data.approvals.length && <p className="muted">None yet.</p>}
        {data.approvals.map((a) => (
          <div key={a.id} className="std-block">
            <p><b>{a.video}</b><br /><span className="small">Approved by {a.approver} on {a.at}</span></p>
            <p>Creative approval: <Status value={a.creative_status} /> Archive: <Status value={a.archive_status} /></p>
            {a.archive_error && <p className="error-text">{a.archive_error}</p>}
            {a.snapshot_id && <p className="small">Snapshot <code>{a.snapshot_id}</code> · {a.protection} · {a.unresolved} limitation(s) listed · {a.backup_status}</p>}
            {a.archive_status !== 'archived' && <button className="btn" disabled={busy} onClick={() => go(() => api.post(`${S}/approvals/${a.id}/retry-archive`), 'Archive attempted')}>Retry archive</button>}
          </div>
        ))}
      </div>
    </div>
  );
}

function Publish({ data, base, go, busy }) {
  const [yt, setYt] = useState(data.youtube || {});
  const [pub, setPub] = useState({});
  const [m, setM] = useState({});
  return (
    <div className="stack">
      <div className="card">
        <h3>YouTube private-upload check (manual)</h3>
        <p className="muted small">Upload as Private, wait for YouTube’s checks, then record the result. “No issues found” is not legal clearance, and claims can still arrive later. The studio never uploads or publishes.</p>
        <Form value={yt} onChange={setYt} fields={[['result', 'Result', ['no issues found', 'claim detected', 'viewing restriction', 'other issue']], ['checked_by', 'Checked by'], ['private_video_url', 'Private video URL'], ['screenshot_note', 'Where the screenshot is saved'], ['notes', 'Notes', 'area']]} />
        <button className="btn" disabled={busy} onClick={() => go(() => api.post(`${base}/youtube-check`, yt), 'Check recorded')}>Record check</button>
      </div>
      <div className="card">
        <h3>Publication record</h3>
        <Form value={pub} onChange={setPub} fields={[['video_id', 'YouTube video ID'], ['url', 'URL'], ['published_on', 'Published on', 'date'], ['made_for_kids', 'Made for Kids set?', ['yes', 'no']], ['ai_disclosure', 'AI disclosure reviewed?', ['yes', 'not required', 'no']], ['notes', 'Notes']]} />
        <button className="btn" disabled={busy} onClick={() => go(async () => { await api.post(`${base}/publications`, pub); setPub({}); }, 'Publication recorded')}>Add record</button>
        <ul className="small">{data.publications.map((p) => <li key={p.id}>{p.published_on} {p.url || p.video_id} · snapshot {p.snapshot_id || 'none'}{p.warnings?.length ? <span className="warn"> · {p.warnings.join(' ')}</span> : null}</li>)}</ul>
      </div>
      <div className="card">
        <h3>Possible copies of this video (manual monitoring)</h3>
        <p className="muted small">Check YouTube Studio → Copyright (if your channel has it) and search now and then. Nothing is detected or reported automatically. Claim only what you have the rights to.</p>
        <Form value={m} onChange={setM} fields={[['copied_url', 'URL of the other video'], ['copied_channel', 'Channel'], ['found_with', 'Found with'], ['match_details', 'What matches', 'area'], ['rights_basis', 'Our right to this material (exclusive / licence only)'], ['actions', 'Action taken'], ['review_status', 'Status', ['to review', 'reviewing', 'no action', 'action taken', 'resolved']]]} />
        <button className="btn" disabled={busy} onClick={() => go(async () => { await api.post(`${base}/matches`, m); setM({}); }, 'Saved')}>{m.id ? 'Update' : 'Add'}</button>
        <ul className="small">{data.matches.map((x) => <li key={x.id}>{x.detected_on} <a href={x.copied_url} target="_blank" rel="noreferrer">{x.copied_url}</a> · {x.review_status} <button className="btn tiny" onClick={() => setM(x)}>Edit</button></li>)}</ul>
        <p className="small"><a href="#/standards">Copyright claim or strike? Open an incident in Studio Standards.</a></p>
      </div>
    </div>
  );
}
