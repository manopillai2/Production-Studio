// Pre-publishing copyright RISK screening. Local checks only, plus manual results. Never a legal clearance.
// No external service is called from here (none is implemented), so it costs nothing.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { all } from '../db.js';
import { FFMPEG } from '../media.js';
import { config, SCREEN_DIR, REFERENCE_DIR, doc, putDoc, addDoc, docs, audit, now, sha256File, walk, posix, StdError } from './store.js';
import { projectFiles, lyricLines } from './project.js';
import { scanAssets, evidenceFor } from './assets.js';

export const SCREEN_VERSION = 1;

export function ffmpeg(args) {
  return new Promise((resolve, reject) => {
    if (!FFMPEG) return reject(new StdError(400, 'FFmpeg is not installed.'));
    const p = spawn(FFMPEG, ['-hide_banner', '-nostdin', ...args], { windowsHide: true });
    const chunks = []; let err = '';
    p.stdout.on('data', (d) => chunks.push(d));
    p.stderr.on('data', (d) => { err += d; if (err.length > 8e6) err = err.slice(-4e6); });
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve({ out: Buffer.concat(chunks), err }) : reject(new Error(`FFmpeg failed: ${err.slice(-300)}`))));
  });
}

// ---------- images: 64-bit difference hash ----------
export async function imageHash(file) {
  const { out } = await ffmpeg(['-i', file, '-frames:v', '1', '-vf', 'scale=9:8:flags=area,format=gray', '-f', 'rawvideo', '-']);
  let bits = 0n;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits = (bits << 1n) | (out[y * 9 + x] > out[y * 9 + x + 1] ? 1n : 0n);
  return bits.toString(16).padStart(16, '0');
}
const distance = (a, b) => { let x = BigInt(`0x${a}`) ^ BigInt(`0x${b}`); let n = 0; while (x) { n += Number(x & 1n); x >>= 1n; } return n; };

// ---------- text: shared word runs ----------
const words = (t) => String(t).toLowerCase().replace(/[^\p{L}\p{M}\p{N}' ]+/gu, ' ').split(/\s+/).filter(Boolean);
export function sharedRuns(textA, textB, n) {
  const a = words(textA); const b = words(textB);
  const grams = new Set(); for (let i = 0; i + n <= b.length; i++) grams.add(b.slice(i, i + n).join(' '));
  const hits = [];
  for (let i = 0; i + n <= a.length; i++) {
    const g = a.slice(i, i + n).join(' ');
    // ignore runs that are mostly one repeated word ("up up up up")
    if (grams.has(g) && new Set(a.slice(i, i + n)).size >= Math.ceil(n / 2)) hits.push(g);
  }
  return [...new Set(hits)];
}

function textScreen(projectId, text, n) {
  const matches = [];
  const refs = walk(path.join(REFERENCE_DIR, 'lyrics')).filter((f) => /\.(txt|md)$/i.test(f));
  for (const f of refs) { const m = sharedRuns(text, fs.readFileSync(f, 'utf8'), n); if (m.length) matches.push({ source: `reference file ${path.basename(f)}`, passages: m.slice(0, 8) }); }
  for (const ep of all('SELECT id, title FROM episodes WHERE id<>?', projectId)) {
    const other = lyricLines(ep.id).map((l) => l.text).join('\n');
    if (!other || other === text) continue; // a copy of this project is our own song
    const m = sharedRuns(text, other, n);
    if (m.length) matches.push({ source: `own project “${ep.title}”`, own: true, passages: m.slice(0, 8) });
  }
  return { matches, referencesCompared: refs.length };
}

/** Extract the final audio and representative frames so they can be checked by hand or by a service later. */
async function extractFromVideo(videoAbs, dir) {
  const c = config().screening;
  fs.mkdirSync(path.join(dir, 'frames'), { recursive: true });
  await ffmpeg(['-y', '-i', videoAbs, '-vn', '-ac', '2', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '192k', path.join(dir, 'final-audio.mp3')]);
  // one pass: a frame at every clear scene change, plus one at a regular interval
  const { err } = await ffmpeg(['-y', '-i', videoAbs, '-an', '-vf', `scale=640:-2,select='isnan(prev_selected_t)+gt(scene\\,0.25)+gte(t-prev_selected_t\\,${Number(c.frameEverySeconds) || 10})',showinfo`,
    '-fps_mode', 'vfr', '-frames:v', String(c.maxFrames), '-q:v', '4', path.join(dir, 'frames', 'f%03d.jpg')]);
  const times = [...err.matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1]));
  return walk(path.join(dir, 'frames')).sort().map((f, i) => ({ file: path.basename(f), time: times[i] ?? null }));
}

const running = new Set();
export async function screenProject(projectId, { videoJobId = null, force = false } = {}) {
  if (running.has(projectId)) throw new StdError(409, 'Screening is already running for this project.');
  running.add(projectId);
  try {
    await scanAssets();
    const c = config().screening;
    const { files, video } = projectFiles(projectId, videoJobId);
    const refHashes = new Map(); const refImages = [];
    for (const f of walk(REFERENCE_DIR)) {
      refHashes.set(await sha256File(f), posix(path.relative(REFERENCE_DIR, f)));
      if (/\.(png|jpe?g|webp)$/i.test(f)) refImages.push({ name: path.basename(f), hash: await imageHash(f).catch(() => null) });
    }
    const refKey = `${refHashes.size}:${[...refHashes.keys()].sort().join('').slice(0, 64)}`;
    const items = []; let reused = 0;
    for (const f of files.filter((x) => x.exists && x.required && !x.rel.startsWith('exports/'))) {
      const sha = await sha256File(f.abs);
      const prev = doc('screen-item', 0, sha);
      const age = prev ? (Date.now() - Date.parse(prev.at)) / 864e5 : Infinity;
      if (!force && prev && prev.version === SCREEN_VERSION && prev.refKey === refKey && age < c.rescreenDays) { items.push({ ...prev, path: f.rel, reused: true }); reused++; continue; }
      const matches = [];
      if (refHashes.has(sha)) matches.push({ source: `identical to reference ${refHashes.get(sha)}` });
      if (/\.(png|jpe?g|webp)$/i.test(f.rel) && refImages.length) {
        const h = await imageHash(f.abs).catch(() => null);
        for (const r of refImages) if (h && r.hash && distance(h, r.hash) <= c.imageHashDistance) matches.push({ source: `looks like reference ${r.name}`, distance: distance(h, r.hash) });
      }
      items.push(putDoc('screen-item', 0, { at: now(), version: SCREEN_VERSION, refKey, sha256: sha, path: f.rel, role: f.role, matches,
        status: matches.length ? 'Potential match detected' : 'Manual review required' }, sha));
    }
    const text = lyricLines(projectId).map((l) => l.text).join('\n');
    const lyrics = textScreen(projectId, text, c.lyricNgram);
    let final = null;
    if (video) {
      const dir = path.join(SCREEN_DIR, `project-${projectId}`, `job-${video.job_id}`);
      const abs = files.find((f) => f.rel === video.rel).abs;
      const sha = await sha256File(abs);
      const cached = doc('screen-video', projectId, sha);
      if (!force && cached && cached.refKey === refKey && fs.existsSync(cached.folder)) final = cached;
      else {
        fs.rmSync(dir, { recursive: true, force: true });
        const frames = await extractFromVideo(abs, dir);
        const matches = [];
        for (const fr of refImages.length ? frames : []) {
          const h = await imageHash(path.join(dir, 'frames', fr.file));
          for (const r of refImages) if (r.hash && distance(h, r.hash) <= c.imageHashDistance) matches.push({ frame: fr.file, time: fr.time, source: r.name });
        }
        final = putDoc('screen-video', projectId, { video: video.rel, refKey, sha256: sha, folder: dir, frames, audio: 'final-audio.mp3', matches }, sha);
      }
    }
    const licensing = items.map((i) => { const e = evidenceFor(i.sha256); return { path: i.path, status: e.status, missing: e.missing }; }).filter((x) => x.status !== 'approved');
    const potential = items.some((i) => i.matches?.length) || lyrics.matches.some((m) => !m.own) || final?.matches?.length;
    const report = {
      at: now(), videoJobId: video?.job_id || null, videoSha: final?.sha256 || null,
      status: potential ? 'Potential match detected' : licensing.length ? 'Licensing evidence incomplete' : 'Manual review required',
      assetsScreened: items.length, reusedResults: reused,
      tools: ['Local: file hash, image difference hash against storage/screening-references, lyric word-run comparison, FFmpeg audio and frame extraction'],
      databases: `Own projects and ${refHashes.size} file(s) in storage/screening-references. No external database.`,
      items: items.map((i) => ({ path: i.path, sha256: i.sha256, status: i.status, matches: i.matches, reused: !!i.reused })),
      lyrics, video: final && { file: final.video, framesExtracted: final.frames.length, folder: final.folder, matches: final.matches },
      licensing,
      manualReview: ['Listen to and search the final audio (melody similarity is NOT checked)', 'Reverse-image search the characters and key frames in the screening folder', 'Search distinctive lyric lines on the web', 'Complete the YouTube private-upload check'],
      limitations: ['No audio fingerprinting service (ACRCloud etc.) is connected.', 'No web or reverse-image search runs automatically.', 'No melody or composition similarity check exists.', 'Image hashes only catch near-identical pictures.', 'No match found does NOT mean copyright-free.'],
      estimatedCost: '0 (local only)',
    };
    audit('screening.run', { status: report.status, assets: items.length, reused }, projectId);
    return addDoc('screen-report', projectId, report);
  } finally { running.delete(projectId); }
}
export const isScreening = (projectId) => running.has(projectId);
export const latestReport = (projectId) => docs('screen-report', projectId)[0] || null;

/** A person's review: results of manual or external searches and the decision. */
export function manualReview(projectId, b) {
  const report = latestReport(projectId);
  if (!report) throw new StdError(400, 'Run the screening first.');
  const decision = ['Approved for intended use after review', 'Blocked pending resolution', 'Manual review required', 'Potential match detected'].includes(b.decision) ? b.decision : null;
  if (!decision || !String(b.notes || '').trim() || !String(b.reviewer || '').trim()) throw new StdError(400, 'Give your name, what you checked, and a decision.');
  const rec = addDoc('screen-review', projectId, { report_id: report.id, decision, reviewer: String(b.reviewer).slice(0, 100), tools: String(b.tools || '').slice(0, 500), notes: String(b.notes).slice(0, 4000), at: now() });
  audit('screening.manual-review', { decision }, projectId);
  return rec;
}
export const latestReview = (projectId) => {
  const report = latestReport(projectId);
  return report ? docs('screen-review', projectId).find((r) => r.report_id === report.id) || null : null;
};
export function screeningState(projectId) {
  const report = latestReport(projectId); const review = latestReview(projectId);
  return { status: running.has(projectId) ? 'Screening in progress' : review?.decision || report?.status || 'Not screened', report, review };
}
export function reportMarkdown(projectId) {
  const r = latestReport(projectId); if (!r) return '# Copyright screening report\n\nStatus: Not screened';
  const rv = latestReview(projectId);
  return [`# Copyright screening report (project ${projectId})`, `Screened: ${r.at}`, `Status: **${rv?.decision || r.status}**`, 'This is a risk screening, not a legal copyright clearance.', '',
    `Tools: ${r.tools.join('; ')}`, `Databases: ${r.databases}`, `Assets screened: ${r.assetsScreened} (reused results: ${r.reusedResults})`, `Cost: ${r.estimatedCost}`, '',
    '## Assets screened', ...r.items.map((i) => `- ${i.path}: ${i.status}`), '',
    '## Potential matches', ...r.items.filter((i) => i.matches?.length).map((i) => `- ${i.path}: ${i.matches.map((m) => m.source).join(', ')}`), ...r.lyrics.matches.map((m) => `- Lyrics vs ${m.source}: “${m.passages.join('” / “')}”`), ...(r.video?.matches || []).map((m) => `- Video at ${m.time}s looks like ${m.source}`), '',
    '## Licensing evidence still missing', ...r.licensing.map((l) => `- ${l.path}: ${l.status} (${l.missing.join(', ')})`), '',
    '## Manual review needed', ...r.manualReview.map((x) => `- ${x}`), '', '## Limitations', ...r.limitations.map((x) => `- ${x}`), '',
    '## Review', rv ? `${rv.reviewer} on ${rv.at}: ${rv.decision}\nChecked with: ${rv.tools}\n${rv.notes}` : 'Not reviewed yet.'].join('\n');
}
