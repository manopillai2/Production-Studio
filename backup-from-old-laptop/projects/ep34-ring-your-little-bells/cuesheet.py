# Timestamped singer / action cue sheet from the measured data. usage: python -I cuesheet.py
import json, os
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H)
D = json.load(open("../../client/src/engine/bells-data.json"))
def tc(t): return f"{int(t//60)}:{t%60:05.2f}"
def action(l):
    t = l["text"].lower(); a = l["start"]
    if a > 120:
        if t.startswith("ding"): return "Circle. All three sing; red bell small lift, teal bell side sway, purple bell soft near chest"
        if t.startswith("hear"): return "Circle. Mouths closed; friends look at each other and ring softly on 'sing'"
        return "Circle. Mouths closed; all offer bells toward the viewer, smile"
    if t.startswith("ding"): return ("All three sing together (small breath first); " if l["layered"] else "Mouths closed; friends ring and smile; ") + ("bells held out front, shake on each 'ding'" if "ling" in t else "bells to the side, shake on each 'ding'")
    if t.startswith("hear"): return "Mouths closed; friends listen to one another's bells"
    if t.startswith("come"): return "Mouths closed; chorus gesture: bell offered to the viewer, free hand open, ring on 'ring' and 'bell'"
    if t.startswith("little"): return "Close-up: red bell rung on 'little', 'bell', 'bright'"
    if t.startswith("can you"): return "Red bell settles; teal friend leans in to listen, curious then wonder"
    if t.startswith("ring it high"): return "Steady shot: all lift bells high on 'high' (40.70), lower on 'low' (42.00)"
    if t.startswith("now be"): return "Hands settle and stay still; friends watch their bells (listening space to 47.40)"
    if t.startswith("ring it left"): return "Steady shot: bells to viewer's left on 'left' (68.68), viewer's right on 'right' (69.98), bodies lean with them"
    if t.startswith("see"): return "Gesture ends, heads turn to the tree stars; camera drifts to the tree"
    if t.startswith("ring it softly"): return "By the tree: tiny wrist rings near the chest; shared smile on 'smile with me' (87.32)"
    if t.startswith("by the"): return "Faces and bells framed against the tree lights; soft ring on 'tree'"
    return ""
rows = []
def gap(a, b, what, act): rows.append((a, b, what, "Instruments only", "All three (framing varies)", act))
G = [(0, 6.5, "Intro: bell-like tones", "At the stall: red bell (0.61, 1.42), teal (2.73, 3.05), purple (3.66, 4.35); the others look at the bell that sounds"),
     (17.0, 21.6, "Instrumental answer", "Wide by the stall; each friend rings on the notes in their pitch range"),
     (28.0, 29.4, "Short instrumental", "Bells answer"),
     (45.7, 47.4, "Listening space (instrument tones continue)", "Hands still"),
     (57.9, 67.9, "Instrumental answer", "Close on red + teal, then purple; ring on their notes"),
     (91.2, 93.4, "Short instrumental", "Bells answer"),
     (103.3, 123.2, "Gentle instrumental", "Bells exchange: wide, red+teal, teal+purple, together; whoever rings is watched; circle formed at 118.15; mouths closed"),
     (137.45, 139.68, "Last instrumental tones (ends quickly)", "Hold the circle; teal (138.29) and purple (138.73) give a last soft ring; 'Merry Christmas!' on screen")]
for a, b, w, act in G: gap(a, b, w, act)
for l in D["lines"]:
    who = "Stacked voices (uncertain whether children)" if l["layered"] else "Single lead voice (adult-range, uncertain)"
    rows.append((l["start"], l["end"], l["text"].replace(" (1)", " (first)").replace(" (2)", " (second)"), who, "All three sing" if l["layered"] else "Friends, not singing", action(l)))
rows.sort()
with open("CUE-SHEET.md", "w", encoding="utf-8") as f:
    f.write("# Cue sheet: Ring Your Little Bells (139.68 s)\nTimes measured from the supplied recording (speech recognition plus loudness; accuracy about ±0.15 s). 'Red / teal / purple' = bell colours: Glow Girl / Little Leo / Glow Boy.\n\n| Start | End | Words or sound | Audible | On screen | Action |\n|---|---|---|---|---|---|\n")
    for a, b, w, h, o, act in rows: f.write(f"| {tc(a)} | {tc(b)} | {w} | {h} | {o} | {act} |\n")
print(len(rows), "rows")
