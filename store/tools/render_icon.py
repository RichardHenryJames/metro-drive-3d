# Store icon art rendered from the game's own cab-car model (no AI-generated imagery).
# Run: blender -b --factory-startup -P store/tools/render_icon.py -- <output.png> [samples]
import math
import os
import sys

import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
args = sys.argv[sys.argv.index("--") + 1:]
OUT, SAMPLES = os.path.abspath(args[0]), int(args[1]) if len(args) > 1 else 160


def linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def rgb(h):
    return tuple(linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))


def material(name, color, metallic=0.0, roughness=0.6):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    return m


def box(name, size, at, mat, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at)
    o = bpy.context.object
    o.name, o.scale = name, size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    if bevel:
        mod = o.modifiers.new("bevel", "BEVEL")
        mod.width, mod.segments = bevel, 3
    return o


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, "public", "models", "train_cab.glb"))

# Brighter paint and glossier glass than in game, for a crisp icon.
tweaks = {
    "body": ("d9dee6", 0.55, 0.26),
    "livery": ("ffbf00", 0.25, 0.28),
    "cab_glass": ("466a96", 0.85, 0.03),
    "black": ("0e1116", 0.3, 0.3),
}
for m in bpy.data.materials:
    b = m.node_tree.nodes.get("Principled BSDF") if m.use_nodes else None
    if not b:
        continue
    if m.name in tweaks:
        color, metal, rough = tweaks[m.name]
        b.inputs["Base Color"].default_value = (*rgb(color), 1)
        b.inputs["Metallic"].default_value = metal
        b.inputs["Roughness"].default_value = rough
    if m.name == "headlight":
        b.inputs["Emission Strength"].default_value = 14
    if m.name == "destination":
        b.inputs["Emission Strength"].default_value = 3

steel = material("steel", rgb("b8c0ca"), 0.95, 0.25)
sleeper = material("sleeper", rgb("4a4f57"), 0.0, 0.8)
deck = material("deck", rgb("c9c3b8"), 0.0, 0.85)
box("deck", (5.2, 90, 0.4), (0, 10, -0.5), deck, 0.06)
for x in (-0.72, 0.72):
    box("rail", (0.08, 90, 0.17), (x, 10, -0.12), steel, 0.01)
for i in range(-40, 60):
    box("sleeper", (2.4, 0.28, 0.14), (0, i * 0.65, -0.25), sleeper, 0.02)

scene = bpy.context.scene
world = bpy.data.worlds.new("sky")
scene.world = world
world.use_nodes = True
nodes, links = world.node_tree.nodes, world.node_tree.links
coord = nodes.new("ShaderNodeTexCoord")
sep = nodes.new("ShaderNodeSeparateXYZ")
remap = nodes.new("ShaderNodeMapRange")
ramp = nodes.new("ShaderNodeValToRGB")
links.new(coord.outputs["Generated"], sep.inputs[0])
remap.inputs["From Min"].default_value = -1
links.new(sep.outputs["Z"], remap.inputs["Value"])
links.new(remap.outputs["Result"], ramp.inputs["Fac"])
stops = [(0.0, "3b3a36"), (0.48, "8d8a83"), (0.52, "fff3df"), (0.62, "9fd0ff"), (1.0, "1f6fd6")]
elements = ramp.color_ramp.elements
elements[0].position, elements[1].position = stops[0][0], stops[-1][0]
elements[0].color = (*rgb(stops[0][1]), 1)
elements[1].color = (*rgb(stops[-1][1]), 1)
for pos, colour in stops[1:-1]:
    elements.new(pos).color = (*rgb(colour), 1)
links.new(ramp.outputs["Color"], nodes["Background"].inputs["Color"])
nodes["Background"].inputs["Strength"].default_value = 1.05

for name, rx, rz, energy, color in (("sun", 55, -18, 2.6, (1.0, 0.9, 0.76)), ("rim", 70, 145, 1.2, (0.75, 0.85, 1.0))):
    light = bpy.data.lights.new(name, "SUN")
    light.energy, light.color, light.angle = energy, color, math.radians(3)
    o = bpy.data.objects.new(name, light)
    o.rotation_euler = (math.radians(rx), 0, math.radians(rz))
    scene.collection.objects.link(o)

front = Vector((0, -11.27, 2.25))
angle = math.radians(27)
distance = 11.2
position = front + Vector((-math.sin(angle) * distance, -math.cos(angle) * distance, -0.3))
# Aim a little towards the receding side so the cab front sits just right of centre.
target = front + Vector((-math.cos(angle), math.sin(angle), 0)) * 0.42
cam = bpy.data.cameras.new("cam")
cam.lens = 78
o = bpy.data.objects.new("cam", cam)
o.location = position
o.rotation_euler = (target - position).to_track_quat("-Z", "Y").to_euler()
scene.collection.objects.link(o)
scene.camera = o

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.resolution_x = scene.render.resolution_y = 1024
scene.render.film_transparent = True
scene.view_settings.view_transform = "Standard"
scene.view_settings.exposure = -0.05
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
