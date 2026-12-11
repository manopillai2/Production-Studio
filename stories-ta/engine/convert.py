"""Voice polish for TEXT stories: the directed narration (timing, pauses and emotion already decided) is converted to the chosen voice profile (default B2).
usage: convert.py <narration.wav> <profile.json> <work_dir>        (narration.wav is replaced; the original is kept as narration.tts.wav)
Timing is not touched: same length, same pauses, same words. Seed-VC keeps the source's pitch movement (emotion); the pitch is moved so the
median lands on the profile's "tts_target_f0" (B2: 110 Hz, the bold register measured on the author's own B2 recording).
"""
import json, math, os, shutil, statistics, subprocess, sys
import numpy as np
import soundfile as sf
import torch, torchaudio

wav, prof_file, work = sys.argv[1:4]
DYNAMIC = '--dynamic' in sys.argv[4:]       # performance mode: keep the loudness differences the director asked for (no flattening)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
prof = json.load(open(prof_file, encoding="utf8"))
os.makedirs(work, exist_ok=True)


def sh(*a):
    r = subprocess.run(a, capture_output=True, text=True, encoding="utf8", errors="replace")
    if r.returncode != 0:
        raise SystemExit(f"[convert] failed: {' '.join(a[:3])}\n{r.stderr[-500:]}")
    return r


orig = os.path.join(os.path.dirname(wav), "narration.tts.wav")
shutil.copyfile(wav, orig)          # always the narration the voice stage has just made (never a stale copy)
src = f"{work}/source.wav"
sh("ffmpeg", "-y", "-loglevel", "error", "-i", orig, "-ac", "1", "-ar", "44100", "-af", "loudnorm=I=-20:TP=-2:LRA=20" if DYNAMIC else "loudnorm=I=-20:TP=-2:LRA=11", src)
# pitch of the source -> how far to move it
x, sr = sf.read(src, dtype="float32")
xt = torch.tensor(x)
f0 = torchaudio.functional.detect_pitch_frequency(xt, sr, frame_time=0.03, freq_low=60, freq_high=400).tolist()
hop = int(0.03 * sr)
rms = [float(np.sqrt((x[i * hop:(i + 1) * hop] ** 2).mean())) for i in range(len(x) // hop)]
thr = max(rms) * 0.1
voiced = [f for f, r in zip(f0, rms) if r > thr and 60 < f < 400]
med = statistics.median(voiced)
target = prof.get("tts_target_f0")
semi = round(12 * math.log2(target / med)) if target else int(prof.get("semitone", 0))
semi = max(-8, min(8, semi))
print(f"[convert] source pitch median {med:.0f} Hz -> shift {semi:+d} semitones", flush=True)
out = f"{work}/svc"
os.makedirs(out, exist_ok=True)
for f in os.listdir(out):
    if f.endswith(".wav"):
        os.remove(os.path.join(out, f))
py = os.path.join(ROOT, ".venv-svc", "Scripts", "python.exe")
cmd = [py, os.path.join(ROOT, "engine", "svc_shim.py"), "--source", src, "--target", os.path.join(ROOT, prof["reference"]),
       "--output", out, "--diffusion-steps", str(prof.get("steps", 30)), "--f0-condition", str(prof.get("f0", True)),
       "--auto-f0-adjust", "False", "--semi-tone-shift", str(semi), "--fp16", "True"]
env = dict(os.environ, HF_HUB_DISABLE_PROGRESS_BARS="1", PYTHONIOENCODING="utf8")
print("[convert] converting to the narration voice (Seed-VC)...", flush=True)
r = subprocess.run(cmd, cwd=os.path.join(ROOT, "vendor", "seed-vc"), env=env)
conv = [f for f in os.listdir(out) if f.startswith("vc_") and f.endswith(".wav")]
if r.returncode != 0 or not conv:
    raise SystemExit("[convert] voice conversion failed (see README 'Voice polish')")
mast = f"{work}/mastered.wav"
sh("ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(out, conv[0]), "-af", prof.get("chain_dynamic", prof["chain"]) if DYNAMIC else prof["chain"], "-ar", "48000", "-ac", "1", mast)
m, _ = sf.read(mast, dtype="float32")
o, osr = sf.read(orig, dtype="float32")
n = len(o)                                      # exactly the old length, so every caption and pause stays in place
m = m[:n] if len(m) >= n else np.concatenate([m, np.zeros(n - len(m), dtype=np.float32)])
sf.write(wav, np.stack([m, m], axis=1), 48000, subtype="PCM_16")
print(f"[convert] done: {n / 48000:.1f} s", flush=True)
