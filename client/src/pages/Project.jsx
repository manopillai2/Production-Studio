import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useStudio, useAction, EditField, Field, Confirm } from '../ui.jsx';
import { LanguageSelect } from '../langs.jsx';
import StageLyrics from '../stages/StageLyrics.jsx';
import StageCast from '../stages/StageCast.jsx';
import StageMusic from '../stages/StageMusic.jsx';
import StageAnimate from '../stages/StageAnimate.jsx';
import StageExport from '../stages/StageExport.jsx';
import StageRelease from '../stages/StageRelease.jsx';
import StageGuide, { useGuide } from '../stages/StageGuide.jsx';
import ProjectNotices from '../stages/ProjectNotices.jsx';
import Icon from '../icons.jsx';
import { PROJECT_TABS, nextStage, tabFor } from '../shell/stages.js';

export const STAGES = PROJECT_TABS;
const BODY = { lyrics: StageLyrics, cast: StageCast, music: StageMusic, animate: StageAnimate, export: StageExport, release: StageRelease };

/** The project's part of the top bar: which project, and its six stages with their state. */
export function ProjectBar() {
  const { episode, episodes, route, openProject } = useStudio();
  const current = route.stage ? tabFor(route.stage).key : null;
  return (
    <>
      <label className="project-pick" title="Switch to another project (you stay on the same stage)">
        <span>Switch project</span>
        <select className="project-switch" aria-label="Switch project" value={route.projectId} onChange={(e) => openProject(Number(e.target.value), current)}>
          {!episodes.some((e) => e.id === route.projectId) && <option value={route.projectId}>Loading…</option>}
          {episodes.map((e) => <option key={e.id} value={e.id}>#{e.number} {e.title}</option>)}
        </select>
      </label>
      <nav className="stage-tabs" aria-label="Project stages">
        {PROJECT_TABS.map((t) => {
          const s = episode?.progress.stages.find((x) => x.key === t.key);
          return (
            <button key={t.key} className={`stage-tab ${current === t.key ? 'current' : ''} ${s?.done ? 'done' : ''} ${s?.review ? 'review' : ''}`} onClick={() => openProject(route.projectId, t.key)}
              title={`${t.full}${s ? ` · ${s.review ? `Needs review: ${s.review}` : s.detail}` : ''} (Alt+${t.n})`} aria-current={current === t.key ? 'page' : undefined}>
              <i>{s?.review ? '!' : s?.done ? <Icon name="check" size={11} /> : t.n}</i><span>{t.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

export default function Project() {
  const { episode, route, openProject } = useStudio();
  const [showSettings, setShowSettings] = useState(false);
  const stage = tabFor(route.stage);
  const guide = useGuide(stage.key);
  const ready = episode?.id === route.projectId;
  // a link to a project without a stage goes to where the work is
  useEffect(() => { if (ready && !route.stage) window.location.replace(`#/project/${episode.id}/${nextStage(episode.progress)}`); }, [ready, route.stage, episode]);
  useEffect(() => { window.scrollTo(0, 0); }, [stage.key, route.projectId]);
  if (!ready || !route.stage) return <div className="muted">Loading project…</div>;
  const Body = BODY[stage.key];
  const next = PROJECT_TABS[stage.n];
  const prev = PROJECT_TABS[stage.n - 2];
  const state = episode.progress.stages.find((x) => x.key === stage.key);

  return (
    <div className="stack">
      <div className="stage-head">
        <div className="stage-title">
          <h2>{stage.full}</h2>
          {state && <span className={`pill ${state.review ? 'warn' : state.done ? 'done' : ''}`}>{state.review ? 'Needs review' : state.detail}</span>}
        </div>
        <div className="row">
          {guide.available && <button className={`btn small ${guide.open ? 'on' : ''}`} aria-expanded={guide.open} onClick={guide.toggle}><Icon name="help" />How this works</button>}
          <button className={`btn small ${showSettings ? 'on' : ''}`} aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}><Icon name="settings" />Project settings</button>
          {next && <button className="btn primary small" onClick={() => openProject(episode.id, next.key)}>Next: {next.label} →</button>}
        </div>
      </div>
      <ProjectNotices key={episode.id} projectId={episode.id} stage={route.stage} />
      {showSettings && <ProjectSettings />}
      {guide.open && <StageGuide stage={stage.key} />}
      <Body key={`${episode.id}-${stage.key}`} />
      <div className="row stage-nav">
        {prev && <button className="btn" onClick={() => openProject(episode.id, prev.key)}>← {prev.full}</button>}
        <span className="grow" />
        {next && <button className="btn primary" onClick={() => openProject(episode.id, next.key)}>Next: {next.full} →</button>}
      </div>
    </div>
  );
}

function ProjectSettings() {
  const { episode, setEpisode, refreshEpisodes, openProject, go } = useStudio();
  const [act, busy] = useAction();
  const save = (patch) => act(async () => { setEpisode(await api.put(`/api/episodes/${episode.id}`, patch)); refreshEpisodes(); }, 'Saved');
  return (
    <div className="card">
      <div className="grid2">
        <Field label="Project name"><EditField value={episode.title} onSave={(title) => save({ title })} /></Field>
        <Field label="Language" hint={episode.lyrics.length ? 'Changing the language does not translate existing lyrics: ask the lyrics assistant to rewrite them.' : null}>
          <LanguageSelect value={episode.language} onChange={(language) => save({ language })} />
        </Field>
      </div>
      <div className="row wrap">
        <button className="btn small" disabled={busy} onClick={() => act(async () => { const copy = await api.post(`/api/episodes/${episode.id}/duplicate`); await refreshEpisodes(); openProject(copy.id); }, 'Project duplicated')}><Icon name="copy" />Duplicate project</button>
        <span className="grow" />
        <Confirm className="btn ghost small" text="Delete this project? Library items and archived snapshots are kept." onYes={() => act(async () => { await api.del(`/api/episodes/${episode.id}`); await refreshEpisodes(); go('projects'); }, 'Project deleted')}>Delete project…</Confirm>
      </div>
    </div>
  );
}
