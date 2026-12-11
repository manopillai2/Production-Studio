// Stage 3: one cartoon picture per beat, drawn locally (FLUX on ComfyUI, via the studio's existing local tool; no paid service).
// Prompts are composed from the locked cast looks + place + shot + expression + light, so the same person is described the same way every time.
import fs from 'node:fs';
import path from 'node:path';
import { REPO, ROOT, exists, hash, loadStyle, log, pad, run, writeJson } from './util.mjs';

export function composePrompt(plan, beat, style) {
  const chars = beat.characters.map((id) => plan.characters.find((c) => c.id === id)).filter(Boolean);
  const place = plan.places.find((p) => p.id === beat.place);
  return [
    style.image.prefix,
    style.image.shots[beat.shot],
    chars.length ? chars.map((c) => c.look).join('. ') : '',
    beat.expression ? `Expression and posture: ${beat.expression}` : '',
    beat.action,
    place ? `Setting: ${place.look}` : '',
    beat.light ? `Lighting: ${beat.light}` : '',
    style.image.suffix,
  ].filter(Boolean).join('. ').replace(/\.\./g, '.');
}

/** All drawn versions of a beat's picture, newest first (beat-03-v2.png ...). */
export const versions = (P, beat) => {
  if (!exists(P.images)) return [];
  const re = new RegExp(`^beat-${pad(beat.id)}-v(\\d+)\\.png$`);
  return fs.readdirSync(P.images).map((n) => [n.match(re), n]).filter(([m]) => m).sort((a, b) => b[0][1] - a[0][1]).map(([m, n]) => ({ v: Number(m[1]), file: path.join(P.images, n) }));
};
/** The picture used for a beat: the one chosen in plan.json ("image": "beat-02-v3.png"), otherwise the newest. */
export const latestImage = (P, beat) => {
  if (beat.image && exists(path.join(P.images, beat.image))) return path.join(P.images, beat.image);
  return versions(P, beat)[0]?.file || null;
};

/** redo: array of beat ids to draw again (new seed, earlier versions are kept). */
export async function images(story, P, plan, { redo = [], force = false } = {}) {
  const style = loadStyle();
  const todo = plan.beats.filter((b) => redo.includes(b.id) || force || !latestImage(P, b));
  // a redo means "use the new picture": drop any earlier hand-picked choice for that beat
  for (const b of plan.beats) if (redo.includes(b.id)) delete b.image;
  writeJson(P.plan, plan);
  if (!todo.length) { log('images: all pictures exist (use --redo 3,5 for specific beats)'); return; }
  const jobs = todo.map((b) => {
    const version = (versions(P, b)[0]?.v || 0) + 1;
    return { name: `beat-${pad(b.id)}`, prompt: composePrompt(plan, b, style), seed: hash(`${P.slug}:${b.id}:${version}`), width: style.image.width, height: style.image.height };
  });
  fs.mkdirSync(P.images, { recursive: true });
  const jobsFile = path.join(P.work, 'image-jobs.json');
  writeJson(jobsFile, { style: '', jobs });
  log(`images: drawing ${jobs.length} picture(s) locally (about 10-30 s each)...`);
  const tool = path.join(REPO, 'tools', 'local-ai', 'imagegen.mjs');
  const res = await run('node', [tool, jobsFile, P.images], { allowFail: true, inherit: true });
  if (res.code === 3) throw new Error('images: not enough free memory/GPU for the local image model. Close other GPU programs (or the studio server) and run again; finished pictures are kept.');
  const missing = plan.beats.filter((b) => !latestImage(P, b));
  if (missing.length) throw new Error(`images: ${missing.length} beat(s) have no picture yet (${missing.map((b) => b.id).join(', ')}). Run again to retry.`);
}

/** A single sheet of all pictures with beat numbers, for a quick look before rendering. */
export async function contactSheet(P, plan) {
  const files = plan.beats.map((b) => latestImage(P, b)).filter(Boolean);
  if (!files.length) return null;
  const out = path.join(P.work, 'contact-sheet.jpg');
  const cols = 4; const rows = Math.ceil(files.length / cols);
  const inputs = files.flatMap((f) => ['-i', f]);
  const labels = files.map((_, i) => `[${i}:v]scale=480:270,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='${i + 1}':x=8:y=6:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.6[t${i}]`).join(';');
  const layout = files.map((_, i) => `${(i % cols) * 480}_${Math.floor(i / cols) * 270}`).join('|');
  const graph = `${labels};${files.map((_, i) => `[t${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=black[o]`;
  const fs_ = path.join(P.work, 'contact.filter');
  fs.writeFileSync(fs_, graph);
  await run(process.env.FFMPEG_PATH || 'ffmpeg', ['-y', ...inputs, '-/filter_complex', fs_, '-map', '[o]', '-frames:v', '1', '-q:v', '3', out], { allowFail: true });
  return exists(out) ? out : null;
}
