"""Voice polish: the author's OWN recording -> the chosen narration voice (profile, default B2), same words, timing, slang and emotion.
usage: polish.py <recording> <segments.recording.json> <profile.json> <work_dir> <out_narration.wav> <out_segments.json>

Steps (all local; Seed-VC is third-party code in vendor/seed-vc, run in .venv-svc):
 1. decode the recording, remove the room hiss FIRST (spectral gate, noise profile from the real pauses)
 2. convert the timbre with Seed-VC, keeping the speaker's own pitch movement (f0 condition) and every word
 3. master it (profile chain), speed it up a little (tempo) without changing pitch
 4. cut each recognised line out, tighten the pauses (the author's longer pauses stay longer), fade the edges, join
 5. write the new narration.wav (with the quiet lead-in) and the re-timed segments (same ids, text, words)
Never changes the author's words.
"""
import json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

rec, seg_file, prof_file, work, out_wav, out_seg = sys.argv[1:7]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
prof = json.load(open(prof_file, encoding="utf8"))
seg_doc = json.load(open(seg_file, encoding="utf8"))
PRE = float(seg_doc.get("preroll", 0.6))
os.makedirs(work, exist_ok=True)
SR = 48000


def sh(*a, check=True):
    r = subprocess.run(a, capture_output=True, text=True, encoding="utf8", errors="replace")
    if check and r.returncode != 0:
        raise SystemExit(f"[polish] command failed: {' '.join(a[:3])}...\n{r.stderr[-600:]}")
    return r


def dur(f):
    return float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f).stdout)


# 1. decode + denoise -------------------------------------------------------
raw = f"{work}/rec48.wav"
sh("ffmpeg", "-y", "-loglevel", "error", "-i", rec, "-vn", "-ar", str(SR), "-ac", "1", raw)
x, sr = sf.read(raw, dtype="float32")
import noisereduce as nr

out = sh("ffmpeg", "-i", raw, "-af", "silencedetect=noise=-62dB:d=0.3", "-f", "null", "-", check=False).stderr
sil, s0 = [], None
for m in re.finditer(r"silence_(start|end): ([\d.]+)", out):
    if m.group(1) == "start":
        s0 = float(m.group(2))
    elif s0 is not None:
        sil.append((s0, float(m.group(2))))
parts = [x[int(a * sr):int(b * sr)] for a, b in sil if b - a > 0.3]
if sum(len(p) for p in parts) < sr * 1.0:     # no clean pauses: use the quietest tenth of the recording
    n = int(0.05 * sr); fr = x[: len(x) // n * n].reshape(-1, n)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    parts = [fr[db <= np.percentile(db, 10)].reshape(-1)]
noise = np.concatenate(parts)
print(f"[polish] noise profile {len(noise) / sr:.1f} s", flush=True)
y = nr.reduce_noise(y=x, sr=sr, y_noise=noise, stationary=True, prop_decrease=prof.get("denoise", {}).get("prop_decrease", 0.95),
                    n_fft=2048, win_length=2048, freq_mask_smooth_hz=300, time_mask_smooth_ms=60)
dn = f"{work}/denoised.wav"
sf.write(dn, y, sr, subtype="PCM_16")
src = f"{work}/svc-source.wav"
sh("ffmpeg", "-y", "-loglevel", "error", "-i", dn, "-af", "loudnorm=I=-20:TP=-2:LRA=11", "-ar", "44100", "-ac", "1", src)

# 2. voice conversion (Seed-VC) ---------------------------------------------
svc_dir = f"{work}/svc"
os.makedirs(svc_dir, exist_ok=True)
for f in os.listdir(svc_dir):
    if f.endswith(".wav"):
        os.remove(os.path.join(svc_dir, f))
py = os.path.join(ROOT, ".venv-svc", "Scripts", "python.exe")
cmd = [py, os.path.join(ROOT, "engine", "svc_shim.py"), "--source", src, "--target", os.path.join(ROOT, prof["reference"]),
       "--output", svc_dir, "--diffusion-steps", str(prof.get("steps", 30)), "--f0-condition", str(prof.get("f0", True)),
       "--auto-f0-adjust", "False", "--semi-tone-shift", str(prof.get("semitone", 0)), "--fp16", "True"]
env = dict(os.environ, HF_HUB_DISABLE_PROGRESS_BARS="1", PYTHONIOENCODING="utf8")
print("[polish] converting the voice (Seed-VC)...", flush=True)
r = subprocess.run(cmd, cwd=os.path.join(ROOT, "vendor", "seed-vc"), env=env)
conv = [f for f in os.listdir(svc_dir) if f.startswith("vc_") and f.endswith(".wav")]
if r.returncode != 0 or not conv:
    raise SystemExit("[polish] voice conversion failed (is vendor/seed-vc and .venv-svc set up? see README 'Voice polish')")
conv = os.path.join(svc_dir, conv[0])

# 3. master + tempo ---------------------------------------------------------
tempo = float(prof.get("tempo", 1.0))
mast = f"{work}/mastered.wav"
sh("ffmpeg", "-y", "-loglevel", "error", "-i", conv, "-af", f"{prof['chain']},atempo={tempo}", "-ar", str(SR), "-ac", "1", mast)
m, _ = sf.read(mast, dtype="float32")

# 4. cut the recognised lines, tighten pauses --------------------------------
H = int(0.01 * SR)
nfr = len(m) // H
env_db = 20 * np.log10(np.sqrt((m[: nfr * H].reshape(nfr, H) ** 2).mean(1)) + 1e-9)
loud = np.percentile(env_db, 95)
speech = env_db > loud - 42                     # frame is voiced / not a pause


def edge(t, direction, limit):
    """snap a recognised boundary to the real voice edge: if it sits in a pause go back into the line, then walk out while voiced (max 0.35 s, never past limit)"""
    i = min(max(int(t * 100), 0), nfr - 1)
    lim = int(limit * 100)
    for _ in range(150):                         # boundary inside a pause: step back toward the line's voice
        if speech[i]:
            break
        j = i - direction
        if j < 0 or j >= nfr:
            break
        i = j
    for _ in range(35):
        j = i + direction
        if j < 0 or j >= nfr or (direction < 0 and j <= lim) or (direction > 0 and j >= lim) or not speech[j]:
            break
        i = j
    return i / 100.0


segs = seg_doc["segments"]
T = lambda t: (t - PRE) / tempo                  # recording time -> mastered time
bounds = []
for i, s in enumerate(segs):
    a, b = T(s["start"]), T(s["end"])
    prev_end = T(segs[i - 1]["end"]) if i else 0.0
    next_start = T(segs[i + 1]["start"]) if i + 1 < len(segs) else len(m) / SR
    lo, hi = (prev_end + a) / 2 if i else 0.0, (b + next_start) / 2 if i + 1 < len(segs) else len(m) / SR
    a2 = max(lo, edge(a, -1, lo) - 0.04)
    b2 = min(hi, edge(b, +1, hi) + 0.06)
    bounds.append((max(0.0, a2), min(len(m) / SR, b2)))

fade_in, fade_out = int(0.02 * SR), int(0.03 * SR)
inner_long, inner_to = prof.get("inner", {}).get("longer_than", 0.5), prof.get("inner", {}).get("to", 0.32)
g = prof.get("gap", {"scale": 0.4, "min": 0.25, "max": 2.0})
pieces, timeline = [np.zeros(int(PRE * SR), dtype=np.float32)], []
t_now = PRE
for i, (a, b) in enumerate(bounds):
    seg = m[int(a * SR):int(b * SR)].copy()
    # shrink long pauses inside the line
    fa, fb = int(a * 100), int(b * 100)
    sp = speech[fa:fb]
    out_parts, k, n = [], 0, len(sp)
    while k < n:
        j = k
        while j < n and sp[j] == sp[k]:
            j += 1
        chunk = seg[k * H:j * H]
        if (not sp[k]) and (j - k) * 0.01 > inner_long and k > 0 and j < n:
            keep = int(inner_to * SR / 2)
            chunk = np.concatenate([chunk[:keep], chunk[-keep:]])
        out_parts.append(chunk)
        k = j
    seg = np.concatenate(out_parts) if out_parts else seg
    if len(seg) > fade_in + fade_out:
        seg[:fade_in] *= np.linspace(0, 1, fade_in)
        seg[-fade_out:] *= np.linspace(1, 0, fade_out)
    pieces.append(seg)
    s_start, s_end = t_now, t_now + len(seg) / SR
    t_now = s_end
    if i + 1 < len(segs):
        orig_gap = max(0.0, (bounds[i + 1][0] - bounds[i][1]) * tempo)
        gap = min(g["max"], max(g["min"], orig_gap * g["scale"]))
        pieces.append(np.zeros(int(gap * SR), dtype=np.float32))
        t_now += gap
    timeline.append((s_start, s_end))
audio = np.concatenate(pieces)
sf.write(out_wav, np.stack([audio, audio], axis=1), SR, subtype="PCM_16")

# 5. re-timed segments (same ids, text and words; word times spread by letters inside each line) ----
res = []
for s, (st, en) in zip(segs, timeline):
    ws = [w["w"] for w in s["words"]]
    wt = [max(1, len(w)) for w in ws]
    tot = sum(wt)
    x0, words = st, []
    for w, k in zip(ws, wt):
        d = (en - st) * k / tot
        words.append({"w": w, "start": round(x0, 3), "end": round(x0 + d, 3)})
        x0 += d
    res.append({**{k: v for k, v in s.items() if k not in ("start", "end", "words")}, "start": round(st, 3), "end": round(en, 3), "words": words})
json.dump({"preroll": PRE, "voice": {"profile": prof["name"]}, "segments": res}, open(out_seg, "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(f"[polish] done: {len(audio) / SR:.1f} s narration ({len(res)} lines)", flush=True)
