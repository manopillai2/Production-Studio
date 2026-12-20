# upgrade_rig_v3.py for a character with no skirt: identical bone set to granny64 v3 (the 12 Robe bones are added as an UNSKINNED standby chain, nothing hangs from it).
# Usage as upgrade_rig_v3.py: blender -b --python upgrade_grandpa64.py -- <in.glb> <outDir> --hem 0
import os
HERE_ = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE_, 'upgrade_rig_v3.py'), encoding='utf-8').read()
old = "if robe_objs: panel_chains('Robe', robe_objs, [('Front', 0.0), ('L', math.pi / 2), ('Back', math.pi), ('R', -math.pi / 2)])"
new = """if robe_objs: panel_chains('Robe', robe_objs, [('Front', 0.0), ('L', math.pi / 2), ('Back', math.pi), ('R', -math.pi / 2)])
else:       # standby Robe chains (no cloth): same four panels, hem at the knee, ring radius from the hips
    _w0 = wpos
    _ring = [at_angle(k_ * 0.1, TRX * 1.10, z_) for k_ in range(-32, 33) for z_ in [TOPZ + (kneeZ - TOPZ) * t_ / 12 for t_ in range(13)]]
    wpos = lambda o: _ring
    panel_chains('Robe', [None], [('Front', 0.0), ('L', math.pi / 2), ('Back', math.pi), ('R', -math.pi / 2)])
    wpos = _w0"""
assert src.count(old) == 1
src = src.replace(old, new)
src = src.replace("os.path.abspath(__file__)", repr(os.path.join(HERE_, 'upgrade_rig_v3.py')))
exec(compile(src, os.path.join(HERE_, 'upgrade_rig_v3.py'), 'exec'), {'__file__': os.path.join(HERE_, 'upgrade_rig_v3.py'), '__name__': '__main__'})
