"""Tamil speech to timed text, locally (faster-whisper). Nothing leaves the machine.
usage: transcribe.py <audio> <out.json> [model] [device]
Writes [{start, end, text, words:[{w, start, end}]}]. Tries the GPU first, falls back to the CPU.
"""
import json
import sys

from faster_whisper import WhisperModel

audio, out = sys.argv[1], sys.argv[2]
model_name = sys.argv[3] if len(sys.argv) > 3 else "large-v3"
device = sys.argv[4] if len(sys.argv) > 4 else "auto"


def transcribe(dev):
    model = WhisperModel(model_name, device=dev, compute_type="float16" if dev == "cuda" else "int8")
    segments, info = model.transcribe(
        audio, language="ta", word_timestamps=True, vad_filter=True,
        beam_size=5, condition_on_previous_text=False,
    )
    result = []
    for s in segments:  # the generator does the real work, so errors surface here
        words = [{"w": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for w in (s.words or []) if w.word.strip()]
        result.append({"start": round(s.start, 3), "end": round(s.end, 3), "text": s.text.strip(), "words": words})
    return result, info


used = None
try:
    if device in ("auto", "cuda"):
        result, info = transcribe("cuda")
        used = "cuda"
    else:
        raise RuntimeError("cpu requested")
except Exception as e:  # no usable GPU runtime: the CPU is slower but always works
    print(f"[transcribe] GPU not used ({str(e)[:120]}); running on the CPU", file=sys.stderr)
    result, info = transcribe("cpu")
    used = "cpu"

with open(out, "w", encoding="utf8") as f:
    json.dump({"model": model_name, "device": used, "duration": round(info.duration, 2), "segments": result}, f, ensure_ascii=False, indent=1)
print(f"[transcribe] {len(result)} segments on {used}")
