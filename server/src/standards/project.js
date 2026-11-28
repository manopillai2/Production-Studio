// Everything one project is made of: database rows and the files they point to.
import fs from 'node:fs';
import path from 'node:path';
import { db, one, all } from '../db.js';
import { MEDIA_DIR } from '../paths.js';
import { StdError, posix } from './store.js';

const parse = (s, d) => { try { return JSON.parse(s); } catch { return d; } };
const inList = (ids) => (ids.length ? ids.map(() => '?').join(',') : 'NULL');

export function projectRows(projectId) {
  const ep = one('SELECT * FROM episodes WHERE id=?', projectId);
  if (!ep) throw new StdError(404, 'Project not found.');
  const rows = { episodes: [ep] };
  for (const t of ['lyrics', 'shots', 'captions', 'jobs', 'chat_messages', 'cast_suggestions', 'asset_cards', 'scene_shots', 'meshy_calls', 'episode_cast']) {
    rows[t] = all(`SELECT * FROM ${t} WHERE episode_id=?`, projectId);
  }
  const cardIds = rows.asset_cards.map((c) => c.id);
  rows.card_revisions = all(`SELECT * FROM card_revisions WHERE card_id IN (${inList(cardIds)})`, ...cardIds);
  const itemIds = [...new Set([...rows.asset_cards.flatMap((c) => [c.item_id, c.match_item_id, c.landscape_item_id]), ...rows.episode_cast.map((c) => c.item_id)].filter(Boolean))];
  rows.items = all(`SELECT * FROM items WHERE id IN (${inList(itemIds)})`, ...itemIds);
  rows.item_versions = all(`SELECT * FROM item_versions WHERE item_id IN (${inList(itemIds)})`, ...itemIds);
  const vIds = rows.item_versions.map((v) => v.id);
  const shotIds = rows.shots.map((s) => s.id);
  rows.assets = all(`SELECT * FROM assets WHERE (owner_type='version' AND owner_id IN (${inList(vIds)})) OR (owner_type='episode' AND owner_id=?) OR (owner_type='shot' AND owner_id IN (${inList(shotIds)})) OR owner_type='channel'`, ...vIds, projectId, ...shotIds);
  rows.settings = all(`SELECT * FROM settings WHERE key<>'connections'`);
  return rows;
}

const EXT = /\.(glb|gltf|fbx|blend|obj|usdz?|abc|png|jpe?g|webp|wav|mp3|m4a|aac|ogg|flac|mp4|mov|webm|srt|json|bin|hdr|exr|ttf|otf|woff2?)$/i;
const norm = (v) => {
  let s = String(v).replace(/\\/g, '/');
  const i = s.indexOf('/media/');
  if (i >= 0) s = s.slice(i + 7);
  return s;
};
function strings(v, acc) {
  if (typeof v === 'string') {
    const t = v.trim();
    if (t.startsWith('{') || t.startsWith('[')) { const j = parse(t, null); if (j) return strings(j, acc); }
    if (EXT.test(t) && t.length < 400) acc.push(norm(t));
  } else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, acc);
  return acc;
}

/** The latest finished videos of a project (newest first). */
export function finishedVideos(projectId) {
  return all(`SELECT * FROM jobs WHERE episode_id=? AND type IN ('render','export') AND status='done' ORDER BY id DESC`, projectId).map((j) => {
    const o = parse(j.output, {});
    const rel = o.mp4 ? norm(o.mp4) : null;
    return rel && fs.existsSync(path.join(MEDIA_DIR, rel)) ? { job_id: j.id, rel, name: path.basename(rel), at: j.updated_at, params: parse(j.params, {}), srt: o.srt ? norm(o.srt) : null } : null;
  }).filter(Boolean);
}

/** Files referenced by an external URI inside a .glb/.gltf (textures or buffers kept outside the model). */
export function externalUris(file) {
  try {
    let json;
    if (/\.gltf$/i.test(file)) json = JSON.parse(fs.readFileSync(file, 'utf8'));
    else {
      const fd = fs.openSync(file, 'r');
      try {
        const head = Buffer.alloc(20); fs.readSync(fd, head, 0, 20, 0);
        if (head.toString('ascii', 0, 4) !== 'glTF') return [];
        const body = Buffer.alloc(head.readUInt32LE(12)); fs.readSync(fd, body, 0, body.length, 20);
        json = JSON.parse(body.toString('utf8'));
      } finally { fs.closeSync(fd); }
    }
    return [...(json.images || []), ...(json.buffers || [])].map((x) => x.uri).filter((u) => u && !u.startsWith('data:'));
  } catch { return []; }
}

/**
 * Every media file the project refers to, marked required (used by the approved production) or history.
 * videoJobId picks the approved final video; other renders of the project are not part of the archive.
 */
export function projectFiles(projectId, videoJobId = null) {
  const rows = projectRows(projectId);
  const files = new Map();
  const add = (rel, role, required = false) => {
    if (!rel) return;
    const key = posix(rel);
    const f = files.get(key) || { rel: key, role, required: false };
    if (required && !f.required) { f.required = true; f.role = role; }
    files.set(key, f);
  };
  const ep = rows.episodes[0];
  const used = new Set();
  for (const s of rows.scene_shots) {
    const setting = parse(s.setting, {}); if (setting.card_id) used.add(setting.card_id);
    for (const a of parse(s.actors, [])) used.add(a.card_id);
  }
  const usedVersions = new Set();
  for (const c of rows.asset_cards.filter((x) => used.has(x.id))) {
    add(c.model_path, `3D model: ${c.name}`, true);
    if (c.saved_version_id) usedVersions.add(c.saved_version_id);
    const item = c.item_id || c.match_item_id;
    for (const v of rows.item_versions.filter((x) => x.item_id === item && x.status === 'approved')) usedVersions.add(v.id);
  }
  for (const a of rows.assets) {
    const needed = (a.owner_type === 'version' && usedVersions.has(a.owner_id) && ['model3d', 'rig', 'clip'].includes(a.category)) || a.id === ep.master_audio_id;
    add(a.file_path, a.id === ep.master_audio_id ? 'master song' : `${a.category}: ${a.label}`, needed);
  }
  const videos = finishedVideos(projectId);
  const video = videoJobId ? videos.find((v) => v.job_id === videoJobId) : videos[0];
  const otherVideos = new Set(videos.filter((v) => v !== video).map((v) => v.rel));
  const { jobs, ...rest } = rows;
  for (const rel of strings({ ...rest, jobParams: jobs.map((j) => j.params) }, [])) if (!otherVideos.has(rel) && (rel.includes('/') && !rel.startsWith('http'))) add(rel, 'referenced by project data', false);
  if (video) { add(video.rel, 'approved final video', true); if (video.srt) add(video.srt, 'captions', false); }
  const list = [...files.values()].map((f) => ({ ...f, abs: path.join(MEDIA_DIR, f.rel), exists: fs.existsSync(path.join(MEDIA_DIR, f.rel)) }));
  // textures or buffers kept outside a model are dependencies too
  for (const f of [...list]) if (f.exists && /\.(glb|gltf)$/i.test(f.rel)) for (const u of externalUris(f.abs)) {
    const rel = posix(path.join(path.dirname(f.rel), decodeURIComponent(u)));
    if (!files.has(rel)) list.push({ rel, role: `external file of ${f.rel}`, required: f.required, abs: path.join(MEDIA_DIR, rel), exists: !/^https?:/.test(u) && fs.existsSync(path.join(MEDIA_DIR, rel)) });
  }
  return { rows, files: list, video, usedCards: rows.asset_cards.filter((c) => used.has(c.id)) };
}

export const schemaSql = () => db.prepare(`SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY type DESC`).all().map((r) => r.sql);

/** Lyric lines of the approved lyrics (or the newest). */
export function lyricLines(projectId) {
  const ep = one('SELECT * FROM episodes WHERE id=?', projectId);
  const l = (ep?.approved_lyrics_id && one('SELECT * FROM lyrics WHERE id=?', ep.approved_lyrics_id)) || one('SELECT * FROM lyrics WHERE episode_id=? ORDER BY id DESC', projectId);
  return l ? parse(l.sections, []).flatMap((s) => s.lines.map((x) => ({ section: s.type, text: (ep.language === 'en' ? x.en || x.ta : x.ta || x.en) || '', en: x.en || '' }))).filter((x) => x.text.trim()) : [];
}
