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
  return (
    <>
      {!d.chosen && (
        <div className="alert row wrap">
          <span className="grow"><b>Which creative direction for this project?</b> Not chosen yet, so <b>Cinematic</b> is used.</span>
          <button className="btn small approve" disabled={busy} onClick={choose}>Use Cinematic</button>
          <a className="btn small" href={`#/project/${projectId}/release`}>Choose another style</a>
        </div>
      )}
      {l.missing > 0 && (
        <div className="alert std-missing row wrap">
          <span className="grow"><b>Licensing data is missing</b> for {l.missing} of {l.total} file(s) in this project (plan, invoice, terms or rights). {l.names.join(', ')}{l.missing > l.names.length ? '…' : ''}</span>
          <a className="btn small" href={`#/standards?project=${projectId}`}>Add the data</a>
        </div>
      )}
    </>
  );
}
