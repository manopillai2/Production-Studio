"""Perform directed phrases. usage: perform.py <jobs.json>
jobs.json: {"voice", "out_wav", "out_words", "work", "phrases": [{"id", "text", "rate", "pitch", "volume", "gap_after_ms",
            "words": [{"line", "idx", "emph"}]}]}
Each phrase is ONE request to the TTS engine (so a thought keeps its natural flow), with its own rate / pitch / volume taken from the director's curves.
The engine reports the exact time of every word (WordBoundary), which gives (a) exact caption timing and (b) a way to lean on a word: a directed
emphasis re-shapes just that word (pitch up, a touch slower, a touch louder) with 10 ms crossfades. The pauses between phrases are exactly what the
director asked for; the engine's own punctuation pauses never occur because punctuation is removed from the spoken text.
Writes out_wav (mono 24 kHz, no lead-in) and out_words (every word with its start and end second).
"""
import asyncio, json, os, subprocess, sys
import numpy as np
import soundfile as sf
import edge_tts

spec = json.load(open(sys.argv[1], encoding="utf8"))
SR = 24000
work = spec["work"]
os.makedirs(work, exist_ok=True)
# emphasis strength -> (semitones up, tempo, gain dB). Measured on 10 Dec 2026: the first, smaller values (0.8/1.6/2.4 st) raised the word only about 9 percent in pitch and not at all in loudness, too subtle to hear; these are about 2-4 semitones.
EMPH = {1: (1.5, 0.95, 2.0), 2: (2.6, 0.88, 3.5), 3: (3.8, 0.82, 4.8)}


def ff(*a):
    r = subprocess.run(a, capture_output=True, text=True, encoding="utf8", errors="replace")
    if r.returncode != 0:
        raise SystemExit(f"[perform] ffmpeg failed: {r.stderr[-400:]}")


async def synth(ph, path):
    c = edge_tts.Communicate(ph["text"], spec["voice"], rate=ph["rate"], pitch=ph["pitch"], volume=ph["volume"], boundary="WordBoundary")
    ev, au = [], b""
    async for ch in c.stream():
        if ch["type"] == "WordBoundary":
            ev.append((ch["offset"] / 1e7, ch["duration"] / 1e7))
        elif ch["type"] == "audio":
            au += ch["data"]
    open(path, "wb").write(au)
    return ev


def lean_on(x, s, e, strength, tag):
    """re-shape x[s:e] (sample indexes) for emphasis; returns new array with the word replaced"""
    st, tempo, gain = EMPH[strength]
    pad = int(0.012 * SR)
    a, b = max(0, s - pad), min(len(x), e + pad)
    seg = x[a:b]
    src, dst = f"{work}/emph_{tag}_in.wav", f"{work}/emph_{tag}_out.wav"
    sf.write(src, seg, SR, subtype="FLOAT")
    ff("ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af", f"rubberband=tempo={tempo}:pitch={2 ** (st / 12):.4f}:transients=smooth,volume={gain}dB", "-ar", str(SR), "-ac", "1", dst)
    y, _ = sf.read(dst, dtype="float32")
    xf = int(0.010 * SR)
    left, right = x[:a], x[b:]
    if len(left) >= xf and len(y) > 2 * xf:                     # 10 ms crossfades at both joins
        ramp = np.linspace(0, 1, xf, dtype=np.float32)
        y = y.copy()
        y[:xf] = left[-xf:] * (1 - ramp) + y[:xf] * ramp
        left = left[:-xf]
    if len(right) >= xf and len(y) > 2 * xf:
        ramp = np.linspace(1, 0, xf, dtype=np.float32)
        y[-xf:] = y[-xf:] * ramp + right[:xf] * (1 - ramp)
        right = right[xf:]
    return np.concatenate([left, y, right]), len(y), a, b


async def main():
    cursor = 0.0
    chunks, words_out = [], []
    prev_join = False
    for pi, ph in enumerate(spec["phrases"]):
        mp3 = f"{work}/ph_{pi:03d}.mp3"
        wav = f"{work}/ph_{pi:03d}.wav"
        ev = await synth(ph, mp3)
        ff("ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-ar", str(SR), "-ac", "1", wav)
        x, _ = sf.read(wav, dtype="float32")
        n = len(ph["words"])
        if len(ev) != n:                                         # the engine merged or split a word: spread by letters
            print(f"[perform] phrase {pi}: {len(ev)} boundaries for {n} words, spreading by letters", flush=True)
            t0 = ev[0][0] if ev else 0.1
            t1 = (ev[-1][0] + ev[-1][1]) if ev else len(x) / SR
            toks = ph["text"].replace("?", "").split()
            wts = [max(1, len(t)) for t in toks] if len(toks) == n else [1] * n
            tot = sum(wts)
            ev, t = [], t0
            for w in wts:
                d = (t1 - t0) * w / tot
                ev.append((t, d))
                t += d
        # the engine's own punctuation pauses (0.86 s after . ? !, 0.2 s after a comma) are cut down to a natural 0.12 s; the director's pauses are added between phrases
        times = [[s, d] for s, d in ev]
        for k in range(n - 2, -1, -1):
            gap = times[k + 1][0] - (times[k][0] + times[k][1])
            if gap > 0.16:
                cut_a = int((times[k][0] + times[k][1] + 0.07) * SR)
                cut_b = int((times[k + 1][0] - 0.05) * SR)
                if cut_b - cut_a > int(0.02 * SR):
                    xf = int(0.008 * SR)
                    left, right = x[:cut_a], x[cut_b:]
                    ramp = np.linspace(1, 0, xf, dtype=np.float32)
                    left = left.copy()
                    left[-xf:] = left[-xf:] * ramp + right[:xf] * (1 - ramp)
                    x = np.concatenate([left, right[xf:]])
                    removed = (cut_b - cut_a) / SR
                    for j in range(k + 1, n):
                        times[j][0] -= removed
        # emphasis, last word first so earlier word times stay valid; later words shift by the length change
        for k in sorted([k for k, w in enumerate(ph["words"]) if w.get("emph")], reverse=True) if spec.get("emphasis", True) else []:
            s = int(times[k][0] * SR)
            e = int((times[k][0] + times[k][1]) * SR)
            old = len(x)
            x, _, a, b = lean_on(x, s, e, int(ph["words"][k]["emph"]), f"{pi}_{k}")
            delta = (len(x) - old) / SR
            times[k][1] += delta
            for j in range(k + 1, n):
                times[j][0] += delta
        join = bool(ph.get("join"))
        lead = max(0.0, times[0][0] - 0.02)
        end = min(len(x) / SR, times[-1][0] + times[-1][1] + (0.03 if join else 0.045))
        seg = x[int(lead * SR):int(end * SR)].copy()
        f = int(0.015 * SR)
        if len(seg) > 2 * f:
            seg[:f] *= np.linspace(0, 1, f, dtype=np.float32)
            seg[-f:] *= np.linspace(1, 0, f, dtype=np.float32)
        if prev_join and chunks and len(chunks[-1]) > int(0.05 * SR):
            # the run before flows straight into this one: overlap by 25 ms so there is no seam, no gap
            ov = int(0.025 * SR)
            ov = min(ov, len(seg) // 2, len(chunks[-1]) // 2)
            ramp = np.linspace(0, 1, ov, dtype=np.float32)
            chunks[-1][-ov:] = chunks[-1][-ov:] * (1 - ramp) + seg[:ov] * ramp
            seg = seg[ov:]
            lead += ov / SR
        for k, (s, d) in enumerate(times):
            words_out.append({"line": ph["words"][k]["line"], "idx": ph["words"][k]["idx"], "start": round(cursor + (s - lead), 3), "end": round(cursor + (s - lead) + d, 3)})
        chunks.append(seg)
        cursor += len(seg) / SR
        gap = max(0.0, ph.get("gap_after_ms", 0) / 1000.0)
        prev_join = join and pi < len(spec["phrases"]) - 1
        if (pi < len(spec["phrases"]) - 1 and not join) or (pi == len(spec["phrases"]) - 1 and gap > 0):
            gap = max(gap, 0.0)
            chunks.append(np.zeros(int(gap * SR), dtype=np.float32))
            cursor += gap
        print(f"[perform] {pi + 1}/{len(spec['phrases'])}", flush=True)
    sf.write(spec["out_wav"], np.concatenate(chunks), SR, subtype="PCM_16")
    json.dump({"words": words_out, "duration": round(cursor, 3)}, open(spec["out_words"], "w", encoding="utf8"), ensure_ascii=False)
    print(f"[perform] done {cursor:.1f} s", flush=True)


asyncio.run(main())
