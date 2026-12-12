"""
The whole EcoTrivia store: the street outside, and a greenhouse laid out like a real shop, with an
area per top-level category and a labelled table of sample items per subcategory.

    /Applications/Blender.app/Contents/MacOS/Blender -b -P virtual-store-3d/scripts/build_store.py -- [--quick] [--shot NAME]

Layout comes from virtual-store-3d/layout/categories.json (the shop's categories). Items on the tables are
*samples* that fit the category, not the actual products, except seed packets: one per real seed product
(drawn by make_packets.py). Writes export/store.blend, export/store_layout.json
(tables, areas, spawn: for the website) and renders into renders/.
Blender: Z up, metres; entrance at -Y (south), you walk in towards +Y; +X is on your right.
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bmesh  # noqa: E402
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

import build_main_hall as kit  # noqa: E402
import props_bulbs  # noqa: E402
import props_decor  # noqa: E402
import props_pest  # noqa: E402
import props_plants  # noqa: E402
import props_tools  # noqa: E402
import props_watering  # noqa: E402
from build_main_hall import (  # noqa: E402
    beam, box, collection, cylinder, glaze, glass_mat, hydrangea, link, place, pot_instance, potted, principled, quad,
    stone_floor, stone_mat, text, textured, water_mat,
)

ROOT = kit.ROOT
QUICK, SHOT = kit.QUICK, kit.SHOT
random.seed(21)

HW, HL = 13.0, 18.0          # half width (x), half length (y)
EAVE, RIDGE = 4.8, 8.6
DOOR_W = 4.0
TABLE_W, TABLE_D, TABLE_H = 2.6, 1.2, 0.82
DROP = 0.45                  # the street and forecourt sit this far below the shop floor: three steps up to the door
LANDING = 2.0                # stone landing in front of the doors, under the canopy
STEP_RISE, STEP_RUN, STEPS = 0.15, 0.42, 3   # three risers: landing → two steps → forecourt
STEP_HALF = 10.0             # the steps run 20 m wide across the front
STREET_Y = -HL - LANDING - (STEPS - 1) * STEP_RUN   # where the forecourt paving starts (foot of the steps)

CATS = json.load(open(os.path.join(ROOT, 'layout', 'categories.json')))
CHILDREN = {}
for c in CATS:
    CHILDREN.setdefault(c['parent'], []).append(c)
NAME = {c['slug']: c['name'] for c in CATS}

# Four areas round a central plaza; the aisle down the middle runs from the door to the green wall.
AREAS = [
    {'slug': 'plants', 'title': 'Plants', 'x': (-12.2, -2.6), 'y': (-13.0, 0.0)},
    {'slug': 'pots', 'title': 'Pots & Planters', 'x': (2.6, 12.2), 'y': (-13.0, 0.0)},
    {'slug': 'seeds', 'title': 'Seeds', 'x': (-12.2, -2.6), 'y': (7.0, 16.5)},
    {'slug': 'plant-care', 'title': 'Plant Care', 'x': (2.6, 12.2), 'y': (7.0, 16.5)},
]
PLAZA_Y = 3.5
SKIP_TABLES = {'ecotrivia-tools'}   # empty category the shop doesn't show (user, 2026-12-09)


# ── Materials ───────────────────────────────────────────────────────────────────────────────

def make_mats():
    m = {
        'steel': principled('Steel', (0.025, 0.027, 0.028, 1), 0.42, 0.85),
        'glass': glass_mat(),
        'white': principled('WhiteRender', (0.86, 0.85, 0.82, 1), 0.8),
        'floor': stone_floor(),
        'ground': principled('Ground', (0.16, 0.22, 0.1, 1), 0.95),
        'oak': textured('Oak', 'oak_veneer_01', tile=1.2, rough_mul=0.9),
        'oak_dark': textured('OakDark', 'oak_veneer_01', tile=1.0, rough_mul=0.9, tint=(0.36, 0.22, 0.12, 1)),
        'planks': textured('Planks', 'wood_planks', tile=1.4, rough_mul=0.85, tint=(0.62, 0.42, 0.26, 1)),
        'pot_white': glaze('PotWhite', (0.78, 0.77, 0.73, 1)),
        'pot_cream': glaze('PotCream', (0.72, 0.66, 0.56, 1)),
        'pot_grey': glaze('PotGrey', (0.2, 0.21, 0.21, 1), rough=0.42),
        'head_core': principled('HeadCore', (0.04, 0.07, 0.03, 1), 0.9),
        'soil': principled('Soil', (0.06, 0.04, 0.03, 1), 1.0),
        'led': principled('LED', (1, 0.8, 0.5, 1), 0.5, 0, (1, 0.72, 0.38, 1), 18),
        'letters': principled('Letters', (1, 0.97, 0.9, 1), 0.4, 0, (1, 0.9, 0.72, 1), 14),
        'leaf_glow': principled('LeafGlow', (0.3, 0.8, 0.1, 1), 0.4, 0, (0.35, 0.95, 0.08, 1), 9),
        'cream': principled('Cream', (0.95, 0.9, 0.8, 1), 0.6),
        'moss': principled('Moss', (0.05, 0.12, 0.03, 1), 1.0),
        'neon': principled('Neon', (1, 0.6, 0.15, 1), 0.4, 0, (1, 0.5, 0.08, 1), 14),
        'charcoal': principled('Charcoal', (0.03, 0.035, 0.035, 1), 0.5, 0.2),
        'asphalt': principled('Asphalt', (0.035, 0.036, 0.038, 1), 0.92),
        'paving': principled('Paving', (0.42, 0.4, 0.36, 1), 0.85),
        'marking': principled('Marking', (0.85, 0.83, 0.76, 1), 0.7),
        'kerb': principled('Kerb', (0.55, 0.53, 0.5, 1), 0.8),
        'lamp': principled('LampGlow', (1, 0.95, 0.85, 1), 0.4, 0, (1, 0.85, 0.6, 1), 12),
        # Shop front (entrance.png): dark metal roof, warm cedar soffits, walnut sign boards
        'roof': principled('RoofMetal', (0.03, 0.032, 0.035, 1), 0.6, 0.15),
        'cedar': textured('Cedar', 'wood_planks', tile=1.6, rough_mul=0.9, tint=(0.62, 0.36, 0.2, 1)),
        'gable_wood': textured('GableWood', 'wood_planks', tile=2.2, rough_mul=0.85, tint=(0.46, 0.25, 0.13, 1)),
        'pot_print': solid('PotPrint', (0.9, 0.9, 0.87), 0.5),
        'pot_ink': solid('PotInk', (0.07, 0.075, 0.08), 0.45),
        'pot_green_ink': solid('PotGreenInk', (0.03, 0.12, 0.06), 0.45),
        'mark_taupe': solid('MarkTaupe', (0.3, 0.27, 0.23), 0.5),
        'mark_light': solid('MarkLight', (0.62, 0.61, 0.58), 0.5),
        'mark_cream': solid('MarkCream', (0.8, 0.7, 0.55), 0.75),
        'mark_brass': solid('MarkBrass', (0.72, 0.52, 0.24), 0.32, 0.7),
        'burn': solid('WoodBurn', (0.035, 0.02, 0.01), 0.85),
        'tag_card': solid('TagCard', (0.62, 0.47, 0.3), 0.85),
        'tag_ink': solid('TagInk', (0.04, 0.14, 0.07), 0.6),
        'tag_string': solid('TagString', (0.75, 0.7, 0.6), 0.9),
        'pot_gold': solid('PotGold', (0.78, 0.56, 0.22), 0.3, 0.6),
        'sign_white': principled('SignWhite', (0.95, 0.95, 0.92, 1), 0.35, 0, (1, 0.97, 0.9, 1), 1.6),
        'leaf': principled('LogoLeaf', (0.28, 0.72, 0.06, 1), 0.4, 0, (0.3, 0.78, 0.05, 1), 1.2),
        'step_stone': stone_mat('StepStone', (0.3, 0.29, 0.27)),
        'planter_dark': principled('PlanterDark', (0.085, 0.088, 0.092, 1), 0.38, 0.1),
        'walnut': textured('Walnut', 'wood_planks', tile=2.0, rough_mul=0.8, tint=(0.06, 0.035, 0.022, 1)),
        'boulder': stone_mat('Boulder', (0.4, 0.39, 0.37)),
        'downlight': principled('Downlight', (1, 0.92, 0.8, 1), 0.3, 0, (1, 0.86, 0.62, 1), 40),
    }
    return m


def solid(name, rgb, rough=0.5, metal=0.0):
    return principled(name, (*rgb, 1), rough, metal)


# ── Painted labels (packets, sacks) as real images, so they survive the web export ────────────

def make_image(name, w, h, paint):
    a = np.ones((h, w, 4), dtype=np.float32)
    yy, xx = np.mgrid[0:h, 0:w]
    paint(a, xx / w, yy / h)   # coordinates 0..1, y up
    img = bpy.data.images.new(name, w, h)
    img.pixels.foreach_set(a.ravel())
    img.pack()
    return img


def image_mat(name, img, rough=0.55):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = img
    nt.links.new(t.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = rough
    return m


PACKETS = os.path.join(ROOT, 'assets', 'packets')


def seed_packets():
    """One packet per real seed product (variant n = the n-th product of the category), cut from the sheets that
    make_packets.py drew: EcoTrivia logo, the product's photo and its name. Falls back to painted packets."""
    path = os.path.join(PACKETS, 'packets.json')
    if not os.path.exists(path):
        print('STORE no seed packet sheets (run make_packets.py); using painted packets')
        for kind in ('flower', 'vegetable', 'herb', 'fruit', 'tree'):
            for k in range(4):
                mat = image_mat(f'PacketMat_{kind}_{k}', packet_image(kind, k), 0.45)
                proto(f'packet_{kind}', [flat_quad(f'packet_{kind}_{k}', 0.095, 0.145, mat, 0.004)])
        return
    man = json.load(open(path))
    cw, ch = man['cell']
    for kind, info in man['kinds'].items():
        mats = {}
        for sheet in info['sheets']:
            img = bpy.data.images.load(os.path.join(PACKETS, f'{sheet}.png'))
            img.name = f'SeedSheet_{sheet}'
            img.pack()
            mats[sheet] = image_mat(f'SeedPacket_{sheet}', img, 0.45)
        for n, e in enumerate(info['packets']):
            sw, sh = info['sheets'][e['sheet']]
            u0, u1 = e['col'] * cw / sw, (e['col'] + 1) * cw / sw
            v1 = 1 - e['row'] * ch / sh
            v0 = v1 - ch / sh
            o = flat_quad(f'packet_{kind}_{n}', 0.095, 0.145, mats[e['sheet']], 0.004)
            for i, co in enumerate([(u0, v0), (u1, v0), (u1, v1), (u0, v1)]):
                o.data.uv_layers[0].data[i].uv = co
            o['product'] = e['slug']
            proto(f'packet_{kind}', [o])


LABELS = os.path.join(ROOT, 'assets', 'labels')
PRODUCTS = {}   # category slug -> [(prop name, form)] in catalogue order, made by product_packs()
TAGS = {}       # prop name -> (material, uv corners) of its shelf-edge tag
PLANT_INFO = {}  # prop name -> {'height', 'soil', 'pot_r'} of a real plant
WALL_STANDS = ('indoor-plants', 'xl-plants', 'plant-bundles', 'low-light-plants')   # stepped stands on the left wall


def soft_box(name, w, d, h, mat, bevel, pinch=None):
    """A rounded box standing on z=0; pinch squeezes the top into a sealed edge (bags, pouches)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, h / 2))
    o = bpy.context.object
    o.name = name
    o.scale = (w, d, h)
    bpy.ops.object.transform_apply(scale=True)
    if pinch:
        for v in o.data.vertices:
            if v.co.z > h * 0.99:
                v.co.y *= pinch
    b = o.modifiers.new('Round', 'BEVEL')
    b.width, b.segments = bevel, 3
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return o


def long_tool(kind, name, m):
    """A long-handled tool standing head up (base at z=0), from simple parts. Returns (parts, tag height)."""
    n = name.lower()
    grip = solid('GripYellow', (0.85, 0.6, 0.04), 0.4) if 'mungooz' in n else solid('GripGreen', (0.08, 0.3, 0.12), 0.45)
    wood = solid('ToolHandle', (0.45, 0.25, 0.1), 0.5)
    steel = solid('ToolSteel', (0.55, 0.57, 0.6), 0.3, 0.9)
    black = m['charcoal']
    parts = []

    def rod(a, b, r, mat):
        a, b = Vector(a), Vector(b)
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=r, depth=(b - a).length, location=(a + b) / 2)
        o = bpy.context.object
        o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
        o.data.materials.append(mat)
        bpy.ops.object.shade_smooth()
        parts.append(o)
        return o

    def block(size, loc, mat, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
        o = bpy.context.object
        o.scale = size
        o.data.materials.append(mat)
        parts.append(o)
        return o

    if kind == 'rake':
        rod((0, 0, 0), (0, 0, 1.2), 0.013, wood if 'wood' in n else grip)
        block((0.34, 0.025, 0.025), (0, 0, 1.21), steel)
        for k in range(12):
            x = -0.155 + k * 0.0282
            rod((x, 0, 1.22), (x, 0, 1.29), 0.004, steel)
    elif kind in ('polesaw', 'polepruner'):
        rod((0, 0, 0), (0, 0, 1.45), 0.016, grip)
        rod((0, 0, 0), (0, 0, 0.45), 0.019, black)
        block((0.035, 0.004, 0.32), (0.03, 0, 1.6), steel, (0, math.radians(-12), 0))
        if kind == 'polepruner':
            block((0.05, 0.03, 0.1), (-0.02, 0, 1.47), grip)
            rod((-0.03, 0, 1.5), (-0.03, 0, 0.6), 0.002, solid('Cord', (0.9, 0.9, 0.85), 0.8))
    elif kind == 'harvester':
        rod((0, 0, 0), (0, 0, 1.45), 0.015, grip)
        basket = lathe('Basket', [(0.012, 1.42), (0.07, 1.47), (0.09, 1.6), (0.088, 1.61), (0.0, 1.61)], solid('Net', (0.12, 0.3, 0.12), 0.8))
        parts.append(basket)
        for a in range(6):  # a ring of prongs round the basket mouth
            t = a * math.tau / 6
            rod((0.09 * math.cos(t), 0.09 * math.sin(t), 1.6), (0.1 * math.cos(t), 0.1 * math.sin(t), 1.68), 0.004, steel)
    elif kind == 'snake':
        rod((0, 0, 0), (0, 0, 1.1), 0.014, steel)
        block((0.05, 0.035, 0.12), (0, 0.02, 0.25), black)
        for sx in (-1, 1):
            block((0.012, 0.012, 0.12), (sx * 0.02, 0, 1.16), black, (0, sx * 0.25, 0))
    elif kind == 'sticks':
        for k in range(8):
            a = k * math.tau / 8
            rod((0.02 * math.cos(a), 0.02 * math.sin(a), 0), (0.02 * math.cos(a), 0.02 * math.sin(a), 0.9), 0.006, wood)
        for z in (0.2, 0.7):
            parts.append(lathe('Twine', [(0.024, z), (0.03, z), (0.03, z + 0.02), (0.024, z + 0.02)], solid('Twine', (0.75, 0.68, 0.5), 0.9)))
    else:  # lopper: two long handles in a narrow V and the cutting jaws on top
        for sx in (-1, 1):
            rod((sx * 0.05, 0, 0), (sx * 0.012, 0, 0.5), 0.014, grip)
            rod((sx * 0.012, 0, 0.5), (sx * 0.01, 0, 0.58), 0.01, steel)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0.012, 0, 0.66))
        j = bpy.context.object
        j.scale = (0.022, 0.005, 0.09)
        j.data.materials.append(steel)
        parts.append(j)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(-0.012, 0, 0.65))
        j = bpy.context.object
        j.scale = (0.016, 0.005, 0.08)
        j.data.materials.append(steel)
        parts.append(j)
        return parts, 0.3
    return parts, 0.55


_MARK = []


def printed_mark(name, spot, m, parts=()):
    """The EcoTrivia mark printed on a product's front surface: spot['front'](x, z) gives the surface's y there,
    or spot['ray'] = (fx, fz) finds it by looking at the product from the aisle. White on dark bodies, dark
    green on light ones."""
    if 'ray' in spot:
        from mathutils.bvhtree import BVHTree
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        trees = [BVHTree.FromObject(o, dg) for o in parts if o.type == 'MESH']
        pts = [o.matrix_world @ Vector(c) for o in parts if o.type == 'MESH' for c in o.bound_box]
        lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
        hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
        fx, fz = spot['ray']

        def hit(x, z):
            best = None
            for t in trees:
                h = t.ray_cast(Vector((x, lo.y - 1, z)), Vector((0, 1, 0)))
                if h[0] is not None and (best is None or h[0].y < best):
                    best = h[0].y
            return best
        cx, cz = lo.x + (hi.x - lo.x) * fx, lo.z + (hi.z - lo.z) * fz
        y0 = hit(cx, cz)
        if y0 is None:
            y0 = lo.y
        spot = {'front': lambda x, z: (hit(x, z) if hit(x, z) is not None else y0), 'centre': (cx, cz), 'width': spot['width'],
                'body': None, 'light': spot['light']}
    if not _MARK:
        _MARK.append(brand_mark())
    verts, faces = _MARK[0]
    us = [u for u, v in verts]
    vs = [v for u, v in verts]
    k = spot['width'] / (max(us) - min(us))
    uc, vc = (max(us) + min(us)) / 2, (max(vs) + min(vs)) / 2
    x0, z0 = spot['centre']
    pts = []
    for u, v in verts:
        x, z = x0 + (u - uc) * k, z0 + (v - vc) * k
        pts.append((x, spot['front'](x, z) - 0.0015, z))
    me = bpy.data.meshes.new(name)
    me.from_pydata(pts, [], faces)
    if spot.get('body') is not None:
        col = spot['body'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value
        light = 0.2126 * col[0] + 0.7152 * col[1] + 0.0722 * col[2] > 0.3
    else:
        light = spot['light']
    if 'MarkPrintGreen' not in bpy.data.materials:
        solid('MarkPrintGreen', (0.03, 0.2, 0.08), 0.5)
        solid('MarkPrintWhite', (0.93, 0.93, 0.9), 0.5)
    me.materials.append(bpy.data.materials['MarkPrintGreen' if light else 'MarkPrintWhite'])
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def product_packs(m):
    """Every product of the categories make_labels.py drew, in the pack it is sold in, with its own label."""
    path = os.path.join(LABELS, 'labels.json')
    if not os.path.exists(path):
        print('STORE no product labels (run make_labels.py)')
        return
    man = json.load(open(path))
    white = solid('PackWhite', (0.9, 0.9, 0.87), 0.35)
    kraft = solid('PackKraft', (0.55, 0.4, 0.25), 0.8)
    bodies = {}
    for slug, info in man['categories'].items():
        mats = {}
        for sheet in info['sheets']:
            img = bpy.data.images.load(os.path.join(LABELS, f'{sheet}.png'))
            img.name = f'ProductSheet_{sheet}'
            img.pack()
            mats[sheet] = image_mat(f'ProductLabel_{sheet}', img, 0.4)
        tag_mat = None
        if 'tag_sheet' in info:  # tools shown as themselves are named by a shelf tag from this sheet
            tname, tw_, th_ = info['tag_sheet']
            img = bpy.data.images.load(os.path.join(LABELS, f'{tname}.png'))
            img.name = f'ProductSheet_{tname}'
            img.pack()
            tag_mat = image_mat(f'ProductLabel_{tname}', img, 0.4)
        PRODUCTS[slug] = []
        cw, ch = info.get('cell', man['cell'])
        for e in info['products']:
            sw, sh = info['sheets'][e['sheet']]
            u0, u1 = e['col'] * cw / sw, (e['col'] + 1) * cw / sw
            v1 = 1 - e['row'] * ch / sh
            v0 = v1 - ch / sh
            if e['form'].startswith('w_'):  # shown as itself, branded, named by a shelf tag
                name = f'prod_{e["slug"]}'
                parts, marks = props_watering.build(e['form'][2:], e['name'])
                parts += [printed_mark(f'Mark_{e["slug"]}', spot, m, parts) for spot in marks]
                c = proto(name, parts)
                c['product'] = e['slug']
                TAGS[name] = (mats[e['sheet']], [(u0, v0), (u1, v0), (u1, v1), (u0, v1)])
                PRODUCTS[slug].append((name, e['form']))
                continue
            def tag_uv():
                tcw, tch = info['tag_cell']
                tu0, tu1 = e['tag'][0] * tcw / tw_, (e['tag'][0] + 1) * tcw / tw_
                tv1 = 1 - e['tag'][1] * tch / th_
                return (tag_mat, [(tu0, tv1 - tch / th_), (tu1, tv1 - tch / th_), (tu1, tv1), (tu0, tv1)])
            if e['form'] == 'pl' and props_plants.has(e['name'], slug == 'hanging-plants', slug == 'fruit-plants'):  # a plant as itself, its pot branded
                name = f'prod_{e["slug"]}'
                seated = slug == 'hanging-plants' and e['name'] in hang_split(
                    [x['name'] for x in info['products'] if x['form'] == 'pl'], lambda n: props_plants.model_of(n, True))[1]
                parts, marks, plant = props_plants.build(e['name'], xl=slug == 'xl-plants', hanging=slug == 'hanging-plants', seated=seated,
                                                     fruit=slug == 'fruit-plants', pair=slug == 'shop-by-location')
                parts += [printed_mark(f'Mark_{e["slug"]}', spot, m, parts) for spot in marks]
                c = proto(name, parts)
                c['product'] = e['slug']
                TAGS[name] = tag_uv()
                if slug == 'hanging-plants':   # seated ones lost their lowest vines: the pot's saucer is now the bottom
                    plant = dict(plant, height=plant['height'] - c['lo'], base=plant['base'] - c['lo'])
                PLANT_INFO[name] = plant
                PRODUCTS[slug].append((name, 'pl'))
                continue
            if e['form'].startswith('b_'):  # flower bulbs: a tray of them with the variety's photo card
                name = f'prod_{e["slug"]}'
                c = proto(name, props_bulbs.build(e['form'][2:], e['name'], mats[e['sheet']],
                                                  [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]))
                c['product'] = e['slug']
                PRODUCTS[slug].append((name, e['form']))
                continue
            if e['form'].startswith('d_') and e['form'] != 'd_poolbox':  # garden decor shown as itself
                name = f'prod_{e["slug"]}'
                uv = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
                parts, marks = props_decor.build(e['form'][2:], e['name'], e['colour'], mats[e['sheet']], uv)
                parts += [printed_mark(f'Mark_{e["slug"]}', spot, m, parts) for spot in marks]
                c = proto(name, parts)
                c['product'] = e['slug']
                TAGS[name] = tag_uv()
                PRODUCTS[slug].append((name, e['form']))
                if e['form'] == 'd_pebbles':  # a dish of the pebbles themselves, to stand in front of the pouch
                    proto(f'dish_{e["slug"]}', props_decor.dish(e['name']))
                continue
            if e['form'].startswith('p_') and e['form'] != 'p_box':  # pest control: real packs, own labels
                name = f'prod_{e["slug"]}'
                uv = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
                parts, marks = props_pest.build(e['form'][2:], e['name'], e['colour'], mats[e['sheet']], uv)
                parts += [printed_mark(f'Mark_{e["slug"]}', spot, m, parts) for spot in marks]
                c = proto(name, parts)
                c['product'] = e['slug']
                TAGS[name] = tag_uv()
                PRODUCTS[slug].append((name, e['form']))
                continue
            if e.get('model') and props_tools.has(e['model']):  # a real model of the tool, branded, with a shelf tag
                name = f'prod_{e["slug"]}'
                parts, marks = props_tools.build(e['model'], e['name'])
                parts += [printed_mark(f'Mark_{e["slug"]}', spot, m, parts) for spot in marks]
                if e['form'] == 'long':  # standing in a bucket: the hang tag on the handle names it
                    lab = flat_quad(f'Label_{e["slug"]}', 0.08, 0.12, mats[e['sheet']])
                    for i, co in enumerate([(u0, v0), (u1, v0), (u1, v1), (u0, v1)]):
                        lab.data.uv_layers[0].data[i].uv = co
                    lab.location = (0.03, -0.035, 0.2)
                    parts.append(lab)
                c = proto(name, parts)
                c['product'] = e['slug']
                TAGS[name] = tag_uv()
                PRODUCTS[slug].append((name, 'long' if e['form'] == 'long' else f't_{e["model"]}'))
                continue
            col = tuple(e['colour'])
            body = bodies.get(col) or bodies.setdefault(col, solid(f'PackBody_{len(bodies)}', tuple(c ** 2.2 for c in col), 0.45))
            f = {'p_box': 'box', 'd_poolbox': 'poolbox'}.get(e['form'], e['form'])
            # pack size (w, d, h), label size (w, h) and where its foot sits
            if f == 'bag':
                parts = [soft_box('Bag', 0.33, 0.12, 0.46, body, 0.03, pinch=0.25)]
                lw, lh, lz = 0.28, 0.42, 0.02
                d = 0.12
            elif f == 'pouch':
                parts = [soft_box('Pouch', 0.16, 0.07, 0.24, body, 0.012, pinch=0.15)]
                lw, lh, lz = 0.142, 0.213, 0.01
                d = 0.07
            elif f in ('box', 'block', 'carton'):
                w, d, h = {'box': (0.11, 0.06, 0.165), 'block': (0.22, 0.11, 0.3), 'carton': (0.3, 0.3, 0.42)}[f]
                parts = [soft_box(f.title(), w, d, h, kraft if f == 'carton' else body, 0.004)]
                lw, lh = (0.24, 0.36) if f == 'carton' else (w * 0.95, w * 0.95 * 1.5)
                lz = (h - lh) / 2
            elif f in ('card', 'bigcard'):
                # Hand tools come boxed, label to the front (shears and saws in the bigger boxes)
                w, d, h = (0.12, 0.06, 0.18) if f == 'card' else (0.15, 0.07, 0.225)
                parts = [soft_box('ToolBox', w, d, h, body, 0.004)]
                lw, lh = w * 0.95, w * 0.95 * 1.5
                lz = (h - lh) / 2
            elif f == 'poolbox':  # the inflatable pool, sold folded in a printed carton
                parts = [soft_box('PoolBox', 0.46, 0.3, 0.34, body, 0.005)]
                lw, lh = 0.2, 0.3
                lz = 0.02
                d = 0.3
            elif f in ('kit', 'mower'):
                w, d, h = (0.18, 0.08, 0.27) if f == 'kit' else (0.5, 0.38, 0.42)
                parts = [soft_box('Carton', w, d, h, body if f == 'kit' else kraft, 0.004)]
                lw, lh = (w * 0.95, w * 1.425) if f == 'kit' else (0.26, 0.39)
                lz = (h - lh) / 2
            elif f == 'long':
                parts, tag_z = long_tool(e.get('kind', ''), e['name'], m)
                lw, lh, lz, d = 0.09, 0.135, tag_z, 0.034
            else:  # bottle or spray: a flat-sided plastic bottle, label on the front
                h = 0.15 if f == 'bottle' else 0.17
                parts = [soft_box('Bottle', 0.085, 0.05, h, white, 0.014)]
                neck = lathe('Neck', [(0, h - 0.01), (0.016, h - 0.01), (0.016, h + 0.015), (0, h + 0.015)], white)
                parts.append(neck)
                if f == 'bottle':
                    parts.append(lathe('Cap', [(0, h + 0.012), (0.02, h + 0.012), (0.02, h + 0.04), (0, h + 0.04)], body))
                else:
                    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.015, h + 0.04))
                    head = bpy.context.object
                    head.scale = (0.035, 0.08, 0.045)
                    head.data.materials.append(body)
                    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.035, h + 0.005))
                    trig = bpy.context.object
                    trig.scale = (0.012, 0.012, 0.04)
                    trig.data.materials.append(body)
                    parts += [head, trig]
                lw, lh, lz = 0.07, 0.105, 0.02
                d = 0.05
            lab = flat_quad(f'Label_{e["slug"]}', lw, lh, mats[e['sheet']])
            for i, co in enumerate([(u0, v0), (u1, v0), (u1, v1), (u0, v1)]):
                lab.data.uv_layers[0].data[i].uv = co
            lab.location = (0, -d / 2 - 0.003, lz)
            name = f'prod_{e["slug"]}'
            c = proto(name, parts + [lab])
            c['product'] = e['slug']
            if 'tag' in e:  # on a table where every product has a shelf tag
                TAGS[name] = tag_uv()
            PRODUCTS[slug].append((name, f))


def packet_image(kind, k):
    """A seed packet front: coloured background, white top band, and a picture for its kind."""
    rnd = random.Random(f'{kind}{k}')
    bg = {'flower': [(0.78, 0.2, 0.42), (0.95, 0.72, 0.1), (0.5, 0.25, 0.7)], 'vegetable': [(0.2, 0.5, 0.18), (0.75, 0.15, 0.1), (0.9, 0.55, 0.1)],
          'herb': [(0.25, 0.45, 0.2), (0.55, 0.65, 0.3)], 'fruit': [(0.95, 0.5, 0.12), (0.8, 0.12, 0.2)], 'tree': [(0.3, 0.42, 0.22), (0.5, 0.6, 0.3)]}[kind]
    col = bg[k % len(bg)]

    def paint(a, x, y):
        a[..., 0], a[..., 1], a[..., 2] = col
        band = y > 0.78
        a[band, :3] = (0.97, 0.96, 0.92)
        stripe = (y > 0.84) & (y < 0.9) & (x > 0.12) & (x < 0.88)
        a[stripe, :3] = (0.15, 0.25, 0.15)
        cx, cy = 0.5, 0.42
        if kind == 'flower':
            for p in range(6):
                ang = p * math.tau / 6
                d = ((x - cx - 0.16 * math.cos(ang)) / 0.13) ** 2 + ((y - cy - 0.11 * math.sin(ang)) / 0.09) ** 2
                a[d < 1, :3] = (1.0, 0.95, 0.97) if k % 2 else (1.0, 0.85, 0.2)
            a[((x - cx) / 0.07) ** 2 + ((y - cy) / 0.05) ** 2 < 1, :3] = (0.95, 0.65, 0.05)
        elif kind in ('vegetable', 'fruit'):
            a[((x - cx) / 0.24) ** 2 + ((y - cy) / 0.17) ** 2 < 1, :3] = (0.85, 0.12, 0.08) if k % 2 == 0 else (0.98, 0.55, 0.1)
            a[((x - cx) / 0.08) ** 2 + ((y - cy - 0.17) / 0.04) ** 2 < 1, :3] = (0.2, 0.55, 0.15)
        else:
            for p in range(5):
                ang = rnd.uniform(0, math.tau)
                ex, ey = cx + 0.18 * math.cos(ang), cy + 0.12 * math.sin(ang)
                a[((x - ex) / 0.1) ** 2 + ((y - ey) / 0.05) ** 2 < 1, :3] = (0.28, 0.62, 0.2)
        bottom = y < 0.12
        a[bottom, :3] = (0.97, 0.96, 0.92)
    return make_image(f'Packet_{kind}_{k}', 96, 144, paint)


def sack_image(kind):
    col = {'mix': (0.35, 0.22, 0.12), 'fert': (0.18, 0.42, 0.2), 'cocopeat': (0.55, 0.38, 0.2), 'bark': (0.25, 0.18, 0.12)}[kind]

    def paint(a, x, y):
        a[..., 0], a[..., 1], a[..., 2] = col
        lab = (x > 0.12) & (x < 0.88) & (y > 0.3) & (y < 0.72)
        a[lab, :3] = (0.95, 0.93, 0.86)
        a[lab & (y > 0.58) & (y < 0.66), :3] = (0.2, 0.35, 0.15)
        a[lab & (((x - 0.5) / 0.14) ** 2 + ((y - 0.44) / 0.08) ** 2 < 1), :3] = (0.3, 0.55, 0.2)
    return make_image(f'Sack_{kind}', 96, 128, paint)


# ── Reusable props, made once and placed as instances ─────────────────────────────────────────

def proto(name, objs, height=None, width=None):
    """Turn freshly built objects into a library piece (base centred on the origin) usable with place()."""
    bpy.context.view_layer.update()  # so freshly scaled/moved objects report their real size and place
    c = collection(f'v_{name}_0', kit.LIB)
    pts = [o.matrix_world @ Vector(v) for o in objs if o.type == 'MESH' for v in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    base = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
    for o in objs:
        link(o, c)
        o.location -= base
    c['height'] = height or (hi.z - lo.z)
    c['width'] = width or max(hi.x - lo.x, hi.y - lo.y)
    c['lo'] = lo.z   # how far it was moved down: heights measured on the built objects shift by this
    kit.VARIANTS.setdefault(name, []).append(c)
    return c


def brand_mark(text_size=1.0, font='Arial Rounded Bold.ttf'):
    """The EcoTrivia mark as flat 2D triangles (u right, v up): two leaves over the name. Returns (verts, faces)."""
    tmp = bpy.data.collections.new('tmp_mark')
    bpy.context.scene.collection.children.link(tmp)
    cu = bpy.data.curves.new('MarkText', 'FONT')
    cu.body = 'EcoTrivia'
    cu.font = bpy.data.fonts.load(os.path.join(kit.FONTS, font), check_existing=True)
    cu.size = text_size
    cu.align_x = 'CENTER'
    cu.resolution_u = 4
    o = bpy.data.objects.new('MarkText', cu)
    tmp.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bm = bmesh.new()
    bm.from_mesh(me)
    top = max(v.co.y for v in bm.verts)
    # Two leaves from one stem, as on the gable sign (logo()), sitting above the name
    size = 1.1 * text_size
    for length, width, dx, tilt in ((0.62, 0.34, -0.04, -38), (0.74, 0.4, 0.04, 34)):
        a = math.radians(tilt)
        pts = []
        for i in range(17):
            t = i / 16
            pts.append((math.sin(math.pi * t) ** 0.85 * width * size / 2, t * length * size))
        outline = pts + [(-x, y) for x, y in reversed(pts[1:-1])]
        vs = []
        for x, z in outline:
            vs.append(bm.verts.new((dx * size + x * math.cos(a) + z * math.sin(a), top + 0.12 * text_size - x * math.sin(a) + z * math.cos(a), 0)))
        bm.faces.new(vs)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    bm.normal_update()
    for f in bm.faces:
        if f.normal.z < 0:
            f.normal_flip()
    verts = [(v.co.x, v.co.y) for v in bm.verts]
    bm.verts.index_update()
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    bpy.data.objects.remove(o)
    bpy.data.curves.remove(cu)
    bpy.data.meshes.remove(me)
    bpy.data.collections.remove(tmp)
    return verts, faces


def brand_pot(base, style, mat, radius_at, width=1.45, centre=0.47, stretch=1.375, facets=None, knots=()):
    """A copy of pot style `base` with the EcoTrivia mark printed round its front (local -Y).

    radius_at(z) is the outer wall radius of the unit pot at height z; pots are scaled taller than wide
    (about `stretch`), so the mark is squashed by that much to look right once placed. For a pot with flat
    sides (`facets` sides, sharp `knots` heights in its profile) the print is cut along every edge and laid
    onto the flat faces, and the pot is turned so a face, not a corner, looks forward."""
    src = kit.POTS[base]
    # Copy the base pot into a new library collection
    c = kit.collection(f'v_pot_{style}', kit.LIB)
    pot = src.objects[0].copy()
    pot.name = f'pot_{style}'
    c.objects.link(pot)
    for k in ('height', 'width', 'soil'):
        c[k] = src[k]
    kit.POTS[style] = c
    if facets:
        pot.rotation_euler.z = math.pi / facets  # corners at half + j*2*half, so the front (-90°) is mid-face
    c.objects.link(wrapped_mark(f'PotLogo_{style}', mat, radius_at, width, centre, stretch, facets, knots))
    return c


def wrapped_mark(name, mat, radius_at, width, centre, stretch=1.0, facets=None, knots=(), gap=0.012):
    """The mark wrapped round a pot wall facing -Y: radius_at(z) gives the wall, `stretch` undoes a taller-than-wide
    scale, and for a pot with `facets` flat sides (corners at half + j*2*half) the print is cut on every edge and
    `knots` height and laid onto the faces."""
    verts, faces = brand_mark()
    us = [u for u, v in verts]
    vs = [v for u, v in verts]
    k = width / (max(us) - min(us))
    uc, vc = (max(us) + min(us)) / 2, (max(vs) + min(vs)) / 2
    out = []
    for u, v in verts:
        z = centre + (v - vc) * k / stretch
        r = radius_at(z) + gap
        th = (u - uc) * k / r
        out.append((r * math.sin(th), -r * math.cos(th), z))
    me = bpy.data.meshes.new(name)
    me.from_pydata(out, [], faces)
    if facets:
        half = math.pi / facets
        bm = bmesh.new()
        bm.from_mesh(me)
        for j in range(facets):
            a = half + j * 2 * half
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0),
                                   plane_no=(-math.sin(a), math.cos(a), 0))
        for z in knots:
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1))
        for vt in bm.verts:
            phi = math.atan2(vt.co.y, vt.co.x)
            psi = (phi - half) % (2 * half)
            r = radius_at(vt.co.z) * math.cos(half) / math.cos(psi - half) + gap
            vt.co.x, vt.co.y = r * math.cos(phi), r * math.sin(phi)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
    me.materials.append(mat)
    return bpy.data.objects.new(name, me)


def brand_asset(asset, name, mat, width_frac=0.6, centre_frac=0.45):
    """Copies of a downloaded pot model (every variant) with the mark round its front; the wall radius is read
    from the model itself. Placed as `name` with place()."""
    out = []
    for src in kit.VARIANTS[asset]:
        c = kit.collection(f'v_{name}_{len(out)}', kit.LIB)
        pts = []
        for o in src.all_objects:
            c.objects.link(o)
            if o.type == 'MESH':
                mw = o.matrix_basis if o.parent is None else o.matrix_world  # library pieces are not evaluated, so world matrices can be stale
                pts += [mw @ v.co for v in o.data.vertices]
        for key in src.keys():
            c[key] = src[key]
        P = np.array([(p.x, p.y, p.z) for p in pts])
        rad = np.hypot(P[:, 0], P[:, 1])
        lo, hi = P[:, 2].min(), P[:, 2].max()
        bins = np.linspace(lo, hi, 41)
        idx = np.clip(np.digitize(P[:, 2], bins) - 1, 0, 39)
        full = [b for b in range(40) if (idx == b).any()]  # the model has few rings: skip heights with no vertices
        wall = np.array([rad[idx == b].max() for b in full])
        mids = ((bins[:-1] + bins[1:]) / 2)[full]

        def radius_at(z, mids=mids, wall=wall):
            return float(np.interp(z, mids, wall))
        H = hi - lo
        zc = lo + centre_frac * H
        c.objects.link(wrapped_mark(f'PotLogo_{name}', mat, radius_at, width_frac * 2 * radius_at(zc), zc, gap=0.006 * H))
        out.append(c)
    kit.VARIANTS[name] = out


def tmp_coll():
    """Scratch collection for pieces that proto() moves into the library."""
    c = bpy.data.collections.get('tmp_parts') or kit.collection('tmp_parts')
    return c


def flat_mark(name, centre, width, mat, coll, turn=0.0):
    """The EcoTrivia mark lying flat on an upright face, facing -Y (turned `turn` about Z), centred on `centre`."""
    verts, faces = brand_mark()
    us = [u for u, v in verts]
    vs = [v for u, v in verts]
    k = width / (max(us) - min(us))
    uc, vc = (max(us) + min(us)) / 2, (max(vs) + min(vs)) / 2
    me = bpy.data.meshes.new(name)
    me.from_pydata([((u - uc) * k, 0, (v - vc) * k) for u, v in verts], [], faces)
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    o.location = centre
    o.rotation_euler.z = turn
    coll.objects.link(o)
    return o


def instance_bounds(e):
    """World-space box (lo, hi) of a placed library piece."""
    bpy.context.view_layer.update()
    pts = [e.matrix_world @ o.matrix_world @ Vector(v) for o in e.instance_collection.all_objects if o.type == 'MESH' for v in o.bound_box]
    return (Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))),
            Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts))))


def front_face(origin):
    """First surface hit looking +Y from `origin` (instances included): (hit, location)."""
    bpy.context.view_layer.update()
    hit, at, *_ = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), origin, Vector((0, 1, 0)))
    return hit, at


def basket_tag(e, m, coll):
    """A small kraft card hung from the front rim of a basket, printed with the mark."""
    lo, hi = instance_bounds(e)
    x = (lo.x + hi.x) / 2
    y = lo.y - 0.006  # baskets are widest at the rim, so the box front is the rim (a ray would slip through the weave)
    z = hi.z - 0.042
    beam('TagString', (x, y + 0.012, hi.z + 0.004), (x, y, z + 0.024), 0.003, m['tag_string'], coll)
    card = box('BasketTag', (0.07, 0.003, 0.048), (x, y, z), m['tag_card'], coll)
    flat_mark('TagLogo', (x, y - 0.002, z), 0.052, m['tag_ink'], coll)
    return card


def lathe(name, profile, mat, steps=32, smooth=True):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((r, 0, z)) for r, z in profile]
    edges = [bm.edges.new((verts[k], verts[k + 1])) for k in range(len(verts) - 1)]
    bmesh.ops.spin(bm, geom=verts + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=steps, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def flat_quad(name, w, h, mat, thick=0.0):
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, co in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = co
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if thick:
        sol = o.modifiers.new('Thick', 'SOLIDIFY')
        sol.thickness = thick
    return o


def make_props(m):
    tmp = bpy.context.scene.collection
    # Seed packets
    seed_packets()
    product_packs(m)
    # Sacks of potting mix, fertiliser, cocopeat, bark
    for kind in ('mix', 'fert', 'cocopeat', 'bark'):
        bpy.ops.mesh.primitive_cube_add(size=1)
        sack = bpy.context.object
        sack.scale = (0.4, 0.17, 0.58)
        bpy.ops.object.transform_apply(scale=True)
        bev = sack.modifiers.new('Round', 'BEVEL')
        bev.width, bev.segments = 0.06, 4
        sack.modifiers.new('Soft', 'SUBSURF').levels = 1
        sack.data.materials.append(solid(f'Sack_{kind}', {'mix': (0.33, 0.2, 0.11), 'fert': (0.16, 0.38, 0.18), 'cocopeat': (0.5, 0.34, 0.18), 'bark': (0.22, 0.16, 0.1)}[kind], 0.75))
        bpy.ops.object.shade_smooth()
        label = flat_quad(f'sack_label_{kind}', 0.36, 0.46, image_mat(f'SackLabel_{kind}', sack_image(kind)))
        label.location = (0, -0.092, -0.25)
        proto(f'sack_{kind}', [sack, label])
    # Spray bottles and small bottles
    for i, rgb in enumerate([(0.12, 0.45, 0.2), (0.85, 0.85, 0.82), (0.15, 0.35, 0.7)]):
        body = lathe(f'spray_{i}', [(0, 0), (0.045, 0), (0.05, 0.01), (0.05, 0.17), (0.035, 0.2), (0.018, 0.22), (0.018, 0.24), (0, 0.24)], solid(f'Spray_{i}', rgb, 0.3))
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.02, 0.27))
        head = bpy.context.object
        head.scale = (0.03, 0.07, 0.05)
        head.data.materials.append(m['charcoal'])
        proto('spray_bottle', [body, head])
        bottle = lathe(f'bottle_{i}', [(0, 0), (0.035, 0), (0.037, 0.01), (0.037, 0.12), (0.016, 0.16), (0.016, 0.18), (0, 0.18)], solid(f'Bottle_{i}', rgb, 0.25))
        cap = lathe(f'cap_{i}', [(0, 0.175), (0.018, 0.175), (0.018, 0.205), (0, 0.205)], m['charcoal'])
        proto('bottle', [bottle, cap])
    # Hand tools: trowel, fork, secateurs
    wood = solid('ToolHandle', (0.45, 0.25, 0.1), 0.5)
    metal = solid('ToolSteel', (0.55, 0.57, 0.6), 0.3, 0.9)
    for tool in ('trowel', 'fork', 'pruner'):
        parts = []
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.016, depth=0.13, location=(0, 0, 0.065), rotation=(math.pi / 2, 0, 0))
        parts.append(bpy.context.object)
        parts[-1].data.materials.append(wood)
        if tool == 'trowel':
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(0, 0.14, 0.065))
            blade = bpy.context.object
            blade.scale = (0.045, 0.09, 0.008)
            blade.data.materials.append(metal)
            parts.append(blade)
        elif tool == 'fork':
            for dx in (-0.025, 0, 0.025):
                bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.005, depth=0.13, location=(dx, 0.13, 0.065), rotation=(math.pi / 2, 0, 0))
                parts.append(bpy.context.object)
                parts[-1].data.materials.append(metal)
        else:
            for dx, ang in ((-0.01, 0.25), (0.01, -0.25)):
                bpy.ops.mesh.primitive_cube_add(size=1, location=(dx, 0.12, 0.065), rotation=(0, 0, ang))
                b = bpy.context.object
                b.scale = (0.012, 0.11, 0.006)
                b.data.materials.append(metal)
                parts.append(b)
        proto(f'tool_{tool}', parts)
    # Gift boxes with ribbon
    for i, (box_rgb, rib_rgb) in enumerate([((0.85, 0.12, 0.18), (0.95, 0.85, 0.5)), ((0.15, 0.35, 0.2), (0.9, 0.75, 0.3)),
                                            ((0.92, 0.9, 0.85), (0.2, 0.45, 0.25)), ((0.55, 0.4, 0.25), (0.95, 0.95, 0.9))]):
        s = random.uniform(0.18, 0.3)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, s / 2))
        b = bpy.context.object
        b.scale = (s, s * 0.85, s)
        b.data.materials.append(solid(f'Gift_{i}', box_rgb, 0.45))
        rib = solid(f'Ribbon_{i}', rib_rgb, 0.3, 0.2)
        parts = [b]
        for sx, sy in ((s * 1.01, 0.025), (0.025, s * 0.86)):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, s / 2))
            r = bpy.context.object
            r.scale = (sx, sy, s * 1.01)
            r.data.materials.append(rib)
            parts.append(r)
        for ang in (0.6, -0.6):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.035, minor_radius=0.01, location=(0, 0, s + 0.02), rotation=(math.pi / 2, 0, ang))
            t = bpy.context.object
            t.data.materials.append(rib)
            parts.append(t)
        parts.append(flat_mark(f'GiftLogo_{i}', (s * 0.25, -s * 0.425 - 0.002, s * 0.3), s * 0.36, rib, tmp_coll()))
        proto('gift_box', parts)
    # Kraft gift bag
    bag = lathe('bag', [(0, 0), (0.12, 0), (0.12, 0.3), (0, 0.3)], solid('Kraft', (0.6, 0.45, 0.28), 0.8), steps=4, smooth=False)
    bag.data.transform(Matrix.Rotation(math.pi / 4, 4, 'Z'))  # turn the square first, then flatten: a box, not a diamond
    bag.scale = (1, 0.55, 1)
    bpy.context.view_layer.update()
    front = min((bag.matrix_world @ v.co).y for v in bag.data.vertices)
    proto('gift_bag', [bag, flat_mark('BagLogo', (0, front - 0.002, 0.17), 0.13, m['tag_ink'], tmp_coll())])
    # Pots by type
    kit.make_pot_style('plastic_green', solid('PlasticGreen', (0.1, 0.32, 0.14), 0.35), m['soil'],
                       [(0, 0), (0.8, 0), (0.98, 0.9), (1.04, 0.92), (1.04, 1.0), (0.96, 1.0), (0.9, 0.88), (0, 0.88)])
    kit.make_pot_style('plastic_black', solid('PlasticBlack', (0.03, 0.03, 0.03), 0.4), m['soil'],
                       [(0, 0), (0.8, 0), (0.98, 0.9), (1.04, 0.92), (1.04, 1.0), (0.96, 1.0), (0.9, 0.88), (0, 0.88)])
    kit.make_pot_style('plastic_terra', solid('PlasticTerra', (0.55, 0.22, 0.1), 0.35), m['soil'],
                       [(0, 0), (0.8, 0), (0.98, 0.9), (1.04, 0.92), (1.04, 1.0), (0.96, 1.0), (0.9, 0.88), (0, 0.88)])
    # The same plastic pots with a white EcoTrivia print on the front (pot_logo)
    for name in ('plastic_green', 'plastic_black', 'plastic_terra'):
        brand_pot(name, f'{name}_brand', m['pot_print'], lambda z: 0.8 + 0.2 * z)
    ridged = [(0, 0), (0.78, 0), (0.84, 0.12), (0.8, 0.24), (0.9, 0.36), (0.85, 0.5), (0.95, 0.62), (0.9, 0.76), (1.0, 0.9), (1.0, 1.0), (0.92, 1.0), (0.88, 0.9), (0, 0.9)]
    for name, rgb in (('print_mint', (0.55, 0.85, 0.75)), ('print_peach', (0.95, 0.65, 0.5)), ('print_lilac', (0.7, 0.6, 0.9))):
        kit.make_pot_style(name, solid(f'PLA_{name}', rgb, 0.45), m['soil'], ridged, steps=8, smooth=False)
        # and with the mark printed in deep green across its flat faces and ridges
        outer = ridged[1:10]

        def ridge_r(z, outer=outer):
            for (r0, z0), (r1, z1) in zip(outer, outer[1:]):
                if z <= z1:
                    return r0 + (r1 - r0) * max(z - z0, 0) / (z1 - z0)
            return outer[-1][0]
        brand_pot(name, f'{name}_brand', m['pot_green_ink'], ridge_r, width=1.3, facets=8, knots=[zz for rr, zz in outer[1:-1]])
    straight = [(0, 0), (0.92, 0), (0.95, 0.03), (0.95, 1.0), (0.9, 1.0), (0.9, 0.9), (0, 0.9)]
    kit.make_pot_style('metal_brass', solid('Brass', (0.75, 0.55, 0.25), 0.25, 1.0), m['soil'], straight)
    kit.make_pot_style('metal_black', solid('BlackMetal', (0.04, 0.04, 0.045), 0.35, 0.9), m['soil'], straight)
    # Ceramic and metal planters with the EcoTrivia print: charcoal on the ceramics and brass (grey shows light on the web), gold on black metal
    ceramic = lambda z: 0.82 + 0.13 * min(max(z - 0.12, 0) / 0.7, 1)  # noqa: E731  wall radius of kit.POT_PROFILE
    for name, ink in (('white', 'pot_ink'), ('cream', 'pot_ink'), ('grey', 'pot_ink')):
        brand_pot(name, f'{name}_brand', m[ink], ceramic, width=1.35)
    for name, ink in (('metal_brass', 'pot_ink'), ('metal_black', 'pot_gold')):
        brand_pot(name, f'{name}_brand', m[ink], lambda z: 0.95, width=1.45)
    # Plants all over the store sit in pots with a smaller, softer mark (step 4)
    for name, ink in (('white', 'mark_taupe'), ('cream', 'mark_taupe'), ('grey', 'mark_light')):
        brand_pot(name, f'{name}_mark', m[ink], ceramic, width=0.9, centre=0.5)
        kit.MARK[name] = f'{name}_mark'
    brand_asset('planter_pot_clay', 'planter_pot_clay_mark', m['mark_cream'])
    kit.MARK['terracotta'] = 'terracotta_mark'
    # Wooden plant stand (three legs, a ring)
    legs = []
    for k in range(3):
        a = k * math.tau / 3
        legs.append(beam('StandLeg', (math.cos(a) * 0.2, math.sin(a) * 0.2, 0), (math.cos(a) * 0.13, math.sin(a) * 0.13, 0.62), 0.03, m['oak_dark'], tmp))
    ring = cylinder('StandTop', 0.17, 0.03, (0, 0, 0.6), m['oak_dark'], tmp, verts=24)
    proto('plant_stand', legs + [ring])
    # Seedling tray: black tray of cells with little sprouts drawn as green dabs
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.03))
    tray = bpy.context.object
    tray.scale = (0.5, 0.28, 0.06)
    tray.data.materials.append(m['charcoal'])
    sprouts = []
    for i in range(8):
        for j in range(4):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=5, radius=0.018, location=(-0.21 + i * 0.06, -0.09 + j * 0.06, 0.075))
            sp = bpy.context.object
            sp.scale = (1, 1, 0.6)
            sp.data.materials.append(solid('Sprout', (0.25, 0.6, 0.15), 0.6))
            sprouts.append(sp)
    proto('seedling_tray', [tray] + sprouts)
    # Hydroponic unit: white box with planting holes
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.09))
    hyd = bpy.context.object
    hyd.scale = (0.6, 0.25, 0.18)
    hyd.data.materials.append(glaze('HydroWhite', (0.85, 0.86, 0.85, 1), 0.3))
    holes = []
    for i in range(4):
        holes.append(cylinder('Hole', 0.04, 0.005, (-0.21 + i * 0.14, 0, 0.18), m['charcoal'], tmp, verts=16))
    proto('hydro_unit', [hyd] + holes)
    # Bowl of pebbles
    bowl = lathe('PebbleBowl', [(0, 0), (0.12, 0), (0.2, 0.06), (0.22, 0.08), (0.2, 0.08), (0.18, 0.065), (0, 0.065)], m['pot_grey'])
    pebbles = []
    for i in range(26):
        a, d = random.uniform(0, math.tau), random.uniform(0, 0.16)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.025, location=(math.cos(a) * d, math.sin(a) * d, 0.075))
        pb = bpy.context.object
        pb.scale = (1, random.uniform(0.7, 1), 0.6)
        pb.data.materials.append(solid('Pebble', (0.82, 0.8, 0.76) if i % 3 else (0.15, 0.15, 0.14), 0.4))
        pebbles.append(pb)
    proto('pebble_bowl', [bowl] + pebbles)
    # Kettle barbecue
    grill = []
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.3, location=(0, 0, 0.75))
    k = bpy.context.object
    k.scale = (1, 1, 0.85)
    k.data.materials.append(principled('Enamel', (0.02, 0.02, 0.02, 1), 0.25, 0.3))
    grill.append(k)
    for a in (0, 2.1, 4.2):
        grill.append(beam('GrillLeg', (math.cos(a) * 0.1, math.sin(a) * 0.1, 0.6), (math.cos(a) * 0.3, math.sin(a) * 0.3, 0), 0.025, m['steel'], tmp))
    proto('bbq', grill)
    # Mini gazebo (a pergola sample on the floor)
    gz = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            gz.append(beam('GazeboPost', (sx * 1.0, sy * 1.0, 0), (sx * 1.0, sy * 1.0, 2.2), 0.09, m['oak_dark'], tmp))
    for sy in (-1, 1):
        gz.append(beam('GazeboBeam', (-1.15, sy * 1.0, 2.2), (1.15, sy * 1.0, 2.2), 0.08, m['oak_dark'], tmp))
    for k2 in range(7):
        x = -0.9 + k2 * 0.3
        gz.append(beam('GazeboSlat', (x, -1.15, 2.3), (x, 1.15, 2.3), 0.05, m['oak'], tmp))
    proto('gazebo', gz)
    # Toolbox
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.1))
    tb = bpy.context.object
    tb.scale = (0.45, 0.2, 0.2)
    tb.data.materials.append(solid('ToolboxGreen', (0.12, 0.38, 0.18), 0.4, 0.3))
    handle = beam('ToolboxHandle', (-0.12, 0, 0.2), (0.12, 0, 0.2), 0.02, m['charcoal'], tmp)
    proto('toolbox', [tb, handle])
    # Bulb (teardrop)
    bulb = lathe('Bulb', [(0, 0), (0.025, 0.005), (0.03, 0.025), (0.02, 0.05), (0.006, 0.065), (0, 0.07)], solid('BulbSkin', (0.55, 0.38, 0.22), 0.8), steps=12)
    proto('bulb', [bulb])
    # Hose reel
    reel = []
    bpy.ops.mesh.primitive_torus_add(major_radius=0.18, minor_radius=0.04, location=(0, 0, 0.3), rotation=(math.pi / 2, 0, 0))
    reel.append(bpy.context.object)
    reel[-1].data.materials.append(solid('Hose', (0.15, 0.45, 0.15), 0.4))
    for sx in (-0.1, 0.1):
        reel.append(beam('ReelLeg', (sx, -0.08, 0), (sx, 0, 0.3), 0.025, m['charcoal'], tmp))
    proto('hose_reel', reel)
    # Cardboard cartons (stock under the tables) and an open kraft tray
    kraft = solid('Carton', (0.55, 0.4, 0.24), 0.85)
    tape = solid('Tape', (0.7, 0.58, 0.38), 0.4)
    for w, d, h in ((0.42, 0.3, 0.26), (0.34, 0.28, 0.2)):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, h / 2))
        cb = bpy.context.object
        cb.scale = (w, d, h)
        cb.data.materials.append(kraft)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, h / 2))
        tp = bpy.context.object
        tp.scale = (0.06, d * 1.01, h * 1.01)
        tp.data.materials.append(tape)
        proto('carton', [cb, tp])
    tray = lathe('KraftTray', [(0, 0), (0.15, 0), (0.15, 0.06), (0.14, 0.06), (0.14, 0.01), (0, 0.01)], kraft, steps=4, smooth=False)
    tray.rotation_euler = (0, 0, math.pi / 4)
    tray.scale = (1.4, 0.75, 1)
    proto('tray', [tray])
    # Orange fruit (for fruit plants)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.03)
    fr = bpy.context.object
    fr.data.materials.append(solid('Fruit', (0.95, 0.45, 0.05), 0.4))
    proto('fruit', [fr])
    bpy.context.view_layer.layer_collection.children['LIB'].exclude = True


# ── Building ────────────────────────────────────────────────────────────────────────────────

def building(m):
    c = collection('Building')
    steel, glass = m['steel'], m['glass']
    box('Floor', (HW * 2, HL * 2, 0.1), (0, 0, -0.05), m['floor'], c)
    box('Ground', (240, 240, 0.1), (0, 0, -0.16 - DROP), m['ground'], c)
    # Base walls, glass walls, gables, roof
    for side in (-1, 1):
        box(f'Base_{side}', (0.18, HL * 2, 0.45), (side * HW, 0, 0.225), m['white'], c)
        quad(f'Wall_{side}', [(side * HW, -HL, 0.45), (side * HW, HL, 0.45), (side * HW, HL, EAVE), (side * HW, -HL, EAVE)], glass, c)
        quad(f'Roof_{side}', [(side * HW, -HL, EAVE), (side * HW, HL, EAVE), (0, HL, RIDGE), (0, -HL, RIDGE)], glass, c)
    box('Base_back', (HW * 2, 0.18, 0.45), (0, HL, 0.225), m['white'], c)
    quad('Wall_back', [(-HW, HL, 0.45), (HW, HL, 0.45), (HW, HL, EAVE), (-HW, HL, EAVE)], glass, c)
    # Front: base and glass either side of the doors, glass above them
    for side in (-1, 1):
        x0, x1 = side * DOOR_W / 2, side * HW
        box(f'Base_front_{side}', (abs(x1 - x0), 0.18, 0.45), ((x0 + x1) / 2, -HL, 0.225), m['white'], c)
    # (front glass, its gable and frames: shopfront())
    for end in (1,):
        me = bpy.data.meshes.new('Gable')
        me.from_pydata([(-HW, end * HL, EAVE), (HW, end * HL, EAVE), (0, end * HL, RIDGE)], [], [(0, 1, 2)])
        g = bpy.data.objects.new(f'Gable_{end}', me)
        g.data.materials.append(glass)
        c.objects.link(g)
    # Steel frame
    bays = 12
    for i in range(bays + 1):
        y = -HL + i * (2 * HL / bays)
        for side in (-1, 1):
            beam('Column', (side * HW, y, 0), (side * HW, y, EAVE), 0.14, steel, c)
            beam('Rafter', (side * HW, y, EAVE), (0, y, RIDGE), 0.12, steel, c)
            if i < bays:
                for k in (1, 2):
                    yy = y + k * (2 * HL / bays) / 3
                    beam('Mullion', (side * HW, yy, 0.45), (side * HW, yy, EAVE), 0.04, steel, c)
                    beam('RoofBar', (side * HW, yy, EAVE), (0, yy, RIDGE), 0.04, steel, c)
    beam('Ridge', (0, -HL, RIDGE), (0, HL, RIDGE), 0.14, steel, c)
    for side in (-1, 1):
        beam('Eave', (side * HW, -HL, EAVE), (side * HW, HL, EAVE), 0.14, steel, c)
        for t in (0.25, 0.5, 0.75):
            z = EAVE + (RIDGE - EAVE) * t
            x = side * HW * (1 - t)
            beam('Purlin', (x, -HL, z), (x, HL, z), 0.07, steel, c)
    for end in (1,):
        for k in range(1, 12):
            x = -HW + k * (2 * HW / 12)
            beam('EndMullion', (x, end * HL, 0.45), (x, end * HL, EAVE), 0.045, steel, c)
    for y in (-HL + 2 * (2 * HL / bays), 0, HL - 2 * (2 * HL / bays)):
        beam('Tie', (-HW, y, EAVE), (HW, y, EAVE), 0.09, steel, c)
    # Door frame and open sliding doors (pushed aside)
    for x in (-DOOR_W / 2, DOOR_W / 2):
        beam('DoorPost', (x, -HL, 0), (x, -HL, 3.0), 0.1, steel, c)
    beam('DoorHead', (-DOOR_W / 2, -HL, 3.0), (DOOR_W / 2, -HL, 3.0), 0.12, steel, c)
    for side in (-1, 1):
        quad(f'Door_{side}', [(side * (DOOR_W / 2 + 0.05), -HL - 0.08, 0.02), (side * (DOOR_W / 2 + DOOR_W / 2), -HL - 0.08, 0.02),
                              (side * DOOR_W, -HL - 0.08, 2.95), (side * (DOOR_W / 2 + 0.05), -HL - 0.08, 2.95)], glass, c)
    return c


def facade(m):
    """Entrance (entrance.png): stone landing and lit steps, wood canopy on black posts,
    framed glass doors slid open, big round planters with ferns either side."""
    c = collection('Facade')
    stone = m['step_stone']
    front = -HL
    edge = front - LANDING
    # Landing and the steps below it: solid blocks down to the forecourt
    box('Landing', (STEP_HALF * 2, LANDING, DROP + 0.05), (0, front - LANDING / 2, -(DROP + 0.05) / 2), stone, c)
    for k in range(1, STEPS):
        top = -k * STEP_RISE
        y_out = edge - k * STEP_RUN
        box('EntryStep', (STEP_HALF * 2, STEP_RUN, top + DROP + 0.05), (0, y_out + STEP_RUN / 2, (top - DROP - 0.05) / 2), stone, c)
    # A warm LED strip tucked under each step edge
    for k in range(STEPS):
        box('StepLED', (STEP_HALF * 2 - 0.2, 0.02, 0.03), (0, edge - k * STEP_RUN + 0.012, -k * STEP_RISE - 0.045), m['led'], c)
    # Stone plinth along the front either side of the steps (under the glass and the wings)
    for s in (-1, 1):
        x0, x1 = s * STEP_HALF, s * (HW + 6.8)
        box(f'Plinth_front_{s}', (abs(x1 - x0), 0.3, DROP + 0.05), ((x0 + x1) / 2, front - 0.15, -(DROP + 0.05) / 2), stone, c)
    # Foundation under the greenhouse and the wings (the ground outside is lower than the shop floor)
    box('Foundation', (HW * 2 + 0.2, HL * 2, DROP + 0.2), (0, 0, -(DROP + 0.2) / 2 - 0.02), stone, c)
    for s in (-1, 1):
        box(f'Foundation_wing_{s}', (6.7, 5.1, DROP + 0.2), (s * (HW + 3.35), front + 2.55, -(DROP + 0.2) / 2 - 0.02), stone, c)
    # Canopy over the doors: dark slab, cedar underneath, downlights, two black posts
    cw, cd, cz = 10.0, 2.3, 3.55
    slab('CanopyRoof', [(-cw / 2, front - cd, cz + 0.42), (cw / 2, front - cd, cz + 0.42), (cw / 2, front, cz + 0.42), (-cw / 2, front, cz + 0.42)],
         0.42, m['roof'], m['cedar'], c)
    for x in (-cw / 2 + 0.35, cw / 2 - 0.35):
        beam('CanopyPost', (x, front - cd + 0.3, 0), (x, front - cd + 0.3, cz), 0.2, m['charcoal'], c)
    downlights([(x, front - cd / 2 + dy, cz) for x in (-3.3, -1.1, 1.1, 3.3) for dy in (-0.45, 0.45)], m, c)
    # Glass doors: black frame round the opening and round each leaf; leaves slid open
    fy = front - 0.05
    for x in (-DOOR_W / 2, DOOR_W / 2):
        beam('DoorFrame', (x, fy, 0), (x, fy, 3.0), 0.14, m['charcoal'], c)
    beam('DoorFrame', (-DOOR_W / 2, fy, 3.0), (DOOR_W / 2, fy, 3.0), 0.16, m['charcoal'], c)
    for s in (-1, 1):
        xa, xb = s * (DOOR_W / 2 + 0.05), s * DOOR_W
        ly = front - 0.12
        for a, b in [((xa, ly, 0.03), (xb, ly, 0.03)), ((xa, ly, 2.92), (xb, ly, 2.92)),
                     ((xa, ly, 0.03), (xa, ly, 2.92)), ((xb, ly, 0.03), (xb, ly, 2.92))]:
            beam('DoorLeaf', a, b, 0.07, m['charcoal'], c)
        beam('DoorHandle', (xa + s * 0.12, ly - 0.05, 0.9), (xa + s * 0.12, ly - 0.05, 1.5), 0.03, m['steel'], c)
    # Big round dark planters with full ferns, either side of the door
    profile = [(0.0, 0.0), (0.34, 0.0), (0.46, 0.08), (0.56, 0.3), (0.6, 0.62), (0.62, 0.7), (0.56, 0.7), (0.52, 0.62), (0.0, 0.62)]
    for s in (-1, 1):
        x, y = s * 3.4, front - 1.05
        pot = lathe('EntrancePot', profile, m['planter_dark'], steps=48)
        bm = bmesh.new()
        bm.from_mesh(pot.data)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])   # spun faces can come out facing inwards
        bm.to_mesh(pot.data)
        bm.free()
        pot.location = (x, y, 0)
        link(pot, c)
        wall = lambda z: float(np.interp(z, [0.08, 0.3, 0.62], [0.46, 0.56, 0.6]))  # noqa: E731
        mark = wrapped_mark('EntranceLogo', m['mark_brass'], wall, 0.62, 0.36, gap=0.006)
        mark.location = (x, y, 0)
        link(mark, c)
        cylinder('EntranceSoil', 0.53, 0.02, (x, y, 0.6), m['soil'], c, verts=32)
        # A full crown: one tall in the middle, four round the rim leaning out
        place('fern_02', (x, y, 0.6), c, height=1.35, rot=0.0)
        for k in range(4):
            a = k * math.tau / 4 + 0.4
            place('fern_02', (x + math.cos(a) * 0.32, y + math.sin(a) * 0.32, 0.62), c, height=1.05, rot=a)
    return c


# ── Shop front (Docs/virtual-store-reference/entrance.png) ──────────────────────────────────
PAV_DEPTH = 6.0            # the front pavilion covers the first 6 m of the greenhouse
PAV_OVER, PAV_SIDE = 1.4, 0.8   # roof overhang at the front and past the side walls
PAV_EAVE, PAV_PITCH = 5.0, 0.42  # eave height at the overhang edge; rise per metre
ROOF_T = 0.32              # roof thickness: the dark fascia band you see from the street
WING_W, WING_D, WING_H = 6.5, 5.0, 4.3   # glass wings either side, flat roofs
GLASS_FRONT = -HL


def pav_top(x):
    return PAV_EAVE + (HW + PAV_SIDE - abs(x)) * PAV_PITCH


def pav_under(x):
    return pav_top(x) - ROOF_T


def slab(name, top, thick, top_mat, under_mat, coll):
    """A roof panel: four top corners, pushed down by `thick`. Top and edges dark metal, underside wood."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    t = [bm.verts.new(Vector(p)) for p in top]
    b = [bm.verts.new(Vector(p) - Vector((0, 0, thick))) for p in top]
    faces = [bm.faces.new(t), bm.faces.new(list(reversed(b)))]
    for i in range(4):
        j = (i + 1) % 4
        faces.append(bm.faces.new([t[j], t[i], b[i], b[j]]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces:
        f.material_index = 1 if f.normal.z < -0.5 else 0
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    o.data.materials.append(top_mat)
    o.data.materials.append(under_mat)
    coll.objects.link(o)
    return o


def leaf(name, length, width, loc, tilt, mat, coll):
    """A flat, pointed leaf (the logo), facing the street."""
    pts = []
    n = 14
    for k in range(n + 1):
        t = k / n
        pts.append((math.sin(math.pi * t) ** 0.85 * width / 2, t * length))
    outline = pts + [(-x, y) for x, y in reversed(pts[1:-1])]
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [bm.verts.new((x, 0, y)) for x, y in outline]
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]:
        v.co.y += 0.05
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    o.location = loc
    o.rotation_euler = (0, tilt, 0)
    o.data.materials.append(mat)
    coll.objects.link(o)
    return o


def logo(x, z, y, size, m, coll):
    """Two bright leaves from one stem, like the EcoTrivia mark."""
    leaf('LogoLeaf', 0.62 * size, 0.34 * size, (x - 0.04 * size, y, z), math.radians(-38), m['leaf'], coll)
    leaf('LogoLeaf', 0.74 * size, 0.4 * size, (x + 0.04 * size, y, z), math.radians(34), m['leaf'], coll)


def downlights(points, m, coll, tilt=0.0):
    for (x, y, z) in points:
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.075, depth=0.03, location=(x, y, z - 0.012),
                                            rotation=(0, tilt if x >= 0 else -tilt, 0))
        o = bpy.context.object
        o.name = 'Downlight'
        o.data.materials.append(m['downlight'])
        link(o, coll)


def shopfront(m):
    """The street face: tall dark gable roof over the first bay, glass front, walnut sign, glass wings."""
    c = collection('Shopfront')
    y0, y1 = GLASS_FRONT - PAV_OVER, GLASS_FRONT + PAV_DEPTH
    ridge = pav_top(0)
    # Roof: two sloping panels and a ridge cap
    for s in (-1, 1):
        xe = s * (HW + PAV_SIDE)
        slab(f'PavRoof_{s}', [(xe, y0, PAV_EAVE), (xe, y1, PAV_EAVE), (0, y1, ridge), (0, y0, ridge)], ROOF_T, m['roof'], m['cedar'], c)
    beam('RidgeCap', (0, y0, ridge + 0.02), (0, y1, ridge + 0.02), 0.22, m['roof'], c)
    # Back of the pavilion: close the gap between its roof and the greenhouse roof behind it
    for s in (-1, 1):
        quad(f'PavBack_{s}', [(0, y1, RIDGE), (s * HW, y1, EAVE), (s * HW, y1, pav_under(HW)), (0, y1, pav_under(0))], m['roof'], c)
    # Glass front up into the gable, with the doorway left open
    xs = DOOR_W / 2
    for s in (-1, 1):
        quad(f'Front_{s}', [(s * xs, GLASS_FRONT, 0.45), (s * HW, GLASS_FRONT, 0.45), (s * HW, GLASS_FRONT, pav_under(HW)),
                            (s * xs, GLASS_FRONT, pav_under(xs))], m['glass'], c)
    me = bpy.data.meshes.new('FrontTop')
    me.from_pydata([(-xs, GLASS_FRONT, 3.0), (xs, GLASS_FRONT, 3.0), (xs, GLASS_FRONT, pav_under(xs)),
                    (0, GLASS_FRONT, pav_under(0)), (-xs, GLASS_FRONT, pav_under(xs))], [], [(0, 1, 2, 3, 4)])
    o = bpy.data.objects.new('FrontTop', me)
    o.data.materials.append(m['glass'])
    c.objects.link(o)
    # Black frames: verticals every 1.3 m, transoms at door height and at the eave line, posts at the corners
    fy = GLASS_FRONT - 0.04
    k = 0
    while True:
        x = xs + k * 1.3
        if x > HW - 0.1:
            break
        for s in (-1, 1):
            beam('FrontMullion', (s * x, fy, 0.45), (s * x, fy, pav_under(x)), 0.07, m['charcoal'], c)
        k += 1
    for x in [i * 1.0 for i in range(-1, 2)]:
        if x:
            beam('FrontMullion', (x, fy, 3.0), (x, fy, pav_under(x)), 0.07, m['charcoal'], c)
    for z in (3.0, PAV_EAVE):
        for s in (-1, 1):
            x_end = HW if z < pav_under(HW) else HW - (z - pav_under(HW)) / PAV_PITCH
            beam('FrontTransom', (s * (xs if z == 3.0 else 0), fy, z), (s * x_end, fy, z), 0.08, m['charcoal'], c)
    for x in (-HW, -7.0, 7.0, HW):
        beam('FrontPost', (x, fy - 0.06, 0), (x, fy - 0.06, pav_under(x) + 0.02), 0.26, m['charcoal'], c)
    # Walnut plank sign in the gable: leaf logo, name, tagline (entrance.png)
    pw, ph, pz = 7.4, 3.0, 6.75
    py = GLASS_FRONT - 0.32
    boards = 11
    for i in range(boards):
        bz = pz - ph / 2 + (i + 0.5) * ph / boards
        box('GableBoard', (pw, 0.22, ph / boards - 0.018), (0, py, bz), m['gable_wood'], c)
    box('GableBacker', (pw - 0.1, 0.1, ph - 0.05), (0, py + 0.1, pz), m['charcoal'], c)
    face = py - 0.12
    logo(0, pz + 0.62, face - 0.02, 1.1, m, c)
    text('GableName', 'EcoTrivia', 'Arial Rounded Bold.ttf', 1.05, (0, face - 0.03, pz - 0.05), (math.radians(90), 0, 0), m['sign_white'], c, extrude=0.03)
    text('GableTagline', 'Grow • Decorate • Breathe', 'Arial Rounded Bold.ttf', 0.4, (0, face - 0.03, pz - 0.95), (math.radians(90), 0, 0), m['sign_white'], c, extrude=0.015)
    # Downlights in the cedar soffit along the front overhang
    pts = []
    for s in (-1, 1):
        for k in range(1, 9):
            x = s * k * 1.6
            if abs(x) < HW + PAV_SIDE - 0.3:
                pts.append((x, GLASS_FRONT - PAV_OVER / 2, pav_under(x)))
    downlights(pts, m, c, tilt=math.atan(PAV_PITCH))
    # Wings: lower glass rooms either side, flat roofs with cedar soffits, plants inside
    for s in (-1, 1):
        xa, xb = s * HW, s * (HW + WING_W)
        lo, hi = min(xa, xb), max(xa, xb)
        mid = (xa + xb) / 2
        box(f'WingFloor_{s}', (WING_W, WING_D, 0.1), (mid, GLASS_FRONT + WING_D / 2, -0.05), m['floor'], c)
        rx0, rx1 = lo - (0.0 if s > 0 else 0.6), hi + (0.6 if s > 0 else 0.0)
        slab(f'WingRoof_{s}', [(rx0, GLASS_FRONT - 1.8, WING_H + 0.36), (rx1, GLASS_FRONT - 1.8, WING_H + 0.36),
                               (rx1, GLASS_FRONT + WING_D + 0.3, WING_H + 0.36), (rx0, GLASS_FRONT + WING_D + 0.3, WING_H + 0.36)],
             0.36, m['roof'], m['cedar'], c)
        box(f'Base_wing_{s}', (WING_W, 0.18, 0.45), (mid, GLASS_FRONT, 0.225), m['white'], c)
        quad(f'WingFront_{s}', [(xa, GLASS_FRONT, 0.45), (xb, GLASS_FRONT, 0.45), (xb, GLASS_FRONT, WING_H), (xa, GLASS_FRONT, WING_H)], m['glass'], c)
        box(f'Base_wingside_{s}', (0.18, WING_D, 0.45), (xb, GLASS_FRONT + WING_D / 2, 0.225), m['white'], c)
        quad(f'WingSide_{s}', [(xb, GLASS_FRONT, 0.45), (xb, GLASS_FRONT + WING_D, 0.45), (xb, GLASS_FRONT + WING_D, WING_H), (xb, GLASS_FRONT, WING_H)], m['glass'], c)
        box(f'WingBack_{s}', (WING_W, 0.16, WING_H), (mid, GLASS_FRONT + WING_D, WING_H / 2), m['charcoal'], c)
        for k in range(1, 5):
            x = xa + s * k * WING_W / 5
            beam('FrontMullion', (x, fy, 0.45), (x, fy, WING_H), 0.07, m['charcoal'], c)
        beam('FrontTransom', (xa, fy, 3.0), (xb, fy, 3.0), 0.08, m['charcoal'], c)
        beam('FrontPost', (xb, fy - 0.06, 0), (xb, fy - 0.06, WING_H), 0.26, m['charcoal'], c)
        beam('WingPost', (xb + s * 0.3, GLASS_FRONT - 1.6, 0), (xb + s * 0.3, GLASS_FRONT - 1.6, WING_H), 0.2, m['charcoal'], c)
        downlights([(mid + s * d, GLASS_FRONT - 0.9, WING_H) for d in (-2.2, 0, 2.2)], m, c)
        # A table of plants and big floor plants, seen through the glass
        fill_table('indoor-plants' if s < 0 else 'hanging-plants', mid, GLASS_FRONT + 3.0, m, c, samples=True)
        for d in (-2.4, 2.4):
            place('potted_plant_02', (mid + d, GLASS_FRONT + 1.0, 0), c, height=random.uniform(1.3, 1.7))
    return c


# ── Left wing: stacked-stone wall with the logo, tropical planter bed, uplights (entrance.png) ──

def stacked_stone_image(name, metres=2.0, px=1024, seed=7):
    """Stacked natural stone: courses of thin, long stones in greys and warm browns, dark joints.
    A real picture (not Blender nodes), so the website shows it too. Covers `metres` × `metres`."""
    rng = np.random.default_rng(seed)
    ppm = px / metres
    a = np.empty((px, px, 3), np.float32)
    a[:] = (0.06, 0.055, 0.05)
    y = 0
    while y < px:
        rh = int(rng.uniform(0.05, 0.13) * ppm)
        x = -int(rng.uniform(0, 0.3) * ppm)
        while x < px:
            sw = int(rng.uniform(0.18, 0.6) * ppm)
            tone = rng.uniform(0.14, 0.42) ** 1.1
            warm = rng.uniform(-0.02, 0.08)
            col = np.array([tone + warm, tone + warm * 0.55, tone - warm * 0.3], np.float32)
            x0, x1, y0, y1 = max(x + 3, 0), min(x + sw - 3, px), y + 3, min(y + rh - 3, px)
            if x1 > x0 and y1 > y0:
                patch = col + rng.normal(0, 0.03, (y1 - y0, x1 - x0, 1)).astype(np.float32)
                patch *= np.linspace(1.08, 0.82, y1 - y0, dtype=np.float32)[:, None, None]  # rounded faces
                a[y0:y1, x0:x1] = patch
            x += sw
        y += rh
    img = bpy.data.images.new(name, px, px)
    rgba = np.concatenate([np.clip(a, 0, 1), np.ones((px, px, 1), np.float32)], axis=2)
    img.pixels.foreach_set(rgba[::-1].ravel())
    img.pack()
    return img


def uv_world(o, metres):
    """UVs from world position, so a picture repeats every `metres` on every face whatever the box size."""
    me = o.data
    uv = me.uv_layers[0] if me.uv_layers else me.uv_layers.new(name='UVMap')
    mw = o.matrix_world
    for poly in me.polygons:
        n = poly.normal
        for li in poly.loop_indices:
            co = mw @ me.vertices[me.loops[li].vertex_index].co
            if abs(n.y) >= max(abs(n.x), abs(n.z)):
                uv.data[li].uv = (co.x / metres, co.z / metres)
            elif abs(n.x) >= abs(n.z):
                uv.data[li].uv = (co.y / metres, co.z / metres)
            else:
                uv.data[li].uv = (co.x / metres, co.y / metres)


def left_wing(m):
    c = collection('LeftWing')
    stone = image_mat('StackedStone', stacked_stone_image('StackedStone'), rough=0.88)
    cap = m['step_stone']
    front = -HL
    outer = -(HW + WING_W)
    # Tall stone wall across the left of the wing front, black post where it meets the glass
    wx0, wx1 = outer, outer + 4.2
    wall = box('StoneWall', (wx1 - wx0, 0.45, WING_H + DROP), ((wx0 + wx1) / 2, front - 0.25, (WING_H - DROP) / 2), stone, c)
    uv_world(wall, 2.0)
    beam('WallPost', (wx1 + 0.12, front - 0.3, -DROP), (wx1 + 0.12, front - 0.3, WING_H), 0.24, m['charcoal'], c)
    face = front - 0.25 - 0.225 - 0.03
    cx = (wx0 + wx1) / 2
    logo(cx, 3.15, face, 1.0, m, c)
    text('WallName', 'EcoTrivia', 'Arial Rounded Bold.ttf', 0.82, (cx, face - 0.01, 2.4), (math.radians(90), 0, 0), m['sign_white'], c, extrude=0.03)
    # Raised stone bed along the wing front, from the wall's corner to the steps
    bx0, bx1 = outer - 0.4, -STEP_HALF - 0.2
    by0, by1 = front - 1.85, front - 0.48
    bed = box('PlanterBed', (bx1 - bx0, by1 - by0, 0.6), ((bx0 + bx1) / 2, (by0 + by1) / 2, -DROP + 0.3), stone, c)
    uv_world(bed, 2.0)
    box('BedSoil', (bx1 - bx0 - 0.24, by1 - by0 - 0.24, 0.02), ((bx0 + bx1) / 2, (by0 + by1) / 2, -DROP + 0.6), m['soil'], c)
    box('BedCap', (bx1 - bx0 + 0.06, 0.2, 0.06), ((bx0 + bx1) / 2, by0 + 0.08, -DROP + 0.62), cap, c)
    for x in (bx0 + 0.08, bx1 - 0.08):
        box('BedCap', (0.2, by1 - by0, 0.06), (x, (by0 + by1) / 2, -DROP + 0.62), cap, c)
    # Tropical planting: tall broad leaves at the back, anthuriums and calatheas, low grasses in front
    rnd = random.Random(31)
    soil = -DROP + 0.61
    rows = [
        (by1 - 0.3, 0.85, [('fern_02', 1.6, 2.1), ('calathea_orbifolia_01', 1.1, 1.4), ('fern_02', 1.5, 1.9), ('anthurium_botany_01', 1.0, 1.3)]),
        (by1 - 0.72, 0.7, [('anthurium_botany_01', 0.7, 0.95), ('calathea_orbifolia_01', 0.6, 0.85), ('fern_02', 0.8, 1.0)]),
        (by0 + 0.32, 0.5, [('grass_medium_02', 0.3, 0.45), ('periwinkle_plant', 0.28, 0.38)]),
    ]
    for y, gap, kinds in rows:
        x = bx0 + 0.45
        k = 0
        while x < bx1 - 0.3:
            asset, h0, h1 = kinds[k % len(kinds)]
            place(asset, (x + rnd.uniform(-0.12, 0.12), y + rnd.uniform(-0.08, 0.08), soil), c,
                  height=rnd.uniform(h0, h1), rot=rnd.uniform(0, math.tau), variant=rnd.randrange(8))
            x += gap * rnd.uniform(0.85, 1.15)
            k += 1
    # Warm uplights in the bed: a glowing fitting you can see, and a real light up into the leaves and the wall
    for k in range(6):
        x = bx0 + 0.9 + k * (bx1 - bx0 - 1.8) / 5
        y = by0 + 0.55
        cylinder('Uplight', 0.06, 0.05, (x, y, soil - 0.01), m['downlight'], c, verts=16)
        light = bpy.data.lights.new('Uplight', 'SPOT')
        light.energy = 70
        light.color = (1.0, 0.74, 0.45)
        light.spot_size = math.radians(70)
        light.spot_blend = 0.6
        light.shadow_soft_size = 0.05
        lo = bpy.data.objects.new('Uplight', light)
        lo.location = (x, y, soil + 0.06)
        lo.rotation_euler = (math.pi - 0.3, 0, 0)  # up, leaning back towards the wall
        c.objects.link(lo)
    return c


# ── Right wing: store directory board, flower bed, boulder, street lamp (entrance.png) ──────

def icon(kind, x, z, y, m, coll, size=0.22):
    """Small white line-style pictograms for the directory board, built from flat pieces."""
    mat = m['sign_white']
    r = size / 2
    if kind == 'plants':
        leaf('Icon', size * 0.7, size * 0.42, (x - 0.02 * size, y, z - r), math.radians(-35), mat, coll)
        leaf('Icon', size * 0.8, size * 0.46, (x + 0.02 * size, y, z - r), math.radians(32), mat, coll)
    elif kind == 'pots':
        me = bpy.data.meshes.new('Icon')
        me.from_pydata([(x - r * 0.7, y, z - r), (x + r * 0.7, y, z - r), (x + r, y, z + r * 0.45), (x - r, y, z + r * 0.45)], [], [(0, 1, 2, 3)])
        o = bpy.data.objects.new('Icon', me)
        o.data.materials.append(mat)
        coll.objects.link(o)
        box('Icon', (size * 1.1, 0.02, size * 0.16), (x, y, z + r * 0.6), mat, coll)
    elif kind == 'seeds':
        for dx, dz, a in ((-0.3, -0.25, 20), (0.3, -0.3, -25), (0.0, 0.2, 5)):
            leaf('Icon', size * 0.45, size * 0.3, (x + dx * size, y, z + dz * size), math.radians(a), mat, coll)
    elif kind == 'care':  # a water drop: a pointed leaf, tip up
        leaf('Icon', size * 0.95, size * 0.62, (x, y, z - r * 0.95), 0.0, mat, coll)
    elif kind == 'gift':
        box('Icon', (size * 0.95, 0.02, size * 0.75), (x, y, z - r * 0.2), mat, coll)
        box('Icon', (size * 1.05, 0.03, size * 0.18), (x, y - 0.012, z + r * 0.25), m['charcoal'], coll)
        box('Icon', (size * 0.14, 0.03, size * 0.8), (x, y - 0.012, z - r * 0.2), m['charcoal'], coll)
        leaf('Icon', size * 0.3, size * 0.2, (x - 0.02, y, z + r * 0.35), math.radians(-60), mat, coll)
        leaf('Icon', size * 0.3, size * 0.2, (x + 0.02, y, z + r * 0.35), math.radians(60), mat, coll)
    elif kind == 'corporate':  # briefcase
        box('Icon', (size, 0.02, size * 0.68), (x, y, z - r * 0.2), mat, coll)
        box('Icon', (size * 0.42, 0.02, size * 0.08), (x, y, z + r * 0.42), mat, coll)
        for dx in (-0.17, 0.17):
            box('Icon', (size * 0.08, 0.02, size * 0.2), (x + dx * size, y, z + r * 0.3), mat, coll)


def bed_bloom(loc, colour, height, coll, m, rnd):
    """A hydrangea planted straight in the bed (no pot): leafy bush with mop-head flowers on top."""
    top = Vector(loc)
    for k in range(6):
        a = k * math.tau / 6 + rnd.uniform(-0.3, 0.3)
        d = 0.05 if k % 2 else 0.12
        place('periwinkle_plant', top + Vector((math.cos(a) * d, math.sin(a) * d, 0)), coll,
              height=height * rnd.uniform(0.66, 0.84), rot=rnd.uniform(0, math.tau), variant=rnd.randrange(8))
    place('calathea_orbifolia_01', top, coll, height=height * 0.62, rot=rnd.uniform(0, math.tau), variant=rnd.randrange(8))
    for k in range(rnd.randint(3, 5)):
        a = rnd.uniform(0, math.tau)
        d = rnd.uniform(0.04, 0.14)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rnd.uniform(0.09, 0.13),
                                              location=top + Vector((math.cos(a) * d, math.sin(a) * d, height * rnd.uniform(0.68, 0.86))))
        head = bpy.context.object
        head.scale = (1, 1, 0.85)
        head.data.materials.append(m['head_core'])
        mod = head.modifiers.new('Florets', 'NODES')
        mod.node_group = kit.FLORET_GROUPS[colour]
        link(head, coll)


def boulder(name, loc, size, mat, coll, seed=3):
    rng = np.random.default_rng(seed)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=(0, 0, 0))
    o = bpy.context.object
    o.name = name
    for v in o.data.vertices:
        n = v.co.normalized()
        bump = (1 + 0.16 * math.sin(3.1 * n.x + 1.7) * math.cos(2.3 * n.y) + 0.1 * math.sin(5.3 * n.z + 0.4 * n.x)
                + rng.uniform(-0.05, 0.05))
        flat = max(n.z, -0.2) if n.z < 0 else n.z * (0.85 + 0.15 * abs(n.x))   # flatter top, sits on the ground
        v.co = Vector((n.x * size[0], n.y * size[1], flat * size[2])) * bump
    o.location = loc
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat)
    return link(o, coll)


def right_wing(m):
    c = collection('RightWing')
    stone = bpy.data.materials.get('StackedStone')
    front = -HL
    rnd = random.Random(47)
    # Directory board: dark walnut, the store's areas with icons, beside the pavilion's corner post
    dx0, dx1 = HW + 0.45, HW + 2.75
    dz0, dz1 = -DROP, 3.85
    dy = front - 0.42
    planks = 12
    for i in range(planks):
        z = dz0 + (i + 0.5) * (dz1 - dz0) / planks
        box('DirectoryBoard', (dx1 - dx0, 0.16, (dz1 - dz0) / planks - 0.012), ((dx0 + dx1) / 2, dy, z), m['walnut'], c)
    box('DirectoryBack', (dx1 - dx0 - 0.08, 0.06, dz1 - dz0 - 0.05), ((dx0 + dx1) / 2, dy + 0.08, (dz0 + dz1) / 2), m['charcoal'], c)
    beam('DirectoryFrame', (dx0 - 0.04, dy, dz1 + 0.04), (dx1 + 0.04, dy, dz1 + 0.04), 0.1, m['charcoal'], c)
    face = dy - 0.09
    entries = [('plants', 'Plants'), ('pots', 'Pots & Planters'), ('seeds', 'Seeds'), ('care', 'Plant Care'),
               ('gift', 'Gifting'), ('corporate', 'Corporate Gifts')]
    for k, (kind, label) in enumerate(entries):
        z = 3.3 - k * 0.5
        icon(kind, dx0 + 0.32, z, face, m, c)
        text('DirectoryLabel', label, 'Arial Rounded Bold.ttf', 0.2, (dx0 + 0.58, face - 0.01, z), (math.radians(90), 0, 0),
             m['sign_white'], c, extrude=0.008, align='LEFT')
    # Low stone flower bed from the steps to the wing's corner
    bx0, bx1 = STEP_HALF + 0.2, HW + WING_W + 0.4
    by0, by1 = front - 1.85, front - 0.55
    bed = box('FlowerBed', (bx1 - bx0, by1 - by0, 0.45), ((bx0 + bx1) / 2, (by0 + by1) / 2, -DROP + 0.225), stone, c)
    uv_world(bed, 2.0)
    soil = -DROP + 0.46
    box('FlowerSoil', (bx1 - bx0 - 0.24, by1 - by0 - 0.24, 0.02), ((bx0 + bx1) / 2, (by0 + by1) / 2, soil - 0.01), m['soil'], c)
    box('FlowerBedCap', (bx1 - bx0 + 0.06, 0.2, 0.06), ((bx0 + bx1) / 2, by0 + 0.08, soil + 0.01), m['step_stone'], c)
    for x in (bx0 + 0.08, bx1 - 0.08):
        box('FlowerBedCap', (0.2, by1 - by0, 0.06), (x, (by0 + by1) / 2, soil + 0.01), m['step_stone'], c)
    # Blooms in drifts of colour, greenery between, low grass along the front
    drifts = ['pink', 'pink', 'magenta', 'white', 'purple', 'pink', 'magenta', 'white']
    x = bx0 + 0.45
    k = 0
    while x < bx1 - 0.35:
        colour = drifts[(k // 3) % len(drifts)]
        for y in (by1 - 0.35, by0 + 0.62):
            bed_bloom((x + rnd.uniform(-0.1, 0.1), y + rnd.uniform(-0.06, 0.06), soil), colour, rnd.uniform(0.55, 0.75), c, m, rnd)
        place('grass_medium_02', (x, by0 + 0.25, soil), c, height=rnd.uniform(0.28, 0.4), rot=rnd.uniform(0, math.tau), variant=rnd.randrange(8))
        x += rnd.uniform(0.5, 0.62)
        k += 1
    # A big pale boulder at the end of the bed, on the forecourt
    boulder('Boulder', (HW + WING_W + 0.3, front - 2.55, -DROP + 0.12), (0.95, 0.7, 0.62), m['boulder'], c)
    # One modern street lamp at the corner (replaces the two old ones)
    lx, ly = 14.8, STREET_Y - 1.2   # inside the view from across the road, in front of the flower bed
    beam('LampPost', (lx, ly, -DROP), (lx, ly, 5.6), 0.14, m['charcoal'], c)
    beam('LampArm', (lx, ly, 5.6), (lx - 1.3, ly, 5.6), 0.1, m['charcoal'], c)
    box('LampHousing', (0.95, 0.3, 0.1), (lx - 1.45, ly, 5.6), m['charcoal'], c)
    box('LampHead', (0.85, 0.24, 0.02), (lx - 1.45, ly, 5.54), m['lamp'], c)
    return c


# ── Framing trees and golden-hour light (entrance.png) ───────────────────────────────────────
FRAME_TREES = [(-13.5, STREET_Y - 4.6, 11.5), (15.8, STREET_Y - 4.4, 10.5)]   # x, y, height: either side of the view


def frame_trees(m):
    """Two big trees on the pavement framing the shop front from across the road. Real 3D on the website
    (unlike the far-off trees, which are painted into the sky), each in a planting pit in the paving."""
    c = collection('FrameTrees')
    for k, (x, y, h) in enumerate(FRAME_TREES):
        box('TreePit', (1.5, 1.5, 0.03), (x, y, -DROP + 0.025), m['soil'], c)
        for dx, dy, w, d in ((0, 0.78, 1.62, 0.06), (0, -0.78, 1.62, 0.06), (0.78, 0, 0.06, 1.62), (-0.78, 0, 0.06, 1.62)):
            box('TreePitEdge', (w, d, 0.05), (x + dx, y + dy, -DROP + 0.03), m['charcoal'], c)
        place('island_tree_02', (x, y, -DROP + 0.02), c, height=h, rot=1.2 + k * 2.4, variant=k)


def golden_hour():
    """Low warm sun from the front-left: it rakes across the shop front and throws tree shadows over the road."""
    sun = bpy.data.objects['Sun']
    elev, turn = math.radians(19), math.radians(-58)
    sun.rotation_euler = (math.pi / 2 - elev, 0, turn)
    sun.data.color = (1.0, 0.62, 0.32)
    sun.data.energy = 4.4
    sky = next(n for n in bpy.context.scene.world.node_tree.nodes if n.type == 'TEX_SKY')
    try:
        sky.sun_elevation = elev
        sky.sun_rotation = turn + math.pi
    except Exception:
        pass


def street(m):
    """Forecourt paving up to the building, kerb, road with markings, far pavement, street lamps.
    All DROP below the shop floor: three steps lead up to the doors."""
    c = collection('Street')
    y0 = STREET_Y
    pv0, pv1 = y0 - 6.0, -HL - 0.3          # paving from the kerb right up to the building's plinth
    box('Pavement', (120, pv1 - pv0, 0.12), (0, (pv0 + pv1) / 2, -0.04 - DROP), m['paving'], c)
    for k in range(-30, 31):  # paving joints
        box('Joint', (0.02, pv1 - pv0, 0.005), (k * 1.2, (pv0 + pv1) / 2, 0.025 - DROP), m['kerb'], c)
    box('Kerb', (120, 0.3, 0.2), (0, y0 - 6.0, -DROP), m['kerb'], c)
    box('Road', (120, 9.0, 0.1), (0, y0 - 10.6, -0.09 - DROP), m['asphalt'], c)
    for k in range(-20, 21):
        box('Dash', (2.4, 0.14, 0.01), (k * 5.0, y0 - 10.6, -0.035 - DROP), m['marking'], c)
    for side in (-1, 1):
        box('EdgeLine', (120, 0.12, 0.01), (0, y0 - 10.6 + side * 4.1, -0.035 - DROP), m['marking'], c)
    box('FarPavement', (120, 4.0, 0.12), (0, y0 - 17.1, -0.04 - DROP), m['paving'], c)
    # (street lamp: right_wing())
    return c


# ── Tables and their samples ───────────────────────────────────────────────────────────────

def table(cx, cy, m, coll, low=False):
    """Two-tier oak display table on black steel legs (or a low platform for big things)."""
    if low:
        box('Platform', (TABLE_W, TABLE_D + 0.4, 0.18), (cx, cy, 0.09), m['oak'], coll)
        return 0.18
    box('TableTop', (TABLE_W, TABLE_D, 0.05), (cx, cy, TABLE_H), m['oak'], coll)
    box('TableShelf', (TABLE_W - 0.1, TABLE_D - 0.1, 0.03), (cx, cy, 0.22), m['oak'], coll)
    box('TableRiser', (TABLE_W - 0.2, TABLE_D * 0.42, 0.24), (cx, cy + TABLE_D * 0.26, TABLE_H + 0.145), m['oak'], coll)
    for sx in (-1, 1):
        for sy in (-1, 1):
            beam('TableLeg', (cx + sx * (TABLE_W / 2 - 0.06), cy + sy * (TABLE_D / 2 - 0.06), 0),
                 (cx + sx * (TABLE_W / 2 - 0.06), cy + sy * (TABLE_D / 2 - 0.06), TABLE_H - 0.02), 0.045, m['steel'], coll)
    return TABLE_H + 0.025


def label_sign(cx, cy, title, m, coll, row=0, lift=0.0):
    """A small oak sign on two posts at the back of the table, facing the entrance. Signs further back
    stand taller, so from the aisle each one shows above the one in front. lift raises it further (the
    Hanging Plants sign clears the hanging bar)."""
    y = cy + TABLE_D / 2 + 0.05
    z = 1.78 + row * 0.26 + lift
    for sx in (-0.75, 0.75):
        beam('SignPost', (cx + sx, y, 0), (cx + sx, y, z + 0.19), 0.04, m['steel'], coll)
    box('SignBoard', (1.85, 0.05, 0.4), (cx, y, z), m['oak_dark'], coll)
    size = 0.19 if len(title) < 18 else 0.16 if len(title) < 24 else 0.13
    text('Label', title, 'Trebuchet MS Bold.ttf', size, (cx, y - 0.03, z), (math.radians(90), 0, 0), m['cream'], coll, extrude=0.004)


def grid(cx, cy, top, cols, rows, w=TABLE_W - 0.4, d=TABLE_D - 0.35, front=True):
    """Spots across the table top in rows (front rows only when riser behind)."""
    pts = []
    for r in range(rows):
        for k in range(cols):
            x = cx - w / 2 + (k + 0.5) * w / cols + random.uniform(-0.03, 0.03)
            y = cy - d / 2 + (r + 0.5) * (d * (0.55 if front else 1)) / rows
            pts.append(Vector((x, y, top)))
    return pts


def riser(cx, cy, top, cols):
    """Spots along the raised back step."""
    return [Vector((cx - (TABLE_W - 0.5) / 2 + (k + 0.5) * (TABLE_W - 0.5) / cols, cy + TABLE_D * 0.26, top + 0.265)) for k in range(cols)]


def stock_shelf(slug, cx, cy, m, c):
    """Extra stock on the lower shelf, the way a shop keeps it: what fits the table."""
    z = 0.235
    xs = [cx - TABLE_W / 2 + 0.35 + k * ((TABLE_W - 0.7) / 3) for k in range(4)]
    parent = next((t['parent'] for t in CATS if t['slug'] == slug), None)
    for x in xs:
        if parent == 'plants' or slug == 'shop-by-location':
            potted((x, cy, z), c, random.choice(['potted_plant_04', 'calathea_orbifolia_01', 'fern_02']), 0.3, pot_r=0.11,
                   pot=random.choice(['white', 'grey', 'terracotta']), mats=m)
        elif parent == 'pots':
            style = random.choice(['white', 'grey', 'cream', 'plastic_green', 'plastic_black', 'print_mint', 'metal_black'])
            for k in range(3):  # same-size stack, the outer (bottom) pot printed and facing the aisle
                pot_instance(style + '_brand' if k == 0 else style, (x, cy, z + k * 0.05), 0.15, c,
                             rot=((x * 7.31) % 0.7) - 0.35 if k == 0 else None, tall=1.375)
        elif slug == 'garden-tools' and slug in PRODUCTS:
            pass  # the table code puts the mower cartons here
        elif slug == 'potting-mix-fertilizers' and slug in PRODUCTS:
            random.choice('abc'), random.uniform(-0.2, 0.2)  # same draws as before, so other tables don't move
        elif slug == 'potting-mix-fertilizers':
            place(random.choice(['sack_mix', 'sack_fert', 'sack_cocopeat']), (x, cy, z), c, height=0.42, rot=random.uniform(-0.2, 0.2))
        elif parent == 'seeds':
            place('carton', (x, cy, z), c, rot=random.uniform(-0.1, 0.1))
        elif slug == 'garden-decor' and slug in PRODUCTS:
            pass  # the table code puts spare shade net rolls and pool boxes here
        elif slug == 'pest-control' and slug in PRODUCTS:
            random.uniform(-0.1, 0.1), random.choice(kit.VARIANTS['carton'])  # the old carton's draws; sprays go here
        elif slug == 'watering-tools' and slug in PRODUCTS:
            pass  # the table code stocks the shelf with the real sprayers, cans and hoses
        elif slug in ('watering-tools',):
            place('watering_can_metal_01', (x, cy, z), c, width=0.4)
        else:
            place('carton', (x, cy, z), c, rot=random.uniform(-0.1, 0.1))


def real_products(slug, cx, cy, top, c):
    """Lay out every product of the category like a garden shop: big bags on the lower shelf, boxes and bottles
    at the front of the table, pouches behind them, the rest on the raised step. Labels face the aisle."""
    rnd = random.Random(slug)
    by = {}
    for name, f in PRODUCTS[slug]:
        by.setdefault(f, []).append(name)

    def row(names, y, z, gap, widths):
        total = sum(widths[n] for n in names) + gap * (len(names) - 1)
        x = cx - total / 2
        for n in names:
            x += widths[n] / 2
            place(n, (x, y, z), c, rot=rnd.uniform(-0.08, 0.08))
            x += widths[n] / 2 + gap

    width = {n: kit.VARIANTS[n][0]['width'] for n, _ in PRODUCTS[slug]}
    big = by.get('bag', []) + by.get('block', []) + by.get('carton', [])
    shelf = 0.235
    row(big[:6], cy - 0.3, shelf, 0.04, width)
    row(big[6:], cy + 0.18, shelf, 0.0, width)
    row(by.get('box', []) + by.get('bottle', []), cy - 0.47, top, 0.025, width)
    pouches = by.get('pouch', [])
    row(pouches[:12], cy - 0.22, top, 0.03, width)
    row(pouches[12:] + by.get('spray', []), cy + 0.2, top + 0.265, 0.05, width)


def real_tools(slug, cx, cy, top, m, c):
    """Garden tools like a garden shop: the tools themselves on a three-step stand (pruners low, hand tools in the
    middle, hedge shears on top), each leaning back on a small black foot with its name tag on the step edge;
    long tools standing in two galvanised buckets at the front corners, kits along the front, boxed tools and
    the reel mower carton on the lower shelf, the lawn mower standing at the end of the table."""
    rnd = random.Random(slug)
    by = {}
    for name, f in PRODUCTS[slug]:
        by.setdefault(f, []).append(name)
    width = {n: kit.VARIANTS[n][0]['width'] for n, _ in PRODUCTS[slug]}

    def take(*forms):
        return [n for f in forms for n in by.get(f, [])]

    foot = solid('ToolFoot', (0.03, 0.03, 0.03), 0.4)
    steps = [take('t_pruner'), take('t_cultivator', 't_trowel', 't_transplanter', 't_sickle'), take('t_hedge')]
    for step, names in enumerate(steps):
        sy, sh = cy - 0.02 + step * 0.2, 0.3 + step * 0.2   # the lowest step clears the kits in front
        box('ToolStep', (TABLE_W - 0.2, 0.2, sh), (cx, sy, top + sh / 2), m['oak'], c)
        total = sum(width[n] for n in names)
        gap = min(0.12, (TABLE_W - 0.4 - total) / max(len(names) - 1, 1))
        x = cx - (total + gap * (len(names) - 1)) / 2
        for n in names:
            x += width[n] / 2
            box('ToolFoot', (min(width[n] * 0.8, 0.12), 0.05, 0.012), (x, sy - 0.03, top + sh + 0.006), foot, c)
            e = place(n, (x, sy - 0.03, top + sh + 0.012), c, rot=rnd.uniform(-0.04, 0.04))
            e.rotation_euler.x = math.radians(-12)   # leaning back, face up to the aisle
            shelf_tag(n, (x, sy - 0.104, top + sh - 0.045), c)
            x += width[n] / 2
            x += gap
    # Long tools in buckets at the front corners, leaning out a little, tags to the aisle
    longs = by.get('long', [])
    zinc = solid('Galvanised', (0.5, 0.52, 0.53), 0.35, 0.8)
    for b, sx in enumerate((-1, 1)):
        bx, by_ = cx + sx * 1.05, cy - 0.36
        t = lathe('Bucket', [(0, 0), (0.15, 0), (0.17, 0.28), (0.175, 0.28), (0.155, 0.005), (0, 0.005)], zinc)
        t.location = (bx, by_, top)
        link(t, c)
        for k, n in enumerate(longs[b::2]):
            a = k * math.tau / 5 + 0.4
            e = place(n, (bx + 0.07 * math.cos(a), by_ + 0.07 * math.sin(a), top + 0.02), c, rot=rnd.uniform(-0.15, 0.15))
            e.rotation_euler.x = math.radians(rnd.uniform(-2, 4))
            e.rotation_euler.y = math.radians(sx * rnd.uniform(2, 6))
    kits = by.get('kit', [])
    total = sum(width[n] for n in kits) + 0.04 * (len(kits) - 1)
    x = cx - total / 2
    for n in kits:
        x += width[n] / 2
        place(n, (x, cy - 0.42, top), c, rot=rnd.uniform(-0.06, 0.06))
        x += width[n] / 2 + 0.04
    # Lower shelf: the reel mower carton and the boxed tools (no model like them), tags printed on the boxes
    low = take('mower', 'card', 'bigcard')
    total = sum(width[n] for n in low) + 0.04 * (len(low) - 1)
    x = cx - total / 2
    for n in low:
        x += width[n] / 2
        place(n, (x, cy - 0.15, 0.235), c, rot=rnd.uniform(-0.05, 0.05))
        x += width[n] / 2 + 0.04
    # The lawn mower stands on the floor at the end of the table, handle to the back
    for k, n in enumerate(take('t_mower')):
        place(n, (cx - TABLE_W / 2 - 0.3, cy - 0.15 + k * 0.6, 0), c, rot=0)
        shelf_tag(n, (cx - TABLE_W / 2 + 0.09, cy - TABLE_D / 2 - 0.004, TABLE_H - 0.02), c)


def real_succulents(names, cx, cy, top, m, c):
    """Cacti and succulents as themselves: the little haworthias in two rows at the front, cactus, jades and the
    earth star behind, snake plants up on the riser, and the hanging hoyas from arms at the table's two ends.
    Each has its name tag in front of it (hanging ones on the table edge under them)."""
    rnd = random.Random('cacti')
    hang = [n for n in names if PLANT_INFO[n].get('hangs')]
    stand = sorted((n for n in names if n not in hang), key=lambda n: PLANT_INFO[n]['height'])
    riser_n = [n for n in stand if 'snake' in n.lower()][-4:] or stand[-4:]
    rest = [n for n in stand if n not in riser_n]
    half = (len(rest) + 1) // 2
    rows = [(rest[:half], cy - 0.43), (rest[half:], cy - 0.17)]
    edge = cy - TABLE_D / 2 - 0.004
    w = TABLE_W - 0.4
    for row, y in rows:
        for k, n in enumerate(row):
            x = cx - w / 2 + (k + 0.5) * w / len(row)
            place(n, (x, y, top), c, rot=rnd.uniform(-0.5, 0.5))
            if y < cy - 0.3:
                shelf_tag(n, (x, edge, TABLE_H - 0.02), c)
            else:
                shelf_tag(n, (x, y - 0.12, top + 0.004), c, tilt=math.radians(65))
    for k, n in enumerate(riser_n):
        x = cx - (TABLE_W - 0.5) / 2 + (k + 0.5) * (TABLE_W - 0.5) / len(riser_n)
        place(n, (x, cy + TABLE_D * 0.26, top + 0.24), c, rot=rnd.uniform(-0.5, 0.5))
        shelf_tag(n, (x, cy + 0.056, top + 0.12), c)
    # hanging hoyas: a post and an arm at each end of the table, two pots from each arm
    bar_z = 2.2
    for side in (-1, 1):
        px = cx + side * (TABLE_W / 2 + 0.12)
        beam('HoyaPost', (px, cy + 0.35, 0), (px, cy + 0.35, bar_z + 0.03), 0.045, m['oak_dark'], c)
        beam('HoyaArm', (px, cy + 0.38, bar_z), (px, cy - 0.62, bar_z), 0.04, m['oak_dark'], c)
    spots = [(cx - TABLE_W / 2 - 0.12, cy - 0.45), (cx + TABLE_W / 2 + 0.12, cy - 0.45),
             (cx - TABLE_W / 2 - 0.12, cy - 0.05), (cx + TABLE_W / 2 + 0.12, cy - 0.05)]
    for n, (x, y) in zip(hang, spots):
        h = PLANT_INFO[n]['height']
        place(n, (x, y, bar_z - 0.02 - h), c, rot=rnd.uniform(-0.4, 0.4))
        tx = x - math.copysign(0.2, x - cx)     # its tag on the table edge just inside, under it
        shelf_tag(n, (tx, edge, TABLE_H - 0.02), c)


def hang_split(names, model):
    """Which Hanging Plants hang from the bar (7, the corded pearls pots among them, spread along it) and which
    sit on the back step. model(name) -> props_plants model. Used both when the products are built (seated ones
    have their lower vines trimmed) and when they are placed."""
    pearls = [n for n in names if model(n) == 'pearls']                # corded pots: they only hang
    hung = [n for n in names if n not in pearls][:7 - len(pearls)]
    for k, n in enumerate(pearls):                                      # spread along the bar
        hung.insert(1 + k * (len(hung) - 1), n)
    return hung, [n for n in names if n not in hung]


def real_location(names, cx, cy, top, c):
    """Shop by Location's plants as themselves: the tall ones up on the riser, the small bouquets in front of
    them. Tags on the table edge (front row) and the riser's face."""
    rnd = random.Random('location')
    by_h = sorted(names, key=lambda n: PLANT_INFO[n]['height'])
    half = len(by_h) // 2
    front_n, back_n = by_h[:half], by_h[half:]
    edge = cy - TABLE_D / 2 - 0.004
    for row, y, z, tag in ((front_n, cy - 0.3, top, lambda x: shelf_tag(n, (x, edge, TABLE_H - 0.02), c)),
                           (back_n, cy + TABLE_D * 0.26, top + 0.24, lambda x: shelf_tag(n, (x, cy + 0.056, top + 0.12), c))):
        w = TABLE_W - 0.6
        for k, n in enumerate(row):
            x = cx - w / 2 + (k + 0.5) * w / len(row)
            place(n, (x, y, z), c, rot=rnd.uniform(-0.3, 0.3))
            tag(x)


def real_fruit(names, cx, cy, top, m, c):
    """Fruit plants as themselves, in their grow bags on the low platform: the single trees across the front,
    the combos (two or three bags) up on a low step behind, so both rows show. Tags on the edge in front of each."""
    rnd = random.Random('fruit')
    singles = [n for n in names if PLANT_INFO[n].get('count', 1) == 1]
    combos = [n for n in names if n not in singles]
    front = cy - (TABLE_D + 0.4) / 2           # the platform's front edge
    step_y, step_h, step_d = cy + 0.38, 0.2, 0.72
    box('FruitStep', (TABLE_W - 0.1, step_d, step_h), (cx, step_y, top + step_h / 2), m['oak'], c)
    for row, y, z, tag_y, tag_z in ((singles, cy - 0.42, top, front - 0.004, top - 0.02),
                                    (combos, step_y + 0.02, top + step_h, step_y - step_d / 2 - 0.004, top + step_h - 0.02)):
        w = TABLE_W - 0.3
        for k, n in enumerate(row):
            x = cx - w / 2 + (k + 0.5) * w / len(row)
            place(n, (x, y, z), c, rot=rnd.uniform(-0.25, 0.25))
            shelf_tag(n, (x, tag_y, tag_z), c)


def real_hanging(names, cx, cy, top, m, c):
    """Hanging plants as themselves: seven hung from an oak bar along the front of the table at eye height, the
    rest sat in their hanging pots along the back step, vines draping over its edge. Tags on the table edge
    under the hung ones, lying back on the table top in front of the seated ones."""
    rnd = random.Random('hanging')
    hung, seated = hang_split(names, lambda n: PLANT_INFO[n]['model'])
    bar_z, by = 2.05, cy - 0.47
    for sx in (-1, 1):
        px = cx + sx * (TABLE_W / 2 - 0.06)
        beam('HangPost', (px, by, top), (px, by, bar_z + 0.03), 0.05, m['oak_dark'], c)
    beam('HangBar', (cx - TABLE_W / 2 + 0.03, by, bar_z), (cx + TABLE_W / 2 - 0.03, by, bar_z), 0.045, m['oak_dark'], c)
    edge = cy - TABLE_D / 2 - 0.004
    w = TABLE_W - 0.4
    for k, n in enumerate(hung):
        x = cx - w / 2 + (k + 0.5) * w / len(hung)
        place(n, (x, by, bar_z + 0.012 - PLANT_INFO[n]['height']), c, rot=rnd.uniform(-0.35, 0.35))
        shelf_tag(n, (x, edge, TABLE_H - 0.02), c)
    w = TABLE_W - 0.5
    for k, n in enumerate(seated):
        x = cx - w / 2 + (k + 0.5) * w / len(seated)
        place(n, (x, cy + 0.2, top + 0.24 - PLANT_INFO[n]['base']), c, rot=rnd.uniform(-0.35, 0.35))
        shelf_tag(n, (x, cy - 0.12, top + 0.004), c, tilt=math.radians(65))


def shelf_tag(name, loc, c, tilt=0.0, turn=0.0):
    """The product's name tag, facing the aisle (tilt leans it back, for tags standing on a table; turn spins it
    about the vertical, e.g. pi/2 to face +x from a wall stand)."""
    mtl, uv = TAGS[name]
    t = flat_quad('ShelfTag', 0.12, 0.045, mtl)
    for i, co in enumerate(uv):
        t.data.uv_layers[0].data[i].uv = co
    t.location = loc
    t.rotation_euler = (-tilt, 0, turn)
    link(t, c)


def real_watering(slug, cx, cy, top, m, c):
    """Watering products as themselves, like a garden shop: cans across the front, sprayers and bottles behind,
    spray guns, nozzles, sprinklers and stakes on a three-step stand with wands at its ends, big sprayers and
    hoses on the lower shelf. Every product has its name tag on the shelf edge in front of it."""
    rnd = random.Random(slug)
    by = {}
    for name, f in PRODUCTS[slug]:
        by.setdefault(f[2:], []).append(name)
    width = {n: kit.VARIANTS[n][0]['width'] for n, _ in PRODUCTS[slug]}

    def take(*forms):
        return [n for f in forms for n in by.get(f, [])]

    def row(names, y, z, gap, tag):
        """Place along x, centred; tag(x, n) puts the name tag for each."""
        total = sum(width[n] for n in names) + gap * (len(names) - 1)
        x = cx - total / 2
        for n in names:
            x += width[n] / 2
            place(n, (x, y, z), c, rot=rnd.uniform(-0.04, 0.04))
            tag(x, n)
            x += width[n] / 2 + gap

    edge = cy - TABLE_D / 2 - 0.004
    # Lower shelf: big sprayers and 5 litre cans in front, tags on the shelf edge; hoses and reel behind
    row(take('knapsack', 'shoulder', 'pump5', 'can_big'), cy - 0.28, 0.235, 0.04,
        lambda x, n: shelf_tag(n, (x, cy - (TABLE_D - 0.1) / 2 - 0.004, 0.2), c))
    row(take('reel', 'hose', 'drip', 'holder'), cy + 0.22, 0.235, 0.05,
        lambda x, n: shelf_tag(n, (x, cy - 0.02, 0.24), c, tilt=math.radians(60)))
    # Table front: decorative cans and the pitcher, tags on the table edge
    row(take('can_deco', 'pitcher'), cy - 0.43, top, 0.06, lambda x, n: shelf_tag(n, (x, edge, TABLE_H - 0.02), c))
    # Behind them: pressure sprayers, misters and bottles, tags standing on the table
    row(take('pump1', 'pump2', 'battery', 'foam', 'mister', 'mistio', 'trigger_bottle', 'tele_bottle'), cy - 0.17, top, 0.05,
        lambda x, n: shelf_tag(n, (x, cy - 0.29, top + 0.004), c, tilt=math.radians(65)))
    # Three steps across the back (high enough to show over the sprayers)
    steps = [take('gun', 'nozzle', 'brass', 'connector'), take('osc', 'rotary', 'impulse', 'stand', 'timer'),
             take('stake_display', 'stakes3', 'stakes2', 'stake', 'blumat', 'spikes', 'meter')]
    for k, names in enumerate(steps):
        sy, sh = cy + 0.06 + k * 0.17, 0.26 + k * 0.15
        box('WaterStep', (TABLE_W - 0.2, 0.17, sh), (cx, sy, top + sh / 2), m['oak'], c)
        row(names, sy - 0.01, top + sh, 0.05, lambda x, n, sy=sy, sh=sh: shelf_tag(n, (x, sy - 0.089, top + sh - 0.045), c))
    # Wands stand at the ends of the top step
    sy, sh = cy + 0.06 + 2 * 0.17, 0.26 + 2 * 0.15
    for k, n in enumerate(take('wand')):
        x = cx + (-1.08 + 0.12 * k if k < 2 else 0.96 + 0.12 * (k - 2))
        place(n, (x, sy - 0.01, top + sh), c, rot=rnd.uniform(-0.3, 0.3))
        shelf_tag(n, (x, sy - 0.089, top + sh - 0.045), c)


def real_pest(slug, cx, cy, top, m, c):
    """Pest control like a garden shop: the spray bottles in a row on the raised step at the back, two facings of
    each gel box, tube and small bottle along the front, granule pouches and the two traps in the middle row,
    every product with its name tag; spare stock of the sprays on the lower shelf."""
    rnd = random.Random(slug)
    by = {}
    for name, f in PRODUCTS[slug]:
        by.setdefault(f, []).append(name)
    width = {n: kit.VARIANTS[n][0]['width'] for n, _ in PRODUCTS[slug]}

    def take(*forms):
        return [n for f in forms for n in by.get(f, [])]

    def row(names, y, z, gap, tag=None, facings=1):
        """Place along x, centred, each product `facings` times side by side; tag(x, n) under the first."""
        total = sum(width[n] * facings for n in names) + gap * (len(names) - 1) + 0.01 * (facings - 1) * len(names)
        x = cx - total / 2
        for n in names:
            x0 = x
            for f in range(facings):
                place(n, (x + width[n] / 2, y, z), c, rot=rnd.uniform(-0.05, 0.05))
                x += width[n] + 0.01
            x -= 0.01
            if tag:
                tag((x0 + x) / 2, n)
            x += gap

    edge = cy - TABLE_D / 2 - 0.004
    sprays = take('p_spray')
    ry = cy + TABLE_D * 0.26
    # Back step: one of each spray, its tag lying on the step in front of it
    row(sprays, ry - 0.02, top + 0.265, 0.07,
        lambda x, n: shelf_tag(n, (x, ry - 0.16, top + 0.27), c, tilt=math.radians(65)))
    # Front: gel boxes, the tube and the small bottles, two of each, tags on the table edge
    row(take('box', 'p_tube', 'p_bottle'), cy - 0.42, top, 0.05,
        lambda x, n: shelf_tag(n, (x, edge, TABLE_H - 0.02), c), facings=2)
    # Middle: the cage, three granule pouches, the solar trap (tags standing on the table in front)
    tagged = set()

    def mid_tag(x, n):
        if n not in tagged:
            tagged.add(n)
            shelf_tag(n, (x, cy - 0.29, top + 0.004), c, tilt=math.radians(65))
    row(take('p_pouch') * 3, cy - 0.12, top, 0.1, mid_tag)
    # The traps on low oak blocks at either side, so they show over the front row
    for n, x in zip(take('p_cage') + take('p_solartrap'), (cx - 0.82, cx + 0.72)):
        box('TrapBlock', (max(width[n], 0.16) + 0.06, 0.2, 0.12), (x, cy - 0.12, top + 0.06), m['oak'], c)
        place(n, (x, cy - 0.12, top + 0.12), c, rot=0)
        shelf_tag(n, (x, cy - 0.224, top + 0.075), c)
    # Spare stock of the sprays on the lower shelf, two deep
    for k in range(2):
        row(sprays[:12], cy - 0.2 + k * 0.28, 0.235, 0.09)


def real_bulbs(slug, cx, cy, top, m, c):
    """Flower bulbs sold loose: a tray per variety, ten along the raised step and the rest across the front,
    each with its photo card standing at the back."""
    names = [n for n, _ in PRODUCTS[slug]]
    rnd = random.Random(slug)
    back, front = names[:10], names[10:]
    ry = cy + TABLE_D * 0.26
    for row, y, z in ((back, ry - 0.02, top + 0.265), (front, cy - 0.33, top)):
        step = min(0.245, (TABLE_W - 0.3) / max(len(row), 1))
        for k, n in enumerate(row):
            place(n, (cx + (k - (len(row) - 1) / 2) * step, y, z), c, rot=rnd.uniform(-0.03, 0.03))


def decor_products():
    by = {}
    for name, f in PRODUCTS.get('garden-decor', []):
        by.setdefault(f, []).append(name)
    return by


def real_decor(slug, cx, cy, top, m, c):
    """Garden decor: the pebble pouches along the raised step, a dish of each one's pebbles at the front, the shade
    net roll and the pool's box in the middle, spare rolls and boxes on the lower shelf. Every product is tagged."""
    by = decor_products()
    rnd = random.Random(slug)
    width = {n: kit.VARIANTS[n][0]['width'] for n, _ in PRODUCTS['garden-decor']}
    pebbles = by.get('d_pebbles', [])
    ry = cy + TABLE_D * 0.26
    edge = cy - TABLE_D / 2 - 0.004
    gap = 0.1
    xs = [cx + (k - (len(pebbles) - 1) / 2) * 0.32 for k in range(len(pebbles))]
    for n, x in zip(pebbles, xs):
        place(n, (x, ry - 0.02, top + 0.265), c, rot=rnd.uniform(-0.05, 0.05))
        place(n.replace('prod_', 'dish_'), (x, cy - 0.42, top), c, rot=rnd.uniform(0, math.tau))
        shelf_tag(n, (x, edge, TABLE_H - 0.02), c)
    for n, x in zip(by.get('d_net', []) + by.get('poolbox', []), (cx - 0.55, cx + 0.7)):
        place(n, (x, cy - 0.1, top), c, rot=0)
        shelf_tag(n, (x, cy - 0.3, top + 0.004), c, tilt=math.radians(65))
    stock = by.get('d_net', []) * 2 + by.get('poolbox', []) * 2
    for k, n in enumerate(stock):
        place(n, (cx - 0.85 + k * 0.56, cy - 0.05, 0.235), c, rot=0)


def real_gazebo(cx, cy, top, m, c):
    """Under the gazebo: the cotton swings hanging from a steel bar along the back, the hammock on its stand in
    front, name tags on the platform's front edge."""
    by = decor_products()
    beam('SwingBar', (cx - 1.12, cy + 0.5, top + 2.22), (cx + 1.12, cy + 0.5, top + 2.22), 0.03, m['steel'], c)
    edge = cy - (TABLE_D + 0.4) / 2 - 0.004
    swings = by.get('d_swing_double', []) + by.get('d_swing_soft', []) + by.get('d_swing_rope', [])
    for n, x in zip(swings, (cx - 0.68, cx + 0.12, cx + 0.8)):
        place(n, (x, cy + 0.5, top + 0.42), c, rot=0)   # rope top meets the bar
        shelf_tag(n, (x, edge, 0.11), c)
    for n in by.get('d_hammock', []):
        place(n, (cx, cy - 0.3, top), c, rot=0)
        shelf_tag(n, (cx - 0.35, edge, 0.11), c)


def real_bbq(cx, cy, top, m, c):
    """Barbecue grills on the platform: the barrel and the kettle on its stand at the back, the portable kettle
    and the briefcase grill in front, name tags on the platform's front edge."""
    by = decor_products()
    edge = cy - (TABLE_D + 0.4) / 2 - 0.004
    spots = [('d_grill_barrel', cx - 0.6, cy + 0.25), ('d_grill_kettle', cx + 0.75, cy + 0.25),
             ('d_grill_briefcase', cx - 0.45, cy - 0.45), ('d_grill_portable', cx + 0.5, cy - 0.45)]
    for f, x, y in spots:
        for n in by.get(f, []):
            place(n, (x, y, top), c, rot=0)
            shelf_tag(n, (x, edge, 0.11), c)


def fill_table(slug, cx, cy, m, c, samples=False):
    """Sample items that look right for the category (samples=True: only those, e.g. the wing's table seen
    through the front glass, so real products appear once, on their own table)."""
    low = slug in ('xl-plants', 'plant-stands', 'gazebos', 'barbeque-grills', 'fruit-plants')
    top = table(cx, cy, m, c, low=low)
    if not low:
        stock_shelf(slug, cx, cy, m, c)
    R = random.uniform

    def plants_on(kinds, pots, hmin, hmax, pr=0.13, cols=5):
        for p in grid(cx, cy, top, cols, 2):
            potted(p, c, random.choice(kinds), R(hmin, hmax), pot_r=pr, pot=random.choice(pots), mats=m)
        for p in riser(cx, cy, top, cols - 1):
            potted(p, c, random.choice(kinds), R(hmin, hmax) * 1.1, pot_r=pr, pot=random.choice(pots), mats=m)

    def packets(kind):
        # A three-step wooden stand across the back, each step lined with packets leaning back.
        # Every spot shows the next real product of the category, in catalogue order.
        n = iter(range(10 ** 6))
        for step in range(3):
            sy = cy + TABLE_D * 0.05 + step * 0.17
            sz = top + step * 0.13
            box('PacketStep', (TABLE_W - 0.25, 0.17, 0.13 + step * 0.13), (cx, sy, top + (0.13 + step * 0.13) / 2), m['oak'], c)
            for k in range(11):
                e = place(f'packet_{kind}', (cx - 1.13 + k * 0.226, sy - 0.03, sz + 0.13), c, height=0.2, rot=math.radians(random.uniform(-3, 3)), variant=next(n))
                e.rotation_euler.x = math.radians(-12)
        # Kraft trays of packets standing upright at the front
        for k in range(4):
            tx = cx - 0.9 + k * 0.6
            place('tray', (tx, cy - 0.38, top), c, rot=0)
            v = next(n)  # a tray holds a stack of one product, like a shop's display box
            for j in range(5):
                e = place(f'packet_{kind}', (tx, cy - 0.38 - 0.06 + j * 0.03, top + 0.012), c, height=0.17, rot=0, variant=v)
                e.rotation_euler.x = math.radians(-18)

    if slug == 'indoor-plants':
        plants_on(['potted_plant_02', 'calathea_orbifolia_01', 'anthurium_botany_01', 'potted_plant_04'], ['white', 'cream', 'grey'], 0.38, 0.55)
    elif slug == 'low-light-plants':
        plants_on(['fern_02', 'calathea_orbifolia_01', 'potted_plant_04'], ['grey', 'white'], 0.35, 0.5)
    elif slug == 'xl-plants':
        for k, x in enumerate((-0.85, 0, 0.85)):
            place('potted_plant_01', (cx + x, cy, top), c, height=R(1.4, 1.8))
    elif slug == 'plant-bundles':
        for k in range(3):
            bx = cx - 0.8 + k * 0.8
            place('wooden_crate_01', (bx, cy - 0.15, top), c, width=0.7, rot=0)
            for dx in (-0.18, 0, 0.18):
                potted((bx + dx, cy - 0.15, top + 0.3), c, random.choice(['potted_plant_04', 'calathea_orbifolia_01']), 0.32, pot_r=0.08, pot='white', mats=m)
    elif slug == 'cacti-succulents':
        real = [n for n, f in PRODUCTS.get(slug, []) if f == 'pl']
        target = c
        if real:   # draw the old samples out of sight, so every later table keeps its look
            target = collection('GhostCacti')
        for p in grid(cx, cy, top, 7, 2) + riser(cx, cy, top, 6):
            potted(p, target, random.choice(['cheiridopsis_succulent', 'crystalline_iceplant', 'othonna_cerarioides']), R(0.12, 0.25), pot_r=0.08, pot='terracotta', mats=m)
        if real:
            for o in list(target.objects):
                bpy.data.objects.remove(o)
            bpy.data.collections.remove(target)
            state = random.getstate()
            real_succulents(real, cx, cy, top, m, c)
            random.setstate(state)
    elif slug == 'hanging-plants':
        real = [] if samples else [n for n, f in PRODUCTS.get(slug, []) if f == 'pl']
        target = collection('GhostHanging') if real else c   # old samples drawn out of sight: later tables keep their look
        beam('HangBar', (cx - 1.2, cy, 2.3), (cx + 1.2, cy, 2.3), 0.05, m['oak_dark'], target)
        for sx in (-1.2, 1.2):
            beam('HangPost', (cx + sx, cy, top), (cx + sx, cy, 2.3), 0.05, m['oak_dark'], target)
        for k in range(4):
            x = cx - 0.9 + k * 0.6
            beam('Rope', (x, cy, 1.6), (x, cy, 2.3), 0.008, m['steel'], target)
            potted((x, cy, 1.45), target, random.choice(['periwinkle_plant', 'fern_02']), 0.6, pot_r=0.13, pot='white', mats=m)
        for p in grid(cx, cy, top, 4, 2):
            potted(p, target, random.choice(['periwinkle_plant', 'fern_02']), R(0.35, 0.45), pot_r=0.13, pot=random.choice(['white']), mats=m)
        for p in riser(cx, cy, top, 3):
            potted(p, target, random.choice(['periwinkle_plant', 'fern_02']), R(0.35, 0.45) * 1.1, pot_r=0.13, pot=random.choice(['white']), mats=m)
        if real:
            for o in list(target.objects):
                bpy.data.objects.remove(o)
            bpy.data.collections.remove(target)
            state = random.getstate()
            real_hanging(real, cx, cy, top, m, c)
            random.setstate(state)
    elif slug == 'fruit-plants':
        real = [n for n, f in PRODUCTS.get(slug, []) if f == 'pl']
        target = collection('GhostFruit') if real else c   # old samples drawn out of sight: later tables keep their look
        for x in (-0.8, 0.0, 0.8):
            potted((cx + x, cy, top), target, 'potted_plant_01', R(1.0, 1.3), pot_r=0.28, pot='terracotta', mats=m)
            for k in range(7):
                a = R(0, math.tau)
                place('fruit', (cx + x + math.cos(a) * R(0.12, 0.25), cy + math.sin(a) * R(0.12, 0.25), top + R(0.75, 1.1)), target)
        if real:
            for o in list(target.objects):
                bpy.data.objects.remove(o)
            bpy.data.collections.remove(target)
            state = random.getstate()
            real_fruit(real, cx, cy, top, m, c)
            random.setstate(state)
    elif slug == 'shop-by-location':
        real = [n for n, f in PRODUCTS.get(slug, []) if f == 'pl']
        if real:   # draw the old samples out of sight, so every later table keeps its look
            keep, c = c, collection('GhostLocation')
        plants_on(['potted_plant_02', 'fern_02', 'potted_plant_04', 'calathea_orbifolia_01'], ['white', 'cream'], 0.4, 0.6, cols=4)
        if real:
            for o in list(c.objects):
                bpy.data.objects.remove(o)
            bpy.data.collections.remove(c)
            c = keep
            state = random.getstate()
            real_location(real, cx, cy, top, c)
            random.setstate(state)
    elif slug in ('flower-seeds', 'vegetable-seeds', 'herb-seeds', 'fruit-seeds', 'tree-grass-seeds'):
        packets({'flower-seeds': 'flower', 'vegetable-seeds': 'vegetable', 'herb-seeds': 'herb', 'fruit-seeds': 'fruit', 'tree-grass-seeds': 'tree'}[slug])
        if slug == 'tree-grass-seeds':
            potted((cx + 1.05, cy - 0.3, top), c, 'pine_sapling_small', 0.5, pot_r=0.1, pot='terracotta', mats=m)
            potted((cx - 1.05, cy - 0.3, top), c, 'grass_medium_02', 0.3, pot_r=0.1, pot='terracotta', mats=m)
    elif slug == 'tiger-lily-bulbs' and slug in PRODUCTS:
        for k in range(3):  # the same draws as the old crates, so later tables don't move
            random.choice(kit.VARIANTS['wooden_crate_01'])
            for j in range(14):
                R(-0.25, 0.25), R(-0.12, 0.12), R(0.06, 0.08), random.choice(kit.VARIANTS['bulb']), random.uniform(0, math.tau)
        real_bulbs(slug, cx, cy, top, m, c)
    elif slug == 'tiger-lily-bulbs':
        for k in range(3):
            bx = cx - 0.8 + k * 0.8
            place('wooden_crate_01', (bx, cy - 0.1, top), c, width=0.7, rot=0)
            for j in range(14):
                place('bulb', (bx + R(-0.25, 0.25), cy - 0.1 + R(-0.12, 0.12), top + 0.3), c, height=R(0.06, 0.08))
    elif slug == 'plastic-pots':
        for p in grid(cx, cy, top, 5, 2) + riser(cx, cy, top, 4):
            s = random.choice(['plastic_green', 'plastic_black', 'plastic_terra'])
            size = None
            for k in range(random.randint(1, 3)):  # small stacks of same-size pots; the outer (bottom) one shows the print, facing the aisle
                r = R(0.11, 0.14)
                size = size or r
                pot_instance(s + '_brand' if k == 0 else s, p + Vector((0, 0, k * 0.05)), size, c,
                             rot=R(-0.3, 0.3) if k == 0 else None, tall=1.375)
    elif slug == 'ceramic-pots':
        for p in grid(cx, cy, top, 5, 2) + riser(cx, cy, top, 4):
            pot_instance(random.choice(['white', 'cream', 'grey']) + '_brand', p, R(0.11, 0.17), c, rot=R(-0.3, 0.3))
    elif slug == 'metal-planters':
        for p in grid(cx, cy, top, 4, 2) + riser(cx, cy, top, 3):
            potted(p, c, 'calathea_orbifolia_01', 0.35, pot_r=R(0.12, 0.16), pot=random.choice(['metal_brass', 'metal_black']) + '_brand',
                   mats=m, rot=R(-0.3, 0.3))
    elif slug == '3d-printed-pots':
        for p in grid(cx, cy, top, 5, 2) + riser(cx, cy, top, 4):
            potted(p, c, random.choice(['potted_plant_04', 'cheiridopsis_succulent']), 0.22, pot_r=R(0.09, 0.13),
                   pot=random.choice(['print_mint', 'print_peach', 'print_lilac']) + '_brand', mats=m, rot=R(-0.3, 0.3))
    elif slug == 'wooden-planters':
        for k, x in enumerate((-0.65, 0.65)):
            e = place(random.choice(['planter_box_01', 'planter_box_02']), (cx + x, cy - 0.1, top), c, width=1.15, rot=0)
            lo, hi = instance_bounds(e)  # the mark burned into the front boards (found by a ray, the corner posts stick out further)
            mx, mz = (lo.x + hi.x) / 2, lo.z + (hi.z - lo.z) * 0.45
            hit, at = front_face(Vector((mx, lo.y - 0.5, mz)))
            flat_mark('BurnedLogo', (mx, (at.y if hit else lo.y) - 0.002, mz), 0.38, m['burn'], c)
            for j in range(3):
                place('fern_02', (cx + x - 0.35 + j * 0.35, cy - 0.1, top + e['top'] * 0.85), c, height=0.35)
    elif slug == 'hydroponic-planters':
        for x in (-0.65, 0.65):
            place('hydro_unit', (cx + x, cy - 0.1, top), c, rot=0)
            for j in range(4):
                place('calathea_orbifolia_01', (cx + x - 0.21 + j * 0.14, cy - 0.1, top + 0.18), c, height=0.22)
    elif slug == 'hanging-planters':
        beam('HangBar', (cx - 1.2, cy, 2.3), (cx + 1.2, cy, 2.3), 0.05, m['oak_dark'], c)
        for sx in (-1.2, 1.2):
            beam('HangPost', (cx + sx, cy, top), (cx + sx, cy, 2.3), 0.05, m['oak_dark'], c)
        for k in range(4):
            x = cx - 0.9 + k * 0.6
            beam('Rope', (x, cy, 1.55), (x, cy, 2.3), 0.008, m['steel'], c)
            soil = pot_instance(random.choice(['white', 'print_mint', 'metal_brass']) + '_brand', (x, cy, 1.45), 0.13, c, rot=((x * 7.31) % 0.7) - 0.35)
            # A full, low fern in each, spilling over the rim (variant and turn fixed: no random draws, layout unchanged)
            place('fern_02', (x, cy, 1.45 + soil - 0.03), c, height=0.3, rot=k * 1.3, variant=k)
    elif slug == 'seedling-trays':
        for p in grid(cx, cy, top, 3, 2) + riser(cx, cy, top, 3):
            place('seedling_tray', p, c, rot=0)
    elif slug == 'basket-planters':
        for p in grid(cx, cy, top, 4, 2) + riser(cx, cy, top, 3):
            e = place(random.choice(['wicker_basket_01', 'wicker_basket_02']), p, c, width=R(0.3, 0.38))
            basket_tag(e, m, c)
            place(random.choice(['fern_02', 'calathea_orbifolia_01']), p + Vector((0, 0, e['top'] * 0.7)), c, height=0.35)
    elif slug == 'plant-stands':
        for x in (-0.8, 0.0, 0.8):
            e = place('plant_stand', (cx + x, cy, top), c, height=R(0.55, 0.75))
            potted((cx + x, cy, top + e['top']), c, random.choice(['potted_plant_02', 'calathea_orbifolia_01']), 0.5, pot_r=0.14, pot='white', mats=m)
    elif slug == 'potting-mix-fertilizers' and slug in PRODUCTS:
        for k in range(5):  # the same random draws as the old sack display, so other tables don't move
            random.choice('abcd'), random.uniform(-0.15, 0.15)
        for k in range(4):
            random.choice('ab'), random.uniform(-0.2, 0.2)
        real_products(slug, cx, cy, top, c)
    elif slug == 'potting-mix-fertilizers':
        for k in range(5):
            place(random.choice(['sack_mix', 'sack_fert', 'sack_cocopeat', 'sack_bark']), (cx - 1.0 + k * 0.5, cy - 0.2, top), c, rot=R(-0.15, 0.15))
        for k in range(4):
            place(random.choice(['sack_mix', 'sack_fert']), (cx - 0.75 + k * 0.5, cy + 0.3, 0.24), c, rot=R(-0.2, 0.2), height=0.45)
    elif slug == 'garden-tools' and slug in PRODUCTS:
        real_tools(slug, cx, cy, top, m, c)
    elif slug == 'garden-tools':
        box('Pegboard', (TABLE_W - 0.2, 0.04, 0.9), (cx, cy + TABLE_D / 2 - 0.05, top + 0.55), m['oak'], c)
        for row in range(2):
            for k in range(10):
                e = place(['tool_trowel', 'tool_fork', 'tool_pruner'][(k + row) % 3], (cx - 1.08 + k * 0.24, cy + TABLE_D / 2 - 0.1, top + 0.35 + row * 0.38), c, width=random.uniform(0.28, 0.34), rot=0)
                e.rotation_euler = (math.radians(90), 0, 0)
        for p in grid(cx, cy, top, 8, 2):
            place(random.choice(['tool_trowel', 'tool_fork', 'tool_pruner']), p, c, width=random.uniform(0.28, 0.34), rot=random.uniform(-0.4, 0.4))
    elif slug == 'watering-tools' and slug in PRODUCTS:
        real_watering(slug, cx, cy, top, m, c)
    elif slug == 'watering-tools':
        for p in grid(cx, cy, top, 4, 1):
            place('watering_can_metal_01', p, c, width=R(0.4, 0.46))
        place('hose_reel', (cx + 0.8, cy + 0.3, top + 0.24), c, rot=0)
        for p in riser(cx, cy, top, 3)[:2]:
            place('spray_bottle', p, c)
    elif slug == 'garden-decor' and 'garden-decor' in PRODUCTS:
        real_decor(slug, cx, cy, top, m, c)
    elif slug == 'gazebos' and 'garden-decor' in PRODUCTS:
        place('gazebo', (cx, cy, top), c, rot=0, height=2.35)
        real_gazebo(cx, cy, top, m, c)
    elif slug == 'barbeque-grills' and 'garden-decor' in PRODUCTS:
        real_bbq(cx, cy, top, m, c)
    elif slug in ('garden-decor', 'pebbles'):
        for p in grid(cx, cy, top, 4, 2):
            place('pebble_bowl', p, c, width=random.uniform(0.4, 0.48))
        for p in riser(cx, cy, top, 4):
            potted(p, c, random.choice(['cheiridopsis_succulent', 'crystalline_iceplant']), 0.18, pot_r=0.11, pot='grey', mats=m)
    elif slug == 'gazebos':
        place('gazebo', (cx, cy, top), c, rot=0, height=2.35)
    elif slug == 'barbeque-grills':
        for x in (-0.7, 0.7):
            place('bbq', (cx + x, cy, top), c)
    elif slug == 'pest-control' and slug in PRODUCTS:
        for p in grid(cx, cy, top, 9, 2) + riser(cx, cy, top, 8):  # the same draws as before, so other tables don't move
            a = random.choice(['spray_bottle', 'spray_bottle', 'bottle'])
            random.uniform(0.24, 0.3), random.choice(kit.VARIANTS[a]), random.uniform(0, math.tau)
        real_pest(slug, cx, cy, top, m, c)
    elif slug == 'pest-control':
        for p in grid(cx, cy, top, 9, 2) + riser(cx, cy, top, 8):
            place(random.choice(['spray_bottle', 'spray_bottle', 'bottle']), p, c, height=random.uniform(0.24, 0.3))
    elif slug == 'ecotrivia-tools':
        box('Pegboard', (TABLE_W - 0.2, 0.04, 0.9), (cx, cy + TABLE_D / 2 - 0.05, top + 0.55), m['oak'], c)
        for k in range(10):
            e = place(['tool_trowel', 'tool_fork', 'tool_pruner'][k % 3], (cx - 1.08 + k * 0.24, cy + TABLE_D / 2 - 0.1, top + 0.55), c, width=random.uniform(0.28, 0.34), rot=0)
            e.rotation_euler = (math.radians(90), 0, 0)
        for x in (-0.75, 0.0, 0.75):
            place('toolbox', (cx + x, cy - 0.25, top), c, rot=0)
    elif slug == 'corporate-gifts':
        for p in grid(cx, cy, top, 5, 2):
            e = place(random.choice(['gift_box', 'gift_bag']), p, c)
            e.rotation_euler.z = ((p.x * 7.31) % 0.7) - 0.35  # printed front towards the aisle
        for p in riser(cx, cy, top, 4):
            potted(p, c, 'cheiridopsis_succulent', 0.2, pot_r=0.09, pot='white', mats=m)
    else:
        plants_on(['potted_plant_04', 'calathea_orbifolia_01'], ['white'], 0.3, 0.45)


def area_sign(area, m):
    """A big hanging sign over each area, readable from the entrance."""
    c = collection(f'AreaSign_{area["slug"]}')
    cx = sum(area['x']) / 2
    cy = area['y'][0] + 0.6
    box('AreaBoard', (4.2, 0.1, 0.9), (cx, cy, 4.1), m['oak_dark'], c)
    for sx in (-1.8, 1.8):
        beam('AreaCable', (cx + sx, cy, 4.55), (cx + sx, cy, EAVE + (RIDGE - EAVE) * (1 - abs(cx + sx) / HW)), 0.012, m['steel'], c)
    text('AreaTitle', area['title'], 'Trebuchet MS Bold.ttf', 0.46, (cx, cy - 0.06, 4.1), (math.radians(90), 0, 0), m['cream'], c, extrude=0.006)


STAND_STEPS, STAND_RUN, STAND_RISE = 5, 0.3, 0.2   # the wall stands' treads: count, depth, height each
STAND_BACK = -HW + 0.1                                  # the stands' backs, against the left glass wall
STAND_D = STAND_STEPS * STAND_RUN


def wall_stand(slug, y0, y1, m, c):
    """A stepped oak stand against the left wall, from y0 to y1, its treads rising towards the wall and facing
    the aisle (+x), with a warm light strip along the foot of each riser. Returns the treads as
    (centre x, top z) from the lowest (front) to the highest (back)."""
    L = y1 - y0
    yc = (y0 + y1) / 2
    glow = bpy.data.materials.get('StandGlow') or principled('StandGlow', (1.0, 0.7, 0.4, 1), 0.5, emission=(1.0, 0.62, 0.3, 1), strength=4.0)
    treads = []
    for i in range(STAND_STEPS):
        front = STAND_BACK + (STAND_STEPS - i) * STAND_RUN
        box('StandStep', (front - STAND_BACK, L, STAND_RISE), ((STAND_BACK + front) / 2, yc, i * STAND_RISE + STAND_RISE / 2), m['oak'], c)
        box('StandGlow', (0.012, L - 0.04, 0.012), (front + 0.006, yc, i * STAND_RISE + 0.008), glow, c)
        treads.append((front - STAND_RUN / 2, (i + 1) * STAND_RISE))
    return treads


def wall_sign(title, x, y, m, c):
    """The stand's name on an oak board high on the wall at its entrance end, turned to be read from the
    entrance and the aisle."""
    tmp = collection('WallSignTmp')
    box('SignBoard', (1.85, 0.05, 0.4), (0, 0, 0), m['oak_dark'], tmp)
    size = 0.19 if len(title) < 18 else 0.16 if len(title) < 24 else 0.13
    text('Label', title, 'Trebuchet MS Bold.ttf', size, (0, -0.03, 0), (math.radians(90), 0, 0), m['cream'], tmp, extrude=0.004)
    beam('SignHanger', (-0.7, 0.0, 0.2), (-0.7, 0.0, 0.9), 0.02, m['steel'], tmp)
    beam('SignHanger', (0.7, 0.0, 0.2), (0.7, 0.0, 0.9), 0.02, m['steel'], tmp)
    place_m = Matrix.Translation((x, y, 2.75)) @ Matrix.Rotation(math.radians(50), 4, 'Z')
    for o in list(tmp.objects):
        o.matrix_world = place_m @ o.matrix_world
        tmp.objects.unlink(o)
        c.objects.link(o)
    bpy.data.collections.remove(tmp)


def stand_products(slug, y0, y1, treads, m, c):
    """Fill a wall stand: the category's real plants by height (small ones low at the front, the tallest on the
    top step), each with its name tag on the riser below it; categories not done yet keep sample plants."""
    rnd = random.Random(slug)
    L = y1 - y0
    real = [n for n, f in PRODUCTS.get(slug, []) if f == 'pl']
    if real:
        real.sort(key=lambda n: PLANT_INFO[n]['height'])
        share = [0.27, 0.24, 0.21, 0.15, 0.13]   # more, smaller plants on the low treads
        caps = [round(len(real) * f) for f in share]
        k = 0
        for i, (x, z) in enumerate(treads):
            row = real[k:k + caps[i]] if i < len(treads) - 1 else real[k:]
            k += len(row)
            for j, n in enumerate(row):
                y = y0 + (j + 0.5) * L / len(row)
                place(n, (x - 0.02, y, z), c, rot=math.pi / 2 + rnd.uniform(-0.4, 0.4))
                shelf_tag(n, (x + STAND_RUN / 2 + 0.004, y, z - 0.045), c, turn=math.pi / 2)
        return
    kinds = {'xl-plants': ['potted_plant_01', 'potted_plant_02'], 'low-light-plants': ['fern_02', 'calathea_orbifolia_01', 'potted_plant_04'],
             'plant-bundles': ['potted_plant_04', 'calathea_orbifolia_01', 'anthurium_botany_01']}.get(slug, ['potted_plant_04'])
    big = slug == 'xl-plants'
    for i, (x, z) in enumerate(treads):
        count = max(2, int(L / (0.55 if big else 0.32)))
        for j in range(count):
            y = y0 + (j + 0.5) * L / count
            plant = rnd.choice(kinds)
            h = rnd.uniform(0.9, 1.3) if big else rnd.uniform(0.3, 0.45) * (1 + 0.1 * i)
            pr = 0.13 if big else 0.1
            pot = rnd.choice(['white', 'cream', 'grey']) + '_brand'
            soil = pot_instance(pot, (x, y, z), pr, c, rot=math.pi / 2 + rnd.uniform(-0.3, 0.3))
            place(plant, (x, y, z + soil - 0.03), c, height=h, rot=rnd.uniform(0, math.tau))


def layout_tables(m):
    """One table per subcategory, two columns per area, front to back; returns the list for the website."""
    tables = []
    for area in AREAS:
        c = collection(f'Area_{area["slug"]}')
        area_sign(area, m)
        subs = []
        for s in CHILDREN.get(area['slug'], []):
            if s['slug'] in SKIP_TABLES:
                continue
            # Sub-groups with their own children (Shop by Location, Garden Decor) are one table each,
            # except garden decor's big items (gazebo, BBQ), which get their own.
            subs.append(s)
            if s['slug'] == 'garden-decor':
                subs += [k for k in CHILDREN.get('garden-decor', []) if k['slug'] in ('gazebos', 'barbeque-grills')]
        rows = math.ceil(len(subs) / 2)
        (x0, x1), (y0, y1) = area['x'], area['y']
        cols = (x0 + 1.9, x1 - 1.9)
        step = (y1 - y0 - 1.4) / max(rows - 1, 1) if rows > 1 else 0
        # The left wall's plant categories stand on stepped wall stands, lengths by how much they hold
        walls = [s for s in subs if s['slug'] in WALL_STANDS]
        share = {'indoor-plants': 4.6, 'xl-plants': 2.8, 'plant-bundles': 1.0, 'low-light-plants': 3.6}
        spans, ys = {}, y0 + 0.1
        for s in walls:
            spans[s['slug']] = (ys, ys + share[s['slug']])
            ys += share[s['slug']] + 0.2
        lifted = {}   # col -> lift; a raised sign raises every sign behind it in its column, so none hides
        for i, s in enumerate(subs):
            col, row = i // rows, i % rows
            cx, cy = cols[col], y0 + 1.2 + row * step
            if s['slug'] in spans:
                # build the old table out of sight and throw it away, so the random draws (and so the look of
                # every later table) stay exactly as before
                ghost = collection('Ghost')
                fill_table(s['slug'], cx, cy, m, ghost)
                for o in list(ghost.objects):
                    bpy.data.objects.remove(o)
                bpy.data.collections.remove(ghost)
                sy0, sy1 = spans[s['slug']]
                state = random.getstate()   # the stand draws its own; the rest of the layout must not notice
                treads = wall_stand(s['slug'], sy0, sy1, m, c)
                stand_products(s['slug'], sy0, sy1, treads, m, c)
                random.setstate(state)
                wall_sign(s['name'], STAND_BACK + 0.55, sy0 + 0.5, m, c)
                tables.append({'slug': s['slug'], 'name': s['name'], 'parent': area['slug'], 'parentName': area['title'],
                               'count': s['count'], 'x': STAND_BACK + STAND_D / 2, 'y': (sy0 + sy1) / 2,
                               'facing': 'x', 'depth': STAND_D, 'length': sy1 - sy0})
                continue
            fill_table(s['slug'], cx, cy, m, c)
            if s['slug'] == 'hanging-plants':
                lifted[col] = 0.32
            label_sign(cx, cy, s['name'], m, c, row, lift=lifted.get(col, 0.0))
            tables.append({'slug': s['slug'], 'name': s['name'], 'parent': area['slug'], 'parentName': area['title'],
                           'count': s['count'], 'x': cx, 'y': cy})
    random.seed(2112)  # everything after the tables keeps its look whatever the tables draw
    return tables


def plaza(m):
    """Centre of the store: the round Gifting display, and a Corporate Gifts table beside it."""
    c = collection('Plaza')
    x, y = 0.0, PLAZA_Y
    cylinder('Step', 2.55, 0.12, (x, y, 0), m['oak'], c)
    cylinder('Tier1', 2.25, 0.5, (x, y, 0.12), m['oak'], c)
    cylinder('Tier2', 1.4, 0.55, (x, y, 0.62), m['oak'], c)
    cylinder('Core', 0.7, 0.5, (x, y, 1.17), m['oak'], c)
    for r, z in ((2.27, 0.6), (1.42, 1.15)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.018, location=(x, y, z))
        t = bpy.context.object
        t.data.materials.append(m['led'])
        link(t, c)
    for ring_r, z, n in ((1.88, 0.62, 14), (1.08, 1.17, 8)):
        for i in range(n):
            a = i / n * math.tau
            p = (x + math.cos(a) * ring_r, y + math.sin(a) * ring_r, z)
            if i % 2:
                hydrangea(p, c, m, height=0.6)
            else:
                e = place('gift_box', p, c, height=random.uniform(0.22, 0.32))
                e.rotation_euler.z = a + math.pi / 2  # printed front facing out from the display
    for i in range(3):
        hydrangea((x + (i - 1) * 0.35, y, 1.67), c, m, height=0.7)
    # Hanging sign over the display
    box('GiftSign', (3.0, 0.1, 0.7), (x, y - 0.4, 4.0), m['oak_dark'], c)
    text('GiftTitle', 'Gifting', 'Trebuchet MS Bold.ttf', 0.42, (x, y - 0.46, 4.0), (math.radians(90), 0, 0), m['cream'], c, extrude=0.006)
    for sx in (-1.3, 1.3):
        beam('GiftCable', (x + sx, y - 0.4, 4.35), (x + sx, y - 0.4, RIDGE - 0.3), 0.012, m['steel'], c)
    # Corporate gifts table to the left of the display
    cx, cy = -4.6, PLAZA_Y   # beside the display, leaving the water garden open to view
    fill_table('corporate-gifts', cx, cy, m, c)
    label_sign(cx, cy, NAME.get('corporate-gifts', 'Corporate Gifts'), m, c)
    return [{'slug': 'gifting', 'name': NAME.get('gifting', 'Gifting'), 'parent': None, 'parentName': None, 'count': 0, 'x': x, 'y': y, 'round': True},
            {'slug': 'corporate-gifts', 'name': NAME.get('corporate-gifts', 'Corporate Gifts'), 'parent': None, 'parentName': None, 'count': 0, 'x': cx, 'y': cy}]


def back_wall(m):
    """Living green wall with the neon script at the end of the main aisle; fountain and chair to the right."""
    c = collection('BackWall')
    y = HL - 0.25
    x0, x1, z0, z1 = -4.0, 4.0, 0.45, 4.2
    box('WallBacking', (x1 - x0, 0.1, z1 - z0), ((x0 + x1) / 2, y + 0.05, (z0 + z1) / 2), m['moss'], c)
    xx = x0 + 0.15
    while xx < x1:
        zz = z0 + 0.15
        while zz < z1:
            e = place(random.choice(['fern_02', 'calathea_orbifolia_01', 'periwinkle_plant', 'anthurium_botany_01']),
                      (xx + random.uniform(-0.06, 0.06), y - 0.02, zz + random.uniform(-0.06, 0.06)), c, height=random.uniform(0.38, 0.55))
            e.rotation_euler = (math.radians(90 + random.uniform(-15, 15)), 0, random.uniform(0, math.tau))
            zz += 0.32
        xx += 0.32
    for i, word in enumerate(('Greener', 'Happier', 'You')):
        text(f'Neon_{i}', word, 'Brush Script.ttf', 0.95, (-0.6 + i * 0.55, y - 0.34, 3.4 - i * 0.72), (math.radians(90), 0, 0), m['neon'], c, extrude=0.02)
    # Fountain and chair, right of the green wall. The old drum fountain, fern ring and chair are drawn out of
    # sight and thrown away (so the random draws, and everything placed after, stay as before); fountain_corner()
    # builds the new garden corner in their place.
    keep, c = c, collection('GhostFountain')
    stone, rock, water = stone_mat('Stone', (0.2, 0.19, 0.17)), stone_mat('Rock', (0.16, 0.15, 0.13)), water_mat()
    fx, fy = 6.6, PLAZA_Y
    cylinder('Basin', 1.05, 0.48, (fx, fy, 0), stone, c, verts=64)
    cylinder('BasinWater', 0.93, 0.02, (fx, fy, 0.42), water, c, verts=64)
    cylinder('Pedestal', 0.16, 0.95, (fx, fy, 0.4), stone, c, verts=32, r2=0.22)
    cylinder('TopBowl', 0.42, 0.14, (fx, fy, 1.3), stone, c, verts=48, r2=0.24)
    cylinder('TopWater', 0.37, 0.015, (fx, fy, 1.41), water, c, verts=48)
    for k in range(10):
        a = k / 10 * math.tau + 0.2
        place(random.choice(['fern_02', 'calathea_orbifolia_01']), (fx + math.cos(a) * 1.4, fy + math.sin(a) * 1.4, 0), c, height=random.uniform(0.45, 0.7))
    place('mid_century_lounge_chair', (fx + 2.2, fy - 1.0, 0), c, rot=math.radians(200), height=0.82)
    for o in list(c.objects):
        bpy.data.objects.remove(o)
    bpy.data.collections.remove(c)
    state = random.getstate()
    fountain_corner(fx - 0.6, fy, m, keep)   # 0.6 m nearer the main aisle: a clear walkway past it on the right
    random.setstate(state)


def pebbles(name, cx, cy, r0, r1, n, mats, c, seed):
    """A ring of river pebbles (one mesh): flattened, turned, in a few stone colours."""
    rnd = random.Random(seed)
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    for i in range(n):
        a = rnd.uniform(0, math.tau)
        rr = rnd.uniform(r0, r1)
        sz = rnd.uniform(0.045, 0.09)
        res = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
        vs = res['verts']
        mi = rnd.randrange(len(mats))
        for f in {f for v in vs for f in v.link_faces}:
            f.material_index = mi
            f.smooth = True
        bmesh.ops.transform(bm, verts=vs, matrix=Matrix.Translation((cx + math.cos(a) * rr, cy + math.sin(a) * rr, sz * 0.35)) @
                            Matrix.Rotation(rnd.uniform(0, math.tau), 4, 'Z') @ Matrix.Diagonal((sz, sz * rnd.uniform(0.6, 0.9), sz * 0.45, 1)))
    bm.to_mesh(me)
    bm.free()
    for mt in mats:
        me.materials.append(mt)
    o = bpy.data.objects.new(name, me)
    link(o, c)
    return o


def fountain_corner(fx, fy, m, c):
    """The garden corner right of the green wall: a three-tier stone fountain in a round pool of water ringed with
    pebbles, a mixed bed of hydrangeas, anthuriums and ferns around it, white urns with round topiary either side,
    and a rattan seating nook (two armchairs, a hanging egg chair, a round table on a jute rug, garden lanterns).
    Free CC0 mint.gg models; everything a shopper could walk into is listed for the website's walls."""
    rnd = random.Random('fountain')
    for key, (fname, how, size) in {'corner_fountain': ('stone-garden-fountain', 'height', 1.75),
                                    'corner_armchair': ('rattan-garden-armchair', 'height', 1.02),
                                    'corner_egg': ('hanging-rattan-swing-chair', 'height', 1.95),
                                    'corner_urn': ('concrete-garden-urn-planter', 'height', 1.05),
                                    'corner_lantern': ('wrought-iron-garden-lantern', 'height', 0.55),
                                    'corner_table': ('round-coffee-table', 'width', 0.7)}.items():
        props_watering.MINT[key] = (fname, how, size, 0, False)
        k = props_watering.Kit()
        props_watering.mint(k, key, key)
        proto(key, k.parts)
    # Pool: a low stone kerb, clear blue water, the fountain in the middle, pebbles round the outside
    kerb = principled('PoolKerb', (0.55, 0.53, 0.5, 1), 0.7, 0.0)
    pool_r = 1.2
    k = props_watering.Kit()
    k.lathe([(pool_r - 0.12, 0), (pool_r, 0), (pool_r + 0.02, 0.3), (pool_r - 0.14, 0.3), (pool_r - 0.12, 0.05),
             (0, 0.05)], kerb, loc=(fx, fy, 0), steps=48)
    for o in k.parts:
        o.name = 'Basin'
        link(o, c)
    pool = principled('PoolWater', (0.05, 0.2, 0.24, 1), 0.04, 0.0)
    cylinder('BasinWater', pool_r - 0.13, 0.02, (fx, fy, 0.23), pool, c, verts=48)
    place('corner_fountain', (fx, fy, 0.05), c, rot=0.3)
    pebbles('Pebbles', fx, fy, pool_r + 0.08, pool_r + 0.32, 90,
            [principled(f'Pebble{i}', (*rgb, 1), 0.55, 0.0) for i, rgb in enumerate(((0.62, 0.6, 0.56), (0.42, 0.4, 0.37), (0.72, 0.68, 0.6)))],
            c, 'pebbles')
    # Planting bed round the pebbles, open on the aisle side (-x) so the fountain shows from the walkway
    colours = ['pink', 'blue', 'white', 'magenta', 'purple']
    for i in range(14):
        a = math.radians(-130 + i * (260 / 13))      # from front-left round the back to front-right
        rr = pool_r + 0.65 + rnd.uniform(-0.08, 0.12)
        x, y = fx + math.cos(a) * rr, fy + math.sin(a) * rr
        kind = i % 3
        if kind == 0:
            hydrangea((x, y, 0), c, m, height=rnd.uniform(0.55, 0.7), color=colours[i // 3 % len(colours)])
        else:
            place('anthurium_botany_01' if kind == 1 else 'fern_02', (x, y, 0), c, height=rnd.uniform(0.5, 0.75),
                  rot=rnd.uniform(0, math.tau))
    # White urns with topiary either side, facing the aisle
    for side in (-1, 1):
        place('corner_urn', (fx - 1.6, fy + side * 2.15, 0), c, rot=0)
        SEATING.append((fx - 1.95, fy + side * 2.15 - 0.35, fx - 1.25, fy + side * 2.15 + 0.35))
    SEATING.append((fx - pool_r - 0.4, fy - 2.05, fx + pool_r + 0.85, fy + 2.05))
    # Rattan nook beyond the fountain, kept narrow so a 1.6 m walkway runs between it and the fountain bed (and it
    # stays clear of the big floor plant by the wall at (12, 4)): two armchairs facing each other across a little
    # round table on a jute rug, the hanging egg chair by the wall beyond the floor plant, lanterns.
    nx, ny = 10.4, fy
    rug = principled('JuteRug', (0.55, 0.42, 0.26, 1), 0.95, 0.0)
    cylinder('JuteRug', 0.95, 0.012, (nx, ny, 0), rug, c, verts=48)
    place('corner_table', (nx, ny, 0.012), c, rot=0)
    place('corner_armchair', (nx, ny - 0.72, 0.012), c, rot=math.pi)     # its front faced -y: turned to face +y
    place('corner_armchair', (nx, ny + 0.72, 0.012), c, rot=0)
    place('anthurium_botany_01', (nx + 0.05, ny + 0.02, 0.012 + kit.VARIANTS['corner_table'][0]['height']), c, height=0.32)
    SEATING.append((nx - 0.75, ny - 1.3, nx + 0.75, ny + 1.3))
    place('corner_egg', (12.05, ny + 1.95, 0), c, rot=math.pi / 2 + 0.3)  # facing into the shop (-x)
    SEATING.append((11.45, ny + 1.4, 12.8, ny + 2.5))
    for lx, ly in ((nx + 0.85, ny - 1.15), (12.3, ny - 1.0)):
        place('corner_lantern', (lx, ly, 0), c, rot=rnd.uniform(0, math.tau))


LAMP_SPOTS = [(x, y) for y in (-10.0, -3.0, PLAZA_Y, 10.0) for x in (-7.4, 0, 7.4)]


def roof_z(x):
    """Height of the underside of the gabled glass roof above x."""
    return EAVE + (RIDGE - EAVE) * (1 - abs(x) / HW)


def rattan_lamp(x, y, m, c):
    """A woven rattan dome pendant: a dense diagonal weave (real holes), a rim, a warm amber bulb inside
    and its light, on a chain up to the roof."""
    R, H, z0 = 0.46, 0.42, 4.95
    rattan = m.setdefault('rattan', glow_mat('Rattan', (0.3, 0.16, 0.05), 0.0, rough=0.8))
    b = rattan.node_tree.nodes['Principled BSDF']   # lit from the bulb inside: a faint warm glow
    b.inputs['Emission Color'].default_value = (1.0, 0.5, 0.18, 1)
    b.inputs['Emission Strength'].default_value = 0.22
    # Diamond cells between rings each turned half a cell; wireframed, every strand runs diagonally: a weave
    me = bpy.data.meshes.new('RattanShade')
    bm = bmesh.new()
    rings, seg = 12, 28
    g = []
    for i in range(rings + 1):
        phi = math.radians(84) * i / rings
        r, z = R * math.cos(phi), H * math.sin(phi)
        g.append([bm.verts.new((r * math.cos(math.tau * (j + i * 0.5) / seg), r * math.sin(math.tau * (j + i * 0.5) / seg), z))
                  for j in range(seg)])
    for i in range(0, rings - 1, 2):
        for j in range(seg):
            bm.faces.new((g[i][j], g[i + 1][j], g[i + 2][(j - 1) % seg], g[i + 1][(j - 1) % seg]))
    bmesh.ops.wireframe(bm, faces=bm.faces[:], thickness=0.024, use_replace=True, use_even_offset=True)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(rattan)
    o = bpy.data.objects.new('RattanShade', me)
    o.location = (x, y, z0)
    link(o, c)
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=0.016, location=(x, y, z0))
    rim = bpy.context.object
    rim.name = 'RattanRim'
    rim.data.materials.append(rattan)
    link(rim, c)
    glow = m.setdefault('bulb_glow', glow_mat('BulbGlow', (1.0, 0.55, 0.2), 3.5))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.07, location=(x, y, z0 + H * 0.45), segments=16, ring_count=8)
    bulb = bpy.context.object
    bulb.name = 'LampBulb'
    bulb.data.materials.append(glow)
    link(bulb, c)
    light = bpy.data.lights.new('LampLight', 'POINT')
    light.energy, light.color, light.shadow_soft_size = 140, (1.0, 0.82, 0.6), 0.15
    lo = bpy.data.objects.new('LampLight', light)
    lo.location = (x, y, z0 + H * 0.45)
    c.objects.link(lo)
    beam('LampChain', (x, y, z0 + H), (x, y, roof_z(x)), 0.008, m['steel'], c)


def mat_rgb(name, rgb, rough):
    mt = bpy.data.materials.new(name)
    mt.use_nodes = True
    b = mt.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    return mt


def glow_mat(name, rgb, strength, rough=0.4):
    mt = mat_rgb(name, rgb, rough)
    b = mt.node_tree.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value = (*rgb, 1)
    b.inputs['Emission Strength'].default_value = strength
    return mt


ROOF_PLANTS = [('roof_pothos', 'Money Plant Green With Hanging Pot', False),
               ('roof_golden', 'Money Plant Golden With Hanging Pot', False),
               ('roof_ivy', 'English Ivy Plant In Hanging Planter', False),
               ('roof_flowering', 'Money Plant Green With Hanging Pot', True)]


def roof_plant_protos(m):
    """Four hanging plants for the roof, each made once and repeated: trailing vines spilling from a white pot
    (pothos, golden pothos, ivy, and pothos with little pink flowers)."""
    from props_watering import Kit
    pink = mat_rgb('RoofFlower', (0.95, 0.42, 0.62), 0.5)
    heights = {}
    for name, product, flowers in ROOF_PLANTS:
        parts, _, info = props_plants.build(product, hanging=True)
        if flowers:
            bpy.context.view_layer.update()
            vs = [o.matrix_world @ v.co for o in parts if o.type == 'MESH' for v in o.data.vertices]
            top = max(v.z for v in vs)
            far = max(math.hypot(v.x, v.y) for v in vs)
            spots = [v for v in vs if v.z < top * 0.6 and math.hypot(v.x, v.y) > far * 0.55]
            rnd = random.Random(name)
            k = Kit()
            for v in rnd.sample(spots, min(40, len(spots))):
                k.ball(0.011, (v.x, v.y, v.z), pink)
            parts += k.parts
        c = proto(name, parts)
        heights[name] = info['height'] - c['lo']
    return heights


def roof_garden(m, c):
    """Hanging plants on chains all over the glass roof, at mixed heights, the way the reference greenhouse
    has them: four rows, kept off the lamps and the gift display's hanging sign, vines well above head height."""
    heights = roof_plant_protos(m)
    names = [n for n, _, _ in ROOF_PLANTS]
    rnd = random.Random('roof')
    for col, x in enumerate((-10.3, -5.4, -2.6, 2.6, 5.4, 10.3)):
        y = -HL + 1.6 + (col % 2) * 1.4
        while y < HL - 1.2:
            near_lamp = any(abs(x - lx) < 1.3 and abs(y - ly) < 1.3 for lx, ly in LAMP_SPOTS)
            near_sign = abs(x) < 3.4 and abs(y - (PLAZA_Y - 0.4)) < 1.4
            if not (near_lamp or near_sign):
                n = rnd.choice(names)
                size = rnd.uniform(0.9, 1.2)
                ht = heights[n] * size * 2.3                   # much bigger than the table ones: they hang far up
                roof = roof_z(x)
                hook = rnd.uniform(max(roof - 2.0, 3.5 + ht), roof - 0.5)
                place(n, (x, y, hook - ht), c, height=ht, rot=rnd.uniform(0, math.tau))
                beam('PlantChain', (x, y, hook), (x, y, roof), 0.006, m['steel'], c)
            y += rnd.uniform(2.0, 2.6)


SEATING = []   # sofa footprints (x0, y0, x1, y1) for the website's walls


def lounge(m):
    """A seating corner on each side of the doors, backs to the front glass, facing into the shop: a long wicker
    sofa with cream cushions (mint.gg CC0), a round wooden coffee table with a small EcoTrivia plant, and a tall
    fiddle-leaf fig in an EcoTrivia pot at each end."""
    c = collection('Lounge')
    props_watering.MINT['lounge_sofa'] = ('wicker-patio-sofa', 'width', 2.4, 180, False)    # its front faced -y
    props_watering.MINT['lounge_table'] = ('round-coffee-table', 'width', 0.85, 0, False)
    for key in ('lounge_sofa', 'lounge_table'):
        k = props_watering.Kit()
        props_watering.mint(k, key, key)
        proto(key, k.parts)
    for key, product in (('lounge_fig', 'Fiddle Leaf Fig Plant XL'), ('lounge_table_plant', 'Calathea Plant')):
        parts, marks, _ = props_plants.build(product, xl=key == 'lounge_fig')
        parts += [printed_mark(f'Mark_{key}', spot, m, parts) for spot in marks]
        proto(key, parts)
    for side in (-1, 1):
        sx = side * 7.6
        sy = GLASS_FRONT + 0.15 + 0.5          # back just off the glass wall's base
        place('lounge_sofa', (sx, sy, 0), c, rot=0)
        place('lounge_table', (sx, sy + 1.15, 0), c, rot=0)
        place('lounge_table_plant', (sx + 0.12, sy + 1.12, kit.VARIANTS['lounge_table'][0]['height']), c, rot=side * 0.4)
        for end in (-1, 1):
            place('lounge_fig', (sx + end * 1.65, sy - 0.05, 0), c, rot=end * 0.8)
        SEATING.append((sx - 1.95, GLASS_FRONT, sx + 1.95, sy + 1.6))


def lamps_and_greenery(m):
    c = collection('Lamps')
    # The old metal lamps and terracotta baskets are drawn out of sight and thrown away, so the random draws
    # (and so everything placed after them) stay exactly as before; the rattan lamps and roof plants replace them.
    keep, c = c, collection('GhostRoof')
    for y in (-10.0, -3.0, PLAZA_Y, 10.0):
        for x in (-7.4, 0, 7.4):
            place('hanging_industrial_lamp', (x, y, 6.6), c, rot=0)
            light = bpy.data.lights.new('LampLight', 'POINT')
            light.energy, light.color, light.shadow_soft_size = 140, (1.0, 0.82, 0.6), 0.15
            lo = bpy.data.objects.new('LampLight', light)
            lo.location = (x, y, 5.15)
            c.objects.link(lo)
            beam('LampCord', (x, y, 6.6), (x, y, EAVE + (RIDGE - EAVE) * (1 - abs(x) / HW)), 0.01, m['steel'], c)
    # Hanging baskets along the roof
    for side in (-1, 1):
        for t in (0.3, 0.6):
            zr = EAVE + (RIDGE - EAVE) * t
            xr = side * HW * (1 - t)
            yy = -HL + 1.5
            while yy < HL - 1.0:
                bz = zr - random.uniform(0.8, 1.3)
                beam('BasketCord', (xr, yy, bz + 0.25), (xr, yy, zr), 0.006, m['steel'], c)
                pot_instance('terracotta_mark', (xr, yy, bz), 0.2, c, rot=((yy * 3.17) % 0.7) - 0.35)
                place(random.choice(['fern_02', 'calathea_orbifolia_01', 'periwinkle_plant']), (xr, yy, bz + 0.15), c, height=random.uniform(0.75, 1.0))
                yy += random.uniform(1.8, 2.6)
    for o in list(c.objects):
        bpy.data.objects.remove(o)
    bpy.data.collections.remove(c)
    c = keep
    for x, y in LAMP_SPOTS:
        rattan_lamp(x, y, m, c)
    state = random.getstate()
    roof_garden(m, c)
    random.setstate(state)
    # Big floor plants inside the entrance and along the walls
    for loc in ((-3.5, -16.4), (3.5, -16.4), (-12.0, -15.5), (12.0, -15.5), (-12.0, 17.0), (12.0, 17.0), (-12.0, 4.0), (12.0, 4.0)):
        if loc == (-12.0, 4.0):   # the water garden stands here now; draw the same numbers so nothing else moves
            random.choice(kit.VARIANTS['potted_plant_01']), random.uniform(1.5, 1.9), random.uniform(0, math.tau)
            continue
        place('potted_plant_01', (*loc, 0), c, height=random.uniform(1.5, 1.9))


def trees_outside():
    """Trees round the building (render; on the web they are painted into the background)."""
    c = collection('Outside')
    for k in range(70):
        a = random.uniform(0, math.tau)
        d = random.uniform(20, 55)
        x, y = math.cos(a) * d, math.sin(a) * d * 1.2
        if abs(x) < HW + 4 and abs(y) < HL + 4:
            continue
        if -HL - 22 < y < -HL - 1 and abs(x) < 60:
            continue  # keep the street clear
        place(random.choice(['island_tree_02', 'tree_small_02']), (x, y, -0.1 - DROP), c, height=random.uniform(7, 12))
    for k in range(50):
        side = random.choice([-1, 1])
        x, y = side * (HW + random.uniform(1.2, 4)), random.uniform(-HL + 1, HL)
        place('shrub_02', (x, y, -0.1 - DROP), c, height=random.uniform(0.9, 1.8))


# ── Water garden: rocks, waterfall and koi pond by the left glass, between Low Light Plants and the seeds ──
POND_ROCKS = ['boulder_01', 'namaqualand_boulder_03', 'namaqualand_boulder_05', 'rock_09']
POND_C = (-10.5, 3.75)          # pond centre (x towards the glass is negative)
POND_A = (1.05, 1.95)           # pond half-sizes (x, y)
POND_Z = 0.12                   # water level


def pond_edge(t):
    """A point on the pond's edge, t in 0..1 round it: a soft kidney, not a perfect oval."""
    a = t * math.tau
    w = 1 + 0.07 * math.sin(3 * a + 0.6) + 0.04 * math.cos(5 * a)
    return POND_C[0] + POND_A[0] * math.cos(a) * w, POND_C[1] + POND_A[1] * math.sin(a) * w


def slim_rocks(ratio=0.22):
    """The scanned rocks are very dense; a fifth of their triangles looks the same at this size. Their colour is
    toned from desert orange to the grey-beige of garden stone."""
    seen = set()
    for asset in POND_ROCKS:
        for v in kit.VARIANTS[asset]:
            for o in v.objects:
                for sl in o.material_slots:
                    mt = sl.material
                    if not mt or mt.name in seen or not mt.use_nodes:
                        continue
                    seen.add(mt.name)
                    nt = mt.node_tree
                    bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
                    link_in = bsdf and bsdf.inputs['Base Color'].links
                    if not link_in:
                        continue
                    src = link_in[0].from_socket
                    hs = nt.nodes.new('ShaderNodeHueSaturation')
                    hs.inputs['Saturation'].default_value = 0.5
                    hs.inputs['Value'].default_value = 0.8
                    nt.links.new(src, hs.inputs['Color'])
                    nt.links.new(hs.outputs['Color'], bsdf.inputs['Base Color'])
    for asset in POND_ROCKS:
        for v in kit.VARIANTS[asset]:
            for o in v.objects:
                if o.type == 'MESH' and len(o.data.polygons) > 8000:
                    mod = o.modifiers.new('slim', 'DECIMATE')
                    mod.ratio = ratio
                    with bpy.context.temp_override(object=o, active_object=o):
                        bpy.ops.object.modifier_apply(modifier=mod.name)


def rock_box(asset, loc, size, turn, c):
    """A rock squeezed to fill a box (depth along x, length along y, height), sitting on z."""
    v = kit.VARIANTS[asset][0]
    if 'dims' not in v:
        pts = [o.matrix_world @ Vector(k) for o in v.objects if o.type == 'MESH' for k in o.bound_box]
        v['dims'] = [max(p[i] for p in pts) - min(p[i] for p in pts) for i in range(3)]
    d = v['dims']
    e = place(asset, loc, c, rot=turn, variant=0)
    sx, sy = (size[1], size[0]) if round(turn / (math.pi / 2)) % 2 else (size[0], size[1])   # turned a quarter: swap
    e.scale = (sx / d[0], sy / d[1], size[2] / d[2])
    return e


def rock(asset, loc, height, turn, c, tilt=(0.0, 0.0), variant=0):
    e = place(asset, loc, c, height=height, rot=turn, variant=variant)
    e.rotation_euler.x, e.rotation_euler.y = tilt
    return e


def water_garden(m):
    c = collection('WaterGarden')
    slim_rocks()
    # Rock wall against the glass: a mound of rounded rocks in layers, biggest at the bottom, rising to the falls
    pile = [  # (x, y, z, depth, length, height)
        (-12.35, 1.0, 0, 1.1, 1.25, 0.75), (-12.3, 2.1, 0, 1.15, 1.3, 0.8), (-12.35, 3.2, 0, 1.1, 1.2, 0.85),
        (-12.35, 4.7, 0, 1.1, 1.3, 0.85), (-12.3, 5.8, 0, 1.1, 1.25, 0.7), (-12.4, 6.6, 0, 0.9, 0.9, 0.55),
        (-12.45, 1.55, 0.6, 0.9, 1.0, 0.6), (-12.4, 2.65, 0.65, 0.95, 1.05, 0.65), (-12.45, 4.95, 0.65, 0.9, 1.05, 0.6),
        (-12.5, 5.95, 0.5, 0.8, 0.9, 0.5),
        (-12.5, 2.15, 1.1, 0.75, 0.85, 0.55), (-12.45, 3.2, 1.15, 0.75, 0.85, 0.55), (-12.5, 4.7, 1.15, 0.75, 0.85, 0.55),
        (-12.55, 2.75, 1.55, 0.6, 0.7, 0.45), (-12.55, 4.45, 1.55, 0.6, 0.7, 0.45),
        (-12.65, 3.95, 0, 0.6, 0.8, 1.7),                                      # behind the falls' lip
        # low rocks round the pond's back corners and sides
        (-11.55, 1.45, 0, 0.65, 0.7, 0.45), (-11.4, 2.8, 0, 0.55, 0.6, 0.35), (-11.6, 5.15, 0, 0.6, 0.7, 0.4),
        (-11.3, 6.15, 0, 0.5, 0.6, 0.32), (-10.95, 0.8, 0, 0.5, 0.6, 0.32), (-11.65, 3.95, 0, 0.6, 0.75, 0.68)]
    for i, (x, y, z, dx, dy, dz) in enumerate(pile):
        rock_box(('namaqualand_boulder_03', 'namaqualand_boulder_05')[i % 2], (x, y, z), (dx, dy, dz),
                 (i % 3) * math.pi / 2 + 0.2 * math.sin(i * 2.3), c)
    # the falls: two flat ledges stepping out over the pond
    rock_box('namaqualand_boulder_05', (-11.95, 3.95, 1.5), (0.85, 0.6, 0.16), 0.0, c)
    rock_box('namaqualand_boulder_05', (-11.45, 3.95, 0.7), (0.75, 0.75, 0.15), 0.3, c)
    # Pond: dark bottom, water just under the rim, a ring of edge stones
    n = 72
    pts = [pond_edge(i / n) for i in range(n)]
    for name, z, mat in (('PondBottom', 0.015, principled('PondBottom', (0.03, 0.05, 0.045, 1), 0.9)),
                         ('PondWater', POND_Z, principled('Water', (0.005, 0.02, 0.018, 1), 0.08))):
        me = bpy.data.meshes.new(name)
        me.from_pydata([(x, y, z) for x, y in pts], [], [list(range(n))])
        o = bpy.data.objects.new(name, me)
        o.data.materials.append(mat)
        link(o, c)
        if name == 'PondWater':
            b = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
            b.inputs['Alpha'].default_value = 0.62
            mat.surface_render_method = 'BLENDED'
    rnd = random.Random(31)
    for i in range(46):
        x, y = pond_edge((i + rnd.uniform(-0.2, 0.2)) / 46)
        if x < POND_C[0] - 0.6:
            continue   # the boulders close the back
        rock('rock_09', (x, y, -0.02), rnd.uniform(0.13, 0.2), rnd.uniform(0, math.tau), c,
             tilt=(rnd.uniform(-0.15, 0.15), rnd.uniform(-0.15, 0.15)))
    # Deck: teak boards in front of the pond, its right end cut on the slant; warm light under its edge
    outline = [(-9.75, 0.3), (-8.75, 0.3), (-8.75, 4.5), (-9.25, 5.55), (-9.75, 5.55)]
    me = bpy.data.meshes.new('Deck')
    bm = bmesh.new()
    bm.faces.new([bm.verts.new((x, y, 0.15)) for x, y in outline])
    bm.to_mesh(me)
    bm.free()
    deck = bpy.data.objects.new('Deck', me)
    link(deck, c)
    sol = deck.modifiers.new('solid', 'SOLIDIFY')
    sol.thickness = 0.14
    sol.offset = -1
    with bpy.context.temp_override(object=deck, active_object=deck):
        bpy.ops.object.modifier_apply(modifier=sol.name)
    deck.data.materials.append(m['planks'])
    me = deck.data
    uv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv = (co.y * 0.5, co.x * 0.5 + co.z * 0.5)
    glow = bpy.data.materials.get('StandGlow') or principled('StandGlow', (1.0, 0.7, 0.4, 1), 0.5, emission=(1.0, 0.62, 0.3, 1), strength=4.0)
    box('DeckGlow', (0.012, 4.2, 0.012), (-8.745, 2.4, 0.02), glow, c)
    waterfall(c)
    pond_plants(c)
    koi_and_lilies(c)
    pond_features(m, c)
    # Stepping stones from the deck's slanted end across the pond's end
    for i, (x, y) in enumerate(((-9.95, 5.85), (-10.45, 6.05), (-10.95, 6.0))):
        mint_place('slate-stepping-stone', (x, y, POND_Z - 0.04), 0.5, i * 1.3, c)
    return c


def water_image(name, w, h, kind, seed):
    """Pictures for moving water (the website can't use Blender's node patterns): 'falls' = white streaks running
    down, 'foam' = a soft round patch of bubbles. RGB white-blue, the pattern in alpha."""
    img = bpy.data.images.get(name)
    if img:
        return img
    rng = np.random.default_rng(seed)
    if kind == 'falls':
        cols = rng.uniform(0.25, 1.0, w)
        cols = np.convolve(cols, np.ones(5) / 5, mode='same')          # streaks a few pixels wide
        rows = np.convolve(rng.uniform(0.6, 1.0, h), np.ones(9) / 9, mode='same')
        a = np.outer(rows, cols)
        a = np.clip(a * 0.95 + rng.uniform(-0.08, 0.08, (h, w)), 0.15, 1.0)
        fade = np.clip(np.linspace(0, 1, w) * 8, 0, 1) * np.clip(np.linspace(1, 0, w) * 8, 0, 1)   # soft sides
        a = a * fade[None, :]
    else:
        yy, xx = np.mgrid[0:h, 0:w]
        r = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2))
        noise = rng.uniform(0, 1, (h, w))
        for _ in range(3):
            noise = (noise + np.roll(noise, 1, 0) + np.roll(noise, 1, 1) + np.roll(noise, -1, 0) + np.roll(noise, -1, 1)) / 5
        a = 0.45 * np.clip((1 - r) * 1.3, 0, 1) * np.clip((noise - 0.3) * 2.5, 0, 1)
    px = np.empty((h, w, 4), dtype=np.float32)
    px[..., 0], px[..., 1], px[..., 2], px[..., 3] = 0.88, 0.95, 0.97, a
    img = bpy.data.images.new(name, w, h, alpha=True)
    img.pixels.foreach_set(px.ravel())
    img.pack()
    return img


def flow_mat(name, img, glow=0.25):
    mt = bpy.data.materials.get(name)
    if mt:
        return mt
    mt = principled(name, (0.9, 0.96, 0.98, 1), 0.1)
    nt = mt.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = img
    nt.links.new(tex.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(tex.outputs['Alpha'], b.inputs['Alpha'])
    b.inputs['Emission Color'].default_value = (0.8, 0.9, 0.95, 1)
    b.inputs['Emission Strength'].default_value = glow
    mt.surface_render_method = 'BLENDED'
    mt.use_backface_culling = False
    return mt


def falls_sheet(name, top, bottom, y0, y1, mat, c, segs=10):
    """A sheet of falling water: leaves the lip moving outwards, curves over and drops nearly straight."""
    (x0, z0), (x1, z1) = top, bottom
    verts, faces, uvs = [], [], []
    for i in range(segs + 1):
        t = i / segs
        x = x0 + (x1 - x0) * (1 - (1 - t) ** 3)        # out fast, then straight down
        z = z0 - (z0 - z1) * t ** 1.4
        for y in (y0, y1):
            verts.append((x, y, z))
    for i in range(segs):
        a = i * 2
        faces.append((a, a + 1, a + 3, a + 2))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    uv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            uv.data[li].uv = ((vi % 2), 1 - (vi // 2) / segs * 2.5)
    o = bpy.data.objects.new(name, me)
    o.data.materials.append(mat)
    return link(o, c)


def foam(name, loc, size, mat, c):
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-size[0], -size[1], 0), (size[0], -size[1], 0), (size[0], size[1], 0), (-size[0], size[1], 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name='UVMap')
    for li, k in zip(range(4), ((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[li].uv = k
    o = bpy.data.objects.new(name, me)
    o.location = loc
    o.data.materials.append(mat)
    return link(o, c)


def waterfall(c):
    """Two drops: from the upper ledge to the lower one, then into the pond; foam where each lands."""
    falls = flow_mat('WaterFalls', water_image('WaterFallsTex', 128, 256, 'falls', 5))
    froth = flow_mat('WaterFoam', water_image('WaterFoamTex', 128, 128, 'foam', 9), glow=0.35)
    y = 3.95
    falls_sheet('Falls_upper', (-11.56, 1.64), (-11.22, 0.88), y - 0.2, y + 0.2, falls, c)
    falls_sheet('Falls_upper2', (-11.57, 1.63), (-11.25, 0.88), y - 0.12, y + 0.14, falls, c)   # thicker middle
    falls_sheet('Falls_lower', (-11.08, 0.84), (-10.78, POND_Z + 0.01), y - 0.28, y + 0.26, falls, c)
    falls_sheet('Falls_lower2', (-11.09, 0.84), (-10.82, POND_Z + 0.01), y - 0.16, y + 0.18, falls, c)
    foam('Foam_ledge', (-11.2, y, 0.875), (0.18, 0.3), froth, c)
    foam('Foam_pond', (-10.74, y, POND_Z + 0.006), (0.3, 0.4), froth, c)
    foam('Foam_pond2', (-10.55, y + 0.12, POND_Z + 0.004), (0.22, 0.3), froth, c).rotation_euler.z = 0.6


def rock_top(x, y, start=2.6):
    """Height of whatever is under (x, y): the rock surface a plant can sit on."""
    bpy.context.view_layer.update()
    hit, loc, *_ = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), Vector((x, y, start)), Vector((0, 0, -1)))
    return loc.z if hit else 0.0


def pond_plants(c):
    """Green over the rocks like the reference: a palm rising behind, big leaves at the side, bamboo-like palms on
    the right, ferns and trailing plants in the rocks, reeds at the pond's end. Pots sink out of sight."""
    rnd = random.Random(77)
    # big plants: (mint file, x, y, height, fraction of the height that is pot)
    for fname, x, y, h, pf in (('potted-areca-palm', -12.65, 1.75, 2.7, 0.2), ('potted-elephant-ear-plant', -12.3, 0.4, 1.5, 0.32),
                               ('potted-parlor-palm', -12.55, 6.2, 2.2, 0.36), ('potted-parlor-palm', -12.2, 6.85, 1.7, 0.36),
                               ('potted-areca-palm', -12.7, 5.2, 2.3, 0.2)):
        z = rock_top(x, y) if x > -12.6 else 0.0
        mint_place(fname, (x, y, z - pf * h), None, rnd.uniform(0, math.tau), c, height=h)
    # ferns on the rocks and round the pond
    for x, y in ((-12.3, 1.05), (-12.45, 2.95), (-12.45, 4.95), (-12.3, 5.55), (-11.6, 1.4), (-11.55, 5.2), (-11.3, 6.2),
                 (-12.5, 2.6), (-12.5, 4.35), (-11.35, 2.9), (-12.2, 1.6), (-11.9, 5.9), (-12.35, 3.45), (-12.35, 4.45)):
        place('fern_02', (x, y, rock_top(x, y) - 0.05), c, height=rnd.uniform(0.4, 0.65), rot=rnd.uniform(0, math.tau),
              variant=rnd.randrange(8))
    for x, y in ((-11.05, 0.45), (-10.25, 6.45), (-9.75, 6.3), (-11.6, 6.75), (-11.45, 4.75), (-11.2, 5.05)):
        place('fern_02', (x, y, 0), c, height=rnd.uniform(0.5, 0.7), rot=rnd.uniform(0, math.tau), variant=rnd.randrange(8))
    # trailing plants spilling down beside the falls
    for x, y in ((-11.85, 3.45), (-11.85, 4.45), (-11.7, 2.4), (-11.75, 5.4), (-12.0, 1.3)):
        place('periwinkle_plant', (x, y, rock_top(x, y) - 0.03), c, height=rnd.uniform(0.25, 0.35), rot=rnd.uniform(0, math.tau),
              variant=rnd.randrange(8))
    # reeds at the pond's far end
    for x, y, h in ((-10.95, 5.45, 0.75), (-11.25, 5.75, 0.9), (-10.7, 5.7, 0.6)):
        place('grass_medium_02', (x, y, POND_Z - 0.05), c, height=h, rot=rnd.uniform(0, math.tau), variant=rnd.randrange(8))


def koi(name, loc, turn, colours, c, length=0.26):
    """A koi just under the surface: a tapered body, a forked tail, two little side fins."""
    body_m, patch_m = colours
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1.0)
    for v in bm.verts:
        x = v.co.x
        taper = 1.0 - 0.55 * max(0.0, -x) ** 1.4           # slimmer towards the tail
        v.co = Vector((x * length / 2, v.co.y * length * 0.13 * taper, v.co.z * length * 0.09 * taper))
    tail = [bm.verts.new(p) for p in ((-length * 0.46, 0, 0), (-length * 0.72, length * 0.16, 0.004), (-length * 0.64, 0, 0),
                                      (-length * 0.72, -length * 0.16, 0.004))]
    bm.faces.new(tail)
    for side in (1, -1):
        bm.faces.new([bm.verts.new(p) for p in ((length * 0.12, side * length * 0.1, -0.005), (length * 0.02, side * length * 0.24, -0.01),
                                                (-length * 0.02, side * length * 0.1, -0.005))])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(body_m)
    me.materials.append(patch_m)
    for poly in me.polygons:   # a patch of the second colour on the head and back
        cx = sum(me.vertices[i].co.x for i in poly.vertices) / len(poly.vertices)
        cz = sum(me.vertices[i].co.z for i in poly.vertices) / len(poly.vertices)
        if cz > 0 and (cx > length * 0.18 or -length * 0.15 < cx < length * 0.02):
            poly.material_index = 1
    for poly in me.polygons:
        poly.use_smooth = True
    o = bpy.data.objects.new(name, me)
    o.location = loc
    o.rotation_euler.z = turn
    return link(o, c)


def lily_pad(name, loc, r, turn, mat, c):
    """A round pad with its notch, floating flat."""
    n = 20
    pts = [(0.0, 0.0, 0.0)] + [(r * math.cos(a), r * math.sin(a), 0.0) for a in (0.35 + i / n * (math.tau - 0.7) for i in range(n + 1))]
    me = bpy.data.meshes.new(name)
    me.from_pydata(pts, [], [(0, i, i + 1) for i in range(1, n + 1)])
    o = bpy.data.objects.new(name, me)
    o.location = loc
    o.rotation_euler.z = turn
    o.data.materials.append(mat)
    return link(o, c)


def lily_flower(name, loc, mats, c, r=0.07):
    """Pink water lily: two rings of pointed petals round a yellow heart."""
    petal_m, heart_m = mats
    parts = []
    for ring, (n, tilt, size) in enumerate(((8, 0.35, 1.0), (7, 0.9, 0.8))):
        for i in range(n):
            a = i / n * math.tau + ring * 0.4
            bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=5, radius=1)
            p = bpy.context.object
            p.scale = (r * 0.55 * size, r * 0.17 * size, r * 0.05)
            p.rotation_euler = (0, -tilt, a)
            p.location = (math.cos(a) * r * 0.45 * size, math.sin(a) * r * 0.45 * size, r * 0.18 * (1 + ring))
            p.data.materials.append(petal_m)
            parts.append(p)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=5, radius=r * 0.22, location=(0, 0, r * 0.3))
    h = bpy.context.object
    h.scale.z = 0.6
    h.data.materials.append(heart_m)
    parts.append(h)
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    o.location = loc
    for uc in list(o.users_collection):
        uc.objects.unlink(o)
    return link(o, c)


def koi_and_lilies(c):
    orange = principled('KoiOrange', (0.95, 0.32, 0.05, 1), 0.35)
    white = principled('KoiWhite', (0.92, 0.9, 0.86, 1), 0.35)
    gold = principled('KoiGold', (0.95, 0.62, 0.12, 1), 0.3)
    z = POND_Z - 0.03
    for i, (x, y, turn, cols) in enumerate(((-10.2, 2.6, 0.4, (white, orange)), (-10.0, 3.2, 2.6, (orange, white)),
                                            (-10.6, 2.3, 5.2, (orange, orange)), (-9.95, 4.7, 3.6, (white, orange)),
                                            (-10.4, 5.05, 1.2, (gold, white)), (-10.75, 3.0, 4.4, (orange, white)))):
        koi(f'Koi_{i}', (x, y, z - 0.01 * (i % 2)), turn, cols, c, length=0.24 + 0.03 * (i % 3))
    pad = principled('LilyPad', (0.12, 0.3, 0.09, 1), 0.45)
    pink = principled('LilyPetal', (0.95, 0.55, 0.68, 1), 0.5)
    heart = principled('LilyHeart', (1.0, 0.8, 0.15, 1), 0.5)
    rnd = random.Random(12)
    pads = ((-10.65, 1.95), (-10.45, 2.15), (-10.8, 2.25), (-10.25, 2.05), (-10.0, 5.25), (-10.25, 5.4), (-10.6, 5.15),
            (-9.85, 5.0), (-10.4, 2.9), (-10.05, 4.35))
    for i, (x, y) in enumerate(pads):
        lily_pad(f'LilyPad_{i}', (x, y, POND_Z + 0.004), rnd.uniform(0.09, 0.15), rnd.uniform(0, math.tau), pad, c)
    for i, (x, y) in enumerate(((-10.47, 2.12), (-10.23, 5.38), (-10.02, 2.0))):
        lily_flower(f'Lily_{i}', (x, y, POND_Z + 0.006), (pink, heart), c, r=rnd.uniform(0.06, 0.08))


def pond_features(m, c):
    """The stone lantern and the bonsai on its stone block, and the round EcoTrivia sign stone."""
    # Stone lantern by the pond's left end, bonsai on a granite block at the deck's corner
    mint_place('stone-pagoda-lantern', (-10.45, 1.2, 0), None, 0.4, c, height=1.05)
    restyle_mint('stone-pagoda-lantern', 'PondLantern', grey_to=None, value=0.62)        # weathered stone, not new white
    rock_box('namaqualand_boulder_03', (-10.15, 0.62, 0), (0.55, 0.55, 0.72), 0.0, c)
    bz = rock_top(-10.15, 0.62)
    mint_place('ficus-bonsai-tree', (-10.15, 0.62, bz - 0.01), None, 0.8, c, height=0.62)
    restyle_mint('ficus-bonsai-tree', 'PondBonsai', grey_to=(0.32, 0.22, 0.14), value=0.85)  # bark-brown trunk
    # Round sign stone among the rocks, turned a little towards the deck: leaf mark, name and tagline glowing warm
    rock_box('namaqualand_boulder_03', (-11.6, 2.3, 0), (0.5, 0.75, 0.52), math.pi / 2, c)   # what it leans on
    sc = collection('SignStoneParts')
    slab_m = bpy.data.materials.get('SignStoneMat')
    if not slab_m:
        src = kit.VARIANTS['namaqualand_boulder_03'][0].objects[0].material_slots[0].material
        slab_m = src.copy()
        slab_m.name = 'SignStoneMat'
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.62, depth=0.16, location=(0, 0, 0), rotation=(math.pi / 2, 0, 0))
    disc = bpy.context.object
    disc.name = 'SignStone'
    disc.data.materials.append(slab_m)
    bpy.ops.object.shade_smooth()
    for uc in list(disc.users_collection):
        uc.objects.unlink(disc)
    sc.objects.link(disc)
    glow = bpy.data.materials.get('SignGlowText') or principled('SignGlowText', (1.0, 0.93, 0.8, 1), 0.4, emission=(1.0, 0.85, 0.6, 1), strength=3.0)
    face = -0.085
    logo(0, 0.27, face - 0.01, 0.42, m, sc)
    text('SignStoneName', 'EcoTrivia', 'Arial Rounded Bold.ttf', 0.24, (0, face - 0.01, -0.02), (math.radians(90), 0, 0), glow, sc, extrude=0.01)
    text('SignStoneTag', 'Grow • Decorate • Breathe', 'Arial Rounded Bold.ttf', 0.088, (0, face - 0.01, -0.19), (math.radians(90), 0, 0), glow, sc, extrude=0.005)
    holder = bpy.data.objects.new('SignStoneRig', None)
    link(holder, c)
    for o in list(sc.objects):
        o.parent = holder
        sc.objects.unlink(o)
        c.objects.link(o)
    bpy.data.collections.remove(sc)
    # warm halo behind the stone (a glowing picture, so the website shows it too)
    halo_img = bpy.data.images.get('SignHaloTex')
    if not halo_img:
        n = 128
        yy, xx = np.mgrid[0:n, 0:n]
        r = np.hypot(xx - n / 2, yy - n / 2) / (n / 2)
        px = np.zeros((n, n, 4), dtype=np.float32)
        px[..., 0], px[..., 1], px[..., 2] = 1.0, 0.72, 0.38
        px[..., 3] = np.clip(1 - r, 0, 1) ** 1.6
        halo_img = bpy.data.images.new('SignHaloTex', n, n, alpha=True)
        halo_img.pixels.foreach_set(px.ravel())
        halo_img.pack()
    halo_m = flow_mat('SignHalo', halo_img, glow=2.5)
    b = next(nd for nd in halo_m.node_tree.nodes if nd.type == 'BSDF_PRINCIPLED')
    b.inputs['Emission Color'].default_value = (1.0, 0.7, 0.35, 1)
    halo = foam('SignHaloGlow', (0, 0.1, 0), (0.95, 0.95), halo_m, c)
    halo.rotation_euler.x = math.pi / 2
    halo.parent = holder
    holder.location = (-11.45, 2.3, 1.08)
    holder.rotation_euler = (math.radians(-6), 0, math.pi / 2 + 0.3)   # face the aisle, turned towards the deck
    pond_lights(m, c)


def pond_lights(m, c):
    """Warm uplights hidden in the plants, washing the rocks and the falls (the pucks glow on the website too)."""
    puck = bpy.data.materials.get('UplightLens') or principled('UplightLens', (1.0, 0.8, 0.5, 1), 0.3, emission=(1.0, 0.75, 0.4, 1), strength=6.0)
    for i, (x, y, aim) in enumerate(((-11.15, 1.7, (-12.4, 2.0, 1.4)), (-11.0, 3.4, (-12.2, 3.9, 1.6)), (-11.0, 4.6, (-12.2, 4.1, 1.5)),
                                     (-11.2, 5.9, (-12.4, 5.8, 1.6)), (-10.9, 2.35, (-11.45, 2.3, 1.1)))):
        cylinder('UplightPuck', 0.045, 0.03, (x, y, 0.0), m['charcoal'], c, verts=16)
        cylinder('UplightLens', 0.032, 0.006, (x, y, 0.03), puck, c, verts=16)
        light = bpy.data.lights.new('PondUplight', 'SPOT')
        light.energy, light.color, light.spot_size, light.spot_blend, light.shadow_soft_size = 120, (1.0, 0.72, 0.42), math.radians(55), 0.6, 0.05
        lo = bpy.data.objects.new('PondUplight', light)
        lo.location = (x, y, 0.06)
        lo.rotation_euler = (Vector(aim) - Vector((x, y, 0.06))).to_track_quat('-Z', 'Y').to_euler()
        link(lo, c)


def restyle_mint(fname, new_name, grey_to=None, value=1.0):
    """Give a placed mint model its own look: its pale grey/white parts painted grey_to (keeping their shading),
    and the whole picture darkened by value. Done on a copy of its texture, so other uses keep theirs."""
    for o in kit.VARIANTS[f'mint_{fname}'][0].objects:
        for sl in o.material_slots:
            mt = sl.material
            if not mt or mt.name.startswith(new_name):
                continue
            mt = mt.copy()
            mt.name = new_name
            sl.material = mt
            for nd in mt.node_tree.nodes:
                if nd.type == 'TEX_IMAGE' and nd.image and nd.image.colorspace_settings.name == 'sRGB':
                    src = nd.image
                    w, h = src.size
                    a = np.empty(w * h * 4, dtype=np.float32)
                    src.pixels.foreach_get(a)
                    a = a.reshape(-1, 4)
                    rgb = a[:, :3]
                    if grey_to is not None:
                        mx, mn = rgb.max(1), rgb.min(1)
                        pale = (mx - mn < 0.12) & (mx > 0.45)
                        lum = rgb[pale].mean(1, keepdims=True) / 0.8
                        rgb[pale] = np.clip(lum * np.array(grey_to, dtype=np.float32), 0, 1)
                    rgb *= value
                    img = bpy.data.images.new(f'{new_name}_tex', w, h, alpha=True)
                    img.pixels.foreach_set(a.ravel())
                    img.pack()
                    nd.image = img
                    break


def mint_place(fname, loc, width, turn, c, height=None):
    """A mint model (loaded once) placed at a width, flat on the ground."""
    key = f'mint_{fname}'
    if key not in kit.VARIANTS:
        coll = collection(f'v_{key}', kit.LIB)
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'assets', 'mint', f'{fname}.glb'))
        new = [o for o in bpy.data.objects if o not in before]
        meshes = [o for o in new if o.type == 'MESH']
        for o in meshes:
            mw = o.matrix_world.copy()
            o.parent = None
            o.matrix_world = mw
        for o in new:
            if o.type != 'MESH':
                bpy.data.objects.remove(o)
        lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
        for o in meshes:
            a, b = kit.footprint(o)
            lo = Vector(map(min, lo, a))
            hi = Vector(map(max, hi, b))
        base = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
        for o in meshes:
            for uc in list(o.users_collection):
                uc.objects.unlink(o)
            coll.objects.link(o)
            o.location -= base
        coll['height'] = hi.z - lo.z
        coll['width'] = max(hi.x - lo.x, hi.y - lo.y)
        kit.VARIANTS[key] = [coll]
    return place(key, loc, c, width=None if height else width, height=height, rot=turn, variant=0)


def cameras():
    shots = {
        'street': ((0.0, -HL - 21.0, 1.7), (0, -HL, 4.6), 19),
        'entrance': ((0.0, -HL + 1.0, 1.62), (0, 3, 2.2), 18),
        'front_inside': ((0.0, -HL + 10.0, 1.7), (0, -HL, 5.0), 16),
        'doorway': ((2.5, -HL - 9.0, 1.2), (0, -HL, 1.8), 24),
        'left_wing': ((-9.0, -HL - 11.0, 1.3), (-16.0, -HL, 1.9), 26),
        'right_wing': ((8.0, -HL - 11.0, 1.3), (16.0, -HL, 1.9), 26),
        'plants': ((-1.0, -14.0, 1.62), (-8.0, -6.0, 1.2), 20),
        'pots': ((1.0, -14.0, 1.62), (8.0, -6.0, 1.2), 20),
        'seeds': ((-1.0, 5.0, 1.62), (-8.0, 11.0, 1.2), 20),
        'care': ((1.0, 5.0, 1.62), (8.0, 11.0, 1.2), 20),
        'seeds_close': ((-9.6, 6.6, 1.45), (-10.3, 8.4, 0.95), 30),   # the flower seed packets, close enough to read
        'care_close': ((4.3, 6.45, 1.4), (4.5, 8.3, 0.6), 24),         # potting mix & fertiliser packs
        'cacti_close': ((-4.4, -14.9, 1.6), (-4.5, -11.8, 1.15), 20),   # cacti & succulents table
        'hanging_close': ((-4.4, -11.2, 1.6), (-4.5, -7.9, 1.45), 20),   # hanging plants: the hung row and the back step
        'fruit_close': ((-4.4, -7.0, 1.55), (-4.5, -4.1, 0.75), 20),     # fruit plants in grow bags, from behind Hanging Plants
        'location_close': ((-4.4, -3.0, 1.6), (-4.5, -0.2, 1.15), 20),   # shop by location: sets and bouquets
        'lounge_right': ((4.2, -12.6, 1.6), (7.6, -17.0, 0.7), 22),         # the sofa corner right of the doors
        'lounge_left': ((-4.2, -12.6, 1.6), (-7.6, -17.0, 0.7), 22),
        'fountain_corner': ((2.4, 0.6, 1.7), (8.6, 3.6, 0.8), 20),          # the garden corner right of the green wall
        'roof_view': ((0.0, -13.5, 1.65), (0.0, 6.0, 5.6), 18),          # rattan lamps and hanging plants under the roof
        'roof_aisle': ((-3.8, -14.5, 1.65), (-3.0, 4.0, 3.2), 20),       # walking in: tables below, plants above
        'tools_close': ((4.3, 8.7, 1.55), (4.5, 11.0, 1.2), 22),       # garden tools: tools on steps, buckets, kits
        'tools_end': ((3.4, 8.9, 1.3), (3.0, 11.0, 0.45), 30),
        'pest_close': ((10.1, 11.2, 1.45), (10.3, 13.7, 0.95), 22),      # pest control: sprays, packs, traps
        'decor_close': ((4.3, 14.6, 1.5), (4.5, 16.4, 0.9), 18),
        'bulbs_close': ((-4.6, 14.55, 1.5), (-4.5, 16.4, 0.85), 20),     # flower bulbs: trays with photo cards
        'stand_wide': ((-7.2, -14.6, 1.65), (-11.6, -9.5, 1.0), 24),      # the left wall's plant stands, from the entrance
        'indoor_close': ((-9.2, -10.6, 1.6), (-12.2, -10.6, 1.0), 22),    # indoor plants on their wall stand
        'lowlight_close': ((-9.2, -2.0, 1.6), (-12.2, -2.0, 1.0), 22),    # low light plants on their wall stand
        'xl_close': ((-8.4, -6.7, 1.8), (-12.2, -6.7, 1.5), 20),         # XL plants on their wall stand
        'pond_front': ((-8.45, 3.5, 1.55), (-12.6, 3.6, 0.95), 17),       # water garden, standing at the deck
        'pond_walk': ((-7.4, -1.2, 1.65), (-11.6, 4.2, 0.85), 24),        # water garden, walking past Low Light Plants
        'pond_view': ((-7.3, 1.0, 1.7), (-11.6, 3.5, 0.95), 21),          # water garden like the reference picture
        'bulbs_low': ((-4.2, 15.15, 1.15), (-4.4, 16.3, 0.8), 30),       # flower bulbs: trays up close      # garden decor: pebbles, shade net, pool box
        'gazebo_close': ((10.0, 4.9, 1.6), (10.3, 8.3, 1.25), 24),      # the gazebo: swings and hammock
        'bbq_close': ((10.1, 9.5, 1.5), (10.3, 11.0, 0.55), 20),        # barbecue grills
        'pest_low': ((10.4, 11.9, 0.95), (10.3, 13.8, 0.75), 30),        # pest control: front row up close         # garden tools: the lawn mower at the table end
        'water_close': ((4.3, 11.55, 1.5), (4.5, 13.7, 0.85), 24),     # watering tools, close enough to read the tags
        'water_low': ((4.6, 11.9, 0.45), (4.5, 13.8, 0.3), 24),        # its lower shelf: big sprayers, hoses, reel
    }
    cams = {}
    for name, (loc, target, lens) in shots.items():
        cam = bpy.data.cameras.new(name)
        cam.lens = lens
        o = bpy.data.objects.new(f'Cam_{name}', cam)
        o.location = loc
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        bpy.context.scene.collection.objects.link(o)
        cams[name] = o
    return cams


def main():
    kit.reset()
    m = make_mats()
    kit.FLORETS = bpy.data.textures.new('Florets', 'VORONOI')
    kit.load_library(['potted_plant_01', 'potted_plant_02', 'potted_plant_04', 'calathea_orbifolia_01', 'anthurium_botany_01', 'fern_02',
                      'periwinkle_plant', 'hanging_industrial_lamp', 'watering_can_metal_01', 'wooden_crate_01', 'planter_pot_clay',
                      'island_tree_02', 'tree_small_02', 'shrub_02', 'mid_century_lounge_chair', 'wicker_basket_01', 'wicker_basket_02',
                      'cheiridopsis_succulent', 'crystalline_iceplant', 'othonna_cerarioides', 'planter_box_01', 'planter_box_02',
                      'pine_sapling_small', 'grass_medium_02'] + POND_ROCKS)
    kit.make_pots(m)
    kit.make_florets()
    make_props(m)
    kit.world_and_sun()
    golden_hour()
    building(m)
    shopfront(m)
    facade(m)
    left_wing(m)
    right_wing(m)
    frame_trees(m)
    street(m)
    tables = layout_tables(m)
    tables += plaza(m)
    back_wall(m)
    lamps_and_greenery(m)
    trees_outside()
    water_garden(m)
    state = random.getstate()
    lounge(m)
    random.setstate(state)
    cams = cameras()
    os.makedirs(os.path.join(ROOT, 'export'), exist_ok=True)
    layout = {'building': {'halfWidth': HW, 'halfLength': HL, 'door': DOOR_W, 'wingWidth': WING_W, 'wingDepth': WING_D}, 'tables': tables,
              'table': {'w': TABLE_W, 'd': TABLE_D}, 'plaza': [0, PLAZA_Y], 'street': STREET_Y,
              'trees': [[x, y] for x, y, _ in FRAME_TREES], 'seating': [list(r) for r in SEATING],
              'steps': {'landing': LANDING, 'run': STEP_RUN, 'count': STEPS, 'drop': DROP, 'half': STEP_HALF}}
    json.dump(layout, open(os.path.join(ROOT, 'export', 'store_layout.json'), 'w'), indent=1)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'export', 'store.blend'))
    print('STORE tables', len(tables))
    os.makedirs(os.path.join(ROOT, 'renders'), exist_ok=True)
    for name, cam in cams.items():
        if SHOT != 'all' and name not in SHOT.split(','):
            continue
        bpy.context.scene.camera = cam
        bpy.context.scene.render.filepath = os.path.join(ROOT, 'renders', f'store_{name}{"_quick" if QUICK else ""}.png')
        bpy.ops.render.render(write_still=True)
        print('RENDERED', bpy.context.scene.render.filepath)


main()
