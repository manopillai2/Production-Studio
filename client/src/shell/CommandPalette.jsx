// Ctrl+K: jump to any project, stage or page by typing a few letters.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStudio } from '../ui.jsx';
import Icon from '../icons.jsx';
import { PROJECT_TABS } from './stages.js';
import { LIBRARY_TABS, SETTINGS_TABS, STANDARDS_TABS } from './nav.js';

export default function CommandPalette({ close }) {
  const { episodes, episode, go } = useStudio();
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const listRef = useRef();
  const items = useMemo(() => {
    const out = [];
    if (episode) for (const t of PROJECT_TABS) out.push({ group: 'This project', label: t.full, hint: `Alt+${t.n}`, icon: t.icon, to: `project/${episode.id}/${t.key}` });
    for (const e of episodes) out.push({ group: 'Projects', label: `#${e.number} ${e.title}`, icon: 'film', to: `project/${e.id}` });
    out.push({ group: 'Actions', label: 'Home: all projects', icon: 'home', to: 'projects' }, { group: 'Actions', label: 'New project', icon: 'plus', to: 'projects?new=1' });
    for (const t of LIBRARY_TABS) out.push({ group: 'My World', label: t.label, icon: t.icon, to: t.id });
    for (const [id, label] of STANDARDS_TABS) out.push({ group: 'Studio Standards', label, icon: 'shield', to: `standards?tab=${id}` });
    for (const t of SETTINGS_TABS) out.push({ group: 'Settings', label: t.label, icon: t.icon, to: t.id });
    // stages of other projects only appear once you type
    for (const e of episodes) if (e.id !== episode?.id) for (const t of PROJECT_TABS) out.push({ group: 'Stages in other projects', label: `${e.title} · ${t.full}`, icon: t.icon, to: `project/${e.id}/${t.key}`, onlySearch: true });
    return out;
  }, [episodes, episode]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = items.filter((x) => (words.length ? words.every((w) => `${x.label} ${x.group}`.toLowerCase().includes(w)) : !x.onlySearch)).slice(0, 40);
  useEffect(() => { listRef.current?.querySelector('.on')?.scrollIntoView({ block: 'nearest' }); }, [i]);
  const pick = (x) => { if (!x) return; close(); go(x.to); };
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(found.length - 1, n + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(0, n - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(found[i]); }
    else if (e.key === 'Escape') close();
  };
  let group = '';
  return (
    <div className="palette-back" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="palette" role="dialog" aria-label="Search and jump">
        <input autoFocus value={q} placeholder="Jump to a project, stage or page…" aria-label="Search" onChange={(e) => { setQ(e.target.value); setI(0); }} onKeyDown={key} />
        <div className="palette-list" ref={listRef}>
          {found.map((x, n) => {
            const head = x.group !== group; group = x.group;
            return (
              <div key={`${x.group}|${x.to}|${x.label}`}>
                {head && <div className="palette-group">{x.group}</div>}
                <button className={n === i ? 'on' : ''} onMouseMove={() => setI(n)} onClick={() => pick(x)}><Icon name={x.icon} /><span>{x.label}</span>{x.hint && <kbd>{x.hint}</kbd>}</button>
              </div>
            );
          })}
          {!found.length && <p className="muted palette-none">Nothing found.</p>}
        </div>
        <div className="palette-foot"><kbd>↑</kbd><kbd>↓</kbd> choose · <kbd>Enter</kbd> open · <kbd>Esc</kbd> close</div>
      </div>
    </div>
  );
}
