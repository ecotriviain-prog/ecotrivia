"""Prints each downloaded model's size (m) and triangle count. Run: blender -b -P scripts/inspect_assets.py"""
import bpy, glob, os
from mathutils import Vector
root = os.path.join(os.path.dirname(__file__), '..', 'assets', 'models')
for path in sorted(glob.glob(os.path.join(root, '*', '*.gltf'))):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=path)
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes)
    d = hi - lo
    print(f"ASSET {os.path.basename(os.path.dirname(path)):24s} size {d.x:5.2f} x {d.y:5.2f} x {d.z:5.2f} m  tris {tris:>8,}  meshes {len(meshes)}  minz {lo.z:5.2f}")
