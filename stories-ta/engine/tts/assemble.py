"""Join the per-block audio of a native speech engine and time every script word. usage: assemble.py <asm.json>
asm.json: {"blocks":[{"id","wav","after_ms","words":[{"line","idx","text"}]}], "out_wav","out_words","align":true,"lastTailMs":300}
Each block is ONE generation (a whole thought). Only the silence at the start and end of a block is trimmed (energy based, keeps 40 ms before and 80 ms after the speech);
between blocks there is exactly the director's after_ms (measured speech end to speech start). Nothing is stretched, shifted or crossfaded.
Word times: local faster-whisper (Tamil) transcribes each block with word timestamps; script words are spread over the recognised words by letter count, so the
caption timing follows the real speech and its pauses. Without whisper the words are spread over the speech span (stats say which)."""
import json, sys, re
import numpy as np, soundfile as sf

spec = json.load(open(sys.argv[1], encoding="utf8"))
SR = 24000
LEAD, TAIL = 0.04, 0.08

def load(wav):
    x, sr = sf.read(wav, dtype="float32")
    if x.ndim > 1: x = x.mean(axis=1)
    if sr != SR:
        import subprocess, io
        p = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "wav", "-ar", str(SR), "-ac", "1", "pipe:1"], capture_output=True)
        x, _ = sf.read(io.BytesIO(p.stdout), dtype="float32")
    return x

def speech_span(x):
    w = int(0.01 * SR); n = len(x) // w
    if n == 0: return 0, len(x)
    e = np.sqrt((x[: n * w].reshape(n, w) ** 2).mean(axis=1) + 1e-12)
    thr = max(10 ** (-48 / 20), e.max() * 10 ** (-34 / 20))
    idx = np.where(e > thr)[0]
    if len(idx) == 0: return 0, len(x)
    return idx[0] * w, (idx[-1] + 1) * w

model = None
def whisper_words(x):
    global model
    if model is None:
        from faster_whisper import WhisperModel
        try: model = WhisperModel("large-v3", device="cuda", compute_type="float16")
        except Exception: model = WhisperModel("large-v3", device="cpu", compute_type="int8")
    from scipy.signal import resample_poly
    x = resample_poly(x, 2, 3).astype(np.float32)          # faster-whisper expects 16 kHz audio; our blocks are 24 kHz
    segs, _ = model.transcribe(x, language="ta", beam_size=5, temperature=0, word_timestamps=True, condition_on_previous_text=False)
    return [(w.start, w.end, len(re.sub(r"[^\u0B80-\u0BFF]", "", w.word)) or 1) for s in segs for w in (s.words or [])]

def spread(words, a, b, rec):
    """script words -> (start, end) inside [a, b]; rec = recognised [(start, end, letters)] or []"""
    L = [max(1, len(re.sub(r"[^\u0B80-\u0BFF]", "", w["text"]))) for w in words]; tot = float(sum(L))
    if rec:      # piecewise-linear map from cumulative letter fraction to time through the recognised words (their own pauses included)
        rl = float(sum(r[2] for r in rec)); xs, ys, c = [0.0], [rec[0][0]], 0.0
        for s0, e0, n in rec:
            xs.append(c / rl); ys.append(s0); c += n; xs.append(c / rl); ys.append(e0)
        xs.append(1.0); ys.append(rec[-1][1])
        f = lambda q: float(np.interp(q, xs, ys))
    else:
        f = lambda q: a + (b - a) * q
    out, c = [], 0.0
    for l in L:
        out.append((f(c / tot), f((c + l) / tot))); c += l
    return out

chunks, words_out, cursor, stats = [], [], 0.0, {"blocks": len(spec["blocks"]), "aligned_by": "whisper" if spec.get("align", True) else "span", "silences_ms": []}
for bi, b in enumerate(spec["blocks"]):
    x = load(b["wav"]); a, e = speech_span(x)
    s0, s1 = max(0, a - int(LEAD * SR)), min(len(x), e + int(TAIL * SR))
    seg = x[s0:s1].copy(); n = int(0.006 * SR)
    if spec.get("level"):   # every take at the same speaking level, so no character is louder than another; peaks stay below full scale
        h = int(0.02 * SR); m = len(seg) // h
        if m:
            e = np.sqrt((seg[: m * h].reshape(m, h) ** 2).mean(axis=1) + 1e-12)
            v = float(np.sqrt((e[e > e.max() * 0.1] ** 2).mean()))
            g = min(spec["level"] / max(v, 1e-4), 0.89 / max(float(np.abs(seg).max()), 1e-4))
            seg = (seg * g).astype(np.float32)
    if len(seg) > 2 * n:
        seg[:n] *= np.linspace(0, 1, n, dtype=np.float32); seg[-n:] *= np.linspace(1, 0, n, dtype=np.float32)
    rec = []
    if spec.get("align", True):
        try: rec = whisper_words(seg)
        except Exception as ex:
            print(f"[assemble] whisper alignment failed ({str(ex)[:100]}), spreading over the speech span", flush=True); stats["aligned_by"] = "span"
    ts = spread(b["words"], LEAD, len(seg) / SR - TAIL, rec)
    for w, (ws, we) in zip(b["words"], ts):
        words_out.append({"line": w["line"], "idx": w["idx"], "start": round(cursor + ws, 3), "end": round(cursor + we, 3), "req": b["id"]})
    chunks.append(seg); cursor += len(seg) / SR
    last = bi == len(spec["blocks"]) - 1
    ms = min(b["after_ms"], spec.get("lastTailMs", b["after_ms"])) if last else b["after_ms"]
    sil = max(0.0, ms / 1000.0 - TAIL - (0.0 if last else LEAD))
    if sil > 0: chunks.append(np.zeros(int(sil * SR), dtype=np.float32)); cursor += sil
    stats["silences_ms"].append(ms)
    print(f"[assemble] block {b['id']}: {len(seg) / SR:.1f} s of speech, then {ms} ms", flush=True)
stats["after_s"] = round(sum(stats["silences_ms"][:-1]) / 1000.0, 2)
sf.write(spec["out_wav"], np.concatenate(chunks), SR, subtype="PCM_16")
json.dump({"words": words_out, "stats": stats}, open(spec["out_words"], "w", encoding="utf8"), ensure_ascii=False)
