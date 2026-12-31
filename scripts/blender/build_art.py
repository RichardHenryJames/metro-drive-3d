"""Hero artwork rendered from the game's own train model: app icon and banner backgrounds.

Run: blender -b -P scripts/blender/build_art.py   (writes renders into art/)
"""
import math
import os
import sys
from random import Random

sys.path.insert(0, os.path.dirname(__file__))
import common as c  # noqa: E402
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

ART = os.path.join(c.ROOT, "art")


def import_car(name, y, rotate=False):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(c.MODELS, f"{name}.glb"))
    added = [o for o in bpy.data.objects if o not in before]
    for o in added:
        if o.parent is None:
            o.location.y += y
            if rotate:
                o.rotation_mode = "XYZ"
                o.rotation_euler.z += math.pi
    return added


def setup(samples, width, height, transparent=False):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.render.film_transparent = transparent
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"


def sky(horizon, top, strength=1.0):
    world = bpy.data.worlds.new("sky")
    bpy.context.scene.world = world
    world.use_nodes = True
    nodes = world.node_tree.nodes
    links = world.node_tree.links
    coord = nodes.new("ShaderNodeTexCoord")
    sep = nodes.new("ShaderNodeSeparateXYZ")
    ramp = nodes.new("ShaderNodeValToRGB")
    links.new(coord.outputs["Generated"], sep.inputs[0])
    links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*[c.srgb_to_linear(v) for v in horizon], 1)
    ramp.color_ramp.elements[1].position = 0.45
    ramp.color_ramp.elements[1].color = (*[c.srgb_to_linear(v) for v in top], 1)
    bg = nodes["Background"]
    links.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = strength


def sun(rx, rz, energy, color=(1, 0.86, 0.66)):
    light = bpy.data.lights.new("sun", "SUN")
    light.energy = energy
    light.color = color
    light.angle = math.radians(1.5)
    o = bpy.data.objects.new("sun", light)
    o.rotation_euler = (math.radians(rx), 0, math.radians(rz))
    bpy.context.collection.objects.link(o)


def camera(position, target, lens, ortho=None):
    cam = bpy.data.cameras.new("cam")
    cam.lens = lens
    if ortho:
        cam.type = "ORTHO"
        cam.ortho_scale = ortho
    o = bpy.data.objects.new("cam", cam)
    o.location = position
    o.rotation_euler = (Vector(target) - Vector(position)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    bpy.context.scene.camera = o


def render(name):
    os.makedirs(ART, exist_ok=True)
    scene = bpy.context.scene
    scene.render.filepath = os.path.join(ART, f"{name}.png")
    bpy.ops.render.render(write_still=True)
    print(f"RENDERED {name}")


def viaduct(length=160):
    concrete = c.mat("art_concrete", (0.66, 0.64, 0.6), roughness=0.85)
    rail = c.mat("art_rail", (0.55, 0.57, 0.6), metallic=0.9, roughness=0.3)
    c.box("deck", (6.4, length, 0.5), (0, 20, -0.45), concrete)
    for x in (-3.15, 3.15):
        c.box("parapet", (0.2, length, 1.0), (x, 20, 0.05), concrete, bevel=0.04)
    for x in (-0.72, 0.72):
        c.box("rail", (0.07, length, 0.16), (x, 20, -0.12), rail)
    for y in range(-50, 110, 26):
        c.cylinder("pier", 1.1, 11, (0, y, -6.6), concrete, segments=12, smooth=False)
        c.box("cap", (6.0, 2.0, 0.8), (0, y, -1.1), concrete, bevel=0.2)


def city():
    rnd = Random(3)
    colors = [(0.95, 0.89, 0.76), (0.96, 0.78, 0.65), (0.75, 0.84, 0.91), (0.85, 0.91, 0.76), (0.97, 0.84, 0.46), (0.9, 0.88, 0.84)]
    mats = [c.mat(f"b{i}", col, roughness=0.8) for i, col in enumerate(colors)]
    glass = c.mat("tower_glass", (0.3, 0.45, 0.6), metallic=0.8, roughness=0.15)
    lit = c.mat("lit", (1, 0.85, 0.55), emissive=(1, 0.8, 0.45), strength=1.2)
    for _ in range(420):
        side = rnd.choice((-1, 1))
        x = side * rnd.uniform(16, 90)
        y = rnd.uniform(-20, 150)
        w, d = rnd.uniform(5, 11), rnd.uniform(5, 11)
        tower = rnd.random() < 0.06
        h = rnd.uniform(20, 34) if tower else rnd.uniform(3, 11)
        c.box("b", (w, d, h), (x, y, -12.2 + h / 2), glass if tower else mats[rnd.randrange(len(mats))])
        if rnd.random() < 0.3:
            c.box("window", (w * 0.6, 0.1, 0.8), (x, y - d / 2 - 0.05, -12.2 + h * 0.6), lit)
    leaf = c.mat("art_leaf", (0.2, 0.45, 0.14), roughness=0.9)
    for _ in range(220):
        side = rnd.choice((-1, 1))
        x = side * rnd.uniform(8, 16)
        y = rnd.uniform(-30, 130)
        c.sphere("tree", rnd.uniform(1.6, 2.8), (x, y, -9.6), leaf, subdiv=2, jitter=0.35, seed=rnd.randrange(999))
    c.box("ground", (400, 400, 0.2), (0, 60, -12.3), c.mat("art_ground", (0.28, 0.27, 0.25), roughness=0.95))


def icon():
    c.reset()
    c._materials.clear()
    import_car("train_cab", 10.8)
    setup(48, 1024, 1024, transparent=True)
    sky((0.95, 0.85, 0.65), (0.45, 0.6, 0.85), 0.9)
    sun(52, 28, 3.2)
    camera((0, -40, 2.35), (0, 0, 2.35), 50, ortho=4.9)
    render("icon_front")


def hero():
    c.reset()
    c._materials.clear()
    for k, (name, rot) in enumerate((("train_cab", False), ("train_mid", False), ("train_mid", False), ("train_cab", True))):
        import_car(name, 10.8 + k * 22, rot)
    viaduct()
    city()
    setup(56, 1600, 900)
    sky((1.0, 0.68, 0.42), (0.2, 0.33, 0.62), 1.0)
    sun(68, -38, 3.6, (1, 0.78, 0.55))
    camera((11.5, -17, 4.6), (-2.5, 9, 1.2), 40)
    render("hero")


icon()
hero()
