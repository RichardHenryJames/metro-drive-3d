"""Shared helpers for the headless Blender asset scripts.

Model space convention (becomes three.js +Z forward after glTF export):
  -Y is forward, +X is the left side, Z is up, origin at rail level.
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MODELS = os.path.join(ROOT, "public", "models")
RENDERS = os.path.join(ROOT, "renders")


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


_materials = {}


def mat(name, color=(0.8, 0.8, 0.8), metallic=0.0, roughness=0.6, emissive=None, strength=1.0, alpha=1.0, image=None, clip=False):
    """Principled material, cached by name. Colours are given in sRGB."""
    if name in _materials:
        return _materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    lin = tuple(srgb_to_linear(c) for c in color)
    bsdf.inputs["Base Color"].default_value = (*lin, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emissive:
        e = tuple(srgb_to_linear(c) for c in emissive)
        bsdf.inputs["Emission Color"].default_value = (*e, 1.0)
        bsdf.inputs["Emission Strength"].default_value = strength
    if alpha < 1:
        bsdf.inputs["Alpha"].default_value = alpha
        m.surface_render_method = "BLENDED"
    if image:
        tex = m.node_tree.nodes.new("ShaderNodeTexImage")
        tex.image = image
        m.node_tree.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        if clip:
            m.node_tree.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
            m.surface_render_method = "DITHERED"
    m.use_backface_culling = alpha >= 1 and not clip
    _materials[name] = m
    return m


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def obj(name, verts, faces, material, parent=None, smooth=False, uvs=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    if uvs:
        layer = mesh.uv_layers.new(name="UVMap")
        i = 0
        for poly in mesh.polygons:
            for li in poly.loop_indices:
                layer.data[li].uv = uvs[i]
                i += 1
    mesh.materials.append(material)
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    o = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(o)
    if parent:
        o.parent = parent
    return o


def empty(name, location=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    o.location = location
    bpy.context.collection.objects.link(o)
    if parent:
        o.parent = parent
    return o


def box(name, size, center, material, parent=None, bevel=0.0, rot=None, segments=2):
    sx, sy, sz = (s / 2 for s in size)
    verts = [(x, y, z) for x in (-sx, sx) for y in (-sy, sy) for z in (-sz, sz)]
    faces = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = obj(name, verts, faces, material, parent)
    o.location = center
    if rot:
        o.rotation_euler = rot
    if bevel > 0:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def cylinder(name, radius, depth, center, material, axis="Z", segments=24, parent=None, radius2=None, smooth=True):
    r2 = radius if radius2 is None else radius2
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segments, radius1=radius, radius2=r2, depth=depth)
    if axis == "X":
        bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))
    elif axis == "Y":
        bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(math.pi / 2, 3, "X"))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(material)
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = len(p.vertices) == 4
    o = bpy.data.objects.new(name, mesh)
    o.location = center
    bpy.context.collection.objects.link(o)
    if parent:
        o.parent = parent
    return o


def sphere(name, radius, center, material, parent=None, subdiv=2, scale=(1, 1, 1), jitter=0.0, seed=1):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=radius)
    if jitter:
        from random import Random

        rnd = Random(seed)
        for v in bm.verts:
            v.co *= 1 + (rnd.random() - 0.5) * jitter
    bmesh.ops.scale(bm, verts=bm.verts, vec=Vector(scale))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(material)
    for p in mesh.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, mesh)
    o.location = center
    bpy.context.collection.objects.link(o)
    if parent:
        o.parent = parent
    return o


def loft(name, rings, material, parent=None, cap_start=False, cap_end=False, smooth=True, closed=True):
    """Skin a sequence of equally sized vertex rings."""
    n = len(rings[0])
    verts = [v for ring in rings for v in ring]
    faces = []
    span = n if closed else n - 1
    for r in range(len(rings) - 1):
        for i in range(span):
            a = r * n + i
            b = r * n + (i + 1) % n
            faces.append((a, b, b + n, a + n))
    if cap_start:
        faces.append(tuple(range(n - 1, -1, -1)))
    if cap_end:
        faces.append(tuple(range((len(rings) - 1) * n, len(rings) * n)))
    o = obj(name, verts, faces, material, parent)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = len(p.vertices) == 4
    return o


def join(objects, name):
    """Merge mesh objects (modifiers applied) into one object, keeping materials."""
    depsgraph = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    mats = []
    for o in objects:
        eo = o.evaluated_get(depsgraph)
        me = bpy.data.meshes.new_from_object(eo)
        me.transform(o.matrix_world)
        offset = []
        for slot in me.materials:
            if slot not in mats:
                mats.append(slot)
            offset.append(mats.index(slot))
        for p in me.polygons:
            p.material_index = offset[p.material_index] if offset else 0
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for m in mats:
        mesh.materials.append(m)
    for o in objects:
        bpy.data.objects.remove(o, do_unlink=True)
    result = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(result)
    return result


def export(name):
    os.makedirs(MODELS, exist_ok=True)
    path = os.path.join(MODELS, f"{name}.glb")
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_extras=True,
        export_cameras=False,
        export_lights=False,
        export_image_format="AUTO",
    )
    tris = 0
    depsgraph = bpy.context.evaluated_depsgraph_get()
    for o in bpy.context.collection.objects:
        if o.type == "MESH":
            me = o.evaluated_get(depsgraph).to_mesh()
            me.calc_loop_triangles()
            tris += len(me.loop_triangles)
    print(f"EXPORTED {name}: {os.path.getsize(path) / 1024:.0f} KB, {tris} triangles")


def preview(name, camera_pos, target, lens=45, samples=24, size=(1280, 720), sun=3.0):
    """Cycles CPU render for visual checking."""
    if "--no-render" in sys.argv:
        return
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.view_settings.view_transform = "AgX"
    world = bpy.data.worlds.new("w")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.35, 0.48, 0.68, 1)
    bg.inputs["Strength"].default_value = 0.9
    light = bpy.data.lights.new("sun", "SUN")
    light.energy = sun
    light.angle = math.radians(2)
    lo = bpy.data.objects.new("sun", light)
    lo.rotation_euler = (math.radians(42), math.radians(18), math.radians(35))
    scene.collection.objects.link(lo)
    ground = box("preview_ground", (200, 200, 0.2), (0, 0, -0.35), mat("preview_ground", (0.35, 0.34, 0.33), roughness=0.9))
    cam = bpy.data.cameras.new("cam")
    cam.lens = lens
    co = bpy.data.objects.new("cam", cam)
    co.location = camera_pos
    co.rotation_euler = (Vector(target) - Vector(camera_pos)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(co)
    scene.camera = co
    os.makedirs(RENDERS, exist_ok=True)
    scene.render.filepath = os.path.join(RENDERS, f"{name}.png")
    bpy.ops.render.render(write_still=True)
    for o in (lo, co, ground):
        bpy.data.objects.remove(o, do_unlink=True)
    print(f"RENDERED {name}")
