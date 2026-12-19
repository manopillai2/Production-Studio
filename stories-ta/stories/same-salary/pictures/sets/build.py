# Draws everything listed in plan.mjs, resumably (a picture that exists is never drawn again). Local models only.
#   python build.py check            anchors and reused pictures are consistent (no GPU)
#   python build.py cast|plates      character sheets and backgrounds
#   python build.py cards            number cards (no GPU)
#   python build.py shots [scene..]  the story pictures, scene by scene
#   python build.py sheets [scene..] numbered contact sheets for review
#   python build.py export           review/drawings/Scene NN/NNN name.png + direction.json per scene
import json, os, re, shutil, subprocess, sys, time, glob
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); PICS = os.path.dirname(HERE); SD = os.path.dirname(PICS)
TA = os.path.dirname(os.path.dirname(SD)); REPO = os.path.dirname(TA)
MW = os.path.join(TA, 'stories', 'money-worth', 'pictures', 'sets')
WORK = os.path.join(HERE, 'work'); os.makedirs(WORK, exist_ok=True)
node = subprocess.run(['node', '--input-type=module', '-e', f"import('file:///{HERE.replace(os.sep, '/').replace(' ', '%20')}/plan.mjs').then(m=>process.stdout.write(JSON.stringify([m.PLAN,m.WHO])))"], capture_output=True, encoding='utf-8')
assert node.returncode == 0, node.stderr
PLAN, WHO = json.loads(node.stdout); PLAN = {int(k): v for k, v in PLAN.items()}

CANVAS = os.path.join(HERE, 'canvas.png')
if not os.path.exists(CANVAS): Image.new('RGB', (1344, 768), (251, 244, 228)).save(CANVAS)
sheet = lambda n: os.path.join(HERE, n + '.png')
REF = {'C': CANVAS, 'S': sheet('saravanan'), 'Y': sheet('saravanan-young'), 'K': sheet('karthik'), 'M': sheet('meena'), 'P': sheet('priya'), 'D': sheet('daughter'), 'B': sheet('k-child'),
       'MAMA': sheet('mama'), 'ATHAI': sheet('athai'), 'SC': sheet('scooter'), 'BIKE': sheet('bike'), 'CAR': sheet('car-red'), 'NCAR': sheet('car-silver'),
       'HOME': os.path.join(MW, 'home.png'), 'HALL': os.path.join(MW, 'hall.png'), 'GUESTS': os.path.join(MW, 'hall-guests.png'), 'STREET': os.path.join(MW, 'street.png'),
       'OFFICE': os.path.join(MW, 'office.png'), 'BED': os.path.join(MW, 'bedroom.png'), 'BROOM': os.path.join(MW, 'broom.png'), 'KITCHEN': os.path.join(MW, 'kitchen.png'),
       'FLAT': sheet('flat'), 'DESK': sheet('desk'), 'CAFE': sheet('cafe'), 'SHOWROOM': sheet('showroom'), 'GRAND': sheet('hall-grand'), 'MANDAPAM': sheet('mandapam'), 'TEA': sheet('teastall'), 'BANK': sheet('bank')}
PLACES = {'HOME', 'HALL', 'GUESTS', 'STREET', 'OFFICE', 'BED', 'BROOM', 'KITCHEN', 'FLAT', 'DESK', 'CAFE', 'SHOWROOM', 'GRAND', 'MANDAPAM', 'TEA', 'BANK'}

LOOK = ' 2D flat cartoon storybook drawing with a thick even dark outline, flat cel shading with one or two soft shadow tones, natural proportions, bright neutral white daylight with no orange cast. No text, no letters, no numbers, no logos, no signboards.'
STYLE = ' Same 2D cartoon style as the references: thick even dark outline, flat cel shading, natural proportions, bright neutral white light with no orange cast. Small subtle expressions only. Every person appears exactly once, with exactly two arms, two hands with five fingers, two legs and two feet. No extra people, no transparent or ghost figures, no merged bodies, no text, letters or logos.'
ORD = ['first', 'second', 'third']

def prompt_for(x):
    refs, d = x['refs'], x['d']
    for i, r in enumerate(refs):
        if r in PLACES or r == 'C': continue
        w = WHO[r]
        if r in ('SC', 'BIKE', 'CAR', 'NCAR'): d = d.replace('{%s}' % r, f'the {w.replace("the ", "")} from the {ORD[i]} image', 1)
        else:
            head, _, look = w.partition(' (')
            noun = head.replace('the ', '', 1)
            full = f'the {noun} from the {ORD[i]} image' + (f' ({look}' if look else '')
            d = d.replace('{%s}' % r, full, 1)
    for r, w in WHO.items(): d = d.replace('{%s}' % r, w)
    d = re.sub(r'their (little )?daughter', 'their little daughter (short black bob hair with a purple hairband, purple frock)', d, count=1)
    d = re.sub(r'their son\b', 'their small son (curly black hair, red T-shirt)', d, count=1)
    last = refs[-1]
    if last in PLACES:
        lead = 'Use the last image as the place: keep its walls, furniture, floor and layout. ' if not re.search(r'Close|close|Night|night|memory', x['d']) else 'The last image is the place they are in: show that place behind them with the same colours and furniture. '
    elif last == 'C': lead = 'Draw on the last image, filling the whole frame. '
    else: lead = 'Draw one wide picture with a full detailed background, keeping each person exactly as in the reference images. '
    return lead + d + STYLE

def free_gpu():
    return int(subprocess.check_output(['nvidia-smi', '--query-gpu=memory.free', '--format=csv,noheader,nounits'], text=True).strip())

def run_jobs(jobs, out, tool='refedit', batch=12):
    """draw the jobs that have no picture yet, a small batch per model load; waits for the graphics card"""
    os.makedirs(out, exist_ok=True)
    todo = [j for j in jobs if not glob.glob(os.path.join(out, j['name'] + '-v*.png'))]
    for a in range(0, len(todo), batch):
        part = todo[a:a + batch]
        for attempt in range(4):
            part = [j for j in part if not glob.glob(os.path.join(out, j['name'] + '-v*.png'))]
            if not part: break
            while free_gpu() < 13000: print(time.strftime('%T'), 'waiting for the graphics card', flush=True); time.sleep(60)
            f = os.path.join(out, 'jobs.json'); json.dump({'jobs': part}, open(f, 'w', encoding='utf-8'), indent=1)
            r = subprocess.run(['node', os.path.join(REPO, 'tools', 'local-ai', tool + '.mjs'), f, out])
            if r.returncode: print(time.strftime('%T'), 'batch failed, code', r.returncode, flush=True); time.sleep(120)

def newest(out, name):
    fs = glob.glob(os.path.join(out, name + '-v*.png'))
    return max(fs, key=lambda p: int(p.rsplit('-v', 1)[1][:-4])) if fs else None

def adopt(out, names):
    for n in names:
        src = newest(out, n)
        if src and not os.path.exists(sheet(n)): shutil.copy2(src, sheet(n))

def person(name, desc, seed):
    return {'name': name, 'seed': seed, 'images': [os.path.join(TA, 'characters', 'karthik.png'), CANVAS],
            'prompt': f'The first image shows ONLY the drawing style to copy; do not copy that man. On the second image draw a different person: {desc} Full body from head to shoes, standing, facing the viewer, arms relaxed, a gentle closed-mouth smile, plain cream background, exactly one person.' + LOOK}

def edit(name, src, what, seed):
    return {'name': name, 'seed': seed, 'images': [src, CANVAS], 'prompt': f'{what} Full body from head to shoes, standing, facing the viewer on a plain cream background like the second image, exactly one person, same drawing style as the first image.' + LOOK}

def thing(name, desc, seed):
    return {'name': name, 'seed': seed, 'images': [CANVAS], 'prompt': f'{desc} Side three-quarter view, the whole object, alone on a plain cream background, no people.' + LOOK}

def plate(name, desc, seed):
    return {'name': name, 'seed': seed, 'images': [CANVAS], 'prompt': f'Draw an empty place with NO people at all, filling the whole frame. {desc}' + LOOK}

def cast():
    out = os.path.join(WORK, 'cast'); T = os.path.join(TA, 'characters')
    jobs = [
        person('saravanan', 'an Indian Tamil man aged about 30 with short black hair, a neat black moustache and clean-shaven chin, medium wheatish skin, an olive green shirt with sleeves rolled to the elbows, khaki trousers, a brown belt, a black wrist watch, brown shoes.', 101),
        person('meena', 'an Indian Tamil woman aged about 27 with a round face, black hair in a low bun with a string of white jasmine, a small bindi, small gold earrings, a teal blue saree with a silver border and matching blouse, sandals.', 102),
        person('priya', 'an Indian Tamil woman aged about 26 with shoulder-length straight black hair, small earrings, a lavender pink churidar with a white dupatta, sandals.', 103),
        person('daughter', 'a small Indian Tamil girl aged about 4 with a short black bob haircut, a purple hairband, round cheeks, a purple frock, small sandals.', 104),
        person('k-child', 'a small Indian Tamil boy aged about 4 with curly black hair, a red T-shirt, blue shorts, small sandals.', 105),
        person('athai', 'a plump Indian Tamil woman aged about 55 with round spectacles, grey-streaked black hair in a bun, a red bindi, an orange saree with a green border.', 106),
        edit('mama', os.path.join(T, 'uncle.png'), 'Keep exactly the same big old man from the first image: same face, grey hair, thick black moustache, cream shirt, veshti and gold chain. Draw only him, nobody else.', 107),
        thing('scooter', 'An old Indian geared scooter from the 1990s, faded pale sage green paint, a round headlamp, a long black seat, slightly worn but clean.', 108),
        thing('bike', 'A shiny new red and black Indian sports motorcycle.', 109),
        thing('car-red', 'A shiny brand new dark red compact SUV car.', 110),
        thing('car-silver', 'A modest new silver family hatchback car.', 111),
    ]
    run_jobs(jobs, out)
    adopt(out, [j['name'] for j in jobs])
    shutil.copy2(os.path.join(TA, 'characters', 'karthik.png'), sheet('karthik'))
    young = [edit('saravanan-young', sheet('saravanan'), 'The same man as the first image when he was 22: same face shape and skin, slimmer, fluffier black hair, a thinner moustache, wearing a plain olive green T-shirt, dark trousers and no watch.', 112)]
    run_jobs(young, out); adopt(out, ['saravanan-young'])

def plates():
    out = os.path.join(WORK, 'plates')
    jobs = [
        plate('flat', 'A large expensive Indian apartment living room, wide view: white walls with a wooden accent panel, a very large television on the left wall, a big cream leather L-shaped sofa, a glass coffee table, a modern dining table with chairs at the back right, pendant lights, tall window with city view.', 201),
        plate('desk', 'A modern Indian IT office work area, wide view: a row of desks with laptops with plain blank screens, office chairs, glass partitions, potted plants, large windows.', 202),
        plate('cafe', 'A bright office canteen, wide view: a table with two chairs facing each other in the front, more tables behind, large windows, a water dispenser.', 203),
        plate('showroom', 'A bright motorcycle showroom, wide view: polished floor, glass front wall, round display platforms, spotlights, plain walls without any sign.', 204),
        plate('hall-grand', 'A very grand Indian wedding reception stage, wide view: a huge flower arch backdrop, golden pillars, crystal lamps, rows of covered chairs, red carpet.', 205),
        plate('mandapam', 'A small pretty South Indian wedding hall, wide view: a low stage decorated with marigold garlands and banana plants, a brass lamp, a few rows of chairs, bright windows.', 206),
        plate('teastall', 'A small roadside Tamil tea stall in the morning, wide view: a wooden bench in front, a steel tea boiler, glass jars of biscuits, a tree giving shade, a quiet road.', 207),
        plate('bank', 'The inside of a neat Indian bank, wide view: a long wooden counter with a computer with a blank screen, chairs in front, plain walls without any sign.', 208),
    ]
    run_jobs(jobs, out); adopt(out, [j['name'] for j in jobs])

# ---- number cards: drawn by code so every figure is exact ----
INK, CREAM, GOLD, GREEN, RED = (38, 30, 28), (251, 244, 228), (233, 176, 60), (38, 120, 92), (178, 52, 48)
CARDS = {'n78000': ('₹ 78,000', GREEN), 'n35000': ('₹ 35,000', GREEN), 'n52000': ('₹ 52,000', GREEN), 'n1400000': ('₹ 14,00,000', RED), 'n200000': ('₹ 2,00,000', RED), 'n120000': ('₹ 1,20,000', RED),
         'n600000': ('₹ 6,00,000', RED), 'n400000': ('₹ 4,00,000', GREEN), 'n450000': ('₹ 4,50,000', GREEN), 'n60000': ('₹ 60,000', GREEN), 'n5000': ('₹ 5,000', GREEN),
         'sip3000': ('₹ 3,000', GREEN), 'sip5000': ('₹ 5,000', GREEN), 'sip8000': ('₹ 8,000', GREEN), 'emi-24000': ('₹ 24,000', RED), 'emi-17000': ('₹ 17,000', RED), 'emi-5000': ('₹ 5,000', RED),
         'emi-4000': ('₹ 4,000', RED), 'emi-12000': ('₹ 12,000', RED), 'emi-62000': ('₹ 62,000', RED), 'emi-60': ('5', RED), 'month-1': ('1', INK), 'month-4': ('4', INK),
         **{f'rule{i}': (str(i), INK) for i in range(1, 8)}}

def cards():
    out = os.path.join(PICS, 'cards'); os.makedirs(out, exist_ok=True)
    font = lambda s: ImageFont.truetype('C:/Windows/Fonts/NirmalaB.ttf' if os.path.exists('C:/Windows/Fonts/NirmalaB.ttf') else 'C:/Windows/Fonts/Nirmala.ttc', s)
    for name, (label, col) in CARDS.items():
        W, H = 2688, 1536; im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im)
        d.rounded_rectangle([90, 90, W - 90, H - 90], 90, outline=INK, width=18)
        if name.startswith('rule'):
            d.ellipse([W / 2 - 430, H / 2 - 430, W / 2 + 430, H / 2 + 430], fill=GOLD, outline=INK, width=22)
            d.text((W / 2, H / 2), label, font=font(560), fill=INK, anchor='mm')
            for i in range(7): d.ellipse([W / 2 - 390 + i * 130 - 26, H - 260, W / 2 - 390 + i * 130 + 26, H - 208], fill=GREEN if i < int(label) else (214, 204, 184), outline=INK, width=8)
        elif name.startswith(('month', 'emi-60')):
            x0, y0, x1, y1 = W / 2 - 480, 300, W / 2 + 480, 1240
            d.rounded_rectangle([x0, y0, x1, y1], 70, fill=(255, 255, 255), outline=INK, width=20)
            d.rounded_rectangle([x0, y0, x1, y0 + 230], 70, fill=RED, outline=INK, width=20)
            for x in (x0 + 230, x1 - 230): d.rounded_rectangle([x - 36, y0 - 80, x + 36, y0 + 90], 30, fill=INK)
            d.text((W / 2, (y0 + 230 + y1) / 2), label, font=font(520), fill=col, anchor='mm')
            if name == 'emi-60':                                   # five years of monthly payments: five small coins
                for i in range(5): d.ellipse([W / 2 - 340 + i * 170 - 60, 1300, W / 2 - 340 + i * 170 + 60, 1420], fill=GOLD, outline=INK, width=12)
        else:
            size = 520
            while font(size).getlength(label) > W - 520: size -= 20
            d.text((W / 2, H / 2 - 60), label, font=font(size), fill=col, anchor='mm')
            d.rounded_rectangle([W / 2 - 620, H / 2 + 290, W / 2 + 620, H / 2 + 320], 14, fill=GOLD)
        im.resize((1344, 768), Image.LANCZOS).save(os.path.join(out, name + '.png'))
    print(len(CARDS), 'cards')

def shot_jobs(n):
    jobs = []
    for i, x in enumerate(PLAN[n]):
        if 'id' not in x: continue
        imgs = [REF[r] for r in x['refs']]
        missing = [f for f in imgs if not os.path.exists(f)]
        assert not missing, f'scene {n} {x["id"]}: missing reference {missing}'
        jobs.append({'name': x['id'], 'seed': n * 1000 + i, 'images': imgs, 'prompt': prompt_for(x)})
    return jobs

def shots(scenes):
    for n in scenes:
        print(time.strftime('%T'), 'scene', n, flush=True)
        run_jobs(shot_jobs(n), os.path.join(PICS, f'scene-{n:02d}', 'work'))
        sheets([n])
    print('PICTURES DONE', flush=True)

def picture_of(n, x):
    """the file a plan entry shows, or None if not drawn yet"""
    if x.get('card'): return os.path.join(PICS, 'cards', x['card'] + '.png')
    if x.get('of'):
        m, name = x['of'].split('/'); m = int(m)
        return picture_of(m, next(y for y in PLAN[m] if y.get('id') == name or y.get('card') == name))
    return newest(os.path.join(PICS, f'scene-{n:02d}', 'work'), x['id'])

def sheets(scenes):
    out = os.path.join(SD, 'work', 'contact'); os.makedirs(out, exist_ok=True)
    font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 26)
    for n in scenes:
        items = PLAN[n]; cols = 4; W, H = 448, 256
        for page in range((len(items) + 15) // 16):
            part = items[page * 16:(page + 1) * 16]
            im = Image.new('RGB', (cols * W, ((len(part) + cols - 1) // cols) * H), (0, 0, 0)); d = ImageDraw.Draw(im)
            for i, x in enumerate(part):
                f = picture_of(n, x); px, py = (i % cols) * W, (i // cols) * H
                if f and os.path.exists(f): im.paste(Image.open(f).convert('RGB').resize((W - 4, H - 4)), (px, py))
                label = f'{page * 16 + i + 1} {x.get("id") or x.get("card") or x.get("of")}'
                d.rectangle([px, py, px + d.textlength(label, font=font) + 12, py + 32], fill=(0, 0, 0)); d.text((px + 6, py + 2), label, font=font, fill=(255, 255, 255))
            im.save(os.path.join(out, f'scene-{n:02d}-{page + 1}.jpg'), quality=85)

bare = lambda t: re.sub(r'[^\u0B80-\u0BFF0-9]', '', t).replace('\u0B83', '')   # the F-dot of loanwords is ignored when matching anchors

def check():
    takes = json.load(open(os.path.join(SD, 'script', 'v2', 'takes.json'), encoding='utf-8'))
    bad = []
    for n, items in PLAN.items():
        spoken = [bare(w) for l in takes[str(n)] for w in l['text'].split() if bare(w)]
        at = 0; ids = set()
        for x in items:
            if x.get('id'):
                if x['id'] in ids: bad.append(f'{n}: id used twice {x["id"]}')
                ids.add(x['id'])
                for r in x['refs']:
                    if r not in REF: bad.append(f'{n}/{x["id"]}: unknown ref {r}')
                for t in re.findall(r'\{(\w+)\}', x['d']):
                    if t not in WHO: bad.append(f'{n}/{x["id"]}: unknown token {t}')
            if x.get('card') and x['card'] not in CARDS: bad.append(f'{n}: unknown card {x["card"]}')
            if x.get('of'):
                m, name = x['of'].split('/')
                if not any(name in (y.get('id'), y.get('card')) for y in PLAN[int(m)]): bad.append(f'{n}: reuse of missing {x["of"]}')
            want = [bare(t) for t in x['at'].split() if bare(t)]
            if not want: continue
            hit = next((i for i in range(at, len(spoken) - len(want) + 1) if all(spoken[i + k].startswith(t) for k, t in enumerate(want))), None)
            if hit is None: bad.append(f'{n}: words not found after the previous picture: {x["at"]}')
            else: at = hit + 1
    total = sum(1 for v in PLAN.values() for x in v if x.get('id'))
    print('\n'.join(bad) or 'plan is consistent', f'\n{total} drawings, {sum(len(v) for v in PLAN.values())} picture changes')
    return not bad

def export():
    root = os.path.join(SD, 'review', 'drawings')
    for n, items in PLAN.items():
        d = os.path.join(root, f'Scene {n:02d}'); os.makedirs(d, exist_ok=True)
        for old in glob.glob(os.path.join(d, '*.png')): os.remove(old)      # copies only; the originals stay in pictures/
        direction = []
        for i, x in enumerate(items):
            f = picture_of(n, x)
            if not f or not os.path.exists(f): print('missing', n, x); continue
            name = x.get('id') or x.get('card') or x['of'].split('/')[1]
            shutil.copy2(f, os.path.join(d, f'{i + 1:02d} {name}.png'))
            direction.append({'file': os.path.relpath(f, os.path.join(PICS, f'scene-{n:02d}')).replace('\\', '/'), **({'at': x['at']} if x['at'] else {}), 'camera': x['cam']})
        os.makedirs(os.path.join(PICS, f'scene-{n:02d}'), exist_ok=True)
        json.dump({'tail': 1.4, 'pictures': direction}, open(os.path.join(PICS, f'scene-{n:02d}', 'direction.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    cd = os.path.join(root, '0 Characters and places'); os.makedirs(cd, exist_ok=True)
    for f in glob.glob(os.path.join(HERE, '*.png')):
        if not f.endswith('canvas.png'): shutil.copy2(f, cd)
    print('exported to', root)

if __name__ == '__main__':
    cmd, nums = sys.argv[1], [int(a) for a in sys.argv[2:]] or sorted(PLAN)
    {'check': check, 'cast': cast, 'plates': plates, 'cards': cards, 'export': export}.get(cmd, lambda: None)() if cmd not in ('shots', 'sheets') else {'shots': shots, 'sheets': sheets}[cmd](nums)
