// Preview-first rule (user, 1 Dec 2026): anything larger than a low-quality preview needs the user's explicit approval
// of that exact direction. Shared by the server and tools/render. Approvals: config/render-approvals.json.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { changedSinceApproval } from '../../tools/motion/lock.mjs';

export const PREVIEW_MAX = [960, 540];
export const APPROVALS = process.env.RENDER_APPROVALS || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../config/render-approvals.json');

const VOLATILE = new Set(['id', 'episode_id', 'position', 'created_at', 'updated_at']);
const stable = (v, top) => Array.isArray(v) ? v.map((x) => stable(x, top))
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().filter((k) => !(top && VOLATILE.has(k))).map((k) => [k, stable(v[k], false)])) : v;

/** Changes when the shots, lyric timing, look or song change. `scene` is what /api/episodes/:id/scene returns. */
export function fingerprint(scene) {
  const data = { shots: scene.shots.map((s) => stable(s, true)), timing: stable(scene.timing), look: stable(scene.look), audio: scene.audio?.url || null };
  return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex').slice(0, 20);
}

export const readApprovals = () => { try { return JSON.parse(fs.readFileSync(APPROVALS, 'utf8')); } catch { return {}; } };

export const isPreviewSize = (w, h) => w <= PREVIEW_MAX[0] && h <= PREVIEW_MAX[1];

/** null when a final render is allowed, otherwise the reason it is not. */
export function refusal(episodeId, scene) {
  const a = readApprovals()[String(episodeId)];
  const how = `Make a low-quality preview instead (node tools/render/preview.mjs ${episodeId}). Only after the user explicitly approves the video and asks for 4K: node tools/render/approve.mjs ${episodeId} --words "<the user's own words>".`;
  if (!a) return `Preview-first rule: episode ${episodeId} has no approval for a final render. ${how}`;
  if (a.fingerprint !== fingerprint(scene)) return `Preview-first rule: episode ${episodeId} changed after it was approved on ${a.approved_at}. It needs a new preview and a new approval. ${how}`;
  const moved = changedSinceApproval(scene);
  if (moved.length) return `Motion lock: the motion files of ${moved.map((m) => m.key).join(', ')} changed after approval (${moved[0].changed[0]}). Restore them, or make a new preview and approval.`;
  return null;
}
