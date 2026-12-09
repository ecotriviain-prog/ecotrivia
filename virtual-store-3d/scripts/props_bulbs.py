"""
Flower bulbs sold loose, the way garden centres do it: a shallow wooden tray per variety heaped with its bulbs,
and an EcoTrivia photo card on a stake at the back of the tray naming it. Bulbs are modelled by kind (make_labels
bulb_form): flat gladiolus corms, scaly lily bulbs, big papery amaryllis bulbs, pointed daffodil bulbs, small iris
bulbs, ranunculus claws, canna rhizomes, calla tubers, bare-root crowns (hosta, daylily, foxtail).

    parts = build('corm', 'Apollo Gladiolus Bulbs', label_mat, uv)
"""
import math
import random

import bmesh
import bpy

from props_watering import Kit, mat as _mat


def mat(name, rgb, rough=0.5, metal=0.0):
    """Colours here are written as they look (sRGB); materials want them linear."""
    return _mat(f'Bulbs_{name}', tuple(c ** 2.2 for c in rgb), rough, metal)

# kind -> how many in the tray, bulb radius and height (m), neck (how much it narrows to the top), skin colours
KINDS = {
    'corm': (18, 0.022, 0.022, 0.25, [(0.55, 0.4, 0.24), (0.62, 0.47, 0.3), (0.48, 0.34, 0.2)]),
    'big': (6, 0.036, 0.072, 0.55, [(0.62, 0.45, 0.28), (0.7, 0.55, 0.36), (0.55, 0.38, 0.22)]),
    'pointed': (11, 0.027, 0.06, 0.65, [(0.6, 0.42, 0.22), (0.68, 0.5, 0.28), (0.5, 0.33, 0.17)]),
    'small': (24, 0.015, 0.035, 0.6, [(0.5, 0.36, 0.22), (0.58, 0.44, 0.28), (0.44, 0.3, 0.18)]),
    'scaly': (9, 0.03, 0.045, 0.3, [(0.9, 0.82, 0.7), (0.88, 0.72, 0.62), (0.82, 0.7, 0.55)]),
    'tuber': (11, 0.028, 0.028, 0.2, [(0.42, 0.3, 0.2), (0.5, 0.37, 0.24), (0.36, 0.25, 0.16)]),
    'claw': (22, 0.006, 0.03, 0.0, [(0.3, 0.22, 0.14), (0.36, 0.26, 0.17), (0.25, 0.18, 0.11)]),
    'rhizome': (8, 0.018, 0.07, 0.0, [(0.62, 0.42, 0.34), (0.55, 0.36, 0.28), (0.7, 0.5, 0.4)]),
    'roots': (7, 0.004, 0.055, 0.0, [(0.62, 0.5, 0.34), (0.55, 0.43, 0.28), (0.68, 0.56, 0.4)]),
}
TRAY = (0.22, 0.2, 0.06)


def _blob(bm, centre, r, h, neck, rot, scaly, rnd, lying=False):
    """One bulb: a sphere pulled into a bulb's profile (wide base, narrowing to a neck), a little uneven."""
    res = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    vs = res['verts']
    wob = [rnd.uniform(0, math.tau) for _ in range(3)]
    for v in vs:
        x, y, z = v.co
        t = (z + 1) / 2
        phi = math.atan2(y, x)
        rad = r * math.sqrt(max(4 * t * (1 - t), 0.0)) * (1 - neck * t ** 1.5)
        rad *= 1 + 0.07 * math.sin(3 * phi + wob[0]) * math.sin(2 * t * math.pi + wob[1])
        if scaly:
            rad *= 1 + 0.1 * abs(math.sin(4 * phi + 2 * t)) * (0.3 + t)
        px, py, pz = rad * math.cos(phi), rad * math.sin(phi), h * t
        if lying:  # along x, resting on its side
            px, pz = pz - h / 2, px + r
        c, s = math.cos(rot), math.sin(rot)
        v.co = (centre[0] + px * c - py * s, centre[1] + px * s + py * c, centre[2] + pz)
    return vs


def heap(k, kind, seed):
    """The tray's bulbs, piled up towards the middle, as one mesh with a few skin shades."""
    count, r, h, neck, cols = KINDS[kind]
    rnd = random.Random(seed)
    bm = bmesh.new()
    me = bpy.data.meshes.new(f'Bulbs_{kind}')
    mats = [mat(f'Bulb_{kind}_{i}', c, 0.75 if kind != 'scaly' else 0.55) for i, c in enumerate(cols)]
    for m in mats:
        me.materials.append(m)
    W, D = TRAY[0] - 0.03, TRAY[1] - 0.05
    for i in range(count):
        x, y = rnd.uniform(-W / 2 + r, W / 2 - r), rnd.uniform(-D / 2 + r, D / 2 - r) - 0.01
        mound = 0.03 * (1 - abs(x) / (W / 2)) * (1 - abs(y + 0.01) / (D / 2)) * rnd.uniform(0.3, 1.0)
        z = 0.012 + mound
        rot = rnd.uniform(0, math.tau)
        mi = rnd.randrange(len(mats))
        first = len(bm.faces)
        if kind == 'claw':  # ranunculus: a small claw of five fingers
            vs = []
            for f in range(5):
                a = rot + f * math.tau / 5
                vs += _blob(bm, (x + 0.012 * math.cos(a), y + 0.012 * math.sin(a), z), r, 0.028, 0.0, a, False, rnd, lying=True)
        elif kind == 'roots':  # bare-root crown: a knob with roots splayed out
            vs = _blob(bm, (x, y, z), 0.018, 0.03, 0.4, rot, False, rnd)
            for f in range(8):
                a = rot + f * math.tau / 8 + rnd.uniform(-0.2, 0.2)
                vs += _blob(bm, (x + 0.025 * math.cos(a), y + 0.025 * math.sin(a), z - 0.002), r, h * rnd.uniform(0.7, 1.0), 0.0, a, False,
                            rnd, lying=True)
        elif kind == 'rhizome':
            vs = _blob(bm, (x, y, z), r, h * rnd.uniform(0.8, 1.1), 0.0, rot, False, rnd, lying=True)
            vs += _blob(bm, (x, y, z + r * 1.2), 0.008, 0.025, 0.8, rot, False, rnd)   # a pink bud
        else:
            vs = _blob(bm, (x, y, z), r * rnd.uniform(0.85, 1.15), h * rnd.uniform(0.85, 1.15), neck, rot, kind == 'scaly', rnd)
        bm.faces.ensure_lookup_table()
        for fi in range(first, len(bm.faces)):   # this bulb's faces
            bm.faces[fi].material_index = mi
            bm.faces[fi].smooth = True
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(f'Bulbs_{kind}', me)
    bpy.context.scene.collection.objects.link(o)
    k.add(o)


def tray(k):
    """A shallow pine tray, lined with kraft paper."""
    pine = mat('TrayPine', (0.42, 0.27, 0.16), 0.6)   # stained dark, so the bulbs stand out
    kraft = mat('TrayKraft', (0.3, 0.22, 0.15), 0.9)
    W, D, H = TRAY
    t = 0.01
    k.box((W, D, 0.008), (0, 0, 0.004), pine, bevel=0.001)
    k.box((W - 2 * t, D - 2 * t, 0.002), (0, 0, 0.009), kraft, bevel=0)
    for sy in (-1, 1):
        k.box((W, t, H if sy > 0 else H * 0.7), (0, sy * (D - t) / 2, (H if sy > 0 else H * 0.7) / 2), pine, bevel=0.001)
    for sx in (-1, 1):
        k.box((t, D, H), (sx * (W - t) / 2, 0, H / 2), pine, bevel=0.001)


def card(k, label_mat, uv):
    """The variety's photo card on a wooden stake at the back of the tray, leaning back a little."""
    wood = mat('StakeWood', (0.62, 0.46, 0.3), 0.7)
    W, D, H = TRAY
    y = D / 2 - 0.02
    k.rod((0, y, 0.01), (0, y + 0.012, 0.17), 0.004, wood, verts=6)
    w, h = 0.13, 0.195
    me = bpy.data.meshes.new('BulbCard')
    lean = math.radians(10)
    z0, y0 = 0.085, y - 0.004
    vs = [(-w / 2, y0, z0), (w / 2, y0, z0), (w / 2, y0 + h * math.sin(lean), z0 + h * math.cos(lean)),
          (-w / 2, y0 + h * math.sin(lean), z0 + h * math.cos(lean))]
    me.from_pydata(vs, [], [(0, 1, 2, 3)])
    me.uv_layers.new()
    for i, co in enumerate(uv):
        me.uv_layers[0].data[i].uv = co
    me.materials.append(label_mat)
    o = bpy.data.objects.new('BulbCard', me)
    bpy.context.scene.collection.objects.link(o)
    k.add(o, smooth=False)


def build(kind, name, label_mat, uv):
    k = Kit()
    tray(k)
    heap(k, kind, name)
    card(k, label_mat, uv)
    return k.parts
