"""Driver's cab interior seen in first person: cab.glb (same coordinates as train_cab).

Screens (screen_speed/screen_tms/screen_cctv/dmi_station) get live canvas textures in game,
"lever" rotates about X, "wiper" about Y, and btn_door_* light up.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import common as c  # noqa: E402

FRONT = -10.8
BACK = -8.2
FLOOR = 1.13


def screen(name, width, height, center, tilt):
    """A flat panel facing the driver (+Y), tilted back by `tilt` radians."""
    x, y, z = center
    hw, hh = width / 2, height / 2
    dy, dz = math.sin(tilt) * hh, math.cos(tilt) * hh
    # Driver looks towards -Y, so their left is +X: keep u increasing towards -X.
    verts = [(x + hw, y + dy, z - dz), (x - hw, y + dy, z - dz), (x - hw, y - dy, z + dz), (x + hw, y - dy, z + dz)]
    m = c.mat(name, (0.02, 0.03, 0.05), emissive=(0.2, 0.3, 0.4), roughness=0.25)
    return c.obj(name, verts, [(0, 1, 2, 3)], m, uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])


def build():
    c.reset()
    dark = c.mat("cab_dark", (0.11, 0.12, 0.13), roughness=0.55)
    panel = c.mat("cab_panel", (0.27, 0.29, 0.31), metallic=0.2, roughness=0.5)
    light = c.mat("cab_light", (0.72, 0.73, 0.72), roughness=0.6)
    black = c.mat("cab_black", (0.03, 0.03, 0.035), roughness=0.4)
    steel = c.mat("cab_steel", (0.7, 0.72, 0.75), metallic=0.95, roughness=0.3)
    red = c.mat("cab_red", (0.85, 0.05, 0.03), roughness=0.35)
    lamp = c.mat("cab_lamp", (1.0, 0.98, 0.9), emissive=(1.0, 0.93, 0.8), strength=1.2)
    parts = []

    parts.append(c.box("floor", (2.8, BACK - FRONT, 0.04), (0, (FRONT + BACK) / 2, FLOOR), dark))
    # Desk: a sloped top with a front apron below the windscreen.
    desk = [(1.3, -10.62, 2.02), (-1.3, -10.62, 2.02), (-1.3, -10.02, 1.86), (1.3, -10.02, 1.86)]
    parts.append(c.obj("desk_top", desk, [(0, 1, 2, 3)], panel))
    parts.append(c.box("desk_edge", (2.62, 0.06, 0.07), (0, -10.0, 1.83), black, bevel=0.025))
    parts.append(c.box("desk_apron", (2.6, 0.08, 0.75), (0, -10.05, 1.45), dark, bevel=0.02))
    parts.append(c.box("instrument_hood", (1.6, 0.06, 0.3), (-0.05, -10.6, 2.02), black, bevel=0.025))
    parts.append(c.box("front_lower", (2.8, 0.08, 1.02), (0, -10.76, 1.55), dark))
    screen("screen_speed", 0.34, 0.24, (0.46, -10.46, 2.08), 0.55)
    screen("screen_tms", 0.42, 0.26, (-0.04, -10.47, 2.09), 0.55)
    screen("screen_cctv", 0.34, 0.24, (-0.55, -10.46, 2.08), 0.55)
    for x in (0.46, -0.04, -0.55):
        w = 0.46 if x == -0.04 else 0.38
        parts.append(c.box("bezel", (w, 0.04, 0.29), (x, -10.49, 2.064), black, bevel=0.012, rot=(math.radians(31.5), 0, 0)))

    # Master controller: pivot at the desk surface, pushes forward for power.
    parts.append(c.box("mc_housing", (0.2, 0.3, 0.05), (0.86, -10.2, 1.92), black, bevel=0.02))
    stick = [
        c.cylinder("stick", 0.018, 0.2, (0, 0, 0.1), steel, segments=12),
        c.sphere("knob", 0.05, (0, 0, 0.215), black, scale=(1.3, 0.9, 0.8)),
    ]
    lever = c.join(stick, "lever")
    lever.location = (0.86, -10.2, 1.93)
    # Emergency stop mushroom.
    parts.append(c.cylinder("eb_base", 0.075, 0.03, (-0.93, -10.2, 1.93), c.mat("cab_yellow", (0.95, 0.75, 0.05)), segments=20))
    c.cylinder("btn_eb", 0.055, 0.05, (-0.93, -10.2, 1.97), red, segments=20)
    door_lamp = c.mat("btn_door", (0.15, 0.55, 0.25), emissive=(0.1, 0.6, 0.2), strength=0.4)
    for x, name in ((1.13, "btn_door_L"), (-1.13, "btn_door_R")):
        parts.append(c.box("btn_plate", (0.14, 0.12, 0.03), (x, -10.25, 1.93), black, bevel=0.01))
        c.cylinder(name, 0.034, 0.04, (x, -10.25, 1.96), door_lamp.copy(), segments=16)
    colors = [(0.9, 0.8, 0.1), (0.1, 0.4, 0.9), (0.85, 0.85, 0.85), (0.1, 0.7, 0.3), (0.85, 0.3, 0.1)]
    for i, color in enumerate(colors):
        parts.append(c.cylinder("key", 0.022, 0.03, (-0.62 + i * 0.065, -10.12, 1.9), c.mat(f"key{i}", color, roughness=0.3), segments=12))
    for i in range(6):
        parts.append(c.box("toggle", (0.02, 0.02, 0.05), (0.22 + i * 0.055, -10.13, 1.92), steel, bevel=0.006, rot=(0.35, 0, 0)))
    parts.append(c.box("radio", (0.09, 0.17, 0.06), (-1.12, -10.42, 2.0), black, bevel=0.025))

    # Windscreen surround, side windows and roof console.
    for side in (-1, 1):
        parts.append(c.box("a_pillar", (0.14, 0.14, 1.42), (side * 1.21, -10.72, 2.72), black, bevel=0.05, rot=(math.radians(-4), 0, 0)))
        x = side * 1.36
        parts.append(c.box("side_lower", (0.06, 2.6, 1.0), (x, -9.5, 1.62), panel))
        parts.append(c.box("side_upper", (0.06, 2.6, 0.28), (x, -9.5, 3.28), light))
        for y in (-10.72, -9.2, -8.26):
            parts.append(c.box("side_post", (0.08, 0.12, 1.1), (x, y, 2.62), dark, bevel=0.02))
        parts.append(c.cylinder("grab", 0.016, 0.9, (side * 1.28, -8.55, 2.3), steel, segments=10))
    parts.append(c.box("header", (2.6, 0.18, 0.2), (0, -10.7, 3.4), black, bevel=0.04))
    parts.append(c.box("sunshade", (1.9, 0.16, 0.03), (0, -10.6, 3.27), dark, bevel=0.01, rot=(math.radians(-12), 0, 0)))
    dmi = [(0.3, -10.58, 3.36), (-0.3, -10.58, 3.36), (-0.3, -10.56, 3.48), (0.3, -10.56, 3.48)]
    mdmi = c.mat("dmi_station", (0.02, 0.02, 0.02), emissive=(1.0, 0.5, 0.05), strength=1.5)
    c.obj("dmi_station", dmi, [(0, 1, 2, 3)], mdmi, uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])
    parts.append(c.box("ceiling", (2.8, 2.45, 0.05), (0, -9.4, 3.52), light))
    for x in (-0.6, 0.6):
        parts.append(c.box("cab_lamp", (0.25, 0.6, 0.02), (x, -9.2, 3.49), lamp))
    parts.append(c.box("back_wall", (2.8, 0.06, 2.4), (0, BACK, 2.33), light))
    parts.append(c.box("back_door", (0.8, 0.07, 2.05), (0, BACK - 0.02, 2.15), panel, bevel=0.02))
    parts.append(c.box("back_window", (0.45, 0.075, 0.6), (0, BACK - 0.02, 2.6), black, bevel=0.04))

    wiper_parts = [
        c.box("arm", (0.025, 0.025, 0.95), (0, 0, 0.47), black),
        c.box("blade", (0.035, 0.03, 0.62), (0.02, -0.012, 0.72), black, bevel=0.01),
    ]
    wiper = c.join(wiper_parts, "wiper")
    wiper.location = (0.05, -10.73, 2.12)
    wiper.rotation_euler = (0, math.radians(70), 0)

    glass = [(1.16, -10.775, 2.05), (-1.16, -10.775, 2.05), (-1.16, -10.74, 3.32), (1.16, -10.74, 3.32)]
    mg = c.mat("windscreen_glass", (0.6, 0.7, 0.8), alpha=0.02, roughness=0.05)
    c.obj("windscreen_glass", glass, [(0, 1, 2, 3)], mg, uvs=[(0, 0), (1, 0), (1, 1), (0, 1)])

    c.join(parts, "cab_shell")
    c.export("cab")
    c.preview("cab", (0.35, -9.35, 2.82), (0.05, -11.5, 2.3), lens=19, samples=32)


build()
