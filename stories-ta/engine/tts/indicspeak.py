"""Indic-Speak adapter (local GPU, hardened). usage: indicspeak.py <jobs.json>   (venv .venv-indicspeak)
Security measures (user requirements, 10 Dec 2026):
- runs from files already on this PC at a pinned revision (vendor/indic-speak, vendor/snac_24khz; revisions in vendor/indic-speak-PINS.json); Hugging Face is forced OFFLINE
- every environment variable that looks like a credential is removed from this process before any model code is imported; no .env file is read
- after the libraries are imported, ALL network sockets are disabled inside this process
- the Vocos decoder checkpoint (vocos/best.pt, a pickle) is loaded ONLY with torch.load(weights_only=True): tensors and plain containers, no code objects. If that fails the adapter stops; there is no unsafe fallback and no allowlisting of unknown classes
- the language model is loaded from model.safetensors only (use_safetensors); SNAC weights are loaded with weights_only=True
- the repository's reviewed inference.py and vocos/model.py are the only third-party code executed
This is process-level hardening, not an operating-system sandbox: the process still runs as the normal (non-admin) Windows user."""
import json, os, sys, time, re
for k in list(os.environ):
    if re.search(r"TOKEN|SECRET|PASSWORD|PASSWD|API_?KEY|CREDENTIAL|_KEY$|^AWS_|^AZURE_|^GOOGLE_|^ANTHROPIC|^OPENAI|^GH_|^GITHUB_", k, re.I):
        del os.environ[k]
os.environ.update({"HF_HUB_OFFLINE": "1", "TRANSFORMERS_OFFLINE": "1", "HF_HUB_DISABLE_TELEMETRY": "1", "HF_DATASETS_OFFLINE": "1"})
try:
    import ctypes
    if ctypes.windll.shell32.IsUserAnAdmin():
        raise SystemExit("[indic-speak] refusing to run with administrator privileges")
except AttributeError:
    pass
import numpy as np, soundfile as sf, torch, transformers
import snac as _snac
from snac import SNAC
import socket
class _NoNet(socket.socket):
    def __init__(self, *a, **k): raise OSError("network access is disabled for the speech model process")
socket.socket = _NoNet
socket.create_connection = lambda *a, **k: (_ for _ in ()).throw(OSError("network access is disabled for the speech model process"))

spec = json.load(open(sys.argv[1], encoding="utf8")); cfg = spec["cfg"]
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
local = os.path.join(ROOT, cfg["localDir"]); snac_dir = os.path.join(ROOT, cfg["snacDir"])
if not os.path.isfile(os.path.join(local, "model.safetensors")): raise SystemExit(f"[indic-speak] model files are not in {local}")
if any(f.endswith((".bin", ".pt", ".pth", ".ckpt")) for f in os.listdir(local)): raise SystemExit("[indic-speak] unexpected pickle weights next to model.safetensors; stopping")
sys.path.insert(0, local)
import inference                      # reviewed code from the model repository
from vocos.model import VocosDecoder  # reviewed code from the model repository

def safe_vocos(ckpt_path, device):
    ck = torch.load(ckpt_path, map_location="cpu", weights_only=True)      # safe unpickler; raises if the file holds anything but tensors and plain containers
    dec = VocosDecoder(latent_dim=768, **ck["config"]["model"])
    dec.load_state_dict(ck.get("ema") or ck["vocos"])
    return dec.eval().to(device)
inference._load_vocos = safe_vocos

def safe_snac(repo_id, **kw):
    m = SNAC.from_config(os.path.join(snac_dir, "config.json"))
    m.load_state_dict(torch.load(os.path.join(snac_dir, "pytorch_model.bin"), map_location="cpu", weights_only=True)); return m.eval()
SNAC.from_pretrained = staticmethod(safe_snac)
_orig = transformers.AutoModelForCausalLM.from_pretrained
transformers.AutoModelForCausalLM.from_pretrained = lambda *a, **k: _orig(*a, **{**k, "use_safetensors": True, "local_files_only": True})

t0 = time.time(); tts = inference.TTS(local, vocos=os.path.join(local, "vocos", "best.pt")); load_s = round(time.time() - t0, 1)
print(f"[indic-speak] loaded offline in {load_s} s (torch {torch.__version__}, transformers {transformers.__version__}, snac {getattr(_snac, '__version__', '?')})", flush=True)
import warnings
res = []
for j in spec["jobs"]:
    t = time.time(); torch.cuda.reset_peak_memory_stats()
    mom = j.get("moment", ""); need = cfg.get("styleMin", {}).get(mom, cfg.get("styleMinIntensity", 0.4))      # a feeling tag only for a real moment
    style = (cfg.get("styleMap", {}).get(mom, "") if (j.get("intensity") or 0) >= need else "") if j.get("style_override") is None else j["style_override"]
    est = len(j["text"]) / 8.0 * 82 * 1.25                                   # 82 tokens = 1 s; allow slow delivery
    mx = int(min(cfg.get("max_new_tokens_cap", 4600), max(cfg.get("min_new_tokens_budget", 500), est)))
    seed = j.get("seed", 1000); hit = False
    for attempt in range(1 + int(cfg.get("runawayRetries", 3))):          # a take that runs to the token limit is a runaway (lost the script): take again with another seed
        with warnings.catch_warnings(record=True) as w:
            warnings.simplefilter("always")
            wav = tts(j["text"], speaker=j.get("speaker") or cfg["speaker"], style=style, temperature=cfg["temperature"], top_p=cfg["top_p"], top_k=cfg["top_k"], max_new_tokens=mx, seed=seed, stock=False)
            hit = any("max_new_tokens" in str(x.message) for x in w)
        if not hit: break
        print(f"[indic-speak] block {j['id']}: runaway take (seed {seed}), taking it again", flush=True); seed += 101
    a = np.asarray(wav, dtype=np.float32).squeeze(); sf.write(j["wav"], a, 24000)
    res.append({"id": j["id"], "seconds": round(time.time() - t, 2), "vram_gb": round(torch.cuda.max_memory_allocated() / 2**30, 2), "audio_s": round(len(a) / 24000, 2), "style": style, "seed": seed, "hit_max_tokens": hit, "load_s": load_s})
    print(f"[indic-speak] block {j['id']}: {res[-1]['audio_s']} s of audio in {res[-1]['seconds']} s, peak {res[-1]['vram_gb']} GB, style '{style}'{' HIT TOKEN LIMIT' if hit else ''}", flush=True)
json.dump(res, open(sys.argv[1] + ".result.json", "w"))
