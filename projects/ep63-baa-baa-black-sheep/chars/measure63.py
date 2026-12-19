# Measures every ep 63 cast GLB (rest pose, metres, y up in glTF = z up in Blender here). blender -b --python measure63.py -- <cast dir> <out.json>
import bpy, sys, os, json, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; SRC, OUT = a[0], a[1]
HUM = ['teo63', 'teo63_hat', 'ama63', 'ama63_hat', 'nico63', 'nico63_hat', 'granny63']
ANI = ['sheep63', 'sheep63_white', 'bunny63', 'teddy63']
PRO = ['hat63_red', 'hat63_blue', 'hat63_yellow', 'hat63_yellow_teddy', 'hat63_yellow_sheep', 'hat63_yellow_bunny', 'hatrail63', 'blanket63']
res = {}
def r3(v): return [round(x, 3) for x in v]
for name in HUM + ANI + PRO:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, name + '.glb'))
    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and not o.name.startswith('Icosphere')]
    rigs = [o for o in bpy.data.objects if o.type == 'ARMATURE']
    bpy.context.view_layer.update()
    allv = [o.matrix_world @ v.co for o in meshes for v in o.data.vertices]
    r = {'height': round(max(v.z for v in allv), 3), 'length_y': r3([min(v.y for v in allv), max(v.y for v in allv)]), 'width_x': round(max(abs(v.x) for v in allv), 3), 'min_y_ground': round(min(v.z for v in allv), 4),
         'triangles': sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes), 'meshes': len(meshes)}
    if rigs:
        rig = rigs[0]; B = {b.name: b for b in rig.data.bones}
        J = lambda n: rig.matrix_world @ B[n].head_local if n in B else Vector((0, 0, 0))
        r['bones'] = list(B.keys())
        keys = set()
        for o in meshes:
            if o.data.shape_keys: keys.update(k.name for k in o.data.shape_keys.key_blocks[1:])
        r['shape_keys'] = sorted(keys)
        r['jaw_bone'] = next((n for n in ('Jaw', 'BillLower') if n in B), None); r['jaw_morph'] = 'jawOpen' if 'jawOpen' in keys else None
        if name in HUM:
            crown = max((o.matrix_world @ v.co).z for o in meshes if o.name == 'm_head' for v in o.data.vertices)
            chin = min((o.matrix_world @ v.co).z for o in meshes if o.name == 'm_head' for v in o.data.vertices)
            eyes = [o for o in meshes if o.name.endswith('Eye_white')]
            ez = sum(((o.matrix_world @ Vector(sum((Vector(c) for c in o.bound_box), Vector()) / 8)).z) for o in eyes) / max(1, len(eyes))
            r.update(crown=round(crown, 3), head_h=round(crown - chin, 3), head_ratio=round((crown - chin) / crown, 3), eye_y=round(ez, 3), shoulder_y=round(J('LeftArm').z, 3), shoulder_x=round(J('LeftArm').x, 3),
                     shoulder_span=round((J('LeftArm') - J('RightArm')).length, 3), hips_y=round(J('Hips').z, 3), knee_y=round(J('LeftLeg').z, 3), ankle_y=round(J('LeftFoot').z, 3),
                     arm=round((J('LeftForeArm') - J('LeftArm')).length + (J('LeftHand') - J('LeftForeArm')).length, 3), wrist_y_arms_down=round(J('LeftHand').z, 3),
                     hat_node=any(o.name.startswith('m_hat') for o in meshes), height_with_hat=r['height'])
            r['height'] = round(crown, 3)
        else:
            # eye height from the polygons that use the eyeL white material (joined into the body mesh)
            ez = None
            for o in meshes:
                idx = [i for i, m in enumerate(o.data.materials) if m and m.name.startswith('eyeLwhite')]
                if idx:
                    zs = [(o.matrix_world @ o.data.vertices[vi].co).z for p in o.data.polygons if p.material_index in idx for vi in p.vertices]
                    if zs: ez = sum(zs) / len(zs)
            if ez is None:
                ob = [o for o in meshes if 'LeftEye_white' in o.name]
                if ob: ez = (ob[0].matrix_world @ Vector(sum((Vector(c) for c in ob[0].bound_box), Vector()) / 8)).z
            hz = None
            for o in meshes:
                g = o.vertex_groups.get('Head')
                if g:
                    zs = []
                    for v in o.data.vertices:
                        for ge in v.groups:
                            if ge.group == g.index and ge.weight > 0.6: zs.append((o.matrix_world @ v.co).z)
                    if zs: hz = max(zs); break
            r['eye_y'] = round(ez, 3) if ez else None; r['head_top'] = round(hz, 3) if hz else None
            r['head_joint_y'] = round(J('Head').z, 3)
            if 'Chest' in B:
                cy_ = J('Chest').y
                r['back_top_at_shoulder'] = round(max(v.z for v in allv if abs(v.y - cy_) < 0.06), 3)
                r['body_length_chest_to_hips_y'] = round(abs(J('Hips').y - J('Head').y), 3)
            r['body_width_max'] = round(max(abs(v.x) for v in allv), 3)
            for k_ in ('Hips', 'Spine', 'Chest', 'Neck'):
                if k_ in B: r[k_.lower() + '_y'] = round(J(k_).z, 3)
            fu = next((n for n in ('FrontUpL', 'FrontLegL', 'WingUpL') if n in B), None)
            if fu: r['shoulder_joint_y'] = round(J(fu).z, 3)
            lo = next((n for n in ('FrontHoofL', 'LegLoL', 'FrontPawL') if n in B), None)
    r['uses_rig_row_needed'] = bool(rigs)
    res[name] = r
    print('MEASURED', name, json.dumps({k: v for k, v in r.items() if k not in ('bones', 'shape_keys')}))
json.dump(res, open(OUT, 'w'), indent=1)
