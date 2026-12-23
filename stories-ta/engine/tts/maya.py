"""Maya 2 Native adapter (local GPU, offline). usage: maya.py <jobs.json>   (venv .venv-maya)
jobs.json: {"jobs":[{"id","text","voice","seed","temperature","wav"}]}
Upstream engine is written for Linux (Triton kernels); here its own plain PyTorch path is chosen (attention="gather"), files in vendor/ stay unchanged.
Credentials are removed from the environment and sockets are disabled before any model code runs."""
import json, os, re, sys, time
for k in list(os.environ):
    if re.search(r"TOKEN|SECRET|PASSWORD|API_?KEY|CREDENTIAL|^AWS_|^ANTHROPIC|^OPENAI|^GH_|^GITHUB_", k, re.I): del os.environ[k]
os.environ.update({"HF_HUB_OFFLINE": "1", "TRANSFORMERS_OFFLINE": "1", "HF_HUB_DISABLE_TELEMETRY": "1"})
V = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "vendor")); sys.path.insert(0, os.path.join(V, "maya2-native-code"))
os.environ.update({"MAYA3_MIMI_DIR": os.path.join(V, "mimi"), "MAYA3_ECAPA_DIR": os.path.join(V, "spkrec-ecapa")})
import pathlib
_rt = pathlib.Path.read_text
pathlib.Path.read_text = lambda self, encoding=None, errors=None: _rt(self, encoding or "utf-8", errors)      # upstream reads JSON without naming UTF-8
import numpy as np, soundfile as sf, torch
import types
_g = {}
def row_exponential(B, V_, seeds, ctrs, level=0):      # Exp(1) noise per row, reproducible per request (stands in for the Linux-only kernel)
    out = torch.empty(B, V_, device=seeds.device, dtype=torch.float32); g = _g.setdefault("g", torch.Generator(device=seeds.device))
    for r in range(B): g.manual_seed((int(seeds[r]) * 1000003 + int(ctrs[r]) * 37 + level) % (2**63)); out[r].exponential_(generator=g)
    return out
def _need_linux(*a, **k): raise RuntimeError("fused depth kernels are not available on Windows")
sys.modules["serve.fast_depth_kernels"] = types.SimpleNamespace(row_exponential=row_exponential, add_ln=_need_linux, topk_sample=_need_linux)
import serve.fast_backbone as fb
_init = fb.StaticBackbone.__init__
def init(self, *a, **k): k.update(attention="gather", fuse_rope=False, use_graphs=False); return _init(self, *a, **k)
fb.StaticBackbone.__init__ = init
from maya3 import Maya3TTS
import socket
def _no(*a, **k): raise OSError("network access is disabled for the speech model process")
socket.create_connection = _no; socket.socket.connect = _no
spec = json.load(open(sys.argv[1], encoding="utf8")); t0 = time.time()
tts = Maya3TTS.from_pretrained(os.path.join(V, "maya2-native"), mimi_dir=os.path.join(V, "mimi"), ecapa_dir=os.path.join(V, "spkrec-ecapa"), max_seats=1, chunk_s=float(spec.get("chunk_s", 20)), fused_depth=False, fuse_rope=False, use_graphs=False)
print(f"[maya] loaded in {time.time()-t0:.1f} s", flush=True); res = []
for j in spec["jobs"]:
    t = time.time(); w, info = tts.generate(j["text"], lang="ta", voice=j["voice"], normalize=False, return_info=True, seed=j.get("seed", 1), temperature=j.get("temperature"))
    sf.write(j["wav"], w, 24000); res.append({"id": j["id"], "audio_s": round(len(w)/24000, 2), "info": str(info)[:300]})
    print(f"[maya] {j['id']}: {len(w)/24000:.2f} s in {time.time()-t:.1f} s, peak {torch.cuda.max_memory_allocated()/2**30:.1f} GB", flush=True)
json.dump(res, open(sys.argv[1] + ".result.json", "w")); tts.close()
