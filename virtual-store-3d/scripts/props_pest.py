"""
Pest-control products for the Pest Control table. Packs come from free CC0 mint.gg models (trigger spray bottle,
amber bottle, squeeze tube, stand-up pouch; mint.gg/free-3d-models, no attribution needed), each wearing its own
EcoTrivia label wrapped round the body. The two traps have no model there, so they are built here: a galvanised
three-door rat & mouse cage, and a small solar insect-trap lantern with its violet light.

    parts, marks = build('spray', 'Herbal Lizard Repellent Spray - 200ml', colour, label_mat, uv)
"""
import math
import re

import bmesh
import bpy
from mathutils import Vector

from props_watering import MINT, Kit, mat, mint
from build_main_hall import principled

# model -> (file, how to size it, metres, turn about Z in degrees, stand)
MINT.update({
    'p_spray200': ('cleaning-spray-bottle', 'height', 0.23, 0, False),
    'p_spray250': ('cleaning-spray-bottle', 'height', 0.25, 0, False),
    'p_spray500': ('cleaning-spray-bottle', 'height', 0.3, 0, False),
    'p_bottle100': ('amber-reagent-bottle', 'height', 0.13, 0, False),
    'p_bottle250': ('amber-reagent-bottle', 'height', 0.17, 0, False),
    'p_tube': ('cosmetic-squeeze-tube', 'height', 0.15, 0, False),
    'p_pouch': ('blank-stand-up-pouch', 'height', 0.3, 0, False),
})
# Where the label sits on each pack: (centre, height) as fractions of the pack's height
LABEL = {'spray': (0.3, 0.34), 'bottle': (0.38, 0.46), 'tube': (0.52, 0.5), 'pouch': (0.47, 0.6)}


def _verts(parts):
    return [o.matrix_world @ v.co for o in parts if o.type == 'MESH' for v in o.data.vertices]


def wrapped_label(parts, mtl, uv, centre, height, name='Label'):
    """A label following the front of the pack's body: the body's cross-section at the label's height is
    taken as an ellipse, and the label strip bends round it, 2:3 like the artwork, facing -Y."""
    pts = _verts(parts)
    top = max(p.z for p in pts)
    zc, h = centre * top, height * top
    band = [p for p in pts if abs(p.z - zc) < h / 2]
    x0, x1 = min(p.x for p in band), max(p.x for p in band)
    y0, y1 = min(p.y for p in band), max(p.y for p in band)
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    w = min(h * 2 / 3, rx * 1.6)
    h = w * 1.5
    n = 16
    (u0, v0), (u1, _), (_, v1) = uv[0], uv[1], uv[2]
    vs, uvs = [], []
    for i in range(n + 1):
        t = i / n
        x = cx - w / 2 + w * t
        y = cy - ry * math.sqrt(max(1 - ((x - cx) / rx) ** 2, 0.02)) - 0.0012
        u = u0 + (u1 - u0) * t
        vs += [(x, y, zc - h / 2), (x, y, zc + h / 2)]
        uvs += [(u, v0), (u, v1)]
    faces = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], faces)
    me.uv_layers.new()
    for f in me.polygons:
        for li in f.loop_indices:
            me.uv_layers[0].data[li].uv = uvs[me.loops[li].vertex_index]
        f.use_smooth = True
    me.materials.append(mtl)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def _wire(k, size, loc, cuts, m, thick=0.0013, cyl=False):
    """A wire mesh: a box (or open cylinder) of the given size turned into thin wires."""
    bm = bmesh.new()
    if cyl:
        bmesh.ops.create_cone(bm, cap_ends=False, cap_tris=False, segments=cuts[0], radius1=size[0], radius2=size[0], depth=size[2])
        bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 1e-4],
                                  cuts=cuts[1], use_grid_fill=True)
    else:
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.scale(bm, vec=size, verts=bm.verts)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=cuts, use_grid_fill=True)
    bmesh.ops.wireframe(bm, faces=bm.faces, thickness=thick, use_replace=True, use_even_offset=True)
    me = bpy.data.meshes.new('Wire')
    bm.to_mesh(me)
    bm.free()
    me.materials.append(m)
    o = bpy.data.objects.new('Wire', me)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    return k.add(o, smooth=False)


def cage(k):
    """Rat & mouse trap cage, 3 doors: galvanised wire mesh, sheet-metal door frames at both ends and on top,
    a carry handle, and a small metal plate on the side with the EcoTrivia mark."""
    zinc = mat('CageZinc', (0.62, 0.64, 0.66), 0.35, 0.9)
    sheet = mat('CageSheet', (0.5, 0.52, 0.54), 0.4, 0.85)
    L, W, H = 0.3, 0.13, 0.13
    _wire(k, (L, W, H), (0, 0, H / 2), 9, zinc)
    for sx in (-1, 1):  # end doors: a sheet frame with the drop door shut
        k.box((0.006, W + 0.006, H + 0.006), (sx * L / 2, 0, H / 2), sheet, bevel=0.001)
        k.rod((sx * (L / 2 + 0.004), -W / 2, H + 0.01), (sx * (L / 2 + 0.004), W / 2, H + 0.01), 0.002, zinc)
    k.box((0.09, 0.07, 0.004), (0.06, 0, H + 0.002), sheet, bevel=0.001)     # top door
    k.ring(0.035, 0.0025, (-0.05, 0, H + 0.004), zinc, rot=(math.pi / 2, 0, math.pi / 2))  # carry handle
    plate = mat('CagePlate', (0.12, 0.36, 0.18), 0.5)
    k.box((0.085, 0.003, 0.04), (0, -W / 2 - 0.003, H * 0.55), plate, bevel=0.0008)
    k.mark_flat(-W / 2 - 0.0046, 0, H * 0.55, 0.07, plate)


def solar_trap(k):
    """Mini solar insect trap: a lantern with a solar panel on the lid, a black grille round a violet UV tube,
    a green base with the EcoTrivia mark, and a hanging loop."""
    black = mat('TrapBlack', (0.025, 0.025, 0.028), 0.4)
    green = mat('TrapGreen', (0.12, 0.42, 0.2), 0.4)
    k.lathe([(0, 0), (0.052, 0), (0.054, 0.004), (0.054, 0.04), (0.05, 0.044), (0, 0.044)], green)
    k.mark_round(0.054, 0.022, 0.07, green)
    if 'TrapUV' not in bpy.data.materials:
        principled('TrapUV', (0.5, 0.3, 0.95, 1), 0.3, emission=(0.45, 0.25, 1.0, 1), strength=6.0)
    k.lathe([(0, 0.04), (0.014, 0.04), (0.014, 0.17), (0, 0.17)], bpy.data.materials['TrapUV'])
    _wire(k, (0.043, 0, 0.13), (0, 0, 0.044 + 0.065), (18, 7), black, thick=0.0018, cyl=True)
    k.lathe([(0, 0.172), (0.058, 0.172), (0.06, 0.178), (0.045, 0.2), (0, 0.204)], black)
    panel = mat('SolarCell', (0.03, 0.06, 0.16), 0.15, 0.4)
    k.box((0.05, 0.05, 0.004), (0, 0, 0.204), panel, rot=(0, 0, math.pi / 4), bevel=0.001)
    k.ring(0.018, 0.0025, (0, 0, 0.225), black, rot=(math.pi / 2, 0, 0))


def _ml(name):
    m = re.search(r'(\d+)\s*ml', name.lower())
    return int(m.group(1)) if m else 0


def build(form, name, colour, label_mat, uv):
    """Parts of one product (form without 'p_'), its own label on, and where an EcoTrivia mark goes."""
    k = Kit()
    if form == 'cage':
        cage(k)
    elif form == 'solartrap':
        solar_trap(k)
    else:
        ml = _ml(name)
        if form == 'spray':
            key = 'p_spray500' if ml >= 500 else 'p_spray250' if ml >= 250 or not ml else 'p_spray200'
            mint(k, key, name, tuple(min(1.0, c * 1.15) for c in colour))   # the bottle in the pack colour
        elif form == 'bottle':
            mint(k, 'p_bottle250' if 'neem oil' == name.lower().strip() else 'p_bottle100', name)
        else:
            mint(k, f'p_{form}', name)
        c, h = LABEL[form]
        k.parts.append(wrapped_label(k.parts, label_mat, uv, c, h, f'Label_{form}'))
    return k.parts, k.marks
