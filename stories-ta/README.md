# Bunny Meadow Stories (Tamil)

> **Starting a new story? Follow `NEW-STORY-PLAYBOOK.md` (14 Dec 2026). It replaces the older pipeline described below.**

A separate workspace for narrated Tamil stories told with still cartoon pictures. It does **not** use the rhyme engine, the 3D characters or the rhyme rules in `CLAUDE.md`.

You give it a story (your recorded voice, or typed Tamil text). It understands the story and its feeling, draws one cartoon picture per beat, times every picture to the narration, adds slow camera moves, Tamil + Tanglish captions with highlighted key words, and writes the video.

## One story, start to finish

```
node stories-ta/engine/cli.mjs new my-story --title "Working title"
```
Then put **either** your recording (any audio file: wav, mp3, m4a...) **or** your Tamil text (`story.txt`) in `stories-ta/stories/my-story/input/`. Optionally edit `story.json` (`notes`: who the story is about, the mood; `captions`: `both` | `tamil` | `tanglish`).

```
node stories-ta/engine/cli.mjs run my-story
```
That runs the four stages in order, and each stage keeps its result, so a re-run only does what is missing:

| Stage | What happens | Where |
|---|---|---|
| 1 narrate | Your voice is transcribed locally (Tamil, faster-whisper) and every word is timed. For typed text, a narrator voice reads it and the sentence clips give the timing. | `work/narration.wav`, `work/segments.json` |
| 2 plan | Claude reads the story and writes the cast (locked looks), places, one beat per picture (shot, expression, light, camera move) and the Tanglish captions. | `work/plan.json` |
| 2b voice | Text stories only: the director's per-line delivery (emotion, pace, pitch, softness, pauses) is spoken and the whole film is re-timed. Your own recording is never replaced. | `work/voice/`, `work/narration.wav` |
| 3 images | One picture per beat, drawn locally (FLUX on ComfyUI, free). Contact sheet to look over. | `work/images/`, `work/contact-sheet.jpg` |
| 4 render | Camera moves, dissolves, captions, narration, loudness. Draft is 1280x720. | `out/<story>-draft.mp4` plus `.ta.srt` and `.tanglish.srt` |

Useful options: `--stage plan|voice|images|render`, `--redo 3,5` (draw beats 3 and 5 again, older pictures are kept), `--force`, `--final` (1080p), `--music file.mp3`.
Check progress: `node stories-ta/engine/cli.mjs status`.

## Settings you need once

* **Claude key** (the director): copy `.env.example` to `.env` in this folder and set `ANTHROPIC_API_KEY`. Without it, `run <story> --request` writes the exact request to `work/plan-request.md`; the JSON reply saved as `work/plan.json` is used as-is (that is how the test story was planned).
* Local tools already installed: ffmpeg, ComfyUI + FLUX (the studio's), a Python environment in `.venv` (faster-whisper, edge-tts). Recreate it with `python -m venv .venv` and `.venv\Scripts\pip install faster-whisper edge-tts`.

## Fixing things
* A caption typo: edit the text in `work/segments.json`, delete `work/plan.json`'s matching line if needed, and run `--stage render`.
* A picture you do not like: `run <story> --redo <beat numbers>`, then `--stage render`.
* The plan (pictures, shots, expressions) is plain JSON in `work/plan.json`: change a beat's `action`, `expression` or `camera`, then `--redo` that beat.

## Honest limits (v1)
* Local FLUX draws a new face every time from the written cast description, so the same person looks **similar, not identical**, from picture to picture. This is the main weakness. A later upgrade (GPT Image with a character sheet, or a local reference-image model) fixes it; the pipeline already has one place to swap the picture maker (`engine/images.mjs`).
* Tamil speech recognition is good, not perfect: read the captions once. The typed-text route has exact words.
* The narrator voice for typed text is a neural text-to-speech voice (needs internet; the text is sent to Microsoft's speech service). Your own recording never leaves the machine.
* Pictures do not move inside the frame (camera moves only), by design, like the reference stories.

Voice options (`story.json`): `voice` (ta-IN-ValluvarNeural man, ta-IN-PallaviNeural woman), `voiceBackend` (`edge` default, or `parler` = local emotional voice, needs a Hugging Face login: see LEARNINGS).

Read `LEARNINGS.md` first: its ALWAYS TRUE list is everything the author has already asked for.
Rules for this workspace: `RULES.md`.



## The final narrator: Arun (10 Dec 2026)
Chosen by the author for all Tamil story projects.
- **Voice:** Indic-Speak library voice "Arun" (male), native, no voice conversion. Approved take to compare against: `style/voices/arun-v5-approved.mp3`; profile note: `style/voices/arun.json`.
- **Settings ("Arun v5", `config/tts.json` > `indic-speak`):** temperature 0.45; feeling tags only on real moments (SAD: painful memory, humiliation, disappointment; HAPPY: happiness, a warm greeting); ordinary narration has no tag; quality gate with 2 retries.
- **Default:** `cli new` creates stories with `"voiceMode": "native"`, `"ttsEngine": "indic-speak"`, `"ttsVoice": "arun"`, `"voiceProfile": "none"`. Older test stories keep their own settings.
- **Own recordings:** still converted to profile B2 (section below).
- **Speed:** about 2.4 minutes of GPU time per minute of narration, about 6.7 GB of GPU memory. Lower temperature loses words more often, so the gate must stay on.
- **Rights (reading of the licence, not legal advice):** commercial use allowed; the voice is not exclusive; disclose synthetic speech.

## Voice polish for your own recordings (profile B2)
Chosen by the author on 2026-12-10 for their own recordings. Typed-text stories use the Arun narrator above.
- **Recording stories:** your own recording keeps your words, timing, slang and emotion; only the voice becomes B2 (deeper, bold). Steps: remove room hiss first, convert the voice (Seed-VC, keeps your pitch movement), master, cut each line, tighten pauses (your longer pauses stay longer), fade the edges. Runs inside the `narrate` stage; redo alone with `--stage polish`.
- **Text stories:** not converted any more (narrator Arun, native voice). A story can still ask for it with `"voiceProfile": "b2"`.
- **Settings:** `style/voices/b2.json` (reference voice, pitch shift, EQ, pause rules). Per story: `"voiceProfile": "none"` in story.json switches it off.
- **One-time setup on a new machine:** `python -m venv stories-ta/.venv-svc`, install torch (CUDA) and the Seed-VC requirements into it, plus `noisereduce`; `git clone https://github.com/Plachtaa/seed-vc stories-ta/vendor/seed-vc`. The first run downloads about 1-2 GB of model files. Seed-VC is third-party code, run locally.
- **Local only:** nothing is uploaded. About 2-5 minutes per minute of narration on the GPU.


## Voice Director (Text-to-Performance)
Plain Tamil text in, a storyteller's performance out. Opt in per story with `"voiceMode": "performance"` in story.json (the older directed-lines voice stage is untouched).
1. **direct** (`engine/direct.mjs`, v4): reads the whole scene and writes `work/performance.json`: the scene's intent and listener journey, and a list of BLOCKS (a block = consecutive lines spoken as one speech request) each with speaker, emotion in context, intensity, rate / pitch / volume, at most one speed `shift` at a chosen word, `links` between its lines (run / breath / full), `breaths`, `run_on`, an optional `end_mark`, and the silence after it. Who plays the director is configured in `config/director.json`: the Claude API, any OpenAI-compatible local or cloud model (Ollama, LM Studio, llama.cpp), the Claude Code you are logged in to, or the built-in rules (`auto` tries them in that order). Keys come only from the environment or `.env`. Every reply is validated into the engine's real ranges.
2. **perform** (`engine/perform.mjs` + `perform.py`): ONE speech request per block (no per-word pieces, no crossfades), the engine's own punctuation as the small pauses, the director's silences between blocks, word-exact caption timing from the engine's word boundaries. Verified engine limits (what it can and cannot do) are in LEARNINGS round 10. Older v2 code is kept for reference in `engine/legacy/`.
3. `endTailMs` in story.json trims the silence meant for a next scene; `fixedPauses` lists pauses the author fixed (`[{"after_line": 4, "ms": 2000}]`); `director` in story.json overrides config/director.json for one story.
4. **Checking the narration:** `node stories-ta/engine/cli.mjs check <slug>` writes `out/transcript-check.md` (what the speech says against the script, word by word; how the score is made is at the top of `engine/check-speech.py`).
5. **Knob:** `performanceBaseline` ({rate, pitch, volume}) is the narrator (default rate +6 %, pitch -24 Hz, volume 0).
6. **Engine limits (measured 10 Dec 2026, Microsoft neural ta-IN, details in LEARNINGS round 10):** per request: pitch and volume; inside a request: speed only, in at most two spans. Punctuation gives the small pauses (comma 0.27 s, full stop / ? / ! 0.81 s, none 0.01 s); "?" lifts the last word. No emotion styles for Tamil, no whisper, laughter, smile or breaking voice, no per-word pitch or volume, no break / emphasis / contour markup. Real expressive Tamil needs another model (Indic Parler-TTS, Gemini TTS, ...): they need your Hugging Face token or a Google key.


## Speech engines (adapters), 10 Dec 2026
`config/tts.json` lists the interchangeable engines; a story opts in with `"voiceMode": "native"` and `"ttsEngine": "parler" | "indic-speak" | "gemini" | "elevenlabs" | "sarvam" | "edge-plain"`. The Voice Director is unchanged apart from the new per-block `native` direction. Credentials are only read from `stories-ta/.env` or the environment (`HF_TOKEN`, `GEMINI_API_KEY`, `ELEVENLABS_API_KEY`, `SARVAM_API_KEY`). `node stories-ta/engine/cli.mjs tts-status` shows what is missing; `tts-sample` makes a short sample. The edge performance renderer (`voiceMode: "performance"`) stays the default for text stories; set `"gapShaping": false` on a story to keep V4 pause behaviour exactly.


## Conversational mode (10 Dec 2026)
`"voiceMode": "conversational"` (and every `native` engine by default): `engine/flow.mjs` groups the script into passages, decides punctuation, silences and the few real emotional moments, saves the narration-ready script in `work/narration-script.txt` (your script is never touched) and renders one request per passage. `"audioOnly": true` skips pictures. Details and tested engine limits: LEARNINGS.md round 12.


## Spoken Tamil adaptation (10 Dec 2026)
`"spokenAdaptation": true` in story.json lets the flow editor retell the script in casual spoken Tamil (optionally `"adaptationStrength": "free"`); `node stories-ta/engine/cli.mjs adapt <slug>` writes `work/narration-script.txt` without making audio. Put the complete story in `input/context/` and names that must not change in `"keepWords"`. The author's script is never modified. See LEARNINGS.md round 13.


## Permanent defaults (10 Dec 2026)
- Storytelling guide: `style/spoken-tamil-guide.md` and the reference pair in `style/reference/` are loaded into every spoken adaptation.
- An author-approved narration goes in `<story>/narration/approved-reference.txt` with `"approvedNarration": true`; it is spoken exactly as written.
- Paid voice services are switched off in `config/tts.json` (`paid`, `enabled`); the director uses the Claude Code login (`config/director.json`). Neither changes without the author's explicit approval.
- Local engines: `tts-sample <slug> --engine parler --voice jaya|kavitha|male`, `--engine indic-speak --voice arun|anitha`; once weights are cached, generation runs offline.
