import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useStudio } from '../ui.jsx';
import Viewer3D, { Thumb3D } from '../engine/Viewer3D.jsx';

const KINDS = [['all', 'All'], ['character', 'Characters'], ['prop', 'Props'], ['location', 'Locations'], ['landscape', 'Landscapes']];
const STAGES = [['all', 'Any stage'], ['textured', 'Textured'], ['shape', 'Shape only'], ['built', 'Built locally']];
const STAGE_LABEL = { textured: 'Textured', shape: 'Shape only', built: 'Built locally' };
const STAGE_CLASS = { textured: 'done', shape: '', built: '' };

/** My World · Local gallery: everything built on this PC (Local AI image to 3D, and Build Locally), no cloud involved. */
export default function LocalGallery() {
  const { toast } = useStudio();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState(null);
  const [kind, setKind] = useState('character');
  const [stage, setStage] = useState('all');
  const [open, setOpen] = useState(null);

  useEffect(() => {
    api.get('/api/localai/gallery').then(setData).catch((e) => toast(e.message, 'error'));
    api.get('/api/localai/status').then(setStatus).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(() => (data?.items || []).filter((i) => (kind === 'all' || i.kind === kind) && (stage === 'all' || i.stage === stage)), [data, kind, stage]);
  if (!data) return <div className="muted">Loading…</div>;
  const count = (k) => data.items.filter((i) => k === 'all' || i.kind === k).length;
  const cap = status?.capacity;

  return (
    <div className="stack">
      <div className="card">
        <h3>Local gallery</h3>
        <p className="muted small">Models built on this PC with the GPU: Local AI (photo or image to 3D, then texture) and Build Locally. Nothing here used a paid service.
          Click a model to turn it around. Models made inside a project also open that project's card.</p>
        <div className="row wrap">
          <span className="pill">{data.counts.total} model{data.counts.total === 1 ? '' : 's'}</span>
          <span className="pill">{data.counts.characters} character{data.counts.characters === 1 ? '' : 's'}</span>
          <span className="pill ok">{data.counts.textured} textured</span>
          {status && <span className={`pill ${status.ready ? 'ok' : 'muted'}`} title={status.checks.map((c) => `${c.ok ? '✓' : '✗'} ${c.label}: ${c.detail}`).join('\n')}>Local AI: {status.ready ? 'ready' : 'not available'}</span>}
          {cap && <span className="muted small">Right now: CPU {cap.measured.cpu}% · GPU {cap.measured.gpu ? `${cap.measured.gpu.util}% (${cap.measured.gpu.freeGB.toFixed(1)} GB free)` : 'n/a'} · RAM {cap.measured.freeRamGB.toFixed(1)} GB free · {cap.parallelNow.shape} shape job(s) could run at once</span>}
        </div>
        <div className="row wrap" style={{ marginTop: 8 }}>
          <div className="tabs">{KINDS.map(([k, l]) => <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{l} ({count(k)})</button>)}</div>
          <select value={stage} onChange={(e) => setStage(e.target.value)} aria-label="Stage">{STAGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </div>
      </div>

      {!shown.length && <div className="card muted">Nothing here yet{kind !== 'all' || stage !== 'all' ? ' for this filter' : ''}. Build a character in a project's Cast &amp; sets stage with the Local AI tab and it appears here.</div>}
      <div className="media-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))' }}>
        {shown.map((i) => (
          <button key={i.id} className="card" style={{ textAlign: 'left', cursor: 'pointer', padding: 10 }} onClick={() => setOpen(i)} aria-label={`Open ${i.name}`}>
            <Thumb3D url={i.model_url} size={200} />
            <div style={{ marginTop: 6 }}><b>{i.name}</b></div>
            <div className="row wrap" style={{ gap: 4, marginTop: 4 }}>
              <span className={`pill ${STAGE_CLASS[i.stage] || ''}`}>{STAGE_LABEL[i.stage] || i.stage}</span>
              <span className="pill">{i.kind}</span>
              {i.revisions > 1 && <span className="pill">{i.revisions} versions</span>}
            </div>
            {i.project && <div className="muted small" style={{ marginTop: 4 }}>{i.project}</div>}
          </button>
        ))}
      </div>

      {open && (
        <div className="modal-back" onClick={() => setOpen(null)}>
          <div className="modal" style={{ width: 'min(900px, 94vw)' }} onClick={(e) => e.stopPropagation()}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3>{open.name}</h3>
              <button className="btn small" onClick={() => setOpen(null)}>Close</button>
            </div>
            <div className="split" style={{ gridTemplateColumns: open.ref_url ? '1fr 200px' : '1fr' }}>
              <Viewer3D url={open.model_url} height={460} />
              {open.ref_url && <div><div className="muted small">Reference image</div><img src={open.ref_url} alt="Reference" style={{ width: '100%', borderRadius: 8, marginTop: 4 }} /></div>}
            </div>
            <div className="row wrap" style={{ marginTop: 8 }}>
              <span className={`pill ${STAGE_CLASS[open.stage] || ''}`}>{STAGE_LABEL[open.stage] || open.stage}</span>
              <span className="pill">{open.kind}</span>
              {open.size_mb != null && <span className="pill">{open.size_mb} MB</span>}
              <a className="btn small" href={open.model_url} download>Download .glb</a>
              {open.episode_id && <a className="btn small primary" href={`#/project/${open.episode_id}/cast`} onClick={() => setOpen(null)}>Open card in project</a>}
            </div>
            {open.note && <p className="muted small">{open.note}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
