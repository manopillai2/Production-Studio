# builds grandpa64 with the unchanged shared sources: build_cartoon.py is read as text, its outfit dispatch is extended with outfit_grandpa64.py.
#   blender --background --python-exit-code 1 --python build_grandpa64.py -- specs/grandpa64.json <outDir>
import os
HERE_ = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE_, 'build_cartoon.py'), encoding='utf-8').read()
old = "exec(open(os.path.join(HERE, 'outfit64.py'), encoding='utf-8').read())"
new = ("_o64 = open(os.path.join(HERE, 'outfit64.py'), encoding='utf-8').read()\n"
       "    _key = \"{'teo64': outfit_teo64, 'granny64': outfit_granny64}[NAME]()\"\n"
       "    assert _key in _o64\n"
       "    _o64 = _o64.replace(_key, \"exec(open(os.path.join(HERE, 'outfit_grandpa64.py'), encoding='utf-8').read()); {'teo64': outfit_teo64, 'granny64': outfit_granny64, 'grandpa64': outfit_grandpa64}[NAME]()\")\n"
       "    exec(_o64)")
assert src.count(old) == 1
src = src.replace(old, new).replace("os.path.abspath(__file__)", repr(os.path.join(HERE_, 'build_cartoon.py')))
exec(compile(src, os.path.join(HERE_, 'build_cartoon.py'), 'exec'), {'__file__': os.path.join(HERE_, 'build_cartoon.py'), '__name__': '__main__'})
