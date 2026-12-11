"""Indic Parler-TTS adapter (local GPU). usage: parler.py <jobs.json>   (venv .venv-parler)
Needs the model's gated weights: accept the licence on https://huggingface.co/ai4bharat/indic-parler-tts with the account whose token is in HF_TOKEN (env or stories-ta/.env).
Each job: {"id","text","description","wav"}. The description is English plain language (speaker name + who/how/feeling + audio quality), as the model card describes; the text is the Tamil script of the whole block, unchanged."""
import json, os, sys, time, re
import numpy as np, soundfile as sf, torch

def hf_token():
    t = os.environ.get("HF_TOKEN") or os.environ.get("HUGGING_FACE_HUB_TOKEN")
    if t: return t
    envf = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".env")
    if os.path.exists(envf):
        for line in open(envf, encoding="utf8"):
            m = re.match(r"\s*HF_TOKEN\s*=\s*(.*?)\s*$", line)
            if m: return m.group(1).strip("'\"")
    return None

spec = json.load(open(sys.argv[1], encoding="utf8")); cfg = spec["cfg"]; tok = hf_token()
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer
dev = "cuda:0" if torch.cuda.is_available() else "cpu"
try:
    model = ParlerTTSForConditionalGeneration.from_pretrained(cfg["repo"], token=tok).to(dev)
    tk = AutoTokenizer.from_pretrained(cfg["repo"], token=tok)
    dtk = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
except Exception as e:
    raise SystemExit(f"[parler] cannot load {cfg['repo']}: {str(e)[:300]}\nIf this says 401/403/gated: accept the licence on the model page with your Hugging Face account and put a read token in stories-ta/.env as HF_TOKEN.")
sr = model.config.sampling_rate; res = []
for j in spec["jobs"]:
    t = time.time()
    if dev.startswith("cuda"): torch.cuda.reset_peak_memory_stats()
    d = dtk(j["description"], return_tensors="pt").to(dev); p = tk(j["text"], return_tensors="pt").to(dev)
    with torch.no_grad():
        if j.get('seed') is not None and j.get('seed') != 1000: torch.manual_seed(int(j['seed']))   # a retry from the quality gate: a different sample
        g = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask, prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
    a = g.cpu().numpy().squeeze().astype(np.float32)
    sf.write(j["wav"], a, sr)
    res.append({"id": j["id"], "seconds": round(time.time() - t, 2), "vram_gb": round(torch.cuda.max_memory_allocated() / 2**30, 2) if dev.startswith("cuda") else 0, "audio_s": round(len(a) / sr, 2)})
    print(f"[parler] block {j['id']}: {res[-1]['audio_s']} s of audio in {res[-1]['seconds']} s, peak {res[-1]['vram_gb']} GB", flush=True)
json.dump(res, open(sys.argv[1] + ".result.json", "w"))
