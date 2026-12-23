# Word timestamps from the final song (faster-whisper medium.en, CPU), with no lyric prompt so the result is unbiased.
# usage: python -I transcribe.py <song> <out.json> [prompt-file]
import json, sys
from faster_whisper import WhisperModel
song, out = sys.argv[1], sys.argv[2]
prompt = open(sys.argv[3], encoding="utf-8").read() if len(sys.argv) > 3 else None
model = WhisperModel("medium.en", device="cpu", compute_type="int8")
segments, info = model.transcribe(song, language="en", word_timestamps=True, beam_size=5, initial_prompt=prompt,
                                  condition_on_previous_text=False, vad_filter=False, temperature=0.0)
words = []
for seg in segments:
    for w in seg.words or []:
        words.append({"w": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "p": round(w.probability, 3)})
    print(f"[{seg.start:7.2f} - {seg.end:7.2f}] {seg.text.strip()}", flush=True)
json.dump({"duration": info.duration, "words": words}, open(out, "w", encoding="utf-8"), indent=1)
print("words:", len(words))
