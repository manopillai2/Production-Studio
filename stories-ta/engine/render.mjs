// Stage 4: assemble. Each picture gets a slow camera move for exactly its stretch of narration, pictures dissolve into each other,
// captions are burned in, narration (and optional music) is mixed and levelled. Draft = 1280x720 (default); --final = 1920x1080.
import fs from 'node:fs';
import path from 'node:path';
import { FADE, FFMPEG, FPS, duration, exists, loadStyle, log, pad, readJson, run, writeJson } from './util.mjs';
import { buildCaptions } from './captions.mjs';
import { latestImage } from './images.mjs';

const TAIL = 1.4; // seconds of the last picture after the last word

export function buildTimeline(plan, segments) {
  const beats = plan.beats.map((b, i) => {
    const start = i === 0 ? 0 : segments[b.from].start;     // each picture appears when its first line starts (the first one at 0)
    const end = i === plan.beats.length - 1 ? segments[b.to].end + TAIL : plan.beats[i + 1] && segments[plan.beats[i + 1].from].start;
    return { id: b.id, start: +start.toFixed(3), end: +end.toFixed(3), camera: b.camera, emotion: b.emotion };
  });
  return { beats, total: beats.at(-1).end };
}

function motion(camera, frames, strength) {
  const N = frames; const s = strength;
  const cx = 'iw/2-(iw/zoom/2)'; const cy = 'ih/2-(ih/zoom/2)';
  switch (camera) {
    case 'pull-out': return { z: `${1 + s}-${s}*on/${N}`, x: cx, y: cy };
    case 'pan-left': return { z: `${1 + s}`, x: `(iw-iw/zoom)*(1-on/${N})`, y: cy };
    case 'pan-right': return { z: `${1 + s}`, x: `(iw-iw/zoom)*(on/${N})`, y: cy };
    case 'drift-up': return { z: `${1 + s}`, x: cx, y: `(ih-ih/zoom)*(1-on/${N})` };
    case 'drift-down': return { z: `${1 + s}`, x: cx, y: `(ih-ih/zoom)*(on/${N})` };
    case 'hold': return { z: `1+0.03*on/${N}`, x: cx, y: cy };
    default: return { z: `1+${s}*on/${N}`, x: cx, y: cy }; // push-in
  }
}

async function makeClip(img, out, seconds, camera, size, strength) {
  const frames = Math.max(2, Math.round(seconds * FPS));
  const m = motion(camera, frames, strength);
  const [w, h] = size;
  const vf = `scale=${w * 4}:${h * 4}:flags=lanczos,zoompan=z='${m.z}':x='${m.x}':y='${m.y}':d=${frames}:s=${w}x${h}:fps=${FPS},format=yuv420p`;
  await run(FFMPEG, ['-y', '-i', img, '-vf', vf, '-frames:v', String(frames), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-r', String(FPS), out]);
}

/** Dissolve a list of clip files into one, in a single ffmpeg graph. `lens` are the clip lengths in seconds (each already includes its overlap). */
async function chain(files, lens, out, { final = null } = {}) {
  const inputs = files.flatMap((f) => ['-i', f]);
  const lines = []; let label = '[0:v]'; let acc = lens[0];
  for (let i = 1; i < files.length; i++) {
    const offset = +(acc - FADE).toFixed(3);
    const next = `[x${i}]`;
    lines.push(`${label}[${i}:v]xfade=transition=fade:duration=${FADE}:offset=${offset}${next}`);
    label = next; acc = offset + lens[i];
  }
  const args = ['-y', ...inputs];
  if (!final) {
    if (!lines.length) { fs.copyFileSync(files[0], out); return acc; }
    const sf = out + '.filter'; fs.writeFileSync(sf, lines.join(';'));
    await run(FFMPEG, [...args, '-/filter_complex', sf, '-map', label, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', String(FPS), out]);
    return acc;
  }
  // final pass: captions + audio
  const n = files.length; const a = final.audio; const music = final.music;
  const graph = [...lines];
  graph.push(`${label}subtitles=filename=captions.ass:fontsdir='${final.fontsDir.replace(':', '\\:')}'[vout]`);
  const audioIn = [];
  audioIn.push('-i', a);
  let aLabel = `[${n}:a]`;
  if (music) {
    audioIn.push('-stream_loop', '-1', '-i', music);
    graph.push(`[${n + 1}:a]volume=${final.musicDb}dB,afade=t=in:d=2[m]`);
    graph.push(`${aLabel}[m]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[mix]`);
    aLabel = '[mix]';
  }
  graph.push(`${aLabel}highpass=f=70,loudnorm=I=${final.loudness}:TP=-1.5:LRA=11,apad[aout]`);
  const sf = path.join(final.cwd, 'final.filter'); fs.writeFileSync(sf, graph.join(';'));
  await run(FFMPEG, [...args, ...audioIn, '-/filter_complex', 'final.filter', '-map', '[vout]', '-map', '[aout]', '-t', String(final.total),
    '-c:v', 'libx264', '-preset', final.preset, '-crf', String(final.crf), '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out], { cwd: final.cwd });
  return acc;
}

export async function render(story, P, plan, segments, { finalSize = false, music = null, version = '' } = {}) {
  const style = loadStyle();
  const size = finalSize ? [1920, 1080] : [1280, 720];
  const tl = buildTimeline(plan, segments);
  writeJson(P.timeline, tl);
  buildCaptions(story, P, segments, plan);

  const tag = (finalSize ? '1080p' : 'draft') + (version ? `-${version}` : '');
  const clipDir = path.join(P.clips, tag); fs.mkdirSync(clipDir, { recursive: true });
  const files = []; const lens = [];
  for (const [i, b] of tl.beats.entries()) {
    const img = latestImage(P, plan.beats[i]);
    if (!img) throw new Error(`render: no picture for beat ${b.id}. Run the images stage.`);
    const last = i === tl.beats.length - 1;
    const len = +(b.end - b.start + (last ? 0 : FADE)).toFixed(3);
    const key = path.join(clipDir, `clip-${pad(b.id)}-${path.basename(img, '.png')}-${len}-${b.camera}.mp4`);
    if (!exists(key)) { log(`render: camera move ${i + 1}/${tl.beats.length} (${b.camera}, ${len}s)`); await makeClip(img, key, len, b.camera, size, style.camera.strength); }
    files.push(key); lens.push(len);
  }
  // join in groups of 8 so very long stories never open hundreds of files at once
  let cur = files; let curLens = lens; let round = 0;
  while (cur.length > 8) {
    const nf = []; const nl = [];
    for (let i = 0; i < cur.length; i += 8) {
      const g = cur.slice(i, i + 8); const gl = curLens.slice(i, i + 8);
      const o = path.join(clipDir, `group-${round}-${pad(i / 8)}.mp4`);
      nl.push(await chain(g, gl, o)); nf.push(o);
    }
    cur = nf; curLens = nl; round++;
  }
  fs.mkdirSync(P.out, { recursive: true });
  const out = path.join(P.out, `${P.slug}-${tag}.mp4`);
  // run the last pass from the work folder so the subtitle file path stays simple
  const rel = (f) => path.relative(P.work, f).replace(/\\/g, '/');
  await chain(cur.map(rel), curLens, path.relative(P.work, out).replace(/\\/g, '/'), {
    final: { audio: rel(P.narration), music: music ? path.resolve(music) : null, musicDb: style.audio.musicDb, loudness: style.audio.loudness, total: tl.total.toFixed(2), cwd: P.work,
      fontsDir: style.captions.fontsDir, crf: finalSize ? 17 : 23, preset: finalSize ? 'medium' : 'veryfast' },
  });
  const secs = await duration(out);
  log(`render: ${out}  (${secs.toFixed(1)} s, ${tag})`);
  return out;
}
