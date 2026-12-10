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

import bpy
from mathutils import Matrix

from props_watering import MINT, MINT_DIR, Kit, mat, mint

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
}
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


def model_of(name):
    n = name.lower()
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


def has(name):
    return os.path.exists(os.path.join(MINT_DIR, MODELS[model_of(name)][0] + '.glb'))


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


def build(name, xl=False):
    model = model_of(name)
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
    mint(k, key, name, tint, pick)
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
