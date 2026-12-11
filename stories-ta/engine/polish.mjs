// Voice polish: the author's own recording becomes the standard narration voice (profile "b2" by default), same words and delivery.
// Runs after the recording is recognised. Switch off per story with "voiceProfile": "none" in story.json.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, exists, log, readJson, run } from './util.mjs';

export const profilePath = (name) => path.join(ROOT, 'style', 'voices', `${name}.json`);

export async function polishVoice(story, P, voiceFile, { fresh = true } = {}) {
  const name = story.voiceProfile ?? 'b2';
  if (name === 'none') { log('voice polish: off for this story (voiceProfile "none"), narration is the raw recording'); return false; }
  if (!exists(profilePath(name))) throw new Error(`Unknown voice profile "${name}" (see stories-ta/style/voices/)`);
  const py = path.join(ROOT, '.venv-svc', 'Scripts', 'python.exe');
  if (!exists(py) || !exists(path.join(ROOT, 'vendor', 'seed-vc', 'inference.py'))) {
    throw new Error('Voice polish is not set up here. See stories-ta/README.md "Voice polish" (needs .venv-svc and vendor/seed-vc), or set "voiceProfile": "none" in story.json to use the raw recording.');
  }
  const rec = path.join(P.work, 'segments.recording.json');
  if (fresh || !exists(rec)) fs.copyFileSync(P.segments, rec);   // the recognised timing of the raw recording, kept so the polish can be redone any time
  log(`voice polish: profile ${name} (your own delivery, bold voice; local, a few minutes)...`);
  await run(py, [path.join(ROOT, 'engine', 'polish.py'), voiceFile, rec, profilePath(name), path.join(P.work, 'polish'), P.narration, P.segments], { inherit: true });
  return true;
}

/** Text stories: the directed narration (timing, pauses, emotion fixed) is converted to the chosen voice profile (default B2). Same length, so nothing shifts. */
export async function convertNarration(story, P, { dynamic = false } = {}) {
  const name = story.voiceProfile ?? 'b2';
  if (name === 'none') return false;
  if (!exists(profilePath(name))) throw new Error(`Unknown voice profile "${name}" (see stories-ta/style/voices/)`);
  const py = path.join(ROOT, '.venv-svc', 'Scripts', 'python.exe');
  if (!exists(py) || !exists(path.join(ROOT, 'vendor', 'seed-vc', 'inference.py'))) {
    throw new Error('Voice polish is not set up here. See stories-ta/README.md "Voice polish", or set "voiceProfile": "none" in story.json to keep the plain narrator.');
  }
  log(`voice polish: converting the narration to profile ${name} (local, a few minutes)...`);
  await run(py, [path.join(ROOT, 'engine', 'convert.py'), P.narration, profilePath(name), path.join(P.work, 'polish'), ...(dynamic ? ['--dynamic'] : [])], { inherit: true });
  return true;
}

export const profileSig = (story) => { const f = profilePath(story.voiceProfile ?? 'b2'); return (story.voiceProfile ?? 'b2') === 'none' || !exists(f) ? 'none' : fs.readFileSync(f, 'utf8'); };
