# Transcribe the final song with word-level timestamps (faster-whisper, CPU), so every lyric line can be timed
# from the real vocals. usage: python transcribe.py <song.mp3> <out.json>
import json, sys
from faster_whisper import WhisperModel

song, out = sys.argv[1], sys.argv[2]
model = WhisperModel("small.en", device="cpu", compute_type="int8")
prompt = ", en, cue:  There’s a place beside the tree, Just for you and just for me. Christmas lights are shining bright, Come and share our joy tonight. Someone at the gate Snow is on the window, Stars are in the sky. Someone’s at the garden gate— Let’s go and say hi! The bunny It’s a little bunny, Cold from head to toe. Come inside our cosy house, Out of all that snow. Beside the tree Red ribbon Bunny brings a ribbon, Red as red can be. We can tie a lovely bow On our Christmas tree. The robin Someone’s at the window, Who could that one be? It’s a tiny robin bird, Peeking in at me! Beside the tree Our song Robin sings a little tune, Bunny sways along. I can hum and you can sway— Join our Christmas song. Goodnight Snow is softly falling, Moon is shining too. Christmas feels so warm inside When I’m here with you."
segments, info = model.transcribe(song, language="en", word_timestamps=True, beam_size=5, initial_prompt=prompt,
                                  condition_on_previous_text=False, vad_filter=False, temperature=0.0)
words = []
for seg in segments:
    for w in seg.words or []:
        words.append({"w": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "p": round(w.probability, 3)})
    print(f"[{seg.start:7.2f} - {seg.end:7.2f}] {seg.text.strip()}", flush=True)
json.dump({"duration": info.duration, "words": words}, open(out, "w", encoding="utf-8"), indent=1)
print("words:", len(words))
