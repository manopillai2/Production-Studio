"""Speak directed lines. usage: speak.py <jobs.json>
jobs.json: {"backend": "edge"|"parler", "voice": "ta-IN-ValluvarNeural", "jobs": [{"text", "out", "rate", "pitch", "volume", "description"}]}
 edge  : Microsoft neural voice; emotion is carried by rate / pitch / volume per line (needs internet).
 parler: ai4bharat/indic-parler-tts, local on the GPU; emotion comes from a plain-English description per line.
"""
import asyncio
import json
import sys

spec = json.load(open(sys.argv[1], encoding="utf8"))
backend, jobs = spec["backend"], spec["jobs"]

if backend == "edge":
    import edge_tts

    async def main():
        for i, j in enumerate(jobs):
            await edge_tts.Communicate(j["text"], spec["voice"], rate=j["rate"], pitch=j["pitch"], volume=j["volume"]).save(j["out"])
            print(f"[speak] {i + 1}/{len(jobs)}", flush=True)

    asyncio.run(main())
else:
    import soundfile as sf
    import torch
    from parler_tts import ParlerTTSForConditionalGeneration
    from transformers import AutoTokenizer

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    name = "ai4bharat/indic-parler-tts"
    model = ParlerTTSForConditionalGeneration.from_pretrained(name).to(device)
    tok = AutoTokenizer.from_pretrained(name)
    dtok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
    for i, j in enumerate(jobs):
        d = dtok(j["description"], return_tensors="pt").to(device)
        p = tok(j["text"], return_tensors="pt").to(device)
        gen = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask,
                             prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
        sf.write(j["out"], gen.cpu().numpy().squeeze(), model.config.sampling_rate)
        print(f"[speak] {i + 1}/{len(jobs)}", flush=True)
