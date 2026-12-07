// The areas of the app and the pages inside each.
export const LIBRARY_TABS = [
  { id: 'world', label: 'World style', icon: 'palette' }, // the rules every creation follows: first, so it is easy to find
  { id: 'characters', label: 'Characters', icon: 'cast' },
  { id: 'localgallery', label: 'Local gallery', icon: 'cast' }, // everything built on this PC (Local AI + Build Locally)
  { id: 'playground', label: 'Playground', icon: 'sparkle' }, // ask a rigged character to walk, run, jump… and watch
  { id: 'rigged', label: 'Rigged', icon: 'assemble' },
  { id: 'props', label: 'Scenery & props', icon: 'sparkle' },
  { id: 'landscapes', label: 'Landscapes', icon: 'scenery' },
  { id: 'motion', label: 'Rigs & clips', icon: 'film' },
  { id: 'animstudio', label: 'Animation studio', icon: 'sparkle' },
];
export const SETTINGS_TABS = [
  { id: 'channel', label: 'Channel identity', icon: 'palette' },
  { id: 'connections', label: 'AI connections', icon: 'plug' },
];
export const STANDARDS_TABS = [['overview', 'Overview'], ['libraries', 'Direction & camera'], ['assets', 'Assets & evidence'], ['bible', 'Character & world bible'], ['archive', 'Archive & backups'], ['incidents', 'Copyright incidents'], ['settings', 'Standards settings']];

export const AREAS = [
  { id: 'projects', label: 'Home', icon: 'home', pages: ['projects'] },
  { id: 'world', label: 'My World', icon: 'globe', pages: [...LIBRARY_TABS.map((t) => t.id), 'locations'] },
  { id: 'standards', label: 'Standards', icon: 'shield', pages: ['standards'] },
  { id: 'channel', label: 'Settings', icon: 'settings', pages: SETTINGS_TABS.map((t) => t.id) },
];
