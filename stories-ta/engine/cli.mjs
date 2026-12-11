#!/usr/bin/env node
// Tamil story engine. Usage (from the repo root):
//   node stories-ta/engine/cli.mjs new <slug> [--title "..."]      create a story folder
//   node stories-ta/engine/cli.mjs run <slug> [options]            narration -> plan -> pictures -> video
//   node stories-ta/engine/cli.mjs status [<slug>]                 where each story stands
// run options:
//   --stage narrate|polish|plan|voice|images|render   run just one stage
//   --force                              redo the chosen stage(s) from scratch
//   --redo 3,5                           draw beats 3 and 5 again (new picture, old ones kept)
//   --final                              1080p render (default is the quick 1280x720 draft)
//   --version v2                         name the output <story>-draft-v2.mp4 (keeps earlier versions)
//   --music file.mp3                     optional music bed under the narration
//   --request                            only write work/plan-request.md (plan by hand, no API key needed)
//   node stories-ta/engine/cli.mjs adapt <slug>        text only: the narration-ready script (spoken Tamil adaptation when "spokenAdaptation": true), saved apart from the author's script
//   node stories-ta/engine/cli.mjs tts-status [engine]  which speech engines are ready, and the exact steps for the ones that are not
//   node stories-ta/engine/cli.mjs tts-sample <slug> --engine <name> [--blocks 0,5,6]   one short sample with a native engine (the story's own files are not touched)
//   node stories-ta/engine/cli.mjs check <slug>        transcript check: does the narration say what the script says? writes out/transcript-check.md/.json (local whisper, nothing leaves the PC)
import fs from 'node:fs';
import { engineStatus, ttsConfig, performNative } from './tts/index.mjs';
import path from 'node:path';
import { PY, ROOT, exists, loadStory, log, readJson, run, storyPaths, writeJson } from './util.mjs';
import { narrate, findText, findVoice } from './narrate.mjs';
import { plan as makePlan, writeRequest } from './plan.mjs';
import { images, contactSheet, latestImage } from './images.mjs';
import { render } from './render.mjs';
import { polishVoice } from './polish.mjs';
import { voice as makeVoice } from './voice.mjs';

const [cmd, slug, ...rest] = process.argv.slice(2);
const flag = (name) => rest.includes(`--${name}`);
const opt = (name) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : undefined; };

function usage() { console.log(fs.readFileSync(import.meta.filename, 'utf8').split('\n').slice(1, 14).map((l) => l.replace(/^\/\/ ?/, '')).join('\n')); }

async function main() {
  if (cmd === 'new') {
    if (!slug) return usage();
    const P = storyPaths(slug);
    if (exists(P.storyJson)) throw new Error(`Story "${slug}" already exists.`);
    fs.mkdirSync(P.input, { recursive: true });
    writeJson(P.storyJson, { title: opt('title') || slug, input: 'auto', captions: 'both', voice: 'ta-IN-ValluvarNeural', notes: '', voiceMode: 'native', ttsEngine: 'indic-speak', ttsVoice: 'arun', spokenAdaptation: true, performanceBaseline: { rate: 6, pitch: -24 }, voiceProfile: 'none', keepWords: [], characters: '' });   // permanent defaults (10 Dec 2026): the author only gives a story; the complete story goes in input/context/ when one scene is adapted
    log(`Created ${P.dir}\nPut your recording in input/ (any audio file) or your Tamil text in input/story.txt, then:\n  node stories-ta/engine/cli.mjs run ${slug}`);
    return;
  }
  if (cmd === 'status') {
    const root = path.join(ROOT, 'stories');
    for (const s of slug ? [slug] : fs.readdirSync(root).filter((n) => exists(path.join(root, n, 'story.json')))) {
      const P = storyPaths(s);
      const pl = exists(P.plan) ? readJson(P.plan) : null;
      const pics = pl ? pl.beats.filter((b) => latestImage(P, b)).length : 0;
      const vids = exists(P.out) ? fs.readdirSync(P.out).filter((n) => n.endsWith('.mp4')) : [];
      log(`${s}: input ${findVoice(P) ? 'voice' : findText(P) ? 'text' : 'MISSING'} | narration ${exists(P.segments) ? 'yes' : 'no'} | plan ${pl ? pl.beats.length + ' beats' : 'no'} | pictures ${pl ? `${pics}/${pl.beats.length}` : '-'} | videos ${vids.join(', ') || '-'}`);
    }
    return;
  }
  if (cmd === 'adapt' && slug) {   // text only: conversational passages (and the spoken adaptation when story.spokenAdaptation is true); no audio is made
    const { story, P } = loadStory(slug); const sf = path.join(P.work, 'segments.script.json');
    const { conversationalPlan } = await import('./flow.mjs');
    const c = await conversationalPlan(story, P, readJson(exists(sf) ? sf : P.segments).segments);
    log(`adapt: ${c.flow.passages.length} passages; read ${path.join(P.work, 'narration-script.txt')}`); return;
  }
  if (cmd === 'tts-status') {
    const cfg = ttsConfig();
    for (const n of (slug ? [slug] : Object.keys(cfg.engines))) {
      const st = await engineStatus(n);
      log(`${st.ready ? 'READY      ' : 'NOT READY  '} ${n}: ${cfg.engines[n]?.label || ''}`);
      st.problems.forEach((p) => log(`    - ${p}`)); st.steps.forEach((x, i) => log(`    ${i + 1}. ${x}`));
    }
    return;
  }
  if (cmd === 'tts-sample' && slug) {   // a short representative sample (default: the blocks for curiosity, the uncle, the mother, loneliness, conviction), one engine, nothing of the story is overwritten
    const { story, P } = loadStory(slug); const flag = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : null; };
    story.ttsEngine = flag('engine') || story.ttsEngine; story.ttsVoice = flag('voice') || story.ttsVoice;
    const segs = readJson(P.segments).segments; const only = (flag('blocks') || '').split(',').filter(Boolean).map(Number);
    const r = await performNative(story, P, segs, { only: only.length ? only : null, tag: '-sample', force: process.argv.includes('--force') });
    fs.mkdirSync(P.out, { recursive: true }); const mp3 = path.join(P.out, `sample-${story.ttsEngine}${story.ttsVoice ? '-' + story.ttsVoice : ''}.mp3`);
    await run('ffmpeg', ['-y', '-i', r.wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '192k', mp3]); log(`sample: ${mp3}`); return;
  }
  if (cmd === 'check' && slug) {   // transcript check of the narration of a story (see engine/check-speech.py for exactly how the score is made)
    const { P } = loadStory(slug);
    if (!exists(P.narration)) throw new Error('no narration yet: run the voice stage first');
    fs.mkdirSync(P.out, { recursive: true });
    const out = path.join(P.out, 'transcript-check');
    const py = exists(path.join(ROOT, '.venv-svc', 'Scripts', 'python.exe')) ? path.join(ROOT, '.venv-svc', 'Scripts', 'python.exe') : PY;   // the one with the GPU speech model
    await run(py, [path.join(ROOT, 'engine', 'check-speech.py'), P.narration, P.segments, `${out}.json`, `${out}.md`, slug], { inherit: true });
    log(`check: ${out}.md`); return;
  }
  if (cmd !== 'run' || !slug) return usage();

  const { story, P } = loadStory(slug);
  const only = opt('stage'); const force = flag('force');
  const want = (s) => !only || only === s;
  const redo = (opt('redo') || '').split(',').map(Number).filter(Boolean);

  if (only === 'polish') {   // redo just the voice polish of a story that already has its recording and recognised lines
    const v = findVoice(P); if (!v) throw new Error('polish needs your recording in the input folder');
    if (!(await polishVoice(story, P, v, { fresh: false }))) return; log('polish: done'); return;
  }
  const segments = await narrate(story, P, { force: force && only === 'narrate' });
  if (flag('request')) { log(`Request written: ${writeRequest(story, P, segments)}`); return; }
  if (only === 'narrate') return;
  if (story.audioOnly) {   // audio-only stories (narration tests) have no pictures: skip the picture plan, images and render
    if (only && only !== 'voice') { log(`audio-only story: the ${only} stage does not apply`); return; }
    await makeVoice(story, P, segments, null, { force: force && only === 'voice' }); return;
  }
  const pl = await makePlan(story, P, segments, { force: force && only === 'plan' });
  let spoken = segments;
  if (only === 'plan') { log(`plan: ${pl.beats.length} pictures, ${pl.characters.length} characters`); return; }
  if (want('voice') || want('render')) spoken = await makeVoice(story, P, segments, pl, { force: force && only === 'voice' });
  if (only === 'voice') return;
  if (want('images')) {
    await images(story, P, pl, { redo, force: force && only === 'images' });
    const sheet = await contactSheet(P, pl);
    if (sheet) log(`contact sheet: ${sheet}`);
  }
  if (want('render')) await render(story, P, pl, spoken, { finalSize: flag('final'), music: opt('music'), version: opt('version') });
}

main().catch((e) => { console.error(`\nERROR: ${e.message}`); process.exit(1); });
