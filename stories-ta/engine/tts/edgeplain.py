"""Native-pipeline control adapter: reads each block plainly with the Microsoft neural voice (no emotion). usage: edgeplain.py <jobs.json>"""
import asyncio, json, sys, time, subprocess
import edge_tts
spec = json.load(open(sys.argv[1], encoding="utf8"))
cfg = spec["cfg"]; res = []
async def one(j):
    c = edge_tts.Communicate(j["text"], cfg["voice"], rate=cfg.get("rate", "+0%"), pitch=cfg.get("pitch", "+0Hz"))
    mp3 = b""
    async for ch in c.stream():
        if ch["type"] == "audio": mp3 += ch["data"]
    p = subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", "pipe:0", "-ar", "24000", "-ac", "1", j["wav"]], input=mp3, capture_output=True)
    if p.returncode: raise SystemExit(p.stderr[-300:])
for j in spec["jobs"]:
    t = time.time(); asyncio.run(one(j)); res.append({"id": j["id"], "seconds": round(time.time() - t, 2), "vram_gb": 0})
    print(f"[edgeplain] block {j['id']} done", flush=True)
json.dump(res, open(sys.argv[1] + ".result.json", "w"))
