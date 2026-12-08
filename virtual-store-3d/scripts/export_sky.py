"""
Renders what's outside the Main hall (sky, sun, ground, trees) as a small HDR panorama: the website's
background seen through the glass, and the light the 3D store is lit with.

    /Applications/Blender.app/Contents/MacOS/Blender -b virtual-store-3d/export/main_hall.blend -P virtual-store-3d/scripts/export_sky.py
    ... -P export_sky.py -- --scene store --city      (with the city skyline behind the store)
"""
import math
import os
import random
import sys

import bpy

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SCENE = ARGS[ARGS.index('--scene') + 1] if '--scene' in ARGS else 'main_hall'
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'apps', 'frontend', 'public', 'store3d'))
s = bpy.context.scene
outside = bpy.data.collections.get('Outside')
keep = set(outside.objects) if outside else set()
keep |= {o for o in s.objects if o.name == 'Ground' or o.type == 'LIGHT'}
for o in s.objects:
    o.hide_render = o not in keep   # sky, sun, ground and the trees outside; no greenhouse


def tower_material(name, haze, seed):
    """Glass curtain wall with a mullion grid and a few warm lit windows, faded towards the horizon haze."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    n, ln = nt.nodes, nt.links
    bsdf = n['Principled BSDF']
    out = n['Material Output']
    tc = n.new('ShaderNodeNewGeometry')  # world position, so windows keep their size on every tower
    sep = n.new('ShaderNodeSeparateXYZ')
    add = n.new('ShaderNodeMath')
    add.operation = 'ADD'
    comb = n.new('ShaderNodeCombineXYZ')
    ln.new(tc.outputs['Position'], sep.inputs[0])
    ln.new(sep.outputs['X'], add.inputs[0])
    ln.new(sep.outputs['Y'], add.inputs[1])
    ln.new(add.outputs[0], comb.inputs['X'])
    ln.new(sep.outputs['Z'], comb.inputs['Y'])
    brick = n.new('ShaderNodeTexBrick')
    brick.offset = 0.0
    brick.squash = 1.0
    brick.inputs['Scale'].default_value = 1.0
    brick.inputs['Brick Width'].default_value = 4.5
    brick.inputs['Row Height'].default_value = 4.2
    brick.inputs['Mortar Size'].default_value = 0.9
    brick.inputs['Bias'].default_value = -0.92 + 0.04 * (seed % 3)
    glass = [(0.05, 0.07, 0.1), (0.07, 0.08, 0.09), (0.09, 0.1, 0.11)][seed % 3]
    brick.inputs['Color1'].default_value = (*glass, 1)
    brick.inputs['Color2'].default_value = (1.0, 0.62, 0.3, 1)
    brick.inputs['Mortar'].default_value = (0.32, 0.31, 0.3, 1) if seed % 2 else (0.13, 0.14, 0.15, 1)
    ln.new(comb.outputs[0], brick.inputs['Vector'])
    ln.new(brick.outputs['Color'], bsdf.inputs['Base Color'])
    ln.new(brick.outputs['Color'], bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = 0.25
    bsdf.inputs['Metallic'].default_value = 0.3
    bsdf.inputs['Roughness'].default_value = 0.3
    fog = n.new('ShaderNodeEmission')
    fog.inputs['Color'].default_value = (0.6, 0.68, 0.8, 1)
    fog.inputs['Strength'].default_value = 0.85
    mix = n.new('ShaderNodeMixShader')
    mix.inputs['Fac'].default_value = haze
    ln.new(bsdf.outputs[0], mix.inputs[1])
    ln.new(fog.outputs[0], mix.inputs[2])
    ln.new(mix.outputs[0], out.inputs['Surface'])
    return m


def skyline():
    """A made-up modern city far behind and beside the store (only in this background picture)."""
    rnd = random.Random(42)
    mats = {(band, k): tower_material(f'Tower_{band}_{k}', haze, k) for band, haze in ((0, 0.25), (1, 0.4), (2, 0.55)) for k in range(6)}
    made = 0
    for ring, (r0, r1, count, hmin, hmax) in enumerate(((420, 560, 55, 30, 85), (600, 820, 80, 45, 120), (860, 1150, 110, 60, 160))):
        for i in range(count):
            a = rnd.uniform(0, math.tau)
            # Keep the street side (behind someone looking at the shop front) mostly open
            if math.sin(a) < -0.55 and rnd.random() < 0.8:
                continue
            d = rnd.uniform(r0, r1)
            x, y = d * math.cos(a), d * math.sin(a)
            w, dp = rnd.uniform(22, 50), rnd.uniform(22, 50)
            h = rnd.uniform(hmin, hmax) * (1.25 if rnd.random() < 0.15 else 1.0)
            mat = mats[(ring, rnd.randrange(6))]
            parts = [(w, dp, h, 0)]
            if rnd.random() < 0.4:  # a slimmer top section
                parts.append((w * 0.65, dp * 0.65, h * rnd.uniform(0.15, 0.3), h))
            for pw, pd, ph, z0 in parts:
                bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z0 + ph / 2 - 4), rotation=(0, 0, rnd.uniform(0, math.pi)))
                t = bpy.context.object
                t.scale = (pw, pd, ph + 4)
                t.data.materials.append(mat)
                t.name = 'Tower'
                made += 1
    # Downtown towers behind the store, either side of its roof: taller, so they rise above the wings seen from the street
    for i in range(18):  # two groups either side of the roof, where the street view has open sky
        a = math.pi / 2 + (1 if i % 2 else -1) * rnd.uniform(0.42, 0.85)
        d = rnd.uniform(520, 700)
        x, y = d * math.cos(a), d * math.sin(a)
        w = rnd.uniform(26, 44)
        h = rnd.uniform(170, 260)
        mat = mats[(1, rnd.randrange(6))]
        for pw, ph, z0 in ((w, h, 0), (w * 0.7, h * 0.12, h), (w * 0.45, h * 0.08, h * 1.12)):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z0 + ph / 2 - 4), rotation=(0, 0, rnd.uniform(0, math.pi)))
            t = bpy.context.object
            t.scale = (pw, pw * rnd.uniform(0.8, 1.1), ph + 4)
            t.data.materials.append(mat)
            t.name = 'Tower'
            made += 1
    print('SKY towers', made)


if '--city' in ARGS:
    skyline()
cam = bpy.data.cameras.new('Pano')
cam.type = 'PANO'
cam.panorama_type = 'EQUIRECTANGULAR'
o = bpy.data.objects.new('Pano', cam)
o.location = (0, 0, 1.6)
o.rotation_euler = (math.radians(90), 0, math.radians(-90))  # centre of the picture = +X, as three.js reads a panorama
s.collection.objects.link(o)
s.camera = o
s.render.engine = 'CYCLES'
s.cycles.samples = 16
s.render.resolution_x, s.render.resolution_y = 2048, 1024
s.cycles.samples = 64
s.render.image_settings.file_format = 'HDR'
s.view_settings.view_transform = 'Standard'
s.render.filepath = os.path.join(OUT, 'sky.hdr' if SCENE == 'main_hall' else f'{SCENE}_sky.hdr')
bpy.ops.render.render(write_still=True)
print('SKY wrote', s.render.filepath, os.path.getsize(s.render.filepath) // 1024, 'KB')
if '--preview' in ARGS:  # a PNG copy to look at
    s.render.image_settings.file_format = 'PNG'
    bpy.data.images['Render Result'].save_render(ARGS[ARGS.index('--preview') + 1])
