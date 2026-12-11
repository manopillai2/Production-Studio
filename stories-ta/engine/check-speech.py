"""Transcript check: does the narration say what the script says? usage: check-speech.py <narration.wav> <segments.json> <out.json> [out.md] [label]
How the score is made (every number in the report comes from this file):
  1. For each script line, the narration is cut at that line's start and end (from segments.json, +-0.15 s) and transcribed by faster-whisper large-v3
     (language ta, beam 5, temperature 0, no prompt and no script given to it, so it cannot be helped by what it should hear).
  2. Script and transcript are reduced to Tamil letters only (punctuation, digits and Latin removed), split into words.
  3. WORD MATCH = difflib SequenceMatcher ratio of the two word lists (1.0 = identical). The headline number is the mean over lines (this is the 0.68 / 0.71 style
     number reported before). POOLED = matched words over all words, so long lines count more.
     Numbers: whisper writes figures as digits (3 or the rupee sign), so spoken number words (மூணு, ஐநூறு, பதினாலாயிரத்து, லட்ச, ரூபாய், எழுபதாவது...) and digit groups are each
     collapsed into one NUM unit before comparing; whether a number is the RIGHT number cannot be checked this way (only that a number was said).
     Numbers: whisper writes figures as digits (3,00,000 or 14,500 with the rupee sign), so spoken number words (மூணு, ஐநூறு, லட்ச, ரூபாய் ...) and digit groups are each
     collapsed into one NUM unit; this checks that a number was said, not that it is the right number (a human ear must).
  4. SOUND-ALIKE similarity = the same ratio on a crude phonetic skeleton of each line (letters only, long vowels folded to short, ள/ழ/ல -> ல, ண/ன/ந -> ன, ற/ர -> ர,
     no spaces), so a spelling variant (written vs spoken Tamil, word spacing) does not count as an error while a missing or wrong syllable still does.
  5. Per word: OMITTED (script word missing in the transcript), INSERTED (extra word), REPEATED (an inserted word equal to its neighbour), SUBSTITUTED (a different word;
     with its own similarity, below 0.5 it is listed as a possible mispronunciation).
What it is NOT: proof of natural storytelling. Whisper has its own errors on colloquial Tamil, so the numbers are only meaningful next to a reference
(the same lines read plainly by the same engine). A human ear decides pronunciation and naturalness.
"""
import difflib, json, re, sys, unicodedata
sys.stdout.reconfigure(encoding="utf8")
import numpy as np
import soundfile as sf
import scipy.signal as ss
from faster_whisper import WhisperModel

wav, segf, outj = sys.argv[1], sys.argv[2], sys.argv[3]
outmd = sys.argv[4] if len(sys.argv) > 4 else None
label = sys.argv[5] if len(sys.argv) > 5 else wav
cache = {r["id"]: r["heard"] for r in json.load(open(sys.argv[6], encoding="utf8"))["rows"]} if len(sys.argv) > 6 else None   # re-score an earlier transcript without running whisper again

LONG = str.maketrans({"ஆ": "அ", "ஈ": "இ", "ஊ": "உ", "ஏ": "எ", "ஓ": "ஒ", "ா": "", "ீ": "ி", "ூ": "ு", "ே": "ெ", "ோ": "ொ", "ள": "ல", "ழ": "ல", "ண": "ன", "ந": "ன", "ற": "ர", "ஔ": "ஒள", "ை": "ெ"})


NUMWORDS = set("ஒன்னு ஒண்ணு ஒன்று ரெண்டு இரண்டு மூணு மூன்று நாலு நான்கு அஞ்சு ஐந்து ஆறு ஏழு எட்டு ஒன்பது பத்து நூறு ஐநூறு ஆயிரம் ஆயிரத்து பதினாலாயிரத்து லட்ச லட்சம் லட்சத்து ரூபாய் ரூபாய்க்கு ருபாய் ரூ எழுபதாவது எழுபது".split())


def words(t):
    t = unicodedata.normalize("NFC", t)
    t = re.sub(r"₹?\s?\d[\d,.]*\S*", " NUM ", t)          # digits and the rupee sign, with any Tamil suffix attached, are one number
    out = []
    for w in re.sub(r"[^஀-௿A-Z ]", " ", t).split():
        w = "NUM" if (w == "NUM" or w in NUMWORDS) else w
        if w == "NUM" and out and out[-1] == "NUM":
            continue                                        # a whole number phrase (மூணு லட்ச ரூபாய்) is ONE unit
        out.append(w)
    return out


def skeleton(ws):
    return "".join(ws).translate(LONG).replace("்", "")


segs = json.load(open(segf, encoding="utf8"))["segments"]
if cache is None:
    x, sr = sf.read(wav)
    x = x if x.ndim == 1 else x.mean(1)
    x = ss.resample_poly(np.asarray(x, dtype=np.float32), 16000, sr)
    model = WhisperModel("large-v3", device="cuda", compute_type="float16")

rows, tot_w, tot_match = [], 0, 0
ops_all = {"omitted": [], "inserted": [], "repeated": [], "substituted": []}
for s in segs:
    if cache is not None:
        heard = cache[s["id"]]
    else:
        a, b = int(max(0, s["start"] - 0.15) * 16000), int((s["end"] + 0.15) * 16000)
        r, _ = model.transcribe(x[a:b], language="ta", beam_size=5, condition_on_previous_text=False, temperature=0.0)
        heard = " ".join(z.text for z in r).strip()
    ref, got = words(s["text"]), words(heard)
    sm = difflib.SequenceMatcher(None, ref, got, autojunk=False)
    ratio = sm.ratio()
    matched = sum(bl.size for bl in sm.get_matching_blocks())
    tot_w += len(ref); tot_match += matched
    sound = difflib.SequenceMatcher(None, skeleton(ref), skeleton(got), autojunk=False).ratio() if ref else 1.0
    ops = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "delete":
            for w in ref[i1:i2]:
                ops.append(("omitted", w, "")); ops_all["omitted"].append((s["id"], w))
        elif tag == "insert":
            for k, w in enumerate(got[j1:j2]):
                near = (got[j1 + k - 1] if j1 + k > 0 else None, got[j1 + k + 1] if j1 + k + 1 < len(got) else None)
                kind = "repeated" if w in near else "inserted"
                ops.append((kind, "", w)); ops_all[kind].append((s["id"], w))
        elif tag == "replace":
            for k in range(max(i2 - i1, j2 - j1)):
                rw = ref[i1 + k] if i1 + k < i2 else ""
                gw = got[j1 + k] if j1 + k < j2 else ""
                if rw and gw:
                    sim = difflib.SequenceMatcher(None, skeleton([rw]), skeleton([gw])).ratio()
                    ops.append(("substituted", rw, gw, round(sim, 2))); ops_all["substituted"].append((s["id"], rw, gw, round(sim, 2)))
                elif rw:
                    ops.append(("omitted", rw, "")); ops_all["omitted"].append((s["id"], rw))
                else:
                    ops.append(("inserted", "", gw)); ops_all["inserted"].append((s["id"], gw))
    rows.append({"id": s["id"], "script": s["text"], "heard": heard, "word_match": round(ratio, 3), "sound_alike": round(sound, 3), "ops": ops})

n = len(rows)
summary = {
    "label": label, "lines": n,
    "word_match_mean": round(sum(r["word_match"] for r in rows) / n, 3),
    "word_match_pooled": round(tot_match / max(1, tot_w), 3),
    "sound_alike_mean": round(sum(r["sound_alike"] for r in rows) / n, 3),
    "omitted": len(ops_all["omitted"]), "inserted": len(ops_all["inserted"]), "repeated": len(ops_all["repeated"]),
    "substituted": len(ops_all["substituted"]), "substituted_below_0.5": sum(1 for o in ops_all["substituted"] if o[3] < 0.5),
    "script_words": tot_w,
}
json.dump({"summary": summary, "rows": rows}, open(outj, "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(json.dumps(summary, ensure_ascii=False))
if outmd:
    L = [f"# Transcript check: {label}", "", "```", json.dumps(summary, ensure_ascii=False, indent=1), "```", "",
         "| line | word match | sound-alike | differences (script word -> heard) |", "|---|---|---|---|"]
    for r in rows:
        d = []
        for o in r["ops"]:
            if o[0] == "substituted": d.append(f"{o[1]} -> {o[2]} (sim {o[3]})")
            elif o[0] == "omitted": d.append(f"OMITTED {o[1]}")
            elif o[0] == "repeated": d.append(f"REPEATED {o[2]}")
            else: d.append(f"INSERTED {o[2]}")
        L.append(f"| {r['id']} | {r['word_match']} | {r['sound_alike']} | {'; '.join(d) if d else '-'} |")
    open(outmd, "w", encoding="utf8").write("\n".join(L) + "\n")
