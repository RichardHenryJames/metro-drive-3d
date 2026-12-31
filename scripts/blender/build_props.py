"""Street props for the city around the line: props.glb.

Each prop is a named root object at the origin. Parts using the "tint" material
get a per-instance colour in game.
"""
import math
import os
import sys
from random import Random

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
import common as c  # noqa: E402
import bpy  # noqa: E402

rnd = Random(7)


def leaf_image(name, base, size=256, leaves=260, frond=False):
    px = np.zeros((size, size, 4), dtype=np.float32)
    yy, xx = np.mgrid[0:size, 0:size]

    def leaf(cx, cy, ang, a, b, col):
        ca, sa = math.cos(ang), math.sin(ang)
        u = (xx - cx) * ca + (yy - cy) * sa
        v = -(xx - cx) * sa + (yy - cy) * ca
        m = (u / a) ** 2 + (v / b) ** 2 <= 1
        shade = 0.85 + 0.3 * np.clip(v[m] / b, -0.5, 0.5)
        px[m, 0] = col[0] * shade
        px[m, 1] = col[1] * shade
        px[m, 2] = col[2] * shade
        px[m, 3] = 1

    if frond:
        px[int(size * 0.48) : int(size * 0.52), :, :] = (base[0] * 0.6, base[1] * 0.6, base[2] * 0.5, 1)
        for i in range(8, size - 8, 9):
            length = size * 0.42 * math.sin(math.pi * (i / size) * 0.92 + 0.08)
            for side in (-1, 1):
                ang = side * 1.05
                leaf(i + 14, size / 2 + side * length / 2, ang, length / 2, 3.2, [k * rnd.uniform(0.8, 1.2) for k in base])
    else:
        for _ in range(leaves):
            r = math.sqrt(rnd.random()) * size * 0.45
            t = rnd.random() * math.tau
            col = [k * rnd.uniform(0.75, 1.25) for k in base]
            leaf(size / 2 + r * math.cos(t), size / 2 + r * math.sin(t), rnd.random() * math.pi, 11, 5.5, col)
    img = bpy.data.images.new(name, size, size, alpha=True)
    img.pixels = np.clip(px, 0, 1).ravel().tolist()
    img.pack()
    return img


def card(name, center, size, material, rot):
    s = size / 2
    o = c.obj(name, [(-s, 0, -s), (s, 0, -s), (s, 0, s), (-s, 0, s)], [(0, 1, 2, 3)], material, uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])
    o.location = center
    o.rotation_euler = rot
    return o


def canopy(parts, leaf_mat, center, rx, ry, rz, count, size):
    for _ in range(count):
        while True:
            x, y, z = rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)
            if x * x + y * y + z * z <= 1:
                break
        pos = (center[0] + x * rx, center[1] + y * ry, center[2] + z * rz)
        rot = (rnd.uniform(-0.9, 0.9), rnd.uniform(-0.6, 0.6), rnd.uniform(0, math.tau))
        parts.append(card("leaves", pos, size * rnd.uniform(0.8, 1.25), leaf_mat, rot))


def trunk(parts, bark, height, radius, branches):
    parts.append(c.cylinder("trunk", radius, height, (0, 0, height / 2), bark, segments=8, radius2=radius * 0.65))
    for k in range(branches):
        a = k * math.tau / branches + rnd.random()
        length = height * 0.75
        mid = (math.cos(a) * length * 0.32, math.sin(a) * length * 0.32, height + length * 0.22)
        b = c.cylinder("branch", radius * 0.35, length * 0.9, mid, bark, segments=6, radius2=radius * 0.15)
        b.rotation_euler = (math.cos(a + math.pi / 2) * 0.95, math.sin(a + math.pi / 2) * 0.95, 0)
        parts.append(b)


def trees(m):
    green = leaf_image("leaf_green", (0.2, 0.42, 0.13))
    bright = leaf_image("leaf_bright", (0.32, 0.5, 0.12))
    flower = leaf_image("leaf_flower", (0.86, 0.25, 0.07))
    frond = leaf_image("frond", (0.24, 0.45, 0.14), frond=True)
    lg = c.mat("leaf_rain", (1, 1, 1), roughness=0.85, image=green, clip=True)
    lb = c.mat("leaf_light", (1, 1, 1), roughness=0.85, image=bright, clip=True)
    lf = c.mat("leaf_gulmohar", (1, 1, 1), roughness=0.85, image=flower, clip=True)
    fr = c.mat("leaf_palm", (1, 1, 1), roughness=0.75, image=frond, clip=True)

    parts = []
    trunk(parts, m["bark"], 3.6, 0.32, 5)
    canopy(parts, lg, (0, 0, 6.4), 4.6, 4.6, 1.9, 90, 2.0)
    canopy(parts, lb, (0, 0, 7.2), 3.0, 3.0, 1.2, 30, 1.8)
    c.join(parts, "tree_rain")

    parts = []
    trunk(parts, m["bark"], 3.0, 0.22, 4)
    canopy(parts, lf, (0, 0, 5.2), 3.3, 3.3, 1.1, 60, 1.6)
    canopy(parts, lg, (0, 0, 4.6), 2.8, 2.8, 1.0, 35, 1.5)
    c.join(parts, "tree_gulmohar")

    parts = []
    rings = []
    x = 0.0
    for i in range(12):
        h = i * 8.6 / 11
        x = 0.022 * i * i * 0.6
        radius = 0.2 - i * 0.008 + (0.015 if i % 2 else 0)
        rings.append([(x + radius * math.cos(k * math.tau / 8), radius * math.sin(k * math.tau / 8), h) for k in range(8)])
    parts.append(c.loft("palm_trunk", rings, m["palm_bark"], smooth=False))
    top = (x, 0, 8.6)
    for k in range(10):
        a = k * math.tau / 10 + rnd.uniform(-0.2, 0.2)
        droop = rnd.uniform(0.25, 0.7)
        verts, faces, uvs = [], [], []
        segments = 4
        for s in range(segments + 1):
            t = s / segments
            r = 3.0 * t
            z = top[2] + 1.0 * math.sin(math.pi * t * 0.55) - droop * 2.2 * t * t
            w = 0.55 * (1 - t * 0.6)
            px, py = top[0] + math.cos(a) * r, top[1] + math.sin(a) * r
            nxv, nyv = -math.sin(a) * w, math.cos(a) * w
            verts += [(px + nxv, py + nyv, z - 0.12), (px - nxv, py - nyv, z - 0.12)]
        for s in range(segments):
            i0 = s * 2
            faces.append((i0, i0 + 2, i0 + 3, i0 + 1))
            u0, u1 = s / segments, (s + 1) / segments
            uvs += [(u0, 0), (u1, 0), (u1, 1), (u0, 1)]
        parts.append(c.obj("frond", verts, faces, fr, uvs=uvs))
    for k in range(4):
        a = k * math.tau / 4
        parts.append(c.sphere("coconut", 0.14, (top[0] + 0.18 * math.cos(a), 0.18 * math.sin(a), top[2] - 0.2), m["coconut"], subdiv=1))
    c.join(parts, "tree_palm")


def wheel(parts, m, x, y, r, w):
    parts.append(c.cylinder("tyre", r, w, (x, y, r), m["tyre"], axis="X", segments=14))
    parts.append(c.cylinder("hubcap", r * 0.55, w + 0.02, (x, y, r), m["chrome"], axis="X", segments=10))


def profile_body(name, profile, half_w, material, taper=None):
    """Extrude a side profile (y, z) across the width; taper narrows upper points."""
    rings = []
    for side in (-1, 1):
        rings.append([(side * half_w * (taper(z) if taper else 1), y, z) for y, z in profile])
    o = c.loft(name, rings, material, cap_start=True, cap_end=True, smooth=False)
    o.modifiers.new("b", "BEVEL").width = 0.07
    return o


def vehicles(m):
    # Auto-rickshaw: yellow body, green trim and black hood, front = -Y.
    parts = [
        profile_body("auto_body", [(-1.25, 0.35), (-1.3, 0.75), (-0.95, 1.05), (-0.75, 1.05), (-0.6, 0.55), (0.15, 0.55), (0.15, 0.95), (1.25, 0.95), (1.3, 0.35)], 0.66, m["auto_yellow"], lambda z: 1.0),
        profile_body("auto_hood", [(-0.95, 1.55), (-0.72, 1.82), (0.9, 1.84), (1.3, 1.55), (1.3, 0.95), (1.18, 0.95), (1.12, 1.55), (-0.75, 1.6)], 0.66, m["black"]),
        c.box("auto_green", (1.34, 1.1, 0.14), (0, 0.72, 0.9), m["green"]),
        c.box("windscreen", (1.1, 0.04, 0.55), (0, -0.87, 1.33), m["glass"], rot=(-0.22, 0, 0)),
        c.box("seat", (1.1, 0.4, 0.2), (0, 0.8, 0.95), m["black"], bevel=0.05),
        c.sphere("lamp", 0.09, (0, -1.28, 0.8), m["lamp"], subdiv=1),
    ]
    for x in (-0.62, 0.62):
        parts.append(c.cylinder("post", 0.03, 0.62, (x, -0.75, 1.3), m["black"], segments=6))
        wheel(parts, m, x, 0.85, 0.24, 0.13)
    wheel(parts, m, 0, -0.98, 0.24, 0.13)
    c.join(parts, "auto")

    for kind, prof in (
        ("car_sedan", [(-2.2, 0.35), (-2.25, 0.75), (-1.55, 0.95), (-0.9, 1.0), (-0.45, 1.45), (0.85, 1.45), (1.45, 1.05), (2.2, 0.98), (2.25, 0.4)]),
        ("car_hatch", [(-1.8, 0.35), (-1.85, 0.8), (-1.2, 1.0), (-0.6, 1.55), (1.45, 1.55), (1.8, 1.1), (1.85, 0.4)]),
    ):
        length = prof[-1][0] - prof[0][0]
        parts = [profile_body("body", prof, 0.88, m["tint"], lambda z: 1.0 if z < 1.05 else 0.84)]
        glass_prof = [(y, z) for y, z in prof if z > 0.9]
        top = max(z for _, z in prof)
        gy = [y for y, z in prof if z >= top - 0.05]
        parts.append(c.box("side_glass", (1.56, (gy[-1] - gy[0]) * 0.92, 0.34), (0, (gy[0] + gy[-1]) / 2, top - 0.23), m["glass"], bevel=0.05))
        parts.append(c.box("front_glass", (1.4, 0.05, 0.5), (0, gy[0] - 0.24, top - 0.24), m["glass"], rot=(-0.72, 0, 0)))
        parts.append(c.box("rear_glass", (1.4, 0.05, 0.45), (0, gy[-1] + 0.2, top - 0.22), m["glass"], rot=(0.7, 0, 0)))
        for x in (-0.82, 0.82):
            for y in (-length * 0.31, length * 0.31):
                wheel(parts, m, x, y, 0.33, 0.2)
        for x in (-0.6, 0.6):
            parts.append(c.box("head", (0.3, 0.05, 0.12), (x, prof[0][0] - 0.01, 0.72), m["lamp"]))
            parts.append(c.box("tail", (0.3, 0.05, 0.12), (x, prof[-1][0] + 0.0, 0.8), m["red_lamp"]))
        c.join(parts, kind)

    parts = [
        c.box("bus_body", (2.55, 10.6, 2.55), (0, 0, 1.75), m["tint"], bevel=0.22, segments=3),
        c.box("bus_top", (2.45, 10.4, 0.2), (0, 0, 3.1), m["white"], bevel=0.08),
        c.box("bus_windows", (2.57, 9.2, 0.85), (0, 0.35, 2.3), m["glass"]),
        c.box("bus_front", (2.35, 0.06, 1.35), (0, -5.29, 2.1), m["glass"]),
        c.box("bus_board", (1.6, 0.07, 0.25), (0, -5.3, 2.9), m["lamp"]),
        c.box("bus_stripe", (2.58, 10.62, 0.16), (0, 0, 1.55), m["white"]),
        c.box("bus_door", (0.04, 1.2, 2.0), (-1.29, -3.9, 1.5), m["glass"]),
    ]
    for x in (-1.12, 1.12):
        for y in (-3.6, 3.3):
            wheel(parts, m, x, y, 0.5, 0.3)
    c.join(parts, "bus")

    parts = [
        c.box("cab", (2.3, 2.1, 1.9), (0, -2.3, 1.7), m["tint"], bevel=0.25),
        c.box("cab_glass", (2.32, 0.6, 0.7), (0, -3.05, 2.15), m["glass"]),
        c.box("cargo", (2.4, 4.2, 1.5), (0, 0.95, 1.85), m["canvas"], bevel=0.1),
        c.box("chassis", (2.1, 6.4, 0.25), (0, -0.2, 0.9), m["black"]),
    ]
    for x in (-1.05, 1.05):
        for y in (-2.5, 1.3, 2.5):
            wheel(parts, m, x, y, 0.5, 0.3)
    c.join(parts, "truck")

    parts = [
        profile_body("scooter_body", [(-0.75, 0.3), (-0.72, 0.95), (-0.5, 0.9), (-0.3, 0.45), (0.2, 0.45), (0.3, 0.8), (0.85, 0.75), (0.8, 0.35)], 0.17, m["tint"]),
        c.box("seat", (0.26, 0.65, 0.1), (0, 0.45, 0.84), m["black"], bevel=0.04),
        c.box("handle", (0.62, 0.05, 0.05), (0, -0.66, 1.1), m["black"]),
        c.box("torso", (0.4, 0.3, 0.6), (0, 0.3, 1.25), m["shirt"], bevel=0.12, rot=(0.15, 0, 0)),
        c.sphere("helmet", 0.17, (0, 0.18, 1.72), m["helmet"], subdiv=2),
        c.box("legs", (0.34, 0.6, 0.18), (0, 0.05, 0.9), m["pants"], bevel=0.07),
        c.box("shins", (0.3, 0.16, 0.45), (0, -0.25, 0.68), m["pants"], bevel=0.06),
    ]
    for y in (-0.62, 0.68):
        wheel(parts, m, 0, y, 0.23, 0.1)
    c.join(parts, "scooter")


def people(m):
    parts = []
    for x in (-0.11, 0.11):
        parts.append(c.box("leg", (0.15, 0.18, 0.82), (x, 0, 0.41), m["pants"], bevel=0.05))
        parts.append(c.box("arm", (0.1, 0.13, 0.62), (x * 2.7, 0, 1.12), m["tint"], bevel=0.045, rot=(0, -x * 0.9, 0)))
    parts.append(c.box("torso", (0.43, 0.24, 0.64), (0, 0, 1.14), m["tint"], bevel=0.1))
    parts.append(c.sphere("head", 0.125, (0, 0, 1.62), m["skin"], subdiv=2))
    parts.append(c.sphere("hair", 0.132, (0, 0.025, 1.66), m["hair"], subdiv=2, scale=(1, 1, 0.85)))
    c.join(parts, "person_a")

    parts = [
        c.cylinder("kurta", 0.27, 0.95, (0, 0, 0.72), m["tint"], segments=12, radius2=0.16),
        c.box("chest", (0.36, 0.22, 0.42), (0, 0, 1.28), m["tint"], bevel=0.1),
        c.sphere("head", 0.12, (0, 0, 1.6), m["skin"], subdiv=2),
        c.sphere("hair", 0.14, (0, 0.035, 1.62), m["hair"], subdiv=2),
        c.sphere("bun", 0.075, (0, 0.14, 1.55), m["hair"], subdiv=1),
    ]
    for x in (-0.08, 0.08):
        parts.append(c.box("foot", (0.1, 0.14, 0.26), (x, 0, 0.13), m["pants"]))
        parts.append(c.box("arm", (0.085, 0.11, 0.6), (x * 3.0, 0, 1.13), m["skin"], bevel=0.04, rot=(0, -x * 1.2, 0)))
    c.join(parts, "person_b")


def street(m):
    parts = [
        c.cylinder("tank", 0.62, 1.25, (0, 0, 1.15), m["tank"], segments=14),
        c.cylinder("lid", 0.25, 0.1, (0, 0, 1.83), m["tank"], segments=12),
        c.box("stand", (1.2, 1.2, 0.5), (0, 0, 0.27), m["concrete"]),
    ]
    for z in (0.8, 1.15, 1.5):
        parts.append(c.cylinder("rib", 0.645, 0.05, (0, 0, z), m["tank"], segments=14))
    c.join(parts, "water_tank")

    parts = [
        c.cylinder("pole", 0.09, 8.0, (0, 0, 4.0), m["steel"], segments=8, radius2=0.06),
        c.box("arm", (1.6, 0.07, 0.07), (0.75, 0, 8.0), m["steel"]),
        c.box("head", (0.6, 0.26, 0.12), (1.6, 0, 7.98), m["black"], bevel=0.04),
        c.box("glow", (0.45, 0.2, 0.03), (1.6, 0, 7.9), m["street_glow"]),
    ]
    c.join(parts, "streetlight")

    parts = [c.cylinder("post", 0.14, 6.0, (x, 0, 3.0), m["steel"], segments=8) for x in (-2.2, 2.2)]
    parts.append(c.box("back", (6.4, 0.16, 3.4), (0, 0.04, 7.4), m["black"]))
    face = [(-3.1, -0.06, 5.8), (3.1, -0.06, 5.8), (3.1, -0.06, 9.0), (-3.1, -0.06, 9.0)]
    parts.append(c.obj("face", face, [(0, 1, 2, 3)], m["billboard"], uvs=[(0, 0), (1, 0), (1, 1), (0, 1)]))
    c.join(parts, "billboard")

    # A small South Indian temple with a painted, tiered gopuram.
    parts = [c.box("base", (7, 7, 3.2), (0, 0, 1.6), m["temple_white"], bevel=0.1)]
    colors = ["temple_a", "temple_b", "temple_c", "temple_a", "temple_b"]
    z, w = 3.2, 6.2
    for i, key in enumerate(colors):
        parts.append(c.box("tier", (w, w * 0.8, 0.9), (0, 0, z + 0.45), m[key], bevel=0.12))
        parts.append(c.box("cornice", (w + 0.35, w * 0.8 + 0.35, 0.18), (0, 0, z + 0.95), m["temple_white"], bevel=0.05))
        z += 1.04
        w -= 0.9
    parts.append(c.cylinder("barrel", 0.65, 2.0, (0, 0, z + 0.45), m["temple_gold"], axis="X", segments=16))
    for x in (-0.6, 0, 0.6):
        parts.append(c.cylinder("kalash", 0.12, 0.55, (x, 0, z + 1.25), m["temple_gold"], segments=10, radius2=0.01))
    parts.append(c.box("door", (1.4, 0.1, 2.2), (0, -3.52, 1.1), m["door_wood"]))
    c.join(parts, "temple")


def build():
    c.reset()
    m = {
        "tint": c.mat("tint", (0.85, 0.85, 0.87), metallic=0.3, roughness=0.35),
        "bark": c.mat("bark", (0.33, 0.24, 0.17), roughness=0.95),
        "palm_bark": c.mat("palm_bark", (0.45, 0.38, 0.3), roughness=0.95),
        "coconut": c.mat("coconut", (0.35, 0.45, 0.15), roughness=0.6),
        "tyre": c.mat("tyre", (0.05, 0.05, 0.05), roughness=0.9),
        "chrome": c.mat("chrome", (0.8, 0.8, 0.82), metallic=1.0, roughness=0.25),
        "glass": c.mat("car_glass", (0.08, 0.1, 0.13), metallic=0.8, roughness=0.08),
        "black": c.mat("black_trim", (0.04, 0.04, 0.045), roughness=0.6),
        "lamp": c.mat("head_lamp", (1, 0.97, 0.85), emissive=(1, 0.94, 0.8), strength=0.6),
        "red_lamp": c.mat("tail_lamp", (0.8, 0.05, 0.02), emissive=(1, 0.05, 0.02), strength=0.5),
        "auto_yellow": c.mat("auto_yellow", (0.98, 0.75, 0.02), metallic=0.2, roughness=0.35),
        "green": c.mat("auto_green", (0.05, 0.45, 0.2), roughness=0.4),
        "white": c.mat("vehicle_white", (0.93, 0.93, 0.92), roughness=0.35),
        "canvas": c.mat("truck_canvas", (0.55, 0.43, 0.25), roughness=0.9),
        "pants": c.mat("pants", (0.16, 0.19, 0.28), roughness=0.85),
        "shirt": c.mat("rider_shirt", (0.55, 0.12, 0.1), roughness=0.8),
        "skin": c.mat("skin", (0.66, 0.46, 0.33), roughness=0.7),
        "hair": c.mat("hair", (0.05, 0.035, 0.03), roughness=0.6),
        "helmet": c.mat("helmet", (0.1, 0.1, 0.11), metallic=0.4, roughness=0.25),
        "tank": c.mat("tank_black", (0.07, 0.07, 0.08), roughness=0.45),
        "concrete": c.mat("prop_concrete", (0.6, 0.58, 0.55), roughness=0.9),
        "steel": c.mat("prop_steel", (0.6, 0.62, 0.65), metallic=0.8, roughness=0.4),
        "street_glow": c.mat("lamp_glow", (1.0, 0.9, 0.65), emissive=(1.0, 0.8, 0.45), strength=3),
        "billboard": c.mat("billboard_face", (0.9, 0.9, 0.9), roughness=0.5),
        "temple_white": c.mat("temple_white", (0.93, 0.9, 0.82), roughness=0.7),
        "temple_a": c.mat("temple_pink", (0.86, 0.33, 0.35), roughness=0.6),
        "temple_b": c.mat("temple_blue", (0.16, 0.45, 0.62), roughness=0.6),
        "temple_c": c.mat("temple_yellow", (0.94, 0.7, 0.18), roughness=0.6),
        "temple_gold": c.mat("temple_gold", (0.95, 0.73, 0.25), metallic=0.9, roughness=0.3),
        "door_wood": c.mat("door_wood", (0.35, 0.18, 0.08), roughness=0.7),
    }
    trees(m)
    vehicles(m)
    people(m)
    street(m)
    c.export("props")
    names = ["tree_rain", "tree_gulmohar", "tree_palm", "temple", "billboard", "streetlight", "bus", "truck", "car_sedan", "car_hatch", "auto", "scooter", "person_a", "person_b", "water_tank"]
    spots = [(-18, 8), (-8, 9), (0, 9), (10, 10), (18, 9), (23, 4), (-14, -1), (-9, -1), (-3, -2), (2, -2), (6.5, -2), (10, -2), (12, -2), (13.2, -2), (15.5, -1)]
    for name, (x, y) in zip(names, spots):
        bpy.data.objects[name].location = (x, y, 0)
    c.preview("props", (4, -34, 14), (2, 3, 3), lens=42, size=(1600, 900))


build()
