# runs Seed-VC's inference.py with torchaudio.save/load replaced by soundfile (this torchaudio build needs torchcodec, which we don't install)
import sys, os, runpy, torch, torchaudio, soundfile as sf
sys.path.insert(0, os.getcwd())
def _save(path, wav, sr, *a, **k): sf.write(str(path), wav.detach().cpu().numpy().T if wav.ndim > 1 else wav.detach().cpu().numpy(), sr)
def _load(path, *a, **k):
    d, r = sf.read(str(path), dtype='float32', always_2d=True); return torch.from_numpy(d.T.copy()), r
torchaudio.save = _save; torchaudio.load = _load
sys.argv = ['inference.py'] + sys.argv[1:]
runpy.run_path('inference.py', run_name='__main__')
