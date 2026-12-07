import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { StudioContext, Toasts, useToasts } from './ui.jsx';
import Home from './pages/Home.jsx';
import Project, { ProjectBar } from './pages/Project.jsx';
import Channel from './pages/Channel.jsx';
import Library from './pages/Library.jsx';
import Connections from './pages/Connections.jsx';
import MotionLibrary from './pages/MotionLibrary.jsx';
import LocalGallery from './pages/LocalGallery.jsx';
import AnimationStudio from './pages/AnimationStudio.jsx';
import Playground from './pages/Playground.jsx';
import WorldStyle from './pages/WorldStyle.jsx';
import Standards from './pages/Standards.jsx';
import Icon, { AppMark } from './icons.jsx';
import { ReferenceHost } from './reference.jsx';
import CommandPalette from './shell/CommandPalette.jsx';
import { useAlerts } from './shell/Alerts.jsx';
import { AREAS, LIBRARY_TABS, SETTINGS_TABS } from './shell/nav.js';
import { PROJECT_TABS } from './shell/stages.js';
import { guardLeave } from './shell/leaveGuard.js';

const parseRoute = () => {
  const [path, query = ''] = window.location.hash.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'project' && parts[1]) return { page: 'project', projectId: Number(parts[1]), stage: parts[2] || null, query };
  return { page: parts[0] || 'projects', query };
};
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* private window */ } return null; };

export default function App() {
  const [route, setRoute] = useState(parseRoute());
  const [episodes, setEpisodes] = useState([]);
  const [episode, setEpisode] = useState(null);
  const [channel, setChannel] = useState(null);
  const [health, setHealth] = useState(null);
  const [palette, setPalette] = useState(false);
  const [bell, setBell] = useState(false);
  const [theme, setTheme] = useState(() => store('studio:theme') || 'light');
  const { toasts, push } = useToasts();
  const episodeId = route.page === 'project' ? route.projectId : null;
  const alerts = useAlerts(`${route.page}:${episodeId}`);

  useEffect(() => { document.documentElement.dataset.theme = theme; store('studio:theme', theme); }, [theme]);
  useEffect(() => {
    let current = window.location.hash;
    const on = () => {
      if (window.location.hash === current) return;
      // work in progress (a video rendering in this tab) would be lost by leaving the screen
      if (!guardLeave()) { window.location.hash = current; return; }
      current = window.location.hash; setRoute(parseRoute()); setBell(false);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const go = useCallback((p) => { window.location.hash = `/${p}`; }, []);
  const openProject = useCallback((id, stage) => go(`project/${id}${stage ? `/${stage}` : ''}`), [go]);
  const setEpisodeId = useCallback((id) => { if (id) openProject(id); }, [openProject]);

  const refreshEpisodes = useCallback(async () => { const l = await api.get('/api/episodes'); setEpisodes(l); return l; }, []);
  const refreshEpisode = useCallback(async (id = episodeId) => {
    if (!id) { setEpisode(null); return null; }
    try { const e = await api.get(`/api/episodes/${id}`); setEpisode(e); return e; }
    catch (err) { push(err.message, 'error'); setEpisode(null); return null; }
  }, [episodeId, push]);
  const refreshChannel = useCallback(async () => setChannel(await api.get('/api/channel')), []);
  const refreshHealth = useCallback(async () => setHealth(await api.get('/api/health')), []);

  useEffect(() => {
    Promise.all([refreshHealth(), refreshEpisodes(), refreshChannel()]).catch((e) => push(e.message, 'error'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (episode?.id !== episodeId) setEpisode(null); refreshEpisode(episodeId); }, [episodeId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const key = (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((p) => !p); }
      else if (e.key === '/' && !typing) { e.preventDefault(); setPalette(true); }
      else if (e.altKey && episodeId && /^Digit[1-6]$/.test(e.code)) { e.preventDefault(); openProject(episodeId, PROJECT_TABS[Number(e.code.slice(5)) - 1].key); }
      else if (e.key === 'Escape') setBell(false);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [episodeId, openProject]);

  const ctx = useMemo(() => ({
    toast: push, go, openProject, episodes, episodeId, episode, setEpisode, setEpisodeId,
    refreshEpisode, refreshEpisodes, channel, refreshChannel, health, refreshHealth, route, alerts,
  }), [push, go, openProject, episodes, episodeId, episode, setEpisodeId, refreshEpisode, refreshEpisodes, channel, refreshChannel, health, refreshHealth, route, alerts]);

  let pageEl, title;
  switch (route.page) {
    case 'project': pageEl = <Project />; break;
    case 'characters': pageEl = <Library key="character" kind="character" />; break;
    case 'rigged': pageEl = <Library key="rigged" kind="character" rigged />; break;
    case 'props': pageEl = <Library key="prop" kind="prop" />; break;
    case 'locations': pageEl = <Library key="location" kind="location" />; break;
    case 'landscapes': pageEl = <Library key="landscape" kind="landscape" />; break;
    case 'localgallery': pageEl = <LocalGallery />; break;
    case 'playground': pageEl = <Playground />; break;
    case 'motion': pageEl = <MotionLibrary />; break;
    case 'animstudio': pageEl = <AnimationStudio />; break;
    case 'world': pageEl = <WorldStyle />; break;
    case 'channel': pageEl = <Channel />; break;
    case 'connections': pageEl = <Connections />; break;
    case 'standards': pageEl = <Standards key={route.query} />; title = 'Studio Standards'; break;
    default: pageEl = <Home />; title = 'Projects';
  }
  const area = AREAS.find((a) => a.pages.includes(route.page));
  const sub = area?.id === 'world' ? LIBRARY_TABS : area?.id === 'channel' ? SETTINGS_TABS : null;
  const last = episodes.find((e) => e.id === Number(episodeId || store('studio:lastProject'))) || episodes.at(-1);
  useEffect(() => { if (episodeId) store('studio:lastProject', String(episodeId)); }, [episodeId]);
  const claude = health?.providers?.find((p) => p.id === 'claude');
  const dot = (ok, label) => <span className={`sys-dot ${ok}`} title={label} />;

  return (
    <StudioContext.Provider value={ctx}>
      <div className="shell">
        <aside className="rail">
          <a className="rail-brand" href="#/projects" title={channel?.name || 'Rhymes Automation'}><AppMark size={34} /></a>
          <nav aria-label="Main">
            <a href="#/projects" className={area?.id === 'projects' ? 'active' : ''}><Icon name="home" size={20} /><span>Home</span></a>
            {last && <a href={`#/project/${last.id}`} className={route.page === 'project' ? 'active' : ''} title={last.title}><Icon name="film" size={20} /><span>Project</span></a>}
            {AREAS.slice(1).map((a) => <a key={a.id} href={`#/${a.id}`} className={area?.id === a.id ? 'active' : ''}><Icon name={a.icon} size={20} /><span>{a.label}</span></a>)}
          </nav>
          <div className="rail-foot">
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title={theme === 'dark' ? 'Light colours' : 'Dark colours'} aria-label="Change colour theme"><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} /></button>
            {health && <a href="#/connections" className="rail-status" title={`Assistant ${claude?.state === 'active' ? 'on' : 'off'} · FFmpeg ${health.ffmpeg ? 'ready' : 'missing'} · Paid generation ${health.paidGenerationEnabled ? 'ON' : 'off'}`}>
              {dot(claude?.state === 'active' ? 'ok' : '', 'Assistant')}{dot(health.ffmpeg ? 'ok' : 'bad', 'FFmpeg')}{dot(health.paidGenerationEnabled ? 'warn' : '', 'Paid generation')}
              {health.paidGenerationEnabled && <small>Paid on</small>}
            </a>}
          </div>
        </aside>
        <div className="shell-main">
          <header className="topbar">
            {route.page === 'project' ? <ProjectBar /> : sub ? (
              <>
                <h1>{area.label}</h1>
                <nav className="subnav" aria-label={area.label}>{sub.map((t) => <a key={t.id} href={`#/${t.id}`} className={route.page === t.id || (t.id === 'props' && route.page === 'locations') ? 'active' : ''}>{t.label}</a>)}</nav>
              </>
            ) : <h1>{title}</h1>}
            <span className="grow" />
            <button className="search-btn" onClick={() => setPalette(true)}><Icon name="search" /><span>Search</span><kbd>Ctrl K</kbd></button>
            <div className="bell-wrap">
              <button className="icon-btn" aria-label={`${alerts.list.length} things need attention`} aria-expanded={bell} onClick={() => setBell(!bell)}>
                <Icon name="bell" size={18} />{(alerts.list.length > 0 || alerts.error) && <i>{alerts.error ? '?' : alerts.list.length}</i>}
              </button>
              {bell && <div className="bell-menu">
                <b>Needs attention</b>
                {alerts.error && <p className="warn">Could not check. Reload the page.</p>}
                {alerts.list.map((a) => <a key={a.text} href={`#/${a.to}`} onClick={() => setBell(false)}>{a.text}</a>)}
                {!alerts.list.length && !alerts.error && <p className="muted">{alerts.loaded ? 'Nothing open.' : 'Checking…'}</p>}
              </div>}
            </div>
          </header>
          <main className="content">{pageEl}</main>
        </div>
        {palette && <CommandPalette close={() => setPalette(false)} />}
        <Toasts toasts={toasts} />
        <ReferenceHost />
      </div>
    </StudioContext.Provider>
  );
}
