"""
Turns a rendered scene (export/<name>.blend) into a light GLB for the website.

    /Applications/Blender.app/Contents/MacOS/Blender -b virtual-store-3d/export/store.blend -P virtual-store-3d/scripts/export_web.py -- --scene store
    (--scene main_hall for the earlier single hall)

What it does:
  * hydrangea heads: rebuilt from simple petals (far fewer triangles), one mesh per colour
  * every plant model slimmed to a few thousand triangles; repeated plants stay shared (GPU instancing)
  * glass becomes simple see-through glass; textures shrink to 1024 px, saved as WebP; Draco compression
  * markers for the website: product spots (slot_hall_##), the start position, colliders (JSON)
Output: apps/frontend/public/store3d/main_hall.glb and main_hall.json
"""
import json
import math
import os
import sys

import bpy

sys.stdout.reconfigure(line_buffering=True)  # progress shows in the log as it happens
from mathutils import Vector

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SCENE = ARGS[ARGS.index('--scene') + 1] if '--scene' in ARGS else 'main_hall'
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.normpath(os.path.join(ROOT, '..', 'apps', 'frontend', 'public', 'store3d'))
MOBILE = '--mobile' in ARGS      # the lighter model phones load: slimmer plants, smaller pictures
NAME = f'{SCENE}_mobile' if MOBILE else SCENE
MAX_TEX = 512 if MOBILE else 1024
DECOR_TRIS = 5000 if MOBILE else 9000   # carved / solid decor (fountain, urns, sofas, rattan chairs): cut harder it shatters
PLANT_TRIS = 700 if MOBILE else 1500   # small plants (shelves, wall, bushes): small on screen, used hundreds of times
MIN_KEEP = 0.06 if MOBILE else 0.12    # never cut a plant below this share of its triangles: leaves tear into spikes
HERO_TRIS = 1200 if MOBILE else 2500   # big floor plants you walk right past
POT_TRIS = 400 if MOBILE else None     # phones: smooth pots need far fewer sides on a small screen
LIGHTMAP_SCALE = 0.5 if MOBILE else 1.0
BAKE_SAMPLES = 384
REBAKE = '--rebake' in ARGS       # bake the light again even if a saved bake exists
TREE_TRIS = 25000 if MOBILE else 60000   # the two framing trees by the road (the far ones go into the sky)
SHRUB_TRIS = 400         # low shrubs outside
HALF_W, HALF_L = 8.0, 11.0
DISPLAY = Vector((0, 1.0, 0))


def tris(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons) if o.type == 'MESH' else 0


def select_only(objs):
    for o in bpy.context.view_layer.objects:
        if o is not None:
            o.select_set(False)
    for o in objs:
        o.select_set(True)
    if objs:
        bpy.context.view_layer.objects.active = objs[0]


# 1 ── Hydrangeas: low-poly florets, fewer of them ────────────────────────────────────────────
def simplify_florets():
    for proto in [o for o in bpy.data.objects if o.name.startswith('Floret_')]:
        mat = proto.data.materials[0]
        me = bpy.data.meshes.new(proto.name + '_web')
        verts, faces = [], []
        for k in range(4):  # four flat diamond petals
            a = k * math.pi / 2
            c, s = math.cos(a), math.sin(a)
            base = len(verts)
            for (px, py) in ((0, 0), (0.012, -0.006), (0.022, 0), (0.012, 0.006)):
                verts.append((px * c - py * s, px * s + py * c, 0.0015))
            faces.append((base, base + 1, base + 2, base + 3))
        me.from_pydata(verts, [], faces)
        me.materials.append(mat)
        proto.data = me
    for ng in bpy.data.node_groups:
        if ng.name.startswith('Florets_'):
            for n in ng.nodes:
                if n.type == 'DISTRIBUTE_POINTS_ON_FACES':
                    n.inputs['Density'].default_value = 900
            # Make the florets real geometry, so converting the head to a mesh keeps them.
            out = next(n for n in ng.nodes if n.type == 'GROUP_OUTPUT')
            src = out.inputs['Geometry'].links[0].from_socket
            realize = ng.nodes.new('GeometryNodeRealizeInstances')
            ng.links.new(src, realize.inputs['Geometry'])
            ng.links.new(realize.outputs['Geometry'], out.inputs['Geometry'])


def bake_heads():
    """Apply the floret modifier on every head, then merge heads by colour into one mesh each."""
    heads = [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'NODES' for m in o.modifiers)]
    show_library(True)  # the florets live there
    bpy.context.view_layer.update()
    by_colour = {}
    for h in heads:
        select_only([h])
        colour = next(m.node_group.name for m in h.modifiers if m.type == 'NODES').split('_', 1)[1]
        bpy.ops.object.convert(target='MESH')  # applies modifiers and realises the florets
        by_colour.setdefault(colour, []).append(bpy.context.object)
    for colour, objs in by_colour.items():
        select_only(objs)
        bpy.ops.object.join()
        bpy.context.object.name = f'Hydrangea_{colour}'
    show_library(False)
    print('WEB hydrangea meshes', {k: len(v) for k, v in by_colour.items()})


# 2 ── Slim the shared plant models (in the LIB collection) ───────────────────────────────────
def thin_bushes():
    """Each hydrangea sits on ~9 leaf clumps; on the web 3 do (the flower heads cover the rest)."""
    removed = 0
    objs = [o for name in ('Display', 'Plaza', 'Facade') if bpy.data.collections.get(name) for o in bpy.data.collections[name].objects]
    for i, o in enumerate(sorted([o for o in objs if o.instance_type == 'COLLECTION' and o.name.startswith(('periwinkle', 'calathea'))], key=lambda o: o.name)):
        if i % 3:
            bpy.data.objects.remove(o)
            removed += 1
    print('WEB thinned bush clumps', removed)


def show_library(show=True):
    """Include (or exclude) the LIB collection and every collection inside it in the view layer."""
    def walk(lc):
        lc.exclude = not show
        for ch in lc.children:
            walk(ch)
    lib = bpy.context.view_layer.layer_collection.children['LIB']
    if show:
        walk(lib)
    else:
        lib.exclude = True


def decimate_library():
    lib = bpy.data.collections.get('LIB')
    # Bake modifiers (thickness, rounded edges) into the shared library meshes first, so every copy stays shared.
    show_library(True)
    for o in list(lib.all_objects):
        if o.type == 'MESH' and o.modifiers:
            select_only([o])
            for mod in list(o.modifiers):
                try:
                    bpy.ops.object.modifier_apply(modifier=mod.name)
                except RuntimeError as e:
                    print('WEB modifier failed', o.name, e)
    show_library(False)
    done = set()
    for o in lib.all_objects:
        if o.type != 'MESH' or o.data in done:
            continue
        done.add(o.data)
        t = tris(o)
        budget = (SHRUB_TRIS if 'shrub' in o.name else TREE_TRIS if any(k in o.name for k in ('tree', 'island'))
                  else HERO_TRIS if any(k in o.name for k in ('potted_plant_01', 'pachira', 'lounge')) else PLANT_TRIS)
        if POT_TRIS and o.name.startswith(('pot_', 'planter_pot', 'v_pot')) and t > POT_TRIS:
            budget = POT_TRIS
        decor = any(cl.name.startswith(('v_corner_', 'v_lounge_sofa', 'v_lounge_table_0')) for cl in o.users_collection)
        if decor:
            budget = DECOR_TRIS
        if t > budget:
            # Decimate works on the object; the mesh data is shared, so every instance gets the slimmer version.
            m = o.modifiers.new('Slim', 'DECIMATE')
            is_outdoor = any(k in o.name for k in ('tree', 'island', 'shrub'))
            m.ratio = budget / t if decor else max(budget / t, 0.0005 if is_outdoor else MIN_KEEP)
            m.use_collapse_triangulate = True
            # Build the slimmer mesh from the evaluated object and swap it in for every user: modifier_apply
            # refuses a mesh shared by several objects (e.g. a mint template behind several products).
            show_library(True)
            dg = bpy.context.evaluated_depsgraph_get()
            try:
                slim = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
                o.modifiers.remove(m)
                old = o.data
                old.user_remap(slim)
                slim.name = old.name
            except RuntimeError as e:
                o.modifiers.remove(m)
                print('WEB slim failed', o.name, e)
            show_library(False)
            print('WEB slim', o.name, t, '->', tris(o))


# 3 ── Real objects instead of collection instances (mesh data stays shared) ────────────────
def make_instances_real():
    empties = [o for o in bpy.context.view_layer.objects if o.instance_type == 'COLLECTION']
    show_library(True)
    select_only(empties)
    bpy.ops.object.duplicates_make_real(use_base_parent=False, use_hierarchy=False)
    for e in empties:
        bpy.data.objects.remove(e)
    show_library(False)


def convert_text_and_curves():
    objs = [o for o in bpy.context.scene.objects if o is not None and o.type in ('FONT', 'CURVE')]
    for o in objs:
        if o.hide_render:
            bpy.data.objects.remove(o)
            continue
        if o.type == 'FONT':
            o.data.resolution_u = 2 if MOBILE else 3       # letters with fewer curve segments: same look at sign size, far fewer triangles
            o.data.bevel_depth = 0
        select_only([o])
        bpy.ops.object.convert(target='MESH')
    # Displacement on rocks etc. becomes real geometry
    in_layer = set(bpy.context.view_layer.objects)
    for o in [o for o in bpy.context.scene.objects if o is not None and o.type == 'MESH' and o.modifiers and o in in_layer]:
        select_only([o])
        bpy.ops.object.convert(target='MESH')


# 4 ── Materials the browser renders well ───────────────────────────────────────────────────
def web_glass():
    g = bpy.data.materials.get('Glass')
    web = bpy.data.materials.new('GlassWeb')
    web.use_nodes = True
    b = web.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.85, 0.95, 0.95, 1)
    b.inputs['Roughness'].default_value = 0.05
    b.inputs['Alpha'].default_value = 0.12
    web.surface_render_method = 'BLENDED'
    for o in bpy.data.objects:
        if o.type == 'MESH':
            for slot in o.material_slots:
                if slot.material == g:
                    slot.material = web


def shrink_textures():
    for img in bpy.data.images:
        if img.name.startswith('Lightmap_'):
            continue  # sized on purpose (bake_light)
        cap = MAX_TEX * 2 if img.name.startswith(('SeedSheet_', 'ProductSheet_')) else MAX_TEX  # packet names must stay readable
        if img.size[0] > cap:
            img.scale(cap, int(img.size[1] * cap / img.size[0]))


# 4b ── Node-made colours don't survive export: bake the floor, fix the rest to flat colours ──
def bake_floor():
    """The floor's tiles are made by nodes; bake them into an image on a simple, UV-mapped plane."""
    old = bpy.data.objects['Floor']
    mat = old.material_slots[0].material
    pts = [old.matrix_world @ Vector(c) for c in old.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), max(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    me = bpy.data.meshes.new('FloorWeb')
    me.from_pydata([(lo.x, lo.y, lo.z), (hi.x, lo.y, lo.z), (hi.x, hi.y, lo.z), (lo.x, hi.y, lo.z)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name='UVMap')
    for i, co in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = co
    floor = bpy.data.objects.new('Floor', me)
    old.users_collection[0].objects.link(floor)
    bpy.data.objects.remove(old)
    me.materials.append(mat)
    img = bpy.data.images.new('FloorBaked', 1024 if MOBILE else 2048, 1408 if MOBILE else 2816)
    nt = mat.node_tree
    node = nt.nodes.new('ShaderNodeTexImage')
    node.image = img
    nt.nodes.active = node
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 4
    s.render.bake.use_pass_direct = False
    s.render.bake.use_pass_indirect = False
    s.render.bake.use_pass_color = True
    select_only([floor])
    bpy.ops.object.bake(type='DIFFUSE')
    img.pack()
    web = bpy.data.materials.new('FloorWeb')
    web.use_nodes = True
    b = web.node_tree.nodes['Principled BSDF']
    t = web.node_tree.nodes.new('ShaderNodeTexImage')
    t.image = img
    web.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.42
    floor.material_slots[0].material = web
    print('WEB floor baked')


def flatten_procedural():
    """Materials coloured by nodes the web can't read get one flat, representative colour."""
    flat = {'Stone': (0.2, 0.19, 0.17), 'Rock': (0.16, 0.15, 0.13), 'StepStone': (0.3, 0.29, 0.27), 'Boulder': (0.33, 0.32, 0.3), 'Floret_pink': (0.8, 0.07, 0.28),
            'Floret_magenta': (0.58, 0.01, 0.2), 'Floret_blue': (0.07, 0.16, 0.78), 'Floret_purple': (0.3, 0.06, 0.62),
            'Floret_white': (0.84, 0.86, 0.74)}
    for m in bpy.data.materials:
        rgb = flat.get(m.name.split('_LM_')[0])
        if not rgb or not m.use_nodes:
            continue
        b = m.node_tree.nodes['Principled BSDF']
        for link in list(b.inputs['Base Color'].links):
            m.node_tree.links.remove(link)
        b.inputs['Base Color'].default_value = (*rgb, 1)


# 4c ── Baked light: Cycles' sun, sky and lamp light (with every shadow) saved into pictures ──
# The big plain surfaces (floor, street, tables, wall bases, the round display) get a light map: how much
# light reaches each spot, worked out once in Blender with the full-detail plants and trees casting shadows.
# The browser shows those surfaces with this light instead of lighting them live (no live shadows needed).
# The light map travels in the material's emission slot on a second UV map; the website moves it to the
# light-map slot (loadHall.ts) and multiplies by `lightmap` from the JSON.
BAKE_GROUPS = {
    # name: (object base names, light-map size in px (w, h), how its UVs are made)
    'floor': ({'Floor'}, (1536, 2048), 'copy'),
    'fixtures': ({'TableTop', 'TableShelf', 'TableRiser', 'Platform', 'HangPost', 'HangBar', 'Step', 'Tier1', 'Tier2',
                  'Core', 'Base_-1', 'Base_1', 'Base_back', 'Base_front_-1', 'Base_front_1', 'WallBacking', 'Canopy',
                  'Mat', 'Pedestal', 'SignBoard',
                  # shop front: roofs (dark top, cedar soffit), wings, the walnut gable sign
                  'PavRoof_-1', 'PavRoof_1', 'PavBack_-1', 'PavBack_1', 'WingRoof_-1', 'WingRoof_1', 'WingFloor_-1',
                  'WingFloor_1', 'WingBack_-1', 'WingBack_1', 'Base_wing_-1', 'Base_wing_1', 'Base_wingside_-1',
                  'Base_wingside_1', 'GableBoard', 'FrontPost',
                  # entrance: landing, steps, plinths, foundations, canopy, planters
                  'Landing', 'EntryStep', 'Plinth_front_-1', 'Plinth_front_1', 'Foundation', 'Foundation_wing_-1',
                  'Foundation_wing_1', 'CanopyRoof',
                  # left wing: stone wall and planter bed
                  'StoneWall', 'PlanterBed', 'BedCap', 'BedSoil',
                  # right wing: directory board, flower bed, boulder
                  'DirectoryBoard', 'FlowerBed', 'FlowerBedCap', 'FlowerSoil', 'Boulder', 'TreePit'}, (2048, 2048), 'smart'),
    'street': ({'Road', 'Pavement', 'FarPavement', 'Kerb', 'Joint', 'Dash', 'EdgeLine', 'Ground'}, (2048, 2048), 'top'),
}
# The street map covers this patch seen from above (Blender x0, y0, x1, y1): the road, the forecourt, round the sides.
STREET_PATCH = (-32.0, -38.0, 32.0, 26.0)
BAKE_DIR = os.path.join(ROOT, 'export', 'bakes')


def base_name(o):
    import re
    return re.sub(r'(\.\d+)+$', '', o.name)


def join_group(gname, names):
    lib = {o.name for o in bpy.data.collections['LIB'].all_objects} if bpy.data.collections.get('LIB') else set()
    objs = [o for o in bpy.context.view_layer.objects
            if o is not None and o.type == 'MESH' and base_name(o) in names and o.name not in lib and not o.hide_render]
    if not objs:
        return None
    for o in objs:
        if o.modifiers:
            select_only([o])
            bpy.ops.object.convert(target='MESH')
        if o.data.users > 1:
            o.data = o.data.copy()
    select_only(objs)
    if len(objs) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = f'Baked_{gname}'
    print('WEB bake group', gname, len(objs), 'objects', tris(ob), 'triangles')
    return ob


def lightmap_uvs(ob, how):
    me = ob.data
    if 'UVMap' not in me.uv_layers and how == 'copy':
        raise RuntimeError(f'{ob.name}: no UVMap to copy')
    lm = me.uv_layers.new(name='Lightmap')
    if how == 'copy':
        src = me.uv_layers['UVMap']
        for i, d in enumerate(src.data):
            lm.data[i].uv = d.uv
    elif how == 'top':
        x0, y0, x1, y1 = STREET_PATCH
        mw = ob.matrix_world
        for poly in me.polygons:
            for li in poly.loop_indices:
                co = mw @ me.vertices[me.loops[li].vertex_index].co
                lm.data[li].uv = ((co.x - x0) / (x1 - x0), (co.y - y0) / (y1 - y0))
    else:
        me.uv_layers.active = lm
        select_only([ob])
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.005, area_weight=0.0,
                                 correct_aspect=True, scale_to_bounds=False)
        bpy.ops.object.mode_set(mode='OBJECT')
    # Materials keep reading their own pictures from the first UV map
    me.uv_layers.active = me.uv_layers[0]
    for i, l in enumerate(me.uv_layers):
        l.active_render = i == 0


def own_materials(ob, gname):
    """The group gets its own copies of its materials, so the light map only lands on these surfaces."""
    for slot in ob.material_slots:
        if slot.material:
            m = slot.material.copy()
            m.name = f'{slot.material.name}_LM_{gname}'
            slot.material = m


def bake_group(ob, gname, size):
    """Light only (no surface colour), straight into a float picture; saved so later runs (and the phone
    export) can skip the slow part. Returns linear RGB pixels, shape (h, w, 3)."""
    import numpy as np
    w, h = size
    path = os.path.join(BAKE_DIR, f'{gname}.exr')
    # A saved bake only fits the exact surfaces it was made for: compare a fingerprint of them.
    me = ob.data
    stamp = {'faces': len(me.polygons), 'verts': len(me.vertices), 'size': list(size),
             'area': round(sum(f.area for f in me.polygons), 2)}
    stamp_path = path.replace('.exr', '.json')
    same = os.path.exists(stamp_path) and json.load(open(stamp_path)) == stamp
    if os.path.exists(path) and same and not REBAKE:
        img = bpy.data.images.load(path)
        print('WEB bake reused', path)
    else:
        img = bpy.data.images.new(f'Bake_{gname}', w, h, float_buffer=True)
        nodes = []
        for slot in ob.material_slots:
            nt = slot.material.node_tree
            n = nt.nodes.new('ShaderNodeTexImage')
            n.image = img
            nt.nodes.active = n
            nodes.append((nt, n))
        s = bpy.context.scene
        s.render.engine = 'CYCLES'
        prefs = bpy.context.preferences.addons['cycles'].preferences
        try:  # the Mac's GPU: minutes instead of hours
            prefs.compute_device_type = 'METAL'
            prefs.get_devices()
            for d in prefs.devices:
                d.use = True
            s.cycles.device = 'GPU'
        except Exception:
            s.cycles.device = 'CPU'
        s.cycles.samples = BAKE_SAMPLES
        s.render.bake.use_pass_direct = True
        s.render.bake.use_pass_indirect = True
        s.render.bake.use_pass_color = False
        s.render.bake.margin = 12
        s.render.bake.target = 'IMAGE_TEXTURES'
        s.render.bake.use_clear = True
        ob.data.uv_layers.active = ob.data.uv_layers['Lightmap']
        select_only([ob])
        import time

        def lit(im):
            """True when the bake holds some light (RGB only: alpha is always 1)."""
            px = np.empty(w * h * 4, dtype=np.float32)
            im.pixels.foreach_get(px)
            return float(px.reshape(-1, 4)[::97, :3].mean()) > 1e-4
        t0 = time.time()
        try:
            bpy.ops.object.bake(type='DIFFUSE', uv_layer='Lightmap')
            ok = True
        except RuntimeError as err:
            print('WEB bake failed on', s.cycles.device, err)
            ok = False
        if ok:  # a GPU that runs out of memory can hand back an all-black picture without an error
            ok = lit(img)
        if not ok and s.cycles.device == 'GPU':
            print('WEB bake came out black on the GPU: baking', gname, 'on the CPU instead (slower)')
            s.cycles.device = 'CPU'
            bpy.ops.object.bake(type='DIFFUSE', uv_layer='Lightmap')
            ok = lit(img)
        if not ok:
            raise RuntimeError(f'lightmap bake for {gname} came out black; not saving it')
        print('WEB baked', gname, f'{time.time() - t0:.0f}s')
        ob.data.uv_layers.active = ob.data.uv_layers[0]
        for nt, n in nodes:
            nt.nodes.remove(n)
        os.makedirs(BAKE_DIR, exist_ok=True)
        img.filepath_raw = path
        img.file_format = 'OPEN_EXR'
        img.save()
        json.dump(stamp, open(stamp_path, 'w'))
    iw, ih = img.size
    px = np.array(img.pixels[:], dtype=np.float32).reshape(ih, iw, 4)[:, :, :3]
    bpy.data.images.remove(img)
    # Soften the last of the render grain (shadows here are soft anyway); bake margins keep islands apart.
    for _ in range(2):
        pad = np.pad(px, ((1, 1), (1, 1), (0, 0)), mode='edge')
        px = (pad[:-2, 1:-1] + pad[2:, 1:-1] + pad[1:-1, :-2] + pad[1:-1, 2:] + 4 * px) / 8
    return px


def attach_lightmap(ob, gname, px, scale):
    """Store light / scale as an sRGB picture and hang it on the emission slot through the Lightmap UVs."""
    import numpy as np
    h, w, _ = px.shape
    lin = np.clip(px / scale, 0, 1)
    srgb = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * np.power(lin, 1 / 2.4) - 0.055)
    if LIGHTMAP_SCALE != 1:
        f = int(round(1 / LIGHTMAP_SCALE))
        srgb = srgb[: h // f * f, : w // f * f].reshape(h // f, f, w // f, f, 3).mean(axis=(1, 3))
        h, w = srgb.shape[:2]
    rgba = np.concatenate([srgb, np.ones((h, w, 1), np.float32)], axis=2)
    img = bpy.data.images.new(f'Lightmap_{gname}', w, h)
    img.pixels.foreach_set(rgba.astype(np.float32).ravel())
    img.pack()
    for slot in ob.material_slots:
        nt = slot.material.node_tree
        b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        if b is None:
            continue
        uv = nt.nodes.new('ShaderNodeUVMap')
        uv.uv_map = 'Lightmap'
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = img
        tex.extension = 'EXTEND'
        nt.links.new(uv.outputs['UV'], tex.inputs['Vector'])
        for link in list(b.inputs['Emission Color'].links):
            nt.links.remove(link)
        nt.links.new(tex.outputs['Color'], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = 1.0


def bake_light():
    """Bake every group; one shared scale so the brightest (sunlit) spots just fit in 8-bit pictures."""
    import numpy as np
    baked = []
    for gname, (names, size, how) in BAKE_GROUPS.items():
        ob = join_group(gname, names)
        if ob is None:
            print('WEB bake group empty', gname)
            continue
        lightmap_uvs(ob, how)
        own_materials(ob, gname)
        px = bake_group(ob, gname, size)
        baked.append((ob, gname, px))
    # Sunlit pavement is the brightest; leave a little room above the 99.8th percentile.
    lum = np.concatenate([(px @ np.array([0.2126, 0.7152, 0.0722], np.float32)).ravel() for _, _, px in baked])
    scale = float(np.percentile(lum[lum > 1e-4], 99.8)) * 1.1
    for ob, gname, px in baked:
        attach_lightmap(ob, gname, px, scale)
    print('WEB light-map scale', round(scale, 3))
    return round(scale, 4)


# 5 ── Markers for the website ──────────────────────────────────────────────────────────────
def to_web(v):
    """Blender (x, y, z) → glTF / three.js (x, z, -y)."""
    return [round(v[0], 3), round(v[2], 3), round(-v[1], 3)]


def markers():
    slots = []
    # Round the display: front of the lower tier and the upper tier
    for i, deg in enumerate(range(-150, -30, 20)):
        a = math.radians(deg)
        slots.append(DISPLAY + Vector((math.cos(a) * 2.25, math.sin(a) * 2.25, 0.95)))
    for i, deg in enumerate(range(-130, -50, 25)):
        a = math.radians(deg)
        slots.append(DISPLAY + Vector((math.cos(a) * 1.45, math.sin(a) * 1.45, 1.55)))
    # Shelves nearest the entrance, both sides, eye level
    for y in (-8.6, -5.8, -3.0):
        slots.append(Vector((-HALF_W + 0.75, y, 1.45)))
    for y in (-8.2, -5.4):
        slots.append(Vector((HALF_W - 0.75, y, 1.45)))
    colliders = []
    for o in list(bpy.context.scene.objects):
        if o is None or o.type != 'MESH':
            continue
        n = o.name
        if n.startswith(('Board', 'EndPanel', 'Tier1', 'Step', 'Basin', 'Post', 'Base_', 'Pot')) or n.startswith('potted_plant_01'):
            pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
            lo = Vector((min(p.x for p in pts), min(p.y for p in pts)))
            hi = Vector((max(p.x for p in pts), max(p.y for p in pts)))
            if (hi - lo).length > 0.05 and min(p.z for p in pts) < 1.2:
                # three.js: x stays, z = -y
                colliders.append([round(lo.x, 2), round(-hi.y, 2), round(hi.x, 2), round(-lo.y, 2)])
    data = {
        'name': 'Main hall',
        'spawn': {'position': to_web((0, -9.6, 1.6)), 'yaw': 0},
        'bounds': [-HALF_W + 0.4, -(HALF_L - 0.4), HALF_W - 0.4, HALF_L - 0.4],  # minX, minZ, maxX, maxZ
        'slots': [to_web(s) for s in slots],
        'signs': {f'Board_{i}': z for i, z in enumerate(['indoor', 'flowering', 'accessories', 'seeds'])},
        'colliders': colliders,
    }
    return data


def store_markers():
    """Where things are, for the website (three.js coordinates: x, height, z = -Blender y)."""
    lay = json.load(open(os.path.join(ROOT, 'export', 'store_layout.json')))
    hw, hl, door = lay['building']['halfWidth'], lay['building']['halfLength'], lay['building']['door']
    tw, td = lay['table']['w'], lay['table']['d']
    rect = lambda x0, y0, x1, y1: [round(min(x0, x1), 2), round(-max(y0, y1), 2), round(max(x0, x1), 2), round(-min(y0, y1), 2)]
    colliders = []
    t = 0.2
    # Walls: sides, back, and the front either side of the doorway
    colliders += [rect(-hw - t, -hl, -hw + t, hl), rect(hw - t, -hl, hw + t, hl), rect(-hw, hl - t, hw, hl + t),
                  rect(-hw, -hl - t, -door / 2, -hl + t), rect(door / 2, -hl - t, hw, -hl + t)]
    # Glass wings either side of the shop front (closed rooms you look into)
    ww, wd = lay['building'].get('wingWidth'), lay['building'].get('wingDepth')
    if ww:
        for side in (-1, 1):
            colliders.append(rect(side * hw, -hl - 0.2, side * (hw + ww + 0.5), -hl + wd))
    # Sofa corners either side of the doors (sofa, coffee table and plants)
    for x0, y0, x1, y1 in lay.get('seating', []):
        colliders.append(rect(x0, y0, x1, y1))
    # Trunks of the trees framing the front
    for tx, ty in lay.get('trees', []):
        colliders.append(rect(tx - 0.5, ty - 0.5, tx + 0.5, ty + 0.5))
    # Entrance steps: the landing is level with the shop floor, the forecourt `drop` lower.
    # Either side of the steps the raised plinth/beds can't be walked on.
    st = lay.get('steps')
    steps = None
    if st:
        edge = hl + st['landing']
        steps = {'from': round(edge, 3), 'to': round(edge + (st['count'] - 1) * st['run'], 3), 'drop': st['drop']}
        for side in (-1, 1):
            colliders.append(rect(side * st['half'], -edge, side * (hw + 7.0), -hl))
    tables = []
    for tb in lay['tables']:
        x, y = tb['x'], tb['y']
        if tb.get('facing') == 'x':   # a stepped stand against the left wall, facing the aisle (+x)
            d, l = tb['depth'], tb['length']
            colliders.append(rect(x - d / 2, y - l / 2, x + d / 2 + 0.1, y + l / 2))
            tables.append({'slug': tb['slug'], 'name': tb['name'], 'parent': tb['parent'], 'parentName': tb['parentName'],
                           'center': to_web((x, y, 1.0)), 'front': to_web((x + d / 2 + 0.9, y, 0))})
            continue
        if tb.get('round'):
            colliders.append(rect(x - 2.55, y - 2.55, x + 2.55, y + 2.55))
            ext = 2.55
        else:
            past = 0.65 if tb['slug'] == 'garden-tools' else 0.0   # the lawn mower stands at that table's end
            colliders.append(rect(x - tw / 2 - past, y - td / 2 - 0.2, x + tw / 2, y + td / 2 + 0.1))
            ext = td / 2
        tables.append({'slug': tb['slug'], 'name': tb['name'], 'parent': tb['parent'], 'parentName': tb['parentName'],
                       'center': to_web((x, y, 1.0)),
                       # where the "See" button appears: standing in front of the table
                       'front': to_web((x, y - ext - 0.9, 0))})
    # Fountain, planters outside, big floor plants, lamp posts
    for o in bpy.context.scene.objects:
        if o is None or o.type != 'MESH':
            continue
        if any(c.name == 'LIB' or c.name.startswith('v_') for c in o.users_collection):
            continue  # library pieces wait at the origin; only placed copies stand in the way
        if o.name.startswith(('Basin', 'Planter_', 'LampPost', 'EntrancePot', 'CanopyPost', 'Boulder')) or o.name.startswith('potted_plant_01'):
            pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
            if min(p.z for p in pts) < 1.0:
                colliders.append(rect(min(p.x for p in pts), min(p.y for p in pts), max(p.x for p in pts), max(p.y for p in pts)))
        elif o.name == 'PondWater':   # the water garden: pond, rocks and lantern back to the glass
            pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
            colliders.append(rect(-hw, min(p.y for p in pts) - 1.6, max(p.x for p in pts), max(p.y for p in pts) + 1.1))
        elif o.name.startswith('BenchSlat'):
            pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
            colliders.append(rect(min(p.x for p in pts) - 0.05, min(p.y for p in pts), max(p.x for p in pts) + 0.35, max(p.y for p in pts)))
    street = lay['street']
    return {
        'name': 'EcoTrivia store',
        'sky': 'store_sky.hdr',
        # Across the road on the far pavement, where the whole shop front (roof included) is in view
        'spawn': {'position': to_web((0, street - 16.5, 1.6 - (st['drop'] if st else 0))), 'yaw': 0},
        'bounds': [-hw - 9, -(hl - 0.4), hw + 9, -(street - 18.5)],
        'tables': tables,
        **({'steps': steps} if steps else {}),
        'slots': [],
        'signs': {},
        'colliders': colliders,
    }


def main():
    lightmap = None
    if SCENE == 'store':
        bake_floor()
        # Light is baked first, while the full-detail plants and the trees outside are still there to cast shadows.
        # --no-bake: a quick preview export (minutes, not ~40): the website lights it live instead.
        if '--no-bake' not in ARGS:
            lightmap = bake_light()
    simplify_florets()
    bake_heads()
    thin_bushes()
    decimate_library()
    make_instances_real()
    # Trees and shrubs outside are painted into the background panorama (export_sky.py) instead:
    # slimmed down to web size their leaves would shatter into splinters.
    outside = bpy.data.collections.get('Outside')
    for o in list(outside.objects) if outside else []:
        bpy.data.objects.remove(o)
    if MOBILE:
        # The pebble mulch under the big floor plants: 100k triangles you hardly see on a phone
        for o in [o for o in bpy.context.scene.objects if o is not None and o.name.startswith('potted_plant_01_pebbles')]:
            bpy.data.objects.remove(o)
    convert_text_and_curves()
    web_glass()
    if SCENE != 'store':
        bake_floor()
    flatten_procedural()
    shrink_textures()
    # Lights are done in the browser; cameras aren't needed
    for o in list(bpy.data.objects):
        if o.type in ('LIGHT', 'CAMERA'):
            bpy.data.objects.remove(o)
    data = store_markers() if SCENE == 'store' else markers()
    if lightmap:
        data['lightmap'] = lightmap
    objs = [o for o in bpy.context.scene.objects if o is not None]
    total = sum(tris(o) for o in objs if 'LIB' not in [c.name for c in o.users_collection])
    import collections, re
    by = collections.Counter()
    for o in objs:
        if 'LIB' not in [c.name for c in o.users_collection]:
            by[re.sub(r'(\.\d+)+$', '', o.name).split('_web')[0]] += tris(o)
    print('WEB heaviest', [(k, f'{v:,}') for k, v in by.most_common(12)])
    print('WEB triangles', f'{total:,}', 'objects', len(objs), 'colliders', len(data['colliders']))
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, f'{NAME}.glb')
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        use_visible=True,
        export_apply=True,
        export_lights=False,
        export_cameras=False,
        export_image_format='WEBP',
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_gpu_instances=True,
    )
    data['version'] = str(int(os.path.getmtime(path)))  # the website asks for this exact model, never a stale copy
    with open(os.path.join(OUT, f'{NAME}.json'), 'w') as f:
        json.dump(data, f, indent=1)
    print('WEB wrote', path, f'{os.path.getsize(path) / 1e6:.1f} MB')
    sys.path.insert(0, os.path.dirname(__file__))
    import split_glb
    split_glb.split(path[:-4])   # the host serves files up to 25 MiB: big models go up in parts


main()
