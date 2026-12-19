# Generates the ep 63 outfit functions into outfit63.py from the ep 60 functions (colour, motif and garment changes). Run once: python gen63.py
import re, pathlib
p = pathlib.Path(__file__).parent / 'outfit63.py'
src = p.read_text(encoding='utf-8')
if '# ---- ep 63 outfits' in src: raise SystemExit('already generated')
def fn(name, end_markers):
    i = src.index(f'def {name}():')
    j = min(src.index(m, i + 10) for m in end_markers if m in src[i + 10:])
    return src[i:j]
def rep(t, a, b, count=1):
    assert t.count(a) >= 1, 'missing: ' + a[:70]
    return t.replace(a, b) if count == 0 else t.replace(a, b, count)

# ------------------------------------------------------------ TEO63
t = fn('outfit_teo', ['# ================================================================ AMA'])
t = t.replace('def outfit_teo():', 'def outfit_teo63(hat=None):')
t = rep(t, "yellow, stripe, cream = '#f9dc7a', '#f0a23a', '#fbf3df'", "yellow, stripe, cream = '#e4d3ad', '#cbb98d', '#fbf3df'    # oatmeal knit, darker oatmeal rib")
t = rep(t, "green, lgreen, thread = '#3f9e4a', '#57b85c', '#fbf3df'", "green, lgreen, thread = '#23878c', '#3aa3a6', '#fbf3df'    # teal cord")
t = rep(t, "    P.put(P.cov(np.abs((P.T - hip_y) % per - per / 2) - 0.010), stripe)\n    P.cotton(0.0052, 0.0004)\n    for a_ in (1.6, -1.6)", "    P.knit(TAU * j.ref_r / 64, 0.0105, 0.0012)\n    for a_ in (1.6, -1.6)")
# cookie pocket -> black sheep motif
a = t.index('    def cookie(Q, S, T):'); b = t.index("    patch('bibpocket'")
t = t[:a] + '''    def cookie(Q, S, T):
        Q.cord(0.0085)
        ink, wool = '#2b2c33', '#3a3b44'
        Q.disc(0.0, -0.004 * H, 0.023 * H, 0.0165 * H, ink, 0.0016)                       # the black sheep: woolly body
        for dx, dy in ((-0.010, 0.008), (0.0, 0.011), (0.010, 0.008), (-0.014, -0.001), (0.014, -0.001)): Q.disc(dx * H, dy * H, 0.0075 * H, 0.0075 * H, wool, 0.0018)
        Q.disc(-0.026 * H, 0.0, 0.0085 * H, 0.0095 * H, '#4a4b55', 0.0017)               # head
        Q.disc(-0.0285 * H, 0.0015 * H, 0.0018 * H, 0.0018 * H, '#fbf3df', 0.0020)       # eye
        for dx in (-0.010, 0.010): Q.disc(dx * H, -0.0215 * H, 0.0033 * H, 0.0075 * H, ink, 0.0016)   # legs
        Q.stitches(np.abs(T - 0.030 * H), S, thread)
''' + t[b:]
t = rep(t, "patch('bibpocket', bib, 0.0, pk_y - 0.010 * H, 0.105 * H, 0.082 * H, cookie, lgreen, lift=0.005, shape='pocket', edge=thread, res=256)",
           "patch('bibpocket', bib, 0.0, pk_y - 0.010 * H, 0.105 * H, 0.082 * H, cookie, lgreen, lift=0.005, shape='pocket', edge=thread, res=384)")
t = rep(t, "'#ffd23f', '#8a5a34', holes=2, weights=body_w)", "'#f4ead2', '#8a7a5a', holes=2, weights=body_w)")
# sleeves: knit, no stripes
a = t.index('    for side in SIDES:\n        def tex(Q, hemT):'); b = t.index('    strip_under60(bare_legs=True); hands()')
t = t[:a] + '''    for side in SIDES:
        def tex(Q, hemT):
            hd = Q.T - hemT
            cuff = Q.cov(hd - 0.022 * H)
            Q.put(1 - cuff, stripe); Q.knit(TAU * Q.r_ref / 24, 0.0100, 0.0012, mask=cuff); Q.rib(TAU * Q.r_ref / 22, mask=1 - cuff)
            Q.stitches(hd - 0.010 * H, Q.S, '#b8a67a')
        short_sleeve60(side, yellow, tex, f=0.74, end_k=1.12)
''' + t[b:]
t = rep(t, "shoe60('#f5871f', sole_c='#fbf3df', lace='#fbf3df', rim='#fbf3df', toe='#fbf3df', stripe='#fbf3df')",
           "shoe60('#f7f5ef', sole_c='#fbfaf4', lace='#23878c', rim='#23878c', toe='#ffffff', stripe='#23878c')")
t = rep(t, "    for i in range(n):\n        q = 1 - 1.75", "    hat_t = [(0.0, 0.66), (0.62, 0.58), (1.30, 0.34), (2.0, 0.14), (math.pi, 0.02)]\n    for i in range(n):\n        q = 1 - 1.75")
t = rep(t, "if q < interp_lin(under, a) + 0.02: continue", "if q < interp_lin(under, a) + 0.02 or (hat and q > interp_lin(hat_t, a) - 0.02): continue")
t = t.rstrip('\n') + "\n    if hat: hat57(HATC[hat], hat_t, P=1.14, pom=HATP[hat], brim=0.16, brim_col=HATB[hat])\n"
teo = t

# ------------------------------------------------------------ AMA63
t = fn('outfit_ama', ['# ================================================================ NICO'])
t = t.replace('def outfit_ama():', 'def outfit_ama63(hat=None):')
t = rep(t, "teal, dark, lilac, thread, white, coral = '#13908c', '#0d6f6d', '#b893e6', '#f4ead2', '#fbf7ee', '#f2867c'",
           "teal, dark, lilac, thread, white, coral = '#f08f94', '#d46f78', '#fbf7ee', '#f4ead2', '#fbf7ee', '#f2867c'   # teal -> coral-pink pinafore, lilac -> white tee\n    mint = '#8fd6bd'")
t = rep(t, "P.cross(DIAMOND5, 0.0, 0.052 * H, 0.0042 * H, white, rep=rep)", "P.cross(DIAMOND5, 0.0, 0.052 * H, 0.0042 * H, mint, rep=rep)")
t = rep(t, "Q.disc(0.0, -0.006 * H, 0.0030 * H, 0.0030 * H, '#ffd23f', 0.0014)", "Q.disc(0.0, -0.006 * H, 0.0030 * H, 0.0030 * H, mint, 0.0014)")
t = rep(t, "short_sleeve60(side, teal, tex, f=0.72, end_k=1.10)", "short_sleeve60(side, white, tex, f=0.72, end_k=1.30, k=1.08)")
t = rep(t, "Q.put(Q.cov(hd - 0.022 * H), lilac); Q.stitches(hd - 0.010 * H, Q.S, thread)", "Q.stitches(hd - 0.010 * H, Q.S, '#e6dcc4'); Q.stitches(hd - 0.020 * H, Q.S, '#e6dcc4')")
t = rep(t, "        leg57(side, lilac, tt, hip_y - 0.02 * H, radii_k=(1.18, 1.03, 0.92))", "        leg57(side, mint, tt, knee_y + 0.05 * H, radii_k=(1.06, 1.02, 0.94), res=(256, 384))   # mint knee socks")
t = rep(t, "    shoe60(coral, sole_c='#fbf3df', lace='#fbf3df', rim='#fbf3df', toe='#fbf3df', stripe='#fbf3df')", "    sandals60('#fbf7ee', '#fbf7ee', sole_c='#fbf7ee')")
t = rep(t, "bow = hmat('bowAm', '#ffd23f', 0.5)", "bow = hmat('bowAm', mint, 0.5)")
t = t.rstrip('\n') + "\n    if hat: hat57(HATC[hat], [(0.0, 0.74), (0.62, 0.64), (1.30, 0.30), (2.0, 0.06), (math.pi, -0.10)], P=1.155, pom=HATP[hat], brim=0.15, brim_col=HATB[hat])\n"
ama = t

# ------------------------------------------------------------ NICO63
t = fn('outfit_nico', ['def outfit_granny'])
t = t.replace('def outfit_nico():', 'def outfit_nico63(hat=None):')
t = rep(t, "sky, sky2, navy, navy2, thread = '#5db4ee', '#8ccaf4', '#2c3f78', '#3b5294', '#eaf6ff'", "sky, sky2, navy, navy2, thread = '#b49be0', '#cdbbef', '#2c3f78', '#3b5294', '#f1ecfb'   # sky -> lilac tee")
a = t.index("    P.put(P.cov(np.abs(P.S) - 0.0185 * H), sky2)"); b = t.index("    for a_ in (1.55, -1.55, math.pi): P.seam")
t = t[:a] + t[b:]
a = t.index("    def pocket(Q, S, T):"); b = t.index("    g.mesh(m, neck=NECK_R, thick=0.0050)")
t = t[:a] + t[b:]
a = t.index("    # camp collar with two soft points"); b = t.index("    for side in SIDES:\n        def tex(Q, hemT):")
t = t[:a] + '''    nb = Loft('crew', NT + 0.006 * H, NT - 0.022 * H, [(NT, NECK_R, NECK_R), (NT - 0.03 * H, NECK_R, NECK_R)], over=[g], lift=0.0048, na=72, top_fn=neck_fn(NT + 0.006 * H), hem_fn=lambda a: NT - 0.020 * H - 0.009 * H * np.cos(a), rows=5, dil=1)
    Q = nb.paint(512, 64, sky2); Q.rib(TAU * nb.ref_r / 54, 0.0016)
    nb.mesh(Q.save(NAME + 'crew', 0.95), neck=NECK_R, facing=0.006, thick=0.003)
''' + t[b:]
t = rep(t, "shoe60('#f7f5ef', sole_c='#fbfaf4', lace='#ffffff', rim='#e6edf7', toe='#ffffff', stripe='#2c3f78')", "shoe60('#fbfaf6', sole_c='#fbfaf4', lace='#ffffff', rim='#e6edf7', toe='#ffffff', stripe='#fbfaf4')")
t = rep(t, "    for k, (a0, q0, qe, bend) in enumerate(", "    if not hat:\n      for k, (a0, q0, qe, bend) in enumerate(")
t = rep(t, "        lock(f'sweep{k}'", "          lock(f'sweep{k}'")
t = t.rstrip('\n') + "\n    if hat: hat57(HATC[hat], [(0.0, 0.73), (0.62, 0.66), (1.30, 0.36), (2.0, 0.10), (math.pi, -0.04)], P=1.155, pom=HATP[hat], brim=0.15, brim_col=HATB[hat])\n"
nico = t

# ------------------------------------------------------------ GRANNY63
t = fn('outfit_granny', ['def outfit_bea'])
t = t.replace('def outfit_granny():', 'def outfit_granny63():')
t = rep(t, "cream, pink, gold, blue = '#fbf1dc', '#e8788c', '#f5c542', '#7ab0e4'", "cream, pink, gold, blue = '#f6efdc', '#e8788c', '#f5c542', '#7ab0e4'\n    sage, sage2 = '#a9bea0', '#8da587'\n    red, green = '#7d5ca8', '#6f9a6d'     # embroidery: lavender and sage, no red")
t = rep(t, "lav, lrib, plum, white, red, green, thread = '#b9a0e0', '#9c80cc', '#7d4f78', '#fbfaf5', '#d8323c', '#3f9e4a', '#f4ead2'", "lav, lrib, plum, white, red, green, thread = '#b9a0e0', '#9c80cc', '#7d4f78', '#fbf6e8', '#7d5ca8', '#6f9a6d', '#f4ead2'")
t = rep(t, "P = skirt.paint(1024, 1024, cream); P.cotton(0.0050, 0.0003)\n    floral(P, (pink, gold, blue), 0.062 * H, 0.052 * H, 0.0155 * H, seed=1.3)",
           "P = skirt.paint(1024, 1024, sage); P.cotton(0.0058, 0.0004)       # sage linen")
t = rep(t, "P.put(P.cov(np.abs(hh - 0.040 * H) - 0.0060 * H), '#e8c8d0')", "P.put(P.cov(np.abs(hh - 0.040 * H) - 0.0060 * H), sage2)")
t = rep(t, "P = blouse.paint(512, 512, cream); P.cotton(0.0050, 0.0003)\n    floral(P, (pink, gold, blue), 0.062 * H, 0.052 * H, 0.0155 * H, seed=1.3)", "P = blouse.paint(512, 512, cream); P.cotton(0.0050, 0.0003)")
# sheep garland on the apron
t = rep(t, "P.cross(HEART7 if i % 2 == 0 else STAR7, a_ * R, 0.075 * H + 0.006 * H * math.sin(i * 1.7), 0.0047 * H, red if i % 2 == 0 else green)", "P.cross(SHEEP7 if i % 2 == 0 else STAR7, a_ * R, 0.075 * H + 0.006 * H * math.sin(i * 1.7), 0.0047 * H, '#33343c' if i % 2 == 0 else green)")
a = t.index("    for dx, dy, rr in ((-0.40, 0.55, 0.030)"); b = t.index("    for x_ in (-0.36, 0.36): P.vline")
t = t[:a] + t[b:]
t = rep(t, "Q.cross(HEART7, 0.0, -0.008 * H, 0.0062 * H, red)", "Q.cross(SHEEP7, 0.0, -0.008 * H, 0.0062 * H, '#33343c')")
a = t.index("    # wooden spoon peeking out of the pocket"); b = t.index("    apron.mesh(apron_m")
t = t[:a] + t[b:]
t = rep(t, "P.cross(HEART7, 0.0, y_bt - 0.050 * H, 0.0052 * H, red)", "P.cross(SHEEP7, 0.0, y_bt - 0.050 * H, 0.0052 * H, '#33343c')")
t = rep(t, "shoe60('#7d4f78', sole_c='#d9c3e6', kind='leather', rim='#d9c3e6', stripe='#d9c3e6', high=ankle_y / H + 0.022)", "shoe60('#8a6f98', sole_c='#e8dcc8', kind='leather', rim='#e8dcc8', stripe='#e8dcc8', high=ankle_y / H + 0.022)   # felt slippers")
t = t.rstrip('\n') + "\n    v2_glasses(hmat('glassesGr', '#8a6f98', 0.3))\n"
granny = t

new = '''
# ---- ep 63 outfits (generated from the ep 60 functions by gen63.py; edit the generated text only for fixes)
HATC = {'red': '#d8323c', 'blue': '#2f6fd0', 'yellow': '#f6c21c'}
HATP = {'red': '#e8454d', 'blue': '#4a85e0', 'yellow': '#ffd23f'}
HATB = {'red': '#b32630', 'blue': '#2457ad', 'yellow': '#d9a40f'}
SHEEP7 = ['.##.##.', '#######', '#######', '#######', '.#####.', '.#...#.', '.#...#.']
''' + teo + '\n' + ama + '\n' + nico + '\n' + granny + '''
{'teo63': lambda: outfit_teo63(), 'teo63_hat': lambda: outfit_teo63(SPEC['hat']), 'ama63': lambda: outfit_ama63(), 'ama63_hat': lambda: outfit_ama63(SPEC['hat']),
 'nico63': lambda: outfit_nico63(), 'nico63_hat': lambda: outfit_nico63(SPEC['hat']), 'granny63': outfit_granny63}[NAME]()
'''
# the old one-line dispatch is removed; the new dispatch goes before merge_small()
old = re.search(r"\{'pip': outfit_pip.*\}\[NAME\]\(\)\n", src).group(0)
src = src.replace(old, '# ---- ep 63 outfits\n' + new + '\n')
p.write_text(src, encoding='utf-8')
print('ok')
