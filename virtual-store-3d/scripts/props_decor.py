"""
Garden decor for the Garden Decor, Gazebo and BBQ tables. Barbecue grills and the hammock on its stand come from
free CC0 mint.gg models (mint.gg/free-3d-models, no attribution needed); the rest is built here: a briefcase
grill, cotton hammock-chair swings that hang from a bar, a shade net roll, a dish of polished pebbles for each
pebble pack (next to its pouch, which wears the product's own label), and the inflatable pool's box.

    parts, marks = build('grill_kettle', 'Barbecue Grill with Stand', colour, label_mat, uv)
"""
import math
import random

import bmesh
import bpy
import numpy as np

from props_pest import wrapped_label
from props_watering import MINT, Kit, mat, mint

# model -> (file, how to size it, metres, turn about Z in degrees, stand)
MINT.update({
    'd_grill_kettle': ('charcoal-kettle-grill', 'height', 0.98, 0, False),
    'd_grill_barrel': ('offset-barrel-smoker', 'width', 1.05, 0, False),
    'd_grill_portable': ('portable-charcoal-grill', 'height', 0.5, 0, False),
    'd_hammock': ('garden-hammock-with-stand', 'width', 2.5, 90, False),
    'd_pouch': ('blank-stand-up-pouch', 'height', 0.26, 0, False),
})

# Pebble colours by name (polished onyx is glossy)
PEBBLES = {'sea blue': [(0.18, 0.42, 0.62), (0.3, 0.55, 0.7), (0.12, 0.3, 0.5)],
           'white': [(0.86, 0.85, 0.82), (0.92, 0.91, 0.88), (0.78, 0.77, 0.74)],
           'yellow': [(0.85, 0.66, 0.2), (0.92, 0.76, 0.3), (0.75, 0.55, 0.15)],
           'ruby': [(0.55, 0.08, 0.1), (0.68, 0.15, 0.15), (0.42, 0.05, 0.08)],
           'black': [(0.03, 0.03, 0.035), (0.06, 0.06, 0.07), (0.1, 0.1, 0.11)],
           'mixed': [(0.55, 0.08, 0.1), (0.18, 0.42, 0.62), (0.85, 0.66, 0.2), (0.86, 0.85, 0.82), (0.25, 0.5, 0.3)],
           'coloured': [(0.8, 0.2, 0.15), (0.2, 0.5, 0.8), (0.95, 0.75, 0.2), (0.3, 0.65, 0.3), (0.6, 0.3, 0.7)]}


def pebble_colours(name):
    n = name.lower()
    return next((v for k, v in PEBBLES.items() if k in n), PEBBLES['mixed'])


def _image(name, a):
    h, w = a.shape[:2]
    img = bpy.data.images.new(name, w, h, alpha=False)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[..., :3] = a
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


def _tex_mat(name, img, rough=0.8):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = img
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m


def fabric(name, colours, stripes=9, weave=False):
    """Cotton: stripes across the width (u), a faint weave; or a cream macrame diamond pattern."""
    if f'Fabric_{name}' in bpy.data.materials:
        return bpy.data.materials[f'Fabric_{name}']
    n = 256
    u = np.linspace(0, 1, n, endpoint=False)
    uu, vv = np.meshgrid(u, u)
    lin = lambda c: np.array(c, dtype=np.float32) ** 2.2
    if weave:
        d = (np.abs(((uu * 10 + vv * 10) % 1) - 0.5) < 0.12) | (np.abs(((uu * 10 - vv * 10) % 1) - 0.5) < 0.12)
        a = np.where(d[..., None], lin(colours[0]), lin(colours[0]) * 0.55)
    else:
        idx = (uu * stripes).astype(int) % len(colours)
        a = np.stack([lin(c) for c in colours])[idx]
        a = a * (0.92 + 0.08 * ((np.sin(vv * 600) > 0) ^ (np.sin(uu * 600) > 0)))[..., None]
    return _tex_mat(f'Fabric_{name}', _image(f'Fabric_{name}', a.astype(np.float32)))


def swing(k, width, cloth, wood, rope, fringe=False):
    """A cotton hammock-chair: a wooden spreader bar, a fabric seat sagging into a pocket with its back up to the
    bar, ropes from the bar's ends to a ring, and one rope up from the ring (top at z = 1.8)."""
    bar_z, bar_y = 1.15, 0.24
    prof = [(-0.3, 0.6), (-0.22, 0.47), (-0.1, 0.4), (0.04, 0.4), (0.15, 0.48), (0.21, 0.68), (0.235, 0.92), (bar_y, bar_z - 0.03)]
    nx = 16
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new()
    grid = []
    for i, (y, z) in enumerate(prof):
        row = []
        for j in range(nx + 1):
            t = j / nx
            x = (t - 0.5) * width
            sag = 0.06 * (1 - (2 * t - 1) ** 2) * (1 - i / (len(prof) - 1))
            pinch = 1 - 0.18 * (i / (len(prof) - 1))
            row.append(bm.verts.new((x * pinch, y, z - sag)))
        grid.append(row)
    for i in range(len(prof) - 1):
        for j in range(nx):
            f = bm.faces.new((grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]))
            for l, (a, b) in zip(f.loops, ((j, i), (j + 1, i), (j + 1, i + 1), (j, i + 1))):
                l[uvl].uv = (a / nx, b / (len(prof) - 1))
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.006)
    me = bpy.data.meshes.new('SwingSeat')
    bm.to_mesh(me)
    bm.free()
    me.materials.append(cloth)
    o = bpy.data.objects.new('SwingSeat', me)
    bpy.context.scene.collection.objects.link(o)
    k.add(o)
    half = width / 2 + 0.05
    k.rod((-half, bar_y, bar_z), (half, bar_y, bar_z), 0.016, wood)
    ring = (0, 0.0, 1.62)
    for sx in (-1, 1):
        k.rod((sx * (half - 0.03), bar_y, bar_z), ring, 0.005, rope, verts=6)
        k.rod((sx * width * 0.5, -0.3, 0.6), (sx * (half - 0.03), bar_y, bar_z), 0.004, rope, verts=6)
    k.ring(0.03, 0.005, ring, mat('SwingRing', (0.6, 0.6, 0.62), 0.3, 0.9))
    k.rod(ring, (0, 0, 1.8), 0.007, rope, verts=6)
    if fringe:
        for j in range(13):
            x = (j / 12 - 0.5) * width * 0.95
            k.rod((x, -0.3, 0.6), (x, -0.31, 0.47), 0.004, rope, verts=5)


def briefcase_grill(k):
    """Briefcase barbecue, opened: a steel firebox with a grate on four fold-out legs, the lid swung back,
    a carry handle on the front."""
    steel = mat('GrillSteel', (0.5, 0.52, 0.54), 0.35, 0.85)
    black = mat('GrillBlack', (0.03, 0.03, 0.035), 0.4, 0.3)
    W, D, H = 0.46, 0.3, 0.09
    z0 = 0.22
    k.box((W, D, H), (0, 0, z0 + H / 2), black, bevel=0.006)
    for i in range(11):
        x = -W / 2 + 0.03 + i * (W - 0.06) / 10
        k.rod((x, -D / 2 + 0.02, z0 + H + 0.004), (x, D / 2 - 0.02, z0 + H + 0.004), 0.0025, steel, verts=6)
    k.box((W, 0.012, D), (0, D / 2 + 0.01, z0 + H + D / 2 - 0.01), black, rot=(0.2, 0, 0), bevel=0.004)  # lid, open
    for sx in (-1, 1):
        for sy in (-1, 1):
            k.rod((sx * (W / 2 - 0.04), sy * (D / 2 - 0.04), z0 + 0.01), (sx * (W / 2 + 0.01), sy * (D / 2 + 0.01), 0), 0.006, steel)
    k.box((0.12, 0.02, 0.012), (0, -D / 2 - 0.02, z0 + H / 2), steel, bevel=0.003)
    k.mark_flat(-D / 2 - 0.0005, -0.12, z0 + H / 2, 0.1, black)


def net_roll(k):
    """A roll of green shade net lying on the table, its loose end pulled out flat in front (the roll's
    centre is at y = 0, the loose end lies flat out to y = -0.2)."""
    n = 128
    u = np.linspace(0, 1, n, endpoint=False)
    uu, vv = np.meshgrid(u, u)
    holes = ((uu * 16) % 1 < 0.45) & ((vv * 16) % 1 < 0.45)
    a = np.where(holes[..., None], np.array([0.006, 0.03, 0.01]), np.array([0.02, 0.12, 0.04])).astype(np.float32)
    net = _tex_mat('ShadeNet', _image('ShadeNet', a), 0.9)
    L, r = 0.95, 0.09
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r, depth=L, location=(0, 0.05, r), rotation=(0, math.pi / 2, 0))
    o = bpy.context.object   # (the primitive comes with UVs round its side)
    o.data.materials.append(net)
    k.add(o)
    # the loose end, pulled out flat on the table
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new()
    pts = [(0.05, 0.002), (-0.08, 0.002), (-0.2, 0.002)]
    rows = [[bm.verts.new((x, y, z)) for x in (-L / 2 + 0.03, L / 2 - 0.03)] for y, z in pts]
    for i in range(len(pts) - 1):
        f = bm.faces.new((rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]))
        for l, uv in zip(f.loops, ((0, i), (6, i), (6, i + 1), (0, i + 1))):
            l[uvl].uv = (uv[0], uv[1] * 0.6)
    me = bpy.data.meshes.new('NetEnd')
    bm.to_mesh(me)
    bm.free()
    me.materials.append(net)
    e = bpy.data.objects.new('NetEnd', me)
    bpy.context.scene.collection.objects.link(e)
    k.add(e, smooth=False)


def pebble_dish(k, name):
    """A shallow white dish heaped with polished pebbles of the product's colours (one mesh)."""
    dish = mat('PebbleDish', (0.88, 0.87, 0.84), 0.3)
    k.lathe([(0, 0), (0.07, 0), (0.095, 0.03), (0.1, 0.032), (0.092, 0.006), (0, 0.006)], dish)
    cols = pebble_colours(name)
    rnd = random.Random(name)
    bm = bmesh.new()
    me = bpy.data.meshes.new('Pebbles')
    mats = [mat(f'Pebble_{c[0]:.2f}_{c[1]:.2f}_{c[2]:.2f}', c, 0.12) for c in cols]
    for m in mats:
        me.materials.append(m)
    for i in range(34):
        a, rr = rnd.uniform(0, math.tau), 0.075 * math.sqrt(rnd.random())
        x, y = rr * math.cos(a), rr * math.sin(a)
        s = rnd.uniform(0.012, 0.018)
        z = 0.012 + (0.03 - rr * 0.25) * rnd.uniform(0.6, 1.0)
        res = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
        vs = res['verts']
        rot = rnd.uniform(0, math.pi)
        for v in vs:
            px, py, pz = v.co.x * s * 1.3, v.co.y * s, v.co.z * s * 0.6
            v.co = (x + px * math.cos(rot) - py * math.sin(rot), y + px * math.sin(rot) + py * math.cos(rot), z + pz)
        mi = rnd.randrange(len(mats))
        for f in {f for v in vs for f in v.link_faces}:
            f.material_index = mi
            f.smooth = True
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('Pebbles', me)
    bpy.context.scene.collection.objects.link(o)
    k.add(o)


def build(form, name, colour, label_mat, uv):
    """Parts of one product (form without 'd_') and where its EcoTrivia mark goes."""
    k = Kit()
    if form in ('grill_kettle', 'grill_barrel', 'grill_portable', 'hammock'):
        mint(k, f'd_{form}', name)
        if form == 'grill_kettle':
            k.mark_ray(0.5, 0.82, 0.14, light=False)
        elif form == 'grill_barrel':
            k.mark_ray(0.42, 0.62, 0.16, light=False)
        elif form == 'grill_portable':
            k.mark_ray(0.5, 0.8, 0.09, light=False)
    elif form == 'grill_briefcase':
        briefcase_grill(k)
    elif form.startswith('swing'):
        wood = mat('SwingWood', (0.45, 0.28, 0.14), 0.5)
        rope = mat('SwingRope', (0.85, 0.8, 0.68), 0.9)
        if form == 'swing_double':
            swing(k, 0.95, fabric('double', [(0.85, 0.2, 0.15), (0.95, 0.75, 0.2), (0.15, 0.45, 0.7), (0.95, 0.92, 0.85), (0.2, 0.55, 0.3)]), wood, rope)
        elif form == 'swing_rope':
            swing(k, 0.6, fabric('rope', [(0.9, 0.85, 0.72)], weave=True), wood, rope, fringe=True)
        else:
            swing(k, 0.62, fabric('soft', [(0.25, 0.55, 0.62), (0.9, 0.88, 0.8)], stripes=12), wood, rope)
    elif form == 'net':
        net_roll(k)
    elif form == 'pebbles':  # the pouch; its dish is a separate piece (pebble_dish) placed in front of it
        mint(k, 'd_pouch', name)
        k.parts.append(wrapped_label(k.parts, label_mat, uv, 0.47, 0.6, 'Label_pebbles'))
    return k.parts, k.marks


def dish(name):
    k = Kit()
    pebble_dish(k, name)
    return k.parts
