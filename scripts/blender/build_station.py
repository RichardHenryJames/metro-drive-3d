"""15 m station platform modules (platform on the left, +X) and the viaduct pier.

station.glb  elevated platform with canopy
station_ug.glb underground box platform
pier.glb     "pier_cap" (top at z=0) and "pier_column" (unit height, top at z=0)
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import common as c  # noqa: E402

LEN = 15.0
EDGE = 1.52
TOP = 1.12


def shared():
    return {
        "floor": c.mat("platform", (0.74, 0.72, 0.68), roughness=0.55),
        "tactile": c.mat("tactile", (0.96, 0.76, 0.05), roughness=0.6),
        "white": c.mat("white_paint", (0.93, 0.93, 0.9), roughness=0.5),
        "concrete": c.mat("concrete", (0.62, 0.61, 0.58), roughness=0.85),
        "dark": c.mat("station_dark", (0.16, 0.16, 0.17), roughness=0.8),
        "steel": c.mat("station_steel", (0.78, 0.8, 0.82), metallic=0.9, roughness=0.3),
        "accent": c.mat("accent", (0.95, 0.72, 0.0), metallic=0.2, roughness=0.4),
        "roof": c.mat("canopy", (0.82, 0.84, 0.86), metallic=0.55, roughness=0.42),
        "glass": c.mat("station_glass", (0.45, 0.62, 0.7), metallic=0.4, roughness=0.05, alpha=0.35),
        "light": c.mat("station_light", (1, 0.99, 0.95), emissive=(1, 0.96, 0.88), strength=2.0),
        "advert": c.mat("advert", (0.9, 0.9, 0.9), roughness=0.4),
        "sign": c.mat("sign", (0.05, 0.12, 0.28), emissive=(0.4, 0.45, 0.6), strength=0.3),
    }


def quad_sign(name, material, x, y0, y1, z0, z1, facing):
    """Vertical panel in the Y-Z plane; facing=-1 faces the track (towards -X)."""
    ya, yb = (y1, y0) if facing < 0 else (y0, y1)
    verts = [(x, ya, z0), (x, yb, z0), (x, yb, z1), (x, ya, z1)]
    return c.obj(name, verts, [(0, 1, 2, 3)], material, uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])


def platform(parts, m):
    parts.append(c.box("slab", (4.2, LEN, 0.28), (EDGE + 2.1, 0, TOP - 0.14), m["floor"]))
    parts.append(c.box("coping", (0.12, LEN, 0.08), (EDGE + 0.06, 0, TOP - 0.035), m["white"]))
    parts.append(c.box("tactile", (0.3, LEN, 0.012), (EDGE + 0.45, 0, TOP + 0.006), m["tactile"]))
    for k in range(-12, 13):
        parts.append(c.box("dot", (0.3, 0.035, 0.008), (EDGE + 0.45, k * 0.6, TOP + 0.015), m["tactile"]))
    parts.append(c.box("face", (0.12, LEN, TOP - 0.1), (EDGE + 0.18, 0, (TOP - 0.1) / 2 - 0.1), m["dark"]))


def bench(parts, m, x, y):
    for k in (-0.55, 0, 0.55):
        parts.append(c.box("seat", (0.46, 0.5, 0.06), (x, y + k, TOP + 0.45), m["steel"], bevel=0.02))
        parts.append(c.box("back", (0.06, 0.5, 0.42), (x + 0.24, y + k, TOP + 0.72), m["steel"], bevel=0.02, rot=(0, 0.18, 0)))
    for k in (-0.8, 0.8):
        parts.append(c.box("leg", (0.4, 0.06, 0.45), (x, y + k, TOP + 0.22), m["dark"]))


def elevated():
    c.reset()
    c._materials.clear()
    m = shared()
    parts = []
    platform(parts, m)
    back = EDGE + 4.15
    rear = [
        c.box("parapet", (0.14, LEN, 0.95), (back, 0, TOP + 0.47), m["concrete"]),
        c.box("rail_cap", (0.12, LEN, 0.07), (back, 0, TOP + 1.3), m["steel"], bevel=0.02),
        c.box("glass", (0.03, LEN - 0.1, 0.32), (back, 0, TOP + 1.1), m["glass"]),
        quad_sign("advert_0", m["advert"], back - 0.08, -5.9, -2.9, TOP + 0.1, TOP + 0.9, -1),
    ]
    c.join(rear, "station_back")
    for y in (-5.0, 5.0):
        parts.append(c.cylinder("column", 0.16, 4.35, (back - 0.55, y, TOP + 2.17), m["accent"], segments=16, radius2=0.11))
        parts.append(c.box("column_foot", (0.45, 0.45, 0.1), (back - 0.55, y, TOP + 0.05), m["dark"], bevel=0.02))
        for dx, ang in ((-1.55, -0.62), (0.75, 0.55)):
            parts.append(c.box("brace", (0.09, 0.14, 2.0), (back - 0.55 + dx * 0.55, y, TOP + 3.95), m["accent"], rot=(0, ang, 0)))
    # Curved canopy with ribs and light strips underneath.
    xs = [EDGE - 0.55 + i * 0.55 for i in range(11)]
    top = [(x, 5.55 + 0.55 * math.sin(math.pi * (x - xs[0]) / (xs[-1] - xs[0]))) for x in xs]
    rings = [[(x, y, z) for x, z in top] + [(x, y, z - 0.07) for x, z in reversed(top)] for y in (-LEN / 2, LEN / 2)]
    parts.append(c.loft("canopy", rings, m["roof"], smooth=False))
    for y in (-7.45, -2.5, 2.5, 7.45):
        ring = [[(x, yy, z - 0.07) for x, z in top] + [(x, yy, z - 0.16) for x, z in reversed(top)] for yy in (y - 0.05, y + 0.05)]
        parts.append(c.loft("rib", ring, m["accent"], smooth=False))
    for x in (2.2, 4.4):
        z = 5.5 + 0.55 * math.sin(math.pi * (x - xs[0]) / (xs[-1] - xs[0])) - 0.12
        parts.append(c.box("strip", (0.14, 6.0, 0.05), (x, 0, z), m["light"]))
    bench(parts, m, back - 1.05, 0.0)
    parts.append(c.cylinder("bin", 0.22, 0.7, (back - 0.5, 2.2, TOP + 0.35), m["steel"], segments=16))
    parts.append(c.box("extinguisher", (0.16, 0.3, 0.55), (back - 0.14, -1.9, TOP + 0.9), c.mat("red_box", (0.75, 0.05, 0.03)), bevel=0.03))
    for y in (-0.9, 0.9):
        parts.append(c.box("hanger", (0.04, 0.04, 1.7), (EDGE + 1.35, y, 4.75), m["dark"]))
    parts.append(c.box("sign_frame", (0.1, 2.5, 0.62), (EDGE + 1.35, 0, 3.75), m["dark"], bevel=0.02))
    quad_sign("sign_a", m["sign"], EDGE + 1.29, -1.18, 1.18, 3.49, 4.01, -1)
    quad_sign("sign_b", m["sign"], EDGE + 1.41, -1.18, 1.18, 3.49, 4.01, 1)
    c.join(parts, "station")
    c.export("station")
    c.preview("station", (-6, -13, 4.6), (3.6, 2, 2.6), lens=30)


def underground():
    c.reset()
    c._materials.clear()
    m = shared()
    tile = c.mat("tile", (0.9, 0.9, 0.87), roughness=0.25)
    ceiling = c.mat("ug_ceiling", (0.35, 0.36, 0.38), roughness=0.7)
    parts = []
    platform(parts, m)
    back = EDGE + 4.2
    rear = [
        c.box("back_wall", (0.3, LEN, 4.2), (back + 0.15, 0, 2.9), tile),
        c.box("band", (0.04, LEN, 0.45), (back - 0.01, 0, 3.55), m["accent"]),
        quad_sign("advert_0", m["advert"], back - 0.04, -6.4, -3.0, 1.9, 3.1, -1),
    ]
    rear += [c.box("grout", (0.012, 0.018, 4.2), (back - 0.005, k * 1.0, 2.9), m["concrete"]) for k in range(-7, 8)]
    c.join(rear, "station_ug_back")
    wall = [
        c.box("trackbed_wall", (0.3, LEN, 5.6), (-2.25, 0, 2.3), m["concrete"]),
        c.box("cable_tray", (0.15, LEN, 0.1), (-2.02, 0, 1.05), m["dark"]),
        c.box("cable_tray2", (0.15, LEN, 0.1), (-2.02, 0, 1.4), m["dark"]),
        c.box("wall_band", (0.02, LEN, 0.22), (-2.09, 0, 1.72), m["accent"]),
        quad_sign("advert_1", m["advert"], -2.09, -2.0, 2.0, 1.95, 3.6, 1),
    ]
    c.join(wall, "station_ug_wall")
    # Station names at window height, readable from a train at an island platform.
    signs = [quad_sign("name", m["sign"], -2.08, y0, y0 + 3.0, 2.35, 3.0, 1) for y0 in (-6.4, 3.4)]
    c.join(signs, "sign_wall")
    parts.append(c.box("ceiling", (8.2, LEN, 0.25), (1.8, 0, 5.1), ceiling))
    for x in (0.2, 2.6, 4.8):
        parts.append(c.box("light_strip", (0.18, LEN - 0.8, 0.05), (x, 0, 4.95), m["light"]))
    for y in (-3.75, 3.75):
        parts.append(c.box("column", (0.5, 0.5, 3.9), (EDGE + 2.95, y, TOP + 1.95), tile, bevel=0.06))
        parts.append(c.box("column_band", (0.54, 0.54, 0.35), (EDGE + 2.95, y, TOP + 2.45), m["accent"], bevel=0.04))
    bench(parts, m, back - 0.45, 0.3)
    parts.append(c.box("sign_frame", (0.1, 2.5, 0.62), (EDGE + 1.6, 0, 3.75), m["dark"], bevel=0.02))
    for y in (-0.9, 0.9):
        parts.append(c.box("hanger", (0.04, 0.04, 0.95), (EDGE + 1.6, y, 4.5), m["dark"]))
    quad_sign("sign_a", m["sign"], EDGE + 1.54, -1.18, 1.18, 3.49, 4.01, -1)
    quad_sign("sign_b", m["sign"], EDGE + 1.66, -1.18, 1.18, 3.49, 4.01, 1)
    c.join(parts, "station_ug")
    c.export("station_ug")
    c.preview("station_ug", (-1.5, -9, 3.4), (3.5, 3, 2.4), lens=24, sun=1.0)


def pier():
    c.reset()
    c._materials.clear()
    concrete = c.mat("pier_concrete", (0.66, 0.64, 0.6), roughness=0.85)
    parts = []
    profile = [(-4.3, 0.0), (4.3, 0.0), (4.3, -0.5), (1.25, -1.6), (-1.25, -1.6), (-4.3, -0.5)]
    rings = [[(x, y, z) for x, z in profile] for y in (-1.05, 1.05)]
    cap = c.loft("cap", rings, concrete, cap_start=True, cap_end=True, smooth=False)
    cap.modifiers.new("b", "BEVEL").width = 0.08
    parts.append(cap)
    for x in (-2.1, 2.1):
        parts.append(c.box("bearing", (0.55, 0.9, 0.18), (x, 0, 0.09), c.mat("bearing", (0.2, 0.2, 0.22), metallic=0.5)))
    c.join(parts, "pier_cap")
    col = c.cylinder("pier_column", 1.0, 1.0, (0, 0, -0.5), concrete, segments=12, smooth=False)
    col.data.transform(c.Matrix.Translation((0, 0, -0.5)))
    col.location = (0, 0, 0)
    c.export("pier")


elevated()
underground()
pier()
