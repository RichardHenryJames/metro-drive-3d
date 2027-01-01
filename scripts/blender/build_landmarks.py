"""Famous landmarks near Indian metro lines: landmarks.glb.

One object per id (see scripts/landmarks.json), real-world size in metres, origin at ground
centre, -Y forward (towards the facade). Each has a ground plate reaching well below zero so
it never floats. Normals are left out to keep the file small; the game computes creased
normals when it loads them.

Run: blender -b -P scripts/blender/build_landmarks.py [-- --no-render] [-- --only id,id]
"""
import importlib
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import bpy  # noqa: E402

import common as c  # noqa: E402

MODULES = ("landmarks_south", "landmarks_delhi", "landmarks_west", "landmarks_east")


def arg(name):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else None


def export():
    path = os.path.join(c.MODELS, "landmarks.glb")
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True, export_yup=True, export_normals=False, export_cameras=False, export_lights=False)
    total = 0
    for o in bpy.context.collection.objects:
        o.data.calc_loop_triangles()
        total += len(o.data.loop_triangles)
        print(f"  {o.name}: {len(o.data.loop_triangles)} triangles")
    print(f"EXPORTED landmarks: {os.path.getsize(path) / 1024:.0f} KB, {total} triangles")


def main():
    c.reset()
    c._materials.clear()
    builders = {}
    for name in MODULES:
        try:
            builders.update(importlib.import_module(name).BUILDERS)
        except ModuleNotFoundError as e:
            if e.name != name:
                raise
    with open(os.path.join(HERE, "..", "landmarks.json"), encoding="utf-8") as f:
        ids = [entry["id"] for entry in json.load(f)]
    only = arg("--only")
    wanted = only.split(",") if only else ids
    missing = [i for i in wanted if i not in builders]
    if missing:
        print("MISSING models:", ", ".join(missing))
    objects = [builders[i]() for i in wanted if i in builders]
    if not only:
        export()
    if "--no-render" in sys.argv:
        return
    for o in objects:
        o.hide_render = True
    for o in objects:
        o.hide_render = False
        xs = [v.co.x for v in o.data.vertices]
        ys = [v.co.y for v in o.data.vertices]
        zs = [v.co.z for v in o.data.vertices]
        size = max(max(xs) - min(xs), max(ys) - min(ys), max(zs) * 2.2)
        centre = ((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, max(zs) * 0.3)
        eye = (centre[0] + size * 0.55, centre[1] - size * 0.95, centre[2] + size * 0.45)
        c.preview(f"lm_{o.name}", eye, centre, lens=45, samples=12, size=(960, 640))
        o.hide_render = True


main()
