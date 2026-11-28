// Shown on every stage of every project until it is dealt with: missing licensing data, and the direction question.
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAction } from '../ui.jsx';
import { S } from '../pages/StandardsParts.jsx';

export default function ProjectNotices({ projectId, stage }) {
  const [n, setN] = useState(null);
  const [act, busy] = useAction();
  const load = useCallback(() => api.get(`${S}/projects/${projectId}/notices`).then(setN).catch(() => setN({ error: true })), [projectId]);
  useEffect(() => { load(); }, [load, stage]);
  if (!n) return null;
  if (n.error) return <div className="alert">Could not check the licensing data and creative direction. Treat them as missing and reload the page.</div>;
  const { licensing: l, direction: d } = n;
  const choose = () => act(async () => { await api.put(`${S}/projects/${projectId}/direction`, { primary: 'cinematic', secondary: [], approve: true }); await load(); }, 'Cinematic direction chosen');
  if (d.chosen && !l.missing) return null;
  return (
    <div className="notices">
      {!d.chosen && (
        <div className="notice">
          <span><b>Creative direction not chosen</b> · Cinematic is used</span>
          <button className="btn tiny approve" disabled={busy} onClick={choose}>Use Cinematic</button>
          <a className="btn tiny" href={`#/project/${projectId}/release`}>Choose another</a>
        </div>
      )}
      {l.missing > 0 && (
        <div className="notice strong" title={`Plan, invoice, terms or rights are missing for: ${l.names.join(', ')}${l.missing > l.names.length ? '…' : ''}`}>
          <span><b>Licensing data missing</b> · {l.missing} of {l.total} files</span>
          <a className="btn tiny" href={`#/standards?project=${projectId}`}>Add the data</a>
        </div>
      )}
    </div>
  );
}
