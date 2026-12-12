# Per-person look tables for build_person_v2.py (fabric recipes, sole colours, hair, accessories).
LOOKS = {
 'auntie': dict(top=dict(kind='knit', size=0.11, nstr=0.45, cols=9, rows=10, chunky=0.75),
                bottom=dict(kind='cord', size=0.10, nstr=0.9, ridges=5), sole='#efe8d8', lace='#ffffff', skinLift=1.12,
                lashes=True, hoops=True, trimKind='rib', trimHex='#e57fa0', trimKw=dict(ribs=10), thread='#e9c3d6', blush=0.7, hairLift=1.25,
                laces=True),
 'teddy':  dict(top=dict(kind='knit', size=0.085, nstr=0.5, cols=7, rows=8, chunky=1.0),
                bottom=dict(kind='denim', size=0.08, nstr=0.8), sole='#f1e8d4', lace='#f6f0e2', skinLift=1.0, freckles='#d08a62',
                hairLift=1.05, hairTone=(1.0, 0.93, 0.84), blush=0.6, trimKind='rib', trimKw=dict(ribs=9), thread='#f1e6c8'),
 'pia':    dict(top=dict(kind='knit', size=0.075, nstr=0.5, cols=9, rows=10, chunky=0.8),
                bottom=dict(kind='knit', size=0.075, nstr=0.5, cols=9, rows=10, chunky=0.8), sole='#d9cdb8', lace='#ffffff', skinLift=1.10,
                lashes=True, studs=True, tights='#f4efe6', strap='#e0353f', trimKind='pile', blush=0.8, hairLift=1.3, laces=False),
 'bo':     dict(top=dict(kind='knit', size=0.07, nstr=0.5, cols=6, rows=7, chunky=1.05),
                bottom=dict(kind='denim', size=0.07, nstr=0.8), sole='#f4ecda', lace='#f7f1e4', skinLift=1.0, hairLift=1.0,
                blush=0.7, trimKind='rib', trimKw=dict(ribs=8), thread='#f3e7c0'),
 'noor':   dict(top=dict(kind='twill', size=0.07, nstr=0.8),
                bottom=dict(kind='cord', size=0.07, nstr=0.9, ridges=5), sole='#e8dcc4', lace='#f1e7d0', skinLift=1.11,
                lashes=True, studs=True, bootcuff='#f7f4ee', trimKind='pile', blush=0.7, hairLift=1.3, thread='#f3dd9a'),
}
