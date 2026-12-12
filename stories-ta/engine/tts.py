"""Typed Tamil text to a narrator voice, one clip per sentence (edge-tts, Microsoft neural voices, needs internet).
usage: tts.py <story.txt> <outdir> <voice> <rate>
Writes outdir/NNN.mp3 and outdir/sentences.json. The engine times everything from those clips.
Voices: ta-IN-ValluvarNeural (man), ta-IN-PallaviNeural (woman).
"""
import asyncio
import json
import os
import re
import sys

import edge_tts

text_file, outdir, voice, rate = sys.argv[1:5]
os.makedirs(outdir, exist_ok=True)
text = open(text_file, encoding="utf8").read().strip()
# split after . ? ! । … and on blank lines / line breaks; keep short fragments together with the next one
parts = [p.strip() for p in re.split(r"(?<=[.!?।…])\s+|\n+", text) if p.strip()]
sentences, carry = [], ""
for p in parts:
    p = (carry + " " + p).strip() if carry else p
    if len(p) < 14:
        carry = p
        continue
    carry = ""
    sentences.append(p)
if carry:
    sentences.append(carry) if not sentences else sentences.__setitem__(-1, sentences[-1] + " " + carry)


async def main():
    out = []
    for i, s in enumerate(sentences):
        f = os.path.join(outdir, f"{i:03}.mp3")
        for attempt in range(6):  # the Microsoft service sometimes closes the connection (throttling): wait and retry
            try:
                await edge_tts.Communicate(s, voice, rate=rate).save(f)
                break
            except Exception as e:  # noqa: BLE001
                if attempt == 5:
                    raise
                print(f"[tts] sentence {i + 1}: {type(e).__name__}, retry {attempt + 1} in {3 * (attempt + 1)} s", flush=True)
                await asyncio.sleep(3 * (attempt + 1))
        out.append({"text": s, "file": f})
        print(f"[tts] {i + 1}/{len(sentences)}")
    json.dump(out, open(os.path.join(outdir, "sentences.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)


asyncio.run(main())
