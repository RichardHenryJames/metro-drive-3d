"""Six-car metro train coaches: train_cab.glb (leading/trailing) and train_mid.glb.

Run: blender -b -P scripts/blender/build_train.py [-- --no-render]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import common as c  # noqa: E402

LEN = 21.6
HALF = 1.44
FLOOR = 1.13
WALL_TOP = 3.25
CROWN = 3.84
DOOR_W = 1.4
DOOR_TOP = 3.08
BOGIE_Y = 7.25
CAB_LEN = 2.6


def materials():
    return {
        "body": c.mat("body", (0.80, 0.81, 0.83), metallic=0.65, roughness=0.34),
        "livery": c.mat("livery", (0.95, 0.72, 0.0), metallic=0.3, roughness=0.35),
        "black": c.mat("black", (0.05, 0.05, 0.06), metallic=0.2, roughness=0.35),
        "glass": c.mat("window_glass", (0.07, 0.11, 0.14), metallic=0.85, roughness=0.08),
        "cab_glass": c.mat("cab_glass", (0.05, 0.08, 0.1), metallic=0.9, roughness=0.06),
        "door": c.mat("door_metal", (0.72, 0.73, 0.76), metallic=0.7, roughness=0.3),
        "roof": c.mat("roof_grey", (0.55, 0.57, 0.60), metallic=0.4, roughness=0.55),
        "under": c.mat("underframe", (0.13, 0.13, 0.14), metallic=0.5, roughness=0.6),
        "wheel": c.mat("wheel", (0.42, 0.40, 0.38), metallic=0.9, roughness=0.4),
        "floor": c.mat("floor", (0.45, 0.47, 0.50), roughness=0.7),
        "inner": c.mat("interior_panel", (0.86, 0.87, 0.85), roughness=0.55),
        "seat": c.mat("seat", (0.16, 0.35, 0.62), roughness=0.55),
        "steel": c.mat("pole", (0.82, 0.83, 0.85), metallic=1.0, roughness=0.22),
        "light": c.mat("ceiling_light", (1, 0.98, 0.92), emissive=(1, 0.97, 0.9), strength=2.5),
        "head": c.mat("headlight", (1, 0.97, 0.88), emissive=(1, 0.95, 0.82), strength=6),
        "tail": c.mat("taillight", (0.8, 0.02, 0.02), emissive=(1, 0.05, 0.03), strength=4),
        "dest": c.mat("destination", (0.02, 0.02, 0.02), emissive=(1.0, 0.55, 0.05), strength=1.0, roughness=0.4),
        "rubber": c.mat("rubber", (0.09, 0.09, 0.09), roughness=0.9),
    }


def side_wall(parts, m, side, y0, y1, doors):
    """Wall from y0..y1 on one side with door openings, windows and livery bands."""
    x = side * (HALF - 0.04)
    outer = side * HALF
    cuts = [y0]
    for d in doors:
        cuts += [d - DOOR_W / 2, d + DOOR_W / 2]
    cuts.append(y1)
    for i in range(0, len(cuts), 2):
        a, b = cuts[i], cuts[i + 1]
        if b - a < 0.05:
            continue
        cy, ly = (a + b) / 2, b - a
        parts.append(c.box("wall", (0.08, ly, WALL_TOP - 0.95), (x, cy, (WALL_TOP + 0.95) / 2), m["body"]))
        if ly > 0.9:
            wl = ly - 0.45
            parts.append(c.box("frame", (0.015, wl + 0.1, 1.16), (outer + side * 0.004, cy, 2.45), m["black"], bevel=0.04))
            parts.append(c.box("glass", (0.012, wl, 1.06), (outer + side * 0.012, cy, 2.45), m["glass"]))
        parts.append(c.box("stripe", (0.01, ly, 0.26), (outer + side * 0.003, cy, 1.52), m["livery"]))
        parts.append(c.box("stripe_top", (0.01, ly, 0.07), (outer + side * 0.003, cy, 3.16), m["livery"]))
    for d in doors:
        parts.append(c.box("header", (0.08, DOOR_W, WALL_TOP - DOOR_TOP), (x, d, (WALL_TOP + DOOR_TOP) / 2), m["body"]))
        parts.append(c.box("sill", (0.1, DOOR_W, 0.18), (x, d, FLOOR - 0.09), m["under"]))


def door_leaves(m, doors):
    for side, label in ((1, "L"), (-1, "R")):
        for i, d in enumerate(doors):
            for half, tag in ((-1, "a"), (1, "b")):
                cy = d + half * DOOR_W / 4
                x = side * (HALF + 0.015)
                leaf = [
                    c.box("panel", (0.04, DOOR_W / 2 - 0.01, DOOR_TOP - FLOOR), (x, cy, (DOOR_TOP + FLOOR) / 2), m["door"], bevel=0.01),
                    c.box("win_f", (0.012, 0.5, 0.95), (x + side * 0.022, cy, 2.42), m["black"], bevel=0.05),
                    c.box("win", (0.012, 0.42, 0.87), (x + side * 0.028, cy, 2.42), m["glass"]),
                    c.box("stripe", (0.01, DOOR_W / 2 - 0.01, 0.26), (x + side * 0.022, cy, 1.52), m["livery"]),
                    c.box("edge", (0.045, 0.025, DOOR_TOP - FLOOR), (x, d + half * 0.012, (DOOR_TOP + FLOOR) / 2), m["rubber"]),
                ]
                c.join(leaf, f"door_{label}_{i}_{tag}")


def arc(half_w, wall_top, crown, n=14):
    pts = []
    for k in range(n + 1):
        t = math.pi * k / n
        # Superellipse gives the flat-topped metro roof profile.
        cx, sz = math.cos(t), math.sin(t)
        pts.append((-half_w * math.copysign(abs(cx) ** 0.6, cx), wall_top + (crown - wall_top) * abs(sz) ** 0.8))
    return pts


def roof(parts, m, y0, y1):
    rings = []
    for y in (y0, y1):
        rings.append([(x, y, z) for x, z in arc(HALF, WALL_TOP, CROWN)])
    parts.append(c.loft("roof", rings, m["roof"], closed=False))
    ceiling = [[(x * 0.96, y, z - 0.07) for x, z in arc(HALF, WALL_TOP, CROWN - 0.3)] for y in (y0, y1)]
    parts.append(c.loft("ceiling", ceiling, m["inner"], closed=False))
    for y in (-5.2, 5.2):
        if y0 < y < y1:
            parts.append(c.box("ac", (1.9, 3.6, 0.22), (0, y, CROWN + 0.06), m["roof"], bevel=0.08))
            for k in range(-3, 4):
                parts.append(c.box("vent", (1.6, 0.08, 0.02), (0, y + k * 0.42, CROWN + 0.18), m["under"]))


def bogie(parts, m, y):
    for side in (-1, 1):
        parts.append(c.box("frame", (0.18, 3.0, 0.3), (side * 1.02, y, 0.55), m["under"], bevel=0.05))
        parts.append(c.box("spring", (0.3, 0.5, 0.28), (side * 0.98, y, 0.76), m["under"], bevel=0.1))
        parts.append(c.box("shoe", (0.14, 0.5, 0.08), (side * 1.33, y, 0.3), m["black"]))
    parts.append(c.box("bolster", (2.0, 0.6, 0.22), (0, y, 0.62), m["under"], bevel=0.05))
    for dy in (-1.1, 1.1):
        parts.append(c.cylinder("axle", 0.08, 1.9, (0, y + dy, 0.43), m["under"], axis="X", segments=10))
        for side in (-1, 1):
            x = side * 0.76
            parts.append(c.cylinder("wheel", 0.43, 0.12, (x, y + dy, 0.43), m["wheel"], axis="X", segments=24))
            parts.append(c.cylinder("flange", 0.46, 0.03, (x - side * 0.075, y + dy, 0.43), m["wheel"], axis="X", segments=24))
            parts.append(c.cylinder("hub", 0.17, 0.06, (x + side * 0.08, y + dy, 0.43), m["black"], axis="X", segments=12))


def underframe(parts, m, y0, y1):
    parts.append(c.box("sole", (2.76, y1 - y0, 0.22), (0, (y0 + y1) / 2, 0.98), m["under"], bevel=0.03))
    boxes = ((-3.6, 2.2), (-1.0, 2.4), (1.7, 1.8), (3.9, 1.6))
    for y, length in boxes:
        parts.append(c.box("equipment", (2.45, length, 0.42), (0, y, 0.63), m["under"], bevel=0.06))
        parts.append(c.box("grill", (2.47, length * 0.7, 0.2), (0, y, 0.62), m["black"]))


def interior(parts, m, y0, y1, doors):
    parts.append(c.box("floor", (2.72, y1 - y0, 0.06), (0, (y0 + y1) / 2, FLOOR - 0.03), m["floor"]))
    for x in (-0.55, 0.55):
        parts.append(c.box("lights", (0.22, y1 - y0 - 0.6, 0.03), (x, (y0 + y1) / 2, 3.44), m["light"]))
    edges = [y0 + 0.2] + [e for d in doors for e in (d - DOOR_W / 2 - 0.15, d + DOOR_W / 2 + 0.15)] + [y1 - 0.2]
    for i in range(0, len(edges), 2):
        a, b = edges[i], edges[i + 1]
        if b - a < 0.8:
            continue
        for side in (-1, 1):
            cy, ly = (a + b) / 2, b - a
            parts.append(c.box("seatbase", (0.45, ly, 0.08), (side * 1.14, cy, 1.55), m["seat"], bevel=0.03))
            parts.append(c.box("seatback", (0.08, ly, 0.55), (side * 1.33, cy, 1.85), m["seat"], bevel=0.03))
            parts.append(c.box("seatsupport", (0.1, ly, 0.38), (side * 1.3, cy, 1.33), m["steel"]))
            for end in (a, b):
                parts.append(c.box("screen_panel", (0.5, 0.05, 1.15), (side * 1.12, end, 1.9), m["inner"], bevel=0.02))
    for d in doors:
        for x in (-0.45, 0.45):
            parts.append(c.cylinder("pole", 0.022, WALL_TOP - FLOOR, (x, d + 1.0, (WALL_TOP + FLOOR) / 2), m["steel"], segments=10))
    for x in (-0.75, 0.75):
        parts.append(c.cylinder("rail", 0.018, y1 - y0 - 0.8, (x, (y0 + y1) / 2, 3.0), m["steel"], axis="Y", segments=8))


def gangway(parts, m, y):
    for x in (-1.0, 1.0):
        parts.append(c.box("bellow", (0.14, 0.34, 2.35), (x, y, FLOOR + 1.17), m["rubber"], bevel=0.04))
    parts.append(c.box("bellow_top", (2.14, 0.34, 0.14), (0, y, FLOOR + 2.4), m["rubber"], bevel=0.04))
    parts.append(c.box("bellow_floor", (1.9, 0.34, 0.06), (0, y, FLOOR - 0.04), m["under"]))


def end_wall(parts, m, y):
    """Flat inner end with a walk-through opening."""
    for x in (-1.2, 1.2):
        parts.append(c.box("end", (0.48, 0.07, WALL_TOP - 0.95), (x, y, (WALL_TOP + 0.95) / 2), m["body"]))
    parts.append(c.box("end_top", (1.92, 0.07, 0.25), (0, y, 3.33), m["body"]))
    cap = [(x, y, z) for x, z in arc(HALF, WALL_TOP, CROWN)]
    parts.append(c.obj("end_cap", cap, [tuple(range(len(cap)))], m["body"]))


def nose(parts, m, y_front, y_join):
    """Driver's cab end of a leading car, tapering towards the front."""
    def section(y, half_w, wall_top, crown, bottom):
        pts = [(half_w, y, bottom), (-half_w, y, bottom)]
        pts += [(x, y, z) for x, z in arc(half_w, wall_top, crown)]
        return pts

    rings = [
        section(y_join, HALF, WALL_TOP, CROWN, 0.95),
        section(y_front + 0.9, HALF, WALL_TOP, CROWN - 0.02, 0.95),
        section(y_front + 0.35, HALF - 0.05, 3.2, 3.72, 0.97),
        section(y_front + 0.08, HALF - 0.14, 3.1, 3.55, 1.02),
        section(y_front, HALF - 0.24, 2.98, 3.42, 1.1),
    ]
    parts.append(c.loft("nose", rings, m["body"], cap_end=True, smooth=True))
    f = y_front - 0.02
    parts.append(c.box("mask", (2.3, 0.04, 1.62), (0, f, 2.55), m["black"], bevel=0.18, segments=4))
    parts.append(c.box("windscreen", (2.08, 0.03, 1.18), (0, f - 0.02, 2.62), m["cab_glass"], bevel=0.1, segments=3))
    parts.append(c.box("front_band", (2.34, 0.03, 0.34), (0, f - 0.005, 1.52), m["livery"], bevel=0.08))
    parts.append(c.box("chevron", (0.5, 0.035, 0.2), (0, f - 0.01, 1.62), m["black"], bevel=0.05))
    dest = [(-0.55, f - 0.05, 3.2), (0.55, f - 0.05, 3.2), (0.55, f - 0.05, 3.38), (-0.55, f - 0.05, 3.38)]
    parts.append(c.obj("destination", dest, [(0, 1, 2, 3)], m["dest"], uvs=[(0, 0), (1, 0), (1, 1), (0, 1)]))
    for x, name in ((0.86, "headlight_0"), (-0.86, "headlight_1")):
        c.cylinder(name, 0.1, 0.05, (x, f - 0.03, 1.5), m["head"], axis="Y", segments=20)
        parts.append(c.cylinder("bezel", 0.13, 0.04, (x, f - 0.012, 1.5), m["black"], axis="Y", segments=20))
    for x, name in ((0.62, "taillight_0"), (-0.62, "taillight_1")):
        c.cylinder(name, 0.06, 0.05, (x, f - 0.03, 1.5), m["tail"], axis="Y", segments=16)
    parts.append(c.box("coupler", (0.34, 0.7, 0.26), (0, y_front - 0.25, 0.82), m["under"], bevel=0.06))
    parts.append(c.box("deflector", (2.4, 0.12, 0.42), (0, y_front + 0.12, 0.62), m["black"], bevel=0.05))
    for side in (-1, 1):
        x = side * (HALF + 0.004)
        parts.append(c.box("cab_window", (0.012, 0.85, 0.85), (x, y_front + 1.25, 2.55), m["cab_glass"], bevel=0.12))
        parts.append(c.box("cab_door_gap", (0.008, 0.03, 2.0), (x, y_front + 1.9, 2.15), m["black"]))
        parts.append(c.box("cab_door_gap", (0.008, 0.03, 2.0), (x, y_front + 2.55, 2.15), m["black"]))
        parts.append(c.box("cab_door_window", (0.012, 0.4, 0.7), (x, y_front + 2.22, 2.55), m["cab_glass"], bevel=0.06))
        parts.append(c.box("cab_stripe", (0.01, 2.3, 0.26), (x, y_front + 1.45, 1.52), m["livery"]))


def build(kind):
    c.reset()
    c._materials.clear()
    m = materials()
    parts = []
    front, back = -LEN / 2, LEN / 2
    cab = kind == "cab"
    start = front + CAB_LEN if cab else front
    doors = [-6.6, -1.9, 2.8, 7.75] if cab else [-7.75, -2.6, 2.6, 7.75]
    for side in (-1, 1):
        side_wall(parts, m, side, start, back, doors)
    door_leaves(m, doors)
    roof(parts, m, start, back)
    underframe(parts, m, front + 0.3 if not cab else front + 1.2, back - 0.3)
    interior(parts, m, start, back, doors)
    for y in (-BOGIE_Y, BOGIE_Y):
        bogie(parts, m, y)
    end_wall(parts, m, back - 0.035)
    gangway(parts, m, back + 0.17)
    if cab:
        nose(parts, m, front, start)
        parts.append(c.box("cab_wall", (2.76, 0.08, 2.15), (0, start, 2.2), m["inner"]))
    else:
        end_wall(parts, m, front + 0.035)
        gangway(parts, m, front - 0.17)
    c.join(parts, "body")
    c.export(f"train_{kind}")
    if cab:
        c.preview("train_cab_front", (7.5, -18.5, 4.2), (0, -7.5, 2.0), lens=55)
        c.preview("train_cab_side", (19, -3, 3.2), (0, 0, 2.0), lens=40)
    else:
        c.preview("train_mid", (10, -16, 5), (0, -2, 2.0), lens=45)


for kind in ("cab", "mid"):
    build(kind)
