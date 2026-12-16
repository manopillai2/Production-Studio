"""Narration quality gate for generative speech models. usage: gate.py <gate.json>   (run with the GPU whisper environment, .venv-svc)
gate.json: {"blocks":[{"id","wav","text","names":[...]}], "ref_f0": null|Hz, "out": path}
For every block (one generated passage) it looks for: a missing sentence, missing words, repeated words, a wrong or missing number (money, ages), a changed name,
a truncated start or end, a runaway or stalled generation, a different voice, and audio artefacts. Method: local Whisper large-v3 (Tamil, no prompt, the script is never
shown to it) on the whole block and separately on its first and last seconds; script and transcript are reduced to a crude Tamil phonetic skeleton and aligned in order;
numbers are parsed to values on both sides (Whisper writes digits). Whisper is weak on colloquial Tamil, so every finding is graded:
  "fail"   = strong evidence, worth regenerating        "review" = uncertain, a person should listen        (nothing) = no sign of a problem
The gate never edits the script and never decides that speech sounds natural."""
import json, re, sys, difflib
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
sys.stdout.reconfigure(encoding="utf8")
spec = json.load(open(sys.argv[1], encoding="utf8"))
T = lambda s: re.sub(r"[^\u0B80-\u0BFF0-9 ]", " ", re.sub(r"(?<=\d)[,.](?=\d)", "", s))

def skel(w):
    w = re.sub(r"[^\u0B80-\u0BFF]", "", w)
    for a, b in (("ா", ""), ("ீ", "ி"), ("ூ", "ு"), ("ே", "ெ"), ("ோ", "ொ"), ("ை", "ெ"), ("ஆ", "அ"), ("ஈ", "இ"), ("ஊ", "உ"), ("ஏ", "எ"), ("ஓ", "ஒ"), ("ஐ", "எ"), ("ள", "ல"), ("ழ", "ல"), ("ண", "ன"), ("ந", "ன"), ("ற", "ர")):
        w = w.replace(a, b)
    return re.sub(r"(.)்\1", r"\1", w)

# ---- numbers: colloquial Tamil number words -> value
UNITS = [("ஒன்பது", 9), ("ஒம்பது", 9), ("எட்டு", 8), ("ஏழு", 7), ("ஆறு", 6), ("அஞ்சு", 5), ("ஐந்து", 5), ("நாலு", 4), ("நான்கு", 4), ("மூணு", 3), ("மூன்று", 3), ("ரெண்டு", 2), ("இரண்டு", 2), ("ஒண்ணு", 1), ("ஒன்று", 1)]
TEENS = [("பதினொ", 11), ("பன்னிர", 12), ("பன்னெ", 12), ("பதிமூ", 13), ("பதினா", 14), ("பதினை", 15), ("பதினஞ்", 15), ("பதினாறு", 16), ("பதினே", 17), ("பதினெ", 18), ("பத்தொ", 19)]
TENS = [("தொண்ணூ", 90), ("எண்ப", 80), ("எழுப", 70), ("எழுவ", 70), ("அறுப", 60), ("ஐம்ப", 50), ("அம்ப", 50), ("நாற்ப", 40), ("நாப்ப", 40), ("முப்ப", 30), ("இருப", 20), ("பத்த", 10), ("பத்து", 10)]
HUND = [("தொள்ளாயிர", 900), ("எண்ணூ", 800), ("எழுநூ", 700), ("அறுநூ", 600), ("ஐநூ", 500), ("அஞ்ஞூ", 500), ("நானூ", 400), ("முந்நூ", 300), ("முன்னூ", 300), ("இருநூ", 200), ("எரநூ", 200), ("நூறு", 100), ("நூத்த", 100)]
MULT = [(r"கோடி", 10**7), (r"லட்ச|லக்ஷ", 10**5), (r"(?:ஆ|ா)யிர", 1000)]      # "பதினாலாயிரத்து": the ஆ of ஆயிரம் is written as a vowel sign on the word before
STEMS = [("ஒன்ப", 9), ("ஒம்ப", 9), ("எட்ட", 8), ("எண்ண", 8), ("ஏழ", 7), ("ஆற", 6), ("அஞ்ச", 5), ("ஐந்த", 5), ("ஐய", 5), ("நால", 4), ("நான்க", 4), ("மூண", 3), ("மூன்ற", 3), ("மூவ", 3), ("ரெண்ட", 2), ("இரண்ட", 2), ("ஈர", 2), ("ஓர", 1), ("ஒர", 1)]
INNER = [("ொன்ப", 9), ("ொம்ப", 9), ("ெட்ட", 8), ("ேழ", 7), ("ாற", 6), ("ைந்த", 5), ("ஞ்ச", 5), ("நால", 4), ("நான்க", 4), ("மூ", 3), ("ிரண்ட", 2), ("ரெண்ட", 2), ("ொன்ற", 1), ("ொண்ண", 1)]   # the unit inside a compound (அறுபத்தைந்து)
def small(w):
    """value below 1000 named by the start of a word, or None"""
    for p, v in HUND:
        if w.startswith(p): return v
    for p, v in TEENS:
        if w.startswith(p): return v
    for p, v in TENS:
        if w.startswith(p):
            rest = w[len(p):]
            for q, u in INNER:
                if q in rest: return v + u
            return v
    for p, v in UNITS:
        if w == p or w.startswith(p): return v
    return None
def stem(w):
    """value named by the part of a word standing before ஆயிரம் / லட்சம் (ஆறாயிரம், பதினாலாயிரத்து, அறுபத்தைந்தாயிரம்)"""
    v = small(w)
    if v is not None: return v
    for p, u in STEMS:
        if w.startswith(p): return u
    return None
def numbers(text):
    """all number values said in a text: digits (1,00,000 style too) and number words; consecutive number words combine (மூணு லட்ச, பதினாலாயிரத்து ஐநூறு)"""
    vals, cur, part = [], 0, None
    def flush():
        nonlocal cur, part
        tot = cur + (part or 0)
        if tot: vals.append(tot)
        cur, part = 0, None
    for tok in text.split():
        d = re.fullmatch(r"(\d[\d,\.]*)\D*", tok)
        if d:
            flush(); v = d.group(1).replace(",", "").rstrip(".")
            if v.replace(".", "").isdigit(): vals.append(int(float(v)))
            continue
        w = re.sub(r"[^\u0B80-\u0BFF]", "", tok); hit = False
        for p, m in MULT:
            mm = re.search(p, w); i = mm.start() if mm else -1
            if i >= 0:
                pre = stem(w[:i]) if i > 0 else None
                base = pre if pre is not None else (part if part is not None else 1)
                cur += base * m; part = None; hit = True; break
        if hit: continue
        v = small(w) if w not in ("ஒரு",) else None
        if v is not None and len(w) >= 3:
            part = (part or 0) + v if (part and part >= 100 and v < 100) else v if part is None else part + v if part % 10 == 0 and v < 10 else v
            continue
        flush()
    flush()
    return [v for v in vals if v != 1]

model = None
def whisper(x16):
    global model
    if model is None:
        from faster_whisper import WhisperModel
        model = WhisperModel("large-v3", device="cuda", compute_type="float16")
    segs, _ = model.transcribe(x16, language="ta", beam_size=5, temperature=0, condition_on_previous_text=False)
    segs = list(segs)
    return " ".join(s.text.strip() for s in segs), (min((s.avg_logprob for s in segs), default=0.0)), (max((s.compression_ratio for s in segs), default=0.0))

def coverage(script_words, transcript):
    """per script word: fraction of its skeleton letters found, in order, in the transcript's skeleton"""
    sk = [skel(w) for w in script_words]; S = "".join(sk); Tt = skel(transcript)
    cov = np.zeros(len(S), bool)
    for m in difflib.SequenceMatcher(None, S, Tt, autojunk=False).get_matching_blocks():
        if m.size >= 2: cov[m.a:m.a + m.size] = True
    out, p = [], 0
    for s in sk:
        out.append(float(cov[p:p + len(s)].mean()) if len(s) else 1.0); p += len(s)
    return out, sk

def f0_median(x, sr):
    import librosa
    y = resample_poly(x, 16000, sr).astype(np.float32) if sr != 16000 else x
    f = librosa.yin(y, fmin=60, fmax=420, sr=16000, frame_length=1024, hop_length=160)
    e = librosa.feature.rms(y=y, frame_length=1024, hop_length=160)[0][: len(f)]
    v = f[: len(e)][e > max(e.max() * 0.08, 1e-4)]
    if not len(v): return 0.0, 0.0
    m = float(np.median(v)); st = 12 * np.log2(v / m); st = st[np.abs(st) < 9]
    return m, float(np.std(st))

results = []
for b in spec["blocks"]:
    x, sr = sf.read(b["wav"], dtype="float32"); x = x.mean(axis=1) if x.ndim > 1 else x
    x16 = resample_poly(x, 16000, sr).astype(np.float32) if sr != 16000 else x
    h = 160; n = len(x16) // h; e = np.sqrt((x16[: n * h].reshape(n, h) ** 2).mean(axis=1) + 1e-12)
    voiced = e > max(e.max() * 10 ** (-34 / 20), 10 ** (-48 / 20)); idx = np.where(voiced)[0]
    span = ((idx[-1] - idx[0] + 1) * h / 16000) if len(idx) else 0.0
    # longest silence inside the speech
    longest, run = 0, 0
    for v in voiced[idx[0]: idx[-1]] if len(idx) else []:
        run = 0 if v else run + 1; longest = max(longest, run)
    longest_s = longest * h / 16000
    text = b["text"]; sents = [s.strip() for s in re.split(r"(?<=[.?!])\s+", re.sub(r"[“”\"]", "", text)) if s.strip()]
    words = T(text).split(); letters = len(re.sub(r"[^\u0B80-\u0BFF]", "", text))
    full, logp, comp = whisper(x16)
    tail, _, _ = whisper(x16[-int(min(6.0, len(x16) / 16000) * 16000):]); head, _, _ = whisper(x16[: int(min(6.0, len(x16) / 16000) * 16000)])
    issues = []
    add = lambda sev, kind, detail: issues.append({"severity": sev, "kind": kind, "detail": detail})
    # numbers are compared as values, so take number words out of the word comparison
    exp_nums = numbers(T(text)); got_nums = numbers(T(full)) + numbers(T(tail))
    digit_nums = [int(z.replace(",", "")) for z in re.findall(r"\d[\d,]*", full + " " + tail) if z.replace(",", "").isdigit()]
    for v in exp_nums:
        if v not in got_nums:
            near = [g for g in digit_nums if g not in exp_nums and 0.1 <= g / v <= 10]
            add("fail" if near else "review", "number", f"expected {v}; the recogniser heard {near if near else 'no clear number'}")
    cov, sk = coverage(words, full)
    # number words are judged by VALUE above (the recogniser writes digits), not by spelling
    isnum = [bool(numbers(w)) or any(re.search(p, w) for p, _ in MULT) for w in words]
    ok_nums = all(v in got_nums for v in exp_nums)
    cov = [1.0 if (n and ok_nums) else c for c, n in zip(cov, isnum)]
    # sentences
    p = 0; sent_cov = []
    for s in sents:
        k = len(T(s).split()); c = cov[p:p + k]; wts = [max(1, len(z)) for z in sk[p:p + k]]; p += k
        sc = float(np.average(c, weights=wts)) if c else 1.0; sent_cov.append(round(sc, 2))
        if sc < 0.40: add("fail", "missing_sentence", f'"{s[:60]}" was mostly not recognised ({sc:.2f})')
        elif sc < 0.60: add("review", "weak_sentence", f'"{s[:60]}" only partly recognised ({sc:.2f})')
    miss = [w for w, c, z in zip(words, cov, sk) if c < 0.25 and len(z) >= 4]
    if len(miss) >= max(3, 0.2 * len(words)): add("fail", "missing_words", f"{len(miss)} words not recognised: {' '.join(miss[:8])}")
    elif miss: add("review", "possibly_missing_words", " ".join(miss[:8]))
    # truncated end / start: the last and first three words must be heard when that part is transcribed alone
    lw = words[-3:]; ct, _ = coverage(lw, tail); cf = cov[-3:]
    ct = [1.0 if (n and ok_nums) else c for c, n in zip(ct, isnum[-3:])]
    if max(np.mean(ct), np.mean(cf)) < 0.45: add("fail", "truncated_end", f'the ending "{" ".join(lw)}" was not recognised ({np.mean(ct):.2f})')
    fw = words[:3]; ch, _ = coverage(fw, head)
    if max(np.mean(ch), np.mean(cov[:3])) < 0.40: add("review", "weak_start", f'the opening "{" ".join(fw)}" was not clearly recognised ({np.mean(ch):.2f})')
    # repeats the script does not have
    tw = [skel(w) for w in T(full).split()]; sw = [skel(w) for w in words]
    srep = {a for a, c in zip(sw, sw[1:]) if a == c}
    reps = [a for a, c in zip(tw, tw[1:]) if a == c and len(a) >= 3 and a not in srep]
    trip = [a for a, c, d in zip(tw, tw[1:], tw[2:]) if len(a) >= 4 and a[:4] == c[:4] and a not in srep and c not in srep and d is not None and a != c]
    if reps: add("fail", "repeated_word", f"heard twice in a row: {len(reps)} word(s)")
    if len(tw) > 1.35 * len(sw) + 3: add("fail", "extra_speech", f"{len(tw)} words recognised for a script of {len(sw)}")
    # names
    for nm in b.get("names", []):
        if skel(nm) and skel(nm) in "".join(sw):
            c, _ = coverage([nm], full)
            if c[0] < 0.5: add("review", "name", f'the name "{nm}" was not clearly recognised')
    # length sanity, stalls, artefacts
    cps = letters / span if span else 0
    if span and (cps > 26 or cps < 5.5): add("fail", "length", f"{span:.1f} s of speech for {letters} letters ({cps:.1f} letters/s): truncated or runaway")
    if longest_s > 2.0: add("fail", "stall", f"{longest_s:.1f} s of silence inside the passage")
    elif longest_s > 1.2: add("review", "long_pause", f"{longest_s:.1f} s of silence inside the passage")
    clip = float((np.abs(x) > 0.985).mean())
    if clip > 0.003: add("review", "clipping", f"{clip * 100:.2f} % of samples at full scale")
    if logp < -1.0 or comp > 3.4: add("review", "recogniser_unsure", f"whisper confidence {logp:.2f}, compression {comp:.1f}: possible babble or noise")
    f0, f0_range = f0_median(x16, 16000)
    results.append({"id": b["id"], "wav": b["wav"], "duration_s": round(len(x) / sr, 2), "speech_s": round(span, 2), "letters_per_s": round(cps, 1), "f0_median_hz": round(f0), "f0_range_st": round(f0_range, 2), "sentence_coverage": sent_cov,
                    "word_coverage_mean": round(float(np.mean(cov)), 3), "numbers_expected": exp_nums, "numbers_heard": sorted(set(got_nums)), "transcript": full, "issues": issues})
ref = spec.get("ref_f0") or float(np.median([r["f0_median_hz"] for r in results if r["f0_median_hz"]] or [0]))
for r in results:
    if ref and r["f0_median_hz"]:
        d = abs(np.log2(r["f0_median_hz"] / ref))
        if d > 0.45: r["issues"].append({"severity": "fail", "kind": "voice_change", "detail": f"median pitch {r['f0_median_hz']} Hz against {round(ref)} Hz for the other passages"})
        elif d > 0.26: r["issues"].append({"severity": "review", "kind": "voice_change", "detail": f"median pitch {r['f0_median_hz']} Hz against {round(ref)} Hz for the other passages"})
    sev = [i["severity"] for i in r["issues"]]
    r["verdict"] = "fail" if "fail" in sev else "review" if sev else "pass"
    r["score"] = round(r["word_coverage_mean"] - 0.5 * sev.count("fail") - 0.1 * sev.count("review"), 3)
    print(f"[gate] block {r['id']}: {r['verdict'].upper()} {'; '.join(i['kind'] for i in r['issues'])}", flush=True)
json.dump({"ref_f0": round(ref), "blocks": results}, open(spec["out"], "w", encoding="utf8"), ensure_ascii=False, indent=1)
