# Joint positions in the PLOT space of rig/plot.py: mesh centred on x and y, feet at z=0, all as FRACTIONS of the model height.
# Front of the character is -y, up is +z, the character's LEFT is +x. Names follow Mixamo/Meshy so the studio engine recognises the rig
# (client/src/engine/MoveMaker.js ALIASES). Each bone: (name, parent, head, tail).
def mirror(name, parent, head, tail, sx):
    return (name, parent, head, tail)

BOY = dict(
    height_m=1.15, kind='biped',
    bones=[
        ('Hips', None, (-0.05, 0.06, 0.47), (-0.05, 0.06, 0.53)),
        ('Spine', 'Hips', (-0.05, 0.06, 0.53), (-0.06, 0.05, 0.61)),
        ('Spine01', 'Spine', (-0.06, 0.05, 0.61), (-0.07, 0.04, 0.69)),
        ('Spine02', 'Spine01', (-0.07, 0.04, 0.69), (-0.08, 0.03, 0.76)),
        ('neck', 'Spine02', (-0.08, 0.03, 0.76), (-0.10, 0.02, 0.81)),
        ('Head', 'neck', (-0.10, 0.02, 0.81), (-0.11, 0.015, 0.99)),
        # character LEFT (+x)
        ('LeftShoulder', 'Spine02', (-0.08, 0.03, 0.74), (0.03, 0.04, 0.735)),
        ('LeftArm', 'LeftShoulder', (0.03, 0.04, 0.735), (0.10, 0.02, 0.62)),
        ('LeftForeArm', 'LeftArm', (0.10, 0.02, 0.62), (0.15, -0.12, 0.575)),
        ('LeftHand', 'LeftForeArm', (0.15, -0.12, 0.575), (0.18, -0.20, 0.56)),
        ('LeftUpLeg', 'Hips', (0.00, 0.06, 0.49), (0.035, 0.03, 0.27)),
        ('LeftLeg', 'LeftUpLeg', (0.035, 0.03, 0.27), (0.04, 0.02, 0.06)),
        ('LeftFoot', 'LeftLeg', (0.04, 0.02, 0.06), (0.04, -0.06, 0.015)),
        ('LeftToeBase', 'LeftFoot', (0.04, -0.06, 0.015), (0.04, -0.11, 0.005)),
        # character RIGHT (-x)
        ('RightShoulder', 'Spine02', (-0.08, 0.03, 0.74), (-0.19, 0.04, 0.73)),
        ('RightArm', 'RightShoulder', (-0.19, 0.04, 0.73), (-0.20, 0.01, 0.625)),
        ('RightForeArm', 'RightArm', (-0.20, 0.01, 0.625), (-0.16, -0.14, 0.62)),
        ('RightHand', 'RightForeArm', (-0.16, -0.14, 0.62), (-0.14, -0.21, 0.61)),
        ('RightUpLeg', 'Hips', (-0.10, 0.06, 0.49), (-0.12, 0.09, 0.26)),
        ('RightLeg', 'RightUpLeg', (-0.12, 0.09, 0.26), (-0.14, 0.17, 0.11)),
        ('RightFoot', 'RightLeg', (-0.14, 0.17, 0.11), (-0.15, 0.22, 0.05)),
        ('RightToeBase', 'RightFoot', (-0.15, 0.22, 0.05), (-0.15, 0.26, 0.03)),
    ])

DOG = dict(
    height_m=0.42, kind='quadruped',
    bones=[
        ('Hips', None, (-0.08, 0.33, 0.50), (-0.08, 0.22, 0.52)),
        ('Spine', 'Hips', (-0.08, 0.22, 0.52), (-0.08, 0.04, 0.55)),
        ('Spine01', 'Spine', (-0.08, 0.04, 0.55), (-0.08, -0.12, 0.58)),
        ('Chest', 'Spine01', (-0.08, -0.12, 0.58), (-0.08, -0.24, 0.64)),
        ('neck', 'Chest', (-0.08, -0.24, 0.64), (-0.08, -0.27, 0.76)),
        ('Head', 'neck', (-0.08, -0.27, 0.76), (-0.08, -0.55, 0.88)),
        # front legs: left (+x) hangs straight, right (-x) reaches forward (as in the mesh)
        ('FrontLegL01', 'Chest', (0.03, -0.30, 0.50), (0.03, -0.30, 0.27)),
        ('FrontLegL02', 'FrontLegL01', (0.03, -0.30, 0.27), (0.03, -0.30, 0.03)),
        ('FrontLegR01', 'Chest', (-0.20, -0.28, 0.50), (-0.20, -0.42, 0.32)),
        ('FrontLegR02', 'FrontLegR01', (-0.20, -0.42, 0.32), (-0.20, -0.54, 0.14)),
        # rear legs
        ('RearUprL', 'Hips', (0.03, 0.34, 0.48), (0.03, 0.44, 0.27)),
        ('RearLwrL', 'RearUprL', (0.03, 0.44, 0.27), (0.03, 0.50, 0.04)),
        ('RearUprR', 'Hips', (-0.20, 0.34, 0.48), (-0.20, 0.44, 0.27)),
        ('RearLwrR', 'RearUprR', (-0.20, 0.44, 0.27), (-0.20, 0.50, 0.04)),
        # tail bones carry NO mesh weights (the model has no visible tail); they exist so the engine's tail-wag action can run
        ('Tail01', 'Hips', (-0.08, 0.52, 0.54), (-0.08, 0.60, 0.58)),
        ('Tail02', 'Tail01', (-0.08, 0.60, 0.58), (-0.08, 0.67, 0.61)),
        ('Tail03', 'Tail02', (-0.08, 0.67, 0.61), (-0.08, 0.73, 0.62)),
    ])
