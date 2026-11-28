// The mandatory quality-control checklist. A check passes automatically only when the studio can really measure it;
// everything else stays "manual review required" until a person records a result.
import path from 'node:path';
import { one, all } from '../db.js';
import { MEDIA_DIR } from '../paths.js';
import { probe } from '../media.js';
import { config, doc, putDoc, audit, now, sha256File, StdError } from './store.js';
import { lyricLines, finishedVideos } from './project.js';
import { ageProfile, projectDirection } from './libraries.js';
import { latestReport, latestReview, ffmpeg } from './screening.js';

const I = (id, group, text, phase = 'release') => ({ id, group, text, phase });
export const QC_ITEMS = [
  I('age', 'Creative', 'Content is appropriate for the intended age group'),
  I('lyrics-simple', 'Creative', 'Lyrics are simple, accurate and understandable'),
  I('repetition', 'Creative', 'Repetition serves a meaningful purpose'),
  I('facts', 'Creative', 'Educational information is factually correct'),
  I('participation', 'Creative', 'Learning and participation opportunities are present'),
  I('safe', 'Creative', 'Characters show safe, positive behaviour; emotional tone is right'),
  I('story', 'Creative', 'Story and scene progression are coherent'),
  I('ending', 'Creative', 'Natural, satisfying ending'),
  I('music', 'Audio', 'Music is melodic and comfortable; vocals clear and well pronounced'),
  I('mix', 'Audio', 'Backing never overpowers the voice; no sudden or uncomfortable sounds'),
  I('loudness', 'Audio', 'Loudness and peaks are within the delivery limits'),
  I('av-sync', 'Audio', 'Audio is in sync and matches the video length'),
  I('identity', 'Audio', 'Musical identity fits the brand'),
  I('characters', 'Animation', 'Character identity is consistent across shots'),
  I('movement', 'Animation', 'Movements are smooth, readable and slow enough to copy'),
  I('lipsync', 'Animation', 'Lip-sync and actions are accurate'),
  I('clipping', 'Animation', 'No clipping, floating or foot sliding (run tools/testing/clearance.mjs and look)'),
  I('contact', 'Animation', 'Hands, feet and playground equipment contact is believable and safe'),
  I('full-review', 'Animation', 'Complete shots, transitions and final frames reviewed in the finished video'),
  I('direction', 'Direction', 'The approved creative direction is followed'),
  I('camera', 'Direction', 'Camera is gentle, purposeful and supports the direction'),
  I('overlap', 'Direction', 'No overlapping or collapsed shots'),
  I('pace', 'Direction', 'Cuts and transitions are not too fast'),
  I('clutter', 'Direction', 'No clutter; one clear focus; colours vibrant but comfortable'),
  I('flashing', 'Direction', 'No flashing, distracting effects or attention-trap techniques'),
  I('visual-match', 'Direction', 'Visuals match the lyrics (counts, colours, objects, actions)'),
  I('render', 'Direction', 'Rendering quality and resolution meet the delivery standard'),
  I('captions', 'Direction', 'Captions are accurate and readable; foreground clear on small screens'),
  I('original', 'Publishing', 'Original work, consistent with the brand'),
  I('licences', 'Publishing', 'Commercial-use permissions reviewed and licensing evidence available'),
  I('screen-assets', 'Publishing', 'Asset and final-video copyright screening completed'),
  I('conflicts', 'Publishing', 'Potential copyright conflicts reviewed'),
  I('metadata', 'Publishing', 'Title and thumbnail are accurate; no keyword stuffing or sales pressure'),
  I('kids-policy', 'Publishing', 'YouTube Kids principles, Made for Kids setting and AI disclosure reviewed (check current policy)'),
  I('youtube-check', 'After upload', 'YouTube private-upload copyright check completed', 'publish'),
  I('reuse', 'Efficiency', 'Approved assets reused where suitable; no unnecessary paid calls or unreviewed costs'),
];

const parse = (s, d) => { try { return JSON.parse(s); } catch { return d; } };
/** Shot start/end from the lyric timing (same rules as the engine's shotTimes). */
export function shotSpans(shots, timing, duration) {
  const lines = timing?.lines || []; const n = shots.length; if (!n) return [];
  const inAudio = (v, end) => (v == null || !duration ? v : (end ? v <= duration + 0.05 : v < duration) ? v : null);
  const starts = shots.map((s, k) => inAudio(s.start_override, false) ?? (k === 0 ? 0 : lines[s.line_from]?.start) ?? null);
  const total = duration || lines.at(-1)?.end || n * 4;
  for (let k = 0; k < n; k++) if (starts[k] == null) starts[k] = k === 0 ? 0 : starts[k - 1] + Math.max(0.5, (total - starts[k - 1]) / (n - k + 1));
  return shots.map((s, k) => ({ shot: s, start: starts[k], end: inAudio(s.end_override, true) ?? (k < n - 1 ? starts[k + 1] : total) }));
}

const result = (status, detail) => ({ status, detail });
const auto = (ok, good, bad) => (ok ? result('auto_pass', good) : result('failed', bad));
const hint = (text) => result('manual_required', text);

export async function measureVideo(abs) {
  const sha = await sha256File(abs);
  const cached = doc('video-metrics', 0, sha);
  if (cached) return cached;
  const meta = probe(abs);
  const a = await ffmpeg(['-i', abs, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const sum = a.err.slice(a.err.lastIndexOf('Summary:'));
  const v = await ffmpeg(['-i', abs, '-an', '-vf', 'fps=10,scale=160:90,signalstats,metadata=print:key=lavfi.signalstats.YAVG,blackdetect=d=1:pix_th=0.05', '-f', 'null', '-']);
  const y = [...v.err.matchAll(/YAVG=([\d.]+)/g)].map((m) => Number(m[1]));
  // a flash is a quick brightness jump that reverses; report the worst number of reversals inside one second
  const jumps = y.slice(1).map((x, i) => ({ t: (i + 1) / 10, d: x - y[i] })).filter((x) => Math.abs(x.d) > 25);
  const reversals = jumps.filter((j, i) => i && Math.sign(j.d) !== Math.sign(jumps[i - 1].d) && j.t - jumps[i - 1].t <= 0.5);
  const flashes = Math.max(0, ...reversals.map((r) => reversals.filter((q) => q.t >= r.t && q.t < r.t + 1).length));
  const fps = Number(v.err.match(/Video:[^\n]*?([\d.]+) fps/)?.[1] || 0);
  const num = (re) => { const m = sum.match(re); return m ? Number(m[1]) : null; };
  return putDoc('video-metrics', 0, { width: meta.width, height: meta.height, duration: meta.duration, fps,
    lufs: num(/I:\s+(-?[\d.]+) LUFS/), truePeak: num(/Peak:\s+(-?[\d.]+) dBFS/),
    flashesPerSecond: flashes, black: [...v.err.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]), brightnessSamples: y.length }, sha);
}

export async function runQc(projectId, { videoJobId = null } = {}) {
  const ep = one('SELECT * FROM episodes WHERE id=?', projectId);
  if (!ep) throw new StdError(404, 'Project not found.');
  const age = ageProfile(projectId); const cfg = config();
  const lines = lyricLines(projectId);
  const timing = parse(ep.timing, {});
  const shots = all('SELECT * FROM scene_shots WHERE episode_id=? ORDER BY position, id', projectId).map((s) => ({ ...s, actors: parse(s.actors, []), camera: parse(s.camera, {}) }));
  const videos = finishedVideos(projectId);
  const video = videoJobId ? videos.find((v) => v.job_id === videoJobId) : videos[0];
  if (videoJobId && !video) throw new StdError(404, 'That exported video was not found.');
  const audio = ep.master_audio_id && one('SELECT * FROM assets WHERE id=?', ep.master_audio_id);
  const spans = shotSpans(shots, timing, audio?.duration);
  const r = {};
  for (const i of QC_ITEMS) r[i.id] = hint('A person needs to check this.');

  if (lines.length) {
    const long = lines.filter((l) => l.text.split(/\s+/).length > age.maxWordsPerLine);
    const unique = new Set(lines.map((l) => l.text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim())).size;
    const rep = 1 - unique / lines.length;
    r['lyrics-simple'] = long.length ? result('failed', `${long.length} line(s) longer than ${age.maxWordsPerLine} words, e.g. “${long[0].text}”.`) : hint(`All ${lines.length} lines are within ${age.maxWordsPerLine} words. Check meaning, grammar and pronunciation.`);
    r.repetition = hint(`${Math.round(rep * 100)}% of lines are repeats (guide: at least ${Math.round(age.minRepetition * 100)}%)${rep < age.minRepetition ? ', below the guide' : ''}. Check the repetition helps learning.`);
    r.participation = hint(`${lines.filter((l) => /\?|can you|let'?s|your turn|say |clap|wave|count/i.test(l.text)).length} line(s) look like a question or invitation.`);
  }
  if (spans.length) {
    const bad = spans.filter((s) => !(s.end - s.start > 0.2));
    const overlap = spans.slice(1).filter((s, i) => s.start < spans[i].end - 0.05);
    r.overlap = auto(!bad.length && !overlap.length, `${spans.length} shots on the timeline, none overlapping or collapsed. Also watch the video.`, `${bad.length} collapsed and ${overlap.length} overlapping shot(s).`);
    const short = spans.filter((s) => s.end - s.start < age.minShotSeconds);
    const shortFade = spans.filter((s) => s.shot.camera.transition === 'dissolve' && s.end - s.start < 3);
    r.pace = auto(!short.length && !shortFade.length, `Every shot is at least ${age.minShotSeconds} s; no dissolve sits on a short shot.`, `${short.length} shot(s) under ${age.minShotSeconds} s; ${shortFade.length} dissolve(s) on shots under 3 s.`);
    const spinOrbit = spans.filter((s) => s.shot.camera.preset === 'orbit' && s.shot.actors.some((a) => a.motion?.type === 'spin' || /spin|merry/i.test(a.ride?.type || a.ride?.equipment || '')));
    r.camera = spinOrbit.length ? result('failed', `${spinOrbit.length} shot(s) orbit while the subject spins.`) : hint(`Camera moves used: ${[...new Set(spans.map((s) => s.shot.camera.preset))].join(', ')}. Check they are gentle and purposeful.`);
    const crowded = spans.filter((s) => s.shot.actors.length > age.maxActors + age.maxProps);
    r.clutter = hint(`${crowded.length ? `${crowded.length} shot(s) have more than ${age.maxActors + age.maxProps} actors and props (rooms and furniture may count). ` : 'Actor and prop counts are within the guide. '}Look at the frames.`);
    if (audio?.duration) {
      const outro = audio.duration - (timing.lines?.filter((l) => l.end != null).at(-1)?.end || 0);
      r.ending = outro >= cfg.delivery.minEndingSeconds ? hint(`${outro.toFixed(1)} s after the last line. Check the ending feels calm and complete.`) : result('failed', `Only ${outro.toFixed(1)} s after the last line (guide: ${cfg.delivery.minEndingSeconds} s).`);
    }
  }
  const dir = projectDirection(projectId);
  r.direction = dir?.status === 'approved' ? hint(`Approved direction: ${[dir.primary, ...dir.secondary].join(' + ')}. Compare the video with it.`) : hint('No direction was chosen for this project, so the default (Cinematic) applies. Choose one on the Plan tab.');

  if (video) {
    const m = await measureVideo(path.join(MEDIA_DIR, video.rel));
    const d = cfg.delivery;
    r.render = auto(m.height >= d.minHeight && Math.abs(m.fps - d.fps) < 0.5 && !m.black.some((b) => b[0] > 1 && b[1] < m.duration - 1),
      `${m.width}×${m.height}, ${m.fps} fps, no black gaps. Still look for artefacts.`, `${m.width}×${m.height} at ${m.fps} fps with ${m.black.length} black stretch(es); required: height ${d.minHeight}, ${d.fps} fps.`);
    if (m.lufs != null) r.loudness = auto(m.lufs >= d.loudnessLufs[0] && m.lufs <= d.loudnessLufs[1] && !(m.truePeak > d.maxTruePeakDb),
      `${m.lufs} LUFS, true peak ${m.truePeak} dB.`, `${m.lufs} LUFS (allowed ${d.loudnessLufs.join(' to ')}), true peak ${m.truePeak} dB (max ${d.maxTruePeakDb}).`);
    else r.loudness = result('not_validated', 'No audio measurement.');
    if (audio?.duration && m.duration) r['av-sync'] = Math.abs(m.duration - audio.duration) > 0.5 ? result('failed', `Video ${m.duration.toFixed(1)} s, song ${audio.duration.toFixed(1)} s.`) : hint(`Lengths match (${m.duration.toFixed(1)} s). Watch a few lines to confirm sync.`);
    r.flashing = m.flashesPerSecond > 3 ? result('failed', `Up to ${m.flashesPerSecond} brightness reversals in one second.`) : hint(`No rapid brightness flashing measured (${m.brightnessSamples} samples). Also check for attention-trap effects.`);
  } else for (const k of ['render', 'loudness', 'av-sync', 'flashing']) r[k] = result('not_validated', 'No finished video yet.');

  const report = latestReport(projectId); const review = latestReview(projectId);
  const current = !!video && report?.videoJobId === video.job_id;
  r['screen-assets'] = current ? result('auto_pass', `Local screening of ${report.at.slice(0, 10)} covers this video.`) : result('not_validated', 'Run the copyright screening for this video.');
  r.conflicts = current && review?.decision === 'Approved for intended use after review' ? result('manual_pass', `${review.reviewer}: ${review.notes.slice(0, 120)}`)
    : review?.decision === 'Blocked pending resolution' ? result('failed', 'Screening review: blocked pending resolution.') : hint('Record the screening review.');
  r.licences = !current ? result('not_validated', 'Run the screening to list missing evidence.') : report.licensing.length ? result('failed', `${report.licensing.length} file(s) lack complete, reviewed evidence. Complete it, or escalate with a written reason.`) : result('auto_pass', 'Every used file has reviewed evidence.');
  r.captions = timing.approved ? hint('Lyric timing is approved. Read the captions in the video.') : result('failed', 'Lyric timing is not approved (Stage 3).');
  const yt = doc('youtube-check', projectId);
  r['youtube-check'] = yt?.result ? result(yt.result === 'no issues found' ? 'manual_pass' : 'failed', `${yt.result} (${yt.checked_at}). Not a legal clearance.`) : result('not_validated', 'Upload privately and record the result.');

  // a person's recorded result stays only while it is about the same video
  const manual = doc('qc-manual', projectId)?.items || {};
  const items = QC_ITEMS.map((i) => {
    const a = r[i.id]; const m = manual[i.id];
    const keep = m && m.videoJobId === (video?.job_id ?? null);
    return { ...i, ...(keep ? { status: m.status, detail: `${m.by}: ${m.note || 'checked'}`, automatic: a } : a) };
  });
  return putDoc('qc-run', projectId, { at: now(), videoJobId: video?.job_id ?? null, items, gate: gate(items) });
}
/** What blocks final approval. */
export function gate(items) {
  const blocking = items.filter((i) => i.phase === 'release' && !['auto_pass', 'manual_pass', 'na'].includes(i.status)).map((i) => ({ id: i.id, text: i.text, status: i.status, detail: i.detail }));
  return { ready: !blocking.length, blocking };
}
export function recordQc(projectId, { items, by }) {
  if (!String(by || '').trim()) throw new StdError(400, 'Enter your name.');
  const run = doc('qc-run', projectId);
  if (!run) throw new StdError(400, 'Run the checks first.');
  const prev = doc('qc-manual', projectId)?.items || {};
  for (const x of items || []) {
    const item = QC_ITEMS.find((i) => i.id === x.id);
    if (!item) throw new StdError(400, `Unknown check ${x.id}.`);
    if (!['manual_pass', 'failed', 'na', 'manual_required'].includes(x.status)) throw new StdError(400, 'A person can record: passed, failed, not applicable, or needs review.');
    const note = String(x.note || '').trim();
    const seen = run.items.find((i) => i.id === x.id);
    const autoFailed = seen?.status === 'failed' || seen?.automatic?.status === 'failed';
    if ((x.status === 'na' || (x.status === 'manual_pass' && autoFailed)) && !note) throw new StdError(400, `“${item.text}”: write why it can pass or does not apply.`);
    prev[x.id] = { status: x.status, note: note.slice(0, 1000), by: String(by).slice(0, 100), at: now(), videoJobId: run.videoJobId };
  }
  audit('qc.recorded', { items, by }, projectId);
  return putDoc('qc-manual', projectId, { items: prev });
}
