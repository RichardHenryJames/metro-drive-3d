"""Geometry helpers for the landmark models (see build_landmarks.py).

Facades are described as "blocks" (cx, cy, width, depth) with faces f(front, -Y), b, l (+X)
and r. Face coordinates are (u, z, n): u runs left to right as seen from outside and n
points out of the wall.
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
import common as c  # noqa: E402

TAU = math.tau

# name: (sRGB colour, metallic, roughness). Names ending in _glow light up at night.
PALETTE = {
    "granite": ((0.80, 0.77, 0.70), 0.0, 0.8),
    "granite_dark": ((0.62, 0.59, 0.54), 0.0, 0.85),
    "marble": ((0.94, 0.92, 0.88), 0.0, 0.45),
    "marble_shade": ((0.78, 0.76, 0.72), 0.0, 0.55),
    "sandstone_red": ((0.64, 0.28, 0.18), 0.0, 0.85),
    "sandstone_dark": ((0.45, 0.2, 0.14), 0.0, 0.9),
    "sandstone_buff": ((0.82, 0.68, 0.47), 0.0, 0.85),
    "sandstone_pale": ((0.86, 0.74, 0.56), 0.0, 0.85),
    "pink": ((0.86, 0.50, 0.40), 0.0, 0.8),
    "rose": ((0.88, 0.66, 0.56), 0.0, 0.75),
    "cream": ((0.89, 0.79, 0.56), 0.0, 0.8),
    "cream_light": ((0.95, 0.90, 0.76), 0.0, 0.75),
    "brick": ((0.66, 0.22, 0.15), 0.0, 0.85),
    "brick_old": ((0.58, 0.33, 0.24), 0.0, 0.9),
    "basalt": ((0.27, 0.25, 0.23), 0.0, 0.9),
    "rock": ((0.42, 0.39, 0.35), 0.0, 0.95),
    "wood": ((0.40, 0.23, 0.12), 0.0, 0.7),
    "terracotta": ((0.66, 0.31, 0.19), 0.0, 0.8),
    "slate": ((0.34, 0.36, 0.40), 0.2, 0.6),
    "steel": ((0.66, 0.69, 0.72), 0.7, 0.45),
    "concrete": ((0.76, 0.75, 0.71), 0.0, 0.85),
    "road": ((0.20, 0.20, 0.21), 0.0, 0.9),
    "paving": ((0.70, 0.66, 0.58), 0.0, 0.9),
    "gold": ((0.95, 0.73, 0.27), 0.9, 0.3),
    "bronze": ((0.35, 0.28, 0.18), 0.8, 0.45),
    "white": ((0.95, 0.95, 0.93), 0.0, 0.5),
    "red": ((0.82, 0.10, 0.08), 0.0, 0.5),
    "saffron": ((0.97, 0.55, 0.10), 0.0, 0.6),
    "flag_green": ((0.07, 0.50, 0.18), 0.0, 0.6),
    "navy": ((0.05, 0.08, 0.35), 0.0, 0.6),
    "green": ((0.30, 0.48, 0.20), 0.0, 1.0),
    "tree": ((0.16, 0.32, 0.13), 0.0, 1.0),
    "water": ((0.22, 0.44, 0.50), 0.4, 0.1),
    "dark": ((0.14, 0.12, 0.12), 0.0, 0.6),
    "glass": ((0.34, 0.50, 0.62), 0.7, 0.12),
    "glass_green": ((0.56, 0.74, 0.70), 0.4, 0.15),
    "window_glow": ((0.17, 0.19, 0.24), 0.2, 0.25),
    "lamp_glow": ((0.97, 0.93, 0.80), 0.0, 0.4),
    "blue": ((0.13, 0.42, 0.66), 0.0, 0.55),
    "teal": ((0.10, 0.55, 0.52), 0.0, 0.55),
    "yellow": ((0.95, 0.74, 0.15), 0.0, 0.55),
    "purple": ((0.45, 0.24, 0.55), 0.0, 0.55),
    "orange": ((0.93, 0.42, 0.10), 0.0, 0.55),
    "lime": ((0.45, 0.66, 0.18), 0.0, 0.55),
}


def M(name):
    colour, metallic, roughness = PALETTE[name]
    emissive = colour if name.endswith("_glow") else None
    return c.mat(name, colour, metallic=metallic, roughness=roughness, emissive=emissive, strength=0.6)


class Model:
    """Collects the parts of one landmark."""

    def __init__(self):
        self.parts = []

    def mesh(self, verts, faces, material, recalc=False):
        o = c.obj("p", verts, faces, M(material))
        if recalc:
            import bmesh

            bm = bmesh.new()
            bm.from_mesh(o.data)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.to_mesh(o.data)
            bm.free()
        self.parts.append(o)
        return o

    def box(self, material, x, y, z, sx, sy, sz, rot=0.0):
        """Box with its base centred at (x, y, z), turned by rot about Z."""
        cr, sr = math.cos(rot), math.sin(rot)
        v = []
        for dz in (0, sz):
            for dx, dy in ((-sx / 2, -sy / 2), (sx / 2, -sy / 2), (sx / 2, sy / 2), (-sx / 2, sy / 2)):
                v.append((x + dx * cr - dy * sr, y + dx * sr + dy * cr, z + dz))
        f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        return self.mesh(v, f, material)

    def loft(self, material, rings, cap_start=True, cap_end=True):
        o = c.loft("p", rings, M(material), cap_start=cap_start, cap_end=cap_end, smooth=False)
        self.parts.append(o)
        return o

    def prism(self, material, points, z0, z1):
        """Vertical extrusion of a polygon given as (x, y) counter-clockwise from above."""
        return self.loft(material, [[(x, y, z0) for x, y in points], [(x, y, z1) for x, y in points]])

    def lathe(self, material, x, y, profile, segments=16, phase=0.0, flute=0.0, squash=1.0):
        """Revolve (radius, z) pairs about the vertical axis at (x, y)."""
        rings = []
        for r, z in profile:
            ring = []
            for k in range(segments):
                a = phase + k * TAU / segments
                rr = max(r, 0.01) * (1 - flute * (k % 2))
                ring.append((x + rr * math.cos(a), y + rr * math.sin(a) * squash, z))
            rings.append(ring)
        return self.loft(material, rings)

    def cylinder(self, material, x, y, z, r, h, segments=10, top=None):
        return self.lathe(material, x, y, [(r, z), (r if top is None else top, z + h)], segments)

    def tube(self, material, a, b, r, segments=4):
        """Strut between two points."""
        a, b = Vector(a), Vector(b)
        q = (b - a).to_track_quat("Z", "Y")
        ring = [q @ Vector((r * math.cos(k * TAU / segments + TAU / 8), r * math.sin(k * TAU / segments + TAU / 8), 0)) for k in range(segments)]
        return self.loft(material, [[a + v for v in ring], [b + v for v in ring]])

    def dome(self, material, x, y, z, r, h, segments=16, onion=False):
        if onion:
            shape = [(0.9, 0), (1.03, 0.14), (1.08, 0.3), (1.02, 0.47), (0.86, 0.62), (0.6, 0.76), (0.32, 0.87), (0.12, 0.95), (0.02, 1.0)]
        else:
            shape = [(math.cos(k * math.pi / 12), math.sin(k * math.pi / 12)) for k in range(7)]
        return self.lathe(material, x, y, [(r * a, z + h * b) for a, b in shape], segments)

    def finial(self, x, y, z, h, material="gold"):
        self.lathe(material, x, y, [(h * 0.08, z), (h * 0.16, z + h * 0.2), (h * 0.05, z + h * 0.36), (h * 0.11, z + h * 0.5), (h * 0.02, z + h * 0.64), (0.01, z + h)], 6)

    def chhatri(self, x, y, z, r, column, stone, dome="marble", posts=6, onion=True):
        """Small domed pavilion on posts."""
        for k in range(posts):
            a = k * TAU / posts
            self.cylinder(stone, x + r * 0.82 * math.cos(a), y + r * 0.82 * math.sin(a), z, r * 0.11, column, 4)
        self.cylinder(stone, x, y, z + column, r * 1.18, r * 0.22, posts * 2 if posts < 8 else posts)
        self.dome(dome, x, y, z + column + r * 0.22, r, r * 1.05, 10, onion)
        self.finial(x, y, z + column + r * 1.22, r * 0.8)

    # --- facades ---

    @staticmethod
    def point(block, face, u, z, n=0.0):
        cx, cy, w, d = block
        if face == "f":
            return (cx + u, cy - d / 2 - n, z)
        if face == "b":
            return (cx - u, cy + d / 2 + n, z)
        if face == "l":
            return (cx + w / 2 + n, cy + u, z)
        return (cx - w / 2 - n, cy - u, z)

    @staticmethod
    def span(block, face):
        return block[2] if face in "fb" else block[3]

    def facade(self, material, block, face, outline, n0, n1):
        """Extrude an (u, z) outline out of a wall between offsets n0 and n1."""
        return self.loft(material, [[self.point(block, face, u, z, n) for u, z in outline] for n in (n0, n1)])

    def panel(self, material, block, face, outline, n=0.06):
        """A flat shape just proud of a wall."""
        verts = [self.point(block, face, u, z, n) for u, z in outline]
        return self.mesh(verts, [tuple(range(len(verts)))], material)

    def window(self, material, block, face, u, z, w, h, arch="round", n=0.06):
        return self.panel(material, block, face, [(u + a, z + b) for a, b in arch_shape(w, h, arch)], n)

    def windows(self, material, block, faces, z, w, h, pitch, arch="round", margin=1.0, n=0.06, frame=None):
        """A row of windows along the given faces."""
        for face in faces:
            length = self.span(block, face) - margin * 2
            count = max(1, int(length // pitch))
            step = length / count
            for i in range(count):
                u = -length / 2 + step * (i + 0.5)
                if frame:
                    self.window(frame, block, face, u, z - 0.25, w + 0.6, h + 0.55, arch, n * 0.6)
                self.window(material, block, face, u, z, w, h, arch, n)

    def cornice(self, material, block, z, out=0.6, thick=0.45):
        cx, cy, w, d = block
        self.box(material, cx, cy, z, w + out * 2, d + out * 2, thick)

    def merlons(self, material, a, b, z, size=(1.2, 0.6, 1.2), pitch=2.6):
        """Battlements along the wall top from a to b (x, y)."""
        dx, dy = b[0] - a[0], b[1] - a[1]
        length = math.hypot(dx, dy)
        rot = math.atan2(dy, dx)
        count = int(length // pitch)
        for i in range(count):
            t = (i + 0.5) / count
            self.box(material, a[0] + dx * t, a[1] + dy * t, z, size[0], size[1], size[2], rot)

    def build(self, name):
        o = c.join(self.parts, name)
        self.parts = []
        return o


def arch_shape(w, h, arch="round", segments=6):
    """Outline of an opening standing on its sill at (0, 0)."""
    hw = w / 2
    if arch == "flat":
        return [(-hw, 0), (hw, 0), (hw, h), (-hw, h)]
    if arch == "round":
        spring = h - hw
        curve = [(hw * math.cos(k * math.pi / segments), spring + hw * math.sin(k * math.pi / segments)) for k in range(segments + 1)]
    else:
        # Pointed (Indo-Islamic) arch.
        spring = h - min(h * 0.6, w * 0.62)
        half = [(hw * (1 - (k / 4) ** 2.2), spring + (h - spring) * math.sin(k / 4 * math.pi / 2)) for k in range(5)]
        curve = half + [(-u, z) for u, z in reversed(half[:-1])]
    return [(-hw, 0), (hw, 0)] + curve


def arched_wall(width, height, opening, spring, apex, pointed=True):
    """Outline of a wall with one arched opening that reaches the ground."""
    hw, ho = width / 2, opening / 2
    if pointed:
        left = [(-ho * (1 - (k / 5) ** 2.0), spring + (apex - spring) * math.sin(k / 5 * math.pi / 2)) for k in range(6)]
    else:
        left = [(-ho * math.cos(k / 10 * math.pi), spring + (apex - spring) * math.sin(k / 10 * math.pi)) for k in range(6)]
    curve = left + [(-u, z) for u, z in reversed(left[:-1])]
    return [(-hw, 0), (-ho, 0)] + curve + [(ho, 0), (hw, 0), (hw, height), (-hw, height)]


def octagon(x, y, r, phase=math.pi / 8):
    return [(x + r * math.cos(phase + k * TAU / 8), y + r * math.sin(phase + k * TAU / 8)) for k in range(8)]


def chamfered(x, y, w, d, cut):
    hw, hd = w / 2, d / 2
    pts = [(-hw + cut, -hd), (hw - cut, -hd), (hw, -hd + cut), (hw, hd - cut), (hw - cut, hd), (-hw + cut, hd), (-hw, hd - cut), (-hw, -hd + cut)]
    return [(x + a, y + b) for a, b in pts]


__all__ = ["M", "Model", "arch_shape", "arched_wall", "octagon", "chamfered", "math", "bpy", "c", "TAU"]
