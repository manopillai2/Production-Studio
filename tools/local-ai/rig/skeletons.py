# Joint positions in the PLOT space of rig/plot.py: mesh centred on x and y, feet at z=0, all as FRACTIONS of the model height.
# Front of the character is -y, up is +z, the character's LEFT is +x. Names follow Mixamo/Meshy so the studio engine recognises the rig
# (client/src/engine/MoveMaker.js ALIASES). Each bone: (name, parent, head, tail).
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

# ---- 7 Dec 2026: the standing cartoon boy and dog (user's pictures) ----
def legs_and_arms(side, sx):
    return [
        (side + 'Shoulder', 'Spine02', (0.0, -0.035, 0.55), (sx * 0.075, -0.035, 0.535)),
        (side + 'Arm', side + 'Shoulder', (sx * 0.075, -0.035, 0.535), (sx * 0.115, -0.035, 0.43)),
        (side + 'ForeArm', side + 'Arm', (sx * 0.115, -0.035, 0.43), (sx * 0.125, -0.045, 0.33)),
        (side + 'Hand', side + 'ForeArm', (sx * 0.125, -0.045, 0.33), (sx * 0.125, -0.05, 0.26)),
        (side + 'UpLeg', 'Hips', (sx * 0.045, -0.035, 0.29), (sx * 0.055, -0.035, 0.17)),
        (side + 'Leg', side + 'UpLeg', (sx * 0.055, -0.035, 0.17), (sx * 0.065, -0.025, 0.05)),
        (side + 'Foot', side + 'Leg', (sx * 0.065, -0.025, 0.05), (sx * 0.08, -0.07, 0.018)),
        (side + 'ToeBase', side + 'Foot', (sx * 0.08, -0.07, 0.018), (sx * 0.095, -0.11, 0.008)),
    ]

TOONBOY = dict(
    height_m=1.15, kind='biped', walk=(22, 0.012, 14), run=(32, 0.028, 24),
    rigid=[('Head', lambda x, y, z: z > 0.618)],          # big cartoon head: it must not follow the shoulders
    bones=[
        ('Hips', None, (0.0, -0.035, 0.29), (0.0, -0.035, 0.36)),
        ('Spine', 'Hips', (0.0, -0.035, 0.36), (0.0, -0.035, 0.43)),
        ('Spine01', 'Spine', (0.0, -0.035, 0.43), (0.0, -0.035, 0.50)),
        ('Spine02', 'Spine01', (0.0, -0.035, 0.50), (0.0, -0.03, 0.57)),
        ('neck', 'Spine02', (0.0, -0.03, 0.57), (0.0, -0.025, 0.63)),
        ('Head', 'neck', (0.0, -0.025, 0.63), (0.0, -0.025, 0.95)),
    ] + legs_and_arms('Left', 1) + legs_and_arms('Right', -1))

def dog_legs(sx, side):
    return [
        ('FrontLeg' + side + '01', 'Chest', (sx * 0.11, -0.23, 0.45), (sx * 0.11, -0.20, 0.23)),
        ('FrontLeg' + side + '02', 'FrontLeg' + side + '01', (sx * 0.11, -0.20, 0.23), (sx * 0.11, -0.27, 0.04)),
        ('RearUpr' + side, 'Hips', (sx * 0.11, 0.27, 0.46), (sx * 0.11, 0.34, 0.20)),
        ('RearLwr' + side, 'RearUpr' + side, (sx * 0.11, 0.34, 0.20), (sx * 0.11, 0.27, 0.04)),
    ]

TOONDOG = dict(
    height_m=0.55, kind='quadruped', yaw_deg=90, tail_weighted=True, walk=(18, 0.012), run=(30, 0.032),
    rigid=[('Head', lambda x, y, z: z > 0.66 and y < -0.2)],
    bones=[
        ('Hips', None, (0.0, 0.30, 0.48), (0.0, 0.17, 0.46)),
        ('Spine', 'Hips', (0.0, 0.17, 0.46), (0.0, 0.03, 0.45)),
        ('Spine01', 'Spine', (0.0, 0.03, 0.45), (0.0, -0.12, 0.46)),
        ('Chest', 'Spine01', (0.0, -0.12, 0.46), (0.0, -0.28, 0.52)),
        ('neck', 'Chest', (0.0, -0.28, 0.52), (0.0, -0.37, 0.68)),
        ('Head', 'neck', (0.0, -0.37, 0.68), (0.0, -0.58, 0.74)),
        ('Tail01', 'Hips', (0.0, 0.36, 0.52), (0.0, 0.45, 0.59)),
        ('Tail02', 'Tail01', (0.0, 0.45, 0.59), (0.0, 0.54, 0.67)),
        ('Tail03', 'Tail02', (0.0, 0.54, 0.67), (0.0, 0.62, 0.76)),
    ] + dog_legs(1, 'L') + dog_legs(-1, 'R'))

SKELETONS = {'boy': BOY, 'dog': DOG, 'toonboy': TOONBOY, 'toondog': TOONDOG}
