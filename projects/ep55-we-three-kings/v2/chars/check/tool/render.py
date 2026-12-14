# renders the stills written by dump.mjs.  blender -b --factory-startup -P render.py -- <dumpdir> <outdir> [name ...]
import bpy, json, sys, os, glob, math
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
src, out, only = args[0], args[1], args[2:]
B = lambda p: Vector((p[0], -p[2], p[1]))  # three (y up) -> blender (z up)

def material(m, texs, cache):
    mat = bpy.data.materials.new('m'); mat.use_nodes = True
    nt = mat.node_tree; bsdf = nt.nodes['Principled BSDF']
    at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'col'
    colour = at.outputs['Color']
    if m['basic']:
        bsdf.inputs['Emission Color'].default_value = (1, 1, 1, 1); bsdf.inputs['Emission Strength'].default_value = 0.9
    if m['fur']:
        f = m['fur']; t = texs[f['tex']]
        if f['tex'] not in cache:
            img = bpy.data.images.new(f['tex'], t['w'], t['w'], alpha=True); img.colorspace_settings.name = 'Non-Color'
            px = []
            for v in t['d']: px += [v / 255, v / 255, v / 255, 1]
            img.pixels = px; img.pack(); cache[f['tex']] = img
        rest = nt.nodes.new('ShaderNodeAttribute'); rest.attribute_name = 'rest'
        rn = nt.nodes.new('ShaderNodeAttribute'); rn.attribute_name = 'rn'
        sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(rest.outputs['Vector'], sep.inputs[0])
        sn = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(rn.outputs['Vector'], sn.inputs[0])
        def math_(op, a, b=None):
            n = nt.nodes.new('ShaderNodeMath'); n.operation = op
            for i, v in enumerate((a, b)):
                if v is None: continue
                if isinstance(v, (int, float)): n.inputs[i].default_value = v
                else: nt.links.new(v, n.inputs[i])
            return n.outputs[0]
        def sample(u, v):
            c = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(math_('MULTIPLY', sep.outputs[u], 1 / f['tile']), c.inputs[0]); nt.links.new(math_('MULTIPLY', sep.outputs[v], 1 / f['tile']), c.inputs[1])
            tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = cache[f['tex']]; nt.links.new(c.outputs[0], tx.inputs[0])
            return tx.outputs['Color']
        w = [math_('POWER', math_('ABSOLUTE', sn.outputs[i]), 4) for i in range(3)]
        total = math_('ADD', math_('ADD', w[0], w[1]), w[2])
        h = math_('DIVIDE', math_('ADD', math_('ADD', math_('MULTIPLY', w[0], sample(2, 1)), math_('MULTIPLY', w[1], sample(0, 2))), math_('MULTIPLY', w[2], sample(0, 1))), total)
        wk = nt.nodes.new('ShaderNodeAttribute'); wk.attribute_name = 'wool'
        k = math_('ADD', math_('MULTIPLY', math_('MULTIPLY', math_('SUBTRACT', h, 0.5), wk.outputs['Fac']), f['tint'] * 2), 1)
        mul = nt.nodes.new('ShaderNodeVectorMath'); mul.operation = 'SCALE'
        nt.links.new(colour, mul.inputs[0]); nt.links.new(k, mul.inputs['Scale']); colour = mul.outputs[0]
        bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.35; bump.inputs['Distance'].default_value = 0.004
        nt.links.new(h, bump.inputs['Height']); nt.links.new(bump.outputs[0], bsdf.inputs['Normal'])
        bsdf.inputs['Sheen Weight'].default_value = 0.15
    nt.links.new(colour, bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = m['rough']; bsdf.inputs['Metallic'].default_value = m['metal']
    bsdf.inputs['Coat Weight'].default_value = m['coat']; bsdf.inputs['Specular IOR Level'].default_value = 0.25 if m['fur'] else 0.5
    return mat

for file in sorted(glob.glob(os.path.join(src, '*.json'))):
    name = os.path.splitext(os.path.basename(file))[0]
    if only and name not in only: continue
    D = json.load(open(file)); job = D['job']; kind = job['kind']; view = job.get('view', 'side')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene; cache = {}
    for n, m in enumerate(D['meshes']):
        P = m['pos']; me = bpy.data.meshes.new(str(n))
        verts = [B(P[i:i + 3]) for i in range(0, len(P), 3)]
        T = m['tri']; me.from_pydata(verts, [], [T[i:i + 3] for i in range(0, len(T), 3)])
        a = me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); c = m['col']
        a.data.foreach_set('color', [x for i in range(0, len(c), 3) for x in (c[i], c[i + 1], c[i + 2], 1)])
        a = me.attributes.new('wool', 'FLOAT', 'POINT'); a.data.foreach_set('value', m['wool'])
        for key in ('rest', 'rn'):
            a = me.attributes.new(key, 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', m[key])
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        me.materials.append(material(m, D['texs'], cache))
        o = bpy.data.objects.new(str(n), me); S.collection.objects.link(o)
    bpy.ops.mesh.primitive_plane_add(size=40)
    g = bpy.data.materials.new('g'); g.use_nodes = True; g.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.66, 0.58, 0.45, 1); g.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1
    bpy.context.object.data.materials.append(g)
    world = bpy.data.worlds.new('w'); S.world = world; world.use_nodes = True
    bg = world.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.63, 0.7, 0.8, 1); bg.inputs['Strength'].default_value = 0.75
    sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 2.6; sun.color = (1, 0.98, 0.95); sun.angle = 0.15
    so = bpy.data.objects.new('s', sun); S.collection.objects.link(so); so.rotation_euler = B((2.2, 4, 2.6)).normalized().to_track_quat('Z', 'Y').to_euler()
    size = {'camel': 2.3, 'donkey': 1.4, 'lamb': 0.56}[kind]; hs = {'camel': 0.72, 'donkey': 0.6, 'lamb': 0.25}[kind]
    look = Vector({'camel': (0, 0.98, 0.12), 'donkey': (0, 0.62, 0.06), 'lamb': (0, 0.23, 0.01)}[kind]); d = Vector((1, 0.08, 0)); span = size
    head = Vector(D['head'])
    if view == 'front': d = Vector((0, 0.12, 1)); span = size * 0.9
    if view == 'quarter': d = Vector((0.72, 0.22, 0.72))
    if view == 'rear': d = Vector((-0.6, 0.3, -0.75))
    if view.startswith('head'):
        look = head + Vector((0, -0.02 * hs, 0.14 * hs)); span = hs
        d = Vector({'headside': (1, 0.05, 0.05), 'headfront': (0.05, 0.08, 1)}.get(view, (0.65, 0.1, 0.75)))
    if view == 'legs': look = Vector((0, size * 0.2, 0.05)); span = size * 0.6; d = Vector((1, 0.15, 0.35))
    cam = bpy.data.cameras.new('c'); cam.angle = math.radians(26); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
    d.normalize(); dist = span / 2 / math.tan(math.radians(13)) * 1.08
    pos = look + d * dist; co.location = B(pos); co.rotation_euler = (B(look) - B(pos)).to_track_quat('-Z', 'Y').to_euler(); cam.clip_start = 0.02
    S.render.engine = 'CYCLES'; S.cycles.samples = 24; S.cycles.use_denoising = True
    try:
        pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
        for dev in pr.devices: dev.use = dev.type == 'OPTIX'
        S.cycles.device = 'GPU'
    except Exception as e:
        print('cpu render', e)
    S.view_settings.view_transform = 'Standard'
    S.render.resolution_x = job.get('w', 900); S.render.resolution_y = job.get('h', 750)
    S.render.filepath = os.path.join(out, name + '.png'); bpy.ops.render.render(write_still=True)
