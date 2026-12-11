// Shared helpers for the Tamil story engine (no dependencies beyond Node and the tools it calls).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');           // stories-ta/
export const REPO = path.resolve(ROOT, '..');                          // repo root (for the local image tool only)
export const PY = path.join(ROOT, '.venv', 'Scripts', 'python.exe');
export const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
export const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';
export const PREROLL = 0.6;   // seconds of quiet before the narration starts
export const FADE = 0.5;      // cross-dissolve between pictures, seconds
export const FPS = 30;

export const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
export const writeJson = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 1)); };
export const exists = (f) => fs.existsSync(f);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const pad = (n, w = 2) => String(n).padStart(w, '0');
export const log = (...a) => console.log(...a);

/** Keys live in stories-ta/.env (gitignored) or in the process environment. Never printed. */
export function env(name) {
  if (process.env[name]) return process.env[name];
  const f = path.join(ROOT, '.env');
  if (!exists(f)) return '';
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && m[1] === name) return m[2].replace(/^['"]|['"]$/g, '');
  }
  return '';
}

export function storyPaths(slug) {
  const dir = path.join(ROOT, 'stories', slug);
  const work = path.join(dir, 'work');
  return {
    slug, dir, work, input: path.join(dir, 'input'), out: path.join(dir, 'out'),
    storyJson: path.join(dir, 'story.json'),
    segments: path.join(work, 'segments.json'),
    narration: path.join(work, 'narration.wav'),
    plan: path.join(work, 'plan.json'),
    images: path.join(work, 'images'),
    clips: path.join(work, 'clips'),
    timeline: path.join(work, 'timeline.json'),
    ass: path.join(work, 'captions.ass'),
  };
}

export function loadStory(slug) {
  const P = storyPaths(slug);
  if (!exists(P.storyJson)) throw new Error(`No story "${slug}". Create it with: node stories-ta/engine/cli.mjs new ${slug}`);
  const story = { language: 'ta', input: 'auto', captions: 'both', voice: 'ta-IN-ValluvarNeural', rate: '-8%', ...readJson(P.storyJson) };
  return { story, P };
}

export function loadStyle() { return readJson(path.join(ROOT, 'style', 'style.json')); }

/** Run a program, collect output. Rejects on a non-zero exit unless allowFail. */
export function run(cmd, args, { cwd, allowFail = false, inherit = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd, windowsHide: true, stdio: inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'] });
    let stdout = ''; let stderr = '';
    child.stdout?.on('data', (d) => { stdout += d; });
    child.stderr?.on('data', (d) => { stderr = (stderr + d).slice(-8000); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0 && !allowFail) reject(new Error(`${path.basename(cmd)} exited ${code}\n${stderr.slice(-2500)}`));
      else resolve({ code, stdout, stderr });
    });
  });
}

export async function duration(file) {
  const { stdout } = await run(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  return parseFloat(stdout.trim());
}

/** Stable small integer from text (seeds, so a redo gives the same picture unless asked for a new one). */
export function hash(text) {
  let h = 2166136261;
  for (const c of text) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 2147483647;
}

export const tokens = (text) => text.trim().split(/\s+/).filter(Boolean);
