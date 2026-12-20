# Saves a helper's final reply from its transcript into a plan file. usage: python -I save-plan.py <transcript.jsonl> <out.md>
import json, sys
best = ''
for line in open(sys.argv[1], encoding='utf-8', errors='replace'):
    try: o = json.loads(line)
    except Exception: continue
    m = o.get('message') or {}
    if m.get('role') != 'assistant': continue
    c = m.get('content')
    texts = [c] if isinstance(c, str) else [b.get('text', '') if b.get('type') == 'text' else max([v for v in (b.get('input') or {}).values() if isinstance(v, str)] or [''], key=len) if b.get('type') == 'tool_use' else '' for b in (c or [])]
    for t in texts:
        if len(t) > len(best): best = t
open(sys.argv[2], 'w', encoding='utf-8').write(best)
print(len(best), 'chars;', best[:80].replace('\n', ' '))
