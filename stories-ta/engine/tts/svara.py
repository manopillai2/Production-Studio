"""svara-TTS v1 adapter (local GPU, offline). usage: svara.py <jobs.json>   (venv .venv-indicspeak)
jobs.json: {"jobs":[{"id","text","voice":"Tamil (Male)","seed","temperature","wav"}]}; a feeling tag such as <happy> goes at the end of the text.
Prompt layout from github.com/Kenpath/svara-tts-inference tts_engine/constants.py (Orpheus style, SNAC 24 kHz)."""
import json, os, re, sys, time
for k in list(os.environ):
    if re.search(r"TOKEN|SECRET|PASSWORD|API_?KEY|CREDENTIAL|^AWS_|^ANTHROPIC|^OPENAI|^GH_|^GITHUB_", k, re.I): del os.environ[k]
os.environ.update({"HF_HUB_OFFLINE": "1", "TRANSFORMERS_OFFLINE": "1", "HF_HUB_DISABLE_TELEMETRY": "1"})
import soundfile as sf, torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from snac import SNAC
V = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "vendor")); D = os.path.join(V, "svara-tts-v1"); t0 = time.time()
tok = AutoTokenizer.from_pretrained(D, local_files_only=True)
lm = AutoModelForCausalLM.from_pretrained(D, dtype=torch.bfloat16, use_safetensors=True, local_files_only=True).to("cuda").eval()
sn = SNAC.from_config(os.path.join(V, "snac_24khz", "config.json")); sn.load_state_dict(torch.load(os.path.join(V, "snac_24khz", "pytorch_model.bin"), map_location="cpu", weights_only=True)); sn = sn.eval().to("cuda")
print(f"[svara] loaded in {time.time()-t0:.1f} s", flush=True)
BOS, EOT, AUD, SOS, EOS, SOH, EOH, SOA = 128000, 128009, 156939, 128257, 128258, 128259, 128260, 128261; A0 = 128266
for j in json.load(open(sys.argv[1], encoding="utf8"))["jobs"]:
    t = time.time(); torch.manual_seed(j.get("seed", 1))
    ids = [BOS, SOH, AUD] + tok(f"{j['voice']}: {j['text']}", add_special_tokens=False).input_ids + [EOH, EOT, SOA, SOS]
    x = torch.tensor([ids], device="cuda")
    with torch.inference_mode():
        y = lm.generate(x, attention_mask=torch.ones_like(x), max_new_tokens=1800, do_sample=True, temperature=j.get("temperature", 0.75), top_p=0.9, top_k=40, repetition_penalty=1.1, eos_token_id=EOS, pad_token_id=128263)[0, len(ids):].tolist()
    c = [v - A0 for v in y if v >= A0]; c = c[:len(c) // 7 * 7]
    F = [[v - i * 4096 for i, v in enumerate(c[k:k + 7])] for k in range(0, len(c), 7)]; F = [f for f in F if all(0 <= v < 4096 for v in f)]
    if not F: print(f"[svara] {j['id']}: no audio", flush=True); continue
    a, b, d = [], [], []
    for f in F: a.append(f[0]); b += [f[1], f[4]]; d += [f[2], f[3], f[5], f[6]]
    with torch.inference_mode(): w = sn.decode([torch.tensor([q], device="cuda") for q in (a, b, d)])[0, 0].float().cpu().numpy()
    sf.write(j["wav"], w, 24000); print(f"[svara] {j['id']}: {len(w)/24000:.2f} s in {time.time()-t:.1f} s, peak {torch.cuda.max_memory_allocated()/2**30:.1f} GB", flush=True)
