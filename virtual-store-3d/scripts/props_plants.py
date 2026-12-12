"""
Plants as themselves, from free CC0 mint.gg potted-plant models (mint.gg/free-3d-models, no attribution needed).
Each product is matched to the closest model by name, sized to the product (XL, Bambino, Large), given the
EcoTrivia mark on its pot, a moss pole when it is sold with one, golden leaves for the golden varieties.
Models that come without a pot (lemongrass, the Norfolk pine for the Indian Christmas tree) are planted in a
white EcoTrivia pot.

    parts, marks, info = build('Monstera Deliciosa Plant')
    info = {'height': ..., 'soil': ..., 'pot_r': ...}
"""
import math
import os
import re

import bmesh
import bpy
import numpy as np
import random

from mathutils import Matrix

from props_watering import MINT, MINT_DIR, Kit, _template, mat, mint

# model -> (file, height of the whole plant in m, pot height as a fraction of it, light pot?)  light pot = dark mark
MODELS = {
    'monstera': ('potted-monstera-plant', 0.8, 0.3, True),
    'fiddle': ('fiddle-leaf-fig-in-pot', 1.4, 0.15, False),
    'moneytree': ('potted-money-tree', 0.95, 0.16, False),
    'areca': ('potted-areca-palm', 1.35, 0.2, False),
    'parlor': ('potted-parlor-palm', 1.15, 0.25, False),
    'paradise': ('potted-bird-of-paradise-plant', 1.3, 0.2, False),
    'croton': ('potted-croton-plant', 0.55, 0.26, True),
    'dieffenbachia': ('potted-dieffenbachia', 0.55, 0.2, False),
    'yucca': ('potted-yucca-plant', 1.2, 0.25, False),
    'evergreen': ('potted-chinese-evergreen', 0.5, 0.25, False),
    'bamboo': ('potted-lucky-bamboo', 0.45, 0.35, True),
    'anthurium': ('potted-red-anthurium', 0.45, 0.22, True),
    'birdsnest': ('potted-birds-nest-fern', 0.4, 0.32, True),
    'philodendron': ('potted-philodendron-plant', 0.42, 0.22, True),
    'bonsai': ('ficus-bonsai-tree', 0.42, 0.12, False),
    'kalanchoe': ('potted-kalanchoe', 0.3, 0.32, False),
    'pilea': ('potted-pilea-plant', 0.3, 0.36, True),
    'calathea': ('potted-calathea-plant', 0.36, 0.22, True),
    'aralia': ('potted-maidenhair-fern', 0.5, 0.3, False),
    'elephant': ('potted-elephant-ear-plant', 0.85, 0.25, True),
    'dracaena': ('potted-dracaena-plant', 0.9, 0.2, False),
    'peacelily': ('potted-peace-lily', 0.5, 0.3, True),
    'zz': ('potted-zz-plant', 0.5, 0.27, True),
    'snake': ('potted-snake-plant', 0.55, 0.3, False),
    'rubber': ('potted-rubber-plant', 0.75, 0.25, True),
    'spider': ('spider-plant-in-pot', 0.32, 0.45, True),
    'ficus': ('potted-ficus-tree', 1.0, 0.25, True),         # braided-trunk ficus
    'haworthia': ('potted-haworthia-succulent', 0.2, 0.45, True),
    'zebra': ('potted-zebra-haworthia', 0.19, 0.55, True),
    'barrel': ('potted-barrel-cactus', 0.3, 0.42, False),
    'jade': ('potted-jade-plant', 0.32, 0.35, False),
    'hoya': ('potted-hoya-plant', 0.55, 0.0, True),            # hangs: its pot is high up, under the hanger
    'lemongrass': ('lemongrass-plant', 0.5, 0.0, True),       # no pot: planted in ours
    'norfolk': ('norfolk-island-pine-tree', 1.2, 0.0, True),   # no pot: planted in ours
    'trail': ('hanging-basket-plant', 0.36, 0.0, True),        # heart-leaf vines; its basket is cut away, ours goes on
    'pearls': ('string-of-pearls-plant', 0.75, 0.0, True),     # small round leaves trailing from a corded white pot
}
# Hanging Plants (build(..., hanging=True) only, so plants of the same name elsewhere keep their look):
# small-leaved creepers are the corded string-of-pearls pot, the spider plant hangs its own pot, the rest are
# trailing heart-leaf vines in a white EcoTrivia hanging pot.
HANG_RULES = [('turtle vine', 'pearls'), ('creeper', 'pearls'), ('spider', 'spider')]
# Leaf colour of the vines by name (first match wins; golden ones use GOLD)
HANG_TINTS = [('variegated', (0.62, 0.75, 0.42)), ('n joy', (0.72, 0.82, 0.55)), ('marble', (0.76, 0.8, 0.62)),
              ('brasil', (0.5, 0.72, 0.2)), ('broken heart', (0.58, 0.74, 0.42)), ('micans', (0.3, 0.34, 0.16)),
              ('ivy', (0.17, 0.3, 0.12)), ('wandering jew', (0.52, 0.3, 0.6)), ('turtle vine', (0.3, 0.6, 0.2)),
              ('creeper', (0.2, 0.42, 0.12))]
# Where the cut-away basket sat in hanging-basket-plant, as fractions of its height: its bottom and rim, and the
# rim's and bottom's radius. Our pot takes its place.
BASKET = (0.54, 0.82, 0.355, 0.2)
# words in the product name -> model (first match wins)
RULES = [('hoya', 'hoya'), ('trailing jade', 'hoya'), ('zebra', 'zebra'), ('fasciata', 'zebra'), ('limifolia', 'zebra'),
         ('haworthia', 'haworthia'), ('earth star', 'haworthia'), ('cactus', 'barrel'), ('jade', 'jade'), ('bonsai', 'bonsai'), ('lyrata', 'fiddle'), ('ficus', 'ficus'), ('china doll', 'ficus'), ('thuja', 'norfolk'),
         ('draceana', 'dracaena'), ('peace lily', 'peacelily'), ('zz', 'zz'), ('zamia', 'zz'), ('sansevieria', 'snake'), ('snake plant', 'snake'),
         ('rubber', 'rubber'), ('spider', 'spider'), ('chlorophytum', 'spider'), ('calathea', 'calathea'),
         ('peacock', 'calathea'), ('dracena', 'dracaena'), ('congo', 'dieffenbachia'), ('melinonii', 'dieffenbachia'),
         ('ring of fire', 'dieffenbachia'), ('kalanchoe', 'kalanchoe'), ('selloum', 'elephant'), ('money tree', 'moneytree'), ('anthurium', 'anthurium'),
         ('croton', 'croton'), ('dieffenbachia', 'dieffenbachia'), ('yucca', 'yucca'), ('aglaonema', 'evergreen'),
         ('birkin', 'evergreen'), ('pandanus', 'dracaena'), ('lemon grass', 'lemongrass'), ('lemongrass', 'lemongrass'),
         ('peperomia', 'pilea'), ('fern', 'birdsnest'), ('aralia', 'aralia'), ('christmas tree', 'norfolk'),
         ('bird of paradise', 'paradise'), ('fiddle', 'fiddle'), ('bamboo palm', 'parlor'), ('bamboo', 'bamboo'),
         ('fittonia', 'calathea'), ('syngonium pink', 'calathea'), ('monstera', 'monstera'), ('areca', 'areca'),
         ('bonsai', 'bonsai'), ('palm', 'parlor'), ('snake', 'dracaena')]
GOLD = (0.62, 0.68, 0.2)   # golden pothos: yellow-green, not pure yellow
# Fruit Plants (build(..., fruit=True)): young fruit trees in a black EcoTrivia grow bag; a combo is two or three
# bags side by side. Words in the name -> kind, in the order they appear ("Sapota Plant (Chiku)" is one chiku).
FRUIT_WORDS = [('pomegranate', 'pomegranate'), ('lemon', 'lemon'), ('guava', 'guava'), ('chiku', 'chiku'),
               ('sapota', 'chiku'), ('mango', 'mango')]
# kind -> (mint file, its pot as a fraction of its height (cut away; 0 = no pot), fruit to add (None = its own
# fruit shows)). No guava or chiku models: the apricot tree (almost no fruit of its own) stands in, hung with our
# pale green guavas / brown sapotas.
FRUIT_MODELS = {'mango': ('mango-tree', 0.0, None), 'pomegranate': ('pomegranate-tree', 0.0, None),
                'lemon': ('potted-dwarf-lemon-tree', 0.295, None),
                'guava': ('apricot-fruit-tree', 0.0, (0.42, 0.6, 0.16)), 'chiku': ('apricot-fruit-tree', 0.0, (0.46, 0.3, 0.17))}
FRUIT_H, FRUIT_W = 0.78, 0.52     # tree above the soil, and its spread as a fraction of the stock model's (saplings are slim)
BAG_R, BAG_H = 0.095, 0.24        # grow bag


def model_of(name, hanging=False):
    n = name.lower()
    if hanging:
        return next((m for k, m in HANG_RULES if k in n), 'trail')
    if ('aglaonema' in n or 'birkin' in n) and not any(w in n for w in ('red', 'pink', 'lipstick', 'valentine')):
        return 'dieffenbachia'   # the mint aglaonema is pink; green / silver ones look like the dieffenbachia
    return next((m for k, m in RULES if k in n), 'philodendron')   # money plants, philodendrons, syngonium...


def size_of(name, model, xl=False):
    n = name.lower()
    if xl and not re.search(r'\bxl\b', n):
        n += ' xl'   # everything in the XL range is XL, named so or not
    h = MODELS[model][1]
    if re.search(r'\bxl\b', n):
        h *= 0.95 if 'bambino' in n else 1.4   # an XL bambino is still a compact fiddle
    elif 'large' in n:
        h *= 1.25
    elif 'bambino' in n:
        h *= 0.45
    elif 'hahnii' in n:
        h *= 0.5          # the dwarf snake plant
    elif 'mini' in n.split():
        h *= 0.7
    elif 'moss stick' in n:
        h *= 1.55
    elif '3 sticks' in n:
        h *= 0.85
    return h


def fruit_kinds(name):
    n = name.lower()
    found = sorted((n.find(w), k) for w, k in FRUIT_WORDS if w in n)
    out = []
    for _, k in found:
        if k not in out:
            out.append(k)
    return out


def has(name, hanging=False, fruit=False):
    if fruit:
        return bool(fruit_kinds(name)) and all(os.path.exists(os.path.join(MINT_DIR, FRUIT_MODELS[k][0] + '.glb')) for k in fruit_kinds(name))
    return os.path.exists(os.path.join(MINT_DIR, MODELS[model_of(name, hanging)][0] + '.glb'))


def _strip_basket(key):
    """Cut the woven basket out of the hanging-basket-plant template, once: every face whose texture is not
    green, in the basket's height band. The trailing vines (green) stay."""
    meshes = _template(key)
    if any(o.get('stripped') for o in meshes):
        return
    lo_f, hi_f = BASKET[0] - 0.04, BASKET[1] + 0.03
    for o in meshes:
        img = next(nd.image for sl in o.material_slots for nd in sl.material.node_tree.nodes
                   if nd.type == 'TEX_IMAGE' and nd.image and nd.image.colorspace_settings.name == 'sRGB')
        w, h = img.size
        px = np.empty(w * h * 4, np.float32)
        img.pixels.foreach_get(px)
        px = px.reshape(h, w, 4)
        me = o.data
        uv = me.uv_layers.active.data
        top = max(v.co.z for v in me.vertices)
        bm = bmesh.new()
        bm.from_mesh(me)
        bm.faces.ensure_lookup_table()
        cut = []
        for p in me.polygons:
            if not lo_f <= p.center.z / top <= hi_f:
                continue
            u = sum(uv[i].uv.x for i in p.loop_indices) / p.loop_total
            v = sum(uv[i].uv.y for i in p.loop_indices) / p.loop_total
            r, g, b = px[int(v * h) % h, int(u * w) % w, :3]
            if not (g > r * 1.05 and g > b):
                cut.append(bm.faces[p.index])
        bmesh.ops.delete(bm, geom=cut, context='FACES')
        bm.to_mesh(me)
        bm.free()
        o['stripped'] = True


def hang_pot(k, h):
    """A white plastic EcoTrivia hanging pot where the basket was, three white hanger wires up to a hook.
    Returns (pot bottom z, top of the hook z)."""
    zb, zr = BASKET[0] * h, BASKET[1] * h
    R, rb = BASKET[2] * h * 1.02, BASKET[3] * h * 1.25
    ph = zr - zb
    white = mat('HangPotWhite', (0.88, 0.88, 0.86), 0.3)
    k.lathe([(0, zb), (rb * 0.9, zb), (rb, zb + 0.01), (R, zr), (R + 0.008, zr), (R + 0.008, zr + 0.012),
             (R * 0.96, zr + 0.012), (R * 0.9, zb + ph * 0.4), (0, zb + ph * 0.4)], white, steps=32)
    k.lathe([(0, zb - 0.012), (rb * 1.08, zb - 0.012), (rb * 1.1, zb + 0.012), (rb * 0.9, zb + 0.012)], white, steps=32)  # saucer
    zh = zr + 0.27
    for a in (90, 210, 330):   # none across the front, where the mark is
        t = math.radians(a)
        k.rod((R * math.cos(t), R * math.sin(t), zr + 0.01), (0, 0, zh), 0.0025, white, verts=6)
    k.ring(0.018, 0.004, (0, 0, zh + 0.016), white)
    k.mark_round(lambda z: rb + (R - rb) * (z - zb) / ph, zb + ph * 0.5, min(0.08, R * 0.75), white)
    return zb - 0.012, zh + 0.034


def _fit(parts, scale, lift):
    """Give each copy its own mesh at this size (the shared template stays at its stock size)."""
    if abs(scale - 1) < 1e-3 and lift == 0:
        return
    for o in parts:
        o.data = o.data.copy()
        o.data.transform(Matrix.Translation((0, 0, lift)) @ Matrix.Scale(scale, 4))


def our_pot(k, r, h):
    """A white glazed EcoTrivia pot with dark soil, for models that come bare."""
    white = mat('PlantPotWhite', (0.86, 0.86, 0.84), 0.25)
    soil = mat('PlantSoil', (0.07, 0.05, 0.035), 0.95)
    prof = [(0, 0), (r * 0.78, 0), (r * 0.8, 0.01), (r, h), (r * 0.93, h), (r * 0.9, h * 0.6), (0, h * 0.6)]
    k.lathe(prof, white, steps=32)
    k.lathe([(0, h * 0.86), (r * 0.94, h * 0.86), (r * 0.94, h * 0.88), (0, h * 0.88)], soil, steps=32)
    k.mark_round(lambda z: r * 0.8 + (r - r * 0.8) * z / h, h * 0.5, r * 1.1, white)


def grow_bag(k, x, y):
    """A black grow bag, soft-sided and rolled at the top, dark soil inside."""
    bag = mat('GrowBag', (0.03, 0.03, 0.03), 0.85)
    soil = mat('PlantSoil', (0.07, 0.05, 0.035), 0.95)
    r, h = BAG_R, BAG_H
    k.lathe([(0, 0), (r * 0.9, 0), (r, 0.03), (r * 1.04, h * 0.5), (r, h * 0.9), (r * 1.05, h * 0.94), (r * 1.05, h),
             (r * 0.95, h), (r * 0.93, h * 0.6), (0, h * 0.6)], bag, loc=(x, y, 0), steps=24)
    k.lathe([(0, h * 0.86), (r * 0.94, h * 0.86), (r * 0.94, h * 0.88), (0, h * 0.88)], soil, loc=(x, y, 0), steps=24)


def _fruit_tree(k, kind, x, y, turn):
    """One young tree of this kind planted in a bag at (x, y): stock pot cut off, sized to a sapling."""
    fname, potfrac, fruit = FRUIT_MODELS[kind]
    key = f'fruit_{fname}'
    if key not in MINT:
        MINT[key] = (fname, 'height', 1.0, 0, False)
    n0 = len(k.parts)
    mint(k, key, kind)
    tree = k.parts[n0:]
    stock = 1.0 / (1 - potfrac)                 # whole model height that gives FRUIT_H above the cut
    lift = BAG_H * 0.87 - potfrac * FRUIT_H * stock
    m = (Matrix.Translation((x, y, lift)) @ Matrix.Rotation(turn, 4, 'Z') @
         Matrix.Diagonal((FRUIT_H * stock * FRUIT_W, FRUIT_H * stock * FRUIT_W, FRUIT_H * stock, 1)))
    for o in tree:
        if potfrac:
            _below(o, potfrac + 0.005)          # the template is 1 m tall: cut at its pot rim
        o.data = o.data.copy() if o.data.users > 1 else o.data
        o.data.transform(m)
    if fruit:
        _add_fruit(k, tree, kind, x, y, fruit)
    grow_bag(k, x, y)


def _add_fruit(k, tree, kind, x, y, rgb):
    """A dozen round fruits on the outside of the canopy (picked from its outermost points, mid to upper)."""
    soil = BAG_H * 0.87
    vs = [v.co.copy() for o in tree for v in o.data.vertices if soil + FRUIT_H * 0.3 < v.co.z < soil + FRUIT_H * 0.85]
    if not vs:
        return
    rad = lambda v: math.hypot(v.x - x, v.y - y)
    far = max(rad(v) for v in vs)
    outer = [v for v in vs if rad(v) > far * 0.72]
    rnd = random.Random(f'{kind}{x:.2f}{y:.2f}')
    fm = mat(f'Fruit_{kind}', rgb, 0.45)
    for v in rnd.sample(outer, min(12, len(outer))):
        d = math.atan2(v.y - y, v.x - x)
        k.ball(0.022 if kind == 'chiku' else 0.026, (v.x + math.cos(d) * 0.012, v.y + math.sin(d) * 0.012, v.z - 0.01), fm)


def _fruit(name):
    kinds = fruit_kinds(name)
    k = Kit()
    spots = {1: [(0, 0)], 2: [(-0.115, 0), (0.115, 0)], 3: [(-0.125, -0.06), (0.125, -0.06), (0, 0.11)]}[len(kinds[:3])]
    for i, (kind, (x, y)) in enumerate(zip(kinds, spots)):
        _fruit_tree(k, kind, x, y, 0.9 * i)
    fx = min(spots, key=lambda p: (p[1], abs(p[0])))[0]   # the mark goes on the front bag
    k.mark_round(lambda z: BAG_R * 1.02, BAG_H * 0.45, 0.1, mat('GrowBag', (0.03, 0.03, 0.03), 0.85), x0=fx)
    return k.parts, k.marks, {'height': BAG_H * 0.87 + FRUIT_H, 'soil': BAG_H * 0.87, 'pot_r': BAG_R, 'base': 0.0,
                              'model': 'fruit', 'count': len(kinds)}


def pair_of(name):
    """The two plants in a set or bouquet, as names build() understands, or None for a single plant."""
    n = name.lower()
    if 'air purifying' in n:   # its listing: an areca palm and a Sansevieria Futura Superba
        return 'Areca Palm', 'Sansevieria Futura Superba Snake Plant'
    mini = ' Mini' if 'mini' in n.split() else ''
    if ' and ' in n and ('bouquet' in n or 'set of' in n):
        a, b = re.split(r'\s+and\s+', name, maxsplit=1, flags=re.I)
        b = re.sub(r'\b(mini\s+)?plant\s+bouquet\b', '', b, flags=re.I).strip()
        known = lambda t: any(k in t.lower() for k, _ in RULES)
        if not known(b) and known(a):   # "Aralia Golden ... and Variegated White": the second is an aralia too
            b = f'{a.split()[0]} {b}'
        return a + mini, b + mini
    if 'set of 2' in n:
        base = re.sub(r'\s*-?\s*set of 2', '', name, flags=re.I).strip()
        return base, base
    return None


def _pair(name, xl):
    """Two plants side by side as one product; the EcoTrivia mark on the left one's pot."""
    a, b = pair_of(name)
    built = [build(a, xl), build(b, xl)]
    bpy.context.view_layer.update()
    pot_w = []   # each pot's half-width, measured below its soil line: pots nearly touch, leaves may overlap
    for parts, _, info in built:
        xs = [abs((o.matrix_world @ v.co).x) for o in parts if o.type == 'MESH' for v in o.data.vertices
              if (o.matrix_world @ v.co).z < info['soil'] * 0.9]
        pot_w.append(max(xs) if xs else 0.12)
    shifts = [-pot_w[0] - 0.01, pot_w[1] + 0.01]
    parts_all, marks = [], []
    for (parts, mk, info), dx in zip(built, shifts):
        for o in parts:
            o.matrix_world = Matrix.Translation((dx, 0, 0)) @ o.matrix_world
        parts_all += parts
    for mkk in built[0][1]:
        mkk = dict(mkk)
        if 'ray' in mkk:
            mkk['ray'] = (0.3, mkk['ray'][1])
        else:
            f, (cx, cz) = mkk['front'], mkk['centre']
            mkk['front'] = lambda x, z, f=f, dx=shifts[0]: f(x - dx, z)
            mkk['centre'] = (cx + shifts[0], cz)
        marks.append(mkk)
    info = dict(built[0][2], height=max(i['height'] for _, _, i in built), pair=True)
    return parts_all, marks, info


def build(name, xl=False, hanging=False, seated=False, fruit=False, pair=False):
    if fruit:
        return _fruit(name)
    if pair and pair_of(name):
        return _pair(name, xl)
    model = model_of(name, hanging)
    fname, base_h, potfrac, light = MODELS[model]
    n = name.lower()
    key = f'pl_{model}'
    if key not in MINT:
        MINT[key] = (fname, 'height', base_h, 0, False)
    h = size_of(name, model, xl)
    k = Kit()
    tint, pick = None, 'green'
    if model == 'kalanchoe' and 'yellow' in n:
        tint, pick = (0.98, 0.8, 0.12), 'red'
    elif 'golden' in n or 'gold' in n.split():
        tint = GOLD
    elif model == 'zz' and 'black' in n and 'green' not in n:
        tint = (0.16, 0.24, 0.14)     # ZZ Raven: near-black leaves
    elif 'earth star' in n:
        tint = (0.9, 0.42, 0.52)      # pink earth star: a pink spiky rosette
    elif 'black cardinal' in n:
        tint = (0.2, 0.1, 0.09)       # dark burgundy-black leaves
    elif model == 'evergreen' and ('red' in n or 'pink' in n):
        tint = (0.86, 0.42, 0.48)     # red / pink aglaonema
    if hanging:
        tint = next((t for w, t in HANG_TINTS if w in n), tint)
        if model == 'trail':
            _strip_basket(key)
    mint(k, key, name, tint, pick)
    if hanging:
        return _hanging(k, model, h, light, seated)
    if model == 'hoya':   # a hanging pot: no soil line on a table; the mark goes on the pot up under the hanger
        _fit(k.parts, h / base_h, 0)
        k.mark_ray(0.5, 0.6, 0.06, light)
        return k.parts, k.marks, {'height': h, 'soil': h * 0.55, 'pot_r': None, 'hangs': True}
    if potfrac == 0:  # bare model: plant it in our pot
        pr, ph = (0.11, 0.2) if model == 'norfolk' else (0.085, 0.15)
        _fit(k.parts, h / base_h, ph * 0.86)
        our_pot(k, pr, ph)
        info = {'height': h + ph * 0.86, 'soil': ph * 0.87, 'pot_r': pr}
    else:
        _fit(k.parts, h / base_h, 0)
        soil = h * potfrac
        info = {'height': h, 'soil': soil, 'pot_r': None}
        k.mark_ray(0.5, potfrac * 0.45, min(0.12, max(0.05, soil * 0.5)), light)
    if 'moss stick' in n:  # sold climbing a moss pole
        moss = mat('MossPole', (0.25, 0.18, 0.1), 0.95)
        k.rod((0, 0.01, info['soil'] - 0.02), (0, 0.01, info['height'] * 0.92), 0.022, moss, verts=10)
    return k.parts, k.marks, info


def _below(o, z):
    """Remove the faces lying wholly below height z from a copy's own mesh."""
    if o.data.users > 1:
        o.data = o.data.copy()
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if max(v.co.z for v in f.verts) < z], context='FACES')
    bm.to_mesh(o.data)
    bm.free()


def _hanging(k, model, h, light, seated=False):
    """A Hanging Plants product. info: height = top of its hook, base = bottom of its pot (where it sits when
    stood on a shelf instead of hung). seated: it sits on the table's back step, so the vines below its pot
    are trimmed (they would run into the step)."""
    _fit(k.parts, h / MODELS[model][1], 0)
    if model == 'trail':
        vines = list(k.parts)
        if seated:
            for o in vines:
                _below(o, BASKET[0] * h + 0.01)
        # A second, turned copy of the vines (same mesh): a full head of leaves instead of a sparse ring
        turn = Matrix.Rotation(math.radians(52), 4, 'Z') @ Matrix.Scale(0.93, 4)
        for o in vines:
            d = o.copy()
            d.matrix_world = turn @ o.matrix_world
            bpy.context.scene.collection.objects.link(d)
            k.parts.append(d)
        base, top = hang_pot(k, h)
    elif model == 'pearls':   # comes with its own white pot and cords up to a wooden ring
        k.mark_ray(0.5, 0.5, 0.05, light)
        base, top = h * 0.5, h
    else:                     # spider plant: its own pot, given hanger wires and a hook
        potfrac = MODELS[model][2]
        white = mat('HangPotWhite', (0.88, 0.88, 0.86), 0.3)
        zr, r = h * potfrac, h * 0.34
        zh = zr + 0.3
        for a in (90, 210, 330):
            t = math.radians(a)
            k.rod((r * math.cos(t), r * math.sin(t), zr), (0, 0, zh), 0.0025, white, verts=6)
        k.ring(0.018, 0.004, (0, 0, zh + 0.016), white)
        k.mark_ray(0.5, potfrac * 0.45, 0.06, light)
        base, top = 0.0, zh + 0.034
    return k.parts, k.marks, {'height': top, 'soil': base, 'pot_r': None, 'hangs': True, 'base': base, 'model': model}
