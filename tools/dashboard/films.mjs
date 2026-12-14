// Full films: finds each rhyme's final video, thumbnail and PUBLISHING.txt under storage/media/exports.
import fs from 'node:fs';
import path from 'node:path';

const HEADINGS = /^(TITLE|SHORTER TITLE|DETAILED DESCRIPTION|DESCRIPTION|TAGS|NOTES|UPLOAD|THUMBNAIL)\b/;

export function readPublishing(text) {
  const blocks = {}; let key = null;
  for (const line of text.replace(/^﻿/, '').split(/\r?\n/)) {
    const head = line.match(HEADINGS);
    if (head) { key = head[1]; blocks[key] = []; } else if (key && !/^[-=]{5,}\s*$/.test(line)) blocks[key].push(line);
  }
  const get = (k) => (blocks[k] || []).join('\n').trim();
  return {
    title: get('TITLE').split('\n')[0],
    description: get('DETAILED DESCRIPTION') || get('DESCRIPTION'),
    tags: get('TAGS').split(/\n\s*\n/)[0].replace(/\n/g, ' ').split(',').map((t) => t.trim()).filter(Boolean),
  };
}

// Returns { "storage/media/exports/episode-N": pack } for every episode that has publishing notes and a video.
export function filmPacks(root) {
  const EXP = path.join(root, 'storage/media/exports');
  const register = (() => { try { return fs.readFileSync(path.join(root, 'registry/RHYME-STATUS.md'), 'utf8'); } catch { return ''; } })();
  const out = {};
  for (const line of register.split(/\r?\n/)) {
    const c = line.split('|').map((x) => x.trim());
    if (!/^\d+$/.test(c[1] || '') || c.length < 10) continue;
    const ep = (c[5].match(/episode-(\d+)/) || [])[1] || (c[3].match(/\d+/) || [])[0];
    const base = path.join(EXP, 'episode-' + ep);
    if (!ep || !fs.existsSync(base)) continue;
    const notes = fs.readdirSync(base, { recursive: true }).map((f) => path.join(base, f))
      .filter((f) => path.basename(f) === 'PUBLISHING.txt').sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
    if (!notes) continue;
    const dir = path.dirname(notes);
    const videos = fs.readdirSync(dir).filter((f) => /\.mp4$/i.test(f) && !/share|medium|480p|720p|silent|muted|preview/i.test(f)).map((f) => path.join(dir, f));
    const named = path.join(root, c[5].replace(/`/g, ''));
    const video = videos.find((v) => v === named) || videos.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
    if (!video) continue;
    const text = fs.readFileSync(notes, 'utf8');
    const image = text.match(/thumbnail[^\n]*?([\w./-]+\.(?:jpe?g|png))/i)?.[1];
    const thumb = image && fs.existsSync(path.join(dir, image)) ? path.join(dir, image) : null;
    out['storage/media/exports/episode-' + ep] = { ...readPublishing(text), video, thumb, rhyme: c[2], status: c[6], mb: Math.round(fs.statSync(video).size / 1e6) };
  }
  return out;
}
