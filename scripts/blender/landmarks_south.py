"""Landmarks of Bengaluru and Chennai."""
from landmark_kit import Model, arched_wall, octagon, math, TAU


def vidhana_soudha():
    m = Model()
    m.box("granite_dark", 0, 0, -9, 224, 130, 12)
    # Wings around two courtyards, with a central spine.
    front, back, left, right, spine = (0, -45, 206, 24), (0, 45, 206, 24), (91, 0, 24, 66), (-91, 0, 24, 66), (0, 0, 40, 66)
    for block in (front, back, left, right, spine):
        cx, cy, w, d = block
        m.box("granite", cx, cy, 3, w, d, 23)
        m.box("granite_dark", cx, cy, 26, w - 3, d - 3, 1.6)
        faces = "fblr" if block is not spine else ""
        for z in (5.0, 10.6, 16.2, 21.4):
            if faces:
                m.windows("window_glow", block, faces, z, 2.2, 3.4, 6.2, "round" if z < 11 else "flat", 3, frame="granite_dark")
        for z in (9.6, 20.6, 25.6):
            m.cornice("cream_light", block, z, 0.8, 0.5)
    # Portico with tall columns, a pediment and the grand staircase.
    m.box("granite", 0, -62, 3, 58, 10, 8)
    for k in range(10):
        x = -24.3 + k * 5.4
        m.cylinder("cream_light", x, -65.5, 11, 1.15, 13, 10)
        m.box("cream_light", x, -65.5, 24, 2.8, 2.8, 0.8)
    m.box("granite", 0, -62, 24.8, 56, 10, 2.4)
    block = (0, -62, 56, 10)
    m.facade("granite", block, "f", [(-24, 27.2), (24, 27.2), (14, 30.2), (0, 33.2), (-14, 30.2)], -6, 0.4)
    m.panel("granite_dark", block, "f", [(-16, 25.1), (16, 25.1), (16, 26.6), (-16, 26.6)], 0.5)
    m.windows("window_glow", block, "f", 11.5, 3.2, 9, 5.4, "round", 2.5, -0.9)
    for k in range(12):
        m.box("cream_light", 0, -84 + k * 1.5, 0, 44 - k * 0.3, 1.6, 0.9 * (k + 1))
    for x in (-24, 24):
        m.box("granite_dark", x, -76, 0, 3, 18, 7)
        m.chhatri(x, -83, 7, 1.6, 2.2, "granite", "granite", 6, False)
    # Central dome with the Ashoka lions.
    m.prism("granite", octagon(0, -34, 16), 26, 31)
    m.prism("cream_light", octagon(0, -34, 12.5), 31, 39)
    for k in range(8):
        a = k * TAU / 8 + TAU / 16
        m.box("window_glow", 12 * math.cos(a) * 0.97, -34 + 12 * math.sin(a) * 0.97, 32.5, 0.4, 3.2, 4.5, a)
    m.prism("granite_dark", octagon(0, -34, 13.4), 39, 40)
    m.dome("granite", 0, -34, 40, 11.5, 10.5, 24)
    m.cylinder("gold", 0, -34, 50.4, 1.4, 1.2, 8)
    for a in (0, math.pi / 2, math.pi, -math.pi / 2):
        m.box("gold", 0.55 * math.cos(a), -34 + 0.55 * math.sin(a), 51.6, 0.6, 0.6, 2.0, a)
    m.finial(0, -34, 53.4, 2.4)
    # Corner and flanking domes.
    for x, y, r in ((-91, -45, 6), (91, -45, 6), (-91, 45, 6), (91, 45, 6), (-32, -48, 4), (32, -48, 4), (-60, -45, 3), (60, -45, 3)):
        m.prism("cream_light", octagon(x, y, r), 27.6, 31)
        m.dome("granite", x, y, 31, r * 0.92, r * 0.9, 12)
        m.finial(x, y, 31 + r * 0.9, r * 0.45)
    for x in (-91, -45, 45, 91):
        for y in (-55, 55):
            m.chhatri(x, y, 27.6, 1.7, 2.2, "cream_light", "granite", 6, False)
    return m.build("vidhana_soudha")


def lalbagh_glasshouse():
    m = Model()
    m.box("paving", 0, 0, -9, 120, 90, 9.2)
    m.box("green", 0, -38, 0.2, 110, 12, 0.1)
    m.box("green", 0, 38, 0.2, 110, 12, 0.1)

    def wing(x0, x1, y0, y1, along_x, eaves=8.0, rise=5.5):
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        w, d = x1 - x0, y1 - y0
        block = (cx, cy, w, d)
        m.box("glass_green", cx, cy, 0.3, w, d, eaves - 0.3)
        m.cornice("white", block, eaves, 0.4, 0.4)
        length = w if along_x else d
        half = (d if along_x else w) / 2
        profile = [(half * math.cos(math.pi * k / 10), eaves + 0.4 + rise * math.sin(math.pi * k / 10)) for k in range(11)]

        def at(t, p, z):
            return (cx - length / 2 + t, cy + p, z) if along_x else (cx + p, cy - length / 2 + t, z)

        m.loft("glass_green", [[at(t, p, z) for p, z in profile] for t in (0, length)])
        ribs = max(2, int(length // 5))
        for k in range(ribs + 1):
            t = length * k / ribs
            for i in range(len(profile) - 1):
                m.tube("white", at(t, *profile[i]), at(t, *profile[i + 1]), 0.16)
        for k in range(int(w // 4) + 1):
            x = x0 + k * (w / int(w // 4))
            for y in (y0, y1):
                m.box("white", x, y, 0.3, 0.35, 0.35, eaves)
        for k in range(int(d // 4) + 1):
            y = y0 + k * (d / int(d // 4))
            for x in (x0, x1):
                m.box("white", x, y, 0.3, 0.35, 0.35, eaves)
        for face in "fblr":
            m.windows("glass", block, face, 0.8, 2.4, 6.4, 4.0, "round", 0.6, 0.02)

    wing(-40, 40, -10, 10, True)
    wing(-11, 11, -30, 30, False)
    # Central crossing with its lantern.
    m.prism("white", octagon(0, 0, 13), 8.4, 10)
    m.lathe("glass_green", 0, 0, [(12, 10), (11.2, 12.5), (8.5, 15), (4.5, 16.5), (1.5, 17)], 8, TAU / 16)
    for k in range(8):
        a = k * TAU / 8 + TAU / 16
        pts = [(12, 10), (11.2, 12.5), (8.5, 15), (4.5, 16.5), (1.5, 17)]
        for (r0, z0), (r1, z1) in zip(pts, pts[1:]):
            m.tube("white", (r0 * math.cos(a), r0 * math.sin(a), z0), (r1 * math.cos(a), r1 * math.sin(a), z1), 0.18)
    m.cylinder("white", 0, 0, 17, 1.6, 2.5, 8)
    m.dome("white", 0, 0, 19.5, 1.8, 1.6, 8)
    m.finial(0, 0, 21, 2.4, "white")
    # Entrance porches.
    for y, face in ((-30, "f"), (30, "b")):
        block = (0, y, 10, 0.6)
        m.facade("white", block, face, arched_wall(10, 9, 6, 4.5, 7.5, False), 0, 0.8)
    return m.build("lalbagh_glasshouse")


def shikhara(m, x, y, z, w, h, stone, trim, tiers=7):
    """Tapering tiered tower with a golden kalasha."""
    for k in range(tiers):
        f = k / tiers
        s = w * (1 - f * 0.78) * (1 - 0.12 * f * f)
        th = h / tiers
        m.box(stone, x, y, z + k * th, s, s, th * 0.78)
        m.box(trim, x, y, z + k * th + th * 0.78, s * 1.09, s * 1.09, th * 0.22)
        for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
            m.box(trim, x + dx * s * 0.5, y + dy * s * 0.5, z + k * th, s * 0.22, s * 0.22, th)
    m.lathe(trim, x, y, [(w * 0.2, z + h), (w * 0.24, z + h + w * 0.08), (w * 0.1, z + h + w * 0.18)], 10)
    m.finial(x, y, z + h + w * 0.16, w * 0.45)


def iskcon_temple():
    m = Model()
    # The temple stands on Hare Krishna Hill.
    m.box("rock", 0, 6, -9, 96, 72, 13)
    m.box("granite_dark", 0, 6, 4, 90, 66, 3)
    for k in range(14):
        m.box("granite", 0, -44 + k * 1.3, 0, 30, 1.4, 0.5 * (k + 1))
    main = (0, 8, 46, 34)
    m.box("cream_light", 0, 8, 7, 46, 34, 14)
    m.windows("glass", main, "f", 8, 3.2, 10, 4.6, "point", 4, 0.1, "gold")
    m.windows("window_glow", main, "lr", 9, 2.2, 7, 4.8, "point", 3, frame="granite")
    for z in (20.6, 24):
        m.cornice("gold" if z > 21 else "granite", main, z, 1.0, 0.5)
    m.box("cream_light", 0, 8, 21, 40, 28, 3)
    shikhara(m, 0, 14, 24.4, 17, 22, "cream_light", "gold", 8)
    shikhara(m, -15, 4, 24.4, 10, 13, "cream_light", "gold", 6)
    shikhara(m, 15, 4, 24.4, 10, 13, "cream_light", "gold", 6)
    # Glass-fronted hall with a gopuram entrance.
    m.box("glass", 0, -12, 7, 26, 6, 11)
    for x in range(-12, 13, 4):
        m.box("cream_light", x, -15.2, 7, 0.6, 0.6, 11.5)
    m.box("gold", 0, -12, 18, 27.5, 7.5, 0.8)
    block = (0, -33, 14, 3)
    m.facade("cream_light", block, "f", arched_wall(14, 13, 6, 5, 8), -1.5, 1.5)
    shikhara(m, 0, -33, 13, 10, 8, "cream_light", "gold", 4)
    m.cylinder("gold", 0, -24, 7, 0.35, 16, 8, 0.2)
    m.finial(0, -24, 23, 2)
    for x in (-42, 42):
        for y in (-24, 36):
            m.chhatri(x, y, 7, 2.2, 3.4, "cream_light", "gold")
    return m.build("iskcon_temple")


def ub_city():
    m = Model()
    # Offsets from the complex centre, front facing Vittal Mallya Road (SSW).
    tower, concorde, comet, canberra = (-32, 51), (-5, -67), (57, -9), (73, -62)
    m.box("paving", 12, -6, -9, 190, 170, 9.1)
    m.box("granite", 12, -8, 0, 130, 96, 9)
    m.windows("window_glow", (12, -8, 130, 96), "fblr", 1.5, 4.6, 6, 6.4, "flat", 4, frame="granite_dark")

    def slab(x, y, w, d, h, rot_cap=True):
        block = (x, y, w, d)
        m.box("glass", x, y, 9, w, d, h)
        floors = int(h // 4)
        for k in range(floors + 1):
            m.box("cream_light" if k % 4 == 0 else "granite", x, y, 9 + k * (h / floors), w + 0.5, d + 0.5, 0.45)
            if k < floors and k % 2:
                m.windows("window_glow", block, "fblr", 9 + k * (h / floors) + 0.8, 2.6, h / floors - 1.2, 3.4, "flat", 2, 0.03)
        for face in "fblr":
            span = Model.span(block, face)
            for u in (-span / 2 + 1.2, -span / 6, span / 6, span / 2 - 1.2):
                m.panel("granite", block, face, [(u - 0.9, 9), (u + 0.9, 9), (u + 0.9, 9 + h), (u - 0.9, 9 + h)], 0.35)
        m.box("granite_dark", x, y, 9 + h, w * 0.7, d * 0.7, 3)

    slab(*tower, 26, 26, 96)
    # The tower's stepped crown and spire.
    tx, ty = tower
    for k, (w, z, hh) in enumerate(((20, 108, 7), (15, 115, 6), (9, 121, 4))):
        m.box("glass", tx, ty, z, w, w, hh)
        m.box("cream_light", tx, ty, z + hh, w + 1.6, w + 1.6, 0.8)
        for dx in (-1, 1):
            for dy in (-1, 1):
                m.box("cream_light", tx + dx * w / 2, ty + dy * w / 2, z, 1.6, 1.6, hh + 3)
                m.finial(tx + dx * w / 2, ty + dy * w / 2, z + hh + 3, 2.4)
    m.lathe("steel", tx, ty, [(3, 126), (1.2, 132), (0.4, 138), (0.05, 146)], 8)
    slab(*concorde, 38, 40, 54)
    slab(*comet, 56, 30, 48)
    slab(*canberra, 60, 34, 44)
    return m.build("ub_city")


def chennai_central():
    m = Model()
    m.box("paving", 0, 6, -9, 176, 44, 9.1)
    wings, centre = (0, 4, 150, 22), (0, -2, 34, 24)
    m.box("brick", wings[0], wings[1], 0, wings[2], wings[3], 13)
    m.cornice("white", wings, 6.3, 0.35, 0.45)
    m.cornice("white", wings, 12.6, 0.7, 0.6)
    m.box("slate", 0, 4, 13.2, 146, 18, 1.4)
    for z in (0.8, 7.4):
        m.windows("window_glow", wings, "fblr", z, 2.4, 4.4, 4.6, "round", 2, frame="white")
    m.box("brick", centre[0], centre[1], 0, centre[2], centre[3], 17)
    m.cornice("white", centre, 16.6, 0.8, 0.8)
    m.windows("window_glow", centre, "f", 0.4, 4.2, 7, 6.6, "point", 1, frame="white")
    m.windows("window_glow", centre, "f", 9.6, 2.6, 5, 5.4, "point", 2, frame="white")
    # Central clock tower with its pyramid spire.
    tower = (0, -6, 10, 10)
    m.box("brick", 0, -6, 17, 10, 10, 12)
    for face in "fblr":
        m.windows("window_glow", tower, face, 19, 1.6, 6, 2.6, "point", 1.2, frame="white")
    m.cornice("white", tower, 28.6, 0.7, 0.8)
    m.box("brick", 0, -6, 29.4, 9, 9, 6.6)
    clock = (0, -6, 9, 9)
    for face in "fblr":
        disc = [(2.4 * math.cos(k * TAU / 16), 32.6 + 2.4 * math.sin(k * TAU / 16)) for k in range(16)]
        m.panel("white", clock, face, disc, 0.12)
        m.panel("lamp_glow", clock, face, [(u * 0.82, (z - 32.6) * 0.82 + 32.6) for u, z in disc], 0.18)
        m.panel("dark", clock, face, [(-0.14, 32.6), (0.14, 32.6), (0.14, 34.2), (-0.14, 34.2)], 0.24)
        m.panel("dark", clock, face, [(0, 32.46), (1.3, 32.46), (1.3, 32.74), (0, 32.74)], 0.24)
    m.cornice("white", clock, 36, 0.8, 0.7)
    for dx in (-4.4, 4.4):
        for dy in (-4.4, 4.4):
            m.lathe("white", dx, -6 + dy, [(0.8, 36.7), (0.7, 38.6), (0.05, 41)], 8)
    m.lathe("white", 0, -6, [(5.2, 36.7), (3.4, 39.5), (2.6, 40.2), (0.2, 46.5)], 4, TAU / 8)
    m.finial(0, -6, 46.3, 2.8)
    # Corner towers of the wings.
    for x in (-72, -44, 44, 72):
        m.box("brick", x, -6, 0, 9, 9, 20)
        tower = (x, -6, 9, 9)
        m.cornice("white", tower, 19.4, 0.6, 0.6)
        m.windows("window_glow", tower, "flr", 13.5, 1.8, 4.4, 3, "point", 1.2, frame="white")
        m.lathe("white", x, -6, [(5.4, 20), (3.6, 22.5), (0.3, 28)], 4, TAU / 8)
        m.finial(x, -6, 27.8, 1.8)
    # Portico over the entrance.
    for x in range(-18, 19, 6):
        m.box("white", x, -19, 0, 0.8, 0.8, 5.4)
    m.box("brick", 0, -17, 5.4, 40, 6, 0.8)
    return m.build("chennai_central")


def marina_lighthouse():
    m = Model()
    m.box("paving", 0, 0, -9, 30, 30, 9.1)
    m.box("cream_light", 0, 4, 0, 18, 10, 5)
    m.windows("window_glow", (0, 4, 18, 10), "fblr", 1, 1.6, 2.6, 3.2, "flat", 1, frame="white")

    def triangle(r, z):
        pts = []
        for k in range(3):
            a = k * TAU / 3 - math.pi / 2
            for d in (-0.34, 0, 0.34):
                pts.append((r * math.cos(a + d), r * math.sin(a + d), z))
        return pts

    bands = 9
    for k in range(bands):
        z0, z1 = k * 4.4, (k + 1) * 4.4
        r0, r1 = 5.4 - k * 0.2, 5.4 - (k + 1) * 0.2
        m.loft("red" if k % 2 == 0 else "white", [triangle(r0, z0), triangle(r1, z1)])
        m.box("window_glow", 0, -r0 * 0.56 - 0.1, z0 + 1.4, 0.8, 0.4, 1.6)
    top = bands * 4.4
    m.cylinder("white", 0, 0, top, 4.8, 0.7, 12)
    for k in range(12):
        a = k * TAU / 12
        m.box("steel", 4.5 * math.cos(a), 4.5 * math.sin(a), top + 0.7, 0.14, 0.14, 1.1)
    m.cylinder("lamp_glow", 0, 0, top + 0.7, 2.2, 3, 10)
    m.cylinder("dark", 0, 0, top + 3.7, 2.7, 0.4, 10)
    m.dome("red", 0, 0, top + 4.1, 2.4, 1.6, 10)
    m.finial(0, 0, top + 5.6, 2, "steel")
    return m.build("marina_lighthouse")


def gopuram(m, x, y, w, d, height, base):
    """South Indian gateway tower: granite base and painted tiers under a barrel roof."""
    m.box("granite_dark", x, y, 0, w, d, base)
    block = (x, y, w, d)
    for face in "fb":
        m.panel("dark", block, face, [(-w * 0.13, 0), (w * 0.13, 0), (w * 0.13, base * 0.8), (-w * 0.13, base * 0.8)], 0.1)
        m.panel("wood", block, face, [(-w * 0.1, 0), (w * 0.1, 0), (w * 0.1, base * 0.6), (-w * 0.1, base * 0.6)], 0.16)
    m.cornice("cream_light", block, base, 0.5, 0.6)
    tiers = 7
    th = (height - base - d * 0.36) / tiers
    colours = ["blue", "teal", "rose", "yellow", "lime", "orange", "purple", "red", "white"]
    z = base + 0.6
    for k in range(tiers):
        s = 1 - 0.52 * (k / tiers)
        tw, td = w * s, d * s
        tier = (x, y, tw, td)
        m.box("rose" if k % 2 else "cream_light", x, y, z, tw, td, th * 0.72)
        m.box("teal" if k % 2 else "orange", x, y, z + th * 0.72, tw + 1.0, td + 1.0, th * 0.14)
        m.box("yellow", x, y, z + th * 0.86, tw + 0.3, td + 0.3, th * 0.14)
        for face in "fblr":
            span = Model.span(tier, face)
            count = max(3, int(span // 1.7))
            for i in range(count):
                u = -span / 2 + span * (i + 0.5) / count
                colour = colours[(i * 5 + k * 3 + ord(face)) % len(colours)]
                m.panel(colour, tier, face, [(u - 0.45, z + 0.1), (u + 0.45, z + 0.1), (u + 0.3, z + th * 0.55), (u, z + th * 0.68), (u - 0.3, z + th * 0.55)], 0.2)
            m.panel("dark", tier, face, [(-0.7, z), (0.7, z), (0.7, z + th * 0.55), (-0.7, z + th * 0.55)], 0.3)
        z += th
    tw, td = w * 0.5, d * 0.5
    r = td / 2
    profile = [(r * math.cos(math.pi * k / 8), z + r * 0.9 * math.sin(math.pi * k / 8)) for k in range(9)]
    m.loft("teal", [[(x - tw / 2, y + p, h) for p, h in profile], [(x + tw / 2, y + p, h) for p, h in profile]])
    for end in (-1, 1):
        m.lathe("yellow", x + end * tw / 2, y, [(r * 0.2, z), (r * 1.08, z + r * 0.5), (r * 0.2, z + r * 1.25)], 6, 0, 0, 0.6)
    for i in range(7):
        m.finial(x - tw * 0.42 + i * tw * 0.14, y, z + r * 0.85, max(1.2, w * 0.09))


def kapaleeshwarar():
    m = Model()
    # Front (-Y) faces east; the tank lies behind, to the west.
    w, front, back = 116, -48, 30
    m.box("paving", 0, (front + back) / 2, -9, w + 8, back - front + 8, 9.1)
    gopuram(m, 0, front, 22, 14, 37, 8.5)
    gopuram(m, 0, back, 14, 9, 21, 5.5)
    segment = 2.2
    for a, b in (((-w / 2, front), (-13, front)), ((13, front), (w / 2, front)), ((w / 2, front), (w / 2, back)), ((w / 2, back), (9, back)), ((-9, back), (-w / 2, back)), ((-w / 2, back), (-w / 2, front))):
        dx, dy = b[0] - a[0], b[1] - a[1]
        length = math.hypot(dx, dy)
        count = max(1, int(length // segment))
        for i in range(count):
            t = (i + 0.5) / count
            m.box("red" if i % 2 else "white", a[0] + dx * t, a[1] + dy * t, 0, length / count, 1.0, 4.6, math.atan2(dy, dx))
        m.box("teal", (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 4.6, length, 1.4, 0.5, math.atan2(dy, dx))
    # Shrines with their vimanas.
    for x, y, s in ((-24, -8, 1.0), (22, -4, 0.85), (6, 12, 0.6)):
        m.box("cream_light", x, y, 0, 18 * s, 14 * s, 6 * s)
        m.windows("dark", (x, y, 18 * s, 14 * s), "f", 0.2, 2.4 * s, 4 * s, 5, "flat", 2)
        for k in range(4):
            f = 1 - k * 0.2
            m.box("rose" if k % 2 else "yellow", x, y, (6 + k * 1.7) * s, 11 * s * f, 10 * s * f, 1.3 * s)
            m.box("teal", x, y, (7.3 + k * 1.7) * s, 11.6 * s * f, 10.6 * s * f, 0.4 * s)
        m.dome("gold", x, y, 12.8 * s, 2.3 * s, 2.6 * s, 10)
        m.finial(x, y, 15.3 * s, 2 * s)
    m.cylinder("gold", 0, -36, 0, 0.3, 12, 8, 0.18)
    # Temple tank with stepped ghats and a small central mandapa.
    tank_y = back + 40
    m.box("water", 0, tank_y, -0.6, 64, 46, 0.75)
    for k in range(4):
        inset = k * 1.6
        for x, y, sx, sy in ((0, tank_y - 29 + inset, 78 - 2 * inset, 1.6), (0, tank_y + 29 - inset, 78 - 2 * inset, 1.6), (-38 + inset, tank_y, 1.6, 58 - 2 * inset), (38 - inset, tank_y, 1.6, 58 - 2 * inset)):
            m.box("granite" if k % 2 else "granite_dark", x, y, -0.6, sx, sy, 2.2 - k * 0.45)
    for x in (-3, 3):
        for y in (-3, 3):
            m.box("granite", x, tank_y + y, 0.1, 0.6, 0.6, 3.2)
    m.box("granite", 0, tank_y, 3.3, 8, 8, 0.6)
    m.dome("yellow", 0, tank_y, 3.9, 2.6, 2.6, 8)
    return m.build("kapaleeshwarar")


BUILDERS = {
    "vidhana_soudha": vidhana_soudha,
    "lalbagh_glasshouse": lalbagh_glasshouse,
    "iskcon_temple": iskcon_temple,
    "ub_city": ub_city,
    "chennai_central": chennai_central,
    "marina_lighthouse": marina_lighthouse,
    "kapaleeshwarar": kapaleeshwarar,
}
