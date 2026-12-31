"""Metro coaches: train_cab.glb (leading/trailing) and train_mid.glb.

Nodes: body (shell and interior), signs (UV-mapped ad, route map, display and destination
panels textured in game), wheels (scaled to the track gauge in game), door_{L|R}_{i}_{a|b}
leaves, pantograph (mid car, origin at roof level, shown on overhead lines) and, on the cab
car, headlight_* / taillight_*.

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
# Passenger window opening.
SILL = 2.0
HEAD = 3.0
PANTO_Z = 4.02


def materials():
    return {
        "body": c.mat("body", (0.80, 0.81, 0.83), metallic=0.65, roughness=0.34),
        "livery": c.mat("livery", (0.95, 0.72, 0.0), metallic=0.3, roughness=0.35),
        "black": c.mat("black", (0.05, 0.05, 0.06), metallic=0.2, roughness=0.35),
        "glass": c.mat("window_glass", (0.16, 0.24, 0.28), metallic=0.1, roughness=0.05, alpha=0.35),
        "cab_glass": c.mat("cab_glass", (0.05, 0.08, 0.1), metallic=0.9, roughness=0.06),
        "door": c.mat("door_metal", (0.72, 0.73, 0.76), metallic=0.7, roughness=0.3),
        "roof": c.mat("roof_grey", (0.55, 0.57, 0.60), metallic=0.4, roughness=0.55),
        "under": c.mat("underframe", (0.13, 0.13, 0.14), metallic=0.5, roughness=0.6),
        "wheel": c.mat("wheel", (0.42, 0.40, 0.38), metallic=0.9, roughness=0.4),
        "floor": c.mat("floor", (0.45, 0.47, 0.50), roughness=0.7),
        "floor_door": c.mat("floor_door", (0.62, 0.58, 0.45), roughness=0.7),
        "inner": c.mat("interior_panel", (0.88, 0.89, 0.87), roughness=0.55),
        "seat": c.mat("seat", (0.12, 0.33, 0.62), roughness=0.55),
        "seat_priority": c.mat("seat_priority", (0.78, 0.2, 0.42), roughness=0.55),
        "steel": c.mat("pole", (0.82, 0.83, 0.85), metallic=1.0, roughness=0.22),
        "strap": c.mat("strap", (0.95, 0.75, 0.05), roughness=0.45),
        "light": c.mat("ceiling_light", (1, 0.98, 0.92), emissive=(1, 0.97, 0.9), strength=2.5),
        "head": c.mat("headlight", (1, 0.97, 0.88), emissive=(1, 0.95, 0.82), strength=6),
        "tail": c.mat("taillight", (0.8, 0.02, 0.02), emissive=(1, 0.05, 0.03), strength=4),
        "dest": c.mat("destination", (0.02, 0.02, 0.02), emissive=(1.0, 0.55, 0.05), strength=1.0, roughness=0.4),
        "rubber": c.mat("rubber", (0.09, 0.09, 0.09), roughness=0.9),
        "red": c.mat("alarm_red", (0.8, 0.07, 0.05), roughness=0.4),
        "ad": c.mat("ad_panel", (0.9, 0.9, 0.9), roughness=0.5),
        "route": c.mat("route_map", (0.95, 0.95, 0.93), roughness=0.5),
        "pis": c.mat("pis_display", (0.02, 0.02, 0.02), emissive=(1.0, 0.45, 0.02), strength=1.0, roughness=0.3),
        "insulator": c.mat("insulator", (0.55, 0.16, 0.08), roughness=0.3),
    }


def box(parts, name, size, center, material, **kwargs):
    parts.append(c.box(name, size, center, material, **kwargs))


def rounded_rect(y0, y1, z0, z1, r, n=3):
    pts = []
    for cy, cz, a0 in ((y1 - r, z1 - r, 0), (y0 + r, z1 - r, 90), (y0 + r, z0 + r, 180), (y1 - r, z0 + r, 270)):
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n)
            pts.append((cy + r * math.cos(a), cz + r * math.sin(a)))
    return pts


def gasket(parts, x0, x1, y0, y1, z0, z1, material, lip=0.035, r=0.13):
    """Rounded window surround covering the square corners of a wall opening."""
    outer = rounded_rect(y0 - lip, y1 + lip, z0 - lip, z1 + lip, r + lip)
    inner = rounded_rect(y0 + 0.02, y1 - 0.02, z0 + 0.02, z1 - 0.02, r)
    rings = [[(x, y, z) for y, z in path] for path, x in ((outer, x0), (inner, x0), (inner, x1), (outer, x1), (outer, x0))]
    parts.append(c.loft("gasket", rings, material, smooth=False))


def wall_with_opening(parts, material, x0, x1, a, b, z0, z1, oa, ob, oz0, oz1):
    """Wall panel a..b x z0..z1 (between x0 and x1) with a rectangular opening."""
    x = (x0 + x1) / 2
    t = abs(x1 - x0)
    box(parts, "wall", (t, b - a, oz0 - z0), (x, (a + b) / 2, (oz0 + z0) / 2), material)
    box(parts, "wall", (t, b - a, z1 - oz1), (x, (a + b) / 2, (z1 + oz1) / 2), material)
    if oa - a > 0.001:
        box(parts, "wall", (t, oa - a, oz1 - oz0), (x, (a + oa) / 2, (oz0 + oz1) / 2), material)
    if b - ob > 0.001:
        box(parts, "wall", (t, b - ob, oz1 - oz0), (x, (ob + b) / 2, (oz0 + oz1) / 2), material)


def side_quad(signs, side, x, y0, y1, z0, z1, material, name):
    """Panel on a side wall facing into the car, with UVs running left to right for a viewer."""
    if side > 0:
        verts = [(x, y1, z0), (x, y0, z0), (x, y0, z1), (x, y1, z1)]
    else:
        verts = [(x, y0, z0), (x, y1, z0), (x, y1, z1), (x, y0, z1)]
    signs.append(c.obj(name, verts, [(0, 1, 2, 3)], material, uvs=[(0, 0), (1, 0), (1, 1), (0, 1)]))


def segments(y0, y1, doors):
    """Wall runs between door openings."""
    cuts = [y0]
    for d in doors:
        cuts += [d - DOOR_W / 2, d + DOOR_W / 2]
    cuts.append(y1)
    return [(cuts[i], cuts[i + 1]) for i in range(0, len(cuts), 2) if cuts[i + 1] - cuts[i] > 0.05]


def side_wall(parts, signs, m, side, y0, y1, doors):
    """Outer skin, inner lining, windows and livery bands between the doors."""
    outer = side * HALF
    skin = (side * (HALF - 0.06), outer)
    lining = (side * (HALF - 0.1), side * (HALF - 0.06))
    for a, b in segments(y0, y1, doors):
        cy, ly = (a + b) / 2, b - a
        if ly > 0.9:
            oa, ob = a + 0.2, b - 0.2
            wall_with_opening(parts, m["body"], *skin, a, b, 0.95, WALL_TOP, oa, ob, SILL, HEAD)
            wall_with_opening(parts, m["inner"], *lining, a, b, FLOOR, WALL_TOP - 0.02, oa, ob, SILL, HEAD)
            gasket(parts, side * (HALF + 0.006), side * (HALF - 0.105), oa, ob, SILL, HEAD, m["rubber"])
            box(parts, "glass", (0.008, ob - oa, HEAD - SILL), (side * (HALF - 0.025), cy, (SILL + HEAD) / 2), m["glass"])
            panes = max(1, round((ob - oa) / 1.5))
            for k in range(1, panes):
                box(parts, "mullion", (0.02, 0.05, HEAD - SILL), (side * (HALF - 0.025), oa + (ob - oa) * k / panes, (SILL + HEAD) / 2), m["black"])
            side_quad(signs, side, side * (HALF - 0.105), oa + 0.05, ob - 0.05, HEAD + 0.05, HEAD + 0.21, m["ad"], "ad_panel")
        else:
            box(parts, "wall", (0.1, ly, WALL_TOP - 0.95), (side * (HALF - 0.05), cy, (WALL_TOP + 0.95) / 2), m["body"])
        box(parts, "stripe", (0.01, ly, 0.26), (outer + side * 0.003, cy, 1.52), m["livery"])
        box(parts, "stripe_top", (0.01, ly, 0.07), (outer + side * 0.003, cy, 3.16), m["livery"])
        box(parts, "gutter", (0.03, ly, 0.035), (side * (HALF - 0.005), cy, WALL_TOP + 0.01), m["roof"])
    for d in doors:
        box(parts, "header", (0.1, DOOR_W, WALL_TOP - DOOR_TOP), (side * (HALF - 0.05), d, (WALL_TOP + DOOR_TOP) / 2), m["body"])
        box(parts, "sill", (0.1, DOOR_W, 0.18), (side * (HALF - 0.04), d, FLOOR - 0.09), m["under"])
        side_quad(signs, side, side * (HALF - 0.11), d - 0.66, d + 0.66, DOOR_TOP + 0.01, WALL_TOP - 0.03, m["route"], "route_map")
        box(parts, "alarm", (0.04, 0.12, 0.18), (side * (HALF - 0.11), d + DOOR_W / 2 + 0.11, 2.45), m["red"])


def door_leaves(m, doors):
    for side, label in ((1, "L"), (-1, "R")):
        for i, d in enumerate(doors):
            for half, tag in ((-1, "a"), (1, "b")):
                cy = d + half * DOOR_W / 4
                w = DOOR_W / 2 - 0.01
                x0, x1 = side * (HALF - 0.005), side * (HALF + 0.035)
                wa, wb, wz0, wz1 = cy - 0.23, cy + 0.23, 1.95, 2.92
                leaf = []
                wall_with_opening(leaf, m["door"], x0, x1, cy - w / 2, cy + w / 2, FLOOR, DOOR_TOP, wa, wb, wz0, wz1)
                gasket(leaf, side * (HALF + 0.042), side * (HALF - 0.012), wa, wb, wz0, wz1, m["black"], lip=0.03, r=0.1)
                box(leaf, "win", (0.008, wb - wa, wz1 - wz0), (side * (HALF + 0.01), cy, (wz0 + wz1) / 2), m["glass"])
                box(leaf, "stripe", (0.01, w, 0.26), (x1 + side * 0.004, cy, 1.52), m["livery"])
                box(leaf, "edge", (0.045, 0.025, DOOR_TOP - FLOOR), ((x0 + x1) / 2, d + half * 0.012, (DOOR_TOP + FLOOR) / 2), m["rubber"])
                box(leaf, "handhold", (0.02, 0.03, 0.4), (x0 - side * 0.015, d + half * 0.09, 1.85), m["steel"])
                c.join(leaf, f"door_{label}_{i}_{tag}")


def arc(half_w, wall_top, crown, n=12):
    pts = []
    for k in range(n + 1):
        t = math.pi * k / n
        # Superellipse gives the flat-topped metro roof profile.
        cx, sz = math.cos(t), math.sin(t)
        pts.append((-half_w * math.copysign(abs(cx) ** 0.6, cx), wall_top + (crown - wall_top) * abs(sz) ** 0.8))
    return pts


def roof(parts, m, y0, y1):
    rings = [[(x, y, z) for x, z in arc(HALF, WALL_TOP, CROWN)] for y in (y0, y1)]
    parts.append(c.loft("roof", rings, m["roof"], closed=False))
    ceiling = [[(x * 0.93, y, z - 0.07) for x, z in arc(HALF, WALL_TOP, CROWN - 0.3)] for y in (y1, y0)]
    parts.append(c.loft("ceiling", ceiling, m["inner"], closed=False))
    for y in (-5.2, 5.2):
        if y0 < y < y1:
            box(parts, "ac", (1.9, 3.6, 0.22), (0, y, CROWN + 0.06), m["roof"], bevel=0.08, segments=1)
            for k in range(-3, 4):
                box(parts, "vent", (1.6, 0.08, 0.02), (0, y + k * 0.42, CROWN + 0.18), m["under"])


def wheels_and_bogies(parts, wheels, m, y):
    for side in (-1, 1):
        box(parts, "frame", (0.18, 3.0, 0.3), (side * 1.02, y, 0.55), m["under"], bevel=0.05, segments=1)
        box(parts, "spring", (0.3, 0.5, 0.28), (side * 0.98, y, 0.76), m["under"], bevel=0.1, segments=1)
        box(parts, "shoe", (0.14, 0.5, 0.08), (side * 1.33, y, 0.3), m["black"])
    box(parts, "bolster", (2.0, 0.6, 0.22), (0, y, 0.62), m["under"], bevel=0.05, segments=1)
    for dy in (-1.1, 1.1):
        wheels.append(c.cylinder("axle", 0.08, 1.9, (0, y + dy, 0.43), m["under"], axis="X", segments=8))
        for side in (-1, 1):
            x = side * 0.76
            wheels.append(c.cylinder("wheel", 0.43, 0.12, (x, y + dy, 0.43), m["wheel"], axis="X", segments=18))
            wheels.append(c.cylinder("flange", 0.46, 0.03, (x - side * 0.075, y + dy, 0.43), m["wheel"], axis="X", segments=18))
            wheels.append(c.cylinder("hub", 0.17, 0.06, (x + side * 0.08, y + dy, 0.43), m["black"], axis="X", segments=8))


def underframe(parts, m, y0, y1):
    box(parts, "sole", (2.76, y1 - y0, 0.22), (0, (y0 + y1) / 2, 0.98), m["under"], bevel=0.03, segments=1)
    for y, length in ((-3.6, 2.2), (-1.0, 2.4), (1.7, 1.8), (3.9, 1.6)):
        box(parts, "equipment", (2.45, length, 0.42), (0, y, 0.63), m["under"], bevel=0.06, segments=1)
        box(parts, "grill", (2.47, length * 0.7, 0.2), (0, y, 0.62), m["black"])


def strap(parts, m, x, y):
    box(parts, "strap", (0.012, 0.035, 0.2), (x, y, 2.9), m["black"])
    box(parts, "grip", (0.02, 0.13, 0.022), (x, y, 2.69), m["strap"])
    for dy, ang in ((-0.035, -0.65), (0.035, 0.65)):
        box(parts, "grip_side", (0.018, 0.022, 0.135), (x, y + dy, 2.75), m["strap"], rot=(ang, 0, 0))


def interior(parts, signs, m, y0, y1, doors):
    box(parts, "floor", (2.72, y1 - y0, 0.06), (0, (y0 + y1) / 2, FLOOR - 0.03), m["floor"])
    for d in doors:
        box(parts, "floor_door", (2.68, DOOR_W + 0.2, 0.004), (0, d, FLOOR + 0.002), m["floor_door"])
    for x in (-0.55, 0.55):
        box(parts, "lights", (0.18, y1 - y0 - 0.6, 0.03), (x, (y0 + y1) / 2, 3.42), m["light"])
    edges = [y0 + 0.2] + [e for d in doors for e in (d - DOOR_W / 2 - 0.15, d + DOOR_W / 2 + 0.15)] + [y1 - 0.2]
    for i in range(0, len(edges), 2):
        a, b = edges[i], edges[i + 1]
        if b - a < 0.8:
            continue
        for side in (-1, 1):
            cy, ly = (a + b) / 2, b - a
            seats = max(1, int(ly / 0.52))
            pitch = ly / seats
            for k in range(seats):
                y = a + pitch * (k + 0.5)
                priority = m["seat_priority"] if k == 0 or k == seats - 1 else m["seat"]
                box(parts, "cushion", (0.44, pitch - 0.03, 0.08), (side * 1.12, y, 1.55), priority, bevel=0.025, segments=1)
                box(parts, "back", (0.07, pitch - 0.03, 0.42), (side * 1.3, y, 1.79), priority, bevel=0.025, segments=1)
            box(parts, "seat_lip", (0.05, ly, 0.05), (side * 0.9, cy, 1.5), m["steel"])
            box(parts, "seatsupport", (0.1, ly, 0.36), (side * 1.29, cy, 1.33), m["inner"])
            for end in (a, b):
                box(parts, "screen_panel", (0.45, 0.045, 0.75), (side * 1.12, end, 1.5), m["inner"], bevel=0.02, segments=1)
                box(parts, "screen_glass", (0.4, 0.012, 0.55), (side * 1.12, end, 2.17), m["glass"])
                box(parts, "screen_rail", (0.46, 0.05, 0.035), (side * 1.12, end, 2.46), m["steel"])
                parts.append(c.cylinder("screen_post", 0.022, 1.9, (side * 0.88, end, FLOOR + 0.95), m["steel"], segments=8))
    for d in doors:
        for x in (-0.45, 0.45):
            parts.append(c.cylinder("pole", 0.022, WALL_TOP - FLOOR, (x, d + 1.0, (WALL_TOP + FLOOR) / 2), m["steel"], segments=8))
    for x in (-0.75, 0.75):
        parts.append(c.cylinder("rail", 0.018, y1 - y0 - 0.8, (x, (y0 + y1) / 2, 3.02), m["steel"], axis="Y", segments=6))
        y = y0 + 0.9
        while y < y1 - 0.9:
            if not any(abs(y - d) < 0.75 for d in doors):
                strap(parts, m, x, y)
            y += 0.55
    # Passenger information displays hang across the car at the door vestibules.
    for d in (doors[0] + 0.9, doors[-1] - 0.9):
        if not y0 + 0.5 < d < y1 - 0.5:
            continue
        box(parts, "pis_case", (0.82, 0.07, 0.22), (0, d, 3.17), m["black"], bevel=0.015, segments=1)
        for facing in (-1, 1):
            y = d + facing * 0.038
            xa, xb = (-0.37, 0.37) if facing < 0 else (0.37, -0.37)
            verts = [(xa, y, 3.09), (xb, y, 3.09), (xb, y, 3.25), (xa, y, 3.25)]
            signs.append(c.obj("pis_display", verts, [(0, 1, 2, 3)], m["pis"], uvs=[(0, 0), (1, 0), (1, 1), (0, 1)]))


def gangway(parts, m, y):
    for x in (-1.0, 1.0):
        box(parts, "bellow", (0.14, 0.34, 2.35), (x, y, FLOOR + 1.17), m["rubber"], bevel=0.04, segments=1)
    box(parts, "bellow_top", (2.14, 0.34, 0.14), (0, y, FLOOR + 2.4), m["rubber"], bevel=0.04, segments=1)
    box(parts, "bellow_floor", (1.9, 0.34, 0.06), (0, y, FLOOR - 0.04), m["under"])


def end_wall(parts, m, y):
    """Flat inner end with a walk-through opening."""
    for x in (-1.2, 1.2):
        box(parts, "end", (0.48, 0.07, WALL_TOP - 0.95), (x, y, (WALL_TOP + 0.95) / 2), m["body"])
    box(parts, "end_top", (1.92, 0.07, 0.25), (0, y, 3.33), m["body"])
    cap = [(x, y, z) for x, z in arc(HALF, WALL_TOP, CROWN)]
    parts.append(c.obj("end_cap", cap, [tuple(range(len(cap)))], m["body"]))


def nose(parts, signs, m, y_front, y_join):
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
    box(parts, "mask", (2.3, 0.04, 1.62), (0, f, 2.55), m["black"], bevel=0.18, segments=3)
    box(parts, "windscreen", (2.08, 0.03, 1.18), (0, f - 0.02, 2.62), m["cab_glass"], bevel=0.1, segments=2)
    box(parts, "front_band", (2.34, 0.03, 0.34), (0, f - 0.005, 1.52), m["livery"], bevel=0.08, segments=1)
    box(parts, "chevron", (0.5, 0.035, 0.2), (0, f - 0.01, 1.62), m["black"], bevel=0.05, segments=1)
    dest = [(-0.55, f - 0.05, 3.2), (0.55, f - 0.05, 3.2), (0.55, f - 0.05, 3.38), (-0.55, f - 0.05, 3.38)]
    signs.append(c.obj("destination", dest, [(0, 1, 2, 3)], m["dest"], uvs=[(0, 0), (1, 0), (1, 1), (0, 1)]))
    for x, name in ((0.86, "headlight_0"), (-0.86, "headlight_1")):
        c.cylinder(name, 0.1, 0.05, (x, f - 0.03, 1.5), m["head"], axis="Y", segments=16)
        parts.append(c.cylinder("bezel", 0.13, 0.04, (x, f - 0.012, 1.5), m["black"], axis="Y", segments=16))
    for x, name in ((0.62, "taillight_0"), (-0.62, "taillight_1")):
        c.cylinder(name, 0.06, 0.05, (x, f - 0.03, 1.5), m["tail"], axis="Y", segments=12)
    box(parts, "coupler", (0.34, 0.7, 0.26), (0, y_front - 0.25, 0.82), m["under"], bevel=0.06, segments=1)
    box(parts, "deflector", (2.4, 0.12, 0.42), (0, y_front + 0.12, 0.62), m["black"], bevel=0.05, segments=1)
    for side in (-1, 1):
        x = side * (HALF + 0.004)
        box(parts, "cab_window", (0.012, 0.85, 0.85), (x, y_front + 1.25, 2.55), m["cab_glass"], bevel=0.12, segments=2)
        box(parts, "cab_door_gap", (0.008, 0.03, 2.0), (x, y_front + 1.9, 2.15), m["black"])
        box(parts, "cab_door_gap", (0.008, 0.03, 2.0), (x, y_front + 2.55, 2.15), m["black"])
        box(parts, "cab_door_window", (0.012, 0.4, 0.7), (x, y_front + 2.22, 2.55), m["cab_glass"], bevel=0.06, segments=1)
        box(parts, "cab_stripe", (0.01, 2.3, 0.26), (x, y_front + 1.45, 1.52), m["livery"])


def pantograph(m):
    """Single-arm pantograph with its collector head 1 m above the node origin."""
    parts = []
    box(parts, "frame", (1.2, 1.5, 0.06), (0, 0, 0.03), m["under"])
    for x in (-0.5, 0.5):
        for y in (-0.6, 0.6):
            parts.append(c.cylinder("insulator", 0.07, 0.16, (x, y, 0.13), m["insulator"], segments=8))
    box(parts, "base", (1.1, 1.3, 0.06), (0, 0, 0.23), m["black"])
    # Lower arm from the base to the knee, upper arm back to the head.
    knee = (0.0, 0.55, 0.62)
    for a, b, r in (((0, -0.55, 0.27), knee, 0.035), (knee, (0, -0.05, 0.96), 0.028)):
        dy, dz = b[1] - a[1], b[2] - a[2]
        arm = c.cylinder("arm", r, math.hypot(dy, dz), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), m["steel"], segments=8)
        arm.rotation_euler = (-math.atan2(dy, dz), 0, 0)
        parts.append(arm)
    for y in (-0.18, 0.08):
        box(parts, "strip", (1.45, 0.05, 0.035), (0, y - 0.0, 0.98), m["black"])
        for side in (-1, 1):
            box(parts, "horn", (0.3, 0.04, 0.03), (side * 0.85, y, 0.95), m["steel"], rot=(0, side * 0.35, 0))
    box(parts, "head_link", (0.04, 0.32, 0.03), (0, -0.05, 0.955), m["steel"])
    p = c.join(parts, "pantograph")
    p.location = (0, 0, PANTO_Z)


def build(kind):
    c.reset()
    c._materials.clear()
    m = materials()
    parts, wheels, signs = [], [], []
    front, back = -LEN / 2, LEN / 2
    cab = kind == "cab"
    start = front + CAB_LEN if cab else front
    doors = [-6.6, -1.9, 2.8, 7.75] if cab else [-7.75, -2.6, 2.6, 7.75]
    for side in (-1, 1):
        side_wall(parts, signs, m, side, start, back, doors)
    door_leaves(m, doors)
    roof(parts, m, start, back)
    underframe(parts, m, front + 0.3 if not cab else front + 1.2, back - 0.3)
    interior(parts, signs, m, start, back, doors)
    for y in (-BOGIE_Y, BOGIE_Y):
        wheels_and_bogies(parts, wheels, m, y)
    end_wall(parts, m, back - 0.035)
    gangway(parts, m, back + 0.17)
    if cab:
        nose(parts, signs, m, front, start)
        box(parts, "cab_wall", (2.76, 0.08, 2.15), (0, start, 2.2), m["inner"])
    else:
        end_wall(parts, m, front + 0.035)
        gangway(parts, m, front - 0.17)
        pantograph(m)
    c.join(parts, "body")
    c.join(wheels, "wheels")
    c.join(signs, "signs")
    c.export(f"train_{kind}")
    if cab:
        c.preview("train_cab_front", (7.5, -18.5, 4.2), (0, -7.5, 2.0), lens=55)
        c.preview("train_cab_side", (19, -3, 3.2), (0, 0, 2.0), lens=40)
    else:
        c.preview("train_mid", (10, -16, 5), (0, -2, 2.0), lens=45)
        c.preview("train_mid_window", (0.6, 2.4, 2.45), (1.6, -0.4, 2.2), lens=18)


for kind in ("cab", "mid"):
    build(kind)
