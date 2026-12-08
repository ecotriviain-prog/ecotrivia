"""
Builds the EcoTrivia greenhouse Main hall in Blender from CC0 Poly Haven assets and renders previews.

    /Applications/Blender.app/Contents/MacOS/Blender -b -P virtual-store-3d/scripts/build_main_hall.py -- [--quick] [--shot NAME]

Blender is Z-up, metres. The hall runs along Y: entrance at -Y (you look towards +Y), back wall at +Y.
So +X is on your right as you walk in, and signs face -Y to be read from the entrance.
Saves virtual-store-3d/export/main_hall.blend and renders into virtual-store-3d/renders/.
"""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..'))
ASSETS = os.path.join(ROOT, 'assets')
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
QUICK = '--quick' in ARGS
SHOT = ARGS[ARGS.index('--shot') + 1] if '--shot' in ARGS else 'all'
FONTS = '/System/Library/Fonts/Supplemental/'
random.seed(11)

# Hall size
HALF_W = 8.0          # x from -8 to 8
HALF_L = 11.0         # y from -11 to 11
EAVE = 4.2            # wall height
RIDGE = 7.4           # roof peak
DISPLAY = Vector((0, 1.0, 0))


# ── Scene ────────────────────────────────────────────────────────────────────────────────────

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.unit_settings.system = 'METRIC'
    s.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type = 'METAL'
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
        s.cycles.device = 'GPU'
    except Exception:
        s.cycles.device = 'CPU'
    s.cycles.samples = 48 if QUICK else 160
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 8
    s.cycles.transparent_max_bounces = 16
    s.render.resolution_x = 1280 if QUICK else 1920
    s.render.resolution_y = 720 if QUICK else 1080
    s.view_settings.view_transform = 'AgX'
    for look in ('AgX - Punchy', 'AgX - High Contrast', 'AgX - Medium High Contrast'):
        try:
            s.view_settings.look = look
            break
        except TypeError:
            continue
    s.view_settings.exposure = -0.1


def collection(name, parent=None):
    c = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(c)
    return c


def link(obj, coll):
    for c in obj.users_collection:
        c.objects.unlink(obj)
    coll.objects.link(obj)
    return obj


# ── Materials ───────────────────────────────────────────────────────────────────────────────

def principled(name, color=(0.8, 0.8, 0.8, 1), rough=0.5, metal=0.0, emission=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = color
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emission:
        b.inputs['Emission Color'].default_value = emission
        b.inputs['Emission Strength'].default_value = strength
    return m


def glaze(name, color, rough=0.16):
    """Glazed ceramic: smooth colour with a clear, glossy coat."""
    m = principled(name, color, rough)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Coat Weight'].default_value = 0.6
    b.inputs['Coat Roughness'].default_value = 0.05
    return m


def textured(name, folder, tile=1.0, rough_mul=1.0, tint=None, bump=1.0):
    """PBR material with world-size tiling (box-projected object coordinates, `tile` metres per repeat)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    n, l = nt.nodes, nt.links
    b = n['Principled BSDF']
    coord = n.new('ShaderNodeTexCoord')
    mapping = n.new('ShaderNodeMapping')
    mapping.inputs['Scale'].default_value = (1 / tile, 1 / tile, 1 / tile)
    l.new(coord.outputs['Object'], mapping.inputs['Vector'])
    path = os.path.join(ASSETS, 'textures', folder)

    def img(file, color=True):
        t = n.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(os.path.join(path, file), check_existing=True)
        t.image.colorspace_settings.name = 'sRGB' if color else 'Non-Color'
        t.projection = 'BOX'
        t.projection_blend = 0.2
        l.new(mapping.outputs['Vector'], t.inputs['Vector'])
        return t

    diff = img('diff.jpg')
    if tint:
        mix = n.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.blend_type = 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1.0
        mix.inputs['B'].default_value = tint
        l.new(diff.outputs['Color'], mix.inputs['A'])
        l.new(mix.outputs['Result'], b.inputs['Base Color'])
    else:
        l.new(diff.outputs['Color'], b.inputs['Base Color'])
    if os.path.exists(os.path.join(path, 'rough.jpg')):
        r = img('rough.jpg', False)
        mul = n.new('ShaderNodeMath')
        mul.operation = 'MULTIPLY'
        mul.inputs[1].default_value = rough_mul
        l.new(r.outputs['Color'], mul.inputs[0])
        l.new(mul.outputs['Value'], b.inputs['Roughness'])
    if os.path.exists(os.path.join(path, 'nor_gl.jpg')):
        nm = n.new('ShaderNodeNormalMap')
        nm.inputs['Strength'].default_value = bump
        l.new(img('nor_gl.jpg', False).outputs['Color'], nm.inputs['Color'])
        l.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m


def stone_floor():
    """Large polished warm-stone tiles (80 cm): soft cloudy veining per tile, fine grout, glossy."""
    m = bpy.data.materials.new('Floor')
    m.use_nodes = True
    nt = m.node_tree
    n, l = nt.nodes, nt.links
    b = n['Principled BSDF']
    coord = n.new('ShaderNodeTexCoord')
    # Cloudy stone colour
    noise = n.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 0.9
    noise.inputs['Detail'].default_value = 8
    noise.inputs['Roughness'].default_value = 0.6
    l.new(coord.outputs['Object'], noise.inputs['Vector'])
    ramp = n.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (0.24, 0.17, 0.11, 1)
    ramp.color_ramp.elements[1].color = (0.4, 0.31, 0.22, 1)
    l.new(noise.outputs['Fac'], ramp.inputs['Fac'])
    # Tiles and grout; each tile a slightly different shade
    brick = n.new('ShaderNodeTexBrick')
    brick.offset = 0.0
    brick.inputs['Scale'].default_value = 1.25
    brick.inputs['Mortar Size'].default_value = 0.005
    brick.inputs['Mortar Smooth'].default_value = 0.2
    brick.inputs['Brick Width'].default_value = 1.0
    brick.inputs['Row Height'].default_value = 1.0
    brick.inputs['Bias'].default_value = 0.0
    brick.inputs['Color1'].default_value = (1, 1, 1, 1)
    brick.inputs['Color2'].default_value = (0.88, 0.84, 0.8, 1)
    brick.inputs['Mortar'].default_value = (0.3, 0.25, 0.2, 1)
    l.new(coord.outputs['Object'], brick.inputs['Vector'])
    mix = n.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 1.0
    l.new(ramp.outputs['Color'], mix.inputs['A'])
    l.new(brick.outputs['Color'], mix.inputs['B'])
    l.new(mix.outputs['Result'], b.inputs['Base Color'])
    # Glossy tiles, matte grout
    rough = n.new('ShaderNodeMapRange')
    rough.inputs['To Min'].default_value = 0.6
    rough.inputs['To Max'].default_value = 0.07
    l.new(brick.outputs['Fac'], rough.inputs['Value'])
    rough.inputs['From Min'].default_value = 0.0
    rough.inputs['From Max'].default_value = 1.0
    l.new(rough.outputs['Result'], b.inputs['Roughness'])
    return m


def glass_mat():
    """Clear glass that doesn't darken the sunlight passing through it (a common archviz trick)."""
    m = bpy.data.materials.new('Glass')
    m.use_nodes = True
    nt = m.node_tree
    n, l = nt.nodes, nt.links
    for x in list(n):
        if x.type != 'OUTPUT_MATERIAL':
            n.remove(x)
    out = n['Material Output']
    glass = n.new('ShaderNodeBsdfGlass')
    glass.inputs['Roughness'].default_value = 0.02
    glass.inputs['IOR'].default_value = 1.45
    glass.inputs['Color'].default_value = (0.94, 0.98, 0.97, 1)
    clear = n.new('ShaderNodeBsdfTransparent')
    lp = n.new('ShaderNodeLightPath')
    mix = n.new('ShaderNodeMixShader')
    # Shadow and reflection rays pass straight through; the camera sees glass.
    add = n.new('ShaderNodeMath')
    add.operation = 'MAXIMUM'
    l.new(lp.outputs['Is Shadow Ray'], add.inputs[0])
    l.new(lp.outputs['Is Diffuse Ray'], add.inputs[1])
    l.new(add.outputs['Value'], mix.inputs['Fac'])
    l.new(glass.outputs['BSDF'], mix.inputs[1])
    l.new(clear.outputs['BSDF'], mix.inputs[2])
    l.new(mix.outputs['Shader'], out.inputs['Surface'])
    return m


# ── Geometry helpers ────────────────────────────────────────────────────────────────────────

def box(name, size, loc, mat, coll, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    return link(o, coll)


def beam(name, a, b, thick, mat, coll):
    """A square steel member from point a to point b."""
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cube_add(size=1, location=(a + b) / 2)
    o = bpy.context.object
    o.name = name
    o.scale = (thick, thick, d.length)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    o.data.materials.append(mat)
    return link(o, coll)


def cylinder(name, r, h, loc, mat, coll, verts=64, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=(loc[0], loc[1], loc[2] + h / 2))
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r2, radius2=r, depth=h, location=(loc[0], loc[1], loc[2] + h / 2))
    o = bpy.context.object
    o.name = name
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return link(o, coll)


def quad(name, corners, mat, coll):
    me = bpy.data.meshes.new(name)
    me.from_pydata([Vector(c) for c in corners], [], [(0, 1, 2, 3)])
    o = bpy.data.objects.new(name, me)
    o.data.materials.append(mat)
    coll.objects.link(o)
    return o


def text(name, body, font, size, loc, rot, mat, coll, extrude=0.01, align='CENTER'):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.font = bpy.data.fonts.load(os.path.join(FONTS, font), check_existing=True)
    cu.size = size
    cu.extrude = extrude
    cu.align_x = align
    cu.align_y = 'CENTER'
    o = bpy.data.objects.new(name, cu)
    o.location = loc
    o.rotation_euler = rot
    o.data.materials.append(mat)
    coll.objects.link(o)
    return o


# ── Asset library: each downloaded model (or each plant in a multi-plant file) as a reusable piece ──

LIB = None
FLORETS = None  # bumpy texture that breaks a sphere into little florets
VARIANTS = {}   # asset -> [collection, ...], each with its base centred on the origin


def load_library(assets):
    global LIB
    LIB = collection('LIB')
    for asset in assets:
        path = next((os.path.join(ASSETS, 'models', asset, f) for f in os.listdir(os.path.join(ASSETS, 'models', asset)) if f.endswith('.gltf')), None)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=path)
        new = [o for o in bpy.data.objects if o not in before]
        meshes = [o for o in new if o.type == 'MESH']
        for o in meshes:  # flatten the hierarchy, keep world placement
            mw = o.matrix_world.copy()
            o.parent = None
            o.matrix_world = mw
        for o in new:
            if o.type != 'MESH':
                bpy.data.objects.remove(o)
        # Group meshes whose footprints overlap: one group per plant in a multi-plant file.
        groups = []
        for o in sorted(meshes, key=lambda o: o.location.x):
            lo, hi = footprint(o)
            for g in groups:
                if lo.x < g['hi'].x - 0.02 and hi.x > g['lo'].x + 0.02 and lo.y < g['hi'].y - 0.02 and hi.y > g['lo'].y + 0.02:
                    g['objs'].append(o)
                    g['lo'] = Vector((min(lo.x, g['lo'].x), min(lo.y, g['lo'].y), min(lo.z, g['lo'].z)))
                    g['hi'] = Vector((max(hi.x, g['hi'].x), max(hi.y, g['hi'].y), max(hi.z, g['hi'].z)))
                    break
            else:
                groups.append({'objs': [o], 'lo': lo, 'hi': hi})
        VARIANTS[asset] = []
        for i, g in enumerate(groups):
            c = collection(f'v_{asset}_{i}', LIB)
            base = Vector(((g['lo'].x + g['hi'].x) / 2, (g['lo'].y + g['hi'].y) / 2, g['lo'].z))
            for o in g['objs']:
                link(o, c)
                o.location -= base
            c['height'] = g['hi'].z - g['lo'].z
            c['width'] = max(g['hi'].x - g['lo'].x, g['hi'].y - g['lo'].y)
            VARIANTS[asset].append(c)
    bpy.context.view_layer.layer_collection.children['LIB'].exclude = True


def footprint(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return (Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))),
            Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts))))


def place(asset, loc, coll, height=None, width=None, rot=None, variant=None):
    """An instance of a library piece, scaled to a height (or width), turned randomly unless told."""
    vs = VARIANTS[asset]
    c = vs[variant % len(vs)] if variant is not None else random.choice(vs)
    s = 1.0
    if height:
        s = height / max(c['height'], 0.01)
    elif width:
        s = width / max(c['width'], 0.01)
    e = bpy.data.objects.new(f'{asset}', None)
    e.instance_type = 'COLLECTION'
    e.instance_collection = c
    e.location = loc
    e.scale = (s, s, s)
    e.rotation_euler = (0, 0, random.uniform(0, math.tau) if rot is None else rot)
    e['top'] = c['height'] * s
    coll.objects.link(e)
    return e


# ── The hall ────────────────────────────────────────────────────────────────────────────────

def world_and_sun():
    w = bpy.data.worlds.new('Sky')
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    sky = n.new('ShaderNodeTexSky')
    sky.sky_type = 'NISHITA' if 'NISHITA' in [i.identifier for i in sky.bl_rna.properties['sky_type'].enum_items] else sky.sky_type
    try:
        sky.sun_elevation = math.radians(17)
        sky.sun_rotation = math.radians(205)
        sky.air_density = 1.0
        sky.dust_density = 1.6
    except Exception:
        pass
    l.new(sky.outputs['Color'], n['Background'].inputs['Color'])
    n['Background'].inputs['Strength'].default_value = 0.2
    sun = bpy.data.lights.new('Sun', 'SUN')
    sun.energy = 4.2
    sun.angle = math.radians(1.2)
    sun.color = (1.0, 0.64, 0.34)
    o = bpy.data.objects.new('Sun', sun)
    o.rotation_euler = (math.radians(73), 0, math.radians(205 - 180))
    bpy.context.scene.collection.objects.link(o)


def structure(mats):
    c = collection('Greenhouse')
    steel, glass = mats['steel'], mats['glass']
    # Floor and the ground outside
    floor = box('Floor', (HALF_W * 2, HALF_L * 2, 0.1), (0, 0, -0.05), mats['floor'], c)
    box('Ground', (120, 120, 0.1), (0, 0, -0.16), mats['ground'], c)
    # Low white base wall all round, glass above
    for side in (-1, 1):
        box(f'Base_{side}', (0.18, HALF_L * 2, 0.45), (side * HALF_W, 0, 0.225), mats['white'], c)
        quad(f'Wall_{side}', [(side * HALF_W, -HALF_L, 0.45), (side * HALF_W, HALF_L, 0.45), (side * HALF_W, HALF_L, EAVE), (side * HALF_W, -HALF_L, EAVE)], glass, c)
    box('Base_back', (HALF_W * 2, 0.18, 0.45), (0, -HALF_L, 0.225), mats['white'], c)
    quad('Wall_back', [(-HALF_W, -HALF_L, 0.45), (HALF_W, -HALF_L, 0.45), (HALF_W, -HALF_L, EAVE), (-HALF_W, -HALF_L, EAVE)], glass, c)
    for end in (-1, 1):  # gable triangles
        me = bpy.data.meshes.new('Gable')
        me.from_pydata([(-HALF_W, end * HALF_L, EAVE), (HALF_W, end * HALF_L, EAVE), (0, end * HALF_L, RIDGE)], [], [(0, 1, 2)])
        g = bpy.data.objects.new(f'Gable_{end}', me)
        g.data.materials.append(glass)
        c.objects.link(g)
    # Roof glass
    for side in (-1, 1):
        quad(f'Roof_{side}', [(side * HALF_W, -HALF_L, EAVE), (side * HALF_W, HALF_L, EAVE), (0, HALF_L, RIDGE), (0, -HALF_L, RIDGE)], glass, c)
    # Steel frame: columns, rafters, ridge, eaves, purlins, mullions
    bays = 8
    for i in range(bays + 1):
        y = -HALF_L + i * (2 * HALF_L / bays)
        for side in (-1, 1):
            beam('Column', (side * HALF_W, y, 0), (side * HALF_W, y, EAVE), 0.12, steel, c)
            beam('Rafter', (side * HALF_W, y, EAVE), (0, y, RIDGE), 0.1, steel, c)
            # Glazing bars between columns
            for k in (1, 2, 3):
                yy = y + k * (2 * HALF_L / bays) / 4
                if i < bays:
                    beam('Mullion', (side * HALF_W, yy, 0.45), (side * HALF_W, yy, EAVE), 0.035, steel, c)
                    beam('RoofBar', (side * HALF_W, yy, EAVE), (0, yy, RIDGE), 0.035, steel, c)
    beam('Ridge', (0, -HALF_L, RIDGE), (0, HALF_L, RIDGE), 0.12, steel, c)
    for side in (-1, 1):
        beam('Eave', (side * HALF_W, -HALF_L, EAVE), (side * HALF_W, HALF_L, EAVE), 0.12, steel, c)
        beam('Rail', (side * HALF_W, -HALF_L, 2.3), (side * HALF_W, HALF_L, 2.3), 0.05, steel, c)
        for t in (0.25, 0.5, 0.75):
            z = EAVE + (RIDGE - EAVE) * t
            x = side * HALF_W * (1 - t)
            beam('Purlin', (x, -HALF_L, z), (x, HALF_L, z), 0.06, steel, c)
    for x in [-HALF_W + k * (2 * HALF_W / 8) for k in range(1, 8)]:
        beam('BackMullion', (x, -HALF_L, 0.45), (x, -HALF_L, EAVE), 0.04, steel, c)
    # Tie beams across the hall (where the pendant lamps hang)
    for y in (-HALF_L + 2 * (2 * HALF_L / bays), 0, HALF_L - 2 * (2 * HALF_L / bays)):
        beam('Tie', (-HALF_W, y, EAVE), (HALF_W, y, EAVE), 0.08, steel, c)
    return floor


POTS = {}  # style -> collection holding one shaped pot (shared by every instance)


POT_PROFILE = [(0.0, 0.0), (0.74, 0.0), (0.78, 0.02), (0.82, 0.12), (0.95, 0.82), (0.98, 0.9), (1.04, 0.94), (1.05, 1.0),
               (1.0, 1.02), (0.93, 1.0), (0.9, 0.9), (0.86, 0.86), (0.0, 0.86)]


def make_pot_style(style, mat, soil_mat, profile=None, steps=48, smooth=True):
    """One pot shape (unit radius, ~1 high) spun from a profile; soil fills the top. Shared by every instance."""
    prof = profile or POT_PROFILE
    soil_z = max(z for r, z in prof if r == 0.0)
    me = bpy.data.meshes.new(f'pot_{style}')
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0, z)) for r, z in prof]
    edges = [bm.edges.new((verts[k], verts[k + 1])) for k in range(len(verts) - 1)]
    bmesh.ops.spin(bm, geom=verts + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=steps, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(me)
    bm.free()
    for poly in me.polygons:
        poly.use_smooth = smooth
    me.materials.append(mat)
    me.materials.append(soil_mat)
    for poly in me.polygons:  # the inner disc is soil
        if abs(poly.center.z - soil_z) < 0.01 and math.hypot(poly.center.x, poly.center.y) < 0.9:
            poly.material_index = 1
    o = bpy.data.objects.new(f'pot_{style}', me)
    c = collection(f'v_pot_{style}', LIB)
    c.objects.link(o)
    c['height'] = max(z for r, z in prof)
    c['width'] = 2.1
    c['soil'] = soil_z
    POTS[style] = c
    return c


def make_pots(mats):
    """Glazed pots with a real shape: slight taper, rolled rim, hollow top filled with soil."""
    for style, mat in (('white', mats['pot_white']), ('grey', mats['pot_grey']), ('cream', mats['pot_cream'])):
        make_pot_style(style, mat, mats['soil'])


MARK = {}  # pot style -> the same pot with the EcoTrivia mark, used for potted plants when set (build_store)


def pot_instance(style, loc, radius, coll, rot=None, tall=None):
    """A pot of the given radius; returns the height of its soil (where a plant goes)."""
    if style in ('terracotta', 'terracotta_mark'):
        if rot is not None:
            random.uniform(0, math.tau)  # the turn place() would have drawn, so the rest of the layout stays the same
        e = place('planter_pot_clay_mark' if style == 'terracotta_mark' else 'planter_pot_clay', loc, coll, width=radius * 2, rot=rot)
        return e['top'] * 0.9
    c = POTS[style]
    e = bpy.data.objects.new('Pot', None)
    e.instance_type = 'COLLECTION'
    e.instance_collection = c
    e.location = loc
    h = radius * random.uniform(1.25, 1.5)
    if tall:  # fixed height-to-width (e.g. pots stacked inside each other); the draw above keeps the layout the same
        h = radius * tall
    e.scale = (radius, radius, h)
    turn = random.uniform(0, math.tau)  # always drawn, so the rest of the random layout stays the same
    e.rotation_euler = (0, 0, turn if rot is None else rot)
    coll.objects.link(e)
    return h * c.get('soil', 0.86)


def potted(loc, coll, plant, plant_h, pot_r=0.16, pot='white', plant_variant=None, mats=None, rot=None):
    """A pot with a plant in it."""
    if pot in MARK and rot is None:  # marked pot turned to roughly face the entrance; no random draw, layout unchanged
        pot, rot = MARK[pot], ((loc[0] * 7.31 + loc[1] * 3.17) % 0.7) - 0.35
    soil = pot_instance(pot, loc, pot_r, coll, rot=rot)
    place(plant, (loc[0], loc[1], loc[2] + soil - 0.03), coll, height=plant_h, variant=plant_variant)


FLORET_GROUPS = {}  # colour -> node setup covering a ball with that colour's florets
FLORET_PROTOS = {}


def make_florets():
    """Tiny four-petal flowers (one per colour) and, per colour, a node setup that covers a ball with them."""
    colours = {
        'pink': (0.8, 0.07, 0.28), 'magenta': (0.58, 0.01, 0.2), 'blue': (0.07, 0.16, 0.78),
        'purple': (0.3, 0.06, 0.62), 'white': (0.84, 0.86, 0.74),
    }
    for name, rgb in colours.items():
        m = bpy.data.materials.new(f'Floret_{name}')
        m.use_nodes = True
        nt = m.node_tree
        b = nt.nodes['Principled BSDF']
        info = nt.nodes.new('ShaderNodeObjectInfo')
        ramp = nt.nodes.new('ShaderNodeValToRGB')   # each floret a slightly different shade
        ramp.color_ramp.elements[0].color = tuple(c * 0.72 for c in rgb) + (1,)
        ramp.color_ramp.elements[1].color = tuple(min(1, c * 1.18) for c in rgb) + (1,)
        nt.links.new(info.outputs['Random'], ramp.inputs['Fac'])
        nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = 0.55
        b.inputs['Subsurface Weight'].default_value = 0.35
        b.inputs['Subsurface Radius'].default_value = (0.4, 0.15, 0.15)
        parts = []
        for k in range(4):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=5, radius=1)
            pet = bpy.context.object
            pet.scale = (0.0105, 0.0075, 0.0022)
            ang = k * math.pi / 2
            pet.location = (math.cos(ang) * 0.0085, math.sin(ang) * 0.0085, 0.001)
            pet.rotation_euler = (0, 0, ang)
            parts.append(pet)
        for o in bpy.context.selected_objects:
            o.select_set(False)
        for o in parts:
            o.select_set(True)
        bpy.context.view_layer.objects.active = parts[0]
        bpy.ops.object.join()
        proto = bpy.context.object
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        proto.name = f'Floret_{name}'
        proto.data.materials.clear()
        proto.data.materials.append(m)
        bpy.ops.object.shade_smooth()
        link(proto, LIB)
        FLORET_PROTOS[name] = proto

    for name, proto in FLORET_PROTOS.items():
        ng = bpy.data.node_groups.new(f'Florets_{name}', 'GeometryNodeTree')
        ng.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
        ng.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
        n, l = ng.nodes, ng.links
        gi, go = n.new('NodeGroupInput'), n.new('NodeGroupOutput')
        dist = n.new('GeometryNodeDistributePointsOnFaces')
        dist.inputs['Density'].default_value = 3200
        info = n.new('GeometryNodeObjectInfo')
        info.inputs['Object'].default_value = proto
        inst = n.new('GeometryNodeInstanceOnPoints')
        rnd = n.new('FunctionNodeRandomValue')
        rnd.data_type = 'FLOAT'
        rnd.inputs['Min'].default_value = 0.75
        rnd.inputs['Max'].default_value = 1.3
        join = n.new('GeometryNodeJoinGeometry')
        l.new(gi.outputs['Geometry'], dist.inputs['Mesh'])
        l.new(dist.outputs['Points'], inst.inputs['Points'])
        l.new(dist.outputs['Rotation'], inst.inputs['Rotation'])
        l.new(info.outputs['Geometry'], inst.inputs['Instance'])
        l.new(rnd.outputs['Value'], inst.inputs['Scale'])
        l.new(inst.outputs['Instances'], join.inputs['Geometry'])
        l.new(gi.outputs['Geometry'], join.inputs['Geometry'])
        l.new(join.outputs['Geometry'], go.inputs['Geometry'])
        FLORET_GROUPS[name] = ng


def hydrangea(loc, coll, mats, height=0.5, color=None, pot=None):
    """A potted hydrangea: real leaves, and big mop-heads made of hundreds of little four-petal florets."""
    pot_r = 0.17
    soil = pot_instance(pot or random.choice(['white', 'white', 'cream', 'grey']), loc, pot_r, coll)
    top = Vector(loc) + Vector((0, 0, soil - 0.03))
    # A full leafy bush filling the pot, the flower heads resting on top of it.
    for k in range(7):
        a = k * math.tau / 7 + random.uniform(-0.3, 0.3)
        d = 0.03 if k % 2 else 0.08
        place('periwinkle_plant', top + Vector((math.cos(a) * d, math.sin(a) * d, 0)), coll, height=height * random.uniform(0.66, 0.84))
    place('calathea_orbifolia_01', top, coll, height=height * 0.62)
    place('calathea_orbifolia_01', top + Vector((0.04, -0.03, 0)), coll, height=height * 0.5)
    colour = color or random.choice(['pink', 'pink', 'magenta', 'blue', 'purple', 'white'])
    for k in range(random.randint(3, 5)):
        a = random.uniform(0, math.tau)
        d = random.uniform(0.03, 0.11)
        hz = height * random.uniform(0.68, 0.86)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(0.085, 0.12), location=top + Vector((math.cos(a) * d, math.sin(a) * d, hz)))
        head = bpy.context.object
        head.scale = (1, 1, 0.85)
        head.data.materials.append(mats['head_core'])
        mod = head.modifiers.new('Florets', 'NODES')
        mod.node_group = FLORET_GROUPS[colour]
        link(head, coll)


def central_display(mats):
    c = collection('Display')
    oak = mats['oak']
    x, y = DISPLAY.x, DISPLAY.y
    cylinder('Step', 2.55, 0.12, (x, y, 0), oak, c)
    cylinder('Tier1', 2.25, 0.5, (x, y, 0.12), oak, c)
    cylinder('Tier2', 1.4, 0.55, (x, y, 0.62), oak, c)
    cylinder('Core', 0.7, 0.5, (x, y, 1.17), oak, c)
    for r, z in ((2.27, 0.6), (1.42, 1.15)):  # warm LED strips under each tier's edge
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.018, location=(x, y, z))
        t = bpy.context.object
        t.data.materials.append(mats['led'])
        link(t, c)
    others = ['anthurium_botany_01', 'anthurium_botany_01', 'calathea_orbifolia_01']  # tall enough to read among the hydrangeas
    for ring_r, z, n, h in ((1.88, 0.62, 16, 0.6), (1.08, 1.17, 10, 0.66), (0.35, 1.67, 4, 0.75)):
        for i in range(n):
            a = i / n * math.tau + random.uniform(-0.05, 0.05)
            p = (x + math.cos(a) * ring_r, y + math.sin(a) * ring_r, z)
            if i % 4 == 3:
                potted(p, c, others[i % 3], h * random.uniform(1.15, 1.35), pot_r=0.17, pot='cream', mats=mats)
            else:
                hydrangea(p, c, mats, height=h * random.uniform(0.9, 1.15))
    # Flowers round the foot of the display
    for i in range(20):
        a = i / 20 * math.tau
        p = (x + math.cos(a) * 2.45, y + math.sin(a) * 2.45, 0.12)
        if i % 3 == 0:
            potted(p, c, others[i % 3], 0.7 * random.uniform(0.9, 1.2), pot_r=0.15, pot='grey', mats=mats)
        else:
            hydrangea(p, c, mats, height=0.5 * random.uniform(0.9, 1.15))


def hanging_sign(mats):
    """The round wooden drum over the display, 'EcoTrivia' lit across its front, glowing ring beneath."""
    c = collection('Sign')
    x, y, z = DISPLAY.x, DISPLAY.y, 5.0
    r, h = 2.0, 1.35
    cylinder('Drum', r, h, (x, y, z), mats['planks'], c, verts=96)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.75, minor_radius=0.05, location=(x, y, z - 0.08))
    ring = bpy.context.object
    ring.data.materials.append(mats['ring'])
    link(ring, c)
    # Lettering wrapped round the drum's front (towards the entrance): flat text, each point bent onto the circle.
    t = text('EcoTrivia', 'EcoTrivia', 'Arial Rounded Bold.ttf', 0.66, (0, 0, 0), (0, 0, 0), mats['letters'], c, extrude=0.03)
    bpy.context.view_layer.objects.active = t
    for o in bpy.context.selected_objects:
        o.select_set(False)
    t.select_set(True)
    bpy.ops.object.convert(target='MESH')
    t = bpy.context.object
    wrap_r = r + 0.035
    for v in t.data.vertices:
        lx, ly, lz = v.co.x, v.co.y, v.co.z           # text lies in XY, raised along +Z
        ang = lx / wrap_r
        rr = wrap_r + lz                                # extrusion points outward
        v.co = Vector((rr * math.sin(ang), -rr * math.cos(ang), ly))
    t.location = (x, y, z + h * 0.42)
    # Leaf mark above the name
    for i, ang in enumerate((-28, 28)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.5, location=(x + (-0.13 if i == 0 else 0.13), y - r - 0.07, z + h * 0.82))
        leaf = bpy.context.object
        leaf.scale = (0.26, 0.05, 0.42)
        leaf.rotation_euler = (0, math.radians(ang), 0)
        leaf.data.materials.append(mats['leaf_glow'])
        bpy.ops.object.shade_smooth()
        link(leaf, c)
    # Hanging cables and trailing plants round the top rim
    for a in (0, 2.1, 4.2):
        beam('Cable', (x + math.cos(a) * 1.6, y + math.sin(a) * 1.6, z + h), (x + math.cos(a) * 0.6, y + math.sin(a) * 0.6, RIDGE - 0.3), 0.012, mats['steel'], c)
    for i in range(16):
        a = i / 16 * math.tau
        place('periwinkle_plant', (x + math.cos(a) * (r - 0.25), y + math.sin(a) * (r - 0.25), z + h - 0.05), c, height=0.55)


def signpost(mats):
    c = collection('Signpost')
    base = Vector((-4.3, -4.8, 0))
    turn = math.radians(-18)  # angled towards the entrance
    beam('Post', base, base + Vector((0, 0, 3.3)), 0.16, mats['oak_dark'], c)
    labels = ['Indoor Plants', 'Flowering Plants', 'Garden Accessories', 'Seeds & Care']
    along = Vector((math.cos(turn), math.sin(turn), 0))
    front = Vector((math.sin(turn), -math.cos(turn), 0))
    for i, label in enumerate(labels):
        z = 2.75 - i * 0.55
        mid = base + along * 1.05 + Vector((0, 0, z))
        box(f'Board_{i}', (2.1, 0.06, 0.44), mid, mats['oak_dark'], c, rot=(0, 0, turn))
        text(f'Label_{i}', label, 'Trebuchet MS Bold.ttf', 0.2, mid - along * 0.12 + front * 0.035, (math.radians(90), 0, turn), mats['cream'], c, extrude=0.004)
        text(f'Arrow_{i}', '→', 'Arial Unicode.ttf', 0.26, mid + along * 0.86 + front * 0.035, (math.radians(90), 0, turn), mats['cream'], c, extrude=0.004)
    return c


def shelf_unit(loc, rot, mats, coll, length=2.4):
    """Oak shelves on black steel posts, filled with potted plants."""
    import mathutils
    m = mathutils.Matrix.Translation(loc) @ mathutils.Matrix.Rotation(rot, 4, 'Z')
    depth = 0.45
    boards = (0.25, 0.75, 1.25, 1.75)
    for z in boards + (2.1,):
        box('Board', (length, depth, 0.04), m @ Vector((0, 0, z)), mats['oak'], coll, rot=(0, 0, rot))
    for px in (-length / 2, length / 2):  # oak end panels
        box('EndPanel', (0.04, depth, 2.12), m @ Vector((px, 0, 1.06)), mats['oak'], coll, rot=(0, 0, rot))
    for px in (-length / 2, 0, length / 2):
        for py in (-depth / 2, depth / 2):
            beam('ShelfPost', m @ Vector((px, py, 0)), m @ Vector((px, py, 2.1)), 0.035, mats['steel'], coll)
    plants = ['potted_plant_04', 'calathea_orbifolia_01', 'fern_02', 'periwinkle_plant', 'anthurium_botany_01', 'potted_plant_02']
    for z in boards:
        n = int(length / 0.36)
        for k in range(n):
            px = -length / 2 + (k + 0.5) * length / n + random.uniform(-0.03, 0.03)
            p = m @ Vector((px, random.uniform(-0.04, 0.06), z + 0.02))
            kind = random.choice(plants)
            if kind == 'potted_plant_04':
                place(kind, p, coll, height=random.uniform(0.34, 0.42))
            elif kind == 'potted_plant_02':
                place(kind, p, coll, height=random.uniform(0.4, 0.46))
            else:
                potted(p, coll, kind, random.uniform(0.36, 0.46), pot_r=0.12, pot=random.choice(['white', 'white', 'grey', 'terracotta']), mats=mats)


def shelving(mats):
    c = collection('Shelving')
    # Along the left wall, facing in
    for y in (-8.6, -5.8, -3.0, -0.2, 2.6, 5.4):
        shelf_unit(Vector((-HALF_W + 0.45, y, 0)), math.radians(-90), mats, c)
    # Right wall, either side of the green wall
    for y in (-8.2, -5.4, 5.8, 8.6):
        shelf_unit(Vector((HALF_W - 0.45, y, 0)), math.radians(90), mats, c)
    # Back wall
    for x in (-5.0, -2.4, 2.4, 5.0):
        shelf_unit(Vector((x, HALF_L - 0.5, 0)), math.pi, mats, c)
    # Double-sided islands either side of the walkway
    for x, ys in ((-4.6, (-1.6, 1.4, 4.4)), (4.6, (4.4,))):  # right side kept clear in front of the green wall
        for y in ys:
            shelf_unit(Vector((x - 0.24, y, 0)), math.radians(90), mats, c, length=2.6)
            shelf_unit(Vector((x + 0.24, y, 0)), math.radians(-90), mats, c, length=2.6)
    # Pots along the foot of the wall shelving
    for side in (-1, 1):
        for k in range(26):
            yy = -9.6 + k * 0.75
            if side > 0 and -3.8 < yy < 4.1:
                continue
            potted((side * (HALF_W - 1.05), yy, 0), c, random.choice(['calathea_orbifolia_01', 'fern_02', 'anthurium_botany_01']),
                   random.uniform(0.5, 0.75), pot_r=0.19, pot=random.choice(['grey', 'white', 'terracotta']), mats=mats)
    # Freestanding runs behind the display
    for x in (-3.4, 3.4):
        shelf_unit(Vector((x, 6.2, 0)), math.pi, mats, c, length=2.2)


def green_wall(mats):
    c = collection('GreenWall')
    x = HALF_W - 0.25
    y0, y1, z0, z1 = -3.6, 3.9, 0.45, 3.9
    box('WallBacking', (0.1, y1 - y0, z1 - z0), (x + 0.05, (y0 + y1) / 2, (z0 + z1) / 2), mats['moss'], c)
    kinds = ['fern_02', 'calathea_orbifolia_01', 'periwinkle_plant', 'anthurium_botany_01', 'fern_02']
    yy = y0 + 0.15
    while yy < y1:
        zz = z0 + 0.15
        while zz < z1:
            e = place(random.choice(kinds), (x - 0.02, yy + random.uniform(-0.06, 0.06), zz + random.uniform(-0.06, 0.06)), c, height=random.uniform(0.38, 0.55))
            e.rotation_euler = (0, math.radians(-90 + random.uniform(-15, 15)), random.uniform(0, math.tau))
            zz += 0.32
        yy += 0.32
    # Neon script on the wall
    for i, word in enumerate(('Greener', 'Happier', 'You')):
        text(f'Neon_{i}', word, 'Brush Script.ttf', 0.95, (x - 0.34, 0.9 - i * 0.55, 3.35 - i * 0.72), (math.radians(90), 0, math.radians(-90)),
             mats['neon'], c, extrude=0.02)


def lamps_and_plants(mats):
    c = collection('Lamps')
    for y in (-6.0, -1.0, 4.0):
        for x in (-4.2, 4.2):
            place('hanging_industrial_lamp', (x, y, 6.3), c, rot=0)
            light = bpy.data.lights.new('LampLight', 'POINT')
            light.energy = 120
            light.color = (1.0, 0.82, 0.6)
            light.shadow_soft_size = 0.15
            lo = bpy.data.objects.new('LampLight', light)
            lo.location = (x, y, 4.85)
            c.objects.link(lo)
            beam('LampCord', (x, y, 6.3), (x, y, EAVE + (RIDGE - EAVE) * (1 - abs(x) / HALF_W)), 0.01, mats['steel'], c)
    # Big floor plants
    p = collection('FloorPlants')
    for loc, h in (((-6.6, -8.6, 0), 1.6), ((6.6, -8.6, 0), 1.7), ((-6.4, 9.7, 0), 1.5), ((3.2, -3.4, 0), 1.3), ((1.9, -6.9, 0), 1.2)):
        place('potted_plant_01', loc, p, height=h)
    for loc in ((5.4, -2.8, 0), (-5.6, -0.9, 0), (-1.4, -6.1, 0), (-2.4, 4.4, 0)):
        place('potted_plant_02', loc, p, height=random.uniform(0.85, 1.05))
    # Plants under the signpost and along the walk
    for i in range(10):
        potted((-5.6 + random.uniform(-0.8, 1.6), -5.6 - random.uniform(-0.6, 1.4), 0), p, random.choice(['calathea_orbifolia_01', 'anthurium_botany_01', 'fern_02']),
               random.uniform(0.62, 0.88), pot_r=0.2, pot=random.choice(['grey', 'white', 'terracotta']), mats=mats)
    for loc in ((-3.2, -6.6, 0), (4.4, -6.4, 0), (0.8, 6.4, 0)):
        place('wooden_crate_01', loc, p, width=0.8)
        place('watering_can_metal_01', (loc[0] + 0.1, loc[1], 0.36), p, width=0.42)
    # Hanging baskets all along the roof purlins
    for side in (-1, 1):
        for t in (0.25, 0.5, 0.75):
            zr = EAVE + (RIDGE - EAVE) * t
            xr = side * HALF_W * (1 - t)
            yy = -HALF_L + 1.0
            while yy < HALF_L - 0.8:
                drop = random.uniform(0.7, 1.3)
                bz = zr - drop
                beam('BasketCord', (xr, yy, bz + 0.25), (xr, yy, zr), 0.006, mats['steel'], p)
                cylinder('Basket', 0.2, 0.18, (xr, yy, bz), mats['pot_terracotta'], p, verts=24, r2=0.15)
                kind = random.choice(['fern_02', 'calathea_orbifolia_01', 'fern_02', 'periwinkle_plant'])
                place(kind, (xr, yy, bz + 0.12), p, height=random.uniform(0.75, 1.0))
                yy += random.uniform(1.3, 1.9)


def stone_mat(name, tone=(0.42, 0.4, 0.36)):
    """Weathered grey stone: mottled colour and a bumpy surface."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    n, l = nt.nodes, nt.links
    b = n['Principled BSDF']
    noise = n.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 6
    noise.inputs['Detail'].default_value = 10
    ramp = n.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = tuple(c * 0.6 for c in tone) + (1,)
    ramp.color_ramp.elements[1].color = tuple(c * 1.15 for c in tone) + (1,)
    l.new(noise.outputs['Fac'], ramp.inputs['Fac'])
    l.new(ramp.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.82
    bump = n.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.35
    l.new(noise.outputs['Fac'], bump.inputs['Height'])
    l.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m


def water_mat():
    m = bpy.data.materials.new('Water')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.04, 0.1, 0.09, 1)
    b.inputs['Roughness'].default_value = 0.03
    b.inputs['Transmission Weight'].default_value = 0.0  # still, deep water: dark with sharp reflections
    b.inputs['IOR'].default_value = 1.33
    wave = nt.nodes.new('ShaderNodeTexNoise')
    wave.inputs['Scale'].default_value = 18
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.12
    nt.links.new(wave.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m


def seating_corner(mats):
    """In front of the green wall: a round stone fountain ringed with rocks and ferns, and a lounge chair."""
    c = collection('Corner')
    stone, rock, water = stone_mat('Stone', (0.2, 0.19, 0.17)), stone_mat('Rock', (0.16, 0.15, 0.13)), water_mat()
    fx, fy = HALF_W - 2.6, 1.6
    cylinder('Basin', 1.05, 0.48, (fx, fy, 0), stone, c, verts=64)
    cylinder('BasinWater', 0.93, 0.02, (fx, fy, 0.42), water, c, verts=64)
    cylinder('Pedestal', 0.16, 0.95, (fx, fy, 0.4), stone, c, verts=32, r2=0.22)
    cylinder('TopBowl', 0.42, 0.14, (fx, fy, 1.3), stone, c, verts=48, r2=0.24)
    cylinder('TopWater', 0.37, 0.015, (fx, fy, 1.41), water, c, verts=48)
    for k in range(26):  # rocks round the basin
        a = k / 26 * math.tau + random.uniform(-0.08, 0.08)
        rr = 1.18 + random.uniform(0, 0.15)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=random.uniform(0.12, 0.2), location=(fx + math.cos(a) * rr, fy + math.sin(a) * rr, 0.06))
        r = bpy.context.object
        r.scale = (1, random.uniform(0.7, 1), random.uniform(0.5, 0.75))
        r.rotation_euler = (0, 0, random.uniform(0, math.tau))
        r.data.materials.append(rock)
        d = r.modifiers.new('Rough', 'DISPLACE')
        d.texture = bpy.data.textures.get('RockNoise') or bpy.data.textures.new('RockNoise', 'CLOUDS')
        d.strength = 0.05
        bpy.ops.object.shade_smooth()
        link(r, c)
    for k in range(10):  # ferns tucked between the rocks
        a = k / 10 * math.tau + 0.2
        place(random.choice(['fern_02', 'calathea_orbifolia_01']), (fx + math.cos(a) * 1.45, fy + math.sin(a) * 1.45, 0), c, height=random.uniform(0.45, 0.7))
    # Lounge chair angled towards the hall, a side basket of plants
    place('mid_century_lounge_chair', (HALF_W - 1.7, -1.9, 0), c, rot=math.radians(150), height=0.82)
    place('wicker_basket_01', (HALF_W - 2.6, -1.3, 0), c, width=0.45)
    potted((HALF_W - 2.6, -2.6, 0), c, 'potted_plant_01', 1.25, pot_r=0.24, pot='terracotta', mats=mats)


def trees_outside():
    """Trees and shrubs round the greenhouse, so the glass looks out on greenery, not an empty horizon."""
    c = collection('Outside')
    spots = []
    for k in range(40):
        a = random.uniform(0, math.tau)
        d = random.uniform(14, 34)
        x, y = math.cos(a) * d * 1.1, math.sin(a) * d * 1.3
        if abs(x) < HALF_W + 3 and abs(y) < HALF_L + 3:
            continue
        spots.append((x, y))
    for x, y in spots:
        place(random.choice(['island_tree_02', 'tree_small_02', 'tree_small_02']), (x, y, -0.1), c, height=random.uniform(6, 11))
    for k in range(60):  # low shrubs close to the glass
        side = random.choice([-1, 1])
        if random.random() < 0.5:
            x, y = side * (HALF_W + random.uniform(1.2, 4)), random.uniform(-HALF_L, HALF_L)
        else:
            x, y = random.uniform(-HALF_W, HALF_W), side * (HALF_L + random.uniform(1.2, 4))
        place('shrub_02', (x, y, -0.1), c, height=random.uniform(0.9, 1.8))


def cameras():
    shots = {
        'entrance': ((-0.2, -9.8, 1.62), (0, 2, 2.4), 20),
        'signpost': ((-1.0, -9.6, 1.62), (-3.4, -4.8, 1.9), 26),
        'greenwall': ((-1.0, -4.6, 1.62), (7.6, 0.3, 2.2), 24),
        'display': ((3.4, -4.0, 1.62), (0, 1, 2.0), 22),
    }
    cams = {}
    for name, (loc, target, lens) in shots.items():
        cam = bpy.data.cameras.new(name)
        cam.lens = lens
        o = bpy.data.objects.new(f'Cam_{name}', cam)
        o.location = loc
        d = Vector(target) - Vector(loc)
        o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
        bpy.context.scene.collection.objects.link(o)
        cams[name] = o
    return cams


def main():
    reset()
    mats = {
        'steel': principled('Steel', (0.025, 0.027, 0.028, 1), 0.42, 0.85),
        'glass': glass_mat(),
        'white': principled('WhiteRender', (0.86, 0.85, 0.82, 1), 0.8),
        'floor': stone_floor(),
        'ground': principled('Ground', (0.18, 0.24, 0.12, 1), 0.95),
        'oak': textured('Oak', 'oak_veneer_01', tile=1.2, rough_mul=0.9),
        'oak_dark': textured('OakDark', 'oak_veneer_01', tile=1.0, rough_mul=0.9, tint=(0.36, 0.22, 0.12, 1)),
        'planks': textured('Planks', 'wood_planks', tile=1.4, rough_mul=0.85, tint=(0.62, 0.42, 0.26, 1)),
        'pot_white': glaze('PotWhite', (0.78, 0.77, 0.73, 1)),
        'pot_cream': glaze('PotCream', (0.72, 0.66, 0.56, 1)),
        'head_core': principled('HeadCore', (0.04, 0.07, 0.03, 1), 0.9),
        'pot_grey': glaze('PotGrey', (0.2, 0.21, 0.21, 1), rough=0.42),
        'pot_terracotta': principled('PotTerracotta', (0.52, 0.24, 0.13, 1), 0.7),
        'soil': principled('Soil', (0.06, 0.04, 0.03, 1), 1.0),
        'led': principled('LED', (1, 0.8, 0.5, 1), 0.5, 0, (1, 0.72, 0.38, 1), 18),
        'ring': principled('Ring', (1, 0.85, 0.6, 1), 0.5, 0, (1, 0.78, 0.45, 1), 22),
        'letters': principled('Letters', (1, 0.97, 0.9, 1), 0.4, 0, (1, 0.9, 0.72, 1), 14),
        'leaf_glow': principled('LeafGlow', (0.3, 0.8, 0.1, 1), 0.4, 0, (0.35, 0.95, 0.08, 1), 9),
        'cream': principled('Cream', (0.95, 0.9, 0.8, 1), 0.6),
        'moss': principled('Moss', (0.05, 0.12, 0.03, 1), 1.0),
        'neon': principled('Neon', (1, 0.6, 0.15, 1), 0.4, 0, (1, 0.5, 0.08, 1), 14),
        'hyd_pink': principled('HydPink', (0.82, 0.12, 0.38, 1), 0.65),
        'hyd_magenta': principled('HydMagenta', (0.72, 0.1, 0.38, 1), 0.65),
        'hyd_blue': principled('HydBlue', (0.12, 0.2, 0.8, 1), 0.65),
        'hyd_purple': principled('HydPurple', (0.38, 0.12, 0.72, 1), 0.65),
        'hyd_white': principled('HydWhite', (0.9, 0.9, 0.86, 1), 0.65),
    }
    global FLORETS
    FLORETS = bpy.data.textures.new('Florets', 'VORONOI')
    FLORETS.noise_scale = 0.018
    load_library(['potted_plant_01', 'potted_plant_02', 'potted_plant_04', 'calathea_orbifolia_01', 'anthurium_botany_01', 'fern_02',
                  'periwinkle_plant', 'flower_gazania', 'flower_ursinia', 'hanging_industrial_lamp', 'watering_can_metal_01', 'wooden_crate_01', 'planter_pot_clay',
                  'island_tree_02', 'tree_small_02', 'shrub_02', 'mid_century_lounge_chair', 'wicker_basket_01'])
    make_pots(mats)
    make_florets()
    world_and_sun()
    structure(mats)
    central_display(mats)
    hanging_sign(mats)
    signpost(mats)
    shelving(mats)
    green_wall(mats)
    lamps_and_plants(mats)
    seating_corner(mats)
    trees_outside()
    cams = cameras()
    os.makedirs(os.path.join(ROOT, 'export'), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'export', 'main_hall.blend'))
    os.makedirs(os.path.join(ROOT, 'renders'), exist_ok=True)
    for name, cam in cams.items():
        if SHOT not in ('all', name):
            continue
        bpy.context.scene.camera = cam
        bpy.context.scene.render.filepath = os.path.join(ROOT, 'renders', f'main_hall_{name}{"_quick" if QUICK else ""}.png')
        bpy.ops.render.render(write_still=True)
        print('RENDERED', bpy.context.scene.render.filepath)


if __name__ == '__main__':
    main()
