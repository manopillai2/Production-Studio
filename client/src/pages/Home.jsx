// Home: where to continue, every project at a glance, and what needs attention.
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useStudio, useAction, JobList, Field, Confirm } from '../ui.jsx';
import { LanguageSelect, langName } from '../langs.jsx';
import Icon from '../icons.jsx';
import { PROJECT_TABS, nextStage, tabFor } from '../shell/stages.js';

const FILTERS = [['all', 'All'], ['open', 'In progress'], ['review', 'Needs review'], ['done', 'Exported']];
const state = (e) => ({ review: e.progress.stages.some((s) => s.review), done: !!e.progress.stages.find((s) => s.key === 'export')?.done });

export default function Home() {
  const { openProject, toast, refreshEpisodes, route, go, alerts } = useStudio();
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [act, busy] = useAction();
  const creating = new URLSearchParams(route.query).get('new') === '1';

  const load = useCallback(() => api.get('/api/dashboard').then(setData).catch((e) => toast(e.message, 'error')), [toast]);
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [load]);
  if (!data) return <div className="muted">Loading…</div>;

  const sorted = [...data.episodes].sort((a, b) => b.number - a.number); // newest project first
  // the project last opened here, else the newest
  let lastId = 0; try { lastId = Number(localStorage.getItem('studio:lastProject')); } catch { /* private window */ }
  const latest = data.episodes.find((e) => e.id === lastId) || sorted[0];
  const shown = sorted.filter((e) => {
    const s = state(e);
    return `#${e.number} ${e.title} ${e.cast.join(' ')}`.toLowerCase().includes(q.toLowerCase()) && (filter === 'all' || (filter === 'open' ? !s.done : filter === 'review' ? s.review : s.done));
  });
  const active = data.jobs.filter((j) => j.status === 'running' || j.status === 'queued');

  return (
    <div className="home">
      <div className="stack">
        {latest && !creating && (
          <section className="resume">
            <div>
              <small>Continue where you left off</small>
              <h2>#{latest.number} {latest.title}</h2>
              <p>Next: {tabFor(nextStage(latest.progress)).full}</p>
            </div>
            <button className="btn primary big" onClick={() => openProject(latest.id, nextStage(latest.progress))}>Continue →</button>
          </section>
        )}
        {creating && <NewProject onCancel={() => go('projects')} onCreated={async (ep) => { await refreshEpisodes(); openProject(ep.id, 'lyrics'); }} />}

        <div className="home-tools">
          <input type="search" placeholder="Find a project or character" aria-label="Find a project" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="segmented">{FILTERS.map(([k, l]) => <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>)}</div>
          <span className="grow" />
          <button className="btn primary" onClick={() => go('projects?new=1')}><Icon name="plus" />New project</button>
        </div>

        <ul className="projects">
          {shown.map((e) => {
            const next = nextStage(e.progress); const lack = alerts.licensing[e.id]?.missing || 0;
            return (
              <li key={e.id}>
                <button className="project-open" onClick={() => openProject(e.id, next)} aria-label={`Open ${e.title}`}>
                  {e.thumbnail_url ? <img src={e.thumbnail_url} alt="" /> : <span>{e.number}</span>}
                </button>
                <div className="project-info">
                  <button className="project-name" onClick={() => openProject(e.id, next)}>{e.title}</button>
                  <div className="muted small ellipsis" title={e.cast.join(', ')}>{langName(e.language)} · {e.shots ? `${e.shots} shots · ` : ''}{e.cast.slice(0, 4).join(', ') || 'no characters yet'}{e.cast.length > 4 ? ` +${e.cast.length - 4}` : ''}</div>
                  <div className="row wrap">
                    {state(e).review && <span className="pill warn">Needs review</span>}
                    {lack > 0 && <a className="pill warn std-missing" href={`#/standards?project=${e.id}`}>Licensing data missing: {lack}</a>}
                    {state(e).done && <span className="pill done">Exported</span>}
                  </div>
                </div>
                <div className="project-stages">
                  {e.progress.stages.map((s) => {
                    const t = PROJECT_TABS.find((x) => x.key === s.key);
                    return <button key={s.key} className={`${s.done ? 'done' : ''} ${s.review ? 'review' : ''}`} title={`${t?.full}: ${s.review || s.detail}`} aria-label={`${t?.full}: ${s.review || s.detail}`} onClick={() => openProject(e.id, s.key)}><span>{t?.label}</span></button>;
                  })}
                </div>
                <div className="project-actions">
                  <button className="btn primary small" onClick={() => openProject(e.id, next)}>{tabFor(next).label} →</button>
                  <button className="btn ghost small" disabled={busy} title="Duplicate project" aria-label="Duplicate project" onClick={() => act(async () => { await api.post(`/api/episodes/${e.id}/duplicate`); await refreshEpisodes(); await load(); }, 'Project duplicated')}><Icon name="copy" /></button>
                  <Confirm className="btn ghost small" title="Delete project" text="Delete this project?" onYes={() => act(async () => { await api.del(`/api/episodes/${e.id}`); await refreshEpisodes(); load(); }, 'Project deleted')}><Icon name="trash" /></Confirm>
                </div>
              </li>
            );
          })}
        </ul>
        {!data.episodes.length && <div className="empty">No projects yet. Click <b>New project</b> to start with lyrics.</div>}
        {data.episodes.length > 0 && !shown.length && <div className="empty">No project matches.</div>}
      </div>

      <aside className="stack">
        <div className="card">
          <h3>Needs attention</h3>
          {alerts.list.map((a) => <a key={a.text} className="attention" href={`#/${a.to}`}>{a.text}</a>)}
          {!alerts.list.length && <p className="muted">{alerts.error ? 'Could not check.' : alerts.loaded ? 'Nothing open.' : 'Checking…'}</p>}
        </div>
        <div className="card">
          <h3>Library</h3>
          <p><a href="#/world">World style description →</a></p>
          <div className="home-stats">
            <a href="#/characters"><b>{data.counts.character || 0}</b>Characters</a>
            <a href="#/props"><b>{(data.counts.location || 0) + (data.counts.prop || 0)}</b>Scenery & props</a>
          </div>
        </div>
        <div className="card">
          <h3>{active.length ? 'Rendering now' : 'Latest renders'}</h3>
          <JobList jobs={active.length ? active : data.jobs.slice(0, 3)} onChange={load} />
        </div>
      </aside>
    </div>
  );
}

function NewProject({ onCancel, onCreated }) {
  const [act, busy] = useAction();
  const [f, setF] = useState({ title: '', language: 'en' });
  const create = () => act(async () => onCreated(await api.post('/api/episodes', f)), 'Project created: start with the lyrics');
  return (
    <div className="card new-project-form">
      <h3>New project</h3>
      <div className="grid2">
        <Field label="Project name"><input autoFocus value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Elephant and Monkey at the River" onKeyDown={(e) => e.key === 'Enter' && f.title.trim() && create()} /></Field>
        <Field label="Language" hint={f.language === 'en' ? 'Lyrics in English only.' : `Lyrics sung in ${langName(f.language)}, with an English meaning line for you (not sung).`}>
          <LanguageSelect value={f.language} onChange={(language) => setF({ ...f, language })} />
        </Field>
      </div>
      <p className="muted small">You will be asked for the creative direction inside the project; Cinematic is used until you choose.</p>
      <div className="row end">
        <button className="btn ghost" onClick={onCancel}>Cancel</button>
        <button className="btn primary" disabled={!f.title.trim() || busy} onClick={create}>Create and write the lyrics →</button>
      </div>
    </div>
  );
}
