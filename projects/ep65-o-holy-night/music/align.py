# Aligns the transcribed words to the lyric sheet (sheet wins on words) -> timing-lines.json
import json, re, difflib
W = [w for w in json.load(open("words.json", encoding="utf-8"))["words"] if re.sub(r"[^a-z]", "", w["w"].lower()) and w["start"] > 1 and w["start"] < 300]
norm = lambda s: re.sub(r"[^a-z]", "", s.lower())
lines, section = [], ""
for t in open("../LYRICS.txt", encoding="utf-8").read().splitlines():
    if t.startswith("["): section = t.strip("[]")
    elif t.strip(): lines.append({"i": len(lines), "section": section, "text": t.strip()})
sheet = [(l["i"], norm(x)) for l in lines for x in l["text"].split() if norm(x)]
sm = difflib.SequenceMatcher(None, [x for _, x in sheet], [norm(w["w"]) for w in W], autojunk=False)
hit = {}
for a, b, n in sm.get_matching_blocks():
    for k in range(n): hit[a + k] = W[b + k]
for l in lines:
    idx = [k for k, (i, _) in enumerate(sheet) if i == l["i"]]
    got = [(k - idx[0], hit[k]) for k in idx if k in hit]
    l["matched"], l["of"] = len(got), len(idx)
    l["start"] = got[0][1]["start"] if got else None
    l["end"] = got[-1][1]["end"] if got else None
    l["first_word_missed"] = not got or got[0][0] > 0
    l["words"] = [h for _, h in got]
json.dump({"duration": 310.0, "lines": lines}, open("timing-lines.json", "w", encoding="utf-8"), indent=1)
for l in lines: print(l["i"], l["start"], l["end"], f'{l["matched"]}/{l["of"]}', "*" if l["first_word_missed"] else "", l["section"], "|", l["text"])
