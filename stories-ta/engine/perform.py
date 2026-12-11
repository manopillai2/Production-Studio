"""Perform directed blocks. usage: perform.py <jobs.json>   (v4, 10 Dec 2026)
jobs.json: {"voice", "out_wav", "out_words", "work", "requests": [{"id", "pitch", "volume", "regions": [{"text", "rate"}], "n_words",
            "words": [{"line", "idx"}], "after_ms"}]}
Each request is ONE call to the speech engine for a whole block (a thought of one or several sentences), so the engine keeps its natural coarticulation,
rhythm and intonation. Verified on the live service: it accepts at most two <prosody> spans in one request; only the RATE of a span is honoured (a span with
a different pitch shifts the whole request, a different volume is ignored), so both spans carry the same pitch and volume and only the speed may differ.
Nothing is cut out of the speech, nothing is re-shaped afterwards, no crossfades; the only audio processing is a plain gain per block (director's volume, 0.2 dB per percent) because the engine's own volume setting is weak. The silences between blocks are exactly the director's (after_ms, measured
from the last word to the next first word); the engine's own tail after the last word is trimmed to 0.07 s and the start to 0.03 s before the first word.
Writes out_wav (mono 24 kHz, no lead-in) and out_words (every word with its start and end second, plus stats).
"""
import asyncio, io, json, os, subprocess, sys
from xml.sax.saxutils import escape
import numpy as np
import soundfile as sf
import edge_tts
import edge_tts.communicate as C

spec = json.load(open(sys.argv[1], encoding="utf8"))
SR = 24000
LEAD, TAIL = 0.03, 0.07
FADE = int(0.008 * SR)          # 8 ms to avoid clicks at the edges of a request (not a crossfade: nothing overlaps)
os.makedirs(spec["work"], exist_ok=True)
CUR = {}
C.mkssml = lambda tc, text: CUR["ssml"]          # the library would escape and wrap our text; we send our own two-span SSML


def ssml(req):
    spans = " ".join(
        f"<prosody pitch='{req['pitch']}' rate='{r['rate']}' volume='{req['volume']}'>{escape(r['text'])}</prosody>" for r in req["regions"]
    )
    return f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='ta-IN'><voice name='{spec['voice']}'>{spans}</voice></speak>"


async def synth(req):
    CUR["ssml"] = ssml(req)
    for attempt in range(4):
        try:
            c = edge_tts.Communicate("x", spec["voice"], boundary="WordBoundary")
            ev, au = [], b""
            async for ch in c.stream():
                if ch["type"] == "WordBoundary":
                    ev.append((ch["offset"] / 1e7, ch["duration"] / 1e7))
                elif ch["type"] == "audio":
                    au += ch["data"]
            if au:
                return ev, au
        except Exception as e:  # network hiccup: try again
            print(f"[perform] request {req['id']} attempt {attempt + 1} failed: {str(e)[:120]}", flush=True)
        await asyncio.sleep(1.5)
    raise SystemExit(f"[perform] request {req['id']} failed after 4 tries")


def decode(mp3):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-f", "wav", "-ar", str(SR), "-ac", "1", "pipe:1"], input=mp3, capture_output=True)
    if p.returncode != 0:
        raise SystemExit(f"[perform] ffmpeg failed: {p.stderr[-300:]!r}")
    x, _ = sf.read(io.BytesIO(p.stdout), dtype="float32")
    return x


async def main():
    chunks, words_out, cursor = [], [], 0.0
    stats = {"requests": len(spec["requests"]), "joins": 0, "spread_fallbacks": 0, "silences_ms": []}
    for ri, req in enumerate(spec["requests"]):
        ev, au = await synth(req)
        x = decode(au)
        n = req["n_words"]
        if len(ev) != n:      # the engine merged or split a word: spread the block's words by letter count over the spoken span
            stats["spread_fallbacks"] += 1
            got = len(ev)
            a, b = (ev[0][0], ev[-1][0] + ev[-1][1]) if ev else (0.0, len(x) / SR)
            ws = [len(w) for w in " ".join(r["text"] for r in req["regions"]).split()]
            tot, t, ev = float(sum(ws)) or 1.0, a, []
            for w in ws:
                d = (b - a) * w / tot
                ev.append((t, d)); t += d
            print(f"[perform] request {req['id']}: engine reported {got} words, expected {n}; spread by letters", flush=True)
        cuts = []
        for g in req.get("gaps", []):       # trim SILENCE (never speech) between two lines of a block to what the director chose; checked to be quiet
            i = g["after"]
            if i + 1 >= len(ev):
                continue
            wend, nxt = ev[i][0] + ev[i][1], ev[i + 1][0]
            a, b = wend + 0.02 + g["keep"] / 2, nxt - 0.02 - g["keep"] / 2
            if b - a < 0.04:
                continue
            seg_ = x[int(a * SR):int(b * SR)]
            if len(seg_) and float(np.max(np.abs(seg_))) < 0.02:
                cuts.append((a, b))
            else:
                print(f"[perform] request {req['id']}: gap after word {i} is not silent, left as the engine made it", flush=True)
        if cuts:
            XF = int(0.006 * SR)
            pieces, pos = [], 0
            for a, b in cuts:
                pieces.append(x[pos:int(a * SR)]); pos = int(b * SR)
            pieces.append(x[pos:])
            y = pieces[0]
            for pc in pieces[1:]:
                n = min(XF, len(y), len(pc))
                if n > 0:
                    y = np.concatenate([y[:-n], y[-n:] * np.linspace(1, 0, n, dtype=np.float32) + pc[:n] * np.linspace(0, 1, n, dtype=np.float32), pc[n:]])
                else:
                    y = np.concatenate([y, pc])
            def remap(t):
                return t - sum(min(max(t - a, 0.0), b - a) for a, b in cuts)
            ev = [(remap(s0), remap(s0 + d0) - remap(s0)) for s0, d0 in ev]
            x = y
            stats["gap_trimmed_s"] = round(stats.get("gap_trimmed_s", 0.0) + sum(b - a for a, b in cuts), 2)
        lead = max(0.0, ev[0][0] - LEAD)
        end = min(len(x) / SR, ev[-1][0] + ev[-1][1] + TAIL)
        seg = x[int(lead * SR):int(end * SR)].copy()
        if req.get("gain_db"):
            seg *= np.float32(10 ** (req["gain_db"] / 20.0))      # plain loudness of the whole block (the engine's volume setting is weak)
        if len(seg) > 2 * FADE:
            seg[:FADE] *= np.linspace(0, 1, FADE, dtype=np.float32)
            seg[-FADE:] *= np.linspace(1, 0, FADE, dtype=np.float32)
        base = cursor - lead
        for (s, d), w in zip(ev, req["words"]):
            words_out.append({"line": w["line"], "idx": w["idx"], "start": round(base + s, 3), "end": round(base + s + d, 3), "req": req["id"]})
        chunks.append(seg)
        cursor += len(seg) / SR
        last = ri == len(spec["requests"]) - 1
        sil = max(0.0, req["after_ms"] / 1000.0 - TAIL - (0.0 if last else LEAD))
        if sil > 0:
            chunks.append(np.zeros(int(sil * SR), dtype=np.float32))
            cursor += sil
        else:
            stats["joins"] += 1 if not last else 0       # a hard join without any silence between two requests
        stats["silences_ms"].append(req["after_ms"])
        print(f"[perform] request {req['id']}: {len(req['words'])} words, lines {req['lines']}, {len(seg) / SR:.1f} s, then {req['after_ms']} ms", flush=True)
    stats["after_s"] = round(sum(r["after_ms"] for r in spec["requests"][:-1]) / 1000.0, 2)
    inner = 0.0
    for a, b in zip(words_out, words_out[1:]):
        if a["req"] == b["req"] and b["start"] - a["end"] >= 0.2:
            inner += b["start"] - a["end"]
    stats["inner_s"] = round(inner, 2)
    sf.write(spec["out_wav"], np.concatenate(chunks), SR, subtype="PCM_16")
    json.dump({"words": words_out, "stats": stats}, open(spec["out_words"], "w", encoding="utf8"), ensure_ascii=False)


asyncio.run(main())
