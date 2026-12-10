"""
Watering products modelled as themselves (cans, sprayers, spray guns, wands, sprinklers, hoses, reels, stakes),
for the Watering Tools table. Each builder returns the parts of one product: base on z=0, front towards -Y,
long things lying along X. Colours come from the product name (Gold, Sky Blue & gold, Yellow & Black, Aqua...).

    parts = build('can_deco', 'Gilt Watering Can- Gold')
"""
import math
import os

import bmesh
import numpy as np
import bpy
from mathutils import Matrix, Vector

from build_main_hall import principled

_MATS = {}
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
MINT_DIR = os.path.join(ROOT, 'assets', 'mint')
# Free CC0 models from mint.gg/free-3d-models (no attribution needed), used where they match the product:
# form -> (file, how to size it, metres, turn about Z in degrees, stand a lying model up on its edge)
MINT = {
    'reel': ('garden-hose-reel-cart', 'height', 0.55, 0, False),
    'gun': ('garden-hose-spray-nozzle', 'height', 0.21, 90, False),
    'hose': ('coiled-garden-hose', 'width', 0.4, 0, True),
    'impulse': ('impact-sprinkler-head', 'height', 0.32, 90, False),
    'pump5': ('pump-garden-sprayer', 'height', 0.5, 0, False),
    'holder': ('wall-mounted-garden-hose', 'height', 0.5, 180, False),
}
_TEMPLATES = {}


def mat(name, rgb, rough=0.4, metal=0.0):
    if name not in _MATS:
        _MATS[name] = principled(f'Water_{name}', (*rgb, 1), rough, metal)
    return _MATS[name]


def colours(name):
    """(main, accent, trim) materials for a product, from words in its name."""
    n = name.lower()
    gold = mat('Gold', (0.83, 0.62, 0.28), 0.25, 1.0)
    grey = mat('DarkGrey', (0.1, 0.11, 0.12), 0.45)
    if 'yellow & black' in n:
        return mat('Yellow', (0.95, 0.72, 0.06), 0.35), mat('Black', (0.03, 0.03, 0.03), 0.4), grey
    if 'sky blue' in n:
        return mat('SkyBlue', (0.47, 0.72, 0.88), 0.3), gold, gold
    if 'ivory' in n:
        return mat('Ivory', (0.9, 0.86, 0.76), 0.3), gold, gold
    if 'green & gold' in n or 'tropical' in n:
        return mat('Bottle', (0.06, 0.26, 0.14), 0.3), gold, gold
    if 'gilt' in n or n.endswith('gold'):  # after the two-colour cans, whose names also end in gold
        return gold, gold, gold
    if 'brass' in n:
        return mat('Brass', (0.78, 0.56, 0.24), 0.3, 1.0), mat('Brass', (0.78, 0.56, 0.24), 0.3, 1.0), grey
    if 'aqua' in n:
        return mat('AquaGreen', (0.12, 0.5, 0.3), 0.35), grey, mat('AquaLime', (0.55, 0.78, 0.2), 0.35)
    if 'magnum' in n:
        return mat('CanRed', (0.72, 0.1, 0.08), 0.35), grey, grey
    if 'ripples' in n:
        return mat('CanTeal', (0.08, 0.45, 0.5), 0.35), grey, grey
    if 'premium' in n:
        return mat('CanGreen', (0.16, 0.48, 0.18), 0.35), grey, grey
    if 'battery' in n or 'foam' in n:
        return mat('TankWhite', (0.85, 0.87, 0.88), 0.3), mat('PumpBlue', (0.08, 0.3, 0.62), 0.35), grey
    if 'spritzer' in n:
        return mat('Copper', (0.72, 0.4, 0.26), 0.25, 1.0), mat('Copper', (0.72, 0.4, 0.26), 0.25, 1.0), grey
    if 'dom' in n:
        return mat('Silver', (0.8, 0.8, 0.82), 0.2, 1.0), mat('Silver', (0.8, 0.8, 0.82), 0.2, 1.0), grey
    return mat('Green', (0.15, 0.5, 0.22), 0.35), grey, mat('Orange', (0.95, 0.45, 0.08), 0.4)


class Kit:
    """Collects the parts of one product."""

    def __init__(self):
        self.parts = []
        self.marks = []   # where the EcoTrivia mark goes: front surface y(x, z), centre (x, z), width, body material

    def mark_round(self, radius, centre_z, width, body, x0=0.0):
        """On the front of an upright round body; radius may be a number or a function of z."""
        r = radius if callable(radius) else (lambda z, r=radius: r)
        self.marks.append({'front': lambda x, z: -math.sqrt(max(r(z) ** 2 - (x - x0) ** 2, 1e-6)), 'centre': (x0, centre_z),
                           'width': width, 'body': body})

    def mark_oval(self, a, b, centre_z, width, body):
        self.marks.append({'front': lambda x, z: -b * math.sqrt(max(1 - (x / a) ** 2, 1e-6)), 'centre': (0.0, centre_z),
                           'width': width, 'body': body})

    def mark_flat(self, y, x0, centre_z, width, body):
        self.marks.append({'front': lambda x, z: y, 'centre': (x0, centre_z), 'width': width, 'body': body})

    def mark_ray(self, fx, fz, width, light):
        """On whatever surface faces the aisle at fractions (fx, fz) of the product's width and height."""
        self.marks.append({'ray': (fx, fz), 'width': width, 'light': light})

    def mark_lying(self, r, zc, x0, width, body):
        """On the front of a cylinder lying along X at height zc."""
        self.marks.append({'front': lambda x, z: -math.sqrt(max(r ** 2 - (z - zc) ** 2, 1e-6)), 'centre': (x0, zc),
                           'width': width, 'body': body})

    def add(self, o, smooth=True):
        if smooth and o.type == 'MESH':
            for p in o.data.polygons:
                p.use_smooth = True
        self.parts.append(o)
        return o

    def lathe(self, profile, m, loc=(0, 0, 0), axis='Z', steps=28, scale=(1, 1, 1)):
        me = bpy.data.meshes.new('WaterLathe')
        bm = bmesh.new()
        vs = [bm.verts.new((r, 0, z)) for r, z in profile]
        es = [bm.edges.new((vs[k], vs[k + 1])) for k in range(len(vs) - 1)]
        bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=steps, use_merge=True)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        bm.to_mesh(me)
        bm.free()
        me.materials.append(m)
        o = bpy.data.objects.new('WaterLathe', me)
        bpy.context.scene.collection.objects.link(o)
        o.location = loc
        o.scale = scale
        if axis == 'X':
            o.rotation_euler = (0, math.pi / 2, 0)
        return self.add(o)

    def rod(self, a, b, r, m, verts=14):
        a, b = Vector(a), Vector(b)
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=max((b - a).length, 1e-4), location=(a + b) / 2)
        o = bpy.context.object
        o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
        o.data.materials.append(m)
        return self.add(o)

    def box(self, size, loc, m, rot=(0, 0, 0), bevel=0.004):
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
        o = bpy.context.object
        o.scale = size
        if bevel:
            bpy.ops.object.transform_apply(scale=True)
            b = o.modifiers.new('Round', 'BEVEL')
            b.width, b.segments = bevel, 2
        o.data.materials.append(m)
        return self.add(o, smooth=False)

    def ring(self, major, minor, loc, m, rot=(math.pi / 2, 0, 0)):
        bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, location=loc, rotation=rot,
                                         major_segments=28, minor_segments=10)
        o = bpy.context.object
        o.data.materials.append(m)
        return self.add(o)

    def ball(self, r, loc, m, scale=(1, 1, 1)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=16, ring_count=10)
        o = bpy.context.object
        o.scale = scale
        o.data.materials.append(m)
        return self.add(o)



def _template(form):
    """Import a mint model once: transforms baked in, see-through spray sheets dropped, turned, scaled to real
    size, base centred on the origin. Kept out of the scene; products get linked copies."""
    if form in _TEMPLATES:
        return _TEMPLATES[form]
    fname, how, size, turn, stand = MINT[form]
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(MINT_DIR, fname + '.glb'))
    new = [o for o in bpy.data.objects if o not in before]
    bpy.context.view_layer.update()
    meshes = []
    for o in new:
        if o.type == 'MESH':
            o.data = o.data.copy()
            o.data.transform(o.matrix_world)
            meshes.append(o)
    for o in new:
        if o.type != 'MESH':
            bpy.data.objects.remove(o)
    for o in meshes:
        o.parent = None
        o.matrix_world = Matrix.Identity(4)
    meshes = [o for o in meshes if not any(sl.material and (sl.material.surface_render_method == 'BLENDED' or
              sl.material.node_tree.nodes.get('Principled BSDF') is not None and
              sl.material.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value < 0.9) for sl in o.material_slots)]
    for o in [o for o in new if o.name in bpy.data.objects and o not in meshes]:
        bpy.data.objects.remove(o)
    rot = Matrix.Rotation(math.radians(turn), 4, 'Z')
    if stand == 'invert':   # upside down (a rake standing head up in a bucket)
        rot = Matrix.Rotation(math.pi, 4, 'Y') @ rot
    elif stand:             # a lying model stood up on its edge ('down' the other way up)
        rot = Matrix.Rotation(-math.pi / 2 if stand == 'down' else math.pi / 2, 4, 'X') @ rot
    for o in meshes:
        o.data.transform(rot)
    pts = [v.co for o in meshes for v in o.data.vertices]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    k = size / ((hi.z - lo.z) if how == 'height' else max(hi.x - lo.x, hi.y - lo.y))
    fix = Matrix.Diagonal((k, k, k, 1)) @ Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z)))
    for o in meshes:
        o.data.transform(fix)
        for c in list(o.users_collection):
            c.objects.unlink(o)
    _TEMPLATES[form] = meshes
    return meshes


def _recolour(o, rgb, pick='green'):
    """Give a copy its own colour: the strongly green (or red) parts of its texture (a hose, a pruner's grips)
    take the new colour, keeping their light and shade; fittings stay as they are."""
    o.data = o.data.copy()   # its own mesh, so the new colour can't reach the other copies (the web export
    for sl in o.material_slots:  # mishandles per-object materials on a shared mesh: it wrote empty shapes)
        m = sl.material.copy()
        sl.material = m
        for nd in m.node_tree.nodes:
            if nd.type == 'TEX_IMAGE' and nd.image and 'diff' in nd.image.name.lower() or (nd.type == 'TEX_IMAGE' and nd.image and nd.image.colorspace_settings.name == 'sRGB'):
                src = nd.image
                w, h = src.size
                a = np.empty(w * h * 4, dtype=np.float32)
                src.pixels.foreach_get(a)  # read the untouched original; a copy() can share its pixels
                img = bpy.data.images.new(f'{src.name}_tint', w, h, alpha=True)
                a = a.reshape(-1, 4)
                r, g, b = a[:, 0], a[:, 1], a[:, 2]
                if pick == 'red':
                    green = (r > g * 1.8) & (r > b * 1.8)
                    lum = r[green] / 0.6
                else:
                    green = (g > r * 1.15) & (g > b * 1.05)
                    lum = (0.3 * r + 0.59 * g + 0.11 * b)[green] / 0.35
                for ch in range(3):
                    a[green, ch] = np.clip(lum * rgb[ch], 0, 1)
                img.pixels.foreach_set(a.ravel())
                img.pack()
                nd.image = img
                break


def mint(k, form, name, recolour=None, pick='green'):
    """Linked copies of a mint model for one product (shared mesh; own material only when recoloured)."""
    for t in _template(form):
        o = t.copy()
        bpy.context.scene.collection.objects.link(o)
        if recolour:
            _recolour(o, recolour, pick)
        k.parts.append(o)
    return k


def profile_radius(profile):
    """Radius of a lathe profile at height z (outer wall, linear between points)."""
    pts = [(r, z) for r, z in profile if r > 0]

    def at(z):
        best = pts[0][0]
        for (r0, z0), (r1, z1) in zip(pts, pts[1:]):
            if z0 <= z <= z1 and z1 > z0:
                return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
            if z >= z0:
                best = r0
        return best
    return at


# ── The products ────────────────────────────────────────────────────────────────────────────

def can_deco(k, main, trim, _):
    """Decorative indoor can: round belly, long thin spout, gold rim, knob and handle."""
    body = [(0, 0), (0.068, 0), (0.084, 0.02), (0.09, 0.075), (0.082, 0.13), (0.055, 0.16), (0.02, 0.168), (0, 0.168)]
    k.lathe(body, main)
    k.mark_round(profile_radius(body), 0.082, 0.1, main)
    k.lathe([(0.071, -0.001), (0.075, -0.001), (0.075, 0.012), (0.071, 0.012)], trim)
    k.lathe([(0.052, 0.158), (0.058, 0.158), (0.058, 0.166), (0.052, 0.166)], trim)
    k.ball(0.016, (0, 0, 0.176), trim)
    k.rod((0.07, 0, 0.045), (0.27, 0, 0.215), 0.009, main)
    k.rod((0.265, 0, 0.21), (0.28, 0, 0.222), 0.012, trim)
    k.ring(0.062, 0.008, (-0.07, 0, 0.115), main)


def can_big(k, main, accent, _):
    """5 litre plastic can: oval body, top handle, long spout with a rose."""
    k.lathe([(0, 0), (0.115, 0), (0.13, 0.03), (0.13, 0.2), (0.11, 0.245), (0.045, 0.26), (0, 0.26)], main, scale=(1, 0.62, 1))
    k.mark_oval(0.13, 0.13 * 0.62, 0.12, 0.15, main)
    k.ring(0.1, 0.016, (-0.02, 0, 0.26), main)
    k.rod((0.1, 0, 0.05), (0.36, 0, 0.3), 0.014, main)
    k.rod((0.35, 0, 0.29), (0.385, 0, 0.325), 0.034, accent)
    k.lathe([(0, 0.255), (0.04, 0.255), (0.04, 0.275), (0, 0.275)], accent, loc=(0, 0, 0.0), scale=(1, 0.62, 1))


def pitcher(k, main, accent, _):
    body = [(0, 0), (0.06, 0), (0.07, 0.05), (0.064, 0.13), (0.05, 0.17), (0.056, 0.2), (0, 0.2)]
    k.lathe(body, main)
    k.mark_round(profile_radius(body), 0.09, 0.08, main)
    k.box((0.07, 0.03, 0.02), (0.07, 0, 0.19), main, rot=(0, -0.35, 0))
    k.ring(0.055, 0.009, (-0.065, 0, 0.12), accent)


def pump(k, main, accent, trim, size=2, battery=False, foam=False, lance=False):
    r, h = {1: (0.055, 0.15), 2: (0.07, 0.19), 5: (0.1, 0.3)}[size]
    k.lathe([(0, 0), (r - 0.012, 0), (r, 0.015), (r, h - 0.035), (r * 0.72, h), (0, h)], main)
    k.mark_round(r, h * (0.36 if lance else 0.45), r * 1.25, main)
    k.lathe([(0, h - 0.005), (r * 0.55, h - 0.005), (r * 0.55, h + 0.03), (0, h + 0.03)], accent)
    if battery:
        k.box((0.07, 0.05, 0.06), (0, 0, h + 0.06), accent)
        k.rod((0.03, 0, h + 0.07), (0.12, 0, h + 0.1), 0.007, accent)
    else:
        k.rod((0, 0, h + 0.03), (0, 0, h + 0.12), 0.008, accent)
        k.box((0.09, 0.022, 0.022), (0, 0, h + 0.125), accent)
        tip = 0.02 if foam else 0.008
        k.rod((r * 0.5, 0, h + 0.015), (r + 0.06, 0, h + 0.05), 0.007, accent)
        k.rod((r + 0.055, 0, h + 0.047), (r + 0.075, 0, h + 0.058), tip, trim)
    if lance:
        k.rod((r + 0.03, 0.0, 0.03), (r + 0.07, 0.0, 0.44), 0.006, accent)
        k.ring(0.035, 0.005, (r + 0.01, 0, 0.05), accent, rot=(0, 0, 0))


def shoulder(k, main, accent, trim):
    pump(k, main, accent, trim, size=5, lance=True)
    k.ring(0.13, 0.008, (0, 0, 0.17), mat('Strap', (0.1, 0.1, 0.1), 0.8), rot=(0.4, 0, 0))


def knapsack(k, main, accent, _):
    white = mat('TankWhite', (0.85, 0.87, 0.88), 0.3)
    k.box((0.34, 0.17, 0.42), (0, 0, 0.21), white, bevel=0.04)
    k.mark_flat(-0.085, 0, 0.26, 0.2, white)
    k.lathe([(0, 0.4), (0.07, 0.4), (0.07, 0.44), (0, 0.44)], accent)
    k.rod((0.19, 0, 0.06), (0.19, 0.02, 0.48), 0.01, accent)
    k.rod((-0.2, -0.04, 0.0), (-0.24, -0.04, 0.5), 0.007, accent)
    for x in (-0.09, 0.09):
        k.box((0.04, 0.02, 0.38), (x, 0.095, 0.22), mat('Strap', (0.1, 0.1, 0.1), 0.8), bevel=0)


def gun(k, main, accent, trim):
    """Trigger spray gun standing on its grip: barrel, pattern dial at the front, trigger."""
    k.box((0.15, 0.032, 0.036), (0.025, 0, 0.15), main, bevel=0.01)
    k.mark_flat(-0.016, 0.02, 0.15, 0.06, main)
    k.rod((0.1, 0, 0.15), (0.13, 0, 0.15), 0.033, accent, verts=20)
    k.rod((0.13, 0, 0.15), (0.136, 0, 0.15), 0.025, trim, verts=20)
    k.box((0.036, 0.032, 0.14), (-0.035, 0, 0.075), main, rot=(0, 0.22, 0), bevel=0.01)
    k.box((0.014, 0.014, 0.075), (0.012, 0, 0.09), accent, rot=(0, 0.25, 0), bevel=0.004)
    k.rod((-0.05, 0, 0.005), (-0.05, 0, 0.025), 0.016, accent)


def nozzle(k, main, accent, trim, brass=False):
    if brass:
        k.lathe([(0, 0), (0.016, 0), (0.016, 0.03), (0.012, 0.09), (0.008, 0.1), (0, 0.1)], main, loc=(-0.05, 0, 0.017), axis='X')
        return
    k.lathe([(0, 0), (0.013, 0), (0.017, 0.02), (0.017, 0.085), (0.022, 0.095), (0.022, 0.12), (0, 0.12)], main, loc=(-0.06, 0, 0.022), axis='X')
    k.mark_lying(0.017, 0.022, -0.005, 0.045, main)
    k.box((0.04, 0.012, 0.01), (-0.01, 0, 0.042), accent)
    k.lathe([(0, 0), (0.023, 0), (0.023, 0.006), (0, 0.006)], trim, loc=(0.06, 0, 0.022), axis='X')


def connector(k, main, accent, _):
    k.lathe([(0, 0), (0.016, 0), (0.016, 0.02), (0.012, 0.025), (0.012, 0.05), (0, 0.05)], main, loc=(-0.025, 0, 0.017), axis='X')
    k.lathe([(0.016, 0), (0.019, 0), (0.019, 0.012), (0.016, 0.012)], accent, loc=(-0.02, 0, 0.017), axis='X')


def wand(k, main, accent, trim):
    """Watering wand standing on a little display foot: grip, alloy shaft, angled spray head."""
    alloy = mat('Alloy', (0.7, 0.72, 0.74), 0.3, 0.9)
    k.lathe([(0, 0), (0.05, 0), (0.05, 0.015), (0, 0.015)], accent)
    k.rod((0, 0, 0.015), (0, 0, 0.17), 0.019, main)
    k.mark_round(0.019, 0.075, 0.032, main)
    k.box((0.012, 0.012, 0.06), (0.025, 0, 0.12), accent)
    k.rod((0, 0, 0.17), (0, 0, 0.6), 0.009, alloy)
    k.rod((0, 0, 0.6), (0.05, 0, 0.68), 0.011, main)
    head = k.rod((0.045, 0, 0.675), (0.07, 0, 0.715), 0.034, main, verts=20)
    k.rod((0.07, 0, 0.715), (0.073, 0, 0.72), 0.03, trim, verts=20)
    return head


def osc(k, main, accent, trim):
    """Oscillating sprinkler: sled base, spray tube with jets, drive box."""
    for y in (-0.045, 0.045):
        k.box((0.36, 0.022, 0.02), (0, y, 0.01), accent)
    for x in (-0.16, 0.16):
        k.box((0.025, 0.1, 0.06), (x, 0, 0.04), accent)
    k.rod((-0.17, 0, 0.075), (0.17, 0, 0.075), 0.014, main)
    for j in range(9):
        k.rod((-0.12 + j * 0.03, 0, 0.088), (-0.12 + j * 0.03, 0, 0.094), 0.004, trim)
    k.box((0.06, 0.07, 0.07), (-0.2, 0, 0.045), main)
    k.mark_flat(-0.035, -0.2, 0.045, 0.05, main)


def rotary(k, main, accent, trim):
    k.lathe([(0, 0), (0.06, 0), (0.06, 0.02), (0.03, 0.035), (0, 0.035)], accent)
    k.rod((0, 0, 0.035), (0, 0, 0.13), 0.012, accent)
    k.lathe([(0, 0.12), (0.022, 0.12), (0.022, 0.14), (0, 0.14)], main)
    for a in range(3):
        t = a * math.tau / 3 + 0.4
        end = (0.14 * math.cos(t), 0.14 * math.sin(t), 0.155)
        k.rod((0, 0, 0.13), end, 0.007, main)
        k.ball(0.012, end, trim)


def impulse(k, main, accent, trim):
    k.lathe([(0, 0), (0.05, 0), (0.05, 0.015), (0, 0.015)], accent)
    k.rod((0, 0, 0.015), (0, 0, 0.16), 0.008, accent)
    k.lathe([(0, 0.15), (0.022, 0.15), (0.02, 0.2), (0, 0.2)], main)
    k.rod((0, 0, 0.19), (0.09, 0, 0.235), 0.008, main)
    k.box((0.14, 0.012, 0.014), (0.02, 0.025, 0.215), main, rot=(0, -0.15, 0))
    k.box((0.02, 0.02, 0.03), (0.09, 0.025, 0.225), trim)


def stand(k, main, accent, trim):
    for a in range(3):
        t = a * math.tau / 3
        k.rod((0.16 * math.cos(t), 0.16 * math.sin(t), 0), (0, 0, 0.38), 0.008, accent)
    k.rod((0, 0, 0.38), (0, 0, 0.42), 0.012, main)
    for a in range(2):
        t = a * math.pi
        k.rod((0, 0, 0.42), (0.1 * math.cos(t), 0.1 * math.sin(t), 0.44), 0.006, main)


def timer(k, main, accent, trim):
    k.box((0.09, 0.065, 0.13), (0, 0, 0.065), main, bevel=0.015)
    k.mark_flat(-0.0325, 0, 0.118, 0.06, main)
    k.rod((0, -0.032, 0.08), (0, -0.045, 0.08), 0.03, accent, verts=24)
    k.box((0.04, 0.004, 0.02), (0, -0.047, 0.08), trim, bevel=0)
    k.rod((0, 0, 0.13), (0, 0, 0.16), 0.016, accent)


def stakes(k, count, display=False):
    green = mat('StakeGreen', (0.22, 0.55, 0.2), 0.4)
    clear = mat('StakeTop', (0.85, 0.9, 0.88), 0.2)
    xs = [(-0.07 + 0.07 * i) for i in range(3)] if count == 3 else [(-0.04, 0.04)[i] for i in range(count)] if count == 2 else [0]
    if display:
        kraft = mat('Kraft', (0.55, 0.4, 0.25), 0.8)
        k.box((0.24, 0.16, 0.06), (0, 0, 0.03), kraft)
        card = mat('DisplayCard', (0.12, 0.42, 0.2), 0.5)
        k.box((0.24, 0.006, 0.14), (0, 0.08, 0.1), card)
        k.mark_flat(0.076, 0, 0.145, 0.12, card)
        xs = [(-0.08 + 0.04 * i) for i in range(5)]
        base = 0.04
    else:
        base = 0
    for x in xs:
        k.lathe([(0, 0), (0.01, 0.05), (0.018, 0.13), (0.026, 0.15), (0.026, 0.175), (0, 0.175)], green, loc=(x, 0, base))
        k.lathe([(0, 0.17), (0.022, 0.17), (0.022, 0.2), (0, 0.2)], clear, loc=(x, 0, base))


def blumat(k, main, accent, _):
    terra = mat('Terracotta', (0.62, 0.3, 0.16), 0.75)
    for x in (-0.04, 0.04):
        k.lathe([(0, 0), (0.012, 0.02), (0.022, 0.13), (0.022, 0.14), (0, 0.14)], terra, loc=(x, 0, 0))
        k.lathe([(0, 0.135), (0.026, 0.135), (0.026, 0.16), (0, 0.16)], mat('Green', (0.15, 0.5, 0.22), 0.35), loc=(x, 0, 0))
    k.ring(0.05, 0.004, (0.0, 0.03, 0.005), mat('Black', (0.03, 0.03, 0.03), 0.4), rot=(0, 0, 0))


def spikes(k, *_):
    terra = mat('Terracotta', (0.62, 0.3, 0.16), 0.75)
    for x in (-0.06, 0, 0.06):
        k.lathe([(0, 0), (0.01, 0.03), (0.02, 0.15), (0.03, 0.16), (0.03, 0.17), (0, 0.17)], terra, loc=(x, 0, 0))


def meter(k, *_):
    for x in (-0.02, 0.02):
        k.rod((x, 0, 0), (x, 0, 0.2), 0.006, mat('MeterWhite', (0.9, 0.9, 0.88), 0.4))
        k.rod((x, 0, 0.2), (x, 0, 0.23), 0.011, mat('MeterBlue', (0.1, 0.45, 0.85), 0.3))


def hose(k, main, accent, trim, loops=4, major=0.15, minor=0.012):
    """A coil of hose standing on its edge, the coil facing the aisle."""
    for j in range(loops):
        k.ring(major - j * 0.004, minor, (0, -0.03 + j * 0.022, major + minor), main)
    k.rod((major - 0.01, -0.03, minor * 2), (major + 0.06, -0.04, 0.012), minor, main)
    k.rod((major + 0.055, -0.04, 0.012), (major + 0.085, -0.04, 0.012), minor * 1.4, accent)
    # A printed card band round the coil, as hoses are sold
    band = mat('HoseCard', (0.12, 0.36, 0.18), 0.6)
    k.box((0.13, 0.01, 0.09), (0, -0.045, major + minor), band, bevel=0.002)
    k.mark_flat(-0.0505, 0, major + minor, 0.1, band)


def reel(k, main, accent, trim):
    dark = mat('DarkGrey', (0.1, 0.11, 0.12), 0.45)
    for x in (-0.19, 0.19):
        k.rod((x - 0.015, 0, 0.1), (x + 0.015, 0, 0.1), 0.1, dark, verts=24)
    k.rod((-0.15, 0, 0.22), (0.15, 0, 0.22), 0.06, accent, verts=24)
    for j in range(6):
        k.ring(0.075, 0.014, (-0.11 + j * 0.044, 0, 0.22), mat('Green', (0.15, 0.5, 0.22), 0.35), rot=(0, math.pi / 2, 0))
    for x in (-0.17, 0.17):
        k.rod((x, 0.0, 0.1), (x, 0.04, 0.5), 0.011, dark)
    k.rod((-0.17, 0.04, 0.5), (0.17, 0.04, 0.5), 0.014, main)
    plate = mat('DarkGrey', (0.1, 0.11, 0.12), 0.45)
    k.box((0.3, 0.012, 0.08), (0, 0.035, 0.42), plate, bevel=0.003)
    k.mark_flat(0.028, 0, 0.42, 0.14, plate)


def holder(k, main, accent, _):
    k.box((0.13, 0.02, 0.22), (0, 0.06, 0.11), accent)
    k.box((0.05, 0.1, 0.02), (0, 0.01, 0.17), accent)
    for j in range(3):
        k.ring(0.09, 0.01, (0, -0.02 + j * 0.018, 0.1), mat('Green', (0.15, 0.5, 0.22), 0.35))


def bottle(k, main, accent, trim, kind):
    if kind == 'mister':
        k.lathe([(0, 0), (0.032, 0), (0.035, 0.01), (0.035, 0.11), (0.022, 0.14), (0.01, 0.15), (0, 0.15)], main)
        k.mark_round(0.035, 0.065, 0.05, main)
        k.rod((0, 0, 0.15), (0, 0, 0.18), 0.009, main)
        k.ball(0.014, (0, 0, 0.19), main)
        k.rod((0, -0.005, 0.19), (0, -0.025, 0.19), 0.004, mat('DarkGrey', (0.1, 0.11, 0.12), 0.45))
        return
    body = mat('Mistio', (0.9, 0.93, 0.95), 0.25) if kind == 'mistio' else main
    h = 0.17 if kind == 'tele' else 0.15
    k.lathe([(0, 0), (0.038, 0), (0.042, 0.015), (0.042, h - 0.03), (0.02, h), (0, h)], body, scale=(1, 0.75, 1))
    k.mark_oval(0.042, 0.042 * 0.75, h * 0.45, 0.055, body)
    k.lathe([(0, h - 0.005), (0.016, h - 0.005), (0.016, h + 0.02), (0, h + 0.02)], accent)
    k.box((0.07, 0.03, 0.035), (0.015, 0, h + 0.035), accent, bevel=0.008)
    k.box((0.012, 0.012, 0.05), (0.03, 0, h + 0.0), accent, rot=(0, 0.3, 0))
    if kind == 'tele':
        k.rod((0.05, 0, h + 0.035), (0.25, 0, h + 0.035), 0.006, mat('Alloy', (0.7, 0.72, 0.74), 0.3, 0.9))


def build(form, name):
    """All parts for one product (form without the 'w_' prefix), and the spots for its EcoTrivia mark."""
    main, accent, trim = colours(name)
    k = Kit()
    if form == 'can_deco':
        can_deco(k, main, trim, accent)
    elif form == 'can_big':
        can_big(k, main, accent, trim)
    elif form == 'pitcher':
        pitcher(k, mat('Pitcher', (0.2, 0.55, 0.65), 0.3), accent, trim)
    elif form in MINT and os.path.exists(os.path.join(MINT_DIR, MINT[form][0] + '.glb')):
        n = name.lower()
        tint = None
        if form == 'hose':
            tint = ((0.92, 0.42, 0.08) if 'flexi' in n else (0.1, 0.35, 0.75) if 'braided' in n
                    else (0.45, 0.72, 0.12) if 'super' in n else None)
        mint(k, form, name, tint)
        if form == 'pump5':
            k.mark_ray(0.6, 0.4, 0.11, light=True)
        elif form == 'gun':
            k.mark_ray(0.5, 0.6, 0.045, light=False)
        elif form == 'reel':
            k.mark_ray(0.5, 0.45, 0.1, light=False)
        elif form == 'hose':
            band = mat('HoseCard', (0.12, 0.36, 0.18), 0.6)
            k.box((0.13, 0.01, 0.09), (0, -0.036, 0.2), band, bevel=0.002)
            k.mark_flat(-0.0415, 0, 0.2, 0.1, band)
    elif form in ('pump1', 'pump2', 'pump5'):
        size = int(form[-1])
        pmain = main if 'yellow' in name.lower() else mat('TankWhite', (0.85, 0.87, 0.88), 0.3)
        paccent = accent if 'yellow' in name.lower() else mat('PumpGreen', (0.1, 0.45, 0.2), 0.35)
        pump(k, pmain, paccent, trim, size=size, lance=size == 5)
    elif form == 'battery':
        pump(k, main, accent, trim, size=2, battery=True)
    elif form == 'foam':
        pump(k, main, accent, trim, size=2, foam=True)
    elif form == 'shoulder':
        shoulder(k, mat('TankWhite', (0.85, 0.87, 0.88), 0.3), mat('PumpGreen', (0.1, 0.45, 0.2), 0.35), trim)
    elif form == 'knapsack':
        knapsack(k, main, mat('PumpBlue', (0.08, 0.3, 0.62), 0.35), trim)
    elif form == 'gun':
        gun(k, main, accent, trim)
    elif form == 'nozzle':
        nozzle(k, main, accent, trim)
    elif form == 'brass':
        nozzle(k, mat('Brass', (0.78, 0.56, 0.24), 0.3, 1.0), accent, trim, brass=True)
    elif form == 'connector':
        connector(k, main, accent, trim)
    elif form == 'wand':
        wand(k, main, accent, trim)
    elif form == 'osc':
        osc(k, main, accent, trim)
    elif form == 'rotary':
        rotary(k, main, accent, trim)
    elif form == 'impulse':
        impulse(k, main, accent, trim)
    elif form == 'stand':
        stand(k, main, accent, trim)
    elif form == 'timer':
        timer(k, main, accent, trim)
    elif form in ('stake', 'stakes2', 'stakes3', 'stake_display'):
        stakes(k, {'stake': 1, 'stakes2': 2, 'stakes3': 3, 'stake_display': 5}[form], display=form == 'stake_display')
    elif form == 'blumat':
        blumat(k, main, accent, trim)
    elif form == 'spikes':
        spikes(k)
    elif form == 'meter':
        meter(k)
    elif form == 'hose':
        n = name.lower()
        col = (mat('HoseOrange', (0.92, 0.42, 0.08), 0.45) if 'flexi' in n else mat('HoseBlue', (0.1, 0.35, 0.7), 0.4) if 'braided' in n
               else mat('HoseLime', (0.45, 0.7, 0.15), 0.4) if 'super' in n else mat('Green', (0.15, 0.5, 0.22), 0.35))
        hose(k, col, mat('Brass', (0.78, 0.56, 0.24), 0.3, 1.0), trim)
    elif form == 'drip':
        hose(k, mat('Black', (0.03, 0.03, 0.03), 0.4), accent, trim, loops=5, major=0.11, minor=0.006)
    elif form == 'reel':
        reel(k, main, accent, trim)
    elif form == 'holder':
        holder(k, main, accent, trim)
    elif form == 'mister':
        bottle(k, main, accent, trim, 'mister')
    elif form == 'mistio':
        bottle(k, main, mat('Green', (0.15, 0.5, 0.22), 0.35), trim, 'mistio')
    elif form == 'trigger_bottle':
        bottle(k, mat('BottleClear', (0.55, 0.75, 0.85), 0.2), mat('Green', (0.15, 0.5, 0.22), 0.35), trim, 'trigger')
    elif form == 'tele_bottle':
        bottle(k, main, accent, trim, 'tele')
    else:
        nozzle(k, main, accent, trim)
    return k.parts, k.marks
