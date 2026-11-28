// The six places inside a project, in order. The first five match the server's progress stages.
export const PROJECT_TABS = [
  { key: 'lyrics', n: 1, label: 'Lyrics', full: 'Lyrics', icon: 'lyrics' },
  { key: 'cast', n: 2, label: 'Cast & sets', full: 'Characters & Scenery', icon: 'cast' },
  { key: 'music', n: 3, label: 'Music', full: 'Music & Vocals', icon: 'music' },
  { key: 'animate', n: 4, label: 'Animate', full: 'Animate & Assemble', icon: 'assemble' },
  { key: 'export', n: 5, label: 'Export', full: 'Preview & Export', icon: 'film' },
  { key: 'release', n: 6, label: 'Release', full: 'Release & Archive', icon: 'shield' },
];

/** Where to go when opening a project: the first unfinished stage, then any stage needing review, else Release. */
export function nextStage(progress) {
  const list = progress?.stages || [];
  if (!list.length) return 'lyrics';
  return (list.find((s) => !s.done) || list.find((s) => s.review))?.key || 'release';
}
export const tabFor = (key) => PROJECT_TABS.find((t) => t.key === (key === 'assemble' ? 'animate' : key)) || PROJECT_TABS[0];
