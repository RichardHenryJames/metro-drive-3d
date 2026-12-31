"""Street props for the city around the line: props.glb.

Each prop is a named root object at the origin facing -Y. Parts using the "tint" material
get a per-instance colour in game, "foliage" UVs index the leaf atlas drawn in game
(see leafAtlas in src/world/textures.ts) and "billboard_face" gets an advert.
"""
import math
import os
import sys
from random import Random

sys.path.insert(0, os.path.dirname(__file__))
import common as c  # noqa: E402
import bpy  # noqa: E402

rnd = Random(7)

# Leaf atlas cells (column, row from the bottom) of a 4 x 4 grid.
CELLS = {"leaf": (0, 0), "bright": (1, 0), "dark": (2, 0), "red": (3, 0), "purple": (0, 1), "yellow": (1, 1),
         "frond": (2, 1), "bark": (0, 2), "palm_bark": (1, 2), "banana": (2, 2), "coconut": (3, 2)}


def cell_uv(key, u, v, span=1):
    cx, cy = CELLS[key]
    return ((cx + 0.02 + u * (span - 0.04)) / 4, (cy + 0.02 + v * 0.96) / 4)


def paint_uv(o, key):
    """Map every face of an object into one solid atlas cell."""
    mesh = o.data
    layer = mesh.uv_layers.active or mesh.uv_layers.new(name="UVMap")
    for i, loop in enumerate(mesh.loops):
        layer.data[i].uv = cell_uv(key, 0.3 + 0.4 * ((i % 4) / 3), 0.3 + 0.4 * ((i // 4 % 4) / 3))
    return o


def card(parts, m, key, center, size, rot, aspect=1.0):
    s, t = size / 2, size * aspect / 2
    o = c.obj("leaves", [(-s, 0, -t), (s, 0, -t), (s, 0, t), (-s, 0, t)], [(0, 1, 2, 3)], m["foliage"],
              uvs=[cell_uv(key, 0, 0), cell_uv(key, 1, 0), cell_uv(key, 1, 1), cell_uv(key, 0, 1)])
    o.location = center
    o.rotation_euler = rot
    parts.append(o)


def canopy(parts, m, key, center, rx, ry, rz, count, size, shell=0.45):
    for _ in range(count):
        while True:
            x, y, z = rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)
            d = x * x + y * y + z * z
            if shell * shell <= d <= 1:
                break
        pos = (center[0] + x * rx, center[1] + y * ry, center[2] + z * rz)
        rot = (rnd.uniform(-0.8, 0.8), rnd.uniform(-0.6, 0.6), math.atan2(x, -y) + rnd.uniform(-0.6, 0.6))
        card(parts, m, key, pos, size * rnd.uniform(0.85, 1.2), rot)


def trunk(parts, m, height, radius, branches, spread=0.32, key="bark"):
    parts.append(paint_uv(c.cylinder("trunk", radius, height, (0, 0, height / 2), m["foliage"], segments=7, radius2=radius * 0.65, smooth=False), key))
    for k in range(branches):
        a = k * math.tau / branches + rnd.random()
        length = height * 0.75
        mid = (math.cos(a) * length * spread, math.sin(a) * length * spread, height + length * 0.22)
        b = c.cylinder("branch", radius * 0.35, length * 0.9, mid, m["foliage"], segments=5, radius2=radius * 0.15, smooth=False)
        b.rotation_euler = (math.cos(a + math.pi / 2) * 0.95, math.sin(a + math.pi / 2) * 0.95, 0)
        parts.append(paint_uv(b, key))


def fronds(parts, m, top, count, length, key, width=0.55, droop=(0.25, 0.7), lift=1.0):
    for k in range(count):
        a = k * math.tau / count + rnd.uniform(-0.2, 0.2)
        fall = rnd.uniform(*droop)
        verts, faces, uvs = [], [], []
        segments = 4
        for s in range(segments + 1):
            t = s / segments
            r = length * t
            z = top[2] + lift * math.sin(math.pi * t * 0.55) - fall * 2.2 * t * t
            w = width * (1 - t * 0.6)
            px, py = top[0] + math.cos(a) * r, top[1] + math.sin(a) * r
            nx, ny = -math.sin(a) * w, math.cos(a) * w
            verts += [(px + nx, py + ny, z - 0.1), (px - nx, py - ny, z - 0.1)]
        span = 2 if key == "frond" else 1
        for s in range(segments):
            i0 = s * 2
            faces.append((i0, i0 + 2, i0 + 3, i0 + 1))
            u0, u1 = s / segments, (s + 1) / segments
            uvs += [cell_uv(key, u0, 0, span), cell_uv(key, u1, 0, span), cell_uv(key, u1, 1, span), cell_uv(key, u0, 1, span)]
        parts.append(c.obj("frond", verts, faces, m["foliage"], uvs=uvs))


def trees(m):
    parts = []
    trunk(parts, m, 3.6, 0.34, 5)
    canopy(parts, m, "leaf", (0, 0, 6.5), 4.8, 4.8, 1.9, 58, 2.3)
    canopy(parts, m, "bright", (0, 0, 7.3), 3.2, 3.2, 1.2, 16, 2.0, 0.2)
    c.join(parts, "tree_broad")

    parts = []
    trunk(parts, m, 2.8, 0.24, 4, 0.24)
    canopy(parts, m, "leaf", (0, 0, 4.9), 2.7, 2.7, 2.1, 30, 1.9)
    canopy(parts, m, "dark", (0, 0, 4.7), 2.3, 2.3, 1.8, 18, 1.8, 0.1)
    c.join(parts, "tree_round")

    parts = []
    trunk(parts, m, 3.0, 0.22, 4)
    canopy(parts, m, "red", (0, 0, 5.3), 3.4, 3.4, 1.1, 40, 1.8, 0.3)
    canopy(parts, m, "leaf", (0, 0, 4.7), 2.8, 2.8, 0.9, 18, 1.6, 0.2)
    c.join(parts, "tree_gulmohar")

    parts = []
    trunk(parts, m, 3.2, 0.2, 4, 0.22)
    canopy(parts, m, "purple", (0, 0, 5.6), 2.6, 2.6, 1.7, 38, 1.7, 0.35)
    canopy(parts, m, "leaf", (0, 0, 5.0), 2.0, 2.0, 1.1, 12, 1.4, 0.2)
    c.join(parts, "tree_jacaranda")

    parts = []
    trunk(parts, m, 2.4, 0.16, 4, 0.24)
    canopy(parts, m, "leaf", (0, 0, 4.3), 2.1, 2.1, 1.3, 20, 1.6, 0.3)
    canopy(parts, m, "yellow", (0, 0, 3.7), 2.0, 2.0, 1.1, 20, 1.2, 0.5)
    c.join(parts, "tree_amaltas")

    parts = []
    rings = []
    x = 0.0
    for i in range(10):
        h = i * 8.6 / 9
        x = 0.032 * i * i * 0.6
        radius = 0.2 - i * 0.009 + (0.015 if i % 2 else 0)
        rings.append([(x + radius * math.cos(k * math.tau / 7), radius * math.sin(k * math.tau / 7), h) for k in range(7)])
    parts.append(paint_uv(c.loft("palm_trunk", rings, m["foliage"], smooth=False), "palm_bark"))
    top = (x, 0, 8.6)
    fronds(parts, m, top, 11, 3.1, "frond")
    for k in range(4):
        a = k * math.tau / 4
        parts.append(paint_uv(c.sphere("coconut", 0.15, (top[0] + 0.19 * math.cos(a), 0.19 * math.sin(a), top[2] - 0.22), m["foliage"], subdiv=1), "coconut"))
    c.join(parts, "tree_palm")

    # Ashoka (false ashoka): the tall narrow column seen along Indian compound walls.
    parts = []
    parts.append(paint_uv(c.cylinder("trunk", 0.12, 1.6, (0, 0, 0.8), m["foliage"], segments=6, smooth=False), "bark"))
    for k in range(22):
        t = k / 21
        z = 1.5 + t * 5.8
        r = 1.15 * (1 - t ** 2) + 0.25
        a = k * 2.4
        for side in (0, math.pi):
            card(parts, m, "dark" if k % 3 else "leaf", (math.cos(a + side) * r * 0.35, math.sin(a + side) * r * 0.35, z), r * 1.35, (rnd.uniform(-0.2, 0.2), 0, a + side + math.pi / 2), 0.85)
    c.join(parts, "tree_ashoka")

    parts = []
    for k in range(4):
        x, y = rnd.uniform(-0.7, 0.7), rnd.uniform(-0.7, 0.7)
        h = rnd.uniform(1.6, 2.6)
        parts.append(paint_uv(c.cylinder("stem", 0.08, h, (x, y, h / 2), m["foliage"], segments=5, smooth=False), "coconut"))
        fronds(parts, m, (x, y, h), 5, 1.7, "banana", width=0.34, droop=(0.3, 0.6), lift=0.7)
    c.join(parts, "tree_banana")

    parts = []
    canopy(parts, m, "leaf", (0, 0, 0.45), 0.75, 0.75, 0.35, 6, 0.85, 0.1)
    canopy(parts, m, "bright", (0, 0, 0.55), 0.6, 0.6, 0.3, 4, 0.7, 0.1)
    c.join(parts, "bush")


def wheel(parts, m, x, y, r, w, segments=10):
    parts.append(c.cylinder("tyre", r, w, (x, y, r), m["tyre"], axis="X", segments=segments, smooth=False))
    parts.append(c.cylinder("hubcap", r * 0.55, w + 0.02, (x, y, r), m["chrome"], axis="X", segments=8, smooth=False))


def profile_body(name, profile, half_w, material, taper=None, bevel=0.06):
    """Extrude a side profile (y, z) across the width; taper narrows upper points."""
    rings = []
    for side in (-1, 1):
        rings.append([(side * half_w * (taper(z) if taper else 1), y, z) for y, z in profile])
    o = c.loft(name, rings, material, cap_start=True, cap_end=True, smooth=False)
    if bevel:
        mod = o.modifiers.new("b", "BEVEL")
        mod.width = bevel
        mod.segments = 1
        mod.limit_method = "ANGLE"
    return o


def car(m, name, prof, body, roof=None, half_w=0.86):
    length = prof[-1][0] - prof[0][0]
    parts = [profile_body("body", prof, half_w, body, lambda z: 1.0 if z < 1.05 else 0.84)]
    top = max(z for _, z in prof)
    gy = [y for y, z in prof if z >= top - 0.05]
    parts.append(c.box("side_glass", (half_w * 1.77, (gy[-1] - gy[0]) * 0.92, 0.36), (0, (gy[0] + gy[-1]) / 2, top - 0.23), m["glass"]))
    parts.append(c.box("front_glass", (half_w * 1.6, 0.05, 0.52), (0, gy[0] - 0.24, top - 0.24), m["glass"], rot=(-0.72, 0, 0)))
    parts.append(c.box("rear_glass", (half_w * 1.6, 0.05, 0.45), (0, gy[-1] + 0.2, top - 0.22), m["glass"], rot=(0.7, 0, 0)))
    if roof:
        parts.append(c.box("roof", (half_w * 1.62, gy[-1] - gy[0] + 0.1, 0.07), (0, (gy[0] + gy[-1]) / 2, top + 0.01), roof))
    for x in (-half_w + 0.06, half_w - 0.06):
        for y in (prof[0][0] + length * 0.19, prof[-1][0] - length * 0.19):
            wheel(parts, m, x, y, 0.33, 0.2)
    for x in (-half_w * 0.68, half_w * 0.68):
        parts.append(c.box("head", (0.3, 0.05, 0.13), (x, prof[0][0] - 0.01, 0.72), m["lamp"]))
        parts.append(c.box("tail", (0.26, 0.05, 0.13), (x, prof[-1][0] + 0.01, 0.82), m["red_lamp"]))
    parts.append(c.box("plate", (0.4, 0.04, 0.11), (0, prof[0][0] - 0.02, 0.5), m["white"]))
    c.join(parts, name)


def rider(parts, m, y, seat_z, shirt):
    parts.append(c.box("torso", (0.4, 0.28, 0.58), (0, y + 0.02, seat_z + 0.38), shirt, bevel=0.1, segments=1, rot=(0.18, 0, 0)))
    parts.append(c.sphere("helmet", 0.16, (0, y - 0.1, seat_z + 0.84), m["helmet"], subdiv=1))
    for x in (-0.11, 0.11):
        parts.append(c.box("thigh", (0.13, 0.5, 0.14), (x, y - 0.22, seat_z + 0.04), m["pants"], rot=(0.12, 0, 0)))
        parts.append(c.box("shin", (0.12, 0.13, 0.46), (x, y - 0.45, seat_z - 0.2), m["pants"]))
        parts.append(c.box("arm", (0.09, 0.5, 0.09), (x * 2.3, y - 0.26, seat_z + 0.45), shirt, rot=(-0.3, 0, 0)))


def vehicles(m):
    # Auto-rickshaw: yellow body, green trim and black hood.
    parts = [
        profile_body("auto_body", [(-1.25, 0.35), (-1.3, 0.75), (-0.95, 1.05), (-0.75, 1.05), (-0.6, 0.55), (0.15, 0.55), (0.15, 0.95), (1.25, 0.95), (1.3, 0.35)], 0.66, m["auto_yellow"]),
        profile_body("auto_hood", [(-0.95, 1.55), (-0.72, 1.82), (0.9, 1.84), (1.3, 1.55), (1.3, 0.95), (1.18, 0.95), (1.12, 1.55), (-0.75, 1.6)], 0.66, m["black"]),
        c.box("auto_green", (1.34, 1.1, 0.14), (0, 0.72, 0.9), m["green"]),
        c.box("windscreen", (1.1, 0.04, 0.55), (0, -0.87, 1.33), m["glass"], rot=(-0.22, 0, 0)),
        c.box("seat", (1.1, 0.4, 0.2), (0, 0.8, 0.95), m["black"]),
        c.box("lamp", (0.16, 0.06, 0.12), (0, -1.3, 0.82), m["lamp"]),
        c.box("tail", (0.9, 0.04, 0.08), (0, 1.31, 0.7), m["red_lamp"]),
    ]
    for x in (-0.62, 0.62):
        parts.append(c.box("post", (0.05, 0.05, 0.62), (x, -0.75, 1.3), m["black"]))
        wheel(parts, m, x, 0.85, 0.24, 0.13)
    wheel(parts, m, 0, -0.98, 0.24, 0.13)
    c.join(parts, "auto")

    car(m, "car_sedan", [(-2.2, 0.35), (-2.25, 0.75), (-1.55, 0.95), (-0.9, 1.0), (-0.45, 1.45), (0.85, 1.45), (1.45, 1.05), (2.2, 0.98), (2.25, 0.4)], m["tint"])
    car(m, "car_hatch", [(-1.8, 0.35), (-1.85, 0.8), (-1.2, 1.0), (-0.6, 1.55), (1.45, 1.55), (1.8, 1.1), (1.85, 0.4)], m["tint"])
    car(m, "car_suv", [(-2.25, 0.4), (-2.3, 1.0), (-1.55, 1.15), (-1.05, 1.82), (2.05, 1.82), (2.3, 1.2), (2.3, 0.45)], m["tint"], half_w=0.93)
    car(m, "taxi_mumbai", [(-2.0, 0.35), (-2.05, 0.75), (-1.4, 0.95), (-0.85, 1.02), (-0.5, 1.52), (0.9, 1.52), (1.45, 1.08), (1.95, 0.98), (2.0, 0.4)], m["taxi_black"], roof=m["taxi_yellow"], half_w=0.8)

    # Kolkata's rounded yellow Ambassador taxi.
    prof = [(-2.15, 0.4), (-2.2, 0.85), (-1.9, 1.1), (-1.0, 1.15), (-0.55, 1.62), (0.2, 1.75), (0.95, 1.62), (1.45, 1.2), (2.05, 1.05), (2.15, 0.45)]
    parts = [profile_body("body", prof, 0.84, m["taxi_yellow"], lambda z: 1.0 if z < 1.15 else 0.82, 0.12)]
    parts.append(c.box("stripe", (1.7, 4.0, 0.1), (0, 0, 0.78), m["black"]))
    parts.append(c.box("side_glass", (1.4, 1.45, 0.34), (0, 0.2, 1.42), m["glass"]))
    parts.append(c.box("sign", (0.45, 0.2, 0.14), (0, 0.15, 1.82), m["white"]))
    for x in (-0.78, 0.78):
        for y in (-1.45, 1.35):
            wheel(parts, m, x, y, 0.33, 0.18)
    for x in (-0.55, 0.55):
        parts.append(c.cylinder("headlamp", 0.11, 0.06, (x, -2.2, 0.82), m["lamp"], axis="Y", segments=8, smooth=False))
        parts.append(c.box("tail", (0.2, 0.05, 0.2), (x, 2.17, 0.8), m["red_lamp"]))
    c.join(parts, "taxi_kolkata")

    parts = [
        c.box("bus_body", (2.55, 10.6, 2.55), (0, 0, 1.75), m["tint"], bevel=0.22, segments=1),
        c.box("bus_top", (2.45, 10.4, 0.2), (0, 0, 3.1), m["white"], bevel=0.08, segments=1),
        c.box("bus_windows", (2.57, 9.2, 0.85), (0, 0.35, 2.3), m["glass"]),
        c.box("bus_front", (2.35, 0.06, 1.35), (0, -5.29, 2.1), m["glass"]),
        c.box("bus_board", (1.6, 0.07, 0.25), (0, -5.3, 2.9), m["board"]),
        c.box("bus_stripe", (2.58, 10.62, 0.16), (0, 0, 1.55), m["white"]),
        c.box("bus_door", (0.04, 1.2, 2.0), (-1.29, -3.9, 1.5), m["glass"]),
        c.box("bus_bumper", (2.5, 10.7, 0.25), (0, 0, 0.62), m["black"]),
    ]
    for x in (-0.9, 0.9):
        parts.append(c.box("head", (0.35, 0.05, 0.16), (x, -5.31, 0.9), m["lamp"]))
        parts.append(c.box("tail", (0.3, 0.05, 0.2), (x, 5.31, 1.0), m["red_lamp"]))
    for x in (-1.12, 1.12):
        for y in (-3.6, 3.3):
            wheel(parts, m, x, y, 0.5, 0.3)
    c.join(parts, "bus")

    parts = [
        c.box("cab", (2.3, 2.1, 1.9), (0, -2.3, 1.7), m["tint"], bevel=0.25, segments=1),
        c.box("cab_glass", (2.32, 0.6, 0.7), (0, -3.05, 2.15), m["glass"]),
        c.box("cargo", (2.4, 4.2, 1.5), (0, 0.95, 1.85), m["canvas"], bevel=0.1, segments=1),
        c.box("chassis", (2.1, 6.4, 0.25), (0, -0.2, 0.9), m["black"]),
    ]
    for x in (-0.8, 0.8):
        parts.append(c.box("head", (0.3, 0.05, 0.14), (x, -3.37, 1.0), m["lamp"]))
        parts.append(c.box("tail", (0.2, 0.05, 0.14), (x, 3.06, 1.0), m["red_lamp"]))
    for x in (-1.05, 1.05):
        for y in (-2.5, 1.3, 2.5):
            wheel(parts, m, x, y, 0.5, 0.3)
    c.join(parts, "truck")

    # Small goods carrier.
    parts = [
        c.box("cab", (1.5, 1.3, 1.25), (0, -1.45, 1.15), m["tint"], bevel=0.2, segments=1),
        c.box("cab_glass", (1.52, 0.4, 0.5), (0, -1.95, 1.45), m["glass"]),
        c.box("bed", (1.55, 2.2, 0.12), (0, 0.45, 0.72), m["black"]),
        c.box("sides", (1.55, 2.2, 0.35), (0, 0.45, 0.95), m["tint"]),
        c.box("load", (1.3, 1.8, 0.4), (0, 0.45, 1.3), m["canvas"], bevel=0.1, segments=1),
    ]
    for x in (-0.55, 0.55):
        parts.append(c.box("head", (0.22, 0.05, 0.11), (x, -2.11, 0.75), m["lamp"]))
        parts.append(c.box("tail", (0.15, 0.05, 0.1), (x, 1.56, 0.85), m["red_lamp"]))
        for y in (-1.5, 0.95):
            wheel(parts, m, x * 1.2, y, 0.28, 0.16)
    c.join(parts, "tempo")

    parts = [
        profile_body("scooter_body", [(-0.75, 0.3), (-0.72, 0.95), (-0.5, 0.9), (-0.3, 0.45), (0.2, 0.45), (0.3, 0.8), (0.85, 0.75), (0.8, 0.35)], 0.17, m["tint"], bevel=0.04),
        c.box("seat", (0.26, 0.65, 0.1), (0, 0.45, 0.84), m["black"]),
        c.box("handle", (0.62, 0.05, 0.05), (0, -0.66, 1.1), m["black"]),
        c.box("lamp", (0.14, 0.05, 0.1), (0, -0.78, 0.98), m["lamp"]),
        c.box("tail", (0.1, 0.04, 0.08), (0, 0.87, 0.72), m["red_lamp"]),
    ]
    rider(parts, m, 0.3, 0.86, m["shirt"])
    for y in (-0.62, 0.68):
        wheel(parts, m, 0, y, 0.23, 0.1)
    c.join(parts, "scooter")

    parts = [
        c.box("frame", (0.14, 1.2, 0.22), (0, 0.05, 0.6), m["black"]),
        c.box("tank", (0.3, 0.5, 0.24), (0, -0.15, 0.82), m["tint"], bevel=0.08, segments=1),
        c.box("seat", (0.24, 0.62, 0.1), (0, 0.35, 0.84), m["black"]),
        c.box("fork", (0.1, 0.1, 0.75), (0, -0.62, 0.66), m["chrome"], rot=(-0.42, 0, 0)),
        c.box("handle", (0.66, 0.05, 0.05), (0, -0.48, 1.06), m["black"]),
        c.box("lamp", (0.16, 0.1, 0.14), (0, -0.62, 0.95), m["lamp"]),
        c.box("tail", (0.1, 0.05, 0.08), (0, 0.74, 0.82), m["red_lamp"]),
    ]
    rider(parts, m, 0.2, 0.9, m["shirt2"])
    for y in (-0.68, 0.68):
        wheel(parts, m, 0, y, 0.31, 0.1, 12)
    c.join(parts, "bike")

    # Battery e-rickshaw with an open frame and coloured roof.
    parts = [
        profile_body("er_body", [(-1.1, 0.4), (-1.15, 0.85), (-0.85, 0.95), (-0.65, 0.5), (1.2, 0.5), (1.25, 0.9), (1.2, 0.95), (-0.6, 0.6)], 0.55, m["tint"], bevel=0.03),
        c.box("roof", (1.16, 2.0, 0.09), (0, 0.22, 1.86), m["tint"], bevel=0.03, segments=1),
        c.box("seat", (1.0, 0.35, 0.16), (0, 0.85, 0.85), m["black"]),
        c.box("seat2", (1.0, 0.3, 0.16), (0, 0.0, 0.85), m["black"]),
        c.box("lamp", (0.14, 0.06, 0.1), (0, -1.16, 0.75), m["lamp"]),
        c.box("tail", (0.8, 0.04, 0.07), (0, 1.26, 0.62), m["red_lamp"]),
    ]
    for x in (-0.54, 0.54):
        for y in (-0.62, 1.12):
            parts.append(c.box("post", (0.04, 0.04, 1.0), (x, y, 1.33), m["chrome"]))
        wheel(parts, m, x, 0.85, 0.26, 0.1)
    wheel(parts, m, 0, -0.92, 0.24, 0.1)
    c.join(parts, "erickshaw")


def people(m):
    def head(parts, z, y=0.0, bun=False):
        parts.append(c.cylinder("neck", 0.05, 0.09, (0, y, z - 0.13), m["skin"], segments=6, smooth=False))
        parts.append(c.sphere("head", 0.108, (0, y, z), m["skin"], subdiv=1, scale=(0.95, 1, 1.12)))
        parts.append(c.sphere("hair", 0.118, (0, y + 0.024, z + 0.042), m["hair"], subdiv=1, scale=(1, 1.02, 0.84)))
        if bun:
            parts.append(c.sphere("bun", 0.07, (0, y + 0.12, z - 0.05), m["hair"], subdiv=1))

    def torso(parts, z, material, y=0.0, width=1.0, lean=0.0):
        """Waist to shoulders as a tapered tube, z being the hip height."""
        rings = []
        for dz, rx, ry in ((0.0, 0.15, 0.1), (0.2, 0.15, 0.105), (0.42, 0.19, 0.115), (0.52, 0.18, 0.1), (0.58, 0.07, 0.06)):
            rings.append([(rx * width * math.cos(k * math.tau / 8), y + ry * math.sin(k * math.tau / 8) + lean * dz, z + dz) for k in range(8)])
        parts.append(c.loft("torso", rings, material, cap_start=True, cap_end=True, smooth=False))

    parts = []
    for x in (-0.095, 0.095):
        parts.append(c.cylinder("leg", 0.075, 0.84, (x, 0, 0.45), m["pants"], segments=6, radius2=0.085, smooth=False))
        parts.append(c.box("shoe", (0.11, 0.24, 0.07), (x, -0.04, 0.035), m["shoe"]))
        parts.append(c.box("arm", (0.08, 0.1, 0.58), (x * 2.45, 0, 1.13), m["tint"], rot=(0, -x * 0.7, 0)))
        parts.append(c.box("hand", (0.06, 0.07, 0.1), (x * 2.85, 0, 0.8), m["skin"]))
    torso(parts, 0.86, m["tint"])
    head(parts, 1.63)
    c.join(parts, "person_a")

    parts = [
        c.cylinder("kurta", 0.23, 0.8, (0, 0, 0.66), m["tint"], segments=8, radius2=0.14, smooth=False),
        c.box("dupatta", (0.09, 0.03, 0.8), (0.07, -0.13, 1.05), m["scarf"], rot=(0, -0.2, 0)),
    ]
    torso(parts, 0.9, m["tint"], width=0.9)
    for x in (-0.07, 0.07):
        parts.append(c.box("foot", (0.09, 0.15, 0.26), (x, 0, 0.13), m["pants"]))
        parts.append(c.box("arm", (0.07, 0.09, 0.56), (x * 3.3, 0, 1.13), m["skin"], rot=(0, -x * 1.3, 0)))
    head(parts, 1.63, bun=True)
    c.join(parts, "person_b")

    # Seated passengers: origin on the floor below a 0.46 m bench, facing -Y.
    for name, female in (("sit_a", False), ("sit_b", True)):
        legs = m["tint"] if female else m["pants"]
        parts = [c.box("hips", (0.32, 0.26, 0.14), (0, 0.05, 0.55), legs)]
        torso(parts, 0.6, m["tint"], y=0.08, width=0.9 if female else 1.0, lean=0.02)
        for x in (-0.085, 0.085):
            parts.append(c.box("thigh", (0.13, 0.42, 0.13), (x, -0.16, 0.55), legs))
            parts.append(c.box("shin", (0.11, 0.12, 0.46), (x, -0.34, 0.27), legs if female else m["pants"]))
            parts.append(c.box("shoe", (0.1, 0.21, 0.07), (x, -0.39, 0.035), m["shoe"]))
            parts.append(c.box("upper_arm", (0.075, 0.09, 0.31), (x * 2.45, 0.08, 0.96), m["skin"] if female else m["tint"], rot=(0.12, 0, 0)))
            parts.append(c.box("forearm", (0.065, 0.25, 0.065), (x * 1.85, -0.07, 0.79), m["skin"], rot=(-0.2, 0, -x * 2.2)))
        if not female:
            parts.append(c.box("phone", (0.08, 0.025, 0.14), (0, -0.2, 0.86), m["shoe"], rot=(-0.7, 0, 0)))
        else:
            parts.append(c.box("bag", (0.24, 0.16, 0.18), (0, -0.13, 0.71), m["scarf"], bevel=0.05, segments=1))
        head(parts, 1.33, 0.07, female)
        c.join(parts, f"person_{name}")


def street(m):
    parts = [
        c.cylinder("tank", 0.62, 1.25, (0, 0, 1.15), m["tank"], segments=10, smooth=False),
        c.cylinder("lid", 0.25, 0.1, (0, 0, 1.83), m["tank"], segments=8, smooth=False),
        c.box("stand", (1.2, 1.2, 0.5), (0, 0, 0.27), m["concrete"]),
    ]
    for z in (0.8, 1.45):
        parts.append(c.cylinder("rib", 0.645, 0.06, (0, 0, z), m["tank"], segments=10, smooth=False))
    c.join(parts, "water_tank")

    parts = [
        c.cylinder("pole", 0.1, 8.0, (0, 0, 4.0), m["steel"], segments=6, radius2=0.06, smooth=False),
        c.box("arm", (1.6, 0.07, 0.07), (0.75, 0, 8.0), m["steel"]),
        c.box("head", (0.6, 0.26, 0.12), (1.6, 0, 7.98), m["black"]),
        c.box("glow", (0.45, 0.2, 0.04), (1.6, 0, 7.9), m["street_glow"]),
    ]
    c.join(parts, "streetlight")

    parts = [c.cylinder("post", 0.14, 6.0, (x, 0, 3.0), m["steel"], segments=8, smooth=False) for x in (-2.2, 2.2)]
    parts.append(c.box("back", (6.4, 0.16, 3.4), (0, 0.04, 7.4), m["black"]))
    face = [(-3.1, -0.06, 5.8), (3.1, -0.06, 5.8), (3.1, -0.06, 9.0), (-3.1, -0.06, 9.0)]
    parts.append(c.obj("face", face, [(0, 1, 2, 3)], m["billboard"], uvs=[(0, 0), (1, 0), (1, 1), (0, 1)]))
    c.join(parts, "billboard")

    # Concrete power pole with crossarms; wires are strung in game at 8.6 m and 7.9 m.
    parts = [
        c.cylinder("pole", 0.16, 9.0, (0, 0, 4.5), m["concrete"], segments=6, radius2=0.11, smooth=False),
        c.box("arm", (1.5, 0.08, 0.08), (0, 0, 8.55), m["steel"]),
        c.box("arm2", (1.0, 0.08, 0.08), (0, 0, 7.85), m["steel"]),
        c.box("transformer_plate", (0.5, 0.06, 0.4), (0, -0.16, 3.0), m["white"]),
    ]
    for x, z in ((-0.7, 8.66), (0, 8.66), (0.7, 8.66), (-0.45, 7.96), (0.45, 7.96)):
        parts.append(c.box("insulator", (0.07, 0.07, 0.12), (x, 0, z), m["ceramic"]))
    c.join(parts, "power_pole")

    parts = [
        c.cylinder("pole", 0.09, 4.2, (0, 0, 2.1), m["black"], segments=6, smooth=False),
        c.box("housing", (0.34, 0.28, 1.0), (0, 0, 4.6), m["black"]),
    ]
    for z, key in ((4.9, "signal_red"), (4.6, "signal_amber"), (4.3, "signal_green")):
        parts.append(c.box("lens", (0.18, 0.04, 0.18), (0, -0.155, z), m[key]))
    c.join(parts, "traffic_signal")

    parts = [c.box("post", (0.1, 0.1, 2.6), (x, 0.7, 1.3), m["steel"]) for x in (-1.9, 1.9)]
    parts += [
        c.box("roof", (4.4, 1.8, 0.12), (0, 0.15, 2.66), m["shelter"], bevel=0.04, segments=1),
        c.box("panel", (3.9, 0.06, 1.5), (0, 0.72, 1.55), m["shelter"]),
        c.box("bench", (3.2, 0.4, 0.08), (0, 0.45, 0.5), m["steel"]),
        c.box("leg", (0.08, 0.3, 0.46), (-1.4, 0.45, 0.23), m["steel"]),
        c.box("leg", (0.08, 0.3, 0.46), (1.4, 0.45, 0.23), m["steel"]),
    ]
    ad = [(-1.2, 0.68, 0.85), (1.2, 0.68, 0.85), (1.2, 0.68, 2.15), (-1.2, 0.68, 2.15)]
    parts.append(c.obj("ad", ad, [(0, 1, 2, 3)], m["billboard"], uvs=[(0, 0), (1, 0), (1, 1), (0, 1)]))
    c.join(parts, "bus_shelter")

    # Hawker pushcart with fruit and an umbrella.
    parts = [
        c.box("bed", (1.6, 0.9, 0.12), (0, 0, 0.82), m["wood"]),
        c.box("rim", (1.66, 0.96, 0.08), (0, 0, 0.92), m["wood_dark"]),
        c.cylinder("stick", 0.025, 1.4, (0.55, 0.3, 1.55), m["steel"], segments=5, smooth=False),
        c.cylinder("umbrella", 1.05, 0.4, (0.55, 0.3, 2.3), m["umbrella"], segments=8, radius2=0.04, smooth=False),
    ]
    for x in (-0.55, 0.55):
        for y in (-0.5, 0.5):
            parts.append(c.cylinder("cartwheel", 0.34, 0.05, (x, y, 0.34), m["tyre"], axis="Y", segments=10, smooth=False))
    fruit = [m["fruit_orange"], m["fruit_green"], m["fruit_yellow"], m["fruit_red"]]
    for i in range(4):
        for j in range(3):
            parts.append(c.sphere("fruit", 0.14, (-0.56 + i * 0.37, -0.25 + j * 0.25, 1.02), fruit[(i + j) % 4], subdiv=1, scale=(1.2, 1.1, 0.8)))
    c.join(parts, "cart")

    # A small South Indian temple with a painted, tiered gopuram.
    parts = [c.box("base", (7, 7, 3.2), (0, 0, 1.6), m["temple_white"], bevel=0.1, segments=1)]
    colors = ["temple_a", "temple_b", "temple_c", "temple_a", "temple_b"]
    z, w = 3.2, 6.2
    for key in colors:
        parts.append(c.box("tier", (w, w * 0.8, 0.9), (0, 0, z + 0.45), m[key], bevel=0.12, segments=1))
        parts.append(c.box("cornice", (w + 0.35, w * 0.8 + 0.35, 0.18), (0, 0, z + 0.95), m["temple_white"]))
        z += 1.04
        w -= 0.9
    parts.append(c.cylinder("barrel", 0.65, 2.0, (0, 0, z + 0.45), m["temple_gold"], axis="X", segments=10, smooth=False))
    for x in (-0.6, 0, 0.6):
        parts.append(c.cylinder("kalash", 0.12, 0.55, (x, 0, z + 1.25), m["temple_gold"], segments=6, radius2=0.01, smooth=False))
    parts.append(c.box("door", (1.4, 0.1, 2.2), (0, -3.52, 1.1), m["door_wood"]))
    c.join(parts, "temple")

    parts = [c.box("base", (8, 7, 4.2), (0, 0, 2.1), m["mosque_white"], bevel=0.08, segments=1),
             c.box("parapet", (8.3, 7.3, 0.35), (0, 0, 4.35), m["mosque_green"])]

    def dome(x, y, z, r):
        rings = []
        for k in range(5):
            a = k / 5 * math.pi / 2
            rr = r * math.cos(a) * (1.08 if k == 1 else 1)
            rings.append([(x + rr * math.cos(i * math.tau / 12), y + rr * math.sin(i * math.tau / 12), z + r * 1.15 * math.sin(a)) for i in range(12)])
        parts.append(c.loft("dome", rings, m["mosque_dome"], cap_end=True, smooth=True))
        parts.append(c.cylinder("finial", 0.06, 0.7, (x, y, z + r * 1.15 + 0.3), m["temple_gold"], segments=5, radius2=0.01, smooth=False))

    parts.append(c.cylinder("drum", 1.9, 0.8, (0, 0, 4.9), m["mosque_white"], segments=12, smooth=False))
    dome(0, 0, 5.3, 1.9)
    for x in (-3.3, 3.3):
        for y in (-2.8, 2.8):
            dome(x, y, 4.5, 0.55)
    for x in (-4.3, 4.3):
        parts.append(c.cylinder("minaret", 0.42, 9.0, (x, -3.6, 4.5), m["mosque_white"], segments=8, radius2=0.34, smooth=False))
        parts.append(c.cylinder("balcony", 0.62, 0.2, (x, -3.6, 8.0), m["mosque_green"], segments=8, smooth=False))
        dome(x, -3.6, 9.0, 0.45)
    for x in (-2.4, 0, 2.4):
        parts.append(c.box("arch", (1.4, 0.08, 2.4), (x, -3.52, 1.2), m["door_wood"] if x == 0 else m["glass"], bevel=0.45, segments=2))
    c.join(parts, "mosque")

    parts = [c.box("nave", (6, 9, 4.5), (0, 1.0, 2.25), m["church_cream"])]
    gable = [(-3.2, 4.5), (3.2, 4.5), (0, 6.6)]
    rings = [[(x, y, z) for x, z in gable] for y in (-3.6, 5.6)]
    parts.append(c.loft("roof", rings, m["terracotta"], cap_start=True, cap_end=True, smooth=False))
    parts.append(c.box("tower", (2.4, 2.4, 9.0), (0, -4.2, 4.5), m["church_cream"]))
    parts.append(c.cylinder("spire", 1.7, 3.2, (0, -4.2, 10.6), m["terracotta"], segments=4, radius2=0.02, smooth=False))
    parts.append(c.box("cross", (0.12, 0.12, 1.2), (0, -4.2, 12.6), m["steel"]))
    parts.append(c.box("cross_arm", (0.7, 0.12, 0.12), (0, -4.2, 12.8), m["steel"]))
    parts.append(c.box("door", (1.2, 0.08, 2.4), (0, -5.42, 1.2), m["door_wood"]))
    for y in (-1.5, 1.0, 3.5):
        for x in (-3.02, 3.02):
            parts.append(c.box("window", (0.06, 0.8, 1.8), (x, y, 2.5), m["glass"], bevel=0.02, segments=1))
    c.join(parts, "church")


def build():
    c.reset()
    m = {
        "tint": c.mat("tint", (0.85, 0.85, 0.87), metallic=0.3, roughness=0.35),
        "foliage": c.mat("foliage", (0.8, 0.8, 0.8), roughness=0.85),
        "tyre": c.mat("tyre", (0.05, 0.05, 0.05), roughness=0.9),
        "chrome": c.mat("chrome", (0.8, 0.8, 0.82), metallic=1.0, roughness=0.25),
        "glass": c.mat("car_glass", (0.08, 0.1, 0.13), metallic=0.8, roughness=0.08),
        "black": c.mat("black_trim", (0.04, 0.04, 0.045), roughness=0.6),
        "lamp": c.mat("head_lamp", (1, 0.97, 0.85), emissive=(1, 0.94, 0.8), strength=2.5),
        "red_lamp": c.mat("tail_lamp", (0.8, 0.05, 0.02), emissive=(1, 0.05, 0.02), strength=2.0),
        "board": c.mat("board_lamp", (0.9, 0.55, 0.1), emissive=(1, 0.55, 0.05), strength=1.0),
        "auto_yellow": c.mat("auto_yellow", (0.98, 0.75, 0.02), metallic=0.2, roughness=0.35),
        "green": c.mat("auto_green", (0.05, 0.45, 0.2), roughness=0.4),
        "taxi_black": c.mat("taxi_black", (0.03, 0.03, 0.035), metallic=0.3, roughness=0.3),
        "taxi_yellow": c.mat("taxi_yellow", (0.96, 0.72, 0.03), metallic=0.2, roughness=0.3),
        "white": c.mat("vehicle_white", (0.93, 0.93, 0.92), roughness=0.35),
        "canvas": c.mat("truck_canvas", (0.55, 0.43, 0.25), roughness=0.9),
        "pants": c.mat("pants", (0.16, 0.19, 0.28), roughness=0.85),
        "shoe": c.mat("shoe", (0.07, 0.05, 0.04), roughness=0.7),
        "scarf": c.mat("scarf", (0.93, 0.78, 0.45), roughness=0.8),
        "shirt": c.mat("rider_shirt", (0.55, 0.12, 0.1), roughness=0.8),
        "shirt2": c.mat("rider_shirt2", (0.12, 0.3, 0.55), roughness=0.8),
        "skin": c.mat("skin", (0.66, 0.46, 0.33), roughness=0.7),
        "hair": c.mat("hair", (0.05, 0.035, 0.03), roughness=0.6),
        "helmet": c.mat("helmet", (0.1, 0.1, 0.11), metallic=0.4, roughness=0.25),
        "tank": c.mat("tank_black", (0.07, 0.07, 0.08), roughness=0.45),
        "concrete": c.mat("prop_concrete", (0.6, 0.58, 0.55), roughness=0.9),
        "ceramic": c.mat("ceramic", (0.55, 0.3, 0.2), roughness=0.3),
        "steel": c.mat("prop_steel", (0.6, 0.62, 0.65), metallic=0.8, roughness=0.4),
        "shelter": c.mat("shelter_blue", (0.1, 0.35, 0.6), metallic=0.3, roughness=0.45),
        "wood": c.mat("wood", (0.55, 0.34, 0.16), roughness=0.8),
        "wood_dark": c.mat("wood_dark", (0.36, 0.2, 0.1), roughness=0.8),
        "umbrella": c.mat("umbrella", (0.82, 0.18, 0.15), roughness=0.7),
        "fruit_orange": c.mat("fruit_orange", (0.95, 0.52, 0.05), roughness=0.6),
        "fruit_green": c.mat("fruit_green", (0.35, 0.55, 0.12), roughness=0.6),
        "fruit_yellow": c.mat("fruit_yellow", (0.93, 0.8, 0.15), roughness=0.6),
        "fruit_red": c.mat("fruit_red", (0.75, 0.1, 0.08), roughness=0.5),
        "signal_red": c.mat("signal_lamp_red", (0.9, 0.1, 0.05), emissive=(1, 0.08, 0.02), strength=1.6),
        "signal_amber": c.mat("signal_lamp_amber", (0.35, 0.22, 0.02), roughness=0.3),
        "signal_green": c.mat("signal_lamp_green", (0.05, 0.3, 0.12), roughness=0.3),
        "street_glow": c.mat("lamp_glow", (1.0, 0.9, 0.65), emissive=(1.0, 0.8, 0.45), strength=4),
        "billboard": c.mat("billboard_face", (0.9, 0.9, 0.9), roughness=0.5),
        "temple_white": c.mat("temple_white", (0.93, 0.9, 0.82), roughness=0.7),
        "temple_a": c.mat("temple_pink", (0.86, 0.33, 0.35), roughness=0.6),
        "temple_b": c.mat("temple_blue", (0.16, 0.45, 0.62), roughness=0.6),
        "temple_c": c.mat("temple_yellow", (0.94, 0.7, 0.18), roughness=0.6),
        "temple_gold": c.mat("temple_gold", (0.95, 0.73, 0.25), metallic=0.9, roughness=0.3),
        "door_wood": c.mat("door_wood", (0.35, 0.18, 0.08), roughness=0.7),
        "mosque_white": c.mat("mosque_white", (0.95, 0.94, 0.9), roughness=0.6),
        "mosque_green": c.mat("mosque_green", (0.1, 0.45, 0.28), roughness=0.5),
        "mosque_dome": c.mat("mosque_dome", (0.2, 0.55, 0.4), metallic=0.3, roughness=0.35),
        "church_cream": c.mat("church_cream", (0.93, 0.86, 0.68), roughness=0.75),
        "terracotta": c.mat("terracotta", (0.66, 0.3, 0.18), roughness=0.8),
    }
    m["foliage"].use_backface_culling = False
    trees(m)
    vehicles(m)
    people(m)
    street(m)
    c.export("props")
    if "--no-render" not in sys.argv:
        names = [o.name for o in bpy.context.collection.objects]
        for i, name in enumerate(names):
            bpy.data.objects[name].location = ((i % 8) * 9 - 32, (i // 8) * 9 - 10, 0)
        c.preview("props", (4, -52, 30), (0, 2, 2), lens=40, size=(1600, 900), samples=16)


build()
